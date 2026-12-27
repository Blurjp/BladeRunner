import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {outcomes92,promises92} from './key92.mjs'
import {bed93,sites93,outcomes93,promises93,trace93,cue93,visit93,accept93,turn93,phase93,match93,bond93} from './bed93.mjs'

test('The window, pay claim and shift vote respect witness consent',()=>{
 const start={done:true,decision:'joint',promise:'glass'}
 const run=(log,extra)=>bed93({...start,...extra},log)
 const base=['kiln','sign','clock','bird','steam','fit','curtain','let']
 const close=[...base,'arrears','marsh']
 assert.equal(run(close).promise,'marsh')
 assert.equal(run(close,{promise:'beds'}).kept,false)
 assert.equal(run([...base,'split']),null)
 assert.equal(run([...base.slice(0,6),'open','let','split']).decision,'split')
 assert.equal(run(['kiln','blank',...close.slice(2)]),null)
 assert.equal(run([...base.slice(0,3),'hours',...close.slice(4)]),null)
 assert.equal(run([...base.slice(0,5),'veil',...close.slice(6)]),null)
 assert.equal(run([...base.slice(0,7),'take',...close.slice(8)]),null)
 assert.equal(run(['linen','bird','clear','sign','thumb','fit','open','let','split']),null)
 assert.equal(run(['linen','bird','clear','sign','thumb','fit','open','let','split'],{decision:'watch'}).decision,'split')
 assert.equal(run(['linen','bird','clear','sign','thumb','veil','open','take','close','depot']).promise,'depot')
 assert.equal(run([...close,'depot']),null)
 assert.equal(run(['kiln'],{done:false}),null)
 assert.equal(run([],{decision:'bad'}),null)
 const h=readFileSync('Gannet67/Source/Gannet/Bed93.h','utf8')
 for(let i=0;i<3;i++)assert.ok(h.includes(cue93(i)))
})
test('Cycle edges and all nine pairs of marks, including wraparound',()=>{
 const keys=['clear','steam','rinse']
 for(const [s,i] of [[0,0],[3.999,0],[4,1],[7.999,1],[8,2],[11.999,2],[12,0],[16,1],[-1,2]]){
  for(const [j,key] of keys.entries())assert.equal(accept93(null,'drum93',key,phase93(s),0),j===i)
 }
 for(const v of [-1,NaN,Infinity,1])assert.equal(accept93(null,'drum93','clear',v,0),false)
 for(let slot=0;slot<3;slot++)for(let cycle=0;cycle<3;cycle++){
  const p={slot,cycle}
  assert.equal((slot+turn93(slot,cycle))%3,cycle)
  for(let pos=0;pos<3;pos++){
   const lock=(slot+pos)%3===cycle
   assert.equal(match93(p,pos),lock)
   assert.equal(bond93(p,pos).includes('Both marks'),lock)
   assert.equal(accept93(p,'span93','fit',0,pos),lock)
   assert.ok(accept93(p,'span93','veil',0,pos))
  }
 }
})
test('Every prior decision and promise produces matching full native pages',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Bed93.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=bed93(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,cycle,kept,work,dry,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(p.cycle,cycle)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.west)
  assert.equal(dry,!!p.privateBed)
  assert.equal(promise,promises93.indexOf(p.promise)+1)
  assert.equal(decision,outcomes93.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites93.map(k=>trace93(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,10)
   assert.equal(bed93(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites93[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes92.forEach((decision,i)=>promises92.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,19728)
})

test('June and Milo remember the decision at the glassworks',()=>{
 const file=readFileSync('Gannet67/Source/Gannet/Bed93.inl','utf8')
 const seen=new Set()
 for(const decision of outcomes93)for(const site of ['june92','milo92']){
  const words=visit93({done:true,decision},site)
  assert.ok(words&&file.includes('TEXT('+JSON.stringify(words)+')'))
  assert.equal(visit93({done:false,decision},site),'')
  seen.add(words)
 }
 assert.equal(seen.size,8)
})
