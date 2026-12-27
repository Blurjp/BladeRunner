// The Return Half. The booking is for a public western. Neither the
// school print nor the old ticket is used again. Keep the call line intact.
export const echoSites77=['piano72','booth76']
export const echoEndings77=['pocket','counter','pair','rows']
export const echoTitle77='The Return Half'
const labels={pocket:'IN HIS TIME',counter:'ONE ADULT',pair:'TWO GUESTS',rows:'ON TRIAL'}
const shifts={
 name:"I've got a lesson across town. Two buses each way.",
 delay:"My week on the rota ends on Friday. He still thinks I'm on next week.",
 erase:"First pay packet in my pocket. I've been waiting to spend it on him.",
 share:"The panel hasn't given me a time. I can't even tell him which bus to catch."
}
const light={
 show:"He told me about the man who got up to fetch his partner.",
 mask:"He drew four boots on the back of my shopping list.",
 quiet:"He sat beside me at breakfast and timed four minutes on his watch."
}

function* conversation(s){
 const upstairs=(text,...choices)=>({place:'piano72',actor:'Gabriel Vega',text,choices})
 const atTill=(text,...choices)=>({place:'booth76',actor:'Miles Vega',text,choices})
 const first=yield upstairs(
  "Gabriel Vega. Miles is my boy. Ruth lent me this stool. Mind the tin of punchings. I've put a deposit on the two o'clock western. Read me what they've put on the other half?",
  ['edge','Feel along the perforation with him'],['print','Read the fare out loud'])
 s.touch=first==='edge'
 const slip=s.touch?
  "Same little half moon on both ends. I had to ask the girl which was mine. She said, ‘The other one’s for your carer.’":
  "ONE ADULT. CARER FREE. I said my son might like to come. I must have missed the bit where I gave him a job."
 const old=s.stayed?"He said you stayed till the lights came up. I'm glad somebody did.":
  "I'm keeping that half he saved me for my fridge."
 const question=yield upstairs(slip+' '+old,
  ['hands',s.personal?'Ask about the question he puts to Miles every morning':'Ask what they talk about over breakfast'],
  ['ticket','Ask who used to buy the tickets'])
 s.hands=question==='hands'
 const memory=s.hands?
  "I ask what he's done with his hands. Yesterday he put them under the table. I used to fit lifts. I thought I was asking how his day went.":
  "He bought my ticket once. Eleven years old. Counted the money out in fives. He wouldn't let me treat him to an ice either."
 const half=yield upstairs(memory+" Try my cut. One hole pays. Two get asked. I'm paying. Which end is his?",
  ['one','Slide the single hole towards Miles'],['two','Give him the end with two holes'])
 s.tested=half==='two'
 const cut=s.tested?
  "That's it. He's my guest. He can turn me down. When he was little he'd sooner have died than spend an afternoon with me. I miss him saying no.":
  "You've sent him the bill. There. I've clipped the guest corner. I spent thirty years fitting buttons you could tell apart in the dark. I should've tried this on somebody sooner."
 const purpose=yield upstairs(cut,
  ['invite','Ask what he wants to say to Miles'],
  ['trial',s.tested?'Ask if the box office can try his cut':'Ask if the booth can test the clipped corner'])
 s.private=purpose==='invite'
 const request=s.private?
  "Write this on the back. ‘Come and see the worst horse in pictures.’ He'll know the one. See if he wants the seat. If he doesn't, put me down for one on the aisle.":
  "They can try my pattern for one matinee. Keep my name off it. If they use it, they'll need my spare half for the punch. Put me down for one on the aisle either way."
 const pass=yield upstairs(request,
  ['pocket','Leave him the choice of when to go down'],
  ['carry',s.private?'Take the invitation to Miles':'Take the pattern to Low Tide without a name'])
 if(pass==='pocket'){
  s.decision='pocket'
  return
 }
 s.carried=true
 const handoff=s.private?
  "That horse. Every time they cut to a close-up it's a different colour. We used to count them.":
  (s.tested?"One to pay, two to invite. Someone's tried this out.":"That clipped corner saves me counting. Whoever made this changed their mind halfway through.")
 const aside=s.private?shifts[s.prior]:s.asked?
  "One matinee, then I give it back. I can put that in writing.":
  "If I cut the stack now the night cashier gets stuck with it. I'll need a way to stop after one show."
 const next=yield atTill(handoff+' '+aside,...(s.private?
  [['date','Ask which show he could make'],['open','Give him a pencil. Leave the date open']]:
  [['till','Let people ask for a cut at the till'],['usher','Offer the two cuts at the door, away from the queue']]))
 s.method=next
 const answer=s.private?
  (next==='date'?
   "Saturday at two. I'll ask for a swap. Can you put my name on the hold? If he gets there first I want him to know I said yes.":
   "‘Only if I can buy the ices.’ There. Two places, any day he likes. I'd quite like to hear him laugh when he gets that.") :
  (next==='till'?
   "At the till I can do it myself. People will have to ask in front of the queue. Or I can issue the single and return the spare.":
   "I'll take the first ten at the door. They'll have to close the sweet counter while I'm out there. Or I can leave the spare intact and just book the aisle.")
 const own=s.private?(s.credit?
  "That credit took all night. I could tell him this myself.":
  "If I call him myself, we'll sort the other seat between us."):''
 s.decision=yield atTill(answer+(own?' '+own:''),
  ['counter',s.private?'Book his aisle seat. Let Miles call him himself':'Book one adult. Return the uncut spare'],
  s.private?['pair',next==='date'?'Hold two seats for Saturday, pending a swap':'Hold two undated places. Keep the reply with them']:
   ['rows',next==='till'?'Try the cut on request for one matinee':'Give Miles the pattern for the first ten at the door'])
}

