import {directStart69,read69,meet69,choose69,available69,destination69,addresses69} from './green69.mjs'
import {takes70} from './takes70.mjs'

export const stops70={
 grace70:['East Steps · Grace Palmer',98.2,15.3],
 anna70:['East Steps · Anna Palmer',100.15,15.3],
 soleProp:['East Steps · Repair bench',96.28,15.32],
 bootProp:['East Steps · Cubby 12',94.05,17]
}
export const addresses70={...addresses69,...stops70}
export const destination70=(key,s)=>stops70[key]||destination69(key,s)
export function* tenant70(s){
 const last=s.green70,me=s.ride?.repair?'Jo':'Eli'
 const more=[['go','Continue']]
 const at=(site,actor,text,choices=more,voice='')=>{
  s.place=site
  if(voice&&!s.heard70.includes(voice))s.heard70.push(voice)
  return {site,actor,text,choices,voice}
 }
 const say=(actor,text,choices)=>at(s.place,actor,text,choices)
 const line=id=>sayLine(takes70[id],id)
 const sayLine=(clip,id)=>at(s.place,clip.actor+' Palmer',clip.text,more,id)
 const note=text=>s.notes.push(text)
 const reports={
  escort:'Grace has put a chair outside for the next person who misses the green. Someone has chained it to a drainpipe.',
  stop:'The freight lane is closed. A dozen dockers are queued for a launch that can take six. Through the glass Grace counts them twice.',
  pair:'The second light comes on. On the pavement somebody has written THANK YOU in soap. The rain has taken the middle out.',
  together:'A yellow glove hangs on each side of the crossing. Mother and daughter have agreed to return them one at a time.',
  send:'The island is coming home on a barge. Anna’s pay is still frozen. There’s a blue eviction notice tucked into her pay envelope.'
 }
 yield at('grace70','East Steps · Shoe Repair',reports[last.file])
 yield say('Grace Palmer',last.last==='part'?'Your candle got to the pier. Anna brought it here in a glove. I don’t know what to do with my hands when she gives me something.':'Inez called. She said the candles burnt down to one little button of wax. She’s keeping it for me.')
 yield line('Grace1')
 yield line('Grace2')
 yield say('Grace Palmer','Daniel Cole. Night porter at the ferry hall. Twelve left shoes in a flour sack. He says put his name on the ticket, whatever happens at six.')
 const first=yield say(me,'Grace slides a numbered ticket across the counter. Anna keeps her eyes on the window.',[
  ['benchFirst','Ask Grace which shoe Daniel wore'],['windowFirst','Follow Anna’s eyes to the yellow boot']])
 s.window70=first==='windowFirst'
 function* shoe(){
  yield at('soleProp','Repair bench','The black lace-up is still warm. A row of new stitches crosses the heel. They stop short of a small brass loop.')
  const key=yield say(me,'The loop comes away with a length of waxed thread.',[
   ['draw','Draw it out without cutting the thread'],['cut','Cut the stitches and check under the lining']])
  s.key70=true;s.seam70=key==='draw'
  yield say('Under the heel',s.seam70?'A flat brass key slips out on a cord. Its teeth are polished on both sides. The cord lets you use it without taking it away.':'A brass key drops into the tray. The lining hides twelve little pencil marks and a list of surnames. The last one is Palmer.')
  note(s.seam70?'The key is still attached to the shoe.':'The cut lining carries twelve names. Anna is last.')
 }
 function* window(){
  yield at('bootProp','Cubby 12','A yellow rain boot points into the shop. On the sole, in a small child’s handwriting, a ferry has been drawn with twelve round windows.')
  const mark=yield say(me,'There is a tiny pencil cross at one window. The boot is on a swivel.',[
   ['turn','Turn the toe towards the street'],['leave','Keep the toe facing the counter']])
  s.turn70=mark==='turn'
  yield say('Behind the glass',s.turn70?'A man across the street sees the boot turn. He folds up his newspaper. The woman beside him taps the shoulder of the next person.':'In the reflection Anna takes her coat off, then puts it on again. A small handprint on the glass fits inside her palm.')
  note(s.turn70?'The boot sent a message across the road.':'I left the window signal alone.')
 }
 if(s.window70){yield* window();yield* shoe()}else{yield* shoe();yield* window()}
 yield at('anna70','Anna Palmer',last.passenger?'I tried to tell you in the car. You kept checking that mirror and I kept thinking you could see the lie on my face.':'I heard the whole crossing through the locker. I stayed on the line after you’d gone. It was good to hear her breathing.')
 yield line('Anna1')
 yield line('Anna2')
 const safe=yield say(me,'She starts making up a story about a friend with a spare room. Grace switches off the sewing machine.',[
  ['askGrace','Ask Grace to give you a minute alone'],['include','Ask Anna if she wants Grace to stay'],['receipt','Put the key on the counter and ask for a receipt']])
 s.privacy70=safe
 s.trust70=safe==='include'||safe==='askGrace'&&(last.copy||last.passenger||s.window70)
 yield say('Anna Palmer',s.trust70?'You can stay, Mum. You might as well hear the good bit.':safe==='receipt'?'A receipt means a name. Fine. You can have mine.':'If I say it to you now, I’ll only have to say it to her again. Keep the door open.')
 yield line('Anna3')
 yield line('Anna4')
 yield say('Anna Palmer','The ferry hall has a room for people waiting to identify a body. Twelve chairs. Once the last boat goes, Daniel lets us sleep there. We leave one shoe each so he knows how many to wake if the tide comes in.')
 yield say('Anna Palmer',s.turn70?'Toe out means there’s a family coming. The people outside are finding somewhere else to sleep. You’ve just cleared the room.':'Toe in means there’s room. There’s a family coming on the first boat. Daniel took our shoes to make us come here before they arrive.')
 note('The shoes are a head count. The waiting room has two uses.')
 yield at('grace70','Grace Palmer','I was the woman who had to go in there for Kit. A man got up off the floor to give me his chair. I never got to thank him.')
 yield line('Grace3')
 yield line('Grace4')
 yield say('Grace Palmer','She was the porter’s little girl. The first night her dad let someone stay, she drew a boat. She drives the launch now. Still looks for that boot every time she brings it in.')
 const tell=yield say(me,'The inspector wants proof the room was in use overnight. With no proof, the port can let it to a currency exchange. With a name, the named person faces a trespass hearing.',[
  ['warn','Tell Daniel what the inspector will do with a name'],['ring','Put the inspector on speaker now'],['hold','Ask Grace for the repair book first']])
 s.warn70=tell==='warn'
 const ledger=tell==='hold'
 yield say(ledger?'Repair book':s.warn70?'Daniel Cole · Shop phone':'Port inspector · Speaker',ledger?'Eleven years of pairs entered at half price. Each night’s total is initialled by the port’s own accounts clerk. No names.':s.warn70?'I said you could put my name down. I’m still saying it. I’d like to be the one to tell my wife about the pension.':'I’m standing in the hall. A woman’s just asked if she can sit down. I told her I’d find out. Do you know how stupid that sounded?')
 if(ledger)note('The port countersigned eleven years of repairs.')
 const routes=[
  ['porter','Take Daniel at his word. File him as night custodian'],
  ['empty','Certify the room empty. Keep the names out of the hearing']
 ]
 if(ledger&&s.seam70)routes.push(['audit','Submit the signed repair book with the intact shoe'])
 if(s.trust70&&s.privacy70!=='receipt')routes.push(['tenant','Let Anna testify as the tenant. Stand beside her'])
 if(s.turn70&&s.warn70||!s.turn70&&last.file==='stop'&&s.warn70)routes.push(['chairs','Bring the twelve chairs into the shop. Register it as a second waiting room'])
 if(!s.seam70&&tell==='ring')routes.push(['list','Hand over the lining as evidence of twelve occupants'])
 const decision=yield say(me,'Six o’clock. A lock clicks on the shop phone. The inspector has put the family on hold.',routes)
 s.file70=decision
 const consequences={
  porter:'Daniel gives his full name twice. The exchange loses its lease. His pension goes to review. Anna takes the early shift at his desk.',
  empty:'The inspector closes her book. The exchange takes possession on Monday. Twelve people get one more night and leave no names behind.',
  audit:'The accounts clerk recognises her initials. The port has to explain why it paid to keep an empty room in shoes. The inspector seals the book for thirty days.',
  tenant:'Anna signs. The inspector gives her a hearing date and asks for a home address. Grace reads out the shop address before Anna can answer.',
  chairs:'The first chair goes by the sewing machine. The last blocks the till. Grace writes a rent figure on the glass and circles the zero.',
  list:'The port counts twelve tenants. The exchange withdraws. At seven, twelve identical envelopes are pushed through twelve different doors.'
 }
 note(consequences[decision])
 yield say('East Steps',consequences[decision])
 yield at('anna70','Anna Palmer',s.trust70?'When I said I waited to see who came in, I meant her. I used to think she’d come back one morning and ask for a chair.':'I’m going to have to tell her myself. If she asks, will you say I told you I was all right?')
 const lastWord=yield say(me,'Grace puts a right shoe on the counter. It matches the black one exactly.',[
  ['lace','Lace the shoes together'],['separate','Leave them side by side']])
 s.lace70=lastWord==='lace'
 yield say('Anna Palmer',s.lace70?'It takes her a while to undo your knot. She gives Grace the right shoe and keeps the left. “You get to count me. You don’t get to keep me.”':'She checks the right shoe for a key. There’s a folded square of paper instead. Her mother has written the hours she’ll be in.')
 note(s.lace70?'Anna took the left shoe. Grace kept its mate.':'Anna took a copy of the shop hours.')
 return {file:decision,last:lastWord,trust:s.trust70,turn:s.turn70,seam:s.seam70}
}
export function read70(data,bell,air,meal,coat,run,room){
 const old=read69(data,bell,air,meal,coat,run)
 if(!old||!Array.isArray(room)||room.length>52)return null
 if(!old.done)return room.length?null:old
 const s={...old,done:false,result:null,chapter:'The Quiet Tenant',green70:old.result,notes:[...old.notes],heard70:[]}
 const it=tenant70(s)
 let step=it.next()
 for(const id of room){
  if(step.done||typeof id!=='string'||!step.value.choices.some(a=>a[0]===id))return null
  step=it.next(id)
 }
 return {...s,done:step.done,row:step.done?null:step.value,result:step.done?step.value:null}
}
export function available70(st,v){return st.green70?st.row?.choices||[]:available69(st,v)}
export function meet70(st,s){
 if(!st?.green70)return meet69(st,s)
 if(st.done||!s.walk||s.pilot||s.transit.riding||s.transit.level||s.flight.docked!=='home')return false
 const [,x,z]=stops70[st.place]
 return Math.hypot(s.walk.x-x,s.walk.z-z)<1.05
}
export function choose70(data,bell,air,meal,coat,run,room,id,s){
 const st=read70(data,bell,air,meal,coat,run,room)
 if(!st||!meet70(st,s))return false
 if(!st.green70)return choose69(data,bell,air,meal,coat,run,id,s)
 if(!available70(st).some(a=>a[0]===id))return false
 room.push(id);return true
}
export function directStart70(){
 const base=directStart69(),{data,bell,air,meal,coat}=base,run=[]
 for(let i=0;i<50;i++){
  const st=read69(data,bell,air,meal,coat,run)
  if(st.done)return {...base,run}
  const options=st.row.choices.map(([id])=>id)
  run.push(options.find(id=>['pay','wait','touch','scan','ride','pair','part'].includes(id))||options[0])
 }
 throw Error('Missing shoe ticket')
}
