function venueHud21(){
 const r=startView20('walk'),d=r.station,k=r.floor20,main=r.primary21,row=file21[k],log=state21(),f=log.files[k],active=k<=stage21(log),t=relayLeg21()
 r.hideMarkers=!!r.hide20
 const n=r.near=nearWard18()
 if(r.hide20){ui.innerHTML='';return}
 const heard=[(f.mask&1)!==0,(f.mask&8)!==0,(f.mask&16)!==0]
 const status=main?(!active?'Follow the earlier leads in your field notes.':f.side>=0?'Filed · '+row.choices[f.side]:f.solved?'Decide who keeps the record':gate21(f)?'Evidence ready · '+row.object:!(f.mask&1)?'Interview '+r.slots[0].name:!(f.mask&6)?'Ask '+r.slots[0].name+' a follow-up':'Find a second witness'):
  !t?'Ask the shift lead for a relay job.':pair21(d,t.site)?'Deliver to '+r.slots[t.who].name:'Relay to '+t.d.name
 const chips=r.slots.map((p,j)=>btn('<em>'+(j+1)+'</em><span>'+p.name+'<small>'+p.role+'</small></span>'+(main&&heard[j]?'<b>✓</b>':''),()=>{r.guide=j;venueHud21()},'who20'+(r.guide===j?' focus20':''))).join('')
 const target=main?btn((f.side>=0?'Record':'Evidence')+' · F',()=>evidence21(k),'proof21'+(gate21(f)?' gold20':'')):btn('Night relay · F',relayBoard21,'relay21')
 ui.innerHTML='<section class="walk20 venue21" style="--signal:'+tint21[k]+'"><aside><small>'+d.name+' &nbsp; / &nbsp; '+skyKey19(d.ix,d.iz)+'</small><h2>'+location21(d)+'</h2><p>'+status+'</p>'+chips+
 (n===r.guide?'':btn('Meet '+r.slots[r.guide].name,()=>{if(!warpWard18(r.guide))tip('Follow the floor lights.');venueHud21()},'meet20'))+target+
 (main&&f.side>=0&&stage21(log)<6?btn('Fly to '+venueNames21[stage21(log)],()=>flyTo21(sites21[stage21(log)],stage21(log)),'continue21'):!main&&t&&!pair21(d,t.site)?btn('Fly to '+t.d.name,()=>flyTo21(t.site),'continue21'):'')+
 '</aside><canvas id="dockMap19" width="324" height="268"></canvas>'+
 (n<0?'':btn('E &nbsp; Talk to '+r.slots[n].name,()=>interview21(n),'gold20 speak20'))+
 '<footer>'+btn('Field notes · K',()=>openBook21(),'journal21')+btn('Tower lift · I',()=>lift20(),'liftLink20')+btn('Roof',goRoof20,'roof20')+btn('Exit',skyExit19,'exit20')+'<span>WASD walk &nbsp; · &nbsp; Drag to turn &nbsp; · &nbsp; Shift run &nbsp; · &nbsp; H hide</span>'+btn('Launch · L',flyAgain19,'launch20')+'</footer></section>'
 pathDock19(r)
}
function keyVenue21(e){
 const k=e.key.toLowerCase(),r=dockScene19
 if(e.repeat)return true
 if(r.view==='lift20')return keysLift20(e)
 if(k==='escape'){r.hide20=false;if(r.view==='walk')openBook21();else venueHud21();return true}
 if(k==='i'){r.hide20=false;lift20();return true}
 if(k==='j'||k==='k'){r.hide20=false;if(k==='j'&&!r.primary21)relayBoard21();else openBook21();return true}
 if(r.view!=='walk'){
  if(/^[123]$/.test(k))ui.querySelectorAll(r.view==='listen20'?'.query20':'.option20')[+k-1]?.click()
  return true
 }
 if(k==='h'){r.hide20=!r.hide20;venueHud21()}
 else if(k==='l')flyAgain19()
 else if(k==='f'){r.hide20=false;r.primary21?evidence21(r.floor20):relayBoard21()}
 else if(k==='e'){const n=nearWard18();if(n>=0)interview21(n);else tip('Follow the floor lights or choose Meet.')}
 else if(/^[123]$/.test(k)){r.hide20=false;r.guide=+k-1;venueHud21()}
 return true
}
function interview21(n,t=0){
 const r=dockScene19
 if(!r?.venue21||n!==nearWard18()||![0,1,2].includes(n)||![0,1,2].includes(t)||n&&t)return
 if(!r.primary21)return relayTalk21(r,n)
 const k=r.floor20,g=file21[k],p=r.slots[n],f=state21().files[k],open=k<=stage21()
 const guest=n>0,line=!open?'There’s someone waiting for you at '+venueNames21[stage21()]+'. Come back after you’ve heard what they have to say.':guest?guests21[k][n-1][1]:t?g.answer[t-1]:g.line
 const other=f.mask&8?2:1,next=(!(f.mask&1)||!(f.mask&6))?0:other
 startView20('listen20');r.speaker20=n
 if(open){f.mask|=guest?1<<(n+2):1|(1<<t);save()}
 const options=!open||guest?'':g.ask.map((a,i)=>btn('<i>0'+(i+1)+'</i>'+a+(f.mask&(2<<i)?'<b>✓</b>':''),()=>interview21(0,i+1),'query20'+(t===i+1?' asking20':''))).join('')
 const go=!open?btn('Field notes',()=>openBook21(),'gold20'):gate21(f)?btn(f.side>=0?'Read record':'Examine',()=>evidence21(k),'inspect21 gold20'):
  !guest&&!t&&!(f.mask&6)?'':btn('Find '+r.slots[guest?next:other].name,()=>{r.guide=guest?next:other;venueHud21()},'find21 gold20')
 const repeat=()=>interview21(n,t)
 const prior=!guest&&s.calls20?.sides?.[Math.floor(k/2)]>=0
 ui.innerHTML='<section class="listen20 face21" style="--signal:'+tint21[k]+'"><article><header><small>'+g.name+' / '+p.role+'</small>'+btn('Back · Esc',venueHud21,'return20')+'</header><h2>'+p.name+'</h2>'+
 (prior?'<small>KNOWN CONTACT · '+followups20[Math.floor(k/2)][0]+'</small>':'')+'<blockquote>“'+line+'”</blockquote>'+options+'<nav>'+
 (open?btn('Replay',repeat,'again20')+btn(s.mute15?'Unmute':'Mute',()=>{toggleFloorAudio20();repeat()},'toggle20'):'')+go+'</nav></article></section>'
 if(open)speakFloor20(r,guest?p.id:24+k,line,n)
}
function beginPaper21(){
 const r=dockScene19
 if(r)startView20('read20')
 else{acts=[];keys={};sky19.call?.pause();sky19.mode='map';engineGain19(sky19)}
}
function screen21(code,title,body,buttons,art){
 ui.innerHTML='<section class="paper20 paper21"><article><div class="display20" style="background-image:url('+art+')"><span>'+code+'</span></div><div class="copy20"><header><small>'+code+'</small>'+btn('Close · Esc',mileExit21,'return20')+'</header><h2>'+title+'</h2>'+body+'<nav>'+buttons+'</nav></div></article></section>'
}
function play21(id,text){
 if(dockScene19)speakFloor20(dockScene19,id,text)
 else dispatch21(id,text)
}
function evidence21(k,feedback=false,read=false){
 if(!indexed20(k))return
 const r=dockScene19,g=file21[k],log=state21(),f=log.files[k],n=stage21(log),filed=f.side>=0
 const local=r?.venue21&&r?.primary21&&r.floor20===k
 if(!filed&&!local)return
 beginPaper21()
 const book=()=>openBook21(),other=btn('Field notes',book,'journal21')
 let title=g.object,body='',buttons='',spoken=null
 if(k>n){
  title='Check the route';body='<p>Interview the team at '+venueNames21[n]+' first.</p>';buttons=other
 }else if(!gate21(f)){
  const who=!(f.mask&6)?0:1
  body='<p>'+g.lead+'</p><p class="hintCard20">Question '+r.slots[0].name+', ask one follow-up and speak to one other witness.</p>'
  buttons=btn('Locate '+r.slots[who].name,()=>{r.guide=who;venueHud21()},'gold20 locate21')+other
 }else if(!f.solved){
  body='<p>'+g.detail+'</p><h3>'+g.puzzle+'</h3>'+g.options.map((a,j)=>btn('<i>0'+(j+1)+'</i>'+a,()=>pick21(j),'option20 answer21')).join('')+
   (feedback?'<p class="warning20">The record contradicts that reading. '+(f.miss>1?'Compare it with “'+g.options[g.correct]+'”.':'Review the witness statements and try again.')+'</p>':'')
  buttons=btn('Recheck interviews',venueHud21,'back21')
 }else if(!filed){
  spoken=g.result
  body='<p>“'+spoken+'”</p><h3>Who keeps the original?</h3>'+g.choices.map((a,j)=>btn('<i>0'+(j+1)+'</i><span>'+a+'<small>'+(j?'Protect the source':'Public record')+'</small></span>',()=>fileIt21(j),'option20 file21')).join('')+'<p class="sub20">Your filing is permanent in this save.</p>'
  buttons=btn('Replay',()=>evidence21(k,false,true),'replay21')+btn('Export save',download)
 }else{
  spoken=g.effects[f.side]
  body='<p>'+g.choices[f.side]+'</p><p class="hintCard20">“'+spoken+'”</p><details><summary>Evidence and testimony</summary><p>'+g.detail+'</p><p>'+g.result+'</p></details>'
  buttons=(n===6?btn(log.end<0?'Call Inez':'Replay broadcast',()=>finale21(),'gold20 closeCase21'):btn('Fly to '+venueNames21[n],()=>flyTo21(sites21[n],n),'gold20 onward21'))+other+btn('Replay',()=>evidence21(k,false,true),'replay21')
 }
 screen21('FIELD FILE  /  0'+(k+1)+'  /  '+g.name,title,body,buttons,k>n?cover21(k):clueArt21(k))
 if(spoken&&read)play21(24+k,spoken)
 function valid(){return r&&r===dockScene19&&r.view==='read20'&&local&&f===state21().files[k]&&f.side<0&&stage21()===k&&gate21(f)}
 function pick21(j){
  if(!valid()||f.solved)return
  if(j===g.correct)f.solved=true
  else f.miss=Math.min(99,f.miss+1)
  save();evidence21(k,j!==g.correct,j===g.correct)
 }
 function fileIt21(j){
  if(!valid()||!f.solved||![0,1].includes(j))return
  f.side=j;state().credits=Math.min(10000,state().credits+14)
  save();evidence21(k,false,true)
 }
}
function finale21(choice=-1){
 const m=state21()
 if(stage21(m)!==6)return
 beginPaper21()
 if(m.end<0&&[0,1,2].includes(choice)&&access21(m,choice)){
  m.end=choice;state().xp=Math.min(1e4,state().xp+3);state().credits=Math.min(1e4,state().credits+30);save()
 }
 const i=m.end,closed=i>=0,z=closed?end21[i]:null
 const body=closed?'<p>'+z.body+'</p><p class="hintCard20">“'+z.radio+'”</p>':
  '<p>Six stops. Six accounts. Inez has one minute of airtime left.</p>'+
  end21.map((a,j)=>access21(m,j)?btn('<i>0'+(j+1)+'</i>'+a.choice,()=>finale21(j),'option20 verdict21 verdict21-'+j):'<p class="lock20">'+['A public hearing needs three signed records.','Sealing the file needs three protected sources.','A recount needs two of each filing and both supporting witnesses at every stop.'][j]+'</p>').join('')+'<p class="sub20">The broadcast is permanent. You can still interview more witnesses.</p>'
 screen21('INEZ WARD  /  NORTHGLASS',closed?z.title:'One minute on air',body,(closed?btn('Replay',()=>finale21(),'gold20 replayEnd21'):btn('Export save',download))+btn('Field notes',()=>openBook21(),'journal21'),closed?venueArt21(5):mural21(5))
 if(closed)play21(20,z.radio)
}
