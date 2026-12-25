function tokenView24(j){
 const r=port24,a=pages24.calls[j]
 if(r.token){r.sc.remove(r.token.root);r.token.dispose();r.drop.splice(r.drop.indexOf(r.token),1)}
 const o=r.token=token24(j);r.drop.push(o);r.sc.add(o.root);r.spin=0
 o.root.position.set(-1.15,.887,.30)
 r.items[0].root.visible=false;r.unfold=true;acts=[]
 const close=()=>{o.root.visible=false;r.items[0].root.visible=true;job24(j)}
 sheet24('token','Personal effects &nbsp; / &nbsp; '+workers24[j].crew[0],a[1],'<p>For '+receiver24(j)+' at '+portInfo24((target24(j)%12)>>1)[1]+'.</p><small>Drag to turn</small>',button24('toggle','Open / close',()=>{r.unfold=!r.unfold;r.sfx.hit('switch')},true)+button24('turn','Turn over',()=>{r.spin+=Math.PI}),close)
 dragItem24()
}
function dock24(k,story){
 const r=port24
 clear24(r);r.k=k;r.free=!story;r.z=0;r.shot='';r.token=null
 r.road=corridor24(r,k)
 r.paint=optics23(r);dockMenu24()
}
function dockMenu24(){
 const r=port24,w=r.road,k=r.k,H=portInfo24(k)
 w.paused=false;w.dist=0;w.vx=w.vy=w.x=w.y=0;w.throttle=0;w.passed=w.hits=0;w.flashAt=-99;w.auto=true;w.brake=0
 acts=[]
 const back=()=>r.free?leave24():house24(k)
 const guide=w.rail?'Match the speed signs. Hold W to accelerate and S to slow down.':'Pass between the cyan beacons. Steer with A and D.'+(w.air?' E climbs and Q descends.':'')+' W accelerates and S slows down.'
 let rows=button24('pilot','Take control',()=>drive24(false),true)+button24('assist','Ride with the pilot',()=>drive24(true))
 rows+=button24('orbit','Rotate view',()=>{w.angle+=Math.PI*.5})
 if(r.free)rows+='<div class="row24">'+nums24(6,0).map((_,i)=>button24('pick'+i,portInfo24(i)[2],()=>dock24(i,false),i===k)).join('')+'</div>'
 sheet24('dock',H[3]+' &nbsp; / &nbsp; '+two24(k),H[2],'<small>'+H[1]+' &nbsp; → &nbsp; '+portInfo24((k+1)%6)[1]+'</small><p>'+guide+'</p><p class="soft24">Six signals per run. Switch cameras with V or engage guidance with X.</p>',rows,back)
}
function drive24(auto){
 const r=port24,w=r.road;w.auto=auto;w.paused=false;w.angle=0;w.cam=0;acts=[]
 r.sfx.hit(w.water?'ferry':'switch')
 stage24('drive','<header><aside>'+lineIcon24(portInfo24(r.k)[2]+' &nbsp; / &nbsp; '+portInfo24(r.k)[3])+'<div id="speed24"></div></aside><span>'+button24('cam','Camera · V',()=>w.cam=(w.cam+1)%3)+button24('auto','Pilot · X',()=>w.auto=!w.auto)+button24('pause','Pause · P',()=>w.paused=!w.paused)+'</span></header><footer><div id="message24"></div><div class="trip24"><i></i></div><small>'+(w.rail?'W &nbsp; Power &nbsp; / &nbsp; S &nbsp; Brake':'A D &nbsp; Steer &nbsp; / &nbsp; W S &nbsp; Speed'+(w.air?' &nbsp; / &nbsp; E Q &nbsp; Up &amp; down':''))+' &nbsp; / &nbsp; Esc &nbsp; Disembark</small></footer>')
}
function driveMeters24(w){
 const r=port24
 const v=ui.querySelector('#speed24')
 if(!v||r.mode!=='drive')return
 const g=w.gates[w.passed]
 v.textContent=Math.round(w.throttle*3.6)+' km/h   ·   '+w.hits+' / 6   ·   '+(w.auto?'Guided':'Manual')
 ui.querySelector('.trip24 i').style.width=Math.min(w.dist/7.4,100)+'%'
 const dir=g?g.x-w.x:0,alt=g?g.y-w.y:0
 ui.querySelector('#message24').textContent=w.paused?'Paused  /  P to resume':w.brake?'Clear the retaining wall':w.time-w.flashAt<1.27?w.flash:!g?'Approach':(w.rail?(w.passed%2?'Brake to 75 km/h':'Hold 90 km/h or faster'):(dir>2?'Right  ›':dir< -2?'‹  Left':'On course')+(w.air?(alt>3?'   ↑ Climb':alt< -3?'   ↓ Descend':''):''))+'   ·   '+Math.round(-g.z-w.dist)+' m'
 if(w.dist>=740)arrived24()
}
function arrived24(){
 const r=port24,{k,d,road:w}=r;w.paused=true;acts=[]
 if(!r.free){d.runs[k]=Math.max(d.runs[k],w.hits);d.reached=Math.max(d.reached,Math.min(k+1,5));d.at=(k+1)%6;save()}
 const landing=()=>{
  if(r.free)return dockMenu24()
  house24(d.at)
  say24([[20,radio24[3+k*2+d.cases[k]]]],k===5?final24:brief24)
 }
 sheet24('receipt','Docked &nbsp; / &nbsp; '+portInfo24(k)[2],portInfo24((k+1)%6)[1],'<p>Recovered '+w.hits+' of 6 signals.</p>'+img24(12+(k+1)%6,'image24'),button24('land',r.free?'Back to motor pool':'Disembark',landing,true)+button24('retry','Repeat run',dockMenu24),landing)
}
function keys24(e){
 const r=port24,k=e.key.toLowerCase()
 if([' ','enter','arrowup','arrowdown'].includes(k))e.preventDefault?.()
 if(e.repeat)return
 if(r.mode==='drive'){
  const w=r.road
  if(k==='escape')dockMenu24()
  if(k==='x')w.auto=!w.auto
  if(k==='v')w.cam=(w.cam+1)%3
  if(k==='p'||k===' ')w.paused=!w.paused
  return
 }
 if(r.mode==='line'){
  if(k==='escape'){const f=r.done;halt24(r);f()}
  else if(['e','enter',' '].includes(k))r.next()
  return
 }
 if(k==='escape')return r.mode==='walk'?leave24():r.close()
 if(r.mode==='walk'){
  if(/^[1-5]$/.test(k))steer24(+k-1)
  if(k==='e')open24(r.near)
  if(k==='j')book24()
  if(k==='r')calls24()
  if(k==='h'){r.hidden=!r.hidden;walkHud24()}
 }else if(k==='j'&&r.mode==='book')back24()
}
function tick24(dt){
 const r=port24
 r.time+=dt
 if(r.mode==='line'){
  r.elapsed+=dt
  const m=ui.querySelector('.meter24');if(m)m.style.width=Math.min(1,r.elapsed/r.duration)*100+'%'
  if(r.elapsed>r.duration+.48&&(!r.voice||r.voice.paused||r.elapsed>r.duration+3))r.next()
 }
 if(port24!==r)return
 if(r.road)r.road.integrate(dt,r.mode==='drive')
 else updateHouse24(r,dt)
 r.sfx.step()
}
function frame24(dt){
 if(document.hidden)return
 tick24(dt)
 port24?.paint()
}
