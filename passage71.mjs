// Both cars open onto one continuous deck on level two. Preserve the lift
// clocks and lane follower from earlier saves, including a cab in motion.
import {makeMaps65 as baseMaps, validTransit as baseValid, cab} from './passage65.mjs'
export {freshTransit, cab, here, inCab, elevation, stepTransit, advance} from './passage65.mjs'

const bridge=2
const recorder=[18.13,18.375,.95,1.95]
const clearance=.215

export function makeMaps65(road,rooms,quay,repair=null){
 const decks={...rooms,[bridge]:[...rooms[bridge],recorder]}
 return baseMaps(road,decks,quay,repair)
}

// Before the recorder was mounted, one could lean against the glass here.
// Move only an old on-foot position in that narrow strip, never an invalid
// point behind the glass. Normal save validation still follows this step.
export function clearRecorder71(raw){
 const h=raw?.walk,tr=raw?.transit
 if(!h||tr?.level!==bridge||tr.riding!==0||!Number.isFinite(h.x)||!Number.isFinite(h.z))return raw
 const [front,rail,start,end]=recorder
 if(h.x<=front-clearance||h.x>rail-clearance||h.z<=start-clearance||h.z>=end+clearance)return raw
 return {...raw,walk:{...h,x:front-clearance-.005}}
}

export function validTransit(tr,h,maps,car){
 if(h&&(!Number.isFinite(h.x)||!Number.isFinite(h.z)))return false
 if(!baseValid(tr,h,maps,car))return false
 if(!tr.riding)return true
 // A passenger keeps the departure level until the doors finish opening.
 // At that point the cab's floor has already changed to the destination.
 return cab(tr,tr.riding).target!==tr.level
}

export function travelPlan(tr,h,x,z,l=0,r=.56){
 // A resumed route queued before the doors open starts at the arrival
 // landing. advance() holds all walking until the elevator has stopped.
 let level=tr.riding?cab(tr,tr.riding).target:tr.level
 const steps=[],end=Math.sign(z)||1
 let side=Math.sign(h.z)||end
 function ride(to){
  if(to===level)return
  steps.push({call:side},{x:17,z:20*side,r:.44},{ride:side,to},{x:17,z:16.14*side,r:.42})
  level=to
 }
 // The shared deck doubles as a pedestrian crossing. When one endpoint
 // is on it, use the bank of the street endpoint to avoid crossing traffic.
 if((level===0&&l!==bridge)||(level===bridge&&l===0))side=end
 if(level&&l&&side!==end){
  ride(bridge)
  side=end
 }
 // The deck's collision map already connects the two lift lobbies. The
 // next true destination can be midway across, before the far lobby.
 ride(l)
 steps.push({x,z,r})
 return steps
}
