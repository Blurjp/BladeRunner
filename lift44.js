// The elevator is a moving surface, with the same actor and camera throughout.
function height43(d){
 const f=d.elevator
 if(f?.from!=null)return floorY44(f.id,f.from)+(floorY44(f.id,f.to)-floorY44(f.id,f.from))*smooth42(f.s)
 if(!f)return d.deck44?floorY44(...d.deck44):elev43(d.level)
 return elev43(f.id)*smooth42(f.up?f.s:1-f.s)
}
function liftNear43(d,p){
 if(d.deck44)return d.deck44[0]
 if(d.level>=0)return d.level
 let id=-1,best=2.62
 for(let i=0;i<surfaces43.length;i++){
  const [x,z]=surfaces43[i]
  if(Math.abs(x-p.x)>2.63)continue
  const L=apron43(i),dst=Math.hypot(p.x-L.x,p.z-L.z)
  if(dst<best){id=i;best=dst}
 }
 return id
}
function rampNear43(d,p){
 const a=d.ship
 return !d.elevator&&onShip43(d)&&!a.hatch&&Math.abs(p.x-a.x-5.32)<1.48&&Math.abs(p.z-a.z)<1.4
}
function startLift43(d,p,q,i){
 const l=apron43(i)
 d.elevator={id:i,s:0,up:d.level<0};p.x=l.x;p.z=l.z;p.first=false
 q.target=q.near=-1;q.route=q.way42=q.ground43=null;keys={};q.waitFor=-1
 bell39(q,'bell')
}
function ride43(d,p,q,dt){
 const t=d.elevator
 if(!t)return
 if(t.from!=null)return travelLift44(d,p,q,dt)
 t.s=Math.min(1,t.s+dt/(2.38+elev43(t.id)*.052))
 if(t.s===1){
  d.level=t.up?t.id:-1;d.elevator=null
  keys={};bell39(q,'switch')
 }
}
// Shortest valid path along the exposed edge of an occupied landing roof.
// No walking through a duct or boarding from behind a wall.
function localWay43(p,end,d){
 const a=d.ship,pts=[[p.x,p.z],end]
 if(onShip43(d)){
  pts.push([a.x+5.34,a.z])
  for(const x of [a.x-5.26,a.x+5.34])for(const z of [a.z-5.48,a.z+5.48]){
   if(inside40(x,z))pts.push([x,z])
  }
  if(d.level>=0){
   const [x,z,w,l]=surfaces43[d.level]
   for(const dx of [-1,1])for(const dz of [-1,1])pts.push([x+dx*(w/2-.34),z+dz*(l/2-.34)])
   pts.push([x,z-l/2+.37])
  }
 }
 const cost=pts.map(()=>Infinity),prev=[],used=new Set();cost[0]=0
 for(let k=0;k<pts.length;k++){
  let i=-1
  for(let j=0;j<pts.length;j++)if(!used.has(j)&&Number.isFinite(cost[j])&&(i<0||cost[j]<cost[i]))i=j
  if(i<0||i===1)break
  used.add(i)
  const [x,z]=pts[i]
  for(let j=1;j<pts.length;j++){
   if(used.has(j))continue
   const dx=pts[j][0]-x,dz=pts[j][1]-z,l=Math.hypot(dx,dz),n=Math.ceil(l/.044)
   if(cost[i]+l>=cost[j])continue
   let okay=true
   for(let m=1;m<=n;m++){
    const X=x+m*dx/n,Z=z+m*dz/n
    if(!inside40(X,Z)||onShip43(d)&&!outsideShip43(X,Z,a)){okay=false;break}
   }
   if(okay){cost[j]=cost[i]+l;prev[j]=i}
  }
 }
 if(!Number.isFinite(cost[1]))return null
 const list=[]
 for(let j=1;j>0;j=prev[j])list.unshift(pts[j])
 return list
}
function localGuide43(d,p,q,lift){
 const L=lift>=0?apron43(lift):{x:d.ship.x+5.34,z:d.ship.z}
 const list=localWay43(p,[L.x,L.z],d)
 if(!list)return false
 q.target=-1;q.route=q.way42=null;q.ground43={list,lift};q.waitFor=-1;q.hidden=false;keys={};return true
}
function localInput43(d,p,q,dt){
 if(d.elevator)return {}
 if(q.ground43?.run44)return steer44(d,p,q,dt)
 const g=q.ground43
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k])){q.ground43=null;return keys}
 const [x,z]=g.list[0],l=Math.hypot(p.x-x,p.z-z)
 if(l<.028){
  g.list.shift()
  if(!g.list.length){
   q.ground43=null
   if(g.lift>=0)startLift43(d,p,q,g.lift)
   else guideCabin42(q,p,d.ship,'chair')
  }
  return {}
 }
 const turn=turn17(Math.atan2(p.x-x,p.z-z)-p.yaw)
 p.yaw=turn17(p.yaw+clamp(turn,-dt*6,dt*6));p.pitch*=Math.exp(-8*dt)
 return {w:Math.abs(turn)<.024,limit:l}
}
function lifts43(T,sc){
 const root=new T.Group(),parts=new Set(),own=a=>(parts.add(a),a)
 root.name='Street lifts / exterior';sc.add(root)
 const geo=own(new T.BoxGeometry()),slate=own(new T.MeshStandardMaterial({color:0x182f39,metalness:.68,roughness:.35}))
 const raw=own(new T.MeshBasicMaterial({color:0xff934d})),green=own(new T.MeshBasicMaterial({color:0x67ffff}))
 raw.color.multiplyScalar(2.25);green.color.multiplyScalar(2.7)
 const batches=new Map(),mat=new T.Matrix4()
 function block(m,x,y,z,w,h,t){
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push(mat.makeScale(w,h,t).setPosition(x,y,z).clone())
 }
 for(let i=0;i<surfaces43.length;i++){
  const {x,z,y}=apron43(i)
  for(const side of [-1,1]){
   block(slate,x+side*1.04,y*.5+1,z+.83,.1,y+2.5,.19)
   block(green,x+side*1.04,y*.5+1,z+.729,.033,y+2.45,.025)
   for(const h of i<36?[0,y]:[0,floorY44(i,1),floorY44(i,2),y]){
    block(raw,x+side*.92,h+.023,z,.046,.054,1.77)
    block(green,x+side*1.04,h+1.26,z+.68,.16,.44,.079)
    for(let j=0;j<3;j++)block(raw,x+side*.22,h+.025,z-.56+j*.22,.42,.014,.059)
   }
  }
  if(i>=36)for(const f of [1,2]){
   const h=floorY44(i,f)
   block(slate,x,h-.112,z+.42,2.09,.214,2.89)
   block(raw,x,h,z-.944,2.11,.055,.048)
  }
  block(slate,x,y-.102,z+.06,2.12,.186,2.12)
  block(slate,x,.003,z+.06,1.94,.019,1.82)
  block(raw,x,y,z-.964,2.11,.055,.047)
 }
 for(const [material,ms] of batches){
  const m=own(new T.InstancedMesh(geo,material,ms.length))
  ms.forEach((a,i)=>m.setMatrixAt(i,a));root.add(m)
 }
 const car=new T.Group();root.add(car)
 const cube=(mat,x,y,z,w,h,t)=>{const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,t);car.add(mesh)}
 const glass=own(new T.MeshStandardMaterial({color:0x72dce0,metalness:.32,roughness:.13,transparent:true,opacity:.14,depthWrite:false}))
 cube(glass,0,.631,-.882,1.801,1.034,.021)
 for(const side of [-1,1]){
  cube(glass,side*.95,.622,0,.018,1.065,1.65)
  for(const h of [.13,1.092])cube(slate,side*.95,h,0,.039,.017,1.68)
  for(const z of [-.85,.83])cube(slate,side*.95,1.15,z,.104,.144,.09)
 }
 cube(slate,0,-.069,0,2.02,.137,2.04)
 for(const s of [-1,1]){
  for(const z of [-.87,.85])cube(slate,s*.95,.62,z,.069,1.24,.069)
  cube(raw,s*.95,1.21,0,.069,.054,1.88)
  cube(green,s*.95,.32,0,.053,.037,1.79)
 }
 cube(slate,0,1.18,-.88,1.9,.074,.065)
 cube(raw,0,1.22,-.88,1.9,.028,.065)
 // Low profile amber guide covers the door for ship recall.
 const beacon=new T.Group();root.add(beacon)
 for(let i=0;i<3;i++)for(const sign of [-1,1]){
  const m=new T.Mesh(geo,green);m.scale.set(.06,.027,.38);m.rotation.y=sign*.7
  m.position.set(4.72+i*.26,.041,sign*.142);beacon.add(m)
 }
 return {step(d,t){
  const L=d.elevator,a=d.ship
  car.visible=!!L
  if(L){const pos=apron43(L.id);car.position.set(pos.x,height43(d),pos.z)}
  beacon.visible=a.phase==='park';beacon.position.set(a.x,a.y-1.29,a.z)
  green.color.setRGB(.31,1.7+.48*Math.sin(t*3.3),2.37)
 },dispose(){root.removeFromParent();for(const part of parts)part.dispose()}}
}

// Keep the boom on the street side of the lift while the floors go by.
// The wider angle at departure reveals the height above the opposite bank.
function liftView44(r,q,d,p){
 const L=d.elevator,c=r.c,y=height43(d)
 const u=smooth42(L.s),side=surfaces43[L.id][0]<0?-1:1
 const angle=1.245-.91*u,dist=3.08-.52*u
 const actor=q.actor.a
 actor.o.visible=actor.shadow.visible=true
 c.position.set(p.x+side*Math.sin(angle)*dist,y+1.62+.38*Math.sin(Math.PI*u),p.z-Math.cos(angle)*dist)
 c.lookAt(p.x,y+1.14,p.z+.21)
 c.fov=51+4*u;c.updateProjectionMatrix()
 r.stage38.focus=0
}
