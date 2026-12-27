import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {mailroom88,origin88,views88,portraits88} from './mailroom88.mjs'

const near=(a,b,e=.0001)=>assert(Math.abs(a-b)<e,a+' vs '+b)
const world=(x,y,z)=>new T.Vector3(origin88[0]+x,origin88[1]+y,origin88[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function cast(r,a,b,extra=0){
 const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.002,a.distanceTo(b)+extra)
 return ray.intersectObject(r,true).find(hit=>visible(hit.object)&&hit.object.material.name!=='Rain over basin')
}
function lens(r,view,aim){
 return cast(r,new T.Vector3(...view.eye),aim||new T.Vector3(...view.target),.28)
}
function stage(){
 const f=mailroom88(),r=f.root
 const get=name=>r.getObjectByName(name)
 const move=(t,state)=>{f.update(t,state);r.updateMatrixWorld()}
 const materials=new Map()
 r.traverse(o=>{if(o.material)materials.set(o.material.name,o.material)})
 move(0,{})
 return {f,r,get,move,mat:name=>materials.get(name)}
}

test('The quay join and two distinct two-metre crossings reach the sorting hall. Only the low walk floods',()=>{
 const {f,r,move,get}=stage()
 assert.deepEqual(origin88,[232,.155,10.34])
 for(const wet of [false,true]){
  move(1,{wet})
  assert.equal(get('Water over west deck').visible,wet)
  assert.equal(get('Night rain').visible,wet)
  assert(!cast(r,world(163.71,1.535,0),world(211.65,1.535,0)))
  for(const x of [178,201]){
   for(const d of [-.987,0,.987]){
    assert(!cast(r,world(x+d,1.475,.2),world(x+d,1.475,-14.508)))
   }
   for(const z of [-1.483,-5.245,-8.952,-9.433,-14.628]){
    const h=cast(r,world(x,.34,z),world(x,-.22,z))
    const flood=wet&&x===178&&z> -9
    near(h.point.y,origin88[1]+(flood?.072:0),.014)
   }
  }
  assert(!cast(r,world(172.31,1.42,-14.62),world(206.687,1.42,-14.62)))
 }
 f.dispose()
})

test('No solid batch intrudes on the boardwalk, the bridge openings or the usable hall',()=>{
 const {f,r,move}=stage()
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 move(12.81,{wet:false})
 const inv=r.matrixWorld.clone().invert()
 r.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent)return
  const g=o.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  for(let i=0;i<(o.count??1);i++){
   m.multiplyMatrices(inv,o.matrixWorld)
   if(o.isInstancedMesh){o.getMatrixAt(i,a);m.multiply(a)}
   b.copy(g.boundingBox).applyMatrix4(m)
   if(b.min.y>=2.05||b.max.y<=.016)continue
   const blocks=(x,X,z,Z)=>b.min.x<X&&b.max.x>x&&b.min.z<Z&&b.max.z>z
   assert(!blocks(164,211.86,-1.29,1.29),o.name)
   assert(!blocks(172.18,206.82,-15.452,-9.223),o.name)
   for(const x of [178,201])assert(!blocks(x-.999,x+.999,-9.626,-1.127),o.name)
  }
 })
 f.dispose()
})

test('All six clues own their first camera hit. Both faces clear the work surfaces in storm and daylight',()=>{
 const {f,r,get,move}=stage()
 for(const wet of [true,false]){
  for(let site=0;site<6;site++){
   move(3.43,{site,wet,sky:wet?0:2})
   const view=views88(site)
   assert(view.width>1.1&&view.height>.8)
   const target=world([170,178,201,185,196,208][site],1.18,site===3||site===4?-16:1.76)
   near(target.distanceTo(new T.Vector3(...view.target)),0)
   assert.equal(lens(r,view).object.userData.site,site)
  }
  for(const [site,name] of [[0,'Nadine Shaw'],[2,'Mara Finch']]){
   const head=get(name+' / head')
   const down=head.rotation.x
   move(3.43,{site,wet})
   assert(down-head.rotation.x>.161)
   const hit=lens(r,portraits88[site])
   assert.equal(hit.object.parent,head)
   assert.equal(hit.object.material.name,'Skin')
   assert(hit.point.distanceTo(new T.Vector3(...portraits88[site].target))<.062)
  }
 }
 assert.equal(views88(-1),null)
 assert.equal(views88(6),null)
 f.dispose()
})

test('Three independently visible proofing keys move a shared carriage and leave the other lamps dark',()=>{
 const {f,r,move,mat,get}=stage()
 for(const index of [2,1,0,2]){
  move(6+index,{site:3,index})
  const x=get('Mark carriage').position.x
  near(x,.226*(index-1))
  for(const [i,hue] of ['Blue','Gold','Red'].entries()){
   const key=get(hue+' key')
   assert.equal(mat(hue+' mark').color.r>1,i===index)
   assert.equal(key.position.z<.25,i===index)
   const hit=lens(r,views88(3),key.localToWorld(new T.Vector3(.046,.019,.034)))
   assert.equal(hit.object.parent,key)
   assert.equal(hit.object.userData.index,i)
   assert.equal(hit.object.userData.site,3)
  }
 }
 f.dispose()
})

test('Rain, cast water light, surge hand and parcel lens respond to restored outcomes. Geometry and materials release exactly once',()=>{
 const {f,r,move,mat,get}=stage()
 const assets=new Set()
 let draws=0,tris=0
 r.traverse(o=>{
  if(!o.isMesh)return
  draws++
  assets.add(o.geometry);assets.add(o.material)
  if(o.material.map)assets.add(o.material.map)
  if(o.isInstancedMesh)assets.add(o)
  tris+=o.geometry.index.count/3*(o.count??1)
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert(draws<245&&tris>115000&&tris<190000)
 const clock=get('Glass waterline'),water=get('Tidal surface').geometry.attributes
 move(6,{wet:false})
 const low=clock.position.y,previous=water.position.array[121],c=water.color.array[122]
 move(7,{wet:true})
 assert(clock.position.y>low+.16)
 assert(previous!==water.position.array[121])
 assert(c!==water.color.array[122])
 assert(mat('West tide warning').color.r>1)
 const tint=[0x413624,0xffcf52,0xff3821,0x49ed86,0x3eefff]
 for(const decision of [4,1,3,2,0]){
  move(9-decision,{decision,site:5})
  const lamp=mat('Chute glass').color,expected=new T.Color(tint[decision]).multiplyScalar(decision?1.993:.462)
  near(lamp.r,expected.r);near(lamp.g,expected.g);near(lamp.b,expected.b)
  assert.equal(get('Parcel spill').intensity>0,decision>0)
 }
 let released=0
 for(const asset of assets)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,assets.size)
 assert.equal(r.parent,null)
 f.update(80)
 assert.equal(r.children.length,0)
})
