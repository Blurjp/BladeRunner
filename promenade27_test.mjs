import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
const read=fs.readFileSync(new URL('./promenade27.js',import.meta.url),'utf8')
const create=new Function('T',read+';return promenade27')(T)
const p=create(),group=p.root
const batch=name=>group.getObjectByName(name)
const walkers=batch('Outerwear')
const {abs,min,hypot}=Math
const rest=x=>abs(x-80*Math.round(x/80))
let seen=0,count=0,lo=1000,hi=0
const peak={}
function measure(t,x,z,rain=true){
 p.step(t,x,z,rain)
 const matrix=walkers.instanceMatrix.array
 let calls=0
 for(const m of group.children)if(m.isInstancedMesh&&m.visible){
  calls++
  peak[m.name]=Math.max(peak[m.name]||0,m.count)
  assert(m.count>0&&m.count<=m.instanceMatrix.count,m.name+' capacity '+m.count+' > '+m.instanceMatrix.count)
 }
 assert(calls<=15)
 assert.equal(!!batch('Rain canopies').count,rain)
 for(let i=0;i<walkers.count;i++){
  const X=matrix[16*i+12]+x,Z=matrix[16*i+14]+z
  if(abs(hypot(matrix[16*i+4],matrix[16*i+5],matrix[16*i+6])-.707)<.00001){assert(p.blocked(X,Z),"attendant should be in stall");continue}
  assert(!p.blocked(X,Z),'walked through stall '+[X,Z,t])
  const off=min(rest(X),rest(Z))
  assert(off>12.15&&off<15.44,'lane or wall overlap '+off)
  assert(!(X>-27.2&&X<-14.8&&Z<-11&&Z>-15.6),'shelter overlap')
  seen++
 }
 lo=min(lo,walkers.count);hi=Math.max(hi,walkers.count)
 count++
}
p.reserve(-21,-13.8,0)
for(let n=0;n<350;n++)measure(n,-21,-13.8,n%2===0)
p.reserve(null)
for(let n=0;n<520;n++){
 const s=(a,b)=>Math.sin(1032*n+47*a+145*b)
 measure(n*10,1e5*s(3,4),1e5*s(4,9),n%4>0)
}
p.reserve(-21,-13.8)
measure(10,0,0)
const capture=()=>walkers.instanceMatrix.array.slice(0,16*walkers.count)
const f=capture()
measure(10,0,0)
assert.deepEqual(capture(),f)
measure(10.01,0,0)
const g=capture()
assert.notDeepEqual(f,g)
assert.equal(f.length,g.length)
for(let j=0;j<f.length;j+=16){
 if(abs(hypot(f[j+4],f[j+5],f[j+6])-.707)<.00001)continue
 const d=hypot(g[j+12]-f[j+12],g[j+14]-f[j+14])
 assert(d>.009&&d<.018,'unexpected step '+d)
}
for(const m of group.children)if(m.isInstancedMesh){
 for(const attr of [m.instanceMatrix,m.instanceColor]){
  assert(attr.array.slice(0,m.count*attr.itemSize).every(Number.isFinite),m.name)
 }
}
// Walk directly toward a pedestrian on a straight section. The route should
// bend around Eli, then converge with the original sidewalk track.
const walkSource=read.replace('return {root,step,reserve,blocked,dispose}','return {root,step,reserve,blocked,dispose,yieldToPlayer}')
const yielding=new Function('T',walkSource+';return promenade27()')(T)
for(const z of [12.68,13.84]){
 let last=0
 for(let j=0;j<=180;j++){
  const k=(j-90)/36
  const move=yielding.yieldToPlayer(8,k,0,Math.PI/2,26,z,j/60)
  const d=move?move.shift:0
  if(Math.abs(k)<.4)assert(Math.abs(d)>.63,'walker did not yield')
  assert(Math.abs(last-d)<.085,'walker changed passing side')
  last=d
 }
}
yielding.dispose()
const scene=new T.Scene();scene.add(group);p.dispose();p.dispose()
assert.equal(group.children.length,0)
assert.equal(scene.children.length,0)
console.log({count,seen,lo,hi,peak})
