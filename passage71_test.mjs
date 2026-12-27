import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeShops64} from './shops64.mjs'
import {reset64,clear64,walk64,traffic64,flow64} from './drive64.mjs'
import {makeTowers65} from './towers65.mjs'
import {makeGate65} from './gate65.mjs'
import {makeQuay65} from './quay65.mjs'
import {stepLift65,floors65,request65} from './lifts65.mjs'
import {makeRepair70} from './repair70.mjs'
import {district70} from './district70.mjs'
import {addresses70} from './tenant70.mjs'
import {freshTransit,cab,inCab,here,validTransit,stepTransit,travelPlan,advance,elevation,makeMaps65,clearRecorder71} from './passage71.mjs'

function getMaps(){
 // Build the same collision sources as the actual game. Only the canvas
 // texture painter needs a DOM stub in a Node process.
 const old=globalThis.document
 const ctx=new Proxy({measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]||(()=>ctx)})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 let street
 try{
  street=district70(new T.Scene(),opts=>makeShops64({...opts,bakery:true}),true)
 }finally{
  if(old===undefined)delete globalThis.document
  else globalThis.document=old
 }
 const towers=makeTowers65(),quay=makeQuay65(),gate=makeGate65(),repair=makeRepair70()
 street.solids.push([96.48,97.52,10.76,11.44],[-53.58,-52.42,-11.46,-10.63])
 repair.solids.push([97.95,98.45,17.41,17.87],[99.9,100.4,17.3,17.75])
 const maps=makeMaps65(street.solids,towers.solids,[...gate.solids,...quay.solids,[186,194,-23.1,-14.5]],repair.solids)
 for(const asset of [towers,quay,gate,repair])asset.dispose()
 return maps
}
const maps=getMaps(),car={...reset64(2),x:97,quay:true}
const recorder=['Recorder',17,1.45,2]
const point=(x,z)=>({x,z,a:0})
const valid=(tr,h)=>validTransit(tr,h,maps,car)
const roundTrip=data=>JSON.parse(JSON.stringify(data))
function landing(level,side){
 const tr=freshTransit()
 if(level){
  const c=cab(tr,side)
  assert.ok(request65(c,level))
  stepLift65(c,15)
  tr.level=level
 }
 return tr
}

function journey(origin,dest,{dt=.05,cars=[],weather=0,reload=false}={}){
 const [name,X,Z,L=0]=origin,[target,x,z,l=0]=dest
 const label=name+' to '+target
 let tr=landing(L,Math.sign(Z)),h=point(X,Z),steps=travelPlan(tr,h,x,z,l)
 assert.ok(valid(tr,h),'invalid origin '+label)
 const phases=new Set(),seen=new Set()
 let frames=0,metres=0
 while((steps.length||tr.riding)&&frames++<Math.ceil(158/dt)){
  const ox=h.x,oz=h.z,y=elevation(tr),side=tr.riding
  stepTransit(tr,dt)
  assert.equal(advance(tr,h,steps,dt,maps,[car,...cars]),undefined,label+' at '+[tr.level,h.x,h.z])
  if(cars.length)flow64(cars,dt,car,tr.level||tr.riding?null:h,weather)
  assert.ok(valid(tr,h),'invalid step '+label+' at '+[tr.level,h.x,h.z])
  const travel=Math.hypot(h.x-ox,h.z-oz)
  metres+=travel
  assert.ok(travel<=4.251*dt,'walking speed '+label)
  assert.ok(Math.abs(y-elevation(tr))<=3.601*dt,'cab speed '+label)
  if(side&&!tr.riding)assert.ok(inCab(h,side)&&here(tr,side))
  if(h.z<0&&oz>0||h.z>0&&oz<0)assert.equal(tr.level,2,'street crossing '+label)
  if(tr.riding){
   assert.equal(travel,0)
   const phase=cab(tr,tr.riding).phase
   phases.add(phase)
   const key=tr.riding+' '+phase
   if(reload&&!seen.has(key)){
    seen.add(key)
    ;[tr,h]=roundTrip([tr,h])
    assert.ok(valid(tr,h))
    // The DOM controller loses its walk queue on reload. Replan while
    // still aboard, as well as after walking off at the next landing.
    steps=travelPlan(tr,h,x,z,l)
   }
  }
 }
 assert.ok(!steps.length&&!tr.riding,'guide stalled '+label)
 assert.equal(tr.level,l)
 assert.ok(Math.hypot(h.x-x,h.z-z)<.56,'wrong stop '+label)
 return {frames,phases,metres}
}

