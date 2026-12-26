// The Clean Plate. The only companion on this descent is the one chosen on 07.
// Keep the two samples independent. Seeing blue first can suggest a theory.
// Seeing where it goes is what lets Eli test it.
const people49={1:'Tomas Vega',14:'Mika Frost',68:'Eli',69:'June Bell'}
const takes49={
 mBridge:[14,'tired','All five got in to work. It took a van and most of the morning. Now we’ve got to get them home.'],
 tBridge:[1,'tired','Five trips. By the last one I’d got to know the names of all her grandchildren. She knew the names of both my dogs.'],
 mBag:[14,'tired','Tomas did his first round on foot. He came in for a drink and I had to get a straw. Couldn’t close his hands.'],
 tBag:[1,'tired','I made it to the little girl in the good shoes. She had a pair of her dad’s put out for me. I wore them back.'],
 bridge:[68,'plain','I got a folding bridge from the ferry. It’ll span the step on the relief bus. We can send it round on the porter’s cart.'],
 bag:[68,'plain','Mercy packed the rest of the visits in that bag. I’ve got a porter going across on the ferry. He can take it to the nurse.'],
 mLoad:[14,'plain','Lift from your end. I’ll kick the wheel straight.'],
 tLoad:[1,'plain','On three. Mind you, I’ve been saying three and lifting on two since I was a boy.'],
 mLoaded:[14,'relieved','There. She’s got it. I’ll be at the stop myself. I’d like to see that thing take the weight.'],
 tLoaded:[1,'relieved','I’ll ride back with them tonight. I promised the last lady a picture of the dogs.'],
 mSent:[14,'relieved','The porter’s got it. That’s six fewer doors for Tomas. I’m going to tell him before he sets off again.'],
 tSent:[1,'relieved','I could kiss that porter. I might wait till he’s put it down.'],
 crust:[68,'warm','I saved you a bit of that roll that came up in the basket. Go easy. There’s a lot of salt on it.'],
 mCrust:[14,'warm','You kept the heel for me. Who told you that was the bit I liked?'],
 tCrust:[1,'warm','You can have half of my half. Here. Get it while it’s still warm.'],
 takePlate:[68,'curious','There’s a clean plate in the breakfast tin. And a saucer underneath. Somebody’s marked them both with a cross.'],
 mPipe:[14,'curious','Look at this little pipe under the sill. A blue drop hanging off the end. It says sea water.'],
 tPipe:[1,'curious','That pipe’s supposed to run out to sea. I’ve had blue spots on the van from parking here.'],
 control:[68,'quiet','Leave the saucer under it. If we get the same blue downstairs, I want to see which one stops first.'],
 mReady:[14,'plain','You carry the plate. I’ve got the key. I’ll meet you at the iron door.'],
 tReady:[1,'plain','Mika lent me the key. I had to stand with my hand out for quite a while. Come on.'],
 mKey:[14,'guarded','Feel the notch? I used to come home after the early shift and find this key by touch. I could do it without waking him.'],
 tKey:[1,'quiet','I used to lie awake waiting for that key. When she came in I’d do a little snore. She liked to think she’d got away with it.'],
 turn:[68,'plain','It goes round. The bottom’s catching.'],
 mBolt:[14,'plain','Put your foot against the door. There’s a ring down there. Pull it up when I lean on you.'],
 tBolt:[1,'plain','Lift the ring at your feet. I’ll take the weight. I’ve brought stretchers through narrower than this.'],
 open:[68,'quiet','There’s a wet line on the back of the door. Up to my knee. The tide’s out.'],
 mPlan:[14,'curious','The old washhouse is still here. And that’s the clinic pump I can hear. Shall we try one against the other?'],
 tPlan:[1,'curious','Mercy’s got a pump here. The washhouse is just across from it. I want to know where the water goes on a dry morning.'],
 either:[68,'plain','We’ll need to see both. Which first?'],
 mHem:[14,'plain','Take the corner with the loose hem. Give it a little room to float. You’ll see which way the drain’s running.'],
 tHem:[1,'plain','Here. A bit of clean sheet. Lower a corner over the grating and watch the loose threads.'],
 dip:[68,'quiet','Straight down. Now it’s gone slack. Wait.'],
 clothFirst:[68,'shaken','It’s kicking back up through the grate. The hem’s blue. Look how far it’s climbed.'],
 clothLast:[68,'shaken','It’s coming up through the grate. Same blue as the plate. That’s where the pump sends it.'],
 mCloth:[14,'guarded','I used to get that stuff on my cuffs at Mercy. Blue starch. They put it in the last rinse.'],
 tCloth:[1,'guarded','I know that colour. Mercy uses blue starch on the orderlies’ coats. It takes a week to wash out of your nails.'],
 mSpout:[14,'curious','The pipe’s marked Mercy. Get your clean plate under that little spout. I’ll watch the glass on the side.'],
 tSpout:[1,'plain','See the arrow? Out of Mercy, down to the harbour. Catch a little on the flat of your plate.'],
 catch:[68,'plain','There’s a spring on the handle. It’ll give me a second or two.'],
 plateFirst:[68,'curious','Blue as a bruise. It leaves a skin when I tip it off.'],
 plateLast:[68,'guarded','There’s our blue. It comes out of Mercy and backs up into the washhouse.'],
 mSample:[14,'plain','Look at the sight glass now. When it empties, the pump cuts out. Remember that.'],
 tSample:[1,'plain','That glass drains when the pump stops. If there’s any pressure left, you’ll see it in there.'],
 mJoin:[14,'guarded','There’s somebody in the kitchen. Take both samples. I’ll knock.'],
 tJoin:[1,'guarded','That’s the kitchen where I used to put the tray down. First time I’ve seen the door open.'],
 welcome:[69,'dry','Wipe your shoes. You can leave the water on the plate. I went to some trouble to get you to look at it.'],
 cook:[69,'warm','June Bell. I do the cooking. Six for breakfast, sometimes seven if I can get somebody to stay.'],
 signed:[69,'tender','Eli. I traced your name in salt on a bit of paper. I used to teach my little brother his letters like that.'],
 plain:[69,'tender','The bread came down without a name on it. You’re welcome to keep it that way.'],
 knock:[69,'warm','That was me knocking back. My knuckle’s gone a funny shape. Can I see yours?'],
 wait:[69,'quiet','I sat with the receiver up against my cheek for a bit. It was nice, having somebody quiet on the other end.'],
 early:[68,'quiet','I told Mika what I did before the gate went up. I can tell you.'],
 lateStart:[68,'guarded','I left it a little late telling Mika. I don’t want to do that twice.'],
 mMeet:[14,'hurt','I’m Mika. I made your eggs. All those mornings I thought I was making breakfast for somebody else.'],
 tMeet:[1,'guarded','I’m Tomas. I used to listen for your bolt before I walked away. I thought you were afraid of me.'],
 mMeetReply:[69,'quiet','I know who you made them for. He gave me one the first morning. After that he gave me both.'],
 tMeetReply:[69,'warm','I had one good stocking. You came every morning just as I was trying to get it over my foot.'],
 rack:[69,'plain','Take one of the six off the rack. Turn it over. Go on, it’s quite clean on the side you eat off.'],
 match:[68,'guarded','There’s a blue ring underneath. Pass me the plate I used at the pump. I want to line them up.'],
 six:[69,'plain','Same blue. One plate over each floor drain. If it lifts in the night I can hear it from my bed. Yesterday all six went.'],
 ask:[69,'guarded','I put them out together this morning. I thought one of you might come.'],
 eli:[68,'quiet','I moved the studs on the top road. The survey van missed your street because of me.'],
 mAsk:[14,'guarded','When the city came to look, who told them this was all water?'],
 tAsk:[1,'guarded','I’ve carried people up those steps. Somebody told Mercy we could pump straight through them. Who?'],
 mine:[69,'quiet','He came back on foot. I took him down myself. I showed him the high mark on the wall. I let him think it was the tide.'],
 why:[68,'hurt','You knew what was in it.'],
 three:[69,'guarded','We’d lost the ground floor at Mercy twice that winter. My husband went up the stairs in a sheet. Four men, one corner each.'],
 bargain:[69,'quiet','They could shut the gate three minutes sooner if there was no public road here. I gave them the three minutes.'],
 cost:[69,'hurt','They promised a new drain by spring. I’ve planted beans in the same bit of gutter four times since then.'],
 mRefuse:[14,'hurt','You fed six people this morning. Did you ask any of them what their three minutes were worth?'],
 tRefuse:[1,'hurt','I was one of the four men. I can tell you which corner I had. I’d have helped you ask for that drain.'],
 book:[69,'tender','I’ve seen you before, too. You were the lad at Tide House who put my library book under the short leg of his bed.'],
 late:[68,'quiet','I thought somebody had finished with it.'],
 page:[69,'dry','I’d got as far as the wedding. You were asleep every time I came to get it.'],
 press:[69,'urgent','Hear that? Last rinse. There’s another load coming. The six are upstairs. I’ve got them all out.'],
 bellCost:[69,'plain','That red cord stops the pump and brings the harbour crew. They’ll seal all six rooms when they see the beds.'],
 drainCost:[69,'guarded','Or I can lift the boards here. Let it into my cold store. The food goes, the kitchen shuts. They keep their rooms.'],
 mOffer:[14,'plain','If we ring, I can open the café till they find beds. If we lose the food, I can feed them tonight. Tomorrow I’ll need help.'],
 tOffer:[1,'plain','I can put six up in the crew room for one night. If we stay here instead, I’ll bring food down on my rounds.'],
 consent:[68,'guarded','What did the six ask you to do?'],
 split:[69,'quiet','Three wanted me to ring. Three wanted to come home tonight. I promised I’d stay here till somebody else saw the water.'],
 bell:[69,'plain','I’ll take the boards up. If you want to stop me, pull that cord now. You’ll have to stand beside me when they come.'],
 ring:[69,'shaken','There. Hear it winding down? I used to dream about that sound.'],
 drain:[69,'shaken','Get your feet up. There’s a stool behind you. Mind the blue water. It’ll set hard in your shoes.'],
 ringEli:[68,'plain','I’ll meet them on the stairs. Let me tell them what I did before they ask you anything.'],
 drainEli:[68,'hurt','I can see the jars going over. I could get the top row out.'],
 bellJune:[69,'guarded','You tell them your bit. Let me tell them mine. I’d like to be the one who hands over the keys.'],
 drainJune:[69,'guarded','Leave them. I put those shelves up myself. I won’t have you under them when they come down.'],
 mBell:[14,'quiet','They’ve put six red crosses on the doors. I’ve asked them to put the tables together at the café. We’ll start there.'],
 tBell:[1,'quiet','The crew room’s open for all six. One wants to go back for the plant on her sill. I said I’d wait.'],
 mDrain:[14,'quiet','The café can spare a pot and a burner. I’ll bring them to the landing. June can tell me what she’d like to make.'],
 tDrain:[1,'quiet','I’ve found a kitchen we can borrow at Mercy. We’ll have to walk the food down. I’ll take the heavy end.'],
 mealKit:[68,'tender','A boy bought me supper once. He’d dried six trays of spoons to pay for it. I can do a shift on spoons.'],
 mealShare:[68,'warm','I went halves on a bowl of stew once. We spent half the meal trying to find the middle. I can make that go round.'],
 mealEli:[68,'quiet','Last time I paid my own way I spoiled somebody’s treat. I’ll buy the food this time. June can do the asking.'],
 bare:[68,'quiet','I’m here in the mornings. I can get the stove going before the others come in.'],
 gift:[69,'tender','You can start by taking that plate back up. I’ve washed it for you. Leave me the bit of sheet. I’m going to hem it properly.'],
 mBack:[14,'plain','They sent the trolley back. Look what somebody’s left on it.'],
 tBack:[1,'curious','There’s our cart. Somebody’s put something under the handle.'],
 mBridgeBack:[14,'relieved','A picture from the relief bus. Five chairs on board. The driver’s kept the bridge for tomorrow.'],
 tBridgeBack:[1,'warm','Five tickets, all punched on the same bus. And a little drawing of a dog. I owe somebody a photograph.'],
 mBagBack:[14,'relieved','Six empty medicine pouches. Tomas has tied the handles up in the tea towel I gave him. I thought he’d thrown it out.'],
 tBagBack:[1,'tender','They got the bag to the nurse. The little girl’s sent me a pair of laces. She’s done the bows for me already.'],
 dish:[68,'curious','The saucer’s full. Same blue. We need a clean run now the pump’s stopped.'],
 haltBell:[14,'plain','The crew locked the pump off. I watched them do it.'],
 hushBell:[1,'plain','They pulled the fuse and left the cover hanging. I saw the glass run dry.'],
 haltDrain:[14,'plain','The rinse finished while I was with June. The glass is empty.'],
 hushDrain:[1,'plain','Mercy’s done for the morning. I checked the sight glass on the way up. Empty.'],
 dry:[68,'plain','Nothing left in the pipe. Slide my plate under.'],
 streak:[68,'shaken','It’s running again. Put your finger in that. It’s warm.'],
 mOther:[14,'guarded','Mercy rinses cold. I used to put my hands under the tap to get the swelling down. Who’s running a hot wash?'],
 tOther:[1,'guarded','That’s hot. They took the boiler out of the Mercy laundry last winter. I helped them get it down the stairs.'],
 last:[68,'quiet','Six plates at one end of the pipe. I’d like to know who’s washing up at the other.']
}
const lines49=Object.fromEntries(Object.entries(takes49).map(([id,[actor,emotion,text]])=>
 [id,Object.freeze({id,actor,speaker:people49[actor],emotion,text})]))
