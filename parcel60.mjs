// Keep the unrelated campaign fields out of the live Wren object. A
// standalone ticket never acquires permission to replace a campaign save.
import {readCase54} from './case54.mjs'
import {history55} from './inside55.mjs'
import {readFare59,exportWorld59} from './fare59.mjs'
import {validLocal57} from './walk57.mjs'
import {climate57} from './weather57.mjs'

const copy=x=>JSON.parse(JSON.stringify(x))
const vessel=o=>o?.sky28?.cross41?.fare48?.wren51
const journal=o=>Object.keys(o).filter(k=>/^west\d+$/.test(k))
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

export function unpack60(data,histories=[]){
 if(!data||typeof data!=='object'||Array.isArray(data))return null
 const originals=journal(data)
 if(originals.length>1||originals.length&&data.sky28)return null
 let source=data,local=null
 if(data.v===59&&!data.sky28&&!originals.length){
  local=readFare59(data)
  if(!local||!validLocal57(local))return null
  if(local.world)source=exportWorld59(local)
  else{
   // A V59 chapter export omits the rest of the city. Recreate only
   // the exact baths history that the coach log actually requires.
   const baths=histories.find(w=>same(history55(w),local.ride55.h))
   if(!baths)return null
   source={west59:copy(baths)}
  }
  if(!source)return null
  const w=source.west59||vessel(source)
  if(!w||w.b?.dock!=='orchard'||w.return60||w.windows61)return null
  for(const k of ['p','pitch','talk','car56','ride55','night56','show57','delivery58','outside59']){
   if(local[k]===undefined)delete w[k]
   else w[k]=copy(local[k])
  }
  w.weather=climate57(local.weather)
  w.seated=false
  if(w.talk)w.inShow57=true
  else delete w.inShow57
 }
 const w=readCase54(source)
 if(!w||w.campaign60!==undefined)return null
 const host=vessel(source)
 const parent=host?.active===true&&!journal(source).length?source:null
 return {w,parent}
}

export function campaign60(w,parent){
 const prev=vessel(parent)
 if(!w||!prev?.active||journal(parent).length||!same(w.prior,prev.prior))return null
 const world=copy(parent)
 world.sky28.cross41.fare48.wren51={...copy(w),active:true}
 return readCase54(world)?world:null
}
