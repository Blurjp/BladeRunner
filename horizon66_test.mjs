import * as T from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeHorizon66} from './horizon66.mjs'

test('Outer circuit stays beyond the three open flight lanes and the original harbour',()=>{
 const {root,update,dispose}=makeHorizon66()
 assert.ok(root.userData.horizon.length>=200)
 assert.ok(root.children.length<=10)
 const mat=new T.Matrix4(),b=new T.Box3()
 let triangles=0
 for(const m of root.children){
  triangles+=m.geometry.index.count*m.count/3
  if(!m.isInstancedMesh){
   assert.equal(m.position.y,-2.5)
   continue
  }
  m.geometry.computeBoundingBox()
  for(const time of m.frustumCulled?[0]:[0,13,33]){
   if(time)update(time)
   for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,mat)
    assert.ok(Number.isFinite(mat.determinant())&&mat.determinant()>0)
    b.copy(m.geometry.boundingBox).applyMatrix4(mat)
    assert.ok(b.max.x<=-139||b.min.x>=267||b.max.z<=-175||b.min.z>=175,
     m.name+' overlaps the main district at '+JSON.stringify(b))
    assert.ok(b.max.x<=-197||b.min.x>=330||b.max.z<=-57||b.min.z>=57,
     m.name+' overlaps a floodgate at '+JSON.stringify(b))
   }
  }
 }
 assert.ok(triangles<70000)
 dispose()
})

test('Tram position, water and warning lights follow the shared clock, including time resets',()=>{
 const {root,update,dispose}=makeHorizon66()
 const trams=root.getObjectByName('Outer rail / tram')
 const beacon=root.getObjectByName('Beacon poles').material
 const water=root.getObjectByName('Outer basin / tidal water and outer streets').material
 const windows=root.getObjectByName('Basin skyline / windows').material
 const first=trams.instanceMatrix.array.slice(),power=beacon.color.r
 update(9,2)
 assert.notDeepEqual(trams.instanceMatrix.array,first)
 assert.notEqual(beacon.color.r,power)
 for(const material of [windows,water]){
  assert.equal(material.uniforms.time.value,9)
  assert.equal(material.uniforms.weather.value,2)
 }
 update(0,0)
 assert.deepEqual(trams.instanceMatrix.array,first)
 assert.equal(beacon.color.r,power)
 dispose()
})

test('Destroying a horizon releases each shared resource once',()=>{
 const {root,dispose}=makeHorizon66()
 const scene=new T.Scene(),owned=new Set()
 scene.add(root)
 for(const m of root.children){
  owned.add(m.geometry);owned.add(m.material)
  if(m.isInstancedMesh)owned.add(m)
 }
 for(const obj of owned)obj.addEventListener('dispose',()=>assert.ok(owned.delete(obj)))
 dispose();dispose()
 assert.equal(owned.size,0)
 assert.equal(root.parent,null)
 assert.equal(root.children.length,0)
})
