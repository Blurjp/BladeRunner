// Cross West Pier using the shipped input controller. Start from the six
// completed V59 histories, never by editing the deck, dock or log.
import assert from 'node:assert/strict'
import {ticket60} from './ticket60.mjs'
import {actCase54,validCase54,tickCase54,readCase54,cue54} from './case54.mjs'
import {near60} from './manifest60.mjs'
import {status60,panes60,docks60} from './return60.mjs'
import {panel54} from './view54.mjs'
import {deck53} from './pilot53.mjs'

const clone=w=>JSON.parse(JSON.stringify(w))
const prev=['outside59','delivery58','show57','night56','ride55']
const count={sail:0,free:0,walk:0,lines:0,steps:0,imports:0,restore:0,lift:0,boards:0}
const terms=new Set(),proof=new Set(),sky=new Set(),routes=new Set()
const histories=['hold','own','cost','clerk','own','hold']
for(let i=0;i<6;i++){
 const start=ticket60(i),backup=clone(start),old={west59:start}
 let w=readCase54(old)
 const q={pulse:0,walk:null,clock:0,keys:{},mute:true},tag='history '+i+' '
 const hud=()=>panel54(w,q,(k,l)=>'['+k+'] '+l,true)
 const state=()=>status60(w)
 assert.ok(w&&validCase54(w),tag+'load')
 assert.equal(state().previous.result.version,histories[i])
 assert.deepEqual(state().targets,['iris'])
 count.imports++
 function restore(){
  const before=state(),next=readCase54({west60:clone(w)})
  assert.ok(next&&validCase54(next),tag+'restore '+JSON.stringify(w.p))
  for(const k of ['p','talk','inReturn60','seated','weather','b','lift52','return60',...prev])
   assert.deepEqual(clone({v:next[k]}),clone({v:w[k]}),tag+k)
  assert.deepEqual(status60(next),before)
  w=next;count.restore++
 }
 function press(k){
  assert.ok(actCase54(w,q,k),tag+'key '+k+' '+JSON.stringify([w.p,w.b.dock,w.b.auto,near60(w),state().targets]))
  assert.ok(validCase54(w),tag+'invalid after '+k+' '+JSON.stringify([w.p,w.b,w.talk]))
  q.clock=0
 }
 function tick(){
  const prev=deck53(w),area=w.p.area
  tickCase54(w,q,.08);q.clock+=.08
  const p=deck53(w)
  if(area!==w.p.area)count.boards++
  if(w.b.dock&&area==='west'&&w.p.area==='west')assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.28,'discontinuous walk')
  if(count.steps++%37===0)assert.ok(validCase54(w),tag+'invalid frame '+JSON.stringify(w.p))
 }
 function walk(k,target){
  press(k)
  assert.ok(q.walk,tag+'no route to '+target)
  let riding=false
  for(let j=0;j<2400&&q.walk;j++){
   tick()
   if(w.lift52?.ride&&!riding){
    riding=true;restore();count.lift++
   }
  }
  assert.ok(!q.walk,tag+'stalled '+target+' '+JSON.stringify(w.p))
  assert.equal(near60(w),target,tag+'walk '+JSON.stringify(w.p))
  restore();count.walk++
 }
 function sail(to){
  walk('g','helm')
  press('e');assert.ok(w.seated)
  press('g');assert.equal(w.b.auto,to);assert.equal(w.b.dock,null)
  for(let j=0;j<12;j++)tick()
  assert.equal(w.b.auto,to);restore()
  press('e')
  assert.ok(!w.seated&&w.p.area==='boat')
  const p={...w.p}
  q.keys={s:true}
  for(let j=0;j<5;j++)tick()
  q.keys={}
  assert.ok(Math.hypot(p.x-w.p.x,p.z-w.p.z)>.03,tag+'blocked on deck')
  assert.equal(w.b.auto,to);count.free++
  restore()
  for(let j=0;j<3400&&!w.b.dock;j++)tick()
  assert.equal(w.b.dock,to,tag+'pilot '+JSON.stringify(w.b))
  assert.ok(!w.b.auto&&!w.seated)
  restore();count.sail++
 }
 function scope(){
  const s=state()
  assert.ok(s.row.dial&&s.offset!==0)
  const n=w.return60.log.length
  sky.add(s.sky)
  press('e');assert.equal(state().miss,1)
  press('z');assert.equal(state().sky,s.sky)
  restore()
  assert.ok(!readCase54({west60:{...w,return60:{...w.return60,dial:5}}}))
  if(i===5){
   press('e');assert.equal(state().miss,2)
   press('a')
  }else{
   for(let k=0;k<5&&state().offset;k++)press(state().offset>0?'1':'2')
  }
  assert.equal(state().offset,0);assert.equal(w.return60.log.length,n)
  restore()
  press('e')
  assert.ok(state().aligned&&w.return60.dial===undefined&&w.return60.miss===undefined)
 }
 const second=i%2===1
 const plan=[
  ['small','keep','trade','small','trade','keep'][i],['name','key','space'][i%3],
  second?'official':'visitor',second?'horn':'loop',['blue','white','wind'][i%3],
  i%3===0?'pass':'desk',i%3===1?'ward':'boat',
  ['crew','pay','crew','hearing','crew','hearing'][i],
  second?'beth':'leave',second?'wait':'tell'
 ]
 for(let j=0;j<14&&!state().done;j++){
  const s=state()
  assert.ok(s.row.walk&&!w.talk)
  const alt=s.targets.length>1&&second
  const place=s.targets[alt?1:0],dest=docks60[place]
  if(w.b.dock!==dest)sail(dest)
  walk(alt?'j':'g',place==='back'?'iris':place)
  press('e')
  assert.ok(w.talk&&w.inReturn60)
  for(let line=0;w.talk&&line<60;line++){
   const at=state(),row=cue54(w)
   assert.equal(row.at,at.row.at)
   assert.equal(row.place,place)
   if(!line){
    restore()
    const log=clone(w.return60)
    press('escape');assert.ok(!w.talk&&!w.inReturn60)
    restore();press('e');assert.deepEqual(w.return60,log)
    assert.equal(cue54(w).at,row.at)
   }
   if(row.dial){scope();continue}
   assert.ok(hud().line.includes(row.text),tag+'missing caption '+row.at)
   const options=row.choices.map(([id])=>id)
   const selected=options.includes('left')?panes60[(at.index+(i===4?1:0))%3]:plan.find(k=>options.includes(k))||options[0]
   const n=w.return60.log.length
   press(options.length===1?'e':String(1+options.indexOf(selected)))
   assert.equal(w.return60.log.length,n+1)
   assert.equal(w.return60.log.at(-1),selected)
   count.lines++
  }
  assert.ok(!w.talk&&!w.inReturn60)
  restore()
 }
 const end=state()
 assert.ok(end.done&&end.settled)
 assert.equal(end.result.first,second?'press60':'slip')
 assert.equal(end.result.sharp,i!==4)
 assert.equal(end.result.call,second?'horn':'loop')
 assert.equal(end.result.ink,['blue','white','wind'][i%3])
 assert.equal(end.result.version,histories[i])
 assert.equal(w.b.dock,'orchard')
 for(const k of prev)assert.deepEqual(w[k],backup[k])
 assert.deepEqual(clone(start),backup)
 terms.add(end.result.terms);proof.add(end.result.proof);routes.add(end.result.first)
 assert.ok(!readCase54({west60:{...w,return60:{v:60,log:[...w.return60.log,'go']}}}))
 assert.ok(!readCase54({west60:{...w,return60:{...w.return60,dial:0}}}))
 console.log('V60',i,end.result.proof,end.result.terms,w.return60.log.length)
}
assert.deepEqual(terms,new Set(['pay','hearing','split','refused']))
assert.deepEqual(proof,new Set(['ward','boat','pass']))
assert.equal(sky.size,5);assert.equal(routes.size,2)
assert.equal(count.free,12);assert.equal(count.sail,12);assert.equal(count.lift,8)
console.log('The Return Fare campaign voyages passed',count)
