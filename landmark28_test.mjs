// Run with Node in the unpacked source tree. Browser checks live in landmark28_export.py.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
const load=new Function('T',fs.readFileSync(new URL('./landmark28.js',import.meta.url),'utf8')+';return landmark28')(T)
const names=new Set(),summary={draws:0,triangles:0,mechanisms:0}
for(const bad of [-1,18,1.1,null])assert.throws(()=>load(bad),RangeError)
for(let i=0;i<18;i++){
 const {root,step,dispose,bounds,height}=load(i)
 const resources=new Set(),disposed=new Set()
 const p=new T.Vector3()
 let triangles=0,draws=0
 new T.Scene().add(root)
 root.updateMatrixWorld(true)
 assert.ok(height>=50&&height<=155)
 assert.deepEqual(bounds[0],[0,0,20,20,7,0])
 for(const box of bounds){
  assert.ok(box.every(Number.isFinite))
  const [x,z,w,d,top,bottom]=box
  assert.ok(w>0&&d>0&&top>bottom&&top<=height+.01)
  assert.ok(Math.abs(x)+w<31&&Math.abs(z)+d<31)
 }
 root.traverse(o=>{
  if(!o.isMesh)return
  resources.add(o.geometry);resources.add(o.material)
  const {index,attributes:a}=o.geometry,count=a.position.count
  assert.ok(index.count%3===0&&index.array.every(k=>k<count))
  for(const attr of Object.values(a))assert.ok(attr.count===count&&attr.array.every(Number.isFinite))
  for(let k=0;k<count;k++){
   const norm=p.fromBufferAttribute(a.normal,k).length()
   assert.ok(Math.abs(1-norm)<1e-5)
   p.fromBufferAttribute(a.position,k).applyMatrix4(o.matrixWorld)
   assert.ok(p.y>=-.001&&p.y<=height+.01&&Math.abs(p.x)<=31&&Math.abs(p.z)<=31)
   if(p.y>7)assert.ok(bounds.some(([x,z,w,d,top,base])=>
    Math.abs(p.x-x)<=w+.78&&Math.abs(p.z-z)<=d+.78&&p.y<=top+.78&&p.y>=base-.78
   ),'Façade beyond flight margin at '+p.toArray())
  }
  draws++
  triangles+=index.count/3
 })
 for(const r of resources)r.addEventListener('dispose',()=>disposed.add(r))
 assert.ok(draws<=12&&triangles<=20000&&triangles>=8000)
 const movers=root.children.filter(o=>o.isGroup)
 const start=movers.map(o=>o.matrixWorld.clone())
 const eye=new T.Raycaster(new T.Vector3(.8,1.65,26),new T.Vector3(0,0,-1))
 assert.ok(eye.intersectObject(root)[0].distance<6.3)
 step(2,1)
 root.updateMatrixWorld(true)
 assert.ok(eye.intersectObject(root)[0].distance>9)
 assert.ok(movers.every((o,k)=>!start[k].equals(o.matrixWorld)))
 for(let j=0;j<64;j++){
  step(j*.331,j%3)
  const ext=new T.Box3().setFromObject(root,true)
  assert.ok(ext.max.y<=height+.01&&ext.max.x<=31&&ext.max.z<=31&&ext.min.x>=-31&&ext.min.z>=-31)
 }
 // A ten metre wide vessel can thread both arch openings along the X axis.
 if(i===4)for(let x=-40;x<41;x++)assert.ok(!bounds.some(([cx,cz,w,d,top,base])=>
  Math.abs(x-cx)<w+4&&Math.abs(cz)<d+5&&34<top&&39>base
 ))
 summary.draws+=draws
 summary.triangles+=triangles
 summary.mechanisms+=movers.length
 names.add(root.name)
 dispose()
 assert.ok(!root.parent&&!root.children.length)
 assert.equal(disposed.size,resources.size)
}
assert.equal(names.size,18)
console.log(names.size,'landmarks checked',summary)
