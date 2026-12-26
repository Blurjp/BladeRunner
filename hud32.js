function caseButton32(r,g){
 if(r.hidden)return
 const el=ui.querySelector('.sky28')
 if(!el)return
 const bar=el.querySelector('footer nav')
 const loft=r.room&&oldSites32.indexOf(r.address.id)
 bar?.insertAdjacentHTML('afterbegin',g('k','New cases','key32')+(loft>=0&&r.room?g('i',sites32[loft][1],'gold28'):''))
 el.insertAdjacentHTML('beforeend','<div class="voice32" hidden></div>')
 subtitles32(r)
}
function docket32(r,g){
 const b=r.d.clues32
 let section=(book,k)=>{
  let result=k?count32.outcomes[b.file]:tone32.consequences[b.vote]
  let summary=result?result[1]:book.brief
  if(k&&echoes32(r))summary=b.liner?'Inside the lining &nbsp; / &nbsp; '+echoes32(r):'One address left. Reopen the wall safe at Pearl Heights to check the lining.'
  return '<article><label>CASE &nbsp; 0'+(k+1)+' &nbsp; / &nbsp; '+(result?'Filed':k?bitCount28(b.witness)+' of 6 witnesses':(b.channel===3?'Tracks compared':'Two audio tracks'))+'</label><h2>'+book.title+'</h2><p>'+summary+'</p>'+
  book.sites.map(([name,desc,n,brief],j)=>{
   const i=k?j+3:j,bits=read32(r,i),checked=k&&b.witness>>j&1
   return btn('<kbd>'+(i+1)+'</kbd><span><strong>'+name+'</strong><small>'+desc+(checked?'  ·  Witness ✓':'')+'</small></span><i>'+bitCount28(bits)+'/3</i>',()=>keyAction28(r,String(i+1)),bits===7?'done32':'')
  }).join('')+
  '<p class="hint32">'+(result?result[0]:k?'Follow at least one lead at each stop. File at the police desk.':'Recover the toast, visit the clinic and compare both tracks at the studio. Decide at the live microphone.')+'</p></article>'
 }
 ui.innerHTML='<div class="sky28 menu28 docket32"><header><div><label>SOUTH PORT &nbsp; / &nbsp; FIELD NOTES</label><h2>Night enquiries</h2></div><nav>'+g('v',r.approach32?'Stop in the air':'Fly & enter','gold28')+g('Esc','Back')+'</nav></header><section>'+section(tone32,0)+section(count32,1)+'</section><div class="route32">'+(r.approach32?'Choose a building to hover outside it. Take control or press G to land.':'Select an address to walk inside. V switches to a fly-by. Esc cancels guidance.')+'</div></div>'
}
function roomHud32(r,g){
 if(r.hidden){ui.innerHTML='';return}
 const i=r.room.venue,j=r.focus,b=r.d.clues32,bit=read32(r,i),up=i<3
 const [name,desc,n,brief]=sites32[i],story=up?tone32:count32,act=up?0:1
 const end=up?tone32.consequences[b.vote]:count32.outcomes[b.file]
 const ready=required32(b,act),where=i===2||i===4,expert=full32(b,act)
 const step=up?'L'+n:'Street'
 let extra='',info='',tag=''+bitCount28(bit)+' / 3   ·   '+(end?end[0]:up?'Room Tone':'The Short Count')
 if(j>=0){
  const item=r.room.spots[j]
  info='<label>'+desc+'</label><h3>'+item.name+'</h3><p>'+item.text+'</p>'
  if(i===5&&j===0&&echoes32(r))info='<label>Inside the lining</label><h3>A seventh door</h3><p>'+echoes32(r)+'</p>'
  if(i===2&&j===0)extra=g('[','Vote '+(b.channel&1?'✓':''))+g(']','Wedding '+(b.channel&2?'✓':''),'gold28')
  else if(up||j===0)extra=g('r',up?'Replay':n)
  if(where&&j===2){
   if(!end){
    if(ready)extra+=g('p',up?'Open line':'File report','gold28')
    else info+='<p class="advice32">'+(up?'Find the wedding tape and one hospital record. Listen to both channels at the mixer.':'Collect one clue at each of the six addresses first.')+'</p>'
   }else info+='<p class="advice32">'+end[1]+'</p>'
  }
  extra+=g('e','Close')
 }
 let tools=r.room.spots.map((t,k)=>g(String(k+1),t.name+(bit>>k&1?' ✓':''),k===j?'gold28':'')).join('')
 if(!up)tools+=g('t',residents18[count32.witnesses[i-3][0]].name+(b.witness>>(i-3)&1?' ✓':''))
 else if(end)tools+=g('t','After the call')
 tools+=g('f',up?'Lobby':'Street')
 if(r.decide32){
  info='<label>'+story.title+'</label><h3>'+(up?'Who goes on air?':'Who gets the evidence?')+'</h3><p>'+(up?'Release Cal’s words or request a private hearing.':'Hand over your evidence or give the families time to act.')+'</p>'
  if(!expert)info+='<p class="advice32">'+(up?'All nine recordings unlock a private line.':'All eighteen objects and six witnesses unlock both ledgers.')+'</p>'
  extra=story.options.slice(0,expert?3:2).map((t,j)=>g(''+(j+1),t,j===2?'gold28':'')).join('')+g('Esc','Wait')
  tools='';tag='This choice is saved'
 }
 const header='<header><div><label>'+step+' &nbsp; / &nbsp; '+desc+'</label><h2>'+name+'</h2></div><nav>'+(r.decide32?'':g('k','Cases','key32')+g('v','View')+g('Esc','Menu'))+'</nav></header>'
 ui.innerHTML='<div class="sky28 inside32 '+(info?'inspect32':'')+'">'+header+
  (info?'<aside>'+info+'<nav>'+extra+'</nav></aside>':'')+
  '<div class="voice32" hidden></div><div class="countin32"></div><footer><div class="meter32">'+tag+'</div><nav>'+tools+'</nav><div class="guide28">'+(end?end[1]:brief)+'</div></footer></div>'
 subtitles32(r)
}
