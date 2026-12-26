import * as T from 'three'
import assert from 'node:assert/strict'
import {makeRoadside48,walkableRoadside48 as walk} from './roadside48.js'
import {makeApron48} from './apron48.js'
import {makeRescue48} from './rescue48.js'

const labels=[]
const ink={fillRect(){},save(){},restore(){},translate(){},fillText(x){labels.push(x)}}
const before=globalThis.document
let road
try{
 globalThis.document={createElement:()=>({getContext:()=>ink})}
 road=makeRoadside48(T)
}finally{
 if(before===undefined)delete globalThis.document
 else globalThis.document=before
}
const apr=makeApron48(T),rescue=makeRescue48(T),{root,update,dispose}=road
const world=new T.Scene()
world.add(root,apr.root,rescue.root);world.updateMatrixWorld(true)
const material=new Set(),released=new Set()
for(const key of ['STATION SIX','07   NORTH APRON','THE LAST CUP','GATE  04','SALT WORKS','TIDE HOUSE','SALT BEND','BRASS STUDS DETECT TRAFFIC'])assert.ok(labels.includes(key),key)
const pair=root.userData.studs.filter(d=>d[2])
assert.deepEqual(pair,[[139.36,-2.12,true],[139.08,-2.12,true]])
assert.ok(root.userData.studs.filter(d=>!d[2]).length>40)
const queue=[[420,-2.7],[420,-1.22],[420.6,-1.5],[425,-5.5],[416,-4]]
queue.forEach(p=>assert.ok(walk(...p)))
for(let i=0;i<75;i++)assert.ok(walk(420,-1.22-.06*i))
assert.ok(!walk(420,-6.5)&&!walk(414,-1.4)&&!walk(NaN,-3))
const bounds=new T.Box3(),m=new T.Matrix4()
let calls=0,elements=0,faces=0
function clearance(node,include){
 if(!node.geometry)return
 const geo=node.geometry,n=node.isInstancedMesh?node.count:1
 if(include){
  material.add(node.material);material.add(geo)
  if(node.isInstancedMesh)material.add(node)
  if(node.material.map)material.add(node.material.map)
  calls++;elements+=n;faces+=n*(geo.index?.count||geo.attributes.position.count)/3
  for(const att of Object.values(geo.attributes))assert.ok(att.array.every(Number.isFinite))
 }
 if(!node.isInstancedMesh)return
 geo.computeBoundingBox()
 for(let j=0;j<n;j++){
  node.getMatrixAt(j,m);m.premultiply(node.matrixWorld)
  assert.ok(m.elements.every(Number.isFinite))
  bounds.copy(geo.boundingBox).applyMatrix4(m)
  const {min:a,max:b}=bounds
  if(a.y>=.054||b.y>.054){
   if(b.x>=44&&a.x<428&&b.z>-1.291&&a.z<1.291){
    assert.ok(a.y>3.723,node.name+' above coach lane')
   }
   if(b.x>109&&a.x<161&&b.z> -7.86&&a.z< -1.3){
    assert.ok(a.y>3.48,node.name+' above van lane')
   }
   if(a.y<2.26&&a.x<441&&b.x>405&&a.z< -1.21&&b.z> -6.1){
    for(let x=a.x;x<=b.x;x+=.076)for(let z=a.z;z<=b.z;z+=.068){
     assert.equal(walk(x,z),false,node.name+' blocks Station Six curb '+x+','+z)
    }
   }
  }
 }
}
root.traverse(o=>clearance(o,true))
apr.root.traverse(o=>clearance(o,false))
assert.ok(calls<60&&elements>=2200&&faces<76000)
for(const item of material)item.addEventListener('dispose',()=>released.add(item))
// Both missing sockets have a clear line of sight from the story camera.
const eye=new T.Vector3(139.86,.854,-1.517)
rescue.update(13,{phase:'bend'},3)
world.updateMatrixWorld(true)
for(const [x,z] of pair){
 const dir=new T.Vector3(x,.029,z).sub(eye)
 const ray=new T.Raycaster(eye,dir.clone().normalize(),.02,dir.length()+.113)
 const hit=ray.intersectObjects(world.children,true)[0]
 assert.ok(hit.object.name.startsWith('Salt Bend / occupancy loop'),hit.object.name)
 assert.ok(Math.abs(hit.point.x-x)<.02&&Math.abs(hit.point.y-.026)<.01)
}
const tram=root.getObjectByName('Express / city loop'),skiff=root.getObjectByName('Service skiff')
const turbine=root.getObjectByName('Vane 1'),salt=root.getObjectByName('Evaporation beds')
const initial=[tram.position.z,skiff.position.y,turbine.rotation.x,salt.material.roughness]
update(2.55,{wind:{speed:5},rain:.912})
assert.notEqual(tram.position.z,initial[0])
assert.notEqual(skiff.position.y,initial[1])
assert.notEqual(turbine.rotation.x,initial[2])
assert.notEqual(salt.material.roughness,initial[3])
for(let k=0;k<24;k++){
 update(k*2.71,{wind:k*.231,rain:k/24})
 world.updateMatrixWorld(true)
 assert.ok(tram.position.y>11.13&&skiff.position.y> -9&&skiff.position.y< -8.25)
}
dispose();dispose();apr.dispose();rescue.dispose()
assert.equal(world.children.length,0)
assert.equal(material.size,released.size)
console.log('Station Six • '+elements+' elements / '+calls+' draws / '+faces+' triangles • door, boarding, wet flats, rescue clearance, socket camera and disposal verified')
