import assert from 'node:assert/strict'
import {walkable48} from './apron48.js'
import {first48,valid48,actions48,act48} from './fare48.mjs'
import {initialTrace48,validTrace48,locations48,traceAt48,traceView48,actTrace48} from './trace48.mjs'

const copy=x=>JSON.parse(JSON.stringify(x))
const places=locations48.map(x=>x.id)
assert.deepEqual(places,['dispatch','lookout','hangar'])
assert(Object.isFrozen(locations48))
const start=initialTrace48()
assert(validTrace48(start))
assert.notStrictEqual(start,initialTrace48())
assert.equal(traceAt48(0,-2.45),null)
for(const arg of [undefined,null,NaN,Infinity,'0',{},[]]){
 assert.equal(traceAt48(arg,-12),null)
 assert.equal(traceAt48(-12,arg),null)
}

// Reach all three interaction circles from the boarding door on the actual
// North Apron collision floor. A 25 cm orthogonal grid avoids crossing walls.
const key=(x,z)=>x+','+z
const from=[0,-10],queue=[from],visited=new Set([key(...from)])
for(let i=0;i<queue.length;i++){
 const [x,z]=queue[i]
 for(const [a,b] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]]){
  if(visited.has(key(a,b))||!walkable48(a/4,b/4))continue
  visited.add(key(a,b))
  queue.push([a,b])
 }
}
for(const {id,x,z,name} of locations48){
 assert(walkable48(x,z)&&name)
 assert.equal(traceAt48(x,z),id)
 assert(visited.has(key(Math.round(x*4),Math.round(z*4))),id)
 assert(queue.some(([a,b])=>traceAt48(a/4,b/4)===id))
 for(const other of locations48)if(id!==other.id)assert(Math.hypot(x-other.x,z-other.z)>3.1)
}
function play(mask,meal=null){
 const b=first48({supper45:meal?{done:true,pay:meal}:null})
 let pick=0
 for(let j=0;!b.done&&j<100;j++){
  const n=actions48(b).length
  assert(act48(b,n===2?mask>>pick++&1:0))
 }
 assert(valid48(b)&&b.done&&b.at==='end')
 return b
}
const b=play(0),original=copy(b)
for(const bad of [undefined,null,'dispatch',[],{}, {...start,hangar:-1},
 {...start,lookout:1.5},{...start,dispatch:3},{...start,reply:'knock'},
 {...start,parcel:'plain'},{...start,hangar:2},{...start,extra:'unexpected'},
 {...start,hangar:2,parcel:'unsigned'},{...start,dispatch:3,reply:'wait',hangar:2,parcel:'plain'}]){
 assert(!validTrace48(bad))
 assert(!actTrace48(b,bad,'hangar',0))
 assert.equal(traceView48(b,bad,'hangar'),null)
}
for(const id of [null,[],{},undefined,'__proto__','toString','salt','reply','parcel']){
 assert.equal(traceView48(b,start,id),null)
 assert(!actTrace48(b,start,id,0))
}
for(const early of [null,undefined,first48(),{...b,at:'offer'},{...b,done:false}]){
 for(const id of places){
  assert.equal(traceView48(early,start,id),null)
  assert(!actTrace48(early,start,id,0))
 }
}
const states=new Map(),completions=new Set()
let routes=0,longest=0
function explore(input,path){
 const t=copy(input),prior=copy(t)
 assert(validTrace48(t))
 states.set(JSON.stringify(t),t)
 let next=0
 for(const id of places){
  const view=traceView48(b,t,id)
  assert(view&&view.text&&view.caption&&view.title)
  assert(Array.isArray(view.actions)&&view.actions.length<=2)
  assert.deepEqual(view,traceView48(b,copy(t),id))
  for(const index of [-1,null,undefined,0.25,'0',NaN,view.actions.length])assert(!actTrace48(b,t,id,index))
  assert.deepEqual(t,prior)
  if(id==='dispatch'&&t.dispatch===2){
   assert.equal(view.actions.length,t.lookout===2&&t.hangar===2?2:0)
  }
  for(const [index,label] of view.actions.entries()){
   assert(label&&path.length<7)
   const step=copy(t)
   assert(actTrace48(b,step,id,index))
   assert.equal(step[id],t[id]+1)
   assert.deepEqual(b,original)
   next++
   explore(step,[...path,id+index])
  }
 }
 if(!next){
  assert.equal(path.length,7)
  assert.equal(t.dispatch,3)
  assert(t.reply&&t.parcel)
  completions.add(t.parcel+'/'+t.reply)
  routes++
 }
}
explore(start,[])
assert.equal(states.size,40)
assert.equal(routes,360)
assert.equal(completions.size,4)
assert.deepEqual(start,initialTrace48())
assert.deepEqual(b,original)

// Cross-location consequences appear only after discovery, in any order.
// A saved meal, rescue, guide and trust choice each change the actual prose.
const outcomes=new Set(),gifts=new Set(),responded=new Set(),calls=new Set()
for(let mask=0;mask<32;mask++)for(const meal of [null,'kit','share','eli']){
 const fare=play(mask,meal),unchanged=copy(fare)
 for(const t of states.values()){
  const inspect=id=>traceView48(fare,t,id).text
  for(const id of places){
   const text=inspect(id)
   longest=Math.max(longest,text.length)
   assert(text.length<280&&!/undefined|null|<|>/.test(text))
   if(!meal)assert(!/\bKit\b/.test(text))
   if(!t.reply)assert(!/warm crust|go(ne)? over the letters|my little stumble/.test(text))
  }
  if(t.dispatch===0)outcomes.add(inspect('dispatch'))
  if(t.lookout===2){
   const view=inspect('lookout')
   if(t.hangar!==2)assert(!view.includes('seventh'))
   if(t.hangar===2&&!t.reply){
    assert(view.includes('seventh'))
    assert.equal(view.includes('my name'),t.parcel==='signed')
   }
   if(t.reply)responded.add(view)
  }
  if(t.reply){
   gifts.add(inspect('hangar'))
   calls.add(inspect('dispatch'))
   assert(inspect('hangar').includes(fare.guide==='mika'?'Mika':'Tomas'))
  }
 }
 assert.deepEqual(fare,unchanged)
}
assert.equal(outcomes.size,2)
assert.equal(gifts.size,16)
assert.equal(calls.size,4)
assert.equal(responded.size,4)
console.log('North Apron PASS ·',places.length,'walkable sites,',states.size,'portable states,',routes,
 'action orders,',gifts.size,'gift variants, longest card',longest,'characters')
