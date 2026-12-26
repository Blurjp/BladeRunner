// The Standby Seat · one bench, two mornings. No global clock or travel changes.
// The fixed alarm face reads 04:35. Its amber hand moves in five-minute steps.
// Only an acknowledged rooftop return call can unlock a return-call reference.
const reports47=['crew','hardware','joint']
const choices47=['name','private','watch']
const future47=['call','bench','once']
const cast47={67:'Lou Mercer',68:'Eli'}
const takes47={
 bench:[67,'dry','This end’s dry. I tried them both.'],
 crew:[67,'hurt','I took my name off my locker. I was halfway home before I found it stuck to the back of my glove.'],
 crewCall:[67,'relieved','I get my seat back on Friday. I even told the woman who cuts my hair. I was running out of people.'],
 hardware:[67,'guarded','They put a little lead seal on every lesson dial. I spent half the trip turning mine over between my fingers.'],
 hardwareCall:[67,'wry','They’ve got wise to me asking for the wind. Now they read me the weather all the way down the coast.'],
 joint:[67,'wry','Lucas and I went to get some breakfast with what was left of our pay. We had a very good look at the menu.'],
 jointCall:[67,'warm','Two clean approaches. Lucas asked me to sign his book. I got a bit of egg on it. He says that’s going in a frame.'],
 ask:[68,'guarded','Are you angry with me?'],
 crewTruth:[67,'hurt','Yes. I had a whole speech. I can’t seem to do it with you sitting there.'],
 hardwareTruth:[67,'plain','Sometimes. Usually at four in the morning. You’ve caught me just after.'],
 jointTruth:[67,'warm','I got to fly him home, Eli. I’d have paid quite a lot to do that. Turns out I did.'],
 settle:[68,'quiet','I can sit here for a bit. If you want.'],
 foot:[67,'curious','Put your heel down. Can you feel it through the bench? That’s how I knew the first bus was coming when I was little.'],
 passenger:[67,'warm','That passenger of mine came by after his operation. I shouted hello. He said I could pack that in for a start.'],
 wind:[67,'plain','Will you wind this for me? The little key on the side. It goes round two clicks.'],
 second:[68,'curious','It’s ticking already.'],
 hand:[67,'plain','Bus goes at five. They give out the spare seats at ten to. Or there’s five more minutes of sleep if I stand.'],
 felt:[67,'quiet','See that bit of red felt? Slip it between the bells.'],
 quiet:[68,'curious','How am I supposed to wake you up with that?'],
 offer:[67,'tender','Oh, love. I’m going to wake you.'],
 seen:[67,'guarded','You got up three times while I was coming across. Every time a door opened. One of them was a cupboard.'],
 story:[68,'quiet','If I’m on my feet, the driver can see I want to go. I know how it sounds.'],
 shut:[68,'guarded','Can we leave that part alone?'],
 spared:[67,'tender','Course. I’ll keep an eye on the door. You can have the wall.'],
 held:[67,'quiet','I used to put the lesson dial on before I even started the engine. All that bother just to hear somebody put a cup down.'],
 accepted:[67,'quiet','I used to sit up front with my bag on my knee. Just in case the driver forgot I was there.'],
 choice:[67,'tender','When the hammer starts up, I’ll feel it in my hand. What would you like me to do?'],
 name:[68,'quiet','Say my name. Just loud enough for me.'],
 private:[68,'guarded','Two taps on the wood. No name. Don’t tell anyone I was asleep.'],
 watch:[68,'warm','Give me the clock. I’d like to do this for you.'],
 namePromise:[67,'tender','All right. I’ll try it here first. Eli. How’s that?'],
 privatePromise:[67,'plain','Two taps. If anyone asks, we’re waiting for the seven. Which we are.'],
 watchPromise:[67,'guarded','I might make a little noise. You’ll have to be quite grown up about it.'],
 nameWake:[67,'tender','Eli. Take your time. I can see the door.'],
 privateWake:[68,'quiet','I felt the first one. I just wanted to be here for the second.'],
 watchWake:[68,'tender','Lou. Your bus is coming. You’ve got a little diamond on your cheek from your sleeve.'],
 nameMorning:[68,'quiet','I was trying to work out where you were calling me from. I thought it was the kitchen.'],
 privateMorning:[67,'tender','There you are.'],
 watchMorning:[67,'quiet','I could hear you turning the key over in your hand. Then I couldn’t. Did I go off?'],
 early:[67,'relieved','There’s a seat for me just behind the driver. I can see the whole road from there.'],
 late:[67,'wry','All the spares have gone. That’s all right. I know where to stand so I can lean on the parcels.'],
 nameLeave:[67,'tender','I kept thinking I’d said it wrong. Then you turned your face towards me.'],
 tryTaps:[67,'warm','Two taps back. Go on. I’d like to know what it feels like at this end.'],
 privateLeave:[67,'tender','Oh. It comes all the way up your back.'],
 reassure:[68,'warm','You did. You made a perfectly ordinary noise.'],
 watchLeave:[67,'tender','You said ordinary in exactly the same voice my dentist uses. Thank you.'],
 seatAgain:[67,'warm','I sat up front all the way to North Apron. I could see this bench in the mirror till we took the bend.'],
 standAgain:[67,'wry','I stood all the way to North Apron. There’s a parcel of buttons somewhere with the exact shape of my elbow in it.'],
 nameAgain:[67,'curious','That kitchen you thought you were in. Did I call you in for something nice?'],
 privateAgain:[67,'quiet','I tried your two taps on the rail of the bus. Someone at the other end did it back. I didn’t tell them what it meant.'],
 watchAgain:[67,'guarded','I’ve been trying to get back to that bit just before I went off. You just sitting there, letting me.'],
 kitchen:[68,'tender','You were asking me to come and dry up. I could smell the tea towel on the radiator.'],
 bread:[68,'tender','You were asking me to cut some bread. There was a little boy at the table. He’d saved me the warm side.'],
 wood:[68,'warm','Would you do it again? I’ve been sitting here ten minutes trying to think of a way to ask.'],
 ordinary:[68,'quiet','You reached out once to see if I was still there. I moved my hand a bit nearer.'],
 request:[67,'guarded','On the way home, sometimes I get as far as dialling the first three numbers of Dispatch.'],
 still:[67,'hurt','I’m still cross. Yesterday I wanted to talk to somebody about you. The only person I could think of was you.'],
 careful:[67,'guarded','I’d like to ask you something. You can say no. You won’t have to tell me why.'],
 instead:[67,'quiet','I wonder if I could ring you once in a while. We wouldn’t have to talk.'],
 call:[68,'tender','You can call. There’s a tap in my kitchen you’re going to get to know quite well.'],
 benchOnly:[68,'warm','I’d rather keep it here. I can be here for the first bus.'],
 once:[68,'guarded','I can’t promise you a morning. Or a phone call. I’m glad we had this one.'],
 callEnd:[67,'relieved','I’ll let it ring twice. If you’re asleep, you stay asleep.'],
 benchEnd:[67,'warm','All right. We’ll take turns. Tomorrow you can find out which end’s wet.'],
 onceEnd:[67,'tender','Me too. Shall we just sit till the bus comes?']
}
const cues47=Object.fromEntries(Object.entries(takes47).map(([id,[actor,emotion,text]])=>
 [id,Object.freeze({id,speaker:cast47[actor],actor,text,emotion})]))
