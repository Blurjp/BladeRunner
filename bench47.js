// Saved decisions live on the same cross41 object as the signed report.
// Lou's memory is a snapshot. A report heard on a later day can't change it.
const defaults47=()=>({standby47:null,sitting47:false,returned46:false})
function openSeat47(d){return d.channel46?.ending!=null}
function see47(b){return b?.at==='end'}
function usable47(d,p){
 return openSeat47(d)&&bySeat47(p)&&d.board.phase==='foot'&&!d.ship.pilot&&d.level===-1&&!d.elevator&&!d.deck44&&d.site<0&&
   !d.line45&&!d.atTable45&&!d.phone44&&!d.hearing44
}
function check47(d,p){
 const b=d.standby47,c=d.channel46
 if(typeof d.sitting47!=='boolean'||typeof d.returned46!=='boolean')return false
 if(d.returned46&&(typeof c?.at!=='string'||!c.at.endsWith('Later')))return false
 if(b==null)return b===null&&!d.sitting47
 if(!c||b.report!==c.ending||b.pilot!==c.pilot||b.heard!==c.heard||b.returned&&!d.returned46||!valid47(b))return false
 if(b.kit&&!(d.supper45?.done&&d.supper45.pay==='kit'))return false
 return !d.sitting47||usable47(d,p)
}
function meet47(r,q,d){
 if(!usable47(d,r.d.half39.pos))return false
 if(!d.standby47)d.standby47=first47(d)
 else if(d.standby47.at==='depart')visit47(d.standby47)
 if(!d.standby47)return false
 cancel44(q);q.panel44=null;d.sitting47=true
 enter39(r)
 return true
}
function waitSeat47(b){
 return ({wake:1.76,tryTaps:.34,depart:b.choice==='private'?.78:.25,second:.21,quiet:.26})[b.at]||0
}
function keySeat47(r,q,d,k){
 const b=d.standby47,a=actions47(b),use=k==='enter'||k==='e',prev=b.at
 if(k==='escape')d.sitting47=false
 else if(k==='m'){
  s.mute15=!s.mute15
  if(!s.mute15)unlockBus17()
 }else if(k!=='r'){
  if(q.clock<waitSeat47(b))return true
  if(!a.length&&use)d.sitting47=false
  else{
   let i=use&&a.length===1?0:'12345'.indexOf(k)
   if(b.at==='hand'){
    if(k==='arrowleft')i=a.findIndex(x=>x.data?.hand===b.hand-5)
    if(k==='arrowright')i=a.findIndex(x=>x.data?.hand===b.hand+5)
    if(use)i=a.findIndex(x=>b.hand>=50?x.to==='felt':x.data?.hand===b.hand+5)
   }
   if(!act47(b,i))return true
   if(prev===b.at){hud28(r);save();return true}
  }
 }
 enter39(r)
 return true
}
function playSeat47(r){
 const b=r.d.cross41.standby47,line=line47(b),q=r.stage38.walk39
 q.nextLine47=b.at==='wake'&&b.choice==='private'?line:null
 if(line&&!q.nextLine47)play33(r,[line.actor,line.text])
}
function seatNews47(g,d){
 const b=d.standby47,back=b?.at==='depart',met=b?.visit
 const note=see47(b)?({
   call:'We agreed she could call. Two rings, then she lets me sleep.',
   bench:'We have the bench and the first bus. We agreed to leave it there.',
   once:'I never promised another morning. She let me stay till the bus came.'
 })[b.future]:back?'Next morning. The first coach is due at five. Lou’s back at Bay 2.':
 met?'There is still a little time before the first bus.':b?'Lou has kept my place under the awning.':
 'Lou Mercer left a message at the depot. “The first one leaves at five. If you’re still up, I’ll be outside Six.”'
 const body='<div class="bill45"><div><span>STATION SIX &nbsp; / &nbsp; BAY 2</span><b>North Apron</b><p>'+note+
  '</p></div><div class="stub45"><span>CREW BUS</span><strong>07</strong><small>South Port<br>First coach</small></div></div>'+
  '<div class="hint45">Look for the clock on the bench outside the main doors. Press E when you reach Lou. From Nightjar fly to Station Six and leave the aircraft first.</div>'
 pane44(g,'The Standby Seat','Station Six &nbsp; / &nbsp; '+(met||back?'Another morning':'First coach'),body,
  g('z','Cases')+g('g',see47(b)?'Return to the bench':back?'Meet Lou again':'Walk to Bay 2','gold28'),'invite45')
}
function seatHud47(r,g,q,d){
 const b=d.standby47,line=line47(b),a=actions47(b)
 const controls=a.length?a.map(({label},i)=>g(a.length===1?'e':String(i+1),label,a.length===1||b.at==='hand'&&a[i].to==='felt'?'gold28':'')).join(''):g('e','Stand up','gold28')
 const tip=b.at==='hand'?' &nbsp; / &nbsp; ← → Adjust &nbsp; · &nbsp; E '+(b.hand<50?'Forward':'Set'):''
 const hint=line.caption||(!a.length?(b.visit?'North Apron · First coach':'Stand up first · K then 7 · Another morning'):b.visit?'Another morning':'South Port · Bay 2')
 ui.innerHTML='<div class="sky28 supper45 seat47"><header><div><label>The Standby Seat &nbsp; / &nbsp; Station Six</label><h2>'+line.speaker+'</h2><div class="time39"><i></i></div></div><nav>'+
  g('r','Replay')+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')+g('esc','Leave')+
  '</nav></header><footer><small>'+hint+tip+'</small><p>'+(q.nextLine47?'[Two taps on the bench]':'“'+line.text+'”')+'</p><nav>'+controls+'</nav></footer></div>'
 if(q.clock<waitSeat47(b)){
  for(const button of ui.querySelectorAll('.seat47 footer button'))button.disabled=true
  q.blocked47=true
 }else q.blocked47=false
}
