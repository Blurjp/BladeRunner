// A receipt can end a search. The order of the two interviews decides
// who first hears the message, even if the player leaves a lead alone.
import {outcomes87,promises87} from './window87.mjs'

export const title88='The Second Signature'
export const sites88=['diver88','tide88','call88','press88','witness88','chute88']
export const stops88=Object.fromEntries(['Low Water Post · Diver’s bench','West gate · Tide clock','East gate · Red telephone','Sorting hall · Impression press','Sorting hall · Witness counter','Low Water Post · Parcel chute'].map((label,i)=>[sites88[i],[label,231,10.34,0]]))
export const windows88=['TIDE','CREASE','INK']
export const outcomes88=['watch','close','wait','relay']
export const promises88=['stairs','wire']
const receipts=['ANOTHER PASS','LAST LIGHT','HELD AT COUNTER','THE NIGHT ROTA']
const history={
 sealed:'The mail sack is tied with one of Leon’s unpaid fare slips. Nadine puts a coin on it before she cuts the knot.',
 run:'A queue has formed behind the new stop sign. The diver waits for the last passenger to go before she opens her sack.',
 move:'Six brass numerals lie on the bench. Nadine fished them out of the channel below the empty flat.',
 table:'The diver has a kitchen chair from Edie’s new stop. She dries it with her sleeve and offers it to you.'
}
const channels=[
 'TIDE   /   A line of salt crosses the stamp. Under the gum the paper is still dry. The stamp went on after the water fell.',
 'CREASE   /   Unfolded, the slip fits the inside of a child’s paper boat. On the keel, in pencil, is your old bus number.',
 'INK   /   Two strokes, made hours apart. The signature on the back has the same tremor as the one on the front.'
]
export function cue88(i){return channels[i]||''}
const line=(i,actor,text,choices,dial=false)=>({place:sites88[i],actor,text,choices,dial})
const one=(...args)=>[line(...args)]
function gates(p){
 const wet=[['glass','Lift the glass. Take the time from the salt line'],['dial','Wind the clock. Find out what it still drives']]
 const red=[['listen','Wait through the silence with Mara'],['patch','Put Nadine on the extension']]
 const first=p.clock===undefined&&p.voice===undefined
 if(!first){
  wet.push(['leaveGlass','Leave the clock sealed for its keeper'])
  red.push(['leaveCall','Hang up before Mara has to ask'])
 }
 const gate=line(1,'West gate · The stopped clock',(first?'A child has drawn a hand between two minutes.':p.voice==='listen'?'You recognise the click from the telephone.':'Someone has wiped the brass with a sleeve.')+
  ' The hour hand points straight down. There is a little crescent of salt on the inside of the glass.',wet)
 const phone=line(2,'Mara Finch · Red telephone',(first?'Mara has the receiver tucked under her chin.':p.clock==='dial'?'A bell is ringing under Mara’s chair.':'Mara has gone very still.')+
  ' “I’d do my night at the hospital, then the early desk at the depot. Then I’d come and sit with her. I used to tell her I could hear the sea. Actually it was the fridge here in the office. It took me years to tell the difference.”',red)
 return p.clock!==undefined?[phone]:p.voice!==undefined?[gate]:p.last==='carry'?[gate,phone]:[phone,gate]
}
function* play(p){
 const together=p.last==='stay'
 const opening=together?'You kept the diver waiting for Mara. They take opposite handles of the sack. Neither will set it down.':'Your signature has bled through the canvas. “You signed for the bag,” the diver says. “I need you to be clear about that.”'
 p.trust=(yield one(0,'Nadine Shaw · Recovery diver',history[p.prior]+' '+opening+' The first letter is addressed to LUCY SHAW, LOW WATER POST. The delivery slip has room for two names.',
  [['dry','Slide a sheet of blotting paper under the letter'],['log','Enter the find in the recovery book first']]))==='dry'
 for(let i=0;i<2;i++){
  const k=yield gates(p)
  const west=k==='glass'||k==='dial'||k==='leaveGlass'
  if(!i)p.west=west
  if(west)p.clock=k
  else p.voice=k
 }
 const hour=p.clock==='glass'?'The flood stopped the clock at 6:12.':p.clock==='dial'?'A wire runs from the clock to the rescue bell.':'The glass still holds the last tide.'
 const sound=p.voice==='listen'?'At 6:19 on the tape, a woman asks for a pencil. Mara says, “That’s our sister.”':p.voice==='patch'?'“Our Lucy used to whistle through the gap in her teeth,” Nadine tells Mara. “You can’t hear teeth on that tape.”':'The receiver swings against the wall. You have no recording.'
 const caution=p.trust?'The blotter will take one impression.':'The clerk offers one lift of the evidence sheet.'
 const imprint=yield one(3,'Impression press · One lift',hour+' '+sound+' '+caution+' The letter stays sealed. Which mark do you keep?',
  [['salt','Lift the salt from the stamp'],['fold','Copy the creases in the slip'],['pen','Separate the two layers of ink']],true)
 p.slot=['salt','fold','pen'].indexOf(imprint)
 const clue=['Someone came back to stamp a letter in an office the city had abandoned.','You remember making that boat. Lucy taught you to fold a seat for the passenger.','Lucy signed for the letter herself. Twice. Neither signature has a date.'][p.slot]
 const reached=p.west?'Nadine heard the clock first. She has already put her gloves back on.':'Mara heard the line first. She is holding the cord out to her sister.'
 const cost='For sixteen years one sister has gone down on the first tide. The other has come straight from work to hold the line open. A second witness can release them both.'
 p.tell=(yield one(4,'The witness book',clue+' '+reached+' '+cost,[['ask','Ask Nadine what she does on the bottom'],['show','Ask Mara who first asked her to wait']]))==='ask'
 const truth=p.tell?'“I sit on her desk till the air alarm goes. Up here people want to know if I found her. Down there I can tell her about my day.”':'“I made a bet with Lucy. Whoever hung up first had to wash the uniforms. I’ve been washing mine in here for sixteen years.”'
 const solid=p.clock==='glass'&&p.slot===0||p.voice==='listen'&&p.slot===2
 const shelter=p.trust||together||p.prior==='table'
 const willing=p.voice==='patch'&&p.clock==='dial'&&p.tell
 const joint=shelter&&(solid||willing)&&p.clock!=='leaveGlass'&&p.voice!=='leaveCall'
 const answers=[
  ['watch','Sign the dive log. Nadine gets one more descent. Mara loses her relief'],
  ['close','Witness delivery. Release Mara and cancel the next dive'],
  ['wait','Hold the letter for Lucy. Both sisters stay on duty']
 ]
 if(joint)answers.push(['relay','Put the night crew on the line. Give up your mornings to cover the bench'])
 const price=joint?'A column for relief workers runs down the margin. The last blank is yours.':'The clerk offers you a pen. Neither sister reaches for it.'
 p.decision=yield one(4,'The second signature',truth+' '+price,answers)
 const hand={
  watch:'A winch takes the weight of the suit. “Will you tell her I brought a book?” Mara says. “Otherwise she’ll hurry.”',
  close:'The light goes out. Nadine bends to untie her boots. Halfway through the first knot she sits down hard.',
  wait:'The clerk hands you two meal vouchers. “One at a time,” he says. “Someone has to mind the phone.”',
  relay:'The first relief worker asks which sister takes sugar. They answer for each other and get it wrong.'
 }[p.decision]
 p.tag=(yield one(5,'Low Water Post · Returns',hand+' A little brass key drops through the chute. A paper tag says BATHS, LOCKER 14. One side is warm.',
  [['key','Take the key out to Nadine'],['print','Leave it in the tray. Take the rubbing to Mara']]))==='key'
 const message=p.tag?'Nadine rubs the key on her sleeve. “I know whose coat is in there. Give me time to ask her if she wants it back.”':'Mara folds your rubbing around the receiver. “The baths still have a party line. If you hear us on it, give us a minute.”'
 const echo=p.slot===1?' You fold a seat into the corner of your receipt.':' A laundry number has been sewn inside your cuff. You feel it now.'
 p.promise=yield one(p.tag?0:2,p.tag?'Nadine Shaw · At the bench':'Mara Finch · After the bell',message+echo,
  [['stairs','Promise to wait outside the baths on the steps'],['wire','Offer to take the first call before going in']])
}
export function signature88(before,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes87.includes(before.decision)||!promises87.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const k of log){
  if(r.done||!r.value.some(row=>row.choices.some(([id])=>id===k)))return null
  r=walk.next(k)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'diver88'
 p.label=p.done?receipts[outcomes88.indexOf(p.decision)]:p.rows.length===2?'Low Water Post · Two gates':stops88[p.place][0]
 return p
}
const changes={
 watch:['Nadine is lacing her boots. A wet book is open on the bench.','A fresh line starts at the minute the winch turned.','Mara is reading down the line. There are fifteen pages left.','A drop of water falls out of the press.','One descent entered in the margin.','A lamp burns the colour of a reading light.'],
 close:['A bootlace trails through a puddle. The knot is still half done.','The clock has started. It is seven minutes fast.','The receiver rests on a folded uniform.','The plate has been washed clean.','Two names. A straight line under them.','The red lamp says DELIVERED.'],
 wait:['The air hose is wound round a chair.','No one has touched the minute hand.','Mara cuts her voucher in two. “I’ll have half of hers later.”','The paper has curled at the edges.','Lucy’s line is still empty.','The return tray has been lined with felt.'],
 relay:['A cup of tea is turning cold on your seat.','Someone has chalked your first shift on the glass.','A stranger answers in a whisper.','Three small initials on the lid.','Your name is in pencil. Nadine has gone over it in ink.','The relief rota glows blue.']
}
export function trace88(p,site){
 if(!p?.open||!sites88.includes(site))return ''
 const i=sites88.indexOf(site)
 if(!p.decision)return [
  p.trust?'You can see a faint print of the name in the blotter.':'Nadine has stitched her surname over an older one.',
  p.clock==='glass'?'Six twelve. The salt holds the minute.':p.clock==='dial'?'A wire hums under the planks.':'The face of the clock is misted.',
  p.voice==='listen'?'Seven minutes of silence. Then a pencil.':p.voice==='patch'?'Two breathing sounds on the line.':'The mouthpiece smells of tea.',
  p.slot<0?'Three keys. One sheet of paper.':channels[p.slot],
  'The last signature is a thumbprint.','A brass lip keeps the water out.'
 ][i]
 return changes[p.decision][i]+(i===5&&p.promise?(p.promise==='stairs'?' You promised to wait on the steps.':' You offered to answer the first call.'):'')
}

