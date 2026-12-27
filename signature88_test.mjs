import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {window87,outcomes87,promises87} from './window87.mjs'
import {signature88,homeNotes88,home88,trace88,sites88,outcomes88,promises88,cue88} from './signature88.mjs'

test('The recovered slip remembers the fare and lets the player pass on evidence',()=>{
 const previous=window87({done:true,decision:'relief',promise:'ring'},['show','rider','oven','box','knock','name','table','take','stay'])
 const pick=log=>signature88(previous,log)
 assert.equal(pick([]).place,'diver88')
 assert.equal(pick(['log']).place,'call88')
 assert.equal(signature88({...previous,promise:'carry'},['log']).place,'tide88')
 assert.equal(pick(['log','leaveCall']),null)
 assert.equal(pick(['log','glass','leaveCall','salt','ask','relay']),null)
 assert.equal(pick(['dry','listen','leaveGlass','fold','show','wait','key','wire']).done,true)
 const full=pick(['dry','dial','patch','fold','ask','relay','print','stairs'])
 assert.equal(full.promise,'stairs')
 assert.ok(trace88(full,'chute88').includes('steps'))
 assert.equal(pick(['dry','glass','listen','fold','ask','relay']),null)
 assert.equal(pick(['log','listen','glass','pen','show','relay','key']).place,'diver88')
 assert.equal(cue88(-1),'')
 assert.equal(signature88({done:false},['dry']),null)
 assert.equal(signature88({...previous,decision:'invalid'}),null)
})
test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Signature88.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=signature88(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,trust,tag,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(trust,!!p.trust)
  assert.equal(tag,!!p.tag)
  assert.equal(promise,promises88.indexOf(p.promise)+1)
  assert.equal(decision,outcomes88.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites88.map(k=>trace88(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,8)
   assert.equal(signature88(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites88[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes87.forEach((decision,i)=>promises87.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,14968)
})
test('Mara, Edie, Leon and the public line reflect the filed outcome in both editions',()=>{
 const hdr=readFileSync('Gannet67/Source/Gannet/Signature88.h','utf8')
 const unique=new Set()
 for(const [i,decision] of outcomes88.entries()){
  for(const [j,site] of ['fare87','bread87','home87','box87'].entries()){
   const line=home88({done:true,decision},site)
   assert.equal(line,homeNotes88[i][j])
   assert.equal(home88({done:false,decision},site),'')
   assert.ok(hdr.includes('TEXT("'+line+'")'))
   unique.add(line)
  }
 }
 assert.equal(unique.size,16)
})
