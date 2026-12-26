import * as T from 'three'
import {makeFinn59,finnViews59} from './finn59.js'
import assert from 'node:assert/strict'
const r=makeFinn59(),{root}=r
const get=name=>root.getObjectByName(name)
const frame=(time,gesture,rest={})=>{
 r.step(time,{line:{actor:89,gesture,emotion:'warm'},dt:1,...rest})
 root.updateMatrixWorld(true)
}
frame(1,'rest')
assert.equal(root.name,'Finn Doyle')
assert.deepEqual(root.position.toArray(),[0,0,0])
assert.equal(root.rotation.y,0)
assert.equal(finnViews59,r.views)
assert.ok(r.eyes().distanceTo(new T.Vector3(0,1.637,.124))<.017)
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
const lips=get('Finn / articulation').geometry.attributes.position
const eye=get('Finn / eye 1').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const width=()=>lips.getX(48)-lips.getX(0)
const aperture=()=>eye.getY(10*35+17)-eye.getY(17)
frame(2.51,'listen')
assert.ok(aperture()<.1)
frame(3.7,'rest',{mouth:{open:1,wide:1,round:0},speaking:true})
const smile=width(),corner=lips.getY(13*49+48)
assert.ok(gap()>11&&aperture()>6)
frame(3.7,'rest',{mouth:{open:.5,wide:0,round:1},speaking:true})
assert.ok(width()<smile-13&&gap()>5&&gap()<9)
frame(4.8,'rest',{mouth:{open:1,close:1},speaking:true,line:{actor:89,emotion:'hurt'}})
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
assert.ok(get('Finn / head').rotation.y>.26)
frame(8,'rest',{look:root.localToWorld(target.set(-1,1,1))})
assert.ok(get('Finn / head').rotation.y<-.26&&get('Finn / head').rotation.x>.12)
root.position.setScalar(0)
root.rotation.y=0
const part=name=>get('Finn / '+name)

for(const key of ['curls','side whiskers','weather lines','oilskin','M. / WINDOW SERVICE',
 'woven label','wool scarf','zip pull','pencil torch','thumb ring','chalk','nick','rubber boot 1'])
 assert.ok(part(key),key)
assert.deepEqual(Object.keys(r.views),['portrait','medium','hands'])
assert.ok(Object.values(r.views).every(a=>a.length===7&&a.every(Number.isFinite)))
const gestures=['rest','listen','mark','rub','offer','withdraw']
let frames=0,t=9
const mark=part('chalk trace')
const ring=part('thumb ring')
const rim=ring.children.find(o=>o.isMesh).geometry.attributes.position
assert.ok(rim.getY(7*81+34)-rim.getY(7*81+40)>5.4,'The V in the rim must be a physical notch')
frame(t,'rest')
assert.equal(mark.visible,false)
frame(++t,'mark')
assert.ok(part('head').rotation.x>.32&&part('chalk').visible)
for(let i=1;i<=36;i++){
 frame(t+=1/24,'mark',{dt:1/24})
 if(i>=12&&i<=26){
  const chalk=ring.worldToLocal(r.contact('chalk'))
  assert.ok(Math.abs(chalk.x)<5.4&&Math.abs(chalk.y)<1&&Math.abs(chalk.z-18.76)<.01)
 }
}
assert.ok(mark.visible&&mark.scale.x>.99)
frame(++t,'offer')
assert.ok(mark.visible&&!part('chalk').visible)
const show=r.contact('ring')
frame(++t,'withdraw')
assert.ok(show.z>r.contact('ring').z+.16)
frame(++t,'rub')
assert.ok(mark.visible)
for(let i=1;i<=36;i++){
 frame(t+=1/24,'rub',{dt:1/24})
 if(i>=12&&i<=26){
  const finger=ring.worldToLocal(r.contact('finger'))
  assert.ok(Math.abs(finger.x+4)<7.2&&Math.abs(finger.z-25.81)<.01)
 }
}
assert.equal(mark.visible,false)
frame(++t,'offer')
assert.equal(mark.visible,false)
frame(++t,'mark')
frame(t+=2,'mark')
assert.ok(mark.visible,'A dropped frame must not suppress the mark')
frame(++t,'rub')
frame(t+=2,'rub')
assert.equal(mark.visible,false)
for(const a of gestures)for(const b of gestures){
 if(a===b)continue
 frame(++t,a)
 for(let i=0;i<18;i++){
  frame(t+=1/24,b,{dt:1/24,speaking:true,mouth:{open:Math.abs(Math.sin(9*t))}})
  assert.ok(Math.abs(r.contact('nick').distanceTo(r.contact('ring'))-.01565)<.0001)
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,'Reach exceeded for '+limb)
  for(const guide of ['nick','leftWrist','rightWrist','finger','ring']){
   const p=r.contact(guide)
   assert.ok(p.toArray().every(Number.isFinite))
   assert.ok(p.y>.94&&p.z<.51&&Math.abs(p.x)<.44,'Worker clearance '+guide)
  }
  frames++
 }
}
// Frame the actual notch on the thumb at yard scale. Rays must reach
// the brass instead of passing through the other fingers or a sleeve.
root.position.set(1521.53,12.27,-64.95)
for(const [id,view] of Object.entries(r.views)){
 const cam=new T.PerspectiveCamera(view[6],16/9,.01,10)
 cam.position.fromArray(view).add(root.position)
 cam.lookAt(new T.Vector3().fromArray(view,3).add(root.position))
 cam.updateMatrixWorld()
 const keys=id==='portrait'?['eyes']:id==='medium'?['eyes','ring','finger']:['ring','nick','finger']
 for(const gesture of gestures){
  frame(++t,gesture)
  for(const k of keys){
   const p=r.contact(k).project(cam)
   assert.ok(Math.abs(p.x)<.94&&Math.abs(p.y)<.94&&Math.abs(p.z)<1,id+' '+gesture+' '+k+' '+p.toArray())
  }
 }
 if(id!=='hands')continue
 const ray=new T.Raycaster()
 const solid=[]
 root.traverseVisible(o=>{if(o.isMesh)solid.push(o)})
 for(let i=0;i<32;i++){
  frame(t+=.117,'offer')
  const target=ring.localToWorld(new T.Vector3(0,-4.32,15.61))
  ray.set(cam.position,target.clone().sub(cam.position).normalize())
  const hit=ray.intersectObjects(solid,false)[0]
  assert.equal(hit?.object.parent?.name,ring.name)
  const width=ring.localToWorld(new T.Vector3(-15,0,0)).project(cam)
   .distanceTo(ring.localToWorld(new T.Vector3(15,0,0)).project(cam))
  assert.ok(width>.147,'Ring too small in close-up')
 }
}
new T.Scene().add(root)
r.dispose();r.dispose();r.step(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('Finn Doyle passed',{draws,triangles,frames,poses:gestures.length,released:disposed.size})
