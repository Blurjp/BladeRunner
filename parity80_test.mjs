import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {needle80,trace80,fittingSites80,decisions80} from './needle80.mjs'
import {outcomes79} from './undertow79.mjs'

test('All reachable replies, travel stops and marks on the pattern match the native case',()=>{
 const native=readFileSync('Gannet67/Source/Gannet/Needle80.inl','utf8').replaceAll('\r\n','\n')
 const decode=line=>JSON.parse(line.replace(/TEXT\(("(?:[^"\\]|\\.)*")\)/g,'$1').replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const data=key=>decode(native.split(key+'=')[1].split(';')[0])
 const starts=data('First[4][2]'),lines=data('Pressed[]'),reverse=data('Back[]'),marks=data('Initials[]')
 const rows=native.split('Page Pages[]={\n')[1].split('\n').filter(row=>row.startsWith('    {')).map(decode)
 const seen=new Set(),ends=new Set()
 let count=0,leaves=0
 function walk(before,log,id){
  const p=needle80(before,log)
  assert.ok(rows[id]&&p.open)
  count++;seen.add(id)
  const [site,actor,text,label,n,choices,traces,outcome]=rows[id]
  assert.equal(actor,p.row?.actor??'Flat 09')
  assert.equal(text,p.row?.text??trace80(p,p.place))
  assert.equal(label,p.label)
  assert.equal(site,fittingSites80.indexOf(p.place))
  assert.equal(lines[id],fittingSites80.indexOf(p.first))
  assert.equal(reverse[id],p.side==='back')
  assert.equal(marks[id],!!p.revealed)
  assert.deepEqual(traces,fittingSites80.map(k=>trace80(p,k)))
  assert.equal(outcome,decisions80.indexOf(p.decision)+1)
  assert.equal(p.row?.choices.length??0,n)
  if(!n){
   assert.equal(log.length,8);leaves++
   ends.add(p.decision)
   return
  }
  p.row.choices.forEach(([key,caption],i)=>{
   assert.equal(caption,choices[i][0])
   walk(before,[...log,key],choices[i][1])
  })
 }
 outcomes79.forEach((decision,i)=>[false,true].forEach((claim,j)=>walk({done:true,decision,claim},[],starts[i][j])))
 assert.deepEqual([count,leaves,seen.size,ends.size],[4504,2464,rows.length,4])
 assert.equal(lines.length,rows.length)
 assert.equal(reverse.length,rows.length)
 assert.equal(marks.length,rows.length)
})
