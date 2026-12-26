import {inspect55} from './inside55.mjs'
import {inspectNight56} from './night56.mjs'
export const locations57={boxoffice:'Crown box office',stage:'Stage door',booth:'Projection booth',desk:'Hotel night desk',press:'Steam laundry',room:'Room 206'}
export const leadFloor57={boxoffice:0,stage:0,booth:0,desk:0,press:1,room:2}
export const firstShow57=()=>({v:57,acts:[]})
const cast57={68:'Eli',78:'Esther Pike',79:'Cal Pike',81:'Beth Mercer',84:'Ada',85:'Crown Theatre',86:'Felix Hale',87:'Graham Mercer'}
export const prior57={
 teach:['A lesson upstairs','Iris found a cotton star on the tiller cover. Inside the long sixth stitch was a seat number for the Crown.'],
 leave:['Sunday morning','Cal saved his mother a Sunday. A pair of Sunday tickets came back with the laundry, still in their book.'],
 ruby:['The long ring','Ruby has a spare key for the Merrow now. The key in the next slot opens the Crown. She wants to know why they fit the same lock.'],
 drawer:['From the inside','The last person out of 206 left a door wedge for Eli. It was cut from a piece of scenery. One face is covered in silver scales.'],
 time:['Forty past four','At 04:40 Esther saw her own hand on the theatre wall, twenty feet high. It was lifting a telephone. She wants the rest of the picture.'],
 boots:['Yellow laces','The first envelope with boots in the corner came back unopened. A booking slip from the Crown was pinned over the address.']
}
const firstReply57={
 teach:'I put it there. Nobody at the box office opens anything from the sewing class.',
 leave:'I sent her those tickets. She told me not to presume she wanted to spend her first Sunday watching people play her.',
 ruby:'One locksmith. Two doors on the same set. The key was supposed to be a prop.',
 drawer:'That wedge is part of my sea. I wondered why it kept listing to port.',
 time:'That’s my hand. Esther gave me her ring for the close-up. She wanted to see the engraving on a big screen. Her eyes aren’t what they were.',
 boots:'They told us to send the claimants to the box office. Somebody’s paying them in tickets.'
}
const last57={
 paired:'Two chairs stand together under the work light. Neither has a name on it.',
 separate:'Two pools of light stay apart. The women can hear each other across the boards.',
 empty:'One chair and a clean patch of floor. The first person through the door will see the gap.'
}
function* house57(night,ride,show){
 const h=night.result,r=ride.result,path=h.ending
 const book=show.book,write=s=>book.push(s)
 let location='',n=0,met=false,permission='',told=false,paid=false,signal='',first='',approach='',evidence='',reel='',invitation=''
 const move=(...list)=>({walk:true,choices:list.map(p=>[p,locations57[p]]),at:'house-step-'+n})
 function line(actor,text,options,mood='quiet',gesture='rest',shot){
  return {actor,text,speaker:cast57[actor],choices:options||[['go','Continue']],place:location,
   at:'house-'+(++n),walk:false,emotion:mood,gesture,shot:shot||(location==='stage'?(actor===84?'portrait':'medium'):location)}
 }
 const A=(t,m,g,c)=>line(84,t,c,m,g),E=(t,c)=>line(68,t,c),F=t=>line(86,t),B=(t,c)=>line(81,t,c)
 const S=(t,shot,c)=>line(85,t,c,'quiet','rest',shot)
 location=yield move('boxoffice')
 yield S(prior57[path][1])
 yield S('CROWN THEATRE · THE DEEP END. First public screening at seven. Under the glass a boy in a paper hat has crossed out one name on the cast list.')
 yield E('Beth Mercer. As herself.')
 yield F('If you’ve come to collect her fee you’ll need both halves of the ticket.')
 yield E('Has she seen this?')
 yield F('She’s in the film. She stood by the door in a pair of blue shoes until her father came to get her.')
 if(r.heard||r.joined)yield E('I heard what happened at that door. Who gave you the film?')
 else yield E('That was a long time ago. Who gave you the film?')
 yield F('South Port. They want the old homecoming on the front curtain, then the two girls today. Same light. Same door.')
 yield E('Which two girls?')
 yield F('One of them’s in there painting the sea. Please don’t put a hand through it again.')
 write('The Crown has booked Beth to appear as herself. The first screening is at seven.')
 const side=yield S('The stairs to the booth are roped off. A narrow service passage runs behind the last row.','house',[
  ['ask','Ask Felix for the key.'],['slip','Go through the service passage.']])
 if(side==='ask'){
  yield F('It sticks. If the picture starts to buckle, put the lamp out. It’s the only positive we’ve got.')
  write('Felix lent me the booth key. He knows I’m here.')
 }else{
  yield S('Eli slips past the rope. On the back of a flat, a chalk hand has drawn a door with three steps.')
  write('The service passage is open. Felix thinks I left.')
 }
 for(let visit=0;visit<2;visit++){
  location=yield move(...(visit===0?['stage','booth']:[first==='stage'?'booth':'stage']))
  if(!first)first=location
  if(location==='stage'){
   met=true
   yield S('A woman on the edge of the stage is turning silver paper inside out. There is a crescent of dried paint behind her ear.','stage')
   yield A('I can see your feet underneath. Come round the other side.','warm','paint')
   yield E('Ada?')
   yield A('If it’s about the water, he asked me for this colour. I know what the river looks like.','guarded','tear')
   yield E('I came over from the Merrow.')
   yield A(firstReply57[path],'quiet','offer')
   if(ride.heardLines.some(([,t])=>t.includes('silver foil on it'))){
    yield E('Did a woman once hand you a bag of scales at the stage door?')
    yield A('Every Friday for six weeks. I stuck the leftovers up over my bed.','warm','fold')
    yield E('That was Beth.')
    yield S('Ada has a silver crescent between her teeth. She takes it out very carefully.','scales')
   }else{
    yield A('Do you know Beth? She used to come here with little bags of foil. I didn’t know who she was then.','quiet','fold')
   }
   yield A('Dad says he’s going to tell me something tonight. Every time he says tonight, I know I’ve got another day.','hurt','listen')
   if(first==='booth'){
    yield A('You’ve seen the contact sheet. Did he look at her when the door opened?','guarded','listen')
    if(paid){
     yield E('He kept looking at the words on the wall. He asked if he could say her name.')
     yield A('He does that now. Writes down what he means to say. Keeps the paper in his pocket until it goes through the wash.','hurt','fold')
    }else{
     yield E('I left that one dark.')
     yield A('Good. I want to be the first one to see it.','quiet','offer')
    }
   }
   else yield A('I want to see the frame just before he takes her hand. Felix keeps running it too fast.','quiet','paint')
   permission=yield A(first==='booth'?'Felix wants the house dark when we run it again. I’d like to see who’s watching.':'When you go into that booth, leave the house lights up. I’d like to see who’s watching.','quiet','listen',[
    ['work','Leave the work lights on for Ada.'],['black',first==='booth'?'Ask Ada to keep the prints private.':'Ask for a private look at the film.']])
   if(permission==='work'){
    show.light=1
    yield E('Stay where you are. If it gets too bright, lift your hand.')
    yield A('I’m the one who wired the switch. I can turn it off myself.','warm','rest')
    write('Ada can see the house and reach the switch.')
   }else{
    show.light=.28
    yield E(first==='booth'?'I was there when they shot this. Can we keep this between us for a while?':'There’s somebody on that reel I worked with. I need to see it alone.')
    yield A('All right. I’ve been alone with it for most of the week.','guarded','fold')
    write(first==='booth'?'I asked Ada to keep the prints between us.':'I asked Ada to let me examine the film alone.')
   }
  }else{
   show.curtain=false
   yield S('Three contact prints sit in a brass slide. The lamp throws each one onto a different part of the sea. The silver paint shows every cut.','booth')
   const trims={left:'The man at the door',middle:'The girl in blue',right:'The edge of the set'}
   const seen=[]
   while(seen.length<3){
    const choices=Object.entries(trims).filter(([id])=>!seen.includes(id))
    if(seen.length===2)choices.push(['stop','Leave the last print unlit.'])
    const pick=yield S(seen.length?'Slide the lamp across the foil.':'Choose the first print to examine.','booth',choices)
    if(pick==='stop')break
    seen.push(pick)
    show.beam=['left','middle','right'].indexOf(pick)
    if(pick==='left'){
     yield S('Graham has one hand on the bell. He’s reading the words taped to the woodwork. A man just outside the frame is counting him in.','beam')
     yield line(87,'Do I say her name this time? I said it before and you made me start again.',null,'hurt','rest','beam')
     paid=true
     write('Graham was given lines and asked for another take.')
    }else if(pick==='middle'){
     yield S('The girl has a safety pin through the back of her coat. One of the blue shoes has a whole child’s sock stuffed into the toe.','beam')
     if(met&&permission==='work'){
      yield line(84,'Look at the wrist. That’s the paper band they put on you in hospital. Mine had little rabbits on it.',null,'hurt','listen','beam')
     }
     yield E('She’s standing on a box.')
     write('The girl in blue needed a box to reach the bell.')
    }else{
     yield S('A sleeve reaches in to steady the box. Its cuff stops two inches short of the wrist. The hand has a burn like a dropped stitch.','beam')
     yield E('I got that burn opening the lift with a hot key.')
     write('I was on the other side of the flat, holding up the box.')
    }
   }
   evidence=seen.join('.')
   show.inspected=[...seen]
   yield S('The last perforation bears a date. The picture was made three months after the evacuation, on this stage.','beam')
   yield E('We did a morning of these. They told us it was a training film for the men on the gates.')
   if(met&&permission==='work')yield line(84,'How long have you known that was you?',null,'guarded','listen','beam')
   yield E('I was nineteen. My job was to put the box down in the right place.')
   write('I helped stage the return. I thought the pictures were for training.')
   show.curtain=true
  }
 }
 location=yield move(({repair:'press',store:'room',send:'desk'})[h.signature])
 if(location==='press'){
  yield S('The rollers are cold. Eli holds the thumbnail print against the steam laundry lamp.')
  yield line(79,path==='teach'?'That’s our stitch on the coat. I can do the back of it now.':'My mother’s left her pencil. Rub it across the cloth. You’ll get the old number.')
  yield E('The costume number is the same as the number on the fare.')
  yield line(79,'We sent work clothes back by the coach. The fares went into the hem. If you made it home, you gave the driver both halves.')
 }else if(location==='room'){
  yield S(path==='ruby'?'Ruby left the spare key on a cord long enough to reach the latch from the bed.':'The drawer is still ajar. A folded ticket keeps the key from rattling.')
  yield E('A fare punched through both halves. The boy in the picture never left this room.')
  yield line(78,'He couldn’t. Both legs were in plaster. They sent a stage boy to do the walk for him.',null,'quiet','listen','room')
  yield E('They punched the ticket for the performance.')
 }else{
  yield line(78,path==='time'?'I went outside at four forty. I saw what the lamp does to a face that size.':'The first letter was from a man who used to make scenery. He sent me a photograph.',null,'hurt','listen','portrait')
  yield S('Esther lays a packet of fares beside a film can. Each pair has been punched through the same hole.','desk')
  yield line(78,'The crew used the tickets to number the takes. It was the one thing the city gave every child.',null,'quiet','offer','medium')
 }
 yield S('On the label of the can, someone has ruled a column for the number of the take and another for the date a child went home.')
 yield E('They used the date we filmed it.')
 yield line(78,'Sometimes. Enough of them that I kept a room for the ones who came looking afterwards.',null,'hurt','listen',location==='desk'?'portrait':location)
 yield E('If the office had a return date, they stopped looking for you.')
 yield line(78,'They stopped paying for somebody to look. I kept going.',null,'quiet','fold',location==='desk'?'linen':location)
 write('The city counted some filmed returns as real ones. A dated ticket could close a search.')
 approach=yield S('The booth telephone is ringing through to the hotel. Beth is on the other line.',location,[
  ['tell','Tell Beth about the box yourself.'],['proof','Read her the date first.']])
 if(approach==='tell'){
  told=true
  yield E('Beth. I helped them make a picture of you going home. I put the girl on a box so she’d come up to the right height.')
  yield B('Was she frightened?')
  yield E('She was laughing. The first time. I remember holding the box still so she could get down.')
  yield B('Thank you for telling me about her. Give me a minute before you tell me about you.')
 }else{
  yield E('Your ticket was punched in March. That’s the date they filmed the return.')
  yield B('I had my birthday there in July. Twelve candles and one for luck. They made me blow them out before they cut the power.')
  yield B('Who did you say was behind the door?')
  const name=yield E('There was a whole crew.',[['own','Tell her where you stood.'],['defer','Ask her to speak to Felix.']])
  told=name==='own'
  if(told){yield E('I was holding the box. I thought we were teaching people how to use the gate.');yield B('You could have started with that.')}
  else yield B('I’ll find out. Don’t go ringing round to make it easier for me.')
 }
 if(evidence.split('.').includes('middle')){
  yield B('The blue shoes. How did they fasten?')
  yield E('A buckle. One strap across the foot.')
  yield B('Those were mine. A girl came round the ward and asked to borrow them. She gave them back polished.')
  write('Beth lent the girl her shoes. They knew each other on the ward.')
 }
 if(paid){
  yield E('Graham asked the man behind the camera if he could say your name.')
  yield B('He asked if he could use my name? All that time I thought he’d forgotten how it sounded.')
 }
 if(r.follow==='alone')yield B('I meant it when I asked for the walk on my own. I’m staying on this end of the telephone.')
 else if(r.follow==='shelter')yield B('I keep thinking of that bell at the library. The one we rang. They could have tried it once.')
 else if(r.joined)yield B('June’s with me. She’s taking the little paper labels off all the oranges. She says it gives me somewhere else to look.')
 invitation=yield B('Ada’s left me a message. She wants to know if I’ll sit with her when they bring the lights up.',[
  ['choice','Give Beth the stage number. Let her call.'],['carry','Offer to bring Ada a reply.']])
 signal=r.follow==='alone'?'line':invitation==='carry'?'letter':!told?'line':'visit'
 if(signal==='visit')yield B('Give me the number. I’ll ask if she wants me at the front or at the back.')
 else if(signal==='line')yield B('I’ll call the stage. Tell them to leave the switch alone when I stop talking.')
 else yield B('Tell her I remember the little fish. That’s all. Please don’t put anything after it.')
 write(told?'Beth knows I held the box.':'Beth still doesn’t know my part in the filming.')
 write(({line:'Beth wants to speak over the stage line.',visit:'Beth will decide where to meet Ada.',letter:'I have a short message to deliver, exactly as Beth gave it.'})[signal])
 location=yield move('stage')
 show.light=permission==='work'?1:.5
 yield S('The sea lies in strips across the boards. Ada is taking the staples out with her thumbnail.','stage')
 if(signal==='letter'){
  yield E('She remembers the little fish.')
  yield A('Did she say anything else?','hurt','listen')
  yield E('That’s all she asked me to say.')
  yield A('I made those earrings in school. There were two. I always wondered where the other one went.','warm','offer')
 }else if(signal==='line'){
  yield B('Ada? I’m at the other end of the long black wire.')
  yield A('I can see it. It goes under the door.','quiet','listen')
  yield B('I’m going to go quiet now and then. I’m still here.')
 }else{
  yield A('She asked if I wanted her in the front row or the back. I told her I wanted her to come round and sit where I sit.','warm','paint')
  yield B('There’s a nail sticking up here.')
  yield A('I keep catching my trousers on it. I meant to put a bit of tape over it.','warm','fold')
 }
 if(evidence.split('.').includes('right')&&told){
  yield A('You can see your burn in the print. Let me look.','quiet','listen')
  yield S('Eli turns his wrist. Ada traces the mark in the air, a little way above his skin.','scales')
  yield A('The picture’s the wrong way round. The door ought to open towards us.','guarded','tear')
  write('Ada noticed that the print was reversed. The door opened towards the camera.')
 }
 if(!told){
  yield A('Felix left the crew list in the booth. Eli. What does “child support” mean after your name?','guarded','listen')
  yield E('I held the box under her feet.')
  yield A('Right. Give me the list. I’m going to make sure she gets to see it.','hurt','tear')
 }
 yield F(side==='ask'?'You’ve had the key long enough. There are people waiting on the stairs.':'Somebody’s had the lamp on. Who let you up there?')
 yield F('If we pull the reel, the city can take back the fee. Half the company’s already spent it.')
 yield A('It’s a day’s work, Felix. We did the work. You can pay us for the day.','guarded','paint')
 yield S('Ada puts a label on the last strip of silver. She leaves a space for the date.','scales')
 const options=[['empty','Leave the chair empty. Ask Felix to open the house.'],['separate','Keep the house closed. Test the two lines in private.']]
 if(signal==='visit'&&permission==='work'&&told)options.push(['paired','Offer the stage to the sisters before the doors open.'])
 reel=yield A('Do you want me to put the sea back up?','quiet','offer',options)
 show.plan=reel
 show.curtain=false
 if(reel==='empty'){
  show.light=1;show.beam=0
  yield E('Leave the blue chair where it is. I’ll take the crew list out and tell them what I did.')
  yield A('I’ll leave the work lights on. If anybody gets up to go, let them.','warm','listen')
  yield S('The audience comes in slowly. A man at the back asks to borrow a pencil. Then a woman two rows in front of him does the same.','house')
  write('I spoke in the open house. People started writing down the dates they remembered.')
 }else if(reel==='separate'){
  show.light=.45;show.beam=2
  yield E('Close the doors. One lamp for each end of the line.')
  yield A('I’ll have to tell the others why there’s no money in the envelopes. Will you stay when I do that?','hurt','fold')
  yield E('Yes.')
  yield S('Felix turns the waiting crowd away. For a minute all that comes through the line is the sound of a chair being dragged closer.','house')
  write('The reel stayed private. The company lost the screening fee. I promised to stay for the meeting.')
 }else{
  show.light=.76;show.beam=1
  yield E('Do you want the stage for a minute? I can wait in the passage.')
  yield B('I want to see how she does the water.')
  yield A('You have to turn the shiny side in. Watch my hands.','warm','fold')
  yield S('Eli goes out through the passage. Behind the door the sea makes the sound of a paper bag opening.','house')
  write('The sisters took the stage alone. The audience is still outside.')
 }
 yield S(last57[reel],'house')
 yield A('I took the label off the back of the box. There are thirty-one names under it.','quiet','tear')
 yield E('I’ll take it to the morning shift.')
 yield A('You’ll need both hands. I’m coming with you.','warm','offer')
 write('Ada found thirty-one names on the underside of the box. She wants to carry it with me.')
 return {first,permission,told,signal,invitation,plan:reel,evidence,approach,side,origin:path}
}
export function inspectShow57(w){
 if(!w)return null
 const d=w?.show57??firstShow57()
 if(!d||d.v!==57||!Array.isArray(d.acts)||d.acts.length>112||Object.keys(d).length!==2||w?.show57===null)return null
 const night=inspectNight56(w.night56,w.ride55)
 if(!night?.done)return null
 const show={book:[],beam:1,light:.54,curtain:true,plan:'',inspected:[]}
 const script=house57(night,inspect55(w.ride55),show)
 let cursor=script.next()
 for(const k of d.acts){
  if(cursor.done||typeof k!=='string'||!cursor.value.choices.some(([id])=>id===k))return null
  cursor=script.next(k)
 }
 const row=cursor.done?null:cursor.value
 return {...show,row,done:cursor.done,result:cursor.done?cursor.value:null,targets:row?row.walk?row.choices.map(([p])=>p):[row.place]:[]}
}
export function advanceShow57(w,k){
 const s=inspectShow57(w)
 if(!s?.row?.choices.some(([id])=>id===k))return false
 w.show57??=firstShow57()
 w.show57.acts.push(k)
 return true
}

