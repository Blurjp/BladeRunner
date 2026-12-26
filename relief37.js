import story37 from './shift37.json'
import audio37 from './audio37.json'
// The Relief. Store decisions, testimony and the current cue, never an audio
// cursor, actor, or Three.js object. Every response is a new checkpoint.
const voices37=story37.lines
const names37=['Felix Dunn','Lena Ortiz','Rosa Lane']
const stations37=['Mail bay','Signal desk','Bridge']
const filing37=['Hours returned','Another Thursday','A shared watch']
const trust37=b=>b.kind===7
const meta37={
 ftoken:['wrist','open'],fask:['wrist','wary'],fsoft:['heart','hurt'],fhard:['weight','wary'],
 fquiet:['weight','resolve'],fdeny:['palm','hurt'],fcord:['wrist','hurt'],fship:['route','wary'],
 ltie:['keys','hurt'],ltap:['keys','wary'],lsoft:['heart','open'],lhard:['route','hurt'],
 lclue:['keys','resolve'],lcut:['palm','wary'],lcrane:['weight','open'],proof:['heart','resolve'],
 rpilot:['route','hurt'],rorder:['weight','wary'],rsoft:['heart','open'],rhard:['palm','resolve'],
 rclue:['route','resolve'],rsecret:['keys','open'],hands2:['heart','open'],pool:['route','resolve'],
 after0:['keys','open'],after1:['weight','open'],after2:['heart','open']
}
function fresh37(d){
 const history=d.bell36?.stage===3?d.bell36.choice:-1
 return {active:false,cue:['idle','public','private','blank'][history+1],seen:0,kind:0,details:0,promise:0,
  mistakes:0,choice:-1,history,asked:false,heard:false,recalled:false}
}
function valid37(v){
 const d=v.sky28,b=d?.shift37
 if(b===undefined)return
 const set=(x,a,z)=>Number.isInteger(x)&&x>=a&&x<=z
 if(!b||typeof b.cue!=='string'||!(Object.hasOwn(voices37,b.cue)||b.cue==='hub'||b.cue==='ledger')||
  ![b.active,b.asked,b.heard,b.recalled].every(x=>typeof x==='boolean')||
  ![b.seen,b.kind,b.details].every(x=>set(x,0,7))||!set(b.promise,0,2)||!set(b.mistakes,0,99)||
  !set(b.history,-1,2)||!set(b.choice,-1,2)||b.choice>=0&&b.seen!==7||b.kind&~b.seen||b.recalled&&b.seen!==7||
  b.active&&(!d.post33?.ride||d.command34?.phase!=='ride'||d.post33.time)||
  b.cue==='ledger'&&b.choice<0||['pool','pool2','hands','hands2','roll','roll2','tail','after0','after1','after2'].includes(b.cue)&&b.choice<0)
  throw Error('Invalid night watch')
}
function options37(b){
 const a=b.cue,one=(label,id)=>[[label,id]],two=(x,i,y,j)=>[[x,i],[y,j]]
 switch(a){
  case 'idle':case 'public':case 'blank':case 'private':return one('I’m listening.','punch')
  case 'punch':return two('Have you slept, Nina?','ninacare','Who collects the wages?','ninabill')
  case 'ninabill':return two('Do you want me to put her through?','visit','I’ll ask the crew.','hub')
  case 'ninacare':return two('I could call your mother.','visit','Leave the blanket there.','hub')
  case 'visit':return one('Call the crew','hub')
  case 'hub':{
   const items=[
    [b.seen&1?'Felix  ·  Revisit':'Felix  ·  The basket',b.kind&2?'fcord':b.seen&4?'fship':'fax'],
    [b.seen&2?'Lena  ·  Revisit':'Lena  ·  The recording',b.seen&1?'lcrane':'lax'],
    [b.seen&4?'Rosa  ·  Revisit':'Rosa  ·  The berth',b.seen&1?'rsignal':'rax']
   ]
   if(b.seen===7)items.push(b.recalled?['Return to Nina','last']:['Call Nina','cross'])
   return items
  }
  case 'fax':case 'fcord':case 'fship':return two('Who put those marks on your pin?','ftoken','You sent the basket up.','fask')
  case 'ftoken':case 'fask':return two('What did Ruth do for your family?','fsoft','I need the contents on record.','fhard')
  case 'fsoft':return one('What doesn’t fit?','fquiet')
  case 'fhard':return one('Who took the coat?','fdeny')
  case 'lax':case 'lcrane':return two('Why do you keep the thread?','ltie','Isolate the sound after the stamp.','ltap')
  case 'ltie':case 'ltap':return two('Keep your address out of my notes.','lsoft','Give me the official copy.','lhard')
  case 'lsoft':return one('Leave in the room noise.','lclue')
  case 'lhard':return one('Play what’s left.','lcut')
  case 'rax':case 'rsignal':return two('What went dark?','rpilot','Why risk your licence?','rorder')
  case 'rpilot':case 'rorder':return two('When did Ruth first ride with you?','rsoft','I’ll need a signed statement.','rhard')
  case 'rsoft':return one('Who was the other ticket for?','rsecret')
  case 'rhard':return one('When did you sound the horn?','rclue')
  case 'fquiet':case 'fdeny':case 'lclue':case 'lcut':case 'rclue':case 'rsecret':return one('Back to the call sheet','hub')
  case 'cross':{
   const o=[['The empty coat','wrong'],['The ferry horn','wrong']]
   if(b.kind&2)o.push(['The cup in Lena’s kitchen','proof'])
   o.push(['Question the crew','hub'])
   return o
  }
  case 'wrong':return two('Try another sound.','cross','Talk to Lena again.',b.seen&1?'lcrane':'lax')
  case 'proof':return one('Connect the kitchen','mother')
  case 'mother':return one('Let her speak.','why')
  case 'why':return one('Nina, are you there?','name')
  case 'name':return one('Where did the money go?','truth')
  case 'truth':return one('Wait for Nina.','quiet')
  case 'quiet':return one('Leave the line open.','breathe')
  case 'breathe':return two('Ruth, who took the next shift?','ask','Let Nina decide.','decline')
  case 'ask':case 'decline':return one('Put Nina back on.','last')
  case 'last':{
   const choices=two('Return the hours to Nina','hands','Keep Ruth on the books','roll')
   if(trust37(b))choices.push(['Split the watch with the crew','pool'])
   else choices.push(['Ask the crew for help','hub'])
   return choices
  }
  case 'hands':return b.kind&1?one('Tell Felix.','hands2'):one('File the slip','ledger')
  case 'roll':return one('Ask Nina to stay on.','roll2')
  case 'pool':return one('Pass Nina the form.','pool2')
  case 'hands2':case 'roll2':case 'pool2':return one('File the slip','ledger')
  case 'ledger':return b.heard?one('Return to the cabin','exit'):two('Check the night line','after'+b.choice,'Return to the cabin','exit')
  case 'after0':case 'after1':case 'after2':return b.asked?one('Pick up the second line.','tail'):one('Leave the line.','ledger')
  case 'tail':return one('Keep the laundry mark.','ledger')
  default:throw Error('Missing cue '+a)
 }
}
function change37(b,key){
 if(!options37(b).some(o=>o[1]===key))return false
 if(key==='exit'){b.active=false;return true}
 const visited=['fquiet','lclue','rsecret'].indexOf(key),hard=['fdeny','lcut','rclue'].indexOf(key)
 if(visited>=0){b.seen|=1<<visited;b.kind|=1<<visited}
 if(hard>=0){b.seen|=1<<hard;b.kind&=~(1<<hard)}
 const detail=['ftoken','ltie','rpilot'].indexOf(key)
 if(detail>=0)b.details|=1<<detail
 if(key==='ninacare'||key==='ninabill')b.promise=key==='ninacare'?1:2
 if(key==='wrong')b.mistakes=Math.min(99,b.mistakes+1)
 if(key==='ask')b.asked=true
 if(key==='last')b.recalled=true
 const pick=['hands','roll','pool'].indexOf(key)
 if(pick>=0)b.choice=pick
 if(key==='ledger'&&(b.cue==='tail'||b.cue.startsWith('after')))b.heard=true
 b.cue=key
 return true
}
function launch37(r){
 if(!onboard33(r)||r.nj34?.mode!=='ride')launch34(r,'ride')
 else resetView34(r)
 const b=r.d.shift37??=fresh37(r.d)
 b.active=true
 enterLine37(r)
}
function drop37(r){
 stopTape37(r)
 r.phone37?.dispose();r.phone37=null
}
function enterLine37(r){
 stopTape37(r)
 const b=r.d.shift37,line=voices37[b.cue]
 quiet33(r)
 r.hidden=false;r.notes37=false;r.path=r.drag=null;r.near=r.focus=-1;r.tilt=r.orbit=0;r.view=0;r.zoom=1;keys={}
 const i=line?[17,12,18].indexOf(line[0]):-1
 const [beat37,mood37]=meta37[b.cue]||['palm','wary']
 r.speech33={i:i<0?6:i,scene37:true,beat37,mood37,phase:+!!meta37[b.cue],text:line?.[1]||'',insert37:['ftoken','ltie','rpilot'].includes(b.cue)}
 if(i>=0){
  drop37(r)
  const h=r.room.staff[i],q=r.foot
  q.x=h.approach[0];q.z=h.approach[1];q.yaw=Math.atan2(q.x-h.x,q.z-h.z)
 }else{
  r.phone37??=phone37(r)
  Object.assign(r.foot,{x:0,z:6.5,yaw:Math.PI/2})
 }
 if(line)play33(r,line)
 else r.sound.tap(.26)
 snapshot34(r);hud28(r);save();r.redraw=true
}
function leave37(r,menu){
 const b=r.d.shift37
 b.active=false
 drop37(r);r.notes37=false
 closeLine33(r)
 if(menu)toggle28(r,'post33')
}
function key37(r,k){
 const b=r.d.shift37
 if((k==='t'||k==='y')&&b.cue==='cross'&&!r.notes37){
  if(k==='t'||b.kind&2)playTape37(r,k==='y')
  else tip('Lena has the original.')
  return
 }
 if(k==='escape'||k==='o'){
  if(r.notes37){r.notes37=false;hud28(r)}
  else leave37(r,k==='o')
  return
 }
 if(k==='j'){stopTape37(r);r.notes37=!r.notes37;hud28(r);return}
 if(k==='m'){s.mute15=!s.mute15;save();enterLine37(r);return}
 if(k==='r'){enterLine37(r);return}
 if(k==='p'){save();download();return}
 if(k==='s'){save();leave28();return}
 if(r.notes37)return
 const opt=options37(b),index=opt.length===1&&(k==='e'||k==='enter')?0:Number(k)-1
 if(!Number.isInteger(index)||!opt[index])return
 const chosen=opt[index][1]
 if(!change37(b,chosen))return
 if(chosen==='exit')leave37(r,false)
 else enterLine37(r)
}
function margin37(b,i){
 if(!(b.seen&1<<i))return ['A crane with a view of the window.','An uncut copy of the night line.','A forty-second hold on an empty berth.'][i]
 return (b.kind&1<<i?[
  'The press takes ten seconds. The stamps are three seconds apart.',
  'Lena kept the kitchen tape. Compare it with the city copy when you call Nina.',
  'A passenger and a relief worker. Ruth bought both seats.'
 ]:[
  'The basket held an iron and a coat. Felix stopped there.',
  'The official copy has three seconds missing. Ask for the private line.',
  'The ferry horn came three seconds after the second stamp.'
 ])[i]
}
function casebook37(r){
 const b=r.d.shift37,done=b.cue==='ledger'
 const note=b.promise===1?'Nina has been tucking a blanket around an empty chair.':b.promise===2?'Two ferry tickets every Thursday, paid out of the laundry account.':'A signature from an empty room.'
 const history=['An undelivered time slip.','The hospital logged two patients under one name.','A brass bell came back through the laundry.','All nine tags were filed without names.'][b.history+1]
 const memory=b.choice===-1?note:[
  'Nina asked for a light on the stairs.'+(b.kind&1?' Felix promised to bring his boys.':''),
  'Ruth asked for her shoes. Nina remembered a hiding place.',
  'The crew passed around a form. The space for family was too small.'
 ][b.choice]
 const contacts=['A pin with nine dents','The cut red thread','A missing window']
 return '<div class="book37"><label>Nightjar &nbsp; / &nbsp; Private log</label><h2>'+(done?filing37[b.choice]:'The Relief')+'</h2><p>'+history+' '+memory+'</p>'+
 names37.map((name,i)=>'<article><label>'+name+(b.details&1<<i?' &nbsp; / &nbsp; '+contacts[i]:'')+'</label><p>'+margin37(b,i)+'</p></article>').join('')+
 (b.heard&&b.asked?'<p class="clue37">Keep the returned coat. The laundry mark carries a station number.</p>':'')+
 '<small>'+(done?'Case filed   /   09':bitCount28(b.seen)+' of 3 statements   ·   '+bitCount28(b.kind)+' crew willing to share the watch')+'</small></div>'
}
function hud37(r,g){
 const b=r.d.shift37,line=voices37[b.cue],i=r.speech33.i
 const book=r.notes37||!line,air=i===6,opts=options37(b),id=line?.[0]
 const mother=id===64
 const name=mother?'Ruth Cole':id===0?'Nina Cole':names37[i]
 const title=mother?'Kitchen extension':id===0?'Night triage':stations37[i]
 const header='<header><label>09 &nbsp; / &nbsp; The Relief</label><nav>'+
 (line?g('r','Replay'):'')+g('j',r.notes37?'Back':'Notes')+g('m',s.mute15?'Unmute':'Mute')+g('s','Save & exit')+g('Esc','Cabin')+'</nav></header>'
 const tapes=b.cue==='cross'&&!book?'<div class="listen37"><nav>'+g('t','City copy')+(b.kind&2?g('y','Kitchen tape','gold28'):'')+'</nav>'+
  (r.tape37?'<div class="tape37"><label>'+(r.tape37.original?'Kitchen tape':'City copy')+'</label><div><canvas class="wave37" width="660" height="80"></canvas><i></i></div><span></span></div>':'')+'</div>':''
 const display=book?casebook37(r):'<div class="caller37">'+(id===0?'<img src="'+photo18(0)+'" alt="Nina Cole">':'')+'<div><label>'+title+'</label><h2>'+name+'</h2><div class="duration37"><i></i></div></div></div>'
 const actions=opts.map(([label],j)=>g(opts.length===1?'e':String(j+1),label,opts.length===1||opts.length===4&&j===3?'gold28':'')).join('')
 const hint=b.cue==='last'&&!trust37(b)?'A shared watch needs three volunteers.':b.cue==='wrong'&&!(b.kind&2)?'Lena can still restore the missing seconds.':b.cue==='hub'?'Revisit a witness to change how much they share.':''
 ui.innerHTML='<div class="sky28 relief37 '+(book?'notes37':air?'wire37':'cab37')+'">'+header+display+tapes+
 '<footer>'+(book?'':'<p>“'+line[1]+'”</p>')+
 (r.notes37?'<nav>'+g('j','Return to call','gold28')+g('p','Export save')+'</nav>':(hint?'<small>'+hint+'</small>':'')+'<nav>'+actions+'</nav>')+'</footer></div>'
}
function step37(r,dt){
 if(!r.speech33?.scene37)return
 if(r.speech33.i===6)r.phone37?.step(dt)
 if(r.tape37)tickTape37(r)
 const bar=ui.querySelector('.duration37 i'),v=r.voice33
 if(bar&&v?.clip)bar.style.transform='scaleX('+clamp((v.skip?v.t:r.rx33.currentTime)/v.clip[2],0,1)+')'
}
function note37(r,i){
 const b=r.d.shift37
 if(!b||i>2||!(b.seen&1<<i))return ''
 if(b.choice===2)return ['Felix brings two chairs.','Lena keeps the kettle on.','Rosa has the rota.'][i]
 return b.kind&1<<i?['He shows you the pin.','The kitchen line is open.','She keeps the second ticket.'][i]:
 ['His hand covers the pin.','The private line is silent.','She offers the official log.'][i]
}
