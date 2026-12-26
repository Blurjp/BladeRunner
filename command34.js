function keyCommand34(r,k){
 if(r.rail||r.speech33||r.converse29||r.decide32)return false
 const n=r.nj34
 if(r.menu==='post33'&&['4','5','6'].includes(k)){
  if(onboard33(r)&&r.d.post33.time>0){tip('Finish the relay or leave the airlock first');return true}
  if(r.room?.upper)lower32(r)
  if(!n&&r.foot&&!onboard33(r)){routeTo33(r,+k);return true}
  launch34(r,['fly','chase','drill'][+k-4]);return true
 }
 if(r.menu==='fleet'&&k==='j'){launch34(r,'fly');return true}
 if(!n){
  if(!r.menu&&onboard33(r)&&k==='b'){
   if(r.d.post33.time>0)tip('Finish the relay first')
   else launch34(r,'fly')
   return true
  }
  return false
 }
 if(r.menu){
  if(r.menu==='command34'){
   if(k==='escape')toggle28(r)
   else if(k==='o')toggle28(r,'post33')
   else if(k==='t')returnLine34(r,true)
   else if(k==='s')leave28()
   else if(k==='r')launch34(r,n.mode==='fight'?'fight':n.mode==='drill'?'drill':n.mode==='chase'?'chase':'fly')
   else if(k==='m'){s.mute15=!s.mute15;if(s.mute15)quiet33(r);save();hud28(r)}
   return true
  }
  if((r.menu==='post33'&&['1','2','3'].includes(k))||(r.menu==='docket32'&&+k>=1&&+k<=9)){
   const menu=r.menu;returnLine34(r,true);r.menu=menu
  }
  return false
 }
 if(n.mode==='ride'){
  if(k==='f'||k==='k'||k==='p'&&r.focus===2&&r.d.post33.power){
   const focus=r.focus;returnLine34(r,false);r.focus=focus
   return false
  }
  if(k==='b'){
   if(r.d.post33.time>0)tip('Finish the relay first')
   else launch34(r,'fly')
   return true
  }
  return false
 }
 if(k==='escape'){toggle28(r,'command34');return true}
 if(n.fight){n.fight.key(k);return true}
 if(n.mode==='offer'){
  if(k==='1'||k==='2'){
   const b=r.d.command34;b.choice=+k-1;n.mode='report'
   call34(r,b.choice?14:12);snapshot34(r);hud28(r);save()
  }
  return true
 }
 if(n.mode==='report'){
  if(k==='e'||k==='enter'){n.mode='ride';snapshot34(r);hud28(r);save()}
  return true
 }
 if(k==='t'){returnLine34(r,true);return true}
 if(n.mode==='crash'||n.mode==='lost'){
  if(k==='r'||k==='enter')restart34(r)
  if(k==='o')toggle28(r,'post33')
  return true
 }
 if(k==='o'){toggle28(r,'post33');return true}
 if(k==='v'||k==='c'){
  n.cam=k==='c'?0:(n.cam+1)%3;r.orbit=r.tilt=0;r.zoom=1;hud28(r)
 }else if(k==='h'){r.hidden=!r.hidden;hud28(r)}
 else if(k==='n'){r.city.climate(r.d.light=(r.d.light+1)%3);hud28(r);save()}
 else if(n.race){
  if(n.downed)return true
  if(k==='g'){n.guided=!n.guided;hud28(r)}
  else n.race.key(k)
 }else if(k==='l'){n.landing=!n.landing;n.returning=false;hud28(r)}
 else if(k==='b'){n.returning=!n.returning;n.landing=false;hud28(r)}
 else if(k==='j')launch34(r,'chase')
 return true
}
function guide34(r,g){
 const n=r.nj34
 ui.innerHTML='<div class="sky28 menu28"><header><label>Flight 07 &nbsp; / &nbsp; Nightjar</label>'+g('Esc','Back')+'</header><section><h2>Flight log</h2><p>'+
  (n.fight?'Hold the bridge. Aim with drag or Q. Hold Space to fire, R to reload, E for a shield pulse.':
   'W / S thrust and reverse · A / D turn · Q / E descend and climb · X / Z strafe · Space brake · Shift boost · V camera · Drag to look.')+
  '</p><p>'+(n.mode==='fly'?'Press L for a vertical landing on clear ground. Use E for lift. Press B to hover and walk the cabin.':
  'Save & exit preserves your investigations. A chase or boarding action resumes from the start of that encounter.')+
  '</p><nav>'+g('Esc','Resume','gold28')+g('o','Flight list')+g('t','Return to Petrel')+g('m',s.mute15?'Enable sound':'Mute sound')+btn('Export save',()=>{save();download()})+g('s','Save & exit')+'</nav></section></div>'
}
function hudCommand34(r,g){
 const n=r.nj34,b=r.d.command34,m=n.mode
 if(n.fight){n.fight.hud(g);sub33(r);return}
 if(r.hidden){ui.innerHTML='';return}
 const chase=m==='chase',crash=m==='crash',fail=m==='lost',report=m==='report'
 const sub='<div class="voice32 sub33" hidden></div>'
 const log=g('Esc','Log')
 if(m==='offer'||report||fail){
  const name=fail?'Bridge lost':report?dead34.results[b.choice][0]:'A familiar voice'
  const line=fail?'The passengers have been moved below. Take the aft corridor again.':report?dead34.results[b.choice][1]:dead34.radio[6][1]
  const opt=fail?g('r','Retry boarding','gold28')+g('t','Return to Petrel'):report?g('e','Walk the cabin','gold28'):g('1',dead34.options[0])+g('2',dead34.options[1])
  ui.innerHTML='<div class="sky28 interview29"><header><div><label>Dead Letter &nbsp; / &nbsp; Nightjar</label><h2>'+name+'</h2></div>'+log+'</header><footer><div class="hint29">'+(fail?'Aft breach':'Lena Ortiz')+'</div><p>'+line+'</p><nav>'+opt+'</nav></footer></div>'
  return
 }
 const top=crash?'Emergency recorder':chase?'Dead Letter':'Nightjar'
 const tools=crash?g('r','Retry','gold28')+g('t','Rescue to Petrel'):chase?
  g('f','Pulse','gold28')+g('r','Decoys')+g('g',n.guided?'Take control':'Guidance'):
  g('b',n.returning?'Keep flying':'Walk cabin','gold28')+g('l',n.landing?'Abort landing':'Land')+g('j','Dead Letter')+g('t','Petrel')
 const controls=crash?'':chase?'G guidance   ·   Steering takes control   ·   F when locked   ·   R on missile warning':
  'W / S thrust   ·   A / D yaw   ·   E / Q rise and fall   ·   Z / X strafe   ·   Shift boost   ·   Space brake   ·   Drag to look'
 ui.innerHTML='<div class="sky28 helm34 '+(crash?'blackbox34':n.cam===2?'cockpit34':'')+'"><header><div><label>South Port &nbsp; / &nbsp; Flight 07</label><h2>'+top+'</h2></div><nav>'+
  (crash?'':g('v',['Chase','Wing','Cockpit'][n.cam])+g('n',weather28(r.d.light).name))+g('o','Flights')+log+'</nav></header>'+
  (chase?'<div id="scope34"></div>':'')+sub+
  '<footer><div class="task34"><strong></strong><span></span></div><div class="gauges34"></div><nav>'+tools+'</nav><div class="guide28">'+controls+'</div></footer></div>'
 meters34(r);sub33(r)
}
function meters34(r){
 const n=r.nj34,base=ui.querySelector('.helm34')
 if(!base)return
 let goal='',detail='',fields=''
 const put=(q,t)=>{const e=base.querySelector(q);if(e&&e.textContent!==t)e.textContent=t}
 if(n.mode==='crash'){
  const last=n.last,o=n.damage.stats
  goal='Impact   /   '+last.part+'   ·   '+Math.round(last.speed*3.6)+' km/h'
  detail=(last.energy/1e6).toFixed(2)+' MJ   ·   '+o.parts+' hull sections   ·   '+o.contacts+' contacts'
  fields='Recorder     +'+n.clock.toFixed(1)+' s'
 }else{
  if(n.race){
   const t=n.race.read()
   goal=t.objective;detail=t.detail
  }else{
   goal=n.grounded?'On ground   /   E to lift':n.downed?'Lift failure':n.returning?'Slowing to a hover':n.landing?'Vertical landing':n.burn?'Overdrive':'Manual flight'
   detail=n.blink>0&&n.last?'Impact   /   '+n.last.part+'   ·   '+(n.last.energy/1000).toFixed(0)+' kJ':n.hp<99?'Port '+Math.round(n.port)+'%   /   Starboard '+Math.round(n.starboard)+'%':''
  }
  fields=(n.guided?'AUTO    ':'')+Math.round(n.v.length()*3.6)+' km/h    /    '+Math.max(0,Math.round(n.pos.y-4.42))+' m    /    Hull '+Math.ceil(n.hp)+'%    /    Boost '+Math.round(n.boost*100)+'%'
 }
 put('.task34 strong',goal);put('.task34 span',detail);put('.gauges34',fields)
}
