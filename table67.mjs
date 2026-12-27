import {places66,read66,meet66,available66,choose66,directStart66} from './aircase66.mjs'
export const addresses67={...places66,
 gannet:['Gannet Bakery',29.54,15.08,0],
 pressProp:['Gannet · Meal press',24.4,15.72,0],
 havenProp:['Haven Medical · Night window',-5,15.33,0],
 bench:['Gannet · Back table',27,15.09,0]
}
const next=[['go','Continue']]
export function* supper67(s){
 const say=(actor,text,choices=next,face='')=>({site:s.place,actor,text,choices,face})
 const at=(site,...row)=>{s.place=site;return say(...row)}
 const note=x=>s.notes.push(x),old=s.home67
 const name=s.ride?.repair?'Jo':'Eli'
 const opening={
  visit:'Leon came in for a shelf bracket. I sell bread. He bought a roll and waited until I asked him how the visit went.',
  move:'Leon called on the new line. He was going through his book in order. When he got to Gannet he had to eat something.',
  delay:'There’s a man across the road who needs to sit down. I sent a stool. He sent back the little rubber foot I’ve been missing.',
  deliver:'Leon brought his own bag for the bread this morning. First time in nine years he’s remembered.',
  audit:'Somebody sent me a copy of Ruth Gray’s phone bill. I’m the baker. How far did that thing go?'
 }
 yield at('gannet','Inez Ward',opening[old.file])
 yield say('Inez','Twelve suppers for the night shift at Haven. And one at the back, under the blue cloth. Would you mind taking the claim check across?')
 yield say('Inez','My daughter’s on the switchboard. Robin. She’ll tell you she’s eaten. Tell her it’s the heel. She’ll know what to do.')
 const ask=yield say(name,'Inez cuts a loaf from the centre out. She wraps both ends together.',[
  ['ask','Why won’t you cross the street?'],['agree','I’ll take it. I won’t ask her to eat.']])
 s.promise67=ask==='agree'
 yield say('Inez',s.promise67?'That was very nearly a kind thing to say.':'It’s eleven months since she asked me to stay out of her place of work. I do count the pavement.')
 yield at('pressProp','The supper press','Twelve brass discs sit in the return rail. There’s a thirteenth under the die. A strip of carbon paper is caught beneath it. The pin holding the lever up is a bent teaspoon.')
 const metal=yield say('Claim check 13','The number comes off on your thumb. The line underneath reads OPERATOR. Pressing it again will put tonight’s date over the old one.',[
  ['lift','Release the spring. Take the disc with its old date'],['stamp','Stamp a new supper for tonight'],['trace','Rub the old impression onto the wrapper. Leave the disc']])
 s.method67=metal;s.token67=metal!=='trace'
 note({lift:'I kept the original brass check.',stamp:'I restamped the brass check. The old date is gone.',trace:'I took a rubbing. The brass check is still in the press.'}[metal])
 yield say('Gannet',metal==='stamp'?'A bell sounds once. Inez pulls the power cord out of the wall. The bell sounds again.':'Two sets of tiny marks. R. WARD, 03:14. Underneath, a row of half moons where somebody tried to stamp a name with the machine unplugged.')
 yield at('havenProp','Robin Ward · Night window','If you’re about to say the word heel, turn the bag sideways. There’s a little flap in the bottom. Go on.')
 yield say('The wrapper','A narrow envelope slips out. There’s enough money in it for a week’s wages. The coins smell of yeast.')
 yield say('Robin',metal==='stamp'?'She made you run it? With the spoon in? I need to know if both your hands are all right.':metal==='trace'?'That’s my writing. My capital R leans on the next letter. I had to learn to do it that way twice.':'See the old date? The morning I put two fingers through the rollers. She saved the disc. I never knew that.')
 const disclosure=yield say(name,'Robin rests the receiver on the desk. Through the grille you hear five short rings go unanswered.',[
  ['bag','Tell her about the wages'],['food','Keep the envelope sealed. Ask about the bread']])
 s.told67=disclosure==='bag'
 yield say('Robin',s.told67?'She’s been paying me cash every week since it happened. I haven’t spent a penny. At this point I could buy the place and sack her.':'We’d fight over the ends. She used to make a loaf the length of her thumb for me. Nothing in it but crust.')
 yield say('Robin','I want a shift on the books. One shift is all I need to reopen my hand claim. If Mum calls the accident a family breakfast again, they’ll close it at six.')
 const order=yield say('Robin','Perry was delivering flour that morning. Frances had the bakery on the air. The relief ferry’s coming in and the station’s changing hands. Who are you going to catch first?',[
  ['driver','Find Perry before the relief boat ties up'],['studio','Go upstairs for the original outside broadcast']])
 s.first67=order
 function* diner(){
  yield at('diner','Perry Blake',order==='driver'?'Let me finish this. Last morning I get the booth to myself. June’s off the ferry in ten minutes.':'Missed June by forty seconds. She kept a seat for me. I could see her hand on the vinyl through the glass.')
  const v=yield say('Perry','My sheet says I delivered to the kerb. I was in the kitchen. If I sign for that they’ll take me off the flour run.',[
   ['sign','Ask him to sign in his own name'],['spare','Keep him off the sheet. Ask what he heard']])
  s.signed67=v==='sign'&&(order==='driver'||s.previous.last==='join')
  s.quiet67=v==='spare'
  yield say('Perry',s.quiet67?'I heard the bell at a quarter past. Then I was holding a hand in a tea towel. The bell carried on all the way to Haven.':s.signed67?(order==='driver'?'Put it under the cup. I’ll do it before she gets in.':'You sat with us when we had four minutes to ourselves. I can give you one back.'):'I was going to. I stood here and worked out the price of a morning with my wife. I’m keeping the run.')
  note(s.signed67?'Perry signed as a witness. His flour run is at risk.':s.quiet67?'I left Perry off the sheet. He heard the second bell.':'Perry declined to sign after missing June.')
 }
 function* studio(){
  const clear=order==='studio'&&!s.previous.record
  s.clear67=clear
  yield at('radio','Frances Locke',clear?'Here, hold the tape up to the lamp. Little white stripe. That’s where it was meant to stop.':s.previous.record?'Somebody took our spare. They’ve recorded the tide report over the bakery interview. I’ve still got my cue card.':'You’ve missed the original. I can read you the last thing the girl said. I wrote it down because it was funny.')
  yield at('radioProp','Outside broadcast · Gannet','03:14. “You’ll know it’s working when the bell goes.” 03:15. Two rings. The presenter asks why the second one sounds so far away.')
  yield say(clear?'The open microphone':'Frances’s cue card',clear?'Robin laughs. “First one’s the machine. Second one’s me. I put it on a cord by the door so we can hear when the driver comes.”':'“First one’s the machine. Second one’s me.” A thumbprint covers the rest.')
  note(clear?'The original recording identifies the second bell as the delivery pull.':'The cue card mentions two bells, one operated by Robin.')
 }
 if(order==='driver'){yield* diner();yield* studio()}else{yield* studio();yield* diner()}
 yield at('pressProp','The disconnected press','The teaspoon lifts out easily. A cord, polished by years of pulling, runs behind the moulding. On the sill under the service bell there’s an old flour docket.')
 const action=yield say(name,'There was still a bell after the power went out. What did it record?',[
  ['delivery','Pull the cord by the door. Check the time on the docket'],['motor','Look for a battery inside the press'],['supper','Count the returned suppers again']])
 s.proof67=action==='delivery'
 yield say('The service bell',s.proof67?'A worn brass wheel advances. Under the carbon, in mirror writing, a delivery receipt. 03:15. R. WARD, RECEIVING CLERK. Her other hand was still taking deliveries.':action==='motor'?'Empty housing. The screws turn in circles. Inez puts a saucer under your hand to catch them.':'Twelve cold discs and a ridge of old fat. The thirteenth has never been through the wash.')
 note(s.proof67?'I recovered the signed receiving docket, a minute after the injury.':'I found no signed receiving docket.')
 yield at('gannet','Inez Ward','They asked which one of us put the spoon in. I said I did. I thought if they knew it was her, they’d never let her work a machine again.')
 yield say('Inez','Then they asked if I employed her. I looked at her and said, “She’s my little girl.” I watched the man tick a box. That’s how I did it.')
 const position=yield say(name,'The blue cloth lifts in the warm air from the oven. There are two chairs at the little table.',[
  ['tell','Tell Inez exactly what Robin wants'],['call','Let Robin answer for herself over the counter phone']])
 s.call67=position==='call'
 yield say(s.call67?'Robin · Speakerphone':'Inez',s.call67?(s.told67?'“Please don’t send the money again.” Inez puts down her knife. “All right.” There’s a long pause. “Would you send the bread?”':'“Mum, there’s a form in your apron. If you look, you’ll see I’ve already filled in my half.”'):'She could have asked. No. Wait. She did ask. You can leave that out if you’re writing this down.')
 const opts=[['admit','Inez signs as employer. Close the press for inspection'],['private','Return the evidence. Leave the claim open until six']]
 if(s.proof67&&s.token67&&metal==='lift')opts.push(['receipt','Use the original disc and docket. Name Robin as receiver'])
 if(s.signed67)opts.push(['witness','File Perry’s statement. His delivery licence is reviewed'])
 if(s.clear67&&s.proof67&&s.call67&&s.told67)opts.push(['joint','Ask both women to sign the tape release. Publish the whole shift'])
 const verdict=yield say('Claim form','The clinic needs evidence of work. The inspector has a different question about the safety catch. Both answers go into the same envelope.',opts)
 s.verdict67=verdict
 const cost={
  admit:'An inspection seal goes on the press. Gannet loses the hospital order for a week. Robin has a date for a fitting.',
  private:'The office takes no papers. Robin has until six to go in herself. Under the blue cloth the heels are getting cold.',
  receipt:'Haven accepts the shift. They also ask why a woman with an injured hand was allowed to sign for a delivery.',
  witness:'The clinic opens Robin’s claim. Perry’s next flour run goes to a relief driver. June texts him a picture of an empty booth.',
  joint:'The two signatures are still wet when the tape goes out. For the rest of the morning strangers keep calling Robin to tell her how brave she is.'
 }[verdict]
 note(cost)
 yield say('Night office',cost)
 if(verdict==='witness'||s.signed67&&verdict==='private'){
  yield at('exchange','Perry Blake',verdict==='witness'?'I told June it’s the first time anyone’s paid me to have breakfast with her. She asked to see the money.':'I could use that paper back. There’s a number on the corner I want to keep.')
  s.pay67=(yield say('Perry','My name’s still on the counter copy.',[['give','Give him the copy'],['retain','Leave the copy with the bakery']]))==='give'
  note(s.pay67?'Perry took his copy home.':'Gannet kept Perry’s copy.')
 }
 yield at('bench','Inez Ward',s.promise67?'You kept your word. Thank you for not trying to feed her.':'I stepped onto the pavement. I thought I’d start there.')
 const supper=yield say('Inez',s.call67?'She said she might come by. In her own time. Which is a thing she has now, I suppose.':'Her supervisor’s bringing her down for a break. There’s a chair the other side of the glass.',[
  ['sit','Sit at the table until she gets here'],['wrap','Wrap the two heels separately and go']])
 s.last67=supper
 yield say('',supper==='sit'?'Someone comes in and says, “You’re in my seat.” It takes Inez a moment to recognise the voice. Then she starts to laugh.':s.told67?'On your way out you pass a woman with a paper bag. She’s practising opening it with one hand.':'You hear the doorbell just as you reach the crossing. You know now which bell it is.')
 note(supper==='sit'?'I gave Robin my seat.':'I left both ends of the loaf wrapped.')
 return {file:verdict,last:supper,proof:s.proof67,witness:s.signed67}
}

