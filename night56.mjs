// A return receipt is a chain of decisions, not a player-supplied outcome.
import {inspect55} from './inside55.mjs'

export const names56={desk:'Night reception',press:'Steam laundry',room:'Room 206'}
export const floors56=['desk','press','room']
export const weather56=['Rain','Fog','Gale','Snow','Clear']
export const first56=()=>({v:56,log:[]})
export const leads56={
 cloth:['Lee rang about a strip of cotton. He says you measured a girl who grew out of a shoe six years after she left.','Nobody measured her. The laundry sent us the sizes as she grew. Somebody kept ordering the next pair.','Three sizes in a steady hand. The fourth has been written over the stitching.','A shoebox in the bottom drawer is marked SIX. The tissue still holds the shape of two feet.'],
 rubbing:['Lee’s mother sketched your sign on a napkin at breakfast. She made me finish the toast before she’d hand it over.','Sylvia. She could fit a child for shoes while they slept. Once she came here at two in the morning with a case full of socks.','There’s a split in the last letter. The same split shows through the graphite on Lee’s rubbing.','A case lid has been used to mend the bedside cabinet. Penn’s old rounds are still pencilled inside.'],
 window:['Ruby put a silver fish in the window of the first coach. A man from this hotel came out and tapped on the glass.','My son. He’s been looking out for it since he gave his sister a pair. She said the other one swam off.','The laundry uses a wire fish to draw a loose thread back into the seam. A small silver scale still clings to it.','There are two fine holes high in the curtain. A night guest used a pin to close the gap.'],
 counterfoil:['This fish has been handed in four times. Your name is on the counterfoil twice.','It gets away. My daughter uses it to pin her collar. Her brother keeps trying to get her a clasp that holds.','Four rows of buttonholes have been let out in the same uniform. The last one is fastened with a safety pin.','A collar with a pinhole in it hangs behind the door. The name tape says PIKE.'],
 sash:['June found the woman she wanted me to meet. She sent me here with an attendance card folded the long way.','I told her she could use my name. Keep the card closed. Somebody else signed the back.','A card fits exactly in the hem. The old-timers sewed pockets there so the ink wouldn’t run.','There’s a register propping up the short leg of the bed. Every page of names has been cut out.'],
 star:['June drew me a six-point star in the steam. She said somebody on nights would recognise it.','I taught her that. Turn it over and there’s another pattern. She was too small to reach the other side.','Five points are sewn by machine. The sixth is a hand stitch, long on one side and short on the other.','A red star in the pillowcase has a long sixth point. A white one beneath it points the other way.'],
 board:['June let me turn the draughts board over. There’s a brass plate underneath with this address.','Our tea tray. I used to give them a red counter to hold while they waited. Some days I ran out of red.','A brass counter is jammed in the lint trap. Both faces are stamped KING.','A carpet square has thirty-two dark patches. There’s a white counter under the radiator.'],
 paper:['A boat came out of the hotel overflow with a fresh menu for a sail. Somebody had added a full stop to the soup.','My son Cal. He corrects the menu every night. He used to send the boats back with biscuits until he found out where the water went.','A paper hull rests against the grille. In pencil on the keel, a time, four forty.','An enamel basin under the window is full of paper boats. Every sail has a different time.'],
 cord:['The boy at the library says to bring a pillow. He sent me here when I asked what sort.','The long kind. You put it down the middle and two people get the same amount of bed. His mother works our first shift.','Two unfamiliar initials share one seam. A child’s pencil has joined them with a line.','There are two small dents on opposite sides of the pillow. A library bookmark lies between them.'],
 card:['Beth asked me to show you the door on the back of this library card.','That’s my drawing. I can do a door with my eyes shut. She used to make me draw her a different house every night.','A door with three steps has been sewn into the hem. The thread changes colour at the sill.','There’s a charcoal door behind the mirror. When you swing the glass back, you’re standing in it.']
}
const actors={68:'Eli',78:'Esther Pike',79:'Cal Pike',80:'Night register',81:'Beth Mercer',82:'June Price',83:'Ruby Dale'}
const environments=[
 ['Water beads on the plate. The little fan rattles under a flap marked EXHAUST.','vent','The steam clears in one long breath.'],
 ['Cold fog seeps around the vent. A clean blotter is clipped to the handle.','blot','A reversed letter comes away on the blotter.'],
 ['Air from the open vent lifts the corner of the cloth. The blotter flutters against its clip.','shut','The cloth settles flat and the pencil marks meet.'],
 ['Melting snow runs down the cold flue. A strip of blotting paper is already dark at one end.','blot','The dry end takes up the last of the meltwater.'],
 ['The cloth crackles in the dry air. The vent is pulling the inked sheet out of line.','shut','The draft dies away. For a moment the two sheets cling together.']
]
const remedies=[['vent','Open the exhaust.'],['blot','Blot the damp edge.'],['shut','Close the vent.']]
const next56=[['go','Continue']]
const where56={desk:0,press:1,room:2}
export const levelFor56=place=>where56[place]
function* night(trip,book){
 const {token,reason,joined,follow,witness,kept}=trip.result
 const [intro,answer,pressMark,roomMark]=leads56[token]
 let place='',n=0,first='',call='',cover='',signature='',returnTo='',ending='',weather=-1,faults=0
 const enter=(...places)=>({walk:true,choices:places.map(p=>[p,names56[p]]),place:'',at:'merrow-stop-'+n})
 function say(actor,text,choices=next56,emotion='quiet',gesture='rest',shot=''){
  const frame=shot||(place!=='desk'?place:actor===78?'portrait':actor===80?'linen':'medium')
  return {place,actor,speaker:actors[actor],at:'merrow-'+(++n),walk:false,text,choices,emotion,gesture,shot:frame}
 }
 const E=(t,c)=>say(68,t,c),P=(t,m,g,c)=>say(78,t,c,m,g)
 const C=(t,c)=>say(79,t,c),S=(t,c)=>say(80,t,c,'quiet','rest',place==='desk'?'desk':place)
 const note=t=>book.push(t)
 place=yield enter('desk')
 yield S('Two calls ring at the Merrow. The woman at the desk answers the second one first.')
 yield P('Yes, I’m still here. Do you need the light on? All right. I’ll tell him.','warm','listen')
 yield P('Now. Which one are you?','guarded','work')
 yield E(intro)
 yield P(answer,'quiet','mark')
 yield S('On the blotter lies a pillowcase. Esther works a red pencil into a seam and lifts a single thread.')
 yield P('This came down the chute at six. Still warm on one side. The guest who paid for it died in February.','quiet','fold')
 yield E('Which February?')
 yield P('Seventeen years ago. The one with the water.','guarded','listen')
 yield S('Room 206. A night rate has been charged to the same account every Thursday since the flood.')
 yield E('If you’re going to tell me the building made a mistake, I’m going to need another cup.')
 yield P('My son’s been changing the bed. I’ve been signing his sheets. The mistake was letting him see the bill.','hurt','work')
 yield P('At seven he’ll take it to the city. They’ll come for a list of everybody who’s slept up there.')
 if(reason==='private')yield P('The driver said you know how to leave a pair of people alone. I’d be glad if you still did.','quiet','listen')
 if(reason==='proxy')yield P('I heard you answer for a woman on that bus. My son’s on the house phone. Let him finish.','guarded','listen')
 if(reason==='door')yield E('I stood outside a door tonight. It mattered which side of it I was on.')
 if(reason==='direct')yield E('If you want to tell him something, I’ll move out of the way.')
 yield C('Mum? I can hear the bell going. Is that somebody about the wages?')
 yield E('What wages?')
 yield C('Four hours a night for a bed that’s never been empty. My mother’s been working them without pay.')
 yield P('Put the receiver down, Cal. You’ve got a clean shirt in the drawer.','guarded','mark')
 const ask=yield P('Do you need the names?','guarded','listen',[
  ['promise','Promise to leave the names upstairs.'],['audit','Ask for proof of the hours.']])
 cover=ask
 if(ask==='promise'){
  yield E('The names stay in the room. I’ll tell you before I take anything else out.')
  yield P('The light in there is on a timer. If it goes out, keep talking. It’ll come on again.','warm','offer')
 }else{
  yield E('I’ll need a record of who worked, when they started and what they were paid.')
  yield P('I can give you two of those.','quiet','offer')
 }
 note(cover==='promise'?'I promised Esther the guest names would stay in 206.':'I asked Esther to account for the night hours.')
 note('Check the steam laundry and Room 206. The same bed is billed every Thursday.')
 for(let i=0;i<2;i++){
  const dest=i?[first==='room'?'press':'room']:['press','room']
  const options=enter(...dest)
  options.weather=dest.includes('press')
  const pick=yield options
  place=pick.slice(0,5)==='press'?'press':'room'
  if(!first)first=place
  if(place==='press'){
   weather=Number(pick.at(-1))
   yield S(pressMark)
   yield E(first==='room'?'The warm patch in 206 was exactly this size.':'Somebody put carbon paper in the press.')
   yield S('The sheet is folded over itself. One side reads HOURS. Underneath it, backwards, the edge of a word.')
   const [clue,key,success]=environments[weather]
   while(true){
    const row=S(faults===0?clue:faults===1?'The corners slip. '+clue:'Esther has pencilled a small arrow on the handle. '+clue,
      faults<2?remedies:[...remedies.filter(r=>r[0]===key),['guide','Follow Esther’s mark.']])
    row.pressure=true
    const method=yield row
    if(method===key||method==='guide')break
    faults++
   }
   yield S(success)
   yield S('A line of times appears along the seam. 00:40 to 04:40. Under the fold, four letters. OWED.')
   yield C('Did the paper hold? My mum puts the carbon in before she irons it. She can write out the whole shift while she’s folding.')
   yield E('How many copies?')
   yield C('Two. One goes to payroll. The other one you sleep on.')
   if(first==='room'){
    yield E('The woman on the phone said you never came in. Who was making the beds?')
    yield C('My mother. I’d go at four forty to change the linen and find her already there, sitting on the floor.')
   }else{
    yield C('Go up and sit on the bed a minute. Somebody always calls if you put enough weight on it.')
   }
   note('The iron copied four unpaid hours into the linen. Cal changes the bed at 04:40.')
  }else{
   yield S(roomMark)
   yield S('The air above the bed smells of hot starch. The mattress is warm in a rectangle no bigger than a folded towel.')
   yield E(first==='press'?'Forty past midnight. That’s when they put the iron down.':'There’s a wooden board under the pillow.')
   yield S('Eli sits. A green light wakes in the skirting board. The telephone rings.')
   const how=yield S('A small card by the receiver reads HOUSE LINE. The brass button below it is labelled LISTEN TOGETHER.',[
    ['private','Lift the receiver.'],['share','Invite Cal onto the line first.']])
   call=how
   if(call==='share'){
    yield E('I’m putting Cal on. Is that all right with you?')
    yield say(83,'That depends. Cal, do you still have those awful little biscuits?')
    yield C('They stopped sending them up.')
    yield say(83,'Good. I’ve got the first run in twenty minutes. That leaves us nineteen.')
   }else{
    yield E('Eli here. I’m on my own.')
    yield say(83,'Ruby Dale. I’ve got a bus full of people about to get off in the dark. Can you see the cord by the pillow?')
   }
   yield say(83,'I called every Thursday. He never came in, you know. Cal waited on the landing so we’d have the room to ourselves.')
   yield E('We?')
   yield say(83,'People who went back for someone. There was a bed for the children. Nobody thought about where to put the person who turned up late.')
   if(follow==='alone')yield say(83,'You stayed where she left you tonight. That was a good thing to do.')
   else if(joined)yield say(83,'June used to sit on the bottom stair and spell out the room numbers from the brass keys.')
   else if(witness==='message')yield say(83,'A message for June used to mean a whole bus waiting at the kerb. She always wanted to answer straight away.')
   yield say(83,'If the bed was warm, we knew somebody was on duty. You could stay till you’d worked out how to knock.')
   if(call==='share'){
    yield C('I thought we were waiting for them to go to sleep.')
    yield say(83,'Most of us were trying to stay awake, love.')
   }else{
    yield say(83,'Tell Cal I knew he was there. I could see the shadow of his shoes under the door.')
   }
   yield S('A cardboard collar slides out from under the pillow. Somebody has traced the outline of a small hand on the back.')
   note(call==='share'?'Ruby invited Cal into the call. People spent the night here before going to meet their children.':'Ruby saw Cal waiting outside. She asked me to tell him.')
  }
 }
 place=yield enter('desk')
 yield S('Esther has set out three cups. The one nearest the switchboard is sitting upside down.')
 yield P('My husband was the guest. He died on a Tuesday. On Thursday the council sent the first payment for his room.','quiet','fold')
 yield E('You kept billing them.')
 yield P('I did. His card held the room. My wages covered the shortfall.','hurt','work')
 yield E('Why take the money if you were going to give it straight back?')
 yield P('A room with a paying guest can’t be sold. I’d take his cheque downstairs and pay it back as a laundry charge. Once a month I’d go to the bank and make up the difference.','quiet','mark')
 yield C('That’s why the envelope was always empty.')
 yield P('When they paid me more, the room went up. First time you asked for a pair of boots I told you we’d have to wait till April.','hurt','listen')
 yield C('I remember. I went to school in yours.')
 if(call==='private'){
  yield E('Ruby wanted you to know she could see your shoes under the door.')
  yield C('She knew I was waiting?')
  yield E('Yes.')
 }else{
  yield C('Ruby told me what it was for. I still want the four hours back. You could have been at home.')
 }
 if(first==='room')yield P('You went to the room before you read the money. So did I.','quiet','fold')
 else yield C('You saw the hours first. That’s how it started for me too.')
 yield P('I used to pay for my own room when I came off shift. Then I’d lie there and think of all the rest of them, still out there on the stairs.','hurt','fold')
 yield S(cover==='promise'?'Cal slides a payroll claim under the glass. Loose ends of white thread trail from the back. The guest list is still upstairs.':'Cal slides a payroll claim under the glass. The guest list is stitched to the back in white thread.')
 const alternatives=[['repair',cover==='promise'?'File only the hours.':'Unpick the names. File only the hours.'],['store','Lock both sheets away until the guests meet.']]
 if(cover==='audit')alternatives.push(['send','Ask the guests to send their own statements.'])
 signature=yield P('It’s my signature on both pieces. Which one do you want me to live with?','guarded','offer',alternatives)
 if(signature==='repair'){
  yield E('Take the top sheet. I’ll sign for the impression I saw in the press.')
  yield C('Without a witness for each shift, they’ll only count this month.')
  yield P('Then I’ll have a month. I want my first Sunday off to start at midnight.','warm','mark')
  note('Cal filed for one month with no names attached. Esther asked for Sunday off.')
  returnTo='press'
 }else if(signature==='store'){
  yield E('Lock them up in 206. Let everyone who used the room have a say in what comes out.')
  yield P('They’ll want the money again on Thursday.','guarded','work')
  yield C('I’ll take Thursday. Just the one. And tomorrow morning you and I are going to have a row about those boots.')
  yield P('Good. Bring an extra chair.','warm','offer')
  note('The two sheets are sealed together. Cal took one shift while the guests decide.')
  returnTo='room'
 }else{
  yield E('Put a blank claim in every envelope. Let each guest decide what they’re willing to sign.')
  yield C('By the time those come back, the hotel could have cleared the floor.')
  yield P('One more night, then. I know a few people who’d like to see it in daylight.','quiet','mark')
  note('Statements went out individually. Room 206 may close before the replies come back.')
  returnTo='press'
 }
 place=yield {...enter(returnTo),repeat:true}
 if(signature==='repair'){
  yield S('A clean strip of linen feeds through the rollers. It is four hours long. Cal has left two needles on the drum.')
  yield C('I’d like to mend this one myself. Where do I start?')
  ending=yield E('Here.',[['teach','Show him the six-point stitch.'],['leave','Leave him Esther’s pencil.']])
  if(ending==='teach'){
   yield S('Cal puts the first stitch in backwards. Eli starts to correct it, then turns the cloth over. It’s right.')
   note('Cal knows the stitch. He will open the laundry to the night class.')
  }else{
   yield S('He writes SUNDAY on the fresh cotton and leaves the rest of the square empty.')
   note('Cal reserved Sunday for his mother. He kept the red pencil.')
  }
 }else if(signature==='store'){
  yield S('A hotel key lies on the warm side of the bed. A paper sleeve gives two addresses for its return.')
  ending=yield S('The front desk is closing. The first coach has just turned the corner.',[['ruby','Send the spare key with Ruby.'],['drawer','Leave the key in the bedside drawer.']])
  if(ending==='ruby'){
   yield say(83,'I’ll keep it on the long ring. If they can find a bus, they can find a bed.')
   note('Ruby holds the spare key on the first coach.')
  }else{
   yield S('Eli leaves the drawer open a finger’s width. The next person in the room can decide who gets a key.')
   note('The key stayed in Room 206. Only someone inside can hand it on.')
  }
 }else{
  yield S('Cal has set out a stack of envelopes. Someone has already written the first address. E. PIKE, NIGHT DESK.')
  ending=yield S('There’s room for a short note above the stamp.',[['time','Write the time her shift ends.'],['boots','Draw a pair of boots.']])
  if(ending==='time'){
   yield P('Four forty. I’ll try to be ready a little before.','warm','listen')
   note('Esther agreed to come off duty at 04:40. She kept her own statement.')
  }else{
   yield C('That’s the first thing I’ve ever seen her put up on the board that wasn’t a duty rota.')
   note('Cal pinned the boots above the clock. The first person to sign was Esther.')
  }
 }
 if(follow==='alone')yield say(83,'I saw Beth take the long way home. I let her walk.')
 else if(kept)yield say(81,'I went past the hotel on my way back. You can see that little square of light from my street.')
 else if(joined)yield say(82,'I’ve put the room number in the back of the beginners’ book. Just in case.')
 yield S('Upstairs, a light goes out. Three seconds later somebody speaks, and it comes on again.')
 return {first,cover,call,signature,returnTo,ending,weather,faults,token}
}

