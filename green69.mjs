import {read68,choose68,available68,meet68,destination68,addresses68,directStart68} from './coat68.mjs'

export const bays69=[
 ['Gannet Bakery',28.3,5.85],['07  /  East Steps',97,5.85],['West Pier',-53,-5.2]
]
export const addresses69={...addresses68,
 pickup69:['Night hire · Take the wheel',28.3,5.85],
 east69:bays69[1],west69:bays69[2],back69:bays69[0],
 lampProp:['East Steps · Call button',97,10.26],
 lockerProp:['West Pier · Attendant locker',-53,-10.28]
}
export const driving69={pickup69:-1,east69:1,west69:2,back69:0}
export const curb69={lampProp:1,lockerProp:2}
export function destination69(site,s){
 if(site==='pickup69')return [addresses69[site][0],s.car.x,s.car.z]
 return site==='carProp'?destination68(site,s):addresses69[site]
}
export function bay69(c){
 if(!c||!(Math.abs(c.v)<=.38))return -1
 return bays69.findIndex(([,x,z])=>Math.abs(x-c.x)<3.25&&Math.abs(z-c.z)<1.41)
}
const more=[['go','Continue']]
export function* ride69(s){
 const at=(site,actor,text,choices=more)=>{s.place=site;return {site,actor,text,choices}}
 const say=(actor,text,choices)=>at(s.place,actor,text,choices)
 const note=v=>s.notes.push(v),old=s.coat69,who=s.ride?.repair?'Jo':'Eli'
 const hook={
  private:'I used to pay for the man who says “Look at me”. They took him off tonight. Can you do what he did? Stay on the line for one light.',
  joint:'I heard the door shut. Then a woman driving. I didn’t know the lesson went on after he got out. I think I can do the next bit if you come with me.',
  strike:'A fellow on the live line said he’d find me a car. He was tying his boots. Could you tell him I heard what he said after he thought he’d hung up?',
  refund:'The ferry company sent back seven months of fares in a box. They also sent my daughter a list of the places I went. She’s at one of them now.',
  relief:'My free minute ran out with eight seconds to go. I can hear my own breathing now. Would you mind keeping the line open?'
 }
 yield at('pickup69','Grace Palmer · Night hire',hook[old.file])
 yield say('Grace','East Steps. Don’t come looking for me. Pull into number seven and let the light go green once before you leave.')
 yield say('June · Private line',old.last==='long'?'Remember the shoes on the railing? Grace puts polish on them every Thursday. My nephew was the same size. You might have to ask her twice.':'If you see a woman with yellow gloves, that’s Grace. She thinks I’m still at work. I can come down if she wants.')
 const start=yield say(who,'The meter asks for a passenger. The other seat is empty.',[
  ['pay','Run the fare on my own card'],['guest','Ask Grace to tap in from the steps']])
 s.fare69=start==='pay'
 note(s.fare69?'I covered the hire. Grace is absent from the passenger list.':'Grace signed in remotely. Her family can see the trip.')
 yield at('east69','East Steps · Bay 07','A woman in yellow gloves raises one hand. She’s on the far side of the road. The timer starts at eight. She gets as far as the white line. A van turns. She goes back.')
 const light=yield say(who,'A green figure blinks above the road. The door beside you unlocks.',[
  ['wait','Wait for the next green. Say nothing'],['wave','Wave her across from the driver’s seat'],['call','Ask her what she needs']])
 s.wait69=light==='wait'
 yield say('Grace',s.wait69?'Thank you. Everyone waves. You end up apologising all the way across. Did you see the little light under my hand?':light==='wave'?'That’s what I did to my boy. Would you mind putting your hand down?':'I need the other eight seconds. They’re in a cupboard on the pier.')
 yield say('Grace','Get out and look at the button on your side. I can’t see what they’ve done to it from here.')
 yield at('lampProp','East Steps · In the rain','There’s a child’s bicycle reflector on the post. Under the yellow cap, something knocks twice. The cap has worn through to the brass.')
 const read=yield say(who,'Two marks sit under the lip. A shoe and a pair of hands.',[
  ['touch','Rest two fingers on the brass until it stops knocking'],['lens','Read the maintenance sticker in the reflector']])
 s.knock69=read==='touch'
 yield say('The crossing',s.knock69?'Eight slow knocks, eight fast ones. The lamp cuts out exactly halfway through. The tactile motor keeps going.':'WEST PIER. PAIR 07. Two lamp heads. One was listed as freight three days after the accident.')
 note(s.knock69?'The button still gives sixteen beats. The light lasts eight.':'The other lamp went to West Pier as freight.')
 yield say('Grace','My daughter works on the pier. Anna. If she offers to show you a picture, look at it. Please. I haven’t got another copy.')
 yield at('west69','Anna Palmer · Pier intercom',s.fare69?'I can see a car with no passenger. Is Mum at the steps again?':'I got the alert. I used to get thirty or forty of them a night. It’s easier if I keep my phone in the cutlery drawer.')
 yield say('Anna','There used to be an island in the middle. Eight seconds to the island. Eight to get off it. When they built the freight lane they took the island out on a truck.')
 yield say('Anna','I signed the job off. I’d asked for a new lamp. My brother helped me knock the old one loose. He was alive for another three years. People always get that part wrong.')
 yield at('lockerProp','West Pier · Locker 07','An envelope is wedged between the louvres. A strip of photographs. Two kids on a concrete island with their backs to each other, pretending to direct traffic.')
 const photo=yield say('Anna · Intercom','The one at the end’s mine. Mum thinks it’s the only one. Can you leave that one in the door?',[
  ['split','Tear off the last frame for Anna'],['strip','Take the whole strip back to Grace'],['scan','Ask Anna if she’ll let you make a copy']])
 s.copy69=photo==='scan'&&(s.wait69||s.fare69)
 s.frame69=photo==='split'||s.copy69
 s.photo69=photo
 yield say('Anna',s.copy69?'Hold it against the light. Get the writing on the back as well.':photo==='scan'?'No. I gave her the negative once. She put it under the windscreen of the van. Take the first three.':photo==='strip'?'That was the only one with me in it as well.':'He hated that shirt. I was the one who picked it out.')
 if(photo==='scan'&&!s.copy69)s.frame69=true
 note(s.copy69?'Anna made a copy of both sides.':s.frame69?'I left the last frame on the pier.':'I took the original strip from Anna.')
 yield say('Locker 07','Inside is a portable crossing lantern. A narrow belt winds round the handle. The brass wheel is marked HALF WAY. There’s a socket for a second lamp on the back.')
 const ask=yield say(who,'Anna has a shift to finish. If she leaves now someone else will have to unload the last boat.',[
  ['ride','Offer her a lift back to East Steps'],['borrow','Borrow the lamp and leave her on the shift']])
 s.rider69=ask==='ride'&&s.frame69
 yield say('Anna',s.rider69?'Give me a minute to take my boots off. Mum thinks I’m still on the desk.':ask==='ride'?'You’ve already taken what you came for. I’ll listen on the intercom.':'Put the belt round your wrist. It’s heavier than you think.')
 note(s.rider69?'Anna left the pier before the boat came in.':'Anna stayed with the boat.')
 yield at('east69',s.rider69?'Anna · Passenger seat':'Grace · Crossing line',s.rider69?'There she is. Look, she’s got the yellow gloves on. He used to say he could see her hands from the top of the bridge.':'I can see the lamp on the seat. I can’t see who’s driving. Would you put the photographs against the glass?')
 yield say('Grace','The last time he crossed I was standing where you are. The light went out. I waved him on. All this time I’ve wanted somebody to tell me which of us moved first.')
 yield at('lampProp','East Steps · Second cycle','An outline in the road marks where the island used to be. The lantern fits the socket on the post. The belt just reaches the retaining ring.')
 const options=[
  ['escort','Walk across beside Grace. Keep the lantern on your wrist'],
  ['stop','Close the freight lane with the lantern. Call the night inspector']
 ]
 if(s.knock69&&s.frame69)options.push(['pair','Match the second lamp to the last eight knocks'])
 if(s.rider69&&(s.wait69||s.copy69))options.push(['together','Give the lantern to Anna. Let them choose when to cross'])
 if(!s.fare69&&s.copy69)options.push(['send','Send the two-sided photograph with Grace’s signed fare to the ferry crew'])
 const file=yield say(who,'A horn sounds on the bend. Grace takes off one glove. There’s time for one thing before the next green.',options)
 s.outcome69=file
 const cost={
  escort:'She holds your cuff, never your hand. On the other side she puts the glove back on. The light behind you goes dark at eight.',
  stop:'The last freight boat misses its tide. A woman in a reflective coat chalks an island on the wet road and stands inside it until daybreak.',
  pair:'At eight the first light dies. The second comes on. Grace makes it across in thirteen. A man with a shopping trolley makes it in fifteen.',
  together:'Anna steps off first. Her mother grabs the belt. For a moment they stand facing each other, each trying to get the other one safely home.',
  send:'The ferrymen recognise the number on the concrete. By morning the island is coming back on a barge. A clerk freezes Anna’s wages pending an inquiry.'
 }[file]
 yield say('East Steps',cost);note(cost)
 yield at('back69','Grace · Bay receipt',s.copy69?'On the back it says “Anna, nine. Kit, seven. Mum took this one.” I’d forgotten I was there too.':s.frame69?'I knew she had the last one. I had to know she’d kept it.':'On the last one she’s looking right at me. I wish I’d let her keep it.')
 yield say('Grace','There’s a lamp on at Gannet. Would you leave the fare there? I’d like to go the rest of the way on foot.')
 yield at('bench','Inez Ward','Grace used to order a birthday cake with two names on it. The dates were a month apart. I asked which day she wanted it. She said the one in the middle.')
 const end=yield say(who,'A paper bag waits on the chair. Two candles have melted together inside it.',[
  ['keep','Leave the candles together'],['part','Roll the candles apart in your palms']])
 s.last69=end
 yield say('Inez',end==='keep'?'She lights one wick. After a while the second catches on its own. She finds a saucer to put them on.':'“One for the pier, then.” She puts a match in each bag and folds the tops down against the rain.')
 note(end==='keep'?'I left both candles at Gannet.':'Inez sent one candle to the pier.')
 return {file,last:end,passenger:s.rider69,copy:s.copy69}
}

