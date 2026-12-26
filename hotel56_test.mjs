import assert from 'node:assert/strict'
import * as T from 'three'
import {floor54} from './baths54.js'
import {makeHotel56,floor56,links56,points56,hotelViews56,porter56} from './hotel56.js'

for(const bad of ['0',null,NaN,Infinity,-Infinity,false]){
 assert(floor56(bad,-41)===null&&floor56(1528,bad)===null)
 assert(floor56(1526,-45.7,bad)===null)
}
for(const bad of [-1,.5,3])assert(floor56(1526,-45.7,bad)===null)
for(let j=0;j<3;j++){
 for(const key of ['desk','press','room','lift']){
  const p=points56[key],view=hotelViews56[key]
  assert(view.length===7&&view.every(Number.isFinite)&&view[6]>12&&view[6]<79)
  assert(floor56(p.x,p.z,p.level)===12.27+4*p.level)
  assert(links56.some(n=>n.x===p.x&&n.z===p.z&&n.level===p.level))
 }
 assert(floor56(1534.5,-48.5,j)===12.27+4*j)
 assert(floor56(1533.6,-46.8,j)===null)
 assert(floor56(1535.49,-46.83,j)===null)
 assert(floor56(1534.5,-50.29,j)===null)
 assert(floor56(1526,-47.1,j)===null)
}
assert(floor56(porter56.x,porter56.z)===null)
for(const z of [-38.72,-37.27,-35.97]){
 assert(floor56(1517.04,z)===12.27)
 assert(floor54(1517.04,z)===12.27)
}
assert(floor56(1525.5,-37.27,2)===20.27)
assert(floor56(1525.5,-37.27,1)===null)
assert(floor56(1525.5,-39.33,2)===20.27)
assert(floor56(1528,-39.33)===12.27)
assert(floor56(1528,-39.33,1)===null)
assert(floor56(1528,-39.33,2)===null)
const seen=new Set(),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let samples=0,grid=0
const sight=(a,b)=>{
 if(a.level!==b.level)return false
 const count=Math.max(1,Math.ceil(dist(a,b)/.028))
 for(let i=0;i<=count;i++){
  samples++
  const u=i/count
  if(floor56(a.x+(b.x-a.x)*u,a.z+(b.z-a.z)*u,a.level)===null)return false
 }
 return true
}
for(const p of links56)assert(floor56(p.x,p.z,p.level)===12.27+4*p.level,JSON.stringify(p))
for(let level=0;level<=2;level++){
 const nodes=links56.filter(n=>n.level===level)
 const cabin=nodes.find(n=>n.x===points56.lift.x&&n.z===points56.lift.z)
 const reached=new Set([cabin])
 for(const a of reached)for(const b of nodes)if(!reached.has(b)&&sight(a,b))reached.add(b)
 for(const node of nodes)assert(reached.has(node),'Isolated '+JSON.stringify(node))
 seen.add(cabin)
 for(let i=0;i<=100;i++)for(let j=0;j<=86;j++){
  const p={x:1517+i*.2,z:-53+j*.2,level}
  if(floor56(p.x,p.z,level)===null)continue
  grid++
  const nearest=[...nodes].sort((a,b)=>dist(a,p)-dist(b,p))
  assert(nearest.some(n=>sight(n,p)),'Unlinked '+JSON.stringify(p))
 }
}
assert(seen.size===3)
console.log('Merrow walking graph',{samples,grid,count:links56.length})
const {root,step,dispose}=makeHotel56()
const named=s=>root.getObjectByName('Merrow / '+s)
const pieces=new Set(),released=new Set()
let draws=0,instances=0
root.traverse(g=>{
 if(!g.isMesh)return
 draws++
 pieces.add(g.geometry);pieces.add(g.material)
 if(g.material.map)pieces.add(g.material.map)
 if(g.isInstancedMesh){
  assert(g.instanceMatrix.array.every(Number.isFinite))
  assert(g.instanceColor.array.every(Number.isFinite))
  instances+=g.count;pieces.add(g)
 }
})
assert(draws<96&&instances>1250)
for(const title of ['NIGHT DESK','206','POST','MERROW','1   LAUNDRY'])assert(root.userData.labels.includes(title))
for(let j=0;j<3;j++){
 for(const d of [0,.5,1]){
  step(j,{height:j,door:d,level:j,occupied:true})
  for(let k=0;k<3;k++){
   const gap=named('Landing '+k+' R').position.x-named('Landing '+k+' L').position.x-1.053
   assert(Math.abs(gap-(j===k?d*2.102:0))<.002)
   assert(named('Car here '+k).visible===(d===1&&j===k))
  }
 }
}
for(let i=1;i<40;i++){
 const at=i/20
 step(i*.08,{height:at,door:0,level:0,occupied:true,weather:i%5})
 assert(Math.abs(named('Lift cabin').position.y-4*at)<1e-7)
 for(let j=0;j<3;j++)assert(!named('Car here '+j).visible)
}
const choices=['repair','store','send','']
for(const choice of choices){
 step(.58,{choice,token:choice?'cloth':''})
 const states=['Fresh linen','Locked drawer','Postal sack']
 states.forEach((s,i)=>assert(named(s).visible===(choice===choices[i])))
 assert(named('Counterfoil').visible===!!choice)
}
// Rasterize solid instances at shoulder clearance. Skip decorative lighting
// planes, the roof signs and deck skins. Only test the docked level.
for(let j=0;j<3;j++){
 step(0,{height:j,level:j,door:1})
 root.updateMatrixWorld(true)
 root.traverse(g=>{
  if(!g.isInstancedMesh||g.material.isShaderMaterial)return
  g.geometry.computeBoundingBox()
  for(let i=0;i<g.count;i++){
   const m=new T.Matrix4()
   g.getMatrixAt(i,m)
   const b=g.geometry.boundingBox.clone().applyMatrix4(m.premultiply(g.matrixWorld))
   if(b.max.y<=12.337+4*j||b.min.y>=14.07+4*j)continue
   b.expandByVector(new T.Vector3(.19,0,.19))
   for(let x=b.min.x;x<=b.max.x;x+=.07)for(let z=b.min.z;z<=b.max.z;z+=.07)
    assert(floor56(x,z,j)===null,[g.name,i,j,x,z].join(' '))
  }
 })
}
for(const p of pieces)p.addEventListener('dispose',()=>{assert(!released.has(p));released.add(p)})
dispose();dispose();step(1)
assert(root.children.length===0&&pieces.size===released.size)
console.log('Merrow lift, props and resource lifecycle',{draws,instances,assets:pieces.size})
