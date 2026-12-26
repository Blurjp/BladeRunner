// Orchard Rise. Passenger positions stay in the boat's local frame right
// to the end of the gangway. Quay positions are in the original canal frame.
import {order52,walkTime52,context52,checkCrossing52,importWest52} from './crossing52.mjs'
import {deck52,path52} from './walk52.mjs'
import {deck51,move51,follow51,passage51,path51} from './walk51.mjs'
import {nearby51} from './crossing51.mjs'
import {firstLift52} from './gallery52.js'
import {firstLong52} from './long52.mjs'
import {firstExchange52} from './exchange52.js'
import {position61} from './bridge61.mjs'
import {seats51} from './ferry51.js'
import {valid50} from './room50.mjs'
import {validWatch51} from './watch51.mjs'
import {berth53,firstTide53,helm53,assist53,validTide53,upgradeTide53} from './tide53.mjs'
import {floor53 as quayFloor53,points53 as landings53,spine53} from './orchard53.js'
const points53={...landings53}
let annex=null
const layer53=p=>p.level56??0
export const floor53=(x,z,level=0)=>level===0?quayFloor53(x,z)??annex?.floor(x,z,0)??null:annex?.floor(x,z,level)??null
// One registered extension per compiled map. Old campaign bundles do
// not register one and retain the rail and the original collision edge.
export function extendQuay53(a){
 if(a===annex)return
 if(annex||Object.keys(a.points).some(k=>Object.hasOwn(points53,k)))throw Error('Overlapping quay extension')
 annex=a
 Object.assign(points53,a.points)
 stops.push(...Object.keys(a.points))
 points.push(...a.links,...Object.values(a.points))
 links=null
}
export function walkTo53(w,q,id){
 return !w.talk&&!w.seated&&water(w)&&unlocked(w)&&guide(w,q,id)
}

const quay=berth53('orchard'),gate=-2.8,hinge=1.59,lip=3.4
const end={x:quay.x-gate,z:quay.z-lip}
const stops=['shelter','store','graft','watch']
const destination=['west','home','orchard']
const turn=n=>Math.atan2(Math.sin(n),Math.cos(n))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const unlocked=w=>w.x52?.done===true
const water=w=>w.b.dock==='orchard'
const clearGate=x=>Math.abs(x-gate)<=.47+1e-10
const oldDock={...firstTide53(),...berth53('west'),dock:'west'}

// Only the original deck coordinates and the local gate enter the V52
// validator. Never rewrite a real save just to make the old checks pass.
export function checkCrossing53(w){
 if(!w?.p||Array.isArray(w)||!validTide53(w.b))return false
 const {b,p}=w
 if(!water(w)&&w.to!=='orchard'&&b.auto!=='orchard'&&p.area!=='orchard')return checkCrossing52(w)
 if(!unlocked(w)||!destination.includes(w.to)||w.to===b.dock||b.auto&&w.to!==b.auto)return false
 if(p.area==='orchard'&&!water(w))return false
 const test={...w}
 if(water(w)){
  if(w.lift52?.ride||!['orchard','boat'].includes(p.area))return false
  if(p.area==='orchard'){
   if(w.seated||w.talk||Array.isArray(p)||!Number.isFinite(p.yaw)||Math.abs(p.yaw)>Math.PI+1e-8||
    (p.level??0)!==0||![0,1,2].includes(p.level56??0)||floor53(p.x,p.z,p.level56??0)===null)return false
   test.p={area:'boat',...seats51.board}
  }
  test.b=oldDock
  test.to='home'
 }else if(w.to==='orchard'){
  test.to=b.dock==='west'?'home':'west'
  if(b.auto)test.b={...b,auto:test.to}
 }
 return checkCrossing52(test)
}

