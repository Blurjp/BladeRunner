function routeTo33(r,k){
 const f=r.ferry33,b=f.b
 if(onboard33(r)&&k===1||r.room?.post33===2&&k===3){toggle28(r);return}
 if(onboard33(r))disembark33(r)
 else if(r.room?.upper)lower32(r)
 stopFollow33(r);quiet33(r);mute32(r)
 r.menu='';r.nav=r.path=r.way32=r.tour32=null;keys={};r.auto31=false;r.hidden=false;r.focus=-1
 f.walk={k,phase:0};connect33(r)
}
function connect33(r){
 const f=r.ferry33,j=f.walk
 if(!j||r.menu||r.path||r.rail)return
 if(r.room&&j.phase===0){j.phase=1;go28(r,-1);return}
 if(!r.room&&r.foot&&j.phase<2){j.phase=2;go28(r,-3);return}
 f.walk=null
 if(r.foot){tip('Movement interrupted · O for route');hud28(r);return}
 if(j.k===3){
  const p=parcel28(...term33)
  auto28(r,p);return
 }
 escort33(r,j.k===1)
}
function goal33(r){
 const b=r.d.post33
 if(b.choice>=0)return b.delivered?'Letter filed   /   '+post33.results[b.choice][0]:'Return aboard Nightjar for a reply'
 if(!b.power){
  if(!b.ride)return 'Board Nightjar to trace the envelope'
  if(b.time>0)return 'Restore mail, lounge and bridge power in order'
  if((b.found&7)!==7)return 'Inspect the capsule, recorder and speaking tube'
  if(b.answers[2]<0)return 'Talk to Rosa Lane and choose a question'
  return 'Start the relay at the speaking tube'
 }
 if(b.ride||r.room?.post33!==2)return 'Open routes and choose West Pier'
 if(!unlocked33(b))return 'Check the mail slot and both cups'
 if(!(b.found&32))return 'Go through the bookcase to the press'
 if(b.answers[4]<0||b.answers[5]<0)return 'Question Conrad Shaw and Amina Hart'
 return 'Return to the press to decide what to send'
}
function specialKey33(r,k){
 const f=r.ferry33
 if(!f||r.rail||r.converse29||r.decide32)return false
 const b=f.b
 if(r.speech33){answer33(r,k);return true}
 if(r.menu==='post33'){
  if(['escape','o'].includes(k))toggle28(r)
  else if(k==='k'){r.approach32=false;toggle28(r,'docket32')}
  else if(['1','2','3'].includes(k))routeTo33(r,+k)
  return true
 }
 if(r.menu==='docket32'&&k==='o'){toggle28(r,'post33');return true}
 if(r.menu)return false
 if(f.align){
  if(k==='escape'){f.align=null;f.hold=true;f.door=0;hud28(r)}
  return true
 }
 if(k==='k'&&r.room?.post33){
  quiet33(r);r.hidden=false;r.approach32=false;toggle28(r,'docket32');return true
 }
 if(k==='o'){
  r.hidden=false;toggle28(r,'post33');return true
 }
 if(f.walk&&['w','a','s','d','x','z','f','g','k','y','escape'].includes(k))f.walk=null
 if(b.tracked&&!r.foot){
  if(k==='f'){latch33(r);return true}
  if(k==='g'){escort33(r,true);return true}
  if(k==='escape'){stopFollow33(r);quiet33(r);r.vel=0;hud28(r);return true}
  if(['u','y','l','k','m','b'].includes(k)){stopFollow33(r);quiet33(r)}
 }
 if(!r.room?.post33)return false
 const cabin=!!b.ride,gate=!cabin&&!unlocked33(b)
 if(k==='f'&&cabin){
  if(Math.hypot(b.ride.x-r.room.spawn[0],b.ride.z-r.room.spawn[1])<.68)disembark33(r)
  else go28(r,-9)
  return true
 }
 if(k==='r'&&r.focus>=0){play33(r,post33.voices[(cabin?0:3)+r.focus]);return true}
 if(k==='p'){
  if(receive33(r))return true
  if(b.time>0){go28(r,b.leg);return true}
  if(gate){tip('Find the switch behind the cups');return true}
  if(r.focus!==2){go28(r,2);return true}
  if(cabin){
   if(b.power)routeTo33(r,3)
   else startRelay33(r)
  }else if(b.choice<0){
   if(!ready33(b)){tip(goal33(r));return true}
   r.speech33={i:6,actor:63,text:post33.air[5][1],phase:0};keys={};r.drag=null
   play33(r,post33.air[5]);hud28(r)
  }else play33(r,post33.results[b.choice].slice(2))
  return true
 }
 if(k==='e'){
  if(r.focus>=0){quiet33(r);r.focus=-1;hud28(r);return true}
  if(r.near>=0&&!(gate&&r.near===2)){check28(r,r.near);return true}
  const q=b.ride||r.d.room
  let nearest=r.room.spots.map((pt,j)=>[j,Math.hypot(q.x-pt.x,q.z-pt.z)]).slice(0,gate?2:3).sort((a,b)=>a[1]-b[1])
  go28(r,b.time>0?b.leg:nearest[0][0]);return true
 }
 if(k==='t'){
  const q=b.ride||r.d.room
  k=String(4+r.room.staff.slice(0,gate?2:3).map(({x,z},i)=>[i,Math.hypot(q.x-x,q.z-z)]).sort((a,b)=>a[1]-b[1])[0][0])
 }
 if(['1','2','3','4','5','6'].includes(k)){
  const j=(+k-1)%3
  if(gate&&j===2){tip('The bookcase is locked · examine the slot and the cups');return true}
  if(b.time>0&&+k>3){tip('Finish the relay first');return true}
  go28(r,+k<=3?j:-6-j);return true
 }
 if(['u','j','k','y','i','m','b','g','l'].includes(k))return true
 return false
}
function menu33(r,g){
 const b=r.d.post33,c=r.d.clues32,story=c.liner?post33.inherit[c.vote*3+c.file]:post33.brief
 const count=b.answers.filter(a=>a>=0).length
 const route=(k,key,name,desc,action)=>'<article><span>'+key+'</span><h3>'+name+'</h3><p>'+desc+'</p>'+g(k,action,k==='1'&&!b.power||k==='3'&&b.power?'gold28':'')+'</article>'
 ui.innerHTML='<div class="sky28 menu28 docket33"><header><label>West Pier   /   Night post</label><nav>'+g('k','Cases')+g('Esc','Back')+'</nav></header><section>'+
 '<label>Case 03 &nbsp; / &nbsp; '+bitCount28(b.found)+' of 6 objects &nbsp; · &nbsp; '+count+' of 6 interviews</label><h2>'+post33.title+'</h2><p>'+story+'</p>'+
 '<div class="status33">'+goal33(r)+'</div><main>'+
 route('1','01   /   Assisted','Join Nightjar','Join the mail ferry in a Petrel 29. Press F to dock. Steering gives you manual control.',b.ride?'Stay on board':'Match speed')+
 route('2','02   /   Pilot','Track the signal','Fly your own approach. Use the Petrel to dock on the right. G moves you into formation.','Mark the ferry')+
 route('3','03   /   Address','West Pier','Walk through a row of old mailboxes into a flat that never made the city plans.',r.room?.post33===2?'Stay here':'Fly to Unit Seven')+
 '</main><div class="note33">'+(b.power?trail33(b)+'<br>':'')+(b.choice>=0?post33.results[b.choice][1]:'You can visit either location first. The ferry keeps moving while you are on board.')+'</div></section></div>'
}
function top33(r,g){
 const bar=ui.querySelector('.sky28 footer nav')
 if(!bar||r.menu||r.speech33||r.hidden||r.converse29)return
 const f=r.ferry33
 if(!r.foot&&f?.b.tracked){
  bar.innerHTML=g('f',f.align?'Docking…':'Dock','gold28')+g('g','Match speed')+g('o','Routes')+g('Esc','Leave formation')
  const box=ui.querySelector('.sky28')
  box.querySelector('header h2').textContent='Nightjar'
  box.insertAdjacentHTML('beforeend','<div class="beacon33"></div><div class="pipper33" hidden></div><div class="voice32 sub33" hidden></div>')
  box.querySelector('.guide28').textContent='Steer to fly manually   ·   V change camera   ·   Drag to look   ·   Esc cancel'
  sub33(r);trackHud33(r)
 }else bar.insertAdjacentHTML('afterbegin',g('o','Nightjar','gold28'))
}
function hud33(r,g){
 if(r.hidden){ui.innerHTML='';return}
 const b=r.d.post33,cabin=!!b.ride,base=cabin?0:3,a=r.speech33,j=r.focus,lock=!cabin&&!unlocked33(b)
 const title=cabin?'Nightjar':'Unit Seven',tag=cabin?'Flight 07   /   West Pier':'West Pier   /   Postal house'
 if(a){
  const text=a.i===6?'Return Address':residents18[post33.staff[a.i]].name
  const options=a.phase?[]:a.i===6?post33.options.slice(0,whole33(b)?3:2):post33.talk[a.i][1]
  const hint=a.i===6?(a.phase?post33.results[b.choice][0]:whole33(b)?'All witnesses heard':'A third option needs all six interviews'):residents18[post33.staff[a.i]].role
  ui.innerHTML='<div class="sky28 interview29"><header><div><label>'+tag+'</label><h2>'+text+'</h2></div><nav>'+g('r','Replay')+g('Esc','Back')+'</nav></header><footer><div class="hint29">'+hint+'</div><p>“'+a.text+'”</p><nav>'+
   (options.map((t,i)=>g(String(i+1),t,'answer29')).join('')||g('e','Continue','gold28'))+'</nav></footer></div>'
  return
 }
 let aside='',tools=''
 if(j>=0){
  const t=r.room.spots[j]
  let actions=g('r','Replay')+g('e','Close')
  if(j===0&&!cabin&&b.forward===63)actions=g('p',b.sent?'Replay reply':'Deliver all six','gold28')+actions
  if(j===2)actions=g('p',cabin?b.power?'Fly to Unit Seven':'Start relay':b.choice<0?'Decide':'Listen again','gold28')+actions
  aside='<aside><label>'+t.room+'</label><h3>'+t.name+'</h3><p>'+t.text+'</p><nav>'+actions+'</nav></aside>'
 }
 for(let k=0;k<3;k++){
  if(lock&&k===2)continue
  tools+=g(String(k+1),r.room.spots[k].name+(b.found>>(base+k)&1?' ✓':''),b.time&&k===b.leg?'gold28':'')
 }
 if(!b.time){
  for(let k=0;k<3;k++)if(!lock||k!==2)tools+=g(String(k+4),title33(r,k)+(b.answers[base+k]!==-1?' ✓':''))
 }else tools+=g('p','Next relay')
 tools+=g('f',cabin?'Airlock':'Street')
 const metal=b.time?'<div class="dial33"></div>':''
 ui.innerHTML='<div class="sky28 inside32 delivery33 '+(j>=0?'inspect32':'')+'"><header><div><label>'+tag+'</label><h2>'+title+'</h2></div><nav>'+g('o','Routes','key32')+g('k','Cases')+g('v','View')+g('esc','Menu')+'</nav></header>'+aside+
 '<div class="voice32 sub33" hidden></div>'+metal+'<footer><div class="meter32">'+(r.path?'Walking    /    Esc to cancel':!cabin&&j===0&&b.power?trail33(b):goal33(r))+'</div><nav>'+tools+'</nav><div class="guide28">WASD move &nbsp; · &nbsp; Drag to turn &nbsp; · &nbsp; E inspect &nbsp; · &nbsp; T nearest witness &nbsp; · &nbsp; V view</div></footer></div>'
 sub33(r)
}
