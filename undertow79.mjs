// The Tooth That Slips. The street entrance serves the public washhouse.
// The bus entrance remains bricked up. The blue lamp looks across the room.
export const sites79=['gallery79','chute79']
export const outcomes79=['still','call','carry','flood']
export const title79='The Tooth That Slips'
const dial=['coin','hem','eye']
const final={
 still:['DARK GLASS',0],
 call:['SECOND HELPING',0],
 carry:['THE NEAR SIDE',1],
 flood:['FULL BEAM',2]
}

function arrival(p){
 switch(p.prior){
  case 'leave':return "Both fares still in the clips. Good. You don't have to take the bus to get here after all."
  case 'fare':return p.book?
   "Dot's boy has his money on the postman. I've still got three chapters to go. You went all the way to the terminus with my sister.":
   "You went right to the terminus. June left me a message about a second-hand oven. Funny thing to do when you're trying to sell a freezer."
  case 'stop':return p.book?
   "That square of light you saw from the bus was mine. Dot missed the last page for it. I owe her a phone call.":
   "That was my light in the bricks. Dot gave us a minute. Her boy's been carrying a tooth round in a matchbox to show her."
  case 'round':return p.driver?
   "I've got four lots of change and a puddle where the last two should be. The striped wrapper gets you in. We do the draw here on Thursdays.":
   "Yes, that's my writing on the wrapper. Six a week. I know we only sold two. Give me time."
 }
}

const exposures=[
 "The bad tooth catches. A coin fills the little circle. Behind it, the cream bus at the ferry steps. The coin turns. The bus stays perfectly still.",
 "Blue light comes through the lining of a coat. ELI, in chain stitch. Behind the stitching, the open door of the cream bus. Someone has let that sleeve down twice.",
 "Six little photographs of the cream bus go by. In each one a different face at the door. In each one the same small woollen hand, suspended above the step."
]
const focus=[
 "The coin comes up sharp. Its nick fits the brass catch on your side of the drum.",
 "The two seams line up. The sleeve is inside out. A small cuff is caught between the lining and the glass.",
 "The six faces pass behind a woollen thumb. The knit looks like the glove at Station Six."
]

function* walk(p){
 const gallery=(actor,text,...choices)=>({place:'gallery79',actor,text,choices})
 const lena=(text,...choices)=>({place:'chute79',actor:'Lena Mercer',text,choices})
 const crank=text=>({...gallery('The change drum',text,
  ['coin','01   /   COIN'],['hem','02   /   HEM'],['eye','03   /   EYE']),crank:true})

 p.hook=(yield gallery('A voice in the tiles',arrival(p)+" Try putting a hand across that light. I want to see what it does with you.",
  ['hook','Hook your little finger under the brass lip'],
  ['flat','Lay your thumb flat across the slot']))==='hook'

 const moved=p.hook?"You found the little hook. Nobody ever looks under there.":"You covered the slot just as the shutter opened."
 p.bell=(yield lena(moved+" Lena Mercer. June's sister. That's my hand on the other end of the cord. Two quick ones, wait, then one.",
  ['bell','Ask why she keeps calling the bus to a wall'],
  ['oven','Ask about the oven she took from Low Tide']))==='bell'

 const reason=p.bell?
  "I leave the fares. One for June and one for whoever she wants to bring. If I call the shop she'll ask when I'm coming back.":
  "I paid for half that oven. It was the only half of anything I could lift. Here I bake the shells. She can sell me the ice. Nobody has to work for anybody."
 const drum=p.driver?"Dot was right about the raffle. I won the drum.":"I won Mum's change drum in a raffle."
 p.first=dial.indexOf(yield crank(reason+' '+drum+" Found a strip of glass inside. Try a window."))
 p.view=p.first

 // A second exposure can isolate the source of the hand, or the instant
 // at which the half-tooth fires. Neither establishes the child's name.
 p.shade=(yield lena(exposures[p.first]+" I can put a shutter between you and the glass, or we can run the pictures backwards.",
  ['shade','Slide the shutter across your own shadow'],
  ['reverse','Pull the cord against the ratchet']))==='shade'

 const test=p.shade?
  "Lena drops the shutter. Your shadow leaves the tiles. A much smaller one stays.":
  "The bus backs up the steps. A little hand opens before anyone boards."
 p.second=dial.indexOf(yield crank(test+" You chose "+dial[p.first].toUpperCase()+". Repeat it to focus the wall lamp. A different window frees one glass slide."))
 p.view=p.second
 p.aligned=p.first===p.second

 const action=p.hook?"Your little finger lifts a hidden trigger.":"Before the click your thumb finds a hidden trigger."
 const image=p.aligned?focus[p.second]:[
  "A slide drops against the stop. Through the coin, a child's glove rests on a shutter release.",
  "The slide comes loose. The name ELI is on the lining, close enough for the lens to touch it.",
  "Two views slide apart. Six passengers move away. A child's hand stays here, on the camera."
 ][p.second]
 p.claim=(yield gallery('The near side',image+' '+action+" The hand in the woollen glove has just done the same thing.",
  ['know','“I knew where that was. Before you asked.”'],
  ['doubt','“How many ways can you hold a thing like this?”']))==='know'

 const reply=p.claim?
  "You want to know what I saw? You used your other hand to keep the bell quiet. So did the kid.":
  "Two. I tried both. The child took the pictures from this side of the door. I used to count that glove as a passenger."
 const third=p.aligned?
  ['flood','Jam the crank. Throw the old crossing across the tiles']:
  ['carry','Lift out the loose slide. Keep the image for yourself']
 const cost=p.aligned?
  "You can wedge the lamp open. Costs me the Thursday draw. Would you stay for it?":
  "Take that one if you like. It'll leave a gap every sixth turn."
 p.decision=yield lena(reply+' '+cost,
  ['still','Close the grille. Leave Lena the darkroom'],
  ['call','Set the cord for June. Let Lena ask her in person'],third)
 p.view=final[p.decision][1]
}

