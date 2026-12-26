import assert from 'node:assert/strict'
import {ticket61} from './ticket61.mjs'
import {status60} from './return60.mjs'
import {status61,inspectWindows61,advance61,after61,first61,locations61} from './windows61.mjs'

const copy=d=>JSON.parse(JSON.stringify(d))
const starts=Array.from({length:6},(_,i)=>ticket61(i))
const cases=[
 // Who is approached first, resolution, passenger, boundary, paper, chain
 ['father','land','graham','promise','count','miss'],
 ['father','next','vivian','promise','own','reset'],
 ['father','call','vivian','ask','count','clean'],
 ['worker','board','vivian','ask','own','miss'],
 ['worker','speak','graham','promise','blank','clean'],
 ['father','call','vivian','promise','blank','reset']
]
const coverage=Object.fromEntries(['shots','terms','record','hand','way','offer','decision','carry','answer','visitor'].map(k=>[k,new Set()]))
const ends=new Set(),props=new Set(),previous=starts.map(status60)
let runs=0,steps=0,longest=0,restores=0
const missing=copy(starts[0])
missing.return60.log.pop()
assert.equal(status61(missing),null)
assert.equal(advance61(missing,'iris'),false)
assert.equal(missing.windows61,undefined)
assert.equal(status61(null),null)
for(const d of [null,false,{},[],{v:61,log:[null]},{v:61,log:'iris'},
 {v:60,log:[]},{v:61,log:Array(161).fill('go')},{v:61,log:[],visitor:'graham'}]){
 assert.equal(inspectWindows61({...starts[0],windows61:d},previous[0]),null)
}
function reject(w,id,prev){
 const before=JSON.stringify(w)
 assert.equal(advance61(w,id),false)
 assert.equal(JSON.stringify(w),before)
 assert.equal(inspectWindows61({...w,windows61:{v:61,log:[...(w.windows61?.log||[]),id]}},prev),null)
}

