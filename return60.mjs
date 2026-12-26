import {arc59} from './outside59.mjs'
import {climate57} from './weather57.mjs'

export const docks60={iris:'orchard',stern:'orchard',counter:'west',press60:'west',slip:'west',console:'west',back:'orchard'}
export const locations60={iris:'Iris Ward',stern:'Stern viewer',counter:'Returns office',press60:'Ticket press',slip:'Covered slip',console:'Trunk desk',back:'Iris Ward'}
const cast={68:'Eli',71:'Iris Ward',73:'Eddie Bell',84:'Ada',85:'Wren',90:'Della Doyle',91:'Martin Doyle',92:'Harbour Control',93:'West Pier'}
export const first60=()=>({v:60,log:[]})
export const panes60=['left','middle','right']
const weather60=[
 ['Rain',-2,'A rivulet runs over the guide. Use the two brass points.'],
 ['Fog',3,'The paper is damp at one end. The brass points are still sharp.'],
 ['Gale',-3,'The wind has knocked the carriage sideways. Line up the brass points.'],
 ['Snow',2,'The glass is cold. Turn the wheel until the points touch.'],
 ['Clear',-1,'There is a second edge on the cable. Match the brass points.']
]
const custody={
 hold:'I put the packet with the dry socks. If he doesn’t take it, it comes back with us.',
 own:'Ada gave me a page to carry flat. She says she’ll know if I folded it. She will.',
 cost:'The harbour master wants Finn’s key by twelve. He can come and fetch it. He lent it to Finn in the first place.',
 clerk:'A clerk came for your book. I asked him to describe it. He said “incriminating”.'
}
const price={
 hold:'I can let you sit here while I read. You’ll want the receipt.',
 own:'The girl got her own page. I’d like to buy a copy when they print it.',
 cost:'He put his name on the takings? God help him. He had to borrow the money to buy the first ticket.',
 clerk:'They rang for a sample of your writing. I told them you were left-handed. I hope that’s right.'
}
const timetable={
 sign:'I moved the first sailing for your hearings. Two cleaners had to swim for the bus. I owe them a trip.',
 one:'Beth’s visitors have learnt the times. They stand on the quay with their shoes in little bags. They think the water comes in.',
 audit:'I’ve got half a theatre on my hands. They can’t pay the crew, so the crew are taking the ferry out of spite.'
}
function* story(prev,s){
 const d=prev.result
 let p='',n=0,deal,read,seat,first,ink,call,ask,proof,terms,way,hand
 const book=t=>s.book.push(t)
 const go=(...keys)=>({at:'return-walk-'+n,walk:true,choices:keys.map(k=>[k,locations60[k]])})
 function say(actor,text,choices,shot,emotion='quiet',gesture='rest'){
  return {at:'return-'+(++n),walk:false,actor,speaker:cast[actor],place:p,shot:shot||(p==='counter'?'medium':p),
   emotion,gesture,text,choices:choices||[['go','Continue']]}
 }
 const N=(t,shot,c)=>say(docks60[p]==='west'?93:85,t,c,shot)
 const E=(t,c)=>say(68,t,c),I=(t,c)=>say(71,t,c),M=(t,g='listen',m='quiet',shot='portrait',c)=>say(91,t,c,shot,m,g)
 const A=(t,c)=>say(84,t,c),D=t=>say(90,t),H=t=>say(92,t)
 p=yield go('iris')
 yield N('Iris is ironing a shirt on the chart table with the bottom of a hot pan. There is a small black stripe across the cuff.')
 yield I('If you need a clean one there’s another one under the onions.')
 yield E('How do you get the smell out?')
 yield I('Of the onions? You can’t.')
 yield I(custody[d.version])
 yield I(timetable[d.record])
 yield E('You said Martin might be on the run back.')
 yield I('They put him ashore last Tuesday. He turned in a boat with one passenger too many.')
 yield E('How many?')
 yield I('One.')
 yield N('On the other bank a delivery drone dips below the level of the flood wall. Three seconds later its shadow goes by on the water.')
 yield I('A return on its own pays the skipper the whole fare. Gets somebody home after the last bus. They want me to say I saw who got off.')
 deal=yield I('I saw a boot. What do I do with a boot?',[
  ['small','Ask her to say exactly that.'],['keep','Offer to keep her off the sheet.'],['trade','Ask why she was watching his boat.']])
 if(deal==='small'){
  yield E('Which foot?')
  yield I('Left. I remember wondering where the other one was.')
  yield E('Put that down.')
  book('Iris can identify a left boot. Nothing more.')
 }else if(deal==='keep'){
  yield E('I can make the crossing without a witness.')
  yield I('You can make the crossing without a friend too. Don’t make a habit of it.')
  book('I offered to leave Iris out of the report. Her sighting is private.')
 }else{
  yield I('He got my job. I wanted to see how well he did it.')
  yield E('And?')
  yield I('He waited till a man put down his tea before he used the horn. I’d have gone straight through the cup.')
  book('Iris applied for the late run herself. She can’t judge the claim.')
 }
 yield I('He left two prints in the stern box. The traffic cameras take a pair every time the bridge goes up.')
 yield E('Finn told me to look back at the hotel.')
 yield I('Take a look. I’ll do the other sleeve.')
 book('Compare the bridge photographs at the stern before crossing to West Pier.')
 p=yield go('stern')
 s.sky=+p.slice(-1);p='stern'
 const [sky,drift,instruction]=weather60[s.sky]
 s.index=(s.sky+(d.letter==='square'?1:0)+(d.mark==='two'?1:2))%3
 s.offset=drift
 yield N('Eli stands with his back to the water. The cradle has come to rest one window along from 206. A sleeve is waving from the rail.')
 yield I('The empty rooms steam up first. They’re where the boiler vents. With somebody inside you leave the vent shut.')
 yield E('So the clear one has somebody in it.')
 yield I('Or had. Look at the times.')
 yield N('The brass viewer takes both prints. The second was made eleven minutes after the first.','scope')
 yield {...N(instruction,'scope',[['focus','Lock the two prints']]),dial:true}
 s.offset=0;s.aligned=true
 read=yield N('Which window stayed clear in both photographs?','scope',[['left','Left'],['middle','Middle'],['right','Right']])
 s.sharp=read===panes60[s.index]
 if(s.sharp){
  yield N('The slats of the blind match. A hand has shifted from the cord to the sill. The cuff has a black stripe.','scope')
  yield E('There’s an arm in the coat.')
  yield I('Have another look. The hand is inside the room.')
 }else{
  yield N('Eli marks a glimmer in the steam. When he tilts the glass, the glimmer follows his thumb.','scope')
  yield I('Take the prints along. He used to read them for a living.')
 }
 book(sky+' at the stern. '+(s.sharp?'A striped cuff behind the '+read+' pane. The coat was outside.':'I marked the '+read+' pane. A reflection may have fooled me.'))
 yield N('Inside the case a paper ticket is stuck to the velvet. WREN. RETURN. 04. No outward half.')
 yield I('If you’re going to take the boat, take the whole boat. West Pier. Other side of the ward. He’s on returns till the cases come down.')
 yield E('Which cases?')
 yield I('The ones with handles. You’ve got a one-track mind.')
 book('Take Wren across the basin. The returns office is along the west side of the ward.')
 p=yield go('counter')
 yield N('A boy’s height has been pencilled against the doorpost. Someone has carried on measuring him past the top of the door.')
 yield M('Give us a moment. I’ve just lost a glove.','rub')
 yield E('It’s clipped to your chest.')
 yield M('That’s how I know I’ve lost one.','offer','warm','clip')
 yield {...N('He turns the ticket round in his fingers without looking at it. By the fourth turn he has torn a perfect square out of one corner.','hands'),prop:'turn'}
 yield M(price[d.version],'fold','guarded')
 if(d.edit==='amend')yield M('Before you do me any favours, there’s a bin under the counter. I do my own corrections.','withdraw','guarded')
 else yield M('Ada says you gave the pencil back. I like that in a man.','listen','warm')
 if(d.letter==='square'){
  yield {...N('He finds the thumb in Ada’s drawing and puts his own over it. His mouth moves once.','hands'),prop:'thumb'}
  yield M('I thought he was doing that for me. I used to tell people my father could take his thumb off.','rub','hurt')
  yield E('Was he your father?')
  yield M('Between six and quarter past.')
 }else{
  yield {...N('Martin unfolds the blank half of Ada’s letter. Without lifting his pencil he draws a very small boat with a very large bed.','hands'),prop:'boat'}
  yield M('We were going to live on one. She’d do the beds and I’d keep the water out.','mark','warm')
  yield E('You were going to have passengers?')
  yield M('She thought we would. I was hoping we wouldn’t.')
 }
 ask=yield M('What did my mother tell you I wanted?','listen','quiet','portrait',[
  ['name','Tell him about restoring his name.'],['key','Ask what he meant by leaving the key.'],['space','Let him finish the letter.']])
 if(ask==='name'){
  yield E('She’d like the city to admit you were there.')
  yield M('The city knows. I get a bill on my birthday for that coat.','rub','guarded')
  yield E('Every year?')
  yield M('Only the years I move. It’s how I find out she’s told them where I live.','withdraw','quiet')
 }else if(ask==='key'){
  yield E('She thought the key was permission to put your name back.')
  yield M('It’s the key to my flat. I wanted her to see how nice I’d made it.','withdraw','hurt')
  yield M('She got as far as the stairs, then took it to the office to have it weighed.','rub','quiet')
 }else{
  yield {...N('He writes for a while. In the next room somebody counts down from thirty. At eleven he folds the paper and writes on the outside.','hands'),prop:'letter'}
  yield M('I wrote that I wasn’t frightened. Then I wrote “I was”. Will you tell her which order?','fold','hurt')
  yield E('Yes.')
  book('I owe Ada the order of Martin’s two sentences.')
 }
 yield E('Should your name go on the window round?')
 yield M('On the wages. Keep it off the list of children. I’m still working for some of those people.','mark','guarded')
 book('Martin will sign for work. He has refused permission to name him as a child on the round.')
 if(d.loan==='cover')yield E('I gave Finn my word about the public copy. I can take your signature in the wages office. It stays there.')
 yield M('Fine. Now take a look at the number on that ticket.','offer','quiet','hands')
 yield E('Four.')
 yield M('That was the fourth time I brought the same woman back. Now they say she’s only entitled to one return.','withdraw','quiet')
 seat=yield M('She’s out on the slip. If you go and see her, she’ll ask what you do.','listen','quiet','medium',[
  ['visitor','Go as a visitor. Leave the book here.'],['official','Tell her you’re checking the fare.']])
 yield M('The press will give you a copy if you can make it behave. When the ward used to be full we’d wind it backwards.','mark','warm')
 book(seat==='visitor'?'I left my papers with Martin. This is a private visit.':'I will tell the passenger what the hearing is about.')
 for(let i=0;i<2;i++){
  p=yield go(...(!first?['slip','press60']:[first==='slip'?'press60':'slip']))
  if(!first)first=p
  if(p==='slip'){
   yield N('A wet left boot stands on a bench. A thin line runs from its heel to a speaker in the canopy.','cord')
   yield D('Would you put that up on the seat? The water’s coming in.')
   yield E('It’s up already. The boot’s there.')
   yield D('I meant my leg.')
   yield N('The seat is dry. Beneath it a small green word scrolls across the call box. DELAYED.')
   yield E('Della?')
   yield N('Eli takes the warm receiver off its hook. A voice comes through without the little hiss of the speaker.')
   yield D('I’ve been listening to myself ask for that for twenty minutes. Would you pull the cord?')
   if(first==='press60')yield E('The times on the slips were all the same. Is this Tuesday night?')
   call=yield N('Two cords. One runs to the public address horn. One is knotted into a loop under the bench.','cord',[
    ['loop','Pull the loop by the passenger’s knee.'],['horn','Call the attendant on the horn.']])
   s.call=call
   if(call==='loop'){
    yield N('The green word goes dark. For a moment Eli can hear cutlery and a game of cards in progress.')
    yield D('Oh, that’s better. I’ve won a hand since I asked you.')
    yield E('Where are you now?')
    yield D('In the ward above your head. They took me up when I came off the boat. I’ve asked them to fetch my shoe.')
    book('The cord stopped the replay. Della is speaking live from the ward.')
   }else{
    yield H('Passenger call received. Your wait is now four minutes.')
    yield D('That’s three minutes better than yesterday.')
    yield N('The little box stamps a fifth call. Martin shouts something through the glass. The horn swallows the last word.')
    book('The horn made another fare claim. A fifth call is on the public line.')
   }
   if(seat==='visitor'){
    yield E('I left my book in the office. There’s a letter for you.')
    yield D('Tell him I went in.')
    yield E('Where?')
    yield D('His flat. It’s lovely. I sat on the floor for an hour. He hasn’t bought a chair.')
   }else{
    yield E('I’m checking a fare that was paid four times.')
    yield D('Then please put down that my son had to carry me. And that he washed my hair before the nurse could get to me.')
    yield E('Do you want that in the report?')
    yield D('The carrying. The other part’s for you.')
   }
   yield D('The first time he came to fetch me, I wouldn’t go. I was waiting for a little girl to come down.')
   yield E('Did she?')
   yield D('I can’t see the top of the lift from here. I can see her sleeve.')
   s.skip=true
   yield N('Above the bench a clock with a sweep hand loses eleven minutes in a single tick.')
  }else{
   yield N('Two rolls. The blue one is punched once for each body. The white one records each time a passenger asks to come home.','ticket')
   if(first==='slip')yield N(call==='horn'?'Five holes on white. Only one on blue. The last hole is still warm.':'Four holes on white. The blue paper has a single punched square.','ticket')
   else yield N('On the top four slips the minute hand is in exactly the same place. One corner has already been torn out.','ticket')
   yield E('The blue one’s got a stripe.')
   yield M('One stripe means one body. When we find two bodies using one name we draw a second stripe.','listen','quiet','press60')
   yield E('What happens if I turn the wheel back?')
   yield M('You’ll get the very first request. It’ll eat the last one.','mark','quiet','press60')
   ink=yield N('The press has enough ribbon for one pull.','ticket',[
    ['blue','Keep the passenger count on blue.'],['white','Take the latest call on white.'],['wind','Wind back to the first request.']])
   s.ink=ink
   s.paid=ink==='blue'
   if(ink==='wind'){
    yield N('The newest slip curls round the drum and shreds. A girl’s handwriting appears on the first. “Keep the boy on my left.”','ticket')
    yield E('That was Della’s line.')
    yield M('Read the other side.','mark','quiet','ticket')
    yield N('Under the glue, a small square buckle pressed into the paper. The writing is Ada’s.','ticket')
    book('The first request bears Ada’s writing. I lost the last call to get it.')
   }else if(ink==='blue'){
    yield N('One fare. The punched square is a perfect fit for the scrap Martin has in his palm.','ticket')
    yield M('It’ll get me paid. It won’t get the other calls answered.','fold','quiet','press60')
    book('I saved the one physical crossing. Martin can use it as a pay stub.')
   }else{
    yield N(call==='horn'?'The last call is in Eli’s voice. His own hand reaches for the stop.':'The last sound on the call is somebody taking a breath to speak. The printer draws the breath as a low hill.','ticket')
    yield E('There’s a charge for the silence.')
    book(call==='horn'?'I kept the horn call I made. It now carries my voice.':'I kept the last pause on the wire, with a charge against it.')
   }
  }
 }
 p=yield go('counter')
 yield M('How many times did you hear her ask for her leg?','listen','quiet')
 yield E('Once. She said she heard it all afternoon.')
 yield M('They keep a call alive till somebody gets the passenger all the way home. The ward is still a stop on the way.','mark','guarded')
 yield E('So the other three times you brought her back…')
 yield M('I went out for the rest of her things. Her coat. Her stick. A little box she keeps her teeth in. I charged each one as a passenger.','rub','hurt')
 yield E('Those fares pay for people. I can’t make the stick a person.')
 yield M('You can get somebody to go back with her. Put me down as the second passenger. I’ll turn my coat inside out and look surprised.','offer','warm')
 yield N('A lamp on the trunk desk lights up across the footbridge. Martin glances at it, then lays the blue scrap on the counter.','ticket')
 proof=yield M('If you ask for the original they’ll know which room she’s in.','withdraw','guarded','portrait',[
  ['desk','Take the lift to the exchange. Request the live wire.'],['pass','Keep the ward out of the inquiry.']])
 if(proof==='desk'){
  p=yield go('console')
  yield N('A paper cup slides along the desk. Eddie catches it one inch from the edge.')
  yield say(73,'It’s been doing that since they tilted the building. You get used to it.')
  yield E('What does a passenger hear when the city puts them on hold?')
  yield say(73,'Whatever was happening the last time they picked up. It’s supposed to be a comfort.')
  yield N('Eddie feeds the white line into the desk. The ward number comes up in the log before he can put a thumb over it.')
  yield say(73,'I can make this a short call. Who’s on the other end?')
  const target=yield N('Two sockets light together.','console',[['ward','Listen to the room.'],['boat','Listen to the crossing.']])
  proof=target
  if(target==='ward'){
   yield D('No, I know how to do stairs. Turn me round and I’ll go up backwards.')
   yield N('A man laughs. A chair scrapes. Della says his name so softly that Eddie reaches for the gain.')
   yield E('Leave it there.')
   book('I heard Della planning the stairs. The ward number is on the audit log.')
  }else{
   yield I('Port side. Give me the foot first. That’s it. I’ve got you.')
   yield E('You said you only saw a boot.')
   yield N('The same three sentences again. This time Eli can hear the water going out under the boat.')
   book('Iris took the weight on the gangway. The exchange logged Della’s room.')
  }
  yield say(73,'The city gets paid every time it plays you the silence. I’ve been trying not to breathe.')
  p=yield go('counter')
  yield M('You went up, then. Did they ask for her number?','withdraw','quiet')
  yield E('They had it before we spoke.')
 }else{
  yield E('Nobody needs to know her bed number.')
  yield M('That’s a mercy. They’ll have the rent up before she’s out of it.','listen','warm')
  book('We left the line alone. Della’s room stayed private.')
 }
 if(!s.sharp){
  yield {...N('Martin holds the photographs to the frosted glass and slides one across the other.','hands'),prop:'photographs',pane:s.index}
  yield {...M('The '+panes60[s.index]+' one stayed clear. Look at the hand. That’s my shirt.','offer','quiet','hands'),prop:'photographs',pane:s.index}
 }else{
  yield E('The hand in the '+read+' window had a black stripe on the cuff.')
  yield {...M('Mine. We buy them by the dozen. She wears one to bed.','offer','quiet','hands'),prop:'photographs',pane:s.index}
 }
 yield M('We put her old coat on the rail so she could see it coming down. You can tell her a room is empty. Try telling her a child got home.','rub','hurt')
 if(seat==='visitor'){
  yield E('She said she likes your flat. She’d like it better with a chair.')
  yield N('He looks through the glass at the long bench. He is measuring it.','medium')
 }else yield E('She wants me to say you carried her. I think she’d like you to know she said it.')
 const choices=[['pay','Settle one fare. Martin repays the other trips.'],['hearing','Keep the calls open for a public hearing.']]
 if(deal!=='keep'&&(proof==='boat'||(s.sharp&&deal==='small'&&ink==='blue')))choices.push(['crew','Ask Iris to claim the trips as crew relief.'])
 terms=yield M('Do I have a job tomorrow?','listen','guarded','portrait',choices)
 if(terms==='pay'){
  yield E('If you give them back the other three fares. I’ll sign for this crossing.')
  yield M('There goes the chair.','fold','hurt')
  book('Martin keeps his run and owes three fares. Della’s next trip is unfunded.')
 }else if(terms==='hearing'){
  yield E('There’s a public hearing. Your work goes on the sheet, with your permission. Nothing about the children.')
  yield M(d.loan==='cover'?'Use my badge number. Keep the signature in the wages office.':'I’ll sign for the hours. I’d like them to see how many.','mark','quiet')
  yield M('I’ll have to leave the boat tied up till they call me. What do I tell the people on the late run?','withdraw','hurt')
  book('The claim is open. Martin’s late boat is tied up until the hearing.')
 }else{
  yield E('Iris helped on the crossing. I can ask her to put those hours against the crew fund.')
  yield M('You’ll have to tell her what it does to her pension. She’ll say yes before you’ve finished.','withdraw','quiet')
  book('Ask Iris about crew relief before sending the claim. It draws on her own fund.')
 }
 s.open=terms==='hearing'
 yield {...M('Take the key back to my mother. Tell her I’ll be in if she comes round after tea.','offer','warm','hands'),prop:'key'}
 yield {...N('At the bottom of the envelope he writes “A chair is on its way”.','hands'),prop:'envelope'}
 way=yield M('You can have one more passenger on the way back. Who do you want to put down?','listen','quiet','medium',[
  ['beth','Save a seat for Beth.'],['leave','Keep the space for an unlisted walker.']])
 book(way==='beth'?'A seat on Wren is held for Beth.':'We saved a seat for whoever comes down to the water last.')
 p=yield go('back')
 yield I('I’ve been wearing this shirt six years. First day anybody’s looked at the cuffs.')
 if(proof==='boat')yield E('I heard you take her weight. Why didn’t you tell me?')
 else yield E('It was your boot, wasn’t it?')
 yield I('I saw hers. The one on the seat is mine. She took it off me halfway up the gangway and asked how I expected her to walk in it.')
 if(terms==='crew'){
  yield E('They can take the hours out of your crew fund. It comes off your pension. Can you afford that?')
  yield I(deal==='trade'?'No. And I won’t. You know why I wanted his job. Sign for the crossing and leave me out of it.':'Two hours. I’ll give you two hours. Tell him the rest has to come out of his pocket.')
  terms=deal==='trade'?'refused':'split'
  book(terms==='refused'?'Iris declined. One fare stands and Martin owes three.':'Iris gave up two hours. Martin owes one fare.')
 }else if(terms==='hearing')yield I('Then I’ll have to do the late run. Don’t offer to help. Last time you tied up the boat we lost a post.')
 else yield I('He’ll pay up. Every time somebody tips him he says it’s for the boat and puts it under the floor.')
 yield N('A quiet knock on the receiver. Ada is waiting at the other end.')
 yield A('Did he know who it was from?')
 if(ask==='space'){
  yield E('He wrote he wasn’t frightened. Then he wrote that he was. He wanted you to know the order.')
  yield A('Tell him I know. You can only see the water when you open your eyes.')
 }else if(d.letter==='square')yield E('He put his thumb over yours. It was a very good fit.')
 else yield E('He filled in the other half. There’s a boat on it. And a double bed.')
 hand=yield A('Do you want to know what I wrote on the outside?',[
  ['tell','Ask her to read it.'],['wait','Let Martin keep it.']])
 if(hand==='tell'){
  yield A('“You got me home.” I should have put the date.')
  yield E('You still can.')
  yield A('Which one?')
 }else{
  yield E('It got where you sent it. That’s enough for me.')
  yield N('For once there is no scratching on the other end. Ada has put down the pencil.')
 }
 s.settled=true
 yield N('Across the water the navigation lights go out, one after another. In the dark the horn on the slip gives a single short blast.')
 yield H('Wren, remain alongside. We have a request for a passenger transfer at altitude.')
 yield I('This is a boat.')
 yield H('We know. Can you tell your passenger to look up?')
 book('A request from the air desk arrived at the waterline. Iris kept the channel open.')
 return {deal,read,seat,first,ink,call,ask,proof,terms,way,hand,sky:s.sky,sharp:s.sharp,index:s.index,version:d.version}
}

