import {stop59,outsideLift59,cradleFloors59} from './landings59.mjs'
import {climate57} from './weather57.mjs'
import {context53,walkTo53} from './pilot53.mjs'
import {points56,links56} from './hotel56.js'
import {first56,inspectNight56,moveNight56,levelFor56,floors56,names56} from './night56.mjs'
const level=p=>p.level56??0
const cabin=f=>'merrowLift'+f
const spot=(p,h=p.level??0)=>({x:p.x,z:p.z,yaw:p.yaw??0,level56:h})
export const pointsInn56=Object.fromEntries([...floors56.map((key,i)=>[key,spot(points56[key],i)]),
 ...[0,1,2].map(i=>[cabin(i),spot(points56.lift,i)])])
export const linksInn56=links56.map(p=>spot(p))
export const nearInn56=w=>w?.p?.area==='orchard'&&w.b.dock==='orchard'&&!w.seated
export const talking56=w=>!!(w?.talk&&!w.inShow57&&nearInn56(w)&&w.p.x>1520&&w.p.x<1537&&w.p.z< -39.2)
export const nightState56=w=>w.ride55?inspectNight56(w.night56??first56(),w.ride55):null
export const stopsInn56={...names56,merrowLift0:'Merrow lift',merrowLift1:'Merrow lift',merrowLift2:'Merrow lift'}
import {timing56,liftPose56} from './car56.mjs'
export {timing56,liftPose56}
export const rising56=w=>w.car56?12.27+4*liftPose56(w).height:null
export function goodInn56(w){
 const p=w.p,car=w.car56,anchor=outsideLift59(w.p)?stop59:points56.lift
 if(p.level56!==undefined&&(!nearInn56(w)||![0,1,2].includes(p.level56)))return false
 if(car!==undefined&&(!car||Object.keys(car).length!==3||!nearInn56(w)||w.talk||level(p)!==car.from||
    ![0,1,2].includes(car.to)||car.to===car.from||!Number.isFinite(car.time)||car.time<0||car.time>=timing56(car.from,car.to)||
    p.x!==anchor.x||p.z!==anchor.z))return false
 if(w.night56!==undefined){
  const s=nightState56(w)
  if(!w.night56||!s)return false
  if(talking56(w))return w.talk===true&&!s.done&&!s.row.walk&&context53(w).near===s.row.place
 }else if(talking56(w))return false
 return true
}
export function rideLift56(w,q,dt){
 if(!w.car56)return false
 if(q.paused||!Number.isFinite(dt)||dt<=0)return true
 const c=w.car56
 q.walk=null;q.keys={}
 c.time+=dt
 if(c.time>=timing56(c.from,c.to)){
  if(c.to)w.p.level56=c.to
  else delete w.p.level56
  delete w.car56
  w.p.yaw=Math.PI
  q.pulse=.7;q.event56={id:'arrive'}
 }
 return true
}
export function actInn56(w,q,k){
 if(!nearInn56(w))return null
 const floor=level(w.p),lift=cabin(floor)
 const use=k==='e'||k==='enter'
 const stop=()=>{q.walk=null;q.keys={}}
 if(w.car56){
  if(k==='z')w.weather=(w.weather+1)%5
  return k==='z'
 }
 if(w.talk){
  if(!talking56(w))return null
  if(k==='escape'){stop();w.talk=false;return true}
  if(k==='z'){w.weather=(w.weather+1)%5;return true}
  const row=nightState56(w)?.row
  if(!row||row.walk)return false
  const index=use&&row.choices.length===1?0:/^[123]$/.test(k)?Number(k)-1:-1
  const id=row.choices[index]?.[0]
  if(!id||!moveNight56(w.night56,w.ride55,id,climate57(w.weather)))return false
  if(row.pressure)q.event56={id:'press'}
  else if(['private','share'].includes(id))q.event56={id:'phone'}
  else if(['send','repair','store'].includes(id))q.event56={id:'paper'}
  const after=nightState56(w)
  if(after.done||after.row.walk){w.talk=false;stop()}
  return true
 }
 const near=context53(w).near
 if(near===lift&&/^[789]$/.test(k)){
  const to=Number(k)-7
  if(to===floor)return false
  stop()
  Object.assign(w.p,{x:points56.lift.x,z:points56.lift.z,yaw:Math.PI})
  w.car56={from:floor,to,time:0};q.pulse=.48;q.event56={id:'depart'}
  return true
 }
 if(use&&near===lift)return walkTo53(w,q,floors56[floor])
 if(k==='u')return walkTo53(w,q,lift)
 const s=nightState56(w)
 if(use&&s?.targets.includes(near)){
  stop()
  const d=w.night56??=first56()
  if(s.row.walk&&!moveNight56(d,w.ride55,near,climate57(w.weather)))return false
  q.event56={id:'catch'};w.talk=true
  return true
 }
 if(k==='5'||k==='g'&&(floor||w.p.x>1517)&&!q.walk){
  let next=s?.targets?.find(key=>levelFor56(key)===floor)
  next??=s?.targets.length?s.targets[0]:floors56[floor]
  return walkTo53(w,q,levelFor56(next)===floor?next:lift)
 }
 if(floor&&['h','b','i','6','1','2','3','4','7','8','9','0'].includes(k))return walkTo53(w,q,lift)
 return null
}
export function notesInn56(w){
 const s=nightState56(w)
 const lines=[['Merrow Hotel','On Bridge Street, 5 follows the hotel lead. U walks to the lift. Inside use 7 for reception, 8 for the laundry or 9 for Room 206.']]
 if(!s)return lines
 const text=s.done?'The night shift has ended.':s.row.walk?'Check '+s.targets.map(k=>names56[k]).join(' or ')+'.':'Resume at '+names56[s.row.place]+'.'
 return [['The Warm Side',text],...s.book.map((v,i)=>['Night register '+(i+1),v]),...lines]
}
export function panelInn56(w,q,g,solo=false){
 const f=level(w.p),inside=nearInn56(w)&&w.p.x>=1517.04&&w.p.x<1537
 if(w.inShow57||!nearInn56(w)||!inside&&!Object.hasOwn(stopsInn56,q.walk?.id))return null
 const {near}=context53(w),s=nightState56(w)
 let tag='Merrow Hotel &nbsp; / &nbsp; '+['Ground floor','First floor','Second floor'][f]
 const head=(w.car56?'':g('x','Crown Theatre'))+g('k','Notes')+g('z','Weather')+(solo?g('l','Save & exit'):'')
 const ui=(heading,line,actions,sub='The Warm Side')=>({tag,head,heading,line,insert:'',actions,sub})
 if(w.car56){
  const r=liftPose56(w),to=w.car56.to
  return ui(outsideLift59(w.p)?'Window cradle':'Merrow lift',r.door>.1?(w.car56.time<.6?'Doors closing.':'Doors opening.'):'Next stop · '+(outsideLift59(w.p)?cradleFloors59[to]:names56[floors56[to]]),'','Level '+r.height.toFixed(1))
 }
 if(talking56(w)){
  const row=s.row
  const page=ui(row.speaker,row.actor===80?row.text:'“'+row.text+'”',
   row.choices.map(([,txt],i,list)=>g(list.length===1?'e':String(i+1),txt,i===0)).join(''),names56[row.place]+'   /   The Warm Side')
  page.head=g('esc','Step away')
  return page
 }
 const title=stopsInn56[near]||names56[floors56[f]]
 if(q.walk)return ui(title,'Walking to '+(stopsInn56[q.walk.id]||'Bridge Street')+'.','','WASD to take over')
 const goal=s?.targets.length?s.targets.map(k=>names56[k]).join(' or '):''
 const clue=s?.done?s.book.at(-1):s?'Follow the lead at '+goal+'.':'The porter is waiting for the last coach from Lark Baths.'
 if(near===cabin(f))return ui('Merrow lift',clue,floors56.map((p,i)=>i===f?g('e','Walk to '+names56[p]):g(String(i+7),names56[p],s?.targets.includes(p))).join('')+(f?'':g('1','Penny gate')),'Choose a floor or walk out')
 const here=s?.targets.includes(near)
 const actions=(here?g('e',s.row.walk?'Investigate':'Resume',true):near===floors56[f]?'':g('5',goal?'Follow the lead':names56[floors56[f]],true))+g('u','Walk to lift')+(f?'':g('1','Penny gate')+g('h','Wren'))
 return ui(title,clue,actions)
}
