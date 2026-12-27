import {createLens65} from './lens65.mjs'
import {makeStreetSound64} from './streetSound64.mjs'
import {traffic64,flow64,reset64,safeCar64,drive64,walk64,exit64,bound64,clear64} from './drive64.mjs'
import {begin64,sites64,fleet64} from './meter64.mjs'
import {addresses,profile65,rooms65,read65,meet65,choose65,available65,directStart65} from './bell65.mjs'
import {floors65} from './lifts65.mjs'
import {elevation,freshTransit,cab,here,inCab,validTransit,stepTransit,travelPlan,advance} from './passage65.mjs'
const spawn=(v=0,x=4)=>({...reset64(v),x,quay:true})
import coach from 'four:page'
const $=id=>document.getElementById(id)
const bind=(id,fn)=>$(id).onclick=fn
const label=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const put=(id,s)=>$(id).hidden=!s
const panel=$('panel'),canvas=$('road'),hud=$('hud')
const held=new Set(),s={car:spawn(2,13),transit:freshTransit(),cars:traffic64(true),walk:null,pan:0,tilt:0,view:0,sky:0,ultra:false}
const audio=makeStreetSound64()
let sound=false,slot='ebb.market.65',memory=false,caseFile=begin64(),bell=[],status=read65(caseFile,bell)
let lens,noticeTimer,port,last=0,redraw=true,menuChoices=[],drag,route=[],heading,saveAt=0,parked=false
const weather=['Rain','Fog','Daybreak']
const names=['Rear quarter','Chase','Bonnet','Front quarter']
const resetView=(view=0)=>{s.pan=s.tilt=0;s.view=view;redraw=true}
const clear=()=>{held.clear();route=[];drag=null}
const dist=(x,z,l=0)=>{
 const h=s.walk||s.car
 return Math.hypot(h.x-x,h.z-z,elevation(s.transit)-floors65[l])
}
function note(message){
 label('banner',message);put('banner',true)
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>put('banner',false),3200)
}
function open(type,tag,title,copy,items){
 clear();parked=false
 panel.dataset.kind=type;menuChoices=items
 label('tag',tag);label('headTitle',title);label('copy',copy)
 const div=$('choices');div.replaceChildren()
 items.forEach(([txt,run],i)=>{
  const b=document.createElement('button'),k=document.createElement('kbd')
  k.textContent=i<9?i+1:'·';b.append(k,document.createTextNode(txt));b.onclick=()=>{b.blur();run()};div.append(b)
 })
 put('panel',true);panel.scrollTop=0
 audio.pause(true)
}
function close(){s.contact=null;menuChoices=[];put('panel',false);audio.pause(false);redraw=true;last=0}
function serialize(){
 const {x,z,a,variant}=s.car
 return {format:slot,transit:s.transit,bell,data:caseFile,car:{x,z,a,variant},walk:s.walk?{...s.walk}:null,sky:s.sky}
}
function save(){
 if(!lens)return
 try{localStorage.setItem(slot,JSON.stringify(serialize()));memory=false}
 catch{memory=true}
}
function restore(raw){
 if(![slot,'ebb.market.64'].includes(raw?.format))return null
 const transit=raw.format===slot?raw.transit:freshTransit(),log=raw.format===slot?raw.bell:[]
 const {car:c,sky,walk:h,data}=raw
 const st=read65(data,log)
 const coords=b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&Number.isFinite(b.a)&&Math.abs(b.a)<5000
 if(!st||st.place==='reader'&&st.vehicle!=null&&c?.variant!==st.vehicle||!coords(c)||!Number.isInteger(c.variant)||!fleet64[c.variant]||!Number.isInteger(sky)||!weather[sky]||h!==null&&!coords(h))return null
 const car={...spawn(c.variant),x:c.x,z:c.z,a:c.a}
 if(!safeCar64(car,[]))return null
 if(!validTransit(transit,h,lens.maps,car))return null
 return {data,st,car,sky,transit,bell:log,walk:h?{x:h.x,z:h.z,a:h.a}:null}
}
function resume(p){
 clear();bell=p.bell||[];s.transit=p.transit||freshTransit();caseFile=p.data;status=p.st;s.sky=p.sky;s.cars=traffic64(true)
 s.car=p.car;s.walk=p.walk
 const streetWalker=s.walk&&!s.transit.level&&!s.transit.riding
 const safe=()=>safeCar64(s.car,s.cars)&&(!streetWalker||clear64(s.walk.x,s.walk.z,lens.maps(s.transit),[s.car,...s.cars]))
 if(!safe()){
  // Shift the entire regular flow along its loop, preserving the parked car and person.
  for(let i=0;i<3600;i++){
   flow64(s.cars,1/75,reset64(),null,s.sky)
   if(safe())break
  }
 }
 resetView();close()
}
function transfer(data){
 const market=[slot,'ebb.market.64'].includes(data?.format),record=market?restore(data):null
 const fresh=!market&&data?.format==='ebb.four.63'&&data.ticket?begin64(data.ticket):null
 if(!record&&!fresh){note('Choose a market save or a completed Route Four ticket.');return}
 const st=record?.st||read65(fresh,[]),r=st.ride
 const source=r?(r.repair?'Jo':'Eli')+' arrived at '+(r.sonAboard?'Hatch Steps':'Northlight')+' with '+(r.visitor==='vivian'?'Vivian':'Graham')+'.':'Independent visit.'
 open('confirm','Rain Market · Transfer',market?'Resume the case':'Bring the crossing',source+' This replaces your local market save. The original ticket and the coach saves stay intact.',[
  [market?'Resume market save':'Begin with this passenger',()=>{
   resume(record||{data:fresh,st,car:spawn(0,-24),sky:data.ticket.sky,walk:null});save()
  }],['Back up my market save',backup],['Keep current visit',close]
 ])
}
function backup(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(serialize())],{type:'application/json'}))
 a.download='Second-Bell-65.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
