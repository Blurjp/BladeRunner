import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'

const path=file=>new URL(file,import.meta.url)
const read=file=>readFileSync(path(file),'utf8')
const script=file=>read(file).replace(/^import .*$/gm,'')
const supper=JSON.parse(read('supper45.json')),clips=JSON.parse(read('negative45.json'))
const s={mute15:false},ui={},calls={enter:0,cancel:0,unlock:0}
const m=Function('supper45','negatives45','s','ui','calls',`
 const enter39=()=>calls.enter++,cancel44=()=>calls.cancel++,unlockBus17=()=>calls.unlock++
 ${script('supper45.js')}
 ${script('station45.js')}
 return {supperStart45,supperTurn45,supperVisit45,validSupper45,beginLine45,keyLine45,
         lineSteps45,lineHud45,validLine45,receipt45,kitchenLine45}
`)(supper,clips,s,ui,calls)

const at={x:-1.73,z:10.6},away={x:0,z:10.6}
const state=b=>({supper45:b,atTable45:false,line45:null,hold45:null,photo45:-1,site:-1,level:-1,
 deck44:null,elevator:null,hearing44:null,phone44:null,board:{phase:'foot'},ship:{pilot:false}})
const r={d:{half39:{pos:at}}},q={}
const restore=d=>JSON.parse(JSON.stringify(d))
const visited=new Set(),branches=new Set(),outcomes=['public','private','empty']
let plays=0,holds=0

// Play a real supper history so a callback only follows reachable decisions.
function meal(pay,mark,place,heard){
 const b=m.supperStart45({choice:0,listened:heard})
 const choices={answer:mark,rail:pay,yes:place}
 while(!b.done){
  if(b.node==='tab')b.tear=1
  assert(b.history.length<64&&m.supperTurn45(b,choices[b.node]??0),b.node)
 }
 assert(m.validSupper45(restore(b)))
 assert.deepEqual([b.pay,b.mark,b.place,b.heard],[['kit','share','eli'][pay],
  ['name','sketch'][mark],['together','quiet'][place],heard?'yes':'_'])
 return b
}
function pickUp(d,cue){
 const before={...calls}
 q.panel44='journal'
 m.beginLine45(r,d,q)
 assert.equal(calls.cancel,before.cancel+1)
 assert.equal(calls.enter,before.enter+1)
 assert.equal(q.panel44,null)
 assert.equal(d.line45,cue)
 assert.equal(d.hold45,null)
 assert(m.validLine45(restore(d),at))
}
function press(d,key){assert.equal(m.keyLine45(r,key,d),true)}
function checkCue(d,cue,photo){
 assert.equal(d.line45,cue)
 assert.equal(d.photo45,photo)
 assert(m.validLine45(restore(d),at))
 assert(!m.validLine45(d,away))
 assert.equal(clips[cue][0],65)
 visited.add(cue)
 m.lineHud45((k,label)=>k+' '+label,d)
 assert(ui.innerHTML.includes(clips[cue][1]))
 const steps=m.lineSteps45(d)
 for(const [i,[label]] of steps.entries())assert(ui.innerHTML.includes((steps.length===1?'e':i+1)+' '+label))
 const snapshot=restore(d),n=calls.enter
 press(d,'r')
 assert.equal(calls.enter,n+1)
 press(d,'9')
 if(steps.length>1){press(d,'e');press(d,'enter')}
 assert.deepEqual(d,snapshot)
 // Put every line, including both photo acknowledgments and callbacks, on hold.
 press(d,'escape')
 assert.equal(d.hold45,cue)
 assert.equal(d.line45,null)
 if(photo<0)assert.match(m.receipt45(d),/on hold/)
 assert(m.validLine45(restore(d),away))
 Object.assign(d,restore(d))
 pickUp(d,cue)
 assert.deepEqual(d,snapshot)
 holds++
}
function revisit(d,photo){
 const b=d.supper45
 assert(m.supperVisit45(b))
 for(let i=0;i<10&&b.node!=='exit';i++){
  assert.deepEqual(m.kitchenLine45(d),supper.lines[b.node])
  assert(m.supperTurn45(b))
 }
 assert.equal(b.node,'exit')
 assert(m.validSupper45(restore(b)))
 const reply='reply'+photo
 assert.deepEqual(m.kitchenLine45(d),photo<0?supper.lines.exit:clips[reply])
 if(photo>=0){assert.equal(clips[reply][0],33);visited.add(reply)}
}
function play(b,photo,ask,route){
 const d=state(restore(b))
 assert.match(m.receipt45(d),/Station Six/)
 pickUp(d,'voice')
 const unlocks=calls.unlock
 press(d,'m');assert(s.mute15)
 press(d,'m');assert(!s.mute15)
 assert.equal(calls.unlock,unlocks+1)
 for(const cue of route){
  checkCue(d,cue,-1)
  if(cue==='offer')break
  press(d,'e')
 }
 assert.equal(m.lineSteps45(d).length,4)
 if(ask){
  press(d,'1');checkCue(d,'why',-1)
  press(d,'enter');checkCue(d,'terms',-1)
  assert.equal(m.lineSteps45(d).length,3)
 }
 press(d,String(photo+(ask?1:2)))
 for(const cue of [outcomes[photo],'later'+photo]){
  checkCue(d,cue,photo)
  assert.deepEqual(m.lineSteps45(d),[['Hang up',null]])
  press(d,ask?'enter':'e')
  assert.equal(d.line45,null)
  assert.equal(d.hold45,null)
  assert.equal(d.photo45,photo)
  assert(m.validLine45(restore(d),away))
  const receipt=m.receipt45(d),paid={kit:6,share:3,eli:0}[b.pay]
  assert(receipt.includes(['On the wall until Monday','A half strip each','The two empty chairs'][photo]))
  assert(receipt.includes('Kit paid '+paid+'d.')&&receipt.includes('I paid '+(6-paid)+'d.'))
  revisit(d,photo)
  if(cue===outcomes[photo])pickUp(d,'later'+photo)
 }
 assert.deepEqual(d.supper45.history,b.history)
 plays++
}

