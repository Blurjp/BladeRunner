import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {makeMariner71} from './mariner71.mjs'

const forward=new T.Vector3(0,0,1)
const p=o=>o.getWorldPosition(new T.Vector3())
const almost=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<=tol, a+' vs '+b)
test('Marnie Cole · real-scale model, exportable paint, finite animated geometry and cleanup',()=>{
 const model=makeMariner71(),{root,eyeHeight}=model
 const box=new T.Box3().setFromObject(root,true)
 almost(box.min.y,0)
 almost(box.max.y,1.734,.007)
 assert(eyeHeight>=box.max.y-.163&&eyeHeight<=box.max.y-.123)
 const sockets=['Marnie / launch receiver','Marnie / seaboot pin'].map(n=>p(root.getObjectByName(n)))
 assert(sockets[0].x<0&&sockets[1].x>0)
 assert(sockets.every(o=>o.y>1.18&&o.y<1.29&&o.dot(forward)>.14))
 const resources=new Set(),paints=new Set(),maps=new Set()
 let draws=0,triangles=0
 root.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,a=g.attributes,m=o.material
  draws++
  triangles+=g.index.count/3
  resources.add(g).add(m)
  assert(m.name&&m.vertexColors)
  paints.add(m.name)
  assert(g.index.array.every(i=>i>=0&&i<a.position.count))
  for(const attr of [a.position,a.normal,a.color]){
   assert.equal(attr.count,a.position.count)
   assert(attr.array.every(Number.isFinite))
  }
  if(m.map){
   assert(m.map.isDataTexture&&a.uv.count===a.position.count&&a.uv.array.every(Number.isFinite))
   resources.add(m.map)
   maps.add(m.map)
  }
 })
 assert(draws<40&&triangles>100000&&triangles<135000)
 assert.equal(maps.size,4)
 assert.deepEqual(paints,new Set(['Portrait','Skin','Iris','Tweed','Metal','Hair','Leather','Jacket','Reflector']))
 const removed=new Map()
 for(const obj of resources)obj.addEventListener('dispose',()=>removed.set(obj,1+(removed.get(obj)||0)))
 new T.Scene().add(root)
 model.dispose()
 model.dispose()
 assert.equal(root.parent,null)
 assert.equal(removed.size,resources.size)
 for(const n of removed.values())assert.equal(n,1)
})

test('Both eyes track and blink, the jaw follows the voice, the offer moves the watch hand',()=>{
 const {root,update,dispose}=makeMariner71()
 const at=n=>root.getObjectByName(n)
 const lips=at('Marnie Cole / articulation').geometry.attributes.position
 const opening=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
 const eyes=[-1,1].map(s=>at('Marnie Cole / eye '+s).geometry.attributes)
 const aperture=e=>e.position.getY(6*24+12)-e.position.getY(12)
 const head=at('Marnie Cole / head'),brow=at('Brow 1'),hand=at('Wrist -1')
 update(.16,{mouth:0,talking:true,blink:0})
 const base=p(hand),browY=brow.position.y
 assert.equal(opening(),0)
 assert(eyes.every(e=>aperture(e)>9))
 update(.16,{mouth:1,blink:1,gaze:-1})
 const full=opening(),left=eyes.map(e=>e.uv.getX(12))
 assert(full>12&&full<15&&head.rotation.y<-.24)
 assert(eyes.every(e=>aperture(e)<.32))
 update(.16,{mouth:.5,reach:1,gaze:1,nod:1,sad:1})
 almost(opening(),full*.5)
 assert(eyes.every((e,i)=>e.uv.getX(12)<left[i]))
 assert(p(hand).z>base.z+.23&&brow.position.y>browY)
 assert(head.rotation.y>.24&&head.rotation.x>.24)
 update(4.157*.661)
 assert(eyes.every(e=>aperture(e)<.32))
 let peak=0
 for(let i=0;i<12;i++){
  update(.1*i,{talking:true,mouth:null})
  peak=Math.max(peak,opening())
 }
 assert(peak>3&&peak<=full)
 update(.16)
 almost(p(hand).distanceTo(base),0)
 assert.equal(opening(),0)
 dispose()
})

test('Scrubbing a gesture and rebuilding the performer give identical skin and gaze',()=>{
 const actor=makeMariner71(),twin=makeMariner71()
 const pose={gaze:-.69,sad:.31,reach:.77,mouth:.45,talking:true,blink:.5}
 actor.update(.3,{mouth:1,blink:1,sad:1})
 actor.update(NaN,{mouth:null,gaze:Infinity,sad:NaN})
 for(const a of [actor,twin]){
  a.update(1.4,pose)
  a.root.updateMatrixWorld(true)
 }
 function pieces(a){
  const list=[]
  a.root.traverse(o=>{if(o.isMesh)list.push(o)})
  return list
 }
 const second=pieces(twin),first=pieces(actor)
 assert.equal(first.length,second.length)
 for(const [i,o] of first.entries()){
  const copy=second[i]
  assert.deepEqual(o.matrixWorld.elements,copy.matrixWorld.elements)
  for(const [key,attribute] of Object.entries(o.geometry.attributes))
   assert.deepEqual(attribute.array,copy.geometry.attributes[key].array)
 }
 actor.dispose()
 twin.dispose()
})

test('Trouser vertices stay beneath the oilskin during the interview',()=>{
 const actor=makeMariner71()
 const {root}=actor
 const hips=root.children.find(n=>n.isMesh&&n.material.name==='Tweed')
 const front=root.getObjectByName('Marnie / shoulders')
 const jacket=front.children.find(n=>n.isMesh&&n.material.name==='Jacket')
 const shell=jacket.geometry.attributes.position,trouser=hips.geometry.attributes.position
 const v=new T.Vector3(),local=new T.Matrix4()
 function clearance(state){
  actor.update(state.t,state)
  root.updateMatrixWorld(true)
  local.copy(front.matrixWorld).invert().multiply(hips.matrixWorld)
  let outside=0,samples=0
  // Trace an X ray from every leg vertex behind the hem, through the
  // corresponding interpolated raincoat ring. Odd parity means inside.
  for(let i=0;i<trouser.count;i++){
   v.fromBufferAttribute(trouser,i).applyMatrix4(local)
   if(v.y < -208)continue
   const u=(v.y+209)/(467+209)*71,lo=Math.floor(u),t=u-lo
   let inside=false,x,z
   for(let j=0;j<=74;j++){
    const ix=lo*75+j,ax=shell.getX(ix)*(1-t)+shell.getX(ix+75)*t
    const az=shell.getZ(ix)*(1-t)+shell.getZ(ix+75)*t
    if(j&&(z>v.z)!=(az>v.z)&&v.x<x+(ax-x)*(v.z-z)/(az-z))inside=!inside
    x=ax;z=az
   }
   if(!inside)outside++
   samples++
  }
  return {samples,outside}
 }
 for(const gaze of [-1,-.5,0,.5,1])for(const t of [0,1.47,2.76,5.31]){
  for(const [sad,reach] of [[0,0],[1,0],[0,1],[1,1]]){
   const result=clearance({gaze,t,sad,reach})
   assert(result.samples>300)
   assert.equal(result.outside,0,JSON.stringify({gaze,t,sad,reach}))
  }
 }
 actor.dispose()
})
