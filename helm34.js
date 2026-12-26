// Nightjar service. The saved state is plain data. The velocity integrator,
// sound sources, cockpit, reusable actors and debris world belong to a run.
import dead34 from './dead34.json'
import radio34 from './audio34.json'
import art34 from './assets34.json'

function ledger34(){
 return {phase:'',pose:null,choice:-1,sorties:0,clears:0,drills:0,losses:0,odometer:0}
}
function normalize34(v){
 const d=v.sky28,b=d?.command34
 if(!b)return
 const bad=()=>{throw Error('Invalid Nightjar command')}
 if(!['','fly','ride','chase','fight','drill','offer','report'].includes(b.phase)||
 !Number.isInteger(b.choice)||b.choice< -1||b.choice>1||!['clears','drills','sorties','losses'].every(k=>Number.isSafeInteger(b[k])&&b[k]>=0)||
 !Number.isFinite(b.odometer)||b.odometer<0)bad()
 if(!b.phase)return
 const p=b.pose
 if(!p||!['x','y','z','yaw','hp','port','starboard'].every(k=>Number.isFinite(p[k]))||
  Math.max(Math.abs(p.x),Math.abs(p.z))>1e8||p.y<0||p.y>660||p.hp<=0||p.hp>100||p.port<0||p.port>100||p.starboard<0||p.starboard>100||
  d.room||d.foot||d.trip30||d.craft!==9||!d.post33||!!d.post33.ride!==['ride','fight','drill','offer','report'].includes(b.phase)||
  b.phase==='report'&&b.choice<0)bad()
}
function call34(r,id){
 if(!r.nj34||!dead34.radio[id])return
 play33(r,dead34.radio[id])
}
function vesselPoint34(n){
 const {x,y,z}=n.pos,yaw=n.yaw
 return {x,y,z,yaw,c:Math.cos(yaw),h:Math.sin(yaw),curve:0,s:0}
}
function snapshot34(r){
 const n=r.nj34,b=r.d.command34
 if(!n||!b||n.mode==='crash'||n.mode==='lost')return
 const p=n.pos
 b.phase=n.mode
 b.pose={x:p.x,y:p.y,z:p.z,yaw:n.yaw,hp:Math.max(1,n.hp),port:n.port,starboard:n.starboard}
}
function turnDeck34(r,inside){
 const n=r.nj34,h=r.ferry33,p=h.p=vesselPoint34(n)
 const hull=h.ship.root
 hull.visible=true;hull.position.copy(n.pos)
 hull.rotation.set(inside?0:n.pitch,n.yaw,inside?0:n.bank,'YXZ')
 h.ship.step(r.time,0,inside);hull.updateMatrixWorld(true)
 if(inside&&onboard33(r)){
  const deck=r.room.root
  deck.position.set(p.x,p.y-1.8,p.z);deck.rotation.y=p.yaw;deck.updateMatrixWorld(true)
 }
}
function clearStation34(r){
 if(!onboard33(r))return
 const b=r.d.post33
 r.sc.add(r.eli.o,r.eli.shadow)
 b.ride=null;b.time=0;if(!b.power)b.leg=0
 dropFloor29(r);r.foot=r.d.room=r.d.foot=null;r.speech33=null;r.focus=r.near=-1
 r.eli.o.visible=r.eli.shadow.visible=false
}
function leaveSim34(r){
 const n=r.nj34
 if(!n)return
 n.fight?.dispose();n.race?.dispose();n.damage?.dispose();n.visual?.dispose()
 r.nj34=null
}
function resetView34(r){
 r.path=r.way32=r.tour32=r.nav=r.drag=null
 r.ferry33.walk=null;r.auto31=r.landing=r.hidden=false
 r.zoom=1;r.view=0;r.tilt=r.orbit=r.bank=r.lift=r.vel=r.drift=0
 r.near=r.focus=-1;r.menu='';keys={}
}
function launch34(r,id,load=false){
 const h=r.ferry33,b=r.d.command34??=ledger34()
 const old=r.nj34,prev=h.p
 const first=id==='chase'||id==='drill',pose=load&&id!=='chase'?b.pose:null
 const p=pose||(first||old?.mode==='crash'?path33.point(24):prev)
 const preserve=old&&(old.mode==='ride'||old.mode==='fly')&&id==='fly'
 quiet33(r);mute32(r);r.rx31?.pause();r.caption31=null
 if(!load&&onboard33(r)&&!preserve)clearStation34(r)
 if(!preserve)leaveSim34(r)
 if(!load&&r.foot&&!onboard33(r))board28(r)
 stopFollow33(r);resetView34(r)
 if(r.d.craft!==9)equip28(r,9)
 r.ship.cockpit32(r.c,false);r.ship.root.visible=false
 r.people29.root.visible=false;r.eli.o.visible=r.eli.shadow.visible=false
 if(first&&!load)h.b.s=24
 const n=preserve?old:{
  pos:new V(p.x,p.y,p.z),yaw:p.yaw,bank:0,pitch:0,spin:new V(),v:new V(),
  hp:pose?.hp??100,port:pose?.port??100,starboard:pose?.starboard??100,
  yawRate:0,grace:0,age:0,shake:0,blink:0,cam:0,altHold:false,guided:false,
  speed:0,boost:1,grounded:false,brake:false
 }
 r.nj34=n;n.mode=id;n.age=0;n.guided=id==='chase';n.returning=false
 if(!n.visual)n.visual=look34(r)
 n.visual.hide()
 if(!load&&!preserve||id==='chase')n.v.set(-Math.sin(n.yaw)*21,0,-Math.cos(n.yaw)*21)
 r.city.stream(p.x,p.z)
 if(id==='fly'||id==='chase'){
  clearStation34(r);r.cover29=0
  turnDeck34(r,false)
  if(id==='chase'){
   if(!load)b.sorties++
   n.race=pursuit34(r)
  }else if(!load)call34(r,7)
 }else{
  n.v.set(0,0,0)
  if(!onboard33(r))embark33(r,false)
  turnDeck34(r,true);r.cover29=1
  if(id==='fight'||id==='drill'){
   escortDeck34(r)
  }
 }
 snapshot34(r);hud28(r);save();r.redraw=true
}
function begin34(r){
 const b=r.d.command34??=ledger34()
 if(b.phase)launch34(r,b.phase,true)
}
function walkDeck34(r,mode='ride'){
 const n=r.nj34
 n.mode=mode;n.visual.hide();n.race?.dispose();n.race=null;n.returning=false
 n.pitch=n.bank=n.yawRate=0;n.v.set(0,0,0);n.spin.set(0,0,0)
 resetView34(r)
 if(!onboard33(r))embark33(r,false)
 turnDeck34(r,true);r.cover29=1
 if(mode==='fight'){escortDeck34(r)}
 else call34(r,13)
 snapshot34(r);hud28(r);save()
}
function escortDeck34(r){
 // The copilot keeps the mail route while the pilot defends the bridge.
 // Far from the corridor, hold station rather than snapping across blocks.
 const n=r.nj34
 let best=6
 for(let s=0;s<path33.length;s++){
  const p=path33.point(s),gap=n.pos.distanceTo(p)
  if(gap<best&&Math.cos(n.yaw-p.yaw)>.93){best=gap;n.cruise=s}
 }
 n.fight=fight34(r);call34(r,5)
}
function boarded34(r){
 const n=r.nj34
 if(n?.mode==='chase')n.breach=true
}
function outcomeFight34(r,win){
 const n=r.nj34
 if(n?.fight)n.verdict=win?'won':'lost'
}
function endFight34(r){
 const n=r.nj34
 if(!n.verdict)return
 const win=n.verdict==='won',b=r.d.command34
 n.verdict=null;n.cruise=null;n.redo=n.mode;n.fight.dispose();n.fight=null
 resetView34(r)
 if(win){
  if(n.mode==='drill'){b.drills++;n.mode='ride';call34(r,15);tip('Boarding drill complete · B for helm')}
  else{n.mode='offer';b.clears++;call34(r,6)}
 }else{n.mode='lost';call34(r,11)}
 snapshot34(r);hud28(r);save()
}
function returnLine34(r,transfer=false){
 const b=r.d.command34,h=r.ferry33
 b.phase='';b.pose=null
 quiet33(r);leaveSim34(r);resetView34(r)
 h.ship.root.visible=true;h.ship.root.rotation.set(0,0,0,'YXZ')
 if(onboard33(r)){
  renderHull33(r,0)
  if(transfer)disembark33(r)
  else{hud28(r);save()}
 }else{
  r.ship.root.visible=true;r.people29.root.visible=true
  renderHull33(r,0)
  if(!transfer)embark33(r,false)
  else{escort33(r,true);quiet33(r)}
 }
}
function breakFlight34(r){
 const n=r.nj34
 n.mode='crash';n.clock=0;n.visual.hide();n.race?.dispose();n.race=null
 n.collision=r.c.position.clone();n.death=n.pos.clone()
 n.velocity=n.v.clone();n.retry=r.d.command34.phase
 r.d.command34.losses++
 r.ferry33.ship.root.visible=false;r.hidden=false;keys={};r.drag=null
 r.hit=1.1;fx34(r,'boom',1);call34(r,10);hud28(r);save()
}
function hurt34(r,n){
 const h=r.nj34
 if(!h||h.mode==='crash')return
 h.hp=Math.max(0,h.hp-n);h.shake=.31;r.hit=Math.min(.91,n*.025)
 if(h.hp<=0){h.downed=true;h.guided=false;h.hp=.01}
}
function restart34(r){
 const n=r.nj34
 if(n.mode==='lost')launch34(r,n.redo)
 else launch34(r,n.retry==='chase'?'chase':'fly')
}
function tickCommand34(r,dt){
 const n=r.nj34
 n.age+=dt
 if(onboard33(r)){
  if(n.fight&&n.cruise!=null){
   n.cruise=(n.cruise+dt*speed33)%path33.length
   const p=path33.point(n.cruise)
   n.pos.copy(p);n.yaw=p.yaw
  }
  turnDeck34(r,true);n.damage?.step(dt)
  tickSalon33(r,dt)
  if(!r.nj34||!onboard33(r))return
  if(n.fight){
   n.fight.step(dt);endFight34(r)
  }
 }else{
  if(n.mode==='crash'){
   n.clock+=dt;n.damage?.step(dt)
   wreckCamera34(r,dt)
  }else{
   steer34(r,dt)
   if(onboard33(r))return
   if(n.mode!=='crash'){
    turnDeck34(r,false);n.damage?.step(dt)
    camera34(r,dt)
    if(n.race)n.race.step(dt)
    if(n.breach&&!n.downed){n.breach=false;walkDeck34(r,'fight');return}
    n.visual.step(dt)
   }
  }
  r.power=n.mode==='crash'?0:Math.min(1,.2+n.v.length()/77)
  r.sound.step();r.tracks29.step(dt);r.street29.step(dt)
  r.city.update(n.mode==='crash'?n.damage.focus:n.pos,r.time,dt)
  tickCase33(r,dt)
 }
 if(n.mode==='fly'||n.mode==='crash'||n.mode==='chase')meters34(r)
 snapshot34(r)
 if(r.age>=2.45){save();r.age=0}
}
