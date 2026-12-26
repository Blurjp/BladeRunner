import './wrap61.mjs'
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {firstTide53,rendezvous61,onStation61,channel51} from './tide53.mjs'
import {airPose61,passage61,cabin61,gate61,approachTime61} from './bridge61.mjs'
import {makeFerry51} from './ferry51.js'
const {makeTender61}=await import('./tender61.js')
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
assert.ok(read('hull61.mjs').includes(read('hull42.js')))
const tender=makeTender61(),{root,cabin}=tender,boat=makeFerry51(T)
const scene=new T.Scene()
scene.add(boat.root,root)
const b={...firstTide53(),...rendezvous61,auto:'home',dock:null,time:46}
const name=id=>root.getObjectByName(id)
const gate=name('Nightjar / Wren transfer span'),ramp=name('NJ07 / telescoping ramp')
const doors=[-1,1].map(side=>name('NJ07 / hatch '+side))
const point=p=>new T.Vector3(p.x,p.y,p.z)
const resource=new Set(),released=new Set()
let meshes=0,tris=0,rays=0,maxError=0
root.traverse(o=>{
 if(!o.isMesh&&!o.isPoints)return
 resource.add(o.geometry);resource.add(o.material)
 if(o.material.map)resource.add(o.material.map)
 if(o.isInstancedMesh)resource.add(o)
 for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
 if(o.isMesh){
  meshes++
  tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.isInstancedMesh?o.count:1)/3
 }
})
for(const v of resource)v.addEventListener('dispose',()=>{assert(!released.has(v));released.add(v)})
assert.ok(meshes<60&&tris<60000)
const pose=(t,wx=0)=>{
 boat.root.position.set(b.x,b.heave,b.z)
 boat.root.rotation.set(b.roll,b.heading,b.pitch,'YZX')
 boat.update(b.time,{open:t>=approachTime61?1:0,steer:0,throttle:0,speed:0,rain:b.weather,wind:b.weather})
 tender.step(b,t,wx)
 scene.updateMatrixWorld(true)
}
pose(-1)
assert.ok(!root.visible&&onStation61(b))
let previous=0,travel=0
const span=Math.hypot(1.81,.7)
for(let j=0;j<=144;j++){
 const t=j/10,a=airPose61(b,t)
 b.time=46+t
 pose(t,j%5)
 assert.ok(root.visible&&cabin.position.distanceTo(point(a))<1e-6)
 assert.ok(Math.abs(cabin.rotation.y-a.heading)<1e-6)
 assert.ok(doors[1].position.z>=previous&&Math.abs(doors[0].position.z+doors[1].position.z)<.0001)
 previous=doors[1].position.z
 assert.ok(gate.scale.z>=travel||!gate.visible)
 if(gate.visible)travel=gate.scale.z
 if(t<11.9)assert.ok(!gate.visible&&previous===0)
 if(t<13)assert.ok(!gate.visible)
 if(t<=12)assert.ok(ramp.position.x>-1.58)
 for(const lamp of [-1,1]){
  const pivot=name('Nightjar / search head '+lamp)
  const beam=pivot.children.find(x=>x.name==='Nightjar / light in mist')
  const end=beam.localToWorld(new T.Vector3(0,.5,0))
  assert.ok(Math.abs(end.y)<.16)
 }
 assert.ok(a.x>1200&&a.x<1300&&a.y<55)
 const {width,z}=channel51(a.x)
 assert.ok(Math.abs(a.z-z)+5.25<width)
 root.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
}
assert.ok(gate.visible&&previous>1.11)
assert.ok(name('Nightjar / pressure on the cut').visible)
const landed=airPose61(b,14.4)
assert.ok(gate.getWorldPosition(new T.Vector3()).distanceTo(point(landed.lip))<1e-6)
assert.ok(ramp.localToWorld(new T.Vector3(-Math.hypot(2.97,.62),0,0)).distanceTo(point(landed.lip))<.002)
// Only physical surfaces should stop the downward probe. No spray,
// glass or transparent light volumes are part of the collision hull.
const solids=[]
scene.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)solids.push(o)})
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0)
function clearance(p,description){
 assert.ok(p,description)
 ray.far=2.17
 ray.set(point(p).addScaledVector(down,-2.00),down)
 const hit=ray.intersectObjects(solids,false)[0]
 const error=Math.abs((hit?.point.y??-100)-p.y)
 assert.ok(error<.049,description+' '+error+' '+hit?.object?.name)
 maxError=Math.max(maxError,error);rays++
}
for(let i=0;i<5;i++){
 const wet=[.41,.02,.3,1,0][i],k=i*.86
 Object.assign(b,{time:61+k,weather:wet,heading:Math.PI-.017*Math.sin(k),roll:.033*Math.sin(k),
  pitch:.017*Math.cos(k),heave:.18*Math.cos(k)})
 pose(14.4,i)
 const a=airPose61(b,14.4)
 assert.ok(a.available)
 assert.ok(gate.localToWorld(new T.Vector3(0,0,span)).distanceTo(point(gate61(b)))<1e-6)
 for(const dx of [-.437,0,.437]){
  for(let j=0;j<=32;j++){
   const u=-2.8+dx,z=1.59+4.78*j/32
   clearance(passage61(b,a,u,z),'Ramp '+i+' '+dx+' '+j)
  }
 }
 for(const x of [-.98,-.62,0,.62,1.07])for(const z of [-2.18,-1.26,0,1.01,1.83]){
  const p=cabin61(a,x,z)
  if(p)clearance(p,'Onboard '+i+' '+x+' '+z)
 }
 assert.ok(!cabin61(a,0,-2.34)&&!passage61(b,a,-3.35,5))
}
for(let i=144;i>=0;i--){
 b.time+=.1;pose(i/10)
 assert.ok(doors[1].position.z<=previous)
 previous=doors[1].position.z
}
pose(-1)
assert.ok(!root.visible&&!gate.visible)
tender.dispose();tender.dispose();tender.step(b,14.4,4)
boat.dispose()
assert.equal(root.parent,null)
assert.equal(released.size,resource.size)
console.log('Nightjar transfer passed',{meshes,tris,rays,maxError,released:released.size})
