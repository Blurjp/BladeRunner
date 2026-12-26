// Exercise all authored beats and all interview orders independent of rendering.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=f=>fs.readFileSync(f,'utf8')
const story=JSON.parse(read('shift37.json'))
const route=read('relief37.js').split('function launch37')[0].replace(/^import .*$/gm,'')
const {fresh37,options37,change37,valid37,mix37}=Function('story37',route+'\n'+read('tape37.js')+
 '\nreturn {fresh37,options37,change37,valid37,mix37}')(story)
const touched=new Set(),ends=new Set()
let checks=0,stories=0
for(const order of ['012','021','102','120','201','210']){
 for(let bits=0;bits<8;bits++)for(let q=0;q<8;q++)for(const history of [-1,0,1,2]){
  const b=fresh37({bell36:{stage:history===-1?0:3,choice:history}})
  touched.add(b.cue)
  const opts=()=>options37(b)
  function go(i=0){
   const id=typeof i==='string'?i:opts()[i][1]
   assert(change37(b,id),[b.cue,id])
   if(id==='exit')return
   touched.add(id);checks++
   valid37({sky28:{shift37:structuredClone(b)}})
  }
  go();go(q%2)
  if(history===-1)go('visit')
  go('hub')
  const interview=(i,ok)=>{
   go(i);go((q>>i)&1);go(+!ok);go();go('hub')
  }
  for(const digit of order)interview(+digit,bits&1<<digit)
  assert.equal(b.kind,bits);assert.equal(b.seen,7)
  go('cross');go('wrong');go('cross')
  if(!(b.kind&2)){
   assert(!change37(b,'proof'));go('hub');interview(1,true);go('cross')
  }
  go('proof');go('mother');go();go();go();go();go();go(history===-1?'decline':'ask');go('last')
  if(b.kind!==7){
   assert(!change37(b,'pool'))
   if(q%3===2){
    go('hub')
    for(let j=0;j<3;j++)if(!(b.kind&(1<<j)))interview(j,true)
    go('last')
   }
  }
  go(q%3)
  for(let n=0;b.cue!=='ledger';n++){assert(n<6,b.cue);go()}
  ends.add(b.choice)
  go()
  for(let n=0;b.cue!=='ledger';n++){assert(n<6,b.cue);go()}
  assert.equal(b.heard,true);go('exit');stories++
 }
}
for(const id of Object.keys(story.lines))assert(touched.has(id),id)
assert.equal(ends.size,3)
for(const invalid of [{cue:'bad'},{active:true},{kind:4},{seen:9},{choice:0}])
 assert.throws(()=>valid37({sky28:{shift37:{...fresh37({}),...invalid}}}))
const a=mix37(false),b=mix37(true)
assert.equal(a.a.length,b.a.length)
const rms=(arr,from,to)=>{
 const s=arr.slice(Math.round(from*a.rate),Math.round(to*a.rate))
 return Math.sqrt(s.reduce((sum,x)=>sum+x*x,0)/s.length)
}
assert(a.a.slice(0,a.rate*3.8).every((x,i)=>x===b.a[i]))
assert(a.a.every((x,i)=>i<6.4*a.rate||x===b.a[i]))
assert(rms(b.a,3.86,4.6)>rms(a.a,3.86,4.6)*4)
assert(b.a.every(v=>Number.isFinite(v)&&Math.abs(v)<1))
console.log('The Relief PASS',{stories,checks,clips:Object.keys(story.lines).length,choices:ends.size})
