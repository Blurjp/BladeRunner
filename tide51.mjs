// Wren, 11.40 by 3.18 metres. The last reach is in its own local frame.
// X increases westward. Three.js rotation.y = heading. The bow is local +X,
// the boarding side is +Z. Both gangways meet a boat at heading zero.
const length=1470,bow=5.70,beam=1.59,west=length-bow,home=bow
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const smooth=u=>(u=clamp(u,0,1),u*u*(3-2*u))
const turn=v=>Math.atan2(Math.sin(v),Math.cos(v))
const lag=(v,t,h,tau)=>v+(t-v)*(1-Math.exp(-h/tau))
const reaches=[
 [0,0,31],[112,0,31],[240,9,21],[365,29,24],[486,27,17.8],
 [655,1,22],[773,-10,30],[924,-25,18],[1088,-19,21],
 [1248,-3,26],[1350,0,32],[1470,0,32]
]
export function channel51(x){
 x=clamp(x,0,length)
 let i=1
 while(x>reaches[i][0])i++
 const [l,z,w]=reaches[i-1],[r,z1,w1]=reaches[i],u=smooth((x-l)/(r-l))
 return {z:z+(z1-z)*u,width:w+(w1-w)*u}
}

// Keep the whole turned hull inside the navigable water. A tapered line of
// fenders on the inner end of each pontoon keeps a broadside hull clear of
// the boarding edges (x 2–9 and 1460–1467, starting at z 2.52).
function limits(x,hx,hz){
 let lo=-Infinity,hi=Infinity
 for(let i=-2;i<=2;i++){
  const {z,width}=channel51(x+hx*i*.5)
  lo=Math.max(lo,z-width+.12)
  hi=Math.min(hi,z+width-.12)
 }
 const mouth=Math.max(0,Math.min(x-9,1460-x)-hx)
 return [lo+hz,Math.min(hi,2.48+mouth*1.25)-hz]
}
function hull(angle){
 const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
 return [c*bow+s*beam,s*bow+c*beam]
}
export function firstTide51(){
 return {x:home,z:0,heading:0,speed:0,slip:0,yaw:0,throttle:0,rudder:0,
  time:0,weather:0,lights:true,impact:0,heave:0,roll:0,pitch:0,auto:null,dock:'home'}
}
const stop=name=>name==='home'||name==='west'
const point=name=>name==='home'?home:west
export function assist51(b,to){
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
function pilot(b){
 const outbound=b.auto==='west',dir=outbound?1:-1
 const end=point(b.auto),dist=Math.abs(end-b.x)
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
 b.x=point(name);b.z=b.heading=b.speed=b.slip=b.yaw=b.throttle=b.rudder=0
 b.dock=name;b.auto=null
}
function integrate(b,h,input,manual){
 b.time+=h
 b.impact*=Math.exp(-3.85*h)
 if(Number.isFinite(input.weather))b.weather=lag(b.weather,clamp(input.weather,0,1),h,1.28)
 if(b.dock)return
 const cmd=b.auto?pilot(b):manual
 b.rudder=lag(b.rudder,cmd.steer,h,.22)
 b.throttle=lag(b.throttle,cmd.power,h,.31)
 const thrust=b.throttle*(b.throttle>0?3.31:2.34)
 const wind=b.weather*(.19*Math.cos(.67*b.time+b.x*.025)+.08*Math.sin(1.7*b.time))
 b.yaw=lag(b.yaw,b.rudder*yawMax(b.speed)+.046*wind,h,.36)
 const decel=input.brake?clamp(-3.2*b.speed,-5.7,5.7):cmd.retard
 const v=clamp(b.speed+h*(thrust-drag(b.speed)+decel),-6,23)
 const sway=b.slip*Math.exp(-h*(1.08+.094*Math.abs(v)))+h*(cmd.thrust+wind)
 // World momentum persists as the hull changes heading. The lateral
 // component is damped by the keel on subsequent steps, not erased.
 const c=Math.cos(b.heading),s=Math.sin(b.heading)
 b.heading=turn(b.heading+h*b.yaw)
 contact(b,h,c*v+s*sway,-s*v+c*sway)
 const berth=b.auto||(b.x<length*.5?'home':'west')
 if((b.auto||(!manual.power&&!manual.steer))&&Math.abs(b.x-point(berth))<.23&&
   Math.abs(b.z)<.19&&Math.abs(b.heading)<.038&&Math.abs(b.slip)<.21&&
   Math.abs(b.speed)<.32&&Math.abs(b.yaw)<.048)moor(b,berth)
}
export function helm51(b,dt,input={}){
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

export function validTide51(b){
 if(!b||typeof b!=='object'||Array.isArray(b)||typeof b.lights!=='boolean'||
  b.auto!==null&&!stop(b.auto)||b.dock!==null&&!stop(b.dock))return false
 const inRange=(v,lo,hi)=>Number.isFinite(v)&&v>=lo&&v<=hi
 if(!inRange(b.x,home,west)||!Number.isFinite(b.z)||!inRange(b.heading,-Math.PI,Math.PI)||
   !inRange(b.speed,-6,23)||!inRange(b.slip,-6,6)||!inRange(b.yaw,-.66,.66)||
   !inRange(b.throttle,-1,1)||!inRange(b.rudder,-1,1)||!inRange(b.time,0,Number.MAX_SAFE_INTEGER)||
   !inRange(b.weather,0,1)||!inRange(b.impact,0,1)||!inRange(b.heave,-.26,.26)||
   !inRange(b.roll,-.22,.22)||!inRange(b.pitch,-.09,.09))return false
 const [hx,hz]=hull(b.heading),[lo,hi]=limits(b.x,hx,hz)
 if(b.x<hx||b.x>length-hx||b.z<lo||b.z>hi)return false
 if(b.dock)return !b.auto&&b.x===point(b.dock)&&!b.z&&!b.heading&&!b.speed&&!b.slip&&!b.yaw&&
  !b.throttle&&!b.rudder&&Math.abs(b.heave)<=.02&&Math.abs(b.pitch)<.003&&Math.abs(b.roll)<.003
 return true
}
