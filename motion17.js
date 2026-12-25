// Additive pose pass on the original six skinned rigs. Restore before mixing,
// including when the mixer elects to skip a constant track on the next tick.
const pose17=new WeakMap(),turn17=x=>Math.atan2(Math.sin(x),Math.cos(x))
function restore17(o){
 const a=pose17.get(o)
 if(!a)return
 for(let [b,q] of a.saved)b.quaternion.copy(q)
 a.bones.pelvis.position.copy(a.base)
}
function link17(b,end,p){
 const origin=b.getWorldPosition(vec12()),from=end.getWorldPosition(vec12()).sub(origin).normalize()
 const delta=q12().setFromUnitVectors(from,p.clone().sub(origin).normalize())
 const parent=b.parent.getWorldQuaternion(q12())
 b.quaternion.premultiply(parent.clone().invert().multiply(delta).multiply(parent)).normalize()
}
// Law of cosines with a knee / elbow pole, plus a small soft limit at extension.
function solve17(upper,lower,end,target,pole,weight){
 const root=upper.getWorldPosition(vec12()),joint=lower.getWorldPosition(vec12()),tip=end.getWorldPosition(vec12())
 const a=root.distanceTo(joint),b=joint.distanceTo(tip)
 const axis=tip.lerp(target,weight).sub(root),d=clamp(axis.length(),Math.abs(a-b)+.002,a+b-.0004)
 axis.normalize()
 const h=(a*a-b*b+d*d)/(2*d),side=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const mid=root.clone().addScaledVector(axis,h).addScaledVector(side,Math.sqrt(Math.max(0,a*a-h*h)))
 link17(upper,lower,mid);link17(lower,end,root.addScaledVector(axis,d))
}
function advance17(o,mix,dt,options={}){
 let a=pose17.get(o)
 const {clip='Idle',act,look,speech=0,reach=0,virtual,offset=0,combat=false,face=true}=options
 const yaw=o.rotation.y,x=virtual?virtual.x:o.position.x,z=virtual?virtual.z:o.position.z
 if(!a){
  const bones={};let skin
  o.traverse(b=>{if(b.isBone)bones[b.name]=b;if(b.isSkinnedMesh)skin=b})
  const saved=Object.values(bones).map(b=>[b,q12()])
  a={bones,skin,saved,base:vec12(),x,z,yaw,phase:offset%1,clock:offset,turn:0,speed:0,weight:0,
     run:0,reach:0,gaze:0,pitch:0,voice:0,lean:0,plant:[false,false],dx:0,dz:1}
  pose17.set(o,a)
 }else restore17(o)
 const damp=(k,v,h=12)=>a[k]=T.MathUtils.damp(a[k],v,h,dt)
 const dist=Math.hypot(x-a.x,z-a.z),go=dist>1e-6&&dt>0&&dist<dt*9+.01
 const speed=go?dist/dt:0,sin=Math.sin(yaw),cos=Math.cos(yaw)
 if(go){
  const vx=(x-a.x)/dist,vz=(z-a.z)/dist
  damp('dx',vx*cos-vz*sin,24);damp('dz',vx*sin+vz*cos,24)
 }
 const side=Math.abs(a.dx),run=damp('run',clip==='Run'?1:0,9)
 const stride=(1.54+run*.96)*(1-.26*side)
 const turn=damp('turn',clamp(turn17(yaw-a.yaw)/Math.max(.01,dt),-4,4))
 const w=damp('weight',go?1:0,go?17:13)
 damp('lean',clamp((speed-a.speed)*.049,-.105,.105),9);damp('speed',speed,11)
 if(go)a.phase=(a.phase+dist/stride)%1
 a.clock+=dt;a.x=x;a.z=z;a.yaw=yaw
 if(act&&go&&(clip==='Walk'||clip==='Run')){
  act.timeScale=0;act.time=act.getClip().duration*a.phase
 }else if(act)act.timeScale=1
 mix.update(dt)
 const b=a.bones
 for(const [bone,q] of a.saved)q.copy(bone.quaternion)
 a.base.copy(b.pelvis.position)
 const t=a.clock,cycle=a.phase*2*Math.PI
 const voice=damp('voice',speech,14),hand=damp('reach',reach,14)
 const focus=look?clamp(turn17(Math.atan2(look.x-x,look.z-z)-yaw),-.78,.78):.13*Math.sin(t*1.12)+.09*Math.sin(t*.47)
 const gaze=damp('gaze',focus+.048*turn,8)
 damp('pitch',look?clamp(Math.atan2(1.58-(look.y??1.58),Math.hypot(x-look.x,z-look.z)), -.22,.4):hand*.18,8)
 const breath=.012*Math.sin(2.06*t),sway=Math.sin(cycle)*w
 b.spine_01.rotateX(breath+a.lean+.115*hand+.072*w*run*a.dz)
 b.spine_02.rotateZ(-.048*turn-.095*w*a.dx+.022*sway)
 b.chest.rotateY(gaze*.21-.087*sway+.19*hand)
 b.neck.rotateY(.33*gaze)
 b.head.rotateY(.46*gaze+.02*Math.sin(t*3.45))
 b.head.rotateX(a.pitch+voice*.118-.034*Math.sin(t*2.26)-breath-a.lean*.55)
 b.head.rotateZ(.025*Math.sin(1.44*t)+voice*.035)
 if(face&&a.skin.morphTargetDictionary){
  const k=a.skin.morphTargetDictionary,v=a.skin.morphTargetInfluences
  const blink=t%7.4
  v[k.Blink]=Math.max(0,1-Math.min(Math.abs(blink-2.37),Math.abs(blink-5.83),Math.abs(blink-6.12))/.116)
  v[k.BrowRaise]=.08+voice*.56+.045*Math.sin(t*2.5)
  v[k.Smile]=.037+voice*(.17+.15*Math.sin(t*2.7))
 }
 const orientation=o.getWorldQuaternion(q12())
 if(!combat){
  const strength=clamp(hand+voice*.88,0,1)
  if(strength>.015){
   const wrist=vec12(-.21+.10*hand,1.17+.13*hand+.08*Math.sin(t*3.7)*(1-hand),.32+.18*hand)
   solve17(b.upperarm_r,b.lowerarm_r,b.hand_r,o.localToWorld(wrist),vec12(-.46,-1,-.09).applyQuaternion(orientation),strength)
   b.hand_r.rotateX(-.22*strength);b.hand_r.rotateY(.25*strength)
  }
 }
 // Stance is parameterized by distance, not wall time. Match the foot's
 // rearward displacement to actual travel, then clear the floor on recovery.
 if(w>.003||hand>.003){
  const support=(.193-.066*run)*(1-.42*side),amp=stride*support
  const bounce=(1-Math.cos(2*cycle))*.5
  b.pelvis.position.y=T.MathUtils.lerp(a.base.y,.868-.046*bounce+run*(.05*bounce-.026),w)-hand*.018
  b.pelvis.position.x+=w*(.016*Math.sin(cycle)-.031*Math.cos(cycle))
  for(const [i,s] of ['r','l'].entries()){
   const sign=i?1:-1
   const p=((a.phase+i*.5+.5)%1)-.5,swing=Math.abs(p)>support
   const u=clamp(((p+1)%1-support)/(1-2*support),0,1)
   const lift=swing?Math.sin(u*Math.PI):0
   const along=swing?amp*(2*T.MathUtils.smootherstep(u,0,1)-1):-p*stride
   const foot=b['foot_'+s]
   a.plant[i]=!swing&&w>.95
   const goal=vec12(sign*(.115+.067*side)+a.dx*along,.11+lift*(.127+.132*run)*(1.22-.44*u),a.dz*along)
   const pole=vec12(.084*sign+.26*a.dx,0,1).applyQuaternion(orientation)
   const original=foot.getWorldQuaternion(q12())
   const lock=Math.max(w,hand)
   solve17(b['thigh_'+s],b['calf_'+s],foot,o.localToWorld(goal),pole,lock)
   const desired=orientation.clone().multiply(q12().setFromAxisAngle(Y12,.074*sign+.18*a.dx))
   desired.multiply(q12().setFromAxisAngle(X12,2.063+lift*(.22+.34*run)*Math.cos(Math.PI*u)))
   foot.quaternion.copy(foot.parent.getWorldQuaternion(q12()).invert().multiply(original.slerp(desired,lock)))
  }
 }else a.plant.fill(false)
 return a
}
function nearby17(r,o,mix,dt,clip,act,point,witness=false){
 const d=point?Math.hypot(point.x-o.position.x,point.z-o.position.z):Infinity
 const look=d<=2.8?point:null
 const reach=look&&!witness?1-T.MathUtils.smoothstep(d,1.08,2.08):0
 if(look&&reach>0)o.rotation.y+=turn17(Math.atan2(look.x-o.position.x,look.z-o.position.z)-o.rotation.y)*(1-Math.exp(-dt*8*reach))
 const pose=advance17(o,mix,dt,{clip,act,look,reach})
 reader17(r,o,pose)
 return pose
}