export function undertow79(chime,log=[]){
 if(!Array.isArray(log)||log.length>7)return null
 if(chime?.done!==true)return log.length?null:{
  open:false,done:false,row:null,place:null,label:'',decision:null,view:0}
 const prior=chime.decision
 if(!['leave','fare','stop','round'].includes(prior))return null
 if(prior==='leave'?(chime.page!==undefined||chime.driver!==undefined):
    (typeof chime.page!=='boolean'||typeof chime.driver!=='boolean'))return null
 const p={chapter:title79,prior,open:true,decision:null,view:0,
   driver:chime.driver===true,book:chime.page===true}
 const it=walk(p)
 let step=it.next()
 for(const id of log){
  if(step.done||!step.value.choices.some(([key])=>key===id))return null
  step=it.next(id)
 }
 p.done=step.done
 p.row=step.value??null
 p.place=p.done?'chute79':p.row.place
 p.label=p.done?final[p.decision][0]:p.place==='gallery79'?'Salt Steps · Change drum':'Salt Steps · Laundry chute'
 return p
}

export function trace79(page,site){
 if(!page?.open||!sites79.includes(site))return ''
 const p=page,gallery=site==='gallery79'
 if(!p.done){
  if(gallery){
   if(p.second!==undefined)return p.aligned?
    "A sharp little glove rests against the brightest tile. The crank will almost stand up on its own.":
    "The lip of a glass slide has cleared the spring. It is the width of a child's thumb."
   if(p.first!==undefined)return exposures[p.first]
   return p.hook===undefined?"Three sight holes in a brass drum. The middle one has a thread of blue wool in it.":
    p.hook?"A shallow hook, rubbed smooth beneath the handle.":"A patch of light the shape of your thumb."
  }
  if(p.shade!==undefined)return p.shade?
   "The louvres cut off your shadow. The small fingers on the tiles still move.":
   "The cord winds the wrong way. Every sixth tooth slips under the pawl."
  return "A blue bulb behind enamel slats. Lemon zest and hot cotton. Someone in the next room is singing into their sleeve."
 }
 switch(p.decision){
  case 'still':return gallery?
   "The drum rests on COIN. No light at the far end of the barrel. The glass is all there.":
   "The grille is shut. Lena has hung a warm towel from the slack cord. A tray of pastry shells cools out of sight."
  case 'call':return gallery?
   "The COIN window blinks twice, then once. A second set of taps comes back through the pipe.":
   "The grille is open a crack. The cord goes tight. “June? It's me. I want to buy six. How much would you charge a stranger?”"
  case 'carry':return gallery?
   "The wheel turns past HEM. Every sixth click, a clean white gap. In your pocket, cold glass.":
   "The grille stands open. Lena has knotted the cord out of the way. The blue light finds a line of grit where the slide came out."
  case 'flood':return gallery?
   "The handle is wedged at EYE. In warm white light the bus fills the tiled wall. One small gloved hand lies across the lens.":
   "The grille is wide open, the cord slack. Lena has tipped the raffle balls into a mixing bowl. She hands you the first one."
  default:return ''
 }
}
