import assert from 'node:assert/strict'
import * as T from 'three'
import {makeRelay54,relayRead54,relayView54} from './relay54.js'

const eq=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b].join(' ≠ '))
const rig=makeRelay54(),{root,step,view}=rig
const rail=root.getObjectByName('Brass carriage')
const slip=root.getObjectByName('Carbon slip')
const bottom=()=>slip.geometry.boundingBox.min.y
const lamps=root.getObjectByName('Compare lamps')
const lamp=i=>{const c=new T.Color();lamps.getColorAt(i,c);return c.getHex()}
const scene=new T.Scene()
scene.add(root)
assert.deepEqual(root.userData.references,['SOUTH PORT 23:52 THU','LOWMERE 00:52 FRI'])
assert.equal(view,relayView54)
assert.equal(relayRead54(-120),'THU 22:52')
assert.equal(relayRead54(-60),'THU 23:52')
assert.equal(relayRead54(-45),'FRI 00:07')
assert.equal(relayRead54(120),'FRI 02:52')
const retained=new Set()
let calls=0,triangles=0
root.traverse(o=>{
 if(!o.isMesh)return
 calls++
 const g=o.geometry
 triangles+=(g.index?.count||g.attributes.position.count)/3*(o.count||1)
 retained.add(g);retained.add(o.material)
 if(o.isInstancedMesh){
  retained.add(o)
  assert(o.instanceMatrix.array.every(Number.isFinite))
 }
})
assert(calls<=16)
assert(triangles<26000)
const released=new Set()
for(const o of retained)o.addEventListener('dispose',()=>{
 assert(!released.has(o));released.add(o)
})
const before={pool54:{offset:-120,errors:0,matched:false}}
step(2,before,{})
eq(rail.position.x,-.488)
const camera=new T.PerspectiveCamera(view[6],16/9,.02,100)
camera.position.fromArray(view);camera.lookAt(new T.Vector3().fromArray(view,3));camera.updateMatrixWorld()
// Reserve the bottom third of the picture for the field controls.
for(const x of [-.576,.576])for(const y of [-.249,.027]){
 const point=new T.Vector3(x,y,.12).project(camera)
 assert(Math.abs(point.x)<.86&&point.y>-.333&&point.y<.66)
}
const list=[]
for(let i=-8;i<=8;i++){
 const offset=i*15,t=12+i
 const w={pool54:{offset,matched:false,errors:1}}
 const copy=structuredClone(w)
 const start=rail.position.x
 step(t,w,{})
 eq(rail.position.x,start)
 step(t+.065,w,{})
 eq(rail.position.x,(start+i*.061)/2)
 step(t+.13,w,{})
 eq(rail.position.x,i*.061)
 assert.deepEqual(w,copy)
 const expected=new Date(Date.UTC(2024,0,5,0,52+offset))
 const label=['THU','FRI'][expected.getUTCDay()-4]+' '+expected.toISOString().slice(11,16)
 list.push(label)
 assert.equal(relayRead54(offset),label)
 assert(root.userData.carbon.endsWith(label))
 assert.equal(root.userData.matched,false)
 assert.equal(root.userData.stamp,'')
 assert.equal(lamp(0),0x173b30)
 assert.equal(lamp(2),0xfb532f)
 const bounds=new T.Box3().setFromObject(root,true)
 assert(bounds.min.x>=-.681&&bounds.max.x<=.681)
 assert(bounds.min.y>=-.576&&bounds.max.y<=.576)
 assert(bounds.min.z>=-.0001&&bounds.max.z<=.191)
}
assert.equal(new Set(list).size,17)
eq(bottom(),-.506)
for(const outcome of ['','file','quiet','relay']){
 step(25,{pool54:{offset:-60,matched:true,errors:3,outcome}},{})
 assert.equal(lamp(0),outcome==='quiet'?0x173b30:0x66f8c3)
 assert.equal(root.getObjectByName('Registration pin').visible,outcome!=='quiet')
 assert.equal(root.userData.stamp,outcome==='quiet'?'TICKETS SEPARATED':'ANSWER STATION')
 assert.equal(lamp(2),0x542a1b)
 assert.equal(root.userData.carbon,'−60 MIN   /   THU 23:52')
}
eq(bottom(),-.506)
step(25.27,{pool54:{offset:-60,matched:true,errors:3}},{})
assert(bottom()<-.506&&bottom()>-.552)
step(25.5,{pool54:{offset:-60,matched:true,errors:3}},{})
eq(bottom(),-.552)
step(26,{},{});step(27,{},{});eq(rail.position.x,0)
eq(bottom(),-.506)
assert.equal(lamp(0),0x173b30)
assert.equal(lamp(2),0x542a1b)
assert.equal(root.userData.carbon,'0 MIN   /   FRI 00:52')
rig.dispose();rig.dispose()
assert.equal(root.parent,null)
assert.equal(released.size,retained.size)
console.log('Lark carbon register passed',{notches:list.length,calls,triangles,released:released.size})
