import {test} from 'node:test'
import assert from 'node:assert/strict'
import {read69,meet69,choose69,available69,destination69,driving69,curb69,bays69,bay69,directStart69} from './green69.mjs'
import {read68} from './coat68.mjs'
import {freshFlight66} from './flight66.mjs'

const {data,bell,air,meal,coat}=directStart69()
const old=[data,bell,air,meal]
const read=run=>read69(...old,coat,run)
function at(st){
 const bay=curb69[st.place]??driving69[st.place]??0
 const [,x,z]=bays69[Math.max(bay,0)],car={x,z,v:0}
 const [,px,pz]=destination69(st.place,{car})
 return {car,walk:st.place in driving69?null:{x:px,z:pz},flight:freshFlight66(),pilot:false,transit:{level:0,riding:0}}
}

test('All fare, crossing, photograph, lantern and invitation decisions have replayable costs',()=>{
 const ends=new Set()
 let changes=0
 function visit(log){
  let st=read(log)
  while(!st.done&&st.row.choices.length===1){
   assert.equal(st.row.choices[0][0],'go')
   assert.ok(st.row.text.trim()&&!/[\u4e00-\u9fff]/.test(st.row.text))
   log.push('go');st=read(log)
  }
  const chose=id=>log.includes(id)
  const copy=chose('scan')&&(chose('pay')||chose('wait'))
  const frame=!chose('strip')
  const aboard=chose('ride')&&frame
  if(st.done){
   const {file,last}=st.result
   assert.ok(chose(file)&&chose(last))
   assert.deepEqual(st.result,{file,last,passenger:aboard,copy})
   assert.deepEqual(read(JSON.parse(JSON.stringify(log))),st)
   assert.equal(read([...log,'go']),null)
   assert.ok(!meet69(st,at(st)))
   ends.add(file+'/'+last);return
  }
  const ids=available69(st).map(([id])=>id)
  if(ids.includes('escort')){
   changes++
   const allow=['escort','stop']
   if(chose('touch')&&frame)allow.push('pair')
   if(aboard&&(chose('wait')||copy))allow.push('together')
   if(chose('guest')&&copy)allow.push('send')
   assert.deepEqual(ids,allow)
   for(const id of ['pair','together','send'])if(!allow.includes(id)){
    const unchanged=log.slice()
    assert.equal(choose69(...old,coat,log,id,at(st)),false)
    assert.deepEqual(log,unchanged)
    assert.equal(read([...log,id]),null)
   }
  }
  for(const id of ids){
   const branch=log.slice()
   assert.ok(choose69(...old,coat,branch,id,at(st)))
   visit(branch)
  }
 }
 visit([])
 assert.equal(changes,72)
 assert.equal(ends.size,10)
})

test('Visits need the correct bay, travel mode, distance, floor and dock',()=>{
 const run=[],order=[]
 while(run.length<52){
  const st=read(run)
  if(st.done)break
  const s=at(st),id=st.row.choices[0][0],site=st.place
  if(order.at(-1)!==site)order.push(site)
  const wrong=[{pilot:true},{transit:{riding:true,level:0}},{transit:{riding:false,level:1}},
   {flight:freshFlight66('light')},{walk:s.walk?null:{x:s.car.x,z:s.car.z}}]
  if(!s.walk||site in curb69)wrong.push({car:{...s.car,v:.39}})
  if(site in curb69||site in driving69&&site!=='pickup69')wrong.push({car:{...s.car,x:s.car.x+3.26}})
  if(s.walk)wrong.push({walk:{...s.walk,x:s.walk.x+1.121}})
  for(const bad of wrong){
   const before=run.length
   assert.ok(!meet69(st,{...s,...bad}))
   assert.ok(!choose69(...old,coat,run,id,{...s,...bad}))
   assert.equal(run.length,before)
  }
  assert.ok(choose69(...old,coat,run,id,s))
 }
 assert.ok(read(run).done)
 assert.deepEqual(order,['pickup69','east69','lampProp','west69','lockerProp','east69','lampProp','back69','bench'])
 assert.equal(bay69(null),-1)
 assert.deepEqual(destination69('pickup69',{car:{x:80,z:-5.2}}).slice(1),[80,-5.2])
})

test('Earlier chapters keep their active lead and unlock a distinct night hire for each filing',()=>{
 const history=coat.slice(0,-1)
 assert.deepEqual(read69(...old,history,[]),read68(...old,history))
 assert.equal(read69(...old,history,['go']),null)
 for(const invalid of [null,['bogus'],[false],Array(53).fill('go')])assert.equal(read(invalid),null)
 const next=new Set()
 for(const file of ['private','relief','joint','strike','refund']){
  const prior=[]
  for(let i=0;i<44;i++){
   const st=read68(...old,prior)
   if(st.done)break
   const choices=st.row.choices.map(c=>c[0])
   const ev=['lining','original',file==='refund'?'meter':'seat','perry','give',file==='strike'?'listen':'play',file,'long']
   prior.push(choices.find(id=>ev.includes(id))??choices[0])
  }
  const st=read69(...old,prior,[])
  assert.equal(st.coat69.file,file)
  assert.equal(st.place,'pickup69')
  next.add(st.row.text)
 }
 assert.equal(next.size,5)
})
