// Dry Weight. The voice on the motor-house line belongs to Rosa Flint.
// An intervening visit can change the greeting, never an earlier promise.
const cast={68:'Eli',71:'Iris Ward',73:'Eddie Bell',74:'Nell Price',75:'June Price',76:'Rosa Flint'}
const lines={
 // Dry Room. The same bunk has had several occupants.
 pot:[68,'quiet','The plates are warm. Five places at the table. Somebody’s washed a sixth and put it back.'],
 bunks:[68,'curious','Four cuts on the top bunk. Four on the bottom. Whoever made them was left-handed.'],
 borrowed:[68,'hurt','I know that coat. I had to buy it in a hurry. The right sleeve was always too short.'],
 mark:[68,'quiet','Two little burns in the collar. I rested a soldering iron on it once, waiting for a call.'],
 sleeve:[68,'guarded','Someone’s let the sleeve out for me.'],
 found:[73,'work','That number you read me off the back of the lamp. Is it still on the coat?'],
 first:[73,'work','Eli, there’s a carbon behind the test lamp. Your crew number’s on it. Did you ever work over there?'],
 brass:[68,'quiet','The disc’s missing. There’s a little packet in the lining. Says twelve grams, Victoria plum.'],
 storeTip:[73,'plain','Try Stock and Scion. Next room along. Mrs Flint used to weigh us there before a race.'],
 // Stock and Scion. Weigh the sealed envelope against ordinary seed packs.
 seed:[68,'curious','Victoria plums. Last harvest before the water came in. Every packet says twelve grams.'],
 empty:[68,'guarded','There’s a coat inventory pinned to the scale. They’ve circled one in yellow. I’ll try the bunks.'],
 weigh:[68,'plain','Set the dial to zero. Let’s see how much the packet from my coat weighs.'],
 thirty:[68,'quiet','Thirty grams. That leaves eighteen to account for.'],
 heavy:[68,'curious','There’s something round in there, just the size of my old disc. The seal’s still good.'],
 cut:[68,'guarded','I can mend the lining. I’m opening it.'],
 number:[68,'hurt','My number. Someone’s worn the face smooth. There’s a nick in the edge where it goes into the lift.'],
 leave:[68,'quiet','If I break the seal she can say I put it in there. I’ll take it up as it is.'],
 ask:[73,'work','Take it to June at the grafting table. She knows who uses the motor room.'],
 // In the nursery
 firstVisit:[75,'warm','Would you put your hand under that cup? Just till I get the saucer.'],
 visitStay:[75,'tired','I’ve got forty-eight hours to get Mum her money back. I spent the first ten minutes looking for a clean spoon.'],
 visitBoat:[75,'plain','The others are down at the launch. I came up for the last tray. Five times now I’ve come up for the last tray.'],
 visitLease:[75,'warm','The woman with the paintbrush went and painted our number on the door. Had to look twice. It’s been years.'],
 flower:[75,'tender','Mum says you found a glass for the dahlia. She leaves the blind up so I can see it.'],
 tell:[75,'guarded','My address is in a drawer over there. I wish you’d asked first.'],
 honest:[75,'quiet','You told me about the copy when you rang. I’ve been thinking about that.'],
 private:[75,'quiet','I checked with Eddie. You kept our call off the reel. Thank you.'],
 cold:[75,'guarded','I remember your voice. You listened for a bit and went away.'],
 early:[75,'work','Try the yellow coat down in the Dry Room. Then weigh the packet. Bring it back sealed if you can.'],
 disc:[68,'curious','Do you know who’s wearing my coat?'],
 cup:[75,'plain','Rosa Flint. One of the swimming teachers. She sleeps in it when she takes the upper bunk.'],
 class:[68,'quiet','She used to sing the days of the week underwater. You’d go under to catch Wednesday.'],
 thursday:[75,'warm','Thursday. She always missed Wednesday.'],
 deep:[68,'hurt','I used to think I hadn’t stayed down long enough.'],
 history:[75,'guarded','Rosa was on the rescue lift the day the water came up. She ran it by hand till somebody came and took her off.'],
 spare:[75,'quiet','When they asked who let her into the motor house, she gave them a number. They took her classes away.'],
 time:[68,'guarded','How long?'],
 years:[75,'tired','She still goes to the pool on Thursdays. You can see the lesson board from the café.'],
 broken:[75,'hurt','You cut it open. Her union rep said to bring it sealed. We’ll need somebody who saw her there.'],
 sealed:[75,'tender','Good. That seam is dated. I watched the union man close it. He wrote down every gram.'],
 help:[75,'plain','The black phone beside the lift motor goes straight to Rosa. Give it time. She’s got to get her gloves off.'],
 // A working line, a question the player can choose not to answer.
 phone:[76,'wry','If you’re ringing about the lift, please give your floor and how many legs you have between you.'],
 hello:[68,'quiet','Mrs Flint? It’s Eli. I’m on six. Two legs.'],
 friend:[76,'warm','Big breath in. There you are. I could hear your teeth going from here.'],
 hurry:[68,'guarded','I want to know how my number got on that sheet.'],
 listen:[68,'tender','I can stay on the line. Take as long as you want.'],
 count:[76,'quiet','Monday. Tuesday. Thursday. Right. I’m here.'],
 clipped:[76,'hurt','Straight to business, then. Get yourself a pencil.'],
 basket:[76,'plain','I sent the cage up empty to get the children. They sent it back with a man curled up like a comma.'],
 who:[68,'curious','Who was he?'],
 me:[76,'tender','You kept apologising for dripping on my floor. There was a foot of water on it.'],
 memory:[68,'hurt','I remember sitting on the landing. Somebody gave me a dry pair of socks.'],
 lie:[76,'plain','You put your disc in my hand. You told me to keep going. Then you signed a report saying you’d ridden down alone.'],
 alone:[68,'guarded','I did. There was nobody in the cage with me.'],
 cost:[76,'quiet','That box means you worked the controls yourself. I spent two years trying to prove I’d been in the building.'],
 correct:[68,'tired','I can put that right.'],
 wish:[76,'hurt','I want my Thursday back. I don’t want my pupils called in to give evidence. They’ve had enough practice saying what happened.'],
 // A choice of whose testimony is on the record.
 openFile:[73,'work','They’ll take your correction, Eli. First thing they’ll do is ground you for a shift. Iris can take the wheel.'],
 evidence:[73,'plain','The seal will get Rosa a private hearing. They’ll hold the disc till it’s over. Could be months.'],
 noSeal:[73,'quiet','The envelope’s open. Without a witness, the only statement they’ll take tonight is yours.'],
 witness:[75,'guarded','That was my class in the cage. I’m old enough to speak for myself. Ask me in person.'],
 decide:[76,'quiet','I’m going to put the receiver down beside me. I can still hear you.'],
 amend:[68,'plain','Cross out “alone”. Put me down as the passenger. I gave Rosa the disc.'],
 cover:[71,'work','I’ve got your next watch. You can come up front. Keep your hands where I can see them.'],
 seal:[68,'plain','Send the packet to the union unopened. Put the hearing in Rosa’s name.'],
 wait:[76,'wry','I’d better find something to wear. You can have your coat back when I’ve finished with it.'],
 hold:[68,'quiet','I’ll leave the phone off the hook. I want to hear what June has to say.'],
 // Back at the grafting table
 adult:[75,'hurt','You two talk about the children in that cage as if we’re still in it.'],
 last:[75,'plain','I was the last one out of the cage. I stood on her foot till I could see which way was up.'],
 consent:[68,'quiet','If your name goes in, they can come here looking for you.'],
 rain:[75,'guarded','I know. I want to give evidence. I want my mother to hear about it from me.'],
 promise:[68,'tender','I’ll wait here while you call her.'],
 kettle:[74,'warm','June, love, I’m just taking the kettle off. Have you eaten?'],
 mum:[75,'hurt','Mum, I need you to put it back on. This might take a bit.'],
 coSign:[68,'plain','Take June’s statement with mine. Leave the rest of the class off it.'],
 filed:[76,'tender','Tell June I remember the pattern her shoe left. Little stars. All the way across my foot.'],
 // Aftermath
 bunkCoat:[68,'quiet','She hung the coat back up. There’s a safety pin in the right sleeve, exactly where my wrist is.'],
 bunkSeal:[68,'quiet','There’s a shirt pressed flat between the blankets. Thursday, in chalk, along one cuff.'],
 bunkBoth:[68,'quiet','Two plates drying side by side. One has a row of little stars painted round the edge.'],
 carbon:[73,'guarded','Eli, I pulled the next sheet out of the book. Your number’s on that one too.'],
 late:[68,'tired','Same lift?'],
 clock:[73,'quiet','It’s a different city. They’re an hour ahead of us. I’ve checked the clocks.']
}
const gestures={firstVisit:'offer',cup:'cup',thursday:'talk',years:'work',sealed:'point',adult:'heart',last:'listen',rain:'heart',mum:'cup'}
const shots={firstVisit:'offer',flower:'work',cup:'cup',thursday:'portrait',years:'work',sealed:'work',mum:'cup',last:'listen',promise:'wide'}
const script=Object.fromEntries(Object.entries(lines).map(([at,[actor,emotion,text]])=>[at,{at,actor,emotion,text,speaker:cast[actor],gesture:gestures[at]||'talk',shot:shots[at]}]))
export const script53=()=>Object.values(script)
export const line53=x=>x&&Object.hasOwn(script,x.at)?script[x.at]:null

