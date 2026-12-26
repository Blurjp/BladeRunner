import {valid50} from './room50.mjs'
import {validWatch51,line51} from './watch51.mjs'
import {firstLift52} from './gallery52.js'
import {firstExchange52,validExchange52,routed52} from './exchange52.js'
import {path52,move52,follow52,deck52,validWalk52,nearby52,nearLift52,stepWalk52,rideWalk52,callWalk52} from './walk52.mjs'
import {embark51,context51,order51,walkTime51,reachLabels51,nearby51,sky51} from './crossing51.mjs'
import {firstLong52,validLong52,advance52,firstScene52,scenes52,choices52,line52,goal52,patch52,circuit52} from './long52.mjs'
import {keyDesk52} from './operator52.mjs'

export const labels52={...reachLabels51,shop:'Night Flowers',eddie:'Eddie Bell',console:'Trunk desk',roof:'Roof lamp',car:'Lift',entrance:'West Exchange'}
const stops=['shop','eddie','console','roof']
const trim=(x,b,t)=>Math.max(b,Math.min(t,x))
export const cue52=w=>w.talk&&(w.x52?.at?line52(w.x52):line51(w.a))||null
export const beat52=w=>w.talk&&(w.x52?.at||w.a.at)
function prepare(w){
 w.lift52??=firstLift52()
 if(w.a.done){
  w.x52??=firstLong52()
  w.desk52??=firstExchange52()
 }
 return w
}
export function importWest52(data){
 if(!data||typeof data!=='object')return null
 const fare=data.sky28?.cross41?.fare48
 const short=Object.hasOwn(data,'west52')||Object.hasOwn(data,'west51')
 if(!short&&!fare)return null
 if(!short&&!Object.hasOwn(fare,'wren51'))return embark51(data)
 const w=short?(Object.hasOwn(data,'west52')?data.west52:data.west51):fare.wren51
 if(!checkCrossing52(w))return null
 if(!short){
  const room=fare.under49?.room50
  if(!room?.done||!valid50(room)||!validWatch51(w.a,room))return null
 }
 const {active,...chapter}=w
 return prepare(chapter)
}
export function checkCrossing52(w){
 if(!w||!validWalk52(w)||!w.prior?.done||!valid50(w.prior)||!validWatch51(w.a,w.prior)||
   !Number.isFinite(w.pitch)||Math.abs(w.pitch)>.95||!Number.isInteger(w.weather)||!sky51[w.weather]||
   !['west','home'].includes(w.to)||![0,1,2].includes(w.view)||typeof w.talk!=='boolean')return false
 const {a,x52:x,b,desk52:s}=w
 if(!a.met&&(w.seated||b.dock!=='home')||b.auto&&w.to!==b.auto||
    !b.auto&&!b.dock&&!w.seated||b.dock===w.to)return false
 if(x!==undefined||s!==undefined){
  if(!validLong52(x,a)||!validExchange52(s)||a.at&&x.at)return false
  if(s.mode!=='idle'&&!routed52(s)||s.record&&s.source!=='local')return false
  if(s.mode!=='idle'&&(!w.talk||x.place!=='console'))return false
  if(x.at==='patch'&&!w.talk)return false
 }
 if(w.talk&&(w.seated||w.lift52?.ride||!(x?.at?nearby52(w,x.place):a.at&&nearby51(w,a.place))))return false
 return true
}
export function context52(w){
 const old=context51(w),x=w.x52,lift=nearLift52(w)
 const west=w.b.dock==='west'&&!w.seated
 const site=w.p.area==='west'&&w.p.x>1477.45
 let {goal,near}=old
 const active=west&&x&&!w.a.at?scenes52(x):[]
 if(west&&x&&!w.a.at){
  near=active.find(k=>nearby52(w,k))||(x.at?'':near)
  goal=goal52(x)||goal
 }
 return {...old,near,goal,active,lift,site,west}
}
const disconnect=(w,q)=>{
 Object.assign(w.desk52,{record:false,mode:'idle'})
 q.focus52='wide';q.hint52=''
}
function speak(w,q,k){
 const x=w.x52
 if(x.at==='patch'){
  const event=keyDesk52(w,q,k)
  if(!event)return false
  if(event==='exit'){
   disconnect(w,q);patch52(x,false);w.talk=false;return true
  }
  const id=circuit52(x,event)
  if(!id)return true
  return advance52(x,w.a,id)
 }
 if(k==='escape'){
  disconnect(w,q);w.talk=false
  q.pulses52='';q.retry52=false;return true
 }
 if(x.at==='rooftest'){
  if(k!=='1'&&k!=='2'&&k!=='a')return false
  q.pulses52=k==='a'&&q.retry52?'112':(q.pulses52||'')+(k==='a'?'':k)
  if(q.pulses52.length<3)return true
  const ok=q.pulses52==='112'
  q.pulses52='';q.retry52=!ok
  if(!ok)return true
  return advance52(x,w.a,'roofreply')
 }
 const opts=choices52(x,w.a)
 const i=(k==='e'||k==='enter')&&opts.length===1?0:/^[1-4]$/.test(k)?+k-1:-1
 if(!opts[i]||!advance52(x,w.a,opts[i].to))return false
 if(!x.at)w.talk=false
 if(x.at==='patch'){
  disconnect(w,q)
  // Keep a successful listening patch in place across the short inserts.
  if(x.local&&w.desk52.source==='local'&&routed52(w.desk52))w.desk52.mode='listen'
  if(x.outside&&w.desk52.source==='external'&&routed52(w.desk52))w.desk52.mode='listen'
 }
 return true
}
export function order52(w,q,key){
 prepare(w)
 const k=key==='esc'?'escape':key
 const {a,b,p,x52:x}=w
 const halt=()=>{q.keys={};q.walk=null}
 if(w.talk&&x?.at){
  if(k==='z')return order51(w,q,k)
  const changed=speak(w,q,k)
  if(changed&&!w.talk)halt()
  return changed
 }
 if(!w.talk&&!w.seated&&x?.at&&(k==='e'||k==='enter')&&b.dock!=='west'&&context51(w).near!=='helm')return false
 if(w.talk||w.seated||b.dock!=='west'||['escape','v','z','n'].includes(k)){
  const changed=order51(w,q,k)
  if(changed)prepare(w)
  return changed
 }
 if(w.lift52.ride)return false
 const {near,goal,lift,active}=context52(w)
 if(k==='e'||k==='enter'){
  if(near&&active.includes(near)){
   if(!x.at){
    const scene=firstScene52(x,near)
    if(scene==='patch'){if(!patch52(x,true))return false;disconnect(w,q)}
    else if(!advance52(x,a,scene))return false
   }
   halt();w.talk=true;q.pulses52='';q.retry52=false
   return true
  }
  if(lift==='landing'){halt();return callWalk52(w)}
  if(x?.at&&near!=='helm')return false
  return order51(w,q,k)
 }
 if(lift==='car'&&['7','8','9'].includes(k)){
  halt()
  return rideWalk52(w,+k-7)
 }
 const target=k==='g'?goal:k==='u'?'car':x&&/^[1-4]$/.test(k)?stops[+k-1]:
   k==='6'&&a.window&&!a.echo?'stern':k==='h'?'helm':k==='b'&&p.area==='boat'?'board':
   !x?({'1':'bed','2':'clock','3':'locker','4':'window','5':'phone',i:'iris'})[k]:null
 if(!target||!Object.hasOwn(labels52,target))return false
 const path=path52(w,target)
 if(!path)return false
 halt();w.pitch=-.081;q.walk={id:target,path}
 return true
}
export function walkTime52(w,q,dt){
 prepare(w)
 if(q.paused||dt<=0)return 0
 const {p,b}=w
 if(b.dock!=='west'||w.seated)return walkTime51(w,q,dt)
 // Helm hydraulics, waves and weather continue even when ashore.
 const save=q.walk,keys=q.keys
 q.walk=null;q.keys={}
 walkTime51(w,q,dt)
 q.walk=save;q.keys=keys
 if(w.talk)return 0
 stepWalk52(w,dt)
 const fw=+!!keys.w-+!!keys.s,side=+!!keys.d-+!!keys.a,yaw=+!!keys.arrowleft-+!!keys.arrowright
 if(fw||side||yaw)q.walk=null
 const from=deck52(w)
 if(q.walk){
  if(follow52(w,q.walk.path,dt*(p.area==='boat'?1.69:2.78)))q.walk=null
 }else{
  const angle=p.yaw+2.07*yaw*dt
  p.yaw=Math.atan2(Math.sin(angle),Math.cos(angle))
  w.pitch=trim(w.pitch+(+!!keys.arrowup-+!!keys.arrowdown)*1.17*dt,-.89,.66)
  if(fw||side){
   const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),m=(keys.shift?4.13:1.93)*dt/(Math.hypot(side,fw)||1)
   move52(w,(side*cs-fw*sn)*m,-(side*sn+fw*cs)*m)
  }
 }
 const to=deck52(w)
 return Math.hypot(to.x-from.x,to.z-from.z)
}
