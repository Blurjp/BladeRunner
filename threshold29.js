// A single coordinate space for pavement, covered entry, hall and side rooms.
// Keep local room positions in the save so V28 walks resume on the same tile.
function prepare29(r){
 r.cover29=0
 r.tracks29=viaduct29(r)
 r.street29=street29(r)
 r.people29=people29(r)
 r.fare=r.d.fare29??=fareState29()
}
function dispose29(r){
 r.sound29?.pause()
 r.people29.dispose()
 r.tracks29.dispose()
 r.street29.dispose()
 r.hall29?.room.dispose()
 r.hall29=null
}
function dropFloor29(r){
 r.hall29?.room.dispose()
 r.hall29=null
 r.room=null;r.address=null;r.d.room=null
 r.cover29=0;r.converse29=null
}
function hall29(r,p){
 let cur=r.hall29
 if(cur&&cur.p.a===p.a&&cur.p.b===p.b)return cur
 if(cur)dropFloor29(r)
 const room=inside28(p.kind),x=p.x,z=p.z+16-room.depth/2
 room.root.position.set(x,.062,z)
 r.sc.add(room.root)
 return r.hall29={room,p,x,z}
}
function loadFloor29(r){
 if(!r.foot||r.room)return
 const q=r.foot,p=nearestDoor28(q.x,q.z)
 if(r.hall29&&Math.hypot(r.hall29.x-q.x,r.hall29.p.z+20-q.z)>44)dropFloor29(r)
 if(Math.hypot(q.x-p.x,q.z-p.z-20)<29)hall29(r,p)
}
function cover29(r){
 if(!r.foot||!r.hall29)return 0
 return T.MathUtils.smoothstep(r.hall29.p.z+20.25-r.foot.z,0,5.35)
}
function floor29(r){
 if(!r.hall29||!r.foot)return 0
 return .062*T.MathUtils.smoothstep(r.hall29.p.z+20.35-r.foot.z,0,.64)
}
function wall28(r,x,z,pad=.31,camera=false){
 const d=r.d,v=r.ship,c=Math.cos(d.yaw),a=Math.sin(d.yaw),dx=x-d.x,dz=z-d.z
 if(Math.abs(c*dx-a*dz)<v.width/2+pad&&Math.abs(a*dx+c*dz)<v.length/2+pad)return true
 const portal=r.hall29
 if(portal){
  const u=x-portal.x,t=z-portal.z,w=portal.room.width/2,L=portal.room.depth/2
  if(Math.abs(u)<w+.36&&t<=L+4.65+pad&&t>=-L-.36){
   if(t>L-.52){
    if(t>L+4.56+pad)return false
    if(Math.abs(u)>2.04-pad)return true
    if(camera&&t>L+3.64&&t<L+4.17&&portal.p.id>=0){
     const door=r.city.display.get(portal.p.id)
     if(door&&Math.abs(u)+pad>2.3*door.door)return true
    }
    return false
   }
   if(Math.abs(u)>w-pad||t< -L+pad)return true
   if(r.converse29&&camera)return false
   return portal.room.walls.some(([X,Z,h,k])=>Math.abs(u-X)<h+pad&&Math.abs(t-Z)<k+pad)
  }
 }
 return r.city.hit(x,.05,z,pad,pad,1.83)||!!r.street29?.blocked?.(x,z,pad)
}
// Only loading a saved game or setting up a camera test positions the character
// directly. Live transitions below do not translate the player or their camera.
function open28(r,p,restore=null){
 if(!r.foot)return
 let h=hall29(r,p)
 let q=restore||{a:p.a,b:p.b,x:h.room.spawn[0],z:h.room.spawn[1],yaw:0}
 r.foot.x=h.x+q.x;r.foot.z=h.z+q.z;r.foot.yaw=q.yaw
 if(wall28(r,r.foot.x,r.foot.z)){
  r.foot.x=h.x+h.room.spawn[0];r.foot.z=h.z+h.room.spawn[1]
 }
 r.eli.o.rotation.y=q.yaw+Math.PI
 threshold29(r)
}
function exit28(r){
 if(!r.room)return
 r.foot.x=r.address.x;r.foot.z=r.address.z+23.3;r.foot.yaw=Math.PI
 threshold29(r)
}
function threshold29(r){
 const h=r.hall29,q=r.foot
 if(!h||!q)return
 const before=!!r.room
 const within=q.z<h.p.z+19.78&&Math.abs(q.x-h.x)<h.room.width/2&&q.z>=h.z-h.room.depth/2
 if(within){
  r.room=h.room;r.address=h.p
  let d=r.d.room??={a:h.p.a,b:h.p.b}
  d.x=q.x-h.x;d.z=q.z-h.z;d.yaw=q.yaw
  if(!before&&h.p.id>=0){r.d.visited|=1<<h.p.id;r.d.target=h.p.id}
 }else if(before){
  r.room=r.address=r.d.room=r.converse29=null
 }
 if(within!==before){
  r.near=r.focus=-1;r.casePage29=null;hud28(r);save()
 }
}
function check28(r,j){
 const spot=r.room.spots[j],d=r.d.room
 r.foot.yaw=d.yaw=Math.atan2(d.x-spot.lookX,d.z-spot.lookZ)
 r.focus=j;r.tilt=0;r.zoom=1;r.path=null
 if(r.address.id>=0)r.d.traces[r.address.id]|=1<<j
 r.sound.tap(.45);hud28(r);save()
}
function go28(r,j,p){
 // -4 greeter, -3 seat, -2 hall, -1 exit. The guide uses exactly the same
 // obstacles as the manual controls and never places the player through a wall.
 const q=r.foot
 if(!q)return
 let x,z,pivot=null
 if(j===-3){
  if(Math.hypot(r.d.x-q.x,r.d.z-q.z)>160)return board28(r)
  const seat=seat28(r)
  if(!seat)return board28(r)
  ;[x,z]=seat
 }else if(j===-2){
  const h=hall29(r,p)
  pivot=[h.x,p.z+21.52];x=h.x;z=h.z+h.room.spawn[1]
 }else{
  if(!r.room)return
  const h=r.hall29
  if(j===-1){x=h.x;z=h.p.z+24.2;pivot=[x,h.p.z+15.17]}
  else if(j===-4){
   let staff=r.people29.greeter()
   if(!staff){tip('The desk is changing shifts. Try again in a moment.');return}
   x=h.x+staff.approach[0];z=h.z+staff.approach[1]
  }else{x=h.x+h.room.spots[j].x;z=h.z+h.room.spots[j].z}
 }
 // Reserve 6 cm beyond the walking radius. Segment samples are less
 // than 8.4 cm apart, so no intervening point can cut a furniture corner.
 const link=(a,b,X,Z)=>plan27({x:a,z:b,block28:(x,z)=>{
  const tolerance=Math.min(.06,Math.hypot(x-a,z-b)*.17)
  return wall28(r,x,z,.31+tolerance)
 }},X,Z)
 let nodes
 if(pivot){
  let front=link(q.x,q.z,...pivot),back=link(...pivot,x,z)
  nodes=front.length&&back.length?front.concat(back):[]
 }else nodes=link(q.x,q.z,x,z)
 if(!nodes.length){tip('Path blocked · move clear and try again');return}
 r.focus=-1;r.path={j,nodes,p};r.tilt=0;hud28(r)
}
function footstep28(r,dt){
 const q=r.foot,k=r.converse29?{}:keys
 const turn=+(k.arrowleft||k.z||false)-+(k.arrowright||k.x||false)
 const forward=+(k.w||k.arrowup||false)-+(k.s||k.arrowdown||false)
 const side=+(k.d||false)-+(k.a||false)
 if((turn||forward||side)&&(r.path||r.focus>=0)){r.path=null;r.focus=-1;hud28(r)}
 q.yaw+=turn*dt*2.1
 const len=Math.max(1,Math.hypot(side,forward)),spd=r.path?r.room?2.8:5.6:k.shift?5.9:2.56
 let dx=(Math.cos(q.yaw)*side-Math.sin(q.yaw)*forward)*spd*dt/len,dz=(-Math.cos(q.yaw)*forward-Math.sin(q.yaw)*side)*spd*dt/len
 const prevX=q.x,prevZ=q.z
 let end=null
 if(r.path){
  let path=r.path,[x,z]=path.nodes[0],d=Math.hypot(x-q.x,z-q.z),f=d>.001?Math.min(1,dt*spd/d):1
  dx=(x-q.x)*f;dz=(z-q.z)*f
  if(d>.15)q.yaw+=turn17(Math.atan2(-dx,-dz)-q.yaw)*(1-Math.exp(-dt*7))
  if(wall28(r,q.x+dx,q.z+dz)){
   r.path=null;tip('Route interrupted · pick another approach');hud28(r)
  }else{
   q.x+=dx;q.z+=dz
   if(f===1){
    path.nodes.shift()
    if(!path.nodes.length){r.path=null;end=path.j}
   }
  }
 }else{
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*8))
  for(let i=0;i<n;i++){
   if(!wall28(r,q.x+dx/n,q.z))q.x+=dx/n
   if(!wall28(r,q.x,q.z+dz/n))q.z+=dz/n
  }
 }
 threshold29(r)
 const distance=Math.hypot(q.x-prevX,q.z-prevZ),a=r.eli
 if(distance>.001){
  a.o.rotation.y+=turn17(Math.atan2(dx,dz)-a.o.rotation.y)*(1-Math.exp(-dt*13))
  r.stride=(r.stride||0)+distance
  if(r.stride>(spd>4?1.27:.82)){r.sound.tap(r.room?.32:.47);r.stride=0}
 }
 const height=floor29(r)
 a.o.position.set(q.x,.025+height,q.z);a.shadow.position.set(q.x,.018+height,q.z)
 pose22(a,distance<.001?'Idle':spd>4?'Run':'Walk',dt,{virtual:{x:q.x,z:q.z},offset:0})
 if(end===-3)return board28(r)
 if(end===-4&&r.room)return greet29(r)
 if(end!==null&&end>=0&&r.room)return check28(r,end)
 if(end!==null)hud28(r)
 if(r.room){
  let v=r.d.room,n=r.room.spots.findIndex(p=>Math.hypot(v.x-p.x,v.z-p.z)<1.48)
  if(r.near!==n){r.near=n;hud28(r)}
 }else{
  let p=nearestDoor28(q.x,q.z),n=p.a+':'+p.b
  if(r.near!==n){r.near=n;hud28(r)}
 }
}
