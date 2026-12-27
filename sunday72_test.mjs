import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sunday72,stops72} from './sunday72.mjs'
import {makeTowers65} from './towers65.mjs'

function run(filing,keys=[]){
 const s={filing,notes:[]},it=sunday72(s)
 let r=it.next()
 for(const key of keys){
  assert.ok(!r.done&&r.value.choices.some(([name])=>name===key))
  r=it.next(key)
 }
 return {s,...r}
}
test('Every Sunday branch can be replayed and respects commitments and inquiry outcomes',()=>{
 const results=new Set(),openers=new Set(),walks=new Set()
 const visit=(filing,keys=[],places=[])=>{
  const r=run(filing,keys)
  assert.ok(keys.length<32)
  if(r.done){
   const {decision,deal,choice,proof,named,prior}=r.value
   assert.equal(prior,filing)
   assert.equal(r.s.notes.length,2)
   assert.deepEqual(r,run(filing,keys))
   assert.equal(places[0],'tray72')
   assert.equal(places.at(-1),'tray72')
   if(deal==='promise')assert.ok(!['back','cover'].includes(decision))
   if(decision==='slot')assert.ok(!named&&choice==='pair'&&!['air','staff'].includes(filing))
   if(decision==='share')assert.ok(named&&proof!=='speak'&&choice!=='paper'&&deal!=='clock')
   if(decision==='back')assert.ok(named&&(deal==='clock'||choice==='paper'))
   walks.add(places.join('/'))
   results.add(decision)
   return 1
  }
  const {site,actor,text,choices}=r.value
  if(!keys.length)openers.add(text)
  assert.ok(stops72[site]&&actor&&text&&choices.length&&choices.length<=5)
  assert.equal(new Set(choices.map(([id])=>id)).size,choices.length)
  const all=places.at(-1)===site?places:[...places,site]
  return choices.reduce((n,[id])=>n+visit(filing,[...keys,id],all),0)
 }
 for(const file of ['amend','air','seal','tariff','witness','staff'])assert.ok(visit(file)>400)
 assert.equal(openers.size,6)
 assert.deepEqual([...results].sort(),['back','cover','loan','private','share','slot'])
 assert.equal(walks.size,2)
 assert.throws(()=>run('other'))
})
test('The three Sunday pickups match the modeled inspection positions',()=>{
 const town=makeTowers65()
 try{
  for(const [key,room] of [['tray72','exchange'],['cot72','flat'],['piano72','penthouse']]){
   const [,x,z,f]=stops72[key]
   const contact=town.contacts.find(a=>a.key===room)
   assert.ok(contact)
   assert.equal(contact.floor,f)
   assert.ok(Math.hypot(x-contact.inspect[0],z-contact.inspect[1])<.001)
  }
 }finally{town.dispose()}
})
