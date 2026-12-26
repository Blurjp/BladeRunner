// The Ebb Line · Eleven Seconds
// Standalone quest rules. Read live roof numbers from the existing pier. No
// taxes on flight time, global pause or changes to earlier investigation flags.
const roof46={start:69,room:118,run:132,end:69,lounge:105}
const deck46={start:'C34',room:'F03',run:'P05',end:'C34',lounge:'G30'}
const endings46=Object.freeze(['Crew report','Equipment report','Joint check flight'])
const lamps46=[
  'Lights out. Our two ice porters were waiting at the platform when she brought the plane in.',
  'Route blue. Nobody lost the medicine. She came back down with a crack in the right skid.',
  'First week on amber. I signed her in on the old blue card. Accident of habit, I said.',
  'They change the lens order twice a shift. I wrote down the time. Forgot to write the colour.'
]
const evidence46=[
 ['CABIN    04.11.06','Lou draws breath. The radio hiss cuts out.'],
 ['CABIN    04.11.10','A low, clear voice says “Lou, left a little.” A click. Another click.'],
 ['CABIN    04.11.17','The right skid touches down. Somebody behind the pilot starts clapping.'],
 ['ROOM     04.11.09','A spoon drops into a mug. The red ON AIR lamp on the desk goes out.'],
 ['ROOM     04.11.13','Low voice, by the glass. “Lou, left a little.” Two taps on the window.'],
 ['ROOM     04.11.20','A switch snaps. “Lou, wind east.” A faint whistle on the L.']
]
const voices46={
 page:['Caleb Wren','Can I borrow eleven seconds of your aircraft? I need to hear what a woman on a roof could hear last night.'],
 statement:['Lou Mercer','The company wants to pay for my skid. They just need me to say my instructor flew the last few feet for me.'],
 foot:['Lou Mercer','I can still feel the pedal through my heel. Could you get them to put that in the box marked Other?'],
 passenger:['Lou Mercer','My first paying passenger. A man on the way to have his ears done. He applauded the landing.'],
 order:['Caleb Wren','I was on the desk. My brother Lucas was here to get his good shoes. Court in the morning. He kept them here so the polish would dry.'],
 bench:['Lucas Wren','You found my teaching set. One jack for what was said on the ground. One for what got into the plane. Listen to both ears.'],
 interpret:['Eli','Two clocks. Same instant. What got into her cabin?'],
 wrongClock:['Lou Mercer','Try the start again. You can hear me breathing on one track. I promise it wasn’t me breathing in his office.'],
 wrongVoice:['Lucas Wren','Play the wind report. Hear how Caleb whistles when he says Lou? Now try the window.'],
 tap:['Lucas Wren','I could see the girl drifting. I said it to the glass. I knew I shouldn’t. I do it at horse races too.'],
 chair:['Caleb Wren','Lucas was in the room. I wrote “alone” on the form. There isn’t a box for a brother getting his shoes.'],
 receiver:['Lou Mercer','You hear the spoon? It should take a thumb on the big switch to get that noise to you.'],
 silence:['Lou Mercer','Now turn the little lesson dial back to zero. Leave the big switch where it is. What can you hear?'],
 proof:['Lou Mercer','Quiet. There. Last night I was coming in with the lesson dial at one. I always do. It brings back the sound of the room.'],
 ask:['Lou Mercer','I was alone up there the first time I had to bring a box of somebody’s ashes home. I thought I’d like to hear a kettle boil.'],
 call:['Lucas Wren','She calls it the kettle. I started taking tea up to the office at four. Caleb hasn’t had a hot cup in six months.'],
 return:['Caleb Wren','The training line’s supposed to go dead when a pupil gets her wings. For a year I’ve been ticking the box that says it does.'],
 sign:['Lou Mercer','Will you read that back before you sign it? I’ve heard quite a few people do my voice today.'],
 consent:['Lou Mercer','I’ll sit the check if he will. Not the young one. Get the one who dresses up for court.'],
 agree:['Lucas Wren','I’ll sit in the back. She does the flying. If she’s willing, I’d like her to tell me when to keep quiet.'],
 crew:['Lou Mercer','They’ve put my name on a spare locker. Same one I had as a pupil. Somebody left me a very small bar of soap.'],
 hardware:['Caleb Wren','They sealed every lesson dial. Half past four and I can still hear Lucas filling the kettle.'],
 joint:['Lucas Wren','My shoes squeak. In a quiet room like this they’re absolutely deafening. Is she here yet?'],
 crewLater:['Lucas Wren','She gets her seat back Friday. I’ve got two days to find a better way to say left.'],
 hardwareLater:['Lou Mercer','I called in early tonight. Told them I needed the wind again. I had it written on my hand.'],
 jointLater:['Lou Mercer','I flew it twice. On the way home he asked me which way to turn. You could have heard those shoes from the ground.']
}
const reread46=[
 'Lou kept a training receiver open. Her seat will be held for review. Lucas’s name will stay off the sheet.',
 'Dispatch breached cabin isolation. Every training return will be disconnected, including those on the night run.',
 'Lou and Lucas will demonstrate the leak on the record. Both lose tonight’s pay. The other crews keep their links pending inspection.'
]
function first46(d){
 const c=d?.ledgers44?.[2],f=c?.ending
 const b={signal:Number.isInteger(f)&&f>=0&&f<3?f:3,known:!!(c?.trust&2)}
 return {...b,at:'page',pilot:null,heard:false,offset:0,challenge:null,listened:0,side:null,reason:false,dial:null,
  weather:null,quote:false,answer:null,ending:null}
}
function destination46(b){
 if(b.at==='crewLater')return 'room'
 if(b.at==='hardwareLater')return 'run'
 if(b.at==='jointLater')return 'lounge'
 if(['bench','strip','sync','interpret','wrongClock','wrongVoice','tap','chair'].includes(b.at))return 'room'
 if(['approach','monitor','receiver','silence','proof','ask','call'].includes(b.at))return 'run'
 if(['page','lamp','statement','foot','passenger','order'].includes(b.at))return 'start'
 return 'end'
}
function location46(b,d){
 const dest=destination46(b)
 const id=roof46[dest],a=d?.ship
 const parked=a?.phase==='park'&&!a.pilot&&!a.hatch&&a.roof===id&&d.level===id
 const present=!!parked&&!d.elevator&&!d.deck44&&!d.line45&&!d.atTable45&&!d.phone44&&!d.hearing44&&
  ['seat','foot'].includes(d.board?.phase)
 return {id,code:deck46[dest],present:!!present}
}
function words46(b){
 if(b.at==='sync'){
  const t=13+b.offset,read=String(t).padStart(2,'0')
  return ['Twin spool','CABIN   04.11.10   /   Two clicks.     ROOM   04.11.'+read+'   /   Two taps.     '+
   (t===10?'The sounds land exactly on top of one another.':'Move the room track until you hear one pair of taps.')]
 }
 if(b.at==='crewLater'&&b.pilot==='foot')return ['Lucas Wren','She gets her seat back Friday. She made me put a boot on the pedal and close my eyes. You can feel it right through the heel.']
 if(b.at==='hardwareLater'&&b.weather===5)return ['Lou Mercer','That storm knocked the weather mast sideways. I asked for the wind twice anyway. I wanted to hear a human voice.']
 if(b.at==='jointLater'&&b.known)return ['Lou Mercer','He sat in the back with his eyes closed. He forgot about the glass. I could see him smiling the whole way home.']
 if(b.at==='lamp')return ['Caleb Wren',lamps46[b.signal]]
 if(b.at==='strip')return b.side===null?['Training set','The clocks disagree. Find a sound you recognise on both strips.']:
  evidence46[b.side].slice()
 if(b.at==='approach'){
  const sight=['No pilot lamps. I’ve hung my yellow coat on the rail.','Mind the blue dot in the glass. I’m under the one that moves when you wave.',
   'Find the amber light. The other one is a reflection in my canopy.','Over here. I’m beside the empty stretcher.'][b.signal]
  return ['Lou Mercer',sight+' Try your receiver with the main switch down.']
 }
 if(b.at==='monitor')return ['Lesson return',b.dial===null?'Main transmitter off. The lesson dial is still at one.':
  b.dial?'A teaspoon rattles on the far roof. The main switch is dark.':'Only the fan in your own cabin.']
 if(b.at==='read')return ['Eli',(b.quote?'Lou says she felt the pedal through her heel. ':'Lou reports one passenger on board. ')+reread46[b.answer]]
 if((b.at==='chair'||b.at==='lateChair')&&b.signal===2)return ['Caleb Wren','I’ve been telling people he talked her down. He was talking to the glass. I put “alone” on the sheet.']
 if(b.at==='lateChair')return voices46.chair.slice()
 if(b.at==='lateAsk')return voices46.ask.slice()
 if(b.at==='lateCall')return voices46.call.slice()
 if(b.at==='order'&&b.known)return ['Caleb Wren','You remember what I said about the glass? I saw Lucas in it before I heard him come in. He’d come for his court shoes.']
 if(b.at==='proof'&&b.weather===5)return ['Lou Mercer','Even with that wind you could hear the spoon. I had the lesson dial at one. It brings back the sound of the room.']
 if(b.at==='sign'&&b.quote)return ['Lou Mercer','You wanted to put my foot in the report. Would you mind reading back what you wrote?']
 return voices46[b.at].slice()
}
function actions46(b){
 const step=(text,to,data)=>({text,to,data})
 const one=(to,text='Listen')=>[step(text,to)]
 switch(b.at){
 case 'statement':return [step('Who had the pedals?','foot',{pilot:'foot',quote:true}),
  step('Who else was on board?','passenger',{pilot:'passenger'})]
 case 'foot':case 'passenger':return one('order')
 case 'order':return one('bench','Take the cabin strip to F03')
 case 'bench':return one('strip','Put the recordings side by side')
 case 'strip':{
  const choices=evidence46.map(([label],i)=>step(((b.listened>>i)&1?'✓ ':'')+label,'strip',{listened:b.listened|(1<<i),side:i}))
  if((b.listened&18)===18)choices.push(step('Align the recordings.','sync'))
  return choices
 }
 case 'sync':{
  const options=[]
  if(b.offset>-6)options.push(step('Room earlier by 1 s','sync',{offset:b.offset-1}))
  if(b.offset<6)options.push(step('Room later by 1 s','sync',{offset:b.offset+1}))
  if(b.offset===-3)options.push(step('Play both microphones together.','interpret'))
  options.push(step('Back to the two strips.','strip'))
  return options
 }
 case 'interpret':return [step('A duplicate recording.','wrongClock',{challenge:0}),
  step('The sounds from the window.','tap'),step('Caleb, standing beside Lucas.','wrongVoice',{challenge:1})]
 case 'wrongClock':case 'wrongVoice':return one('strip','Check again')
 case 'lateChair':case 'lateCall':return one('sign','Return to the report')
 case 'lateAsk':return [step('Put Lucas on.','lateCall',{heard:true})]
 case 'tap':return [step('Who signed the shift sheet?','chair',{reason:true}),step('Try it in my cockpit.','approach')]
 case 'chair':return one('approach','Meet Lou at P05')
 case 'approach':return one('monitor','Set main switch to off')
 case 'monitor':return b.dial===null?[step('Listen on the lesson line.','monitor',{dial:1})]:
  b.dial?[step('Let Lou hear the return.','receiver')]:one('proof','Report the silence')
 case 'silence':return [step('Close the lesson dial.','monitor',{dial:0})]
 case 'proof':return [step('Why leave it on?','ask'),step('Take the result to Dispatch.','return')]
 case 'call':return one('return','Return to C34')
 case 'return':return one('sign','Bring Lou onto the channel')
 case 'sign':{
  const options=[step('File the cabin strip.','read',{answer:0}),step('File the isolation fault.','read',{answer:1})]
  if(b.reason&&b.heard)options.push(step('Ask Lou for an alternative.','consent'))
  else{
   if(!b.heard)options.push(step('Ask why she left it on.','lateAsk'))
   if(!b.reason)options.push(step('Check who signed the shift sheet.','lateChair',{reason:true}))
  }
  return options
 }
 case 'consent':return [step('Ask Lucas if he agrees.','agree'),step('Look at the other reports.','sign')]
 case 'agree':return [step('Read the joint request aloud.','read',{answer:2}),step('Look at the other reports.','sign')]
 case 'read':return [step('Sign in my own name.', ['crew','hardware','joint'][b.answer],{ending:b.answer}),
   step('Cross it out.','sign',{answer:null})]
 case 'crew':case 'hardware':case 'joint':return one(b.at+'Later','Check for a return call')
 case 'crewLater':case 'hardwareLater':case 'jointLater':return []
 default:{
  const to={page:'lamp',lamp:'statement',receiver:'silence',ask:'call'}[b.at]
  if(!to)throw Error('Unknown channel cue')
  return [step('Listen',to,b.at==='ask'?{heard:true}:null)]
 }
 }
}
// Keep only irreversible, bounded events. Repeating a sound or comparing
// explanations can never make a save too large to resume. Every access to
// a recording leaves its own addressable bit.
function act46(b,index,d,mode){
 if(!Number.isInteger(index)||index<0||!location46(b,d).present)return false
 const a=actions46(b)[index]
 if(!a)return false
 if(b.at==='monitor'&&b.dial===null){
  if(!Number.isInteger(mode)||mode<1||mode>5)return false
  b.weather=mode
 }
 Object.assign(b,a.data||{})
 b.at=a.to
 return true
}
function valid46(b){
 if(!b||typeof b!=='object'||Array.isArray(b)||typeof b.at!=='string'||!Number.isInteger(b.signal)||b.signal<0||b.signal>3||
    typeof b.known!=='boolean'||typeof b.heard!=='boolean'||typeof b.reason!=='boolean'||
    ![null,'foot','passenger'].includes(b.pilot)||b.quote!==(b.pilot==='foot')||
    ![null,0,1].includes(b.challenge)||![null,0,1].includes(b.dial)||![null,0,1,2].includes(b.answer)||
    ![null,0,1,2].includes(b.ending)||![null,1,2,3,4,5].includes(b.weather)||
    !Number.isInteger(b.offset)||Math.abs(b.offset)>6||!Number.isInteger(b.listened)||b.listened<0||b.listened>63||
    !(b.side===null?b.listened===0:Number.isInteger(b.side)&&b.side>=0&&b.side<6&&(b.listened&(1<<b.side))))return false
 const tag=b.at
 const groups=[['page','lamp','statement'],['foot','passenger','order','bench'],['strip','sync'],
  ['interpret','wrongClock','wrongVoice','tap','chair','approach'],['monitor','receiver','silence'],
  ['proof','ask','call','return','sign','lateAsk','lateCall','lateChair','consent','agree','read'],
  ['crew','hardware','joint','crewLater','hardwareLater','jointLater']]
 const phase=groups.findIndex(list=>list.includes(tag))
 if(phase<0||!!b.pilot!==(phase>0)||(['foot','passenger'].includes(tag)&&b.pilot!==tag))return false
 const compared=(b.listened&18)===18
 if((tag==='sync'||b.offset!==0)&&!compared||phase>2&&b.offset!==-3)return false
 if((phase<2&&b.listened)||(phase>2||b.challenge!==null)&&!compared||
    tag==='wrongClock'&&b.challenge!==0||tag==='wrongVoice'&&b.challenge!==1)return false
 if((phase<3||phase===3&&!['chair','approach'].includes(tag))&&b.reason||
    ['chair','lateChair'].includes(tag)&&!b.reason)return false
 if(phase<4&&b.dial!==null||phase>4&&b.dial!==0||
    ['receiver','silence'].includes(tag)&&b.dial!==1||(b.weather===null)!==(b.dial===null))return false
 if((phase<5||['proof','ask','lateAsk'].includes(tag))&&b.heard||
    ['call','lateCall'].includes(tag)&&!b.heard||
    (tag==='consent'||tag==='agree'||b.answer===2)&&!(b.heard&&b.reason))return false
 if(phase===6)return b.ending===groups[6].indexOf(tag)%3&&b.answer===b.ending
 return b.ending===null&&(tag==='read')===(b.answer!==null)
}
export {first46,words46,location46,actions46,act46,valid46,endings46}
