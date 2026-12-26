import assert from 'node:assert/strict'
import {ticket60} from './ticket60.mjs'
import {arc59,advanceArc59} from './outside59.mjs'
import {after60,advance60,docks60,first60,inspectReturn60,locations60,panes60,status60} from './return60.mjs'

// Real histories, including the pay office promise and both forms of the letter.
const starts=Array.from({length:6},(_,i)=>ticket60(i))
// Each ticket used the right tool at 206. Replay a seventh legal route
// without the spare reflector to reach the remaining sky/pane pairs.
const alternate=structuredClone(starts[5])
const history=alternate.outside59.log.filter(id=>id!=='go')
delete alternate.outside59
for(let n=0;n<178;n++){
 const s=arc59(alternate)
 if(s.done)break
 const ids=s.row.choices.map(([id])=>id)
 const next=ids[0]==='go'?'go':history.shift()
 const action=({pane0:'pane',shade:'brace',empty:'square'})[next]||next
 assert.ok(advanceArc59(alternate,action,0),action)
}
assert.equal(arc59(alternate).result.mark,'one')
assert.equal(arc59(alternate).result.letter,'square')
assert.equal(history.length,0)
starts.push(alternate)
const previous=starts.map(w=>arc59(w))
const copy=value=>JSON.parse(JSON.stringify(value))
const coverage={outcome:new Set(),pane:new Set(),conditions:new Set(),fare:new Set(),crew:new Set(),version:new Set()}
const echoes=new Map()
let steps=0,runs=0,assisted=0,longest=0
// Crew relief is contingent on evidence AND consent. Reading the wire can
// uncover the crew's involvement, never undo a promise of confidentiality.
const paths=[
 // deal, evidence, call, ink, sharp, terms, first
 ['small','pass','loop','blue',true,'crew','slip'],
 ['trade','boat','horn','wind',false,'crew','press60'],
 ['keep','boat','loop','blue',true,'hearing','press60'],
 ['small','pass','horn','blue',false,'pay','slip'],
 ['small','ward','horn','white',true,'hearing','slip'],
 ['trade','pass','horn','blue',true,'pay','press60'],
 ['small','boat','loop','wind',false,'crew','slip'],
 ['keep','ward','horn','white',false,'pay','press60'],
 ['trade','ward','loop','white',true,'hearing','slip'],
 ['small','pass','loop','wind',true,'pay','press60'],
 ['small','pass','horn','wind',false,'pay','slip'],
 ['keep','boat','loop','white',false,'hearing','press60']
]
function reject(w,k){
 const before=JSON.stringify(w.return60)
 assert.equal(advance60(w,k),false)
 assert.equal(JSON.stringify(w.return60),before)
}
function bad(prev,record){
 assert.equal(inspectReturn60({return60:record},prev),null)
}
function dial(w,prev,s,help){
 const record=copy(w.return60)
 const here=()=>inspectReturn60(w,prev)
 const invalid=[false,'0',null,4.01,-5,5,NaN,Infinity]
 for(const n of invalid)bad(prev,{...record,dial:n})
 for(const n of [0,-1,1.2,4,'2',NaN])bad(prev,{...record,miss:n})
 for(const k of ['left','go','assist',null,'focus0','stern0'])reject(w,k)
 assert.ok(advance60(w,'focus'))
 assert.equal(here().miss,1)
 assert.equal(here().offset,s.offset)
 reject(w,'assist')
 assert.deepEqual(here(),status60(copy(w)))
 assert.deepEqual(record.log,w.return60.log)
 if(help){
  assert.ok(advance60(w,'focus'))
  assert.equal(here().miss,2)
  assert.ok(advance60(w,'assist'))
  assisted++
 }else{
  for(let i=0;i<4;i++)assert.ok(advance60(w,'focus'))
  assert.equal(here().miss,3)
  for(let i=0;i<12;i++)assert.ok(advance60(w,'minus'))
  assert.equal(here().offset,-4)
  for(let i=0;i<12;i++)assert.ok(advance60(w,'plus'))
  assert.equal(here().offset,4)
  for(let i=0;i<4;i++)assert.ok(advance60(w,'minus'))
 }
 assert.equal(here().offset,0)
 assert.equal(here().aligned,false)
 assert.deepEqual(here(),status60(copy(w)))
 assert.deepEqual(record.log,w.return60.log)
 assert.ok(advance60(w,'focus'))
 assert.equal(here().aligned,true)
 assert.equal(here().miss,0)
 assert.deepEqual(w.return60,{v:60,log:[...record.log,'focus']})
 // The two ways of achieving registration must replay identically.
 assert.deepEqual(here(),inspectReturn60({return60:w.return60},prev))
 reject(w,'focus');reject(w,'plus');reject(w,'assist')
}
for(const [i,base] of starts.entries())for(const [j,route] of paths.entries()){
 const w=structuredClone(base),prev=previous[i],d=prev.result
 assert.ok(prev.done&&prev.v===59)
 assert.deepEqual(status60(w).targets,['iris'])
 assert.equal(w.return60,undefined)
 for(const key of ['stern','stern0','pay','go','assist',null])reject(w,key)
 const [deal,proof,call,ink,sharp,terms,first]=route
 const weather=(j+i)%5,sky=[0,1,3,2,4][weather],skyName=['Rain','Fog','Gale','Snow','Clear'][sky]
 const index=(sky+(d.letter==='square'?1:0)+(d.mark==='two'?1:2))%3
 const read=panes60[(index+(sharp?0:1+i%2))%3]
 const seat=(i+j)%2?'official':'visitor',ask=['name','key','space'][(i+j)%3]
 const way=(i+j)%2?'beth':'leave',hand=(i+j)%3?'wait':'tell'
 const want=[deal,read,ask,seat,first,call,ink,proof==='pass'?'pass':'desk',proof,terms,way,hand]
 const lines=[],places=[]
 const outcome=terms==='crew'?deal==='trade'?'refused':'split':terms
 let done
 for(let n=0;n<190;n++){
  const s=inspectReturn60(w,prev)
  assert.ok(s)
  if(s.done){done=s;longest=Math.max(n,longest);break}
  assert.equal(s.result,null)
  assert.equal(after60(s,'counter'),'')
  if(n%13===0)assert.deepEqual(s,status60(copy(w)))
  const row=s.row,choices=row.choices.map(([key])=>key)
  assert.ok(choices.length&&choices.length<=3)
  assert.equal(new Set(choices).size,choices.length)
  for(const [,title] of row.choices)assert.ok(title&&!/undefined|\[object|[\u4e00-\u9fff]/u.test(title))
  if(row.walk){
   assert.deepEqual(s.targets,choices)
   for(const id of choices)assert.ok(locations60[id]&&docks60[id])
  }else{
   assert.ok(row.speaker&&row.text&&locations60[row.place])
   assert.ok(!/undefined|\[object|[\u4e00-\u9fff]/u.test(row.text))
   assert.deepEqual(s.targets,[row.place]);lines.push(row.text)
  }
  if(row.dial){
   assert.equal(s.index,index);assert.equal(s.sky,sky)
   assert.equal(s.offset,[-2,3,-3,2,-1][sky])
   assert.equal(s.aligned,false)
   dial(w,prev,s,(j+i)%2===0)
   steps++;continue
  }
  if(choices.includes('left')){
   assert.deepEqual(choices,panes60)
   assert.equal(s.aligned,true)
   assert.equal(s.offset,0)
  }
  if(choices.includes('hearing')){
   const crew=deal!=='keep'&&(proof==='boat'||(sharp&&deal==='small'&&ink==='blue'))
   assert.equal(choices.includes('crew'),crew)
   if(!crew){
    reject(w,'crew')
    bad(prev,{v:60,log:[...w.return60.log,'crew']})
   }
   coverage.crew.add(deal+':'+crew)
  }
  const id=choices.length===1?choices[0]:want.find(k=>choices.includes(k))
  assert.ok(id,'No decision for '+choices.join('/'))
  if(row.walk)places.push(id)
  if(id==='stern'){
   for(const badWeather of [undefined,null,'1',NaN,5,-1,1.4]){
    w.weather=badWeather;reject(w,id)
   }
   w.weather=weather
   reject(w,'stern'+sky)
  }
  assert.ok(advance60(w,id))
  assert.deepEqual(Object.keys(w.return60).sort(),['log','v'])
  assert.equal(w.return60.log.at(-1),id==='stern'?id+sky:id)
  if(id==='stern'){
   // The two prints retain the sky at capture, even after a change at sea.
   w.weather=(weather+1)%5
   assert.equal(status60(w).sky,sky)
  }
  steps++
 }
 assert.ok(done&&!done.row&&done.targets.length===0&&done.settled&&done.skip)
 assert.deepEqual(places,['iris','stern','counter',first,first==='slip'?'press60':'slip','counter',
  ...(proof==='pass'?[]:['console','counter']),'back'])
 assert.deepEqual(done.result,{deal,read,seat,first,ink,call,ask,proof,terms:outcome,way,hand,sky,sharp,index,version:d.version})
 assert.equal(done.open,terms==='hearing')
 assert.equal(done.paid,ink==='blue')
 assert.equal(done.sharp,sharp)
 assert.deepEqual(done,status60(copy(w)))
 assert.deepEqual(done,inspectReturn60({return60:copy(w.return60)},prev))
 assert.deepEqual(arc59(w),prev)
 assert.deepEqual({...w,weather:base.weather,return60:undefined},{...base,return60:undefined})
 assert.ok(done.book.some(line=>line.startsWith(skyName+' at the stern.')))
 const text=lines.join(' ')
 assert.equal(text.includes('I do my own corrections'),d.edit==='amend')
 assert.equal(text.includes('Ada’s drawing'),d.letter==='square')
 assert.equal(text.includes('I gave Finn my word'),d.loan==='cover')
 assert.equal(text.includes('Use my badge number'),d.loan==='cover'&&terms==='hearing')
 assert.equal(text.includes('the order.'),ask==='space')
 assert.equal(text.includes('glimmer in the steam'),!sharp)
 assert.equal(text.includes('The hand is inside'),sharp)
 assert.equal(text.includes('The last call is in Eli’s voice'),ink==='white'&&call==='horn'&&first==='slip')
 assert.equal(text.includes('The ward number comes up'),proof!=='pass')
 assert.equal(text.includes('I won’t.'),outcome==='refused')
 assert.equal(text.includes('I’ll give you two hours'),outcome==='split')
 assert.equal(text.includes('I left my book in the office'),seat==='visitor')
 for(const id of ['iris','counter','slip','press60','console','stern','board','helm']){
  const line=after60(done,id)
  assert.ok(line)
  if(!echoes.has(id))echoes.set(id,new Set())
  echoes.get(id).add(line)
 }
 assert.equal(after60(done,'missing'),'')
 assert.equal(after60(done,'slip').includes('no ward number'),proof==='pass')
 assert.equal(after60(done,'board').includes('Beth'),way==='beth')
 assert.equal(after60(done,'stern').includes('sealed'),hand==='wait')
 assert.equal(after60(done,'helm').includes('two sentences'),ask==='space')
 assert.equal(after60(done,'press60').includes('shreds'),ink==='wind')
 reject(w,'go')
 const log=w.return60.log
 assert.equal(log.filter(k=>k.startsWith('stern')).length,1)
 assert.ok(log.every(k=>!['minus','plus','assist'].includes(k)))
 for(const token of ['stern','stern5','stern00','stern-1',false,null,{},'focus']){
  bad(prev,{v:60,log:log.map(k=>k==='stern'+sky?token:k)})
 }
 bad(prev,{v:60,log:[...log,'go']})
 bad(prev,{v:60,log:log.filter(k=>k!=='focus')})
 bad(prev,{...w.return60,dial:0})
 bad(prev,{...w.return60,miss:1})
 bad(prev,{...w.return60,result:done.result})
 coverage.outcome.add(outcome)
 coverage.pane.add(sky+':'+index)
 coverage.conditions.add(sky+':'+sharp)
 coverage.version.add(d.version)
 coverage.fare.add(first+':'+call+':'+ink)
 runs++
}
const base=starts[0],prev=previous[0]
assert.deepEqual(first60(),{v:60,log:[]})
assert.equal(status60({...base,outside59:undefined}),null)
assert.equal(status60({...base,outside59:{v:59,log:[]}}),null)
assert.equal(inspectReturn60(base,{...prev,done:false}),null)
assert.equal(inspectReturn60(base,{...prev,v:58}),null)
for(const d of [null,[],{},false,{v:60},{v:59,log:[]},{v:60,log:'go'},
 {v:60,log:['iris',{}]},{v:60,log:['go']},{v:60,log:Array(191).fill('go')},
 {...first60(),offset:0},{...first60(),dial:0},{...first60(),miss:1}]){
 bad(prev,d)
 const w={...base,return60:d}
 assert.equal(status60(w),null)
 reject(w,'iris')
}
assert.deepEqual([...coverage.outcome].sort(),['hearing','pay','refused','split'])
assert.equal(coverage.version.size,4)
assert.equal(coverage.pane.size,15)
assert.equal(coverage.conditions.size,10)
assert.equal(coverage.crew.size,5)
assert.equal(coverage.fare.size,12)
assert.equal(runs,84)
assert.equal(assisted,42)
for(const [id,variants] of echoes)assert.equal(variants.size,['iris','counter'].includes(id)?4:2,id)
console.log('The Return Fare',{runs,steps,longest,assisted,terms:[...coverage.outcome]})
