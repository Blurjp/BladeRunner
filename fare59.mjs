import {history58,readFare58,exportWorld58,starts58} from './fare58.mjs'
import {arc58,advanceArc58} from './delivery58.mjs'
import {arc59} from './outside59.mjs'
export {starts58 as starts59}
export const arrival59=()=>({area:'orchard',x:1519.64,z:-37.26,yaw:.072})
export function history59(i=0,h=null){
 const w=history58(i,h)
 if(!w)return null
 const select=[['laugh','ankles','box'][i%3],i%2?'cloak':'cold',i===3?'wait':'blot','west',
  i%2?'press':'room',...(i%3===1?['leave']:[]),i===1?'admit':'stand',
  ['sign','one','audit','one','sign','audit'][i],['white','bare','red'][i%3],i%2?'ring':'exact']
 for(let n=0;n<144;n++){
  const s=arc58(w)
  if(s.done)return {...w,v:59,p:arrival59(),weather:[0,1,3,2,4,0][i]}
  const ids=s.row.choices.map(([id])=>id)
  if(!advanceArc58(w,select.find(id=>ids.includes(id))||ids[0],0))break
 }
 throw Error('Invalid Morning Delivery checkpoint')
}
function normalize(data){
 if(!data||typeof data!=='object'||!Object.hasOwn(data,'west59'))return data
 if(Object.keys(data).some(k=>/^west\d+$/.test(k)&&k!=='west59'))return null
 const {west59,...rest}=data
 return west59?{...rest,west58:west59}:null
}
export function readFare59(data){
 const d=normalize(data)
 if(!d)return null
 const local=[57,58,59].includes(d.v)
 const raw=local?{...d,v:d.v===59?58:d.v}:d
 if(local&&d.world){
  raw.world=normalize(d.world)
  if(!raw.world)return null
 }
 const w=readFare58(raw)
 if(!w)return null
 const event=(raw.west58??raw.west57??raw.sky28?.cross41?.fare48?.wren51??raw).outside59
 if(event!==undefined)w.outside59=structuredClone(event)
 const s=arc59(w)
 if(!s)return null
 if(!local&&s.v===59)w.p=arrival59()
 w.v=59
 return w
}
export function exportWorld59(w){
 if(!arc59(w))return null
 const world=exportWorld58(w),west=world?.west58??world?.sky28?.cross41?.fare48?.wren51
 if(!west)return null
 if(w.outside59)west.outside59=structuredClone(w.outside59)
 else delete west.outside59
 if(!world.sky28){
  world.west59=west
  delete world.west58
 }
 return world
}
