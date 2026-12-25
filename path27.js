// Intersections are 80 m apart. Buildings occupy the interior 49 m.
function walls27(x,z,pad=.34){
 return Math.abs(x-Math.round(x/80)*80)>15.5-pad&&Math.abs(z-Math.round(z/80)*80)>15.5-pad
}
function carHit27(q,x,z,margin=.36){
 const p=q.park,dx=x-p.x,dz=z-p.z
 return Math.abs(dx*q.cs-dz*q.sn)<q.width/2+margin&&Math.abs(dx*q.sn+dz*q.cs)<q.length/2+margin
}
function blocked27(q,x,z,cam=false){
 if(walls27(x,z)||carHit27(q,x,z)||q.crowd.blocked(x,z))return true
 if(!q.stop)return false
 const X=Math.abs(x-q.stop.x),Z=z-q.stop.z
 return (X<3.69&&Math.abs(Z)<1.37)||Math.hypot(X-5,Z)<.88||Math.hypot(X-1.5,Z-1.55)<(cam?.49:.57)
}
function clear27(q,x,z,u,v){
 const steps=Math.ceil(Math.hypot(u-x,v-z)*6)
 for(let i=1;i<=steps;i++)if(blocked27(q,x+(u-x)*i/steps,z+(v-z)*i/steps))return false
 return true
}
// Eight-connected search. Return a simplified route with a swept clearance check
// on every segment, including the final fractional metre.
function plan27(q,gx,gz){
 const start=[q.x,q.z],end=[gx,gz]
 if(blocked27(q,gx,gz))return []
 if(clear27(q,...start,...end))return [end]
 const dist=Math.hypot(gx-q.x,gz-q.z)
 const grid=dist<58?.5:dist<300?1:2
 const best=new Map(),heap=[]
 function insert(p){
  let j=heap.length
  heap.push(p)
  while(j>0){
   const k=(j-1)>>1
   if(heap[k].score<=p.score)break
   heap[j]=heap[k];j=k
  }
  heap[j]=p
 }
 function take(){
  const p=heap[0],last=heap.pop()
  if(heap.length){
   let j=0
   for(;;){
    let n=j*2+1
    if(n>=heap.length)break
    if(n+1<heap.length&&heap[n+1].score<heap[n].score)n++
    if(heap[n].score>=last.score)break
    heap[j]=heap[n];j=n
   }
   heap[j]=last
  }
  return p
 }
 function put(X,Z,parent){
  const key=X+Z*65536,x=q.x+X*grid,z=q.z+Z*grid,d=parent?parent.d+Math.hypot(x-parent.x,z-parent.z):0
  if((best.get(key)??Infinity)<=d+1e-6||parent&&!clear27(q,parent.x,parent.z,x,z))return
  best.set(key,d)
  const h=Math.hypot(x-gx,z-gz)
  insert({X,Z,x,z,d,h,key,score:d+h*1.16,parent})
 }
 put(0,0,null)
 for(let count=0;heap.length&&count<12000;count++){
  const t=take()
  if(best.get(t.key)<t.d)continue
  if(t.h<grid*4&&clear27(q,t.x,t.z,...end)){
   const steps=[end],path=[]
   for(let n=t;n?.parent;n=n.parent)steps.push([n.x,n.z])
   let a=start
   for(let j=steps.length-1;j>=0;j--){
    while(j>0&&clear27(q,...a,...steps[j-1]))j--
    a=steps[j];path.push(a)
   }
   return path
  }
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)if(x||z)put(t.X+x,t.Z+z,t)
 }
 return []
}
function berth27(q){
 const p=q.park,targets=[]
 for(const side of [-1,1])for(const a of [0,.24,-.24,.42,-.42]){
  const u=(q.width/2+1.18)*side,v=q.length*a
  targets.push([p.x+q.cs*u+q.sn*v,p.z-q.sn*u+q.cs*v])
 }
 for(const side of [1,-1]){
  const v=(q.length/2+1.2)*side
  targets.push([p.x+q.sn*v,p.z+q.cs*v])
 }
 return targets.filter(p=>!blocked27(q,...p))
}
function goal27(q,n){
 if(n===7&&q.crossing)return [q.crossing.x,q.crossing.z]
 if(n===4)return q.berth
 if(!q.stop)return null
 const {x,z}=q.stop
 return [[x-1.5,z+2.74],[x+1.5,z+2.74],[x-5,z+1.31],[x+5,z+1.31],[0,0],[x,z+2.65]][n]
}
function walkTo27(n){
 const r=port24,q=r.foot27
 if(!q)return
 const target=goal27(q,n)
 if(!target)return
 streetHud27()
 q.path=plan27(q,...target);q.goal=q.path.length?n:-1
 if(!q.path.length)alert27(q,'Path obstructed. Try another angle or call for pickup from the log.')
}
function alert27(q,text){
 q.notice=text;q.until=port24.time+3.8
}
function move27(r,q,dt){
 const side=+(!!(keys.d||keys.arrowright))-+(!!(keys.a||keys.arrowleft)),forward=+(!!(keys.w||keys.arrowup))-+(!!(keys.s||keys.arrowdown))
 const turn=+!!keys.c- +!!keys.z
 if(side||forward||turn){q.goal=-1;q.path=[]}
 q.yaw=turn17(q.yaw+dt*turn*2.18)
 const sx=Math.sin(q.yaw),sz=Math.cos(q.yaw)
 let dx=side*sz+forward*sx,dz=side*sx-forward*sz,len=Math.max(1,Math.hypot(dx,dz)),step=dt*(keys.shift?5.9:2.85)
 const x=q.x,z=q.z
 if(q.path.length){
  const p=q.path[0]
  dx=p[0]-x;dz=p[1]-z;len=Math.hypot(dx,dz)
  if(len<.035){
   q.x=p[0];q.z=p[1];q.path.shift()
   if(!q.path.length){
    const n=q.goal;q.goal=-1;q.pace=0;q.near=n
    if(n!==5)use27(n)
   }
   return
  }
  step=Math.min(len,dt*(len>4||q.path.length>1?5.65:2.9))
  q.yaw+=turn17(Math.atan2(dx,-dz)-q.yaw)*Math.min(1,6*dt)
  q.x+=dx*step/len;q.z+=dz*step/len
 }else{
  const parts=Math.max(1,Math.ceil(step/.06))
  for(let j=0;j<parts;j++){
   const X=q.x+dx*step/len/parts,Z=q.z+dz*step/len/parts
   if(!blocked27(q,X,q.z))q.x=X
   if(!blocked27(q,q.x,Z))q.z=Z
  }
 }
 const d=Math.hypot(q.x-x,q.z-z)
 q.pace=d/Math.max(.001,dt);q.foot+=d
 if(d>.001)q.face+=turn17(Math.atan2(q.x-x,q.z-z)-q.face)*Math.min(dt*14,1)
 if(q.foot>(q.pace>4?1.15:.79)){q.foot=0;stepSound26(q)}
 let best=1.52,near=-1
 for(let i=0;i<5;i++){
  const p=goal27(q,i)
  if(!p)continue
  const dist=Math.hypot(p[0]-q.x,p[1]-q.z)
  if(dist<best){best=dist;near=i}
 }
 if(near<0&&carHit27(q,q.x,q.z,1.86))near=4
 q.near=near
}
