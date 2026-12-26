// Test the scene graph in metres, including fingers during gesture blends.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeJune49} from './june49.js'
const scene=new T.Scene(),june=makeJune49(T)
const {root,eyes,eyePoint,update,dispose}=june
scene.add(root)
function get(name){
 const item=root.getObjectByName(name)
 assert(item,name);return item
}
const bounds=a=>new T.Box3().setFromObject(a,true)
const resources=new Set(),released=new Set()
let triangles=0,draws=0
root.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry
 assert(g.isBufferGeometry&&g.index&&!o.isSprite)
 assert(!g.isPlaneGeometry)
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 triangles+=g.index.count/3;draws++
 resources.add(g);resources.add(o.material)
 if(o.material.map)resources.add(o.material.map)
})
for(const r of resources)r.addEventListener('dispose',()=>released.add(r))
assert(triangles<140000&&draws<50)
update(0,{gaze:'front'})
const a=bounds(root)
assert(a.min.y>=0&&a.min.y<.006&&a.max.y>1.64&&a.max.y<1.72)
assert(a.min.x>-.35&&a.max.x<.35)
assert(eyes().distanceTo(new T.Vector3(0,1.505,.134))<.006)
const right=get('June / hand -1'),left=get('June / hand 1')
const iris=get('June / eye 1').geometry
const aperture=()=>iris.attributes.position.getY(10*35+17)-iris.attributes.position.getY(17)
const lips=get('June / articulation').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const brow=get('Brow 1')
assert(aperture()>7&&gap()<.02)
update(1.91,{emotion:'guarded'})
assert(aperture()<.2)
const low=brow.position.y
update(3,{emotion:'curious',speaking:true,mouth:{open:1,round:.9}})
assert(aperture()>8&&gap()>12&&brow.position.y>low+2)
const round=lips.getX(48)
update(3.1,{speaking:true,mouth:{open:.94,close:1,wide:.82,round:0}})
assert(gap()<.1&&lips.getX(48)>round+4)
update(3.2,{speaking:true,mouth:.5})
assert(gap()>5&&gap()<7)
update(3.3,{speaking:false,mouth:.95})
assert(gap()<.03)
const temp=new T.Vector3()
let touch=10,frames=0
for(const [index,gesture] of ['rest','wipe','point','hold','offer','count','hush','rest'].entries()){
 const emotion=['neutral','work','dry','tired','warm','guarded','alert','relief'][index]
 for(let k=0;k<24;k++){
  const t=4+index+k/24
  update(t,{emotion,gesture,speaking:index>1,gaze:k>14?'plate':'front'})
  scene.updateMatrixWorld(true);frames++
  for(const s of [1,-1]){
   const hand=get('June / hand '+s),arm=get('Cook forearm '+s)
   for(const part of [hand,arm])part.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
     temp.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
     if(temp.z>=.27)touch=Math.min(touch,temp.y)
    }
   })
   assert(touch>=.899,gesture+' crossed the tabletop at '+touch)
  }
  if(k===23){
   if(gesture==='hush')assert(bounds(right).max.y>1.24)
   if(gesture==='offer')assert(bounds(left).max.z>.51)
   if(gesture==='point')assert(right.children[2].rotation.x>1)
   if(gesture==='count')assert(left.children[1].rotation.x<.1)
  }
 }
}
assert(touch<.913)
root.position.set(7,.14,-4);root.rotation.y=.87
for(const s of [-1,1]){
 const target=root.localToWorld(new T.Vector3(s,1.44,.35))
 update(17+s,{emotion:'warm',gaze:target})
 assert(s*get('June / head').rotation.y>.35)
 assert.equal(eyes(temp),temp)
 assert(temp.distanceTo(eyePoint.getWorldPosition(new T.Vector3()))<1e-8)
}
dispose();dispose()
assert.equal(scene.children.length,0)
assert.equal(resources.size,released.size)
console.log('June Bell checked',{triangles,draws,frames,minimumHandY:touch,disposed:released.size})
