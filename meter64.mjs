import {restore63,ticket63} from './coach63.mjs'
export const fleet64=['Vale 08 · Meridian','Vale 08 · Patrol','Vale 08 · Cinder','Kestrel · Medic','Bollard · Cold line','Sparrow · Share cab']
export const sites64={
 desk:['Pilot Marine',-27,11.52],garage:['Rook Motors',-27,-11.54],clinic:['Vale Clinic',-5,-11.54],
 diner:['Bellweather Diner',-17,-11.54],post:['North Post',17,11.54],wash:['Pearl Laundry',27,-11.54],
 reader:['East weigh lane',67,5.7],bell:['The Needle',5,11.54], counter:['Salt Market',17,-11.54]
}
const next=[['go','Continue']]
function beat(site,actor,text,choices=next){return {site,actor,text,choices}}
function* story(s){
 const r=s.ride||{},name=r.repair?'Jo':'Eli',onDeck=r.publicCall,old=r.lastLight
 const note=v=>s.notes.push(v)
 const q=(a,t,c)=>beat(s.place,a,t,c)
 s.place='desk'
 yield q('Tess Arlen · Pilot Marine',r.route?(r.route==='steps'?'You were on the Four that stopped for the boy. Good. You know what waiting costs.':'You made the local. My sister missed it by two hours. She was on the clock the whole time.'):'You see the cab receipt under that wiper? My sister’s being charged for a trip in every car on this block. She hasn’t been outside in six weeks.')
 yield q('Tess','They take it out of her last pay tomorrow. Seventeen trips. Can you prove she never got in?')
 const promise=yield q('','She holds out a claim form. In the space under RELATIONSHIP she has written older. Twice.',[
  ['name','Sign as a witness for Tess'],['check','Ask to speak to her sister first']
 ])
 s.signed=promise==='name'
 note(s.signed?'Tess has my name on the claim.':'Tess kept the claim unsigned.')
 yield q('Tess',s.signed?'Thanks. She’ll be furious with me. Write the date in your own hand, will you?':'Nora. Extension eight. If she says she’s in a meeting, it means she’s got her mouth full.')
 const start=yield q('','A receipt curls up as it dries. The meter started at Rook Motors. The passenger account belongs to Vale Clinic.',[
  ['garage','Read the meter with the mechanic'],['clinic','Call Nora at the clinic desk']
 ])
 function* garage(){
  s.place='garage'
  yield q('Leon Gray · Rook Motors','I know this one. She put a square of bicycle tube under the switch. Listen.')
  yield q('','A click. Five seconds. A click. The meter prints a fare. On the other side of the glass neither roller has moved.')
  const test=yield q('Leon','Do you need the strip or the switch? Break the seal for the rubber and I have to turn the meter in.',[
   ['rubber','Break the seal and bag the rubber'],['strip','Leave the seal. Keep the test slip']
  ])
  s.sealed=test==='strip'
  note(s.sealed?'A second fare printed with both wheels still. The meter remains in service.':'The switch shim is in my pocket. Leon grounded the meter.')
  if(!s.sealed)yield q('Leon','That was the last one on this side. I’ll have to go round and knock.')
  if(r.hasTracing)yield q(name,'The G on the slip has the same notch as the old stop. I’ve got it in pencil. I can show you the letter. That’s all.')
  if(r.hasTracing)yield q('Leon','Garden Gate. The clinic bought all their old machines by weight.')
 }
 function* clinic(){
  s.place='clinic'
  yield q('Vale Clinic · Extension 8','Through the service hatch a woman puts down half a sandwich. Somebody behind her makes a noise like a bus taking a corner.')
  yield q('Nora Arlen',s.sealed===false?'Is that Leon knocking already? Oh, God. Tell him to give them five more minutes.':s.sealed?'You saw the ticket come out. I wrote the times on the back of the first one. Are they still there?':'Did she say how old she was? She used to add two years to get us into pictures.')
  const first=yield q('Nora','I can get you the printout if you like. It tells you every door I opened.',[
   ['print','Take the list of doors'],['ask','Ask about the noise behind her']
  ])
  s.list=first==='print'
  if(s.list){
   yield q('','Each entry begins with a car number. A column headed MINUTES ASLEEP is filled out in a dozen different hands.')
   yield q('Nora','Keep your thumb over the last column. They wrote their names so I’d know who to wake.')
  }else{
   yield q('Nora','That’s my little brother. He remembers the sound all the buses made before the flood. He’s forty next month.')
   yield q('Nora','I can give him quiet or I can let him hear us at work. He likes the second one. Tess likes the first.')
  }
  note(s.list?'Nora lent me the door list with the names on it.':'No copies of the clinic register left the desk.')
 }
 if(start==='garage'){yield* garage();yield* clinic()}else{yield* clinic();yield* garage()}
 s.place='diner'
 yield q('Bellweather · Booth 3','A man in a clean shirt is paying for two coffees. One goes down the sink. He keeps the cup.')
 yield q('Perry Blake','A cup in the holder buys you ten minutes in a loading bay. You can get twenty if you’re old enough to spill it getting back in.')
 yield q('Perry','Night carers. You finish at three. The ride home’s at five. Nora gave us a warm, empty car each. The locks need a paying passenger.')
 const witness=yield q('Perry','She put it all on her account. Said they wipe the balance when you leave. Well, they haven’t.',[
  ['offer','Ask Perry to go on record'],['protect','Leave his name out of it']
 ])
 s.perry=witness==='offer'
 if(s.perry)yield q('Perry',onDeck?'I heard you over the whole launch. I won’t go on a loudspeaker. You can take this cup to the post office. My name’s on the bottom.':'Put down my whole name. There’s another Blake on nights and he’s got a new baby.')
 if(!s.perry)yield q('Perry','I could’ve said yes, you know.')
 s.witness=s.perry&&!onDeck
 note(s.witness?'Perry agreed to testify.':s.perry?'Perry sent a signed cup in place of a public statement.':'I left Perry out of the report.')
 if(old==='lamp'||old==='shade')yield q(r.visitor==='vivian'?'Vivian · call':'Graham · call',old==='lamp'?'I saw you at that window. You leave a light on, you let the whole street see who’s resting.':'You know what I liked about that minute on the Four? Nobody could tell us what it was for.')
 s.place='reader'
 const type=yield q('East scale · Stay in the car','A white bar moves down the windscreen. The meter thinks somebody else is in the passenger seat.',fleet64.map((v,i)=>['scan'+i,'Run the scale · '+v]))
 s.vehicle=Number(type.slice(4))
 yield q('East scale',s.vehicle===3?'MEDICAL CREW. Passenger charge suspended for rest. A box opens beneath the clock.':s.vehicle===5?'SHARED SHIFT. Two empty berths. The fare is charged per driver, even while parked.':'PUBLIC LEDGER. Occupancy is counted from the latch. The seat itself has no sensor.')
 const act=yield q('Leon · radio','Feed the meter a fare from another line and you’ll find out whose clock is running.',[
  ['empty','Clock a second empty seat'],
  ...(r.emptyPaidSeat?[['triangle','Use the prepaid triangle from the Four']]:[]),
  ...(s.vehicle===3?[['crew','Print the medical rest exemption']]:[]),
  ...(r.hasTracing?[['trace','Compare the Garden Gate punch']]:[])
 ])
 s.test=act
 const evidence={empty:'A certified empty car was billed as a passenger.',triangle:'A prepaid seat was billed twice. Jo has a refund due.',crew:'The medical shift form allows crew to sleep in parked vehicles.',trace:'The discarded Garden Gate stamp still opens the clinic meter.'}
 note(evidence[act])
 yield q('East scale',evidence[act]+' A carbon copy slides out of the dash.')
 s.place='post'
 yield q('Tess · North Post','Nora gave our brother the good chair. He hasn’t let her sit in it once. How many chairs did you say she found out there?')
 yield q(name,'Seventeen.')
 yield q('Tess','I thought she was going home between shifts too.')
 const answers=[['fraud','Contest all rides. Suspend the meters'],['pay','Pool the debt and keep the night keys']]
 if((s.witness||s.list)&&s.sealed&&s.test!=='empty')answers.push(['roster','File for rest time. Put a worker on record'])
 const answer=yield q('Post clerk','I can stop the deduction today. If I mark the system faulty, every car on her sheet locks until inspection. A rest claim needs proof and a name.',answers)
 s.outcome=answer
 let named=null
 if(answer==='roster'){
  const names=[]
  if(s.witness)names.push(['perry','Use Perry’s statement'])
  if(s.list)names.push(['nora','Put Nora on the claim as shift lead'])
  named=yield q('Post clerk','Who comes to the hearing?',names)
  yield q('Tess',named==='perry'?'Give me the time. I’ll cover the first half of his shift.':'The day after her last shift and she still has to put on the uniform.')
 }else if(answer==='fraud'){
  yield q('','The plate reader goes black. Across the street a dozen doors open, one by one.')
  yield q('Tess',s.signed?'Your name’s beside mine. They’ll call us both tomorrow.':'They want me at nine. I’ve never had to sit the other side of that table.')
 }else{
  yield q('Tess',s.sealed?'We’ve got enough for sixteen. I’ll do the other one.':'We can settle the bill. Leon still has to put that switch back before anyone gets a key.')
  yield q('Perry · message',s.perry?'There’s money in the second cup. Don’t tip this one out.':'You can leave my name off. You can take the money.')
 }
 note(answer==='roster'?'Rest claim filed. '+(named==='perry'?'Perry':'Nora')+' has to appear.':answer==='fraud'?'Deduction frozen. All seventeen locks are out of service.':'The street covered Nora’s bill. The meter still charges by the minute.')
 s.place='wash'
 yield q('Pearl Laundry','The dryers have gone quiet. Nora is sitting on the step in her coat.')
 yield q('Nora',answer==='fraud'?'They’re in here now. We’ll have to ask the owner to turn the music down.':answer==='roster'?'We’ve got till the hearing. Someone’s just asked me for a pillow.':'Tess paid one, didn’t she? She’ll make me work it off in birthdays.')
 const last=yield q('Nora','Is there time before you have to take the car back?',[
  ['sit','Sit on the kerb with her'],['keys','Give her the keys and wait outside']
 ])
 yield q('',last==='sit'?'Nora tucks a corner of her coat under your knee. A light comes on upstairs. She counts the windows until it goes out.':'The passenger seat tips back one notch. Then another. From the street the car looks empty.')
 note(last==='sit'?'Nora kept me company until the lights went out.':'Nora took the passenger seat. I waited outside.')
 return {file:answer,named,meters:answer==='fraud'?0:s.sealed?17:16,witness:s.witness,signed:s.signed,
   route:r.route||null,secondSeat:s.test==='triangle',rest:s.test==='crew',last,vehicle:s.vehicle}
}
export function readMeter64(data){
 try{
  if(!data||data.v!==64||!Array.isArray(data.log)||data.log.length>64)return null
  const source=data.ticket?restore63(data.ticket):null
  if(data.ticket!=null&&(!source||!source.s.done))return null
  const s={ride:source?.s.result||null,notes:[],place:'desk'}
  const script=story(s)
  let row=script.next()
  for(const key of data.log){
   if(row.done||typeof key!=='string'||!row.value.choices.some(c=>c[0]===key))return null
   row=script.next(key)
  }
  return {...s,row:row.done?null:row.value,result:row.done?row.value:null,done:row.done}
 }catch{return null}
}
export function begin64(ticket=null){
 if(ticket){
  const g=restore63(ticket)
  if(!g?.s.done)return null
  ticket=ticket63(g)
 }
 return {v:64,log:[],ticket}
}
export function choices64(s,v){
 if(!s?.row||s.place==='reader'&&s.vehicle!=null&&v!==s.vehicle)return []
 return s.row.choices.filter(c=>!c[0].startsWith('scan')||c[0]==='scan'+v)
}
export function meet64(s,car,walk){
 if(s.done||!s.row)return false
 const [,x,z]=sites64[s.row.site]
 if(s.place==='reader')return (s.vehicle==null||s.vehicle===car.variant)&&!walk&&Math.abs(car.v)<.65&&Math.abs(car.x-x)<6&&Math.abs(car.z-z)<2.9
 return !!walk&&Math.hypot(walk.x-x,walk.z-z)<3.86
}
export function decide64(data,key,car,walk){
 const s=readMeter64(data)
 if(!s||!meet64(s,car,walk)||!choices64(s,car.variant).some(c=>c[0]===key))return false
 data.log.push(key)
 return true
}
