// Salt Bend · Route 07 from Station Six. Playable on a first visit.
// A phase is a piece of physical action, often shared by several spoken cues.
// No reflex test. The decision waits for the player and survives a save.
const people48={1:'Tomas Vega',14:'Mika Frost',67:'Lou Mercer',68:'Eli'}
const voices48={
 first:[68,'quiet','First coach to North Apron. I’m usually on the kerb watching it leave.'],
 call:[67,'warm','Two rings, like I said. Is that a bus? I was rather looking forward to hearing your kitchen tap.'],
 pickUp:[68,'warm','First one out. I’ve got a window that rattles, if that’ll do.'],
 bench:[68,'warm','I met Lou under the awning. She made me try both ends of the bench before she let me on.'],
 once:[68,'quiet','I said I couldn’t promise another morning. I still looked for her.'],
 tray:[14,'dry','Eli. It’s Mika, from the Last Cup. Could you take one end of this? I’ve already worn a breakfast today.'],
 window:[68,'curious','There’s a man in an ambulance waving a fork at you.'],
 ramp:[68,'curious','Who scratched all these names on the lift rail?'],
 fork:[14,'warm','That’s Tomas Vega. Drives for the clinic. I told him if he lost another fork he’d have to eat with his hands.'],
 names:[14,'plain','Five regulars at the café. They used to have to book the lift a day ahead. They’ve had their names on it ever since.'],
 driver:[14,'warm','See the clinic van? Tomas Vega. He used to give them a lift. One at a time. First one had to leave home at three.'],
 breakfast:[14,'warm','Two eggs for Tomas. Toast. That little dish is for the salt. Pass it here.'],
 kit:[68,'warm','Last person to buy me supper paid out of a biscuit tin. Six trays of spoons he had to dry for that.'],
 share:[68,'warm','I went halves on a bowl of stew with a little boy. He wanted to know which half was mine.'],
 eli:[68,'warm','I paid for my own supper the other night. Hurt my host’s feelings. He’d been saving up.'],
 food:[14,'dry','Bring him in for breakfast. Tell him he can order for both of you. Let’s see how much jam you can eat.'],
 drawing:[14,'quiet','Tomas used to wet his finger and draw the way home in that salt. For people coming off nights.'],
 wrong:[14,'wry','For a whole year he got the bend outside the clinic wrong. He drove it twice a day.'],
 road:[68,'guarded','Wait. Look at the road. The little brass studs.'],
 missing:[14,'curious','The city’s pulling them up. Right across the crossing. How’s the gate going to see us?'],
 marks:[68,'quiet','Two close together by the drain. I could find those holes in the dark.'],
 admit:[68,'guarded','I took those two out myself once. I put them back.'],
 later:[68,'urgent','Those are the eyes on the flood gate. Can you get through to Tomas?'],
 caught:[14,'hurt','Were you on the crew that came round taking pictures of our doors? Here. Take the radio.'],
 signal:[14,'urgent','He leaves the cab radio on. Here. Squeeze the side.'],
 bell:[68,'urgent','Tomas. Eli on the seven. Are the red lights on at your end?'],
 sweep:[1,'urgent','No lights. Hang on. The gate’s coming up!'],
 stepLine:[1,'urgent','The cable’s caught my back step. It’s pulling me off the quay!'],
 empty:[14,'urgent','Tomas! Is there anybody in the back?'],
 alone:[1,'urgent','Just me. I can’t get this door open. I’m right up against the rail.'],
 warnCab:[68,'urgent','Tell the driver to stay level with him. I need the side door alongside his back wheel.'],
 warnVan:[68,'urgent','Tomas, stay with me. Tell me what you can see out your window.'],
 alongside:[14,'urgent','Driver says he can hold us here a few seconds. Get that strap round you before you open up.'],
 rail:[1,'urgent','I can see down between the bars. There’s a boat under my feet.'],
 harness:[14,'urgent','We’re alongside. Give me the strap. Let me get it round you.'],
 latch:[14,'urgent','You’re clipped in. That little step outside is about as wide as your shoe.'],
 out:[68,'urgent','I’m on it. Keep the door clear.'],
 foot:[14,'urgent','Mind your foot! The step on the van’s starting to peel away.'],
 eye:[68,'urgent','There’s a hook under the coach. I can hold him by his axle till the step tears off. It’ll bend the axle.'],
 lift:[14,'urgent','Or drop our lift under the cable. The wire’ll ride up it and slip clear of his step. It’ll take our lift with it.'],
 costVan:[1,'urgent','It’s Mercy’s only van. I’ve got patients waiting across the river.'],
 costRamp:[14,'urgent','Five people in chairs need this lift to get to work. They’re waiting round the corner.'],
 rescue:[68,'urgent','I can only reach one.'],
 axleHit:[14,'urgent','Hold on! The step’s come off. His back wheel’s turning sideways.'],
 rampHit:[1,'urgent','It’s clear! Get your feet in. There goes the platform.'],
 hand:[14,'urgent','Eli, give me your hand. The other one.'],
 answer:[68,'shaken','I’ve got you. You can let go of my collar now.'],
 voice:[14,'shaken','Tomas? I want to hear you say something. Anything.'],
 axleAfter:[1,'shaken','My hands won’t stop. I can’t even pick up my fork.'],
 rampAfter:[1,'shaken','I can see you in the mirror. Could you just stay there a minute?'],
 cabThanks:[1,'shaken','Tell your driver he got so close I could read the time on his watch. Tell him it’s slow.'],
 vanThanks:[1,'shaken','Thanks for asking me what I could see. I’d shut my eyes.'],
 axleLoss:[1,'hurt','Axle’s folded up. They pay me for the miles I do. I’m going to be walking a good long way for nothing.'],
 rampLoss:[14,'hurt','I told them I’d come on the first bus so they’d know where to get on. Now I get to tell them why they can’t.'],
 axleMika:[14,'quiet','I’ll take the calls at the café. You give me a list of anybody who can’t wait for a visit.'],
 rampTomas:[1,'quiet','I’ll run them up in the van. One seat. Five trips. Could you ring those patients for me?'],
 liftDebt:[14,'hurt','You saw the names on that rail. I’ll need you there when I tell them.'],
 wheelDebt:[1,'hurt','There’s a little girl waits for me out on the step in her good shoes. I’ll have to ring her mother.'],
 story:[14,'guarded','You said you took those studs out. I’d like the rest of that sentence.'],
 dodge:[14,'guarded','You knew exactly where the hook was. How many times have you been under one of these?'],
 job:[68,'quiet','I laid the studs for the city. We fitted the rescue gear on the buses, too. They gave us one week to do the whole bank.'],
 track:[68,'guarded','The survey van followed the brass. Photographed every door. If you’d taken in more people than you had beds for, they’d close you down.'],
 door:[14,'guarded','We had camp beds the length of our hall. Tide House. Three B.'],
 elbow:[68,'hurt','I moved two studs. Made the van miss the turn to your door. I put them back before it got light.'],
 bed:[68,'quiet','You had a bed beside the cupboard with one leg up on a book. I slept in it for nine nights.'],
 why:[14,'hurt','I used to hear somebody get up to let the others in. Bare feet on the lino. That was you.'],
 earlyTruth:[14,'quiet','All that time I was trying to catch you at breakfast. Just to ask how you liked your eggs.'],
 lateTruth:[14,'hurt','I’d have held on to you just the same, you know. Even if you’d told me.'],
 wall:[1,'guarded','That bend’s blue on the city map. Says I’ve just driven thirty yards through water.'],
 public:[68,'quiet','On a public street the gate has to give you three minutes to get clear. Call it water and it goes straight up.'],
 gain:[14,'guarded','Three more minutes with the gate shut. That’s how they keep the clinic dry without building up the wall.'],
 fault:[68,'hurt','I gave them the turn. Somebody came back this morning and took out the rest.'],
 salt:[14,'quiet','Give me the salt. There’s enough in the corner. Put your finger where the clinic is.'],
 line:[68,'quiet','Round the wall. Past the laundry. That’s where I turned the van.'],
 second:[1,'guarded','Go on the other side of the wall. There’s a stair down from the loading bay. I used to carry people up it.'],
 across:[68,'curious','That’s the bend you drew at the café. I thought you said you’d got it wrong.'],
 tide:[1,'quiet','I thought I had. Then I saw the street down there. Runs right under this one. Those people were going home the way I drew it.'],
 keys:[14,'guarded','There’s an iron door at the bottom. My kitchen key used to fit it. I was told it opened onto the water.'],
 lower:[68,'quiet','A street under the quay. Do people still live down there?'],
 question:[1,'quiet','There’s a woman down there. Never saw her face. Eight months I took her breakfast. Two eggs. Toast.'],
 knock:[14,'curious','That was your order. I kept it on the till all that time. I thought it meant you might be coming back.'],
 order:[1,'quiet','I’m sorry, Mika. Every morning she’d leave a clean plate outside the door. This morning there were six.'],
 offer:[14,'guarded','We’re coming in to North Apron. Who do you want beside you when you go down those stairs?'],
 withMika:[68,'quiet','You. If you’ve still got that key.'],
 withTomas:[68,'quiet','Tomas. I’d like to see where he put his feet.'],
 owedMika:[14,'plain','After we’ve found a way into work for all five of them. You’re coming with me for that bit too.'],
 owedTomas:[1,'plain','You can come on my rounds. One of us can carry the bag, the other one can knock.'],
 meetMika:[14,'tender','It’s on a string inside my coat. I used to think I’d feel it go if I got too far from home.'],
 meetTomas:[1,'warm','Wait for me by the loading bay. Bring a clean dish. I want to see if I can draw the rest of it.']
}

