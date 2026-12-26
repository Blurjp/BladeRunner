import assert from 'node:assert/strict'
import {Vector3,Euler} from 'three'
import {firstTide51,assist51,helm51} from './tide51.mjs'
import {seats51} from './ferry51.js'
import {stops51} from './pier51.js'
import {deck51,move51,path51,follow51,validWalk51,passage51} from './walk51.mjs'

const clone=s=>JSON.parse(JSON.stringify(s))
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,[a,b].join(' vs '))
const begin=(area='home')=>{
 const b={...firstTide51(),dock:area,x:area==='home'?5.7:1464.3}
 return {b,p:{area,x:b.x-2.8,z:6,yaw:0},seated:false}
}
let journeys=0,frames=0,checks=0
function check(s){
 assert(validWalk51(s),JSON.stringify(s));checks++
 if(checks%17===0)assert(validWalk51(clone(s)))
 const {b,p}=s,d=deck51(s)
 if(p.area!=='boat'){
  near(d.x,p.x);near(d.z,p.z);near(d.y,2.1);near(d.yaw,p.yaw)
  return
 }
 const v=new Vector3(p.x,1.4,Math.min(p.z,1.59))
 v.applyEuler(new Euler(b.roll,b.heading,b.pitch,'YZX')).add(new Vector3(b.x,b.heave,b.z))
 if(p.z>1.59)v.lerp(new Vector3(b.x+p.x,2.1,3.4),(p.z-1.59)/(3.4-1.59))
 near(v.x,d.x);near(v.y,d.y);near(v.z,d.z)
 near(Math.cos(d.yaw),Math.cos(b.heading+p.yaw))
 near(Math.sin(d.yaw),Math.sin(b.heading+p.yaw))
}
function walk(s,id,stride=.127){
 const before=clone(s),q=path51(s,id)
 assert.deepEqual(clone(s),before)
 assert(q&&q.length,'No route to '+id+' from '+JSON.stringify(s.p))
 const target=clone(q[q.length-1])
 for(let i=0;i<3000;i++){
  const done=follow51(s,q,stride)
  frames++;check(s)
  if(!done)continue
  assert.equal(q.length,0);assert.equal(s.p.area,target.area)
  near(s.p.x,target.x);near(s.p.z,target.z)
  if(Number.isFinite(target.yaw))near(Math.sin(s.p.yaw-target.yaw),0)
  journeys++;return
 }
 assert(false,'Stalled toward '+id+' at '+JSON.stringify(s.p))
}

for(const side of ['home','west']){
 const targets=[side,...Object.keys(seats51),...(side==='west'?Object.keys(stops51):[])]
 for(const from of targets){
  const s=begin(side)
  check(s);walk(s,from)
  for(const to of targets){
   walk(clone(s),to,.067)
  }
 }
 const s=begin(side)
 for(let i=0;i<100;i++){
  helm51(s.b,.017,{weather:1})
  const start=deck51(s)
  assert(move51(s,0,-.05))
  const end=deck51(s)
  assert(Math.hypot(end.x-start.x,end.y-start.y,end.z-start.z)<.067)
  check(s)
 }
 near(s.p.x,-2.8);near(s.p.z,1);assert.equal(s.p.area,'boat')
 assert(move51(s,0,1.1));assert(move51(s,6,0));check(s)
 assert(s.p.x<=-2.33+1e-8)
 assert(move51(s,0,3));assert.equal(s.p.area,side);check(s)
}

const s=begin()
for(const dest of ['west','ward','toString','unknown',null])assert.equal(path51(s,dest),null)
for(const bad of [null,{},[],{...s,seated:1},{...s,seated:true},{...s,p:null},
 {...s,p:{...s.p,yaw:10}},{...s,p:{...s.p,x:NaN}},{...s,p:{...s.p,area:'west'}},
 {...s,p:{...s.p,z:3.39}},{...s,b:{...s.b,dock:null}}])assert(!validWalk51(bad))
assert(!move51(s,NaN,1));assert(!move51(s,0,500))
assert(!follow51(s,[{area:'boat',x:9,z:0}],.1))
assert(!follow51(s,path51(s,'helm'),-.1))
for(const dest of ['west','home']){
 walk(s,'helm');s.seated=true;check(s)
 assert(!move51(s,1,0));assert.equal(path51(s,'iris'),null)
 assert(assist51(s.b,dest))
 for(let i=0;i<100;i++){helm51(s.b,.1,{weather:.92});check(s)}
 s.seated=false
 assert(!passage51(s,-2.8,1.121,'boat'))
 for(const id of ['west','home','ward','bed','phone'])assert.equal(path51(s,id),null)
 for(const id of ['iris','stern','board'])walk(s,id)
 assert(move51(s,0,3));check(s);assert(s.p.z<=1.12)
 walk(s,'iris')
 for(let i=0;i<2200&&!s.b.dock;i++){
  helm51(s.b,.1,{weather:.86});check(s)
  if(i===490)Object.assign(s,clone(s))
 }
 assert.equal(s.b.dock,dest)
 if(dest==='west')for(const id of ['ward','clock','bed','window','phone','locker'])walk(s,id,.226)
 walk(s,dest)
}
console.log('Wren access passed',{journeys,frames,checks})
