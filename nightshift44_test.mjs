import {readFileSync} from 'node:fs'
import * as T from 'three'
import assert from 'node:assert/strict'

const src=readFileSync(new URL('nightshift44.js',import.meta.url),'utf8')
const {nightshift44,oval44}=Function(src+'\nreturn {nightshift44,oval44}')()
const sc=new T.Scene()
sc.fog=new T.FogExp2(0x1d2931,.002)
const crew=nightshift44(T,sc)
const grp=sc.getObjectByName('Night shift / traffic')
assert(grp)
assert.equal(grp.children.length,3)
const watch=new Set(),disposed=new Set()
const bb=new T.Box3(),v=new T.Vector3(),m=new T.Matrix4()
for(const o of grp.children){
 assert(o.isInstancedMesh)
 for(const r of [o,o.geometry,o.material]){
  if(watch.has(r))continue
  watch.add(r)
  r.addEventListener('dispose',()=>{assert(!disposed.has(r));disposed.add(r)})
 }
 o.geometry.computeBoundingBox()
 assert(o.geometry.getAttribute('lamp').count===o.instanceMatrix.count)
}
let tested=0,marine=0,vans=0,rail=0,air=0,turns=0
const fail=(a,b)=>assert.fail(a+' '+JSON.stringify(b))
const loop=oval44(0,304,105.65,309,9.41,27.6,8.51,6.2)
let prev=loop(0,0)
for(let j=0;j<9600;j++){
 const q=loop((j+1)/100,.0)
 const ds=Math.hypot(q.x-prev.x,q.z-prev.z)
 assert(ds<=.277&&ds>=.084)
 assert(Math.abs(q.speed-prev.speed)<.063)
 if(Math.abs(q.roll)>.18)turns++
 prev=q
}
assert(turns>200)
const clean=()=>{
 const o=grp.children[0]
 return Array.from(o.instanceMatrix.array.subarray(0,16*o.count))
}
crew.step(null,{x:0,z:300},33)
const sample=clean()
for(let j=0;j<900;j++){
 const t=j*.1
 crew.step({ship:{x:0,z:301,pilot:true}},{x:0,z:-10000},t)
 for(const o of grp.children){
  assert(o.visible&&o.count>0&&o.count<=o.instanceMatrix.count)
  assert.equal(o.material.uniforms.clock.value,t)
  assert.equal(o.material.uniforms.rho.value,.002)
  if(o.material.transparent)continue
  for(let n=0;n<o.count;n++){
   tested++
   o.getMatrixAt(n,m)
   if(!(m.determinant()>0))fail('transform',m)
   bb.copy(o.geometry.boundingBox).applyMatrix4(m)
   bb.getCenter(v)
   const {min,max}=bb
   if(v.y>28){
    // Flight envelope plus all four ducts, including the corners of
    // the North Span approach and the express route through the bend.
    const x=Math.min(Math.abs(min.x),Math.abs(max.x))
    if(!(x>101.52||min.z>605.61||max.z<25.5))fail('pilot envelope',bb)
    if(Math.abs(min.x)>=110||Math.abs(max.x)>=110||max.z>620.92)fail('outer skyline',bb)
    if(min.y<27.43)fail('express traffic conflict',bb)
    air++
   }else if(v.z>600){
    if(min.z<612.1||max.z>620.84||max.y>=9.35)fail('north express',bb)
    rail++
   }else{
    const x=Math.abs(v.x),w=(max.x-min.x)/2
    if(!(x-w>32.75&&x+w<48.17&&min.z>461.69&&max.z<589.19))fail('canal exterior',bb)
    if(v.y<2.3){
     if(max.y>=1.97)fail('ferry roof',bb)
     marine++
    }else{
     if(min.y<=2.54||max.y>=5.44)fail('van clearance',bb)
     vans++
    }
   }
  }
 }
}
assert(Math.min(air,rail,vans,marine)>10000)
crew.step(null,{x:0,z:300},33)
assert.deepEqual(clean(),sample)
const count=grp.children[0].count
sc.fog.density=.027
crew.step(null,{x:-10,z:50},33)
assert(grp.children[0].count<count/2)
crew.dispose()
crew.dispose()
assert.equal(sc.children.length,0)
assert.equal(watch.size,disposed.size)
console.log('Night shift PASS',{tested,marine,vans,rail,air,turns})
