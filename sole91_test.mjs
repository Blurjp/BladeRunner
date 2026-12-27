import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {reel90,outcomes90,promises90} from './reel90.mjs'
import {sole91,sites91,outcomes91,promises91,trace91,cue91,visit91,rainChoice91} from './sole91.mjs'

test('The signed receipts, consent and weather are independent',()=>{
 const movie=reel90({done:true,decision:'share',promise:'ride'},['board','ask','measure','light','palms','pause','live','collect'])
 const run=(log,shift)=>sole91({...movie,...shift},log)
 const start=['work','book','ask']
 const pair=[...start,'rain','dry','toe','why','pair','studio']
 assert.equal(run(pair).promise,'studio')
 assert.equal(run(pair,{promise:'deliver'}),null)
 assert.equal(run(['work','book','wrap',...pair.slice(3)]),null)
 assert.equal(run(['work','book','wrap',...pair.slice(3,7),'claim']),null)
 assert.equal(run(['work','book','wrap',...pair.slice(3,7),'return','ferry']).decision,'return')
 assert.equal(run([...start,'dry','rain','toe','why','pair']),null)
 assert.equal(run([...start,'soft','weigh','arch','why','pair']).decision,'pair')
 assert.equal(run(start).place,'rack91')
 assert.equal(run(['carry','ask','thread']).place,'scale91')
 assert.equal(run([...start,'soft','dry']),null)
 assert.equal(run([...start,'weigh','rain']),null)
 assert.equal(run([],{decision:'invalid'}),null)
 assert.equal(sole91({done:false},['work']),null)
 assert.equal(rainChoice91('scale91','rain',false),false)
 assert.equal(rainChoice91('scale91','rain',true),true)
 assert.equal(rainChoice91('scale91','read',false),true)
 const h=readFileSync('Gannet67/Source/Gannet/Sole91.h','utf8')
 for(let i=0;i<3;i++)assert.ok(h.includes(cue91(i)))
})
test('Both investigations, both evidence orders and every native page match the browser',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Sole91.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=sole91(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,kept,work,dry,promise]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(kept,!!p.kept)
  assert.equal(work,!!p.work)
  assert.equal(dry,!!p.dry)
  assert.equal(promise,promises91.indexOf(p.promise)+1)
  assert.equal(decision,outcomes91.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites91.map(k=>trace91(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,9)
   assert.equal(sole91(before,[...log,'ring']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites91[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 outcomes90.forEach((decision,i)=>promises90.forEach((promise,j)=>{
  check({done:true,decision,promise},[],first[i][j])
 }))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,23944)
})

test('Evelyn and Lionel remember the collection decision',()=>{
 const file=readFileSync('Gannet67/Source/Gannet/Sole91.inl','utf8')
 const seen=new Set()
 for(const decision of outcomes91)for(const site of ['punch90','booth90']){
  const words=visit91({done:true,decision},site)
  assert.ok(words&&file.includes('TEXT('+JSON.stringify(words)+')'))
  assert.equal(visit91({done:false,decision},site),'')
  seen.add(words)
 }
 assert.equal(seen.size,8)
})
