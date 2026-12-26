// Load the production air controller and street save validators. No flight
// math is copied into the test. Only renderer and rig animation calls are stubbed.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const js=f=>read(f+'.js').replace(/^import .*$/gm,'')
const noop=()=>{},labels=new Set()
const page={createElement:()=>({getContext:()=>({fillRect:noop,beginPath:noop,arc:noop,stroke:noop,fillText:name=>labels.add(name)})})}
const source=[
 js('half39'),js('lanes40').replace('function inside40(x,z)','function core41(x,z)'),
 js('city42'),js('blocks42'),js('metro42'),js('pier42'),js('trip42'),js('hull42'),js('deck42'),
 'let keys={}',
 'return {park41,takeoff41,dispatch41,airStep41,validShip41,clear41,roofs41,towers41,blank41,validate41,z41,pier41,key41,motion40,inside40,boardTag42,guideCabin42,cabinInput42,boardStep42,land42,upgrade42,activate:(ship,k)=>{activeShip42=ship;keys=k}}'
].join('\n')
const {park41,takeoff41,dispatch41,airStep41,validShip41,clear41,roofs41,towers41,blank41,
 validate41,z41,pier41,key41,motion40,inside40,boardTag42,guideCabin42,cabinInput42,boardStep42,land42,upgrade42,activate}=Function('script39','legacy42','tides42','T','V','clamp','turn17','document','save','hud28','bell39','pose22','stepPilot35','solve17',source)(
 JSON.parse(read('halffare39.json')),JSON.parse(read('crossing41.json')),JSON.parse(read('crossing42.json')),T,T.Vector3,
 T.MathUtils.clamp,a=>Math.atan2(Math.sin(a),Math.cos(a)),page,noop,noop,noop,noop,noop,noop)
