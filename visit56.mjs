import {inspect55,validRide55} from './inside55.mjs'
import {first56,inspectNight56,moveNight56,floors56,names56} from './night56.mjs'
import {ticket56} from './replay56.mjs'
import {timing56,liftPose56} from './car56.mjs'
const duplicate56=s=>JSON.parse(JSON.stringify(s))
const merrowParent=data=>data?.west56??data?.west55??data?.west54??data?.sky28?.cross41?.fare48?.wren51
const weatherOK56=x=>Number.isInteger(x)&&x>=0&&x<=4
export const arrivals56=[
 ['The last fitting','A shoe came back from Lowmere without its owner.'],
 ['First run','Ruby found something beneath a bench.'],
 ['The reading room','A bell rang at the old home after midnight.'],
 ['The little table','June and Beth stayed past closing time.'],
 ['Halfway up','Two people met on the pool steps.']
]
export function begin56(index,alt=false,weather=0){
 return {v:56,ride55:ticket56(index,alt),night56:first56(),weather,floor:0,mode:'floor',car:null}
}
export function resume56(input){
 if(!input||typeof input!=='object'||Array.isArray(input))return null
 const world=merrowParent(input)?input:input.world||null
 const parent=merrowParent(world)
 const data=world===input?parent:input
 if(!data||!inspect55(data.ride55)?.ending||world&&(!parent||!validRide55(data.ride55,parent)))return null
 const expanded=data.v===56&&world!==input
 const night56=data.night56===undefined?first56():data.night56
 const s=inspectNight56(night56,data.ride55)
 if(!s)return null
 const d={v:56,ride55:duplicate56(data.ride55),night56:duplicate56(night56),weather:data.weather??0,
  floor:expanded?data.floor:s.row&&!s.row.walk?floors56.indexOf(s.row.place):0,
  mode:expanded?data.mode:'floor',car:expanded?data.car:null}
 if(!weatherOK56(d.weather)||![0,1,2].includes(d.floor)||!['floor','lift','talk'].includes(d.mode))return null
 if(d.mode==='talk'&&(!s.row||s.row.walk||s.row.place!==floors56[d.floor]))return null
 if(d.car!==null){
  const c=d.car
  if(!c||d.mode!=='lift'||c.from!==d.floor||c.to===c.from||![0,1,2].includes(c.to)||
     !Number.isFinite(c.time)||c.time<0||c.time>=timing56(c.from,c.to)||Object.keys(c).length!==3)return null
  d.car=duplicate56(c)
 }
 if(world)d.world=duplicate56(world)
 return d
}
export function hotelWorld56(d){
 if(!d.world||!inspectNight56(d.night56,d.ride55))return null
 const data=duplicate56(d.world),w=merrowParent(data)
 if(!w||!validRide55(d.ride55,w))return null
 // Preserve the parent's physical location and unrelated conversations.
 // A hotel conversation resumes from its new prompt, wherever the player parked.
 if(w.talk&&w.p?.area==='orchard'&&w.p.x>1520&&w.p.z< -39.2)w.talk=false
 w.ride55=duplicate56(d.ride55)
 w.night56=duplicate56(d.night56)
 w.weather=d.weather
 if(data.west54||data.west55){
  delete data.west54;delete data.west55;data.west56=w
 }
 return data
}
export function poseVisit56(d){
 return liftPose56({p:{level56:d.floor},car56:d.car})
}
export function advanceVisit56(d,seconds){
 if(!d.car||seconds<=0||!Number.isFinite(seconds))return false
 d.car.time+=seconds
 if(d.car.time>=timing56(d.car.from,d.car.to)){
  d.floor=d.car.to;d.car=null
  return true
 }
 return false
}
export function visit56(d,key){
 if(!d||d.car)return false
 const place=floors56[d.floor],s=inspectNight56(d.night56,d.ride55)
 if(!s)return false
 if(key==='weather'){d.weather=(d.weather+1)%5;return true}
 if(d.mode==='talk'){
  if(key==='back'){d.mode='floor';return true}
  if(!moveNight56(d.night56,d.ride55,key,d.weather))return false
  const next=inspectNight56(d.night56,d.ride55)
  if(!next.row||next.row.walk)d.mode='floor'
  return true
 }
 if(d.mode==='lift'){
  if(key==='exit'||key==='back'){d.mode='floor';return true}
  const to=floors56.indexOf(key)
  if(to<0||to===d.floor)return false
  d.car={from:d.floor,to,time:0}
  return true
 }
 if(key==='lift'){d.mode='lift';return true}
 if(key==='enter'&&s.targets.includes(place)){
  if(s.row.walk&&!moveNight56(d.night56,d.ride55,place,d.weather))return false
  d.mode='talk'
  return true
 }
 return false
}
export function objective56(s){
 if(s.done)return s.book.at(-1)
 const targets=s.targets.map(k=>names56[k]).join(' or ')
 return (s.row.walk?'Investigate ':'Resume at ')+targets+'.'
}
