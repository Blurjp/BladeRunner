// Keep the portrait inside its measured outline. The far cheek of a turned
// face can otherwise sample a strip of the background between jaw and ear.
// This modifies the actor's private UV channel, never its donor or albedo.
function trim36(look){
 const {id,actor}=look,{contour,size}=masks36[id]
 const uv=actor.skin.geometry.attributes.portraitCoords19
 const [w,h]=size
 const rest=actor.skin.geometry.attributes.position
 const across=new T.Float32BufferAttribute(new Float32Array(uv.count*3),3)
 const grid=new Map(),slope=id===17||id===18||id===4?1:id===16?-1:0
 const axis=id===17?.001:-.0015
 if(rest&&slope)for(let j=0;j<uv.count;j++){
  if(uv.getZ(j)<.4||(rest.getX(j)-axis)*slope<.01)continue
  const k=Math.floor(rest.getX(j)*125)+Math.floor(rest.getY(j)*125)*64
  if(!grid.has(k))grid.set(k,[])
  grid.get(k).push(j)
 }
 const low=Math.min(...contour.map(p=>p[1]))+3,high=Math.max(...contour.map(p=>p[1]))-3
 for(let i=0;i<uv.count;i++){
  if(uv.getZ(i)<=0)continue
  const y=clamp((1-uv.getY(i))*h,low,high)
  let left=w,right=0
  for(let j=0;j<contour.length;j++){
   const a=contour[j],b=contour[(j+1)%contour.length]
   if((a[1]>y)===(b[1]>y))continue
   const x=a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])
   left=Math.min(left,x);right=Math.max(right,x)
  }
  if(right<=left)continue
  const eyeY=(masks36[id].corners[0][1]+masks36[id].corners[1][1])*.5
  const slack=(right-left)*(.009+.033*T.MathUtils.smoothstep(Math.abs(y-eyeY),12,31))
  // Fill a turned-away cheek with skin from the same actor at a matched
  // bind-space location. Keep the eyelids and expression entirely local.
  if(rest&&slope){
   const x=2*axis-rest.getX(i),v=rest.getY(i)
   const x0=Math.floor(x*125),v0=Math.floor(v*125)
   const amount=T.MathUtils.smoothstep(slope*(x-axis),.022,.054)*
     T.MathUtils.smoothstep((id===17?1.69:1.659)-v,.003,.028)
   if(amount>0){
    let u=0,z=0,total=0
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
     const bucket=grid.get(x0+a+(v0+b)*64)
     if(!bucket)continue
     for(const j of bucket){
      const weight=1/((x-rest.getX(j))**2+(v-rest.getY(j))**2+.000003)**2
      u+=weight*uv.getX(j);z+=weight*uv.getY(j);total+=weight
     }
    }
    if(total>0)across.setXYZ(i,u*amount/total,z*amount/total,amount)
   }
  }
  const pad=id===17?T.MathUtils.smoothstep(y,435,523)*11:0
  const lower=Math.min((left+right)/2,left+slack+pad)
  uv.setXY(i,clamp(uv.getX(i)*w,lower,right-slack)/w,1-y/h)
 }
 actor.skin.geometry.setAttribute("cheek36",across)
 uv.needsUpdate=true
}

// Texture-space eyelid envelope with the tilt and span of each eye measured
// independently. The donor's real eyelid morph remains live underneath.
// Shift the iris in the fixed socket so that the opening does not slide.
function eyeField36(id){
 const c=masks36[id].corners
 return [0,2].map((i,j)=>{
  const [a,b]=[c[i],c[i+1]],half=(b[0]-a[0])*.5
  const y=({17:[415,387],12:[447,444],18:[302,291],4:[478,472],11:[355,342],16:[393,406]})[id][j]
  return {frame:new T.Vector4((a[0]+b[0])*.5,y,half,(b[1]-a[1])*.5),
   iris:new T.Vector4(...({
    17:[[310,416,7.2,6.9],[414,386,9.7,9.2]],
    12:[[383,451,10.9,9.3],[519,446,10.4,8.8]],
    18:[[326,303,6.9,7.5],[422,293,9.3,9.4]],
    4:[[365,477,5.7,5.5],[438,474,7.7,6.5]],
    11:[[354,356,5.9,7.1],[436,349,9.1,10]],
    16:[[368,400,14.7,14.6],[531,413,14,15]]
   })[id][j])}
 })
}

