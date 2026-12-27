import {fresh65,stepLift65,validLift65,request65,floors65} from './lifts65.mjs'
import {clear64,reset64} from './drive64.mjs'
import {path64,follow64} from './lane64.mjs'

export const freshTransit=()=>({level:0,riding:0,lifts:[fresh65(),fresh65()]})
export const cab=(tr,side)=>tr.lifts[side>0?1:0]
export const here=(tr,side)=>cab(tr,side).phase==='open'&&cab(tr,side).floor===tr.level
export const elevation=tr=>tr.riding?cab(tr,tr.riding).y:floors65[tr.level]
export function stepTransit(tr,dt){
 for(const c of tr.lifts)stepLift65(c,dt)
 if(!tr.riding)return
 const a=cab(tr,tr.riding)
 if(a.phase==='open'){tr.level=a.floor;tr.riding=0}
}
export const inCab=(h,side)=>h&&Math.abs(h.x-17)<=.97&&h.z*side>=18.92&&h.z*side<=21.01
export function makeMaps65(road,rooms,quay,repair=null){
 const cache=new Map()
 return tr=>{
  const l=tr.level,key=l*4+2*here(tr,1)+Number(here(tr,-1))
  if(cache.has(key))return cache.get(key)
  const boxes=l?[...rooms[l]]:[...road,...quay,...(repair||[])]
  boxes.contains65=l?(x,z)=>x>=10.84&&x<=23.16&&Math.abs(z)<=21.01&&(Math.abs(z)>=12.29||l===2&&Math.abs(x-17)<=1.5):
   (x,z)=>x>=-103.1&&x<=231&&Math.abs(z)<=23.74
  for(const side of [-1,1]){
   function bound(a,b,u,v){boxes.push([a,b,side>0?u:-v,side>0?v:-u])}
   if(!l){
    const east=side>0&&repair?[[31.91,91],[105,144]]:[[31.91,144]]
    for(const [a,b] of [[-106,-31.91],...east,[218,234]])bound(a,b,12.01,25)
    bound(144,218,23.95,25)
   }else{
    for(const [a,b] of (l===2?[[9,15.5],[18.5,25]]:[[9,25]]))bound(a,b,0,12.29)
   }
   bound(-32,15.8,18.2,22)
   bound(18.2,32,18.2,22)
   bound(15.8,16.12,18.31,18.61)
   bound(17.88,18.2,18.31,18.61)
   bound(15.7,15.815,18.57,21.5)
   bound(18.185,18.3,18.57,21.5)
   bound(15.7,18.3,21.225,22)
   if(!here(tr,side))bound(15.5,18.5,18.39,21.5)
  }
  cache.set(key,boxes)
  return boxes
 }
}
export function validTransit(tr,h,maps,car){
 if(!tr||![0,-1,1].includes(tr.riding)||![0,1,2,3].includes(tr.level)||
 !Array.isArray(tr.lifts)||tr.lifts.length!==2||!validLift65(tr.lifts[0])||!validLift65(tr.lifts[1]))return false
 if(!h)return !tr.riding&&!tr.level
 if(tr.riding){
  const c=cab(tr,tr.riding)
  return c.phase!=='open'&&(c.floor===tr.level||c.phase==='opening'&&c.target!==tr.level)&&!!inCab(h,tr.riding)
 }
 return clear64(h.x,h.z,maps(tr),tr.level?[]:[car])
}
export function travelPlan(tr,h,x,z,l=0,r=.56){
 let side=Math.sign(h.z)||1,level=tr.level
 const end=Math.sign(z)||1,steps=[]
 function ride(n){
  if(n===level)return
  steps.push({call:side},{x:17,z:20*side,r:.44},{ride:side,to:n},{x:17,z:16.14*side,r:.42})
  level=n
 }
 if(level&&l&&side!==end){
  ride(2)
  steps.push({x:17,z:15.54*end,r:.55})
  side=end
 }
 if(!level)side=end
 ride(l)
 steps.push({x,z,r})
 return steps
}
const ghost={...reset64(),x:-510}
// All assisted movement uses the same swept footprint as the keyboard controls.
// Never open a shaft merely because a route has requested a lift.
export function advance(tr,h,steps,dt,maps,cars){
 if(tr.riding||!steps.length)return
 const b=steps[0]
 if(b.call){
  const c=cab(tr,b.call)
  if(here(tr,b.call))steps.shift()
  else if(Math.hypot(h.x-17,h.z-17.04*b.call)<.46){
   if(c.phase==='open')request65(c,tr.level)
   h.a=b.call*Math.PI/2
  }else steps.unshift({x:17,z:17.04*b.call,r:.46})
  return
 }
 if(b.ride){
  if(!inCab(h,b.ride)||!here(tr,b.ride)||!request65(cab(tr,b.ride),b.to))return 'Step inside the waiting lift.'
  h.a=-Math.PI/2*b.ride
  tr.riding=b.ride
  steps.shift();return
 }
 const solids=maps(tr),hereCars=tr.level?[ghost]:cars
 if(!b.path){
  if(Math.hypot(h.x-b.x,h.z-b.z)<b.r){steps.shift();return}
  b.path=path64(h,b.x,b.z,solids,hereCars[0],b.r)
  if(!b.path.length)return 'Path blocked. Try the pavement or move the car.'
 }
 if(!follow64(h,b.path,dt,hereCars,solids))b.wait=(b.wait||0)+dt
 else b.wait=0
 if(b.wait>3.4)return 'Path occupied. Wait for a gap and try again.'
 if(!b.path.length)steps.shift()
}
