// Run beside the patched game.js. Check both directions between every pair of interaction
// positions with the same A* routine and moving radius used by High Water.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const game=read('game.js')
const path=game.slice(game.indexOf('function blocked27('),game.indexOf('function berth27('))
const plan=Function(path+'\nreturn plan27')()
const make=Function('T','document',read('pier33.js')+';return pier33')
// Skip rasterization here. The real canvases and GLB textures are checked
// separately in pier33_export.py using Chromium.
const canvas={
 fillRect(){},fillText(){},save(){},restore(){},translate(){},
 scale(){},rotate(){},beginPath(){},arc(){},stroke(){},strokeRect(){},lineTo(){},moveTo(){},fill(){},
 createLinearGradient(){return {addColorStop(){}}},
 createImageData(w,h){return {data:new Uint8Array(w*h*4)}},
 putImageData(){},createRadialGradient(){return {addColorStop(){}}}
}
const rooms=make(T,{createElement:()=>({getContext:()=>canvas})})
let paths=0,samples=0
for(let i=0;i<2;i++){
 const room=rooms();room.step(0,0,!!i)
 await room.ready
 const {spawn,walls,spots,root}=room
 const pad=.15
 function wall(x,z,p=.31){
  if(Math.abs(x)>room.width/2-pad-p||Math.abs(z)>room.depth/2-pad-p)return true
  return walls.some(([a,b,w,d])=>Math.abs(a-x)<w+p&&Math.abs(b-z)<d+p)
 }
 assert.equal(spots.length,3)
 const points=[spawn,...room.staff.slice(0,2+i).map(s=>s.approach),...spots.slice(0,2+i).map(({x,z,lookX,lookZ,lookY})=>{
  assert([x,z,lookX,lookZ,lookY].every(Number.isFinite))
  return [x,z]
 })]
 for(const p of room.staff)assert(!wall(p.x,p.z,.43),JSON.stringify([p,walls.filter(([a,b,w,d])=>Math.abs(a-p.x)<w+.43&&Math.abs(b-p.z)<d+.43)]))
 assert(wall(0,-.9)===!i)
 const gate=room.root.getObjectByName("Parcel case")
 assert.equal(gate.visible,!i)
 assert(room.staff.length===3)
 const reaches=plan({x:spawn[0],z:spawn[1],block28:(a,b)=>wall(a,b,.37)},spots[2].x,spots[2].z)
 assert(!!reaches.length===!!i,'Unexpected gate connection')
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
 if(!i){
   room.step(.1,1,true);room.step(.64,2,true)
   assert(gate.visible&&gate.position.x>1&&gate.position.x<2)
   room.step(1.21,2,true);assert(!gate.visible)
   assert(!wall(0,-.9))
 }
 for(const t of [.2,.9,2.5,9.1]){
  room.step(t,1,t===.9)
  root.updateMatrixWorld(true)
  root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 room.dispose()
 assert(!root.parent)
}
console.log('PASS',paths,'paths across the closed and open library door at',samples,'sampled positions')
