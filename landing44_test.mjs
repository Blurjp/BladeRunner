// Simulate actual cabin, elevation, collision and air controllers at every site.
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const read=name=>JSON.parse(source(name))
const plain=name=>source(name).replace(/^import .*$/gm,'')
const lanes=source('lanes40.js').replace('function inside40(x,z)','function core41(x,z)')
const names=['landing43','clear41','fieldPick43','surfaces43','airStep41','validShip41','park41','boardStep42',
 'guideCabin42','cabinInput42','boardTag42','localGuide43','localWay43','localInput43','ride43','apron43',
 'blank41','motion40','elev43','inside40','outsideShip43','validate41','keyBoard42','land42','dispatch41',
 'liftNear43','rampNear43','z41','hold43','takeoff41','roofWalk43','height43','placeValid43','shore41']
const turn17=a=>Math.atan2(Math.sin(a),Math.cos(a))
const m=Function('register44','legacy42','tides42','dawn43','script39','clamp','turn17','T',
 ['let keys={};function bell39(){}',plain('half39.js'),plain('metro43.js'),lanes,
  ...['blocks','city','pier','deck','lift','chart','register','loft','walk'].map(file=>plain(file+'44.js')),
  'return {'+names.join(',')+',bind(d){district43=d;activeShip42=d.ship;activeTrack41=d.rail;keys={}}}'
 ].join('\n'))(read('crossing44.json'),read('crossing41.json'),read('crossing42.json'),read('crossing43.json'),read('halffare39.json'),T.MathUtils.clamp,turn17,T)
const aims=[],fails=new Map(),covered=new Set()
const log=(label,...vals)=>{
 const q=fails.get(label)||{count:0,first:vals}
 q.count++;fails.set(label,q)
}
const stress=!!process.env.STRESS44
for(const [id,[x,z,w,l,h]] of m.surfaces43.entries()){
 const p=m.apron43(id)
 assert(m.shore41(p.x,p.z),'Lift base '+id)
 assert(m.roofWalk43(id,p.x,p.z),'Lift top '+id)
 const dx=[-w/2+5.36,-w/2+5.38,0,w/2-5.76,w/2-5.74]
 const dz=[-1.15,-1.13,-.72,0,.94,1.13,1.15]
 for(const u of dx)for(const v of dz){
  const t=m.landing43(x+u,z+v)
  if(t?.roof===id)aims.push(t)
 }
 for(const u of [-w*.49,w*.49])for(const v of [-l*.49,l*.49]){
  const t=m.fieldPick43(x+u,z+v)
  if(t?.roof===id)aims.push(t)
 }
 if(m.landing43(x,z)?.roof===id)covered.add(id)
}
for(const z of [468,500,534,583])for(const x of [-71,0,15,71])aims.push(m.landing43(x,z))
for(const z of m.z41.slice(1))for(const u of [-20.5,-12,0,12,20.5])for(const v of [2.701,4.5,6.419]){
 const t=m.landing43(u,z+v)
 if(t?.roof===-1)aims.push(t)
}
for(const n of [-1,1])for(const u of [70.32,70.98,71.59])
 for(let z=55;z<=448;z+=stress?.5:3){
  const t=m.landing43(u*n,z)
  if(t?.roof===-1)aims.push(t)
 }
