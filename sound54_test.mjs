import assert from 'node:assert/strict'
import {makePoolSound54} from './sound54.mjs'
import {points54} from './baths54.js'
import {actCase54} from './case54.mjs'
import {first54} from './time54.mjs'

const ids={5.87:'slosh',3.64:'fan',.48:'tile',.57:'tap',.96:'hold',1.58:'answer',
 .205:'click',.9:'match',.39:'error',.83:'coin'}
function mock(mode='3d'){
 const all=[],live=new Set(),nodes=new Set(),buffers=[]
 const param=()=>({value:0,setTargetAtTime(v,t,tau){
  assert(Number.isFinite(v)&&Number.isFinite(t)&&tau>0);this.value=v
 }})
 const node=o=>{
  nodes.add(o);o.connect=t=>o.to=t
  o.disconnect=()=>assert(nodes.delete(o),'double disconnect')
  return o
 }
 let max=0
 const master={},ctx={state:'running',currentTime:0,
  createBuffer:(ch,n,hz)=>{
   assert.equal(ch,1);assert.equal(hz,16000)
   const a=new Float32Array(n);buffers.push(a)
   return {duration:n/hz,getChannelData:i=>{assert.equal(i,0);return a}}
  },
  createGain:()=>node({gain:param()}),
  createBufferSource:()=>node({playbackRate:param(),start(t,offset){
   assert(offset>=0&&offset<this.buffer.duration)
   assert(this.playbackRate.value>0)
   assert.equal(t,0)
   this.id=ids[this.buffer.duration];assert(this.id)
   this.end=ctx.currentTime+this.buffer.duration/this.playbackRate.value
   live.add(this);all.push(this);max=Math.max(max,live.size)
   this.g=this.to.gain
   this.pan=mode==='3d'?this.to.to.to:mode==='stereo'?this.to.to:null
   this.mix=(this.pan||this.to).to
   assert.equal(this.mix.to,master)
  },stop(){assert(live.delete(this),'stopped twice')}})
 }
 if(mode==='3d'){
  ctx.createPanner=()=>node({positionX:param(),positionY:param(),positionZ:param()})
  ctx.createBiquadFilter=()=>node({frequency:param(),Q:param()})
 }else if(mode==='stereo')ctx.createStereoPanner=()=>node({pan:param()})
 return {ctx,master,buffers,live,all,peak:()=>max,find:id=>[...live].find(v=>v.id===id),
  count:id=>all.filter(v=>v.id===id).length,
  empty(){assert.equal(live.size,0);assert.equal(nodes.size,0)},
  tick(dt){
   ctx.currentTime+=dt
   for(const v of live){
    assert(v.g.value>=0&&v.g.value<.18)
    if(!v.loop&&v.end<ctx.currentTime){live.delete(v);v.onended()}
   }
  }}
}

const full=mock(),stereo=mock('stereo'),mono=mock('mono')
const jobs=new Map()
let ticket=0
globalThis.requestIdleCallback=f=>{jobs.set(++ticket,f);return ticket}
globalThis.cancelIdleCallback=k=>assert(jobs.delete(k))
const preview=makePoolSound54()
for(const budget of [2,16,24]){
 assert.equal(jobs.size,1)
 const [key,fn]=jobs.entries().next().value
 jobs.delete(key);fn({timeRemaining:()=>budget})
}
preview.dispose()
assert.equal(jobs.size,0)
delete globalThis.requestIdleCallback
delete globalThis.cancelIdleCallback
const pool=makePoolSound54()
const w={p:{area:'orchard',x:1485,z:-36.87,yaw:0},pool54:first54(),b:{dock:'orchard'},
 orchard53:{coda:true,outcome:'coSign'},x52:{done:true},a:{done:true}}
