import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const src=readFileSync(new URL('blocks42.js',import.meta.url),'utf8')
const load=Function('document',src+'\nreturn {blocks41,towers41}')
const names=new Set()
const page={createElement:()=>({getContext(){return {fillRect(){},fillText(name){names.add(name)}}}})}
const {blocks41,towers41}=load(page)
const sc=new T.Scene(),previous=new T.Group()
sc.add(previous)
sc.fog=new T.FogExp2(0x233e53,.017)
const district=blocks41(T,sc),root=district.root
const roofs=towers41()
assert.equal(roofs.length,123)
for(const tag of ['CROWN MARKET','NORTHLIGHT','NIGHT TRIAGE','THE LATE SET','SOUTH PORT','HIGHGARDEN','SALTWORKS','HEAVY LIFT','PALM HOUSE','FLOOD OFFICE','VALE MUSEUM','EDEN PHARMACY'])assert([...names].some(q=>q.includes(tag)),tag)
assert.deepEqual(roofs,towers41())
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const box=(x,y,z,X,Y,Z)=>new T.Box3(vec(x,y,z),vec(X,Y,Z))
const routes=[box(-4.54,.041,49,4.54,2.53,74),...[130,196,262].map(z=>box(-4.54,.041,z,4.54,2.53,z+10))]
for(const z of [74,140,206,272]){
 routes.push(box(-31.49,.041,z,31.49,2.53,z+56))
 for(const s of [-1,1]){
  const x=31.49*s,X=x+6*s
  routes.push(box(Math.min(X,x),.041,z+21,Math.max(x,X),3.6,z+33))
 }
}
const cuboid=new T.Box3(),mat=new T.Matrix4(),center=new T.Vector3()
const keep=new Set(),freed=new Set()
function watch(resource){
 if(!resource||keep.has(resource))return
 keep.add(resource)
 resource.addEventListener('dispose',()=>{assert(!freed.has(resource));freed.add(resource)})
}
const decks=[],towerCount=new Set(),mastCount=new Set()
let pieces=0,tris=0,draws=0
root.updateMatrixWorld(true)
root.traverse(o=>{
 if(!o.geometry)return
 draws++
 watch(o.geometry);watch(o.material);watch(o.material.uniforms?.atlas?.value)
 if(!o.isInstancedMesh)return
 watch(o)
 o.geometry.computeBoundingBox()
 for(let j=0;j<o.count;j++){
  o.getMatrixAt(j,mat);mat.premultiply(o.matrixWorld)
  assert(mat.elements.every(Number.isFinite)&&mat.determinant()>0)
  tris+=o.geometry.index.count/3;pieces++
  cuboid.copy(o.geometry.boundingBox).applyMatrix4(mat)
  cuboid.getCenter(center)
  if(o.name.endsWith('/ paving'))decks.push(cuboid.clone())
  if(o.name.includes('Perimeter /'))continue
  if(o.material.transparent)continue
  for(const route of routes)assert(!route.intersectsBox(cuboid),'walk blocked by '+o.name+JSON.stringify(cuboid))
  if(cuboid.max.y<=5.)continue
  const which=roofs.findIndex(([x,z,w,d,y])=>box(x-w*.5-.01,-4,z-d*.5-.01,x+w*.5+.01,y+.01,z+d*.5+.01).containsBox(cuboid))
  assert(which>=0,'Outside flight collider '+o.name+JSON.stringify(cuboid))
  if(o.name.endsWith('/ curtain wall'))towerCount.add(which)
  if(Math.abs(cuboid.max.y-roofs[which][4])<.002)mastCount.add(which)
 }
})
assert.equal(towerCount.size,roofs.length-4)
assert.equal(mastCount.size,roofs.length)
for(const [x,z,w,d] of roofs.slice(24,-4))assert(Math.abs(x)-.5*w>=53||z-d*.5>340)
for(let i=0;i<24;i++){
 const [x,z,w,d]=roofs[i]
 assert.equal(x,[-19.5,-7.5,7.5,19.5,-12,12][i%6])
 assert.equal(z,(i%6>=4?121:91)+Math.floor(i/6)*66)
 assert.equal(w,11);assert.equal(d,8)
}
assert.equal(decks.length,8)
for(let j=0;j<=2790;j++){
 const z=49+j*.1,span=z<74||[130,196,262].some(q=>z>q&&z<q+10)?4.5:31.5
 assert(decks.some(a=>a.min.x<=-span&&a.max.x>=span&&a.min.z<=z+.0001&&a.max.z>=z-.0001&&Math.abs(a.max.y)<.004))
}
assert(tris<202000&&draws<=70&&pieces>10000,JSON.stringify({tris,draws,pieces}))
const jets=root.getObjectByName('Perimeter / mail and passenger traffic')
const lanes=jets.geometry.getAttribute('lane')
assert.equal(lanes.count,jets.count)
for(let j=0;j<lanes.count;j++){
 assert(Math.abs(lanes.getX(j))>48)
 assert(lanes.getY(j)>6&&Math.abs(lanes.getW(j))>.04)
}
assert(root.getObjectByName('The Arcade / fronds'))
assert(root.getObjectByName('Highgarden / glass'))
const rain=root.getObjectByName('Market / late shower')
const street=root.getObjectByName('Crown Market / paving')
district.step(.04,12,{x:0,z:101})
assert(rain.visible)
assert.equal(jets.material.uniforms.clock.value,12)
assert.equal(street.material.uniforms.density.value,.017)
for(const z of [43,101,167,233,299]){
 const a={x:-41,y:1.29,z}
 district.step(.04,26,{x:-41,z},a)
 const c=rain.material.uniforms.craft.value
 assert.equal(c.x,-41)
 assert.equal(c.y,z)
 assert(c.z>3.21)
}
district.step(.04,27,{x:0,y:58,z:32})
assert(!rain.visible)
district.dispose();district.dispose()
assert.equal(freed.size,keep.size)
assert.deepEqual(sc.children,[previous])
const plain=load(undefined).blocks41(T,sc)
plain.step(.1,161);plain.dispose()
assert.deepEqual(sc.children,[previous])
console.log('River districts PASS',{draws,tris,pieces,towers:towerCount.size,disposed:freed.size})
