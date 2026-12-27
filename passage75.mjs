import {makeMaps65 as original} from './passage73.mjs'
export {freshTransit,cab,here,inCab,elevation,stepTransit,advance,validTransit,travelPlan,migrateWalk73} from './passage73.mjs'
export function makeMaps65(road,rooms,quay,repair,works){
 const make=original(road,rooms,quay,repair),cache=new WeakMap()
 return tr=>{
  const prev=make(tr)
  if(tr.level)return prev
  if(cache.has(prev))return cache.get(prev)
  const at=prev.findIndex(([a,b,c,d])=>a===-106&&b===-31.91&&c===12.01&&d===25)
  if(at<0||!works?.length)throw Error('Missing north pier footprint')
  const boxes=prev.slice()
  boxes.splice(at,1,[-106,-63,12.01,25],[-49,-31.91,12.01,25],[-63,-49,19.5,25],...works,[-56.24,-55.76,18.01,18.49])
  boxes.contains65=prev.contains65
  cache.set(prev,boxes)
  return boxes
 }
}