assert.deepEqual(z41,[43,101,167,233,299])
assert.deepEqual(roofs41.slice(0,towers41().length),towers41())
let frames=0,flights=0,reloads=0,denied=0
const phases=new Set()
const copy=x=>JSON.parse(JSON.stringify(x))
const state=blank41()
function envelope(a){
 // While a.pilot is true, Eli's saved feet stay at the embarkation pad.
 return {sky28:{half39:{on:true,mode:'walk',pos:{x:-36.42,z:z41[a.stop]}},
  court40:{mode:'walk'},cross41:{...state,ship:a,board:{phase:a.pilot?'air':'foot',t:0}}}}
}
function checkpoint(a){
 const data=copy(envelope(a))
 validate41(data)
 assert(validShip41(data.sky28.cross41.ship))
 reloads++
 return data.sky28.cross41.ship
}
function step(a,k,dt){
 const snap=frames%37===0?checkpoint(a):null
 const {x,y,z}=a,answer=airStep41(a,k,dt)
 assert(validShip41(a),'Bad step '+JSON.stringify(a))
 assert(clear41(a.x,a.y,a.z),'Collision '+JSON.stringify(a))
 assert(Math.hypot(a.x-x,a.z-z)<=dt*32+.051,'Horizontal jump')
 assert(Math.abs(a.y-y)<=dt*12+.0001,'Altitude jump')
 if(snap){
  assert.equal(airStep41(snap,k,dt),answer)
  assert.deepEqual(copy(snap),copy(a))
 }
 phases.add(a.phase);frames++
 return answer
}
function run(a,duration,k,dt=1/30){
 for(let j=0;j<Math.round(duration/dt);j++)step(a,k,dt)
}
function launch(pad,dt=1/60){
 const a=park41(pad)
 assert(validShip41(a))
 assert(!dispatch41(a,pad))
 for(const pick of [-1,.2,5,9,null,NaN])assert(!dispatch41(a,pick))
 assert.deepEqual(a,park41(pad))
 assert(takeoff41(a))
 assert(!takeoff41(a))
 for(let j=0;j<6/dt&&a.phase==='lift';j++)step(a,{w:true},dt)
 assert.equal(a.phase,'free')
 assert.equal(a.pilot,true)
 assert.equal(a.z,z41[pad])
 return checkpoint(a)
}
function dock(a,pad,dt=1/30,started=false){
 const pilot=a.pilot
 if(!started)assert(dispatch41(a,pad))
 const seen=new Set()
 let message=''
 for(let j=0;j<64/dt&&a.phase!=='park';j++){
  if(!seen.has(a.phase)){
   seen.add(a.phase)
   a=checkpoint(a)
  }
  assert.equal(a.pilot,pilot)
  assert.equal(a.dest,pad)
  message=step(a,{w:true,a:true,e:true},dt)
 }
 assert.equal(message,pilot?'Docked':'Nightjar ready')
 assert.deepEqual(a,park41(pad))
 assert(seen.has('descend'))
 flights++
 return checkpoint(a)
}
for(const dt of [1/90,1/30,.075,.113]){
 for(const from of z41.keys())for(const to of z41.keys()){
  if(from!==to){
   // Call an unoccupied vehicle and fly back in it.
   const empty=dock(park41(from),to,dt)
   assert(takeoff41(empty))
   dock(empty,from,dt)
  }
  const a=launch(from,dt)
  run(a,1.47,{w:true,e:true,shift:true},dt)
  assert(a.v>20&&a.lift>8&&a.z>z41[from]+12)
  run(a,.86,{w:true,e:true,x:true},dt)
  assert(Math.abs(a.v)<.1&&Math.abs(a.lift)<.1,'Brake overrides held controls')
  run(a,.41,{a:true},dt)
  assert(a.bank<0&&a.yaw<0)
  const oldX=a.x
  run(a,.78,{w:true},dt)
  assert(a.x>oldX+1)
  run(a,.62,{s:true,d:true,q:true},dt)
  assert(a.bank>0&&a.v<0&&a.lift<0)
  dock(a,to,dt)
 }
}
// Smoke the true upper and lower travel limits, including a sustained descent
// onto a rooftop. Attempt the same wall at walking and boost speeds.
for(const [x,z,w,d,h] of roofs41){
 if(Math.abs(x)>47||z>332)continue
 assert(!clear41(x,10,z))
 assert(!clear41(x+w*.5,10,z+d*.5))
 const top=Math.max(...roofs41.filter(([X,Z,W,D])=>
  Math.abs(x-X)<W/2+5.68&&Math.abs(z-Z)<D/2+5.68).map(row=>row[4]))
 assert(top>=h&&clear41(x,top+9,z))
 const a={...launch(0,.075),x,z,y:79}
 run(a,10,{q:true},.075)
 assert(a.y>=top&&a.y<top+4.6)
 dock(a,2,.075)
}
for(const shift of [false,true])for(const dt of [1/60,.075,.12]){
 const a={...launch(1,dt),x:-40,z:91,y:14,yaw:-Math.PI/2}
 let warned=false
 for(let t=0;t<3;t+=dt)if(step(a,{w:true,shift},dt))warned=true
 assert(warned&&a.x< -25&&a.x> -36)
 run(a,8,{e:true},dt)
 assert(a.y<=118&&a.y>=85)
 run(a,2,{arrowup:true},dt)
 assert(a.x> -19)
 dock(a,1,dt)
}
const edge=launch(4)
run(edge,10,{w:true,shift:true,e:true})
assert(edge.z<=332&&edge.z>325&&edge.y<=118)
run(edge,16,{control:true})
assert(edge.y>=7.5&&edge.y<11)
dock(edge,0)
const south=launch(0)
run(south,5,{q:true})
assert(south.y>=12)
run(south,7,{s:true})
assert(south.z>=31)
dock(south,2)
// A real keyboard destination followed by cancel, a new course and landing.
const pilot=launch(1),r={d:envelope(pilot).sky28,stage38:{walk39:{}}}
assert(key41(r,'v'));assert(pilot.view)
assert(key41(r,'1'));assert.equal(pilot.dest,0)
while(pilot.phase==='ascend')step(pilot,{},.04)
run(pilot,1.2,{})
assert(key41(r,'escape'));assert.equal(pilot.phase,'free')
assert.equal(pilot.dest,-1)
assert(key41(r,'3'));assert.equal(pilot.dest,2)
dock(pilot,2,.04,true)
// Malformed saves must never result in an invalid animation or snap an
// aircraft from one point of the map to another when it next touches down.
const free=launch(1),waiting=park41(0)
for(const patch of [
 {x:NaN},{y:Infinity},{z:-3},{v:75},{lift:22},{bank:11},{yaw:4.4},
 {x:48},{z:333},{y:119},{y:5},{pilot:false},{view:1},{phase:'taxi'},
 {x:-7.5,z:91,y:13},{x:-41,z:45,y:8},{stop:-1},{dest:0},
 {phase:'lift',z:107},{phase:'lift',x:-39},{phase:'lift',y:52},
 {phase:'route',dest:1,y:4},{phase:'ascend',dest:1,pilot:false,x:-36},
 {phase:'descend',x:-40,dest:1},{phase:'descend',dest:2},
 {phase:'park',pilot:false,x:-39,y:1.29}
]){
 const a={...free,...patch}
 assert(!validShip41(a),'Accepted invalid ship '+JSON.stringify(patch))
 assert.throws(()=>validate41(envelope(a)))
 denied++
}
for(const invalid of [null,{},[],false,{...waiting,pilot:true},{...waiting,dest:0}]){
 assert(!validShip41(invalid))
 denied++
}
for(const board of [null,{}, {phase:'air',t:.01},{phase:'bad',t:0},
 {phase:'seat',t:0},{phase:'foot',t:0},{phase:'air',t:-.03}]){
 const data=copy(envelope(free))
 data.sky28.cross41.board=board
 assert.throws(()=>validate41(data))
 denied++
}
// The airborne V41 save retained a pier reference and did not have a
// boarding field. Re-enter flight without dropping through the cabin floor.
const legacy=copy(envelope(free))
delete legacy.sky28.cross41.board
legacy.sky28.cross41.files.length=4
Object.assign(legacy.sky28.cross41.ship,{phase:'route',x:-39,y:66,z:204,dest:1})
upgrade42(legacy)
validate41(legacy)
assert.equal(legacy.sky28.cross41.board.phase,'air')
assert.equal(legacy.sky28.cross41.ship.phase,'ascend')
const save=envelope(free)
save.sky28.half39.pos.x=0
assert.throws(()=>validate41(save))

