import radio30 from './radio30.json'
import voice30 from './audio30.json'
const person30=i=>residents18[radio30.actors[i]].name
const blank30=()=>({found:0,answers:[-1,-1,-1,-1],returned:false,cleared:0})
function unlock30(b,i){
 if(i===1)return true
 if(i===3)return b.answers[0]>=0&&b.answers[2]>=0
 return b.answers[1]>=0
}
function clean30(b){return b.answers[1]===1&&b.answers[2]===1}
function normalize30(data){
 const d=data.sky28
 if(!d)return
 const b=d.log30,q=d.trip30
 const bad=()=>{throw Error('Invalid rail save')},valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n
 if(q){
  if(!b||d.foot||d.room||!valid(q.leg,3)||![q.x,q.z,q.t,q.yaw].every(Number.isFinite)||
    Math.abs(q.yaw)>100||q.t<0||q.t>=64||!safe30(q.x,q.z,profile30(q.t).open)||q.x>=2.17&&q.t>14)bad()
 }
 if(!b)return
 if(!Array.isArray(b.answers)||b.answers.length!==4||!valid(b.found,16)||typeof b.returned!=='boolean'||!valid(b.cleared,8))bad()
 b.answers.forEach((v,i)=>{
  if(v===-1)return
  if(!valid(v,i===3&&clean30(b)?3:2)||!unlock30(b,i)||!(b.found>>i&1))bad()
 })
 if(b.returned&&b.answers[3]<0)bad()
}
function leads30(b){
 if(b.answers[3]>=0)return b.returned?[]:[0]
 return [1,0,2,3].filter(i=>b.answers[i]<0&&unlock30(b,i))
}
function seek30(r,i,talk){
 const a=r.rail,q=a.q,z=14*i
 if(a.chase)return
 if(talk===undefined)talk=!!(a.book.found>>i&1)
 const nodes=[]
 if(q.x>=1.86)nodes.push([3.18,q.z],[3.18,z],[0,z])
 else nodes.push([0,q.z],[0,z])
 nodes.push([.18,z+(talk?-.54:.67)])
 path30(r,nodes,talk?'speak':'read',i)
}
function speak30(r,text){
 const a=r.rail,d=a.dialog,line=voice30[text]
 d.text=text;d.time=0;d.clip=line;d.fallback=true
 const p=r.sound29??=new Audio()
 p.pause()
 if(!s.mute15&&line){
  p.src='data:audio/mpeg;base64,'+line[0];p.volume=.91
  d.fallback=false
  p.play().catch(()=>{if(d.clip===line)d.fallback=true})
 }
}
function talk30(r,i){
 const a=r.rail,b=a.book,v=b.answers,t=radio30.interviews[i]
 const d=a.dialog={id:i,choices:[],note:'Car 0'+(i+1)}
 let line=radio30.visits[i]
 if(i===0&&v[3]>=0){
  line=radio30.after[v[3]];b.returned=true;d.note='Filed   /   '+radio30.title
 }else if(v[i]>=0){
  d.note='Recorded   /   '+radio30.objects[i];line=t.reply[v[i]]
 }else if(unlock30(b,i)){
  if(b.found>>i&1){
   d.choices=t.ask.slice(0,i===3&&clean30(b)?3:2)
   line=t.start;d.note=i===3&&!clean30(b)?'Local playback needs clean calls and signed permission.':radio30.prompts[i]
  }else d.note='Examine the '+radio30.objects[i].toLowerCase()+' before the interview.'
 }else d.note='Follow the leads in your notebook.'
 a.pa?.pause();speak30(r,line)
 r.drag=null;keys={};save()
}
function answerKey30(r,k){
 const a=r.rail,d=a.dialog,i=d.id,n=+k-1
 if(['e','t','escape','enter'].includes(k)){r.sound29?.pause();a.dialog=null;keys={}}
 else if(k==='r')speak30(r,d.text)
 else if(d.choices[n]){
  a.book.answers[i]=n;d.note='Eli   /   '+d.choices[n];d.choices=[]
  speak30(r,radio30.interviews[i].reply[n])
 }else return
 hud28(r);save()
}
function railNotes30(r,a,g){
 const b=a.book,v=b.answers
 let leads=leads30(b).map(i=>{
  const read=!!(b.found>>i&1)
  return '<article><div><label>Car 0'+(i+1)+' &nbsp; / &nbsp; '+person30(i)+'</label><h3>'+(v[3]>=0?'Return to Mika in the front car.':radio30.prompts[i])+'</h3></div>'+
    btn((read?'Interview':'Inspect '+radio30.objects[i])+' →',()=>seek30(r,i),'gold28')+'</article>'
 }).join('')
 let notes=[3,2,0,1].map(i=>v[i]<0?'':'<div class="leaf29"><label>0'+(i+1)+' &nbsp; / &nbsp; '+person30(i)+'</label><p>'+radio30.interviews[i].log+'</p><em>“'+radio30.interviews[i].ask[v[i]]+'”</em></div>').join('')
 ui.innerHTML='<div class="sky28 menu28 book29 transit30"><header><label>Field notes &nbsp; / &nbsp; '+(b.returned?'Filed':v.filter(k=>k>=0).length+' of 4')+'</label>'+g('Esc','Back')+'</header><section><h2>'+radio30.title+'</h2>'+leads+
 (b.returned?'<p>“'+radio30.after[v[3]]+'” &nbsp; — Mika Frost</p>':'')+notes+
 '<p class="quiet29">Use 1–4 to walk to a car, E to inspect and T to speak. You can get off and pick this up on a later train.</p></section></div>'
}
function railHud30(r,g){
 const a=r.rail,q=a.q,d=a.dialog,i=car30(q.z),n=q.leg,b=a.book,on=q.x<1.86
 if(r.menu==='railNotes')return railNotes30(r,a,g)
 if(r.menu){
  ui.innerHTML='<div class="sky28 menu28 book29"><header><label>Carillon Line &nbsp; / &nbsp; 09</label>'+g('Esc','Back')+'</header><section><h2>Night service</h2>'+
  '<p>WASD to walk, Shift to run, drag to look, V to change view. F boards or requests the next stop. On the platform T takes the lift down to street level. Space closes the doors or changes travel speed.</p>'+
  '<p>J opens the casebook. Use 1–4 to walk to a lead. E examines an object, T talks to the witness. K starts a pursuit. During a pursuit, run after the courier drone and press Q within range.</p>'+
  btn('Resume',()=>toggle28(r),'gold28')+btn(s.mute15?'Enable sound':'Mute sound',()=>{s.mute15=!s.mute15;save();hud28(r)})+btn('Export save',()=>{save();download()})+btn('Save & exit',leave28)+'</section></div>'
  return
 }
 if(d){
  let answers=d.choices.map((v,k)=>g(String(k+1),v,'answer29')).join('')
  ui.innerHTML='<div class="sky28 interview29"><header><div><label>Car 0'+(d.id+1)+' &nbsp; / &nbsp; '+residents18[radio30.actors[d.id]].role+'</label><h2>'+person30(d.id)+'</h2></div><nav>'+g('r','Replay')+g('Esc','Back')+'</nav></header><footer><div class="hint29">'+d.note+'</div><p>“'+d.text+'”</p><nav>'+ (answers||g('E','Step away','gold28'))+'</nav></footer></div>'
  return
 }
 if(r.hidden){ui.innerHTML='';return}
 const walking=!!a.path
 let tools=walking?g('Esc','Stop walking'):on?
   g('e',a.info>=0?'Put down':radio30.objects[i],a.info<0&&!(b.found>>i&1)?'gold28':'')+
   g('t',person30(i),b.found>>i&1&&leads30(b).includes(i)?'gold28':'')+
   g('f',q.t<14?'Step off':'Next stop')+
   btn('<kbd>Space</kbd> '+(q.t<14?'Depart':a.pace===1?'3× ride':'1× ride'),()=>railKey30(r,' '))+g('k','Pursuit'):
   g('f','Board train','gold28')+g('t','Street lift')
 let hint=on?'WASD walk   ·   Shift run   ·   1–4 follow a lead   ·   Space changes travel speed':'Walk through any open door or press F to board.'
 if(a.chase){tools=g('q','Pulse','gold28')+g('Esc','End pursuit');hint='Run after the courier drone. Pulse within 6 m. Sidestep red bolts.'}
 let note=a.info<0?'':'<aside><label>Evidence &nbsp; / &nbsp; Car 0'+(i+1)+'</label><h3>'+radio30.objects[i]+'</h3><p>'+radio30.inspect[i]+'</p>'+g('e','Close')+'</aside>'
 ui.innerHTML='<div class="sky28 rail30"><header><div><label>Night rail &nbsp; / &nbsp; '+(on?'Car 0'+(i+1):'Platform 0'+(n+1))+'</label>'+
  '<h2>'+(on&&q.t>=16?title30((n+1)%3):title30(n))+'</h2><div class="railBar30"><b></b></div></div><nav>'+
  g('j',radio30.title,'log29')+g('n',weather28(r.d.light).name)+g('v','View')+g('Esc','Menu')+'</nav></header>'+note+'<div class="speaker30" hidden></div>'+
  '<footer><div class="data28 meter30"></div><nav>'+tools+'</nav><div class="guide28">'+hint+'</div></footer></div>'
}


// The same train carries the decision after the notebook closes.
import paScript30 from './pa30.json'
import paFiles30 from './paaudio30.json'
function feed30(b){return b.answers[3]===2?'heritage':b.answers[3]===-1?'commercial':'local'}
function announcement30(a,leg){
 a.pa?.pause()
 a.pending=leg;a.paLine='';a.subtitle=0
}
function paStep30(a,dt){
 if(a.dialog){
  a.pa?.pause();a.subtitle=0
  return
 }
 if(a.pending!==undefined){
  const text=paScript30[feed30(a.book)][a.pending],clip=paFiles30[text]
  delete a.pending
  a.paLine=text;a.subtitle=clip[2]+.55
  if(!s.mute15&&!document.hidden){
   const pa=a.pa??=new Audio()
   pa.src='data:audio/mpeg;base64,'+clip[0];pa.volume=.65
   pa.play().catch(()=>{})
  }
 }
 a.subtitle=Math.max(0,(a.subtitle||0)-dt)
 const node=ui.querySelector('.speaker30')
 if(node){
  node.hidden=!a.subtitle||!!a.chase||a.info>=0
  if(!node.hidden&&node.textContent!==a.paLine)node.textContent=a.paLine
 }
}
