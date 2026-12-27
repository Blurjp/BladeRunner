import {read65,choose65,meet65,available65,directStart65,addresses} from './bell65.mjs'
import {pads66} from './flight66.mjs'

export const places66={...addresses,dispatch:['Rescue 04 · Flight desk',178,-18.18,0,'home'],air:['Open channel',190,-18.8,0,'air']}
for(const [key,label] of [['wind','Red carrier'],['court','Key board'],['light','Tape machine']]){
 const p=pads66[key]
 places66[key]=[p.name,p.x+18,p.z,0,key]
 places66[key+'Prop']=[label+' · '+p.name,p.x+16,p.z+4.6,0,key]
}
export const actors66={wind:2,court:3,light:4,dispatch:5}
const next=[['go','Continue']]
function* flightCase(s){
 const p=s.previous
 const name=s.ride?.repair?'Jo':'Eli'
 function at(site,actor,text,choices=next){s.place=site;return {site,actor,text,choices}}
 const say=(actor,text,choices)=>at(s.place,actor,text,choices)
 const note=v=>s.notes.push(v)
 const line={
  ivan:'The board took my licence. I’m allowed to wash her, put fuel in her, sign her out to you. I can even stand here and tell you where to go.',
  collective:'First shift of the relief watch. They gave Mum a stool, a thermos and a man whose entire job is to write down when she goes to the loo.',
  own:'Mum got her first payslip with a minus in front of it. She framed it. Would you bring her something for me?',
  june:'June’s got her name on a door at last. A woman at Windward would like her old room back.'
 }[p.file]
 yield at('dispatch','Ivan West',line)
 yield say('Ivan','Windward called for a lift for a woman named Ruth Gray. Take the Petrel. They said to leave the seat behind me empty.')
 const promise=yield say('Ivan','Would you tell me if you saw my mother flying with somebody else? I mean, as a passenger. She’s never once come up with me.',[
  ['ask','I’ll ask her why.'],['quiet','You should ask her yourself.']])
 s.promise=promise==='ask'
 note(s.promise?'I agreed to ask Frances why she never flies with Ivan.':'I left Ivan’s question in his own hands.')
 yield at('air','Rescue 04 · An open channel','As the dock lights fall away, someone leans on a transmitter. You hear a chair scrape, a window slide open, the same three words, over and over. “I am home.”')
 const call=yield say('Dispatch','There’s a charge for holding a private channel. We can patch it to the public desk for free.',[
  ['private','Hold it open on the flight account'],['desk','Patch through to the public desk'],['cut','Cut the signal and listen to the tower']])
 s.channel=call
 yield say('Dispatch',call==='cut'?'The cockpit goes quiet. The passenger light is still blinking.':call==='private'?'The woman hears your breathing. “Oh, good,” she says. “There’s a person.”':'A clerk reads the time and assigns the voice a case number. Half a dozen other people try to answer at once.')
 note({cut:'I broke the connection.',private:'I kept a private line on the flight account.',desk:'The desk has a public recording.'}[call])
 yield at('wind','Nora Arlen',s.prior.named==='nora'?'They said the hearing would take ten minutes. I missed Ruth’s last morning here.':'You’re late. Don’t look at the clock. I mean by about nine years.')
 yield say('Nora','Ruth died a week ago. I called for a lift today because her son has finally agreed to take her things. You met Leon at Rook Motors.')
 yield at('windProp','Windward · Discharge shelf','An empty oxygen carrier, red enamel chipped to the steel. A passenger tag is looped through the handle. A second tag, smaller and older, has been sewn into the lining.')
 const tag=yield say(name,'The first reads ROOK MOTORS. The older one reads FLOOD COURT, 6B. Under both, in the same square handwriting, “Knock first.”',[
  ['keep','Keep both labels together'],['peel','Lift the old label and check underneath']])
 s.peel=tag==='peel'
 yield say('Nora',s.peel?'Under the cloth is a forwarding stamp from Lantern. “I’ll need you to sign for the damage.”':'“Careful with that thread. She spent the best part of a morning getting it through.”')
 note(s.peel?'A Lantern forwarding stamp was under the cloth. The seal is broken.':'Both address labels are still stitched to the carrier.')
 const order=yield say('Nora','Perry’s clearing the flat today. The old recordings go to Lantern when a tenant moves. You might just catch both of them.',[
  ['flat','Go to Flood Court before the locks change'],['relay','Go to Lantern before the recordings cycle']])
 s.first=order
 function* court(){
  yield at('court','Perry Blake',order==='flat'?'Here, catch. The man with the drill won’t be back till he’s finished his tea.':'You’ve just missed him. He gave me the barrel of the old lock. Look at the wear on it.')
  yield say('Perry',p.last==='join'?'June saved you half a piece of toast. Here. You’ll need it if you’re going to carry on asking me about Ruth.':'You left before I could ask about the woman who kept ringing June at breakfast.')
  yield at('courtProp','Flood Court · Door register','The hook for 6B carries two keys. One is bright with use. The other is soft aluminium, cut with the same file as a hundred blank tags. It would turn in your fingers.')
  const key=yield say('Perry','She’d hang up a spare every night so I’d think her boy was coming back. If you want to take one I’ll have to write down which.',[
   ['worn','Borrow the worn key. Sign for it'],['blank','Keep the blank tag as a personal effect'],['none','Leave both keys. Ask who used the room']])
  s.key=key
  yield say('Perry',key==='worn'?(order==='flat'?'The key still fits. In the empty room a lamp switches on when you open the door.':'The key turns in the loose cylinder. Outside 6B, two fresh names have been taped to the wall.'):key==='blank'?'He wraps it in yesterday’s racing results. “She’d have made a fuss about the paper.”':'“Leon. He’d finish at the garage and come here. Sometimes I’d hear him putting up a shelf. Every night, that same shelf.”')
  note(key==='worn'?'The worn key is checked out in my name.':key==='blank'?'I have the soft spare tag.':'I left both keys on their hooks.')
 }
 function* light(){
  yield at('light','Frances Locke',order==='relay'?'You’ve caught the end of it. Hold this pencil through the spool, would you?':'They’ve wiped the local tapes. I kept the last seven seconds on a repair loop.')
  if(s.promise)yield say('Frances','Ivan thinks I’m scared of the height. I’m scared I’ll hear who he has to leave behind. Tell him that part, too.')
  yield at('lightProp','Lantern · Return channel','A spool turns under a piece of cloudy plastic. A man says, “Are you home?” Something knocks against a wall. Then Ruth answers. The answer starts before he finishes asking.')
  const listen=yield say('Channel selector','Two lines were recorded on the same tape. You can separate one cleanly.',[
   ['left','Listen to the room microphone'],['right','Listen to the caller’s return line']])
  s.track=listen
  yield say('Lantern',listen==='left'?'A drill whines. Leon swears. Ruth, very close to the microphone, says, “You’ve got it upside down again.”':'On the line from Windward, Leon says, “I am home.” An instant later an older voice repeats him, with the same catch on the word “am.”')
  note(listen==='left'?'Ruth was in the room with Leon on the old tape.':'Ruth taught the return line to echo Leon’s words.')
  if(order==='relay')yield say('Frances','There’s a little more on the leader. “When I forget where I live,” she says, “ask me who I’m speaking to.”')
 }
 if(order==='flat'){yield* court();yield* light()}else{yield* light();yield* court()}
 yield at('air','Leon Gray · Over the harbour','“You’ve got the red case? Good.” In the background, once, the sound of a drill. “Don’t take it to the garage. The minute they log a delivery they’ll switch the line off.”')
 const reply=yield say('Leon','I kept the room for three years after she went into Windward. She could never remember my number. She could always remember how to ring her own front door.',[
  ['ring','Ask Leon to ring 6B now'],['hold','Tell him about the first transmission'],['cost','Ask who has been paying for it']])
 s.reply=reply
 yield say('Leon',reply==='ring'?'A tiny buzz fills your headset. From the pocket of the empty carrier comes the answering buzz.':reply==='hold'?'“I know. I said it first. I hadn’t heard her all week.”':'“Every call’s a visit. Every visit keeps the flat occupied. It comes out of the housing account.”')
 yield at('dispatch','Ivan West',s.promise?'“She said that?” He puts his hand against the hull. “I leave people behind all the time. She’s seen the forms.”':'He runs two fingers down the seam of the red carrier. “Has he asked you to leave it in the aircraft?”')
 yield say('Ivan','The next tenant has a daughter. When she rings home she gets Ruth. Housing can move the line to Leon’s shop if we give them the original address seal and an account to charge.')
 const opts=[['deliver','Sign the receipt. Release 6B and retire the line'],['delay','Hold the delivery for a night. 6B stays on the old circuit']]
 if(!s.peel&&s.channel==='private')opts.push(['move','Pay for the transfer from the flight account'])
 if(s.key==='worn'&&s.first==='flat'&&s.track==='left'&&s.reply==='ring')opts.push(['visit','Take Leon back to the room for a last call'])
 if(s.channel==='desk'&&s.track==='right'&&s.reply==='cost')opts.push(['audit','Send the recording to Housing for a billing review'])
 const file=yield say(name,'The motor in the carrier has stopped. The little passenger light is still on.',opts)
 s.file=file
 const consequences={
  deliver:'The new family can call home tonight. Leon has signed for the last copy of his mother’s voice.',
  delay:'The case stays in the Petrel until dawn. A father at 6B leaves the landing light on for his daughter.',
  move:'The number now rings at Rook Motors. Rescue 04 loses its private channel for the rest of the week.',
  visit:'The new tenants agree to one visit. Leon will have to return the key to the girl who lives there.',
  audit:'Housing freezes the charges. A public record now includes the last thing Ruth said to her son.'
 }
 note(consequences[file])
 yield say('Dispatch',consequences[file])
 if(file==='visit'){
  yield at('court','Perry Blake','Leon goes in empty-handed. From inside, a girl asks him if he knows how to put up a shelf. “Only the one kind,” he says.')
 }else{
  yield at('garage','Leon Gray',file==='move'?'If I pick it up when I know it’s her, is that any different from playing a tape?':file==='delay'?'I’ve borrowed the flight for one night. What do I do with tomorrow?':file==='audit'?'They spelled her name wrong on the transcript. They’ve sent it to forty people.':'He lays the red case on his bench. He takes the tag between two fingers and presses it flat.')
 }
 const final=yield say('Leon','Would you mind staying while I make a call?',[
  ['stay','Pull up a chair'],['goout','Wait on the other side of the door']])
 yield say('',final==='stay'?'He calls his daughter. At the first sound of her voice he starts laughing. She waits until he can talk.':'The gap under the door goes dark as Leon sits down against it. You sit down on your side.')
 note(final==='stay'?'I stayed for the call.':'We sat on opposite sides of a door.')
 return {file,final,channel:s.channel,first:s.first,key:s.key,asked:s.promise,seal:!s.peel}
}

