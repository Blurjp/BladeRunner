import assert from 'node:assert/strict'
import * as T from 'three'
import {makePier51,walkPier51} from './pier51.js'
import {makeGallery52,rooms52,views52,props52,walkGallery52,
 floors52,shaft52,firstLift52,callLift52,rideLift52,stepLift52,validLift52,liftY52} from './gallery52.js'
const positions=Object.values(rooms52)
const levels=floors52
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b)
const copy=a=>JSON.parse(JSON.stringify(a))
assert.deepEqual(levels,[2.1,6.5,10.9])
assert.deepEqual(props52.operator,{x:1494.38,y:6.5,z:17.05})
assert.deepEqual(props52.panel,{x:1492.1,y:6.5,z:17.05})
for(const [k,p] of Object.entries(rooms52)){
 assert.equal(p.y,levels[p.level])
 assert.ok(walkGallery52(p.level,p.x,p.z,firstLift52()),k)
}
for(const [k,v] of Object.entries(views52)){
 assert.equal(v.length,7,k)
 assert.ok(v.every(Number.isFinite),k)
 assert.ok(v[6]>=24&&v[6]<=68,k)
}
assert.equal(walkGallery52(0,NaN,13),false)
assert.equal(walkGallery52(0,1488,Infinity),false)
for(const [x,z] of [[1487.5,8.4],[1487.5,9.85],[1492.1,17],[1494.38,17.5],[1481,13]])assert.equal(walkGallery52(1,x,z,firstLift52()),false)
assert.ok(!walkGallery52(2,1490.6,19.1,firstLift52()))
assert.ok(!walkGallery52(0,1494.56,20.1,firstLift52()))
for(let j=0;j<150;j++)assert.ok(walkGallery52(0,1477.41+.05*j,13,firstLift52()))
// One-fifth-metre four-connected reachability with fractional samples
// at each edge. A closed lift door must never act as a shortcut.
function traverse(level){
 const s=firstLift52();s.level=s.target=level
 const key=(x,z)=>Math.round(x*5)*512+Math.round(z*5)
 const todo=[[1487.6,8.4]],seen=new Set()
 seen.add(key(1487.6,8.4))
 for(let i=0;i<todo.length;i++){
  const [x,z]=todo[i]
  for(const [dx,dz] of [[-.2,0],[.2,0],[0,-.2],[0,.2]]){
   const u=x+dx,v=z+dz,k=key(u,v)
   if(seen.has(k)||!walkGallery52(level,u,v,s)||!walkGallery52(level,x+dx*.5,z+dz*.5,s))continue
   seen.add(k);todo.push([u,v])
  }
 }
 for(const p of positions)if(level===p.level)assert.ok(seen.has(key(p.x,p.z)),JSON.stringify(p))
 if(!level)assert.ok(seen.has(key(1477.6,13)))
 for(const [x,z] of [[1485,14],[1494,14],[1495,21],[1487,23]])assert.ok(seen.has(key(x,z)),level+' '+x+' '+z)
 assert.ok(todo.length>2600)
 return seen.size
}
const reached=[0,1,2].map(traverse)
let rides=0,frames=0
for(const from of [0,1,2])for(const to of [0,1,2])for(const ride of [true,false]){
 const s=firstLift52();s.level=s.target=from
 assert.ok(validLift52(s))
 assert.ok(walkGallery52(from,shaft52.x,shaft52.z,s))
 const start=ride?rideLift52:callLift52
 if(from===to){assert.equal(start(s,to),false);continue}
 const h0=liftY52(s)
 assert.ok(start(s,to))
 let last=h0,steps=0
 const phases=new Set()
 while(s.phase!=='idle'&&steps++<430){
  phases.add(s.phase)
  assert.equal(s.ride,ride)
  for(const l of [0,1,2]){
   assert.equal(callLift52(s,l),false)
   assert.equal(rideLift52(s,l),false)
   assert.equal(walkGallery52(l,shaft52.x,9.77,s),false)
  }
  const dt=[.031,.021,.087,.016][steps%4]
  assert.ok(stepLift52(s,dt))
  assert.ok(validLift52(copy(s)))
  const y=liftY52(s)
  assert.ok((to-from)*(y-last)>=-1e-7)
  assert.ok(Math.abs(y-last)<3*dt+.001)
  if(s.phase==='closing')near(y,h0)
  if(s.phase==='opening')near(y,levels[to])
  last=y;frames++
 }
 assert.equal(phases.size,3)
 assert.equal(s.phase,'idle')
 assert.equal(s.ride,false)
 assert.equal(s.level,to)
 near(liftY52(s),levels[to])
 assert.ok(walkGallery52(to,shaft52.x,shaft52.z,s))
 assert.equal(walkGallery52(from,shaft52.x,shaft52.z,s),false)
 rides++
}
for(const x of [NaN,Infinity,null,undefined,-3,1.7,'0',3]){
 const s=firstLift52()
 assert.equal(rideLift52(s,x),false)
 assert.equal(callLift52(s,x),false)
 assert.deepEqual(s,firstLift52())
}
for(const patch of [{phase:'open'},{ride:true},{ride:1},{level:3},{target:-1},{target:1},
 {elapsed:.5},{elapsed:NaN},{extra:1},{phase:'moving'},{phase:'closing'},{phase:'opening',target:2}])
 assert.equal(validLift52({...firstLift52(),...patch}),false)
