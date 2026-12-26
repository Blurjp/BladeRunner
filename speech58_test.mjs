import assert from 'node:assert/strict'
import {expression58,inflections58} from './speech58.mjs'
import {makeAda57} from './ada57.js'
const say=expression58()
const line={actor:84,at:'morning-1',gesture:'listen',text:'Bring the paper up. Can you see her now?'}
const {clock,beats}=inflections58(line.text)
assert(clock>1.7&&clock<6)
assert(beats.some(b=>b.close>.8)&&beats.some(b=>b.wide>.5)&&beats.some(b=>b.round>.5))
const ada=makeAda57()
const brush=ada.root.getObjectByName('Ada / scenic brush')
const foil=ada.root.getObjectByName('Ada / silver cutouts')
const point=ada.contact('right')
let mouthOpen=0,closure=0
for(let i=0;i<480;i++){
 const t=13+i/60,mouth=say(line,t)
 ada.step(t,{line,mouth,speaking:!!mouth,dt:1/60})
 assert(!brush.visible&&!foil.visible)
 const hand=ada.contact('right')
 assert(hand.y>.95&&hand.y<1.21&&hand.distanceTo(point)<.5)
 if(mouth){
  for(const amount of Object.values(mouth))assert(amount>=0&&amount<=1)
  if(mouth.open>.35)mouthOpen++
  if(mouth.close>.6)closure++
 }else assert(t-13>clock)
}
assert(mouthOpen>8&&closure>5)
assert(!say({...line,actor:85},21))
assert(say({...line,actor:88},22))
assert(!say({...line,actor:88,at:'house-1'},22))
ada.step(23,{line:{actor:84,at:'house-17',gesture:'paint'}})
assert(brush.visible&&foil.visible)
ada.dispose()
console.log('Caption timing and empty hands',mouthOpen,closure)
