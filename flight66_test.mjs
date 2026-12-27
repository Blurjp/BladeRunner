import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pads66,freshFlight66,validFlight66,fly66,setCourse66,nearest66,clearance66} from './flight66.mjs'

import * as T from 'three'
import {makeShops64} from './shops64.mjs'
import {district64} from './district64.mjs'
import {makeQuay65} from './quay65.mjs'
import {makeGate65} from './gate65.mjs'
import {makeTowers65} from './towers65.mjs'
import {makeSkyports66} from './skyports66.mjs'
function cityBounds(){
 const old=globalThis.document
 const ctx=new Proxy({measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]||(()=>ctx)})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 let street
 try{street=district64(new T.Scene(),makeShops64,true).street}
 finally{if(old===undefined)delete globalThis.document;else globalThis.document=old}
 const boxes=[],m=new T.Matrix4()
 for(const asset of [{root:street},makeTowers65(),makeGate65(),makeQuay65(),makeSkyports66()]){
  asset.root.updateMatrixWorld(true)
  asset.root.traverse(o=>{
   if(!o.isInstancedMesh)return
   o.geometry.computeBoundingBox()
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
    const {min:l,max:r}=o.geometry.boundingBox.clone().applyMatrix4(m)
    if(r.y<.16)continue
    boxes.push([l.x-4.05,r.x+4.05,l.z-4.05,r.z+4.05,l.y-3.6,r.y])
   }
  })
  asset.dispose?.()
 }
 return boxes
}

const ids=Object.keys(pads66)
const inFlight=(x,y,z,a=0)=>({...freshFlight66(),x,y,z,a,docked:null})
const clone=f=>JSON.parse(JSON.stringify(f))
function travel(f,to,dt,sky,clean=true){
 assert(setCourse66(f,to))
 let scenic=false,canal=false
 for(let i=0;i<62/dt;i++){
  const {x,y,z}=f,evt=fly66(f,dt,{},sky)
  assert(validFlight66(f),JSON.stringify(f))
  assert(Math.hypot(f.x-x,f.z-z)<=32*dt+.023,'Lateral displacement')
  assert(Math.abs(f.y-y)<=17*dt+.018,'Vertical displacement')
  if(evt==='landed'){
   assert.equal(f.docked,to)
   assert.equal(nearest66(f),to)
   assert.deepEqual(clearance66(f),{key:to,distance:0,height:0})
   assert.deepEqual(f,freshFlight66(to))
   return {scenic,canal}
  }
  if(clean)assert.equal(evt,'','Unexpected '+evt+' at '+JSON.stringify(f))
  assert.equal(f.assist,to)
  if(Math.abs(f.z)>26&&Math.abs(f.z)<64){
   assert(f.x>=128);canal=true
  }
  if(Math.abs(f.z)<2&&Math.abs(f.x-122)<2&&f.y<36)scenic=true
 }
 assert.fail('Did not dock at '+to+' from '+JSON.stringify(f))
}