const sample=meal(0,0,0,false)
const active={...state(sample),line45:'voice'}
for(const bad of [
 {supper45:null},{supper45:m.supperStart45()},{hold45:'voice'},{atTable45:true},
 {hearing44:'hearing'},{phone44:'call'},{site:0},{deck44:[50,1]},{level:0},
 {elevator:{}},{ship:{pilot:true}},{board:{phase:'cabin'}},
 ...[-2,3,.5,'0',null,undefined].map(photo45=>({photo45})),
 ...['constructor','__proto__','',5,false,{},[],undefined].flatMap(c=>[{line45:c},{line45:null,hold45:c}])
])assert.equal(m.validLine45({...active,...bad},at),false,JSON.stringify(bad))
assert(m.validLine45(state(null),away))
assert(!m.validLine45({...state(null),photo45:0},at))
for(const d of [state(null),state(m.supperStart45()),{...state(sample),atTable45:true},state(sample)]){
 const before=restore(d)
 r.d.half39.pos=d.supper45?.done&&!d.atTable45?away:at
 m.beginLine45(r,d,q)
 assert.deepEqual(d,before)
}
assert.deepEqual(calls,{enter:0,cancel:0,unlock:0})
r.d.half39.pos=at

for(const pay of [0,1,2])for(const mark of [0,1])for(const place of [0,1])for(const heard of [false,true]){
 const b=meal(pay,mark,place,heard)
 const route=['voice',b.pay,mark?'draw':'sign',...(heard?['echo']:[]),place?'far':'near','offer','why','terms']
 branches.add(route.join('/'))
 revisit(state(restore(b)),-1)
 // A genuine cue from a different story branch must also be rejected.
 for(const photo45 of [-1,0,1,2])for(const cue of Object.keys(clips)){
  const allowed=(photo45<0?route:[outcomes[photo45],'later'+photo45]).includes(cue)
  const d={...state(b),photo45}
  assert.equal(m.validLine45({...d,line45:cue},at),allowed,cue)
  assert.equal(m.validLine45({...d,hold45:cue},away),allowed,cue)
 }
 for(const photo of [0,1,2])for(const ask of [false,true])play(b,photo,ask,route)
}
assert.equal(branches.size,24)
assert.equal(plays,144)
assert.equal(visited.size,21)
assert.deepEqual(visited,new Set(Object.keys(clips)))

// Verify both banks against the shipped recordings, without a generated audio45.json.
// MPEG-2 Layer III at 24 kHz has 576 samples per frame. Skip the encoder's Info frame.
function checkRecording(key,duration){
 const bytes=readFileSync(path('voices45/'+key+'.mp3'))
 let offset=0
 if(bytes.toString('ascii',0,3)==='ID3')
  offset=10+bytes.subarray(6,10).reduce((n,b)=>128*n+b,0)
 const start=offset,info=bytes.indexOf('Info',offset)
 assert(info>start&&info<start+100,key)
 assert.equal(bytes.readUInt32BE(info+12),bytes.length-start,key)
 let frames=0
 while(offset<bytes.length){
  assert.equal(bytes.readUInt16BE(offset)&0xfffe,0xfff2,key)
  const format=bytes[offset+2],kbps=[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160][format>>4]
  assert(kbps&&((format>>2)&3)===1,key)
  offset+=3*kbps+((format>>1)&1)
  frames++
 }
 assert.equal(offset,bytes.length,key)
 assert.equal(frames-1,bytes.readUInt32BE(info+8),key)
 assert(Math.abs((frames-1)*576/24000-duration)<.08,key)
}
const timing=JSON.parse(read('timing45.json')),keys=new Set(),texts=new Set()
for(const [actor,text] of [...Object.values(supper.lines),...Object.values(clips)]){
 assert([29,33,65].includes(actor)&&text.trim()===text&&text.length&&!texts.has(text),text)
 texts.add(text)
 const key=actor+'_'+createHash('sha256').update(text).digest('hex').slice(0,14)
 assert(!keys.has(key)&&Object.hasOwn(timing,key),key)
 keys.add(key)
 const {duration,track}=timing[key]
 assert(Number.isFinite(duration)&&duration>0&&track.length>=4&&track.length%2===0&&track[0]===0,key)
 for(let i=0;i<track.length;i+=2){
  const t=track[i],mouth=track[i+1]
  assert(Number.isInteger(t)&&t<duration*100&&(!i||track[i-2]<t),key)
  assert(Number.isInteger(mouth)&&mouth>=0&&mouth<8,key)
 }
 checkRecording(key,duration)
}
assert.deepEqual(keys,new Set(Object.keys(timing)))
assert.deepEqual(new Set([...keys].map(key=>key+'.mp3')),new Set(readdirSync(path('voices45/')).filter(f=>f.endsWith('.mp3'))))
console.log('Station Six / Night line',{branches:branches.size,plays,holds,clips:visited.size,recordings:keys.size})
