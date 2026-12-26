// Wren, 11.40 by 3.18 metres. The last reach is in its own local frame.
// X increases westward. Three.js rotation.y = heading. The bow is local +X,
// the boarding side is +Z. At Orchard the bow faces home.
import {channel51,firstTide51,validTide51} from './tide51.mjs'
export {channel51,firstTide51 as firstTide53}
const length=1470,bow=5.70,beam=1.59,west=length-bow,home=bow
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const smooth=u=>(u=clamp(u,0,1),u*u*(3-2*u))
const turn=v=>Math.atan2(Math.sin(v),Math.cos(v))
const lag=(v,t,h,tau)=>v+(t-v)*(1-Math.exp(-h/tau))
// Keep the whole turned hull inside the navigable water. A tapered line of
// fenders on the inner end of each pontoon keeps a broadside hull clear of
// the boarding edges (x 2–9 and 1460–1467, starting at z 2.52).
let office=false
export function setReturns60(){office=true}
function limits(x,hx,hz,expanded=office){
 let lo=-Infinity,hi=Infinity
 for(let i=-2;i<=2;i++){
  const {z,width}=channel51(x+hx*i*.5)
  lo=Math.max(lo,z-width+.12)
  hi=Math.min(hi,z+width-.12)
 }
 const mouth=Math.max(0,Math.min(x-9,1460-x)-hx)
 // A tapered row of fenders protects the Orchard shelters on the
 // opposite bank. The first fixed corner is (1454.50, -24.50).
 if(expanded)hi=Math.min(hi,11.84+Math.max(0,1444.42-x-hx)*1.25)
 const landing=-24.43-1.25*Math.max(0,1454.5-x-hx)
 return [Math.max(lo,landing)+hz,Math.min(hi,2.48+mouth*1.25)-hz]
}
function hull(angle){
 const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
 return [c*bow+s*beam,s*bow+c*beam]
}
const stations={
 home:Object.freeze({x:home,z:0,heading:0}),
 west:Object.freeze({x:west,z:0,heading:0}),
 orchard:Object.freeze({x:1455.2,z:-21.98,heading:Math.PI})
}
export const berth53=id=>typeof id==='string'&&Object.hasOwn(stations,id)?stations[id]:null
const stop=name=>!!berth53(name)
export function assist53(b,to){
 if(to!==null&&!stop(to))return false
 b.auto=b.dock===to?null:to
 if(b.auto)b.dock=null
 return true
}