export function read66(data,bell,log){
 const prev=read65(data,bell)
 if(!prev||!Array.isArray(log)||log.length>52)return null
 if(!prev.done)return log.length?null:prev
 const s={notes:[...prev.notes],ride:prev.ride,prior:prev.prior,previous:prev.result,chapter:'The Home Line',place:'dispatch'}
 const it=flightCase(s)
 let row=it.next()
 for(const id of log){
  if(row.done||typeof id!=='string'||!row.value.choices.some(a=>a[0]===id))return null
  row=it.next(id)
 }
 return {...s,row:row.done?null:row.value,done:row.done,result:row.done?row.value:null}
}
export function available66(s,v){return s.previous?s.row?.choices||[]:available65(s,v)}
export function meet66(st,s){
 if(!st||st.done||s.transit.riding)return false
 if(st.place==='air')return !!s.pilot&&!s.flight.docked&&s.flight.y>=25
 if(s.pilot)return false
 if(!st.previous)return s.flight.docked==='home'&&meet65(st,s.car,s.walk,s.transit)
 const [,x,z,l=0,pad='home']=places66[st.place]
 return !!s.walk&&s.transit.level===l&&s.flight.docked===pad&&Math.hypot(s.walk.x-x,s.walk.z-z)<(st.place==='garage'?3.7:1.65)
}
export function choose66(data,bell,log,id,s){
 const st=read66(data,bell,log)
 if(!meet66(st,s))return false
 if(!st.previous)return choose65(data,bell,id,s.car,s.walk,s.transit)
 if(!available66(st).some(a=>a[0]===id))return false
 log.push(id);return true
}
export function directStart66(){
 const data=directStart65(),bell=[]
 const plan=['seal','son','ask','wait','sheet','quay','mask','call','collective','join']
 for(let n=0;n<58;n++){
  const s=read65(data,bell)
  if(s.done)return {data,bell}
  const ids=s.row.choices.map(a=>a[0])
  bell.push(ids.find(x=>plan.includes(x))||ids[0])
 }
 throw Error('Unfinished preset')
}
