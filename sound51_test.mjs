import assert from 'node:assert/strict'
import {makeSound51} from './sound51.mjs'
import {firstTide51,assist51,helm51} from './tide51.mjs'

// Simulate voice ducking, scheduled parameter changes, one-shot endings,
// suspended audio and a replacement context without an audio device.
function bus(){
 const all=[],active=new Set(),nodes=new Set(),buffers=[]
 const param=()=>({value:1,setTargetAtTime(v,t,tau){
  assert(Number.isFinite(v)&&t>=0&&tau>0);this.value=v
 }})
 const node=attrs=>{
  const o={...attrs,connect(n){this.target=n},disconnect(){nodes.delete(this)}}
  nodes.add(o);return o
 }
 const ctx={
  state:'running',currentTime:0,sampleRate:48000,
  createBuffer(channels,n,rate){
   assert.equal(channels,1);assert.equal(rate,16000)
   const data=new Float32Array(n)
   const buf={data,duration:n/rate,getChannelData:i=>{assert.equal(i,0);return data}}
   buffers.push(buf);return buf
  },
  createGain:()=>node({gain:param()}),
  createStereoPanner:()=>node({pan:param()}),
  createBufferSource:()=>node({
   playbackRate:param(),
   start(){
    assert(this.playbackRate.value>0)
    this.end=ctx.currentTime+this.buffer.duration/this.playbackRate.value
    all.push(this);active.add(this)
   },
   stop(){active.delete(this)}
  })
 }
 function tick(dt){
  ctx.currentTime+=dt
  for(const v of active)if(!v.loop&&ctx.currentTime>=v.end){active.delete(v);v.onended?.()}
 }
 return {ctx,master:{},all,active,nodes,buffers,tick,count:t=>all.filter(s=>s.buffer.duration===t).length}
}
const fx=makeSound51(),a=bus(),b=firstTide51()
function step(dt=1/60,opts={},input={}){
 a.tick(dt);helm51(b,dt,input)
 fx.step(a,b,{on:true,dt,...opts})
}
function silent(i){
 assert.equal(i.active.size,0);assert.equal(i.nodes.size,0)
}
fx.step(null,b,{on:true});silent(a)
step()
assert.equal(a.active.size,4);assert(a.all.every(o=>o.loop))
const [engine,wind,rain,water]=a.all,base=engine.playbackRate.value
for(let i=0;i<70;i++)step(.067,{shelter:true},{weather:.97,w:true})
assert(engine.playbackRate.value>1.9*base)
assert.equal(a.count(.71),1);assert.equal(a.count(.27),1)
assert(a.count(.86)>=2)
assert(wind.target.gain.value>0&&rain.target.gain.value>0&&water.target.gain.value>0)
const fork=a.all.find(o=>o.buffer.duration===.84)
assert(fork.loop&&fork.target.target.pan.value<-.5&&fork.playbackRate.value>1)
const ordinary=fork.target.gain.value
step(.05,{listen:true,voice:true},{w:true})
assert(fork.target.gain.value>4*ordinary)
const foam=water.target.gain.value
step(.05,{voice:true,inside:true,shelter:true})
assert(engine.target.target.target.gain.value<.32);assert(water.target.gain.value<foam*.5)
step(.05,{inside:true,ring:true})
for(let i=0;i<120;i++)step(.05,{inside:true,ring:true,feet:.086})
assert.equal(a.count(3.84),1);assert.equal(a.count(.29),15);assert.equal(a.count(.28),0)
const phone=a.all.find(v=>v.buffer.duration===3.84)
assert(a.active.has(phone))
step(.03,{inside:true,ring:false});assert(!a.active.has(phone))
for(let i=0;i<13;i++)step(.07,{feet:.17,tone:.83})
assert.equal(a.count(.28),4);assert.equal(a.count(.09),1)
step(.05,{},{lights:false});assert.equal(a.count(.09),2)
b.impact=.86;step(.02)
for(let i=0;i<61;i++)step()
assert.equal(a.count(.64),1)
assert.equal(a.buffers.length,13)
let bytes=0
for(const {data} of a.buffers){
 let top=0,power=0
 bytes+=data.byteLength
 for(const x of data){assert(Number.isFinite(x));top=Math.max(top,Math.abs(x));power+=x*x}
 assert(top>.98&&top<=1.00001);assert(Math.sqrt(power/data.length)>.009)
}
assert.equal(bytes,1188480+.84*16000*4)
step(.04,{on:false});silent(a)
step(.02,{feet:5});assert.equal(a.active.size,5)
a.ctx.state='suspended';step();silent(a)
a.ctx.state='running';step();assert.equal(a.active.size,5)
fx.step(null,b,{on:true});silent(a)
step();assert.equal(a.active.size,5)
const c=bus()
delete c.ctx.createStereoPanner
const boat=firstTide51()
fx.step(c,boat,{on:true});silent(a)
assert.equal(c.active.size,4)
assert(assist51(boat,'west'))
let frames=0,peak=0
const dt=1/120
for(;frames<18000&&!boat.dock;frames++){
 c.tick(dt);helm51(boat,dt,{weather:.94})
 fx.step(c,boat,{on:true,dt,voice:frames%800<286,shelter:frames%1200<967,feet:dt*2.1})
 peak=Math.max(peak,c.active.size)
}
assert.equal(boat.dock,'west');assert(peak<=10)
fx.step(c,firstTide51(),{on:true,dt})
assert.equal(c.active.size,4)
fx.dispose();fx.dispose();fx.step(c,boat,{on:true});silent(c)
console.log('Wren audio passed',{bytes,frames,peak})
