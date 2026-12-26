import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const read=f=>fs.readFileSync(f+'.js','utf8')
const {railPath31,guideway31}=new Function('T',read('guideway31')+'\nreturn {railPath31,guideway31}')(T)
const makeLower=new Function('T',read('viaduct29')+'\nreturn viaduct29')(T)
const {route28,parcel28}=new Function('two24',read('city28')+'\nreturn {route28,parcel28}')(x=>String(x))
const landmark=new Function('T',read('landmark28')+'\nreturn landmark28')(T)
const path=railPath31(),Y=path.floor,pt=path.point
const near=(x,y,t=.000001)=>assert(Math.abs(x-y)<=t,x+' is not close to '+y)
const sc=new T.Scene(),r={sc,d:{x:46,z:98,y:79},time:0}
const guide=guideway31(r,path),other=makeLower(r)
near(path.length,4256-12*path.radius+3*Math.PI*path.radius)
const entries=[[224,-168,-1],[560,56,-1],[-672,-504,1]]
for(let j=0;j<3;j++){
 const s=path.stops[j],[x,z,turn]=entries[j]
 for(let k=-50;k<=50;k++){
  const a=pt(s+k);near(a.x,x-k*turn);near(a.z,z);near(a.yaw,turn*Math.PI/2)
 }
 for(let n=-9;n<10;n++){
  const a=pt(s+n*path.length);near(a.x,x);near(a.z,z)
 }
}
for(let p of path.parts){
 const a=pt(p.start+1e-6),b=pt(p.start-1e-6)
 near(Math.cos(a.yaw),Math.cos(b.yaw))
 near(Math.sin(a.yaw),Math.sin(b.yaw))
 near(Math.hypot(a.x-b.x,a.z-b.z),2e-6,1e-8)
}
let triangles=0
for(let o of guide.root.children){
 assert(o.isMesh)
 const g=o.geometry
 triangles+=g.index.count/3*(o.count||1)
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 assert(g.index.array.every(n=>n<g.attributes.position.count))
 if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite))
}
for(const [x,z] of guide.piers){
 assert(guide.hit(x,.2,z,.05,.05,1.6))
 assert(guide.hit(x,43,z,.05,.05,1.6))
 assert(!other.hit(x,0,z,2.83,2.83,58),'Legacy track conflict '+x+' '+z)
 assert(path.stops.every(s=>Math.hypot(x-pt(s).x,z-pt(s).z)>=40))
}
for(const [x,z] of guide.signals)assert(guide.hit(x,Y+1,z,.1,.1,.5))
for(const [x,z] of route28){
 assert(!guide.hit(x*112,0,z*112+20,.38,.38,1.95))
 assert(!guide.hit(x*112,0,z*112+54,26,25,18))
}
const bounds=route28.map((_,i)=>{
 const model=landmark(i),bs=model.bounds
 model.dispose();return bs
})
// Sweep a square enclosing every vehicle's short-axis allowance along the
// actual rail, and verify that rails do not pass through another building.
let samples=0
for(let s=0;s<path.length;s+=.25){
 const {x,z,yaw}=pt(s),q=pt(s+.01)
 near((q.x-x)/.01,-Math.sin(yaw),.00011)
 near((q.z-z)/.01,-Math.cos(yaw),.00011)
 assert(guide.hit(x,Y-3,z,.01,.01,1))
 assert(!guide.hit(x,Y,z,1.93,1.93,3.01),'Vehicle clearance at '+s)
 assert(!other.hit(x,Y-3.89,z,2.93,2.93,7.04),'Lower track clearance at '+s)
 const p=parcel28(Math.round(x/112),Math.round(z/112))
 const dx=x-p.x,dz=z-p.z
 if(p.id===-1)assert(Math.abs(dx)>39.66||Math.abs(dz)>32,'Secondary lot conflict '+dx+' '+dz)
 else for(const [u,v,w,d,high,low] of bounds[p.id]){
  if(high<Y-3.89||low>Y+3.01)continue
  assert(Math.abs(dx-u)>w+3||Math.abs(dz-v)>d+3,'Landmark conflict '+p.id)
 }
 samples++
}
// Verify the top of the steel rail against the S series running gear,
// including actual triangle winding and the small chord sag in curves.
const skin=guide.root.children.find(o=>o.name.startsWith('Continuous'))
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.2)
for(let s=1;s<path.length;s+=23.4){
 const {x,z,yaw}=pt(s)
 for(let gauge of [-.85,.85]){
  ray.ray.origin.set(x+Math.cos(yaw)*gauge,Y,z-Math.sin(yaw)*gauge)
  const hits=ray.intersectObject(skin,false)
  assert(hits.length>0,'Wheel over rail head at '+s)
  near(hits[0].distance,1.056,.00001)
 }
}
guide.dispose();other.dispose();assert.equal(sc.children.length,0)
console.log('PASS',samples,'quarter-metre samples,',guide.piers.length,'piers,',guide.signals.length,'beacons,',triangles,'triangles')
