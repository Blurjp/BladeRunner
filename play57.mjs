import {picture57} from './picture57.js'
import {history59 as history57,readFare59 as readFare57,exportWorld59 as exportWorld57,starts59 as starts57} from './fare59.mjs'
import {prior57} from './house57.mjs'
import {echo59 as afterShow57,arc59 as inspectShow57,places59 as locations57} from './outside59.mjs'
import {cradleFloors59,outsideLift59,elevator59,behind59,choiceFloor59} from './landings59.mjs'
import {inspectNight56} from './night56.mjs'
import {near57,level57,pose57,actLocal57,steer57,guide57,validLocal57} from './walk57.mjs'
import {map57,mark57} from './map57.mjs'
import {makeYardSound59} from './yardSound59.mjs'
export function launch57(doc,win,display=picture57){
 const el=id=>doc.getElementById(id),slot='ebb-outside59-1',canvas=el('street'),book=el('letters'),panel=el('panel'),tools=el('tools'),file=el('upload')
 const saveCopy=o=>JSON.parse(JSON.stringify(o))
 const audio=makeYardSound59()
 const q={keys:{},walk:null,sound:'',paused:false}
 const options=['Seven hearings','A letter in pencil','An unpaid company','The visitors’ table','A private line','A second signature']
 const cast=starts57.map((_,i)=>history57(i))
 const weather=['Rain','Fog','Gale','Snow','Clear']
 const landing=['Ground','Laundry','Room 206']
 let game=cast[0],s=inspectShow57(game),prior=inspectNight56(game.night56,game.ride55),old=null
 let mode='title',next=null,scene=null,sound=false,showMap=true,paused=false,lastTime=0,storyTime=0
 let toast='',expire=0,problem='',memoryOnly=false,firstPerson=false,wide=false,drag=null,thumb=null,timer=0,sign='',mapStamp='',closing=false
 const notice=message=>{toast=message;expire=storyTime+5;updateNotice()}
 function updateNotice(){
  const info=toast||(memoryOnly?'Browser storage unavailable. Export before you leave.':problem)
  el('notice').hidden=!info
  el('notice').textContent=info
 }
 function record(input){
  const w=readFare57(input)
  return w&&validLocal57(w)?w:null
 }
 try{old=record(JSON.parse(win.localStorage.getItem(slot)))}catch{}
 function save(){
  if(mode!=='play')return
  old=saveCopy(game)
  try{win.localStorage.setItem(slot,JSON.stringify(game));memoryOnly=false}catch{memoryOnly=true}
  q.dirty=false;timer=0
 }
 function exportGame(world){
  save()
  if(!old)return
  const data=world?exportWorld57(old):{...old,world:undefined}
  if(!data)return
  const href=win.URL.createObjectURL(new win.Blob([JSON.stringify(data)],{type:'application/json'})),a=doc.createElement('a')
  a.download=world?(data.west59?'EbbLine-Wren-V59.json':'EbbLine-Campaign-V59.json'):'EbbLine-The-Outside-Room-V59.json'
  a.href=href;doc.body.appendChild(a);a.click();a.remove();win.setTimeout(()=>win.URL.revokeObjectURL(href),4000)
 }
 async function importGame(){
  const input=file.files?.[0]
  file.value=''
  if(!input||mode!=='title')return
  let chosen=null
  try{if(input.size<=8000000)chosen=record(JSON.parse(await input.text()))}catch{}
  if(mode!=='title')return
  if(!chosen){notice('Choose an export from V56–59 after the hotel shift.');return}
  next=chosen;mode='confirm';sign='';toast='';paint()
 }
 function btn(k,label,hot=false,hint=k.toUpperCase()){
  return '<button type="button" data-k="'+k+'"'+(hot?' class="primary"':'')+'>'+(hint?'<kbd>'+hint+'</kbd>':'')+label+'</button>'
 }
 const label=(text)=>'<span class="label">'+text+'</span>'
 const row=html=>'<div class="row">'+html+'</div>'
 const exports=()=>old?btn('p','Export')+(old.world?btn('b','Export world'):''):''
 function pauseNotes(force=!paused){
  if(mode!=='play')return
  paused=q.paused=force
  q.keys={};releasePointers();book.hidden=!paused;el('controls').inert=paused
  if(!paused){book.innerHTML='';canvas.focus({preventScroll:true});return}
  save()
  book.innerHTML='<nav><h2>Field notes</h2>'+btn('k','Close')+'</nav>'+
   label('Current route')+'<p>'+guide57(s,level57(game),game.p)+'</p>'+
   label(s.v===59?'The Outside Room':s.v===58?'Morning Delivery':'House Lights')+(s.book.length?'<ol>'+s.book.map(t=>'<li>'+t+'</li>').join('')+'</ol>':'<p>Follow the lead marked on the map.</p>')+
   ([s.previous,s.previous?.previous].filter(Boolean).map(v=>label(v.v===58?'Morning Delivery':'House Lights')+'<ol>'+v.book.map(t=>'<li>'+t+'</li>').join('')+'</ol>').join(''))+label('Last night')+'<p>'+prior.book.at(-1)+'</p>'+label('Street guide')+
   '<p>Move with WASD. Hold Shift to run. Drag the scene to look, or use the arrows. V switches camera. During a projection it switches between the contact print and the full screen. Z changes the weather and M toggles sound.</p>'+
   '<p>G walks to your lead. J follows the other lead, if available. E investigates. Esc steps away. Enter the hotel lift with U and choose 7, 8 or 9. E walks out.</p>'+
   '<p>Outside conversations, 1 goes to the box office, 2 the stage, 3 the booth, 4 reception, 5 the laundry and 6 Room 206. F goes to the florist, C to the cold room and T to the cloakroom. Y follows Ash Lane, R goes to the shed, H walks to the window cradle, I to the laundry bell and N to the window. Use 7, 8 or 9. Change lifts at ground level.</p>'+
   '<p>P exports this chapter. B exports a copy of an imported world. Saves are local to this page.</p>'+row(exports()+btn('l','Save and leave'))
  book.scrollTop=0
  book.querySelector('button').focus()
  audio.enable(false)
 }
 function begin(w){
  game=saveCopy(w);next=null;mode='play';lastTime=0
  s=inspectShow57(game);prior=inspectNight56(game.night56,game.ride55)
  toast='';sign='';mapStamp='';q.walk=null;q.keys={};q.sound='catch'
  firstPerson=wide=false;save()
 }
 function paint(){
  const travel=mode==='play',at=near57(game),f=level57(game),active=travel&&game.talk
  const stamp=[mode,at,f,active,game.car56?.to,q.walk?.id,game.weather,game.show57.acts.length,game.delivery58?.log.length,game.outside59?.log.length,behind59(game.p),outsideLift59(game.p),sound,showMap,!!old,firstPerson,wide,!!scene].join('/')
  if(stamp===sign)return
  sign=stamp
  el('app').className=travel?active?'speaking':'explore':'home'
  const former=doc.activeElement?.dataset?.k
  tools.innerHTML=btn('m',sound?'Sound on':'Sound off')+(travel?
   btn('z',weather[game.weather])+btn('v',active&&s.row.shot==='beam'?wide?'Booth view':'Lens view':firstPerson?'First person':'Third person')+btn('q',showMap?'Map on':'Map off')+btn('k','Notes')+btn('l','Title'):'')
  let html=''
  if(mode==='title'){
   html='<section class="title"><small>The Ebb Line &nbsp; / &nbsp; Bridge Street</small><h1>The Outside Room</h1>'+
   '<p>Ada remembers the window of Room 206.<br>She was on the wrong side of the glass.</p>'+
   '<div class="cards">'+starts57.map((key,i)=>btn(String(i+1),'<em>0'+(i+1)+'</em><strong>'+prior57[key][0]+'</strong><span>'+options[i]+'</span>',false,'')).join('')+'</div>'+
   row((old?btn('e','Resume',true):'')+btn('o','Import V56–59',!old)+exports())+'<small>Choose a history &nbsp; / &nbsp; '+(scene?'3D exploration':'Map view')+' &nbsp; / &nbsp; English subtitles</small></section>'
  }else if(mode==='confirm'){
   const night=inspectNight56(next.night56,next.ride55),state=inspectShow57(next)
   html='<section class="title">'+label(state.v===59?'After Morning Delivery':state.v===58?'After House Lights':'From the Merrow Hotel')+'<h2>'+prior57[night.result.ending][0]+'</h2><p>'+(state.previous?.book.at(-1)||night.book.at(-1))+'</p>'+
   '<small>'+(old?'Starting replaces this page’s save. Export first to keep a copy.':'WASD to move · Drag to look · G for directions · E to interact')+'</small>'+
   row(btn('e','Enter Bridge Street',true)+btn('escape','Back',false,'Esc')+exports())+'</section>'
  }else if(active){
   const l=s.row
   html='<div class="speech"><div class="top">'+label(l.speaker)+'<small>'+locations57[l.place]+'</small>'+btn('escape','Step away',false,'Esc')+'</div>'+
   '<p'+(l.actor===85?' class="direction"':'')+'>'+l.text+'</p><div class="actions">'+
   l.choices.map(([,t],i)=>btn(l.choices.length===1?'e':String(i+1),t,l.choices.length===1)).join('')+'</div></div>'
  }else{
   const target=q.walk?.id,here=s.targets.includes(at),lift=elevator59(at),cradle=outsideLift59(game.p),decks=cradle?cradleFloors59:landing
   const place=lift?(at==='cradle'?'Window cradle':'Merrow lift'):locations57[at]||(behind59(game.p)?'Ash Lane':game.p.z> -39.34?'Bridge Street':game.p.x<1537?'Merrow Hotel':game.p.x<1542?'Night Florist':game.p.x>1566?'Cloakroom':'Crown Theatre')
   const hint=game.car56?'Going to '+decks[game.car56.to]+'.':target?'Walking to '+(locations57[target]||({exit:'the landing',lift:'the hotel lift',cradle:'Window cradle'})[target])+'.':afterShow57(s,at)||guide57(s,f,game.p)
   let actions=''
   if(target)actions=btn('escape','Stop walking',false,'Esc')
   else if(!game.car56){
    if(lift)actions=decks.map((title,i)=>i===f?btn('e','Step out',s.targets.some(k=>choiceFloor59(game.p,k,at)===f)):btn(String(i+7),title,s.targets.some(k=>choiceFloor59(game.p,k,at)===i))).join('')
    else{
     if(here)actions=btn('e',s.row.walk?'Investigate':'Resume',true)
     if(!s.done){
      if(s.targets[0]!==at)actions+=btn('g',locations57[s.targets[0]],!here)
      if(s.targets[1]&&s.targets[1]!==at)actions+=btn('j',locations57[s.targets[1]])
     }
     if(s.done)actions+=btn('k','Read the notebook',true)+btn('p','Export')
     actions+=btn('u',cradle?'Window cradle':'Hotel lift')+(cradle?'':btn('h','Window cradle'))
    }
   }
   html='<div class="route"><div>'+label(place)+'<p>'+hint+'</p><div class="minor guide">'+(s.done?'End of chapter · Keep exploring':'WASD to move · Drag to look · Shift to run')+'</div></div>'+row(actions)+'</div>'
   if(!target&&!game.car56&&!lift)html+='<div class="minor row" style="margin-top:10px">'+Object.keys(locations57).map((p,i)=>btn('123456fctyrin'[i],locations57[p])).join('')+'</div>'
  }
  panel.innerHTML=html
  if(former&&/^[a-z0-9]+$/.test(former))panel.querySelector('[data-k="'+former+'"]')?.focus({preventScroll:true})
  el('map').hidden=!scene||!travel||!showMap||active
  el('fallback').hidden=!!scene
  updateNotice()
 }
 function mapTick(){
  if(scene&&(mode!=='play'||!showMap||game.talk))return
  const area=el(scene?'map':'fallback'),f=level57(game)
  const signature=[!!scene,f,outsideLift59(game.p),s.targets.join(',')].join('/')
  if(signature!==mapStamp){
   area.innerHTML=(scene?'<span class="guide">'+(outsideLift59(game.p)?cradleFloors59[f]:landing[f])+' &nbsp; / &nbsp; '+(outsideLift59(game.p)?'Cradle':f?'Merrow':'Bridge Street')+'</span>':'')+map57(game,s)
   mapStamp=signature
  }
  area.querySelector('.pin')?.setAttribute('transform',mark57(game))
 }
 function dispatch(k){
  if(paused){
   if(k==='k'||k==='escape'){pauseNotes(false);if(sound)sound=audio.enable(true);return}
   if(!['p','b','l'].includes(k))return
  }
  if(k==='m'){
   const request=!sound;sound=audio.enable(request)
   if(request&&!sound)notice('Audio unavailable in this browser.')
  }else if(k==='p'||k==='b'){exportGame(k==='b');return}
  else if(mode==='title'){
   if(k==='o'){file.click();return}
   if(/^[1-6]$/.test(k)){next=cast[Number(k)-1];mode='confirm'}
   if(k==='e'&&old)begin(old)
  }else if(mode==='confirm'){
   if(k==='escape'){next=null;mode='title'}
   else if(k==='e')begin(next)
  }else if(k==='k'){pauseNotes();return}
  else if(k==='l'){
   if(paused){pauseNotes(false);if(sound)sound=audio.enable(true)}
   q.walk=null;q.keys={};save();releasePointers();mode='title'
  }else if(k==='q')showMap=!showMap
  else if(k==='v'){
   if(game.talk&&s.row?.shot==='beam')wide=!wide
   else firstPerson=!firstPerson
  }
  else if(actLocal57(game,q,k)){
   s=inspectShow57(game)
   if(!game.talk||s.row?.shot!=='beam')wide=false
   save()
  }
  paint()
 }
 function releasePointers(){
  q.keys={};drag=null;thumb=null
  el('knob').style.transform=''
 }
 doc.addEventListener('click',event=>{
  const b=event.target.closest?.('button[data-k]')
  if(b&&!b.disabled)dispatch(b.dataset.k)
 })
 win.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  let k=e.key.toLowerCase()
  if(k==='tab'||(k==='enter'||k===' ')&&doc.activeElement?.tagName==='BUTTON')return
  if(k==='enter'||k===' ')k='e'
  if(paused&&!['k','escape','p','b','l'].includes(k))return
  if(['w','s','a','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){
   if(mode==='play'&&!game.talk&&!game.car56){e.preventDefault();q.keys[k]=true}
   return
  }
  if(!/^(?:[1-9]|e|g|j|u|m|v|k|l|o|q|z|p|b|f|c|t|h|y|r|i|n|escape)$/.test(k))return
  e.preventDefault()
  if(!e.repeat)dispatch(k)
 })
 win.addEventListener('keyup',e=>{delete q.keys[e.key.toLowerCase()]})
 file.addEventListener('change',importGame)
 canvas.addEventListener('pointerdown',e=>{
  if(mode!=='play'||paused||game.talk||game.car56)return
  canvas.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY];q.walk=null
 })
 canvas.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag[0]||game.talk||game.car56)return
  const yaw=game.p.yaw-(e.clientX-drag[1])*.006
  game.p.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw))
  game.pitch=Math.min(.58,Math.max(-.76,game.pitch-(e.clientY-drag[2])*.004))
  drag=[e.pointerId,e.clientX,e.clientY]
 })
 canvas.addEventListener('lostpointercapture',()=>{drag=null})
 const stick=el('stick')
 function move(e){
  if(thumb!==e.pointerId)return
  const rect=stick.getBoundingClientRect(),dx=(e.clientX-rect.left)/rect.width-.5,dy=(e.clientY-rect.top)/rect.height-.5
  const u=1/Math.max(1,3*Math.hypot(dx,dy))
  el('knob').style.transform='translate('+300*u*dx+'%,'+300*u*dy+'%)'
  q.keys={w:dy<-.12,s:dy>.12,a:dx<-.12,d:dx>.12,shift:Math.hypot(dx,dy)>.46}
 }
 stick.addEventListener('pointerdown',e=>{thumb=e.pointerId;stick.setPointerCapture(thumb);move(e)})
 stick.addEventListener('pointermove',move)
 stick.addEventListener('lostpointercapture',releasePointers)
 win.addEventListener('resize',()=>scene?.resize())
 win.addEventListener('blur',()=>{releasePointers();save()})
 win.addEventListener('pagehide',()=>{save();audio.enable(false);sound=false;lastTime=0})
 doc.addEventListener('visibilitychange',()=>{
  if(doc.hidden){releasePointers();save();audio.enable(false);sound=false}
  lastTime=0;paint()
 })
 function fallback(){
  scene=null;problem='3D unavailable. Map mode is active.';mapStamp='';sign=''
  paint();mapTick()
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();fallback()})
 canvas.addEventListener('webglcontextrestored',()=>{win.location.reload()})
 function frame(ms){
  if(closing)return
  const dt=lastTime?Math.min(.1,Math.max(0,(ms-lastTime)/1000)):0
  lastTime=ms
  if(!paused&&!doc.hidden){
   storyTime+=dt
   if(toast&&storyTime>=expire){toast='';updateNotice()}
   const live=mode==='play'
   const pace=live?steer57(game,q,dt):0
   if(live){
    timer+=dt
    if(q.dirty||timer>(game.car56?.45:2.5))save()
    const pose=pose57(game),lift=!!game.car56||elevator59(near57(game))
    if(sound)audio.step({...pose,weather:game.weather,place:outsideLift59(game.p)?'cradle':behind59(game.p)?'yard':lift?'lift':['desk','press','room'][pose.level],moving:!!game.car56})
    if(q.sound){audio.play(q.sound);q.sound=''}
   }
   paint();mapTick()
   if(scene)try{scene.step(game,s,prior,storyTime,dt,pace,!live,game.talk&&s.row?.shot==='beam'?wide:firstPerson)}catch(error){console.error(error);fallback()}
  }
  win.requestAnimationFrame(frame)
 }
 try{scene=display(canvas)}catch(error){console.error(error);fallback()}
 paint();mapTick();win.requestAnimationFrame(frame)
 return ()=>{closing=true;save();audio.dispose();scene?.dispose()}
}
