import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {needle80,decisions80} from './needle80.mjs'
import {sounding81,soundingSites81,signalEnds81,wake81} from './sounding81.mjs'
test('All four accounts and both rubbings carry forward, including a sealed case',()=>{
 const pairs=new Set(),openers=new Set()
 function visit(before,path=[]){
  const p=needle80(before,path)
  if(!p.done){
   assert.equal(sounding81(p).open,false)
   assert.equal(sounding81(p,['shoe']),null)
   for(const [id] of p.row.choices)visit(before,[...path,id])
   return
  }
  const st=sounding81(p)
  assert.equal(st.place,'grace81')
  assert.equal(st.prior,p.decision)
  pairs.add(p.decision+' '+p.first);openers.add(st.row.text)
 }
 for(const decision of ['still','call','carry','flood'])visit({decision,claim:true,done:true})
 assert.equal(pairs.size,8)
 assert.equal(openers.size,8)
 assert.equal(sounding81({done:true,decision:'post'}),null)
 assert.equal(sounding81({done:true,decision:'post',first:'cot72'}),null)
})

test('Each preview retains one contact, preserves order and respects permission to relay',()=>{
 const evidence=new Set()
 for(const decision of decisions80){
  const before={done:true,decision,first:'tray72'}
  for(const first of ['keel','bell','voice'])for(const second of ['keel','bell','voice']){
   const base=['ink','clock','close',first]
   assert.equal(sounding81(before,base).first,['keel','bell','voice'].indexOf(first))
   const log=[...base,second],page=sounding81(before,log)
   evidence.add(page.row.text)
   assert.equal(page.same,first===second)
   assert.equal(sounding81(before,[...log,'keel']),null)
   const final=[...log,'child','wait']
   for(const response of ['consent','shift']){
    const answers=[...final,response],p=sounding81(before,answers)
    assert.equal(p.row.choices.some(([id])=>id==='relay'),response==='consent')
    assert.equal(!!sounding81(before,[...answers,'relay']),response==='consent')
    assert.equal(!!sounding81(before,[...answers,'silent']),response==='shift'||decision==='uncut'||decision==='pocket')
   }
  }
  for(const invalid of [null,{},['relay'],['shoe','wrong'],['ink','clock','close','voice','voice','child','rent','shift','along','out']])
   assert.equal(sounding81(before,invalid),null)
 }
 assert.equal(evidence.size,9)
})

test('The native dialogue graph, controls, answers and traces match every walk to the water',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Sounding81.inl','utf8').replaceAll('\r\n','\n')
 const parse=x=>JSON.parse(x.replace(/TEXT\(("(?:[^"\\]|\\.)*")\)/g,'$1').replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const starts=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const rows=raw.split('Page Pages[]={\n')[1].split('\n').filter(l=>l.startsWith('    {')).map(parse)
 const reached=new Set(),terminals=new Set(),dials=new Set()
 let visits=0,finished=0
 function travel(before,path,id){
  const p=sounding81(before,path)
  assert.ok(p?.open&&rows[id])
  const [site,actor,text,label,n,choices,traces,decision,dial,band]=rows[id]
  reached.add(id);visits++
  assert.equal(site,[0,0,1,2,2,2,1,0,2,2][path.length])
  assert.equal(p.place,soundingSites81[site])
  assert.equal(p.row?.actor??'East Quay',actor)
  assert.equal(p.row?.text??wake81(p,p.place),text)
  assert.equal(p.label,label)
  assert.equal(n,p.row?.choices.length??0)
  assert.equal(signalEnds81.indexOf(p.decision)+1,decision)
  assert.equal(dial,!!p.row?.dial)
  assert.equal(p.band,band)
  assert.deepEqual(traces,soundingSites81.map(k=>wake81(p,k)))
  if(dial)dials.add(id)
  if(!n){
   terminals.add(decision);finished++
   assert.equal(path.length,9)
   assert.equal(sounding81(before,[...path,'along']),null)
   return
  }
  p.row.choices.forEach(([key,caption],i)=>{
   const [title,next]=choices[i]
   assert.equal(title,caption)
   if(dial)assert.equal(rows[next][9],i)
   travel(before,[...path,key],next)
  })
 }
 decisions80.forEach((decision,i)=>['piano72','tray72'].forEach((first,j)=>travel({done:true,decision,first},[],starts[i][j])))
 assert.deepEqual([reached.size,visits,finished,terminals.size,dials.size],[rows.length,23928,14976,4,80])
})
