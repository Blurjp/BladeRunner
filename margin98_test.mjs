import test from 'node:test'
import assert from 'node:assert/strict'
import {margin98} from './blue98.mjs'

test('In the Margin allows either search order and preserves privacy and custody',()=>{
 let count=0
 for(const promise of ['locker','pilot']){
  const pilot=promise==='pilot',lead=pilot?'omar97':'june97',other=pilot?'june97':'omar97'
  const p={done:true,promise}
  for(const swap of [false,true])for(const image of ['turn','hold'])
   for(const voice of ['press','wait'])for(const give of ['lend','seal']){
    const log=[]
    const stops=['lane98','light98']
    if(swap)stops.reverse()
    for(const place of [lead,...stops,'proof98',lead,other]){
     const x=margin98(p,log,place)
     assert.ok(x.active&&!x.done&&x.actions.length)
     const action=[image,voice,give][log.length-3]||x.actions[0][0]
     assert.ok(x.actions.some(([id])=>id===action))
     assert.equal(margin98(p,[...log,'?']),null)
     log.push(action)
     assert.ok(margin98(p,log))
     assert.equal(margin98({...p,done:false},log),null)
    }
    const end=margin98(p,log,lead)
    assert.ok(end.done&&end.note.includes(give==='lend'?'lining':'receipt'))
    assert.ok(end.note.includes(pilot?(voice==='press'?'cord':'good ear'):(voice==='press'?'Mr. Eli':'chairs')))
    assert.equal(margin98(p,[...log,'seal']),null)
    assert.equal(margin98(p,[log[0],log[1],log[1]]),null)
    assert.equal(margin98({...p,promise:pilot?'locker':'pilot'},log),null)
    count++
   }
 }
 assert.equal(count,32)
})
