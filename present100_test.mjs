import test from 'node:test'
import assert from 'node:assert/strict'
import {name99,length99,outcomes99} from './name99.mjs'
import {present100,length100,outcomes100} from './present100.mjs'
const p={done:true,promise:'locker',decision:'signed'}
const names=verdict=>['open',verdict==='letter'?'nolog':'noletters','stand','still','face','tell','never','who',verdict,'read']
test('Every answer leads to the list, and all four names stay open',()=>{
 const ends=new Set(),notes=new Set()
 let count=0
 const walk=(before,log)=>{
  const now=present100(p,[],before,log),here=present100(p,[],before,log,now.target)
  assert.ok(here.note&&here.note.length<640&&!/undefined|null/.test(here.note))
  assert.equal(present100(p,[],before,[...log,'?']),null)
  notes.add(here.note)
  if(now.done){
   count++;ends.add(now.decision)
   assert.ok(here.note.includes('366')&&!here.actions.length)
   for(const site of ['june97','omar97','mae98','kit97'])assert.ok(present100(p,[],before,log,site).note)
   return
  }
  if(log.length===7)assert.deepEqual(here.actions.map(a=>a[0]),outcomes100)
  assert.ok(here.actions.length&&here.actions.every(a=>a[1]))
  for(const [key] of here.actions)walk(before,[...log,key])
 }
 for(const verdict of outcomes99){
  assert.ok(name99(p,[],names(verdict)).done)
  walk(names(verdict),[])
 }
 assert.equal(ends.size,4)
 assert.equal(count,4*2*3*2*2*2*4*2)
})
test('The second envelope stays sealed until A Name Aboard is filed',()=>{
 for(let n=0;n<length99;n++){
  assert.equal(present100(p,[],names('keep').slice(0,n)).active,false)
  assert.equal(present100(p,[],names('keep').slice(0,n),['open']),null)
 }
 assert.equal(present100(p,[],names('keep'),'open'),null)
 assert.equal(present100(p,[],names('keep'),Array(length100+1).fill('open')),null)
})
