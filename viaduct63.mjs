// Route Four. Coordinates are metres, angles about Y, local +X faces forward.
// Keep feet and both camera control points in the Last Lock coach frame.
// The same rigid transform carries them through the turn and the viaduct.
const F=u=>u<=0?0:u>=1?1:u>.5?1-F(1-u):u*u*u*(10+u*(-15+6*u))
const D=u=>u<=0||u>=1?0:30*u*u*(1-u)*(1-u)
const pi=Math.PI
const time=(t,n,d)=>F((t-n)/d)
const offset=route=>{
 if(route==='steps')return -20
 if(route==='train')return 12
 throw new RangeError('Unknown crossing')
}
export const schedule63=Object.freeze({shut:1.55,lift:2.4,turn:7.6,straight:21.6,drive:25,signal:42,points:61,stop:76,open:78.4})
export function road63(route,s){
 const d=offset(route),a=(s-37)/92
 if(!Number.isFinite(s)||s<0||s>190)throw new RangeError('Outside the span')
 return {x:-20-s,y:13.6,z:6+d*F(a),yaw:pi+Math.atan(d*D(a)/92)}
}
// Integrate the centre line once. Spin the wheels by arc length, including
// the small extra distance through a bend. Both ends of the bend are flat.
const length={}
function mileage(route,s){
 if(!length[route]){
  const a=[0]
  for(let i=0;i<920;i++){
   const slope=offset(route)*D((i+.5)/920)/92
   a.push(a[i]+.1*Math.hypot(1,slope))
  }
  length[route]=a
 }
 const a=length[route]
 if(s<=37)return s
 if(s>=129)return 37+a[920]+s-129
 const t=(s-37)*10,i=Math.min(919,Math.floor(t))
 return 37+a[i]+(a[i+1]-a[i])*(t-i)
}
export function pose63(route,t){
 if(!Number.isFinite(t))throw new RangeError('Crossing time')
 const {shut,lift,turn,straight,drive,signal,points,stop,open}=schedule63
 const doors=1-time(t,0,shut)+time(t,stop+.85,open-stop-.85)
 const ramp=1-time(t,shut,lift-shut)+time(t,stop,.85)
 const atHome=t<=0,landed=t>=open
 // All conversations happen at rest. Players can wait indefinitely.
 const [start,finish,s,span]=t<signal?[drive,signal,0,57]:
  t<points?[signal,points,57,88]:[points,stop,145,45]
 const u=(t-start)/(finish-start)
 const distance=s+span*F(u)
 const end=road63(route,distance)
 const speed=span*D(u)/(finish-start)*Math.hypot(1,offset(route)*D((distance-37)/92)/92)
 const travel=mileage(route,distance)
 const a=time(t,turn,straight-turn)
 const deck=t<turn?2.10+4.78*time(t,lift,turn-lift):
  t<straight?6.88+4.88*a:11.76+1.84*time(t,straight,drive-straight)
 const centre=t<drive?{x:-20,y:deck,z:9-3*a,yaw:pi*a}:end
 return {...centre,t,route,doors,ramp,atHome,landed,distance,speed,travel,wheel:-travel/.52,
  canBoard:atHome||landed,turntable:{x:-20,y:deck,z:9-3*a,yaw:pi*a}}
}
export function carry63(p,x,y,z){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 return {x:p.x+c*(x+20)+s*(z-9),y:p.y+(y-2.10),z:p.z-s*(x+20)+c*(z-9)}
}
export function local63(p,x,y,z){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 return {x:-20+c*(x-p.x)-s*(z-p.z),y:2.10+(y-p.y),z:9+s*(x-p.x)+c*(z-p.z)}
}
export function lens63(p,shot){
 const [x,y,z,tx,ty,tz,fov]=shot
 const a=carry63(p,x,y,z),b=carry63(p,tx,ty,tz)
 return [a.x,a.y,a.z,b.x,b.y,b.z,fov]
}
// The vehicle may stop to let a player inspect the street. The turntable
// remains behind the bus once it has aligned with the fixed span.
export function place63(group,p){
 const o=carry63(p,0,0,0)
 group.position.set(o.x,o.y,o.z)
 group.rotation.y=p.yaw
}
export function advanceClock63(t,dt,hold=schedule63.open){
 if(![t,dt,hold].every(Number.isFinite)||t<0||t>schedule63.open||dt<0)
  throw new RangeError('Bad timetable')
 return Math.max(t,Math.min(schedule63.open,hold,t+dt))
}
