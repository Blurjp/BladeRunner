// The Standby Seat / crew shuttle interior. All navigation uses the bus's
// original +X forward, +Z platform local frame. World-space transit and
// route scheduling stay in the caller. One controller owns one coach.
const cabinLayout48=Object.freeze({
 // Bounds include shoulder clearance from rails, grips and the wheel humps.
 aisle:Object.freeze([-1.552,1.595,-.281,.285]),
 rear:Object.freeze([-3.31,-1.482,-.175,.175]),
 vestibule:Object.freeze([.595,1.325,.25,.635]),
 threshold:Object.freeze([.595,1.325,.635,1.754]),
 platform:Object.freeze([-3.57,3.57,1.754,3.12]),
 floor:.34,seatX:-.94,doorX:.96,hingeY:.707,hingeZ:-.849
})
const ease48=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
const turn48=x=>Math.atan2(Math.sin(x),Math.cos(x))
const in48=(x,z,[x0,x1,z0,z1])=>x>=x0&&x<=x1&&z>=z0&&z<=z1
function doorLimit48(fraction){
 // Track the actual outer edge of the V47 sliding leaf, not the command
 // percentage. A partly open door has an asymmetric passage.
 const edge=1.633-1.375*ease48((fraction-.158)/.842)
 return Math.max(cabinLayout48.threshold[0],edge+.292)
}
function walkable48(x,z,door){
 const m=cabinLayout48
 if(in48(x,z,m.aisle)||in48(x,z,m.rear)||in48(x,z,m.vestibule)||in48(x,z,m.platform))return true
 return in48(x,z,m.threshold)&&x>=doorLimit48(door)
}
function cabinZone48(z){
 return z>=cabinLayout48.platform[2]?'platform':z>cabinLayout48.vestibule[3]?'threshold':'inside'
}
// Only unsprung local coordinates belong in a save. Using pose().feet would
// bake the current heave and the height of the entrance tread into a restore.
function initialRider48(){
 const x=cabinLayout48.doorX,z=1.93
 return {x,z,yaw:0,pitch:0,phase:'walk',progress:0,originX:x,originZ:z,originYaw:0,
  glance:0,stride:0,gait:0,footSpeed:0,zone:'platform',door:1}
}
function validRider48(s){
 if(!s||![s.x,s.z,s.door].every(Number.isFinite)||!walkable48(s.x,s.z,s.door)||cabinZone48(s.z)!==s.zone)return false
 const inRange=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max
 if(!inRange(s.yaw,-Math.PI,Math.PI)||!inRange(s.pitch,-.76,.72)||
    !inRange(s.progress,0,1)||!inRange(s.glance,-1.45,1.45)||!inRange(s.originYaw,-Math.PI,Math.PI)||
    !inRange(s.stride,0,2*Math.PI)||!inRange(s.gait,0,1)||!inRange(s.footSpeed,0,1.541)||
    !inRange(s.originX,-3.57,3.57)||!inRange(s.originZ,-.281,3.12))return false
 if(s.phase==='walk')return s.progress===0
 if(!['sitting','seated','standing'].includes(s.phase)||s.zone!=='inside')return false
 if(s.phase==='seated'&&s.progress!==1||s.phase==='sitting'&&s.progress===1||
    s.phase==='standing'&&s.progress===0)return false
 const seat=cabinLayout48.seatX,k=ease48(s.progress/.384)
 return Math.abs(s.originX-seat)<=.409&&in48(s.originX,s.originZ,cabinLayout48.aisle)&&
  Math.abs(s.x-(s.originX+(seat-s.originX)*k))<1e-7&&
  Math.abs(s.z-(s.originZ+(.027-s.originZ)*k-.192*ease48((s.progress-.41)/.59)))<1e-7
}
// Extract the actual cushion, latch and piping by the bounds in coach47.
// Restore the source untouched on disposal. The moving vertices still use
// the existing cabin draw call, lighting and UVs.
function cushion48(T,shell){
 const part=shell.getObjectByName('Cabin • six folding seats')
 const src=part.geometry,index=src.index.array,v=src.attributes.position,n=src.attributes.normal
 const chosen=new Set(),fixed=new Set(),{seatX,hingeY,hingeZ}=cabinLayout48
 const fits=i=>Math.abs(v.getX(i)-seatX)<.246&&v.getY(i)>.68&&v.getY(i)<1.175&&
  v.getZ(i)>-.917&&v.getZ(i)<-.73
 for(let j=0;j<index.length;j+=3){
  const ids=index.subarray(j,j+3),set=ids.every(fits)?chosen:fixed
  for(const id of ids)set.add(id)
 }
 if(!chosen.size||[...chosen].some(i=>fixed.has(i)))throw Error('Coach seat hinge no longer isolated')
 const geo=src.clone(),pos=geo.attributes.position,nor=geo.attributes.normal
 pos.setUsage(T.DynamicDrawUsage);nor.setUsage(T.DynamicDrawUsage)
 let last=-1
 part.geometry=geo
 return {adjust(fraction){
  if(last===fraction)return
  last=fraction
  const a=fraction*Math.PI/2,cos=Math.cos(a),sin=Math.sin(a)
  for(const i of chosen){
   const y=v.getY(i)-hingeY,z=v.getZ(i)-hingeZ
   pos.setXYZ(i,v.getX(i),hingeY+y*cos-z*sin,hingeZ+y*sin+z*cos)
   nor.setXYZ(i,n.getX(i),n.getY(i)*cos-n.getZ(i)*sin,n.getY(i)*sin+n.getZ(i)*cos)
  }
  pos.needsUpdate=nor.needsUpdate=true
 },dispose(){part.geometry=src;geo.dispose()}}
}
// Trim only this coach's near wall and furnishings, above the floor. A
// view-space plane parallel to the image stays between the lens and Eli.
// No renderer state, global clipping planes or extra draw calls required.
function cutaway48(body){
 const depth={value:0},hooks=new Map()
 body.traverse(mesh=>{
  if(!mesh.isMesh||hooks.has(mesh.material))return
  const m=mesh.material,compile=m.onBeforeCompile,key=m.customProgramCacheKey
  const baseKey=key.call(m)
  hooks.set(m,{compile,key})
  m.customProgramCacheKey=()=>baseKey+' / cabin48'
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer)
   shader.uniforms.cabinDepth48=depth
   shader.vertexShader='varying float coachY48;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\ncoachY48=position.y;')
   shader.fragmentShader='uniform float cabinDepth48; varying float coachY48;\n'+shader.fragmentShader.replace(
    '#include <clipping_planes_fragment>',
    '#include <clipping_planes_fragment>\nif(coachY48>.35 && cabinDepth48*gl_FragCoord.w>1.) discard;')
  }
  m.needsUpdate=true
 })
 return {depth,dispose(){
  depth.value=0
  for(const [m,v] of hooks){m.onBeforeCompile=v.compile;m.customProgramCacheKey=v.key;m.needsUpdate=true}
  hooks.clear()
 }}
}

