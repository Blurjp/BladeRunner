import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {outcomes91,promises91} from './sole91.mjs'
import {key92,sites92,outcomes92,promises92,trace92,cue92,visit92,tune92,relay92} from './key92.mjs'

test('The launch can lose the loop without losing its recording',()=>{
 const before={done:true,decision:'pair',promise:'studio'}
 const run=(log,p)=>key92({...before,...p},log)
 const first=['door','home','mute','off','kitchen','tap','sit']
 const joint=[...first,'joint','glass']
 assert.equal(run(joint).promise,'glass')
 assert.equal(run([...first,'sealed','beds']).decision,'sealed')
 assert.equal(run([...first.slice(0,5),'card','sit','sealed']),null)
 assert.equal(run(['door','home','mute','list',...joint.slice(4)]),null)
 assert.equal(run(['hand','off','pilot','copy','read','tap','sit','joint']),null)
 assert.equal(run(['hand','off','pilot','copy','read','tap','sit','watch','glass']).kept,false)
 assert.equal(run(joint,{decision:'none'}),null)
 assert.equal(run(['door'],{done:false}),null)
 assert.equal(run([...joint,'end']),null)
 assert.equal(run(['door','off']),null)
 for(const x of [449,461.99,500.01,513,NaN,Infinity]){
  assert.equal(tune92('kitchen',x),false)
  assert.equal(tune92('pilot',x),true)
  assert.equal(tune92('public',x),true)
 }
 for(const x of [462,481,500])assert.ok(relay92(x))
 const h=readFileSync('Gannet67/Source/Gannet/Key92.h','utf8')
 for(let i=0;i<3;i++)assert.ok(h.includes(cue92(i)))
})
test('Every prior decision and promise produces matching full native pages',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Key92.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=key92(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,kept,work,dry,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.studio)
  assert.equal(dry,!!p.muted)
  assert.equal(promise,promises92.indexOf(p.promise)+1)
  assert.equal(decision,outcomes92.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites92.map(k=>trace92(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,9)
   assert.equal(key92(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites92[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes91.forEach((decision,i)=>promises91.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,7096)
})

test('Ruth and Jonah remember the key board',()=>{
 const file=readFileSync('Gannet67/Source/Gannet/Key92.inl','utf8')
 const seen=new Set()
 for(const decision of outcomes92)for(const site of ['ruth91','last91']){
  const words=visit92({done:true,decision},site)
  assert.ok(words&&file.includes('TEXT('+JSON.stringify(words)+')'))
  assert.equal(visit92({done:false,decision},site),'')
  seen.add(words)
 }
 assert.equal(seen.size,8)
})
