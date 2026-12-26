// Exercise both movement controllers through the same eight scenes. Only
// the legacy save supplies a starting point. All travel uses player keys.
import assert from 'node:assert/strict'
import {tour54} from './tour54.mjs'
import {history55} from './inside55.mjs'
import {history59,readFare59,exportWorld59} from './fare59.mjs'
import {arc59,sky59} from './outside59.mjs'
import {actCase54,caseContext54,cue54,readCase54,tickCase54,validCase54} from './case54.mjs'
import {floor53,walkTo53} from './pilot53.mjs'
import {notes54,panel54} from './view54.mjs'
import {actLocal57,steer57,near57,validLocal57,path57,walkable57,stops57} from './walk57.mjs'
import {timing56,liftPose56} from './car56.mjs'
import {climate57} from './weather57.mjs'

const start=tour54()
for(const id of start.play)if(id==='atgraft'&&start.w.pool54?.done)break
const count={histories:0,steps:0,scenes:0,rides:0,restores:0,locked:0,exports:0}
const dt=.08,level=w=>w.p.level56??0
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const snap=o=>JSON.parse(JSON.stringify(o))
const prior=['ride55','night56','show57','delivery58']
for(let seed=0;seed<6;seed++){
 const legacy=structuredClone(start.w)
 const h=history59(seed,history55(legacy))
 for(const k of prior)legacy[k]=h[k]
 legacy.weather=seed%5
 const old=snap(legacy)
 let w=readCase54({west58:legacy}),game=readFare59({west58:legacy})
 assert.ok(w&&validCase54(w)&&game&&validLocal57(game))
 assert.equal(climate57(w.weather),game.weather)
 assert.deepEqual(arc59(w).targets,['alley'])
 assert.deepEqual(arc59(game).targets,['alley'])
 const q={keys:{},pulse:0,walk:null,clock:0},local={keys:{},walk:null}
 const baseline=snap(game.world),tag='seed '+seed+' '
 const hud=()=>panel54(w,q,(k,t)=>'['+k+'] '+t,true)
 function reuse(){
  const host=readCase54({west59:snap(w)}),file=readFare59(snap(game))
  assert.ok(host&&validCase54(host),tag+'Wren restore')
  assert.ok(file&&validLocal57(file),tag+'local restore')
  for(const k of ['p','talk','inShow57','weather','car56','outside59',...prior])
   assert.deepEqual(host[k],w[k],tag+'Wren '+k)
  assert.deepEqual(file,game,tag+'local save')
  assert.deepEqual(arc59(host),arc59(file))
  w=host
  game=file
  count.restores++
 }
 function portable(){
  const saved=exportWorld59(game)
  assert.ok(saved.west59&&!saved.west58&&!saved.west57)
  assert.deepEqual(saved.west59.p,old.p,'Export moved the Wren player')
  assert.ok(!saved.west59.car56&&!saved.west59.inShow57)
  assert.deepEqual(saved.west59.outside59,w.outside59)
  assert.deepEqual(arc59(readCase54(saved)),arc59(w))
  assert.deepEqual(arc59(readFare59(saved)),arc59(w))
  assert.deepEqual(game.world,baseline)
  count.exports++
 }
 function press(k){
  const before={...w.p},localBefore={...game.p}
  assert.ok(actCase54(w,q,k),tag+'Wren key '+k+' '+JSON.stringify(w.p))
  assert.ok(actLocal57(game,local,k),tag+'local key '+k+' '+JSON.stringify(game.p))
  assert.ok(distance(before,w.p)<1e-6&&distance(localBefore,game.p)<1e-6,'Input teleported player')
  assert.deepEqual(w.outside59,game.outside59)
  assert.equal(w.talk,game.talk)
 }
 function advance(){
  const a={...w.p},b={...game.p}
  const car=w.car56,was=level(w),prev=liftPose56(w)
  tickCase54(w,q,dt);steer57(game,local,dt)
  count.steps++
  for(const [oldP,p,speed,floor] of [[a,w.p,2.78,floor53],[b,game.p,3.45,walkable57]]){
   assert.ok(distance(oldP,p)<speed*dt+.0001,tag+'unbounded stride')
   assert.notEqual(floor(p.x,p.z,p.level56??0),null,tag+'off the floor')
  }
  assert.equal(level(w),level(game))
  assert.deepEqual(w.car56,game.car56)
  if(!car){assert.equal(level(w),was);return}
  assert.equal(distance(a,w.p)+distance(b,game.p),0)
  const pose=liftPose56(game)
  assert.deepEqual(pose,liftPose56(w))
  assert.ok(pose.door>=0&&pose.door<=1)
  assert.ok(Math.abs(pose.height-prev.height)<.1)
  assert.ok((pose.height-prev.height)*(car.to-car.from)>=-1e-8)
  if(pose.height!==prev.height)assert.equal(pose.door,0)
  if(w.car56)assert.equal(level(w),was)
  else assert.equal(level(w),car.to)
 }
 function walk(k,id){
  press(k)
  const quay=id==='lift'?'merrowLift'+level(w):id==='cradle'?'windowLift'+level(w):id
  assert.equal(q.walk?.id,quay,tag+'Wren lead')
  assert.equal(local.walk?.id,id,tag+'local lead')
  for(let i=0;i<1600&&(q.walk||local.walk);i++)advance()
  assert.ok(!q.walk&&!local.walk,tag+'incomplete route')
  assert.equal(caseContext54(w).near,quay)
  assert.equal(near57(game),id)
  assert.ok(distance(stops57[id],w.p)<.001&&distance(stops57[id],game.p)<.001)
  reuse()
 }
 function blocked(target){
  // The bedroom and its window share a storey, but neither controller
  // may create a direct path through the sealed rear wall.
  assert.equal(path57(game.p,stops57[target],level(game)),null)
  assert.equal(walkTo53(w,q,target),false)
  assert.ok(!q.walk)
  count.locked++
 }
 function ride(key,name,to){
  const from=level(w)
  walk(key,name)
  if(from)blocked(name==='cradle'?(from===2?'room':'press'):(from===2?'pane':'bell'))
  const heading=name==='cradle'?'Window cradle':'Merrow lift'
  assert.equal(hud().heading,heading)
  assert.ok(hud().actions.includes('['+(7+to)+']'))
  press(String(7+to))
  assert.deepEqual(w.car56,{from,to,time:0})
  assert.deepEqual(game.car56,w.car56)
  assert.equal(liftPose56(w).door,1)
  assert.equal(hud().heading,heading)
  for(const k of ['e','g','j','7','8','9']){
   assert.equal(actCase54(w,q,k),false)
   assert.equal(actLocal57(game,local,k),false)
  }
  const total=timing56(from,to)
  advance()
  assert.ok(liftPose56(w).door>0&&liftPose56(w).door<1)
  for(let i=0;i<32&&w.car56.time<total*.49;i++)advance()
  const half=liftPose56(w)
  assert.ok(half.height>Math.min(from,to)&&half.height<Math.max(from,to)&&!half.door)
  reuse()
  assert.deepEqual(half,liftPose56(w))
  const shifted={...w,p:{...w.p,x:w.p.x+.24}}
  assert.ok(!validCase54(shifted)&&!validLocal57({...game,p:shifted.p}))
  assert.ok(!readCase54({west59:{...w,car56:{from,to,time:total}}}))
  assert.ok(!validLocal57({...game,car56:{from,to,time:total}}))
  if(from===0)portable()
  for(let i=0;i<64&&w.car56;i++)advance()
  assert.ok(!w.car56&&!game.car56)
  assert.equal(level(w),to)
  assert.deepEqual(liftPose56(w),{height:to,level:to,door:1,occupied:false})
  reuse()
  count.rides++
 }
 function scene(place,key='g'){
  walk(key,place)
  assert.ok(hud().actions.includes('Investigate'),tag+place)
  press('e')
  const stamp=climate57(w.weather)
  if(place==='pane'){
   assert.equal(arc59(w).sky,stamp)
   press('z')
   assert.equal(arc59(w).sky,stamp)
   assert.equal(arc59(game).sky,stamp)
   for(let i=0;i<4&&game.weather!==climate57(w.weather);i++)assert.ok(actLocal57(game,local,'z'))
   assert.equal(game.weather,climate57(w.weather))
  }
  let lines=0
  while(w.talk){
   const r=cue54(w)
   assert.equal(r.place,place)
   assert.equal(r.at,arc59(game).row.at)
   assert.ok(hud().line.includes(r.text))
   if(lines===0){
    assert.ok(w.inShow57)
    const log=snap(w.outside59)
    reuse()
    press('escape')
    assert.ok(!w.inShow57&&hud().actions.includes('Resume'))
    reuse()
    press('e')
    assert.deepEqual(w.outside59,log)
    assert.equal(cue54(w).at,r.at)
   }
   const ids=r.choices.map(([k])=>k)
   const desired=seed%2?['credit','ask','own','ear',sky59[stamp][2],['red','amber','green'][arc59(w).catches]]:[]
   const index=ids.findIndex(k=>desired.includes(k))
   press(ids.length===1?'e':String(1+Math.max(0,index)))
   assert.ok(++lines<50,tag+'scene stalled '+place)
  }
  assert.ok(!game.talk&&!w.inShow57)
  count.scenes++
 }
 scene('alley')
 scene('shed')
 assert.deepEqual(arc59(w).targets,['bell','pane'])
 const alt=seed%2,up=alt?'j':'g',first=alt?'pane':'bell',second=alt?'bell':'pane'
 ride(up,'cradle',alt?2:1)
 scene(first,up)
 ride('g','cradle',alt?1:2)
 scene(second)
 ride('g','cradle',0)
 scene('desk')
 ride('g','lift',2)
 scene('room')
 ride('g','lift',0)
 scene('shed')
 scene('alley')
 const end=arc59(w)
 assert.ok(end.done)
 assert.equal(end.result.first,first)
 assert.deepEqual(end,arc59(game))
 assert.ok(notes54(w).some(([,text])=>text===end.book.at(-1)))
 for(const k of prior)assert.deepEqual(w[k],old[k])
 portable()
 const campaign={sky28:{cross41:{fare48:{wren51:old}}},lostProperty:[17,99]}
 const transfer=readFare59(campaign)
 assert.ok(transfer)
 transfer.outside59=snap(w.outside59)
 const copy=exportWorld59(transfer)
 assert.deepEqual(copy.lostProperty,campaign.lostProperty)
 assert.deepEqual(copy.sky28.cross41.fare48.wren51.outside59,w.outside59)
 assert.ok(!old.outside59)
 count.histories++
}
console.log('Outside Room · Wren and standalone travel',count)
