// Deterministic substep, collision, geometry ownership and repeated recovery.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import RP from '@dimforge/rapier3d-compat'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
await RP.init()
const make=Function('T','RP','parcel28','block28','seed28',
 read('air35.js')+'\n'+read('courier33.js').replace('step(0);return {root,step,dispose,moving}', 'step(0);return upgrade35({root,step,dispose,moving})')+'\n'+read('break35.js')+'\nreturn {courier33,break34}')
const V=T.Vector3
const layers=(x,z)=>({x:x*112,z:z*112,id:-1,w:17,d:17,height:120,a:x,b:z})
// Compare contact direction, recoil, permanent plastic set and torn beams.
// This path intentionally keeps the aircraft intact to isolate the lattice.
function crush(speed,side,engine=false){
 const {courier33,break34}=make(T,RP,undefined,112,undefined)
 const ship=courier33(),h=ship.root,sc=new T.Scene()
 sc.add(h)
 h.position.set(11,72,-138)
 h.rotation.set(-.22,.51,.12)
 const sim=break34({sc,ferry33:{ship},city:{hit:()=>false}})
 const source=h.getObjectByName('Passenger vessel | Alloy')
 const donor=source.geometry,orig=donor.attributes.position.array.slice()
 const local=engine?new V(side*15.19,-2.61,-11.91):new V(5.74*side,.48,-2.43)
 const normal=new V(-side,0,0).applyQuaternion(h.quaternion)
 const point=h.localToWorld(local.clone())
 const initial=sim.sample35()
 assert.equal(initial.beams.length,sim.stats.beams)
 assert.ok(initial.nodes.length>500&&initial.beams.length>4000)
 assert.equal(new Set(initial.zones).size,10)
 assert.deepEqual(initial.nodes,initial.rest)
 sim.impact({point,normal,velocity:normal.clone().multiplyScalar(-speed),spin:new V(),speed,energy:14000*speed**2,fatal:false})
 sim.step(.065)
 const peak=sim.sample35()
 assert.ok(peak.stats.force>0)
 assert.equal(peak.stats.zone,engine?'port fore':'salon')
 const distance=peak.nodes.map((p,i)=>(peak.rest[i][0]-p[0])*side)
 assert.ok(Math.max(...distance)>.065,'incorrect local impulse direction')
 if(!engine){
  assert.notEqual(source.geometry,donor)
  const changed=source.geometry.attributes.position.array
  const count=changed.reduce((n,x,i)=>n+(Math.abs(orig[i]-x)>.004),0)
  assert.ok(count>48,'aircraft skin failed to follow the structure')
 }
 sim.step(.5)
 sim.step(1.33)
 const sample=sim.sample35(),s=sample.stats
 assert.ok(sample.nodes.flat().every(Number.isFinite))
 assert.ok(sample.velocity.flat().every(Number.isFinite))
 assert.ok(s.deformation<=4.3001&&s.peakDent<=4.3001)
 assert.ok(s.contactForce===0&&s.dissipated<s.energy)
 assert.equal(sample.beams.filter(b=>b[4]).length,s.torn)
 assert.equal(s.stressTears,s.torn,'isolated elastic failure recorded as a weld')
 if(!engine&&speed<8){
  assert.ok(s.deformation<.23*s.peakDent,'insufficient elastic recovery')
  assert.equal(s.torn,0)
 }else if(!engine){
  assert.ok(s.deformation>.2&&s.yielded>10&&s.plastic>.06)
  assert.ok(sample.beams.some(b=>Math.abs(b[3])>.06))
  if(speed>=60)assert.ok(s.stressTears>0,'expected a tensile tear')
 }
 assert.deepEqual(donor.attributes.position.array,orig)
 sim.dispose()
 assert.equal(source.geometry,donor)
 ship.dispose()
 console.log({speed,zone:s.zone,peak:s.peakDent,permanent:s.deformation,yielded:s.yielded,torn:s.torn})
 return s
}
const soft=crush(6,1),hard=crush(21,-1),violent=crush(63,1)
assert.ok(hard.dissipated>soft.dissipated&&violent.dissipated>hard.dissipated)
crush(14,-1,true)


