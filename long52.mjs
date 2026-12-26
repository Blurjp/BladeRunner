// The Long Ring. Keep a short list of decisions so a saved case can be
// reconstructed against the exact statement the player signed in Seven.
const names={68:'Eli',71:'Iris Ward',72:'Ruth Bell',73:'Eddie Bell',74:'Nell Price',75:'June Price',14:'Mika Frost',1:'Tomas Vega'}
const lines={
 // A hand in the doorway
 door:[73,'wry','Other side of the desk, please. You’re standing on the bit that tips me out of my chair.'],
 chair:[73,'warm','Kit says you pulled up a chair. It folds if you put your elbows on your knees. I should have said.'],
 lamp:[73,'quiet','I know your voice. You left the lamp switch for Kit. She’s put her name on it, in jam.'],
 first:[68,'quiet','I was in Seven. I’ve got something of yours.'],
 open:[73,'plain','I’ve got eleven minutes to catch the yard tram. If you hear a bell behind me, get my coat.'],
 quiet:[73,'quiet','Ruth wants to know if I’ve got the number at East Lodge. I wrote it on the bottom of a cup.'],
 relief:[73,'warm','I told Ruth I’d sleep like a king on that second cot. Legs go on the chair. Chair goes on a book.'],
 number:[68,'curious','Thirty-six, ten, eight. How long has that been ringing?'],
 source:[73,'guarded','Can I see what it’s written on?'],
 show:[68,'plain','Here. You’re missing an ace.'],
 fold:[68,'guarded','Let me read it to you again.'],
 child:[73,'tender','See that little crease? You’re supposed to lose with that card. She bends it so I can see her coming.'],
 spare:[73,'wry','That’s all right. I’ve got three more just like it in my sock drawer.'],
 wife:[73,'hurt','I used to come in at six, put my ring down here and work till the mark wore off my finger.'],
 marry:[73,'quiet','The day we split up, I came to work without it. Hand felt so light I couldn’t plug a lead in.'],
 ask:[68,'quiet','Ruth sent me.'],
 trace:[73,'guarded','Every morning for eighty-three mornings. Same minute, same number. Works call it a fault.'],
 jack:[73,'work','The little lead gets you one end. The long one gets you the line. Try Local first, then Outside.'],
 draw:[73,'work','Local tells you where the bell is. Outside tells you who put a finger in the dial. Don’t touch Record by accident.'],
 // The flower shop
 slip:[68,'curious','One dahlia. Eight Orchard Rise. Hold for June. Somebody’s gone over the date eighty-three times.'],
 stem:[74,'dry','Don’t put it back in with the others. It’ll get sold.'],
 counter:[68,'curious','Where are you?'],
 boiler:[74,'wry','Down in the boiler room. I can see your sleeve on the little screen. Nell Price. What can I get you?'],
 earlyShop:[74,'dry','Oh. You’re the one who rang my counter bell. I’ve still got wet feet from running up here.'],
 order:[68,'plain','A delivery date. For June.'],
 dated:[74,'quiet','That’s my daughter. I put one by for her every day and every night I throw it away.'],
 keep:[68,'quiet','Could I put today’s in water?'],
 price:[68,'curious','How much to have one sent up there?'],
 glass:[74,'warm','See the cloudy glass? Fill it halfway. She likes them cut short so she can see who’s sitting opposite.'],
 closed:[74,'guarded','The lift at Orchard Rise is the last way up. They’re taking the motor out at dawn. No delivery after that.'],
 dirt:[74,'plain','She got that colour by putting pollen on with a little paintbrush. It used to be my lipstick brush.'],
 bulb:[74,'tired','If you find her, tell her it came through apricot this time. She’s been trying for nine years.'],
 // What is heard in the headset
 local:[68,'curious','I can hear it downstairs. The bell goes twice and stops.'],
 localKnown:[68,'quiet','That tinny bell. It’s right underneath us, on Nell’s counter.'],
 housed:[73,'work','Night Flowers. Always two rings. Nobody ever gets to the phone.'],
 outside:[68,'quiet','Cups on a saucer. Someone’s blowing on tea.'],
 breath:[75,'plain','Pass me that. No, the one without the handle. I need two hands for it.'],
 live:[73,'guarded','That’s the other end. Eight Orchard Rise. It’s been down as empty since the flood.'],
 proof:[68,'guarded','I’ve got the date strip. No voices. The number’s on it.'],
 ink:[73,'quiet','The top copy’s yours. The bottom one stays with the exchange. Every pair of hands it goes through can find that house.'],
 early:[74,'dry','Night Flowers. Oh, for goodness’ sake. I’m up to my ankles in water down here.'],
 wrongBell:[68,'quiet','Sorry. I was looking for the other end.'],
 june:[75,'guarded','I need you to say something so I know who I’m about to be rude to.'],
 introduce:[68,'plain','Eli. West Exchange. Are you all right up there?'],
 kettle:[75,'wry','Pretty good, till I heard the phone ring. Everyone in here is looking at me.'],
 tell:[68,'warm','Your mum’s got an apricot dahlia set aside for you.'],
 limit:[68,'guarded','I can keep this between the two of us.'],
 copy:[68,'guarded','I ran a date strip before I rang you. I can’t take it back.'],
 bloom:[75,'tender','Apricot? Right the way in to the middle? Oh, I wish I could see the middle.'],
 careful:[75,'quiet','All right. You can tell her how many of us are here. Don’t make me speak to her just yet.'],
 honest:[75,'hurt','Oh. Then you know what time to come and find us. Thanks for telling me.'],
 eleven:[75,'plain','There are eleven of us. We’ve got a nursery on the roof. Trees, mostly. Pears and plums for the new streets.'],
 plural:[68,'curious','Who’s we?'],
 list:[75,'warm','I’ve got a bricklayer, a midwife, two swimming teachers. You should see them put a splint on a branch.'],
 check:[75,'work','Go up on the roof and send the lamp test. I’ll show you where we are.'],
 // The roof. The lamp puzzle works silently too.
 wind:[68,'plain','There’s a strip of dry concrete here. Someone’s been standing in the same place night after night.'],
 habit:[73,'quiet','Footprints are mine. The small ones are Kit’s. She likes to come up here and blow on the lights.'],
 wink:[73,'warm','She said she blew one out. I looked across and the top floor of Orchard Rise had gone dark.'],
 answer:[68,'curious','Then it came on again?'],
 rooftest:[73,'work','Watch the little amber lamp. Send the same three flashes back to them.'],
 roofreply:[68,'quiet','Eleven windows. One after the other.'],
 birds:[73,'warm','Counted twelve the first time. There’s a pigeon in the end one. Switches the light on when he comes in.'],
 trees:[73,'quiet','They’ve got a whole orchard up there, in tubs. They all take turns with the kettle.'],
 motors:[73,'work','First shift’s coming for their lift motor. Stairs are under water all the way to the third floor.'],
 reason:[68,'guarded','And the call to the flower shop?'],
 two:[73,'quiet','I asked Nell about it once. She came up here with a pair of scissors and cut the button off my sleeve.'],
 wait:[73,'warm','Took her ten minutes to sew it back on. By then I’d forgotten the question.'],
 name:[73,'plain','See me at my desk before you do anything about that lift.'],
 // The mother and the connection that never bills a minute.
 returnShop:[74,'quiet','Did you see my girl?'],
 lamps:[68,'quiet','We counted eleven windows. She rings twice every morning. What does it mean?'],
 rings:[74,'plain','When she was small she’d go to the pool by herself. There was a phone at the stop. A call cost as much as the bus.'],
 agree:[74,'warm','So we had a deal. One ring for “I’m here.” Two for “Come and get me.”'],
 eighty:[68,'hurt','She’s been asking you to come and get her for eighty-three days?'],
 pocket:[74,'hurt','I thought so. First morning I packed a bag, took two buses and rowed the last half mile in a bath with a door on it.'],
 gate:[74,'quiet','She said, “Mum, you’re the one who’s got to get out.” She’d been ringing twice for me.'],
 boots:[74,'tired','My bed’s in the stockroom. The water’s up to the second shelf. She can see the tide marks from her window.'],
 tellPrice:[75,'quiet','She sent me a photo of a glass with one stem in it, just so I could see how short you cut it.'],
 cover:[73,'warm','And that paper you wouldn’t show me? You were right. Keep her name out of my book.'],
 school:[73,'quiet','I’ve got to tell Kit I let a stranger see her card. She’ll still be asking me about that when she’s twenty.'],
 choose:[74,'guarded','I signed the place empty after the flood. Took the clearance money. Paid the bond on this shop. I didn’t tell her.'],
 rose:[68,'quiet','Will you let me tell her?'],
 truth:[74,'quiet','Yes. Tell her about the money before you tell her what I’m offering.'],
 lease:[74,'work','I’ve got one night licence. I can move it from this shop to their nursery. Then Works has to leave the lift alone.'],
 sleep:[74,'warm','You know how long it’s been since I had my tea while it was still hot?'],
 signal:[68,'quiet','I’ll ask her. I won’t put either of you on speaker.'],
 // Private offer. The clerk takes the signatures separately.
 consent:[75,'plain','I was waiting for you to ring back. Is she there?'],
 alone:[68,'quiet','It’s just me. Nell used the clearance money for the flower shop. She’s offering you the night licence.'],
 knew:[75,'tired','I know what she did with the money. It’s my signature under hers.'],
 under:[68,'curious','She thinks you don’t know.'],
 rent:[75,'hurt','I was going to leave too. I made it two floors down. Someone passed me a tray of seedlings and that was that.'],
 proofNews:[68,'guarded','I need to tell you something else. Your line number’s on file here now.'],
 sign:[75,'quiet','If you use that licence I’ll sign. She needs to know we can’t give it back. There’s no night trade left for her.'],
 want:[75,'tender','Would you ask if I can still come and sit there? I can bring the good cups this time.'],
 // Who pays for an extra night
 hush:[73,'quiet','You’ve got one slot on the morning order. Ferry, stay of removal, or a change of address.'],
 file:[73,'work','Clip that date strip to my report. We get forty-eight hours. Nell’s bond gets frozen while they look at her clearance claim.'],
 nofile:[73,'plain','For a stay I need a date strip. You can take one off the Local line. The address goes on file.'],
 ferry:[71,'work','I can take eleven on Wren if I leave the spare cells here. One bag each. They’ll have to leave the trees.'],
 extra:[71,'tired','That means I start my six nights early. I can do it. I’ll take coffee on the boat.'],
 breakfast:[73,'tired','If you put me on that crew I’ll miss the yard tram. Tell Kit to keep the little box of cereal for me.'],
 lodge:[71,'quiet','We’ll miss the last bus to East Lodge. I’ve got two dry coats. We can walk.'],
 official:[75,'guarded','Someone already played a woman’s voice in court this week. Keep mine off that desk.'],
 packet:[73,'plain','The office wants it in ink, now the master’s been pulled. I’ve got a pen.'],
 crossing:[71,'dry','And if anyone suggests taking Nine, tell them where I left her and what fell off.'],
 signed:[73,'work','Two signatures on the transfer. The nursery can stay open. Night Flowers has to close at sunset for good.'],
 missing:[73,'quiet','A transfer needs two signatures. Talk to Nell downstairs and ring the nursery from the Outside line.'],
 present:[73,'quiet','I’ll stay till you’ve made up your mind. There’s a tram every morning.'],
 stay:[68,'guarded','Pin the strip to your report. Forty-eight hours. Give them the whole of it.'],
 freeze:[74,'tired','The card machine just went off. I’d better go and get some change.'],
 buyer:[75,'quiet','Forty-eight hours buys us two mornings. I’ll use the first one to go downstairs.'],
 boat:[68,'guarded','Get Wren ready. Eleven people and eleven bags. I’ll help them carry what they can.'],
 apron:[71,'warm','Somebody’s just asked me how long a bag can be. I told them to measure it with the handle on.'],
 cutting:[75,'hurt','I’m taking the grafts. If you know anyone with a garden, even a bad one, get their name.'],
 newkey:[68,'plain','Make the nursery the night address. Witness both signatures. Leave Nell the day key.'],
 noon:[74,'quiet','You know, I’ve been looking at that blind from the inside for seventeen years. I don’t know what colour it is.'],
 blue:[75,'warm','Blue, Mum. It’s blue.'],
 tape:[73,'guarded','Whatever happens tomorrow, that carbon stays in my drawer for a year. I can’t promise who’ll open it.'],
 clean:[73,'plain','I’m putting the leads away. Nobody’s going to find a name on that reel tonight.'],
 callHome:[72,'tender','Eddie? It’s me. You left your ring in the soap dish again.'],
 ring:[73,'quiet','I’ve got it right here.'],
 soap:[72,'quiet','Oh. Then that’s mine.'],
 after:[73,'warm','Eli, go down and see Nell before you leave. I’d like the line for a bit.'],
 // Two independent return visits.
 cash:[74,'wry','Cash only. The first man in gave me a button. I took it.'],
 box:[74,'quiet','I’ve got eleven bits of tree in the cooler. I’m letting them think they’re still outdoors.'],
 day:[74,'plain','I got a call for a wreath at ten past six. I told them we were closed. Took me three tries to hang up.'],
 short:[74,'tender','Your flower’s still looking good. I cut the stem a little shorter like you said.'],
 hand:[74,'quiet','Here. This one’s a little too far gone to sell. If you hold it high enough it’ll look all right.'],
 here:[74,'warm','There’s the phone. Only once this time.'],
 recall:[68,'quiet','I’m here.'],
 twoNights:[73,'quiet','They’ve stopped the crew at the waterline. Somebody sent sandwiches down in the lift.'],
 dark:[71,'plain','Eleven at the landing. Hang on, there’s a fellow waving at us with both hands.'],
 coat:[71,'warm','It’s his coat on a washing line. He wants us to go back for it.'],
 nights:[75,'warm','We’ve got a visitor. Woman in a nice coat. She’s brought a paintbrush in a paper bag.'],
 paper:[68,'curious','There’s a piece of paper taped to the back of this lamp.'],
 carbon:[73,'guarded','Read me the number in the bottom corner. Just the last four.'],
 twin:[68,'quiet','Oh, Eddie. It’s my crew number.'],
 nopen:[73,'quiet','Don’t take it down. If you can see it from there, so can the people across the water.']
}
const speech=Object.fromEntries(Object.entries(lines).map(([at,[actor,emotion,text]])=>[at,{at,actor,emotion,text,speaker:names[actor]}]))
export const script52=()=>Object.values(speech)
export const line52=x=>x&&Object.hasOwn(speech,x.at)?speech[x.at]:null