// Rebuild everything portable from choices. Dial movement is reversible.
// Only the final registration goes into the log, so a player can turn
// the wheel as often as necessary without bloating or timing out a save.
export function inspectReturn60(w,prev=arc59(w)){
 if(prev?.v!==59||!prev.done)return null
 const d=w.return60===undefined?first60():w.return60
 if(d?.v!==60||!Array.isArray(d.log)||d.log.length>190||Object.keys(d).some(k=>!['v','log','dial','miss'].includes(k)))return null
 const s={v:60,book:[],previous:prev,started:d.log.length>0,index:0,sky:null,offset:0,aligned:false,sharp:false,settled:false,paid:false,open:false}
 const it=story(prev,s)
 let step=it.next()
 for(const k of d.log){
  if(step.done||typeof k!=='string'||k==='stern')return null
  const key=/^stern[0-4]$/.test(k)?'stern':k
  if(!step.value.choices.some(([id])=>id===key))return null
  step=it.next(k)
 }
 const row=step.done?null:step.value
 if(Object.hasOwn(d,'dial')){
  if(!row?.dial||!Number.isInteger(d.dial)||Math.abs(d.dial)>4)return null
  s.offset=d.dial
 }
 if(Object.hasOwn(d,'miss')&&(!row?.dial||!Number.isInteger(d.miss)||d.miss<1||d.miss>3))return null
 s.miss=d.miss||0
 return {...s,row,done:step.done,result:step.done?step.value:null,targets:row?row.walk?row.choices.map(([k])=>k):[row.place]:[]}
}
export const status60=w=>w?.outside59?inspectReturn60(w):null
export function advance60(w,key){
 const s=status60(w)
 if(!s?.row)return false
 if(!s.row.dial&&!s.row.choices.some(([id])=>id===key))return false
 const d=w.return60??=first60()
 if(s.row.dial){
  if(key==='minus'||key==='plus'){
   d.dial=Math.min(4,Math.max(-4,s.offset+(key==='minus'?-1:1)))
   return true
  }
  if(key==='assist'&&s.miss>=2){d.dial=0;return true}
  if(key!=='focus')return false
  if(s.offset!==0){d.miss=Math.min(3,s.miss+1);return true}
  delete d.dial;delete d.miss
 }
 if(!s.row.choices.some(([k])=>key===k))return false
 if(key==='stern'&&![0,1,2,3,4].includes(w.weather))return false
 d.log.push(key==='stern'?key+climate57(w.weather):key)
 return true
}
export function after60(s,id){
 if(!s?.done)return ''
 const {terms,way,proof,ink,hand,ask}=s.result
 const fare=(pay,hearing,split,refused)=>({pay,hearing,split,refused})[terms]
 switch(id){
 case 'iris':return fare('Iris counts out three fares from a tin under the floorboards. She leaves a note in it for the boat.',
  'Iris takes the late run off the board and writes her own number against it. She asks Eli to wake her at five.',
  'Two hours have come off Iris’s card. One fare is still owing. The clerk has made three copies of the receipt.',
  'Iris has put in for the next late run. This time she hands Eli the application to read.')
 case 'counter':return fare('Martin is pricing up chairs in a catalogue. All the cheap ones have three legs.',
  'A piece of striped cloth hangs across the counter. A note asks the passengers to give their names to the union.',
  'Martin has put one hour back on Iris’s card. The second will have to wait until payday.',
  'The application for the next late run is lying open. Martin has left the box for a second skipper blank.')
 case 'slip':return proof==='pass'?'The lamp on the bench is dark. There is no ward number on the register.':'Someone has covered the ward number with the price of a cup of tea.'
 case 'press60':return ink==='wind'?'Four little shreds of white paper have collected in the teeth of the press.':'One roll is shorter by the width of a glove.'
 case 'console':return proof==='pass'?'Eddie has left both sockets out. The ward keeps its number.':'A ward number glows on the desk. Beside it Eddie has written “wrong floor”.'
 case 'stern':return hand==='tell'?'Ada has written today’s date in pencil on the envelope.':'The flap of Ada’s envelope is still sealed.'
 case 'board':return way==='beth'?'Beth’s place is marked with a folded programme.':'An empty place has been left near the gangway.'
 case 'helm':return ask==='space'?'There are two sentences in the log, one below the other, in the right order.':'A red lamp on the radio is waiting for a reply from above.'
 default:return ''
 }
}
