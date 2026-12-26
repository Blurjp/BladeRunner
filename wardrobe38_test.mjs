import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const source=readFileSync(new URL('wardrobe38.js',import.meta.url),'utf8')
const make=Function('document',source+'\nreturn wardrobe38')
const Vector=T.Vector3,scene=new T.Scene()
const labels=[]
const canvas={createElement(type){
 assert.equal(type,'canvas')
 return {getContext(t){
  assert.equal(t,'2d')
  return new Proxy({
   getImageData(x,y,w,h){return {data:new Uint8ClampedArray(4*w*h)}},
   fillText(s){labels.push(s)}
  },{get:(o,k)=>o[k]??(()=>{})})
 }}
}}
for(const doc of [undefined,canvas]){
 const a=make(doc)(T),resources=new Set(),freed=new Set()
 scene.add(a.root)
 const bounds=new T.Box3().setFromObject(a.root).getSize(new Vector())
 assert(bounds.x<.65&&bounds.y<.90&&bounds.y>.82)
 let tris=0,calls=0
 a.root.traverse(item=>{
  if(!item.isMesh)return
  calls++
  const g=item.geometry
  tris+=g.index.count/3
  const count=g.attributes.position.count
  assert(g.index.array.every(i=>i>=0&&i<count))
  for(const attrib of Object.values(g.attributes)){
   assert.equal(attrib.count,count)
   assert(attrib.array.every(Number.isFinite))
  }
  resources.add(item.material)
  resources.add(g)
  if(item.material.map)resources.add(item.material.map)
 })
 assert.equal(calls,6)
 assert(tris<90000)
 const part=s=>a.root.getObjectByName('Coat / '+s).material
 const patch=part('Laundry mark'),gold=part('Three let-outs')
 const daylight=patch.map,shade=gold.color.getHex()
 a.step(.01,10,1,1)
 assert.notEqual(gold.color.getHex(),shade)
 assert(gold.emissive.r>.3)
 a.step(.03,11,0,2)
 assert.equal(gold.color.getHex(),shade)
 assert.equal(patch.emissiveMap,patch.map)
 if(doc){
  resources.add(patch.map)
  assert.notEqual(patch.map,daylight)
  assert(labels.includes('STATION 06')&&labels.includes('E L I')&&labels.includes('4B'))
 }
 a.step(.03,12,2,0)
 assert.equal(patch.map,daylight)
 assert.equal(resources.size,doc?16:12)
 for(const item of resources)item.addEventListener('dispose',()=>{
  assert(!freed.has(item))
  freed.add(item)
 })
 // Visibility of each clue in the unmodified mesh from the actual
 // front-facing inspection cone. The sewn-in label sits below the lapels.
 function first(zone,x,y,z,offset=0){
  const origin=a.target(zone).add(new Vector(offset,0,.31))
  const ray=new T.Raycaster(origin,new Vector(x,y,z).sub(origin).normalize())
  return ray.intersectObject(a.root,true)[0]?.object.material.name
 }
 for(const z of [-1,0,1,2]){
  const initial=a.target(z)
  assert(new T.Box3().setFromObject(a.root).containsPoint(initial))
  assert(initial.equals(a.target(z)))
  assert.notEqual(initial,a.target(z))
 }
 for(const dx of [-.03,0,.03]){
  for(const x of [-.041,.003,.041]){
   for(const y of [.167,.19])assert.equal(first(0,x,y,.004,dx),'Laundry mark')
  }
  assert.equal(first(2,.145,-.11,.156,dx),'Foundry stamp')
  assert.equal(first(2,.093,-.123,.146,dx),'Brushed brass')
 }
 assert.equal(first(1,-.25,-.176,.092),'Storm blue wool')
 for(const [x,y] of [[-.229,-.131624],[-.247,-.158707],[-.229,-.18489]]){
  assert.equal(first(1,x,y,.092),'Three let-outs')
 }
 a.dispose()
 a.dispose()
 assert.equal(a.root.parent,null)
 assert(!a.root.children.length)
 assert.equal(resources.size,freed.size)
 console.log('Room to Grow / garment PASS',{tris,calls,disposed:freed.size})
}
