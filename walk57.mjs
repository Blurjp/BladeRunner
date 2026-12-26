// Public geometry is shared with the Wren map. Only local positions
// between the last lamp at the Merrow and the Crown are accepted here.
import {points56,links56,floor56} from './hotel56.js'
import {points57,links57,floor57} from './crown57.js'
import {liftPose56,timing56} from './car56.mjs'
import {advanceShow57,inspectShow57} from './house57.mjs'
import {arc58,advanceArc58} from './delivery58.mjs'
import {arc59,advanceArc59,sound59,places59 as locations57,floors59 as leadFloor57} from './outside59.mjs'
import {yardLinks59,yardFloor59,yardStops59,outsideLift59,leaveCradle59,elevator59,routeLeg59,labelRoute59} from './landings59.mjs'
import {points58,links58,floor58} from './florist58.js'
const localStory=w=>w?.v===59?arc59(w):w?.v===58?arc58(w):inspectShow57(w)
const advanceLocal=(w,k)=>w.v===59?advanceArc59(w,k,w.weather):w.v===58?advanceArc58(w,k,w.weather):advanceShow57(w,k)
export const walkable57=(x,z,f=0)=>floor56(x,z,f)??yardFloor59(x,z,f)??(f===0?floor57(x,z)??floor58(x,z):null)
export const stops57={...points57,...points56,...points58,...yardStops59}
export const level57=w=>w.p.level56??0
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const yaw=t=>Math.atan2(Math.sin(t),Math.cos(t))
export const pose57=w=>liftPose56(w)
export function near57(w){
 const f=level57(w)
 return Object.keys(stops57).find(k=>(elevator59(k)||f===leadFloor57[k])&&gap(stops57[k],w.p)<.84)||''
}
export function validLocal57(w){
 const p=w?.p,s=localStory(w)
 if(!p||p.area!=='orchard'||typeof w.talk!=='boolean'||!s||!Number.isFinite(p.x)||!Number.isFinite(p.z)||!Number.isFinite(p.yaw)||Math.abs(p.yaw)>Math.PI+1e-7||
    !Number.isFinite(w.pitch)||w.pitch<-.76||w.pitch>.58||![0,1,2].includes(level57(w))||walkable57(p.x,p.z,level57(w))===null)return false
 if(w.talk&&(!s.row||s.row.walk||s.row.place!==near57(w)))return false
 if(w.car56!==undefined){
  const car=w.car56
  if(!car||Object.keys(car).length!==3||w.talk||gap(p,outsideLift59(p)?stops57.cradle:stops57.lift)>.00001||car.from!==level57(w)||
    ![0,1,2].includes(car.to)||car.from===car.to||!Number.isFinite(car.time)||car.time<0||car.time>=timing56(car.from,car.to))return false
 }
 return true
}
const graphs=new Map()
function clear(a,b,f){
 const n=Math.max(1,Math.ceil(gap(a,b)/.027))
 for(let j=0;j<=n;j++)if(walkable57(a.x+(b.x-a.x)*j/n,a.z+(b.z-a.z)*j/n,f)===null)return false
 return true
}
function graph(f){
 if(graphs.has(f))return graphs.get(f)
 const list=links56.filter(v=>v.level===f)
 list.push(...yardLinks59.filter(v=>(v.level??0)===f))
 if(!f)list.push(...links57,...links58)
 const edges=list.map(()=>[])
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  if(!clear(list[i],list[j],f))continue
  const d=gap(list[i],list[j])
  edges[i].push([j,d]);edges[j].push([i,d])
 }
 const base={list,edges}
 graphs.set(f,base);return base
}
export function path57(start,target,f=0){
 if(!target||!start)return null
 if(clear(start,target,f))return [target]
 const {list,edges}=graph(f)
 const cost=list.map(p=>clear(start,p,f)?gap(start,p):Infinity)
 const seen=new Set(),via=list.map(()=>-1)
 let chosen=-1,min=Infinity
 for(;;){
  let j=-1
  for(let i=0;i<list.length;i++)if(!seen.has(i)&&Number.isFinite(cost[i])&&(j<0||cost[i]<cost[j]))j=i
  if(j<0||cost[j]>=min)break
  seen.add(j)
  const d=gap(list[j],target)
  if(cost[j]+d<min&&clear(list[j],target,f)){min=cost[j]+d;chosen=j}
  for(const [k,dist] of edges[j])if(cost[k]>cost[j]+dist){cost[k]=cost[j]+dist;via[k]=j}
 }
 if(chosen===-1)return null
 const route=[target]
 for(let j=chosen;j>=0;j=via[j])route.unshift(list[j])
 return route
}
export function route57(w,q,id){
 if(w.talk||w.car56||!Object.hasOwn(stops57,id)&&id!=='exit')return false
 const f=level57(w)
 if(id!=='exit')id=routeLeg59(w.p,id)
 const end=id==='exit'?(outsideLift59(w.p)?leaveCradle59:{x:1534.5,z:-45.7,yaw:Math.PI/2}):stops57[id]
 const path=path57(w.p,end,f)
 if(!path)return false
 q.keys={};q.walk={id,path};w.pitch=-.08
 return true
}
function sweep(p,dx,dz,slide){
 const n=Math.ceil(Math.hypot(dx,dz)/.018),f=p.level56??0
 for(let i=0;i<n;i++){
  const x=p.x+dx/n,z=p.z+dz/n
  if(walkable57(x,z,f)!==null){p.x=x;p.z=z;continue}
  if(!slide)return false
  if(dx&&walkable57(x,p.z,f)!==null)p.x=x
  if(dz&&walkable57(p.x,z,f)!==null)p.z=z
 }
 return true
}
export function steer57(w,q,dt){
 if(q.paused||!Number.isFinite(dt)||dt<=0||w.talk)return 0
 dt=Math.min(.13,dt)
 const p=w.p,oldX=p.x,oldZ=p.z
 if(w.car56){
  const c=w.car56
  c.time+=dt
  if(c.time>=timing56(c.from,c.to)){
   p.level56=c.to;delete w.car56;q.sound='arrive';q.keys={};q.dirty=true
  }
  return 0
 }
 const held=q.keys,fw=+!!held.w-+!!held.s,side=+!!held.d-+!!held.a,spin=+!!held.arrowleft-+!!held.arrowright
 if(fw||side||spin)q.walk=null
 if(q.walk){
  let budget=3.45*dt
  while(q.walk?.path.length){
   const target=q.walk.path[0],d=gap(p,target)
   if(d>.00001){
    const dx=target.x-p.x,dz=target.z-p.z,u=Math.min(1,budget/d)
    const angle=yaw(Math.atan2(-dx,-dz)-p.yaw)
    p.yaw=yaw(p.yaw+angle*Math.min(1,dt*11))
    if(!sweep(p,dx*u,dz*u,false)){q.walk=null;break}
    if(u<1)break
    budget-=d
   }
   q.walk.path.shift()
   if(!q.walk.path.length){p.yaw=target.yaw||0;q.walk=null;q.dirty=true}
  }
 }else{
  p.yaw=yaw(p.yaw+spin*dt*2.04)
  w.pitch=Math.max(-.76,Math.min(.58,w.pitch+dt*1.08*(+!!held.arrowup-+!!held.arrowdown)))
  const speed=dt*(held.shift?4.4:2.07)/(Math.hypot(side,fw)||1),sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
  sweep(p,(side*cs-fw*sn)*speed,(-fw*cs-side*sn)*speed,true)
 }
 return Math.hypot(p.x-oldX,p.z-oldZ)/dt
}
export function actLocal57(w,q,k){
 if(q.paused||w.car56)return false
 if(k==='z'){w.weather=(w.weather+1)%5;return true}
 if(k==='escape'){w.talk=false;q.keys={};q.walk=null;return true}
 const s=localStory(w),row=s.row,near=near57(w),f=level57(w),use=k==='e'||k==='enter'
 if(w.talk){
  if(!row||row.walk)return false
  const i=use&&row.choices.length===1?0:/^[123]$/.test(k)?Number(k)-1:-1
  if(!row.choices[i]||!advanceLocal(w,row.choices[i][0]))return false
  const next=localStory(w)
  if(next.done||next.row.walk)w.talk=false
  q.sound=sound59(s,next)||q.sound
  return true
 }
 if(elevator59(near)&&/^[789]$/.test(k)){
  const to=Number(k)-7
  if(to===f)return false
  q.keys={};q.walk=null
  Object.assign(w.p,{x:stops57[near].x,z:stops57[near].z,yaw:Math.PI})
  w.car56={from:f,to,time:0};q.sound='depart'
  return true
 }
 if(use&&elevator59(near))return route57(w,q,'exit')
 if(use&&s.targets.includes(near)){
  if(row.walk&&!advanceLocal(w,near))return false
  q.keys={};q.walk=null;w.talk=true;q.sound='catch'
  return true
 }
 const id=({g:s.targets[0],j:s.targets[1],u:outsideLift59(w.p)?'cradle':'lift',h:'cradle',y:'alley',r:'shed',i:'bell',n:'pane',f:'florist',c:'cold',t:'cloak','1':'boxoffice','2':'stage','3':'booth','4':'desk','5':'press','6':'room'})[k]
 return id?route57(w,q,id):false
}
export function guide57(s,f=0,p=null){
 if(s.done)return s.book.at(-1)
 const objective=s.targets.map(p=>locations57[p]).join(' or ')
 const levels=s.targets.map(p=>leadFloor57[p])
 return (s.row.walk?'Go to ':'Continue at ')+objective+'.'+(labelRoute59(s,p)||(levels.includes(f)?'':' Take the lift to '+['reception','the first floor','the second floor'][levels[0]]+'.'))
}
