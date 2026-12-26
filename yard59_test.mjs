import assert from 'node:assert/strict'
import * as T from 'three'
import {makeHotel56,floor56,points56,links56} from './hotel56.js'
import {makeBaths54} from './baths54.js'
import {makeYard59,worker59,floor59,roof59,points59,links59,yardViews59} from './yard59.js'
import {makeCradle59,floorCradle59,pointsCradle59,linksCradle59} from './cradle59.js'

const yard=makeYard59(),hotel=makeHotel56(true),bath=makeBaths54(),lift=makeCradle59()
const parts=[yard,hotel,bath,lift],scene=new T.Scene(),Y=12.27
for(const part of parts)scene.add(part.root)
scene.updateMatrixWorld(true)
const floor=(x,z)=>floor59(x,z)??floor56(x,z,0)??floorCradle59(x,z,0)
const points=[...links59,...Object.values(points59),...links56,...linksCradle59,pointsCradle59.cradle].filter(a=>!a.level)
const seen=new Set([points56.desk])
function path(a,b){
 const n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.024)
 for(let i=0;i<=n;i++)if(floor(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)!==Y)return false
 return true
}
for(const a of seen)for(const b of points)if(!seen.has(b)&&path(a,b))seen.add(b)
for(const p of [...links59,...Object.values(points59),pointsCradle59.cradle]){
 assert.ok(seen.has(p),'Disconnected '+JSON.stringify(p))
}
for(let j=0;j<41;j++){
 const z=-56-.1*j
 assert.equal(floor59(1526,z),Y);assert.equal(floorCradle59(1526,z),Y)
}
for(const [x,z] of [[1520,-64.53],[worker59.x,worker59.z],[1517.61,-45],[1523,-52],[1522,-67.21],
 [1525.96,-61.8],[1525.98,-55.48],[Infinity,-40],[1519,NaN]])assert.equal(floor59(x,z),null)
assert.equal(roof59(points59.alley.x,points59.alley.z),false)
assert.equal(roof59(points59.shed.x,points59.shed.z),true)
assert.equal(roof59(NaN,-40),false)
assert.ok(Math.abs(points59.shed.z-worker59.z-1.9)<.001)

// Observe real Bridge Street geometry and open hotel shutter. Check the
// old baths wall and both sides of the landing as well as the new props.
for(const h of [.3,.74,1.64])for(const x of [1518.8,1519.31,1519.87]){
 const ray=new T.Raycaster(new T.Vector3(x,Y+h,-37.3),new T.Vector3(0,0,-1),0,15.4)
 assert.equal(ray.intersectObject(scene,true).filter(h=>h.object.isMesh).length,0,'Blocked alley at '+x)
}
let fixtures=0
scene.traverse(o=>{
 if(!o.isInstancedMesh)return
 o.geometry.computeBoundingBox()
 for(let i=0;i<o.count;i++){
  const m=new T.Matrix4()
  o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
  assert.ok(m.elements.every(Number.isFinite),o.name)
  const {min:a,max:b}=o.geometry.boundingBox.clone().applyMatrix4(m)
  if(a.y>14.11||b.y<12.38||a.x>1526.25||a.z> -38.59||b.x<1517.55)continue
  fixtures++
  for(const x of [a.x-.23,(a.x+b.x)/2,b.x+.23])for(const z of [a.z-.23,(a.z+b.z)/2,b.z+.23])
   assert.equal(floor59(x,z),null,'Walkable inside '+o.name+' at '+[x,z])
 }
})
for(const [name,view] of Object.entries(yardViews59)){
 const [x,y,z,u,v,w,fov]=view
 const origin=new T.Vector3(x,y,z),aim=new T.Vector3(u,v,w)
 const ray=new T.Raycaster(origin,aim.clone().sub(origin).normalize(),.032,origin.distanceTo(aim)-.21)
 assert.ok(fov>22&&fov<74)
 assert.equal(ray.intersectObject(scene,true).filter(h=>h.object.isMesh).length,0,'Camera obstructed '+name)
}
const obj=n=>yard.root.getObjectByName(n)
const glass=obj('Red lens / filed notch'),plain=glass.material.emissiveIntensity
assert.ok(obj('Nash / delivery bicycle')&&obj('Old chalk wheels')&&obj('Old reflector'))
assert.ok(yard.root.userData.labels.includes('ASH LANE'))
for(let weather=0;weather<5;weather++){
 yard.step(2.3,{weather,lit:true,reflector:true})
 assert.ok(glass.material.emissiveIntensity>plain+1)
 assert.ok(obj('Wired companion').visible)
 assert.equal(obj('Rain in passage').visible,weather===0)
 assert.equal(obj('Snow in passage').visible,weather===3)
 yard.step(5,{weather,precipitation:false})
 for(const n of ['Rain in passage','Snow in passage','Wired companion'])assert.ok(!obj(n).visible)
 assert.equal(glass.material.emissiveIntensity,plain)
}
let draws=0,triangles=0
const owned=new Set(),freed=new Set()
yard.root.traverse(o=>{
 if(!o.material)return
 owned.add(o.geometry);owned.add(o.material)
 if(o.isInstancedMesh)owned.add(o)
 draws++
 if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
})
assert.ok(draws<=45&&triangles<85000)
for(const r of owned)r.addEventListener('dispose',()=>freed.add(r))
for(const part of parts)part.dispose()
yard.dispose()
assert.equal(owned.size,freed.size)
assert.equal(yard.root.parent,null)
console.log('Ash Lane tested',{draws,triangles,fixtures})
