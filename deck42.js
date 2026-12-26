// The player and stationary cabin share world space. A seated player keeps
// a departure anchor until touchdown. Their rendered skeleton travels with the hull.
let activeShip42=null
const foot42=()=>({phase:'foot',t:0})
const boardTime42={foot:0,sit:1.42,seat:0,seal:1.55,air:0,open:1.55,rise:1.42}
const smooth42=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function cabinSpace42(x,z,a){
 if(!a||a.phase!=='park'||a.pilot)return false
 const u=a.x-x,v=a.z-z
 if(u>=-4.56&&u<=-1.03&&Math.abs(v)<=.736)return true
 if(Math.abs(u)>1.096||v>1.89||v< -2.42)return false
 return v> -1.59||u>.54
}
function cabinCheckpoint42(x,z,a){
 if(a?.pilot)return Math.hypot(x+41.79,z-z41[a.stop]-2.18)<.18
 return cabinSpace42(x,z,a)
}
function upgrade42(v){
 const d=v.sky28?.cross41
 if(d&&d.board===undefined&&Array.isArray(d.files)&&d.files.length===4){
  d.files.push(...blank41().files.slice(4))
  d.board={phase:d.ship?.pilot?'air':'foot',t:0}
  if(d.ship?.pilot&&d.ship.phase==='route'&&d.ship.x!==-41&&d.ship.y<78)d.ship.phase='ascend'
  const p=v.sky28.half39?.pos
  if(p&&p.x< -36.47&&p.x>=-36.88)p.x=-36.46
 }
}
function boardValid42(v){
 const {cross41:d,half39:h,court40:c}=v.sky28,a=d.ship,b=d.board,p=h.pos
 if(!b||!Object.hasOwn(boardTime42,b.phase)||!Number.isFinite(b.t)||b.t<0||b.t>boardTime42[b.phase])return false
 if((b.phase==='air')!==a.pilot)return false
 if(b.phase==='foot'&&p.x>=-36.47)return true
 if(!h.on||h.mode!=='walk'||c?.mode!=='walk'||d.site!==-1)return false
 if(a.pilot)return p.x<=-34.8&&Math.abs(p.z-z41[a.stop])<5.5
 if(!cabinSpace42(p.x,p.z,a))return false
 return b.phase==='foot'||Math.hypot(p.x+41.79,p.z-a.z-2.18)<.18
}
function boardTag42(d,p){
 const a=d.ship,b=d.board
 if(b.phase!=='foot')return b.phase
 if(a.phase!=='park'||p.x>=-36.47)return ''
 if(p.x> -39.72)return 'ramp'
 return Math.hypot(p.x+41.79,p.z-a.z-2.18)<.17?'chair':'cabin'
}
function guideCabin42(q,p,a,goal){
 const z=a.z,list=[],chair=goal==='chair'
 if(p.x> -36.47&&Math.abs(p.z-z)>.4)list.push([-35.86,z])
 if(chair&&p.x> -39.9)list.push([-39.98,z])
 if(p.x< -39.89&&p.z>z+1.34)list.push([-41.79,z+1.16])
 if(p.x<=-39.9&&p.z>z+1.34&&!chair)list.push([-41.79,z+.03])
 if(chair)list.push([-41.79,z+.08],[-41.79,z+2.18])
 else{if(p.x< -39.9)list.push([-40.14,z]);list.push([-35.5,z])}
 q.target=-1;q.route=null;q.way42={goal,list};keys={};p.first=false
}
function cabinInput42(q,p,dt){
 const route=q.way42
 if(!route)return {}
 if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].some(k=>keys[k])){q.way42=null;return keys}
 const [x,z]=route.list[0],dist=Math.hypot(x-p.x,z-p.z)
 if(dist<.043&&route.list.length>1){route.list.shift();return cabinInput42(q,p,dt)}
 const dir=dist<.043?(route.goal==='chair'?Math.PI:-Math.PI/2):Math.atan2(p.x-x,p.z-z)
 const delta=turn17(dir-p.yaw)
 p.yaw=turn17(p.yaw+clamp(delta,-dt*4.3,dt*4.3));p.pitch*=Math.exp(-6*dt)
 if(dist<.043&&Math.abs(delta)<.042){q.way42=null;return {}}
 return {w:dist>=.043&&Math.abs(delta)<.11,limit:dist}
}
function keyBoard42(r,k,act){
 const {half39:h,cross41:d}=r.d,q=r.stage38.walk39,p=h.pos,a=d.ship,b=d.board,tag=boardTag42(d,p)
 if(a.pilot||(!tag&&!q.way42)||q.map||q.book)return false
 const phase=x=>{b.phase=x;b.t=0;keys={};q.way42=null;q.target=-1;p.first=false;p.pitch=0;bell39(q,'switch')}
 if(k==='h')q.hidden=!q.hidden
 if(k==='escape'){q.way42=null;q.hidden=false}
 if(b.phase==='seat'){
  if(k==='f'||k==='escape')phase('rise')
  else if(act)phase('seal')
 }else if(b.phase==='foot'){
  if(k==='v')p.first=!p.first
  if(k==='r'||k==='b')guideCabin42(q,p,a,'exit')
  else if(act&&tag==='chair')phase('sit')
  else if(act||k==='g')guideCabin42(q,p,a,'chair')
 }else if(k==='escape'&&b.phase==='seal'){b.phase='open';b.t=1.55-b.t}
 if(k==='m')return false
 return true
}
function boardStep42(d,q,p,dt){
 const a=d.ship,b=d.board,limit=boardTime42[b.phase]
 if(!limit)return
 b.t+=dt
 if(b.t<limit)return
 if(b.phase==='seal'){takeoff41(a);a.view=true;b.phase='air'}
 else if(b.phase==='rise'){b.phase='foot';p.first=false;p.yaw=Math.PI;p.pitch=0}
 else b.phase='seat'
 b.t=0;keys={};bell39(q,'switch')
}
function land42(d,p,q){
 d.board={phase:'open',t:0}
 Object.assign(p,{x:-41.79,z:d.ship.z+2.18,yaw:Math.PI,pitch:0,first:false})
 keys={};q.target=-1;q.route=null;q.way42=null;q.near=-1
}
function boardHud42(d,q,p,g,audio,camera){
 const a=d.ship,b=d.board,zone=boardTag42(d,p),chair=zone==='chair',where=stops41[a.stop]
 const row={
  ramp:['Boarding ramp','Follow the amber handrail into the cabin.'],
  cabin:['Passenger cabin','The flight deck is forward, beside the right armrest.'],
  chair:['Flight deck','Take the seat when you are ready.'],
  sit:['Taking the controls','Adjusting the seat.'],
  seat:['Pilot seat','Start engines or stand and walk back down the ramp.'],
  seal:['Hatch closing','Press Esc to reopen before lift.'],
  open:['Opening hatch','Wait for the ramp to extend.'],
  rise:['Standing up','The ramp is on your left as you face the nose.']
 }[zone||'ramp']
 let buttons=b.phase==='seat'?g('e','Take off','gold28')+g('f','Stand up'):b.phase==='seal'?g('esc','Cancel launch'):''
 if(b.phase==='foot')buttons=q.way42?g('esc','Stop walking'):g('e',chair?'Sit down':'Walk to seat','gold28')+g('r','Walk out')
 const task=q.way42?(q.way42.goal==='chair'?'Walking to flight deck':'Walking down the ramp'):row[1]
 return {title:row[0],label:'Nightjar 07 &nbsp; / &nbsp; '+where,top:(b.phase==='foot'?camera:'')+audio,inner:'',
  bottom:'<div class="task39">'+task+'</div>'+(b.phase==='foot'?'<div class="move39">WASD move · Drag to look · H hide</div>':''),buttons}
}


