import test from 'node:test'
import assert from 'node:assert/strict'
import {house76,imprint76,sites76} from './house76.mjs'
import {echo77,imprint77,echoSites77,echoEndings77,echoTitle77} from './echo77.mjs'

function screenings(){
 const all=[]
 function descend(prior,book=[]){
  const h=house76({done:true,decision:prior},book)
  if(h.done)all.push(Object.freeze(h))
  else for(const [id] of h.row.choices)descend(prior,[...book,id])
 }
 for(const prior of ['name','delay','erase','share'])descend(prior)
 return all
}
const choices=s=>s.row.choices.map(x=>x[0])
const sample=Object.freeze(house76({done:true,decision:'delay'},
 ['work','thread','wide','visit','read','return','credit','show','save','file']))
const start=['edge','hands','two']
const hold=[...start,'invite','carry','date','pair']
const trial=[...start,'trial','carry','usher','rows']

test('All screenings reach both stops and the four different dispositions',()=>{
 assert.deepEqual(echoSites77,['piano72','booth76'])
 assert.deepEqual(echoEndings77,['pocket','counter','pair','rows'])
 assert.equal(echoTitle77,'The Return Half')
 const all=screenings()
 assert.equal(all.length,352)
 let prefixes=0
 for(const house of all){
  const tally={pocket:0,counter:0,pair:0,rows:0}
  const before=sites76.map(k=>imprint76(house,k))
  function walk(log=[]){
   const s=echo77(house,Object.freeze(log))
   prefixes++
   assert(s?.open&&s.screening===house.decision&&s.prior===house.prior)
   assert.equal(s.carried,log[4]==='carry')
   assert.equal(s.place,s.carried?'booth76':'piano72')
   assert(s.label.length>3)
   assert.equal(imprint77(s,'screen76'),'')
   const traces=echoSites77.map(k=>imprint77(s,k))
   assert(traces.every(t=>t.length>10&&!t.includes('undefined'))&&traces[0]!==traces[1])
   if(s.done){
    assert.equal(s.row,null)
    assert.equal(log.length,s.carried?7:5)
    assert.equal(s.decision,log.at(-1))
    assert(echoEndings77.includes(s.decision))
    assert.equal(s.tested,log[2]==='two')
    assert.equal(s.private,log[3]==='invite')
    assert.equal(s.method,log[5])
    assert.equal(echo77(house,[...log,'carry']),null)
    tally[s.decision]++
    return
   }
   assert.equal(s.row.place,s.place)
   assert.equal(s.row.actor,s.carried?'Miles Vega':'Gabriel Vega')
   assert.equal(s.decision,null)
   assert(s.row.text.length>12&&s.row.text.length<=230)
   const ids=choices(s)
   assert(ids.length>=2&&ids.length<=3&&new Set(ids).size===ids.length)
   for(const [key,title] of s.row.choices){
    assert(/^[a-z]+$/.test(key)&&title.length>8)
    walk([...log,key])
   }
  }
  walk()
  assert.deepEqual(tally,{pocket:16,counter:32,pair:16,rows:16})
  assert.deepEqual(before,sites76.map(k=>imprint76(house,k)))
 }
 assert.equal(prefixes,55968)
})

test('The private invitation and anonymous public trial never exchange authority',()=>{
 const invite=[...start,'invite','carry'],pattern=[...start,'trial','carry']
 assert.deepEqual(choices(echo77(sample,invite)),['date','open'])
 assert.deepEqual(choices(echo77(sample,pattern)),['till','usher'])
 assert.deepEqual(choices(echo77(sample,[...invite,'date'])),['counter','pair'])
 assert.deepEqual(choices(echo77(sample,[...pattern,'usher'])),['counter','rows'])
 for(const bad of [[...invite,'till'],[...pattern,'open'],[...invite,'date','rows'],
  [...pattern,'usher','pair'],[...start,'invite','pocket','carry']])assert.equal(echo77(sample,bad),null)
 const outputs=[hold,trial,[...invite,'date','counter'],[...start,'trial','pocket']].map(log=>echo77(sample,log))
 for(const site of echoSites77)assert.equal(new Set(outputs.map(s=>imprint77(s,site))).size,4)
 for(const [base,variant] of [[hold,'open'],[trial,'till']]){
  const changed=base.slice()
  changed[5]=variant
  assert.notEqual(imprint77(echo77(sample,base),'booth76'),imprint77(echo77(sample,changed),'booth76'))
 }
})

test('A missed tactile cue persists. Earlier screenings, credit and work change the conversation',()=>{
 const mistake=hold.slice()
 mistake[2]='one'
 assert(imprint77(echo77(sample,mistake),'piano72').includes('clipped'))
 assert(!imprint77(echo77(sample,hold),'piano72').includes('clipped'))
 assert.notEqual(imprint77(echo77(sample,hold),'piano72'),
  imprint77(echo77(sample,['print','ticket',...hold.slice(2)]),'piano72'))
 const all=screenings()
 const moment=(prefix)=>new Set(all.map(h=>echo77(h,prefix).row.text))
 assert.equal(moment(['edge']).size,2)
 assert.equal(moment(hold.slice(0,5)).size,4)
 assert.equal(moment(hold.slice(0,6)).size,2)
 assert.equal(moment(trial.slice(0,5)).size,2)
 assert.equal(new Set(all.map(h=>imprint77(echo77(h),'piano72'))).size,3)
 for(const h of all){
  const q=echo77(h,['edge']).row.choices[0][1]
  assert.equal(q.includes('morning'),h.personal)
 }
})

test('Closed until filing. Only legal action IDs replay, including every interrupted prefix',()=>{
 for(const h of [null,undefined,house76({done:true,decision:'share'})]){
  const page=echo77(h)
  assert(!page.open&&!page.done)
  assert.equal(imprint77(page,'booth76'),'')
  assert.equal(echo77(h,['edge']),null)
 }
 for(const patch of [{prior:'x'},{decision:'x'},{asked:false},{track:'blank'},
  {track:'blank',decision:'mask'},{credit:1},{stayed:null},{personal:'true'}]){
  assert.equal(echo77({...sample,...patch},['edge']),null)
 }
 for(const bad of [null,{},'edge',[null],['pair'],['edge','edge'],Array(8).fill('print')]){
  assert.equal(echo77(sample,bad),null)
 }
 for(const actions of [hold,trial]){
  for(let i=0;i<=actions.length;i++){
   const log=actions.slice(0,i)
   const restored=echo77(sample,JSON.parse(JSON.stringify(log)))
   assert.deepEqual(restored,echo77(sample,log))
   assert.equal(echo77(sample,[...log,'forged']),null)
   if(!restored.done)restored.row.choices[0][1]='forged'
   assert(!JSON.stringify(echo77(sample,log)).includes('forged'))
  }
 }
})
