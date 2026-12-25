// An intimate dialogue uses the resident rigs, recorded phoneme times and
// eye lines. The reel is heard in the room and never animates the living speaker.
function audio23(r){
 unlockBus17()
 const dummy={step(){},hit(){},stop(){}}
 if(!audioBus17||s.mute15)return dummy
 const {ctx,master}=audioBus17,level=ctx.createGain(),nodes=[]
 level.gain.value=.73;level.connect(master)
 const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=noise.getChannelData(0)
 for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
 function sound(f,type,dur,amp,delay=0,pan=0){
  const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),space=ctx.createStereoPanner(),filter=ctx.createBiquadFilter()
  const t=ctx.currentTime+delay
  space.pan.value=pan
  if(type==='noise'){source.buffer=noise;source.loop=true;filter.type='bandpass';filter.Q.value=.66;filter.frequency.value=f}
  else{source.frequency.value=f;source.type=type;filter.type='lowpass';filter.frequency.value=f*2.2}
  source.connect(filter);filter.connect(g);g.connect(space);space.connect(level)
  if(dur){
   g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.075,dur*.09))
   g.gain.exponentialRampToValueAtTime(.00001,t+dur)
   source.stopAt=t+dur+.01
  }else{g.gain.value=amp;nodes.push(source)}
  source.start(t)
  if(dur)source.stop(source.stopAt)
  return g.gain
 }
 const rain=sound(1700,'noise',0,.041),wash=sound(168,'noise',0,.055),staticLine=sound(4350,'noise',0,0),heat=sound(3300,'noise',0,0)
 function hit(k){
  const tap=(f,d=0)=>{sound(f,'sine',.245,.075,d);sound(f*1.7,'noise',.1,.22,d)}
  if(k==='tea'){sound(930,'noise',2.38,.158);tap(1983,.42);tap(2616,.54)}
  else if(k==='ferry'){for(const n of [0,.82]){sound(107,'triangle',1.26,.083,n,-.24);sound(109.2,'sine',1.35,.054,n,.32)}}
  else if(k==='blinds')for(let j=0;j<9;j++)sound(600+j*66,'noise',.15,.089,j*.047)
  else if(k==='photo')sound(1240,'noise',1.57,.11)
  else if(k==='box'){tap(660);tap(415,.26)}
  else {tap(340);sound(740,'noise',.064,.18,.065)}
 }
 return {hit,step(){
  const g=ctx.currentTime
  level.gain.setTargetAtTime(document.hidden||s.mute15?0:.76,g,.12)
  rain.setTargetAtTime((r.d.blinds?.018:.035)*(1-r.z*.104),g,.6)
  staticLine.setTargetAtTime(r.playing?.024:0,g,.045)
  heat.setTargetAtTime(r.d.tea===1&&r.d.power==='home'?.027:0,g,.18)
  wash.setTargetAtTime(.053+Math.sin(r.time*.71)*.012,g,.18)
 },stop(){for(const n of nodes)n.stop();level.disconnect()}}
}
function face23(r,key,dt,moving=false){
 const b=r.actors[key],a=b.actor,o=a.o,t=r.time,g=r.d
 const eli=key==='eli',p=o.position,at=r.actors.eli.actor.o.position
 const close=key==='ada'?r.actors.rosa.actor.o.position:r.actors.ada.actor.o.position
 const loud=r.mode==='line'&&r.speaker===key&&!r.playing&&!r.radio
 const time=r.voice&&!r.voice.paused?r.voice.currentTime:r.lineTime
 const mouth=loud&&r.track?mouth19(r.track,time):silent
 const d=Math.hypot(at.x-p.x,at.z-p.z),k=key==='ada'?-1:1
 const shared=r.playing||r.confront||g.apology||g.end===2
 const soft=g.apology||g.tea===3&&!g.breach
 const gazeDown=(g.breach||r.confront)&&!loud||loud&&time>1.58&&time<2.34
 let focus
 if(!eli){
  if(r.ferry>=0)focus={x:0,y:1.42,z:-5}
  else if(r.playing)focus={x:4.85,y:.93,z:-1.1}
  else if(gazeDown)focus={x:0,y:.84,z:-.6}
  else if(shared||r.mode==='line'&&r.speaker!==key)focus={x:close.x,y:1.56,z:close.z}
  else focus=d<=3.6||r.mode==='line'?{x:at.x,y:1.66,z:at.z}:{x:close.x,y:1.56,z:close.z}
  const neutral=b.heading,angle=Math.atan2(focus.x-p.x,focus.z-p.z)
  const diff=clamp(turn17(angle-neutral),-.99,1.05)
  const lookDir=b.stride23?b.heading23:r.ferry>=0?angle:g.breach&&!loud&&r.playing?k*2.5:neutral+diff*.78
  o.rotation.y+=turn17(lookDir-o.rotation.y)*(1-Math.exp(-dt*(b.stride23?9:3.35)))
 }else if(r.near&&!moving){
  const actor=r.actors[r.near]?.actor.o.position
  const q=r.items.items[r.near]?.target
  if(actor||q)focus=actor?{x:actor.x,y:1.57,z:actor.z}:{x:q[0],y:q[1],z:q[2]}
 }
 const reach=eli?r.hand||0:!loud&&g.tea>1&&Math.sin(t*.79+k*2)>.945?.32:0
 const clip=b.stride23?'Walk':eli?(moving?keys.shift?'Run':'Walk':'Idle'):loud&&mouth!==silent?'Talk':'Idle'
 pose22(a,clip,dt,{look:focus,reach,speech:mouth.open,offset:eli?0:k===1?.42:2.16})
 const rig=pose17.get(o)
 if(!eli&&rig){
  const weight=soft?.6:.1
  rig.bones.head.rotateZ(.044*k*(soft?1:-.4)+Math.sin(t*.95)*.016)
  rig.bones.head.rotateX(.065*(gazeDown?1:0)+.022*(loud?Math.sin(time*7.4):0))
  rig.bones.spine_01.rotateX(.045*(g.breach?1:0)+.021*Math.sin(t*.89+k))
  const mesh=a.skin,ids=mesh.morphTargetDictionary,v=mesh.morphTargetInfluences
  if(ids&&v){
   if(ids.Smile!==undefined)v[ids.Smile]=g.breach?0:weight*(loud?.26:.18)
   if(ids.BrowRaise!==undefined)v[ids.BrowRaise]=clamp(v[ids.BrowRaise]+(gazeDown?.11:.03),0,.7)
  }
 }
 if(!eli&&r.touch23>0){
  const side=key==='ada'?'r':'l',body=rig.bones,hand=body['hand_'+side]
  const goal=new T.Vector3(k*.03,1.08,-1.60)
  const pole=new T.Vector3(k*.2,-1,1)
  solve17(body['upperarm_'+side],body['lowerarm_'+side],hand,goal,pole,r.touch23*.92)
 }
 b.groom?.(dt,t)
 b.fabric?.(dt,o.rotation.y,b.stride23?1.35:moving?2.02:0,mouth)
}
function lens23(r,dt){
 const pos=new T.Vector3(),look=new T.Vector3(),c=r.c,t=r.time
 let fov=53
 const item=r.items.items[r.shot]
 const ei=r.actors.eli.actor
 ei.o.visible=ei.shadow.visible=r.mode==='walk'
 if(r.mode==='walk'){
  const sn=Math.sin(r.yaw),cs=Math.cos(r.yaw)
  let dist=3.25
  for(let m=.2;m<3.25;m+=.085){
   const x=r.x-sn*m+cs*.34,z=r.z+cs*m+sn*.34
   if(Math.abs(x)>5.64||z>4.71||z< -4.21){dist=Math.max(.27,m-.12);break}
  }
  const sway=r.walking?.032*Math.sin(r.time*9):0
  pos.set(r.x-sn*dist+cs*.34,2.06+r.tilt+sway,r.z+cs*dist+sn*.34)
  look.set(r.x+sn*2.5+cs*.26,1.11-r.tilt*.43,r.z-cs*2.5+sn*.26)
  if(dist<.61)ei.o.visible=false
  fov=61
 }else if(r.shot==='ada'||r.shot==='rosa'){
  const k=r.shot==='ada'?-1:1,a=r.actors[r.shot].actor,head=a.o.position
  const v=r.elapsedShot||0,dist=1.59-.09*Math.min(1,v/5)
  pos.set(head.x-k*dist,1.51+Math.sin(t*.61)*.015,head.z+(r.confront?.66:1.27))
  const y=1.54*a.height
  look.set(head.x+k*.045,y+.045,head.z-.035)
  fov=31
 }else if(r.shot==='window'&&r.ferry>=0&&r.ferry<.286){
  pos.set(0,1.63,3.42-r.ferry*2.3);look.set(0,1.47,-1.88);fov=42
 }else if(r.shot==='meeting'){
  pos.set(.08,1.62,.39);look.set(0,1.30,-1.79);fov=39
 }else if(r.shot==='window'){
  pos.set(.172*Math.sin(t*.32),1.55,-.74)
  look.set(0,1.62,-5.6);fov=56
 }else if(item){
  pos.set(...item.eye);look.set(...item.target);fov=r.mode==='inspect'?48:39
  pos.x+=.008*Math.sin(t*.7)
 }else{
  pos.set(.35*Math.sin(t*.13),1.64,3.56)
  look.set(0,1.36,-1.5);fov=40
 }
 // Straight cuts for shot changes, small stabilized adjustments within a take.
 const first=r.lastShot!==r.shot||!r.eased,rho=first?1:1-Math.exp(-dt*(r.mode==='walk'?15:6))
 r.eased=true;r.lastShot=r.shot;r.elapsedShot=first?0:r.elapsedShot+dt
 c.position.lerp(pos,rho);r.look.lerp(look,rho)
 c.clearViewOffset();c.aspect=cam.aspect;c.fov=fov;c.lookAt(r.look)
 if(r.mode==='inspect'&&cam.aspect>1.15&&r.shot!=='wide'){
  const fx=r.shot==='window'?.14:.168
  if(r.shot==='window')c.fov=70
  c.setViewOffset(innerWidth,innerHeight,innerWidth*fx,0,innerWidth,innerHeight)
 }
 c.updateProjectionMatrix();c.updateMatrixWorld()
}
function update23(r,dt){
 r.time+=dt
 const x=r.x,z=r.z
 if(r.mode==='walk'){
  const count=Math.max(1,Math.ceil(dt*70))
  for(let j=0;j<count&&r.mode==='walk';j++)move23(r,dt/count)
  if(r.mode==='walk'){
   const next=nearby23(r)
   if(next!==r.near){r.near=next;hud23()}
  }
 }
 const d=Math.hypot(r.x-x,r.z-z),a=r.actors.eli.actor
 r.walking=d>.0001
 a.o.position.set(r.x,.02,r.z);a.shadow.position.set(r.x,.018,r.z)
 if(r.walking){
  r.stride+=d
  if(r.stride>.8){r.stride=0;fx16('step',.36)}
  a.o.rotation.y+=turn17(Math.atan2(r.x-x,r.z-z)-a.o.rotation.y)*(1-Math.exp(-dt*16))
 }
 advanceStory23(r,dt)
 castBeat23(r,dt);face23(r,'eli',dt,r.walking);face23(r,'ada',dt);face23(r,'rosa',dt)
 const state={...r.d,photo:r.preview??r.d.photo,tape:r.head??r.d.tape,playing:r.playing,calling:r.radio||r.shot==='phone',ferry:r.ferry}
 r.set.step(dt,r.time,state);r.bay.step(dt,r.time,state);r.items.step(dt,r.time,state)
 r.sfx.step();lens23(r,dt);r.light(dt)
 if((r.saveIn-=dt)<=0){saveRoom23();r.saveIn=5}
}
function frame23(dt){
 const r=flat23
 if(document.hidden)return
 update23(r,dt)
 if(flat23===r)r.paint()
}

// Partners cross behind the table only while Eli is out of the dialogue camera.
// Reserve their two floor positions for free movement and return them at the cut.
function castBeat23(r,dt){
 const meet=r.shot==='meeting'
 r.touch23=meet?T.MathUtils.smoothstep(r.time-r.meetingAt,1.67,2.39):0
 for(const [key,k] of [['ada',-1],['rosa',1]]){
  const b=r.actors[key],a=b.actor,p=a.o.position
  const light=r.ferry>=0
  const close=meet
  const tx=(light?1.72:close?.50:2.05)*k,tz=light?-2.96:close?-1.87:-1.2
  const x=tx-p.x,z=tz-p.z,dist=Math.hypot(x,z)
  b.stride23=false
  if((r.mode==='line'||r.mode==='event'||r.mode==='inspect')&&dist>.01){
   const speed=Math.min(dist,dt*1.29)
   p.x+=x/dist*speed;p.z+=z/dist*speed
   b.stride23=true;b.heading23=Math.atan2(x,z)
  }else {p.x=tx;p.z=tz}
  a.shadow.position.set(p.x,.016,p.z)
 }
}
