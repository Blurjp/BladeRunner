// The walk controller uses a cabin frame facing +Z. During flight we move
// that frame with the aircraft, then rotate actor and camera together.
let activeShip42=null
const foot42=()=>({phase:'foot',t:0})
const boardTime42={foot:0,sit:1.42,seat:0,seal:1.55,air:0,open:1.55,rise:1.42}
const smooth42=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function cabinSpace42(x,z,a){
 if(!a||(!a.pilot&&a.phase!=='park'))return false
 const u=a.x-x,v=a.z-z
 if(!a.pilot&&a.hatch===0&&u>=-4.56&&u<=-1.03&&Math.abs(v)<=.736)return true
 if(Math.abs(u)>1.096||v>1.89||v< -2.42)return false
 return v> -1.59||u>.54
}
function cabinCheckpoint42(x,z,a){return cabinSpace42(x,z,a)}
function upgrade42(v){
 const d=v.sky28?.cross41,p=v.sky28?.half39?.pos
 if(!d||!Array.isArray(d.files)||![4,8].includes(d.files.length))return
 const a=d.ship
 d.files.push(...blank41().files.slice(d.files.length))
 d.level=-1;d.elevator=null
 if(!d.board){
  d.board={phase:a?.pilot?'air':'foot',t:0}
  if(p&&p.x< -36.47&&p.x>=-36.88)p.x=-36.46
 }
 if(!a)return
 Object.assign(a,{field:false,roof:-1,aim:null,hatch:0})
 if(a.phase==='route'&&a.x!==-41&&a.y<82)a.phase='ascend'
 // The old pilot checkpoint stayed at the departure pier until touchdown.
 if(a.pilot&&p){
  if(a.phase==='free'&&!clear41(a.x,a.y,a.z))a.y=82
  p.x=a.x-.79;p.z=a.z+2.18
 }
}
function placeValid43(d,p){
 if(!number41(d.level,-1,139))return false
 const a=d.ship,t=d.elevator
 if(t?.from!=null)return validLift44(d,p,t)
 if(d.deck44)return !a.pilot&&d.site===-1&&d.level===-1&&t===null&&validDeck44(d.deck44)&&insideLoft44(...d.deck44,p.x,p.z)
 if(t!==null){
  if(!t||!number41(t.id,0,139)||typeof t.up!=='boolean'||!Number.isFinite(t.s)||t.s<0||t.s>1||
    d.level!==(t.up?-1:t.id)||a.pilot||d.site!==-1||d.board?.phase!=='foot')return false
  const L=apron43(t.id)
  return Math.hypot(p.x-L.x,p.z-L.z)<.25
 }
 if(a.pilot)return cabinSpace42(p.x,p.z,a)&&d.level===-1
 if(d.level>=0)return d.site===-1&&roofWalk43(d.level,p.x,p.z)
 return shore41(p.x,p.z)||cabinSpace42(p.x,p.z,a)&&a.roof<0||trainSpace41(p.x,p.z,d.rail)
}
function boardValid42(v){
 const {cross41:d,half39:h,court40:c}=v.sky28,a=d.ship,b=d.board,p=h.pos
 if(!b||!Object.hasOwn(boardTime42,b.phase)||!Number.isFinite(b.t)||b.t<0||b.t>boardTime42[b.phase])return false
 if(b.phase==='air'&&!a.pilot||a.pilot&&b.phase!=='air'&&(!activeAuto43(a)||!['foot','rise','sit'].includes(b.phase)))return false
 if(b.phase==='foot'&&!a.pilot&&d.level<0&&!d.elevator)return true
 if(!h.on||h.mode!=='walk'||c?.mode!=='walk'||d.site!==-1)return false
 if(b.phase==='foot')return true
 return (a.pilot||onShip43(d))&&Math.hypot(p.x-a.x+.79,p.z-a.z-2.18)<.18
}
function boardTag42(d,p){
 const a=d.ship,b=d.board
 if(b.phase!=='foot')return b.phase
 if(!a.pilot&&!onShip43(d)||!cabinSpace42(p.x,p.z,a)||p.x-a.x>=4.53)return ''
 if(p.x-a.x>1.28)return 'ramp'
 return Math.hypot(p.x-a.x+.79,p.z-a.z-2.18)<.17?'chair':'cabin'
}
function guideCabin42(q,p,a,goal){
 const z=a.z,x=a.x,list=[],chair=goal==='chair'
 if(a.pilot&&!chair)return
 if(p.x>x+4.53&&Math.abs(p.z-z)>.4)list.push([x+5.32,z])
 if(chair&&p.x>x+1.1)list.push([x+1.02,z])
 if(p.x<=x+1.11&&p.z>z+1.34)list.push([x-.79,z+1.16])
 if(p.x<=x+1.11&&p.z>z+1.34&&!chair)list.push([x-.79,z+.03])
 if(chair)list.push([x-.79,z+.08],[x-.79,z+2.18])
 else{if(p.x<=x+1.11)list.push([x+.86,z]);list.push([x+5.36,z])}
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
 if((!tag&&!q.way42)||q.map||q.book||b.phase==='air')return false
 const phase=x=>{b.phase=x;b.t=0;keys={};q.way42=null;q.target=-1;p.first=false;p.pitch=0;bell39(q,'switch')}
 if(k==='h')q.hidden=!q.hidden
 if(k==='escape'){q.way42=null;q.hidden=false}
 if(b.phase==='seat'){
  if(k==='f'||k==='escape')phase('rise')
  else if(act&&!a.hatch)phase('seal')
 }else if(b.phase==='foot'){
  if(k==='v')p.first=!p.first
  if((k==='r'||k==='b')&&!a.pilot&&!a.hatch)guideCabin42(q,p,a,'exit')
  else if(act&&tag==='chair')phase('sit')
  else if(act||k==='g'||k==='r'&&a.pilot)guideCabin42(q,p,a,'chair')
 }else if(b.phase==='seal'&&k==='escape'){b.phase='open';b.t=1.55-b.t}
 if(k==='m')return false
 return true
}
function boardStep42(d,q,p,dt){
 const a=d.ship,b=d.board,limit=boardTime42[b.phase]
 if(!limit)return
 b.t+=dt
 if(b.t<limit)return
 if(b.phase==='seal'){takeoff41(a);a.view=true;b.phase='air';d.level=-1}
 else if(b.phase==='rise'){b.phase='foot';p.first=false;p.yaw=Math.PI;p.pitch=0}
 else b.phase=a.pilot?'air':'seat'
 b.t=0;keys={};bell39(q,'switch')
}
function land42(d,p,q){
 const a=d.ship
 d.level=a.roof
 if(d.board.phase==='air'){
  d.board={phase:'open',t:0}
  Object.assign(p,{x:a.x-.79,z:a.z+2.18,yaw:Math.PI,pitch:0,first:false})
  q.way42=null;keys={}
 }
 q.target=-1;q.route=null;q.near=-1;q.chart43=false
}
function boardHud42(d,q,p,g,audio,camera){
 const a=d.ship,b=d.board,zone=boardTag42(d,p),chair=zone==='chair',where=a.pilot?autoName43(a):fieldName43(a)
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
 if(b.phase==='foot'&&(a.pilot||a.hatch))buttons=q.way42?g('esc','Stop walking'):g('e',chair?'Sit down':'Walk to seat','gold28')
 if(a.pilot)return {title:row[0],label:'Autopilot &nbsp; / &nbsp; '+where,top:camera+audio,
  inner:'<section class="way39"><label>Cabin secured</label><b class="speed41"></b></section>',
  bottom:'<div class="task39">'+(q.way42?'Walking to flight deck':chair?'Sit to access flight controls.':'WASD move · Drag to look · E return to seat')+'</div>',buttons}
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
 o.position.copy(world((a.pilot?.79:a.x-p.x)*(1-side),.647,-2.18-.22*side-.21*Math.sin(k*Math.PI)))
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
  const open=a.hatch>0?1-smooth42(a.hatch/1.55):phase==='seal'?1-smooth42(b.t/1.55):phase==='open'?smooth42(b.t/1.55):+(a.phase==='park')
  hull.position.set(a.x,a.y-1.29,a.z)
  hull.rotation.set(.003*a.v,a.yaw,a.bank,'YXZ')
  hull.visible=a.pilot||Math.hypot(p.x-a.x,p.z-a.z)<90
  hull.updateMatrixWorld(true)
  if(hull.visible)ship.step(r.time,open,a.phase==='park'?1-open:1,sit)
  if(sit)seatPose42(q,hull,a,b,p,r.time,dt,k)
  const d=r.d.cross41,actor=q.actor.a
  const onDeck=a.pilot||onShip43(d)&&Math.abs(p.z-a.z)<3.15&&p.x<a.x+6.6&&p.x>a.x-1.25
  if(!sit&&!a.pilot){
   const ground=height43(d)
   actor.o.position.y+=ground;actor.shadow.position.y+=ground;c.position.y+=ground
  }
  if(!sit&&!onDeck){last=null;prev=null;return}
  const world=(x,y,z)=>new V(x,y,z).applyMatrix4(hull.matrixWorld)
  const f=r.stage38
  f.focus=0;f.exposure=.94
  if(!sit){
   const rise=clamp((a.x+4.55-p.x)/2.97,0,1)*.62
   const {a:actor}=q.actor
   actor.o.position.y=.025+rise;actor.shadow.position.y=.018+rise
   const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
   const v=smooth42((a.x+6.6-p.x)/2.06),y=rise+1.65
   const H=a.y-1.29
   actor.o.position.y+=H;actor.shadow.position.y+=H
   c.position.y+=rise+(a.pilot?H:0)
   if(!p.first){
    actor.o.visible=actor.shadow.visible=true
    const arm=1.72,side=.425,dx=sn*arm+cs*side,dz=cs*arm-sn*side
    let factor=1
    // Port opening extends to the edge of the ramp. Test the boom itself,
    // including the part spanning the sidewall at oblique headings.
    for(let j=1;j<=30;j++){
     const x=p.x+dx*j/30,z=p.z-a.z+dz*j/30
     if(x<a.x-1.37||x<a.x+1.77&&(z>2.68||z< -2.29)||Math.abs(x-a.x-1.58)<.24&&Math.abs(z)>.918){
      factor=(j-1)/30;break
     }
    }
    const back=new V(p.x+dx*factor,clamp(y+.39-.86*Math.sin(p.pitch)+.26*(1-factor),1.18,2.883),p.z+dz*factor)
    const look=new V(p.x-sn*1.85,rise+1.2+1.94*Math.tan(p.pitch),p.z-cs*1.85)
    if(factor<.28){
     back.y=Math.min(2.87,y+.58)
     back.x=clamp(p.x+cs*.49,a.x-1.32,a.x+6.77);back.z=p.z-sn*.49
     if(Math.abs(back.x-a.x-1.58)<.25)back.z=clamp(back.z,a.z-.88,a.z+.88)
    }
    const rot=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(back,look,new V(0,1,0)))
    back.y+=H;look.y+=H
    c.position.lerp(back,v);c.quaternion.slerp(rot,v);c.fov+=(71-c.fov)*v
    if(!a.pilot&&last&&prev==='foot'&&v>.76&&factor>.64&&dt>0){
     c.position.lerp(last.p,Math.exp(-dt*16));c.quaternion.slerp(last.q,Math.exp(-dt*17))
    }
   }
   if(a.pilot){
    const turn=hull.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI))
    const centre=new V(a.x,H,a.z)
    c.position.sub(centre).applyQuaternion(turn).add(centre);c.quaternion.premultiply(turn)
    actor.o.position.copy(world(a.x-p.x,.645,a.z-p.z))
    q.bodyYaw43=actor.o.rotation.y
    actor.o.quaternion.premultiply(turn);actor.shadow.visible=false
   }
   if(prev==='rise')q.return42=.32
   if(q.return42&&last){
    const u=clamp(dt/q.return42,0,1)
    c.position.lerp(last.p,1-u);c.quaternion.slerp(last.q,1-u);q.return42=Math.max(0,q.return42-dt)
   }
  }else{
   if(phase==='sit'&&prev!=='sit')q.start42=last
   const flight=phase==='air'||phase==='seal'||phase==='open'||a.pilot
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
   if(a.pilot&&!a.view&&phase==='air'){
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
