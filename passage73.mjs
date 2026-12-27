import {makeMaps65 as make71,clearRecorder71} from './passage71.mjs'
export {freshTransit,cab,here,inCab,elevation,stepTransit,advance,validTransit,travelPlan} from './passage71.mjs'

// Both cast positions lie behind counters. Older saves can be in the
// service aisle before the cook or the pilot had physical clearance.
const actors={2:[20.14,20.56,17.46,17.80],3:[13.5,13.9,17.46,17.80]}
export function makeMaps65(road,rooms,quay,repair=null){
 return make71(road,{...rooms,2:[...rooms[2],actors[2]],3:[...rooms[3],actors[3]]},quay,repair)
}
export function migrateWalk73(raw){
 const old=raw.format==='ebb.market.71'?raw:clearRecorder71(raw)
 const h=old.walk,tr=old.transit,box=actors[tr?.level]
 if(!box||!h||tr.riding!==0||!Number.isFinite(h.x)||!Number.isFinite(h.z))return old
 const [a,b,c,d]=box
 if(h.x<=a-.215||h.x>=b+.215||h.z<=c-.215||h.z>=d+.215)return old
 return {...old,walk:{...h,x:tr.level===2?a-.24:b+.24}}
}
