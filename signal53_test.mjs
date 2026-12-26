import assert from 'node:assert/strict'
import {makeOrchardSound53} from './signal53.mjs'
import {firstTide53,berth53} from './tide53.mjs'
import {points53,spine53,floor53} from './orchard53.js'
import {dry53} from './weight53.mjs'
import {actCase53} from './case53.mjs'

const ids={4.76:'bitt',.68:'grate',3.38:'simmer',.59:'cloth',.42:'tare',.109:'tick',
 .198:'stop',.54:'settle',.69:'paper',.55:'rim',3.47:'leaves',.91:'pane',3.11:'pump',
 3.75:'wire',.354:'hook'}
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
// The optional browser prewarm must neither start audio nor survive teardown.
const scheduled=new Map()
let jobs=0
globalThis.requestIdleCallback=f=>{scheduled.set(++jobs,f);return jobs}
globalThis.cancelIdleCallback=id=>assert(scheduled.delete(id))
const background=makeOrchardSound53()
for(const remaining of [2,18,9]){
 assert.equal(scheduled.size,1)
 const [id,fn]=scheduled.entries().next().value
 scheduled.delete(id);fn({timeRemaining:()=>remaining})
}
background.dispose();assert.equal(scheduled.size,0)
delete globalThis.requestIdleCallback;delete globalThis.cancelIdleCallback
const engine=makeOrchardSound53(),full=mock(),stereo=mock('stereo'),mono=mock('mono')
let bus=full,frames=0
const b={...firstTide53(),...berth53('orchard'),dock:'orchard'}
const w={b,p:{area:'boat',x:-2.8,z:1.53,yaw:0},x52:{done:true,outcome:'stay'},orchard53:dry53()}
const q={clock:0},d=w.orchard53
function step(n=1){
 for(let i=0;i<n;i++){
  const h=1/40
  b.time+=h;q.clock+=h;bus?.tick(h);frames++
  engine.step(bus,w,q,h)
 }
}
function at(name){
 w.p={area:'orchard',...points53[name]};step()
}
function cue(place,at){
 w.talk=!!at;d.place=place;d.at=at;step()
}
const level=id=>bus.find(id).g.value
const heard=id=>assert(bus.find(id),'missing '+id)
const quiet=id=>assert(!bus.find(id),'stale '+id)

engine.step(null,w,q,0)
w.p.area='west';step();full.empty()
w.p.area='boat';b.x=1390;step();full.empty()
b.x=1434;step()
heard('bitt')
const far=level('bitt')
b.x=1455.2;step()
assert(level('bitt')>far*2)
const pan=bus.find('bitt').pan
assert(pan.positionX.value>0&&pan.positionY.value>0)
w.p.yaw=Math.PI;step()
assert(pan.positionX.value<0)
q.mute=true;step();bus.empty()
q.mute=false;step();heard('bitt')
q.paused=true;step();bus.empty()
q.paused=false;b.weather=.7
at('steps')

// Each of the six flights gets its own response on ascent and descent.
// The walking surface and user yaw are those used by the pilot module.
for(const path of [spine53,[...spine53].reverse()]){
 let flights=0
 for(let j=1;j<path.length;j++){
  const a=points53[path[j-1]],c=points53[path[j]],old=bus.count('grate')
  const dh=Math.abs(floor53(c.x,c.z)-floor53(a.x,a.z))
  const n=Math.ceil(Math.hypot(c.x-a.x,c.z-a.z)/.09)
  for(let i=1;i<=n;i++){
   w.p.x=a.x+(c.x-a.x)*i/n;w.p.z=a.z+(c.z-a.z)*i/n
   assert.notEqual(floor53(w.p.x,w.p.z),null)
   step()
  }
  const hits=bus.count('grate')-old
  if(dh>2){assert(hits>=8&&hits<=10,'grate count '+hits);flights++}
  else assert.equal(hits,0)
 }
 assert.equal(flights,6)
}
step(70);quiet('grate')
at('shelter');heard('simmer')
const mix=bus.find('simmer').mix.gain
assert.equal(mix.value,1)
cue('shelter','borrowed');heard('cloth')
assert(mix.value<.6&&mix.value>.3)
q.speaking=true;step();assert(mix.value<.3)
q.speaking=false;cue('','');assert.equal(mix.value,1)
at('store');quiet('simmer')
d.bunks=true
cue('store','weigh');q.mass53=12
const press=key=>{assert(actCase53(w,q,key));step()}
quiet('tare');press('e');heard('tare')
assert(d.zero)
step(30);quiet('tare')
press('arrowleft');heard('tick')
press('e');heard('stop')
step(25);quiet('stop')
q.paused=true;step();bus.empty()
q.paused=false;step();quiet('stop');quiet('tare')
const repeatBefore=bus.all.length
q.mute=true;step();bus.empty()
q.mass53=14;q.retry53=false;step();q.mute=false;step()
assert.equal(bus.all.length,repeatBefore,'replayed a silent change after unmute')
q.paused=true;step();q.mass53=11;q.paused=false;step()
assert.equal(bus.all.length,repeatBefore,'replayed a saved mass after pause')
for(let i=0;i<7;i++)press('arrowright')
assert.equal(q.mass53,18)
assert.equal(bus.count('tick'),8)
press('e');assert.equal(d.at,'thirty');heard('settle');quiet('tick')
step(25);quiet('settle')
cue('store','cut');heard('paper')
cue('','');at('graft');heard('leaves')
const leaf=level('leaves')
b.weather=1;step();assert(level('leaves')>leaf)
const prior=bus.count('pane');step(430)
assert(bus.count('pane')>prior)
cue('graft','cup');heard('rim')
cue('','');w.x52.outcome='boat';step();quiet('leaves')
w.x52.outcome='lease';step();heard('leaves')
at('watch');heard('pump');quiet('leaves');quiet('wire')
cue('watch','phone');heard('hook');heard('wire')
assert(bus.find('wire').pan.positionX.value>.8)
assert(bus.find('pump').pan.positionX.value<0)
w.talk=false;step();quiet('hook');quiet('wire')
w.talk=true;step()
cue('watch','hold');d.invited=true;cue('','')
heard('wire')
at('graft');quiet('wire')
at('watch');heard('wire')
cue('watch','decide');d.outcome='coSign';cue('watch','filed');heard('wire')
cue('','');heard('hook');quiet('wire')
step(30);quiet('hook')
bus.ctx.state='suspended';step();full.empty()
bus.ctx.state='running';step();heard('pump')
bus=stereo;step();full.empty()
at('shelter');assert(bus.find('simmer').pan.pan.value>0)
w.p.yaw=Math.PI;step();assert(bus.find('simmer').pan.pan.value<0)
bus=mono;step();stereo.empty();heard('simmer')
bus=null;step();mono.empty()
bus=full;step();heard('simmer')
engine.dispose();engine.dispose();step();full.empty()

const sounds=new Set(full.all.map(v=>v.id))
assert.deepEqual([...sounds].sort(),Object.values(ids).sort())
let samples=0
for(const a of full.buffers){
 assert.equal(Math.abs(a[0]),0);assert.equal(Math.abs(a.at(-1)),0)
 let peak=0,power=0,mean=0
 for(const v of a){peak=Math.max(peak,Math.abs(v));power+=v*v;mean+=v}
 assert(peak>.23&&peak<.9&&power/a.length>.00004&&Math.abs(mean/a.length)<.01)
 samples+=a.length
}
assert(full.peak()<=11)
console.log('Orchard sound passed',{frames,sounds:sounds.size,grate:full.count('grate'),maxLive:full.peak(),buffers:full.buffers.length,samples})