// Migrate in place only on success. A V51/52 vessel may be floating
// where the new pontoon was built. Only that specific overlap is moved.
export function upgrade53(w){
 if(!w?.b||typeof w!=='object'||Array.isArray(w)||Array.isArray(w.b))return null
 const b={...w.b}
 if(!validTide53(b)&&(!checkCrossing52(w)||!upgradeTide53(b)))return null
 if(!checkCrossing53({...w,b}))return null
 Object.assign(w.b,b)
 w.lift52??=firstLift52()
 if(w.a.done){w.x52??=firstLong52();w.desk52??=firstExchange52()}
 return w
}
export function importWest53(data){
 if(!data||typeof data!=='object')return null
 const fare=data.sky28?.cross41?.fare48
 const short=['west53','west52','west51'].find(k=>Object.hasOwn(data,k))
 if(!short&&(!fare||!Object.hasOwn(fare,'wren51')))return importWest52(data)
 const source=short?data[short]:fare.wren51
 if(!source||typeof source!=='object'||Array.isArray(source)||!source.b||Array.isArray(source.b))return null
 const {active,...chapter}=source
 const w={...chapter,b:{...source.b}}
 if(!short){
  const room=fare.under49?.room50
  if(!room?.done||!valid50(room)||!validWatch51(w.a,room))return null
 }
 if(short==='west53'&&!checkCrossing53(w))return null
 const next=upgrade53(w)
 return next?JSON.parse(JSON.stringify(next)):null
}

export function deck53(w){
 const air=w.link61&&position61(w)
 if(air)return air
 const {b,p}=w
 if(p.area==='orchard')return {x:p.x,z:p.z,y:annex?.rising?.(w)??floor53(p.x,p.z,layer53(p)),yaw:p.yaw}
 if(!water(w)||p.area!=='boat'||p.z<=hinge)return deck52(w)
 // The articulated gangway connects the starboard hinge to a fixed
 // shoreline. At heading PI the shore is on the negative Z side.
 const foot=deck51({b,p:{...p,z:hinge}})
 const u=(p.z-hinge)/(lip-hinge)
 foot.x+=u*(b.x-p.x-foot.x)
 foot.z+=u*(end.z-foot.z)
 foot.y+=u*(2.1-foot.y)
 return foot
}
export function context53(w){
 const old=context52(w),orchard=water(w),canOrchard=unlocked(w)
 const extra={orchard,canOrchard,aboard:w.p.area==='boat',destination:w.to}
 if(!orchard){
  const goal=w.to==='orchard'&&!w.seated&&!w.talk?'helm':old.goal
  return {...old,...extra,goal}
 }
 const near=w.seated?'':w.p.area==='orchard'?
  stops.find(id=>layer53(w.p)===layer53(points53[id])&&distance(w.p,points53[id])<.87)||'':nearby51(w,'helm')?'helm':''
 const goal=near==='watch'?'helm':stops[stops.indexOf(near)+1]||'shelter'
 return {...old,...extra,near,goal,active:w.seated?[]:[...stops],site:false,lift:'',options:[]}
}

// Use a small graph of tested sight lines along the six switchbacks.
// The last links go into the two offices, around the wall between them.
const points=[end,...spine53.map(id=>points53[id]),points53.shelter,points53.store,
 ...['shelter','store'].map(id=>({x:points53[id].x,z:points53.street.z})),points53.watch,
 // Reach the slots between the shelves and the end of the first bench.
 {x:1463.56,z:-51.84},{x:1472.2,z:-29.33},{x:1468.05,z:-29.33}]
