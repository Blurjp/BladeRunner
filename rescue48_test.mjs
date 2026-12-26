import assert from 'node:assert/strict'
import * as T from 'three'
import {makeRescue48} from './rescue48.js'

let frames=0,tris=0
const phases=['board','ride','bend','snag','step','strain','impact','clear','apron']
const track={}
for(const rescue of ['axle','ramp']){
 const world=new T.Scene(),rig=makeRescue48(T)
 world.add(rig.root)
 const paths=track[rescue]=[]
 const quay=rig.root
 let edge=100
 for(const phase of phases){
  for(let i=0;i<=160;i++){
   const age=i/50
   const v=rig.update(age,{phase,rescue},age)
   assert.ok([v.tug,v.broken,v.nearestEdge,...v.pin.toArray(),...v.head.toArray()].every(Number.isFinite))
   assert.equal(rig.root.visible,!['board','apron'].includes(phase))
   if(phase==='strain')edge=Math.min(edge,v.nearestEdge)
   assert.ok(v.nearestEdge>-.031,'van goes past the quay')
   if(phase==='impact'){
    assert.equal(rig.torn.visible,rescue==='ramp')
    paths.push(v.pin.toArray())
   }
   frames++
  }
 }
 assert.ok(edge>.05&&edge<.18)
 assert.equal(Math.abs(rig.axle.rotation.y)>.2,rescue==='axle')
 assert.equal(rig.step.position.z<-.5,rescue==='axle')
 const parts=new Set()
 let triangles=0,disposed=0
 quay.traverse(o=>{if(o.isMesh){
  triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.count||1)
  parts.add(o.geometry);parts.add(o.material)
 }})
 assert.ok(triangles>2000)
 tris=triangles
 for(const a of parts)a.addEventListener('dispose',()=>disposed++)
 rig.dispose();rig.dispose()
 assert.equal(disposed,parts.size)
 assert.equal(quay.parent,null)
}
assert.deepEqual(track.axle[0],track.ramp[0])
assert.notDeepEqual(track.axle.at(-1),track.ramp.at(-1))
console.log('Salt Bend contact, separation, cleanup',{frames,tris})
