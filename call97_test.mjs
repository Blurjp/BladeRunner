import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {outcomes96,promises96} from './answer96.mjs'
import {call97,sites97,outcomes97,promises97,trace97,cue97,visit97,target97,match97,accept97,band97,signal97} from './call97.mjs'

test('The uncut groove requires the moving launch, but the quay copy always works',()=>{
 const before={done:true,decision:'house',promise:'launch',side:2}
 const logs=['silk','dawn','take']
 const p=call97(before,logs)
 assert.equal(p.place,'wax97')
 for(const wet of [false,true])for(const sign of [-1,1]){
  const x=1051+sign*(wet?12:24)
  assert.ok(accept97(p,'wax97','live',x,wet,1))
  assert.ok(!accept97(p,'wax97','live',x+sign*.0001,wet,1))
  assert.ok(accept97(p,'wax97','copy',x+sign*33,wet,1))
  assert.match(signal97(x,wet),/Cut now/)
 }
 assert.ok(!band97(NaN,false)&&!band97(1006,false)&&!band97(1096,true))
 for(const bad of [{side:-1},{side:3},{decision:'broken'},{promise:'unknown'}])assert.equal(call97({...before,...bad}),null)
 for(const bad of [null,['elbow','take'],['dawn'],['silk','noon','take','normal'],[...logs,'copy','fast','ask','splice2']])assert.equal(call97(before,bad),null)
 assert.equal(call97(null,['elbow']),null)
 for(let slot=0;slot<3;slot++)for(let cycle=0;cycle<3;cycle++){
  const q={slot,cycle}
  const i=(slot+cycle)%3
  for(let n=0;n<3;n++){
   assert.equal(match97(q,n),n===i)
   assert.equal(accept97(q,'wire97','splice'+i,1006,true,n),n===i)
   assert.equal(cue97(q,6,n).includes('Both needles'),n===i)
  }
 }
})

test('The missed appointment, prior broadcast and fog bell change the possible filings',()=>{
 function filing(who,source,errand,decision='house',privacy='ask'){
  const before={done:true,decision,promise:'launch',side:1}
  const log=[who,'noon',errand?'take':'leave',source,'fast',privacy,...(errand?[errand]:[]),'splice0']
  return call97(before,log).rows[0].choices.map(([id])=>id)
 }
 assert.deepEqual(filing('silk','copy','mount'),['whisper','cut','duet'])
 assert.deepEqual(filing('silk','live','mount'),outcomes97)
 assert.deepEqual(filing('elbow','copy','mount'),['whisper','cut'])
 assert.deepEqual(filing('silk','copy','send','air'),['release','whisper','cut'])
 assert.deepEqual(filing('silk','copy',null),['whisper','cut'])
 assert.deepEqual(filing('silk','copy',null,'house','witness'),['release','whisper','cut'])
})

test('Every prior decision and promise produces matching full native pages',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Call97.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2][3]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=call97(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,cycle,kept,work,dry,side,live,target,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(p.cycle,cycle)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.west)
  assert.equal(dry,!!p.privateRun)
  assert.equal(side,p.side)
  assert.equal(live,p.live)
  assert.equal(target,target97(p))
  assert.equal(promise,promises97.indexOf(p.promise)+1)
  assert.equal(decision,outcomes97.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites97.map(k=>trace97(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,p.side?11:10)
   assert.equal(call97(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites97[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
   it.choices.forEach(([token,caption],j)=>{
    const [line,next]=options[offset+j]
    assert.equal(words[line],caption)
    if(dial&&site!==6)assert.equal(pages[next][site===2?7:8],j)
    if(site===6)assert.equal(token,'splice'+target)
    check(before,[...log,token],next)
   })
   sum+=n
  })
  assert.equal(sum,count)
 }
 outcomes96.forEach((decision,i)=>promises96.forEach((promise,j)=>{
  for(const side of [0,1,2]){
   check({done:true,decision,promise,side},[],first[i][j][side])
  }
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 // Each ticket/speed pair has 24 appointment, key, groove and privacy
 // combinations. Each allows two filings. An earlier broadcast adds
 // six more eligible disclosures. Two paths allow the paired line.
 assert.equal(paths,6*9*2*(68+68+68+74))
})

test('Return visits at Meridian Court address the person who was kept waiting',()=>{
 const s=readFileSync('Gannet67/Source/Gannet/Call97.inl','utf8').replaceAll('\r\n','\n')
 const rows=s.split('BackAtCourt[4][12][2]={\n')[1].split('\n};')[0].split('\n')
 outcomes97.forEach((decision,i)=>{
  const lines=Array.from(rows[i].matchAll(/TEXT\(("(?:[^"\\]|\\.)*")\)/g),m=>JSON.parse(m[1]))
  assert.equal(lines.length,24)
  for(let k=0;k<12;k++){
   const p={done:true,decision,side:k>>2,west:!!(k&2),kept:!!(k&1)}
   for(const [j,site] of ['june96','omar96'].entries()){
    assert.equal(visit97(p,site),lines[2*k+j])
    assert.equal(visit97(p,site).includes('made me wait'),(p.west!==(j===0))&&!p.kept)
   }
  }
 })
})
