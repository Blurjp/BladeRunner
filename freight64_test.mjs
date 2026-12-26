import assert from 'node:assert/strict'
import * as T from 'three'
import {makeFreight64} from './freight64.mjs'

const near=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} should equal ${b}`)
const fleet=[]
for(let variant=0;variant<3;variant++){
 const a=makeFreight64({variant}),b=makeFreight64({variant})
 fleet.push([a,b])
 const body=new T.Box3().setFromObject(a.root,true)
 const {x,y,z}=body.getSize(new T.Vector3())
 assert(x>=5.8&&x<=6.3&&z>=2.2&&z<=2.4&&y>=2.5&&y<=3)
 near(body.min.y,0)
 let calls=0,tris=0
 a.root.traverse(part=>{
  if(!part.isMesh)return
  const g=part.geometry
  const other=b.root.getObjectByName(part.name)
  assert.equal(g,other.geometry)
  assert.equal(part.material===other.material,!['Brake lamps','Beacon'].includes(part.name))
  for(const attr of Object.values(g.attributes)){
   assert.equal(attr.count,g.attributes.position.count)
   assert(attr.array.every(Number.isFinite))
  }
  assert(g.index.array.every(i=>i<g.attributes.position.count))
  assert.equal(g.index.count%3,0)
  calls++;tris+=g.index.count/3
 })
 assert(calls<20&&tris<30000)
 console.log(a.root.name,`${x.toFixed(2)}m × ${z.toFixed(2)}m × ${y.toFixed(2)}m, ${calls} draws / ${tris} triangles`)
 const part=n=>a.root.getObjectByName(n)
 const hubs=['Front curb hub','Front lane hub','Rear curb hub','Rear lane hub'].map(part)
 for(const hub of hubs)near(new T.Box3().setFromObject(hub,true).min.y,0)
 a.update(.1,2,0,1,1)
 near(part('Brake lamps').material.color.r,1)
 near(b.root.getObjectByName('Brake lamps').material.color.r,.13)
 for(const hub of hubs)near(hub.children[0].rotation.z,-Math.sign(hub.position.z)*.2/hub.position.y)
 a.update(.1,-2)
 for(const hub of hubs)near(hub.children[0].rotation.z,0)
 a.update(.1,2,.21)
 assert(hubs[0].rotation.y>0&&hubs[0].rotation.y<.21)
 assert(hubs[1].rotation.y-Math.PI>.21)
 assert(Math.abs(hubs[2].children[0].rotation.z)>Math.abs(hubs[3].children[0].rotation.z))
 a.update(NaN,Infinity,NaN,NaN,NaN)
 a.root.updateMatrixWorld(true)
 a.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
}
for(let i=0;i<240;i++)for(const [a,b] of fleet){
 a.update(1/60,12,Math.sin(i/13)*.3,i%60<15,i/60)
 b.update(1/60,-6,Math.cos(i/12)*.8,false)
}
for(const [a,b] of fleet){
 const resources=new Set(),retired=new Set(),live=new Set()
 for(const [car,target] of [[a,resources],[b,live]])car.root.traverse(o=>{
  if(o.isMesh){
   target.add(o.geometry).add(o.material)
   if(o.material.map)target.add(o.material.map)
  }
 })
 for(const res of live)resources.add(res)
 for(const res of resources)res.addEventListener('dispose',()=>{assert(!retired.has(res));retired.add(res)})
 a.dispose();a.dispose()
 for(const res of live)assert(!retired.has(res))
 b.update(.1,2,.2,.6)
 b.dispose();b.dispose()
 assert.equal(retired.size,resources.size)
}
assert.throws(()=>makeFreight64({variant:3}),RangeError)
console.log('Street fleet OK')
