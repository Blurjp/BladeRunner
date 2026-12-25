function labels27(q){
 return q.stop?[...streetCase27(q.i).cast.map(id=>residents26(id)[0]),'Tide gauge','Call box',portInfo24(port24.k)[2],'File report']:['','','','',portInfo24(port24.k)[2]]
}
function mission27(q){
 if(!q.stop)return 'Explore the city. Press L to walk back to the vehicle.'
 const i=q.i,a=state27(),n=a.decisions.length
 if(i<n)return n===6?'Six reports filed. Open the morning report.':'Report filed. Walk back to your vehicle for the next call.'
 if(i>n)return 'The open call is at '+districts27[n]+'. Return from the route log.'
 if((a.heard>>(i*2)&3)!==3)return 'Talk to both people at the night shelter.'
 if(!bit26(a.clues,i*2))return 'Read the brass tide gauge on the left.'
 if(!bit26(a.clues,i*2+1))return 'Find the return signal on the call box.'
 return 'Compare the accounts and file your report.'
}
function indicate27(q){
 const box=ui.querySelector('#near27')
 if(!box)return
 const target=q.goal>=0?goal27(q,q.goal):q.stop||{x:q.park.x,z:q.park.z}
 const tx=Array.isArray(target)?target[0]:target.x,tz=Array.isArray(target)?target[1]:target.z
 const distance=Math.round(Math.hypot(tx-q.x,tz-q.z))
 const theta=turn17(Math.atan2(tx-q.x,q.z-tz)-q.yaw)
 const arrow=ui.querySelector('#direction27')
 arrow.style.transform='rotate('+theta+'rad)'
 ui.querySelector('#range27').textContent=(q.goal>=0?(q.goal===7?districts27[state27().decisions.length]:q.goal===5?'Shelter':q.labels[q.goal]):q.stop?districts27[q.i]:q.labels[4])+'  /  '+distance+' m'
 box.textContent=q.until>port24.time?q.notice:q.goal>=0?'Walking   ·   WASD to take over':q.near>=0?'E   /   '+q.labels[q.near]:''
}
function streetHud27(){
 const r=port24,q=r.foot27
 halt24(r);acts=[];q.focus=-1;q.goal=-1;q.path=[];q.radio=false
 q.labels=labels27(q)
 const a=r.dispatch27?state27():null,i=q.i
 const check=q.stop?[bit26(a.heard,i*2),bit26(a.heard,i*2+1),bit26(a.clues,i*2),bit26(a.clues,i*2+1),false,a.decisions.length>i]:[]
 let targets=q.labels.map((label,j)=>label?button24('way27_'+j,'<small>'+(j+1)+'</small> '+label+(check[j]?' ✓':''),()=>j===5?decision27():walkTo27(j),j===5&&complete27(a,i)&&!check[j]):'').join('')
 if(a&&a.decisions.length<6&&a.decisions.length!==q.i)targets+=button24('nextwalk27','<small>7</small> Walk to '+districts27[a.decisions.length],walkOn27)
 const title=q.stop?streetCase27(i).title:'South Port'
 stage24('street',q.hidden?'':'<header><div>'+lineIcon24('On foot   /   '+(q.stop?districts27[i]:r.open25.district))+'<h2>'+title+'</h2></div><span>'+(q.stop?button24('notes27','Notebook · J',notebook27):'')+button24('route27','Route · M',r.dispatch27?journal27:returnMenu27)+'</span></header><div class="compass27"><i id="direction27">↑</i><span id="range27"></span></div><footer><div id="near27"></div><nav>'+targets+'</nav><p>'+mission27(q)+'</p><small>WASD walk  ·  Shift run  ·  Drag to look  ·  E use  ·  N rain  ·  R reflections  ·  H hide</small></footer>','stroll24')
 const el=ui.querySelector('.street24')
 el.onpointerdown=e=>{if(!e.target.closest('button')){el.setPointerCapture(e.pointerId);r.drag=[e.clientX,e.clientY,q.yaw,q.tilt]}}
 el.onpointermove=e=>{
  if(!r.drag)return
  q.goal=-1;q.path=[];q.yaw=turn17(r.drag[2]+.005*(e.clientX-r.drag[0]));q.tilt=clamp(r.drag[3]+.003*(e.clientY-r.drag[1]),-.68,1.4)
 }
 el.onpointercancel=el.onpointerup=()=>r.drag=null
 indicate27(q)
}
function use27(j){
 const r=port24,q=r.foot27
 if(j===4){
  if(r.dispatch27){
   const a=state27()
   if((q.stop&&q.i<a.decisions.length&&a.decisions.length<6)||(!q.stop&&!a.played)){
    acts=[]
    return sheet24('brief','Parked   /   '+r.open25.district,portInfo24(r.k)[2],
     '<p>Resume at the wheel or let the pilot fly the next leg.</p>',button24('ride27','Pilot to '+(districts27[a.decisions.length]||'next signal'),()=>boardStreet27(true),true)+button24('take27','Take control',()=>boardStreet27(false)),streetHud27)
   }
  }
  return boardStreet27(false)
 }
 if(!q.stop||j<0||j>3)return
 const i=q.i,a=state27(),m=streetCase27(i)
 q.focus=j;q.pace=0
 if(j<=1){
  const id=m.cast[j]
  a.heard|=1<<(i*2+j);persist26()
  return say24([[id,m.lines[j][0]]],()=>confide27(j))
 }
 if(j===2){
  a.clues|=1<<(i*2);persist26();acts=[]
  r.sfx.hit('switch')
  return sheet24('item','Street instrument   /   '+two24(i),'High water','<p>'+m.gauge+'</p><small>The left dial on the call box uses the same band.</small><p class="quote26">Band '+(signature27(i)[0]+1)+'</p>',button24('wire27','Walk to call box',()=>walkTo27(3),true),streetHud27)
 }
 if(bit26(a.clues,i*2+1))return transcript27()
 signal27()
}
function confide27(j){
 const r=port24,q=r.foot27,i=q.i,m=streetCase27(i),a=state27(),id=m.cast[j],index=2*i+j
 const heard=bit26(a.private,index)
 acts=[]
 sheet24('talk',residents26(id)[1],residents26(id)[0],'<p>“'+m.lines[j][+heard]+'”</p>',
 button24('listen27',heard?'Replay confidence':'Ask them to stay a minute',()=>{
  a.private|=1<<index;persist26()
  say24([[id,m.lines[j][1]]],()=>confide27(j))
 },!heard)+button24('walkon27','Back to the street',streetHud27),streetHud27)
}
function signal27(){
 const i=port24.foot27.i,a=state27()
 acts=[]
 const dials=['Band','Phase'].map((name,j)=>'<div>'+button24('less27_'+j,'−',()=>tune27(j,-1))+'<span>'+name+' <b id="dial27_'+j+'"></b></span>'+button24('more27_'+j,'+',()=>tune27(j,1))+'</div>').join('')
 sheet24('signal','Call box   /   '+districts27[i],'Return channel',
  '<canvas width="720" height="184" id="scope27"></canvas><div class="dials26">'+dials+'</div><p id="match27"></p><small>Match amber to cyan. ← → band, ↑ ↓ phase. '+(bit26(a.clues,i*2)?'Gauge band '+(signature27(i)[0]+1)+'.':'The gauge gives the band.')+'</small>',
  button24('test27','Listen   ↵',check27,true),streetHud27)
 plot27()
}
function plot27(){
 const i=port24.foot27.i,a=state27(),pair=a.settings[i],sig=signature27(i)
 const cv=ui.querySelector('#scope27'),g=cv.getContext('2d')
 g.fillStyle='#07131b';g.fillRect(0,0,720,184)
 g.strokeStyle='#193d42';g.lineWidth=1;g.beginPath()
 for(let j=0;j<720;j+=30){g.moveTo(j,0);g.lineTo(j,184)}
 for(let j=2;j<184;j+=30){g.moveTo(0,j);g.lineTo(720,j)}
 g.stroke()
 for(const [p,ink,w] of [[sig,'#65e9db',7],[pair,'#ffb864',3]]){
  g.strokeStyle=ink;g.lineWidth=w;g.beginPath()
  for(let j=0;j<718;j++){
   const u=Math.PI*2*((p[0]+1)*j/720+p[1]/6)
   g.lineTo(j,92-48*Math.sin(u)-12*Math.sin(2*u+.24*i))
  }
  g.stroke()
 }
 pair.forEach((n,j)=>ui.querySelector('#dial27_'+j).textContent=n+1)
 ui.querySelector('#match27').textContent=pair[0]!==sig[0]?'Carrier lost. Set the band.':pair[1]!==sig[1]?'Carrier found. Adjust the phase.':'Channel clear. Listen to recover the call.'
}
function tune27(j,d){
 const r=port24,p=state27().settings[r.foot27.i]
 p[j]=(p[j]+d+6)%6;r.sfx.hit('switch');plot27();persist26()
}
function check27(){
 const r=port24,i=r.foot27.i,a=state27()
 if(!signature27(i).every((v,j)=>v===a.settings[i][j])){
  r.sfx.hit('box');ui.querySelector('#match27').textContent='Static. '+(a.settings[i][0]===signature27(i)[0]?'Shift the phase.':'Try another band.');return
 }
 r.sfx.hit('ferry');a.clues|=2<<(2*i);persist26();transcript27()
}
function transcript27(){
 const i=port24.foot27.i,m=streetCase27(i)
 acts=[]
 sheet24('item','Recorded signal   /   '+districts27[i],'Line restored','<p>'+m.wire+'</p>',button24('weigh27','Compare evidence',notebook27,true),streetHud27)
}
function notebook27(){
 const q=port24.foot27,i=q.i,a=state27(),c=streetCase27(i)
 q.focus=-1;acts=[]
 const rows=q.labels.slice(0,4).map((label,j)=>{
  const bit=2*i+j%2
  const found=bit26(j<2?a.heard:a.clues,bit)
  const body=j<2?c.lines[j][0]+(bit26(a.private,bit)?' '+c.lines[j][1]:''):j===2?c.gauge:c.wire
  return '<div class="entry26"><small>'+label+'</small><div>'+(found?body:'Unexamined')+'</div></div>'
 }).join('')
 sheet24('record','Field notes    /    '+districts27[i],c.title,rows+'<p>'+mission27(q)+'</p>',
 button24('report27','Review decision',decision27,true)+button24('walkon27','Back to the street',streetHud27),streetHud27)
}
function decision27(){
 const r=port24,q=r.foot27,i=q.i,a=state27(),c=streetCase27(i)
 q.focus=-1;acts=[]
 if(i<a.decisions.length)return receipt27()
 if(i>a.decisions.length||!complete27(a,i))return sheet24('record','Pending report',c.title,'<p>'+mission27(q)+'</p>',button24('review27','See field notes',notebook27),streetHud27)
 sheet24('record','Choose a response   /   '+districts27[i],c.title,'<p>'+c.dilemma+'</p><small>Your decision stays on file.</small>',
  c.actions.map((v,j)=>button24('choose27_'+j,v,()=>{
   if(i!==a.decisions.length)return
   a.decisions.push(j);persist26();q.focus=j
   say24([[c.cast[j],c.answer[j]]],receipt27)
  })).join(''),streetHud27)
}
function receipt27(){
 const q=port24.foot27,i=q.i,a=state27(),c=streetCase27(i),d=a.decisions[i]
 q.focus=-1;acts=[]
 sheet24('record','Filed   /   '+districts27[i],c.actions[d],'<p>“'+c.answer[d]+'”</p><small>'+residents26(c.cast[d])[0]+'</small>',
  (a.decisions.length===6?button24('end27','Hear the morning report',outcome27,true):button24('return27','Walk back to vehicle',()=>walkTo27(4),true))+
  (a.decisions.length<6?button24('hike27','Walk to '+districts27[a.decisions.length],walkOn27):'')+button24('stay27','Stay on the street',streetHud27),streetHud27)
}
function outcome27(){
 const r=port24,a=state27(),c=rainStory27.endings[end27(a)]
 if(r.foot27)r.foot27.radio=true
 say24(c.lines,()=>{
  a.played=true;persist26();acts=[]
  sheet24('record','Rain Check   /   Morning report',c.title,'<p>“'+c.lines[1][1]+'”</p><small>'+a.decisions.length+' reports   /   '+count26(a.private)+' confidences</small>',
   button24('again27','Replay the call',outcome27)+button24('city27','Explore the city',()=>r.foot27?streetHud27():backCity26(),true)+button24('save27','Save and leave',leave24),journal27)
 })
}