const q={keys:{}}
let bus=full,frames=0
function tick(n=1,feet=0){
 for(let i=0;i<n;i++){
  bus?.tick(.025)
  pool.step(bus,w,q,.025,feet)
  frames++
 }
}
function heard(id){const v=bus.find(id);assert(v,id+' missing');return v}
function at(id){Object.assign(w.p,points54[id]);tick()}
function press(key){assert(actCase54(w,q,key),key);tick()}
tick();full.empty()
w.p.x=1499
tick(30,.075);assert.equal(full.count('tile'),0)
const outside=heard('slosh')
at('gate')
const entryLevel=heard('slosh').g.value
assert(entryLevel>outside.g.value)
press('e');heard('coin')
tick(90)
assert.equal(full.count('coin'),1)
assert(!full.find('coin'))
press('escape')
w.p.z=-43;tick()
for(let i=0;i<100;i++){w.p.x+=.0657;tick(1,.0657)}
assert(full.count('tile')>=9&&full.count('tile')<=10)
assert(full.all.filter(o=>o.id==='tile').some(o=>o.pan.positionX.value<0))
tick(30)
at('lane')
const water=heard('slosh')
assert(water.g.value>entryLevel)
assert(water.pan.positionX.value<0)
assert(water.pan.positionZ.value<0)
assert(water.pan.positionY.value<0)
w.p.yaw=Math.PI;tick()
assert(water.pan.positionX.value>0)
assert(water.pan.positionZ.value>0)
const normal=water.mix.gain.value
q.speaking=true;tick();assert(water.mix.gain.value<normal/2)
q.speaking=false;tick();assert.equal(water.mix.gain.value,normal)
const count=full.count('tile')
w.talk=true
tick(36,.1)
assert.equal(full.count('tile'),count)
at('clock')
Object.assign(w.pool54,{gate:true,place:'clock',at:'align'})
press('arrowleft');press('arrowleft');assert.equal(full.count('click'),2)
press('e');heard('error')
press('arrowleft');press('arrowleft');press('e');heard('match')
assert.equal(w.pool54.at,'fit')
tick(80);assert.equal(full.count('match'),1)
at('lane')
Object.assign(w.pool54,{met:true,place:'lane',at:'knock'})
press('2');heard('hold')
press('1');press('1');press('2')
assert.equal(full.count('tap'),2);heard('answer')
assert.equal(w.pool54.at,'knockBack')
tick(120);assert.equal(full.count('answer'),1)
for(let i=0;i<96;i++){q.sfx54={id:'tap'};tick()}
assert.equal(full.count('tap'),98)
assert(full.peak()<=9)
q.mute=true;q.sfx54={id:'coin'};tick();full.empty()
q.mute=false;tick()
assert.equal(full.count('coin'),1,'replayed on unmute')
q.paused=true;tick();full.empty()
q.paused=false;tick();assert.equal(full.count('coin'),1)
bus.ctx.state='suspended';tick();full.empty()
bus.ctx.state='running';tick();heard('slosh')
bus=stereo;tick();full.empty()
assert(heard('slosh').pan.pan.value<0)
w.p.yaw=Math.PI;tick()
assert(heard('slosh').pan.pan.value>0)
bus=mono;tick();stereo.empty();heard('fan')
bus=null;tick();mono.empty()
bus=full;tick()
w.p.area='boat';tick();full.empty()
w.p.area='orchard';tick();heard('slosh')
pool.dispose();pool.dispose();tick();full.empty()
const seen=new Set(full.all.map(v=>v.id))
assert.deepEqual([...seen].sort(),Object.values(ids).sort())
let samples=0
for(const a of full.buffers){
 let peak=0,power=0,mean=0
 for(const v of a){peak=Math.max(peak,Math.abs(v));power+=v*v;mean+=v}
 assert(peak>=.7&&peak<.85&&power/a.length>.00003&&Math.abs(mean/a.length)<.01)
 assert(Math.abs(a[0])===0&&Math.abs(a.at(-1))===0)
 samples+=a.length
}
function energy(id,a,b){
 const signal=full.all.find(x=>x.id===id).buffer.getChannelData(0)
 return signal.slice(Math.round(a*16000),Math.round(b*16000)).reduce((p,v)=>p+v*v,0)
}
assert(energy('tap',.15,.2)>0)
assert(energy('hold',.27,.4)>energy('tap',.27,.4)*5)
assert(energy('answer',.83,.96)>energy('hold',.83,.96)*5)
console.log('Lark audio passed',{frames,sounds:seen.size,samples,maxLive:full.peak()})
