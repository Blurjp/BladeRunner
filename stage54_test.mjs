// The full walking rig and the standalone use the same frame and cuts.
import assert from 'node:assert/strict'
import {stage54} from './stage54.js'
import {tour54} from './tour54.mjs'
import {validCase54} from './case54.mjs'
import {deck53} from './pilot53.mjs'
import {orchardProps53} from './orchard53.js'

const scene=stage54(),camera=scene.c
const june=scene.scene.getObjectByName('June Price')
const hero=scene.scene.getObjectByName('Eli / daybreak')
const shots=new Set(),labels=new Set()
let frames=0,poses=0
for(const [i,choice,promise,side] of [[2,'relay','own','sit'],[1,'quiet','carry','call'],[0,'file','carry','sit']]){
 const {w,q,play}=tour54(i,choice,i?'shut':'live',promise,side,i===1)
 for(const at of play){
  labels.add(at)
  const stand=deck53(w),start=w.pool54?.at
  for(const aspect of [16/9,1.25]){
   camera.aspect=aspect
   scene.step(w,q,.041,q.feet||0)
   assert(camera.projectionMatrix.elements.every(Number.isFinite))
   assert(camera.matrixWorld.elements.every(Number.isFinite))
   assert(camera.fov>=19&&camera.fov<=100)
   assert(camera.position.y>=.9)
   if(w.talk){
    assert(!hero.visible)
    assert(camera.userData.focus>.12&&camera.userData.focus<95,at)
    assert.notEqual(camera.userData.shot,'ward')
    shots.add(camera.userData.shot)
    if(w.pool54.place==='graft')assert.equal(june.position.x,orchardProps53.operator.x)
    if(w.pool54.done&&w.pool54.place==='lane')assert(Math.abs(june.position.y-12.27)<.001)
    if(at==='align')assert.equal(camera.userData.shot,'Lark / panel')
    poses++
   }else if(!w.seated&&hero.visible){
    assert(Math.abs(stand.y+.012-hero.position.y)<.01)
   }
   frames++
  }
  assert(validCase54(w))
  assert.equal(w.pool54?.at,start)
 }
}
for(const k of ['portrait','whistle','count','button','speaker','panel','water','book','fare','length','tape','side','sideClose'])
 assert(shots.has('Lark / '+k),k)
for(const k of ['shut','live','choose','stay','splash','fold','west','back'])assert(labels.has(k),k)
scene.dispose();scene.dispose()
assert.equal(scene.scene.children.length,0)
console.log('Bridge Street cameras and cast',{frames,poses,cuts:shots.size,marks:labels.size})