function dress36(look,own){
 const {actor,id}=look,m=actor.skin.material,previous=m.onBeforeCompile,prior=m.customProgramCacheKey()
 look.act36={value:new T.Vector4()}
 const crew=id>=0
 const sockets=crew?eyeField36(id):null
 if(crew)trim36(look)
 if(id===17)glass36(look,own)
 m.customProgramCacheKey=()=>prior+'/36'
 m.onBeforeCompile=function(sh,renderer){
  previous.call(this,sh,renderer)
  sh.uniforms.act36=look.act36
  sh.fragmentShader='uniform vec4 act36;\n'+sh.fragmentShader
  if(crew){
   sh.vertexShader='attribute vec3 cheek36; varying vec3 other36;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n other36=cheek36;')
   sh.fragmentShader='varying vec3 other36;\n'+sh.fragmentShader
   sh.uniforms.socketL36={value:sockets[0].frame}
   sh.uniforms.socketR36={value:sockets[1].frame}
   sh.uniforms.probeL35.value.copy(sockets[0].iris)
   sh.uniforms.probeR35.value.copy(sockets[1].iris)
   const a=sh.fragmentShader.indexOf('vec2 im35='),b=sh.fragmentShader.indexOf('vec3 skinColor19=')
   if(a<0||b<=a)throw Error('Missing interview eye pass')
   sh.fragmentShader='uniform vec4 socketL36,socketR36;\n'+sh.fragmentShader.slice(0,a)+
   `vec2 im35=vec2(mappedUV19.x*920.,(1.-mappedUV19.y)*height35);
    bool left36=abs(im35.x-socketL36.x)<abs(im35.x-socketR36.x);
    vec4 e35=left36?probeL35:probeR35;
    vec4 socket36=left36?socketL36:socketR36;
    float sx36=(im35.x-socket36.x)/socket36.z;
    float sy36=(im35.y-socket36.y-socket36.w*sx36)/e35.w;
    float mask36=mappedUV19.z*detailReady19;
    float blink36=clamp(eyes35.z,0.,1.);
    float arc36=sqrt(max(0.,1.-sx36*sx36));
    float lid36=arc36*(1.03-act36.y)-.27*sx36*sx36;
    float upper36=mix(-lid36,lid36*.65,blink36);
    float feather36=clamp(fwidth(sy36)*.49,.135,.55);
    float horizontal36=1.-smoothstep(.71,1.02,abs(sx36));
    float eyeOpen35=mask36*horizontal36*(1.-blink36)*
      smoothstep(upper36-feather36,upper36+feather36,sy36)*
      (1.-smoothstep(lid36-feather36,lid36+feather36,sy36));
    vec2 delta36=vec2(sx36*socket36.z,sy36*e35.w);
    vec2 iris36=delta36/e35.z-eyes35.xy;
    float radius36=length(iris36);
    vec2 imageSize36=vec2(920.,-height35);
    vec2 uv35=mappedUV19.xy;
    float cover36=(1.-smoothstep(1.,1.48,abs(sy36)))*horizontal36*mask36;
    vec3 film19=texture2D(mappedFace19,uv35).rgb;
    vec3 otherSide36=texture2D(mappedFace19,other36.xy/max(other36.z,.0001)).rgb;
    film19=mix(film19,otherSide36*vec3(1.14,.934,.782),smoothstep(.01,.76,other36.z));
    vec3 lash36=texture2D(mappedFace19,uv35-vec2(0.,1.95*e35.w)/imageSize36).rgb;
    float irisWeight36=1.-smoothstep(.72,1.13,radius36);
    vec2 origin36=vec2(0.,1.)+(e35.xy+iris36*e35.z*.73)/imageSize36;
    vec3 pigment36=texture2D(mappedFace19,clamp(origin36,vec2(0.),vec2(1.))).rgb;
    vec3 lidColor36=mix(lash36,complexion19,.18)*(.56+.27*smoothstep(-1.,.8,sy36));
    float roll36=smoothstep(upper36-.5,upper36+.91,sy36);
    vec3 white36=vec3(.29,.271,.242)*(.38+.52*roll36)*(1.-.33*abs(sx36));
    vec3 ring36=mix(vec3(.034,.027,.023),min(pigment36,vec3(.21)),.42);
    ring36*=.4+.73*smoothstep(.28,.57,radius36)*(1.-smoothstep(.68,.98,radius36));
    vec3 globe36=mix(white36,ring36,irisWeight36);
    float lashLine36=1.-smoothstep(.025,.37+feather36,abs(sy36-upper36));
    film19=mix(film19,lidColor36,cover36*.88);
    film19=mix(film19,globe36,eyeOpen35);
    film19*=1.-.59*lashLine36*horizontal36*mask36;
    float l35=dot(film19,vec3(.2126,.7152,.0722));
    film19=mix(vec3(l35),film19,.69)*mix35.rgb;
    float glint35=length((iris36+vec2(.304,.18))*vec2(.81,1.2));
    float gloss35=eyeOpen35*(1.-smoothstep(.04,.22+min(.17,fwidth(glint35)*.52),glint35));
   `+sh.fragmentShader.slice(b)
   // Keep portrait sharpening out of the animated lids. Soft reflected
   // warmth below the cheek, a thin cyan edge from the roof and dry lip
   // corners replace the uniform specular lobe of the generic body.
   sh.fragmentShader=sh.fragmentShader
    .replace('*.47*mask34','*.42*mask34*(1.-cover36)*(1.-other36.z)')
    .replace('vec3(.28,.37,.395)*gloss35','vec3(.39,.466,.488)*gloss35')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     float face36=smoothstep(.1,.94,mappedUV19.z)*detailReady19;
     float nose36=(1.-smoothstep(.007,.038,abs(rest13.x)))*face36;
     float lip36=(1.-smoothstep(1.,1.22,abs(lips29.x)))*(1.-smoothstep(3.,9.,abs(lips29.y)))*lips29.z;
     roughnessFactor=mix(roughnessFactor,.634-.145*nose36-.18*lip36-.15*eyeOpen35,face36);
     diffuseColor.rgb*=mix(vec3(1.),vec3(1.066,.958,.934),face36*.82);
     diffuseColor.rgb*=1.-.24*lip36*act36.z;
    `)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
     float rim36=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),2.08);
     float side36=smoothstep(-.42,.67,normal.x);
     vec3 light36=mix(vec3(.024,.012,.006),vec3(.016,.071,.098),side36);
     reflectedLight.indirectDiffuse+=face36*rim36*light36*(.74+act36.x*.52);
     reflectedLight.indirectDiffuse+=face36*diffuseColor.rgb*vec3(.115,.051,.027);
     reflectedLight.directDiffuse*=mix(vec3(1.),vec3(1.05,.951,.935),face36);
    `)
  }
  // Retain fold and dye detail. The contact curve is in rig rest space,
  // so the grain and the narrow shoulder seam travel with each garment.
  sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   vec3 clothP36=rest13;
   float bias36=abs(clothP36.x);
   float uniform36=smoothstep(.66,.94,clothP36.y)*(1.-smoothstep(1.388,1.498,clothP36.y));
   float yoke36=abs(clothP36.y-1.352+.15*bias36+.071*clothP36.z);
   float edge36=1.-smoothstep(.0007,.00155+fwidth(yoke36)*.5,yoke36);
   float cross36=.61+.31*cos(clothP36.x*786.)*(1.-smoothstep(.002,.006,fwidth(clothP36.x)));
   diffuseColor.rgb=mix(diffuseColor.rgb,piping35,uniform36*edge36*cross36*.45);
   float beads36=texture2D(beads17,clothP36.xy*4.4+clothP36.z*vec2(.54,-.2)).r;
   float wet36=smoothstep(.65,.91,beads36)*uniform36*act36.w;
   diffuseColor.rgb*=1.-.24*wet36;
  `).replace('#include <lights_physical_fragment>',`
   roughnessFactor=mix(roughnessFactor,.163,wet36);
   #include <lights_physical_fragment>
  `)
 }
 m.needsUpdate=true
}

// Two shallow, polished lenses anchored in the brass frames on Felix's cap.
function glass36(look,own){
 // The airframe's polished alloy map drives the tiny brass rim below .05
 // roughness at grazing angles. Age the brass to avoid a clipped flare.
 for(const fitting of look.bones.head.children){
  if(fitting.isMesh&&fitting.name.endsWith(' / uniform')){
   fitting.material.roughnessMap=null
   fitting.material.roughness=.48
  }
 }
 const glass=own(new T.MeshStandardMaterial({color:0x183039,metalness:.49,roughness:.301}))
 glass.customProgramCacheKey=()=>'Glass / bay 36'
 glass.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   vec3 refl36=reflect(-normalize(vViewPosition),normal);
   float band36=1.-smoothstep(.02,.11,abs(refl36.y-.28+refl36.x*.17));
   float louver36=.43+.4*smoothstep(.1,.22,fract(refl36.x*4.));
   reflectedLight.directSpecular*=.37;
   reflectedLight.indirectSpecular+=vec3(.093,.22,.279)*band36*louver36;
   reflectedLight.indirectDiffuse+=vec3(.008,.03,.035)*(.8+.69*normal.y);
  `)
 }
 const g=own(new T.SphereGeometry(1,24,16))
 for(const sign of [-1,1]){
  const lens=new T.Mesh(g,glass)
  lens.name='Felix / bay reflection'
  lens.scale.set(.028,.028,.0065)
  lens.rotation.set(-.18,.32*sign,0)
  lens.position.set(.049*sign,.17,.121)
  look.bones.head.add(lens)
 }
}

