import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {district64} from './district64.mjs'
import {makeShops64} from './shops64.mjs'
import {makeQuay65} from './quay65.mjs'
import {makeGate65} from './gate65.mjs'

// Use district64's actual lamp arms, wire spans and old transfer houses.
// Only canvas painting is stubbed for this headless geometry test.
function street(){
 const old=globalThis.document
 const ctx=new Proxy({measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]||(()=>ctx)})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{return district64(new T.Scene(),makeShops64,true).street}
 finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
}
function boxes(root){
 const bounds=[],matrix=new T.Matrix4()
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isInstancedMesh)return
  o.geometry.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,matrix)
   matrix.premultiply(o.matrixWorld)
   const b=o.geometry.boundingBox.clone().applyMatrix4(matrix)
   if(b.min.x>144||b.max.x<108)continue
   assert.ok(matrix.elements.every(Number.isFinite)&&matrix.determinant()>0)
   bounds.push(b)
  }
 })
 return bounds
}

test('Pressure lock leaves the road and sidewalks clear with existing district fixtures',()=>{
 const q=makeQuay65(),g=makeGate65(),old=[...boxes(street()),...boxes(q.root)]
 const lock=boxes(g.root)
 assert.ok(lock.length>1000)
 assert.deepEqual(g.solids,[])
 for(const b of lock){
  assert.ok(b.min.x>=108&&b.max.x<=143)
  if(b.min.z<12&&b.max.z>-12)assert.ok(b.min.y>=7.6,'Low beam at '+b.min.toArray())
  assert.ok(!old.some(other=>b.intersectsBox(other)),'Overlaps a fixture at '+b.min.toArray())
 }
 g.dispose();q.dispose()
})

test('Inbound and outbound boards face traffic, with both banks illuminated',()=>{
 const g=makeGate65(),{root}=g
 const {signs,lamps}=root.userData
 root.updateMatrixWorld(true)
 for(const side of [-1,1]){
  const rows=signs.filter(a=>a.face===side)
  assert.equal(rows[0].text,'EAST QUAY')
  assert.match(rows[1].text,side<0?/RESCUE 04.*TIDE OFFICE/:/RAIN MARKET/)
  assert.ok(lamps.some(([x,z])=>x>120&&x<130&&z===side*8))
  const ray=new T.Raycaster(new T.Vector3(rows[0].x+side*15,rows[0].y,0),new T.Vector3(-side,0,0),0,16)
  const hit=ray.intersectObject(root,true)[0]
  assert.ok(hit&&Math.abs(hit.point.x-rows[0].x)<.27)
 }
 g.dispose()
})

test('Fans, lamps, weathering and disposal remain batched',()=>{
 const g=makeGate65(),scene=new T.Scene(),owned=new Set(),freed=new Set()
 scene.add(g.root)
 let draws=0,triangles=0
 g.root.traverse(o=>{
  if(!o.isMesh)return
  draws++;triangles+=o.geometry.index.count*o.count/3
  owned.add(o);owned.add(o.material);owned.add(o.geometry)
 })
 assert.ok(draws<=12&&triangles<40000)
 const fan=g.root.getObjectByName('Lock fan'),light=g.root.getObjectByName('Quay wayfinding').material
 const angle=fan.rotation.z,night=light.color.r
 g.update(1.73,2)
 assert.notEqual(fan.rotation.z,angle)
 assert.ok(light.color.r<night)
 for(const resource of owned)resource.addEventListener('dispose',()=>freed.add(resource))
 g.dispose();g.dispose()
 assert.equal(g.root.parent,null)
 assert.equal(freed.size,owned.size)
})