export function echo77(house,log=[]){
 if(!Array.isArray(log)||log.length>7)return null
 if(house?.done!==true)return log.length?null:{open:false,done:false,row:null,place:null,label:'',decision:null,carried:false}
 if(!['name','delay','erase','share'].includes(house.prior)||!['show','mask','quiet'].includes(house.decision)||
   !['personal','asked','credit','stayed'].every(k=>typeof house[k]==='boolean'))return null
 if(house.decision==='show'&&!house.asked)return null
 if(house.track!==undefined&&(!['wide','crop','blank'].includes(house.track)||
   (house.decision==='show'&&house.track!=='wide')||(house.decision==='mask'&&house.track==='blank')))return null
 const {prior,personal,asked,credit,stayed}=house
 const s={open:true,prior,personal,asked,credit,stayed,screening:house.decision,
  decision:null,carried:false,chapter:echoTitle77}
 const it=conversation(s)
 let step=it.next()
 for(const key of log){
  if(step.done||!step.value.choices.some(([id])=>id===key))return null
  step=it.next(key)
 }
 s.done=step.done
 s.row=step.value??null
 s.place=s.carried?'booth76':'piano72'
 s.label=s.done?labels[s.decision]:s.carried?'Low Tide Cinema · Miles Vega':'Salt Terrace · Upright · S3'
 return s
}

export function imprint77(page,site){
 if(!page?.open||!echoSites77.includes(site)||!Object.hasOwn(light,page.screening))return ''
 const p=page,bench=site==='piano72'
 const corner=p.tested===false?' The guest corner is clipped.':''
 const mark=p.touch?' A thumb has burnished the edge.':' The fare has been crossed out in pencil.'
 if(!p.done){
  if(bench){
   if(p.carried)return "A row of cream punchings on the piano stool. The blue half has gone downstairs."+corner
   if(p.private!==undefined)return (p.private?
    "A horse drawn in pencil across a cream ticket and a blue one. Its back legs are much too short.":
    "Gabriel has rubbed his name off a trial ticket. Two holes catch the strip of window light.")+corner
   return "Gabriel feeds cream card into an old punch. “"+light[p.screening]+"”"
  }
  if(!p.carried)return "A blue strip under the grille. The printer has left a space the width of a seat number."
  if(p.method==='open'||p.method==='date')return "Miles has drawn the other half of a horse. Its tail reaches all the way to the price box."
  return p.private?"A pencilled invitation sits under Miles's hand.":"An unsigned pattern under the grille. One matinee only."+corner
 }
 switch(p.decision){
  case 'pocket':return bench?
   "One folded cream card on the bench. Gabriel has tucked "+(p.private?'the invitation':'the pattern')+" inside his coat."+corner+mark:
   "The blue strip runs unbroken beneath the grille. The two o'clock booking is still in pencil."
  case 'counter':return bench?
   "A cream strip lies flat on the stool. One circle of daylight falls through it onto the wood."+corner+mark:
   p.private?"ONE ADULT. A single blue stub by the receiver. Miles has wound the cord around his hand, waiting for an answer.":
    "ONE ADULT. A single blue stub in the tray. The spare half has gone back upstairs, uncut."
  case 'pair':return bench?
   "Two holes in the cream card. "+(p.hands?"Gabriel has tried out a question on the back. How was your day?":"Two stacks of five pennies pin it to the stool. One ice each.")+corner:
   p.method==='date'?"Two holes in a blue hold slip. SATURDAY 2 PM. Beside it, a request to swap shifts, waiting for a signature.":
    "Two holes in a blue ticket. No date. In the space for the price, a drawing of two ices."
  case 'rows':return bench?
   "Three staggered holes on the bench copy. The third is a misfire. Gabriel has circled it."+corner+mark:
   p.method==='till'?"Three staggered holes under the grille. ONE SHOW ONLY. The first customer has pushed the sample across without saying a word.":
    "Three staggered holes on the blue test strip. Ten tickets gone. The shutter on the sweet counter is halfway up again."
  default:return ''
 }
}
