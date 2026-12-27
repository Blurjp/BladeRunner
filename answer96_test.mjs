import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {outcomes95,promises95} from './place95.mjs'
import {answer96,sites96,outcomes96,promises96,trace96,cue96,visit96,target96,match96,order96,closed96} from './answer96.mjs'

test('Keeping the appointment and finding relief unlocks an independent reply',()=>{
 const before={done:true,decision:'night',promise:'stairs',side:0,privateRun:true}
 const exercise=(who,method,errand,changes={})=>{
  const prior={...before,...changes}
  const log=[who,'meal',method,'even',...errand]
  const run=()=>answer96(prior,log)
  assert.equal(run().place,'cloth96')
  assert.equal(answer96(prior,[...log,'lift0']),null)
  for(const k of [1,0,2]){
   assert.equal(target96(run()),k)
   log.push('lift'+k)
  }
  return run().rows[0].choices.map(([k])=>k)
 }
 const returned=['take','fit','return']
 assert.deepEqual(exercise('bare','thread',returned),['house','down','second'])
 assert.deepEqual(exercise('seal','thread',returned),['house','down'])
 assert.deepEqual(exercise('seal','thread',returned,{promise:'parcel',side:2}),outcomes96)
 assert.deepEqual(exercise('bare','thread',['rush','listen']),['house','down'])
 assert.deepEqual(exercise('bare','list',returned),['air','house','down'])
 assert.deepEqual(exercise('bare','thread',['take','lend']),['air','house','down'])
 assert.equal(closed96(answer96(before)),true)
 assert.equal(closed96(answer96(before,['bare'])),false)
 assert.equal(closed96(answer96({...before,decision:'seal'},['bare'])),true)
 assert.equal(closed96(answer96({...before,decision:'watch'},['seal'])),true)
 for(const bad of [{decision:'wrong'},{promise:null},{side:-1},{side:3}])assert.equal(answer96({...before,...bad}),null)
 for(const bad of [null,['bare','list'],['meal'],['launch'],['seal','meal','thread','even','rush','return']])assert.equal(answer96(before,bad),null)
 assert.equal(answer96(null,['bare']),null)
 for(let slot=0;slot<3;slot++)for(let cycle=0;cycle<3;cycle++){
  const p={slot,cycle}
  assert.equal(new Set(order96(p)).size,3)
  for(let k=0;k<3;k++)for(let i=0;i<3;i++){
   p.unpicked=k
   assert.equal(match96(p,i),target96(p)===i)
   assert.equal(cue96(p,6,i).includes('Loose end.'),target96(p)===i)
   assert.ok(cue96(p,2,i)&&cue96(p,4,i))
  }
  assert.equal(target96({...p,unpicked:3}),-1)
 }
})

test('Every prior decision and promise produces matching full native pages',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Answer96.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2][3][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=answer96(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,cycle,kept,work,dry,side,unpicked,target,locked,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(p.cycle,cycle)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.west)
  assert.equal(dry,!!p.privateRun)
  assert.equal(side,p.side)
  assert.equal(unpicked,p.unpicked)
  assert.equal(target,target96(p))
  assert.equal(locked,+closed96(p))
  assert.equal(promise,promises96.indexOf(p.promise)+1)
  assert.equal(decision,outcomes96.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites96.map(k=>trace96(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,p.side===2?12:11)
   assert.equal(answer96(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites96[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
   it.choices.forEach(([token,caption],j)=>{
    const [line,next]=options[offset+j]
    assert.equal(words[line],caption)
    if(dial&&site!==6)assert.equal(pages[next][site===2?7:8],j)
    if(site===6)assert.equal(token,'lift'+target)
    check(before,[...log,token],next)
   })
   sum+=n
  })
  assert.equal(sum,count)
 }
 outcomes95.forEach((decision,i)=>promises95.forEach((promise,j)=>{
  for(const side of [0,1,2])for(const privateRun of [false,true]){
   check({done:true,decision,promise,side,privateRun},[],first[i][j][side][+privateRun])
  }
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 // Include synthetic predecessor combinations. For each evidence setup,
 // 33 decisions are available across the two orders, 37 with the receipt.
 assert.equal(paths,16*9*2*(33+33+37))
})

test('The two diner visits address the person who was kept waiting',()=>{
 const s=readFileSync('Gannet67/Source/Gannet/Answer96.inl','utf8').replaceAll('\r\n','\n')
 const rows=s.split('BackAtDiner[4][12][2]={\n')[1].split('\n};')[0].split('\n')
 outcomes96.forEach((decision,i)=>{
  const lines=Array.from(rows[i].matchAll(/TEXT\(("(?:[^"\\]|\\.)*")\)/g),m=>JSON.parse(m[1]))
  assert.equal(lines.length,24)
  for(let k=0;k<12;k++){
   const p={done:true,decision,side:k>>2,west:!!(k&2),kept:!!(k&1)}
   for(const [j,site] of ['grace95','ruth95'].entries()){
    assert.equal(visit96(p,site),lines[2*k+j])
    assert.equal(visit96(p,site).includes('without you'),(p.west!==(j===0))&&!p.kept)
   }
  }
 })
})