// Character studio reuses the character's original shader, armature, face shapes
// and cloth solver. Each session owns its clone and never modifies save data.
var rehearsal17=null
const modes17=['Idle','Walk','Run','Sidestep','Reach','Talk'],directions17=['Forward','Left','Back','Right']
const lights17=[['Quay',0xffd4a4,0x81edff,0x6f9ed5],['Sodium',0xffb473,0xff491e,0xad9e93],['Moon',0xc0e6ff,0xa999ff,0x638cc9]]
function exitStudio17(back=true){
 const r=rehearsal17
 if(!r)return
 if(r.o){restore17(r.o);r.mix.stopAllAction();r.mix.uncacheRoot(r.o);r.skin.skeleton.dispose()}
 dispose12(r);rehearsal17=null;keys={}
 if(back)intro()
}
function studio17(id=0,action='Walk',light=0){
 exitStudio17(false)
 finishLine();modal=true;canExit=false;tags.hidden=true;keys={}
 const r=rehearsal17={id,action,light,studio17:true,sc:new T.Scene(),c:new T.PerspectiveCamera(33,cam.aspect,.035,44),
  clock:0,azimuth:-.29,elevation:0,zoom:1,paused:false,slow:false,travel:vec12(),direction:0,close:false,age:0}
 const own=x=>own12(r,x),sc=r.sc
 sc.background=new T.Color(0x0d1b24)
 const wall=own(wrap13(92)),tile=r.tile=own(wrap13(93));tile.repeat.set(4,4)
 const deck=new T.Mesh(own(new T.PlaneGeometry(16,16)),own(new T.MeshStandardMaterial({map:tile,metalness:.29,roughness:.33,roughnessMap:tile})))
 deck.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 deck17;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n deck17=position.xy;')
  shader.fragmentShader='varying vec2 deck17;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.-.96*smoothstep(1.0,5.9,length(deck17));\n#include <opaque_fragment>')
 }
 deck.rotation.x=-Math.PI/2;deck.receiveShadow=true;sc.add(deck)
 const panels=own(new T.PlaneGeometry(12.15,5.2)),finish=own(new T.MeshBasicMaterial({map:wall,color:0xafbbc4}))
 for(let i=0;i<4;i++){
  let a=i*Math.PI/2,m=new T.Mesh(panels,finish)
  m.position.set(-6*Math.sin(a),2.58,-6*Math.cos(a));m.rotation.y=a;sc.add(m)
 }
 const [,key,rim,bounce]=lights17[light]
 const lamp=(x,y,z,color,e)=>{let l=new T.PointLight(color,e,8);l.position.set(x,y,z);sc.add(l);return l}
 sc.add(new T.HemisphereLight(bounce,0x755d53,1.15))
 lamp(-1.35,2.52,1.72,key,12.3);lamp(.95,1.82,-1.41,rim,13.8);lamp(1.23,1.16,1.37,bounce,3.6)
 const shaft=new T.SpotLight(key,13,8,.57,.58,2);shaft.position.set(-.7,3.97,1.7);shaft.castShadow=true;shaft.shadow.normalBias=.008;shaft.shadow.bias=-.0003;own(shaft.shadow);sc.add(shaft,shaft.target)
 for(const side of [-1,1]){
  const bar=new T.Mesh(cube,own(new T.MeshBasicMaterial({color:side===1?rim:key})))
  bar.scale.set(.021,2.47,.021);bar.position.set(1.73*side,1.29,-2.63);sc.add(bar)
  const glow=new T.Sprite(own(new T.SpriteMaterial({map:flare,color:bar.material.color,opacity:.34,blending:T.AdditiveBlending,depthWrite:false})))
  glow.position.copy(bar.position);glow.scale.set(.48,3.15,1);sc.add(glow)
 }
 const shade=(w,h,opacity,y)=>{
  const m=new T.Mesh(own(new T.PlaneGeometry(w,h)),own(new T.MeshBasicMaterial({map:flare,color:0,transparent:true,depthWrite:false,opacity})))
  m.rotation.x=-Math.PI/2;m.position.y=y;sc.add(m);return m
 }
 shade(1.75,1.13,.77,.001)
 r.contacts=[shade(.47,.68,1,.002),shade(.47,.68,1,.003)]
 const src=actors[id],data=src.userData;src.userData={}
 let o;try{o=copyRig(src)}finally{src.userData=data}
 r.o=o;o.visible=true;o.position.set(0,.008,0);o.rotation.set(0,0,0);sc.add(o)
 o.traverse(m=>{if(m.isSkinnedMesh){
  r.skin=m;m.geometry=own(m.geometry.clone());m.castShadow=true;m.receiveShadow=true;r.fabric=tailor(m,id)
 }})
 r.mix=new T.AnimationMixer(o);r.clips={}
 for(let name of ['Idle','Talk','Walk','Run'])r.clips[name]=r.mix.clipAction(data.actions[name].getClip())
 r.name='Idle';r.clips.Idle.play()
 studioPanel17(r);updateStudio17(1/60)
 return r
}
function studioPanel17(r){
 acts=[]
 const change=(id,light)=>{
  const t=studio17(id,r.action,light)
  for(let name of ['azimuth','elevation','zoom','close','direction','slow'])t[name]=r[name]
  studioPanel17(t)
 }
 const choice=(name,set,active=false)=>btn(name,()=>{set();studioPanel17(r)},active?'primary':'')
 const actor=['Eli',...names][r.id]
 ui.innerHTML=`<style>
 .motion17{position:absolute;inset:0;pointer-events:auto;background:linear-gradient(90deg,#040d15d9,transparent 42%);touch-action:none}
 .motion17 article{position:absolute;left:3.5%;top:6%;max-height:89%;width:min(28%,264px);overflow:auto;scrollbar-width:thin;line-height:1.3}
 .motion17 small{color:#edbe8d;font-size:11px;letter-spacing:.15em;margin:16px 0 6px}
 .motion17 nav{display:grid;grid-template-columns:1fr 1fr;gap:4px}
 .motion17 header{display:flex;align-items:center;justify-content:space-between;margin:12px 0 23px}
 .motion17 b{font:normal clamp(21px,2.9vw,34px)/1.2 Georgia,serif;color:#fff3e5}
 .motion17 button{font-size:14px;line-height:1.25;padding:.63em .8em;border:1px solid #a2dce134;border-radius:1px;background:#10202acc}
 .motion17 button.primary,.motion17 button:hover{background:#ffd5a2;color:#10202a;font-weight:normal}
 .motion17 .leave17{position:absolute;top:5%;right:3.5%}
 .motion17 footer{position:absolute;right:3.5%;bottom:5%;font:12px monospace;color:#dce6e8;text-align:right}
 @media(max-width:730px){.motion17 article{width:37%}.motion17 nav{grid-template-columns:1fr}.motion17 button{font-size:12px}.motion17 footer{display:none}}
 </style><div class="motion17"><article>
 <small>09 &nbsp; / &nbsp; CHARACTER STUDIO</small>
 <header>${btn('‹',()=>change((r.id+5)%6,r.light))}<b>${actor}</b>${btn('›',()=>change((r.id+1)%6,r.light))}</header>
 <small>PERFORMANCE</small>
 <nav>${modes17.map(m=>choice(m,()=>{r.action=m;r.age=0;r.paused=false},r.action===m)).join('')}</nav>
 <small>TRAVEL &nbsp; / &nbsp; WASD</small>
 <nav>${directions17.map((d,i)=>choice(d,()=>travel17(r,i),r.direction===i)).join('')}</nav>
 <small>CAMERA &nbsp; / &nbsp; PLAYBACK</small>
 <nav>${choice(r.close?'Full body':'Portrait',()=>{r.close=!r.close;r.zoom=1},r.close)}
 ${btn('Light · '+lights17[r.light][0],()=>change(r.id,(r.light+1)%3))}
 ${choice(r.paused?'Play':'Pause',()=>r.paused=!r.paused,r.paused)}
 ${choice(r.slow?'Speed × 0.3':'Slow down',()=>r.slow=!r.slow,r.slow)}</nav>
 </article>${btn('Back to title &nbsp; Esc',()=>exitStudio17(),'leave17')}
 <footer>Drag to orbit &nbsp; / &nbsp; Scroll to zoom</footer></div>`
 const el=ui.querySelector('.motion17')
 el.onpointerdown=e=>{if(!e.target.closest('article,button')){el.setPointerCapture(e.pointerId);r.drag=[e.clientX,e.clientY]}}
 el.onpointermove=e=>{
  if(!r.drag)return
  r.azimuth-=(e.clientX-r.drag[0])*.009
  r.elevation=clamp(r.elevation+(e.clientY-r.drag[1])*.004,-.18,.49);r.drag=[e.clientX,e.clientY]
 }
 el.onlostpointercapture=()=>r.drag=null
 el.onwheel=e=>{if(!e.target.closest('article'))r.zoom=clamp(r.zoom*Math.exp(e.deltaY*.001),.47,1.71)}
}
function travel17(r,i){
 r.direction=i
 if(!['Walk','Run'].includes(r.action))r.action='Walk'
 r.paused=false
}
function keyMotion17(e){
 const r=rehearsal17,k=e.key.toLowerCase()
 if(e.repeat)return
 if(k==='escape')return exitStudio17()
 if(k===' '){e.preventDefault?.();r.paused=!r.paused}
 else if('wasd'.includes(k))travel17(r,'wasd'.indexOf(k))
 else if(k==='arrowleft'||k==='arrowright')r.azimuth+=k==='arrowleft'?-.25:.25
 else return
 studioPanel17(r)
}
function updateStudio17(dt){
 const r=rehearsal17
 if(r.paused)return
 dt*=r.slow?.3:1;r.clock+=dt;r.age+=dt
 const m=r.action,clip=m==='Sidestep'?'Walk':m==='Reach'?'Idle':m
 if(r.name!==clip){r.clips[r.name].fadeOut(.16);r.clips[clip].reset().fadeIn(.17).play();r.name=clip}
 const speed=clip==='Run'?4.23:clip==='Walk'?1.56:0
 const direction=m==='Sidestep'?((r.age%4)<2?1:3):r.direction
 const rad=direction*Math.PI/2
 r.travel.x+=Math.sin(rad)*dt*speed;r.travel.z+=Math.cos(rad)*dt*speed
 r.tile.offset.set(r.travel.x*.25,-r.travel.z*.25)
 const p=r.age%2.64
 const reach=m==='Reach'?T.MathUtils.smootherstep(p,.08,.84)*(1-T.MathUtils.smootherstep(p,1.53,2.21)):0
 const speech=m==='Talk'?Math.max(0,.54+.17*Math.sin(11*p)+.29*Math.cos(18*p))*T.MathUtils.smoothstep(p,.07,.25)*(1-T.MathUtils.smoothstep(p,1.88,2.37)):0
 const look=m==='Talk'?vec12(r.travel.x+.47*Math.sin(.79*r.clock),1.64,r.travel.z+1.1):null
 const a=advance17(r.o,r.mix,dt,{act:r.clips[clip],clip,virtual:r.travel,reach,speech,look})
 reader17(r,r.o,a)
 r.skin.morphTargetInfluences[r.skin.morphTargetDictionary.JawOpen]=speech
 r.fabric(dt,0,speed,{...silent,open:speech,round:.3*speech})
 for(const [i,foot] of [a.bones.foot_r,a.bones.foot_l].entries()){
  const pt=foot.getWorldPosition(vec12()),shade=r.contacts[i]
  shade.position.x=pt.x;shade.position.z=pt.z+.049;shade.material.opacity=clamp((.3-pt.y)*5.4,0,1)
 }
}
function renderStudio17(dt){
 updateStudio17(dt)
 const r=rehearsal17,c=r.c,angle=r.azimuth,tilt=r.elevation
 const distance=Math.min(5.79,(r.close?1.36:4.01)*r.zoom*Math.max(1,.68/cam.aspect))
 const target=(r.close?1.482:.943)
 c.aspect=cam.aspect;c.updateProjectionMatrix()
 c.projectionMatrix.elements[8]=r.centered?0:innerWidth<=730?-.37:-.2
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
 c.position.set(distance*Math.sin(angle)*Math.cos(tilt),target+distance*Math.sin(tilt)+.074,distance*Math.cos(angle)*Math.cos(tilt))
 c.lookAt(0,target,.025)
 grade12(r)
}

