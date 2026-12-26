import {panel51,dial51} from './view51.mjs'
import * as THREE from 'three'
import {checkCrossing51,context51,importWest51,embark51,presets51,reachLabels51,order51,walkTime51,sky51} from './crossing51.mjs'
import {stage51} from './stage51.js'
import {line51,replies51,relief51,outcome51} from './watch51.mjs'
import {notes51} from './log51.mjs'
import {channel51} from './tide51.mjs'
import audio51 from './audio51.json'

// The packed bank uses centisecond ticks and the same eight mouth shapes
// as the main campaign. Interpolate either side of a phoneme boundary.
const still51={open:0,close:0,wide:0,round:0}
const family51=[[0,0,0,0],[.016,1,0,0],[.14,.45,.03,.15],[.48,0,0,.88],[.4,0,.72,.04],[.76,0,.3,.07],[.24,.17,.32,0],[.32,0,.05,.1]]
function mouth51(row,seconds){
 const track=row[1],mark=seconds*100
 if(seconds<0||seconds>=row[2]-.025)return still51
 let low=0,high=track.length/2
 while(low<high){const j=(low+high)>>1;if(track[2*j]<=mark)low=j+1;else high=j}
 const i=Math.max(0,2*low-2),cur=family51[track[i+1]],prev=family51[track[i-1]??0],next=family51[track[i+3]??0]
 const u=.5*Math.max(0,1-(mark-track[i])/4.1),v=.5*Math.max(0,1-((track[i+2]??row[2]*100)-mark)/4.1)
 const mix=k=>cur[k]*(1-u-v)+prev[k]*u+next[k]*v
 const close=mix(1)
 return {open:Math.max(0,Math.min(1,mix(0)*(1-.77*close))),close,wide:mix(2),round:mix(3)}
}