// Each entry supports the opening statement, first reply and second reply.
// A normalized cue makes the same performance work with speech muted. The
// timing source follows actual playback when the audio device is available.
// [look-away beat, recovery beat, gaze, downward tilt, brow, hand action]
const beats36={
 17:[[.41,.62,-.28,.026,.26,'weight'],[.51,.78,.23,.036,.21,'seal'],[.03,.29,-.29,.108,.11,'wrist']],
 12:[[.29,.53,.23,.056,.11,''],[.21,.67,-.22,.081,.17,'keys'],[.11,.52,.21,.102,.06,'heart']],
 18:[[.12,.33,-.39,.01,.16,'route'],[.17,.56,.33,.025,.17,'route'],[.05,.27,-.28,.088,.26,'heart']],
 4:[[.09,.42,.29,.034,.18,'keys'],[.28,.59,.19,.038,.08,''],[.18,.78,-.34,.104,.15,'heart']],
 11:[[.15,.48,-.21,.061,.15,'keys'],[.2,.75,.11,.096,.1,''],[.23,.84,-.16,.101,.07,'heart']],
 16:[[.52,.74,.33,.026,.24,'seal'],[.22,.61,-.26,.064,.13,''],[.18,.42,.32,.051,.11,'heart']]
}
function seconds36(r){
 const v=r.voice33
 if(!v)return 0
 return !v.skip&&r.rx33?.currentTime>0?r.rx33.currentTime:v.t
}
function arc36(t,inAt,outAt,slope){
 const smooth=T.MathUtils.smoothstep
 return smooth(t,inAt-slope,inAt)*(1-smooth(t,outAt,outAt+slope))
}
function perform36(r,rig,talk,dt){
 const v=rig.look35,{id,bones,actor}=v,m=actor.skin
 const b=r.d.post33,span=r.voice33?.clip?.[2]||5
 const t=talk?seconds36(r):0,f=t/span
 const line=talk&&r.speech33.phase?1+Math.max(0,b.answers[r.speech33.i]):0
 const [start,finish,offset,dip,brow,action]=beats36[id][line]
 const damp=(k,target,rate=9)=>v[k]=T.MathUtils.damp(v[k]||0,target,rate,dt)
 const cue=talk?arc36(f,start,finish,.053):0
 const avoid=damp('avoid',cue,10),listen=damp('attend',+talk,10)
 const live=talk&&f<1
 const voice=live?r.voice33?.mouth||silent:silent
 const accent=damp('stress',voice.open*(1-voice.close),7)
 const blink=f0=>arc36(t,f0,f0+.018,.081)
 const close=live?Math.max(blink(span*start-.023),blink(span*finish+.11)):0
 const blinkOld=v.eye.value.z
 const shut=Math.max(blinkOld,close)
 const saccade=Math.tanh(3.8*Math.sin(.99*r.time+id)+1.7*Math.sin(3.41*r.time))*.043
 const lensFollow=damp('flick',offset*cue,25)
 const closeGlance=action==='wrist'||action==='keys'
 const glanceDown=avoid*dip+(live?.01:0)
 v.eye.value.set(saccade+lensFollow,.042+.93*glanceDown+(closeGlance?.072*avoid:0),shut,accent)
 const squint=listen*(.064+.093*avoid+.05*accent)
 v.act36.value.set(listen,squint,voice.close,0)
 const dict=m.morphTargetDictionary,w=m.morphTargetInfluences
 if(dict.Blink!==undefined)w[dict.Blink]=clamp(shut+.21*squint,0,1)
 if(dict.BrowRaise!==undefined)w[dict.BrowRaise]=clamp(.063+.18*accent+brow*listen*(1-.57*avoid),0,.69)
 if(dict.Smile!==undefined)w[dict.Smile]=.012+.136*voice.wide*(1-.45*avoid)
 // The eyes lead the glance. Neck follows, then a small breath through
 // the shoulders as the character decides to look straight at Eli again.
 const shoulder=damp('shoulder',offset*avoid,4.1)
 const nod=live?arc36(f,finish+.053,finish+.061,.049):0
 bones.neck.rotateY(offset*avoid*.35)
 bones.head.rotateY(offset*avoid*.18)
 bones.head.rotateX(glanceDown+.043*nod-.07*voice.open)
 bones.head.rotateZ(-.032*avoid*Math.sign(offset))
 bones.chest.rotateY(.13*shoulder)
 bones.chest.rotateX(-.016*listen+.008*nod)
 if(!talk||!action||!live)return
 const weight=.89*arc36(f,start,finish,.105)*T.MathUtils.smoothstep(t,0,.3)
 if(weight<.006)return
 let right=[-.13,1.31,.308],left
 if(action==='route')right=[-.34,1.33,.42]
 if(action==='heart')right=[-.038,1.294,.228]
 if(action==='weight')right=[-.185,1.246,.327],left=[.19,1.236,.323]
 if(action==='keys')right=[-.145,1.275+.01*Math.sin(t*6.3),.257]
 if(action==='wrist')right=[-.042,1.337,.332],left=[.064,1.314,.381]
 const pose=(side,point)=>{
  const o=actor.o,sign=side==='r'?-1:1
  const pole=new V(sign*.49,-1,-.19).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()))
  solve17(bones['upperarm_'+side],bones['lowerarm_'+side],bones['hand_'+side],o.localToWorld(new V(...point)),pole,weight)
  bones['hand_'+side].rotateZ(sign*.32*weight)
  bones['hand_'+side].rotateY(-sign*(action==='wrist'?.57:.17)*weight)
 }
 pose('r',right)
 if(left)pose('l',left)
}

