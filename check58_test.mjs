import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCheck58,checkView58,checkNarrow58} from './check58.js'

const insert=makeCheck58(),{root}=insert
const get=n=>root.getObjectByName(n)
const mesh=get('Milled brass'),front=get('Crown coat check'),back=get('Stamped back')
const paper=get('Carbon impression'),lamp=get('Inspection lamp'),tally=get('Triangular tally')
assert.deepEqual(root.position.toArray(),[1567.48,-60,-44])
assert.equal(root.visible,false)
assert.equal(mesh.geometry.type,'ExtrudeGeometry')
new T.Scene().add(root)
const resources=new Set(),textures=new Set(),material=new Set()
function count(){
 root.traverse(o=>{
  if(!o.isMesh)return
  resources.add(o.geometry);resources.add(o.material);material.add(o.material)
  if(o.material.map)textures.add(o.material.map)
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
}
const frame=(face,angle,narrow=false,weather=0)=>{
 insert.step(1.3,{active:true,face,angle,narrow,weather})
 root.updateMatrixWorld(true)
 assert.ok(root.visible)
}
const maps={}
for(const face of ['front','reverse','trace'])for(const angle of [0,1,2]){
 frame(face,angle)
 const show=face==='trace'&&angle===0
 assert.equal(front.visible,face==='front')
 assert.equal(back.visible,!front.visible)
 assert.equal(tally.visible,show)
 const map=paper.material.map
 const kind=face==='front'?'delivery':face==='reverse'?'mirror':show?'rake':'blind'
 assert.ok(map.isDataTexture&&map===paper.material.bumpMap)
 assert.equal(map.name,'Coat check / '+kind)
 assert.equal(back.material.map.name,'Coat check / '+(face==='trace'?'notch':'back'))
 if(maps[kind])assert.equal(maps[kind],map)
 maps[kind]=map
 if(face==='trace')assert.equal(Math.sign(lamp.position.x+.32),angle-1)
 count()
}
const hashes=new Set(Object.values(maps).map(p=>p.image.data.reduce((n,v)=>Math.imul(n^v,16777619),71)))
assert.equal(hashes.size,4)
const ray=new T.Raycaster()
for(const [aspect,narrow] of [[16/9,false],[4/3,false],[390/844,true],[9/16,true]]){
 const v=narrow?checkNarrow58:checkView58
 const camera=new T.PerspectiveCamera(v[6],aspect,.032,440)
 camera.position.fromArray(v);camera.lookAt(new T.Vector3().fromArray(v,3));camera.updateMatrixWorld()
 for(const face of ['front','reverse','trace']){
  frame(face,0,narrow)
  const cap=front.visible?front:back
  const point=new T.Vector3()
  for(const o of [paper,cap]){
   const attr=o.geometry.attributes.position
   for(let i=0;i<attr.count;i++){
    point.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld).project(camera)
    assert.ok(Math.abs(point.x)<.98&&point.y>-.2&&point.y<.99&&Math.abs(point.z)<1,'crop '+o.name)
   }
  }
  // The cut and eyelet must go through the brass itself, even on the back.
  const local=(u,v)=>new T.Vector3(u,v,0).applyMatrix4(mesh.parent.matrixWorld)
  for(const [u,v,solid] of [[-.498,0,false],[0,.451,false],[0,0,true],[-.39,0,true]]){
   const start=local(u,v);start.z+=1
   ray.set(start,new T.Vector3(0,0,-1))
   for(const o of [mesh,cap])assert.equal(!!ray.intersectObject(o).length,solid,o.name)
  }
  const objects=[]
  root.traverseVisible(o=>{if(o.isMesh)objects.push(o)})
  for(const v of [.37,.2,0,-.21]){
   const center=paper.localToWorld(new T.Vector3(0,v,0))
   ray.set(camera.position,center.sub(camera.position).normalize())
   assert.equal(ray.intersectObjects(objects,false)[0]?.object.name,paper.name,'blocked inscription')
  }
 }
}
const n=resources.size,m=material.size
for(let i=0;i<45;i++){
 frame('trace',i%3,i%2===0,i%5)
 count()
}
assert.equal(resources.size,n)
assert.equal(material.size,m)
const released=new Set()
for(const o of textures)resources.add(o)
for(const o of resources)o.addEventListener('dispose',()=>released.add(o))
insert.step(2,{active:false})
assert.ok(!root.visible)
insert.dispose();insert.dispose();insert.step(3,{active:true})
assert.ok(!root.parent&&!root.visible&&released.size===resources.size)

// Record the actual canvas lettering and reflection without requiring GL.
const previous=globalThis.document
try{
 let canvases=0
 globalThis.document={createElement(){
  canvases++
  const strokes=[],mirror=[]
  let reversed=false
  const ctx=new Proxy({
   createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
   save:()=>mirror.push(reversed),restore:()=>{reversed=mirror.pop()},
   scale:x=>{if(x<0)reversed=!reversed},
   fillText:s=>strokes.push((reversed?'mirror ':'')+s)
  },{get:(o,k)=>o[k]??(()=>{})})
  return {getContext:()=>ctx,strokes}
 }}
 const live=makeCheck58()
 const read=(name,face,angle)=>{
  live.step(1,{active:true,face,angle})
  const map=live.root.getObjectByName(name).material.map
  assert.ok(map.isCanvasTexture)
  return [...new Set(map.image.strokes)]
 }
 assert.deepEqual(read(front.name,'front',1),['CROWN','14','COAT CHECK'])
 assert.deepEqual(read(paper.name,'front',0),['MORNING DELIVERY','14','RETURN TO','B. MERCER'])
 assert.deepEqual(read(back.name,'reverse',2),['mirror S. NASH'])
 assert.deepEqual(read(paper.name,'reverse',1),['mirror S. NASH'])
 for(const angle of [1,2,0,1,0,2,'0',null]){
  assert.deepEqual(read(paper.name,'trace',angle),angle===0?['S. NASH','HELD FOR B. MERCER','14 MAY','06.10']:[])
 }
 assert.equal(canvases,8)
 live.dispose()
 console.log('Brass check passed',{lenses:4,canvases,released:released.size})
}finally{
 if(previous===undefined)delete globalThis.document
 else globalThis.document=previous
}
