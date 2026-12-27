// The Fare in the Lid. The two counters share a service line. June is
// always downstairs. A practice tap upstairs cannot dispatch a night bus.
export const chimeSites78=['tray72','booth76']
export const chimeEndings78=['leave','fare','stop','round']
export const chimeTitle78='The Fare in the Lid'

const labels={leave:'LIDS DOWN',fare:'TWO SINGLES',stop:'ONE MINUTE',round:'ON FOOT'}
// Only the visible disposition of the booking crosses chapters. Nothing
// in the service line identifies a guest or the maker of a trial ticket.
const orders={
 pocket:{
  none:"That blue strip's still in one piece. I made an extra batch for a booking that never came through."
 },
 counter:Object.fromEntries(['date','open','till','usher'].map(key=>[key,
  "One on the aisle. I can see the blue stub under the grille. One seat doesn't shift a box of six."])),
 pair:{
  date:"Two on hold for Saturday. If that shift swap falls through, I'll be eating lemon ice for breakfast again.",
  open:"Two places with no date. Somebody's drawn a pair of ices where the price should go. Try ordering stock off that."
 },
 rows:{
  till:"They tried those punched tickets at the till. By the time the queue reached me the trailers were over.",
  usher:"Ten people got the new tickets at the door. The sweet counter was shut. That was my whole rush."
 }
}

function* exchange(s,opening){
 const up=(text,...choices)=>({place:'tray72',actor:'June Mercer · Intercom',text,choices})
 const shop=(text,...choices)=>({place:'booth76',actor:'June Mercer',text,choices})
 const bus=(text,...choices)=>({place:'booth76',actor:'Dot Harlan',text,choices})
 s.wire=(yield up("June at Low Tide. "+opening+" Would you check the cream tin by the hatch?",
  ['clip','Ease up the spring inside the lid'],['wire','Put the receiver against the brass bell']))==='wire'

 const discovery=s.wire?
  "There. That little scrape under the ring. I get it in the blue tin too. Every Thursday somebody clips a bus fare inside each lid.":
  "A night fare. Same as the one in the blue tin down here. Somebody leaves us two every Thursday. Then the old bell rings at Salt Steps."
 s.family=(yield up(discovery,
  ['route','Ask where Salt Steps is'],['family','Ask how she knows that particular bell']))==='family'

 const memory=s.family?
  "Mum drove the last bus before they bricked up Salt Steps. I did my sums on the ice chest. Two quick taps, wait, then one meant I was still here. One on its own meant go on.":
  "Below the laundry. They bricked up the stop the year Mum died. Two quick taps, wait, then one meant somebody was still there. A single tap sent her on."
 const practice=up(memory+" Try it on our line. The bus can't hear you.",
  ['double','Two close taps, wait, then one'],['single','One tap and let it die'],['listen','Keep still. Listen for the echo'])
 practice.bell=true
 s.signal=yield practice
 // An isolated tap masks the reply unless the receiver is close to the
 // metal. The customer can always decline or take the stock downstairs.
 s.answer=s.wire||s.signal!=='single'
 const reply=s.signal==='listen'?
  "You didn't touch it. I saw the little hammer jump down here. Twice. There's the third.":
  s.signal==='double'?"You finished. Then it came back, half a beat late. Someone's got the old stop line.":
  s.wire?"I heard your tap. Right underneath it, two close together and a third. Did you feel them?":
  "One. Go on. No answer. I used to think I could hear Mum answering it."
 const plan=[['leave','Disagree. Leave the last bus out of it'],['tin','Take the six lemon ices and the fare to Low Tide']]
 if(s.answer)plan.push(['coin','Bring just the fare. Keep the ices cold upstairs'])
 const take=yield up(reply+" I want to ask Dot for a minute at Salt Steps. Will you come over?",...plan)
 if(take==='leave'){
  s.decision='leave'
  return
 }
 s.carried=true
 s.stock=take==='tin'

 const welcome=s.stock?
  "Put the six in the blue tin. I get paid for what I sell. If I walk the old round and nobody buys, that's a week's worth of lemons.":
  "Good. Those six can stay on ice upstairs. Put the coins side by side. See the same little nick? Dot's just come in for her tea."
 s.driver=(yield shop(welcome,
  ['driver','Ask Dot if she recognises the coins'],['june','Ask June why she needs to be there tonight']))==='driver'

 const clue=s.driver?
  "That's a tooth off the old change drum. Your mum gave it to the laundry girls for their raffle. I helped her carry it. Took two of us.":
  "It's my first Thursday on my own. My sister's taken the oven and gone. I'd like to know if I've still got customers down there before I sell the freezer."
 const next=s.driver?bus:shop
 s.page=(yield next(clue,
  ['book','Ask about the paperback in Dot’s coat'],['clock','Find out what a minute costs the driver']))==='book'

 const cost=s.page?
  "My boy's reading me a detective story over the phone. He stops at every full stop to ask if I've guessed. I get four minutes at the far end.":
  "A minute out of the four I get to phone my boy at the far end. Last night he spent two telling me which tooth was loose."
 const options=[['fare','Use both fares. Ride to the end of the line with June']]
 if(s.answer)options.push(['stop','Take Dot up on one minute at Salt Steps'])
 if(s.stock)options.push(['round','Let the bus go. Walk the old ice round with June'])
 const limit=s.answer?
  "I'll give you one if you want it. Doors stay shut at the wall. We can listen.":
  "I'll take you both to the terminus. I won't wait at a wall without a call."
 s.decision=yield bus(cost+' '+limit,...options)
}

