// Pier and Exchange share one horizontal frame. Wren and gangway keep
// V51 coordinates. The list returned by path52 is ephemeral. Losing it
// to a pause or save does not lose a moving car or its passenger.
import {passage51,validWalk51,deck51,move51,path51,follow51} from './walk51.mjs'
import {validTide51} from './tide51.mjs'
import {walkGallery52,rooms52,floors52,shaft52,firstLift52,validLift52,
 callLift52,rideLift52,stepLift52,liftY52} from './gallery52.js'

const origin=firstLift52()
const floor=p=>p.level===undefined?0:p.level
const atFloor=level=>({...origin,level,target:level})
const lift=w=>w.lift52===undefined?origin:w.lift52
const landing=level=>rooms52['lift'+level]
const levelOK=n=>n===0||n===1||n===2
const room=(level,x,z,yaw)=>({area:'west',level,x,z,yaw})
const threshold=room(0,1477.46,13)
const car=level=>room(level,shaft52.x,shaft52.z,Math.PI)
const inCab=(x,z)=>Math.abs(x-shaft52.x)<=.936&&z>=7.497&&z<9.219

// passage52 is also the shoulder camera's obstruction test. The inside
// of a moving car is visible, but the landing is behind a closed door.
export function passage52(w,x,z,area=w?.p?.area){
 if(!w?.p||!w.b||!Number.isFinite(x)||!Number.isFinite(z))return false
 const h=floor(w.p),s=lift(w)
 if(!levelOK(h)||!s)return false
 if(s.ride)return area==='west'&&w.b.dock==='west'&&inCab(x,z)
 if(!h&&passage51(w,x,z,area))return true
 return area==='west'&&w.b.dock==='west'&&walkGallery52(h,x,z,s)
}
export function validWalk52(w){
 if(!w||Array.isArray(w)||!w.p||Array.isArray(w.p))return false
 const {p}=w,h=floor(p),s=lift(w)
 // A save made before the Exchange was built has neither field.
 if(w.lift52===undefined)return h===0&&validWalk51(w)
 if(!levelOK(h)||!validLift52(s))return false
 if(!h&&!s.ride&&validWalk51(w))return true
 if(w.seated!==false||p.area!=='west'||w.b?.dock!=='west'||!validTide51(w.b)||
  !Number.isFinite(p.yaw)||Math.abs(p.yaw)>Math.PI+1e-8)return false
 if(s.ride&&h!==s.level)return false
 return passage52(w,p.x,p.z)
}
export function deck52(w){
 const p=w.p
 if(p.area!=='west')return deck51(w)
 const s=lift(w)
 return {x:p.x,y:s.ride?liftY52(s):floors52[floor(p)],z:p.z,yaw:p.yaw}
}
export function nearby52(w,id,radius=.87){
 const p=w?.p
 if(!p||p.area!=='west'||lift(w)?.ride||typeof id!=='string'||!Object.hasOwn(rooms52,id))return false
 const r=rooms52[id]
 return floor(p)===r.level&&Math.hypot(p.x-r.x,p.z-r.z)<radius
}
export function nearLift52(w){
 const p=w?.p
 if(p?.area!=='west'||lift(w)?.ride)return ''
 if(inCab(p.x,p.z))return 'car'
 if(Math.abs(p.x-shaft52.x)<1.46&&p.z>=9.219&&p.z<=12.34)return 'landing'
 return ''
}
// Run once per unpaused tick before walking. Also handles an empty
// cabin returning after the player abandons a route or walks away.
export function stepWalk52(w,dt){
 if(!Number.isFinite(dt)||dt<=0||!validWalk52(w))return false
 const s=w.lift52??=firstLift52(),occupied=s.ride
 if(s.phase==='idle')return true
 if(!stepLift52(s,dt))return false
 if(occupied)w.p.level=s.level
 return true
}
export function rideWalk52(w,to){
 if(!validWalk52(w)||nearLift52(w)!=='car'||!levelOK(to))return false
 return rideLift52(w.lift52,to)
}
export function callWalk52(w){
 if(!validWalk52(w)||nearLift52(w)!=='landing')return false
 return callLift52(w.lift52,floor(w.p))
}

// Slide against jambs and shelves. Split arbitrary input here so even a
// long walk beginning on the V51 pier can finish beyond the bridge.
export function move52(w,dx,dz){
 if(!validWalk52(w)||w.seated||lift(w).ride||!Number.isFinite(dx)||!Number.isFinite(dz))return false
 const d=Math.hypot(dx,dz)
 if(!d||d>128)return false
 if(w.b.dock!=='west'&&w.p.area!=='west')return move51(w,dx,dz)
 w.lift52??=firstLift52()
 const p=w.p,n=Math.ceil(d/.019),x=dx/n,z=dz/n
 let moved=false
 for(let i=0;i<n;i++){
  if(p.area!=='west'||p.z+z<3.4){
   if(!move51(w,x,z))break
  }else if(passage52(w,p.x+x,p.z+z)){
   p.x+=x;p.z+=z
  }else{
   const along=x&&passage52(w,p.x+x,p.z)
   if(along)p.x+=x
   const across=z&&passage52(w,p.x,p.z+z)
   if(across)p.z+=z
   if(!along&&!across)break
  }
  moved=true
 }
 return moved
}

