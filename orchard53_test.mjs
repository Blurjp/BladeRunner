import assert from 'node:assert/strict'
import * as T from 'three'
import * as o from './orchard53.js'

const {makeOrchard53,points53,floor53,spine53,views53,orchardProps53}=o
let samples=0
function leg(a,b){
 const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.036)
 let h=floor53(a.x,a.z)
 for(let i=0;i<=n;i++){
  const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,y=floor53(x,z)
  assert(Number.isFinite(y)&&Math.abs(y-h)<.021,JSON.stringify({a,b,x,z,y,h}))
  samples++;h=y
 }
}
for(const x of [1457.53,1458,1458.47])leg({x,z:-25.38},points53.orchard)
assert.equal(floor53(1458,-25.379),null)
for(const bad of [null,'2',NaN,Infinity,-Infinity]){
 assert.equal(floor53(bad,-30),null);assert.equal(floor53(1458,bad),null)
}
assert.equal(floor53(1458,-25.38),2.1)
assert.equal(floor53(1482.31,-46.93),null)
assert.equal(floor53(1470.14,-27.7),5.49)
assert.equal(floor53(1481.12,-46.93),22.44)
for(let i=1;i<spine53.length;i++){
 const a=points53[spine53[i-1]],b=points53[spine53[i]]
 leg(a,b);leg(b,a)
}
for(const id of ['shelter','store']){
 const dest=points53[id],door={x:dest.x,z:-36.87}
 leg(points53.street,door);leg(door,dest)
}
leg(points53.landing,points53.watch)
for(let j=1;j<=11;j++)leg(points53.nursery,points53['bay'+j])
assert(Math.abs(orchardProps53.table.y-23.34)<1e-7)
const key=(u,v)=>u*2048+v
const seen=new Set([0]),queue=[[0,0]]
for(let j=0;j<queue.length;j++){
 const [u,v]=queue[j]
 for(const [a,b] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
  const k=key(a,b)
  if(seen.has(k)||floor53(1458+.125*a,-26+.125*b)===null)continue
  seen.add(k);queue.push([a,b])
 }
}
for(const [id,{x,z}] of Object.entries(points53)){
 assert(seen.has(key(Math.round((x-1458)*8),Math.round((z+26)*8))),id)
 assert.equal(views53[id].length,7);assert(views53[id].every(Number.isFinite))
}
const model=makeOrchard53(),find=k=>model.root.getObjectByName(k)
const released=new Set(),assets=new Set(),testColor=new T.Color()
const lamps=find('Orchard Rise / eleven answering windows')
let draws=0,instances=0
model.root.traverse(g=>{
 if(!g.isMesh)return
 draws++
 if(g.isInstancedMesh){
  instances+=g.count
  assert(g.instanceMatrix.array.every(Number.isFinite))
  assert(g.instanceColor.array.every(Number.isFinite))
  assets.add(g)
 }
 assets.add(g.material);assets.add(g.geometry)
 if(g.material.map)assets.add(g.material.map)
})
assert(draws<108)
assert(instances>1600&&instances<5500)
for(const a of assets)a.addEventListener('dispose',()=>released.add(a))
for(const outcome of ['boat','stay','lease',null])for(const lit of [0,1,5,10,11]){
 model.update(4.3,{rain:.3,wind:.57,outcome,lit})
 for(const id of ['boat','stay','lease'])assert.equal(find('Orchard / '+id).visible,outcome===id)
 assert.equal(find('Nursery / rooted stock').visible,outcome!=='boat')
 for(let i=0;i<11;i++){
  lamps.getColorAt(i,testColor)
  assert.equal(testColor.r>1,outcome!=='boat'&&i<lit)
 }
}
model.dispose();model.dispose()
assert.equal(released.size,assets.size)
const clearance=(function(T,o){
const model=o.makeOrchard53(),{floor53}=o
model.update(2,{outcome:'lease'});model.root.updateMatrixWorld(true)
const m=new T.Matrix4(),inv=new T.Matrix4(),box=new T.Box3(),r=new T.Ray(),v=new T.Vector3(),u=new T.Vector3()
let hits=[],count=0
model.root.traverseVisible(g=>{
 if(!g.isInstancedMesh)return
 if(!g.geometry.boundingBox)g.geometry.computeBoundingBox()
 for(let i=0;i<g.count;i++){
  g.getMatrixAt(i,m);m.premultiply(g.matrixWorld);inv.copy(m).invert()
  box.copy(g.geometry.boundingBox).applyMatrix4(m)
  const {min:l,max:h}=box
  let bad=false
  for(let x=l.x-.20;x<h.x+.2&&!bad;x+=.064)for(let z=l.z-.20;z<h.z+.2;z+=.064){
   const y=floor53(x,z)
   if(y===null||l.y>y+1.80||h.y<y+.244)continue
   count++
   const X=Math.max(l.x+.001,Math.min(h.x-.001,x)),Z=Math.max(l.z+.001,Math.min(h.z-.001,z))
   r.origin.set(X,y+1.82,Z).applyMatrix4(inv)
   r.direction.set(0,-1,0).transformDirection(inv)
   if(r.intersectBox(g.geometry.boundingBox,v)&&v.applyMatrix4(m).y>=y+.232){
    hits.push([g.name,i,x.toFixed(2),z.toFixed(2),l.x.toFixed(2),l.z.toFixed(2),l.y.toFixed(2),y.toFixed(2)])
    bad=true;break
   }
  }
 }
})
model.dispose()
return {count,len:hits.length,hits:hits.slice(0,25)}
})(T,o)
assert.equal(clearance.len,0,JSON.stringify(clearance.hits))
console.log('Orchard Rise passed',{samples,reachable:seen.size,probes:clearance.count,draws,instances,released:released.size})
