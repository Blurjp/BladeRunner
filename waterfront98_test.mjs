// Run with node waterfront98_test.mjs. No renderer required.
import {route98} from './route98.mjs'
let seed=493,completed=0
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const counts=new Set()
for(let i=0;i<2500;i++){
 let b=route98()
 const lane=random()<.35
 b.x=lane?796+random()*84:888+random()*63
 b.z=lane?-16*random():-14*random()
 b.towerLevel=lane?0:Math.floor(3*random())
 b.towerFrom=b.towerTo=Math.floor(random()*3)
 b.towerPose()
 b.setWestShut(random()>.5)
 if(!b.valid())continue
 const goal=60+Math.floor(random()*16)
 const start=[b.x,b.z,b.towerLevel,b.towerFrom,b.westShut,goal]
 b.guide(goal)
 for(let j=0;j<1200&&b.target>=0;j++){
  b.tick(.125)
  if(j===18&&b.target>=0){
   const copy=route98()
   copy.setWestShut(b.westShut)
   if(!copy.load(b.save())||!copy.guide(b.target))throw Error('Reload failed '+start)
   b=copy
  }
 }
 if(b.target>=0||b.station()!==goal)throw Error('Missed stop '+start+' at '+[b.x,b.z,b.towerLevel])
 counts.add(goal)
 completed++
}
if(completed<1400||counts.size!==16)throw Error('Incomplete waterfront exercise')
console.log(completed+' routes across '+counts.size+' stops')
