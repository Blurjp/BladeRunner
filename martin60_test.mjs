import {clerk60,makeReturns60} from './returns60.js'
import * as T from 'three'
import {makeMartin60,martinViews60} from './martin60.js'
import assert from 'node:assert/strict'
const r=makeMartin60(),{root}=r
const get=name=>root.getObjectByName(name)
const frame=(time,gesture,rest={})=>{
 r.step(time,{line:{actor:91,gesture,emotion:'warm'},dt:1,...rest})
 root.updateMatrixWorld(true)
}
frame(1,'rest')
assert.equal(root.name,'Martin Doyle')
assert.deepEqual(root.position.toArray(),[0,0,0])
assert.equal(root.rotation.y,0)
assert.equal(martinViews60,r.views)
assert.ok(r.eyes().distanceTo(new T.Vector3(0,1.53,.115))<.017)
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
assert.ok(draws<=82&&triangles<125000)
for(const object of resources)object.addEventListener('dispose',()=>disposed.add(object))

// Mouth shapes must correspond to the correct character in a conversation.
const lips=get('Martin / articulation').geometry.attributes.position
const eye=get('Martin / eye 1').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const width=()=>lips.getX(48)-lips.getX(0)
const aperture=()=>eye.getY(10*35+17)-eye.getY(17)
frame(2.18,'listen')
assert.ok(aperture()<.1)
frame(3.7,'rest',{mouth:{open:1,wide:1,round:0},speaking:true})
const smile=width(),corner=lips.getY(13*49+48)
assert.ok(gap()>11&&aperture()>6)
frame(3.7,'rest',{mouth:{open:.5,wide:0,round:1},speaking:true})
assert.ok(width()<smile-13&&gap()>5&&gap()<9)
frame(4.8,'rest',{mouth:{open:1,close:1},speaking:true,line:{actor:91,emotion:'hurt'}})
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
assert.ok(get('Martin / head').rotation.y>.26)
frame(8,'rest',{look:root.localToWorld(target.set(-1,1,1))})
assert.ok(get('Martin / head').rotation.y<-.26&&get('Martin / head').rotation.x>.12)
root.position.setScalar(0)
root.rotation.y=0
const part=name=>get('Martin / '+name)

for(const key of ['guernsey','steel rims','grey temple','saffron bib','glove clip','catch',
 'ticket print','perforations','blue return','pencil','rubber boot 1'])assert.ok(part(key),key)
