import assert from 'node:assert/strict'
import {arrive52} from './start52.mjs'
import {embark51} from './crossing51.mjs'
import {checkCrossing52} from './crossing52.mjs'
import {firstLong52,advance52,patch52,choices52,validLong52} from './long52.mjs'
import {order53,walkTime53,deck53,context53,checkCrossing53,upgrade53,importWest53} from './pilot53.mjs'
import {berth53,validTide53} from './tide53.mjs'
import {floor53,points53} from './orchard53.js'

const copy=x=>JSON.parse(JSON.stringify(x))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const keys=()=>({keys:{},pulse:0,walk:null})
let frames=0,saves=0,walks=0,trips=0
function ready(i=0){
 const w=arrive52(i)
 assert(checkCrossing52(w))
 assert(upgrade53(w))
 const x=w.x52
 assert.deepEqual(x,firstLong52())
 const scene=id=>{
  assert(advance52(x,w.a,id))
  for(let j=0;x.at&&x.at!=='patch'&&j<60;j++){
   const cmd=x.at==='rooftest'?'roofreply':x.at==='present'?['boat','stay','lease'][i]:choices52(x,w.a)[0].to
   assert(advance52(x,w.a,cmd))
  }
 }
 scene('meet')
 assert(patch52(x,true))
 scene('local');scene('outside')
 if(i===1)scene('record')
 assert(patch52(x,false))
 scene('lamp')
 if(i===2){
  scene('flowers');scene('returnShop')
  assert(patch52(x,true));scene('ring');scene('consent');assert(patch52(x,false))
 }
 scene('meeting')
 assert(x.done&&validLong52(x,w.a))
 assert(checkCrossing52(w)&&checkCrossing53(w))
 return w
}
function runner(start){
 let w=start,q=keys()
 const verify=()=>{
  assert(validTide53(w.b))
  assert(checkCrossing53(w),'Invalid assignment '+JSON.stringify([w.b,w.p,w.seated,w.to,w.a.at,w.x52?.at]))
  const foot=deck53(w)
  assert([foot.x,foot.y,foot.z,foot.yaw].every(Number.isFinite))
 }
 function reload(preserve=false){
  const old=copy(w)
  const resume=importWest53({west53:copy(w)})
  assert.deepEqual(resume,old,'V53 save changed while loading')
  const full={sky28:{cross41:{fare48:{under49:{room50:copy(w.prior)},wren51:{...old,active:true}}}}}
  assert.deepEqual(importWest53(full),old)
  w=resume
  if(!preserve)q=keys()
  saves++;verify()
 }
 function key(k){
  assert(order53(w,q,k),'Rejected '+k+' '+JSON.stringify([w.p,w.to,w.b.dock,w.seated,w.b.auto,q.walk?.id]))
  verify()
 }
 function step(dt=.1){
  const old=deck53(w),stationary=w.b.dock
  const feet=walkTime53(w,q,dt)
  assert(Number.isFinite(feet)&&feet>=0)
  if(stationary==='orchard'&&w.b.dock===stationary){
   const now=deck53(w)
   assert(distance(now,old)<dt*4.5+.02,'Passenger jump')
   assert(Math.abs(now.y-old.y)<dt*2.5+.02,'Elevation jump')
  }
  if(++frames%17===0)verify()
 }
 function walk(k,mid=false){
  key(k)
  const id=q.walk?.id
  assert(id,'No walk for '+k)
  for(let j=0;q.walk&&j<1300;j++){
   step([.043,.098,.067,.11,.125][j%5])
   if(j===6&&q.walk&&mid){
    reload()
    if(w.lift52.ride)while(w.lift52.ride)step()
    key(k)
   }
  }
  assert(!q.walk,'Unfinished '+id)
  if(id==='helm')assert.equal(context53(w).near,id)
  if(Object.hasOwn(points53,id))assert(distance(w.p,points53[id])<.001,'Missed '+id+' '+JSON.stringify(w.p))
  walks++;verify()
 }
 function arrive(dest){
  for(let j=0;!w.b.dock&&j<1600;j++){
   step(.125)
   if(j===5||j===63)reload()
  }
  assert.equal(w.b.dock,dest)
  assert.equal(w.b.impact,0)
  assert.equal(w.b.heading,berth53(dest).heading)
  trips++;verify()
 }
 return {key,step,reload,walk,arrive,get w(){return w},get q(){return q}}
}

