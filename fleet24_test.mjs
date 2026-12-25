// Headless game test. fleet24_export.py also tests textured models in WebGL.
import assert from 'node:assert/strict'
import * as T from 'three'
import fs from 'node:fs'
const fleet=new Function('T',fs.readFileSync(new URL('./fleet24.js',import.meta.url),'utf8')+';return fleet24')(T)
assert.throws(()=>fleet(6),RangeError)
for(let i=0;i<6;i++){
 const {root,step,dispose,length,width,height}=fleet(i)
 const group=new T.Group()
 group.add(root)
 const geometry=new Set(),material=new Set(),active=[]
 let triangles=0,draws=0
 root.traverse(o=>{
  if(o.isGroup&&o.userData.axis)active.push(o)
  if(!o.isMesh)return
  draws++;geometry.add(o.geometry);material.add(o.material)
  const {attributes,index}=o.geometry
  const vertices=attributes.position.count
  assert.ok(index&&index.count%3===0)
  assert.ok(index.array.every(j=>j>=0&&j<vertices))
  for(const a of Object.values(attributes)){
   assert.equal(a.count,vertices)
   assert.ok(a.array.every(Number.isFinite))
  }
  triangles+=index.count/3
 })
 assert.ok(draws<100&&triangles>=5000&&triangles<50000)
 const b=new T.Box3().setFromObject(root,true),c=b.getCenter(new T.Vector3())
 assert.ok(Math.abs(c.x)+Math.abs(c.z)<1e-5)
 assert.ok(i===0?b.min.y<0:Math.abs(b.min.y)<1e-6)
 assert.ok([length,width,height].every(v=>Number.isFinite(v)&&v>.01))
 assert.ok(active.length>=2)
 for(let j=0;j<160;j++){
  step(j/60,Math.sin(j*.0625)*1.5)
  root.updateMatrixWorld(true)
  for(let obj of active)assert.ok(obj.matrixWorld.elements.every(Number.isFinite))
 }
 for(let obj of active)assert.ok(Math.abs(obj.rotation[obj.userData.axis])>1e-6)
 const objects=[...geometry,...material],hits=[]
 objects.forEach(o=>o.addEventListener('dispose',()=>hits.push(o)))
 dispose();dispose()
 assert.equal(root.parent,null)
 assert.equal(objects.length,hits.length)
 assert.equal(new Set(hits).size,hits.length)
 console.log(root.name,{draws,triangles,animated:active.length,resources:hits.length})
}
