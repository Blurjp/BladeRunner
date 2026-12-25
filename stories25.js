const photo25=i=>'<img class="image24" alt="Photographic record" src="'+frames25[i]+'">'
const title25=k=>case25(k)[0],tuned25=k=>!!(state25().tuned&(1<<k))
const places25=r=>[...workers24.slice(r.k*2,r.k*2+2).map(w=>w.crew[0]),'Shortwave','Belongings',r.road.disabled?'Breakers':'Pilot desk']
const pair25=(a,k)=>(a.heard>>(k*2)&3)===3
function objective25(k){
 const a=state25()
 if(a.cases[k]>=0)return 'Transmission logged. Open the file to continue.'
 if(tuned25(k))return 'Examine the recovered photograph.'
 if(pair25(a,k))return 'Tune the shortwave to the two numbers.'
 return 'Ask both passengers for a number.'
}
function deckHud25(hide=false){
 const r=port24,k=r.k,a=state25()
 halt24(r);acts=[];r.near=-1;r.spin=0
 const nav=places25(r).map((name,i)=>{
  const done=i<2?a.heard&(1<<(2*k+i)):i===2?tuned25(k):false
  return button24('aim'+i,'<small>0'+(i+1)+'</small> '+name+(done?' &nbsp; ✓':''),()=>aim25(i))
 }).join('')
 const exit=r.road.disabled?'Breakers · R':(!r.open25&&r.road.dist>=740)?(r.serial25?'File · J':'Disembark · B'):'Helm · B'
 stage24('cabin',hide?'':'<header><aside>'+lineIcon24(portInfo24(k)[2]+' &nbsp; / &nbsp; '+title25(k))+'<div id="meter25"></div></aside><span>'+button24('journal','File · J',log25)+button24('pilot',exit,helm25,true)+'</span></header><footer><div id="near25"></div><div class="route25">'+nav+'</div><p>'+objective25(k)+'</p><small>WASD walk &nbsp; / &nbsp; Drag to look &nbsp; / &nbsp; E interact &nbsp; / &nbsp; H hide</small></footer>')
 r.hidden=hide
 const el=ui.querySelector('.cabin24')
 el.onpointerdown=e=>{if(!e.target.closest('button')){r.drag=[e.clientX,e.clientY,r.yaw,r.tilt];el.setPointerCapture(e.pointerId)}}
 el.onpointermove=e=>{
  if(!r.drag)return
  r.auto=-1;r.yaw=turn17(r.drag[2]+(e.clientX-r.drag[0])*.006)
  r.tilt=clamp(r.drag[3]+(e.clientY-r.drag[1])*.0028,-.39,.27)
 }
 el.onpointerup=el.onpointercancel=()=>r.drag=null
}
function interact25(n){
 const r=port24
 r.auto=-1;r.focus=n;r.pace=0
 if(n<2)return talk25(n)
 if(n===2)return tune25()
 if(n===3)return object25(r.deck25.side)
 return r.road.impact.health<100?service25():helm25()
}
function talk25(m){
 const r=port24,{k,d}=r,a=state25(),j=k*2+m,b=1<<j,v=voice25(j),f=case25(k)
 const [name,role]=workers24[j].crew
 r.focus=m;acts=[]
 const ask=(i,field)=>{
  a[field]|=b;save()
  say24((i===1?[[42+j,v[0]]]:[]).concat([[42+j,v[i]]]),()=>talk25(m))
 }
 let opts=button24('ask',a.heard&b?'Repeat the number':f[m+1],()=>ask(1,'heard'),!(a.heard&b))
 if(a.heard&b)opts+=button24('aside',a.private&b?'Hear the confidence again':'Stay a little longer',()=>ask(2,'private'))
 if(tuned25(k))opts+=button24('show','Show the photograph',()=>say24([[42+j,v[3]]],()=>talk25(m)))
 if(a.cases[k]!==-1)opts+=button24('result','Ask about the transmission',()=>say24([[42+j,v[4+a.cases[k]]]],()=>talk25(m)))
 if(k<=d.reached){
  const calls=pages24.calls
  if(d.jobs[j]===0)opts+=button24('take','Carry the '+calls[j][1].toLowerCase(),()=>{
   d.jobs[j]=1;save();say24([[42+j,calls[j][2]]],()=>talk25(m))
  })
  if(d.jobs[j]===2)opts+=button24('return','Confirm delivery',()=>{
   d.jobs[j]=3;save();say24([[42+j,calls[j][3]]],()=>talk25(m))
  })
  d.jobs.forEach((v,i)=>{
   if(v===1&&target24(i)===j)opts+=button24('give'+i,'Hand over '+calls[i][1],()=>{
    d.jobs[i]=2;save();say24([[42+j,calls[i][5]]],()=>talk25(m))
   },true)
  })
 }
 opts+=button24('other','Speak to '+workers24[2*k+1-m].crew[0],()=>{deckHud25();aim25(1-m)})
 if(pair25(a,k))opts+=button24('radio','Go to the receiver',()=>{deckHud25();aim25(2)},!tuned25(k))
 sheet24('talk',role,name,'<p>'+(a.heard&b?v[1]:v[0])+'</p>'+((a.private&b)?'<small>Off the record</small>':''),opts,deckHud25)
}
function object25(side){
 const r=port24,q=r.deck25,j=2*r.k+side,a=pages24.calls[j];acts=[]
 r.spin=0;q.side=side
 sheet24('token',workers24[j].crew[0]+' &nbsp; / &nbsp; Personal effects',a[1],'<p>'+a[2]+'</p><small>Drag to turn</small>',
 button24('flip','Open / close',()=>{q.flip=!q.flip;r.sfx.hit('switch')},true)+button24('reverse','Turn over',()=>r.spin+=Math.PI)+button24('swap','Inspect '+pages24.calls[2*r.k+1-side][1],()=>object25(1-side)),deckHud25)
 dragItem24()
}
function twist25(i,n){
 const r=port24,q=r.deck25
 q.knobs[i]=(q.knobs[i]+n+10)%10;r.sfx.hit('switch')
 ui.querySelector('#dial'+i).textContent=q.knobs[i];ui.querySelector('#distress25').textContent=''
}
function tune25(){
 const r=port24,k=r.k,a=state25(),q=r.deck25,f=case25(k)
 if(tuned25(k))return record25()
 acts=[]
 const digits=[0,1].map(m=>{
  const j=k*2+m
  return '<p class="soft24">'+workers24[j].crew[0]+' &nbsp; / &nbsp; '+(a.heard&(1<<j)?voice25(j)[1]:'No statement')+'</p><div class="knob25">'+button24('down'+m,'−',()=>twist25(m,-1))+'<strong id="dial'+m+'">'+q.knobs[m]+'</strong>'+button24('up'+m,'+',()=>twist25(m,1))+'</div>'
 }).join('')
 const lock=()=>{
  const error=ui.querySelector('#distress25')
  if(!pair25(a,k)){error.textContent='Find both witnesses first.';return}
  if(q.knobs.some((x,i)=>x!==+f[3+i])){r.sfx.hit('blinds');error.textContent='Static. Listen for the counts in each statement.';return}
  a.tuned|=1<<k;save();r.sfx.hit('photo')
  say24([0,1].map(i=>[42+k*2+i,voice25(k*2+i)[3]]),record25)
 }
 sheet24('tune','Two channels &nbsp; / &nbsp; '+two24(k),'Shortwave',digits+'<p id="distress25">Set one digit per voice.</p>',button24('lock','Receive photograph',lock,true)+button24('fix','Service panel',service25),deckHud25)
}
function service25(){
 const r=port24,w=r.road,h=w.impact.health
 const order=[[2,1,3],[1,3,2],[3,2,1],[2,3,1],[3,1,2],[1,2,3]][(r.k+w.impact.events)%6]
 let next=0;acts=[]
 const press=i=>{
  if(h===100||next>=3)return
  const ok=i===order[next];next=ok?next+1:0;r.sfx.hit(ok?'switch':'blinds')
  const el=ui.querySelector('#circuits25')
  if(next<3){el.textContent=ok?'Closed '+next+' of 3':'Interlock tripped. Start again.';return}
  w.impact.repair();w.disabled=false;w.held=false;w.paused=!r.open25&&w.dist>=740
  r.sfx.hit('box');service25()
 }
 let opts=h<100?'<div class="knob25">'+[1,2,3].map(i=>button24('wire'+i,'0'+i,()=>press(i))).join('')+'</div>':''
 opts+=button24('bridge','Pilot desk',helm25,h===100)
 sheet24('service','Power bus &nbsp; / &nbsp; '+portInfo24(r.k)[2],'Hull '+Math.ceil(h)+'%','<p>'+(h===100?'Circuits stable. All systems online.':'Close the breakers in this order.')+'</p>'+(h<100?'<h2>'+order.join(' → ')+'</h2><p id="circuits25">Ready</p>':''),opts,deckHud25)
}
function record25(){
 const r=port24,a=state25(),k=r.k,f=case25(k),v=a.cases[k]
 acts=[]
 function send(i){
  if(a.cases[k]!==-1)return
  a.cases[k]=i;save()
  say24([[42+2*k,voice25(k*2)[4+i]],[43+2*k,voice25(k*2+1)[4+i]],[20,broadcast25[5+k]]],log25)
 }
 const btns=v<0?button24('public',f[5],()=>send(0),true)+button24('local',f[6],()=>send(1)):button24('return','Open file',log25,true)
 sheet24('proof','Recovered &nbsp; / &nbsp; '+two24(k),f[0],photo25(6+k)+'<p>'+f[7]+'</p><p class="soft24">'+(v<0?f[8]:f[5+v])+'</p>',btns+button24('photo','Enlarge',()=>{acts=[];r.close=record25;stage24('lightbox',photo25(6+k)+button24('close','Close · Esc',record25))}),deckHud25)
}
function available25(a,n){
 return n===0?total24(a.cases,0)>=3:n===1?true:total24(a.cases,1)>=3&&a.private.toString(2).split('1').length>6
}
function sign25(){
 const a=state25(),v=a.end,labels=['Petition for a public line','Place the negatives in trust','Send the keys back']
 acts=[]
 const choose=i=>{
  if(a.end>=0||!available25(a,i))return
  a.end=i;save()
  say24([[20,broadcast25[2+i]]],sign25)
 }
 let b=''
 if(v<0)labels.forEach((t,i)=>{if(available25(a,i))b+=button24('send'+i,t,()=>choose(i),i===1)})
 else b+=button24('resume','Return to South Port',leave24,true)
 const copy=v<0?'<p>'+broadcast25[11]+'</p><p class="soft24">A petition needs three public records. Returning the keys takes three private records and six personal conversations.</p>':photo25(12+v)+'<p>'+broadcast25[2+v]+'</p>'
 sheet24('proof','Between Stations &nbsp; / &nbsp; Night desk',v<0?'Who keeps the route?':labels[v],copy,b,log25)
}
function serialDock25(i){
 const r=port24
 dock24(i,false);board25(r,true);save()
}
function log25(){
 const r=port24,k=r.k,a=state25(),n=6-total24(a.cases,-1),v=a.cases[k]
 acts=[]
 let opts=button24('floor','Walk the cabin',deckHud25,!tuned25(k))
 if(tuned25(k))opts+=button24('review','View photograph',record25,v<0)
 if(n===6){
  opts+=button24('report',a.end<0?'Call the night desk':'Read the reply',()=>a.end<0?say24([[20,broadcast25[11]]],sign25):sign25(),true)
 }
 if(r.serial25){
  if(v>=0&&n!==6)opts+=button24('onward','Next passage',()=>serialDock25(a.cases.indexOf(-1)),true)
  opts+='<div class="row24">'+a.cases.map((x,i)=>x>=0||i===a.cases.indexOf(-1)?button24('chapter'+i,two24(i)+' · '+portInfo24(i)[2]+(x>=0?' ✓':''),()=>i===k?deckHud25():serialDock25(i)):'' ).join('')+'</div>'
 }else opts+=button24('land',r.open25?'Resume navigation':r.road.dist>=740?'Disembark':'Return to the helm',helm25)
 opts+=button24('exit',r.serial25?'Save and leave':r.free?'Motor pool':'Return to departure',r.serial25?leave24:dockMenu24)
 sheet24('brief','Between Stations &nbsp; / &nbsp; '+n+' of 6',title25(k),photo25(tuned25(k)?6+k:k)+'<p>'+(v<0?objective25(k):case25(k)[5+v])+'</p><small>'+(a.private.toString(2).split('1').length-1)+' personal conversations</small>',opts,deckHud25)
}
