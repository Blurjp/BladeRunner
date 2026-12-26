import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reset64,drive64,safeCar64,space64,clear64,walk64,exit64,foot64,
 traffic64,lane64,circuit64,flow64} from './drive64.mjs'

const dt=1/75
function run(seconds,step){
 for(let i=0;i<seconds*75;i++)step()
}
const car=(x=0,z=0,v=0,variant=0)=>({...reset64(variant),x,z,v})

test('Forward, reverse and steering signs match both chassis',()=>{
 for(const variant of [0,3]){
  const c=car(0,0,0,variant)
  run(1,()=>drive64(c,dt,1,0,false,[],2))
  assert.ok(c.x>0&&c.v>0)
  drive64(c,dt,-1,0,false,[],2)
  assert.ok(c.brake&&c.v>0)
  run(3,()=>drive64(c,dt,-1,0,false,[],2))
  assert.ok(c.v<0&&c.x<0)
  for(const f of [-1,1])for(const turn of [-1,1]){
   const d=car(0,0,3*f,variant)
   run(.4,()=>drive64(d,dt,f,turn,false,[],2))
   assert.equal(Math.sign(d.a),f*turn)
   assert.equal(Math.sign(d.z),turn)
  }
 }
})

test('Wet, foggy and dry pavement change traction and stopping distance',()=>{
 const trials=[0,1,2].map(sky=>{
  const a=car(),b=car(0,0,12)
  run(1,()=>{
   drive64(a,dt,1,0,false,[],sky)
   drive64(b,dt,0,0,true,[],sky)
  })
  assert.equal(b.v,0)
  return [a.v,b.x]
 })
 const [[wet,w],[fog,f],[dry,d]]=trials
 assert.ok(wet<fog&&fog<dry&&w>f&&f>d)
})

test('Impacts at road bounds or against a rotated car never tunnel through',()=>{
 for(const dir of [-1,1])for(const angled of [false,true]){
  const c=car(dir*88,0,dir>0?20:-5.5)
  const traffic=angled?[{...car(dir*97,0,0,3),a:Math.PI*.25}]:[]
  let hit=false
  for(let i=0;i<300&&!hit;i++){
   hit=drive64(c,dt,dir,0,false,traffic,2)
   assert.ok(safeCar64(c,traffic))
  }
  assert.ok(hit&&c.brake&&c.v*dir<0)
 }
 // A parked sedan fits where a longer van would overlap another car or the kerb.
 const obstacle=car(5.8)
 for(const variant of [0,1,2,3,4,5]){
  assert.equal(safeCar64(car(0,0,0,variant),[obstacle]),variant<3)
  assert.equal(safeCar64(car(0,6.84,0,variant),[]),variant<3)
  assert.ok(safeCar64(car(0,0,0,variant),[]))
 }
})

test('Exits check both sides and refuse a moving or blocked vehicle',()=>{
 const c=car(),walls=[[-4,4,1.5,3],[-4,4,-3,-1.5]]
 for(const v of [-2,2])assert.equal(exit64({...c,v},[],[]),null)
 assert.ok(exit64(c,[],[]).z>0)
 const left=exit64(c,walls.slice(0,1),[])
 assert.ok(left.z<0&&clear64(left.x,left.z,walls.slice(0,1),[c]))
 assert.equal(exit64(c,walls,[]),null)
 assert.equal(exit64(c,[],[car(0,2.7),car(0,-2.7)]),null)
})

test('Walking slides along walls, stays out of traffic and respects shop bounds',()=>{
 const slow=foot64(0,0)
 walk64(slow,0,1,0,false,[],[])
 assert.equal(slow.x,0)
 run(1,()=>walk64(slow,dt,-1,0,false,[],[]))
 assert.ok(slow.x<0&&slow.x>-3)
 const h=foot64(0,0),wall=[[1,2,-7,7]]
 run(1,()=>walk64(h,dt,1,1,true,wall,[]))
 assert.ok(h.x>0&&h.x<1&&h.z>3)
 run(1,()=>walk64(h,dt,0,-1,true,[],[car()]))
 assert.ok(h.z>1&&clear64(h.x,h.z,[],[car()]))
 assert.ok(clear64(1,16,[],[]))
 for(const [x,z] of [[33,13],[0,18],[-104,0],[NaN,0]])assert.ok(!clear64(x,z,[],[]))
})

test('Traffic completes a full circuit without clipping at the lane joins',()=>{
 const cars=traffic64(),dist=cars.map(()=>0),hero=reset64()
 for(const s of [-1,0,40,200]){
  const p=lane64(s),q=lane64(s+circuit64)
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1e-6)
 }
 run(96,()=>{
  flow64(cars,dt,hero,null,2)
  cars.forEach((c,i)=>{
   dist[i]+=c.v*dt
   assert.ok(safeCar64(c,[])&&space64(c,hero))
   for(let j=0;j<i;j++)assert.ok(space64(c,cars[j]))
  })
 })
 assert.ok(dist.every(d=>d>circuit64))
})

test('Traffic yields to a pedestrian or a stopped car, and resumes when clear',()=>{
 for(const walker of [null,foot64(24,2.05)]){
  const cars=traffic64(),hero=walker?reset64():car(24,2.05)
  run(15,()=>{
   flow64(cars,dt,hero,walker,walker?0:1)
   for(const c of cars)assert.ok(space64(c,walker||hero))
  })
  assert.ok(cars[0].brake&&cars[0].v===0&&cars[0].x<24)
  run(5,()=>flow64(cars,dt,reset64(),null,2))
  assert.ok(cars[0].x>24)
 }
 const solo=traffic64().slice(0,1),start=solo[0].x
 const stop=car(start+2*solo[0].half+.05,solo[0].z)
 flow64(solo,dt,stop,null,2)
 assert.equal(solo[0].x,start)
 assert.equal(solo[0].v,0)
 assert.equal(drive64(stop,dt,0,0,false,solo),false)
 run(1,()=>flow64(solo,dt,reset64(),null,2))
 assert.ok(solo[0].x>start)
})
