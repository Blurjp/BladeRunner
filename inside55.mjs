// The Inside Seat. The game saves what Eli did. Playback rebuilds only
// the words his seat and the passengers' switches allowed him to hear.
export const starts55=[
 ['Open circuit','Rosa and Leon are covering the Thursday shift together. You went with June to the water.'],
 ['After hours','Rosa pulled the pin. June asked for one chair and a lesson behind a closed blind.'],
 ['The chain','Arthur has his name on lane four. The steps are closed. June sat with you beside the chain.']
]
export const preset55=[
 ['relay','sit','own','shut','coSign'],
 ['quiet','call','carry','shut','seal'],
 ['file','sit','own','live','amend']
]
const domains=[['relay','file','quiet'],['sit','call','waiting'],['own','carry'],['shut','live'],['amend','coSign','seal']]
const okHistory=h=>Array.isArray(h)&&h.length===5&&domains.every((values,i)=>values.includes(h[i]))
export function history55(w){
 const p=w?.pool54
 if(!p?.done||!w.orchard53?.coda)return null
 const h=[p.outcome,p.swim?p.help:'waiting',p.promise,p.channel,w.orchard53.outcome]
 return okHistory(h)?h:null
}
export const new55=h=>okHistory(h)?{version:55,h:[...h],log:[],setup:['aisle',false,'open',false]}:null
const positions=['aisle','beth','graham','vestibule']
const wires=['open','family','june']
function arrangement(a,h){
 return Array.isArray(a)&&a.length===4&&positions.includes(a[0])&&typeof a[1]==='boolean'&&wires.includes(a[2])&&
  (a[2]!=='june'||h[0]==='relay')&&typeof a[3]==='boolean'
}
export const stops55=['Lark Baths','Glass Viaduct','Cinder Bridge','The Spillway','Orchard Loop','Bridge Street']
const labels={beth:'Beth Mercer',graham:'Graham Mercer',eli:'Eli',june:'June Price',rosa:'Rosa Flint',iris:'Iris Ward',stage:'Coach 04',radio:'Intercom',ruby:'Ruby Dale',ada:'Ada',lee:'Lee Porter'}
export const addresses55={walk:'Penn Shoe Repair',alone:'Night depot',shelter:'Lowmere Library',table:'Pool café',steps:'Lark Baths'}
export const seats55={aisle:'Centre aisle',beth:'Beside Beth',graham:'Beside Graham',vestibule:'Vestibule'}
const choice=(id,text)=>[id,text]
function write55(h,log){
 const [shift,help,promise,channel,hearing]=h
 let place='',token='',lead='',stage=0,seat='aisle',screen=false,wire='open',turn=false
 let cursor=0,current=null,joined=false,heard=false,kept=false,price=false,trust=0
 let lastCall=false,reason='',privateTalk=false,answer='',witness='',follow='',name='',ending=false
 const journal=[],heardLines=[]
 const next=choice('go','Continue')
 // The four seats and three connections are set before the bus leaves
 // each stop. Every decision consumes exactly one log entry.
 function say(who,text,mood='quiet',choices=[next],prepare=false){
  if(current)return ''
  const row={who,speaker:who==='stage'&&place?addresses55[place]:labels[who],place,text,mood,choices,prepare,stage,seat,screen,wire,turn}
  if(cursor===log.length){current=row;return ''}
  const a=log[cursor++]
  if(prepare){
   if(!arrangement(a,h))throw Error('Invalid seat')
   ;[seat,screen,wire,turn]=a
   if(wire==='june'&&stage!==2)throw Error('The line is closed')
   if(wire==='june'&&(seat==='vestibule'||!turn||screen))throw Error('No shared handset')
   return 'ready'
  }
  if(typeof a!=='string'||!choices.some(o=>o[0]===a))throw Error('Invalid reply')
  if(who!=='stage')heardLines.push([labels[who],text])
  return a
 }
 const B=(t,m,c)=>say('beth',t,m,c),G=(t,m,c)=>say('graham',t,m,c)
 const E=(t,m,c)=>say('eli',t,m,c),J=(t,m)=>say('june',t,m)
 const S=t=>say('stage',t),note=t=>{if(!current)journal.push(t)}
 const set=(t)=>say('stage',t,'quiet',[],true)
 S('Coach 04 lowers its step at Lark Baths. A woman on the upper deck holds the other half of the ticket against the glass.')
 B('You’re a bit old to be my responsible adult.','warm')
 E('The slip came out of the gate while I was standing there.')
 B('I know. I asked the driver for somebody who worked the lift. You’re the one who gave Rosa the key.')
 E(hearing==='seal'?'I brought a piece of paper. She did the work.':'I brought a disc. She did the work.')
 B('I was eleven. They sent me out to Lowmere with my coat on inside out so my name would show.')
 B('One child out. Two seats back, when somebody came to fetch you. That slip gets the person meeting you on for the last loop.')
 E('How long have they been keeping the seats?')
 B('I’m twenty-eight. We’re about to find out.','warm')
 G('There’s a catch on the underside of the seat, Beth. Mind your fingers.','listen')
 B('My dad. I paid the extra for a window. He likes to have somewhere else to look.','guarded')
 note('Beth claimed the return half of her evacuation fare. She brought her father with her.')
 const ask=B('Can I ask you for something before we move?','quiet',[
  choice('what','Ask what she needs.'),choice('seat','Offer to sit with her.'),choice('alone','Offer them the compartment.')])
 if(ask==='what'){
  E('Tell me what to do when he starts talking.')
  if(help==='sit')B('June said you sat on the tiles with her. Just do that. Stay in the seat when he starts being nice.','hurt')
  else if(help==='call')B('June said you got her a room to herself. Show me how to shut your handset off.','guarded')
  else B('Show me how to get a little privacy in here. I might need it.','guarded')
 }else if(ask==='seat'){
  E('I can sit next to you.')
  B('All right. But if I get up, don’t follow me.')
 }else if(ask==='alone'){
  E('I can wait by the doors.')
  B('Thank you. Wait where I can see you.')
 }
 const request=ask==='seat'||ask==='what'&&help==='sit'?'stay':'space'
 note(request==='stay'?'Beth asked me to stay beside her.':'Beth asked for a private channel.')
 G('Could you turn the bench? All I get in this window is my own face.','guarded')
 set('Choose a seat and set the listening loop. With the curtain drawn or the family channel selected, their conversation stays between them.')
 stage=1
 privateTalk=screen||wire==='family'||seat==='vestibule'
 kept=request==='stay'?seat==='beth'&&!privateTalk:privateTalk
 if(kept)trust++
 if(privateTalk){
  S('Two green lights burn above the seats. The glass carries the vibration of a voice, then the other voice.')
  S(turn?'Beth has turned to face her father. He lays a hand on the table. She moves the sugar bowl between them.':
   'In the window, Beth and Graham sit shoulder to shoulder. His reflection mouths the same word twice.')
  note('I missed the first exchange. Neither microphone was routed to my seat.')
  screen=false;wire='open';seat='aisle'
  B('You can come back on. I’ve asked him. He said yes.','hurt')
  E('Yes to what?')
  B('He knew where I was. Friday morning, before they’d even found me a toothbrush.')
 }else{
  B('Which place did you try first?')
  G('The old ice rink. They’d got people sleeping all the way up to the cheap seats.')
  B('You told me you went to every shelter in South Port. How many was that?')
  G('Thirteen. There were thirteen.','guarded')
  if(seat==='graham'){
   G('Don’t look at me like that. I kept the bus moving. You know what that means, don’t you?','guarded')
   E('I know what it costs when you get it wrong.')
  }
  B('There were twelve. Thirteen was in Lowmere. As soon as you got to the rink they told you where I was. Didn’t they?','guarded')
  G('Yes. Friday morning. I had the address on the back of my hand.','hurt')
  B('I got up every time I heard a bus. For the first week the woman on nights put my chair by the door.','hurt')
  if(turn){
   S('Graham takes the lining out of his wallet. In a corner behind the bus pass is a school photograph.')
   G('I drove past twice. I saw you on the front step in those blue plimsolls.')
   heard=true
   note('Graham saw Beth on the step. He drove on twice.')
  }else{
   G('The street was so narrow you could touch both sides from the top deck.')
   B('How would you know that?','guarded')
  }
 }
 note('Graham had the address by Friday morning.')
 if(kept)B('You did what I asked. Hardly anybody does.','warm')
 else B('I was pretty clear about where I wanted you. I’m going to finish this my way.','guarded')
 G('Do you remember a man selling oranges in paper bags outside the gates?')
 B('No.')
 G('He had a daughter in the ward with your sister. We took turns sitting with them.','quiet')
 B('Say that bit again. Just the two words.','hurt')
 G('Your sister.')
 S('The coach clears the glass roof of the market. The first light below is an ambulance turning into the service lane.')
 const cut=say('stage','Beth turns her microphone towards Eli.','quiet',[
  choice('back','Turn the microphone back to Beth.'),choice('date','Ask how old her sister was.'),choice('job','Ask about his shift on the bus.')])
 if(cut==='back'){
  trust++
  B('What’s her name?')
  G('Ada. She’s twenty now. Makes sets for the little theatre above the baths.','warm')
  B('I painted those sets last year. The sea with the silver foil on it.','hurt')
  name='Ada'
 }else if(cut==='date'){
  E('How old was she?')
  G('Three. Already knew the names of all the nurses. Wouldn’t eat an orange unless I peeled it in one piece.')
  B('He did that for me too. A little spiral. He called it a staircase.','quiet')
  name='Ada'
  G('Her name’s Ada.')
 }else if(cut==='job'){
  E('When did you finish driving that night?')
  G('When the girl with the stars on her shoes got off. The lights were back on at the baths by then.')
  B('That was June. She rode up with me, then she turned around and went all the way back.')
  witness='driver'
 }
 note(cut==='date'?'Beth’s sister Ada was three that winter.':cut==='back'?'Beth and her sister Ada have both painted scenery above the baths.':'Graham drove June back from Lowmere. Beth learned she has a sister.')
 stage=2
 if(shift==='relay'){
  say('rosa','Both ends are staffed. June’s here at the table, if you want her.','warm')
  B('If she’s willing, I’d like her to hear something. Turn us face to face before you put her through. I want to see him when she answers.')
 }else if(shift==='file'){
  say('iris','The inspector took the handsets out of lane four. I can leave a message with June when I go up.','quiet')
 }else{
  say('iris','Rosa pulled the pin. Nothing from the pool goes live tonight. I can take a message if you want.','quiet')
 }
 set(shift==='relay'?'The third plug reaches June. Face the benches, keep the curtain open and stay inside to offer Beth the line.':'Choose where to listen for the next stretch. The pool line is off. A message can go back with Iris.')
 stage=3
 if(wire==='june'){
  B('June? Do you want to be here for this? You can hang up any time.')
  if(help==='waiting'){
   J('No. Sorry, Beth. I haven’t got another night of this in me.','hurt')
   wire='open'
   note('June asked to sit this one out. Beth ended the call.')
   B('That’s fine. I’ll call you about something else tomorrow.','tender')
   witness='declined'
  }else{
   joined=true
   J(help==='sit'?'I’m on the floor by the steps. Hang on. I want to hear you with my good ear.':'I’m in the little room with the one chair. I can hear you fine.','warm')
   B('What was I wearing when we got off that bus?')
   J('You kept your shoes on. I thought that meant somebody was coming.','quiet')
   B('What colour?')
   J('Blue. Mine had the little stars on them. You wanted to trade.','warm')
   J('Your dad brought us back. When I told him we’d left you, he stopped at the lights and stayed there through three greens.','hurt')
   G('June. You were sitting halfway down the stairs.')
   J('I was sitting where I knew you’d have to see me.','guarded')
   witness='june'
   note('June chose to join us. She saw Graham on the return bus.')
  }
 }else if(screen||wire==='family'||seat==='vestibule'){
  S('The curtain trembles on a bend. A hand comes round the edge with two orange peels folded into each other.')
  note('I waited outside their second conversation.')
  seat='aisle';screen=false;wire='open'
  B('I’m ready for you to come back. He told me about the hospital. I’ll keep the rest.','quiet')
  if(shift!=='relay'){
   const msg=B('I’d like to tell June I remember her. I don’t want my dad on the message.','guarded',[choice('yes','Pass the handset to Beth.'),choice('later','Offer to wait until tomorrow.')])
   if(msg==='yes'){B('June, it’s Beth. I’ve got a pair of shoes here I think you’ll like.');witness='message'}
   else B('Tomorrow, then. I’ll go up the steps myself.')
  }
 }else{
  if(turn&&!heard){
   G('I drove past twice. You were on the step the second time, doing up a blue shoe.','hurt')
   heard=true
   note('Graham admits he drove past the shelter twice.')
  }
  if(shift!=='relay'){
   const offer=B('I’d like to leave June a message. Could I have the handset?','quiet',[choice('hand','Pass it to Beth.'),choice('wait','Ask whether she wants to wait.')])
   if(offer==='hand'){B('June. The shoes with the stars. I never did get to try them on. Call me.','warm');witness='message'}
   else B('You’re right. She deserves to have this conversation in person.')
  }else B('We can manage without June. She’s already done this once.','guarded')
 }
 screen=false;seat='aisle';if(!joined)wire='open'
 B('Can I have everyone back in the room? Both switches up. There’s one more thing.')
 if(!name)G('Her name’s Ada. She knows about you now.')
 if(cut==='back'){
  G('She came home with a bag of silver scales. Stuck them on the wall above her bed.')
  B('I used to cut them out on the last bus. I’d give them to the girl at the stage door.')
  G('Red hair? About here?')
  B('No. A shaved head. An earring shaped like a little fish.')
  G('She had it done for her birthday. I went and held her coat.','hurt')
  S('Beth smooths a thumb over the small hole in her own ear.')
  note('Beth met Ada at the stage door last year. Neither knew who the other was.')
 }
 note('Graham’s other daughter is called Ada.')
 G('I told my wife I was taking extra shifts. If I’d brought you in, she’d have known why I kept going back to South Port.','guarded')
 G('I knew where you were. I didn’t know how to come in.','hurt')
 B('There was a bell.','hurt')
 S('A glass of water slides the length of the table. Graham catches it, one finger inside the rim.')
 if(heard||joined){
  G('I’d like to say I panicked. But I went back on the Sunday and did the same thing again.','hurt')
  price=true
  note('There was a Sunday visit too. He volunteered that himself.')
 }
 stage=4
 if(hearing==='coSign')B('June said you put your name beside hers. Would you do that for me?','listen')
 else if(hearing==='seal')B('June said you knew how to keep something between two people. Can you still do that?','listen')
 else B('I heard you went back and corrected a mistake. Did you have to get somebody to stand beside you?','listen')
 if(promise==='own')E('I stayed while a son said something he’d been putting off for years. I can stay again.')
 else E('I carried a message for someone tonight. I’m still not sure I got his voice right.')
 const opts=[choice('stay','Stay as a witness for Beth.'),choice('leave','Give Beth back both handsets.')]
 if((heard||joined)&&trust>0)opts.push(choice('ride','Offer to walk with her to the old shelter.'))
 answer=B('I want him to tell Ada himself. If he leaves here thinking I’ll do it, I’ll spend the next year doing it.','guarded',opts)
 if(answer==='stay'){
  G('I’m sorry. You can tell her that, can’t you?','hurt')
  const act=say('stage','Graham looks straight at Eli.','quiet',[choice('face','Move out of his sightline.'),choice('speak','Answer for yourself.')])
  if(act==='face'){
   E('She’s in the inside seat.')
   G('Beth. I let you spend a winter thinking you were lost. I knew better. I’m sorry.','hurt')
   B('I needed to know if you’d use my name. You did.','quiet')
   reason='direct';trust++
  }else{
   E('She heard you. I did too.')
   B('I asked him to tell my sister. You’ve just let him get away with telling a stranger.','hurt')
   reason='proxy';trust--
  }
 }else if(answer==='leave'){
  E('Take mine as well. The little switch cuts me out.')
  if(joined)J('I’ll be downstairs. Give me a shout when you get in.','warm')
  lastCall=joined
  seat='vestibule';screen=true;wire='family'
  S('Three dark sockets. The reflection in the glass goes on talking all the way across the spillway.')
  seat='aisle';screen=false;wire='open'
  B('I’m keeping the last part. Can you live with that?','guarded')
  E('Yes.')
  reason='private';trust++
 }else{
  B('I want to try the bell. I don’t know what I expect to happen.','quiet')
  if(joined)J('Somebody opens a door, if it still works. If it doesn’t, knock.','warm')
  G('Do you want me to come too?')
  B('I want you to go home and talk to Ada. I’m taking the long way round.','guarded')
  reason='door';trust++
 }
 stage=5;seat='aisle';screen=false;wire=joined&&!lastCall?'june':'open'
 S('Bridge Street again. The doors open under a sign for shoe repairs. Beth waits for her father to get off first.')
 if(reason==='proxy'){
  B('I’ve got a walk ahead of me. I’d like to do it alone.','guarded')
  follow='alone'
 }else if(reason==='door'){
  B('Walk on my right, will you? You’ve got the umbrella on the wrong side.','warm')
  follow='shelter'
 }else if(witness==='message'){
  B('I’ll be at the little table when June gets my message. I can wait for somebody who asked me to.','warm')
  follow='table'
 }else if(joined){
  if(lastCall)S('At the foot of the steps, June lifts one hand and points to the middle landing.')
  else J('I’m still here. I can meet you halfway down the steps.','warm')
  B('Halfway sounds good. I’ll bring the oranges.','warm')
  follow='steps'
 }else if(trust>0){
  B('It’s funny. I thought I’d know what to do with my hands when this was over.')
  E('Hold the umbrella. Mine keeps turning inside out.')
  follow='walk'
 }else{
  B('Leave the rest to me. I know where I’m going now.','quiet')
  follow='alone'
 }
 if(channel==='shut'&&reason==='private')say('iris','You’ve come back with less of the story twice in one night. I think that might be all right.','warm')
 if(shift==='relay'&&!joined)note('The line was available. We left June’s account in her own hands.')
 note(({alone:'Beth asked to leave alone.',shelter:'We are walking to the old shelter.',table:'Beth is waiting at the table for June.',steps:'June and Beth will meet on the steps.',walk:'I promised Beth a walk to the next corner.'})[follow])
 place=follow
 seat='aisle';turn=false;screen=false;wire='open'
 const R=(t)=>say('ruby',t),L=(t)=>say('lee',t)
 const action=(t,a,b)=>say('stage',t,'quiet',[a,b])
 if(follow==='walk'){
  S('The man at Penn Shoe Repair is heating a boot over a kettle. Beth puts down a blue shoe small enough to fit under his palm.')
  L('Haven’t seen a sole like that in years. Left one in the bag?')
  B('Just the right. A woman at the home sent it after me. There was a penny in it.')
  L('I’ll have to peel the insole back. Could take the writing off.')
  B('I used to think the writing on the bottom was my bed number. Have a look.','listen')
  const how=action('The leather has gone stiff. A loose thread runs under the heel.',choice('steam','Use the steam from the kettle.'),choice('pencil','Make a rubbing on the fare.'))
  if(how==='steam'){
   S('Lee sets a cold spoon against the warm leather. A little strip of cloth rolls out of the heel.')
   L('Somebody had you down for a fitting every two months. Look. That last size is in a woman’s hand.')
   B('I was seventeen by the time I wore a six. Who kept going back to have me measured?','hurt')
   token='cloth';lead='Penn’s fitting book'
   note('Beth has the cloth strip. Lee will look for the fitting book when he opens tomorrow.')
  }else{
   S('Graphite darkens the paper around the letters S. PENN and a half moon of punched holes.')
   L('That’s my mum. She used to visit the homes with her case. She kept her rounds in the lid.')
   B('I’d like to know if she remembers me. Is she still here?')
   L('Upstairs. Starts her day at four. Come back for breakfast.')
   token='rubbing';lead='Breakfast at Penn’s'
   note('Beth has the rubbing. Lee’s mother used to visit Lowmere with a case of shoes.')
  }
  B('I’ve got the umbrella. You can have your sleeve back now.','warm')
 }else if(follow==='alone'){
  S('Eli stays on the platform. Under the bench, a tiny silver fish catches the sweep of a headlight.')
  R('That’ll be my fault. I put the cushions out to dry. Everything falls through.')
  E('Who had this seat before Beth?')
  R('You want me to start telling strangers when you ride my bus?')
  E('Fair enough.')
  const give=action('Ruby holds out a tray of keys, rings and folded notes.',choice('tray','Leave the fish with Ruby.'),choice('ticket','Pay to register a lost item.'))
  if(give==='tray'){
   R('I’ll put it in the window on the first run. People watch for their things.')
   S('She clips it up beside a picture of a child with a gap between her teeth.')
   E('Your daughter?')
   R('Me. I waited here once too.')
   token='window';lead='Ruby’s first run'
   note('Ruby kept the fish for the first run. She was one of the children at the depot.')
  }else{
   R('Don’t write a name on it. Just tell me which way the fish is looking.')
   E('Left.')
   R('Right, then. The person wearing it sees the other side.')
   S('Ruby tears off a counterfoil. The box marked FOUND BY is already full of names.')
   token='counterfoil';lead='Night lost property'
   note('The depot kept the silver fish. I have the counterfoil, already signed by three other finders.')
  }
  S('The next coach pulls out with both inside seats empty. Eli lets it go.')
 }else if(follow==='steps'){
  S('June is halfway up the tiled steps. Beth puts an orange beside her foot and backs off one stair.')
  J('You still peel them all in one go?')
  B('I can’t get it started. You do the first bit.')
  J('My hands keep doing this. It’ll stop in a minute.')
  const helpOut=action('A little window is open above the steps. The lobby can hear every word.',choice('window','Go up and close the window.'),choice('noise','Run the hand dryer below it.'))
  if(helpOut==='window'){
   S('A folded attendance card holds the sash up. Eli catches it before it hits the water.')
   E('June. Which side do I put this back?')
   J('Inside. Please.')
   S('The names stay folded in. June slips her hand through the gap and takes the card.')
   J('There’s one name I want you to see. Tomorrow. When I can ask her.')
   token='sash';lead='June’s morning class'
   note('June kept the attendance card. She wants to ask somebody in the morning class for an introduction.')
  }else{
   S('The dryer fills the stairwell. Beth draws the shape of a star in the steam. June draws a second one, six points instead of five.')
   J('There. You can turn it off.')
   B('It’s the laundry mark. The little pool at the hotel used the same one.')
   E('Who did the washing?')
   J('A night crew. I can take you in before they finish.')
   token='star';lead='The night laundry'
   note('June recognised a six-point laundry mark. The hotel’s night crew still uses it.')
  }
  S('The two women pass the orange back and forth until the peel hangs all the way to the drain.')
 }else if(follow==='table'){
  S('A phone rings on the little table. Beth lets it ring twice before she answers.')
  B('Hello, June. Yes. I’ll wait.')
  B('She’s getting her shoes. She’s worried I’ll be gone by the time she gets here.','hurt')
  E('How long do we have?')
  B('Long enough to make this look less like a meeting.')
  const wait=action('Rosa has left a box of things beneath the counter.',choice('draughts','Set up a game of draughts.'),choice('paper','Fold the paper menu into a boat.'))
  if(wait==='draughts'){
   S('Two red counters have been replaced with brass discs. Both carry the number of the coach.')
   B('If we’re playing for the bus, I want to be red.','warm')
   J('That’s what you said the first time.')
   B('You were the one who taught me?')
   J('You owe me sixpence. And I’ve still got the board we used to play on.')
   token='board';lead='June’s old board'
   note('June still has the board from Lowmere. The missing pieces look like coach tokens.')
  }else{
   S('Beth pushes the boat between the salt and the sugar. A wet finger stops it.')
   J('That boat owes me a penny.')
   B('You remember?','warm')
   J('We sent them down the overflow. They came out under the hotel. You could walk along there at low tide.')
   E('Can you still get through?')
   J('Ask the night porter. He used to race them with us.')
   token='paper';lead='The hotel overflow'
   note('June raced paper boats with the night porter. The channel beneath the hotel once led straight to the baths.')
  }
  B('Eli, would you mind taking your coffee over there for a bit?','warm')
  E('Take as long as you like.')
 }else if(follow==='shelter'){
  S('Across the footbridge, the old home has a glass extension. LOWMERE LIBRARY. The bell pull is still at a child’s height.')
  B('I used to come down after lights out and get my ear as close as I could. In case he rang quietly.')
  E('Do you want me to stand here?')
  B('Just hold the umbrella.','listen')
  S('Beth pulls the cord. Light comes through a strip of stained glass the colour of weak tea.')
  B('There’s a reply. Can you feel it?')
  const listen=action('The cord twitches twice. Somewhere in the building a book drops.',choice('hold','Keep the cord taut for her.'),choice('glass','Shade the glass with the umbrella.'))
  if(listen==='hold'){
   S('A child’s voice comes thinly down the speaking tube. Beth lets go of the cord.')
   B('All right. I won’t ring again. Go back to bed.','quiet')
   E('I thought it was a library.')
   B('It is. He wants us to come back when they open the reading room. He said to bring a pillow.')
   token='cord';lead='The reading room'
   note('Someone is sleeping above the library. Beth has an invitation for opening time.')
  }else{
   S('A hand behind the glass turns a card round. RETURNS AFTER MIDNIGHT. The last line is in blue crayon.')
   B('I made that sign. We used to sit by the door for anybody who got here late.')
   E('How did you know who to let in?')
   B('We didn’t. We let everybody in.','warm')
   S('A blank library card slides through the book slot. On the back is a drawing of an open door.')
   token='card';lead='After-hours returns'
   note('The night desk sent Beth a new library card. Her old sign is still in the door.')
  }
  B('I think I can walk the rest on my own. Will you wait until I turn the corner?','warm')
  E('I’ll be right here.')
 }
 if(cursor!==log.length)throw Error('Extra input')
 if(current)({place,stage,seat,wire,screen,turn}=current)
 else ending=true
 return {row:current,journal,heardLines,ending,place,stage,seat,wire,screen,turn,
  result:ending?{token,lead,reason,follow,witness,kept,heard,joined,price,trust}:null}
}
export function inspect55(r){
 if(!r||Object.keys(r).length!==4||r.version!==55||!okHistory(r.h)||!Array.isArray(r.log)||r.log.length>110||!arrangement(r.setup,r.h))return null
 try{
  const s=write55(r.h,r.log)
  if(s.row?.prepare){
   if(r.setup[2]==='june'&&s.stage!==2)return null
   ;[s.seat,s.screen,s.wire,s.turn]=r.setup
  }else if(r.setup[0]!==s.seat||r.setup[1]!==s.screen||r.setup[2]!==s.wire||r.setup[3]!==s.turn)return null
  return s
 }catch{return null}
}
export function advance55(r,k){
 const s=inspect55(r)
 if(!s?.row)return false
 if(s.row.prepare){
  if(positions.includes(k)){r.setup[0]=k;return true}
  if(k==='screen'){r.setup[1]=!s.screen;return true}
  if(k==='turn'){r.setup[3]=!s.turn;return true}
  if(wires.includes(k)){
   if(k==='june'&&(s.stage!==2||r.h[0]!=='relay'))return false
   r.setup[2]=k;return true
  }
  if(k!=='ready'||s.wire==='june'&&(s.seat==='vestibule'||s.screen||!s.turn))return false
 }else if(!s.row.choices.some(o=>o[0]===k))return false
 r.log.push(s.row.prepare?r.setup.slice():k)
 const after=write55(r.h,r.log)
 r.setup=[after.seat,after.screen,after.wire,after.turn]
 return true
}
export function validRide55(r,w){
 if(!r)return false
 const h=history55(w)
 return !!h&&!!inspect55(r)&&h.every((v,i)=>v===r.h[i]||i===1&&r.h[1]==='waiting'&&!!w.pool54.swim)
}
