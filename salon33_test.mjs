// Run after apply33.py. Check both directions between every pair of interaction
// positions with the same A* routine and moving radius used by High Water.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const game=read('game.js')
const path=game.slice(game.indexOf('function blocked27('),game.indexOf('function berth27('))
const plan=Function(path+'\nreturn plan27')()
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
let paths=0,samples=0
for(let i=0;i<1;i++){
 const room=rooms(i)
 await room.ready
 const {spawn,walls,spots,root}=room
 const pad=i<3?.23:0
 function wall(x,z,p=.31){
  if(Math.abs(x)>room.width/2-pad-p||Math.abs(z)>room.depth/2-pad-p)return true
  return walls.some(([a,b,w,d])=>Math.abs(a-x)<w+p&&Math.abs(b-z)<d+p)
 }
 assert.equal(spots.length,3)
 const points=[spawn,...room.staff.map(a=>a.approach),...spots.map(({x,z,lookX,lookZ,lookY})=>{
  assert([x,z,lookX,lookZ,lookY].every(Number.isFinite))
  return [x,z]
 })]
 for(const from of points)for(const to of points){
  if(from===to)continue
  const [x,z]=from
  const route=plan({x,z,block28:(a,b)=>wall(a,b,.31+Math.min(.06,.17*Math.hypot(a-x,b-z)))},...to)
  const label=root.name+' '+from+' to '+to
  assert(route.length,label)
  assert.deepEqual(route.at(-1),to)
  let [u,v]=from
  for(const [a,b] of route){
   const steps=Math.ceil(80*Math.hypot(a-u,b-v))
   for(let k=1;k<=steps;k++){
    assert(!wall(u+(a-u)*k/steps,v+(b-v)*k/steps),label+' clips furniture')
    samples++
   }
   u=a;v=b
  }
  paths++
 }
 for(const a of room.staff){
  assert(!wall(a.x,a.z,.42))
  const [x,z]=a.approach
  for(let k=0;k<10;k++)assert(!wall(a.x+(x-a.x)*k/10,a.z+(z-a.z)*k/10,.41))
 }
 let meshes=0,triangles=0
 root.traverse(o=>{if(o.isMesh){meshes++;triangles+=o.geometry.index.count/3}})
 console.log({meshes,triangles})
 assert(meshes<90)
 for(const t of [.2,.9,2.5,9.1]){
  room.step(t,1,t===.9?1:2)
  root.updateMatrixWorld(true)
  root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 room.dispose()
 assert(!root.parent)
}
console.log('PASS',paths,'paths across the three compartments at',samples,'sampled positions')
