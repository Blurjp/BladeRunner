import assert from 'node:assert/strict'
import * as T from 'three'
import {floor56,makeHotel56} from './hotel56.js'
import {floor59} from './yard59.js'
import {floorCradle59 as floor,pointsCradle59 as pts,linksCradle59 as links,cradleViews59 as shots,makeCradle59} from './cradle59.js'
const Y=12.27
for(const bad of [null,Infinity,NaN,'0',{},false]){
 assert.equal(floor(bad,-55),null);assert.equal(floor(1530,bad),null);assert.equal(floor(1530,-55,bad),null)
}
for(const f of [-1,.5,3])assert.equal(floor(1530,-55,f),null)
for(const z of [-56,-56.5,-58,-60]){
 assert.equal(floor(1526,z),Y);assert.equal(floor59(1526,z),Y)
 assert.equal(floor(1526,z,1),null);assert.equal(floor(1526,z,2),null)
}
const model=makeCradle59(),hotel=makeHotel56(),{root,step}=model
new T.Scene().add(root,hotel.root)
const named=s=>root.getObjectByName(s)
const all=new Set(),released=new Set()
let meshes=0,count=0,probes=0,samples=0
root.traverse(o=>{
 if(o.geometry){
  meshes++;all.add(o.material);all.add(o.geometry)
  if(o.material.map)all.add(o.material.map)
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 }
 if(o.isInstancedMesh){
  count+=o.count;all.add(o)
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  assert.ok(o.instanceColor.array.every(Number.isFinite))
 }
})
assert.ok(count>1450&&meshes<100)
const car=named('Cleaning cradle'),gap=g=>named('Gate '+g+' R').position.x-named('Gate '+g+' L').position.x-1.09
for(let f=0;f<3;f++){
 const nodes=links.filter(p=>p.level===f),height=Y+4*f
 const sight=(a,b)=>{
  const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.03)
  for(let i=1;i<n;i++){
   samples++
   if(!floor(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,f))return false
  }
  return true
 }
 for(const p of nodes)assert.equal(floor(p.x,p.z,p.level),height)
 for(const p of Object.values(pts))if(p.level===f)assert.ok(nodes.some(a=>a.x===p.x&&a.z===p.z))
 const reached=new Set([nodes.find(a=>a.x===pts.cradle.x&&a.z===pts.cradle.z)])
 for(const a of reached)for(const b of nodes)if(!reached.has(b)&&sight(a,b))reached.add(b)
 assert.equal(reached.size,nodes.length)
 for(let i=0;i<=55;i++)for(let j=0;j<75;j++){
  const p={x:1526+i*.2,z:-53-j*.197}
  if(!floor(p.x,p.z,f))continue
  assert.equal(floor56(p.x,p.z,f),null)
  assert.ok(nodes.some(q=>sight(q,p)),'isolated '+JSON.stringify([p,f]))
 }
 for(let x=1526;x<=1537;x+=.1)assert.equal(floor(x,-53,f)??floor56(x,-53,f),null)
 for(const d of [0,.17,.51,1]){
  step(f,{height:f,level:f,door:d})
  for(const g of [0,1,2,'car'])assert.ok(Math.abs(gap(g)-(g===f||g==='car'?d*2.158:0))<1e-6)
 }
 // Rasterise all fixed props, including the original hotel wall and the
 // moving basket, against a walker's shoulders when docked with open gates.
 const late={height:f,level:f,door:1,tray:true,double:true,gone:f===2}
 step(f,late);step(f+1,late)
 assert.ok(named('Smaller imprint').visible)
 assert.equal(named('Supper tray').scale.z,1)
 assert.equal(named('Green coat').position.y,f===2?10.089:6.089)
 for(const r of [root,hotel.root]){
  r.updateMatrixWorld(true)
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.isShaderMaterial)return
   o.geometry.computeBoundingBox()
   for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
    const m=new T.Matrix4()
    if(o.isInstancedMesh)o.getMatrixAt(i,m)
    const b=o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld))
    if(b.max.y<=height+.064||b.min.y>=height+1.82||b.min.z> -52.95)continue
    b.expandByVector(new T.Vector3(.19,0,.19))
    for(let x=b.min.x;x<=b.max.x;x+=.061)for(let z=b.min.z;z<=b.max.z;z+=.061){
     probes++
     assert.equal(floor(x,z,f),null,JSON.stringify([o.name,i,f,x,z,b]))
    }
   }
  })
 }
}
for(let i=1;i<50;i++){
 const h=i/25
 if(h===1)continue
 step(i/24,{height:h,door:1,level:0})
 assert.equal(car.position.y,4*h)
 for(const g of [0,1,2,'car'])assert.ok(Math.abs(gap(g))<1e-5)
}
for(let j=0;j<5;j++){
 step(.2,{weather:j,precipitation:true,signal:j})
 assert.equal(named('Rear rain').visible,j===0||j===2)
 assert.equal(named('Rear snow').visible,j===3)
 for(let i=1;i<=3;i++)assert.equal(Math.max(...named('Signal '+i).material.color.toArray())>.5,j===i)
}
step(0,{weather:0,lit:true})
assert.ok(!named('Rear rain').visible)
assert.ok(!named('Smaller imprint').visible&&named('Supper tray').scale.z<.1)
const warm=named('Lit sash').material.color.r
step(0,{lit:false});assert.ok(named('Lit sash').material.color.r<warm)
const ray=new T.Raycaster(),camera=new T.PerspectiveCamera(),target=new T.Vector3()
for(const [name,v] of Object.entries(shots)){
 assert.ok(v.length===7&&v.every(Number.isFinite))
 for(const f of name==='cradle'?[0,.4,1,1.7,2]:[0]){
  step(.2,{height:f,level:f,signal:1,lit:true})
  root.updateMatrixWorld(true)
  camera.position.fromArray(v);target.fromArray(v,3)
  camera.position.y+=f*4;target.y+=f*4
  camera.lookAt(target);camera.updateMatrixWorld()
  const d=camera.position.distanceTo(target)
  ray.set(camera.position,target.clone().sub(camera.position).normalize())
  const visible=[]
  for(const r of [root,hotel.root])r.traverseVisible(o=>{if(o.isMesh&&!o.material.isShaderMaterial)visible.push(o)})
  assert.ok(ray.intersectObjects(visible,false)[0].distance>d-.37,name)
 }
}
for(const o of all)o.addEventListener('dispose',()=>{assert.ok(!released.has(o));released.add(o)})
hotel.dispose();model.dispose();model.dispose();step(0)
assert.equal(all.size,released.size);assert.ok(!root.parent&&!root.children.length)
console.log('Exterior lift, the yard seam and three isolated levels passed',{count,meshes,probes,samples})
