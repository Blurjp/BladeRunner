// The three service segments are rendered in the train's moving frame.
// Distances are metres. 8 s at each end of a 48 s run give a 720 m integral.
const railStops30=[4,13,10], title30=i=>stops28[railStops30[i]],car30=z=>clamp(Math.round(z/14),0,3)
function stationHere30(r){
 if(!r.foot)return -1
 const p=r.room?r.address:nearestDoor28(r.foot.x,r.foot.z)
 if(!r.room&&Math.hypot(p.x-r.foot.x,p.z+20-r.foot.z)>18)return -1
 return railStops30.indexOf(p.id)
}
function profile30(t){
 let u=Math.max(0,t-16),a=Math.min(8,u,48-u)
 let distance=u<8?1.125*u*u:u<=40?18*(u-4):720-1.125*(48-u)**2
 return {distance,speed:2.25*a,open:T.MathUtils.smoothstep(Math.min(t,16-t),.15,1.65)}
}
function safe30(x,z,opened,cam=false){
 if(!Number.isFinite(x+z))return false
 let dz=Math.abs(z-14*car30(z))
 if(x>=2.17)return opened>=0&&z>=-10&&z<=52&&x<=(Math.abs(z-14)<.87?5.94:5.04)
 if(x>(cam?1.57:1.36))return opened>.94&&dz<(cam?.94:.79)
 if(z< -6.34||z>48.34)return false
 if(x<-.59&&dz<1.65)return false
 return Math.abs(x)<(dz>6.05?(cam?.68:.51):dz>1.36?(cam?.91:.735):1.44)
}
function enter30(r,leg,resume=false){
 if(r.rail)return
 r.menu='';keys={};r.drag=null;r.path=r.nav=null;r.landing=r.hidden=false
 r.vel=r.lift=r.drift=r.power=0;r.tilt=0;r.zoom=1;r.view=0
 if(!resume){
  dropFloor29(r)
  r.d.foot=r.foot=null
  r.d.trip30={leg,t:2,x:4.44,z:14,yaw:Math.PI/2}
 }
 const d=r.d,q=d.trip30,sc=new T.Scene()
 const a=r.rail={sc,q,info:-1,stamp:'',path:null,dialog:null,lights:[],rigs:[],owned:new Set(),pace:1,roll:0,steps:0,
  book:d.log30??=blank30(),own(o){a.owned.add(o);return o}}
 r.sound.step();a.weather=d.light
 sc.environment=r.inside.environment;sc.environmentIntensity=.34
 a.sky=cabinSky30(a)
 a.corr=corridor30(a);a.coach=coach30(a)
 a.decor=details30(r,a);a.riders=riders30(r,a)
 a.sound=wheels30()
 sc.add(r.eli.o,r.eli.shadow)
 r.eli.o.rotation.y=q.yaw+Math.PI
 if(!resume)announcement30(a,leg)
 a.profile=profile30(q.t)
 railTick30(r,0);hud28(r);save()
}
function dispose30(r){
 const a=r.rail
 if(!a)return
 r.sound29?.pause();a.pa?.pause();a.sound.stop()
 a.coach.dispose();a.corr.dispose();a.riders.dispose()
 for(let rig of a.rigs)r.people29.release(rig)
 for(let o of a.owned)o.dispose()
 r.sc.add(r.eli.o,r.eli.shadow);a.sc.clear()
 r.rail=null;r.d.light=a.weather;r.city.climate(r.d.light)
}
function lift30(r){
 const a=r.rail,q=a.q
 if(q.x<2.17||q.t>15)return
 const station=railStops30[q.leg],p=site28(station),d=r.d
 dispose30(r)
 delete d.trip30
 d.target=station;r.menu='';r.view=0;r.hidden=false;r.zoom=1;r.tilt=0;r.focus=r.near=-1
 keys={};r.drag=null
 r.foot=d.foot={x:p.x,z:p.z+25,yaw:Math.PI}
 r.eli.o.rotation.y=0
 r.city.stream(p.x,p.z)
 loadFloor29(r)
 tick28(r,.016);hud28(r);save()
 tip(stops28[station]+' · Street level')
}
function routeHud30(r){
 let line=railStops30.map((id,i)=>{
  let jump=()=>enter30(r,i)
  let approach=()=>{toggle28(r);auto28(r,site28(id))}
  return '<article><div><label>Platform 0'+(i+1)+'</label><h3>'+title30(i)+'</h3><p>Next stop &nbsp; / &nbsp; '+title30((i+1)%3)+'</p></div><nav>'+
  (!r.foot?btn('Fly to station',approach):'')+btn('<kbd>'+(i+1)+'</kbd> Go to platform →',jump,'gold28')+'</nav></article>'
 }).join('')
 ui.innerHTML='<div class="sky28 menu28 book29 transit30"><header><label>South Port &nbsp; / &nbsp; Night rail</label>'+btn('Esc &nbsp; Back',()=>toggle28(r))+'</header><section><h2>'+radio30.title+'</h2><p>One train. Four witnesses. Find '+person30(1)+' in Car 02.</p>'+line+
 '<div class="quiet29">Go directly to the platform or use U in the station hall. Walk aboard or press F. Your aircraft can be recalled from the street.</div></section></div>'
}
function railKey30(r,k){
 const a=r.rail
 if(!a){
  if(r.converse29)return false
  if(r.menu==='route30'){
   if(k==='escape'||k==='u')toggle28(r)
   if(['1','2','3'].includes(k))enter30(r,+k-1)
   return true
  }
  if(k!=='u'||r.menu)return false
  const here=stationHere30(r)
  if(here>=0)enter30(r,here)
  else toggle28(r,'route30')
  return true
 }
 if(a.dialog){answerKey30(r,k);return true}
 if(r.menu){
  if(k==='escape'||k==='j'&&r.menu==='railNotes'||k==='u')toggle28(r)
  return true
 }
 const q=a.q,on=q.x<1.86
 if(k==='escape'){
  if(a.info>=0||a.path||r.hidden){a.info=-1;a.path=null;r.hidden=false}
  else if(a.chase)endRush30(r,false)
  else toggle28(r,'pause')
 }else if(k==='h')r.hidden=!r.hidden
 else if(k==='j')toggle28(r,'railNotes')
 else if(k==='v'||k==='c'){r.tilt=0;r.view=k==='c'?0:1-r.view;r.zoom=1}
 else if(k==='n'){r.d.light=(r.d.light+1)%3}
 else if(k==='f'||k==='u')transfer30(r)
 else if(k===' '&&!a.chase&&on){
  if(q.t>=1.7&&q.t<14&&q.x<1.32){q.t=14.1;a.pace=1}
  else a.pace=a.pace===1?3:1
 }
 else if(k==='k'&&on&&!a.path&&!a.chase)startRush30(r)
 else if(a.chase){if(k==='e'||k==='q')pulse30(r)}
 else if(k==='e'&&a.info>=0)a.info=-1
 else if((k==='e'||k==='t')&&!on){
  if(k==='t'||Math.abs(q.z-14)<2.1&&q.x>4.2)path30(r,[[3.24,q.z],[3.24,14],[5.58,14]],'lift')
  else transfer30(r)
 }
 else if(k==='e'||k==='t')seek30(r,car30(q.z),k==='t')
 else if(['1','2','3','4'].includes(k))seek30(r,+k-1)
 else return true
 hud28(r)
 return true
}
function path30(r,nodes,why,id=-1){
 const a=r.rail
 a.info=-1;a.path={nodes,why,id}
 keys={};r.menu='';r.drag=null;hud28(r)
}
function transfer30(r){
 const a=r.rail,q=a.q,i=car30(q.z),z=14*i
 if(a.chase)return
 if(q.x>=1.86)path30(r,[[3.18,q.z],[3.18,z],[0,z]],'aboard')
 else if(a.path?.why==='alight'){a.path=null}
 else path30(r,[[0,q.z],[0,z],[3.18,z]],'alight')
}
function railMotion30(r,dt){
 const a=r.rail,q=a.q,k=a.dialog?{}:keys
 const turn=+(k.arrowleft||k.z||false)-+(k.arrowright||k.x||false)
 const forward=+(k.w||k.arrowup||false)-+(k.s||k.arrowdown||false)
 const side=+(k.d||false)-+(k.a||false)
 if(turn||forward||side){a.path=null;a.info=-1}
 q.yaw=turn17(q.yaw+turn*dt*2.16)
 const mag=Math.max(1,Math.hypot(forward,side)),v=(k.shift?5.25:2.57)*dt/mag
 const x0=q.x,z0=q.z
 let dx=(Math.cos(q.yaw)*side-Math.sin(q.yaw)*forward)*v
 let dz=(-Math.cos(q.yaw)*forward-Math.sin(q.yaw)*side)*v
 const path=a.path
 let last=false
 if(path){
  const [x,z]=path.nodes[0],l=Math.hypot(x-q.x,z-q.z)
  let f=l<.0001?1:Math.min(1,dt*3.6/l)
  if(l>.18)q.yaw+=turn17(Math.atan2(q.x-x,q.z-z)-q.yaw)*(1-Math.exp(-dt*9))
  dx=f*(x-q.x);dz=f*(z-q.z);last=f===1
 }
 let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06))
 for(let j=0;j<n;j++){
  if(safe30(q.x+dx/n,q.z,a.profile.open))q.x+=dx/n
  if(safe30(q.x,q.z+dz/n,a.profile.open))q.z+=dz/n
 }
 const length=Math.hypot(q.x-x0,q.z-z0),e=r.eli
 if(length>.0001){
  e.o.rotation.y+=turn17(Math.atan2(q.x-x0,q.z-z0)-e.o.rotation.y)*(1-Math.exp(-dt*14))
  a.steps+=length
  if(a.steps>(k.shift?1.1:.81)){r.sound.tap(.3);a.steps=0}
 }
 e.o.position.set(q.x,.022,q.z);e.shadow.position.set(q.x,.016,q.z)
 pose22(e,length<.001?'Idle':k.shift?'Run':'Walk',dt,{virtual:q,offset:0})
 if(path&&last&&Math.hypot(q.x-path.nodes[0][0],q.z-path.nodes[0][1])<.01){
  path.nodes.shift()
  if(!path.nodes.length){
   a.path=null
   if(path.why==='lift')return lift30(r)
   if(path.why==='speak')talk30(r,path.id)
   if(path.why==='read'){a.info=path.id;a.book.found|=1<<path.id;save()}
   if(path.why==='aboard')q.yaw=0
   if(path.why==='alight')q.yaw=-Math.PI/2
   hud28(r)
  }
 }
}
function railTick30(r,dt){
 const a=r.rail,q=a.q
 if(r.menu){
  if(a.pa&&!a.pa.paused){a.pa.pause();a.resumeAudio=true}
  a.sound.step(0,0,true);return
 }
 if(a.resumeAudio){
  if(!s.mute15&&!a.dialog&&a.subtitle>0)a.pa.play().catch(()=>{})
  a.resumeAudio=false
 }
 r.age+=dt;r.time+=dt
 // A person on the platform can wait as long as they need. A door sensor
 // holds the train if someone's path spans both sides of the opening.
 const hold=q.x>=1.32||a.path?.why==='alight'||a.path?.why==='aboard'
 if(q.t<14&&hold)q.t=Math.min(12,q.t+dt)
 else if(q.t<16&&hold)q.t=12
 else q.t+=dt*a.pace
 if(q.t>=64){
  announcement30(a,(q.leg+1)%3)
  q.leg=(q.leg+1)%3;q.t-=64;a.pace=1
  save()
 }
 a.profile=profile30(q.t)
 railMotion30(r,dt)
 if(!r.rail)return
 const {open,speed,distance}=a.profile
 a.roll=.006*Math.sin(distance*.51)*speed/18
 a.sky.step(dt,r.d.light,r.time)
 a.corr.step(dt,q.leg,distance,r.time,r.d.light)
 a.coach.step(dt,open,title30(q.leg),title30((q.leg+1)%3),speed,r.time)
 a.sound.step(speed,q.t,s.mute15||document.hidden)
 if(a.chase)rushTick30(r,dt)
 a.decor.step(dt,r.time);a.riders.step(dt,r.time)
 camera30(r,a)
 const mark=[q.x>=1.86,car30(q.z),a.info,!!a.chase,!!a.path,q.t<14,q.t<16,a.pace,a.dialog?.text,r.d.light].join('/')
 if(a.stamp!==mark)hud28(r)
 a.stamp=mark;paStep30(a,dt)
 const el=ui.querySelector('.meter30')
 if(el){
  let info=q.x>=1.86?'Platform 0'+(q.leg+1)+'   ·   Board through an open door':
   q.t<14?'Doors open    /    '+(hold?'Holding':Math.ceil(14-q.t)+' s to close'):
   q.t<16?'Stand clear   /   Doors closing':Math.round(speed*3.6)+' km/h    /    '+Math.ceil(720-distance)+' m    /    '+Math.ceil(64-q.t)+' s'
  if(a.path?.why==='alight'&&q.t>15)info+='    ·    Exit requested'
  if(a.chase)info=rushInfo30(a)
  el.textContent=info
  const bar=ui.querySelector('.railBar30 b')
  if(bar)bar.style.width=(100*distance/720)+'%'
 }
 if(r.age>2.5){r.age=0;save()}
}
function camera30(r,a){
 const q=a.q,c=r.c,el=r.eli,dx=Math.sin(q.yaw),dz=Math.cos(q.yaw)
 const inside=q.x<1.87,shake=inside?a.roll:0
 let target=new V(q.x,1.54+shake,q.z)
 el.shadow.visible=true;el.o.visible=true
 let fov=68
 if(a.dialog||a.info>=0){
  const dialog=a.dialog,i=dialog?.id??a.info,z=14*i
  const t=dialog?dialog.time:0
  if(dialog){
   c.position.set(.19,1.59+shake,z-.34+.042*Math.sin(t))
   target.set(-1.034,1.49,z-.83)
   fov=41
  }else{
   c.position.set(-.78,1.29+shake,z+.34)
   target.set(-1.34,1.049,z+.74)
   fov=35
  }
  el.o.visible=el.shadow.visible=false
 }else{
  let ang=clamp(r.tilt+(r.view?0:.13),-1.15,1.15),axis=new V(dx*Math.cos(ang),Math.sin(ang),dz*Math.cos(ang))
  const ideal=r.view?0:(inside?2.29:3.28)*r.zoom
  let back=ideal
  for(let l=.09;l<ideal;l+=.073){
   const x=q.x+axis.x*l,z=q.z+axis.z*l,y=target.y+axis.y*l
   if(y<.17||y>(inside?2.29:3.6)||!safe30(x,z,a.profile.open,true)||
     (x>=1.6&&x<=2.2&&Math.abs(z-14*car30(z))>.87)){
    back=Math.max(0,l-.22);break
   }
  }
  c.position.copy(target).addScaledVector(axis,back)
  if(a.chase&&!r.view&&back>.77){
   let offset=q.x>0?-.46:.46
   if(safe30(c.position.x+offset,c.position.z,a.profile.open,true)){
    c.position.x+=offset;target.x+=offset*.47
   }
   c.position.y=Math.min(2.12,c.position.y+.24)
  }
  if(back<.77){el.o.visible=false;c.position.copy(target);c.position.y+=.065}
  target.addScaledVector(axis,-1)
  if(el.o.visible)target.y-=.09
 }
 c.lookAt(target);c.rotateZ(shake*.33)
 if(fov!==c.fov){c.fov=fov;c.updateProjectionMatrix()}
}
