import assert from 'node:assert/strict'
import * as T from 'three'
import {makeScope60,scopeView60} from './scope60.js'

const {root,step,dispose}=makeScope60()
const host=new T.Scene()
host.add(root)
const get=name=>{
 const o=root.getObjectByName(name)
 assert.ok(o,'Missing optical element '+name)
 return o
}
assert.deepEqual(root.position.toArray(),[1300,110,-90])
const panes=[1,2,3].map(i=>get('Room '+i))
const lights=[1,2,3].map(i=>get('Occupant '+i))
const plate=get('Left exposure / Merrow'),ghost=get('Right exposure / Merrow')
const fixed=get('Cyan index'),moving=get('Amber index'),rain=get('Rivulets')
const hood=get('Machined hood')
const resources=new Map()
let meshes=0,triangles=0
function track(asset){
 if(resources.has(asset))return
 resources.set(asset,0)
 asset.addEventListener('dispose',()=>resources.set(asset,resources.get(asset)+1))
}
root.traverse(o=>{
 if(!o.isMesh)return
 track(o.geometry);track(o.material)
 if(o.isInstancedMesh)track(o)
 meshes++
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
 assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name)
})
assert.ok(meshes<130&&triangles<35000)
const camera=new T.PerspectiveCamera(45,1,.032,440)
const clampPoint=(obj,x=0,y=0)=>new T.Vector3(x,y,0).applyMatrix4(obj.matrixWorld).project(camera)
function legible(p){
 assert.ok(Math.abs(p.x)<.97&&p.y>-.32&&p.y<1&&Math.abs(p.z)<1,p.toArray().join(','))
}
const ray=new T.Raycaster()
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' != '+b)
const closed=panes[0].material
const frames=[[1440,900],[1920,1080],[1024,768],[810,1024],[390,844],[360,800]]
for(const [w,h] of frames){
 const narrow=w/h<1.06
 const v=scopeView60(narrow)
 assert.equal(v.length,7)
 assert.ok(v.every(Number.isFinite))
 camera.position.fromArray(v);camera.lookAt(...v.slice(3,6))
 camera.aspect=w/h;camera.fov=v[6]
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 for(let offset=-4;offset<=4;offset++){
  step(.3,{narrow,offset,index:2,aligned:offset!==0})
  root.updateMatrixWorld(true)
  // Neither dialling through zero nor requesting a lock away from zero
  // may reveal any clue, including in the canvas-free fallback.
  assert.ok(panes.every(p=>p.material===closed))
  assert.ok(lights.every(o=>!o.visible))
  const a=clampPoint(fixed),b=clampPoint(moving)
  legible(a);legible(b)
  near(a.y,b.y)
  assert.equal(Math.sign(b.x-a.x),Math.sign(offset)||0)
  // Moving glass has real separation but no parallax error after locking.
  for(const i of [-.5,.5])for(const j of [-.5,.5]){
   const l=clampPoint(plate,i,j),r=clampPoint(ghost,i,j)
   near(r.x-l.x,b.x-a.x);near(r.y,l.y)
   assert.ok(l.z>r.z)
  }
 }
 const displaced=ghost.material.opacity
 for(let weather=0;weather<5;weather++)for(let index=0;index<3;index++){
  step(1.2,{narrow,weather,aligned:true,offset:0,index,flash:.3})
  root.updateMatrixWorld(true)
  assert.equal(rain.visible,weather===0)
  assert.ok(ghost.material.opacity<displaced)
  assert.equal(lights.filter(o=>o.visible).length,1)
  assert.ok(lights[index].visible)
  const clear=panes[index].material,steam=panes[(index+1)%3].material
  assert.notEqual(steam,clear);assert.notEqual(clear,closed);assert.notEqual(steam,closed)
  assert.equal(panes[(index+2)%3].material,steam)
  for(const p of panes){
   for(const x of [-.5,.5])for(const y of [-.5,.5])legible(clampPoint(p,x,y))
   const center=clampPoint(p)
   ray.setFromCamera(center,camera)
   const nearest=ray.intersectObjects([p,hood,get('Green work coat')])[0]
   assert.equal(nearest.object,p)
  }
  for(const x of [-.5,.5])legible(clampPoint(get('Engraved registration rail'),x,-.5))
  legible(clampPoint(get('Green work coat')))
 }
}
const held=rain.instanceMatrix.array.slice()
step(10,{weather:0,narrow:true})
assert.notDeepEqual(rain.instanceMatrix.array,held)
assert.ok(rain.instanceMatrix.array.every(Number.isFinite))
let count=0
root.traverse(o=>{
 if(!o.isMesh)return
 count++
 assert.ok(resources.has(o.geometry))
})
assert.equal(count,meshes)
assert.ok([...resources.values()].every(n=>n===0))
dispose();dispose();step()
assert.ok([...resources.values()].every(n=>n===1))
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
console.log('Scope V60 passed',frames.length,'frames, 5 weather states, 9 offsets, 3 clues,',meshes,'meshes,',triangles,'triangles')
