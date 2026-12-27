import {test} from 'node:test'
import assert from 'node:assert/strict'
import {available70,choose70,destination70,directStart70,meet70,read70,stops70,tenant70} from './tenant70.mjs'
import {read69} from './green69.mjs'
import {takes70} from './takes70.mjs'

const {data,bell,air,meal,coat,run}=directStart70()
const prev=[data,bell,air,meal,coat]
const read=(room,night=run)=>read70(...prev,night,room)
function position(st){
 const [,x,z]=destination70(st.place,{})
 return {walk:{x,z},flight:{docked:'home'},pilot:false,transit:{riding:0,level:0}}
}
function night(file){
 return run.map(id=>({
  pair:file,pay:file==='send'?'guest':'pay',
  scan:file==='escort'?'strip':'scan',part:file==='escort'?'keep':'part'
 })[id]||id)
}

test('Each prior case unlocks a different report. Pending cases stay on their earlier lead',()=>{
 const reports=new Set()
 for(const file of ['pair','stop','escort','together','send']){
  const trip=night(file),st=read([],trip)
  assert.equal(st.place,'grace70')
  assert.equal(st.green70.file,file)
  const old=read69(...prev,trip)
  assert.deepEqual(st.green70,old.result)
  assert.deepEqual(st.notes,old.notes)
  reports.add(st.row.text)
  const pending=trip.slice(0,-1)
  assert.deepEqual(read([],pending),read69(...prev,pending))
  assert.equal(read(['go'],pending),null)
 }
 assert.equal(reports.size,5)
 assert.notEqual(read(['go']).row.text,read(['go'],night('escort')).row.text)
 for(const bad of [null,'go',[false],['hidden'],['tenant'],Array(53).fill('go')])assert.equal(read(bad),null)
})

test('All investigation orders, privacy and evidence gates lead to valid, replayable filings',()=>{
 const files=['porter','empty','audit','tenant','chairs','list'],ends=new Set()
 for(const last of ['escort','pair','stop']){
  const trip=night(last),initial=read([],trip)
  let gates=0
  function visit(log){
   const s={green70:initial.green70,ride:initial.ride,notes:[],heard70:[]}
   const gen=tenant70(s)
   let row=gen.next()
   for(const id of log)row=gen.next(id)
   while(!row.done&&row.value.choices.length===1){
    assert.equal(row.value.choices[0][0],'go')
    log.push('go');row=gen.next('go')
   }
   const has=id=>log.includes(id),trust=has('include')||has('askGrace')&&(has('windowFirst')||last!=='escort')
   if(row.done){
    const replay=read(JSON.parse(JSON.stringify(log)),trip)
    assert.ok(replay.done)
    assert.deepEqual(replay.result,{file:files.find(has),last:log.at(-2),seam:has('draw'),turn:has('turn'),trust})
    assert.ok(replay.key70)
    assert.equal(replay.lace70,has('lace'))
    assert.equal(read([...log,'go'],trip),null)
    assert.equal(meet70(replay,position(replay)),false)
    assert.deepEqual(available70(replay),[])
    ends.add(replay.result.file+'/'+replay.result.last)
    return
   }
   const ids=row.value.choices.map(([id])=>id)
   if(ids.includes('porter')){
    gates++
    const expect=['porter','empty']
    if(has('hold')&&has('draw'))expect.push('audit')
    if(trust)expect.push('tenant')
    if(has('warn')&&(has('turn')||last==='stop'))expect.push('chairs')
    if(has('cut')&&has('ring'))expect.push('list')
    assert.deepEqual(ids,expect)
    for(const id of files)if(!ids.includes(id))assert.equal(read([...log,id],trip),null)
   }
   for(const id of ids)visit([...log,id])
  }
  visit([])
  assert.equal(gates,72)
 }
 assert.equal(ends.size,12)
})

test('Each interaction requires walking to the correct mark on the same floor. Voice lines match their clips',()=>{
 for(const first of ['benchFirst','windowFirst']){
  const room=[],sites=[],voices=[]
  for(let i=0;i<52;i++){
   const st=read(room)
   if(st.done)break
   const p=position(st),ids=available70(st).map(([id])=>id)
   const id=ids.includes(first)?first:ids[0]
   const {site,voice,actor,text}=st.row
   assert.ok(site in stops70&&site===st.place)
   assert.ok(text.trim()&&!/[\u4e00-\u9fff]/.test(text))
   if(sites.at(-1)!==site)sites.push(site)
   if(voice){
    const clip=takes70[voice]
    assert.equal(text,clip.text)
    assert.equal(actor,clip.actor+' Palmer')
    assert.ok(clip.src.startsWith('data:audio/mpeg;base64,')&&clip.env.some(x=>x>0))
    voices.push(voice)
   }
   const before=room.slice()
   for(const change of [{walk:null},{pilot:true},{walk:{...p.walk,z:p.walk.z+1.09}},
     {flight:{docked:'wind'}},{transit:{level:1,riding:0}},{transit:{level:0,riding:1}}]){
    const wrong={...p,...change}
    assert.equal(meet70(st,wrong),false)
    assert.equal(choose70(...prev,run,room,id,wrong),false)
   }
   assert.equal(choose70(...prev,run,room,'invented',p),false)
   assert.deepEqual(room,before)
   assert.ok(choose70(...prev,run,room,id,p))
  }
  assert.deepEqual(sites,['grace70',...(first==='benchFirst'?['soleProp','bootProp']:['bootProp','soleProp']),'anna70','grace70','anna70'])
  assert.ok(read(room).done)
  assert.deepEqual(read(room).heard70,voices)
  assert.deepEqual(voices.sort(),Object.keys(takes70).sort())
 }
})

