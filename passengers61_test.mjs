// Real aircraft geometry. Cameras and pose constraints are relative to the
// Nightjar's moving frame and must survive a transfer at either aspect.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makePassengers61} from './passengers61.js'
import {makeTender61} from './tender61.js'
import {firstTide53,rendezvous61} from './tide53.mjs'

const ship=makeTender61(),p=makePassengers61(),root=p.root
const b={...firstTide53(),...rendezvous61,dock:null,auto:'west',time:60}
ship.step(b,14.4,0)
ship.cabin.add(root)
const V=T.Vector3,cam=new T.PerspectiveCamera(40,1,.021,200)
const get=id=>{const o=root.getObjectByName(id);assert.ok(o,id);return o}
const pool=new Map()
function own(x){
 if(!x||pool.has(x))return
 pool.set(x,0)
 x.addEventListener('dispose',()=>pool.set(x,pool.get(x)+1))
}
let n=0,tris=0,shots=0
const eyes=[get('Graham Mercer / gaze'),get('Vivian Reed / gaze')]
const talk=eyes.map(o=>o.children.find(m=>m.name.endsWith('articulation')))
const still=talk.map(o=>o.geometry.attributes.position.array.slice())
root.traverse(m=>{
 if(!m.isMesh)return
 n++;tris+=m.geometry.index.count/3
 own(m.geometry);own(m.material);own(m.material.map)
 for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite),m.name)
})
assert.ok(n<105&&tris<185000)
for(let i=0;i<2;i++){
 const actor=i+94,other=i?'graham':'vivian'
 p.step(.5,{actor,gesture:'nod',emotion:'warm'},other,{open:.8,round:.5,wide:.12})
 assert.ok(root.children[i].visible&&!root.children[1-i].visible)
 assert.notDeepEqual(talk[i].geometry.attributes.position.array,still[i])
 assert.equal(p.view(other),null)
}
p.step(5)
assert.equal(p.view('unknown'),null)
const inverse=new T.Matrix4(),box=new T.Box3(),a=new V()
function clearance(){
 // Project the live vertices into aircraft coordinates. Keep the centre
 // seat and central aisle empty and all soles at the cabin floor.
 inverse.copy(ship.cabin.matrixWorld).invert()
 for(const o of root.children){
  box.makeEmpty()
  o.traverse(m=>{
   if(!m.isMesh)return
   const mat=inverse.clone().multiply(m.matrixWorld),pos=m.geometry.attributes.position
   for(let i=0;i<pos.count;i++)box.expandByPoint(a.fromBufferAttribute(pos,i).applyMatrix4(mat))
  })
  assert.ok(Math.abs(box.min.y-.62)<.008)
  assert.ok(box.min.z>2&&box.max.z<2.867)
  assert.ok(box.min.x>.515||box.max.x<-.515)
  assert.ok(box.max.y>2.03&&box.max.y<2.18)
 }
}
const rays=new T.Raycaster(),v=new V(),w=new V()
function frame(id,aspect,gesture,point){
 const actor=['vivian','stew'].includes(id)?95:94
 p.step(3.21,{actor,gesture,emotion:'guarded',shot:id},null,{open:.23,round:.27},0)
 ship.root.updateMatrixWorld(true)
 const shot=p.view(id,aspect)
 assert.ok(shot.length===7&&shot.every(Number.isFinite))
 cam.position.copy(ship.cabin.localToWorld(v.fromArray(shot)))
 cam.lookAt(ship.cabin.localToWorld(v.fromArray(shot,3)))
 cam.fov=shot[6];cam.aspect=aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 point.getWorldPosition(w)
 const mark=w.clone().project(cam)
 assert.ok(Math.abs(mark.x)<.65&&mark.y>-.24&&mark.y<.94,id+' '+mark.toArray())
 rays.setFromCamera(mark,cam)
 const fixed=ship.cabin.getObjectByName('NJ07 / airframe')
 assert.ok(fixed)
 const wall=rays.intersectObject(fixed,true).find(hit=>!hit.object.material.transparent)
 assert.ok(!wall||wall.distance>cam.position.distanceTo(w),id+' sightline obstructed')
 if(id==='slip'){
  const hit=rays.intersectObjects([get('Prompt side'),get('Blank reverse')])[0]
  assert.equal(hit.object.name,gesture==='turn'?'Blank reverse':'Prompt side')
  const pos=point.geometry.attributes.position
  for(let j=0;j<pos.count;j++){
   const u=a.fromBufferAttribute(pos,j).applyMatrix4(point.matrixWorld).project(cam)
   assert.ok(Math.abs(u.x)<1&&u.y>-.39&&u.y<1,u.toArray())
  }
 }
 shots++
}
for(const aspect of [390/844,1,16/9]){
 frame('slip',aspect,'read',get('Prompt side'))
 frame('slip',aspect,'turn',get('Blank reverse'))
 frame('graham',aspect,'nod',eyes[0])
 frame('vivian',aspect,'hold',eyes[1])
 frame('stew',aspect,'offer',get('Vivian / supper'))
 frame('pendant',aspect,'cover',get('Amber release'))
 const cover=get('Right grasp').getObjectByName('Thumb').rotation.z
 frame('pendant',aspect,'release',get('Amber release'))
 assert.ok(Math.abs(cover-get('Right grasp').getObjectByName('Thumb').rotation.z)>.53)
 clearance()
}
for(const [i,gesture] of ['cover','release','fold','turn','offer','read','withdraw','hold'].entries()){
 for(let k=0;k<5;k++)p.step(i+k/5,{actor:94,gesture,emotion:'hurt',shot:'slip'},null,{open:k/5},.05)
 ship.root.updateMatrixWorld(true)
 clearance()
}
p.dispose();p.dispose();p.step(1)
assert.equal(root.parent,null)
assert.ok([...pool.values()].every(v=>v===1))
ship.dispose()
console.log('Nightjar / passengers tested',{shots,meshes:n,triangles:tris})

const {makeWalker61}=await import('./walker61.js')
const walker=makeWalker61()
const footBox=new T.Box3()
for(const who of ['graham','vivian']){
 let boots,frames=0
 for(let i=0;i<57;i++){
  const pace=i<51?1.16:0,t=i/30,carry=i<23?'stew':'bag'
  walker.step(who,pace,t,carry)
  const mesh=walker.root
  assert.ok(mesh.visible)
  if(!boots){
   boots=[]
   mesh.traverse(o=>{if(o.name==='Boot')boots.push(o)})
   assert.equal(boots.length,2)
  }
  if(who==='vivian'){
   assert.equal(mesh.getObjectByName('Jo / work shoes').visible,carry==='stew')
   assert.equal(mesh.getObjectByName('Vivian / supper').visible,carry!=='stew')
  }else{
   assert.equal(mesh.getObjectByName('Left grasp').visible,false)
   assert.equal(mesh.getObjectByName('Right grasp').visible,false)
  }
  mesh.updateMatrixWorld(true)
  const sole=boots.map(o=>footBox.setFromObject(o,true).min.y)
  assert.ok(Math.abs(Math.min(...sole))<.0005,'Foot contact lost: '+sole.join('/'))
  if(sole.some(y=>y>.05))frames++
  if(!pace)assert.ok(Math.max(...sole)<.0005)
 }
 assert.ok(frames>16)
 walker.step(null,0,3)
 assert.ok(!walker.root.visible)
}
walker.dispose();walker.dispose()
assert.equal(walker.root.children.length,0)
console.log('Both passenger transfers passed, including the handoff')
