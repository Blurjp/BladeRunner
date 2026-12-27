import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {makeAlma75} from './alma75.mjs'

const forward=new T.Vector3(0,0,1)
const p=o=>o.getWorldPosition(new T.Vector3())
const almost=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<=tol, a+' vs '+b)
test('Alma Price · real-scale model, exportable paint, finite animated geometry and cleanup',()=>{
 const model=makeAlma75(),{root,eyeHeight}=model
 const box=new T.Box3().setFromObject(root,true)
 almost(box.min.y,0)
 almost(box.max.y,1.718,.008)
 assert(eyeHeight>=box.max.y-.167&&eyeHeight<=box.max.y-.123)
 const sockets=['Alma / enamel nameplate','Alma / cable gauge'].map(n=>p(root.getObjectByName(n)))
 assert(sockets[0].x<0&&sockets[1].x>0)
 assert(sockets.every(o=>o.y>1.19&&o.y<1.27&&o.dot(forward)>.115))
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
 assert(draws<=45&&triangles<160000)
 for(const state of [{},{card:'front'},{decision:'share',card:'back',weight:'hold'},
                     {decision:'delay',weight:'release',reach:.9},{decision:'erase',gaze:-1}]){
  model.update(1.47,state)
  let visibleDraws=0,visibleTriangles=0
  root.traverseVisible(o=>{
   if(o.isMesh){visibleDraws++;visibleTriangles+=o.geometry.index.count/3}
  })
  assert.equal(visibleDraws,draws-(state.card?0:2))
  assert(visibleTriangles>100000&&visibleTriangles<=triangles)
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

test('Both eyes track and blink, the jaw follows the voice, the key hand extends',()=>{
 const {root,update,dispose}=makeAlma75()
 const at=n=>root.getObjectByName(n)
 const lips=at('Alma Price / articulation').geometry.attributes.position
 const opening=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
 const eyes=[-1,1].map(s=>at('Alma Price / eye '+s).geometry.attributes)
 const aperture=e=>e.position.getY(6*24+12)-e.position.getY(12)
 const head=at('Alma Price / head'),brow=at('Brow 1'),hand=at('Wrist -1')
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
 update(3.826*.661)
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
 const actor=makeAlma75(),twin=makeAlma75()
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

test('Tag sides, bracing and the key gesture survive a rewind in West Pier space',()=>{
 const {root,update,dispose}=makeAlma75()
 root.position.set(-56,.155,18.25)
 root.rotation.y=Math.PI
 const at=n=>root.getObjectByName(n)
 const tag=at('Alma / load tag'),key=at('Alma / release key')
 const normal=()=>tag.getWorldDirection(new T.Vector3())
 const pose=state=>{
  update(1.47,state)
  root.updateMatrixWorld(true)
  return p(key)
 }
 const base=pose({})
 assert(!tag.visible)
 const front=pose({card:'front',weight:'hold'})
 assert(tag.visible&&normal().z<-.85)
 const back=pose({card:'back',weight:'release'})
 assert(tag.visible&&normal().z>.85)
 assert(back.distanceTo(front)>.05)
 const offer=pose({reach:1,decision:'name'})
 assert(!tag.visible)
 assert(offer.z<base.z-.31&&offer.y>base.y+.31)
 assert(offer.z>17.65&&offer.z<17.82)
 const pitch=decision=>{
  pose({decision,sad:.4})
  return at('Alma Price / head').rotation.x
 }
 assert(pitch('erase')>pitch('name'))
 assert(pitch('delay')>pitch('share'))
 almost(base.distanceTo(pose({})),0)
 dispose()
})

test('Desk interaction stays behind the counter across the reach, tag and weight cues',()=>{
 const a=makeAlma75(),{root}=a
 root.position.set(-56,.155,18.25)
 root.rotation.y=Math.PI+.085
 const area=new T.Box3()
 for(const weight of ['hold','release']){
  for(const card of ['front','back']){
   for(const t of [0,.6,1.21,1.94,3.7]){
    a.update(t,{talking:true,weight,card,reach:.84*Math.exp(-((t-1.21)**2)*1.7),
               gaze:.14*Math.sin(.8*t),nod:.09*Math.sin(2.04*t),sad:.68})
    area.setFromObject(root,true)
    // Dispatch ends at the interior 5.15m line. The rear wall is at 6.74m.
    assert(area.min.z>12.5+5.15&&area.max.z<12.5+6.74)
    almost(area.min.y,.155)
    assert(area.max.y<1.91&&area.max.y>1.81)
   }
  }
 }
 a.dispose()
})
