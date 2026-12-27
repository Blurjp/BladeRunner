import test from 'node:test'
import assert from 'node:assert/strict'
import {works75,calls75,sites75,imprint75,endings75,stops75} from './works75.mjs'
import {makeMaps65,freshTransit,validTransit} from './passage75.mjs'
import {makeDepot75} from './depot75.mjs'
import {clear64} from './drive64.mjs'
import {readFileSync} from 'node:fs'

test('Every appeal replays from actions alone and respects evidence and consent',()=>{
 let count=0,prefix=0
 const seen=new Set(),starts=new Set()
 for(const outcome of calls75){
  const before={done:true,outcome}
  const visit=(log=[])=>{
   const page=works75(before,log)
   prefix++
   assert(page?.open)
   assert.deepEqual(works75(before,JSON.parse(JSON.stringify(log))),page)
   assert(sites75.includes(page.place))
   if(!log.length)starts.add(page.row.text)
   assert.equal(works75(before,[...log,'invent']),null)
   if(page.done){
    assert.equal(log.length,8)
    assert.equal(page.row,null)
    assert.equal(page.decision,log.at(-1))
    seen.add(page.decision)
    count++
    if(['delay','share'].includes(page.decision))assert(log.includes('hold')||log.includes('back'))
    if(page.decision==='share'){
     assert(!['quieter','letter'].includes(outcome))
     assert(log.includes('care'))
    }
    assert.equal(new Set(sites75.map(k=>imprint75(page,k))).size,3)
    return
   }
   assert.equal(page.place,log.length===2?(log[1]==='iron'?'scale75':'clock75'):log.length===3?(log[1]==='iron'?'clock75':'scale75'):'desk75')
   assert.equal(page.row.choices.length,new Set(page.row.choices.map(([k])=>k)).size)
   if(log.length===7){
    const evidence=log.includes('hold')||log.includes('back')
    assert.equal(page.row.choices.some(([k])=>k==='delay'),evidence)
    assert.equal(page.row.choices.some(([k])=>k==='share'),evidence&&log.includes('care')&&!['quieter','letter'].includes(outcome))
   }
   for(const [id,text] of page.row.choices){
    assert(text?.length>0)
    visit([...log,id])
   }
  }
  visit()
 }
 assert.equal(starts.size,5)
 assert.deepEqual(seen,new Set(endings75))
 assert.equal(prefix,518)
 assert.equal(count,238)
})
test('No early appeal, bad ordering or orphaned clock punch',()=>{
 for(const input of [null,{done:false,outcome:'ring'},{done:true,outcome:'wrong'}]){
  assert(!works75(input).open)
  assert.equal(works75(input,['appeal']),null)
 }
 const ok={done:true,outcome:'ring'}
 for(const bad of [['hours'],['appeal','iron','front'],['appeal','hours','back','back'],['appeal','hours','back','hold','why','conduct','stay','share'],{},null,Array(9).fill('appeal')])
  assert.equal(works75(ok,bad),null)
})
test('Ground route opens a single door and does not modify an upper floor or opposite pier',()=>{
 const depot=makeDepot75(),tr=freshTransit()
 const maps=makeMaps65([],{1:[],2:[],3:[]},[],[],depot.solids)
 const inside=(x,z)=>clear64(x,z,maps(tr),[])
 for(let i=0;i<240;i++)assert(inside(-56,9+i*.03))
 for(const [,x,z] of Object.values(stops75)){
  assert(inside(x,z))
  assert(!inside(x,17))
  for(let n=0;n<81;n++)assert(inside(-56+(x+56)*n/80,z))
 }
 assert(!inside(-56,18.25)&&!inside(-60,12.5)&&!inside(-56,-14.5)&&!inside(-63.9,14))
 assert(!validTransit(tr,{x:-56,z:17,a:0},maps,{x:0,z:0,a:0}))
 assert(!maps({...tr,level:2}).contains65(-56,15.75))
 const face=readFileSync('frontage75.mjs','utf8')
 assert.match(face,/i===7\|\|i===-4/)
 assert.match(readFileSync('lens75.mjs','utf8'),/frontage75\.mjs/)
 depot.dispose()
})
