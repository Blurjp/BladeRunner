import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {visitor83,glint83,trace83,visits83,sites83} from './visitor83.mjs'
import {forward82,ends82} from './forward82.mjs'

test('Visiting either room first changes the evidence, and a preview is never a record',()=>{
 const visits=new Set(),keys=new Set()
 for(const decision of ends82)for(const privacy of [false,true])for(const punch of ['home','work','care']){
  const previous=forward82({done:true,decision:'along',private:privacy},['listen',punch,'mark','ask','show','door',decision])
  assert.ok(previous.done)
  const p=visitor83(previous)
  visits.add(p.rows[0].text+' '+p.private)
  for(const first of ['name','wait']){
   const fork=visitor83(previous,[first])
   assert.deepEqual(fork.rows.map(r=>r.place),first==='name'?['pot83','clock83']:['clock83','pot83'])
   assert.equal(fork.slot,-1)
   assert.equal(visitor83(previous,[first,'early','hour']),null)
   assert.equal(visitor83(previous,[first,'water','lift']),null)
   for(const [i,alarm] of ['early','hour','late'].entries())for(const pot of ['water','lift']){
    const p=visitor83(previous,[first,alarm,pot])
    const q=visitor83(previous,[first,pot,alarm])
    assert.ok(glint83(i))
    assert.notEqual(p.rows[0].text,q.rows[0].text)
    assert.ok(p.clockFirst&&!q.clockFirst)
    assert.equal(p.slot,i)
    assert.equal(q.wet,pot==='water')
    const request=[first,alarm,pot,'sit','invite','inside']
    const pair=visitor83(previous,[...request,'pair'])
    assert.equal(!!pair,alarm==='early'||pot==='lift')
    for(const id of ['rest','street','light']){
     const f=visitor83(previous,[...request,id])
     keys.add(trace83(f,'threshold83'))
     assert.equal(f.done,true)
    }
    assert.equal(visitor83(previous,[first,pot,alarm,'turn','invite','hall','pair']),null)
   }
  }
 }
 assert.equal(visits.size,24)
 assert.equal(keys.size,12)
 assert.equal(visitor83({done:true,decision:'light',private:true,pocket:2}),null)
 assert.equal(visitor83({done:true,decision:'deliver',private:true,pocket:0}),null)
 assert.equal(visitor83({done:false},['name']),null)
 assert.equal(visitor83(null).open,false)
})

test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Visitor83.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][3][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=visitor83(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,soil]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(soil,p.wet===undefined?0:p.wet?1:2)
  assert.equal(decision,visits83.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites83.map(k=>trace83(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,7)
   assert.equal(visitor83(before,[...log,'street']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites83[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 ends82.forEach((decision,i)=>[1,2,3].forEach((pocket,j)=>[false,true].forEach((mask,k)=>{
  check({done:true,decision,pocket,private:mask},[],first[i][j][k])
 })))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,14784)
})