for(const [i,start] of starts.entries())for(const [j,c] of cases.entries()){
 const prev=previous[i],old=copy(start),fare=prev.result,record=prev.previous.result.record
 let w=copy(start)
 const [offer,decision,visitor,boundary,reading,chain]=c
 const first=(i+j)%2?'graham':'vivian',second=first==='graham'?'vivian':'graham'
 const question=(j+i)%2?'taste':'route',answer=['inside','outside','hinge'][(i+j)%3]
 const carry=(visitor==='graham'?['truth','feet']:['bag','stew'])[(i+j)%2]
 const want=[first,offer,decision,boundary,reading,question,carry,answer]
 const places=[],lines=[],visited=new Set()
 let crossingAt=-1
 assert.deepEqual(status61(w).targets,['iris'])
 assert.deepEqual(first61(),{v:61,log:[]})
 reject(w,'gate',prev)
 const misses=[0,0,0],missLimit=chain==='clean'?0:chain==='miss'?1:2
 for(let n=0;n<160;n++){
  const s=inspectWindows61(w,prev)
  assert.ok(s)
  assert.equal(s.started,n>0)
  assert.equal(s.slips,misses.reduce((a,b)=>a+b))
  assert.equal(s.ready,s.catches===3)
  assert.equal(s.visitor,s.done||s.targets.includes('back')?visitor:null)
  if(n%19===0||s.row?.catch61||s.done){
   w=copy(w)
   assert.deepEqual(status61(w),s)
   restores++
  }
  if(s.done){
   assert.equal(s.visitor,visitor)
   assert.equal(s.chosen,visitor)
   assert.ok(crossingAt>=0)
   assert.deepEqual(s.targets,[])
   assert.equal(s.row,null)
   assert.equal(s.assist,missLimit===2)
   assert.equal(s.catches,3)
   assert.deepEqual(s.result,{first,boundary,reading,question,offer,decision,visitor,call:decision==='call',carry,answer,
    record,way:fare.way,terms:fare.terms,slips:missLimit*3,assist:missLimit===2})
   assert.deepEqual(places,['iris',first,second,'chair',offer==='father'?'graham':'vivian','gate','back'])
   assert.ok(s.book.every(line=>line&&!/undefined|\[object|[\u4e00-\u9fff]/.test(line)))
   assert.equal(lines.some(t=>t.includes('programme')),fare.way==='beth')
   assert.equal(lines.some(t=>t.includes('Martin’s envelope')),fare.hand==='tell')
   assert.equal(lines.some(t=>t.includes('towards you')||t.includes('Towards you')),decision==='call')
   for(const id of [...Object.keys(locations61),'board','stern'])assert.ok(after61(s,id),id)
   assert.equal(after61(s,'nowhere'),'')
   assert.ok(after61(s,'gate').includes(visitor==='graham'?'Graham':'broth'))
   ends.add(after61(s,'stern'))
   for(const key of ['record','terms','way','offer','decision','carry','answer','visitor'])coverage[key].add(s.result[key])
   coverage.hand.add(fare.hand)
   reject(w,'go',prev)
   const {windows61,...rest}=w
   assert.deepEqual(rest,old)
   assert.deepEqual(start,old)
   assert.deepEqual(Object.keys(windows61).sort(),['log','v'])
   assert.equal(windows61.log.length,n)
   runs++
   longest=Math.max(longest,n)
   break
  }
  assert.equal(s.result,null)
  assert.equal(after61(s,'back'),'')
  const row=s.row,ids=row.choices.map(([id])=>id)
  if(row.crossing){
   assert.equal(crossingAt,-1)
   assert.equal(row.place,'gate')
   assert.equal(row.shot,'gate')
   assert.equal(row.crossing,visitor)
   assert.equal(s.visitor,null)
   assert.ok(row.text.startsWith(visitor==='graham'?'Graham steps over':'Vivian crosses'))
   crossingAt=n
  }else if(crossingAt>=0&&n===crossingAt+1){
   assert.ok(row.walk)
   assert.deepEqual(s.targets,['back'])
   assert.equal(s.visitor,visitor)
  }
  assert.ok(row.at.startsWith('windows-')&&!visited.has(row.at))
  visited.add(row.at)
  assert.ok(ids.length>0&&ids.length<4)
  assert.equal(new Set(ids).size,ids.length)
  for(const [,title] of row.choices)assert.ok(title&&!/undefined|\[object|[\u4e00-\u9fff]/.test(title))
  if(row.walk){
   assert.deepEqual(s.targets,ids)
   assert.ok(ids.every(id=>locations61[id]))
  }else{
   assert.deepEqual(s.targets,[row.place])
   assert.equal(row.place,places.at(-1))
   assert.ok(row.speaker&&row.actor&&row.emotion&&row.gesture&&row.text)
   assert.ok(!/undefined|\[object|[\u4e00-\u9fff]/.test(row.text))
   assert.equal(['iris','back'].includes(row.place),row.shot==='iris')
   lines.push(row.text)
   coverage.shots.add(row.shot)
   if(['pendant','slip','stew'].includes(row.shot))props.add(row.gesture)
  }
  let k
  if(row.catch61){
   const index=s.catches
   assert.equal(row.catch61,index+1)
   assert.equal(row.shot,'pendant')
   assert.equal(row.gesture,index===1?'release':'cover')
   assert.deepEqual(ids,misses[index]===2?['guide']:['pull','yield'])
   if(!misses[index])reject(w,'guide',prev)
   if(misses[index]<missLimit){
    k=index===1?'yield':'pull'
    misses[index]++
   }else k=misses[index]===2?'guide':index===1?'pull':'yield'
  }else{
   if(ids.includes('land')){
    assert.equal(ids.includes('call'),boundary==='ask'||reading==='blank')
    if(!ids.includes('call'))reject(w,'call',prev)
   }
   k=ids.length===1?ids[0]:want.find(key=>ids.includes(key))
  }
  assert.ok(k,ids.join('/'))
  if(row.walk)places.push(k)
  assert.ok(advance61(w,k))
  assert.equal(w.windows61.log.at(-1),k)
  steps++
 }
}
assert.equal(runs,36)
assert.equal(ends.size,3)
assert.deepEqual(coverage.shots,new Set(['iris','graham','vivian','pendant','slip','stew','chair','gate']))
assert.deepEqual(coverage.terms,new Set(['pay','split','refused','hearing']))
assert.deepEqual(coverage.record,new Set(['sign','one','audit']))
assert.equal(coverage.hand.size,2)
assert.equal(coverage.way.size,2)
assert.equal(coverage.visitor.size,2)
assert.equal(coverage.decision.size,5)
assert.equal(coverage.carry.size,4)
assert.equal(coverage.answer.size,3)
for(const gesture of ['turn','cover','release','read'])assert.ok(props.has(gesture))
console.log('The Last Three Windows passed',{runs,steps,restores,longest})
