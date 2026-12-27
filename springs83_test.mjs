import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {spring83,foley83,sounds83,rate83,frames83} from './springs83.mjs'
import {wav83,stageSprings83} from './renderSprings83.mjs'

function rms(x,start=0,end=2){
 let sum=0
 for(let i=Math.round(start*rate83);i<Math.round(end*rate83);i++)sum+=x[i]**2
 return Math.sqrt(sum/((end-start)*rate83))
}

test('All six takes reproduce their browser samples as two-second mono PCM16',()=>{
 assert.deepEqual(sounds83,['FX_Before','FX_OnTime','FX_After','FX_Water','FX_Key','FX_Entry'])
 assert.equal(rate83,48000);assert.equal(frames83,96000)
 for(const index of [-1,6,1.5,'2',null])assert.throws(()=>spring83(index),RangeError)
 for(const [i] of sounds83.entries()){
  const x=spring83(i),b=wav83(i)
  assert(x instanceof Float32Array)
  assert.equal(x.length,96000)
  assert.equal(b.length,192044)
  assert.equal(b.toString('ascii',0,4),'RIFF')
  assert.equal(b.toString('ascii',8,16),'WAVEfmt ')
  assert.equal(b.toString('ascii',36,40),'data')
  assert.equal(b.readUInt32LE(4),b.length-8)
  assert.equal(b.readUInt32LE(40),192000)
  assert.equal(b.readUInt32LE(24),48000)
  assert.equal(b.readUInt32LE(28),96000)
  assert.deepEqual([20,22,32,34].map(at=>b.readUInt16LE(at)),[1,1,2,16])
  let dc=0
  for(let j=0;j<x.length;j++){
   dc+=x[j]
   assert(Math.abs(x[j])<.75)
   assert(b.readInt16LE(44+j*2)===Math.round(32767*x[j]))
  }
  assert(Math.abs(dc/x.length)<1e-6)
  assert(rms(x)>.018&&rms(x)<.105)
  assert(x[0]===0&&x[x.length-1]===0)
 }
})

test('Clock alternatives preserve the gap, damped strike and switch cutoff',()=>{
 const first=spring83(0),single=spring83(1),last=spring83(2)
 assert(rms(first,.11,.2)>.036&&rms(first,.44,.7)<.002&&rms(first,.8,1)>.04)
 assert(rms(single,.2,.35)>.05&&rms(single,1,2)<.001)
 assert(rms(last,.2,.27)>.02&&rms(last,1.04,1.12)>.03&&rms(last,1.43,2)<.001)
})

test('Playback is opt-in, replaces the previous source, releases it on end and tolerates no engine',()=>{
 const had=Object.hasOwn(globalThis,'window'),saved=globalThis.window
 try{
  globalThis.window={}
  const engine=foley83(),events=[]
  assert.equal(engine.play(2,true),false)
  class Source{
   connect(){}
   disconnect(){events.push('off')}
   start(){events.push('on')}
   stop(){events.push('stop')}
  }
  let latest
  class Engine{
   constructor(){events.push('new');this.state='suspended'}
   resume(){events.push('resume');this.state='running';return Promise.resolve()}
   createBuffer(channels,frames,rate){
    assert.deepEqual([channels,frames,rate],[1,96000,48000])
    return {copyToChannel:(x,n)=>assert(x instanceof Float32Array&&n===0)}
   }
   createBufferSource(){return latest=new Source()}
   createGain(){return {gain:{},connect(){},disconnect(){events.push('gain')}}}
  }
  globalThis.window.webkitAudioContext=Engine
  assert.equal(engine.play(1,false),false);assert.equal(engine.play(6,true),false)
  assert.equal(events.length,0)
  assert(engine.play(1,true));assert(engine.play(3,true))
  latest.onended();engine.stop();engine.stop()
  assert.deepEqual(events,['new','resume','on','off','gain','stop','on','off','gain'])
 }finally{if(had)globalThis.window=saved;else delete globalThis.window}
})

test('A new stage is sealed, rechecked and never overwritten',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'visitor83-'))
 try{
  const folder=join(dir,'Visitor83Audio'),manifest=await stageSprings83(dir)
  assert.equal((await readdir(folder)).length,7)
  assert.deepEqual(JSON.parse(await readFile(join(folder,'effects83.json'),'utf8')),manifest)
  assert.equal(new Set(Object.values(manifest)).size,6)
  for(const id of sounds83){
   const file=id+'.wav',b=await readFile(join(folder,file))
   assert.equal(manifest[file],createHash('sha256').update(b).digest('hex'))
  }
  assert.deepEqual(await stageSprings83(dir,true),manifest)
  await assert.rejects(stageSprings83(dir),{code:'EEXIST'})
  const path=join(folder,'FX_Before.wav')
  await writeFile(path,'changed')
  await assert.rejects(stageSprings83(dir,true),/Stale or changed/)
  assert.equal(await readFile(path,'utf8'),'changed')
 }finally{await rm(dir,{recursive:true,force:true})}
})
