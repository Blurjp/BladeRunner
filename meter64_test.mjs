import {test} from 'node:test'
import assert from 'node:assert/strict'
import {board63Game,choose63,step63,ticket63,rolling63} from './coach63.mjs'
import {begin64,readMeter64,choices64,meet64,decide64,sites64,fleet64} from './meter64.mjs'
import {reset64} from './drive64.mjs'

const copy=v=>JSON.parse(JSON.stringify(v))
// Earn the history through the controller, including walks to the right
// seat, timing gates and the alignment puzzle. No injected outcome flags.
function ride(id,plan){
 const g=board63Game(id)
 for(let i=0;!g.s.done&&i<120;i++){
  const k=rolling63(g)?0:g.s.row.choices.findIndex(([key])=>plan.includes(key))
  const action=choose63(g,Math.max(0,k))
  assert.notEqual(action,'ignore')
  if(action==='walk')step63(g,10)
 }
 assert.ok(g.s.done)
 return {ticket:copy(ticket63(g)),result:g.s.result}
}

const histories=[
 ride(0,['copy','call','deck','stay','lamp']),
 ride(1,['copy','write','fold','stay','shade']),
 ride(2,['voice','call','master']),
 ride(3,['copy','write','tear','stay','lamp'])
]

test('Reject unfinished crossings, corrupt tickets and illegal or overlong logs',()=>{
 const ticket=ticket63(board63Game(1))
 assert.equal(begin64(ticket),null)
 for(const data of [null,{...begin64(),ticket},{...begin64(),v:63},
  {...begin64(),ticket:{...histories[0].ticket,case:99}},
  ...[['roster'],['go',null],['scan3'],Array(65).fill('go')].map(log=>({...begin64(),log}))]){
  assert.equal(readMeter64(data),null)
 }
})

// An eligible worker, a working seal and independent evidence are all
// needed for the hearing. Each route withholds a different prerequisite.
const paths=[
 [null,0,'name garage rubber print offer empty fraud keys'],
 [0,1,'check clinic strip print offer trace roster nora sit'],
 [1,2,'name garage strip ask offer triangle roster perry keys'],
 [2,3,'check clinic strip print offer crew roster perry sit'],
 [3,4,'name garage rubber print offer trace pay keys'],
 [1,5,'check clinic strip ask protect triangle pay sit'],
 [null,3,'name garage strip ask protect crew pay keys'],
 [null,0,'check garage strip print offer empty fraud sit']
]
for(const [prior,vehicle,plan] of paths)test(fleet64[vehicle]+' / '+plan,()=>{
 const history=histories[prior],r=history?.result
 const data=begin64(history?.ticket)
 const [signed,first,seal,list,offer,evidence,file]=plan.split(' ')
 const witness=offer==='offer'&&!r?.publicCall
 const choices=plan.split(' '),last=choices.at(-1),named=file==='roster'?choices.at(-2):null
 const sites=[],actors=[]
 const car=reset64(vehicle)
 let s=readMeter64(data)
 assert.deepEqual(s.ride,r??null)
 for(let i=0;!s.done&&i<64;i++){
  const {site,actor}=s.row,[,x,z]=sites64[site]
  if(sites.at(-1)!==site)sites.push(site)
  actors.push(actor)
  const atScale=site==='reader',walk=atScale?null:{x,z}
  if(atScale)Object.assign(car,{x,z})
  const ids=choices64(s,vehicle).map(([key])=>key)
  assert.ok(meet64(s,car,walk))
  const key=ids.find(id=>choices.includes(id))??ids[0]
  const length=data.log.length
  assert.equal(decide64(data,key,car,atScale?{x,z}:null),false)
  assert.equal(decide64(data,key,car,{x:0,z:0}),false)
  assert.equal(decide64(data,'invalid',car,walk),false)
  if(atScale){
   const wrong=(vehicle+1)%fleet64.length
   assert.equal(decide64(data,key,{...car,v:2},null),false)
   assert.equal(decide64(data,key,{...car,variant:wrong},null),false)
   if(s.vehicle==null)assert.deepEqual(ids,['scan'+vehicle])
   else assert.deepEqual(choices64(s,wrong),[])
  }
  if(ids.includes('empty')){
   assert.equal(ids.includes('triangle'),!!r?.emptyPaidSeat)
   assert.equal(ids.includes('trace'),!!r?.hasTracing)
   assert.equal(ids.includes('crew'),vehicle===3)
  }
  if(ids.includes('fraud')){
   assert.equal(ids.includes('roster'),(witness||list==='print')&&seal==='strip'&&evidence!=='empty')
   if(!ids.includes('roster'))assert.equal(readMeter64({...data,log:[...data.log,'roster']}),null)
  }
  if(ids.includes('perry')||ids.includes('nora')){
   assert.equal(ids.includes('perry'),witness)
   assert.equal(ids.includes('nora'),list==='print')
  }
  assert.equal(data.log.length,length)
  assert.ok(decide64(data,key,car,walk),site+' / '+key)
  s=readMeter64(copy(data))
  assert.deepEqual(s,readMeter64(data))
 }
 assert.ok(s.done)
 assert.deepEqual(sites,['desk',first,first==='garage'?'clinic':'garage','diner','reader','post','wash'])
 assert.equal(actors.some(a=>a.endsWith(' · call')),!!r?.lastLight)
 if(r?.lastLight)assert.ok(actors.includes(r.visitor==='vivian'?'Vivian · call':'Graham · call'))
 assert.ok(actors.includes(r?.repair?'Jo':'Eli'))
 const meters=file==='fraud'?0:seal==='strip'?17:16
 const expected={file,named,meters,witness,signed:signed==='name',route:r?.route??null,
  secondSeat:evidence==='triangle',rest:evidence==='crew',last,vehicle}
 for(const [k,v] of Object.entries(expected))assert.equal(s.result[k],v,k)
 assert.equal(s.test,evidence)
 assert.ok(s.notes.length>=6&&s.notes.every(Boolean))
 assert.deepEqual(choices64(s,vehicle),[])
 assert.equal(decide64(data,'go',car,null),false)
 assert.equal(readMeter64({...data,log:[...data.log,'go']}),null)
})
