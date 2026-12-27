import {readMeter64,begin64,sites64,meet64,choices64,decide64} from './meter64.mjs'
export const addresses={...sites64,office:['Tide Office · East Quay',178,15.18,0],pad:['Rescue 04 · East Quay',178,-18.18,0]}
export const profile65={desk:0,garage:1,clinic:2,diner:3,post:0,wash:2,mail:0,exchange:3,radio:4,flat:5,hearing:2,penthouse:5,pad:5}
export const rooms65=[
 ['mail','Night Mail',13.7,1,1,'Canvas bags'],
 ['exchange','The Exchange',20.35,1,2,'Breakfast tray'],
 ['radio','Beacon Radio',13.7,1,3,'Turntable'],
 ['flat','Flat 9',20.35,-1,1,'Folding bed'],
 ['hearing','Hearing Room',13.7,-1,2,'Exhibit box'],
 ['penthouse','Penthouse',20.35,-1,3,'Upright piano']
]
for(const [key,title,x,side,l,prop] of rooms65){
 addresses[key]=[title+' · '+(side>0?'N':'S')+l,x,side*15.77,l]
 addresses[key+'Prop']=[prop+' · '+(side>0?'N':'S')+l,34-x,side*15.17,l]
}
const next=[['go','Continue']]
function* bell(s,m){
 const before=m.result,lead=m.ride?.repair?'Jo':'Eli',note=text=>s.notes.push(text)
 const beat=(site,actor,text,choices=next)=>{s.place=site;return {site,actor,text,choices}}
 const say=(actor,text,choices)=>beat(s.place,actor,text,choices)
 const knock=before.file==='fraud'?'Seventeen cars locked and somebody’s found room for seven people upstairs.':
 before.file==='roster'?(before.named==='nora'?'Nora':'Perry')+' gets a hearing at nine. Seven other notices came back.':
 'You bought them another night. Look where the receipts went.'
 yield beat('mail','Tess Arlen',knock+' They’re all addressed to Flat 9. It’s been empty since the water came up.')
 yield say('Tess',before.last==='sit'?'Nora says you saw that light go out. How long would you say it was on?':'Nora slept in the car. When she woke up, there was a woman counting the windows with a pencil.')
 yield beat('mailProp','Night Mail · Bag 17','Seven buff envelopes. On each, a little clock stamped 04:12. The deliveries are signed F. LOCKE. The returns, too. A label on the bag reads HOLD SWITCH FOR TWENTY SECONDS. The eighth envelope is blue, addressed by hand to Ivan West.')
 const blue=yield say('A loose flap','Through a split in the paper you can see a child’s height chart. Written down one edge in inches, then, at eleven, in centimetres.',[
  ['seal','Mend the flap. Take it to Ivan unopened'],['peek','Read the note behind the chart']])
 s.opened=blue==='peek'
 if(s.opened)yield say('In pencil','“I left the pencil line inside the door. They can paint the rest. Mum.” Behind the note, a small brass key.')
 note(s.opened?'I read the blue letter. Frances still has a key.':'I sealed Ivan’s letter with a piece of parcel tape.')
 const order=yield say(lead,'The return stamp belongs to the night desk. The signature belongs to the woman who reads the weather.',[
  ['son','Try the address first'],['mother','Take a shift at Beacon Radio first']])
 function* ivan(){
  yield beat('flat','Ivan West',s.opened?'You’ve folded the paper the way she does. The torn bit was at the other end when I sent it back.':'Oh. You fixed it. I’d got as far as putting my thumb under the flap.')
  yield say('Ivan',order==='son'?'We lived here until I was eleven. She went on nights. The housing man came on days. Three visits, no answer. That was it.':'Did she tell you we used to time the walk back here? Two minutes from the studio if you got both lifts. We managed it once.')
  const where=yield say('Ivan','Her wrist doesn’t bend. I do up her coat. How do you think she held a bell switch down for twenty seconds?',[
   ['ask','Ask him to show you the room'],['push','Ask whose hand was on the switch']])
  s.invited=where==='ask'
  yield say('Ivan',s.invited?'I’ll leave the door on the hook. Pull the cot out a little. Mind the floor.':'You want me to put it in writing? Fine. I never pushed it. Go on, take a look.')
  yield beat('flatProp','Under the cot','Seven pairs of felt slippers, toes turned to the wall. A brass footswitch in the hem of the blanket. One lead climbs through the ceiling. The other trails under the pillow.')
  if(s.invited)yield say('Ivan','After we lost the flat, she’d ring the bell on her way to work so I’d know she was passing the hostel. It didn’t come through every room. I slept in the stairwell.')
  note('The bell can be worked from the bed. The second wire disappears under a pillow.')
 }
 function* frances(){
  yield beat('radio','Frances Locke','You can take my chair. Don’t touch the cup, please. That’s keeping the page flat.')
  yield say('Frances',order==='son'?'He did up my coat once. I was carrying a pie. He’s been doing it ever since.':'They give me a list at four. Wind. Water. Names of vessels. Then I hold down a button for twenty seconds to open the morning watch.')
  yield say('Frances','The city treats the open line as proof I’m here. A second bell would put me across the street at precisely the same time. How would you pay me?')
  const f=yield say(lead,'The red light over the turntable is still on.',[
   ['live','Ask her on air about the seven signatures'],['wait','Wait for the red light to go out']])
  s.public=f==='live'
  yield say('Frances',s.public?'Weather at four. Visibility poor. Seven people whom I will not name have been listening to you.':'I signed when I brought the letters. I signed again when they handed them back. None of them could afford to live at the address on that form.')
  yield beat('radioProp','Cue record · 04:12','Two grooves on a lacquer disc. The first plays twenty seconds of electric hum. On the other, the bell rings twice. After the second strike a woman sucks in her breath. Someone sets a cup down.')
  const keep=yield say('A pencil mark on the sleeve','The label reads TEST. A carbon copy of the cue sheet is clipped to the sleeve.',[
   ['record','Take the disc. The station loses its backup'],['sheet','Keep the timings. Leave the disc in rotation']])
  s.disc=keep==='record'
  note(s.disc?'The station has no spare cue record. I have both grooves.':'The station kept its backup. I have timings for both grooves.')
 }
 if(order==='son'){yield* ivan();yield* frances()}else{yield* frances();yield* ivan()}
 yield beat('exchange','Perry Blake',before.named==='perry'?'I’ve been practising my evidence. I get to the bit where I say “a full night’s rest” and I start to laugh.':m.witness?'I said I’d answer questions. I’d rather you heard it from me before someone pulls those letters apart.':m.perry?'You took my cup the other day. Here’s where it came from.':'I know you meant well, leaving me out of it. Would you mind asking this time?')
 yield say('Perry','One of the seven is my wife. We swap at four. She comes off the ferry and goes to bed in the flat. I go aboard. We have breakfast together twice a year.')
 yield beat('exchangeProp','Breakfast hatch','Two plates under one cover. The handles of the forks touch. A paper strip from Tide Control records the quay bell at 04:11:40, the line opening at 04:12:00 and a second pulse at 04:12:03.')
 const detour=yield say('Perry · by the hatch','We’ve got a few minutes before the clerk comes in. I can point you to the girl who logs the line. Or take the bridge and keep our place.',[
  ['quay','Check the original log at East Quay'],['bridge','Cross the bridge now. Keep the hearing slot']])
 s.quay=detour==='quay'
 if(s.quay){
  yield beat('office','Tide Office · 04:12:03','The log has three columns. RADIO went live at twelve. RESCUE took a call three seconds later. Behind the glass, Ivan is putting on a life jacket.')
  yield beat('pad','Ivan West · Rescue 04','Mum had a fall in the studio last March. They didn’t hear the first bell over the fans. I ran the wire up from the flat. Want to see who called us today?')
  const privacy=yield say('Ivan','I can take the name off. If you need me to swear to it they’ll make me print it again.',[
   ['mask','Take a redacted dispatch time'],['name','Take the signed dispatch record']])
  s.full=privacy==='name'
  yield say('Dispatch strip',s.full?'04:12:03 • June Blake • assist with breathing • treated at scene • declined transport.':'04:12:03 • call from bed • attended by Rescue 04. A black bar covers the name.')
  note('A rescue call came from the bed three seconds after the line opened. The hearing has already started.')
 }else note('I kept our place at the hearing. The rescue ledger stayed at the quay.')
 yield beat('hearing','Nora Arlen',s.quay?'I had to go in without you. The clerk has given us one exhibit. One.':'There you are. We’re first. I’ve asked them to look at two things before they decide.')
 yield say('Nora',before.meters===0?'If we lose that bed as well, I’ve got the floor of the laundry.':before.rest?'The rest exemption you found is good for a crew on duty. It ends the minute June clocks out.':'You can get a bed for a patient. To keep the flat you have to prove someone was home.')
 yield beat('hearingProp','Exhibit A · Receiver','A relay from the flat sits under glass. A label says the first pulse opens the radio circuit for twenty seconds. After that, the same wire can carry a call out. The clerk has marked both bells REPLAY.')
 const answer=yield say('Reconstruct the second bell','The quay bell struck at 04:11:40. The line opened at 04:12:00. The disputed pulse came at 04:12:03.',[
  ['replay','The second pulse was inside the recording'],['call','A separate call went out from the bed'],['wait','Withhold a finding until someone speaks']])
 s.correct=answer==='call'
 yield say('Nora',s.correct?'Three seconds past. Put your finger there. The circuit was clear by then.':answer==='wait'?'I can ask June. If she comes here she loses a morning’s pay.':'Count again. Forty to twelve is twenty seconds. It had already switched over. The clerk’s closed the lid.')
 note(s.correct?'I challenged the replay finding while the exhibit was open.':'The clerk left REPLAY on the exhibit. We need a witness.')
 yield beat('penthouse','Ivan West','The man who owns the building has gone to sea. I water his plants. This is the only place I can bring her where she won’t hear the bell.')
 yield beat('penthouseProp','Keys under felt','A strip of cloth silences the piano. Slip it out and one key stays down. Under it, a little brass weight, the exact width of the studio switch.')
 yield say('Frances · at the door','I put that on the switch in March. I was in the flat that morning. June was trying to get my breath back. The report has her name because she was the one who answered the door.')
 yield say('Frances','I can own the weight. Then they’ll try the flat for an unlicensed ward. If June says she lives there, they’ll move her ferry berth to this side. She’ll lose the crossing allowance.')
 const family=s.invited&&!s.opened&&!s.public
 const options=[['own','Let Frances correct her time sheet. Risk the bed'],['june','Call June and ask her to claim the flat']]
 if(s.correct&&(s.quay&&!s.full||!s.quay&&before.rest&&!s.disc))options.push(['collective','Submit the timings as a crew safety claim'])
 if(family)options.push(['ivan','Give Ivan the floor. Let him speak for himself'])
 const filing=yield beat('hearing','Nora Arlen',s.full?'June knows you have a copy. She wants a say in what goes in that file.':family?'Ivan came down on his own. He’s sitting at the end of the bench.':'They’re calling our number. What do you want me to ask for?',options)
 s.file=filing
 const testimony={
  own:['Frances Locke','I put a weight on the switch because I wanted twenty seconds with the window open. I’ll give you back the pay. I’d like a receipt.'],
  june:['June Blake · telephone','Yes, I live there. Put me down. Now will somebody tell my husband he can stop pretending he likes both yolks?'],
  collective:['Nora Arlen','The rescue circuit passes through a bed. We’re asking for a relief operator until someone runs a separate wire. You can inspect the line. You can leave the bedding where it is.'],
  ivan:['Ivan West','I’m the one who wired the bed. You signed off on my work. I’ve got the same signature on the certificate you gave me when I was nineteen.']
 }
 yield say(...testimony[filing])
 const cost={
  own:'Frances loses six weeks of back pay. The flat is sealed for inspection.',
  june:'June keeps Flat 9 and loses her crossing allowance. The other six have to collect their mail downstairs.',
  collective:'A relief watch is funded for thirty days. Every call will be logged at Tide Control.',
  ivan:'Ivan surrenders his rescue licence pending review. The flat stays open on a safety order.'
 }[filing]
 note(cost)
 yield beat('exchange','Perry Blake',cost+' Here. They’ve put both plates on my side again.')
 const last=yield say('Perry','The ferry’s early. We’ve got four minutes.',[
  ['join','Sit with them for breakfast'],['leave','Carry a plate to Frances']])
 if(last==='leave'){
  yield beat('radio','Frances Locke',s.disc?'The station’s got no spare record. I’ll have to say “testing” for twenty seconds. You can stay, if you can keep a straight face.':'I’ve had so many breakfasts through this hatch. Nobody’s ever brought the salt.')
  yield say('Beacon Radio','She makes a space for you on the weather sheet. Below the wind speed she writes the date of Ivan’s birthday.')
 }else yield say('The Exchange','June takes the fork from Perry’s hand. She puts the handle against his wrist and feels for his pulse. He lets her finish counting before he reaches for the toast.')
 note(last==='join'?'We shared four minutes at the Exchange.':'I took the second breakfast to the studio.')
 return {file:filing,record:s.disc,visit:s.quay,crew:s.full||false,trial:s.correct,last,trust:family,bed:filing!=='own'}
}
export function read65(data,log){
 const m=readMeter64(data)
 if(!m||!Array.isArray(log)||log.length>60)return null
 if(!m.done)return log.length?null:{...m,chapter:'Waiting Time'}
 const s={notes:[...m.notes],ride:m.ride,prior:m.result,chapter:'The Second Bell',place:'mail'}
 const it=bell(s,m)
 let row=it.next()
 for(const id of log){
  if(row.done||typeof id!=='string'||!row.value.choices.some(a=>a[0]===id))return null
  row=it.next(id)
 }
 return {...s,row:row.done?null:row.value,done:row.done,result:row.done?row.value:null}
}
export function meet65(s,car,h,tr){
 if(s.done||tr.riding)return false
 if(!s.prior)return tr.level===0&&meet64(s,car,h)
 const [,x,z,l]=addresses[s.place]
 return !!h&&tr.level===l&&Math.hypot(h.x-x,h.z-z)<1.62
}
export function available65(s,variant){return s.prior?s.row?.choices||[]:choices64(s,variant)}
export function choose65(data,log,id,car,h,tr){
 const s=read65(data,log)
 if(!s||!meet65(s,car,h,tr))return false
 if(!s.prior)return decide64(data,id,car,h)
 if(!available65(s).some(k=>k[0]===id))return false
 log.push(id);return true
}
// A visible chapter select uses the very same playable decisions as a full run.
export function directStart65(){
 const data=begin64()
 for(let n=0;n<60;n++){
  const m=readMeter64(data)
  if(m.done)return data
  const ids=m.row.choices.map(a=>a[0])
  data.log.push(ids.find(k=>['check','garage','strip','ask','offer','scan3','crew','roster','perry','sit'].includes(k))||ids[0])
 }
 throw Error('Missing chapter break')
}
