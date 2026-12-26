function invite45(g,d){
 const b=d.supper45
 const body='<div class="bill45"><div><span>LAMPLIGHT &nbsp; / &nbsp; C15 · G</span><b>Table 4</b><p>'+
 (b?.done?receipt45(d):b?'I left something half finished at Lamplight. Simon’s kept my place.':
 'Simon called. Someone booked me a table at Lamplight. He won’t say who. He wants me to leave the chair alone.')+
 '</p></div><div class="stub45"><span>COPPER BANK</span><strong>04</strong><small>Window booth<br>One guest</small></div></div>'+
 '<div class="hint45">Follow the route to the tin. Press E when you reach Table 4. If you’ve landed on the roof, press G to take the lift to the table.</div>'
 pane44(g,supper45.title,'The Night Register &nbsp; / &nbsp; '+(b?.done?'Return visit':b?'In progress':'An invitation'),body,
  g('z','Cases')+(b?.done?g('n','Night line'):'')+g('g','Walk','gold28')+g('f','Pin for flight'),'invite45')
}
function updateSlider45(b){
 const el=ui.querySelector('.slide45')
 if(!el)return
 const tear=b.node==='tab',v=tear?b.tear:b.detent/2
 el.style.setProperty('--progress',v*100+'%')
 el.setAttribute('aria-valuenow',String(tear?Math.round(v*100):b.detent))
 const label=ui.querySelector('.amount45')
 if(!label)return
 if(tear)label.textContent=Math.round(v*100)+'%'
 else{
  const {fromKit,fromEli}=supperBalance45(b)
  label.textContent='Kit  '+fromKit+'   /   Eli  '+fromEli+'   ·   '+supper45.nodes.rail.choices[b.detent][0]
  ui.querySelectorAll('.price45').forEach((x,j)=>x.setAttribute('aria-pressed',j===b.detent?'true':'false'))
 }
}
function dragTable45(r,q,d){
 const rail=ui.querySelector('.slide45'),b=d.supper45
 if(!rail)return
 const tear=b.node==='tab'
 let id=null,start,dx,first
 const move=e=>{
  if(e.pointerId!==id||!d.atTable45||!rail.isConnected)return
  const v=(e.clientX-start)/dx
  if(tear)b.tear=clamp(Math.max(b.tear,first+v),0,1)
  else b.detent=Math.round(clamp(v,0,1)*2)
  updateSlider45(b)
 }
 rail.onpointerdown=e=>{
  if(id!=null||e.button!==0)return
  e.preventDefault();id=e.pointerId;rail.setPointerCapture(id)
  const rect=rail.getBoundingClientRect()
  q.drag45=true;first=b.tear;start=tear?e.clientX:rect.left
  dx=rect.width*(tear?.78:1);move(e)
 }
 rail.onpointermove=move
 const finish=e=>{
  if(id!==e.pointerId)return
  if(e.type==='pointerup')move(e)
  id=null;q.drag45=false;save()
  if(tear&&b.tear===1&&d.atTable45&&b.node==='tab')advanceTable45(r,q,d)
 }
 rail.onpointerup=rail.onpointercancel=rail.onlostpointercapture=finish
 updateSlider45(b)
}
function hudTable45(r,g,q,d){
 const b=d.supper45,tag=b.node,n=supper45.nodes[tag],line=kitchenLine45(d),a=n.action
 const speaker=line?({33:'Simon Holt',29:'Alice Hartwell',65:'Eve North'})[line[0]]:'Table Four'
 const source=line?.[0]===29?'Press clip':line?.[0]===65?'Booth phone':'Lamplight'
 const top=(line?g('r','Replay'):'')+g('t',r.d.half39.auto?'Auto on':'Auto off')+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')+g('esc','Leave')
 const card=n.card&&supper45.cards[n.card]
 let spoken=line?'“'+line[1]+'”':'',note='',controls='',tool=''
 if(a==='tear'||a==='split'){
  const tear=a==='tear'
  spoken=tear?'Hold the top flat. Draw the lower tab to the right.':'One bowl · Sixpence'
  tool='<div class="action45"><span class="slide45" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="'+(tear?100:2)+'" aria-label="'+(tear?'Tear the bill':'How to pay')+'"><i></i></span><b class="amount45"></b></div>'
  if(tear)controls=g('e','Hold to tear','gold28')
  else controls=n.choices.map((c,i)=>g(String(i+1),['Kit','Halves','Eli'][i],'price45')).join('')+g('e','Pay','gold28')
 }else if(a==='finish'){
  spoken=spoken||(b.visit?'The window is still warm.':'The One Who Pays')
  note=d.photo45<0?'Eve left a message · K then 5 then N · Night line':editions45[d.photo45]
  controls=g('e','Stand up','gold28')
 }else if(n.choices){
  if(!spoken)spoken=tag==='chairNote'?supper45.cards.question:tag==='answer'?'What do you put on the back of the invitation?':'Eve waits on the line.'
  controls=n.choices.map(([label],j)=>g(String(j+1),label)).join('')
 }else{
  if(!spoken)spoken=a==='open'?'A biscuit tin. Someone’s written my name on the lid.':a==='send'?'The slot under the glass is just wide enough.':card||''
  const caption=({lid:'Lift the lid',paper:'Press the clip',pencilTime:'Listen',scrape:'Sit down'})[tag]||
    (a==='send'?'Slide the tin across':tag==='receiver'?'Pick up':'Continue')
  if(q.clock>=silentPause45(b))controls=g('e',caption,'gold28')
 }
 if(['guest','centre','host'].includes(tag))note='On the card &nbsp; / &nbsp; '+supper45.cards.reply
 else if(tag==='receiver')note='Kit’s invitation &nbsp; / &nbsp; Would you come to tea with me?'
 else if(tag==='yes'&&b.note)note='In your hand &nbsp; / &nbsp; I was hoping you would.'
 ui.innerHTML='<div class="sky28 supper45"><header><div><label>'+source+' &nbsp; / &nbsp; C15 &nbsp; · &nbsp; 04</label><h2>'+speaker+'</h2>'+(line?'<div class="time39"><i></i></div>':'')+'</div><nav>'+top+'</nav></header><footer>'+
 (note?'<small>'+note+'</small>':'')+'<p>'+spoken+'</p>'+tool+'<nav>'+controls+'</nav></footer></div>'
 dragTable45(r,q,d)
}
