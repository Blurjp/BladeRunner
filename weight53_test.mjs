import assert from 'node:assert/strict'
import {script53,line53,activeDry53,nextDry53,optionsDry53,dry53,validDry53,advanceDry53} from './weight53.mjs'
const seen=new Set(),names=new Set(),voiced=new Set()
let cases=0,saves=0
for(const l of script53()){
 assert(!names.has(l.at)&&!voiced.has(l.text))
 assert(!/[\u3400-\u9fff]/.test(l.text))
 names.add(l.at);voiced.add(l.text)
}
for(const outcome of ['boat','stay','lease'])for(const record of [false,true])for(const backRoof of [false,true]){
 const x={done:true,outcome,record,ring:outcome!=='boat',backRoof,word:outcome==='stay'?'copy':'tell',flower:outcome==='lease'?'keep':null}
 for(const early of [false,true])for(const packet of ['cut','leave'])for(const mood of ['listen','hurry'])
 for(const decision of ['amend','coSign','seal']){
  if(decision==='seal'&&packet==='cut')continue
  let d=dry53()
  const key=k=>{
   const before=JSON.stringify(d)
   if(!advanceDry53(d,x,k))throw Error('key '+k+' on '+before)
   d=JSON.parse(JSON.stringify(d));assert(validDry53(d,x));saves++
   if(d.at)seen.add(line53(d).at)
   assert(!validDry53({...d,coda:!d.coda},x))
  }
  function play(place){
   assert(activeDry53(d,x).includes(place),place)
   key(place)
   for(let i=0;d.at&&i<50;i++){
    if(d.at==='weigh'){
     assert(!advanceDry53(d,x,'mass18'));key('tare')
     assert(!advanceDry53(d,x,'mass30'));key('mass18');continue
    }
    if(d.at==='decide'&&packet==='cut')assert(!optionsDry53(d,x).some(o=>o[0]==='seal'))
    const answer=d.at==='decide'?(decision==='coSign'&&!d.witness?'hold':decision):d.at==='heavy'?packet:d.at==='friend'?mood:'next'
    key(answer)
   }
   assert(!d.at&&d.place==='')
  }
  if(early){play('store');play('graft')}
  while(!d.coda){
   assert(d.trail.length<100)
   play(nextDry53(d,x))
  }
  assert.equal(nextDry53(d,x),'helm')
  assert.deepEqual(activeDry53(d,x),[])
  assert.equal(d.outcome,decision)
  assert.equal(d.witness,decision==='coSign')
  assert.equal(d.approach,mood)
  assert.equal(d.packet,packet)
  cases++
 }
}
assert.deepEqual([...names].filter(k=>!seen.has(k)),[])
console.log('Dry Weight', {cases,saves,lines:seen.size})
