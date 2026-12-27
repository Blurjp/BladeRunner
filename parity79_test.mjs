import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chime78,chimeEndings78} from './chime78.mjs'
import {undertow79,sites79,trace79,outcomes79} from './undertow79.mjs'

test('Compiled stops, handwheel detents, replies and traces agree across every service call',()=>{
 const source=readFileSync('Gannet67/Source/Gannet/Undertow79.inl','utf8').replaceAll('\r\n','\n')
 const parse=x=>JSON.parse(x.replace(/TEXT\(("(?:[^"\\]|\\.)*")\)/g,'$1')
  .replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const starts=parse(source.split('First[4][2][2]=')[1].split(';')[0])
 const table=source.split('Page Pages[]={\n')[1].split('\n').filter(l=>l.startsWith('    {')).map(parse)
 const visited=new Set(),roots=new Set(),ends=new Set()
 let contexts=0,reads=0
 function visit(t,path,id){
  const p=undertow79(t,path)
  assert.ok(p?.open&&path.length<=7&&table[id])
  const [spot,name,text,label,n,choices,traces,result,turn,view]=table[id]
  visited.add(id);reads++
  assert.deepEqual([spot,label,result,turn,view,n],[sites79.indexOf(p.place),p.label,
   outcomes79.indexOf(p.decision)+1,!!p.row?.crank,p.view,p.row?.choices.length||0])
  assert.deepEqual(traces,sites79.map(s=>trace79(p,s)))
  assert.equal(text,p.row?.text||traces[spot])
  if(p.done){ends.add(result);return}
  assert.equal(name,p.row.actor)
  p.row.choices.forEach(([answer,title],i)=>{
   assert.equal(choices[i][0],title)
   if(turn)assert.equal(table[choices[i][1]][9],i)
   visit(t,[...path,answer],choices[i][1])
  })
 }
 function previous(path=[],keys=''){
  const t=chime78({done:true,decision:'pocket'},path)
  if(t.done){
   const branch=chimeEndings78.indexOf(t.decision),book=+(keys[5]==='1'),driver=+(keys[4]==='1')
   const root=starts[branch][book][driver]
   contexts++;roots.add([branch,book,driver].join())
   visit(t,[],root)
  }else t.row.choices.forEach(([key],i)=>previous([...path,key],keys+(i+1)))
 }
 previous()
 assert.deepEqual([contexts,reads,visited.size,roots.size,ends.size],[228,228*691,table.length,13,4])
})
