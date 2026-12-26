import assert from 'node:assert/strict'
import {firstExchange52,validExchange52} from './exchange52.js'
import {panelDesk52,keyDesk52} from './operator52.mjs'

const clone=value=>JSON.parse(JSON.stringify(value))
const history=Object.freeze({local:false,outside:false,record:false,ring:false,early:false})
const initial=()=>({
 w:{desk52:firstExchange52(),x52:history,p:Object.freeze({area:'west'}),talk:true},
 q:{keys:Object.freeze({}),clock:1.75,focus52:'wide',hint52:''}
})
const press=(game,k,event='change')=>{
 const {w,q}=game
 const before=clone(game)
 const answer=keyDesk52(w,q,k)
 assert.equal(answer,event,k+' at '+JSON.stringify(before.w.desk52))
 assert(validExchange52(w.desk52))
 assert(['wide','cabinet','bay','extension','line','record'].includes(q.focus52))
 assert.equal(typeof q.hint52,'string')
 if(event==='')assert.deepEqual(game,before)
 before.w.desk52=w.desk52
 before.q.focus52=q.focus52;before.q.hint52=q.hint52
 assert.deepEqual(game,before)
}
const play=(game,steps)=>steps.forEach(k=>Array.isArray(k)?press(game,...k):press(game,k))
const htmlKey=k=>({'←':'arrowleft','→':'arrowright',esc:'escape'})[k]||k
let buttons=0
function layout(game,standalone=false){
 const before=clone(game),keys=[]
 const button=(k,text,hot)=>{
  assert(typeof hot==='boolean'&&text&&k)
  assert(!keys.includes(k))
  keys.push(k)
  const data=standalone?'key="'+htmlKey(k)+'"':'id="'+(keys.length-1)+'"'
  return '<button data-'+data+'>'+text+'</button>'
 }
 const panel=panelDesk52(game.w,game.q,button)
 assert.deepEqual(game,before)
 for(const field of ['heading','sub','line','insert','actions']){
  assert.equal(typeof panel[field],'string')
  assert(!/undefined|NaN|<script/i.test(panel[field]))
 }
 assert(keys.includes('esc'))
 const rendered=Array.from(panel.actions.matchAll(/data-(key|id)="([^"]+)"/g))
 assert.equal(rendered.length,keys.length)
 for(const [_,kind,value] of rendered){
  const click=kind==='key'?value:keys[Number(value)]
  const keyboard=htmlKey(click)
  const left=clone(game),right=clone(game)
  const event=keyDesk52(left.w,left.q,click)
  assert(event,'Dead control: '+click)
  assert.equal(keyDesk52(right.w,right.q,keyboard),event)
  assert.deepEqual(left,right)
  buttons++
 }
 return {...panel,keys}
}
function show(game){
 const client=layout(game,true),campaign=layout(game)
 assert.deepEqual(client.keys,campaign.keys)
 return client
}

// Copying from the ace only becomes available after a failed Listen.
// Copy leaves both leads where they are and never emits a clue.
const a=initial()
assert(!show(a).keys.includes('a'))
assert.match(show(a).insert,/36 · 10 · 8/)
for(const k of ['a','c','j','l','k','y','p','__proto__','constructor','toString','',null,0])press(a,k,'')
press(a,'e')
assert.equal(a.w.desk52.mode,'idle')
assert.match(show(a).line,/red cord/)
play(a,['4','6','e'])
assert(show(a).keys.includes('a'))
assert.match(show(a).line,/No answer/)
press(a,'h')
assert.match(show(a).insert,/Two cords/)
press(a,'e','')
press(a,'h')
assert(show(a).keys.includes('a'))
press(a,'a')
const correct={cabinet:36,bay:10,extension:8}
assert.deepEqual(a.w.desk52,{...firstExchange52(),...correct,source:'local',patch:true})
assert(!show(a).keys.includes('a'))
press(a,'e','local')
assert.match(show(a).line,/Outside/)
const local=clone(a)
const at=clone(a.w.desk52)
press(a,'7')
assert.equal(a.q.focus52,'record')
assert.deepEqual(a.w.desk52,at)
assert.match(show(a).line,/time and address will be on file/)
assert.deepEqual(show(a).keys.sort(),['c','esc','x'])
for(const k of ['7','8','5','4','6','h','a','0','e','→','1'])press(a,k,'')
press(a,'x')
assert.deepEqual(a.w.desk52,at)
press(a,'c','')
play(a,['7',['C','record']])
assert(a.w.desk52.record)
assert.match(show(a).sub,/Recording/)
for(const k of ['5','→','8','e']){
 const frozen=clone(a.w.desk52)
 press(a,k)
 assert.deepEqual(a.w.desk52,frozen)
}
for(const k of ['4','6']){
 const b=clone(a)
 press(b,k)
 assert.equal(b.w.desk52.mode,'idle')
 assert(!b.w.desk52.record)
}
const release=clone(a)
press(release,'7')
assert.equal(release.w.desk52.mode,'listen')
assert(!release.w.desk52.record)
play(a,['x','5',['e','outside']])
assert.match(show(a).sub,/Outside/)
assert(!show(a).keys.includes('7'))
press(a,'7')
assert.match(show(a).line,/no recorder/)
press(a,'c','')
assert(!a.w.desk52.record)
const outside=clone(a)