// After the screening the same places have something new to say. Derive
// the changes from the validated trail so a resumed visit stays consistent.
export function afterShow57(show,at){
 if(!show?.done)return ''
 const {plan,told,evidence,signal,side}=show.result
 const byPlan=(a,b,c)=>({empty:a,separate:b,paired:c})[plan]
 switch(at){
  case 'boxoffice':return byPlan(
   'The ticket window is still open. Felix has emptied the till to make room for scraps of paper. Each one has two dates.',
   'Felix has counted out the refunds. His own envelope is turned inside out.',
   'Felix is telling the queue that the projector needs a new belt. The spare is hanging round his neck.')
  case 'desk':return told?
   'Esther has left a message in the pigeonhole for E. “She asked me what you were like at nineteen. I told her you couldn’t whistle.”':
   'A call for Eli. Esther covers the receiver. “Beth has the list. Do you want a minute to think about what you’ll say?”'
  case 'press':return evidence.includes('middle')?
   'Cal has pinned a card above the dryers. “Blue shoes, one strap. If you were the girl who polished them, ask for Beth.”':
   'Cal has taken the number tapes off the coats. He is sewing the names back in.'
  case 'room':return signal==='line'?
   'The telephone is warm. There is a tiny crescent of silver paint on the earpiece.':
   'Someone has moved the door wedge. The room is empty, but the corridor light still reaches the bed.'
  case 'booth':return side==='ask'?
   'Felix has made a second key. A loop of silver thread saves him the trouble of writing a name on it.':
   'The rope is gone. There is an extra chair by the service entrance. Felix has a clear view of it from his stool.'
  case 'gate':return byPlan(
   'There is a queue at the penny gate. Nobody is going swimming. Rosa is taking down the names the audience brought her.',
   'Three stagehands are sharing a day ticket. The driver looks at the one paid fare and waves the other two through.',
   'Rosa has told the driver to hold the coach for two. He is cleaning the same square of windscreen over and over.')
  case 'rosa':return evidence.includes('left')?
   'Rosa has a question about Graham. “If he needed a script to get through the door, who wrote the bit after it?”':
   'Rosa gives you the café pencil. There are teeth marks all the way down to the point.'
  case 'helm':return byPlan(
   'On the chart table, a list in twenty different hands. Iris has left the morning sailing open for anyone who wants to check a date.',
   'Iris taps the hour on her watch. “I can do the first run without you. Go back and keep your promise.”',
   'Iris has put the box between two life jackets. “One handle each. Mind the splinters.”')
  default:return ''
 }
}
