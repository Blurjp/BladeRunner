// Riders are independent of the four speakers. Solve each seated pose once.
// The train and all occupants share the same local space while in motion.
function riders30(r,a){
 const V=T.Vector3,Q=T.Quaternion,up=new V(0,1,0),across=new V(1,0,0)
 const manifest=[
  // Resident, carriage, side, end, seat, attention, forward lean.
  [ 6,0,-1, 1,3, .24,.11],[11,0, 1,-1,2,-.23,.07],
  [20,1, 1,-1,5, .12,.06],[ 3,1,-1, 1,1, .16,.19],
  [17,2,-1,-1,4,-.16,.10],[10,2, 1,-1,1, .14,.16],
  [16,3,-1, 1,5, .19,.07],[ 9,3, 1,-1,3,-.12,.13]
 ]
 const seats=manifest.map(([id,car,side,end,seat,gaze,lean],i)=>{
  const rig=r.people29.rigFor(id,10+i),p=rig.actor,b=rig.bones,o=p.o
  const x=side*1.357,z=14*car+end*(2.05+seat*.612),yaw=-side*Math.PI/2
  // A uniform scale keeps the two-bone solves free from inherited shear.
  const scale=T.MathUtils.clamp(rig.scale.y,.945,1.035)
  o.scale.setScalar(scale);o.position.set(x,0,z);o.rotation.set(0,yaw,0)
  o.name='Night rail / '+residents18[id].name
  a.sc.add(o,p.shadow);p.shadow.position.set(side*.99,.015,z)
  p.shadow.scale.multiplyScalar(.58)
  pose22(p,'Idle',.016,{offset:i*3.7,virtual:{x,z}})
  o.position.add(new V(x,.551+(scale-1)*.07,z).sub(b.pelvis.getWorldPosition(new V())))
  b.spine_01.rotateX(lean*.6);b.spine_02.rotateX(lean*.4)
  const facing=new Q().setFromAxisAngle(up,yaw)
  const vec=(u,v,w)=>new V(u,v,w).applyQuaternion(facing)
  const goal=(u,v,w)=>vec(u,v,w).add(new V(x,0,z))
  for(const sign of [-1,1]){
   const s=sign>0?'l':'r',foot=b['foot_'+s]
   const offset=(i%3-1)*.021,forward=.322+sign*offset
   // The shoe stays on the deck. Knee poles point forward and slightly apart.
   solve17(b['thigh_'+s],b['calf_'+s],foot,
    goal(sign*(.132+.012*(i%3)),.11*scale,forward),vec(.137*sign,.18,1),1)
   const shoe=facing.clone().multiply(new Q().setFromAxisAngle(up,.116*sign))
   shoe.multiply(new Q().setFromAxisAngle(across,2.063))
   foot.quaternion.copy(foot.parent.getWorldQuaternion(new Q()).invert().multiply(shoe))
   // Rest forearms over the thighs. Keep the elbows beside the waist.
   const close=i%3===0
   const hand=b['hand_'+s],arm=b['lowerarm_'+s]
   solve17(b['upperarm_'+s],arm,hand,goal(sign*(close?.082:.153),.666+offset*sign,.193+sign*.019),
    vec(.36*sign,-1,-.56),1)
   const along=vec(-sign*(close?.38:.126),-.19,1).normalize()
   const palm=hand.getWorldQuaternion(new Q())
   const finger=up.clone().applyQuaternion(palm)
   palm.premultiply(new Q().setFromUnitVectors(finger,along))
   hand.quaternion.copy(arm.getWorldQuaternion(new Q()).invert().multiply(palm))
  }
  const neck=b.neck.quaternion.clone(),head=b.head.quaternion.clone(),chest=b.chest.quaternion.clone()
  const blink=p.skin.morphTargetDictionary?.Blink
  return {rig,b,p,x,z,yaw,gaze,lean,neck,head,chest,blink,phase:i*3.147,elapsed:.25,focus:gaze}
 })
 function step(dt,t){
  const q=a.q
  for(const m of seats){
   const {p,b,x,z,phase}=m,range=Math.hypot(q.x-x,q.z-z)
   p.o.visible=p.shadow.visible=range<31
   if(!p.o.visible)continue
   m.elapsed+=dt
   if(m.elapsed<(range>13?.22:range>5?.09:.033))continue
   const time=t+phase,sleep=m.lean>.175
   const track=range<3.75&&!sleep&&Math.sin(time*.87)>-.18
   const angle=track?T.MathUtils.clamp(turn17(Math.atan2(q.x-x,q.z-z)-m.yaw),-.56,.56):m.gaze+.046*Math.sin(.846*time)
   m.focus=T.MathUtils.damp(m.focus,angle,4.2,m.elapsed);m.elapsed=0
   const tilt=a.chase?.21:sleep?.29:track?-.14:.04+.043*Math.sin(time*.724)
   b.chest.quaternion.copy(m.chest);b.chest.rotateX(.006*Math.sin(1.79*time))
   b.neck.quaternion.copy(m.neck);b.neck.rotateY(m.focus*.32);b.neck.rotateX(tilt*.34)
   b.head.quaternion.copy(m.head);b.head.rotateY(m.focus*.68);b.head.rotateX(tilt*.66)
   b.head.rotateZ(.018*Math.sin(.96*time)+.008*Math.sin(t*1.5))
   if(m.blink!==undefined)p.skin.morphTargetInfluences[m.blink]=sleep?.95:Math.max(0,1-Math.abs(time%4.73-2.17)/.119)
  }
 }
 function dispose(){for(const m of seats)r.people29.release(m.rig);seats.length=0}
 return {step,dispose}
}
