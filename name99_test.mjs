import test from 'node:test'
import assert from 'node:assert/strict'
import {margin98,outcomes98,promises98} from './blue98.mjs'
import {name99,answers99,length99,outcomes99} from './name99.mjs'

const full=(p,own,arrive)=>{
 const log=[]
 while(log.length<29){
  const at=margin98(p,log).target,keys=margin98(p,log,at).actions.map(a=>a[0])
  log.push([own?'own':'borrow',arrive?'arrival':'departure'].find(k=>keys.includes(k))??keys[0])
 }
 return log
}
function* paths(p,margin,log=[]){
 const now=name99(p,margin,log)
 yield [log,now]
 if(now.done)return
 for(const [key] of name99(p,margin,log,now.target).actions)yield* paths(p,margin,[...log,key])
}
test('Every route hears the whole account, keeps two answers and ends on the envelope',()=>{
 const endings=new Set()
 let count=0
 for(const promise of promises98)for(const decision of outcomes98){
  const p={done:true,promise,decision}
  for(const margin of [[],full(p,true,true),full(p,false,false)])for(const [log,now] of paths(p,margin)){
   const here=name99(p,margin,log,now.target)
   assert.ok(here.note&&now.hint)
   assert.ok(!/undefined|null/.test(here.note))
   assert.ok(here.note.length<640,here.note.length+' characters at '+log)
   assert.ok(now.done?!here.actions.length:here.actions.length&&here.actions.every(a=>a[1]))
   assert.ok(here.actions.length<=4)
   assert.equal(name99(p,margin,[...log,'?']),null)
   if(now.step===8){
    const keys=here.actions.map(a=>a[0])
    assert.deepEqual(keys,answers99(log))
    assert.ok(keys.length>=2&&keys[0]==='keep')
    for(const id of outcomes99)assert.equal(name99(p,margin,[...log,id])!==null,keys.includes(id))
   }
   if(now.done){
    count++;endings.add(now.decision)
    assert.ok(here.note.includes('Not me. Try the baths.'))
    for(const site of ['omar97','mae98','lane98'])assert.ok(name99(p,margin,log,site).note)
   }
  }
 }
 assert.equal(endings.size,4)
 assert.ok(count>1000)
})
test('The bath steps wait for a filed case with no half-finished errand',()=>{
 const p={done:true,promise:'locker',decision:'signed'},margin=full(p,true,true)
 for(let n=0;n<=29;n++){
  const open=n===0||n===29
  assert.equal(name99(p,margin.slice(0,n)).active,open)
  assert.equal(name99(p,margin.slice(0,n),['open'])!==null,open)
 }
 assert.equal(name99({...p,done:false},[]).active,false)
 assert.equal(name99({...p,done:false},[],['open']),null)
 assert.equal(name99(p,[],'open'),null)
 assert.equal(name99(p,[],Array(length99+1).fill('open')),null)
})