// A palm reader appears as Eli extends his arm near a tagged item. Place it
// in the character frame so the wrist can pass through its contact plane.
function reader17(r,o,state){
 if(state.reach<.04){
  if(r.reader17)r.reader17.group.visible=false
  return
 }
 if(!r.reader17){
  const own=x=>own12(r,x),group=new T.Group()
  const add=(g,m)=>{let part=new T.Mesh(g,m);group.add(part);return part}
  const ink=own(new T.MeshBasicMaterial({color:0x95faff,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending}))
  const glass=own(new T.MeshBasicMaterial({color:0x09788f,depthWrite:false,transparent:true,side:T.DoubleSide}))
  const screen=add(own(new T.PlaneGeometry(.253,.306)),glass)
  screen.position.z=.004
  const ring=add(own(new T.RingGeometry(.086,.09,64,1,0,4.99)),ink)
  const edge=own(new T.PlaneGeometry(.003,.031))
  for(let h of [-1,1])for(let v of [-1,1]){
   add(edge,ink).position.set(.124*h,.137*v,0)
   const part=add(edge,ink);part.rotation.z=Math.PI/2;part.position.set(.109*h,.151*v,0)
  }
  const beam=add(own(new T.PlaneGeometry(.213,.003)),ink)
  r.reader17={group,ink,glass,ring,beam}
  r.sc.add(group)
 }
 const {group,ink,glass,ring,beam}=r.reader17
 const t=state.clock
 group.visible=true;group.quaternion.copy(o.getWorldQuaternion(q12()))
 group.position.copy(o.localToWorld(vec12(-.11,1.415,.61)))
 group.scale.setScalar(T.MathUtils.smoothstep(state.reach,.04,.88))
 ink.opacity=state.reach*.86;glass.opacity=.24*state.reach
 ring.rotation.z=t*2.47;beam.position.y=.103*Math.sin(t*5.8)
}
