import assert from 'node:assert/strict'
import * as T from 'three'
import {makeAfter50} from './after50.js'
import {surface49} from './paths49.mjs'
const labels=[]
globalThis.document={createElement:()=>({getContext:()=>({
 fillText:s=>labels.push(s),save(){},restore(){},translate(){},fillRect(){}
})})}
const a=makeAfter50(T),{root}=a,scene=new T.Scene()
delete globalThis.document
scene.add(root)
assert.ok(!root.visible)
for(const s of ['TIDE HOUSE','FIRST WATCH','HARBOUR','NINE','RESCUE   09'])assert.ok(labels.includes(s),s)
const named=n=>root.getObjectByName(n)
const court=named('Court / new head count'),desk=named('Withdraw / first watch'),boat=named('Boat / Nine')
const station=named('Harbour inspection float')
const writing=named('Count / moving pencil'),steam=named('Nine / warm exhaust')
const box=new T.Box3(),matrix=new T.Matrix4()
let instances=0,frames=0
function bounds(){
 root.updateMatrixWorld(true)
 root.traverseVisible(o=>{
  if(!o.isMesh)return
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  for(let i=0;i<(o.count??1);i++){
   if(o.isInstancedMesh)o.getMatrixAt(i,matrix)
   else matrix.identity()
   matrix.premultiply(o.matrixWorld)
   assert.ok(matrix.elements.every(Number.isFinite))
   box.copy(o.geometry.boundingBox).applyMatrix4(matrix)
   const {min:l,max:h}=box
   if(h.y> -6.9&&l.y< -4.99){
    for(let x=l.x-.26;x<h.x+.26;x+=.11)for(let z=l.z-.26;z<h.z+.26;z+=.11)
     assert.equal(surface49(x,z,-6.9),null,o.name+' overlaps walk at '+x+','+z)
   }
   instances++
  }
 })
}
let t=0
for(const verdict of [undefined,'court','withdraw','boat','other',null]){
 const active=['court','withdraw','boat'].includes(verdict)
 for(let i=0;i<=40;i++){
  a.update(t,{verdict,rain:i/40,wind:1-i/40})
  assert.equal(root.visible,active)
  assert.equal(court.visible,verdict==='court')
  assert.equal(desk.visible,verdict==='withdraw')
  assert.equal(station.visible,court.visible||desk.visible)
  assert.equal(boat.visible,verdict==='boat')
  if(active&&i%10===0)bounds()
  if(boat.visible){
   if(!i)assert.ok(boat.position.x<17)
   if(i===40)assert.equal(boat.position.x,18)
   assert.ok(steam.instanceMatrix.version>0)
  }
  if(court.visible&&i===40)assert.notEqual(writing.position.x,0)
  t+=.18;frames++
 }
}
const allocated=new Set(),released=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 if(o.isInstancedMesh)allocated.add(o)
 allocated.add(o.geometry);allocated.add(o.material)
 if(o.material.map)allocated.add(o.material.map)
})
for(const r of allocated)r.addEventListener('dispose',()=>released.add(r))
a.dispose();a.dispose()
assert.equal(released.size,allocated.size)
assert.equal(scene.children.length,0)
const headless=makeAfter50(T);headless.update(1,{verdict:'court'});headless.dispose()
console.log('Tide House physical outcomes passed',{frames,instances,released:released.size})
