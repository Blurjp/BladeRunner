// Route 07, Station Six to North Apron. Keep route progress and the rider
// in a single serializable object. The only world translation is the coach.
import {makeCabin48,cabinLayout48,initialRider48,validRider48} from './cabin48.js'

const routeStages48=Object.freeze({board:0,closing:1.1,road:26,snag:0,clear:15,opening:1.2,apron:0,out:0})
function routeFrame48(leg,t){
 const started=leg!=='board'&&leg!=='closing'
 const docked=!started||leg==='opening'||leg==='apron'||leg==='out'
 const door=leg==='board'||leg==='apron'||leg==='out'?1:
  leg==='closing'?1-t/routeStages48.closing:leg==='opening'?t/routeStages48.opening:0
 let distance=!started?0:leg==='snag'?283:420,speed=0
 if(leg==='road'||leg==='clear'){
  // Smoothed acceleration with a long constant-speed middle section.
  // Integrate exactly so that the wheel angle and body never drift.
  const first=leg==='road',start=first?0:283,span=first?283:137
  const duration=routeStages48[leg],ramp=first?6:5,v=span/(duration-ramp)
  const u=Math.min(t,duration-t,ramp)/ramp
  const run=v*ramp*u*u*u*(1-.5*u)
  speed=v*u*u*(3-2*u)
  distance=start+(t<ramp?run:t>duration-ramp?span-run:v*(t-ramp*.5))
 }
 return {leg,timer:t,distance,speed,door,started,docked,out:leg==='out'}
}
function initialTrip48(){
 return {...initialRider48(),...routeFrame48('board',0),auto:''}
}
function validTrip48(q){
 if(!q||typeof q!=='object'||Array.isArray(q)||typeof q.leg!=='string'||
    !Object.hasOwn(routeStages48,q.leg)||!Number.isFinite(q.timer)||q.timer<0||
    q.timer>routeStages48[q.leg]||!validRider48(q))return false
 const f=routeFrame48(q.leg,q.timer)
 if(!Object.keys(f).every(k=>f[k]===q[k]))return false
 if(q.leg==='board'){
  if(q.phase==='standing'||q.phase==='seated')return false
 }else if(q.out){
  if(q.zone!=='platform')return false
 }else if(q.zone!=='inside'&&!(q.leg==='apron'&&q.zone==='threshold'))return false
 if(q.leg==='closing'&&q.phase!=='seated')return false
 return q.auto===''||q.auto==='board'&&q.leg==='board'&&q.phase==='walk'||
  q.auto==='sit'&&q.phase==='walk'&&!q.out||q.auto==='exit'&&q.leg==='apron'&&
   (q.phase==='standing'||q.phase==='walk')
}
// Ask before starting dialogue and before handling a line's advance key.
// An impatient player can advance the conversation, never skip the road.
function transitReady48(b,q){
 if(!q?.started||q.out)return false
 switch(b?.phase){
  case 'board':case 'ride':return true
  case 'bend':return q.distance>=236
  case 'snag':case 'step':case 'strain':case 'impact':return q.leg==='snag'
  case 'clear':return q.distance>=283
  case 'apron':return q.leg==='apron'
  default:return false
 }
}
function transit48(T,coach){
 const cabin=makeCabin48(T,coach),root=coach.root
 const m=cabinLayout48
 let bound=null,story=null,disposed=false
 function align(q){
  root.rotation.y=Math.PI
  root.position.set(420.96-q.distance,0,0)
 }
 function bind(q){
  if(disposed)throw Error('Disposed Route 07 transit')
  if(q===bound)return
  if(!validTrip48(q)||!cabin.restore(q))throw Error('Invalid Route 07 save')
  bound=q;align(q)
 }
 function interact(q){
  bind(q)
  if(q.out||q.leg==='closing'||q.leg==='opening')return false
  if(q.leg==='apron'&&story?.done){
   if(q.phase==='sitting')return false
   if(q.phase==='seated')cabin.interact()
   q.auto='exit'
  }else if(q.phase==='seated'){
   if(!q.started)return false
   cabin.interact()
  }else if(q.phase==='walk'){
   if(q.leg==='board'&&q.zone!=='inside'&&!q.auto)q.auto='board'
   else if(cabin.interact())q.auto=''
   else q.auto='sit'
  }else return false
  Object.assign(q,cabin.snapshot())
  return true
 }
 function advance(b,q,dt){
  let {leg,timer}=q
  if(leg==='snag'&&(b?.phase==='clear'||b?.phase==='apron'))leg='clear'
  const max=routeStages48[leg]
  if(!max)return
  timer=Math.min(max,timer+dt)
  if(timer>=max-1e-9){
   if(leg==='clear'&&b?.phase!=='apron')timer=max
   else{
    leg={closing:'road',road:'snag',clear:'opening',opening:'apron'}[leg]
    timer=0
   }
  }
  Object.assign(q,routeFrame48(leg,timer))
 }
 // Assist follows the same walkable floor and sliding leaf as manual input.
 // Waypoints stay on the centre line until the shoulders clear a corner.
 function assist(q,dt){
  const {x,z,auto,yaw}=q,exit=auto==='exit',dx=m.doorX-x,aisle=.017-z
  let a=0,b=0
  if(exit){
   if(z>.635)b=2.04-z
   else if(Math.abs(dx)>.022){
    if(z>.18||z<-.16)b=aisle
    else a=dx
   }else b=2.04-z
  }else if(q.zone==='platform'&&Math.abs(dx)>.022)a=dx
  else if(Math.abs(aisle)>.032)b=aisle
  else if(auto==='board')q.auto=''
  else if(cabin.interact())q.auto=''
  else a=m.seatX-x
  const size=Math.max(Math.hypot(a,b),dt*1.54,1e-9)
  const s=Math.sin(yaw),c=Math.cos(yaw)
  return {forward:(-a*s-b*c)/size,strafe:(a*c-b*s)/size}
 }
 function step(t,dt,b,q,keys={}){
  bind(q)
  story=b
  const done=b?.done===true
  if(keys.custom||q.out)cabin.releaseView()
  dt=keys.paused?0:Math.max(0,Math.min(.25,dt))
  if(dt>0)advance(b,q,dt)
  align(q)
  let input={}
  if(dt>0&&!q.out){
   const k=keys.custom?{}:keys
   const forward=+!!k.w-!!k.s,strafe=+!!k.d-!!k.a
   if(forward||strafe)q.auto=''
   input=q.auto&&!keys.custom?assist(q,dt):{forward,strafe,
    turn:1.97*(+!!k.arrowleft-!!k.arrowright),look:1.32*(+!!k.arrowup-!!k.arrowdown)}
  }
  const p=cabin.update(t,{...input,dt,hold:dt===0||q.out,
   distance:q.distance,speed:q.speed,docked:q.docked,door:q.door,
   exitLocked:q.leg!=='board'&&!(done&&q.leg==='apron'),
   blink:q.leg!=='road'&&q.leg!=='clear'||q.speed<3.5,headlights:true})
  Object.assign(q,cabin.snapshot())
  if(q.leg==='board'&&q.phase==='seated')Object.assign(q,routeFrame48('closing',0))
  if(q.leg==='apron'&&q.zone==='platform'&&done){
   Object.assign(q,routeFrame48('out',0),{auto:''});cabin.releaseView()
  }
  return p
 }
 return {cabin,step,interact,pose:cabin.pose,view:cabin.view,actor:cabin.actor,
  dispose(){if(!disposed){disposed=true;cabin.dispose();bound=null}}}
}
export {transit48,initialTrip48,validTrip48,transitReady48}
