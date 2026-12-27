import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {infirmary86,origin86,views86} from './infirmary86.mjs'

const near=(a,b,e=.0001)=>assert(Math.abs(a-b)<e,a+' vs '+b)
const world=(x,y,z)=>new T.Vector3(origin86[0]+x,origin86[1]+y,origin86[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function cast(root,from,to,extra=0){
 root.updateMatrixWorld()
 const ray=new T.Raycaster(from,to.clone().sub(from).normalize(),.002,from.distanceTo(to)+extra)
 return ray.intersectObject(root,true).find(h=>visible(h.object))
}
function lens(f,j,aim){
 const v=views86[j]
 return cast(f.root,new T.Vector3(...v.eye),aim||new T.Vector3(...v.target),.22)
}

test('Bridge and ward corridors are clear. The service grille controls only the top side room',()=>{
 const f=infirmary86(),r=f.root
 assert.deepEqual(origin86,[205.7,.155,24.38])
 const bounds=new T.Box3().setFromObject(r)
 const low=bounds.min.sub(world(0,0,0)).toArray(),high=bounds.max.sub(world(0,0,0)).toArray()
 ;[-1.5,-2.536,0].forEach((v,i)=>near(low[i],v))
 ;[9.5,16.148,15.5].forEach((v,i)=>near(high[i],v))
 for(const x of [-1.04,0,1.04]){
  assert(!cast(r,world(x,1.47,.018),world(x,1.47,5.29)))
  for(const z of [.122,1.843,3.112])near(cast(r,world(x,.12,z),world(x,-.2,z)).point.y,origin86[1],.02)
 }
 for(const access of [false,true]){
  for(let level=0;level<3;level++){
   const h=4.4*level
   f.update(level,{level,access})
   for(const z of [6.18,7.3,8.43]){
    const gate=cast(r,world(.85,h+1.28,z),world(7.15,h+1.28,z))
    assert.equal(!!gate,level===2&&!access)
   }
   assert(!cast(r,world(4.4,h+1.4,3.52),world(4.4,h+1.4,11.8)))
   for(const z of [5.92,8.68])assert(cast(r,world(6,h+1.4,z),world(6.5,h+1.4,z)))
   for(const x of [.85,4.4,7.15])near(cast(r,world(x,h+.12,7.3),world(x,h-.12,7.3)).point.y,origin86[1]+h,.007)
  }
 }
 f.dispose()
})

test('The lift travels through the aperture. No landing opens onto a missing floor',()=>{
 const f=infirmary86(),r=f.root
 const crossing=(j,x)=>cast(r,world(4.4+x,j*4.4+1.49,11.66),world(4.4+x,j*4.4+1.49,12.49))
 for(let k=0;k<=12;k++){
  const height=8.8*k/12,level=Math.round(height/4.4)
  f.update(k,{height,level,door:1})
  const deck=cast(r,world(4.4,height+.487,13.31),world(4.4,height-.127,13.31))
  near(deck.point.y,height+origin86[1])
  for(let j=0;j<3;j++)assert.equal(!!crossing(j,.13),k!==6*j)
 }
 for(let level=0;level<3;level++){
  f.update(14,{level,door:0})
  assert(crossing(level,-.06))
  f.update(15,{level,door:.5})
  assert(!crossing(level,.297))
  assert(crossing(level,.887))
  f.update(16,{level,door:1})
  for(const x of [-.979,0,.979])assert(!crossing(level,x))
 }
 f.dispose()
})

test('All six hero lenses hit visible evidence and the three radio contacts can be inspected independently',()=>{
 const f=infirmary86(),r=f.root
 assert.equal(views86.length,6)
 for(let site=0;site<6;site++){
  for(const decision of [0,1,2,3,4]){
   f.update(6.4,{site,level:site>>1,access:true,decision})
   assert.equal(lens(f,site).object.userData.site,site)
  }
  const v=views86[site]
  assert(v.width>1&&v.height>.75)
  const target=world(site%2?8.67:-.67,(site>>1)*4.4+1.18,7.3)
  near(target.distanceTo(new T.Vector3(...v.target)),0)
 }
 for(const [index,label] of ['CALL','ROOM','LINE'].entries()){
  f.update(20+index,{index,site:3,level:1})
  const key=r.getObjectByName(label)
  const hit=lens(f,3,key.localToWorld(new T.Vector3(0,.011,.064)))
  assert.equal(hit.object.userData.site,3)
  assert.equal(hit.object.userData.index,index)
  assert.equal(hit.object.parent,key)
  assert(key.position.z<.11)
 }
 for(const [j,name] of [[1,'Hour'],[5,'Torn slip']]){
  f.update(31,{site:j,level:j>>1,access:true,decision:0})
  const aim=r.getObjectByName(name).getWorldPosition(new T.Vector3())
  assert.equal(lens(f,j,aim).object.userData.site,j)
 }
 f.dispose()
})

test('The people, material signals, jacket, cups and note survive restored state. All owned GPU resources are released',()=>{
 const f=infirmary86(),r=f.root,get=name=>r.getObjectByName(name)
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
 assert(draws<215&&tris>100000&&tris<170000)
 for(const decision of [2,3,4,1,0]){
  f.update(30-decision,{access:true,decision,sky:2})
  assert.equal(get('Blue porter jacket').visible,decision<2)
  assert.equal(get('White notice').visible,decision===3)
  assert.equal(get('Yellow mug 2').visible,decision===4)
  assert.equal(materials.get('Orange relief lamp').color.r>1,decision===2)
  assert.equal(materials.get('Green kettle lamp').color.r>1,decision===4)
 }
 for(const [site,name] of [[0,'Mara Finch'],[2,'Nora Vale']]){
  const head=get(name+' / head')
  f.update(5,{site:-1})
  const rest=head.rotation.x
  f.update(5,{site})
  assert(rest-head.rotation.x>.2)
  const pos=head.getWorldPosition(new T.Vector3())
  const face=cast(r,world(.85,(site>>1)*4.4+1.515,7.3),pos)
  assert(face.object.name.startsWith(name),face.object.name)
 }
 let released=0
 for(const asset of assets)asset.addEventListener('dispose',()=>released++)
 const scene=new T.Group()
 scene.add(r)
 f.dispose();f.dispose()
 assert.equal(released,assets.size)
 assert.equal(r.parent,null)
 f.update(80)
 assert.equal(r.children.length,0)
})
