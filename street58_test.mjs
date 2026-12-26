// Route through each stop via player inputs. Keep the quay fixture in
// lockstep with the standalone, including a save inside a moving lift.
import assert from 'node:assert/strict'
import {tour54} from './tour54.mjs'
import {caseContext54,actCase54,tickCase54,validCase54,readCase54,cue54} from './case54.mjs'
import {history55} from './inside55.mjs'
import {history58,readFare58,exportWorld58} from './fare58.mjs'
import {actLocal57,steer57,validLocal57,near57} from './walk57.mjs'
import {arc58,floors58,echo58,stock58} from './delivery58.mjs'
import {panel54,notes54} from './view54.mjs'
import {climate57} from './weather57.mjs'
const start=tour54()
for(const step of start.play)if(step==='atgraft'&&start.w.pool54?.done)break
const counts={moves:0,lifts:0,loads:0,scenes:0,trips:0}
const routes=new Set()
for(let seed=0;seed<6;seed++){
 let w=structuredClone(start.w)
 const {ride55,night56,show57}=history58(seed,history55(w))
 Object.assign(w,{ride55,night56,show57,weather:seed%5})
 const old=JSON.stringify(w),q={keys:{},pulse:0,walk:null,clock:0},local={keys:{},walk:null}
 const from57=readCase54({west57:w})
 assert(from57&&arc58(from57)?.targets.includes('florist'))
 let game=readFare58({west57:w})
 assert(game&&validLocal57(game))
 const previous=JSON.stringify(game.world)
 const hud=()=>panel54(w,q,(k,t)=>'['+k+'] '+t,true)
 const key=(k,both=true)=>{
  assert(actCase54(w,q,k),'key '+k+' '+JSON.stringify(w.p))
  assert(validCase54(w))
  if(both){
   assert(actLocal57(game,local,k),'local '+k)
   assert(validLocal57(game))
   assert.deepEqual(w.delivery58,game.delivery58)
  }
 }
 const advance=(both=true)=>{
  tickCase54(w,q,.08)
  if(both)steer57(game,local,.08)
  counts.moves++
 }
 const restore=(both=true)=>{
  const host=readCase54({west58:structuredClone(w)})
  assert(host&&validCase54(host))
  for(const k of ['p','car56','weather','talk','inShow57','delivery58','show57'])assert.deepEqual(host[k],w[k])
  w=host
  if(both){
   const file=readFare58(structuredClone(game))
   assert(file&&validLocal57(file))
   assert.deepEqual(file,game)
   assert.deepEqual(arc58(w),arc58(file))
   game=file
  }
  counts.loads++
 }
 const walk=(k,dest,both=true)=>{
  key(k,both)
  for(let i=0;i<3300&&(q.walk||both&&local.walk);i++)advance(both)
  assert.equal(caseContext54(w).near,dest,'quay '+k+' '+dest+' '+JSON.stringify(w.p))
  if(both)assert.equal(near57(game),dest.startsWith('merrowLift')?'lift':dest,'chapter '+dest)
  routes.add(dest)
  restore(both)
 }
 assert.equal(JSON.stringify(w),old)
 assert(!validCase54({...w,delivery58:{v:58,log:['stage']}}))
 assert(!readCase54({west58:{...w,show57:undefined,delivery58:{v:58,log:[]}}}))
 for(let n=0;n<12&&!arc58(w).done;n++){
  const s=arc58(w),j=seed%2&&s.targets.length===2?1:0,id=s.targets[j]
  const f=w.p.level56??0,go=j?'j':'g',to=floors58[id]
  if(f!==to){
   walk(go,'merrowLift'+f)
   key(String(7+to))
   advance()
   assert(w.car56&&game.car56)
   restore()
   for(let i=0;i<160&&(w.car56||game.car56);i++)advance()
   assert.equal(w.p.level56??0,to);assert.equal(game.p.level56??0,to)
   counts.lifts++
  }
  walk(go,id)
  assert(hud().actions.includes('Investigate'))
  key('e')
  let nLine=0
  while(w.talk){
   const row=cue54(w)
   assert.equal(row.place,id)
   assert(hud().line.includes(row.text))
   assert.equal(row.at,arc58(game).row.at)
   if(nLine===0||row.shot==='check'){
    assert(!validCase54({...w,inShow57:undefined}))
    const snapshot=structuredClone(w.delivery58)
    key('escape');restore()
    assert(hud().actions.includes('Resume'))
    key('e')
    assert.deepEqual(snapshot,w.delivery58)
    assert.equal(cue54(w).text,row.text)
   }
   if(row.place==='cold'&&!nLine){
    const before=climate57(w.weather)
    key('z')
    assert.equal(arc58(w).stock,before)
    assert.equal(arc58(game).stock,before)
    // The two games cycle snow and gale in different orders.
    assert.equal(game.weather,(before+1)%5)
    assert.equal(w.weather,(climate57(before)+1)%5)
    for(let t=0;t<4&&game.weather!==climate57(w.weather);t++)assert(actLocal57(game,local,"z"))
    assert.equal(climate57(w.weather),game.weather)
   }
   const wanted=[stock58[arc58(w).stock]?.[2],seed%2?'press':'room',
      seed%2?'ring':'exact',['white','red','bare'][seed%3],['audit','one','sign'][seed%3]]
   const i=row.choices.findIndex(([id])=>wanted.includes(id))
   key(row.choices.length===1?'e':String(1+Math.max(0,i)))
   assert(++nLine<50)
  }
  assert(!game.talk)
  counts.scenes++
 }
 const result=arc58(w)
 assert(result.done)
 assert.deepEqual(result,arc58(game))
 assert(notes54(w).some(([,t])=>t===result.book.at(-1)))
 assert.deepEqual(w.show57,show57)
 assert.equal(JSON.stringify(game.world),previous)
 const exported=exportWorld58(game)
 assert(exported.west58&&!exported.west57)
 assert.deepEqual(exported.west58.p,JSON.parse(old).p)
 assert.deepEqual(arc58(readCase54(exported)),result)
 assert.deepEqual(arc58(readFare58(exported)),result)
 const campaign={sky28:{cross41:{fare48:{wren51:JSON.parse(old)}}},lostProperty:[17,99]}
 const portable=readFare58(campaign)
 assert(portable)
 portable.delivery58=structuredClone(w.delivery58)
 const copy=exportWorld58(portable)
 assert.deepEqual(copy.lostProperty,[17,99])
 assert.deepEqual(copy.sky28.cross41.fare48.wren51.delivery58,w.delivery58)
 assert(!campaign.sky28.cross41.fare48.wren51.delivery58)
 for(const [k,at] of [['o','florist'],['c','cold'],['t','cloak'],['1','gate'],['h','helm']]){
  walk(k,at,false)
  assert.equal(hud().line,echo58(result,at),at)
 }
 key('e',false);key('g',false)
 for(let n=0;n<4000&&!w.b.dock;n++)advance(false)
 assert.equal(w.b.dock,'west')
 restore(false);assert.deepEqual(arc58(w).result,result.result)
 counts.trips++
}
console.log('Morning Delivery · walking and transfer',counts,routes.size,'stops')
