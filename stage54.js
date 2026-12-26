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
 root.add(baths.root)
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
 let name=''
 const counter=new T.Vector3(r.x+.05,r.y+1.54,r.z+2.12)
 function step(t,w,q,dt,mark,feet){
  audio.step(q.bus,w,q,dt,feet)
  name=''
  root.visible=w.b.x>1060
  if(!root.visible)return
  const d=w.pool54,line=in54(w)?q.line53:null,at=line?.at
  const actor=line?.actor===76,near=mark.distanceTo(rosa.root.position)<4
  baths.step(t,w,q)
  rosa.root.visible=panel.root.visible=w.b.x>1410
  if(rosa.root.visible){
   panel.step(t,w,q)
   rosa.step(t,{line,dt,speaking:actor&&q.speaking,mouth:actor?q.mouth:null,look:near?mark:counter})
  }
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
  for(const a of [audio,baths,rosa,panel])a.dispose()
  root.removeFromParent();root.clear()
 }}
}
export const stage54=performer=>stage53(performer,annex54())
