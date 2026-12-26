import assert from 'node:assert/strict'
import {ticket61} from './ticket61.mjs'
import {validCase54,readCase54,actCase54,tickCase54,cue54} from './case54.mjs'
import {deck53} from './pilot53.mjs'
import {status61} from './windows61.mjs'
import {near61} from './cross61.mjs'
import {secured61} from './bridge61.mjs'
import {panel54} from './view54.mjs'
const count={scenes:0,steps:0,frames:0,restores:0,passages:0,misses:0}
const passengers=new Set()
for(let i=0;i<6;i++){
 const old=ticket61(i),save=JSON.stringify(old)
 let w=readCase54({west60:old})
 const q={clock:0,keys:{},muted:true,walk:null}
 const where=()=>JSON.stringify([i,w.p,near61(w),w.link61,q.walk?.id,w.b.x,w.b.auto,w.b.dock,status61(w)?.targets])
 const press=k=>{
  assert.ok(actCase54(w,q,k),'Rejected '+k+' '+where())
  assert.ok(validCase54(w),'Invalid '+k+' '+where())
 }
 function restore(){
  const before=structuredClone(w)
  w=readCase54({west61:JSON.parse(JSON.stringify(w))})
  assert.deepEqual(w,before)
  count.restores++
 }
 function tick(n=1){
  for(let j=0;j<n;j++){
   const before=deck53(w),open=secured61(w),z=w.p.z
   tickCase54(w,q,.08)
   if(count.frames++%12===0)assert.ok(validCase54(w),where())
   if(!open)continue
   const after=deck53(w)
   const d=Math.hypot(after.x-before.x,after.y-before.y,after.z-before.z)
   assert.ok(d<.23,'Step '+d+' '+where())
   if((w.p.z>3.4)!==(z>3.4)){restore();count.passages++}
  }
 }
 function go(key,id,free=false){
  press(key)
  for(let j=0;j<450&&q.walk;j++){
   tick()
   if(free&&w.p.z>2.05){
    restore()
    const z=w.p.z
    q.keys={s:true};tick(3);q.keys={}
    assert.ok(!q.walk&&w.p.z<z-.1,'walking back '+where())
    press(key);free=false
   }
  }
  assert.ok(!q.walk&&near61(w)===id,'stuck '+id+' '+where())
 }
 const state=()=>status61(w)
 const choices=['ask','blank','route',i%2?'worker':'father',i%2?'board':i===2?'call':'land']
 function visit(id){
  assert.ok(state().targets.includes(id),id+' '+where())
  press('e');count.scenes++
  restore()
  for(let j=0;j<132&&w.talk;j++){
   const s=state(),l=cue54(w),ids=l.choices.map(x=>x[0])
   assert.equal(l.place,id)
   const hud=panel54(w,q,(key,title)=>'['+key+']'+title,true)
   assert.ok(!/undefined/.test(hud.actions+hud.line))
   if(j===1){press('escape');restore();press('e');assert.deepEqual(state(),s)}
   const perfect=['yield','pull','yield'][s.catches]
   const k=ids.includes('yield')?(i%3?perfect:ids[0]):choices.find(z=>ids.includes(z))||ids[0]
   press(ids.length===1?'e':String(ids.indexOf(k)+1))
   if(state().slips>s.slips)count.misses++
   count.steps++
   if(l.catch61||j%7===0)restore()
  }
  assert.ok(!w.talk,where());restore()
 }
 assert.equal(near61(w),'iris')
 visit('iris')
 go('g','helm');press('e');assert.ok(w.seated)
 press('g');tick(27);restore()
 if(i===2){
  q.keys={w:true};tick(8);q.keys={}
  assert.ok(!w.link61&&!w.b.auto&&w.seated)
  press('g')
 }
 press('e')
 assert.ok(!w.seated&&w.b.auto)
 go('g','board')
 assert.ok(!readCase54({west61:{...w,p:{...w.p,z:3.43}}}))
 let middle=false
 for(let j=0;j<2400&&!secured61(w);j++){
  tick()
  if(!middle&&w.link61.t>7){restore();middle=true}
 }
 assert.ok(middle&&secured61(w),where())
 restore()
 const first=i%2?'vivian':'graham',second=i%2?'graham':'vivian'
 go(i%2?'j':'g',first,true)
 for(const override of [{link61:undefined},{link61:{t:12,out:false}},{p:{...w.p,z:15}},{link61:{t:14.4,out:true}}]){
  assert.ok(!readCase54({west61:{...w,...override}}))
 }
 visit(first);go('g',second);visit(second)
 go('g','chair');visit('chair')
 const back=state().targets[0]
 go('g',back);visit(back);go('g','gate');visit('gate')
 go('g','iris');visit('back')
 assert.ok(state().done&&w.link61.out)
 passengers.add(state().visitor)
 tick(90);restore();tick(111);assert.equal(w.link61,undefined);restore()
 for(let j=0;j<3000&&!w.b.dock;j++)tick()
 assert.ok(w.b.dock&&validCase54(w),where())
 assert.equal(JSON.stringify(old),save)
 for(const k of ['return60','outside59','delivery58','show57','night56','ride55'])assert.deepEqual(w[k],old[k])
 console.log('Boarding',i,state().visitor,w.windows61.log.length)
}
assert.equal(passengers.size,2)
assert.equal(count.passages,12)
console.log('Transfer complete',count)
