import assert from 'node:assert/strict'
import * as T from 'three'
import {makeKettle50} from './kettle50.js'
import {first50,act50,start50,actions50,tune50,valid50} from './room50.mjs'
const k=makeKettle50(T),[lid,spoon]=k.root.children
let starts=0,stops=0,hits=0
const bus={master:{},ctx:{state:'running',currentTime:0,
 createOscillator(){return {frequency:{},start(){starts++},stop(){stops++},connect(){},disconnect(){}}},
 createGain(){return {gain:{setValueAtTime(){hits++},exponentialRampToValueAtTime(){},cancelScheduledValues(){}},connect(){},disconnect(){}}}}}
let max=0
for(let j=0;j<=120;j++){
 const t=bus.ctx.currentTime=j/60
 k.update(t,{bus})
 max=Math.max(max,lid.position.y)
}
assert.ok(max>.19&&hits>=7&&hits<=9)
const resting=spoon.position.clone()
for(let i=1;i<=60;i++)k.update(2+i/60,{bus,still:true,slide:i/60})
const count=hits
for(let i=181;i<480;i++){
 k.update(i/60,{bus,still:true})
 assert.equal(lid.position.y,.185)
 assert.equal(hits,count)
}
assert.ok(spoon.position.distanceTo(resting)>.18)
k.dispose()
assert.equal(starts,1);assert.equal(stops,1)
// Both ways through the call must remain distinct across a restart.
for(const use of [0,1]){
 let b=first50({done:true,guide:'tomas',choice:'drain'}),heard=false
 for(let i=0;i<130&&!b.done;i++){
  assert.ok(valid50(b))
  if(b.at==='hunt'){
   assert.ok(start50(b,!b.visited?'flat6':b.visited.length<2?'flat3':'ellis'));continue
  }
  if(b.at==='tune')assert.ok(tune50(b,'align'))
  if(b.at==='spoonBack')heard=true
  if(b.at==='quietLid')assert.ok(!valid50({...b,spoon:false}))
  assert.ok(actions50(b).length)
  assert.ok(act50(b,b.at==='click'?use:0))
  b=JSON.parse(JSON.stringify(b))
 }
 assert.ok(b.done&&valid50(b))
 assert.equal(heard,!!use)
}
console.log('Harbour kettle PASS · audible rattle, damped lid, two saved callbacks and disposal')