function makeCabin48(T,coach){
 const root=coach.root,body=root.getObjectByName('Sprung coachwork')
 if(!body||!root.userData.door47)throw Error('Expected a crew shuttle from makeCoach47')
 const hinge=cushion48(T,body),cut=cutaway48(body),m=cabinLayout48
 const {PI:pi,sin,cos}=Math
 const clamp=(a,l,h)=>Math.max(l,Math.min(a,h)),mix=(a,b,k)=>a+(b-a)*k
 const upright=new T.Vector3(0,1,0),orient=new T.Quaternion()
 const local=new T.Vector3(),feet=new T.Vector3(),eye=new T.Vector3(),hips=new T.Vector3()
 const target=new T.Vector3(),cameraPoint=new T.Vector3(),temp=new T.Vector3(),inverse=new T.Matrix4()
 const world=(v,x,y,z)=>v.set(x,y,z).applyMatrix4(body.matrixWorld)
 const duration=1.67
 let x=m.doorX,z=1.93,yaw=0,pitch=0,phase='walk',progress=0,sit=0,fold=0
 let originX=x,originZ=z,originYaw=yaw,glance=0,door=0,blocked=false,stopped=true
 let prior=null,stride=0,gait=0,speed=0,disposed=false,viewCamera=null,cameraSettings=null
 const onSeat=()=>phase==='walk'&&Math.abs(x-m.seatX)<=.409&&Math.abs(z)<.301
 function interact(){
  if(disposed)return false
  if(onSeat()){
   phase='sitting';originX=x;originZ=z;originYaw=yaw;glance=0
   return true
  }
  if(phase==='seated'){
   // On rising, return to the aisle, never to the vehicle's old world position.
   phase='standing';originX=m.seatX;originZ=.017;originYaw=pi
   return true
  }
  return false
 }
 function walk(dt,forward,strafe,turn,look,exitLocked){
  const count=Math.max(1,Math.ceil(dt/.013))
  const h=dt/count,n=Math.max(1,Math.hypot(forward,strafe))
  let length=0
  for(let j=0;j<count;j++){
   pitch=clamp(pitch+look*h,-.76,.72)
   if(phase!=='walk'){
    if(phase==='seated')glance=clamp(glance+turn*h,-1.45,1.45)
    if(phase==='standing')glance*=Math.exp(-h*6)
    progress=clamp(progress+(phase==='sitting'?1:phase==='standing'?-1:0)*h/duration,0,1)
    const align=ease48(progress/.384)
    sit=ease48((progress-.41)/.59)
    fold=ease48((progress-.121)/.31)
    x=mix(originX,m.seatX,align)
    z=mix(originZ,.027,align)-.192*sit
    yaw=turn48(originYaw+turn48(pi-originYaw)*align+glance)
    if(progress===1)phase='seated'
    if(progress===0)phase='walk'
    continue
   }
   yaw=turn48(yaw+turn*h)
   const f=h*(cabinZone48(z)==='threshold'?.93:1.54)/n
   const dx=f*(strafe*cos(yaw)-forward*sin(yaw)),dz=f*(-forward*cos(yaw)-strafe*sin(yaw))
   const X=x,Z=z
   if(walkable48(x+dx,z,door))x+=dx
   if(walkable48(x,z+dz,exitLocked?0:door))z+=dz
   length+=Math.hypot(x-X,z-Z)
  }
  speed=dt>0?length/dt:0
  stride=(stride+length*4.97)%(2*pi)
  gait+=(Math.min(1,speed)-gait)*(1-Math.exp(-dt*11))
 }
 function pose(){
  const zone=cabinZone48(z)
  // At the step, fade suspension motion out over the edge of the tread.
  // Platform height and tilt follow the road frame, not the sprung cabin.
  const floor=m.floor-.061*ease48((z-1.073)/.134)
  const ramp=ease48((z-1.355)/.32)
  root.updateWorldMatrix(true,true)
  world(feet,x,floor,z)
  if(ramp>0)feet.lerp(temp.set(x,0,z).applyMatrix4(root.matrixWorld),ramp)
  local.copy(feet).applyMatrix4(inverse.copy(body.matrixWorld).invert())
  const y=local.y
  world(eye,x,y+1.612-.464*sit+gait*.016*sin(stride*2),z-.449*sit)
  world(hips,x,y+.966-.443*sit,z-.494*sit)
  body.getWorldQuaternion(orient)
  root.getWorldDirection(temp)
  const angle=turn48(yaw+Math.atan2(temp.x,temp.z))
  return {zone,phase,sit,fold,speed,door,blocked,stopped,canSit:onSeat(),canStand:phase==='seated',
   canDepart:zone==='inside'&&door<=.0001,canExit:stopped&&doorLimit48(door)<m.threshold[1],
   local:local.clone(),feet:feet.clone(),eye:eye.clone(),hips:hips.clone(),yaw:angle,
   localYaw:yaw,pitch,rotation:orient.clone().multiply(new T.Quaternion().setFromAxisAngle(upright,yaw-glance+pi))}
 }
 function update(time,opts={}){
  if(disposed)throw Error('Disposed crew cabin')
  const {forward=0,strafe=0,turn=0,look=0,speed:motion=0}=opts
  const dt=clamp(opts.dt??(prior==null?0:time-prior),0,.25)
  prior=time
  stopped=opts.docked!==false&&Math.abs(motion)<.001
  const command=stopped?clamp(opts.door??door,0,1):0
  blocked=cabinZone48(z)==='threshold'&&command<door
  // The driver must wait until canDepart; a person on the tread holds
  // the leaf open. No world translation is performed here.
  if(!blocked)door=command
  coach.update(time,{...opts,door})
  if(!opts.hold)walk(dt,forward,strafe,turn,look,opts.exitLocked)
  hinge.adjust(fold)
  return pose()
 }
 // Hand off a street walker in their current position, not at a scripted
 // entry mark. Useful also for restoring a standing passenger or a save.
 function place(worldFeet,worldYaw){
  if(disposed||phase!=='walk')return false
  root.updateWorldMatrix(true,true)
  const at=root.worldToLocal(worldFeet.clone())
  if(at.z<m.platform[2])at.copy(body.worldToLocal(worldFeet.clone()))
  if(!walkable48(at.x,at.z,door))return false
  x=at.x;z=at.z
  root.getWorldDirection(temp)
  yaw=Number.isFinite(worldYaw)?turn48(worldYaw-Math.atan2(temp.x,temp.z)):0
  pitch=0;speed=gait=0
  return true
 }
 function releaseView(){
  cut.depth.value=0
  if(viewCamera){
   viewCamera.near=cameraSettings.near;viewCamera.fov=cameraSettings.fov
   viewCamera.updateProjectionMatrix()
   viewCamera=cameraSettings=null
  }
 }
 function needsCut(from,to){
  // Probe along the camera boom and the sightline to the player's head.
  // Outside the vehicle the open platform has an unobstructed rear view.
  for(let j=0;j<=14;j++){
   const t=j/14,x=mix(from.x,to.x,t),z=mix(from.z,to.z,t)
   if(z>=1.754)continue
   if(Math.abs(z)<.30&&x> -3.27&&x<1.629)continue
   if(x>=Math.max(.54,doorLimit48(door))&&x<1.38&&z>0)continue
   return true
  }
  return false
 }
 function view(camera,firstPerson=false){
  if(!camera.isPerspectiveCamera)throw Error('Cabin view expects THREE.PerspectiveCamera')
  if(viewCamera!==camera){
   releaseView()
   viewCamera=camera;cameraSettings={near:camera.near,fov:camera.fov}
  }
  const people=pose(),base=people.local
  const sn=sin(yaw),cs=cos(yaw)
  const right=.286,arm=2.065
  let section=false
  if(firstPerson){
   cameraPoint.copy(people.eye)
   target.set(-sn*cos(pitch),sin(pitch),-cs*cos(pitch)).applyQuaternion(orient).add(cameraPoint)
  }else{
   target.set(x,base.y+1.252-.266*sit,z-.455*sit)
   cameraPoint.set(target.x+arm*sn+right*cs,clamp(target.y+.406-arm*Math.tan(pitch),.87,2.216),
    target.z+arm*cs-right*sn)
   section=needsCut(cameraPoint,target)
   cameraPoint.applyMatrix4(body.matrixWorld);target.applyMatrix4(body.matrixWorld)
  }
  const focus=cameraPoint.distanceTo(target)
  cut.depth.value=section?Math.max(0,focus-.264):0
  camera.position.copy(cameraPoint)
  if(camera.parent)camera.parent.worldToLocal(camera.position)
  camera.lookAt(target)
  camera.near=firstPerson?.024:.048;camera.fov=firstPerson?71:59
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  return {cutaway:section,showActor:!firstPerson,focus,cutDepth:cut.depth.value}
 }
 // Optional bridge to walker39. Sample Eli's ordinary locomotion or idle
 // animation before posing; provide solve17 to pin the hands and shoes.
 function actor(walker,firstPerson=false,solve){
  const a=walker.a,o=a.o,bones=walker.hero?.avatar?.look35?.bones,info=pose()
  o.visible=!firstPerson
  if(a.shadow)a.shadow.visible=false
  o.position.copy(info.feet);o.quaternion.copy(info.rotation)
  if(o.parent){
   o.parent.worldToLocal(o.position)
   o.quaternion.premultiply(o.parent.getWorldQuaternion(new T.Quaternion()).invert())
  }
  if(!bones?.pelvis||!sit)return info
  const offset=info.hips.clone().sub(bones.pelvis.getWorldPosition(temp)).multiplyScalar(sit)
  if(o.parent)offset.applyQuaternion(o.parent.getWorldQuaternion(new T.Quaternion()).invert())
  o.position.add(offset)
  if(typeof solve==='function'){
   for(const sign of [-1,1]){
    const side=sign===1?'l':'r'
    const leg=world(new T.Vector3(),m.seatX+sign*.147,.443,-.139)
    const hand=world(new T.Vector3(),m.seatX+sign*.176,.997,-.37)
    solve(bones['thigh_'+side],bones['calf_'+side],bones['foot_'+side],leg,
     new T.Vector3(.135*sign,.32,1).applyQuaternion(orient),sit)
    solve(bones['upperarm_'+side],bones['lowerarm_'+side],bones['hand_'+side],hand,
     new T.Vector3(.38*sign,-1,-.34).applyQuaternion(orient),sit)
   }
  }
  return info
 }
 function snapshot(){
  return {x,z,yaw,pitch,phase,progress,originX,originZ,originYaw,glance,stride,gait,
   footSpeed:speed,zone:cabinZone48(z),door}
 }
 function restore(s){
  if(disposed||!validRider48(s)||s.door<0||s.door>1)return false
  ;({x,z,yaw,pitch,phase,progress,originX,originZ,originYaw,glance,stride,gait,door,footSpeed:speed}=s)
  sit=ease48((progress-.41)/.59);fold=ease48((progress-.121)/.31)
  hinge.adjust(fold);blocked=false;prior=null
  return true
 }
 return {root,pose,place,update,interact,view,releaseView,actor,snapshot,restore,dispose(){
  if(disposed)return
  disposed=true;releaseView();hinge.dispose();cut.dispose()
 }}
}
export {cabinLayout48,walkable48,doorLimit48,makeCabin48,initialRider48,validRider48}
