// The walker is simulated with the same turn rate, acceleration, frame
// clamp and per-waypoint distance limit as the live scene.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const source=filename=>readFileSync(new URL(filename,import.meta.url),'utf8')
const clamp=T.MathUtils.clamp,turn17=a=>Math.atan2(Math.sin(a),Math.cos(a))
const lanes=source('lanes40.js').replace('function inside40(x,z)','function core41(x,z)')
 .replace('if(!inside40(a[0]','if(!shore41(a[0]')
const city=source('deck42.js')+'\n'+source('city42.js').replace(/^import .*$/gm,'')
const {spots39,buildings40,entrance40,inside40,motion40,arm40,guide40,route40,venues41,room41,shore41,track}=Function(
 'legacy42','tides42','script39','clamp','turn17',source('half39.js').replace(/^import .*$/gm,'')+'\n'+lanes+'\n'+city+
 '\nreturn {spots39,buildings40,entrance40,inside40,motion40,arm40,guide40,route40,venues41,room41,shore41,track:m=>{activeTrack41=m}}'
)(JSON.parse(source('crossing41.json')),JSON.parse(source('crossing42.json')),JSON.parse(source('halffare39.json')),clamp,turn17)
const names=['Nina Cole','Ada Finch','Locker 4B','Fare punch','Night line','Departure gate',
 'Bellwether Clinic','Last Cup','Mercer Radio','Lightwell','Tide House · 3B','Union Hall','Request post',
 'Mercy General','Red Finch','Glasshouse','Parcel Nine','Crown Grand','West Precinct',
 'Moonrise','Blue Hour','Palmer Gym','Northlight News','The Assembly','Skyline 8',
 'Low Tide','Signal House','Drydock 9','Union Cold','Flood Office','Saint Elmo',
 'The Lark','Eden Pharmacy','Branch Bank','Winterglass','Vale Museum','Sun Court',
 'Station Six Metro','Crown Market Metro','Northlight Metro','Saltworks Metro','Highgarden Metro',
 'Station Six Pad','Crown Market Pad','Northlight Pad','Saltworks Pad','Highgarden Pad']
assert.deepEqual(spots39.map(s=>s[0]),names)
let seed=4101,frames=0,journeys=0,rays=0
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
function camera(p,yaw){
 const vx=2.16*Math.sin(yaw)+.695*Math.cos(yaw),vz=2.16*Math.cos(yaw)-.695*Math.sin(yaw)
 const t=arm40(p,vx,vz)
 assert(t>=0&&t<=1)
 assert(inside40(p.x+t*vx,p.z+t*vz))
 rays++
}
const failures=[]
function visit(p,target,frame){
 const [name,x,z,heading]=spots39[target],start={...p},q={target}
 let speed=0,time=0,stalled=0
 assert(inside40(p.x,p.z))
 while(q.target>=0&&time<140&&stalled<160){
  const dt=Math.min(.12,frame||1/(8+rand()*64))
  const input=guide40({pos:p},q,{},dt)
  const x0=p.x,z0=p.z
  speed=input.w?T.MathUtils.damp(speed,input.shift?4.36:2.17,19,dt):0
  const dist=Math.min(speed*dt,input.limit??Infinity)
  motion40(p,-Math.sin(p.yaw)*dist,-Math.cos(p.yaw)*dist)
  assert(inside40(p.x,p.z),'Outside route')
  assert(Math.hypot(p.x-x0,p.z-z0)<=dist+1e-6,'Unexpected jump')
  stalled=Math.hypot(p.x-x0,p.z-z0)<1e-6?stalled+1:0
  if(!(frames%12))camera(p,p.yaw)
  time+=dt
  frames++
 }
 if(q.target>=0||Math.hypot(p.x-x,p.z-z)>.109||Math.abs(turn17(p.yaw-heading))>.045){
  failures.push({start,name,frame,finish:{x:p.x,z:p.z},next:q.route?.[0],planned:route40(start,target)})
 }
 journeys++
}
for(const spot of spots39)for(let j=0;j<spots39.length;j++)for(const dt of (process.env.STRESS42?[1/60,.05,.12,0]:[.1,0])){
 const [,x,z,yaw]=spot
 visit({x,z,yaw,pitch:0},j,dt)
}
for(const [i,[,x,z]] of buildings40.entries()){
 assert.equal(entrance40(x,z+1),i)
 for(const dir of [-1,1]){
  const p={x:x+dir*.89,z:z-1}
  motion40(p,0,2.1);assert(p.z>z+1)
  motion40(p,0,-2.1);assert(p.z<z-.94)
  p.x=x+dir*1.12
  motion40(p,0,2);assert(p.z<z)
  visit({...p,yaw:0,pitch:.4},6+i,.12)
  for(const [u,v] of [[.939,.004],[3.34,.48],[3.34,5.46],[1.291,5.46]]){
   visit({x:x+dir*u,z:z+v,yaw:Math.PI/2,pitch:0},0,.1)
  }
 }
}
for(let i=0;i<(process.env.STRESS42?8500:550);i++){
 const p={x:rand()*68.6-36.47,z:1.4+rand()*326.6,yaw:rand()*6.28-3.14,pitch:0}
 if(!inside40(p.x,p.z)){i--;continue}
 for(let j=0;j<5;j++){
  motion40(p,rand()*3-1.5,rand()*3-1.5)
  camera(p,rand()*6.28)
 }
 visit(p,Math.floor(rand()*spots39.length),[1/24,.12,0][i%3])
}
// The shallow angled walls behind the counter used to trap a route.
for(const s of [-1,1]){
 for(const [x,z] of [[2.649,2.16],[2.6489,3.6],[2.222,4.06],[2.04,12.8],[31.47,16.4],[4.69,37.379]]){
  for(const k of [0,3,6,10,11,12])visit({x:s*x,z,yaw:.63,pitch:.21},k,.117)
 }
 const gate={x:.619*s,z:12.38}
 motion40(gate,0,4.65);assert(gate.z>16.87)
 motion40(gate,0,-4.65);assert(gate.z<12.4)
 const edge={x:.68*s,z:12.38}
 motion40(edge,0,3);assert(edge.z<=12.8)
 const n=arm40({...edge,z:12.38},0,2.16)
 assert(n>.17&&n<.21)
 const h={pos:{...gate,yaw:1,pitch:0}},q={target:9}
 guide40(h,q,{},.04);assert(q.route?.length)
 q.target=8;guide40(h,q,{},.04)
 assert.deepEqual(q.route.at(-1),spots39[8].slice(1,3))
 const input={a:true}
 assert.equal(guide40(h,q,input,.04),input)
 assert.equal(q.target,-1);assert.equal(q.route,null)
 visit(h.pos,7,1/30)
}
// A sustained manual input can run into an exterior wall but never through it.
for(const [,x,z] of buildings40){
 const p={x:x+2.2,z:z-2}
 motion40(p,0,15)
 assert(p.z<z)
}
for(const [i,[,x,z]] of venues41.entries()){
 assert.equal(room41({x,z:z+2.15}),i)
 for(const dir of [-1,1]){
  const p={x:x+dir*.89,z:z-1}
  motion40(p,0,2.1);assert(p.z>z+1)
  motion40(p,0,-2.1);assert(p.z<z-.94)
  p.x=x+dir*1.12
  motion40(p,0,2);assert(p.z<z)
  visit({...p,yaw:0,pitch:.4},13+i,.12)
  for(const [u,v] of [[.929,.008],[3.34,.51],[3.34,5.46],[1.291,5.46]]){
   visit({x:x+dir*u,z:z+v,yaw:Math.PI/2,pitch:0},0,.1)
  }
 }
}
for(const s of [-1,1]){
 for(const z of [48.59,48.61,52,69,73.99,74.01,129.99,130.01,134,139.99,140.01,195.99,196.01,200,205.99,206.01,261.99,262.01,267,271.99,272.01]){
  for(const k of [0,6,13,18,19,24,25,30,31,36,37,39,40,41,42,45,46])visit({x:s*4.49,z,yaw:.63,pitch:0},k,.103)
 }
 for(const z of [50,73,131,139,197,205,263,271]){
  const p={x:s*4.4,z}
  motion40(p,s*.8,0);assert(Math.abs(p.x)<=4.5)
 }
 for(const landing of [43,101,167,233,299])for(const k of [0,15,22,25,30,31,36,37,39,40,41,42,45,46]){
  for(const [x,z] of [[32.129,landing+.909*s],[-36.469,landing+5.489*s]]){
   visit({x,z,yaw:-1,pitch:-.1},k,.12)
  }
 }
}
// A door is traversable only while perfectly aligned, open and parked.
// Walk from platform through threshold, down each aisle and back. Repeat
// in every direction with a camera boom pointed through the opening.
const {metroAt41,freshMetro41,validMetro41,doorway41}=Function('clamp','turn17',
 source('metro42.js')+'\n'+source('trip42.js')+
 '\nreturn {metroAt41,freshMetro41,validMetro41,doorway41}')(clamp,turn17)
