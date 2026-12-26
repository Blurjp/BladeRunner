import assert from 'node:assert/strict'
import {wave50,makeHear50} from './hear50.mjs'

function mock(){
 const nodes=new Set(),sources=[],samples=[],master={}
 const node=()=>{
  const n={connect(input){assert(input);this.target=input},disconnect(){assert(nodes.delete(this))}}
  nodes.add(n)
  return n
 }
 const ctx={
  state:'running',currentTime:11.123,sampleRate:44100,
  createGain(){
   return Object.assign(node(),{gain:{
    value:1,cancelScheduledValues(t){assert(t>=ctx.currentTime)},
    setTargetAtTime(v,t,d){assert(t>=ctx.currentTime&&d>0);this.value=v}
   }})
  },
  createStereoPanner(){return Object.assign(node(),{pan:{value:0}})},
  createBuffer(channels,n,rate){
   assert.equal(channels,1);assert.equal(n,4*rate)
   const data=new Float32Array(n)
   samples.push(data)
   return {data,rate,getChannelData(ch){assert.equal(ch,0);return data}}
  },
  createBufferSource(){
   return Object.assign(node(),{
    start(t,offset){
     assert(this.loop&&this.buffer&&this.target)
     assert.equal(this.target.target.target,master)
     assert(t>=ctx.currentTime&&offset>=0&&offset<4)
     this.at=t;this.offset=offset;sources.push(this)
    },
    stop(t=ctx.currentTime){this.stopAt=t}
   })
  }
 }
 function tick(sec){
  ctx.currentTime+=sec
  for(const s of sources)if(s.stopAt<=ctx.currentTime&&s.onended)s.onended()
 }
 return {ctx,master,nodes,samples,sources,tick}
}
const rms=a=>Math.sqrt(a.reduce((acc,x)=>acc+x*x,0)/a.length)
function corr(a,b){
 return a.reduce((acc,x,i)=>acc+x*b[i],0)/a.length/rms(a)/rms(b)
}
// Read actual source data at the scheduled playback phase. No renderer,
// microphone, files, AudioContext or implementation-private test hook.
function render(s,origin){
 const {rate,data}=s.buffer
 const k=Math.round((origin-s.at+s.offset)*rate)
 return data.map((_,i)=>data[((i+k)%data.length+data.length)%data.length])
}

const fx=makeHear50(),bus=mock()
const on={on:true,mix:'both',offset:5}
fx.step(null,3,on)
fx.step(bus,3,{...on,muted:true})
fx.step(bus,3,{...on,hidden:true})
fx.step(bus,3,{on:false})
assert.equal(bus.nodes.size+bus.samples.length,0)
const [a,b]=fx.wave(5)
assert.deepEqual([a,b],wave50(5))
assert.notDeepEqual(a,b)
for(let n=0;n<=8;n++){
 const [left,right]=wave50(n)
 assert.deepEqual(left,a)
 for(const row of [left,right]){
  assert.equal(row.length,96)
  assert(row.every(x=>x>0&&x<=1))
 }
 assert.deepEqual(right,b.map((_,i)=>b[(96+i+(n-5)*6)%96]))
 const mismatch=rms(left.map((x,i)=>x-right[i]))
 if(n===5)assert(mismatch<.02)
 else assert(mismatch>.17)
}

