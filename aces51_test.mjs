import assert from 'node:assert/strict'
import * as T from 'three'
import {makeAces51} from './aces51.js'
import {makePier51} from './pier51.js'
const pier=makePier51()
const ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
const a=makeAces51(),{root,views}=a
delete globalThis.document
const g=root.getObjectByName('Hidden ace / hearts'),leaf=root.getObjectByName('Card / AH')
assert.ok(leaf.material.map.isCanvasTexture)
assert.equal(g.userData.inscription,'36  •  10  •  8')
assert.equal(g.userData.destination,'EXCHANGE')
const scene=new T.Scene()
scene.add(pier.root,root)
const v=new T.Vector3(),m=new T.Matrix4()
const camera=(shot,aspect)=>{
 const c=new T.PerspectiveCamera(shot[6],aspect,.035,1000)
 c.position.fromArray(shot)
 c.lookAt(new T.Vector3().fromArray(shot,3))
 c.updateMatrixWorld(true);return c
}
assert.deepEqual(Object.keys(views).sort(),['ace','deal','swatch'])
const cameras=[16/9,4/3].map(r=>camera(views.ace,r))
for(const w of [null,{talk:false,a:{at:'back'}},...['ace','table','bed','last','look','return'].map(at=>({talk:true,a:{at}}))]){
 a.update(w,0,1/60)
 assert.equal(g.visible,false)
}
const projected=new T.Box3()
for(const at of ['sleeve','witness','back'])for(let j=0;j<=100;j++){
 a.update({talk:true,a:{at}},j/100,.01)
 assert.ok(g.visible)
 scene.updateMatrixWorld(true)
 projected.makeEmpty()
 for(let i=0;i<leaf.geometry.attributes.position.count;i++){
  v.fromBufferAttribute(leaf.geometry.attributes.position,i).applyMatrix4(leaf.matrixWorld)
  assert.ok(v.y>2.9785,'ace intersects sheet')
  for(const c of cameras){
   const p=v.clone().project(c)
   assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1&&p.z<1)
   projected.expandByPoint(p)
  }
 }
 if(at==='sleeve')assert.equal(leaf.rotation.y,0)
 if(at==='back')assert.equal(leaf.rotation.y,Math.PI)
}
assert.ok(projected.max.x-projected.min.x>.56)
assert.ok(projected.max.y-projected.min.y>1)
// The top faces of the bed, turnover and blanket in the real pier.
const bed=pier.root.getObjectByName('Ward B / empty bed seven')
const faces=[]
bed.traverse(o=>{
 if(!o.isInstancedMesh)return
 o.geometry.computeBoundingBox()
 for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
  faces.push(o.geometry.boundingBox.clone().applyMatrix4(m))
 }
})
let cardCount=0,primitives=0
const owned=new Set(),released=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 if(o.name.startsWith('Card /'))cardCount++
 if(o.isInstancedMesh)owned.add(o)
 owned.add(o.material);owned.add(o.geometry)
 if(o.material.map)owned.add(o.material.map)
 o.geometry.computeBoundingBox()
 for(let i=0;i<(o.count??1);i++){
  primitives++
  if(o.isInstancedMesh)o.getMatrixAt(i,m);else m.identity()
  const bounds=o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld))
  bounds.min.y+=.00003
  assert.ok(!faces.some(f=>f.intersectsBox(bounds)),o.name+' meets bed mesh')
 }
})
assert.equal(cardCount,24)
for(const o of owned)o.addEventListener('dispose',()=>released.add(o))
a.dispose();a.dispose()
assert.equal(root.parent,null)
assert.equal(owned.size,released.size)
pier.dispose()
const other=makeAces51();other.update({talk:true,a:{at:'witness'}},1);other.dispose()
console.log('Bedside cards passed',{cardCount,primitives,freed:released.size})

