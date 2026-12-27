import test from 'node:test'
import assert from 'node:assert/strict'
import {pickup81,rate81,scope81,frames81,banks81,hydrophone81} from './pickups81.mjs'
import {wav81} from './renderHarbour81.mjs'

test('Three distinct shore transducers yield finite, repeatable 2.5 second signals with quiet ends',()=>{
 const signals=[]
 for(let i=0;i<3;i++){
  const pcm=pickup81(i)
  assert.equal(pcm.length,frames81)
  assert.equal(pcm.length/rate81,2.5)
  assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.7))
  assert.ok(Math.abs(pcm[0])<1e-7&&Math.abs(pcm.at(-1))<1e-7)
  const rms=Math.sqrt(pcm.reduce((n,x)=>n+x*x,0)/pcm.length)
  assert.ok(rms>.016&&rms<.24,banks81[i])
  const trace=scope81(pcm)
  assert.deepEqual(trace,scope81(pickup81(i)))
  assert.ok(trace.length===104&&trace.every(x=>x>=0&&x<=1))
  signals.push(JSON.stringify(trace))
 }
 assert.equal(new Set(signals).size,3)
 assert.throws(()=>pickup81(-1),/Unknown/)
 assert.throws(()=>pickup81(3),/Unknown/)
 assert.throws(()=>scope81(pickup81(1),0),/Bad/)
})

test('The optional native mono PCM matches each browser channel sample for sample',()=>{
 for(let i=0;i<3;i++){
  const wav=wav81(i),samples=pickup81(i)
  assert.equal(wav.toString('ascii',0,4),'RIFF')
  assert.equal(wav.toString('ascii',8,12),'WAVE')
  assert.equal(wav.readUInt32LE(4),wav.length-8)
  assert.equal(wav.readUInt16LE(20),1)
  assert.equal(wav.readUInt16LE(22),1)
  assert.equal(wav.readUInt32LE(24),rate81)
  assert.equal(wav.readUInt16LE(34),16)
  assert.equal(wav.readUInt32LE(40),frames81*2)
  for(let j=0;j<samples.length;j++)
   if(wav.readInt16LE(44+2*j)!==Math.round(samples[j]*32767))throw Error('Wrong cue sample '+j)
 }
})

test('The gauge remains usable with no sound backend and caches the correct trace',()=>{
 const controller=hydrophone81()
 for(let band=0;band<3;band++){
  assert.equal(controller.play(band,false),false)
  assert.deepEqual(controller.trace(band),scope81(pickup81(band)))
  assert.equal(controller.trace(band),controller.trace(band))
 }
 controller.stop()
})