const hugeStep=firstLift52();rideLift52(hugeStep,2);stepLift52(hugeStep,300)
assert.deepEqual(hugeStep,{...firstLift52(),level:2,target:2})

// With Three available, project the original pier and all new fixtures
// onto each deck. Verify restoration of every rail transform on unload.
const pier=makePier51()
pier.update({x:1464.3,z:0,dock:'west',time:0},{},0)
const old=[]
pier.root.traverse(o=>{
 if(o.isInstancedMesh&&o.parent.name==='West Pier / boarding')old.push([o,o.instanceMatrix.array.slice()])
})
assert.ok(old.length)
const gallery=makeGallery52(pier.root)
assert.ok(old.some(([o,m])=>m.some((n,i)=>n!==o.instanceMatrix.array[i])))
const scene=new T.Scene()
scene.add(pier.root,gallery.root)
const m=new T.Matrix4(),box=new T.Box3()
let probes=0
function survey(level,lift){
 gallery.update(1,lift,{rain:.65},1/60)
 near(gallery.car.position.y,levels[level])
 scene.updateMatrixWorld(true)
 scene.traverseVisible(o=>{
  if(!o.isInstancedMesh)return
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,m)
   box.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))
   const {min:l,max:h}=box
   if(h.x<1477.04||l.y>levels[level]+1.86||h.y<levels[level]+.11)continue
   for(let x=Math.max(1477.33,l.x-.26);x<h.x+.26;x+=.046)for(let z=l.z-.26;z<h.z+.26;z+=.046){
    if(walkGallery52(level,x,z,lift))assert.fail(o.name+' blocks '+level+' at '+x+','+z)
   }
   probes++
  }
 })
}
for(const level of [0,1,2])survey(level,{...firstLift52(),level,target:level})
for(let j=0;j<=200;j++){
 const x=1475.84+j*.04,z=13
 assert.ok(walkPier51('west',x,z)||walkGallery52(0,x,z,firstLift52()))
}
const released=new Set(),assets=new Set()
let draws=0,instances=0
gallery.root.traverse(o=>{
 if(!o.isMesh)return
 draws++;instances+=o.count??1
 if(o.isInstancedMesh){
  assets.add(o)
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  assert.ok(o.instanceColor.array.every(Number.isFinite))
 }
 assets.add(o.geometry);assets.add(o.material)
 if(o.material.map)assets.add(o.material.map)
})
for(const o of assets)o.addEventListener('dispose',()=>released.add(o))
gallery.dispose();gallery.dispose()
assert.equal(released.size,assets.size)
assert.equal(gallery.root.parent,null)
for(const [o,matrices] of old)assert.deepEqual(o.instanceMatrix.array,matrices)
pier.dispose()
console.log('West Exchange access passed',{reached,rides,frames,probes,draws,instances,freed:released.size})
