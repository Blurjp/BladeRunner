import assert from 'node:assert/strict'
import {makeYardSound59} from './yardSound59.mjs'

const contexts=[],nodes=[],sources=[],buffers=[]
let ramps=0
function param(min,max){
 return {value:0,setTargetAtTime(value,t,tau){
  assert.ok(value>=min&&value<=max&&t>=0&&tau>0)
  this.value=value;ramps++
 }}
}
function node(o){
 const v={...o,connect(target){this.next=target},disconnect(){this.next=null}}
 nodes.push(v);return v
}
class Context{
 constructor(){this.currentTime=0;this.destination={};this.state='suspended';contexts.push(this)}
 createGain(){return node({gain:param(0,1)})}
 createStereoPanner(){return node({pan:param(-1,1)})}
 createBufferSource(){
  const src=node({playbackRate:param(0,1.5),start(){assert.ok(this.next&&this.buffer);this.live=true},stop(){this.live=false}})
  sources.push(src);return src
 }
 createBuffer(channels,count,rate){
  assert.equal(channels,1);assert.equal(rate,24000)
  const samples=new Float32Array(count)
  buffers.push(samples)
  return {getChannelData(index){assert.equal(index,0);return samples}}
 }
 resume(){this.state='running'}
 close(){this.state='closed'}
}
const old=[globalThis.AudioContext,globalThis.webkitAudioContext]
const live=()=>sources.filter(o=>o.live)
const volume=i=>live()[i].next.gain.value
try{
 globalThis.AudioContext=globalThis.webkitAudioContext=undefined
 const service=makeYardSound59()
 service.step({place:'yard',weather:0})
 service.play('glass')
 assert.equal(service.enable(true),false)
 assert.equal(contexts.length,0)
 globalThis.AudioContext=Context
 assert.ok(service.enable(true)&&service.enable(true))
 assert.equal(contexts.length,1)
 const ctx=contexts[0]
 assert.equal(ctx.state,'running')
 assert.equal(live().length,10)
 const n=ramps
 service.step();service.step()
 assert.equal(n,ramps)
 const spaces=new Set()
 for(let weather=0;weather<5;weather++){
  service.step({place:'yard',weather,height:0,moving:false})
  const wind=volume(8)
  assert.ok(wind>0);spaces.add(wind)
  assert.equal(volume(9),0)
  service.step({place:'cradle',height:2,level:2,moving:false})
  assert.ok(volume(8)>wind)
 }
 assert.equal(spaces.size,5)
 for(const [from,to] of [[2,0],[0,1],[1,2]]){
  service.step({place:'cradle',level:from,moving:false,door:0})
  const rates=[],gain=[]
  for(let i=1;i<=90;i++){
   ctx.currentTime+=1/50
   const u=i/90
   service.step({moving:true,height:from+(to-from)*u*u*(3-2*u)})
   rates.push(live()[9].playbackRate.value);gain.push(volume(9))
  }
  for(const values of [rates,gain])assert.ok(values[45]>values[0]*1.4&&values[45]>values.at(-1)*1.4)
  service.step({moving:false,level:to,door:.55})
  assert.ok(volume(7)>0&&volume(9)===0&&volume(6)===0)
 }
 service.step({place:'press',moving:false,level:1,door:1})
 assert.ok(volume(4)>.1&&volume(8)===0&&volume(9)===0)
 const records=new Set()
 for(const id of ['ratchet','jam','glass','slide','phone','press','catch','depart','arrive','paper']){
  service.play(id)
  assert.equal(live().length,11)
  const event=live()[10]
  const pcm=event.buffer.getChannelData(0)
  records.add(pcm)
  assert.ok(!event.loop&&pcm[0]===0&&pcm.at(-1)===0)
  const peak=pcm.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
  assert.ok(peak>.71&&peak<.78)
  event.onended();assert.equal(live().length,10)
 }
 assert.equal(records.size,10)
 service.step({height:NaN,place:'bad',level:-12,weather:100})
 for(const id of [null,{},'guide','draught','constructor','__proto__'])service.play(id)
 assert.equal(live().length,10)
 const cached=buffers.length
 for(let i=0;i<48;i++)service.play('ratchet')
 assert.equal(live().length,14)
 assert.equal(service.enable(false),false)
 assert.equal(live().length,0)
 service.play('slide')
 assert.ok(service.enable(true))
 assert.equal(buffers.length,cached)
 assert.equal(contexts.length,1)
 ctx.close()
 assert.ok(service.enable(true))
 assert.equal(contexts.length,2);assert.equal(live().length,10)
 service.dispose();service.dispose()
 assert.ok(!service.enable(true)&&contexts.every(c=>c.state==='closed'))
 assert.equal(live().length,0)
 assert.ok(!nodes.some(n=>n.next))
 // Wren owns and can replace its bus, including on mono devices.
 const bus={ctx:new Context(),master:{}}
 delete Context.prototype.createStereoPanner
 globalThis.AudioContext=undefined
 const shared=makeYardSound59(bus)
 assert.ok(shared.enable(true))
 shared.step({place:'cradle',weather:0,moving:true,height:.85,door:0})
 shared.play('slide');shared.play('paper')
 for(const v of live())assert.equal(v.next.next.next,bus.master)
 const prev=bus.ctx
 bus.ctx=new Context()
 assert.ok(shared.enable(true))
 assert.equal(prev.state,'running')
 assert.equal(live().length,10)
 shared.dispose()
 assert.ok(bus.ctx.state==='running'&&!live().length&&!nodes.some(n=>n.next))
 assert.ok(!makeYardSound59({ctx:{state:'closed'}}).enable(true))
 console.log('Outside Room sound passed',cached,'cached clips, 3 cradle legs, mono and stereo buses')
}finally{
 ;[globalThis.AudioContext,globalThis.webkitAudioContext]=old
}
