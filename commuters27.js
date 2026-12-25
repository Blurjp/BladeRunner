// Recycle a handful of full rigs in the near field. Keep the crowd's location,
// wardrobe scale, handedness and carried props continuous across the handoff.
function commuters27(q){
 const pool=[],byId=new Map(),V=T.Vector3,rotation=new T.Quaternion()
 const candidates=[6,5,13,22,14,8,21,11,9,7,20,1,12,18]
 const excluded=new Set((q.stop?streetCase27(q.i).cast:[]).map(id=>id>=42?passengerSlots25[id-42]:slots24[id-30]))
 const fits=candidates.filter(id=>!excluded.has(id))
 const create=()=>{
  const i=pool.length,id=fits[(Math.max(q.i,0)*3+i)%fits.length]
  const instance=openWard18(0,id),p=instance.actor,bones={}
  p.o.traverse(b=>{if(b.isBone)bones[b.name]=b})
  const rig={instance,p,bones,id:null,active:false}
  p.o.visible=false
  q.root.add(p.o);pool.push(rig)
  return rig
 }
 let dt=0
 function begin(delta){
  dt=delta
  for(const rig of pool)rig.active=false
 }
 function place(id,x,z,yaw,scale,width,umbrella,bag,bob){
  let rig=byId.get(id)
  if(!rig){
   rig=pool.find(m=>m.id==null)
   if(!rig&&pool.length<5)rig=create()
   if(!rig)return false
   byId.set(id,rig);rig.id=id
  }
  rig.active=true
  const {p,bones}=rig,o=p.o
  const X=x+q.x,Z=z+q.z
  o.visible=true;o.position.set(x,.014,z);o.rotation.y=yaw
  o.scale.set(width*scale,.983*scale,scale)
  const toward=Math.hypot(x,z)<3.6&&Math.cos(yaw)*z+Math.sin(yaw)*x<.2
  pose22(p,'Walk',dt,{virtual:{x:X,z:Z},offset:id%13/13,look:toward?{x:q.x,y:1.57,z:q.z}:null})
  o.getWorldQuaternion(rotation)
  const grasp=(side,x,y,z,dx)=>{
   const upper=bones['upperarm_'+side],lower=bones['lowerarm_'+side],hand=bones['hand_'+side]
   if(!upper||!lower||!hand)return
   const dst=o.localToWorld(new V(x,y/.983,z))
   solve17(upper,lower,hand,dst,new V(dx,-.85,.03).applyQuaternion(rotation),1)
  }
  if(umbrella)grasp('l',.247,1.29+bob,.2,.61)
  if(bag===2)grasp('r',-.28/width,.916,-.33,-.61)
  return true
 }
 function finish(){
  for(const rig of pool)if(!rig.active&&rig.id!=null){
   byId.delete(rig.id);rig.id=null;rig.p.o.visible=false
  }
 }
 function dispose(){
  for(const {instance,p} of pool){
   p.mix.stopAllAction();p.mix.uncacheRoot(p.o);p.o.removeFromParent()
   for(const o of instance.owned)o.dispose()
  }
  pool.length=0;byId.clear()
 }
 return {begin,place,finish,dispose,get size(){return pool.length},get active(){return byId.size}}
}
