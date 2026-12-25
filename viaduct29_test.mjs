// Run from the source root with node viaduct29_test.mjs.
import * as T from 'three'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const make=new Function('T',fs.readFileSync('viaduct29.js','utf8')+'\nreturn viaduct29')(T)
const r={sc:new T.Scene(),d:{x:46,z:98,y:79},time:0}
const start=performance.now(),rail=make(r),built=performance.now()-start
console.log('Build',Math.round(built),'ms')
const siteList=new Function(fs.readFileSync('city28.js','utf8')+'\nreturn route28')()
let maximum=0,maxTrains=0,count=0
for(const o of rail.root.children){
 assert.ok(o.isInstancedMesh)
 const g=o.geometry
 for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
 assert.ok(g.index.array.every(n=>n<g.attributes.position.count))
}
for(let [x,z] of siteList){
 assert(!rail.hit(x*112,0,z*112+54,26,25,18),'Landing at '+x+' '+z)
 assert(!rail.hit(x*112,0,z*112+20,.35,.35,2),'Standing at '+x+' '+z)
}
for(let [x,y,z,offset] of [[224,25.325,-224,9],[560,46.485,0,3.91],[-672,24.485,-560,3.91]]){
 for(let sign of [-1,1]){
  assert(rail.hit(x,y,z+sign*offset,.3,.3,1.7))
  assert(rail.hit(x+sign*56,0,z+sign*28,.3,.3,1.7))
  assert(!rail.hit(x+sign*56,0,z+sign*8,.3,.3,1.7))
  assert(!rail.hit(x,y+5.1,z+sign*offset,.3,.3,1.7))
  assert(!rail.hit(x,y-6.3,z+sign*offset,.3,.3,1.7))
 }
}
for(let x=195;x<254;x+=.5)assert(!rail.hit(x,34,-224,4.9,4.9,2.5))
for(let i=0;i<1280;i++){
 r.time=i*.137;r.d.x=1280*Math.sin(i*.014);r.d.z=1100*Math.cos(i*.017)
 rail.step(.137)
 let faces=0,draws=0
 for(let o of rail.root.children){
  if(!o.count)continue
  assert(o.count<=o.instanceMatrix.count)
  assert(o.instanceMatrix.array.slice(0,o.count*16).every(Number.isFinite))
  faces+=o.geometry.index.count/3*o.count;draws++
 }
 maxTrains=Math.max(rail.active,maxTrains)
 if(faces>maximum){maximum=faces;count=draws}
}
console.log('Peak triangles',maximum,'draws',count,'peak trains',maxTrains)
r.d.x=224;r.d.z=-224;r.time=0;rail.step()
assert(rail.nearby>0)
for(let o of rail.root.children)if(o.count)console.log(o.name,o.count,o.count*o.geometry.index.count/3)
console.time('180 frames')
for(let i=0;i<180;i++){r.time=i/60;rail.step(1/60)}
console.timeEnd('180 frames')
rail.dispose()
assert.equal(r.sc.children.length,0)
console.log('PASS')
