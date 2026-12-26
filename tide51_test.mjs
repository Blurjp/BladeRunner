import assert from 'node:assert/strict'
import {channel51,firstTide51,assist51,helm51,validTide51} from './tide51.mjs'

const clone=x=>JSON.parse(JSON.stringify(x))
const close=(x,y,eps=1e-6)=>assert(Math.abs(x-y)<eps,`${x} vs ${y}`)
let frameCount=0,restores=0,legs=0
function verify(b,full=false){
 assert(validTide51(b),JSON.stringify(b))
 const near=Math.min(b.x,1470-b.x)<=45
 assert(Math.abs(b.heave)<=(b.dock ? .02 : near ? .14 : .26))
 frameCount++
 if(!full)return
 // Check all four corners against the *actual* curving bank and gangways,
 // independently of the controller's collision algorithm.
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 for(const u of [-5.7,0,5.7])for(const v of [-1.59,1.59]){
  const x=b.x+u*c+v*s,z=b.z-u*s+v*c
  const bank=channel51(x)
  assert(x>=-1e-6&&x<=1470+1e-6)
  assert(Math.abs(z-bank.z)<bank.width)
  if(x>=2&&x<=9||x>=1460&&x<=1467)assert(z<=2.52)
 }
}
function steer(b,to,h,weather,clean=false){
 assert(assist51(b,to))
 const start=b.time
 let fast=0,astern=false,back=false
 while(!b.dock&&b.time-start<185){
  if(frameCount%127===0){
   const saved=clone(b)
   helm51(saved,h,{weather})
   helm51(b,h,{weather})
   assert.deepEqual(b,saved)
   b=saved;restores++
  }else helm51(b,h,{weather})
  verify(b,frameCount%17===0)
  fast=Math.max(fast,b.speed)
  astern||=b.speed< -1.5
  back||=Math.cos(b.heading)<-.97
  if(clean)assert.equal(b.impact,0)
 }
 assert.equal(b.dock,to,JSON.stringify(b))
 assert.equal(b.auto,null)
 assert.equal(b.x,to==='home'?5.7:1464.3)
 assert.equal(b.z,0);assert.equal(b.heading,0)
 if(clean){
  assert(fast>16&&fast<20)
  if(to==='home')assert(astern&&back)
 }
 legs++
 return b
}

const widths=new Set(),centres=[]
for(let x=0;x<=1470;x+=.25){
 const {width,z}=channel51(x)
 assert(width>=17&&width<34)
 widths.add(Math.floor(width))
 if(x>0)assert(Math.abs(z-centres.at(-1))<.07)
 centres.push(z)
}
assert(widths.size>=9&&Math.max(...centres)>24&&Math.min(...centres)<-20)
assert.equal(channel51(0).z,0)
assert.equal(channel51(1470).z,0)

