import assert from 'node:assert/strict'
import {firstTide51,helm51,assist51} from './tide51.mjs'
import {stops51} from './pier51.js'
import {seats51} from './ferry51.js'
import {path51,deck51,validWalk51} from './walk51.mjs'
import {rooms52,floors52,shaft52,firstLift52,walkGallery52} from './gallery52.js'
import {passage52,validWalk52,deck52,move52,path52,follow52,
 nearLift52,nearby52,rideWalk52,callWalk52,stepWalk52} from './walk52.mjs'

const copy=x=>JSON.parse(JSON.stringify(x)),near=(x,y)=>assert(Math.abs(x-y)<1e-7,[x,y].join(' vs '))
const old={west:{x:1461.5,z:6,yaw:0},...stops51,...seats51}
const places={...old,...rooms52}
function at(id='west',park){
 const spot=places[id],level=spot.level??0,a=park??level,boat=Object.hasOwn(seats51,id)
 return {b:{...firstTide51(),x:1464.3,dock:'west'},seated:false,
  p:{area:boat?'boat':'west',x:spot.x,z:spot.z,yaw:spot.yaw,level},
  lift52:{...firstLift52(),level:a,target:a}}
}
function check(w){
 assert(validWalk52(w),JSON.stringify(w))
 assert(passage52(w,w.p.x,w.p.z))
 if(!w.lift52?.ride)near(deck52(w).y,w.p.area==='boat'?deck51(w).y:floors52[w.p.level||0])
}
let journeys=0,frames=0,rides=0,calls=0,resumes=0
function walk(w,id){
 check(w)
 const before=copy(w),route=path52(w,id)
 assert.deepEqual(copy(w),before,'Routing mutated the world')
 assert(route?.length,'Missing '+id+' from '+JSON.stringify(w))
 const start=w.p.level??0,level=id==='car'?start:places[id]?.level??0
 const target={...route.at(-1)}
 assert.equal(route.filter(v=>v.op==='ride').length,+(level!==start))
 let trips=0
 for(let j=0;j<2200;j++){
  const dt=[.009,.061,.083,.046,.128][j%5],pace=w.p.area==='boat'?1.69:2.61
  const d=deck52(w)
  assert(stepWalk52(w,dt))
  const from=w.lift52.phase,done=follow52(w,route,pace*dt)
  const e=deck52(w)
  assert(Math.hypot(e.x-d.x,e.z-d.z)<=pace*dt+.002)
  assert(Math.abs(e.y-d.y)<=dt*3.01+.002)
  if(w.lift52.ride){
   near(e.x,shaft52.x);near(e.z,shaft52.z)
   assert(!passage52(w,shaft52.x,10.48))
   assert(!nearby52(w,'console'))
   assert(!move52(w,0,1))
  }
  if(from==='idle'&&w.lift52.phase==='closing'){
   if(w.lift52.ride){trips++;rides++}else calls++
  }
  if(++frames%37===0){Object.assign(w,copy(w));resumes++}
  check(w)
  if(!done)continue
  assert(!route.length)
  assert.equal(trips,+(level!==start))
  assert.equal(w.p.level??0,level)
  assert.equal(w.p.area,target.area)
  near(w.p.x,target.x);near(w.p.z,target.z)
  if(Number.isFinite(target.yaw))near(Math.cos(w.p.yaw-target.yaw),1)
  if(Object.hasOwn(rooms52,id))assert(nearby52(w,id))
  if(id==='car')assert.equal(nearLift52(w),'car')
  if(Object.hasOwn(old,id))assert(validWalk51(w))
  journeys++
  return
 }
 assert.fail('Stalled '+id+' '+JSON.stringify({w,route}))
}

// Every directed pair on all floors, plus every old destination. For
// old-only journeys verify compatibility down to the exact waypoint list.
for(const a of Object.keys(places))for(const b of Object.keys(places)){
 const w=at(a)
 if(Object.hasOwn(old,a)&&Object.hasOwn(old,b))assert.deepEqual(path52(w,b),path51(w,b))
 walk(w,b)
}
for(const park of [0,1,2])for(const start of ['iris','bed','shop','roof','console']){
 for(const target of ['car','roof','eddie','phone'])walk(at(start,park),target)
}

