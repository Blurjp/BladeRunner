// Run the shipped choice and door functions without a renderer or visual assets.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import * as T from 'three'
const src=n=>readFileSync(n,'utf8')
const audio=new Set()
const scope=vm.createContext({T,clamp:T.MathUtils.clamp,radio30:JSON.parse(src('radio30.json')),paScript30:JSON.parse(src('pa30.json')),
 voice30:{},s:{mute15:true},Audio:class {pause(){}},save(){},hud28(){},keys:{}})
const js=['case30.js','rail30.js'].map(n=>src(n).replace(/^import .+$/gm,'')).join('\n')
const {fresh,talk,answer,leads,validate,feed,safe,profile}=vm.runInContext(js+'\n;({fresh:blank30,talk:talk30,answer:answerKey30,leads:leads30,validate:normalize30,feed:feed30,safe:safe30,profile:profile30})',scope)
let count=0
for(const order of [[1,0,2,3],[1,2,0,3]])for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)for(let d=0;d<(b&&c?3:2);d++){
 let book=fresh(),rail={book},r={rail}
 const data={sky28:{log30:book}}
 assert.equal(feed(book),'commercial')
 for(let i=0;i<4;i++){
  talk(r,i);assert.equal(rail.dialog.choices.length,0)
  audio.add(rail.dialog.text);answer(r,'e')
 }
 for(const i of order){
  assert.ok(leads(book).includes(i))
  book.found|=1<<i
  talk(r,i);audio.add(rail.dialog.text)
  assert.equal(rail.dialog.choices.length,i===3&&b&&c?3:2)
  const pick=[a,b,c,d][i]
  answer(r,String(pick+1));audio.add(rail.dialog.text);answer(r,'e')
  assert.equal(book.answers[i],pick);validate(data)
 }
 talk(r,0);audio.add(rail.dialog.text)
 assert.ok(book.returned);assert.equal(leads(book).length,0)
 assert.equal(feed(book),d===2?'heritage':'local')
 validate(data);count++
}
assert.equal(count,36);assert.equal(audio.size,20)
for(let i=0;i<4;i++){
 for(let j=0;j<=40;j++)assert.ok(safe(j*.1,i*14,1))
 assert.ok(!safe(1.8,i*14,.5)&&!safe(1.8,i*14,0))
 assert.ok(!safe(1.8,i*14+1,1))
}
for(let i=-60;i<480;i++)assert.ok(safe(0,i/10,0))
for(let i=0;i<6400;i++){
 let t=i/100,v=profile(t)
 assert.ok(v.distance>=0&&v.distance<=720)
 assert.ok(v.speed===0||v.open===0)
 assert.ok(profile(t+.01).distance>=v.distance-1e-6)
}
assert.equal(profile(64).distance,720)
console.log('PASS · 36 interview paths, 20 lines, 4 thresholds and 6400 motion samples')
