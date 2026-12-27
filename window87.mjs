// The Sixth Window. Fare, route request and testimony are separate acts.
// A home is kept on the census only while its address has a working stop.
import {outcomes86,promises86} from './relief86.mjs'
export const title87='The Sixth Window'
export const sites87=['fare87','punch87','cord87','bread87','home87','box87']
export const stops87=Object.fromEntries(['East Quay · Dispatch desk','Night bus · Fare punch','Night bus · Stop request','Lantern Hill · Sunroom Bakery','Lantern Hill · Driver’s flat','Lantern Hill · Public telephone'].map((label,i)=>[sites87[i],[label,231,10.34,0]]))
export const windows87=['BRIDGE','BAKEHOUSE','HOME']
export const outcomes87=['sealed','run','move','table']
export const promises87=['carry','stay']
const receipts=['ONE WINDOW LIT','FIRST SERVICE','VACANT POSSESSION','SUNDAY TABLE']
const history={
 bed:'Leon left a note on the pillow. “Six hours, all in a row. Saved the clean side for Mara.” The depot sends an empty bus to collect him anyway.',
 relief:'The boy from Ward Six drew you a route in the margin of your time sheet. His bus goes straight through a kitchen.',
 claim:'Mara has brought the white notice from the hospital. She has folded it into a little tent over her name on the board.',
 share:'The receiver at dispatch is warm. You can hear the two of them inventing stops for the children. Mara hangs up first.'
}
const channels=[
 'BRIDGE   /   The bridge weighs the bus. The dial reads one adult on the way out, six on the way back.',
 'BAKEHOUSE   /   A loaf of bread appears on the fare roll. Under it, in pencil, the time it must come out of the oven.',
 'HOME   /   A bell rings inside the driver’s flat. The man on the intercom asks how tall you are now.'
]
export function cue87(i){return channels[i]||''}
const traces=[
 'A chalk mark at the height of a child’s head. Someone kept the measurements after the marks reached the ceiling.',
 'The buns are already in a box. One has six silver dots in the icing, the other has a thumbprint.',
 'The same yellow paint has flaked off the window latch and the school lunchbox.'
]
const line=(i,actor,text,choices,dial=false)=>({place:sites87[i],actor,text,choices,dial})
const one=(...args)=>[line(...args)]
function houses(p){
 const baker=line(3,'Edie Lark · Sunroom Bakery',(p.knock===undefined?traces[p.slot]:p.knock?'Edie sees the lunchbox. “He kept the handle fixed. I’ll give him that.”':'Edie wipes the icing off her thumb. “He still makes you go round the back?”')+
  ' She cuts a bun into six and eats the smallest piece. “That bit was mine. We used to set a place for anyone who rang twice.”',
  [['box','Ask her to pack the other bun for Leon'],['eat','Sit down. Ask who had the largest piece']])
 const flat=line(4,'Lantern Hill · 6 North Row',(p.parcel===undefined?traces[p.slot]:p.parcel?'The bun fits the round dent in the lunchbox exactly.':'There are six little notches in the lid. The shortest one has an E beside it.')+
  ' The front door is open. On the inside is a second doorbell, just low enough for a child.',
  [['knock','Ring the little bell. Wait for an answer'],['hinge','Lift the lunchbox lid. Leave the bell alone']])
 return p.knock!==undefined?[baker]:p.parcel!==undefined?[flat]:p.slot===1?[baker,flat]:[flat,baker]
}
function* play(p){
 const called=p.last==='ring'
 const start=called?'Mara has called your number eleven times. “Turn the ticket over. I need to know if he’s put tomorrow on yours too.”':
  'You promised to knock. Mara points to a brass plate on the empty driver’s cab. “Try there first. He sleeps with the other end under his pillow.”'
 p.show=(yield one(0,called?'Mara Finch · Early desk':'Mara Finch · Driver’s entrance',history[p.prior]+' '+start,
  [['show','Show Mara both sides of your fare'],['pocket','Give her the serial number. Keep the date covered']]))==='show'
 const proof=p.show?'She fits it against her wedding photograph. The two tears line up. “We used the back for emergency fares. We ran out of paper the winter the bridge went.”':
  'A brass tooth slots into the missing corner of the ticket. Six names come out on a tape. Mara’s is the only one with a return time.'
 p.full=(yield one(1,'Night bus · First fare',proof+' The punch has two jaws. One says PASSENGER. The other says ADDRESS.',
  [['rider','Punch a passenger fare in Eli’s name'],['address','Send the ticket through as an address']]))==='rider'
 const fact=p.full?'The counter goes from five to six. Somebody has already paid for the other five.':'The destination blind turns to 6 NORTH ROW. The bus thinks your ticket is a door key.'
 const key=yield one(2,'Stop request',fact+' The school bus has no timetable. Pull one cord to choose what the bus records about this run.',
  [['bridge','Weigh the bus on the bridge'],['oven','Ring ahead to Sunroom Bakery'],['home','Try the bell in the driver’s flat']],true)
 p.slot=['bridge','oven','home'].indexOf(key)
 for(let j=0;j<2;j++){
  const k=yield houses(p)
  if(!j)p.bakeryFirst=k==='box'||k==='eat'
  if(k==='box'||k==='eat')p.parcel=k==='box'
  else p.knock=k==='knock'
 }
 const memory=p.knock?(called?'It takes a long time. The small bell rings back. “I’m here,” Leon says.':'You keep your promise. The small bell rings back twice. “I’ve been waiting up for you,” Leon says.'):
  'There’s a transfer in the lunchbox. The six names are in the same hand at six different ages.'
 const call=p.parcel?'“Tell Edie I’m sorry about her bun. She saved the good one for someone who was always late.”':
  '“Edie got the smallest bit because she was the oldest. She would have given the lot away if I’d let her.”'
 p.ask=(yield one(5,'Leon Finch · Public line',memory+' '+call+' He asks if you’ve seen the light in the sixth window.',
  [['name','Ask Leon which name he gave you'],['light','Ask him why the light has to stay on']]))==='name'
 const truth=p.ask?'“Eli. You picked it yourself out of the lost property book. You only stayed a week. Afterwards you sent a card every year. Where did you get my address?”':
  '“The city took the other five houses down to build the viaduct. Our dining room was the stop. The children could give it as their address till someone came to collect them.”'
 const order=p.bakeryFirst?'Edie is on the extension. “I was thirty before I knew I was allowed to leave.”':
  'A spoon taps the other end. “I still put her things on the landing on Fridays,” Leon says. “She’s forty next month.”'
 const cost=p.last==='ring'?'Mara has agreed to drive one more run.':'Mara has given up her licence. The hill needs a driver.'
 const open=p.parcel&&p.knock&&(p.slot===1||!p.full&&p.slot===2)&&(p.show||p.prior==='share')&&(called||p.prior==='relief'||!p.ask)
 const options=[
  ['sealed','Keep the flat on the night list. Leave Leon responsible for six fares'],
  ['run','Reopen the stop as a public route. The names go into the city book'],
  ['move','Release the address. Let Edie collect the resettlement money']
 ]
 if(open)options.push(['table','Move the stop to Edie’s table. Offer a seat without recording a name'])
 p.decision=yield one(5,'The sixth window',truth+' '+order+' '+cost,options)
 const answer={
  sealed:'The amber window comes on. Leon lays out six bus tokens and turns them over with his thumb. On the other side of each is a price.',
  run:'Edie puts a wet towel under the door. “The first bus is full. They’re asking which child I was.” She hands you the chalk.',
  move:'A white strip seals the door. Leon has left a height chart on the frame. Edie has brought a screwdriver. She wants the wood.',
  table:'Edie puts her kitchen table at the stop. Two men sit at opposite ends. Neither asks the other what he was called when he lived here.'
 }[p.decision]
 const at=p.decision==='sealed'||p.decision==='move'?4:3
 p.take=(yield one(at,p.decision==='sealed'?'Leon Finch · At the window':'Edie Lark',answer+' There’s a postcard tucked under the sill. The back is blank. Your signature is on the front.',
  [['take','Take it to Mara. Let her recognise the hand'],['leave','Leave it under the sill. Copy only the postmark']]))==='take'
 const final=p.take?'Mara turns the card over and over. “I taught that hand in the cab. We used to write on the glass when it steamed up.”':
  'Mara reads out the district on your scrap of paper. A maintenance man stops sweeping. “There hasn’t been a post office there since the water came in.”'
 const tie=p.ask?'You try to remember a week with six places set. You can remember one small hand pushing a plate towards you.':'The first name in Leon’s book is in pencil. You can see the edge of an E under the rubber marks.'
 p.promise=yield one(0,'East Quay · Change of driver',final+' '+tie+' A diver at the depot gate is carrying a dry sack of undelivered mail.',
  [['carry','Sign for the sack. Take the first letter to its door'],['stay','Ask the diver to wait. Bring Mara to the gate']])
}
export function window87(before,log=[]){
 if(!Array.isArray(log)||log.length>9)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes86.includes(before.decision)||!promises86.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const k of log){
  if(r.done||!r.value.some(row=>row.choices.some(([id])=>id===k)))return null
  r=walk.next(k)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'fare87'
 p.label=p.done?receipts[outcomes87.indexOf(p.decision)]:p.rows.length===2?'Lantern Hill · Two doors':stops87[p.place][0]
 return p
}
export function trace87(p,site){
 if(!p?.open||!sites87.includes(site))return ''
 const i=sites87.indexOf(site)
 if(!p.decision)return [
  p.show?'Mara keeps the photograph face down.':'A red telephone has been left off the hook.',
  p.full===undefined?'Two jaws. One small brass tooth.':p.full?'Six people on the counter. You can only see one.':'A number six comes through on the tape.',
  p.slot<0?'The middle cord has a trace of flour on it.':channels[p.slot],
  p.parcel?'The price of the bun has been crossed out.':'A trail of silver crumbs on the paper.',
  p.knock?'A light in the little bell is still burning.':'A child’s lunchbox in a house without a child.',
  'The phone book opens at the page for emergency fares.'
 ][i]
 const state={
  sealed:['Six more tokens on Leon’s account.','A whole row of unpaid tickets.','A warm square of light on the window.','The last bun is going hard.','One amber window. Five paper blinds.','A payphone with six coins in the return.'],
  run:['A new rota hangs behind the clock.','The passenger jaw has worn through its ribbon.','Lantern Hill is on the blind again.','The morning queue reaches the corner.','Someone has circled a name in the book.','The telephone gives the time of the next bus.'],
  move:['A removal slip in place of the route card.','A single ticket out.','The HOME cord has been cut.','A plank of wood leans against the counter.','A white notice. Four empty screw holes.','The district has been removed from the directory.'],
  table:['The route sheet has a space for the number of places. No names.','The punch accepts a bread token.','A green light for the kitchen.','Two cups sit side by side. A third is drying.','The window is open to the sound of chairs scraping.','The kitchen answers on the first ring.']
 }
 return state[p.decision][i]+(i===0&&p.promise?(p.promise==='carry'?' You signed for the dry sack.':' The diver is waiting for Mara.'):'')
}
