// Headless walkthrough with a choice of orders. Every captured frame also
// works as a player checkpoint. A fresh renderer is not needed for replays.
import {arrive52} from './start52.mjs'
import {order52,walkTime52,context52,cue52,checkCrossing52} from './crossing52.mjs'
import {choices52} from './long52.mjs'

export function tour52(route=2,source=null){
 const w=arrive52(route,source),q={keys:{},clock:0,pulse:0,mute:true,focus52:'wide'}
 let frames=0,actions=0
 function expect(v,n){if(!v)throw Error(n+' / '+w.x52?.at+' / '+JSON.stringify(w.p))}
 function tick(){
  q.feet=walkTime52(w,q,.08);q.clock+=.08;frames++
  if(frames%57===0)expect(checkCrossing52(w),'Save')
 }
 function key(k){
  const before=w.x52?.at
  expect(order52(w,q,k),'Key '+k)
  actions++
  if(before!==w.x52?.at)q.clock=0
  expect(checkCrossing52(w),'Key save '+k)
 }
 function* walk(k,id){
  key(k)
  let lift=false,bridge=false,n=0
  while(q.walk&&n++<950){
   tick()
   if(!bridge&&w.p.x>1479.5&&w.p.x<1480.1){bridge=true;yield 'bridge'}
   if(!lift&&w.lift52.phase==='moving'&&w.lift52.elapsed>1.33){
    lift=true;yield 'car'+w.lift52.target
   }
  }
  expect(!q.walk&&context52(w).near===id,'Find '+id)
  yield 'at'+id
  key('e')
 }
 function* finish(){
  for(let n=0;w.talk&&w.x52.at!=='patch'&&n++<80;){
   const x=w.x52,at=x.at
   expect(cue52(w),at)
   yield at
   if(at==='rooftest'){
    key('1');key('1');key('2');continue
   }
   const options=choices52(x,w.a)
   if(at==='present')key(String(options.findIndex(v=>v.to===['stay','boat','lease'][route])+1))
   else key(options.length>1?(at==='source'?'2':'1'):'e')
  }
 }
 function* play(){
  tick();yield 'ward'
  yield* walk('1','shop');yield* finish()
  yield* walk('2','eddie');yield* finish()
  yield* walk('3','console')
  key('4');key('6');key('e');key('a');key('e');yield* finish()
  key('0');yield 'wide'
  if(route===0){
   key('7');key('c');yield* finish()
  }
  key('5');key('e');yield* finish()
  if(route===2){
   key('8');key('c');yield* finish()
  }
  key('escape')
  yield* walk('4','roof');yield* finish()
  if(route===2){
   yield* walk('1','shop');yield* finish()
   yield* walk('3','console');key('8');key('c');yield* finish();key('escape')
  }
  yield* walk('2','eddie');yield* finish()
  yield* walk('1','shop');yield* finish()
  yield* walk('4','roof');yield* finish()
  expect(w.x52.done&&w.x52.backShop&&w.x52.backRoof,'Aftermath')
  expect(w.x52.outcome===['stay','boat','lease'][route],'Order')
  yield* walk('h','helm')
  expect(w.seated,'Take the wheel')
  return {frames,actions}
 }
 return {w,q,play:play()}
}
