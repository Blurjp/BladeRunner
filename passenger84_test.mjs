import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {visits83,visitor83} from './visitor83.mjs'
import {passenger84,trace84,sites84,outcomes84,watches84,focus84} from './passenger84.mjs'

test('The alarm, order and private line survive all seven replies in No. 12',()=>{
 const arrivals=new Set(),names=new Set()
 const initial={done:true,decision:'deliver',pocket:1,private:true}
 function walk(log,keys){
  const p=visitor83(initial,log)
  if(!p.done){
   p.rows.flatMap(r=>r.choices).forEach(([key],i)=>walk([...log,key],keys+(i+1)))
   return
  }
  const first=keys[0]==='1'?keys[1]>='3':keys[1]<='3'
  assert.equal(p.clockFirst,first)
  assert.equal(p.inside,keys[5]==='1')
  const q=passenger84(p)
  assert.ok(q?.open&&!q.done)
  assert.equal(p.slot,q.minute)
  assert.equal(p.inside,q.inside)
  assert.equal(p.clockFirst,q.clockFirst)
  names.add(q.rows[0].actor)
  arrivals.add([p.decision,p.slot,p.inside,p.clockFirst].join())
 }
 walk([],'')
 assert.equal(arrivals.size,42)
 assert.equal(names.size,4)
 assert.equal(passenger84(null).open,false)
 assert.equal(passenger84({done:false},['mute']),null)
 assert.equal(passenger84({done:true,decision:'pair',slot:0,inside:false,clockFirst:true}),null)
 assert.equal(passenger84({done:true,decision:'street',slot:3,inside:false,clockFirst:true}),null)
 assert.equal(focus84(-1),'')
})

test('An untouched preview, a missing print and an overheard line have distinct consequences',()=>{
 const before={done:true,decision:'light',slot:2,inside:true,clockFirst:true}
 const sample=['mute','steam','pull','cab','ask','train']
 const pass=(history,patch)=>passenger84({...before,...patch},history)
 const view=pass(sample.slice(0,3))
 assert.equal(view.slot,-1)
 assert.equal(view.rows[0].dial,true)
 assert.ok(focus84(2).includes('PIER'))
 assert.equal(view.slot,-1)
 assert.equal(pass(['mute','steam','turn']),null)
 assert.equal(pass([...sample,'teach']).place,'watch84')
 assert.equal(pass([...sample,'teach','both']).watch,'both')
 for(const [from,to] of [['mute','open'],['pull','press'],['steam','turn'],['ask','count'],['train','offer']])
  assert.equal(pass([...sample.map(k=>k===from?to:k),'teach']),null)
 assert.equal(pass([...sample,'ride','both'],{inside:false}),null)
 assert.equal(pass([...sample,'ride','both'],{decision:'rest'}),null)
 assert.ok(pass([...sample,'ride','own'],{decision:'rest'}).done)
 const item=pass(['mute','pull','steam','bed','ask','train','teach'])
 assert.equal(item,null)
 assert.ok(pass(['mute','steam','pull','bed','ask','train','teach']))
})

test('Both native room offsets and all journal reply numbers match browser replay',()=>{
 const raw=readFileSync('Gannet67/Source/Gannet/Passenger84.inl','utf8').replaceAll('\r\n','\n')
 const parse=s=>JSON.parse(s.replaceAll('{','[').replaceAll('}',']').replace(/,$/,''))
 const first=parse(raw.split('First[4][3][2][2]=')[1].split(';')[0])
 const words=raw.split('TCHAR* Words[]={\n')[1].split('\n};')[0].split('\n').map(l=>JSON.parse(l.trim().slice(5,-2)))
 const pages=raw.split('Page Pages[]={\n')[1].split('\n};')[0].split('\n').map(s=>parse(s.replace(/Words\[(\d+)\]/g,'$1')))
 const states=new Set(),complete=new Set()
 let paths=0
 function check(before,log,id){
  const p=passenger84(before,log)
  const [name,rooms,rows,count,options,traces,decision,slot,mirror,thread,watch]=pages[id]
  states.add(id)
  assert.equal(words[name],p.label)
  assert.equal(rooms,p.rows.length)
  assert.equal(p.slot,slot)
  assert.equal(mirror,!!p.mirror)
  assert.equal(thread,!!p.thread)
  assert.equal(watch,watches84.indexOf(p.watch)+1)
  assert.equal(decision,outcomes84.indexOf(p.decision)+1)
  assert.deepEqual(traces.map(i=>words[i]),sites84.map(k=>trace84(p,k)))
  if(!rooms){
   assert.ok(p.done&&decision)
   assert.equal(log.length,8)
   assert.equal(passenger84(before,[...log,'six']),null)
   complete.add(decision);paths++
  }
  let sum=0
  rows.forEach(([site,actor,text,offset,n,dial],i)=>{
   const it=p.rows[i]
   assert.equal(offset,sum)
   assert.deepEqual([sites84[site],words[actor],words[text],n,dial],[it.place,it.actor,it.text,it.choices.length,it.dial])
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
 visits83.forEach((decision,i)=>[0,1,2].forEach((slot,j)=>[false,true].forEach((inside,k)=>[false,true].forEach((clockFirst,n)=>{
  const id=first[i][j][k][n]
  if(decision==='pair'&&!inside)assert.equal(id,-1)
  else check({done:true,decision,slot,inside,clockFirst},[],id)
 }))))
 assert.equal(complete.size,4)
 assert.equal(states.size,pages.length)
 assert.equal(paths,51336)
})
