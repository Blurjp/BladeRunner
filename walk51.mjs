// Wren foot movement. Shore positions are global. Deck and gangway positions
// are in the moving hull frame. Both landings are tied at zero heading.
import {tread61,secured61,stops61} from './bridge61.mjs'
import {walkPier51,stops51} from './pier51.js'
import {walkFerry51,seats51} from './ferry51.js'
import {validTide51} from './tide51.mjs'
const boat='boat',hinge=1.59,lip=3.4,gate=-2.8,deck=1.4,quay=2.1
const side=a=>a==='home'||a==='west'
const inGate=x=>Math.abs(x-gate)<=.47+1e-10
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a))

let westRoom=null,westStops={}
export function extendPier51(floor,stops){
 if(westRoom&&westRoom!==floor)throw Error('Duplicate West Pier room')
 westRoom=floor;westStops=stops
}
export function passage51(s,x,z,area=s?.p?.area){
 if(!s?.b||!Number.isFinite(x)||!Number.isFinite(z))return false
 if(area===boat){
  if(z>1.12&&!s.b.dock)return tread61(s,x,z)
  if(z>1.12&&(!side(s.b.dock)||!inGate(x)))return false
  return z>hinge?z<lip:walkFerry51(x,z)
 }
 return side(area)&&s.b.dock===area&&z>=lip&&(walkPier51(area,x,z)||!!(area==='west'&&westRoom?.(x,z)))
}

export function validWalk51(s){
 if(!s||Array.isArray(s)||typeof s.seated!=='boolean'||!validTide51(s.b))return false
 const p=s.p
 if(!p||Array.isArray(p)||!Number.isFinite(p.yaw)||Math.abs(p.yaw)>Math.PI+1e-8||
    !passage51(s,p.x,p.z,p.area))return false
 return !s.seated||p.area===boat&&Math.hypot(p.x-seats51.helm.x,p.z-seats51.helm.z)<.015
}

export function deck51({b,p}){
 if(p.area!==boat)return {x:p.x,y:quay,z:p.z,yaw:p.yaw}
 // Identical to Three's root.rotation.set(roll,heading,pitch,'YZX').
 // Rotate around local X (roll), Z (pitch), then world Y (heading).
 const cr=Math.cos(b.roll),sr=Math.sin(b.roll),cp=Math.cos(b.pitch),sp=Math.sin(b.pitch)
 const c=Math.cos(b.heading),sn=Math.sin(b.heading),z=Math.min(p.z,hinge)
 const y=cr*deck-sr*z,u=sr*deck+cr*z,v=cp*p.x-sp*y
 const feet={x:b.x+c*v+sn*u,y:b.heave+sp*p.x+cp*y,z:b.z-sn*v+c*u,yaw:turn(p.yaw+b.heading)}
 if(p.z>hinge){
  // Height and tilt follow the actual hinge, but never move the fixed end.
  const r=(p.z-hinge)/(lip-hinge)
  feet.x+=r*(b.x+p.x-feet.x)
  feet.y+=r*(quay-feet.y)
  feet.z+=r*(lip-feet.z)
 }
 return feet
}

// Crossing changes reference frame only at the fixed end. One step is
// small enough not to pass through a shoulder-inset wall or the leaf.
function step(s,dx,dz){
 const {p,b}=s,z=p.z+dz
 let x=p.x+dx,area=p.area
 if(area===boat&&z>=lip&&!secured61(s)){
  if(!b.dock||!inGate(x))return false
  x+=b.x;area=b.dock
 }else if(area!==boat&&z<lip){
  if(area!==b.dock||!inGate(x-b.x))return false
  x-=b.x;area=boat
 }
 if(!passage51(s,x,z,area))return false
 p.x=x;p.z=z;p.area=area
 return true
}
export function move51(s,dx,dz){
 if(s.seated||!Number.isFinite(dx)||!Number.isFinite(dz))return false
 const len=Math.hypot(dx,dz)
 if(!len||len>128)return false
 const n=Math.ceil(len/.019)
 let moved=false
 for(let i=0;i<n;i++){
  const x=dx/n,z=dz/n
  if(step(s,x,z)){moved=true;continue}
  const along=x&&step(s,x,0),across=z&&step(s,0,z)
  if(!along&&!across)break
  moved=true
 }
 return moved
}

