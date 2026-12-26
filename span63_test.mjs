import * as T from 'three'
import assert from 'node:assert/strict'
import {makeSpan63} from './span63.mjs'
import {pose63,carry63,schedule63} from './viaduct63.mjs'
const span=makeSpan63(),scene=new T.Scene(),r=span.root
scene.add(r)
const object=name=>r.getObjectByName(name),table=object('Four / rotating table')
const owned=new Set(),disposed=new Set()
let draws=0,triangles=0,sweeps=0,tires=0,rays=0
r.traverse(o=>{
 if(!o.isMesh)return
 draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
 owned.add(o.geometry);owned.add(o.material)
 if(o.isInstancedMesh)owned.add(o)
})
assert.ok(draws<=58&&triangles<90000)
for(const name of ['LAST LOCK','NORTHLIGHT','HATCH STEPS','BRIDGE STREET'])assert.ok(r.userData.labels.includes(name))
const ray=new T.Raycaster()
const v=p=>new T.Vector3(p.x,p.y,p.z)
function cast(a,b,list){
 rays++
 const dir=b.clone().sub(a)
 ray.near=.0002;ray.far=dir.length()-.01;ray.set(a,dir.normalize())
 return ray.intersectObjects(list,false)
}
function meshes(){
 const list=[]
 r.traverseVisible(o=>{if(o.isMesh)list.push(o)})
 return list
}
function clear(a,b){
 const hit=cast(a,b,meshes())
 assert.equal(hit.length,0,'Sight line to '+b.toArray()+' blocked by '+hit[0]?.object.name+' at '+hit[0]?.point.toArray())
}
function change(route,t){
 const p=pose63(route,t)
 span.update(p,{sky:t<20?1:t<40?2:0},t)
 scene.updateMatrixWorld(true)
 assert.ok(table.position.distanceTo(v(p.turntable))<1e-6&&table.rotation.y===p.turntable.yaw)
 return p
}
function bounds(){
 const out=[]
 for(const o of meshes()){
  if(!o.isInstancedMesh||o.parent===table||/sleeve|kingpost|local/.test(o.name))continue
  const m=new T.Matrix4()
  o.geometry.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);m.premultiply(o.matrixWorld)
   assert.ok(m.elements.every(Number.isFinite))
   const b=o.geometry.boundingBox.clone().applyMatrix4(m)
   const c=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3()).multiplyScalar(.5)
   out.push([c.x,c.z,d.x,d.z,b.min.y,b.max.y,o.name,m.elements.slice()])
  }
 }
 return out
}
// A conservative yawed cabin test against real instanced geometry.
// Keep the lights and sign gantries inside the check, even at full rise.
function clearCab(p,items){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw),a=Math.abs(c),b=Math.abs(s)
 const U=6.65,V=1.93
 for(const [x,z,X,Z,y,Y,name,m] of items){
  const dx=x-p.x,dz=z-p.z
  if(p.y+.08>Y||p.y+3.39<y||Math.abs(dx)>X+U*a+V*b||Math.abs(dz)>Z+U*b+V*a)continue
  if(Math.abs(dx*c-dz*s)>U+X*a+Z*b||Math.abs(dx*s+dz*c)>V+X*b+Z*a)continue
  // Refine the broad phase on diagonal rail beams using the local
  // half-axes of each oriented box (all source shapes fit a unit cube).
  const projects=(u,v)=>Math.abs(u*dx+v*dz)>
   U*Math.abs(c*u-s*v)+V*Math.abs(s*u+c*v)+.5*(
    Math.abs(m[0]*u+m[2]*v)+Math.abs(m[4]*u+m[6]*v)+Math.abs(m[8]*u+m[10]*v))
  if(projects(c,-s)||projects(s,c)||projects(-m[2],m[0])||projects(-m[6],m[4])||projects(-m[10],m[8]))continue
  assert.fail('Cabin intersects '+name+' at '+[x,y,z]+' '+p.route+' '+p.t)
 }
 sweeps++
}
for(const route of ['steps','train']){
 change(route,0)
 const items=bounds()
 const local=object('Northlight / first local')
 const stops=object('Northlight / rail interchange')
 const rails=[]
 for(const m of stops.children){
  if(m.geometry?.type!=='BoxGeometry'||!m.isInstancedMesh)continue
  const mat=new T.Matrix4()
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,mat)
   if(Math.abs(mat.elements[13]-21.632)<.001){
    m.geometry.computeBoundingBox()
    rails.push(m.geometry.boundingBox.clone().applyMatrix4(mat))
   }
  }
 }
 assert.equal(rails.length,2)
 const cars=new T.Box3().setFromObject(local,true)
 for(const rail of rails)assert.ok(rail.min.x<cars.min.x&&rail.max.x>cars.max.x)
 for(const x of [-16,-15.19,-14.38]){
  const a=new T.Vector3(x,2.22,12.028)
  assert.ok(cast(a,a.clone().add(new T.Vector3(0,-.23,0)),meshes()).length,'No street landing')
 }
 const surface=meshes().filter(o=>o.parent===table||o.name.startsWith('Coachway'))
 for(let i=0;i<=784;i++){
  const t=i/10,p=change(route,t)
  clearCab(p,items)
  if(i%4===0||i===784){
   for(const x of [-24.57,-17.71])for(const z of [7.52,10.48]){
    const a=v(carry63(p,x,2.39,z)),b=v(carry63(p,x,1.92,z))
    // The only gap is a 20 mm expansion joint. Sample the contact patch
    // on each side when the wheel centre happens to cross it.
    const hit=cast(a,b,surface)[0]||cast(a.addScalar(.03),b.addScalar(.03),surface)[0]
    assert.ok(hit&&Math.abs(hit.point.y-p.y)<.016,'Missing road '+[p.t,x,z])
    tires++
   }
  }
 }
 change(route,schedule63.drive)
 clear(new T.Vector3(-18.25,15.47,6),new T.Vector3(-28.85,15.50,-32))
 const signal=change(route,schedule63.signal)
 for(const x of [-24.79,-20,-15.25])for(const X of [-77,-73.75]){
  clear(v(carry63(signal,x,4.2,11.12)),new T.Vector3(X,3.32,-16))
 }
 for(const x of [-24.96,-22,-20,-18,-17,-16.74,-15.5,-14.84]){
  clear(v(carry63(signal,x,3.97,9)),new T.Vector3(-73.75,3.32,-16))
 }
 const end=change(route,schedule63.open)
 const endCars=new T.Box3().setFromObject(local,true)
 for(const rail of rails)assert.ok(rail.min.x<endCars.min.x&&rail.max.x>endCars.max.x)
 assert.equal(local.position.x>0,route==='steps')
 if(route==='train')for(const x of [-24.96,-22,-20,-18,-17,-16.74]){
  clear(v(carry63(end,x,3.97,9)),new T.Vector3(-206.75,3.32,-5))
 }
 if(route==='train')for(const x of [-24.79,-20,-17.91])for(const X of [-210,-206.75]){
  clear(v(carry63(end,x,4.2,11.12)),new T.Vector3(X,3.32,-5))
 }
 for(const x of [-16,-15.19,-14.38]){
  const a=v(carry63(end,x,2.22,12.028))
  assert.ok(cast(a,a.clone().add(new T.Vector3(0,-.23,0)),meshes()).length,'No arrival landing')
 }
}
const steps=object('Hatch Steps / thirty treads')
const boxes=steps.children.filter(o=>o.geometry?.isBoxGeometry||o.geometry?.type==='BoxGeometry')
for(let i=0;i<30;i++){
 const z=-20.808-(i+.5)*.331,y=13.6-(i+1)*.207
 const hit=cast(new T.Vector3(-214.81,y+.3,z),new T.Vector3(-214.81,y-.3,z),boxes)
 assert.ok(hit.length&&Math.abs(hit[0].point.y-y)<.003)
}
for(const a of owned)a.addEventListener('dispose',()=>disposed.add(a))
span.dispose();span.dispose()
assert.equal(owned.size,disposed.size);assert.equal(r.parent,null)
console.log('Four viaduct verified',{draws,triangles,sweeps,tires,rays})
