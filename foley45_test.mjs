import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const script=readFileSync(new URL('foley45.js',import.meta.url),'utf8')

// A small WebAudio double. Inspect generated PCM directly and advance scheduled
// voices with a virtual audio clock. Nothing here opens a device or browser.
function setup(){
 const s={mute15:false},doc={hidden:false}
 const make=Function('s','document',`
  let audioBus17
  ${script}
  return {start:foley45,set:bus=>audioBus17=bus}
 `)(s,doc)
 function install(){
  const starts=[],live=new Set(),clips=[]
  const ctx={currentTime:1,state:'running',sampleRate:48000}
  const node=()=>{
   const out={connect(to){assert(to);this.to=to},disconnect(){live.delete(out)}}
   live.add(out)
   return out
  }
  ctx.createGain=()=>({...node(),gain:{value:1}})
  ctx.createStereoPanner=()=>({...node(),pan:{value:0}})
  ctx.createBuffer=(channels,size,rate)=>{
   assert.equal(channels,1)
   assert(rate>=8000&&rate<=48000&&size>0&&size<rate)
   const samples=new Float32Array(size)
   const clip={size,rate,duration:size/rate,samples,getChannelData:j=>(assert.equal(j,0),samples)}
   clips.push(clip)
   return clip
  }
  ctx.createBufferSource=()=>Object.assign(node(),{
   playbackRate:{value:1},
   start(t){
    assert(Number.isFinite(t)&&t>=ctx.currentTime)
    assert(this.buffer&&this.playbackRate.value>0)
    assert(this.to.gain.value>0&&this.to.gain.value<.4)
    assert(Math.abs(this.to.to.pan.value)<=1)
    assert.equal(this.to.to.to,master)
    this.at=t;starts.push(this)
   },
   stop(){this.stopped=true}
  })
  const master={}
  make.set({ctx,master})
  function settle(){
   ctx.currentTime+=3
   for(const src of starts)if(!src.stopped&&src.onended)src.onended()
   assert.equal(live.size,0)
  }
  return {starts,live,clips,ctx,settle}
 }
 const fx=make.start(),b={node:'chair',tear:0,detent:1,note:false,pay:null}
 const step=(node=b.node,seconds=0,active=true)=>{b.node=node;fx.step(b,{phase:node,seconds},active)}
 return {fx,b,step,install,s,doc}
}

{
 const {fx,b,step,install,s,doc}=setup()
 fx.step(null,{},false)
 step('tin')
 step('lid')
 const {ctx,starts,live,settle}=install()
 step('lid')
 assert.equal(starts.length,0)
 step('receiver')
 assert.equal(starts.length,9)
 assert(live.size>0)
 for(let i=0;i<90;i++)step('receiver',i/60)
 assert.equal(starts.length,9)
 s.mute15=true
 step('receiver')
 assert.equal(live.size,0)
 assert(starts.every(x=>x.stopped))
 step('eve')
 s.mute15=false
 step('eve')
 ctx.state='suspended'
 step('printer')
 ctx.state='running'
 step('printer')
 doc.hidden=true
 step('pencil')
 doc.hidden=false
 step('pencil')
 assert.equal(starts.length,9)
 step('tab')
 settle()
 const base=starts.length
 b.tear=.41
 step()
 assert(starts.length>base&&starts.length<=base+4)
 const rip=starts.length
 for(let i=0;i<50;i++)step()
 assert.equal(starts.length,rip)
 step('tab',0,false)
 step('tab')
 assert.equal(starts.length,rip)
 b.tear=1
 step('normal')
 assert.equal(starts.length,rip+1)
 step('rail')
 b.detent=2
 step()
 step()
 assert.equal(starts.length,rip+2)
 step('rail',0,false)
 step('rail')
 assert.equal(starts.length,rip+2)
 b.pay='eli'
 step('returned')
 assert.equal(starts.length,rip+9)
 const next=install()
 step()
 assert.equal(live.size,0)
 assert.equal(next.starts.length,0)
 step('returnedBack')
 assert.equal(next.starts.length,8)
 fx.dispose()
 fx.dispose()
 step('scrape')
 assert.equal(next.live.size,0)
 assert.equal(next.starts.length,8)
}

for(const [name,pay,count] of [['paid','kit',0],['shared','share',3],['returned','eli',6]]){
 const {b,step,install,fx}=setup(),{ctx,settle,starts}=install()
 step('rail')
 b.pay=pay
 step(name)
 const coins=starts.slice(0,6)
 assert.equal(starts.length,7)
 assert.deepEqual(coins.map(x=>Math.round(1000*(x.at-ctx.currentTime))),[0,72,127,229,311,394])
 assert.equal(coins.filter(x=>x.to.to.pan.value<0).length,6-count)
 settle()
 step('push')
 step(name+'Back')
 const sent=starts.slice(7)
 assert.equal(sent.length,count+2)
 assert.equal(Math.round((sent[1].at-ctx.currentTime)*1000),432)
 assert(sent.slice(2).every(x=>x.buffer===coins[0].buffer))
 for(let i=2;i+1<sent.length;i++)assert(sent[i+1].at-sent[i].at>.10)
 settle()
 fx.dispose()
}

{
 const {b,step,fx,install}=setup(),{starts,clips,live,settle,ctx}=install()
 step('chair')
 for(const [cue,count] of Object.entries({
  lid:1,receiver:9,eve:2,paper:2,printer:2,tab:1,normal:1,pencil:2,drawn:7,signed:5,
  sharedBack:5,pencilTime:9,ask:2,yes:0,scrape:3,centre:2
 })){
  const n=starts.length
  b.pay='share'
  if(cue==='normal')b.tear=1
  step(cue)
  assert.equal(starts.length-n,count,cue)
  if(cue==='scrape'){
   const [a,pause,last]=starts.slice(-3)
   assert(pause.at-a.at-a.buffer.duration/a.playbackRate.value>.16)
   assert(last.at-ctx.currentTime<.9)
  }
  settle()
 }
 b.note=true
 const n=starts.length
 step('yes')
 assert.equal(starts.length,n+5)
 assert.equal(clips.length,12)
 assert(new Set(clips.map(x=>x.samples.slice(5,14).join(','))).size===12)
 for(const {samples:v} of clips){
  let peak=0,power=0
  assert(v[0]===0&&v.at(-1)===0)
  for(const value of v){assert(Number.isFinite(value));peak=Math.max(peak,Math.abs(value));power+=value*value}
  assert(peak<1&&power/v.length>.00001)
 }
 // A storm of native input remains bounded, even before any onended callbacks.
 step('rail')
 for(let i=0;i<400;i++){b.detent=i%3;step()}
 assert(live.size<=24*3)
 fx.dispose()
 assert.equal(live.size,0)
}

{
 const {fx,b,step,install}=setup(),{starts}=install()
 b.tear=.53
 step('tab')
 step('tab')
 assert.equal(starts.length,0)
 fx.step(null,{},false)
 step('paid')
 assert.equal(starts.length,0)
 fx.dispose()
}
console.log('Lamplight foley PASS, six physical payments, 0/3/6 coins sent back, paper, pauses, restore, mute, disposal')
