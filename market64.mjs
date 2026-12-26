import {createLens64} from './lens64.mjs'
import {makeStreetSound64} from './streetSound64.mjs'
import {traffic64,flow64,reset64,safeCar64,drive64,walk64,exit64,bound64,clear64} from './drive64.mjs'
import {readMeter64,begin64,meet64,decide64,sites64,fleet64,choices64} from './meter64.mjs'
import {path64,follow64} from './lane64.mjs'
import coach from 'four:page'
const $=id=>document.getElementById(id)
const bind=(id,fn)=>$(id).onclick=fn
const label=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s}
const put=(id,s)=>$(id).hidden=!s
const panel=$('panel'),canvas=$('road'),hud=$('hud')
const held=new Set(),s={car:reset64(),cars:traffic64(),walk:null,pan:0,tilt:0,view:0,sky:0,ultra:false}
const audio=makeStreetSound64()
let sound=false,slot='ebb.market.64',memory=false,caseFile=begin64(),status=readMeter64(caseFile)
let lens,noticeTimer,port,last=0,redraw=true,menuChoices=[],drag,route=[],heading,saveAt=0,stalled=0,parked=false
const weather=['Rain','Fog','Daybreak']
const names=['Rear quarter','Chase','Bonnet','Front quarter']
const resetView=(view=0)=>{s.pan=s.tilt=0;s.view=view;redraw=true}
const clear=()=>{held.clear();route=[];drag=null;stalled=0}
const dist=(x,z)=>{const h=s.walk||s.car;return Math.hypot(h.x-x,h.z-z)}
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
 return {format:'ebb.market.64',data:caseFile,car:{x,z,a,variant},walk:s.walk?{...s.walk}:null,sky:s.sky}
}
function save(){
 if(!lens)return
 try{localStorage.setItem(slot,JSON.stringify(serialize()));memory=false}
 catch{memory=true}
}
function restore(raw){
 if(raw?.format!=='ebb.market.64')return null
 const {car:c,sky,walk:h,data}=raw
 const st=readMeter64(data)
 const coords=b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&Number.isFinite(b.a)&&Math.abs(b.a)<5000
 if(!st||!coords(c)||!Number.isInteger(c.variant)||!fleet64[c.variant]||!Number.isInteger(sky)||!weather[sky]||h&&!coords(h))return null
 const car={...reset64(c.variant),x:c.x,z:c.z,a:c.a}
 if(!safeCar64(car,[]))return null
 if(h&&!clear64(h.x,h.z,lens.solids,[car]))return null
 return {data,st,car,sky,walk:h?{x:h.x,z:h.z,a:h.a}:null}
}
function resume(p){
 clear();caseFile=p.data;status=p.st;s.sky=p.sky;s.cars=traffic64()
 s.car=p.car;s.walk=p.walk
 if(!safeCar64(s.car,s.cars)||s.walk&&!clear64(s.walk.x,s.walk.z,lens.solids,[s.car,...s.cars])){
  // Shift the entire regular flow along its loop, preserving the parked car and person.
  for(let i=0;i<3600;i++){
   flow64(s.cars,1/75,reset64(),null,s.sky)
   if(safeCar64(s.car,s.cars)&&(!s.walk||clear64(s.walk.x,s.walk.z,lens.solids,[s.car,...s.cars])))break
  }
 }
 resetView();close()
}
function transfer(data){
 const market=data?.format==='ebb.market.64',record=market?restore(data):null
 const fresh=!market&&data?.format==='ebb.four.63'&&data.ticket?begin64(data.ticket):null
 if(!record&&!fresh){note('Choose a market save or a completed Route Four ticket.');return}
 const st=record?.st||readMeter64(fresh),r=st.ride
 const source=r?(r.repair?'Jo':'Eli')+' arrived at '+(r.sonAboard?'Hatch Steps':'Northlight')+' with '+(r.visitor==='vivian'?'Vivian':'Graham')+'.':'Independent visit.'
 open('confirm','Rain Market · Transfer',market?'Resume the case':'Bring the crossing',source+' This replaces your local market save. The original ticket and the coach saves stay intact.',[
  [market?'Resume market save':'Begin with this passenger',()=>{
   resume(record||{data:fresh,st,car:reset64(),sky:data.ticket.sky,walk:null});save()
  }],['Back up my market save',backup],['Keep current visit',close]
 ])
}
function backup(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(serialize())],{type:'application/json'}))
 a.download='Rain-Market-64.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
