import * as T from 'three'
import {makeSylvie58,sylvieViews58} from './sylvie58.js'
import assert from 'node:assert/strict'
const r=makeSylvie58(),{root}=r
const get=name=>root.getObjectByName(name)
const frame=(time,gesture,rest={})=>{
 r.step(time,{line:{actor:88,gesture,emotion:'warm'},dt:1,...rest})
 root.updateMatrixWorld(true)
}
frame(1,'rest')
assert.equal(root.name,'Sylvie Nash')
assert.deepEqual(root.position.toArray(),[0,0,0])
assert.equal(root.rotation.y,0)
assert.equal(sylvieViews58,r.views)
assert.ok(r.eyes().distanceTo(new T.Vector3(0,1.537,.115))<.017)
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
assert.ok(draws<=72&&triangles<125000)
for(const object of resources)object.addEventListener('dispose',()=>disposed.add(object))

// Mouth shapes must correspond to the correct character in a conversation.
const lips=get('Sylvie / articulation').geometry.attributes.position
const eye=get('Sylvie / eye 1').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const width=()=>lips.getX(48)-lips.getX(0)
const aperture=()=>eye.getY(10*35+17)-eye.getY(17)
frame(2.87,'listen')
assert.ok(aperture()<.1)
frame(3.7,'rest',{mouth:{open:1,wide:1,round:0},speaking:true})
const smile=width(),corner=lips.getY(13*49+48)
assert.ok(gap()>11&&aperture()>6)
frame(3.7,'rest',{mouth:{open:.5,wide:0,round:1},speaking:true})
assert.ok(width()<smile-13&&gap()>5&&gap()<9)
frame(4.8,'rest',{mouth:{open:1,close:1},speaking:true,line:{actor:88,emotion:'hurt'}})
assert.ok(gap()<.01&&lips.getY(13*49+48)<corner-4)
frame(5.8,'listen',{mouth:{open:1},speaking:true,line:{actor:78}})
assert.ok(gap()<.01)
frame(5.8,'listen',{mouth:{open:1},speaking:false})
assert.ok(gap()<.01)

// Verify look direction after placing the character in a rotated world frame.
root.position.set(1499,12.27,-48.6)
root.rotation.y=-1.43
const target=new T.Vector3(1,1.5,1)
frame(7,'rest',{look:root.localToWorld(target)})
assert.ok(get('Sylvie / head').rotation.y>.26)
frame(8,'rest',{look:root.localToWorld(target.set(-1,1,1))})
assert.ok(get('Sylvie / head').rotation.y<-.26&&get('Sylvie / head').rotation.x>.12)
root.position.setScalar(0)
root.rotation.y=0
const part=name=>get('Sylvie / '+name)

for(const key of ['swept twists','pinned knot','copper readers','wet amber apron','Ruth’s flower',
 'binding','white petals','cutters','spool'])assert.ok(part(key),key)
