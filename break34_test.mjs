// Deterministic substep, collision, geometry ownership and repeated recovery.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import RP from '@dimforge/rapier3d-compat'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
await RP.init()
const make=Function('T','RP','parcel28','block28','seed28',
 read('courier33.js')+'\n'+read('break34.js')+'\nreturn {courier33,break34}')
const V=T.Vector3
const layers=(x,z)=>({x:x*112,z:z*112,id:-1,w:17,d:17,height:120,a:x,b:z})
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
 assert.ok(sim.stats.dented>0)
 for(let i=0;i<15;i++)sim.step(.02)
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
 let nearest=1e6
 for(let i=0;i<fps*9;i++){
  sim.step(1/fps)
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
 assert.ok(sim.stats.peakG>4)
 const last=shipParts.map(m=>m.position.clone())
 const stats={fps,wall,build:Math.round(burst),perFrame:+((end-time)/(9*fps)).toFixed(2),focus:sim.focus.toArray().map(n=>+n.toFixed(2)),nearest,...sim.stats}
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
console.log('PASS break34')
