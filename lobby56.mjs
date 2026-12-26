import {begin56,resume56,visit56,advanceVisit56,poseVisit56,hotelWorld56,objective56,arrivals56} from './visit56.mjs'
import {inspect55} from './inside55.mjs'
import {inspectNight56,returnLine56,names56,weather56,floors56} from './night56.mjs'
import {makeMerrowAudio56} from './merrowAudio56.mjs'
import {ticket56} from './replay56.mjs'
import {hotelArt56} from './hotelArt56.mjs'
import {city55} from './sky55.mjs'
export function lobby56(root,style,doc,win){
 const get=q=>root.querySelector(q)
 const storage='ebb-merrow56-1',audio=makeMerrowAudio56()
 const copy=value=>JSON.parse(JSON.stringify(value))
 const clean=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const button=(id,text,k='',hot=false)=>'<button data-id="'+id+'"'+(hot?' class="strong"':'')+'>'+(k?'<kbd>'+k+'</kbd>':'')+text+'</button>'
 const floorName=['Ground','First','Second'],letters=['G','1','2']
 const details=[
  'One hook has two paper tags. The bottom one is smooth from turning. Room 206 has a night key and a morning key.',
  'An arrow scratched in the iron points to the vent. The clean blotter is folded in thirds. Someone has written “try the corner first” in red.',
  'A yellow safety pin holds up the curtain hem. The window opens above the night entrance, just far enough to hear the brass bell at the desk.'
 ]
 root.innerHTML='<style>'+style+'</style><main class="frame"><header><span class="logo tag"><i></i>The Ebb Line</span><nav class="tools"></nav></header>'+
 '<section class="scene" id="windows"><div id="horizon" class="sky"></div><div class="walls"></div><div class="noteKey"></div>'+
 '<div id="door"><span></span><span></span></div><div id="cabin"></div><div class="falloff"></div><div class="shade"></div>'+
 '<div class="hero"><small>Bridge Street &nbsp; / &nbsp; 06:12</small><h1>The Warm Side</h1><p>The guest has been dead for seventeen years. One side of his pillow is still warm.</p></div>'+
 '<div class="route"></div></section><footer><div class="panel" aria-live="polite"></div></footer><input type="file" hidden accept=".json,application/json"></main>'+
 '<aside class="notes" role="dialog" aria-modal="true" aria-labelledby="title56" hidden></aside>'
 const frame=get('.frame'),book=get('.notes'),file=get('input'),scene=get('.scene')
 let mode='intro',d=null,slot=null,prepared=null,notes=false,alt=false,sound=false,exam=false,wx=0
 let msg='',lastFrame=null,frameId=0,readOnly=false,sky=-1,wall='',pendingTitle='',lastSaved=-1
 try{slot=resume56(JSON.parse(win.localStorage.getItem(storage)))}catch{}
 if(slot)wx=slot.weather
 function store(){
  if(!d)return
  slot=copy(d)
  try{win.localStorage.setItem(storage,JSON.stringify(slot));readOnly=false}catch{readOnly=true}
 }
 function exportFile(world){
  const data=world?hotelWorld56(slot):{...slot,world:undefined}
  if(!data)return
  const link=doc.createElement('a'),url=win.URL.createObjectURL(new win.Blob([JSON.stringify(data)],{type:'application/json'}))
  link.href=url;link.download=world?(data.west56?'EbbLine-Wren-V56.json':'EbbLine-Campaign-V56.json'):'EbbLine-Merrow-V56.json'
  frame.appendChild(link);link.click();link.remove()
  win.setTimeout(()=>win.URL.revokeObjectURL(url),3500)
 }
 function showBook(){
  notes=!notes
  frame.inert=notes
  book.hidden=!notes
  lastFrame=null
  if(notes){
   const s=inspectNight56(d.night56,d.ride55),prior=inspect55(d.ride55)
   book.innerHTML='<nav><h2 id="title56">Night register</h2>'+button('notes','Close','K')+'</nav>'+
    '<small>Current lead</small><p>'+clean(objective56(s))+'</p><small>Merrow Hotel</small><ol>'+
    s.book.map(item=>'<li>'+clean(item)+'</li>').join('')+'</ol>'+(s.done?'<small>After the shift</small>'+['gate','rosa','helm'].map((location,i)=>'<p><b>'+['Penny gate','Pool café','Aboard Wren'][i]+'</b>'+clean(returnLine56(s,location))+'</p>').join(''):'')+'<small>From Coach 04</small><ol>'+
    prior.journal.map(item=>'<li>'+clean(item)+'</li>').join('')+'</ol><small>Controls</small>'+
    '<p>Use E to investigate or continue and 1–3 to reply. Use Esc to step away and U to enter the lift. Use 7, 8 or 9 to choose a floor. E takes you out. Inspect a floor with I. Z changes the weather. M toggles sound.</p>'+
    '<p>P exports the chapter. B exports a copy of your parent world if you imported it. A chapter file keeps its own progress.</p>'
   book.scrollTop=0;book.querySelector('button').focus()
  }else{book.innerHTML='';get('[data-id="notes"]')?.focus({preventScroll:true});if(d.car)loop()}
 }
 function motion(){
  const pose=d?poseVisit56(d):{level:0,height:0,door:1}
  scene.style.setProperty('--gap',pose.door)
  scene.style.setProperty('--drift',(15-pose.height*14)+'%')
  get('#door').style.opacity=d?.car?'1':'0'
  const dial=get('#dial')
  if(dial&&d?.car)dial.textContent=letters[Math.round(pose.height)]+'   '+(d.car.to>d.car.from?'↑':'↓')+'   '+letters[d.car.to]
  audio.step({...pose,moving:!!d?.car,place:d?.mode==='lift'?'lift':floors56[pose.level],weather:d?.weather??wx})
 }
 function loop(){
  if(!d?.car||notes||frameId||doc.hidden)return
  frameId=win.requestAnimationFrame(t=>{
   frameId=0
   if(!d?.car||notes||doc.hidden){lastFrame=null;return}
   const elapsed=lastFrame===null?0:Math.min(.12,(t-lastFrame)/1000)
   lastFrame=t
   if(advanceVisit56(d,elapsed)){
    lastFrame=null
    store();audio.play('arrive');draw()
   }else{
    motion()
    const band=Math.floor(d.car.time*3)
    if(lastSaved!==band){lastSaved=band;store()}
    loop()
   }
  })
 }
 function draw(){
  const s=d?inspectNight56(d.night56,d.ride55):null
  const f=d?.floor??0,place=d?.mode==='lift'?'lift':floors56[f],w=d?.weather??wx
  const controls=button('weather',weather56[w],'Z')+button('sound',sound?'Sound on':'Sound off','M')
  const exports=slot?button('save','Export chapter','P')+(slot.world?button('world','Export world','B'):''):''
  const top=(who,sub)=>'<div class="topline"><span class="who">'+who+'</span><span class="status">'+sub+'</span></div>'
  const prompt=t=>'<p class="caption">'+clean(t)+'</p>'
  const choices=t=>'<div class="choices">'+t+'</div>'
  const links=t=>'<div class="links">'+t+'</div>'
  const old=root.activeElement?.dataset?.id
  get('.tools').innerHTML=controls+(d?button('notes','Notes','K')+button('title','Title','L'):'')
  if(w!==sky){get('.sky').innerHTML=city55(w,'merrow-view');sky=w}
  const stamp=[place,f,w,s?.mark].join('|')
  if(stamp!==wall){get('.walls').innerHTML=hotelArt56(place,w,f,s?.mark);wall=stamp}
  frame.className='frame'+(d?'':' title')+(exam?' examining':'')
  get('.route').innerHTML='<span>Merrow Hotel &nbsp; / &nbsp; '+(place==='lift'?'Service lift':names56[place])+'</span><label>'+floorName[f]+' floor</label>'
  get('#cabin').innerHTML=d?.car?'<span id="dial"></span>':''
  motion()
  let html=''
  if(mode==='intro'){
   html=top('Begin with a lead',alt?'Second set of leads':'After Coach 04')+
   '<div class="histories">'+arrivals56.map(([name,line],i)=>{
    const prior=inspect55(ticket56(i,alt))
    return button('story'+i,'<small>0'+(i+1)+' &nbsp; / &nbsp; '+name+'</small><strong>'+clean(prior.result.lead)+'</strong><em>'+line+'</em>')
   }).join('')+'</div>'+links((slot?button('resume','Resume','E',true):'')+button('toggle',alt?'First five leads':'Five more leads','T')+
    button('import','Import V55 or V56','O')+exports)
  }else if(mode==='confirm'){
   html='<div class="intro">'+top('The Warm Side','Merrow Hotel')+'<h2>'+clean(pendingTitle)+'</h2><p>'+clean(inspect55(prepared.ride55).journal.at(-1))+
   (slot?' Beginning here replaces this chapter’s local save. Export it to keep a copy.':' Your original file stays unchanged.')+'</p></div>'+
    links(button('start','Begin','E',true)+button('back','Back','Esc')+exports)
  }else if(d.mode==='talk'){
   const row=s.row
   html=top(row.speaker,row.pressure?'Steam press  /  Read the cloth':names56[place])+prompt(row.text)+choices(row.choices.map(([,label],i)=>
    button('reply'+i,label,row.choices.length===1?'E':String(i+1),row.choices.length===1)).join(''))+links(button('back','Step away','Esc'))
  }else if(d.mode==='lift'){
   html=top('Service lift',d.car?'In motion':'Doors open')+prompt(d.car?'Going to '+names56[floors56[d.car.to]]+'.':objective56(s))
   if(!d.car)html+=choices(floors56.map((id,i)=>i===f?button('exit','Step out · '+names56[id],'E',true):
    button('floor'+i,names56[id],i+7,s.targets.includes(id))).join(''))
  }else{
   const available=s.targets.includes(place)
   html=top(s.done?'End of shift':names56[place],exam?'A closer look':'The Warm Side')+
    '<div class="keyFacts"><b>'+letters[f]+'</b>'+prompt(exam?details[f]:objective56(s))+'</div>'+
    choices((available?button('enter',s.row.walk?'Investigate':'Resume conversation','E',true):'')+
    button('examine',exam?'Look up':'Look closer','I')+
    button('lift','Enter the lift','U',!available&&!s.done)+(s.done?button('notes','Read the register','K',true):''))+
    links(exports+(s.done?button('title','Return to title','L'):''))
  }
  const notice=msg||(readOnly?'This browser has blocked saving. Press P to export before leaving.':'')
  get('.panel').innerHTML=html+(notice?'<p role="status" class="hint">'+clean(notice)+'</p>':'')
  if(old&&/^[a-z0-9]+$/.test(old))get('[data-id="'+old+'"]')?.focus({preventScroll:true})
  if(d?.car)loop()
 }
 function start(record){
  d=copy(record);prepared=null;mode='play';exam=false;lastFrame=null;lastSaved=-1
  store();audio.play('catch')
 }
 function action(id){
  if(!id)return
  if(notes){if(['back','notes'].includes(id))showBook();return}
  msg=''
  if(id==='sound'){
   const requested=!sound
   sound=audio.enable(requested)
   if(!sound&&requested)msg='This browser could not start audio.'
   if(sound)audio.play('catch')
  }else if(id==='weather'){
   if(d){if(!d.car){visit56(d,'weather');store()}else return}
   else if(prepared){prepared.weather=(prepared.weather+1)%5;wx=prepared.weather}
   else wx=(wx+1)%5
  }else if((id==='world'||id==='save')&&slot){exportFile(id==='world');return}
  else if(mode==='intro'){
   if(id==='import'){file.click();return}
   if(id==='toggle')alt=!alt
   else if(id==='resume'&&slot)start(slot)
   else if(/^story[0-4]$/.test(id)){
    prepared=begin56(Number(id.at(-1)),alt,wx);pendingTitle=inspect55(prepared.ride55).result.lead;mode='confirm'
   }else return
  }else if(mode==='confirm'){
   if(id==='back'){prepared=null;mode='intro'}
   else if(id==='start')start(prepared)
   else return
  }else if(id==='notes'){showBook();return}
  else if(id==='title'||id==='back'&&d.mode==='floor'){
   if(id==='back'&&exam)exam=false
   else{
    store();wx=d.weather;d=null;mode='intro';exam=false
    if(frameId)win.cancelAnimationFrame(frameId)
    frameId=0;lastFrame=null
   }
  }else if(id==='examine'&&d.mode==='floor'){exam=!exam;audio.play('paper')}
  else{
   const row=inspectNight56(d.night56,d.ride55).row
   let key=id
   if(/^reply[0-2]$/.test(id)&&d.mode==='talk')key=row.choices[Number(id.at(-1))]?.[0]
   if(/^floor[0-2]$/.test(id)&&d.mode==='lift')key=floors56[Number(id.at(-1))]
   if(!key||!visit56(d,key))return
   exam=false
   if(d.car){lastFrame=null;lastSaved=-1;audio.play('depart')}
   else if(row?.pressure)audio.play('press')
   else if(key==='enter'||key==='lift'||key==='exit')audio.play('catch')
   else if(['share','private'].includes(key))audio.play('phone')
   else if(['repair','store','send'].includes(key))audio.play('paper')
   store()
  }
  draw()
 }
 async function upload(){
  const upload=file.files?.[0]
  file.value=''
  if(!upload)return
  let record
  try{if(upload.size<=8000000)record=resume56(JSON.parse(await upload.text()))}catch{}
  if(mode!=='intro')return
  if(!record)msg='Choose a completed Coach 04 export or a Merrow save.'
  else{
   msg='';prepared=record;pendingTitle=inspect55(prepared.ride55).result.lead
   wx=record.weather;mode='confirm'
  }
  draw()
 }
 root.addEventListener('click',event=>{
  const b=event.target.closest?.('button[data-id]')
  if(b&&!b.disabled)action(b.dataset.id)
 })
 win.addEventListener('keydown',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey)return
  const k=event.key.toLowerCase()
  if(k==='tab'||(k==='enter'||k===' ')&&root.activeElement?.tagName==='BUTTON')return
  const enter=['enter','e',' '].includes(k)
  let id=({z:'weather',m:'sound',k:'notes',escape:'back',b:'world',p:'save',l:'title',t:'toggle',o:'import',u:'lift',i:'examine'})[k]
  if(mode==='intro'){
   if(enter)id='resume'
   if(/^[1-5]$/.test(k))id='story'+(Number(k)-1)
  }else if(mode==='confirm'){if(enter)id='start'}
  else if(d.mode==='lift'){
   if(/^[789]$/.test(k))id='floor'+(Number(k)-7)
   if(enter)id='exit'
  }else if(d.mode==='talk'){
   if(/^[123]$/.test(k))id='reply'+(Number(k)-1)
   if(enter&&inspectNight56(d.night56,d.ride55).row.choices.length===1)id='reply0'
  }else if(enter)id='enter'
  if(!id)return
  event.preventDefault()
  if(!event.repeat)action(id)
 })
 file.addEventListener('change',upload)
 function rest(){
  if(d)store()
  lastFrame=null
  if(sound){sound=audio.enable(false);draw()}
 }
 win.addEventListener('pagehide',rest)
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)rest();else{lastFrame=null;loop()}})
 draw()
}
