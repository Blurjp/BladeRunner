// Translational state in world metres and m/s. A 28 tonne VTOL, negative Z
// forward. The same 17 local volumes are used in flight and the corridor tests.
const hull34=(()=>{
 const cells=[]
 for(let z=-22;z<24;z+=4)cells.push([0,z<14?-4.15:-4.37,z,z<14?5.75:8.8,2.07,z<14?9.9:10.55,'core'])
 for(let z of [-11.91,14.88])for(let k of [-1,1])cells.push([10.46*k,-4.38,z,4.92,4.92,3.05,k===1?'starboard':'port'])
 cells.push([0,-3.61,-1.16,8.49,8.5,1.75,'keel'])
 return cells
})()
function probeHull34(r,pos,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.abs(c),b=Math.abs(s)
 if(pos.y<4.42)return {ground:true,part:'keel',pt:new V(pos.x,0,pos.z),normal:new V(0,1,0)}
 for(const [u,y,t,w,l,h,part] of hull34){
  const x=pos.x+u*c+t*s,z=pos.z+t*c-u*s,Y=pos.y+y
  const X=w*a+l*b,Z=w*b+l*a
  if(!r.city.hit(x,Y,z,X,Z,h))continue
  return {part,pt:new V(x,Y+h*.5,z),dx:X,dy:h*.5,dz:Z}
 }
}
function normal34(r,a,pos,yaw,last,oldYaw,dt){
 if(a.ground)return a
 const hit=(dx,dy,dz)=>probeHull34(r,new V(pos.x+dx,pos.y+dy,pos.z+dz),yaw)
 const q=a.pt.clone().sub(pos),impact=pos.clone().sub(last).addScaledVector(new V(q.z,0,-q.x),turn17(yaw-oldYaw))
 const v=impact.toArray(),axis=[0,1,2].sort((i,j)=>Math.abs(v[j])-Math.abs(v[i]))
 let k=axis[0]
 for(const i of axis){
  if(Math.abs(v[i])<1e-6)continue
  const dir=[0,0,0];dir[i]=-Math.sign(v[i])*(Math.abs(v[i])+.24)
  if(!hit(...dir)){k=i;break}
 }
 a.normal=new V().setComponent(k,-Math.sign(v[k]||1))
 a.pt.addScaledVector(a.normal,-[a.dx,a.dy,a.dz][k])
 return a
}
function strike34(r,a){
 const n=r.nj34,normal=a.normal
 const arm=a.pt.clone().sub(n.pos),rot=n.spin.clone().cross(arm)
 const speed=Math.max(0,-n.v.clone().add(rot).dot(normal),-n.v.dot(normal))
 const skid=n.v.clone().addScaledVector(normal,-n.v.dot(normal)).length()
 const touchdown=a.ground&&!n.downed&&speed<4.4&&skid<8
 const effective=Math.max(speed,a.ground?skid*.51:0)
 const forced=!!n.downed
 const hitSpeed=forced?Math.max(24,effective):effective
 const moment=arm.clone().cross(normal)
 const inverse=1/28000+(moment.x**2+moment.z**2)/4850000+moment.y**2/5540000
 const energy=.5*hitSpeed*hitSpeed/inverse
 const penalty=clamp(Math.max(0,hitSpeed-3.9)**1.35*1.53,0,150)
 const fatal=forced||hitSpeed>=23||hitSpeed>=6&&penalty>=n.hp
 if((hitSpeed>=5.4&&n.grace<=0||fatal)&&!touchdown){
  n.hp=Math.max(0,n.hp-penalty)
  if(a.part==='port'||a.part==='starboard'){
   n[a.part]=Math.max(0,n[a.part]-penalty*1.8)
   if(!fatal)call34(r,a.part==='port'?8:9)
  }
  const event={point:a.pt,normal,velocity:n.v.clone(),spin:n.spin.clone(),speed:hitSpeed,energy,fatal}
  turnDeck34(r,false)
  n.damage??=break34(r)
  n.damage.impact(event)
  n.last={speed:hitSpeed,energy,part:a.part,point:a.pt,normal:a.normal}
  n.grace=.48;n.blink=2.8;n.shake=.83
  if(fatal){breakFlight34(r);return}
  fx34(r,'hit',Math.min(1,hitSpeed/14));r.hit=.68
 }
 const v=n.v,closing=v.dot(normal)
 if(closing<0){
  v.addScaledVector(normal,-closing)
  v.multiplyScalar(a.ground?.52:.88)
  if(!touchdown&&speed>2.8)v.addScaledVector(normal,Math.min(7,speed*.29))
 }
 if(a.ground){
  n.pos.y=4.43;n.grounded=touchdown
  if(touchdown){n.landing=false;n.yawRate*=.32;v.set(0,0,0)}
 }else{
  n.yawRate*= -.33
  n.pos.addScaledVector(normal,.033)
 }
}
function steer34(r,dt){
 const n=r.nj34,k=keys
 const input=(...a)=>a.some(q=>k[q])?1:0
 const fw=input('w','arrowup')-input('s','arrowdown'),turn=input('a','arrowleft')-input('d','arrowright')
 const side=input('x')-input('z'),climb=input('e')-input('q'),brake=input(' ')
 if(fw||turn||side||climb||brake){
  if(n.guided){n.guided=false;tip('Manual flight   /   G for pursuit guidance');hud28(r)}
  n.landing=n.returning=false
 }
 if(k.shift&&fw>0&&n.boost>.025)n.burn=true
 if(!k.shift||n.boost<=0||fw<=0)n.burn=false
 n.boost=clamp(n.boost+(n.burn?-.195:.066)*dt,0,1)
 n.grace=Math.max(0,n.grace-dt);n.blink=Math.max(0,n.blink-dt);n.shake=Math.max(0,n.shake-dt*1.6)
 const mult=1-(200-n.port-n.starboard)*.0024
 const aim=n.guided&&n.race?n.race.aim(dt):null
 const steps=Math.max(1,Math.ceil(Math.max(dt*100,(n.v.length()+Math.abs(n.yawRate)*24)*dt/.48)))
 const h=dt/steps,damp=T.MathUtils.damp,v=n.v,pos=n.pos
 const out=new V()
 for(let i=0;i<steps;i++){
  const old=n.yaw
  let yaw=old
  const rising=climb>0
  if(aim){
   const target=n.race.aim((i+1)*h)
   out.set(target.x,target.y,target.z)
   const gap=out.distanceTo(pos),theta=turn17(target.yaw-old)
   if(gap<1.9&&Math.abs(theta)<.042){
    v.subVectors(out,pos).multiplyScalar(1/h);yaw=target.yaw
   }else{
    const goal=out.clone().sub(pos).multiplyScalar(2.3).add(new V(-target.h*target.speed,0,-target.c*target.speed)).clampLength(0,69)
    v.lerp(goal,1-Math.exp(-h*6))
    out.copy(pos).addScaledVector(v,h)
    yaw=old+clamp(theta,-1.35*h,1.35*h)
   }
   n.yawRate=turn17(yaw-old)/h
  }else{
   const slow=brake||n.returning||n.landing
   const ground=pos.y<=4.445&&!rising&&!n.downed
   const torque=(n.starboard-n.port)*.00094
   n.yawRate=damp(n.yawRate,ground?0:(turn*1.19*mult+torque)*(slow?.43:1),4.45,h)
   yaw=turn17(old+n.yawRate*h)
   const s=Math.sin(yaw),c=Math.cos(yaw)
   let along=-s*v.x-c*v.z,lat=c*v.x-s*v.z
   const forwardTarget=fw>0?(n.burn?76:47)*mult:fw*18
   along=damp(along,ground||slow?0:forwardTarget,slow?4.45:fw?1.3:.7,h)
   lat=damp(lat,ground||slow?0:side*21*mult,slow?5.2:3.34,h)
   v.x=-along*s+lat*c;v.z=-along*c-lat*s
   const targetLift=n.landing?(Math.max(-17,-Math.max(1.85,(pos.y-4.43)*.76))):ground||slow?0:climb*(k.shift?45:24)*mult
   if(n.downed)v.y=Math.max(-88,v.y-9.81*h)
   else v.y=damp(v.y,targetLift,n.landing?4.95:3.09,h)
   if(pos.y>=618&&v.y>0)v.y=Math.max(0,v.y-65*h)
   out.copy(pos).addScaledVector(v,h)
   if(out.y>632){out.y=632;v.y=Math.min(0,v.y)}
  }
  n.spin.set(0,n.yawRate,0)
  const a=probeHull34(r,out,yaw)
  if(a){
   strike34(r,normal34(r,a,out,yaw,pos,old,h))
   if(n.mode==='crash')return
   if(n.landing&&!a.ground)n.landing=false
   if(n.guided){n.guided=false;hud28(r)}
   break
  }
  n.grounded=out.y<4.45
  r.d.command34.odometer+=out.distanceTo(pos)
  pos.copy(out);n.yaw=yaw
 }
 n.bank=damp(n.bank,n.grounded?0:clamp(n.yawRate*.173-side*.067+(n.starboard-n.port)*.00071,-.22,.22),4.7,dt)
 n.pitch=damp(n.pitch,n.grounded?0:clamp(v.y*.0031-fw*.046,-.142,.138),4.3,dt)
 n.speed=n.v.length()
 if(n.returning&&n.speed<.42){walkDeck34(r);return}
}
function camera34(r,dt){
 const n=r.nj34,c=r.c,p=r.ferry33.p
 if(n.cam===2){
  const pose=place33(p,0,1.82,-23.94)
  c.position.set(pose.x,pose.y,pose.z)
  c.rotation.set(n.pitch-.063,p.yaw,n.bank*.83,'YXZ')
  c.fov=75
 }else{
  const tilt=clamp(r.tilt+.266,-.63,1.27),az=n.yaw+r.orbit+(n.cam===1?1.12:0)
  const d=(n.cam===1?54:59)*clamp(r.zoom,.77,1.94)
  const up=Math.max(5,n.pos.y+Math.sin(tilt)*d)
  const at=place33(p,0,2.1,-9.65)
  const goal=new V(n.pos.x+Math.sin(az)*Math.cos(tilt)*d,up,n.pos.z+Math.cos(az)*Math.cos(tilt)*d)
  const start=n.pos.clone().add(new V(0,5.2,0)),q=new V()
  for(let j=1;j<=80;j++){
   q.lerpVectors(start,goal,j/80)
   if(r.city.hit(q.x,q.y-.45,q.z,.45,.45,.9)){
    goal.lerpVectors(start,goal,Math.max(0,j-2)/80)
    break
   }
  }
  if(goal.distanceTo(n.pos)<29){goal.copy(n.pos);goal.y+=9;at.z-=p.c*18;at.x-=p.h*18}
  c.position.copy(goal);c.lookAt(at.x,at.y,at.z);c.rotateZ(-.22*n.bank)
  c.fov=n.cam===1?49:52+n.speed*.087
 }
 if(n.shake>0){c.rotateZ(Math.sin(r.time*63)*n.shake*.028);c.rotateX(Math.sin(r.time*89)*n.shake*.014)}
 c.updateProjectionMatrix();c.updateMatrixWorld(true)
}
function wreckCamera34(r,dt){
 const n=r.nj34,c=r.c,t=n.clock,f=n.damage.focus
 const m=f.clone().sub(n.death).clampLength(0,65)
 const dir=n.collision.clone().sub(n.death)
 if(dir.length()<35)dir.set(31,23,46)
 dir.normalize().multiplyScalar(51+Math.min(t,6)*2.8)
 dir.applyAxisAngle(new V(0,1,0),.112*Math.min(8,t))
 const goal=n.death.clone().addScaledVector(m,.7).add(dir)
 goal.y=Math.max(8.6,goal.y)
 const q=new V(),start=f.clone()
 start.y+=3
 for(let i=1;i<72;i++){
  q.lerpVectors(start,goal,i/72)
  if(r.city.hit(q.x,q.y-.22,q.z,.22,.22,.44)){
   if(i>11)goal.lerpVectors(start,goal,(i-1)/72)
   break
  }
 }
 c.position.copy(goal);c.lookAt(f)
 c.rotateZ(.018*Math.cos(32*t)*Math.exp(-t))
 c.fov=51;c.updateProjectionMatrix();c.updateMatrixWorld(true)
}
