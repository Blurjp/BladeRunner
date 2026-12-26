import assert from 'node:assert/strict'
import {first47,valid47,actions47,act47,visit47,line47,script47} from './standby47.mjs'

// With the current radio state, requesting a return call is distinct from
// actually reaching the right roof and hearing the line.
const reports=['crew','hardware','joint'],yesNo=[false,true]
const clone=x=>JSON.parse(JSON.stringify(x))
function state(report=0,after=false,heard=true,pilot='foot',kit=false,requested=after){
 return {channel46:{ending:report,answer:report,at:reports[report]+(requested?'Later':''),
  pilot,quote:pilot==='foot',reason:report===2,heard},returned46:after,
  supper45:{done:kit,pay:kit?'kit':'share'}}
}
for(const missing of [undefined,{}, {channel46:null}, {channel46:{at:'sign'}},
 {channel46:{at:'read',answer:0,ending:null}},state(2,false,false),state(3),state(0,false,true,'other')]){
 assert.equal(first47(missing),null)
}
assert(!valid47(null)&&!valid47([])&&!valid47({}))
assert.equal(act47(null,0),false)
assert.equal(visit47(null),false)
assert.deepEqual(actions47(null),[])
assert.equal(line47(null),null)
const signed=state()
for(const patch of [{at:'sign'},{at:'read'},{at:'jointLater'},{answer:1},{ending:1},{heard:null},{answer:undefined}]){
 assert.equal(first47({channel46:{...signed.channel46,...patch}}),null)
}
for(const i of [0,1,2]){
 const dialled=state(i,false,true,'foot',false,true)
 const later=state(i,true)
 const tooEarly=state(i,true,true,'foot',false,false)
 assert(!first47(dialled).returned&&!first47(tooEarly).returned&&first47(later).returned)
 assert(!first47({...later,supper45:{done:false,pay:'kit'}}).kit)
}
const script=script47(),ids=new Set(script.map(x=>x.id)),heardCues=new Set()
assert(script.length<=65&&script.length===ids.size)
assert.equal(script.length,new Set(script.map(x=>x.text)).size)
for(const x of script){
 assert(/^[a-z][A-Za-z0-9]*$/.test(x.id))
 assert.equal(x.speaker,({67:'Lou Mercer',68:'Eli'})[x.actor])
 assert(x.text&&x.text.trim()===x.text&&x.text.length<180&&x.emotion)
}
const choices=['name','private','watch'],future=['call','bench','once']
const terminal=new Set(),moves=new Set()
let saves=0,reunions=0,stories=0
function expectCue(b){
 const line=line47(b),original=script.find(x=>x.id===line?.id)
 assert(original,b.at)
 assert.deepEqual(line,{...original,caption:line.caption})
 assert.equal(typeof line.caption,'string')
 heardCues.add(line.id)
 const {at,report,choice}=b
 const id=line.id
 if(at==='report')assert.equal(id,reports[report]+(b.returned?'Call':''))
 if(at==='memory')assert.equal(id,b.pilot)
 if(at==='answer')assert.equal(id,reports[report]+'Truth')
 if(at==='kind')assert.equal(id,b.shared?b.heard?'held':'accepted':'spared')
 if(at==='hand')assert(line.caption.includes('04:'+b.hand))
 if(at==='wake'){
  assert(b.awake&&b.mute&&!b.visit)
  assert.equal(id,choice+'Wake')
  if(choice==='private')assert.match(line.caption,/Two soft taps/)
 }
 if(at==='seat')assert.equal(id,b.hand===50?'early':'late')
 if(at==='depart')assert.equal(id,choice+'Leave')
 if(at==='again')assert.equal(id,b.hand===50?'seatAgain':'standAgain')
 if(at==='remember')assert.equal(id,choice+'Again')
 if(at==='request')assert.equal(id,!b.shared?'careful':b.direct&&report===0?'still':'request')
 if(at==='end')assert.equal(id,b.future+'End')
 if(id==='bread')assert(b.kit&&choice==='name'&&b.visit)
 if(choice==='private')assert(!/\bEli\b/.test(line.text))
 if(id.endsWith('Call'))assert(b.returned)
 if(id==='held')assert(b.heard&&b.shared)
}
function reject(b,patch){
 const bad={...b,...patch},snapshot=clone(bad)
 assert(!valid47(bad),b.at+' allowed '+JSON.stringify(patch))
 assert.equal(act47(bad,0),false)
 assert.equal(visit47(bad),false)
 assert.deepEqual(bad,snapshot)
}
function walk(input,seen){
 const b=clone(input)
 if(seen.has(JSON.stringify(b)))return
 seen.add(JSON.stringify(b))
 assert(valid47(b),JSON.stringify(b))
 saves++
 expectCue(b)
 const options=actions47(b)
 assert(options.length<=3)
 assert.deepEqual(b,input)
 if(b.at==='depart'){
  assert.equal(options.length,0)
  assert(b.done&&!b.visit&&b.awake&&b.choice&&b.future===null)
  assert(!act47(b,0))
  const revisit=clone(b)
  assert(visit47(revisit))
  assert(revisit.visit&&revisit.done&&!revisit.awake)
  assert(!visit47(revisit))
  assert.deepEqual([revisit.hand,revisit.choice,revisit.report],[b.hand,b.choice,b.report])
  walk(revisit,seen)
  reunions++
  return
 }
 if(b.at==='end'){
  assert.equal(options.length,0)
  assert(b.visit&&b.done&&!b.awake&&b.future)
  assert(!act47(b,0)&&!visit47(b))
  terminal.add([b.report,b.direct,b.shared,b.hand,b.choice,b.future].join('/'))
  stories++
  return
 }
 assert(!visit47(b))
 assert(options.length>=1)
 if(b.at==='hand'){
  assert.equal(b.wind,2)
  assert.equal(options.some(a=>a.to==='felt'),b.hand>=50)
  assert.equal(options.some(a=>a.data?.hand===b.hand+5),b.hand<55)
  assert.equal(options.some(a=>a.data?.hand===b.hand-5),b.hand>40)
 }
 if(b.at==='choice')assert.deepEqual(options.map(a=>a.data.choice),choices)
 if(b.at==='instead')assert.deepEqual(options.map(a=>a.data.future),future)
 if(b.at==='tryTaps')assert.equal(b.choice,'private')
 if(b.at==='reassure')assert.equal(b.choice,'watch')
 for(const [j,a] of options.entries()){
  assert(a.label&&a.to)
  const next=clone(b)
  assert(act47(next,j),b.at+' '+a.label)
  assert.equal(next.at,a.to)
  assert.deepEqual(next,{...b,...a.data,at:a.to})
  moves.add(b.at+'/'+a.to)
  walk(next,seen)
 }
}

