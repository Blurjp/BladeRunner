import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const source=readFileSync(new URL('./room38.js',import.meta.url),'utf8')
// A minimal canvas double exercises paint calls, texture sharing and release.
const labels=new Set()
const page={
 createElement(tag){
  assert.equal(tag,'canvas')
  return {getContext(){return {
   fillText(t){labels.add(t)},
   fillRect(){},strokeRect(){},
   createRadialGradient(){return {addColorStop(){}}}
  }}}
 }
}
const make=Function('document',source+'\nreturn room38')
const room=make(page)(T)
for(const s of ['A L T E R A T I O N S','06','LOST PROPERTY'])assert(labels.has(s))
const headless=make(undefined)(T)
headless.dispose()
const {sc,step,dispose}=room
const find=name=>sc.getObjectByName(name)
assert(sc.isScene)
const train=find('Westbound / local'),wet=find('Station / wire glass')
assert(train&&wet)
const seen=new Set(),cleaned=new Set()
function watch(q){
 if(seen.has(q))return
 seen.add(q)
 q.addEventListener('dispose',()=>{
  assert(!cleaned.has(q),'shared resources released once')
  cleaned.add(q)
 })
}
const dist=(x,y,z)=>new T.Vector3(x,y,z)
const solids=[
 new T.Box3(dist(-.6,.8801,.37),dist(.6,2.15,.95)),
 ...[-.62,.62].map(x=>new T.Box3(dist(x-.29,.02,-.29),dist(x+.29,1.99,.29)))
]
let calls=0,triangles=0,count=0,lights=0
sc.updateMatrixWorld(true)
const m=new T.Matrix4(),box=new T.Box3()
sc.traverse(q=>{
 if(q.isLight)lights++
 if(!q.isMesh)return
 calls++
 const g=q.geometry
 watch(g);watch(q.material)
 if(q.material.map)watch(q.material.map)
 if(q.isInstancedMesh)watch(q)
 g.computeBoundingBox()
 assert(q.matrixWorld.elements.every(Number.isFinite))
 assert(g.attributes.position.array.every(Number.isFinite))
 if(q.isInstancedMesh){
  assert(q.instanceMatrix.array.every(Number.isFinite))
  assert(q.instanceColor.array.every(Number.isFinite))
 }
 for(let i=0;i<(q.count||1);i++){
  if(q.isInstancedMesh)q.getMatrixAt(i,m)
  else m.identity()
  m.premultiply(q.matrixWorld)
  assert(m.determinant()>0)
  box.copy(g.boundingBox).applyMatrix4(m)
  for(const free of solids)
   assert(!box.intersectsBox(free),'station clearance '+JSON.stringify(box))
  count++
  triangles+=g.index.count/3
 }
})
assert(calls<120&&triangles<120000&&count>1000&&lights>=3)
const cam=new T.PerspectiveCamera(40,16/9,.083,2000)
cam.position.set(0,1.5,3.1)
cam.lookAt(0,1.5,0)
cam.updateMatrixWorld()
for(const name of ['Alterations','Concourse 1','Sewing machine']){
 const screen=find(name).getWorldPosition(new T.Vector3()).project(cam)
 assert(Math.abs(screen.x)<.94&&Math.abs(screen.y)<.92)
}
const at=t=>{step(.016,t);assert.equal(wet.material.uniforms.clock.value,t);return train.position.x}
assert(at(0)<at(1)&&at(2)>at(1))
const original=at(1)
assert(Math.abs(at(6.1))>20&&at(1)===original)
const wheel=find('Station / handwheel')
const needle=find('Station / needle')
for(const cue of ['call','open','answered']){
 const prev=wheel.rotation.x
 for(let j=0;j<32;j++){
  step(.05,j*.05,cue)
  assert(Math.abs(needle.position.y)<=.013)
 }
 assert.notEqual(wheel.rotation.x,prev)
}
const stop=wheel.rotation.x
step(.05,2.1,'eve')
assert.equal(wheel.rotation.x,stop)
const cast=new T.Group()
sc.add(cast)
dispose();dispose()
assert.equal(cast.parent,sc)
assert.equal(sc.children.length,1)
assert.equal(seen.size,cleaned.size)
console.log('Room to Grow / station PASS',{calls,triangles,count,lights,disposed:cleaned.size})
