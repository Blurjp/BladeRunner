// Simulate actual cabin, elevation, collision and air controllers at every site.
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const read=name=>JSON.parse(source(name))
const plain=name=>source(name).replace(/^import .*$/gm,'')
const game=source('game.js')
// Load the matching physical collision volume with the sampled street.
const bay=game.includes("if(seatBlock47(x,z))")?plain('stand47.js').replace(/^export .*$/gm,'')+'\n':''
const lanes=bay+game.slice(game.indexOf('const buildings40=['),game.indexOf('function block40('))
const names=['spots39','arm40','guide40','route40','upgrade42','validMetro41','metroAt41','landing43','clear41','fieldPick43','surfaces43','airStep41','validShip41','park41','boardStep42',
 'guideCabin42','cabinInput42','boardTag42','localGuide43','localWay43','localInput43','ride43','apron43',
 'blank41','motion40','elev43','inside40','outsideShip43','validate41','keyBoard42','land42','dispatch41',
 'liftNear43','rampNear43','z41','hold43','takeoff41','roofWalk43','height43','placeValid43','shore41']
const turn17=a=>Math.atan2(Math.sin(a),Math.cos(a))
const m=Function('register44','legacy42','tides42','dawn43','script39','clamp','turn17','T',
 ['let keys={};function bell39(){}',plain('half39.js'),plain('metro43.js'),lanes,
  ...['blocks','city','pier','deck','lift','chart','register','loft','walk'].map(file=>plain(file+'44.js')),
  'return {'+names.join(',')+',bind(d){district43=d;activeShip42=d.ship;activeTrack41=d.rail;keys={}}}'
 ].join('\n'))(read('crossing44.json'),read('crossing41.json'),read('crossing42.json'),read('crossing43.json'),read('halffare39.json'),T.MathUtils.clamp,turn17,T)

const {spots39,inside40,motion40,arm40,guide40,route40}=m
const d=m.blank41()
m.bind(d)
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
 while(q.target>=0&&time<305&&stalled<160){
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

for(const [,x,z,yaw] of spots39.slice(0,63))for(let i=0;i<(process.env.STRESS44?spots39.length:63);i++){
 if(!process.env.STRESS44 && (i%4||z<50))continue
 visit({x,z,yaw,pitch:0},i,.1)
}
for(const id of Array.from({length:104},(_,i)=>36+i)){
 const {x,z}=m.apron43(id)
 visit({x,z,yaw:0,pitch:0},55,.082)
}
for(const x of [0,2.25,15.8,-11.6,-20.5,20.5,70.93,-71.33]){
 const z=Math.abs(x)<50?435.5:230
 Object.assign(d.ship,m.park41(6),m.landing43(x,z),{field:true})
 for(const i of [43,44,45,46,47,48,55,62])visit({x:x+5.36,z,yaw:0,pitch:0},i,.071)
}
if(failures.length)console.log('Failures',failures.length,JSON.stringify(failures.slice(0,3)))
assert.equal(failures.length,0)
let migrations=0,trainFrames=0
for(let s=0;s<7;s++)for(let t=0;t<7;t++){
 if(s===t)continue
 for(let u=0;u<37;u+=.085){
  const train=m.metroAt41(s,t,u)
  assert(m.validMetro41(train));trainFrames++
 }
}
for(let s=0;s<5;s++){
 for(const count of [4,8]){
  const x=m.blank41()
  x.files=x.files.slice(0,count)
  const a=x.ship=m.park41(s)
  if(count===4)delete x.board
  for(const k of ['roof','aim','hatch','field'])delete a[k]
  delete x.level;delete x.elevator
  for(const k of ['park','free','ascend','route','descend']){
   const copy=JSON.parse(JSON.stringify(x)),b=copy.ship,p={x:-41.79,z:b.z+2.18}
   const v={sky28:{cross41:copy,court40:{mode:'walk'},half39:{on:true,mode:'walk',pos:p}}}
   if(k!=='park'){
    Object.assign(b,{pilot:true,phase:k,y:25,dest:k==='free'?-1:(s+1)%5,z:k==='descend'?m.z41[(s+1)%5]:b.z+19.05})
    if(count===8)copy.board.phase='air'
   }else{p.x=-35;p.z=b.z}
   m.upgrade42(v);m.validate41(v);migrations++
  }
 }
}
console.log('V44 journeys passed',{journeys,frames,rays,trainFrames,migrations})
