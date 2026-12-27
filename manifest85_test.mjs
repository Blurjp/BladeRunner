import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {passenger84,outcomes84,watches84} from './passenger84.mjs'
import {manifest85,trace85,sites85,outcomes85,promises85,cue85} from './manifest85.mjs'

test('The passenger ledger covers all opening combinations and the school responds to their actual history',()=>{
 const arrivals=new Set()
 function walk(prior,log=[]){
  const p=passenger84(prior,log)
  if(!p.done){
   for(const row of p.rows)for(const [id] of row.choices)walk(prior,[...log,id])
   return
  }
  const opening=manifest85(p)
  assert.ok(opening.open&&!opening.done)
  assert.equal(opening.watch,p.watch)
  assert.equal(opening.prior,p.decision)
  assert.equal(opening.carbon,p.slot)
  arrivals.add([opening.watch,opening.prior,opening.carbon].join())
 }
 walk({done:true,decision:'pair',inside:true,slot:1,clockFirst:true})
 assert.equal(arrivals.size,36)
 assert.equal(manifest85(null).open,false)
 assert.equal(manifest85({done:false},['live']),null)
 assert.equal(manifest85({done:true,decision:'pair',slot:0,watch:'both'}),null)
 assert.equal(cue85(-1),'')
})

test('A voice can be held once and a second witness can protect the class',()=>{
 const before={done:true,decision:'ride',slot:2,watch:'both'}
 const route=['live','answer','before','warm','ask','name','swap']
 const record=(log,patch)=>manifest85({...before,...patch},log)
 assert.equal(record(route).place,'shore85')
 assert.equal(record(route,{watch:'six'}),null)
 assert.equal(record(['quiet',...route.slice(1)],{watch:'own'}).place,'shore85')
 assert.equal(record(['live','answer','warm','before',...route.slice(4)]),null)
 assert.equal(record(['live','answer','warm','after',...route.slice(4)]).place,'shore85')
 assert.equal(record(['live','answer','now','after']),null)
 assert.equal(record(['quiet','click']).rows.length,2)
 assert.equal(record(route).done,false)
 assert.equal(record([...route,'keep']).promise,'keep')
 assert.ok(trace85(record([...route,'give']),'shore85').includes('Irene'))
})

test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Manifest85.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][3][3]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=manifest85(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,gloves,live,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(gloves,!!p.gloves)
  assert.equal(live,!!p.live)
  assert.equal(promise,promises85.indexOf(p.promise)+1)
  assert.equal(decision,outcomes85.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites85.map(k=>trace85(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,8)
   assert.equal(manifest85(before,[...log,'give']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites85[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes84.forEach((decision,i)=>watches84.forEach((watch,j)=>[0,1,2].forEach((slot,k)=>{
  check({done:true,decision,slot,watch},[],first[i][j][k])
 })))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,42912)
})
