import assert from 'node:assert/strict'
import * as T from 'three'
import {giftView58,giftNarrow58,makeGift58} from './gift58.js'

const {root,step,dispose}=makeGift58()
assert.equal(root.visible,false)
new T.Scene().add(root)
const find=name=>root.getObjectByName(name)
const marks=find('A handwritten six'),pencil=find('Ada / pencil')
const resources=new Set(),textures=new Set(),geometry=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,m=o.material
 resources.add(g);resources.add(m)
 if(m.map)resources.add(m.map)
 if(m.bumpMap){
  assert.equal(m.bumpMap,m.map)
  assert.ok(m.map.isDataTexture)
  textures.add(m.map)
 }
 if(geometry.has(g))return
 geometry.add(g)
 for(const key of ['position','normal','uv'])assert.ok(g.attributes[key].array.every(Number.isFinite),o.name)
 if(g.index)assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
})
assert.deepEqual(new Set([...textures].map(t=>t.name)),new Set(['Eli / wet wool','Stage oak','Waxed flower paper']))
const hashes=new Set([...textures].map(t=>t.image.data.reduce((h,v)=>Math.imul(h^v,16777619),71)))
assert.equal(hashes.size,3)
const variants={
 white:{'Ivory perianth':5,'Closed petals':1,'Cut stem':5,'Upright stem':1},
 red:{'Crimson frill':1,'Pearl head':1,'Brass pin':1},
 bare:{'Waxed sheet':1,'A handwritten six':1,'Pencil shaft':4}
}
const show=(gift,t,narrow=false)=>{
 step(t,{active:true,gift,narrow})
 root.updateMatrixWorld(true)
 assert.ok(root.visible)
}
const point=new T.Vector3(),ray=new T.Raycaster()
for(const aspect of [16/9,1.12,390/844,9/16]){
 const narrow=aspect<1.12,v=narrow?giftNarrow58:giftView58
 const camera=new T.PerspectiveCamera(v[6],aspect,.032,440)
 camera.position.fromArray(v);camera.lookAt(point.fromArray(v,3));camera.updateMatrixWorld()
 for(const gift of Object.keys(variants)){
  show(gift,0,narrow);show(gift,2,narrow)
  const objects=[]
  root.traverseVisible(o=>{if(o.isMesh)objects.push(o)})
  for(const [kind,details] of Object.entries(variants))for(const [name,n] of Object.entries(details)){
   const parts=objects.filter(o=>o.name===name)
   assert.equal(parts.length,kind===gift?n:0,name)
   if(['Pencil shaft','Cut stem','Upright stem'].includes(name))continue
   for(const part of parts){
    const verts=part.geometry.attributes.position
    for(let i=0;i<verts.count;i++){
     point.fromBufferAttribute(verts,i).applyMatrix4(part.matrixWorld).project(camera)
     assert.ok(Math.abs(point.x)<.98&&point.y>-.2&&point.y<.99&&Math.abs(point.z)<1,'cropped '+name)
    }
   }
  }
  // The coat, foliage and pencil cannot hide the key detail of each shot.
  const [name,local]={
   white:['Closed petals',[0,0,0]],
   red:['Pearl head',[0,0,0]],
   bare:['A handwritten six',marks.geometry.parameters.path.getPointAt(.1).toArray()]
  }[gift]
  point.fromArray(local).applyMatrix4(find(name).matrixWorld)
  ray.set(camera.position,point.sub(camera.position).normalize())
  assert.equal(ray.intersectObjects(objects,false)[0]?.object.name,name)
 }
}
// The real tip follows each new ring of the pencil line. Resizing during
// writing preserves progress. Closing the insert cues a fresh performance.
step(3,{active:false})
assert.equal(root.visible,false)
let previous=-1
for(let i=0;i<=20;i++){
 show('bare',10+1.72*i/20,i>10)
 const g=marks.geometry,n=g.drawRange.count
 assert.ok(n>previous&&n<=g.index.count)
 previous=n
 const center=new T.Vector3(),ring=n/42
 for(let j=0;j<7;j++)center.add(point.fromBufferAttribute(g.attributes.position,ring*8+j))
 assert.ok(center.divideScalar(7).distanceTo(pencil.position)<.018)
}
assert.equal(previous,marks.geometry.index.count)
show('bare',123)
assert.equal(marks.geometry.drawRange.count,previous)
show('white',124);show('bare',125)
assert.equal(marks.geometry.drawRange.count,0)
step(126,{active:true,gift:'unknown'})
assert.equal(root.visible,false)
const released=new Map()
for(const o of resources)o.addEventListener('dispose',()=>released.set(o,(released.get(o)||0)+1))
dispose();dispose();step(128,{active:true,gift:'red'})
assert.ok(!root.visible&&!root.parent)
for(const o of resources)assert.equal(released.get(o),1)
console.log('Stage inserts passed: three gifts, four lenses/layouts, six traced under pencil, textures and disposal.')