$('load').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 try{if(file.size>1500000)throw Error();transfer(JSON.parse(await file.text()))}catch{note('Unreadable save. Your current visit is safe.')}
}
function journal(){
 const now=status.done?'Follow the street or return to the coach.':status.place==='reader'?'Stop inside the blue lane at the east scale. The vehicle you scan matters.':'Follow the address on foot or press G to guide your steps.'
 const intro=status.ride?(status.ride.repair?'Jo':'Eli')+' · Arrived by the Four':'Eli · Independent visit'
 open('case',intro,status.done?'Waiting Time · Filed':'Waiting Time',[
  now,...status.notes.map(a=>'— '+a),memory?'Memory only. Export before closing.':'Progress saved on this device.'
 ].join('\n\n'),[[status.done?'Back to the market':'Follow the lead',()=>{close();if(!status.done)guide()}],['Export case',backup],['Import case or completed Four ticket',()=>$('load').click()],['Start another case',restart]])
}
function restart(){
 open('confirm','Waiting Time','Start another case?','Export a copy to keep this investigation before replacing it.',[
  ['Keep my progress',close],['Export case',backup],['Start fresh',()=>{caseFile=begin64();resume({data:caseFile,st:readMeter64(caseFile),car:reset64(),sky:s.sky,walk:null});save()}]
 ])
}
function talk(){
 if(status.done)return journal()
 if(!meet64(status,s.car,s.walk))return
 const row=status.row
 const person={desk:28,garage:12,clinic:13,diner:29,post:28,wash:13}[status.place]
 if(person){
  const [,x,z]=sites64[status.place]
  s.contact={actor:person,x,side:Math.sign(z),cup:status.place==='diner'}
  redraw=true
 }
 open('talk','Waiting Time   /   '+sites64[status.place][0],row.actor||'Rain Market',row.text,choices64(status,s.car.variant).map(([id,text])=>[text,()=>{
  const last=status.place
  if(!decide64(caseFile,id,s.car,s.walk))return close()
  status=readMeter64(caseFile);save()
  if(status.done){close();note('Filed · Your notes have been updated');return}
  if(last===status.place)return talk()
  close();note('Next · '+sites64[status.place][0])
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
 open('fleet','Public fleet · Last Lock','Choose a vehicle','Each vehicle has a different wheelbase and turning circle. The scale reads its class.',fleet64.map((name,variant)=>[name+(variant===s.car.variant?'   /   Current':''),()=>{
  const replace={...reset64(variant),x:s.car.x,z:s.car.z,a:s.car.a}
  if(!safeCar64(replace,s.cars))return note('Move away from the kerb or traffic first.')
  s.car=replace;resetView();close();save();stats()
 }]))
}
function recover(){
 const c=reset64(s.car.variant)
 clear();s.car=c;s.walk=null;s.cars=traffic64();resetView();close();save();note('Returned to Pilot Marine')
}
function toggleAudio(){
 sound=!sound
 try{sound=audio.enable(sound)}catch{sound=false}
 note(sound?'Street sound on':'Street sound off')
}
function menu(){
 if(!panel.hidden)return close()
 open('menu','Last Lock   /   04','Rain Market','WASD moves or drives. Drag to look. Use the arrows to steer or turn. Space brakes. F enters or leaves your vehicle. G follows the lead. C changes view. V opens the fleet. H hides the display.',[
 ['Case notes and saves',journal],['Board Route Four',board],['Street sound · '+(sound?'On':'Off'),()=>{close();toggleAudio()}],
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
 if(dist(s.car.x,s.car.z)<=4.14){s.walk=null;clear();resetView(1);save();return}
 direct(s.car.x,s.car.z,2.96,'car')
}
function exit(){
 if(s.walk){reachCar();return}
 const spot=exit64(s.car,lens.solids,s.cars)
 if(!spot){note(Math.abs(s.car.v)>.6?'Brake before getting out':'Move to a clear stretch of kerb.');return false}
 s.walk=spot;s.car.v=0;s.car.brake=1;clear();resetView();save();return true
}
function direct(x,z,r,goal){
 clear();heading={x,z,goal}
 route=path64(s.walk,x,z,lens.solids,s.car,r)
 if(!route.length)note('No clear path. Try the pavement or move the car.')
}
function guide(){
 if(!lens||!panel.hidden)return
 if(status.done)return journal()
 if(route.length){clear();note('Walking guide off');return}
 if(meet64(status,s.car,s.walk))return talk()
 const [,x,z]=sites64[status.place]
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
 if(meet64(status,s.car,s.walk))return talk()
 direct(x,z,.75,'lead')
}
function stats(){
 const c=s.car
 label('sky',weather[s.sky])
 label('speed',s.walk?'On foot':Math.round(Math.abs(c.v)*3.6)+' km/h')
 $('dash').style.width=s.walk?'0px':15+Math.abs(c.v)*5+'px'
 label('vehicle',s.walk?(Math.round(dist(c.x,c.z))+' m   /   '+fleet64[c.variant]):fleet64[c.variant])
 label('stat',s.walk?'WASD  Walk    /    Drag  Look    /    Shift  Run    /    N  Notes':'WASD  Drive    /    Space  Brake    /    C  View    /    U  Ultra')
 label('act',s.walk?dist(c.x,c.z)>4.14?'F   Walk to car':'F   Get in':'F   Step out')
 label('camera',s.walk?'Turn':'Camera')
 if(status.done){label('where','Case filed');label('how','N   View notes');return}
 const [name,x,z]=sites64[status.place]
 label('where',name+'  ·  '+Math.round(dist(x,z))+' m')
 label('how',route.length?'G   Stop walking':meet64(status,c,s.walk)?'E   Investigate':status.place==='reader'?s.walk?'F   Return to car':parked?'Brake to cancel':'G   East scale':'G   Walk to lead')
}
const actions={garage,camera:cycle,sky:changeSky,ride:board,menu,act:exit,mission:guide,close}
for(const [id,fn] of Object.entries(actions))bind(id,()=>{
 if(!lens&&id!=='ride'&&id!=='menu'&&id!=='close')return
 if(!panel.hidden&&id!=='close'&&id!=='menu')return
 parked=false;fn();$(id).blur();stats()
})
const keyMap={f:exit,v:garage,c:cycle,z:changeSky,n:journal,g:guide,r:recover,m:toggleAudio,u:quality,e:guide,x:()=>resetView(1)}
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
 if(s.walk){
  if(route.length){
   const ok=follow64(s.walk,route,dt,[c,...s.cars],lens.solids)
   stalled=ok?0:stalled+dt
   if(stalled>3.4){clear();note('Path occupied. Wait for a gap and try again.')}
   else if(!route.length){
    s.walk.a=Math.atan2(heading.z-s.walk.z,heading.x-s.walk.x)
    if(heading.goal==='car'){s.walk=null;resetView(1)}
    else if(meet64(status,c,s.walk))talk()
    save()
   }
  }else{
   s.walk.a+=dt*2.45*(down('arrowright')-down('arrowleft'))
   walk64(s.walk,dt,f,down('d')-down('a'),down('shift'),lens.solids,[c,...s.cars])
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
 flow64(s.cars,dt,c,s.walk,s.sky)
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
  lens=createLens64(canvas,s)
  try{const saved=restore(JSON.parse(localStorage.getItem(slot)));if(saved)resume(saved)}catch{memory=true}
  stats();lens.render(s,0)
  $('loadscreen').classList.add('ok');requestAnimationFrame(loop)
 }catch(e){
  console.error(e);label('loader','Rain Market needs WebGL 2. Try a browser with graphics acceleration, or open Route Four.');$('loadscreen').style.zIndex=0;put('road',false)
 }
}
requestAnimationFrame(boot)
