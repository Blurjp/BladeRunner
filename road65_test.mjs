import {test} from 'node:test'
import assert from 'node:assert/strict'
import {traffic64,flow64,space64,foot64,reset64,drive64,safeCar64,lane64,circuit65} from './drive64.mjs'
import {makeMist65} from './mist65.mjs'
test('Quay circuit is periodic and keeps all 16 vehicles between kerbs',()=>{
 const cars=traffic64(true),dt=.05,hero={...reset64(),quay:true}
 assert.equal(cars.length,16)
 for(let i=0;i<=4;i++){
  const start=lane64(i+.5,true),end=lane64(circuit65+i+.5,true)
  assert.ok(Math.hypot(end.x-start.x,end.z-start.z)<1e-8)
 }
 const seen=new Set(),traffic=new Set()
 const h={x:178,z:2.05}
 for(let i=0;i<4100;i++){
  const crossing=i>=1250&&i<1900
  if(i===1250){
   const nearest=cars.find(c=>c.x>120&&c.x<176&&c.z>0)
   if(nearest)h.x=nearest.x+13
  }
  flow64(cars,dt,hero,crossing?h:null,Math.floor(i/700)%3)
  for(let j=0;j<cars.length;j++){
   const a=cars[j]
   assert.ok(safeCar64({...a,quay:true},[hero]))
   assert.ok(space64(a,cars[(j+1)%cars.length],.02))
   if(crossing)assert.ok(space64(a,foot64(h.x,h.z),.02))
   if(a.x>181&&a.z>0)seen.add(j)
   if(a.x<-57&&a.z<0)traffic.add(j)
  }
 }
 assert.equal(seen.size,16)
 assert.equal(traffic.size,16)
})
test('All six cars clear the east lock, stop at the pier, and respect the new floodgate',()=>{
 for(let v=0;v<6;v++){
  const c={...reset64(v),quay:true}
  for(let i=0;i<3300&&c.x<169;i++)drive64(c,.01,1,0,false,[],0)
  for(let i=0;i<200;i++)drive64(c,.01,0,0,true,[],0)
  assert.ok(c.x>169&&c.x<188&&!c.v)
  assert.ok(!safeCar64({...c,quay:false},[]))
  for(let i=0;i<1200;i++)drive64(c,.01,1,0,false,[],0)
  assert.ok(c.x>227&&safeCar64(c,[]))
 }
})
test('Only moving wet tyres and nearby vents emit spray',()=>{
 const mist=makeMist65(),car={...reset64(),x:177}
 const count=(sky,v)=>{mist.update(5.7,sky,car,[{...car,v}]);return mist.root.geometry.instanceCount}
 assert.equal(count(0,0),0)
 assert.equal(count(0,9),12)
 assert.equal(count(1,9),0)
 assert.equal(count(2,9),0)
 car.x=4
 assert.ok(count(2,9)>0)
 for(const key of ['plume','tint'])assert.ok(mist.root.geometry.attributes[key].array.every(Number.isFinite))
 mist.dispose()
})
