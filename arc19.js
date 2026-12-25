// Second Census. Each chapter commits to one source and one disposition.
// A desk action and a walk-up interview share the same state transition.
import chapters19 from './arc19.json'
const censusStart19=()=>[ [0],[-1,-1,-1],[0],[-1,-1,-1,-1],[15],[0] ]
const railMap19=[[[1,19],[2,1],[3,2]],[[6,1]],[[4,1],[5,2]],[[5,2]],[[6,3]],[[6,1]],[]]
const seaReef19=[3,12,13,16,21]
const seaLeg19=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1&&!seaReef19.includes(b)
const record19=()=>({phase:0,source:-1,choice:-1,miss:0,work:[]})
const census19=()=>s.census19??=chapters19.map(record19)
const entry19=()=>census19().findIndex(r=>r.phase!==4)
const inRange19=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const evidenceFits19=(i,w)=>{
 if(!Array.isArray(w)||w.length<1||w.length>9)return false
 if(i===0||i===5)return w.length===1&&inRange19(w[0],0,i?255:3)
 if(i===1||i===3)return w.length===(i===1?3:4)&&w.every(n=>inRange19(n,-1,w.length-1))
 if(i===2)return w[0]===0&&w.every((n,k)=>inRange19(n,0,6)&&(!k||railMap19[w[k-1]].some(p=>p[0]===n)))
 return w[0]===15&&w.every((n,k)=>inRange19(n,0,24)&&(!k||seaLeg19(w[k-1],n)))&&new Set(w).size===w.length
}
const evidenceValid19=(i,w)=>[
 ()=>w[0]===2,
 ()=>w.join()==='2,1,0',
 ()=>railTime19(w)===4&&w.at(-1)===6,
 ()=>w.join()==='2,0,3,1',
 ()=>w.includes(7)&&w.at(-1)===9,
 ()=>w[0]===154
][i]()
function normalizeArc19(v){
 const list=v.census19
 if(list===undefined)return
 function check(ok){if(!ok)throw Error('Invalid Second Census save')}
 check(Array.isArray(list)&&list.length===6)
 for(let i=0;i<6;i++){
  const r=list[i]
  check(r&&inRange19(r.phase,0,4)&&inRange19(r.miss,0,999)&&Array.isArray(r.work))
  check(r.phase===0||!i||list[i-1].phase===4)
  check(r.phase<2?r.source===-1&&r.miss===0&&!r.work.length:inRange19(r.source,0,1)&&evidenceFits19(i,r.work))
  check(r.phase<3||evidenceValid19(i,r.work))
  check(r.phase<4?r.choice===-1:inRange19(r.choice,0,i===5?2:1))
 }
}
function censusReferral19(){
 const x=s.census19?.[5]
 return x?.phase===4?[3,1,2][x.choice]:0
}
function tallyArc19(){
 const a=census19()
 return [0,1].map(n=>a.filter(r=>r.source===n).length)
}
function channelArc19(i,n){
 if(!i||census19()[i-1].choice===n)return true
 const id=chapters19[i].sources[n][0],f=ledger18()
 return f.heard[id]===7||f.step[id]>=5||parcels18.some((a,k)=>a.owner===id&&f.lost[k]===3)
}
function verdictArc19(i,n){
 if(!inRange19(n,0,chapters19[i].decisions.length-1))return false
 if(i<5||s.flight19?.broadcast===n)return true
 const [books,neighbors]=tallyArc19()
 const mail=ledger18().step[24]
 return [books>=3,neighbors>=3||mail===6,(books>=2&&neighbors>=2)||mail===5][n]
}
const badgeArc19=(id)=>'<img src="'+photo18(id)+'" alt=""><span><strong>'+residents18[id].name+'</strong><small>'+residents18[id].role+'</small></span>'
function linkArc19(i,id){
 const p=chapters19[i],r=census19()[i]
 if(r.phase===0&&id===p.lead[0])return 'Hear the complaint'
 if(r.phase===1&&p.sources.some(([k],n)=>k===id&&channelArc19(i,n)))return 'Take a statement'
 if(r.phase===3&&id===p.finder)return 'Report the finding'
 return ''
}
function arcContact19(id){
 if(!s.census19)return ''
 const i=entry19()
 if(i>=0&&linkArc19(i,id))return cardLine18(id,'Second Census · '+linkArc19(i,id),()=>meetArc19(i,id),'arcTalk19 bright18')
 const j=chapters19.findIndex(x=>x.finder===id)
 if(j>=0&&census19()[j].phase===4)return cardLine18(id,'Second Census · Revisit '+chapters19[j].title,()=>reportArc19(j),'arcTalk19')
 return ''
}
function recordArc19(id){
 const f=ledger18()
 f.met[id]=1;port18.v=f.venue=residents18[id].venue
 save()
}
function meetArc19(i,id){
 if(entry19()!==i||!linkArc19(i,id))return arc19()
 const p=chapters19[i],r=census19()[i]
 recordArc19(id)
 const go=()=>arc19(i)
 if(r.phase===0){
  portrait18(id,'Second Census &nbsp; / &nbsp; '+numbers18(i),quote18(p.lead[1]),()=>
   cardLine18(id,p.ask,()=>{
    if(entry19()===i&&r.phase===0){r.phase=1;save()}
    go()
   },'acceptArc19 bright18')+cardLine18(id,'I’ll be back.',go),go,p.title)
 }else if(r.phase===1){
  const n=p.sources.findIndex(x=>x[0]===id),src=p.sources[n]
  r.phase=2;r.source=n;r.work=censusStart19()[i];save()
  portrait18(id,'Second Census &nbsp; / &nbsp; '+(n?'Private account':'Official record'),quote18(src[2]),()=>
   cardLine18(id,'Work the evidence',go,'bright18')+cardLine18(id,'Read the file',()=>arc19(i,true)),go,src[1],p.record)
 }else{
  const why=['Three official records','Three private accounts or a sealed platform file','Two of each source or a platform broadcast']
  portrait18(id,'Second Census &nbsp; / &nbsp; Saves on selection','<p class="label18">'+p.resolution+'</p>'+quote18(p.dilemma),()=>
   p.decisions.map((c,k)=>verdictArc19(i,k)?
    cardLine18(id,c[0],()=>resolveArc19(i,k),'decideArc19 decideArc19-'+k):
    '<div class="lockedArc19"><small>'+c[0]+'</small><br>Requires '+why[k].toLowerCase()+'.</div>').join('')+
   cardLine18(id,'Review the file',go),go,p.title,i===5&&s.hearing?.verdict?'Your existing court order stays in effect.':'')
 }
}
function resolveArc19(i,n){
 if(i!==entry19()||i<0||census19()[i].phase!==3||!verdictArc19(i,n))return false
 const r=census19()[i],d=state()
 r.choice=n;r.phase=4
 d.credits=Math.min(10000,d.credits+6)
 if(i===5)d.xp=Math.min(10000,d.xp+1)
 save();reportArc19(i);return true
}
function reportArc19(i){
 const r=census19()[i],p=chapters19[i]
 if(r.phase!==4)return arc19()
 const c=p.decisions[r.choice],id=p.finder
 const note=i===5&&s.hearing?.verdict?'A signed order stands. The new evidence is added to its record.':c[2]
 portrait18(id,'Second Census &nbsp; / &nbsp; Filed',quote18(c[1])+'<p class="label18">'+note+'</p>',()=>
  cardLine18(id,i<5?'Open the next lead':'Read the forwarding slip',()=>arc19(i<5?i+1:i),'bright18')+
  cardLine18(id,'Return to residents',()=>board18(residents18[id].venue)),()=>arc19(i),p.title,p.next[r.choice])
}
function arcPeople19(i,id,open,label){
 const c=residents18[id]
 const controls=open?
  btn(label,()=>meetArc19(i,id),'giveArc19 giveArc19-'+id+' gold18')+btn('Walk in 3D',()=>walk18(c.venue,id),'walkArc19'):
  btn('Ask personal questions',()=>ask18(id),'restoreArc19')
 return '<section class="contactArc19"><div>'+badgeArc19(id)+'</div><div>'+controls+'</div></section>'
}
const railTime19=w=>w.slice(1).reduce((sum,n,j)=>sum+railMap19[w[j]].find(a=>a[0]===n)[1],0)
function challengeArc19(i,r){
 const w=r.work
 const redraw=next=>{
  if(i!==entry19()||r.phase!==2||!evidenceFits19(i,next))return
  r.work=next;save();arc19(i,false,'')
 }
 const choose=(k,v)=>{const a=[...w];a[k]=v;redraw(a)}
 const undo=()=>redraw(w.slice(0,-1))
 const change=(title,sub,body)=>'<h3>'+title+'</h3><p>'+sub+'</p>'+body
 const button=(label,fn,k,on=false)=>btn(label,fn,'pArc19 pArc19-'+k+(on?' on18':''))
 const assigns=(rows,cols)=>'<div class="routeArc19">'+rows.map((row,k)=>'<div><small>'+row+'</small>'+cols.map((c,v)=>button(c,()=>choose(k,v),k+'-'+v,w[k]===v)).join('')+'</div>').join('')+'</div>'
 switch(i){
  case 0:{
   const floors=[1,2,3,4,5,6,7]
   const trace=(title,marks,dx)=>'<div><small>'+title+'</small>'+floors.map(n=>'<span class="'+(marks.includes(n-dx)?'hotArc19':'')+'">'+n+'</span>').join('')+'</div>'
   return change('Line up the heat marks','Move the tracing until all three burns match the meter. Floor numbers rise from left to right.',
    '<div class="traceArc19">'+trace('Meter',[3,5,6],0)+trace('Tracing',[1,3,4],w[0])+'</div><div class="keysArc19">'+button('← Down',()=>choose(0,Math.max(0,w[0]-1)),'down')+'<strong>+'+w[0]+' floors</strong>'+button('Up →',()=>choose(0,Math.min(3,w[0]+1)),'up')+'</div>')
  }
  case 1:return change('Reconnect the switchboard','Choose a destination for each lead. Every line goes to a different room.',
   assigns(['Left · brass','Center · amber','Right · blue'],['Rooms','Kitchen','Piano']))
  case 2:{
   const stops=['East gate','Express','Service bridge','Platform six','Lift','Mail cart','Red door']
   const end=w.at(-1),time=railTime19(w)
   return change('Follow the crate','Find a four-minute trip from the east gate to the red door. Each connection adds to the running time.',
    '<p class="routeRead19">'+w.map(n=>stops[n]).join(' → ')+'<br><strong>'+time+' / 4 min</strong></p>'+
    '<div class="keysArc19">'+railMap19[end].map(([j,cost])=>button(stops[j]+' · +'+cost+' min',()=>redraw([...w,j]),j)).join('')+
    (w.length>1?button('Undo',undo,'undo'):'')+'</div>')
  }
  case 3:return change('Restore the ambulance runs','Each ambulance brought three people. Assign its rack to the first unused pass after it arrived. Each rack can be counted once.',
   '<p class="routeRead19">Rack A &nbsp; 00:14 &nbsp; / &nbsp; B &nbsp; 00:42<br>Rack C &nbsp; 00:03 &nbsp; / &nbsp; D &nbsp; 00:29</p>'+
   assigns(['00:10','00:20','00:30','00:45'],['A','B','C','D'])+'<p class="arcDim19">'+3*new Set(w.filter(n=>n>=0)).size+' people accounted for &nbsp; / &nbsp; 48 billed</p>')
  case 4:{
   const keys={15:'Boat',7:'Wire',9:'Lens',12:'Wreck',13:'Grate'}
   return change('Pilot the launch','Move one square at a time. Pick up the wire north of the wreck and follow it to the lens in eight moves or fewer.',
    '<div class="seaArc19">'+Array.from({length:25},(_,n)=>{
     const on=w.includes(n),text=keys[n]||(on?w.indexOf(n):'·')
     const canMove=w.length<9&&w.at(-1)!==9&&seaLeg19(w.at(-1),n)&&!on
     return canMove?button(text,()=>redraw([...w,n]),n):'<span class="'+(on?'wakeArc19':seaReef19.includes(n)?'barArc19':'')+'">'+text+'</span>'
    }).join('')+'</div><div class="keysArc19"><strong>'+ (w.length-1)+' / 8 moves</strong>'+(w.length>1?button('Undo',undo,'undo'):'')+'</div>')
  }
  case 5:{
   const tracks=['North quay','Nell Ames','Launch two','Unit seven','Clear by','Keep clear','Blue lamp','Daybreak']
   const ticks=[0,2,5,6]
   return change('Isolate the clearance clerk','Keep every section of the clearance roll. A gold dash marks an audible tick at the head of a section.',
    '<div class="tapeArc19">'+tracks.map((text,k)=>{
     const bars=Array.from({length:18},(_,j)=>'<i style="height:'+(15+Math.round(82*Math.abs(Math.cos((k+2)*j*1.71))))+'%"></i>').join('')
     return button('<span class="'+(ticks.includes(k)?'pulseArc19':'')+'">'+bars+'</span>'+text,()=>choose(0,w[0]^(1<<k)),k,!!(w[0]&(1<<k)))
    }).join('')+'</div><p class="arcDim19">Keep &nbsp; / &nbsp; '+(tracks.filter((_,k)=>w[0]&(1<<k)).join(' · ')||'Select a section')+'</p>')
  }
 }
}
function inspectArc19(i){
 const r=census19()[i]
 if(i!==entry19()||r.phase!==2)return false
 if(evidenceValid19(i,r.work)){r.phase=3;save();arc19(i);return true}
 r.miss=Math.min(999,r.miss+1)
 save();arc19(i,false,'Check the record and try again.');return false
}
const hintsArc19=[
 'The first burn sits over floor one. The first hot pipe is on floor three.',
 'The brass plug goes to the piano. The blue plug goes to the guests.',
 'Take the service bridge. The mail cart reaches the red door in one minute.',
 'Use arrival times from earliest to latest. Rack C arrived first.',
 'Start by going north, then east. Pass directly above the wreck before approaching the lens.',
 'Leave out every section with a gold dash. Four fragments remain.'
]
function arcWork19(i,review,warning){
 const p=chapters19[i],r=census19()[i],who=residents18[p.lead[0]],giver=p.lead[0]
 const name=id=>residents18[id].name
 const label='<small class="stageArc19">'+['01 &nbsp; / &nbsp; Meet the resident','02 &nbsp; / &nbsp; Choose a source','03 &nbsp; / &nbsp; Test the evidence','04 &nbsp; / &nbsp; Make a decision','Filed &nbsp; / &nbsp; '+p.title][r.phase]+'</small>'
 const last=i?chapters19[i-1].next[census19()[i-1].choice]:''
 const first='<h3>'+who.name+'</h3><p>'+p.hook+'</p>'+(last?'<p class="label18">'+last+'</p>':'')
 if(r.phase===0)return label+first+arcPeople19(i,giver,true,'Interview')+'<p class="arcDim19">Each file pays ₵6. Complete six to earn a skill point.</p>'
 if(r.phase===1)return label+'<h3>'+p.ask+'</h3><p>'+p.record+'</p><p class="arcDim19">One statement goes on file. Your last decision opens one door. A personal favor can open the other.</p>'+
  p.sources.map(([id,title],n)=>{
   const open=channelArc19(i,n)
   return '<article class="branchArc19"><small>'+(n===0?'Official record':'Private account')+' &nbsp; · &nbsp; '+title+'</small>'+
    arcPeople19(i,id,open,'Take statement')+(open?'':'<p class="arcDim19">Earn access by asking all three personal questions, finishing this resident’s case or returning their property.</p>')+'</article>'
  }).join('')
 if(r.phase===2&&!review){
  const hint=r.miss>=2||ledger18().heard[giver]===7
  return label+challengeArc19(i,r)+(warning?'<p class="wrong18" role="alert">'+warning+'</p>':'')+
   '<div class="keysArc19">'+btn('Check evidence',()=>inspectArc19(i),'checkArc19 gold18')+
   btn('Reset',()=>{if(r.phase===2){r.work=censusStart19()[i];save();arc19(i)}},'resetArc19')+
   btn('Read file',()=>arc19(i,true),'logArc19')+'</div>'+
   (hint?'<p class="label18">'+hintsArc19[i]+'</p>':'<p class="arcDim19">Two missed checks or three private questions unlock a hint.</p>')
 }
 if(review){
  return label+'<h3>Interview log</h3><p><small>'+who.name+'</small></p>'+quote18(p.lead[1])+'<p><small>'+name(p.sources[r.source][0])+'</small></p>'+quote18(p.sources[r.source][2])+
   '<div class="keysArc19">'+btn('Return to file',()=>arc19(i),'gold18')+'</div>'
 }
 if(r.phase===3)return label+'<h3>Finding</h3><p>'+p.resolution+'</p>'+arcPeople19(i,p.finder,true,'Report back')+
  '<p class="arcDim19">Your decision is saved when you choose it.'+(i===5?' Three official sources secure an audit. Three private sources secure family access. Two of each support a broadcast.':'')+'</p>'+btn('Interview log',()=>arc19(i,true))
 const c=p.decisions[r.choice]
 const end=i===5
 return label+'<h3>'+c[0]+'</h3><p>'+p.resolution+'</p><p class="label18">'+(end&&s.hearing?.verdict?'A court order is already on file. The clerk attaches the new record without changing that order.':c[2])+'</p>'+
  (end?'<small>Forwarding slip &nbsp; / &nbsp; Hold for tomorrow</small>':'')+'<p>'+p.next[r.choice]+'</p>'+
  (end?'<p class="arcDim19">The court still requires three separate record comparisons in The Borrowed Hour. Filed orders are final.</p>':'')+
  '<div class="keysArc19">'+(end?btn('Residents',()=>board18(port18.v),'gold18'):btn('Next file →',()=>arc19(i+1),'gold18'))+
  btn('Revisit '+name(p.finder),()=>reportArc19(i))+btn('Interview log',()=>arc19(i,true))+'</div>'
}
function arc19(index,review=false,warning=''){
 const q=census19(),next=entry19(),last=next<0?5:next
 const i=inRange19(index,0,last)?index:last
 const p=chapters19[i],r=q[i],f=ledger18(),active=r.phase===2&&!review
 const [books,neighbors]=tallyArc19()
 const leg=p.legacy,remember=leg[f.step[leg[0]]-4]
 page18('census',review?()=>arc19(i):()=>board18(port18.v))
 const nav=q.map((x,k)=>{
  const tab='<b>'+numbers18(k)+'</b><span>'+(k>last?'Sealed':chapters19[k].title)+'</span>'
  return k>last?'<div>'+tab+'</div>':btn(tab,()=>arc19(k),'fileArc19 '+(k===i?'openArc19':x.phase===4?'oldArc19':''))
 }).join('')
 const photo='<div class="artArc19"><img alt="" src="'+arcImage19(i)+'"><div><small>'+venues18[p.venue]+' &nbsp; / &nbsp; '+numbers18(i)+'</small><h2>'+p.title+'</h2></div></div>'
 const source=r.phase>=2?p.sources[r.source]:null
 const transcript=source?'<blockquote><small>'+residents18[source[0]].name+' &nbsp; / &nbsp; '+source[1]+'</small><p>“'+source[2]+'”</p></blockquote>':''
 const note=remember&&f.step[leg[0]]>=5?'<div class="memoArc19"><small>From '+topic18(leg[0])+'</small><p>'+remember+'</p></div>':''
 const counts='<div class="scoreArc19"><span>'+books+' official</span><span>'+neighbors+' private</span><span>'+(next<0?6:next)+' / 6 filed</span></div>'
 const info=photo+(active?transcript:note)+(active?'':transcript)+counts
 set18(header18('census')+'<main class="arc19"><header><h2>Second Census</h2><small>South Port &nbsp; / &nbsp; Housing inquiry</small></header>'+
  '<nav>'+nav+'</nav><div class="spreadArc19"><aside>'+info+'</aside><article>'+arcWork19(i,review,warning)+'</article></div></main>','arcView19')
}
