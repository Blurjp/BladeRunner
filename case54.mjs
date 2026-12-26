import {status61} from './windows61.mjs'
import {talking61,goodWindows61,actWindows61,flyTime61} from './cross61.mjs'
import {setReturns60,oldBerth60} from './tide53.mjs'
import {talking60,actReturn60,goodReturn60} from './manifest60.mjs'
import {status60} from './return60.mjs'
import {yardFloor59,outsideStops59,outsideLinks59} from './landings59.mjs'
import {floor58,points58,links58} from './florist58.js'
import {floor57,links57,points57} from './crown57.js'
import {goodCrown57,talking57,actCrown57,showState57,storyState58} from './crownCase57.mjs'
export {talking57,showState57}
import {floor56} from './hotel56.js'
import {linksInn56,pointsInn56,rising56,actInn56,goodInn56,rideLift56,nightState56,talking56} from './inn56.mjs'
import {extendQuay53,walkTo53,context53} from './pilot53.mjs'
import {floor54,points54,links54} from './baths54.js'
import {caseContext53,validCase53,readCase53,upgradeCase53,actCase53,tickCase53,cue53,beat53} from './case53.mjs'
import {first54,goal54,active54,valid54,replies54,move54} from './time54.mjs'
import {validRide55} from './inside55.mjs'
import {wallLine54} from './wall54.mjs'
setReturns60()
extendQuay53({floor:(x,z,f)=>f?floor56(x,z,f)??yardFloor59(x,z,f):floor54(x,z)??floor56(x,z,0)??floor57(x,z)??floor58(x,z)??yardFloor59(x,z),
 points:{...points54,...pointsInn56,...points57,...points58,...outsideStops59},links:[...links54,...linksInn56,...links57,...links58,...outsideLinks59],rising:rising56})

export const ready54=w=>!!w.orchard53?.coda
export const in54=w=>w.talk&&ready54(w)&&w.p.area==='orchard'
export const cue54=w=>talking61(w)?status61(w)?.row:talking60(w)?status60(w)?.row:talking57(w)?storyState58(w)?.row:talking56(w)?nightState56(w)?.row:in54(w)?wallLine54(w.pool54):cue53(w)
export const beat54=w=>talking61(w)||talking60(w)||talking57(w)||talking56(w)?cue54(w)?.at:in54(w)?'lark/'+w.pool54.at:beat53(w)
export function caseContext54(w){
 if(!ready54(w)||w.b.dock!=='orchard')return caseContext53(w)
 const d=w.pool54||first54()
 const coach55=!!d.done&&!d.at&&!w.talk&&!w.seated&&w.p.area==='orchard'
 return {...context53(w),goal:goal54(d),active:active54(d),coach55}
}
function resting(w){return in54(w)||talking60(w)||talking61(w)?{...w,talk:false}:w}
export function validCase54(w){
 if(!w?.p||!w.b||!validCase53(resting(w)))return false
 if(w.pool54!==undefined&&!valid54(w.pool54,w))return false
 if(w.ride55!==undefined&&(!w.pool54?.done||!validRide55(w.ride55,w)))return false
 if(!goodInn56(w)||!goodCrown57(w)||!goodReturn60(w)||!goodWindows61(w))return false
 if(talking57(w)||talking56(w)||!in54(w))return true
 return w.talk===true&&!!w.pool54?.at&&context53(w).near===w.pool54.place
}
export function upgradeCase54(w){
 if(!w?.p||!w.b)return null
 const boat=oldBerth60(w.b)
 if(boat!==w.b&&validCase54({...w,b:boat})){w.b=boat;return w}
 if(talking61(w)||talking60(w)||talking57(w))return validCase54(w)?w:null
 if(in54(w))return null
 return upgradeCase53(w)&&validCase54(w)?w:null
}
export function readCase54(data){
 if(!data||typeof data!=='object')return null
 const key=['west61','west60','west59','west58','west57','west56','west55','west54','west53','west52','west51'].find(k=>Object.hasOwn(data,k))
 const f=data.sky28?.cross41?.fare48
 const source=key?data[key]:f?.wren51
 if(!source?.p||!source.b)return null
 const talking=in54(source)||talking60(source)||talking61(source)
 const raw={...resting(source),b:oldBerth60(source.b)}
 const w=readCase53(key?{[['west54','west55','west56','west57','west58','west59','west60','west61'].includes(key)?'west53':key]:raw}:{sky28:{cross41:{fare48:{...f,wren51:raw}}}})
 if(!w)return null
 if(talking)w.talk=source.talk
 return validCase54(w)?w:null
}
export const targets54={1:'gate',2:'rosa',3:'clock',4:'lane',7:'graft',8:'shelter',9:'store',0:'watch'}
export function actCase54(w,q,key){
 const k=key==='esc'?'escape':key,use=k==='e'||k==='enter'
 const tender=actWindows61(w,q,k)
 if(tender!==null)return tender
 const transfer=actReturn60(w,q,k)
 if(transfer!==null)return transfer
 const crown=actCrown57(w,q,k)
 if(crown!==null)return crown
 const hotel=actInn56(w,q,k)
 if(hotel!==null)return hotel
 if(!ready54(w)||w.b.dock!=='orchard'||w.seated)return actCase53(w,q,k)
 const stop=()=>{q.walk=null;q.keys={}}
 const sfx=id=>{q.sfx54={id}}
 if(in54(w)){
  if(k==='escape'){stop();w.talk=false;return true}
  if(k==='z'){w.weather=(w.weather+1)%5;return true}
  const d=w.pool54
  if(d.at==='align'){
   if(k==='a'&&d.errors)d.offset=-60
   else if(!use&&!['arrowleft','arrowright'].includes(k))return false
   const a=k==='arrowleft'?'left':k==='arrowright'?'right':'match'
   if(!move54(d,w,a))return false
   sfx(a==='match'?d.matched?'match':'error':'click')
   return true
  }
  if(d.at==='knock'){
   const a=k==='1'?'tap':k==='2'?'hold':null
   if(!a||!move54(d,w,a))return false
   q.glow54=a==='tap'?.25:.74
   sfx(d.at==='knockBack'?'answer':a)
   return true
  }
  const opts=replies54(d,w)
  const choice=use&&opts.length===1?0:/^[1-3]$/.test(k)?+k-1:-1
  if(!opts[choice]||!move54(d,w,opts[choice][0]))return false
  if(!d.at){w.talk=false;stop()}
  return true
 }
 const {near,goal,active,coach55}=caseContext54(w)
 if(k==='6'&&coach55)return near!=='gate'&&walkTo53(w,q,'gate')
 if(use&&active.includes(near)){
  const d=w.pool54??=first54()
  if(!d.at&&!move54(d,w,near))return false
  if(near==='gate')sfx('coin')
  stop();w.talk=true
  return true
 }
 const id=k==='g'?goal:targets54[k]
 if(id)return walkTo53(w,q,id)
 return actCase53(w,q,k)
}
export function tickCase54(w,q,dt){
 if(rideLift56(w,q,dt))return 0
 if(q.glow54&&!q.paused)q.glow54=Math.max(0,q.glow54-dt)
 q.lamp54=!!q.glow54
 const result=tickCase53(w,q,dt)
 if(w.link61)flyTime61(w,q,dt)
 return result
}
