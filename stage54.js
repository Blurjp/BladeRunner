import {wing61} from './wing61.js'
import {quay60} from './quay60.js'
import {climate57} from './weather57.mjs'
import {makePrints57} from './prints57.js'
import {makeCrown57,ada57,crownViews57,lens57} from './crown57.js'
import {makeAda57,adaViews57} from './ada57.js'
import {arc59} from './outside59.mjs'
import {annex59,exteriorView59,rideView59,ground59} from './annex59.js'
import {outsideLift59,behind59} from './landings59.mjs'
import {worker59} from './yard59.js'
import {annex58,view58} from './annex58.js'
import {sylvie58} from './florist58.js'
import {makeYardSound59} from './yardSound59.mjs'
import {makeHotel56,hotelViews56,porter56} from './hotel56.js'
import {makeEsther56,estherViews56} from './esther56.js'
import {liftPose56,talking56,nightState56} from './inn56.mjs'
import * as T from 'three'
import {makeBaths54,bathsProps54,views54} from './baths54.js'
import {makeRosa54,rosaViews54} from './rosa54.js'
import {makeRelay54,relayView54} from './relay54.js'
import {stage53} from './stage53.js'
import {orchardProps53} from './orchard53.js'
import {juneViews53} from './june53.js'
import {in54} from './case54.mjs'
import {makePoolSound54} from './sound54.mjs'

const cuts={
 coins:'coin',wrong:'bridge',pair:'office',onDuty:'gate',stoodDown:'gate',stamped:'book',junior:'cafe',
 visit:'book',clue:'book',park:'lane',lamp:'button',dark:'length',clocks:'office',
 align:'panel',fit:'panel',twin:'panel',reverse:'panel',earlyCall:'cafe',answerCall:'lane',
 line:'medium',listened:'portrait',rushed:'medium',names:'tea',son:'whistle',
 heard:'medium',saw:'medium',tide:'medium',drown:'portrait',bad:'tea',husband:'portrait',
 wake:'medium',hate:'portrait',glance:'fromLane',watch:'portrait',thumb:'medium',
 thumbReady:'medium',phrase:'count',double:'book',steps:'medium',list:'cafe',class:'deck',
 plan:'medium',one:'count',edge:'lane',knock:'button',knockBack:'speaker',notHer:'water',
 lineman:'button',privacy:'fromLane',shut:'speaker',live:'medium',stay:'portrait',spare:'speaker',
 job:'deck',limit:'water',who:'button',shoe:'speaker',pillow:'length',mind:'water',
 laugh:'button',bill:'water',question:'fromLane',own:'speaker',speaker:'button',
 paper:'medium',sorry:'portrait',ago:'portrait',carry:'lane',couch:'water',heardIt:'portrait',
 relayDad:'medium',turn:'portrait',debt:'medium',price:'deck',annul:'panel',volunteer:'medium',
 heWill:'speaker',sheWill:'count',back:'gate',choose:'portrait',file:'tape',fileWord:'medium',
 quiet:'panel',quietWord:'whistle',relay:'button',relayWord:'medium',taped:'tape',rain:'water',
 together:'button',hear:'fromLane',stopped:'portrait',coffee:'whistle',
 door:'gate',blank:'fare',child:'fare',shutLane:'tape',pale:'lane',feet:'side',touch:'water',
 splash:'sideClose',fold:'whistle',allow:'portrait'
}
const juneShots={garden:'offer',key:'listen',grown:'portrait',chair:'wide',pierStay:'portrait',pierBoat:'portrait',
 pierLease:'work',thanked:'cup',sealed:'listen',clear:'portrait',rope:'wide',room:'portrait',sit:'listen',call:'wide',
 try:'offer',wait:'portrait'}
