// Route 07 is a separate stretch of road. The Station Six player remains
// parked at Bay 2. Resuming a trip restores both positions independently.
import {first48,act48,line48,actions48,valid48} from './fare48.mjs'
import {makeApron48,walkable48 as walkQuay48} from './apron48.js'
import {initialTrip48,validTrip48,transit48,transitReady48} from './transit48.js'
import {traceView48,initialTrace48,traceAt48,validTrace48,actTrace48,locations48} from './trace48.mjs'
import {makeRoadside48} from './roadside48.js'
import {makeRescue48} from './rescue48.js'
import {morning48} from './dawn48.js'
import {pool48} from './contact48.js'
import {breakfast48} from './breakfast48.js'
const skyList48=['Passing rain','Mist','Snow','Downpour','Sunbreak']
const defaults48=()=>({fare48:null,riding48:false})
function usable48(d,p){
 return bySeat47(p)&&d.board.phase==='foot'&&!d.ship.pilot&&d.level===-1&&!d.elevator&&!d.deck44&&d.site<0&&
  !d.sitting47&&!d.line45&&!d.atTable45&&!d.phone44&&!d.hearing44
}
function check48(d,p){
 const f=d.fare48
 if(typeof d.riding48!=='boolean'||d.riding48&&!usable48(d,p))return false
 if(!f)return f===null&&!d.riding48
 const {b,trip:t,foot:a}=f
 if(!Number.isInteger(f.sky)||f.sky<0||f.sky>=skyList48.length)return false
 if(!valid48(b)||!validTrip48(t)||!validTrace48(f.trace)||!a||!walkQuay48(a.x,a.z)||a.x>45||
  !Number.isFinite(a.yaw)||!Number.isFinite(a.pitch)||Math.abs(a.pitch)>1||
  typeof f.first!=='boolean'||typeof f.free!=='boolean'||!Number.isFinite(f.age)||f.age<0||f.age>30)return false
 if(!t.out&&(f.trace.dispatch||f.trace.lookout||f.trace.hangar))return false
 if(t.out&&!b.done||!t.started&&b.at!=='board'||f.card!==null&&(!t.out||traceAt48(a.x,a.z)!==f.card))return false
 if(b.future&&b.future!==d.standby47?.future||b.meal&&b.meal!==d.supper45?.pay)return false
 return true
}
function board48(r,q,d){
 if(!usable48(d,r.d.half39.pos))return false
 cancel44(q);q.panel44=null;q.book=false
 d.fare48??={b:first48(d),trip:initialTrip48(),sky:d.forecast44===3?2:0,trace:initialTrace48(),age:0,card:null,
  first:false,free:false,foot:{x:0,z:-2.45,yaw:0,pitch:-.04}}
 d.riding48=true
 q.auto48=null;q.stamp48='';q.last48=-1
 enter39(r)
 return true
}
function fareNews48(g,d){
 const b=d.fare48?.b
 const note=b?.done?'The signal lamp is on at North Apron. Your notes are still on the dispatch desk.':
 b?'Pick up where you left off. The crew saves your seat.':
 'Mika asked if I was taking the first coach. She needs help with a delivery. It’s two eggs and a fork.'
 const html='<div class="bill45"><div><span>STATION SIX &nbsp; / &nbsp; BAY 2</span><b>North Apron</b><p>'+note+
 '</p></div><div class="stub45"><span>CREW BUS</span><strong>07</strong><small>Salt Bend<br>First service</small></div></div>'+
 '<div class="hint45">Start on foot at Station Six. Walk to Bay 2 and press 8 at the bench. If you’re flying, land at Station Six and leave Nightjar first.</div>'
 pane44(g,'Salt Bend','First service &nbsp; / &nbsp; South Port',html,g('z','Cases')+g('g',b?'Resume trip':'Walk to Bay 2','gold28'),'invite45')
}
function drag48(r,e,grab){
 const f=r.d.cross41.fare48
 if(f.card)return
 if(f.trip.out){
  f.foot.yaw=turn17(f.foot.yaw-(e.clientX-grab[0])*.005)
  f.foot.pitch=clamp(f.foot.pitch-(e.clientY-grab[1])*.004,-.8,.58)
  r.stage38.walk39.auto48=null
 }
}
function routeUI48(f){
 const {b,trip:t}=f
 if(t.out)return f.card?'card':'quay'
 if(t.auto==='exit')return 'leave'
 if(!t.started)return t.leg!=='board'?'close':t.auto==='board'||t.auto==='sit'||t.phase==='sitting'?'moving':t.zone==='inside'?'seat':'board'
 if(!transitReady48(b,t))return 'coast'
 return 'line'
}
const pause48=f=>f.b.at==='hit'&&f.age<1.17
function keyRoute48(r,q,d,k){
 const f=d.fare48,t=f.trip,b=f.b,mode=routeUI48(f),use=k==='e'||k==='enter'
 const refresh=()=>{hud28(r);save();return true}
 const idx=k.length===1?'123456789'.indexOf(k):-1
 if(k==='escape'){
  if(f.card){f.card=null;return refresh()}
  if(q.auto48){q.auto48=null;return refresh()}
  d.riding48=false;q.cue48=null;enter39(r);return true
 }
 if(k==='m'){
  s.mute15=!s.mute15
  if(!s.mute15)unlockBus17()
  quiet33(r);q.cue48=null
 }else if(k==='z'){f.sky=(f.sky+1)%skyList48.length}
 else if(k==='v'){f.first=!f.first;f.free=true}
 else if(k==='c')f.free=!f.free
 else if(mode==='card'){
  const card=traceView48(b,f.trace,f.card)
  if(use&&!card.actions.length)f.card=null
  else if(actTrace48(b,f.trace,f.card,use&&card.actions.length===1?0:idx))bell39(q,'switch')
 }else if(mode==='quay'){
  const id=traceAt48(f.foot.x,f.foot.z)
  if(id&&use){f.card=id;keys={};q.auto48=null;bell39(q,'switch')}
  else if(idx>=0&&idx<locations48.length){
   const dest=locations48[idx]
   if(id===dest.id){f.card=id;q.auto48=null}
   else q.auto48=quayPath48(f.foot,dest)
  }else return true
 }else if(k==='r'&&mode==='line'){quiet33(r);q.cue48=null}
 else if(use&&(mode==='board'||mode==='seat'||b.done)||k==='f'&&t.started&&!b.done&&t.leg!=='opening'){
  if((b.done||!t.started||!['step','strain','impact'].includes(b.phase))&&!t.auto){
   q.coach48.bus.interact(t)
   if(b.done)quiet33(r)
   if(t.started)f.free=true
  }
 }else if(mode==='line'&&!b.done&&!pause48(f)){
  const a=actions48(b),phase=b.phase
  if(!act48(b,use&&a.length===1?0:idx))return true
  if(phase!==b.phase)f.age=0
  f.free=false;q.cue48=null;quiet33(r)
 }else return true
 step39(r,0)
 return refresh()
}
function stepRoute48(r,q,d,dt){
 const f=d.fare48,t=f.trip,b=f.b
 const world=q.coach48??=routeWorld48(r,q)
 f.age=Math.min(30,f.age+dt)
 world.step(f,dt)
 const mode=routeUI48(f)
 if(mode==='line'&&q.cue48!==b.at){
  q.cue48=b.at;q.clock=0
  const l=line48(b)
  play33(r,[l.actor,l.text])
 }
 const id=t.out?traceAt48(f.foot.x,f.foot.z):''
 const stamp=[mode,b.at,id,!!q.auto48,t.phase,pause48(f),t.leg].join('.')
 if(q.stamp48!==stamp){q.stamp48=stamp;hud28(r);save()}
 if(t.out&&!f.card){
  const range=ui.querySelectorAll('.quay48 nav.legs48 button span')
  for(const [i,el] of range.entries()){
   const loc=locations48[i]
   el.textContent='  '+Math.hypot(loc.x-f.foot.x,loc.z-f.foot.z).toFixed(0)+' m'
  }
 }
 const dial=ui.querySelector('.mile48')
 if(dial)dial.style.transform='scaleX('+clamp(t.distance/420,0,1)+')'
 if(r.age>2.3){save();r.age=0}
}
function fareHud48(r,g,q,d){
 const f=d.fare48,{trip:t,b}=f,mode=routeUI48(f)
 let title='Salt Bend',tag='07 &nbsp; / &nbsp; Station Six',caption='North Apron · First coach',words='',buttons='',extra=''
 const cam=g('v',f.first?'Third person':'First person'),exit=g('esc',f.card?'Back':q.auto48?'Stop':'Station Six')
 let head=cam+g('z',skyList48[f.sky])+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')+exit
 if(mode==='line'){
  const l=line48(b),a=actions48(b)
  title=l.speaker;tag='07 &nbsp; / &nbsp; Salt Bend';words=l.thought?l.text:'“'+l.text+'”'
  caption=l.caption||({ride:'On the crew coach',bend:'The wash gate',snag:'Mercy 31 · Channel open',clear:'Across the salt flats',apron:'First service · North Apron'})[b.phase]||'North Apron · First service'
  head=g('c',f.free?'Scene':'Look around')+g('r','Replay')+head
  if(!b.done&&!['step','strain','impact'].includes(b.phase))extra=g('f',t.phase==='seated'?'Stand':'Sit')
  buttons=a.length?a.map(({label},i)=>g(a.length===1?'e':String(i+1),label,'gold28')).join(''):g('e','Step off 07','gold28')
 }else if(mode==='card'){
  const view=traceView48(b,f.trace,f.card)
  title=view.title;tag='North Apron &nbsp; / &nbsp; Field notes';caption=view.caption;words=view.text
  buttons=view.actions.length?view.actions.map((label,i)=>g(view.actions.length===1?'e':String(i+1),label,'gold28')).join(''):g('e','Put it down','gold28')
 }else if(mode==='quay'){
  const id=traceAt48(f.foot.x,f.foot.z)
  title='North Apron';tag='07 &nbsp; / &nbsp; Salt Bend'
  caption=q.auto48?'Walking · WASD to take over':id?'Something here belongs to the route.':'Walk with WASD · Drag to look · Choose a destination to walk there'
  if(id)buttons=g('e','Examine','gold28')
  buttons+=locations48.map(({name},i)=>g(String(i+1),name+'<span></span>')).join('')
 }else if(mode==='coast'){
  words=b.phase==='apron'?'North Apron. Let the driver open the door.':'Watch the crossing from the windows.'
  caption='Salt Bend · In transit';buttons=g('f',t.phase==='seated'?'Stand':'Sit')
 }else{
  words=({board:'The first coach out of Station Six.',seat:'There’s a folding seat on the far side of the aisle.',
   moving:t.auto==='board'?'Stepping aboard…':'Taking the seat…',leave:'Stepping down at North Apron.',close:'The door is closing.'})[mode]
  caption='WASD to walk · Arrow keys to look · E for assistance'
  if(mode==='board'||mode==='seat')buttons=g('e',mode==='board'?'Board 07':'Take the seat','gold28')
 }
 ui.innerHTML='<div class="sky28 supper45 salt48 '+(t.out?'quay48':'')+'"><header><div><label>'+tag+'</label><h2>'+title+'</h2><div class="time39"><i></i></div></div><nav>'+head+'</nav></header><footer><small>'+caption+'</small>'+
  (words?'<p>'+words+'</p>':'')+'<nav class="legs48">'+buttons+extra+'</nav></footer><div class="journey48"><i class="mile48"></i></div></div>'
 if(pause48(f))for(const el of ui.querySelectorAll('.legs48 button'))el.disabled=true
}
