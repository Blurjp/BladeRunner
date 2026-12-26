// Both decks, the real player movement controller and the service car.
// No renderer, saves on disk, timers or game build required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {walkable48} from './apron48.js'
import {locations48} from './trace48.mjs'
import {points49,floor49,makeLower49} from './lower49.js'
import {surface49,destination49,dist49,ray49,path49,startRide49,rideAt49,rideStep49,checkFoot49} from './paths49.mjs'

const copy=x=>JSON.parse(JSON.stringify(x)),angle=v=>Math.atan2(Math.sin(v),Math.cos(v))
const near=(a,b,margin=1e-6)=>assert(Math.abs(a-b)<margin,'Expected '+a+' near '+b)
const scene=new T.Scene(),r={c:new T.PerspectiveCamera()}
const actor=()=>({o:new T.Group(),shadow:new T.Group()})
const guide={actor:actor(),speech:{value:new T.Vector4()}}
scene.add(guide.actor.o,guide.actor.shadow)
const keys={},q={actor:{a:actor()},street:{people:{companion48:()=>({g:guide,resident(){}})}}}
const source=readFileSync(new URL('./below49.js',import.meta.url),'utf8')
const text=source.slice(source.indexOf('function walkLower49('),source.indexOf('function streetBelow49('))
// Reuse the actual movement and guide routines from the build fragment,
// mocking only controls, rendering dependencies and character animation.
const {walkLower49,guided49}=new Function('T','keys','clamp','turn17','surface49','rideStep49','pose22','stepCrew35',
 text+'\nreturn {walkLower49,guided49}')(T,keys,(x,l,h)=>Math.min(Math.max(x,l),h),angle,surface49,rideStep49,()=>{},()=>{})
const stations={curb:{x:0,z:-1.9,y:0,yaw:0}}
for(const p of locations48)stations[p.id]={...p,y:0,yaw:0}
for(const id of Object.keys(points49)){
 const p=stations[id]=destination49(id)
 assert.equal(floor49(p.x,p.z),p.y,id)
 assert.equal(surface49(p.x,p.z,p.y),p.y,id)
}
assert.deepEqual(destination49('bay'),stations.top)
assert.deepEqual(destination49('return'),stations.top)
assert.equal(destination49('unknown'),null)
assert.equal(destination49('constructor'),null)
const state=(gate=1,lift=0)=>({lift,gate,ride:null,story:{}})
const at=(id,gate=1,lift=0)=>({foot:{...stations[id],pitch:0},under49:state(gate,lift)})
const {door,street,stairs,bottom,kitchen,top,liftTop,liftBottom}=stations
let frames=0,rides=0,trips=0,saves=0
function frame(f,dt){
 const p=f.foot,old={...p},s=f.under49
 walkLower49(r,q,f,dt)
 assert(checkFoot49(p,s),'Unsaveable frame '+JSON.stringify(f))
 assert(Math.abs(p.y-old.y)<=3.23*dt+1e-6,'Vertical jump')
 assert(Math.hypot(p.x-old.x,p.z-old.z)<4.3*dt+1e-6,'Horizontal jump')
 near(q.actor.a.o.position.y,p.y+.026)
 assert(r.c.position.toArray().every(Number.isFinite))
 if(frames++%23===0){
  const restored=copy(f)
  assert(checkFoot49(restored.foot,restored.under49));saves++
 }
}
// Original V48 saves have no elevation. The kitchen and aircraft hangar
// actually overlap in plan. Their floors can only meet by the stairs.
assert(checkFoot49({x:0,z:-1.9},undefined))
assert(!checkFoot49(kitchen,undefined))
assert(!checkFoot49({x:130,z:-3},undefined))
assert(walkable48(kitchen.x,kitchen.z))
const roof={...kitchen,y:0}
for(const p of [roof,kitchen]){
 assert(checkFoot49(p,state()))
 assert(!checkFoot49({...p,y:-3.45},state()))
 assert(!checkFoot49({...p,y:p.y+.002},state()))
 assert(!checkFoot49({...p,z:NaN},state()))
}
assert(checkFoot49(roof,state(0)))
assert(!checkFoot49(kitchen,state(0)))
assert(!ray49(kitchen,roof,true))
assert(!ray49(roof,kitchen,true))
assert.equal(surface49(17,-24.9,-6.9),null) // worktop
assert.equal(surface49(46.91,-2.65,0),null) // upper landing bench
assert.equal(surface49(49.5,-6.5,0),null) // lift shaft
assert.equal(surface49(49.5,-6.5,-6.9),null)
assert.equal(surface49(44.5,-8,0,false),0)
near(floor49(44.5,-16),-3.45)
near(floor49(44.5,-24),-6.9)
assert(ray49(stairs,bottom,false))
assert(!ray49(door,street,false));assert(ray49(door,street,true))
assert.equal(path49(door,kitchen,false),null)
assert(!checkFoot49(street,state(.94)))
assert(checkFoot49(street,state(.95)))
assert(checkFoot49(liftBottom,state(0)))
assert(!checkFoot49(top,state(1,.43)))
assert(!startRide49(top,state()))
// At the real gate, a manual approach stops at the same limit as a
// guided one. Forward motion resumes as its far edge clears the passage.
{
 const f=at('stairs',0)
 keys.w=true;keys.shift=true
 for(let i=0;i<96;i++)frame(f,.065)
 near(f.foot.y,-6.9)
 assert(f.foot.z>=-28.04&&f.foot.z< -27.97)
 f.under49.gate=1
 for(let i=0;i<16;i++)frame(f,.065)
 assert(f.foot.z< -32)
 delete keys.w;delete keys.shift
}
// Directed shortcuts must remain valid with variable frame durations.
// In particular, the old sparse ray sampler could skim a doorjamb and
// cause the walking controller to abandon an otherwise valid route.
function travel(a,b,open=true){
 const start=stations[a],end=stations[b],order=path49(start,end,open)
 assert(order?.length,a+' → '+b)
 let prev=start
 for(const p of order){assert(ray49(prev,p,open));prev=p}
 for(const hz of [0,20,60]){
  const f=at(a,+open)
  f.first=hz===60
  q.auto48=order.slice()
  let count=0,mid=false
  const follow=a==='top'&&b==='door'?guided49(r,q,14,scene):null
  while(q.auto48&&count++<5000){
   const dt=hz?1/hz:[.075,.0503,.0143,.0625][count%4]
   frame(f,dt)
   if(follow){
    follow.step(f,count*dt,dt)
    const pos=follow.o.parent.position
    if(pos.y< -1&&pos.y> -5.9){
     near(floor49(pos.x,pos.z),pos.y,.03)
     assert(pos.distanceTo(new T.Vector3(f.foot.x,f.foot.y,f.foot.z))<1.5);mid=true
    }
   }
  }
  if(follow){assert(mid);follow.dispose()}
  assert(dist49(f.foot,end)<1e-6,a+' → '+b+' stalled at '+JSON.stringify(f.foot))
  assert(!q.auto48);trips++
 }
}
travel('curb','top',false)
travel('top','door',false)
travel('door','liftBottom',false)
travel('liftTop','top',false)
for(const [a,b] of [['door','laundry'],['door','pump'],['pump','laundry'],['laundry','pump'],
 ['laundry','kitchen'],['pump','kitchen'],['kitchen','top'],['kitchen','liftBottom'],['kitchen','door'],
 ['door','top'],['hangar','top'],['lookout','top'],['dispatch','top']])travel(a,b)
