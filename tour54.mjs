import {tour53} from './tour53.mjs'
import {actCase54,tickCase54,validCase54,caseContext54,cue54,beat54} from './case54.mjs'
import {replies54} from './time54.mjs'
export const starts54=[
 ['The correction','You signed the correction alone. Iris has the next watch. June is still waiting for word.'],
 ['The hearing','You left the seal intact. The union holds the disc. Rosa has a private hearing.'],
 ['Two signatures','June called her mother. You both signed. The rest of the class stayed out of it.']
]
export function arrive54(i,source=null){
 if(!Number.isInteger(i)||!starts54[i])return null
 const t=tour53(i,['amend','seal','coSign'][i],i===0,i===1,source)
 for(const beat of t.play)if(beat==='caseDone')break
 if(!t.w.orchard53.coda||!validCase54(t.w))throw Error('Missing carbon')
 return t.w
}
export function tour54(i=2,decision='relay',channel='shut',promise='own',help='sit',early=false,existing=null){
 const w=existing||arrive54(i),q={keys:{},clock:0,pulse:0,mute:true}
 let frames=0,actions=0,stops=0
 function check(v,msg){
  if(!v)throw Error(msg+' / '+JSON.stringify([w.p,w.pool54?.place,w.pool54?.at,q.walk?.id]))
 }
 function tick(){
  q.feet=tickCase54(w,q,.08);q.clock+=.08;frames++
 }
 function key(k){
  const old=beat54(w)
  check(actCase54(w,q,k),'Key '+k);actions++
  if(beat54(w)!==old)q.clock=0
  q.line53=cue54(w)
  check(validCase54(w),'Save after '+k)
 }
 function* visit(k,place){
  key(k);stops++
  for(let n=0;q.walk&&n<1600;n++){
   tick()
   if(n%31===16)yield 'walk'
  }
  check(!q.walk&&caseContext54(w).near===place,'Visit '+place)
  yield 'at'+place
  key('e');check(w.talk,'Enter '+place)
  for(let n=0;w.talk&&n++<60;){
   const d=w.pool54,at=d.at
   check(q.line53&&q.line53.at===at,at)
   yield at
   if(at==='align'){
    key('e');check(d.errors===1,'Miss')
    for(let j=0;j<4;j++){key('arrowleft');yield 'dial'+j}
    key('e');check(d.matched,'Day rollover')
    continue
   }
   if(at==='knock'){
    key('2');key('1');yield 'firstTap';key('escape');key('e')
    check(d.missed&&d.taps==='t','Return to lane')
    key('1');key('2')
    continue
   }
   if(at==='privacy'){key('escape');key('e');check(d.at===at,'Lost speaker')}
   const action=({privacy:channel,question:promise,room:help,
    choose:decision==='relay'&&!d.book?'back':decision})[at]||'next'
   const opts=replies54(d,w)
   key(opts.length===1?'e':String(opts.findIndex(o=>o[0]===action)+1))
  }
  check(!w.talk,'Unfinished '+place)
 }
 function* play(){
  yield 'street'
  yield* visit('g','gate')
  if(early){
   yield* visit('4','lane')
   yield* visit('1','gate')
   yield* visit('3','clock')
  }
  for(let j=0;j<13&&!w.pool54.swim;j++)yield* visit('g',caseContext54(w).goal)
  check(w.pool54.swim&&w.pool54.outcome===decision&&w.pool54.help===help,'Resolution')
  key('h')
  for(let n=0;q.walk&&n<1500;n++){tick();if(n%59===23)yield 'return'}
  check(caseContext54(w).near==='helm','Helm')
  key('e');key('g')
  for(let n=0;!w.b.dock&&n<1900;n++)tick()
  check(w.seated&&w.b.dock==='west'&&validCase54(w),'Home')
  yield 'west'
  return {frames,actions,stops}
 }
 return {w,q,play:play()}
}
