// Parse the generated file independently. The UE reader stores one-based
// replies, whereas browser saves use named answers.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {echo77,echoEndings77} from './echo77.mjs'
import {chime78,imprint78,chimeSites78,chimeEndings78} from './chime78.mjs'

test('Every reachable UE reply, remote trace, rehearsal flag and label matches the browser',()=>{
 const cpp=readFileSync('Gannet67/Source/Gannet/Chime78.inl','utf8').replaceAll('\r\n','\n')
 const parse=row=>JSON.parse(row.replace(/TEXT\(("(?:[^"\\]|\\.)*")\)/g,'$1')
  .replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const starts=parse(cpp.split('First[4][3]=')[1].split(';')[0])
 const lines=cpp.split('Page Pages[]={\n')[1].split('\n').filter(s=>s.startsWith('    {')).map(parse)
 const seen=new Set(),outcomes=new Set()
 let visits=0,terminals=0,history=0
 function follow(ticket,path,id){
  assert.ok(Number.isInteger(id)&&lines[id]&&path.length<=7)
  visits++;seen.add(id)
  const p=chime78(ticket,path)
  const [site,speaker,words,label,n,choices,traces,result,practice]=lines[id]
  assert.equal(chimeSites78[site],p.place)
  assert.equal(label,p.label)
  assert.equal(practice,!!p.row?.bell)
  assert.equal(result,chimeEndings78.indexOf(p.decision)+1)
  assert.deepEqual(traces,chimeSites78.map(key=>imprint78(p,key)))
  assert.equal(n,choices.length)
  assert.equal(n,p.row?.choices.length||0)
  if(p.done){
   terminals++;outcomes.add(result)
   assert.equal(words,traces[site])
   return
  }
  assert.equal(speaker,p.row.actor)
  assert.equal(words,p.row.text)
  p.row.choices.forEach(([answer,caption],i)=>{
   assert.equal(choices[i][0],caption)
   follow(ticket,[...path,answer],choices[i][1])
  })
 }
 const film={done:true,prior:'share',decision:'mask',personal:false,asked:false,credit:false,stayed:false}
 function ticket(path=[],reply=''){
  const t=echo77(film,path)
  if(t.done){
   history++
   const row=echoEndings77.indexOf(t.decision),column=reply.length>5?Number(reply[5]):0
   follow(t,[],starts[row][column])
  }else t.row.choices.forEach(([key],i)=>ticket([...path,key],reply+(i+1)))
 }
 ticket()
 assert.deepEqual([history,visits,terminals,seen.size,outcomes.size],[80,32080,18240,lines.length,4])
})
