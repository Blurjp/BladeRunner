import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const story=JSON.parse(read('supper45.json'))
const api=Function('supper45',read('supper45.js').replace(/^import .*$/gm,'')+
 '\nreturn {supperStart45,supperTurn45,supperBalance45,supperVisit45,validSupper45}')(story)
const {supperStart45:start,supperTurn45:act,supperBalance45:balance,supperVisit45:visit,validSupper45:valid}=api
const clone=o=>JSON.parse(JSON.stringify(o))
const bit=[0,1],three=[0,1,2],outcomes=[-1,...three]
const paths=new Set(),heard=new Set(),nodes=new Set(),edges=new Set()
const names=['kit','share','eli'],together=['together','quiet']
const answers=['name','sketch'],history=['hearing','ticketBack','escort']
const voices=new Set()
for(const [cue,[actor,text]] of Object.entries(story.lines)){
 assert(story.nodes[cue]&&[33,29,65].includes(actor),cue)
 assert(text.length>0&&text===text.trim()&&!voices.has(text),cue)
 voices.add(text)
}
for(const [key,n] of Object.entries(story.nodes)){
 if(n.card)assert(story.cards[n.card],key)
 for(const target of [n.next,...Object.values(n.to||{}),...(n.choices||[]).map(x=>x[1])].filter(Boolean))assert(story.nodes[target],target)
 if(!n.action&&!n.route&&!n.card&&!n.choices)assert(story.lines[key],key)
}
assert.equal(story.title,'The One Who Pays')
assert(valid(null))
assert(!valid({}))
assert(!valid(undefined))
assert.equal(start().node,'chair')
assert.equal(start().fare,'_')
assert.equal(start({choice:1,post:3,delivered:false}).fare,1)
assert.equal(start({choice:2,post:4,delivered:false}).fare,2)
assert.equal(start({choice:-1,listened:true}).heard,'_')

let meals=0,restores=0,revisits=0
function save(b){
 const copy=clone(b)
 assert(valid(copy),JSON.stringify(b))
 restores++
 return copy
}
function refused(b,key){
 const copy=clone(b)
 assert.equal(act(b,key),false)
 assert.deepEqual(b,copy)
}
function play(h,press,kitchen,choice,expected){
 const ledger=[{ending:press},{ending:kitchen}]
 let b=start(h,ledger)
 const trace=[]
 assert.equal(b.heard,h.choice>=0&&h.listened?'yes':'_')
 assert.equal(b.press,press<0?'_':press)
 assert.equal(b.kitchen,kitchen<0?'_':kitchen)
 let claimed=false
 while(!b.done){
  const key=b.node,n=story.nodes[key]
  assert(!n.route&&b.history.length<64,key)
  trace.push(key)
  nodes.add(key)
  if(story.lines[key])heard.add(key)
  if(key==='tab'){
   b.tear=.407
   b=save(b)
   assert.equal(b.tear,.407)
   assert(!act(b))
   b.tear=1
  }
  if(key==='rail'){
   assert.equal(b.detent,1)
   b.detent=(choice.rail+1)%3
   b=save(b)
   const preview=balance(b)
   assert.deepEqual(preview,{fromKit:6-3*b.detent,fromEli:3*b.detent,tin:6,settled:false})
   b.detent=choice.rail
   claimed=true
  }
  const i=choice[key]??0
  if(n.choices)edges.add(key+'/'+i)
  assert(act(b,i),key)
  if(claimed)assert.deepEqual(balance(b),{fromKit:6-3*choice.rail,fromEli:3*choice.rail,tin:3*choice.rail,settled:true})
  else assert.equal(balance(b).settled,false)
  if(meals%79===0)b=save(b)
 }
 assert.equal(b.node,'end')
 nodes.add(b.node)
 b=save(b)
 assert.deepEqual([b.pay,b.mark,b.note,b.place],[names[choice.rail],answers[choice.answer],choice.chairNote===1,together[choice.yes]])
 assert.equal(trace[trace.indexOf('eve')+1],expected)
 assert.equal(trace[trace.indexOf('askEve')+1],!choice.askEve?'earned':h.choice>=0&&h.listened?'string':'slow')
 assert.equal(trace[trace.indexOf('printer')+1],['blank','seal','blue'][press]??'edge')
 assert.equal(trace[trace.indexOf('tab')+1],['published','burnt','stubs'][kitchen]??'normal')
 assert.equal(trace[trace.indexOf('push')+1],['paidBack','sharedBack','returnedBack'][choice.rail])
 assert.equal(trace[trace.indexOf('push')+2],choice.answer?'turn':'read')
 assert.equal(trace[trace.indexOf('yes')+1],choice.yes?'space':expected==='friday'?'upstairs':'mug')
 assert.equal(trace.at(-1),['guest','centre','host'][choice.rail])
 assert(!act(b))
 const receipt=clone(b.history),paid=balance(b)
 for(let repeat=0;repeat<(meals%97===0?8:1);repeat++){
  assert(visit(b))
  for(const cue of [choice.yes?'visitTwo':'visitThree',['againKit','againShare','againEli'][choice.rail],'exit']){
   assert.equal(b.node,cue)
   nodes.add(cue)
   if(story.lines[cue])heard.add(cue)
   b=save(b)
   assert.equal(act(b),cue!=='exit')
  }
  assert.deepEqual(b.history,receipt)
  assert.deepEqual(balance(b),paid)
  revisits++
 }
 paths.add(trace.join('/'))
 meals++
}