function visible(open,a,b,margin=0){
 const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.022)
 if(Math.abs(dx*dz)<1e-10)margin=0
 if(!open(b.x,b.z))return false
 for(let i=1;i<n;i++){
  const x=a.x+dx*i/n,z=a.z+dz*i/n
  if(!open(x,z)||margin&&(!open(x+margin,z)||!open(x-margin,z)||!open(x,z+margin)||!open(x,z-margin)))return false
 }
 return true
}
const directions=[[1,0],[-1,0],[0,1],[0,-1]]
// Search only the new building. The common threshold is within both
// walkable surfaces. Grid coordinates never replace the authored stop.
function leg(route,start,end,s){
 const h=floor(start),goal=room(h,end.x,end.z,end.yaw)
 const open=(x,z)=>walkGallery52(h,x,z,s)
 if(visible(open,start,goal,.024)){route.push(goal);return true}
 const step=.194,nodes=[{x:start.x,z:start.z,u:0,v:0,from:-1}],seen=new Set([0])
 for(let j=0;j<nodes.length;j++){
  const p=nodes[j]
  if(Math.hypot(p.x-goal.x,p.z-goal.z)<step*1.44&&visible(open,p,goal,.024)){
   const chain=[goal]
   for(let k=j;k>0;k=nodes[k].from)chain.unshift(room(h,nodes[k].x,nodes[k].z))
   let last=start
   for(let k=0;k<chain.length;k++){
    let n=chain.length-1
    while(n>k&&!visible(open,last,chain[n],.024))n--
    route.push(last=chain[n]);k=n
   }
   return true
  }
  for(const [du,dv] of directions){
   const u=p.u+du,v=p.v+dv,key=u*512+v
   if(seen.has(key))continue
   seen.add(key)
   const x=start.x+step*u,z=start.z+step*v
   if(open(x,z))nodes.push({x,z,u,v,from:j})
  }
 }
 return false
}

// Passenger trips go directly to their destination, including 0 <-> 2.
// Summoning an empty car only occurs when it is on another floor.
export function path52(w,id){
 if(!validWalk52(w)||w.seated||typeof id!=='string')return null
 const s=lift(w),h=floor(w.p),enter=id==='car'
 if(s.ride)return null
 const start=w.p.area==='west'&&walkGallery52(h,w.p.x,w.p.z,s)
 const inside=Object.hasOwn(rooms52,id)
 if(!start&&!inside&&!enter)return path51(w,id)
 if(w.b.dock!=='west')return null
 const dest=enter?car(h):inside?rooms52[id]:threshold
 const route=[]
 let a=w.p
 if(!start){
  // From the open promenade we can usually walk straight across to
  // the bridge. The sole exit from the ward is its original front door.
  const clear=(x,z)=>passage51(w,x,z,'west')
  if(a.area!=='west'||!visible(clear,a,threshold,.024)){
   const via=path51(w,'ward')
   if(!via)return null
   delete via[via.length-1].yaw
   route.push(...via)
  }
  route.push({area:'west',x:threshold.x,z:threshold.z})
  a=threshold
 }
 let available=s
 if(dest.level!==h||enter){
  const ready=s.phase==='idle'&&s.level===h
  if(!ready){
   if(!leg(route,a,landing(h),s))return null
   route.push({op:'call',level:h})
   a=landing(h)
  }
  if(!leg(route,a,car(h),atFloor(h)))return null
  if(enter)return route
  route.push({op:'ride',level:dest.level})
  a=car(dest.level);available=atFloor(dest.level)
 }
 if(!leg(route,a,dest,available))return null
 if(!inside){
  const old=path51({...w,p:{...threshold,yaw:0}},id)
  if(!old)return null
  route.push(...old)
 }
 return route
}

// As in V51, consume waypoints in order. A nonempty list is still in
// progress. Calls and rides wait for the last door to finish opening.
export function follow52(w,list,distance){
 if(!validWalk52(w)||w.seated||!Array.isArray(list)||!Number.isFinite(distance)||distance<0)return false
 w.lift52??=firstLift52()
 const p=w.p,s=lift(w)
 if(s.ride)return false
 while(list.length){
  const t=list[0]
  if(!t||typeof t!=='object')return false
  if(t.op){
   if(!levelOK(t.level)||s.phase!=='idle')return false
   if(t.op==='call'){
    if(t.level!==floor(p)||nearLift52(w)!=='landing')return false
    if(s.level!==t.level){callWalk52(w);return false}
   }else if(t.op==='ride'){
    if(nearLift52(w)!=='car')return false
    if(t.level!==floor(p)){rideWalk52(w,t.level);return false}
   }else return false
   list.shift()
  }else if(t.level===undefined){
   if(floor(p)!==0)return false
   const count=list.findIndex(k=>k?.level!==undefined)
   if(count<0)return follow51(w,list,distance)
   const prefix=list.slice(0,count)
   const done=follow51(w,prefix,distance)
   list.splice(0,count-prefix.length)
   if(!done)return false
   distance=0
  }else{
   if(p.area!=='west'||t.area!=='west'||t.level!==floor(p)||!passage52(w,t.x,t.z))return false
   const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz)
   if(d>1e-9){
    if(distance<=0)return false
    const f=Math.min(1,distance/d),end={x:p.x+f*dx,z:p.z+f*dz}
    if(!visible((x,z)=>passage52(w,x,z),p,end))return false
    p.x=end.x;p.z=end.z;p.yaw=Math.atan2(-dx,-dz)
    if(distance+1e-9<d)return false
    distance=Math.max(0,distance-d)
   }
   p.x=t.x;p.z=t.z
   if(Number.isFinite(t.yaw))p.yaw=Math.atan2(Math.sin(t.yaw),Math.cos(t.yaw))
   list.shift()
  }
 }
 return true
}

