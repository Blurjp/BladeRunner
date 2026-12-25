// Field case. All narrative state lives in the same JSON as the district campaign.
import channel15 from './channel15.json'
var voice15,weather15,reading15,room15,dispatch15=false
const stops15=[
 ['Last Cup',-58,-6,'Diner','Lev','Receipt',41,0xffa056],
 ['Mercy',28,80,'Transfer ward','Dr. Rowan','Cradle',42,0x72fff4],
 ['Central',114,-80,'Signal room','Jett','Punch clock',43,0xffbe59],
 ['Pier 6',-144,-80,'Freight store','Vale','Lockbox',44,0x9becfc],
 ['Beacon FM',-144,80,'Studio B','Mara','Mixing desk',45,0xff6955]
]
const intercept15=[
 'Eli, someone just paid a fare with a ticket from a pier that burned down. Meet me at the Last Cup.',
 'Mercy Hospital logged an empty cradle. Central Station logged a passenger. Both records carry the same time.',
 'Pier Six is off the city map. Follow the old freight road west. Keep your headlights low.',
 'This is Beacon FM. We can hold the line for thirty seconds. Tell me what I can put on the air.',
 'I heard it too. Twelve people breathing, all at once. Keep the original somewhere dry.'
]
function file15(){
 let d=s.transfer15||{}
 if(!s.transfer15||typeof s.transfer15!=='object'||Array.isArray(s.transfer15))s.transfer15=d={}
 for(let [k,max] of Object.entries({visited:31,read:31,spoken:31,order:2,protect:2,decision:3,tries:99,selected:4,follow:1023,park:5})){
  if(!Number.isInteger(d[k])||d[k]<0||d[k]>max)d[k]=0
 }
 return d
}
function next15(){
 let d=file15(),b=d.visited
 if(!(b&1))return [0]
 if((b&6)!==6)return [1,2].filter(i=>!(b&1<<i))
 if(!(b&8))return [3]
 return [4]
}
function point15(){
 let d=file15(),n=next15();return n.includes(d.selected)?d.selected:n[0]
}
function pick15(i){let d=file15();d.selected=i;save()}
function stopRadio15(){if(voice15)voice15.pause();if(weather15)weather15.pause()}
function rain15(){
 if(!channel15.rain||s.mute15)return
 if(!weather15){weather15=new Audio(channel15.rain);weather15.volume=.35;weather15.loop=true}
 weather15.play().catch(()=>{})
}
function call15(i){
 if(voice15)voice15.pause()
 if(s.mute15||!channel15[i])return
 voice15=new Audio(channel15[i]);voice15.volume=.92;voice15.play().catch(()=>{})
}
function replay15(i){
 return channel15[i]?btn(s.mute15?'Enable radio':'Replay radio',b=>{
  s.mute15=false;save();if(bay?.route15)rain15();call15(i);b.textContent='Replay radio'
 }):''
}
function radioBtn15(){
 return channel15[0]||channel15.rain?btn(s.mute15?'Sound off':'Sound on',b=>{
  s.mute15=!s.mute15;save();if(s.mute15)stopRadio15();else rain15();b.textContent=s.mute15?'Sound off':'Sound on'
 }):''
}
function art15(n){return pictures13[n].src}
function still15(n,who,h,body,buttons,radio=-1){
 reading15=true;keys={};modal=true;canExit=false;$('msg').textContent=''
 if(radio>=0)call15(radio)
 ui.innerHTML='<div class="cin15" style="background-image:url('+art15(n)+')"><article class="copy15"><small>'+who+'</small><h2>'+h+'</h2>'+body+
 (radio>=0?'<blockquote>'+intercept15[radio]+'</blockquote>':'')+
 '<div class="row">'+buttons+(radio>=0?replay15(radio):'')+'</div></article></div>'
}
function ledger15(){
 let d=file15(),entries=['The receipt records a cup deposit at 23:16. The lower half of the violet seal is missing.','The cradle left the ward at 23:16 with twelve warm air samples. Its wheels never touched the ramp.','Central punches a fare when the intake stays warm for six seconds. The backup relay is marked P6.','Two halves of a seal line up. A fragment of blue china once covered a live microphone.','The original recording is still in the district archive.']
 return entries.map((line,k)=>(d.read&1<<k)?'<div class="evidence15"><b>0'+(k+1)+' · '+stops15[k][0]+'</b> '+line+'</div>':'').join('')
}
function open15(){
 if(room15)dropRoom15()
 if(bay)close11()
 title=true;leaveArea();tags.hidden=true;focus=0;finishLine()
 let d=file15(),n=point15()
 acts=[]
 if(d.decision)return epilogue15()
 const choices=next15().map(i=>btn('Drive to '+stops15[i][0],()=>{pick15(i);drive15()},i===n?'primary':'')).join('')
 still15(d.visited?47:40,'BEACON FM   /   23:16   •   FIELD CASE','The Last Transfer',
 '<p>A brass ticket arrives in the return slot at Central. The punch is still warm. Its destination disappeared in a fire seven years ago.</p>'+
 (d.park?'<p class=muted15>Car parked at '+stops15[d.park-1][0]+'. Case progress saved.</p>':'')+
 (d.visited?ledger15():'<p>Drive the port grid. Park in the amber zone, then press <em>E</em>. Search each room and question its witness.</p>')+
 (next15().length===2?'<p>Both buildings are about to change shifts. Only your first interview goes on the signed original.</p>':''),
 choices+btn('Save file',download)+btn('Title',back15),d.park?-1:0)
}
function back15(){stopRadio15();reading15=false;dispatch15=false;tags.hidden=false;intro()}
function drive15(){
 reading15=false;dispatch15=true
 try{start12(0)}finally{dispatch15=false}

}
function park15(t){
 // Resume at a known safe position on the approach lane, clear of ambient traffic.
 let d=file15()
 if(!d.park)return
 let [,x,z]=stops15[d.park-1],goal=stops15[point15()][1]
 let lane=Math.round(z/86)*86
 t.body.setTranslation({x,y:.07,z:lane+Math.sign(z-lane)*3.45},true)
 t.body.setRotation(q12().setFromAxisAngle(Y12,goal<x?Math.PI:0),true)
}
function roadHUD15(t){
 if(!t.route15)return
 let hud=ui.querySelector('.hud')
 hud.insertAdjacentHTML('beforeend','<div id="target15"></div>')
 ui.querySelector('.menu').insertAdjacentHTML('afterbegin',btn('Enter E',enter15,'primary')+btn('Case J',journal15)+radioBtn15())
 if(!t.marker15){
  let g=new T.Group();t.marker15=g;t.sc.add(g)
  let ring=new T.Mesh(own12(t,new T.RingGeometry(5.86,6,64)),own12(t,new T.MeshBasicMaterial({color:0xffbc56,side:T.DoubleSide,transparent:true,opacity:.88})))
  ring.rotation.x=-Math.PI/2;g.add(ring)
  let arrow=new T.Mesh(own12(t,new T.ConeGeometry(.38,.83,4)),own12(t,new T.MeshBasicMaterial({color:0xffd28b})))
  arrow.rotation.x=Math.PI;g.add(arrow);t.pointer15=arrow
 }
 tick15(t,vec12().copy(t.body.translation()))
}
function distance15(t,p){let [,x,z]=stops15[point15()];return Math.hypot(p.x-x,p.z-z)}
function dir15(x,z){return ['E','SE','S','SW','W','NW','N','NE'][((Math.round(Math.atan2(z,x)*4/Math.PI)%8)+8)%8]}
function tick15(t,p){
 if(!t.route15||!t.marker15||!$('target15'))return
 let [name,x,z]=stops15[point15()],d=distance15(t,p),fast=vec12().copy(t.body.linvel()).length()>2.6
 t.marker15.position.set(x,.069,z);t.pointer15.position.y=2.62+.17*Math.sin(t.clock*3);t.pointer15.rotation.y=t.clock
 $('target15').textContent=name+'  /  '+(d<6?(fast?'Brake to enter':'E · Enter'):Math.ceil(d)+' m '+dir15(x-p.x,z-p.z)+'   •   J Case')
}
function map15(t,c,p,mag){
 if(!t.route15)return
 const [,x,z]=stops15[point15()],G=86,half=10,edge=5*G
 const street=v=>Math.max(-edge,Math.min(edge,Math.round(v/G)*G))
 const X=street(p.x),Z=street(p.z),goal=street(z),dx=Math.abs(p.x-X),dz=Math.abs(p.z-Z)
 const blocked=(a,b,row)=>row===0&&[-211,211].some(k=>Math.min(a,b)<k&&Math.max(a,b)>k)
 const start=[p.x,p.z],end=[x,z]
 let path,score=Infinity
 function offer(points){
  const route=[start]
  let length=0
  for(const q of points){
   const a=route[route.length-1],d=Math.hypot(q[0]-a[0],q[1]-a[1])
   if(d<.001)continue
   length+=d;route.push(q)
  }
  // Prefer fewer turns at equal length. Otherwise take the earliest useful
  // cross street, rather than doubling back to the nearest intersection.
  const cost=length+.01*route.length
  if(cost<score){path=route;score=cost}
 }
 // Each stop is six metres off its east-west centre line. Preserve those lane
 // offsets, including a direct approach anywhere on the same carriageway.
 if(Z===goal&&dz<=half+2&&!blocked(p.x,x,Z))offer([end])
 if(!path){
  let horizontal=dz<=half+2,vertical=dx<=half+2
  const approach=[]
  // The apron and the open ground beyond the street grid have no buildings.
  // Rejoin the nearest road before issuing any turns through the district.
  if(!horizontal&&!vertical){
   horizontal=dz<=dx
   vertical=!horizontal
   approach.push(horizontal?[p.x,Z]:[X,p.z])
  }
  const row=approach.length?Z:p.z,col=approach.length?X:p.x
  if(vertical&&!blocked(col,x,goal))offer([...approach,[col,z],end])
  if(horizontal){
   for(let k=0;k<=10;k++){
    const u=X+(k%2?1:-1)*Math.ceil(k/2)*G
    if(Math.abs(u)<=edge&&!blocked(p.x,u,Z)&&!blocked(u,x,goal))
     offer([...approach,[u,row],[u,z],end])
   }
  }
  // The two full-width roadblocks at X ±211 cut the middle boulevard.
  // Use the next parallel road and return inside the barricades.
  if(!path&&goal===0){
   const side=Math.sign(p.x),inner=side*2*G,outer=side*3*G
   for(const bypass of Z?[Z]:[-G,G]){
    if(vertical)offer([...approach,[col,bypass],[inner,bypass],[inner,z],end])
    if(horizontal)offer([...approach,[outer,row],[outer,bypass],[inner,bypass],[inner,z],end])
   }
  }
 }
 const px=1/mag
 c.save()
 c.lineJoin=c.lineCap='round'
 // The parent map already supplies the building footprints and runway.
 // Highlight only the 20 m painted road widths, below the route.
 c.fillStyle='#32657a48'
 for(let a=-edge;a<=edge;a+=G){
  if(a!==172)c.fillRect(-edge-half,a-half,2*(edge+half),2*half)
  c.fillRect(a-half,-edge-half,2*half,edge+half+148.5)
  c.fillRect(a-half,195.5,2*half,edge+half-195.5)
 }
 c.fillStyle='#ff7055'
 for(const k of [-211,211])c.fillRect(k-2*px,-11,4*px,22)
 // Find where the route first exits the visible square. Keep the compass N
 // clear and never point diagonally through a building at a distant target.
 let cue=null
 c.beginPath();c.moveTo(...start)
 for(let i=1;i<path.length;i++){
  const [a,b]=path[i-1],[u,v]=path[i],sx=u-a,sy=v-b
  const rx=sx===0?Infinity:(p.x+Math.sign(sx)*136*px-a)/sx
  const ry=sy===0?Infinity:(p.z+(sy<0?-111:136)*px-b)/sy
  const f=Math.min(rx,ry)
  if(f<1){cue=[a+f*sx,b+f*sy,Math.atan2(sy,sx)];c.lineTo(cue[0],cue[1]);break}
  c.lineTo(u,v)
 }
 c.strokeStyle='#061521';c.lineWidth=9*px;c.stroke()
 c.strokeStyle='#ffc55b';c.lineWidth=4.5*px;c.stroke()
 c.strokeStyle='#091822';c.lineWidth=3*px;c.fillStyle='#ffb856'
 if(cue){
  c.translate(cue[0],cue[1]);c.rotate(cue[2]);c.beginPath()
  c.moveTo(11*px,0);c.lineTo(-9*px,-10*px);c.lineTo(-5*px,0);c.lineTo(-9*px,10*px)
  c.closePath();c.fill();c.stroke()
 }else{
  const d=Math.hypot(x-p.x,z-p.z)
  // The player's triangle is drawn last. Keep an arrival ring around it.
  if(d*mag<21){
   c.strokeStyle=d<6?'#72ffdd':'#ffc55b';c.lineWidth=3*px
   c.beginPath();c.arc(x,z,21*px,0,Math.PI*2);c.stroke()
  }
  c.beginPath();c.arc(x,z,9*px,0,Math.PI*2);c.fill();c.stroke()
 }
 c.restore()
}

