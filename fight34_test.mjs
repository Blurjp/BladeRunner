import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const game=read('game.js')
const path=game.slice(game.indexOf('function blocked27('),game.indexOf('function berth27('))
const make=Function('T','document',read('salon33.js')+'\nreturn salon33')
// Skip rasterization here. The real canvases and GLB textures are checked
// separately in salon33_export.py using Chromium.
const canvas={
 fillRect(){},fillText(){},save(){},restore(){},translate(){},
 scale(){},rotate(){},beginPath(){},arc(){},stroke(){},strokeRect(){},lineTo(){},moveTo(){},fill(){},
 createLinearGradient(){return {addColorStop(){}}},
 createImageData(w,h){return {data:new Uint8Array(w*h*4)}},
 putImageData(){},createRadialGradient(){return {addColorStop(){}}}
}
const rooms=make(T,{createElement:()=>({getContext:()=>canvas})})
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1})
const data=readFileSync(new URL('Eli.glb',import.meta.url))
const base=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
const slice=(a,b)=>game.slice(game.indexOf(a),game.indexOf(b,game.indexOf(a)))
const source=[
 'const V=T.Vector3,clamp=T.MathUtils.clamp',
 slice("const vec12=","\n"),
 slice("const pose17=","function nearby17("),
 slice("function pose22(","function tickWalk22("),
 slice("function wall28("," if(r.room?.upper)"),
 '}',
 'const onboard33=()=>true',
 path,read('fight34.js'),'return {fight34,pose22}'
].join('\n')
const mode=(steps,combat,seed=0,hide=false)=>{
 const sim=Function('T','keys','fx34','outcomeFight34',source)
 let count=0,result=null
 const keys={' ':combat}
 const {pose22,fight34}=sim(T,keys,()=>{},(r,win)=>{assert.equal(result,null);result=win})
 const room=rooms()
 room.cast=[]
 const deck=room.root
 const rigFor=id=>{
  const o=clone(base.scene),bones={}
  o.traverse(m=>{if(m.isBone)bones[m.name]=m})
  const mix=new T.AnimationMixer(o)
  const clips=Object.fromEntries(base.animations.map(clip=>[clip.name,mix.clipAction(clip)]))
  clips.Idle.play()
  const actor={o,mix,name:'Idle',clips,shadow:new T.Group()}
  deck.add(o,actor.shadow)
  return {actor,bones}
 }
 const hero=rigFor(24).actor
 const people29={rigFor,release({actor}){count++;actor.o.removeFromParent();actor.shadow.removeFromParent()},move({actor},m,dt){
  actor.o.position.set(m.x,.023,m.z);actor.o.rotation.y=m.angle
  pose22(actor,m.walk?'Walk':'Idle',dt,{virtual:m})
 }}
 const origin={x:2.15,z:-9.2,yaw:1},q={...origin},before=deck.children.length,walls=room.walls.length
 const r={eli:hero,room,c:new T.PerspectiveCamera(60,1.777,.08,1000),d:{post33:{ride:q}},foot:q,people29,time:0}
 const a=fight34(r)
 if(hide)Object.assign(q,{x:3.55,z:-9.14})
 const dt=1/steps
 for(let j=0;j<steps*48&&result===null;j++){
  r.time+=dt
  deck.position.set(56*Math.cos(.45*r.time),120+8*Math.sin(.2*r.time),56*Math.sin(.45*r.time))
  deck.rotation.y=.45*r.time
  hero.o.position.set(q.x,.025,q.z)
  pose22(hero,'Idle',dt,{virtual:q})
  if(seed){
   if(j%steps===0)a.key('q')
   if(j===steps*3)a.key('e')
  }
  a.step(dt)
  if(j%(steps>>1)===0){
   deck.updateMatrixWorld(true)
   deck.traverse(e=>assert.ok(e.matrixWorld.elements.every(Number.isFinite)))
   assert(r.c.matrixWorld.elements.every(Number.isFinite))
   if(process.env.TRACE34)console.log(Math.floor(r.time*10)/10,a.stats.health,a.stats.lock,a.stats.hits,a.stats.remaining,q.yaw)
  }
 }
 console.log('flight',steps,combat,seed,result,a.stats)
 assert.equal(result,combat)
 if(hide)assert.equal(a.stats.lock,0)
 if(combat)assert.equal(a.stats.hits,19)
 if(!combat&&!hide)assert.equal(a.stats.health,0)
 a.dispose();a.dispose()
 assert.equal(count,5);assert.deepEqual(q,origin);assert.equal(deck.children.length,before);assert.equal(room.walls.length,walls)
 room.dispose()
}
mode(20,true,1)
mode(20,false)
mode(60,true)
mode(14,true)

mode(20,false,0,true)
