import {test} from 'node:test'
import assert from 'node:assert/strict'
import {beats78,pulse78,strikes78} from './tin78.mjs'
import {cues78,renderBell78} from './renderBell78.mjs'

test('Silent rehearsal and the rendered impacts land on the same frame',()=>{
 for(const [name,args] of Object.entries(cues78)){
  const [kind,reply]=args
  const expected=beats78(...args),audio=renderBell78(...args),v=new DataView(audio.buffer)
  assert.equal(v.getUint32(24,true),48000)
  assert.equal(v.getUint32(40,true),audio.length-44)
  assert.equal(v.getUint16(22,true),1)
  assert.equal(v.getUint16(34,true),16)
  for(const t of expected){
   const index=Math.round(48000*t)
   const power=offset=>{
    let sum=0
    for(let k=0;k<240;k++)if(index+k+offset>=0)sum+=Math.abs(v.getInt16(44+2*(index+k+offset),true))
    return sum/240
   }
   assert.ok(power(0)>1500&&power(0)>power(-240)*1.5,name+' / '+t)
   for(const hz of [24,30,60,90,144]){
    const frame=Math.ceil(t*hz)/hz
    assert.ok(pulse78({kind,start:0,reply},frame)>.55,name+' light '+frame)
   }
  }
  assert.equal(pulse78({kind,start:0,reply},-1),0)
  const end=audio.length
  assert.equal(v.getInt16(end-2,true),0)
 }
 assert.deepEqual(strikes78.double,[0,.23,1.1])
 assert.deepEqual(beats78('listen',true).map(t=>Math.round(t*1000)),[530,760,1630])
 assert.deepEqual(beats78('single',false),[0])
 assert.equal(pulse78(null,0),0)
})
