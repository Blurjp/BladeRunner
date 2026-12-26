import assert from 'node:assert/strict'
import * as T from 'three'
import {floor50,makeBerth50,points50} from './berth50.js'
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,[a,b])
const D=-6.9,centres=[12.275,15.725,19.175,22.625,26.075,29.525]
function segment(x,z,u,v){
 const steps=Math.ceil(Math.hypot(u-x,v-z)/.017)
 for(let j=0;j<=steps;j++){
  const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps
  assert.equal(floor50(a,b),D,a+', '+b)
 }
}
for(const p of Object.values(points50))assert.equal(floor50(p.x,p.z),D)
segment(26,-36.973,26,points50.walk.z)
for(let j=0;j<6;j++){
 const x=centres[j],p=points50['flat'+(j+1)]
 assert.equal(p.x,x);assert.equal(p.yaw,0)
 segment(26,points50.walk.z,x,points50.walk.z)
 segment(x,points50.walk.z,p.x,p.z)
 for(const dx of [-.46,.46])segment(x+dx,-42.95,x+dx,-48.64)
 for(const [u,z] of [[1.18,-44.35],[-1.22,-47.55],[1.18,-47.85],[0,-49.74],[1.61,-48.93]])
  assert.equal(floor50(x+u,z),null)
}
for(const [x,z] of [[24,-39],[27.64,-39],[11,-41.5],[12.23,-52],[NaN,-42.65],[26,NaN],[Infinity,-39]])assert.equal(floor50(x,z),null)

const labels=[]
globalThis.document={createElement:()=>({getContext:()=>({
 fillText:text=>labels.push(text),save(){},restore(){},translate(){},fillRect(){}
})})}
const b=makeBerth50(T)
delete globalThis.document
const {root,items}=b
const lookup=name=>{
 const o=root.getObjectByName(name);assert.ok(o,name);return o
}
assert.equal(labels.filter(l=>l==='SEALED').length,6)
assert.equal(labels.filter(l=>l==='AT HOME').length,6)
assert.ok(labels.some(l=>l.includes('RADIO REPAIR')))
assert.ok(labels.some(l=>l.includes('TIDE WATCH')))
assert.equal(items.length,6)
for(let i=0;i<6;i++){
 close(items[i].position.x,centres[i]);close(items[i].position.y,-6.046)
 close(items[i].position.z,-49.74)
 assert.ok(items[i].children.length>0)
}
const seals=lookup('Six seals / belongings access')
const occupied=lookup('House lights / occupied')
const supply=lookup('Supply spindle'),takeup=lookup('Take-up spindle')
const pennants=lookup('Weather / laundry tags')
assert.equal(items[2],lookup('Voice tape'))
assert.equal(items[5],lookup('Tide notebook'))
items[2].visible=items[5].visible=false
for(let i=1;i<=60;i++){
 const sealed=i<=30
 b.update(i/31,{sealed,wind:.65,rain:.29})
 assert.equal(seals.visible,sealed);assert.equal(occupied.visible,!sealed)
 assert.equal(items[2].visible,false);assert.equal(items[5].visible,false)
 close(-lookup('Minute hand').rotation.z*60/(2*Math.PI),17)
 close(-lookup('Hour hand').rotation.z*12/(2*Math.PI),3+17/60)
 assert.ok(supply.rotation.z<0&&takeup.rotation.z<supply.rotation.z)
}
assert.ok(Math.abs(pennants.rotation.x)>.05)
// Project every instance onto both occupancy states. Include a 26 cm
// clearance margin for the walker. No door, furniture or railing may
// enter the walk graph at knee, shoulder or head height.

const aabb=new T.Box3(),m=new T.Matrix4()
function collisions(b,radius=.26){
 const obstacles=[]
 b.root.updateMatrixWorld(true)
 b.root.traverse(node=>{
  if(!node.isInstancedMesh)return
  node.geometry.computeBoundingBox()
  for(let i=0;i<node.count;i++){
   node.getMatrixAt(i,m);m.premultiply(node.matrixWorld)
   aabb.copy(node.geometry.boundingBox).applyMatrix4(m)
   const {min:l,max:r}=aabb
   if(l.y> -5.04||r.y< -6.803)continue
   let overlap=false
   for(let x=l.x-radius;x<r.x+radius;x+=.038)for(let z=l.z-radius;z<r.z+radius;z+=.038){
    const y=floor50(x,z)
    if(y!==null)overlap=true
   }
   if(overlap)obstacles.push([node.name,[l.x,l.y,l.z,r.x,r.y,r.z].map(t=>+t.toFixed(2))])
  }
 })
 return obstacles
}
assert.deepEqual(collisions(b),[])
const resources=new Set(),freed=new Set()
let draws=0,count=0,triangles=0
root.traverse(o=>{
 if(!o.isMesh)return
 draws++;count+=o.count??1
 triangles+=(o.count??1)*o.geometry.index.count/3
 if(o.isInstancedMesh){
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  assert.ok(o.instanceColor.array.every(Number.isFinite))
  resources.add(o)
 }
 resources.add(o.geometry);resources.add(o.material)
 if(o.material.map)resources.add(o.material.map)
})
assert.ok(draws<=92&&count<3300&&triangles<110000)
for(const o of resources)o.addEventListener('dispose',()=>freed.add(o))
new T.Scene().add(root)
b.dispose();b.dispose();b.update(5)
assert.equal(root.parent,null);assert.equal(root.children.length,0)
assert.equal(freed.size,resources.size)
const headless=makeBerth50(T);headless.update(0);headless.dispose()
console.log({draws,count,triangles,labels:labels.length,freed:freed.size})