for(let i=0;i<3;i++){
 const r=runner(ready(i)),{key,walk,reload,step,arrive}=r
 walk('4')
 assert.equal(r.w.p.level,2)
 walk('5',true)
 assert.equal(r.w.to,'orchard')
 assert.equal(r.w.p.area,'boat')
 assert.equal(context53(r.w).destination,'orchard')
 reload();key('e');key('g')
 assert.equal(r.w.b.auto,'orchard')
 step(.2);key('e')
 assert(!r.w.seated)
 walk('b');walk('h');key('e')
 assert(r.w.seated);arrive('orchard')
 key('e');reload()
 for(const k of ['1','2','3','4','1','4','3','2']){
  walk(k,true)
  assert.equal(context53(r.w).near,['shelter','store','graft','watch'][+k-1])
  assert(!order53(r.w,r.q,'e'))
  reload()
 }
 walk('h',true);key('e');key('g')
 arrive('west')
 key('e')
 walk('1')
 assert.equal(r.w.p.area,'west')
 assert.equal(context53(r.w).near,'shop')
}

// Existing saves can enter the new boat simulation at any point.
// The old source stays unchanged after importing a new live session.
for(let i=0;i<3;i++){
 for(const origin of [embark51(i),arrive52(i)]){
  assert(checkCrossing53(origin))
  const old=copy(origin)
  for(const slot of ['west51','west52']){
   const from=importWest53({[slot]:origin})
   assert(from&&checkCrossing53(from))
   const q=keys()
   if(!from.a.done)assert(!order53(from,q,'5'))
   assert(!context53(from).canOrchard)
   assert(!checkCrossing53({...from,to:'orchard'}))
   walkTime53(from,q,.12)
   assert.deepEqual(origin,old)
  }
 }
}
{
 const w=ready(),bad=copy(w)
 bad.x52.log.pop()
 assert(!checkCrossing53(bad))
 assert.equal(importWest53({west53:bad,west52:w}),null)
 const legacy=copy(w)
 Object.assign(legacy.b,{dock:null,x:1457,z:-27,auto:'west',speed:1.24})
 legacy.to='west';legacy.p={area:'boat',x:-2,z:.25,yaw:0}
 assert(checkCrossing52(legacy)&&!checkCrossing53(legacy))
 const restored=importWest53({west52:legacy})
 assert(checkCrossing53(restored))
 assert(restored.b.z>legacy.b.z)
 assert.equal(legacy.b.z,-27)
 assert.equal(importWest53({west53:legacy}),null)
 assert(!importWest53({sky28:{cross41:{fare48:{under49:{room50:arrive52(2).prior},wren51:w}}}}))
 assert(upgrade53(legacy)&&checkCrossing53(legacy))
}

