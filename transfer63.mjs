// Replay the published Wren chapters through The Last Three Windows using
// the same rules as Wren. Never copy a campaign into this passenger ticket.
import {status61} from './windows61.mjs'

const logs=['ride55','night56','show57','delivery58','outside59','return60','windows61']
export function readPassenger63(data){
 try{
  if(!data||typeof data!=='object'||Array.isArray(data))return null
  const west=Object.keys(data).filter(id=>/^west\d+$/.test(id))
  if(west.length&&(west.length!==1||west[0]!=='west61'||data.sky28))return null
  const w=west.length?data.west61:data.sky28?.cross41?.fare48?.wren51
  if(!w||w.fare62!==undefined||logs.some(id=>!Object.hasOwn(w,id)))return null
  const s=status61(Object.fromEntries(logs.map(id=>[id,w[id]])))
  if(!s?.done||!s.result)return null
  const {decision,answer,carry,way,terms,record}=s.result
  return cleanSeat63({decision,answer,carry,way,terms,record})
 }catch{return null}
}
export function cleanSeat63(p){
 if(!p||typeof p!=='object')return null
 const {decision,answer,carry,way,terms,record}=p
 if(!['speak','land','board','next','call'].includes(decision)||
  !['inside','outside','hinge'].includes(answer)||
  !['beth','leave'].includes(way)||!['refused','hearing','pay','split'].includes(terms)||
  !['sign','one','audit'].includes(record))return null
 const dad=decision==='speak'||decision==='land'
 if(!(dad?['truth','feet']:['bag','stew']).includes(carry))return null
 return {decision,answer,carry,way,terms,record}
}
export function waiting63(raw){
 const past=cleanSeat63(raw)
 if(!past)return null
 const {decision,answer,way}=past
 return {visitor:['speak','land'].includes(decision)?'graham':'vivian',paid:decision==='speak',
  answer,beth:way==='beth',mark:'stamp',route:'steps',repair:false,room:false,pending:true,past}
}
export function* transfer63(s){
 const h=s.origin,{carry,decision,terms,record}=h.past
 const row=(actor,text,choices=[['next','Continue']],view='street')=>({actor,text,choices,until:0,view})
 const jo='Jo Hart',lena='Lena Moss',viv=h.visitor==='vivian'
 const passenger=viv?'Vivian':'Graham'
 const meeting={bag:'Give Vivian the bag with the shoes',stew:'Hand back the tub of stew',truth:'Ask Graham about the driving lesson',feet:'Keep your promise to ride at the back'}
 yield row('Last Lock · Short transfer','Later, at Last Lock. The Four is waiting with its doors open. '+(viv?'Vivian is already in the last row.':'Graham has chosen the seat nearest the driver.'),[
  ['meet',meeting[carry],carry==='feet'||viv?'rear':'graham']
 ])
 if(carry==='bag')yield row('Vivian','That plaster on the heel was my idea. By lunch she’ll be driving in her socks.')
 if(carry==='stew')yield row('Vivian','Your sleeve. Here, let me get that out before the smell gets into the lining.')
 if(carry==='truth')yield row('Graham','I let her clip a cone. She went round the block, paid for it and came back with two. I keep the spare under my desk.')
 if(carry==='feet')yield row('Graham','She asked you to sit there. Good. I’ll tell her you kept your feet on the floor.')
 if(h.paid)yield row(jo,'Leave the triangle tucked in the seat. My wife paid her fare in advance. Well. I paid it for her.')
 if(decision==='call')yield row('Vivian','He got through to Ada, you know. I could hear the two of them deciding who should hang up first.')
 if(record==='audit'&&viv)yield row('Vivian','You can count six windows on this side. One for every night the Crown still owes me.')
 const mark=yield row(jo,'A woman from the maternity wing has a launch transfer. One stamp. Find out if she’s got another one.',[
  ['stamp','Look under the punch','front'],['pocket','Ask Lena about the second fare','lena']
 ])
 if(mark==='stamp'){
  yield row('','In the polished steel, a second ticket. Eli lifts the punch. The letters on the second ticket run backwards.',undefined,'punch')
  yield row(jo,'I counted it twice too. No second fare.')
 }else{
  yield row(lena,'I’ve turned out both pockets. All I’ve got for him is half a packet of mints.')
  yield row('','She puts her transfer on the glass. Her hand stays there until the conductor of the launch looks up.')
 }
 yield row(lena,'My son’s still on the launch. At Hatch Steps he could get off. If I wait I’ll miss my train.')
 const route=yield row(jo,'I can make the local at Northlight or I can pick him up at the Steps. If I go round, the one we left on Nightjar waits forty minutes.',[
  ['steps','Ask Jo to call at Hatch Steps','front'],['train','Keep the connection to the local','front']
 ])
 let room=false
 if(route==='steps'){
  room=(yield row(jo,(viv?'Mr Mercer':'Vivian')+' will be out on the platform. The dispatcher owes me one favour. I was saving it for Christmas.',[
   ['warm','Ask for the staff room'],['keep','Let Jo keep her favour']
  ]))==='warm'
  yield row(jo,room?'I can wait till next year. Ring and tell them to put the heat on.':'Then ring and tell them the truth about the wait. Don’t say ten minutes.')
 }else yield row(lena,'I left him all the mints. In case he thinks I didn’t try.')
 const repair=(yield row('Ada · phone','The Crown’s taking the door off now. I can lift it or I can catch the hinge. I haven’t got the hands for both.',[
  ['door','Go to the Crown and miss this bus','front'],['ride','Stay on board and keep the line open','partition']
 ]))==='door'
 if(terms==='refused')yield row('Iris · radio','I’ve got my own hours again. I can give you the line till the bridge comes down.')
 s.origin={...h,mark,route,room,repair,pending:false}
 s.book.push(passenger+' came over on Wren. '+(repair?'Eli went to the Crown. Jo took the wheel.':'Eli stayed on the Four.'))
}
