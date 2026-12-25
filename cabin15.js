// Live cabin hand-off: the active view owns the other view, never vice versa.
function cabin14(){
 const f=bay
 if(f.idle||f.demo||f.health<=0||!f.air)return
 const p=f.body.translation(),v=f.body.linvel()
 const ground=p.y<2&&Math.hypot(v.x,v.z)<4
 if(!ground&&(p.y<18||Math.hypot(v.x,v.z)<33||Math.abs(v.y)>22||Math.max(Math.abs(p.x),Math.abs(p.z))>855||p.y>530)){
  tip('Level out inside the harbor • altitude 18–530 m, speed above 119 km/h, or park first')
  return
 }
 f.hold15={alt:clamp(p.y,205,525),ground,turning:false}
 if(f.stowed15){
  bay=f.stowed15;f.stowed15=null
 }else{
  bay=null;board12(f.i,false)
 }
 bay.flight14=f;deckUI12()
}
function pilot14(){
 const t=bay,f=t.flight14
 if(!f)return
 t.flight14=null
 if(!t.finished&&t.active&&f.health>0){
  f.stowed15=t;t.mouse=null
 }else close11()
 bay=f;tags.hidden=true;f.hold15=null;f.seen=false;flightHud12()
}
function pursue15(){
 const t=bay,f=t.flight14
 t.flight14=null
 board12(t.i,true)
 if(f){
  bay.flight14=f;deckUI12()
  tip('Intercept both escorts • F stun, Space dodge, E retrieve')
 }
}
// Use the existing angular servo, drag, lift and Rapier contacts. No pose warps.
// Cabin WASD, sprint and dodge must never be read as pilot controls.
function guide15(f,p,v,dt){
 const h=f.hold15
 if(h.ground){f.boost=0;f.bank=0;f.pitch=0;return}
 const r=Math.hypot(p.x,p.z)
 if(r>604)h.turning=true
 if(r<455)h.turning=false
 const hdg=Math.atan2(p.z,-p.x)
 const diff=Math.atan2(Math.sin(hdg-f.yaw),Math.cos(hdg-f.yaw))
 const headingRate=h.turning?clamp(diff*1.75,-.58,.58):0
 f.yaw+=headingRate*dt
 f.bank=T.MathUtils.damp(f.bank,-headingRate*.89,2.8,dt)
 const speed=Math.hypot(v.x,v.y,v.z)
 const aim=clamp((h.alt-p.y)*.0095-v.y*.007,-.20,.306)
 f.pitch=T.MathUtils.damp(f.pitch,aim,4.7,dt)
 f.boost=clamp(.465+(54-speed)*.041+.64*f.pitch+.31*Math.abs(f.bank),.11,.92)
}
function cruise14(t,dt){
 const f=t.flight14
 if(!f)return false
 f.clock+=dt;f.acc+=dt
 // Effects emitted by collisions belong to the flight scene.
 const active=bay
 try{
  bay=f
  while(f.acc>=1/90){
   step12(f,1/90);f.acc-=1/90
   if(!f.health)break
  }
 }finally{bay=active}
 const p=f.body.translation()
 if(!f.health||Math.max(Math.abs(p.x),Math.abs(p.z))>1080||p.y>580||p.y< -2){
  pilot14();tip('Emergency • Flight controls restored');return true
 }
 const v=f.body.linvel(),h=f.hold15
 const label=h.ground?'PARKED':h.turning?'BANKING':p.y<h.alt-5?'CLIMB':'ALT HOLD'
 $('stat14').textContent=label+'   /   '+Math.round(p.y)+' m   •   '+Math.round(Math.hypot(v.x,v.y,v.z)*3.6)+' km/h   •   Hull '+Math.ceil(f.health)+'%'
 return false
}
function trimCabin15(t){
 // End doors read as different destinations even when looking backwards.
 for(const side of [-1,1]){
  const x=side*(t.span+.536)
  function plate(id,offset,y,w,h,tint){
   if(!pictures13[id])return
   const mat=new T.MeshBasicMaterial({map:wrap13(id),color:tint})
   let o=local11(new T.PlaneGeometry(w,h),mat,x-side*offset,y,0)
   o.rotation.y=-side*Math.PI*.5
  }
  plate(39,.081,1.20,1.855,2.286,0xa5b3be)
  if(side>0&&t.i!==2){
   block11(x-.115,.72,0,.077,.516,1.41,0x07141c)
   plate(38,.158,.72,1.34,.461,0xedfbff)
  }
  for(const z of [-.873,.873]){
   block11(x-side*.135,1.18,z,.091,2.334,.067,0x112337)
   block11(x-side*.178,1.252,z,.025,1.918,.022,side>0?0xffbf6d:0x53ddff,true)
  }
 }
 // Stagger paired status displays just above the stowage bays.
 for(const x of (t.i===2?[-21,-12,-3,6,15,24]:[-6,0,6])){
  const s=x<0?1:-1
  if(!pictures13[38])continue
  const mat=new T.MeshBasicMaterial({map:wrap13(38),color:0xa6beca})
  const display=local11(new T.PlaneGeometry(1.234,.351),mat,x,2.446,s*1.402)
  display.rotation.y=s>0?Math.PI:0
  block11(x,2.446,s*1.457,1.287,.416,.098,0x061322)
 }
}
function resetPose15(a){
 if(!a.bones15){
  a.bones15={}
  for(const name of ['upperarm_l','lowerarm_l','upperarm_r','lowerarm_r','chest','neck','thigh_l','thigh_r','calf_l','calf_r']){
   const bone=a.o.getObjectByName(name)
   if(bone)a.bones15[name]={bone,q:null}
  }
 }
 for(const link of Object.values(a.bones15))if(link.q)link.bone.quaternion.copy(link.q)
}
function animate15(t,a,angle,dt,dodge){
 const rig=a.bones15
 for(const link of Object.values(rig))link.q=link.bone.quaternion.clone()
 const recoil=a.hit/.22,stagger=(a.knock||0)/.38
 if(rig.chest){
  rig.chest.bone.rotateX(.32*dodge+.14*stagger-.092*recoil)
  rig.chest.bone.rotateY((a===t.hero?axis12('a','d')*.115:0)+.06*recoil)
 }
 if(rig.neck)rig.neck.bone.rotateX(-.14*dodge+.06*stagger)
 const bend=a.hp<=0?.51:dodge*.58
 for(const side of ['l','r']){
  rig['thigh_'+side]?.bone.rotateX(-bend)
  rig['calf_'+side]?.bone.rotateX(1.68*bend)
 }
 if(!t.active||a.hp<=0||!rig.upperarm_l||!rig.lowerarm_l||!a.hand)return
 const forward=vec12(Math.sin(angle),0,Math.cos(angle))
 const elbow=rig.lowerarm_l.bone,arm=rig.upperarm_l.bone
 const palm=a.palm15??=a.o.getObjectByName('hand_l')
 if(!palm)return
 // Two-bone support grip in world coordinates, pole pointing down.
 function aim(bone,child,target){
  const start=bone.getWorldPosition(new V())
  const axis=child.getWorldPosition(new V()).sub(start).normalize()
  const desired=target.clone().sub(start).normalize()
  const p=bone.parent.getWorldQuaternion(q12())
  bone.quaternion.premultiply(p.clone().invert().multiply(q12().setFromUnitVectors(axis,desired)).multiply(p))
 }
 const start=arm.getWorldPosition(new V())
 const goal=a.hand.getWorldPosition(new V()).addScaledVector(forward,-.054)
 goal.y-=.048
 const line=goal.clone().sub(start),d=clamp(line.length(),.085,.504)
 line.normalize()
 const pole=vec12(0,-1,0);pole.addScaledVector(line,-pole.dot(line)).normalize()
 const reach=(.271**2-.236**2+d*d)/(2*d)
 const hook=start.clone().addScaledVector(line,reach).addScaledVector(pole,Math.sqrt(Math.max(0,.271**2-reach**2)))
 aim(arm,elbow,hook);aim(elbow,palm,goal)
}
