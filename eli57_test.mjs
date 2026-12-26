import * as T from 'three'
import {makeEli51} from './eli51.js'
import assert from 'node:assert/strict'

const eli=makeEli51(T),scene=new T.Scene()
scene.add(eli.root)
const find=name=>eli.root.getObjectByName(name)
const sole=find('Left / boot'),leg=find('Left / thigh'),other=find('Right / boot')
const hand=find('Left / grip'),cloth=find('Left / vent').children[0].geometry
const matrices=[],resources=new Set()
let triangles=0,t=0
eli.root.traverse(o=>{
 if(o.isMesh){
  resources.add(o.geometry);resources.add(o.material)
  triangles+=o.geometry.index.count/3
  matrices.push(o.matrixWorld)
 }
})
assert.ok(triangles<18500&&matrices.length<=16)
const step=state=>{
 eli.update(t+=1/60,state)
 eli.root.updateMatrixWorld(true)
 assert.ok(matrices.every(m=>m.elements.every(Number.isFinite)))
}
for(const pace of [.64,1.93,2.78,4.13,-1.93]){
 for(let i=0;i<75;i++)step({pace})
 let plants=0,opposition=0,air=0
 const version=cloth.attributes.position.version
 const bounds=new T.Box3()
 for(let i=0;i<120;i++){
  const last=sole.position.z
  step({pace})
  bounds.setFromObject(sole,true)
  assert.ok(bounds.min.y>=-.0001,'heel or toe through ground')
  if(bounds.min.y<.005&&Math.abs((sole.position.z-last)*60+pace)<.06)plants++
  if(bounds.min.y>.022)air++
  if((hand.position.z-.1)*(other.position.z-sole.position.z)>0)opposition++
  assert.ok(Math.abs(leg.scale.y-.438)<.009,'overextended leg')
 }
 assert.ok(plants>23&&air>10&&opposition>80,'foot contact and arm opposition at '+pace)
 assert.ok(cloth.attributes.position.version>version&&cloth.attributes.normal.array.every(Number.isFinite))
}
for(const rudder of [-1,-.04,0,.25,1]){
 step({pilot:true,pace:3,rudder})
 assert.equal(hand.position.z,.52)
 assert.ok(Math.abs(Math.hypot(hand.position.x,hand.position.y-1.11)-.265)<1e-6)
}
const freed=new Set()
for(const r of resources)r.addEventListener('dispose',()=>freed.add(r))
eli.dispose();eli.dispose();step({})
assert.equal(freed.size,resources.size)
assert.equal(eli.root.parent,null)
console.log('Eli passed six movement modes and cleanup',{triangles,meshes:matrices.length})
