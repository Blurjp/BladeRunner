function hud39(r,g){
 const h=r.d.half39,f=r.stage38,q=f.walk39,walk=h.mode==='walk',id=words39[h.cue]?.[0]
 if(q.hidden){ui.innerHTML='';return}
 const active=nextStop39(h),goal=q.target>=0?q.target:active,near=q.near
 const view=h.mode==='line',press=h.mode==='press',at=h.at
 const run=g('l','Save & exit'),back=g('esc',q.target>=0?'Stop':walk?'Cabin':'Back')
 const menu=g('j',f.notes?'Close notes':'Notes')+g('m',s.mute15?'Unmute':'Mute')+run+back
 let title='<label>South Port &nbsp; / &nbsp; 06</label><h2>Half Fare</h2>'
 let top=menu,bottom='',buttons='',middle=''
 if(f.notes){
  const entry=(tag,txt)=>'<article><label>'+tag+'</label><p>'+txt+'</p></article>'
  middle='<section class="log39"><label>Investigation &nbsp; / &nbsp; Station Six</label><h2>'+(h.choice<0?'The red glove':results39[h.choice])+'</h2><p>'+goal39(h)+'</p>'+
    (h.talked?entry('Passenger account','A fee has been coming out of Eli’s pay since childhood.'):'')+
    (h.key?entry('Locker 4B',h.open?'One transfer. Two children at a stop.':'Ada released the middle locker. Lift the handle.'):'')+
    (h.thread?entry('Red yarn',h.chain?'Two children shared the pair. Ada knows an old crew rule.':'Ask Ada why the thread is still attached.'):'')+
    (h.heard?entry('Punch order','Station 06. Locker 4B. '+bells39(h)+' bells on the night line. Use the number from each.'):'')+
    (h.listened?entry('The second passenger','Eve told you why the driver cut the thread.'):'')+
    (h.post>=0?entry('Night post',h.delivered?'A reply is waiting on the night line.':'Sent. Ride the train to the next stop.'):h.choice>=0?entry('Night post','Use B on the train to find your letter.'):'')+
    (h.punched?entry('Ticket','The receipt lists Eli and Eve North on a single fare.'):'')+
    '<small>WASD &nbsp; Move &nbsp; / &nbsp; Shift &nbsp; Run &nbsp; / &nbsp; Drag &nbsp; Look &nbsp; / &nbsp; V &nbsp; Camera &nbsp; / &nbsp; H &nbsp; Hide HUD</small></section>'
  buttons=g('j','Close notes','gold28')+g('p','Export save')
 }else if(walk){
  top=g('v',h.pos.first?'Third person':'First person')+g('c','Room to Grow')+menu
  const target=spots39[goal][0]
  middle='<section class="way39"><label>'+(q.target<0?'Next stop':'Walking')+' &nbsp; / &nbsp; '+target+'</label><b class="range39"></b></section>'
  bottom='<div class="task39">'+goal39(h)+'</div>'
  buttons=(near>=0?g('e',spots39[near][0],'gold28'):'')+g('g',q.target===active?'Stop':'Follow clue',near<0?'gold28':'')+
   spots39.map(([name],i)=>g(String(i+1),['Nina','Ada','Locker','Punch','Phone','Gate'][i],q.target===i?'selected39':'')).join('')
  bottom+='<div class="move39">WASD move &nbsp; · &nbsp; Drag or ← → look &nbsp; · &nbsp; Shift run &nbsp; · &nbsp; E interact &nbsp; · &nbsp; H hide</div>'
 }else{
  const loc=spots39[at][0]
  title='<label>06 &nbsp; / &nbsp; '+(view?(at>=2?loc:'Alterations'):'Half Fare')+'</label><h2>'+(view?castNames39[id]:loc)+'</h2>'
  if(view){
   top=g('r','Replay')+g('t',h.auto?'Auto on':'Auto off')+menu
   bottom='<p>“'+words39[h.cue][1]+'”</p>'
   title+='<div class="time39"><i></i></div>'
   if(h.cue==='decide'&&!h.chain)bottom+='<small>'+(!h.thread?'The loose wool in 4B may tell you more.':'Ada might recognise the knot.')+'</small>'
  }else if(h.mode==='locker'){
   bottom='<p>'+(!h.key?'The centre door is locked. Ada has the key.':h.choice===1?'Only a little red lint remains.':h.open?'The yarn runs under the cuff.':'4B. The paint has worn away under the handle.')+'</p>'
  }else if(h.mode==='phone'){
   bottom='<p>'+(h.delivered?'A reply from the train.':h.choice>=0?'One message waiting.':h.punched?'Two names. One fare.':h.heard?'The driver can repeat the signal.':'A call is waiting on the night line.')+'</p>'
  }else if(h.mode==='bell'){
   bottom='<label>Driver’s signal &nbsp; / &nbsp; Count the bells</label><p class="calls39">'+(q.rings?q.rings+' / '+(q.rings===bells39(h)?'Signal complete':'Bell'):'Listening…')+'</p>'
  }else if(h.mode==='gate'){
   bottom='<p>'+(h.choice<0?'Nightjar is at the gate. Your case will be here when you get back.':'Your transfer opens the platform at '+destinations39[h.choice]+'.')+'</p>'
  }else if(press){
   if(h.heard&&!h.punched){
    middle='<div class="dials39"><label>STATION &nbsp; / &nbsp; LOCKER &nbsp; / &nbsp; BELLS</label><div>'+
     h.digits.map((n,i)=>'<b class="'+(h.index===i?'on39':'')+'">'+n+'</b>').join('')+'</div><small>Type three digits or turn the wheels.</small></div>'
    bottom='<small>'+(q.note||'One digit per wheel. J opens the field notes.')+'</small>'
    const dial=(k,title)=>btn('<kbd>'+k+'</kbd> '+title,()=>key39(r,{'←':'arrowleft','→':'arrowright','↑':'arrowup','↓':'arrowdown'}[k]))
    buttons=dial('←','Left')+dial('→','Right')+dial('↑','+1')+dial('↓','−1')+g('e','Punch','gold28')
   }else{
    bottom='<p>'+(h.punched?'The ticket has already been issued.':h.open?'You need the driver’s signal. Try the night line.':'A transfer is required. Try locker 4B.')+'</p>'
    buttons=g('e','Step away')
   }
  }
  if(!press){
   const o=options39(h)
   buttons=o.map(([label],j)=>g(o.length===1?'e':String(j+1),label,o.length===1?'gold28':'')).join('')
  }
 }
 ui.innerHTML='<div class="sky28 concourse39 '+(walk?'walk39':'')+'"><header><div>'+title+'</div><nav>'+top+'</nav></header>'+middle+
  '<footer>'+bottom+'<nav>'+buttons+'</nav></footer></div>'
}
