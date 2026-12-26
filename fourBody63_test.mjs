import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCoachBody63} from './fourBody63.mjs'

const m=makeCoachBody63(),root=m.root,scene=new T.Scene()
scene.add(root)
const name=s=>root.getObjectByName(s)
const game={s:{origin:{visitor:'vivian',paid:false,repair:false},lastLight:null}}
let objects=[],rays=0,error=0
const update=p=>{
 m.update(p,game,.47)
 root.updateMatrixWorld(true)
 objects=[]
 root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)objects.push(o)})
}
const V=T.Vector3
function first(a,b){
 const from=new V(...a),to=new V(...b),dir=to.clone().sub(from)
 const ray=new T.Raycaster(from,dir.clone().normalize(),.001,dir.length())
 rays++
 return ray.intersectObjects(objects,false)[0]
}
function floor(x,z,y){
 const hit=first([x,y+.179,z],[x,y-.07,z])
 assert.ok(hit,'Missing floor '+[x,z])
 const dy=Math.abs(hit.point.y-y)
 assert.ok(dy<.011,'Unexpected deck height '+[x,z,hit.point.y,y])
 error=Math.max(error,dy)
}
function clear(a,b){
 const o=first(a,b)
 assert.ok(!o,'Obstructed by '+o?.object.name+' at '+o?.point.toArray()+' from '+a)
}
update({ramp:1,doors:1})
assert.ok(objects.length<65)
assert.ok(name('Four / bridge plate').visible)
for(let i=0;i<=28;i++){
 const z=10.55+1.45*i/28
 for(const x of [-15.75,-15.19,-14.61])floor(x,z,2.33-.23*i/28)
}
for(const x of [-15.77,-15.19,-14.59])for(const y of [2.71,3.44,3.97,4.21]){
 clear([x,y,8.91],[x,y,12])
}
for(let i=0;i<36;i++){
 const a=i/35
 update({ramp:1,doors:1-a})
 assert.ok(name('Forward leaf').position.x>=name('Aft leaf').position.x-1e-7)
 assert.ok(name('Forward leaf').position.z>=name('Aft leaf').position.z)
}
for(let i=0;i<=25;i++){
 update({ramp:1-i/25,doors:0})
 const v=name('Four / bridge plate').localToWorld(new V(0,0,Math.hypot(.23,1.45)))
 assert.ok(v.y>=2.0999&&v.y<=2.3301&&v.z>=10.55&&v.z<=12.00001)
}
assert.equal(name('Four / bridge plate').visible,false)
for(const x of [-14.74,-15.62]){
 assert.ok(first([x,2.51,9],[x,2.51,11]),'Unsealed door')
}
for(let i=0;i<=45;i++){
 const x=-25.81+i*(25.81-14.59)/45
 for(const z of [8.76,9,9.24])floor(x,z,2.33)
}
for(const y of [2.55,2.85,3.24,3.53,3.97,4.146]){
 for(const z of [8.76,9,9.24])clear([-25.81,y,z],[-14.59,y,z])
}
for(const z of [8.35,9,9.21,9.57,9.89]){
 clear([-14.8,3.97,9],[-13,3.95,z])
}
for(let i=-6;i<=6;i++){
 if(i!==0)clear([-21.35+i*.18,3.97,9],[-21.35+i*.18,3.95,10.95])
}
const seam=first([-21.35,3.97,9],[-21.35,3.97,10.95])
assert.ok(seam&&Math.abs(seam.point.z-10.39)<.015)
for(const [x,z] of [[-24.53,10.14],[-17.92,10.14],[-16.64,10.14],[-14.69,7.99]]){
 floor(x,z,2.78)
 clear([x,3.61,9],[x,3.61,z])
}
for(const [visitor,x] of [['vivian',-24.53],['graham',-16.64]]){
 game.s.origin={visitor,paid:true,repair:true}
 for(const lastLight of ['shade','lamp',null]){
  game.s.lastLight=lastLight
  update({route:'train',distance:56,wheel:-11.12})
  assert.equal(name('04  NORTHLIGHT').visible,true)
  assert.equal(name('Folded transfer').visible,false)
  assert.equal(name('Open line').visible,true)
  const lamp=name('Four / reading lamp'),blind=name('Four / blind')
  assert.equal(lamp.position.x,x)
  assert.equal(blind.position.x,x)
  assert.equal(lamp.visible,lastLight==='lamp')
  assert.equal(name('Four / reading pool').intensity>0,lastLight==='lamp')
  assert.equal(blind.visible,lastLight==='shade')
  assert.equal(!!first([x,3.78,10.2],[x,3.78,10.431]),lastLight==='shade')
  for(const wheel of root.children.filter(o=>o.name==='Wheelset'))assert.equal(wheel.rotation.z,-11.12)
 }
}
// Surface water is carried through a turn. Restoring a wet frame
// reproduces both the wiper stroke and the arc it has just cleared.
const film=name('Four / surface water'),arms=[]
root.traverse(o=>{if(o.name==='Wiper shaft')arms.push(o)})
assert.equal(arms.length,2)
const storm=t=>m.update({ramp:0,doors:0},game,t)
game.sky=0;storm(.855)
assert.ok(film.visible&&arms[0].rotation.x>.95)
assert.equal(arms[0].rotation.x,-arms[1].rotation.x)
const wet=film.instanceMatrix.array.slice()
assert.ok(wet.every(Number.isFinite))
storm(1.98)
assert.ok(arms[0].rotation.x<.001)
assert.ok(wet.some((x,i)=>x!==film.instanceMatrix.array[i]))
storm(.855)
assert.deepEqual(wet,film.instanceMatrix.array)
for(const style of [1,2]){
 game.sky=style;storm(.855)
 assert.ok(!film.visible&&arms[0].rotation.x===0)
}
const global=new T.Vector3(),wheelsets=root.children.filter(o=>o.name==='Wheelset')
assert.equal(wheelsets.length,2)
for(let i=0;i<=90;i++){
 const a=i*Math.PI/90
 root.rotation.y=a
 root.position.set(-i*1.93,6.23*Math.sin(a),i*.47)
 update({route:'steps',distance:190*i/90,wheel:-i*.73})
 assert.ok(name('04  HATCH STEPS').visible)
 for(const axle of wheelsets){
  axle.getWorldPosition(global)
  assert.ok(global.distanceTo(axle.position.clone().applyMatrix4(root.matrixWorld))<1e-7)
 }
}
m.dispose();m.dispose()
assert.equal(scene.children.length,0)
console.log('Four / aisle, ramp, glazing, lenses, lights and wheels',{rays,maxFloorError:error})