// Precise first-person crossing and back with arrow, mouse, and shift-run
// sized displacements. An absent lift must block the shaft at every floor.
for(const h of [0,1,2]){
 const w=at('lift'+h,(h+1)%3)
 assert.equal(nearLift52(w),'landing')
 move52(w,0,-40);assert(w.p.z>=10.444)
 assert(callWalk52(w));assert(!callWalk52(w))
 assert(!move52(w,0,-.8))
 assert(!rideWalk52(w,h))
 for(const phase of ['closing','moving','opening']){
  assert.equal(w.lift52.phase,phase)
  while(w.lift52.phase===phase){
   assert(!move52(w,0,-.8));check(w)
   assert(stepWalk52(w,.091))
  }
 }
 assert(move52(w,.31,-1.88));check(w)
 assert.equal(nearLift52(w),'car')
 const {x,z}=w.p
 const to=(h+2)%3
 assert(!rideWalk52(w,h))
 assert(rideWalk52(w,to))
 assert(!rideWalk52(w,h))
 assert.equal(path52(w,'shop'),null)
 assert(!stepWalk52(w,0))
 for(const phase of ['closing','moving','opening']){
  assert.equal(w.lift52.phase,phase)
  Object.assign(w,copy(w));resumes++
  while(w.lift52.phase===phase){
   assert(!move52(w,0,1));check(w)
   assert(stepWalk52(w,.067))
   near(w.p.x,x);near(w.p.z,z)
  }
 }
 assert.equal(w.p.level,to)
 near(deck52(w).y,floors52[to])
 assert(move52(w,0,3.4));check(w)
 walk(w,'helm')
}

// Walking and sliding take the same route as navigation across the
// connected rail. Missing w.lift52 is an import from the old shore.
const legacy=at('ward')
delete legacy.lift52;delete legacy.p.level
assert(validWalk52(legacy))
assert(move52(legacy,23,0));near(legacy.p.x,1484.5)
assert(move52(legacy,-23,0));near(legacy.p.x,1461.5)
assert(move52(legacy,0,-12));assert.equal(legacy.p.area,'boat')
assert(move52(legacy,0,13));assert.equal(legacy.p.area,'west');check(legacy)
for(const z of [12,13.913]){
 const w=at('ward');w.p.z=z;assert(move52(w,22,0))
 assert(w.p.x<=1477.58);check(w)
}
for(const [id,dx,dz] of [['shop',0,8],['console',0,-5],['eddie',0,-5],['roof',0,-12]]){
 const w=at(id),from=w.p.z
 move52(w,dx,dz);check(w);assert(Math.abs(w.p.z-from)<3.1)
}

// Cancelling a route must not stall a passenger. A waiting pedestrian
// can abandon an empty car, resume a different route, and still board.
for(const stop of ['closing','moving','opening']){
 const w=at('shop'),list=path52(w,'roof')
 let j=0
 while(w.lift52.phase!==stop&&j++<1000){stepWalk52(w,.08);follow52(w,list,.18)}
 assert(j<1000&&w.lift52.ride)
 const restored=copy(w)
 assert(stepWalk52(restored,300));check(restored)
 assert.equal(restored.p.level,2)
 walk(restored,'bed')
}
const waiting=at('lift1',0)
assert(callWalk52(waiting))
assert(move52(waiting,0,1))
walk(waiting,'roof')
walk(waiting,'iris')

// Cross the whole canal with the old pilot still in control.
const sail=at('helm')
for(const to of ['home','west']){
 sail.seated=true;assert(!path52(sail,'shop'));assert(!move52(sail,1,1))
 assert(assist51(sail.b,to))
 for(let i=0;i<2500&&!sail.b.dock;i++){
  helm51(sail.b,.1,{weather:.9});check(sail)
  assert(!path52(sail,'roof'))
 }
 assert.equal(sail.b.dock,to)
 sail.seated=false
 if(to==='home'){
  assert(!path52(sail,'eddie'));assert(!path52(sail,'car'))
  walk(sail,'home');walk(sail,'helm')
 }else walk(sail,'roof')
}
const w=at('shop')
for(const id of [null,'toString','__proto__','home','lift3','',{},42])assert.equal(path52(w,id),null)
for(const v of [NaN,Infinity,-1,'1',null,3]){
 assert(!validWalk52({...w,p:{...w.p,level:v}}))
 assert(!rideWalk52(w,v))
}
for(const bad of [null,[],{},{...w,lift52:null},{...w,seated:true},
 {...w,p:{...w.p,area:'boat'}},{...w,p:{...w.p,x:NaN}},
 {...w,p:{...w.p,yaw:9}},{...w,lift52:{...w.lift52,ride:true}},
 {...w,lift52:{...w.lift52,ride:true,phase:'closing',target:1}},
 {...w,lift52:{...w.lift52,elapsed:.01}},
 {...w,b:{...w.b,dock:'home'}},{...w,b:{...w.b,x:560}},
 {...at('helm'),p:{...at('helm').p,level:2}}]){
 assert(!validWalk52(bad))
 assert(!stepWalk52(bad,.1))
 assert(!move52(bad,1,1))
}
assert(!move52(w,Infinity,1));assert(!move52(w,1000,0))
assert(!follow52(w,[{op:'ride',level:2}],.05))
assert(!follow52(w,[{op:'call',level:0}],.05))
assert(!follow52(w,[{area:'west',level:1,x:1494.1,z:18.54}],1))
assert(!follow52(w,path52(w,'roof'),NaN))
assert(!stepWalk52(w,-1));assert(!stepWalk52(w,Infinity))
check(w)
console.log('Pier, Exchange and rooftop passed',{journeys,frames,rides,calls,resumes})