// Same-area line of sight with a narrow extra margin on diagonals. A
// shortcut that just grazes furniture must not depend on frame cadence.
function sight(s,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),n=Math.ceil(d/.026)
 const cut=Math.abs(dx*dz)>1e-8,area=a.area
 for(let i=1;i<n;i++){
  const x=a.x+dx*i/n,z=a.z+dz*i/n
  if(!passage51(s,x,z,area))return false
  if(cut&&(!passage51(s,x+.017,z,area)||!passage51(s,x-.017,z,area)||
           !passage51(s,x,z+.017,area)||!passage51(s,x,z-.017,area)))return false
 }
 return true
}
const grid=[[1,0],[-1,0],[0,1],[0,-1]]
function section(s,a,b){
 const area=a.area
 if(!passage51(s,b.x,b.z,area))return null
 if(sight(s,a,b))return [b]
 // Anchor the search at the walker, not the map origin. Cardinal steps
 // are smaller than every inset obstacle. Neither endpoint is snapped.
 const gap=area===boat ? .126 : .228
 const nodes=[{area,x:a.x,z:a.z,u:0,v:0,prev:-1}],seen=new Set([0])
 for(let i=0;i<nodes.length;i++){
  const p=nodes[i]
  if(Math.hypot(p.x-b.x,p.z-b.z)<=gap*1.45&&sight(s,p,b)){
   const chain=[b]
   for(let j=i;j>0;j=nodes[j].prev){
    const {x,z}=nodes[j]
    chain.unshift({area,x,z})
   }
   const route=[]
   let head=a
   for(let j=0;j<chain.length;j++){
    let k=chain.length-1
    while(k>j&&!sight(s,head,chain[k]))k--
    route.push(head=chain[k])
    j=k
   }
   return route
  }
  for(const [du,dv] of grid){
   const u=p.u+du,v=p.v+dv,key=u*1024+v
   if(seen.has(key))continue
   seen.add(key)
   const x=a.x+gap*u,z=a.z+gap*v
   if(passage51(s,x,z,area))nodes.push({area,x,z,u,v,prev:i})
  }
 }
 return null
}
function target(id){
 if(side(id))return {area:id,x:(id==='home'?5.7:1464.3)+gate,z:6,yaw:0}
 if(Object.hasOwn(seats51,id))return {area:boat,...seats51[id]}
 if(Object.hasOwn(westStops,id))return {area:'west',...westStops[id]}
 if(Object.hasOwn(stops51,id))return {area:'west',...stops51[id]}
 return null
}
export function path51(s,id){
 if(!validWalk51(s)||s.seated||typeof id!=='string')return null
 const a=s.p,b=secured61(s)&&Object.hasOwn(stops61,id)?{area:boat,...stops61[id]}:target(id)
 if(!b||!passage51(s,b.x,b.z,b.area))return null
 if(a.area===b.area)return section(s,a,b)
 // Keep the walker over the center of the entire span. Boarding from
 // either shore is the same route in reverse. Never route across open water.
 const shore={area:s.b.dock,x:s.b.x+gate,z:lip},ramp={area:boat,x:gate,z:hinge}
 if(a.area===boat){
  const approach=a.z>hinge?[]:section(s,a,ramp),end=section(s,shore,b)
  return approach&&end?[...approach,shore,...end]:null
 }
 const approach=section(s,a,shore),end=section(s,ramp,b)
 return approach&&end?[...approach,ramp,...end]:null
}

export function follow51(s,list,distance){
 if(!Array.isArray(list)||s.seated||!Number.isFinite(distance)||distance<0)return false
 const p=s.p
 while(list.length){
  const t=list[0]
  if(!t||t.area!==boat&&!side(t.area)||!passage51(s,t.x,t.z,t.area))return false
  // There is no angular discontinuity at the fixed end of the gangway.
  const dx=t.x-p.x+(p.area===t.area?0:p.area===boat?-s.b.x:s.b.x)
  const dz=t.z-p.z,d=Math.hypot(dx,dz)
  if(d>1e-9){
   if(!distance)return false
   const amount=Math.min(d,distance),n=Math.ceil(amount/.019)
   for(let i=0;i<n;i++)if(!step(s,dx*amount/d/n,dz*amount/d/n))return false
   p.yaw=Math.atan2(-dx,-dz)
   if(d>distance+1e-9)return false
   distance=Math.max(0,distance-d)
  }
  // Roundoff at exactly z=3.40 must not leave the player in the wrong frame.
  p.area=t.area;p.x=t.x;p.z=t.z
  if(Number.isFinite(t.yaw))p.yaw=turn(t.yaw)
  list.shift()
 }
 return true
}