test('All 12 pad pairs in rain, fog and dawn clear the lock and arrive on the correct deck',()=>{
 for(const from of ids)for(const to of ids)if(from!==to){
  for(const sky of [0,1,2]){
   const result=travel(freshFlight66(from),to,[1/60,1/16,.16][sky],sky)
   if(from==='home')assert.ok(result.scenic)
   if(from==='home'||to==='home'||Math.sign(pads66[to].z)!==Math.sign(pads66[from].z))assert.ok(result.canal)
  }
 }
})
test('A saved crossing resumes exactly, including angular momentum and braking leg',()=>{
 const f=freshFlight66('court')
 assert(setCourse66(f,'wind'))
 for(let i=0;i<144;i++)fly66(f,.122)
 const copy=clone(f)
 assert(validFlight66(copy)&&!copy.docked)
 for(let i=0;i<300;i++){
  const dt=[1/24,.1,.16][i%3]
  assert.equal(fly66(f,dt),fly66(copy,dt))
  assert.deepEqual(f,copy)
 }
 assert.equal(copy.docked,'wind')
})
test('Pilot inputs and brake cancel guidance, and a new course can start from the interrupted pose',()=>{
 for(const key of ['forward','turn','rise','strafe','brake']){
  const f=freshFlight66('home')
  setCourse66(f,'court')
  for(let i=0;i<85;i++)fly66(f,.1)
  assert.equal(f.assist,'court')
  fly66(f,.08,{[key]:1})
  assert.equal(f.assist,null)
  assert.equal(f.leg,0)
  travel(f,'light',.14,2,false)
 }
})
test('Manual vertical departure, hover, strafe and smooth downward capture at all four decks',()=>{
 for(const id of ids){
  const f=freshFlight66(id),p=pads66[id]
  assert.equal(fly66(f,.1,{forward:1}),'takeoff')
  for(let n=0;n<130;n++)fly66(f,.05)
  assert.equal(f.launch,null)
  assert.equal(f.vy,0)
  assert.ok(f.y>p.y+4.3)
  for(let n=0;n<8;n++)fly66(f,.05,{strafe:1})
  for(let n=0;n<8;n++)fly66(f,.05,{brake:true})
  assert(f.x-p.x>1&&f.x-p.x<2&&f.vx===0)
  for(let n=0;n<145&&!f.docked;n++){
   const before=clone(f)
   const e=fly66(f,.05,{rise:-1})
   assert.notEqual(e,'impact')
   if(e==='landed'){
    assert.ok(Math.abs(before.y-p.y)<.06)
    assert.ok(Math.hypot(before.x-p.x,before.z-p.z)<.05)
   }
  }
  assert.deepEqual(f,freshFlight66(id))
 }
 const off=inFlight(190+3,5,-18.8)
 for(let n=0;n<125;n++)fly66(off,.05,{rise:-1})
 assert.equal(off.docked,null,'Off-centre touchdown must not register')
})
test('Heading, angular easing, weather-dependent speed and actual emergency braking',()=>{
 const flights=[0,1,2].map(sky=>{
  const f=inFlight(-90,26,0,Math.PI/2)
  for(let i=0;i<40;i++)assert.equal(fly66(f,.1,{forward:1},sky),'')
  assert.ok(f.x>-50&&Math.abs(f.z)<.001)
  return f
 })
 assert(flights[1].vx<flights[0].vx&&flights[0].vx<flights[2].vx)
 const f=flights[2],start=f.x
 for(let i=0;i<20;i++)fly66(f,.1,{brake:1})
 assert.ok(f.x>start+17&&f.x<start+23)
 assert.equal(f.vx,0)
 const turn=inFlight(-40,40,0)
 fly66(turn,.3,{turn:1,forward:1})
 assert(turn.a>0&&turn.vx>0&&turn.vz<0&&turn.roll<0)
})
test('Swept contact prevents tunnelling through building rows, the bridge and the edge of the world',()=>{
 for(const [f,key,edge,event] of [
  [{...inFlight(0,33,0),vz:31},'z',5.45,'impact'],
  [{...inFlight(147,77,40),vx:-31},'x',128,'impact'],
  [{...inFlight(20,24,0),vy:-16},'y',20.32,'impact'],
  [{...inFlight(182,112,-10),vy:16},'y',117,'boundary'],
  [{...inFlight(-102,80,0),vx:-30},'x',-113,'boundary']
 ]){
  const d=f[key]-edge
  assert.equal(fly66(f,1),event)
  assert.ok(validFlight66(f)&&d*(f[key]-edge)>=0,JSON.stringify(f))
 }
})
test('Course recovery from seeded arbitrary legal poses and velocities, including after impact',()=>{
 let seed=0x529719
 const random=()=>((seed=seed*1664525+1013904223>>>0)/2**32)
 for(let i=0;i<154;i++){
  let f
  do{
   f=inFlight(-113+350*random(),.166+116.834*random(),-150+300*random(),6.28*random()-3.14)
   if(i%2)Object.assign(f,{vx:random()*40-20,vz:random()*40-20,vy:random()*28-14,
    roll:random()-.5,pitch:.2-random()*.4,omega:random()*4-2})
  }while(!validFlight66(f))
  travel(f,ids[i%4],.122,i%3,i%2===0)
 }
})
test('Bad coordinates, impossible states, unknown ports and nonpositive clocks are rejected',()=>{
 const f=freshFlight66()
 for(const changes of [
  {x:NaN},{z:-Infinity},{y:123},{x:190.1},{vx:.0001},{assist:'court'},{leg:1},
  {roll:99},{omega:5},{docked:'constructor'},{pitch:null},{docked:null,vy:-32},{docked:null,x:20,z:30,y:95},
  {docked:null,assist:'light',leg:7},{docked:null,x:244},{docked:null,y:-2}
 ])assert.equal(validFlight66({...f,...changes}),false)
 assert.equal(setCourse66(f,'__proto__'),false)
 assert.equal(setCourse66(f,'home'),false)
 for(const dt of [0,-1,NaN,Infinity])assert.equal(fly66(f,dt,{forward:1}),'')
 assert.deepEqual(f,freshFlight66())
})
test('Actual installed geometry clears all vertical approaches, the pressure lock, market run and east channel',()=>{
 const bounds=cityBounds()
 assert(bounds.length>19000)
 for(const [l,r,b,t,,height] of bounds){
  for(const p of Object.values(pads66)){
   if(l<p.x&&p.x<r&&b<p.z&&p.z<t)assert.ok(height<=p.y+.02,p.name+' approach')
  }
  if(l<222&&r>-95&&b<0&&t>0)assert.ok(height<=24,'Market run')
  if(l<237&&r>128)assert.ok(height<66,'Shipping channel')
  if(l<191&&r>119&&b<1&&t>-19)assert.ok(height<30,'Pressure lock')
 }
})
