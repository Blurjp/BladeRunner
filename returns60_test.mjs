import assert from 'node:assert/strict'
import * as T from 'three'
import {firstTide51} from './tide51.mjs'
import {walkPier51,makePier51} from './pier51.js'
import {makeCanal51} from './canal51.js'
import {extendPier51,path51,validWalk51,follow51} from './walk51.mjs'
import {makeReturns60,floorReturns60 as floor,links60,stops60,returnViews60,clerk60} from './returns60.js'
extendPier51(floor,stops60)
for(const n of [null,NaN,'1451',false,Infinity]){
 assert.equal(floor(n,21),false);assert.equal(floor(1446,n),false)
}
assert.ok(!floor(clerk60.x,clerk60.z))
for(const p of [...links60,...Object.values(stops60)])assert.ok(floor(p.x,p.z),JSON.stringify(p))
for(const z of [12.421,12.95,13.471])assert.ok(walkPier51('west',1453.42,z)&&floor(1453.42,z))
for(const [x,z] of [[1453.2,14.4],[1449,28],[1452.85,18],[1450,24],[1449,16],[1447.23,28.4]])assert.ok(!floor(x,z))
let trips=0,frames=0
const b={...firstTide51(),x:1464.3,dock:'west'}
for(const p of [{x:1461.5,z:6},...Object.values(stops60),...Array.from({length:7},(_,i)=>({x:1451.76,z:30.096+i*.031}))]){
 for(const id of ['helm','ward',...Object.keys(stops60)]){
  const w={b,seated:false,p:{area:'west',yaw:0,...p}}
  const q=path51(w,id)
  assert.ok(q?.length,'Unreachable '+id+' from '+JSON.stringify(p))
  const end=q.at(-1)
  for(let j=0;j<900&&q.length;j++){
   follow51(w,q,.17);frames++
   assert.ok(validWalk51(w))
  }
  assert.ok(!q.length&&w.p.x===end.x&&w.p.z===end.z)
  trips++
 }
}
const place=makeReturns60(),old=makePier51(true),sea=makeCanal51(),scene=new T.Scene()
const parts=[place,old,sea],{root,step}=place
for(const a of parts)scene.add(a.root)
const get=name=>root.getObjectByName(name)
const pieces=new Set(),released=new Set()
let draws=0,count=0,probes=0
root.traverse(o=>{
 if(!o.isMesh)return
 draws++;count+=o.count||1
 for(const item of [o.material,o.geometry,o.material.map])if(item)pieces.add(item)
 assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
 if(o.isInstancedMesh){
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  assert.ok(o.instanceColor.array.every(Number.isFinite))
  pieces.add(o)
 }
})
assert.ok(count>960&&draws<100)
const float=get('Mail skiff').position.y
for(const weather of [0,1,2,3,4]){
 const conditions={ink:'wind',call:'horn',weather,skip:true,open:true}
 step(2,conditions);step(2.39,conditions)
 assert.ok(get('First request').visible&&get('Fifth call').visible&&get('Delayed').visible)
 assert.ok(get('Moving die').position.y<-.042)
 assert.notEqual(get('Mail skiff').position.y,float)
 step(4,{weather,call:'loop'})
 assert.ok(!get('Delayed').visible&&!get('Fifth call').visible)
 step(4.1,{weather,ink:'blue',paid:true})
 assert.ok(get('Paid stamp').visible&&!get('Voice trace').visible)
 step(5,{weather,ink:'white'})
 assert.ok(!get('Paid stamp').visible&&get('Voice trace').visible)
 step(6)
}
old.update(b);sea.update(b,null,0)
step(7,{weather:0,open:true,paid:true})
scene.updateMatrixWorld(true)
const target=new T.Box3(new T.Vector3(1444.48,2.168,12.105),new T.Vector3(1453.66,3.912,32.63))
const objects=[]
scene.traverseVisible(o=>{
 if(!o.isMesh||o.material.transparent)return
 o.geometry.computeBoundingBox()
 if(o.geometry.attributes.position.count===0)return
 for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
  const m=new T.Matrix4()
  if(o.isInstancedMesh)o.getMatrixAt(i,m)
  const bounds=o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld))
  if(!bounds.intersectsBox(target))continue
  bounds.expandByVector(new T.Vector3(.202,0,.202))
  for(let x=bounds.min.x;x<bounds.max.x;x+=.054)for(let z=bounds.min.z;z<bounds.max.z;z+=.054){
   probes++
   assert.equal(floor(x,z),false,JSON.stringify([o.name,i,x,z,bounds]))
  }
 }
})
root.traverseVisible(o=>{if(o.isMesh)objects.push(o)})
for(const [id,view] of Object.entries(returnViews60)){
 assert.ok(view.length===7&&view.every(Number.isFinite))
 const eye=new T.Vector3().fromArray(view),aim=new T.Vector3().fromArray(view,3)
 const ray=new T.Raycaster(eye,aim.clone().sub(eye).normalize(),.032,eye.distanceTo(aim)-.27)
 assert.ok(!ray.intersectObjects(objects,false).length,'Blocked shot '+id)
}
for(const o of pieces)o.addEventListener('dispose',()=>{assert.ok(!released.has(o));released.add(o)})
for(const o of parts)o.dispose()
place.dispose();place.step(5)
assert.ok(!root.parent&&!root.children.length)
assert.equal(pieces.size,released.size)
console.log('West Pier returns, passage and stage verified',{trips,frames,count,draws,probes})
