import fareBook29 from './fare29.json'
import fareAudio29 from './audio29.json'
// The investigation is optional. Earlier exploration satisfies its object checks.
function fareState29(){return {answers:[-1,-1,-1,-1,-1,-1],met:0,epilogue:false}}
function normalize29(data){
 const a=data.sky28?.fare29
 if(!a)return
 const picks=a.answers,fail=()=>{throw Error('Invalid fare record')}
 if(!Number.isInteger(a.met)||a.met<0||a.met>=(1<<18)||typeof a.epilogue!=='boolean'||!Array.isArray(picks)||picks.length!==6)fail()
 for(let i=0;i<6;i++){
  let k=picks[i]
  if(!Number.isInteger(k)||k< -1||k>=fareBook29.interviews[i].ask.length)fail()
  if(k>=0){
   if(!unlocked29(a,i)||!(a.met>>fareBook29.route[i]&1)||!(data.sky28.traces[fareBook29.route[i]]>>fareBook29.evidence[i]&1))fail()
   if(i===5&&k===2&&!original29(a))fail()
  }
 }
 if(a.epilogue&&picks[5]===-1)fail()
}
function unlocked29(a,n){
 const v=a.answers
 if(n===0)return true
 if(n===1||n===2)return v[0]>=0
 if(n===3)return v[1]>=0&&v[2]>=0
 return n>3&&v[n-1]>=0
}
function original29(a){return a.answers[3]===1&&a.answers[4]===1}
function required29(r,j){return !!(r.d.traces[fareBook29.route[j]]>>fareBook29.evidence[j]&1)}
function active29(r){
 const f=r.fare
 if(f.answers[5]>=0)return f.epilogue?[]:[0]
 return f.answers.map((k,i)=>k===-1&&unlocked29(f,i)?i:-1).filter(n=>n>=0)
}
function playerLine29(r,text){
 const pair=fareAudio29[text],q=r.converse29
 if(!q)return
 if(!r.sound29)r.sound29=new Audio()
 const a=r.sound29
 a.pause()
 q.text=text;q.clip=pair;q.t=0;q.open=0;q.mouth=silent;q.failed=false
 if(pair&&!s.mute15){
  a.src='data:audio/mpeg;base64,'+pair[0];a.volume=.93
  a.play().catch(()=>{if(q.clip===pair)q.failed=true})
 }else q.failed=true
}
function greet29(r){
 const staff=r.people29.greeter()
 if(!staff||!r.room)return
 const id=r.address.id,i=r.address.kind,a=r.fare,v=a.answers,n=fareBook29.route.indexOf(id)
 const actor=residents18[staff.id]
 const q=r.converse29={staff,name:actor.name,role:actor.role,id,n,options:[],view:r.view,angle:r.foot.yaw,look:r.tilt}
 r.foot.yaw=Math.atan2(r.d.room.x-staff.x,r.d.room.z-staff.z)
 r.d.room.yaw=r.foot.yaw
 r.eli.o.rotation.y=r.foot.yaw+Math.PI
 r.focus=-1;r.path=null;r.drag=null;r.hidden=false;keys={}
 let line=fareBook29.visits[i]
 if(id>=0)a.met|=1<<id
 if(id===0&&v[5]>=0){
  line=fareBook29.after[v[5]];a.epilogue=true
  q.note='Filed  /  '+fareBook29.title
 }else if(n>=0&&v[n]!==-1){
  line=fareBook29.interviews[n].reply[v[n]]
  q.note='In your notebook  /  '+fareBook29.objects[n]
 }else if(n>=0&&unlocked29(a,n)){
  if(required29(r,n)){
   const story=fareBook29.interviews[n]
   line=story.start
   q.options=story.ask.slice(0,n===5&&!original29(a)?2:story.ask.length)
   q.note=n===5&&!original29(a)?'The signed record needs the full tape and witness list.':fareBook29.prompts[n]
  }else q.note='Look for '+fareBook29.objects[n]+'  /  Press '+(1+fareBook29.evidence[n])+' after this conversation.'
 }else if(id<0)q.note='Local shift  /  '+r.address.code
 playerLine29(r,line);hud28(r);save()
}
function reply29(r,i){
 const q=r.converse29
 if(!q||!q.options[i])return
 const a=r.fare,n=q.n
 if(n<0||a.answers[n]>=0||!unlocked29(a,n)||!required29(r,n))return
 a.answers[n]=i
 q.options=[];q.note='Eli   /   '+fareBook29.interviews[n].ask[i]
 playerLine29(r,fareBook29.interviews[n].reply[i])
 const next=active29(r)[0]
 if(next!=null)r.d.target=fareBook29.route[next]
 hud28(r);save()
}
function dismiss29(r){
 const q=r.converse29
 if(!q)return
 r.sound29?.pause()
 r.converse29=null;r.view=q.view;r.tilt=q.look
 r.focus=-1;r.path=null;keys={};hud28(r);save()
}
function conversation29(r,dt){
 const q=r.converse29
 if(!q)return
 const g=q.staff,c=r.c,h=r.hall29,v=r.foot
 const x=g.x+h.x,z=g.z+h.z,deltaX=x-v.x,deltaZ=z-v.z
 q.t+=dt
 const secs=q.failed?q.t:r.sound29.currentTime
 q.mouth=q.clip?mouth19(q.clip,secs):silent
 q.open=q.mouth.open
 const high=1.65+floor29(r)
 const dx=Math.hypot(deltaX,deltaZ),pd=1/Math.max(dx,.03)
 const slide=.04*Math.sin(q.t*.53)
 c.position.set(v.x+deltaZ*pd*slide,high+.012*Math.sin(.7*q.t),v.z-deltaX*pd*slide)
 c.lookAt(x+deltaZ*pd*.075,high-.19,z-deltaX*pd*.075)
 c.fov=clamp(39.5+2.6/(dx+.1),37,46);c.updateProjectionMatrix()
 r.eli.o.visible=false;r.eli.shadow.visible=false
}
function caseKey29(r,k){
 if(r.converse29){
  if(k==='escape'||k==='t'||k==='e'||k==='enter')dismiss29(r)
  else if(k==='r')playerLine29(r,r.converse29.text)
  else if(['1','2','3'].includes(k))reply29(r,+k-1)
  return true
 }
 if(k==='j'&&(!r.menu||r.menu==='fare')){
  toggle28(r,'fare');return true
 }
 if(r.menu==='fare'){
  if(k==='escape')toggle28(r)
  return true
 }
 if(!r.menu&&r.room&&k==='t'){go28(r,-4);return true}
 return false
}
function caseHud29(r){
 const q=r.converse29
 if(!q)return false
 let choices=q.options.map((t,i)=>btn('<kbd>'+(i+1)+'</kbd> '+t,()=>reply29(r,i),'answer29')).join('')
 ui.innerHTML='<div class="sky28 interview29"><header><div><label>'+q.role+' &nbsp; / &nbsp; '+r.address.code+'</label><h2>'+q.name+'</h2></div><nav>'+
 btn('<kbd>R</kbd> Replay',()=>playerLine29(r,q.text))+btn('<kbd>Esc</kbd> Back',()=>dismiss29(r))+'</nav></header><footer>'+
 (q.note?'<div class="hint29">'+q.note+'</div>':'')+'<p>“'+q.text+'”</p><nav>'+choices+(!choices?btn('<kbd>E</kbd> Return to floor',()=>dismiss29(r),'gold28'):'')+'</nav></footer></div>'
 return true
}
function journalButton29(r){
 if(r.hidden||r.menu||r.converse29)return
 const bar=ui.querySelector('.sky28 header nav'),tools=ui.querySelector('.sky28 footer nav')
 if(!bar||!tools)return
 const total=r.fare.answers.filter(n=>n>=0).length
 bar.insertAdjacentHTML('afterbegin',btn('<kbd>J</kbd> Case '+total+'/6',()=>keyAction28(r,'j'),'log29'))
 if(r.room){
  const n=fareBook29.route.indexOf(r.address.id)
  let hot=n>=0&&active29(r).includes(n)&&required29(r,n)
  tools.insertAdjacentHTML('beforeend',btn('<kbd>T</kbd> '+residents18[greeterIds29[r.address.kind]].name,()=>keyAction28(r,'t'),hot?'gold28':'talk29'))
  if(n>=0&&active29(r).includes(n)&&!required29(r,n)){
   tools.querySelectorAll('button')[fareBook29.evidence[n]]?.classList.add('gold28')
  }
 }
}
function journal29(r){
 const a=r.fare,book=fareBook29,leads=active29(r)
 const row=n=>{
  const i=book.route[n],who=residents18[book.actors[i]].name
  const last=n===0&&a.answers[5]>=0,here=r.room&&r.address.id===i
  const needed=!required29(r,n)
  const label=needed?'Examine '+book.objects[n]+'  /  '+(book.evidence[n]+1):'Talk to '+who+'  /  T'
  const go=()=>{
   r.d.target=i;toggle28(r);save()
   if(here)return go28(r,needed?book.evidence[n]:-4)
   if(!r.foot)return auto28(r,site28(i))
   tip(r.room?'F to street, then F to board and G to follow the waypoint':'F to board, then G to follow the waypoint')
  }
  return '<article><div><label>SP '+two24(i)+' &nbsp; / &nbsp; '+stops28[i]+'</label><h3>'+(last?'Check in with Kai.':book.prompts[n])+'</h3><p>'+label+'</p></div>'+
   btn(here?'Walk over →':r.foot?'Mark on atlas →':'Fly & walk inside →',go,'gold28')+'</article>'
 }
 const history=a.answers.map((k,n)=>k<0?'':'<div class="leaf29"><label>'+stops28[book.route[n]]+'</label><p>'+book.interviews[n].log+'</p><em>“'+book.interviews[n].ask[k]+'”</em></div>').filter(Boolean).reverse().join('')
 const summary=a.answers[5]===-1?'':('<div class="leaf29"><label>Dispatch &nbsp; / &nbsp; '+(a.epilogue?'Closed':'One message')+'</label><p>'+book.responses[a.answers[5]]+'</p></div>')
 ui.innerHTML='<div class="sky28 menu28 book29"><header><label>Investigation &nbsp; / &nbsp; '+a.answers.filter(n=>n>=0).length+' of 6</label>'+
 btn('<kbd>Esc</kbd> Back',()=>toggle28(r))+'</header><section><h2>'+book.title+'</h2>'+leads.map(row).join('')+summary+history+
 '<p class="quiet29">'+bitCount28(a.met)+' of 18 local contacts met &nbsp; · &nbsp; Choices are saved automatically.</p></section></div>'
}
