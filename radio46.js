// Portable case radio. The global controls and Nightjar flight computer still
// own movement, departure and landing. Only accept testimony on a settled deck.
const spool46=player46()
let voice46=null
function silence46(){
 spool46.stop()
 if(voice46){voice46.pause();voice46.removeAttribute('src');voice46=null}
}
function beaconCode46(d){
 const b=d.channel46||first46(d)
 return location46(b,d)
}
function prompt46(d,q,g){
 if(q.hidden||q.map||q.book||q.way42||q.ground43||q.chart43||q.auto44||d.elevator)return ''
 const spot=beaconCode46(d)
 if(!spot.present&&!(d.board.phase==='seat'&&d.channel46&&d.channel46.ending===null&&!d.ship.pilot&&!d.ship.hatch))return ''
 return g('q',spot.present?'Eleven Seconds':'Case radio',spot.present?'gold28':'')
}
function playTrack46(b){
 silence46()
 if(s.mute15||!b)return
 const text=words46(b)[1],clip=typeof audio46!=='undefined'&&audio46[text]
 if(clip){
  const speaker=new Audio('data:audio/mpeg;base64,'+clip[0])
  voice46=speaker;speaker.volume=.9
  speaker.onended=()=>{if(voice46===speaker)voice46=null}
  speaker.play().catch(()=>{if(voice46===speaker)voice46=null})
 }
 if(b.at==='sync'||b.at==='interpret')spool46.play(audioBus17,b.offset)
 else if(b.at==='strip'&&(b.side===1||b.side===4))spool46.play(audioBus17,-3,b.side===1?'cabin':'room')
 else if(b.at==='strip'&&b.side!==null)spool46.play(audioBus17,0,b.side)
 else if((b.at==='monitor'||b.at==='receiver')&&b.dial===1)spool46.play(audioBus17,0,6)
}
function radio46(r,d,q,k,refresh,close){
 const b=d.channel46||first46(d),site=location46(b,d)
 if(k==='escape'||k==='k'){silence46();return close()}
 if(k==='m'){
  s.mute15=!s.mute15
  if(s.mute15)silence46()
  else{unlockBus17();if(site.present)playTrack46(b)}
  return refresh()
 }
 if(!site.present){
  if(k==='f'){
   if('mealPin45' in d)d.mealPin45=false
   d.track44=-1;d.pin44=[site.id,3]
   return close()
  }
  return true
 }
 if(k==='r'){playTrack46(b);return true}
 const actions=actions46(b)
 if(!actions.length&&(k==='e'||k==='enter')){
  if(d.track44<0&&d.pin44?.[0]===site.id&&d.pin44[1]===3)d.pin44=null
  silence46()
  return close()
 }
 let index=k.length===1?'1234567'.indexOf(k):-1
 if(actions.length===1&&(k==='e'||k==='enter'))index=0
 if(b.at==='sync'){
  if(k==='arrowleft')index=actions.findIndex(a=>a.data?.offset===b.offset-1)
  if(k==='arrowright')index=actions.findIndex(a=>a.data?.offset===b.offset+1)
  if(k==='enter'||k==='e')index=actions.findIndex(a=>a.to==='interpret')
 }
 if(!act46(b,index,d,skyMode44(d,r.time)))return true
 d.channel46=b
 const dest=location46(b,d)
 if(site.id!==dest.id){
  silence46()
  if(d.track44<0&&d.pin44?.[0]===site.id&&d.pin44[1]===3)d.pin44=null
 }else playTrack46(b)
 return refresh()
}
function wave46(b){
 // Relative time axis with room and cabin microphones plotted at the same
 // scale as the two-channel playback. Silence has a flat trace.
 const base=159,step=30
 const tape=(name,y,x,col)=>{
  let path='M 34 '+y+' H '+x
  for(const shift of [0,62]){
   const c=x+shift
   path+=' H '+c
   for(let j=0;j<24;j++){
    const v=18*Math.exp(-j*.116)*(j%2===0?-1:1)
    path+=' L '+(c+j+1)+' '+(y+v).toFixed(2)
   }
   path+=' L '+(c+25)+' '+y
  }
  return '<text x="34" y="'+(y-24)+'" fill="'+col+'">'+name+'</text><path d="'+path+' H 561" fill="none" stroke="'+col+'" stroke-width="1.65"/>'
 }
 const offset=3+b.offset
 let ruler=''
 for(let t=-3;t<=12;t++){
  const x=base+t*step
  ruler+='<path d="M'+x+' 21 V138" stroke="'+(t?'#93bac32a':'#fbd39594')+'"/>'
 }
 return '<svg class="trace46" role="img" aria-label="Room taps relative to cabin, '+offset+' seconds" viewBox="0 0 595 151">'+
  ruler+tape('01   CABIN   /   04.11.10',51,base,'#79e2dc')+tape('02   ROOM    /   04.11.'+String(10+offset).padStart(2,'0'),118,base+offset*step,'#ffbf80')+'</svg>'
}
function dial46(b){
 const on=b.dial!==0
 return '<div class="dial46"><span>MAIN <i></i> OFF</span><span class="'+(on?'on46':'')+'">LESSON <i></i> '+(on?'01':'00')+'</span></div>'
}
function radioHud46(g,d,q){
 const b=d.channel46||first46(d),site=location46(b,d)
 const names={69:'Dispatch',118:'Training set',132:'Check flight',105:'Pilot lounge'}
 const [speaker,text]=site.present?words46(b):['Nightjar 07',d.board.phase==='seat'?
  'Set the roof marker. Take off with E. After vertical launch, press G for the approach or fly manually. Wait for the hatch to open, then press Q.':
  'Bring Nightjar to this roof. At Station Six, press B to reach the aircraft. Board, sit and launch with E. In free flight press G to follow the marker. Press Q once parked.']
 const label=site.present?speaker:(b.ending!==null?'Optional return call  /  ':'')+names[site.id]+'  /  '+site.code
 const k=b.at
 const tape=site.present&&['sync','interpret'].includes(k)
 const monitor=site.present&&['monitor','receiver','silence'].includes(k)
 const raw=site.present&&k==='strip'
 const signed=b.ending!==null
 const header='<div class="sky28 radio46"><section><div class="meta46"><div><small>Nightjar &nbsp; / &nbsp; '+site.code+' &nbsp; · &nbsp; '+names[site.id]+
  '</small><h2>Eleven Seconds</h2></div><nav>'+(site.present?g('r','Replay'):'')+g('m',s.mute15?'Unmute':'Mute')+
  g('l','Save & exit')+g('esc','Close')+'</nav></div>'
 let detail=''
 if(tape)detail=wave46(b)
 if(monitor)detail=dial46(b)
 if(raw)detail='<div class="trans46">CABIN &nbsp; / &nbsp; '+[0,1,2].filter(i=>b.listened&(1<<i)).length+' of 3 &nbsp; · &nbsp; ROOM &nbsp; / &nbsp; '+
   [3,4,5].filter(i=>b.listened&(1<<i)).length+' of 3</div>'
 const actions=site.present?actions46(b):[]
 const buttons=!site.present?g('f','Pin roof '+site.code,'gold28'):!actions.length?g('e','Close file','gold28'):
  actions.map((a,i)=>g(actions.length===1?'e':String(i+1),a.text,actions.length===1||a.to==='interpret'||a.to==='sync'&&k==='strip'?'gold28':'')).join('')
 const note=signed?'Filed &nbsp; / &nbsp; '+endings46[b.ending]:!site.present?'Flight required &nbsp; / &nbsp; Roof '+site.code:
  k==='sync'?'← &nbsp; → &nbsp; Adjust room clock &nbsp; · &nbsp; R &nbsp; Check timing':
  k==='read'?'Draft &nbsp; / &nbsp; Changes take effect on signature':raw?'Choose a fragment on either strip':'Private channel &nbsp; / &nbsp; 07'
 ui.innerHTML=header+'<div class="voice46"><b>'+label+'</b><p>'+text+'</p></div>'+detail+
  '<nav class="answers46'+(raw?' strips46':'')+'">'+buttons+'</nav><div class="foot46">'+note+'</div></section></div>'
}
