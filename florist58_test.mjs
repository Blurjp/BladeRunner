import assert from 'node:assert/strict'
import * as T from 'three'
import {floor57,links57,points57,makeCrown57} from './crown57.js'
import {floor58,links58,points58,makeFlorist58,floralViews58,sylvie58} from './florist58.js'

const y=12.27,shop=makeFlorist58(),crown=makeCrown57(true),scene=new T.Scene()
scene.add(shop.root,crown.root)
scene.updateMatrixWorld(true)
const walk=(x,z)=>floor57(x,z)??floor58(x,z)
const points=[...links57,...Object.values(points57), ...links58,...Object.values(points58)]
const seen=new Set([points57.boxoffice])
function path(a,b){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.025)
 for(let i=1;i<n;i++)if(walk(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)!==y)return false
 return true
}
for(const p of seen)for(const q of points)if(!seen.has(q)&&path(p,q))seen.add(q)
for(const p of [...links58,...Object.values(points58)]){
 assert.equal(floor58(p.x,p.z),y)
 assert.ok(seen.has(p),'No route from Crown box office to '+JSON.stringify(p))
}
assert.ok(Math.abs(points58.florist.z-sylvie58.z-1.90)<.001)
assert.equal(points58.florist.x,sylvie58.x)
for(const [x,z] of [[1538.94,-44.94],[1538.94,-44.1],[1539,-46.56],[1537.79,-49.52],
 [1567.65,-47.44],[1566.41,-41.6],[1568.50,-39.15],[1567.5,-51.8],
 [NaN,-43],[1539.46,NaN],[Infinity,-43]])assert.equal(floor58(x,z),null)

// Sweep both doorways, including the old shutter meshes and the joints
// between pavement and interior. A floor link alone cannot make a passage.
for(const x of [1539.51,1567.48]){
 for(let i=0;i<75;i++)assert.equal(walk(x,-37.64-i*.05),y)
 for(const side of [-.38,0,.38])for(const h of [.24,.91,1.72]){
  const ray=new T.Raycaster(new T.Vector3(x+side,y+h,-38.3),new T.Vector3(0,0,-1),0,2.64)
  assert.equal(ray.intersectObject(scene,true).length,0,'Entrance obstructed at '+x)
 }
}
let triangles=0,draws=0
const disposable=new Set()
shop.root.traverse(o=>{
 if(!o.isMesh)return
 disposable.add(o.material);disposable.add(o.geometry)
 if(o.isInstancedMesh)disposable.add(o)
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
 draws++
 if(!o.isInstancedMesh)return
 // Check actual furniture and coat bounds at shoulder and knee height.
 o.geometry.computeBoundingBox()
 for(let i=0;i<o.count;i++){
  const m=new T.Matrix4()
  o.getMatrixAt(i,m)
  assert.ok(m.elements.every(Number.isFinite))
  const {min:a,max:b}=o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld))
  if(a.y>y+1.85||b.y<y+.12)continue
  const pad=.23
  for(const x of [a.x-pad,(a.x+b.x)/2,b.x+pad])for(const z of [a.z-pad,(a.z+b.z)/2,b.z+pad]){
   assert.equal(floor58(x,z),null,'Walkable inside '+o.name+' at '+x+', '+z)
  }
 }
})
assert.ok(draws<=64&&triangles<170000)
for(const [name,view] of Object.entries(floralViews58)){
 const [x,v,z,u,w,t,fov]=view
 assert.equal(floor58(x,z),y,'Camera outside '+name)
 const camera=new T.PerspectiveCamera(fov,16/9,.03,80)
 camera.position.set(x,v,z);camera.lookAt(u,w,t);camera.updateMatrixWorld()
 const ray=new T.Raycaster()
 ray.setFromCamera({x:0,y:0},camera)
 const d=ray.intersectObject(scene,true)[0]?.distance
 assert.ok(d>camera.position.distanceTo(new T.Vector3(u,w,t))-.24,name+' camera blocked')
}
const obj=name=>shop.root.getObjectByName(name)
for(const name of ['NIGHT FLORIST','CLOAKROOM','CROWN','COAT CHECK','MORNING DELIVERY','14','RETURN TO'])assert.ok(shop.root.userData.labels.includes(name))
const fan=obj('Evaporator impeller')
for(let weather=0;weather<5;weather++)for(const bouquet of ['red','bare','sent','white']){
 shop.step(1+weather,{weather,bouquet,ticket:weather>0})
 assert.ok(fan.rotation.z>0)
 assert.equal(obj('Brass check 14').visible,!weather)
 assert.ok(obj('Bleached blue lace').visible)
 assert.equal(obj('Blue ink bleed').visible,weather<=1)
 assert.equal(obj('Split ice').visible,weather===3)
 assert.equal(obj('Open kraft wrapper').visible,bouquet!=='sent')
 assert.equal(obj('White narcissus').visible,bouquet==='white')
 assert.equal(obj('Red carnations').visible,bouquet==='red')
}
const disposed=[]
for(const item of disposable)item.addEventListener('dispose',()=>disposed.push(item))
shop.dispose();shop.dispose();crown.dispose()
assert.equal(shop.root.parent,null)
assert.equal(disposable.size,disposed.length)
console.log('Bridge Street shops passed',{triangles,draws,links:links58.length})
