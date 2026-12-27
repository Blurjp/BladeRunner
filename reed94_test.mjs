import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {outcomes93,promises93} from './bed93.mjs'
import {reed94,sites94,outcomes94,promises94,trace94,cue94,visit94,accept94,contact94,inRange94,match94} from './reed94.mjs'

test('Service access depends on the count, the promise and a witness',()=>{
 const run=(a,promise='marsh')=>reed94({done:true,decision:'arrears',promise},a)
 const a=['staff','seat','motor','tell','return','blank','school','join','double','lesson']
 assert.equal(run(a).promise,'lesson')
 assert.equal(run(a,'depot'),null)
 assert.equal(run([...a.slice(0,2),'bell',...a.slice(3)],'depot').decision,'double')
 for(const [i,x] of [[3,'quiet'],[6,'relief'],[7,'local']]){
  const b=[...a];b[i]=x;assert.equal(run(b),null)
  b[8]='night';assert.ok(run(b))
 }
 assert.equal(run(['staff','bench','return','rent','motor','blank','school','join','public']),null)
 assert.ok(run(['staff','bench','return','rent','motor','ask','school','join','public']))
 assert.equal(run([...a,'lesson']),null)
 assert.equal(reed94(null,['paid']),null)
 assert.equal(reed94({done:true,decision:'wrong',promise:'depot'}),null)
 for(const wet of [true,false]){
  const radius=wet?9:24
  for(const x of [660,681,696,705,714,729,750,NaN,Infinity]){
   assert.equal(inRange94(x,wet),Math.abs(x-705)<=radius)
   assert.equal(accept94(null,'ear94','bell',x,wet,1),inRange94(x,wet))
   assert.ok(accept94(null,'ear94','voice',x,wet,2))
  }
 }
 for(let slot=0;slot<3;slot++)for(let cycle=0;cycle<3;cycle++){
  const p={slot,cycle},right=(slot+cycle+1)%3
  assert.equal(contact94(p),right)
  assert.ok(cue94(2,slot)&&cue94(4,cycle))
  for(let i=0;i<3;i++){
   assert.equal(match94(p,i),i===right)
   assert.equal(accept94(p,'block94','join',750,false,i),i===right)
   assert.ok(accept94(p,'block94','local',750,false,i))
  }
 }
})

test('Every prior decision and promise produces matching full native pages',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Reed94.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=reed94(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,cycle,kept,work,dry,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(p.cycle,cycle)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.west)
  assert.equal(dry,!!p.privateRun)
  assert.equal(promise,promises94.indexOf(p.promise)+1)
  assert.equal(decision,outcomes94.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites94.map(k=>trace94(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,10)
   assert.equal(reed94(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites94[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
   it.choices.forEach(([token,caption],j)=>{
    const [line,next]=options[offset+j]
    assert.equal(words[line],caption)
    if(dial&&site!==7)assert.equal(pages[next][site===2?7:8],j)
    check(before,[...log,token],next)
   })
   sum+=n
  })
  assert.equal(sum,count)
 }
 outcomes93.forEach((decision,i)=>promises93.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,23232)
})

test('Both shifts remember whether Eli arrived as promised',()=>{
 const f=readFileSync('Gannet67/Source/Gannet/Reed94.inl','utf8')
 for(const decision of outcomes94)for(const west of [true,false])for(const kept of [true,false]){
  for(const site of ['pike93','rosa93']){
   const line=visit94({done:true,decision,west,kept},site)
   assert.ok(line&&f.includes('TEXT('+JSON.stringify(line)+')'))
   assert.equal(visit94({done:false,decision,west,kept},site),'')
  }
 }
})