let runs=0,frames=0,saves=0,lifts=0,boardings=0
const clone=v=>JSON.parse(JSON.stringify(v))
function trip(t,dt){
 const d=m.blank41(),a=d.ship,q={target:-1,near:-1,waitFor:-1},p={x:t.x-.79,z:t.z+2.18,yaw:Math.PI,pitch:0,first:false}
 const sky28={half39:{on:true,mode:'walk',pos:p},court40:{mode:'walk'},cross41:d},r={d:sky28,stage38:{walk39:q}}
 const check=()=>{
  const state=clone({sky28})
  try{m.validate41(state)}
  catch(e){throw Error('Invalid save at '+d.board.phase+' '+a.phase+' '+JSON.stringify([t,p,d.elevator]))}
  saves++
 }
 const step=()=>{
  if((++frames%139)===0)check()
  const {x,z}=p
  m.ride43(d,p,q,dt)
  m.boardStep42(d,q,p,dt)
  const flying=a.pilot,u=a.x,v=a.z
  m.airStep41(a,{},dt)
  if(flying){p.x+=a.x-u;p.z+=a.z-v;if(!a.pilot)m.land42(d,p,q)}
  if(d.board.phase==='foot'&&!d.elevator){
   const k=q.ground43?m.localInput43(d,p,q,dt):q.way42?m.cabinInput42(q,p,dt):{}
   speed=k.w?T.MathUtils.damp(speed,2.17,19,dt):0
   const dist=Math.min(speed*dt,k.limit??Infinity)
   m.motion40(p,-Math.sin(p.yaw)*dist,-Math.cos(p.yaw)*dist)
  }
  assert(Math.hypot(p.x-x,p.z-z)<dt*2.18+.03,'Moved too far')
  if(!m.inside40(p.x,p.z))throw Error('Off path at '+JSON.stringify([p,q.ground43,q.way42]))
 }
 let speed=0
 const wait=(fn,limit,label)=>{
  let age=0
  while(!fn()&&age<limit){step();age+=dt}
  if(!fn())throw Error(label+' stalled '+JSON.stringify({p,ground:q.ground43,cabin:q.way42}))
  check()
 }
 // Start on a free approach directly above the selected point. Nothing
 // below the hull is moved until the pilot actually gets up.
 m.bind(d)
 Object.assign(a,t,{phase:'free',y:m.elev43(t.roof)+16.294,pilot:true,roof:-1})
 d.board={phase:'air',t:0}
 assert(m.dispatch41(a,7,t))
 wait(()=>d.board.phase==='seat'&&!a.hatch,13,'Approach')
 assert(a.field&&a.x===t.x&&a.z===t.z&&a.roof===t.roof)
 assert(m.keyBoard42(r,'f',false))
 wait(()=>d.board.phase==='foot',2,'Stand')
 assert(m.keyBoard42(r,'r',false))
 wait(()=>!q.way42,11,'Exit')
 assert(m.rampNear43(d,p),'Not at ramp')
 assert(Math.hypot(p.x-a.x-5.36,p.z-a.z)<.045)
 if(t.roof>=0){
  const l=m.apron43(t.roof)
  assert(m.localGuide43(d,p,q,t.roof),'No exit route')
  wait(()=>d.elevator!==null,16,'Lift access')
  assert(Math.hypot(p.x-l.x,p.z-l.z)<1e-6)
  wait(()=>!d.elevator,8,'Descent')
  assert(!m.height43(d)&&d.level===-1)
  assert(m.liftNear43(d,p)===t.roof,'Cannot return to lift')
  assert(m.localGuide43(d,p,q,t.roof),'Cannot return to rooftop')
  wait(()=>d.level>=0&&!d.elevator,9,'Ascent')
  assert(Math.abs(m.height43(d)-m.elev43(t.roof))<1e-6)
  lifts+=2
 }
 assert(m.localGuide43(d,p,q,-1),'No return route')
 wait(()=>!q.ground43&&!q.way42,24,'Return')
 assert(m.boardTag42(d,p)==='chair','No boarding')
 assert(m.keyBoard42(r,'e',true))
 wait(()=>d.board.phase==='seat',2,'Sit')
 m.keyBoard42(r,'e',true)
 wait(()=>a.phase==='free',7,'Takeoff')
 assert(d.level===-1&&d.board.phase==='air')
 boardings++
}
const failed=[]
for(const [i,t] of aims.entries()){
 const dt=stress?[.075,.042,.018,.113,.063][i%5]:[.075,.053,.092][i%3]
 try{trip(t,dt)}
 catch(e){
  log(e.message.split(' ').slice(0,2).join(' '),t,e.message)
  if(failed.length<5)failed.push([t,e.message])
 }
 runs++
}
console.log({runs,roofs:covered.size,frames,saves,lifts,boardings})
if(failed.length){
 console.error([...fails].map(([label,{count,first}])=>[label,count,...first]))
 throw Error('Failed round trips')
}
assert.equal(covered.size,140)
assert.equal(aims.filter(t=>t.roof>=0).length*2,lifts)
assert.equal(aims.length,boardings)
console.log('Nightjar street and rooftop return journeys passed')
// Return to the lift after leaving the path manually, in particular beside
// the foot of the ramp, behind a duct, and on either side of the lift apron.
let corners=0
for(const t of aims){
 if(t.roof<0)continue
 const i=t.roof,d=m.blank41()
 d.level=i
 Object.assign(d.ship,t,{field:true,y:1.29+m.elev43(i)})
 m.bind(d)
 const [x,z,w,l]=m.surfaces43[i],L=m.apron43(i)
 const points=[[L.x-.89,L.z-.61],[L.x+.89,L.z+.59],[t.x+4.57,t.z+1.12],[t.x+4.57,t.z-1.12]]
 for(const s of [-1,1])for(const j of [-1,1]){
  points.push([x+s*(w*.5-.315),z+j*(l*.5-.305)])
  points.push([t.x+s*5.201,t.z+j*5.391])
 }
 for(const [u,v] of points){
  if(!m.inside40(u,v)||!m.outsideShip43(u,v,d.ship))continue
  const p={x:u,z:v,yaw:-Math.PI/2,pitch:0},q={}
  assert(m.localGuide43(d,p,q,i),'No lift path '+JSON.stringify([t,p]))
  const dt=.066
  let speed=0,time=0
  while(q.ground43&&time<20){
   const k=m.localInput43(d,p,q,dt)
   speed=k.w?T.MathUtils.damp(speed,2.17,19,dt):0
   const dist=Math.min(speed*dt,k.limit??Infinity)
   m.motion40(p,-Math.sin(p.yaw)*dist,-Math.cos(p.yaw)*dist)
   time+=dt
  }
  assert(d.elevator,'Stuck '+JSON.stringify([t,u,v,p,q.ground43?.list]))
  d.elevator=null
  corners++
 }
}
console.log('Lift, ramp and rotor corner walks passed',{corners})