// Respect the Half Fare constraint that an escort required hearing Eve first.
const contexts=[[{choice:-1},'new']]
for(const choice of three)for(const listened of bit){
 if(choice===2&&!listened)continue
 contexts.push([{choice,listened:!!listened},history[choice]])
 for(const reply of bit){
  const post=2*choice+reply
  contexts.push([{choice,listened:!!listened,post,delivered:true},post===3?'saving':post===4?'friday':history[choice]])
 }
}
for(const [h,expected] of contexts)for(const press of outcomes)for(const kitchen of outcomes)
 for(const chair of bit)for(const askEve of bit)for(const answer of bit)for(const rail of three)
 for(const chairNote of bit)for(const yes of bit)play(h,press,kitchen,{chair,askEve,answer,rail,chairNote,yes},expected)
assert.deepEqual(heard,new Set(Object.keys(story.lines)))
assert.deepEqual(nodes,new Set(Object.keys(story.nodes).filter(k=>!story.nodes[k].route)))
for(const [key,n] of Object.entries(story.nodes))for(const i of (n.choices||[]).keys())assert(edges.has(key+'/'+i))

// A stale preview or a forged return cannot settle the bill or alter prior history.
const fresh=start()
assert(!visit(fresh))
for(const patch of [
 {heard:'yes'},{fare:4},{press:3},{kitchen:null},{pay:'eli'},{done:true},{mark:'name'},{place:'quiet'},
 {tear:NaN},{tear:1},{detent:2},{detent:-1},{visit:true},{history:'bad'},{history:[2]},{history:Array(65).fill(0)}
])assert(!valid({...fresh,...patch}),JSON.stringify(patch))
for(const key of [-1,2,1.5,NaN,'1',null])refused(fresh,key)
while(!fresh.done){
 if(fresh.node==='tab'){
  for(const tear of [-.1,1.01,null,Infinity])assert(!valid({...fresh,tear}))
  for(const tear of [0,.03,.411,.99]){
   fresh.tear=tear
   assert(valid(clone(fresh)))
   refused(fresh,0)
  }
  fresh.tear=1
 }
 if(fresh.node==='rail'){
  refused(fresh,3)
  for(const detent of three)assert(valid({...fresh,detent}))
 }
 assert(act(fresh))
}
assert(!valid({...fresh,pay:'eli'}))
assert(!valid({...fresh,history:fresh.history.slice(1)}))
assert(!valid({...fresh,note:true}))
console.log('Lamplight PASS',meals,'meals,',paths.size,'paths,',revisits,'returns,',restores,'restored saves,',heard.size,'spoken lines')
