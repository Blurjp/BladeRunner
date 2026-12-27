import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makePalmer70} from './actors70.mjs'

for(const who of ['Grace','Anna']){
 const grace=who==='Grace'
 test(who+' Palmer • exportable resting pose, animation and cleanup',()=>{
  const {root,eyeHeight,update,dispose}=makePalmer70(who)
  const at=n=>root.getObjectByName(n)
  const detail=n=>at(who+' Palmer / '+n)
  const bounds=new T.Box3().setFromObject(root,true)
  assert(Math.abs(bounds.min.y)<1e-6)
  assert(Math.abs(bounds.max.y-(grace?1.636:1.729))<.018)
  assert(eyeHeight>bounds.max.y-.16&&eyeHeight<bounds.max.y-.114)
  const owned=new Set(),names=new Set()
  let draws=0,faces=0
  root.traverse(m=>{
   if(!m.isMesh)return
   draws++
   const g=m.geometry,a=g.attributes,c=a.position.count,mat=m.material
   assert(g.index&&g.index.array.every(i=>i<c))
   faces+=g.index.count/3
   for(const k of ['position','normal','color']){
    assert.equal(a[k].count,c)
    assert(a[k].array.every(Number.isFinite))
   }
   assert(mat.name&&mat.vertexColors)
   owned.add(g).add(mat)
   names.add(mat.name)
   if(mat.map){
    assert(mat.map.isDataTexture&&a.uv.count===c)
    assert(a.uv.array.every(Number.isFinite))
    owned.add(mat.map)
   }
  })
  for(const n of ['Hair','Skin','Portrait','Metal','Iris'])assert(names.has(n))
  assert.equal(names.has('Reflector'),!grace)
  assert(draws<40&&faces>60000&&faces<85000)
  const lips=detail('articulation').geometry.attributes.position
  const width=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
  const eye=detail('eye 1').geometry.attributes
  const span=()=>eye.position.getY(6*24+12)-eye.position.getY(12)
  const gaze=()=>eye.uv.getX(12)
  const wrist=()=>at('Wrist '+(grace?1:-1)).getWorldPosition(new T.Vector3())
  const brow=at('Brow 1'),head=detail('head')
  update(.16,{mouth:0,talk:true})
  assert.equal(width(),0)
  update(.16,{mouth:1,talk:true})
  const w=width()
  assert(w>12&&w<15)
  update(.16,{mouth:.5})
  assert(Math.abs(width()-w/2)<.001)
  update(.16,{mouth:null,talk:true})
  assert(width()>0&&width()<w)
  update(.16)
  assert.equal(width(),0)
  assert(span()>8)
  const rest=wrist(),browY=brow.position.y,eyeU=gaze()
  update(.661*(grace?4.314:3.695))
  assert(span()<.32)
  update(.16,{reach:1,nod:1,gaze:1,sad:1})
  assert(wrist().z-rest.z>.2)
  assert(gaze()<eyeU&&head.rotation.y>.24&&head.rotation.x>.24)
  assert(brow.position.y>browY&&brow.rotation.z<-.13)
  update(.16,{gaze:-1})
  assert(gaze()>eyeU&&head.rotation.y<-.24)
  update(.16)
  assert(rest.distanceTo(wrist())<1e-6)
  assert.equal(gaze(),eyeU)
  const removed=new Set()
  for(const item of owned)item.addEventListener('dispose',()=>removed.add(item))
  new T.Scene().add(root)
  dispose()
  assert.equal(root.parent,null)
  assert.equal(removed.size,owned.size)
 })
}
test('unknown profile does not silently replace a performer',()=>{
 assert.throws(()=>makePalmer70('Grace Palmer'),RangeError)
})
