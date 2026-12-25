function frameAir19(dt){
 const r=sky19
 if(r.mode==='dock')return tickDock19(dt)
 if(r.mode==='map'||r.mode==='decision')return
 let n=Math.max(1,Math.ceil(dt*60))
 if(dt>0)for(let i=0;i<n;i++){
  stepAir19(r,dt/n)
  if(r.mode==='dock'||r.mode==='decision')return
 }
 engineGain19(r);renderAir19(r,dt);skyHud19()
}
function keyAir19(e){
 const r=sky19
 if(!r)return false
 const k=e.key.toLowerCase()
 if(r.mode==='dock')return keyDock19(e)
 if(e.repeat)return true
 if(r.mode==='map'){
  if(k==='escape'||k==='m')resumeAir19()
  else if(k==='enter')ui.querySelector('.locate19')?.click()
  return true
 }
 if(r.mode==='decision'){
  if(k==='1'||k==='2')skyChoose19(+k-1)
  return true
 }
 if(r.mode==='landing')return true
 if(['w','a','s','d','f','r',' ','q','control','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
  e.preventDefault?.()
  takeControls19(r)
 }else if(k==='e')startDescent19()
 else if(k==='c'){const v=r.shot;takeControls19(r);r.view=(v+1)%4;r.orbit=r.pan=0}
 else if(k==='x'){if(r.intro)endOpening19();else r.auto=!r.auto}
 else if(k==='b')recover19()
 else if(k==='h')r.quietUI=!r.quietUI
 else if(k==='escape'||k==='m')mapAir19()
 else if(k==='n'){takeControls19(r);setSkyNav19(...nearPort19(r));r.auto=true}
 if(sky19===r&&r.mode==='flight')skyHud19()
 return true
}
const metres19=n=>!Number.isFinite(n)?'Beyond range':n>1e11?(n/1000).toExponential(2)+' km':n<1000?Math.round(n)+' m':(n/1000).toLocaleString('en-US',{maximumFractionDigits:1})+' km'
const airView19=['Chase','Wing','Cockpit','Cabin']
function skyHud19(){
 const r=sky19
 if(!r||r.mode==='dock'||r.mode==='decision'||r.mode==='map')return
 const h=airHistory19(),sequence=[r.intro,r.quietUI,r.mode,r.shot,!!r.auto,h.route,h.nav.join(),r.region].join()
 const landing=r.mode==='landing'
 if(r.lastHUD!==sequence||!ui.firstElementChild?.classList.contains('fly19')){
  acts=[];r.lastHUD=sequence
  const controls=btn('Atlas  M',()=>mapAir19(),'airAtlas19')
  ui.innerHTML='<div class="fly19 '+(r.intro?'intro19 ':'')+(r.quietUI?'noHUD19 ':'')+(r.shot===2?'helm19 ':'')+'">'+
   '<div class="bars19"></div><div class="strut19"></div>'+
   (landing?'<div class="radio19">LANDING &nbsp; / &nbsp; '+dockData19(...r.leg).name+'</div>':r.intro?
    '<header><div><small>SOUTH PORT &nbsp; / &nbsp; TRANSIT 29</small><strong>Night Flight</strong></div><aside>'+btn('Take control',()=>{takeControls19(r);skyHud19();skyRadio19(11)},'take19')+controls+'</aside></header>':
    '<header><div><small>CG–29 &nbsp; / &nbsp; '+(r.region||'SOUTH PORT').toUpperCase()+'</small><strong>'+routeName19()+'</strong><span id="distance19"></span></div><aside>'+btn(r.auto?'Manual  X':'Autopilot  X',()=>{r.auto=!r.auto;skyHud19()},'auto19')+controls+btn('Land  E',startDescent19,'land19')+'</aside></header>'+
    '<div class="point19" id="pointer19"></div><footer><div id="dial19"></div><div id="hold19"></div><div class="keys19"><b>W S</b> Speed &nbsp; <b>A D</b> Turn &nbsp; <b>R F</b> Altitude &nbsp; <b>Shift</b> Boost &nbsp; <b>Space</b> Brake<br><b>N</b> Nearest &nbsp; <b>C</b> '+airView19[r.shot]+' &nbsp; <b>Drag</b> Orbit &nbsp; <b>H</b> Hide &nbsp; <b>Esc</b> Pause</div></footer>')+
   '<div class="lineAir19"></div></div>'
  const el=ui.firstElementChild
  el.onpointerdown=e=>{if(r.intro||landing||e.target.closest('button'))return;el.setPointerCapture(e.pointerId);r.drag=[e.clientX,e.clientY,r.orbit,r.pan]}
  el.onpointermove=e=>{if(r.drag&&el.hasPointerCapture(e.pointerId)){
   r.orbit=r.drag[2]+.008*(r.drag[0]-e.clientX);r.pan=clamp(r.drag[3]+.022*(e.clientY-r.drag[1]),-5,12)
  }}
  el.ondblclick=e=>{if(!e.target.closest('button'))r.orbit=r.pan=0}
  r.drawn=null
 }
 if(r.quietUI)return
 const line=ui.querySelector('.lineAir19')
 const caption=r.clock<r.captionEnd&&!landing?r.transcript:''
 if(r.drawn!==caption){r.drawn=caption;line.innerHTML=caption?'<small>'+r.speaker+'</small><span>'+caption+'</span>':''}
 if(r.intro||landing)return
 const [ix,iz]=h.nav,dist=separation19(r,ix,iz),[a,b]=nearPort19(r),near=separation19(r,a,b)
 const local=dockData19(a,b),ok=near<=45&&r.y<=190&&Math.abs(r.speed)<=23
 const bearing=turn17(Math.atan2(localGrid19(r,ix,0)-r.x,r.z-localGrid19(r,iz,1))-r.heading)
 const ptr=$('pointer19'),pt=new V(localGrid19(r,ix,0)-r.x,portY19+5-r.y,localGrid19(r,iz,1)-r.z).project(r.c)
 ptr.hidden=dist<22||r.shot===3
 ptr.style.left=(50+clamp(pt.z>1?(bearing>0?49:-49):pt.x*50,-43,43))+'%'
 ptr.style.top=(50+clamp(pt.z>1?0:-pt.y*50,-26,26))+'%'
 if(!r.lastWrite||r.clock-r.lastWrite>.08||ok!==r.able){
  r.able=ok;r.lastWrite=r.clock
  $('distance19').textContent=metres19(dist)+'  ·  '+(r.auto?'AUTO':dist<20?'ON STATION':Math.abs(bearing)<.06?'STRAIGHT':(bearing>0?'RIGHT ':'LEFT ')+Math.round(Math.abs(bearing)*57.296)+'°')+'  ·  '+skyKey19(ix,iz)
  $('dial19').innerHTML='<b>'+Math.round(r.speed*3.6)+'</b> km/h &nbsp; <b>'+Math.round(r.y)+'</b> m<br>'+Math.round(r.hp*100)+'% HULL &nbsp; / &nbsp; '+Math.round((r.heading*57.296+360)%360)+'°'
  $('hold19').textContent=ok?'E  ·  Land at '+local.name:local.name+'   /   '+metres19(near)
  ui.querySelector('.land19')?.classList.toggle('go19',ok)
 }
}
function resumeAir19(){
 const r=sky19
 r.mode='flight';keys={};r.lastHUD=-1;r.quietUI=false;skyHud19()
 if(!s.mute15&&r.call&&!r.call.ended&&r.clock<r.captionEnd)r.call.play().catch(()=>{})
}
function jumpAir19(a,b,fly=false){
 const r=sky19
 if(![a,b].every(isSkyIndex19))return
 takeControls19(r);setSkyNav19(a,b)
 if(fly)r.auto=true
 else {resetGrid19(r,a,b);Object.assign(r,{y:115,heading:0,lean:0,lift:0,pitch:0,turnVel:0,speed:0,view:0,orbit:0,pan:0,zone:-1,call:null,captionEnd:0})}
 resumeAir19();skyCheckpoint19()
}
function mapAir19(v=null){
 const r=sky19,h=airHistory19(),[x,z]=nearPort19(r)
 if(r.mode!=='map'){r.mode='map';r.call?.pause();engineGain19(r);keys={}}
 const [a,b]=v||[x,z],port=dockData19(a,b),guided=skyContract19()
 const echo=echoNow19()
 const current=(i,j)=>a===i&&b===j
 const pinned=h.pins.some(p=>current(...p))
 acts=[]
 let cells=''
 const focus=(i,j)=>()=>mapAir19([coord19(i),coord19(j)])
 for(let row19=-2;row19<=2;row19++)for(let col19=-3;col19<=3;col19++){
  const i=addGrid19(a,col19),j=addGrid19(b,row19)
  if(![i,j].every(isSkyIndex19)){cells+='<div></div>';continue}
  const row=dockData19(i,j),ink='#'+row.accent.toString(16).padStart(6,'0')
  const sig=i===x&&z===j?'◆ ':i===h.nav[0]&&j===h.nav[1]?'◎ ':h.pins.some(p=>p[0]===i&&p[1]===j)?'★ ':h.log.some(p=>p[0]===i&&p[1]===j)?'• ':''
  cells+=btn('<i style="color:'+ink+'">'+sig+row.kind+'</i><b>'+row.name+'</b><small>'+skyKey19(i,j)+'</small>',focus(i,j),current(i,j)?'chosen19':'')
 }
 const list=points=>points.map(([i,j])=>btn(dockData19(i,j).name+'  ·  '+skyKey19(i,j),focus(i,j))).join('')
 function find(){
  const pair=['east19','south19'].map(k=>$(k).value.trim())
  if(!pair.every(n=>/^-?\d+$/.test(n)))return tip('Enter signed whole numbers for east and south.')
  mapAir19(pair.map(coord19))
 }
 ui.innerHTML='<section class="atlas19"><article><header><div><small>CG–29 &nbsp; / &nbsp; '+metres19(h.travel)+' LOGGED &nbsp; / &nbsp; '+h.landings+' LANDINGS</small><h2>Air atlas</h2></div><div>'+btn('Resume  M',resumeAir19,'go19')+btn('Save & exit',skyExit19,'airBack19')+'</div></header>'+
  '<main><div><nav>'+btn('◆ Here',focus(x,z))+btn('◎ Target',focus(...h.nav))+(h.route<4?btn('Return fare',focus(...itinerary19[h.route])):echo?btn('Counterfoil',focus(...echo)) :'')+(guided?btn('Delivery',focus(guided.ix,guided.iz)):'')+
  btn('←',focus(addGrid19(a,-7),b))+btn('↑',focus(a,addGrid19(b,-5)))+btn('↓',focus(a,addGrid19(b,5)))+btn('→',focus(addGrid19(a,7),b))+'</nav>'+
  '<div class="tiles19">'+cells+'</div>'+
  '<nav>Grid <input aria-label="East" id="east19" value="'+a+'"><input aria-label="South" id="south19" value="'+b+'">'+btn('Locate',find,'locate19')+btn('Surprise me',()=>mapAir19([addGrid19(a,Math.round(Math.random()*130-65)),addGrid19(b,Math.round(Math.random()*130-65))]))+'</nav>'+
  '<p>Choose a pier to center the chart. Each square spans 420 m. Fly the route or jump into a hover, then press E to land. The map remembers 20 stars and 64 recent stops.</p></div>'+
  '<aside><small>'+port.kind+' &nbsp; / &nbsp; '+skyKey19(a,b)+'</small><h3>'+port.name+'</h3><p>'+metres19(separation19(r,a,b))+' from the Petrel</p><nav>'+btn('Fly here',()=>jumpAir19(a,b,true),'go19 flyTo19')+btn('Jump here',()=>jumpAir19(a,b),'jump19')+
  btn(pinned?'★ Unpin':'☆ Pin',()=>{h.pins=pinned?h.pins.filter(p=>!current(...p)):[[a,b],...h.pins].slice(0,20);save();mapAir19([a,b])},'pin19')+'</nav>'+
  '<h4>Return fare</h4><p>'+(h.route<4?itinerary19[h.route][2]+'  ·  '+skyKey19(...itinerary19[h.route])+(h.route===3?'. Land at the pier.':'. Pass within 83 m below 350 m.'):'Fare logged. '+(h.ruling===0?'The names went to Inez.':'The families received the warning.'))+'</p>'+
  (echo?'<p>The Counterfoil · '+echo[3]+' at '+dockData19(...echo).name+' · '+skyKey19(...echo)+'</p>':'')+
  (guided?'<p>On board · '+guided.label+' → '+skyKey19(guided.ix,guided.iz)+'</p>':'')+
  '<details open><summary>Starred & visited</summary><div class="recent19">'+(list(h.pins)+list(h.log)||'<p>No stops yet</p>')+'</div></details>'+
  '<p>W S speed · A D turn · R F climb and descend · Shift boost · Space brake · X autopilot · N nearest pier · E land · C camera · H hide controls · B recover · M atlas</p>'+
  '<nav>'+btn(s.mute15?'Unmute':'Mute',()=>{s.mute15=!s.mute15;save();if(!s.mute15)startEngines19(r);mapAir19([a,b])})+btn(r.fx?'FX on':'FX off',()=>{r.fx=!r.fx;mapAir19([a,b])})+
  (h.opened&&!r.intro?btn('Replay opening',()=>{skyExit19();startSky19(true)}):'')+'</nav></aside></main></article></section>'
}
function airDecision19(){
 const r=sky19
 acts=[];engineGain19(r)
 ui.innerHTML='<section class="ruling19"><article><small>RETURN FARE &nbsp; / &nbsp; '+r.speaker.toUpperCase()+'</small><h2>One channel left</h2><p>“'+r.transcript+'”</p>'+
  btn('<b>1 &nbsp; Send the manifest</b><span>Give Inez a permanent record of everyone on board.</span>',()=>skyChoose19(0),'send19')+
  btn('<b>2 &nbsp; Warn the tenants</b><span>Keep the channel open long enough to evacuate the tower.</span>',()=>skyChoose19(1),'warn19')+'</article></section>'
}