function journal15(){
 let t=bay;t.idle=true;acts=[]
 let n=point15(),[name,x,z]=stops15[n]
 still15(47,'FIELD NOTES   /   '+(file15().visited.toString(2).split('1').length-1)+' OF 5',name,'<p>Follow the amber dot on the north-up map. Park within 6 m and press E.</p>'+ledger15(),
 btn('Back to wheel',resume15,'primary')+next15().filter(i=>i!==n).map(i=>btn('Reroute to '+stops15[i][0],()=>{pick15(i);resume15()})).join('')+btn('Save file',download)+btn('Leave case',()=>{close11();back15()}))
}
function resume15(){
 reading15=false;keys={}
 if(room15)dropRoom15()
 rain15();flightHud12()
}
function enter15(){
 let t=bay;if(!t?.route15||t.idle)return
 if(!t.health)return tip('Press R to repair your car.')
 if(distance15(t,t.body.translation())>=6)return tip('Follow the amber dot. Park inside the marked zone.')
 if(vec12().copy(t.body.linvel()).length()>2.6)return tip('Hold Space to stop.')
 t.idle=true;t.body.setLinvel(vec12(),true);t.body.setAngvel(vec12(),true)
 let n=point15();file15().park=n+1
 save();interior15(n);roomUI15()
}
function objective15(){
 let i=room15.index,d=file15()
 return !(d.read&1<<i)?1:!(d.spoken&1<<i)?0:2
}
function roomUI15(){
 resetSpeaker15()
 reading15=false;acts=[];keys={};$('msg').textContent=''
 let i=room15.index,spot=stops15[i],d=file15()
 let steps=['Talk to '+spot[4],'Inspect '+spot[5],i===4?'Choose a transmission':'Report from the terminal']
 ui.innerHTML='<div class=hud><small>'+spot[0]+' / '+spot[3]+'</small><strong>'+steps[objective15()]+'</strong><div id=near15></div></div><div class=menu>'+btn('Interact E',interact15,'primary')+btn('Return to car',resume15)+radioBtn15()+btn('Save file',download)+'</div>'
}
function nearest15(r){
 let dist=r.places.map(o=>Math.hypot(o.x-r.x,o.z-r.z)),m=Math.min(...dist)
 return m<2.25?dist.indexOf(m):-1
}
function interact15(){
 let r=room15;if(!r||reading15)return
 let k=nearest15(r)
 if(k<0)return tip('Move closer to a marked object with WASD.')
 if(k===0)return witness15()
 if(k===1)return inspect15()
 if(objective15()!==2)return tip('Inspect the object and speak to the witness first.')
 conclude15()
}
function inspect15(){
 let i=room15.index,d=file15();d.read|=1<<i;save()
 let lines=[
  'Two entries at 23:16. One coffee, one deposit on the cup. Beneath the deposit is half a violet ring. The other half seems to have come away with the glaze.',
  'The wheel treads carry clean white powder. The ferry ramp outside is soaked. A sample bag on the cradle holds twelve separate breaths, all warm when the cradle left at 23:16.',
  'A paper strip lists a fare at 23:16 and a six-second pulse on P6. The service card says the turnstile accepts warm air during a flood, so rescue masks can pass without hands.',
  'A shard from a blue cup slots over a thumb-sized microphone. The violet half-ring matches the receipt. Inside the box a label reads “SAMPLE FIRST / FARE SECOND”.',
  'Two tracks on the desk. One carries twelve breaths. On the other, a young man practices an apology in your voice. Mara points to the brass lever marked ISOLATE.'
 ]
 acts=[];still15(stops15[i][6],'EXAMINE   /   '+stops15[i][0],stops15[i][5],'<p>'+lines[i]+'</p>',btn('Log evidence',roomUI15,'primary'))
}
const interviews15=[
 [
  ['Why did you leave the Sixth Cup?', '“I didn’t. The Last Cup rents my stove after eleven. Recognize that hinge? You used to slam it every time the ferries woke you up.”'],
  ['Who keeps losing the cups?', '“Nobody. Return one and I owe you a deposit. Pay it to the tenants’ kitchen and you get a blue chip. Hold it up to a lamp. There’s a phone number in it.”']
 ],
 [
  ['Who ordered the samples?', '“A landlord. He paid to prove the building was empty. I asked for payment by check. Someone came in that night and put it through the shredder twice.”'],
  ['Can a breath stand in for consent?', '“No. But the families elected a reader. Here, take her pager code. Show her a signed record and she can arrange a closed hearing.”']
 ],
 [
  ['Why six seconds?', '“The old gate timed a child climbing the steps in a flood mask. Someone turned that stopwatch into a rent policy.”'],
  ['Which name is missing?', '“Mine. I worked two shifts so she could go home. Here’s the back of my timecard. It has the family reader’s pager code, if you can show her a signed record.”']
 ],
 [
  ['Why keep the pier on the books?', '“To let the water company bill the dead. Follow their pipes and you’ll find a whole city underneath this one. Some of the lights are still on.”'],
  ['Can you date the tape?', '“See the little dent every turn? A tide stylus made that mark. Lay it beside the uncut tape and a court can tell when the boat docked. Take the strip.”']
 ],
 [
  ['Who taught him my voice?', '“He came to me for work. He could do fifty voices, but when I asked his name he needed a pencil. He drew your kitchen.”'],
  ['Will anyone print a silent story?', '“My night editor will. She wants the pulse track and the call letters together. Leave the voices out and I’ll get a correction into the early edition.”']
 ]
]
function inquiry15(k){
 resetSpeaker15()
 const i=room15.index,d=file15(),p=interviews15[i][k]
 d.follow|=1<<(i*2+k);save();acts=[]
 let remark=k===1?['A blue chip goes into your pocket.','The reader’s pager number is in your notes.','You copy the number from Jett’s card.','A second instrument can date the master recording.','Mara marks the newsroom line in green.'][i]:''
 still15(stops15[i][6],'FOLLOW-UP   /   '+stops15[i][4],p[0],'<p>'+p[1]+'</p><p class=muted15>'+remark+'</p>',btn('Continue interview',()=>witness15(true),'primary'))
 speaker15(false)
}
function corroboration15(n){
 let d=file15(),has=i=>!!(d.follow&(2<<(2*i)))
 return n===1?has(d.order):n===2?has(4):n===3?has(3)&&d.protect===2:false
}
function court15(){
 let d=file15()
 if(!d.decision||!corroboration15(d.decision))return ''
 if(s.hearing?.verdict)return 'The clerk files the new evidence under your existing order.'
 return 'After comparing the three records in The Borrowed Hour, you can request '+['','a closed family hearing through the reader.','a public correction through the night editor.','an independent tide audit using Vale’s strip.'][d.decision]
}
function witness15(revisit=false){
 let i=room15.index,d=file15(),seen=!!(d.read&1<<i),first=!d.order||d.order===i
 let quotes=[
  ['“It was busy. Then the blue cup started rattling. I put a towel under it.”','“I charge a deposit because people steal the cups. Last night someone brought back just the handle.”'],
  ['“Whatever went down that ramp, I promise you it wasn’t a patient.”','“I counted twelve intake bags. They were teaching a machine how a queue sounds. I signed them out to a station cleaner.”'],
  ['“All the clocks in here lie by the same amount. It saves arguments.”','“Six seconds. That’s how long the gate needs to feel a living breath. The cleaner asked me to hold the switch down for a minute and twelve.”'],
  ['“The fire took the roof off this place. It never touched the phones.”','“The cups paid for the line. Every deposit buys six more seconds. Someone at the diner is keeping twelve missing tenants on the housing roll.”'],
  ['“Keep your hands off the red lever until you’ve listened to both tracks.”','“If I play the voices they can identify the families. If I play the gate, they can only identify the clerk.”']
 ]
 acts=[]
 let signed=seen&&(i===1||i===2)?'<p class=muted15>'+(first?'File this testimony to secure the signed original.':'The last shift has gone. You can only take a copy.')+'</p>':''
 if(i===2&&seen)signed+='<small>STATION TRANSCRIPT</small>'
 if(i===3&&s.raids12?.[0])signed+='<p>Vale recognizes the same twelve names on the Line 09 recorder you recovered.</p>'
 if(i===4&&s.hearing?.verdict)signed+='<p>Mara sets your earlier court order next to the desk.</p>'
 still15(stops15[i][6],'INTERVIEW   /   '+stops15[i][0],stops15[i][4],'<p>'+quotes[i][+seen]+'</p>'+signed,
 btn(seen?'File testimony':'Look for evidence',()=>{if(seen){if((i===1||i===2)&&!d.order)d.order=i;d.spoken|=1<<i;save()}roomUI15()},'primary')+
 (seen?interviews15[i].map(([q],k)=>btn((d.follow&(1<<(i*2+k))?'✓ ':'')+q,()=>inquiry15(k))).join(''):'') )
 speaker15(seen,!revisit)
}
function conclude15(){
 let i=room15.index,d=file15();acts=[]
 if(i===3)return fuse15()
 if(i===4)return broadcast15()
 let body=[
  'Lev offers to leave the microphone connected until you find out who is paying for the line. Two night shifts end in different parts of town. Only your first interview goes on the signed original.',
  'The hospital chart and the station clock agree to the second. The sample bag never went to sea.',
  'Twelve pulses at six seconds each. The station clerk circles a disused line on a paper map.'
 ][i]
 let last=i>0&&((d.visited|1<<i)&6)===6
 let options=i===0?[1,2]:[last?3:3-i]
 still15(i===0?47:stops15[i][6],'FIELD REPORT   /   '+stops15[i][0],last?'A line under the harbor':'Change of shift','<p>'+body+'</p>',options.map((j,k)=>btn('Route to '+stops15[j][0],()=>{d.visited|=1<<i;pick15(j);resume15()},k?'':'primary')).join('')+btn('Keep looking',roomUI15),i===0?1:last?2:-1)
}
function fuse15(a=0,b=0,c=0,msg=''){
 let d=file15();acts=[]
 const choices=[['06','11','12'],['12 s','06 s','01 s'],['P4','P5','P6']]
 let knobs=[a,b,c].map((k,j)=>btn('<small>'+['Samples','Gate time','Relay'][j]+'</small><b>'+choices[j][k]+'</b>',()=>{let u=[a,b,c];u[j]=(k+1)%3;fuse15(...u)})).join('')
 let test=()=>{if(a!==2||b!==1||c!==2){d.tries=Math.min(99,d.tries+1);save();return fuse15(a,b,c,['Check the intake count.','One fare is shorter than that setting.','Read the service strip.'][a!==2?0:b!==1?1:2])}
  acts=[];still15(44,'PIER 6   /   CIRCUIT OPEN','Seventy-two seconds','<p>Pressing the lid down plays twelve breaths. The cleaner is still on the line. You can erase her name from the tape or leave the original intact. A cut will prevent a public audit.</p>',
  [1,2].map(n=>btn(n===1?'Protect the cleaner':'Preserve the master',()=>{d.protect=n;d.visited|=8;pick15(4);resume15()},n===1?'primary':'')).join(''),3)
 }
 still15(44,'PIER 6   /   PATCH BAY','Restore the circuit','<p>Set the three dials from your records. Select a value to turn it.</p><div class="knobs15">'+knobs+'</div><p><em>'+msg+'</em></p>'+ledger15(),btn('Test line',test,'primary')+btn('Back',roomUI15))
}
function broadcast15(){
 let d=file15();acts=[]
 let publicOK=d.protect===2
 let addendum=[
 'The family reader will take your call.',
 'Mara has a newspaper waiting for the pulse track.',
 'The tide strip can authenticate the master.'
 ].filter((_,i)=>corroboration15(i+1)).join(' ')
 let alt=d.order===1?'Rowan’s signed chart can put the work order under medical seal.':'Jett’s signed strip can shut the gate until sunrise.'
 still15(45,'BEACON FM   /   LIVE FEED','One open channel','<p>'+alt+' '+(publicOK?'The intact tape also qualifies for a public audit.':'The edit protects the cleaner but rules out a public audit.')+'</p><p class=muted15>'+addendum+'</p><p>Filing commits this decision to the case.</p>',
 btn(d.order===1?'Seal the chart':'Suspend the gate',()=>fileDecision15(1),'primary')+btn('Play only the pulses',()=>fileDecision15(2))+(publicOK?btn('Submit the original',()=>fileDecision15(3)):'')+btn('Step away',roomUI15))
}
function fileDecision15(n){
 let d=file15();if(d.decision||d.visited!==15||!d.protect||n===3&&d.protect!==2)return
 d.decision=n;d.visited=31;let a=state();a.credits=Math.min(10000,a.credits+(n===3?24:16));a.xp=Math.min(10000,a.xp+1)
 a.rep[n-1]=clamp(a.rep[n-1]+2,-100,100);save();dropRoom15();close11();tags.hidden=true;epilogue15()
}
function outcome15(d){
 return [null,d.order===1?'Mercy seals twelve medical charts. The housing clerk cannot demand the names before morning.':'Central stops collecting fares. The night crew lets every passenger through by hand.',
 'For seventy-two seconds, nothing goes out except a little click every six seconds. Across the harbor, kitchens start tapping back.',
 'The uncut tape reaches the auditor. A courier takes the cleaner out through the studio service lift.'][d.decision]
}
function epilogue15(){
 let d=file15();acts=[]
 still15(46,'FIELD CASE   /   FILED   •   +1 SKILL POINT','The return slot','<p>'+outcome15(d)+'</p><p><em>'+court15()+'</em></p><p>When you lift the turnstile cover, a second ticket drops into your hand. The destination is your kitchen.</p><p class=muted15>'+budget()+'</p>',
 btn('The Borrowed Hour',()=>{reading15=false;stopRadio15();case10()},'primary')+btn('Export save',download)+btn('Title',back15),4)
}
