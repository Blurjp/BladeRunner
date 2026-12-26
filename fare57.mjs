import {climate57} from './weather57.mjs'
import {ticket56} from './replay56.mjs'
import {first56,inspectNight56,moveNight56} from './night56.mjs'
import {validRide55} from './inside55.mjs'
import {firstShow57,inspectShow57} from './house57.mjs'
const copy=data=>JSON.parse(JSON.stringify(data))
const parent=data=>data?.west57??data?.west56??data?.west55??data?.west54??data?.sky28?.cross41?.fare48?.wren51
export const starts57=['teach','leave','ruby','drawer','time','boots']
export const arrival57=()=>({area:'orchard',x:1534.5,z:-37.24,yaw:-Math.PI/2})
export function history57(i=0,h=null){
 if(!Number.isInteger(i)||i<0||i>=6)return null
 const ride55=ticket56([4,0,3,2,1,4][i],i%2===1,h),night56=first56()
 const plan=['audit',i%2?'room':'press',i%2?'private':'share',['repair','store','send'][Math.floor(i/2)],'vent',starts57[i]]
 for(let j=0;j<100;j++){
  const s=inspectNight56(night56,ride55)
  if(!s)throw Error('Invalid night checkpoint')
  if(s.done){
   if(s.result.ending!==starts57[i])throw Error('Incorrect ending')
   return {v:57,ride55,night56,show57:firstShow57(),weather:0,p:arrival57(),pitch:-.08,talk:false}
  }
  const ids=s.row.choices.map(([k])=>k)
  if(!moveNight56(night56,ride55,plan.find(k=>ids.includes(k))||ids[0],0))throw Error('Night route')
 }
 throw Error('Night did not finish')
}
export function readFare57(data){
 if(!data||typeof data!=='object')return null
 const host=parent(data)?data:data.world??null
 const raw=host===data?parent(host):data
 const save=raw.v===57&&host!==data
 const w={v:57,ride55:raw.ride55,night56:raw.night56,show57:raw.show57===undefined?firstShow57():raw.show57,
  p:save?raw.p:arrival57(),weather:host===data?climate57(raw.weather??0):raw.weather??0,pitch:save?raw.pitch:-.08,talk:save?raw.talk:false}
 if(![0,1,2,3,4].includes(w.weather)||!inspectShow57(w))return null
 if(save&&raw.car56!==undefined)w.car56=raw.car56
 if(host){
  if(!parent(host)||!validRide55(w.ride55,parent(host)))return null
  w.world=host
 }
 return copy(w)
}
export function exportWorld57(w){
 if(!w.world||!inspectShow57(w))return null
 const file=copy(w.world),host=parent(file)
 if(!host||!validRide55(w.ride55,host))return null
 if(host.inShow57||host.talk&&host.p?.area==='orchard'&&host.p.x>1520)host.talk=false
 delete host.inShow57
 host.weather=climate57(w.weather)
 for(const k of ['ride55','night56','show57'])host[k]=copy(w[k])
 if(!file.sky28){
  delete file.west54;delete file.west55;delete file.west56;file.west57=host
 }
 return file
}
