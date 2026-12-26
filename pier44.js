// A landing target is a point on a real surface. Clearance includes the four
// rotors, deployed gangway and the distance to step off the bottom tread.
function park41(stop){
 return {x:-41,y:1.29,z:z41[stop],yaw:Math.PI,v:0,lift:0,bank:0,stop,dest:-1,phase:'park',pilot:false,view:false,
  roof:-1,field:false,aim:null,hatch:0}
}
const surfaces43=Array.from({length:140},(_,i)=>deck43(i))
const roofs41=[...surfaces43,...towers41().slice(140),...[-22,-11,11,22].map(x=>[x,33,11,8,42]),...[-11,11].map(x=>[x,53,11,8,47])]
const elev43=i=>i<0?0:surfaces43[i][4]
const roofName43=i=>i>=116?towerCode44(i):i<36?venues41[i][0]:(i<76?'Copper':'Glass')+' '+String(1+(i-36)%40).padStart(2,'0')
const fieldName43=a=>a.roof>=0?roofName43(a.roof)+' roof':a.field?zone41(a)+' street':stops41[a.stop]
const autoName43=a=>a.dest===7?fieldName43({...a.aim,field:true}):a.dest<0?'Altitude hold':stops41[a.dest]
const activeAuto43=a=>a.pilot&&(a.phase==='hold'||a.dest>=0)
function roofWalk43(i,x,z){
 if(!surfaces43[i])return false
 const [X,Z,w,h]=surfaces43[i]
 return Math.abs(x-X)<=w/2-.31&&Math.abs(z-Z)<=h/2-.3||Math.abs(x-X)<.91&&z>=Z-h/2-1.62&&z<Z-h/2+.52
}
function onShip43(d){return !d.deck44&&!d.elevator&&d.ship.phase==='park'&&d.level===d.ship.roof}
function outsideShip43(x,z,a){
 const u=x-a.x,v=Math.abs(z-a.z)
 // The outside two pairs of ducts flank the ramp. Their inner edges leave
 // a passage to and from the pier as well as the pavement on either side.
 return u>4.54&&v<1.14||Math.abs(u)>5.20||v>5.39
}
function apron43(i){
 const [x,z,w,h,y]=surfaces43[i]
 return {x,z:z-h/2-.95,y}
}
function street43(x,z){
 const dx=Math.abs(x)
 if(dx>=70.32&&dx<=71.59&&z>=55&&z<=588)return true
 if(z>460)return dx<=18&&z>=468&&z<=583
 if(dx>20.5||z<103)return false
 const offset=z-z41[closest41(z)]
 return offset>=2.7&&offset<=6.42
}
function landing43(x,z){
 if(!Number.isFinite(x+z))return null
 if(street43(x,z))return {x,z,roof:-1}
 for(let i=0;i<surfaces43.length;i++){
  const [u,v,w,l,h]=surfaces43[i]
  if(x<u-w/2+5.36||x>u+w/2-5.74||z<v-1.15||z>v+1.15)continue
  if(!clear41(x,h+1.29,z))return null
  return {x,z,roof:i}
 }
 return null
}
function goodAim43(t){
 return !!t&&Number.isFinite(t.x)&&Number.isFinite(t.z)&&landing43(t.x,t.z)?.roof===t.roof&&number41(t.roof,-1,139)
}
function validShip41(a){
 if(!a||![a.x,a.y,a.z,a.yaw,a.v,a.lift,a.bank,a.hatch].every(Number.isFinite)||Math.abs(a.x)>96||a.y<1.28||a.y>118||
  a.z<31||a.z>600||Math.abs(a.bank)>.6||Math.abs(a.v)>35||Math.abs(a.lift)>13||Math.abs(a.yaw)>Math.PI+.01||
  typeof a.pilot!=='boolean'||typeof a.view!=='boolean'||!number41(a.stop,0,6)||!number41(a.dest,-1,7)||
  !number41(a.roof,-1,139)||typeof a.field!=='boolean'||a.hatch<0||a.hatch>1.55||
  (a.dest===7?!goodAim43(a.aim):a.aim!==null))return false
 const spot=a.field?goodAim43(a):a.roof===-1&&a.x===-41&&a.z===z41[a.stop]
 if(a.phase==='park')return !a.pilot&&a.dest===-1&&spot&&a.y===elev43(a.roof)+1.29&&a.yaw===Math.PI
 if(!a.pilot&&!(a.dest>=0&&a.dest<7))return false
 if(a.phase==='lift')return a.pilot&&a.dest===-1&&spot&&a.y<=elev43(a.roof)+13.25
 if(a.phase==='descend'){
  const t=a.aim||park41(a.dest)
  return a.dest>=0&&a.x===t.x&&a.z===t.z&&a.y>=elev43(t.roof)+1.29
 }
 if(!clear41(a.x,a.y,a.z))return false
 if(a.phase==='free'||a.phase==='hold')return a.pilot&&a.dest===-1&&a.y>=(a.z<55?12:7.5)
 return (a.phase==='ascend'||a.phase==='route'&&a.y>=(a.x===-41&&!a.aim?16.6:82))&&a.dest>=0
}
function clear41(x,y,z){
 if(Math.abs(x)>96||z<31||z>600||y>118)return false
 for(const [X,Z,w,l,h] of roofs41)if(Math.abs(x-X)<w/2+5.36&&Math.abs(z-Z)<l/2+5.49&&y<h+1.28)return false
 return true
}
function dispatch41(a,i,aim=null){
 if(!number41(i,0,7)||i===7&&(!a.pilot||!goodAim43(aim))||a.phase==='park'&&!a.field&&a.stop===i)return false
 a.dest=i;a.v=a.lift=0;a.aim=i===7?{...aim}:null;a.phase='ascend'
 return true
}
function takeoff41(a){
 if(a.phase!=='park'||a.hatch>0)return false
 a.pilot=true;a.phase='lift';return true
}
function hold43(a){
 a.v=a.lift=0;a.aim=null;a.dest=-1;a.phase='hold'
}
function airStep41(a,k,dt){
 const ease=(x,v,r)=>x+(v-x)*(1-Math.exp(-r*dt))
 const turn=(x,y,s)=>turn17(x+clamp(turn17(y-x),-s,s))
 a.hatch=Math.max(0,a.hatch-dt)
 if(a.phase==='park')return ''
 if(a.phase==='free'){
  const thrust=k.x?0:+!!(k.w||k.arrowup)-+!!(k.s||k.arrowdown),yaw=+!!(k.a||k.arrowleft)-+!!(k.d||k.arrowright)
  const climb=k.x?0:+!!(k.e||k[' '])-+!!(k.q||k.control)
  a.v=ease(a.v,thrust*(thrust<0?9:k.shift?28:16),k.x?8:1.5)
  a.lift=ease(a.lift,climb*10.5,k.x?9:3.2)
  a.yaw=turn17(a.yaw+yaw*dt*1.47);a.bank=ease(a.bank,-yaw*.27,4.1)
  const d=Math.abs(a.v)*dt,n=1+Math.floor(d/.42)
  for(let j=0;j<n;j++){
   const Y=clamp(a.y+a.lift*dt/n,a.z<55?12:7.5,118)
   if(clear41(a.x,Y,a.z))a.y=Y
   else a.lift=0
   const x=a.x-Math.sin(a.yaw)*a.v*dt/n,z=a.z-Math.cos(a.yaw)*a.v*dt/n
   if(clear41(x,a.y,z)&&(z>=55||a.y>=12)){a.x=x;a.z=z}
   else{a.v=0;return 'Clearance warning · climb with E'}
  }
  return ''
 }
 a.bank=ease(a.bank,0,3.7)
 if(a.phase==='hold')return ''
 if(a.phase==='lift'){
  const H=elev43(a.roof)
  a.y=Math.min(H+13.25,a.y+dt*(3.9+2.2*Math.min(1,(a.y-H-1)/4)))
  if(a.y>=H+13.25)a.phase='free'
  return ''
 }
 const goal=a.aim||{x:-41,z:z41[a.dest],roof:-1},end=elev43(goal.roof)+1.29
 const dx=goal.x-a.x,dz=goal.z-a.z,l=Math.hypot(dx,dz)
 if(a.phase==='ascend'){
  // Climb above every roof before a lateral crossing. A vertical landing
  // directly beneath the pilot does not require an artificial climb.
  const high=dx===0&&!a.aim?16.6:82
  if(l<.001&&a.y>=end){a.phase='descend';a.x=goal.x;a.z=goal.z}
  else if(a.y<high)a.y=Math.min(high,a.y+dt*10.5)
  else a.phase='route'
 }else if(a.phase==='route'){
  const speed=Math.min(24,Math.sqrt(17*l),a.v+dt*9.6),d=Math.min(l,speed*dt)
  if(l>.15)a.yaw=turn(a.yaw,Math.atan2(-dx,-dz),dt*1.23)
  if(l>.05){
   a.v=speed;a.x+=dx*d/l;a.z+=dz*d/l
  }else{a.phase='descend';a.v=0;a.x=goal.x;a.z=goal.z}
 }else{
  a.yaw=turn(a.yaw,Math.PI,dt*1.73)
  if(Math.abs(turn17(a.yaw-Math.PI))>.025&&a.y<end+5)return ''
  a.y=Math.max(end,a.y-dt*clamp((a.y-end)*.86,.82,11.5))
  if(a.y===end){
   const pilot=a.pilot
   Object.assign(a,park41(a.aim?closest41(a.z):a.dest),goal,{field:!!a.aim,y:end,hatch:pilot?1.55:0})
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
 const cabin=mount42(r,root,own)
 return {step:cabin.step,hull:cabin.hull,dispose(){
  root.removeFromParent();for(const v of ownSet)v.dispose()
 }}
}
