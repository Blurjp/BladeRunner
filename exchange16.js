function exchange16(k){
 let d=memory16();acts=[]
 if(k===0){
  d.exchange|=1;save();return June16()
 }
 if(k===1){
  d.exchange|=2;save()
  return view16(65,'FLOOD EXCHANGE   /   WEST GALLERY','Six amps',
   '<p>Salt has climbed a full hand above the warning stripe. Someone made a float from an empty soup tin. The name on its lid is yours.</p><p><em>The drain motor draws exactly six amps. Above six, the ceramic fuse cracks. Below six, water reaches the tape shelf.</em></p>',
   btn('Copy gauge reading',roomHud16,'primary'),-1,roomHud16)
 }
 if(k===2){
  d.exchange|=4;save()
  return view16(63,'FLOOD EXCHANGE   /   TAPE VAULT','Two rents',
   '<p>There’s a tape for every unit in your tower. Half the boxes are dated after the flood. Two payers per address, two sets of rent, one floor plan.</p>'+
   '<p>The receiver bank needs <em>four amps</em>. The original sign-in calls survive only while circuit IV feeds the phone bank.</p>'+
   '<p class=muted15>'+(d.route===1?'Your ticket can prove that two addresses exist. A single receipt cannot name the collector.':'The battery on your belt has a socket marked IV. It can keep the archive alive for an hour.')+'</p>',
   btn('Trace circuit IV',roomHud16,'primary'),-1,roomHud16)
 }
 if(d.exchange!==7)return tip('Locate the switchboard, the pump gauge and the tape vault first.')
 split16()
}
function June16(answer=-1){
 const d=memory16();acts=[]
 const chats=[
  ['Who gets the second rent?', '“Last winter I followed the collector. He never went near a bank. He bought twelve lengths of copper and paid a man to put the streetlights back on. Which street, Eli? We don’t have one down here.”'],
  ['Why is my stove on your meter?', '“The pipes carry voices between matching rooms. Your stove used to drown out my shift. I miss the frying sound. On Sundays you used to let the onions go too far.”'],
  ['What happens if I name you?', d.reply===1?'“You took the recorder off. Thank you. If you can keep my voice out of the archive, I’ll give you the collector’s shift code. Write it on your hand.”':'“Listen. There’s still a third click. Now the city gets to hear what I think of it.” She taps the mouthpiece once. “That was my resignation.”']
 ]
 if(answer>=0){d.asks|=1<<answer;save()}
 let comment=['The board shows one live socket on every floor, including the condemned ones.','A clerk has tagged the household as protected. June knows the name of the family reader.','Kitchen after kitchen repeats the seventy-two seconds you broadcast. June listens, counting.','An auditor’s spool is already turning in the next room. June covers the microphone.'][d.source]
 view16(74,'FLOOD EXCHANGE   /   LIVE OPERATOR','June Bell',
 '<p>'+(answer<0?comment:chats[answer][1])+'</p><p class=muted15>'+(d.route===1?'June checks the wet stamps on your ticket. “Two homes. Finally, somebody printed it.”':'June recognizes the battery. “Keep that away from the water.”')+'</p>',
 chats.map(([q],i)=>btn((d.asks&1<<i?'✓ ':'')+q,()=>June16(i))).join('')+btn('Back to the floor',roomHud16,'primary'),answer<0?2:-1,roomHud16)
}
function amps16(mask){
 let a=0
 for(let i=0;i<4;i++)if(mask&1<<i)a+=i+1
 return a
}
function split16(err=false){
 let d=memory16();acts=[]
 let pump=amps16(d.loop)
 let cells=[1,2,3,4].map((n,i)=>{
  let on=!!(d.loop&1<<i)
  return btn('<small>'+['I','II','III','IV'][i]+' &nbsp; '+n+' A</small><b>'+(on?'Drain':'Phones')+'</b>',()=>{d.loop^=1<<i;save();split16()},on?'drain16':'phone16')
 }).join('')
 let status=pump>6?'Overload. The motor fuse will open.':pump<6?'Insufficient current. Water still rising.':'Both readings are stable.'
 view16(74,'EMERGENCY PANEL   /   10 A AVAILABLE','The night load',
 '<p>Route each breaker to the drain or the phones. Both need their rated current. Circuit IV keeps the recorded names live when routed to Phones.</p>'+
 '<div class=grid16>'+cells+'</div>'+[['Drain',pump,6],['Phones',10-pump,4]].map(([name,n,target])=>
 '<div class=meter16><span>'+name+'</span><div><i style="width:'+10*n+'%;background:'+(n===target?'#93edd1':'#ffa968')+'"></i><b style="left:'+10*target+'%"></b></div><strong>'+n+' / '+target+' A</strong></div>').join('')+
 '<p class=muted15>'+(err?status:'Select a breaker to move its full load. Both meters must reach their white marks.')+'</p>',
 btn('Test the feed',()=>{if(pump!==6){d.attempt=Math.min(99,d.attempt+1);save();return split16(true)}d.split=d.loop&8?2:1;save();fileLine16()},'primary')+btn('Step away',roomHud16),-1,roomHud16)
}
function proof16(d){
 return {tape:d.split===1||d.route===2,privateCode:d.reply===1&&!!(d.asks&4),second:d.route===1||d.source===1}
}
function fileLine16(){
 let d=memory16(),p=proof16(d);acts=[]
 let narrative=d.split===1?'Circuit IV feeds the archive. The names on every call are still legible.':d.route===2?'Circuit IV feeds the drain. The battery buys the archive one last hour.':'Circuit IV feeds the drain. The names will fade. Your ticket is the only surviving address.'
 let consent=p.privateCode||d.source===2
 let option=p.second&&consent?'Present both addresses without June’s recording. The collector’s identity stays off the record.':!p.second?'A second address requires a return receipt or a sealed household file.':'A private shift code or the earlier pulse broadcast can authenticate the addresses.'
 function commit(k){
  if(d.stage!==2||d.exchange!==7||amps16(d.loop)!==6||k===2&&!p.tape||k===3&&!(p.second&&consent))return
  d.choice=k;d.stage=3;save();clearSpace16();stop16();acts=[]
  let arrival=[
   '', 'You cut the outgoing wire. In the dark, the phones keep ringing between apartments.',
   d.source===3?'The existing audit accepts a second reel. June pulls her chair very close to the exit.':'A courier winds the tape around a pencil. At every turn you hear another person say their address.',
   'June reads two addresses into the line. You hear the clerk hesitate before issuing a second key.'
  ][k]
  view16(75,'SERVICE LIFT    /    ASCENDING','A familiar sound',
   '<p>'+arrival+'</p><p>On the ride home, something inside the lift answers a knock you haven’t made yet.</p>',
   btn('Go home',()=>enterSite16(0),'primary')+btn('Export save',download),3,()=>enterSite16(0))
 }
 view16(74,'EMERGENCY PANEL    /    BALANCED','Who owns the call?',
 '<p>'+narrative+'</p><div class=evidence15><b>The private line</b>Keep the calls local. The rent collector stays in business.</div>'+
 '<div class=evidence15><b>The original voices</b>'+(p.tape?'An auditor can follow the money. The callers will be identifiable.':'Reconnect IV to Phones to retain the archive.')+'</div>'+
 '<div class=evidence15><b>Two addresses</b>'+option+'</div><p class=muted15>The next filing is permanent in this save.</p>',
 btn('Keep it local',()=>commit(1),'primary')+(p.tape?btn('Send the tape',()=>commit(2)):'')+(p.second&&consent?btn('File two addresses',()=>commit(3)):'')+btn('Save slots',()=>shelf16(fileLine16))+btn('Rewire',()=>split16())+btn('Step away',roomHud16),-1,roomHud16)
}
function returnHome16(k){
 let d=memory16();acts=[]
 if(k===0){
  d.returnClue=1;save()
  return view16(71,'APT 71   /   00:06','One floor down',
  '<p>The outline of the stove is gone. A rectangle of clean tile has appeared on the ceiling instead. The glass of water tips against the wall.</p><p>For the first time in years, you can smell onions burning.</p>',
  btn('Answer the landing',roomHud16,'primary'),-1,roomHud16)
 }
 if(k===1)return view16(72,'APT 71   /   PLAYBACK','A second copy','<p>The same tape. This time, behind the voice, a kettle is boiling.</p>',btn('Set it down',roomHud16,'primary'),0,roomHud16)
 if(k!==2||!d.returnClue)return tip('Check the kitchen, then return to the intercom.')
 view16(72,'APT 71   /   INCOMING','The other tenant',
 '<p>“There’s a delivery for the old tenant,” a man says. “Are you still using his name?”</p><p>The speaker crackles. You have time for one question.</p>',
 btn('Ask for his name',()=>finishTenant16(1),'primary')+btn('Ask what he brought',()=>finishTenant16(2))+btn('Wait',roomHud16),-1,roomHud16)
}
function finishTenant16(n){
 let d=memory16()
 if(d.stage!==3||!d.choice||!d.returnClue||d.finish)return
 d.finish=n;d.stage=4;let a=state()
 a.credits=Math.min(10000,a.credits+(d.route===2?18:14))
 a.xp=Math.min(10000,a.xp+1)
 a.rep[d.choice-1]=clamp(a.rep[d.choice-1]+2,-100,100)
 save();clearSpace16();stop16();after16()
}
function fieldReport16(){
 let d=memory16()
 return ['','Only the private lines remain. The tenants can call each other without going through City Hall.',
 'The recording is in the auditor’s hands. Every caller is now a named witness.',
 'The city has accepted a second address. The residents have standing to appeal their leases.'][d.choice]
}
function after16(){
 let d=memory16();acts=[]
 let clue=d.finish===1?'“Renn,” he says. Then the line goes dead. You find the name on a repair slip inside the handset. The job is scheduled for tomorrow.':'“A stove,” the man says. “You’ve had it out on loan for eleven years.” The lift indicator sticks between floors.'
 view16(75,'FIELD CASE 02   /   FILED','A repair for tomorrow',
 '<p>'+clue+'</p><p><em>'+fieldReport16()+'</em></p><p class=muted15>'+budget()+'</p>',
 btn('Case board',()=>{sheet16=false;reading15=false;tags.hidden=false;case10()},'primary')+btn('Export save',download)+btn('Title',leave16),-1,leave16)
}
function key16(e){
 if(!flat16&&!sheet16)return false
 if(!e.repeat){
  let k=e.key.toLowerCase()
  if(sheet16){if(k==='escape'&&closeSheet16)closeSheet16()}
  else if(k==='e')use16()
  else if(k==='j'||k==='escape')notes16()
 }
 return true
}
