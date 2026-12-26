import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const make=Function('T','toWorld33',read('phone37.js')+'\nreturn phone37')(T,(r,x,y,z)=>r.room.root.localToWorld(new T.Vector3(x,y,z)))
const r={time:1,voice33:{open:0},c:new T.PerspectiveCamera(57,16/9,.083,2000),room:{root:new T.Group(),eye34:new T.PointLight()},eli:{o:{},shadow:{}}}
r.room.root.position.set(-385,42,125)
r.room.root.rotation.y=1.75
const a=make(r)
const project=name=>{
 const m=a.root.getObjectByName('Exchange / '+name)
 const A=m.geometry.attributes.position,xy=new T.Vector3()
 let l=1,u=0,v=0,b=1
 for(let i=0;i<A.count;i++){
  xy.fromBufferAttribute(A,i).applyMatrix4(m.matrixWorld).project(r.c)
  l=Math.min(l,xy.x*.5+.5);u=Math.max(u,xy.x*.5+.5)
  b=Math.min(b,.5-xy.y*.5);v=Math.max(v,.5-xy.y*.5)
 }
 return [l,u,b,v]
}
const vane=a.root.getObjectByName('Moving coil / speech level')
const card=a.root.getObjectByName('Exchange / Laundry copy')
let calls=0,tri=0,disposed=0
a.root.traverse(m=>{
 if(!m.isMesh)return
 calls++;tri+=m.geometry.index.count/3
 for(const att of Object.values(m.geometry.attributes))assert.ok(att.array.every(Number.isFinite))
 m.geometry.addEventListener('dispose',()=>disposed++)
})
assert.ok(calls<=10&&tri<=40000)
for(const aspect of [16/9,16/10,4/3,9/16]){
 r.c.aspect=aspect
 for(const t of [1,3,5,7,13]){
  r.time=t;a.step(.25)
  r.room.root.updateMatrixWorld(true)
  for(const name of ['Laundry copy','Printed dials','Claret vitreous enamel']){
   const [l,u,b,v]=project(name)
   assert.ok(l>=.37&&u<.99&&b>=.025&&v<=.69,[aspect,t,name,l,u,b,v].join(' '))
  }
 }
}
const angle=vane.rotation.z
r.voice33.open=.97
a.step(.15)
assert.ok(vane.rotation.z<angle-.8)
assert.ok(!r.eli.o.visible&&!r.eli.shadow.visible)
// The two through-punches must each let a ray pass through the paper.
for(const [u,v,through] of [[.042,.118,true],[.096,.109,true],[.066,.113,false]]){
 const center=a.root.localToWorld(new T.Vector3(u,v,0).applyEuler(new T.Euler(-.034,0,.074,'YXZ')).add(new T.Vector3(.218,-.149,.151)))
 const dir=new T.Vector3(0,0,1).transformDirection(a.root.matrixWorld)
 const ray=new T.Raycaster(center.addScaledVector(dir,.2),dir.negate())
 assert.equal(ray.intersectObject(card).length===0,through)
}
a.dispose();a.dispose()
assert.equal(disposed,calls)
assert.ok(!r.room.root.children.length)
console.log('Phone PASS',{calls,tri,disposed})