export function read67(data,bell,air,log){
 const old=read66(data,bell,air)
 if(!old||!Array.isArray(log)||log.length>54)return null
 if(!old.done)return log.length?null:old
 const s={...old,done:false,result:null,chapter:'The Thirteenth Place',home67:old.result,place:'gannet',notes:[...old.notes]}
 const it=supper67(s)
 let row=it.next()
 for(const id of log){
  if(row.done||typeof id!=='string'||!row.value.choices.some(a=>a[0]===id))return null
  row=it.next(id)
 }
 return {...s,row:row.done?null:row.value,done:row.done,result:row.done?row.value:null}
}
export function available67(st,v){return st.home67?st.row?.choices||[]:available66(st,v)}
export function meet67(st,s){
 if(!st?.home67)return meet66(st,s)
 if(st.done||s.pilot||s.transit.riding||!s.walk||s.flight.docked!=='home')return false
 const [,x,z,l=0]=addresses67[st.place]
 return s.transit.level===l&&Math.hypot(s.walk.x-x,s.walk.z-z)<(st.place==='diner'?2.32:1.04)
}
export function choose67(data,bell,air,log,id,s){
 const st=read67(data,bell,air,log)
 if(!st||!meet67(st,s))return false
 if(!st.home67)return choose66(data,bell,air,id,s)
 if(!available67(st).some(a=>a[0]===id))return false
 log.push(id);return true
}
export function directStart67(){
 const {data,bell}=directStart66(),air=[]
 for(let i=0;i<54;i++){
  const s=read66(data,bell,air)
  if(s.done)return {data,bell,air}
  const ids=available66(s).map(a=>a[0])
  air.push(ids.find(x=>['ask','private','keep','flat','worn','left','ring','deliver','stay'].includes(x))||ids[0])
 }
 throw Error('Missing transfer')
}
