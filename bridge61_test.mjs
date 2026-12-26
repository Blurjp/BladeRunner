import assert from 'node:assert/strict'
import {gate61,cabin61,passage61,airPose61,approachTime61} from './bridge61.mjs'
import {rendezvous61,helm53,validTide53,firstTide53,assist53,berth53,onStation61,setReturns60} from './tide53.mjs'
setReturns60()
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
let largest=0,crossings=0
for(const start of ['home','west','orchard'])for(const weather of [0,.15,.42,.77,1]){
 const b=Object.assign(firstTide53(),berth53(start),{dock:start,weather})
 assist53(b,start==='home'?'west':'home')
 for(let i=0;i<2100&&!onStation61(b);i++)helm53(b,.08,{station61:true})
 assert.ok(onStation61(b))
 const tick=()=>helm53(b,1/60,{station61:true})
 for(let f=0;f<864;f++){
  tick()
  const a=airPose61(b,f/60)
  assert.equal(passage61(b,a,-2.8,2),null)
  assert.ok(validTide53(b))
  assert.ok(a.x>1200&&a.x<1300&&a.y<42)
 }
 for(const x of [-3.21,-2.8,-2.39])for(const direction of [1,-1]){
  let prev=null
  for(let i=0;i<=190;i++){
   const z=1.59+4.78*(direction===1?i:190-i)/190
   tick()
   const a=airPose61(b,approachTime61)
   const p=passage61(b,a,x,z)
   assert.ok(p&&a.hatch===1)
   if(prev)largest=Math.max(largest,distance(prev,p))
   prev=p
   if(z===1.59)assert.ok(distance(p,gate61(b,x))<1e-6)
   if(z>3.401)assert.ok(distance(p,cabin61(a,z-7.95,-x-2.8))<1e-6)
  }
  crossings++
 }
}
assert.ok(largest<.049)
console.log({crossings,largest})
