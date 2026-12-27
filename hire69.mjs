import {safeCar64,bound64} from './drive64.mjs'
import {bays69} from './green69.mjs'

const pi=Math.PI
const lane=d=>d===1?5.85:-5.2
const side=i=>i===2?-1:1
const angle=d=>d===1?0:-pi
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const almost=(a,b)=>Math.abs(a-b)<.0005
function plan(x,d,dest){
 if(!Number.isFinite(x)||x< -64||x>219||![1,-1].includes(d)||!Number.isInteger(dest)||!bays69[dest])return
 const [name,target]=bays69[dest]
 const path=[],start=x,origin=d
 function turn(){
  const r=(lane(1)-lane(-1))*.5
  path.push({turn:true,x,d,length:r*pi,r})
  d=-d
 }
 const dir=Math.sign(target-x)
 if(dir&&dir!==d)turn()
 if(dir){
  path.push({x,d,length:Math.abs(target-x)})
  x=target
 }
 if(d!==side(dest))turn()
 if(!path.length)return
 return {start,origin,dest,name,path,index:0,travel:0,waiting:0}
}
function pose(seg,t){
 const {x,d,r}=seg
 if(!seg.turn)return {x:x+d*t,z:lane(d),a:angle(d)}
 const phi=t/r
 return {x:x+d*r*Math.sin(phi),z:lane(d)-d*r*(1-Math.cos(phi)),a:wrap(angle(d)-phi)}
}
export function hire69(c,dest){
 if(!c||!Number.isFinite(c.v))return
 const d=Math.cos(c.a)>0?1:-1
 if(Math.abs(c.v)>.38||!almost(c.z,lane(d))||!almost(wrap(c.a-angle(d)),0))return
 return plan(c.x,d,dest)
}
export function stamp69(h){
 if(!h)return null
 const {start,origin,dest,index,travel}=h
 return {start,origin,dest,index,travel}
}
export function loadHire69(log,c){
 const h=log&&plan(log.start,log.origin,log.dest)
 if(!h||!c||!Number.isInteger(log.index))return null
 const seg=h.path[log.index],t=log.travel
 if(!seg||!Number.isFinite(t)||t<0||t>=seg.length)return null
 const p=pose(seg,t)
 if(!almost(p.x,c.x)||!almost(p.z,c.z)||!almost(wrap(p.a-c.a),0))return null
 return Object.assign(h,{index:log.index,travel:t})
}
// During a turn, approaching traffic yields outside the complete swept
// area. Cars already inside may leave before the driver starts turning.
export function reservation69(h){
 const seg=h?.path[h.index]
 if(!seg?.turn)return null
 const mid=seg.x+seg.d*seg.r*.5
 return {mid,half:seg.r*.5+4.6}
}
export function taxi69(h,c,traffic,sky,dt){
 const seg=h.path[h.index],turn=seg.turn
 if(turn&&!h.travel){
  const r=reservation69(h)
  if(traffic.some(o=>Math.abs(o.x-r.mid)<r.half+o.half)){
   c.v=0;c.brake=1;h.waiting+=dt
   return h.waiting>18?'blocked':'waiting'
  }
 }
 h.waiting=0
 const remaining=seg.length-h.travel,grip=[.76,.89,1][sky]||.76
 const cruise=turn?3.35:Math.min(c.variant>=3?13:16,sky===1?9:16)
 const goal=Math.min(cruise,Math.sqrt(14*grip*remaining))
 const v=Math.max(0,c.v+bound64(goal-c.v,-8*grip*dt,4.7*grip*dt))
 const t=Math.min(seg.length,h.travel+dt*v)
 const next={...c,...pose(seg,t)}
 if(!safeCar64(next,traffic)){
  c.v=0;c.brake=1
  h.obstructed=(h.obstructed||0)+dt
  return h.obstructed>8?'blocked':'waiting'
 }
 h.obstructed=0
 const braking=v<c.v
 Object.assign(c,next,{v,steer:turn?-Math.atan((c.variant>=3?3.7:3.27)/seg.r):0,brake:Number(braking)})
 h.travel=t
 if(t<seg.length)return 'moving'
 c.v=0;c.steer=0;c.brake=1;h.travel=0
 if(++h.index===h.path.length)return 'arrived'
 return 'moving'
}
