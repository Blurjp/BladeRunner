import {starts55,preset55,new55,history55,advance55,inspect55,validRide55,seats55,stops55,addresses55} from './inside55.mjs'
import {makeCoachAudio55} from './coachAudio55.mjs'
import {city55} from './sky55.mjs'
import {face55} from './faces55.mjs'
import {cabin55} from './cabin55.mjs'
import {landing55} from './landings55.mjs'

const skin55=":host{all:initial;position:fixed;inset:0;z-index:2147483646;display:block;background:#080f13;color:#faf1dc;color-scheme:dark;font:16px/1.45 \"Avenir Next\",system-ui,sans-serif;isolation:isolate}\n*{box-sizing:border-box}\n.frame{--cream:#f5ebd7;--paper:#e2d7c3;--dim:#a2b4b8;--amber:#ffbc73;--warm:#eb9952;--teal:#83e4db;--gutter:clamp(16px,4vw,76px);height:100%;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;background:#080f13;color:var(--cream)}\nh1,h2,p,ol,figure{margin:0} h1,h2{font-weight:450;letter-spacing:-.04em;line-height:1.05;font-family:Georgia,serif}\nh1{font-size:clamp(42px,6vw,102px);text-shadow:0 3px 24px #07111b;letter-spacing:-.065em}\nh2{font-size:clamp(25px,3.6vw,52px)}\nsmall,.tag,.who,dt,.status,.route,kbd{font:600 clamp(10px,.88vw,13px)/1.3 \"SFMono-Regular\",Consolas,monospace;text-transform:uppercase;letter-spacing:.12em}\nbutton{font:inherit;line-height:1.4;color:inherit;text-align:left;display:inline-flex;align-items:center;gap:.55em;background:#111e23;border:1px solid #304248;border-radius:5px;padding:.85em 1em;cursor:pointer;min-height:42px;transition:color .2s,background .2s,border-color .2s;touch-action:manipulation}\nbutton:focus-visible,button:hover{border-color:var(--teal);background:#152c30;color:white;outline:none}\nbutton:focus-visible{outline:2px solid var(--teal);outline-offset:1px}\nbutton[data-on=true]{border-color:#519790;background:#123235;color:#bcfff4}\nbutton.strong{border-color:#ffc58a;background:#ffbe7c;color:#271d12;font-weight:650}\nbutton.strong:hover{background:#ffe5b8}\nbutton:disabled{opacity:.47;cursor:default}button:disabled:hover{background:#131a1b}\nkbd{letter-spacing:0;display:inline-grid;place-items:center;min-width:1.8em;padding:.24em .34em;border:1px solid #c5d0cf40;border-radius:4px;color:var(--dim);pointer-events:none}\n.strong kbd{color:#41270d;border-color:#5e340b66}\nheader,.tools,.controls,.topline,.route,.track,.links{display:flex;align-items:center;gap:9px}\nheader{background:#091317;min-height:64px;justify-content:space-between;flex:none;position:relative;padding:9px var(--gutter);border-bottom:1px solid #ffffff20}\nheader .tag,.speaker{color:var(--amber)}\n.logo{display:inline-flex;align-items:center;gap:11px;letter-spacing:.2em;font-weight:700;white-space:nowrap}\n.logo i{display:inline-block;width:25px;height:12px;border:solid var(--amber);border-width:1px 0;transform:skewX(-30deg)}\n.logo i:after{content:\"\";display:block;height:5px;width:75%;border-bottom:2px solid var(--amber)}\n.tools{justify-content:flex-end;gap:5px;flex-wrap:wrap}\n.tools button,.links button{padding:6px 9px;min-height:34px;font-size:13px;background:transparent;border-color:transparent;color:#c0d1d2}\n.tools button:hover,.links button:hover{background:#172429;color:#fff}\n.scene{position:relative;flex:1 0 clamp(215px,32vh,435px);isolation:isolate;background:#143341;overflow:hidden}\n.sky,.walls,.cast,.falloff,.shade{position:absolute;inset:0;pointer-events:none}\n.sky svg,.walls svg,.person svg{display:block;width:100%;height:100%}\n.sky{background:#17323e;filter:saturate(.93);transform:scale(1.015)}\n.stationary .sky g[class$=\"Track\"]:not([class*=\"weather\"]):not([class*=\"air\"]){animation-play-state:paused!important}\n.walls{filter:drop-shadow(0 6px 9px #00121e84)}\n.cast{transition:filter .45s,opacity .45s}\n.person{position:absolute;height:92%;bottom:-5%;width:43%;left:28%;transform:translateX(-50%);transform-origin:bottom center;filter:brightness(.73) saturate(.83) drop-shadow(0 1px 10px #02151fa8);transition:filter .32s,transform .7s,left .75s,opacity .5s}\n.graham{left:72%}\n.person.lit{filter:brightness(1.08) drop-shadow(0 0 16px #09273a);transform:translateX(-50%) scale(1.04)}\n.graham.near{left:64%;transform:translateX(-50%) scale(1.16)}\n.beth.near{left:36%;transform:translateX(-50%) scale(1.16)}\n.person svg{transform-origin:center bottom;animation:breathing 6.5s ease-in-out infinite alternate}\n.graham svg{animation-delay:-3s}\n.masked .person{transform:translateX(-50%) scale(.78);opacity:.52;filter:blur(2px) brightness(.51)}\n.arrived .person{left:27%;height:95%}\n.arrived .graham,.empty .person{opacity:0}\n@keyframes breathing{to{transform:translateY(1.4px) scaleY(.996)}}\n.falloff{background:linear-gradient(90deg,#060c1159,transparent 20%,transparent 80%,#060c1159),linear-gradient(0deg,#081014f2 0%,#07101717 22%,transparent 54%,#06101644)}\n.shade{display:none}\n.hero{position:absolute;inset:0;display:none;flex-direction:column;justify-content:center;align-items:flex-start;gap:14px;padding:var(--gutter);padding-bottom:6vh}\n.title .hero{display:flex}\n.title .shade{display:block;background:linear-gradient(90deg,#030b10f7,#040f15b8 34%,transparent 70%)}\n.title .person{left:60%;width:31%;height:91%}.title .graham{left:83%;height:88%}\n.hero p{font:italic clamp(16px,1.6vw,25px)/1.45 Georgia,serif;max-width:25em;color:#f0ddbd}\n.hero small,.who,.intro small{color:var(--amber)}\n.route{position:absolute;left:var(--gutter);right:var(--gutter);bottom:16px;justify-content:space-between;text-shadow:0 1px 5px #010608;color:#fcf1d9}\n.track{gap:0;display:inline-flex}\n.track i{background:#3d5056;border-radius:50%;width:7px;height:7px}\n.track i.past{background:#73c6bb}.track i.now{background:var(--amber);box-shadow:0 0 12px #fab368}\n.track b{width:clamp(8px,2vw,38px);height:1px;background:#607675}\n.route .status{color:#b2e5df}\nfooter{flex:none;background:linear-gradient(155deg,#101d22,#081115 60%);padding:clamp(16px,2.4vh,32px) var(--gutter);border-top:1px solid #e7dbbf20}\n.panel{max-width:1320px;width:100%;margin:0 auto}\n.topline{justify-content:space-between;flex-wrap:wrap;margin-bottom:11px}\n.status{color:var(--dim);font-weight:400;letter-spacing:.04em}\n.caption{font:clamp(21px,2.25vw,35px)/1.27 Georgia,serif;text-wrap:pretty;max-width:58em;min-height:2.55em;letter-spacing:-.012em}\n.direction{font-style:italic;color:var(--paper)}\n.controls,.choices,.links{flex-wrap:wrap}\n.controls,.choices{display:flex;gap:10px;margin-top:17px}\n.choices button{flex:1 1 210px;min-height:54px}\n.choices button:only-child{flex:0 1 240px;justify-content:space-between}\n.choices button:only-child:after{content:\"→\";padding-left:12px}\n.controls button{font-size:14px;padding:.56em .84em}\n.ready{margin-left:auto}\n.hint{margin:11px 0 0;color:#ffd09f;font-size:14px}\n.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}\n.cards button{align-items:flex-start;gap:14px;padding:16px 17px}\n.cards strong{display:block;font:400 clamp(20px,1.7vw,28px)/1.1 Georgia,serif;color:var(--cream);margin:0 0 5px}\n.cards span span,.intro p,.notes p,.notes li{font-size:clamp(14px,1.08vw,17px);color:#b7c8c7}\n.intro p{margin:12px 0;max-width:60em}\n.links{margin-top:15px;gap:5px}\n.links .hint{margin:0 0 0 auto}\n.notes{position:absolute;inset:0 0 0 auto;width:min(680px,100%);background:#0b191efc;z-index:6;box-shadow:-100vw 0 0 100vw #02090e99;padding:0 clamp(20px,4vw,56px) 40px;overflow:auto;overscroll-behavior:contain}\n.notes[hidden]{display:none}\n.notes nav{display:flex;align-items:center;justify-content:space-between;gap:12px;position:sticky;top:0;background:#0b191e;padding:24px 0 15px;border-bottom:1px solid #445252}\n.notes small{color:var(--amber);display:block;margin:28px 0 15px}\n.notes p,.notes li{color:#c2d1ce;line-height:1.6;margin:.6em 0}\n.notes b{color:#7fd3c7;font-size:13px;display:block}\n.notes ol{padding-left:1.3em}\n@media(max-width:800px){\n .title .graham{left:86%;height:76%}.title .beth{left:63%}.title .person{width:40%}\n .hero p{max-width:44vw}.logo i{display:none}\n .tools button{padding:5px;font-size:12px}.tools{gap:1px}.tools kbd{display:none}\n .cards{gap:7px}.cards button{padding:11px;gap:8px}.cards kbd{display:none}\n .choices{gap:7px}.choices button{min-height:41px;padding:9px 12px;flex:1 1 44%;font-size:15px}\n .controls{gap:6px;margin-top:10px}.controls button{font-size:13px;padding:8px}\n .ready{margin-left:0}.route .status{display:none}.route{bottom:9px}\n .person{width:49%;left:25%}.graham{left:75%}\n}\n@media(max-width:595px){\n .logo{letter-spacing:.1em;font-size:10px}\n header{padding-top:4px;padding-bottom:4px;min-height:46px;gap:5px}\n .tools button{font-size:12px;min-height:33px}.tools{max-width:75%}\n .cards{grid-template-columns:1fr}.cards button{padding:10px 12px}.cards strong{font-size:19px;margin-bottom:2px}.cards span span{display:block;font-size:13px}\n .scene{flex-basis:clamp(155px,25vh,235px)}.caption{font-size:20px;min-height:0}\n .title .hero{padding:0 var(--gutter) 20px;gap:7px}.hero p{font-size:15px;max-width:53vw}\n h1{font-size:clamp(32px,7vw,42px)}\n .controls button{padding:.52em .65em}.controls kbd,.links kbd{display:none}\n .links{margin-top:8px}.choices{margin-top:13px}.choices button{flex:1 1 100%}\n .topline{margin-bottom:7px}.topline .status{font-size:10px}.route{font-size:10px}\n .arrived .person{width:60%}\n}\n@media(max-height:550px) and (min-width:596px){\n header{min-height:42px;padding-block:3px}.scene{flex-basis:142px}.hero p{display:none}h1{font-size:40px}\n .caption{font-size:18px;min-height:auto}.controls,.choices{margin-top:7px}footer{padding-block:9px}.cards button{padding:8px}\n}\n@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}"
const skies55=['Rain','Fog','Gale','Snow','Clear']
const storage55='ebb-seat-55-e1'
const copy55=x=>JSON.parse(JSON.stringify(x))
const weather55=i=>Number.isInteger(i)&&i>=0&&i<5?i:0
const clean55=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

