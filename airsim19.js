// Airspace. All coordinates are in metres. Render positions are relative to the pilot.
import radioCues19 from './flightLines19.json'
let sky19=null
const sector19=420,portY19=65,coord19=n=>canonical19(BigInt(n))
const snapSky19=x=>Math.round(x/sector19),nearPort19=r=>[addGrid19(r.base[0],snapSky19(r.x)),addGrid19(r.base[1],snapSky19(r.z))]
const separation19=(r,a,b)=>Math.hypot(subGrid19(a,r.base[0])*420-r.x,subGrid19(b,r.base[1])*420-r.z)
const skyKey19=(i,j)=>shortGrid19(i)+' / '+shortGrid19(j)
const itinerary19=[[0,-4,'Intercept the relay'],[4,-4,'Trace the manifest'],[4,-8,'Find the second fare'],[0,-8,'Visit the night pier']]
const axis19=(a,b)=>+(!!keys[a])-+(!!keys[b])
const isSkyIndex19=indexGrid19
const legalNav19=p=>Array.isArray(p)&&p.length===2&&p.every(isSkyIndex19)
function airHistory19(){
 if(!s.flight19)s.flight19={route:0,ruling:-1,nav:[0,-4],log:[],pins:[],place:null,travel:0,landings:0,opened:false}
 return s.flight19
}
function normalizeSky19(v){
 const a=v.flight19
 if(!a)return
 if(a.echo!==undefined&&(!Number.isInteger(a.echo)||a.echo<1||a.echo>4||a.route!==4))throw Error('Invalid receipt')
 if((a.echo===4?![0,1,2].includes(a.broadcast):a.broadcast!==undefined))throw Error('Invalid radio record')
 const valid=n=>Number.isFinite(n)&&Math.abs(n)<5e11
 if(a.base!==undefined&&(!legalNav19(a.base)||a.base.some(n=>coarseGrid19(n)!==n)))throw Error('Invalid survey origin')
 if(!Number.isInteger(a.route)||a.route<0||a.route>4||![-1,0,1].includes(a.ruling)||
    (a.route<3)!==(a.ruling===-1)||!legalNav19(a.nav)||!Array.isArray(a.log)||a.log.length>64||!a.log.every(legalNav19)||
    !Array.isArray(a.pins)||a.pins.length>20||!a.pins.every(legalNav19)||typeof a.opened!=='boolean'||
    !valid(a.travel)||a.travel<0||!Number.isSafeInteger(a.landings)||a.landings<0||
    a.place!==null&&(!Array.isArray(a.place)||a.place.length!==5||!a.place.every(valid)||a.place[1]<12||a.place[1]>1600||![0,1].includes(a.place[4])))
  throw Error('Unreadable air route')
}
function skyCheckpoint19(){
 const r=sky19
 if(!r)return
 let h=airHistory19()
 h.base=r.base.slice();h.place=[r.x,r.y,r.z,r.heading,r.mode==='dock'?1:0]
 save()
}
function recordPort19(ix,iz){
 const h=airHistory19()
 h.log=[[ix,iz],...h.log.filter(([x,z])=>x!==ix||z!==iz)].slice(0,64)
 h.landings++
}
function setSkyNav19(ix,iz){
 if(![ix,iz].every(isSkyIndex19))return false
 airHistory19().nav=[ix,iz]
 if(sky19){sky19.auto=false;sky19.mapOrigin=[ix,iz]}
 save();return true
}
function skyHome19(){
 const b=airHistory19(),p=itinerary19[b.route]
 if(p){const auto=sky19?.auto;setSkyNav19(p[0],p[1]);if(sky19)sky19.auto=auto}
}
function routeName19(){
 const b=airHistory19(),[a,d]=b.nav,row=itinerary19[b.route],task=skyContract19()
 if(task&&a===task.ix&&d===task.iz)return task.label
 const echo=echoNow19()
 if(echo&&a===echo[0]&&d===echo[1])return echo[3]
 if(row&&a===row[0]&&d===row[1])return row[2]
 return dockData19(a,d).name
}
function startSky19(replay=false){
 if(sky19)return
 finishLine();stopRadio15();stop16();keys={};target=null;modal=true;canExit=false;tags.hidden=true
 const b=airHistory19(),intro=replay||!b.opened,initial=intro?null:b.place
 const [x,y,z,heading,docked]=initial||[0,225,420,0,0]
 const r=sky19={mode:'flight',x,y,z,heading,base:initial&&b.base?b.base.slice():[0,0],speed:0,lift:0,lean:0,pitch:0,orbit:0,pan:0,view:0,elapsed:0,clock:0,
  auto:false,intro,shot:0,replay,shadowSave:replay?JSON.parse(JSON.stringify(b)):null,quietUI:false,hp:1,contact:0,fx:cinema,
  saveAt:7,cutUntil:0,lastHUD:-1,transcript:'',captionEnd:0,call:null,cue:-1,navTimer:0,turnVel:0,zone:-1,
  c:new T.PerspectiveCamera(58,cam.aspect,.095,8750),sc:new T.Scene(),owned:new Set(),plates:[],region:null}
 r.own=obj=>{r.owned.add(obj);return obj}
 if(docked&&!intro){r.mode='dock';enterDock19(...nearPort19(r));return}
 airScene19(r)
 if(intro){r.speed=66;r.auto=true;if(!replay)b.nav=[0,-4]}
 startEngines19(r);skyHud19()
 if(!intro)skyRadio19(10)
}
function endOpening19(){
 const r=sky19
 if(!r.intro)return
 r.intro=false;r.orbit=0;r.pan=0;r.view=0
 airHistory19().opened=true
 if(r.shadowSave){
  s.flight19=r.shadowSave;r.shadowSave=null
  const [x,y,z,heading]=s.flight19.place||[0,185,420,0]
  r.base=s.flight19.base?.slice()||[0,0];r.scenery?.rebase(...r.base)
  Object.assign(r,{x,y,z,heading,auto:false,lift:0,speed:0})
 }
 r.lastHUD=-1;skyCheckpoint19()
}
function takeControls19(r){
 if(r.intro)endOpening19()
 r.auto=false;r.navTimer=0;r.turnVel=0
}
function skyExit19(){
 const r=sky19
 if(!r)return
 if(r.shadowSave){s.flight19=r.shadowSave;save()}
 else if(!r.intro)skyCheckpoint19()
 if(r.mode==='dock')leaveDock19()
 freeAir19(r)
 sky19=null;keys={};tags.hidden=false;intro()
}
function skyDirectory19(){
 skyExit19();open18()
}
function flyAgain19(){
 const r=sky19
 if(!r||r.mode!=='dock')return
 leaveDock19();keys={};tags.hidden=true;modal=true;r.lastHUD=-1;r.lastWrite=-1
 r.mode='flight';r.y=portY19+28;r.speed=0;r.lift=6;r.lean=r.pitch=r.orbit=r.pan=0;r.view=0;r.auto=false;r.hp=1
 const job=skyContract19()
 const echo=echoNow19(),[i,j]=airHistory19().nav
 if(echo&&i===echo[0]&&j===echo[1])setSkyNav19(i,j)
 else if(job)setSkyNav19(job.ix,job.iz)
 else if(airHistory19().route<4)skyHome19()
 if(!r.scenery)airScene19(r)
 skyHud19();startEngines19(r);skyCheckpoint19()
}
function startDescent19(){
 const r=sky19
 if(r.mode!=='flight')return
 takeControls19(r)
 let [ix,iz]=nearPort19(r)
 if(separation19(r,ix,iz)>45||Math.abs(r.speed)>23||r.y>190){
  tip('Align over a pier within 45 m, below 190 m and under 23 m/s. X flies the marked approach.')
  return
 }
 r.depart=[r.x,r.y,r.z,r.heading]
 r.leg=[ix,iz];r.touch=0;r.mode='landing';keys={};r.view=0
}
function arrivePier19(){
 const r=sky19,b=airHistory19(),[i,j]=r.leg
 r.x=localGrid19(r,i,0);r.z=localGrid19(r,j,1);r.y=portY19+1.4;r.mode='dock';r.auto=false;r.speed=r.lift=r.lean=r.pitch=0
 if(b.route===3&&i===0&&j===-8){b.route=4;state().credits=Math.min(1e4,state().credits+18);state().xp=Math.min(1e4,state().xp+1);tip('The other seat checked in.  +₵18  ·  +1 skill point')}
 recordPort19(i,j);skyCheckpoint19();keys={}
 freeAir19(r)
 enterDock19(i,j)
}
function autoGuide19(r,dt){
 const h=airHistory19(),[ix,iz]=h.nav
 const gx=localGrid19(r,ix,0),gz=localGrid19(r,iz,1),cx=snapSky19(r.x)*420,cz=snapSky19(r.z)*420
 const xs=Math.abs(r.x-cx),zs=Math.abs(r.z-cz)
 // Join the closest clear lane, align with the destination's street, then approach.
 let tx=gx,tz=gz
 if(xs>3&&zs>3){
  if(xs<zs){tx=cx;tz=r.z}else{tx=r.x;tz=cz}
 }else if(Math.abs(gx-r.x)>3&&Math.abs(gz-r.z)>3){
  if(xs>zs){tx=gx;tz=cz}else{tx=cx;tz=gz}
 }
 const d=Math.hypot(tx-r.x,tz-r.z),total=Math.hypot(gx-r.x,gz-r.z)
 const bearing=d>.3?Math.atan2(tx-r.x,r.z-tz):r.heading
 const delta=turn17(bearing-r.heading),turn=clamp(delta,-dt*1.57,dt*1.57)
 r.heading=turn17(r.heading+turn);r.lean=T.MathUtils.damp(r.lean,turn/dt*.21,4,dt)
 const climb=clamp((total<400?93+total*.22:181+21*Math.sin(r.clock*.35))-r.y,-42,42)
 r.lift=T.MathUtils.damp(r.lift,climb,4,dt)
 const goal=Math.min(132,d*1.4,Math.sqrt(44*d))*Math.max(0,Math.cos(delta))
 r.speed=T.MathUtils.damp(r.speed,goal,3.1,dt)
 if(Math.abs(delta)>.4)r.speed=Math.min(r.speed,6)
 if(d>1e-4&&Math.abs(delta)<.75){
  const move=Math.min(d,r.speed*dt)
  r.x+=(tx-r.x)*move/d;r.z+=(tz-r.z)*move/d
 }
 if(total<2&&r.y<122&&r.speed<4){
  r.auto=false;r.speed=r.lift=0;r.x=gx;r.z=gz
  tip('Holding over '+dockData19(ix,iz).name+'.  E to land.')
 }
}
function stepAir19(r,dt){
 const h=airHistory19(),ox=r.x,oz=r.z,oy=r.y
 r.elapsed+=dt;r.clock+=dt;r.contact=Math.max(0,r.contact-dt)
 if(r.mode==='landing'){
  r.touch=Math.min(1,r.touch+dt/3.35)
  const b=T.MathUtils.smoothstep(r.touch,0,1)
  r.x=T.MathUtils.lerp(r.depart[0],localGrid19(r,r.leg[0],0),b);r.y=T.MathUtils.lerp(r.depart[1],portY19+1.4,b);r.z=T.MathUtils.lerp(r.depart[2],localGrid19(r,r.leg[1],1),b)
  r.speed*=Math.exp(-dt*4)
  if(r.touch>=1)arrivePier19()
  return
 }
 if(r.intro){
  const t=r.elapsed
  r.speed=66+7*Math.sin(t*.37);r.z-=r.speed*dt;r.x=12*Math.sin(t*.35);r.heading=.063*Math.cos(t*.35)
  r.y=225-2.6*t+16*Math.sin(.36*t)
  r.lean=-.09*Math.sin(.35*t);r.lift=-2.6+5.76*Math.cos(.36*t)
  const j=t<7?0:t<14?1:t<22.5?2:3
  if(r.cue!==j)skyRadio19(j)
  if(!r.replay)h.travel+=Math.hypot(r.x-ox,r.y-oy,r.z-oz)
  if(t>=31.5)endOpening19()
  return
 }
 if(r.auto)autoGuide19(r,dt)
 else{
  const steer=axis19('d','a')||axis19('arrowright','arrowleft')
  const accel=axis19('w','s')||axis19('arrowup','arrowdown')
  const up=axis19('r','f')||axis19('q','control')
  r.turnVel=T.MathUtils.damp(r.turnVel,steer*(1.54-Math.min(1,r.speed/175)*.83),5.4,dt)
  r.heading=turn17(r.heading+r.turnVel*dt)
  r.lean=T.MathUtils.damp(r.lean,r.turnVel*Math.min(.46,Math.abs(r.speed)*.012+.06),4,dt)
  r.speed+=dt*(accel*(keys.shift?70:44)-r.speed*(keys[' ']?4.1:accel?.19:.065))
  r.speed=clamp(r.speed,-33,keys.shift?190:138)
  r.lift=T.MathUtils.damp(r.lift,up*(keys.shift?70:38),3.7,dt)
  r.x+=Math.sin(r.heading)*r.speed*dt;r.z-=Math.cos(r.heading)*r.speed*dt
 }
 r.y=clamp(r.y+r.lift*dt,15,1500)
 const [pi,pj]=nearPort19(r)
 if(separation19(r,pi,pj)<34&&r.y<portY19+3)r.y=portY19+3
 if(r.y<portY19+7&&separation19(r,pi,pj)<41)r.y=portY19+7
 // Continuous tests are sub-stepped to less than 3.2m along the ground.
 if(r.scenery)for(const box of r.scenery.blocks(r.x,r.z,9)){
  const inside=(x,y,z)=>Math.abs(x-box.x)<box.w*.5+2.45&&Math.abs(z-box.z)<box.d*.5+3.1&&y<box.h+1.4&&y>(box.base||0)-1.4
  if(!inside(r.x,r.y,r.z))continue
  if(oy>=box.h+1.4){r.y=box.h+1.52;r.lift=Math.abs(r.lift)*.19;continue}
  if(!inside(ox,oy,r.z))r.x=ox
  else if(!inside(r.x,oy,oz))r.z=oz
  else {r.x=ox;r.z=oz}
  if(r.contact<=0){
   r.hp=clamp(r.hp-.008*Math.abs(r.speed),.08,1)
   r.contact=.68;knock16(1);tip('Hull contact. Lift with R or press B to recover to the nearest lane.')
  }
  r.speed*=-.21;r.auto=false;break
 }
 r.pitch=T.MathUtils.damp(r.pitch,clamp(.004*r.lift-.00048*r.speed,-.16,.21),3,dt)
 h.travel+=Math.hypot(r.x-ox,r.y-oy,r.z-oz)
 shiftGrid19(r)
 if(r.elapsed>=r.saveAt){skyCheckpoint19();r.saveAt=r.elapsed+8}
 const row=itinerary19[h.route]
 if(!row||r.mode!=='flight'||separation19(r,row[0],row[1])>83||r.y>350)return
 if(h.route===0){h.route=1;skyHome19();skyRadio19(4);skyCheckpoint19()}
 else if(h.route===1){h.route=2;skyHome19();skyRadio19(5);skyCheckpoint19()}
 else if(h.route===2){r.speed=0;r.auto=false;r.mode='decision';keys={};skyRadio19(6);airDecision19();skyCheckpoint19()}
 else if(h.route===3&&!r.arrivalCall){r.arrivalCall=true;skyRadio19(9)}
}
function skyChoose19(i){
 const h=airHistory19(),r=sky19
 if(r.mode!=='decision'||h.route!==2||![0,1].includes(i))return
 h.ruling=i;h.route=3;r.mode='flight';r.auto=true;skyHome19();r.auto=true
 skyRadio19(i===0?7:8);skyCheckpoint19();skyHud19()
}
function recover19(){
 const r=sky19
 takeControls19(r)
 const [i,j]=nearPort19(r)
 r.x=localGrid19(r,i,0);r.z=localGrid19(r,j,1);r.y=156;r.speed=r.lift=r.pitch=r.lean=0;r.hp=1
 skyCheckpoint19();skyHud19()
}
