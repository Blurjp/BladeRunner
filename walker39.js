// Station Six is a separate render space. Give Eli his own skeleton, mixer,
// material and fabric history here. The live ship and its pilot stay in place.
function walker39(r,sc){
 const avatar=openWard18(0,24),a=avatar.actor,hero={avatar,eli:a,time:0}
 avatar.look35=fit35(a,avatar.own,-1)
 sc.add(a.o,a.shadow)
 const c=r.c,lim=T.MathUtils.clamp,smooth=T.MathUtils.smoothstep,damp=T.MathUtils.damp
 const aim=new T.Vector3(),look={x:0,y:1.59,z:0}
 let visible=false,released=false,eye=false,boom=0,stride=0,speed=0,gait=0,weight=0
 // The public counter ends at 1.02 m. A bevel at the end of the waiting area
 // guides the capsule past the first bay instead of trapping it on a corner.
 function half(z){return lim(6.29-z,2.04,2.65)}
 function hide(){
  visible=false
  a.o.visible=a.shadow.visible=false
  speed=0;weight=0
 }
 hide()
 function dispose(){
  if(released)return
  released=true
  hide()
  a.mix.stopAllAction()
  a.mix.uncacheRoot(a.o)
  a.o.removeFromParent();a.shadow.removeFromParent()
  for(const v of avatar.owned)v.dispose()
  avatar.owned.clear()
 }
 // Trace from the shoulder to the camera. The two break points split the
 // lateral clearance into linear functions. Testing only the end misses a
 // corner when the camera moves from the narrow hall to the counter.
 function clearance(p,vx,vz){
  let u=1
  if(vz<0)u=Math.min(u,(1.206-p.z)/vz)
  if(vz>0)u=Math.min(u,(13.004-p.z)/vz)
  let prev=0
  for(let i=0;i<3;i++){
   const cut=(i===0)===(vz>0)?3.64:4.25
   const end=i===2||!vz?u:lim((cut-p.z)/vz,prev,u)
   const x=p.x+vx*end
   const width=half(p.z+vz*end)+.115
   if(Math.abs(x)>width){
    const room=half(p.z+prev*vz)+.115-Math.sign(x)*(p.x+prev*vx)
    return prev+(end-prev)*room/(room+Math.abs(x)-width)
   }
   if(end===u)break
   prev=end
  }
  return u
 }
 function step(dt,time,p,input={}){
  if(released)return
  dt=lim(dt,0,.12)
  const turn=+!!input.arrowleft-+!!input.arrowright
  const forward=+!!(input.w||input.arrowup)-+!!(input.s||input.arrowdown)
  const right=+!!input.d-+!!input.a
  const run=!!input.shift,rate=run?4.36:2.17
  p.yaw=turn17(p.yaw+turn*dt*2.12)
  const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),pitch=lim(p.pitch||0,-.90,.65)
  const magnitude=Math.hypot(forward,right)
  speed=magnitude?damp(speed,rate,19,dt):0
  const distance=speed*dt/(magnitude||1),x=p.x,z=p.z
  p.z=lim(z-(forward*cs+right*sn)*distance,1.39,12.8)
  const width=half(p.z)
  p.x=lim(x+(right*cs-forward*sn)*distance,-width,width)
  const dx=p.x-x,dz=p.z-z,travel=Math.hypot(dx,dz)
  const moving=travel>1e-5&&dt>0,fast=moving&&travel>dt*3
  const face=p.yaw+Math.PI
  const heading=moving?Math.atan2(dx,dz):face
  if(!visible)a.o.rotation.y=face
  a.o.rotation.y+=turn17(heading-a.o.rotation.y)*(1-Math.exp(-(moving?14:7)*dt))
  a.o.position.set(p.x,.025,p.z)
  a.shadow.position.set(p.x,.018,p.z)
  const walking=fast?'Run':'Walk'
  look.x=p.x-2.4*sn;look.z=p.z-2.4*cs
  look.y=1.58+2.4*Math.tan(pitch)
  pose22(a,moving?walking:'Idle',dt,{virtual:p,look:moving?null:look})
  hero.time=time
  stepPilot35(hero,dt,travel)
  const length=fast?1.25:.77
  gait+=travel*Math.PI/length
  weight=damp(weight,+moving,13,dt)
  stride+=travel
  if(stride>=length){
   stride%=length
   r.sound?.tap(fast?.33:.22)
  }
  // Dolly out slowly after a doorway. Pull in immediately if a wall moves
  // into the view ray. Switch to eye level before reaching the collar.
  const arm=2.16,shoulder=.695
  const vx=arm*sn+shoulder*cs,vz=arm*cs-shoulder*sn
  const room=clearance(p,vx,vz)
  boom=!visible?room:Math.min(room,damp(boom,room,9,dt))
  if(!visible)eye=false
  eye=!!p.first||boom<(eye?.548:.423)
  const sway=weight*Math.sin(gait),bob=weight*(.5-.5*Math.cos(gait*2))
  if(eye){
   c.position.set(p.x+cs*.011*sway,1.627+.013*bob,p.z-sn*.011*sway)
   aim.set(p.x-sn,c.position.y+Math.tan(pitch-.053),p.z-cs)
  }else{
   const y=lim(1.74+.067*boom-arm*boom*Math.sin(pitch),.78,2.76)
   c.position.set(p.x+vx*boom,y+.008*bob,p.z+vz*boom)
   aim.set(p.x-2.46*sn+.075*cs,1.165+2.46*Math.tan(pitch),p.z-2.46*cs-.075*sn)
  }
  c.near=.083;c.far=2000
  c.fov=(eye?68:56)+smooth(speed,2.17,4.36)*3
  c.lookAt(aim);c.updateProjectionMatrix()
  a.o.visible=a.shadow.visible=!eye
  r.stage38.focus=0
  r.stage38.exposure=.89
  visible=true
 }
 return {step,hide,dispose}
}
