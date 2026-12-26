import {board55} from './stop55.mjs'
import {panel53,stamp53,notes53,dial53} from './view53.mjs'
import * as THREE from 'three'
import {presets51,embark51} from './crossing51.mjs'
import {caseContext53,validCase53,readCase53,actCase53,tickCase53,cue53,beat53} from './case53.mjs'
import {stage53} from './stage53.js'
import {starts53,arrive53} from './tour53.mjs'
import {starts52,arrive52} from './start52.mjs'
import {makeOrchardSound53} from './signal53.mjs'
import {makeSignal52} from './signal52.mjs'
import {localVoice52} from './speech52.mjs'
import audio53 from './audio53.json'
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
function narration51(q,message,extra){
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
   const clip=extra?.[line.text]||audio53[line.text]||audio52[line.text]||audio51[line.text]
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
const defaultDeck={panel53,stamp53,notes53,dial53,caseContext53,validCase53,readCase53,actCase53,tickCase53,cue53,beat53,stage53}
export function playWest53(deck=defaultDeck){
 const {panel53,stamp53,notes53,dial53,caseContext53,validCase53,readCase53,actCase53,tickCase53,cue53,beat53,stage53}=deck
 const $=id=>document.getElementById(id),canvas=$('world'),ui=$('ui'),slot=deck.slot||'ebb-west-53-e1'
 const message=txt=>{$('status').textContent=txt}
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false})
 if(!gl&&!deck.chart){
  ui.innerHTML='<section><h2>WebGL 2 is required.</h2><p>Try a desktop browser with hardware acceleration enabled.</p></section>'
  return
 }
 const render=gl?new THREE.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false}):null
 if(render){
  render.toneMapping=THREE.ACESFilmicToneMapping
  render.toneMappingExposure=1.14
 }else canvas.setAttribute('aria-label','Wren navigation chart')
 const orch=makeOrchardSound53(),sound=makeSignal52(),world=render?stage53():{c:new THREE.PerspectiveCamera(),step:deck.chart(canvas)},q={keys:{},clock:0,pulse:0,mute:false,walk:null,bus:null,paused:true}
 let w=embark51(0),old=null,mode='intro',preview=null,last=performance.now(),stamp='',saved=0,spoken=true,hide=false,drag=null
 const titleScene=embark51()
 titleScene.p={area:'orchard',x:1481.12,yaw:-Math.PI/2,z:-46.93}
 Object.assign(titleScene.b,{x:1455.2,z:-21.98,heading:Math.PI,dock:'orchard',time:31,weather:.61})
 titleScene.talk=true;titleScene.x52={done:true,outcome:'lease'};titleScene.orchard53={place:'graft',at:'thursday'}
 const opening={clock:0,pulse:0,mute:true,paused:false,speaking:false,line53:{at:'thursday',actor:75,gesture:'rest',shot:'portrait',emotion:'quiet'}}
 deck.opening?.(titleScene,opening)
 const scale=()=>{if(!render)return
  render.setPixelRatio(Math.min(1.5,devicePixelRatio||1,2060/innerWidth))
  render.setSize(innerWidth,innerHeight,false);world.c.aspect=innerWidth/innerHeight}
 scale()
 window.addEventListener('resize',scale)
 let parent=null,pending=null
 function confirm(v){
  if(!v)return null
  if(deck.campaign&&v.campaign60){
   const world=deck.campaign(v[deck.schema],v.campaign60)
   if(!world)return null
   const next=deck.unpack(world)
   if(!next)return null
   parent=next.parent
   return next.w
  }
  return readCase53({[deck.schema||'west53']:v})
 }
 try{old=confirm(JSON.parse(localStorage.getItem(slot)||(deck.prior&&localStorage.getItem(deck.prior))||(deck.earlier&&localStorage.getItem(deck.earlier))||(deck.lark&&localStorage.getItem(deck.lark))||(deck.baths&&localStorage.getItem(deck.baths))||(deck.wall&&localStorage.getItem(deck.wall))||(deck.bridge&&localStorage.getItem(deck.bridge))||localStorage.getItem('ebb-west-53-e1')||localStorage.getItem('ebb-west-52-e1')||localStorage.getItem('ebb-west-51-e1')))}catch{}
 function save(){
  if(mode==='intro'||!validCase53(w))return
  old=JSON.parse(JSON.stringify(w));saved=0
  try{localStorage.setItem(slot,JSON.stringify(parent?{[deck.schema]:old,campaign60:parent}:old))}catch{message('Storage unavailable. Use P to export.')}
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
 const voice=Object.keys(audio52).length?narration51(q,message,deck.audio):localVoice52(q,message)
 function speak(replay=false){
  const row=mode!=='intro'&&cue53(w)
  voice.sync(row&&!/^(house|merrow|morning|outside|return|windows)-/.test(row.at)?row:null,spoken,replay)
 }
 function pause(x){
  mode=x;q.paused=mode!=='play';q.keys={};q.walk=null;hide=false;stamp=''
  triggerAudio();speak()
 }
 const keycap=(k,txt,hot=false)=>'<button type="button" data-key="'+k+'" class="'+(hot?'hot':'')+'"><kbd>'+
  (({escape:'Esc',arrowleft:'←',arrowright:'→',enter:'↵'})[k]||k.toUpperCase())+'</kbd> '+txt+'</button>'
 function title(){
  if(deck.title)return deck.title(keycap,preview,old)
  const row=offset=>([title,desc],i)=>keycap(String(i+offset),'<span><b>'+title+'</b><em>'+desc+'</em></span>')
  const cards=presets51.map(row(7)).join(''),pier=starts52.map(row(4)).join(''),starts=starts53.map(row(1)).join('')
  const intro='<small>The Ebb Line &nbsp; / &nbsp; Orchard Rise &nbsp; · &nbsp; 53</small><h1>Dry Weight</h1>'
  if(preview){
   const ready=preview.x52?.done,ashore=preview.b.dock==='orchard'
   const info=ready&&!preview.orchard53?starts53[['stay','boat','lease'].indexOf(preview.x52.outcome)][1]:notes53(preview)[0][1]
   const help=ready&&preview.seated?'G starts the crossing. E lets you leave the wheel and walk on deck.':'G follows a lead. E interacts. K opens your notes.'
   return '<section>'+intro+'<p>'+info+'</p><p>'+help+'</p><p>Starting here replaces this chapter’s save. Earlier chapters and your main game are untouched.</p><nav>'+keycap('escape','Back')+keycap('e',ashore?'Resume at Orchard Rise':ready?'Continue aboard Wren':preview.a.done?'Continue at West Pier':'Begin at Last Lock',true)+'</nav></section>'
  }
  return '<section>'+intro+'<p>Someone has let out the sleeve of a coat Eli lost years ago. Across the water, a woman is waiting for him to try it on.</p><small>Board Wren · Choose a history</small><div class="tickets">'+starts+'</div><details><summary>Begin earlier · The Long Ring</summary><div class="tickets">'+pier+'</div></details><details><summary>Begin earlier · Change of Watch</summary><div class="tickets">'+cards+'</div></details><nav>'+
    (old?keycap('e','Resume',true)+keycap('p','Export'):'')+keycap('o','Import save')+'</nav><p>Standalone · Three chapters · Keyboard and mouse</p></section>'
 }
 function notes(){
  if(deck.notes)return deck.notes(keycap,w,!!parent)
  return '<section class="notes"><small>Field notes &nbsp; / &nbsp; Orchard Rise</small><h2>Dry Weight</h2><p>WASD moves. Drag or use the arrow keys to look around. Shift runs. G walks to a lead. At the wheel, G engages the automatic crossing. Use E to leave the helm. H returns to the helm. After the morning order, 5 plots a course to Orchard Rise. T changes the destination. U boards the lift. Use 7, 8 or 9 for a floor. Z changes the weather.</p>'+
    notes53(w).map(([k,v])=>'<article><small>'+k+'</small><p>'+v+'</p></article>').join('')+
    '<nav>'+keycap('k','Back',true)+keycap('p','Export')+keycap('l','Save & exit')+'</nav></section>'
 }
 function paint(){
  const {b,a,p,talk,seated}=w,west=b.dock==='west',aboard=p.area==='boat'
  const {near,goal,options,signal}=caseContext53(w),g=keycap
  const fresh=[mode,stamp53(w,q),preview?.prior.verdict,hide,near,goal,signal,!!q.walk,q.walk?.id,seated,talk,a.at,a.light,a.shift,a.done,a.echo,a.home,b.dock,b.auto,b.lights,w.weather,w.to,w.view,p.area,p.z>14,spoken,q.mute].join(':')
  if(stamp===fresh)return
  stamp=fresh
  ui.className=mode==='intro'?'intro':''
  ui.hidden=hide
  if(mode==='intro'){ui.innerHTML=title();return}
  if(mode==='notes'){ui.innerHTML=notes();return}
  const {tag,heading,head,insert,line,actions,sub}=panel53(w,q,(k,v,h)=>g(({'←':'arrowleft','→':'arrowright',esc:'escape'})[k]||k,v,h),true,spoken)
  ui.innerHTML='<header><div><small>'+tag+'</small><h2>'+heading+'</h2></div><nav>'+head+'</nav></header>'+insert+'<footer><small>'+sub+'</small>'+(line?'<p>'+line+'</p>':'')+'<nav>'+actions+'</nav></footer>'
 }
 function action(k){
  if(q.riding55)return
  message('')
  const full=k==='b'&&mode==='notes'&&parent
  if(k==='p'||full){
   const state=mode==='intro'?old:w
   if(!state)return
   const payload=full?deck.campaign(state,parent):{[deck.schema||'west53']:state}
   if(!payload){message('Campaign mismatch. Press P to keep a Wren save.');return}
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(payload)],{type:'application/json'}))
   a.href=url;a.download=full?(deck.worldName||'EbbLine-Campaign-V60.json'):deck.download||'Ebb-Line-Orchard-Rise.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);return
  }
  if(mode==='intro'){
   if(k==='o'){$('import').click();return}
   if(deck.start){
    const chosen=deck.start(k)
    if(chosen){preview=chosen;pending=null}
   }
   else if(/^[1-9]$/.test(k))preview=+k<4?arrive53(+k-1):+k<7?arrive52(+k-4):embark51(+k-7)
   if(k==='escape'){preview=null;pending=null}
   if((k==='e'||k==='enter')&&(preview||old)){
    if(preview)parent=pending
    pending=null;w=preview||JSON.parse(JSON.stringify(old));preview=null;q.clock=0;q.pulse=0;q.focus52='wide';q.hint52='';q.pulses52='';q.retry52=false;q.mass53=12;q.retry53=false;q.glow54=0;q.sfx54=null;tickCase53(w,q,0);pause('play');save()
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
   if(board55(w,q,k,caseContext53,save,open=>{
    drag=null;hide=false;stamp='';triggerAudio();speak()
    if(!open){save();paint()}
   }))return
   const before=beat53(w)
   if(!actCase53(w,q,k))return
   if(before!==(beat53(w))){q.clock=0;speak()}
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
   const data=JSON.parse(await f.text())
   if(mode!=='intro')return
   const result=deck.unpack?deck.unpack(data):{w:readCase53(data)}
   const next=result?.w
   if(!next)throw Error()
   pending=result.parent||null
   preview=next;stamp='';paint();message('Save loaded for preview. Press E to start.')
  }catch{message(deck.return60?'Choose a Wren save, a campaign aboard Wren, or an Outside Room chapter save with a matching history.':'Choose a Wren save, or a campaign export after Room Tone.')}
 }
 window.addEventListener('keydown',e=>{
  if(q.riding55||e.ctrlKey||e.altKey||e.metaKey||e.key==='Tab')return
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
  if(!q.riding55&&document.hidden&&mode==='play'){save();pause('notes');paint()}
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
  if(q.riding55){requestAnimationFrame(frame);return}
  const elapsed=q.paused?0:dt
  const feet=elapsed?tickCase53(w,q,dt):0
  saved+=elapsed;q.clock+=elapsed
  if(mode==='intro'){
   opening.clock+=dt;titleScene.b.time+=dt
   world.step(titleScene,opening,dt,0)
   const drift=.014*Math.sin(opening.clock*.24)
   world.c.setViewOffset(innerWidth,innerHeight,-innerWidth*(.234+drift),0,innerWidth,innerHeight)
  }else{
   if(world.c.view?.enabled)world.c.clearViewOffset()
   voice.step();q.line53=w.p.area==='orchard'?cue53(w):null;q.line52=q.line53?null:cue53(w);world.step(w,q,elapsed,feet)
  }
  sound.step(q.bus,w,q,elapsed);orch.step(q.bus,w,q,elapsed)
  paint();dial53(w,$)
  render?.render(world.scene,world.c)
  if(saved>2.4)save()
  requestAnimationFrame(frame)
 }
 paint();requestAnimationFrame(frame)
}
