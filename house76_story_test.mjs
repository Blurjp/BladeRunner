import test from 'node:test'
import assert from 'node:assert/strict'
import {endings75} from './works75.mjs'
import {house76,imprint76,sites76,places76,cuts76} from './house76.mjs'
test('Replay all cinema histories. The projectionist remembers the ruling and the audience',()=>{
 let prefixes=0,wheels=0
 const starts=new Set(),total={show:0,mask:0,quiet:0}
 for(const decision of endings75){
  const source=Object.freeze({done:true,decision})
  function branch(log=[]){
   const s=house76(source,log)
   prefixes++
   assert(s?.open&&s.prior===decision)
   if(!log.length)starts.add(s.row.text)
   assert.equal(house76(source,[...log,'invalid']),null)
   assert.deepEqual(s,house76(source,JSON.parse(JSON.stringify(log)),0))
   if(s.row?.editor){
    assert.equal(s.place,'reel76')
    for(const [wheel,[cut]] of cuts76.entries()){
     const view=house76(source,log,wheel)
     assert.equal(view.preview,cut)
     assert.equal(view.wheel,wheel)
     assert.equal(view.track,undefined)
     wheels++
    }
   }else assert.equal(house76(source,log,1),null)
   if(s.done){
    total[s.decision]++
    assert.equal(log.length,s.asked?10:8)
    assert.equal(s.stayed,log.includes('sit'))
    assert.equal(s.credit,log.includes('credit'))
    assert.equal(s.personal,log.includes('work'))
    assert.equal(new Set(sites76.map(k=>imprint76(s,k))).size,4)
    assert.equal(imprint76(s,'screen76').includes('ticket halves'),s.stayed)
    assert.equal(imprint76(s,'desk75').includes('initials'),s.asked)
    assert.equal(s.asked,log.includes('read')&&log.includes('return'))
    if(s.decision==='show')assert(s.asked&&s.track==='wide')
    if(s.decision==='mask')assert.notEqual(s.track,'blank')
    return
   }
   assert.equal(s.row.place,s.place)
   assert(places76[s.place]&&s.row.text.length>0&&s.row.choices.length>0)
   const opts=s.row.choices.map(a=>a[0])
   if(opts.includes('quiet')){
    assert.equal(opts.includes('show'),s.asked&&s.track==='wide')
    assert.equal(opts.includes('mask'),s.track!=='blank')
   }
   for(const [id,label] of s.row.choices){
    assert(label.length>3)
    branch([...log,id])
   }
  }
  branch()
 }
 assert.equal(starts.size,4)
 assert.equal(prefixes,1116)
 assert.equal(wheels,24)
 assert.deepEqual(total,{show:32,mask:128,quiet:192})
})
test('An invented screening, unsupported edit or wheel outside the gate never transfers',()=>{
 for(const base of [null,undefined,{done:false,decision:'name'},{done:true,decision:'wrong'}]){
  assert(!house76(base).open)
  assert.equal(house76(base,['work']),null)
  assert.equal(house76(base,[],1),null)
 }
 const base={done:true,decision:'erase'}
 for(const bad of [null,{},['credit'],['work','thread','crop','stay','credit','show'],
  ['stub','thread','blank','visit','read','return','father','mask'],
  ['work','thread','wide','stay','father','show'],Array(11).fill('a')])
  assert.equal(house76(base,bad),null)
 for(const bad of [-1,null,1.1,'1',3,Infinity])assert.equal(house76(base,['work','thread'],bad),null)
})
