import {actCase53,tickCase53,validCase53,caseContext53,readCase53,cue53,beat53} from './case53.mjs'
import {tour52} from './tour52.mjs'
import {optionsDry53} from './weight53.mjs'
export const starts53=[
 ['Forty-eight hours','The lift is on borrowed time. Nell can only take cash.'],
 ['Eleven bags','The growers are getting ready to leave. One person has gone back up.'],
 ['The day key','The roof has a night licence. A painter has come to change the sign.']
]
export function arrive53(i,source=null){
 if(!Number.isInteger(i)||!starts53[i])return null
 const t=tour52(i,source)
 for(const _ of t.play){}
 const w=t.w
 if(!w.seated||!actCase53(w,{keys:{}},'5')||!validCase53(w))throw Error('Missing berth')
 return w
}
export function tour53(i=0,decision='coSign',breakSeal=false,early=false,source=null){
 const w=arrive53(i,source),q={keys:{},clock:0,pulse:0,mute:true}
 let frames=0,actions=0,saves=0
 function check(v,msg){
  if(!v)throw Error(msg+' at '+JSON.stringify([w.p,w.to,w.b.dock,w.orchard53?.at,q.walk?.id]))
 }
 function save(){
  const snapshot=JSON.parse(JSON.stringify(w))
  check(validCase53(snapshot),'Save')
  delete snapshot.active // A standalone Wren export does not include the campaign scene flag.
  const restored=readCase53({west53:snapshot})
  check(restored&&JSON.stringify(restored)===JSON.stringify(snapshot),'Restore')
  saves++
 }
 function tick(){
  q.feet=tickCase53(w,q,.08);q.clock+=.08;frames++
  if(frames%43===0)save()
 }
 function key(k){
  const last=beat53(w)
  check(actCase53(w,q,k),'Key '+k);actions++
  if(beat53(w)!==last)q.clock=0
  q.line53=cue53(w)
  save()
 }
 function* visit(k,place){
  key(k)
  for(let n=0;q.walk&&n<1100;n++){
   tick()
   if(n%69===34)yield 'walk'
  }
  check(!q.walk&&caseContext53(w).near===place,'Visit '+place)
  yield 'at'+place
  key('e')
  for(let n=0;w.talk&&n++<52;){
   const d=w.orchard53,at=d.at
   check(q.line53&&q.line53.at===at,at)
   yield at
   if(at==='weigh'){
    key('e');key('e');check(q.retry53,'Try another mass')
    for(let j=0;j<6;j++)key('arrowright')
    key('e')
    continue
   }
   if(at==='friend'){key('escape');check(!w.talk,'Escape');key('e');check(w.talk&&d.at===at,'Resume')}
   const target=at==='decide'?(decision==='coSign'&&!d.witness?'hold':decision):
     at==='heavy'?(breakSeal?'cut':'leave'):at==='friend'?(early?'hurry':'listen'):'next'
   const opts=optionsDry53(d,w.x52)
   key(opts.length===1?'e':String(opts.findIndex(o=>o[0]===target)+1))
  }
  check(!w.talk,'Cut still running')
 }
 function* play(){
  yield 'west'
  key('g');key('e');check(!w.seated,'Get up')
  for(let n=0;!w.b.dock&&n++<1300;){tick();if(n%60===11)yield 'sail'}
  check(w.b.dock==='orchard','Berth')
  yield 'orchard'
  if(early){yield* visit('2','store');yield* visit('3','graft')}
  let n=0
  while(!w.orchard53?.coda&&n++<12)yield* visit('g',caseContext53(w).goal)
  check(w.orchard53?.outcome===decision&&w.orchard53.coda,'Case')
  yield 'caseDone'
  yield* visit('h','helm')
  check(w.seated,'Wheel')
  if(decision==='amend'){
   q.keys.w=true
   for(let i=0;i<16;i++)tick()
   check(w.b.dock==='orchard','Held for Iris')
   q.keys={}
  }
  key('g')
  for(let n=0;!w.b.dock&&n++<1300;)tick()
  check(w.b.dock==='west','Return')
  check(!!w.release53===(decision==='amend'),'Duty shift')
  save()
  return {decision,frames,actions,saves}
 }
 return {w,q,play:play()}
}
