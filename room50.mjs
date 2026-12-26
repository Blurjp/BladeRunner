// Room Tone. Sound as evidence, including a silent route through the comparison.
// The only spoken material on the two strips is outside the four-second loop.
const cast50={1:'Tomas Vega',14:'Mika Frost',68:'Eli',70:'Ellis Ward',71:'Iris Ward'}
const raw50={
 bridgeBell:[70,'guarded','Harbour gave us ten minutes for our things. I got halfway over the bridge and forgot what I owned.'],
 bridgeDrain:[70,'dry','June says we can go home. Now we’ve got six people trying to remember which of us has a pan.'],
 eliBell:[68,'quiet','They said you could take one bag each. I can carry a couple.'],
 eliDrain:[68,'quiet','Try the one in the window with the tomatoes. I thought I saw a handle sticking up.'],
 boot:[70,'plain','Could you do something odd for me? Walk the last bit again. Slow as you like.'],
 stop:[70,'curious','There. Hear that little squeak? I thought it was you.'],
 still:[68,'guarded','Both my feet were on the ground.'],
 rewind:[70,'warm','It’s me, twenty years ago. Left boot. I was so pleased with those boots I used to wear them on the train.'],
 name:[70,'warm','Ellis Ward. I used to put sounds to pictures. If you ever saw a horse take a fence on the evening serial, that was my cutlery drawer.'],
 mIntro:[14,'plain','Ellis, the pipe under the loading bay is running hot. Eli thinks there’s a second wash.'],
 tIntro:[1,'plain','The rinse at Mercy is cold. Our second plate came back warm. I thought you might know what else drains here.'],
 rinse:[70,'guarded','The rescue ferries. One hot wash after every pickup. There’s a slip under my pillow says one of them took me away this morning.'],
 where:[68,'plain','And where were you?'],
 home:[70,'dry','Trying to get the pillowcase on. They give you four seconds of sound on the receipt. Proof the door opened.'],
 iris:[70,'quiet','I rang my daughter on the boats. She sent me a second receipt and told me to listen to the shoes.'],
 ask:[68,'curious','Let me hear what she sent you.'],
 terms:[70,'guarded','The tape is in Three. She wants the bit after the door kept between us. She meant between her and me.'],
 book:[70,'plain','Get the tide book out of Six as well. Last page. All the times from this morning. I’ve got permission for the lot.'],
 tell:[68,'quiet','I’ll stop it at the door. You can sit with me and watch my thumb.'],
 honest:[68,'guarded','I’ll listen as far as I have to. If it comes to her voice I’ll ask her myself.'],
 promise:[70,'tender','I used to sit by the radio with my thumb on the button. Trying to catch the start of a play for her.'],
 wary:[70,'guarded','She’s on the night boat. If I can get her to answer, I’ll give you the set.'],
 rooms:[70,'plain','Three for the tape. Six for the book. If you find a little brass button, put it in your pocket for me.'],
 one:[68,'quiet','A coat sleeve under the needle. Whoever shortened it left enough cloth inside to let it down twice.'],
 button:[70,'tender','Brass button, anchor on it? My dad’s. It’s been on four coats so far. I’m under orders to make it five.'],
 sew:[68,'warm','I’ll take it over. Leave the sleeve where it is.'],
 two:[68,'plain','There’s an envelope of seeds pinned to a board. A line of tide marks on the flap.'],
 garden:[70,'warm','Mrs Price puts a seed in every time a boat comes alongside. The screws stir the mud. You get a warm patch by the glass for an hour.'],
 count:[68,'quiet','All that fresh soil. Not a seed in it.'],
 three:[68,'quiet','Two reels. Somebody’s cut a little window in the lid so you can see the tape running with the case shut.'],
 window:[70,'warm','Iris did it with a hot knife. I’d told her there were two little men inside changing the reels.'],
 tapeFirst:[68,'curious','Two pickup slips. Same minute, different moorings. Let’s see who was keeping time in Six.'],
 tapeLast:[68,'guarded','West Pier and Tide House. Eleven miles apart. Now I’ve got the sounds that go with the times.'],
 four:[68,'quiet','There’s a brass foot in a pair of tiny boots. A bit of folded paper wedged under the heel.'],
 cobbler:[70,'plain','Price does the soles for the boat crews. Turn it round, you’ll see the old rates.'],
 heel:[68,'curious','A boot ticket. Left heel, air pocket. E. Ward. You brought it in the day after the recording.'],
 five:[68,'warm','Bread tins. Recipe’s been crossed out and started over. The last one says heat for six minutes, motor running.'],
 baker:[70,'dry','Takes a brave woman to bake a loaf on a ferry engine. We used to queue for the burnt end.'],
 quay:[68,'plain','There’s a number for the engine room on the back. You can still read the last four digits through the flour.'],
 six:[68,'plain','The clock’s stopped at three seventeen. There’s a note on the case. Leave the battery out till they’ve been.'],
 ledger:[70,'guarded','Six of us signed for a boat. That’s the time they say we got on. We waited till we could see the writing on the opposite bank.'],
 bookFirst:[68,'quiet','Boat Nine. Picked up six here and one at West Pier. Both at three seventeen. I want to hear those receipts.'],
 bookLast:[68,'quiet','Boat Nine. Both pickups at three seventeen. One hull can’t be in two places.'],
 onTime:[70,'guarded','My receipt on the left. The one from my daughter on the right. Wind hers forward till you can hear my boot just once.'],
 seam:[68,'curious','Two knocks. A long breath of steam. Then the squeak, just as the steam dies. Even the clock behind it keeps time.'],
 shoe:[68,'guarded','Same bad heel on both slips. I’ve got your repair ticket. You couldn’t make that noise again if you wanted to.'],
 blank:[68,'quiet','It’s the same stretch of tape. What did you make it for?'],
 original:[70,'shaken','A practice boat. They bought four seconds off me for the families to hear in the hall. Let the little ones get used to the noise.'],
 paid:[70,'quiet','I still get a penny every time somebody plays it. We had a good winter. I put a roof on the shed.'],
 pause:[68,'guarded','How good a winter?'],
 roof:[70,'quiet','It’s a good roof, Eli.'],
 roots:[68,'quiet','There wasn’t a single seed in that tray. Whatever’s making the hot water, the boat didn’t come here.'],
 hot:[70,'plain','The wash starts when the office issues a receipt. Doesn’t matter where the boat is. The hot line runs all the way back here.'],
 call:[70,'quiet','That’s my daughter on the set. She doesn’t know you’re here.'],
 kept:[70,'tender','Iris? He took his thumb off it just where I asked. You’ve got the two of us.'],
 direct:[68,'quiet','Iris Ward? I’m Eli. We stopped at the door. I’d like to know what’s after it.'],
 voice:[71,'guarded','Dad, did you put the kettle on?'],
 tea:[70,'quiet','You can hear that from out there?'],
 click:[71,'tender','I can hear the lid. Put a spoon across it, will you? I’m trying to talk to you.'],
 quietLid:[71,'tender','There. I can hear you breathing again. I used to fall asleep to that, sitting on your feet on the way home.'],
 child:[71,'plain','That’s me after the door. I was eight. He said I could call the passengers if I stood on the case.'],
 secret:[71,'hurt','I asked him to keep it back because the last thing I say is, “Did I do it right?” I can’t stand how much I wanted him to say yes.'],
 reply:[70,'hurt','I did say yes.'],
 cut:[71,'quiet','I know. I cut it off too soon. I’ve listened to myself ask you that for twenty years.'],
 cover:[71,'quiet','My copy runs four seconds. His has both our names on the end. Without that, all I’ve got is two doors that sound alike.'],
 job:[71,'guarded','I work the midnight launch. That other slip has my crew number. I want to put my name to it before somebody comes and asks.'],
 send:[68,'plain','Who gets the recording if we send it?'],
 witness:[68,'quiet','I gave you my word, Ellis. I can keep my hands off the switch. I can’t make the decision for her.'],
 straight:[71,'warm','Thanks for asking me yourself. Dad was trying to save me a bad morning. He’s used to doing it in my sleep.'],
 public:[71,'plain','Harbour court. The whole strip goes on the public line. They’ll have to bring a crew out here tonight to take a fresh count.'],
 private:[70,'guarded','Or I can pull the master from the sound library. The boats go back to paper in the morning. They won’t have to play her bit.'],
 debt:[71,'urgent','They’ll leave all seven passengers marked as delivered tonight. And if Dad pulls his work, that’s his winter money gone.'],
 berthBell:[14,'hurt','I made up six places in the café. I told them it was for one night.'],
 berthDrain:[14,'guarded','I’ve got six suppers covered tonight. Nobody knows who’s meant to be here tomorrow.'],
 crewBell:[1,'hurt','I left them in the crew room. We’ve got a shift coming in at six. Where do they go then?'],
 crewDrain:[1,'guarded','They’re back in their own beds. If they ring for a boat tonight, it’ll say it already came.'],
 line:[68,'plain','There’s a direct number for the engine room on a bread recipe in Five. Could we reach a person there?'],
 cost:[71,'guarded','Yes. I can take Nine off the line and bring her round by hand. That leaves the west crossing without a boat until dawn.'],
 choose:[71,'quiet','You’ve got my permission to play the whole thing. Dad? Can you stay?'],
 stay:[70,'tender','I’ve got you right here, love. I’ve got both hands on the set.'],
 court:[68,'plain','Send the full strip. Put my name on it as the second listener. I’m staying here for the count.'],
 withdraw:[68,'quiet','Take the master back, Ellis. I’ll cover the first watch. Give me the list of names.'],
 boat:[68,'urgent','Ring the engine room. I’ll take the west crossing on the radio. Bring her in slow.'],
 countBack:[71,'shaken','Court has it. I can see two yellow coats coming down the stairs. They’re counting all the way from the top.'],
 loss:[70,'tender','They took my name off the catalogue. First time I’ve been able to hear that squeak without wondering what it pays.'],
 inbound:[71,'plain','Nine is under my hand. West Pier wants to know what I’ve done with their boat. I gave them your name.'],
 tick:[70,'quiet','Wait. Leave the set open a second. There’s something I never got on tape.'],
 yes:[70,'tender','You did it right, Iris. I was so proud I put the wrong end of the microphone up to my mouth.'],
 smile:[71,'warm','I thought you were kissing it.'],
 buttonEnd:[70,'warm','Got that button? I’ll put it in the post. There’s a small person at West Pier about to get her first proper coat.'],
 courtCoda:[70,'guarded','They’ve got me down as a passenger again. In pencil, this time. I watched him write it.'],
 watchCoda:[70,'quiet','That chair by the rail is yours till two. Wake me at ten to. I’ll want a minute to find the good boot.'],
 boatCoda:[70,'warm','There’s a wake under the bridge. Mrs Price has gone to get a seed.'],
 spoonBack:[71,'warm','Eli? That blue cup with the crack by the handle is mine. Have your tea in it.'],
 end:[71,'guarded','Eli, I’ve found the seventh name. You’ll want to see where they put the bed. Can you meet me on the west side?']
}