export function read69(data,bell,air,meal,coat,run){
 const old=read68(data,bell,air,meal,coat)
 if(!old||!Array.isArray(run)||run.length>52)return null
 if(!old.done)return run.length?null:old
 const s={...old,done:false,result:null,chapter:'One More Green',coat69:old.result,place:'pickup69',notes:[...old.notes]}
 const it=ride69(s)
 let step=it.next()
 for(const id of run){
  if(step.done||typeof id!=='string'||!step.value.choices.some(a=>a[0]===id))return null
  step=it.next(id)
 }
 return {...s,done:step.done,row:step.done?null:step.value,result:step.done?step.value:null}
}
export function available69(st,v){return st.coat69?st.row?.choices||[]:available68(st,v)}
export function meet69(st,s){
 if(!st?.coat69)return meet68(st,s)
 if(st.done||s.pilot||s.transit.riding||s.transit.level||s.flight.docked!=='home')return false
 const loc=st.place,bay=bay69(s.car)
 if(loc in driving69)return !s.walk&&Math.abs(s.car.v)<=.38&&(loc==='pickup69'||bay===driving69[loc])
 const [,x,z]=addresses69[loc]
 return !!s.walk&&(!(loc in curb69)||bay===curb69[loc])&&Math.hypot(s.walk.x-x,s.walk.z-z)<1.12
}
export function choose69(data,bell,air,meal,coat,run,id,s){
 const st=read69(data,bell,air,meal,coat,run)
 if(!st||!meet69(st,s))return false
 if(!st.coat69)return choose68(data,bell,air,meal,coat,id,s)
 if(!available69(st).some(a=>a[0]===id))return false
 run.push(id);return true
}
export function directStart69(){
 const {data,bell,air,meal}=directStart68(),coat=[]
 for(let i=0;i<47;i++){
  const s=read68(data,bell,air,meal,coat)
  if(s.done)return {data,bell,air,meal,coat}
  const ids=s.row.choices.map(a=>a[0])
  coat.push(ids.find(id=>['lining','original','seat','perry','give','play','joint','long'].includes(id))||ids[0])
 }
 throw Error('Missing drive assignment')
}
