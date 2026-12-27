import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {relief86,outcomes86,promises86} from './relief86.mjs'
import {window87,trace87,sites87,outcomes87,promises87,cue87} from './window87.mjs'

test('A night on relief and a conversation over two cups have different consequences at the stop',()=>{
 const arrival=relief86({done:true,decision:'ride',promise:'keep'},['chair','line','count','tell','pair','sweet','ask','relief','ring'])
 assert.ok(arrival.done)
 const route=['show','rider','oven','box','knock','name','table','take','stay']
 const record=(log,patch)=>window87({...arrival,...patch},log)
 assert.equal(record(route).promise,'stay')
 assert.equal(record(route,{promise:'knock'}).done,true)
 assert.equal(record(route,{decision:'move',promise:'knock'}),null)
 assert.equal(record(['pocket',...route.slice(1)]),null)
 assert.ok(record(['pocket',...route.slice(1)],{decision:'share'}).done)
 assert.equal(record(['show','rider','oven','box','eat']),null)
 assert.equal(record(['show','address','home','knock','box','light','table']).place,'bread87')
 assert.equal(record(['show','address','bridge','knock','box','light','sealed']).place,'home87')
 assert.equal(window87({done:false},['pocket']),null)
 assert.equal(window87({done:false}).open,false)
 assert.equal(window87({...arrival,promise:'lost'}),null)
 assert.equal(cue87(3),'')
 assert.ok(trace87(record(route),'bread87').includes('cups'))
})
test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Window87.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=window87(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,parcel,knock,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(parcel,!!p.parcel)
  assert.equal(knock,!!p.knock)
  assert.equal(promise,promises87.indexOf(p.promise)+1)
  assert.equal(decision,outcomes87.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites87.map(k=>trace87(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,9)
   assert.equal(window87(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites87[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes86.forEach((decision,i)=>promises86.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,18816)
})