const shallow={...free,phase:'route',x:20,y:17,z:105,dest:0}
assert(!validShip41(shallow))
assert.throws(()=>validate41(envelope(shallow)));denied++


// Check both directions from either edge of the ramp, all four cabin corners,
// and beside the armrest. Holding movement must cancel any guided path.
let cabinRoutes=0
for(const pad of z41.keys()){
 const a=park41(pad)
 activate(a,{})
 for(const x of [-36.475,-37.55,-39.42,-39.91,-40.51,-41.555,-42.085])
 for(const dz of [-1.88,-.732,0,.732,1.58,1.7,2.413]){
  if(!inside40(x,a.z+dz))continue
  for(const goal of ['chair','exit'])for(const dt of [1/60,.12]){
   const p={x,z:a.z+dz,yaw:Math.PI,pitch:.2},q={}
   guideCabin42(q,p,a,goal)
   let speed=0
   for(let j=0;q.way42&&j<14/dt;j++){
    const cmd=cabinInput42(q,p,dt)
    speed=cmd.w?T.MathUtils.damp(speed,2.17,19,dt):0
    const dist=Math.min(cmd.limit??Infinity,speed*dt)
    motion40(p,-Math.sin(p.yaw)*dist,-Math.cos(p.yaw)*dist)
    assert(inside40(p.x,p.z))
    if(x> -39.9&&goal==='exit')assert(p.x>=x-.037,'Exit must not lead back into the cabin')
   }
   assert(!q.way42,JSON.stringify({goal,x,dz,p,dt}))
   if(goal==='chair')assert.equal(boardTag42({ship:a,board:{phase:'foot'}},p),'chair')
   else assert(Math.hypot(p.x+35.5,p.z-a.z)<.045)
   cabinRoutes++
  }
 }
 const p={x:-36.42,z:a.z,yaw:0,pitch:0},q={}
 guideCabin42(q,p,a,'chair')
 activate(a,{w:true})
 assert(cabinInput42(q,p,.02).w);assert(!q.way42)
 const old=copy(envelope(a))
 old.sky28.half39.pos.x=-36.879
 delete old.sky28.cross41.board
 old.sky28.cross41.files.length=4
 upgrade42(old)
 validate41(old)
 assert.equal(old.sky28.cross41.files.length,8)
 assert.equal(old.sky28.cross41.board.phase,'foot')
}
activate(null,{})

