// An in-district scale of the same refitted, articulated Nightjar mesh.
// The pad corridor along x=-41 is kept clear even below roof height.
function park41(stop){
 return {x:-41,y:1.29,z:z41[stop],yaw:Math.PI,v:0,lift:0,bank:0,stop,dest:-1,phase:'park',pilot:false,view:false}
}
function validShip41(a){
 if(!a||![a.x,a.y,a.z,a.yaw,a.v,a.lift,a.bank].every(Number.isFinite)||Math.abs(a.x)>47||a.y<1.28||a.y>92||
  a.z<31||a.z>200||Math.abs(a.bank)>.6||Math.abs(a.v)>35||Math.abs(a.lift)>13||Math.abs(a.yaw)>Math.PI+.01||
  typeof a.pilot!=='boolean'||typeof a.view!=='boolean'||!number41(a.stop,0,2)||!number41(a.dest,-1,2))return false
 if(a.phase==='park')return !a.pilot&&a.dest===-1&&a.x===-41&&a.z===z41[a.stop]&&a.y===1.29
 if(a.phase==='free')return a.pilot&&a.dest===-1&&a.y>=(a.z<55?12:7.5)&&clear41(a.x,a.y,a.z)
 if(a.phase==='lift')return a.pilot&&a.dest===-1&&a.x===-41&&a.z===z41[a.stop]&&a.y<=13.25
 if(a.phase==='descend')return a.dest>=0&&a.x===-41&&a.z===z41[a.dest]
 if(!clear41(a.x,a.y,a.z)||a.phase==='route'&&(a.y<16.6||a.x!==-41&&a.y<64))return false
 if(!a.pilot&&a.x!==-41)return false
 return ['ascend','route','descend'].includes(a.phase)&&a.dest>=0
}
const roofs41=[...towers41(),...[-22,-11,11,22].map(x=>[x,33,11,8,42]),...[-11,11].map(x=>[x,53,11,8,47])]
function clear41(x,y,z){
 if(Math.abs(x)>47||z<31||z>200||y>92)return false
 for(const [X,Z,w,l,h] of roofs41)if(Math.abs(x-X)<w/2+5.68&&Math.abs(z-Z)<l/2+5.68&&y<h+2.2)return false
 return true
}
function dispatch41(a,i){
 if(!number41(i,0,2)||a.phase==='park'&&a.stop===i)return false
 a.dest=i;a.v=a.lift=0;a.phase='ascend'
 return true
}
function takeoff41(a){
 if(a.phase!=='park')return false
 a.pilot=true;a.phase='lift';return true
}
function airStep41(a,k,dt){
 const ease=(x,v,r)=>x+(v-x)*(1-Math.exp(-r*dt))
 const turn=(x,y,s)=>turn17(x+clamp(turn17(y-x),-s,s))
 if(a.phase==='park')return ''
 if(a.phase==='free'){
  const thrust=k.x?0:+!!(k.w||k.arrowup)-+!!(k.s||k.arrowdown),yaw=+!!(k.a||k.arrowleft)-+!!(k.d||k.arrowright)
  const climb=k.x?0:+!!(k.e||k[' '])-+!!(k.q||k.control)
  a.v=ease(a.v,thrust*(thrust<0?9:k.shift?28:16),k.x?8:1.5)
  a.lift=ease(a.lift,climb*10.5,k.x?9:3.2)
  a.yaw=turn17(a.yaw+yaw*dt*1.47);a.bank=ease(a.bank,-yaw*.27,4.1)
  const d=Math.abs(a.v)*dt,n=1+Math.floor(d/.42)
  for(let j=0;j<n;j++){
   const Y=clamp(a.y+a.lift*dt/n,a.z<55?12:7.5,92)
   if(clear41(a.x,Y,a.z))a.y=Y
   else a.lift=0
   const x=a.x-Math.sin(a.yaw)*a.v*dt/n,z=a.z-Math.cos(a.yaw)*a.v*dt/n
   if(clear41(x,a.y,z)&&(z>=55||a.y>=12)){a.x=x;a.z=z}
   else{a.v=0;return 'Clearance warning · climb with E'}
  }
  return ''
 }
 a.bank=ease(a.bank,0,3.7)
 if(a.phase==='lift'){
  a.y=Math.min(13.25,a.y+dt*(3.9+2.2*Math.min(1,(a.y-1)/4)))
  if(a.y>=13.25)a.phase='free'
  return ''
 }
 const dx=-41-a.x,dz=z41[a.dest]-a.z,l=Math.hypot(dx,dz)
 if(a.phase==='ascend'){
  // Fly the short express route down the pier lane, clear the highest
  // rooftop before crossing the district from a manually flown position.
  const high=dx===0?16.6:64
  if(a.y<high)a.y=Math.min(high,a.y+dt*10.5)
  else a.phase='route'
 }else if(a.phase==='route'){
  const speed=Math.min(23,Math.sqrt(17*l),a.v+dt*9.6),d=Math.min(l,speed*dt)
  a.yaw=turn(a.yaw,Math.atan2(-dx,-dz),dt*2.1)
  if(l>.05){
   a.v=speed;a.x+=dx*d/l;a.z+=dz*d/l
  }else{a.phase='descend';a.v=0;a.x=-41;a.z=z41[a.dest]}
 }else{
  a.yaw=turn(a.yaw,Math.PI,dt*1.94)
  a.y=Math.max(1.29,a.y-dt*clamp(a.y*.84,1.75,11.5))
  if(a.y===1.29){
   const pilot=a.pilot
   Object.assign(a,park41(a.dest))
   return pilot?'Docked':'Nightjar ready'
  }
 }
 return ''
}
function pier41(r,sc){
 const root=new T.Group(),ownSet=new Set(),own=x=>(ownSet.add(x),x),cube=own(new T.BoxGeometry())
 sc.add(root)
 const steel=own(new T.MeshStandardMaterial({color:0x183144,metalness:.52,roughness:.37})),dark=own(new T.MeshStandardMaterial({color:0x0c161f}))
 const amber=own(new T.MeshBasicMaterial({color:0xff8931})),ice=own(new T.MeshBasicMaterial({color:0x4bede1}))
 amber.color.multiplyScalar(3);ice.color.multiplyScalar(2.5)
 const mat=new T.Matrix4(),batch=new Map()
 function box(x,y,z,w,h,d,m){
  if(!batch.has(m))batch.set(m,[])
  batch.get(m).push(mat.makeScale(w,h,d).setPosition(x,y,z).clone())
 }
 for(const [i,z] of z41.entries()){
  box(-39.93,-.3,z,16.94,.592,12.02,steel)
  box(-41,-.021,z,10.6,.062,11.67,dark)
  for(const s of [-1,1]){
   box(-39.9,.041,z+s*5.88,16.9,.082,.13,amber)
   box(-39.9,-.5,z+s*5.6,16.9,1,.23,dark)
   box(-41+s*4.07,.026,z,.063,.034,9.9,ice)
   for(let j=0;j<11;j++){
    box(-31.81-j*.47,.014,z+s*.9,.34,.031,.083,ice)
    box(-41+s*4.85,.056,z+j-.5*10,.45,.091,.36,j%2?steel:amber)
   }
   for(let j=0;j<7;j++)box(-42.5+j*.5,.019,z+s*4.9,.36,.042,.1,amber)
  }
  for(const x of [-34.7,-46.2]){
   box(x,-2.3,z,1,3.9,9,dark)
   box(x,-1.69,z,1.1,.18,9,ice)
  }
  const c=document.createElement('canvas');c.width=1024;c.height=244
  const ctx=c.getContext('2d');ctx.fillStyle='#071b28';ctx.fillRect(0,0,1024,244)
  ctx.fillStyle='#ffd097';ctx.font='bold 104px monospace';ctx.fillText('NIGHTJAR   0'+(i+1),66,119)
  ctx.font='51px monospace';ctx.fillStyle='#67f3ff';ctx.fillText('AIR TAXI   /   '+stops41[i].toUpperCase(),68,201)
  const tex=own(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(own(new T.PlaneGeometry(4.78,1.14)),own(new T.MeshBasicMaterial({map:tex})))
  sign.position.set(-32.03,3.78,z);sign.rotation.y=Math.PI*.5;root.add(sign)
  for(const s of [-1,1])box(-32.12,2.31,z+s*2.42,.144,4.62,.144,steel)
  box(-32.13,3.78,z,.15,1.24,4.85,dark)
  box(-32.05,3.17,z,.14,.036,4.88,amber)
 }
 for(const [m,list] of batch){
  const mesh=own(new T.InstancedMesh(cube,m,list.length))
  list.forEach((a,i)=>mesh.setMatrixAt(i,a));root.add(mesh)
 }
 const ship=r.ferry33.ship,hull=ship.root,parent=hull.parent,prior=hull.matrix.clone()
 hull.updateMatrix();prior.copy(hull.matrix)
 const was=hull.visible
 root.add(hull);hull.scale.setScalar(.232)
 let frame=false,age=0,last=null
 function step(dt,p,a){
  hull.position.set(a.x,a.y+.039*Math.sin(r.time*1.5),a.z)
  hull.rotation.set(.005*a.v,a.yaw,a.bank,'YXZ')
  hull.visible=a.pilot||Math.hypot(p.x-a.x,p.z-a.z)<86
  if(hull.visible)ship.step(r.time,a.phase==='park'?1:0,false)
  const c=r.c,f=r.stage38
  if(frame!==a.pilot){
   frame=a.pilot;age=0
  }
  age+=dt
  const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw)
  if(a.pilot){
   const at=new V(a.x,a.y,a.z)
   if(a.view){
    at.add(new V(-sn*35,-5.2,-cs*35))
    c.position.set(a.x-sn*5.64,a.y+.87,a.z-cs*5.64)
   }else{
    let len=15.2
    for(let l=5;l<len;l+=.54){
     const x=a.x+sn*l,z=a.z+cs*l
     if(roofs41.some(([u,v,w,h,y])=>Math.abs(x-u)<w*.5+.34&&Math.abs(z-v)<h*.5+.34&&a.y+4<y)){len=l-.6;break}
    }
    c.position.set(a.x+sn*len,a.y+5.1+Math.max(0,a.y-19)*.08,a.z+cs*len)
    at.y-=.52+Math.max(0,a.y-19)*.14
   }
   c.lookAt(at);c.rotateZ(a.bank*.39);c.fov=a.view?74:58+Math.abs(a.v)*.21
   f.focus=0;f.exposure=.97
  }
  if(age<1.12&&last){
   const alpha=T.MathUtils.smoothstep(age,0,1.12)
   c.position.lerp(last.p,1-alpha);c.quaternion.slerp(last.q,1-alpha);c.fov+=(last.angle-c.fov)*(1-alpha)
  }else last={p:c.position.clone(),q:c.quaternion.clone(),angle:c.fov}
  if(a.pilot||age<1.12)c.updateProjectionMatrix()
 }
 return {step,dispose(){
  parent.add(hull);hull.rotation.order='XYZ';prior.decompose(hull.position,hull.quaternion,hull.scale);hull.visible=was
  root.removeFromParent();for(const v of ownSet)v.dispose()
 }}
}
