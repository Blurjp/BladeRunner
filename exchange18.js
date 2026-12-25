// The directory, interviews and casebook sit over either the campaign or a live room.
let port18=null
const esc18=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const credit18=i=>i===24?'₵12 and 1 skill point':'₵4'
const count18=v=>ledger18().step.slice(4*v,4*v+4).filter(n=>n>=5).length
function open18(){
 finishLine();stopRadio15();keys={};target=null;modal=true;canExit=false;tags.hidden=true
 const f=ledger18()
 port18={fromTitle:title,view:'',back:null,v:f.venue,filter:openFiles18().length?'Active':'Available'}
 board18(f.venue)
}
function close18(){
 const wasTitle=port18?.fromTitle
 if(ward18)dropWard18()
 stop16();port18=null;keys={};tags.hidden=false
 if(wasTitle)intro();else world()
}
function page18(view,back){
 port18.view=view;port18.back=back;acts=[];keys={}
}
function header18(active){
 const f=ledger18()
 return '<header class="top18">'+btn('<i></i> SOUTH PORT <b>/</b> 09',()=>board18(port18.v),'brand18')+
 '<nav>'+btn('Residents',()=>board18(port18.v),active==='people'?'on18':'')+
 btn('Casebook <b>'+openFiles18().length+'</b>',()=>journal18(),active==='cases'?'on18':'')+
 btn('Dead mail',signal18,active==='signal'?'on18':'')+btn('Lost property <b>'+returned18()+'/12</b>',property18,active==='property'?'on18':'')+'</nav>'+
 '<div class="aux18"><span>'+filed18()+' / 25 FILED</span>'+btn('Export save',download)+btn(port18.fromTitle?'Title ↗':'City ↗',close18)+'</div></header>'
}
function set18(html,cls=''){
 ui.innerHTML='<div class="night18 '+cls+'">'+html+'</div>'
}
function progress18(n,max){
 return '<span class="meter18">'+Array.from({length:max},(_,j)=>'<i class="'+(j<n?'lit':'')+'"></i>').join('')+'</span>'
}
function venue18(v){
 port18.v=ledger18().venue=v;save();board18(v)
}
function board18(v=port18.v){
 page18('board',ward18?resumeWalk18:close18);port18.v=v
 const f=ledger18(),track=f.track
 const talks=residents18.slice(v*4,v*4+4)
 const nav=venues18.map((name,k)=>btn('<small>'+numbers18(k)+'</small><span>'+name+'</span>'+progress18(count18(k),4),()=>venue18(k),v===k?'chosen18':'')).join('')
 let cards=talks.map(g=>{
  let i=g.id,a=neighbors18(i),started=f.met[i],featured=track>=0&&target18(track)===i
  return btn('<div class="photo18"><img alt="" src="'+photo18(i)+'"><small class="'+(a.length?'hot18':'')+'">'+
   (featured?'Tracking':a.length?'Lead here':started?'Met':'New contact')+'</small><span>↗</span></div><div class="caption18"><small>'+g.role+'</small><h3>'+g.name+'</h3><p>'+g.bio+'</p>'+
   '<footer><span>'+status18(i)+'</span> '+progress18(countBits18(f.heard[i]),3)+'</footer></div>',()=>talk18(i),'card18')
 }).join('')
 let lower=track===-1?'<p>Choose a portrait to talk, or explore the building on foot. Each resident has a case.</p>':
  btn('<small>TRACKING &nbsp; / &nbsp; '+topic18(track)+'</small>'+task18(track)+' &nbsp; →',()=>file18(track),'tracked18')
 set18(header18('people')+'<div class="inside18"><aside class="places18"><small>Addresses</small>'+nav+'<div class="tally18">'+f.met.reduce((a,b)=>a+b,0)+' / 24 met</div></aside>'+
  '<main><section class="venue18"><div><small>Night directory &nbsp; / &nbsp; '+numbers18(v)+'</small><h2>'+venues18[v]+'</h2><p>'+scenes18[v]+'</p></div>'+
  btn(ward18?.venue===v?'Resume walk →':'Enter in 3D →',()=>walk18(v),'gold18')+'</section>'+
  '<div class="cards18">'+cards+'</div><footer class="bottom18">'+lower+(ward18?btn('Back to room',resumeWalk18):'')+'</footer></main></div>')
}
function signal18(){
 page18('signal',()=>board18(port18.v))
 const n=venues18.filter((_,v)=>stamped18(v)).length
 const pieces=['INTAKE','LIFT','NIGHT DESK','TRACK','WEIGHBRIDGE','STUDIO']
 set18(header18('signal')+'<main class="mail18"><small>Undelivered &nbsp; / &nbsp; Route '+n+' of 6</small><h2>Six postmarks</h2>'+
 '<p>Eli finds a strip of returned mail tucked inside the directory. A different clerk at every address has punched the same little hole in the corner. Close one case at each address to read the route underneath.</p>'+
 '<div class="marks18">'+venues18.map((name,v)=>btn('<small>'+numbers18(v)+' &nbsp; / &nbsp; '+(stamped18(v)?'Stamped':'Pending')+'</small><h3>'+name+'</h3>'+
 '<span>'+(stamped18(v)?pieces[v]:'Visit →')+'</span>',()=>venue18(v),stamped18(v)?'stamp18':'')).join('')+'</div>'+
 (n===6?btn(topic18(24)+' &nbsp; · &nbsp; '+status18(24)+' →',()=>file18(24),'gold18'):progress18(n,6))+
 '<p class="faint18">A lead from this route can open a new option at The Borrowed Hour hearing. Filed court orders stay final.</p></main>')
}
function journal18(filter=port18.filter){
 page18('journal',ward18?resumeWalk18:()=>board18(port18.v))
 const f=ledger18()
 const filters={Active:i=>live18(i),Available:i=>unlocked18(i)&&f.step[i]<0,Locked:i=>!unlocked18(i),Filed:i=>f.step[i]>=5,All:()=>true}
 let subset=k=>files18.filter(p=>filters[k](p.id))
 if(!filters[filter])filter='All'
 port18.filter=filter
 const tabs=Object.keys(filters).map(k=>btn(k+' <b>'+subset(k).length+'</b>',()=>journal18(k),k===filter?'on18':'')).join('')
 const cards=subset(filter).sort((a,b)=>Number(f.track===b.id)-Number(f.track===a.id)).map(p=>{
  let i=p.id,who=say18(i),line=unlocked18(i)?(f.step[i]<0?p.hook:task18(i)):task18(i)
  return btn('<img src="'+photo18(who.id)+'" alt=""><section><small>'+(i===f.track?'Tracking':status18(i))+' &nbsp; / &nbsp; '+who.name+'</small><h3>'+p.title+'</h3><p>'+
   (verdict18(i)?.effect||line)+'</p></section>',()=>file18(i),'record18')
 }).join('')
 set18(header18('cases')+'<main class="journal18"><section class="venue18"><h2>Casebook</h2><div class="filters18">'+tabs+'</div></section>'+
  '<div class="records18">'+(cards||'<section><p>No cases in this view.</p>'+btn('Browse all cases',()=>journal18('All'),'gold18')+'</section>')+'</div></main>')
}
function follow18(i){ledger18().track=i;save()}
function reason18(i){
 return i===24?'File at least one case at each of the six addresses.':'First, finish '+topic18(i-2)+' with '+say18(i-2).name+'.'
}
function cardLine18(i,label,cb,style=''){
 return btn('<span>'+label+'</span> <b>→</b>',cb,'reply18 '+style)
}
function portrait18(id,tag,body,buttons,back,title='',sub=''){
 page18('portrait',back)
 let g=residents18[id]
 set18('<div class="split18"><div class="vertical18"><img alt="'+g.name+'" src="'+photo18(id)+'"><section><small>'+venues18[g.venue]+'</small><h2>'+g.name+'</h2><p>'+g.role+'</p></section></div>'+
 '<article class="dialogue18"><header>'+btn('‹ &nbsp; Back',back)+btn('Casebook',()=>journal18())+btn('Residents',()=>board18(g.venue))+'</header><main><small>'+tag+'</small>'+
 (title?'<h3>'+title+'</h3>':'')+body+(sub?'<p class="faint18">'+sub+'</p>':'')+
 '<div class="answers18">'+buttons()+'</div></main></article></div>','portrait18')
}
const quote18=str=>'<p class="line18">“'+str+'”</p>'
function talk18(id){
 const f=ledger18(),g=residents18[id]
 f.venue=g.venue;port18.v=g.venue;f.met[id]=1;save()
 let inquiry=neighbors18(id),file=files18[id],memory=verdict18(id)
 let present=ward18&&ward18.venue===g.venue&&nearWard18()===id
 const back=present?resumeWalk18:()=>board18(g.venue)
 let words=memory?.echo||(f.step[id]===-1&&history18(id))||g.greeting
 portrait18(id,'Contact '+numbers18(id)+' &nbsp; / &nbsp; '+g.role,quote18(words),()=>{
  let actions=inquiry.map(p=>{
   const k=p.id,n=f.step[k]
   return cardLine18(k,n===4?'Decide · '+p.title:p.steps[n].ask,()=>n===4?decision18(k):takeLead18(k,n,id),'bright18')
  }).join('')
  if(!inquiry.some(p=>p.id===id)){
   const open=unlocked18(id)
   actions+=cardLine18(id,(open?status18(id)+' · ':'On hold · ')+file.title,
    ()=>open&&f.step[id]<0?offer18(id):file18(id),open&&f.step[id]<0?'bright18':'')
  }
  if(id===20&&unlocked18(24)&&!inquiry.some(p=>p.id===24))actions+=cardLine18(id,'Dead mail · '+topic18(24),()=>file18(24),'bright18')
  return actions+returnActions18(id)+cardLine18(id,'Ask about life here &nbsp; · &nbsp; '+countBits18(f.heard[id])+' / 3',()=>ask18(id))+
   cardLine18(id,present?'Return to the room':'Find in 3D · '+venues18[g.venue],()=>present?resumeWalk18():walk18(g.venue,id,true))
 },back,'',g.bio)
}
function ask18(id,k=-1){
 const g=residents18[id],f=ledger18()
 if(k>=0){f.heard[id]|=1<<k;save()}
 const n=countBits18(f.heard[id])
 portrait18(id,'Off the record &nbsp; / &nbsp; '+n+' of 3',k<0?quote18(g.greeting):'<p class="faint18">Eli &nbsp; / &nbsp; '+g.questions[k][0]+'</p>'+quote18(g.questions[k][1]),
 ()=>g.questions.map(([q],a)=>cardLine18(id,(hasFlag18(f.heard[id],a)?'✓ &nbsp; ':'')+q,()=>ask18(id,a))).join('')+
 cardLine18(id,'Back to business',()=>talk18(id),'bright18'),()=>talk18(id),'',n===3?'Trust earned. A private hint is available in this resident’s case.':'Ask all three questions to get a private hint.')
}
function offer18(i){
 const p=files18[i],id=giver18(i)
 if(!unlocked18(i)||ledger18().step[i]!==-1)return file18(i)
 portrait18(id,'Commission '+numbers18(i)+' &nbsp; / &nbsp; '+credit18(i),
 (history18(i)?'<p class="faint18">'+history18(i)+'</p>':'')+quote18(p.offer),
 ()=>cardLine18(i,p.accept,()=>{accept18(i);port18.filter='Active';file18(i)},'bright18')+cardLine18(i,'Give me a minute.',()=>talk18(id)),()=>talk18(id),p.title)
}
function takeLead18(i,n,id){
 const p=files18[i],a=p.steps[n]
 if(!witness18(i,id,n))return file18(i)
 portrait18(id,'Evidence &nbsp; / &nbsp; '+(n+1)+' of '+p.steps.length,
 '<p class="faint18">Eli &nbsp; / &nbsp; '+a.ask+'</p>'+quote18(a.line)+'<p class="label18">Logged &nbsp; / &nbsp; '+a.item+'</p>',
 ()=>cardLine18(i,puzzleReady18(i)?'Examine evidence':task18(i),()=>next18(i),'bright18')+cardLine18(i,'Review case',()=>file18(i))+cardLine18(i,'Stay with '+residents18[id].name,()=>talk18(id)),
 ()=>talk18(id),p.title)
}
function next18(i){
 if(puzzleReady18(i))return puzzle18(i)
 if(!live18(i))return file18(i)
 follow18(i)
 if(ledger18().step[i]===4)return decision18(i)
 talk18(target18(i))
}
function decision18(i){
 if(ledger18().step[i]!==4)return file18(i)
 const p=files18[i],id=giver18(i)
 portrait18(id,'Decision &nbsp; / &nbsp; Saved on selection',
 '<p class="faint18">'+p.puzzle.success+'</p>'+quote18(p.dilemma),
 ()=>p.choices.map((c,k)=>cardLine18(i,c.label,()=>{if(rule18(i,k))outcome18(i);else file18(i)})).join('')+cardLine18(i,'Check the evidence first',()=>file18(i)),
 ()=>file18(i),p.title)
}
function outcome18(i){
 const a=verdict18(i),id=giver18(i),f=ledger18()
 port18.filter=openFiles18().length?'Active':filed18()===25?'Filed':'Available'
 let continuation=i<24&&i%4<2&&f.step[i+2]===-1
 portrait18(id,'Filed &nbsp; / &nbsp; +'+credit18(i),quote18(a.reply)+'<p class="label18">'+a.effect+'</p>',
 ()=> (continuation?cardLine18(i,'New lead · '+say18(i+2).name,()=>talk18(i+2),'bright18'):'')+
 (unlocked18(24)&&f.step[24]===-1?cardLine18(24,'Read the returned mail',signal18,'bright18'):'')+
 cardLine18(i,'More cases',()=>journal18(port18.filter))+
 cardLine18(i,'Residents',()=>board18(say18(i).venue)),()=>talk18(id),topic18(i))
}
