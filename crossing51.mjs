import {valid50} from './room50.mjs'
import {validWatch51,firstWatch51,choose51,places51,signalZone51,replies51} from './watch51.mjs'
import {firstTide51,assist51,helm51} from './tide51.mjs'
import {seats51} from './ferry51.js'
import {stops51} from './pier51.js'
import {validWalk51,path51,deck51,follow51,move51} from './walk51.mjs'
// Standalone controller for a separate Wren save. A completed Room Tone
// record may be imported. It is never altered or written back to the file.
export const presets51=[
 ['The count','Mika Frost · File the recording at court.','court','mika',true],
 ['First watch','Tomas Vega · Withdraw the master.','withdraw','tomas',true],
 ['The long way','Tomas Vega · Bring Nine around.','boat','tomas',false]
]
export const reachLabels51={home:'Lock steps',west:'West Pier',helm:'Helm',board:'Gangway',stern:'Stern radio',iris:'Iris Ward',ward:'Ward doors',bed:'Bed 7',clock:'Time clock',locker:'Crew locker',window:'Lamp window',phone:'Ward phone'}
export const sky51=['Sea rain','Mist','Snow','Squall','Clear night']
const turn=x=>Math.atan2(Math.sin(x),Math.cos(x))
const clip=(x,l,h)=>Math.max(l,Math.min(h,x))
const shortcuts={'1':'bed','2':'clock','3':'locker','4':'window','5':'phone','6':'stern',i:'iris',h:'helm',b:'board'}
export function embark51(choice=0){
 let prior
 if(Number.isInteger(choice)&&presets51[choice]){
  const [,,verdict,guide,spoon]=presets51[choice]
  prior={verdict,guide,spoon,done:true,visited:'3156',fixed:4,place:'hunt',at:'hunt',offset:5,mix:'both',
   promise:choice===1?'honest':'tell',choice:guide==='mika'?'bell':'drain'}
 }else prior=choice?.sky28?.cross41?.fare48?.under49?.room50
 if(!prior?.done||!valid50(prior))return null
 return {prior,b:firstTide51(),p:{area:'home',x:2.9,z:6,yaw:0},a:firstWatch51(prior),seated:false,weather:0,view:0,to:'west',talk:false,pitch:-.081}
}
// Take just the current Wren progress from a full game. A damaged
// in-progress save must not silently rewind the player to Last Lock.
export function importWest51(data){
 if(!data||typeof data!=='object')return null
 const fare=data.sky28?.cross41?.fare48
 if(Object.hasOwn(data,'west51'))return checkCrossing51(data.west51)?data.west51:null
 if(!fare)return null
 if(!Object.hasOwn(fare,'wren51'))return embark51(data)
 const w=fare.wren51,room=fare.under49?.room50
 if(!checkCrossing51(w)||!room?.done||!valid50(room)||!validWatch51(w.a,room))return null
 const {active,...chapter}=w
 return chapter
}
export function nearby51(w,id){
 const p=w.p,boat=Object.hasOwn(seats51,id),loc=boat?seats51[id]:Object.hasOwn(stops51,id)?stops51[id]:id==='home'?{x:2.9,z:6}:null
 return !!loc&&p.area===(boat?'boat':id==='home'?'home':'west')&&Math.hypot(loc.x-p.x,loc.z-p.z)<(id==='home'?1.5:.87)
}
export function checkCrossing51(w){
 if(!w||!validWalk51(w)||!w.prior?.done||!valid50(w.prior)||!validWatch51(w.a,w.prior)||
    !Number.isFinite(w.pitch)||Math.abs(w.pitch)>.95||!Number.isInteger(w.weather)||!sky51[w.weather]||
    !['west','home'].includes(w.to)||![0,1,2].includes(w.view)||typeof w.talk!=='boolean')return false
 if(w.talk&&(!w.a.at||w.seated||!nearby51(w,w.a.place)))return false
 if(!w.a.met&&(w.seated||w.b.dock!=='home')||w.b.auto&&w.to!==w.b.auto||
    !w.b.auto&&!w.b.dock&&!w.seated||w.b.dock===w.to)return false
 return true
}
export function context51(w){
 const {a,b,p,seated}=w
 const active=places51(a).filter(id=>!(id==='iris'&&a.met&&b.dock==='home'&&!a.at))
 const near=seated?'':active.find(id=>nearby51(w,id))||(a.met&&nearby51(w,'helm')?'helm':'')
 let goal='helm'
 if(!a.met)goal='iris'
 else if(a.at&&['iris','stern'].includes(a.place))goal=a.place
 else if(a.done){
  if(!a.echo&&a.window)goal='stern'
  else if(!a.home&&b.dock==='home')goal='home'
 }else if(!b.dock&&!a.call&&!a.at)goal='iris'
 else if(b.dock==='west')goal=active[0]||'helm'
 const signal=a.met&&!a.done&&!a.at&&a.light<2&&signalZone51(b.x)
 const options=Object.keys(shortcuts).filter(k=>{
  const id=shortcuts[k]
  if(id===goal||near===id||!a.met||seated)return false
  if(id==='helm')return true
  if(id==='board')return !!b.dock&&p.area==='boat'
  return active.includes(id)&&(!Object.hasOwn(stops51,id)||b.dock==='west')
 }).map(k=>[k,reachLabels51[shortcuts[k]]])
 return {goal,near,options,signal}
}
export function order51(w,q,key){
 const {a,b,p}=w,{near,goal,signal}=context51(w),use=key==='e'||key==='enter'
 const halt=()=>{q.keys={};q.walk=null}
 if(key==='escape'){
  if(w.talk){w.talk=false;halt()}
  else if(q.walk)halt()
  else return false
 }else if(key==='z')w.weather=(w.weather+1)%sky51.length
 else if(w.talk){
  const opts=replies51(a),idx=use&&opts.length===1?0:/^[1-4]$/.test(key)?+key-1:-1
  let cmd=opts[idx]?.to
  if(a.at==='stamp')cmd=({arrowleft:'less',arrowright:'more',a:'solve'})[key]||cmd
  if(a.at==='window'&&key==='j')cmd='lamp'
  if(!cmd||!choose51(a,cmd))return false
  if(cmd==='lamp')q.pulse=1
  if(!a.at){w.talk=false;halt()}
 }else if(key==='v')w.view=w.view===1?0:1
 else if(key==='j'&&signal){
  if(!choose51(a,'lamp'))return false
  q.pulse=1
 }else if(key==='n')b.lights=!b.lights
 else if(w.seated){
  if(key==='c')w.view=w.view===2?0:2
  else if(key==='g'){assist51(b,w.to);halt()}
  else if(key==='t'&&!b.dock){w.to=w.to==='west'?'home':'west';if(b.auto)assist51(b,w.to)}
  else if(use&&(b.auto||b.dock)){halt();w.seated=false;w.view=0;p.yaw=Math.PI/2}
  else return false
 }else if(use&&near){
  halt()
  if(near==='helm'){Object.assign(p,seats51.helm);w.seated=true;w.view=0}
  else{
   if(!a.at&&!choose51(a,near))return false
   w.talk=true
  }
 }else{
  const id=key==='g'?goal:shortcuts[key]
  if(!id||!Object.hasOwn(reachLabels51,id))return false
  const path=path51(w,id)
  if(!path)return false
  halt();w.pitch=-.081;q.walk={id,path}
 }
 return true
}
export function walkTime51(w,q,dt){
 const {p,b,a}=w,input=w.talk?{}:q.keys
 const wet=[.36+.21*Math.sin(b.time*.082),.02,.32,1,0][w.weather]
 helm51(b,dt,{weather:wet,...(w.seated?{w:input.w,s:input.s,a:input.a,d:input.d,brake:input[' ']}:{})})
 if(b.dock)w.to=b.dock==='west'?'home':'west'
 let feet=0
 if(!w.talk&&!w.seated&&dt>0){
  const fwd=+!!input.w-+!!input.s,side=+!!input.d-+!!input.a,yaw=+!!input.arrowleft-+!!input.arrowright
  if(fwd||side||yaw)q.walk=null
  const was=deck51(w)
  if(q.walk){
   if(follow51(w,q.walk.path,dt*(p.area==='boat'?1.69:2.61)))q.walk=null
  }else{
   p.yaw=turn(p.yaw+2.07*yaw*dt)
   w.pitch=clip(w.pitch+(+!!input.arrowup-+!!input.arrowdown)*1.17*dt,-.89,.66)
   const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
   const m=(input.shift?4:1.93)*dt/(Math.hypot(side,fwd)||1)
   move51(w,(side*cs-fwd*sn)*m,-(side*sn+fwd*cs)*m)
  }
  const now=deck51(w)
  feet=Math.hypot(now.x-was.x,now.z-was.z)
 }
 q.pulse=Math.max(0,(q.pulse||0)-dt*1.9)
 return feet
}
