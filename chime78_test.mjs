import test from 'node:test'
import assert from 'node:assert/strict'
import {house76} from './house76.mjs'
import {echo77,imprint77,echoSites77} from './echo77.mjs'
import {chime78,imprint78,chimeTitle78,chimeEndings78,chimeSites78} from './chime78.mjs'

const screening=house76({done:true,decision:'delay'},
 ['work','thread','wide','visit','read','return','credit','show','save','file'])
const earlier=[]
function seat(log=[]){
 const p=echo77(screening,log)
 if(p.done)earlier.push(Object.freeze(p))
 else for(const [id] of p.row.choices)seat([...log,id])
}
seat()
const ids=s=>s.row.choices.map(c=>c[0])
const input={done:true,decision:'pocket'}
const heard=['wire','family','single']
const missed=['clip','route','single']

test('All Return Half paths reach the same four ends without exposing a private invitation',()=>{
 assert.equal(earlier.length,80)
 assert.equal(chimeTitle78,'The Fare in the Lid')
 assert.deepEqual(chimeSites78,['tray72','booth76'])
 assert.deepEqual(chimeEndings78,['leave','fare','stop','round'])
 const openings=new Set(),counter=new Set()
 let prefixes=0
 for(const prior of earlier){
  const lean={done:prior.done,decision:prior.decision,method:prior.method}
  const before=echoSites77.map(k=>imprint77(prior,k))
  const first=chime78(prior)
  openings.add(first.row.text)
  if(prior.decision==='counter')counter.add(JSON.stringify(first))
  const tally={leave:0,fare:0,stop:0,round:0}
  function walk(log=[]){
   const s=chime78(prior,Object.freeze(log))
   prefixes++
   assert(s?.open&&s.prior===prior.decision)
   assert.deepEqual(s,chime78(lean,log))
   assert.equal(s.place,s.carried?'booth76':'tray72')
   assert(s.label.length>3)
   assert.equal(imprint78(s,'piano72'),'')
   const traces=chimeSites78.map(site=>imprint78(s,site))
   assert(traces.every(t=>t.length>15&&!t.includes('undefined')))
   assert.notEqual(traces[0],traces[1])
   if(s.done){
    assert.equal(s.row,null)
    assert.equal(s.decision,log.at(-1))
    assert.equal(log.length,s.decision==='leave'?4:7)
    assert.equal(chime78(prior,[...log,'fare']),null)
    tally[s.decision]++
    return
   }
   assert.equal(s.row.place,s.place)
   assert.equal(!!s.row.bell,log.length===2)
   assert.equal(s.decision,null)
   if(!s.carried)assert.equal(s.row.actor,'June Mercer · Intercom')
   assert(s.row.text.length>12&&s.row.text.length<235)
   assert(!/Gabriel|Vega|invitation|carer|horse/i.test(s.row.text))
   const options=ids(s)
   assert(options.length>=2&&options.length<=4&&new Set(options).size===options.length)
   for(const [key,title] of s.row.choices){
    assert(/^[a-z]+$/.test(key)&&title.length>8)
    walk([...log,key])
   }
  }
  walk()
  assert.deepEqual(tally,{leave:12,fare:88,stop:80,round:48})
  assert.deepEqual(before,echoSites77.map(k=>imprint77(prior,k)))
 }
 assert.equal(prefixes,80*401)
 assert.equal(openings.size,6)
 assert.equal(counter.size,1)
})

test('The bell is playable or avoidable. A missed reply and the cold stock have separate costs',()=>{
 assert.deepEqual(ids(chime78(input,heard.slice(0,2))),['double','single','listen'])
 assert.deepEqual(ids(chime78(input,heard)),['leave','tin','coin'])
 assert.deepEqual(ids(chime78(input,missed)),['leave','tin'])
 for(const key of ['double','listen'])assert(chime78(input,['clip','route',key]).answer)
 const ask=[...heard,'coin','june','book']
 const walk=[...missed,'tin','driver','clock']
 const both=[...heard,'tin','june','clock']
 assert.deepEqual(ids(chime78(input,ask)),['fare','stop'])
 assert.deepEqual(ids(chime78(input,walk)),['fare','round'])
 assert.deepEqual(ids(chime78(input,both)),['fare','stop','round'])
 for(const bad of [[...missed,'coin'],[...ask,'round'],[...walk,'stop'],[...heard,'leave','tin']])
  assert.equal(chime78(input,bad),null)
 const ends=[[...heard,'leave'],[...ask,'stop'],[...walk,'round'],[...both,'fare']]
 for(const site of chimeSites78)assert.equal(new Set(ends.map(a=>imprint78(chime78(input,a),site))).size,4)
 assert.notEqual(imprint78(chime78(input,[...ask,'stop']),'booth76'),
  imprint78(chime78(input,[...both,'stop']),'booth76'))
})

test('Only possible ticket histories and legal IDs may resume',()=>{
 for(const e of [null,undefined,{done:false},echo77(screening)]){
  assert(!chime78(e).open)
  assert.equal(imprint78(chime78(e),'tray72'),'')
  assert.equal(chime78(e,['clip']),null)
 }
 for(const [decision,method] of [['pocket','date'],['pair','usher'],['rows','open'],['counter','none'],
  ['counter',null],['pair',undefined],['rows',undefined],['__proto__','x'],['pocket','none']]){
  assert.equal(chime78({done:true,decision,method}),null)
 }
 for(const bad of [false,{},['stop'],[null],['wire','wire'],Array(8).fill('clip')])assert.equal(chime78(input,bad),null)
 const route=[...heard,'coin','driver','clock','stop']
 for(let i=0;i<=route.length;i++){
  const log=route.slice(0,i),p=chime78(input,log)
  assert.deepEqual(p,chime78(input,JSON.parse(JSON.stringify(log))))
  if(p.row)p.row.choices[0][0]='forged'
  assert.equal(chime78(input,[...log,'forged']),null)
 }
})
