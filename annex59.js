import {makeYard59,worker59,yardViews59} from './yard59.js'
import {makeCradle59,cradleViews59} from './cradle59.js'
import {makeFinn59,finnViews59} from './finn59.js'
import {outsideLift59} from './landings59.mjs'
import {expression58} from './speech58.mjs'
export const ground59={height:0,door:1,level:0,occupied:false}
export function exteriorView59(row){
 if(!row?.at?.startsWith('outside-'))return null
 if(row.place==='shed'&&finnViews59[row.shot])
  return finnViews59[row.shot].map((v,i)=>i===6?v:v+worker59['xyz'[i%3]])
 return yardViews59[row.shot]||cradleViews59[row.shot]||null
}
export function reverse59(view,p){
 // Move a three-quarter length shot with the cradle so neither the
 // platform nor its occupant jumps ahead of the camera on opening.
 const a=view.slice()
 a[1]+=4*p.height;a[4]+=4*p.height
 return a
}
export function rideView59(p){return reverse59(cradleViews59.cradle,p)}
export function annex59(parent,standalone=false){
 const yard=makeYard59(),lift=makeCradle59(),finn=makeFinn59(),speak=expression58()
 finn.root.position.set(worker59.x,worker59.y,worker59.z);finn.root.rotation.y=worker59.yaw
 parent.add(yard.root,lift.root,finn.root)
 function step(t,dt,w,row,s,weather,pose,look,visible){
  const p=w.p,cradle=outsideLift59(p)
  lift.root.visible=yard.root.visible=!!visible
  const outside=cradle?pose:ground59
  if(visible){
   yard.step(t,{weather,precipitation:standalone,lit:s?.lit===true,reflector:s?.reflector===true})
   lift.step(t,{weather,precipitation:standalone,...outside,signal:s?.signal||0,lit:s?.lit===true,
    double:!!s?.double,tray:!!s?.tray,gone:!!s?.gone})
  }
  finn.root.visible=!!(visible&&p.area==='orchard'&&!cradle&&!p.level56&&p.x<1535&&p.z< -49)
  const mouth=speak(row,t)
  if(finn.root.visible)finn.step(t,{dt,line:row?.place==='shed'?row:null,look,speaking:!!mouth&&row?.actor===89,mouth})
 }
 function dispose(){for(const a of [yard,lift,finn])a.dispose()}
 return {step,dispose}
}
