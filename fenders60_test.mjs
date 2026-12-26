import assert from 'node:assert/strict'
import {ticket60} from './ticket60.mjs'
import {validCase54,readCase54,upgradeCase54,actCase54,tickCase54} from './case54.mjs'
import {seats51} from './ferry51.js'
import {oldBerth60,validTide53,helm53,assist53} from './tide53.mjs'

const old=ticket60()
old.p={area:'boat',...seats51.helm}
old.seated=true
old.to='west'
Object.assign(old.b,{x:1440,z:16,heading:0,dock:null,auto:null,speed:2,slip:2})
const checkpoint=structuredClone(old)
assert.ok(!validTide53(old.b))
const w=readCase54({west59:old})
assert.ok(w&&validCase54(w))
assert.deepEqual(old,checkpoint)
assert.deepEqual(w.b,{...old.b,z:10.25,slip:0})
assert.equal(oldBerth60(w.b),w.b)
assert.equal(upgradeCase54(checkpoint),checkpoint)
assert.deepEqual(checkpoint.b,w.b)
for(const b of [{...old.b,z:100},{...old.b,z:NaN},{...old.b,speed:24},{...old.b,dock:'west'}]){
 assert.equal(oldBerth60(b),b)
 assert.ok(!readCase54({west59:{...old,b}}))
}
let hits=0,frames=0
for(let i=-16;i<=16;i++){
 const heading=i*Math.PI/16,c=Math.cos(heading),s=Math.sin(heading)
 const b={...w.b,heading,x:1443,z:11.83-5.7*Math.abs(s)-1.59*Math.abs(c),speed:-4*s,slip:4*c}
 assert.ok(validTide53(b))
 helm53(b,.08)
 assert.ok(b.impact>.1)
 hits++
 for(let j=0;j<90;j++){
  helm53(b,.06,{w:true,a:i<0,d:i>0,weather:1})
  assert.ok(validTide53(b))
  const cos=Math.abs(Math.cos(b.heading)),sin=Math.abs(Math.sin(b.heading))
  if(b.x+5.7*cos+1.59*sin>=1444.42)assert.ok(b.z+5.7*sin+1.59*cos<=11.840001)
  frames++
 }
}
const q={keys:{w:true},clock:0,pulse:0}
assist53(w.b,'west')
tickCase54(w,q,.1)
assert.equal(w.b.auto,null)
actCase54(w,q,'e')
assert.ok(w.seated,'Stay at the wheel when no one is steering')
q.keys={}
assert.ok(actCase54(w,q,'g'))
assert.equal(w.b.auto,'orchard')
assert.ok(actCase54(w,q,'e')&&!w.seated)
for(let i=0;i<2000&&!w.b.dock;i++)tickCase54(w,q,.08)
assert.equal(w.b.dock,'orchard')
assert.ok(validCase54(w))
console.log('Returns fenders',{hits,frames},'V59 migration, steering override and return under pilot OK')
