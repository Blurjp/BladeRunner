// The Night Visitor. One open search in the apartment. Looking at either room
// is free. A physical action determines the order in which memories surface.
export const title83='The Night Visitor'
export const sites83=['threshold83','clock83','pot83','chair83']
export const stops83={
 threshold83:['East Quay · No. 12 · Entry bell',139,13.61,0],
 clock83:['No. 12 · Bedside alarm',136,17.16,0],
 pot83:['No. 12 · Kitchen window',142,17.16,0],
 chair83:['No. 12 · Reading chair',139,20.27,0]
}
export const times83=['01:54','02:00','02:06']
export const visits83=['light','street','pair','rest']
const receipts=['LEAVE A LIGHT','ON THE LANDING','TWO DOOR KEYS','TILL MORNING']
const dials=['early','hour','late']
const intake={
 deliver:['Iris Ward · Night visitor',"Eli? Mind the latch. My sleeve's still in it. I've been here three minutes with the key in my hand and he won't let me turn the big light on. My next door is due in three."],
 return:['Marnie Cole · Entry phone',"He's on the landing in his socks. I took the long way home and he thought the boat had left with me on it. I said I'd be here at two. Tell him what time it is, will you?"],
 hold:['Daniel Cole · Entry phone',"The hearing's at nine. My daughter is upstairs trading tomorrow away on the radio. I've put my good trousers under the cushion for a crease. Don't sit there."],
 copy:['Edith Vale · Neighbour',"Come in sideways. That's how far the chain goes. Daniel gave me Tuesdays. At one minute to two I was still downstairs, standing by my own door in my coat. I can't seem to start."]
}
const punched=[
 "A key on a blue string hangs inside the letter slot. You know the dent halfway down the blade.",
 "A pair of ink marks on the door line up with the two stamps you separated.",
 "There is still a space under Daniel's name. The first M is in the same heavy hand you saw at the desk."
]
const hands=[
 "A faint tick starts in the wall before the hammer lifts.",
 "The hammer catches a little dent in the bell.",
 "The hammer misses. The button under the clock clicks."
]
export function glint83(index){return hands[index]||''}
const strike=[
 "At 1.54 a second alarm answers through the pipe. A full six minutes before the visit.",
 "At two the bell gives a single dull note. Someone has sewn felt round the clapper.",
 "At 2.06 the spring releases a switch under the clock. The hall light next door goes out."
]
const soil=[
 "The water sinks straight through. The sound of it carries down the copper pipe. A woman two floors below calls up, “That's enough, Danny.”",
 "There is a second saucer underneath. It holds a brass key with 14 filed into the bow. The earth it came out of is quite dry."
]
const notes=[
 "Two alarm clocks in adjoining flats are set precisely six minutes apart.",
 "There is a brown thread hanging from the mute on the bell.",
 "The spring is wired into a push switch for the next landing."
]
const response={
 deliver:"Iris turns her wrist so the face of her watch is against her skin. “If I stay with him, I lose the fare to the next address. Does he know that?”",
 return:"Marnie pulls her coat round his shoulders. “I could have gone a hundred miles by now. He hasn't asked me once how far it was.”",
 hold:"Daniel smooths a trouser leg. “I can do the speaking tomorrow. If she comes with me they'll ask her everything. Even my name.”",
 copy:"Edith is still in her coat. “My boy was in Fourteen for a year. I used to bring the post up and leave it at the bottom of his door. You can put anything under there.”"
}
const standing={
 deliver:"Iris leaves her own address in the margin of the form.",
 return:"Marnie has put a clean pair of socks on the radiator.",
 hold:"The hearing notice has been folded into a paper boat.",
 copy:"Edith's coat hangs on the hook beside Daniel's."
}
const row=(place,actor,text,choices,dial=false)=>({place,actor,text,choices,dial})
function evidence(p){
 const clock=row('clock83','Daniel’s alarm',p.wet===undefined?
  "A cotton thread runs down the clock foot and through the skirting. The alarm hand can move three notches. Try the spring before letting it ring.":
  soil[p.wet?0:1]+" The clock has three stops. One of them keeps the light on.",
  [['early','01:54   /   Let the spring go before the visit'],['hour','02:00   /   Ring on the hour'],['late','02:06   /   Test the end of the visit']],true)
 const pot=row('pot83','Kitchen window',p.slot<0?
  "Three shoots sit in a tea tin. A pool of water in the saucer, a clean circle in the earth. The stem of the smallest cutting has a length of cotton tied to it.":
  strike[p.slot]+" Under the sill, a tea tin rocks on a stack of saucers.",
  [['water','Pour the saucer back into the tin'],['lift','Lift the tin by its dry rim']])
 if(p.slot>=0)return [pot]
 if(p.wet!==undefined)return [clock]
 return p.named?[pot,clock]:[clock,pot]
}
function* visit(p){
 const [actor,hello]=intake[p.prior]
 const entry=(actor,line,options)=>[row('threshold83',actor,line,options)]
 const chair=(actor,line,options)=>[row('chair83',actor,line,options)]
 p.named=(yield entry(actor,hello+' '+punched[p.punch-1],
  [['name','Ring once. Say your own name into the grille'],['wait','Stand by the door until Daniel says yours']]))==='name'
 for(let i=0;i<2;i++){
  const k=yield evidence(p)
  if(i===0)p.clockFirst=dials.includes(k)
  if(dials.includes(k))p.slot=dials.indexOf(k)
  else p.wet=k==='water'
 }
 const finding=p.clockFirst?soil[p.wet?0:1]:strike[p.slot]
 const detail=p.named?"“I knew it was you. You're the only one round here who still introduces himself.”":"“I said your name because I could see your reflection in the dial. Thought you'd like to know it was clean.”"
 p.show=(yield chair('Daniel Cole',finding+' '+detail+" Under the lip of the seat a visit card reads IN 02:00, OUT 02:06. Another number shows through.",
  [['turn','Ease the card out without lifting the cushion'],['sit','Sit on the arm. Ask him about Fourteen']]))==='turn'
 const face=p.show?"The visit at Fourteen begins at 1.54. SAME VISITOR. The signature on both lines is D. COLE.":"“My first job was the man in Fourteen. My last one too. Edith likes to see the two numbers together before she'll lend a key.”"
 const proof=p.wet?"“Edith watered those things for him. After he went she kept doing it. A week later I bought a tin and put it on the pipe.”":
  "“That's the key he gave me. It opens both doors. I had to file the number in so I'd know which side I was coming from.”"
 p.invite=(yield chair('Daniel Cole',face+' '+proof,
  [['invite','Ask him to call Edith up to the speaker'],['quiet','Keep the two signatures between you']]))==='invite'
 const reply=p.invite?
  (p.prior==='copy'?"Edith leans in.":"Edith answers through the pipe.")+" “He had six minutes to tell my son he was coming back tomorrow. You try saying that when you've got your hand on a door.”":
  "“They ring me in at two,” Daniel says. “Some nights I go next door first. Nobody wants to make the trip back from Fourteen on their own.”"
 const trace=p.private?"The outer speaker is off. The rest of the landing can't hear you.":"A bell repeats the last word in the stairwell. A little red light says SHARED."
 p.inside=(yield entry('The landing',reply+' '+trace,
  [['inside',p.private?'Leave the handset in Daniel’s hands':'Disconnect the stairwell speaker and give him the handset'],
   ['hall','Open the channel. Let the other flats hear the clock']]))==='inside'
 const linked=p.show||!p.wet||p.slot===0
 const joint=p.invite&&p.inside&&linked
 const key=p.wet?"Daniel takes a key out of the wet saucer.":"Daniel turns the key over in his palm."
 const offer=p.invite&&p.inside&&!linked?" Edith wants something with both numbers on it. She can't risk another mark on the wrong door.":joint?" Edith offers her own spare. “Only for the way back.”":p.invite?" Edith takes her thumb off the switch.":" He waits for you to put it somewhere."
 const choices=[['light','Leave the key under the reading lamp. Stay till the next call'],
  ['street','Put it under the tin. Walk the visitor to Fourteen']]
 if(joint)choices.push(['pair','Hang both keys by the bell. Let them sign each other home'])
 choices.push(['rest','Stop the alarm. Take the first watch yourself'])
 p.decision=yield entry('Six minutes',response[p.prior]+' '+key+offer,choices)
}
export function visitor83(before,log=[]){
 if(!Array.isArray(log)||log.length>7)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||typeof before.decision!=='string'||!Object.hasOwn(intake,before.decision)||![1,2,3].includes(before.pocket)||typeof before.private!=='boolean')return null
 const p={open:true,prior:before.decision,punch:before.pocket,private:before.private,decision:null,slot:-1}
 const walk=visit(p)
 let r=walk.next()
 for(const k of log){
  if(r.done||!r.value.some(x=>x.choices.some(([id])=>id===k)))return null
  r=walk.next(k)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'threshold83'
 p.label=p.done?receipts[visits83.indexOf(p.decision)]:p.rows.length===2?'No. 12 · Search both rooms':stops83[p.place][0]
 return p
}
export function trace83(p,site){
 if(!p?.open||!sites83.includes(site))return ''
 const i=sites83.indexOf(site)
 if(!p.done)return [
  p.named===undefined?punched[p.punch-1]:"The inner latch is open. The bell is still warm.",
  p.slot<0?"The alarm has been wound all the way back.":notes[p.slot],
  p.wet===undefined?"A tea tin and a saucer in the kitchen window.":soil[p.wet?0:1],
  p.show===undefined?"The corner of a pink card just shows under the seat.":"The carbon goes through two addresses, six minutes apart."
 ][i]
 const after=standing[p.prior]
 return {
  light:["The next call comes seven minutes late. No one asks to have the seven minutes back. "+after,"A moth has settled in the felt hood on the bell.","One of the cuttings has come out by the roots. Someone has put it in a clean glass.","In the warm pool of light Daniel's hand is on the key. You stay until the skin below his watch goes pink again."],
  street:["The landing light runs ahead of you, one flat at a time. "+after,"The alarm is still running. A second hand is moving behind the paper face.","A key under the tin. A clean patch on the sill where another tin used to stand.","From here the chair looks straight into the dark glass of Fourteen. There is a strip of light under the door."],
  pair:["Two keys knock gently against each other. "+after,"The clock is still six minutes fast. Edith likes having time to put her coat on.","A second plant pot on the sill. The label says FOR THE WAY BACK.","In the box for the visiting officer there are two sets of initials. Somebody has drawn a line around both."],
  rest:["You put your name in the night book. At 2.06 you hear the lift go past without stopping. "+after,"The alarm has been stopped with a key. In the light over the bed, the minute hand casts two shadows.","A damp ring on the counter, exactly the size of the base of the alarm clock.","A grey coat has been folded into the seat. Someone has saved you the warm side."]
 }[p.decision][i]
}