assert.deepEqual(Object.keys(r.views),['portrait','medium','hands'])
assert.ok(Object.values(r.views).every(a=>a.length===7&&a.every(Number.isFinite)))
frame(9,'rest')
const rest=r.contact('flower')
frame(9,'offer')
assert.ok(r.contact('flower').z>rest.z+.10)
frame(9,'withdraw')
assert.ok(r.contact('flower').z<rest.z-.05)
assert.equal(part('cutters').visible,false)
frame(9,'bind')
assert.ok(part('head').rotation.x>.32)
const tail=part('copper tail')
function ring(index){
 const p=new T.Vector3(),v=new T.Vector3()
 for(let j=0;j<7;j++)p.add(v.fromBufferAttribute(tail.geometry.attributes.position,index*8+j))
 return tail.localToWorld(p.multiplyScalar(1/7))
}
let minGap=Infinity,maxGap=0
for(let i=0;i<72;i++){
 frame(i*.057,'bind')
 assert.ok(r.contact('right').distanceTo(ring(24))<1e-5,'Wire left the fingertips')
 frame(i*.057,'trim')
 assert.ok(part('cutters').visible)
 const gap=part('blade 1').rotation.z
 assert.equal(gap,-part('blade -1').rotation.z)
 minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap)
 assert.ok(part('cutters').worldToLocal(ring(24)).distanceTo(new T.Vector3(27,0,0))<1e-3,'Wire missed the cutters')
}
assert.ok(minGap<.025&&maxGap>.33)
const gestures=['rest','listen','bind','trim','offer','withdraw']
let t=14,frames=0
for(const a of gestures)for(const b of gestures){
 if(a===b)continue
 frame(++t,a)
 for(let i=0;i<18;i++){
  frame(t+=1/24,b,{dt:1/24,speaking:true,mouth:{open:Math.abs(Math.sin(9*t))}})
  assert.ok(r.contact('left').distanceTo(r.contact('flower'))<1e-6,'Stem left the grip')
  assert.ok(Math.abs(r.contact('bloom').distanceTo(r.contact('flower'))-Math.hypot(.017,.154,.032))<1e-6)
  assert.ok(r.contact('tie').distanceTo(ring(0))<1e-5,'Wire left the knot')
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,'Reach exceeded for '+limb)
  for(const guide of ['left','leftWrist','right','rightWrist','tie','bloom']){
   const p=r.contact(guide)
   assert.ok(p.toArray().every(Number.isFinite))
   assert.ok(p.z<=.35||p.y>.94,'Hit the worktop')
  }
  frames++
 }
}
// Verify framing against the actual world placement in the flower shop.
root.position.set(1538.94,12.27,-44.94)
for(const [id,view] of Object.entries(r.views)){
 const cam=new T.PerspectiveCamera(view[6],16/9,.01,10)
 cam.position.fromArray(view).add(root.position)
 cam.lookAt(new T.Vector3().fromArray(view,3).add(root.position))
 cam.updateMatrixWorld()
 const keys=id==='portrait'?['eyes']:id==='medium'?['eyes','left','right','bloom']:['left','right','tie','bloom']
 for(const gesture of gestures){
  frame(++t,gesture)
  for(const k of keys){
   const p=r.contact(k).project(cam)
   assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.91&&Math.abs(p.z)<1,id+' '+gesture+' '+k+' '+p.toArray())
  }
 }
}
// Three narrated inserts. No dialogue mouth movement for actor 85.
// The bloom follows the ear, the bead follows a moving forearm and
// the two-inch offcut drops after, and only after, the blades close.
const silent=['snap','drip','shorten']
for(const gesture of silent){
 frame(++t,'bind')
 let beadStart=null,stemHeight=0
 for(let i=0;i<72;i++){
  frame(t+=1/24,'rest',{line:{actor:85,gesture},speaking:true,mouth:1,dt:1/24})
  assert.ok(gap()<.01)
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,gesture+' '+limb+' reach')
  if(gesture==='snap'&&i>22){
   assert.ok(Math.abs(part('offcut').rotation.z)>1.26)
   const bloom=part('head').worldToLocal(r.contact('bloom'))
   assert.ok(bloom.distanceTo(new T.Vector3(141,-24,64))<2)
   assert.ok(r.contact('right').distanceTo(r.contact('end'))<.013)
  }
  if(gesture==='drip'){
   if(i===15)beadStart=r.contact('bead')
   if(i===48){
    assert.ok(part('dew').visible)
    assert.ok(r.contact('bead').y<beadStart.y-.05)
    assert.ok(r.contact('bead').distanceTo(beadStart)>.12)
   }
   if(i>61)assert.equal(part('dew').visible,false)
  }
  if(gesture==='shorten'){
   if(i===18){
    assert.ok(part('offcut').visible)
    assert.ok(part('cutters').visible)
    assert.ok(part('cutters').worldToLocal(r.contact('offcut')).distanceTo(new T.Vector3(27,0,0))<1)
    stemHeight=r.contact('offcut').y
   }
   if(i===27)assert.ok(r.contact('offcut').y<stemHeight-.08)
   if(i>30)assert.equal(part('offcut').visible,false)
  }
  frames++
 }
}
frame(++t,'listen')
assert.equal(part('offcut').visible,false)
frame(++t,'rest',{line:null})
assert.equal(part('offcut').visible,true)
new T.Scene().add(root)
r.dispose();r.dispose();r.step(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('Sylvie Nash passed',{draws,triangles,frames,poses:gestures.length+silent.length,released:disposed.size})
