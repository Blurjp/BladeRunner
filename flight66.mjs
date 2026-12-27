// Petrel flight envelope. Coordinates are metres at the bottom of the skids.
// a=0 looks down -Z. Positive yaw turns right. All rates are per second.
export const pads66=Object.freeze({
 home:Object.freeze({name:'Rescue 04',x:190,z:-18.8,y:.166}),
 wind:Object.freeze({name:'Windward',x:43,z:-127,y:44.15}),
 court:Object.freeze({name:'Flood Court',x:-31,z:123,y:38.5}),
 light:Object.freeze({name:'Lantern',x:200,z:130,y:32})
})
const keys=Object.keys(pads66)
const {abs,hypot,sin,cos,atan2,max,min,sqrt,exp}=Math
const ok=k=>typeof k==='string'&&Object.hasOwn(pads66,k)
const bound=(x,a,b)=>min(b,max(a,x))
const axis=v=>typeof v==='number'&&Number.isFinite(v)?bound(v,-1,1):0
const move=(v,u,maxStep)=>v+bound(u-v,-maxStep,maxStep)
const wrap=a=>atan2(sin(a),cos(a))
const speed=f=>hypot(f.vx,f.vz)
const span=(f,p)=>hypot(f.x-p.x,f.z-p.z)
export function nearest66(f){
 let key='home',d=Infinity
 for(const id of keys){
  const dist=span(f,pads66[id])
  if(dist<d){key=id;d=dist}
 }
 return key
}
export function clearance66(f){
 const key=nearest66(f),pad=pads66[key]
 return {key,distance:span(f,pad),height:f.y-pad.y}
}
export function freshFlight66(key='home'){
 if(!ok(key))key='home'
 const {x,y,z}=pads66[key]
 return {x,y,z,a:0,vx:0,vy:0,vz:0,omega:0,roll:0,pitch:0,docked:key,assist:null,leg:0,launch:null,cooldown:0}
}

// Conservative swept skid and rotor envelope. Volumes extend down to the
// water. The exclusion over a rail line includes all train positions. The
// two tall building rows leave a low E/W slot above the market, and the
// eastern shipping channel is the only N/S crossing below the ceiling.
const xmin=-113,xmax=237,zmin=-150,zmax=150,ceiling=117
const blocks=[]
function box(l,r,b,t,y){blocks.push({l,r,b,t,y})}
function pair(l,r,b,t,y){box(l,r,b,t,y);box(l,r,-t,-b,y)}
function apron(l,r,b,t,y,pad,radius){
 const {x,z}=pad
 box(l,x-radius,b,t,y);box(x+radius,r,b,t,y)
 box(l,r,b,z-radius,y);box(l,r,z+radius,t,y)
 box(l,r,b,t,pad.y)
}
// Water, outer edge of the apron, lamp poles, warehouses and rescuer's slot.
apron(-120,244,-156,156,3.2,pads66.home,3.75)
apron(-120,244,-29,29,12.75,pads66.home,3.75)
box(-120,104,-29,29,20.32)
pair(-120,107,5.45,31.6,61.5)
pair(-120,128,26,64,130)
pair(90,244,64,105,57.5)
pair(103,148,5,28,26.5)
box(117,134,-19,19,24.75)
box(146,166,5,50,26.4)
box(199,219,-50,-5,26.4)
for(const id of keys.slice(1)){
 const p=pads66[id]
 apron(p.x-13.6,p.x+27.6,p.z-13.6,p.z+13.6,p.y+2.2,p,3.75)
 box(p.x+5.4,p.x+27.6,p.z-13.6,p.z+13.6,p.y+18.5)
}
function inAir(f){
 if(f.x<xmin||f.x>xmax||f.z<zmin||f.z>zmax||f.y<.166||f.y>ceiling)return false
 return !blocks.some(o=>f.y<o.y&&f.x>o.l&&f.x<o.r&&f.z>o.b&&f.z<o.t)
}
export function validFlight66(f){
 if(!f||typeof f!=='object'||![f.x,f.y,f.z,f.a,f.vx,f.vy,f.vz,f.roll,f.pitch,
  f.omega??0,f.cooldown??0].every(Number.isFinite))return false
 if(!inAir(f)||abs(f.a)>Math.PI+1e-6||abs(f.roll)>.7||abs(f.pitch)>.45||
    abs(f.omega??0)>2.5||speed(f)>32||abs(f.vy)>17||(f.cooldown??0)<0||(f.cooldown??0)>.5)return false
 if(f.docked!==null&&!ok(f.docked)||f.assist!==null&&!ok(f.assist)||f.launch!=null&&!ok(f.launch))return false
 if(!Number.isInteger(f.leg??0)||(f.leg??0)<0||(f.leg??0)>6||!f.assist&&(f.leg??0)!==0)return false
 if(f.docked){
  const p=pads66[f.docked]
  return f.assist===null&&f.launch==null&&f.x===p.x&&f.y===p.y&&f.z===p.z&&
    f.vx===0&&f.vy===0&&f.vz===0&&f.roll===0&&f.pitch===0&&!f.omega
 }
 if(f.launch!=null&&(f.assist||span(f,pads66[f.launch])>5.5))return false
 return true
}
export function setCourse66(f,key){
 if(!ok(key)||!validFlight66(f)||f.docked===key)return false
 const p=pads66[key]
 f.assist=key;f.docked=null;f.launch=null
 f.leg=span(f,p)<2.5&&speed(f)<1.5&&f.y>=p.y&&f.y<p.y+24?6:0
 return true
}

