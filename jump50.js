// Optional chapter start. The ticket and the walk live on the UI controller.
// Only the explicit boarding key at Bay 2 can commit a history to this save.
const histories50=[
 {name:'Mika Frost',route:'Keep the lift. Ring the harbour bell.',
  recap:'The clinic van is out of service. Mika took you under the quay. Six neighbours need somewhere to sleep tonight. She’s putting the café tables together.',
  view:'ramp',shared:true,warn:'van',rescue:'axle',guide:'mika',first:'laundry',ask:'guide',choice:'bell'},
 {name:'Tomas Vega',route:'Keep the van. Open the kitchen drain.',
  recap:'The coach lost its lift. Tomas took you under the quay. Six neighbours can stay in their rooms. Their kitchen is flooded. Tomas has offered to carry supper down.',
  view:'window',shared:false,warn:'cab',rescue:'ramp',guide:'tomas',first:'pump',ask:'eli',choice:'drain'}
]
function canJump50(r){
 const {half39:h,court40:c,cross41:d}=r.d,p=h.pos
 return d.fare48===null&&!d.riding48&&h.on&&h.mode==='walk'&&c.mode==='walk'&&!r.stage38.notes&&
  p.z<=28.6&&core41(p.x,p.z)&&d.board.phase==='foot'&&!d.ship.pilot&&!boardTag42(d,p)&&
  d.site===-1&&d.level===-1&&!d.elevator&&!d.deck44&&!d.sitting47&&!d.phone44&&
  !d.hearing44&&!d.line45&&!d.atTable45
}
function jumpFare50(d,n){
 const history=histories50[n-1]
 if(d.fare48!==null||!history)return null
 const b=first48(d)
 // Reuse both authored choice graphs. Existing supper and bench promises are
 // picked up by the normal constructors. Optional field notes stay unread.
 function finish(state,actions,act){
  if(!state)return false
  for(let i=0;i<128&&!state.done;i++){
   if(state.place==='either'){
    if(!choosePlace49(state,history.first))return false
    continue
   }
   const opts=actions(state)
   const pick=opts.length===1?0:opts.findIndex(o=>o.data&&Object.entries(o.data).every(([k,v])=>history[k]===v))
   if(pick<0||!act(state,pick))return false
  }
  return !!state.done
 }
 if(!finish(b,actions48,act48))return null
 // Both platforms use the same open doorway and local rider frame. Park
 // the empty coach at the far end of 07 without rendering a second coach.
 const trip=Object.assign(initialTrip48(),{leg:'out',distance:420,started:true,out:true})
 const f={b,trip,sky:d.forecast44===3?2:0,trace:initialTrace48(),age:0,card:null,first:false,free:false,
  foot:{...destination49('top'),pitch:-.04}}
 const u=state49(f),a=first49({...d,fare48:f})
 if(!finish(a,actions49,act49))return null
 u.story=a;u.gate=1;u.wet=a.choice==='drain'?1:0
 return f
}
function panelJump50(g,q){
 const n=q.item44,history=histories50[n-1]
 const tag='Chapter start &nbsp; / &nbsp; '
 if(q.panel44==='confirm50'&&history){
  const html='<p><b>'+history.name+'</b></p><p>'+history.recap+'</p>'+
   '<p>Starting here saves this history for Salt Bend and The Clean Plate. You’ll join your guide at North Apron. Other cases stay as you left them.</p>'
  pane44(g,'Room Tone',tag+'Bay 2',html,g('z','Change history')+g('8','Start Room Tone','gold28'),'file44 jump50')
  return
 }
 const cards=histories50.map(({name,route},i)=>g(String(i+1),'<b>'+name+'</b><span>'+route+'</span><em>'+
  (n===i+1?'Selected':'')+'</em>',n===i+1?'active44':'')).join('')
 const html='<p>A sound engineer on Lower Street wants you to listen to four seconds of tape.</p>'+
  '<p>Choose a history to skip Salt Bend and The Clean Plate. To play both yourself, go back and take coach 07.</p>'+
  '<article>'+cards+'</article><p>'+(history?'Walk to Bay 2. Press 8 there to save this history and start the chapter.':
  'Pick a guide. You can still change your mind at the bench.')+'</p>'
 pane44(g,'Room Tone',tag+'Station Six',html,g('z','Cases')+(history?g('g','Walk to Bay 2','gold28'):''),'file44 jump50')
}
function keyJump50(r,q,k,open,close){
 const d=r.d.cross41,p=r.d.half39.pos,n=q.item44,confirm=q.panel44==='confirm50'
 if(!canJump50(r))return close()
 if(k==='z')return confirm?open('jump50',n):open('ledger')
 if(!confirm&&(k==='1'||k==='2'))return open('jump50',+k)
 if(!histories50[n-1])return true
 if(!confirm&&k==='g'){
  if(usable48(d,p))return open('confirm50',n)
  guide44(r,{place:spot47})
  q.toBay50=n
  return true
 }
 if(confirm&&k==='8'&&usable48(d,p)){
  const fare=jumpFare50(d,n)
  if(!fare)return open('jump50',n)
  const next={...d,fare48:fare,riding48:true}
  // Validate the entire proposed district before changing one field.
  try{validate41({sky28:{...r.d,cross41:next}})}
  catch{return open('jump50',n)}
  d.fare48=fare
  return board48(r,q,d)
 }
 return true
}
function walkJump50(r,q,k,refresh){
 if(k==='escape'){
  q.toBay50=0;cancel44(q)
  return refresh()
 }
 if(k==='8'||k==='e'||k==='enter')return true
 if(k!=='m')q.toBay50=0
 return false
}
function arrivalJump50(r,q,d,p){
 const n=q.toBay50
 if(!n)return
 if(q.target===spot47&&!q.panel44)return
 q.toBay50=0
 if(q.target<0&&!q.panel44&&canJump50(r)&&usable48(d,p)){
  q.panel44='confirm50';q.item44=n;keys={}
 }
}
