import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {quiet74,quietPulse74} from './quiet74.mjs'
import {directStart73,read73} from './sunday73.mjs'

const labels={quieter:'LINE OFF',shift:'TEST 06:10',ring:'ONE RING',letter:'HOLD / DESK',meeting:'TABLE 04'}
const header=readFileSync(new URL('./Gannet67/Source/Gannet/Quiet74.h',import.meta.url),'utf8')
const native=new Set([...header.matchAll(/TEXT\(("(?:\\.|[^"\\])*")\)/g)].map(match=>JSON.parse(match[1])))
const ids=row=>row.choices.map(choice=>choice[0])

test('A completed Two Towels case is required. Stored IDs alone replay the call',()=>{
 const {data,bell,air,meal,coat,run,room,seat,sunday}=directStart73()
 const history=()=>read73(data,bell,air,meal,coat,run,room,seat,sunday)
 const waiting=quiet74(null)
 assert.deepEqual(waiting,{open:false,done:false,row:null,label:'AFTER HOURS',trace:'',outcome:null})
 assert.equal(quiet74(history(),['take']),null)
 for(let k=0;k<58;k++){
  const s=history()
  if(s.done)break
  assert.deepEqual(quiet74(s),waiting)
  assert.equal(quiet74(s,['take']),null)
  const keys=ids(s.row)
  sunday.push(keys.find(id=>['ask','cot','tap','yes','offer','share','tell','here','time','bench'].includes(id))||keys[0])
 }
 const s=history(),before=JSON.stringify(s)
 assert.ok(s.sunday73&&s.done)
 assert.deepEqual(quiet74(s),waiting)
 for(const log of [null,{},'take',[null],['take',{}],['take','ring'],['take','lift','wait'],['take','take'],Array(9).fill('take')])assert.equal(quiet74(s,log),null)
 const letter=['take','lift','reassure','private','switch','desk']
 assert.deepEqual(ids(quiet74(s,letter).row),['letter'])
 assert.equal(quiet74(s,[...letter,'meeting']),null)
 const ask=['take','lift','ask','wait','name','switch']
 assert.equal(quiet74(s,[...ask,'ring']).outcome,'ring')
 assert.equal(quiet74(s,[...ask,'desk','meeting']).outcome,'meeting')
 assert.equal(JSON.stringify(s),before)
})

test('All Quiet Hours paths agree with the native dialogue, consent gates and final readouts',()=>{
 const outcomes=new Set(),dialogue=new Set()
 for(const decision of ['cover','private','share','back','slot','loan'])
 for(const proof of ['tap','copy','speak'])for(const choice of ['paper','pair','offer'])
 for(const want of ['yes','no'])for(const after73 of ['lane','bench']){
  const s={sunday73:true,done:true,after73,duty73:{decision,proof,choice,want}}
  const visit=log=>{
   const q=quiet74(s,log)
   assert.ok(q)
   assert.ok(native.has(q.label))
   if(q.done){
    assert.ok(!q.open&&!q.row&&q.trace&&native.has(q.trace))
    assert.equal(q.label,labels[q.outcome])
    assert.equal(quiet74(s,[...log,'take']),null)
    outcomes.add(q.outcome)
    assert.equal(q.outcome,log.at(-1)==='test'?log.includes('name')?'shift':'quieter':log.at(-1))
    return
   }
   const {row}=q
   assert.ok(q.open&&native.has(row.actor)&&native.has(row.text))
   dialogue.add(row.text)
   if(log.length===1)assert.ok(row.text.startsWith(decision==='back'?'They took':want==='no'?'You left':'The test'))
   if(log.at(-1)==='switch'){
    const ring=log.includes('ask')&&(proof==='tap'||choice==='pair'||want==='no')
    assert.deepEqual(ids(row),ring?['test','desk','ring']:['test','desk'])
    if(!ring)assert.equal(quiet74(s,[...log,'ring']),null)
   }
   if(log.at(-1)==='desk'){
    assert.deepEqual(ids(row),log.includes('name')?['letter','meeting']:['letter'])
    assert.equal(row.text.startsWith("Nell's"),after73==='lane'&&log.includes('name'))
   }
   for(const [id,label] of row.choices){
    assert.ok(native.has(label)&&/^[a-z]+$/.test(id))
    visit([...log,id])
   }
  }
  visit(['take'])
 }
 assert.equal(dialogue.size,14)
 assert.deepEqual(outcomes,new Set(Object.keys(labels)))
})

test('The key and return signal follow the native relay cycle',()=>{
 for(const outcome of [null,...Object.keys(labels)]){
  assert.equal(quietPulse74(outcome,.205)>.98,[null,'shift','ring'].includes(outcome))
  assert.equal(quietPulse74(outcome,1.475)>.98,outcome==='ring')
  assert.equal(quietPulse74(outcome,.7),0)
  assert.ok(Math.abs(quietPulse74(outcome,.2)-quietPulse74(outcome,5))<1e-12)
 }
})
