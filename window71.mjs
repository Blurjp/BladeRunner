import {directStart70,read70,meet70,choose70,available70,destination70,addresses70} from './tenant70.mjs'
import {takes71} from './takes71.mjs'

export const stops71={
 marnie71:['Beacon Radio · Marnie Cole · N3',13.7,15.77,3],
 spoolProp:['Bridge recorder · Level 2',17,1.45,2],
 phoneProp:['Night Mail · Private line · N1',20.3,15.17,1],
 docketProp:['Hearing Room · Arrivals · S2',20.3,-15.17,2],
 parcelProp:['Night Mail · Return bag · N1',20.3,15.17,1],
 stampProp:['Hearing Room · Decision · S2',20.3,-15.17,2],
}
export const addresses71={...addresses70,...stops71}
export const destination71=(key,s)=>stops71[key]||destination70(key,s)
const copy={
 porter:'My dad’s in the pension office. I’ve got his good jacket on the back of my chair. He thinks he’s only going to be a minute.',
 empty:'Dad’s measuring up for the exchange. They’ve given him a tape measure and an extra half hour on his last shift.',
 audit:'They’ve taken his book. Eleven years of him keeping the place going and now he can’t even prove he’s paid for his own boots.',
 tenant:'Anna’s got her hearing. They called the shop to check she lived there. I picked up. I told them she was in the bath.',
 chairs:'I was the one who carried that last chair across the road. You can see from here how it catches the door.',
 list:'All twelve got their letters. By the time we found the last man he’d used his to light his cooker.'
}
const adj={
 amend:'The clerk strikes out the second arrival. Ellen gets her payment. A deckhand waits on the quay for a captain who has been sent to licensing.',
 seal:'The recording goes under seal. A clerk still has to interview Ellen. The launch keeps running. Her payment stays frozen until someone can hear the case.',
 air:'Beacon interrupts the weather. Three more households call in before the next tide. On the fourth call a man asks who gave the station permission to play his sister crying.',
 tariff:'The clerk separates seats sold from people landed. Ellen gets her payment. Six other claims reopen. The port orders the old paper tickets kept and the window seats taken off sale.',
 witness:'Ellen speaks for forty seconds. They restore the payment and leave the recording out of the file. After she hangs up, the clerk turns the microphone over as if it might still be warm.',
 staff:'Daniel gives the inquiry his badge. Ellen gets her money and the night launch runs. A relieving porter locks the waiting room at the end of his shift.'
}
export function* window71(s){
 const prev=s.east71,me=s.ride?.repair?'Jo':'Eli',notes=t=>s.notes.push(t)
 const more=[['go','Continue']]
 function at(site,actor,text,choices=more,extras={}){
  s.place=site
  return {site,actor,text,choices,...extras}
 }
 const say=(actor,text,choices)=>at(s.place,actor,text,choices)
 const pilot=(text,choices)=>say('Marnie Cole',text,choices)
 function line(n){
  s.heard71.push(n)
  return at(s.place,takes71[n].actor+' Cole',takes71[n].text,more,{voice:n})
 }
 yield at('marnie71','Beacon Radio · Off air','A woman in a wet jacket takes a call, turns her back to you and spells out the word “deceased”. She has to do it twice.')
 yield pilot(copy[prev.file])
 yield pilot('Marnie Cole. I drive the Finch. At six this morning I brought a woman home from her husband’s funeral. By seven his travel card was working again.')
 yield line('Marnie3')
 yield pilot('Ellen Shaw. The port listed her husband as a live arrival. The widows’ fund wants its money back by noon. Beacon can play the landing before the weather if I sign here.')
 const promise=yield say(me,'She hands you a release. Her pen has left a blue dot where her signature ought to start.',[
  ['quiet','Promise to keep Ellen’s landing off the air'],
  ['reserve','Keep the slot open. Ask Ellen before using it'],
  ['press','Tell her the port will bury a private complaint']])
 s.promise71=promise
 yield pilot(promise==='quiet'?'Then keep the cap on that pen.':'If you get to the weather and you’re still wondering, leave the fader down.')
 yield pilot(prev.turn?'I saw the boot turn. From out there you can’t see who moves it. I’d always thought it was Dad.':'When I was small I drew twelve windows on a boot. Dad said there were thirteen on the boat. I was counting the ones I could reach.')
 notes('Ellen’s payment stopped after two live arrivals were logged. Beacon has a slot before the weather.'+(promise==='quiet'?' I promised to keep her landing private.':''))
 yield at('spoolProp','The east rail','A dark patch on the brass where a hundred thumbs have rested. Two pickups share the same clock. The port kept the first five seconds.')
 let tracks=[]
 for(let i=0;i<2;i++){
  const items=[]
  if(!tracks.includes('hall'))items.push(['hall','Mark the words at the hall door'])
  if(!tracks.includes('launch'))items.push(['launch','Mark the call from the Finch'])
  if(i)items.push(['single','Take just this channel. Leave the other unmarked'])
  const ch=yield at('spoolProp','Landing log   /   06:04:12',i?'A second mark will tie the two copies together. The hearing clerk can request both.':'Switch channels or drag the playhead. Mark a channel to keep its transcript.',items,{deck:true})
  if(ch==='single')break
  tracks.push(ch)
  s.tracks71=[...tracks]
  const names=ch==='hall'?['Daniel1','Daniel2']:['Marnie1','Marnie2']
  s.heard71.push(...names)
  const text=names.map(n=>takes71[n].text).join('  /  ')
  notes((ch==='hall'?'Hall':'Launch')+' · '+text)
  yield at('spoolProp',ch==='hall'?'Hall · Daniel Cole':'Finch · Gate voice and Marnie',text,more,{deck:true,solo:ch})
 }
 const dual=tracks.length===2
 if(dual){
  const clue=yield at('spoolProp','Clerk’s copy','The gate voice says “two fares”. The tally says “two persons”. You can attach one time code to the objection.',[
   ['tail','06:04:18 · Mark the warning about the lid'],
   ['fare','06:04:12 · Mark the gate reading two fares'],
   ['omit','Leave out the sound. Keep only the times']
  ],{deck:true})
  s.point71=clue
  notes(clue==='omit'?'The objection contains only time codes.':clue==='fare'?'I marked the gate counting fares.':'I marked the warning about the lid.')
 }
 const run=yield say(me,'The clock in the glass jumps ahead a minute. The hearing room opens. A private line is flashing downstairs at Night Mail.',[
  ['dad','Take Daniel’s call before anyone can listen in'],
  ['clerk','Get a receipt for the evidence while the clerk is alone']
 ])
 s.first71=run
 function* father(){
  yield at('phoneProp','Night Mail · Extension 12',run==='dad'?'Daniel picks up before the first ring has stopped. Behind him a woman is counting out change.':'The call has gone through to the public desk. On the second ring you hear Daniel ask somebody to take the other earpiece out.')
  yield line('Daniel3')
  yield say('Daniel Cole','We’d lost her mother. I put a little wooden box on Marnie’s lap. Told her, “You’re in charge of Mum.” She sat like that for the entire trip.')
  yield line('Daniel4')
  const ask=yield say(me,'A chair creaks. He asks if his daughter can hear him.',[
   ['patch','Ask Marnie if she wants the other end of the line'],
   ['shield','Keep the call private. Ask what he saw'],
   ['badge','Ask if he will take responsibility for the entry']
  ])
  s.call71=ask
  if(ask==='patch'){
   yield say('Marnie · On the line','I can hear you. Dad, you went to get me some orange juice. You were gone so long I thought you’d got off.')
   yield say('Daniel Cole','I was outside her window. Had my hand up to the glass. From her side it would have looked like a mirror.')
   notes('Marnie and her father remember opposite sides of the same window.')
  }else if(ask==='shield'){
   yield say('Daniel Cole','I took a little tin from her. One screw short, so I had to keep my thumb on the lid. Ellen saw what I was doing and put her thumb on top of mine.')
   s.desc71=true
   notes('Daniel held a metal container with a loose lid.')
  }else{
   s.badge71=prev.file!=='porter'&&prev.file!=='chairs'&&run==='dad'
   yield say('Daniel Cole',s.badge71?'Give them my badge number. Eight, six, two. It’s my last winter anyway.':'They’ve already put someone on the other end of the line. He’s shaking his head.')
  }
  if(run==='dad'){
   yield say('Daniel Cole','Have a look in the return bag before you go. Her second ticket jammed in the punch. I posted it to her and it came right back.')
   const parcel=yield at('parcelProp','Returned to sender','The strip is printed inside the fold. It went to the last address on his card. The house was demolished eight years ago.',[
    ['carbon','Rub a pencil over the booking stub. Leave the letter shut'],
    ['letter','Open the letter behind the stub'],
    ['forward','Forward it to Ellen unopened']
   ])
   s.bag71=parcel
   yield say('Night Mail',parcel==='carbon'?'Carbon picks up the punch. SEAT ONLY / NO LANDING. Machine 14. Under the punch is a second, much older hole.':parcel==='letter'?'“You can put him in the hold for free,” the agent wrote. Below that Ellen has drawn a box round four words. “He didn’t like the dark.”':'You feed the envelope through. The address display changes from the old house to a collection counter.')
   notes(parcel==='carbon'?'The punch excludes an arrival on a seat-only ticket.':parcel==='letter'?'I opened Ellen’s letter. She had refused a free berth in the hold.':'I forwarded the letter to Ellen.')
  }
 }
 function* clerk(){
  yield at('docketProp','Hearing Room · Service hatch','The clerk puts a paperweight on the playback key. “I know it sounds like a man walking in. I’ve had that bit on a loop since six.”')
  yield say('Hearing clerk','She brought his ashes home. I believe her. But the gate sold two fares and I’ve got a porter telling me he took a man off the boat. What am I supposed to write?')
  const detail=yield say(me,'The inquiry form lets you challenge one entry.',[
   ['count','Challenge the counter. Ask for the fare schedule'],
   ['identity','Challenge the identification. Ask to speak to Ellen'],
   ['crew','Challenge the captain’s declaration. Keep Ellen out of it']
  ])
  s.issue71=detail
  if(detail==='count'){
   yield say('Fare schedule','Clause 14. A seat sold for a passenger’s belongings receives a second ticket. Table B. A separate maintenance grant is paid for each person brought ashore.')
   notes('The port is paid per person ashore. An extra seat costs a fare but earns no grant.')
  }else if(detail==='identity'){
   yield say('Ellen Shaw · Desk phone','We came back on that boat every Friday for thirty-one years. He used to complain about the glass. Couldn’t see a thing with the sun on it. Always wanted that seat.')
   const ask=yield say('Ellen Shaw','If I say yes to this, who’s going to hear me?',[
    ['local','Just the clerk and me. You can stop at any time'],
    ['public','Ask to put the landing on Beacon, with her name removed'],
    ['relieve','Offer to handle it without her']
   ])
   s.ellen71=ask
   s.consent71=ask==='public'&&prev.file!=='list'&&s.bag71!=='letter'
   yield say('Ellen Shaw',ask==='public'?(s.consent71?'Cut the bit where he calls me love. That’s between him and me. You can have the rest.':'I’ve heard what happens to names once somebody writes them down. No.'):ask==='local'?'Well, leave the phone there. I need both hands to get my glasses out.':'Thank you. There’s a bus coming and the next one’s an hour.')
   notes(s.consent71?'Ellen authorised an edited broadcast.':ask==='local'?'Ellen asked for a private hearing.':'No permission to broadcast the landing.')
  }else yield say('Hearing clerk','Then she’ll be off the roster while we check. Do you know anyone else who’ll take a boat out at four in the morning?')
  if(run==='clerk'){
   s.seal71=true
   yield say('Hearing clerk','You’re in time. I can close the exhibit before the next lot come through. Leave just the bit you want them to hear.')
   notes('The clerk stamped an early receipt. The reel can be sealed.')
  }
 }
 if(run==='dad'){yield* father();yield* clerk()}else{yield* clerk();yield* father()}
 yield at('marnie71','Marnie Cole',s.call71==='patch'?'He’s been standing at that window for twenty years. All this time I thought he’d gone for a drink.':'I saw you get off the lift. I had a very good speech ready. It went away when you opened the door.')
 yield line('Marnie4')
 yield pilot('She held it up for him. I punched it. We both knew exactly what we were doing. I’d do it again.')
 const rights=s.consent71&&promise!=='quiet'&&dual&&s.point71!=='omit'
 const fare=s.issue71==='count'&&tracks.includes('launch')&&
   (s.bag71==='carbon'||(s.seal71&&s.point71==='fare'&&prev.file==='audit'))
 const choices=[['amend','Correct the arrival under Marnie’s name. She loses her shift'],
   ['seal','Hold for private review. Ellen waits for her money']]
 if(fare)choices.push(['tariff','Submit the seat exemption. Reopen the port’s grant claims'])
 if(rights)choices.push(['air','Send the edited landing to Beacon. Remove the names and private words'])
 if(s.issue71==='identity'&&s.ellen71==='local'&&(s.seal71||s.desc71||s.point71==='tail'||prev.trust&&s.bag71==='forward'))
  choices.push(['witness','Call Ellen back for the closed hearing'])
 if(s.badge71&&tracks.includes('hall'))choices.push(['staff','Attach Daniel’s badge. Shift responsibility to the desk'])
 const why=fare?'You have the fare schedule and a second source for the exemption.':rights?'Ellen has cleared the cut. Beacon will carry it on your word.':s.ellen71==='public'&&promise==='quiet'?'The slot is open. The promise you made to Marnie still stands.':'The clerk will accept a correction from the wheelhouse or a delay for private review.'
 yield say('Your notes',why)
 const file=yield at('stampProp','Arrivals · Last call','Two little boxes. Seats sold. People landed. Under the paper you can feel the impressions of hundreds of other ticks.',choices)
 s.file71=file
 yield say('Hearing Room',adj[file])
 notes(adj[file])
 const final=yield at('marnie71','Marnie Cole',file==='amend'?'I’ve got a morning off now. First one in six months. I’ve forgotten what people eat.':'I’ve got eleven minutes before they need me. There’s a vending machine downstairs that does orange juice.',[
  ['cup','Buy two. Leave one by the window'],
  ['wait','Stay here with her until the minute hand moves'],
  ['farewell','Give her the last few minutes to herself']
 ])
 const last=final==='cup'?(s.call71==='patch'?'Her father comes up with two more. They sit down in the booth with four orange juices and no idea what to do with them.':'She takes both down in the lift. At the far end of the bridge a man gets up from a plastic chair.'):final==='wait'?'On the minute she lets out a breath. The pilot light on the desk flicks from green to red. She gives the weather with her hand on yours.':'Through the studio glass you see her holding her palm up to her own reflection.'
 yield say('Beacon Radio',last)
 notes(last)
 return {file,last:final,ear:tracks.join('/'),call:s.call71,issue:s.issue71,promise,bag:s.bag71||null,consent:!!s.consent71,prior:prev.file}
}

