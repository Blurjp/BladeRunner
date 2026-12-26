import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
const src=readFileSync(new URL('block40.js',import.meta.url),'utf8')
const make=Function('document',src+'\nreturn block40')
const page={createElement(){return {getContext:()=>({fillText(){},fillRect(){},strokeRect(){}})}}}
const sc=new T.Scene(),before=new T.Group()
sc.fog=new T.FogExp2(0x336878,.039)
sc.add(before)
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const box=(x,y,z,X,Y,Z)=>new T.Box3(vec(x,y,z),vec(X,Y,Z))
const lanes=[
 box(-.993,.036,15.91,.993,2.394,16.32),
 box(-31.82,.036,16.15,31.82,2.389,28.99),
 box(-5.46,.036,28.99,5.46,2.389,37.01),
 box(-31.82,.036,37.01,31.82,2.389,48.88),
 box(-31.82,.036,28.99,-27.57,2.389,37.01),
 box(27.57,.036,28.99,31.82,2.389,37.01),
 box(-43,3.74,37.12,43,6.34,41.71)
]
const block=make(page)(T,sc)
const root=block.root,owned=new Set(),released=new Set(),m=new T.Matrix4(),b=new T.Box3()
function track(o){
 if(!o||owned.has(o))return
 owned.add(o)
 o.addEventListener('dispose',()=>{assert(!released.has(o));released.add(o)})
}
const find=n=>root.getObjectByName(n)
for(const name of ['STATION SIX','LANTERN COURT','FERRY WALK','CLINIC','DINER','RADIO','FILM','TIDE','UNION'])assert(find('Night sign / '+name),name)
let calls=0,tris=0,instances=0,lights=0
root.updateMatrixWorld(true)
root.traverse(o=>{
 if(o.isLight){lights++;return}
 if(!o.geometry)return
 calls++
 if(o.isInstancedMesh)track(o)
 track(o.geometry);track(o.material);track(o.material.map)
 if(!o.isMesh)return
 const g=o.geometry
 g.computeBoundingBox()
 for(let j=0;j<(o.count||1);j++){
  if(o.isInstancedMesh)o.getMatrixAt(j,m)
  else m.identity()
  m.premultiply(o.matrixWorld)
  assert(m.elements.every(Number.isFinite)&&m.determinant()>0)
  b.copy(g.boundingBox).applyMatrix4(m)
  if(!o.material.transparent){
   for(const route of lanes)assert(!route.intersectsBox(b),'In the path '+o.name+JSON.stringify(b))
  }
  tris+=g.index.count/3
  instances++
 }
})
assert(calls<99&&lights<=2&&tris<120000&&instances>2400)
const uniforms=find('Street / rain glaze').material.uniforms
const courier=find('Parcel courier 1'),origin=courier.position.clone()
assert.equal(uniforms.bus.value,85)
block.step(.05,1.2,{x:6,z:35},1.5)
assert(courier.position.distanceTo(origin)>14)
assert.equal(uniforms.bus.value,1.5)
assert.equal(uniforms.clock.value,1.2)
block.step(.05,0)
assert(origin.equals(courier.position))
const rain=find('Lantern Court / rain').geometry.getAttribute('position')
for(let j=0;j<rain.count;j++){
 const x=Math.abs(rain.getX(j)),z=rain.getZ(j)
 assert(z>17.4&&z<49)
 assert(z<29||z>37||x<5.3||x>27.6)
}
block.dispose();block.dispose()
assert.equal(owned.size,released.size)
assert.deepEqual(sc.children,[before])
const plain=make(undefined)(T,sc)
plain.step(.02,25);plain.dispose()
assert.deepEqual(sc.children,[before])
console.log('Lantern Court PASS',{calls,instances,tris,lights,rain:rain.count/2,disposed:released.size})
const vehicle=Function('document',readFileSync(new URL('bus40.js',import.meta.url),'utf8')+'\nreturn bus40')
for(const choice of [-1,0,1,2]){
 const bus=vehicle(page)(T,sc)
 bus.root.traverse(o=>{
  if(o.isInstancedMesh)track(o)
  if(o.geometry){track(o.geometry);track(o.material);track(o.material.map)}
 })
 assert(bus.root.getObjectByName('LANTERN COURT'))
 assert(bus.root.getObjectByName('Driver / lookout'))
 let x
 for(let j=0;j<160;j++){
  x=bus.step(1/30,j/30,j>=15,-1)
  assert(Number.isFinite(x))
  assert.equal(x,bus.root.position.x)
  if(j%17===0){
   const bb=new T.Box3().setFromObject(bus.root)
   assert(bb.min.z>37.7&&bb.max.z<40.3&&bb.min.y>3.74&&bb.max.y<6.26)
  }
 }
 assert.equal(x,0)
 const stays=choice<0||choice===2
 for(let j=160;j<320;j++)x=bus.step(1/30,j/30,true,choice)
 assert.equal(bus.root.visible,stays)
 assert.equal(x,stays?0:85)
 bus.dispose();bus.dispose()
 assert.equal(owned.size,released.size)
 const reload=vehicle(undefined)(T,sc)
 assert.equal(reload.step(0,13,true,choice),x)
 assert.equal(reload.root.visible,stays)
 reload.dispose()
 assert.deepEqual(sc.children,[before])
}
console.log('Night bus PASS',{states:4,disposed:released.size})
