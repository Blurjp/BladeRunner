import {read67,choose67,available67,meet67,directStart67,addresses67} from './table67.mjs'

export const addresses68={...addresses67,
 pearlProp:['Pearl Laundry · Rail 47',27,-15.1,0],
 carProp:['Fleet car · Relief socket',28.3,5.85,0],
 june:['The Exchange · N2',20.35,15.77,2],
 hemProp:['Pearl Laundry · Ticket slot',24.84,-15.08,0]
}
export function destination68(site,s){
 if(site==='carProp')return [addresses68.carProp[0],s.car.x,s.car.z,0]
 return addresses68[site]
}
const more=[['go','Continue']]
export function* sleeves68(s){
 const at=(site,actor,text,choices=more)=>{s.place=site;return {site,actor,text,choices}}
 const say=(actor,text,choices)=>at(s.place,actor,text,choices)
 const note=v=>s.notes.push(v),old=s.supper68
 const who=s.ride?.repair?'Jo':'Eli'
 const opener={
  witness:'Perry’s flour run went to a relief driver. Pearl sent him the coat anyway. He sends you a picture of the ticket. “Find out who’s wearing me.”',
  admit:'An inspector sealed the press at Gannet. Across the street the coats keep coming back, each with a week’s worth of flour in the pockets.',
  receipt:'The office accepts Robin’s shift. By morning a clean coat hangs at Pearl with her initials on it. The sleeves are a foot too long.',
  joint:'Since the broadcast, callers have been buying Robin supper. Someone has put the price of forty suppers through Pearl Laundry in her name.',
  private:'At six the night clerk takes her stamp home. A coat comes off the rail at Pearl. Inside the collar someone has sewn the claim number by hand.'
 }
 yield at('pearlProp','Pearl Laundry',opener[old.file])
 yield say('June Blake · Laundry line',old.last==='sit'?'I saw you give up your chair. I nearly went in after you. Can you get me something out of that coat before Perry comes to collect it?':'I took one of those heels down to the ferry. Perry wants to know if you’ve got a minute. I’d like to have it first.')
 yield say('June','He’s inside every car on the waterfront. I had to walk here. You can laugh if you like. I did, the first time.')
 const inspect=yield say(who,'A wet coat turns on a dry rail. The locker light comes on whenever you put a hand inside.',[
  ['lining','Check the lining against the light'],['cuffs','Check the cuffs for laundry marks']])
 s.loop68=inspect==='lining'
 yield say('Coat 47',s.loop68?'Fine copper stitches run from the breast pocket to a little oval at the throat. The seam is open on the inside. Two plugs. One says COACH, one says PUPIL.':'The sleeves have been taken up twice. On the inside of the left cuff, in blue pencil, somebody has drawn a road with eleven bends.')
 const slip=yield say('Pearl · Ticket 47','RELIEF. One wash. Two voices. Under the ticket is a thin black copy. The name rubs off when you try to separate them.',[
  ['original','Keep the original ticket with the coat'],['copy','Leave it on the rail. Take the carbon and the coat']])
 s.left68=true;s.slip68=slip==='original'
 note((s.loop68?'I found two training plugs in the collar.':'Someone drew eleven bends inside the cuff.')+(s.slip68?' I have the signed ticket.':' I left the original at Pearl.'))
 yield at('carProp','Fleet car','The service socket under the passenger window takes the plug from the coat. The fleet lets you play it in any vehicle. The car asks you to fasten a belt on the empty side.')
 yield say('Perry · On board','You’ll have to give it a bit of gas here. There you are. Keep your eyes up. Look at me. You’re doing fine, love.')
 const search=yield say(who,'A second voice gets as far as “I” before the meter clicks. INSTRUCTION COMPLETE. The fare has gone up by eleven minutes.',[
  ['seat','Look under the passenger ledge for the other channel'],['meter','Open the meter and read the last eleven minutes']])
 s.two68=search==='seat'
 yield say(s.two68?'Pupil channel':'Fare history',s.two68?'June, softly. “I want you to let go of the wheel.” Then an engine idling. “Perry. Both hands.” The rest is a full eleven minutes of breathing.':'A passenger has bought the same lesson every night for seven months. Each ride begins and ends at the same address. The passenger is listed as J. Blake.')
 note(s.two68?'I recovered the pupil channel.':'June pays for a lesson each night without going anywhere.')
 yield say('June · Laundry line','I paid for that recording. He thinks I’m still taking the long way round because I can’t stand the bridge.')
 const first=yield say(who,'Perry is waiting for his breakfast. Inez is counting out the night’s takings. Pearl will collect the coins on the hour.',[
  ['perry','Find Perry before his shift starts'],['inez','Go to Inez before the cash is collected']])
 s.first68=first
 function* diner(){
  yield at('diner','Perry Blake',old.file==='witness'?(s.pay67?'I spent the morning folding that copy you gave me into a boat. June put it straight in the sink.':'I’d like you to tell me before you put my name on anything else. I had to borrow bus fare off June.'):'That’s her coat. I took it in myself. Eleven stitches a side. Had to keep getting up to let people on the ferry.')
  yield say('Perry','When we got married she wanted to drive my route on her own. First hill, I reached over. She pulled up and told me to get out. I walked home in my socks.')
  const answer=yield say(who,'Perry lays a key on the table. The teeth are worn flat. “Does the car get to the bit where I get out?”',[
   ['give','Give him the key back and tell him where the lesson stops'],['hold','Keep his question for June. Leave the key on the table']])
  s.told68=answer==='give'
  s.ok68=s.told68&&(first==='perry'||old.last==='sit'||s.pay67===true)
  yield say('Perry',s.ok68?'She made the last eleven turns herself. They cut that off? Here. Tell her she can use my half to get hers back.':s.told68?'I’ve got to run. If she wants my answer, she knows where I sleep.':'You’re the first person I’ve met who could keep a secret sitting this close to a cup of coffee.')
  note(s.ok68?'Perry agreed to release his half of the lesson.':'I have no release from Perry.')
 }
 function* counter(){
  s.roll68=first==='inez'||s.slip68
  yield at('gannet','Inez Ward',s.roll68?'Here’s the roll. They bring me a penny for every time someone hires Perry. I put them back in the till when June comes for the bread.':'The collector took the roll. Your carbon’s gone black. I’ve got a drawer full of pennies if you want to count them.')
  yield say('Inez',old.file==='admit'?'Without that press I can hear the cars better. Twenty of them, all saying “Look at me” at the same time.':'I used to think she came for the pennies. Now she brings exact change and waits for me to say good morning.')
  yield say('The cash drawer',s.roll68?'Every lesson is billed as a rescue. The city buys the first minute. After that it’s the pupil’s money. There are thirty-one names on the roll.':'Thirty-one stacks of pennies, each wrapped in a different bit of newspaper. A date in blue pencil on the end of every roll.')
  note(s.roll68?'The rescue account subsidises thirty-one lessons. I have the roll.':'The collector got to the till first.')
 }
 if(first==='perry'){yield* diner();yield* counter()}else{yield* counter();yield* diner()}
 yield at('june','June Blake','You left the coat plugged in long enough to hear him say “love”. Everyone does. I can always tell by the way they look at him after.')
 yield say('June','A woman rang me last night to ask if I’d mind if she kept him another week. She’s teaching herself how to go past the place her son died. I said of course.')
 yield say('June','Then she asked if I was the widow. My husband was asleep next to me. I let her finish telling me about hers.')
 const response=yield say(who,'June puts an earpiece in the sugar bowl between you. She wants to show you what she’s been buying.',[
  ['play','Play the whole lesson with her'],['listen','Let June decide which part to play']])
 s.play68=response==='play'
 yield say('June',s.play68?(s.two68?'That silence at the end. Hear him getting further away? He stood in the road and waited until he couldn’t see me.':'They call it a whole lesson. Listen. There ought to be a door shutting there.'):'I used to play the first half on the way to work. Now I just sit in the car till it gives up and lets me be quiet.')
 yield say('June','The first time I got round those bends he took me out dancing. I’d put my half in every car for a proper fee. Both names. Or pull it down. I don’t want the city getting our good days for a penny.')
 const options=[['private','Return the coat and withdraw the lesson from hire'],['relief','Leave a free minute for the night passengers. Keep paying for the rest']]
 if(s.ok68&&s.loop68&&s.two68&&s.play68)options.push(['joint','Pay for two voices and release the complete drive with their permission'])
 if(!s.play68&&s.roll68&&s.ok68)options.push(['strike','Have both drivers disconnect the rescue account together'])
 if(s.roll68&&!s.two68&&s.slip68)options.push(['refund','Refund the thirty-one fares. Give the office the names on the roll'])
 yield at('hemProp','Pearl Laundry','A motor stirs and all the empty hangers turn to face the door. On the back of the ticket June has written “I got there.”')
 const file=yield say('Wash 47','The plug is still damp. While it dries you can change what comes back when someone hires the coat.',options)
 s.filing68=file;s.left68=false;s.slip68=file!=='private'
 const cost={
  private:'The hired voice goes quiet. Thirty-one people receive a cancellation slip. June takes the earpiece out of the sugar bowl and keeps it.',
  joint:'Perry gets out on the first hill in every car on the line. June has to share the eleven minutes she once had to herself.',
  relief:'The first minute stays free. The meter turns over while Perry is still saying “You’re doing fine”. June puts another penny on the counter.',
  strike:'The next car asks a passenger to wait for a living driver. The delay starts at four minutes and rises to nineteen. Perry signs up for the first watch.',
  refund:'Thirty-one fares go back into thirty-one pockets. The rescue office sends the full passenger list to the ferry company for review.'
 }[file]
 yield say('Pearl · Returns',cost);note(cost)
 if(file==='joint'||file==='strike'){
  yield at('carProp','Fleet car',file==='joint'?'A door shuts. June drives without speaking. Just before the last bend she starts to whistle. From the far side of the door, Perry gets the next note wrong.':'The line opens. “My name’s Perry,” says a very tired man. “Give me a minute while I put my boots on.”')
 }
 yield at('pearlProp','June · Laundry line',s.ok68?'Perry’s downstairs. You could have told me he kept the key. No, I’m glad you didn’t.':'He asked me a question on the way down. First time in years he’s waited that long for an answer.')
 const last=yield say(who,'She asks which way to go back. From the laundry you can see the bridge and one light in a kitchen on the other side.',[
  ['long','Take the long way with June'],['walk','Walk home. Leave her the road']])
 s.last68=last
 yield say('Pearl',last==='long'?'At the eleventh bend she pulls over. There’s a pair of shoes on the railing, newly polished. She checks for traffic before she starts to cry.':'Halfway across the bridge a car passes you at walking speed. A window winds down. For once, nobody says a word.')
 note(last==='long'?'I went with June.':'I gave June the road.')
 return {file,last,release:s.ok68,roll:s.roll68}
}