// Drive the same seat, doors and flight shell used in the district. The
// fixture substitutes a simple bind rig for the imported actor. The production
// seat solver and cameras still receive the actual moving aircraft transform.
const sc=new T.Scene(),cam=new T.PerspectiveCamera()
const screen={c:cam,time:0,stage38:{}}
const pier=pier41(screen,sc),held=new Set(),freed=new Set()
function track(o){
 if(!o||held.has(o))return
 held.add(o);o.addEventListener('dispose',()=>freed.add(o))
}
sc.traverse(o=>{
 if(o.isInstancedMesh)track(o)
 track(o.material);track(o.material?.map);track(o.geometry)
})
for(let i=1;i<=5;i++)assert(labels.has('NIGHTJAR   0'+i))
const body=new T.Group(),shadow=new T.Group(),bones={}
for(const name of ['pelvis','spine_01','spine_02','neck','foot_l','foot_r','hand_l','hand_r']){
 const joint=new T.Bone()
 body.add(joint)
 bones[name]=joint
}
bones.pelvis.position.y=.946
const actor={a:{o:body,shadow},hero:{avatar:{look35:{bones}}}}
const modes=new Set()
let cameraSteps=0,boardings=0,doors=0
for(const pad of z41.keys())for(const dt of [1/60,.086,.12]){
 const q=screen.stage38.walk39={actor,near:42+pad,target:-1}
 const sky=screen.d=envelope(park41(pad)).sky28
 const {cross41:d,half39:{pos:p}}=sky,a=d.ship
 const press=k=>assert(key41(screen,k),'Ignored '+k)
 activate(a,{})
 Object.assign(p,{yaw:Math.PI/2,pitch:0,first:false})
 let speed=0
 function tick(){
  const old=a.pilot
  boardStep42(d,q,p,dt)
  step(a,{},dt)
  if(old&&!a.pilot)land42(d,p,q)
  if(d.board.phase==='foot'){
   const x=p.x,z=p.z,cmd=cabinInput42(q,p,dt)
   speed=cmd.w?T.MathUtils.damp(speed,2.17,19,dt):0
   const dxy=Math.min(cmd.limit??Infinity,speed*dt)
   motion40(p,-Math.sin(p.yaw)*dxy,-Math.cos(p.yaw)*dxy)
   assert(inside40(p.x,p.z))
   assert(Math.hypot(p.x-x,p.z-z)<=2.17*dt+1e-6)
   body.position.set(p.x,.025,p.z)
   cam.position.set(p.x+1.9,2,p.z)
   cam.lookAt(p.x,1.6,p.z)
  }
  screen.time+=dt
  pier.step(dt,p,a,q,d.board)
  modes.add(d.board.phase);cameraSteps++
  assert(pier.hull.visible)
  assert(Math.abs(pier.hull.position.y-(a.y-1.29))<1e-6)
  assert(cam.position.toArray().every(Number.isFinite))
  assert(cam.projectionMatrix.elements.every(Number.isFinite))
  assert(Math.abs(cam.quaternion.length()-1)<1e-6)
  if(['seat','open','air','seal'].includes(d.board.phase)){
   const joint=bones.pelvis.getWorldPosition(new T.Vector3())
   const socket=pier.hull.localToWorld(new T.Vector3(0,1.204,-2.4))
   assert(joint.distanceTo(socket)<.001,'Disconnected pelvis')
  }
  if(a.pilot&&a.view)assert(cam.position.distanceTo(pier.hull.position)<4.7)
  if(cameraSteps%8===0)validate41(copy({sky28:sky}))
 }
 function until(predicate,duration=11){
  let j=0
  while(!predicate()&&j++<duration/dt)tick()
  assert(predicate(),JSON.stringify([a,d.board,p,q.way42]))
  validate41(copy({sky28:sky}))
 }
 tick()
 press('e');assert(q.way42)
 until(()=>!q.way42)
 assert.equal(boardTag42(d,p),'chair')
 press('e')
 assert.equal(d.board.phase,'sit')
 until(()=>d.board.phase==='seat')
 assert(!a.pilot)
 press('e');assert.equal(d.board.phase,'seal')
 tick();tick();press('escape')
 assert.equal(d.board.phase,'open')
 until(()=>d.board.phase==='seat')
 assert.equal(a.phase,'park')
 press('e')
 until(()=>a.phase==='free')
 assert.equal(d.board.phase,'air');assert(a.view)
 press('v');tick();assert(!a.view)
 press('v');tick();assert(a.view)
 const dest=(pad+2)%5
 press(String(dest+1))
 assert.equal(a.dest,dest)
 until(()=>d.board.phase==='open',42)
 assert.equal(a.stop,dest)
 until(()=>d.board.phase==='seat')
 press('f')
 until(()=>d.board.phase==='foot')
 assert.equal(boardTag42(d,p),'chair')
 press('r');assert(q.way42)
 until(()=>!q.way42)
 assert(p.x> -36&&Math.abs(p.z-z41[dest])<.1)
 assert.equal(boardTag42(d,p),'')
 boardings++
 for(const offset of [-.72,.72]){
  const walker={x:-36,z:z41[dest]+offset}
  motion40(walker,-5,0)
  assert(walker.x< -40.9)
  motion40(walker,0,-offset)
  motion40(walker,5,0)
  assert(walker.x> -36.1)
  const outside={x:-36,z:z41[dest]+offset*1.2}
  motion40(outside,-5,0)
  assert(outside.x>=-36.47)
  doors++
 }
}
activate(null,{})
pier.dispose()
assert.equal(freed.size,held.size)
assert.equal(sc.children.length,0)
assert.deepEqual([...phases].sort(),['ascend','descend','free','lift','park','route'])
assert.deepEqual([...modes].sort(),['air','foot','open','rise','seal','seat','sit'])
console.log('Nightjar / cabin and flight PASS',{flights,frames,reloads,denied,cabinRoutes,boardings,doors,cameraSteps})
