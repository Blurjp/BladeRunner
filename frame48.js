import {makeProps48,propsShots48} from './props48.js'
// Paths sample the same floor predicate as manual input. String-pull through
// visible cells, then cross each door at walking speed, with no teleport.
function quayRay48(a,b){
 const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.056)
 for(let i=1;i<=n;i++)if(!walkQuay48(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
function quayPath48(start,end){
 const cells=[{x:start.x,z:start.z,i:null}],used=new Set()
 let i=0
 while(i<cells.length){
  const p=cells[i]
  if(Math.hypot(p.x-end.x,p.z-end.z)<.56&&quayRay48(p,end)){
   const raw=[end]
   for(let j=i;j!==null;j=cells[j].i)raw.push(cells[j])
   const path=[]
   for(let k=raw.length-1;k>0;){
    let j=0
    while(j<k-1&&!quayRay48(raw[k],raw[j]))j++
    path.push(raw[j]);k=j
   }
   return path
  }
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=Math.round(3*p.x+dx)/3,z=Math.round(3*p.z+dz)/3,key=x*3000+z*3
   if(used.has(key)||!walkQuay48(x,z)||x>45||!quayRay48(p,{x,z}))continue
   cells.push({x,z,i});used.add(key)
  }
  i++
 }
 return null
}
function walkApron48(r,q,f,dt){
 const a=f.foot,x=a.x,z=a.z,input=f.card?{}:keys
 const forward=+!!input.w-!!input.s,right=+!!input.d-!!input.a
 const turn=+!!input.arrowleft-!!input.arrowright
 const speed=input.shift?4.25:2.37
 if(forward||right||turn)q.auto48=null
 a.pitch=clamp(a.pitch+1.07*dt*(+!!input.arrowup-!!input.arrowdown),-.79,.5)
 if(q.auto48){
  const p=q.auto48[0],d=Math.hypot(a.x-p.x,a.z-p.z),h=Math.min(1,dt*3.21/(d||.01))
  const yaw=Math.atan2(a.x-p.x,a.z-p.z)
  a.yaw=turn17(a.yaw+turn17(yaw-a.yaw)*(1-Math.exp(-dt*8)))
  a.x+=(p.x-a.x)*h;a.z+=(p.z-a.z)*h
  if(h===1){
   q.auto48.shift()
   if(!q.auto48.length)q.auto48=null
  }
 }else{
  a.yaw=turn17(a.yaw+2.03*turn*dt)
  const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw),n=Math.max(1,Math.ceil(dt*65))
  const stride=speed*dt/n/(Math.hypot(forward,right)||1)
  const dx=(right*cs-forward*sn)*stride,dz=-(right*sn+forward*cs)*stride
  for(let k=0;k<n;k++){
   if(walkQuay48(a.x+dx,a.z))a.x+=dx
   if(walkQuay48(a.x,a.z+dz))a.z+=dz
  }
 }
 const o=q.actor.a.o,s=q.actor.a.shadow,c=r.c
 const sn=Math.sin(a.yaw),cs=Math.cos(a.yaw)
 o.position.set(a.x,.026,a.z);s.position.set(a.x,.022,a.z)
 o.rotation.set(0,a.yaw+Math.PI,0)
 let d=0
 if(!f.first)for(let i=1;i<=24;i++){
  const u=i*.099
  if(!walkQuay48(a.x+sn*u,a.z+cs*u))break
  d=u
 }
 const first=d<.67
 c.position.set(a.x+(first?0:d*sn),first?1.615:1.96-Math.sin(a.pitch)*d,a.z+(first?0:d*cs))
 c.fov=first?69:57;c.near=.043;c.far=1200
 c.lookAt(a.x-sn*2.4,(first?1.56:1.24)+2.4*Math.tan(a.pitch),a.z-cs*2.4);c.updateProjectionMatrix()
 o.visible=s.visible=!first&&!f.card
 return Math.hypot(x-a.x,z-a.z)
}
function frameRoute48(r,q,f,cab,van,mika,prop){
 const c=r.c,at=f.b.at,phase=f.b.phase,t=q.clock,center=cab.root.position.x
 function shot(a,b,angle=46,drift=.024){
  c.position.fromArray(a)
  const target=new T.Vector3(...b)
  c.position.lerp(target,(1-Math.cos(.491*t))*.5*drift)
  c.lookAt(target);c.fov=angle;c.far=1200;c.near=.023;c.updateProjectionMatrix()
 }
 if(f.card){
  shot(...propsShots48[f.card==='lookout'?'lookout'+f.trace.lookout:f.card])
  return
 }
 if(['tray','breakfast','meal','food','drawing','wrong','salt','line','second','across'].includes(at)){
  const salt=['salt','line','second','across'].includes(at),damaged=phase==='clear'
  prop.root.visible=true
  const x=center-.048
  prop.root.position.set(x,1.13+.002*Math.sin(r.time*2.8),-.072)
  prop.update(t,{damaged,line:salt?(at==='salt'?0:at==='line'?t/1.4:1):at==='wrong'?t/2.35:0,
   lower:at==='across'?t/1.65:0})
  if(salt)shot([x+.142,1.536,.041],[x+.115,1.13,-.061],41,.03)
  else shot([x+.006,1.658,.259],[x,1.13,-.075],37)
 }else if(['road','missing','marks','admit'].includes(at)){
  if(at==='road')shot([143.61,3.623,-1.804],[137.6,.218,-2.723],52)
  else shot([139.86,.854,-1.517],[139.18,.012,-2.19],39,.09)
 }else if(['step','strain','impact','snag'].includes(phase)||at==='hand'){
  const punch=phase==='impact'?.09*Math.exp(-3.73*f.age)*Math.sin(f.age*32):0
  if(['eye','costVan'].includes(at))shot([138.54,.812,-3.25],[136.61,.43,-4.734],37)
  else if(['lift','costRamp','out','stepLine'].includes(at))shot([141.31,1.701,-4.17],[137.8,1.162,-6.282],34)
  else if(['foot','latch','rescue','alone'].includes(at))shot([135.23,9.07,-4.65],[136.92,.653,-3.44],50)
  else if(['hit','hand','empty'].includes(at))shot([143,3.94+punch,-3.82],[136.69,.62,-5.61],41)
  else shot([130.55,2.38,-1.47],[136.36,1.22,-4.986],47)
 }else if(['window','fork','driver'].includes(at)){
  // A cut ahead to the clinic driver's window, across the wash gate.
  shot([134.117,1.779,-1.722],[134.458,1.755,-3.168],at==='window'?34:27)
 }else if(['board','bell','answer','loss','debt','track','door','elbow','question','knock'].includes(at)){
  if(at==='board')shot([center-7.35,1.13,-4.35],[center,1.446,-.38],42)
  else if(phase==='clear'&&f.trip.distance>382)shot([10,3.42,-6.1],[-2,.8,-.72],48)
  else{
   const w=T.MathUtils.smoothstep(f.trip.distance,9,19)
   shot([center-6.9,2.05+1.64*w,-5.1-2.36*w],[center+.55,1.86,-1.15],48)
  }
 }else if(['offer','end','order','tide'].includes(at)){
  shot([-1.95,1.92,-2.251],[-8,1.63,-11.4],51)
 }else if(at==='ramp'||at==='names'){
  shot([center-1.4,1.51,.019],[center+.34,1.24,-.708],52)
 }else{
  const focus=mika(),wide=line48(f.b).actor!==14
  shot([focus.x+(wide?.418:.237),focus.y-.047,focus.z-(wide?1.07:.906)],
   [focus.x,focus.y-(wide?.135:.058),focus.z],wide?39:31.5)
 }
}

