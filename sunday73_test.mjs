import {test} from 'node:test'
import assert from 'node:assert/strict'
import {read73,meet73,choose73,directStart73,destination73,available73} from './sunday73.mjs'
import {freshTransit,validTransit,makeMaps65,migrateWalk73} from './passage73.mjs'
import {makeTowers65} from './towers65.mjs'
import {reset64} from './drive64.mjs'

const {data,bell,air,meal,coat,run,room,seat}=directStart73()
const base=[data,bell,air,meal,coat,run,room,seat]
const at=log=>read73(...base,log)

test('A finished Window Seat file keeps the case on hold until a real visit',()=>{
 const offer=at([])
 assert.equal(offer.place,'marnie71')
 assert.equal(offer.window73.file,'amend')
 assert.ok(at(['later']).done)
 assert.equal(at(['later','take']),null)
 assert.equal(at(['take','turn']),null)
 assert.equal(at(['take',null]),null)
 assert.equal(at(['take',{}]),null)
 assert.equal(at(['go']),null)
 assert.equal(read73(...base.slice(0,-1),[],['take']),null)
 assert.equal(read73(...base,null),null)
 assert.equal(at(['take']).place,'tray72')
 assert.ok(!at(['take']).shift73)
})

function play(selection,verify=true){
 const history=['take'],stops=[],prompts=[],samples=[]
 for(let n=0;n<=58;n++){
  const current=at(history)
  assert.ok(current)
  if(current.done){
   assert.equal(current.chapter,'Two Towels')
   assert.equal(current.shift73.decision,current.duty73.decision)
   assert.equal(current.result.action,current.after73)
   assert.ok(current.notes.length>2)
   assert.deepEqual(at(JSON.parse(JSON.stringify(history))).result,current.result)
   assert.equal(at([...history,'go']),null)
   return {current,history,stops,prompts,samples}
  }
  const site=current.place
  if(stops.at(-1)!==site)stops.push(site)
  const [,x,z,l]=destination73(site)
  const s={walk:{x,z,a:0},transit:{...freshTransit(),level:l},pilot:false,flight:{docked:'home'}}
  const ids=available73(current).map(([id])=>id)
  const key=selection.find(k=>ids.includes(k))||ids[0]
  if(ids.length>1)prompts.push(ids)
  assert.ok(current.row.actor&&current.row.text&&current.row.site===site)
  if(current.row.clock73)samples.push([...history])
  if(verify){
   for(const bad of [{...s,walk:null},{...s,walk:{x:x+1.09,z}},{...s,pilot:true},{...s,transit:{level:l,riding:1}},{...s,transit:{level:(l+1)%4,riding:0}},{...s,flight:{docked:'wind'}}]){
    assert.equal(meet73(current,bad),false)
   }
   const length=history.length
   assert.equal(choose73(...base,history,'not-a-choice',s),false)
   assert.equal(history.length,length)
   assert.ok(choose73(...base,history,key,s))
  }else history.push(key)
 }
 throw Error('Non-terminating branch')
}

test('Exposure, trust, time slots and unbroken promises shape the pier and late shift',()=>{
 const sealed=play(['promise','cot','offer','tap','no','private','tell','sealed','return','bench'])
 assert.ok(sealed.stops.includes('pier73'))
 assert.equal(sealed.prompts.find(k=>k.includes('page')).includes('turn'),false)
 assert.equal(sealed.current.result.action,'bench')
 assert.ok(!sealed.prompts.at(-1).includes('lane'))
 const booked=play(['ask','piano','offer','tap','yes','share','sit','look','turn','holdTicket','book'])
 assert.deepEqual(booked.stops,['tray72','piano72','cot72','tray72','nell73','pier73','return73'])
 assert.equal(booked.samples.length,1)
 assert.equal(booked.current.result.ticket,'holdTicket')
 assert.equal(booked.current.result.action,'book')
 assert.equal(at([...booked.samples[0],'book']),null)
 const wire=play(['clock','pair','back','yes','sealed','wire','privateLine','lane'])
 assert.ok(wire.stops.includes('line73'))
 assert.equal(wire.current.result.action,'lane')
 const company=play(['clock','pair','back','yes','sealed','wire','company','space'])
 assert.ok(!company.prompts.at(-1).includes('lane'))
 assert.notDeepEqual(wire.current.notes,company.current.notes)
 const local=play(['ask','pair','private','sit','here','time','trade'])
 assert.ok(!local.stops.includes('pier73'))
 assert.equal(local.current.result.action,'trade')
 assert.equal(local.current.result.delivery,'time')
 const methods=new Set(),ends=new Set()
 for(const d of ['private','share'])for(const goal of ['turn','return','wire','page','plain','time']){
  for(const key of ['space','bench','lane','trade','book']){
   const {current:c}=play(['ask','pair','tap','yes',d,goal==='time'||goal==='plain'?'here':'look',goal,key==='book'?'holdTicket':'loose','privateLine',key],false)
   methods.add(c.result.delivery);ends.add(c.result.action)
  }
 }
 assert.equal(methods.size,6)
 assert.equal(ends.size,5)
})

test('Legacy service aisle saves are nudged clear of both new actor footprints only',()=>{
 const towers=makeTowers65()
 try{
  const maps=makeMaps65([],towers.solids,[]),car=reset64()
  for(const [level,x] of [[2,20.35],[3,13.7]]){
   const transit={...freshTransit(),level},walk={x,z:17.63,a:0}
   const raw={format:'ebb.market.71',transit,walk}
   assert.equal(validTransit(transit,walk,maps,car),false)
   const moved=migrateWalk73(raw)
   assert.ok(validTransit(transit,moved.walk,maps,car))
   assert.equal(walk.x,x)
   assert.equal(migrateWalk73(moved),moved)
   assert.equal(migrateWalk73({...raw,transit:{...transit,riding:1}}).walk,walk)
  }
 }finally{towers.dispose()}
})

import {favour73,revisit73} from './after73.mjs'
test('An hour later, all three rooms remember the player without amending a filed case',()=>{
 const shots=new Set()
 for(const list of [
  ['ask','pair','tap','yes','share','look','turn','holdTicket','book'],
  ['ask','pair','tap','yes','share','look','turn','punch','lane'],
  ['ask','pair','tap','yes','share','look','turn','loose','bench'],
  ['ask','pair','tap','yes','private','here','plain','trade'],
  ['ask','pair','tap','yes','share','sealed','page','space']
 ]){
  const {current,history}=play(list,false)
  assert.equal(current.after73,list.at(-1))
  const before=JSON.stringify(current)
  for(const key of ['tray72','cot72','piano72']){
   const line=revisit73(current,key)
   assert.ok(line.includes('\n\n')&&!line.includes('undefined'))
   assert.equal(line,revisit73(at(history),key))
   if(key==='tray72')shots.add(line)
  }
  assert.equal(JSON.stringify(current),before)
  assert.equal(revisit73(at(history.slice(0,-1)),'tray72'),'')
 }
 assert.equal(shots.size,Object.keys(favour73).length)
})
