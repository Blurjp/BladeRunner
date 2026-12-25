// Check actual intercom handlers, story gates and persisted reports without WebGL.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const read=file=>fs.readFileSync(new URL(file,import.meta.url),'utf8')
const story=JSON.parse(read('rain27.json'))
const dispatch=read('dispatch27.js').replace(/^import .*\n/,'')
const field=read('field27.js')
const ui={querySelector(){return {textContent:''}}}
const w={heard:0,clues:0,settings:Array.from({length:6},()=>[0,0]),decisions:[]}
const r={foot27:{i:0},sfx:{hit(){}}}
const f=new Function('rainStory27','port24','ui','s',dispatch+'\n'+field+
'\nconst bit26=(m,i)=>!!(m&(1<<i)),total24=(a,v)=>a.filter(x=>x===v).length; let heard=false;'+
'\nfunction persist26(){};transcript27=()=>heard=true;'+
'\nreturn {tryCall:()=>{heard=false;check27();return heard},signature27,complete27,end27}')(story,r,ui,{rain27:w})
let attempts=0,passed=0
for(let i=0;i<6;i++){
 r.foot27.i=i
 for(let k=0;k<36;k++){
  const pair=[Math.floor(k/6),k%6]
  w.clues=1<<(2*i);w.heard=3<<(2*i);w.settings[i]=pair
  const match=pair.every((x,j)=>x===f.signature27(i)[j])
  assert.equal(f.tryCall(),match)
  assert.equal(f.complete27(w,i),match)
  attempts++;if(match)passed++
  for(const missing of [0,1]){
   w.heard=1<<(2*i+missing)
   assert.equal(f.complete27(w,i),false)
  }
 }
}
assert.equal(passed,6)
const ends=[0,0,0]
for(let k=0;k<128;k++){
 const bits=Array.from({length:7},(_,j)=>(k>>j)&1)
 w.decisions=bits.slice(1)
 for(const [i,m] of story.stops.entries()){
  assert(m.echo[bits[i]].length>0)
  assert(m.answer[bits[i+1]].length>0)
 }
 ends[f.end27(w)]++
}
assert.deepEqual(ends,[14,100,14])
console.log({attempts,passed,ends})
