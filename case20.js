// A witness remembers each question. Six independent investigations form one broadcast.
function talkFloor20(n,query=0){
 const r=dockScene19
 if(!r?.stepFloor20||n<0||n>2||n!==nearWard18())return
 if(!atLake20(r.station))return streetTalk20(r,n)
 const k=r.floor20,log=towerLog20(),slot=log.files[k],person=r.slots[n],p=towerRoster20[k].people[n]
 if(k===5&&filed20()<5){
  startView20('read20')
  paper20(r,'STUDIO NINE  /  LIVE RECORDING','Stand by','<p>The soundproof door is open, but the red lamp is on. Inez holds up a card. Five witness files first. Then we can open the microphone.</p><p class="sub20">'+filed20()+' of 5 supporting files in hand.</p>',btn('Check the lift',()=>lift20(),'gold20'),11)
  return
 }
 if(![0,1,2].includes(query))return
 const text=p[1+2*query]
 slot.heard[n]|=1|(1<<query);save()
 startView20('listen20');r.speaker20=n
 const body=[1,2].map(i=>btn('<i>0'+i+'</i>'+p[2*i]+(slot.heard[n]&(1<<i)?'<b>✓</b>':''),()=>talkFloor20(n,i),'query20'+(query===i?' asking20':''))).join('')
 const next=slot.heard.findIndex(v=>!v)
 const guide=next<0?(n+1)%3:next
 ui.innerHTML='<section class="listen20" style="--signal:'+floorAccent20[k]+'"><article><header><small>'+towerRoster20[k].name+' &nbsp; / &nbsp; '+person.role+'</small>'+btn('Back · Esc',floorHud20,'return20')+'</header>'+
 '<h2>'+person.name+'</h2><blockquote>“'+text+'”</blockquote>'+body+
 '<nav>'+btn('Replay',()=>talkFloor20(n,query),'again20')+btn(s.mute15?'Unmute':'Mute',()=>{toggleFloorAudio20();talkFloor20(n,query)},'toggle20')+
 (evidenceReady20(slot)?btn(slot.side<0?'Examine evidence':'Case file',()=>evidence20(),'gold20 inspect20'):btn('Find '+r.slots[guide].name,()=>{r.guide=guide;floorHud20()},'next20'))+
 '</nav></article></section>'
 speakFloor20(r,person.id,text,n)
}
function paper20(r,eyebrow,title,body,action,plate,cls=''){
 ui.innerHTML='<section class="paper20 '+cls+'"><article><div class="display20" style="background-image:url('+floorArt20(plate)+')"><span>'+eyebrow+'</span></div><div class="copy20"><header><small>'+eyebrow+'</small>'+btn('Close · Esc',goBack20,'return20')+'</header><h2>'+title+'</h2>'+body+'<nav>'+action+'</nav></div></article></section>'
}
function evidence20(feedback=false){
 const r=dockScene19
 if(!r?.stepFloor20||!atLake20(r.station))return
 const k=r.floor20,f=towerRoster20[k],log=towerLog20(),u=log.files[k]
 startView20('read20')
 const ready=evidenceReady20(u)
 const locations=n=>{r.guide=n;floorHud20()}
 let body='',actions=''
 if(!ready){
  body='<p>'+f.lead+'</p><p class="sub20">Speak to at least two people on this level and ask a follow-up to open the evidence file.</p>'
  actions=f.people.map((p,n)=>btn(residents18[p[0]].name+(u.heard[n]?' ✓':''),()=>locations(n))).join('')
 }else if(!u.solved){
  body='<p>'+f.lead+'</p><p class="hintCard20">'+f.detail+'</p><h3>'+f.question+'</h3>'+
   f.answers.map((text,i)=>btn('<i>0'+(i+1)+'</i>'+text,()=>chooseProof20(r,k,i),'option20')).join('')
  if(feedback)body+='<p class="warning20">That does not fit the record. '+(u.miss>1?'Check the marked detail, then try the statement about '+['the green glass','the slow clock','the closed doors','half tokens','the gate closing early','the missing beat'][k]+'.':'Review the evidence and try again.')+'</p>'
  actions=btn('Review notes',notebook20)
 }else if(u.side<0){
  body='<p>'+f.result+'</p><h3>Who keeps the record?</h3>'+f.choices.map((c,i)=>btn('<i>0'+(i+1)+'</i>'+c,()=>signProof20(r,k,i),'option20 fileIt20')).join('')+
   '<p class="sub20">The first option keeps a public record. The second protects its source. Your decision is permanent in this save.</p>'
 }else{
  const more=log.files.findIndex(t=>t.side<0)
  body='<p>'+f.result+'</p><p class="hintCard20">'+f.effects[u.side]+'</p><p class="sub20">'+f.choices[u.side]+' · '+filed20()+' of 6 files closed</p>'
  actions=btn('Notes',notebook20)+(more<0?btn('Studio call',airRoom20,'gold20 studio20'):btn('Visit '+towerRoster20[more].name,()=>openFloor20(more),'gold20 visit20'))
 }
 paper20(r,'FILE 0'+(k+1)+' &nbsp; / &nbsp; '+f.prop,f.title,body,actions,16+k,'evidence20')
}
function chooseProof20(r,k,i){
 if(r!==dockScene19||r.view!=='read20'||r.floor20!==k||!atLake20(r.station))return
 const u=towerLog20().files[k]
 if(u.solved||!evidenceReady20(u)||![0,1,2].includes(i))return
 if(i===towerRoster20[k].correct)u.solved=true
 else u.miss=Math.min(99,u.miss+1)
 save();evidence20(!u.solved)
}
function signProof20(r,k,i){
 if(r!==dockScene19||r.view!=='read20'||r.floor20!==k||!atLake20(r.station))return
 const u=towerLog20().files[k]
 if(!u.solved||u.side!==-1||![0,1].includes(i))return
 u.side=i
 state().credits=Math.min(10000,state().credits+8)
 save();tip('Filed  ·  +₵8');evidence20()
}
function notebook20(screen=-1){
 const r=startView20('notes20'),log=towerLog20()
 if(!atLake20(r.station))return ledger20()
 let view=''
 if(indexed20(screen)){
  const u=log.files[screen],f=towerRoster20[screen]
  view='<h3>'+f.prop+'</h3><p>'+f.lead+'</p>'+(u.side>=0?'<p class="hintCard20">'+f.effects[u.side]+'</p>':'')+
   f.people.map(([id,say,q1,a1,q2,a2],n)=>{
    let mask=u.heard[n]
    return '<details'+(mask?' open':'')+'><summary>'+residents18[id].name+' · '+(mask?'Interviewed':'No statement')+'</summary>'+
     (mask?'<p>'+say+'</p>'+(mask&2?'<h4>'+q1+'</h4><p>'+a1+'</p>':'')+(mask&4?'<h4>'+q2+'</h4><p>'+a2+'</p>':''):'')+'</details>'
   }).join('')
 }else{
  const a=log.files.filter(f=>f.side===0).length
  view='<p>'+a+' public &nbsp; · &nbsp; '+(filed20()-a)+' protected &nbsp; · &nbsp; '+log.files.filter(f=>f.heard.every(Boolean)).length+' fully interviewed floors</p>'+
  towerRoster20.map((f,k)=>btn('<i>'+f.level+'</i>'+f.title+'<small>'+(log.files[k].side>=0?'Filed':log.files[k].heard.filter(Boolean).length+' / 3')+'</small>',()=>notebook20(k),'note20')).join('')
 }
 const buttons=indexed20(screen)?btn('All files',()=>notebook20())+btn('Go to '+towerRoster20[screen].name,()=>openFloor20(screen),'gold20'):
  btn('Lift',()=>lift20())+btn('Export save',download)+(filed20()===6?btn('Call the studio',airRoom20,'gold20 studio20'):'')
 paper20(r,'INEZ WARD  /  '+filed20()+' OF 6',indexed20(screen)?towerRoster20[screen].title:'Case notes',view,buttons,indexed20(screen)?screen+16:11)
}
function airRoom20(){
 const r=dockScene19,h=towerLog20()
 if(!r||!atLake20(r.station)||filed20()!==6)return
 startView20('read20')
 const choices=['Play the signed master','Transmit only the safety warning','Deliver private copies to the witnesses']
 const locks=['File three public records','Protect three sources','Interview everyone on three floors']
 const idx=h.end===-1?9:10+h.end
 const pick=i=>{
  if(r!==dockScene19||h.end>=0||!canAir20(h,i))return
  h.end=i;state().xp=Math.min(10000,state().xp+2)
  state().credits=Math.min(10000,state().credits+20)
  save();airRoom20()
 }
 let body='<p>“'+radioLines20[idx]+'”</p>'
 if(h.end<0)body+=choices.map((x,i)=>canAir20(h,i)?btn('<i>0'+(i+1)+'</i>'+x,()=>pick(i),'option20 finale20 outcome20-'+i):
  '<p class="lock20">'+x+' · '+locks[i]+'</p>').join('')+
  '<p class="sub20">The studio will cut a single master. Unused channels close when you commit.</p>'
 else body+='<p class="hintCard20">'+choices[h.end]+'</p><p class="sub20">Statement saved · 2 skill points and ₵20 awarded</p>'
 paper20(r,'STUDIO NINE  /  INEZ WARD',h.end<0?'The open channel':'After the call',body,btn('Notes',notebook20)+btn('Back to lift',()=>lift20()),11)
 speakFloor20(r,20,radioLines20[idx])
}
// Local jobs cycle through all six kinds of building. Each leg is addressed to a
// specific person, even for streets with adjacent 32-digit grid numbers.
const errands20=[
 ['a spare door chain','the locksmith has been sleeping in the lift since his shift ended','I left the chain long. The woman who lives upstairs opens the door with her foot.'],
 ['a sealed set of clean blankets','the generator on the laundry deck has gone quiet','Thank you. We can give every patient a dry bed before dawn.'],
 ['a miniature piano hammer','the last note in a song keeps sticking after the rain','I can hear the difference. My father used to sing that last line.'],
 ['a pot with a copper base','the cook has been feeding people from a kettle for two days','Put it by the flame. The broth has been waiting for its pot.'],
 ['an unpunched pass','the last late train took a cleaner past her stop','She can go home without paying for the night twice. I’ll wait for her at the gate.'],
 ['a roll of fresh leader tape','the announcer keeps losing the first second of every message','There. Let her take a breath before she reads the names.']
]
function routeTask20(d){
 const l=towerLog20(),w=l.order
 if(!w)return null
 const start=dockData19(...w.site),q=dockSeed19(...w.site,99+l.runs)
 const floors=[0,1,2,3,4,5]
 for(let j=5;j>0;j--){const i=dockSeed19(...w.site,q+j)%(j+1);[floors[i],floors[j]]=[floors[j],floors[i]]}
 const people=floors.slice(0,3).map((k,t)=>dockSeed19(...w.site,q+t+13)%3)
 const k=floors[w.progress],n=people[w.progress],item=errands20[floors[2]]
 return {d:start,k,n,here:dockHere19(d,start),progress:w.progress,person:floorCast20(start,k,n),floors,people,item}
}
function openOrder20(d){
 const l=towerLog20()
 if(l.order||!dockHere19(d,dockScene19?.station)||atLake20(d))return
 l.order={site:[d.ix,d.iz],progress:0};save();ledger20()
}
function ledger20(){
 const r=startView20('notes20'),d=r.station,log=towerLog20(),t=routeTask20(d)
 const info=t?'<p>Carry '+t.item[0]+'. '+t.item[1][0].toUpperCase()+t.item[1].slice(1)+'.</p>'+
  '<p class="hintCard20">'+t.d.name+' · '+skyKey19(t.d.ix,t.d.iz)+'</p>'+
  t.floors.slice(0,3).map((k,i)=>'<p class="'+(t.progress===i?'activeLeg20':'sub20')+'">'+(i+1)+' &nbsp; '+towerRoster20[k].name+' / '+floorCast20(t.d,k,t.people[i]).name+(t.progress>i?' ✓':'')+'</p>').join(''):
  '<p>Pick up an object, find someone to prepare it and deliver it to a third floor. Local jobs pay ₵'+exchangeFee20()+'. Every third delivery earns a skill point. Air freight stays on board.</p>'
 let action=t?t.here?btn('Visit '+towerRoster20[t.k].name,()=>openFloor20(t.k),'gold20 taskGo20'):btn('Mark the pier',()=>{setSkyNav19(t.d.ix,t.d.iz);goRoof20();tip('Return marked on your atlas.')},'gold20'):
 btn('Accept a job',()=>openOrder20(d),'gold20 accept20')
 if(t)action+=btn('Release job',()=>{log.order=null;save();ledger20()},'drop20')
 paper20(r,'EXCHANGE  /  '+log.runs+' DELIVERED','Lift exchange',info,action+btn('Lift',()=>lift20()),t?t.k:3)
}
function streetTalk20(r,n){
 const d=r.station,t=routeTask20(d),l=towerLog20(),f=towerRoster20[r.floor20],person=r.slots[n]
 startView20('listen20');r.speaker20=n
 const right=t?.here&&t.k===r.floor20&&t.n===n
 const line=right?['You’re here for '+t.item[0]+'? The people downstairs will thank you. Get it cleared one floor over before you go.','Let me sign for that. The final stop is '+towerRoster20[t.floors[2]].name+'. Tell them we remembered.',t.item[2]][t.progress]:
  [f.lead,'People forget the view when they move out. I keep hearing from them about the noise.',dockThemes19[d.theme][5]][n]
 function deliver(){
  if(r!==dockScene19||nearWard18()!==n||!right||l.order?.progress!==t.progress||r.view!=='listen20')return
  if(++l.order.progress!==3){save();ledger20();return}
  l.order=null;l.runs++
  state().credits=Math.min(10000,state().credits+exchangeFee20())
  if(l.runs%3===0)state().xp=Math.min(10000,state().xp+1)
  save();tip('Exchange closed · +₵'+exchangeFee20()+(l.runs%3===0?' · +1 skill point':''));floorHud20()
 }
 ui.innerHTML='<section class="listen20" style="--signal:'+floorAccent20[r.floor20]+'"><article><small>'+person.role+' / '+d.name+'</small><h2>'+person.name+'</h2><blockquote>“'+line+'”</blockquote><nav>'+btn('Back',floorHud20,'return20')+
  (right?btn(['Collect','Get the signature','Hand over'][t.progress],deliver,'gold20 hand20'):btn('Exchange',ledger20,'gold20'))+'</nav></article></section>'
}
