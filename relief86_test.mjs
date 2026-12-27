import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {manifest85,outcomes85,promises85} from './manifest85.mjs'
import {relief86,trace86,sites86,outcomes86,promises86,cue86} from './relief86.mjs'
test('The sealed page, school choice and the order of the calls affect later access',()=>{
 const prior={done:true,decision:'ride',slot:2,watch:'both'}
 const arrival=manifest85(prior,['live','answer','before','warm','ask','name','ride','keep'])
 const route=['chair','room','count','tell','pair','sweet','ask','share','ring']
 const record=(log,patch)=>relief86({...arrival,...patch},log)
 assert.equal(record([]).access,false)
 assert.equal(record([],{promise:'give'}).access,true)
 assert.equal(record([],{decision:'swap'}).access,true)
 assert.equal(record(route.slice(0,5)).access,false)
 assert.equal(record(route.slice(0,6)).access,true)
 assert.equal(record(route).promise,'ring')
 assert.equal(record(['chair','count','room',...route.slice(3)]),null)
 assert.equal(record(['chair','count','line',...route.slice(3)]).done,true)
 assert.equal(record(['chair','line','room']),null)
 assert.equal(relief86({done:false},['chair']),null)
 assert.equal(relief86({done:false}).open,false)
 assert.equal(relief86({...arrival,promise:'lost'}),null)
 assert.equal(cue86(-1),'')
 assert.ok(trace86(record(route),'urn86').includes('coin'))
})
test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Relief86.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=relief86(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,access,paid,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(access,!!p.access)
  assert.equal(paid,!!p.paid)
  assert.equal(promise,promises86.indexOf(p.promise)+1)
  assert.equal(decision,outcomes86.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites86.map(k=>trace86(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,9)
   assert.equal(relief86(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   if(site===5)assert.ok(p.access)
   assert.equal(offset,sum)
   assert.deepEqual([sites86[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes85.forEach((decision,i)=>promises85.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,18912)
})