function seas(b){
 const t=b.time,a=b.weather,w=1+1.1*a
 const tide=Math.sin(t*1.87+b.x*.156+b.z*.11)
 const cross=Math.sin(t*2.83-b.x*.251+b.z*.19)
 if(b.dock){
  b.heave=.009*w*(.61*tide+.39*cross)
  b.roll=.0016*cross;b.pitch=.0011*tide
  return
 }
 const clear=smooth((Math.min(b.x,length-b.x)-45)/88),run=Math.abs(b.speed)/23
 b.heave=(.065+.058*clear)*w*(.67*tide+.33*cross)
 b.pitch=.049*run+.014*w*(tide-.35*cross)
 b.roll=-.018*b.speed*b.yaw+.017*w*cross-.004*b.slip
}
const drag=v=>v*(v>=0?.052+.004*v:.15-.04*v)
const yawMax=v=>.645-.341*Math.min(1,Math.abs(v)/18)
// The 22 m crossing is shorter than two hull lengths. Back clear of
// the fenders first, turn on the twin screws in the basin, return
// parallel to the new face. No route timer: position and heading also
// define a valid approach from a manual override or restored save.
function cross(b,to,wind){
 const north=to==='orchard',homeward=to==='home',far=smooth((1450-b.x)/25)
 const depth=smooth((-b.z-2)/17.98)
 const angle=homeward?Math.PI:(north?1:-1)*depth*Math.PI*(1-far)
 const target=stations[to]
 const tx=homeward?1414:north?target.x:west-6.5*depth-1.7*(1-Math.cos(b.heading))
 const tz=homeward?0:north?target.z+far*19:0
 const vx=clamp(.62*(tx-b.x),-3.7,4.4+5*far)
 const vz=clamp(.57*(tz-b.z),-2.13,2.13)
 return track(b,angle,vx,vz,wind)
}
function track(b,angle,vx,vz,wind){
 const error=turn(angle-b.heading)
 const steer=clamp((1.49*error-.63*b.yaw)/yawMax(b.speed),-1,1)
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 // Express the desired world velocity in the keel's frame. A short
 // lag in each thruster lets momentum carry through the turn.
 const want=c*vx-s*vz,across=s*vx+c*vz
 const thrust=clamp((1.08+.094*Math.abs(b.speed))*b.slip+2.4*(across-b.slip)-wind,-3.4,3.4)
 const force=drag(b.speed)+1.61*(want-b.speed)
 return {power:clamp(force/(force>=0?3.31:2.34),-1,1),steer,thrust,
  retard:b.speed>0?clamp(force+2.34,-3.6,0):0}
}
// The slack reach between Night Mail and the western gates. Work the
// existing twin screws all the way to station. Steering breaks the hold.
export const rendezvous61=Object.freeze({x:1280,z:channel51(1280).z,heading:Math.PI})
export function onStation61(b){
 const a=rendezvous61
 return !!b.auto&&!b.dock&&Math.abs(b.x-a.x)<.18&&Math.abs(b.z-a.z)<.17&&
  Math.abs(turn(b.heading-a.heading))<.035&&Math.hypot(b.slip,b.speed)<.12&&Math.abs(b.yaw)<.024
}
function tend61(b,wind){
 const a=rendezvous61,d=b.x-a.x
 if(Math.abs(d)>61)return pilot(b,wind)
 const vx=clamp(-.76*d,-Math.min(14,Math.sqrt(4.34*Math.abs(d))),4.86)
 const vz=clamp(.78*(a.z-b.z),-2.58,2.58)
 return track(b,a.heading,vx,vz,wind)
}
function pilot(b,wind){
 const orchard=b.auto==='orchard'
 if(orchard&&b.x>=1415||b.x>=1422&&b.z< -3.7)return cross(b,b.auto,wind)
 const outbound=b.auto!=='home',dir=outbound?1:-1
 const end=orchard?1443:stations[b.auto].x,dist=Math.abs(end-b.x)
 // Back clear of the western pontoon before swinging the bow. On return
 // turn in the open basin off Tide House, then reverse to the home marks.
 const clearStern=!outbound&&b.x>west-37&&Math.cos(b.heading)>.45
 const approach=dist<(outbound?27:49)
 let angle,want,thrust=0
 if(approach||clearStern){
  angle=0
  want=clearStern?-4.6:dir*Math.min(4.6,dist*.405)
  // Low-speed cross-thrust. This also compensates for a crosswind when
  // the last metre has to line up with the passenger ramp.
  if(Math.cos(b.heading)>.65)thrust=clamp(-1.62*b.z-1.64*b.slip,-3.4,3.4)
 }else{
  const aim=clamp(b.x+dir*(13+1.09*Math.abs(b.speed)),home,west)
  angle=Math.atan2(b.z-channel51(aim).z,aim-b.x)
  const run=Math.max(0,dist-(outbound?27:49))
  want=Math.min(18.75-2.2*b.weather,Math.sqrt(13+4.3*run))
 }
 const error=turn(angle-b.heading)
 const steer=clamp((1.39*error-.52*b.yaw)/yawMax(b.speed),-1,1)
 // A turn never entails a position snap. Cut power first, swivel with
 // the twin screws, then feed the load back in as the bow comes round.
 want*=1-smooth((Math.abs(error)-.28)/.86)
 const force=drag(b.speed)+1.47*(want-b.speed)
 return {power:clamp(force/(force>=0?3.31:2.34),-1,1),steer,thrust,
  retard:b.speed>0?clamp(force+2.34,-3.6,0):0}
}
function contact(b,h,vx,vz){
 const [hx,hz]=hull(b.heading)
 const stopX=Math.max(home,hx),x=b.x+vx*h
 b.x=clamp(x,stopX,length-stopX)
 let bump=0
 if(b.x!==x){
  const normal=x<stopX?1:-1
  bump=Math.max(0,-normal*vx)
  vx+=normal*1.16*bump
 }
 const [lo,hi]=limits(b.x,hx,hz),z=b.z+vz*h
 b.z=clamp(z,lo,hi)
 // Resolve only the approach velocity along the fender normal. The keel
 // can continue to slide along the bank after a glancing blow.
 const side=z<(lo+hi)/2?0:1,edge=side?hi:lo
 const gap=side?edge-z:z-edge
 if(gap<.54){
  const slope=(limits(b.x+.04,hx,hz)[side]-limits(b.x-.04,hx,hz)[side])/.08
  const nz=(side?-1:1)/Math.hypot(1,slope),nx=-nz*slope
  const incoming=Math.max(0,-(vx*nx+vz*nz))
  const impulse=gap<0?1.14*incoming:incoming*(1-Math.exp(-h*13*(1-gap/.54)))
  vx+=nx*impulse;vz+=nz*impulse
  if(gap<0)bump=Math.max(bump,incoming)
 }
 if(bump>0){
  b.impact=Math.max(b.impact,Math.min(1,bump/6.5))
  b.yaw*=1-.58*Math.min(1,bump*.34)
 }
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 b.speed=clamp(vx*c-vz*s,-6,23)
 b.slip=clamp(vx*s+vz*c,-6,6)
}
function moor(b,name){
 Object.assign(b,stations[name]);b.speed=b.slip=b.yaw=b.throttle=b.rudder=0
 b.dock=name;b.auto=null
}
function integrate(b,h,input,manual){
 b.time+=h
 b.impact*=Math.exp(-3.85*h)
 if(Number.isFinite(input.weather))b.weather=lag(b.weather,clamp(input.weather,0,1),h,1.28)
 if(b.dock)return
 const wind=b.weather*(.19*Math.cos(.67*b.time+b.x*.025)+.08*Math.sin(1.7*b.time))
 const berth=b.auto||(b.x<length*.5?'home':b.z< -11?'orchard':'west')
 const mark=stations[berth]
 // At walking speed release the controls inside the capture lines.
 // The last pull is physical even in manual mode, and never engages
 // assist or changes the helm destination.
 const mooring=!manual.power&&!manual.steer&&Math.hypot(b.x-mark.x,b.z-mark.z)<1.12&&
   Math.abs(turn(b.heading-mark.heading))<.164&&Math.hypot(b.speed,b.slip)<.76
 // Aim a few centimetres short of the bow stop; the line takes the
 // load without making the fully aligned bow strike the end fender.
 const clearance=berth==='west'?-.035:berth==='home'?.035:0
 const cmd=mooring?track(b,mark.heading,(mark.x+clearance-b.x)*.456,(mark.z-b.z)*.86,wind):
  b.auto?(input.station61?tend61(b,wind):pilot(b,wind)):manual
 b.rudder=lag(b.rudder,cmd.steer,h,.22)
 b.throttle=lag(b.throttle,cmd.power,h,.31)
 const thrust=b.throttle*(b.throttle>0?3.31:2.34)
 b.yaw=lag(b.yaw,b.rudder*yawMax(b.speed)+.046*wind,h,.36)
 const decel=input.brake&&!mooring?clamp(-3.2*b.speed,-5.7,5.7):cmd.retard
 const v=clamp(b.speed+h*(thrust-drag(b.speed)+decel),-6,23)
 const sway=b.slip*Math.exp(-h*(1.08+.094*Math.abs(v)))+h*(cmd.thrust+wind)
 // World momentum persists as the hull changes heading. The lateral
 // component is damped by the keel on subsequent steps, not erased.
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 b.heading=turn(b.heading+h*b.yaw)
 contact(b,h,c*v+s*sway,-s*v+c*sway)
 if((b.auto||mooring)&&Math.abs(b.x-mark.x)<.06&&
   Math.abs(b.z-mark.z)<.043&&Math.abs(turn(b.heading-mark.heading))<.013&&Math.abs(b.slip)<.092&&
   Math.abs(b.speed)<.18&&Math.abs(b.yaw)<.031)moor(b,berth)
}
export function helm53(b,dt,input={}){
 if(!Number.isFinite(dt)||dt<=0)return b
 if(typeof input.lights==='boolean')b.lights=input.lights
 const manual={power:input.brake?0:+!!input.w-+!!input.s,steer:+!!input.a-+!!input.d,thrust:0,retard:0}
 if(input.brake||input.w||input.a||input.s||input.d)b.auto=null
 if(manual.power||manual.steer)b.dock=null
 const span=Math.min(dt,.5),count=Math.ceil(span*60)
 for(let i=0;i<count;i++)integrate(b,span/count,input,manual)
 seas(b)
 return b
}