test('Reach both sides of the recorder from the six tower rooms, exhibits, shops, quays and street',()=>{
 const rooms=['mail','exchange','radio','flat','hearing','penthouse']
 const stops=[...rooms,...rooms.map(k=>k+'Prop'),'office','pad','post','counter','pressProp','gannet','pearlProp',
  'hemProp','havenProp','lampProp','lockerProp','soleProp','bootProp','grace70','anna70']
 const points=[...stops.map(k=>addresses70[k]),['East Steps entrance',94.4,10],['Salt pavement',17,-9],['North pavement',17,9]]
 let frames=0
 for(const place of points){
  for(const [origin,dest] of [[place,recorder],[recorder,place]]){
   const trip=journey(origin,dest,{reload:true})
   frames+=trip.frames
   if(place[3]===2){
    assert.equal(trip.phases.size,0,'unexpected lift request')
    assert.ok(trip.metres<21,'overshot deck stop at '+place[0])
   }else assert.deepEqual(trip.phases,new Set(['closing','moving','opening']))
  }
 }
 console.log(points.length*2,'recorder journeys,',frames,'collision and save checks')
})

test('Cross-bank routes survive reloads aboard both cars without leaving the deck',()=>{
 for(const [a,b] of [['mail','penthouse'],['penthouse','radio'],['radio','flatProp'],['flatProp','mailProp']]){
  const trip=journey(addresses70[a],addresses70[b],{dt:1/80,reload:true})
  assert.deepEqual(trip.phases,new Set(['closing','moving','opening']))
 }
})

test('Both sides of the street reach the bridge above live traffic in each weather',()=>{
 for(let weather=0;weather<3;weather++){
  for(const k of ['office','pad','anna70','lockerProp']){
   journey(addresses70[k],recorder,{weather,cars:traffic64(true),dt:1/40})
   journey(recorder,addresses70[k],{weather,cars:traffic64(true),dt:1/40})
  }
 }
})

test('Walk up to the metal housing, retreat and cross past it without a floor change',()=>{
 const tr=landing(2,-1),h=point(17,1.45)
 const walk=(f,r,n)=>{
  for(let i=0;i<n;i++){
   walk64(h,1/80,f,r,true,maps(tr),[])
   assert.ok(valid(tr,h))
  }
 }
 walk(1,0,45)
 assert.ok(h.x>17.85&&h.x<17.916)
 walk(-1,0,12)
 walk(0,-1,260)
 assert.ok(h.z<-14.8)
 walk(0,1,490)
 assert.ok(h.z>16)
})

test('An old save leaning on the rail moves only far enough to clear the recorder',()=>{
 const tr=landing(2,1)
 const h=point(18.16,1.45)
 const raw={walk:h,transit:tr,room:['go'],sky:2}
 assert.ok(!valid(tr,h))
 const migrated=clearRecorder71(raw)
 assert.ok(valid(tr,migrated.walk))
 assert.equal(migrated.walk.a,h.a)
 assert.equal(migrated.walk.z,h.z)
 assert.ok(migrated.walk.x>17.9&&migrated.walk.x<17.915)
 assert.equal(h.x,18.16)
 assert.equal(migrated.room,raw.room)
 assert.equal(clearRecorder71(migrated),migrated)
 for(const patch of [{transit:freshTransit()},{walk:point(18.161,1.45)},{walk:point(17,1.45)},
  {walk:point(18,6)},{walk:null},{walk:point('18',1.45)},{walk:point(18,NaN)}]){
  const old={...raw,...patch}
  assert.equal(clearRecorder71(old),old)
 }
 assert.ok(!valid(tr,point(18.161,1.45)))
})

test('Riders leave an interrupted ride only once the doors are fully open',()=>{
 for(const side of [-1,1]){
  const tr=landing(3,side),h=point(17,20*side)
  tr.riding=side
  assert.ok(request65(cab(tr,side),2))
  assert.ok(valid(tr,h))
  const steps=[]
  for(let n=0;n<500&&tr.riding;n++){
   stepTransit(tr,.025)
   if(cab(tr,side).phase==='opening'){
    assert.ok(!valid({...tr,level:2},h))
    assert.ok(!valid(tr,point(17,-20*side)))
    assert.ok(!valid(tr,point('17',20*side)))
   }
   assert.ok(valid(tr,h))
   assert.equal(advance(tr,h,steps,.025,maps,[car]),undefined)
  }
  assert.equal(tr.riding,0)
  assert.equal(tr.level,2)
  assert.equal(elevation(tr),floors65[2])
  assert.ok(clear64(h.x,h.z,maps(tr),[]))
  assert.ok(!clear64(h.x,-h.z,maps(tr),[]))
  const path=travelPlan(tr,h,17,1.45,2)
  for(let i=0;i<400&&path.length;i++)assert.equal(advance(tr,h,path,.025,maps,[car]),undefined)
  assert.ok(!path.length&&Math.abs(h.z-1.45)<.56)
 }
})
