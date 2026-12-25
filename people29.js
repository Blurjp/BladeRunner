const greeterIds29=[7,8,0,5,15,23,4,3,9,14,12,20,16,13,2,17,18,22]
// South Port • street shifts. Positions are in world metres outdoors and in
// floor-local metres indoors. The pedestrians never participate in route planning.
// They give way instead, so a passenger cannot block the automatic walk.
function people29(r){
 const V=T.Vector3,pi=Math.PI,hp=pi/2,tau=2*pi,{sin,cos,hypot}=Math
 const root=new T.Group(),ownList=new Set(),own=v=>{ownList.add(v);return v}
 root.name='South Port / pedestrians';r.sc.add(root)
 const random=(n,j)=>seed28(n,491,j),ids=[6,19,10,11,1,21]
 const pool=[],available=new Map(),motion=new Map()
 let frame=0,clock=0,dead=false,active=0,nearCount=0,locals=0
 const meshMats=[],colors=new Map()
 function rgb(c){
  if(!colors.has(c))colors.set(c,new T.Color(c))
  return colors.get(c)
 }
 // Screen-door occlusion leaves the player's head and close camera clear.
 function cover(m,tag){
  if(meshMats.includes(m))return
  meshMats.push(m)
  const prev=m.onBeforeCompile,key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-crosswalk29-'+tag
  m.onBeforeCompile=function(shader,renderer){
   prev.call(this,shader,renderer)
   shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',[
    '#include <clipping_planes_fragment>',
    'if(vViewPosition.z<1.25){',
    'float screen29=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));',
    'if(screen29>=smoothstep(.42,1.25,vViewPosition.z))discard;',
    '}'
   ].join('\n'))
  }
 }
 const coat=own(new T.MeshStandardMaterial({roughness:.69,metalness:.08}))
 const shell=own(new T.MeshStandardMaterial({roughness:.29,metalness:.25,side:T.DoubleSide,vertexColors:true}))
 const signal=own(new T.MeshBasicMaterial({toneMapped:false}))
 cover(coat,'cloth');cover(shell,'glaze')
 const batches=[]
 function batch(name,geo,mat,count){
  const b=own(new T.InstancedMesh(own(geo),mat,count))
  b.name='Pavement / '+name;b.count=0;b.frustumCulled=false
  b.instanceMatrix.setUsage(T.DynamicDrawUsage)
  b.setColorAt(0,rgb(0xffffff));b.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(b);batches.push(b)
  return b
 }
 function lathe(rows,segments=9){
  const pos=[],index=[]
  for(let j=0;j<rows.length;j++){
   const [y,w,d,z=0]=rows[j]
   for(let i=0;i<segments;i++){
    let a=tau*i/segments
    pos.push(w*sin(a),y,d*cos(a)+z)
    if(j){const u=(j-1)*segments+i,v=(j-1)*segments+(i+1)%segments;index.push(u,v,u+segments,u+segments,v,v+segments)}
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(index);geo.computeVertexNormals()
  return geo
 }
 // Ten sewn panels, both faces visible. The seams, reflector and dark hem
 // are part of the canopy, keeping the whole block of umbrellas in one draw.
 function canopy(){
  const geom=new T.BufferGeometry(),pos=[],idx=[],col=[]
  const rs=[[0,.241],[.064,.237],[.276,.201],[.505,.116],[.626,.024],[.646,.014],[.668,-.008]]
  for(let j=0;j<10;j++){
   const start=pos.length/3
   for(let k=0;k<rs.length;k++)for(let i=0;i<5;i++){
    let [rr,y]=rs[k],a=tau*(j+i/4)/10
    const p=sin(pi*i/4),s=k===5?1.92:k===6?.39:i===0?.65:j%2?.84:1
    rr*=1-.026*p;pos.push(sin(a)*rr,y+rr*(.017+.067*Math.pow(rr/.67,4))*p,cos(a)*rr)
    col.push(s,s,s)
    if(i&&k){const m=start+k*5+i;idx.push(m-6,m-1,m-5,m-1,m,m-5)}
   }
  }
  geom.setIndex(idx);geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geom.computeVertexNormals();return geom
 }
 const count=114
 const trunks=batch('coats',lathe([[0,.08,.11],[.038,.226,.154],[.424,.18,.141],[.827,.211,.154],[.934,.229,.13],[1,.09,.09]]),coat,count)
 const sleeves=batch('joints',lathe([[-.5,.32,.36],[-.42,.42,.47],[.38,.5,.5],[.5,.38,.38]],7),coat,count*12)
 const domes=batch('faces',lathe([[-.5,.2,.28,.073],[-.34,.4,.43,.044],[.1,.49,.51],[.38,.452,.41],[.5,.16,.1]],8),coat,count*6)
 const boxes=batch('luggage',new T.BoxGeometry(),coat,count*17)
 const rain=batch('umbrellas',canopy(),shell,count)
 const lights=batch('reflectors',new T.BoxGeometry(),signal,count*2)
 const tmp=new T.Object3D()
 // Instance position and scale share the same local frame as the full rig.
 let X=0,Y=0,Z=0,C=1,S=0,W=1,H=1,yaw=0
 function shape(mesh,x,y,z,w,h,d,color,pitch=0,bank=0){
  tmp.position.set(X+(x*C+z*S)*W,Y+y*H,Z+(z*C-x*S)*W)
  tmp.rotation.set(pitch,yaw,bank,'YXZ')
  tmp.scale.set(w*W,h*H,d*W);tmp.updateMatrix()
  const j=mesh.count++;mesh.setMatrixAt(j,tmp.matrix);mesh.setColorAt(j,rgb(color))
 }
 const textile=[0x692138,0x2c675f,0xd8893d,0x804238,0x16364b,0xab512d,0x526677,0x374363]
 const skin=[0x754936,0xd89d67,0x71402e,0x8f5640,0x442c21,0xd8ae96,0xa46c49,0xc69c6c]
 const hood=[0x1f202a,0x182a34,0x211721,0x382223,0x101525,0x817971,0x1f2021,0x5b4230]
 const brolly=[0xcd3d1d,0x345364,0x4f7475,0x213047,0xba7131,0x853231,0x4d2c52]
 function body(m,t,full){
  const {id,x,z,y=0,angle,walk,wet}=m
  X=x;Y=y+.01;Z=z;yaw=angle;C=cos(angle);S=sin(angle)
  W=full?.5*(full.scale.x+full.scale.z):.91+random(id,4)*.16
  H=full?full.scale.y:.933+random(id,2)*.117
  const n=full?full.index:id%8,outer=textile[n],hair=hood[n],face=skin[n],leg=0x19212c
  const cycle=walk/1.54*tau+random(id,3)*tau,bob=walk?.024*cos(2*cycle):.004*cos(2*t+id)
  const wrist=1.279+bob,detail=m.distance<38
  if(!full){
   const h=.61+.18*random(id,11)
   shape(trunks,0,1.504-h+bob,0,1,h,1,outer)
   shape(domes,0,1.611+bob,.01,.213,.279,.228,face)
   shape(domes,0,1.705+bob,-.021,.225,.188,.232,hair)
   if(detail){
    shape(boxes,0,1.632+bob,.123,.147,.032,.017,leg)
    shape(sleeves,0,1.483+bob,0,.36,.097,.29,leg)
    shape(boxes,0,1.255+bob,.152,.019,.38,.017,leg)
    shape(lights,.093,1.352+bob,.136,.083,.015,.016,0xc9a867)
    if(m.bag){shape(boxes,0,1.226+bob,-.183,.314,.419,.18,hair);shape(boxes,0,1.09+bob,-.27,.278,.146,.037,leg)}
   }
   for(let side of [-1,1]){
    const a=walk?side*sin(cycle):0,b=walk?Math.max(0,side*cos(cycle)):0
    const legX=side*.101,ankleY=.101+.125*b,ankleZ=.312*a,kneeZ=.151*a+.221*b+.047,kneeY=.453+bob+.067*b,hipY=.903+bob
    const limb=(x,y,z,h,k,g,c)=>shape(sleeves,x,(y+h)/2,(z+k)/2,g,hypot(y-h,z-k)+.053,g,c,Math.atan2(z-k,y-h))
    limb(legX,hipY,0,kneeY,kneeZ,.188,leg)
    limb(legX,kneeY,kneeZ,ankleY,ankleZ,.142,leg)
    shape(boxes,legX,ankleY-.05,ankleZ+.047,.134,.094,.249,hair,.4*b)
    const armX=.246*side,held=side===1&&wet,hz=held?.2:-a*.219+.04,hy=held?wrist:.932+bob
    limb(armX,1.403+bob,0,1.14+bob,-a*.127-.065,.139,outer)
    limb(armX,1.14+bob,-a*.127-.065,hy,hz,.121,outer)
    if(detail)shape(domes,armX,hy,hz,.106,.132,.115,face)
   }
  }
  if(wet){
   let shade=brolly[id%brolly.length],x=.246,z=.2,pitch=.047+.024*cos(t*1.97+id),bank=.128+.058*sin(t*1.48+id)
   shape(rain,x-.066,1.903+bob,z+.043,1,1,1,shade,pitch,bank)
   shape(boxes,x-.023,1.63+bob,z+.019,.018,1.016,.018,0x151b21,pitch,bank*.62)
   shape(boxes,x-.067,2.144+bob,z+.042,.032,.066,.032,0x131920)
   if(detail){
    shape(boxes,x,wrist,z,.038,.246,.038,0x211919,pitch,bank)
    shape(lights,x,1.385+bob,z,.047,.011,.048,0xdda34c)
   }
  }
  return wrist
 }

 // Bind each mouth to its own lip seam. The four neutral donor curves come
 // from landmarks19.json using the same fit as cast21_bake.py, in millimetres.
 // All changes stay on the clone. The original skeleton and facial UVs are shared.
 function performer(actor,base){
  const seam={
   0:[-5.323,26.139,-1.511,.367,1627.895,135],
   2:[-.364,25.631,-2.547,.562,1599.897,96],
   3:[1.256,25.777,-4.771,.272,1619.002,99],
   4:[-1.346,21.541,-3.269,.652,1599.595,98]
  }
  const skin=actor.skin,g=skin.geometry,src=actors[base].userData.skin.geometry.attributes.position
  const shape=g.morphAttributes.position[skin.morphTargetDictionary.JawOpen]
  const [cx,w,a,b,h,z0]=seam[base],oral=new Float32Array(src.count*3),smooth=T.MathUtils.smoothstep
  for(let j=0;j<src.count;j++){
   const x=src.getX(j)*1000,y=src.getY(j)*1000,z=src.getZ(j)*1000
   const u=(x-cx)/w,v=y-(a*u*u+b*u+h)
   oral[3*j]=u;oral[3*j+1]=v;oral[3*j+2]=smooth(z,z0-13,z0+7)
   if(y<1500||y>1680||Math.abs(x)>109)continue
   const k=smooth(z,z0-65,z0-16)*(1-smooth(Math.abs(x),35,83))*(1-smooth(v,-7,5))*smooth(y,1531,h-23)
   shape.setXYZ(j,0,-.0145*k,-.003*k)
  }
  shape.needsUpdate=true
  g.setAttribute('oral29',new T.BufferAttribute(oral,3))
  const mat=skin.material,original=mat.onBeforeCompile,signal={value:new T.Vector4()}
  mat.customProgramCacheKey=()=>'HighWater-speaker-29'
  mat.onBeforeCompile=function(shader,renderer){
   original.call(this,shader,renderer)
   shader.uniforms.syllable29=signal
   shader.vertexShader='attribute vec3 oral29;varying vec3 lips29;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlips29=oral29;')
   shader.fragmentShader='varying vec3 lips29;uniform vec4 syllable29;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',[
     '#include <roughnessmap_fragment>',
     'roughnessFactor=mix(roughnessFactor,.68,.84*mappedUV19.z);',
     'float aperture29=syllable29.x*(1.-syllable29.y);',
     'float sx29=lips29.x/(.956-.33*syllable29.w+.095*syllable29.z);',
     'float extent29=sqrt(max(0.,1.-sx29*sx29))*(.43+4.12*aperture29);',
     'float sy29=lips29.y+.92*aperture29;',
     'float f29=clamp(.45*fwidth(sy29),.45,1.2);',
     'float mask29=(1.-smoothstep(.86,1.,abs(sx29)))*(1.-smoothstep(extent29-f29,extent29+f29,abs(sy29)));',
     'vec3 mouth29=mix(vec3(.11,.014,.02),vec3(.013,.003,.006),smoothstep(-3.7,-.29,sy29));',
     'float teeth29=smoothstep(-.1,.76,sy29)*smoothstep(.11,.60,aperture29)*(1.-smoothstep(.51,.83,abs(sx29)));',
     'vec3 enamel29=vec3(.67,.53,.45)*(.79+.083*cos(19.*sx29));',
     'diffuseColor.rgb=mix(diffuseColor.rgb,mix(mouth29,enamel29,teeth29),lips29.z*mask29);'
    ].join('\n'))
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal,.76*mappedUV19.z));')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=1.-.69*mappedUV19.z;reflectedLight.indirectSpecular*=1.-.63*mappedUV19.z;')
  }
  return signal
 }
 function rigFor(id,index){
  const obj=openWard18(0,id),actor=obj.actor,bones={}
  actor.o.traverse(m=>{
   if(m.isBone)bones[m.name]=m
   if(m.isSkinnedMesh){
    m.castShadow=true;m.receiveShadow=true
    m.material.emissive.setHex(0x0c1219)
    if(index>=0)cover(m.material,'skin')
   }
  })
  actor.o.name='On shift / '+residents18[id].name
  const speech=index<0?performer(actor,donor19(id)):null
  return {obj,actor,bones,index,speech,scale:actor.o.scale.clone(),key:null,ttl:0}
 }
 function release(rig){
  const {obj,actor}=rig
  actor.mix.stopAllAction();actor.mix.uncacheRoot(actor.o)
  actor.o.removeFromParent();actor.shadow.removeFromParent()
  for(const a of obj.owned)a.dispose()
  obj.owned.clear()
  const i=meshMats.indexOf(actor.skin.material)
  if(i>=0)meshMats.splice(i,1)
 }
 const rot=new T.Quaternion()
 function move(rig,m,dt,t){
  const {actor:a,bones}=rig,o=a.o,parent=m.inside?r.room.root:root
  if(o.parent!==parent)parent.add(o,a.shadow)
  const first=rig.key!==m.id
  rig.key=m.id;rig.ttl=frame
  o.visible=a.shadow.visible=true;o.position.set(m.x,.019+(m.y||0),m.z)
  a.shadow.position.set(m.x,.022+(m.y||0),m.z)
  o.rotation.y=first?m.angle:o.rotation.y+turn17(m.angle-o.rotation.y)*(1-Math.exp(-8*dt))
  const q=m.inside?r.d.room:r.foot,close=q&&hypot(q.x-m.x,q.z-m.z)<2.65
  let look=m.look||null
  if(close&&(m.staff||cos(o.rotation.y)*(q.z-m.z)+sin(o.rotation.y)*(q.x-m.x)>0))look={x:q.x,y:1.59,z:q.z}
  const line=m.host&&r.converse29
  const mouth=line&&{...silent,open:line.open||0,...line.mouth}
  const voice=mouth?mouth.open:m.talk?Math.max(0,.36+.22*sin(14.85*t)+.185*sin(23.7*t+m.id)+.076*cos(t*6.63)):0
  pose22(a,m.walk?'Walk':m.talk?'Talk':'Idle',dt,{virtual:m,offset:random(m.id,9)*7.4,look,speech:voice,reach:m.reach||0})
  const key=a.skin.morphTargetDictionary?.JawOpen
  if(key!==undefined)a.skin.morphTargetInfluences[key]=mouth?voice*.92:voice*.69
  if(m.host&&(mouth||rig.reading)){
   if(!rig.garment)rig.garment=tailor(a.skin,donor19(a.id))
   rig.garment(dt,o.rotation.y,0,mouth||silent)
   const vis=mouth||silent
   rig.speech.value.set(vis.open,vis.close,vis.wide,vis.round)
   rig.reading=!!mouth
   if(mouth)a.skin.morphTargetInfluences[a.skin.morphTargetDictionary.Smile]=.024+.18*mouth.wide
  }
  if(m.wet){
   const h=body(m,t,rig)
   const wrist=o.localToWorld(new V(.246,h,.2))
   const elbow=new V(.61,-.85,.03).applyQuaternion(o.getWorldQuaternion(rot))
   solve17(bones.upperarm_l,bones.lowerarm_l,bones.hand_l,wrist,elbow,1)
  }
 }
 let concierge=null,assignment=null,host=null
 function greeter(){return concierge}
 function shift(){
  if(assignment===r.room)return
  assignment=r.room
  if(host)release(host)
  host=concierge=null
  if(!assignment)return
  const p=r.address||near28(r.foot.x,r.foot.z-20.5)
  const id=greeterIds29[p.kind],W=assignment.width/2
  host=rigFor(id,-1)
  concierge={actor:host.actor,id,x:W-2.54,z:3.93,approach:[W-3.79,4.44]}
 }
 function interior(dt,t,crowd){
  const q=r.d.room||{x:0,z:r.room.depth/2},b=r.room
  const {x,z,id}=concierge,near=hypot(x-q.x,z-q.z)<3.45
  const engaged=!!r.converse29
  const angle=engaged||near?Math.atan2(q.x-x,q.z-z):-1.05+.19*cos(t*.5+id)
  const look=engaged||near?{x:q.x,y:1.595,z:q.z}:{x:0,y:1.51,z:b.depth/2}
  move(host,{x,z,id:-300-id,host:true,inside:true,staff:true,angle,look,talk:engaged},dt,t)
  const back=b.depth/2
  for(let j=0;j<2;j++){
   const spot=b.spots[j+2],s=j?1:-1
   let x=spot.x-s*1.92,z=spot.z-.87
   if(b.walls.some(([X,Z,w,d])=>Math.abs(x-X)<w+.39&&Math.abs(z-Z)<d+.39)){
    x=spot.x+s*1.93
    if(b.walls.some(([X,Z,w,d])=>Math.abs(x-X)<w+.39&&Math.abs(z-Z)<d+.39))continue
   }
   const dx=spot.lookX-x,dz=spot.lookZ-z
   const idx=-102-j
   let human={id:idx,x,z,inside:true,staff:true,angle:Math.atan2(dx,dz),distance:hypot(x-q.x,z-q.z)}
   if(near&&engaged)human.distance+=.45
   human.look={x:spot.lookX,y:1.23,z:spot.lookZ}
   human.reach=.49*Math.max(0,sin(t*1.25+j*2+id))**2
   if(human.distance<2.6)human.angle=Math.atan2(q.x-x,q.z-z)
   if(human.distance<.96){
    human.x=x-.43*Math.sign(dx)
    if(b.walls.some(([X,Z,w,d])=>Math.abs(human.x-X)<w+.34&&Math.abs(z-Z)<d+.34))human.x=x
   }
   if(human.distance>.46&&Math.abs(z)<back-.74)crowd.push(human)
  }
 }
 // A clockwise loop with continuous tangent. Distance, rather than frame count,
 // sets the stride, so a low frame rate or a turn can't make feet skate backwards.
 function loop(s,x1,z1,x2,z2,radius){
  const w=x2-x1-2*radius,d=z2-z1-2*radius,c=hp*radius
  let u=s%(2*(w+d)+4*c)
  if(u<w)return [x1+radius+u,z1,hp]
  u-=w
  if(u<c){let a=u/radius;return [x2-radius+radius*sin(a),z1+radius-radius*cos(a),hp-a]}
  u-=c
  if(u<d)return [x2,z1+radius+u,0]
  u-=d
  if(u<c){let a=u/radius;return [x2-radius+radius*cos(a),z2-radius+radius*sin(a),-a]}
  u-=c
  if(u<w)return [x2-radius-u,z2,-hp]
  u-=w
  if(u<c){let a=u/radius;return [x1+radius-radius*sin(a),z2-radius+radius*cos(a),-hp-a]}
  u-=c
  if(u<d)return [x1,z2-radius-u,-pi]
  u-=d
  let a=u/radius
  return [x1+radius-radius*cos(a),z1+radius-radius*sin(a),-pi-a]
 }
 function outside(q,t,crowd){
  const d=r.d,maxRange=92,lot=near28(q.x,q.z),flight=!r.foot
  if(flight&&d.y>98)return
  const C=cos(d.yaw),S=sin(d.yaw),ship=r.ship
  const allowed=(x,z)=>!(r.street29?.blocked?.(x,z,.28)||r.city.hit(x,.12,z,.31,.31,1.65))
  for(let a=lot.a-1;a<=lot.a+1;a++)for(let b=lot.b-1;b<=lot.b+1;b++){
   const ox=a*block28,oz=b*block28
   if(hypot(q.x-ox,q.z-oz)>maxRange+64)continue
   const cell=Math.floor(seed28(a,b,89)*4294967295)
   const pick=k=>random(cell,k),time=t+250*pick(4)
   const idAt=j=>(Math.imul(cell,137)+j)>>>0
   function add(k,X,Z,angle,walk=0,extra=null){
    let x=X+ox,z=Z+oz
    const distance=hypot(q.x-x,q.z-z)
    if(distance>maxRange)return
    const id=idAt(k),p=motion.get(id),wet=d.light===1&&!extra?.shelter&&(random(id,7)>.23||extra?.rain)
    if((d.y<3.5||!flight)&&ship){
     const dx=x-d.x,dz=z-d.z
     if(Math.abs(C*dx-S*dz)<ship.width/2+.35&&Math.abs(S*dx+C*dz)<ship.length/2+.35)return
    }
    // Step sideways near Eli and ease back to the same deterministic lane.
    if(!flight&&(distance<2.4||p)){
     const dx=cos(angle),dz=-sin(angle),u=(x-q.x)*dx+(z-q.z)*dz
     let side=p?.side||(u>=0?1:-1)
     let shift=0
     if(distance<2.4&&Math.abs(u)<1.05&&!extra?.vendor){
      const k=1-T.MathUtils.smoothstep(distance,.62,2.4)
      shift=side*(1.05-u*side)*k
      if(!allowed(x+dx*shift,z+dz*shift)){
       side=-side;shift=side*(1.05-u*side)*k
       if(!allowed(x+dx*shift,z+dz*shift))shift=0
      }
     }
     shift=p?T.MathUtils.damp(p.shift,shift,17,Math.min(.125,t-p.t)):shift
     if(Math.abs(shift)>.015){
      x+=shift*dx;z+=shift*dz
      motion.set(id,{t,side,shift,frame})
     }
     if(hypot(q.x-x,q.z-z)<.48)return
    }
    crowd.push({id,x,z,angle,walk,distance,wet,bag:random(id,8)<.22,...extra})
   }
   // Keep the centre aisle open for arrivals and wheelchairs.
   for(let s of [-1,1]){
    const k=s<0?0:30,pace=1.11+.35*pick(k+1)
    for(let j=0;j<10;j++){
     let walk=time*pace+(j+pick(j+k+7)*.47)*7.92
     const [x,z,yaw]=loop(walk,5.73,30.13,37.67,38.79,1.17)
     add(k+j,s*x,z,s*yaw,walk)
    }
    let line=pick(71)>.5?-1:1
    let offset=s===line?0:9.28
    const X=s*(5.14+offset),Z=22.13
    const phase=(time+s*2+7)%9.6
    for(let j=0;j<2;j++){
     const x=X+(j-.5)*1.415,z=Z+(j-.5)*.51,f=j?-1:1
     const look={x:ox+x+f*1.415,y:1.57,z:oz+z+f*.51}
     add(k+12+j,x,z,Math.atan2(1.415*f,.51*f),0,{look,talk:j?phase>4.81&&phase<8.97:phase>.44&&phase<4.27,rain:j===0})
    }
   }
   // The outer walk rounds the corner beyond the bollards at (+/-42,42).
   for(let j=0;j<32;j++){
    const walk=time*1.48+(j+.59*pick(123+j))*10.695
    const [x,z,yaw]=loop(walk,-43.35,-43.35,43.35,43.35,2.7)
    add(66+j,x,z,yaw,walk)
   }
   if(!route28.some(([u,v])=>a===u&&b===v))continue
   const vendor={x:ox-12.85,y:1.62,z:oz+26.6},buyer={x:ox-11.85,y:1.52,z:oz+28.8}
   add(50,-12.85,26.6,.37,0,{vendor:true,shelter:true,y:.08,look:buyer,talk:time%8<3.66,reach:.47*Math.max(0,sin(time*1.1))})
   add(51,-11.85,28.8,-2.78,0,{shelter:true,look:vendor,talk:time%8>4.1&&time%8<7.2})
   add(52,12,28.45,-.22+.56*sin(.34*time),0,{shelter:true,bag:true})
  }
  for(const [id,s] of motion)if(s.frame!==frame)motion.delete(id)
 }

 function step(dt){
  if(dead)return
  ++frame;clock+=dt
  for(const b of batches)b.count=0
  const crowd=[]
  shift()
  if(host)interior(dt,clock,crowd)
  outside(r.foot||r.d,clock,crowd)
  for(const m of crowd){
   const retained=available.has(m.id)
   m.priority=m.distance-(retained?1.35:0)-(m.inside?21:0)
  }
  crowd.sort((a,b)=>a.priority-b.priority)
  if(crowd.length>count)crowd.length=count
  // Indoor staff stay in the real rigs. The same slot and its hand props
  // follow a walker while crossing the camera's radius in either direction.
  const nearby=crowd.filter(m=>m.inside||(r.foot||r.d.y<9)&&m.priority<12).slice(0,ids.length)
  const keep=new Set(nearby.map(m=>m.id))
  for(let [key,rig] of available)if(!keep.has(key)){
   available.delete(key);rig.key=null;rig.actor.o.visible=false;rig.actor.shadow.visible=false
  }
  if(pool.length<nearby.length){
   let n=Math.min(nearby.length-pool.length,host?2:1)
   while(n-->0)pool.push(rigFor(ids[pool.length],pool.length))
  }
  let rigCount=host?1:0
  for(let m of crowd){
   let rig=available.get(m.id)
   if(!rig&&keep.has(m.id)){
    rig=pool.find(o=>o.key===null)
    if(rig)available.set(m.id,rig)
   }
   if(rig){move(rig,m,dt,clock);rigCount++}
   else if(!m.inside)body(m,clock,null)
  }
  for(const b of batches){
   b.visible=b.count>0
   if(!b.visible)continue
   for(const attr of [b.instanceMatrix,b.instanceColor]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,attr.itemSize*b.count);attr.needsUpdate=true
   }
  }
  active=crowd.length+(host?1:0)
  nearCount=rigCount
  locals=crowd.filter(m=>m.inside).length+(host?1:0)
 }
 function dispose(){
  if(dead)return
  dead=true
  for(let rig of pool)release(rig)
  if(host)release(host)
  host=concierge=assignment=null
  for(let item of ownList)item.dispose()
  motion.clear();available.clear();ownList.clear();colors.clear()
  root.removeFromParent();root.clear();pool.length=meshMats.length=0
  rain.count=active=nearCount=locals=0
 }
 return {step,dispose,greeter,root,get visibleCount(){return active},get rigCount(){return nearCount},
  get staffCount(){return locals},get umbrellaCount(){return rain.count},get poolSize(){return pool.length+(host?1:0)}}
}