function listen36(r,dt,distance){
 const v=r.avatar.look35
 if(!v||dt<=0)return
 const rain=r.d.light===1&&!r.room&&!r.rail
 v.act36.value.w=T.MathUtils.damp(v.act36.value.w,+rain,rain?1.6:.064,dt)
 if(r.nj34?.fight)return
 const o=v.actor.o,p=o.position,m=v.bones
 let yaw=0,depth=3.5
 // Choose a single nearby person who is actually in Eli's field of view.
 // Turn only his upper body. Never steer the player or change weapon aim.
 if(r.room?.post33&&distance<dt*3.1){
  for(const guest of r.room.cast){
   if(!guest.actor.o.visible)continue
   const g=guest.actor.o.position,x=g.x-p.x,z=g.z-p.z,d=Math.hypot(x,z)
   if(d>=depth||d<.25)continue
   const theta=turn17(Math.atan2(x,z)-o.rotation.y)
   if(Math.abs(theta)<1.34){yaw=theta;depth=d}
  }
 }
 v.listen36=T.MathUtils.damp(v.listen36||0,yaw,7.5,dt)
 v.near36=T.MathUtils.damp(v.near36||0,+(depth<3.5),5,dt)
 m.neck.rotateY(.29*v.listen36)
 m.head.rotateY(.45*v.listen36)
 m.chest.rotateY(.08*v.listen36)
 m.head.rotateX(v.near36*.037)
 if(distance<=.0001){
  const breath=Math.sin(1.43*r.time)
  m.chest.rotateX(.0068*breath)
  m.upperarm_l.rotateZ(.009*breath)
  m.upperarm_r.rotateZ(-.009*breath)
 }
}