// Armatures use +Z as the forward vector. Solve both pedal and grip contacts
// in the current aircraft frame, including the roll of a banked turn.
function seatPose42(q,hull,a,b,p,t,dt,k){
 const {a:actor,hero}=q.actor,o=actor.o,bones=hero.avatar.look35.bones
 pose22(actor,'Idle',dt,{virtual:p})
 hero.time=t
 const world=(x,y,z)=>new V(x,y,z).applyMatrix4(hull.matrixWorld)
 const orient=hull.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI))
 const dir=(x,y,z)=>new V(x,y,z).applyQuaternion(orient)
 o.visible=true;actor.shadow.visible=false
 o.quaternion.copy(orient)
 const side=smooth42(k*1.42),sink=smooth42((k-.23)/.77),reach=smooth42((k-.37)/.63)
 o.position.copy(world((a.pilot?.79:-41-p.x)*(1-side),.647,-2.18-.22*side-.21*Math.sin(k*Math.PI)))
 o.position.add(world(0,1.204,-2.4).sub(bones.pelvis.getWorldPosition(new V())).multiplyScalar(sink))
 bones.spine_01.rotateX(.18*Math.sin(k*Math.PI)+.036*k)
 bones.spine_02.rotateX(.074*k)
 bones.neck.rotateY(.093*Math.sin(t*.61)*k)
 for(const n of [-1,1]){
  const s=n>0?'l':'r',foot=bones['foot_'+s],hand=bones['hand_'+s]
  const u=smooth42(k*1.65+(n>0?0:-.3)),lateral=n>0?.14:0
  const shoe=world((.79+n*-.147)*(1-u)-n*.191*u,.751+Math.sin(u*Math.PI)*(.16+lateral),-2.26-u*.525)
  solve17(bones['thigh_'+s],bones['calf_'+s],foot,shoe,dir(.193*n,.23,1),smooth42(k*4))
  const ankle=orient.clone().multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),2.02))
  foot.quaternion.slerp(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(ankle),u)
  solve17(bones['upperarm_'+s],bones['lowerarm_'+s],hand,world(-n*.341,1.493,-2.61),dir(n*.36,-1,-.48),reach)
 }
 stepPilot35(hero,dt,0)
 o.updateMatrixWorld(true)
}
function mount42(r,root,own){
 const hull=new T.Group(),c=r.c
 hull.name='Nightjar 07 / cabin and airframe';root.add(hull)
 const ship=hull42(T,hull,own)
 let last=null,prev=null
 function step(dt,p,a,q,b){
  const phase=b.phase,sit=phase!=='foot',atFoot=phase==='foot'
  const k=phase==='sit'?smooth42(b.t/1.42):phase==='rise'?1-smooth42(b.t/1.42):+sit
  const open=phase==='seal'?1-smooth42(b.t/1.55):phase==='open'?smooth42(b.t/1.55):+(a.phase==='park')
  hull.position.set(a.x,a.y-1.29,a.z)
  hull.rotation.set(.003*a.v,a.yaw,a.bank,'YXZ')
  hull.visible=a.pilot||Math.hypot(p.x-a.x,p.z-a.z)<90
  hull.updateMatrixWorld(true)
  if(hull.visible)ship.step(r.time,open,a.phase==='park'?1-open:1,sit)
  if(sit)seatPose42(q,hull,a,b,p,r.time,dt,k)
  const onDeck=a.phase==='park'&&Math.abs(p.z-a.z)<5.5&&p.x< -34.4
  if(!sit&&!onDeck){last=null;prev=null;return}
  const world=(x,y,z)=>new V(x,y,z).applyMatrix4(hull.matrixWorld)
  const f=r.stage38
  f.focus=0;f.exposure=.94
  if(!sit){
   const rise=clamp((-36.45-p.x)/2.97,0,1)*.62
   const {a:actor}=q.actor
   actor.o.position.y=.025+rise;actor.shadow.position.y=.018+rise
   const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
   const v=smooth42((-34.4-p.x)/2.06),y=rise+1.65
   c.position.y+=rise
   if(!p.first){
    actor.o.visible=actor.shadow.visible=true
    const arm=1.72,side=.425,dx=sn*arm+cs*side,dz=cs*arm-sn*side
    let factor=1
    // Port opening extends to the edge of the ramp. Test the boom itself,
    // including the part spanning the sidewall at oblique headings.
    for(let j=1;j<=30;j++){
     const x=p.x+dx*j/30,z=p.z-a.z+dz*j/30
     if(x< -42.37||x< -39.23&&(z>2.68||z< -2.29)||Math.abs(x+39.42)<.24&&Math.abs(z)>.918){
      factor=(j-1)/30;break
     }
    }
    const back=new V(p.x+dx*factor,clamp(y+.39-.86*Math.sin(p.pitch)+.26*(1-factor),1.18,2.883),p.z+dz*factor)
    const look=new V(p.x-sn*1.85,rise+1.2+1.94*Math.tan(p.pitch),p.z-cs*1.85)
    if(factor<.28){
     back.y=Math.min(2.87,y+.58)
     back.x=clamp(p.x+cs*.49,-42.32,-34.23);back.z=p.z-sn*.49
     if(Math.abs(back.x+39.42)<.25)back.z=clamp(back.z,a.z-.88,a.z+.88)
    }
    const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(back,look,new V(0,1,0)))
    c.position.lerp(back,v);c.quaternion.slerp(rot,v);c.fov+=(71-c.fov)*v
    if(last&&prev==='foot'&&v>.76&&factor>.64&&dt>0){
     c.position.lerp(last.p,Math.exp(-dt*16));c.quaternion.slerp(last.q,Math.exp(-dt*17))
    }
   }
   if(prev==='rise')q.return42=.32
   if(q.return42&&last){
    const u=clamp(dt/q.return42,0,1)
    c.position.lerp(last.p,1-u);c.quaternion.slerp(last.q,1-u);q.return42=Math.max(0,q.return42-dt)
   }
  }else{
   if(phase==='sit'&&prev!=='sit')q.start42=last
   const flight=phase==='air'||phase==='seal'||phase==='open'
   const u=flight?(1-open)*smooth42((a.y-.7)/4+.44):0
   const pos=world(1.04-.31*k-.27*u,2.39-.225*k-.13*u,-.23-.61*k-.71*u)
   const look=world(.37-.54*k,1.62+.091*k,-2.43-1.72*k-4.8*u)
   c.position.copy(pos);c.lookAt(look);c.rotateZ(a.bank*.8);c.fov=71+u*6
   if(phase==='sit'&&q.start42){
    const w=1-smooth42(b.t/1.14)
    c.position.lerp(q.start42.p,w);c.quaternion.slerp(q.start42.q,w);c.fov+=(q.start42.fov-c.fov)*w
   }
   // The optional chase camera is user selected. Default boarding, flight
   // and touchdown stay inside the cabin.
   if(a.pilot&&!a.view){
    const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw)
    let len=16.2
    for(let l=5;l<len;l+=.54){
     const x=a.x+sn*l,z=a.z+cs*l
     if(roofs41.some(([X,Z,w,h,y])=>Math.abs(x-X)<w*.5+.34&&Math.abs(z-Z)<h*.5+.34&&a.y+4<y)){len=l-.6;break}
    }
    c.position.set(a.x+sn*len,a.y+5.8+Math.max(0,a.y-19)*.08,a.z+cs*len)
    c.lookAt(a.x,a.y+.23-Math.max(0,a.y-19)*.14,a.z)
    c.rotateZ(a.bank*.39);c.fov=58+Math.abs(a.v)*.21
   }
   if(phase==='open'&&prev==='air')q.land42=last
   if(phase==='open'&&q.land42){
    const w=1-smooth42(b.t/.8)
    c.position.lerp(q.land42.p,w);c.quaternion.slerp(q.land42.q,w);c.fov+=(q.land42.fov-c.fov)*w
   }
  }
  c.near=.059;c.updateProjectionMatrix()
  last={p:c.position.clone(),q:c.quaternion.clone(),fov:c.fov};prev=phase
 }
 return {step,hull}
}