const v=(view,center)=>view.map((a,i)=>i===6?a:a+center['xyz'[i%3]])
function annex54(){
 const root=new T.Group(),baths=makeBaths54(),rosa=makeRosa54(),panel=makeRelay54()
 const audio=makePoolSound54(),{rosa:r,clock:h}=bathsProps54,bench=orchardProps53.operator
 for(const [obj,p] of [[rosa,r],[panel,h]]){
  obj.root.position.set(p.x,p.y,p.z);obj.root.rotation.y=p.yaw;root.add(obj.root)
 }
 const sky=wing61(root),quay=quay60(root),alley=annex59(root),hotel=makeHotel56(true),esther=makeEsther56(),e=porter56
 esther.root.position.set(e.x,e.y,e.z)
 esther.root.rotation.y=e.yaw
 const crown=makeCrown57(true),ada=makeAda57(),shops=annex58(root,ada),prints=makePrints57()
 ada.root.position.set(ada57.x,ada57.y,ada57.z);ada.root.rotation.y=ada57.yaw
 root.add(baths.root,hotel.root,esther.root,crown.root,ada.root,prints.root)
 let paper=null,count=-1,show=null,ticket=null,rows=-1,outside=null,events=-1
 let lastRide=null,actions=-1,night=null
 let ambience=null,context=null,master=null,played=null
 function roomTone(w,q,pose){
  const {bus,event56}=q
  const fresh=event56&&event56!==played
  played=event56
  if(context!==bus?.ctx||master!==bus?.master){
   ambience?.dispose();ambience=null
   context=bus?.ctx;master=bus?.master
  }
  if(q.paused||q.mute||context?.state!=='running'||!master||w.p.area!=='orchard'||w.p.x<1517.5||w.p.z> -38.8){
   ambience?.enable(false)
   return
  }
  ambience??=makeYardSound59(bus)
  if(!ambience.enable(true))return
  const lift=!!w.car56||w.p.x>1532&&w.p.x<1537&&w.p.z< -46.8
  ambience.step({...pose,weather:climate57(w.weather),place:outsideLift59(w.p)?'cradle':behind59(w.p)?'yard':lift?'lift':['desk','press','room'][pose.level],moving:!!w.car56})
  if(fresh)ambience.play(event56.id)
 }
 const junior={x:1511.86,y:12.27,z:-46.48,yaw:.86}
 const shot={...views54,panel:v(relayView54,h),
  side:[1512.69,13.76,-45.22,1511.96,13.718,-46.374,34],
  sideClose:[1512.568,13.828,-45.727,1511.976,13.803,-46.431,28]}
 for(const [name,view] of Object.entries(rosaViews54))shot[name]=v(view,r)
 function positionJune(w,june){
  // Move the same performer on the cut to the pool and keep her on
  // the tiles after the conversation. No duplicate in the greenhouse.
  const d=w.pool54
  const atLane=d?.help==='sit'&&(d.place==='lane'||d.swim)
  const p=atLane?junior:bench
  june.root.position.set(p.x,p.y,p.z);june.root.rotation.y=p.yaw
 }
 let name='',blocking=null
 const counter=new T.Vector3(r.x+.05,r.y+1.54,r.z+2.12)
 function step(t,w,q,dt,mark,feet,aspect=1.78){
  audio.step(q.bus,w,q,dt,feet)
  name=''
  const overhead=sky.step(t,w,q,dt,aspect)
  root.visible=w.b.x>1060
  if(!root.visible)return
  const extra=quay.step(t,dt,w,q,mark,aspect)
  const d=w.pool54,line=in54(w)?q.line53:null,at=line?.at
  const actor=line?.actor===76,near=mark.distanceTo(rosa.root.position)<4
  baths.step(t,w,q)
  rosa.root.visible=panel.root.visible=w.b.x>1410
  if(rosa.root.visible){
   panel.step(t,w,q)
   rosa.step(t,{line,dt,speaking:actor&&q.speaking,mouth:actor?q.mouth:null,look:near?mark:counter})
  }
  const pose=liftPose56(w)
  roomTone(w,q,pose)
  if(lastRide!==w.ride55||actions!==w.night56?.log.length){
   night=nightState56(w)
   lastRide=w.ride55
   actions=w.night56?.log.length
  }
  const atHotel=w.p.area==='orchard'&&w.p.x>1510
  hotel.root.visible=w.b.x>1300
  const rear=outsideLift59(w.p)
  if(hotel.root.visible)hotel.step(t,{...(rear?ground59:pose),weather:climate57(w.weather),token:night?.token,choice:night?.mark})
  esther.root.visible=atHotel&&!w.p.level56
  const theatre=!!w.inShow57
  const visitor=talking56(w)||theatre&&line?.place==='desk'
  if(paper!==w.show57||count!==w.show57?.acts.length||ticket!==w.delivery58||rows!==w.delivery58?.log.length||outside!==w.outside59||events!==w.outside59?.log.length){
   outside=w.outside59;events=outside?.log.length
   ticket=w.delivery58;rows=ticket?.log.length
   paper=w.show57;count=paper?.acts.length
   show=paper?arc59(w):null
  }
  alley.step(t,dt,w,theatre?line:null,show,climate57(w.weather),pose,mark,w.b.x>1360&&(!atHotel||w.p.x<1543))
  crown.root.visible=w.b.x>1360
  const projection=!!(theatre&&line?.shot==='beam'&&!show?.curtain)
  if(crown.root.visible)crown.step(t,{...show,projection,weather:climate57(w.weather)})
  prints.step(t,{beam:show?.beam??1,active:projection})
  ada.root.visible=atHotel&&w.p.x>1534&&!w.p.level56
  const cast=shops.step(t,dt,theatre?line:null,show,climate57(w.weather),mark,aspect<1.12,
   atHotel&&w.p.x>1525&&w.p.x<1555&&!w.p.level56,crown.root.visible)
  blocking=cast.marks
  if(esther.root.visible)esther.step(t,{line:visitor?line:null,dt,speaking:visitor&&line?.actor===78&&(!!cast.mouth||q.speaking),
   mouth:line?.actor===78?cast.mouth||q.mouth:null,look:mark})
  if(w.car56){
   if(rear)return {name:'Ash Lane / cradle',view:rideView59(pose),move:0,showEli:true}
   const view=hotelViews56.lift.slice()
   view[1]+=4*pose.height;view[4]+=4*pose.height
   return {name:'Merrow / lift',view,move:0}
  }
  if(theatre&&line){
   name=line.shot
   const shopView=blocking?.view||exteriorView59(line)||view58(line,aspect<1.12)
   if(shopView){
    const fixed=name==='check'||name==='gift'
    return {name:'Morning / '+name,view:shopView,fixed,move:fixed?0:.018}
   }
   const view=projection?lens57(show.beam):line.place==='stage'&&adaViews57[name]?v(adaViews57[name],ada57):
    line.place==='desk'&&estherViews56[name]?v(estherViews56[name],e):
    crownViews57[name]||hotelViews56[name]||crownViews57.stage
   return {name:'Crown / '+name,view,narrow:projection?lens57(show.beam,true):name==='house'?crownViews57.narrowHouse:null,move:.022}
  }
  if(visitor&&line){
   name=line.shot
   const view=estherViews56[name]?v(estherViews56[name],e):hotelViews56[name]||hotelViews56.desk
   return {name:'Merrow / '+name,view,move:.027}
  }
  if(overhead)return overhead
  if(extra)return extra
  if(!line)return
  if(d.place==='graft'){
   name=juneShots[at]||'portrait'
   return {name,view:juneViews53[name],move:.046}
  }
  name=cuts[at]||d.place
  const fixed=name==='panel'||name==='button'
  return {name:'Lark / '+name,view:shot[name],move:fixed?0:.052,panel:name==='panel'}
 }
 function light(w,q,key,rim){
  if(sky.light(w,q,key,rim))return
  if(quay.light(w,q,key,rim))return
  if(w.inShow57&&blocking?.light){
   const {x,y,z}=blocking.light
   key.position.set(x-.48,y+2,z+.56);key.intensity=1.22;key.color.set(0xffdab2)
   rim.position.set(x+.74,y+1.95,z-.48);rim.intensity=1.45;rim.color.set(0x8ad4ec)
   return
  }
  if(w.inShow57&&q.line53?.place!=='desk'){
   if(q.line53?.place==='shed'){
    key.position.set(worker59.x-.56,worker59.y+2.12,worker59.z+.91)
    key.color.set(0xffd4a5);key.intensity=1.91
    rim.position.set(worker59.x+.75,worker59.y+1.81,worker59.z-.52)
    rim.color.set(0x6adfdc);rim.intensity=1.83
   }
   if(q.line53?.place==='florist'){
    key.position.set(sylvie58.x-.58,sylvie58.y+2.03,sylvie58.z+.92)
    key.color.set(0xffd3a1);key.intensity=2.04
    rim.position.set(sylvie58.x+.75,sylvie58.y+1.84,sylvie58.z-.61)
    rim.color.set(0x7ee7fc);rim.intensity=2.54
   }
   if(q.line53?.place==='stage'){
    key.position.set(ada57.x-.6,ada57.y+1.93,ada57.z+.91)
    key.color.set(0xffd4a5);key.intensity=2.05
    rim.position.set(ada57.x+.72,ada57.y+1.83,ada57.z-.43)
    rim.color.set(0x6adfdc);rim.intensity=1.91
   }
   return
  }
  if(talking56(w)||w.inShow57){
   if(!w.p.level56){
    key.position.set(e.x-.54,e.y+1.95,e.z+.79)
    key.intensity=1.83;key.color.set(0xffdaa5)
    rim.position.set(e.x+.66,e.y+1.92,e.z-.34)
    rim.intensity=2.16;rim.color.set(0x70e2f5)
   }
   return
  }
  if(!in54(w)||w.pool54.place==='graft')return
  if(rosaViews54[name]||name==='cafe'){
   key.position.set(r.x-.69,r.y+1.94,r.z+.81)
   rim.position.set(r.x+.64,r.y+1.98,r.z-.29)
   key.intensity=2.09;key.color.set(0xffd4a6);rim.intensity=1.98;rim.color.set(0x85ecf8)
  }else if(name==='side'||name==='sideClose'){
   key.position.set(junior.x+.13,14.34,junior.z+1.21);key.intensity=1.9
   rim.position.set(junior.x-.73,14.08,junior.z-.58);rim.intensity=1.95
  }else if(name==='button'||name==='speaker'||name==='fare'||name==='coin'||name==='book'){
   key.intensity=.44;rim.intensity=.41
  }else if(name==='panel'){
   key.position.set(h.x-.56,h.y+.78,h.z+.91);key.intensity=.81;rim.intensity=.48
  }
 }
 return {root,step,positionJune,light,dispose(){
  ambience?.dispose()
  for(const a of [sky,quay,audio,baths,rosa,panel,hotel,esther,crown,ada,prints,shops,alley])a.dispose()
  root.removeFromParent();root.clear()
 }}
}
export const stage54=performer=>stage53(performer,annex54())
