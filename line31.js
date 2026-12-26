// Distance-parameterised rolling stock. The old normalized 16..64 clock is
// retained for imported V30 saves. Every leg now has its own real running time.
function motion31(route,clock){
 const {t,leg}=clock
 const base=route.stops[leg],next=route.stops[(leg+1)%3]
 const length=(next-base+route.length)%route.length
 const cruise=21,ramp=7,run=length/cruise+ramp
 const elapsed=Math.max(t-16,0)*run/48,left=run-elapsed
 const speed=cruise*Math.min(1,elapsed/ramp,left/ramp)
 const distance=elapsed<ramp?.5*speed*elapsed:left<ramp?length-.5*speed*left:cruise*(elapsed-ramp*.5)
 return {run,length,left,speed,distance,s:base+distance,open:profile30(t).open}
}
function advance31(route,q,dt,hold=false){
 if(hold&&q.t<16){q.t=Math.min(12,q.t+dt);return false}
 if(q.t<16){const wait=Math.min(16-q.t,dt);q.t+=wait;dt-=wait}
 if(!dt)return false
 const p=motion31(route,q)
 if(dt+1e-8>=p.left){
  q.leg=(q.leg+1)%3;q.t=Math.max(0,dt-p.left);return true
 }
 q.t+=dt*48/p.run
 return false
}
function place31(o,p,z,y){
 o.position.set(p.x-z*Math.sin(p.yaw),y,p.z-z*Math.cos(p.yaw))
 o.rotation.set(0,p.yaw,0)
}
function location31(p,x,y,z){
 return new V(p.x+x*Math.cos(p.yaw)+z*Math.sin(p.yaw),y,p.z-x*Math.sin(p.yaw)+z*Math.cos(p.yaw))
}
function atStation31(path,i,x=0,z=14,y=0){
 return location31(path.point(path.stops[i]),x,y,z-14)
}
function turnFrame31(path,s,j){
 // Align each underframe to its two bogies. Neighbouring cars share a
 // hinge at the coupler, so a person can cross it continuously on bends.
 const a=path.point(s+21-14*j),b=path.point(s+7-14*j)
 return {x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:Math.atan2(b.x-a.x,b.z-a.z),stretch:Math.hypot(a.x-b.x,a.z-b.z)/14}
}
function bind31(group,p,z,h){
 group.rotation.y=p.yaw
 group.scale.z=p.stretch
 group.position.set(p.x-z*p.stretch*Math.sin(p.yaw),h,p.z-z*p.stretch*Math.cos(p.yaw))
}
function joint31(m,z){
 let j=car30(z),p=m.pose[j],base=14*j,local=z-base
 let x=p.x+Math.sin(p.yaw)*local*p.stretch,v=p.z+Math.cos(p.yaw)*local*p.stretch
 let yaw=p.yaw,k=j+Math.sign(local)
 if(k>=0&&k<4&&Math.abs(local)>5)
  yaw+=turn17(m.pose[k].yaw-yaw)*T.MathUtils.smoothstep(Math.abs(local),5,9)
 return {x,z:v,yaw}
}
function service31(r){
 const path=railPath31(),guide=guideway31(r,path),coach=coach30(r)
 const clock=r.d.service31??={leg:0,t:18}
 const platforms=path.stops.map((s,i)=>{
  const p=path.point(s),o=platform31(r,i)
  place31(o.root,p,14,path.floor);r.sc.add(o.root)
  return {...o,p}
 })
 const m={path,clock,guide,coach,platforms,pose:[],render,step,hit,dispose}
 function render(dt=0){
  const l=clock.leg,p=m.live=motion31(path,clock)
  for(let j=0;j<4;j++){
   const frame=m.pose[j]=turnFrame31(path,p.s,j)
   const car=coach.root.children[j]
   place31(car,frame,0,path.floor);car.scale.z=frame.stretch
  }
  coach.step(dt,p.open,title30(l),title30((l+1)%3),p.speed,r.time)
 }
 function step(dt){
  const hold=!r.rail&&r.d.watch31?.berth===clock.leg&&r.d.watch31?.count===3&&r.d.watch31?.choice===-1
  advance31(path,clock,dt,hold)
  render(dt)
 }
 function hit(x,y,z,rx=0,rz=rx,h=1.85){
  if(y>path.floor+18||y+h<0)return false
  if(guide.hit(x,y,z,rx,rz,h))return true
  for(let o of platforms){
   const p=o.p,dx=x-p.x,dz=z-p.z
   if(Math.abs(dx)>rx+42||Math.abs(dz)>rz+11)continue
   const dir=Math.sign(Math.sin(p.yaw))
   if(o.hit(-dir*dz,y-path.floor,14+dir*dx,rz,rx,h))return true
  }
  if(y+h>path.floor-1.1&&y<path.floor+3.54){
   for(const p of m.pose){
    const dx=x-p.x,dz=z-p.z,c=Math.cos(p.yaw),b=Math.sin(p.yaw)
    if(Math.abs(c*dx-b*dz)<1.98+Math.abs(c)*rx+Math.abs(b)*rz&&Math.abs(b*dx+c*dz)<7.05+Math.abs(c)*rz+Math.abs(b)*rx)return true
   }
  }
  return false
 }
 function dispose(){
  coach.dispose();guide.dispose()
  for(const o of platforms){o.root.removeFromParent();o.dispose()}
 }
 render()
 return m
}
function apron31(r,p){
 const k=p.z+54,path=r.line31.path
 // The loading berth shares the old south road with the elevated train.
 // Clear the underside on both the inbound and outbound vertical legs.
 const near=path.parts.some(s=>s.fz===0&&Math.abs(s.z-k)<15&&p.x>Math.min(s.x,s.x+s.fx*s.len)-52&&p.x<Math.max(s.x,s.x+s.fx*s.len)+52)
 if(!near)return k
 const craft=r.ship
 for(const d of [74,38,79,34,70,42]){
  const z=p.z+d
  if(!touch28(r,p.x,.08,z,0)&&!r.line31.hit(p.x,0,z,craft.width*.483,craft.length*.482,110))return z
 }
 return p.z+74
}
function station31(r){
 if(!r.foot||r.room)return -1
 return r.line31.path.stops.findIndex((v,i)=>{
  const p=atStation31(r.line31.path,i,5.28)
  return Math.hypot(r.foot.x-p.x,r.foot.z-p.z)<5.2
 })
}
function access31(r,i){
 if(!r.foot||r.rail)return
 const q=r.foot,pt=atStation31(r.line31.path,i,5.22)
 if(Math.hypot(q.x-pt.x,q.z-pt.z)<1.52)return enter30(r,i,false,true)
 const nodes=plan27({x:q.x,z:q.z,block28:(x,z)=>wall28(r,x,z,.35)},pt.x,pt.z)
 if(!nodes.length){tip('Street lift blocked · move toward the amber gate');return}
 r.focus=-1;r.path={j:-11-i,nodes};keys={};hud28(r)
}
function anchor31(r,a){
 const group=()=>{const o=new T.Group();a.sc.add(o);return o}
 const objects=a.sc.children.slice()
 const racks=a.racks=Array.from({length:4},group)
 a.person=group();a.person.add(r.eli.o,r.eli.shadow)
 a.effects=[]
 for(let o of objects){
  if(o===r.eli.o||o===r.eli.shadow)continue
  if(o.isGroup||o.isLight||o.geometry?.type==='SphereGeometry'&&o.scale.z>.35){
   if(!a.rigs.some(k=>k.actor.o===o)&&!o.name.startsWith('Night rail /')){
    const frame=group();frame.add(o);a.effects.push([frame,o]);continue
   }
  }
  racks[car30(o.position.z)].add(o)
 }
 for(let rack of racks){
  const i=racks.indexOf(rack),lamp=new T.PointLight(0xffe2b1,3.9,6.7,1.6)
  lamp.position.set(.41,2.28,14*i+.37);rack.add(lamp)
 }
 r.sc.add(a.sc)
}
function cityRide31(r,a,dt){
 const m=r.line31,q=a.q,pose=m.path.point(m.path.stops[q.leg]),H=m.path.floor
 const lift=a.lift31
 const station=!!lift||a.wait31||q.x>=1.86
 const at=station?{...pose,x:pose.x+(q.z-14)*Math.sin(pose.yaw),z:pose.z}:joint31(m,q.z)
 const height=lift?lift.y:H
 for(let i=0;i<4;i++)bind31(a.racks[i],m.pose[i],14*i,H)
 for(let [frame,o] of a.effects)place31(frame,joint31(m,o.position.z),o.position.z,H)
 place31(a.person,at,q.z,height)
 const c=r.c
 if(lift){
  r.eli.o.visible=r.eli.shadow.visible=true
  c.position.set(2,1.85,15.54)
  c.lookAt(q.x,1.32,q.z);c.fov=60;c.updateProjectionMatrix()
 }
 c.position.applyAxisAngle(new V(0,1,0),at.yaw).add(a.person.position)
 c.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),at.yaw))
 const center=location31(at,q.x,height+1.55,0)
 r.cityPoint31=center
 r.city.update(center,r.time,dt);r.tracks29.step(dt);r.street29.step(dt)
 a.crowdTime=(a.crowdTime||0)+dt
 if(a.crowdTime>.11||lift){
  r.people29.step(a.crowdTime);a.crowdTime=0
 }
 r.ship.root.position.set(r.d.x,r.d.y,r.d.z);r.ship.root.rotation.set(0,r.d.yaw,0)
 r.ship.root.visible=r.d.y<.2
}


