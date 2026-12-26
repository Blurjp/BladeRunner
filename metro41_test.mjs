import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'

const source=readFileSync(new URL('metro41.js',import.meta.url),'utf8')
const api=Function('document',source+'\nreturn {metro41,validMetro41,freshMetro41,metroStops41,metroAt41}')
const names=new Set(),noop=()=>{}
const doc={createElement(){return {getContext(){return {fillRect:noop,fillText(label){names.add(label)}}}}}}
const {metro41,validMetro41,freshMetro41,metroStops41,metroAt41}=api(doc)
const sc=new T.Scene(),base=new T.Group()
sc.add(base)
const train=metro41(T,sc),{root,car,state}=train
assert.deepEqual(state,freshMetro41())
assert.deepEqual(metroStops41,[43,101,167])
assert(car.position.equals(new T.Vector3(34,0,43)))
assert.equal(train.send(-1),false)
assert.equal(train.send(0),false)
assert.equal(train.send(3),false)
assert.equal(train.send('1'),false)
for(const n of ['STATION SIX','CROWN MARKET','NORTHLIGHT'])assert(names.has(n))
const owned=new Set(),released=new Set()
function track(item){
 if(!item||owned.has(item))return
 owned.add(item)
 item.addEventListener('dispose',()=>{assert(!released.has(item));released.add(item)})
}
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const path=(x,y,z,X,Y,Z)=>new T.Box3(vec(x,y,z),vec(X,Y,Z))
let calls=0,parts=0,tris=0,lights=0
const b=new T.Box3(),m=new T.Matrix4()
function clear(){
 const z=state.z
 const paths=[
  path(33.22,.045,z-4.75,34.78,2.31,z+4.75),
  path(31.28,.045,z-.93,34.78,2.13,z+.93),
  path(28.08,.045,37.4,31.58,2.37,172.6),
  path(28.3,3.73,37.1,37,6.36,41.8)
 ]
 root.updateMatrixWorld(true)
 calls=parts=tris=lights=0
 root.traverse(o=>{
  if(o.isLight)lights++
  if(!o.isMesh)return
  calls++
  if(o.isInstancedMesh)track(o)
  track(o.geometry);track(o.material);track(o.material.map)
  o.geometry.computeBoundingBox()
  for(let i=0;i<(o.count||1);i++){
   if(o.isInstancedMesh)o.getMatrixAt(i,m)
   else m.identity()
   m.premultiply(o.matrixWorld)
   assert(m.determinant()>0&&m.elements.every(Number.isFinite))
   b.copy(o.geometry.boundingBox).applyMatrix4(m)
   for(const p of paths)assert(!b.intersectsBox(p),o.name+' / '+o.parent.name+' clearance '+JSON.stringify([p,b]))
   parts++;tris+=o.geometry.index.count/3
  }
 })
 assert(calls<95&&parts>1400&&tris<120000&&lights<=1)
}
clear()
const doors=car.children.filter(o=>o.name.endsWith('sliding door'))
assert.equal(doors.length,2)
let checks=0
for(let i=0;i<3;i++)for(let j=0;j<3;j++){
 if(i===j)continue
 for(const dt of [.014,.075,.33]){
  assert(train.restore(freshMetro41(i)))
  const origin=metroStops41[i],dest=metroStops41[j]
  assert(train.send(j))
  assert.equal(train.send((j+1)%3),false)
  let clock=0,maxSpeed=0
  while(state.target!==-1&&clock<20){
   const d=train.snapshot()
   clock+=dt
   train.step(dt,clock)
   const latest=train.snapshot()
   const delta=state.z-d.z
   assert(Math.abs(delta)<=13.5*dt+1e-8)
   assert(Math.sign(dest-origin)*delta>=-1e-10)
   assert(Math.abs(state.speed-d.speed)<3.55*dt+1e-8)
   assert(state.door>=0&&state.door<=1)
   if(state.speed){
    assert.equal(state.door,0)
    assert.equal(Math.sign(state.speed),Math.sign(dest-origin))
   }
   assert.equal(car.position.z,state.z)
   assert(doors.every(o=>Math.abs(Math.abs(o.position.z)-.674-state.door*1.384)<1e-7))
   maxSpeed=Math.max(maxSpeed,Math.abs(state.speed))
   const copy=JSON.parse(JSON.stringify(latest))
   assert(validMetro41(copy))
   assert.equal(train.restore(copy),true)
   assert.deepEqual(train.snapshot(),latest)
   assert.equal(train.state,state)
   checks++
  }
  assert.equal(state.stop,j)
  assert.equal(state.z,dest)
  assert.equal(state.speed,0)
  assert.equal(state.door,1)
  assert(maxSpeed>12.98)
  assert.deepEqual(state,freshMetro41(j))
  assert(clock<16)
  clear()
 }
}
const start=train.snapshot()
for(const bad of [{target:1},{stop:4},{t:.17},{t:NaN},{door:.3},{z:16},{speed:.1},{speed:NaN},{target:0,t:22}]){
 const corrupt={...start,...bad}
 assert(!validMetro41(corrupt))
 assert(!train.restore(corrupt))
 assert.deepEqual(start,state)
}
for(const bad of [null,false,[],{},'1',undefined,Infinity])assert(!validMetro41(bad))
const halfway=metroAt41(0,2,7.6)
assert(train.restore(halfway))
assert(!train.restore({...halfway,z:halfway.z+1}))
train.step(100)
assert.deepEqual(state,freshMetro41(2))
train.dispose();train.dispose()
assert.deepEqual(sc.children,[base])
assert.equal(owned.size,released.size)
const plain=api(undefined).metro41(T,sc)
assert(plain.send(2));plain.step(8)
assert(validMetro41(plain.snapshot()))
plain.dispose()
assert.deepEqual(sc.children,[base])
console.log('River Line PASS',{calls,parts,tris,lights,checks,released:released.size})