// Prove an actual route out of the overlapping room visits the landing.
{
 const path=path49(kitchen,roof)
 assert(path?.some(p=>p.x>43)&&path.at(-1).y===0)
}
// The rendered platform follows the same motion as the saved ride,
// including a remote call, car doors, pause, boarding and walk-off.
const block=makeLower49(T)
scene.add(block.root)
for(const from of [0,1])for(const remote of [false,true])for(const hz of [16,60]){
 let f=at(from?'liftBottom':'liftTop',0,remote?1-from:from)
 const dest=from?liftTop:liftBottom
 if(from)f.foot.z-=.46
 else f.foot.x-=.46
 f.foot.yaw=.52
 let p=f.foot,s=f.under49
 assert(startRide49(p,s));assert(!startRide49(p,s))
 assert(checkFoot49(p,s))
 const delay=remote?3.25:0
 assert.equal(s.ride.delay,delay)
 keys.w=true;keys.arrowright=true
 let active=0,wait=0
 for(let j=0;s.ride&&j<11*hz;j++){
  const old=p.yaw
  frame(f,1/hz)
  assert(Math.abs(angle(p.yaw-old))<4/ hz,'Facing snapped during ride')
  block.update(j/hz,{door:0,lift:s.lift})
  if(!s.ride)break
  const a=s.ride,sample=rideAt49(a)
  near(sample.x,p.x);near(sample.z,p.z);near(sample.y,p.y)
  if(a.elapsed<delay){
   near(p.y,-6.9*from);near(p.x,a.x);near(p.z,a.z);wait++
  }else{
   near(block.liftCar.position.y,p.y)
   if(s.lift>0&&s.lift<1){
    near(p.x,block.liftCar.position.x)
    near(p.z,block.liftCar.position.z)
    assert(!checkFoot49(p,{...s,ride:null}))
    active++
   }
  }
  assert(!checkFoot49({...p,x:p.x+.05},s))
  assert(!checkFoot49({...p,yaw:p.yaw+.25},s))
  if(j%19===0){
   for(const change of [{elapsed:-1},{delay:1},{from:5},{elapsed:20},{x:0},{yaw:NaN}])
    assert(!checkFoot49(p,{...s,ride:{...a,...change}}))
   f=copy(f);p=f.foot;s=f.under49;saves++
  }
 }
 delete keys.w;delete keys.arrowright
 assert.equal(s.ride,null);assert.equal(s.lift,1-from)
 assert(active>0&&(!remote||wait>0))
 near(dist49(p,dest),0)
 assert(checkFoot49(p,s));rides++
}
block.update(12,{door:1,lift:1})
assert(block.doorPanel.position.x>46.9)
block.dispose()
assert.equal(block.root.parent,null)
console.log('Lower Street navigation passed',{trips,frames,rides,saves})
