// Independent geometry, collision and navigation checks. No WebGL or game
// state is required. Run with node skywalk_test22.mjs.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const canvas={getContext:()=>({fillRect(){},fillText(){}})}
const pads=[[34,-34],[34,34],[-34,-34],[-34,34],[-34,-34],[34,34]]
class Loader{
 load(_,onLoad){const t=new T.Texture();onLoad(t);return t}
}
const source=readFileSync(new URL('skywalk22.js',import.meta.url),'utf8')
const factory=new Function('T','document','padOffset21','location21','venueIndex21','mainIndex21','art22','ad22','portY19',source+'\nreturn skywalk22')(
 {...T,TextureLoader:Loader},{createElement:()=>canvas},pads,d=>d.name,d=>d.k,d=>d.main,()=>1,()=>1,65)
let checks=0,paths=0,maxCalls=0,maxCount=0,commuterSamples=0,animated=0
for(let k=0;k<6;k++)for(const main of [k,-1]){
 const sc=new T.Scene(),w=factory({sc},{k,main,name:'Lantern Garage',seed:21})
 assert.equal(w.root.parent,sc)
 assert.deepEqual(await w.ready,[true,true])
 assert.equal(w.spots.length,5);assert.equal(w.k,k)
 let calls=0,count=0
 w.root.traverse(o=>{
  if(!o.isMesh)return
  calls++;count+=o.count||1
  if(o.instanceMatrix)assert(o.instanceMatrix.array.every(Number.isFinite))
  if(o.material.isShaderMaterial)assert.equal(o.material.uniforms.lamps.value.length,12)
 })
 maxCalls=Math.max(maxCalls,calls);maxCount=Math.max(maxCount,count)
 assert.equal(w.commuters.length,3)
 for(const [[x,z],[a,b]] of w.commuters)for(let i=0;i<=100;i++){
  const u=x+(a-x)*i/100,v=z+(b-z)*i/100
  assert(w.free(u,v));assert(Math.abs(w.height(u,v)-.18)<1e-6);commuterSamples++
 }
 const moving=w.root.children.filter(o=>o.isInstancedMesh&&!o.frustumCulled)
 assert(moving.length>=3)
 const before=moving.map(o=>o.instanceMatrix.array.slice())
 w.step(.5)
 moving.forEach((o,i)=>{
  assert(o.instanceMatrix.array.every(Number.isFinite))
  assert(o.instanceMatrix.array.some((v,j)=>v!==before[i][j]))
  animated++
 })
 assert.equal(w.free(0,0),false)
 assert.equal(w.free(...w.npc),false)
 assert(w.free(...w.spots[0]))
 assert.equal(w.path(...w.spots[0],1).length,1)
 assert(Math.abs(w.height(...w.spots[0])-.18)<1e-6)
 const [a,b]=w.spots[0],[c,d]=w.spots[1]
 assert(Math.abs(Math.atan2(c-a,b-d)-w.yaw)<1e-6)
 const walk=(start,index)=>{
  assert(w.free(...start))
  const arr=w.path(...start,index)
  assert(arr.length>0,`no route from ${start} to ${index}`)
  let [x,z]=start,prev=w.height(x,z)
  for(const [u,v] of arr){
   const dist=Math.hypot(u-x,v-z),steps=Math.ceil(dist*45)
   for(let i=1;i<=steps;i++){
    const p=x+(u-x)*i/steps,q=z+(v-z)*i/steps
    assert(w.free(p,q),`collision at ${p},${q} from ${start} to ${index} route ${JSON.stringify(arr)}`)
    const next=w.height(p,q)
    assert(Math.abs(next-prev)<.01,`height jump ${prev} => ${next} at ${p},${q}`)
    checks++;prev=next
   }
   x=u;z=v
  }
  assert(Math.hypot(x-w.spots[index][0],z-w.spots[index][1])<1e-6)
  w.step(.2,x,z);paths++
 }
 for(const start of w.spots)for(const [j] of w.spots.entries())walk(start,j)
 for(let i=0;i<40;i++){
  const start=[Math.sin(i*36.91)*31,Math.sin(i*92.605)*31]
  if(w.free(...start))walk(start,i%5)
 }
 w.dispose();w.dispose();assert.equal(sc.children.length,0)
}
console.log({checks,paths,maxCalls,maxCount,commuterSamples,animated})
