import test from 'node:test'
import assert from 'node:assert/strict'
import {board63Game,choose63,step63,ticket63,rolling63} from './coach63.mjs'
import {reset64} from './drive64.mjs'
import {begin64,readMeter64} from './meter64.mjs'
import {addresses,rooms65,read65,meet65,available65,choose65,directStart65} from './bell65.mjs'

const clone=x=>JSON.parse(JSON.stringify(x))
const options=(s,v=3)=>available65(s,v).map(([id])=>id)
const tr=(level=0,riding=0)=>({level,riding})
function route(id,plan){
 const game=board63Game(id)
 for(let i=0;!game.s.done&&i<120;i++){
  const k=rolling63(game)?0:game.s.row.choices.findIndex(([key])=>plan.includes(key))
  const action=choose63(game,Math.max(0,k))
  assert.notEqual(action,'ignore')
  if(action==='walk')step63(game,10)
 }
 assert(game.s.done)
 return clone(ticket63(game))
}
// Play the preceding chapter with the same position and vehicle checks
// that will apply to the combined story. Route Four tickets are earned.
function waiting(plan,vehicle=3,ticket=null){
 const data=begin64(ticket),car=reset64(vehicle),log=[]
 const wanted=plan.split(' ')
 for(let n=0;n<64;n++){
  const s=read65(data,log)
  if(s.prior){
   assert.equal(s.chapter,'The Second Bell')
   assert.equal(s.place,'mail')
   assert.deepEqual(s.prior,readMeter64(data).result)
   assert.deepEqual(s.notes,readMeter64(data).notes)
   assert.deepEqual(log,[])
   return data
  }
  assert.equal(s.chapter,'Waiting Time')
  assert.equal(read65(data,['go']),null)
  const [,x,z]=addresses[s.place],reader=s.place==='reader'
  const foot=reader?null:{x,z}
  if(reader)Object.assign(car,{x,z})
  const ids=options(s,vehicle),id=ids.find(key=>wanted.includes(key))??ids[0]
  assert(id==='go'||id==='scan'+vehicle||wanted.includes(id))
  const length=data.log.length
  assert.equal(choose65(data,log,id,car,foot,tr(1)),false)
  assert.equal(choose65(data,log,id,car,foot,tr(0,1)),false)
  assert.equal(choose65(data,log,id,car,reader?{x,z}:null,tr()),false)
  if(reader){
   const wrong={...car,variant:(vehicle+1)%6}
   assert.equal(choose65(data,log,id,wrong,null,tr()),false)
   assert.equal(choose65(data,log,id,{...car,v:6},null,tr()),false)
   if(s.vehicle==null)assert.deepEqual(ids,['scan'+vehicle])
   else assert.deepEqual(options(s,wrong.variant),[])
  }
  assert.equal(data.log.length,length)
  assert.equal(choose65(data,log,id,car,foot,tr()),true)
  assert.equal(data.log.length,length+1)
 }
 assert.fail('Missing Waiting Time transition')
}
const start=directStart65()
test('Visible chapter select replays the actual medic, witness, and exemption decisions',()=>{
 const earned=waiting('check garage strip ask offer crew roster perry sit')
 assert.deepEqual(earned,start)
 const m=read65(start,[])
 assert(!m.done)
 assert.equal(m.prior.vehicle,3)
 assert.equal(m.prior.file,'roster')
 assert.equal(m.prior.named,'perry')
 assert.equal(m.prior.witness,true)
 assert.equal(m.prior.rest,true)
 assert.equal(m.prior.meters,17)
 assert.equal(m.prior.last,'sit')
 const separate=directStart65()
 separate.log.pop()
 assert.deepEqual(start,earned)
 assert.equal(read65(separate,[]).chapter,'Waiting Time')
 assert.equal(read65(separate,['go']),null)
})

test('Reject corrupt tickets and malformed, forged, or overlong logs without mutation',()=>{
 for(const bad of [null,[],{...start,v:65},{...start,ticket:ticket63(board63Game(0))},
  {...start,ticket:{case:999}},{...start,log:[...start.log,'go']},
  {...start,log:[...start.log.slice(0,5),'roster']}]){
  assert.equal(read65(bad,[]),null)
  assert.equal(choose65(bad,[],'go',reset64(),{x:13.7,z:15.77},tr(1)),false)
 }
 for(const bad of [null,undefined,'go',{},[null],[0],[{}],['join'],['go',false],
  ['go','go','go','peek','mother'],Array(61).fill('go'),['go','go','go','seal','mother','ivan']]){
  assert.equal(read65(start,bad),null)
 }
 const copy=clone(start)
 const fake=read65(copy,[])
 fake.notes.push('unauthorised note')
 fake.prior.rest=false
 fake.done=true
 assert.deepEqual(read65(copy,[]),read65(start,[]))
})

