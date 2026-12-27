// The Sounding Line. Numeric choice order is part of the UE checkpoint format.
export const soundingTitle81='The Sounding Line'
export const soundingSites81=['grace81','anna81','listen81']
export const soundingStops81={
 grace81:['East Steps · Grace Palmer',98.2,15.3,0],
 anna81:['East Steps · Anna Palmer',100.15,15.3,0],
 listen81:['East Quay · Listening post',156,22.45,0]
}
export const bands81=['KEEL','BELL','VOICE']
export const signalEnds81=['along','out','relay','silent']
const bandKeys=['keel','bell','voice']
const titles=['FENDER TO STONE','OFF THE WALL','A LIGHT IN THE WINDOW','AFTER THE STATIC']
const approach={
 uncut:"Rowan brought a sealed envelope in for a stamp. I held it to the lamp. Couldn't see a thing. First time I've ever been pleased with the thickness of my paper.",
 mend:"Your two receipts came in for a repair. Beautiful stitch. Neither of them would let me shorten the thread. They wanted to be able to sit opposite each other.",
 post:"I put the time of the tea round on Rowan's notice. At half past four on the last Sunday, I served her two cups with one saucer.",
 pocket:"Rowan brought me a loan slip with your name on it. She wants a witness when you give it back. You can keep your hands in your pockets. I know what she means."
}
const intercept=[
 "Three thumps below the water. The pump starts up. The launch hasn't touched the wall.",
 "Two bright strikes and one little clink. You can hear the clapper roll back into its cup.",
 "Someone breathes down the speaking tube. Cloth drags over the grille. A small hard object falls and spins."
]
const aligned=[
 "The first two knocks are fenders. The third comes from a shoe on the quay. The launch was still a yard out.",
 "That last clink comes twice. A spoon hitting the same crack in a cup. Someone takes it away before the bell dies.",
 "The sound of cloth falls away. A girl whispers into the tube, “Take your time. She's still here.”"
]
const pair={
 keelbell:"When the bell goes the pump is still running hard. The crew were holding the boat off the wall.",
 bellkeel:"The bell sounds first. The fenders answer from two different sides of the hull. They rang her in, then held her off.",
 keelvoice:"The hard object spins for the whole time the engine is in reverse. A loose coin would have walked across the deck. This one stays on shore.",
 voicekeel:"Under the cloth there's a shoe beating time against stone. The engine answers on the third knock.",
 bellvoice:"The last clink is very close to the voice. There's a teaspoon inside the speaking tube.",
 voicebell:"She stops breathing just as the spoon goes round the cup. The next two bells are a long way out."
}
export function cue81(n){
 return ['Three dull knocks. A low pump catches.','Two steel strikes. A thinner clink inside them.','Air in the tube. A brush of cloth. Something spins.'][n]||''
}

