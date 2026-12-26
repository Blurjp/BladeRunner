import assert from 'node:assert/strict'
import {history59,readFare59} from './fare59.mjs'
import {history58} from './fare58.mjs'
import {arc59,advanceArc59,sound59,echo59,inspectOutside59,first59,sky59,places59} from './outside59.mjs'
import {arc58} from './delivery58.mjs'
const starts=Array.from({length:6},(_,i)=>history59(i))
const histories=starts.map(w=>arc58(w))
const versions=new Set(),seen=new Set(),evidence=new Set(),outcomes=new Set(),answered=new Set()
let steps=0,paths=0,assists=0,max=0
const keys=['red','amber','green']
for(let i=0;i<6;i++)for(let j=0;j<10;j++){
 const w=structuredClone(starts[i]),prev=histories[i]
 assert.equal(prev.done,true)
 assert.deepEqual(arc59(w).targets,['alley'])
 assert.equal(advanceArc59(w,'cost',0),false)
 assert.equal(w.outside59,undefined)
 const sky=j%5,order=j<5?'bell':'pane',good=j%3===0
 const promise=['wait','compare','doubt'][(j+i)%3],edit=j%2?'return':'amend'
 const loan=j%4?'credit':'cover',witness=(i+j)%2?'ask':'later'
 const solve=sky59[sky][2],tool=good?solve:solve==='shade'?'brace':'shade'
 const extra=prev.result.trust==='exact'||loan==='cover'
 const cost=loan==='credit'&&(witness==='ask'||good||extra)
 const trace=i%2?'hem':'ear',errors=j%4
 const version=cost&&j%3===1?'cost':(j+i)%3===0?'hold':edit==='return'?'own':'clerk'
 const want=[promise,loan,order,trace,tool,witness,edit,['why','price','boy'][(j+i)%3],version,i%2?'empty':'square']
 const lines=[],events=[]
 for(let n=0;n<=178;n++){
  const s=inspectOutside59(w,prev)
  assert(s)
  if(s.done){
   assert(!s.row&&!s.targets.length)
   assert.deepEqual(s,arc59(w))
   assert.deepEqual(arc58(w),prev)
   assert.equal(s.slips,errors)
   assert.equal(s.assist,errors===3)
   assert.equal(s.catches,3)
   assert(s.gone&&s.tray&&s.lit)
   assert.equal(s.double,extra||good)
   assert.equal(s.reflector,extra)
   const r=s.result
   assert.deepEqual([r.first,r.edit,r.letter,r.trace,r.mark,r.version,r.promise,r.loan,r.witness,r.sky],
    [order,edit,want.at(-1),trace,extra||good?'two':'one',version,promise,loan,witness,sky])
   assert.equal(r.signal,prev.result.signal)
   assert.equal(r.record,prev.result.record)
   const all=lines.join(' ')
   assert.equal(all.includes('My back stairs'),prev.result.trust==='exact')
   assert.equal(all.includes('He did the thumb thing'),witness==='ask')
   assert.equal(all.includes('strip with her name'),edit==='amend')
   assert.equal(all.includes('show up inside')||all.includes('shows up inside'),!good&&extra)
   for(const k of ['helm','desk','gate','shed','room','alley','pane','bell'])assert(!!echo59(s,k))
   assert.equal(echo59(s,'desk').includes('writing pads'),edit==='amend')
   versions.add(echo59(s,'helm'));outcomes.add(r.version);evidence.add(r.mark)
   seen.add(r.record+' '+r.first+' '+r.sky);answered.add(r.law)
   for(const [key,count] of [['ratchet',3],['jam',errors],['slide',1],['glass',!good&&extra?2:1],['paper',1]])
    assert.equal(events.filter(v=>v===key).length,count,key)
   paths++;max=Math.max(max,n);if(s.assist)assists++
   assert.equal(advanceArc59(w,'go'),false)
   const reload=readFare59(JSON.parse(JSON.stringify(w)))
   assert.deepEqual(arc59(reload).result,r)
   const copy=structuredClone(w.outside59.log)
   const bad=log=>assert.equal(inspectOutside59({outside59:{v:59,log}},prev),null)
   bad([...copy,'go'])
   bad(copy.map(k=>k==='pane'+sky?'pane':k))
   bad(copy.map(k=>k==='pane'+sky?'pane5':k))
   bad(copy.map(k=>k===version?edit==='return'?'clerk':'own':k))
   bad(copy.map(k=>k==='bell'?'pane0':k))
   if(!cost)bad(copy.map(k=>k===version?'cost':k))
   break
  }
  assert.equal(s.result,null)
  const row=s.row,options=row.choices.map(([k])=>k)
  assert(options.length&&options.length<=3)
  if(!row.walk){
   assert(row.text&&row.speaker&&places59[row.place])
   assert(!/undefined|\[object|[\u4e00-\u9fff]/.test(row.text))
   lines.push(row.text)
  }
  if(options.includes('hold')){
   assert.equal(options.includes('own'),edit==='return')
   assert.equal(options.includes('clerk'),edit==='amend')
   assert.equal(options.includes('cost'),cost)
  }
  let pick=want.find(k=>options.includes(k))||options[0]
  if(options.every(k=>keys.includes(k))){
   pick=s.slips<errors&&s.catches===1?'red':keys[s.catches]
   assert(options.includes(pick))
  }
  if(pick==='pane'){
   const before=structuredClone(w.outside59)
   for(const weather of [undefined,5,-1,'1',1.5,null])assert.equal(advanceArc59(w,pick,weather),false)
   assert.deepEqual(w.outside59,before)
  }
  if(i===0||n%23===0||pick==='pane')assert(advanceArc59(w,pick,sky))
  else w.outside59.log.push(pick)
  events.push(sound59(s,inspectOutside59(w,prev)))
  steps++
 }
}
assert.equal(paths,60);assert.equal(versions.size,4);assert.equal(evidence.size,2)
assert.equal(seen.size,30);assert.equal(answered.size,3)
const older=history58()
assert.equal(arc59(older).v,58)
assert.equal(arc59({...older,outside59:first59()}),null)
for(const trail of [null,{},[],{v:58,log:[]},{v:59,log:'go'},{v:59,log:['alley',{}]},
 {...first59(),flag:1},{v:59,log:Array(179).fill('go')}])assert.equal(arc59({...starts[0],outside59:trail}),null)
console.log('The Outside Room', {paths,steps,assists,max,outcomes:[...outcomes]})
