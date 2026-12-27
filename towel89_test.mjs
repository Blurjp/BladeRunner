import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {signature88,outcomes88,promises88} from './signature88.mjs'
import {towel89,afterWash89,sites89,trace89,cue89,promises89,outcomes89} from './towel89.mjs'

test('The key, the promise and the remaining steam each change the case',()=>{
 const prior=signature88({done:true,decision:'table',promise:'stay'},['dry','patch','dial','fold','ask','relay','key','stairs'])
 const pick=(log,shift)=>towel89({...prior,...shift},log)
 const start=['wait','hold','hem','feed']
 const complete=[...start,'warm','quiet','share','walk']
 assert.ok(prior.done&&prior.tag)
 assert.equal(pick(start.slice(0,2)).place,'locker89')
 assert.equal(pick(['listen','hold'],{promise:'wire'}).place,'pump89')
 assert.ok(pick(['wait','hold'],{tag:false}).rows[0].text.includes('rubbing'))
 assert.equal(pick(complete).promise,'walk')
 assert.equal(pick(['early',...complete.slice(1)]),null)
 assert.equal(pick(['wait','hold','lift',...complete.slice(3)]),null)
 assert.equal(pick([...start,'hot','quiet','rinse']),null)
 assert.ok(pick([...start,'cold','quiet','rinse','ride']).done)
 assert.equal(pick(['listen'],{promise:'stairs'}),null)
 assert.equal(pick([], {tag:null}),null)
 assert.equal(towel89({done:false},['wait']),null)
 assert.equal(cue89(-1),'')
})
test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Towel89.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=towel89(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,kept,hem,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(kept,!!p.kept)
  assert.equal(hem,!!p.hem)
  assert.equal(promise,promises89.indexOf(p.promise)+1)
  assert.equal(decision,outcomes89.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites89.map(k=>trace89(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,8)
   assert.equal(towel89(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites89[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes88.forEach((decision,i)=>promises88.forEach((promise,j)=>{
  for(const tag of [false,true])check({done:true,decision,promise,tag},[],first[i][j][+tag])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,16592)
})
test('Both return visits remember every wash once the party line closes',()=>{
 const header=readFileSync('Gannet67/Source/Gannet/Towel89.h','utf8')
 const voices=new Set()
 for(const decision of outcomes89){
  const p={decision,done:true}
  assert.equal(afterWash89(p,'chute88'),'')
  for(const site of ['diver88','call88']){
   const line=afterWash89(p,site)
   assert.ok(line&&header.includes('TEXT('+JSON.stringify(line)+')'))
   assert.equal(afterWash89({...p,done:false},site),'')
   voices.add(line)
  }
 }
 assert.equal(voices.size,8)
})
