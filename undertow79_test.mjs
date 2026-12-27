import test from 'node:test'
import assert from 'node:assert/strict'
import {chime78} from './chime78.mjs'
import {undertow79,trace79,sites79,outcomes79,title79} from './undertow79.mjs'

const leave={done:true,decision:'leave'}
const slots=['coin','hem','eye']
const route=['gallery79','chute79','gallery79','chute79','gallery79','gallery79','chute79']
const histories=new Map()
function collect(log=[]){
 const c=chime78({done:true,decision:'pocket'},log)
 if(!c.done)return c.row.choices.forEach(([id])=>collect([...log,id]))
 const {decision,page,driver}=c
 const lean={done:true,decision,page,driver}
 assert.deepEqual(undertow79(c),undertow79(lean))
 histories.set(JSON.stringify(lean),Object.freeze(c))
}

test('Every prior context, sight line, instrument state and return visit survives replay',()=>{
 collect()
 assert.equal(histories.size,13)
 assert.deepEqual(sites79,['gallery79','chute79'])
 assert.deepEqual(outcomes79,['still','call','carry','flood'])
 const traces=sites79.map(()=>new Set())
 for(const c of histories.values()){
  const counts=Array(8).fill(0)
  const endings={still:0,call:0,carry:0,flood:0}
  function visit(log=[]){
   const p=undertow79(c,Object.freeze(log))
   const n=log.length
   counts[n]++
   assert(p.open)
   assert.equal(p.chapter,title79)
   assert(p.label.length>0)
   assert.equal(p.done,n===7)
   assert.equal(p.place,route[n]??'chute79')
   assert.deepEqual(p,undertow79(c,JSON.parse(JSON.stringify(log))))
   assert.equal(undertow79(c,[...log,'impossible']),null)
   for(const [index,site] of sites79.entries()){
    const line=trace79(p,site)
    assert(line.length>10)
    if(p.done)traces[index].add(line)
   }
   if(p.done){
    assert.equal(p.row,null)
    assert.equal(p.decision,log[6])
    endings[p.decision]++
    assert.equal(p.view,[0,0,1,2][outcomes79.indexOf(p.decision)])
    return
   }
   const r=p.row
   assert.equal(p.decision,null)
   assert.equal(r.place,p.place)
   assert(r.actor.length>0&&r.text.length>10)
   const ids=r.choices.map(([id])=>id)
   assert(ids.length>=2&&ids.length<=4)
   assert.equal(new Set(ids).size,ids.length)
   assert.equal(r.crank===true,n===2||n===4)
   if(r.crank)assert.deepEqual(ids,slots)
   assert.equal(p.view,n<3?0:slots.indexOf(log[n<5?2:4]))
   if(n>=3)assert.equal(p.first,slots.indexOf(log[2]))
   if(n>=5){
    assert.equal(p.second,slots.indexOf(log[4]))
    assert.equal(p.aligned,log[2]===log[4])
   }
   if(n===6){
    assert.deepEqual(ids,['still','call',p.aligned?'flood':'carry'])
    assert.equal(undertow79(c,[...log,p.aligned?'carry':'flood']),null)
   }
   for(const [id,title] of r.choices){
    assert(/^[a-z]+$/.test(id)&&title.length>2)
    visit([...log,id])
   }
  }
  visit()
  assert.deepEqual(counts,[1,2,4,12,24,72,144,432])
  assert.deepEqual(endings,{still:144,call:144,carry:96,flood:48})
 }
 for(const set of traces)assert.equal(set.size,4)
})

test('An incomplete prior case stays shut and a forged log cannot skip either test',()=>{
 for(const c of [null,undefined,{done:false},chime78({done:true,decision:'pocket'})]){
  const p=undertow79(c)
  assert(!p.open&&!p.done&&!p.row)
  assert.equal(undertow79(c,['hook']),null)
  for(const site of sites79)assert.equal(trace79(p,site),'')
 }
 for(const c of [{decision:'stop',page:true},{decision:'round',driver:1,page:true},
  {decision:'leave',driver:false},{decision:'fare',driver:true,page:null},{decision:'constructor'}]){
  assert.equal(undertow79({...c,done:true}),null)
 }
 for(const log of ['hook',{},null,['hook','bell','shade'],['hook','oven',['eye']],['flood'],Array(8).fill('hook')])
  assert.equal(undertow79(leave,log),null)
 assert.equal(trace79(undertow79(leave),'booth76'),'')
 const p=undertow79(leave,['flat','bell'])
 p.row.choices[0][0]='flood'
 assert.equal(undertow79(leave,['flat','bell','flood']),null)
})

test('The hand, shutter and confession affect the encounter before the final choice',()=>{
 const path=['hook','bell','eye','shade','hem','know']
 const line=log=>undertow79(leave,log).row.text
 for(const [i,id] of ['flat','oven','coin','reverse','coin','doubt'].entries()){
  assert.notEqual(line(path.slice(0,i+1)),line([...path.slice(0,i),id]))
 }
 const prior=(decision,page,driver)=>undertow79({done:true,decision,page,driver}).row.text
 for(const id of ['stop','fare'])assert.notEqual(prior(id,true,true),prior(id,false,true))
 assert.notEqual(prior('round',true,true),prior('round',true,false))
})
