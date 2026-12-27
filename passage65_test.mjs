import assert from 'node:assert/strict'
import {makeShops64} from './shops64.mjs'
import {makeCurb64} from './curb64.mjs'
import {clear64,reset64} from './drive64.mjs'
import {floors65,request65} from './lifts65.mjs'
import {makeTowers65} from './towers65.mjs'
import {freshTransit,cab,here,inCab,elevation,stepTransit,validTransit,makeMaps65,travelPlan,advance} from './passage65.mjs'

// Test the entire transit loop independently of street traffic. The moving
// vehicle is parked at reset, far from both lift entrance lanes.
const towers=makeTowers65(),road=[...makeCurb64().solids],car=reset64()
// Mirror the actual two ground-floor lobby layouts as placed by district64.
for(const side of [-1,1]){
 const flip=-side,shop=makeShops64({seed:side<0?0:1,upper:true})
 for(const [x,X,z,Z] of shop.solids){
  road.push([Math.min(x*flip,X*flip),Math.max(x*flip,X*flip),
   side*12.5+Math.min(z*flip,Z*flip),side*12.5+Math.max(z*flip,Z*flip)])
 }
 shop.dispose()
}
const maps=makeMaps65(road,towers.solids,[])
const fresh=freshTransit()
const point=(x,z)=>({x,z,a:.4})
const valid=(tr,h)=>validTransit(tr,h,maps,car)
const pass=(tr,x,z)=>clear64(x,z,maps(tr),[car])
assert.equal(valid(fresh,null),true)
assert.equal(valid(fresh,point(car.x,car.z)),false)
assert.equal(valid(fresh,point(Infinity,-8)),false)
assert.equal(valid(fresh,point(0,NaN)),false)
assert.equal(valid(fresh,point(-104,0)),false)
assert.equal(valid(fresh,point(234,0)),false)
for(const broken of [null,{},...[
 {level:-1},{level:.5},{level:4},{riding:1},{riding:-2},{lifts:[]},{lifts:null},
 {lifts:[fresh.lifts[0],null]},{lifts:[{...fresh.lifts[0],door:.5},fresh.lifts[1]]}
].map(p=>({...fresh,...p}))])assert.equal(valid(broken,point(17,-20)),false)
for(const side of [-1,1]){
 const tr=freshTransit(),h=point(17,side*20)
 assert.ok(inCab(h,side)&&!inCab(h,-side))
 assert.ok(here(tr,side)&&pass(tr,h.x,h.z))
 assert.ok(request65(cab(tr,side),3))
 tr.riding=side
 assert.ok(valid(tr,h))
 assert.equal(valid(tr,null),false)
 assert.equal(valid(tr,point(17,-20*side)),false)
 assert.equal(valid(tr,point(17,17*side)),false)
 assert.equal(valid(tr,point(18.1,20*side)),false)
 assert.equal(valid({...tr,level:2},h),false)
 stepTransit(tr,1.1)
 assert.equal(cab(tr,side).phase,'moving')
 assert.ok(valid(tr,h)&&!here(tr,side))
 assert.equal(valid({...tr,riding:0},h),false,'unoccupied shaft')
 assert.ok(!pass(tr,17,side*18.58)&&pass(tr,17,-side*18.58))
 stepTransit(tr,55)
 assert.equal(tr.level,3);assert.equal(tr.riding,0)
 assert.ok(valid(tr,h)&&here(tr,side)&&!here(tr,-side))
 assert.equal(valid(tr,null),false)
 assert.equal(valid(tr,point(17,0)),false)
 assert.equal(valid(tr,point(17,-side*18.51)),false)
 assert.equal(valid(tr,point(17,-side*20)),false)
 assert.equal(valid(tr,point(18.3,side*20)),false)
 const next=[{ride:-side,to:2}]
 assert.ok(advance(tr,h,next,1/60,maps,[car]))
 assert.equal(tr.riding,0)
}

const phases=new Set(),crossings=new Set(),visited=new Set()
let trips=0,frames=0
function fullTrip(side){
 let tr=freshTransit(),h=point(17,side*10),latestHeight=elevation(tr)
 const contact=(s,f)=>towers.contacts.find(r=>r.side===s&&r.floor===f)
 function journey(x,z,l){
  const steps=travelPlan(tr,h,x,z,l)
  let prior=tr.level,bank=Math.sign(h.z)
  for(let i=0;i<3000&&(steps.length||tr.riding);i++){
   const dt=[1/30,.05,1/45,1/60][i%4]
   const X=h.x,Z=h.z
   stepTransit(tr,dt)
   const problem=advance(tr,h,steps,dt,maps,[car])
   assert.equal(problem,undefined,'Trip to '+[x,z,l]+' from '+[X,Z,tr.level]+' stopped. '+problem)
   assert.ok(valid(tr,h),'invalid save mid-route '+JSON.stringify({tr,h}))
   const y=elevation(tr)
   assert.ok(Math.abs(y-latestHeight)<=3.601*dt,'lift speed limit')
   assert.ok(Math.hypot(h.x-X,h.z-Z)<=4.251*dt,'walking speed limit')
   if(tr.level!==prior){
    assert.ok(!tr.riding&&here(tr,Math.sign(h.z))&&inCab(h,Math.sign(h.z)))
    assert.equal(y,floors65[tr.level])
   }
   if(tr.level&&Math.abs(h.z)<12.3){
    assert.equal(tr.level,2)
    assert.ok(Math.abs(h.x-17)<1.17)
    if(Math.sign(h.z)&&Math.sign(h.z)!==bank)crossings.add(bank)
   }
   if(h.z)bank=Math.sign(h.z)
   if(tr.riding){
    const c=cab(tr,tr.riding)
    assert.equal(h.x,X);assert.equal(h.z,Z)
    if(!phases.has(c.phase)){
     phases.add(c.phase)
     // Restore an actual save in each cab phase, then complete the journey.
     ;[tr,h]=JSON.parse(JSON.stringify([tr,h]))
     assert.ok(valid(tr,h))
    }
   }
   prior=tr.level;latestHeight=y;frames++
  }
  assert.equal(tr.level,l);assert.equal(tr.riding,0);assert.equal(steps.length,0)
  assert.ok(Math.hypot(h.x-x,h.z-z)<.56)
  trips++
 }
 // Both directions, all levels, lift re-calls, every clerk and every exhibit.
 for(const [s,l] of [[side,1],[-side,3],[side,2],[-side,2],[side,3],[-side,1]]){
  const room=contact(s,l)
  journey(room.x,room.z,l)
  journey(...room.inspect,l)
  visited.add(room.key)
 }
 journey(17,side*9,0)
}
fullTrip(1);fullTrip(-1)
assert.equal(visited.size,6)
assert.deepEqual(phases,new Set(['closing','moving','opening']))
assert.deepEqual(crossings,new Set([1,-1]))
towers.dispose()
console.log('Passage 65 • '+trips+' full trips, '+frames+' swept frames, both banks and bridge directions, save and restore OK')

