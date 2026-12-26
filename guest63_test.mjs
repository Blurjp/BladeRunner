import assert from 'node:assert/strict'
import * as T from 'three'
import {makeGuests63} from './guest63.mjs'
import {pose63,carry63,place63} from './viaduct63.mjs'

const {root,update,dispose}=makeGuests63(),coach=new T.Group()
coach.add(root)
const by=name=>assertNotNull(root.getObjectByName(name),name)
function assertNotNull(o,name){assert.ok(o,name);return o}
const world=o=>o.getWorldPosition(new T.Vector3())
const names=['Vivian Reed','Graham Mercer','Lena Moss','Jo Hart']
const resources=new Set(),released=new Set()
let tris=0,count=0,maxDraws=0,samples=0
root.traverse(o=>{
 if(!o.isMesh)return
 count++
 const {index,attributes}=o.geometry
 for(const data of Object.values(attributes))assert.ok(data.array.every(Number.isFinite),o.name)
 assert.ok(index.count>0&&index.array.every(i=>i<attributes.position.count))
 assert.equal(index.count%3,0)
 tris+=index.count/3
 for(const x of [o.geometry,o.material,o.material.map])if(x)resources.add(x)
})
for(const o of resources)o.addEventListener('dispose',()=>released.add(o))
const g={i:100,t:78.4,s:{origin:{route:'steps',paid:false,visitor:'vivian'},row:{actor:'',text:'',until:78.4}}}
const pose=(t,p=pose63(g.s.origin.route,g.t))=>{
 update(p,g,t)
 coach.updateMatrixWorld(true)
 let draws=0
 root.traverseVisible(o=>{if(o.isMesh)draws++})
 maxDraws=Math.max(maxDraws,draws)
 samples++
}
pose(0)
for(const [i,name] of names.entries()){
 const rig=by(name)
 const body=new T.Box3().setFromObject(rig,true)
 assert.ok(Math.abs(body.min.y-2.33)<.003,name+' / soles')
 assert.ok(body.max.y<3.75&&body.max.y>3.63,name+' / headroom')
 assert.ok(body.min.z>9.55||body.max.z<8.43,name+' / aisle')
 assert.ok(Math.abs(world(by(name+' / gaze')).y-3.53)<.045,name+' / eyeline')
 g.s.origin.visitor=i===1?'graham':'vivian'
 g.s.origin.paid=i===1
 g.s.row={actor:name,text:'The last light on the right.',until:78.4}
 pose(10+i*10)
 assert.equal(by('Vivian Reed').visible,!g.s.origin.paid)
 assert.equal(by('Graham Mercer').visible,g.s.origin.paid)
 assert.equal(by('Vivian / reserved fare').visible,g.s.origin.paid)
 const aperture=()=>{
  const pos=by(name+' / articulation').geometry.attributes.position
  return pos.getY(12*49+24)-pos.getY(8*49+24)
 }
 const lid=()=>{
  const pos=by(name+' / eye 1').geometry.attributes.position
  return pos.getY(pos.count-12)-pos.getY(12)
 }
 const samples=[],eyes=[]
 for(let frame=0;frame<=51;frame++){
  pose(10+i*10+frame*.095)
  samples.push(aperture());eyes.push(lid())
 }
 assert.ok(Math.max(...samples)-Math.min(...samples)>6,name+' / jaw')
 assert.ok(Math.max(...eyes)-Math.min(...eyes)>3,name+' / blink')
 g.s.row.actor='Ada'
 pose(15+i*10)
 assert.ok(aperture()<.3,name+' / listener')
}
g.s.origin={visitor:'graham',paid:false,route:'train'}
g.s.lastLight='lamp'
g.s.row.text='In six strokes he draws the grin.'
pose(50)
assert.equal(by('Vivian / reserved fare').visible,false)
assert.ok(by('Graham / pencil').visible&&by('Graham / six marks').visible)
g.s.lastLight='shade'
pose(52)
assert.equal(by('Graham / report').visible,false)
g.s.origin.visitor='vivian'
pose(54)
const hand=world(by('Vivian Reed / right')),bell=world(by('Four / stop bell'))
assert.ok(hand.distanceTo(bell)<.076,'Reach the bell')
for(const route of ['train','steps']){
 for(const t of [0,3,9,17,25,31,42,45,61,65,78.4]){
  g.t=t
  const p=pose63(route,t)
  place63(coach,p)
  pose(61+t,p)
  for(const name of names){
   const seat=by(name)
   const r=carry63(p,...seat.position.toArray())
   assert.ok(world(seat).distanceTo(new T.Vector3(r.x,r.y,r.z))<1e-8,'Seat drift')
  }
 }
}
assert.ok(tris<160000&&maxDraws<=125)
dispose()
assert.equal(resources.size,released.size)
assert.equal(coach.children.length,0)
console.log({count,tris,maxDraws,samples,released:released.size})
