import {test} from 'node:test'
import assert from 'node:assert/strict'
import {traffic64,flow64,lane64,reset64,safeCar64,space64} from './drive64.mjs'
import {bays69,bay69} from './green69.mjs'
import {hire69,taxi69,loadHire69,stamp69,reservation69} from './hire69.mjs'

const start=(variant=2,x=28.3)=>({...reset64(variant),x,quay:true})
const json=v=>JSON.parse(JSON.stringify(v))

test('A compact save describes an actual point on a planned segment',()=>{
 const c=start(2,97),h=hire69(c,2)
 assert.ok(h.path[0].turn)
 assert.equal(stamp69(null),null)
 assert.equal(hire69(c,1),undefined)
 for(const edit of [{z:5.2},{v:.39},{a:.2},{x:NaN},{v:NaN},{x:-70}]){
  assert.equal(hire69({...c,...edit},2),undefined)
 }
 for(let i=0;i<66;i++)taxi69(h,c,[],0,1/30)
 const log=json(stamp69(h))
 assert.deepEqual(Object.keys(log).sort(),['dest','index','origin','start','travel'])
 assert.deepEqual(loadHire69(log,c).path,h.path)
 for(const edit of [{index:-1},{index:2.5},{travel:Infinity},{travel:-.1},
  {travel:h.path[0].length},{origin:0},{dest:5},{start:95}]){
  assert.equal(loadHire69({...log,...edit},c),null)
 }
 for(const k of ['x','z','a'])assert.equal(loadHire69(log,{...c,[k]:c[k]+.002}),null)
 assert.equal(loadHire69(null,c),null)
})

test('Approaching drivers yield at a late reservation and drivers already inside can leave',()=>{
 const car=start(2,97),h=hire69(car,0),block=reservation69(h)
 const van=x=>({...traffic64(true)[1],...lane64(x+96,true),s:x+96,v:8})
 const incoming=van(88.49),departing=van(102)
 const dt=1/30
 for(let n=0;n<120;n++){
  flow64([incoming],dt,car,null,0,block)
  flow64([departing],dt,car,null,0,block)
  assert.ok(incoming.x+incoming.half<block.mid-block.half)
 }
 assert.equal(incoming.v,0)
 assert.ok(departing.x-departing.half>block.mid+block.half)
 const obstruction=van(98)
 for(let k=0;k<539;k++)assert.equal(taxi69(h,car,[obstruction],0,dt),'waiting')
 taxi69(h,car,[obstruction],0,dt)
 assert.equal(taxi69(h,car,[obstruction],0,dt),'blocked')
 assert.equal(car.x,97)
 assert.ok(car.brake)
 assert.equal(taxi69(h,car,[],0,dt),'moving')
})

test('Live traffic completes all four legs across weather, wheelbases and mid-turn reloads',()=>{
 const dt=1/30
 for(const reload of [false,true])for(const sky of [0,1,2])for(const variant of [2,4]){
  let cars=traffic64(true),car=start(variant)
  for(const dest of [1,2,1,0]){
   let h=hire69(car,dest),saved=false,result
   assert.ok(h)
   for(let i=0;i<1800;i++){
    const previous={...car}
    result=taxi69(h,car,cars,sky,dt)
    flow64(cars,dt,car,null,sky,reservation69(h))
    assert.ok(Math.hypot(car.x-previous.x,car.z-previous.z)<.55)
    assert.ok(safeCar64(car,[])&&cars.every(o=>space64(car,o,.044)))
    if(result==='arrived'||result==='blocked')break
    if(reload&&!saved&&h.travel>6){
     const snap=json(stamp69(h)),{x,z,a}=car
     car={...start(variant,x),z,a}
     h=loadHire69(snap,car)
     assert.ok(h)
     assert.deepEqual(stamp69(h),snap)
     cars=traffic64(true)
     const hold=reservation69(h)
     const safe=()=>safeCar64(car,cars)&&(!hold||cars.every(o=>Math.abs(o.x-hold.mid)>=hold.half+o.half))
     for(let j=0;j<3600&&!safe();j++)flow64(cars,1/75,reset64(),null,sky)
     assert.ok(safe());saved=true
    }
   }
   assert.equal(result,'arrived',JSON.stringify({reload,sky,variant,dest,h}))
   assert.equal(saved,reload)
   assert.equal(car.v,0);assert.equal(car.steer,0)
   assert.equal(bay69(car),dest)
   const [,x,z]=bays69[dest]
   assert.ok(Math.hypot(x-car.x,z-car.z)<1e-6)
   assert.equal(reservation69(h),null)
  }
 }
})
