import assert from 'node:assert/strict'
import {makeSignal52,testGlow52} from './signal52.mjs'
import {firstLift52,stepLift52,rideLift52,callLift52,rooms52,shaft52} from './gallery52.js'
import {firstExchange52,setExchange52} from './exchange52.js'
import {keyDesk52} from './operator52.mjs'

// A simulated Web Audio graph records live topology, offsets and rates.
// Test changes of context, removing the headphones and interruptions.
function bus(stereo=true){
 const all=[],active=new Set(),nodes=new Set(),buffers=[],rates=[]
 let max=0
 const node=o=>{
  nodes.add(o)
  o.connect=n=>o.target=n
  o.disconnect=()=>assert(nodes.delete(o),'double disconnect')
  return o
 }
 const param=()=>({value:0,setTargetAtTime(v,t,tau){
  assert(Number.isFinite(v)&&Number.isFinite(t)&&tau>0);this.value=v
 }})
 const ctx={state:'running',currentTime:0,
  createGain:()=>node({gain:param()}),
  createBuffer:(ch,n,hz)=>{
   assert.equal(ch,1);assert.equal(hz,16000)
   const data=new Float32Array(n)
   const b={duration:n/hz,data,getChannelData:i=>{assert.equal(i,0);return data}}
   buffers.push(b);return b
  },
  createBufferSource:()=>node({
   playbackRate:param(),
   start(t,offset){
    assert.equal(t,0)
    assert(offset>=0&&offset<this.buffer.duration)
    assert(this.playbackRate.value>0&&this.target.gain.value>=0)
    this.offset=offset
    this.end=ctx.currentTime+(this.buffer.duration-offset)/this.playbackRate.value
    all.push(this);active.add(this)
    max=Math.max(max,active.size)
   },
   stop(){assert(active.delete(this),'double stop')}
  })
 }
 if(stereo)ctx.createStereoPanner=()=>node({pan:param()})
 function tick(dt){
  ctx.currentTime+=dt
  for(const v of active){
   if(!v.loop&&v.end<=ctx.currentTime){active.delete(v);v.onended()}
   if(v.buffer.duration===1.71)rates.push(v.playbackRate.value)
  }
 }
 return {ctx,master:{},all,buffers,rates,tick,
  live:t=>[...active].find(v=>v.buffer.duration===t),
  has:v=>active.has(v),count:t=>all.filter(v=>v.buffer.duration===t).length,
  max:()=>max,silent:()=>{assert.equal(active.size,0);assert.equal(nodes.size,0)}}
}
const a=bus(),fx=makeSignal52(),desk=firstExchange52(),lift=firstLift52()
const q={clock:0,mute:false,speaking:false,paused:false}
const w={p:{area:'home',x:0,z:0},b:{weather:.62},desk52:desk,lift52:lift,x52:{at:''},talk:false}
function step(dt=1/60){
 a.tick(dt)
 if(!q.paused)q.clock+=dt
 const original=JSON.stringify([w,q])
 fx.step(a,w,q,dt)
 assert.equal(JSON.stringify([w,q]),original)
}
const wait=(n,dt=.05)=>{for(let i=0;i<n;i++)step(dt)}
const place=spot=>{w.p={area:'west',...rooms52[spot]};step()}
function ride(to,occupied=true){
 if(occupied)Object.assign(w.p,shaft52)
 else place('lift'+to)
 step()
 const travel=occupied?rideLift52:callLift52
 assert(travel(lift,to));step()
 assert(a.live(.872))
 for(let i=0;i<200&&lift.phase!=='idle';i++){
  assert(stepLift52(lift,.042))
  if(occupied)w.p.level=lift.level
  step(.042)
  assert.equal(!!a.live(1.71),lift.phase==='moving')
 }
 assert.equal(lift.level,to)
 assert.equal(lift.phase,'idle')
}
function use(k,spoken){
 assert(keyDesk52(w,q,k),'Unhandled operator input '+k)
 if(spoken)w.x52={place:'console',at:spoken}
 step(.097)
}
fx.step(null,w,q,.1);step();a.silent()
place('shop')
const cooler=a.live(3.72)
assert(cooler)
const before=cooler.target.gain.value,left=cooler.target.target.pan.value
Object.assign(w.p,{z:23});step()
assert(cooler.target.gain.value>before*1.8)
assert(left>0);w.p.yaw=0;step()
assert(cooler.target.target.pan.value<0)
place('entrance');assert(!a.has(cooler))
ride(1)
assert(a.rates.length>12&&Math.max(...a.rates)>1.63*Math.min(...a.rates))
assert.equal(a.count(.872),2);assert.equal(a.count(.343),2)
assert(a.count(.157)>=3)
place('console')
const carrier=a.live(2.86)
assert(carrier)
w.talk=true;w.x52.at='patch';step()
assert.equal(a.count(.083),0)
use('1');use('arrowright');use('2');use('arrowleft');use('3');use('arrowright')
assert.equal(a.count(.083),3)
use('4');use('6');assert.equal(a.count(.168),2)
use('e');assert.equal(q.hint52,'wrong');assert.equal(desk.mode,'idle')
assert(a.live(.954)&&!a.live(.954).loop)
for(let i=0;i<24;i++)use('e')
assert.equal(a.count(.954),1);assert(!a.live(.954))
use('a');use('e','local')
const local=a.live(7.28)
assert(local?.loop)
assert.deepEqual([desk.cabinet,desk.bay,desk.extension],[36,10,8])
w.x52.at='patch';step()
use('7');assert(!desk.record);use('c','proof');assert(desk.record&&a.live(.329))
assert(a.live(.242)&&a.has(local))
assert(!a.live(.329).loop)
w.x52.at='ink';wait(40)
assert.equal(a.count(.329),1);assert(!a.live(.329))
w.x52.at='patch'
use('6');assert(!a.has(local)&&!a.live(.329)&&a.live(.214))
use('6');use('5');use('e','outside')
const remote=a.live(6.23)
assert(remote?.loop)
w.x52.at='patch';step()
use('8');assert(a.has(remote));use('c','june');assert(!a.has(remote))
const outgoing=a.live(.795)
assert(outgoing&&!outgoing.loop)
const master=outgoing.target.target.target
q.speaking=true;step();assert(master.gain.value<.4)
q.speaking=false;step();assert.equal(master.gain.value,1)
wait(26);w.x52.at='introduce';wait(19)
assert.equal(a.count(.795),1);assert(!a.has(outgoing))
w.x52.at='patch'
use('x');use('8');use('c');assert(a.live(.795))
const repeated=a.live(.795)
use('x');assert(!a.has(repeated))
use('e');assert(a.live(6.23))
w.talk=false;step();assert(!a.live(6.23)&&!a.live(.114)&&a.has(carrier))
w.talk=true;step();assert(a.live(6.23)&&!a.live(.114))
q.mute=true;step();a.silent()
q.mute=false;step()
const cycle=a.all.length
for(let i=0;i<4;i++){use('6');use('6');use('e')}
assert(a.all.length>cycle)
w.x52={place:'eddie',at:'after'};step();assert(!a.live(6.23)&&!a.live(.114)&&!a.live(.168))
w.talk=false
ride(2)
place('roof');assert(a.live(4.69))
w.talk=true;w.x52.at='rooftest';q.clock=0;step()
const roof=a.live(4.1)
assert(roof?.loop);assert(Math.abs(roof.offset-1/60)<.00001)
wait(236)
assert.equal(a.count(4.1),1,'no retrigger during a sustained test')
q.paused=true;step();a.silent()
q.paused=false;step()
assert(Math.abs(a.live(4.1).offset-q.clock%4.1)<1e-6)
q.clock=0;step()
assert(a.live(4.1).offset<.02,'rewinding resyncs the pulse')
w.x52.at='end';step();assert(!a.live(4.1))
w.talk=false
ride(0,false)
assert.equal(a.count(.872),6)
a.ctx.state='suspended';step();a.silent()
a.ctx.state='running';place('shop')
assert(a.live(3.72))
fx.step(null,w,q,0);a.silent()
step();assert(a.live(3.72))
const b=bus(false)
fx.step(b,w,q,.1);a.silent();assert(b.live(3.72))
w.p.area='boat';fx.step(b,w,q,.1);b.silent()
w.p.area='west';fx.step(b,w,q,.1);assert(b.live(3.72))
fx.dispose();fx.dispose();fx.step(b,w,q,.1);b.silent()
function power(v,at,end){
 let sum=0,data=v.buffer.data.subarray(Math.round(at*16000),Math.round(end*16000))
 for(const x of data)sum+=x*x
 return Math.sqrt(sum/data.length)
}
for(const t of [-3,0,.041,.39,.78,1.79,4.09,NaN,Infinity])assert.equal(testGlow52(t),0)
for(const [t,d] of [[.09,.22],[.49,.22],[.89,.69]]){
 for(const phase of [0,4.1,41])assert.equal(testGlow52(phase+t+d/2),1)
 assert(power(roof,t+.02,t+d-.03)>.26)
}
for(const t of [.422,.826,1.83])assert(power(roof,t,t+.024)<.03)
assert(power(local,.07,.412)>5*power(local,2.1,3.1))
assert(power(remote,.33,.55)>1.2*power(remote,1.92,2.05))
assert(power(outgoing,.09,.48)>5*power(outgoing,.64,.78))
assert.equal(new Set(a.buffers.map(b=>b.duration)).size,18)
assert.equal(a.buffers.length,19) // cooler buffer recreated after detaching the context
let bytes=0
for(const {data} of a.buffers){
 bytes+=data.byteLength
 let peak=0,energy=0
 for(const x of data){assert(Number.isFinite(x));peak=Math.max(peak,Math.abs(x));energy+=x*x}
 assert(peak>.999&&peak<=1)
 assert(Math.sqrt(energy/data.length)>.007)
 assert(!data[0]&&!data.at(-1))
}
assert(bytes<2800000)
assert(a.max()<=11)
console.log('Exchange audio passed',{clips:new Set(a.buffers.map(b=>b.duration)).size,bytes,maxSources:a.max(),pulses:3})
