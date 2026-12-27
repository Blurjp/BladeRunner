import test from 'node:test'
import assert from 'node:assert/strict'
import {directStart66,read66,choose66,available66,meet66,places66} from './aircase66.mjs'
import {freshFlight66,boom66,pads66} from './flight66.mjs'
import {cue66,sample66} from './beats66.mjs'

const {data,bell}=directStart66()
function pose(st){
 const [,x,z,level=0,pad='home']=places66[st.place]
 const pilot=pad==='air'
 const flight=pilot?{...freshFlight66(),docked:null,y:30}:freshFlight66(pad)
 return {pilot,flight,walk:pilot?null:{x,z,a:0},transit:{level,riding:0},car:{variant:2}}
}
test('Dispatch gates the radio by altitude and rejects edited history and cross-pad shortcuts',()=>{
 const air=[]
 for(let n=0;n<6;n++){
  const st=read66(data,bell,air),s=pose(st)
  assert(meet66(st,s))
  if(n===3){
   assert.equal(st.place,'air')
   s.flight.y=24.999
   assert(!meet66(st,s))
   assert(!choose66(data,bell,air,'go',s))
   s.flight.y=25
  }
  assert(choose66(data,bell,air,st.row.choices[0][0],s))
 }
 const st=read66(data,bell,air),s=pose(st)
 assert.equal(st.place,'wind')
 assert(meet66(st,s));s.flight=freshFlight66()
 assert(!meet66(st,s))
 assert(!choose66(data,bell,air,'go',s))
 assert.equal(air.length,6)
 assert.equal(read66(data,bell,['visit']),null)
 assert.equal(read66(data,bell,[...air,1]),null)
 assert.equal(read66(data,bell.slice(0,-1),air),null)
})
test('All decision histories preserve the actual five filings and their two final responses',()=>{
 let forks=0,endings=0
 const files=new Set(),acted=new Set()
 function visit(log){
  let st=read66(data,bell,log)
  while(!st.done){
   assert(places66[st.place]);assert(meet66(st,pose(st)))
   assert(st.row.text?.length>0)
   const choices=available66(st)
   assert(choices.length)
   const cue=cue66(st.row,st)
   acted.add(cue.name)
   for(const t of [0,.5,cue.end+1]){
    const now=sample66(cue,t)
    assert(Object.values(now).every(Number.isFinite))
    if(t>cue.end)assert.equal(now.voice,0)
   }
   if(choices.some(([id])=>id==='deliver')){
    forks++
    const expected=['deliver','delay']
    if(!log.includes('peel')&&log.includes('private'))expected.push('move')
    if(['worn','flat','left','ring'].every(x=>log.includes(x)))expected.push('visit')
    if(['desk','right','cost'].every(x=>log.includes(x)))expected.push('audit')
    assert.deepEqual(choices.map(a=>a[0]),expected)
   }
   if(choices.length>1){
    for(const [id] of choices)visit([...log,id])
    return
   }
   log.push(choices[0][0])
   st=read66(data,bell,log)
  }
  const {file,final,channel,key,first}=st.result
  for(const v of [file,final,channel,key,first])assert(log.includes(v))
  assert.equal(st.place,file==='visit'?'court':'garage')
  assert.equal(read66(data,bell,[...log,'go']),null)
  assert.deepEqual(read66(data,bell,JSON.parse(JSON.stringify(log))).result,st.result)
  files.add(file);endings++
 }
 visit([])
 assert.equal(forks,432);assert.equal(files.size,5);assert.equal(acted.size,6)
 assert.equal(endings,2*(432*2+72+12+24))
})
test('Boom clears a tower beside an apron and stays at full length looking into open air',()=>{
 for(const k of ['wind','court','light']){
  const f=freshFlight66(k),p=pads66[k]
  const wall=boom66(f,p.x+13,p.y+5,p.z)
  assert(wall.ratio<.8&&wall.ratio>.5&&wall.x<p.x+9)
  assert.equal(boom66(f,p.x,p.y+5,p.z+13).ratio,1)
  f.y=90
  assert.equal(boom66(f,p.x+13,95,p.z).ratio,1)
 }
})
