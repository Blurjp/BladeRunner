// Address browsing, a physical stop and an in-progress trip have separate state.
// A travel save deliberately resumes at the last occupied building.
let journey19=null
const streetStops19=[
 ['Breakwater Clinic',-58,-6,'Intake','The west door admits anyone carrying a blanket, even if the person inside it is dry.'],
 ['Lantern Court',28,-6,'Lift lobby','The tenants leave the landing lights on. From the water they form a line back to the harbor.'],
 ['Tideglass Hotel',114,6,'Night desk','Every year at low tide the staff go down to the old lobby and wind its clock.'],
 ['Terminal Nine',114,-80,'Transfer gates','Readers on this line cut a second crescent in the ticket. The station keeps the first.'],
 ['Slipway Six',-144,-80,'Crane access','The divers leave a dry pair of shoes on every empty bunk. The tally changes each morning.'],
 ['Beacon Studios',-144,80,'Control room','Someone patched the doorbell into the weather feed. Only the ferry pilots ever answer.']
]
const tripModes19=['Kestrel','Vesper','Line 09','Interception']
function journeyLog19(){
 const b=s.voyage19
 if(!b||!Number.isInteger(b.at)||b.at<0||b.at>5||!Array.isArray(b.stamps)||b.stamps.length!==6||
   !b.stamps.every(n=>Number.isInteger(n)&&n>=0&&n<=7))s.voyage19={at:ward18?.venue??ledger18().venue,stamps:Array(6).fill(0)}
 return s.voyage19
}
function setOrigin19(v){journeyLog19().at=v}
function origin19(){return ward18?.venue??journeyLog19().at}
function tripButton19(){return btn('Travel · T',()=>planTrip19(),'trip19')}
function tripTarget19(to=-1,person=-1){
 const f=ledger18(),n=target18(f.track),a=origin19()
 if(to===a||to<0||to>=6){
  const choices=[port18.v,residents18[n]?.venue,...venues18.map((_,i)=>(a+i+1)%6)]
  to=choices.find(v=>v!==a&&Number.isInteger(v))
 }
 let id=person>=0?person:n
 if(residents18[id]?.venue!==to)id=-1
 return {to,id}
}
function planTrip19(to=-1,person=-1,back=null){
 const home=origin19(),f=ledger18(),book=journeyLog19(),out=tripTarget19(to,person)
 const undo=back||(canWalk18()?resumeWalk18:()=>board18(port18.v))
 $('msg').textContent=''
 page18('journey',undo)
 let active=target18(f.track),dest=out.to
 const options=streetStops19.map(([name,x,z,area],i)=>{
  let note=i===home?'Here':residents18[active]?.venue===i?'Lead here':book.stamps[i]?'Visited':area
  return btn('<b>'+numbers18(i)+'</b><strong>'+name+'</strong><small>'+note+'</small>',()=>i===home?walk18(i):planTrip19(i,person,undo),i===dest?'chosen19':i===home?'here19':'')
 }).join('')
 const collected=book.stamps.filter(Boolean).length
 const destination=venues18[dest],walk=out.id>=0?'After arrival, follow the amber trail to '+residents18[out.id].name+'.':scenes18[dest]
 const launch=mode=>()=>startTrip19(dest,mode,out.id)
 const stamp=(m,headline,detail)=>btn('<span><strong>'+headline+'</strong><small>'+detail+'</small></span><b>'+((book.stamps[dest]&(m<2?1:m===2?2:4))?'✓':'→')+'</b>',launch(m),'ride19')
 set18('<header class="top18"><small>South Port &nbsp; / &nbsp; Night service</small><div class="aux18"><span>'+collected+' / 6 arrivals</span>'+btn('Back · Esc',undo)+'</div></header>'+
 '<main class="choose19"><section><small>Departing &nbsp; / &nbsp; '+venues18[home]+'</small><h2>Where to?</h2>'+
 '<div class="stops19">'+options+'</div><p class="pass19">'+(book.stamps[dest]?streetStops19[dest][4]:'Take a trip to collect the local station note. Direct entry stays available from Residents.')+'</p></section>'+
 '<section class="manifest19"><div class="chart19">'+chartTrip19(home,dest)+'</div><div>'+
 '<h3>'+destination+'</h3><p>'+walk+'</p><div class="go19">'+
 stamp(0,'Drive Kestrel','Coupe &nbsp; / &nbsp; Free drive')+stamp(1,'Drive Vesper','Sedan &nbsp; / &nbsp; Free drive')+
 stamp(2,'Ride Line 09','Walk three cars &nbsp; / &nbsp; Two stamps')+stamp(3,'Intercept courier','Line 09 &nbsp; / &nbsp; Combat')+
 '</div></div></section></main>','traveler19')
}
// Project the actual curb coordinates into a north-up chart. The chart covers
// the inner grid. The driving map replans against both outer barricades.
function chartTrip19(home,dest){
 const project=(x,z)=>[340+1.76*x,165+1.32*z]
 const [,x,z]=streetStops19[home],[,u,v]=streetStops19[dest]
 const base=Math.round(z/86)*86,goal=Math.round(v/86)*86
 let best=0,score=Infinity
 for(let k=-172;k<=172;k+=86){
  const length=Math.abs(x-k)+Math.abs(u-k)
  if(length<score){score=length;best=k}
 }
 const points=base===goal?[[x,z],[u,v]]:[[x,z],[best,z],[best,v],[u,v]]
 let blocks=''
 for(let j=-2;j<=1;j++)for(let k=-1;k<=0;k++){
  const [a,b]=project(j*86+12,k*86+12)
  for(let l=0;l<4;l++)blocks+='<rect x="'+(a+l%2*58)+'" y="'+(b+(l>>1)*44)+'" width="53" height="37" rx="2" fill="#193038"/>'
 }
 let grid=''
 for(let k=-2;k<=2;k++){
  const [x1,y1]=project(k*86,k*86)
  grid+='M'+x1+' 0V330'
  if(Math.abs(k)<=1)grid+='M0 '+y1+'H680'
 }
 let dots=streetStops19.map(([name,x,z],i)=>{
  const [a,b]=project(x,z),ink=i===home?'#98ebd9':i===dest?'#ffbd73':'#6e929d'
  return '<g transform="translate('+a+','+b+')">'+(i===dest?'<circle r="25" stroke="'+ink+'" stroke-width="1.5" fill="none"/>':'')+
   '<circle r="17" fill="'+ink+'"/><text y="6" text-anchor="middle" fill="#071117" font-family="monospace" font-weight="bold" font-size="17">'+numbers18(i)+'</text></g>'
 }).join('')
 return '<svg viewBox="0 0 680 330" role="img" aria-label="Street route from '+venues18[home]+' to '+venues18[dest]+'">'+blocks+
 '<path d="'+grid+'" fill="none" stroke="#2c4951" stroke-width="2"/><polyline points="'+points.map(p=>project(...p).join(',')).join(' ')+'" fill="none" stroke="#ffbb73" stroke-linejoin="round" stroke-width="4"/>'+dots+
 '<path d="M625 268L637 230L649 268L637 259Z" fill="#90b8bf"/><text x="637" y="216" text-anchor="middle" font-family="monospace" font-size="17" fill="#a1cbd0">N</text></svg>'
}
function startTrip19(to,mode,id=-1){
 if(!port18||journey19||![0,1,2,3].includes(mode)||!streetStops19[to])return
 const from=origin19()
 if(from===to)return walk18(to,id)
 $('msg').textContent=''
 journey19={from,to,mode,id,desk:port18}
 if(ward18)dropWard18()
 page18('transit',null)
 port18=null;keys={};stop16()
 ledger18().venue=from;save()
 if(mode<2)start12(mode)
 else{bed16('rail');launchRail16(mode===3)}
}
function finishTrip19(arrived){
 if(!journey19)return false
 const {desk,from,to,id,mode}=journey19
 journey19=null
 stop16();stopRadio15()
 if(bay)close11()
 port18=desk;tags.hidden=true;keys={}
 const book=journeyLog19()
 if(arrived)book.stamps[to]|=mode<2?1:mode===2?2:4
 walk18(arrived?to:from,arrived?id:-1)
 tip((arrived?'Arrived at ':'Back at ')+venues18[arrived?to:from])
 return true
}
function lineName19(){return journey19?venues18[journey19.to].toUpperCase():'FLOOD EXCHANGE'}
function trainControls19(t){
 const bar=ui.querySelector('.menu')
 bar.insertAdjacentHTML('beforeend',soundButton16()+btn('Return to '+venues18[journey19.from],()=>finishTrip19(false)))
}
function transitKey19(e){
 const k=e.key.toLowerCase()
 if(!journey19){
  if(k!=='t'||e.altKey||e.ctrlKey||e.metaKey)return false
  if(!port18){
   if(!freeCar19(bay))return false
   if(!e.repeat)freeStop19(bay)
   return true
  }
  if(!e.repeat){
   if(port18.view==='journey')port18.back()
   else if(port18.view==='board'||canWalk18()||port18.view==='journal')planTrip19()
  }
  return true
 }
 if(!bay||e.repeat)return true
 const t=bay
 if(t.rail16){railKey16(t,k);return true}
 if(k==='escape'||k==='t'||k==='j')t.idle?streetHud19(t):restCar19(t)
 else if(k==='r')start12(t.i)
 else if(!t.idle){
  if(k==='e')parkTrip19(t)
  if(k==='c')t.front=!t.front
 }
 return true
}


