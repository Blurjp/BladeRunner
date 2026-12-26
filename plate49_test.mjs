import assert from 'node:assert/strict'
import {first49,valid49,line49,actions49,act49,choosePlace49,script49} from './plate49.mjs'
import {first48,act48,actions48,valid48} from './fare48.mjs'
import {initialTrace48,validTrace48,actTrace48} from './trace48.mjs'

const copy=x=>JSON.parse(JSON.stringify(x))
const script=script49(),bank=new Map(script.map(v=>[v.id,v]))
assert.equal(bank.size,script.length)
assert.equal(new Set(script.map(x=>x.text)).size,bank.size)
assert(script.length>=85&&script.length<=120)
for(const x of script){
 assert.equal(x.speaker,({1:'Tomas Vega',14:'Mika Frost',68:'Eli',69:'June Bell'})[x.actor])
 assert(x.id&&x.emotion&&x.text.trim()===x.text&&x.text.length>0&&x.text.length<180)
}
const used=new Set(),checkpoints=new Map(),tours=new Set(),ends=new Set()
let saves=0,runs=0
function ride(guide,rescue,shared){
 const b=first48()
 let n=0
 while(!b.done){
  const options=actions48(b)
  const i=options.length===1?0:b.at==='marks'?+!shared:
    b.at==='rescue'?+(rescue==='ramp'):b.at==='offer'?+(guide==='tomas'):0
  assert(n++<90&&act48(b,i))
 }
 assert(valid48(b))
 assert.deepEqual([b.guide,b.rescue,b.shared],[guide,rescue,shared])
 return b
}
function sideTrip(b,parcel,reply){
 const t=initialTrace48(),take=(id,i=0)=>assert(actTrace48(b,t,id,i))
 if(parcel){take('hangar');take('hangar',+(parcel==='plain'))}
 if(reply){
  take('lookout');take('lookout');take('dispatch');take('dispatch')
  take('dispatch',+(reply==='wait'))
 }
 assert(validTrace48(t))
 return t
}
function remember(a){
 if(!checkpoints.has(a.at))checkpoints.set(a.at,copy(a))
}
function go(input,places=[],trace=[]){
 const a=copy(input)
 assert(valid49(a),JSON.stringify(a))
 saves++
 remember(a)
 const {at,place}=a,line=line49(a),opts=actions49(a)
 assert(!trace.includes(at)&&trace.length<78)
 assert(line&&bank.has(line.id),at)
 assert.deepEqual(line,{...bank.get(line.id),caption:line.caption})
 assert.equal(typeof line.caption,'string')
 assert.deepEqual(input,a)
 assert(opts.length<=2)
 const ids=[...trace,at]
 const order=places.at(-1)===place?places:[...places,place]
 assert(line.actor!==(a.guide==='mika'?1:14))
 if(line.actor===69)assert.equal(place,'kitchen')
 if(place==='kitchen'||place==='return')assert(a.pump&&a.laundry)
 if(place==='return')assert(a.ask&&a.choice)
 if(at==='stain'){
  assert(a.laundry)
  assert.equal(line.id,a.pump?'clothLast':'clothFirst')
 }
 if(at==='sample'){
  assert(a.pump)
  assert.equal(line.id,a.laundry?'plateLast':'plateFirst')
 }
 if(at==='parcel')assert.equal(line.id,a.parcel)
 if(at==='receiver')assert.equal(line.id,a.reply)
 if(at==='intro')assert.equal(line.id,a.shared?'early':'lateStart')
 if(at==='meal')assert.equal(line.id,a.meal?'meal'+a.meal[0].toUpperCase()+a.meal.slice(1):'bare')
 if(at==='bell'){
  assert(ids.includes('bellCost')&&ids.includes('drainCost')&&ids.includes('split'))
  assert.deepEqual(opts.map(x=>x.data.choice),['bell','drain'])
  assert.match(opts[0].label,/rooms/i)
  assert.match(opts[1].label,/kitchen/i)
 }
 used.add(line.id)
 if(a.done){
  assert.equal(at,'end')
  assert.equal(opts.length,0)
  assert.equal(line.id,'last')
  assert.equal(ids.includes('crust'),!!a.reply)
  assert.equal(ids.includes('parcel'),!!a.parcel)
  assert.equal(ids.includes('receiver'),!!a.reply)
  assert.equal(ids.includes('ring'),a.choice==='bell')
  assert.equal(ids.includes('drain'),a.choice==='drain')
  assert.equal(ids.includes('intro'),a.ask==='eli')
  assert.deepEqual(order,['bay','door','either',a.first,a.first==='pump'?'laundry':'pump','kitchen','return'])
  for(const action of ['load','heave','loaded','takePlate','control','key','bolt','open','hem','dip',
   'stain','spout','catch','sample','match','speak','june','guide','gift','back','proof','dry','streak'])assert(ids.includes(action))
  assert(!act49(a,0)&&!choosePlace49(a,'pump'))
  assert.deepEqual(a,input)
  tours.add(order.join('/'))
  ends.add(JSON.stringify(a))
  runs++
  return
 }
 if(place==='either'){
  assert.equal(opts.length,0)
  assert.equal(a.first,null)
  assert(!act49(a,0))
  for(const pick of ['pump','laundry']){
   const b=copy(a)
   assert(choosePlace49(b,pick))
   assert.equal(b.place,pick)
   assert.equal(b.first,pick)
   assert(!choosePlace49(b,pick==='pump'?'laundry':'pump'))
   go(b,order,ids)
  }
  return
 }
 assert(opts.length)
 for(const [index,option] of opts.entries()){
  assert(option.label&&option.to)
  const b=copy(a)
  assert(act49(b,index))
  assert.equal(b.at,option.to)
  if(option.data)for(const [k,v] of Object.entries(option.data))assert.equal(b[k],v)
  go(b,order,ids)
 }
}
for(const guide of ['mika','tomas'])for(const rescue of ['axle','ramp'])for(const shared of [false,true]){
 const b=ride(guide,rescue,shared)
 for(const parcel of [null,'signed','plain'])for(const reply of parcel?[null,'knock','wait']:[null]){
  const trace=sideTrip(b,parcel,reply)
  for(const meal of [null,'kit','share','eli']){
   const d={fare48:{b,trace},supper45:{done:!!meal,pay:meal}}
   const before=copy(d)
   const a=first49(d)
   assert.deepEqual([a.parcel,a.reply,a.meal],[parcel,reply,meal])
   assert.equal(a.place,'bay')
   go(a)
   assert.deepEqual(d,before)
  }
 }
}
assert.equal(runs,2*2*2*7*4*2*2*2)
assert.equal(ends.size,runs)
assert.equal(tours.size,2)
assert.deepEqual(used,new Set(bank.keys()))
for(const x of [null,undefined,{}, {fare48:{b:first48()}}])assert.equal(first49(x),null)
const last=ride('mika','axle',true)
const partial=first49({fare48:{b:last,trace:{hangar:1,parcel:'signed',reply:'wait'}},supper45:{done:false,pay:'kit'}})
assert.equal(partial.meal,null)
assert.equal(partial.reply,null)
assert.equal(partial.parcel,null)
assert(!valid49(null)&&!valid49({})&&!valid49([]))
assert.equal(line49(null),null)
assert.deepEqual(actions49(null),[])
for(const a of checkpoints.values()){
 const old=copy(a)
 for(const ix of [undefined,null,true,NaN,Infinity,1.3,'0',-1,actions49(a).length])assert(!act49(a,ix))
 for(const dest of ['','door','bay','kitchen','return','__proto__','either',null,1])assert(!choosePlace49(a,dest))
 if(a.place!=='either')assert(!choosePlace49(a,'laundry')&&!choosePlace49(a,'pump'))
 assert.deepEqual(a,old)
 const invalid=[{at:'constructor'},{place:'bad'},{guide:'elliott'},{rescue:'both'},{meal:'none'},
  {shared:1},{reply:'knock',parcel:null},{done:!a.done},{laundry:!a.laundry},{pump:!a.pump}]
 for(const patch of invalid){
  const bad={...a,...patch}
  assert(!valid49(bad),a.at+' '+JSON.stringify(patch))
 }
}
for(const [at,patch] of [['meet',{ask:'guide'}],['open',{first:'pump'}],['sample',{choice:'bell'}],
 ['hem',{first:'pump',pump:false}],['either',{first:'laundry'}],['drain',{choice:'bell'}],
 ['ring',{choice:'drain'}],['dry',{choice:null}],['back',{ask:null}]]){
 const bad={...checkpoints.get(at),...patch},before=copy(bad)
 assert(!valid49(bad))
 assert(!act49(bad,0))
 assert(!choosePlace49(bad,'pump'))
 assert.deepEqual(bad,before)
}
console.log('The Clean Plate PASS',used.size,'cues,',checkpoints.size,'states,',saves,'saved moments,',runs,'full routes')
