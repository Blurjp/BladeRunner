import {makeCoachAudio55} from './coachAudio55.mjs'
function check(value,msg='check failed'){if(!value)throw Error(msg)}
const clips=[],sources=[],contexts=[],nodes=[]
let ramps=0
function param(limit){
 return {value:0,setTargetAtTime(value,time,tau){
  check(Math.abs(value)<=limit&&time>=0&&tau>0,'bad automation')
  this.value=value;ramps++
 }}
}
function node(props){
 const n={...props,connect(target){this.next=target},disconnect(){this.next=null}}
 nodes.push(n)
 return n
}
class Sound{
 constructor(){this.state='suspended';this.currentTime=0;this.destination={};contexts.push(this)}
 createBuffer(c,n,rate){
  check(c===1&&rate===24000)
  const ch=new Float32Array(n)
  clips.push(ch)
  return {getChannelData(i){check(i===0);return ch}}
 }
 createBufferSource(){
  const o=node({start(){check(this.buffer&&this.next);this.live=true},stop(){this.live=false}})
  sources.push(o)
  return o
 }
 createGain(){return node({gain:param(1)})}
 createStereoPanner(){return node({pan:param(1)})}
 close(){this.state='closed'}
 resume(){this.state='running'}
}
const previous=[globalThis.AudioContext,globalThis.webkitAudioContext]
const live=()=>sources.filter(o=>o.live)
try{
 globalThis.AudioContext=globalThis.webkitAudioContext=undefined
 const a=makeCoachAudio55()
 a.step({stage:1,screen:true,weather:3,seat:'graham'})
 check(!a.enable(true))
 globalThis.AudioContext=Sound
 check(!contexts.length&&a.enable(true))
 check(live().length===4&&contexts[0].state==='running'&&clips.length===4)
 const start=ramps
 a.step();a.step()
 check(start===ramps,'automation stacked')
 const stages=[0,1,2,3,4,5]
 for(const stage of stages)for(const seat of ['aisle','beth','graham','vestibule']){
  for(const weather of [0,1,2,3,4]){
   contexts[0].currentTime+=.05
   a.step({stage,seat,weather,screen:!!(stage%2),channel:['open','family','june'][stage%3]})
  }
 }
 check(live().length===4&&live()[3].next.gain.value===0,'dry weather')
 a.step({stage:5,weather:0,outside:true})
 check(live()[1].next.gain.value===.006&&live()[3].next.gain.value>.13,'off coach')
 a.step({outside:false,channel:'open',screen:false})
 check(live()[1].next.gain.value===.031,'back inside')
 for(const id of ['latch','plug','seat','screen','arrival','turn','call']){
  a.play(id)
  check(live().length===5&&live()[4].buffer)
  live()[4].onended()
  check(live().length===4)
 }
 check(clips.length===11)
 let samples=0
 for(const pcm of clips){
  let peak=0,energy=0
  for(const x of pcm){peak=Math.max(peak,Math.abs(x));energy+=x*x}
  check(peak>.78&&peak<.8&&energy>.05,'PCM')
  check(pcm[0]===0&&pcm[pcm.length-1]===0,'boundary')
  samples+=pcm.length
 }
 for(let i=0;i<55;i++)a.play('plug')
 check(live().length===9&&clips.length===11)
 a.enable(false);a.play('seat')
 check(!live().length)
 check(a.enable(true)&&live().length===4&&clips.length===11)
 a.dispose();a.dispose()
 check(!a.enable(true)&&!live().length&&!nodes.some(n=>n.next)&&contexts[0].state==='closed')
 Sound.prototype.createStereoPanner=undefined
 const b=makeCoachAudio55()
 check(b.enable(true));b.play('screen')
 check(live().length===5)
 b.dispose()
 check(!live().length&&!nodes.some(n=>n.next))
 console.log('Cabin mix passed',{samples,ramps,clips:11,states:120})
}finally{
 for(const [i,name] of ['AudioContext','webkitAudioContext'].entries()){
  if(previous[i]===undefined)delete globalThis[name]
  else globalThis[name]=previous[i]
 }
}
