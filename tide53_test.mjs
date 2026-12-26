import assert from 'node:assert/strict'
import * as T from 'three'
import {firstTide51,validTide51,helm51} from './tide51.mjs'
import {firstTide53,channel51,berth53,validTide53,upgradeTide53,assist53,helm53} from './tide53.mjs'
import {makeGangway53} from './gangway53.js'

const copy=x=>JSON.parse(JSON.stringify(x))
const close=(x,y,eps=1e-6)=>assert(Math.abs(x-y)<eps,x+' / '+y)
const places=['home','west','orchard']
const dock=name=>({...firstTide53(),...berth53(name),dock:name})
const controls={w:{w:true},ahead:{w:true,a:true},back:{s:true},swing:{a:true,brake:true},stop:{brake:true}}
let frames=0,checks=0,reloads=0,trips=0,manual=0,peak=0
function check(b,detailed=false){
 frames++
 assert(validTide53(b),'invalid vessel state')
 if(b.dock){
  const mark=berth53(b.dock)
  assert.equal(b.auto,null)
  for(const id of ['x','z','heading'])assert.equal(b[id],mark[id])
  assert(Math.abs(b.heave)<.02&&Math.abs(b.pitch)<.003&&Math.abs(b.roll)<.003)
 }
 if(!detailed)return
 checks++
 // Sample the actual rotated edges of the hull against both fixed old
 // gangways, the new north fenders and each curved bank independently.
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 for(const u of [-5.7,-2.85,0,2.85,5.7])for(const v of [-1.59,1.59]){
  const x=b.x+c*u+s*v,z=b.z-s*u+c*v
  assert(x>=-1e-6&&x<=1470+1e-6)
  const river=channel51(x)
  assert(Math.abs(z-river.z)<river.width)
  if(x>=2&&x<=9||x>=1460&&x<=1467)assert(z<2.52)
  if(x>=1454.5)assert(z> -24.50)
 }
}
function sail(b,to,dt,weather,clean=false){
 const source=b.dock,t=b.time
 assert(assist53(b,to))
 let fast=0,turn=0,depth=0
 while(!b.dock&&b.time-t<160){
  const saved=frames%277?null:copy(b)
  const x=b.x,z=b.z
  helm53(b,dt,{weather});check(b,frames%37===0)
  if(clean){
   assert.equal(b.impact,0)
   assert(Math.hypot(b.x-x,b.z-z)<dt*24+.09,'discontinuous docking step')
  }
  if(saved){
   helm53(saved,dt,{weather});assert.deepEqual(saved,b);b=saved;reloads++
  }
  fast=Math.max(fast,b.speed)
  depth=Math.max(depth,Math.abs(b.z))
  turn=Math.max(turn,Math.abs(b.yaw))
 }
 assert.equal(b.dock,to,JSON.stringify(b))
 check(b,true);trips++
 if(clean){
  const short=source!=='home'&&to!=='home'
  if(short){
   assert(b.time-t>10&&b.time-t<24)
   assert(depth>21&&turn>.32&&fast>1.6&&fast<5)
  }else assert(fast>16&&fast<20)
 }
 peak=Math.max(peak,b.time-t)
 return b
}
assert.deepEqual(firstTide53(),firstTide51())
assert.deepEqual(berth53('orchard'),{x:1455.2,z:-21.98,heading:Math.PI})
for(const from of places)for(const to of places)if(from!==to){
 for(const [hz,weather] of [[6,1],[30,.57],[75,0]]){
  const b=dock(from);check(b,true)
  helm53(b,.1,{weather})
  sail(b,to,1/hz,weather,true)
 }
}
// Continuous keyboard-only crossings in calm water. Only the final
// low-speed catch is hands-free. No assist or position changes.
for(const [from,to,times] of [['west','orchard',[24,1,45,12,74]],['orchard','west',[16,1,54,5,74]]]){
 const b=dock(from)
 let j=0
 for(const name of ['back','stop','ahead','swing','stop']){
  const n=times[j++]
  for(let i=0;i<n;i++){
   helm53(b,.1,controls[name]);check(b,true)
   assert.equal(b.auto,null);assert.equal(b.impact,0)
  }
 }
 assert.equal(b.dock,to);manual++
}
for(const id of places){
 const b=dock(id)
 assert(assist53(b,id));assert.deepEqual(b,dock(id))
 for(const v of ['none','__proto__','constructor',{},['home'],3,undefined]){
  assert.equal(berth53(v),null)
  assert(!assist53(b,v));assert.deepEqual(b,dock(id))
 }
 for(const k of ['w','a','s','d','brake']){
  assert(assist53(b,id==='orchard'?'home':'orchard'))
  helm53(b,.16,{[k]:true,lights:false})
  assert.equal(b.auto,null);assert(!b.lights);check(b,true)
 }
 assert(assist53(b,null))
}
// Neither an over-fast pass nor a wrong heading should snap to the dock.
for(const change of [{speed:4},{heading:0},{z:-20.7}]){
 const b={...dock('orchard'),dock:null,...change}
 helm53(b,.01);assert(!b.dock);check(b,true)
}
{
 const hit={...firstTide53(),x:1456,z:-15,heading:Math.PI/2,dock:null,speed:14}
 for(let i=0;i<50&&!hit.impact;i++){helm53(hit,.05,{w:true});check(hit,true)}
 assert(hit.impact>.5);const before=hit.impact
 helm53(hit,.16);assert(hit.impact<before)
}
{
 // Identical integrator in the old channel, including weather and yaw.
 const b=firstTide51(),c=firstTide53()
 for(let i=0;i<138;i++){
  const input={w:true,d:i>119,weather:.66}
  helm51(b,.1,input);helm53(c,.1,input)
  assert.deepEqual(b,c)
 }
 const l=dock('orchard'),r=copy(l)
 assist53(l,'west');assist53(r,'west')
 for(let i=0;i<172;i++){
  helm53(l,.1,{weather:.73})
  for(let j=0;j<6;j++)helm53(r,1/60,{weather:.73})
 }
 assert.deepEqual(l,r)
}
// Recovery under player overrides, jet wash, a save mid-turn, and
// changes of destination between all six ordered approaches.
let seed=53139
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let run=0;run<24;run++){
 const b=dock(places[run%3])
 assert(assist53(b,places[(run+1)%3]))
 for(let i=0;i<run*3;i++)helm53(b,.1)
 for(let j=0;j<5;j++){
  const cmd={w:rand()<.57,a:rand()<.37,weather:rand()}
  cmd.d=!cmd.a&&rand()<.53;cmd.s=!cmd.w&&rand()<.81
  for(let i=0;i<9;i++){helm53(b,.015+.21*rand(),cmd);check(b,true)}
 }
 sail(copy(b),places[Math.floor(run/3)%3],.125,1)
}
// Only legacy hulls occupying new masonry move. Do not "repair"
// malformed saves. A valid restored boat stays byte equivalent.
for(const b of [firstTide51(),dock('west'),dock('orchard'),{...firstTide51(),dock:null,x:1455,z:-12,auto:'home'}]){
 const old=copy(b);assert(upgradeTide53(b));assert.deepEqual(old,b)
}
for(const heading of [0,.63,Math.PI/2,-Math.PI]){
 const b={...firstTide51(),dock:null,auto:'west',heading,x:1456,z:-25.45,speed:1.7,slip:-1.12}
 assert(validTide51(b));assert(!validTide53(b))
 const old=copy(b)
 assert(upgradeTide53(b));check(b,true);assert(b.z>old.z)
 for(const k of ['x','time','heading','auto','lights','weather'])assert.equal(b[k],old[k])
 const fixed=copy(b);assert(upgradeTide53(b));assert.deepEqual(b,fixed)
 sail(b,'west',.1,.72)
}
for(const bad of [null,false,undefined,[],{},'bad'])assert(!upgradeTide53(bad))
for(const v of [{heading:0},{z:-31.95},{speed:.001},{x:1457},{auto:'west'},{dock:'other'},
 {time:-1},{roll:.3},{lights:2},{impact:-.3},{heading:NaN},{weather:1.01}]){
 const b={...dock('orchard'),...v},old={...b}
 assert(!upgradeTide53(b));assert.deepEqual(b,old)
}
for(const k of Object.keys(firstTide53())){
 const b=dock('orchard');delete b[k];assert(!validTide53(b),k)
}
// Hydraulic deck follows the articulated ferry exactly, while the top
// tread remains flush with the 2.1 m fixed shoulder on the new pontoon.
const {root,update,dispose}=makeGangway53(T)
const parent=new T.Group();parent.add(root)
assert(!root.visible);assert(root.children.length<=4)
const b=dock('orchard'),len=Math.hypot(1.81,.70)
for(let i=0;i<241;i++){
 helm53(b,.082,{weather:1});update(b);root.updateMatrixWorld(true)
 assert(root.visible)
 const origin=new T.Vector3().applyMatrix4(root.matrixWorld)
 close(origin.x,1458);close(origin.y,2.1);close(origin.z,-25.38)
 const tip=new T.Vector3(0,0,len).applyMatrix4(root.matrixWorld)
 const actual=new T.Vector3(-2.8,1.4,1.59)
  .applyEuler(new T.Euler(b.roll,b.heading,b.pitch,'YZX'))
  .add(new T.Vector3(b.x,b.heave,b.z))
 assert(tip.distanceTo(actual)<1e-7)
 if(i%30===0){
  const box=new T.Box3().setFromObject(root)
  assert(box.min.x>=1457.3&&box.max.x<=1458.7)
 }
}
for(const old of [dock('west'),dock('home'),{...b,dock:null},null]){update(old);assert(!root.visible)}
const assets=new Set()
for(const mesh of root.children){
 assert(mesh.isInstancedMesh)
 assets.add(mesh);assets.add(mesh.material);assets.add(mesh.geometry)
}
for(const item of assets)item.addEventListener('dispose',()=>assert(assets.delete(item)))
dispose();dispose();assert(!root.parent&&!root.children.length&&!assets.size)
console.log('Orchard navigation passed',{trips,manual,frames,checks,reloads,longest:Math.ceil(peak)})