const script49=()=>Object.values(lines49)
const rooms49={
 bay:['meet','load','heave','loaded','crust','share','takePlate','pipe','control','ready'],
 door:['key','turn','bolt','open','plan'],
 either:['either'],
 laundry:['hem','dip','stain','cloth'],
 pump:['spout','catch','sample','glass'],
 kitchen:['join','welcome','cook','parcel','receiver','greeting','eggs','rack','match','six','ask','intro','speak',
  'mine','why','three','bargain','cost','refuse','book','late','page','press','bellCost','drainCost','offer',
  'consent','split','bell','ring','drain','stand','june','guide','meal','gift'],
 return:['back','proof','dish','halt','dry','streak','other','end']
}
const places49=Object.fromEntries(Object.entries(rooms49).flatMap(([place,cues])=>cues.map(key=>[key,place])))
const plates49=['kit','share','eli']
const cap49={
 meet:'North Apron · Loading bay',
 takePlate:'Two clean dishes · A plate and a saucer',
 control:'The saucer stays at the loading bay.',
 key:'Lower Street · Iron door',
 bolt:'A floor bolt holds the door.',
 open:'Low tide · A wet line above the sill',
 either:'Follow the water · Laundry or pump room',
 hem:'Laundry · Hold the loose threads over the grate.',
 dip:'Water pulls the hem down.',
 stain:'The threads float up. A blue stain spreads.',
 spout:'Pump room · Mercy wash return',
 catch:'Hold the plate flat beneath the spout.',
 sample:'Blue water leaves a film on the enamel.',
 rack:'Six clean plates on the rack',
 match:'Compare the blue on the backs of the plates.',
 six:'The sample matches all six plates.',
 press:'The six residents are safe upstairs.',
 bell:'Call the crew and close six rooms, or flood June’s kitchen.',
 ring:'The pump cuts out. The evacuation bell carries up the stairs.',
 drain:'June opens the floor. Blue water pours into the cold store.',
 back:'Loading bay · The trolley has come back.',
 dish:'The saucer left under the pipe is full.',
 dry:'With the pump off, test the pipe again.',
 streak:'Another pulse · The pipe is warm.'
}
function seed49(guide,rescue,shared,parcel,reply,meal){
 return {at:'meet',place:'bay',guide,rescue,shared,parcel,reply,meal,first:null,
  laundry:false,pump:false,ask:null,choice:null,done:false}
}
function first49(d){
 const f=d?.fare48,b=f?.b,t=f?.trace
 if(!b?.done||b.at!=='end'||!['mika','tomas'].includes(b.guide)||
    !['axle','ramp'].includes(b.rescue)||typeof b.shared!=='boolean')return null
 const parcel=t?.hangar===2&&['signed','plain'].includes(t.parcel)?t.parcel:null
 const reply=parcel&&t?.dispatch===3&&t.lookout===2&&['knock','wait'].includes(t.reply)?t.reply:null
 const meal=d?.supper45
 return seed49(b.guide,b.rescue,b.shared,parcel,reply,
  meal?.done===true&&plates49.includes(meal.pay)?meal.pay:null)
}
function line49(a){
 if(!a||!Object.hasOwn(places49,a.at))return null
 const g=a.guide==='mika'?'m':'t',r=a.rescue==='axle'?'Bag':'Bridge'
 const wet=a.choice==='drain',choice=wet?'Drain':'Bell'
 const ids={
  meet:g+r,load:r.toLowerCase(),heave:g+'Load',loaded:g+(r==='Bag'?'Sent':'Loaded'),
  share:g+'Crust',pipe:g+'Pipe',ready:g+'Ready',key:g+'Key',bolt:g+'Bolt',plan:g+'Plan',
  join:g+'Join',hem:g+'Hem',stain:a.first==='laundry'?'clothFirst':'clothLast',cloth:g+'Cloth',
  spout:g+'Spout',sample:a.first==='pump'?'plateFirst':'plateLast',glass:g+'Sample',
  parcel:a.parcel,receiver:a.reply,greeting:g+'Meet',eggs:g+'MeetReply',
  intro:a.shared?'early':'lateStart',speak:a.ask==='guide'?g+'Ask':'eli',
  refuse:g+'Refuse',offer:g+'Offer',stand:wet?'drainEli':'ringEli',june:wet?'drainJune':'bellJune',
  guide:g+choice,meal:({kit:'mealKit',share:'mealShare',eli:'mealEli'})[a.meal]||'bare',
  back:g+'Back',proof:g+r+'Back',halt:(g==='m'?'halt':'hush')+choice,other:g+'Other',end:'last'
 }
 const id=ids[a.at]||a.at
 if(!lines49[id])return null
 let caption=cap49[a.at]||''
 if(a.at==='load')caption=r==='Bag'?'Mercy · Last bag for the home visits':'Ferry bridge · Wheelchair access on the relief bus'
 if(a.at==='loaded')caption=r==='Bag'?'The porter takes the bag across.':'The porter wheels the bridge to the bus.'
 if(a.at==='end')caption=wet?'Six rooms open · Kitchen closed':'Six rooms sealed · Pump locked off'
 return {...lines49[id],caption}
}
const chain49={
 meet:'load',crust:'share',share:'takePlate',takePlate:'pipe',control:'ready',
 turn:'bolt',open:'plan',receiver:'greeting',greeting:'eggs',eggs:'rack',
 six:'ask',intro:'speak',speak:'mine',mine:'why',why:'three',three:'bargain',bargain:'cost',cost:'refuse',
 refuse:'book',book:'late',late:'page',page:'press',press:'bellCost',bellCost:'drainCost',drainCost:'offer',
 offer:'consent',consent:'split',split:'bell',ring:'stand',drain:'stand',stand:'june',june:'guide',
 guide:'meal',meal:'gift',proof:'dish',dish:'halt',streak:'other'
}
function actions49(a){
 if(!a||!Object.hasOwn(places49,a.at))return []
 const move=(label,to,data)=>({label,to,...(data?{data}:{})})
 const one=(to,label='Listen',data)=>[move(label,to,data)]
 const other=a.first==='laundry'?'pump':'laundry'
 switch(a.at){
  case 'load':return one('heave','Brace the trolley wheel.')
  case 'heave':return one('loaded',a.rescue==='axle'?'Lift the clinic bag.':'Lift the folded bridge.')
  case 'loaded':return one(a.reply?'crust':'takePlate',a.reply?'Share the crust.':'Open the breakfast tin.')
  case 'pipe':return one('control','Set the saucer under the pipe.')
  case 'ready':return one('key','Carry the plate to the stairs.')
  case 'key':return one('turn','Let the key turn.')
  case 'bolt':return one('open','Lift the ring together.')
  case 'plan':return one('either','Look for the source.')
  case 'either':case 'end':return []
  case 'hem':return one('dip','Watch the loose threads.')
  case 'dip':return one('stain','Lift the hem out.',{laundry:true})
  case 'stain':return one('cloth','Feel the cloth.')
  case 'spout':return one('catch','Hold the plate steady.')
  case 'catch':return one('sample','Pull the spring lever.',{pump:true})
  case 'sample':return one('glass','Tip off the water.')
  case 'cloth':case 'glass':
   if(a.pump&&a.laundry)return one('join','Gather both samples.')
   return one(other==='pump'?'spout':'hem',other==='pump'?'Find the pump.':'Follow the pipe to the laundry.')
  case 'join':return one('welcome','Knock on the kitchen door.')
  case 'welcome':return one('cook','Set the plate down.')
  case 'cook':return one(a.parcel?'parcel':'greeting')
  case 'parcel':return one(a.reply?'receiver':'greeting')
  case 'rack':return one('match','Turn over the first plate.')
  case 'match':return one('six','Show June the rings.')
  case 'ask':return [move('Tell June about the studs.','intro',{ask:'eli'}),
   move('Let '+(a.guide==='mika'?'Mika':'Tomas')+' ask first.','speak',{ask:'guide'})]
  case 'bell':return [move('Ring · Seal six rooms','ring',{choice:'bell'}),
   move('Stand back · Lose the kitchen','drain',{choice:'drain'})]
  case 'gift':return one('back','Take the plate back upstairs.')
  case 'back':return one('proof','Look under the handle.')
  case 'halt':return one('dry','Empty the saucer. Wait for the last drop.')
  case 'dry':return one('streak','Slide the clean plate under the pipe.')
  case 'other':return one('end','Keep the second sample.',{done:true})
  default:return chain49[a.at]?one(chain49[a.at]):[]
 }
}
function advance49(a,step){
 Object.assign(a,step.data||{})
 a.at=step.to;a.place=places49[a.at]
}
function fork49(a,place){
 a.first=place;a.place=place;a.at=place==='laundry'?'hem':'spout'
}
function valid49(a){
 if(!a||typeof a!=='object'||Array.isArray(a)||!['mika','tomas'].includes(a.guide)||
    !['axle','ramp'].includes(a.rescue)||typeof a.shared!=='boolean'||
    ![null,'plain','signed'].includes(a.parcel)||![null,'knock','wait'].includes(a.reply)||
    a.reply&&!a.parcel||![null,...plates49].includes(a.meal)||
    typeof a.at!=='string'||!Object.hasOwn(places49,a.at)||a.place!==places49[a.at])return false
 const p=seed49(a.guide,a.rescue,a.shared,a.parcel,a.reply,a.meal)
 for(let j=0;j<90;j++){
  if(p.at===a.at)return Object.keys(p).every(k=>p[k]===a[k])
  if(p.place==='either'){
   if(!['laundry','pump'].includes(a.first))return false
   fork49(p,a.first)
  }else{
   const next=actions49(p).find(x=>!x.data||Object.keys(x.data).every(k=>a[k]===x.data[k]))
   if(!next)return false
   advance49(p,next)
  }
 }
 return false
}
function choosePlace49(a,place){
 if(!valid49(a)||a.place!=='either'||!['laundry','pump'].includes(place))return false
 fork49(a,place)
 return true
}
function act49(a,i){
 if(!Number.isInteger(i)||i<0||!valid49(a))return false
 const step=actions49(a)[i]
 if(!step)return false
 advance49(a,step)
 return true
}
export {first49,valid49,line49,actions49,act49,script49,choosePlace49}