export function inspectNight56(d,r){
 if(!d||d.v!==56||Object.keys(d).length!==2||!Array.isArray(d.log)||d.log.length>100)return null
 const trip=inspect55(r)
 if(!trip?.ending)return null
 const book=[],it=night(trip,book)
 let step=it.next()
 for(const key of d.log){
  if(step.done||typeof key!=='string')return null
  const q=step.value,k=q.weather&&/^press[0-4]$/.test(key)?'press':key
  if(!q.choices.some(([id])=>id===k)||q.weather&&key==='press')return null
  step=it.next(key)
 }
 const done=step.done
 const row=done?null:step.value
 return {row,book,done,result:done?step.value:null,token:trip.result.token,mark:d.log.find(k=>['repair','store','send'].includes(k))||'',targets:row?(row.walk?row.choices.map(a=>a[0]):[row.place]):[]}
}
export function moveNight56(d,r,key,weather=0){
 const s=inspectNight56(d,r)
 if(!s?.row?.choices.some(([id])=>id===key)||!Number.isInteger(weather)||weather<0||weather>4)return false
 d.log.push(key==='press'&&s.row.weather?'press'+weather:key)
 return true
}

// Keep the callbacks in public places. Nobody repeats a guest name or
// words spoken in the private compartment on the way here.
const callbacks56={
 teach:[
  'Ruby has taped a cotton star over the tear in the driver’s seat. The first stitch goes the wrong way.',
  'Rosa has put out six needles and a saucer of chalk. Cal’s first pupil sits on the steps with a shirt across his knees.',
  'Iris runs her thumb along a star on the tiller cover. “He showed me how to do the back. You can see it from the water.”'],
 leave:[
  'On the Sunday timetable, somebody has left a square of white cotton where the first departure used to be.',
  'Rosa is cutting a fat slice of cake. “She’s asked me to put her down for something on Sunday that doesn’t involve a uniform.”',
  'Iris is holding a red pencil. “Cal made me write the date of my next day off. Stood there until I did.”'],
 ruby:[
  'The coach driver has a new brass key. It knocks the corner of the gate each time she leans out to speak.',
  'There’s a new question on the café noticeboard. “Need a bed before you go home? Ask on the first coach.”',
  '“The first coach is making an extra stop,” Iris says. “We can get a passenger from the night boat straight to a bed.”'],
 drawer:[
  'Ruby has a blank square on her ring. When a passenger asks about it, she says, “Some keys only work from the inside.”',
  'Rosa has taken the hotel address off the board. There is a card in its place. “Knock once and wait.”',
  '“I tried the room,” Iris says. “Somebody came to the door, asked me my name, then went back to get the key.”'],
 time:[
  'The clock at the gate has a new pencil line at 04:40. Two people are waiting for the first coach.',
  'Rosa sets down an extra cup. “Esther was ten minutes early. I didn’t know she knew how to do that.”',
  '“A woman came down at four forty,” Iris says. “Took a long look at the river. Said she’d been missing it for years.”'],
 boots:[
  'A child has added yellow laces to the pair of boots on the new shift notice.',
  'Rosa has left a box under the table. “Work boots. All sizes. Cal said he could use a pair someone had worn in.”',
  'Iris puts two envelopes beside the radio. Both have a pair of boots in the corner. “They want to tell it themselves.”']
}
export function returnLine56(s,location){
 if(!s?.done)return ''
 const index=['gate','rosa','helm'].indexOf(location)
 return index<0?'':callbacks56[s.result.ending][index]
}
