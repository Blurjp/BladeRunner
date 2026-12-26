// Load the production air controller and street save validators. No flight
// math is copied into the test. The small hull fixture stands in for the GLB.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const js=f=>read(f+'.js').replace(/^import .*$/gm,'')
const noop=()=>{},labels=new Set()
const page={createElement:()=>({getContext:()=>({fillRect:noop,fillText:name=>labels.add(name)})})}
const source=[
 js('half39'),js('lanes40').replace('function inside40(x,z)','function core41(x,z)'),
 js('city41'),js('blocks41'),js('metro41'),js('pier41'),js('trip41'),
 'return {park41,takeoff41,dispatch41,airStep41,validShip41,clear41,roofs41,towers41,blank41,validate41,z41,pier41,key41}'
].join('\n')
const {park41,takeoff41,dispatch41,airStep41,validShip41,clear41,roofs41,towers41,blank41,
 validate41,z41,pier41,key41}=Function('script39','story41','T','V','clamp','turn17','document','save','hud28',source)(
 JSON.parse(read('halffare39.json')),JSON.parse(read('crossing41.json')),T,T.Vector3,
 T.MathUtils.clamp,a=>Math.atan2(Math.sin(a),Math.cos(a)),page,noop,noop)
assert.deepEqual(z41,[43,101,167])
assert.deepEqual(roofs41.slice(0,towers41().length),towers41())
let frames=0,flights=0,reloads=0,denied=0
const phases=new Set()
const copy=x=>JSON.parse(JSON.stringify(x))
const state=blank41()
function envelope(a){
 // While a.pilot is true, Eli's saved feet stay at the embarkation pad.
 return {sky28:{half39:{on:true,mode:'walk',pos:{x:-36.42,z:z41[a.stop]}},
  court40:{mode:'walk'},cross41:{...state,ship:a}}}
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
 for(const pick of [-1,.2,3,9,null,NaN])assert(!dispatch41(a,pick))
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
 if(Math.abs(x)>47||z>200)continue
 assert(!clear41(x,10,z))
 assert(!clear41(x+w*.5,10,z+d*.5))
 assert(clear41(x,h+9,z))
 const a={...launch(0,.075),x,z,y:79}
 run(a,10,{q:true},.075)
 assert(a.y>=h&&a.y<h+4.6)
 dock(a,2,.075)
}
for(const shift of [false,true])for(const dt of [1/60,.075,.12]){
 const a={...launch(1,dt),x:-40,z:91,y:14,yaw:-Math.PI/2}
 let warned=false
 for(let t=0;t<3;t+=dt)if(step(a,{w:true,shift},dt))warned=true
 assert(warned&&a.x< -25&&a.x> -36)
 run(a,8,{e:true},dt)
 assert(a.y<=92&&a.y>=85)
 run(a,2,{arrowup:true},dt)
 assert(a.x> -19)
 dock(a,1,dt)
}
const edge=launch(2)
run(edge,10,{w:true,shift:true,e:true})
assert(edge.z<=200&&edge.z>193&&edge.y<=92)
run(edge,12,{control:true})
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
 {x:48},{z:201},{y:94},{y:5},{pilot:false},{view:1},{phase:'taxi'},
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
const save=envelope(free)
save.sky28.half39.pos.x=0
assert.throws(()=>validate41(save))

const shallow={...free,phase:'route',x:20,y:17,z:105,dest:0}
assert(!validShip41(shallow))
assert.throws(()=>validate41(envelope(shallow)));denied++
// Reparent the original hull for pad views and restore the main flight
// model's transform when exiting the district. Only pier resources are freed.
const owner=new T.Group(),body=new T.Group(),sc=new T.Scene()
owner.add(body)
body.position.set(1.3,4.98,20)
body.rotation.set(.2,-.7,.3);body.scale.setScalar(.67);body.visible=false
body.updateMatrix()
const initial=body.matrix.clone(),cam=new T.PerspectiveCamera()
let draws=0
const screen={c:cam,time:0,stage38:{},ferry33:{ship:{root:body,step:()=>draws++}}}
const pier=pier41(screen,sc),held=new Set(),freed=new Set()
function track(o){
 if(!o||held.has(o))return
 held.add(o);o.addEventListener('dispose',()=>freed.add(o))
}
sc.traverse(o=>{
 if(o.isInstancedMesh)track(o)
 track(o.material);track(o.material?.map);track(o.geometry)
})
assert.notEqual(body.parent,owner)
for(let i=1;i<=3;i++)assert(labels.has('NIGHTJAR   0'+i))
const ship=park41(1),p={x:-36.42,z:101}
for(let j=0;j<180;j++){
 if(j===30)takeoff41(ship)
 if(j===132)ship.view=true
 step(ship,j>128?{w:true}:{},.04)
 screen.time+=.04;pier.step(.04,p,ship)
 assert(body.visible&&body.position.x===ship.x&&body.position.z===ship.z)
 assert(Math.abs(body.position.y-ship.y)<.05)
 assert(cam.position.toArray().every(Number.isFinite))
 assert(cam.projectionMatrix.elements.every(Number.isFinite))
 assert(Math.abs(cam.quaternion.length()-1)<1e-6)
}
assert(draws>125&&ship.pilot)
pier.dispose()
assert.equal(freed.size,held.size)
assert.equal(sc.children.length,0)
assert.equal(body.parent,owner);assert.equal(body.visible,false)
body.updateMatrix()
assert(body.matrix.elements.every((n,i)=>Math.abs(n-initial.elements[i])<1e-6))
assert.deepEqual([...phases].sort(),['ascend','descend','free','lift','park','route'])
console.log('Nightjar / district flight PASS',{flights,frames,reloads,denied,phases:phases.size,draws})