function* watch(p){
 const at=(i,actor,text,...choices)=>({place:soundingSites81[i],actor,text,choices})
 const grace=(text,...choices)=>at(0,'Grace Palmer',text,...choices)
 const anna=(text,...choices)=>at(1,'Anna Palmer',text,...choices)
 const dial=text=>({...at(2,'Launch Six · Shore pickup',text,
  ['keel','KEEL   /   Take the contact on the hull'],['bell','BELL   /   Take the arrival circuit'],['voice','VOICE   /   Take the speaking tube']),dial:true})
 const proof=p.prior==='uncut'?(p.rail?"She drew me a little loop in the dust on the counter. Said she remembered the rail.":"She traced a hand in the dust on the counter. I knew which piano she meant."):p.rail?"She brought me that last little loop from the rail. I put my thumb in it.":"She brought me the hand from the piano. I could tell you where the missing fingertip went."
 p.shoe=(yield grace(approach[p.prior]+' '+proof+" Rowan was wearing my right shoe when she came ashore.",
  ['shoe','“Why was she wearing your shoe?”'],['ink','“Would you put your name beside the date?”']))==='shoe'
 const answer=p.shoe?"I raised the heel on the right. Just enough to make the landing bell work. There was a treadle where the children lined up.":
  "I've put my name on enough pieces of paper for people I thought I was helping. Ask Anna what the landing bell meant."
 p.clock=(yield grace(answer+" One day somebody rang the bell but the boat didn't come in. That was the day the visitor clock stopped.",
  ['clock','“Did that make it a working day or a visit?”'],
  ['home','“Where were you when they counted the children?”']))==='clock'
 const paper=p.prior==='post'?"Your notice brought a man from the ferry company. I sent him for tea.":p.prior==='uncut'?
  "Rowan hasn't told me what's in that envelope. Don't tell me either.":"Rowan says you've got a good hand for small things."
 p.private=(yield anna((p.clock?"They counted Mum on shift and put Rowan down as a visitor. Put me down as a piece of freight.":"She was here, looking straight through the window. They sat us down by the rail in height order.")+' '+paper+' I was the one who lent Rowan the other shoe.',
  ['close','Pull the curtain between the benches. Let Anna finish'],
  ['open','Ask if Grace can stay and listen']))==='close'
 const trust=p.private?"Anna slips a brass pickup key into your palm. “You'll have to bring this back to me. Alone, please.”":
  "Anna nods. Grace switches the machine off. “There's an emergency key under the oil can. They never did change that lock.”"
 const order=p.rail?"On the rail there were six marks. There is only one arrival in the book.":"The hand on the piano was traced during a crossing. Which side of the water?"
 p.first=bandKeys.indexOf(yield dial(trust+' '+order+" At the end of the quay, Six is holding off the fenders. Take a pickup."))
 p.band=p.first
 const after=p.private?"A length of blue cotton has been wound round the key.":"There are two clean finger marks on the glass."
 p.second=bandKeys.indexOf(yield dial(intercept[p.first]+' '+after+" Keep the same contact to hear the quiet part. Another pickup will run against it on the same clock."))
 p.band=p.second
 p.same=p.first===p.second
 const finding=p.same?aligned[p.first]:pair[bandKeys[p.first]+bandKeys[p.second]]
 const why=p.same?"A narrow strip of wax comes off the stylus intact.":"The two tracks leave a brass-coloured seam where they meet."
 p.made=(yield at(2,'The sounding line',finding+' '+why,
  ['child','Mark the sound made by somebody on shore'],
  ['boat','Mark how long the crew held Six off the wall']))==='child'
 const tell=p.made?
  "We used to put a spoon in the mouth of the tube. You could hear the launch coming through your teeth. I liked that more than the ride.":
  "Four minutes. The pilot would let the wash go out and draw it in again. They took it out of her wages if the windows got wet."
 const signal=p.private?"Give me the key. I can tell by your face you heard me.":"Mum remembers the bell. Ask her who made the tea."
 p.ask=(yield anna(signal+' '+tell,
  ['wait','“Who asked the pilot to wait?”'],
  ['rent','“Where did the four minutes go on the sheet?”']))==='wait'
 const lost=p.ask?
  "“I did,” Anna says. “I wanted one Sunday when she came to fetch me and I was there to be fetched.”":
  "“Lunch,” Anna says. “I bought Mum four minutes of lunch on every crossing. I hadn't figured out she'd have to eat alone.”"
 const memory=p.shoe?"Grace takes a cork lift out of her shoe. A child's tooth has left a little dent in it.":
  "Grace takes her pencil out from behind her ear. There's a flat blue mark on her temple."
 const sound=p.first===2||p.second===2?"“I never knew you went down to the tube.”":"“I thought the spoon was for me.”"
 p.tell=(yield grace(lost+' '+memory+' '+sound,
  ['consent','Let Anna choose what to put on the harbour line'],
  ['shift','Ask Grace for the pilot’s lost wages instead']))==='consent'
 const permission=p.tell?
  p.private?"Anna writes it on the back of a ticket. “Say a child asked her to wait. Leave my name out. I can live with being a child for one afternoon.”":
  "“Tell her Anna Palmer says she can come in now.” Anna tries it again. Grace tries with her. Both of them start to laugh.":
  "Grace lays out four coins, one for each minute. “She can have them whenever she's ready.” One has a hole in it."
 const carry=p.prior==='uncut'?"A sealed envelope is waiting in the rail box.":
  p.prior==='post'?"Two people have come to the rail with cups.":p.prior==='mend'?"Someone has tied two cups together by their handles.":"Under the key there's a receipt due on Sunday."
 const options=[['along','Bring Six alongside. Meet the pilot without a record'],['out','Keep Six off the wall until the women arrive']]
 if(p.tell)options.push(['relay',p.private?'Signal the delay. Leave the child unnamed':'Flash Anna’s message to the wheelhouse'])
 if(!p.tell||p.prior==='uncut'||p.prior==='pocket')options.push(['silent','Blank the shore pickup. Keep the four minutes private'])
 p.decision=yield at(2,'The pilot on Six',permission+' '+carry+' The radio cracks. “Shore, can I have my hand back? It’s been on this lever since half past.”',...options)
}

