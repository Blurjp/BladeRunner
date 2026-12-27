import * as T from 'three'
import assert from 'node:assert/strict'
import {makeActors65} from './actors65.mjs'

const {root,update,dispose}=makeActors65()
const scene=new T.Scene()
scene.add(root)
const names=['Tess Arlen','Leon Gray','Nora Arlen','Perry Blake','Frances Locke','Ivan West']
const resources=new Set(),actors=[]
for(const [profile,name] of names.entries()){
 update(0,profile,false)
 assert.equal(root.children.length,1)
 const actor=root.children[0]
 actors.push(actor)
 assert.equal(actor.name,name)
 const box=new T.Box3().setFromObject(root,true)
 assert(box.max.y>=1.67&&box.max.y<=1.85&&Math.abs(box.min.y)<1e-6)
 let draws=0,tris=0
 actor.traverse(o=>{
  if(!o.isMesh)return
  draws++;const g=o.geometry
  tris+=g.index.count/3
  const n=g.attributes.position.count
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,n)
   assert(a.array.every(Number.isFinite))
  }
  assert.equal(g.index.count%3,0)
  assert(g.index.array.every(i=>i<n))
  resources.add(g).add(o.material)
  if(o.material.map)resources.add(o.material.map)
 })
 assert(draws<=34&&tris<=110000)
 const child=n=>actor.getObjectByName(n)
 const head=child(name+' / head')
 const eye=child(name+' / eye 1').geometry.attributes.position
 const lip=child(name+' / articulation').geometry.attributes.position
 const hand=child('Elbow 1')
 const h=head.getWorldPosition(new T.Vector3()).y
 assert(h>1.48&&h<1.76)
 const opening=()=>eye.getY(6*24+11)-eye.getY(11)
 const mouth=()=>lip.getY(13*49+24)-lip.getY(8*49+24)
 let widest=0,blink=1e5,moving=0,rests=0,stance=0
 for(let i=0;i<136;i++){
  const time=i/20
  update(time,profile,false)
  blink=Math.min(blink,opening())
  widest=Math.max(widest,opening())
  rests=Math.max(rests,mouth())
  const x=hand.rotation.x
  update(time,profile,true)
  moving=Math.max(moving,mouth())
  stance=Math.max(stance,Math.abs(hand.rotation.x-x))
  actor.updateMatrixWorld(true)
  assert(head.matrixWorld.elements.every(Number.isFinite))
 }
 assert(widest>7&&blink<1.3)
 assert(moving>6&&rests<.001)
 assert(stance>.13)
 console.log(name,draws,'draws,',tris,'triangles, height',box.max.y.toFixed(3),'metres')
}
// Revisiting a speaker reuses the face mesh and never draws the others.
for(let i=0;i<6;i++){
 update(NaN,i,true)
 assert.equal(root.children[0],actors[i])
 assert.equal(actors.filter(a=>a.parent).length,1)
}
update(0,12)
assert.equal(root.children[0],actors[0])
const freed=new Set()
for(const obj of resources)obj.addEventListener('dispose',()=>{assert(!freed.has(obj));freed.add(obj)})
dispose();dispose()
assert.equal(scene.children.length,0)
assert.equal(root.children.length,0)
assert.equal(freed.size,resources.size)
console.log('Six profiles, articulated speech, blink, gesture, reuse and disposal OK')
