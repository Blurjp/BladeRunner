// Real world-space checks on a rotated seat, with no DOM or WebGL dependency.
import assert from 'node:assert/strict'
const T=await import('three').catch(()=>import('../V29/node_modules/three/build/three.module.js'))
import {makeLou47} from './lou47.js'
const sc=new T.Scene(),{root,update,eyes,eyePoint,dispose}=makeLou47(T)
sc.add(root)
const mesh=name=>{
 const a=root.getObjectByName(name)
 assert.ok(a,name)
 return a
}
const set=(time,opts)=>{update(time,opts);sc.updateMatrixWorld(true)}
const bounds=obj=>new T.Box3().setFromObject(obj,true)
const owned=new Set(),disposed=new Set()
let triangles=0,draw=0
set(0,{gaze:'front'})
root.traverse(node=>{
 if(!node.isMesh)return
 const {geometry:g,material:m}=node
 for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),node.name)
 for(const i of g.index.array)assert.ok(i<g.attributes.position.count,node.name)
 triangles+=g.index.count/3;draw++
 owned.add(g);owned.add(m)
 if(m.map)owned.add(m.map)
})
for(const o of owned)o.addEventListener('dispose',()=>disposed.add(o))
assert.ok(draw<64&&triangles<135000)
const ext=bounds(root)
assert.ok(ext.max.y<1.413&&ext.max.y>1.324)
assert.ok(ext.min.y>=0&&ext.min.y<.01)
assert.ok(ext.min.z>-.196&&ext.max.z<.74&&ext.max.z>.56)
assert.ok(ext.min.x>-.317&&ext.max.x<.317)
const seat=bounds(mesh('Lou / seated rig'))
assert.ok(seat.intersectsBox(new T.Box3(new T.Vector3(-.15,.459,-.125),new T.Vector3(.15,.461,.14))))
assert.ok(eyes().distanceTo(new T.Vector3(0,1.224,.154))<.012)
const eyesOpen=mesh('Lou / eye 1').geometry.attributes.position
const aperture=()=>Math.abs(eyesOpen.getY(388)-eyesOpen.getY(18))
const lip=mesh('Lou / lips and teeth').geometry.attributes.position
const gap=()=>Math.abs(lip.getY(8*53+26)-lip.getY(13*53+26))
assert.ok(aperture()>7)
set(2.21)
assert.ok(aperture()<1)
set(3,{speaking:true,mouth:{open:1,round:.8,wide:.1},emotion:'guarded'})
assert.ok(gap()>10)
set(3.05,{speaking:true,mouth:{open:1,close:1}})
assert.ok(gap()<.25)
set(3.1,{speaking:false,mouth:.84})
assert.ok(gap()<.25)
set(3.15,{speaking:true,mouth:.75})
assert.ok(gap()>7)
const closed=eyes().clone()
set(4,{sleep:1})
assert.ok(aperture()<.3)
assert.ok(eyes().x<closed.x-.07)
assert.ok(bounds(mesh('Right hand')).max.y>1.115)
assert.ok(bounds(mesh('Watch')).max.y<.769)
set(5,{sleep:0,tap:0})
assert.ok(aperture()>7)
const reach=mesh('Left hand')
const rest=bounds(reach)
for(let i=0;i<=16;i++){
 set(5+i/40,{tap:i/16})
 const a=bounds(reach)
 assert.ok(a.min.y>.455)
 if(i===16){
  assert.ok(a.min.y<.464&&a.max.x>.46&&a.max.x<.59)
  assert.ok(a.min.z>.028&&a.max.z<.354)
 }
}
set(6,{tap:0})
assert.ok(bounds(reach).max.x<rest.max.x+.03)
const head=mesh('Lou / head')
root.position.set(-9,.16,16.91);root.rotation.y=-1.178
function target(s){
 const world=root.localToWorld(new T.Vector3(s,.84,.24))
 return world
}
set(7,{emotion:'warm',gaze:target(1)})
assert.ok(head.rotation.y>.34)
assert.ok(eyes().distanceTo(eyePoint.getWorldPosition(new T.Vector3()))<1e-9)
const v=new T.Vector3()
assert.equal(eyes(v),v)
set(8,{emotion:'curious',gaze:target(-1)})
assert.ok(head.rotation.y<-.34)
for(const [i,emotion] of ['dry','curious','guarded','hurt','relieved','warm','plain','quiet','tender','wry'].entries()){
 set(9+i,{emotion,gaze:i%2?'watch':'clock',speaking:!!(i%3)})
 assert.ok(eyes().toArray().every(Number.isFinite))
 root.traverse(n=>{
  if(n.geometry)assert.ok(n.geometry.attributes.position.array.every(Number.isFinite),n.name)
  assert.ok(n.matrixWorld.elements.every(Number.isFinite),n.name)
 })
}
dispose();dispose()
assert.equal(sc.children.length,0)
assert.equal(owned.size,disposed.size)
console.log('Lou Mercer • '+triangles+' triangles, '+draw+' draws • gaze, blink, dialogue, sleep, 460 mm bench contact and disposal verified')