// One media element per active line. A scene transition retires the old
// element before starting the next one. M and Y silence the current take
// without losing its place. The notes screen freezes the transport.
function narration51(q,message){
 let take=null
 function rest(){
  q.speaking=false;q.mouth=still51
 }
 function stop(){
  const old=take
  take=null;rest()
  if(old?.audio){
   old.audio.onended=old.audio.onerror=null
   old.audio.pause()
   old.audio.removeAttribute('src')
   old.audio.load()
  }
 }
 function fallback(row){
  if(take!==row||!row.audio)return
  row.audio.onerror=row.audio.onended=null
  row.audio.pause();row.audio=null
  if(!row.muted)message('Voice unavailable. Subtitles stay on. Press R to retry.')
 }
 function sync(line,spoken,replay=false){
  if(!line){stop();return}
  if(replay||!take||take.at!==line.at){
   stop()
   const clip=audio51[line.text]
   if(!clip)return
   const row=take={at:line.at,clip,paused:true,ended:false,token:0,audio:null}
   try{
    const audio=row.audio=new Audio()
    audio.preload='auto'
    audio.src='data:audio/mpeg;base64,'+clip[0]
    audio.onended=()=>{if(row===take){row.ended=true;rest()}}
    audio.onerror=()=>fallback(row)
   }catch{fallback(row)}
  }
  const row=take,a=row.audio
  row.muted=q.mute||!spoken
  if(!a)return
  a.muted=row.muted
  if(q.paused){
   row.token++;row.paused=true;a.pause();rest();return
  }
  if(!row.paused||row.ended)return
  row.paused=false
  const token=++row.token
  try{
   a.play()?.catch(()=>{if(row.token===token)fallback(row)})
  }catch{fallback(row)}
 }
 function step(){
  if(!take||q.paused||take.ended){rest();return}
  const seconds=take.audio?take.audio.currentTime:q.clock
  q.speaking=seconds>=0&&seconds<take.clip[2]
  q.mouth=q.speaking?mouth51(take.clip,seconds):still51
 }
 rest()
 return {sync,step,stop}
}
export function playWest51(){
 const $=id=>document.getElementById(id),canvas=$('world'),ui=$('ui'),slot='ebb-west-51-e1'
 const message=txt=>{$('status').textContent=txt}
 if(!canvas.getContext('webgl2',{antialias:true,alpha:false})){
  ui.innerHTML='<section><h2>WebGL 2 is required.</h2><p>Try a desktop browser with hardware acceleration enabled.</p></section>'
  return
 }
 const render=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false})
 render.toneMapping=THREE.ACESFilmicToneMapping
 render.toneMappingExposure=1.14
 const world=stage51(),q={keys:{},clock:0,pulse:0,mute:false,walk:null,bus:null,paused:true}
 let w=embark51(0),old=null,mode='intro',preview=null,last=performance.now(),stamp='',saved=0,spoken=true,hide=false,drag=null
 const scale=()=>{render.setPixelRatio(Math.min(1.5,devicePixelRatio||1,2060/innerWidth))
  render.setSize(innerWidth,innerHeight,false);world.c.aspect=innerWidth/innerHeight}
 scale()
 window.addEventListener('resize',scale)
 const confirm=v=>v&&checkCrossing51(v)?v:null
 try{old=confirm(JSON.parse(localStorage.getItem(slot)))}catch{}
 function save(){
  if(mode==='intro'||!checkCrossing51(w))return
  old=JSON.parse(JSON.stringify(w));saved=0
  try{localStorage.setItem(slot,JSON.stringify(old))}catch{message('Storage unavailable. Use P to export.')}
 }
 function triggerAudio(){
  if(!q.bus)try{
   const ctx=new AudioContext(),master=ctx.createGain()
   master.connect(ctx.destination);q.bus={ctx,master}
  }catch{}
  if(q.bus){
   q.bus.master.gain.value=q.mute||q.paused?0:.84
   if(q.bus.ctx.state==='suspended')q.bus.ctx.resume().catch(()=>{})
  }
 }
 const voice=narration51(q,message)
 function speak(replay=false){
  voice.sync(mode!=='intro'&&w.talk&&line51(w.a),spoken,replay)
 }
 function pause(x){
  mode=x;q.paused=mode!=='play';q.keys={};q.walk=null;hide=false;stamp=''
  triggerAudio();speak()
 }
 const keycap=(k,txt,hot=false)=>'<button type="button" data-key="'+k+'" class="'+(hot?'hot':'')+'"><kbd>'+
  (({escape:'Esc',arrowleft:'←',arrowright:'→',enter:'↵'})[k]||k.toUpperCase())+'</kbd> '+txt+'</button>'
 function title(){
  const cards=presets51.map(([title,desc],i)=>keycap(String(i+1),'<span><b>'+title+'</b><em>'+desc+'</em></span>')).join('')
  const intro='<small>The Ebb Line &nbsp; / &nbsp; West Pier &nbsp; · &nbsp; 51</small><h1>Change of Watch</h1>'
  if(preview)return '<section>'+intro+'<p>'+notes51(preview.a)[0][1]+'</p><p>This starts a separate chapter save. Starting over replaces the current Wren slot. Your main game save is untouched.</p><nav>'+keycap('escape','Back')+keycap('e',preview.a.met||preview.talk?'Continue this crossing':'Begin at Last Lock',true)+'</nav></section>'
  return '<section>'+intro+'<p>Iris has turned the launch around. On a ferry slip, in the space for the seventh passenger, she found a name.</p><small>Choose a history</small><div class="tickets">'+cards+'</div><nav>'+
    (old?keycap('e','Resume Wren',true)+keycap('p','Export'):'')+keycap('o','Import save')+'</nav><p>Standalone chapter · Desktop · Headphones optional</p></section>'
 }
 function notes(){
  return '<section class="notes"><small>Field notes &nbsp; / &nbsp; West Pier</small><h2>Change of Watch</h2><p>WASD moves. Drag or use the arrow keys to look around. Shift runs. G walks to a lead. At the wheel, G engages the automatic crossing. Use E to leave the helm. H walks back.</p>'+
    notes51(w.a).map(([k,v])=>'<article><small>'+k+'</small><p>'+v+'</p></article>').join('')+
    '<nav>'+keycap('k','Back',true)+keycap('p','Export')+keycap('l','Save & exit')+'</nav></section>'
 }
 function paint(){
  const {b,a,p,talk,seated}=w,west=b.dock==='west',aboard=p.area==='boat'
  const {near,goal,options,signal}=context51(w),g=keycap
  const fresh=[mode,preview?.prior.verdict,hide,near,goal,signal,!!q.walk,q.walk?.id,seated,talk,a.at,a.light,a.shift,a.done,a.echo,a.home,b.dock,b.auto,b.lights,w.weather,w.to,w.view,p.area,p.z>14,spoken,q.mute].join(':')
  if(stamp===fresh)return
  stamp=fresh
  ui.className=mode==='intro'?'intro':''
  ui.hidden=hide
  if(mode==='intro'){ui.innerHTML=title();return}
  if(mode==='notes'){ui.innerHTML=notes();return}
  const {tag,heading,head,insert,line,actions,sub}=panel51(w,q,(k,v,h)=>g(({'←':'arrowleft','→':'arrowright',esc:'escape'})[k]||k,v,h),true,spoken)
  ui.innerHTML='<header><div><small>'+tag+'</small><h2>'+heading+'</h2></div><nav>'+head+'</nav></header>'+insert+'<footer><small>'+sub+'</small>'+(line?'<p>'+line+'</p>':'')+'<nav>'+actions+'</nav></footer>'
 }
 function action(k){
  message('')
  if(k==='p'){
   const state=mode==='intro'?old:w
   if(!state)return
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({west51:state})],{type:'application/json'}))
   a.href=url;a.download='Ebb-Line-Wren.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);return
  }
  if(mode==='intro'){
   if(k==='o'){$('import').click();return}
   if(/^[1-3]$/.test(k))preview=embark51(+k-1)
   if(k==='escape')preview=null
   if((k==='e'||k==='enter')&&(preview||old)){
    w=preview||JSON.parse(JSON.stringify(old));preview=null;q.clock=0;q.pulse=0;pause('play');save()
   }
   stamp='';paint();return
  }
  if(k==='l'){save();pause('intro');paint();return}
  if(mode==='notes'){
   if(k==='escape'||k==='k')pause('play')
   else if(k.startsWith('arrow')){
    const page=ui.querySelector('.notes')
    page.scrollBy(0,page.clientHeight*.72*(['arrowup','arrowleft'].includes(k)?-1:1))
    return
   }
  }else if(k==='k'||k==='escape'&&!q.walk&&!w.talk){pause('notes')}
  else if(k==='m'){q.mute=!q.mute;triggerAudio();speak()}
  else if(k==='y'){
   spoken=!spoken;speak()
  }else if(k==='r'&&w.talk){q.clock=0;speak(true)}
  else if(k==='f'&&!w.talk){hide=!hide}
  else{
   const before=w.talk&&w.a.at
   if(!order51(w,q,k))return
   if(before!==(w.talk&&w.a.at)){q.clock=0;speak()}
   hide=false;save()
  }
  stamp='';paint()
 }
 ui.addEventListener('click',e=>{
  const key=e.target.closest('button')?.dataset.key
  if(key)action(key)
 })
 $('import').onchange=async e=>{
  const f=e.target.files[0];if(!f)return
  e.target.value=''
  try{
   if(f.size>3000000)throw Error()
   const data=JSON.parse(await f.text()),next=importWest51(data)
   if(!next)throw Error()
   preview=next;stamp='';paint();message('Save loaded for preview. Press E to start.')
  }catch{message('Choose a Wren save or a V50 or V51 export after Room Tone.')}
 }
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return
  const k=e.key.toLowerCase()
  if(k==='enter'&&e.target.tagName==='BUTTON')return
  e.preventDefault()
  if(!e.repeat){q.keys[k]=true;action(k)}
 })
 window.addEventListener('keyup',e=>{delete q.keys[e.key.toLowerCase()]})
 window.addEventListener('blur',()=>{q.keys={};drag=null})
 window.addEventListener('pagehide',()=>{save();voice.stop()})
 document.addEventListener('visibilitychange',()=>{
  last=performance.now()
  if(document.hidden&&mode==='play'){save();pause('notes');paint()}
 })
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
 canvas.onpointermove=e=>{
  if(!drag||w.talk||w.seated||q.paused)return
  const p=w.p,y=p.yaw-(e.clientX-drag[0])*.005
  p.yaw=Math.atan2(Math.sin(y),Math.cos(y))
  w.pitch=Math.min(.66,Math.max(-.89,w.pitch-(e.clientY-drag[1])*.004))
  q.walk=null;drag=[e.clientX,e.clientY]
 }
 function frame(now){
  const dt=Math.min(.125,Math.max(0,(now-last)/1000));last=now
  const elapsed=q.paused?0:dt
  const feet=elapsed?walkTime51(w,q,dt):0
  saved+=elapsed;q.clock+=elapsed
  if(mode==='intro'&&!old){w.b.time+=dt}
  voice.step()
  world.step(w,q,elapsed,feet)
  if(mode==='intro'){
   const c=world.c
   c.position.set(-5.8,4.75,7.3);c.fov=56;c.lookAt(8.8,2.87,-4.35);c.updateProjectionMatrix()
  }
  paint();dial51(w,$)
  render.render(world.scene,world.c)
  if(saved>2.4)save()
  requestAnimationFrame(frame)
 }
 paint();requestAnimationFrame(frame)
}
