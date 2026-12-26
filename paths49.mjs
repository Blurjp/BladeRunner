// Roof and kitchen can overlap in plan. Retain elevation when probing the
// next cell so no path or camera ray can jump through a ceiling.
import {walkable48} from './apron48.js'
import {floor49,points49} from './lower49.js'
import {floor50,points50} from './berth50.js'
const cap=(v,l=0,r=1)=>Math.max(l,Math.min(r,v))
const ease=t=>(t=cap(t),t*t*(3-2*t))
const dist49=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0))
function surface49(x,z,last=0,open=true){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(last))return null
 if(Math.abs(last)<.22&&x<43&&walkable48(x,z))return 0
 // The bridge has a 13 cm overlap with Lower Street. Keep local floor
 // tests independent, since they also run without an actor on the deck.
 const h=z< -37.03?floor50(x,z):floor49(x,z)
 if(!Number.isFinite(h)||Math.abs(last-h)>.22)return null
 // Ellis faces south-west, recorder in hand. Allow the width of both
 // bodies here. The west half of the ramp and the apron behind stay open.
 if(x>25.90&&x<27.15&&z> -42.73&&z< -41.58)return null
 // Entire lower street lies behind the iron door, including rooms that
 // overlap the apron. The stair and service landing remain accessible.
 if(!open&&h< -6.8&&(x<42||z< -28.04))return null
 if(x>46.14&&x<47.68&&z> -3.2&&z< -1.83&&h>-.1)return null
 return h
}
function ray49(a,b,open){
 if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isFinite))return false
 const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.052))
 let y=surface49(a.x,a.z,a.y??0,open),px=a.x,pz=a.z
 if(y===null||!Number.isFinite(n))return false
 // Walking dt varies. Checking only points on a shortcut can straddle
 // a blocked corner that a shorter frame will hit. Cover both corners
 // of each tiny axis-aligned rectangle on diagonal segments as well.
 const diagonal=a.x!==b.x&&a.z!==b.z
 for(let j=1;j<=n;j++){
  const u=j/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u
  if(diagonal&&(surface49(x,pz,y,open)===null||surface49(px,z,y,open)===null))return false
  y=surface49(x,z,y,open)
  if(y===null)return false
  px=x;pz=z
 }
 return Math.abs(y-(b.y??0))<.012
}
const upstairs49=new Set(['top','bay','return','stairs','liftTop'])
function destination49(place){
 const k=['bay','return'].includes(place)?'top':place
 const p=Object.hasOwn(points49,k)?points49[k]:Object.hasOwn(points50,k)?points50[k]:null
 if(!p)return null
 return {x:p.x,z:p.z,y:upstairs49.has(place)?0:-6.9,yaw:p.yaw||0}
}
function path49(a,b,open=true){
 if(!a||!b||surface49(a.x,a.z,a.y??0,open)===null||surface49(b.x,b.z,b.y??0,open)===null)return null
 if(ray49(a,b,open))return [{...b}]
 // Search the third-metre grid towards a destination instead of flooding
 // the whole apron for a trip downstairs. A lift ride is always manual.
 // The only continuous route between decks passes the stair landing.
 const cells=[{x:a.x,z:a.z,y:a.y??0,i:-1,steps:0,score:0}],used=new Set(),queue=[0]
 function rank(x,z,y,steps){
  const via=y===0&&b.y<0?points49.stairs:y===-6.9&&b.y===0?points49.bottom:
   z>=-37&&b.z< -42||z< -42&&b.z>=-37?points50.bridge:b
  const d=Math.abs(x-via.x)+Math.abs(z-via.z)+Math.abs(via.x-b.x)+Math.abs(via.z-b.z)
  return steps+4*d+14*Math.abs(y-(b.y??0))
 }
 function enqueue(cell){
  const i=cells.push(cell)-1
  let j=queue.length
  while(j){
   const k=(j-1)>>1
   if(cells[queue[k]].score<=cell.score)break
   queue[j]=queue[k];j=k
  }
  queue[j]=i
 }
 function dequeue(){
  const best=queue[0],last=queue.pop()
  if(!queue.length)return best
  let j=0
  for(let k=1;k<queue.length;k=2*j+1){
   if(k+1<queue.length&&cells[queue[k+1]].score<cells[queue[k]].score)k++
   if(cells[queue[k]].score>=cells[last].score)break
   queue[j]=queue[k];j=k
  }
  queue[j]=last
  return best
 }
 while(queue.length){
  const i=dequeue()
  const p=cells[i]
  if(dist49(p,b)<.62&&ray49(p,b,open)){
   const raw=[{...b}]
   for(let j=i;j>=0;j=cells[j].i)raw.push(cells[j])
   const path=[]
   for(let k=raw.length-1;k>0;){
    // A distant room sits behind several bends. Extend a verified
    // shortcut by doubling, then refine the last interval. The previous
    // full-length probes retraced the entire stairway for each bend.
    let j=k-1
    for(let stride=2;j>0;stride*=2){
     let trial=Math.max(0,k-stride)
     if(ray49(raw[k],raw[trial],open)){j=trial;continue}
     while(j-trial>1){
      const mid=(j+trial)>>1
      if(ray49(raw[k],raw[mid],open))j=mid
      else trial=mid
     }
     break
    }
    path.push(raw[j]);k=j
   }
   return path
  }
  const ix=Math.round(p.x*3),iz=Math.round(p.z*3)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=(ix+dx)/3,z=(iz+dz)/3,h=surface49(x,z,p.y,open)
   if(h===null)continue
   const key=(ix+dx)*512+(iz+dz)+(h< -3?300000:0)
   if(used.has(key))continue
   const dest={x,z,y:h,i}
   if(!ray49(p,dest,open))continue
   dest.steps=p.steps+1;dest.score=rank(x,z,h,dest.steps)
   enqueue(dest);used.add(key)
  }
 }
 return null
}
function startRide49(p,s){
 const from=(p.y||0)<-3?1:0
 const start=destination49(from?'liftBottom':'liftTop')
 if(!Number.isFinite(p.yaw)||![0,1].includes(s.lift)||s.ride||dist49(p,start)>1.01||!ray49(p,start,true))return false
 s.ride={from,delay:s.lift===from?0:3.25,elapsed:0,x:p.x,z:p.z,yaw:p.yaw}
 return true
}
function rideAt49(a){
 const t=a.elapsed-a.delay,down=a.from===0
 const v=t<0?1-ease(a.elapsed/a.delay):ease((t-1.86)/3.78)
 const level=down?v:1-v
 const door=destination49(down?'liftTop':'liftBottom')
 const other=destination49(down?'liftBottom':'liftTop')
 const approach=ease(t/.44),board=ease((t-.44)/1.18),leave=ease((t-5.94)/1.28)
 const cab={x:49.5,z:-6.5}
 const pos=k=>((a[k]*(1-approach)+door[k]*approach)*(1-board)+cab[k]*board)*(1-leave)+other[k]*leave
 const yaw=down?-Math.PI/2:Math.PI
 const da=Math.atan2(Math.sin(yaw-a.yaw),Math.cos(yaw-a.yaw))
 return {x:pos('x'),z:pos('z'),y:t<0?-6.9*a.from:-6.9*level,lift:level,
  yaw:a.yaw+da*ease(t/1.3)+(down?1:-1)*Math.PI/2*ease((t-3.58)/2),done:t>=7.22}
}
function rideStep49(s,p,dt){
 const a=s.ride
 a.elapsed+=dt
 const v=rideAt49(a)
 p.x=v.x;p.y=v.y;p.z=v.z;p.yaw=v.yaw;s.lift=v.lift
 if(v.done){
  s.lift=1-a.from;s.ride=null
  p.yaw=s.lift?0:Math.PI/2
 }
}
function checkFoot49(p,s){
 if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false
 if(!s)return (p.y??0)===0&&walkable48(p.x,p.z)&&p.x<43
 if(!Number.isFinite(p.y)||!Number.isFinite(s.gate)||s.gate<0||s.gate>1||
    !Number.isFinite(s.lift)||s.lift<0||s.lift>1)return false
 const a=s.ride
 if(!a)return a===null&&[0,1].includes(s.lift)&&surface49(p.x,p.z,p.y,s.gate>.94)===p.y
 if(![0,1].includes(a.from)||![0,3.25].includes(a.delay)||!Number.isFinite(a.elapsed)||a.elapsed<0||
  !Number.isFinite(a.yaw)||!Number.isFinite(a.x)||!Number.isFinite(a.z))return false
 const at=destination49(a.from?'liftBottom':'liftTop'),start={...a,y:-6.9*a.from}
 if(dist49(start,at)>1.01||!ray49(start,at,true))return false
 const pos=rideAt49(a)
 return !pos.done&&dist49(p,pos)<1e-6&&Math.abs(s.lift-pos.lift)<1e-6&&
  Number.isFinite(p.yaw)&&Math.abs(pos.yaw-p.yaw)<1e-6
}
export {dist49,destination49,path49,ray49,surface49,startRide49,rideAt49,rideStep49,checkFoot49}