function run(fps,wall){
 const {courier33,break34}=make(T,RP,layers,112,()=>.41)
 const sc=new T.Scene(),ship=courier33()
 const r={sc,ferry33:{ship},city:{hit:(x,y,z)=>Math.abs(x)<17.7&&Math.abs(z)<17.7&&y<128}}
 const h=ship.root
 sc.add(h)
 const originals=new Map()
 h.traverse(m=>{if(m.isMesh)originals.set(m,m.geometry)})
 const ref=h.getObjectByName('Passenger vessel | Alloy').geometry.attributes.position.array.slice()
 h.position.set(56,66,48);h.rotation.y=Math.PI/6
 const sim=break34(r)
 const point=new V(5.74,.84,-1.2).applyQuaternion(h.quaternion).add(h.position)
 const normal=new V(-1,0,0).applyQuaternion(h.quaternion)
 sim.impact({point,normal,velocity:normal.clone().multiplyScalar(-9),spin:new V(0,.21,0),speed:9,energy:1134000,fatal:false})
 for(let i=0;i<15;i++)sim.step(.02)
 assert.ok(sim.stats.dented>0)
 assert.ok(h.visible,'survived non-fatal strike')
 assert.equal(sim.stats.parts,0,'surviving vehicle must stay together')
 let impact,vel,n,speed
 if(wall){
  h.position.set(0,66,41.9);h.rotation.set(0,0,0)
  vel=new V(2,-2,-71);impact=new V(0,65,17.7);n=new V(0,0,1);speed=71
 }else{
  h.position.set(56,4.55,47);h.rotation.set(0,.13,0)
  vel=new V(2,-38,-20);impact=new V(55,.03,47);n=new V(0,1,0);speed=38
 }
 const start=performance.now()
 sim.impact({point:impact,normal:n,velocity:vel,spin:new V(.05,.03,-.03),speed,energy:14000*speed*speed,fatal:true})
 const burst=performance.now()-start
 assert.ok(!h.visible)
 assert.ok(Math.abs(sim.stats.mass-28000)<.001)
 assert.ok(sim.stats.parts>=17&&sim.stats.glass>=30)
 const wreck=sc.getObjectByName('Nightjar / accident site')
 const shipParts=wreck.children.filter(m=>m.isGroup)
 assert.equal(shipParts.length,sim.stats.parts)
 assert.equal(shipParts.filter(m=>m.name.startsWith('Nightjar / Impeller')).length,4)
 const time=performance.now()
 let nearest=1e6,early=0
 for(let i=0;i<fps*9;i++){
  sim.step(1/fps)
  if(i+1===fps/10)early=sim.stats.broken
  for(const m of shipParts){
   assert.ok(m.position.toArray().every(Number.isFinite))
   assert.ok(m.quaternion.toArray().every(Number.isFinite))
   assert.ok(m.position.y>-.6,'ground tunneled '+m.name+' '+m.position.y)
   if(wall&&m.name.startsWith('Nightjar / Pressure frame')&&Math.abs(m.position.x)<17&&m.position.y>14){
    nearest=Math.min(nearest,m.position.z)
    assert.ok(m.position.z>17.49,'tower tunneled '+m.position.z)
   }
  }
 }
 const end=performance.now()
 assert.ok(sim.stats.contacts>0,'missing contacts')
 assert.ok(sim.stats.peakG>4&&sim.stats.peakG<2000,'unstable contact impulse')
 assert.ok(early>0&&early<sim.stats.broken,'welds must fail progressively')
 assert.ok(sim.focus.y<14,'wreck did not settle near the ground')
 const info=sim.sample35()
 assert.ok(sim.stats.torn>0&&sim.stats.broken>0)
 assert.ok(sim.stats.yielded>0&&sim.stats.peakDent>.5)
 assert.ok(info.pulses>2,'secondary pressure pulses missing')
 assert.equal(info.seams.filter(s=>s.released).length,sim.stats.broken)
 assert.ok(info.nodes.flat().every(Number.isFinite))
 if(wall)assert.ok(sim.stats.stressTears>0)
 const last=shipParts.map(m=>m.position.clone())
 const stats={fps,wall,early,build:Math.round(burst),perFrame:+((end-time)/(9*fps)).toFixed(2),focus:sim.focus.toArray().map(n=>+n.toFixed(2)),nearest,...sim.stats}
 assert.ok(!wall||nearest<28)
 sim.dispose();sim.dispose()
 assert.equal(sc.children.length,1)
 assert.ok(h.visible)
 for(const [m,g] of originals)assert.strictEqual(m.geometry,g)
 assert.deepEqual(h.getObjectByName('Passenger vessel | Alloy').geometry.attributes.position.array,ref)
 ship.dispose()
 console.log(JSON.stringify(stats))
 return last
}
for(const wall of [false,true]){
 const a=run(30,wall),b=run(60,wall)
 assert.ok(a.every((p,i)=>p.distanceTo(b[i])<.001),'physics depends on render cadence')
}
// A bridge slab outside the parcel grid must still participate in the
// impact. This exercises just the implicit city hit callback.
{
 const {courier33,break34}=make(T,RP,undefined,112,undefined)
 const ship=courier33(),sc=new T.Scene()
 sc.add(ship.root)
 ship.root.position.set(12345,84.65,-52341)
 const hit=(x,y,z,rx,rz,h)=>y<=80&&y+h>78
 const sim=break34({sc,ferry33:{ship},city:{hit}})
 sim.impact({point:new V(12345,80,-52341),normal:new V(0,1,0),velocity:new V(0,-63,0),
   speed:63,energy:14000*63*63,spin:new V(),fatal:true})
 const middle=sc.getObjectByName('Nightjar / Pressure frame 3')
 for(let i=0;i<14;i++){
   sim.step(.025)
   assert.ok(middle.position.y>=79,'station slab tunneled')
 }
 assert.ok(sim.stats.contacts>0)
 sim.dispose();ship.dispose()
}
console.log('PASS break35')
