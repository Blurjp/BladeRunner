function labels26(i){
 const b=stop26(i)
 return [...b.cast.map(n=>residents26(n)[0]),b.thing[2],b.machine,'Decision desk','Street']
}
function goal26(i){
 const a=file26(),row=stop26(i)
 if(a.cases[i]>=0)return 'Filed. Return to the city or revisit a witness.'
 if(bit26(a.solved,i))return 'Take the record to the decision desk.'
 if(!held26(a,i)){
  if((a.met>>(i*2)&3)!==3)return 'Ask both witnesses about the machine.'
  return 'Examine '+row.thing[2].toLowerCase()+' and uncover its claim tag.'
 }
 return 'Set the three selectors on the '+row.machine.toLowerCase()+'.'
}
function stroll26(hide=false){
 const r=port24,q=r.site26,i=q.i,a=file26()
 halt24(r);acts=[];q.focus=-1;q.path=[];q.goal=-1;r.spin=0
 const cleared=[bit26(a.met,2*i),bit26(a.met,2*i+1),bit26(a.tags,i),bit26(a.solved,i),a.cases[i]>=0,false]
 const places=labels26(i).map((label,n)=>button24('spot26_'+n,'<small>'+two24(n)+'</small>'+label+(cleared[n]?' ✓':''),()=>navigate26(n))).join('')
 stage24('stroll',hide===true?'':'<header><div>'+lineIcon24('Carillon &nbsp; / &nbsp; Stop '+two24(i))+'<h2>'+stop26(i).name+'</h2></div><span>'+button24('notes26','Notes · J',notes26)+button24('city26','Leave · M',map26)+'</span></header><footer><div id="context26"></div><nav>'+places+'</nav><p>'+goal26(i)+'</p><small>WASD walk &nbsp; / &nbsp; Drag to look &nbsp; / &nbsp; E use &nbsp; / &nbsp; H hide</small></footer>')
 r.hidden=hide===true
 const el=ui.firstElementChild
 el.onpointerdown=e=>{if(!e.target.closest('button')){r.drag=[e.clientX,e.clientY,q.yaw,q.tilt];el.setPointerCapture(e.pointerId)}}
 el.onpointermove=e=>{
  if(!r.drag)return
  q.path=[];q.goal=-1;q.yaw=turn17(r.drag[2]+(e.clientX-r.drag[0])*.006)
  q.tilt=clamp(r.drag[3]+(e.clientY-r.drag[1])*.0028,-.49,.67)
 }
 el.onpointerup=el.onpointercancel=()=>r.drag=null
}
function siteKeys26(e,k){
 const r=port24,q=r.site26
 if(k==='escape')return r.mode==='stroll'?notes26():r.close()
 if(r.mode==='machine'&&['1','2','3'].includes(k))return setWheel26(+k-1,e.shiftKey?-1:1)
 if(r.mode==='machine'&&k==='enter')return unlock26()
 if(r.mode==='item'&&k==='e')return tag26()
 if(r.mode==='record'&&k==='j')return stroll26()
 if(r.mode!=='stroll')return
 if(k==='j')return notes26()
 if(k==='h')return stroll26(!r.hidden)
 if(k==='m')return map26()
 if(k==='e'&&q.near>=0)return activate26(q.near)
 if(/^[1-6]$/.test(k))return navigate26(+k-1)
}
function activate26(n){
 const r=port24,q=r.site26
 q.path=[];q.goal=-1;q.focus=n
 if(n<2){
  const x=stop26(q.i),last=file26().cases[q.i-1]
  if(q.i>0&&n===0&&last>=0&&!bit26(file26().met,2*q.i))
   return say24([[x.cast[0],x.echo[last]]],()=>witness26(n))
  return witness26(n)
 }
 if(n===2)return evidence26()
 if(n===3)return machine26()
 if(n===4)return desk26()
 return map26()
}
function witness26(n){
 const r=port24,q=r.site26,i=q.i,j=i*2+n,m=stop26(i),a=file26(),id=m.cast[n]
 const [name,role]=residents26(id),v=m.lines[n],asked=bit26(a.met,j)
 q.focus=n;acts=[]
 const speak=which=>{
  a.met|=1<<j
  if(which===1)a.private|=1<<j
  persist26()
  say24([[id,v[which]]],()=>witness26(n))
 }
 let options=button24('ask26',asked?'Repeat the clue':m.questions[n],()=>speak(0),!asked)
 if(asked)options+=button24('listen26',bit26(a.private,j)?'Listen again':'Stay a moment',()=>speak(1),!bit26(a.private,j))
 if(bit26(a.solved,i))options+=button24('show26','Show the recovered record',()=>speak(2))
 if(a.cases[i]>=0)options+=button24('recall26','Ask about your decision',()=>speak(3+a.cases[i]))
 if(asked&&!bit26(a.met,2*i+1-n))options+=button24('walk26','Find '+residents26(m.cast[1-n])[0],()=>navigate26(1-n))
 else if(asked)options+=button24('walk26','Go to '+(bit26(a.tags,i)?m.machine:m.thing[2]),()=>navigate26(bit26(a.tags,i)?3:2))
 const context=i===1&&r.d.cases[1]===1&&n===0?'The maintenance fault you signed in Night Freight is still on Owen’s record.':i===5&&r.d.cases[5]===1&&n===1?'The original distress call you preserved is still in Leon’s log.':''
 sheet24('talk','Stop '+two24(i)+' &nbsp; / &nbsp; '+role,name,'<p>'+(asked?v[0]:m.questions[n])+'</p>'+(context?'<p class="soft24">'+context+'</p>':'')+(bit26(a.private,j)?'<small>Confidence recorded</small>':''),options,stroll26)
}
function tag26(){
 const q=port24.site26,a=file26()
 q.reveal=!q.reveal
 if(q.reveal){a.tags|=1<<q.i;persist26()}
 port24.sfx.hit('switch');evidence26()
}
function evidence26(){
 const r=port24,q=r.site26,i=q.i,m=stop26(i)
 acts=[]
 const options=button24('tag26',q.reveal?'Fold away the tag':'Uncover the claim tag · E',tag26,true)+button24('turn26','Turn over',()=>{r.spin+=Math.PI;r.sfx.hit('switch')})+
  (bit26(file26().tags,i)?button24('machine26','Go to '+m.machine,()=>navigate26(3)):'')
 sheet24('item',m.name,m.thing[2],'<p>'+(q.reveal?m.tag:'A claim tag is caught under the hinge. The middle selector follows the cuts in the card.')+'</p><small>Drag to rotate</small>',options,stroll26)
 dragItem24()
}
const linkages26=[
 [[1,0,0],[0,1,0],[0,0,1]],[[1,1,0],[0,1,0],[0,0,1]],[[1,0,0],[0,1,-1],[0,0,1]],
 [[1,1,0],[0,1,1],[0,0,1]],[[1,0,0],[-1,1,1],[0,0,1]],[[1,-1,1],[0,1,-1],[0,0,1]]]