assert.deepEqual(Object.keys(r.views),['portrait','medium','hands','clip'])
assert.ok(Object.values(r.views).every(a=>a.length===7&&a.every(Number.isFinite)))
const gestures=['rest','listen','mark','rub','offer','withdraw','fold']
const ticket=part('blue return'),mark=part('graphite'),pencil=part('pencil')
const stub=part('perforations'),print=part('ticket print')
assert.equal(print.material.map.image.width,512)
assert.equal(print.material.map.image.height,256)
assert.equal(stub.getObjectByName(print.name).material,print.material)
assert.ok(stub.position.x>0&&stub.position.x<64)
let t=9,frames=0
frame(t,'rest')
assert.equal(mark.visible,false)
frame(++t,'rub')
assert.equal(mark.visible,false,'Rubbing unmarked paper should leave it clean')
frame(++t,'mark')
assert.ok(pencil.visible&&part('head').rotation.x>.32)
for(let i=1;i<=36;i++){
 frame(t+=1/24,'mark',{dt:1/24})
 if(i>=12&&i<=24){
  const tip=ticket.worldToLocal(r.contact('pencil')).sub(mark.position)
  assert.ok(tip.x>=0&&tip.x<=10.75&&Math.abs(tip.z-.17)<.01)
 }
}
assert.ok(mark.visible&&mark.scale.x>.99)
frame(++t,'offer')
assert.ok(!pencil.visible&&mark.visible)
const show=r.contact('ticket')
frame(++t,'withdraw')
assert.ok(show.z>r.contact('ticket').z+.16)
frame(++t,'rub')
assert.ok(mark.visible)
frame(t+=2,'rub')
assert.equal(mark.visible,false)
frame(++t,'mark')
frame(t+=2,'mark')
assert.ok(mark.visible,'A dropped frame must not suppress the mark')
frame(++t,'fold')
const before=stub.rotation.y
for(let i=1;i<=20;i++){
 frame(t+=1/24,'fold',{dt:1/24})
 assert.ok(r.contact('left').distanceTo(r.contact('stub'))<.0001)
}
assert.ok(stub.rotation.y<before-1.5,'Folding the stub must move it about the perforation')
for(const a of gestures)for(const b of gestures){
 if(a===b)continue
 frame(++t,a)
 for(let i=0;i<18;i++){
  frame(t+=1/24,b,{dt:1/24,speaking:true,mouth:{open:Math.abs(Math.sin(9*t))}})
  assert.ok(r.contact('right').distanceTo(r.contact('grip'))<.0001)
  assert.ok(Math.abs(r.contact('stub').distanceTo(r.contact('crease'))-.032)<.0001)
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,'Reach exceeded for '+limb)
  for(const guide of ['ticket','stub','left','right','leftWrist','rightWrist','catch','pencil']){
   const p=r.contact(guide)
   assert.ok(p.toArray().every(Number.isFinite))
   assert.ok(p.y>.965&&p.z<.52&&Math.abs(p.x)<.44,'Counter clearance '+guide+' '+p.toArray())
  }
  frames++
 }
}
// Narration may drive insert animation but must never lip-sync the narrator.
const inserts=['turn','thumb','boat','letter','photographs','key','envelope']
const showInsert=(prop,time,pane=1)=>frame(time,'rest',{line:{actor:93,gesture:'rest',prop,pane},speaking:true,mouth:{open:1}})
let insertFrames=0
const amount=id=>part(id).geometry.drawRange.count
for(const prop of inserts){
 frame(++t,'rest')
 const start=++t
 for(let i=0;i<=96;i++){
  showInsert(prop,t=start+i/24)
  assert.equal(part('stock').visible,prop==='turn')
  assert.equal(part('flat key').visible,prop==='key')
  assert.equal(part('envelope').visible,prop==='envelope')
  assert.equal(part('photographs').visible,prop==='photographs')
  assert.equal(part('thumb drawing').visible,prop==='thumb')
  assert.equal(part('pencil').visible,['letter','boat','envelope'].includes(prop))
  assert.ok(gap()<.01)
  for(const guide of ['left','leftWrist','right','rightWrist']){
   const p=r.contact(guide)
   assert.ok(p.y>.965&&p.z<.52&&Math.abs(p.x)<.44,prop+' '+guide)
  }
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,prop+' reach exceeded for '+limb)
  insertFrames++
 }
 if(prop==='turn'){
  assert.ok(!part('torn square').visible)
  assert.ok(Math.abs(part('stock').rotation.x-Math.PI*4)<.001)
 }
 if(prop==='boat'||prop==='envelope'){
  const id=prop==='boat'?'boat':'address'
  assert.equal(amount(id),part(id).geometry.index.count)
 }
 if(prop==='letter'){
  assert.ok(part('fold').rotation.y< -3.12)
  for(const id of ['first sentence','reply'])assert.equal(amount(id),part(id).geometry.index.count)
 }
 if(prop==='photographs'){
  const clear=part('window 1').material
  for(let i=0;i<3;i++){
   showInsert(prop,++t,i)
   assert.equal(part('window '+i).material,clear)
   assert.notEqual(part('window '+((i+1)%3)).material,clear)
   assert.ok(part('second negative').position.x<.01)
  }
 }
}
frame(++t,'rest')
assert.ok(part('stock').visible&&part('torn square').visible)
const room=makeReturns60(),opaque=[]
root.position.set(clerk60.x,clerk60.y,clerk60.z)
root.rotation.y=clerk60.yaw
const scene=new T.Scene()
scene.add(room.root,root)
room.step(1.1,{weather:0})
scene.updateMatrixWorld(true)
room.root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)opaque.push(o)})
assert.ok(opaque.length>0)
const ray=new T.Raycaster()
const cuts={portrait:['eyes'],medium:['eyes','ticket','catch'],hands:['grip','ticket','stub'],clip:['clip','catch']}
let checks=0
for(const [id,view] of Object.entries(r.views)){
 for(const gesture of gestures){
  frame(++t,gesture)
  frame(t+=.656,gesture)
  // Evaluate the shot at desk scale with the subtitle-safe vertical offset.
  for(const aspect of [16/9,1,9/20]){
   const cam=new T.PerspectiveCamera(view[6]+Math.max(0,(1.35-aspect)*22),aspect,.032,440)
   cam.position.copy(root.localToWorld(new T.Vector3().fromArray(view)))
   cam.lookAt(root.localToWorld(new T.Vector3().fromArray(view,3)))
   cam.setViewOffset(aspect*1000,1000,0,95,aspect*1000,1000)
   cam.updateMatrixWorld()
   for(const k of cuts[id]){
    const subject=r.contact(k),p=subject.clone().project(cam)
    assert.ok(Math.abs(p.x)<.96&&Math.abs(p.y)<.96&&Math.abs(p.z)<1,id+' '+gesture+' '+k+' '+aspect+' '+p.toArray())
    if(aspect!==16/9)continue
    const dir=subject.clone().sub(cam.position)
    ray.far=dir.length()
    ray.set(cam.position,dir.normalize())
    const hit=ray.intersectObjects(opaque,false)[0]
    assert.ok(!hit,'Room obstruction at '+id+' '+k+' '+hit?.object.name)
    checks++
   }
   if(aspect!==16/9||id!=='clip')continue
   const solids=[]
   root.traverseVisible(o=>{if(o.isMesh)solids.push(o)})
   const clip=part('glove clip')
   ray.far=2
   ray.set(cam.position,r.contact('catch').sub(cam.position).normalize())
   const hit=ray.intersectObjects(solids,false)[0]
   assert.equal(hit?.object.parent,clip,gesture+' obscured clasp')
   const span=clip.localToWorld(new T.Vector3(-11,-34,10)).project(cam)
    .distanceTo(clip.localToWorld(new T.Vector3(11,-34,10)).project(cam))
   assert.ok(span>.08,'Clasp too small at desk distance')
  }
 }
}
room.dispose()
r.dispose();r.dispose();r.step(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('Martin Doyle passed',{draws,triangles,frames,poses:gestures.length,checks,insertFrames,released:disposed.size})
