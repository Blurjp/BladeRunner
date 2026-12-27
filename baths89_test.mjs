import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {baths89,origin89,views89,portraits89} from './baths89.mjs'

const near=(a,b,e=.0001)=>assert(Math.abs(a-b)<e,a+' vs '+b)
const world=(x,y,z)=>new T.Vector3(origin89[0]+x,origin89[1]+y,origin89[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function cast(r,a,b,extra=0){
 const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.002,a.distanceTo(b)+extra)
 return ray.intersectObject(r,true).find(hit=>visible(hit.object)&&hit.object.material.name!=='Rain fall')
}
function lens(r,view,aim){
 return cast(r,new T.Vector3(...view.eye),aim||new T.Vector3(...view.target),.27)
}
function stage(){
 const f=baths89(),r=f.root
 const get=name=>r.getObjectByName(name)
 const move=(t,state)=>{f.update(t,state);r.updateMatrixWorld()}
 const materials=new Map()
 r.traverse(o=>{if(o.material)materials.set(o.material.name,o.material)})
 move(0,{})
 return {f,r,get,move,mat:name=>materials.get(name)}
}

test('Open pier, ground-only entrance and centred three metre passages connect the six halls',()=>{
 const {f,r,move}=stage()
 assert.deepEqual(origin89,[232,.155,10.34])
 assert(!cast(r,world(211.81,1.53,0),world(257.69,1.53,0)))
 for(const level of [0,1]){
  move(1,{level,wet:false})
  const y=level*4.4
  for(const x of [224.02,225,225.98]){
   const entry=cast(r,world(x,y+1.56,.04),world(x,y+1.56,-9.843))
   assert.equal(!!entry,!!level)
  }
  for(const x of [223.92,226.08])assert(cast(r,world(x,y+1.51,.06),world(x,y+1.51,-2.07)))
  for(const z of [-7.986,-6.5,-5.014])assert(!cast(r,world(220.51,y+1.572,z),world(251.489,y+1.572,z)))
  for(const x of [232,244])for(const z of [-8.076,-4.932])assert(cast(r,world(x-.33,y+1.52,z),world(x+.33,y+1.52,z)))
  for(const x of [225,236,241,248])for(const z of [-3.14,-6.45,-10.28]){
   const hit=cast(r,world(x,y+.148,z),world(x,y-.138,z))
   near(hit.point.y,origin89[1]+y,.015)
  }
 }
 f.dispose()
})

test('Per-instance geometry leaves the pier, the divided floor plates and both lift sills clear',()=>{
 const {f,r,move}=stage()
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 for(let selected=0;selected<=1;selected++){
  move(1.23,{wet:false,level:selected,door:1,decision:4})
  const inv=r.matrixWorld.clone().invert()
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const g=o.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   for(let i=0;i<(o.count??1);i++){
    m.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(i,a);m.multiply(a)}
    b.copy(g.boundingBox).applyMatrix4(m)
    const {x,y,z}=b.min,{x:X,y:Y,z:Z}=b.max
    const blocks=(l,r,a,b)=>x<r&&X>l&&z<b&&Z>a
    for(let level=0;level<2;level++){
     if(y>=4.4*level+2.207||Y<=4.4*level+.019)continue
     if(!level){
      assert(!blocks(212,257.84,-1.29,1.29),o.name)
      assert(!blocks(224.001,225.999,-2.11,0),o.name)
     }
     const wall=[232,244].some(px=>x>px-.12&&X<px+.12&&(z>=-5.001||Z<=-7.999))
     if(!wall)assert(!blocks(220.45,251.55,-10.9,-2.1),o.name)
     if(level===selected)assert(!blocks(235.001,236.999,-14.485,-10.733),o.name)
    }
   }
  })
 }
 f.dispose()
})

test('Service lift travels through the shaft and both leaf sets align only at the occupied floor',()=>{
 const {f,r,get,move}=stage()
 const cabin=get('Service lift')
 const blocked=(j,dx,z1=-11.413,z2=-12.629)=>!!cast(r,world(236+dx,j*4.4+1.53,z1),world(236+dx,j*4.4+1.53,z2))
 for(let k=0;k<=16;k++){
  const height=4.4*k/16,level=height>=2.2?1:0
  move(k,{height,level,door:1})
  near(cabin.position.y,height)
  near(r.userData.height,height)
  const deck=cast(r,world(236,height+.37,-13.3),world(236,height-.129,-13.3))
  near(deck.point.y,height+origin89[1])
  for(let j=0;j<2;j++)assert.equal(blocked(j,.012),k!==16*j)
 }
 for(const level of [0,1]){
  move(0,{level,door:0})
  assert(blocked(level,.093,-11.66,-12.01))
  assert(blocked(level,.093,-12.011,-12.6))
  move(1,{level,door:.5})
  assert(!blocked(level,.482))
  assert(blocked(level,.616))
  move(2,{level,door:1})
  for(const x of [-.989,-.624,.014,.626,.989])assert(!blocked(level,x))
  const y=level*4.4
  for(const z of [-11.781,-11.977,-12.086,-12.184,-12.668]){
   const hit=cast(r,world(236,y+.318,z),world(236,y-.146,z))
   near(hit.point.y,y+origin89[1],.015)
  }
 }
 f.dispose()
})

