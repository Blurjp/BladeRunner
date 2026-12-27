import {endings75,stops75} from './works75.mjs'
// A private 35 mm print at the south end of the pier. The original ruling
// is a prerequisite, never a decision the new episode can rewrite.
export const stops76={
 booth76:['Low Tide Cinema · Miles Vega',-70,-15.75,0],
 reel76:['Low Tide · Projector',-74,-15.75,0],
 screen76:['Low Tide · Front row',-66,-15.75,0]
}
export const sites76=[...Object.keys(stops76),'desk75']
export const places76={...stops76,desk75:stops75.desk75}
export const cuts76=[
 ['wide','01   /   FULL GATE','Two figures reflected in the inspection mirror. A third hand holds a slate.'],
 ['crop','02   /   APERTURE','Only the floor and the brake linkage. Count the pairs of boots.'],
 ['blank','03   /   LEADER','No image. A row of short scratches in the sound strip, then four minutes of ticks.']
]
export const rulings76=['show','mask','quiet']
const rota={
 name:['IN REVIEW',"Iris got her year. They took Alma off the rota. Now there's nobody left to sign off my hours. You can keep that ticket. You're the first person who's come in today.",
 "Miles has swapped a shift for a lesson at another depot. The instructor wants to see the missing months in his own hand."],
 delay:['COVER',"I got the week. I've not told my dad it's only a week. He put my first shift on the fridge under a magnet from a town we've never been to.",
 "The rota still says seven days. In the margin Miles has written the number of the bus home after his last shift."],
 erase:['ON DUTY',"I've got the job. I went to let my trousers down this morning. There was a paper in the hem with Iris Bell's measurements on it.",
 "Miles keeps the job. A second pair of overalls is hanging next to his, still in the dry cleaner's bag."],
 share:['HELD',"They've asked Iris and Alma in separately. My start date's a blank square. I used to hate working here. Funny what you'll forgive a place that pays you on Fridays.",
 "The two hearings are still separate. The clerk has pencilled Miles in as a witness, on his own time."]
}
const leave=[
 "A stub of blue card under the grille offers a free matinee for anyone working the night shift.",
 "The take-up reel turns twice and stops. A length of clear film protects the first frame.",
 "Three seats. The leather is dark and soft where the two end seats have worn through.",
 "Alma has a complimentary ticket from the cinema. It admits the bearer and one guest."
]
const traces={
 show:['HOUSE FULL',"For the first time in a year the trainees see two women do the job. Halfway through, a man in the back row gets up and goes to fetch his partner.",
 "The print goes back in its tin. One screening in pencil. Miles rubs the word repeat off the lid.",
 "Two people in the mirror, one at the gate. The first trainee rewinds the moment the third hand enters.",
 "Alma kept her end of the bargain. Nobody took the print away. Inside her ticket, five names for the next joint lesson."],
 mask:['HALF LIGHT',"At the end a trainee asks if he can have someone in the car with him the first time. Nobody can tell him who did it first.",
 "An oval of black card leans against the gate. Miles has kept the part he cut out.",
 "The floor fills the screen. Four heels touch the paint. Somebody in the front row has pencilled in a fifth, where the viewer stands.",
 "Alma has made the same mask out of a cereal box. She'd like to know which way the black side goes."],
 quiet:['SOUND ONLY',"The light stays down. Four minutes is long enough for every person in the room to hear somebody else breathing. The school keeps its old solo lesson.",
 "A loop of clear leader now lives in its own small tin. On the lid, a line drawn through the word silence.",
 "The screen is dark. The timer turns the seats into a room of people waiting for a lift.",
 "Alma's free ticket has come back folded round the missing four minutes. It will fit under the mat in the car."]
}
export function imprint76(page,key){
 const i=sites76.indexOf(key)
 if(i<0)return ''
 if(!page?.open)return leave[i]
 if(page.done){
  const end=traces[page.decision]
  const seat=page.stayed?"Two ticket halves, punched together. Miles has left the seat next to him down.":"The second seat has sprung back. Miles has saved the unpunched half for his father."
  return end[1+i]+(i===0?'\n\n'+rota[page.prior][2]:i===2?' '+seat:i===3&&page.asked?' A second stub has her initials on it.':'')
 }
 if(i===0)return rota[page.prior][0]+" / M. VEGA. The second half of your ticket is still in his hand."
 if(i===1&&page.track)return cuts76.find(a=>a[0]===page.track)[2]
 if(i===2&&page.track)return page.track==='blank'?"An empty square of light. The clock on the wall has stopped.":"The loop returns to the same pair of boots every eleven seconds."
 if(i===3&&page.asked)return "Alma has made two small pencil crosses, one for herself and one for Iris. One screening. No copies."
 return leave[i]
}
function* screen(s){
 const say=(text,...choices)=>({place:'booth76',actor:'Miles Vega',text,choices})
 const front=(text,...choices)=>({place:'screen76',actor:'Front row',text,choices})
 const price=(text,...choices)=>({place:'desk75',actor:'Alma Price',text,choices})
 const start=yield say(rota[s.prior][1],
  ['work','Ask what the job means to him'],['stub','Read the small print on the ticket'])
 s.personal=start==='work'
 yield say(s.personal?
  "My dad used to fit lifts. He's losing his sight. Every morning he asks what I've done with my hands. I want to give him an answer he hasn't heard before.":
  "Free admission to Practical Test Six. The depot used to send the apprentices here. I still get their prints. Last night the one they meant to destroy came through.",
  ['thread','Offer to check the print with him'])
 const pick=yield {place:'reel76',actor:'The projection gate',editor:true,
  text:"One test print. Three ways to run it. Turn the wheel to inspect the strip before you decide what to thread.",
  choices:cuts76.map(([id,title])=>[id,title])}
 s.track=pick
 const find=pick==='wide'?"On the inspection mirror, under the grease, an apprentice has written HOLD THE DOOR FOR ME. Miles's hand comes in with the slate. He was there.":
  pick==='crop'?"One pair of boots keeps the brake down. Another pair slides into the picture, toes first. Off the edge of the frame someone says, Stay for the whole ride.":
  "A tiny click every second. Between two clicks a voice says, Stay for the whole ride. Miles takes a breath in exactly the same place."
 const route=yield front(find,['visit','Take the print number across the road to Alma'],['stay','Keep the print here. Hear Miles out first'])
 s.asked=route==='visit'
 if(s.asked){
  yield price(s.prior==='name'?"I haven't got my key. Still got my eyes. Read me the number on the can.":
   s.prior==='share'?"The clerk said we mustn't compare statements. A lesson for the next intake is a different matter. Let me see the number.":
   "Six ten. I always wondered where that bit went. On the school print I get in alone and I get out alone.",
   ['read','Read out the number. Ask about a private screening'])
  yield price("Iris and I signed the back of the slate. One room of trainees, once. No copies. Tell Miles he can have his hand in the picture. He kept us company.",
   ['return','Carry their conditions back to Low Tide'])
 }
 const stand=yield say(s.asked?
  "They signed it? I spent a year telling myself I was the only one who'd been cut out. I held the slate. When I saw Alma sit down I put the camera on the floor.":
  "I was the boy with the slate. They paid me to cut out the wait. In the school version the whole ride lasts nine seconds. The first time I tried it alone I was sick all over my shoes.",
  ['credit','Ask Miles to put his own name on the edit'],['father','Ask what his father would hear in it'])
 s.credit=stand==='credit'
 const line=s.credit?
  "All right. If I put my name on it they'll know who made the first cut too. Will you stay until the lights come up?":
  (s.personal?"He'd know my voice.":"Dad can't see the screen any more.")+" He'd say the lift sounds wrong. It's the only one he ever rode where nobody asked him which floor."
 const choices=[]
 if(s.asked&&pick==='wide')choices.push(['show','Run the signed print once for the class. Keep everyone in view'])
 if(pick!=='blank')choices.push(['mask','Mask the mirror. Show only the work, without names'])
 choices.push(['quiet','Play the empty stretch. Let the class hear how long it takes'])
 s.decision=yield say(line,...choices)
 s.stayed=(yield front(traces[s.decision][1],['sit','Stay beside Miles through the last frame'],['save','Leave the other ticket for his father']))==='sit'
 yield say(s.stayed?(s.credit?
  s.decision==='quiet'?"I said my name out loud at the end. It sounded just like Dad answering the telephone.":
  "There. My name's the last thing on the screen. Hold on a minute. I'm trying to learn what it looks like.":
  "That's the first time anybody's stayed for the leader. Dad always said you can tell who's in a hurry by the sound of the seats going up."):
  (s.personal?"I'll bring Dad tomorrow. I'll tell him what I did with my hands.":"I'll keep it for Dad. He likes to be the one to tear the tickets.")+" I can describe it to him on the way here.",
  ['file','Return the ticket punch to the counter'])
}
export function house76(previous,log=[],wheel=0){
 if(!Array.isArray(log)||log.length>10||!Number.isInteger(wheel)||wheel<0||wheel>2)return null
 if(!previous?.done||!endings75.includes(previous.decision))
  return log.length||wheel?null:{open:false,done:false,row:null,place:null}
 const s={open:true,prior:previous.decision},it=screen(s)
 let step=it.next()
 for(const key of log){
  if(step.done||!step.value.choices.some(([id])=>id===key))return null
  step=it.next(key)
 }
 s.done=step.done;s.row=step.value??null
 if(!s.row?.editor&&wheel!==0)return null
 s.wheel=wheel
 s.place=s.done?'booth76':s.row.place
 s.label=s.done?traces[s.decision][0]:places76[s.place][0]
 s.preview=s.row?.editor?cuts76[wheel][0]:s.track
 return s
}
