import assert from 'node:assert/strict'
import * as T from 'three'
import {makeProps48,propsShots48} from './props48.js'
import {makeApron48} from './apron48.js'
import {initialTrace48,actTrace48,validTrace48} from './trace48.mjs'
const sc=new T.Scene(),apron=makeApron48(T),marks=[]
const page=globalThis.document
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(t){marks.push(t)}})})}
const {root,update,dispose}=makeProps48(T)
if(!page)delete globalThis.document
else globalThis.document=page
sc.add(root,apron.root)
const own=new Set(),removed=new Set()
let calls=0
root.traverse(o=>{
 if(!o.geometry)return
 calls++;own.add(o.geometry);own.add(o.material)
 if(o.isInstancedMesh)own.add(o)
 if(o.material.map)own.add(o.material.map)
})
for(const a of own)a.addEventListener('dispose',()=>removed.add(a))
const get=name=>root.getObjectByName(name),b={done:true,at:'end',guide:'mika'}
const camera=new T.PerspectiveCamera(51,16/9,.023,1200)
function shot(id,obj){
 const [eye,at,fov]=propsShots48[id]
 camera.fov=fov;camera.position.fromArray(eye);camera.lookAt(...at)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 const pos=get(obj).getWorldPosition(new T.Vector3())
 const u=pos.clone().project(camera)
 assert.ok(Math.max(Math.abs(u.x),Math.abs(u.y),Math.abs(u.z))<1,id+' crops '+obj)
 const ray=new T.Raycaster(camera.position,pos.clone().sub(camera.position).normalize(),.01,pos.distanceTo(camera.position)-.02)
 const hits=ray.intersectObject(apron.root,true)
 assert.equal(hits.length,0,obj+' blocked by '+hits[0]?.object?.name)
}
let t=0
for(const signed of [true,false])for(const knock of [true,false]){
 const trace=initialTrace48()
 const tick=(dt=3)=>{t+=dt;update(t,trace);sc.updateMatrixWorld(true);assert.ok(validTrace48(trace))}
 function act(id,j=0){assert.ok(actTrace48(b,trace,id,j));tick(.016)}
 tick()
 assert.ok(!get('Spoon plug').visible)
 shot('hangar','Sliding tray')
 act('hangar');tick(1)
 assert.ok(get('Sliding tray').position.z>.95)
 shot('hangar','Bread basket')
 act('hangar',signed?0:1);tick(.76)
 assert.equal(get('Signature').visible,signed)
 tick(1.2)
 assert.ok(!get('Bread basket').visible)
 shot('lookout0','Salt rim')
 act('lookout');tick(1)
 assert.ok(!get('Salt rim').visible)
 shot('lookout1','Window reflection')
 act('lookout')
 assert.ok(get('Six helpings').visible)
 assert.ok(get('Seventh piece').visible)
 shot('lookout2','Woman at the sill')
 act('dispatch');tick(.98)
 assert.ok(get('Spoon plug').visible)
 shot('dispatch','Spoon plug')
 act('dispatch');tick(1.16)
 assert.ok(get('Carving').visible)
 assert.ok(get('Spoon plug').position.distanceTo(get('Under-desk jack').position)<.12)
 act('dispatch',knock?0:1);tick(1.96)
 assert.ok(get('Bread basket').visible&&!get('Seventh piece').visible)
 assert.equal(get('Salt lettering').visible,signed)
}
assert.ok(marks.includes('Eli')&&marks.includes('HANGAR WEST'))
dispose();dispose();apron.dispose()
assert.equal(own.size,removed.size)
assert.equal(sc.children.length,0)
console.log('North Apron • 4 delivery/reply paths, 5 viewpoints, '+calls+' prop draws, complete cleanup')
