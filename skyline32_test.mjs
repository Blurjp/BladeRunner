// Exercise the generator in the V32 build, or inline the two construction
// inserts in a clean checkout before a full game build.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
const read=path=>fs.readFileSync(new URL('./'+path,import.meta.url),'utf8')
const marker=' for(const [group,pool] of batches)for(const [mat,buf] of pool){'
const base=read('landmark28.js')
assert(base.includes(marker))
const body=base.replace(marker,read('skyline32.js')+'\n'+marker)
const model=new Function('T',body+'\nreturn landmark28')(T)
const old=new Function('T',base+'\nreturn landmark28')(T)
const stats={triangles:0,added:0,calls:0,mechanisms:0}
function inspect(root,step,bounds,height,id){
 const V=new T.Vector3(),points=[]
 let calls=0,tris=0
 root.updateMatrixWorld(true)
 root.traverse(m=>{
  if(!m.isMesh)return
  calls++
  const {attributes:a,index}=m.geometry
  for(const attr of Object.values(a))assert(attr.array.every(Number.isFinite))
  assert(index.array.every(k=>k<a.position.count))
  tris+=index.count/3
  for(let k=0;k<a.position.count;k++){
   V.fromBufferAttribute(a.normal,k)
   assert(Math.abs(1-V.length())<1e-5)
   V.fromBufferAttribute(a.position,k).applyMatrix4(m.matrixWorld)
   const {x,y,z}=V
   assert(y>=-.001&&y<=height+.01&&Math.abs(x)<31&&Math.abs(z)<31)
   if(y>7&&!bounds.some(([cx,cz,w,d,t,b])=>Math.abs(x-cx)<=w+.78&&Math.abs(z-cz)<=d+.78&&y<=t+.78&&y>=b-.78)){
    if(points.length<5)points.push([id,[x,y,z],m.name])
   }
  }
 })
 assert(!points.length,JSON.stringify(points))
 assert(calls<15&&tris<31000&&tris>8000,[id,calls,tris])
 for(const [x,z,w,d,t,b] of bounds){
  assert(Math.abs(x)+w<31&&Math.abs(z)+d<31&&w>0&&d>0&&t>b&&t<=height+.01)
 }
 // Read from several eye lines above the marked threshold, then swing open.
 for(const mode of [0,1]){
  step(1,mode);root.updateMatrixWorld(true)
  for(const x of [-1.5,-.9,-.21,.21,.9,1.5])for(const y of [.5,1.7,2.23]){
   const ray=new T.Raycaster(new T.Vector3(x,y,26),new T.Vector3(0,0,-1))
   const distance=ray.intersectObject(root)[0]?.distance||Infinity
   assert(mode?distance>9:distance<6.3,[id,x,y,distance,mode])
  }
 }
 for(let n=0;n<24;n++){
  step(n*.34,n%2)
  const ex=new T.Box3().setFromObject(root,true)
  assert(Math.max(ex.max.x,-ex.min.x,ex.max.z,-ex.min.z)<31&&ex.max.y<=height+.01)
 }
 if(id===4)for(let x=-40;x<=40;x++)assert(!bounds.some(([cx,cz,w,d,t,b])=>Math.abs(x-cx)<w+4&&Math.abs(cz)<d+5&&34<t&&39>b))
 return {calls,tris}
}
for(let i=0;i<18;i++){
 const m=model(i),prev=old(i)
 let gain=0
 prev.root.traverse(o=>{if(o.isMesh)gain-=o.geometry.index.count/3})
 prev.dispose()
 const {calls,tris}=inspect(m.root,m.step,m.bounds,m.height,i)
 gain+=tris
 stats.added+=gain;stats.triangles+=tris;stats.calls+=calls
 stats.mechanisms+=m.root.children.filter(o=>o.isGroup).length
 if([1,14,11].includes(i))console.log(m.root.name,{calls,tris,gain,height:m.height})
 const assets=new Set(),gone=new Set()
 m.root.traverse(o=>{if(o.isMesh){assets.add(o.geometry);assets.add(o.material)}})
 for(const o of assets)o.addEventListener('dispose',()=>gone.add(o))
 m.dispose();assert.equal(gone.size,assets.size)
}
console.log('PASS',stats)

// Sample generic streets without generating a second full city. The canvas
// shim does not exercise pixels, only the lifetimes of the six materials.
const city=read('city28.js')
const parcel=city.slice(0,city.indexOf('function weather28'))
const wing=city.slice(city.indexOf(' function wingSize('),city.indexOf(' function ornaments('))
const batch=new Function('T','document',parcel+wing+`
 const mats=new Map(),owned=[],own=o=>(owned.push(o),o)
 const rows=[]
 const gray=(...r)=>rows.push(r),lit=gray,panel=(_, ...r)=>rows.push(r)
 const two24=String
 function sample(a,b,q){
  const p=parcel28(a,b)
  const {x,z,height:H,w,d,seed}=p,shape=Math.floor(seed*6)
  const cx=a+q,cz=b,near=q<3.85,cap=shape%3,high=H>153,tint=0x7aeff0
  rows.length=0
  ${read('cityskin32.js')}
  return {p,rows}
 }
 return {sample,mats,wingSize,owned}
`)(T,{createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})})
let count=0
for(let a=-11;a<=11;a++)for(let b=-11;b<=11;b++)for(let r of [1,3,5,8]){
 const {p,rows}=batch.sample(a,b,r)
 const {w,d,height:h}=p
 if(r===8)assert(!rows.length)
 for(const [x,y,z,W,H,D] of rows){
  assert([x,y,z,W,H,D].every(Number.isFinite)&&W>0&&H>0&&D>0)
  const X=x-p.x,Z=z-p.z
  const contains=(cx,cz,hw,hd,top)=>Math.abs(X-cx)+W*.5<=hw+.001&&Math.abs(Z-cz)+D*.5<=hd+.001&&y+H*.5<=top+.001
  const within=contains(0,0,w+.7,d+.7,h+8)||[-1,1].some(s=>contains(27*s,-6,9.58,22.9,batch.wingSize(p,s)[0]+2))
  assert(within,[a,b,r,X,y,Z,W,H,D])
  count++
 }
}
assert.equal(batch.mats.size,6)
assert.equal(batch.owned.length,12)
for(const o of batch.owned)o.dispose()
console.log('PASS',count,'facade placements,',batch.mats.size,'sign designs')
