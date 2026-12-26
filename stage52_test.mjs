import assert from 'node:assert/strict'
import * as T from 'three'
import {stage52} from './stage52.js'
import {stage51} from './stage51.js'
import {embark51} from './crossing51.mjs'
import {rooms52,shaft52,firstLift52,liftY52} from './gallery52.js'
import {firstExchange52} from './exchange52.js'
import {rideWalk52,stepWalk52} from './walk52.mjs'
import {testGlow52} from './signal52.mjs'

const w=embark51(1),s=stage52(),old=stage51()
const q={pulse:0,mute:true,clock:.17,speaking:false,paused:false}
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,[a,b].join(' / '))
const counters={original:0,trip:0,cuts:0}
const find=name=>s.scene.getObjectByName(name)
const world=o=>o.getWorldPosition(new T.Vector3())
const before=new Set(),freed=new Set()
for(const name of ['West Pier / night service','West Pier / trunk exchange','Eddie Bell','West Pier / Exchange']){
 find(name).traverse(o=>{
  if(!o.isMesh&&!o.isSprite)return
  if(o.isInstancedMesh)before.add(o)
  if(!o.isSprite)before.add(o.geometry)
  before.add(o.material)
  if(o.material.map)before.add(o.material.map)
 })
}
for(const o of before)o.addEventListener('dispose',()=>freed.add(o))
function frame(expect){
 const env=JSON.stringify(w)
 s.step(w,q,.08,0)
 assert.equal(JSON.stringify(w),env)
 assert(s.c.position.toArray().every(Number.isFinite))
 assert(s.c.projectionMatrix.elements.every(Number.isFinite))
 if(expect)assert.equal(s.c.userData.shot,expect)
}
function original(){
 frame();old.step(w,q,.08,0)
 near(old.c.position.distanceTo(s.c.position),0)
 near(Math.abs(old.c.quaternion.dot(s.c.quaternion)),1)
 near(old.c.fov,s.c.fov)
 counters.original++
}
original()
w.p={area:'boat',x:2.16,z:.14,yaw:-Math.PI/2};w.seated=true
for(const v of [0,1,2]){w.view=v;original()}
w.seated=false;w.view=0
Object.assign(w.b,{x:1464.3,dock:'west'})
for(const [x,z] of [[1461.5,6],[1461.5,13],[1461.5,15],[1473,16.9]]){
 w.p={area:'west',x,z,yaw:0};original()
}
old.dispose()
w.lift52=firstLift52();w.desk52=firstExchange52()
w.p={area:'west',...shaft52,yaw:Math.PI}
for(const to of [1,2,0]){
 assert(rideWalk52(w,to))
 for(let j=0;w.lift52.ride;j++){
  assert(j<120)
  w.p.yaw=j*.37%(Math.PI*2)-Math.PI
  w.pitch=j%2?-.88:.65
  stepWalk52(w,.1);frame('car')
  const y=liftY52(w.lift52)
  near(find('Lift / moving car').position.y,y)
  assert(s.c.position.y<y+2.26&&s.c.position.y>=y+1.22)
  assert(Math.abs(s.c.position.x-shaft52.x)<=1.03)
  assert(Math.abs(s.c.position.z-shaft52.z)<=1.08)
  counters.trip++
 }
 assert.equal(w.p.level,to)
}
w.pitch=-.081
const stand=id=>{
 const {x,z,yaw,level}=rooms52[id]
 w.p={area:'west',x,z,yaw,level};w.lift52={...firstLift52(),level,target:level}
}
for(const [place,beat,shot] of [
 ['shop','slip','slip'],['shop','stem','stem'],['shop','dated','slip'],['shop','plant','glass'],
 ['shop','keep','counter'],['shop','nell','phone'],['eddie','wife','hands'],['eddie','jack','socket'],
 ['eddie','draw','pencil'],['eddie','key','hands'],['eddie','talk','eddie'],['roof','rooftest','repeater'],
 ['roof','start','skyline'],['console','await','board / patch'],
 ['roof','habit','footprints'],['roof','birds','windows'],['roof','trees','windows'],['roof','motors','aerial']]){
 stand(place)
 w.x52={place,at:beat};w.talk=true
 q.line52={actor:place==='eddie'?73:68,text:'Testing',emotion:'quiet'}
 frame(shot);counters.cuts++
}
stand('console')
w.x52={place:'console',at:'patch'};q.line52=null
for(const focus of ['wide','cabinet','bay','extension','line','record']){
 q.focus52=focus
 frame('board / '+(focus==='line'?'patch':focus))
 counters.cuts++
}
stand('roof')
w.x52={place:'roof',at:'rooftest'}
const repeater=find('West Exchange / rooftop repeater').children.find(o=>o.isPointLight)
for(const t of [.01,.17,.39,.58,.81,1.23,2.07,4.28]){
 q.clock=t;frame('repeater')
 near(repeater.intensity,testGlow52(t)*.315)
}
const windows=find('Orchard Rise / eleven answering windows'),shade=new T.Color()
w.x52.at='roofreply'
for(let i=0;i<11;i++){
 q.clock=i*.185+.02;frame('windows')
 for(let j=0;j<11;j++){
  windows.getColorAt(j,shade)
  assert.equal(shade.r>1,j<=i)
 }
}
const carbon=find('Repeater / carbon')
assert(!carbon.visible)
w.x52.at='paper';w.x52.done=true;w.x52.outcome='boat'
frame('carbon')
assert(carbon.visible)
for(let j=0;j<11;j++){
 windows.getColorAt(j,shade)
 assert(shade.r<1)
}
stand('shop');w.talk=false
const signs={lease:'DAY SALES ONLY',boat:'CUTTINGS HELD',stay:'CASH ONLY'}
for(const outcome of ['lease','stay','boat',null]){
 w.x52={done:!!outcome,outcome};frame('flowers')
 const lamp=find('Night flowers / walk-in shop').children.find(o=>o.isPointLight)
 near(lamp.intensity,outcome==='lease'?.17:5.41)
 for(const [k,name] of Object.entries(signs)){
  const g=find(name)
  assert.equal(g.visible,k===outcome)
  assert(world(g).distanceTo(new T.Vector3(1494.1,3.2,20.1))<.1)
 }
}
s.dispose();s.dispose()
assert(!s.scene.children.length)
assert.equal(freed.size,before.size)
console.log('West Pier camera, props and handoffs passed',{...counters,released:freed.size})
