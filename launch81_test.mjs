import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeQuay65} from './quay65.mjs'
import {launch81,shots81} from './launch81.mjs'

function light(root,name){
 let found
 root.traverse(n=>{if(n.material?.name===name)found=n.material})
 assert(found,name)
 return found.color.r
}
function inside(x,lo,hi){assert(x>=lo&&x<=hi,String(x))}

test('Launch geometry, camera clearances and resource ownership',()=>{
 const a=launch81(),root=a.root,scene=new T.Group()
 scene.add(root)
 const boat=root.getObjectByName('Launch 6'),panel=root.getObjectByName('Quay receiver')
 assert.equal(boat.parent,root)
 assert.deepEqual(panel.position.toArray(),[156,1.48,24.37])
 assert.equal(a.solids,undefined)
 const box=new T.Box3().setFromObject(panel)
 assert(box.min.z>24&&box.max.z<24.7)
 inside(box.min.y,.83,1.15)
 assert(box.max.y<1.83)
 assert(shots81.tuner.eye[2]<box.min.z&&shots81.boat.eye[2]>box.max.z)
 const hull=boat.getObjectByName('Moulded hull / 6')
 const size=new T.Box3().setFromObject(hull).getSize(new T.Vector3())
 inside(size.x,11.8,12.3)
 inside(size.z,3.54,4.1)
 assert(shots81.boat.width>size.x)
 const resources=new Set()
 let count=0,parts=0
 root.traverse(n=>{
  if(!n.isMesh)return
  count++
  parts+=n.isInstancedMesh?n.count:1
  resources.add(n.geometry);resources.add(n.material)
  if(n.isInstancedMesh)resources.add(n)
  for(const attr of [n.geometry.attributes.position,n.geometry.attributes.normal,
   n.geometry.attributes.color,n.instanceMatrix,n.instanceColor]){
   if(attr)assert(attr.array.every(Number.isFinite))
  }
  if(n.isInstancedMesh)assert(Number.isFinite(n.boundingSphere.radius))
 })
 assert(count<45&&parts>=750)
 const freed=[]
 for(const r of resources)r.addEventListener('dispose',()=>freed.push(r))
 a.dispose();a.dispose();a.update(91,{})
 assert.equal(root.parent,null)
 assert.equal(root.children.length,0)
 assert.equal(freed.length,resources.size)
 assert.equal(new Set(freed).size,resources.size)
})

test('The two manoeuvres start without a teleport and clear the fenders, crane and buoy',()=>{
 const quay=makeQuay65(),water=-1.94,local=new T.Vector3()
 const buoy=quay.root.getObjectByName('Channel buoy 0').position.clone()
 buoy.y=water
 assert(!quay.solids.some(([x,X,z,Z])=>156>x&&156<X&&22.45>z&&22.45<Z))
 quay.dispose()
 for(const decision of ['along','out']){
  const a=launch81(),boat=a.root.getObjectByName('Launch 6')
  const box=new T.Box3()
  for(const start of [0,13,55,92,173]){
   a.update(-1,{})
   a.update(start,{sky:0})
   const old=boat.position.clone()
   a.update(start,{sky:0,decision})
   assert(boat.position.distanceTo(old)<1e-9)
   for(let i=0;i<=480;i++){
    a.update(start+i/24,{sky:0,decision})
    assert(boat.position.distanceTo(old)<.13)
    old.copy(boat.position)
    inside(boat.position.y,water-.123,water+.123)
    inside(boat.rotation.x,-.07,.07)
    inside(boat.rotation.z,-.045,.045)
    if(i%8===0){
     box.setFromObject(boat)
     assert(box.max.y<3.795&&box.min.z>24.58)
    }
    boat.worldToLocal(local.copy(buoy))
    // Conservative beam including the hung tyres. Buoy radius is 480 mm.
    const clearance=Math.hypot(Math.max(0,Math.abs(local.x)-6.22),Math.max(0,Math.abs(local.z)-2.01))
    assert(clearance>.6)
   }
   inside(boat.position.z,...(decision==='out'?[41.7,42.3]:[28,28.56]))
   const restored=launch81()
   restored.update(start+20,{sky:0,decision})
   assert(restored.root.getObjectByName('Launch 6').position.distanceTo(old)<1e-8)
   restored.dispose()
  }
  a.dispose()
 }
})

test('The receiver changes the corresponding lamp and the last call persists',()=>{
 const a=launch81(),root=a.root,boat=root.getObjectByName('Launch 6')
 const panel=root.getObjectByName('Quay receiver')
 const pointer=panel.getObjectByName('Channel needle'),angles=[]
 for(const [band,name] of ['Keel','Bell','Voice'].entries()){
  a.update(band+1,{open:true,band,sky:0})
  angles.push(pointer.rotation.z)
  for(const obj of [boat,panel]){
   for(const label of ['Keel','Bell','Voice'])assert.equal(light(obj,label)>1,label===name)
  }
 }
 assert(angles[0]<angles[1]&&angles[1]<angles[2])
 assert(root.getObjectByName('Basin squall').visible)
 const arm=boat.getObjectByName('Pendulum wiper'),wet=arm.rotation.z
 a.update(4,{decision:'silent',sky:2})
 assert.equal(root.getObjectByName('Basin squall').visible,false)
 assert.notEqual(arm.rotation.z,wet)
 assert.equal(light(boat,'Deck lamps'),0)
 a.update(5.45,{decision:'relay'})
 const on=light(boat,'Bell')
 a.update(5.81,{decision:'relay'})
 assert(on>light(boat,'Bell')*10)
 a.update(7,{decision:'along'})
 a.update(19,{decision:'along'})
 const close=light(boat,'Wheelhouse')
 a.update(20,{decision:'out'})
 a.update(59,{decision:'out'})
 assert(close>light(boat,'Wheelhouse')*5)
 a.dispose()
})
