function rail22(){
 const p=s.crossing22
 return '<section class="rail22">'+btn('<small>SLATE WHARF &nbsp; / &nbsp; '+(!p?'NEW':p.end>=0?'FILED':p.step+' OF 6')+'</small><b>The Last Crossing</b><span>↗</span>',crossingStart22,'crossing22')+
 btn('Wardrobe',()=>wardrobe22(0),'wardrobe22')+btn('Landing · '+(s.direct22?'Direct':'On foot'),()=>{s.direct22=!s.direct22;save();intro()},'pref22')+'</section>'
}
function wardrobe22(k){
 acts=[]
 ui.innerHTML='<section class="atelier22"><img alt="Costume reference" src="'+prints22[k+12]+'"><article><small>COSTUME STUDIES &nbsp; / &nbsp; 0'+(k+1)+'</small><h2>'+leads21[k].name+'</h2><p>'+venueNames21[k]+'</p>'+
 leads21.map((n,i)=>btn('0'+(i+1)+' &nbsp; '+n.name,()=>wardrobe22(i),k===i?'selected22':'')).join('')+btn('Back to title',intro,'back22')+'</article></section>'
}
function walkHud22(){
 const r=sky19,w=r.walk22,p=log22(),k=w.k
 w.focus=false;w.voice?.pause();w.voice=w.track=null;w.drag=null;acts=[]
 if(r.quietUI){ui.innerHTML='';return}
 const home=w.main&&p.step===k
 const next=p.step<6?venueNames21[p.step]:'Slate Wharf'
 const flight=!home&&p.step<6
 const goal=home?p.heard?4:3:flight?0:-1
 const labels=['Board Petrel',location21(w.d),'Tower lobby',residents18[w.id].name,'Beacon']
 const obj=p.end>=0?'Filed · '+endings22[p.end][0]:p.step===6?'K  ·  Choose a relief crew':flight?'Next stop · '+next:p.heard?'Tune the beacon':'Interview '+labels[3]
 const pins=labels.map((label,i)=>btn('<i>'+(i+1)+'</i>'+label+'<span>'+(i===w.near?'E':i===w.to?'…':i===goal?'◆':'')+'</span>',()=>guide22(i),'pin22 pin22_'+i+(i===goal||i===w.to?' selected22':''))).join('')
 ui.innerHTML='<section class="walk22"><aside><small>'+skyKey19(w.d.ix,w.d.iz)+' &nbsp; / &nbsp; ARRIVALS</small><h2>'+w.d.name+'</h2><p>'+obj+'</p>'+pins+
 (flight?btn('Fly to '+next,()=>guide22(0,p.step),'next22'):'')+btn('Crossing log &nbsp; · &nbsp; K',journal22,'log22')+'</aside>'+
 (w.to>=0?'<strong>Walking to '+labels[w.to]+' &nbsp; · &nbsp; WASD to take over</strong>':w.near>=0?btn('E &nbsp; '+(w.near===3?'Interview ':w.near===4?'Tune ':'')+labels[w.near],()=>interact22(w.near),'use22'):'')+
 '<footer>WASD &nbsp; Walk &nbsp; / &nbsp; Shift &nbsp; Run &nbsp; / &nbsp; Drag or Z C &nbsp; Look &nbsp; / &nbsp; H &nbsp; Hide &nbsp; / &nbsp; Esc &nbsp; Title</footer>'+btn('Exit',skyExit19,'exit22')+'</section>'
 const el=ui.querySelector('.walk22')
 el.onpointerdown=e=>{if(!e.target.closest('button,aside')){el.setPointerCapture(e.pointerId);w.drag=[e.clientX,e.clientY,w.yaw,w.tilt]}}
 el.onpointermove=e=>{if(w.drag){const [x,y,h,v]=w.drag;w.yaw=turn17(h+(e.clientX-x)*.006);w.tilt=clamp(v+(e.clientY-y)*.008,-.94,2.7)}}
 el.onpointerup=el.onpointercancel=()=>w.drag=null
}
function card22(label,head,body,actions,voice=null,picture=-1,talk=false){
 const w=sky19.walk22
 keys={};w.focus=talk?'talk':'card';w.route=[];w.to=-1;w.drag=null
 w.voice?.pause();w.voice=w.track=null
 if(voice&&!s.mute15){
  const [id,text]=voice,row=spoken19[id][text]
  if(talk)w.track=row
  const clip=w.voice=new Audio('data:audio/mpeg;base64,'+row[0])
  clip.volume=look19.volume;clip.play().catch(()=>{})
 }
 ui.innerHTML='<section class="overlay22 '+(talk?'talk22':'')+'"><article>'+
 (picture>=0?'<img alt="Recovered evidence" src="'+prints22[picture]+'">':'')+
 '<div><small>'+label+'</small><h2>'+head+'</h2><p>'+body+'</p><nav>'+actions+btn('Back to deck · Esc',walkHud22,'back22')+'</nav></div></article></section>'
}
function signalDesk22(follow=false){
 const w=sky19.walk22,k=w.k,[id,title,line,hint]=crossing22[k],p=log22()
 acts=[]
 if(!w.main){
  return localRelay22(false)
 }
 if(p.step<k){
  return card22('LOST SIGNALS',residents18[id].name,'Your clearance ends at '+venueNames21[p.step]+'. Bring me the return call from that stop.',btn('Open crossing log',journal22),'',-1,true)
 }
 const active=p.step===k
 if(active){p.heard=true;if(follow)p.note=true;save()}
 const text=follow?hint:line
 const actions=(!follow?btn('Ask about the channel',()=>signalDesk22(true),'question22'):'')+
 (active?btn('Walk to beacon',()=>{walkHud22();guide22(4)},'tobeacon22'):btn('Open log',journal22))
 card22('LOST SIGNALS &nbsp; / &nbsp; '+title,residents18[id].name,text,actions,[id,text],-1,true)
}
function channels22(fn){
 return [1,2,3,4,5].map(n=>btn('CH '+n,()=>fn(n),'ch22_'+n)).join('')
}
function tune22(n=0){
 const w=sky19.walk22,p=log22(),k=w.k,[id,title,line,hint,reply,answer]=crossing22[k]
 acts=[]
 if(!w.main)return localRelay22(true,n)
 if(p.step!==k||!p.heard)return card22('BEACON &nbsp; / &nbsp; LOCKED',title,p.step===k?'Get the call sign from '+residents18[id].name+' at Lost Signals.':'This channel is outside the active search.',p.step===k?btn('Walk to Lost Signals',()=>{walkHud22();guide22(3)}):btn('Open crossing log',journal22))
 if(n===answer){
  p.step++;if(p.note)p.notes++
  p.note=p.heard=false;save();return recovered22(k,true)
 }
 if(n){p.miss=Math.min(600,p.miss+1);save()}
 const noise=n?(n<answer?'Signal above CH '+n:'Signal below CH '+n)+' &nbsp; · &nbsp; ':''
 card22('RETURN SIGNAL &nbsp; / &nbsp; 0'+(k+1),title,(p.note?hint:'The carrier breaks through for a moment. Choose a band or ask the witness for a clue.')+'<br><b>'+noise+'Find the return channel</b>',channels22(tune22)+(!p.note?btn('Return to witness',()=>{walkHud22();guide22(3)}):''),null,18+k)
}
function recovered22(k,play=false){
 const p=log22(),row=crossing22[k],w=sky19.walk22
 acts=[]
 let action=p.step<6?btn('Fly to '+venueNames21[p.step],()=>{walkHud22();guide22(0,p.step)},'forward22'):btn('Relief call',relief22,'relief22')
 if(w.main&&w.k===p.step)action=btn('Find the witness',()=>{walkHud22();guide22(3)})
 card22('INEZ WARD &nbsp; / &nbsp; CH '+row[5],row[1],row[4],action+btn('Replay',()=>recovered22(k,true)),play?[20,row[4]]:null,18+k)
}
function journal22(){
 const p=log22(),w=sky19.walk22
 acts=[]
 const list=crossing22.slice(0,p.step).map((row,k)=>btn('0'+(k+1)+' · '+row[1],()=>recovered22(k))).join('')
 const lead=p.step===6?btn('Relief call',relief22,'relief22'):w.main&&w.k===p.step?btn(p.heard?'Find beacon':'Find witness',()=>{walkHud22();guide22(p.heard?4:3)}):btn('Fly to '+venueNames21[p.step],()=>{walkHud22();guide22(0,p.step)},'forward22')
 card22('CROSSING LOG &nbsp; / &nbsp; '+p.step+' OF 6','The Last Crossing','The crew at Slate Wharf walked out a month ago. Someone is still paying to cross.<br><b>'+p.notes+' signed statements &nbsp; / &nbsp; '+p.scans+' local relays</b><br>Ask each witness about the channel before you transmit. Six statements let you open a joint line.',lead+list)
}
function relief22(){
 const p=log22()
 acts=[]
 if(p.step!==6)return journal22()
 if(p.end>=0)return card22('FILED &nbsp; / &nbsp; INEZ WARD',endings22[p.end][0],endings22[p.end][1],btn('Open log',journal22),[20,endings22[p.end][1]])
 const choices=endings22.map(([title],i)=>i===2&&p.notes!==6?'':btn(title,()=>{
  if(p.end>=0)return
  p.end=i;state().credits=Math.min(10000,state().credits+30);save();relief22()
 },'relief22_'+i)).join('')
 card22('SLATE WHARF &nbsp; / &nbsp; '+p.notes+' STATEMENTS','The relief shift','Send a cutter now and turn over the keys, or give the pilots time to work off the record.'+(p.notes===6?' Every witness has agreed to go on air. You can connect the two crews.':' The joint line needs six signed statements.'),choices)
}
// A fixed 32-bit district register prevents unlimited rewards and unbounded save growth.
function localRelay22(beacon,n=0){
 const w=sky19.walk22,p=log22(),band=w.bearing,i=dockSeed19(w.d.ix,w.d.iz,998)%32
 const key=1<<i,heard=!!(s.bands22&key)
 acts=[]
 if(!beacon)w.local=true
 let body=heard?'The crew on this circuit has already checked in.':!beacon?'The night crew needs a radio check. Listen for '+band+' short beeps. Match that number at the beacon.':!w.local?'Ask the duty officer at Lost Signals which channel to use.':n?'Only static. Try the call sign again.':'Select the channel the duty officer gave you.'
 if(!heard&&beacon&&w.local&&n===band){
  s.bands22=(s.bands22|key);p.scans++;state().credits=Math.min(10000,state().credits+4);save()
  body='The green lights come on down the line. Crew accounted for. +₵4'
 }
 const actions=heard||s.bands22&key?btn('Crossing log',journal22):beacon&&w.local?channels22(a=>localRelay22(true,a)):btn(beacon?'Find officer':'Walk to beacon',()=>{walkHud22();guide22(beacon?3:4)})
 card22('LOCAL NETWORK &nbsp; / &nbsp; CIRCUIT '+(i+1),w.d.name,body,actions,null,-1,!beacon)
}