const rule26=['Each dial turns alone.','The left roller also advances the center.','The center drives the right gauge backwards.',
 'Each crank advances its neighbor to the right.','The center moves both valves in opposite directions.','Left drives all three, reversing the center. Center rewinds the right.']
function setWheel26(j,by){
 const r=port24,i=r.site26.i,a=file26()
 if(bit26(a.solved,i))return
 const x=a.dials[i]
 linkages26[i][j].forEach((v,n)=>{
  x[n]=(x[n]+v*by+4)%4
  ui.querySelector('#spool26_'+n).textContent=x[n]+1
 })
 r.sfx.hit('switch')
 const b=ui.querySelector('#error26');b.textContent=rule26[i];b.classList.remove('fault26')
 persist26()
}
function unlock26(){
 const r=port24,q=r.site26,i=q.i,a=file26(),m=stop26(i)
 if(bit26(a.solved,i))return
 const b=ui.querySelector('#error26')
 if(!held26(a,i)){b.textContent=goal26(i);b.classList.add('fault26');return}
 const right=m.code.map((v,j)=>v===a.dials[i][j]+1)
 if(!right.every(Boolean)){
  r.sfx.hit('blinds');b.classList.add('fault26')
  b.textContent=right.filter(Boolean).length+' of 3 aligned. Check the statements and the tag.';return
 }
 a.solved|=1<<i;r.sfx.hit('box');persist26();machine26()
}
function ledger26(i){
 const a=file26(),m=stop26(i)
 const v=[0,1,2].map((_,j)=>j===1?bit26(a.tags,i)?m.tag:'Find the claim tag':bit26(a.met,i*2+(j>>1))?m.lines[j>>1][0]:'Ask '+residents26(m.cast[j>>1])[0])
 return v.map((t,j)=>'<div class="entry26"><small>'+['Left','Middle','Right'][j]+'</small><span>'+t+'</span></div>').join('')
}
function machine26(){
 const r=port24,i=r.site26.i,m=stop26(i),a=file26()
 acts=[]
 if(bit26(a.solved,i)){
  const talk=()=>say24(m.cast.map((id,n)=>[id,m.lines[n][2]]),machine26)
  return sheet24('machine',m.name+' &nbsp; / &nbsp; Record recovered',m.machine,'<p>'+m.reveal+'</p>',
   button24('testimony26','Show them the record',talk)+button24('desk26','Go to the decision desk',()=>navigate26(4),true),stroll26)
 }
 const dials=a.dials[i].map((v,n)=>'<div>'+button24('up26_'+n,'+',()=>setWheel26(n,1))+'<strong id="spool26_'+n+'">'+(v+1)+'</strong>'+button24('down26_'+n,'−',()=>setWheel26(n,-1))+'</div>').join('')
 const guide=()=>{ui.querySelector('#error26').textContent=held26(a,i)?'Target   /   '+m.code.join('  ·  ')+'    /    '+(i===4?'Set center first.':'Work left to right.'):goal26(i)}
 sheet24('machine','Bench '+two24(i)+' &nbsp; / &nbsp; Controls 1 2 3',m.machine,ledger26(i)+'<div class="dials26">'+dials+'</div><p class="soft24" id="error26">'+rule26[i]+'</p>',
 button24('lock26',m.light+' · Enter',unlock26,true)+button24('hint26','Read service notes',guide),stroll26)
}
function notes26(){
 const r=port24,q=r.site26,i=q.i,m=stop26(i),a=file26()
 acts=[]
 const next=bit26(a.solved,i)?4:!bit26(a.met,i*2)?0:!bit26(a.met,2*i+1)?1:!bit26(a.tags,i)?2:3
 let nav=a.cases[i]===-1?button24('next26','Find '+labels26(i)[next],()=>navigate26(next),true):button24('filed26','Read your decision',desk26)
 nav+=button24('map26','Return to city log',map26)+button24('quit26','Save here and leave',leave24)
 sheet24('record',m.name+' &nbsp; / &nbsp; Field notes',m.title,'<p>'+goal26(i)+'</p>'+ledger26(i)+(bit26(a.solved,i)?'<p class="soft24">'+m.reveal+'</p>':''),nav,stroll26)
}
function desk26(){
 const r=port24,i=r.site26.i,m=stop26(i),a=file26(),v=a.cases[i]
 if(!bit26(a.solved,i))return notes26()
 acts=[]
 const decide=n=>{
  if(a.cases[i]!==-1)return
  a.cases[i]=n;persist26()
  say24(m.cast.map((id,j)=>[id,m.lines[j][3+n]]),desk26)
 }
 let nav=v===-1?m.actions.map((t,n)=>button24('choose26_'+n,t,()=>decide(n))).join(''):button24('travel26','Return to the city',map26,true)
 if(done26(a))nav=button24('finish26',a.end<0?'Decide where the print goes':'Revisit the print',screen26,true)+nav
 sheet24('record',m.name+' &nbsp; / &nbsp; '+(v===-1?'Decision':'Filed'),m.title,'<p>'+m.reveal+'</p><p class="soft24">'+(v<0?m.dilemma:m.result[v])+'</p><small>'+(v<0?'Your decision will be saved.':'Record retained')+'</small>',nav,stroll26)
}
function screen26(){
 const q=port24.site26
 if(q?.i!==5){map26();return final26()}
 final26()
}
function final26(){
 const r=port24,a=file26()
 if(!done26(a))return map26()
 if(!r.site26){
  if(!r.open25.returnTo(5))return map26()
  r.near26=5;enterStop26(5)
 }
 const e=a.end
 acts=[]
 const choose=i=>{
  if(a.end!==-1||!canEnd26(a,i))return
  a.end=i;persist26();r.sfx.hit('photo')
  const row=windowStory26.endings[i]
  say24(row.who.map((id,n)=>[id,row.lines[n]]),final26)
 }
 const modes=windowStory26.endings
 const nav=e===-1?modes.map((m,n)=>canEnd26(a,n)?button24('print26_'+n,m.label,()=>choose(n)):'').join(''):button24('calls26','Night calls',()=>{map26();orders26()},true)+button24('exit26','Save and leave',leave24)
 const info=e===-1?'A public print needs an intact time stamp and consent to testify. A station print needs a redacted roll and six private conversations. The family can always keep the film.':modes[e].lines.join(' ')
 sheet24('record','Meridian Cinema &nbsp; / &nbsp; Six stops',e===-1?'Who gets the print?':modes[e].title,'<p>'+info+'</p><small>'+count26(a.private)+' of 12 confidences</small>',nav+button24('route26','Visit another stop',map26),stroll26)
}
