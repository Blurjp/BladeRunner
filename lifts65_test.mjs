import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {floors65,fresh65,validLift65,request65,stepLift65,makeLifts65} from './lifts65.mjs'

const copy=c=>JSON.parse(JSON.stringify(c))
function parked(floor){
 const car=fresh65()
 if(floor)assert.ok(request65(car,floor))
 stepLift65(car,20)
 assert.ok(validLift65(car))
 assert.equal(car.floor,floor)
 return car
}
test('Every origin and destination docks level and interlocks in transit',()=>{
 for(const from of floors65.keys())for(const to of floors65.keys()){
  const c=parked(from)
  if(to===from){assert.equal(request65(c,to),false);continue}
  assert.ok(request65(c,to))
  const states=new Set()
  for(let i=0;c.phase!=='open'&&i<900;i++){
   states.add(c.phase)
   const before=copy(c)
   assert.equal(request65(c,(to+1)%4),false)
   assert.deepEqual(c,before)
   stepLift65(c,1/80)
   assert.ok(validLift65(copy(c)))
   assert.ok((c.y-before.y)*Math.sign(to-from)>=-1e-9)
   assert.ok(Math.abs(c.y-before.y)<.05)
   if(c.phase==='moving')assert.equal(c.door,0)
   else assert.equal(c.y,floors65[c.floor])
   if(c.phase==='closing')assert.ok(c.door<=before.door)
   if(c.phase==='opening')assert.ok(c.door>=before.door)
  }
  assert.deepEqual([...states],['closing','moving','opening'])
  assert.deepEqual(c,parked(to))
 }
})

test('Saved motion is deterministic across frame rates, including doors',()=>{
 const c=parked(3)
 request65(c,0)
 const phases=new Set()
 for(let i=0;i<90;i++){
  const resume=copy(c)
  phases.add(resume.phase)
  for(let n=0;n<10;n++)stepLift65(resume,.01)
  stepLift65(c,.1)
  assert.ok(validLift65(resume)&&validLift65(c))
  assert.ok(Math.abs(resume.y-c.y)<1e-8&&Math.abs(resume.door-c.door)<1e-8)
 }
 assert.equal(phases.size,4)
 assert.deepEqual(c,fresh65())
 const fast=fresh65()
 request65(fast,3)
 stepLift65(fast,90)
 assert.deepEqual(fast,parked(3))
})

test('Malformed saves, forbidden stops and nonpositive time never start a ride',()=>{
 const c=fresh65()
 for(const bad of [null,{},NaN,-1,4,.5,'2'])assert.equal(request65(c,bad),false)
 assert.deepEqual(c,fresh65())
 request65(c,2)
 const before=copy(c)
 for(const dt of [NaN,Infinity,-1,0])stepLift65(c,dt)
 assert.deepEqual(c,before)
 stepLift65(c,1.9)
 assert.equal(c.phase,'moving')
 for(const bad of [{floor:2},{target:7},{phase:'open'},{door:.01},{y:c.y+.001},{t:1e4},
  {t:-1},{y:NaN},{door:Infinity},{phase:'drifting'},{floor:1.5}]){
  assert.equal(validLift65({...c,...bad}),false)
 }
 for(const bad of [null,undefined,{},[],{...fresh65(),target:2},{...fresh65(),door:0}])assert.equal(validLift65(bad),false)
})

test('Crossing level 2 and summoning the other empty lift leaves the first car parked',()=>{
 for(const initial of [0,1,3]){
  const first=parked(2),other=parked(initial)
  assert.ok(request65(other,first.floor))
  for(let n=0;n<160;n++){
   stepLift65(first,.05);stepLift65(other,.05)
   assert.equal(first.phase,'open')
   assert.equal(first.floor,2)
  }
  assert.deepEqual(first,other)
  assert.ok(request65(other,0))
  stepLift65(other,10)
  assert.deepEqual(other,fresh65())
  assert.deepEqual(first,parked(2))
 }
})

test('Landing leaves, cabin and counterweight follow the physical state on both sides',()=>{
 const model=makeLifts65(),{root}=model,scene=new T.Scene()
 scene.add(root)
 const doors=root.getObjectByName('Landing and cabin leaves')
 let calls=0,triangles=0
 const resources=new Set(),disposed=new Set()
 root.traverse(o=>{
  if(!o.isMesh)return
  calls++;triangles+=o.geometry.index.count/3*(o.count??1)
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
  resources.add(o.geometry);resources.add(o.material)
  if(o.isInstancedMesh)resources.add(o)
 })
 assert.ok(calls<=24&&triangles<40000)
 for(const r of resources)r.addEventListener('dispose',()=>disposed.add(r))
 for(const side of [-1,1]){
  const name=side>0?'North Post':'Salt Market'
  const cab=root.getObjectByName(name+' / cab'),weight=root.getObjectByName(name+' / counterweight')
  const apply=car=>{
   if(side>0)model.update(car,fresh65())
   else model.update(fresh65(),car)
   scene.updateMatrixWorld(true)
   assert.equal(cab.position.y,car.y)
   assert.ok(Math.abs(car.y+weight.position.y-floors65[0]-floors65[3])<1e-8)
   assert.ok(doors.instanceMatrix.array.every(Number.isFinite))
  }
  const blocked=(floor,dx)=>{
   const p=new T.Vector3(17+dx,floors65[floor]+1.53,side*17.8)
   const ray=new T.Raycaster(p,new T.Vector3(0,0,side),0,2.69)
   return ray.intersectObject(root,true).length>0
  }
  for(const i of floors65.keys()){
   const car=parked(i)
   apply(car)
   for(const k of floors65.keys())for(const x of [-.65,.047,.65])assert.equal(blocked(k,x),k!==i)
   request65(car,(i+1)%4)
   stepLift65(car,1.68);apply(car)
   assert.equal(car.phase,'moving')
   for(const k of floors65.keys())assert.ok(blocked(k,.047))
  }
 }
 model.dispose()
 assert.equal(root.parent,null)
 assert.equal(disposed.size,resources.size)
})