export function read68(data,bell,air,meal,coat){
 const old=read67(data,bell,air,meal)
 if(!old||!Array.isArray(coat)||coat.length>48)return null
 if(!old.done)return coat.length?null:old
 const s={...old,done:false,result:null,chapter:'Borrowed Sleeves',supper68:old.result,place:'pearlProp',notes:[...old.notes]}
 const it=sleeves68(s)
 let step=it.next()
 for(const id of coat){
  if(step.done||typeof id!=='string'||!step.value.choices.some(a=>a[0]===id))return null
  step=it.next(id)
 }
 return {...s,done:step.done,row:step.done?null:step.value,result:step.done?step.value:null}
}
export function available68(st,v){return st.supper68?st.row?.choices||[]:available67(st,v)}
export function meet68(st,s){
 if(!st?.supper68)return meet67(st,s)
 if(st.done||s.pilot||s.transit.riding||!s.walk||s.flight.docked!=='home')return false
 const [,x,z,l=0]=destination68(st.place,s)
 return s.transit.level===l&&Math.hypot(s.walk.x-x,s.walk.z-z)<(st.place==='carProp'?4.14:st.place==='diner'?2.32:1.04)
}
export function choose68(data,bell,air,meal,coat,id,s){
 const st=read68(data,bell,air,meal,coat)
 if(!st||!meet68(st,s))return false
 if(!st.supper68)return choose67(data,bell,air,meal,id,s)
 if(!available68(st).some(a=>a[0]===id))return false
 coat.push(id);return true
}
export function directStart68(){
 const {data,bell,air}=directStart67(),meal=[]
 for(let i=0;i<54;i++){
  const st=read67(data,bell,air,meal)
  if(st.done)return {data,bell,air,meal}
  const ids=st.row.choices.map(a=>a[0])
  meal.push(ids.find(x=>['ask','lift','bag','driver','sign','delivery','call','witness','give','sit'].includes(x))||ids[0])
 }
 throw Error('Missing previous filing')
}
