// The Last Towel. A ticket for a hot wash is also a claim on a coat.
// Carry the two promises and the physical key separately from the office.
import {outcomes88,promises88} from './signature88.mjs'
export const title89='The Last Towel'
export const sites89=['steps89','comb89','locker89','steam89','pump89','chute89']
export const stops89=Object.fromEntries(['Argent Baths · Party line','Reception · Towel counter','Changing rooms · Locker 14','Washhouse · Steam press','Service floor · Pump room','Reception · Towel return'].map((s,i)=>[sites89[i],[s,231,10.34,0]]))
export const windows89=['COLD','WARM','HOT']
export const outcomes89=['fold','rinse','count','share']
export const promises89=['ride','walk']
const titles=['LEFT ON THE HOOK','THE SIX O’CLOCK WASH','NAMES IN CHALK','A PLACE IN THE QUEUE']
const starts={
 watch:'A winch starts up on the post office line. Every time the cable pays out, the handrail under your palm shivers.',
 close:'The rescue line has gone quiet. You can hear the clicking of knitting needles. Neither sister has hung up.',
 wait:'Nadine and Mara are eating supper in shifts. You hear the same spoon fall twice, twenty minutes apart.',
 relay:'Your replacement at the post office calls to ask where you keep the sugar. You have a shift to get back to.'
}
const heat=[
 'COLD   /   A tracing of the hem. Keeps the chalk and leaves the boiler full. The waxed pocket stays shut.',
 'WARM   /   Soften the wax. The chalk survives. Enough steam left for a short wash if someone feeds the second boiler.',
 'HOT   /   The laundry ink will come up. The chalk will run. There will be no steam left until morning.'
]
export function cue89(i){return heat[i]||''}
const line=(i,actor,text,choices,dial=false)=>({place:sites89[i],actor,text,choices,dial})
const one=(...args)=>[line(...args)]
function rooms(p){
 const key=p.key?'Nadine has left you the key. It still turns.':'Dora checks the rubbing against her master. “The key stays with me.”'
 const coat=p.gear===undefined?key:p.gear?'The pipes behind the lockers are already getting warm.':'You hear the night queue counting down the stairs.'
 const locker=line(2,'Locker 14 · A coat for two',coat+' There is a long coat inside. Green wool where a cuff ought to be. Someone has unpicked the lining and written a different height on every seam.',
  [['hem','Take a tracing. Leave the coat on the hook'],['lift','Carry the coat out by its wet shoulders']])
 const sound=p.hem===undefined?'Tomas Reed is coaxing bubbles out of a gauge with his thumbnail.':p.hem?'Tomas puts your tracing against his arm. The shortest mark is at his elbow.':'He takes one look at the coat and shuts off a valve.'
 const pump=line(4,'Tomas Reed · The first shift',sound+' “Sixteen people off the night tram. We owe them a wash. That coat will drink the whole tank if you let it.”',
  [['feed','Help him prime the little boiler'],['queue','Go through the list with him. Learn the names']])
 return p.hem!==undefined?[pump]:p.gear!==undefined?[locker]:p.last==='stairs'?[locker,pump]:[pump,locker]
}
function* play(p){
 const wait=p.last==='stairs'
 const vow=wait?'You promised to wait on the steps. A boy with a bag of clean towels goes past, comes back a head taller. The same bag. Two brothers.':'You promised to take the call. There is a stretch of breathing on the line. Then a woman says, “Please leave the green cuff where it is.”'
 const action=yield one(0,'Argent Baths · On the steps',starts[p.prior]+' '+vow,wait?
  [['wait','Wait until the woman at the desk comes out for you'],['early','Ask the boys to let you in before the shift changes']]:
  [['listen','Answer her. Promise you will leave the cuff alone'],['record','Put the woman on the public address system']])
 p.kept=action==='wait'||action==='listen'
 const memory=p.kept?'Dora Webb meets you with a piece of bread folded round some butter. She has already taken a bite. “Sorry. I had to see if it was still good.”':wait?'Dora Webb takes the boys’ bags. “I asked you to wait. Now they’ll be docked a quarter hour.”':'Dora Webb bolts the door behind you. “You could have let her finish.”'
 p.gift=(yield one(1,'Dora Webb · First towel',memory+' You set your comb on the counter to find change for a towel. Green bone, worn thin where your thumb goes. She runs a finger over a gap in the teeth. “I broke that on your hair. You wouldn’t let anyone cut it.”',
  [['hold','Put the comb in her hand. Ask her to keep it safe'],['ask','Keep it. Ask who used to cut your hair']]))==='hold'
 for(let n=0;n<2;n++){
  const r=yield rooms(p)
  if(!n)p.first=r==='hem'||r==='lift'?'locker':'pump'
  if(r==='hem'||r==='lift')p.hem=r==='hem'
  else p.gear=r==='feed'
 }
 const piece=p.hem?'A flat waxed pocket came away on the tracing paper. Inside it, something stiff the length of a finger.':'A waxed pocket is sewn to the lining. The green cuff has gone white where you held it.'
 const charge=p.gear?'The small boiler is breathing.':'The small boiler is cold.'
 const mark=yield one(3,'Steam press · One pass',piece+' '+charge+' Dora asks you to keep the chalk marks. Tomas needs the heat. There is time for one pass before the doors open.',
  [['cold','Take a dry copy'],['warm','Steam the wax loose'],['hot','Develop the laundry ink']],true)
 p.slot=['cold','warm','hot'].indexOf(mark)
 const seen=['The marks are not heights. Each is the length of a child’s reach from the bath to the emergency cord. You remember missing it.',
  'The pocket opens. There is a piece of string inside, knotted every few inches. It fits the gap in the teeth of your comb.',
  'The ink comes up. LUCY SHAW, AGE 9. Below it a note in a grown hand. “Lower the cord. Let the next one reach it.” The chalk washes away.'][p.slot]
 const hurt=p.first==='pump'?'He opens his fist. There is a little piece of green wool in it.':'He has rolled up one sleeve. There is a pale band where a watch used to be.'
 p.rest=(yield one(4,'Tomas Reed · The short cord',seen+' '+hurt+' “The first time they sent me in alone, I counted to a hundred. When I came out she was still there.”',
  [['quiet','Sit beside him. Let the pumps come to a stop'],['whose','Ask who was outside the door']]))==='quiet'
 const answer=p.rest?'After a while he starts again. “She used to whistle so I knew she hadn’t gone. One day she let me whistle back.”':'“Dora. She stood there all night. Every kid in that book thinks she waited just for them.”'
 const debt=p.slot===2?'The main boiler is empty.':p.slot===1?'The big tank is half full.':'There is still a full tank upstairs.'
 const canSplit=p.kept&&p.hem&&p.gear&&p.slot===1&&(p.gift||p.rest||p.prior==='relay')
 const choices=[['fold','Keep the lining dry. Hold the tram queue until tomorrow']]
 if(p.slot!==2)choices.push(['rinse','Give the night shift the water. The lining goes in with their clothes'])
 choices.push(['count','File the names for compensation. The baths lose a night’s trade'])
 if(canSplit)choices.push(['share','Run short washes. Stay and wring every towel by hand'])
 p.decision=yield one(5,'Dora Webb · The last towel',answer+' '+debt+' There is one towel left on the rail. Whoever takes it is responsible for locking up.',choices)
 const later={
  fold:'Dora pins the lining over a vent. Tomas hands the queue their fares back, one at a time, out of his own pocket.',
  rinse:'The first man out has put both his socks on the same foot. He laughs until he has to sit down. The wash water is green.',
  count:'Sixteen names go on the board. A woman at the back asks for the chalk. She crosses hers out and walks away.',
  share:'By the tenth towel your hands won’t close. By the twelfth the queue is helping. Someone whistles through the gap in their teeth.'
 }[p.decision]
 const comb=p.gift?'Dora gives the comb back. A length of string now bridges the broken tooth.':'You find a short green hair caught in your comb. It is a single thread of wool.'
 const cost=p.prior==='relay'&&p.decision==='share'?' The worker who covered your morning shift has gone home.':''
 p.promise=yield one(0,'The first tram',later+' '+comb+cost+' A tram is waiting on the seawall. The conductor has turned every seat to face the rear.',
  [['ride','Save Tomas the seat beside you'],['walk','Walk Dora to the end of the line']])
}
export function towel89(before,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes88.includes(before.decision)||!promises88.includes(before.promise)||typeof before.tag!=='boolean')return null
 const p={open:true,prior:before.decision,last:before.promise,key:before.tag,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const k of log){
  if(r.done||!r.value.some(row=>row.choices.some(([id])=>id===k)))return null
  r=walk.next(k)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'steps89'
 p.label=p.done?titles[outcomes89.indexOf(p.decision)]:p.rows.length===2?'Argent Baths · Two floors':stops89[p.place][0]
 return p
}
const traces={
 fold:['A row of people are putting their coats back on.','Dora has pressed the lining between two sheets of paper.','Soap still wrapped in brown paper.','The drying rack holds an entire childhood.','An empty purse on the gauge.','The last towel is folded in four.'],
 rinse:['A clean pair of socks hangs on the wire.','Dora is fishing threads of green wool out of the trap.','The hook is dripping green.','One long streak of green.','The pump ticks as it cools.','The lamp is the colour of weak tea.'],
 count:['The conductor is counting to fifteen.','An empty cash drawer.','A blank space in the register.','The press is cold.','A line through one name.','The chalk has worked its way into the wood.'],
 share:['A wet glove hangs over the receiver.','Dora is handing out tea in the good cups.','Two damp towels hang off a single hook.','A knot of string round the warm button.','Two boilers ticking five seconds apart.','The hatch has been propped open with a shoe.']
}
export function trace89(p,site){
 const i=sites89.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision)return traces[p.decision][i]+(i===0&&p.promise?(p.promise==='ride'?' You kept a seat for Tomas.':' You promised to walk Dora home.'):'')
 return [p.kept?(p.last==='stairs'?'The boys have hung up their bags.':'Someone has wiped the mouthpiece clean.'):'The receiver is cold.',p.gift?'Dora keeps a hand over her apron pocket.':'A little green tooth on the counter.',
 p.hem===undefined?'A brown ticket is stuck in the latch.':p.hem?'The cuff is still there.':'The door swings a little on its hinges.',p.slot<0?'A single sheet of damp cotton.':heat[p.slot],
 p.gear?'A second needle has come to life.':'The little tank is quiet.','A spring holds the hatch shut.'][i]
}

const postOffice89=[
 [
  "Nadine is selling tram tickets through the parcel window. On the till, in her small neat hand, a tally of what she owes Tomas.",
  "Mara says a man tried to pay his fare with a cake of soap. “I took it. He put it down as if it were the last thing he owned.”"
 ],
 [
  "A woman in a clean shirt has come to collect her letters. Nadine lets her open them at the counter. Neither of them looks up.",
  "Mara holds the receiver out over the rail. The night shift is singing in the queue for the tram. One voice lets the others get a whole bar ahead."
 ],
 [
  "Fifteen forms are drying on the radiator. Nadine takes a sixteenth from the drawer. “Just in case she changes her mind.”",
  "Mara asks if the name will show through the chalk. “She’s my lodger. They read the lists where she works.”"
 ],
 [
  "Two men from the queue are wringing out the mail sacks. Nadine takes off her rings. For once she lets someone else hold them.",
  "Mara wants to know how to get a wet glove off a telephone. You tell her to turn it inside out. She laughs. “That’s how it got there.”"
 ]
]
export function afterWash89(p,site){
 if(!p?.done||!['diver88','call88'].includes(site))return ''
 return postOffice89[outcomes89.indexOf(p.decision)]?.[site==='diver88'?0:1]||''
}