fx.step(bus,0,on)
const origin=bus.ctx.currentTime
const [left,right]=bus.sources
assert.equal(left.at,right.at)
assert.equal(left.offset,right.offset)
assert.equal(left.target.gain.value,right.target.gain.value)
assert(left.target.gain.value>0&&left.target.gain.value<.09)
assert(left.target.target.pan.value<0&&right.target.target.pan.value>0)
const l=render(left,origin),r=render(right,origin)
const crop=(row,start,end)=>row.slice(Math.round(start*row.length/4),Math.round(end*row.length/4))
for(const row of [l,r]){
 assert(row.every(x=>Math.abs(x)<.96))
 assert(rms(row)>.05&&rms(row)<.13)
 assert(Math.abs(row[0]-row.at(-1))<.02)
 for(const at of [.65,1.45]){
  assert(rms(crop(row,at-.04,at))<.022)
  assert(rms(crop(row,at,at+.03))>.21)
 }
 for(const at of [.28,1.28,3.28])assert(rms(crop(row,at,at+.02))>.035)
 assert(rms(crop(row,1.8,1.86))<.02)
 for(let t=1.88;t<2.6;t+=.09)assert(rms(crop(row,t,t+.09))>.065)
 assert(rms(crop(row,2.78,2.85))<.02)
 assert(rms(crop(row,2.9,3.03))>.07)
}
for(const [start,end] of [[.28,.30],[.65,.76],[1.45,1.63],[1.86,2.78],[2.9,3.05]]){
 assert(corr(crop(l,start,end),crop(r,start,end))>.95)
}
assert(Math.abs(corr(crop(l,3.5,4),crop(r,3.5,4)))<.2)
assert(corr(l,r)>.98)
for(let i=1;i<=255;i++){
 bus.tick(1/30);fx.step(bus,i/30,on)
}
assert.equal(bus.sources.length,2)
for(const mix of ['left','right','both']){
 fx.step(bus,8.5,{...on,mix})
 assert.equal(left.target.gain.value>0,mix!=='right')
 assert.equal(right.target.gain.value>0,mix!=='left')
}
assert.equal(bus.sources.length,2,'solo should not move tape heads')
for(let offset=0;offset<=8;offset++){
 bus.tick(.12)
 fx.step(bus,bus.ctx.currentTime-origin,{...on,offset})
 const head=bus.sources.at(-1),rightMix=render(head,origin)
 assert.equal(left.stopAt,undefined)
 assert.equal(head.buffer,right.buffer)
 const correlation=corr(l,rightMix)
 assert(offset===5?correlation>.98:Math.abs(correlation)<.1)
 const levels=wave50(offset)[1]
 for(let i=0;i<96;i++){
  const window=crop(rightMix,i/24,(i+1)/24)
  if(rms(window)>.12)assert(levels[i]>.4)
  if(rms(window)<.013)assert(levels[i]<.16)
 }
 bus.tick(.09)
 assert.equal(bus.nodes.size,6)
}
assert.equal(bus.samples.length,2)
for(let i=0;i<40;i++){
 fx.step(bus,bus.ctx.currentTime-origin,{...on,offset:i%9})
 assert(bus.nodes.size<=9)
}
fx.step(bus,3.7,on)
const seek=bus.sources.at(-2)
assert.equal(seek.buffer,left.buffer)
assert(Math.abs((seek.offset+bus.ctx.currentTime-seek.at)-3.7)<1/24000)
bus.tick(.1)
assert.equal(bus.nodes.size,6)
for(const option of [{muted:true},{hidden:true},{on:false}]){
 fx.step(bus,3.8,{...on,...option})
 assert.equal(bus.nodes.size,0)
 fx.step(bus,3.8,on)
 assert.equal(bus.nodes.size,6)
}
bus.ctx.state='suspended'
fx.step(bus,3.8,on)
assert.equal(bus.nodes.size,0)
bus.ctx.state='running'
fx.step(bus,3.8,on)
assert.equal(bus.samples.length,2)
fx.step(null,3.8,on)
assert.equal(bus.nodes.size,0)
const next=mock(),final=mock()
fx.step(next,4.2,on)
fx.step(final,4.2,on)
assert.equal(next.nodes.size,0)
assert.deepEqual(bus.samples,final.samples)
fx.dispose();fx.dispose()
fx.step(final,4.2,on)
assert.equal(final.nodes.size,0)
assert.equal(final.sources.length,2)
assert.deepEqual(fx.wave(5),[a,b])
console.log('Room Tone PASS · 9 positions, 96 bars, timed PCM, both solos, seek, mute and disposal')