function sight(a,b){
 const level=layer53(a)
 if(level!==layer53(b))return false
 const span=distance(a,b),n=Math.max(1,Math.ceil(span/.024))
 let y=floor53(a.x,a.z,level)
 if(y===null)return false
 for(let i=1;i<=n;i++){
  const u=i/n,x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,next=floor53(x,z,level)
  if(next===null||Math.abs(next-y)>.016)return false
  y=next
 }
 return true
}
let links
function buildLinks(){
 links=points.map(()=>[])
 for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
  if(!sight(points[i],points[j]))continue
  const cost=distance(points[i],points[j])
  links[i].push([j,cost]);links[j].push([i,cost])
 }
}
function shoreRoute(a,b){
 if(sight(a,b))return [b]
 links??buildLinks()
 const goal=points.indexOf(b)
 if(goal<0)return null
 const cost=points.map(v=>sight(a,v)?distance(a,v):Infinity)
 const visited=new Set(),via=points.map(()=>-1)
 for(let pass=0;pass<points.length;pass++){
  let best=-1
  for(let i=0;i<cost.length;i++)if(!visited.has(i)&&Number.isFinite(cost[i])&&(best<0||cost[i]<cost[best]))best=i
  if(best<0)return null
  if(best===goal){
   const list=[]
   for(let j=goal;j>=0;j=via[j])list.unshift(points[j])
   return list
  }
  visited.add(best)
  for(const [i,d] of links[best])if(cost[i]>cost[best]+d){
   cost[i]=cost[best]+d;via[i]=best
  }
 }
 return null
}
const world=p=>p.area==='boat'?{x:quay.x-p.x,z:quay.z-p.z}:p
const deckPlan=p=>({x:quay.x-p.x,z:quay.z-p.z})
function route(w,id){
 const {p}=w,boat=p.area==='boat',onDeck=Object.hasOwn(seats51,id)
 const deckStart=boat?p:{area:'boat',...seats51.board}
 const list=[]
 if(!boat){
  const onFoot=shoreRoute(p,onDeck?end:points53[id])
  if(!onFoot)return null
  list.push(...onFoot)
 }
 if(boat||onDeck){
  // The deck obstacles do not depend on the berth. Reuse the existing
  // route finder in local coordinates, including narrow cabin doors.
  const legs=path51({p:deckStart,b:oldDock,seated:false},onDeck?id:'board')
  if(!legs)return null
  if(!boat)list.push(deckPlan(seats51.board))
  if(!onDeck&&p.z>hinge)list.push(end)
  else{
   list.push(...legs.map(deckPlan))
   if(!onDeck)list.push(end)
  }
 }
 if(boat&&!onDeck){
  const onFoot=shoreRoute(end,points53[id])
  if(!onFoot)return null
  list.push(...onFoot)
 }
 const dest=onDeck?seats51[id]:points53[id]
 return {id,path:list,orchard:true,yaw:turn(dest.yaw+(onDeck?Math.PI:0))}
}

