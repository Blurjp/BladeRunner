import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {forward82,receipt82,sites82,ends82,window82} from './forward82.mjs'
import {signalEnds81,sounding81} from './sounding81.mjs'

test('Each of the three impressions leads to distinct evidence and explicit consent',()=>{
 const witnesses=new Set(),records=new Set(),marks=new Set()
 const prior={done:true,decision:'uncut',first:'tray72'}
 for(const outcome of signalEnds81)for(const privacy of ['close','open']){
  const path=['shoe','clock',privacy,'keel','bell','boat','wait','consent',outcome]
  const incomplete=sounding81(prior,path.slice(0,8))
  assert.equal(forward82(incomplete).open,false)
  assert.equal(forward82(incomplete,['listen']),null)
  const before=sounding81(prior,path)
  const opening=forward82(before)
  assert.equal(opening.prior,outcome)
  assert.equal(opening.private,privacy==='close')
  witnesses.add(opening.witness)
  for(const [slot,key] of ['home','work','care'].entries()){
   const log=['catch',key],row=forward82(before,log)
   records.add(row.row.text.split('. ')[0]);marks.add(window82(slot))
   assert.equal(row.pocket,slot+1)
   assert.equal(row.place,'hearing82')
   assert.equal(forward82(before,[...log,'work']),null)
   for(const father of ['ask','leave'])for(const daughter of ['ask','show'])for(const intent of ['door','sail']){
    const steps=[...log,'mark',father,daughter,intent]
    const both=father==='ask'&&intent==='door'&&(privacy==='close'||daughter==='show')
    assert.equal(!!forward82(before,[...steps,'copy']),both)
    assert.equal(forward82(before,[...steps,'return']).pocket,slot+1)
    assert.equal(forward82(before,[...steps,'return','hold']),null)
   }
  }
 }
 assert.deepEqual([witnesses.size,records.size,marks.size],[4,3,3])
 assert.equal(forward82({done:true,decision:'out'}),null)
 assert.equal(forward82({done:true,decision:'later',private:false}),null)
 assert.equal(forward82({done:true,decision:'relay',private:false},{}),null)
})

test('Native page order, impressions and letter custody agree with all reachable replies',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Forward82.inl','utf8').replaceAll('\r\n','\n')
 const parse=x=>JSON.parse(x.replace(/TEXT\(("(?:[^"\\]|\\.)*")\)/g,'$1').replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const starts=parse(raw.split('First[4][2]=')[1].split(';')[0])
 const rows=raw.split('Page Pages[]={\n')[1].split('\n').filter(l=>l.startsWith('    {')).map(parse)
 const reached=new Set(),terminals=new Set(),gates=new Set()
 let visits=0,finished=0
 function travel(before,path,id){
  const p=forward82(before,path)
  assert.ok(p?.open&&rows[id])
  const [site,actor,text,label,n,choices,traces,decision,gate,slot,witness,pocket]=rows[id]
  reached.add(id);visits++
  assert.equal(site,[0,0,1,1,2,2,0,0][path.length])
  assert.equal(p.place,sites82[site])
  assert.equal(p.row?.actor??'Night Mail',actor)
  assert.equal(p.row?.text??receipt82(p,p.place),text)
  assert.equal(p.label,label)
  assert.equal(n,p.row?.choices.length??0)
  assert.equal(ends82.indexOf(p.decision)+1,decision)
  assert.equal(gate,!!p.row?.gate)
  assert.deepEqual([p.slot,p.witness,p.pocket],[slot,witness,pocket])
  assert.deepEqual(traces,sites82.map(k=>receipt82(p,k)))
  if(gate)gates.add(id)
  if(!n){
   terminals.add(decision);finished++
   assert.equal(path.length,7)
   assert.equal(forward82(before,[...path,'copy']),null)
   return
  }
  p.row.choices.forEach(([key,caption],i)=>{
   const [title,next]=choices[i]
   assert.equal(title,caption)
   if(gate)assert.equal(rows[next][9],i)
   travel(before,[...path,key],next)
  })
 }
 signalEnds81.forEach((decision,i)=>[false,true].forEach((mask,j)=>travel({done:true,decision,private:mask},[],starts[i][j])))
 assert.ok(gates.size>=8)
 assert.deepEqual([reached.size,visits,finished,terminals.size],[rows.length,3960,2448,4])
})
