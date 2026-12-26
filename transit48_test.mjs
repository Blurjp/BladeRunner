import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCoach47} from './coach47.js'
import {transit48,initialTrip48,validTrip48,transitReady48} from './transit48.js'
import {act48,first48,valid48,actions48} from './fare48.mjs'

const near=(a,b,tol=1e-6)=>assert(Math.abs(a-b)<tol,a+' != '+b)
const clone=o=>JSON.parse(JSON.stringify(o))
let frames=0,loads=0
for(const fps of [10,24,60,120]){
 const manual=fps===24||fps===120
 const cam=new T.PerspectiveCamera(47,1.77,.081,1000),actor={a:{o:new T.Group()}}
 const coach=makeCoach47(T),b=first48({})
 let ride=transit48(T,coach),q=initialTrip48(),t=0
 const dt=1/fps
 function tick(keys){
  const dist=q.distance
  const p=ride.step(t+=dt,dt,b,q,keys)
  frames++
  assert(validTrip48(q),JSON.stringify(q))
  assert(q.distance>=dist-1e-9&&q.distance-dist<=14.16*dt)
  assert(q.door===0||q.docked)
  near(coach.root.position.x,420.96-q.distance)
  near(coach.root.rotation.y,Math.PI)
  assert.equal(q.phase,p.phase)
  return p
 }
 function until(pred,seconds,keys){
  for(let i=0;i<Math.ceil(seconds*fps)&&!pred();i++)tick(keys)
  assert(pred(),'timeout '+b.phase+' '+JSON.stringify(q))
 }
 function reload(){
  const data=clone(q),p=ride.pose()
  ride.dispose();ride=transit48(T,coach)
  q=clone(q)
  const next=ride.step(t,0,b,q)
  assert.deepEqual(q,data)
  near(next.feet.distanceTo(p.feet),0)
  near(next.eye.distanceTo(p.eye),0)
  near(next.yaw,p.yaw)
  loads++
 }
 function advance(target){
  for(let i=0;b.phase!==target&&i<80;i++){
   assert(transitReady48(b,q),b.phase)
   assert(act48(b,actions48(b).length-1))
  }
  assert(valid48(b));assert.equal(b.phase,target)
 }
 assert(validTrip48(q))
 tick()
 assert(!transitReady48(b,q))
 near(ride.pose().feet.x,420);near(ride.pose().feet.z,-1.93)
 ride.view(cam,true);ride.actor(actor,true)
 assert(!actor.a.o.visible);near(cam.near,.024)
 tick({custom:true,w:true});near(cam.near,.081);near(cam.fov,47);near(q.z,1.93)
 if(!manual){
  // Assist also navigates from the far end of the platform.
  for(let i=0;i<fps;i++)tick({d:true})
  assert(ride.interact(q))
 }
 until(()=>q.zone==='threshold',3,manual?{w:true}:{})
 reload()
 until(()=>q.zone==='inside'&&!q.auto,3,manual?{w:true}:{})
 assert(!q.started&&q.door===1)
 if(manual){
  until(()=>q.z<.085,1,{w:true})
  until(()=>ride.pose().canSit,2,{a:true})
 }
 assert(ride.interact(q))
 until(()=>q.progress>.35,3);reload()
 until(()=>q.leg==='closing'&&q.door<.76,3)
 assert(!ride.interact(q));reload()
 until(()=>q.started,2)
 assert(transitReady48(b,q)&&q.door===0&&q.phase==='seated')
 advance('bend');assert(!transitReady48(b,q))
 for(let i=0;i<fps;i++)tick({arrowleft:true,arrowup:true})
 reload()
 const pause=clone(q)
 tick({paused:true,w:true});assert.deepEqual(q,pause)
 assert(ride.interact(q));tick();reload()
 until(()=>q.phase==='walk',2)
 for(let i=0;i<fps;i++)tick({a:true})
 assert(q.x>.1)
 for(let i=0;i<fps;i++)tick({w:true})
 assert(q.zone==='inside'&&q.z<=.635)
 ride.view(cam,false);ride.actor(actor,false)
 assert(actor.a.o.visible);near(actor.a.o.position.distanceTo(ride.pose().feet),0)
 assert(ride.interact(q));until(()=>q.phase==='seated',5)
 until(()=>transitReady48(b,q),21)
 assert(q.distance>=236&&q.distance<238)
 advance('snag');assert(!transitReady48(b,q))
 until(()=>transitReady48(b,q),9)
 near(coach.root.position.x,137.96)
 advance('impact')
 for(let i=0;i<fps;i++)tick({custom:true})
 assert(q.leg==='snag'&&q.speed===0&&q.door===0);reload()
 advance('clear')
 if(manual)advance('apron')
 until(()=>q.distance===420,16)
 near(coach.root.position.x,.96)
 if(!manual){
  tick();assert(q.leg==='clear'&&q.door===0);reload()
  advance('apron')
 }
 assert(!transitReady48(b,q))
 until(()=>q.leg==='opening'&&q.door>.2,1);reload()
 until(()=>transitReady48(b,q),2)
 assert(q.door===1&&!q.out)
 if(manual){
  assert(ride.interact(q))
  until(()=>q.phase==='walk',2)
  until(()=>q.x>.847,2,{a:true})
  for(let i=0;i<2*fps;i++)tick({w:true})
  assert(!q.out&&q.zone==='inside')
 }
 while(!b.done)assert(act48(b,0))
 if(!manual)assert(ride.interact(q))
 until(()=>q.zone==='threshold',6,manual?{w:true}:{})
 reload()
 until(()=>q.out,3,manual?{w:true}:{})
 assert.equal(q.leg,'out')
 const p=ride.pose()
 assert(Math.abs(p.feet.x)<.36&&p.feet.z<=-1.754)
 assert(!transitReady48(b,q));assert(!ride.interact(q));reload()
 ride.dispose();coach.dispose()
}
for(const change of [{leg:'out'},{leg:'__proto__'},{phase:'seated'},{distance:1},{door:0},{started:true},
 {speed:-1},{x:'0'},{z:NaN},{timer:-1},{pitch:Infinity},{zone:'threshold'},{auto:'exit'},{out:true}]){
 assert(!validTrip48({...initialTrip48(),...change}))
}
for(const q of [null,{},true,0,'x',[]])assert(!validTrip48(q))
console.log('Route 07 passed: manual and assisted, actual dialogue, 10/24/60/120 fps,',frames,'frames,',loads,'reloads')
