import * as T from 'three'
import {makeEsther56,estherViews56} from './esther56.js'
import assert from 'node:assert/strict'
const r=makeEsther56(),{root}=r
const get=name=>root.getObjectByName(name)
const frame=(time,gesture,rest={})=>{
 r.step(time,{line:{actor:78,gesture,emotion:'warm'},dt:1,...rest})
 root.updateMatrixWorld(true)
}
frame(1,'rest')
assert.equal(root.name,'Esther Pike')
assert.deepEqual(root.position.toArray(),[0,0,0])
assert.equal(root.rotation.y,0)
assert.equal(estherViews56,r.views)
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

// Mouth shapes must correspond to the correct character in a conversation.
const lips=get('Esther / articulation').geometry.attributes.position
const eye=get('Esther / eye 1').geometry.attributes.position
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const width=()=>lips.getX(48)-lips.getX(0)
const aperture=()=>eye.getY(10*35+17)-eye.getY(17)
frame(2.68,'listen')
assert.ok(aperture()<.1)
frame(3.7,'work',{mouth:{open:1,wide:1,round:0},speaking:true})
const smile=width(),corner=lips.getY(13*49+48)
assert.ok(gap()>11&&aperture()>6)
frame(3.7,'work',{mouth:{open:.5,wide:0,round:1},speaking:true})
assert.ok(width()<smile-13&&gap()>5&&gap()<9)
frame(4.8,'work',{mouth:{open:1,close:1},speaking:true,line:{actor:78,emotion:'hurt'}})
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
assert.ok(get('Esther / head').rotation.y>.26)
frame(8,'rest',{look:root.localToWorld(target.set(-1,1,1))})
assert.ok(get('Esther / head').rotation.y<-.26&&get('Esther / head').rotation.x>.12)
root.position.setScalar(0)
root.rotation.y=0
const part=name=>get('Esther / '+name)
for(const key of ['silver crown braids','Merrow readers','brass key','MERROW name badge',
 'folded linen','carmine marker','woven label'])assert.ok(part(key),key)
assert.deepEqual(Object.keys(r.views),['portrait','medium','linen'])
assert.ok(Object.values(r.views).every(a=>a.length===7&&a.every(Number.isFinite)))
frame(9,'rest')
const rest=r.contact('linen')
frame(9,'offer')
assert.ok(r.contact('linen').z>rest.z+.07)
frame(9,'listen')
const raised=r.contact('pencil')
frame(9,'mark')
assert.ok(raised.y>r.contact('pencil').y+.087)
assert.ok(part('head').rotation.x>.32)
const flap=part('rolling fold').geometry.attributes.position
const stroke=part('red stroke').geometry.attributes.position
for(let i=0;i<60;i++){
 frame(i*.08,'mark')
 const delta=r.contact('pencil').sub(r.contact('tag'))
 assert.ok(Math.abs(delta.x)<=.0251&&Math.abs(delta.z)<.013&&Math.abs(delta.y-.00151)<1e-5)
}
const full=stroke.getX(24)-stroke.getX(0)
assert.ok(full>49.8)
const edge=24*33+16
frame(9,'rest')
const low=flap.getY(edge),near=flap.getZ(edge)
frame((Math.PI*8.5)/2.47,'fold')
assert.ok(flap.getY(edge)>low+41&&flap.getZ(edge)>near+40)
assert.equal(stroke.getX(24)-stroke.getX(0),full)
const gestures=['mark','fold','listen','work','offer','rest']
let t=14,frames=0
for(const a of gestures)for(const b of gestures){
 if(a===b)continue
 frame(++t,a)
 for(let i=0;i<18;i++){
  frame(t+=1/24,b,{dt:1/24,speaking:true,mouth:{open:Math.abs(Math.sin(9*t))}})
  const left=r.contact('left').distanceTo(r.contact('linen'))
  const right=r.contact('right').distanceTo(r.contact('pencil'))
  assert.ok(left>.11&&left<.12&&right>.097&&right<.1,'Grip')
  for(const limb of ['Sleeve right','Sleeve left','Forearm right','Forearm left'])
   assert.ok(Math.abs(get(limb).scale.y-1)<.01,'Reach exceeded')
  frames++
 }
}
new T.Scene().add(root)
r.dispose();r.dispose();r.step(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('Esther Pike passed',{draws,triangles,frames,poses:gestures.length,released:disposed.size})
