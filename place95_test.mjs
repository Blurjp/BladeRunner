import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {outcomes94,promises94} from './reed94.mjs'
import {place95,sites95,outcomes95,promises95,trace95,cue95,visit95,target95,match95} from './place95.mjs'

test('The courier may be helped without naming a sleeper',()=>{
 const before={done:true,decision:'double',promise:'kitchen'}
 const start=['apron','egg','high']
 const walk=(...args)=>place95(before,[...start,...args])
 const open=walk('carry','wait','wall','trace')
 assert.deepEqual(open.rows[0].choices.map(([id])=>id),outcomes95)
 assert.equal(walk('stay','wall','trace','walk'),null)
 assert.equal(walk('carry','leave','wall','trace','walk'),null)
 assert.equal(walk('carry','wait','witness','trace','watch'),null)
 assert.equal(walk('stay','witness','trace','walk','stairs').decision,'walk')
 assert.equal(walk('carry','leave','wall','trace','watch','parcel').side,1)
 assert.equal(place95({...before,promise:'lesson'},[...start,'carry','wait','wall','trace','watch']),null)
 assert.equal(place95(null,['apron']),null)
 assert.equal(place95({...before,decision:'missing'}),null)
 assert.equal(place95(before,null),null)
 assert.equal(place95(before,['apron','mid']),null)
 assert.equal(place95(before,['towel','egg']),null)
 for(let slot=0;slot<3;slot++)for(let cycle=0;cycle<3;cycle++){
  const p={slot,cycle}
  assert.equal(target95(p),cycle===slot?1:cycle>slot?2:0)
  for(let i=0;i<3;i++){
   assert.equal(match95(p,i),target95(p)===i)
   assert.equal(cue95(p,5,i).includes('continuous'),target95(p)===i)
   assert.ok(cue95(p,1,i)&&cue95(p,3,i))
  }
 }
 assert.ok(!match95({slot:-1,cycle:1},-1))
})

test('Every prior decision and promise produces matching full native pages',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Place95.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=place95(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,cycle,kept,work,dry,side,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(p.cycle,cycle)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.west)
  assert.equal(dry,!!p.privateRun)
  assert.equal(side,p.side)
  assert.equal(promise,promises95.indexOf(p.promise)+1)
  assert.equal(decision,outcomes95.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites95.map(k=>trace95(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,p.side?9:8)
   assert.equal(place95(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites95[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
   it.choices.forEach(([token,caption],j)=>{
    const [line,next]=options[offset+j]
    assert.equal(words[line],caption)
    if(dial&&site!==5)assert.equal(pages[next][site===1?7:8],j)
    check(before,[...log,token],next)
   })
   sum+=n
  })
  assert.equal(sum,count)
 }
 outcomes94.forEach((decision,i)=>promises94.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 // Eight service and appointment pairs, nine physical setups, two promises.
 // Each pair of appointment orders gives 16 + 18 admissible filings.
 assert.equal(paths,8*9*2*(16+18))
})

test('Both shifts remember whether Eli arrived as promised',()=>{
 const f=readFileSync('Gannet67/Source/Gannet/Place95.inl','utf8')
 for(const decision of outcomes95)for(const west of [true,false])for(const kept of [true,false]){
  for(const site of ['ford94','leon94']){
   const line=visit95({done:true,decision,west,kept},site)
   assert.ok(line&&f.includes('TEXT('+JSON.stringify(line)+')'))
   assert.equal(visit95({done:false,decision,west,kept},site),'')
  }
 }
})
