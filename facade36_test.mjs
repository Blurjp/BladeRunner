// Real High Water landmark geometry, collision volumes and hull probes.
// Run separately from the renderer with "node facade36_test.mjs".
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
const read=s=>readFileSync(new URL(s,import.meta.url),'utf8')
const V=T.Vector3
const {landmark28,site28,parcel28,probeHull34,normal34,normalizeScars36,facade36}=Function('T','V','two24','atPier33','turn17',[
 read('city28.js').split('function weather28')[0],read('landmark28.js'),
 read('district35.js'),read('flight34.js'),read('facade36.js'),
 'return {landmark28,site28,parcel28,probeHull34,normal34,normalizeScars36,facade36}'].join('\n')
)(T,V,String,()=>false,x=>x)
const display=new Map([0,1].map(i=>[i,landmark28(i)]))
const city={display,hit(x,y,z,rx,rz,h){
 for(const [id,lot] of display){
  const site=site28(id)
  for(const [dx,dz,w,d,hi,lo] of lot.bounds)
   if(Math.abs(x-site.x-dx)<rx+w&&Math.abs(z-site.z-dz)<rz+d&&y<hi&&y+h>lo)return true
 }
 return false
}}
const scene=value=>{
 const r={d:{scars36:value},sc:new T.Scene(),own:o=>o,city}
 const f=facade36(r)
 assert.equal(f.records,r.d.scars36)
 return {r,f,mesh:name=>r.sc.getObjectByName(name)}
}
const strike=(x,y,z,speed=66)=>{
 const yaw=Math.PI*.5,pos=new V(x,y,z)
 for(let i=0;i<280;i++){
  const out=pos.clone();out.x-=.32
  const h=probeHull34({city},out,yaw)
  if(h){
   normal34({city},h,out,yaw,pos,yaw,.01)
   return {normal:h.normal,point:h.pt,speed,energy:14000*speed**2,velocity:new V(-speed,0,0)}
  }
  pos.copy(out)
 }
 throw Error('missed')
}
const X=strike(56,72,0),Y=strike(56,72,18),Z=strike(-176,27,112),W=strike(56,72,0,9.73)
const {r,f,mesh}=scene()
let seen=0
display.get(1).root.traverse(obj=>{
 if(!obj.isMesh)return
 f.fit(obj);f.fit(obj)
 for(const mat of [obj.material,obj.customDepthMaterial]){
  if(!mat)continue
  const sh=mat.isMeshDepthMaterial?T.ShaderLib.depth:mat.isMeshBasicMaterial?T.ShaderLib.basic:T.ShaderLib.standard
  const shader={...sh,uniforms:{}}
  mat.onBeforeCompile(shader)
  assert.equal(shader.uniforms.holeCount36.value,0)
  assert.equal(shader.fragmentShader.match(/if\(t36<1\.\) discard/g)?.length,1)
  assert.ok(shader.vertexShader.includes('cutPosition36=(modelMatrix*site36).xyz'))
  seen++
 }
})
assert.ok(seen>=4)
assert.equal(f.hit({...X,point:new V(3,0,18)}),null)
assert.equal(f.hit({...X,energy:1e4}),null)
const mild=f.hit(W)
assert.ok(mild.deck&&mild.radius<3&&mild.x===29)
const launch=f.stats.active
f.settle()
const straight=f.hit(X),hard=f.stats.active
assert.ok(straight.radius>mild.radius&&straight.deck&&hard>launch)
assert.equal(f.records.length,1)
assert.equal(f.hit(X,true),null)
const corner=f.hit(Y,true)
assert.ok(corner.deck&&corner.z>10)
assert.equal(f.stats.secondary,1)
assert.equal(f.records.length,2)
f.settle()
const hotel=f.hit(Z)
assert.ok(!hotel.deck&&hotel.radius>6&&hotel.nx===1&&Math.abs(hotel.x+205.65)<.01)
assert.equal(f.records.length,3)
const M=mesh('Detached cladding')
const poses=()=>M.instanceMatrix.array.slice(0,M.count*16)
const first=poses()
assert.ok(M.count>12&&mesh('Window shards').count>30&&mesh('Exposed floors and hangers').count>100)
f.step(0)
assert.deepEqual(poses(),first)
f.step(1/90)
assert.notDeepEqual(poses(),first)
for(let i=0;i<179;i++)f.step(1/90)
const two=poses()
assert.ok(two.every(Number.isFinite))
const other=scene()
other.f.hit(Z)
for(let i=0;i<60;i++)other.f.step(1/30)
assert.deepEqual(other.mesh('Detached cladding').instanceMatrix.array.slice(0,M.count*16),two)
const reload=scene(JSON.parse(JSON.stringify(r.d.scars36)))
assert.deepEqual(reload.f.records,f.records)
assert.equal(reload.f.stats.active,0)
for(const key of ['Exposed floors and hangers','Severed service lamps']){
 const A=mesh(key),B=reload.mesh(key)
 assert.equal(A.count,B.count)
 assert.deepEqual(A.instanceMatrix.array.slice(0,A.count*16),B.instanceMatrix.array.slice(0,B.count*16))
}
for(let i=0;i<1200;i++)f.step(1/90)
assert.equal(f.stats.active,0)
assert.ok(f.stats.rebounds>0)
assert.equal(normalizeScars36([null,{},hotel,{...hotel,nx:4},{...hotel,x:Infinity},{...hotel,y:NaN},{...hotel,radius:1e5}]).length,1)
for(let i=3;i<18;i++){
 const p=parcel28(i,7)
 const hit=f.hit({...Z,point:new V(p.x+p.w+.61,20,p.z)})
 assert.ok(hit&&hit.nx===1)
}
assert.equal(f.records.length,8)
assert.ok(f.stats.active<=192&&f.stats.active>0)
console.log('Facade PASS',JSON.stringify({radii:[mild,straight,corner,hotel].map(s=>s.radius),launch,hard,hotel:hotel.x,rebounds:f.stats.rebounds,pooled:f.stats.active}))