// Curb coordinates are within the existing lanes of the Rapier road world.
// The route is replanned by map15 every frame, with the same outer roadblocks.
function freeCar19(t){
 return !!t&&t.mode==='roam'&&t.i<2&&!t.idle&&!t.demo&&!t.tour17&&!t.lab17&&!t.route15&&!t.intercity19
}
function freeStop19(t){
 if(!freeCar19(t))return
 const p=t.body.translation(),f=ledger18(),id=target18(f.track)
 let from=0,min=Infinity
 for(const [i,[,x,z]] of streetStops19.entries()){
  const d=Math.hypot(x-p.x,z-p.z)
  if(d<min){min=d;from=i}
 }
 // Switching on navigation does not respawn a free-drive car or repair its hull.
 const to=residents18[id]?.venue??from
 journey19={from,to,mode:t.i,id,direct:true,desk:{fromTitle:title,view:'transit',back:null,v:to,filter:openFiles18().length?'Active':'Available'}}
 placeCar19(t,true)
 restCar19(t)
}
function cancelCar19(t){
 if(!t.intercity19.direct)return finishTrip19(false)
 journey19=null;t.intercity19=null;t.path19=null
 for(const g of t.address19)g.visible=false
 t.arrival19.visible=false;t.trail19.visible=false
 stopRadio15();flightHud12()
}
function placeCar19(t,connect=false){
 const route=t.intercity19=journey19
 const [,x,z]=streetStops19[route.from],[,u,v]=streetStops19[route.to]
 const lane=Math.round(z/86)*86
 const west=u===x?Math.round(x/86)*86<x:u<x
 if(!connect){
  t.body.setTranslation({x,y:.07,z:lane+Math.sign(z-lane)*3.45},true)
  t.body.setRotation(q12().setFromAxisAngle(Y12,west?Math.PI:0),true)
 }
 rain15()
 if(t.arrival19){
  for(const g of t.address19)g.visible=true
  t.arrival19.visible=true;t.trail19.visible=true
  return
 }
 // Double-sided roadside signs identify all six reachable buildings, including alternative stops.
 t.address19=streetStops19.map(([name,x,z,door],i)=>{
  const side=Math.sign(z-Math.round(z/86)*86),group=new T.Group()
  group.position.set(x,0,z);t.sc.add(group)
  const sign=mark12(lightbox(0,4.4,side*4.6,6.82,1.75,[name.toUpperCase(),numbers18(i)+'   /   '+door.toUpperCase()],'#9cdcd3','#071b20'))
  sign.rotation.y=side<0?0:Math.PI
  group.add(sign)
  return group
 })
 // A single translucent draw call projects directional chevrons over wet asphalt.
 const symbol=new T.Shape()
 symbol.moveTo(.79,0);symbol.lineTo(-.44,.89);symbol.lineTo(-.72,.65)
 symbol.lineTo(.13,0);symbol.lineTo(-.72,-.65);symbol.lineTo(-.44,-.89);symbol.closePath()
 const arrows=t.trail19=own12(t,new T.InstancedMesh(own12(t,new T.ShapeGeometry(symbol)),
  own12(t,new T.MeshBasicMaterial({color:0xffbf71,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide})),24))
 arrows.count=0;arrows.renderOrder=4;arrows.frustumCulled=false;t.sc.add(arrows)
 t.point19=new T.Object3D()
 const marker=t.arrival19=new T.Group()
 t.sc.add(marker)
 let band=new T.Mesh(own12(t,new T.RingGeometry(5.78,6,80)),own12(t,new T.MeshBasicMaterial({color:0xffc570,side:T.DoubleSide,transparent:true,opacity:.88})))
 band.rotation.x=-Math.PI*.5
 const arrow=new T.Mesh(own12(t,new T.ConeGeometry(.43,.89,4)),own12(t,new T.MeshBasicMaterial({color:0xffc570})))
 arrow.rotation.x=Math.PI;marker.add(band,arrow)
}
function streetHud19(t){
 acts=[];t.idle=false;keys={}
 const r=t.intercity19
 ui.innerHTML='<div class="hud road19"><small>'+fleet11[t.i]+' &nbsp; / &nbsp; South Port</small><h2>'+venues18[r.to]+'</h2>'+
 '<div id="turn19"></div><div id="speed12"></div><div id="armor12"></div><small id="loss12"></small></div>'+
 '<canvas id="mini12" width="304" height="304" class="navmap19"></canvas>'+
 '<div class="menu">'+btn('Enter · E',()=>parkTrip19(t),'primary')+btn('Routes · T',()=>restCar19(t))+
 btn('Restart · R',()=>start12(t.i))+btn('Camera · C',()=>{t.front=!t.front})+btn('FX',()=>{cinema=!cinema})+soundJourney19(t)+btn('Pause · Esc',()=>restCar19(t))+'</div>'+
 '<aside class="controls19">W / S &nbsp; Drive &nbsp; · &nbsp; A / D &nbsp; Steer &nbsp; · &nbsp; Space &nbsp; Brake &nbsp; · &nbsp; Shift &nbsp; Boost</aside>'
 streetCue19(t,t.body.translation(),vec12().copy(t.body.linvel()).length())
}
function soundJourney19(t){
 return btn(s.mute15?'Sound off':'Sound on',b=>{
  s.mute15=!s.mute15;save()
  if(s.mute15){stopRadio15();quiet17(t)}
  else{unlockBus17();rain15()}
  b.textContent=s.mute15?'Sound off':'Sound on'
 })
}
function paintTrip19(t,p){
 const line=t.path19,arrows=t.trail19,o=t.point19
 arrows.count=0
 if(!line||!cinema||!t.health)return
 let range=0
 for(let k=1;k<line.length&&range<112;k++){
  const [x,z]=line[k-1],[a,b]=line[k],dx=a-x,dz=b-z,d=Math.hypot(dx,dz)
  if(d<.01)continue
  o.rotation.set(-Math.PI/2,-Math.atan2(dz,dx),0,'YXZ')
  // Anchor the spacing to the next intersection, independent of the car speed.
  for(let l=d%9;l<d&&range+l<112&&arrows.count<24;l+=9){
   if(range+l<5||d-l<4)continue
   o.position.set(x+dx*l/d,.059,z+dz*l/d);o.updateMatrix()
   arrows.setMatrixAt(arrows.count++,o.matrix)
  }
  range+=d
 }
 arrows.instanceMatrix.needsUpdate=true
}
function streetCue19(t,p,speed){
 paintTrip19(t,p)
 const route=t.intercity19,[,x,z]=streetStops19[route.to]
 const d=Math.hypot(p.x-x,p.z-z),here=d<6,slow=speed<=2.6
 const ring=t.arrival19,arrow=ring.children[1]
 ring.position.set(x,.075,z);arrow.position.y=2.69+.23*Math.sin(3.3*t.clock);arrow.rotation.y=t.clock
 for(let m of ring.children)m.material.color.setHex(here&&slow?0x83ebcc:0xffbf70)
 const point=$('turn19')
 if(!point)return
 if(t.health<=0){point.textContent='Car disabled · R to restart';return}
 if(here){point.textContent=slow?'E · Enter building':'Space · Brake to enter';return}
 const line=t.path19?.slice(1)||[[x,z]]
 let first=line.findIndex(([a,b])=>Math.hypot(a-p.x,b-p.z)>4.2)
 if(first===-1)first=line.length-1
 const [u,v]=line[first],dx=u-p.x,dz=v-p.z
 const f=X12.clone().applyQuaternion(t.body.rotation()),length=Math.hypot(dx,dz)
 const dot=(f.x*dx+f.z*dz)/Math.max(.001,length),side=f.x*dz-f.z*dx
 const cue=dot<-.49?'Turn around':dot>.74?'Ahead':side>0?'Turn right':'Turn left'
 const next=line[first+1]
 const heading=dir15(dx,dz)
 const going=next?' → '+dir15(next[0]-u,next[1]-v):''
 point.textContent=cue+' · '+Math.ceil(length)+' m '+heading+going
}
function parkTrip19(t){
 if(!journey19||t!==bay||t.idle||!t.intercity19)return false
 const [,x,z]=streetStops19[t.intercity19.to],p=t.body.translation()
 if(!t.health){tip('Press R to restart this drive.');return false}
 if(Math.hypot(p.x-x,p.z-z)>=6){tip('Follow the amber line and stop inside the arrival ring.');return false}
 if(vec12().copy(t.body.linvel()).length()>2.6){tip('Hold Space to brake before entering.');return false}
 return finishTrip19(true)
}
function restCar19(t){
 t.idle=true;acts=[];keys={};quiet17(t)
 const r=t.intercity19,track=target18(ledger18().track)
 const list=venues18.map((name,i)=>btn((i===r.to?'◆ ':'')+name,()=>{
  r.to=i;r.id=residents18[track]?.venue===i?track:-1
  t.path19=null
  streetHud19(t)
 },i===r.to?'chosen19':'')).join('')
 panel('South Port   /   '+fleet11[t.i],'Drive to '+venues18[r.to],
  '<p>Choose another stop to reroute from here. Reach the amber ring, stop within six metres and press E.</p>'+
  '<div class="redirect19">'+list+'</div><p>W / S drive and reverse · A / D steer · Shift boost · Space brake</p>'+
  row4(btn('Resume',()=>streetHud19(t),'primary'),btn('Restart drive',()=>start12(t.i)),btn(r.direct?'Free drive':'Return to '+venues18[r.from],()=>cancelCar19(t))),false)
}
