import {clear64,foot64,space64,inMap64} from './drive64.mjs'

// The walk mesh is a 40 cm grid. A straight shortcut must clear the
// entire swept footprint, including corners between simulation frames.
const step=.4,cols=259,rows=61,width=cols+581,count=width*(rows*2+1)
const at=(i,j)=>i+cols+width*(j+rows)
const world=k=>[step*(k%width-cols),step*(Math.floor(k/width)-rows)]
const plans=new WeakMap()

// Clip the segment against open slabs. Exact face tangencies are allowed
// by clear64. For cars, also clip on the car axes to match space64.
function intersects(x,z,X,Z,o){
 const {l,r,t,b}=o
 if(Math.max(x,X)<=l||Math.min(x,X)>=r||Math.max(z,Z)<=t||Math.min(z,Z)>=b)return false
 let near=0,far=1
 function slab(pos,dir,a,b){
  if(Math.abs(dir)<1e-12)return pos>a&&pos<b
  const lo=(a-pos)/dir,hi=(b-pos)/dir
  near=Math.max(near,Math.min(lo,hi))
  far=Math.min(far,Math.max(lo,hi))
  return near<far
 }
 const u=X-x,v=Z-z
 if(!slab(x,u,l,r)||!slab(z,v,t,b))return false
 if(!o.car)return true
 const {p,q,h,w,car}=o,dx=x-car.x,dz=z-car.z
 return slab(p*dx+q*dz,p*u+q*v,-h,h)&&slab(p*dz-q*dx,p*v-q*u,-w,w)
}
function vehicle(car,m){
 const p=Math.cos(car.a),q=Math.sin(car.a),a=Math.abs(p),b=Math.abs(q)
 const x=a*car.half+b*car.width+.24+m,z=b*car.half+a*car.width+.24+m
 const margin=.24*(a+b)+m
 return {l:car.x-x,r:car.x+x,t:car.z-z,b:car.z+z,p,q,car,h:car.half+margin,w:car.width+margin}
}

function plan(h,x,z,solids,car,stop,blocking){
 if(!Number.isFinite(h.x+h.z+x+z)||stop<=0)return []
 const walls=solids.map(([l,r,t,b])=>({l:l-.215,r:r+.215,t:t-.215,b:b+.215}))
 if(!solids.contains65)for(const [l,r] of [[-110,-31.7],[31.7,110]])for(const [t,b] of [[-20,-11.8],[11.8,20]])walls.push({l,r,t,b})
 const here=foot64(h.x,h.z)
 const cars=[vehicle(car,.05),...blocking.map(c=>vehicle(c,space64(here,c,.10)?.10:.025))]
 const obstacles=walls.concat(cars)
 function ray([x,z],[X,Z]){
  return !obstacles.some(o=>intersects(x,z,X,Z,o))
 }
 // Pre-mark blocked cells once. Orthogonal neighbours are closer together
 // than the minimum expanded wall thickness. Angled cars need edge tests.
 const seen=new Int32Array(count),queue=new Int32Array(count)
 for(const {l,r,t,b} of walls){
  const start=Math.max(-cols,Math.floor(l/step)+1),end=Math.min(width-cols-1,Math.ceil(r/step)-1)
  if(end<start)continue
  for(let j=Math.max(-rows,Math.floor(t/step)+1);j<=Math.min(rows,Math.ceil(b/step)-1);j++)
   seen.fill(-2,at(start,j),at(end,j)+1)
 }
 const from=[h.x,h.z],start=at(Math.round(h.x/step),Math.round(h.z/step))
 const moves=[1,-1,width,-width]
 let n=1,end=-1
 queue[0]=start;seen[start]=-1
 for(let i=0;i<n;i++){
  const src=queue[i],[X,Z]=src===start?from:world(src)
  if(Math.hypot(X-x,Z-z)<stop){end=src;break}
  for(const d of moves){
   const k=src+d
   if(k<0||k>=count||seen[k])continue
   const [u,v]=world(k)
   if(!inMap64(u,v,solids))continue
   if((src===start?obstacles:cars).some(o=>intersects(X,Z,u,v,o)))continue
   queue[n++]=k;seen[k]=src
  }
 }
 if(end<0)return []
 const cells=[]
 for(let k=end;k!==start;k=seen[k])cells.push(world(k))
 cells.push(from);cells.reverse()
 const path=[]
 for(let i=0;i<cells.length-1;){
  let j=cells.length-1
  while(j>i&&!ray(cells[i],cells[j]))j--
  if(j===i)return []
  path.push(cells[j]);i=j
 }
 return path
}

export function path64(h,x,z,solids,car,stop=.64){
 const path=plan(h,x,z,solids,car,stop,[])
 plans.set(path,{x,z,stop,wait:0})
 return path
}
export function follow64(h,path,dt,cars,solids){
 if(!path.length||!(dt>0))return false
 const [x,z]=path[0],dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz),f=Math.min(1,4.25*dt/Math.max(.001,d))
 const a=Math.atan2(dz,dx)
 h.a+=Math.atan2(Math.sin(a-h.a),Math.cos(a-h.a))*Math.min(1,10*dt)
 const X=h.x+dx*f,Z=h.z+dz*f,goal=plans.get(path)
 // Traffic can have stopped closer on an earlier save. Allow a walker
 // already inside the comfort margin to leave, with the physical gap intact.
 const walker=foot64(X,Z),here=foot64(h.x,h.z)
 const blocked=cars.some((c,i)=>i>0&&!space64(walker,c,.10)&&(space64(here,c,.10)||!space64(walker,c,.025)))
 if(blocked||!clear64(X,Z,solids,[cars[0]])){
  // Let passing traffic clear. If it yields and blocks our route, plan a
  // detour around the stopped queue while keeping the original destination.
  if(goal&&(goal.wait+=dt)>.34){
   goal.wait=0
   const queue=cars.slice(1).filter(c=>Math.abs(c.v)<2)
   if(queue.length){
    const detour=plan(h,goal.x,goal.z,solids,cars[0],goal.stop,queue)
    if(detour.length)path.splice(0,path.length,...detour)
   }
  }
  return false
 }
 if(goal)goal.wait=0
 h.x=X;h.z=Z
 if(f===1)path.shift()
 return true
}
