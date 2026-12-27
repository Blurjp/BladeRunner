import {pads66} from './flight66.mjs'
import {reset64,clear64,walk64} from './drive64.mjs'
import {path64,follow64} from './lane64.mjs'
const ghost={...reset64(),x:-500}
export const atPort=s=>!s.pilot&&s.flight.docked!=='home'
export const stepAt66=key=>{
 const p=pads66[key],side=key==='home'?-1:1
 return {x:p.x+side*5,z:p.z,a:side<0?0:Math.PI}
}
export function roofMaps66(boxes){
 const out={}
 for(const id of ['wind','court','light']){
  const p=pads66[id]
  const walls=boxes[id].map(([a,b,c,d])=>[a-p.x,b-p.x,c-p.z,d-p.z])
  walls.push([-4.12,4.12,-4.24,4.24],[19.68,20.32,-.32,.32])
  walls.contains65=(x,z)=>x>=-8.66&&x<=22.66&&Math.abs(z)<=8.66
  const local=h=>({x:h.x-p.x,z:h.z-p.z,a:h.a})
  const merge=(h,q)=>Object.assign(h,{x:q.x+p.x,z:q.z+p.z,a:q.a})
  out[id]={
   clear(h){
    const q=local(h)
    return clear64(q.x,q.z,walls,[])
   },
   direct(h,x,z,r){
    const q=local(h)
    if(Math.hypot(h.x-x,h.z-z)<r)return [[q.x,q.z]]
    return path64(q,x-p.x,z-p.z,walls,ghost,r)
   },
   follow(h,route,dt){
    const q=local(h)
    const moved=follow64(q,route,dt,[ghost],walls)
    merge(h,q)
    return moved||!route.length
   },
   walk(h,dt,f,r,fast){
    const q=local(h)
    walk64(q,dt,f,r,fast,walls,[])
    merge(h,q)
   }
  }
 }
 return out
}