// The patch panel can be opened and abandoned indefinitely. Store only
// the first successful operation on each circuit. A review before signing
// rolls back just the uncommitted conversation at Eddie's desk.
export const firstLong52=()=>({log:[],at:null,place:null,scene:null,met:false,shop:false,flower:null,card:null,
 local:false,outside:false,early:false,record:false,ring:false,word:null,roof:false,offer:false,consent:false,
 done:false,outcome:null,backShop:false,backRoof:false})
export const openDesk52=x=>!!x?.met&&!x.done
const station={meet:'eddie',flowers:'shop',returnShop:'shop',lamp:'roof',meeting:'eddie',cash:'shop',carbon:'roof',
 local:'console',outside:'console',early:'console',record:'console',ring:'console',consent:'console'}
const effects={meet:'met',flowers:'shop',returnShop:'offer',lamp:'roof',meeting:'done',cash:'backShop',carbon:'backRoof'}
export function scenes52(x){
 if(!x)return []
 if(x.at)return [x.place]
 if(x.done)return [!x.backShop&&'shop',!x.backRoof&&'roof'].filter(Boolean)
 return [!x.shop&&'shop',(!x.met||x.roof)&&'eddie',x.met&&'console',!x.roof&&x.local&&x.outside&&'roof',
  x.shop&&x.roof&&!x.offer&&'shop'].filter(Boolean)
}
export function goal52(x){
 if(!x)return ''
 if(x.at)return x.place
 if(x.done)return scenes52(x)[0]||''
 if(!x.met)return 'eddie'
 if(!x.local||!x.outside)return 'console'
 if(!x.roof)return 'roof'
 if(!x.shop||!x.offer)return 'shop'
 if(!x.consent)return 'console'
 return 'eddie'
}
export function firstScene52(x,id){
 if(x.at||!scenes52(x).includes(id))return ''
 if(id==='shop')return x.done?'cash':x.shop?'returnShop':'flowers'
 if(id==='roof')return x.done?'carbon':'lamp'
 if(id==='eddie')return x.met?'meeting':'meet'
 return id==='console'?'patch':''
}
function path(x,a){
 const [verdict]=a.prior
 switch(x.scene){
  case 'meet':return ['door',a.window&&(a.chair?'chair':'lamp'),'first',a.outcome,'number','source',x.card,x.card==='show'?'child':'spare',
   'wife','marry','ask','trace','jack','draw']
  case 'flowers':return ['slip','stem','counter','boiler',x.early&&'earlyShop','order','dated',x.flower,x.flower==='keep'?'glass':'closed','dirt','bulb']
  case 'local':return [x.shop?'localKnown':'local','housed']
  case 'outside':return ['outside','breath','live']
  case 'early':return ['early','wrongBell']
  case 'record':return ['proof','ink']
  case 'ring':return ['june','introduce','kettle',x.word,x.word==='tell'?'bloom':x.word==='copy'?'honest':'careful',x.word==='tell'&&x.flower==='keep'&&'tellPrice','eleven','plural','list','check']
  case 'lamp':return ['wind','habit','wink','answer','rooftest','roofreply','birds',!x.ring&&'trees','motors','reason','two','wait','name']
  case 'returnShop':return ['returnShop','lamps','rings','agree','eighty','pocket','gate','boots','choose','rose','truth','lease','sleep','signal']
  case 'consent':return ['consent','alone','knew','under','rent',x.record&&x.word!=='copy'&&'proofNews','sign','want']
  case 'meeting':return ['hush',x.record?'file':'nofile','ferry',({open:'breakfast',quiet:'lodge',relief:'extra'})[a.outcome],
   ({court:x.ring?'official':null,withdraw:'packet',boat:'crossing'})[verdict],x.consent?'signed':'missing','present',
   x.outcome==='stay'?'stay':x.outcome==='boat'?'boat':'newkey',
   ...({stay:['freeze','buyer'],boat:['apron','cutting'],lease:['noon','blue']})[x.outcome]||[],
   x.record?'tape':'clean',x.card==='fold'?'cover':'school','callHome','ring','soap','after']
  case 'cash':return [({stay:'cash',boat:'box',lease:'day'})[x.outcome],x.flower==='keep'?'short':'hand','here','recall']
  case 'carbon':return [...({stay:['twoNights'],boat:['dark','coat'],lease:['nights']})[x.outcome],'paper','carbon','twin','nopen']
  default:return []
 }
}
const reply=(label,to)=>({label,to})
const buttons={number:'Show the number.',slip:'Lift the flower.',dated:'Ask about June.',trace:'Ask for the leads.',draw:'Try the desk.',
 outside:'Keep listening.',breath:'Wait for Eddie.',pocket:'Let Nell finish.',gate:'Wait.',soap:'Give them a minute.',
 roofreply:'Count the windows.',name:'Leave the rail.',after:'Leave the line open.',paper:'Read the paper.',nopen:'Step back.'}
