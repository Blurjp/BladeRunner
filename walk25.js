// Two linked spaces. A continuous exterior camera is composited through real window openings.
const marks25=[[-.38,-.92],[.38,-.92],[-.37,1.7],[.37,1.7],[0,-3.8]]
function setupDeck25(r){
 const k=r.k,a=state25(),sc=new T.Scene(),room=cabin25(k)
 const q=r.deck25={sc,room,outer:r.c.clone(),item:token24(2*k),second:token24(2*k+1),radio:receiver25(r),
  knobs:a.tuned&(1<<k)?case25(k).slice(3,5).map(Number):[0,0],flip:false,open:0,side:0}
 r.x=r.yaw=r.pace=r.tilt=r.spin=0;r.z=3.2;r.near=-1
 sc.environment=probe17(96);sc.environmentIntensity=.31
 sc.add(room.root);r.drop.push(room,q.item,q.second,q.radio)
 const light=new T.SpotLight(0xffdbac,6.5,7,1.19,.82,1.68)
 light.position.set(.03,2.31,-.04);light.target.position.set(0,1.15,-1.57)
 light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.bias=-.0004;light.shadow.normalBias=.009;r.own(light.shadow)
 q.fill=new T.PointLight(0xffdabc,.9,3.55)
 q.rim=new T.PointLight(0x79dbff,1.2,5)
 sc.add(light,light.target,q.fill,q.rim)
 for(let m=0;m<2;m++){
  const f=stand24(2*k+m)
  f.root.position.set(m?1.05:-1.05,0,1.10)
  r.drop.push(f);sc.add(f.root)
 }
 for(const o of [q.item,q.second,q.radio]){
  sc.add(o.root);o.root.position.set(o===q.radio?-1.05:1.05,.884,1.10)
 }
 q.second.root.visible=false
 for(let m=0;m<3;m++){
  const b=m===2?openWard18(k,24):passenger25(r,2*k+m),actor=b.actor
  actor.o.position.set(m===2?0:m?.98:-.98,.016,m===2?r.z:-1.63)
  actor.shadow.position.set(actor.o.position.x,.014,actor.o.position.z)
  actor.o.rotation.y=m===2?Math.PI:m?-.44:.44
  actor.o.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  r.people.push(b);sc.add(actor.o,actor.shadow)
 }
 r.ready=Promise.all([r.ready,room.ready,...r.people.slice(0,2).map(b=>b.actor.ready25)])
}
function composite25(r){
 const q=r.deck25,w=r.road,o=q.outer.copy(r.c)
 o.position.applyAxisAngle(T.Object3D.DEFAULT_UP,w.ship.rotation.y).add(w.ship.position)
 o.rotateOnWorldAxis(T.Object3D.DEFAULT_UP,w.ship.rotation.y)
 w.plate.quaternion.copy(o.quaternion)
 w.plate.position.set(0,0,-248).applyQuaternion(o.quaternion).add(o.position)
 const old=renderer.autoClear
 renderer.render(r.sc,o)
 renderer.autoClear=false;renderer.clearDepth();renderer.shadowMap.needsUpdate=true
 try{renderer.render(q.sc,r.c)}finally{renderer.autoClear=old}
}
function aim25(i){const r=port24;r.auto=i}
function walkDeck25(r,dt){
 const side=+(!!(keys.d||keys.arrowright))-+(!!(keys.a||keys.arrowleft)),along=+(!!(keys.w||keys.arrowup))-+(!!(keys.s||keys.arrowdown))
 const turn=+!!keys.c-+!!keys.z
 if(side||along||turn)r.auto=-1
 r.yaw=turn17(r.yaw+turn*dt*2.42)
 let vx=side*Math.cos(r.yaw)+along*Math.sin(r.yaw),vz=side*Math.sin(r.yaw)-along*Math.cos(r.yaw)
 const m=marks25[r.auto],ox=r.x,oz=r.z
 if(m){
  vx=m[0]-r.x;vz=m[1]-r.z
  const l=Math.hypot(vx,vz)
  if(l<.085){interact25(r.auto);return}
  vx/=l;vz/=l;r.yaw+=turn17(Math.atan2(vx,-vz)-r.yaw)*Math.min(1,dt*7)
 }
 const v=dt*(keys.shift?3.85:2.38)/Math.max(1,Math.hypot(vx,vz))
 r.z=clamp(r.z+vz*v,-3.86,4.46)
 const w=Math.min(1.29,.48+Math.max(0,Math.abs(r.z-1.10)-.56),.42+Math.max(0,Math.abs(r.z+1.63)-.62))
 r.x=clamp(r.x+vx*v,-w,w)
 r.pace=Math.hypot(ox-r.x,oz-r.z)/Math.max(.001,dt)
 let near=-1,min=1.14
 marks25.forEach(([x,z],i)=>{const d=Math.hypot(x-r.x,z-r.z);if(d<min){min=d;near=i}})
 r.near=near
}
function deckTick25(r,dt,glint){
 const t=r.time,q=r.deck25,w=r.road,h=w.impact.health
 if(r.mode==='cabin')walkDeck25(r,dt)
 if(!r.inside25||port24!==r||q!==r.deck25)return
 const walk=r.mode==='cabin',talk=r.mode==='line'&&r.speaker>=42,face=talk?r.speaker-42-2*r.k:r.mode==='talk'?r.focus:-1
 const tuning=r.mode==='tune'||r.mode==='service',inspect=r.mode==='token'
 q.room.step(t,w.paused?0:clamp(w.throttle/44,0,1),h<45)
 q.radio.step(t,q.knobs,!!(state25().tuned&(1<<r.k)),h)
 q.open+=(+q.flip-q.open)*Math.min(1,6*dt)
 q.second.root.visible=!!q.side;q.item.root.visible=!q.side
 const prop=q.side?q.second:q.item
 prop.root.rotation.y=inspect?r.spin:-.12;prop.step(t,q.open)
 for(let m=0;m<3;m++){
  const a=r.people[m].actor,o=a.o,hero=m===2,moving=hero&&walk&&r.pace>.12
  if(hero){
   o.visible=a.shadow.visible=walk;o.position.set(r.x,.016,r.z);o.rotation.y=Math.PI-r.yaw
   a.shadow.position.set(r.x,.014,r.z)
  }else{
   const aim=(m?-1:1)*(face!==-1&&face!==m?1.27:.43)
   o.rotation.y+=turn17(aim-o.rotation.y)*Math.min(1,dt*4)
  }
  const focus=hero?null:r.people[face>=0&&face!==m?1-m:2].actor.o.position
  const voice=r.voice&&!r.voice.paused?r.voice.currentTime:r.elapsed
  const mouth=talk&&m===face&&r.track?mouth19(r.track,voice):silent
  pose22(a,moving?keys.shift?'Run':'Walk':talk&&face===m?'Talk':'Idle',dt,{look:focus?{x:focus.x,y:1.58,z:focus.z}:null,speech:mouth.open,offset:m*.75})
  if(!hero)a.garment(dt,o.rotation.y,0,mouth)
 }
 const c=r.c,p=c.position,l=r.look
 c.aspect=cam.aspect;c.clearViewOffset();c.fov=59
 q.rim.position.set(1.7*Math.sin(.75*t),2.04,-2.48);q.rim.intensity=1.8+glint*2.3+.6*Math.sin(3*t)
 q.fill.intensity=.77
 if(tuning||inspect){
  const a=tuning?q.radio:prop
  l.copy(a.root.position);l.y+=tuning?.14:prop.height*.46
  p.set(l.x*.82,l.y+.23,l.z+(tuning?.98:.78));c.fov=40
  q.fill.position.set(l.x*.75,l.y+.55,l.z+.49);q.fill.intensity=1.7
 }else if(face>=0&&face<2){
  const a=r.people[face].actor,o=a.o.position,sgn=face?-1:1
  l.set(o.x,1.545*a.height,o.z);p.set(o.x+sgn*.61,1.59,o.z+1.42)
  c.fov=talk?30.8:36
  q.fill.position.set(o.x+sgn*.51,1.91,o.z+.76)
 }else if(walk){
  const sn=Math.sin(r.yaw),cs=Math.cos(r.yaw)
  let v=2.03
  while(v>.05&&(Math.abs(r.x-sn*v+cs*.22)>1.62||r.z+cs*v+sn*.22>5.16||r.z+cs*v+sn*.22< -4.16))v-=.061
  p.set(r.x-sn*v+cs*.22,1.74+r.tilt,r.z+cs*v+sn*.22)
  l.set(r.x+sn*2.55+cs*.15,1.28-r.tilt*.63,r.z-cs*2.55+sn*.15);c.fov=69
  const a=r.people[2].actor
  a.o.visible=a.shadow.visible=v>.79
  q.fill.position.set(r.x,2.03,r.z+.16)
  const el=ui.querySelector('#meter25')
  if(el)el.textContent=(w.disabled?'Offline':r.open25?'Holding':w.dist>=740?'Docked':Math.floor(w.dist/7.4)+'%  ·  '+Math.round(w.throttle*3.6)+' km/h')+'   /   Hull '+Math.ceil(h)+'%'+(h<100?'   ·   R repair':'')
  const use=ui.querySelector('#near25')
  if(use)use.textContent=r.near<0?'':('E   /   '+places25(r)[r.near])
 }else{
  p.set(.13*Math.sin(.45*t),1.63,3.69);l.set(0,1.35,-2.4);q.fill.position.set(0,2,.7)
 }
 if(cam.aspect>1.2&&(tuning||inspect||r.mode==='talk'))c.setViewOffset(innerWidth,innerHeight,.174*innerWidth,0,innerWidth,innerHeight)
 c.lookAt(l);c.rotateZ(.009*Math.sin(t*1.35)*(w.paused?0:w.throttle/42));c.updateProjectionMatrix()
}
