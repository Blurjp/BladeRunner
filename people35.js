// Character finish for the six letter witnesses and Eli. All new GPU resources
// are registered with their current owner. Crew sharing a source GLB never
// share face or garment state. Boarding masks use the existing combat rigs.
function fit35(actor,own,id){
 const bones={}
 actor.o.traverse(v=>{if(v.isBone)bones[v.name]=v})
 const look={id,bones,actor,eye:{value:new T.Vector4()},motion:{value:new T.Vector3()},wind:0,follow:0,delay:0,clock:0}
 cloth35(look,own)
 kit35(look,own)
 if(id>=0)groom35(look,own)
 return look
}
function cloth35(look,own){
 const {actor,id,eye}=look,skin=actor.skin
 const hero=id<0
 if(hero){
  // Eli normally borrows his source material. Copy its shader hooks as well.
  const m=skin.material,clone=own(m.clone())
  clone.onBeforeCompile=m.onBeforeCompile
  clone.customProgramCacheKey=()=>m.customProgramCacheKey()
  skin.material=clone
 }
 const m=skin.material,prior=m.onBeforeCompile,key=m.customProgramCacheKey()
 const [cloth,thread]=({
  4:[0x17304f,0xc4a068],11:[0x80644d,0x241812],16:[0x844223,0xdfb582],
  17:[0x173531,0xbb8153],12:[0x192535,0xf69e63],18:[0x152640,0xe8b756]
 })[id]||[0x1d2e35,0x8ebcc2]
 // Pupil centres and aperture radii measured on the original portraits, in
 // pixels. The same UV projector as V19 handles angled and mirrored faces.
 const probes={
  4:[[365,477,13,5],[438,474,11,5]],11:[[354,356,10,7],[436,349,15,8]],
  12:[[383,451,21,9],[519,446,19,9]],16:[[368,400,26,13],[531,413,21,12]],
  17:[[310,416,14,5],[414,386,16,8]],18:[[326,303,11,6],[422,293,16,7]]
 }
 const eyes=probes[id]
 const tone=[4,11,16,17,12,18].indexOf(id)
 const grade=[
  [.75,1.10,1.25,1.18],[.77,1,1.11,1.06],[.93,1.11,1.17,1.1],
  [.69,.93,1.09,1.07],[1.31,1.13,1.04,1.21],[.83,.94,1.06,.93]
 ][tone]
 m.customProgramCacheKey=()=>key+(hero?'/Courier35':'/Witness35')
 m.onBeforeCompile=function(s,ren){
  prior.call(this,s,ren)
  const portrait=!!eyes&&s.fragmentShader.includes('mappedFace19')
  s.uniforms.dyed35={value:new T.Color(cloth)}
  s.uniforms.piping35={value:new T.Color(thread)}
  s.uniforms.fold35=look.motion
  let params='uniform vec3 dyed35,piping35,fold35;\n'
  if(portrait){
   s.uniforms.eyes35=eye
   s.uniforms.probeL35={value:new T.Vector4(...eyes[0])}
   s.uniforms.probeR35={value:new T.Vector4(...eyes[1])}
   s.uniforms.mix35={value:new T.Vector4(...grade)}
   s.uniforms.height35={value:id===17?1229:1227}
   params+='uniform vec4 eyes35,probeL35,probeR35,mix35; uniform float height35;\n'
   // Adjust the *existing* iris texture within the orbital contour. Folding
   // the upper lid samples the nearby eyelid, keeping the edges in register.
   s.fragmentShader=s.fragmentShader.replace('vec3 film19=texture2D(mappedFace19,mappedUV19.xy).rgb;',[
    'vec2 im35=vec2(mappedUV19.x*920.,(1.-mappedUV19.y)*height35);',
    'vec4 e35=abs(im35.x-probeL35.x)<abs(im35.x-probeR35.x)?probeL35:probeR35;',
    'vec2 q35=(im35-e35.xy)/e35.zw;',
    'float sclera35=(1.-smoothstep(.72,1.24,length(q35)))*mappedUV19.z*detailReady19;',
    'float iris35=1.-smoothstep(.44,1.,length(q35*vec2(1.64,.89)));',
    'vec2 delta35=eyes35.xy*iris35*sclera35;',
    'delta35.y+=eyes35.z*sclera35*1.74;',
    'vec2 uv35=clamp(mappedUV19.xy-delta35*e35.zw/vec2(920.,-height35),vec2(0.),vec2(1.));',
    'vec3 film19=texture2D(mappedFace19,uv35).rgb;',
    'float l35=dot(film19,vec3(.2126,.7152,.0722));',
    'film19=mix(vec3(l35),film19,.76)*mix35.rgb;',
    'float eyeOpen35=sclera35*(1.-eyes35.z);',
    'float glint35=length((q35-delta35+vec2(.106,.236))*vec2(1.97,1.));',
    'float gloss35=eyeOpen35*(1.-smoothstep(.036,.20+min(.167,fwidth(glint35)*.55),glint35));',
    'film19*=1.+.16*eyeOpen35;'
   ].join('\n'))
   s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',[
    '#include <lights_fragment_end>',
    'float skin35=smoothstep(.07,.86,mappedUV19.z)*detailReady19;',
    'vec3 n35=normalize(normal);',
    'float soft35=clamp(.51+.49*dot(n35,normalize(vec3(-.4,.74,.93))),0.,1.);',
    'float edge35=pow(max(0.,1.-abs(dot(n35,normalize(vViewPosition)))),2.8);',
    'vec3 fill35=mix(vec3(.71,.91,1.12),vec3(1.09,.86,.78),soft35);',
    'vec3 depth35=mix(diffuseColor.rgb,film19,.39);',
    'float local35=max(.0,dot(reflectedLight.directDiffuse,vec3(.213,.715,.072)));',
    'reflectedLight.directDiffuse*=mix(vec3(1.),vec3(.81,.89,.91)*mix35.w/(1.+.64*local35),skin35);',
    'reflectedLight.indirectDiffuse+=depth35*skin35*fill35*mix35.w*(.19+.26*soft35+.108*eyeOpen35);',
    'reflectedLight.indirectDiffuse+=vec3(.074,.098,.112)*edge35*skin35;',
    'reflectedLight.directSpecular*=1.-.28*skin35;',
    'reflectedLight.indirectSpecular+=vec3(.28,.37,.395)*gloss35;',
    'reflectedLight.indirectDiffuse+=vec3(.017,.008,.005)*eyeOpen35;'
   ].join('\n'))
  }
  s.fragmentShader=params+s.fragmentShader.replace('#include <normal_fragment_maps>',[
   '#include <normal_fragment_maps>',
   'vec3 p35=rest13;',
   'float uniform35=smoothstep(.48,.72,p35.y)*(1.-smoothstep(1.374,1.477,p35.y));',
   'float textile35=uniform35*(1.-smoothstep(.208,.32,abs(p35.x)));',
   'float base35=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));',
   'vec2 weft35=vec2(p35.x-.13*p35.z,p35.y+.48*p35.z);',
   'float anti35=1.-smoothstep(.002,.007,length(fwidth(weft35)));',
   'float loom35=sin(weft35.x*1633.+.44*sin(weft35.y*1353.))*sin(weft35.y*1371.);',
   'float cut35=abs(abs(p35.x)-.132+.011*cos(11.*p35.y));',
   'float stitch35=(1.-smoothstep(.0004,.0014+fwidth(cut35)*.5,cut35))*(.56+.44*cos(462.*weft35.y));',
   'vec3 fabric35=dyed35*(.18+1.74*sqrt(max(.002,base35)));',
   'diffuseColor.rgb=mix(diffuseColor.rgb,fabric35,uniform35*'+(hero?'.15':'.44')+');',
   'diffuseColor.rgb=mix(diffuseColor.rgb,piping35,stitch35*textile35*.34);',
   'diffuseColor.rgb*=1.+textile35*.13*loom35*anti35;',
   'roughnessFactor=mix(roughnessFactor,clamp(.63-.11*base35+.09*anti35*loom35,.37,.76),uniform35*.74);',
   'normal=normalize(mix(normal,nonPerturbedNormal,uniform35*.27));'
  ].join('\n'))
  s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',[
   '#include <lights_fragment_end>',
   'float velvet35=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.8);',
   'reflectedLight.directSpecular*=1.-.53*uniform35;',
   'reflectedLight.indirectSpecular*=1.-.33*uniform35;',
   'reflectedLight.indirectDiffuse+=textile35*velvet35*vec3(.013,.026,.028)*(1.+.3*fold35.y);'
  ].join('\n'))
 }
 m.needsUpdate=true
}