for(const i of [0,1,2])for(const heard of yesNo)for(const later of yesNo)
 for(const pilot of ['foot','passenger'])for(const kit of yesNo){
  if(i===2&&!heard)continue
  const d=state(i,later,heard,pilot,kit),source=clone(d)
  const first=first47(d)
  assert.equal(first.at,'bench')
  assert.equal(first.wind,0)
  assert.equal(first.hand,40)
  assert(!first.mute&&!first.awake&&!first.visit&&!first.done)
  walk(first,new Set())
  assert.deepEqual(d,source)
 }
assert.deepEqual(heardCues,ids)
assert.equal(terminal.size,3*2*2*2*3*3)
assert.equal(stories,40*2*2*2*3*3)
assert.equal(reunions,40*2*2*2*3)

// A long stretch of adjusting the hand must be reversible with a bounded save.
const b=first47(state())
function go(name){
 const i=actions47(b).findIndex(x=>x.to===name)
 assert(i>=0&&act47(b,i),b.at+' -> '+name)
}
for(const patch of [{mute:true},{hand:55},{wind:1},{visit:true},{awake:true},{done:true},
 {choice:'watch'},{direct:true},{shared:true},{at:'choice'},{pilot:'unknown'},{future:'bench'},
 {report:2,heard:false},{at:'__proto__'},{returned:0},{kit:1}])reject(b,patch)
for(const wrong of [-1,1,2,null,NaN,undefined,'0',.1]){
 const before=clone(b)
 assert(!act47(b,wrong))
 assert.deepEqual(b,before)
}
for(const cue of ['report','ask','answer','memory','wind','second','hand'])go(cue)
const snapshot=clone(b)
for(let i=0;i<400;i++){
 assert(act47(b,0))
 assert.equal(b.hand,i%2?40:45)
}
assert.deepEqual(b,snapshot)
for(const patch of [{wind:1},{mute:true},{hand:54},{hand:0},{at:'quiet'},{at:'felt'},{shared:true}])reject(b,patch)
for(let i=0;i<3;i++)assert(act47(b,actions47(b).findIndex(x=>x.data?.hand===b.hand+5)))
for(const cue of ['felt','quiet','offer','seen','shut','kind','choice'])go(cue)
assert(act47(b,1))
for(const cue of ['promise','wake','morning','seat','tryTaps','depart'])go(cue)
for(const patch of [{hand:45},{awake:false},{mute:false},{choice:null},{visit:true},{future:'once'}])reject(b,patch)
assert(visit47(b))
for(const patch of [{done:false},{visit:false},{choice:null},{awake:true},{future:'call'}])reject(b,patch)
console.log('The Standby Seat PASS',heardCues.size,'voices,',saves,'saves,',moves.size,'transitions,',reunions,'return visits,',stories,'complete paths')
