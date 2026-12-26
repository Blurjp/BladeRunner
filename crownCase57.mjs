import {climate57} from './weather57.mjs'
// The same case can take Eli back to the Merrow. Ownership of a
// conversation is explicit, even if two chapters use the same room.
import {context53,walkTo53} from './pilot53.mjs'
import {nearInn56,stopsInn56} from './inn56.mjs'
import {names56,floors56,weather56} from './night56.mjs'
import {inspectShow57} from './house57.mjs'
import {arc59 as arc58,sound59,echo59 as echo58,advanceArc59 as advanceArc58,places59 as locations57,floors59 as leadFloor57} from './outside59.mjs'
import {behind59,outsideName59,cradleFloors59,outsideLift59,stop59,routeLeg59,choiceFloor59} from './landings59.mjs'
export const storyState58=w=>w?.night56?arc58(w):null
import {guide57} from './walk57.mjs'

export const talking57=w=>w?.talk===true&&w.inShow57===true
export const showState57=w=>w?.night56?inspectShow57(w):null
const inCrown=w=>nearInn56(w)&&w.p.x>=1537
const floor=w=>w.p.level56??0
const lift=w=>'merrowLift'+floor(w)
const wings=['boxoffice','stage','booth']

export function goodCrown57(w){
 if(w.inShow57!==undefined&&!talking57(w))return false
 if(!talking57(w)&&w.show57===undefined&&w.delivery58===undefined&&w.outside59===undefined)return true
 const s=storyState58(w)
 if(!s)return false
 if(!talking57(w))return true
 if(!nearInn56(w)||w.car56||!s.row||s.row.walk)return false
 return s.row.place===context53(w).near
}

const clear=q=>{q.walk=null;q.keys={}}
function leave(w,q){
 clear(q)
 w.talk=false
 delete w.inShow57
}
const route=(w,q,key)=>{
 const id=routeLeg59(w.p,key)
 return walkTo53(w,q,id==='cradle'?outsideName59(floor(w)):id==='lift'?lift(w):id)
}
const sideStreets={'-':'alley','=':'shed','[':'bell',']':'pane'}

// Pass unclaimed keys to the original hotel, baths and boat controllers.
// G and J visit the first or second lead. Opening a scene always takes E.
export function actCrown57(w,q,k){
 if(k==='x'&&!w.seated&&!w.talk&&w.p.area==='boat'&&w.b.dock==='orchard')return !q.paused&&walkTo53(w,q,'boxoffice')
 if(!nearInn56(w)||w.car56||w.talk&&!talking57(w))return null
 if(q.paused)return false
 const use=k==='e'||k==='enter'
 if(talking57(w)){
  if(k==='escape'){leave(w,q);return true}
  if(k==='z'){w.weather=(w.weather+1)%5;return true}
  const before=storyState58(w),row=before?.row
  if(!row||row.walk)return false
  const i=use&&row.choices.length===1?0:/^[123]$/.test(k)?Number(k)-1:-1
  if(!row.choices[i]||!advanceArc58(w,row.choices[i][0],climate57(w.weather)))return false
  const s=storyState58(w)
  if(s.done||s.row.walk)leave(w,q)
  const id=sound59(before,s)
  if(id)q.event56={id}
  return true
 }
 const f=floor(w),outside=outsideLift59(w.p),near=context53(w).near
 if(near===outsideName59(f)){
  if(/^[789]$/.test(k)){
   const to=Number(k)-7
   if(to===f)return false
   clear(q)
   Object.assign(w.p,{x:stop59.x,z:stop59.z,yaw:Math.PI})
   w.car56={from:f,to,time:0};q.pulse=.48;q.event56={id:'depart'}
   return true
  }
  if(use)return route(w,q,['shed','bell','pane'][f])
 }
 if(Object.hasOwn(sideStreets,k))return route(w,q,sideStreets[k])
 if(k==='/'||k==='u'&&behind59(w.p))return route(w,q,'cradle')
 if(outside&&f&&['1','2','3','4','5','6','h','i','b'].includes(k))return route(w,q,'cradle')
 if(k==='x')return route(w,q,'boxoffice')
 if(k==='o'||k==='c'||k==='t')return route(w,q,({o:'florist',c:'cold',t:'cloak'})[k])
 if(!use&&k!=='g'&&k!=='j')return null
 const s=storyState58(w)
 if(use){
  if(!s?.targets.includes(near))return null
  if(s.row.walk&&!advanceArc58(w,near,climate57(w.weather)))return false
  clear(q)
  w.talk=true;w.inShow57=true
  q.event56={id:'catch'}
  return true
 }
 const choices=s?.targets.length?s.targets:inCrown(w)?['stage','booth']:[]
 const id=choices[k==='g'?0:1]
 return id?route(w,q,id):null
}

