import * as T from 'three'
import {makeJune53,juneViews53} from './june53.js'
import {orchardProps53,makeOrchard53} from './orchard53.js'
import assert from 'node:assert/strict'

const j=makeJune53(T),{root}=j,rig=root.getObjectByName('Standing rig'),point=new T.Vector3(),inv=new T.Matrix4()
const update=(t,opt={})=>{j.update(t,opt);root.updateMatrixWorld(true);inv.copy(rig.matrixWorld).invert()}
const gestures=['rest','talk','listen','heart','work','point','cup','offer']
const localContact=name=>j.contact(name).applyMatrix4(inv)
const arm=/Hand |Tip |Thumb |Knuckle |Forearm |Sleeve /

const {operator}=orchardProps53,o=root.getObjectByName.bind(root)
assert.equal(root.name,'June Price')
assert.deepEqual(root.position.toArray(),[operator.x,operator.y,operator.z])
assert.equal(root.rotation.y,operator.yaw)
assert.equal(j.views,juneViews53)
assert.ok(o('June / pinned curls')&&o('Repaired saucer'))
const assets=new Set(),released=new Set()
let draws=0,triangles=0
update(1)
root.traverse(m=>{
 if(!m.isMesh)return
 draws++;triangles+=m.geometry.index.count/3
 assets.add(m.geometry);assets.add(m.material)
 if(m.material.map)assets.add(m.material.map)
 for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite),m.name)
 assert(m.geometry.index.array.every(i=>i<m.geometry.attributes.position.count))
})
assert.ok(draws<=70&&triangles<150000)
for(const a of assets)a.addEventListener('dispose',()=>released.add(a))
assert(Math.abs(j.eyes().y-operator.y-1.568)<.01)
assert(j.eyes().distanceTo(j.contact('eyes'))<1e-5)
assert(j.eyes().x<operator.x)
const gap=(attr,i,k)=>attr.getY(i)-attr.getY(k)
const lips=o('June / articulation').geometry.attributes.position,eye=o('June / eye 1').geometry.attributes.position
const mouth=()=>gap(lips,13*49+24,8*49+24)
const aperture=()=>gap(eye,10*35+17,17)
update(2.41);assert(aperture()<.1)
update(3.41,{speaking:true,mouth:{open:1,wide:.82},emotion:'warm'})
assert(mouth()>11&&aperture()>6)
const smile=lips.getY(13*49+48)
update(4.41,{speaking:true,mouth:{open:1,close:1},emotion:'hurt'})
assert(mouth()<.01&&lips.getY(13*49+48)<smile-4)
update(5.41,{speaking:false,mouth:1,gaze:new T.Vector3(1482,24,-46)})
assert(mouth()<.01&&o('June / head').rotation.y>.2)
update(6.41,{gaze:'left'});assert(o('June / head').rotation.y<-.2)
update(7.41,{gaze:'down'});assert(o('June / head').rotation.x>.2)
const resting=localContact('cup')
assert(resting.distanceTo(new T.Vector3(0,911,343))<1e-5)
assert(Math.abs(j.contact('spare').z-j.contact('cup').z-.339)<1e-5)
for(const gesture of ['cup','offer']){
 update(8.41,{dt:1,gesture})
 const b=localContact('cup')
 assert(b.y>(gesture==='cup'?1198:1075))
 assert(gesture==='cup'?b.z<335:b.z>491)
 for(const name of ['left','right']){
  const p=localContact(name).sub(b)
  assert(Math.abs(p.x)*(name==='left'?1:-1)*p.x>1500)
  assert(Math.abs(p.y-47)<.01&&Math.abs(p.z+27.86)<.01)
 }
}
update(9.41)
assert(localContact('cup').distanceTo(resting)<1e-5)
// Check hand and sleeve vertices against the bench, tools and cup
// profile, including the moment the thumbs close on the rim.
let count=0,t=0
const q=new T.Matrix4(),hits=new Set(),findings=[]
function collision(tag){
 const cup=localContact('cup')
 root.traverse(m=>{
  if(!m.isMesh||!arm.test(m.name))return
  q.multiplyMatrices(inv,m.matrixWorld)
  const a=m.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   const p=point.fromBufferAttribute(a,j).applyMatrix4(q)
   if(p.z<247)continue
   let issue
   const h=p.y-cup.y,r=Math.hypot(p.x-cup.x,p.z-cup.z)
   const wall=h<11?27+.5*h:h<23?32+(h-11)*.59:h<42?39+(h-23)*.26:45.7
   if(h>=0&&h<87&&r<wall)issue='cup'
   if(p.y>=911&&p.y<998&&Math.hypot(p.x-339,p.z-343)<45.7)issue='spare'
   if(p.z>274&&p.y<902)issue='slab'
   if(p.z>460&&p.z<605&&p.x> -120&&p.x<133&&p.y<948)issue='twine'
   if(p.z>708&&p.z<828&&p.x>-378&&p.x< -111&&p.y<947)issue='knife'
   if(p.z>700&&p.z<878&&p.x>162&&p.x<380&&p.y<948)issue='shears'
   if(issue){
    const key=tag+issue+m.name
    if(hits.has(key))break
    hits.add(key)
    findings.push([key,p.x|0,p.y|0,p.z|0,h|0,r|0]);break
   }
  }
 })
 count++
}
for (const a of gestures)for(const b of gestures){
 if(a===b)continue
 update(++t,{gesture:a});collision(a)
 for(const x of Array(18).fill(1/30)){
  update(t+=x,{gesture:b});collision(a+' → '+b+' / ')
 }
}
assert.equal(hits.size,0,JSON.stringify(findings.slice(0,6)))

// Check the actual world-space shot targets against the grafting bench.
const orchard=makeOrchard53()
orchard.root.updateMatrixWorld(true)
const ray=new T.Raycaster()
for(const [key,markers] of Object.entries({
 portrait:['eyes'],listen:['eyes'],wide:['eyes','cup','spare','left','right'],
 cup:['eyes','cup','left','right'],offer:['eyes','cup','left','right'],
 cups:['cup','spare'],work:['rightIndex','left']
})){
 const v=j.views[key]
 update(++t,{gesture:key})
 const camera=new T.PerspectiveCamera(v[6],16/9,.01,5)
 camera.position.fromArray(v);camera.lookAt(...v.slice(3,6));camera.updateMatrixWorld(true)
 for(const name of markers){
  const target=j.contact(name)
  if(name==='cup'||name==='spare')target.y+=.045
  const d=target.clone().sub(camera.position)
  ray.far=d.length();ray.set(camera.position,d.normalize())
  assert.equal(ray.intersectObject(orchard.root.getObjectByName('Orchard / grafting bench')).length,0,key+' blocked '+name)
  const p=target.project(camera)
  assert(Math.abs(p.x)<.86&&Math.abs(p.y)<.87&&p.z>0&&p.z<1,key+' '+name)
 }
}
orchard.dispose()
new T.Scene().add(root)
j.dispose();j.dispose();j.update(0)
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(released.size,assets.size)
console.log('June Price passed',{draws,triangles,frames:count,shots:Object.keys(j.views).length,released:released.size})
