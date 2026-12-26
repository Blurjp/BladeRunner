// Run after apply32.py. Check both directions between every pair of interaction
// positions with the same A* routine and moving radius used by High Water.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const game=read('game.js')
const path=game.slice(game.indexOf('function blocked27('),game.indexOf('function berth27('))
const plan=Function(path+'\nreturn plan27')()
const make=Function('T','document','count32',
 ['suites32.js','venue32.js','parlors32.js','quays32.js'].map(read).join('\n')+
 '\nreturn i=>i<3?suite32(i):venue32(i-3)')
// Skip rasterization here. The real canvases and GLB textures are checked
// separately in suites32_export.py and venue_export32.py using Chromium.
const canvas={
 fillRect(){},fillText(){},save(){},restore(){},translate(){},
 scale(){},rotate(){},beginPath(){},arc(){},stroke(){},strokeRect(){},lineTo(){},moveTo(){},fill(){},
 createLinearGradient(){return {addColorStop(){}}},
 createImageData(w,h){return {data:new Uint8Array(w*h*4)}},
 putImageData(){},createRadialGradient(){return {addColorStop(){}}}
}
const rooms=make(T,{createElement:()=>({getContext:()=>canvas})},JSON.parse(read('shortcount32.json')))
let paths=0,samples=0
for(let i=0;i<9;i++){
 const room=rooms(i)
 await room.ready
 const {spawn,walls,spots,root}=room
 const pad=i<3?.23:0
 function wall(x,z,p=.31){
  if(Math.abs(x)>room.width/2-pad-p||Math.abs(z)>room.depth/2-pad-p)return true
  return walls.some(([a,b,w,d])=>Math.abs(a-x)<w+p&&Math.abs(b-z)<d+p)
 }
 assert.equal(spots.length,3)
 const points=[spawn,...spots.map(({x,z,lookX,lookZ,lookY})=>{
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
 room.trigger?.(.2)
 for(const t of [.2,.9,2.5,9.1]){
  room.step(t,1,t===.9)
  root.updateMatrixWorld(true)
  root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 room.dispose()
 assert(!root.parent)
}
console.log('PASS',paths,'paths in 9 rooms at',samples,'sampled positions')
