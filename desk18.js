function items18(i){
 const n=ledger18().step[i],p=files18[i]
 return p.steps.slice(0,Math.max(0,n)).map((a,j)=>'<div class="clue18"><small>'+numbers18(j)+' &nbsp; / &nbsp; '+residents18[a.npc].name+'</small><h4>'+a.item+'</h4><p>'+a.line+'</p></div>').join('')
}
function file18(i){
 page18('file',()=>journal18('All'))
 const f=ledger18(),p=files18[i],g=say18(i),n=f.step[i],target=target18(i),out=verdict18(i)
 let active=live18(i),open=unlocked18(i)
 let head=header18('cases')
 let command=''
 if(!open)command=btn(i===24?'Check postmarks':'See prerequisite →',()=>i===24?signal18():file18(i-2),'gold18')
 else if(n===-1)command=btn('Meet '+g.name+' →',()=>offer18(i),'gold18')
 else if(active)command=btn(puzzleReady18(i)?'Work the evidence →':'Talk to '+residents18[target].name+' →',()=>next18(i),'gold18')
 else command=btn('Revisit '+g.name,()=>talk18(g.id))
 if(active&&i!==f.track)command+=btn('Track case',()=>{follow18(i);file18(i)})
 if(target>=0&&open&&active){
  const v=residents18[target].venue
  command+=btn('Walk there · '+venues18[v],()=>{follow18(i);walk18(v,target)})
 }
 if(n===-1&&open)command+=btn('Find in 3D',()=>walk18(g.venue,g.id))
 let reports=out?'<p class="label18">Eli &nbsp; / &nbsp; '+out.label+'</p>'+quote18(out.reply)+'<p>'+out.effect+'</p>'+(i===24?quote18(out.echo):''):''
 const lines=n<0?'<p>'+p.hook+'</p>':quote18(p.offer)
 const job=n>=0&&!out?'<p class="label18">'+task18(i)+'</p>':!open?'<p class="label18">'+reason18(i)+'</p>':''
 const log=n<=0?'<p class="faint18">'+(n<0?'Speak to the resident to open this case.':'Interview a witness to log your first piece of evidence.')+'</p>':items18(i)
 set18(head+'<main class="paper18"><article><small>'+status18(i)+' &nbsp; / &nbsp; '+numbers18(i)+' &nbsp; / &nbsp; '+g.name+'</small><h2>'+p.title+'</h2>'+
 lines+job+reports+'<div class="push18">'+command+btn('All cases',()=>journal18('All'))+'</div></article><aside><small>Evidence &nbsp; / &nbsp; '+Math.max(0,Math.min(p.steps.length,n))+' of '+p.steps.length+'</small>'+
 (n>=4?'<p class="label18">'+p.puzzle.success+'</p>':'')+log+'</aside></main>')
}
function puzzle18(i,pick=null,showHint=false,wrong=false){
 if(!puzzleReady18(i))return file18(i)
 page18('puzzle',()=>file18(i));follow18(i)
 const f=ledger18(),p=files18[i],a=p.puzzle,k=a.kind,g=say18(i)
 const dial=k==='dial',order=k==='order',max=order?a.options.length:k==='pair'?2:dial?3:1
 if(!pick)pick=dial?[0,0,0]:[]
 const label={infer:'Select one record',pair:'Choose two records',order:'Select in sequence',dial:'Set each digit'}[k]
 const change=(j,delta=0)=>{
  const list=[...pick]
  if(dial)list[j]=(list[j]+10+delta)%10
  else if(k==='infer')list.splice(0,1,j)
  else if(list.includes(j))list.splice(list.indexOf(j),1)
  else if(list.length<max)list.push(j)
  puzzle18(i,list,showHint)
 }
 const submit=()=>{
  if(pick.length!==max)return tip(label)
  if(!checkEvidence18(i,pick))return puzzle18(i,pick,showHint,true)
  page18('success',()=>file18(i))
  set18(header18('cases')+'<main class="mail18"><small>Evidence matched &nbsp; / &nbsp; '+p.title+'</small><h2>One more question</h2>'+
   '<p class="line18">'+a.success+'</p><div class="push18">'+btn('Report to '+g.name+' →',()=>decision18(i),'gold18')+btn('Walk there · '+venues18[g.venue],()=>walk18(g.venue,g.id))+btn('Review case',()=>file18(i))+'</div></main>')
 }
 let controls=dial?'<section class="dials18">'+a.options.map((label,j)=>'<article><small>'+label+'</small>'+btn('＋',()=>change(j,1))+'<b>'+pick[j]+'</b>'+btn('−',()=>change(j,-1))+'</article>').join('')+'</section>':
 '<section class="select18">'+a.options.map((str,j)=>btn('<b>'+(pick.includes(j)?order?pick.indexOf(j)+1:'✓':'·')+'</b><span>'+str+'</span>',()=>change(j),pick.includes(j)?'picked18':'')).join('')+'</section>'
 let trusted=f.heard[g.id]===7,canHint=trusted||f.faults[i]>=2
 const help=canHint?btn(showHint?'Hide hint':'Show hint',()=>puzzle18(i,pick,!showHint,wrong)):btn('Ask '+g.name.split(' ')[0]+' for context',()=>ask18(g.id))
 let feedback=wrong?'<p role="alert" class="wrong18">These records don’t agree. Check the testimony and try again.</p>':''
 let tipLine=showHint?'<p class="label18">'+a.hint+'</p>':canHint?'':'<p class="faint18">A hint opens after two misses or three personal questions.</p>'
 set18(header18('cases')+'<main class="paper18"><article><small>'+p.title+' &nbsp; / &nbsp; '+label+'</small><h3>'+a.prompt+'</h3>'+controls+
  feedback+'<div class="push18">'+btn('Check evidence',submit,'gold18')+btn('Reset',()=>puzzle18(i,null,showHint))+help+btn('Case file',()=>file18(i))+'</div>'+tipLine+'</article>'+
  '<aside><small>Witness statements</small>'+items18(i)+'</aside></main>')
}
function canWalk18(){return !!(port18&&port18.view==='walk'&&ward18)}
function walk18(v,guide=-1,warp=false){
 let f=ledger18();port18.v=f.venue=v;save()
 if(!ward18||ward18.venue!==v)openWard18(v)
 ward18.seek=-1
 const r=ward18,id=guide!==-1?guide:target18(f.track)
 r.guide=id>=0&&residents18[id].venue===v?id:-1
 if(warp&&r.guide>=0)warpWard18(id)
 resumeWalk18(guide>=0)
}
function resumeWalk18(keepGuide=false){
 if(!ward18)return board18()
 const r=ward18,v=r.venue,f=ledger18()
 page18('walk',()=>board18(v));port18.v=f.venue=v
 if(r.seek<0&&keepGuide!==true&&f.track>=0&&target18(f.track)>=0&&residents18[target18(f.track)].venue===v)r.guide=target18(f.track)
 port18.near=-2;port18.lastHud=0;bed16(['exchange','home','home','rail','exchange','home'][v])
 hud18()
}
function hud18(){
 acts=[]
 const r=ward18,v=r.venue,f=ledger18(),n=nearWard18(),t=f.track
 const lost=r.lastFind=findNear18(r),seek=parcels18[r.seek]
 port18.near=n
 const pins=r.people.map(g=>btn('<b>'+((g.id%4)+1)+'</b> '+residents18[g.id].name,()=>{
  r.seek=-1;r.guide=g.id;hud18()
 },r.guide===g.id?'on18':'')).join('')
 const active=t>=0&&live18(t)
 ui.innerHTML='<div class="live18">'+
 '<aside><small>South Port &nbsp; / &nbsp; '+numbers18(v)+'</small><h3>'+venues18[v]+'</h3>'+
 (seek?btn('<small>Lost property</small>'+seek.spot+' · Press F nearby',property18,'tracking18'):active?btn('<small>'+topic18(t)+'</small>'+task18(t),()=>file18(t),'tracking18'):'<p>Choose a name to show a walking route.</p>')+
 '<div class="pins18">'+pins+'</div></aside>'+
 '<canvas id="floor18" width="400" height="320"></canvas>'+
 prompt18(n)+(lost>=0?btn('F &nbsp; Examine · '+parcels18[lost].spot,()=>collect18(lost),'find18'+(n>=0?' other18':'')):'')+
 '<footer>'+btn('Residents · Tab',()=>board18(v))+btn('Casebook · J',()=>journal18())+btn('Lost property',property18)+
 (r.guide>=0&&r.guide!==n?btn('Meet now',()=>{warpWard18(r.guide);hud18()}):'')+
 btn(cinema?'FX on':'FX off',()=>{cinema=!cinema;hud18()})+soundButton16()+btn(port18.fromTitle?'Title':'City',close18)+
 '<span>WASD &nbsp; Move &nbsp; / &nbsp; Shift &nbsp; Run &nbsp; / &nbsp; Drag &nbsp; Turn</span></footer></div>'
 drawFloor18()
}
function drawFloor18(){
 const r=ward18,a=$('floor18')
 if(!a)return
 const c=a.getContext('2d')
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,400,320)
 c.fillStyle='#07131ce8';c.fillRect(0,0,400,320)
 c.translate(200,160)
 c.fillStyle='#2c434e'
 for(let [x,z,w,h] of r.blocks)c.fillRect((x-w)*19,(z-h)*19,38*w,38*h)
 if(r.guide>=0||r.seek>=0){
  const path=trail18(r)
  c.beginPath();c.moveTo(r.x*19,r.z*19)
  for(let [x,z] of path)c.lineTo(x*19,z*19)
  c.strokeStyle='#f8bb73';c.lineWidth=4;c.stroke()
 }
 c.font='bold 19px monospace';c.textAlign='center';c.textBaseline='middle'
 for(let g of r.people){
  c.fillStyle=g.id===r.guide?'#ffbd70':'#95e3d7'
  c.beginPath();c.arc(g.x*19,g.z*19,15,0,2*Math.PI);c.fill();c.fillStyle='#0d1419';c.fillText(''+(g.id%4+1),g.x*19,g.z*19)
 }
 for(const {a} of r.finds)if(!found18()[a.id]){
  c.save();c.translate(a.x*19,a.z*19);c.rotate(Math.PI/4);c.fillStyle='#ffc376'
  const size=r.seek===a.id?9:6;c.fillRect(-size,-size,size*2,size*2);c.restore()
 }
 c.translate(r.x*19,r.z*19);c.rotate(r.yaw);c.fillStyle='white';c.beginPath()
 c.moveTo(0,-13);c.lineTo(9,9);c.lineTo(0,5);c.lineTo(-9,9);c.fill()
}
function frame18(dt){
 if(!canWalk18())return
 tickWard18(dt)
 let n=nearWard18()
 if(n!==port18.near||findNear18(ward18)!==ward18.lastFind)hud18()
 else if(ward18.clock-port18.lastHud>.07){port18.lastHud=ward18.clock;drawFloor18()}
}
function key18(e){
 const k=e.key.toLowerCase()
 if(!port18){
  if(k==='n'&&!e.repeat&&!title&&!modal&&!bay&&!room15&&!flat16&&!sheet16&&!ride&&!run8&&district<0){open18();return true}
  return false
 }
 let walk=canWalk18()
 if(k==='tab'&&walk)e.preventDefault?.()
 if(e.repeat)return true
 if(k==='escape')port18.back?.()
 else if(k==='j')port18.view==='journal'?port18.back():journal18()
 else if(walk&&k==='tab')board18(ward18.venue)
 else if(walk&&k==='f'){if(!collect18(findNear18(ward18)))tip('Walk closer to a gold diamond to inspect it.')}
 else if(walk&&k==='e'){const id=nearWard18();if(id>=0)talk18(id);else tip('Choose a name and follow the amber path.')}
 else if(walk&&/^[1-4]$/.test(k)){ward18.seek=-1;ward18.guide=4*ward18.venue+Number(k)-1;hud18()}
 return true
}