export function readCoach55(data){
 if(!data||typeof data!=='object')return null
 if(Object.hasOwn(data,'ride55')){
  if(!inspect55(data.ride55))return null
  const record={ride55:copy55(data.ride55),weather:weather55(data.weather)}
  if(data.world&&mergeCoach55(data.world,record))record.world=copy55(data.world)
  return record
 }
 const w=data.west55??data.west54??data.sky28?.cross41?.fare48?.wren51
 const h=history55(w)
 if(!h)return null
 if(w.ride55!==undefined&&!validRide55(w.ride55,w))return null
 return {ride55:w.ride55?copy55(w.ride55):new55(h),weather:weather55(w.weather),world:copy55(data)}
}

// Retain the exact parent save, including its other journeys and inventory.
// A chapter-only export remains small and never manufactures an earlier world.
export function mergeCoach55(original,record){
 if(!original||!record||typeof original!=='object')return null
 const copy=copy55(original)
 const w=copy?.west55??copy?.west54??copy?.sky28?.cross41?.fare48?.wren51
 if(!w||!validRide55(record.ride55,w))return null
 w.ride55=copy55(record.ride55)
 w.weather=weather55(record.weather)
 return copy
}

export function controls55(model){
 const {mode,history,option,s,hasSave,hasWorld,embedded,weather,sound,status}=model
 const b=(id,label,key='',style='',disabled=false,selected=null)=>'<button type="button" data-id="'+id+'"'+
  (disabled?' disabled':'')+(selected===null?'':' aria-pressed="'+selected+'" data-on="'+selected+'"')+
  (style?' class="'+style+'"':'')+'>'+(key?'<kbd aria-hidden="true">'+key+'</kbd>':'')+label+'</button>'
 const exportButtons=b('export','Export ride','P')+(hasWorld?b('world','Export world','B'):'')
 const tool=b('weather',skies55[weather],'Z')+b('sound',sound?'Sound on':'Sound off','M')+
  (mode==='play'?b('notes','Notes','K')+(!embedded?exportButtons:'')+b('close',embedded?'Return':'Title','L'):'')
 const info=status?'<span role="status" class="hint">'+clean55(status)+'</span>':''
 const track='<span class="track" aria-hidden="true">'+stops55.map((stop,i)=>(i?'<b></b>':'')+'<i class="'+
   (i===s.stage?'now':i<s.stage?'past':'')+'"></i>').join('')+'</span>'
 const line=s.wire==='june'?'June':s.wire==='family'?'Family only':'Open loop'
 const route=s.place?'<span>'+addresses55[s.place]+'</span><span class="status">South Port &nbsp; / &nbsp; Night service</span>':
  '<span>04 &nbsp; / &nbsp; '+stops55[s.stage]+'</span>'+track+'<span class="status">'+(mode==='play'?seats55[s.seat]+' &nbsp; · &nbsp; '+line:'South Port &nbsp; / &nbsp; Return')+'</span>'
 let html=''
 if(mode==='home'){
  html='<div class="intro"><div class="topline"><small>Board with a history</small><span class="status">Choose an earlier decision or import a save</span></div>'+
   '<div class="cards">'+starts55.map(([title,blurb],i)=>b('history'+i,'<span><strong>'+title+'</strong><span>'+blurb+'</span></span>',i+1)).join('')+'</div>'+
   '<div class="links">'+(hasSave?b('resume','Resume','E')+exportButtons:'')+b('import','Import V54 or V55','O')+info+'</div></div>'
 }else if(mode==='confirm'){
  html='<div class="intro"><small>Coach 04 &nbsp; / &nbsp; '+(option===-1?'Imported passage':starts55[option][0])+'</small>'+
   '<p>'+(option===-1?'The ticket is valid.':starts55[option][1])+' '+(hasSave?'Boarding replaces this page’s autosave. Use Export to keep the previous ride. ':'')+'Your original campaign file stays unchanged.</p>'+
   '<div class="controls">'+b('board','Board the coach','E','strong')+b('back','Back','Esc')+(hasSave?exportButtons:'')+info+'</div></div>'
 }else if(s.ending){
  html='<div class="intro"><div class="topline"><small>End of the line &nbsp; / &nbsp; '+addresses55[s.place]+'</small><span class="status">Field notes updated</span></div>'+
  '<h2>'+clean55(s.result.lead)+'</h2><p>'+clean55(s.journal.at(-1))+'</p><div class="controls">'+b('notes','Read the notebook','K')+b('close',embedded?'Return to Bridge Street':'Back to title','E','strong')+info+'</div></div>'
 }else{
  const row=s.row
  html='<div class="topline"><span class="who">'+row.speaker+'</span><span class="status">'+
   (status?info:row.prepare?'Arrange the compartment':s.place?'On foot':s.screen?'Curtain drawn':s.turn?'Facing seats':'Forward seats')+'</span></div>'+
   '<p class="caption'+(row.who==='stage'?' direction':'')+'">'+clean55(row.text)+'</p>'
  if(row.prepare){
   const june=s.stage===2&&history[0]==='relay'
   const blocked=s.wire==='june'&&(s.screen||!s.turn||s.seat==='vestibule')
   const channel=(id,label,key)=>b(id,label,key,'',false,s.wire===id)
   html+='<div class="controls" role="group" aria-label="Seat">'+Object.entries(seats55).map(([id,label],i)=>b(id,label,i+1,'',false,s.seat===id)).join('')+'</div>'+
    '<div class="controls" role="group" aria-label="Compartment">'+b('turn',s.turn?'Facing seats':'Forward seats','T','',false,s.turn)+
    b('screen',s.screen?'Curtain drawn':'Curtain open','C','',false,s.screen)+channel('open','Open loop','F')+
    channel('family','Family only','V')+(june?channel('june','Offer June the line','J'):'')+
    b('ready','Set off','E','strong ready',blocked)+'</div>'
   if(blocked)html+='<p class="hint">To share the handset, face the seats, open the curtain and sit inside.</p>'
  }else{
   html+='<div class="choices">'+row.choices.map(([id,label],i)=>b(id,label,id==='go'?'E':i+1,id==='go'?'strong':'')).join('')+'</div>'
  }
 }
 return {html,tool,route}
}

