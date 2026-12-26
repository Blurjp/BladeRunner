import {pointsCradle59,linksCradle59,floorCradle59} from './cradle59.js'
import {points59,links59,floor59,roof59} from './yard59.js'
import {floors59} from './outside59.mjs'
export const stop59=pointsCradle59.cradle
export const yardStops59={...points59,...pointsCradle59}
export const yardLinks59=[...links59,...linksCradle59]
export const yardFloor59=(x,z,f=0)=>floorCradle59(x,z,f)??(f?null:floor59(x,z))
export const outsideLift59=p=>p.x>=1526&&p.x<1537&&p.z< -53
export const behind59=p=>p.x>1517.5&&p.x<1537&&p.z< -38.72&&(p.z< -53||p.x<1521)
export const sheltered59=(x,z)=>behind59({x,z})?roof59(x,z):null
export const cradleFloors59=['Yard','Laundry bell','Outside 206']
export const elevator59=id=>id==='lift'||id==='cradle'
export const elevated59=id=>id==='bell'||id==='pane'||id==='cradle'
export const leaveCradle59={x:stop59.x,z:-55.43,yaw:Math.PI/2}
export const outsideName59=f=>'windowLift'+f
const onQuay=p=>({x:p.x,z:p.z,level56:p.level??0,yaw:p.yaw})
export const outsideStops59=Object.fromEntries([...Object.entries(yardStops59).filter(([id])=>id!=='cradle').map(([id,p])=>[id,onQuay(p)]),
 ...[0,1,2].map(f=>[outsideName59(f),onQuay({...stop59,level:f})])])
export const outsideLinks59=yardLinks59.map(onQuay)
// The hotel and external platforms can share a floor number and have no
// connecting door. The only transfer is on foot through Ash Lane at street level.
export function routeLeg59(p,id){
 const f=p.level56??0,out=outsideLift59(p),target=elevated59(id)
 if(f&&(out!==target||(!elevator59(id)&&floors59[id]!==f)))return out?'cradle':'lift'
 return !f&&floors59[id]>0?target?'cradle':'lift':id
}
export function choiceFloor59(p,id,car){
 const target=elevated59(id)?'cradle':'lift'
 const f=p.level56??0
 if(f&&(car!==target||!floors59[id]))return 0
 if(car!==target)return -1
 return floors59[id]??0
}
export function labelRoute59(s,p){
 if(!p||!s?.targets.length)return ''
 const f=p.level56??0
 if(!s.targets.every(k=>elevator59(routeLeg59(p,k))))return ''
 const car=routeLeg59(p,s.targets[0])
 if(car==='lift'&&!s.targets.some(elevated59))return ''
 const stops=[...new Set(s.targets.map(id=>choiceFloor59(p,id,car)).filter(i=>i>=0))]
 const where=stops.includes(0)&&f?'ground level':stops.map(i=>'level '+i).join(' or ')
 return ' Take the '+(car==='lift'?'hotel lift':'window cradle')+' to '+where+'.'
}
