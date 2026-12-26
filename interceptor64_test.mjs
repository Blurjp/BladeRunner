import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeInterceptor64} from './interceptor64.mjs'

function inventory(root){
 const meshes=[],materials=new Map(),front=[],rear=[],rotors=[]
 let triangles=0
 root.traverse(o=>{
  if(o.name==='Front upright')front.push(o)
  if(o.name==='Rear upright')rear.push(o)
  if(o.name==='Rotating assembly')rotors.push(o)
  if(!o.isMesh)return
  meshes.push(o)
  triangles+=o.geometry.index.count/3
  materials.set(o.material.name,o.material)
 })
 return {meshes,materials,front,rear,rotors,triangles}
}

for(const [variant,name,height] of [[0,'Meridian',1.442],[1,'City patrol',1.644],[2,'Split wing',1.394]]){
 test('Vale 08 / '+name+' road envelope, batch budget and model integrity',()=>{
  const {root,update,dispose}=makeInterceptor64({variant})
  assert.ok(root.name.endsWith(name))
  const b=new T.Box3().setFromObject(root,true),size=b.getSize(new T.Vector3())
  assert.ok(Math.abs(size.x-5.35)<.002)
  assert.ok(Math.abs(size.z-2.1)<.002)
  assert.ok(Math.abs(size.y-height)<.008)
  assert.ok(Math.abs(b.min.y)<.001)
  const {materials,meshes,triangles,front,rear,rotors}=inventory(root)
  assert.ok(meshes.length<40)
  assert.ok(triangles<85000)
  assert.ok(materials.get('Ceramic clearcoat').clearcoat>.5)
  for(const {geometry:g,material:m} of meshes){
   assert.ok(m.vertexColors)
   assert.equal(g.attributes.position.count,g.attributes.color.count)
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
   assert.ok(g.index.array.every(x=>x<g.attributes.position.count))
   assert.equal(g.index.count%3,0)
   assert.equal(g.groups.length,0)
  }
  assert.equal(front.length,2)
  assert.equal(rear.length,2)
  assert.equal(rotors.length,4)
  const brake=materials.get('Brake matrix')
  const dim=brake.color.r,wing=root.getObjectByName('Active tail'),rest=wing.position.y
  update(.01,37,.4,true,0)
  assert.ok(brake.color.r>dim)
  for(const o of front)assert.ok(new T.Vector3(1,0,0).applyQuaternion(o.quaternion).z>0)
  assert.ok(front.find(o=>o.position.z>0).rotation.y<front.find(o=>o.position.z<0).rotation.y)
  assert.ok(rear.every(o=>o.rotation.y===0))
  assert.ok(rotors.every(o=>Math.abs(o.rotation.z+.37/.403)<1e-7))
  if(variant===1){
   const port=materials.get('Port beacon'),starboard=materials.get('Starboard beacon')
   assert.ok(port.color.r>starboard.color.r)
   update(0,37,.4,true,.51)
   assert.ok(port.color.r<starboard.color.r)
  }else{
   assert.ok(wing.position.y>rest)
   assert.ok(wing.rotation.z<0)
   assert.ok(!materials.has('Port beacon'))
  }
  update(.02,-18.5,-.4,false)
  assert.ok(front.every(o=>o.rotation.y>0))
  assert.ok(rotors.every(o=>Math.abs(o.rotation.z)<1e-6))
  assert.equal(brake.color.r,dim)
  update(NaN,Infinity,-Infinity,NaN)
  assert.ok(rotors.every(o=>Number.isFinite(o.rotation.z)))
  assert.ok(front.every(o=>o.rotation.y===0))
  const scene=new T.Scene();scene.add(root)
  let disposals=0
  for(const res of [...meshes.map(o=>o.geometry),...materials.values()])res.addEventListener('dispose',()=>disposals++)
  dispose();dispose()
  assert.equal(root.parent,null)
  assert.equal(disposals,meshes.length+materials.size)
 })
}

test('Rolling distance and steering remain frame-rate independent',()=>{
 const a=makeInterceptor64(),b=makeInterceptor64()
 a.update(.3,12,.22,.8)
 for(let i=0;i<18;i++)b.update(1/60,12,.22,.8)
 const first=a.root.getObjectByName('Rotating assembly'),second=b.root.getObjectByName('Rotating assembly')
 assert.ok(first.quaternion.angleTo(second.quaternion)<1e-6)
 assert.ok(a.root.getObjectByName('Front upright').quaternion.equals(b.root.getObjectByName('Front upright').quaternion))
 a.dispose();b.dispose()
})

test('Traffic keeps the hero geometry nearby and reduces cost at range without losing lamp state',()=>{
 const camera=new T.PerspectiveCamera()
 for(const variant of [0,1,2]){
  const {root,update,dispose}=makeInterceptor64({variant,detail:'traffic'})
  const levels=root.levels
  assert.equal(levels.length,2)
  const close=inventory(levels[0].object),far=inventory(levels[1].object)
  assert.ok(far.meshes.length<=8)
  assert.ok(far.triangles<8000)
  const visible=z=>{
   camera.position.z=z
   camera.updateMatrixWorld(true)
   root.update(camera)
   return levels.map(({object})=>object.visible)
  }
  assert.deepEqual(visible(5),[true,false])
  assert.deepEqual(visible(40),[false,true])
  assert.deepEqual(visible(35),[false,true])
  update(.037,-7,.2,1)
  assert.ok(close.rotors.every(o=>o.rotation.z>0))
  assert.equal(far.materials.get('Brake matrix'),close.materials.get('Brake matrix'))
  assert.ok(far.materials.get('Brake matrix').color.r>3)
  assert.deepEqual(visible(33),[true,false])
  if(variant===1)assert.equal(far.materials.get('Port beacon'),close.materials.get('Port beacon'))
  dispose()
 }
})