test('Six clue rays, the comb, locker number and mended cuff are unobstructed, including the combined portraits',()=>{
 const {f,r,get,move}=stage()
 for(const wet of [false,true]){
  for(let site=0;site<6;site++){
   const level=site===3||site===4?1:0
   move(1.23,{site,wet,level})
   const view=views89(site)
   const target=world([216,225,248,225,248,241][site],level*4.4+1.18,site?-11.65:1.76)
   near(target.distanceTo(new T.Vector3(...view.target)),0)
   assert.equal(lens(r,view).object.userData.site,site)
   assert.equal(r.userData.site,site)
  }
  for(const [site,name] of [[1,'Dora Webb'],[4,'Tomas Reed']]){
   const head=get(name+' / head')
   move(1.23,{site:-1,wet})
   const rest=head.rotation.x
   move(1.23,{site,wet})
   assert(rest-head.rotation.x>.151)
   const v=portraits89[site]
   const hit=lens(r,v,head.getWorldPosition(new T.Vector3()))
   assert.equal(hit.object.parent,head)
   assert.equal(lens(r,v,new T.Vector3(...views89(site).target)).object.userData.site,site)
  }
 }
 const comb=get('Chipped green comb')
 for(const i of [3,8,9,10,11,12,19]){
  const aim=comb.localToWorld(new T.Vector3(.016*(i-12.5),-.046,.005))
  assert.equal(lens(r,views89(1),aim).object.parent===comb,i!==9&&i!==10)
 }
 assert.equal(lens(r,views89(2),world(248,1.712,-11.25)).object.material.name,'Dulled gilt')
 assert.equal(lens(r,views89(2),world(248.308,.812,-11.355)).object.parent.name,'Locker 14 / garment')
 assert.equal(views89(-1),null)
 f.dispose()
})

test('All three selector keys can be targeted and the live pressure gauge tracks the selected temperature',()=>{
 const {f,r,get,move,mat}=stage()
 for(let index=0;index<3;index++){
  move(1.16,{level:1,site:3,index})
  near(get('Selector needle').position.x,.314*(index-1))
  const gauge=get('Pressure hand').rotation.z
  near(gauge,.884-.916*index,.11)
  for(const [i,label] of ['COLD','WARM','HOT'].entries()){
   const key=get(label)
   assert.equal(mat(label+' lamp').color.r>1,i===index)
   assert.equal(key.position.z<.18,i===index)
   const hit=lens(r,views89(3),key.localToWorld(new T.Vector3(.018,0,.063)))
   assert.equal(hit.object.parent,key)
   assert.equal(hit.object.userData.index,i)
   assert.equal(hit.object.userData.site,3)
  }
 }
 f.dispose()
})

test('Towel outcomes, steam, moving water and rain survive restoration. Releasing twice disposes GPU objects once',()=>{
 const {f,r,get,move,mat}=stage()
 const water=get('Plunge water').geometry.attributes
 const first=water.position.array[355],s=get('Vapour 0').position.y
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
 assert(draws<290&&tris>115000&&tris<232000)
 for(const decision of [4,2,3,1,0]){
  move(12-decision,{decision,site:5,wet:!!decision})
  assert.equal(get('White towel').visible,decision===1)
  assert.equal(mat('Towel lamp').color.r>1,decision===2)
  assert.equal(get('Green tally').visible,decision===3)
  assert.equal(get('Hot towel').visible,decision===4)
  assert.equal(get('Hatch leaf').rotation.x<-.81,decision===4)
  assert.equal(lens(r,views89(5)).object.userData.site,5)
  assert.equal(get('Rain on pier').visible,!!decision)
 }
 // Look through the pane above the safety rail. Both glass and the
 // moving surface must be on the ray, with no opaque wall between them.
 const origin=world(228.84,1.61,-10.267)
 const toward=world(229.333,-.119,-14.42).sub(origin)
 const ray=new T.Raycaster(origin,toward.clone().normalize(),.02,toward.length()+.12)
 const hits=ray.intersectObject(r,true).filter(hit=>visible(hit.object))
 const surface=hits.findIndex(hit=>hit.object.name==='Plunge water')
 assert(surface>0)
 assert.equal(hits[0].object.material.name,'Misted glass')
 assert(hits.slice(0,surface).every(hit=>hit.object.material.transparent))
 assert(first!==water.position.array[355])
 assert(s!==get('Vapour 0').position.y)
 let released=0
 for(const asset of assets)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,assets.size)
 assert.equal(r.parent,null)
 f.update(80)
 assert.equal(r.children.length,0)
})
