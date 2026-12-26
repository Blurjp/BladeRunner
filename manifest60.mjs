// The Returns Office and Wren share one continuous walking surface at
// West Pier. The original V51 pathfinder owns the articulated gangway.
import {extendPier51,path51} from './walk51.mjs'
import {path52,nearby52,nearLift52} from './walk52.mjs'
import {walkTo53,order53} from './pilot53.mjs'
import {nearby51} from './crossing51.mjs'
import {outsideLift59} from './landings59.mjs'
import {stops60,floorReturns60} from './returns60.js'
import {docks60,locations60,status60,advance60,after60} from './return60.mjs'

extendPier51(floorReturns60,stops60)
export const talking60=w=>w?.inReturn60===true&&w.talk===true
const dest=id=>id==='back'?'iris':id
const levels=w=>w.p.level56||w.p.level||0
const sea={orchard:'Orchard Rise',west:'West Pier',home:'Last Lock'}
const weather=['Rain','Fog','Snow','Gale','Clear']
const lead=x=>locations60[x]||({helm:'Helm',merrowLift1:'Hotel lift',merrowLift2:'Hotel lift',windowLift1:'Window cradle',windowLift2:'Window cradle'})[x]
const quays=['counter','press60','slip','console']
export function near60(w){
 if(w.seated||w.lift52?.ride||w.car56)return ''
 if(w.p.area==='west')return nearby52(w,'console')?'console':levels(w)?'':
  Object.keys(stops60).find(k=>Math.hypot(stops60[k].x-w.p.x,stops60[k].z-w.p.z)<.79)||''
 if(w.p.area==='boat')return ['iris','helm','stern','board'].find(id=>nearby51(w,id))||''
 return ''
}
function at(w,id){
 return w.b.dock===docks60[id]&&near60(w)===dest(id)
}
export function goodReturn60(w){
 if(w.return60===undefined)return w.inReturn60===undefined
 const s=status60(w)
 if(!s||!s.started)return false
 if(w.inReturn60===undefined)return true
 return talking60(w)&&!w.inShow57&&!w.car56&&!w.lift52?.ride&&s.row&&!s.row.walk&&at(w,s.row.place)
}
function pilot(w,q,id){
 if(w.b.dock==='orchard')return walkTo53(w,q,id)
 const path=w.b.dock==='west'?path52(w,id):path51(w,id)
 if(!path)return false
 q.keys={};q.walk={id,path};w.pitch=-.081
 return true
}
function lead60(w,q,id){
 if(!id||w.car56||w.lift52?.ride)return false
 const dock=docks60[id]
 if(!dock)return false
 if(w.p.area==='orchard'&&levels(w))return walkTo53(w,q,(outsideLift59(w.p)?'windowLift':'merrowLift')+levels(w))
 if(w.seated){
  if(w.b.dock===dock)return order53(w,q,'e')
  w.to=dock
  return order53(w,q,'g')
 }
 if(w.b.dock!==dock)return pilot(w,q,'helm')
 return pilot(w,q,dest(id))
}
export function actReturn60(w,q,k){
 if(!w.outside59||w.car56||w.lift52?.ride||w.talk&&!talking60(w))return null
 if(q.paused)return false
 const s=status60(w)
 if(!s)return null
 const use=k==='e'||k==='enter',row=s.row
 const stop=()=>{q.keys={};q.walk=null}
 const end=()=>{stop();delete w.inReturn60;w.talk=false}
 if(talking60(w)){
  if(k==='escape'){end();return true}
  if(k==='z'){w.weather=(w.weather+1)%5;return true}
  if(!row||row.walk)return false
  const n=use&&row.choices.length===1?0:/^[123]$/.test(k)?Number(k)-1:-1
  const id=row.dial?({arrowleft:'minus',arrowright:'plus','1':'minus','2':'plus',a:'assist'})[k]||(use?'focus':''):row.choices[n]?.[0]
  if(!id||!advance60(w,id))return false
  if(row.dial){q.pulse=id==='focus'&&!s.offset?1:.15;q.sfx60=id==='focus'?s.offset?'jam':'ratchet':'catch'}
  if(id==='loop'||id==='horn')q.sfx60='phone'
  if(['wind','white','blue'].includes(id))q.sfx60='slide'
  const next=status60(w)
  if(next.done||next.row.walk)end()
  return true
 }
 if(w.b.dock==='west'&&!w.seated){
  const id=({'[':'counter',']':'slip','=':'press60'})[k]
  if(id)return pilot(w,q,id)
 }
 if(s.done)return null
 if(k==='g'||k==='j'&&s.targets.length===2)return lead60(w,q,s.targets[k==='j'?1:0])
 if(!use)return null
 const here=s.targets.find(id=>at(w,id))
 if(here){
  if(row.walk&&!advance60(w,here))return false
  stop();w.inReturn60=w.talk=true;return true
 }
 if(near60(w)==='helm'&&!w.seated){
  const dock=docks60[s.targets[0]]
  if(w.b.dock!==dock&&!w.b.auto)w.to=dock
  return order53(w,q,'e')
 }
 return null
}
export function notes60(w){
 const s=status60(w)
 if(!s)return []
 return [['The Return Fare',s.done?s.book.at(-1):'Follow '+s.targets.map(k=>locations60[k]).join(' or ')+' at '+sea[docks60[s.targets[0]]]+'.'],
  ['Wren','G follows the current lead. Before a crossing, walk to the helm, press E to sit and G to engage the pilot. E lets you stand up while the pilot holds the course.'],
  ...s.book.map((x,i)=>['Crossing '+(i+1),x])]
}
export function panel60(w,q,g,solo){
 if(!w.outside59||w.car56||w.lift52?.ride||w.talk&&!talking60(w))return null
 const s=status60(w)
 if(!s)return null
 const near=near60(w),here=s.targets.find(id=>at(w,id)),row=s.row
 const boat=w.p.area==='boat',west=w.p.area==='west',upper=w.p.area==='orchard'&&levels(w)
 const head=g('k','Notes')+g('z',weather[w.weather])+(solo?g('l','Save & exit'):'')+(q.walk?g('esc','Stop'):'')
 const tag='The Return Fare &nbsp; / &nbsp; '+(boat?'Wren':sea[w.b.dock])
 const ui=(heading,line,actions,sub)=>({heading,line,actions,sub,tag,head,insert:''})
 if(talking60(w)){
  const text=[85,93].includes(row.actor)?row.text:'“'+row.text+'”'
  const panel=ui(row.speaker,text,row.choices.map(([,title],i,a)=>g(a.length===1?'e':String(i+1),title,!i)).join(''),locations60[row.place])
  panel.head=g('esc','Step away')+(solo?g('l','Save & exit'):'')
  if(row.dial){
   panel.heading='Bridge viewer'
   panel.line=!s.offset?'The witness marks meet. Lock the plates.':s.miss?'The plates are still apart. Move '+Math.abs(s.offset)+(Math.abs(s.offset)===1?' click ':' clicks ')+(s.offset<0?'right.':'left.'):row.text
   panel.sub='Registration   /   '+(s.offset>0?'+':'')+s.offset
   panel.actions=g('1','Left')+g('2','Right')+g('e','Lock',!s.offset)+(s.miss>=2?g('a','Let Iris align'):'')
  }
  return panel
 }
 if(upper||west&&nearLift52(w)&&!q.walk)return null
 if(s.done&&!(w.b.dock==='west'&&!w.seated||after60(s,near)))return null
 if(q.walk){
  const where=lead(q.walk.id)
  return where?ui(where,'Walking to '+where+'.','','WASD to take over'):null
 }
 const target=s.targets[0],to=docks60[target],cross=to&&to!==w.b.dock
 const label=near==='helm'?'Helm':lead(near)||(boat?'Wren':west?'West Pier':'Bridge Street')
 const extras=west?g('[','Returns')+g('=','Press')+g(']','Slip'):''
 if(s.done)return ui(label,after60(s,near)||s.book.at(-1),(near==='helm'?g('e','Take the wheel'):g('h','Helm'))+extras+g('k','Notes'),'End of chapter · Keep exploring')
 if(w.seated){
  const route=w.b.auto?'Pilot for '+sea[w.b.auto]:w.b.dock?'Moored at '+sea[w.b.dock]:'Manual · '+Math.round(w.b.speed*1.9438)+' kn'
  const line=!cross?'Stand up to continue at '+lead(target)+'.':w.b.auto===to?'Walk on deck or stay at the wheel. Steer to take control.':'Cross to '+sea[to]+'. WASD steers, Space brakes. G sets the automatic pilot.'
  return ui('Wren',line,(!cross||w.b.dock||w.b.auto?g('e','Stand up',!cross):'')+(cross&&w.b.auto!==to?g('g','Pilot to '+sea[to],true):'')+g('c','Camera')+g('n','Lights')+g('t','Change destination'),route+' / '+sea[w.to])
 }
 const fork=s.targets.map((k,i)=>g(i?'j':'g',lead(k),!i)).join('')
 const actions=here?g('e',row.walk?'Investigate':'Resume',true)+(s.targets.length===2?g(here===target?'j':'g',lead(s.targets.find(k=>k!==here))):''):
  cross?near==='helm'?g('e','Take the wheel',true):g('g','Helm',true):fork
 const line=here?'Follow up here. You can step away and return at any time.':cross?
   (w.b.auto===to?'Wren is crossing to '+sea[to]+'. You can walk the deck.':'Take Wren to '+sea[to]+'. Walk to the helm and sit down.'):'Visit '+s.targets.map(lead).join(' or ')+'.'
 return ui(label,line,actions+(!cross?(near==='helm'?g('e','Take the wheel'):g('h','Helm')):'')+extras+(boat?g('v','View'):''),boat?'Deck   /   Wren':'On foot   /   '+sea[w.b.dock])
}
