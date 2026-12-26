import * as T from 'three'
import {makeAda57,adaViews57} from './ada57.js'
import assert from 'node:assert/strict'
const r=makeAda57(),{root}=r
const get=name=>root.getObjectByName(name)
const frame=(time,gesture,rest={})=>{
 r.step(time,{line:{actor:84,gesture,emotion:'warm'},dt:1,...rest})
 root.updateMatrixWorld(true)
}
frame(1,'rest')
assert.equal(root.name,'Ada Mercer')
assert.deepEqual(root.position.toArray(),[0,0,0])
assert.equal(root.rotation.y,0)
assert.equal(adaViews57,r.views)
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
assert.ok(draws<=72&&triangles<125000)
for(const object of resources)object.addEventListener('dispose',()=>disposed.add(object))

// Mouth shapes must correspond to the correct character in a conversation.
const lips=get('Ada / articulation').geometry.attributes.position
const eye=get('Ada / eye 1').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const width=()=>lips.getX(48)-lips.getX(0)
const aperture=()=>eye.getY(10*35+17)-eye.getY(17)
frame(2.43,'listen')
assert.ok(aperture()<.1)
frame(3.7,'rest',{mouth:{open:1,wide:1,round:0},speaking:true})
const smile=width(),corner=lips.getY(13*49+48)
assert.ok(gap()>11&&aperture()>6)
frame(3.7,'rest',{mouth:{open:.5,wide:0,round:1},speaking:true})
assert.ok(width()<smile-13&&gap()>5&&gap()<9)
frame(4.8,'rest',{mouth:{open:1,close:1},speaking:true,line:{actor:84,emotion:'hurt'}})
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
assert.ok(get('Ada / head').rotation.y>.26)
frame(8,'rest',{look:root.localToWorld(target.set(-1,1,1))})
assert.ok(get('Ada / head').rotation.y<-.26&&get('Ada / head').rotation.x>.12)
root.position.setScalar(0)
root.rotation.y=0
const part=name=>get('Ada / '+name)

for(const key of ['auburn buzz','stippled hairline','silver fish','zip pull','scenic brush',
 'loose scale','silver cutouts','wet silver'])assert.ok(part(key),key)
assert.deepEqual(Object.keys(r.views),['portrait','medium','scales'])
assert.ok(Object.values(r.views).every(a=>a.length===7&&a.every(Number.isFinite)))
frame(9,'rest')
const rest=r.contact('scales')
frame(9,'offer')
assert.ok(r.contact('scales').z>rest.z+.07)
frame(9,'listen')
const raised=r.contact('brush')
frame(9,'paint')
assert.ok(raised.y>r.contact('brush').y+.083)
assert.ok(part('head').rotation.x>.32)
const stroke=part('wet silver').geometry.attributes.position
for(let i=0;i<48;i++){
 frame(i*.073,'paint')
 const local=part('silver cutouts').worldToLocal(r.contact('brush'))
 assert.ok(local.x>-63&&local.x< -23&&local.z>27&&local.z<49&&Math.abs(local.y)<8,'Brush off the foil')
}
const full=stroke.getX(24)-stroke.getX(0)
assert.ok(full>34)
frame(9,'rest')
const flat=part('loose scale').quaternion.clone()
frame((Math.PI*8.5)/2.41,'fold')
assert.ok(flat.angleTo(part('loose scale').quaternion)>1.3)
assert.equal(stroke.getX(24)-stroke.getX(0),full)
const edge=()=>part('perforation').getWorldPosition(new T.Vector3())
assert.ok(edge().distanceTo(r.contact('scale'))<.0001)
const tip=r.contact('scale')
frame(10,'tear',{dt:1/24})
assert.ok(edge().distanceTo(r.contact('scale'))<.0001)
for(let i=1;i<21;i++)frame(10+i/24,'tear',{dt:1/24})
assert.ok(tip.distanceTo(r.contact('scale'))>.09&&edge().distanceTo(r.contact('scale'))>.13)
frame(12,'offer')
assert.ok(r.contact('scale').z>r.contact('scales').z+.09)
const gestures=['paint','fold','listen','tear','offer','rest']
let t=14,frames=0
for(const a of gestures)for(const b of gestures){
 if(a===b)continue
 frame(++t,a)
 for(let i=0;i<18;i++){
  frame(t+=1/24,b,{dt:1/24,speaking:true,mouth:{open:Math.abs(Math.sin(9*t))}})
  const left=r.contact('left').distanceTo(r.contact('scales'))
  const right=r.contact('right').distanceTo(r.contact('brush'))
  assert.ok(left>.036&&left<.04&&right>.103&&right<.108,'Grip')

  const loose=r.contact('scale').distanceTo(r.contact('brush'))
  assert.ok(Math.abs(loose-.076)<.0001,'Separated scale left the brush hand')
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,'Reach exceeded')
  frames++
 }
}
// Ensure each authored camera keeps its subjects framed after the tear.
for(const [id,view] of Object.entries(r.views)){
 const cam=new T.PerspectiveCamera(view[6],16/9,.01,10)
 cam.position.fromArray(view)
 cam.lookAt(new T.Vector3().fromArray(view,3))
 cam.updateMatrixWorld()
 const keys=id==='portrait'?['eyes']:id==='medium'?['eyes','brush','scales','scale']:['scales','scale','brush']
 for(const gesture of gestures){
  frame(++t,gesture)
  for(const k of keys){
   const p=r.contact(k).project(cam)
   assert.ok(Math.abs(p.x)<.91&&Math.abs(p.y)<.91&&Math.abs(p.z)<1,id+' '+k)
  }
 }
}
new T.Scene().add(root)
r.dispose();r.dispose();r.step(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('Ada Mercer passed',{draws,triangles,frames,poses:gestures.length,released:disposed.size})
