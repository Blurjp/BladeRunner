// The Last Three Windows. The chain is a bell pull, not a powered gate.
// Every turn is recoverable without a timer. A passenger chooses to cross.
import {status60} from './return60.mjs'
import {inspect55} from './inside55.mjs'

export const locations61={
 iris:'Iris Ward',graham:'Graham Mercer',vivian:'Vivian Reed',
 chair:'Release chair',gate:'Port ramp',back:'Iris Ward'
}
const cast={68:'Eli',71:'Iris Ward',81:'Beth Mercer',84:'Ada',85:'Nightjar',92:'Harbour Control',94:'Graham Mercer',95:'Vivian Reed'}
export const first61=()=>({v:61,log:[]})

const hours={
 pay:'Martin’s back on the late boat. If I miss my turn at the lock I’ll have to sit and watch him do my job.',
 hearing:'I’ve got Martin’s late run as well as this one. When that bridge lifts I need the river back.',
 split:'I put two hours in for Martin. That was my spare time for the week. We get one pass.',
 refused:'I said no to Martin’s hours. Don’t give mine away when you get up there.'
}
const work={
 sign:['Where were you when they moved the first boat for your hearings?','The cleaners. Iris said there were two of you.','There were. Only one of us can swim.'],
 one:['You’re the one with the pen. At Beth’s table they said I might know you.','Did you see her?','Last in the queue. She let me fill the kettle twice. Nobody’s had a turn at that table without a cup of tea.'],
 audit:['If you’re here about the Crown, I’d like my wages in something I can spend.','How much do they owe you?','Six nights. I can get the silver off two hundred seats in a night. Nobody tells the fish what happens after the show.']
}
const hold={
 sign:'I owe Vivian a crossing. They moved her boat to get me to my hearing.',
 one:'Vivian was last in line at Beth’s table. She has already waited through two kettles.',
 audit:'Vivian cleaned the Crown after the show. She is still owed six nights’ pay.'
}
const catches=[
 ['The chain tugs twice. Graham’s thumb lies flat across the switch. The first window is dark.','yield','A dry crack. The clutch has slipped. Give him the chain while his thumb is down.'],
 ['One light. His thumb lifts. A loose loop of chain lies on the floor beside your shoe.','pull','The loop grows longer. Take in the slack while his hand is clear.'],
 ['Two lights. The chain goes taut. Graham covers the switch again. The last lamp barely glows.','yield','The last lamp goes out. Give him the weight. The other two catches are holding.']
]
function* windows(s,trip){
 const fare=s.previous.result,yard=s.previous.previous.result
 const shop=s.previous.previous.previous.result,show=s.previous.previous.previous.previous.result
 let n=0,p='',first,offer,reading,question,decision,call=false,visitor,carry,answer
 const note=line=>s.book.push(line)
 const move=(...keys)=>({at:'windows-walk-'+n,walk:true,choices:keys.map(k=>[k,locations61[k]])})
 const onBoat=()=>p==='iris'||p==='back'
 function say(actor,text,choices,shot,gesture='hold',emotion='quiet'){
  return {at:'windows-'+(++n),walk:false,place:p,actor,speaker:actor===85&&onBoat()?'Wren':cast[actor],
   text,choices:choices||[['go','Continue']],shot:shot||(onBoat()?'iris':p),gesture,emotion}
 }
 const N=(t,shot,c,g)=>say(85,t,c,shot,g)
 const E=(t,c,shot)=>say(68,t,c,shot),I=t=>say(71,t),B=t=>say(81,t),A=(t,c)=>say(84,t,c),H=t=>say(92,t)
 const G=(t,g,m,shot,c)=>say(94,t,c,shot,g,m)
 const V=(t,g,m,shot,c)=>say(95,t,c,shot,g,m)
 p=yield move('iris')
 yield N('Three lit windows travel down the face of the hotel. For a moment you can see the beds through them.')
 yield I('Keep looking. The windows keep going after the hotel runs out.')
 yield H('Nightjar relief tender to Wren. Two transfers off the mail ferry. One seat your end. Who’s coming across to take the bell?')
 yield I('Eli is. He’s the only one of us with two dry feet.')
 yield H('Meet her between the bridges at slack water. She’ll put her port ramp on your starboard side.')
 yield I(hours[fare.terms])
 yield E('Who’s on it?')
 yield I('A woman with her tea in a box. And somebody who wants to know if his daughter’s on this boat.')
 if(fare.way==='beth'){
  yield N('Iris has kept the programme folded over Beth’s place. The corner has gone soft where the spray gets in.')
  yield B('It’s my seat, isn’t it? I’m on the quay. I can see it from here.')
  yield E('It is.')
  yield B('Then I can lend it. When you bring the boat back I want it by the window again.')
  note('Beth lent her seat for one crossing. I owe it back to her at Orchard Rise.')
 }else{
  yield I('There’s a space by the gangway. We said it was for whoever came down last. Should’ve said how far down.')
  yield N('Beth comes on the harbour line. The wind at her end rattles a loose sign.')
  yield B('If he asks you about me I’m on the quay. There’s no need to make a secret of it.')
  note('One place by the gangway for a walker off Nightjar. Beth is waiting ashore.')
 }
 yield B('If he asks what to say to Ada, will you do something for me?')
 const boundary=yield E('Go on.',[
  ['ask','Ask what she wants you to do.'],['promise','Offer to go in with him.']])
 if(boundary==='ask'){
  yield B('Watch what he does with his hands. He’ll give you something to hold and then it’s your job.')
  if(trip.reason==='proxy')yield B('That time on the coach. He looked at you and you answered. I could have gone home.')
  else if(trip.reason==='private')yield B('I still have that bit of the journey to myself. Thank you for that.')
  else if(shop.word==='admit')yield B('And Eli. I like you fine. You can stop trying to get the right answer.')
  else yield B('He used to put his gloves in my hands before he went to see the headmistress. I did all the talking.')
  note('Beth asked me to watch what Graham puts in my hands.')
 }else{
  yield B('I was going to ask you to let him get all the way to the door by himself.')
  yield E('I can do that.')
  yield B('That’s two things you’ve promised in about four seconds.')
  note('I offered to go in with Graham. Beth would rather he walked to the door alone.')
 }
 yield I('See the three windows? When we’re under them you’ll be able to see in.')
 yield H('One person across with you. The other stays aboard to Northlight. No second pass.')
 note('Take Wren between the bridges. Nightjar can put one passenger ashore with us before she climbs.')
 for(let i=0;i<2;i++){
  p=yield move(...(first?[first==='graham'?'vivian':'graham']:['graham','vivian']))
  first??=p
  if(p==='graham'){
   yield N('The paper in Graham’s hand has been rolled tight enough to go through a keyhole. He irons it against his knee.','slip',null,'read')
   yield G(first==='graham'?'Hello, Eli. Have you seen my daughter?':'She’s told you what time her bus goes, I suppose.','nod','guarded')
   yield E(first==='graham'?'Which one?':'I know when it goes.')
   yield G('Ada. She’s taking down the door at the Crown. She wants me to come and show her something before they cut it up.','read','quiet','slip')
   yield E('You’re a long way up for a trip to the theatre.')
   yield G('The mail ferry goes round. You get a good look at the place before you make your mind up.')
   yield E(trip.heard?'You drove past the shelter twice. How many times round tonight?':'How many times round tonight?')
   yield G('Three. That I paid for.','withdraw','hurt')
   yield N('WAIT FOR BELL. I CAME TO GET YOU. In smaller type, TAKE 3 / CROWN.','slip',null,'read')
   yield E(show.evidence.split('.').includes('left')?'That was taped by the bell. You asked if you could use her name.':'Is that what they gave you to say in the picture?')
   yield G('I had a bit of trouble with “came”. They wanted me out of breath. Made me run up the stairs.','read','guarded','slip')
   yield G('Will you go in ahead and see how she is? You could tell her what it was like to work there. You were there.','offer','hurt','slip')
   reading=yield E('I was nineteen. I stood behind that door.',[
    ['blank','Ask him to turn the paper over.'],['count','Count him in for a rehearsal.'],['own','Tell him what you did behind the door.']])
   if(reading==='blank'){
    yield G('There’s nothing on the back.','turn','quiet','slip')
    yield E('That’s a long time to carry a piece of paper and never write on it.')
    yield G('I used to put it down by the telephone. When one of them rang, I’d put a tick for her. In pencil.','turn','hurt','slip')
    yield G('I rubbed them out when I started counting.','fold','guarded')
    note('Graham used the blank side to count his daughters’ calls. He erased the marks.')
   }else if(reading==='count'){
    yield E('One. Two.')
    yield G('I came to get you.','read','quiet','slip')
    yield N('The line is easy. His eyes fill at exactly the right moment.','graham')
    yield G('That’s appalling. I can still do it.','fold','hurt')
    note('I gave Graham his cue. He could still cry on the line.')
   }else{
    yield E('I put Sylvie on the box. Then I held her ankles in case she fell. That was my bit.')
    yield G('I thought there was somebody down there. She kept looking down for permission to get off.','withdraw','hurt')
    yield E('I thought she was looking for the edge. I told her to keep still.')
    note('I told Graham how I held Sylvie on the box.')
   }
   yield G('My stop bell’s stuck. I keep taking my thumb off and the light won’t go out.','cover','guarded','pendant')
   yield N('A little brass chain runs from his seat towards the pilot’s chair. The links are turning, one by one.','pendant',null,'cover')
  }else{
   yield N('Vivian Reed presses a blue thumb round the lid of a plastic tub. At the last corner she lets a little steam out.','stew')
   const words=work[yard.record]
   yield V(words[0],'nod','guarded')
   yield E(words[1])
   yield V(words[2],'offer','warm')
   note(hold[yard.record])
   yield V(first==='vivian'?'Has he started on you yet? The man who’s waiting for the theatre to come up here.':'He had you at it for a while. I nearly got the whole lid on.','nod','quiet')
   yield E('What’s in there?')
   yield V('Stew. I put the potatoes on top. My wife says the bus leans to the left with all the people getting on.','hold','warm','stew')
   question=yield V('I’m trying to catch the first Four. She’s driving.','offer','quiet',null,[
    ['route','Ask where to catch it.'],['taste','Take the spoon she’s offering.']])
   if(question==='route'){
    yield V('End of the pier. First day on her own. She hasn’t had a bus without a man sitting behind her with a pencil.','nod','warm')
    yield E('Will she be all right?')
    yield V('I should think so. The man’s got to walk home.','nod','warm')
    note('Jo is taking the first Four out alone. Vivian wants to board at the pier.')
   }else{
    yield N('The spoon comes up full of bay leaves. Vivian takes one off and puts it straight back in.','stew')
    yield V('She’ll count them. We put in one for every time she took the test.','hold','warm')
    yield E('I’m glad I’m getting the bus.')
    yield V('She passed first time. It was me kept taking it. I still drive the kitchen van.','nod','warm')
    note('Vivian and Jo tried out for the buses together. Only Jo got through.')
   }
   yield V('We had words last night. I did the thing where you put your foot down for the brake from the passenger side.','withdraw','hurt')
   yield E('She noticed?')
   yield V('We were in bed.','hold','quiet')
   yield V('I promised to be her first fare and go right up the back. I want her to see me in the mirror taking both feet off the floor.','offer','hurt')
   yield N('The tub slips an inch. Vivian catches it against the bell chain.','stew')
   yield V('There. When I let go it takes the weight back. Give it room to do that or we’ll both be in Northlight for breakfast.','release','quiet')
   note('Vivian has a promise to keep at the back of a bus. Graham has one to keep at the stage door.')
  }
 }
 p=yield move('chair')
 yield N('Below the pilot’s elbow three catches sit in a row. Each is linked to a lamp in one of the last three windows.')
 yield H('The stop bell has wound itself tight. Feed the chain back while his thumb is down. Pull in the slack when he lifts it.')
 yield G('I used to have this on the top deck. People would keep pulling long after you’d stopped.','cover','quiet','pendant')
 for(const [cue,right,error] of catches){
  for(let missed=0;;missed++){
   const gesture=right==='yield'?'cover':'release'
   const opts=missed===2?[['guide','Follow Vivian’s hand.']]:[['pull','Pull the chain in.'],['yield','Let the chain out.']]
   const msg=missed===2?'Vivian offers her gloved hand. The catches already set will hold.':missed?error:cue
   const key=yield {...N(msg,'pendant',opts,gesture),catch61:s.catches+1}
   if(key===right||key==='guide'){
    if(key==='guide')s.assist=true
    s.catches++
    break
   }
   s.slips++
  }
 }
 s.ready=true
 yield N('Three lamps steady. The bell gives a single ordinary ding. Both passengers stand up halfway and sit down again.','chair')
 yield H('One transfer. Call the person you want to offer it to first.')
 note('The bell is free. Graham and Vivian can each refuse the crossing.')
 offer=yield E('One of them will have to go on to Northlight.',[
  ['father','Offer Graham the crossing first.'],['worker','Offer Vivian the crossing first.']])
 p=yield move(offer==='father'?'graham':'vivian')
 if(p==='graham'){
  yield G('I heard the bell. I got as far as putting my coat on.','release','worried','pendant')
  yield E('You had your coat on when I came in.')
  yield G('Then I got as far as doing it up.','nod','warm')
  const replies=[['land','Walk with him as far as the boat.'],['next','Tell him what Vivian stands to miss.']]
  if(boundary==='ask'||reading==='blank')replies.push(['call','Offer the private line to Ada before he decides.'])
  decision=yield G('Will she be there?','withdraw','guarded',null,replies)
  if(decision==='land'){
   yield E('I can get you to the boat. After that you’ll have to go in and look.')
   yield G('All right. Tell Mrs Reed I’m sorry.','fold','quiet')
   yield E('It’s four steps.')
   yield G('Mrs Reed. I’m sorry.','turn','hurt')
   visitor='graham'
  }else if(decision==='next'){
   yield E('She promised somebody she’d be at the stop. Do you remember waiting for your first fare?')
   yield G('It was a little boy. He showed me the right way to the depot.','hold','warm')
   yield G('Mrs Reed. Take it. I’ll have to come back on the train.','release','hurt')
   visitor='vivian'
  }else{
   yield E('Ada? I’ve got your dad here. Can you speak to him?')
   yield A('Yes. Put him on. Then take your hand off the switch.')
   yield N('Graham waits for Eli to let go. When he picks up, the paper is already in front of him.','slip',null,'read')
   yield G('Ada. I came to get you.','read','guarded','slip')
   yield A('Dad. Turn it over.')
   yield N('He does. The little curl at the top comes slowly undone.','slip',null,'turn')
   yield A('I rang to ask which way the door opened. We need to get it down the stairs.')
   yield G('Towards you. Lift it a bit or it takes the paint off the floor.','turn','quiet','slip')
   yield A('Can I ask you something else? Just us?')
   yield G('Mrs Reed can go. I’m going to need the whole trip.','release','hurt','pendant')
   yield N('Eli shuts the partition. On his side of the glass the engine is quite loud.')
   call=true
   visitor='vivian'
  }
 }else{
  yield V('Before you ask, I’m going to say yes. I let somebody ahead of me on the mail ferry and look where that got me.','nod','guarded')
  yield E('It’s yours.')
  yield V('You haven’t told me why he’s been going round. It’s been a very long time since I’ve seen a man that frightened.','withdraw','quiet')
  decision=yield E('He can tell you if he likes.',[
   ['board','Hold the door for Vivian.'],['speak','Give them a minute together.']])
  if(decision==='board'){
   yield V('When Jo gets to the depot I’ll have her find him the shortest way back. She knows all the drivers.','offer','warm')
   visitor='vivian'
  }else{
   yield N('Graham flattens the paper against the glass between their seats. Vivian reads it twice.','slip',null,'read')
   yield G('I’d give anything to be driving your wife’s bus this morning. I could have them both up front. They’d have to look at me.','offer','guarded','graham')
   yield V('You want the one at the back to get on. I’ve found it helps if you stop the bus.','nod','quiet')
   yield N('She rings a number written across the palm of her glove. For a moment the sound of a diesel fills the cabin.','stew')
   yield V('Jo? I’m going to miss you. Yes, I know what I said. Yes. I know what I said.','hold','hurt')
   yield V('She’s put my fare in the box. She says I can have the seat all day. Mr Mercer, I’m giving you this one.','offer','quiet')
   visitor='graham'
  }
 }
 s.chosen=visitor
 note(call?'With his daughter’s permission Graham took the private line. Vivian has the crossing.':
  visitor==='vivian'?'Vivian has the crossing. Graham will come back from Northlight by train.':
  decision==='speak'?'Vivian gave Graham the crossing. Jo paid for her empty seat.':'Graham accepted the crossing. Vivian will miss Jo’s first run.')
 p=yield move('gate')
 if(visitor==='graham'){
  yield N('A blue glove comes out through the gap in the partition. Graham stops.')
  yield V('Tell my wife you saw me on the way. She’ll ask what I was doing.','offer','quiet','vivian')
  carry=yield E('What do you want me to say?',[
   ['truth','Offer to tell her who got off instead.'],['feet','Offer to ride at the back in her place.']])
  if(carry==='truth'){
   yield V('Tell her it was the man who taught her to reverse. Ask him what he did with the cone.','nod','warm','vivian')
   yield G('I took it home. People used to park across my gate.','nod','warm','graham')
   note('Jo learnt to reverse with Graham. Vivian asked us to tell her who made the crossing.')
  }else{
   yield V('You can go. You can sit right at the back. But put your feet where you like. That bit’s ours.','withdraw','guarded','vivian')
   note('I offered to ride the Four. Vivian kept their private gesture for herself.')
  }
  yield G('I’ve got the paper. I’ve got my gloves. Don’t take anything off me.','fold','quiet','slip')
 }else{
  yield V('My bag’s through. Hang on. I’ve only got two hands.','hold','worried','stew')
  carry=yield E('I can take something.',[
   ['stew','Carry the stew across.'],['bag','Go back for the bag.']])
  if(carry==='stew'){
   yield N('The tub is warm through both sleeves. A little potato rolls from one end to the other.','stew')
   yield V('You’ve got the slope the wrong way. Here. Let me turn it.','turn','warm','stew')
   note('The tub leaked on my coat. I’m to hand it back to Vivian at the pier.')
  }else{
   yield N('In the open bag, two pairs of work shoes. Vivian takes out the smaller pair and checks the soles.','vivian')
   yield V('She’ll have gone out in her good ones. There’ll be a blister by the terminus.','offer','quiet','vivian')
   note('I carried Jo’s working shoes across. Vivian will change them at the terminus.')
  }
  if(call)yield N('Through the partition Graham’s hand describes the swing of a door. He does it a second time, very slowly.','graham',null,'turn')
  else yield G('Tell the driver I put a cone down once and she parked right on top of it. She was very good after that.','nod','warm','graham')
 }
 yield {...N(visitor==='graham'?'Graham steps over the joint with one hand in each pocket. He makes it all the way to Iris without taking either out.':
  'Vivian crosses the moving joint sideways. At the far end she turns round and beckons Eli down.'),crossing:visitor}
 s.visitor=visitor
 note('Follow '+(visitor==='graham'?'Graham':'Vivian')+' down the ramp to Iris. Wren is still between the bridges.')
 p=yield move('back')
 yield I(visitor==='graham'?'He’s been standing up. Has he paid extra for that?':'She’s asked me to sound the horn when I see a number Four. What does one look like from underneath?')
 if(fare.way==='beth')yield I('I’ve put the programme somewhere dry. When we get back I’ll put it on the seat again.')
 else yield I('Somebody’s going to have to tell the next walker we’re full.')
 if(visitor==='graham'){
  yield G('She said she wanted me at the theatre. What she said was, “I could use a hand with the door.”','hold','quiet')
  yield E('And you said?')
  yield G('Nothing. I was holding the phone up to the bell so she could hear I’d made a start.','withdraw','hurt')
 }else{
  yield V('I can see the stop. I’m going to sit here and wait until I can see her.','hold','quiet')
  if(!call)yield N('The private line is free. A light comes on at the Crown.')
  else yield I('They’re still talking. The little lamp hasn’t gone out once.')
 }
 yield N('A sound comes from the stage line. A piece of wood dragged across a floor, followed by three small knocks.')
 if(call)yield A('He’s just gone to find something to draw on. I can talk for a minute.')
 else yield A('Eli? You remember which side of the door you were on?')
 if(fare.hand==='tell')yield E('Is this about the date on Martin’s envelope?')
 else yield E('Do you want a hand with it?')
 yield A('There are pencil marks down one edge. Somebody measured those children before they went in. There’s a second set on the other side.')
 yield E('The paint will come off when you take the hinges out.')
 answer=yield A('I know. I’ve got about six feet of clean paper. Where do you want me to start?',[
  ['inside','Keep the marks on the room side.'],['outside','Keep the marks on the street side.'],['hinge','Ask Ada what she wants to keep.']])
 if(answer==='inside'){
  yield A('There’s one down here by my knee. Do you remember anybody that small?')
  yield E('I don’t know. I only saw them once they were up on the box.')
  note('Ada took a rubbing of the room side. The lowest mark is level with her knee.')
 }else if(answer==='outside'){
  yield A('Every other line has a little nick in the wood. As if they’d measured somebody with their hat on, then off.')
  yield E('Or on a box. Then off.')
  note('Ada kept the street side. The marks come in pairs.')
 }else{
  yield A('The hinge. There’s a name scratched in the paint on the back. I want to lift it off in one piece.')
  yield N('Across the wire, the little dry noise of a fingernail finding an edge.')
  note('Ada kept the painted hinge. Both rows of pencil marks will go with the wood.')
 }
 if(yard.version==='clerk')yield A('You can hear what I’m doing. Don’t write it down for me.')
 else yield A('You can come round when it’s daylight. Bring your old work shoes.')
 yield I('Mind the rope. If we wave now they can still see us.')
 yield N('Someone wipes a circle in the last of the three windows. The hand stays there.')
 note('Wren has one new passenger and a run home to make.')
 return {first,boundary,reading,question,offer,decision,visitor,call,carry,answer,
  record:yard.record,way:fare.way,terms:fare.terms,slips:s.slips,assist:s.assist}
}