$('load').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{if(file.size>1500000)throw Error();transfer(JSON.parse(await file.text()))}catch{note('Unreadable save. Your current visit is safe.')}
}
function journal(){
 const now=status.done?'Follow the street or return to the coach.':status.place==='reader'?'Stop inside the blue lane at the east scale. The vehicle you scan matters.':'Follow the address on foot or press G to guide your steps.'
 const intro=status.ride?(status.ride.repair?'Jo':'Eli')+' · Arrived by the Four':'Eli · Independent visit'
 open('case',intro,status.chapter+(status.done?' · Filed':''),[
  now,...status.notes.map(a=>'— '+a),memory?'Memory only. Export before closing.':'Progress saved on this device.'
 ].join('\n\n'),[[status.done?'Back to the market':'Follow the lead',()=>{close();if(!status.done)guide()}],['Export case',backup],['Import case or completed Four ticket',()=>$('load').click()],['Choose chapter',restart]])
}
function restart(){
 function start(skip){
  const data=skip?directStart65():begin64()
  resume({data,st:read65(data,[]),car:spawn(skip?2:3,skip?13:-24),sky:s.sky,walk:null});save()
 }
 open('confirm','The Ebb Line   /   Rain Market','Choose chapter','Starting replaces the local case. Export first to keep your choices. The Second Bell starts with a sample history from Waiting Time, with Perry due at a hearing.',[
  ['Keep my progress',close],['Export case',backup],['Waiting Time · Begin at Pilot Marine',()=>start(false)],['The Second Bell · Begin at the towers',()=>start(true)]
 ])
}
function met(){return meet65(status,s.car,s.walk,s.transit)}
function contact(){
 const site=status.place,[,x,z,l=0]=addresses[site],side=Math.sign(z),prop=site.endsWith('Prop')
 const profile=profile65[site]
 if(prop||profile!=null){
  s.contact={profile,x,side,l,prop,pad:site==='pad',talking:!!status.row.actor&&!prop&&!/telephone|Dispatch|door|Relay/.test(status.row.actor)}
 }else s.contact=null
 redraw=true
}
function talk(){
 if(status.done)return journal()
 if(!met())return
 const row=status.row
 contact()
 open('talk',status.chapter+'   /   '+addresses[status.place][0],row.actor||'Rain Market',row.text,available65(status,s.car.variant).map(([id,text])=>[text,()=>{
  const last=status.place
  if(!choose65(caseFile,bell,id,s.car,s.walk,s.transit))return close()
  status=read65(caseFile,bell);save()
  if(status.done){close();note('Filed · Your notes have been updated');return}
  if(last===status.place)return talk()
  close();note('Next · '+addresses[status.place][0])
 }]))
}
function changeSky(){s.sky=(s.sky+1)%3;redraw=true;save();stats()}
function cycle(){
 if(s.walk){s.walk.a+=Math.PI;resetView();return}
 resetView((s.view+1)%4);note(names[s.view])
}
function garage(){
 if(!panel.hidden)return
 if(s.walk)return note('Get back in the car to change vehicles.')
 if(Math.abs(s.car.v)>.5)return note('Stop to change vehicles.')
 if(status.place==='reader'&&status.vehicle!=null)return note('Finish this scan before changing vehicles.')
 open('fleet','Public fleet · Last Lock','Choose a vehicle','Vale coupes turn more tightly than the long-wheelbase service fleet. The scale reads each vehicle’s class.',fleet64.map((name,variant)=>[name+(variant===s.car.variant?'   /   Current':''),()=>{
  const replace={...spawn(variant),x:s.car.x,z:s.car.z,a:s.car.a}
  if(!safeCar64(replace,s.cars))return note('Move away from the kerb or traffic first.')
  s.car=replace;resetView();close();save();stats()
 }]))
}
function recover(){
 const c=spawn(s.car.variant,-24);s.transit=freshTransit()
 clear();s.car=c;s.walk=null;s.cars=traffic64(true);resetView();close();save();note('Returned to Pilot Marine')
}
function toggleAudio(){
 sound=!sound
 try{sound=audio.enable(sound)}catch{sound=false}
 note(sound?'Street sound on':'Street sound off')
}
function menu(){
 if(!panel.hidden)return close()
 open('menu','Last Lock   /   04','Rain Market','WASD moves or drives. Drag to look. Use the arrows to steer or turn. Space brakes. F enters or leaves your vehicle. G follows the lead. L opens the directory or lift. C changes view. V opens the fleet. H hides the display.',[
 ['Case notes and saves',journal],['Board Route Four',board],['Tower directory and East Quay',directory],['Choose chapter',restart],['Street sound · '+(sound?'On':'Off'),()=>{close();toggleAudio()}],
 ['Quality · '+(s.ultra?'Ultra':'Standard'),()=>{close();quality()}],
 ['Return vehicle to Pilot Marine',recover],['Hide display · Press H or double-tap',()=>{close();put('hud',false)}],['Resume',close]
 ])
}
function quality(){s.ultra=!s.ultra;redraw=true;note(s.ultra?'Ultra · Shadows and supersampling':'Standard')}
function board(){
 if(port)return
 close();clear();save();audio.pause(true)
 put('hud',false);put('port',true)
 port=document.createElement('iframe');port.title='The Four · Night Service';port.id='routeFrame'
 port.onload=()=>port?.focus()
 port.srcdoc=coach
 $('port').append(port)
}
bind('leavePort',()=>{
 const ticket=port?.contentWindow?.marketTicket64?.()
 port?.remove();port=null;put('port',false);put('hud',true)
 last=0;redraw=true;audio.pause(false)
 if(ticket)transfer({format:'ebb.four.63',ticket})
})
function reachCar(){
 if(s.transit.riding)return
 if(!s.transit.level&&dist(s.car.x,s.car.z)<=4.14){s.walk=null;clear();resetView(1);save();return}
 direct(s.car.x,s.car.z,2.96,'car',0)
}
function exit(){
 if(s.walk){if(!s.transit.riding)reachCar();return}
 const spot=exit64(s.car,lens.maps(s.transit),s.cars)
 if(!spot){note(Math.abs(s.car.v)>.6?'Brake before getting out':'Move to a clear stretch of kerb.');return false}
 s.walk=spot;s.car.v=0;s.car.brake=1;clear();resetView();save();return true
}
function direct(x,z,r,goal,l=0){
 if(s.transit.riding)return
 clear();heading={x,z,goal};resetView()
 route=travelPlan(s.transit,s.walk,x,z,l,r)
}
function visit(key){
 close()
 if(!s.walk&&!exit())return
 const [,x,z,l=0]=addresses[key]
 direct(x,z,.54,key,l)
}
function nearLift(){
 const h=s.walk
 return h&&(s.transit.level||h.x>14)&&Math.abs(h.x-17)<1.56&&Math.abs(h.z)>=16.4&&Math.abs(h.z)<21.15?Math.sign(h.z):0
}
function directory(){
 if(s.transit.riding){close();return note('Wait until the doors open.')}
 const side=nearLift(),tr=s.transit
 const items=[...rooms65.map(([key])=>key),'office','pad']
 function all(){
  open('directory','Rain Market   /   Last Lock','Directory','N · North Post       S · Salt Market\nCross on level 2. Select a destination to walk there. Use movement keys to leave the guide.',[
   ...items.map(key=>[addresses[key][0],()=>visit(key)]),
   ['Choose chapter',restart],['Return to vehicle',()=>{close();if(s.walk)reachCar()}]
  ])
 }
 if(!side)return all()
 const room=l=>l===0?(side>0?'post':'counter'):rooms65.find(a=>a[3]===side&&a[4]===l)[0]
 const board=(l)=>{
  close()
  if(l===tr.level){
   if(here(tr,side))return direct(17,side*16.0,.5,'exit',l)
   clear();route=[{call:side}];heading={goal:'call',x:17,z:20*side};return
  }
  direct(17,side*15.6,.51,'floor',l)
 }
 const inside=inCab(s.walk,side),ready=here(tr,side)
 open('directory',addresses[room(0)][0]+'   /   '+(tr.level||'G'),inside?'Lift controls':ready?'Lift waiting':'Call lift','Choose a floor to board. Level 2 connects the two towers.',[
  ...[0,1,2,3].map(l=>[(l||'G')+'   /   '+addresses[room(l)][0]+(l===tr.level?(ready?'   ·   Exit':'   ·   Call here'):''),()=>board(l)]),
  ['Full directory',all]
 ])
}
function use(){if(nearLift()&&!met())directory();else guide()}
function guide(){
 if(!lens||!panel.hidden||s.transit.riding)return
 if(route.length){clear();note('Walking guide off');return}
 if(status.done)return journal()
 if(met())return talk()
 const [,x,z,l=0]=addresses[status.place]
 if(status.place==='reader'){
  if(s.walk)return reachCar()
  if(Math.abs(s.car.v)>.6)return note('Follow the blue strip east. Stop on the scale.')
  const remaining=x-s.car.x
  if(remaining>4&&Math.abs(s.car.z-z)<1.0&&Math.abs(s.car.a)<.1){
   parked=true;resetView(1);note('East scale assist · Steer or brake to cancel');return
  }
  return note('Use the eastbound kerb lane. Stop on the blue scale.')
 }
 if(!s.walk&&!exit())return
 if(met())return talk()
 direct(x,z,.64,'lead',l)
}
function stats(){
 const c=s.car,tr=s.transit,side=nearLift()
 s.story=status
 label('chapter',status.chapter)
 label('floors',tr.riding?'Riding':side?'Lift':'Directory')
 label('sky',weather[s.sky])
 label('speed',tr.riding?'Lift → '+(cab(tr,tr.riding).target||'G'):tr.level?'Level '+tr.level:s.walk?'On foot':Math.round(Math.abs(c.v)*3.6)+' km/h')
 $('dash').style.width=s.walk?'0px':15+Math.abs(c.v)*5+'px'
 label('vehicle',s.walk?(Math.round(dist(c.x,c.z))+' m   /   '+fleet64[c.variant]):fleet64[c.variant])
 label('stat',s.walk?'WASD  Walk    /    Drag  Look    /    Shift  Run    /    N  Notes':'WASD  Drive    /    Space  Brake    /    C  View    /    U  Ultra')
 label('act',s.walk?tr.level||dist(c.x,c.z)>4.14?'F   Walk to car':'F   Get in':'F   Step out')
 label('camera',s.walk?'Turn':'Camera')
 if(route.length&&heading.goal!=='lead'){
  label('where',addresses[heading.goal]?.[0]||'Following route');label('how','G   Stop walking');return
 }
 if(status.done){label('where','Case filed');label('how','N   View notes');return}
 const [name,x,z,l=0]=addresses[status.place]
 label('where',name+'  ·  '+Math.round(dist(x,z,l))+' m')
 label('how',route.length?'G   Stop walking':met()?'E   Investigate':status.place==='reader'?s.walk?'F   Return to car':parked?'Brake to cancel':'G   East scale':'G   Walk to lead')
}
const actions={floors:directory,garage,camera:cycle,sky:changeSky,ride:board,menu,act:exit,mission:guide,close}
for(const [id,fn] of Object.entries(actions))bind(id,()=>{
 if(!lens&&id!=='ride'&&id!=='menu'&&id!=='close')return
 if(!panel.hidden&&id!=='close'&&id!=='menu')return
 parked=false;fn();$(id).blur();stats()
})
const keyMap={f:exit,v:garage,c:cycle,z:changeSky,n:journal,g:guide,r:recover,m:toggleAudio,u:quality,e:use,l:directory,x:()=>resetView(1)}
window.addEventListener('keydown',e=>{
 if(!lens||port||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(k==='escape'&&!e.repeat){if(hud.hidden)put('hud',true);else menu();return}
 if(!panel.hidden){
  if(e.repeat)return
  if(+k>0)menuChoices[+k-1]?.[1]()
  if((k==='e'||k==='enter')&&menuChoices.length===1){e.preventDefault();menuChoices[0][1]()}
  return
 }
 if(!e.repeat&&k==='h'){hud.hidden=!hud.hidden;return}
 if(!e.repeat&&keyMap[k]){if(parked&&(k==='g'||k==='e')){parked=false;return}parked=false;keyMap[k]();stats();return}
 held.add(k)
})
window.addEventListener('keyup',e=>held.delete(e.key.toLowerCase()))
window.addEventListener('blur',()=>{clear();parked=false;save()})
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{clear();last=0;audio.pause(document.hidden||!!port||!panel.hidden)})
for(const b of document.querySelectorAll('[data-hold]')){
 const k=b.dataset.hold
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.add(k)}
 b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>held.delete(k)
}
canvas.onpointerdown=e=>{
 if(!panel.hidden)return
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
}
canvas.onpointermove=e=>{
 if(!drag)return
 const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 if(s.walk)s.walk.a+=dx*.006
 else s.pan+=dx*.006
 s.tilt=bound64(s.tilt-dy*.004,-.72,.75);redraw=true;drag=[e.clientX,e.clientY]
}
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null}
canvas.ondblclick=()=>{if(hud.hidden)put('hud',true);else resetView()}
function update(dt){
 const down=(...keys)=>Number(keys.some(k=>held.has(k)))
 const c=s.car
 let f=down('w','arrowup')-down('s','arrowdown'),r=down('d','arrowright')-down('a','arrowleft'),brake=down(' ')
 if(f||r||brake){route=[];parked=false}
 const tr=s.transit,was=tr.riding
 stepTransit(tr,dt)
 if(was&&!tr.riding)save()
 if(s.walk){
  if(!tr.riding&&route.length){
   const err=advance(tr,s.walk,route,dt,lens.maps,[c,...s.cars])
   if(err){clear();note(err)}
   else if(!route.length){
    const goal=heading.goal
    if(goal==='car'&&dist(c.x,c.z)<4.14&&!tr.level){s.walk=null;resetView(1)}
    else if(goal==='lead'&&met())talk()
    else{
     const dir=goal==='exit'||goal==='floor'||goal.endsWith('Prop')?-1:1
     s.walk.a=goal==='pad'?-.055:Math.sign(heading.z)*dir*Math.PI/2
     if(goal==='call')note('Lift ready · L to choose a floor')
     else if(addresses[goal])note(addresses[goal][0]+(met()?' · E to investigate':''))
    }
    save()
   }
  }else if(!tr.riding){
   s.walk.a+=dt*2.45*(down('arrowright')-down('arrowleft'))
   walk64(s.walk,dt,f,down('d')-down('a'),down('shift'),lens.maps(tr),tr.level?[]:[c,...s.cars])
  }
 }else{
  if(parked){
   const left=sites64.reader[1]-c.x
   if(left<.86&&c.v<.3||left<-.35){c.v=0;c.brake=1;parked=false;talk();return}
   const target=Math.min(12,Math.sqrt(Math.max(.01,16*(left-.23))))
   f=c.v<target-.04?1:0;brake=c.v>target+.12
   r=bound64((sites64.reader[2]-c.z)*.34-c.a*2.38,-.55,.55)
  }
  if((f||r||parked)&&s.view===0&&!drag)resetView(1)
  if(drive64(c,dt,f,r,brake,s.cars,s.sky)){audio.impact();parked=false;note('Impact · Reposition or press R to recover')}
 }
 flow64(s.cars,dt,c,tr.level||tr.riding?null:s.walk,s.sky)
}
function loop(now){
 if(port||document.hidden||!panel.hidden&&!redraw&&!s.contact){last=now;requestAnimationFrame(loop);return}
 if(!redraw&&now-last<(s.contact?50:s.ultra?15:29)){requestAnimationFrame(loop);return}
 const dt=last?bound64((now-last)/1000,0,.16):0;last=now
 if(panel.hidden){
  const n=Math.ceil(dt*80)
  for(let i=0;i<n&&panel.hidden;i++)update(dt/n)
  audio.step(s,dt)
 }
 if(now-saveAt>3500){save();saveAt=now}
 stats();redraw=false;lens.render(s,dt)
 requestAnimationFrame(loop)
}
window.addEventListener('resize',()=>redraw=true)
function boot(){
 try{
  lens=createLens65(canvas,s)
  try{const saved=restore(JSON.parse(localStorage.getItem(slot)));if(saved)resume(saved)}catch{memory=true}
  stats();lens.render(s,0)
  $('loadscreen').classList.add('ok');requestAnimationFrame(loop)
 }catch(e){
  console.error(e);label('loader','Rain Market needs WebGL 2. Try a browser with graphics acceleration, or open Route Four.');$('loadscreen').style.zIndex=0;put('road',false)
 }
}
requestAnimationFrame(boot)
