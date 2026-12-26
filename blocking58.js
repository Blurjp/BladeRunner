import {ada57} from './crown57.js'
import {sylvie58} from './florist58.js'
import {adaViews57} from './ada57.js'

// Stage marks and lenses are in world metres. Actors face their local +Z.
// The cameras stay on the same side of the line between the two speakers.
const body=(x,z,yaw,level=0)=>({x,y:12.27+4*level,z,yaw})
const setup=(ada,view,sylvie=sylvie58,light=ada)=>({ada,sylvie,view,light})
const visitor=body(1539.98,-43.04,-2.53)
const customer=setup(visitor,null,sylvie58,null)
const reverse=setup(visitor,[1538.984,13.86,-45.77,1539.705,13.70,-43.11,23])
const other={
 cold:setup(body(1538.91,-50.39,.94),[1540.12,13.90,-49.75,1538.94,13.70,-50.26,31]),
 cloak:setup(body(1566.77,-46.47,.81),[1567.79,13.81,-45.76,1566.85,13.69,-46.42,35]),
 room:setup(body(1524.91,-45.89,1.17,2),[1525.96,21.84,-45.68,1524.98,21.73,-45.90,31]),
 press:setup(body(1524.86,-45.81,1.12,1),[1526.08,17.85,-45.55,1524.99,17.68,-45.92,35]),
 desk:setup(body(1524.89,-45.77,1.08),[1526.32,13.92,-45.61,1525.05,13.69,-45.89,31])
}

// On the Crown's apron, cheat both torsos a little toward the house.
// Neck and eye tracking complete the turn. The two portraits retain their
// screen directions on the return cuts and never cross the working hands.
const a=body(ada57.x,ada57.z,.85),b=body(1551.17,-62.83,-1.02)
function relative([x,y,z,u,v,w,f]){
 const sin=Math.sin(a.yaw),cos=Math.cos(a.yaw)
 return [a.x+cos*x+sin*z,a.y+y,a.z+cos*z-sin*x,
         a.x+cos*u+sin*w,a.y+v,a.z+cos*w-sin*u,f]
}
const apron={
 pair:setup(a,[1550.60,13.86,-59.96,1550.60,13.74,-62.80,36],b,body(1550.58,-62.81,0)),
 sylvie:setup(a,[1549.24,13.90,-62.21,1550.89,13.73,-62.71,29],b,b),
 reaction:setup(a,[1551.96,13.88,-62.16,1550.23,13.75,-62.83,23],b),
 close:setup(a,relative(adaViews57.portrait),b),
 hands:setup(a,relative(adaViews57.scales),b)
}
export function blocking58(row,s){
 if(!row||row.walk||!row.at?.startsWith('morning-')||row.shot==='gift'||row.shot==='check')return null
 if(row.place==='florist')return row.actor===84?reverse:customer
 if(row.place==='stage'&&s?.accompany===true){
  if(row.shot==='scales')return apron.hands
  if(row.actor===88&&row.shot==='medium')return apron.sylvie
  if(row.actor===84)return row.gesture==='listen'&&row.emotion==='hurt'?apron.reaction:apron.close
  return apron.pair
 }
 return row.actor===84&&Object.hasOwn(other,row.place)?other[row.place]:null
}