export const dry53=()=>({trail:[],place:'',at:'',bunks:false,early:false,seen:false,packet:'',heard:false,approach:'',invited:false,
 witness:false,outcome:'',coda:false,zero:false})
export const places53={shelter:'Dry Room',store:'Stock & Scion',graft:'Grafting table',watch:'Motor house'}
export function nextDry53(d,x){
 if(d.at)return d.place
 if(d.outcome)return d.coda?'helm':'shelter'
 if(!d.bunks)return 'shelter'
 if(!d.packet)return 'store'
 if(!d.heard||d.invited&&!d.witness)return 'graft'
 return 'watch'
}
function greeting(d,x){
 return d.seen?[]:['firstVisit',({stay:'visitStay',boat:'visitBoat',lease:'visitLease'})[x.outcome],
   x.flower==='keep'&&'flower',x.record?(x.word==='copy'?'honest':'tell'):x.ring?'private':'cold']
}
function sequence(d,x,p){
 if(d.outcome){
  if(p!=='shelter'||d.coda)return []
  return [({amend:'bunkCoat',seal:'bunkSeal',coSign:'bunkBoth'})[d.outcome],'carbon','late','clock']
 }
 if(p==='shelter'&&!d.bunks)return ['pot','bunks','borrowed','mark','sleeve',x.backRoof?'found':'first','brass','storeTip']
 if(p==='store'&&(!d.packet||d.place==='store')){
  if(!d.bunks)return d.early?[]:['seed','empty']
  return [!d.early&&'seed','weigh','thirty','heavy',d.packet,d.packet==='cut'&&'number','ask']
 }
 if(p==='graft'){
  if(!d.packet)return d.seen?[]:[...greeting(d,x),'early']
  if(!d.heard)return [...greeting(d,x),'disc','cup','class','thursday','deep','history','spare','time','years',
    d.packet==='cut'?'broken':'sealed','help']
  if(d.invited&&!d.witness)return ['adult','last','consent','rain','promise','kettle','mum']
 }
 if(p==='watch'&&d.heard){
  if(d.invited)return d.witness?['decide']:[]
  return ['phone','hello','friend',d.approach,d.approach==='listen'?'count':'clipped','basket','who','me','memory','lie','alone','cost','correct','wish','openFile',
    d.packet==='cut'?'noSeal':'evidence','witness','decide']
 }
 return []
}
const idx={amend:'cover',seal:'wait',coSign:'filed'}
function after(d,x){
 if(d.outcome&&d.place==='watch')return idx[d.at]||''
 if(d.at==='hold')return ''
 const list=sequence(d,x,d.place).filter(Boolean)
 const n=list.indexOf(d.at)
 if(n<0)throw Error('Dry Weight lost cue '+d.at)
 return list[n+1]||''
}
export function activeDry53(d,x){
 if(d.at)return [d.place]
 return Object.keys(places53).filter(p=>sequence(d,x,p).some(Boolean))
}
export function optionsDry53(d,x){
 if(!d.at)return []
 if(d.at==='weigh')return []
 if(d.at==='heavy')return [['leave','Leave the packet sealed.'],['cut','Break the seal and read the number.']]
 if(d.at==='friend')return [['listen','Let her take her time.'],['hurry','Ask about the lamp receipt.']]
 if(d.at==='decide')return [
  ['amend','Correct my report. Give Iris the next watch.'],
  d.packet==='leave'&&['seal','Send the packet to the union.'],
  d.witness?['coSign','File both statements.']:['hold','Visit June before deciding.']
 ].filter(Boolean)
 return [['next',after(d,x)?'Continue':'Step away']]
}
function apply(d,x,action){
 if(!x?.done||d.coda)return false
 if(!d.at){
  if(!Object.hasOwn(places53,action))return false
  const start=sequence(d,x,action).find(Boolean)
  if(!start)return false
  d.place=action;d.at=start
  return true
 }
 if(d.at==='weigh'){
  if(action==='tare'&&!d.zero){d.zero=true;return true}
  if(!d.zero||action!=='mass18')return false
  d.at='thirty';return true
 }
 if(!optionsDry53(d,x).some(o=>o[0]===action))return false
 if(d.at==='heavy'){d.packet=action;d.at=action;return true}
 if(d.at==='friend'){d.approach=action;d.at=action;return true}
 if(d.at==='decide'){
  if(action==='hold')d.invited=true
  else d.outcome=action
  d.at=action;return true
 }
 const next=after(d,x)
 if(!next){
  if(d.place==='shelter'){if(d.outcome)d.coda=true;else d.bunks=true}
  if(d.place==='store'&&!d.bunks)d.early=true
  if(d.place==='graft'){
   if(d.invited)d.witness=true
   else if(d.packet)d.heard=true
   d.seen=true
  }
  d.place=''
 }
 d.at=next
 return true
}
export function advanceDry53(d,x,action){
 if(typeof action!=='string'||d.trail.length>=120||!apply(d,x,action))return false
 d.trail.push(action)
 return true
}
export function validDry53(d,x){
 if(!d||!x?.done||!Array.isArray(d.trail)||d.trail.length>120)return false
 const test=dry53()
 for(const action of d.trail)if(!advanceDry53(test,x,action))return false
 return Object.keys(test).length===Object.keys(d).length&&Object.keys(test).every(k=>k==='trail'||test[k]===d[k])
}