function validHull(b,expanded){
 if(!b||typeof b!=='object'||Array.isArray(b)||typeof b.lights!=='boolean'||
  b.auto!==null&&!stop(b.auto)||b.dock!==null&&!stop(b.dock))return false
 const inRange=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
 if(!inRange(b.x,home,west)||!Number.isFinite(b.z)||!inRange(b.heading,-Math.PI,Math.PI)||
   !inRange(b.speed,-6,23)||!inRange(b.slip,-6,6)||!inRange(b.yaw,-.66,.66)||
   !inRange(b.throttle,-1,1)||!inRange(b.rudder,-1,1)||!inRange(b.time,0,Number.MAX_SAFE_INTEGER)||
   !inRange(b.weather,0,1)||!inRange(b.impact,0,1)||!inRange(b.heave,-.26,.26)||
   !inRange(b.roll,-.22,.22)||!inRange(b.pitch,-.09,.09))return false
 const [hx,hz]=hull(b.heading),[lo,hi]=limits(b.x,hx,hz,expanded)
 if(b.x<hx||b.x>length-hx||b.z<lo||b.z>hi)return false
 if(b.dock)return !b.auto&&b.x===stations[b.dock].x&&b.z===stations[b.dock].z&&b.heading===stations[b.dock].heading&&!b.speed&&!b.slip&&!b.yaw&&
  !b.throttle&&!b.rudder&&Math.abs(b.heave)<=.02&&Math.abs(b.pitch)<.003&&Math.abs(b.roll)<.003
 return true
}

