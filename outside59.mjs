import {arc58,advanceArc58,echo58,places58,floors58} from './delivery58.mjs'
export const places59={...places58,alley:'Ash Lane',shed:'Bicycle shed',bell:'Laundry bell',pane:'Outside 206'}
export const floors59={...floors58,alley:0,shed:0,bell:1,pane:2}
export const first59=()=>({v:59,log:[]})
const cast={68:'Eli',78:'Esther Pike',81:'Beth Mercer',84:'Ada',85:'The Merrow',88:'Sylvie Nash',89:'Finn Doyle',90:'Della Doyle'}
const lights=[['amber','Amber · Wait'],['red','Red · Shut'],['green','Green · Open']]
export const sky59=[
 ['Rain','Rain is running down the outside of the glass. The lower marks vanish each time the gutter empties.','shade'],
 ['Fog','The glass is milk white. Somebody has drawn a face on the warm side.','breath'],
 ['Gale','The frame lifts off its catch on each gust. A sliver of brass rattles in the groove.','brace'],
 ['Snow','The frost is thickest over a circular patch. It softens in a little cloud when Ada speaks.','breath'],
 ['Clear','The low sun throws a second copy of the sign across the pane. The two images refuse to line up.','shade']
]
const street={
 sign:'Iris has moved the first sailing for your hearing. She says any earlier and she’ll have to put yesterday’s date on it.',
 one:'There’s a line for Beth’s table. One man brought a folding chair. The man behind him bought it off him.',
 audit:'The accounts are frozen. Somebody at the Crown is taking bets on which of us can get the bank to answer first.'
}
const carried={
 white:'Ada has threaded the closed bud through a buttonhole. Every time she bends over she stops to check on it.',
 red:'A carnation is coming apart on Eli’s lapel. Ada catches a petal and slides it under the band of her watch.',
 bare:'Ada takes the folded paper from her pocket. She rubs out the bottom of the six and draws it again, a little rounder.'
}
const label={
 sign:'Seven hearings. I’ll come in for the first one. I can’t do Tuesdays. I do the hospital on Tuesdays.',
 one:'Beth sent me a form. Where it says “relationship to child” I’ve put the hours I worked.',
 audit:'The Crown stopped paying the meter on this line. I’ve put my own money in. We’ve got a little while.'
}
function* outside(prev,s){
 const d=prev.result,personal=d.trust==='exact',privateLine=d.signal==='line'
 let p='',n=0,first='',promise='',loan='',lamp='',mark='',law='',witness='',edit='',version='',trace='',letter=''
 const note=t=>s.book.push(t)
 const go=(...ids)=>({walk:true,choices:ids.map(id=>[id,places59[id]]),at:'outside-step-'+n})
 function say(actor,text,choices,shot,emotion='quiet',gesture='rest'){
  return {actor,text,place:p,speaker:cast[actor],walk:false,at:'outside-'+(++n),choices:choices||[['go','Continue']],
   shot:shot||(p==='desk'&&actor===78?'portrait':p==='shed'?(actor===89?'portrait':'medium'):p),emotion,gesture}
 }
 const N=(t,shot,c)=>say(85,t,c,shot),A=(t,c,m='quiet',g='listen')=>say(84,t,c,null,m,g),E=(t,c)=>say(68,t,c)
 const F=(t,m,g,shot,c)=>say(89,t,c,shot,m,g),D=(t,c)=>say(90,t,c),B=t=>say(81,t),S=t=>say(88,t),P=(t,c)=>say(78,t,c)
 p=yield go('alley')
 yield N(carried[d.gift])
 if(personal){
  yield S('My back stairs. Here.')
  yield E('There aren’t any stairs.')
  yield S('That’s what Mum called them in front of customers. If you said lift they’d turn up on Sundays with a pram.')
  yield A('Was that before or after they put a floor in it?')
 }else{
  yield N('A bicycle stands up against the shutter. Sylvie has left an oily handprint on the saddle. Ada wipes it off with the edge of her sleeve.')
  yield A('I went back to ask her about the ring. She told me what the woman said. “Only till six.”')
  yield E('I wanted you to hear it from her.')
  yield A('I’d like to know when you made that decision for me.')
 }
 yield A(street[d.record])
 yield N('Far up the wall, a little red spot slides down the drainpipe. It stops at the laundry. Somewhere over Eli’s head a cup breaks.')
 yield A(d.shared?'If I was the day guest in 206, I ought to remember leaving. I can see the outside of the glass. Nothing in between.':'There was another half to that day upstairs. I left before we could look at it.')
 promise=yield A('Can we do a thing? If I get a bit of it back, don’t put the rest in for me.',[
  ['wait','Let her describe it first.'],['compare','Offer to keep separate accounts.'],['doubt','Ask what would change her mind.']])
 if(promise==='wait'){
  yield E('I’ll wait. You say when.')
  yield A('You say that beautifully. Let’s see how you do.')
 }else if(promise==='compare'){
  yield E('I’ll draw what I see. Don’t look over till you’re done.')
  yield A('Give me the short pencil. I can do a better line with that.')
 }else{
  yield A('A window that won’t open. Somebody who was there. I don’t know. You go first.')
 }
 note(({wait:'I promised to let Ada speak first.',compare:'We’ll compare separate drawings.',doubt:'Ada wants me to test her account.'})[promise])
 p=yield go('shed')
 yield N('The repairman pumps air into a tyre. He takes the valve out and lets it all go.','bike')
 yield F('There. Hear it?','quiet','listen')
 yield E('I hear you letting the air out.')
 yield F('Bit of glass goes in when the tube’s full. Disappears when it’s flat. Put your ear to it.','warm','mark')
 yield N('Under the hiss, a tiny click on each turn of the wheel.','reflector')
 yield A('Finn?')
 yield F('Oh, no.','hurt','withdraw')
 yield A('Good morning to you too.')
 yield F('I told myself if I ever saw you again I’d start with how tall you were. That was when you were eight.','warm','listen')
 if(personal)yield S('He used to measure you against the pump. I wasn’t allowed to use it till I could put my chin on the handle.')
 else yield E('Sylvie said to look for a man with a light in his hand.')
 yield F('She got the bicycle back then. I’ve still got the other half of the lamp.','quiet','offer')
 yield N('A split in the brass band on his thumb. A thin white line runs through it.','hands')
 yield A('Beth’s got a ring with that bit missing.')
 yield F('Everybody on windows had one. Poor man’s knocker. Cut it through if you value your thumb.','guarded','offer','hands')
 yield E('Do you remember putting this girl in your cradle?')
 yield F('I remember taking her out of it.','hurt','rub')
 yield F('Somebody would ring from the laundry. I’d go up, take the washing off and there she’d be. Happy as a king in her little green coat.','quiet','listen')
 yield A('Who put me in?')
 yield F('My sister. Della. She’d do anything for a bit of money in those days.','guarded','withdraw')
 loan=yield F('If I lend you the lamp, can you keep our name out of your book?','guarded','offer','portrait',[
  ['cover','Promise to keep the Doyles off the public copy.'],['credit','Refuse to promise for his sister.']])
 if(loan==='cover'){
  yield E('I’ll put the job down. No family names on the public sheet.')
  yield F('Here. Give it a turn and a half. You’ll see where she used to sit.','warm','offer','hands')
  s.reflector=true
 }else{
  yield E('I can ask her what she wants.')
  yield F('Right. Then you can use the light out there on the wall. Works when it feels like it.','guarded','withdraw')
  if(personal){
   yield S('Use mine. The back comes off if you press it in the right place.')
   s.reflector=true
  }
 }
 yield F('Two stops. Laundry’s the first. The little balcony’s level with the bedroom. Stay inside the rail.','quiet','listen')
 yield E('And if somebody rings?')
 yield F('An open hand is green. Closed fist is red. Finger in the air means wait for amber. That’s the way we did it before we had a bell.','quiet','mark')
 note(loan==='cover'?'I gave Finn my word. No Doyle names on the public copy.':'I made no promise about the names. I owe Della a chance to speak for herself.')
 note('Green opens. Red shuts. Amber waits. The yard cradle goes up past the laundry to 206.')
 for(let i=0;i<2;i++){
  const key=yield go(...(!first?['bell','pane']:[first==='bell'?'pane':'bell']))
  p=key.startsWith('pane')?'pane':'bell'
  if(!first)first=p
  if(p==='bell'){
   yield N('A green coat hangs by the call wire. One cuff is shiny, worn to the shape of a wrist.','coat')
   yield A('That would fit me now.')
   yield E('It would fit me.')
   yield N('A small pocket has been sewn inside the left breast, sideways. Its lining is checked flannel.','coat')
   trace=yield A('That’s where you’d keep something if you were lying down.',[
    ['hem','Follow the stitching under the pocket.'],['ear','Put an ear to the call wire.']])
   if(trace==='hem'){
    yield N('A length of striped tape unrolls out of the seam. Three marks in soft pencil. A fist. A single raised finger. An open hand.','coat')
    yield A('It’s a sleeve inside a sleeve. You put your hand through the coat and the person next to you can hold it without anyone seeing.')
    note('Inside the coat a fist, a raised finger, an open hand. Two people could share a sleeve.')
   }else{
    yield N('At first, a low wind down the copper. Then a woman’s voice, as close as a mouth against a teacup.')
    yield D('Shut, wait, open. If you’re coming up, keep the boy on your left.')
    yield E('What boy?')
    yield N('The wire twists and goes quiet.')
    note('The voice on the wire said to shut, wait and open. She expected a boy on the left.')
   }
   if(first==='pane')yield A('The little hand in the glass was on the left too.')
   yield N('The old interlock still has three working lamps. It accepts a sequence of hand signals.')
   const answer=['red','amber','green'],signs=['the closed fist','the raised finger','the open hand']
   for(let j=0;j<3;){
    const hint=s.slips>1?'Finn’s order. Red, then amber, then green.':s.slips?('Try '+signs[j]+' next.'):
     (j?'The cable takes the strain. '+j+' of three catches released.':trace==='hem'?'Fist. Finger. Open hand. Which lamp comes first?':'Shut. Wait. Open. Which lamp comes first?')
    const pick=yield N(hint,'bell',lights)
    s.signal=lights.findIndex(([k])=>pick===k)+1
    if(pick===answer[j]){
     j++
     s.catches=j
    }else{
     s.slips++
     yield N('The '+pick+' lamp comes on. The catch won’t turn. The earlier catches are still free.','bell')
     if(s.slips>=3){
      yield A('Give me your hand. I’ll do it once, then you do the last one with me.')
      s.assist=true
      while(j<3){
       yield N('Ada holds up '+signs[j]+'.','bell',[lights.find(([id])=>id===answer[j])])
       s.signal=lights.findIndex(([id])=>id===answer[j])+1
       s.catches=++j
      }
     }
    }
   }
   yield N('The line opens. Three feet below the rail a small loudspeaker clears its throat.')
   yield D('That’ll do. I’ve got you.')
   yield A('Is that a recording?')
   yield D('I hope not. I sound ninety.')
   yield E('Della Doyle?')
   yield D('Ask my brother to stop sending people up here to apologise for him.')
   yield D('If you’re looking for 206, go round to reception and ask Esther to connect the two halves. I can hardly hear you out there.')
   note('Della is still on the laundry line. Esther can connect the call inside the Merrow.')
  }else{
   s.sky=Number(key.slice(4))
   const [name,condition,tool]=sky59[s.sky]
   yield N('The letters on the room number face inwards. An arc of chalk runs along the lower edge. A child’s palm on the left.','pane')
   if(first==='bell')yield A('She made it sound as if she knew we’d come up.')
   lamp=yield N(condition,'ring',[['breath','Warm the patch with your breath.'],['brace','Hold the sash against its stop.'],['shade','Shield the glass with your sleeve.']])
   const clean=lamp===tool
   s.lit=true;s.double=clean
   yield N(clean?'The light holds. Two circles, one inside the other, cut by the same small wedge.':'The rim comes clear for an instant. Eli gets one broken circle on paper before the image moves.','ring')
   if(!clean&&s.reflector){
    s.double=true
    yield N('The second half of the bicycle lamp fits in the notch. In the red reflection a smaller circle shows up inside the first.','ring')
   }
   mark=clean||s.reflector?'two':'one'
   if(promise==='wait'){
    yield N('Ada keeps her palm flat against the cold glass. Nothing moves behind it.','pane')
    yield A('I was going up. I could see a man at the sink making a sandwich. He cut it into four little squares.')
    yield E('Anything else?')
    yield A('He ate one.')
   }else if(promise==='compare'){
    yield N('Two drawings on the rail. Eli’s shows the room number. Ada’s has a square of bread with one corner missing.','pane')
    yield E('What’s that?')
    yield A('Supper. I thought there were three pieces. Now I know why.')
   }else{
    yield E('The lower sash is painted shut. Somebody could put you outside from the laundry. Nobody could bring you in here.')
    yield A('Then why can I see a sandwich coming through this window? Three little squares of it.')
   }
   yield E('Below the number. That flap might open.')
   s.tray=true
   yield N('A narrow tin tray comes out through the wall, with just enough room for a plate.','pane')
   yield A('I’ve still got the taste of the butter.')
   note(name+' outside 206. '+(mark==='two'?'Two concentric rings with the same nick.':'One broken circle on paper.')+' A supper tray passed through the wall.')
  }
 }
 p=yield go('desk')
 yield P('You got the bell working. I’ve had half the washing ringing down for breakfast.')
 yield E('Can you put Della through to 206?')
 yield P('I can put her through to the front or the back. If you want both I’ll have to stand here with my finger on it.')
 yield E('Please.')
 yield P('There goes my cigarette.')
 if(d.record==='sign')yield P('And before you go upstairs, your second appointment has been brought forward. You can move it if you find somebody to go in with you.')
 if(d.record==='one')yield P(privateLine?'Beth is still on the other wire. She’s got a stack of forms and the patience of a saint.':'Beth has got the table up. The first visitor asked if she was old enough to be doing this.')
 if(d.record==='audit')yield P('A man from the bank came for the switchboard. I told him to take a number. He rang me to ask what it was.')
 witness=yield A('I’d like Beth to hear this. I don’t want her to have to listen if she doesn’t want to.',[
  ['ask','Ask Beth before connecting the line.'],['later','Offer to take a message afterwards.']])
 if(witness==='ask'){
  yield B('Is Ada there? Can I talk to her first?')
  yield N('Esther offers Eli half a boiled sweet. They stay on opposite sides of the counter until Ada hands the receiver back.')
  yield B(privateLine?'I’ll listen from this end. Don’t make me say anything till I’m ready.':'Yes. I’d like that. Just put the receiver down where I can hear you both.')
  note('Beth asked to listen in from her own end of the line.')
 }else{
  yield A('I’ll write it. If I get it wrong I’d rather it was in my handwriting.')
  note('Ada will write to Beth herself.')
 }
 p=yield go('room')
 yield N('On the inside of the glass the handle is gone. The little flap is at the height of an adult’s knee.')
 yield D('Who’s that breathing right into the telephone?')
 yield A('I used to live on the other side of this window.')
 yield D('Good Lord. How tall are you?')
 yield A('You’ve been talking to your brother.')
 yield D('I haven’t spoken to my brother in nine years.')
 yield N('A kettle comes to the boil at Della’s end. She lets it whistle until somebody else gets it.')
 yield D(label[d.record])
 if(mark==='two'){
  yield E('Two rings made those marks. They’re both cut in the same place.')
  yield D('Mine was the little one. We cut them out of the same piece of pipe. I used to wear mine for weddings.')
  yield A('Did my dad know you?')
 }else{
  yield E('There’s a mark on the outside. Like the band Finn wears.')
  yield D('Yes. He’d knock with it when he was coming up. Your father used to throw him the end of the loaf.')
  yield A('How well did you know my dad?')
 }
 yield D('Well enough to know he’d cut you four pieces and eat one himself. He’d give the fourth to my little boy.')
 yield A('You mean there were five.')
 yield N('A spoon goes round a cup. Once. Twice.')
 yield D('Three for you. One for him. Your father used to bite his own thumb and make a show of chewing. My boy would laugh so hard he couldn’t swallow.')
 yield A('I saw him eat it.')
 yield D('I know. He was very good.')
 if(witness==='ask')yield B('He did the thumb thing for me too.')
 else yield A('I’m going to have to draw that. She’ll never believe me.')
 const entry={
  wait:'You waited. I remember thinking how nice that was. Now there it is in ink.',
  compare:'Your picture’s got a number on it. Mine’s got a mistake. Which one goes in the file?',
  doubt:'You asked what would change my mind. Hearing her say it ought to do it. It hasn’t.'
 }
 yield A(entry[promise])
 edit=yield N('Della asks Eli to put the telephone closer. She wants to hear the pencil move.','room',[
  ['return','Give Ada the page and the pencil.'],['amend','Write Della’s correction beside Ada’s account.']])
 if(edit==='return'){
  yield N('Ada turns the page over. She writes on the back, very slowly.')
  yield A('“I saw him eat it.” Other side, “Della saw him give it away.”')
  yield E('Which way up?')
  yield A(promise==='compare'?'Put my drawing in front. Your number will show through.':promise==='wait'?'My side. I did get there first.':'Let whoever reads it decide.')
  note('Ada kept the two accounts on opposite sides of one sheet. She still has the pencil.')
 }else{
  yield E('“In fact he gave the fourth piece to the other child.”')
  yield A(promise==='wait'?'You waited till I’d finished. You did exactly what you said.':promise==='compare'?'That’s one drawing now. You can put your name on it.':'You wanted me to change my mind. You could have given me a minute.')
  yield N('She tears off the strip with her name on it. The sound carries down the wire.')
  yield D('I only meant the bread.')
  yield A('I know you did.')
  note('I corrected Ada in the margin. She took her signature back. Any account in my hand now has to carry my name.')
 }
 yield E('Why were they out on the cradle?')
 yield D('I’d take the children on the rounds. Leave them by their own windows while their people had supper. The smell could get through even if they couldn’t.')
 yield D('The ward had closed the doors. A parent came in, the rest of us lost the bed for a week. I sold a quarter of an hour at the glass for a shilling.')
 yield A('And in the day? When I had the room?')
 yield D('I was Mrs Mercer till six. They let a married woman in to look after her own. Your dad went to work. We took turns at being married to him.')
 yield E('Who put the children in the basket?')
 yield D('Finn. Always Finn. He likes to tell it the other way round.')
 yield N('The tray moves an inch. Eli takes his hand off it.')
 law=yield D('I want my boy’s name back on the round. That’s why I’ve kept the bell connected. Is this going in a book?',[
  ['why','Ask why his name is missing.'],['price','Ask who got the shillings.'],['boy','Ask Ada if she knows the boy.']])
 if(law==='why'){
  yield D('I made a deal. I said I’d taken one child up by mistake. They said a second child would make it a business.')
  yield D('I let them take my boy off. I kept the rooms. He used to ask which one of us I’d have rubbed out if I’d had two boys.')
  note('Della took her son off the list to keep the daytime beds.')
 }else if(law==='price'){
  yield D('I spent the shillings on the rooms. Finn spent his share on a long green coat that would go round the pair of them.')
  yield A('Somebody had to buy the bread.')
  yield D('Your father did. Every day. Even after they told him the beds had been paid for.')
  note('The rooms were paid from the window rounds. Graham still paid twice.')
 }else{
  yield A('His name was Kit.')
  yield D('He had a kit bag. His name was Martin.')
  yield A('I used to sleep with my face on that bag. It had a little square buckle. I’d wake up with the shape of it on my cheek.')
  note('Ada remembers the bag she slept on. Della’s son was called Martin.')
 }
 yield E('Where can we ask him?')
 yield D('On the water, if they’ve given him the run back. Martin Doyle. He’ll tell you I got everything backwards.')
 if(witness==='ask')yield B('Della. Have you asked Martin if he wants his name in that book?')
 else yield A('Does Martin want you to do this?')
 yield D('He left me the key. I took it to mean yes.')
 yield N('The other end goes quiet. From the lobby comes the sound of a woman trying to open a boiled sweet with one hand.')
 note('One supper tray, two children. Della wants to put Martin back on the window round. We still have to ask him.')
 p=yield go('shed')
 yield F('Did she tell you about the money?','quiet','rub')
 yield E(law==='price'?'She told me about the coat.':'She told me about Martin.')
 yield F('He was the one who put the nick in my ring. With a little triangular file. Just about took the end of my thumb off.','warm','offer','hands')
 yield A('Which of you put us on the cradle?')
 if(trace==='hem')yield E('Someone made a little tunnel so the two of you could hold hands.')
 else yield E('The woman on the wire said to keep the boy on the left.')
 yield F('She put you in the coat. I put the coat in the cradle. We can go on like this till we’re dead.','hurt','withdraw')
 yield F('Martin was afraid of heights. He’d get all the way up to the bell with his eyes shut. I used to tell him he was down already.','hurt','listen')
 yield A('I could have told him where he was.')
 yield F('You did. That’s how I found out he was afraid.','quiet','listen')
 const options=[['hold','Keep both accounts sealed until Martin answers.'],edit==='return'?['own','Record only what Ada chooses to sign.']:['clerk','Sign for your own correction and face review.']]
 if(loan==='credit'&&(witness==='ask'||mark==='two'))options.push(['cost','Ask Finn to sign for the paid rounds himself.'])
 if(loan==='cover')yield E('I gave you my word. I won’t put your name on the public sheet.')
 else if(options.length===2)yield F('One mark, one person on the line. If I go in alone they’ll make her the whole story.','guarded','withdraw')
 version=yield F('The morning boat’s about to go. Which envelope do I give the skipper?','guarded','offer','medium',options)
 if(version==='hold'){
  yield E('Write to Martin. Seal the rest. He can read both before he decides.')
  yield F('If he doesn’t answer?','guarded','listen')
  yield A('He used to keep his eyes closed till somebody told him where he was. Give him the address.')
  note('I sealed both accounts. No reply means no release.')
 }else if(version==='clerk'){
  yield E('Write “Eli” where you had Ada. Put the correction in. Then put in that I wasn’t there.')
  yield F('First thing they’ll do is take your book off you.','guarded','rub')
  yield E('The binding’s gone. Tell them to hold it at the bottom.')
  yield N('Ada puts a rubber band round the book. She doesn’t give it back.')
  note('I signed for the correction. My field book goes to a clerk for review. Ada has the private pages.')
 }else if(version==='own'){
  yield A('Put my name down. “I was outside the room. I liked the bread. I didn’t know the other child was frightened.”')
  yield F('That’s all?','quiet','listen')
  yield A('You get as much as I remember.')
  note('Ada signed her memory in her own words. Everyone else stays off the public page.')
 }else{
  yield F('Give me the short pencil. I want a line in there about what I charged.','hurt','mark')
  yield E('It could cost you your licence.')
  yield F('It cost me my sister. I think I can manage a licence.','quiet','rub')
  note('Finn signed for taking payment. The city can suspend his licence. Martin’s name stays private.')
 }
 letter=yield A(edit==='amend'?'This bit’s between me and Martin. I want you to put the pen away.':'I can put something in with the note. So he knows it’s from me.',[
  ['square','Sketch the four pieces of bread.'],['empty','Leave a space for him to draw his side.']])
 if(letter==='square')yield N('Ada draws a square and quarters it. In one corner she draws the end of a thumb.','bike')
 else yield N('Ada presses a neat fold into the paper. She writes on her half, then turns it round so the blank half faces the door.','bike')
 yield F('Do me a favour. When you get on the boat, stand with your back to the water. Look up here.','quiet','offer')
 yield A('Why?')
 yield F('I used to be able to tell which rooms had people in them. The empty ones steamed up first.','guarded','listen')
 s.gone=true
 p=yield go('alley')
 yield N('A red point rises from the yard. It stops at the laundry, waits, then carries on up to the next window.')
 yield A('Eli. There’s the coat.')
 yield E('I thought we left it on the hook.')
 yield A('We did.')
 note(letter==='square'?'My note for Martin includes Ada’s drawing. Find out who took the coat upstairs.':'Martin has half a page to fill. Find out who took the coat upstairs.')
 return {first,promise,loan,lamp,mark,trace,law,edit,version,witness,letter,sky:s.sky,slips:s.slips,record:d.record,signal:d.signal}
}
export function inspectOutside59(w,prev=arc58(w)){
 if(prev?.v!==58||!prev.done)return null
 const trail=w.outside59===undefined?first59():w.outside59
 if(trail?.v!==59||!Array.isArray(trail.log)||trail.log.length>178||Object.keys(trail).length!==2)return null
 const s={...prev,previous:prev,v:59,book:[],started:!!trail.log.length,sky:null,lit:false,reflector:false,
  signal:0,double:false,tray:false,gone:false,slips:0,catches:0,assist:false}
 const script=outside(prev,s)
 let step=script.next()
 for(const key of trail.log){
  if(step.done||typeof key!=='string'||key==='pane')return null
  const id=/^pane[0-4]$/.test(key)?'pane':key
  if(!step.value.choices.some(([k])=>k===id))return null
  step=script.next(key)
 }
 const row=step.done?null:step.value
 return {...s,row,done:step.done,result:step.done?step.value:null,targets:row?row.walk?row.choices.map(([k])=>k):[row.place]:[]}
}
export function arc59(w){
 const prev=arc58(w)
 return prev?.done?inspectOutside59(w,prev):w?.outside59===undefined?prev:null
}
export function advanceArc59(w,k,weather){
 const s=arc59(w)
 if(!s?.row?.choices.some(([id])=>id===k))return false
 if(s.v!==59)return advanceArc58(w,k,weather)
 if(k==='pane'&&![0,1,2,3,4].includes(weather))return false
 w.outside59??=first59()
 w.outside59.log.push(k==='pane'?k+weather:k)
 return true
}
// Emit a cue only for a live transition. Restoring a log is silent.
export function sound59(before,after){
 if(after.v===59&&before.v===59){
  if(after.catches>before.catches)return 'ratchet'
  if(after.slips>before.slips)return 'jam'
  if(after.tray&&!before.tray)return 'slide'
  if(after.lit&&!before.lit||after.double&&!before.double)return 'glass'
 }
 if(after.done)return 'paper'
 if(['beam','check'].includes(after.row.shot))return 'catch'
 if(after.row.actor===81&&before.row.actor!==81)return 'phone'
 return ''
}
export function echo59(s,at){
 if(s?.v!==59)return echo58(s,at)
 if(!s.started)return echo58(s.previous,at)
 if(!s.done)return ''
 const {version,letter,record,witness,trace,loan,edit}=s.result
 const by=(hold,own,cost,clerk)=>({hold,own,cost,clerk})[version]
 switch(at){
  case 'helm':return by('Iris puts the sealed packet in the dry locker. “He can have it when he asks. I’m not going to wake him.”',
   'Ada’s statement rides in the front pocket of the log. Iris has saved her a seat beside the engine.',
   'Iris has a message from the harbour office. Finn may have to give up the keys by noon.',
   'Iris has a receipt for Eli’s field book. There’s a place for a witness. Ada left it blank.')
  case 'shed':return by('The pump has gone quiet. Two empty chairs stand side by side under a bicycle chain.',
   'Finn has written three lines about the weather on a fresh form. He says it’s a start.',
   'The operator’s licence has come down off the hook. A lighter rectangle of paint marks the spot.',
   'Finn has left a handful of thick rubber bands in a dish. One is stretched around a visiting card from the review office.')
  case 'gate':return letter==='square'?'Rosa has cut a sandwich into four. She has wrapped one piece separately.':'The café pencil is waiting on a blank half sheet. Rosa has sharpened both ends.'
  case 'bell':return trace==='hem'?'The striped tape has come loose. The last stitch is holding by a thread.':'Somewhere down the wire two people are laughing at the same joke.'
  case 'pane':return 'On the far side of the shutter someone has left a plate. The crumbs on it have gone hard.'
  case 'alley':return 'Only the bicycle tracks are left. One set of prints ends where the other begins.'
  case 'desk':if(edit==='amend')return 'Esther has set out two writing pads at opposite ends of the counter.'
   return witness==='ask'?'Esther has put a slip of paper under one switch. “Please leave the line open.”':'A letter for Beth is drying beside the switchboard. Ada signed it with her first name.'
  case 'room':return loan==='cover'?'A copy of the guest book sits beside the tray. The space for the family name is blank.':'The tray has been oiled. It slides easily enough for a child to move it.'
  case 'stage':return record==='audit'?'A paper crown on the empty till. Somebody has pinned the bank’s letter to it.':echo58(s.previous,at)
  default:return echo58(s.previous,at)
 }
}