// Clip a 3D segment against all hull-expanded obstacles, then consume
// the remaining time along the contact plane. Opening angles and edge
// tangencies are free. A corner can produce more than one contact.
function sweep(f,dt){
 let event=''
 for(let pass=0;pass<4&&dt>1e-10;pass++){
  const {x,y,z}=f,dx=f.vx*dt,dy=f.vy*dt,dz=f.vz*dt
  let time=1,side='',edge=0,wall=false
  function hit(t,axis,face,boundary=false){
   if(t>=0&&t<time){time=t;side=axis;edge=face;wall=boundary}
  }
  if(x+dx<xmin)hit((xmin-x)/dx,'x',xmin,true)
  if(x+dx>xmax)hit((xmax-x)/dx,'x',xmax,true)
  if(z+dz<zmin)hit((zmin-z)/dz,'z',zmin,true)
  if(z+dz>zmax)hit((zmax-z)/dz,'z',zmax,true)
  if(y+dy>ceiling)hit((ceiling-y)/dy,'y',ceiling,true)
  for(const o of blocks){
   if(min(y,y+dy)>=o.y||max(x,x+dx)<=o.l||min(x,x+dx)>=o.r||max(z,z+dz)<=o.b||min(z,z+dz)>=o.t)continue
   const tx=dx?((dx>0?o.l:o.r)-x)/dx:-Infinity
   const tz=dz?((dz>0?o.b:o.t)-z)/dz:-Infinity
   const ty=dy<0?(o.y-y)/dy:-Infinity
   const entry=max(tx,tz,ty)
   if(entry<0||entry>=time)continue
   const exit=min(dx?((dx>0?o.r:o.l)-x)/dx:Infinity,dz?((dz>0?o.t:o.b)-z)/dz:Infinity,dy>0?(o.y-y)/dy:Infinity)
   if(entry>=exit)continue
   if(ty===entry)hit(entry,'y',o.y)
   else if(tx===entry)hit(entry,'x',dx>0?o.l:o.r)
   else hit(entry,'z',dz>0?o.b:o.t)
  }
  f.x+=dx*time;f.y+=dy*time;f.z+=dz*time
  if(!side)break
  f[side]=edge
  const key='v'+side,normal=f[key],hard=abs(normal)>3.1
  if(hard){f.vx*=.82;f.vz*=.82}
  f[key]=hard?-.09*normal:0
  if(!f.cooldown&&(wall&&abs(normal)>.7||hard)){
   event=wall?'boundary':'impact'
   f.cooldown=.48
  }
  if(f.assist)f.leg=0
  dt*=1-time
 }
 return event
}
const zone=z=>abs(z)<26.001?0:Math.sign(z)
const climb=v=>min(14.8,sqrt(13*abs(v)),abs(v)*2.5)*Math.sign(v)
const cruise=71,channel=161
// Closed-loop steering at every leg. No position or velocity writes to
// route a craft. Steering first arrests manual drift, then uses a vertical
// escape and a small set of visible waypoints above the shipping channel.
function guidance(f,p){
 let x=f.x,z=f.z,y=f.y,final=false
 for(let steps=0;steps<7;steps++){
  const start=zone(f.z),end=zone(p.z)
  switch(f.leg){
   case 0:
    if(speed(f)>.001||abs(f.vy)>.001)return {x,z,y}
    f.leg++;continue
   case 1:
    // Launch at roof level when the street is clear to the pressure lock.
    y=start===0&&end!==0&&(f.x>=128||abs(f.z)<=4.8)?33:cruise
    if(f.y<y-.1)return {x,z,y}
    f.leg++;continue
   case 2:
    if(start===0&&end!==0){
     // Approach westbound above the rescue wharf. The camera sees the
     // tower canyon beyond the illuminated pressure lock as the ship climbs.
     x=122;z=0
     if(hypot(x-f.x,z-f.z)>.20||speed(f)>.5)return {x,z,y:f.y}
    }else if(f.x<channel-.05&&start!==end){
     x=channel;z=start*83
     if(hypot(x-f.x,z-f.z)>.20)return {x,z,y:f.y}
    }
    f.leg++;continue
   case 3:
    if(f.y<cruise-.1)return {x,z,y:cruise}
    f.leg++;continue
   case 4:
    if(end!==0&&p.x<128&&end*f.z<87.8){
     x=channel;z=end*88
     if(hypot(x-f.x,z-f.z)>.20)return {x,z,y:cruise}
    }
    f.leg++;continue
   case 5:
    x=p.x;z=p.z;y=cruise
    if(span(f,p)>.075||speed(f)>.24)return {x,z,y}
    f.leg++;continue
   case 6:
    return {x:p.x,z:p.z,y:p.y,final:true}
  }
 }
 return {x,z,y,final}
}
function tick(f,dt,input,sky){
 const forward=axis(input.forward),turn=axis(input.turn),rise=axis(input.rise),strafe=axis(input.strafe)
 const brake=!!input.brake,manual=forward||turn||rise||strafe||brake
 f.cooldown=max(0,(f.cooldown??0)-dt)
 f.omega??=0;f.leg??=0
 if(manual){f.assist=null;f.leg=0}
 let result=''
 if(f.docked){
  if(brake||!(rise>0||forward>0))return ''
  f.launch=f.docked;f.docked=null;result='takeoff'
 }
 const pad=pads66[nearest66(f)],d=span(f,pad),h=f.y-pad.y
 const capture=rise<0&&!turn&&!strafe&&!brake&&!forward&&d<=2.5&&h>=0&&h<=10&&speed(f)<2
 const s=sin(f.a),c=cos(f.a),wet=sky===0,fog=sky===1
 let vx=0,vy=0,vz=0,yaw=0,limit=brake?18:11,settle=null
 if(f.assist||capture){
  const p=f.assist?pads66[f.assist]:pad
  const goal=capture?{x:p.x,z:p.z,y:p.y,final:true}:guidance(f,p)
  const dx=goal.x-f.x,dz=goal.z-f.z,distance=hypot(dx,dz)
  const v=min(fog?22:27,sqrt(15*distance),distance*2.7)
  if(distance>1e-8){vx=dx/distance*v;vz=dz/distance*v}
  if(goal.final)settle=p
  if(distance>.55||settle){
   const angle=settle?0:atan2(dx,-dz)
   yaw=bound(wrap(angle-f.a)*2.85,-1.83,1.83)
  }
  vy=climb(goal.y-f.y)
  if(settle&&h<.42&&d>.04)vy=climb(.42-h)
  limit=13
 }else{
  if(brake||rise<0)f.launch=null
  const launch=f.launch?pads66[f.launch]:null
  const height=launch?(launch===pads66.home?15.4:launch.y+5.1):0
  if(launch&&f.y>=height-.3)f.launch=null
  if(!brake){
   const power=(fog?20:wet?24:27)/max(1,hypot(forward,strafe))
   const ahead=forward*(forward<0?.53:1),slip=strafe*.61
   if(!f.launch){
    vx=(s*ahead+c*slip)*power;vz=(-c*ahead+s*slip)*power
   }
   vy=rise*(rise<0?10:13)
   if(f.launch)vy=max(vy,climb(height-f.y))
   if(vy<0&&d<3.4&&h<13&&h>=0)vy=max(vy,-max(.6,sqrt(9*h)))
   yaw=turn*(1.8-.74*min(1,speed(f)/25))
  }
 }
 f.omega=move(f.omega,yaw,dt*(brake?8:5.75))
 f.a=wrap(f.a+f.omega*dt)
 const ax=vx-f.vx,az=vz-f.vz,k=min(1,dt*limit/max(1e-9,hypot(ax,az)))
 f.vx+=ax*k;f.vz+=az*k
 f.vy=move(f.vy,vy,(brake?15:9.7)*dt)
 const roll=-.014*(c*ax+s*az)*k/dt-.011*f.omega*speed(f)
 const pitch=-.013*(s*ax-c*az)*k/dt-.003*(s*f.vx-c*f.vz)+.002*f.vy
 const gain=1-exp(-dt*5.4)
 f.roll+=(bound(roll,-.58,.58)-f.roll)*gain
 f.pitch+=(bound(pitch,-.32,.32)-f.pitch)*gain
 const contact=sweep(f,dt)
 if(settle&&span(f,settle)<.022&&abs(f.y-settle.y)<.018&&speed(f)<.12&&abs(f.vy)<.36&&abs(f.a)<.043){
  Object.assign(f,freshFlight66(closestId(settle)));return 'landed'
 }
 return contact||result
}
const closestId=p=>keys.find(k=>pads66[k]===p)
export function fly66(f,dt,input={},sky=0){
 if(!Number.isFinite(dt)||dt<=0||!validFlight66(f))return ''
 const seconds=min(dt,1),n=Math.ceil(seconds*90)
 let event=''
 for(let i=0;i<n;i++){
  const e=tick(f,seconds/n,input||{},sky)
  if(e)event=e
  if(e==='landed')break
 }
 return event
}

// The hull envelope includes room for blades and sway. A lens uses a
// smaller inset. Stop before a parapet even if the far endpoint is clear.
export function boom66(f,x,y,z){
 const dx=x-f.x,dy=y-1.68-f.y,dz=z-f.z
 const eye=f.y+1.68,length=hypot(dx,dz)
 if(length<.01)return {x,y,z,ratio:1}
 const steps=Math.ceil(length/.34)
 let ratio=1
 for(let i=1;i<=steps;i++){
  const u=i/steps,px=f.x+dx*u,py=eye+dy*u,pz=f.z+dz*u
  if(blocks.some(b=>py<b.y-.87&&px>b.l+3.25&&px<b.r-3.25&&pz>b.b+3.25&&pz<b.t-3.25)){
   ratio=(i-1)/steps
   break
  }
 }
 const h=max(0,1-length*ratio/8)
 return {x:f.x+dx*ratio,y:y+h*h*14,z:f.z+dz*ratio,ratio}
}
