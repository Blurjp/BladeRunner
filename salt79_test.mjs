import test from 'node:test'
import assert from 'node:assert/strict'
import {makeSalt79,origin79,shots79} from './salt79.mjs'

function venue(title,run){
 test(title,()=>{
  const s=makeSalt79()
  try{run(s,name=>s.root.getObjectByName(name))}
  finally{s.dispose()}
 })
}

venue('Salt Steps public aisle, thresholds and shared sight lines',({root,solids,update},find)=>{
 assert.deepEqual(root.position.toArray(),origin79)
 assert.equal(solids.length,7)
 const clear=(x,z)=>solids.every(([a,b,c,d])=>x<a-.29||x>b+.29||z<c-.29||z>d+.29)
 for(let i=0;i<=60;i++)assert.ok(clear(-42,-12-i*.11))
 for(let i=-42;i<=42;i++)assert.ok(clear(-42+i*.10,-17.05))
 for(const [x,shot] of [[-46,shots79.gallery79],[-38,shots79.chute79]]){
  assert.ok(clear(x,-17.05)&&clear(shot.eye[0],shot.eye[2]))
  assert.ok(shot.target[2]<-17.9&&shot.eye[2]>-17.05)
 }
 for(const x of [-43.1,-42,-40.9])for(const z of [-12,-12.53,-13.15]){
  update(0,{x,z},null)
  for(const s of [-1,1])assert.ok(find('Salt leaf '+s).position.x*s>=2.25)
 }
 update(1,{x:-42,z:-16})
 assert.equal(find('Salt leaf 1').position.x,.75)
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite))
  if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  if(o.isMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 })
})

venue('COIN / HEM / EYE preview and the four saved states',({root,update},find)=>{
 const lamp=find('Chute spill'),ap=find('Aperture light'),handle=find('Hand crank')
 for(const [view,mark] of ['COIN','HEM','EYE'].entries()){
  update(1,null,{view})
  assert.equal(root.userData.aperture,mark)
  assert.ok(Math.abs(ap.position.x-(-4.37+view*.37))<1e-6)
 }
 for(const [decision,view,cord,gap] of [['still',0,'slack',0],['call',0,'taut',.29],['carry',1,'tied',.74],['flood',2,'slack',1]]){
  update(0,null,{view:2,decision})
  const state=root.userData
  assert.deepEqual([state.view,state.cord,state.grille],[view,cord,gap])
  const hinge=find('Chute hinge -1 1'),first=handle.rotation.x,brightness=lamp.intensity
  assert.ok(gap?hinge.position.z< -5.52:hinge.position.z===-5.52)
  update(1,null,{decision})
  assert.equal(handle.rotation.x===first,decision==='still'||decision==='flood')
  if(decision==='still')assert.equal(brightness,0)
  if(decision==='carry')assert.ok(lamp.intensity===brightness&&find('Porcelain pull').position.x<3)
  if(decision==='flood')assert.ok(lamp.intensity>12&&state.jammed)
 }
 for(const t of [.058,.288,1.21,.9,1.95,2.71,4.858]){
  update(t,null,{decision:'call'})
  assert.equal(lamp.intensity>5,t<.6||t===1.21||t>4.8)
 }
 update(0,null,null)
 assert.equal(root.userData.jammed,false)
})
