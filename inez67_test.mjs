import * as T from 'three'
import assert from 'node:assert/strict'
import {makeActors65} from './actors65.mjs'
import {cue66,sample66} from './beats66.mjs'

const cast=makeActors65()
const {update,root}=cast
update(0,6)
const inez=root.children[0],pick=name=>inez.getObjectByName(name)
assert.equal(inez.name,'Inez Ward')
const size=new T.Box3().setFromObject(root,true)
assert(size.max.y>1.68&&size.max.y<1.74&&Math.abs(size.min.y)<1e-6)
const head=pick('Inez Ward / head')
assert(Math.abs(head.getWorldPosition(new T.Vector3()).y-1.55)<.012)
const resources=new Set()
function inspect(model){
 const meshes=[]
 model.traverse(o=>{
  if(!o.isMesh)return
  const {geometry:g,material:m}=o
  const count=g.attributes.position.count
  assert(count>0&&g.index.count%3===0&&g.index.array.every(x=>x<count))
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,count)
   assert(a.array.every(Number.isFinite))
  }
  resources.add(g).add(m)
  if(m.map){
   assert(g.attributes.uv)
   resources.add(m.map)
  }
  meshes.push(o)
 })
 return meshes
}
const meshes=inspect(inez)
const tris=meshes.reduce((sum,o)=>sum+o.geometry.index.count/3,0)
assert(meshes.length<=34&&tris<=110000)
const apron=pick('Inez / stoneground apron')
assert(apron.material.map.image.data.length>=256*512*4)
const lip=pick('Inez Ward / articulation').geometry.attributes.position
const eye=pick('Inez Ward / eye 1').geometry.attributes.position
const jaw=()=>lip.getY(13*49+24)-lip.getY(8*49+24)
const opening=()=>eye.getY(6*24+11)-eye.getY(11)
const beat=cue66({actor:'Inez Ward',text:'Twelve suppers for the night shift at Haven.',choices:[]},{})
let speaking=0,blink=100,awake=0
for(let j=0;j<=144;j++){
 const t=j/20
 update(t,6,true,sample66(beat,t))
 speaking=Math.max(speaking,jaw())
 awake=Math.max(awake,opening());blink=Math.min(blink,opening())
 if(t>beat.end)assert(jaw()<.001)
}
assert(speaking>4&&awake>7&&blink<1.3)
for(const side of [-1,1]){
 const wrist=pick('Inez / wrist '+side),hoop=pick('Inez / brass '+side)
 update(.76,6,false)
 const reach=wrist.getWorldPosition(new T.Vector3()),tilt=hoop.rotation.z
 update(.76,6,true,{hand:side,reach:.9,turn:.2,voice:0})
 const out=wrist.getWorldPosition(new T.Vector3())
 assert(out.z-reach.z>.15&&out.y-reach.y>.23&&Math.abs(wrist.rotation.y)>1)
 assert(hoop.rotation.z!==tilt&&jaw()<.001)
 assert(head.matrixWorld.elements.every(Number.isFinite))
}
update(1,4,true)
assert.equal(root.children[0].name,'Frances Locke')
update(0,6)
assert.equal(root.children[0],inez)
// Rebuilding after meeting a different character must not affect cloth,
// expression meshes or curl seeds.
const other=makeActors65()
other.update(0,6)
const clone=[]
other.root.traverse(o=>{if(o.isMesh)clone.push(o)})
assert.equal(clone.length,meshes.length)
for(const [i,a] of meshes.entries()){
 const b=clone[i]
 for(const [name,attr] of Object.entries(a.geometry.attributes)){
  assert.deepEqual(attr.array,b.geometry.attributes[name].array)
 }
 if(a.material.map)assert.deepEqual(a.material.map.image.data,b.material.map.image.data)
}
other.dispose()
for(const r of [...resources])r.addEventListener('dispose',()=>assert(resources.delete(r)))
cast.dispose();cast.dispose()
assert.equal(resources.size,0)
console.log('Inez Ward:',meshes.length,'draws,',tris,'triangles, speech, wrist gestures, deterministic rebuild and disposal passed')