export function sounding81(before,log=[]){
 if(!Array.isArray(log)||log.length>9)return null
 if(before?.done!==true)return log.length?null:{open:false,done:false,row:null,place:null,band:0,label:'',decision:null}
 if(!Object.hasOwn(approach,before.decision)||!['tray72','piano72'].includes(before.first))return null
 const p={chapter:soundingTitle81,open:true,prior:before.decision,rail:before.first==='tray72',band:0,decision:null}
 const steps=watch(p)
 let row=steps.next()
 for(const answer of log){
  if(row.done||!row.value.choices.some(([id])=>id===answer))return null
  row=steps.next(answer)
 }
 p.done=row.done;p.row=row.value??null;p.place=p.row?.place??'listen81'
 p.label=p.done?titles[signalEnds81.indexOf(p.decision)]:soundingStops81[p.place][0]
 return p
}
export function wake81(p,site){
 if(!p?.open||!soundingSites81.includes(site))return ''
 const i=soundingSites81.indexOf(site)
 if(!p.done)return [
  p.private?"The curtain twitches each time Grace draws the thread tight.":"A repair ticket with a tide mark running across the price.",
  p.first!==undefined?"Anna has made a place beside her on the bench.":"A teaspoon sticking out of a spool of cotton.",
  p.second!==undefined?(p.same?aligned[p.second]:pair[bandKeys[p.first]+bandKeys[p.second]]):
   p.first!==undefined?intercept[p.first]:"The lever is sprung. A white handprint on the glass lines up with the light in the wheelhouse."
 ][i]
 const piece=p.same?"A thin curl of wax lies on the windowsill.":"Two brass tracks meet under the glass."
 const trace=p.private?"The ticket still has no name on it.":"Anna has signed in the space for a pilot."
 return {
  along:["Grace has taken the lift out of her other shoe. For the first time the rows of nails are level.",
   "A child's place on the bench is empty. Anna has gone to meet Six, carrying a cup by the rim.",
   "Six leans into the wet fenders. A woman steps across with a teaspoon in her pocket. “I can give you one of the Sundays,” she says. “You'll have to find the other five.”"],
  out:["Grace is on the threshold, testing her right foot on the bell plate. There's no wire under it any more.",
   "Two coats have gone from the rack. A sheet of paper pinned to the door reads BACK IN FOUR MINUTES.",
   "A second light comes on in the wheelhouse, further out. The engine keeps the bow to the rain. "+piece],
  relay:["The window flashes amber. Grace counts the answer on her fingers and goes back to the second shoe.",
   "Anna turns the boot to face the water. "+trace,
   "A lamp on Six answers, goes dark for a breath and answers again. Under the glass somebody has set the clock back four minutes. "+piece],
  silent:[p.tell?"Grace has taken the receiver off the hook and turned on the sewing machine.":"Four coins on the needle plate. Grace has tied the one with the hole to a length of thread.",
   "The teaspoon is still warm. Anna's hand closes round yours when you try to give it back.",
   "The deck light is out. In the quiet the water takes the slack out of a rope. Nothing on the shore reel but four minutes of unmarked wax."]
 }[p.decision][i]
}
