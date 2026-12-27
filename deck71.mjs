import {takes71} from './takes71.mjs'

export const duration=10.6
const cues=[['hall','Daniel1',0],['launch','Marnie1',0],['hall','Daniel2',5.6],['launch','Marnie2',5.6]]
export const caption71=(ch,t)=>cues.filter(([side,,start])=>(ch==='both'||side===ch)&&start===(t>=5.6?5.6:0))
 .map(([side,id])=>[side,takes71[id].text])
export function deck71(host,notice){
 let ctx,library,channels,nodes=[],at=0,playing=false,generation=0,channel='both',start=0,active=false,loading=false
 const q=id=>host.querySelector('#'+id)
 const meter=q('meter71'),ticker=q('clock71'),toggle=q('play71'),cc=q('caption71')
 const options=Array.from(host.querySelectorAll('[data-channel]'))
 const elapsed=()=>Math.min(duration,playing?Math.max(at,ctx.currentTime-start):at)
 function stop(reset=false){
  at=reset?0:elapsed()
  playing=loading=false;generation++
  for(const n of nodes){try{n.stop()}catch{}n.disconnect()}
  nodes=[]
  refresh()
 }
 function select(to){
  channel=to
  for(const opt of options)opt.setAttribute('aria-pressed',String(opt.dataset.channel===to))
  if(channels)for(const [key,g] of Object.entries(channels)){
   g.gain.setTargetAtTime(to==='both'?.54:to===key?.86:0,ctx.currentTime,.009)
  }
  refresh()
 }
 function refresh(){
  if(!active)return
  const time=elapsed()
  meter.value=String(Math.round(time*100))
  ticker.textContent='06:04:'+String(Math.floor(12+time)).padStart(2,'0')+' · '+time.toFixed(1)+'s'
  toggle.textContent=loading?'Cancel':playing?'Pause':time>=duration?'Replay':'Play'
  const phase=channel+(time<5.6?0:1)
  if(cc.dataset.phase!==phase){
   cc.dataset.phase=phase
   const items=caption71(channel,time)
   cc.replaceChildren()
   for(const [side,text] of items){
    const p=document.createElement('div'),label=document.createElement('b')
    label.textContent=side==='hall'?'Hall':time>=5.6?'Pilot':'Gate'
    p.append(label,document.createTextNode('  '+text));cc.append(p)
   }
  }
 }
 function decode(id){
  const data=atob(takes71[id].src.split(',')[1])
  return ctx.decodeAudioData(Uint8Array.from(data,s=>s.charCodeAt(0)).buffer)
 }
 async function begin(){
  if(!active)return
  if(loading||playing){stop();return}
  const token=++generation
  if(at>=duration-.01)at=0
  loading=true;refresh()
  try{
   if(!ctx){
    ctx=new AudioContext()
    channels={hall:ctx.createGain(),launch:ctx.createGain()}
    for(const gain of Object.values(channels))gain.connect(ctx.destination)
    select(channel)
   }
   await ctx.resume()
   if(token!==generation||!active)return
   library??=Promise.all(cues.map(([,key])=>decode(key)))
   const sounds=await library
   if(token!==generation||!active)return
   start=ctx.currentTime+.025-at
   cues.forEach(([side,,time],i)=>{
    const offset=Math.max(0,at-time)
    if(offset>=sounds[i].duration)return
    const n=ctx.createBufferSource()
    n.buffer=sounds[i];n.connect(channels[side]);nodes.push(n)
    n.start(start+Math.max(time,at),offset)
   })
   playing=true;loading=false;refresh()
  }catch{
   if(token!==generation)return
   library=null;stop();notice('Use the slider to read both transcripts.')
  }
 }
 function seek(value){
  const again=playing||loading
  stop();at=Math.max(0,Math.min(duration,value));refresh()
  if(again&&at<duration)begin()
 }
 toggle.onclick=begin
 for(const b of options)b.onclick=()=>select(b.dataset.channel)
 meter.oninput=()=>seek(+meter.value/100)
 q('first71').onclick=()=>seek(0)
 q('last71').onclick=()=>seek(5.6)
 function bind(type,st,auto){
  stop(true)
  active=type==='talk'&&!!st.row?.deck
  host.hidden=!active
  if(active){
   select(st.row.solo||'both')
   if(auto)begin()
  }
 }
 function frame(st,sky){
  if(playing&&elapsed()>=duration)stop()
  refresh()
  return {channel:active?channel:'both',playing,progress:active?elapsed()/duration:0,weather:sky,file:st?.file71||''}
 }
 function clear(){stop(true);active=false;host.hidden=true}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',()=>stop())
 return {bind,frame,clear}
}