for(const [game,event,warning] of [[local,'early',/Nell at Night Flowers/],[outside,'ring',/other end/]]){
 const s=clone(game),live=clone(s.w.desk52)
 press(s,'8')
 assert.deepEqual(s.w.desk52,live)
 assert.match(show(s).line,warning)
 assert.deepEqual(show(s).keys.sort(),['c','esc','x'])
 press(s,'8','');press(s,'x')
 assert.deepEqual(s.w.desk52,live)
 press(s,'8')
 const changed=clone(s)
 changed.w.desk52.source=event==='early'?'external':'local'
 press(changed,'c')
 assert.equal(changed.w.desk52.mode,'listen')
 const exited=clone(s)
 press(exited,'Escape','exit')
 assert.deepEqual(exited.w.desk52,live)
 press(exited,'c','')
 press(s,'c',event)
 assert.equal(s.w.desk52.mode,'ring')
 assert.match(show(s).sub,/Ringing/)
 press(s,'8')
 press(s,'x')
 assert.equal(s.w.desk52.mode,'idle')
}
const stale=clone(local)
press(stale,'7');stale.w.desk52.mode='idle';press(stale,'c')
assert(!stale.w.desk52.record)
const unplugged=clone(local)
press(unplugged,'4')
assert.equal(unplugged.w.desk52.source,null)
assert.equal(unplugged.w.desk52.mode,'idle')
assert(unplugged.w.desk52.patch)
press(unplugged,'8');press(unplugged,'c','')
assert.equal(unplugged.w.desk52.mode,'idle')

// Outside first, manual wrapping in both directions, changing feeds during
// playback and retaining the dial positions when the patch is removed.
const b=initial()
play(b,['6','5','1'])
assert.equal(b.q.focus52,'cabinet')
assert.match(show(b).line,/36/)
play(b,['ArrowLeft','→',...Array(5).fill('ArrowRight'),'2','←','←','←','3','←','←'])
assert.deepEqual(b.w.desk52,{...firstExchange52(),...correct,source:'external',patch:true})
assert.match(show(b).sub,/Ready/)
press(b,'e','outside')
press(b,'e','outside')
b.w.x52={...history,outside:true}
assert.match(show(b).line,/Local/)
press(b,'4')
assert.equal(b.w.desk52.mode,'idle')
press(b,'e','local')
b.w.x52.local=true
assert.match(show(b).line,/both sides/)
assert.equal(show(b).insert.match(/heard52/g).length,2)
play(b,['1','arrowright'])
assert.equal(b.w.desk52.mode,'idle')
assert(!show(b).keys.includes('8'))
play(b,['0','arrowleft','6'])
assert.equal(b.q.focus52,'line')
assert.deepEqual(b.w.desk52,{...firstExchange52(),...correct,source:'local'})
press(b,'esc','exit')
assert.equal(b.q.focus52,'wide')
assert.equal(b.q.hint52,'')

// No false matches, including numbers with one dial off. No early calls
// on an incorrect patch, even from keys absent from the current panel.
let routed=0
for(let cabinet=31;cabinet<=42;cabinet++)for(let bay=1;bay<=12;bay++)for(let extension=0;extension<10;extension++){
 for(const source of ['external','local']){
  const g=initial(),s=g.w.desk52
  Object.assign(s,{source,patch:true,cabinet,bay,extension})
  const match=cabinet===36&&bay===10&&extension===8
  const event=keyDesk52(g.w,g.q,'e')
  if(match){
   assert.equal(event,source==='external'?'outside':'local')
   routed++
  }else{
   assert.equal(event,'change')
   assert.equal(g.q.hint52,'wrong')
   assert.equal(keyDesk52(g.w,g.q,'8'),'change')
   assert.equal(keyDesk52(g.w,g.q,'c'),'')
   assert.deepEqual(s,{...firstExchange52(),source,patch:true,cabinet,bay,extension})
  }
 }
}
assert.equal(routed,2)
const damaged=initial()
damaged.w.desk52.cabinet='<script>'
assert.deepEqual(show(damaged).keys,['esc'])
assert.equal(keyDesk52(damaged.w,damaged.q,'e'),'')
console.log('West Pier operator passed',{addresses:1440,feeds:routed,buttons})
