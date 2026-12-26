import assert from 'node:assert/strict'
import {act50,first50,valid50,start50,line50,script50,actions50,leads50,tune50,outcome50} from './room50.mjs'
const copy=a=>JSON.parse(JSON.stringify(a))
const seen=new Set(),outcomes=new Set()
let paths=0,saves=0
function check(b,fast=false){
 if(b.at!=='hunt'&&b.at!=='tune'){
  const line=line50(b)
  assert.ok(line?.speaker&&line?.text,b.at);seen.add(line.at)
 }
 if(fast)return
 assert.ok(valid50(copy(b)),JSON.stringify(b));saves++
 const old=JSON.stringify(b)
 assert.equal(act50(b,-1),false)
 assert.equal(act50(b,16),false)
 assert.equal(JSON.stringify(b),old)
}
function run(guide,choice,plan,order,verdict,fast=false){
 const a=first50({done:true,guide,choice})
 const advance=i=>{check(a,fast);assert.ok(act50(a,i),a.at)}
 const speak=id=>{
  assert.ok(leads50(a).includes(id));assert.ok(start50(a,id))
  while(a.place!=='hunt'&&a.place!=='ellis')advance(0)
 }
 while(a.at!=='hunt')advance(a.at==='book'?plan:0)
 assert.ok(!start50(a,'ellis'))
 for(const id of order){
  speak('flat'+id)
  assert.ok(!start50(a,'flat'+id))
  if(!fast)check(a)
 }
 assert.ok(start50(a,'ellis'))
 advance(1)
 assert.ok(start50(a,'ellis'))
 advance(0)
 assert.equal(a.at,'tune')
 assert.equal(act50(a,0),false)
 if(!fast)for(const op of ['left',-1,'right',1,1,1,'both',1,1,1,1,1,1,1]){
  assert.ok(tune50(a,op));check(a)
  assert.equal(actions50(a).length,a.offset===5?1:0)
 }
 assert.ok(tune50(a,'align'));advance(0)
 while(a.at!=='stay')advance(a.at==='click'?plan:0)
 assert.equal(actions50(a).length,order.includes('5')?3:2)
 if(!order.includes('5'))assert.ok(!act50(a,2))
 advance(verdict)
 while(!a.done)advance(0)
 assert.ok(valid50(a));outcomes.add(outcome50(a))
 if(!fast){
  const locked=a.verdict
  while(leads50(a).length)speak(leads50(a)[0])
  assert.equal(a.verdict,locked)
  for(const diff of [{offset:0},{visited:'123451'},{visited:''},{done:false},{fixed:0},{mix:'all'},{at:'bridgeBell'},{place:'flat3'}])
   assert.ok(!valid50({...a,...diff}),JSON.stringify(diff))
 }
 paths++
}
assert.ok(!first50({done:false,guide:'tomas',choice:'bell'}))
for(const g of ['mika','tomas'])for(const c of ['bell','drain'])for(const p of [0,1]){
 for(const seq of ['36','63','1653','2346','654321','123456'])
  for(let j=0;j<(seq.includes('5')?3:2);j++)run(g,c,p,seq,j)
}
function all(prefix,rest){
 if(!rest.length)run('mika','bell',0,prefix,paths%3,true)
 else for(const n of rest)all(prefix+n,rest.replace(n,''))
}
all('','123456')
assert.equal(seen.size,script50().length,script50().filter(s=>!seen.has(s.at)).map(s=>s.at).join(' '))
assert.equal(outcomes.size,3)
console.log('Room Tone PASS',{paths,saves,lines:seen.size,outcomes:outcomes.size})
