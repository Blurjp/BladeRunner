import {inspectShow57,advanceShow57,afterShow57,leadFloor57,locations57} from './house57.mjs'
export const places58={...locations57,florist:'Night Florist',cold:'Cold room',cloak:'Cloakroom'}
export const floors58={...leadFloor57,florist:0,cold:0,cloak:0}
export const first58=()=>({v:58,log:[]})
const cast={68:'Eli',78:'Esther Pike',79:'Cal Pike',81:'Beth Mercer',84:'Ada',85:'Bridge Street',86:'Felix Hale',88:'Sylvie Nash'}
const origin={
 teach:'Iris taught me to steer by that red lamp. She’d cover the dial and say, “How far are you from your mother now?”',
 leave:'Tell Cal I’ll have the flowers for his mother on Saturday. If he gets her out of bed on her first Sunday off I’ll kill him.',
 ruby:'Ruby came in with two keys. Asked if the lock on my back door was any good. I’ve been wondering about it ever since.',
 drawer:'The door to the cold room swings shut. Lend me that bit of silver under the door at the Merrow and I’ll give you a proper wedge.',
 time:'I rang the Merrow at twenty to five. Esther asked me if I could see her hand from here. I thought she’d fallen out of a window.',
 boots:'I drew the boots on that envelope. The old man who used to take my post would try the address twice if he thought there were shoes in it.'
}
const methods={blot:'Press the wrapper between dry sheets.',hold:'Close the vent. Pin down the corners.',wait:'Let it thaw inside the sleeve.'}
export const stock58=[
 ['Rain','The wrapper is wet through. Blue ink starts to feather into the paper below.','blot'],
 ['Fog','Beads of water join up on the glass and spill over the paper. The blue starts to run.','blot'],
 ['Gale','The outside vent bangs open. The loose carbon sheet lifts off the stack.','hold'],
 ['Snow','Ice has welded two sheets together. There’s a split down one edge.','wait'],
 ['Clear','Warm air catches the loose sheet in the open vent. A corner catches on a screw.','hold']
]
// A log records only accepted inputs. At the cold room threshold one of
// five weather-stamped moves replaces "cold". Replay never consults live sky.
function* delivery(a,s){
 let p='',n=0,first='',entry='',method='',err=0,visit='',gift='',trust='',record='',word=''
 const note=t=>s.book.push(t)
 const walk=(...ids)=>({walk:true,choices:ids.map(id=>[id,places58[id]]),at:'morning-step-'+n})
 function say(actor,text,choices,shot,emotion='quiet',gesture='rest'){
  return {actor,text,speaker:cast[actor],place:p,at:'morning-'+(++n),walk:false,emotion,gesture,
   shot:shot||(p==='florist'?(actor===88?'portrait':'medium'):p),choices:choices||[['go','Continue']]}
 }
 const N=(text,shot,c)=>say(85,text,c,shot),S=(t,m,g,c,shot)=>say(88,t,c,shot,m,g)
 const E=(t,c)=>say(68,t,c),A=(t,c)=>say(84,t,c),B=(t,c)=>say(81,t,c),P=(t,c)=>say(78,t,c),C=t=>say(79,t)
 const blue=a.evidence.includes('middle'),mirror=a.told&&a.evidence.includes('right')
 p=yield walk('florist')
 if(a.plan==='separate'){
  yield N('After the pay meeting. Ada carries her end of the box higher than Eli carries his. A handful of small change slides down inside it.','florist')
  yield A('You stayed. I was counting the backs of people’s heads, waiting for yours to go.')
  yield E('Did they take the money?')
  yield A('That’s it rolling about. They want wages. So do I.')
 }else if(a.plan==='paired'){
  yield N('The audience is still outside the Crown. Ada has wet silver paint on both cuffs. She walks backwards so Eli can see the steps.','florist')
  yield A('She hates the way I do the waves. She used to live by the sea, you see.')
  yield E('You used to live there too.')
  yield A('I was two. I remember the inside of a bucket.')
 }else{
  yield N('After the open house. A woman presses a scrap of paper into Eli’s hand. Two dates, March and May. Ada keeps her end of the box up with one knee.','florist')
  yield A('Thirty-one names underneath. Eleven people in the house knew one. Nobody knew the one next to it.')
  yield E('Why are we bringing it here?')
 }
 yield A('There. On the handle. “Return empty to Nash & Daughter.”')
 yield S('Mind the glass. Just had it in.','quiet','bind')
 yield say(85,'The woman behind the counter lifts a white flower to her ear. She snaps the stem.',null,'medium','quiet','snap')
 yield S('Hear that? Picked this morning. You buy them on the bridge, they bend like a straw.','warm','trim')
 yield E('I’ve brought your box back.')
 yield S('You’re a bit tall now for the Saturday round.','warm','offer')
 yield E('I worked at the theatre. We stood the little ones on it to reach the bell.')
 yield S('You held my ankles.','guarded','withdraw')
 yield say(85,'A drop from the stem works its way down her wrist. She lets it go into her sleeve.',null,'hands','quiet','drip')
 if(blue){
  yield E('Beth says you gave her those shoes back polished.')
  yield S('There were holes in the toes of my socks. I used the blacking on those too.','warm','bind')
 }else{
  yield S('I wore a pair of blue shoes. Borrowed them off a girl in the ward. She made me walk the length of the room before she let me out in them.','quiet','bind')
  yield E('Beth.')
 }
 const answer=yield S('What do you remember about me?','guarded','listen',[
  ['laugh','“You were laughing.”'],['box','“How light the box was.”'],['ankles','“I remember the shoes. I’m sorry.”']])
 if(answer==='laugh'){
  yield S('The first time. You had a pencil behind each ear. Every time you leaned over I took one and you’d put another one up.','warm','offer')
  yield E('I paid for those.')
  yield S('We can settle up when you pay me for the film.','quiet','trim')
 }else if(answer==='box'){
  yield S('It was full when we left. Mum loaded it up with flowers. My job was to sit on the back of her bike and keep them off the wheel.','quiet','bind')
 }else{
  yield S('I remember your thumb. I could feel the pulse in it through my sock. You were scared too.','hurt','listen')
 }
 yield A('They punched Beth’s ticket after your take. The search office thought she’d gone home.')
 yield S('No. We were still going out in May. I signed for her every morning at ten past six.','guarded','withdraw')
 yield E('Signed where?')
 yield S('Cloakroom. Fourteen. Then I took the flowers out of the cold room. If you go round the back, leave the paper in the order you find it.','quiet','offer')
 note('Sylvie Nash was the girl on the box. In May she was still signing for Beth at the Crown.')
 for(let j=0;j<2;j++){
  const k=yield walk(...(j===0?['cold','cloak']:first==='cold'?['cloak']:['cold']))
  p=k==='cloak'?k:'cold'
  if(!first)first=p
  if(p==='cold'){
   const weather=Number(k.slice(4))
   const [name,condition,correct]=stock58[weather]
   s.stock=weather
   yield N('Behind the buckets, a run of old wrappers. Each one has a sheet of blue carbon tucked inside it. The outer skin bears a row of pencil ticks.')
   method=yield N(condition,'cold',Object.entries(methods))
   entry=method===correct?'intact':'torn'
   const intact=entry==='intact'
   yield N(intact?'A second impression comes through. A receipt for thirty-one bunches, billed to the Crown every morning. Underneath, a line in pencil.':'The corner comes away. The price and the name of the buyer go with it. The pencil list inside is still dry.')
   if(intact)yield A('Wardrobe. Thirty-one a day on the wardrobe account. That’s why there was never any money for shoes.')
   yield E('“Fourteen. No answer. Leave nothing. Try next door.”')
   yield A('The next day, a different house. Look. Same street for a week, then the one behind it.')
   if(first==='cold')yield E('I thought fourteen was a house number.')
   else yield E('Sylvie still had Beth’s round two months after the ticket was punched.')
   yield N('At the bottom of the last wrapper a small hand has drawn a bicycle with a second, much smaller bicycle tied to it.')
   note(name+' at the cold room. '+(intact?'I saved the Crown receipt for thirty-one daily bunches.':'The buyer’s copy tore. I kept the route list.'))
  }else{
   yield N('One brass check left on the rack. The hook has worn all the way through its ribbon. Somebody has threaded it with a faded blue lace.','cloak')
   s.ticket=true
   yield N('The first thing you see is the name in ink.','check',[['turn','Turn over the docket.']])
   s.face='reverse'
   yield N(mirror?'Ada puts her thumb over the stamp. “Like the door in the print. Read it the other way round.”':'Something pressed hard through the sheet above this one. The marks run backwards.','check',[['lamp','Lay it under the inspection lamp.']])
   s.face='trace'
   for(;;){
    const prompt=err===0?'A small V is cut out of one edge. The raised strokes lean away from it.':err===1?
     (s.angle===2?'Light from the right buries the downstrokes. Where’s the nick in the paper?':'The paper looks blank under a flat light. Find the missing triangle.'):'Ada traces the notch on the left edge. “Start from my thumb.”'
    const pick=yield N(prompt,'check',[['west','Light from the left.'],['top','Light from above.'],['east','Light from the right.']])
    s.angle=['west','top','east'].indexOf(pick)
    if(!s.angle)break
    if(++err===3){
     yield N('Ada steadies the lamp. “Hold that edge flat for me.”','check',[['help','Guide the light in from the notch.']])
     s.angle=0;break
    }
   }
   yield N('The shadows settle into the strokes of a second name.','check')
   yield say(84,'S. Nash. Held for B. Mercer. Fourteenth of May. Ten past six.',null,'check')
   yield N('From the other side of the wall, the slap of a wet coat against a door. Ada folds the paper along its old crease.','cloak')
   yield A(first==='cloak'?'If she was collecting Beth’s things, what did my sister have left to wear?':'Fourteen went out every morning. What came back?')
   note('On 14 May Sylvie signed for number 14 in Beth’s place.')
  }
 }
 p=yield walk('florist')
 yield E(first==='cold'?'Which of you drew the little bike?':'Were you paid for every day you were Beth?')
 if(first==='cold'){
  yield S('Me. That was my price. A bike with a light on the back so she could see me up ahead.','warm','bind')
  yield S('She got me one in June. I spent a week riding up and down this street in the dark.','warm','offer')
 }else{
  yield S('Sixpence. And on Friday, chips. You might want to write that down before it slips my mind.','guarded','trim')
  yield A('Eli. Let me.')
  yield A('Did you ever find her?')
 }
 if(first==='cold')yield A('So if you were going door to door for Beth, how did you miss her on the ward?')
 yield S('She was three beds down. We knew where she was. We were looking for her dad.','guarded','listen')
 yield A('Dad was here. He was in the picture with you.')
 yield S('He went straight out the other door. Wouldn’t give anyone his address. We tried every house on the east bank.','quiet','bind')
 yield N('Sylvie opens the ledger. The last entry is still in her mother’s hand.','ledger')
 yield E('Thirty-one names. Thirty-one searches?')
 yield S('When they closed the office, Mum got the costume girls to order flowers. You knock with a bunch in your hand, people tell you where their neighbours went.','quiet','offer')
 yield A('My father said he spent the summer looking for us.')
 if(a.plan==='empty'){
  yield E('The woman outside gave me these dates. Was she on your round?')
  yield S('That’s Mrs Field. Eleven. She’d get us in to places we couldn’t get into with flowers. Used to go round with a gas meter key.','warm','bind')
 }
 yield S('I found him in a room at the Merrow. Your mother opened the door.','hurt','withdraw')
 yield A('Mum died in February.')
 yield say(85,'Sylvie cuts two inches off a stem she’s already cut.',null,'hands','hurt','shorten')
 yield S('It was a woman wearing the same ring as Beth. I was eleven. I’m telling you what I put in my book.','hurt','listen')
 note('Ruth Nash kept the search going through the theatre’s flower orders. Sylvie traced Graham to the Merrow. She remembers a ring.')
 visit=yield S('My last envelope for that room is still upstairs. Cal copied the register before the laundry took it for rags. Which do you want?','quiet','offer',[
  ['room','Take Ada to read the envelope.'],['press','See who signed the register.']])
 p=yield walk(visit)
 if(p==='room'){
  yield N('A stiff envelope slides out from behind the telephone. Its flap is open. Ada reads the first line twice.')
  yield A('“Graham, please will you tell her she can have the shoes back.”')
  yield E('Beth’s writing?')
  yield A('Mine. I couldn’t write a G. See, I’ve used a six.')
  yield E('How old were you?')
  yield A('Six. He used to put his hand over mine to help me. I could make the tail of a y go all the way off the page.')
  yield A('I knew there was a girl. I thought she was coming to live with us for the holidays.')
  note('Ada knew about the shoes as a child. She wants to keep the letter.')
 }else{
  yield N('Cal turns the canvas feed inside out. He’s stitched a page of the old book to the lining.')
  yield C('I traced the room numbers first. I was going to use this to teach myself how to sign my name like the guests.')
  yield E('Two people in 206. Only one breakfast.')
  yield C('One night rate and one day rate. They’d have passed on the stairs.')
  yield A('That loop under the line. I know who writes a y like that.')
  yield C('You’re looking at my practice run. Lift it up.')
  yield N('The signature underneath is a thumbprint in silver paint.')
  yield A('Well. I know somebody who can tell one of those from another.')
  note('Two guests shared 206 in shifts. The day guest used a thumbprint in stage paint.')
 }
 const second=visit==='room'?'press':'room'
 const ask=yield E('We’ve time for one more stop if you want it.',[[second,visit==='room'?'Ask Cal to compare the hand.':'Check the letter in 206.'],['leave','Give Ada the walk downstairs alone.']])
 if(ask!=='leave'){
  p=yield walk(second)
  if(second==='press'){
   yield C('See the six in Graham? I used to do that.')
   yield A('There. Who’s that sharing the room with him?')
   yield C('Day guest. Just a thumb in silver paint. Wait. Bring that six over here.')
  }else{
   yield A('I wrote this. I was six. I asked Dad to give the girl her shoes back.')
   yield E('Put the book under the flap.')
  }
  yield N('The print and the smudge under the flap share a scar. A child’s whorl with a white line through it.')
  yield A('That’s mine. I shut it in a window in our old flat. I still have to file the nail sideways.')
  yield E('You were the day guest?')
  yield A('Then where did he put me at night?')
  note('The silver thumbprint on the register belongs to Ada. Only her daytime bed is accounted for.')
 }else{
  yield A('Could you give me a minute?')
  yield N('Eli hears her shoes go down the stairs. Halfway to the first landing she stops. A little later she starts down again.')
  note('I left the second record alone. Ada wanted to go downstairs by herself.')
 }
 p=yield walk('desk')
 yield P('Beth wants Sylvie on the line. Who’s going that way?')
 yield E('I am.')
 yield P('Never mind. I’ve got her. Sylvie, you’re on the shop line.')
 yield S(origin[a.origin],'warm','bind',null,'desk')
 if(!a.told){
  yield B('Eli. Ada gave me the list. When I asked you who was there you gave me another man’s name.')
  word=yield E('I did.',[['admit','“I wanted you to like me.”'],['stand','“I’ll put my name on the record.”']])
  if(word==='admit')yield B('I did like you. That made it easier to ask.')
  else yield B('They can have your name. I wanted the answer.')
 }else{
  yield B(a.signal==='letter'?'Ada says you got the bit about the fish exactly right.':a.signal==='line'?'You left the line open for me. Will you do that again?':'I’ve got silver all over my skirt. She says it’ll wash out.')
  yield E(a.signal==='line'?'Yes. I’m here.':'Sylvie’s listening too.')
 }
 yield B('Sylvie. When you brought the shoes back you said I could have your bike if I ever got out.')
 yield S('I said you could have a go.','warm','listen',null,'desk')
 yield B('I’m out.')
 yield N('Esther sets the handset down between two piles of room keys. For a while the only voice on the line is the telephone girl asking if they’ve finished.','desk')
 yield P('The morning clerk will take a correction on the film. He’ll want the top sheet, with the names and addresses.')
 yield S('People let Mum in on the understanding the office would never get that list.','guarded','listen',null,'desk')
 yield B('Use my number. Leave the others to decide for themselves.')
 yield E('A signed statement would make me responsible for the dates on every take I worked.')
 yield P('And they’ll call you in for each one. How many mornings can you spare?')
 const opts=[['sign','Sign for all the takes you worked.'],['one','File Beth’s correction alone.']]
 if(entry==='intact'&&a.plan!=='separate')opts.push(['audit','Submit the receipt. Risk the theatre’s accounts.'])
 if(entry==='intact'&&a.plan==='separate')yield P('The crew need that receipt for the pay hearing. If I give it to the clerk they’ll have nothing to show for the work.')
 else if(entry==='intact')yield P('Or give him the costume bill. Thirty-one searches on public money. They’ll freeze the account while they look.')
 record=yield P('He’s here. Tell me what to put in the tray.',opts)
 if(record==='sign'){
  yield N('The clerk counts the takes against Eli’s name. He slides seven appointment cards under the glass.','desk')
  yield E('I’ll take the early ones.')
  yield B(a.signal==='line'?'I can do Thursday by telephone. Get them to put me on the long wire.':'I can do Thursday. You can sit next to me if you like.')
  note('I signed as a witness. Seven hearings at first light. The route book stays with Sylvie.')
 }else if(record==='one'){
  yield P('One correction accepted. The other thirty stay closed until someone asks.')
  yield B(a.signal==='line'?'Put a telephone on that table in the hall. I’ll take calls from here.':'Give me the forms. I’ll ask them myself. Can I use the table in the hall?')
  yield P('I’ll get the leaf out from behind the piano.')
  note('One correction. Beth is setting up a table for anyone else who wants to apply.')
 }else{
  yield N('The clerk unclips the brass clasp. A minute later the Crown rings to ask why its orders have been stopped.')
  yield A('I’ll tell the others. You tell Felix.')
  yield B('Keep my form out. I want a number of my own in case this takes years.')
  note('The clerk opened a review of all thirty-one payments. The theatre has lost access to its account.')
 }
 p=yield walk('florist')
 yield S(record==='audit'?'Felix just cancelled six weddings. Apparently the Crown owns the registry stairs too.':record==='one'?'Beth wants a pencil on a string. It’s like she’s met you.':'Seven mornings. If you want a lift to the hearings I can put a board over the back wheel.','quiet','bind')
 if(a.plan==='separate'&&entry==='intact')yield S('Ada took the costume bill to the meeting. You should’ve seen Felix when they started reading out the figures.','warm','trim')
 yield S('I’ve got one last delivery. For the day guest at the Merrow. Your friend’s waiting out by the door.','quiet','offer')
 if(answer==='laugh')yield S('Here. Found one of your pencils. The bite marks are mine.','warm','offer')
 else if(answer==='ankles')yield S('It’s all right if your hand shakes. Mine does when I do the ribbons.','quiet','bind')
 else yield S('Try lifting it now. Funny how much heavier an empty box can get on the walk back.','quiet','offer')
 gift=yield E('What would you take?',[
  ['white','White narcissus for Ada.'],['red','Red carnations for the crew.'],['bare','Just the paper. Let Ada write on it.']])
 s.gift=gift
 s.bouquet=gift
 yield N(({white:'Sylvie strips off the leaves below the water line. She leaves a single bud shut tight.',red:'Sylvie cuts the bunch apart and wraps the stems one by one. She counts out an extra for the boy in the paper hat.',bare:'Sylvie shakes the water off the waxed paper. She turns it over to the clean side.'})[gift],'florist')
 const shared=ask!=='leave'
 trust=yield S('Will you tell her what I said about her mother? The way I said it the first time?','hurt','listen',[
  ['exact','“Only if you come out and tell her with me.”'],['ring','“I’ll tell her you saw a ring.”']])
 if(trust==='exact'){
  yield S('All right. Will you take the flowers out first?','guarded','offer')
  if(gift==='bare')yield E('Just the paper, remember?')
  yield S(gift==='bare'?'I know what I said. I was trying to get you to go on ahead.':'Stay where I can see you. I’ll be right behind you.','warm','withdraw')
 }else{
  yield S('Good. I’ve been trying to picture her face and all I can come up with is my own mum at the door.','hurt','withdraw')
 }
 s.bouquet='sent'
 s.accompany=trust==='exact'
 p=yield walk('stage')
 yield N('Ada is on the step with one shoe off. A small stone falls out of the heel.','stage')
 if(trust==='exact'){
  yield say(88,'Ada. When the door opened I called her Mrs Mercer. She said “Only till six.” I thought she was making a joke.',null,'medium')
  yield say(84,shared?'Six was when I had to go downstairs.':'Six in the morning or six at night?',null,'portrait','hurt','listen')
  yield say(88,'I’ll show you the house from the other side. You can see the back stairs from my bike shed.',null,'stage')
 }else{
  yield E('She’s sure of the ring. She’s not sure of the woman.')
  yield say(84,'I’m sure about a few things I got wrong. I’d rather hear her try.',null,'portrait','hurt','listen')
  yield E('I can ask her.')
  yield say(84,'I know where the shop is.',null,'portrait','guarded','fold')
 }
 if(gift==='white'){
  yield say(84,'They used to sell these six to a pot. You had to turn them every day or they all leaned the one way.',null,'portrait','warm','offer')
  yield N('She props the bunch against the box. The unopened one points straight up.','gift')
 }else if(gift==='red'){
  yield say(84,record==='audit'?'I suppose they can eat them. Sorry. That one was meant for the clerk.':'Wait. Let me have one too. I worked the whole day.',null,'portrait','warm','offer')
  yield N('Eli holds the door. Ada makes him wait while she puts a flower in his buttonhole.','gift')
 }else{
  yield say(84,'Turn round a minute. I need your back.',null,'portrait','warm','paint')
  yield N('The pencil presses through Eli’s coat. It takes him a moment to recognise the shape she’s drawing. A six.','gift')
 }
 yield say(84,'Do you know the first thing I remember about that room?',null,'portrait','quiet','listen')
 yield E('What?')
 yield say(84,'Going past the window. On the outside.',null,'portrait','quiet','rest')
 note(trust==='exact'?'Sylvie will show Ada the back stairs. Look for the bike shed behind the Merrow.':'Ada wants to ask Sylvie about the window herself. Leave them time.')
 return {first,answer,entry,method,weather:s.stock,mistakes:err,visit,shared,word,record,gift,trust,origin:a.origin,plan:a.plan,signal:a.signal}
}
export function inspectDelivery58(w,show=inspectShow57(w)){
 if(!show?.done)return null
 const d=w.delivery58===undefined?first58():w.delivery58
 if(d?.v!==58||!Array.isArray(d.log)||d.log.length>144||Object.keys(d).length!==2)return null
 const s={...show,v:58,previous:show,book:[],stock:null,ticket:false,accompany:false,bouquet:'white',face:'front',angle:1,started:!!d.log.length}
 const script=delivery(show.result,s)
 let step=script.next()
 for(const k of d.log){
  if(step.done||typeof k!=='string')return null
  const id=/^cold[0-4]$/.test(k)?'cold':k
  if(k==='cold'||!step.value.choices.some(([v])=>v===id))return null
  step=script.next(k)
 }
 const row=step.done?null:step.value
 return {...s,row,done:step.done,result:step.done?step.value:null,targets:!row?[]:row.walk?row.choices.map(([id])=>id):[row.place]}
}
export function arc58(w){
 const show=inspectShow57(w)
 return show?.done?inspectDelivery58(w,show):w?.delivery58===undefined?show:null
}
export function advanceArc58(w,key,weather){
 const s=arc58(w)
 if(!s?.row?.choices.some(([id])=>id===key))return false
 if(s.v!==58)return advanceShow57(w,key)
 if(key==='cold'&&![0,1,2,3,4].includes(weather))return false
 w.delivery58??=first58()
 w.delivery58.log.push(key==='cold'?key+weather:key)
 return true
}
export function echo58(s,at){
 if(s?.v!==58)return afterShow57(s,at)
 if(!s.started)return afterShow57(s.previous,at)
 if(!s.done)return ''
 const {record,trust,shared,gift,signal}=s.result
 switch(at){
  case 'florist':return trust==='exact'?'A bicycle leans against the shop. A second reflector has been wired to the back wheel.':'The blind is down. Two women are talking at the counter. Eli steps back from the glass.'
  case 'cloak':return 'A loop of blue lace swings above the empty peg. Someone has spent a long time undoing the knot.'
  case 'cold':return s.stock===3?'The last of the ice has melted. The next morning’s paper is tucked into an oilskin bag.':'The vent has a new catch. The wrappers have been replaced with clean sheets.'
  case 'gate':return record==='sign'?'Seven early tickets in your name. Rosa has crossed out the fare. “You can pay me if they pay you.”':record==='one'?'Two visitors for Beth’s table. Rosa writes down their names and then tears the paper up. “Force of habit.”':'A crew in work clothes waits by the gate. The foreman has a red letter from the bank.'
  case 'helm':return record==='sign'?'Iris moves the first sailing up ten minutes. “You can sleep on the way over. I’ll wake you at the steps.”':record==='one'?'Iris has agreed to bring the forms over. One passenger has filled hers in already.':'Iris folds a cancelled order into a little boat. “I’ll keep the evening run on till Friday.”'
  case 'desk':return record==='one'&&signal==='line'?'A caller at the hall table waits for Beth to come back on the line. Esther gives him a cup of tea.':record==='one'?'The piano is missing its stool. Beth has found a seat for a woman with a bad hip.':'Esther has put the day book and the night book side by side.'
  case 'room':return shared?'On the glass, at the height of a small child’s face, there’s a perfect circle in the dust.':'The letter is safe in its envelope. A new stamp covers the old one.'
  case 'stage':return ({white:'One white bud has opened. Ada has turned the bunch away from the light.',red:'The boy in the paper hat is wearing a red carnation behind his ear.',bare:'The waxed paper is folded into a little house. Its windows have been cut out.'})[gift]
  case 'boxoffice':return record==='audit'?'Felix is paying the stagehands out of his own pocket. The queue goes halfway round the building.':'A pencil is tied to the counter with two pieces of string. Somebody has already taken the other one.'
  case 'press':return 'Cal is trying to teach himself to write a six in the air with his left hand.'
  default:return afterShow57(s.previous,at)
 }
}
