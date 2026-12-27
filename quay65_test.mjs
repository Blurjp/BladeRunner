import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeQuay65} from './quay65.mjs'
import {makeMaps65,freshTransit,travelPlan,advance} from './passage65.mjs'
import {addresses} from './bell65.mjs'
import {reset64,exit64,clear64} from './drive64.mjs'

test('Port geometry keeps the road, both case approaches and flight apron clear',()=>{
 const {root,solids,dispose}=makeQuay65()
 assert.deepEqual(root.userData.pad,{x:190,y:.166,z:-18.8})
 for(const text of ['RESCUE  04','TIDE OFFICE','BELL      04:11:40','RADIO    04:12:00','CALL      04:12:03']){
  assert.ok(root.userData.signs.includes(text))
 }
 const mat=new T.Matrix4()
 let parts=0,draws=0,triangles=0
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  if(!o.isMesh)return
  draws++
  triangles+=o.geometry.index.count/3*(o.count??1)
  if(!o.isInstancedMesh)return
  o.geometry.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   parts++
   o.getMatrixAt(i,mat);mat.premultiply(o.matrixWorld)
   assert.ok(mat.elements.every(Number.isFinite)&&mat.determinant()>0)
   const {min:a,max:b}=o.geometry.boundingBox.clone().applyMatrix4(mat)
   if(b.y<.1661)continue
   const touches=(l,r,n,s)=>b.x>l&&a.x<r&&b.z>n&&a.z<s
   assert.ok(!touches(182.5,197.5,-26.1,-11.5),'Pad obstructed at '+a.toArray())
   if(a.y>2.5)continue
   assert.ok(!touches(110,231,-9,9),'Road intrusion')
   assert.ok(!touches(176,180,10,16)&&!touches(176,180,-16,-10),'Door intrusion at '+a.toArray())
  }
 })
 assert.ok(draws<=30&&triangles<52000&&parts>1000)
 for(const [l,r,t,b] of solids){
  assert.ok(l<r&&t<b&&[l,r,t,b].every(Number.isFinite))
  assert.ok(b<-9||t>9)
 }
 dispose()
})

test('Both aprons and the dispatch counter are reachable from either kerb',()=>{
 const q=makeQuay65()
 const maps=makeMaps65([],[],[...q.solids,[184,196,-22,-15]]),tr=freshTransit()
 for(const s of [-1,1]){
  for(let x=176;x<=180;x+=.1)for(let z=10;z<=16;z+=.1)assert.ok(clear64(x,s*z,maps(tr),[]))
  const car={...reset64(s>0?0:3),quay:true,x:179,z:s*5.8}
  const h=exit64(car,maps(tr),[])
  assert.ok(h)
  for(const [x,z] of [addresses.office.slice(1),[178,18.53],addresses.pad.slice(1),[216,-21],[165,-21],[145,12],[215,22]]){
   const steps=travelPlan(tr,h,x,z)
   for(let i=0;steps.length&&i<1800;i++){
    const error=advance(tr,h,steps,1/80,maps,[car])
    assert.equal(error,undefined)
    assert.ok(clear64(h.x,h.z,maps(tr),[car]))
   }
   assert.ok(Math.hypot(x-h.x,z-h.z)<.56,'Failed at '+[x,z])
  }
 }
 assert.equal(clear64(178,19.8,maps(tr),[]),false)
 q.dispose()
})

test('Beacons, water and tide mechanisms animate and release all owned resources',()=>{
 const q=makeQuay65(),scene=new T.Scene()
 scene.add(q.root)
 const buoy=q.root.getObjectByName('Channel buoy 0'),dial=q.root.getObjectByName('Tide dial')
 const water=q.root.getObjectByName('Tidal basin')
 const first=buoy.position.y,angle=dial.rotation.z
 q.update(2.407,2)
 assert.notEqual(buoy.position.y,first)
 assert.notEqual(dial.rotation.z,angle)
 assert.equal(water.material.uniforms.weather.value,2)
 assert.equal(water.material.uniforms.clock.value,2.407)
 const owned=new Set(),freed=new Set()
 q.root.traverse(o=>{
  if(!o.isMesh)return
  owned.add(o.geometry);owned.add(o.material)
  if(o.isInstancedMesh)owned.add(o)
 })
 for(const a of owned)a.addEventListener('dispose',()=>freed.add(a))
 q.dispose();q.dispose()
 assert.equal(q.root.parent,null)
 assert.equal(freed.size,owned.size)
})
