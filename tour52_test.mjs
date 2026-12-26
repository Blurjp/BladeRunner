import {tour52} from './tour52.mjs'
import {checkCrossing52,importWest52} from './crossing52.mjs'
import {strict as assert} from 'node:assert'
import {panel52} from './view52.mjs'
for(let i=0;i<3;i++){
 const {play,w,q}=tour52(i)
 let frames=0
 for(let step=play.next();!step.done;step=play.next()){
  const state=JSON.parse(JSON.stringify(w))
  assert(checkCrossing52(state))
  assert.deepEqual(importWest52({west52:state}),state)
  for(const only of [false,true]){
   const view=panel52(w,q,(k,text)=>k+' '+text,only,true)
   assert(!JSON.stringify(view).includes('undefined'),step.value)
  }
  frames++
 }
 console.log(w.x52.outcome,frames,'restorable story and walking checkpoints')
}
