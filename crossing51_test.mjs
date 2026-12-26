import assert from 'node:assert/strict'
import {importWest51,order51,walkTime51,context51,embark51,checkCrossing51} from './crossing51.mjs'
import {replies51,line51} from './watch51.mjs'
let frames=0,saves=0,keys=0
const clone=v=>JSON.parse(JSON.stringify(v))
for(const choice of [0,1,2]){
 let w=embark51(choice),q={keys:{}}
 const verify=()=>{assert(checkCrossing51(w),JSON.stringify(w))}
 const save=()=>{verify();w=clone(w);saves++;verify()}
 const press=k=>{assert(order51(w,q,String(k)),k+' rejected at '+w.a.at+' '+w.p.area);keys++;verify()}
 const step=()=>{walkTime51(w,q,.125);if(++frames%77===0)save()}
 const until=fn=>{let n=0;while(!fn()&&n++<1850)step();assert(fn(),'Timed out '+JSON.stringify(w));verify()}
 const walk=(id,key='g')=>{press(key);until(()=>!q.walk);assert.equal(context51(w).near,id,'walk '+id);press('e')}
 const finish=(target=null)=>{
  let n=0
  while(w.a.at!==target&&n++<105){
   const a=w.a
   assert(w.talk&&line51(a),'Dialogue '+target)
   const opts=replies51(a)
   if(a.at==='stamp'&&!opts.length){press('arrowright');continue}
   if(a.at==='window'&&!opts.length){press('j');continue}
   if(a.at==='decide')press(choice+1)
   else press(opts.length>1?2:'e')
  }
  assert.equal(w.a.at,target)
 }
 assert(embark51({sky28:{cross41:{fare48:{under49:{room50:w.prior}}}}}))
 assert.equal(embark51({}),null)
 walk('iris');finish();walk('helm')
 q.keys.w=true
 for(let i=0;i<48;i++)step()
 assert(w.b.speed>8)
 q.keys={};assert(!order51(w,q,'e'));press('v');press('c');press('g');press('e')
 if(choice!==0){walk('iris','i');finish('secret');save();finish()}
 until(()=>w.b.x>385)
 if(choice===1){press('j');press('j')}
 for(let z=0;z<=4;z++){press('z');for(let m=0;m<35;m++)step()}
 until(()=>w.b.dock==='west')
 walk('bed');finish();walk('clock');finish();assert.equal(w.a.shift,12)
 if(choice){
  walk('phone');finish('decide');press(3);assert(!w.a.outcome)
  walk('window','4');finish();assert(w.a.chair)
  if(choice===2){walk('locker','3');finish()}
 }
 walk('phone');finish('decide');save();finish()
 assert.equal(w.a.outcome,['open','quiet','relief'][choice])
 assert.equal(w.a.light,[0,2,4][choice])
 const f={under49:{room50:w.prior},wren51:{...w,active:true}}
 const main={sky28:{cross41:{fare48:f}}}
 assert.deepEqual(importWest51(clone(main)),w)
 assert.deepEqual(importWest51({west51:clone(w)}),w)
 f.wren51.a={...w.a,shift:777}
 assert.equal(importWest51(main),null)
 f.wren51={...w,active:true}
 f.under49.room50=embark51((choice+1)%3).prior
 assert.equal(importWest51(main),null)
 delete f.wren51
 assert.deepEqual(importWest51(main),embark51((choice+1)%3))
 if(choice){walk('stern');finish()}
 walk('helm');press('g');press('e')
 until(()=>w.b.dock==='home')
 walk('home');finish();save();assert(w.a.home)
 assert(!checkCrossing51({...w,p:{area:'west',x:1461,z:6,yaw:0}}))
 assert(!checkCrossing51({...w,b:{...w.b,x:-22}}))
}
console.log('Wren crossings passed',{frames,saves,keys})
