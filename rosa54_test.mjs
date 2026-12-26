import * as T from 'three'
import {makeRosa54,rosaViews54} from './rosa54.js'
import assert from 'node:assert/strict'
const r=makeRosa54(),{root}=r
const get=name=>root.getObjectByName(name)
const rig=get('Standing rig'),v=new T.Vector3(),inv=new T.Matrix4()
const relative=name=>r.contact(name).applyMatrix4(inv)
const frame=(time,gesture,rest={})=>{
 r.step(time,{line:{actor:76,gesture,emotion:'warm'},dt:1,...rest})
 root.updateMatrixWorld(true)
 inv.copy(rig.matrixWorld).invert()
}
frame(1,'rest')
assert.equal(root.name,'Rosa Flint')
assert.deepEqual(root.position.toArray(),[0,0,0])
assert.equal(root.rotation.y,0)
assert.equal(rosaViews54,r.views)
assert.ok(get('Rosa / Lark crest')&&get('Rosa / silver waves')&&get('Rosa / brass whistle'))
assert.ok(r.eyes().distanceTo(new T.Vector3(0,1.523,.115))<.017)
assert.ok(r.eyes().distanceTo(r.contact('eyes'))<.0001)
const resources=new Set(),disposed=new Set()
let draws=0,triangles=0
root.traverse(o=>{
 if(!o.isMesh)return
 resources.add(o.geometry);resources.add(o.material)
 if(o.material.map)resources.add(o.material.map)
 const g=o.geometry
 assert.ok(g.index.array.every(i=>i<g.attributes.position.count),o.name)
 assert.ok(Object.values(g.attributes).every(a=>a.array.every(Number.isFinite)),o.name)
 draws++;triangles+=g.index.count/3
})
assert.ok(draws<=65&&triangles<150000)
for(const object of resources)object.addEventListener('dispose',()=>disposed.add(object))

// Mouth shapes must correspond to the correct character in a two-way call.
const lips=get('Rosa / articulation').geometry.attributes.position
const eye=get('Rosa / eye 1').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const width=()=>lips.getX(48)-lips.getX(0)
const aperture=()=>eye.getY(10*35+17)-eye.getY(17)
frame(2.68,'listen')
assert.ok(aperture()<.1)
frame(3.7,'talk',{mouth:{open:1,wide:1,round:0},speaking:true})
const smile=width(),corner=lips.getY(13*49+48)
assert.ok(gap()>11&&aperture()>6)
frame(3.7,'talk',{mouth:{open:.5,wide:0,round:1},speaking:true})
assert.ok(width()<smile-13&&gap()>5&&gap()<9)
frame(4.8,'talk',{mouth:{open:1,close:1},speaking:true,line:{actor:76,emotion:'hurt'}})
assert.ok(gap()<.01&&lips.getY(13*49+48)<corner-4)
frame(5.8,'listen',{mouth:{open:1},speaking:true,line:{actor:68}})
assert.ok(gap()<.01)
frame(5.8,'listen',{mouth:{open:1},speaking:false})
assert.ok(gap()<.01)

// Verify look direction after placing the character in a rotated world frame.
root.position.set(1499,12.27,-48.6)
root.rotation.y=-1.43
const target=new T.Vector3(1,1.5,1)
frame(7,'rest',{look:root.localToWorld(target)})
assert.ok(get('Rosa / head').rotation.y>.26)
frame(8,'rest',{look:root.localToWorld(target.set(-1,1,1))})
assert.ok(get('Rosa / head').rotation.y<-.26&&get('Rosa / head').rotation.x>.12)
frame(9,'count')
const mid=get('Tip right1').localToWorld(v.set(0,43,0)).applyMatrix4(inv)
assert.ok(mid.y>1390&&relative('rightIndex').y>1380&&mid.distanceTo(relative('rightIndex'))>23)
frame(10,'point')
assert.ok(relative('rightIndex').x< -300)
frame(11,'length')
assert.ok(relative('rightIndex').z>500&&relative('leftIndex').z>500)
const hanging=relative('whistle')
frame(12,'whistle')
assert.ok(relative('whistle').y-hanging.y>110)
assert.ok(relative('whistle').z-hanging.z>70)

const gestures=['rest','talk','listen','heart','point','whistle','count','stop','length']
let t=14,frames=0
const check=()=>{
 const wh=relative('whistle')
 if(wh.y>1194){
  const tip=get('Tip right1').localToWorld(v.set(0,43,0)).applyMatrix4(inv)
  assert.ok(tip.distanceTo(wh)<26,'Whistle separated from hand')
 }
 for(const s of [-1,1]){
  const a=get('Rosa / tape '+s).geometry.attributes.position
  const end=v.fromBufferAttribute(a,a.count-3)
  assert.ok(end.distanceTo(wh)<11&&end.distanceTo(wh)>6)
 }
 for(const tag of ['left','right','leftIndex','rightIndex']){
  const p=relative(tag)
  assert.ok(p.toArray().every(Number.isFinite))
  assert.ok(p.z<496||p.y>965,'Hand contacts the cafe counter')
 }
 for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left']){
  const scale=get(limb).scale.y
  assert.ok(Math.abs(scale-1)<.01,'Reach exceeded')
 }
 frames++
}
for(const a of gestures)for(const b of gestures){
 if(a===b)continue
 frame(++t,a);check()
 for(let i=0;i<16;i++){
  frame(t+=1/24,b,{dt:1/24,speaking:true,mouth:{open:Math.abs(Math.sin(t*9))}})
  check()
 }
}
for(const [id,view] of Object.entries(r.views)){
 frame(++t,id)
 const camera=new T.PerspectiveCamera(view[6],16/9,.01,10)
 camera.position.copy(root.localToWorld(v.fromArray(view)))
 camera.lookAt(root.localToWorld(v.fromArray(view,3)))
 camera.updateMatrixWorld()
 const marks=id==='whistle'?['whistle','right']:id==='count'?['eyes','rightIndex']:['eyes']
 for(const key of marks){
  const p=r.contact(key).project(camera)
  assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.91&&Math.abs(p.z)<1,id+' '+key)
 }
}
new T.Scene().add(root)
r.dispose();r.dispose();r.step(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('Rosa Flint passed',{draws,triangles,frames,poses:gestures.length,released:disposed.size})
