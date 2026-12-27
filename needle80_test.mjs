import test from 'node:test'
import assert from 'node:assert/strict'
import {needle80,trace80,decisions80,fittingSites80} from './needle80.mjs'
import {undertow79,outcomes79} from './undertow79.mjs'

const prior={done:true,decision:'stop',driver:true,page:true}

test('Every way out of the laundry keeps a single, reversible-to-inspect original',()=>{
 const pairs=new Set(),calls=new Set()
 function story(log=[]){
  const saved=undertow79(prior,log)
  if(!saved.done){
   assert.equal(needle80(saved).open,false)
   assert.equal(needle80(saved,['self']),null)
   for(const [key] of saved.row.choices)story([...log,key])
   return
  }
  pairs.add(saved.decision+' '+saved.claim)
  calls.add(needle80(saved).row.text)
  const home=needle80(saved)
  assert.equal(home.place,'cot72')
  assert.equal(home.decision,null)
  assert.equal(home.first,undefined)
 }
 story()
 assert.equal(pairs.size,8)
 assert.equal(calls.size,8)
 assert.equal(needle80(null).open,false)
 for(const bad of [{done:true,decision:'carry'},{done:true,claim:true,decision:'broken'}])
  assert.equal(needle80(bad),null)
})

test('One sheet can leave only one impression. The initials require a deliberate turn.',()=>{
 const before=undertow79(prior,['hook','bell','coin','shade','coin','know','still'])
 for(const start of ['rail','lid']){
  const visit=['self',start]
  const unsullied=needle80(before,visit)
  assert.equal(unsullied.first,undefined)
  assert.equal(needle80(before,[...visit,'back']),null)
  visit.push('press')
  const front=needle80(before,visit)
  assert.equal(front.first,start==='rail'?'tray72':'piano72')
  for(const key of ['face','back']){
   const p=needle80(before,[...visit,key])
   assert.equal(p.first,front.first)
   assert.notEqual(p.first,p.place)
   assert.equal(p.revealed,key==='back')
   assert.equal(p.row.text.includes('R W'),key==='back')
   assert.equal(needle80(before,[...visit,key,'press']),null)
   assert.equal(trace80(p,'gallery79'),'')
  }
 }
 for(const forged of [null,{},['both'],['stitch','lid','press','face','dates','both']])
  assert.equal(needle80(before,forged),null)
})

test('Consent, the prior witnesses and custody constrain available replies and traces',()=>{
 const endings=new Set(),witnesses=new Set()
 for(const decision of outcomes79){
  for(const route of [['stitch','rail','guide','face','ask','both','coat'],['self','lid','press','back','dates','wait','time']]){
   const before={done:true,claim:true,decision}
   const page=needle80(before,route),ids=page.row.choices.map(a=>a[0])
   if(ids.includes('post'))witnesses.add(decision)
   assert.equal(ids.includes('post'),page.together&&(decision==='flood'||decision==='call'))
   assert.equal(ids.includes('pocket'),!page.together||decision==='carry')
   for(const id of decisions80){
    const log=[...route,id],p=needle80(before,log)
    if(!ids.includes(id)){assert.equal(p,null);continue}
    assert.ok(p.done)
    assert.equal(p.place,'cot72')
    assert.equal(p.decision,id)
    const traces=fittingSites80.map(site=>trace80(p,site))
    assert.equal(new Set(traces).size,3)
    assert.ok(traces.every(line=>line.length>38))
    assert.equal(needle80(before,[...log,id]),null)
    assert.deepEqual(needle80(before,JSON.parse(JSON.stringify(log))),p)
    endings.add(p.decision)
   }
  }
 }
 assert.deepEqual(witnesses,new Set(['call','flood']))
 assert.equal(endings.size,4)
})
