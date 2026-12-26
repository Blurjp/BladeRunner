// Integrate Orchard without confusing an unfinished conversation on the
// telephone with a spoken line in the earlier Ward Seven case.
import {order53,walkTime53,context53,checkCrossing53,importWest53,upgrade53} from './pilot53.mjs'
import {dry53,validDry53,nextDry53,activeDry53,optionsDry53,advanceDry53,places53,line53} from './weight53.mjs'
import {beat52,cue52} from './crossing52.mjs'
const copy=w=>({...w,talk:false})
const here=w=>w.p.area==='orchard'
const awake=w=>!!w.talk&&here(w)
const keys=['shelter','store','graft','watch']
export const cue53=w=>awake(w)?line53(w.orchard53):cue52(w)
export const beat53=w=>awake(w)?'orchard/'+w.orchard53.at:beat52(w)
export const relief53=w=>w.orchard53?.outcome==='amend'&&!w.release53
export function caseContext53(w){
 const old=context53(w)
 if(!old.orchard||!w.x52?.done)return old
 const d=w.orchard53||dry53()
 return {...old,goal:nextDry53(d,w.x52),active:activeDry53(d,w.x52)}
}
export function validCase53(w){
 if(!w?.p||!w.b)return false
 if(w.release53!==undefined&&(w.release53!==true||w.orchard53?.outcome!=='amend'))return false
 if(w.orchard53!==undefined&&!validDry53(w.orchard53,w.x52))return false
 if(!awake(w))return checkCrossing53(w)
 const d=w.orchard53
 return !!d?.at&&w.talk===true&&checkCrossing53(copy(w))&&context53(w).near===d.place
}
export function readCase53(data){
 const fare=data?.sky28?.cross41?.fare48
 const raw=data?.west53??fare?.wren51
 if(raw?.p?.area==='orchard'&&raw.talk){
  if(!validCase53(raw))return null
  const w=importWest53(fare&&!data.west53?{sky28:{cross41:{fare48:{...fare,wren51:copy(raw)}}}}:{west53:copy(raw)})
  if(!w)return null
  w.talk=true
  return w
 }
 const w=importWest53(data)
 return w&&validCase53(w)?w:null
}
export function upgradeCase53(w){
 if(w?.p?.area==='orchard'&&w.talk)return validCase53(w)?w:null
 if(!upgrade53(w)||!validCase53(w))return null
 return w
}
function weigh(q,d,x,k){
 if(!d.zero){
  if(k!=='e'&&k!=='enter')return false
  q.mass53=12;q.retry53=false
  return advanceDry53(d,x,'tare')
 }
 if(k==='arrowleft'||k==='arrowright'){
  q.mass53=Math.max(0,Math.min(30,(q.mass53??12)+(k==='arrowleft'?-1:1)))
  return true
 }
 if(k==='a'&&q.retry53)q.mass53=18
 else if(!['e','enter'].includes(k))return false
 if(q.mass53!==18){q.retry53=true;return true}
 q.retry53=false
 return advanceDry53(d,x,'mass18')
}
export function actCase53(w,q,key){
 const k=key==='esc'?'escape':key
 const use=k==='e'||k==='enter',x=w.x52
 const stop=()=>{q.walk=null;q.keys={}}
 if(awake(w)){
  const d=w.orchard53
  if(k==='escape'){w.talk=false;stop();return true}
  if(k==='z'){w.weather=(w.weather+1)%5;return true}
  if(d.at==='weigh')return weigh(q,d,x,k)
  const options=optionsDry53(d,x)
  const i=use&&options.length===1?0:/^[1-3]$/.test(k)?+k-1:-1
  if(!options[i]||!advanceDry53(d,x,options[i][0]))return false
  if(!d.at){w.talk=false;stop()}
  return true
 }
 if(!w.talk&&!w.seated&&w.b.dock==='orchard'){
  const {near,goal,active}=caseContext53(w)
  if(use&&near&&active.includes(near)){
   const d=w.orchard53??=dry53()
   if(!d.at&&!advanceDry53(d,x,near))return false
   stop();w.talk=true;q.retry53=false;q.mass53=12
   return true
  }
  if(k==='g')return order53(w,q,goal==='helm'?'h':String(keys.indexOf(goal)+1))
 }
 return order53(w,q,k)
}
export function tickCase53(w,q,dt){
 const before=w.b.dock,relief=relief53(w)
 // Iris has the controls on the first leg after Eli stands down. A
 // passenger can still go out on deck and choose either destination.
 const down=q.keys
 if(relief&&w.seated)q.keys={}
 let step
 try{step=walkTime53(w,q,dt)}finally{q.keys=down}
 if(relief&&before!=='orchard'&&w.b.dock&&w.b.dock!=='orchard')w.release53=true
 return step
}
export const stops53={...places53,helm:'Helm',board:'Gangway',iris:'Iris Ward',stern:'Stern radio'}
