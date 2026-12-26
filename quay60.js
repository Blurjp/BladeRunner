import {Vector3} from 'three'
import {makeMartin60,martinViews60} from './martin60.js'
import {makeScope60,scopeView60} from './scope60.js'
import {makeReturns60,returnViews60,clerk60} from './returns60.js'
import {status60} from './return60.mjs'
import {expression58} from './speech58.mjs'
import {makeYardSound59} from './yardSound59.mjs'
import {climate57} from './weather57.mjs'

// The boat, the pier and the office stay in the same scene. Only the
// stereo viewer is optically isolated from atmospheric fog.
export function quay60(root){
 const office=makeReturns60(),martin=makeMartin60(),voice=expression58()
 const guest=new Vector3(clerk60.x+.1,clerk60.y+1.63,clerk60.z+2)
 const views=Object.fromEntries(Object.entries(martinViews60).map(([k,v])=>
  [k,v.map((a,i)=>i===6?a:a+clerk60['xyz'[i%3]])]))
 martin.root.position.set(clerk60.x,clerk60.y,clerk60.z)
 martin.root.rotation.y=clerk60.yaw
 root.add(office.root,martin.root)
 let scope,context,audio,old,stamp='',state
 function step(t,dt,w,q,mark,aspect){
  const d=w.return60
  const match=d?[d.log.length,d.dial,d.miss].join('/'):''
  if(d!==old||match!==stamp){
   old=d;stamp=match;state=d?status60(w):null
  }
  const line=w.inReturn60?q.line52:null
  const taking=line?.shot==='scope'
  const narrow=aspect<1.06
  const weather=climate57(w.weather)
  office.root.visible=w.b.x>1210
  martin.root.visible=office.root.visible&&mark.x>1410&&mark.x<1502
  if(office.root.visible)office.step(t,{weather,settled:!!state?.settled,open:!!state?.open,paid:!!state?.paid,
   call:state?.call,ink:state?.ink,skip:!!state?.skip})
  const mouth=voice(line,t)
  if(martin.root.visible)martin.step(t,{dt,line:line?.place==='counter'?line:null,
   look:line?.place==='counter'?mark:guest,mouth:line?.actor===91?mouth:null,speaking:line?.actor===91&&!!mouth})
  if(taking&&!scope){scope=makeScope60();root.add(scope.root)}
  if(scope)scope.root.visible=taking
  if(context!==q.bus?.ctx){audio?.dispose();audio=null;context=q.bus?.ctx}
  if(!q.mute&&!q.paused&&context?.state==='running'&&(taking||line&&w.p.area==='west'&&w.p.x<1453.42)){
   audio??=makeYardSound59(q.bus)
   if(audio.enable(true)){
    audio.step({weather,place:'yard',moving:false,level:0})
    if(q.sfx60)audio.play(q.sfx60)
   }
  }else audio?.enable(false)
  q.sfx60=''
  if(!line)return null
  if(taking){
   scope.step(t,{weather:state?.sky??weather,offset:state?.offset??-2,index:state?.index??0,aligned:!!state?.aligned,flash:q.pulse>.8,narrow})
   return {name:'Wren / viewer',view:scopeView60(narrow),fixed:true}
  }
  const view=views[line.shot]||returnViews60[line.shot]
  if(view)return {name:'Returns / '+line.shot,view,move:.018}
  return null
 }
 function light(w,q,key,rim){
  if(!w.inReturn60||q.line52?.place!=='counter')return false
  const {x,y,z}=clerk60
  key.position.set(x-.64,y+1.96,z+.84);key.intensity=1.7;key.color.set(0xffdcac)
  rim.position.set(x+.66,y+1.85,z-.62);rim.intensity=2.3;rim.color.set(0x73cedd)
  return true
 }
 return {step,light,dispose(){for(const x of [office,martin,scope,audio])x?.dispose()}}
}
