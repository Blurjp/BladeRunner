// Exhaustive orders, light and interview branches, plus valid/invalid saved states.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const src=fs.readFileSync('seam38.js','utf8').replace(/^import .*$/gm,'')
const story=JSON.parse(fs.readFileSync('alterations38.json','utf8'))
const {fresh38,valid38,replies38,advance38,examine38,bridge38}=Function('story38',src+'\nreturn {fresh38,valid38,replies38,advance38,examine38,bridge38}')(story)
const cues=new Set(),files=new Set()
let checks=0,cases=0
const save=b=>({sky28:{seam38:b,post33:{ride:{}},command34:{phase:'ride'}}})
for(const order of ['012','021','102','120','201','210'])for(let kind=0;kind<8;kind++)
for(const prev of [-1,0,1,2])for(const old of [{},{breach:true},{end:2},{end:3}])
for(const privacy of [true,false])for(const result of [0,1,2]){
 const b=fresh38({shift37:{choice:prev,asked:!!(kind&1)}},old)
 const step=dest=>{
  cues.add(b.cue)
  const r=replies38(b),id=typeof dest==='string'?dest:r[dest??0]?.[1]
  if(!advance38(b,id))throw Error(b.cue+' missing '+id)
  valid38(save(b));checks++
 }
 const to=id=>{
  for(let j=0;j<15&&b.cue!==id;j++)step()
  assert.equal(b.cue,id)
 }
 assert.equal(b.cue,['cold','stairs','shoes','rota'][prev+1])
 to('ada');step(kind%2);to('case')
 for(const j of order){
  const z=+j
  b.zone=z
  b.light=[1,0,2][z]
  assert(!examine38(b))
  b.light=[2,1,0][z]
  assert(examine38(b))
  if(['lastkey','keyfirst'].includes(b.cue))step()
  step((kind>>z)&1);step()
  valid38(save(b))
 }
 assert.equal(b.cue,'pair')
 step(3);assert(!examine38(b));step()
 step(0);step();step(1);step();step(2)
 step(kind%2);step();step(+privacy)
 to('eve');step(kind%2);to('pause')
 assert(!advance38(b,'witness'))
 if(result===2&&kind%2===0)step(0)
 else step(1)
 to('decide')
 if(result===2&&!b.pilot){step(2);to('decide')}
 if(b.mark||b.heard===7){step('ruth');to('decide');assert(!advance38(b,'ruth'))}
 step(result);to('file');assert.equal(b.choice,result)
 assert.equal(b.public,privacy)
 step(0);step();step('exit')
 assert(b.returned&&!b.active);files.add(b.choice)
 cases++
}
for(let i=0;i<3;i++)for(const ending of files){
 const key=bridge38(i,ending)
 assert.equal(story.lines[key][0],[17,12,18][i])
 cues.add(key)
}
assert.deepEqual(Object.keys(story.lines).filter(x=>!cues.has(x)),[])
assert.equal(files.size,3)
const first=fresh38({})
for(const bad of [{zone:3},{zone:-8},{light:3},{cue:'prototype'},{active:4},{choice:2},{heard:4},{pilot:true},{cue:'file'},{choice:0,found:1}]){
 assert.throws(()=>valid38(save({...first,...bad})))
}
valid38({sky28:{}})
console.log('Room to Grow PASS',{cases,checks,voices:Object.keys(story.lines).length,filings:files.size})
