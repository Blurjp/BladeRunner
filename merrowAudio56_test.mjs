import {makeMerrowAudio56} from './merrowAudio56.mjs'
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
  const o=node({playbackRate:param(1.5),start(){check(this.buffer&&this.next);this.live=true},stop(){this.live=false}})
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
 const a=makeMerrowAudio56()
 a.step({place:'desk',level:0,weather:0})
 check(!a.enable(true)&&!contexts.length,'no audio API')
 globalThis.AudioContext=Sound
 check(a.enable(true)&&a.enable(true),'enable')
 const ctx=contexts[0]
 check(ctx.state==='running'&&live().length===8&&clips.length===8,'single mix')
 const start=ramps
 a.step();a.step()
 check(start===ramps,'duplicate automation')
 const volume=i=>live()[i].next.gain.value
 const image=()=>live().map(o=>o.next.gain.value).join('/')
 const spaces=new Set()
 for(const [level,place] of ['desk','press','room'].entries()){
  const conditions=new Set()
  for(let weather=0;weather<5;weather++){
   ctx.currentTime+=.1
   a.step({place,level,weather})
   conditions.add(image())
   if(weather===4)check(volume(2)===0,'dry window')
   if(weather===0)check(volume(2)>0,'rain')
  }
  check(conditions.size===5,'weather')
  spaces.add(image())
 }
 check(spaces.size===3,'three interiors')
 const open=[]
 for(let level=0;level<3;level++){
  a.step({place:'lift',level,moving:false,door:1})
  open.push(volume(level+3))
  a.step({door:.5})
  check(volume(7)>.12&&volume(6)===0,'moving gate')
  a.step({door:0})
  check(volume(7)===0&&volume(level+3)<open[level]*.1,'gate seal')
 }
 for(const [from,to] of [[0,2],[2,1],[1,0]]){
  a.step({level:from,moving:false,door:0})
  const gains=[],rates=[]
  for(let i=1;i<=120;i++){
   const u=i/120
   ctx.currentTime+=1/50
   a.step({moving:true,height:from+(to-from)*u*u*(3-2*u)})
   gains.push(volume(6))
   rates.push(live()[6].playbackRate.value)
  }
  for(const list of [gains,rates])check(list[60]>list[0]*1.4&&list[60]>list.at(-1)*1.4,'motor follows travel')
  a.step({level:to,moving:false,door:1})
  check(volume(6)===0&&volume(7)===0,'stopped')
 }
 a.step({weather:null,place:{},height:NaN,door:Infinity,moving:'false'})
 for(const bad of ['__proto__','motor',undefined,'',null])a.play(bad)
 check(live().length===8,'ambient beds are private')
 for(const id of ['phone','press','catch','paper','depart','arrive']){
  a.play(id)
  check(live().length===9&&!live()[8].loop&&live()[8].buffer,id)
  live()[8].onended()
  check(live().length===8,'release '+id)
 }
 check(clips.length===14,'distinct sounds')
 let samples=0
 for(const [i,pcm] of clips.entries()){
  let peak=0,energy=0,step=0
  for(let j=0;j<pcm.length;j++){
   const x=pcm[j]
   peak=Math.max(peak,Math.abs(x));energy+=x*x
   if(j)step=Math.max(step,Math.abs(pcm[j-1]-x))
  }
  check(peak>.75&&peak<.77&&energy>.05,'PCM '+i)
  if(i<8)check(Math.abs(pcm[0]-pcm.at(-1))<=step,'loop seam')
  else check(pcm[0]===0&&pcm.at(-1)===0,'contact boundary')
  samples+=pcm.length
 }
 for(let i=0;i<50;i++)a.play('press')
 check(live().length===12&&clips.length===14,'voice and buffer limits')
 check(!a.enable(false)&&!live().length,'mute')
 a.play('paper')
 check(!live().length&&a.enable(true)&&live().length===8&&clips.length===14,'resume')
 ctx.close()
 check(a.enable(true)&&contexts.length===2&&live().length===8,'reconnect')
 a.dispose();a.dispose()
 check(!a.enable(true)&&!live().length&&!nodes.some(n=>n.next)&&contexts.every(c=>c.state==='closed'),'dispose')
 Sound.prototype.createStereoPanner=undefined
 globalThis.AudioContext=undefined;globalThis.webkitAudioContext=Sound
 const b=makeMerrowAudio56()
 check(b.enable(true));b.play('paper')
 check(live().length===9,'mono')
 b.dispose()
 check(!live().length&&!nodes.some(n=>n.next))
 const shared=new Sound(),master=shared.createGain(),c=makeMerrowAudio56({ctx:shared,master})
 check(c.enable(true),'shared bus')
 c.step({place:'room',level:2,weather:1})
 c.dispose()
 check(shared.state==='running'&&!live().length,'hotel ended campaign audio')
 shared.close()
 console.log('Merrow mix passed',{samples,ramps,clips:14,journeys:3})
}finally{
 for(const [i,name] of ['AudioContext','webkitAudioContext'].entries()){
  if(previous[i]===undefined)delete globalThis[name]
  else globalThis[name]=previous[i]
 }
}
