import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCockpit66} from './cockpit66.mjs'
import {pads66,freshFlight66,fly66,setCourse66} from './flight66.mjs'

const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const bounds=o=>{o.updateWorldMatrix(true,true);return new T.Box3().setFromObject(o,true)}
test('Petrel tricycle wheel contacts and pressure doors clear all four aprons',()=>{
 const c=makeCockpit66(),{gear}=c
 for(const [id,p] of Object.entries(pads66)){
  gear.position.set(p.x,p.y+1.48,p.z)
  c.update(0,0,freshFlight66(id))
  near(bounds(gear).min.y,p.y)
  for(const i of [-1,0,1]){
   const leg=gear.getObjectByName('Oleo '+i)
   near(bounds(leg).min.y,p.y)
   near(leg.rotation.x,0)
   const door=leg.parent.getObjectByName('Bay door 1')
   near(door.rotation.z,1.47)
   assert.ok(bounds(door).min.y>p.y+.37)
  }
  near(gear.userData.steps,1)
  near(gear.userData.extension,1)
  let last=0
  for(let j=0;j<=100;j++){
   const height=7.8*(1-j/100)
   c.update(j/60,2,{...freshFlight66(id),docked:null,y:p.y+height})
   assert.ok(gear.userData.extension>=last)
   last=gear.userData.extension
   near(c.root.userData.flight.agl,height)
   const leg=gear.getObjectByName('Oleo 1')
   const door=leg.parent.getObjectByName('Bay door 1')
   if(j===0){near(door.rotation.z,0);near(leg.rotation.x,Math.PI/2)}
   if(door.rotation.z<1.469)near(leg.rotation.x,Math.PI/2)
  }
  near(last,1)
 }
 c.dispose()
})
test('Flight deck follows real approach telemetry and stows the stairs in flight',()=>{
 const c=makeCockpit66(),f=freshFlight66()
 for(const key of ['wind','court','light','home']){
  assert.ok(setCourse66(f,key))
  let raised=false,descending=false
  for(let i=0;i<1100&&!f.docked;i++){
   fly66(f,.1,{},0)
   c.update(.1*i,0,f)
   const q=c.root.userData.flight
   near(q.speed,Math.hypot(f.vx,f.vz))
   near(q.climb,f.vy);near(q.y,f.y)
   assert.ok(q.heading>=0&&q.heading<360)
   if(q.extension===0){
    near(c.gear.userData.steps,0)
    raised=true
   }
   if(raised&&f.vy<0&&q.extension>.5)descending=true
  }
  assert.equal(f.docked,key)
  assert.ok(raised&&descending)
  near(c.gear.userData.extension,1)
  near(c.gear.userData.steps,1)
 }
 c.update(29,0,{...freshFlight66(),y:1,docked:null,a:-Math.PI/2,vy:-8})
 assert.equal(c.root.userData.flight.danger,true)
 assert.equal(c.root.userData.flight.heading,270)
 c.dispose()
})
test('Camera frusta show the main instruments and keep the centre clear',()=>{
 const c=makeCockpit66()
 const display=c.root.getObjectByName('Flight computer')
 for(const [w,h,fov] of [[1440,848,66],[1280,720,66],[390,844,84],[768,1024,84]]){
  const cam=new T.PerspectiveCamera(fov,w/h,.055,400)
  cam.add(c.root)
  c.update(0,1,freshFlight66())
  assert.equal(c.root.getObjectByName('Canopy rain').visible,false)
  cam.updateMatrixWorld()
  const p=display.geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const pt=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(display.matrixWorld).project(cam)
   assert.ok(Math.abs(pt.x)<1)
   assert.ok(pt.y>-.945&&pt.y<-.32)
  }
  const ray=new T.Raycaster()
  for(const x of [-.35,0,.35])for(const y of [-.225,0,.3]){
   ray.setFromCamera({x,y},cam)
   // Droplet vertices are moved by their shader. Exclude the transparent dome.
   assert.equal(ray.intersectObject(c.root).filter(a=>a.object.visible).length,0)
  }
 }
 c.dispose()
})
test('One cockpit and gear can be repeatedly mounted and safely released',()=>{
 const c=makeCockpit66(),scene=new T.Scene()
 scene.add(c.root,c.gear)
 const list=new Set()
 scene.traverse(o=>{
  if(!o.isMesh)return
  list.add(o.material);list.add(o.geometry)
  for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
 })
 let releases=0
 for(const a of list)a.addEventListener('dispose',()=>releases++)
 c.update(NaN,0,{vx:Infinity,vy:NaN})
 assert.ok(c.root.getObjectByName('Canopy rain').visible)
 c.dispose();c.dispose()
 assert.equal(scene.children.length,0)
 assert.equal(releases,list.size)
})