export const validTide53=b=>validHull(b,office)
// A V59 boat may be in what is now the timber apron. Restore it on the
// water side of the new fenders, retaining tangential velocity and course.
export function oldBerth60(b){
 if(!office||!b||b.dock||validTide53(b)||!validHull(b,false))return b
 const [hx,hz]=hull(b.heading),[,hi]=limits(b.x,hx,hz)
 if(b.z<=hi)return b
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 const vx=b.speed*c+b.slip*s,vz=Math.min(0,b.slip*c-b.speed*s)
 return {...b,z:hi,speed:clamp(vx*c-vz*s,-6,23),slip:clamp(vx*s+vz*c,-6,6)}
}

// Keep the original state object and every previous save field. Only
// hulls occupying newly solid water need relocation. Cancel penetrating
// momentum along Z, retaining any movement parallel to the new fenders.
export function upgradeTide53(b){
 if(validTide53(b))return true
 if(!validTide51(b)||b.dock)return false
 const [hx,hz]=hull(b.heading),[lo]=limits(b.x,hx,hz)
 if(b.z>=lo)return false
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 const vx=b.speed*c+b.slip*s,vz=Math.max(0,b.slip*c-b.speed*s)
 const next={...b,z:lo,speed:clamp(vx*c-vz*s,-6,23),slip:clamp(vx*s+vz*c,-6,6)}
 if(!validTide53(next))return false
 Object.assign(b,next)
 return true
}