// Hotkey routes, full-channel crossing, turning back under way and a
// return on the opposite bearing. A standing passenger can always reach
// the controls. A foot on the gangway is kept in the boat's local frame.
const r=runner(ready()),{key,walk,step,reload,arrive}=r
walk('5')
key('e');key('t');assert.equal(r.w.to,'home')
key('t');assert.equal(r.w.to,'orchard')
key('g');step()
key('t');assert.equal(r.w.b.auto,'west')
key('5');assert.equal(r.w.b.auto,'orchard')
key('e')
walk('h');key('e')
r.q.keys.w=true;step(.1)
assert.equal(r.w.b.auto,null)
assert(!order53(r.w,r.q,'e'))
r.q.keys={}
key('g');arrive('orchard')
key('e');walk('b')
r.q.keys.s=true
for(let i=0;i<14;i++)step(.05)
assert(r.w.p.area==='boat'&&r.w.p.z>1.59&&r.w.p.z<3.4)
const ramp=copy(r.w),y=deck53(r.w).y
assert(y>1.4&&y<2.1)
reload()
const facing=deck53(r.w).yaw
r.q.keys.s=true
for(let i=0;i<22;i++)step(.05)
assert.equal(r.w.p.area,'orchard')
assert(Math.abs(Math.cos(deck53(r.w).yaw)-Math.cos(facing))<.002)
r.q.keys={}
const landed=copy(r.w)
assert.equal(landed.p.area,'orchard')
r.q.keys.w=true
for(let i=0;i<30;i++)step(.05)
assert.equal(r.w.p.area,'boat')
r.q.keys={}
for(const name of ['shelter','store','graft','watch']){
 walk('g')
 assert.equal(context53(r.w).near,name)
}
walk('g');assert.equal(context53(r.w).near,'helm')
key('e');key('t');assert.equal(r.w.to,'home')
key('g');step(.2);reload()
r.q.paused=true
const frozen=copy(r.w)
step(.5);assert.deepEqual(r.w,frozen);r.q.paused=false
arrive('home');key('e')
walk('5');key('e');key('g');arrive('orchard')
key('e')
walk('4');reload()
assert.equal(context53(r.w).near,'watch')
key('h');step()
r.q.keys.arrowleft=true;step()
assert(!r.q.walk);r.q.keys={}
key('1');step();key('escape')
assert(!r.q.walk)
for(const k of ['toString','constructor','__proto__','','8',null])assert(!order53(r.w,r.q,k))
for(const s of [ramp,landed]){
 assert(checkCrossing53(s))
 for(const change of [{to:'orchard'},{seated:true},{talk:true},{x52:firstLong52()},
  {p:{...s.p,yaw:NaN}},{p:{...s.p,x:s.p.area==='boat'?0:1400}},
  {p:{...s.p,level:2}},{b:{...s.b,z:-22.01}},{b:{...s.b,heading:0}}]){
  assert(!checkCrossing53({...s,...change}),JSON.stringify(change))
 }
}
// Walk home from tight corners. Wayfinding must clear each room door,
// stem trough, service bench and the eleven glasshouse window bays.
const samples=[[1462.05,-51.85],[1465.28,-51.88],[1468.09,-30.53],[1472.25,-30.33],
 [1482.99,-41.51],[1484.69,-40.12],...Object.values(points53).map(p=>[p.x,p.z])]
for(const [x,z] of samples){
 const w=copy(landed);Object.assign(w.p,{x,z})
 assert(floor53(x,z)!==null,x+' '+z)
 const q=keys()
 assert(order53(w,q,'h'))
 for(let i=0;q.walk&&i<550;i++)walkTime53(w,q,.12)
 assert.equal(context53(w).near,'helm','Stranded at '+x+' '+z+' '+JSON.stringify(w.p))
 assert(checkCrossing53(w))
}
// Both short crossings are possible with only keyboard steering.
// Never set a destination or invoke assist. Leave the helm while moored.
let manual=0
{
 const m=runner(ready())
 m.walk('h');m.key('e')
 while(m.w.weather!==4)m.key('z')
 for(let i=0;i<120;i++)m.step(.1)
 for(const [dest,times] of [['orchard',[24,1,45,12,74]],['west',[16,1,54,5,74]]]){
  if(dest==='west'){m.key('e');m.walk('h');m.key('e')}
  let j=0
  for(const cmd of [{s:true},{' ':true},{w:true,a:true},{a:true,' ':true},{' ':true}]){
   const n=times[j++];m.q.keys=cmd
   for(let k=0;k<n;k++){
    m.step(.1)
    assert(!m.w.b.auto&&!m.w.b.impact)
   }
  }
  assert.equal(m.w.b.dock,dest)
  m.reload();manual++
 }
}
console.log('Three berths passed',{frames,saves,walks,trips,manual,origins:samples.length})
