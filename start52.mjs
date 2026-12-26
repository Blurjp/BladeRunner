import {embark51,order51,walkTime51} from './crossing51.mjs'
import {replies51} from './watch51.mjs'
import {checkCrossing52} from './crossing52.mjs'
export const starts52=[
 ['The day yard','Ruth keeps Seven. Eddie catches the yard tram.'],
 ['The lodge','Eddie keeps Seven. Iris takes Ruth to East Lodge.'],
 ['The night crew','Iris signs for six nights. A second cot goes into Seven.']
]
// Build every optional chapter start using the campaign's ordinary dialogue,
// navigation and helm rules. Only run this after the player picks a history.
export function arrive52(i,from=null){
 if(!Number.isInteger(i)||!starts52[i])return null
 const w=from||embark51(i),q={keys:{},pulse:0,walk:null}
 if(!w||w.a.met||w.a.at||w.b.dock!=='home')return null
 function press(k){if(!order51(w,q,String(k)))throw Error('Chapter start stalled at '+w.a.at+' / '+k)}
 function until(ready){
  for(let k=0;k<2400&&!ready();k++)walkTime51(w,q,.125)
  if(!ready())throw Error('Approach at '+w.p.area)
 }
 function walk(k='g'){
  press(k);until(()=>!q.walk);press('e')
  for(let n=0;w.talk&&n<100;n++){
   const a=w.a,options=replies51(a)
   if(a.at==='stamp'&&!options.length)press('a')
   else if(a.at==='window'&&!options.length)press('j')
   else if(a.at==='decide')press(i+1)
   else press(options.length===1?'e':a.at==='out'?1:2)
  }
  if(w.talk)throw Error('Unfinished speech')
 }
 walk();walk('h');press('g');press('e')
 if(i)walk('i')
 until(()=>w.b.dock==='west')
 walk();walk()
 if(i===2)walk('3')
 if(i)walk('4')
 walk('5')
 if(!w.a.done||w.a.outcome!==['open','quiet','relief'][i]||!checkCrossing52(w))throw Error('Missing history')
 return w
}
