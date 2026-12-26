import test from 'node:assert/strict'
import {arc58,advanceArc58,inspectDelivery58,stock58,echo58,places58} from './delivery58.mjs'
import {history58,readFare58} from './fare58.mjs'
import {history57} from './fare57.mjs'
import {inspectShow57} from './house57.mjs'
import {validLocal57} from './walk57.mjs'
const totals={runs:0,decisions:0,lines:0,steps:0}
const outcomes=new Set(),hoods=new Set(),endings=new Set(),visited=new Set(),letters=new Set(),actors=new Set()
const shortest=[],longest=[]
const clone=structuredClone
for(let h=0;h<6;h++){
 const base=history58(h)
 const prior=inspectShow57(base)
 test(prior.done)
 hoods.add(prior.result.origin)
 test.equal(arc58(base).targets[0],'florist')
 const v57=readFare58({...base,v:57})
 test(validLocal57(v57))
 test.deepEqual(arc58(v57),arc58(base))
 for(let k=0;k<10;k++){
  const w=clone(base),weather=k%5,reverse=(k+h)%2===1,intact=k<5,r=(h+k)%3,gift=['white','red','bare'][r]
  const plan=prior.result.plan
  const open=intact&&plan!=='separate'
  const wanted=open&&k%2===0?'audit':r===0?'sign':'one'
  const both=k%3!==0,route=k%2?'press':'room',agreement=k%2?'exact':'ring'
  let mistakes=k%4,tries=0,read=false,branch=false,n=0
  while(n++<144){
   const s=arc58(w)
   test(s)
   if(s.done){
    const info=s.result
    test.equal(info.first,reverse?'cloak':'cold')
    test.equal(info.entry,intact?'intact':'torn')
    test.equal(info.weather,weather)
    test.equal(info.visit,route)
    test.equal(info.shared,both)
    test.equal(info.mistakes,mistakes)
    test.equal(info.record,wanted)
    test.equal(info.gift,gift)
    test.equal(info.trust,agreement)
    test.equal(info.signal,prior.result.signal)
    test.equal(s.bouquet,'sent')
    test(s.ticket&&read&&branch&&s.accompany===(agreement==='exact'))
    test.deepEqual(w.show57,base.show57)
    test.equal(advanceArc58(w,'go',2),false)
    test.deepEqual(s,arc58(readFare58(w)))
    for(const at of [...Object.keys(places58),'gate','helm'])test(echo58(s,at).length>20,at)
    outcomes.add(info.record);letters.add(info.word);endings.add(echo58(s,'stage'))
    shortest.push(n-1);longest.push(n-1)
    totals.runs++
    break
   }
   const a=s.row,list=a.choices.map(([id])=>id)
   test(list.length>=1&&list.length<=3)
   if(!a.walk){
    test(a.text?.length&&a.speaker&&a.place in places58)
    test(!/[\u4e00-\u9fff]|undefined|null/.test(a.text))
    test(a.at.startsWith('morning-'))
    actors.add(a.actor)
    visited.add(a.place)
    totals.lines++
   }
   if(list.length>1)totals.decisions++
   let key=list[0]
   if(list.includes('laugh'))key=list[r]
   if(list.includes('cloak')&&list.includes('cold'))key=reverse?'cloak':'cold'
   if(list.includes('blot')){
    test.equal(s.stock,weather)
    key=intact?stock58[weather][2]:list.find(a=>a!==stock58[weather][2])
   }
   if(list.includes('west'))key=tries++<mistakes?tries%2?'top':'east':'west'
   if(a.shot==='check'&&s.face==='trace'&&s.angle===0)read=true
   if(list.includes('room')&&list.includes('press'))key=route
   if(list.includes('leave')&&!both)key='leave'
   if(list.includes('admit'))key=k%2?'admit':'stand'
   if(list.includes('sign')){
    test.equal(list.includes('audit'),open)
    branch=true;key=wanted
   }
   if(list.includes('white'))key=gift
   if(list.includes('ring'))key=agreement
   if(key==='cold'){
    test(!advanceArc58(w,key,5))
    test(!advanceArc58(w,'cold0',0))
   }
   const before=w.delivery58?.log.length||0
   test(advanceArc58(w,key,key==='cold'?weather:4-weather))
   test.equal(w.delivery58.log.length,before+1)
   totals.steps++
   if(s.stock!==null)test.equal(arc58(w).stock,weather)
  }
  test(n<144)
 }
}
test.equal(totals.runs,60)
test.equal(hoods.size,6)
test.equal(outcomes.size,3)
test.equal(letters.size,3)
test.equal(endings.size,3)
test.equal(visited.size,7)
test.equal(actors.size,7)
const w=history58(),unready=history57()
test(!inspectDelivery58(unready))
test(!arc58({...unready,delivery58:{v:58,log:[]}}))
test(arc58(readFare58(unready)).targets.includes('boxoffice'))
for(const d of [null,{v:57,log:[]},{v:58,log:['florist'],extra:true},{v:58,log:['cold0']},
 {v:58,log:['florist','west']},{v:58,log:['florist',false]},{v:58,log:Array(145).fill('go')}])
 test.equal(readFare58({...w,delivery58:d}),null)
console.log('Morning Delivery',totals,'inputs',Math.min(...shortest),Math.max(...longest))
