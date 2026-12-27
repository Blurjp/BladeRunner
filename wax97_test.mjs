import assert from 'node:assert/strict'
import test from 'node:test'
import {wax97,rate97,seconds97} from './wax97.mjs'

test('The needle has four distinct, bounded effects with quiet loop points',()=>{
 const signatures=new Set()
 for(let clip=0;clip<4;clip++){
  const a=wax97(clip)
  assert.ok(a instanceof Int16Array)
  assert.equal(a.length,rate97*seconds97)
  assert.equal(a[0],0)
  assert.equal(a.at(-1),0)
  assert.deepEqual(wax97(clip),a)
  const peak=a.reduce((p,x)=>Math.max(p,Math.abs(x)),0)
  assert.ok(peak>3000&&peak<27000)
  signatures.add(a.slice(8900,8920).join(','))
 }
 assert.equal(signatures.size,4)
 for(const k of [-1,1.5,4,NaN])assert.throws(()=>wax97(k),RangeError)
})

test('The buoy signal contains six audible transients separated by a decay',()=>{
 const a=wax97(2)
 const energy=(start,n=600)=>{
  const k=Math.round(start*rate97)
  return a.slice(k,k+n).reduce((e,y)=>e+y*y,0)/n
 }
 for(let i=0;i<6;i++){
  const t=.18+.43*i
  assert.ok(energy(t)>energy(t-.09)*4)
 }
})