// Preserve station alignment throughout the lift ride. The service advances
// in city time until the train reaches this stop. F can skip the long wait.
function takeLift31(r,up){
 const a=r.rail,q=a.q,h=r.line31.path.floor
 q.x=5.21;q.z=14;q.yaw=up?Math.PI/2:-Math.PI/2
 const cage=liftCage31(q.leg),hatch=r.line31.platforms[q.leg].root.getObjectByName('Lift hatch')
 if(hatch)hatch.visible=false
 a.person?.add(cage.root)
 a.lift31={up,t:0,y:up?0:h,cage,hatch}
 a.path=null;a.info=-1;keys={};r.tilt=0;r.view=0
 r.eli.o.rotation.y=q.yaw+Math.PI
 hud28(r)
}
function clockRide31(r,a,dt){
 const m=r.line31,c=m.clock,q=a.q
 if(a.lift31){
  const L=a.lift31
  L.t=Math.min(1,L.t+dt/5.1)
  const k=T.MathUtils.smoothstep(L.t,0,1)
  L.y=m.path.floor*(L.up?k:1-k)
  if(L.t>=1){
   if(L.hatch)L.hatch.visible=true
   L.cage.dispose();a.lift31=null
   if(!L.up){finishLift31(r);return false}
   q.yaw=Math.PI/2;hud28(r)
  }
 }
 if(a.wait31){
  m.step(dt)
  if(c.leg===q.leg&&c.t<14){
   q.t=c.t;a.wait31=false;announcement30(a,q.leg)
   if(a.request31){a.request31=false;transfer30(r)}
   hud28(r)
  }
 }else{
  const hold=q.x>=1.32||a.path?.why==='alight'||a.path?.why==='aboard'
  if(advance31(m.path,q,dt*a.pace,hold)){
   announcement30(a,q.leg);a.pace=1
  }
  c.leg=q.leg;c.t=q.t;m.render(dt)
 }
 a.profile=a.wait31?{...m.live,open:0}:m.live
 if(a.lift31){
  r.eli.o.position.set(q.x,.015,q.z);r.eli.shadow.position.set(q.x,.01,q.z)
  pose22(r.eli,'Idle',dt,{virtual:q,offset:0})
 }else railMotion30(r,dt)
 return !!r.rail
}
function call31(r,auto=false){
 const m=r.line31,c=m.clock,a=r.rail
 if(!a.wait31)return
 const prev=(a.q.leg+2)%3
 const remain=motion31(m.path,{leg:prev,t:16}).run
 if(c.leg!==prev||m.live.left>5.5){
  c.leg=prev;c.t=64-48*5.5/remain
 }
 a.request31=auto;hud28(r)
}
function prepareService31(r,a,fromStreet,resume){
 const m=r.line31,c=m.clock,q=a.q
 a.wait31=(fromStreet||resume)&&q.x>=2.17&&(q.leg!==c.leg||c.t>=14)
 if(a.wait31)q.t=2
 else if(fromStreet)q.t=c.t
 else {c.t=q.t;c.leg=q.leg}
 anchor31(r,a)
 if(fromStreet)takeLift31(r,true)
 if(!a.wait31&&!resume)announcement30(a,q.leg)
}
function platformHud31(r,a,g){
 if(a.lift31){
  const l=a.lift31
  ui.innerHTML='<div class="sky28 rail30"><header><div><label>'+title30(a.q.leg)+' &nbsp; / &nbsp; Glass lift</label><h2>'+(l.up?'Night rail':'Street level')+'</h2></div></header><footer><div class="data28 meter31"></div><nav>'+g('u','Skip ride')+'</nav></footer></div>'
 }else{
  ui.innerHTML='<div class="sky28 rail30"><header><div><label>Platform 0'+(a.q.leg+1)+' &nbsp; / &nbsp; Night rail</label><h2>'+title30(a.q.leg)+'</h2></div><nav>'+g('v','View')+g('Esc','Menu')+'</nav></header><footer><div class="data28 meter31"></div><nav>'+g('f',a.request31?'Board on arrival':'Skip wait & board','gold28')+g('t','Street lift')+'</nav></footer></div>'
 }
}
function platformMeter31(r,a){
 const n=ui.querySelector('.meter31')
 if(!n)return
 const m=r.line31,p=m.live,s=m.path.stops[a.q.leg]
 const dist=(s-p.s+m.path.length)%m.path.length
 n.textContent=a.lift31?Math.round(a.lift31.y)+' m    /    '+(a.lift31.up?'Ascending':'Descending'):
  'Inbound    /    '+Math.round(dist)+' m     ·     '+Math.round(p.speed*3.6)+' km/h'
}
function liftKey31(r,k){
 const a=r.rail
 if(!a||r.menu)return false
 if(a.lift31){if(['u',' ','enter'].includes(k))a.lift31.t=1;return true}
 if(!a.wait31)return false
 if(['u','f','e',' '].includes(k)){call31(r,true);return true}
 if(k==='t'){a.request31=false;path30(r,[[3.2,a.q.z],[3.2,14],[5.2,14]],'lift');return true}
 return !['v','escape','c','n'].includes(k)
}
