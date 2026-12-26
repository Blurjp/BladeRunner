// Run after apply47.py. Test the actual assembled bindings, independent of GPU.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {first47,script47,actions47,act47,line47} from './standby47.mjs'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const js=read('game.js')
function fn(name){
 const at=js.indexOf('function '+name+'(')
 assert.ok(at>=0,'Missing '+name)
 const end=js.indexOf('\n}',at)
 assert.ok(end>at,name)
 return js.slice(at,end+2)
}
const voice=JSON.parse(read('audio47.json'))
assert.deepEqual(script47().map(({actor,text})=>[actor,text]),JSON.parse(read('standLines47.json')))
for(const {text} of script47())assert.ok(voice[text]?.[0]?.length>1024)
const bind=Function('first47','actions47','act47','line47',
 'let keys={},played=0,stored=0,met=0;const atDoor44=()=>-1, floor44=()=>3,liftNear43=()=>-1,'+
 'cancel44=()=>{},playTrack46=()=>played++,save=()=>stored++,hud28=()=>{},silence46=()=>{},'+
 'enter39=()=>met++,s={},prompt46=()=>true,beaconCode46=d=>location46(d.channel46,d),'+
 'location46=(b,d)=>({present:d.present}),ui={};\n'+
 ['key44','radio46','keySeat47','playSeat47','waitSeat47'].map(fn).join('\n')+
 '\nfunction play33(r,[actor,text]){r.voice33={id:actor,text}}\n'+
 'return {key44,keySeat47,playSeat47,stats:()=>[played,stored,met]}')
let calls=0
for(const [i,report] of ['crew','hardware','joint'].entries()){
 for(const flag of [true,false])for(const present of [true,false]){
  for(const via of ['q','6'])for(const end of ['k','escape']){
   const keys=bind(first47,actions47,act47,line47)
   const c={pilot:'foot',heard:true,reason:true,ending:i,answer:i,at:report+(flag?'Later':'')}
   const d={channel46:c,returned46:false,present,site:-1},q={panel44:via==='6'?'ledger':null}
   const r={stage38:{walk39:q}}
   assert.ok(keys.key44(r,via,d,{},q))
   assert.equal(q.panel44,'channel46')
   assert.equal(d.returned46,flag&&present)
   assert.equal(first47(d).returned,flag&&present)
   assert.ok(keys.key44(r,end,d,{},q))
   assert.equal(q.panel44,null)
   assert.equal(first47(d).returned,flag&&present)
   assert.deepEqual(keys.stats(),[Number(present),2,0])
   calls++
  }
 }
}
const player=bind(first47,actions47,act47,line47)
const b=first47({channel46:{pilot:'passenger',heard:false,reason:true,answer:1,ending:1,at:'hardware'}})
const d={standby47:b,sitting47:true},q={clock:3},r={d:{cross41:d},stage38:{walk39:q}}
const move=key=>player.keySeat47(r,q,d,key)
for(let count=0;b.at!=='hand'&&count<15;count++)act47(b,0)
assert.equal(b.at,'hand')
for(const [key,n] of [['e',45],['enter',50],['arrowright',55],['arrowleft',50],['1',45],['2',50]]){
 move(key);assert.equal(b.hand,n)
}
assert.equal(player.stats()[2],0,'clock adjustment restarted the voice')
move('e');assert.equal(b.at,'felt')
move('e');assert.equal(b.at,'quiet')
for(let i=0;b.at!=='choice'&&i<12;i++)act47(b,0)
move('2');move('e');move('e')
assert.equal(b.at,'wake')
player.playSeat47(r);assert.equal(q.nextLine47?.actor,68);assert.equal(r.voice33,undefined)
q.clock=.25;move('e');assert.equal(b.at,'wake')
q.clock=1.85;move('e');assert.equal(b.at,'morning')
console.log('Bay 2 PASS',calls,'calls, alarm keyboard, two taps,',script47().length,'recordings')
