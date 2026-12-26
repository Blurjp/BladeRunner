import {dial51} from './view51.mjs'
import {panel52,stamp52,notes52} from './view52.mjs'
import * as THREE from 'three'
import {presets51,embark51} from './crossing51.mjs'
import {context52,checkCrossing52,importWest52,order52,walkTime52,cue52,beat52} from './crossing52.mjs'
import {stage52} from './stage52.js'
import {starts52,arrive52} from './start52.mjs'
import {makeSignal52} from './signal52.mjs'
import {localVoice52} from './speech52.mjs'
import audio52 from './audio52.json'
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
   const clip=audio52[line.text]||audio51[line.text]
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
export function playWest52(){
 const $=id=>document.getElementById(id),canvas=$('world'),ui=$('ui'),slot='ebb-west-52-e1'
 const message=txt=>{$('status').textContent=txt}
 if(!canvas.getContext('webgl2',{antialias:true,alpha:false})){
  ui.innerHTML='<section><h2>WebGL 2 is required.</h2><p>Try a desktop browser with hardware acceleration enabled.</p></section>'
  return
 }
 const render=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false})
 render.toneMapping=THREE.ACESFilmicToneMapping
 render.toneMappingExposure=1.14
 const sound=makeSignal52(),world=stage52(),q={keys:{},clock:0,pulse:0,mute:false,walk:null,bus:null,paused:true}
 let w=embark51(0),old=null,mode='intro',preview=null,last=performance.now(),stamp='',saved=0,spoken=true,hide=false,drag=null
 const titleScene=embark51()
 titleScene.p={area:'west',level:2,x:1494.13,yaw:0,z:13.26}
 Object.assign(titleScene.b,{x:1464.3,dock:'west',time:31,weather:.61})
 titleScene.talk=true;titleScene.x52={place:'roof',at:'rooftest',done:false}
 const opening={clock:0,pulse:0,mute:true,paused:false,speaking:false}
 const scale=()=>{render.setPixelRatio(Math.min(1.5,devicePixelRatio||1,2060/innerWidth))
  render.setSize(innerWidth,innerHeight,false);world.c.aspect=innerWidth/innerHeight}
 scale()
 window.addEventListener('resize',scale)
 const confirm=v=>v&&importWest52({west52:v})
 try{old=confirm(JSON.parse(localStorage.getItem(slot)||localStorage.getItem('ebb-west-51-e1')))}catch{}
 function save(){
  if(mode==='intro'||!checkCrossing52(w))return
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
 const voice=Object.keys(audio52).length?narration51(q,message):localVoice52(q,message)
 function speak(replay=false){
  voice.sync(mode!=='intro'&&cue52(w),spoken,replay)
 }
 function pause(x){
  mode=x;q.paused=mode!=='play';q.keys={};q.walk=null;hide=false;stamp=''
  triggerAudio();speak()
 }
 const keycap=(k,txt,hot=false)=>'<button type="button" data-key="'+k+'" class="'+(hot?'hot':'')+'"><kbd>'+
  (({escape:'Esc',arrowleft:'←',arrowright:'→',enter:'↵'})[k]||k.toUpperCase())+'</kbd> '+txt+'</button>'
 function title(){
  const row=offset=>([title,desc],i)=>keycap(String(i+offset),'<span><b>'+title+'</b><em>'+desc+'</em></span>')
  const cards=presets51.map(row(4)).join(''),starts=starts52.map(row(1)).join('')
  const intro='<small>The Ebb Line &nbsp; / &nbsp; West Pier &nbsp; · &nbsp; 52</small><h1>The Long Ring</h1>'
  if(preview){
   const here=preview.a.done
   const info=here?(preview.x52?.log?.length?'West Pier · '+notes52(preview)[0][1]:starts52[['open','quiet','relief'].indexOf(preview.a.outcome)][1]):notes52(preview)[0][1]
   return '<section>'+intro+'<p>'+info+'</p><p>This replaces the West Pier chapter save. Your main game and your earlier Wren save are untouched.</p><nav>'+keycap('escape','Back')+keycap('e',here?'Continue at West Pier':preview.a.met||preview.talk?'Continue this crossing':'Begin at Last Lock',true)+'</nav></section>'
  }
  return '<section>'+intro+'<p>Two rings. The same number every morning. An ace of hearts in your sleeve.</p><small>Begin at Ward Seven · Choose a history</small><div class="tickets">'+starts+'</div><details><summary>Begin earlier · Pilot Wren</summary><div class="tickets">'+cards+'</div></details><nav>'+
    (old?keycap('e','Resume',true)+keycap('p','Export'):'')+keycap('o','Import save')+'</nav><p>Standalone chapter · Desktop · Headphones optional</p></section>'
 }
 function notes(){
  return '<section class="notes"><small>Field notes &nbsp; / &nbsp; West Pier</small><h2>The Long Ring</h2><p>WASD moves. Drag or use the arrow keys to look around. Shift runs. G walks to a lead. At the wheel, G engages the automatic crossing. Use E to leave the helm. H returns to the helm. U boards the lift. Use 7, 8 or 9 for a floor. Z changes the weather.</p>'+
    notes52(w).map(([k,v])=>'<article><small>'+k+'</small><p>'+v+'</p></article>').join('')+
    '<nav>'+keycap('k','Back',true)+keycap('p','Export')+keycap('l','Save & exit')+'</nav></section>'
 }
 function paint(){
  const {b,a,p,talk,seated}=w,west=b.dock==='west',aboard=p.area==='boat'
  const {near,goal,options,signal}=context52(w),g=keycap
  const fresh=[mode,stamp52(w,q),preview?.prior.verdict,hide,near,goal,signal,!!q.walk,q.walk?.id,seated,talk,a.at,a.light,a.shift,a.done,a.echo,a.home,b.dock,b.auto,b.lights,w.weather,w.to,w.view,p.area,p.z>14,spoken,q.mute].join(':')
  if(stamp===fresh)return
  stamp=fresh
  ui.className=mode==='intro'?'intro':''
  ui.hidden=hide
  if(mode==='intro'){ui.innerHTML=title();return}
  if(mode==='notes'){ui.innerHTML=notes();return}
  const {tag,heading,head,insert,line,actions,sub}=panel52(w,q,(k,v,h)=>g(({'←':'arrowleft','→':'arrowright',esc:'escape'})[k]||k,v,h),true,spoken)
  ui.innerHTML='<header><div><small>'+tag+'</small><h2>'+heading+'</h2></div><nav>'+head+'</nav></header>'+insert+'<footer><small>'+sub+'</small>'+(line?'<p>'+line+'</p>':'')+'<nav>'+actions+'</nav></footer>'
 }
 function action(k){
  message('')
  if(k==='p'){
   const state=mode==='intro'?old:w
   if(!state)return
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({west52:state})],{type:'application/json'}))
   a.href=url;a.download='Ebb-Line-West-Pier.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);return
  }
  if(mode==='intro'){
   if(k==='o'){$('import').click();return}
   if(/^[1-6]$/.test(k))preview=+k<4?arrive52(+k-1):embark51(+k-4)
   if(k==='escape')preview=null
   if((k==='e'||k==='enter')&&(preview||old)){
    w=preview||JSON.parse(JSON.stringify(old));preview=null;q.clock=0;q.pulse=0;q.focus52='wide';q.hint52='';q.pulses52='';q.retry52=false;walkTime52(w,q,0);pause('play');save()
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
   const before=beat52(w)
   if(!order52(w,q,k))return
   if(before!==(beat52(w))){q.clock=0;speak()}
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
   const data=JSON.parse(await f.text()),next=importWest52(data)
   if(!next)throw Error()
   preview=next;stamp='';paint();message('Save loaded for preview. Press E to start.')
  }catch{message('Choose a West Pier or Wren save, or a campaign export after Room Tone.')}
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
  const feet=elapsed?walkTime52(w,q,dt):0
  saved+=elapsed;q.clock+=elapsed
  if(mode==='intro'){
   opening.clock+=dt;titleScene.b.time+=dt
   world.step(titleScene,opening,dt,0)
   const drift=.014*Math.sin(opening.clock*.24)
   world.c.setViewOffset(innerWidth,innerHeight,-innerWidth*(.234+drift),0,innerWidth,innerHeight)
  }else{
   if(world.c.view?.enabled)world.c.clearViewOffset()
   voice.step();q.line52=cue52(w);world.step(w,q,elapsed,feet)
  }
  sound.step(q.bus,w,q,elapsed)
  paint();dial51(w,$)
  render.render(world.scene,world.c)
  if(saved>2.4)save()
  requestAnimationFrame(frame)
 }
 paint();requestAnimationFrame(frame)
}