let trips=0
for(let origin=0;origin<5;origin++)for(let to=0;to<5;to++){
 if(to===origin)continue
 const m=freshMetro41(origin)
 track(m)
 for(const side of [-1,1]){
  const start={x:31.46,z:m.z+.9*side}
  motion40(start,2.54,0)
  assert(Math.abs(start.x-34)<.001)
  motion40(start,0,5.7*side)
  assert(Math.abs(start.z-m.z)<=4.75&&Math.abs(start.z-m.z)>4.68)
  motion40(start,-3.8,0)
  assert(start.x>=33.22)
  motion40(start,0,m.z-start.z)
  motion40(start,-2.56,0)
  assert(start.x<31)
 }
 const p={x:34,z:m.z,yaw:0,pitch:0}
 for(let frame=0;frame<620;frame++){
  const a=metroAt41(origin,to,frame/20)
  const offset=p.z-m.z
  p.z+=a.z-m.z
  Object.assign(m,a)
  assert(validMetro41(JSON.parse(JSON.stringify(m))))
  assert(Math.abs(p.z-m.z-offset)<1e-7)
  if(a.speed!==0)motion40(p,0,.116*Math.sign(to-origin))
  assert(inside40(p.x,p.z))
  camera(p,frame*.3)
  if(a.target===-1)break
  const door={x:34,z:m.z}
  motion40(door,-3,0)
  assert(door.x>=33.22)
  const platform={x:31,z:freshMetro41(origin).z}
  motion40(platform,3,0)
  assert(platform.x<=32.13)
 }
 assert.equal(m.stop,to)
 // E from either end of the aisle should first recenter then step out.
 assert(Math.abs(p.z-m.z)>4.68)
 const q={cross:-1}
 for(let j=0;j<160&&q.cross;j++){
  const input=doorway41(p,q,m,.05)
  const distance=input.w?Math.min(2.17*.05,input.limit):0
  motion40(p,-Math.sin(p.yaw)*distance,-Math.cos(p.yaw)*distance)
  assert(inside40(p.x,p.z))
 }
 assert(!q.cross&&p.x<31)
 visit({...p,yaw:Math.PI*.5,pitch:0},13,.1)
 trips++
 track(null)
}
assert.equal(trips,20)
if(failures.length)console.log(JSON.stringify(failures.slice(0,6)))
assert.equal(failures.length,0)
console.log('South Port navigation passed',{journeys,frames,rays,trips})