// Test every visited stage, including repeated visits after an exhibit.
// A correct answer can only be committed in reach and off the moving lift.
function play(data,plan){
 const frozen=clone(data),car=reset64(),log=[],sites=[],scenes=[]
 const decisions=plan.split(' ')
 for(let index=0;index<=60;index++){
  const s=read65(data,log)
  assert.deepEqual(s,read65(clone(data),clone(log)))
  assert.deepEqual(data,frozen)
  if(s.done){
   assert.equal(s.row,null)
   assert.deepEqual(options(s),[])
   assert.equal(meet65(s,car,null,tr()),false)
   assert.equal(choose65(data,log,'go',car,null,tr()),false)
   assert.equal(read65(data,[...log,'go']),null)
   assert.equal(decisions.length,0)
   return {s,log,sites,scenes}
  }
  assert.equal(s.place,s.row.site)
  const [,x,z,level]=addresses[s.place],foot={x,z},loc=tr(level)
  if(sites.at(-1)!==s.place)sites.push(s.place)
  scenes.push({site:s.place,actor:s.row.actor,text:s.row.text})
  const ids=options(s),id=ids[0]==='go'?'go':decisions.shift()
  assert.equal(ids.includes(id),true,s.place+' / '+id+' from '+ids.join(', '))
  assert.equal(meet65(s,car,foot,loc),true)
  assert.equal(meet65(s,car,{x:x+1.619,z},loc),true)
  for(const [h,where] of [[null,loc],[{x:x+1.621,z},loc],[{x,z:-z},loc],[{x:NaN,z},loc],
   [foot,tr((level+1)%4)],[foot,tr(level,1)],[foot,tr(level,-1)]]){
   assert.equal(meet65(s,car,h,where),false)
   assert.equal(choose65(data,log,id,car,h,where),false)
  }
  assert.equal(choose65(data,log,'illegal',car,foot,loc),false)
  assert.equal(log.length,index)
  assert.equal(choose65(data,log,id,car,foot,loc),true)
  assert.equal(log.at(-1),id)
 }
 assert.fail('Story exceeded log limit')
}
const cases=[
 {title:'Perry takes the stand and the family volunteers',plan:'seal son ask wait sheet bridge call ivan leave',intro:/Perry/,greeting:/practis/i},
 {title:'The bridge preserves the crew exemption',plan:'peek mother live sheet push bridge call collective join',intro:/Perry/,greeting:/practis/i},
 {title:'The grounded cars, incorrect replay, and a disclosed dispatch',waiting:'name clinic rubber print protect empty fraud keys',vehicle:1,plan:'peek son push live record quay name replay own leave',intro:/locked/,greeting:/leaving me out/i},
 {title:'Pooled payment and a witness after withholding a finding',waiting:'check garage strip ask protect empty pay keys',vehicle:5,plan:'seal mother wait record ask bridge wait june join',intro:/another night/i,greeting:/leaving me out/i},
 {title:'A public Four call, a signed cup, and a confidential dispatch',waiting:'check clinic strip print offer trace roster nora sit',vehicle:0,ride:[0,['copy','call','deck','stay','lamp']],plan:'peek mother wait record ask quay mask call collective leave',intro:/Nora/,greeting:/cup/},
 {title:'A willing but unnamed witness never gave up his cup',waiting:'check garage strip print offer crew roster nora sit',plan:'seal mother wait sheet push quay name call june leave',intro:/Nora/,greeting:/answer questions/i},
 {title:'Jo carries the letter through both lifts',waiting:'name garage strip ask offer crew roster perry keys',vehicle:3,ride:[2,['voice','call','master']],plan:'seal son ask wait sheet quay mask wait ivan join',intro:/Perry/,greeting:/practis/i}
]
for(const c of cases)test(c.title,()=>{
 const ticket=c.ride?route(...c.ride):null
 const data=c.waiting?waiting(c.waiting,c.vehicle,ticket):clone(start)
 const {s,scenes,sites}=play(data,c.plan)
 const path=c.plan.split(' '),has=id=>path.includes(id)
 const flat=['flat','flatProp'],radio=['radio','radioProp']
 const ordered=has('son')?[...flat,...radio]:[...radio,...flat]
 const end=path.at(-1),file=path.at(-2)
 assert.deepEqual(sites,['mail','mailProp',...ordered,'exchange','exchangeProp',...(has('quay')?['office','pad']:[]),
  'hearing','hearingProp','penthouse','penthouseProp','hearing','exchange',...(end==='leave'?['radio']:[])])
 assert.match(scenes[0].text,c.intro)
 assert.match(scenes[1].text,s.prior.last==='sit'?/light go out/:/slept in the car/)
 assert.match(scenes.filter(o=>o.site==='hearing')[1].text,s.prior.meters===0?/laundry/:s.prior.rest?/rest exemption/:/bed for a patient/)
 assert.match(scenes.find(o=>o.site==='mailProp').text,/twenty seconds/i)
 assert.match(scenes.find(o=>o.site==='exchange').text,c.greeting)
 assert.match(scenes.find(o=>o.site==='hearing').text,has('quay')?/one exhibit/i:/two things/i)
 assert(scenes.some(o=>o.actor===(s.ride?.repair?'Jo':'Eli')))
 assert.equal(s.ride?.repair,c.ride?c.ride[0]===2:undefined)
 assert.equal(s.opened,has('peek'))
 assert.equal(s.public,has('live'))
 assert.equal(s.invited,has('ask'))
 assert.equal(s.disc,has('record'))
 assert.equal(s.quay,has('quay'))
 assert.equal(s.correct,has('call'))
 const testimony={own:'Frances Locke',june:'June Blake',collective:'Nora Arlen',ivan:'Ivan West'}[file]
 assert(scenes.filter(o=>o.site==='hearing').at(-1).actor.startsWith(testimony))
 const priorNotes=readMeter64(data).notes
 assert.deepEqual(s.notes.slice(0,priorNotes.length),priorNotes)
 assert.deepEqual(s.result,{file,record:has('record'),visit:has('quay'),crew:has('name'),trial:has('call'),last:end,
  trust:has('ask')&&has('seal')&&has('wait')&&!has('live'),bed:file!=='own'})
 assert.match(s.notes.at(-2),{own:/sealed/,june:/allowance/,collective:/thirty days/,ivan:/licence/}[file])
 assert.match(s.notes.at(-1),end==='join'?/Exchange/:/studio/)
 if(has('quay')){
  const strip=scenes.find(o=>o.actor==='Dispatch strip')
  assert(strip)
  assert.equal(strip.text.includes('June Blake'),has('name'))
 }
})