export function chime78(echo,log=[]){
 if(!Array.isArray(log)||log.length>7)return null
 if(echo?.done!==true)return log.length?null:{
  open:false,done:false,row:null,place:null,label:'',decision:null,carried:false}
 const {decision:prior,method}=echo
 if(typeof prior!=='string'||!Object.hasOwn(orders,prior))return null
 const key=prior==='pocket'&&method===undefined?'none':method
 if(typeof key!=='string'||!Object.hasOwn(orders[prior],key)||(prior==='pocket'&&method!==undefined))return null
 const s={open:true,prior,chapter:chimeTitle78,decision:null,carried:false}
 if(method!==undefined&&prior!=='counter')s.method=method
 const it=exchange(s,orders[prior][key])
 let next=it.next()
 for(const id of log){
  if(next.done||!next.value.choices.some(([key])=>key===id))return null
  next=it.next(id)
 }
 s.done=next.done
 s.row=next.value??null
 s.place=s.carried?'booth76':'tray72'
 s.label=s.done?labels[s.decision]:s.carried?'Low Tide · Sweet counter':'The Exchange · Breakfast hatch · N2'
 return s
}

export function imprint78(page,site){
 if(!page?.open||!chimeSites78.includes(site))return ''
 const p=page,up=site==='tray72'
 if(!p.done){
  if(up)return p.carried?(p.stock?
   "An empty cream tin. A wet rectangle on the shelf where six lemon ices used to be.":
   "The clip is empty. Six lemon ices are buried in salt under the lid."):
   p.answer?"The bell trembles after the line goes quiet. There's a flat spot on the hammer.":"A cream tin at the end of the pass. Under the lid a coin is held tight by a spring."
  return p.carried?"Two coins under the blue lid. The nicks meet in a perfect V.":"The blue tin has a bicycle bell on it. A coin glints under the rim."
 }
 switch(p.decision){
  case 'leave':return up?
   "The cream lid is shut. One fare remains in the clip. A tea towel keeps the hammer still.":
   "The blue tin is shut, the coin still clipped in. June has written WALK HOME beside the takings."
  case 'fare':return up?
   "The cream tin stands open. Beside the empty clip, a ticket torn off at the terminus.":
   "Two singles in the open blue tin. "+(p.stock?"Six tubs gone soft. ":"Six still cold upstairs. ")+(p.page?
    "Dot got the whole chapter. Her boy's bet a lemon ice on the postman.":
    "Dot had all four minutes. June came back with the number of a second-hand oven.")
  case 'stop':return up?
   "The cream tin is shut, bell upright. White grit in the brass where the coin used to be.":
   "The blue bell stands over an empty clip. A square of light moved behind the air grille at Salt Steps. "+(p.page?
    "Dot missed the last page.":"Dot had three minutes. Her boy saved the loose tooth to show her.")
  case 'round':return up?
   "The cream tin is open. Six striped wrappers, rinsed flat under the spring. The fares went back in the washroom change dish.":
   "The blue tin is open. "+(p.driver?
    "Four paid, two melted. One striped wrapper has a raffle number from a draw next Thursday.":
    "Two paid, four melted. A striped wrapper carries a standing order for six, in her sister's hand.")
  default:return ''
 }
}
