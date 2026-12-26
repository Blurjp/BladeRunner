// Eddie Bell. Native three, no renderer or document.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeEddie52} from './eddie52.js'
const scene=new T.Scene(),V=T.Vector3
const {root,update,contact,eyes,dispose}=makeEddie52(T)
scene.add(root)
const get=name=>{const obj=root.getObjectByName(name);assert(obj,name);return obj}
const close=(x,y,eps=1e-6)=>assert(Math.abs(x-y)<eps,x+' vs '+y)
const tracked=new Set(),released=[]
let draws=0,tris=0,frames=0
scene.updateMatrixWorld(true)
root.traverse(o=>{
 if(!o.isMesh)return
 const {geometry:g,material:m}=o
 assert(g.isBufferGeometry&&!g.isPlaneGeometry)
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),o.name)
 draws++;tris+=g.index.count/3
 tracked.add(g);tracked.add(m);if(m.map)tracked.add(m.map)
})
assert(draws<85&&tris<165000)
for(const o of tracked)o.addEventListener('dispose',()=>released.push(o))
const body=new T.Box3().setFromObject(root,true)
close(body.min.y,0)
assert(body.max.y>1.75&&body.max.y<1.82)
assert(eyes().distanceTo(new V(0,1.631,.135))<.017)
const e=get('Eddie / eye 1').geometry.attributes.position
const lips=get('Eddie / articulation').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const opening=()=>e.getY(10*35+17)-e.getY(17)
const stubble=get('Eddie / stubble').geometry.attributes.position
update(.65,{emotion:'guarded'})
const brow=get('Brow -1'),low=brow.position.y
const closed=stubble.array.slice()
assert(gap()<.1&&opening()>5)
update(2.41)
assert(opening()<.1)
update(3.6,{speaking:true,mouth:1,emotion:'curious'})
assert(gap()>12&&brow.position.y>low+2.8)
assert(stubble.array.some((v,i)=>v<closed[i]-5))
update(4.4,{speaking:true,mouth:{open:.99,close:1},emotion:'warm'})
assert(gap()<.11)
const boots=['Work boot -1','Work boot 1'].map(n=>get(n).matrixWorld.clone())
const moves=['rest','talk','listen','offer','jack','point','desk','hush','ring','rest']
let t=6
for(const gesture of moves){
 for(let j=0;j<52;j++,t+=1/30){
  update(t,{gesture,gaze:'front',speaking:gesture==='talk',mouth:.57})
  scene.updateMatrixWorld(true)
  for(const [i,side] of ['right','left'].entries()){
   const sleeve=get('Sleeve '+side),cuff=get('Forearm '+side),hand=get('Hand '+side)
   const a=sleeve.localToWorld(new V(0,306,0))
   const b=cuff.localToWorld(new V(0,273,0))
   close(a.distanceTo(cuff.getWorldPosition(new V())),0)
   close(b.distanceTo(hand.getWorldPosition(new V())),0)
   assert(boots[i].equals(get('Work boot '+(i?1:-1)).matrixWorld))
  }
  for(const p of ['eyes','ring','mic','key','keyTip','leftIndex','rightIndex','left','right','jack','plug','ear']){
   const out=new V()
   assert.equal(contact(p,out),out);assert(out.toArray().every(Number.isFinite))
  }
  assert(!(get('Visitor key').visible&&get('Line plug').visible))
  assert.equal(get('Flexible patch lead').visible,get('Line plug').visible)
  frames++
 }
 assert.equal(get('Visitor key').visible,gesture==='offer')
 assert.equal(get('Line plug').visible,gesture==='jack')
 if(gesture==='offer')assert(contact('key').distanceTo(new V(-.15,1.32,.58))<.073)
 if(gesture==='listen')assert(contact('leftIndex').distanceTo(contact('ear'))<.026)
 if(gesture==='ring')assert(contact('leftIndex').distanceTo(contact('ring'))<.009)
 if(gesture==='point')assert(contact('leftIndex').z>.649)
 if(gesture==='jack'){
  assert(contact('jack').distanceTo(new V(-.23,1.125,.515))<.001)
  assert(get('Flexible patch lead').geometry.attributes.position.array.every(Number.isFinite))
 }
}
root.position.set(3.9,12,-.67);root.rotation.y=-1.133
for(const s of [-1,1]){
 const point=root.localToWorld(new V(s,1.59,.64))
 update(t+3+s,{gaze:point})
 assert(s*get('Eddie / head').rotation.y>.4)
}
dispose();dispose();update(80)
assert(!scene.children.length)
assert.equal(tracked.size,released.length)
assert.equal(tracked.size,new Set(released).size)
console.log('Bell checked',{draws,tris,frames,disposed:tracked.size})
