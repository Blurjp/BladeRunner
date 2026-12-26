// The Other Side of the Glass. Stationary scenes on a live moving route.
// Recover the scene from validated visits. A player's walking position and
// elapsed travel time are separate from irrevocable dialogue choices.
import {transfer63,waiting63} from './transfer63.mjs'
import {schedule63,pose63,local63} from './viaduct63.mjs'
const {drive,signal,points,open}=schedule63
export const cases63=[
 {route:'steps',visitor:'vivian',mark:'stamp',answer:'hinge',room:true,repair:false,paid:false,beth:true},
 {route:'train',visitor:'graham',mark:'pocket',answer:'outside',room:false,repair:false,paid:true,beth:false},
 {route:'train',visitor:'vivian',mark:'pocket',answer:'inside',room:false,repair:true,paid:false,beth:false},
 {route:'steps',visitor:'graham',mark:'stamp',answer:'outside',room:false,repair:true,paid:false,beth:true}
]
export function history63(fare,windows){
 if(!fare||!windows)return null
 const {route,mark,repair,room}=fare
 const {visitor,answer,decision,way}=windows
 if(!['steps','train'].includes(route)||!['stamp','pocket'].includes(mark)||
   !['vivian','graham'].includes(visitor)||!['hinge','outside','inside'].includes(answer)||
   typeof room!=='boolean'||typeof repair!=='boolean')return null
 return {route,mark,repair,room,visitor,answer,paid:decision==='speak',beth:way==='beth'}
}
export const aisle63=i=>-25+i*.05
export const stations63={rear:14,front:188,partition:159,window:73,gate:111,centre:100,graham:167,lena:141}
export const pin63={x:-21.35,z:10.39}
export const board63={x:-28.85,z:-32}
export function alignment63(p,i){
 const b=local63(p,board63.x,15.5,board63.z)
 const x=aisle63(i)
 return (pin63.x-x)/(pin63.z-9)-(b.x-x)/(b.z-9)
}
export function best63(p){
 let best=0
 for(let i=1;i<=200;i++)if(Math.abs(alignment63(p,i))<Math.abs(alignment63(p,best)))best=i
 return best
}
export function aim63(s,choice){
 if(!choice?.[2])return null
 if(choice[2]==='sight')return best63(pose63(s.origin.route,s.row.until))
 return stations63[choice[2]]
}
export function reach63(s,choice,i){
 if(!Number.isInteger(i)||i<0||i>200||!choice)return false
 if(choice[2]==='sight')return Math.abs(alignment63(pose63(s.origin.route,s.row.until),i))<.043
 const target=aim63(s,choice)
 return target===null||Math.abs(target-i)<=10
}
export const newGlass63=()=>({v:63,log:[]})
function* crossing(s){
 if(s.origin.past)yield* transfer63(s)
 const {route,visitor,answer,paid,mark,repair,room,beth}=s.origin
 const hatch=route==='steps',viv=visitor==='vivian'
 const jo='Jo Hart',ada='Ada',lena='Lena Moss',me=repair?'Jo':'Eli',guest=viv?'Vivian':'Graham'
 const note=x=>s.book.push(x)
 let until=0
 const say=(actor,text,choices=[['next','Continue']],view='street')=>({actor,text,choices,until,view})
 const action=(text,label,place,view)=>say('',text,[['do',label,place]],view)
 yield say('',repair?
  'An hour later, Eli is at the Crown helping with the door. On the Four, Jo slips her phone into the clip beside the wheel. The call stays open.':
  'The ticket machine prints a little black square. Jo draws a roof on it and slides it under the wiper.',
  [['start',repair?'Take Jo’s seat':'Stand by the partition','front']],'driver')
 yield say(jo,hatch?'Hatch Steps first. If they want the four minutes back they can put them on my sheet.':
  'Straight to Northlight. The last local waits for a green light. It won’t wait for me.',[['rise','Close the doors and take the lift',repair?'front':null]],'driver')
 until=drive
 yield say('', 'At the top, the bridge light holds red. Jo sets the brake. Bridge Street hangs upside down in the canal.')
 if(beth)yield say('Iris · radio','Tell Beth the seat’s hers again. And the cushion. We got it back with the boathook.')
 if(repair)yield say('Eli · phone','The door’s off. Ada wants me to see something. You high enough to see Bridge Street?')
 yield say(ada,answer==='hinge'?
  'I’ve got the paint off in one strip. There’s a name on it. Starts with a six.':
  answer==='inside'?'Turn the rubbing over. There’s something behind the little mark. A six, I thought.':
  'I put tracing paper over the pairs of cuts. I get a six when I fold it down the middle.')
 yield say('Eli'+(repair?' · phone':''),'You used to write the G in Graham like that.')
 yield say(ada,'I used to wet the bed, too. Can you see a stop with a G on it?')
 const who=yield say(jo,'There’s a brass line down one of the side windows. Line it up with the break in the houses.',[
   ['alone',repair?'Set the parking brake and look':'Look for it yourself'],
   ['ask',viv?'Ask Vivian what she can see':'Ask Graham to read the lettering',viv?'rear':'front']
 ])
 if(who==='ask')yield say(guest,viv?'We did a whole kitchen there. Get down low. The old letters are under the new ones.':
  'The new board’s on the roof. The old one was at my eye level. Give it a foot for the hat.')
 else yield say('',mark==='stamp'?'The old letters read backwards in the ticket punch. Two panes of glass.':
  'The gate number on the transfer puts the old stop on the far side of the bridge.')
 yield action('Slide along the aisle. Bring the brass seam over the white gap between the two houses.','Read the old enamel','sight','sight')
 yield say('','GARDEN GATE. Below it, the enamel has chipped away around a screw. Someone has put the six back in white paint.',undefined,'board')
 const disclose=yield say(ada,'Is it there?',[
  ['letters','Read her the whole sign'],
  ['shape','Describe the chipped paint first']
 ],'board')
 if(disclose==='letters'){
  yield say(me,'Garden Gate. There’s a six under it.')
  yield say(ada,'I get off there every day. Give me a second.')
 }else{
  yield say(me,'There’s a screw through the loop. Somebody painted round it.')
  yield say(ada,'Give me a second. I want to ask her something while she’s awake.')
 }
 yield say('','The handset goes on a table. The sound of a spoon going round a cup comes through the wood.')
 yield say(ada,'She wants to know whether you’re still holding on.')
 if(repair)yield say('Eli · phone','Yes. Tell her yes.')
 else yield say('Eli','I am.')
 if(disclose==='shape')yield say(ada,'I have to get off at that stop, Eli. Every day.')
 const proof=yield say(ada,'You can have the letters. Leave my journey out of your book.',[
  ['copy','Trace the letters on a ticket','window'],
  ['voice','Let Ada keep the only copy','partition']
 ])
 s.paper=proof==='copy'
 note(s.paper?'Three letters from the enamel. The ticket is folded in my pocket.':'Ada has the letters. I kept the ticket blank.')
 if(who==='ask'&&disclose==='letters')yield say(guest,viv?'Go on, I’ll turn round.':'I’ve forgotten it. The name, I mean.')
 yield say(jo,'Clear to the signal. Everybody holding on?',[['go','Cross the lock',repair?'front':null]])
 until=signal
 yield say('', 'A launch is waiting below the bridge. A young man on the open deck has a little square net on a stick.',undefined,'net')
 yield say(lena,'He knows. I told him the fish died on Thursday.',undefined,'net')
 yield say(jo,'You’ve got till the light changes. It’s a very long light.',undefined,'net')
 yield say(lena,'We’ve cleared Mum’s whole flat. He’s twenty and all he wanted was that tank. I couldn’t tell him I’d given the fish away.',undefined,'net')
 yield say(lena,'I need him to leave the tank where it is. Last time he tried to move it, the bottom came out.',undefined,'net')
 const routes=[['call','Offer the launch channel','front'],['write',s.paper?'Offer the back of the tracing':'Offer the blank ticket','rear']]
 const message=yield say(lena,'He can see us. He can’t hear me.',routes,'net')
 s.message=message
 let paper=proof,channel=null
 if(message==='call'){
  channel=yield say('','The cream key opens every speaker. Green calls the wheelhouse. The master would have to go and fetch him.',[
   ['deck','Cream · Let her speak now','front'],['master','Green · Ask him to come inside','front']
  ],'radio')
  if(channel==='deck'){
   yield say(lena,'Leave the tank in the galley, darling. It’s too heavy. It took the pair of us to get it on board.',undefined,'radio')
   yield say('Launch master','Lena, he’s stood right under the speaker. You’ve got the rest of us too.',undefined,'radio')
   note('Lena spoke to her son over the open channel. Every seat heard.')
  }else{
   yield say('Launch master','I can send him up. You’ll have to catch him on the other set. Past that signal I lose the front of your bus.',undefined,'radio')
   yield action('Lena winds the cord around her palm as she walks. The rear set lights up green.','Pick up behind the back seat','rear','radio')
   yield say(lena,'About your gran’s fish. I thought it’d be easier if I said he’d died.',undefined,'radio')
   yield say('Lena’s son · private','Mum. We did that one with the dog.',undefined,'radio')
   yield say(lena,'Leave the tank on board, will you?',undefined,'radio')
   note('Lena told her son about the fish on the rear handset. The master stepped outside.')
  }
 }else{
  if(s.paper){
   paper=yield say(lena,'Those letters show right through. Has he got to see them?',[
    ['tear','Tear off the tracing. Keep the strip.'],['fold','Fold the letters inside. Give her the whole ticket.']
   ],'fold')
   s.paper=paper==='tear'
  }
  if(paper==='tear')yield say('', 'There’s room for one word. Lena writes LEAVE and draws a square with a wavy line across it.',undefined,'card')
  else yield say('', 'Lena writes LEAVE THE TANK. She dots the full stop so hard the pencil goes through.',undefined,'card')
  yield action('Her son leans out. The reflection of the aisle lamp runs right across the paper.','Shade the ticket against the glass','window','card')
  yield say('', 'He raises the net to his face. Through the green mesh his mouth makes the same words twice.',undefined,'net')
  note(s.paper?'Lena took the blank half. I kept the torn edge.':'Lena kept the paper. Only her son saw the message.')
 }
 yield say(jo, hatch?'I need the whole aisle clear when I back out of the Steps.':'Train’s on the platform. Put your bag by the doors.',[['go','Wait for the points',repair?'front':null]])
 until=points
 const help=yield say(guest,viv?'Jo. Do you want a pair of eyes or some quiet?':'I used to have a sheet for this. One mark for each time you looked behind you.',[
  ['eyes',repair?'Ask for eyes at the back':'Stand at the back glass','rear'],
  ['quiet',repair?'Ask for a clear mirror':'Step out of her mirror','partition']
 ])
 if(help==='eyes')yield say(guest,viv?'I see your tail. I’ve got you all the way in.':'I can see both lamps. Bring her straight in.')
 else yield say('',viv?'Vivian tucks both feet under the seat. The right one presses a brake that isn’t there.':'Graham folds his paper into a shade and holds it against the little reading light over his seat.')
 yield say(jo,'Thank you.',[['dock',hatch?'Pull up at Hatch Steps':'Pull up at Northlight',repair?'front':null]])
 until=open
 if(hatch){
  yield say('', 'Thirty steps. On the last one the net catches under the handrail. Lena goes down one step to free it.')
  yield say('Lena’s son',channel==='master'?'I’ve left it. You could’ve told me about the dog.':channel==='deck'?'Half the launch wants to know who got the fish.':paper==='tear'?'I know what a tank looks like, Mum.':'I KNOW. Look. I wrote it on this side for you.')
  yield say(jo,'There goes your train.')
  yield say(lena,'I know. Give us two singles.')
  yield say('Lena’s son','I saw him in the window at the barber’s, you know. The black one with the torn fin.')
  yield say(lena,'And you took the net?')
  yield say('Lena’s son','He used to jump when I changed the water. I thought I’d show them how.')
 }else{
  yield say('', 'The launch peels away below the station. Her son is still by the rail.',undefined,'net')
  yield say(message==='call'?'Lena’s son · radio':'',channel==='master'?'I’ll leave it here. I saw him at the barber’s on Tuesday. I was going to surprise you.':message==='call'?'I’ll leave it. You take the photograph off the fridge.':
   'He holds up his phone. A photograph of the aquarium, already empty. Four little feet of pink felt on the bottom.',undefined,'net')
  yield say(jo,'He’s going back on the launch. You’ve got one minute to change platforms.')
 }
 note(hatch?'Two singles from the Steps. Four minutes late.':'Lena made the train. Her son stayed on the launch.')
 if(room)yield say(jo,'Tell them the room’s open. That’s the last favour I had. I was saving it for Christmas.')
 if(hatch)yield say(jo,viv?'I’ll tell Mr Mercer to sit tight at Northlight. Forty minutes. Tell him it was me.':'I’ll ring Viv. Forty minutes at Northlight and a tub of stew going cold.')
 if(paid)yield say('','The triangle on the empty seat is still good for a fare. Jo smooths a crease out with her thumbnail.')
 if(repair)yield say('Eli · phone','We got it to swing. It stays wherever you let go of it.')
 yield say(ada,disclose==='letters'?'Thanks for leaving it out. I still have to get to work.':'I asked her about the screw. She’d like the same one back, if it’s still there.')
 const last=s.paper?'Three pencilled letters on paper thin enough to see the light through.':message==='write'?
  'The ticket has gone. The pencil has left a groove in your palm.':'The ticket is blank. There’s graphite on the edge of your thumb.'
 const linger=yield say('',last,[
  ['do','Put away the pencil','front'],
  ['stay',viv?'Wait by Vivian’s seat':'Wait by Graham’s seat',viv?'rear':'graham']
 ],'driver')
 let lastLight=null
 if(linger==='stay'){
  const scene=viv?'rear':'graham'
  const seat=viv?'rear':'graham'
  if(viv)yield say(guest,help==='eyes'?'I could see your hands all the way in. Still ten to two.':'See that pale bit on the floor? That’s me braking for you.',undefined,scene)
  else yield say(guest,help==='eyes'?'I’d have taken a second bite at that turn. You did it in one.':'Do you know how long it’s been since I sat in a bus with a book and read it?',undefined,scene)
  lastLight=yield say(jo,viv?'You came all this way. What do you want to see?':'I’ve still got your last report in the kitchen drawer.',[
   ['lamp',viv?'Switch on the reading light':'Pass him the pencil and switch on the light',seat],
   ['shade','Pull the little blind down',seat]
  ],scene)
  s.lastLight=lastLight
  if(viv&&lastLight==='lamp'){
   yield say(guest,'Hang on. I want to see what you look like when you get it right.',undefined,scene)
   yield say(jo,'You’re looking at me grinning like an idiot.',undefined,scene)
   yield say(guest,'I know. I missed it the first time.',undefined,scene)
   note('Vivian saw Jo finish her first run. They kept the light on.')
  }else if(viv){
   yield say(guest,'Can I have you for the length of a red light?',undefined,scene)
   yield say(jo,'You can have me till somebody rings.',undefined,scene)
   yield say('','Vivian puts a hand over the bell.',undefined,scene)
   note('The blind stayed down. Vivian kept a minute for the two of them.')
  }else if(lastLight==='lamp'){
   yield say(guest,'I owe you a mark.',undefined,scene)
   yield say(jo,'Take your time.',undefined,scene)
   yield say('','Graham turns his sheet over. In six strokes of the pencil he draws the grin Jo is trying to hide.',undefined,scene)
   note('Jo slipped Graham’s drawing into the lining of her cap.')
  }else{
   yield say(guest,'I used to make them tell me every turn they’d taken.',undefined,scene)
   yield say(jo,'And now?',undefined,scene)
   yield say(guest,'I’d quite like to get there and be surprised.',undefined,scene)
   note('Graham folded the report away. He asked Jo to pick the route home.')
  }
  yield say('',viv?'Jo reaches up to straighten the mirror. Her hand stops halfway.':'Graham gives back the pencil, point towards his own wrist.',[['leave','Leave them the rest of the stop',seat]],scene)
 }
 return {route,visitor,repair,disclose,who,proof,paper,lastLight,hasTracing:s.paper,help,message,
  sonAboard:hatch,channel,publicCall:channel==='deck',emptyPaidSeat:paid,waitMinutes:hatch?40:0,
  favourSpent:room,followUp:disclose==='letters'?'private':'screw'}
}
export function readGlass63(origin,d=newGlass63()){
 if(origin?.past)origin=waiting63(origin.past)
 if(!origin||!history63(origin,origin)||typeof origin.paid!=='boolean'||typeof origin.beth!=='boolean'||
  origin.paid&&origin.visitor!=='graham'||d?.v!==63||!Array.isArray(d.log)||d.log.length>80||Object.keys(d).length!==2)return null
 const s={origin,book:[],from:0,row:null,paper:false}
 const story=crossing(s)
 let r=story.next()
 for(const key of d.log){
  if(r.done||!Array.isArray(key)||key.length!==2)return null
  s.row=r.value
  const c=r.value.choices.find(a=>a[0]===key[0])
  if(!reach63(s,c,key[1]))return null
  s.from=s.row.until
  r=story.next(key[0])
 }
 return {...s,row:r.done?null:r.value,done:r.done,result:r.done?r.value:null}
}
export function playGlass63(origin,d,key,i,t){
 if(!d)return false
 const s=readGlass63(origin,d)
 if(!s?.row||!Number.isFinite(t)||t!==s.row.until)return false
 const c=s.row.choices.find(a=>a[0]===key)
 if(!reach63(s,c,i))return false
 d.log.push([key,i])
 return true
}