for(const [fps,weather] of [[6,1],[23,.6],[60,0],[120,1]]){
 let b=firstTide51()
 assert.equal(b.dock,'home')
 verify(b,true)
 for(let j=0;j<180;j++){
  helm51(b,.07,{weather})
  verify(b)
 }
 b=steer(b,'west',1/fps,weather,true)
 b=steer(b,'home',1/fps,weather,true)
}
{
 const b=firstTide51(),origin=clone(b)
 assert(!assist51(b,'port'));assert.deepEqual(origin,b)
 assert(assist51(b,'home'));assert.deepEqual(origin,b)
 for(const dt of [-1,0,Infinity,NaN])assert.deepEqual(helm51(b,dt,{w:true}),origin)
 assert(assist51(b,'west'))
 helm51(b,.1,{lights:false})
 assert.equal(b.auto,'west');assert.equal(b.lights,false)
 helm51(b,.3,{a:true})
 assert.equal(b.auto,null);assert(b.yaw>0&&b.heading>0)
 assert(assist51(b,'west'))
 assert(assist51(b,null));assert.equal(b.auto,null)
 for(const key of ['w','a','s','d','brake']){
  assert(assist51(b,'west'))
  helm51(b,.1,{[key]:true})
  assert.equal(b.auto,null)
 }
}
{
 const b=firstTide51()
 for(let i=0;i<160;i++)helm51(b,.1,{w:true})
 assert(b.speed>22&&b.speed<=23)
 const coast=clone(b),brake=clone(b)
 for(let i=0;i<18;i++){
  helm51(coast,.1)
  helm51(brake,.1,{brake:true})
 }
 assert(coast.speed>16&&brake.speed<11)
 assert(coast.x>brake.x+5)
 for(let i=0;i<150;i++)helm51(brake,.1,{s:true})
 assert(brake.speed< -5.8&&brake.speed>=-6)
 // Deliberately miss the bend. A glancing hit leaves tangential momentum.
 for(let i=0;i<100&&!b.impact;i++)helm51(b,.1,{w:true})
 verify(b,true)
 assert(b.impact>0&&b.speed>15&&Math.abs(b.slip)>.5)
 const before=b.impact
 helm51(b,.065,{brake:true})
 assert(b.impact<before)
}
{
 const b=firstTide51()
 for(let i=0;i<32;i++)helm51(b,.1,{w:true})
 const a=clone(b),d=clone(b)
 for(let i=0;i<9;i++){
  helm51(a,.1,{w:true,a:true});helm51(d,.1,{w:true,d:true})
  close(a.z,-d.z);close(a.heading,-d.heading);close(a.slip,-d.slip)
 }
 assert(a.z<0&&a.heading>0&&a.slip>0)
 const angle=a.heading
 helm51(a,.1)
 assert(a.heading>angle&&a.yaw>0&&a.rudder>0)
 const storm=clone(b)
 for(let i=0;i<48;i++){
  helm51(b,.1,{weather:0})
  helm51(storm,.1,{weather:1})
 }
 assert(Math.abs(b.z-storm.z)>.04)
 assert(Math.abs(b.heave-storm.heave)>.001)
}
{
 // Same 60 Hz simulation when a device presents frames in batches.
 const l=firstTide51(),r=firstTide51()
 for(const b of [l,r])assist51(b,'west')
 for(let i=0;i<180;i++){
  helm51(l,.1,{weather:.7})
  for(let j=0;j<6;j++)helm51(r,1/60,{weather:.7})
 }
 assert.deepEqual(l,r)
}

// Recover from manual overrides, including sideways against either pier.
// Vary weather, input cadence, initial heading and assist destination.
let seed=0x51a3
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(let run=0;run<36;run++){
 let b=firstTide51()
 if(run%2)Object.assign(b,{x:1464.3,dock:'west'})
 for(let i=0;i<9;i++){
  const input={w:random()<.6,a:random()<.35,weather:random()}
  input.s=!input.w&&random()<.83;input.d=!input.a&&random()<.5
  for(let n=0;n<14;n++){
   helm51(b,.012+random()*.28,input)
   verify(b,true)
  }
 }
 b=steer(clone(b),run%4<2?'west':'home',.12,1)
 verify(b,true)
}
const moored=firstTide51()
for(const patch of [{x:6},{z:1},{heading:.1},{auto:'west'},{dock:'west'},{dock:'closed'},
 {impact:-1},{heave:.04},{lights:1},{speed:1},{time:Infinity},{time:-1},{roll:.25},{pitch:.1},
 {throttle:2},{rudder:-2},{slip:20},{yaw:3},{weather:1.1},{dock:null,auto:'__proto__'},
 {dock:null,z:2},{dock:null,x:1469},{dock:null,x:350,z:-8},{dock:null,heading:4}]){
 assert(!validTide51({...moored,...patch}),JSON.stringify(patch))
}
for(const field of Object.keys(moored)){
 const b=clone(moored)
 delete b[field];assert(!validTide51(b),field)
}
for(const bad of [null,undefined,[],false,0,'bad'])assert(!validTide51(bad))
console.log('Wren helm passed',{legs,frameCount,restores})