// Sweep every centimetre at the threshold. Heading and steering remain
// in world space during the step even if the reference frame flips.
function land(p,x,z){
 const from=world(p),onBoat=p.area==='boat'
 const boat=z>end.z+1e-9
 if(boat){
  const u=quay.x-x,v=quay.z-z
  if(!passage51({b:oldDock},u,v,'boat')||!onBoat&&!clearGate(u))return false
  p.x=u;p.z=v
 }else{
  const level=layer53(p),y=floor53(x,z,level)
  if(y===null||onBoat&&!clearGate(p.x)||!onBoat&&Math.abs(y-floor53(from.x,from.z,level))>.019)return false
  p.x=x;p.z=z
 }
 if(boat!==onBoat){
  p.area=boat?'boat':'orchard'
  p.yaw=turn(p.yaw+Math.PI)
 }
 return true
}
function move(p,dx,dz,slide){
 const n=Math.ceil(Math.hypot(dx,dz)/.016)
 if(n>8000)return false
 for(let i=0;i<n;i++){
  const {x,z}=world(p)
  if(land(p,x+dx/n,z+dz/n))continue
  if(!slide)return false
  const along=dx&&land(p,x+dx/n,z)
  const across=dz&&land(p,world(p).x,z+dz/n)
  if(!along&&!across)return false
 }
 return true
}
function follow(p,walk,budget){
 while(walk.path.length){
  const t=walk.path[0],u=world(p),d=distance(u,t)
  if(d>1e-8){
   const dx=t.x-u.x,dz=t.z-u.z
   const f=Math.min(budget/d,1)
   p.yaw=turn(Math.atan2(-dx,-dz)+(p.area==='boat'?Math.PI:0))
   if(!move(p,dx*f,dz*f,false))return true
   if(f<1)return false
   budget=Math.max(0,budget-d)
  }
  walk.path.shift()
 }
 p.yaw=turn(walk.yaw+(p.area==='boat'?Math.PI:0))
 return true
}
function guide(w,q,id){
 if(!Object.hasOwn(seats51,id)&&!stops.includes(id))return false
 const plan=water(w)?route(w,id):null
 const path=water(w)?plan?.path:!w.b.dock?
  path51({p:w.p,b:{...w.b,auto:'west'},seated:w.seated},id):path52(w,id)
 if(!path)return false
 q.walk=plan||{id,path}
 q.keys={};w.pitch=-.081
 return true
}
function choose(w,target){
 w.to=target
 if(w.b.auto)assist53(w.b,target)
 return true
}
export function order53(w,q,key){
 if(typeof key!=='string'||!key)return false
 const k=key==='esc'?'escape':key
 const {b,p}=w
 if(w.talk||!unlocked(w))return order52(w,q,k)
 if(w.lift52?.ride)return false
 if(w.seated){
  if(k==='g'){
   if(!assist53(b,w.to))return false
   q.keys={};q.walk=null;return true
  }
  if(k==='t'){
   const list=destination.filter(id=>id!==b.dock)
   return choose(w,list[(list.indexOf(w.to)+1)%list.length])
  }
  if(k==='5'&&!water(w))return choose(w,'orchard')
  return order52(w,q,k)
 }
 if(k==='5'&&!water(w)){
  if(!guide(w,q,'helm'))return false
  return choose(w,'orchard')
 }
 if(!water(w)){
  if(w.to==='orchard'&&['g','h','b','i','6'].includes(k)){
   const id=({b:'board',i:'iris','6':'stern'})[k]||'helm'
   return guide(w,q,id)
  }
  return order52(w,q,k)
 }
 if(['escape','v','z','n'].includes(k))return order52(w,q,k)
 const {near,goal}=context53(w)
 if(k==='e'||k==='enter'){
  if(near!=='helm')return false
  q.walk=null;q.keys={};Object.assign(p,seats51.helm)
  w.seated=true;w.view=0;return true
 }
 const id=k==='g'?goal:({h:'helm',b:'board',i:'iris','6':'stern'})[k]||stops['1234'.indexOf(k)]
 return id?guide(w,q,id):false
}
export function walkTime53(w,q,dt){
 if(q.paused||!Number.isFinite(dt)||dt<=0)return 0
 const {p,b}=w
 if(!w.seated&&b.dock&&!water(w)){
  const chosen=w.to
  const d=walkTime52(w,q,dt)
  if(chosen==='orchard'&&unlocked(w))w.to=chosen
  return d
 }
 const input=w.talk?{}:q.keys||{},was=b.dock
 const weather=[.36+.21*Math.sin(b.time*.082),.02,.32,1,0][w.weather]
 helm53(b,dt,{weather,station61:!!w.link61,...(w.seated&&!w.link61?.t?{w:input.w,s:input.s,a:input.a,d:input.d,brake:input[' ']}:{})})
 if(water(w)&&!unlocked(w))b.dock=null
 if(b.dock&&b.dock!==was)w.to=b.dock==='west'?'home':'west'
 q.pulse=Math.max(0,(q.pulse||0)-dt*1.9)
 if(w.talk||w.seated)return 0
 const fw=+!!input.w-+!!input.s,side=+!!input.d-+!!input.a,spin=+!!input.arrowleft-+!!input.arrowright
 if(fw||side||spin)q.walk=null
 const before=deck53(w)
 if(q.walk){
  const d=dt*(p.area==='boat'?1.69:2.78)
  if(q.walk.orchard?follow(p,q.walk,d):follow51(w,q.walk.path,d))q.walk=null
 }else{
  p.yaw=turn(p.yaw+2.07*spin*dt)
  w.pitch=Math.max(-.89,Math.min(.66,w.pitch+(+!!input.arrowup-+!!input.arrowdown)*1.17*dt))
  const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
  const scale=(input.shift?4.13:1.93)*dt/(Math.hypot(side,fw)||1)
  const dx=(side*cs-fw*sn)*scale,dz=-(side*sn+fw*cs)*scale
  if(water(w)){
   const direction=p.area==='boat'?-1:1
   move(p,dx*direction,dz*direction,true)
  }else move51(w,dx,dz)
 }
 const now=deck53(w)
 return Math.hypot(now.x-before.x,now.z-before.z)
}