// A return to the old street still shows the original bus decision.
// The new note is derived from the filed receipt and costs no reply.
export const homeNotes88=[
 [
  "Mara left the fare clock wound for two shifts. The hand has almost caught up with the minute she left.",
  "Edie is wrapping a book in waxed paper. “She reads out loud on the line. Thought we might give them a story that ends well.”",
  "Leon leaves two lights on. “If she surfaces in the dark I want her to know which one is home.”",
  "Under the dial a new number has been scratched in the paint. It connects to a breathing hose."
 ],
 [
  "The relief sheet has a hole where Mara crossed her name out. The carbon underneath still has it.",
  "Edie has set a third place. “They keep saying they have nothing to talk about. They’ve been saying it for an hour.”",
  "Leon has taken his jacket off the hook beside the door. He asks if you know how to put a record on.",
  "For the first time the public telephone is free. Someone has left a dry pair of gloves on the shelf."
 ],
 [
  "A note by the clock reads BACK AFTER BREAKFAST. Three dates have been crossed out.",
  "Edie packs two breakfasts in one tin. “If I send it over empty tomorrow, one of them will have to come and see me.”",
  "Leon is setting the alarm. He turns the clock round so he cannot see the time.",
  "A voice asks whether this is the post office. A second voice says, very quietly, “Please keep trying.”"
 ],
 [
  "The spare driver’s badge has your name on it. Your shift starts before the first bus.",
  "Edie writes your name on a bread bag. “Your first morning is on me. Tomorrow I’m charging you double.”",
  "Leon passes you his thermos. A label under the lid says DON’T BRING IT BACK EMPTY.",
  "Your relief worker has taped a list of callers to the wall. The first one has the same handwriting as the last."
 ]
]
export function home88(p,site){
 if(!p?.done)return ''
 const j=['fare87','bread87','home87','box87'].indexOf(site)
 return j<0?'':homeNotes88[outcomes88.indexOf(p.decision)][j]
}
