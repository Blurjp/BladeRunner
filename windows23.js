// Commit choices before playback. Leaving never invents consent or an ending.
function stopVoice23(r){
 if(r.voice){r.voice.pause();r.voice=null}
 if(r.filter23){for(const o of r.filter23)o.disconnect();r.filter23=null}
 r.playing=r.radio=false;r.track=null;r.head=null;r.key=''
}
function benefit23(d){
 return !d.breach&&d.tea>=2&&d.blue&&d.askA&&d.askR&&d.tin
}
function play23(seq,done,opts={}){
 const r=flat23
 if(!seq.length)return done()
 r.list=seq.slice();r.done=done;r.direction=opts
 r.moving='';r.route=[];r.mode='line';r.hidden=false;r.drag=null;keys={}
 speak23()
}
function speak23(){
 const r=flat23,d=r.d
 stopVoice23(r)
 const k=r.list.shift()
 if(!k){const next=r.done;r.done=null;r.confront=false;return next()}
 const [id,text]=words23[k],clip=spoken19[id][text]
 r.mode='line';r.key=k;r.speaker=id===2?'ada':id===18?'rosa':'inez'
 r.radio=id===20;r.playing=!!r.direction.reel
 r.shot=r.direction.shot||(r.radio?'phone':r.playing?'wide':r.speaker)
 r.confront=!!r.direction.pair
 r.lineTime=0;r.duration=clip[2];r.track=clip
 if(!d.heard.includes(k))d.heard.push(k)
 if(!s.mute15){
  const voice=r.voice=new Audio('data:audio/mpeg;base64,'+clip[0])
  voice.volume=look19.volume
  if((r.playing||r.radio)&&audioBus17){
   const {ctx,master}=audioBus17,source=ctx.createMediaElementSource(voice)
   const low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter()
   low.type='lowpass';low.frequency.value=r.radio?3750:3000
   high.type='highpass';high.frequency.value=r.radio?320:195
   source.connect(low);low.connect(high);high.connect(master);r.filter23=[source,low,high]
  }
  voice.play().catch(()=>{})
 }
 acts=[]
 const name=residents18[id].name
 ui.innerHTML='<section class="room23 line23"><div class="time23">'+(r.playing?'MERCY &nbsp; / &nbsp; WATCH TAPE':r.radio?'INEZ &nbsp; / &nbsp; WEATHER BAND':'LANTERN COURT &nbsp; / &nbsp; 17B')+'</div><div class="subtitle23"><small>'+name+(r.playing?' &nbsp; · &nbsp; ARCHIVE':'')+'</small><p>'+text+'</p></div><div class="transport23">'+btn('Replay',()=>{r.list.unshift(k);speak23()},'replay23')+btn('Next &nbsp; ↵',speak23,'forward23')+'</div><div class="meter23"></div></section>'
}
function advanceStory23(r,dt){
 if(r.mode==='line'){
  r.lineTime+=dt
  const t=r.voice&&!r.voice.paused?r.voice.currentTime:r.lineTime
  const u=clamp(t/r.duration,0,1)
  if(r.playing)r.head=r.direction.at+(r.direction.total-1-r.list.length+u)*r.direction.span/r.direction.total
  const bar=ui.querySelector('.meter23')
  if(bar)bar.style.transform='scaleX('+u+')'
  if(r.lineTime>=r.duration+.54&&(!r.voice||r.voice.paused||r.voice.ended||r.lineTime>r.duration+3))speak23()
 }else if(r.mode==='event'){
  const ev=r.event
  const f=clamp((r.time-ev.start)/ev.duration,0,1)
  ev.move(f)
  const bar=ui.querySelector('.meter23')
  if(bar)bar.style.transform='scaleX('+f+')'
  if(f>=1){r.event=null;ev.done()}
 }
 r.hand=Math.max(0,(r.hand||0)-dt*2)
}
function event23(shot,label,duration,move,done){
 const r=flat23
 keys={};r.mode='event';r.shot=shot;r.event={start:r.time,duration,move,done};acts=[]
 ui.innerHTML='<section class="room23 line23"><div class="time23">'+label+'</div><div class="meter23"></div></section>'
}
function pick23(id,text,fn,cl=''){
 const r=flat23
 return btn(text,()=>{if(flat23!==r)return;fn()},'pick23 '+id+'23 '+cl)
}
function askRoom23(shot,label,heading,copy,actions){
 const r=flat23
 keys={};r.mode='inspect';r.shot=shot;r.drag=null
 ui.innerHTML='<section class="room23 note23 '+(shot==='wide'?'full23':'')+'"><article><small>'+label+'</small><h2>'+heading+'</h2><p>'+copy+'</p>'+actions+pick23('back','Back to room &nbsp; · &nbsp; Esc',walk23,'quiet23')+'</article></section>'
 saveRoom23()
}
function visit23(key){
 const r=flat23
 if(!key)return
 r.route=[];r.moving='';r.drag=null;r.hidden=false;r.hand=.48;r.near=nearby23(r)
 r.actorKey=key;acts=[];keys={};saveRoom23()
 if(key==='ada'||key==='rosa')return talk23(key)
 if(key==='phone')return call23()
 if(key==='window')return signal23()
 if(key==='tape'&&r.d.end>=0)return askRoom23('tape','AFTER THE CALL','The watch tape','The reel is sealed. Your notebook holds the parts you heard.',pick23('journal','Read the notebook',notes23))
 if(key==='tape')return deck23()
 if(key==='tea')return brew23()
 if(key==='box')return tin23()
 if(key==='photo')return silver23()
 if(key==='panel')return panel23()
}
function reunite23(){
 const r=flat23
 r.meetingAt=r.time
 play23(['heartA','heartR'],walk23,{pair:true,shot:'meeting'})
}
function talk23(who){
 const r=flat23,d=r.d,a=who==='ada',name=a?'Ada Finch':'Rosa Lane',sign=a?'askA':'askR'
 acts=[]
 if(d.end>=0){
  return askRoom23(who,'AFTER THE HEARING',name,'The rain has stopped reaching the sill.',pick23('later','Ask about the other window',()=>play23([echo23(d,a)],walk23)))
 }
 const next=()=>talk23(who),ready=d.tea>=2||d.tin||d.photo===1
 let rows=''
 if(!d[who]){
  rows+=pick23('listen',a?'“When did these rooms become one?”':'“How do you make the turn at night?”',()=>{
   const first=d.first
   if(!first)d.first=who
   d[who]=1;saveRoom23()
   const q=a?[first?'aSecond':'aFirst','aTrue']:[first?'rSecond':'rFirst','rTrue']
   if(!a&&first==='ada'&&!d.tea)q.unshift('secret')
   play23(q,next)
  })
  rows+=pick23('press',a?'“I need the statement you signed.”':'“Tell me what the board took.”',()=>{
   if(!d.first)d.first=who
   d[who]=1;saveRoom23();play23(a?['aCold','aCold2']:['rCold','rTrue'],next)
  })
 }else if(d[who]===1){
  rows+=pick23('confide',a?'“What did you let her believe?”':'“What were you saving for?”',()=>{
   if(!ready)return play23([a?'callA':'callR'],next)
   d[who]=2;saveRoom23()
   play23(a?['aTrue','aTrust']:['rFirst','rTrust'],next)
  })
 }
 if(d[who]&&!d[sign]&&!d.breach){
  rows+=pick23('consent','“Can I play your part of the tape?”',()=>{
   d[sign]=true;saveRoom23()
   play23([a?'aPermit':'rPermit',...(d.askR&&d.askA?['askBoth']:[])],next)
  })
 }
 if(benefit23(d)&&!d.apology)rows+=pick23('mend','Step back and let them talk',()=>{
  d.apology=true;saveRoom23();reunite23()
 })
 if(proof23(d)&&!d.stamp)rows+=pick23('sign','“Will you sign the sight test together?”',()=>{
  d.stamp=true;saveRoom23();play23(['admitA',d.apology?'admitBoth':'admitR'],walk23,{pair:true})
 })
 if(d[who]&&d.breach)rows+=pick23('price','“Can we start again?”',()=>play23([a?'pressured':'brokenR'],walk23))
 if(d[who]&&!d.oath)rows+=pick23('promise','“I’ll keep the kitchen off the record.”',()=>{
  d.oath='seal';saveRoom23();play23([a?'honest':'askedR'],next)
 })
 rows+=pick23('personal',a?'“Do you still use the blue cup?”':'“Do you still trust the lights?”',()=>play23([a?d.tea>=2?'quiet':'teaAda':'quietR'],walk23))
 let desc=d[who]===0?(a?'Records clerk. Her name is on the suspension.':'Harbor pilot. Her watch ends at dusk.'):(d.breach?'The kitchen tape is still turning in her head.':d[who]===1&&!ready?'She looks toward the kettle and the tin. Give her a moment before asking for more.':d[sign]?'She has agreed to let you play her part of the tape.':'There’s still a question you haven’t asked.')
 askRoom23(who,a?'17A &nbsp; / &nbsp; RECORDS':'17B &nbsp; / &nbsp; HARBOR PILOTS',name,desc,rows)
}
function brew23(){
 const r=flat23,d=r.d
 acts=[]
 if(d.power!=='home'&&!d.tea)return needPower23('tea','Kitchen','home')
 const pour=n=>{
  d.tea=n;r.sfx.hit('tea');saveRoom23()
  event23('tea',n===1?'Kettle warming':n===2?'Two cups':'One more for Eli',n===1?2.4:n===2?3.4:2.18,()=>{},()=>{
   if(n===1)return play23(['teaAda'],brew23,{shot:'tea'})
   if(n===2)return play23(['teaRosa','teaAda2','pair'],brew23,{pair:true})
   play23(['third','quiet'],walk23,{pair:true})
  })
 }
 const names=['Put the kettle on','Pour for Ada and Rosa','Pour a third cup','Stay for tea']
 askRoom23('tea','KITCHEN &nbsp; / &nbsp; BLUE WILLOW','Three cups',[
  'A chipped blue cup. A green one, worn through at the lip. A third has never been used.',
  'The whistle catches on a split in the brass. There’s another sound just like it on the reel.',
  'She set out a place for you. You can leave the two of them alone or take it.',
  'Nobody has put the cups away.'
 ][d.tea],pick23('pour',names[d.tea],()=>d.tea===3?play23(['quietR'],walk23):pour(d.tea+1)))
}
function tin23(){
 const r=flat23,d=r.d;acts=[]
 askRoom23('box','ON THE TABLE &nbsp; / &nbsp; 02','The fare tin',d.box?'Two rings. An old deposit slip folded to show only the fares.':'There are two interlocking circles stamped into the lid.',
 pick23('lid',d.box?'Close the tin':'Lift the lid',()=>{
  d.box=!d.box;r.sfx.hit('box');saveRoom23()
  event23('box',d.box?'Brass latch &nbsp; / &nbsp; opening':'Closing',1.09,()=>{},tin23)
 })+(d.box?pick23('flip','Turn the slip over together',()=>{
  d.tin=true;saveRoom23();play23(['tinA','tinR','tin2','tin3'],walk23,{pair:true})
 }):''))
}
function panel23(){
 const r=flat23,d=r.d;acts=[]
 const set=(label,id)=>pick23('power'+id,(d.power===id?'● ':'')+label,()=>{
  d.power=id;r.sfx.hit('switch');saveRoom23();panel23()
 },d.power===id?'selected23':'')
 askRoom23('panel','FUSE 17 &nbsp; / &nbsp; '+d.power.toUpperCase(),'One live circuit','The kettle and tape motor share the house line. The darkroom needs the safe light. Both red lanterns run on the pilot line.',
  set('House · kettle and recorder','home')+set('Dark · safe light','dark')+set('Signal · pilot lamps','signal')+
  (r.returnKey?pick23('resume','Return to '+spot23(r.returnKey)[1],()=>{let k=r.returnKey;r.returnKey='';go23(k)}):''))
}
function needPower23(key,title,power){
 const r=flat23;acts=[]
 askRoom23(key,'POWER &nbsp; / &nbsp; '+r.d.power.toUpperCase(),title,'Set the switchboard to '+({home:'House',dark:'Dark',signal:'Signal'})[power]+' to use this equipment.',pick23('electric','Walk to the switchboard',()=>{r.returnKey=key;go23('panel')}))
}
function silver23(){
 const r=flat23,d=r.d;acts=[]
 if(d.photo===1)return askRoom23('photo','PRINT 01 &nbsp; / &nbsp; FIXED','The wheel','Both red windows reflected in the brass. A crew could see them together from the helm.',pick23('view','Ask about the photograph',()=>play23(['photoA','photoR'],walk23,{pair:true})))
 if(d.power!=='dark')return needPower23('photo','Silver paper','dark')
 if(!d.blinds)return askRoom23('photo','PRINT 01 &nbsp; / &nbsp; UNEXPOSED','Stray light','Pull the blinds before opening the envelope. Otherwise the passing harbor beam will fog the paper.',pick23('shade','Walk to the blinds',()=>{r.returnPhoto=true;go23('window')}))
 askRoom23('photo','PRINT 01 &nbsp; / &nbsp; SAFE LIGHT','The last sheet','Rock the tray. Stop the bath when both rings are clear, between 6 and 9 seconds.',pick23('develop','Start the bath',()=>{
  r.sfx.hit('photo')
  const complete=()=>{
   const sec=r.bath
   r.preview=null;r.event=null
   if(sec>=6&&sec<=9.05){
    d.photo=1;saveRoom23();play23(['photoA','photoR'],silver23,{pair:true})
   }else{
    r.mode='inspect';acts=[]
    askRoom23('photo','PRINT 01 &nbsp; / &nbsp; TEST STRIP','Check the exposure',sec<6?'The hands have barely appeared. Return the paper to the bath.':'The test strip is too dark. Dilute the developer and time it again.',pick23('retry','Adjust the bath',silver23))
   }
  }
  r.bath=0
  event23('photo','Watch the emulsion &nbsp; / &nbsp; 6 – 9 seconds',11,u=>{
   r.bath=11*u;r.preview=T.MathUtils.smoothstep(u,.06,.62)
   const el=ui.querySelector('.fix23')
   if(el){el.classList.toggle('ready23',r.bath>=6&&r.bath<=9.05);el.textContent='Fix print  ·  '+r.bath.toFixed(1)+' s  /  E'}
  },complete)
  ui.querySelector('.room23').insertAdjacentHTML('beforeend',pick23('fix','Fix print · E',complete))
 })+pick23('assist','Let Ada count the exposure',()=>{
   event23('photo','Ada counts seven seconds',7,u=>r.preview=u,()=>{
    d.photo=1;r.preview=null;saveRoom23();play23(['photoA','photoR'],silver23,{pair:true})
   })
 }))
}