export function choices52(x,a){
 if(!x?.at||x.at==='patch'||x.at==='rooftest')return []
 if(x.at==='source')return [reply('Show Eddie the ace.','show'),reply('Keep Kit out of it.','fold')]
 if(x.at==='dated')return [reply('Put the stem in water.','keep'),reply('Ask about delivery.','price')]
 if(x.at==='kettle')return [
  ...(x.shop?[reply('Tell June about the flower.','tell')]:[]),
  x.record?reply('Tell her about the copy.','copy'):reply('Offer her privacy.','limit')]
 if(x.at==='present')return [
  ...(x.record?[reply('File the strip · 48 hours.','stay')]:[]),
  reply('Send Wren · Eleven seats.','boat'),
  ...(x.consent?[reply('Transfer the night licence.','lease')]:[]),
  reply('Wait. Check the other options.','review')]
 const p=path(x,a).filter(Boolean),i=p.indexOf(x.at),to=p[i+1]||'finish'
 const end=x.place==='console'?'Back to the desk.':'Step away.'
 return i<0?[]:[reply(buttons[x.at]||(to==='finish'?end:'Listen'),to)]
}
export function circuit52(x,event){
 if(!x||x.at!=='patch'||!openDesk52(x))return ''
 if(event==='ring'&&x.offer&&x.ring&&!x.consent)return 'consent'
 if(event==='record'&&!x.local)return ''
 return ['local','outside','record','ring','early'].includes(event)&&!x[event]?event:''
}
export function advance52(x,a,cmd){
 if(!x||!a?.done||!Array.isArray(a.prior)||typeof cmd!=='string'||x.log.length>=202)return false
 if(!x.at||x.at==='patch'){
  const place=station[cmd]
  if(!place||typeof place!=='string')return false
  if(x.at==='patch'){
   if(cmd!=='consent'&&circuit52(x,cmd)!==cmd)return false
   if(cmd==='consent'&&circuit52(x,'ring')!=='consent')return false
  }else if(firstScene52(x,place)!==cmd)return false
  x.scene=cmd;x.place=place
  x.at=path(x,a).filter(Boolean)[0]
 }else{
  if(x.at==='rooftest'?cmd!=='roofreply':!choices52(x,a).some(v=>v.to===cmd))return false
  if(cmd==='review'){
   x.log.length=x.log.lastIndexOf('meeting')
   x.at=x.scene=x.place=null
   return true
  }
  if(x.at==='source')x.card=cmd
  if(x.at==='dated')x.flower=cmd
  if(x.at==='kettle')x.word=cmd
  if(x.at==='present')x.outcome=cmd
  if(cmd==='finish'){
   x[effects[x.scene]||x.scene]=true
   x.scene=null
   if(x.place==='console')x.at='patch'
   else x.at=x.place=null
  }else x.at=x.at==='present'&&cmd==='lease'?'newkey':cmd
 }
 x.log.push(cmd)
 return true
}
export function patch52(x,open){
 if(!openDesk52(x))return false
 if(open&&x.at===null){x.at='patch';x.place='console';return true}
 if(!open&&x.at==='patch'){x.at=x.place=null;return true}
 return false
}
export function validLong52(x,a){
 if(!x||typeof x!=='object'||Array.isArray(x)||!Array.isArray(x.log)||x.log.length>202||!a?.done||!Array.isArray(a.prior))return false
 const m=firstLong52()
 for(const k of x.log){
  if(typeof k!=='string')return false
  // Opening and closing the desk cannot add entries to the case.
  if(m.at==='patch'&&station[k]!=='console')patch52(m,false)
  if(!m.at&&station[k]==='console'&&k!=='patch')patch52(m,true)
  if(!advance52(m,a,k))return false
 }
 if(x.at==='patch'&&!m.at)patch52(m,true)
 if(!x.at&&m.at==='patch')patch52(m,false)
 return m.log.length===x.log.length&&m.log.every((k,i)=>x.log[i]===k)&&
  Object.keys(x).length===Object.keys(m).length&&Object.keys(m).every(k=>k==='log'||x[k]===m[k])
}
