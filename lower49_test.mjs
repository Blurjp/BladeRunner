import assert from 'node:assert/strict'
import * as T from 'three'
import {makeApron48} from './apron48.js'
import {makeLower49,points49,floor49} from './lower49.js'
import {destination49,path49,ray49} from './paths49.mjs'
const apron=makeApron48(T)
const labels=[]
globalThis.document={createElement:()=>({getContext:()=>({
 fillText:text=>labels.push(text),save(){},restore(){},translate(){},fillRect(){}
})})}
const lower=makeLower49(T)
delete globalThis.document
for(const name of ['NIGHT KITCHEN','PUMP ROOM','LINEN EXCHANGE','LOWER STREET','LIFT   02','CHECK POCKETS'])assert.ok(labels.includes(name),name)
const {root,doorPanel,liftCar}=lower
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' != '+b)
for(const [k,p] of Object.entries(points49)){
 const h=['stairs','top','liftTop'].includes(k)?0:-6.9
 assert.equal(floor49(p.x,p.z),h,k)
}
for(const [x,z] of [[17,-24.88],[17,-24],[26.7,-24.66],[40.7,-26],[24,-26],[15,-30.2],[49.5,-6.5],[45.71,-28.8],[21.5,-23],[34,-25],[13,-38],[NaN,-26],[14,Infinity]])assert.equal(floor49(x,z),null,[x,z].join(','))
for(let i=1;i<=1600;i++){
 const y=floor49(44.5,-8-i*.01),prev=floor49(44.5,-8-(i-1)*.01)
 assert.ok(y<=prev&&prev-y<.005)
}
for(const [start,end,open] of [['top','liftTop',false],['top','door',false],['liftBottom','door',false],['door','street',true],['street','pump',true],['pump','laundry',true],['laundry','kitchen',true],['kitchen','top',true]]){
 let a=destination49(start)
 const b=destination49(end),path=path49(a,b,open)
 assert.ok(path?.length,start+' to '+end)
 for(const p of path){assert.ok(ray49(a,p,open));a=p}
 assert.equal(a.x,b.x);assert.equal(a.z,b.z)
}
assert.equal(path49(destination49('door'),destination49('street'),false),null)
const key=new T.Vector3(.97,1.08,.18)
doorPanel.localToWorld(key)
near(key.x,45.47);near(key.y,-5.82);near(key.z,-28.32)
for(const n of [0,.27,.5,.83,1]){
 lower.update(n*4,{door:n,lift:n,wind:n,rain:n})
 near(liftCar.position.y,-6.9*n);near(doorPanel.position.x,44.5+2.64*n)
}
// Project open-gate architecture and the existing pier onto walking space.
// Keep out of the stair nosing and use an adult's full standing height.

const aabb=new T.Box3(),m=new T.Matrix4()
for(const a of [lower,apron]){
 const obstacles=[]
 a.root.updateMatrixWorld(true)
 a.root.traverse(node=>{
  if(!node.isInstancedMesh)return
  node.geometry.computeBoundingBox()
  for(let i=0;i<node.count;i++){
   node.getMatrixAt(i,m);m.premultiply(node.matrixWorld)
   aabb.copy(node.geometry.boundingBox).applyMatrix4(m)
   const {min:l,max:r}=aabb
   if(l.y>1.86||r.y< -6.8||r.x<12||l.x>51||r.z< -37.11||l.z> -2.11)continue
   let overlap=false
   for(let x=Math.max(l.x,12)+.001;x<Math.min(r.x,51);x+=.127)for(let z=Math.max(l.z,-37.11)+.001;z<Math.min(r.z,-2.1);z+=.127){
    const y=floor49(x,z)
    if(y!==null&&r.y>y+.104&&l.y<y+1.86)overlap=true
   }
   if(overlap)obstacles.push([node.name,[l.x,l.y,l.z,r.x,r.y,r.z].map(t=>+t.toFixed(2))])
  }
 })
 assert.deepEqual(obstacles,[])
}
const resources=new Set(),freed=new Set()
let instances=0,batches=0
root.traverse(n=>{
 if(!n.isMesh)return
 batches++;instances+=n.count??1
 if(n.isInstancedMesh)resources.add(n)
 resources.add(n.geometry);resources.add(n.material)
 if(n.material.map)resources.add(n.material.map)
})
assert.ok(batches<=70&&instances<4000)
for(const o of resources)o.addEventListener('dispose',()=>freed.add(o))
new T.Scene().add(root)
lower.dispose();lower.dispose();apron.dispose()
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(freed.size,resources.size)
console.log({batches,instances,labels:labels.length,freed:freed.size})
