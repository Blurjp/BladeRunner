import {history57,readFare57,exportWorld57,starts57} from './fare57.mjs'
import {inspectShow57,advanceShow57} from './house57.mjs'
import {arc58} from './delivery58.mjs'
export {starts57 as starts58}
export const arrival58=()=>({area:'orchard',x:1538.38,z:-37.12,yaw:-.39})
const copy=o=>JSON.parse(JSON.stringify(o))
export function history58(i=0,h=null){
 const w=history57(i,h)
 if(!w)return null
 const plan=[i%2?'slip':'ask',i%2?'booth':'stage',i%3===2?'black':'work',
  ...(i===2?['left','right','stop']:i===4?['middle','right','stop']:['middle','left','right']),
  i===1||i===4?'proof':'tell',i===4?'own':'defer',i%3===2?'carry':'choice',
  ['paired','separate','empty','empty','separate','empty'][i]]
 for(let n=0;n<108;n++){
  const s=inspectShow57(w)
  if(s.done)return {...w,v:58,p:arrival58()}
  const keys=s.row.choices.map(([k])=>k)
  if(!advanceShow57(w,plan.find(k=>keys.includes(k))||keys[0]))break
 }
 throw Error('Invalid Crown history')
}
function normalize(w){
 if(!w||typeof w!=='object'||!Object.hasOwn(w,'west58'))return w
 if(Object.keys(w).some(k=>/^west\d+$/.test(k)&&k!=='west58'))return null
 const {west58,...rest}=w
 return west58?{...rest,west57:west58}:null
}
function host(w){return w?.west57??w?.sky28?.cross41?.fare48?.wren51}
export function readFare58(data){
 if(!data||typeof data!=='object')return null
 const local=data.v===58||data.v===57
 const d=normalize(data)
 if(!d)return null
 const raw=local?{...d,v:57}:d
 if(local&&d.world){
  raw.world=normalize(d.world)
  if(!raw.world)return null
 }
 const w=readFare57(raw)
 if(!w)return null
 w.v=58
 const event=(host(raw)??raw).delivery58
 if(event!==undefined)w.delivery58=copy(event)
 const s=arc58(w)
 if(!s)return null
 if(s.v===58&&!local)w.p=arrival58()
 return w
}
export function exportWorld58(w){
 if(!arc58(w))return null
 const world=exportWorld57(w),west=host(world)
 if(!west)return null
 if(w.delivery58)west.delivery58=copy(w.delivery58)
 else delete west.delivery58
 if(!world.sky28){
  world.west58=west
  delete world.west57
 }
 return world
}
