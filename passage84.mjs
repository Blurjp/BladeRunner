import {makeMaps65 as older} from './passage75.mjs'
export {freshTransit,cab,here,inCab,elevation,stepTransit,advance,validTransit,travelPlan,migrateWalk73} from './passage75.mjs'
export function makeMaps65(road,rooms,quay,repair,works,cinema,salt,home,tailor){
 const get=older(road,rooms,quay,repair,works),cache=new WeakMap()
 return tr=>{
  const prev=get(tr)
  if(tr.level)return prev
  if(cache.has(prev))return cache.get(prev)
  const at=prev.findIndex(([a,b,c,d])=>a===-106&&b===-31.91&&c===-25&&d===-12.01)
  if(at<0||!cinema?.length||!salt?.length)throw Error('Missing south pier floor')
  const boxes=prev.slice()
  boxes.splice(at,1,[-106,-77,-25,-12.01],[-63,-49,-25,-12.01],[-49,-35,-25,-19.5],...salt,[-35,-31.91,-25,-12.01],[-77,-63,-25,-19.5],...cinema,[-70.24,-69.76,-18.49,-18.01])
  // Remove only the backstop behind the eastern promenade. The two short
  // returns preserve the old rail approach everywhere except the door.
  const back=boxes.findIndex(([a,b,c,d])=>a===105&&b===144&&c===12.01&&d===25)
  if(back<0||!home?.length||!tailor?.length)throw Error('Missing apartment footprint')
  boxes.splice(back,1,[105,128.8,12.01,25],[128.8,133.2,21.41,25],
   [128.8,130,12.01,12.41],[132,133.2,12.01,12.41],[133.2,134,12.01,25],...tailor,[134,144,22.41,25],
   [134,137.8,12.01,12.41],[140.2,144,12.01,12.41],...home)
  boxes.contains65=prev.contains65
  cache.set(prev,boxes)
  return boxes
 }
}
