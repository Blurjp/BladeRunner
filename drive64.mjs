// Flat service road in metres. +X east, +Z south. Steering is signed in radians.
export const bound64=(v,l,h)=>Math.max(l,Math.min(h,v))
const half=96,R=5.05,pi=Math.PI
export const circuit64=4*half+2*pi*R
const wrap=d=>((d%circuit64)+circuit64)%circuit64
const clamp=bound64
export const circuit65=circuit64+252
const loop65=d=>((d%circuit65)+circuit65)%circuit65
export function lane64(travel,extended=false){
 const loop=extended?loop65:wrap,span=extended?circuit65:circuit64
 const half=extended?159:96
 let s=loop(travel),flip=1
 if(s>=span*.5){flip=-1;s-=span*.5}
 let x,z,a
 if(s<=2*half){
  x=s-half
  const u=clamp((Math.abs(x)-half+27)/27,0,1)
  z=2.05+(R-2.05)*u*u*(3-2*u)
  a=Math.atan(Math.sign(x)*(R-2.05)*6*u*(1-u)/27)
 }else{
  const b=(s-half*2)/R
  x=half+R*Math.sin(b);z=R*Math.cos(b);a=-b
 }
 return {x:x*flip+(extended?63:0),z:z*flip,a:a+(flip===1?0:pi)}
}
export function traffic64(extended=false){
 const ids=[0,1,2,1,2,0,1,2,0,1]
 if(extended)ids.push(0,1,1,0,2,0)
 return ids.map((variant,i)=>{
  const s=extended?loop65(100+circuit65*i/ids.length+(i%4)*2.5):wrap(96+[6,58,90,129,169,213,247,286,344,383][i])
  return {s,variant,...(extended?{extended:true}:{}),...lane64(s,extended),v:6,target:7.8+(i%3)*.91,brake:0,steer:0,half:i%4===0?2.72:3.19,width:i%4===0?1.09:1.23}
 })
}
export function reset64(variant=0){
 return {x:-24,z:5.85,a:0,v:0,steer:0,variant,brake:1,half:variant<3?2.72:3.19,width:variant<3?1.09:1.23}
}
export function space64(u,v,m=0){
 const x=v.x-u.x,z=v.z-u.z
 if(x*x+z*z>(9+m)**2)return true
 const c=Math.abs(Math.cos(u.a-v.a)),s=Math.abs(Math.sin(u.a-v.a))
 for(const [a,b] of [[u,v],[v,u]]){
  const p=Math.cos(a.a),q=Math.sin(a.a)
  if(Math.abs(x*p+z*q)>=a.half+m+c*b.half+s*b.width||
     Math.abs(z*p-x*q)>=a.width+m+c*b.width+s*b.half)return true
 }
 return false
}
export function safeCar64(c,traffic){
 const x=Math.abs(c.x),z=Math.abs(c.z),p=Math.abs(Math.cos(c.a)),q=Math.abs(Math.sin(c.a))
 return (c.x>=0&&c.quay?231.45:103.45)>x+c.half*p+c.width*q&&z+c.half*q+c.width*p<7.99&&traffic.every(o=>space64(c,o,.055))
}
export function foot64(x,z){return {x,z,a:0,half:.24,width:.24}}
export function inMap64(x,z,boxes){
 if(!Number.isFinite(x+z))return false
 if(boxes.contains65)return boxes.contains65(x,z)
 return Math.abs(x)<=103.1&&Math.abs(z)<=17.78&&(Math.abs(x)<=31.7||Math.abs(z)<=11.8)
}
export function clear64(x,z,boxes,cars){
 if(!inMap64(x,z,boxes))return false
 const p=foot64(x,z)
 return !boxes.some(([l,r,t,b])=>x>l-.215&&x<r+.215&&z>t-.215&&z<b+.215)&&cars.every(c=>space64(p,c,.05))
}
export function exit64(c,boxes,traffic){
 if(Math.abs(c.v)>.6)return null
 const p=Math.cos(c.a),q=Math.sin(c.a)
 for(const dir of [1,-1])for(const dx of [.36,-.46,-1.21,1.24]){
  const dz=dir*(c.width+.76),x=c.x+p*dx-q*dz,z=c.z+q*dx+p*dz
  if(clear64(x,z,boxes,[c,...traffic]))return {x,z,a:c.a+dir*1.32}
 }
 return null
}
export function walk64(h,dt,f,r,fast,solids,cars){
 if(!h||!(dt>0))return
 const speed=dt*(fast?5.1:2.6)/Math.max(1,Math.hypot(f,r)),p=Math.cos(h.a),q=Math.sin(h.a)
 const x=h.x+speed*(p*f-q*r),z=h.z+speed*(q*f+p*r)
 if(clear64(x,h.z,solids,cars))h.x=x
 if(clear64(h.x,z,solids,cars))h.z=z
}
function ease(a,b,delta){return a+clamp(b-a,-delta,delta)}
export function drive64(c,dt,f,r,brake,traffic,sky){
 const truck=c.variant>=3,grip=[.77,.93,1][sky]||.77
 const forward=f!==0&&Math.sign(c.v)===f
 const rev=f<0,slow=!!brake||!forward&&f!==0&&Math.abs(c.v)>.25
 const goal=brake?0:f*(rev?5.5:(truck?14.4:20))
 const rate=brake?18:slow?12:f?(truck?3.32:6.3):2.56
 c.v=ease(c.v,goal,rate*dt*grip)
 c.brake=+(slow||!f&&Math.abs(c.v)<.05)
 const limit=(truck?.56:.66)/(1+.0115*c.v*c.v)
 c.steer=ease(c.steer,r*limit,dt*1.96)
 const yaw=Math.tan(c.steer)*c.v*dt*grip/(truck?3.7:3.13),a=c.a+yaw
 const x=c.x+c.v*dt*Math.cos(c.a+yaw*.5),z=c.z+c.v*dt*Math.sin(c.a+yaw*.5)
 const next={...c,x,z,a:Math.atan2(Math.sin(a),Math.cos(a))}
 if(safeCar64(next,traffic)){Object.assign(c,next);return false}
 if(Math.abs(c.v)<.001)return false
 const impact=Math.abs(c.v);c.v=-.13*c.v;c.brake=1
 return impact>1
}
export function flow64(cars,dt,hero,walker,sky,priority=null){
 const extended=!!cars[0]?.extended,loop=extended?loop65:wrap
 const rider=walker&&foot64(walker.x,walker.z)
 for(let i=0;i<cars.length;i++){
  const c=cars[i],lead=cars[(i+1)%cars.length],room=lead===c?Infinity:loop(lead.s-c.s)-lead.half-c.half
  const speed=sky===1?.71:sky===0?.89:1
  const curve=extended?Math.abs(c.x-63)>148:Math.abs(c.x)>85
  let target=(curve?3.14:c.target)*speed
  if(room<11)target=Math.min(target,Math.max(0,(room-2)*.91+lead.v*.52))
  const dx=hero.x-c.x,dz=hero.z-c.z
  const obstruction=(v,pad)=>v&&!space64({...c,...lane64(c.s+pad,extended)},v,.46)
  if(dx*dx+dz*dz<420||rider&&Math.abs(rider.x-c.x)<20){
   for(let j=.45;j<=13;j+=1.3)if(obstruction(hero,j)||obstruction(rider,j)){
    target=Math.min(target,Math.max(0,(j-1.6)*.88));break
   }
  }
  let stopLine=Infinity
  if(priority){
   const remaining=(priority.mid-c.x)*Math.sign(Math.cos(c.a))-priority.half-c.half
   // Cars already within the swept area can clear it. An approaching car
   // must stop at the line even if the reservation appeared too late for
   // ordinary easing. Otherwise it can creep inside and pin the turning
   // car while the two collision checks wait for one another indefinitely.
   if(remaining>=0&&remaining<20){
    target=Math.min(target,Math.max(0,(remaining-2)*.8))
    if(dt>0)stopLine=Math.max(0,(remaining-.01)/dt)
   }
  }
  c.brake=+(target<c.v-.1||target===0)
  const v=Math.min(stopLine,ease(c.v,target,(target>c.v?2:6)*dt))
  const s=loop(c.s+v*dt),p=lane64(s,extended),n={...c,...p}
  if(!space64(n,hero,.045)||rider&&!space64(n,rider,.105)||lead!==c&&!space64(n,lead,.09)){
   c.v=0;c.brake=1;continue
  }
  const turn=Math.atan2(Math.sin(p.a-c.a),Math.cos(p.a-c.a))
  c.steer=v>.1?Math.atan(turn*3.25/(v*dt)):0
  Object.assign(c,p,{s,v})
 }
}
