import {makeMaps65 as older} from './passage75.mjs'
export {freshTransit,cab,here,inCab,elevation,stepTransit,advance,validTransit,travelPlan,migrateWalk73} from './passage75.mjs'
export function makeMaps65(road,rooms,quay,repair,works,cinema,salt){
 const get=older(road,rooms,quay,repair,works),cache=new WeakMap()
 return tr=>{
  const prev=get(tr)
  if(tr.level)return prev
  if(cache.has(prev))return cache.get(prev)
  const at=prev.findIndex(([a,b,c,d])=>a===-106&&b===-31.91&&c===-25&&d===-12.01)
  if(at<0||!cinema?.length||!salt?.length)throw Error('Missing south pier floor')
  const boxes=prev.slice()
  boxes.splice(at,1,[-106,-77,-25,-12.01],[-63,-49,-25,-12.01],[-49,-35,-25,-19.5],...salt,[-35,-31.91,-25,-12.01],[-77,-63,-25,-19.5],...cinema,[-70.24,-69.76,-18.49,-18.01])
  boxes.contains65=prev.contains65
  cache.set(prev,boxes)
  return boxes
 }
}
