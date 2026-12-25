// Actors, camera and traffic share the live scene while the vehicle stays at its berth.
function alight27(index=-1,position=null){
 const r=port24,w=r.road,park=r.open25.position
 if(!r.open25.park27()){
  r.road.paused=true;acts=[]
  sheet24('landing','Landing clearance','No room below','<p>Move over an open street before parking. The pilot can find a clear junction.</p>',
   button24('fly27','Pilot to a junction',()=>r.dispatch27?fly27():pilot26(),true),backCity26)
  return
 }
 halt24(r);w.paused=true
 const i=r.dispatch27&&index>=0&&index<r.open25.heard&&index<6?index:-1
 const objects=new Set()
 const q=r.foot27={i,park,x:park.x,z:park.z,cs:Math.cos(park.yaw),sn:Math.sin(park.yaw),width:w.v.width,length:w.v.length,
  yaw:0,face:Math.PI,tilt:0,people:[],objects,own:o=>{objects.add(o);return o},ready:r.ready,foot:0,path:[],goal:-1,near:-1,pace:0,
  focus:-1,time:r.time,original:[r.sc.fog,r.sc.environmentIntensity,w.key.intensity,w.red.intensity,w.fl.intensity],root:new T.Group()}
 q.neighbors=commuters27(q)
 const crowd=q.crowd=promenade27(q.neighbors)
 if(i>=0){
  const dest=waypoint26(i)
  q.stop={x:dest.x-21,z:dest.z-13.8}
  q.crowd.reserve(q.stop.x,q.stop.z,0)
  q.stand=shelter27(i);q.root.add(q.stand.root)
 }
 const exits=berth27(q)
 if(!exits.length){
  crowd.dispose();q.stand?.dispose();r.foot27=null
  if(r.dispatch27)return journal27()
  return map26()
 }
 q.berth=exits[0]
 q.x=q.berth[0];q.z=q.berth[1]
 q.yaw=q.stop?Math.atan2(q.stop.x-q.x,q.z-q.stop.z):-park.yaw
 if(position&&!blocked27(q,position.x,position.z)){
  q.x=position.x;q.z=position.z;q.yaw=position.yaw
 }
 q.face=Math.PI-q.yaw
 q.root.add(crowd.root)
 r.sc.add(q.root)
 const ids=i>=0?streetCase27(i).cast:[]
 for(const [j,id] of [...ids,-1].entries()){
  const b=id<0?openWard18(Math.max(0,i),24):id>=42?passenger25(q,id-42):openWard18(i,slots24[id-30])
  const p=b.actor
  if(id>=30&&id<42)cast24(q,p,id-30)
  q.people.push(b);q.root.add(p.o,p.shadow)
  p.o.rotation.y=id<0?q.face:j?-.3:.3
 }
 r.ready=Promise.all([q.ready,...q.people.map(b=>b.actor.ready25||b.actor.ready21)])
 q.rim=new T.PointLight(0x6adeff,8,6);q.rim.position.set(-1.7,2.15,-1.6)
 q.fill=new T.PointLight(0xffd3a3,3.1,5);q.fill.position.set(1.1,2.15,1.14)
 q.root.add(q.rim,q.fill)
 r.sc.fog=new T.FogExp2(0x213d4b,.0108)
 r.sc.environmentIntensity=.32;w.key.intensity=1.28;w.red.intensity=1.41;w.fl.intensity=0
 if(r.dispatch27)state27().focus=i
 q.splash=showers27(q)
 streetHud27();tickFoot27(r,0);persist26()
 if(i>=0&&!position)approach27(q)
}
function approach27(q){
 const a=state27(),i=q.i
 if(bit26(a.echo,i)||i>a.decisions.length)return
 a.echo|=1<<i
 const m=streetCase27(i)
 persist26()
 q.radio=true
 say24([[m.cast[0],m.echo[i?a.decisions[i-1]:+(!!s.window26?.started)]]],()=>{
  q.radio=false;streetHud27()
 })
}
function dropFoot27(r,remember=false){
 const q=r.foot27
 if(!q)return
 if(r.dispatch27&&!remember)state27().foot=null
 r.foot27=null;r.ready=q.ready
 q.root.removeFromParent();q.stand?.dispose();q.crowd.dispose();q.neighbors.dispose()
 for(const b of q.people){
  b.actor.mix.stopAllAction();b.actor.mix.uncacheRoot(b.actor.o)
  for(const item of b.owned)item.dispose()
 }
 for(const obj of q.objects)obj.dispose()
 const w=r.road
 ;[r.sc.fog,r.sc.environmentIntensity,w.key.intensity,w.red.intensity,w.fl.intensity]=q.original
 r.storm25.visible=false
 r.open25?.outside27(null,0);renderer.renderLists.dispose()
}
function showers27(q){
 const g=q.own(new T.RingGeometry(.88,1,18)),m=q.own(new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.13,color:0x9cdce3,side:T.DoubleSide}))
 const rings=new T.InstancedMesh(g,m,102);q.own(rings);q.root.add(rings)
 const o=new T.Object3D();o.rotation.x=-Math.PI/2;rings.frustumCulled=false
 return (t,rain)=>{
  rings.visible=rain
  if(!rain)return
  for(let j=0;j<102;j++){
   const f=(j*.618033+t*2.08)%1
   const x=blockSeed26(j,Math.floor(j*.618033+t*2.08))%2300/100
   const z=blockSeed26(j+16,Math.floor(j*.618033+t*2.08))%2300/100
   o.position.set(T.MathUtils.euclideanModulo(x-q.x+11.5,23)-11.5,.001,T.MathUtils.euclideanModulo(z-q.z+11.5,23)-11.5)
   o.scale.setScalar(.012+.18*f);o.updateMatrix();rings.setMatrixAt(j,o.matrix)
  }
  rings.instanceMatrix.needsUpdate=true
 }
}
function rainStep27(r,q,dt){
 const storm=r.storm25,show=s.between25?.weather??true
 storm.visible=show;q.splash(r.time,show)
 if(!show)return
 storm.position.set(0,3,6)
 const a=storm.geometry.attributes.position
 for(let i=0;i<a.count;i+=2){
  let y=a.getY(i)-dt*14
  if(y< -3)y+=20
  a.setY(i,y);a.setY(i+1,y-.34)
 }
 a.needsUpdate=true
}
function tickFoot27(r,dt){
 const q=r.foot27
 q.time=r.time
 if(r.mode==='street'){move27(r,q,dt);if(r.foot27===q&&r.mode==='street'&&r.dispatch27)discover27(r,q)}
 if(r.foot27!==q||r!==port24)return
 const t=r.time,i=q.i,x=q.x,z=q.z,walk=r.mode==='street',talk=r.mode==='line'&&!q.radio
 const speaker=talk&&i>=0?streetCase27(i).cast.indexOf(r.speaker):-1
 const active=speaker>=0?speaker:walk?-1:q.focus
 const sx=Math.sin(q.yaw),sz=Math.cos(q.yaw)
 q.rim.position.set(-1.5*sz+1.1*sx,2.41,-1.5*sx-1.1*sz)
 q.fill.position.set(1.03*sz-1.12*sx,2.26,1.03*sx+1.12*sz)
 q.fill.intensity=2.64+.27*Math.cos(t*2)
 q.neighbors.begin(dt);q.crowd.step(t,x,z,s.between25?.weather??true);q.neighbors.finish()
 if(q.stop){
  q.stand.root.position.set(q.stop.x-x,0,q.stop.z-z)
  q.stand.step(t,bit26(state27().clues,i*2+1)?1:.71,active===2?0:active===3?1:-1)
 }
 rainStep27(r,q,dt)
 const c=r.c,p=c.position,l=r.look
 c.clearViewOffset();c.aspect=cam.aspect;c.fov=61
 const hero=q.people.at(-1).actor
 for(let j=0;j<q.people.length;j++){
  const a=q.people[j].actor,o=a.o,isEli=hero===a,moving=isEli&&walk&&q.pace>.12
  if(isEli){
   o.position.set(0,.008,0);o.rotation.y=q.face
  }else{
   o.position.set(q.stop.x-x+(j?1.5:-1.5),.008,q.stop.z-z+1.55)
   const desired=active===j?(j?-.32:.32):Math.hypot(o.position.x,o.position.z)>8?(j?-.51:.51):clamp(Math.atan2(-o.position.x,Math.max(.27,-o.position.z)),-1.12,1.12)
   o.rotation.y+=turn17(desired-o.rotation.y)*Math.min(1,dt*5)
  }
  a.shadow.position.set(o.position.x,.004,o.position.z)
  const mouth=speaker===j&&r.track?mouth19(r.track,r.voice&&!r.voice.paused?r.voice.currentTime:r.elapsed):silent
  pose22(a,moving?q.pace>4?'Run':'Walk':speaker===j?'Talk':'Idle',dt,{speech:mouth.open,offset:j*1.24,virtual:isEli?q:{x:x+o.position.x,z:z+o.position.z},look:isEli?null:{x,y:1.62,z}})
  if(!isEli)a.garment(dt,o.rotation.y,0,mouth)
 }
 const close=active>=0&&active<4&&q.stop
 hero.o.visible=hero.shadow.visible=!close
 if(close){
  const face=active<2,sign=active%2?-1:1
  const o=face?q.people[active].actor.o.position:new T.Vector3(q.stop.x-x+(active===2?-5:5),0,q.stop.z-z)
  l.copy(o);l.y=face?1.52*q.people[active].actor.height:1.21
  p.copy(l);p.x+=sign*(face?.57:.52);p.y+=.055+.017*Math.cos(t);p.z+=face?1.52:1.87
  c.fov=face?(talk?31:38):46
  q.fill.position.set(l.x+sign*.8,l.y+.52,l.z+.91);q.fill.intensity=3.5
  if(!talk&&cam.aspect>1.12)c.setViewOffset(innerWidth,innerHeight,innerWidth*.20,0,innerWidth,innerHeight)
 }else{
  const d=q.path.length?3.32:2.88
  let arm=0
  for(let j=1;j<=27;j++){
   const v=j*d/27
   if(blocked27(q,x-v*sx+.27*sz,z+v*sz+.27*sx,true))break
   arm=v
  }
  p.set(-sx*arm+.27*sz,1.92+q.tilt+.014*Math.sin(q.foot*7.7)*Math.min(q.pace,1),sz*arm+.27*sx)
  l.set(sx*3+.27*sz,1.19-q.tilt*.72,-sz*3+.27*sx)
  hero.o.visible=hero.shadow.visible=arm>.71
  c.fov=62+Math.min(5,q.pace)
 }
 c.lookAt(l);c.updateProjectionMatrix()
 r.open25.outside27(q,dt)
 if(walk)indicate27(q)
 if((r.check26-=dt)<=0){persist26();r.check26=2}
}
