import {panel61,notes61,stamp61} from './cross61.mjs'
import {notes60,panel60,near60} from './manifest60.mjs'
import {notesCrown57,panelCrown57,storyState58,leads57} from './crownCase57.mjs'
import {echo59 as echo58} from './outside59.mjs'
import {returnLine56} from './night56.mjs'
import {nightState56} from './inn56.mjs'
import {notesInn56,panelInn56} from './inn56.mjs'
import {panel53,stamp53,notes53} from './view53.mjs'
import {stops53} from './case53.mjs'
import {caseContext54,ready54,in54,cue54,targets54} from './case54.mjs'
import {first54,baths54,replies54} from './time54.mjs'
import {inspect55} from './inside55.mjs'
import {relayRead54} from './relay54.js'
export {dial53 as dial54} from './view53.mjs'

const stops={...stops53,...baths54}
const title=d=>d?.done&&!d.swim?'One Shoe':'The Far Wall'
function next(d){
 if(d.at)return 'Pick up where you left off at '+stops[d.place]+'.'
 if(d.swim)return 'The return ticket is in your pocket. H takes you to Wren.'
 if(d.done)return d.help?d.help==='sit'?'Meet June at the steps to lane four.':'Talk to Rosa at the café about a chair.':'June left a message about a swimming cap. Find her in the nursery.'
 if(d.outcome)return d.aftermath?'A bell at the turnstile. Check the penny tray.':'See what changed at the steps to lane four.'
 if(!d.gate)return 'Take Bridge Street past Stock & Scion. Check the turnstile at Lark Baths.'
 if(d.visit&&!d.book)return 'Look under the penny tray at the gate.'
 if(d.called)return 'Go back to Rosa at the café.'
 if(!d.met)return 'Rosa is behind the café counter. The clock room is around the corner.'
 if(!d.matched)return 'Walk around the café to the clock room. Compare both tickets.'
 return 'Try the switch at the shallow end of lane four.'
}
export function notes54(w){
 const old=notes53(w)
 if(!ready54(w))return old
 const d=w.pool54||first54()
 const n=[[title(d),w.b.dock==='orchard'?next(d):'Plot 5 for Orchard Rise. At the helm, G starts the crossing.'],
  ['Lark Baths','1  Penny gate.  2  Pool café.  3  Clock room.  4  Lane four.  7  Nursery.  8  Dry Room.  9  Stock & Scion.  0  Motor house.  H  Helm.']]
 if(d.done){
  const trip=w.ride55&&inspect55(w.ride55)
  const hint=trip?.ending?'Return to the coach to read your journal.':trip?'Your seat is still yours.':'Your ticket is good for the night coach.'
  const where=d.at?'Finish the conversation first.':'On foot at Orchard Rise, press 6 for the penny gate, then E.'
  n.unshift(['Coach 04 · The Inside Seat',hint+' '+where])
  if(trip?.journal.length)n.splice(1,0,[trip.result?.lead||'On board',trip.journal.at(-1)])
 }
 if(d.gate)n.push(['The carbon','South Port stamped the ticket on Thursday at 23:52. Lowmere was already on Friday at 00:52.'])
 if(d.book)n.push(['Thursday beginners','A. F. signed every week. Two little feet on the bottom step.'])
 if(d.met)n.push(['Rosa Flint','A short tap, a short tap and a long press. Arthur used to call her to the deep end.'])
 if(d.matched)n.push(['The pin','The tickets name the same instant. The other bath was an answer station.'])
 if(d.channel)n.push(['Leon Flint',d.channel==='shut'?'I closed the speaker so we could talk privately.':'I told him his mother could hear us.'])
 if(d.promise)n.push(['A promise',d.promise==='own'?'I stayed so he could tell her himself.':'I offered to carry his words to her.'])
 if(d.outcome)n.push(['Lane four',({file:'The city has both tickets. The steps are chained until inspection.',quiet:'Eddie separated the tickets. The Thursday class has its lane.',relay:'Leon and Rosa signed up for a month of Thursdays.'})[d.outcome]])
 if(d.done)n.push(['The fare','A return to South Port. Someone used the outward half on the night of the flood.'])
 if(d.help)n.push(['June Price',d.help==='sit'?'She let me come to the water with her.':'She asked for one chair and a private lesson.'])
 if(d.done&&w.ride55&&inspect55(w.ride55)?.ending)n.unshift(...notesInn56(w))
 if(storyState58(w))n.unshift(...notesCrown57(w))
 else n.push(...notesCrown57(w))
 return [...notes61(w),...notes60(w),...n,...old.filter(([k])=>k!=='Dry Weight')]
}
export const stamp54=(w,q)=>[stamp61(w),stamp53(w,q),w.pool54?.trail.length,w.pool54?.offset,w.pool54?.missed,w.pool54?.taps,q.walk?.id,!!w.ride55,w.p.level56,w.car56?.time.toFixed(1),w.night56?.log.length,w.show57?.acts.length,w.delivery58?.log.length,w.outside59?.log.length,w.inShow57,w.return60?.log.length,w.return60?.dial,w.return60?.miss,w.inReturn60,w.outside59&&near60(w),w.return60&&w.seated?Math.round(w.b.speed*1.9438):'',w.p.x>=1537,w.p.area==='orchard'&&w.p.x>1517.04].join('/')
export function panel54(w,q,g,solo=false,spoken=false){
 const board=panel61(w,q,g,solo)
 if(board)return board
 const transfer=panel60(w,q,g,solo)
 if(transfer)return transfer
 const crown=panelCrown57(w,q,g,solo)
 if(crown)return crown
 const merrow=panelInn56(w,q,g,solo)
 if(merrow)return merrow
 const old=()=>panel53(w,q,g,solo,spoken)
 if(!ready54(w)){
  const ui=old()
  if(w.b.dock==='orchard'&&!w.talk&&!w.seated&&!q.walk)ui.actions+=g('x','Crown Theatre')
  return ui
 }
 const d=w.pool54||first54()
 if(w.b.dock!=='orchard'||w.seated){
  const ui=old()
  if(!w.talk&&w.seated){
   ui.tag=title(d)+' &nbsp; / &nbsp; Wren'
   if(w.to==='orchard')ui.line=next(d)
   else if(w.b.dock==='west'&&!d.swim){ui.line='The baths are across the basin on Bridge Street.';ui.actions+=g('5','Orchard Rise')}
  }
  return ui
 }
 const tag=title(d)+' &nbsp; / &nbsp; '+(d.place==='graft'?'Orchard Rise':'Lark Baths')
 if(in54(w)){
  const l=cue54(w)
  const head=g('r','Replay')+g('m',q.mute?'Unmute':'Mute')+(solo?g('y',spoken?'Voice on':'Voice off'):'')+g('l','Save & exit')+g('esc','Step away')
  let actions=replies54(d,w).map(([,t],i,list)=>g(list.length===1?'e':String(i+1),t,i===0)).join('')
  let sub=stops[d.place]+'   /   '+(l.actor===77?'Lowmere line':title(d))
  let line='“'+l.text+'”'
  if(d.at==='align'){
   sub='South Port  THU 23:52   /   Lowmere  '+relayRead54(d.offset)+'   /   '+(d.offset>0?'+':'')+d.offset+' min'
   if(d.errors)sub+='   ·   One hour back'
   actions=g('←','−15 min')+g('→','+15 min')+g('e','Try the pin',true)+(d.errors?g('a','Align for me'):'')
  }else if(d.at==='knock'){
   sub='Lane four   /   '+['Ready','One tap','Two taps'][d.taps.length]
   if(d.missed)sub+='   ·   Tap, tap, hold'
   actions=g('1','Tap')+g('2','Hold')
  }
  return {tag,heading:l.speaker,head,insert:'',line,actions,sub}
 }
 const {near,goal,active,aboard,coach55}=caseContext54(w)
 const gate=coach55&&near==='gate'
 const ui=old(),here=active.includes(near),use=near==='helm'||here
 ui.heading=aboard?'Wren':stops[near]||(w.p.x>1488?'Lark Baths':'Bridge Street')
 ui.tag=title(d)+' &nbsp; / &nbsp; '+(w.p.x>1488?'Lark Baths':'Orchard Rise')
 ui.line=next(d)
 ui.sub=q.walk?'Walking to '+stops[q.walk.id]+' · WASD to take over':use?'E · '+stops[near]:'Bridge Street   /   Orchard Rise   /   Lark Baths'
 let actions=use?g('e',here?d.at?'Resume':'Investigate':'Take the wheel',true):''
 if(gate){
  const trip=w.ride55&&inspect55(w.ride55)
  const label=!trip?'Board Coach 04':trip.ending?'Revisit Coach 04':'Resume Coach 04'
  ui.sub='The Inside Seat   /   Penny gate   /   E or 6'
  ui.line=trip?.ending?trip.journal.at(-1):trip?'Your seat is still yours.':'A night coach pulls up outside the baths. The driver nods at your ticket.'
  actions=g('e',label,true)
 }else if(coach55)actions+=g('6','Coach 04',!use)
 const show=aboard?null:storyState58(w)
 if(!aboard)actions+=g('5','Merrow Hotel')
 if(!show?.targets.includes('boxoffice'))actions+=g('x','Crown Theatre')
 if(show?.targets.length){
  actions+=leads57(show,g,near)
  if(goal==='graft'&&near!==goal)actions+=g('7',stops[goal])
 }
 else if(goal!==near)actions+=g('g',stops[goal],!use&&!coach55)
 for(const [k,id] of Object.entries(targets54)){
  if(+k>=1&&+k<=4&&!(coach55&&id==='gate')&&(id!==goal||show?.targets.length)&&id!==near)actions+=g(k,stops[id])
 }
 if(near!=='helm'&&(goal!=='helm'||show?.targets.length))actions+=g('h','Helm')
 if(!q.walk&&!here&&w.night56){
  const message=echo58(show||storyState58(w),near)||returnLine56(nightState56(w),near)
  if(message)ui.line=message
 }
 if(q.walk?.id==='boxoffice')ui.sub='Walking to Crown box office · WASD to take over'
 ui.actions=q.walk?'':actions
 return ui
}
