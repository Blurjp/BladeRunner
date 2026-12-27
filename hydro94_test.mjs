import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {hydro94,rate94,seconds94} from './hydro94.mjs'
test('Each hydrophone effect has a clean loop, enough headroom and identical native samples',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Hydro94.inl','utf8').replaceAll('\r\n','\n')
 const clips=raw.split('    {\n').slice(1).map(r=>r.split('    },')[0].match(/-?\d+/g).map(Number))
 assert.equal(clips.length,4)
 for(let i=0;i<4;i++){
  const a=hydro94(i)
  assert.deepEqual([...a],clips[i])
  assert.equal(a.length,rate94*seconds94)
  assert.equal(Math.abs(a[0])+Math.abs(a.at(-1)),0)
  const rms=Math.sqrt(a.reduce((s,y)=>s+y*y,0)/a.length)/32768
  assert.ok(rms>.012&&rms<.14)
  assert.ok(a.every(y=>Math.abs(y)<26000))
  for(let j=0;j<i;j++)assert.ok(a.some((y,k)=>y!==clips[j][k]))
 }
 assert.throws(()=>hydro94(-1),/station/)
})