export function notebook55(s){
 const list=s.journal.length?s.journal.map(item=>'<li>'+clean55(item)+'</li>').join(''):'<li>No entries yet.</li>'
 const heard=s.heardLines.map(([name,line])=>'<p><b>'+clean55(name)+'</b>'+clean55(line)+'</p>').join('')
 return '<nav><h2 id="notes-title">Field notes</h2><button type="button" data-id="notes"><kbd>K</kbd> Close</button></nav>'+
  '<small>The Inside Seat</small><ol>'+list+'</ol><small>What I heard</small>'+(heard||'<p>The coach is quiet.</p>')
}

export function mountCoach55(host,options={}){
 const embedded=!!options.ride
 const root=host.attachShadow({mode:'open'})
 const doc=host.ownerDocument,win=doc.defaultView
 const soundscape=makeCoachAudio55()
 let world=null,active=true,notes=false,sound=false,slot=null,status='',pending=null,option=-1
 let mode=embedded?'play':'home',weather=weather55(options.weather),ride=embedded?copy55(options.ride):null
 if(embedded&&!inspect55(ride))throw Error('Invalid return ticket')
 if(!embedded){
  try{slot=readCoach55(JSON.parse(win.localStorage.getItem(storage55)))}catch{}
  if(slot)weather=slot.weather
 }
 root.innerHTML='<style>'+skin55+'</style><main class="frame" aria-label="The Inside Seat">'+
  '<header><span class="logo tag"><i></i>The Ebb Line</span><nav class="tools" aria-label="Journey controls"></nav></header>'+
  '<section class="scene" aria-label="Coach 04">'+
   '<div class="sky"></div><div class="walls"></div><div class="cast"><figure class="person beth"></figure><figure class="person graham"></figure></div>'+
   '<div class="falloff"></div><div class="shade"></div><div class="hero"><small>Night service &nbsp; / &nbsp; 04</small>'+
   '<h1>The Inside Seat</h1><p>One child out. Two seats back, when somebody came to fetch you.</p></div><div class="route"></div>'+
  '</section><footer><div class="panel" aria-live="polite" aria-atomic="true"></div></footer><input type="file" accept=".json,application/json" hidden></main>'+
  '<aside class="notes" role="dialog" aria-modal="true" aria-labelledby="notes-title" hidden></aside>'
 const el=q=>root.querySelector(q)
 const frame=el('.frame'),book=el('.notes'),file=el('input')
 const startState=inspect55(new55(preset55[0]))
 const stamp={}
 let current=startState
 function update(sel,signature,fn){
  if(stamp[sel]===signature)return
  el(sel).innerHTML=fn()
  stamp[sel]=signature
 }
 function draw(){
  if(!active)return
  const chosen=mode==='play',s=current=chosen?inspect55(ride):startState
  const state={s,mode,weather,option,status,sound,embedded,hasSave:!!slot,hasWorld:!!slot?.world,history:ride?.h}
  const {html,tool,route}=controls55(state)
  const last=root.activeElement?.dataset?.id
  const place=s.place,blurred=!place&&(s.screen||s.seat==='vestibule'||s.wire==='family')
  frame.className='frame'+(chosen?'':' title')+(s.stage===0||s.stage===5?' stationary':'')+(place?' arrived':'')+
    (place==='alone'||s.ending?' empty':'')+(blurred?' masked':'')
  update('.sky',weather,()=>city55(weather,'lowmere'))
  update('.walls',[place,s.seat,s.screen,s.turn,s.wire,weather,s.stage].join('/'),()=>place?landing55(place,weather):cabin55({...s,weather}))
  for(const id of ['beth','graham']){
   const lit=chosen&&s.row?.who===id
   const listening=s.row?.who==='beth'||s.row?.who==='graham'
   const mood=lit?s.row.mood==='tender'?'warm':s.row.mood:!chosen?'quiet':listening?'listen':s.stage>=4?'hurt':'quiet'
   const target='.'+id
   el(target).className='person '+id+(lit?' lit':'')+(s.seat===id?' near':'')
   update(target,mood+lit,()=>face55(id,mood,lit,'coach'))
  }
  update('.route',route,()=>route)
  update('.tools',tool,()=>tool)
  update('.panel',html,()=>html)
  if(last&&/^[a-z0-9]+$/.test(last))el('[data-id="'+last+'"]')?.focus({preventScroll:true})
  soundscape.step({weather,stage:s.stage,seat:s.seat,screen:s.screen,channel:s.wire,outside:!!s.place})
 }
 function sync(){
  if(!ride||mode!=='play')return
  if(embedded){
   try{if(options.save(copy55(ride),weather)===false)throw Error()}catch{status='Could not save this checkpoint.'}
  }else{
   slot={ride55:copy55(ride),weather,...(world?{world}:{})}
   try{win.localStorage.setItem(storage55,JSON.stringify(slot))}catch{status='Memory only. Use Export before closing.'}
  }
 }
 function exportFile(withWorld=false){
  if(!slot||embedded)return
  const record=withWorld?mergeCoach55(slot.world,slot):{ride55:slot.ride55,weather:slot.weather}
  if(!record)return
  const link=doc.createElement('a')
  const src=win.URL.createObjectURL(new win.Blob([JSON.stringify(record)],{type:'application/json'}))
  link.href=src;link.download=withWorld?(record.west55||record.west54?'EbbLine-Wren-V55.json':'EbbLine-Campaign-V55.json'):'EbbLine-Coach04-V55.json'
  frame.appendChild(link);link.click();link.remove()
  win.setTimeout(()=>win.URL.revokeObjectURL(src),3000)
 }
 async function importFile(){
  const chosen=file.files?.[0]
  file.value=''
  if(!chosen||mode!=='home'||embedded)return
  let record=null
  try{
   if(chosen.size>8000000)throw Error()
   record=readCoach55(JSON.parse(await chosen.text()))
  }catch{}
  if(mode!=='home'||!active)return
  if(record){pending=record;option=-1;mode='confirm';status=''}
  else status='Use a completed Far Wall save or an Inside Seat export.'
  draw()
 }
 function showNotes(){
  notes=!notes
  frame.inert=notes
  book.hidden=!notes
  if(notes){
   book.innerHTML=notebook55(current)
   book.scrollTop=0
   book.querySelector('button')?.focus()
  }else{
   book.innerHTML=''
   el('[data-id="notes"]')?.focus({preventScroll:true})
  }
 }
 function dispose(){
  if(!active)return
  active=false
  win.removeEventListener('keydown',key,true)
  win.removeEventListener('keyup',release,true)
  win.removeEventListener('pagehide',suspend)
  doc.removeEventListener('visibilitychange',suspend)
  root.removeEventListener('click',click)
  file.removeEventListener('change',importFile)
  soundscape.dispose()
  root.innerHTML=''
 }
 function begin(record){
  if(!record)return
  world=record.world||null;ride=copy55(record.ride55);weather=record.weather;pending=null;mode='play'
  soundscape.play('latch')
  sync()
 }
 function respond(id){
  if(!active||!id)return
  if(notes){if(id==='notes'||id==='close')showNotes();return}
  status=''
  if(id==='sound'){
   const enabling=!sound
   sound=soundscape.enable(enabling)
   if(enabling&&!sound)status='Sound unavailable in this browser.'
   if(sound)soundscape.play('plug')
  }else if(id==='weather'){
   weather=(weather+1)%5
   if(pending)pending.weather=weather
   sync()
  }else if((id==='export'||id==='world')&&!embedded&&slot){exportFile(id==='world');return}
  else if(mode==='home'){
   if(id==='resume'&&slot)begin(slot)
   else if(id==='import'){file.click();return}
   else if(/^history[0-2]$/.test(id)){
    option=Number(id.slice(-1))
    pending={ride55:new55(preset55[option]),weather}
    mode='confirm'
   }else return
  }else if(mode==='confirm'){
   if(id==='back'||id==='close'){mode='home';pending=null;option=-1}
   else if(id==='board')begin(pending)
   else return
  }else if(id==='close'){
   sync()
   if(embedded){dispose();options.exit();return}
   mode='home';ride=null;option=-1
  }else if(id==='notes'){showNotes();return}
  else{
   const before=current
   if(!advance55(ride,id))return
   const after=inspect55(ride)
   let effect=''
   if(before.row.prepare){
    effect=id==='screen'?'screen':id==='turn'?'turn':id==='ready'?'latch':id==='june'?'call':id==='family'||id==='open'?'plug':'seat'
   }else if(after.stage===5&&before.stage!==5)effect='arrival'
   else if(after.place&&!before.place)effect='latch'
   else if(after.row?.who==='june'&&before.row.who!=='june'&&!after.place)effect='call'
   if(effect)soundscape.play(effect)
   sync()
  }
  draw()
 }
 function click(event){
  const btn=event.target.closest?.('button[data-id]')
  if(!btn||btn.disabled)return
  event.stopPropagation()
  respond(btn.dataset.id)
 }
 function release(event){if(!event.metaKey&&!event.ctrlKey&&!event.altKey)event.stopImmediatePropagation()}
 function key(event){
  if(event.metaKey||event.ctrlKey||event.altKey)return
  event.stopImmediatePropagation()
  const k=event.key.toLowerCase()
  if(k==='tab')return
  if((k==='enter'||k===' ')&&root.activeElement?.tagName==='BUTTON'){
   if(event.repeat)event.preventDefault()
   return
  }
  if(notes&&!['k','escape','l'].includes(k))return
  let id=({m:'sound',z:'weather',l:'close',escape:'close',k:'notes',o:'import',p:'export',b:'world'})[k]
  const confirm=['e','enter',' '].includes(k)
  const number=/^[1-4]$/.test(k)?Number(k)-1:-1
  if(mode==='home'){
   if(confirm)id='resume'
   if(number!==-1)id='history'+number
  }else if(mode==='confirm'&&confirm)id='board'
  else if(mode==='play'&&current.row?.prepare){
   if(number!==-1)id=Object.keys(seats55)[number]
   if(confirm)id='ready'
   id=id||({t:'turn',c:'screen',v:'family',f:'open',j:'june'})[k]
  }else if(mode==='play'){
   if(number!==-1)id=current.row?.choices[number]?.[0]
   if(confirm)id=current.ending?'close':current.row?.choices.length===1?'go':null
  }
  if(!id)return
  event.preventDefault()
  if(!event.repeat)respond(id)
 }
 function suspend(){
  if(!active||(!doc.hidden&&doc.visibilityState==='visible'))return
  if(sound){sound=soundscape.enable(false);draw()}
 }
 root.addEventListener('click',click)
 win.addEventListener('keydown',key,true)
 win.addEventListener('keyup',release,true)
 win.addEventListener('pagehide',suspend)
 doc.addEventListener('visibilitychange',suspend)
 file.addEventListener('change',importFile)
 draw()
 return {dispose}
}