const cues50=Object.fromEntries(Object.entries(raw50).map(([at,[actor,emotion,text]])=>
 [at,{at,actor,emotion,text,speaker:cast50[actor]}]))
export const script50=()=>Object.values(cues50)


// A tiny transcript of choices and visits is enough to verify any saved
// moment. Never roll chances or rebuild someone's history on a revisit.
const rooms50={
 flat1:['one','button','sew'],flat2:['two','garden','count'],
 flat3:['three','window','tape'],flat4:['four','cobbler','heel'],
 flat5:['five','baker','quay'],flat6:['six','ledger','book']
}
const effects50={
 court:'Harbour count in progress · Statement on the public line',
 withdraw:'Paper manifest at dawn · Eli has the first watch',
 boat:'Nine is on her way · West Pier service suspended'
}
export function first50(prior){
 if(!prior?.done||!['mika','tomas'].includes(prior.guide)||!['bell','drain'].includes(prior.choice))return null
 return {guide:prior.guide,choice:prior.choice,place:'ellis',at:prior.choice==='bell'?'bridgeBell':'bridgeDrain',
  promise:null,spoon:false,visited:'',fixed:0,verdict:null,done:false,offset:0,mix:'both'}
}
export function line50(a){return a&&Object.hasOwn(cues50,a.at)?cues50[a.at]:null}
export const outcome50=a=>a?.done?effects50[a.verdict]:''
const options50=(a)=>[3,6,1,2,4,5].filter(n=>!a.visited.includes(n)).map(n=>'flat'+n)
const ready50=a=>a.visited.includes(3)&&a.visited.includes(6)
export function leads50(a){
 if(!a)return ['ellis']
 if(a.at!=='hunt')return [a.place]
 const list=options50(a)
 if(ready50(a)&&!a.done)list.unshift('ellis')
 return list
}
function enter50(a,id){
 if(a.at!=='hunt'||!leads50(a).includes(id))return false
 a.place=id
 if(id==='ellis'){a.at='onTime';a.fixed=a.visited.length}
 else a.at=rooms50[id][0]
 return true
}
function route50(a){
 const wet=a.choice==='drain',m=a.guide==='mika',visited=a.visited.slice(0,a.fixed)
 const start=[wet?'bridgeDrain':'bridgeBell',wet?'eliDrain':'eliBell','boot','stop','still','rewind','name',
  m?'mIntro':'tIntro','rinse','where','home','iris','ask','terms','book']
 if(a.promise)start.push(a.promise,a.promise==='tell'?'promise':'wary','rooms')
 if(!a.fixed)return start
 const list=['onTime','tune','seam',visited.includes(4)&&'shoe','blank','original','paid','pause','roof',
  visited.includes(2)&&'roots','hot','call',a.promise==='tell'?'kept':'direct','voice','tea','click',a.spoon&&'quietLid','child',
  'secret','reply','cut','cover','job','send',a.promise==='tell'?'witness':'straight','public','private','debt',
  (m?'berth':'crew')+(wet?'Drain':'Bell'),visited.includes(5)&&'line',visited.includes(5)&&'cost','choose','stay']
 if(a.verdict)list.push(a.verdict,({court:'countBack',withdraw:'loss',boat:'inbound'})[a.verdict],
  'tick','yes','smile',visited.includes(1)&&'buttonEnd',({court:'courtCoda',withdraw:'watchCoda',boat:'boatCoda'})[a.verdict],a.spoon&&'spoonBack','end')
 return list.filter(Boolean)
}
function visit50(a){
 const v=rooms50[a.place].slice()
 if(a.place==='flat3')v[2]=a.visited.includes(6)?'tapeLast':'tapeFirst'
 if(a.place==='flat6')v[2]=a.visited.includes(3)?'bookLast':'bookFirst'
 return v
}
const prompts50={
 boot:'Walk two steps. Stop.',home:'Listen to the receipt.',iris:'Ask about the second slip.',
 rooms:'Look inside the six homes.',one:'Check the thread.',three:'Open the recorder.',
 four:'Lift the heel.',five:'Turn the recipe over.',six:'Check the last page.',
 sew:'Pocket the button.',count:'Put the packet back.',tapeLast:'Take the tape.',
 tapeFirst:'Take the tape.',heel:'Keep the repair ticket.',quay:'Copy the number.',
 bookFirst:'Take the book.',bookLast:'Take the book.',call:'Answer the call.',
 tick:'Leave the line open.',end:'Keep the West Pier address.'
}
function choices50(a){
 const at=a.at,option=(label,to)=>({label,to})
 if(at==='hunt')return []
 if(at==='click')return [option('Listen','child'),option('Rest the spoon across the lid.','quietLid')]
 if(at==='book')return [option('Promise to stop at the door.','tell'),option('Ask Iris yourself.','honest')]
 if(at==='onTime')return [option('Compare both receipts.','tune'),option('Check the rooms again.','hunt')]
 if(at==='tune')return a.offset===5?[option('Keep this alignment.','seam')]:[]
 if(at==='stay'){
  const opts=[option('File the full tape.','court'),option('Withdraw the master.','withdraw')]
  if(a.visited.slice(0,a.fixed).includes(5))opts.push(option('Call the engine room.','boat'))
  return opts
 }
 const seq=a.place==='ellis'?route50(a):visit50(a),i=seq.indexOf(at)
 return i<0?[]:[option(prompts50[at]||'Listen',seq[i+1]||'hunt')]
}
function advance50(a,next){
 if(a.at==='click')a.spoon=next==='quietLid'
 if(a.at==='book')a.promise=next
 if(a.at==='stay')a.verdict=next
 if(a.at==='end')a.done=true
 if(a.at==='onTime'&&next==='hunt')a.fixed=0
 if(next==='hunt'){
  if(a.place.startsWith('flat'))a.visited+=a.place.slice(-1)
  a.place='hunt'
 }
 a.at=next
}
export function valid50(a){
 if(!a||typeof a!=='object'||Array.isArray(a)||typeof a.at!=='string'||typeof a.place!=='string'||
  typeof a.visited!=='string'||!/^[1-6]{0,6}$/.test(a.visited)||new Set(a.visited).size!==a.visited.length||
  !Number.isInteger(a.fixed)||a.fixed<0||a.fixed>a.visited.length||!Number.isInteger(a.offset)||a.offset<0||
  a.offset>8||!['left','right','both'].includes(a.mix)||typeof a.done!=='boolean')return false
 const p=first50({done:true,choice:a.choice,guide:a.guide})
 if(!p)return false
 for(let step=0;step<110;step++){
  if(p.at==='tune'){p.offset=a.offset;p.mix=a.mix}
  if(p.at===a.at&&p.visited===a.visited&&p.done===a.done)return Object.keys(p).every(k=>p[k]===a[k])
  if(p.at==='hunt'){
   const next=p.visited.length===a.fixed&&a.fixed&&!p.done?'ellis':
    p.visited.length<a.visited.length?'flat'+a.visited[p.visited.length]:a.place
   if(!enter50(p,next))return false
  }else{
   const options=choices50(p)
   const next=p.at==='book'?a.promise:p.at==='click'&&a.spoon?'quietLid':p.at==='stay'?a.verdict:options[0]?.to
   if(!next||!options.some(x=>x.to===next))return false
   advance50(p,next)
  }
 }
 return false
}
export const actions50=a=>a?choices50(a):[]
export function start50(a,id){return valid50(a)&&enter50(a,id)}
export function act50(a,i){
 if(!Number.isInteger(i)||i<0||!valid50(a))return false
 const step=choices50(a)[i]
 if(!step)return false
 advance50(a,step.to)
 return true
}
export function tune50(a,command){
 if(a?.at!=='tune'||!valid50(a))return false
 if(['left','right','both'].includes(command))a.mix=command
 else if(command==='align')a.offset=5
 else if(command===1||command===-1)a.offset=Math.max(0,Math.min(8,a.offset+command))
 else return false
 return true
}
