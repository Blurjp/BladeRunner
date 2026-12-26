import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=s=>readFileSync(new URL(s,import.meta.url),'utf8')
const regular=read('register44.js').replace(/^import .*$/gm,'')
const intercom=read('intercom44.js').replace(/^import .*$/gm,'')
const lines=JSON.parse(read('intercom44.json'))
const m=Function('register44','z41','stops41','number41',regular+'\n'+intercom+
 '\nreturn {fresh44,phoneOptions44,phoneStep44,pickUp44,validState44,ready44,nearCall44}')(
 JSON.parse(read('crossing44.json')),[],[],(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b)
const p={x:0,z:595},seen=new Set(),histories=new Set()
let saves=0,calls=0
for(let i=0;i<81;i++)for(let j=0;j<3;j++){
 let d={...m.fresh44(),site:-1,level:-1,board:{phase:'foot'},ship:{pilot:false}}
 const [a,b,c,e]=[1,3,9,27].map(x=>Math.floor(i/x)%3)
 const path=['ring','home'+e,'plate'+a,'soup'+b,'light'+c,'offer',...[
  ['mother','quiet','private'],['mother','second','join'],['knock','walk']][j]]
 const round=()=>{
  d=JSON.parse(JSON.stringify(d));assert(m.validState44(d,p));saves++
  if(d.phone44)assert(!m.validState44(d,{x:17,z:417}))
 }
 const press=k=>{assert(m.phoneStep44(d,k));round()}
 assert(!m.ready44(d));assert(!m.validState44({...d,phone44:'ring'},p))
 for(const [n,ending] of [a,b,c,e].entries())Object.assign(d.ledgers44[n],{bits:15,ending,trust:3,first:0})
 assert(m.ready44(d))
 assert(!m.validState44({...d,phone44:'offer',paused44:'offer'},p))
 assert(!m.validState44({...d,phone44:'home'+(e+1)%3},p))
 assert(!m.validState44({...d,reply44:1,phone44:'knock'},p))
 m.pickUp44(d)
 const playback=[]
 for(const cue of path){
  assert.equal(d.phone44,cue)
  assert(lines[cue]);seen.add(cue);playback.push(lines[cue][1])
  press('r');assert.equal(d.phone44,cue)
  press('escape');assert.equal(d.phone44,null);assert.equal(d.paused44,cue)
  m.pickUp44(d);round();assert.equal(d.phone44,cue)
  if(cue==='offer'){
   assert.equal(m.phoneOptions44(d).length,3)
   assert(!m.phoneStep44(d,'e'));assert(!m.phoneStep44(d,'4'))
   if(i===0){
    const weak=structuredClone(d);weak.ledgers44[2].trust=1
    assert.equal(m.phoneOptions44(weak).length,2)
    assert(!m.phoneStep44(weak,'3'))
    assert(!m.validState44({...weak,phone44:'knock',reply44:2},p))
   }
   press(String(j+1))
  }else press('e')
 }
 assert.equal(d.phone44,null);assert.equal(d.reply44,j)
 m.pickUp44(d);assert.equal(d.phone44,'later'+j);seen.add(d.phone44);round()
 press('enter');assert.equal(d.phone44,null)
 histories.add(playback.join('|'));calls++
}
assert.deepEqual(seen,new Set(Object.keys(lines)))
assert.equal(histories.size,243)
console.log('North Span', {saves,calls,cues:seen.size,histories:histories.size})