export function read71(data,bell,air,meal,coat,run,room,seat=[]){
 const old=read70(data,bell,air,meal,coat,run,room)
 if(!old||!Array.isArray(seat)||seat.length>48)return null
 if(!old.done)return seat.length?null:old
 const s={...old,done:false,result:null,chapter:'The Window Seat',east71:old.result,notes:[...old.notes],heard71:[],tracks71:[]}
 const it=window71(s)
 let step=it.next()
 for(const id of seat){
  if(step.done||typeof id!=='string'||!step.value.choices.some(a=>a[0]===id))return null
  step=it.next(id)
 }
 return {...s,done:step.done,row:step.done?null:step.value,result:step.done?step.value:null}
}
export function available71(st,v){return st.east71?st.row?.choices||[]:available70(st,v)}
export function meet71(st,s){
 if(!st?.east71)return meet70(st,s)
 if(st.done||!s.walk||s.pilot||s.transit.riding||s.flight.docked!=='home')return false
 const [,x,z,l]=stops71[st.place]
 return s.transit.level===l&&Math.hypot(s.walk.x-x,s.walk.z-z)<1.05
}
export function choose71(data,bell,air,meal,coat,run,room,seat,id,s){
 const st=read71(data,bell,air,meal,coat,run,room,seat)
 if(!st||!meet71(st,s))return false
 if(!st.east71)return choose70(data,bell,air,meal,coat,run,room,id,s)
 if(!available71(st).some(a=>a[0]===id))return false
 seat.push(id);return true
}
export function directStart71(){
 const base=directStart70(),{data,bell,air,meal,coat,run}=base,room=[]
 for(let i=0;i<52;i++){
  const st=read70(data,bell,air,meal,coat,run,room)
  if(st.done)return {...base,room}
  const keys=st.row.choices.map(a=>a[0])
  room.push(keys.find(k=>['benchFirst','draw','turn','include','hold','audit','lace'].includes(k))||keys[0])
 }
 throw Error('Missing East Steps record')
}
