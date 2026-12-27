import test from 'node:test'
import assert from 'node:assert/strict'
import {route98} from './route98.mjs'
function departure(step,away=false){
 const b=route98(),upper=step===16?1:0
 b.x=upper?1217:1204;b.z=-9.65;b.rillLevel=upper
 b.rillFrom=b.rillTo=away?1-upper:upper
 b.rillPose();b.syncFeet()
 assert.ok(b.startEscort98(step))
 return b
}
test('Three escorted crossings, including a car that must be summoned, survive stops and reloads',()=>{
 for(const stage of [15,16,17])for(const away of [false,true]){
  let b=departure(stage,away),goal=stage===16?87:91
  b.guide(goal)
  let boarded=false,last=b.escortPose98(),n=0
  while(b.target>=0&&n++<5000){
   if(n===140){
    b.cancel()
    for(let j=0;j<40;j++)b.tick(.0125)
    b.tick(.0125,.025,0)
    b.guide(goal);last=b.escortPose98()
   }
   b.tick(.0125)
   const q=b.escortPose98()
   if(!q)continue
   assert.ok(Math.hypot(q.x-last.x,q.z-last.z,q.y-last.y)<.06)
   if(q.z< -10.12&&Math.abs(q.x-1186)<1.2){
    if(q.z> -11.55)assert.ok(b.rillGate>.99)
    if(b.rillHeight>.05&&b.rillHeight<4.35){
     assert.ok(Math.abs(q.y-b.rillHeight)<1e-6)
     boarded=true
    }
   }
   if(n%103===0){
    const c=route98()
    assert.ok(c.load(b.save()))
    assert.ok(c.startEscort98(stage,q.d))
    assert.ok(Math.abs(c.escortPose98().y-q.y)<.001)
    b=c;b.guide(goal)
   }
   last=q
  }
  assert.ok(boarded&&n<5000&&b.station()===goal&&!b.escort98)
 }
})
test('The door waits for Nell even if Eli reaches the lift first, then lets him ride back alone',()=>{
 const b=departure(15)
 b.x=1186;b.z=-12.8
 assert.ok(b.rillFloor(1))
 b.tick(.1)
 assert.equal(b.rillGate,1)
 assert.equal(b.rillClock,0)
 for(let i=0;i<2000&&b.rillRising();i++)b.tick(.02)
 assert.equal(b.rillLevel,1)
 assert.ok(b.rillFloor(0))
 b.tick(.1)
 assert.equal(b.rillClock,0)
 for(let i=0;i<1500;i++)b.tick(.02)
 assert.equal(b.rillLevel,0)
 assert.equal(b.escort98,null)
 assert.equal(b.startEscort98(16,NaN),false)
 assert.equal(b.startEscort98(15,-1),false)
 assert.equal(b.startEscort98(14),false)
})
