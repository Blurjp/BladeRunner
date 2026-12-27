import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {lastbus87,origin87,views87} from './lastbus87.mjs'

const near=(a,b,e=.0001)=>assert(Math.abs(a-b)<e,a+' vs '+b)
const world=(x,y,z)=>new T.Vector3(origin87[0]+x,origin87[1]+y,origin87[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function cast(r,a,b,extra=0){
 const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.002,a.distanceTo(b)+extra)
 return ray.intersectObject(r,true).find(hit=>visible(hit.object))
}
function stage(){
 const f=lastbus87(),r=f.root
 const get=name=>r.getObjectByName(name)
 const move=(t,state)=>{f.update(t,state);r.updateMatrixWorld()}
 const bus=get('Lantern Hill electric')
 move(0,{})
 return {f,r,get,move,bus}
}

test('The gangway meets both stops. The threshold and the cabin keep their height during the complete journey',()=>{
 const {f,r,move,bus}=stage()
 assert.deepEqual(origin87,[232,.155,10.34])
 for(const progress of [0,1]){
  const x=9+144*progress
  const crossing=(d,h=1.46)=>cast(r,world(x+d,h,.23),world(x+d,h,2.623))
  move(1,{progress,door:0})
  assert(crossing(-.148))
  move(2,{progress,door:.5})
  assert(!crossing(.341))
  assert(crossing(.812))
  move(3,{progress,door:1})
  for(const dx of [-.97,-.598,.023,.392,.964])for(const h of [.32,1.554])assert(!crossing(dx,h))
  for(const z of [1.194,1.344,1.507,1.687,2.102,2.95]){
   const deck=cast(r,world(x,.289,z),world(x,-.207,z))
   near(deck.point.y,.155,.018)
  }
 }
 for(let k=0;k<=144;k++){
  const progress=k/144
  move(k*.1,{progress,speed:1,wet:false})
  near(bus.position.x,9+k)
  near(bus.position.y,0)
  near(bus.position.z,2.95)
 }
 move(50,{progress:-1,door:8,speed:NaN})
 assert.equal(r.userData.speed,0)
 assert.equal(r.userData.door,1)
 near(bus.position.x,9)
 f.dispose()
})

test('All solid vehicle batches keep the aisle and open door free and the body inside a 12 by 3 metre envelope',()=>{
 const {f,move,bus}=stage()
 const m=new T.Matrix4(),M=new T.Matrix4(),box=new T.Box3()
 for(const t of [0,1,4,6]){
  move(t,{progress:.5,speed:1,door:1,wet:true})
  const inv=bus.matrixWorld.clone().invert()
  bus.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
   for(let j=0;j<(o.count??1);j++){
    M.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,m);M.multiply(m)}
    box.copy(o.geometry.boundingBox).applyMatrix4(M)
    const {x,y,z}=box.min,{x:X,y:Y,z:Z}=box.max
    assert(x>=-6.0001&&X<=6.0001&&z>=-1.5001&&Z<=1.5001,o.name)
    if(Y<.021||y>1.91)continue
    assert(!(x<4.999&&X>-4.999&&z<.759&&Z>-.759),o.name)
    assert(!(x<.999&&X>-.999&&z<.759&&Z>-1.5),o.name)
   }
  })
 }
 f.dispose()
})

test('Flooding is local to the open half. Three counters and both staff faces remain reachable and visible',()=>{
 const {f,r,get,move}=stage()
 for(const wet of [false,true]){
  move(1,{wet})
  for(const x of [53,59,81,95,101])for(const z of [-.83,.57]){
   const deck=cast(r,world(x,.211,z),world(x,-.117,z))
   const flooded=x>55&&x<100&&z<0&&wet
   near(deck.point.y,.155+(flooded?.0535:0),.013)
  }
  for(const x of [9,135,153])for(const d of [-.926,0,.927]){
   assert(!cast(r,world(x+d,1.51,.477),world(x+d,1.51,-8.89)))
  }
  assert(!cast(r,world(.03,1.46,.594),world(163.612,1.46,.594)))
 }
 for(const [site,x,name] of [[0,9,'Mara Finch'],[4,153,'Leon Finch']]){
  const head=get(name+' / head'),rest=head.rotation.x
  move(1,{site})
  assert(rest-head.rotation.x>.18)
  const face=cast(r,world(x,1.56,-8.65),head.getWorldPosition(new T.Vector3()))
  assert(face.object.name.startsWith(name),face.object.name)
  move(1,{site:-1})
 }
 f.dispose()
})

test('Six evidence lenses, the moving exterior shot and individual buttons remain physically visible',()=>{
 const {f,r,bus,get,move}=stage()
 for(const progress of [0,.321,.61,1]){
  move(7,{progress,wet:true,speed:.654})
  for(let j=0;j<=6;j++){
   const view=views87(j,progress)
   const hit=cast(r,new T.Vector3(...view.eye),new T.Vector3(...view.target),.22)
   assert(hit,j)
   if(j===6)assert(hit.object.parent===bus||hit.object.parent?.parent===bus)
   else assert.equal(hit.object.userData.site,j)
  }
  for(const [index,title] of ['BRIDGE','BAKEHOUSE','HOME'].entries()){
   move(index+8,{progress,site:2,index})
   const key=get(title)
   const hit=cast(r,new T.Vector3(...views87(2,progress).eye),key.getWorldPosition(new T.Vector3()),.22)
   assert.equal(hit.object.userData.site,2)
   assert.equal(hit.object.userData.index,index)
   assert.equal(hit.object.parent,key)
  }
 }
 assert.equal(views87(7),null)
 f.dispose()
})

test('Aftermath signals, storm animation and resource ownership survive a restore',()=>{
 const {f,r,get,move}=stage()
 const assets=new Set(),materials=new Map()
 let draws=0,tris=0
 r.traverse(o=>{
  if(!o.isMesh)return
  draws++
  assets.add(o.geometry);assets.add(o.material)
  if(o.material.map)assets.add(o.material.map)
  if(o.isInstancedMesh)assets.add(o)
  materials.set(o.material.name,o.material)
  tris+=o.geometry.index.count/3*(o.count??1)
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert(draws<290&&tris>130000&&tris<235000)
 for(const decision of [2,3,4,1,0]){
  move(30-decision,{decision})
  assert.equal(get('Amber pane').visible,decision===1)
  assert.equal(get('White eviction notice').visible,decision===3)
  assert.equal(get('Cup 0').visible,decision===4)
  assert.equal(get('Cup 1').visible,decision===4)
  assert.equal(materials.get('Route blind').color.r>1,decision===2)
  assert.equal(materials.get('Answer light').color.r>1,decision===4)
 }
 move(0,{wet:false,speed:1})
 assert(!get('Cross wind').visible)
 const arm=get('Wiper 1'),before=arm.rotation.x
 move(1,{wet:true,speed:1})
 assert(arm.rotation.x!==before)
 assert(get('Standing spray').visible)
 move(2,{wet:true,speed:0})
 assert(!get('Standing spray').visible)
 let released=0
 for(const asset of assets)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,assets.size)
 assert.equal(r.parent,null)
 f.update(80)
 assert.equal(r.children.length,0)
})