// Exhaustively replay two prior states. The signed record, loss of the
// station backup, privacy, and technical answer are independent decisions.
test('Every legal filing and epilogue with and without prior crew evidence',()=>{
 for(const rest of [true,false]){
  const data=rest?start:waiting('name garage strip print protect empty pay sit',2)
  const ends={own:0,june:0,collective:0,ivan:0}
  function explore(log){
   const s=read65(data,log)
   assert(s)
   if(s.done){
    ends[s.result.file]++
    assert.equal(s.result.last,log.findLast(key=>key!=='go'))
    return
   }
   const choices=options(s)
   assert(choices.length&&choices.length===new Set(choices).size)
   if(choices.includes('own')){
    const family=log.includes('ask')&&log.includes('seal')&&!log.includes('live')
    const crew=log.includes('call')&&(log.includes('mask')||rest&&log.includes('bridge')&&log.includes('sheet'))
    assert.deepEqual(choices,['own','june',...(crew?['collective']:[]),...(family?['ivan']:[])])
    for(const id of ['collective','ivan'])if(!choices.includes(id)){
     assert.equal(read65(data,[...log,id]),null)
     const [,x,z,l]=addresses.hearing
     assert.equal(choose65(data,log,id,reset64(),{x,z},tr(l)),false)
    }
   }
   for(const id of choices)explore([...log,id])
  }
  explore([])
  assert.deepEqual(ends,{own:576,june:576,collective:rest?96:64,ivan:72})
 }
})

test('The six paired room and exhibit addresses are distinct within each floor',()=>{
 assert.equal(rooms65.length,6)
 const anchors=new Set()
 for(const [key,,x,side,floor] of rooms65){
  const [,a,z,l]=addresses[key],[,u,v,k]=addresses[key+'Prop']
  assert.equal(a,x)
  assert.equal(Math.sign(v),side)
  assert.equal(Math.sign(z),side)
  assert.equal(l,floor)
  assert.equal(k,floor)
  assert(Math.hypot(a-u,z-v)>3.24)
  anchors.add(side+'/'+floor)
 }
 assert.equal(anchors.size,6)
})
