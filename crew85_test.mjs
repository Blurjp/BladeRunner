import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ferry85,shots85} from './ferry85.mjs'
import {crew85} from './crew85.mjs'

function stage(){
 const f=ferry85()
 const crew=crew85(f.boat,f.school)
 const irene=f.boat.getObjectByName('Irene Moss'),ruth=f.school.getObjectByName('Ruth Avery')
 function advance(t,state){
  f.update(t,state)
  crew.update(t,state)
  f.root.updateMatrixWorld()
 }
 return {f,irene,ruth,crew,advance,release(){crew.dispose();f.dispose()}}
}

test('Crew foot pivots follow their own floor. All sampled limb vertices clear the console, desk and aisle',()=>{
 const {irene,ruth,advance,release}=stage()
 assert.deepEqual(irene.position.toArray(),[-1.73,0,7.12])
 assert.deepEqual(ruth.position.toArray(),[1.27,0,10.04])
 assert.equal(irene.rotation.y,0)
 assert.equal(ruth.rotation.y,Math.PI)
 const v=new T.Vector3(),m=new T.Matrix4()
 const limits=[new T.Box3(),new T.Box3()]
 for(let k=0;k<30;k++){
  const site=Object.keys(shots85)[k%5]
  advance(k*1.27,{site,progress:k/29,speed:[0,.35,1][k%3],index:k%3,decision:[null,'stay','ride','send','swap'][k%5]})
  for(const [j,person] of [irene,ruth].entries()){
   const inv=person.parent.matrixWorld.clone().invert()
   person.traverse(o=>{
    if(!o.isMesh)return
    m.multiplyMatrices(inv,o.matrixWorld)
    const pos=o.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
     v.fromBufferAttribute(pos,i).applyMatrix4(m)
     limits[j].expandByPoint(v)
     if(j===0&&v.z>7.44)assert(v.y>1.133,o.name)
    }
   })
  }
 }
 for(const [j,b] of limits.entries()){
  assert(Math.abs(b.min.y)<.0001)
  assert(b.max.y>1.6&&b.max.y<1.8)
  assert(b.min.x>(j?.91:-2.08)&&b.max.x<(j?1.62:-1.23))
  assert(b.min.z>(j?9.58:6.83)&&b.max.z<(j?10.36:7.73))
 }
 release()
})

test('Live poses leave all five hero lenses unobstructed during and after passage',()=>{
 const {f,advance,release}=stage()
 for(const [site,shot] of Object.entries(shots85)){
  for(const progress of [0,.5,1]){
   advance(6.7*progress,{progress,site,speed:progress===.5?1:0,gloves:progress===1})
   const origin=new T.Vector3(...shot.eye),target=new T.Vector3(...shot.target)
   if(['meter85','jump85'].includes(site)){origin.z+=progress*22;target.z+=progress*22}
   const ray=new T.Raycaster(origin,target.sub(origin).normalize(),.01,3)
   const first=ray.intersectObject(f.root,true).find(hit=>{
    for(let o=hit.object;o;o=o.parent)if(!o.visible)return false
    return true
   })
   assert.equal(first.object.userData.site,site)
  }
 }
 release()
})

test('Irene turns to listen at berth. Ruth cues each recording. Both blink independently',()=>{
 const {irene,ruth,advance,release}=stage()
 const head=irene.getObjectByName('Irene Moss / head')
 const elbow=ruth.getObjectByName('Ruth Avery / elbow 1')
 advance(1.6,{site:'jump85',speed:0})
 const dock=head.rotation.y
 assert(irene.getObjectByName('Irene Moss / eyes').scale.y<.06)
 assert(ruth.getObjectByName('Ruth Avery / eyes').scale.y>.8)
 advance(1.6,{site:'jump85',speed:1})
 assert(dock-head.rotation.y>.9)
 const z=[]
 for(const index of [0,1,2]){
  advance(4.88,{site:'booth85',index})
  z.push(elbow.rotation.z)
 }
 assert(z[0]<z[1]&&z[1]<z[2])
 release()
})

test('Indexed batches share finishes. Releasing the crew twice keeps the ferry usable',()=>{
 const {crew,f,irene,ruth,release}=stage()
 let draws=0,tris=0
 const assets=new Set()
 for(const person of [irene,ruth])person.traverse(o=>{
  if(!o.isMesh)return
  draws++
  const g=o.geometry
  tris+=g.index.count/3
  assets.add(g);assets.add(o.material)
  assert.equal(g.attributes.position.count,g.attributes.color.count)
  assert(g.attributes.normal.array.every(Number.isFinite))
  assert(g.attributes.color.array.every(Number.isFinite))
 })
 assert(draws<50&&tris>45000&&tris<80000)
 assert(assets.size<draws+8)
 let released=0
 for(const r of assets)r.addEventListener('dispose',()=>released++)
 crew.dispose()
 crew.update(1,{})
 crew.dispose()
 assert.equal(released,assets.size)
 assert.equal(irene.parent,null)
 assert.equal(ruth.parent,null)
 f.update(4,{progress:1})
 assert.equal(f.boat.position.z,22)
 release()
})
