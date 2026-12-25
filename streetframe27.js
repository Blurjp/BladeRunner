// Inside free25. Parked hull coordinates and GPU origin remain independent.
 function park27(){
  if(dead||water||ceiling(x,z,yaw)>=0)return false
  setPilot(false);turn=lift=speed=0;w.throttle=0;w.auto=false
  return true
 }
 function outside27(q,dt){
  const px=x,pz=z,py=h
  const walk=q!=null
  backMaterial.color.setHex(walk?0x537185:0xffffff)
  marker.visible=beacon.visible=!walk
  if(!walk){
   w.paused=false;step(0);w.paused=!impact.health
   return
  }
  time+=dt;w.time+=dt
  try{
   x=q.x;z=q.z;h=0
   const A=Math.round(x/block),B=Math.round(z/block)
   if(A!==ix||B!==iz)rebuild(A,B)
   city.position.set(A*block-x,0,B*block-z)
   seaShift.value.set(mod(x,400),mod(z,400));pace.value=time
   ship.position.set(px-x,.014,pz-z);ship.rotation.set(0,yaw,0,'YXZ')
   shade.position.set(px-x,.011,pz-z);shadeMat.opacity=.78
   v.step(w.time,0)
   frontages();traffic();cabs()
   back.quaternion.copy(c.quaternion)
   back.position.set(0,0,-473).applyQuaternion(c.quaternion).add(c.position)
   const H=946*Math.tan(c.fov*pi/360)*1.01
   back.scale.set(H*Math.max(1.78,c.aspect),H,1)
  }finally{x=px;z=pz;h=py}
 }

 // A pedestrian reaching a new call advances the same route counter without
 // adding distance to the parked vehicle or queuing a second transmission.
 function survey27(X,Z){
  if(count>=6||Math.hypot(X-nextX,Z-nextZ)>36)return
  collect();arrival=null
 }
 function descent27(u,dt){
  time+=dt;w.time+=dt
  const t=u*u*(3-2*u),alt=h*(1-t),angle=yaw-t*1.23
  const d=Math.max(v.length*1.19,v.width*1.43)+3.8
  ship.position.y=alt
  v.step(w.time,(1-u)*.18)
  shadeMat.opacity=.27+.48*t
  frontages();traffic();cabs()
  c.position.set(Math.sin(angle)*d,alt+v.height*(1.15-.56*t)+2.65-.91*t,Math.cos(angle)*d)
  r.look.set(0,alt+v.height*.41,0)
  c.aspect=cam.aspect;c.clearViewOffset();c.fov=54-6*t;c.lookAt(r.look);c.updateProjectionMatrix()
  back.quaternion.copy(c.quaternion)
  back.position.set(0,0,-473).applyQuaternion(c.quaternion).add(c.position)
  const H=946*Math.tan(c.fov*pi/360)*1.01
  back.scale.set(H*Math.max(1.78,c.aspect),H,1)
 }
 // A low resolution planar pass. Hide the receiver before rendering from below
 // the pavement to keep the texture out of its own framebuffer.
 function reflection27(W,H){
  const q=r.foot27
  wet27.value=0
  if(water||!q||!['street','chart','record','brief'].includes(r.mode)||s.dry27||s.between25?.weather===false)return
  if(!target27){
   target27=keep(new T.WebGLRenderTarget(1,1,{type:T.UnsignedByteType,depthBuffer:true}))
   mirrorMap27.value=target27.texture
  }
  const scale=Math.min(.68,660/W,420/H)
  target27.setSize(Math.max(1,Math.round(W*scale)),Math.max(1,Math.round(H*scale)))
  size27.value.set(W,H)
  reflected27.copy(c)
  reflected27.position.y=-c.position.y-.038
  reflected27.lookAt(r.look.x,-r.look.y-.038,r.look.z)
  const before=renderer.getRenderTarget()
  const rain=r.storm25.visible,shadows=renderer.shadowMap.enabled
  try{
   ground.visible=false;shade.visible=false;r.storm25.visible=false;renderer.shadowMap.enabled=false
   renderer.setRenderTarget(target27);renderer.render(sc,reflected27)
  }finally{
   renderer.setRenderTarget(before);renderer.shadowMap.enabled=shadows
   ground.visible=true;shade.visible=true;r.storm25.visible=rain
  }
  wet27.value=1
 }
