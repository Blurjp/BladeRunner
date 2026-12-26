import assert from 'node:assert/strict'
import * as T from 'three'
import {floor53,points53} from './orchard53.js'
import {floor54,links54,points54,bathsProps54,views54,makeBaths54} from './baths54.js'

const nodes=[points53.street,...links54,...Object.values(points54)]
const floor=(x,z)=>floor54(x,z)??floor53(x,z)
for(const n of nodes)assert(Math.abs(floor(n.x,n.z)-12.27)<1e-8,JSON.stringify(n))
for(const v of [false,1e42,NaN,Infinity,-Infinity,'1497',null,undefined]){
 assert.equal(floor54(v,-37),null)
 assert.equal(floor54(1498,v),null)
}
assert.equal(floor54(1487.8,-36.87),12.27)
for(const [x,z] of [[1506,-49],[1513,-69],[1499,-47.75],[1499,-56.91],[1518,-55],[1496.9,-43.9]]){
 assert.equal(floor54(x,z),null)
}
for(const key of ['clock','rosa']){
 const p=bathsProps54[key],player=points54[key]
 assert.equal(p.x,player.x)
 assert(p.z<player.z)
}
let samples=0
function canWalk(a,b){
 const count=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.024)
 for(let i=0;i<=count;i++){
  const t=i/count
  samples++
  if(Math.abs((floor(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)??0)-12.27)>1e-8)return false
 }
 return true
}
const seen=new Set([nodes[0]])
for(const a of seen)for(const b of nodes)if(!seen.has(b)&&canWalk(a,b))seen.add(b)
assert.equal(seen.size,nodes.length)
let spots=0
// Walkers may interrupt a route, circle the pool and then rejoin a path.
// Check coverage from a grid instead of only the scripted interaction spots.
for(let i=-61;i<86;i++)for(let j=-372;j<=-180;j++){
 const p={x:1500+.2*i,z:.2*j}
 if(floor54(p.x,p.z)===null)continue
 const dist=n=>Math.abs(p.x-n.x)+Math.abs(p.z-n.z)
 const shortest=nodes.slice().sort((a,b)=>dist(a)-dist(b))
 assert(shortest.some(n=>canWalk(p,n)),JSON.stringify(p))
 spots++
}
for(const value of Object.values(views54)){
 assert(value.every(Number.isFinite)&&value.length===7)
 assert(value[6]>10&&value[6]<85)
}
const {root,step,dispose}=makeBaths54()
const assets=new Set(),released=new Set()
let draws=0,pieces=0
root.traverse(g=>{
 if(!g.isMesh)return
 draws++
 if(g.isInstancedMesh){
  assert(g.instanceMatrix.array.every(Number.isFinite))
  assert(g.instanceColor.array.every(Number.isFinite))
  pieces+=g.count
  assets.add(g)
 }
 assets.add(g.geometry);assets.add(g.material)
 if(g.material.map)assets.add(g.material.map)
})
// Check actual solids against the authored surface, including the
// full width of the time-office door and the corners of locker banks.
const pad=new T.Vector3(.19,0,.19)
root.updateMatrixWorld(true)
root.traverse(g=>{
 if(!g.isInstancedMesh)return
 g.geometry.computeBoundingBox()
 for(let i=0;i<g.count;i++){
  const m=new T.Matrix4()
  g.getMatrixAt(i,m)
  const b=g.geometry.boundingBox.clone().applyMatrix4(m.premultiply(g.matrixWorld))
  if(b.max.y<=12.335||b.min.y>14.07)continue
  b.expandByVector(pad)
  for(let x=b.min.x;x<=b.max.x;x+=.065)for(let z=b.min.z;z<=b.max.z;z+=.065)
   assert.equal(floor54(x,z),null,[g.name,i,x,z].join(' '))
 }
})
for(const a of assets)a.addEventListener('dispose',()=>{assert(!released.has(a));released.add(a)})
assert(draws<85&&pieces>2100)
const named=s=>root.getObjectByName('Lark Baths / '+s)
// The coach follows the air lane between the handrail and the lock
// house. On both legs its lateral thrust must point into the turn.
const coach=named('Lowmere night coach')
const extent=new T.Box3().setFromObject(coach)
assert(extent.max.z< -29.6&&extent.min.z> -35.5)
const local=new T.Box3()
for(const g of coach.children){
 if(!g.isMesh)continue
 if(g.isInstancedMesh){g.computeBoundingBox();local.union(g.boundingBox)}
 else {g.geometry.computeBoundingBox();local.union(g.geometry.boundingBox)}
}
const path=[]
for(let i=0;i<241;i++){
 step(i*.1)
 coach.updateMatrix()
 extent.copy(local).applyMatrix4(coach.matrix)
 assert(extent.max.z< -29.6&&extent.min.z> -35.5)
 assert(extent.min.x> -18&&extent.max.x<28)
 path.push({p:coach.position.clone(),up:new T.Vector3(0,1,0).applyQuaternion(coach.quaternion)})
}
assert(Math.max(...path.map(o=>o.p.x))-Math.min(...path.map(o=>o.p.x))>25)
for(let i=1;i+1<path.length;i++){
 const {p,up}=path[i]
 const acceleration=path[i-1].p.clone().add(path[i+1].p).addScaledVector(p,-2).multiplyScalar(100)
 acceleration.y+=9.81
 assert(up.angleTo(acceleration)<.004)
}
step(0)
const uniform=named('twenty five metres').material.uniforms
const chain=named('Inspection'),fare=named('Return'),housing=named('Fourth block')
assert(!chain.visible&&!fare.visible)
const light=root.children.find(n=>n.isPointLight&&n.position.y<1)
assert.equal(light.intensity,0)
step(14,{b:{weather:1}},{lamp54:true})
assert.equal(uniform.tide.value,14)
assert(light.intensity>.6&&uniform.lamp.value===1)
step(15,{pool54:{outcome:'relay',at:'door'}})
assert(fare.visible&&light.color.g>light.color.r&&light.intensity>0)
step(16,{pool54:{outcome:'file'}})
assert(chain.visible&&!fare.visible&&light.intensity===0)
step(16.4,{pool54:{channel:'shut',at:'mind'}})
assert(named('grille').visible)
step(16.8,{pool54:{channel:'shut',promise:'own',done:true}})
assert(!named('grille').visible&&fare.visible)
step(17,{pool54:{outcome:'quiet'}})
assert(!chain.visible&&housing.visible)
dispose()
dispose()
step(18)
assert.equal(uniform.tide.value,17)
assert.equal(assets.size,released.size)
console.log('Lark Baths passed',{spots,samples,pieces,draws,released:released.size})