function script47(){return Object.values(cues47)}
function seed47(report,pilot,heard,returned,kit){
 return {report,pilot,heard,returned,kit,at:'bench',wind:0,hand:40,mute:false,choice:null,
  direct:null,shared:null,awake:false,done:false,visit:false,future:null}
}
function first47(d){
 const c=d?.channel46,report=c?.ending
 if(!Number.isInteger(report)||!reports47[report]||c.answer!==report||
    !['foot','passenger'].includes(c.pilot)||typeof c.heard!=='boolean'||
    (report===2&&(!c.reason||!c.heard)))return null
 const later=c.at===reports47[report]+'Later'
 if(!later&&c.at!==reports47[report])return null
 return seed47(report,c.pilot,c.heard,later&&d.returned46===true,d.supper45?.done===true&&d.supper45.pay==='kit')
}
function line47(b){
 if(!b)return null
 let id=b.at,caption=''
 const pick=suffix=>b.choice+suffix
 switch(b.at){
  case 'report':id=reports47[b.report]+(b.returned?'Call':'');break
  case 'answer':id=reports47[b.report]+'Truth';break
  case 'memory':id=b.pilot;break
  case 'wind':case 'second':caption='Spring key · '+b.wind+' of 2 clicks';break
  case 'hand':caption='Alarm 04:'+b.hand+' · Standby seats at 04:50 · Bus 07 at 05:00';break
  case 'felt':caption='Alarm 04:'+b.hand+' · Bells on';break
  case 'quiet':caption='Alarm 04:'+b.hand+' · Felt in place';break
  case 'kind':id=b.shared?b.heard?'held':'accepted':'spared';break
  case 'requestWake':id=b.choice;break
  case 'promise':id=pick('Promise');caption='Wake at 04:'+b.hand;break
  case 'wake':
   id=pick('Wake')
   caption='04:'+b.hand+' · '+(b.choice==='private'?'Two soft taps on the bench.':'The hammer trembles against the felt.')
   break
  case 'morning':id=pick('Morning');break
  case 'seat':id=b.hand===50?'early':'late';break
  case 'depart':id=pick('Leave');break
  case 'again':id=b.hand===50?'seatAgain':'standAgain';caption='Another morning · 04:35';break
  case 'remember':id=pick('Again');break
  case 'reply':id=[b.kit?'bread':'kitchen','wood','ordinary'][choices47.indexOf(b.choice)];break
  case 'request':id=!b.shared?'careful':b.direct&&b.report===0?'still':'request';break
  case 'terms':id=b.future==='bench'?'benchOnly':b.future;break
  case 'end':id=b.future+'End';break
 }
 return cues47[id]?{...cues47[id],caption}:null
}
function actions47(b){
 if(!b)return []
 const move=(label,to,data)=>({label,to,...(data?{data}:{})})
 const one=(to,label='Listen',data)=>[move(label,to,data)]
 switch(b.at){
  case 'bench':return one('report','Sit beside Lou')
  case 'report':return [move('Ask if she’s angry.','ask',{direct:true}),move('Offer to stay.','settle',{direct:false})]
  case 'ask':return one('answer')
  case 'answer':case 'settle':return one('memory')
  case 'memory':return one('wind','Look at the clock')
  case 'wind':return one('second','Turn the key',{wind:1})
  case 'second':return one('hand','Turn it one more click',{wind:2})
  case 'hand':{
   const options=[]
   if(b.hand>40)options.push(move('Back five minutes','hand',{hand:b.hand-5}))
   if(b.hand<55)options.push(move('Forward five minutes','hand',{hand:b.hand+5}))
   if(b.hand>=50)options.push(move(b.hand===50?'Set 04:50 · Spare seat':'Set 04:55 · Extra rest','felt'))
   return options
  }
  case 'felt':return one('quiet','Slide in the red felt',{mute:true})
  case 'quiet':return one('offer')
  case 'offer':return one('seen','Look up at Lou')
  case 'seen':return [move('Tell her why you stand.','story',{shared:true}),move('Keep that to yourself.','shut',{shared:false})]
  case 'story':case 'shut':return one('kind')
  case 'kind':return one('choice')
  case 'choice':return [
   move('Wake me by name.','requestWake',{choice:'name'}),
   move('Two taps. Keep it private.','requestWake',{choice:'private'}),
   move('Let Lou sleep instead.','requestWake',{choice:'watch'})]
  case 'requestWake':return one('promise')
  case 'promise':return one('wake',(b.choice==='watch'?'Keep watch':'Close your eyes')+' until 04:'+b.hand,{awake:true})
  case 'wake':return one('morning',b.choice==='watch'?'Wait for Lou':'Sit up slowly')
  case 'morning':return b.choice==='watch'?one('reassure','Tell her she slept.'):one('seat','Check the queue')
  case 'reassure':return one('seat','Check the queue')
  case 'seat':return b.choice==='private'?one('tryTaps','Wait with Lou'):one('depart','Wait with Lou',{done:true})
  case 'tryTaps':return one('depart','Tap twice on the wood',{done:true})
  case 'again':return one('remember','Sit down again')
  case 'remember':return one('reply',b.choice==='private'?'Ask for two more taps.':'Answer her')
  case 'reply':return one('request')
  case 'request':return one('instead')
  case 'instead':return [
   move('She can ring you.','terms',{future:'call'}),
   move('Meet here on the bench.','terms',{future:'bench'}),
   move('Make no promises.','terms',{future:'once'})]
  case 'terms':return one('end')
  default:return []
 }
}
function apply47(b,a){Object.assign(b,a.data||{});b.at=a.to}
function later47(b){b.visit=true;b.awake=false;b.at='again'}
function act47(b,index){
 if(!Number.isInteger(index)||index<0||!valid47(b))return false
 const a=actions47(b)[index]
 if(!a)return false
 apply47(b,a)
 return true
}
function visit47(b){
 if(!valid47(b)||b.at!=='depart')return false
 later47(b)
 return true
}
// Reconstruct the only possible path to this saved moment. Dial corrections
// are reversible. Replaying them would make the save grow without bound.
function valid47(b){
 if(!b||typeof b!=='object'||Array.isArray(b)||![0,1,2].includes(b.report)||
   !['foot','passenger'].includes(b.pilot)||typeof b.heard!=='boolean'||typeof b.returned!=='boolean'||typeof b.kit!=='boolean'||
   (b.report===2&&!b.heard)||![40,45,50,55].includes(b.hand))return false
 const state=seed47(b.report,b.pilot,b.heard,b.returned,b.kit)
 for(let guard=0;guard<42;guard++){
  if(state.at==='hand')state.hand=b.hand
  if(state.at===b.at)return Object.keys(state).every(key=>state[key]===b[key])
  if(state.at==='depart'&&b.visit){later47(state);continue}
  const a=actions47(state).find(action=>action.to!==state.at&&
   (action.data==null||Object.entries(action.data).every(([k,v])=>
    ['wind','awake'].includes(k)||b[k]===v)))
  if(!a)return false
  apply47(state,a)
 }
 return false
}
export {first47,valid47,actions47,act47,visit47,line47,script47}
