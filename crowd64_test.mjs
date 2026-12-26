import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCrowd64} from './crowd64.mjs'

const {root,update,dispose}=makeCrowd64()
const part=name=>root.getObjectByName(name)
const head=part('Commuters'),feet=part('Contact shadows'),n=head.count
const pos=(o,i)=>{const m=new T.Matrix4();o.getMatrixAt(i,m);return new T.Vector3().setFromMatrixPosition(m)}
assert(n>=24&&n<=34)
assert.equal(feet.count,n)
assert.equal(part('Work boots').count,n*2)
assert(part('Porter packs').count>0&&part('Dispatch cases').count>0)
assert(part('Takeaway cups').count>1&&part('Handsets').count>0)
const materials=new Set()
for(const o of root.children){
 assert(o.isInstancedMesh)
 materials.add(o.material)
 const g=o.geometry
 for(const a of Object.values(g.attributes)){
  assert.equal(a.count,g.attributes.position.count)
  assert(a.array.every(Number.isFinite))
 }
 assert(g.index.array.every(i=>i<g.attributes.position.count))
}
for(const sky of [0,1,2]){
 update(1,sky)
 let calls=0,tris=0
 for(const o of root.children){
  assert(o.count<=o.instanceMatrix.count&&o.count>=0)
  assert(o.instanceMatrix.array.every(Number.isFinite))
  assert(o.instanceColor.array.every(Number.isFinite))
  if(!o.visible){assert.equal(o.count,0);continue}
  assert(o.count>0);calls++
  tris+=o.geometry.index.count/3*o.count
 }
 for(const name of ['Rain canopies','Umbrella stems','Rain piping','Storm hoods'])
  assert.equal(part(name).count>0,sky===0)
 assert(calls<30&&tris<130000)
 console.log(['Rain','Fog','Dawn'][sky],calls,'draws,',tris,'triangles')
}
// A full circuit with no end-of-block teleports. Walkers brake to rest,
// turn on the pavement and stay clear of supports. Witness idle gestures.
const positions=()=>Array.from({length:n},(_,i)=>pos(feet,i))
const initial=positions(),motion=new Float32Array(n),initialHead=pos(head,n-1)
let last=initial,stopped=false
for(let frame=1;frame<=680;frame++){
 update(1+frame*.5,frame%3)
 const now=positions()
 for(const [i,p] of now.entries()){
  assert(Math.abs(p.x)<=90&&Math.abs(p.z)>=10.2&&Math.abs(p.z)<11.8)
  assert(Math.abs(p.y-.157)<.001)
  const d=p.distanceTo(last[i])
  assert(d<.66)
  if(i===0&&d<.001)stopped=true
  motion[i]+=d
  for(let j=0;j<i;j++)assert(p.distanceTo(now[j])>.60)
 }
 last=now
}
assert(stopped)
assert.equal(motion.filter(d=>d>330).length,24)
assert.equal(motion.filter(d=>d===0).length,8)
assert(initialHead.distanceTo(pos(head,n-1))>.0001)
// Place the player in each path and verify the actor steps aside.
// Poses are deterministic from the clock, independent of frame count.
for(let j=0;j<220;j++){
 const t=j*1.577
 update(t,0)
 const p=pos(feet,j%n)
 p.z+=.38*Math.sin(t)
 update(t,j%3,p)
 for(const q of positions()){
  assert(q.distanceTo(p)>.631)
  assert(Math.abs(q.z)>10.16&&Math.abs(q.z)<11.75)
 }
}
update(1,2)
assert.deepEqual(positions(),initial)
for(const actor of [12,13,28,29]){
 const side=actor<24?-1:1
 update(2,0,{x:-5,z:side*11.3},{side,x:-5,actor,cup:actor===29})
 assert(Math.abs(pos(feet,actor).z-side*12.92)<.01)
 assert(root.children.every(m=>m.instanceMatrix.array.every(Number.isFinite)))
}
const scene=new T.Scene()
scene.add(root)
let freed=0
for(const o of root.children)o.geometry.addEventListener('dispose',()=>freed++)
for(const m of materials)m.addEventListener('dispose',()=>freed++)
const assets=root.children.length+materials.size
dispose()
assert.equal(freed,assets)
assert.equal(root.children.length,0)
assert.equal(scene.children.length,0)
console.log(n,'commuters, articulation, stopping, continuous turns, spacing and player clearance OK')
