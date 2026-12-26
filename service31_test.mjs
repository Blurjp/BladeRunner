import assert from 'node:assert/strict'
import * as T from 'three'
import fs from 'node:fs'
const load=n=>fs.readFileSync(n+'.js','utf8')
const rail=load('rail30')
const {path,motion,advance,frame,joint,station,profile}=new Function('T','V','turn17','car30',
 load('guideway31')+'\n'+rail.slice(rail.indexOf('function profile30('),rail.indexOf('function safe30('))+'\n'+load('line31')+
 '\n return {path:railPath31(),motion:motion31,advance:advance31,frame:turnFrame31,joint:joint31,station:atStation31,profile:profile30}'
)(T,T.Vector3,a=>Math.atan2(Math.sin(a),Math.cos(a)),z=>T.MathUtils.clamp(Math.round(z/14),0,3))
const q={leg:0,t:0},m={path,pose:[]}
let distance=0,previous=motion(path,q),i=0,peak=0
do {
 const p=motion(path,q)
 if(p.open>.001)assert.equal(p.speed,0)
 assert.ok(p.speed>=0&&p.speed<=21)
 distance+=(p.s-previous.s+path.length)%path.length
 for(let j=0;j<4;j++)m.pose[j]=frame(path,p.s,j)
 for(let j=0;j<3;j++){
  const a=joint(m,7+j*14-1e-5),b=joint(m,7+j*14+1e-5)
  const split=Math.hypot(a.x-b.x,a.z-b.z)
  peak=Math.max(peak,split)
  assert.ok(split<.000021)
  assert.ok(Math.abs(Math.sin(a.yaw-b.yaw))<.000003)
 }
 for(let j=0;j<4;j++){
  const f=m.pose[j]
  assert.ok(f.stretch<1.00001&&f.stretch>.995)
  if(p.open>.91){
   const v=station(path,q.leg,0,j*14,path.floor)
   assert.ok(Math.hypot(v.x-f.x,v.z-f.z)<1e-8)
  }
 }
 previous=p;advance(path,q,1/40);i++
 assert.ok(i<12000)
}while(q.leg||q.t>=1||i<100)
distance+=(motion(path,q).s-previous.s+path.length)%path.length
assert.ok(Math.abs(path.length-distance)<1e-5)
for(let j=0;j<3;j++){
 let clock={leg:j,t:10}
 for(let t=0;t<1200;t++)advance(path,clock,.05,true)
 assert.equal(clock.t,12)
 assert.equal(profile(clock.t).open,1)
}
console.log('PASS · '+i+' frames, '+distance.toFixed(3)+' m · 12 door alignments, all hinge and dwell checks')
