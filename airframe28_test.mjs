// Headless game test. airframe28_export.py also tests textured models in WebGL.
import assert from 'node:assert/strict'
import * as T from 'three'
import fs from 'node:fs'
const fleet=new Function('T',fs.readFileSync(new URL('./airframe28.js',import.meta.url),'utf8')+';return airframe28')(T)
assert.throws(()=>fleet(9),RangeError)
for(let i=0;i<9;i++){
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
  const norm=new T.Vector3()
  for(let j=0;j<vertices;j++)assert.ok(Math.abs(norm.fromBufferAttribute(attributes.normal,j).length()-1)<1e-5)
  triangles+=index.count/3
 })
 assert.ok(draws<=22&&triangles>=5000&&triangles<50000)
 assert.ok(length<26&&width<15)
 if(i===6){
  const env=root.getObjectByName('Isobar lift envelope')
  assert.ok(env?.visible)
  root.setEnvelopeAttached(false)
  assert.ok(!env.visible)
  const gondola=new T.Box3().makeEmpty()
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{if(o.isMesh)gondola.expandByObject(o,true)})
  assert.ok(gondola.max.y<3.4&&gondola.max.y>3)
  root.setEnvelopeAttached(true)
  assert.ok(env.visible)
 }
 const b=new T.Box3().setFromObject(root,true),c=b.getCenter(new T.Vector3())
 assert.ok(Math.abs(c.x)+Math.abs(c.z)<1e-5)
 assert.ok(Math.abs(b.min.y)<1e-6)
 assert.ok([length,width,height].every(v=>Number.isFinite(v)&&v>.01))
 assert.ok(active.length>=2)
 for(let j=0;j<160;j++){
  step(j/60,Math.sin(j*.0625)*1.5)
  root.updateMatrixWorld(true)
  for(let obj of active)assert.ok(obj.matrixWorld.elements.every(Number.isFinite))
  if(j%4===0){
   const sweep=new T.Box3().setFromObject(root,true)
   assert.ok(b.clone().expandByScalar(.004).containsBox(sweep),root.name+' rotor clearance')
  }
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