// Phase entries are stable animation hooks. The cue and action data are
// separate so selecting a branch cannot mutate a future line or a saved state.
const phases48={
 board:['board','pickUp'],
 ride:['tray','window','ramp','fork','names','driver','breakfast','meal','food','drawing','wrong'],
 bend:['road','missing','marks','admit','later','caught','signal','bell'],
 snag:['sweep','stepLine','empty','alone','warnCab','warnVan','alongside','rail','harness'],
 step:['latch','out','foot'],
 strain:['eye','lift','costVan','costRamp','rescue'],
 impact:['hit'],
 clear:['hand','answer','voice','after','steady','loss','response','debt','disclose','job','track','door','elbow','bed','why','truth',
  'wall','public','gain','fault','salt','line','second','across','tide','keys','lower','question','knock','order'],
 apron:['offer','guide','end']
}
const stage48=Object.fromEntries(Object.entries(phases48).flatMap(([phase,list])=>list.map(id=>[id,phase])))
const spoken48=Object.fromEntries(Object.entries(voices48).map(([id,[actor,emotion,text]])=>
 [id,Object.freeze({id,speaker:people48[actor],actor,emotion,text})]))
const script48=()=>Object.values(spoken48)
const promises48=['call','bench','once'],plates48=['kit','share','eli']
function init48(future,meal){
 return {at:'board',phase:'board',future,meal,view:null,shared:null,warn:null,rescue:null,guide:null,done:false}
}
function first48(d){
 const seat=d?.standby47,meal=d?.supper45
 return init48(seat?.at==='end'&&promises48.includes(seat.future)?seat.future:null,
  meal?.done===true&&plates48.includes(meal.pay)?meal.pay:null)
}
function line48(b){
 if(!b||!Object.hasOwn(stage48,b.at))return null
 const axle=b.rescue==='axle'
 let id=b.at,caption='',thought=false
 switch(b.at){
  case 'board':
   id=b.future||'first'
   thought=id!=='call'
   caption='Station Six · 07 to North Apron'+(id==='call'?' · Two rings':'')
   break
  case 'tray':caption='A breakfast tray slides across the seat.';break
  case 'meal':id=b.meal;break
  case 'missing':caption='Salt Bend · The brass crossing studs are coming out.';break
  case 'marks':thought=true;break
  case 'bell':caption='Coach radio · Mercy van 31';break
  case 'sweep':caption='The gate rises without its warning lights.';break
  case 'stepLine':caption='A moving steel cable snags the van’s rear step.';break
  case 'alone':caption='The driver’s side grinds against the quay rail.';break
  case 'latch':caption='The coach creeps alongside. Your safety strap holds.';break
  case 'out':caption='Outside the moving coach · One hand on the rail';break
  case 'eye':caption='Hook the axle · Keep the wheelchair lift. Disable the ambulance.';break
  case 'lift':caption='Divert the cable · Keep the ambulance. Lose the wheelchair lift.';break
  case 'rescue':caption='Both save Tomas. The clinic needs its van. Five passengers need the lift.';thought=true;break
  case 'hit':
   id=axle?'axleHit':'rampHit'
   caption=axle?'The hook holds. The rear step tears free and the axle buckles.':
    'The cable rides over the lift, tearing it from the coach.'
   break
  case 'hand':caption='The van stops short of the water.';break
  case 'after':id=axle?'axleAfter':'rampAfter';break
  case 'steady':id=b.warn==='cab'?'cabThanks':'vanThanks';break
  case 'loss':id=axle?'axleLoss':'rampLoss';break
  case 'response':id=axle?'axleMika':'rampTomas';break
  case 'debt':id=axle?'wheelDebt':'liftDebt';break
  case 'disclose':id=b.shared?'story':'dodge';break
  case 'truth':id=b.shared?'earlyTruth':'lateTruth';break
  case 'salt':caption='The breakfast tray · Salt caught in the rim';break
  case 'line':caption='Eli traces the survey route around the clinic.';break
  case 'second':caption='Tomas is still on the radio.';break
  case 'across':caption='Two bends, one above the other.';break
  case 'offer':caption='North Apron · The lower street';break
  case 'guide':id=b.guide==='mika'?'withMika':'withTomas';break
  case 'end':
   id=b.guide==='mika'?(axle?'meetMika':'owedMika'):(axle?'owedTomas':'meetTomas')
   caption='North Apron · '+(axle?'Van 31 out of service':'Lift out of service')+' · '+(b.guide==='mika'?'Mika':'Tomas')+' will come.'
   break
 }
 return {...spoken48[id],caption,thought}
}
const next48={
 pickUp:'tray',window:'fork',ramp:'names',fork:'breakfast',names:'driver',driver:'breakfast',
 meal:'food',food:'drawing',drawing:'wrong',road:'missing',missing:'marks',
 admit:'caught',later:'signal',bell:'sweep',sweep:'stepLine',stepLine:'empty',empty:'alone',
 warnCab:'alongside',warnVan:'rail',rail:'harness',out:'foot',eye:'lift',lift:'costVan',costVan:'costRamp',
 costRamp:'rescue',answer:'voice',voice:'after',after:'steady',steady:'loss',loss:'response',
 disclose:'job',job:'track',track:'door',door:'elbow',elbow:'bed',bed:'why',why:'truth',
 truth:'wall',wall:'public',public:'gain',gain:'fault',second:'across',across:'tide',
 tide:'keys',keys:'lower',lower:'question',question:'knock',knock:'order'
}
function actions48(b){
 if(!b||!Object.hasOwn(stage48,b.at))return []
 const move=(label,to,data)=>({label,to,...(data?{data}:{})})
 const one=(to,label='Listen',data)=>[move(label,to,data)]
 switch(b.at){
  case 'board':return b.future==='call'?one('pickUp','Answer Lou'):one('tray','Take the first coach')
  case 'tray':return [
   move('Take the tray by the window.','window',{view:'window'}),
   move('Steady it beside the lift.','ramp',{view:'ramp'})]
  case 'breakfast':return b.meal?one('meal','Tell her about Kit.'):one('drawing','Pass her the salt.')
  case 'wrong':return one('road','Compare the bend with the street.')
  case 'marks':return [move('Tell Mika what you did.','admit',{shared:true}),
   move('Warn her about the gate first.','later',{shared:false})]
  case 'caught':case 'signal':return one('bell','Call the clinic van.')
  case 'alone':return [move('Get the coach alongside.','warnCab',{warn:'cab'}),
   move('Keep Tomas talking.','warnVan',{warn:'van'})]
  case 'alongside':case 'harness':return one('latch','Clip into the safety strap.')
  case 'latch':return one('out','Step outside the moving coach.')
  case 'foot':return one('eye','Reach beneath the step.')
  case 'rescue':return [
   move('Hook the axle · Lose the ambulance','hit',{rescue:'axle'}),
   move('Drop the lift · Lose wheelchair access','hit',{rescue:'ramp'})]
  case 'hit':return one('hand','Reach back for Mika.')
  case 'hand':return one('answer','Climb back inside.')
  case 'response':return one(b.rescue==='axle'||b.view==='ramp'?'debt':'disclose','Stay on the line.')
  case 'debt':return one('disclose','Stay with them.')
  case 'fault':return one('salt','Pick up the breakfast tray.')
  case 'salt':return one('line','Trace the missing turn in salt.')
  case 'line':return one('second','Ask Tomas for his route.')
  case 'order':return one('offer','Look up at North Apron.')
  case 'offer':return [
   move('Ask Mika to bring her key.','guide',{guide:'mika'}),
   move('Ask Tomas to show the route.','guide',{guide:'tomas'})]
  case 'guide':return one('end','Hear their answer.',{done:true})
  default:return next48[b.at]?one(next48[b.at]):[]
 }
}
function follow48(b,a){Object.assign(b,a.data||{});b.at=a.to;b.phase=stage48[b.at]}
function valid48(b){
 if(!b||typeof b!=='object'||Array.isArray(b)||
   b.future!==null&&!promises48.includes(b.future)||b.meal!==null&&!plates48.includes(b.meal)||
   typeof b.at!=='string'||!Object.hasOwn(stage48,b.at)||stage48[b.at]!==b.phase)return false
 const state=init48(b.future,b.meal)
 // All choices have a single lasting field. Reconstruct the route instead
 // of trusting stand-alone rescue flags, encounter phases or stale objectives.
 for(let i=0;i<96;i++){
  if(state.at===b.at)return Object.keys(state).every(k=>b[k]===state[k])
  const a=actions48(state).find(a=>!a.data||Object.keys(a.data).every(k=>b[k]===a.data[k]))
  if(!a)return false
  follow48(state,a)
 }
 return false
}
function act48(b,index){
 if(!Number.isInteger(index)||index<0||!valid48(b))return false
 const a=actions48(b)[index]
 if(!a)return false
 follow48(b,a)
 return true
}
export {first48,valid48,act48,line48,actions48,script48}
