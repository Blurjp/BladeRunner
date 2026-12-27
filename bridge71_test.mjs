import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {makeBridge71} from './bridge71.mjs'
import {takes71} from "./takes71.mjs"
import {makeTowers65} from './towers65.mjs'
import {floors65} from './lifts65.mjs'

const y=floors65[2],v=(...a)=>new T.Vector3(...a)
function rays(meshes,from,to){
 const d=v(...to).sub(v(...from))
 const ray=new T.Raycaster(v(...from),d.clone().normalize(),0,d.length())
 return ray.intersectObjects(meshes,false)
}

test('East Span hardware clears the bridge and is visible from both landings',()=>{
 const {root,focus,dispose}=makeBridge71(),tower=makeTowers65()
 assert.deepEqual(focus,[18.19,y+1.36,1.45])
 let draws=0,tris=0
 const objects=[]
 for(const group of [root,tower.root]){
  group.updateMatrixWorld(true)
  group.traverse(o=>{
   if(!o.isMesh)return
   if(!o.material.transparent)objects.push(o)
   if(group!==root)return
   draws++;tris+=o.geometry.index.count*(o.count||1)/3
   for(const a of Object.values(o.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
   const box=new T.Box3().setFromObject(o,true)
   if(box.max.x>=15.97&&box.min.x<=18.04){
    // One batch contains mirror-image strips on both sides of the deck.
    const position=o.geometry.attributes.position,idx=o.geometry.index.array,pt=v()
    for(let j=0;j<idx.length;j+=3){
     const tri=[0,1,2].map(k=>pt.fromBufferAttribute(position,idx[j+k]).applyMatrix4(o.matrixWorld).x)
     assert.ok(Math.max(...tri)<15.97||Math.min(...tri)>18.04,o.name)
    }
   }
  })
 }
 assert.ok(draws<=25&&tris<45000)
 const [deck]=root.children,front=new T.Box3().setFromObject(deck,true)
 assert.ok(front.min.x>=18.13&&front.max.x<=18.375)
 // Every knob and bracket which projects past the handrail sits in the
 // narrow recorder reservation. Check the transformed geometry itself.
 deck.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return
  const p=o.geometry.attributes.position,X=v()
  for(let i=0;i<p.count;i++){
   X.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
   if(X.x<18.30)assert.ok(X.z>.95&&X.z<1.95,o.name)
  }
 })
 for(const x of [16.04,16.48,17,17.65,18])for(const h of [.065,1.01,1.42,1.68,2.02]){
  assert.equal(rays(objects,[x,y+h,-12.37],[x,y+h,12.37]).length,0)
 }
 for(const z of [-11,-4.2,1.45,7.2,11]){
  const hit=rays(objects,[17,y+1.62,z],focus)[0]
  assert.ok(hit&&hit.point.x>18.13&&hit.point.x<18.191,'recorder occluded at '+z)
 }
 console.log(draws+' batches / '+tris+' triangles / clear passage')
 dispose();tower.dispose()
})

test('Channel motion, capstan phase, playback head and meter LEDs survive seeking',()=>{
 const {root,update,dispose}=makeBridge71()
 const fader=['hall','launch'].map(c=>root.getObjectByName(c+' / fader'))
 const reels=['hall','launch'].map(c=>root.getObjectByName(c+' / transport'))
 const leds=root.getObjectByName('Channel levels and read head')
 const led=i=>leds.instanceMatrix.array[i*16+14]>0
 const count=base=>Array.from({length:22},(_,i)=>led(i+base)).filter(Boolean).length
 const offset=()=>leds.instanceMatrix.array[46*16+12]
 const snapshot=()=>[...fader.map(a=>a.position.y),...reels.map(a=>a.rotation.z),...leds.instanceMatrix.array]
 const both={channel:'both',progress:.3,playing:true,levels:[.5,1],weather:2}
 update(0,both)
 assert.equal(fader[0].position.y,fader[1].position.y)
 assert.ok(reels[0].rotation.z!==reels[1].rotation.z)
 assert.deepEqual([count(0),count(23),led(48),led(49)],[11,22,false,true])
 const state=snapshot(),stamp=leds.instanceMatrix.version,x=offset()
 update(26,both)
 assert.equal(leds.instanceMatrix.version,stamp,'static graphics should not be uploaded every frame')
 update(32,{channel:'launch',playing:true,progress:.9,levels:[1,1],file:'logged'})
 assert.ok(offset()>x&&fader[1].position.y>fader[0].position.y)
 assert.deepEqual([count(0),count(23),led(48),led(49)],[0,22,true,true])
 update(42,{channel:'hall',playing:true,levels:[1,1]})
 assert.ok(fader[0].position.y>fader[1].position.y)
 assert.deepEqual([count(0),count(23)],[22,0])
 update(1,{channel:'hall',progress:6})
 assert.equal(offset(),78)
 assert.deepEqual([count(0),count(23),led(48),led(49)],[0,0,false,false])
 update(24,{progress:NaN})
 assert.ok(snapshot().every(Number.isFinite))
 update(63,both)
 assert.deepEqual(snapshot(),state)
 dispose()
})

test('Service graphics, weather and owned resources release without repetition',()=>{
 const labels=[],old=globalThis.document
 const ctx=new Proxy({fillText:s=>labels.push(s)},{get:(obj,key)=>obj[key]||(()=>ctx)})
 let a
 try{
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  a=makeBridge71()
 }finally{
  if(old===undefined)delete globalThis.document
  else globalThis.document=old
 }
 for(const s of ['HALL','LAUNCH','NORTH POST','SALT MARKET','TIDE   /   02'])assert.ok(labels.includes(s))
 const scene=new T.Scene(),assets=new Set()
 scene.add(a.root)
 a.root.traverse(o=>{
  if(!o.isMesh)return
  if(o.isInstancedMesh)assets.add(o)
  assets.add(o.geometry);assets.add(o.material)
  if(o.material.map)assets.add(o.material.map)
 })
 const film=a.root.getObjectByName('Condensation / east').material
 const wet=film.opacity
 a.update(1,{weather:1});assert.ok(film.opacity>wet)
 a.update(2,{weather:2});assert.ok(film.opacity<wet)
 const released=[]
 for(const o of assets)o.addEventListener('dispose',()=>released.push(o))
 a.dispose();a.dispose()
 assert.equal(scene.children.length,0)
 assert.equal(released.length,assets.size);assert.equal(new Set(released).size,assets.size)
})

test('Both reels follow the recorded 40 Hz stems for the full 10.6 seconds and scrub back',()=>{
 const {root,update,dispose}=makeBridge71()
 const leds=root.getObjectByName('Channel levels and read head')
 const heard=new Set()
 for(let tick=424;tick>=0;tick--){
  const play={channel:'both',progress:tick/424,playing:true}
  update(0,play)
  for(let i=0;i<2;i++){
   const take=(i===0?'Daniel':'Marnie')+(tick<224?1:2)
   const sample=takes71[take].env[tick<224?tick:tick-224]||0
   const expected=Math.round(22*sample/100)
   let count=0
   for(let k=0;k<22;k++)if(leds.instanceMatrix.array[16*(23*i+k)+14]>0)count++
   assert.equal(count,expected,take+' at frame '+tick)
   if(count>0)heard.add(take)
  }
  assert.ok(Math.abs(leds.instanceMatrix.array[46*16+12]-(-372+450*tick/424))<.001)
 }
 assert.equal(heard.size,4)
 dispose()
})
