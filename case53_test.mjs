import assert from 'node:assert/strict'
import {validCase53,readCase53} from './case53.mjs'
import {tour53} from './tour53.mjs'
let runs=0,saves=0,actions=0,frames=0
for(let i=0;i<3;i++)for(const decision of ['amend','seal','coSign'])for(const early of [false,true]){
 const t=tour53(i,decision,decision!=='seal'&&early,early)
 const {w,play}=t
 for(;;){
  const step=play.next()
  if(step.done){
   saves+=step.value.saves;actions+=step.value.actions;frames+=step.value.frames;runs++;break
  }
  assert(validCase53(w),step.value)
  if(w.talk){
   const bad=structuredClone(w)
   bad.orchard53.place=bad.orchard53.place==='graft'?'watch':'graft'
   assert(!validCase53(bad)&&!readCase53({west53:bad}))
   const f={wren51:{...w,active:true},under49:{room50:w.prior}}
   assert.deepEqual(readCase53({sky28:{cross41:{fare48:f}}}),w)
  }
 }
}
console.log('West Pier, Orchard Rise and back',{runs,saves,actions,frames})
