// Geometry, material lifetime, swept dimensions and transient wash simulation.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const map=new T.Texture()
let invalidated=false
map.addEventListener('dispose',()=>invalidated=true)
const make=Function('T','map34',read('courier33.js')+'\n'+read('pursuit34.js')+'\n'+read('air35.js')+'\nreturn {courier33,interceptor34,upgrade35}')
const {courier33,interceptor34,upgrade35}=make(T,()=>map)
for(const kind of ['ferry','leader','escort']){
 const night=kind==='ferry',base=night?courier33():interceptor34(kind==='escort')
 const ship=upgrade35(base,kind)
 assert.equal(upgrade35(base,kind),ship)
 const solid=[],wash=[],scene=new T.Scene()
 scene.add(ship.root)
 let added=0,mapped=false,count=0
 ship.root.traverse(q=>{
  if(!q.isMesh)return
  if(q.name==='Jet wash'){wash.push(q);return}
  solid.push(q)
  if(!q.name.includes(' / refit / '))return
  added++;count+=q.geometry.index.count/3
  mapped||=q.material.bumpMap===map
  const {index,attributes}=q.geometry
  assert(index&&attributes.position&&attributes.uv&&attributes.color&&attributes.normal)
  for(const a of Object.values(attributes))assert(a.array.every(Number.isFinite))
 })
 assert(mapped&&added>0&&added<=21)
 const bounds=new T.Box3()
 for(let j=0;j<33;j++){
  const t=j/8
  ship.step(t,night?Math.sin(t*.7)**2:Math.sin(t)*.4,false)
  ship.root.updateMatrixWorld(true)
  for(const m of solid)bounds.expandByObject(m,true)
 }
 console.log(kind,added,'batches',count,'extra triangles',bounds.min.toArray(),bounds.max.toArray())
 const {min:l,max:h}=bounds
 if(night)assert(l.x>=-15.55&&h.x<=15.55&&l.y>=-4.44&&h.y<=6.5&&l.z>=-24.1&&h.z<=24.1)
 else assert(l.x>=-8.1&&h.x<=8.1&&l.z>=-11&&h.z<=11)
 const plume=wash.at(-1),attrs=plume.geometry.attributes
 for(let i=0;i<120;i++){
  const theta=i*.018
  ship.root.position.set(56*Math.cos(theta),121,-56*Math.sin(theta))
  ship.root.rotation.y=theta
  ship.step(4+i/60,0)
  assert(attrs.position.array.every(Number.isFinite))
 }
 assert(Math.max(...attrs.position.array)<64)
 if(night){
  ship.step(7,1,true)
  assert(!plume.visible&&!ship.root.getObjectByName('Passenger vessel').visible)
  ship.step(7.1)
  assert(plume.visible)
 }
 ship.dispose()
 assert(!invalidated&&scene.children.length===0)
}
console.log('PASS   Refit geometry, moving envelope, bent exhaust and shared plate retention')