// Fitted physical fittings, measured in millimetres in local chest/head frames.
// Batch to at most one passive and one illuminated mesh per bone.
function kit35(look,own){
 const {id,bones}=look
 const {head,chest}=bones
 const dark=0x131c22,brass=0xb48448,iron=0x4b5659,silver=0xb1bbb8,navy=0x15293a,cyan=0x64e1e1,cream=0xd1c5a4
 for(const m of chest.children)if(m.isMesh&&Math.abs(m.position.x-.116)<.001&&m.position.z>.17)m.visible=false
 if(id===4)for(const m of chest.children)if(m.isMesh&&m.position.x>=.052&&m.position.x<=.14&&m.position.z>.15)m.visible=false
 if(id===12)for(const m of chest.children)if(m.isMesh&&Math.abs(m.position.x)>.17)m.visible=false
 const batches=new Map(),rot=new T.Euler(),matrix=new T.Matrix4(),quat=new T.Quaternion(),col=new T.Color()
 function put(parent,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,lit=false){
  if(!batches.has(parent))batches.set(parent,[[],[]])
  matrix.compose(new T.Vector3(x,y,z),quat.setFromEuler(rot.set(rx,ry,rz)),new T.Vector3(1,1,1))
  g.applyMatrix4(matrix);batches.get(parent)[+lit].push([g,c])
 }
 const box=(p,c,x,y,z,w,h,d,a=0,b=0,e=0,on=false)=>put(p,new RoundedBoxGeometry(w,h,d,1,Math.min(3.7,.28*Math.min(w,h,d))),c,x,y,z,a,b,e,on)
 const ring=(p,c,x,y,z,r,k,ax=0,ay=0)=>put(p,new T.TorusGeometry(r,k,6,25),c,x,y,z,ax,ay)
 const pipe=(p,c,x,y,z,r,h,ax=0,ay=0,az=0)=>put(p,new T.CylinderGeometry(r,r,h,18),c,x,y,z,ax,ay,az)
 const braid=(p,c,coords,r)=>put(p,new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(a=>new T.Vector3(...a))),Math.max(12,coords.length*4),r,6),c)
 const hp=Math.PI/2
 if(id<0){
  // Back-mounted receiver, rain shield and communications cable. The sights and
  // both elbows remain outside the shoulder pass during the stun encounter.
  for(const s of [-1,1]){
   braid(chest,dark,[[s*157,-162,-141],[s*141,-78,-148],[s*133,18,-115],[s*126,77,-69],[s*132,85,24],[s*145,32,126]],11)
   braid(chest,iron,[[s*157,-162,-153],[s*141,-78,-159],[s*133,18,-126],[s*126,86,-69],[s*132,95,24]],1.55)
  }
  box(chest,dark,119,-47,-158,81,126,28,-.08,-.12,.081)
  box(chest,iron,119,-37,-172,74,99,19,-.08,-.12,.081)
  box(chest,navy,119,-26,-183,64,71,8,-.08,-.12,.081)
  box(chest,brass,119,17,-174,73,8,18,0,-.12,.081)
  for(let i=0;i<4;i++)box(chest,dark,119,-44+i*10,-189,43,5,6,0,-.12,.081)
  for(let j=0;j<3;j++)box(chest,cyan,105+j*14,-69,-187,8,4,7,0,-.12,0,true)
  braid(chest,dark,[[93,16,-175],[58,59,-149],[79,111,-114],[117,125,-89],[124,111,-32]],4.3)
  pipe(head,dark,-95,36,4,28,19,0,0,hp)
  pipe(head,brass,-106,36,4,20,6,0,0,hp)
  pipe(head,iron,-110,36,4,16,5,0,0,hp)
  ring(head,silver,-114,36,4,11,1.6,0,hp)
 }else{
  const base=id===17?0x164643:id===16?0x7f4121:navy
  const depth=[17,11].includes(id)?161:171
  // Distinct shift tags and enamel marks. No flat floating ID cards.
  const x=129
  box(chest,dark,x,-17,depth,63,44,12,0,.17,-.087)
  box(chest,id===17?brass:iron,x,-17,depth+7,55,39,6,0,.17,-.087)
  box(chest,base,x,-17,depth+10,48,31,4,0,.17,-.087)
  for(let i=0;i<3;i++)box(chest,cream,x-7,-9-7*i,depth+13,22-i*5,2,2,0,.17,-.087)
  box(chest,cyan,x+14,-15,depth+11,5,16,3,0,.17,0,true)
  if(id===17){
   for(const s of [-1,1]){
    const a=s*.32
    pipe(head,dark,48*s,166,103,41,28,1.34,a)
    ring(head,brass,s*49,169,116,35,5,-.18,a)
    pipe(head,0x102733,49*s,169,117,31,6,1.39,a)
    ring(head,iron,s*49,170,121,29,2,-.18,a)
    box(head,0x577477,47*s,183,123,29,3,2,-.18,a,-s*.09)
    braid(head,0x3e3029,[[s*79,161,96],[s*109,161,42],[s*108,161,-28],[s*61,161,-103],[0,161,-117]],9)
    box(head,brass,s*107,161,52,16,21,27,0,.2*s)
   }
   box(head,brass,0,166,116,33,11,14)
   braid(chest,dark,[[-154,71,42],[-168,31,116],[-153,-72,175],[-91,-166,164],[-28,-191,158]],4.3)
  }else if(id===12){
   for(const s of [-1,1]){
    box(chest,0x902d19,s*179,74,9,56,16,154,0,0,-s*.25)
    box(chest,0xf4b77f,s*183,81,50,52,4,11,0,0,-s*.25)
    braid(chest,cream,[[s*110,100,47],[s*102,57,124],[s*78,6,169],[s*41,-77,175],[s*59,-145,165]],2.3)
   }
   braid(chest,0x172425,[[-107,83,87],[-113,44,169],[-74,-88,192],[39,-168,188],[82,-83,187],[97,32,158],[111,91,58]],4)
   ring(chest,silver,42,-167,191,16,3)
   pipe(chest,dark,42,-167,192,13,9,hp)
  }else if(id===18){
   // Rosa's hand-tied amber flight scarf and three brass bars.
   for(const s of [-1,1]){
    braid(chest,0x976025,[[s*67,151,2],[s*84,120,87],[s*59,85,137],[s*28,61,157],[0,65,162]],17)
    braid(chest,0xedb654,[[s*71,156,3],[s*89,125,87],[s*62,93,149],[s*28,69,172],[0,75,173]],5)
    box(chest,navy,s*181,71,9,61,13,147,0,0,-s*.28)
    for(let j=0;j<3;j++)box(chest,brass,s*183,79,51-j*18,59,6,9,0,0,-s*.28)
    box(chest,s<0?0xbb7d2e:0xd49a41,s*24,-3,165,44,136,13,.034,0,s*.284)
    box(chest,cream,s*36,-43,174,45,5,4,.03,0,s*.284)
   }
   box(chest,0xb67d31,0,61,173,54,43,27,.13,0,-.33)
   ring(chest,brass,-8,-98,183,18,3)
   pipe(chest,0x866343,-8,-98,183,15,5,hp)
  }else if(id===4){
   ring(chest,brass,-112,-36,168,23,3)
   for(let j=0;j<3;j++){
    const x=-128+j*15
    ring(chest,brass,x,-57,165+2*j,7,2)
    box(chest,j===1?iron:brass,x,-89,165+j*2,6,51-4*j,5,0,0,(j-1)*.13)
    box(chest,brass,x+7,-104,165+j*2,11,12,5)
   }
  }else if(id===11){
   const [cap,band]=head.children.filter(m=>m.isMesh)
   if(cap&&band){
    cap.scale.set(.258,.139,.280);cap.position.set(-.018,.171,-.006)
    cap.rotation.z=.114;band.scale.set(.206,.023,.233)
    band.position.set(0,.136,-.003)
    box(head,brass,37,165,112,24,19,5,-.11,.36,.18)
    box(head,navy,37,165,115,18,13,3,-.11,.36,.18)
    box(head,cream,37,165,117,6,10,2,-.11,.36,.18)
   }
   pipe(head,dark,95,68,5,27,14,0,0,hp)
   ring(head,brass,106,68,5,21,3,0,hp)
   braid(head,iron,[[104,86,1],[95,93,42],[88,62,65],[83,61,41]],2.4)
   for(let k=0;k<4;k++)pipe(chest,0x382319,-34,32-k*71,168,9,5,hp)
  }else if(id===16){
   braid(chest,dark,[[-87,119,22],[-63,87,121],[0,78,161],[69,88,130],[92,125,8]],10)
   ring(chest,silver,0,29,174,32,5)
   box(chest,iron,0,69,171,23,26,19)
  }
 }
 const plate=own(new T.MeshStandardMaterial({vertexColors:true,metalness:.49,roughness:.42,roughnessMap:map34('alloy')}))
 const glow=own(new T.MeshBasicMaterial({vertexColors:true}))
 for(const [parent,groups] of batches)for(const [i,list] of groups.entries()){
  if(!list.length)continue
  const pos=[],norm=[],uv=[],rgb=[],idx=[]
  for(const [g,tint] of list){
   const from=pos.length/3
   pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array)
   col.setHex(tint)
   for(let j=0;j<g.attributes.position.count;j++)rgb.push(col.r,col.g,col.b)
   if(g.index)for(const j of g.index.array)idx.push(j+from)
   else for(let j=0;j<g.attributes.position.count;j++)idx.push(j+from)
   g.dispose()
  }
  const geo=own(new T.BufferGeometry())
  for(const [name,data,n] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
  geo.setIndex(idx)
  const item=new T.Mesh(geo,i?glow:plate)
  item.name=(id<0?'Eli':residents18[id].name)+' / '+(i?'indicators':'uniform')
  item.scale.setScalar(.001);item.castShadow=!i;item.receiveShadow=true;parent.add(item)
 }
}
// Trace narrower, tapered outlines around the existing animated head guides.
// The local strand phase drives fine glints and attenuates at grazing angles.
function groom35(look,own){
 const {id,bones}=look,head=bones.head
 const old=head.children.find(a=>a.name.startsWith('Groom / '))
 const guides=guideHair19[id]
 if(!old||!guides?.length)return
 const pos=[],idx=[],colors=[],norm=[],flow=[]
 let seed=17*id+33
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const rgb=heads19[id].hair
 const u=new T.Vector3(),v=new T.Vector3(),a=new T.Vector3(),n=new T.Vector3()
 for(const [j,line] of guides.entries()){
  for(let layer=0;layer<3;layer++){
   const m=layer===0?4:3,phase=rnd()*6.283
   const k=(layer?1.04:.82)*(.67+.62*rnd())*(id===18?.78:1)
   const variation=layer===2?1.4+rnd()*.37:1
   for(let i=0;i<line.length;i++){
    const [x,y,z,r]=line[i],t=i/(line.length-1)
    const p=line[Math.max(0,i-1)],q=line[Math.min(i+1,line.length-1)]
    a.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(a.lengthSq()<.01)a.set(0,1,0)
    a.normalize()
    if(!i)u.set(1,0,0)
    u.addScaledVector(a,-a.dot(u))
    if(u.lengthSq()<.001)u.set(0,0,1).cross(a)
    if(u.lengthSq()<.001)u.set(0,1,0).cross(a)
    u.normalize();v.crossVectors(a,u).normalize()
    const taper=1.-.978*t**(layer?3:7)
    const width=r*taper*(layer?(.114+.059*Math.sin(12*t+phase)):.824)
    const wave=phase+t*(id===12?12:3.5)
    const shift=layer?(r*.82+.5+1.33*t)*variation:0
    const cx=x+shift*(u.x*Math.cos(wave)+v.x*Math.sin(wave))
    const cy=y+shift*(u.y*Math.cos(wave)+v.y*Math.sin(wave))
    const cz=z+shift*(u.z*Math.cos(wave)+v.z*Math.sin(wave))
    const base=pos.length/3
    for(let s=0;s<m;s++){
     const theta=s*Math.PI*2/m
     n.copy(u).multiplyScalar(Math.cos(theta)).addScaledVector(v,Math.sin(theta)*.92)
     pos.push(.001*(cx+n.x*width),.001*(cy+n.y*width),.001*(cz+n.z*width))
     const gain=k*(.63+.59*Math.sin(t*2.57)+.12*Math.cos(phase+s*5.4))
     colors.push(rgb[0]*gain,rgb[1]*gain,rgb[2]*gain)
     norm.push(n.x,n.y,n.z)
     flow.push(phase,t,Math.max(0,Math.min(1,(65-y)/178)))
     if(i){const b=base+s,c=base+(s+1)%m;idx.push(b-m,c-m,b,b,c-m,c)}
    }
   }
  }
 }
 const hair=own(new T.BufferGeometry())
 for(const [name,buf] of [['position',pos],['normal',norm],['color',colors],['lock35',flow]])hair.setAttribute(name,new T.Float32BufferAttribute(buf,3))
 hair.setIndex(idx);hair.computeBoundingSphere()
 old.geometry=hair;old.castShadow=false
 old.material.roughness=.52
 old.material.customProgramCacheKey=()=>'Night shift / guide hair 35'
 old.material.onBeforeCompile=sh=>{
  sh.uniforms.sway35=look.motion
  sh.vertexShader='attribute vec3 lock35;uniform vec3 sway35;varying vec2 wave35;\n'+sh.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',
   'wave35=lock35.xy;',
   'transformed.x+=lock35.z*(.0012*sin(sway35.x*2.12+lock35.x)+sway35.z);',
   'transformed.z+=lock35.z*.0024*sin(sway35.x*1.4+lock35.y*2.);'
  ].join('\n'))
  sh.fragmentShader='varying vec2 wave35;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',[
   '#include <lights_fragment_end>',
   'float fleck35=.64+.26*cos(wave35.x*11.7+wave35.y*4.7);',
   'reflectedLight.directSpecular*=.38*fleck35;',
   'reflectedLight.indirectSpecular*=.44;',
   'reflectedLight.indirectDiffuse+=diffuseColor.rgb*.28*fleck35;'
  ].join('\n'))
 }
 old.material.needsUpdate=true
}
function shapeKey35(room,speech){
 const lamp=room.eye34
 if(!lamp||!speech||speech.i>=6)return
 const k=speech.i
 lamp.color.setHex([0xc6e4fa,0xffd0ad,0xffdcba,0xffdbb2,0xffd7b4,0xffd8ba][k])
 lamp.intensity=[1.74,5.42,1.09,1.39,1.62,1.55][k]
}
function stepCrew35(r,rig,id,talk,dt){
 const v=rig.look35??=fit35(rig.actor,rig.obj.own,id)
 const {bones,actor,eye,motion}=v
 const t=r.time+2.879*id
 const note=talk?(r.voice33?.open||0):0
 const phase=t%(3.16+.116*(id%7))
 const shut=phase<.077?phase/.077:Math.max(0,1-(phase-.077)/.15)
 const pulse=Math.pow(Math.max(0,shut),1.18)
 const shape=actor.skin.morphTargetDictionary,influence=actor.skin.morphTargetInfluences
 if(shape?.Blink!==undefined)influence[shape.Blink]=pulse
 if(shape?.BrowRaise!==undefined)influence[shape.BrowRaise]=clamp(.043+.48*note+.052*Math.sin(t*.93),0,.72)
 const weight=talk?1:.58
 const delay=Math.sin(t*2.13+1.4)+.42*Math.sin(t*1.83)
 const shift=Math.tanh(delay*4)
 const yaw=.018*shift+.022*Math.sin(.82*t)+.014*note
 const nod=.029*Math.sin(1.4*t)+.044*note+.008*Math.sin(3*t)
 bones.neck.rotateY(weight*yaw);bones.head.rotateX(weight*nod)
 bones.head.rotateZ(.021*Math.sin(t*.82)*weight)
 bones.chest.rotateX(.007*Math.sin(t*1.8))
 bones.spine_02.rotateY(.014*Math.sin(.96*t))
 eye.value.set(.095*shift,.035*Math.sin(t*.74),pulse,note)
 v.wind=T.MathUtils.damp(v.wind,clamp(turn17(actor.o.rotation.y-(v.prev??actor.o.rotation.y))/Math.max(.01,dt)*.002,-.013,.013),8,dt)
 v.prev=actor.o.rotation.y
 motion.value.set(t,weight,-v.wind)
}
function stepPilot35(r,dt,distance){
 const a=r.avatar,v=a.look35
 if(!v||!dt)return
 const speed=distance/dt
 v.motion.value.set(r.time,Math.min(1,speed*.38),0)
 const rate=clamp(turn17(r.eli.o.rotation.y-(v.prev??r.eli.o.rotation.y))/dt,-3,3)
 v.prev=r.eli.o.rotation.y
 v.follow=T.MathUtils.damp(v.follow,rate*.021,9,dt)
 if(!r.nj34?.fight){
  v.bones.chest.rotateZ(-v.follow)
  v.bones.neck.rotateY(v.follow*.64)
 }
 // The V18 solver works on the avatar clone. Integrate at 120 Hz internally
 // and skip distant idle updates, while keeping combat and turns responsive.
 v.delay+=dt
 if(v.delay>=1/48&&a.fabric){
  a.fabric(Math.min(.066,v.delay),v.prev,speed,silent)
  v.delay=0
 }
}