export function inspectWindows61(w,previous=status60(w)){
 if(!w||previous?.v!==60||!previous.done)return null
 const trip=inspect55(w.ride55)
 if(!trip?.ending)return null
 const d=w.windows61===undefined?first61():w.windows61
 if(!d||d.v!==61||!Array.isArray(d.log)||d.log.length>160||Object.keys(d).length!==2)return null
 const s={v:61,previous,book:[],started:d.log.length>0,visitor:null,chosen:null,ready:false,catches:0,slips:0,assist:false}
 const script=windows(s,trip.result)
 let step=script.next()
 for(const key of d.log){
  if(step.done||typeof key!=='string'||!step.value.choices.some(([id])=>id===key))return null
  step=script.next(key)
 }
 const row=step.done?null:step.value
 return {...s,row,done:step.done,result:step.done?step.value:null,targets:row?row.walk?row.choices.map(([id])=>id):[row.place]:[]}
}
export const status61=w=>w?.outside59?inspectWindows61(w):null
export function advance61(w,key){
 const s=status61(w)
 if(!s?.row?.choices.some(([id])=>id===key))return false
 w.windows61??=first61()
 w.windows61.log.push(key)
 return true
}
export function after61(s,id){
 if(!s?.done||s.v!==61)return ''
 const {visitor,decision,answer,carry,way,call}=s.result
 const dad=visitor==='graham'
 switch(id){
  case 'iris':case 'back':return way==='beth'?'Iris dries the folded programme under the chart lamp. Beth will have her window seat back.':'Iris has tied up the spare chair. The little gust from the tender would have taken it clean across the deck.'
  case 'board':case 'gate':return dad?'Graham counts the steps to the gangway, then stops himself and starts again.':'A ring of broth on the rail. Someone has tried to wipe it up with a blue glove.'
  case 'graham':return dad?'Graham is practising how to knock without using the bell.':call?'Graham keeps the private line. Ada has gone to fetch a pencil.':'Two fares back from Northlight. Graham bought a second ticket in case the train took the long way round.'
  case 'vivian':return !dad?carry==='bag'?'Vivian has put a sticking plaster across the heel of Jo’s work shoe.':'Vivian wants to know if the smell will come out of your coat.':decision==='speak'?'Jo has rung twice to say there is still a seat at the back.':'Vivian has asked the driver at Northlight to save her the first seat back.'
  case 'chair':return 'The easy part was getting the bell to ring. Somebody will have to take the twist out of the chain.'
  case 'stern':return ({inside:'The rubbing from the room side is drying on Ada’s knee.',outside:'Ada is marking the spaces between each pair of lines on the rubbing.',hinge:'The hinge has left a perfect brass-coloured rectangle on the door.'})[answer]
  default:return ''
 }
}