export function notesCrown57(w){
 const s=storyState58(w)
 const map=['Crown Theatre','X takes you to the box office. G follows the first lead and J follows the second. U takes you to the Merrow lift. On foot, O leads to Night Florist, C to the cold room and T to the cloakroom. Press 7 for reception, 8 for the laundry or 9 for Room 206.']
 if(!s)return [map]
 const notes=(entries,label)=>entries.map((text,i)=>[label+' '+(i+1),text])
 const index=[[s.v===59?'The Outside Room':s.v===58?'Morning Delivery':'House Lights',guide57(s,floor(w),w.p)]]
 for(let entry=s;entry;entry=entry.previous)index.push(...notes(entry.book,entry.v===59?'Window round':entry.v===58?'Day book':'Crown programme'))
 return [...index,['Ash Lane','Take the lane west of the Merrow to the yard. The window cradle serves the laundry bell on 8 and the outside of 206 on 9. Use 7 to go back down before changing lifts.'],map]
}

export function leads57(s,g,near){
 return s?.targets.map((id,i)=>near===id?'':g(i?'j':'g',locations57[id],!i)).join('')||''
}

export function panelCrown57(w,q,g,solo=false){
 if(!nearInn56(w)||w.car56||w.talk&&!talking57(w))return null
 const theatre=inCrown(w),toCrown=wings.includes(q.walk?.id)
 const yard=behind59(w.p),hotel=w.p.x>=1517.04&&!theatre
 if(!theatre&&!toCrown&&!hotel&&!talking57(w))return null
 const s=storyState58(w)
 if(!theatre&&!toCrown&&!s&&!yard)return null
 const f=floor(w),near=context53(w).near
 const label=yard?'Ash Lane':theatre&&w.p.z< -39.3&&w.p.x<1542?'Night Florist':theatre&&w.p.z< -39.3&&w.p.x>1566?'Cloakroom':theatre?'Crown Theatre':hotel?'Merrow Hotel':'Bridge Street'
 const chapter=s?.v===59?'The Outside Room':s?.v===58?'Morning Delivery':'House Lights'
 const tag=chapter+' &nbsp; / &nbsp; '+label
 const head=g('k','Notes')+g('z',weather56[climate57(w.weather)])+(solo?g('l','Save & exit'):'')+(q.walk?g('esc','Stop'):'')
 const ui=(heading,line,actions,sub=label)=>({tag,head,heading,line,actions,sub,insert:''})
 if(talking57(w)){
  const row=s.row
  const page=ui(row.speaker,row.actor===85?row.text:'“'+row.text+'”',
   row.choices.map(([,text],i,list)=>g(list.length===1?'e':String(i+1),text,i===0)).join(''),
   locations57[row.place]+'   /   '+chapter)
  page.head=g('z',weather56[climate57(w.weather)])+g('esc','Step away')
  return page
 }
 const title=locations57[near]||stopsInn56[near]||label
 if(q.walk){
  const target=q.walk.id.startsWith('windowLift')?'Window cradle':locations57[q.walk.id]||stopsInn56[q.walk.id]||({gate:'Penny gate',helm:'Wren'})[q.walk.id]||'Bridge Street'
  return ui(title,'Walking to '+target+'.','','WASD to take over')
 }
 const text=s?echo58(s,near)||guide57(s,f,w.p):'The Crown is open. Finish the night shift at the Merrow to follow the lead at the box office.'
 if(near===outsideName59(f)){
  const levels=s?.targets.map(id=>choiceFloor59(w.p,id,'cradle'))||[]
  const buttons=cradleFloors59.map((key,j)=>f===j?g('e',j?'Step out':'Walk to shed'):g(String(7+j),key,levels.includes(j))).join('')
  return ui('Window cradle',text,buttons+(s?leads57(s,g,near):''),'Yard   /   Choose a level')
 }
 if(s&&near===lift(w)){
  const levels=s.targets.map(id=>choiceFloor59(w.p,id,'lift'))
  const buttons=floors56.map((key,j)=>f===j?g('e','Walk to '+names56[key]):g(String(7+j),names56[key],levels.includes(j))).join('')
  return ui('Merrow lift',text,buttons+(f?'':g('x','Crown Theatre'))+leads57(s,g,near),'Choose a floor or walk out')
 }
 const here=s?.targets.includes(near)
 let buttons=here?g('e',s.row.walk?'Investigate':'Resume',true):''
 buttons+=leads57(s,g,near)
 if(theatre&&!s?.targets.length){
  if(near!=='stage')buttons+=g('g','Stage')
  if(near!=='booth')buttons+=g('j','Projection booth')
 }
 if(near!=='boxoffice'&&!s?.targets.includes('boxoffice'))buttons+=g('x','Crown Theatre')
 if(theatre){
  buttons+=g('5','Merrow Hotel')
  for(const [k,room] of [['o','florist'],['c','cold'],['t','cloak']])
   if(near!==room&&!s?.targets.includes(room))buttons+=g(k,locations57[room])
 }
 if(yard||theatre||hotel){
  for(const [k,id] of Object.entries(sideStreets)){
   if(near!==id&&!s?.targets.includes(id)&&(yard||id==='alley'))buttons+=g(k,locations57[id])
  }
 }
 if(yard)buttons+=g('u','Window cradle')
 else if(!theatre||s?.targets.some(k=>leadFloor57[k]!==f))buttons+=g('u','Walk to lift')
 if(!f)buttons+=g('1','Penny gate')+g('h','Wren')
 return ui(title,text,buttons,here?chapter+'   /   '+locations57[near]:'Bridge Street   /   Orchard Rise')
}
