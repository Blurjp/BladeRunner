import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {towel89,outcomes89,promises89} from './towel89.mjs'
import {reel90,visit90,sites90,trace90,cue90,promises90,outcomes90} from './reel90.mjs'

test('The seat, mirror, stall lights and audience each matter',()=>{
 const last=towel89({done:true,decision:'relay',tag:true,promise:'stairs'},['wait','hold','hem','feed','warm','quiet','share','ride'])
 const cut=(log,shift)=>reel90({...last,...shift},log)
 const through=['board','ask','measure','light','palms','name','live','collect']
 assert.equal(cut(through).promise,'collect')
 assert.equal(cut(through,{promise:'walk'}),null)
 assert.equal(cut(through,{decision:'count'}),null)
 assert.equal(cut(through.slice(0,1)).place,'punch90')
 assert.equal(cut(['promenade']).place,'vane90')
 assert.equal(cut(['board','receipt']).place,'seat90')
 assert.equal(cut(['board','ask','measure','crank','glass','pause','show']),null)
 assert.equal(cut(['board','ask','measure','crank','glass','pause','still','deliver']).lit,false)
 assert.equal(cut(['board','ask','ask']),null)
 assert.equal(cut([],{done:true,promise:'bad'}),null)
 assert.equal(reel90({done:false},['promenade']),null)
 assert.equal(cue90(-1),'')
 const header=readFileSync('Gannet67/Source/Gannet/Reel90.h','utf8')
 for(let i=0;i<3;i++)assert.ok(header.includes(cue90(i)))
})
test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Reel90.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=reel90(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,kept,boarded,lit,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(kept,!!p.kept)
  assert.equal(boarded,!!p.boarded)
  assert.equal(lit,!!p.lit)
  assert.equal(promise,promises90.indexOf(p.promise)+1)
  assert.equal(decision,outcomes90.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites90.map(k=>trace90(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,8)
   assert.equal(reel90(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites90[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
   it.choices.forEach(([token,caption],j)=>{
    const [line,next]=options[offset+j]
    assert.equal(words[line],caption)
    if(dial)assert.equal(pages[next][7],j)
    check(before,[...log,token],next)
   })
   sum+=n
  })
  assert.equal(sum,count)
 }
 outcomes89.forEach((decision,i)=>promises89.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,3852)
})

test('Every return to Argent Baths has a matching native line',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Reel90.inl','utf8')
 const unique=new Set()
 for(const decision of outcomes90)for(const boarded of [false,true])for(const kept of [false,true]){
  const p={decision,boarded,kept,done:true}
  for(const site of ['steps89','comb89','pump89']){
   const text=visit90(p,site)
   assert.ok(text&&raw.includes('TEXT('+JSON.stringify(text)+')'))
   assert.equal(visit90({...p,done:false},site),'')
   unique.add(text)
  }
 }
 assert.equal(unique.size,12)
})