// A slow physical push with an additional rack at the reply. The shot stays
// inside the established approach aisle and pans in the actor's local frame.
function cut36(r,h,angle,dt){
 const line=r.speech33,i=line.i
 const frame=line.frame36??={age:0,reply:0,focus:1.28}
 frame.age+=dt
 frame.reply=T.MathUtils.damp(frame.reply,+!!line.phase,2.5,dt)
 const ease=T.MathUtils.smoothstep(frame.age,0,4.6)
 const dir=[1,-1,-1,1,1,-1][i]
 const arm=1.384-.055*ease-.042*frame.reply
 const level=[1.69,1.658,1.583,1.577,1.621,1.608][i]
 const side=dir*(.089-.041*ease+.029*frame.reply)
 frame.cheat=dir*.067*Math.min(r.c.aspect/1.6,1)
 frame.side=side
 frame.arm=arm
 frame.y=level+.002*Math.sin(r.time*.88)
 frame.aim=level-.069+.009*frame.reply
 frame.fov=(29.2-1.05*ease-1.17*frame.reply)*clamp(1.17/r.c.aspect,1,1.32)
 frame.focus=Math.hypot(arm,side)-.096
 const lamp=r.room.eye34
 if(lamp){
  const az=angle-.64*dir
  lamp.position.set(h.x+.884*Math.sin(az),level+.26,h.z+.884*Math.cos(az))
  lamp.intensity=[1.66,4.24,.91,1.32,1.45,1.62][i]*(1+.03*Math.sin(r.time*1.55))
 }
 return frame
}
