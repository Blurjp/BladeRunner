// The Night Tenant. Keep all choices in the campaign JSON. A transit save resumes at the platform.
import sounds16 from './audio16.json'
var flat16=null,sheet16=false,closeSheet16=null,ambience16=null,dialog16=null,ambienceKey16='',lastFilm16=70,knockToken16=0,knockBus16
const spots16=[
 ['Stove recess','Answering machine','Hall intercom','Service lift'],
 ['Switchboard','Pump manifold','Tape vault','Emergency panel']
]
const words16=[
 'Eli? Please don’t hang up. I’m calling from your kitchen. I can hear you standing in it.',
 'The last train takes the old line. Look for the yellow readers. Keep the ticket dry.',
 'I keep the switchboard running so people upstairs can still call home. I haven’t been upstairs in eleven years.',
 'I know that knock. We used to do it through the wall when the phones went out.'
]
function memory16(){
 if(!s.tenant16||typeof s.tenant16!=='object'||Array.isArray(s.tenant16))s.tenant16={}
 let d=s.tenant16
 for(let [key,limit] of Object.entries({stage:4,source:3,started:1,home:7,reply:2,route:2,exchange:7,asks:7,loop:15,split:2,choice:3,finish:2,attempt:99,returnClue:1})){
  if(!Number.isInteger(d[key])||d[key]<0||d[key]>limit)d[key]=0
 }
 if(d.stage>0&&(!d.reply||d.home!==7))d.stage=0
 if(d.stage>1&&!d.route)d.stage=1
 if(d.stage>2&&(!d.choice||!d.split||d.exchange!==7))d.stage=2
 if(d.stage===4&&!d.finish)d.stage=3
 return d
}
function hush16(){
 ++knockToken16
 if(dialog16){dialog16.pause();dialog16=null}
}
function stop16(){
 hush16();ambience16?.pause();ambience16=null;ambienceKey16=''
}
function bed16(k){
 if(!sounds16[k])return
 if(ambienceKey16!==k){
  ambience16?.pause();ambience16=new Audio(sounds16[k]);ambienceKey16=k;ambience16.loop=true
  ambience16.volume=k==='rail'?.33:.27
 }
 if(!s.mute15)ambience16.play().catch(()=>{})
}
function fx16(k,volume){
 if(!s.mute15&&sounds16[k]){let a=new Audio(sounds16[k]);a.volume=volume;a.play().catch(()=>{})}
}
function line16(i){
 hush16()
 if(!sounds16[i]||s.mute15)return
 dialog16=new Audio(sounds16[i]);dialog16.volume=.97
 dialog16.play().catch(()=>{})
}
function soundButton16(){
 return btn(s.mute15?'Sound off':'Sound on',el=>{
  s.mute15=!s.mute15;save()
  el.textContent=s.mute15?'Sound off':'Sound on'
  if(s.mute15){ambience16?.pause();dialog16?.pause()}
  else{ambience16?.play().catch(()=>{});dialog16?.play().catch(()=>{})}
 })
}
// A damped burst of filtered noise for physical pipe taps. Visual counts are always present.
function knock16(count){
 let token=++knockToken16
 if(!s.mute15&&window.AudioContext){knockBus16??=new AudioContext();knockBus16.resume().catch(()=>{})}
 function bang(n){
  if(knockToken16!==token)return
  let lamp=$('tap16')
  if(lamp){lamp.classList.add('struck');lamp.textContent='KNOCK   /   '+(n+1);setTimeout(()=>lamp.classList.remove('struck'),150)}
  let ctx=knockBus16
  if(ctx&&!s.mute15){
   let t=ctx.currentTime,buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.135),ctx.sampleRate),w=buf.getChannelData(0)
   for(let j=0;j<w.length;j++)w[j]=(Math.random()*2-1)*Math.exp(-j/(ctx.sampleRate*.027))
   let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
   filter.type='lowpass';filter.frequency.value=525;filter.Q.value=6;gain.gain.value=.61;src.buffer=buf
   src.connect(filter).connect(gain).connect(ctx.destination);src.start(t)
  }
  if(n+1<count)setTimeout(()=>bang(n+1),342)
 }
 bang(0)
}
function view16(n,eyebrow,h,copy,buttons,voice=-1,back=null){
 hush16();sheet16=true;reading15=false;modal=true;keys={};canExit=false;closeSheet16=back;lastFilm16=n
 $('msg').textContent=''
 let extra=voice<0?'':'<blockquote>'+words16[voice]+'</blockquote>'
 if(voice>=0){line16(voice);buttons+=btn('Replay call',()=>{if(s.mute15){s.mute15=false;save();ambience16?.play().catch(()=>{})}line16(voice)})}
 ui.innerHTML='<div class="cin15 scene16" style="background-image:url('+art15(n)+')"><article class="copy15"><small>'+eyebrow+'</small><h2>'+h+'</h2>'+copy+extra+'<div class=row>'+buttons+'</div></article></div>'
}
function leave16(){
 if(flat16)clearSpace16()
 if(bay)close11()
 stop16();sheet16=false;closeSheet16=null;reading15=false;tags.hidden=false;intro()
}
function origin16(d){
 return [
  'A brass ticket comes up through the sink drain. It carries your address and a fare for one passenger.',
  'The ticket from Beacon FM is warm again. Someone has pressed a second address into the paper with the end of a hospital pencil.',
  'The pulse track you broadcast comes back through your radiator. Beneath the last click there is a sound that wasn’t on the tape.',
  'The auditor returns the brass ticket in an evidence sleeve. Your home number is written twice, once above and once below the waterline.'
 ][d.source]
}
function openTenant16(){
 stopRadio15();stop16();finishLine()
 if(room15)dropRoom15()
 if(flat16)clearSpace16()
 if(bay)close11()
 title=true;leaveArea();focus=0;tags.hidden=true;target=null
 let d=memory16()
 if(!d.started)d.source=file15().decision
 acts=[]
 if(d.stage===4)return after16()
 if(d.stage===1)return platform16()
 let resume=d.stage===2||d.stage===3||d.home
 let msg=d.stage===2?'Your ticket is still damp. The switchboard has held the call for you.':d.stage===3?'There’s a glass on the floor of your kitchen. It moves every time the phone rings.':origin16(d)
 view16(d.stage===2?74:70,'DISTRICT 09    /    FIELD CASE 02','The Night Tenant',
 '<p>'+msg+'</p><p class=muted15>'+(d.stage===2?'Return to the Flood Exchange.':d.stage===3?'Go back to the apartment.':'Home is on the seventy-first floor. Somebody has called it from below the river.')+'</p>',
 btn(resume?'Resume case':'Enter apartment',()=>{
  d.started=1;save();enterSite16(d.stage===2?1:0)
 },'primary')+btn('Save file',download)+btn('Title',leave16),-1,leave16)
}
function enterSite16(i){
 hush16();sheet16=false;closeSheet16=null;reading15=false;keys={};tags.hidden=true;modal=true
 bed16(i?'exchange':'home');spawn16(i)
}
function target16(){
 let d=memory16()
 if(d.stage===3)return d.returnClue?2:0
 let v=d.stage===2?d.exchange:d.home
 if(!(v&1))return 0
 if(!(v&2))return 1
 if(!(v&4))return 2
 return 3
}
function roomHud16(){
 hush16();sheet16=false;closeSheet16=null;reading15=false;acts=[];keys={}
 let d=memory16(),r=flat16,t=target16(),instructions=d.stage===3?['Revisit the kitchen','','Answer the landing','']:r.index?
 ['Call June Bell','Check the flood gauge','Find the night register','Balance the circuits']:
 ['Inspect the empty stove recess','Play the bedroom tape','Trace the incoming line','Take the service lift']
 ui.innerHTML='<div class="hud nightHud16"><small>'+(r.index?'FLOOD EXCHANGE   /   B4':d.stage===3?'APT 71   /   RETURN':'APT 71   /   SEAWALL')+'</small><b>'+instructions[t]+'</b><div id=use16>Follow the amber route</div></div><canvas id=map16 width=356 height=292></canvas><div class=menu>'+
 btn('Interact E',use16,'primary')+btn('Notes J',notes16)+btn('FX',()=>cinema=!cinema)+soundButton16()+btn('Pause Esc',notes16)+
 '<span class=guide16>WASD move · Shift run · Drag or ← → turn</span></div>'
}
function notes16(){
 let d=memory16(),h=d.home,x=d.exchange;acts=[]
 let logs=[]
 if(h&1)logs.push(['Heat','Two knocks from the copper pipe. The stove covered a second household line.'])
 if(h&2)logs.push(['Phone','One tap at the end of June’s tape. Her order is STAIRS → PHONE → HEAT.'])
 if(h&4)logs.push(['Stairs','Three replies from the landing. '+(d.reply===2?'The city recorder is still listening.':'The return channel is private.')])
 if(d.route)logs.push(['Line 09',d.route===1?'Two timestamps make a return receipt.':'You have recovered a portable backup cell.'])
 if(x&1)logs.push(['Switchboard','June Bell is keeping the lower floors connected.'])
 if(x&2)logs.push(['Pumps','The drain needs six amps. Feed it seven and a fuse will blow.'])
 if(x&4)logs.push(['Tape vault','The receiver bank draws the other four amps. The archive runs on circuit IV.'])
 let items=logs.map(([k,v])=>'<div class=evidence15><b>'+k+'</b>'+v+'</div>').join('')
 view16(flat16.index?74:72,'FIELD NOTES   /   '+logs.length+' ENTRIES','The Night Tenant',
 '<p>WASD to move. Hold Shift to run. Drag the view or turn with ← and →. Walk to an amber marker and press E. Esc closes a panel.</p>'+items,
 btn('Resume',roomHud16,'primary')+btn('Save slots',()=>shelf16(notes16))+btn('Export save',download)+soundButton16()+btn('Title',leave16),-1,roomHud16)
}
function use16(){
 if(sheet16||!flat16)return
 let k=nearest16(flat16),d=memory16()
 if(k<0)return tip('Approach the marker. Follow the dashed line on the floor plan.')
 if(d.stage===3)return returnHome16(k)
 if(flat16.index===1)return exchange16(k)
 acts=[]
 if(k===0){
  d.home|=1;save()
  return view16(71,'APT 71   /   KITCHEN','A second meter',
   '<p>Lev took the stove months ago. Now you can see the neat rectangle where it stood. Behind the grease, a second meter spins faster than your own.</p><p>You put an ear to the copper. Two knocks from the heating pipe.</p><small id=tap16>HEAT   /   2</small>',
   btn('Tap the pipe',()=>knock16(2))+btn('Log evidence',roomHud16,'primary'),-1,roomHud16)
 }
 if(k===1){
  d.home|=2;save()
  return view16(72,'APT 71   /   BEDROOM','After the tone',
   '<p>The white label reads JUNE BELL, UNIT 71. Your address, her handwriting. At the end of the tape you hear one tap from the phone.</p><p><em>Stairs first. Then the phone. Then heat.</em></p>',
   btn('Keep the tape',roomHud16,'primary'),0,roomHud16)
 }
 if(k===2){
  if((d.home&3)!==3)return tip('Check both the stove and the answering machine first.')
  if(d.reply)return view16(72,'APT 71   /   CONNECTED','June Bell','<p>Your channel is '+(d.reply===1?'private.':'on the municipal recorder.')+' Take the service lift.</p>',btn('Step away',roomHud16,'primary'),1,roomHud16)
  return code16([])
 }
 if(d.home!==7||!d.reply)return tip('The lift needs a live destination. Check the hall intercom.')
 view16(73,'APT 71   /   SERVICE LIFT','Below ground',
  '<p>The lift has a new button. You press it and hear a train go past, seventy floors below.</p>',
  btn('Descend to Line 09',()=>{d.stage=1;save();clearSpace16();platform16()},'primary')+btn('Stay here',roomHud16),-1,roomHud16)
}
function code16(seq,miss=false){
 acts=[];let d=memory16()
 let keys16=[1,2,3].map(k=>btn('<b>'+k+'</b><small>'+(k===1?'TAP':'TAPS')+'</small>',()=>{
  let a=seq.concat(k)
  if(a.length<3){code16(a);knock16(k);return}
  if(a.join('')!=='312'){d.attempt=Math.min(99,d.attempt+1);save();return code16([],true)}
  acts=[]
  let answer=j=>{d.reply=j;d.home|=4;save();roomHud16()}
  view16(72,'APT 71   /   HALL INTERCOM','Two handsets',
   '<p>June whispers, “There’s a third click every time I pick up. Will you take the city recorder off the line?”</p><p class=muted15>A private call may earn her trust. Leaving the recorder on creates a public record.</p>',
   btn('Unplug the recorder',()=>answer(1),'primary')+btn('Leave it running',()=>answer(2)),1,roomHud16)
 })).join('')
 view16(72,'APT 71   /   HALL INTERCOM','The landing',
 '<p>You knock on the stair rail. Three taps come back. Match the three groups on June’s tape, in order. Select one count per group.</p><div class="knobs15">'+keys16+'</div><p class=signal16>'+[0,1,2].map(i=>seq[i]||'–').join(' &nbsp; / &nbsp; ')+'</p><small id=tap16>'+(miss?'NO REPLY   /   TRY AGAIN':'LINE TEST')+'</small><p class=muted15>'+(miss||d.attempt?'June’s order is stairs → phone → heat. The counts are three, one and two.':'Check the order on the bedroom tape. The phone gave one tap, the heat gave two.')+'</p>',
 btn('Clear',()=>code16([]))+btn('Step away',roomHud16),-1,roomHud16)
}
function platform16(){
 clearSpace16();stop16();acts=[]
 let d=memory16()
 function depart(combat){
  sheet16=false;closeSheet16=null;reading15=false;keys={};hush16();bed16('rail');launchRail16(combat)
 }
 view16(73,'CENTRAL    /    LINE 09    /    INBOUND','The last train',
  '<p>Two cars up, a utility crew is hauling a battery out of the exchange. June says the old readers still stamp a return journey.</p>'+
  '<div class=evidence15><b>Quiet crossing</b>Stamp the ticket twice to obtain a second residential address. No combat.</div>'+
  '<div class=evidence15><b>Pursuit</b>Recover the battery from the escorts. A spare cell can run one circuit off the grid.</div>'+
  '<p class=muted15>WASD move · Shift run · E use · F pulse · Space dodge · Esc pause. The train waits at the platform.</p>',
  btn('Use the readers',()=>depart(false),'primary')+btn('Intercept the crew',()=>depart(true))+btn('Save slots',()=>shelf16(platform16))+btn('Export save',download)+btn('Title',leave16),-1,leave16)
}
function leaveRail16(){close11();platform16()}
function arriveRail16(combat){
 close11();stop16()
 let d=memory16();d.route=combat?2:1;d.stage=2;save();acts=[]
 view16(74,'LINE 09   /   FLOOD EXCHANGE','No stairs up',
 '<p>'+(combat?'You fit the recovered battery to your belt. It has a second connector, polished smooth by someone’s thumb.':'The two time stamps line up. On the back of the ticket, a new address appears. UNIT 71, LOWER OCCUPANCY.')+'</p><p>The woman on the phone has left the service gate unlatched.</p>',
 btn('Enter the exchange',()=>enterSite16(1),'primary')+btn('Export save',download),2,()=>enterSite16(1))
}