function routeWorld48(r,q){
 const scene=new T.Scene(),street=r.stage38.sc
 const evidence=makeProps48(T);scene.add(evidence.root)
 const apr=makeApron48(T),weather=morning48(T,scene),clash=makeRescue48(T),way=makeRoadside48(T)
 const coach=makeCoach47(T),bus=transit48(T,coach),prop=breakfast48(T)
 scene.add(apr.root,clash.root,coach.root,way.root,prop.root)
 const lamp=new T.PointLight(0xfc572b,4.65,4,1.8)
 lamp.position.set(-1.06,2.54,1.28);clash.van.add(lamp)
 const practical=new T.PointLight(0xffe2b4,1.84,2.13,1.89)
 practical.position.set(-.33,2.057,.143);coach.root.add(practical)
 const under=pool48(T,coach.root),rear=pool48(T,clash.van,true)
 const {a,hero}=q.actor
 const {g,resident}=q.street.people.companion48(),m=g.actor.o
 const driver=driver48(r,q,clash)
 const startM=m.position.clone(),dock=m.parent
 scene.add(a.o,a.shadow,m)
 const mika=()=>q.street.people.eyes(14)
 let released=false,stride=0
 const ambient=soundsRoute48()
 function step(f,dt){
  const b=f.b,t=f.trip,now=r.time,leaving=t.out
  const pre=routeUI48(f),pose=bus.step(now,dt,b,t,{...keys,custom:pre==='line'&&!f.free&&!t.auto})
  const mode=routeUI48(f),cut=mode==='line'&&!f.free&&!t.auto
  const home=coach.root.position.x
  const c=r.c
  if(cut)bus.cabin.releaseView()
  if(!leaving&&t.out){
   const {x,z}=pose.feet
   if(walkQuay48(x,z))Object.assign(f.foot,{x,z,yaw:pose.yaw})
   f.first=false;quiet33(r)
  }
  if(t.out)m.visible=false
  else{
   const x=home-.503,z=.65
   const emotion=line48(b).emotion,talk=mode==='line'&&line48(b).actor===14
   m.position.set(x,.354+coach.root.children[0].position.y,z)
   g.x=x;g.z=z
   resident(g,dt,now,{x:x+.267,z:z-1.28},talk,({warm:'tender',hurt:'hurt',urgent:'angry',dry:'relief',wry:'relief'})[emotion]||'work')
   g.actor.shadow.visible=false
  }
  const delta=t.out?walkApron48(r,q,f,dt):t.phase==='walk'&&
    (t.auto||!cut&&(keys.w||keys.a||keys.s||keys.d))?dt*1.62:0
  hero.time=now
  pose22(a,delta>.001?delta>dt*3.7?'Run':'Walk':'Idle',dt,{combat:true})
  stepPilot35(hero,dt,delta)
  stride+=delta
  if(stride>.76){stride%=.76;r.sound?.tap(.26)}
  prop.root.visible=false
  c.far=1200
  if(!t.out){
   bus.actor(q.actor,f.first||cut,solve17)
   if(!cut)bus.view(c,f.first)
  }
  if(cut||f.card)frameRoute48(r,q,f,coach,clash,mika,prop)
  const rain=[clamp(.26+.54*Math.exp(-(((t.distance-274)/77)**2))+.13*Math.sin(.145*now),.075,.93),0,.547,.98,0][f.sky]
  const wind=1.25+rain*.88+.17*Math.sin(now*.47),progress=.19+.72*t.distance/420
  const sheltered=!t.out?Math.abs(c.position.z)<1.22&&Math.abs(c.position.x-home)<3.72:
    c.position.z< -8&&(c.position.x< -4&&c.position.z> -18||c.position.x>9&&c.position.z> -30)
  const snow=f.sky===2
  weather.update(now,c,{progress,wind,rain,haze:f.sky===1?1.7:rain*.38,sheltered,snow,speed:-t.speed})
  evidence.update(now,f.trace)
  way.update(now,{rain,wind});apr.update(now,{rain,wind})
  clash.update(now,b,f.age)
  driver.step(b,dt,now)
  under.step(now);rear.step(now)
  r.stage38.focus=0;r.stage38.exposure=sheltered?.78:.935
  ambient.update(b,t,sheltered,rain,f.age)
 }
 function dispose(){
  if(released)return
  released=true
  m.position.copy(startM);g.x=startM.x;g.z=startM.z;g.smooth={}
  dock.add(m);street.add(a.o,a.shadow);q.actor.hide()
  driver.dispose();ambient.dispose();bus.dispose();under.dispose();rear.dispose();coach.dispose()
  evidence.dispose();weather.dispose();way.dispose();apr.dispose();clash.dispose();prop.dispose()
  scene.clear()
 }
 return {scene,bus,step,dispose}
}
// Layer wheel vibration, wet asphalt, door air and a single cable strike.
// All sources are synthesis of environmental noise. There is no score.
function soundsRoute48(){
 let ctx,master,motor,air,spin,white,cut,hit,last='',old=-1
 const nodes=[]
 function start(){
  if(!audioBus17)return
  ctx=audioBus17.ctx
  const gate=()=>{const v=ctx.createGain();v.gain.value=0;v.connect(master);return v}
  master=ctx.createGain();master.connect(audioBus17.master);master.gain.value=0
  motor=gate();air=gate();hit=gate()
  spin=ctx.createOscillator();spin.type='triangle';spin.connect(motor);spin.start()
  const n=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),a=n.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  white=ctx.createBufferSource();white.buffer=n;white.loop=true
  cut=ctx.createBiquadFilter();cut.type='lowpass'
  white.connect(cut);cut.connect(air)
  const steel=ctx.createBiquadFilter();steel.type='bandpass';steel.frequency.value=406;steel.Q.value=8
  white.connect(steel);steel.connect(hit)
  white.start();nodes.push(white,spin)
 }
 function update(b,t,inside,rain,age){
  if(!ctx&&!s.mute15)start()
  if(!ctx)return
  const n=ctx.currentTime
  if(n-old<.033&&last===b.at)return
  old=n
  const aim=(g,v)=>g.setTargetAtTime(v,n,.061)
  aim(master.gain,s.mute15||document.hidden?0:1)
  aim(motor.gain,t.out?.004:.026+t.speed*.001)
  aim(spin.frequency,32+3.46*t.speed)
  aim(cut.frequency,inside?746:2670)
  aim(air.gain,.025+.064*rain+.003*t.speed+.136*Math.sin(Math.PI*t.door))
  if(b.at==='hit'&&last!=='hit'&&age<.43){
   hit.gain.setValueAtTime(.91,n);hit.gain.exponentialRampToValueAtTime(.0001,n+1.13)
  }
  last=b.at
 }
 return {update,dispose(){for(const n of nodes){n.stop();n.disconnect()}master?.disconnect()}}
}
// The same Tomas that works the street. Preserve the actor lease through
// the cut, then return him to his original parent before dropping the road.
function driver48(r,q,scene){
 const {g,resident}=q.street.people.companion48(1),a=g.actor.o
 const base=a.position.clone(),parent=a.parent
 const frame=new T.Group(),fork=new T.Group()
 const geo=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({color:0xe4ecf5,metalness:.36,roughness:.25})
 function stamp(x,y,w,d){
  const part=new T.Mesh(geo,steel)
  part.position.set(x,y,0);part.scale.set(w,d,.004);fork.add(part)
 }
 stamp(0,.088,.015,.182);stamp(0,.185,.036,.029)
 for(const i of [-1.5,-.5,.5,1.5])stamp(i*.011,.216,.005,.043)
 scene.van.add(frame,fork)
 frame.position.set(-1.698,.154,.485);frame.rotation.y=Math.PI
 frame.add(a);a.position.set(0,0,0);g.x=0;g.z=0
 const glow=new T.PointLight(0xffe4c7,.844,1.586,1.9)
 glow.position.set(-2.066,1.911,1.12);scene.van.add(glow)
 function step(b,dt,now){
  const wave=['window','fork','driver'].includes(b.at)
  if(!scene.root.visible){fork.visible=false;return}
  const active=line48(b).actor===1
  resident(g,dt,now,{x:-.23,z:-1.28},active,active?'guarded':'relief')
  g.actor.shadow.visible=false
  const v=g.bones,phase=Math.sin(4.49*now)
  fork.visible=wave
  for(const sign of [-1,1]){
   const side=sign>0?'l':'r',raise=wave&&sign>0
   const p=new T.Vector3(-1.69-sign*.217,raise?1.671+.043*phase:1.432,raise?.881:.751)
   const target=scene.van.localToWorld(p)
   const joint=v['hand_'+side]
   solve17(v['upperarm_'+side],v['lowerarm_'+side],joint,target,new T.Vector3(-sign*.3,-1,-.05),1)
   if(raise){
    const wrist=scene.van.worldToLocal(joint.getWorldPosition(new T.Vector3()))
    fork.position.copy(wrist);fork.position.y-=.018;fork.position.z+=.023
    fork.rotation.set(.144,.028,.165+.17*phase)
   }
  }
 }
 function dispose(){
  parent.add(a);a.position.copy(base);g.x=base.x;g.z=base.z;g.smooth={}
  frame.removeFromParent();glow.removeFromParent();fork.removeFromParent()
  geo.dispose();steel.dispose()
 }
 return {step,dispose}
}
