import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {makeNell73} from './nell73.mjs'

const forward=new T.Vector3(0,0,1)
const p=o=>o.getWorldPosition(new T.Vector3())
const almost=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<=tol, a+' vs '+b)
test('Nell Archer · real-scale model, exportable paint, finite animated geometry and cleanup',()=>{
 const model=makeNell73(),{root,eyeHeight}=model
 const box=new T.Box3().setFromObject(root,true)
 almost(box.min.y,0)
 almost(box.max.y,1.673,.004)
 assert(eyeHeight>=box.max.y-.167&&eyeHeight<=box.max.y-.123)
 const sockets=['Nell / enamel nameplate','Nell / tea towel'].map(n=>p(root.getObjectByName(n)))
 assert(sockets[0].x<0&&sockets[1].x>0)
 assert(sockets.every(o=>o.y>.96&&o.y<1.19&&o.dot(forward)>.115))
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
 // Both alternative costumes live in memory. Only visible parts submit draws.
 assert(draws<=42&&triangles<152000)
 for(const duty of [{},{decision:'share'},{decision:'share',choice:'pair',proof:'tap'},
                     {deal:'clock'},{deal:'clock',choice:'pair',proof:'copy'}]){
  model.update(1.47,{duty,shift:true})
  let visibleDraws=0,visibleTriangles=0
  root.traverseVisible(o=>{
   if(o.isMesh){visibleDraws++;visibleTriangles+=o.geometry.index.count/3}
  })
  assert(visibleDraws<=38&&visibleTriangles>100000&&visibleTriangles<140000)
 }
 assert.equal(maps.size,4)
 assert.deepEqual(paints,new Set(['Portrait','Skin','Iris','Canvas','Brass','Curls','Shoe','Poplin','Enamel']))
 const removed=new Map()
 for(const obj of resources)obj.addEventListener('dispose',()=>removed.set(obj,1+(removed.get(obj)||0)))
 new T.Scene().add(root)
 model.dispose()
 model.dispose()
 assert.equal(root.parent,null)
 assert.equal(removed.size,resources.size)
 for(const n of removed.values())assert.equal(n,1)
})

test('Both eyes track and blink, the jaw follows the voice, the offer moves the banded hand',()=>{
 const {root,update,dispose}=makeNell73()
 const at=n=>root.getObjectByName(n)
 const lips=at('Nell Archer / articulation').geometry.attributes.position
 const opening=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
 const eyes=[-1,1].map(s=>at('Nell Archer / eye '+s).geometry.attributes)
 const aperture=e=>e.position.getY(6*24+12)-e.position.getY(12)
 const head=at('Nell Archer / head'),brow=at('Brow 1'),hand=at('Wrist -1')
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
 update(4.438*.661)
 assert(eyes.every(e=>aperture(e)<.32))
 let peak=0
 for(let i=0;i<12;i++){
  update(.1*i,{talking:true,mouth:null})
  peak=Math.max(peak,opening())
 }
 assert(peak>3&&peak<=full)
 update(.16,{mouth:0,talking:true,blink:0})
 almost(p(hand).distanceTo(base),0)
 assert.equal(opening(),0)
 dispose()
})

test('Scrubbing a gesture and rebuilding the performer give identical skin and gaze',()=>{
 const actor=makeNell73(),twin=makeNell73()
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

test('Nell changes uniform in response to the rota and a reconciled call, even after replay',()=>{
 const {root,update,dispose}=makeNell73()
 const pieces=['Nell / patterned wrap','Nell / swimming cap','Nell / food card'].map(k=>root.getObjectByName(k))
 const visible=()=>pieces.map(x=>x.visible)
 const visit=duty=>{update(1.47,{duty});return visible()}
 const duty={deal:'clock',choice:'pair',proof:'tap'}
 assert.deepEqual(visit(),[true,false,false])
 assert.deepEqual(visit({deal:'clock'}),[true,false,true])
 assert.deepEqual(visit({choice:'pair'}),[true,false,false])
 assert.deepEqual(visit(duty),[false,true,true])
 assert.deepEqual(visit({...duty,decision:'back'}),[false,true,false])
 const straps=root.getObjectByName('Nell / apron straps')
 const uniform=root.getObjectByName('Nell / missed button')
 assert.equal(straps.visible,true)
 assert.equal(uniform.visible,false)
 assert.deepEqual(visit({...duty,decision:'share'}),[false,true,false])
 assert.equal(uniform.visible,true)
 assert.equal(straps.visible,false)
 update(1.47,{duty:{...duty,decision:'share'},shift:false})
 assert.equal(uniform.visible,false)
 assert.equal(straps.visible,true)
 update(1.47,{duty:{...duty,decision:'share'},after:'lane'})
 assert.deepEqual(visible(),[true,false,false])
 assert.deepEqual(visit({...duty,decision:'private'}),[true,false,false])
 assert.deepEqual(visit(duty),[false,true,true])
 assert.deepEqual(visit(),[true,false,false])
 dispose()
})
