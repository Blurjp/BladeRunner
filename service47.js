// The camera stays in the existing street scene. First-person cuts hide Eli
// using the same walking actor policy as other spoken encounters.
function bayPose47(b,elapsed,seconds){
 const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 const awake=b?.awake,at=b?.at
 let t=awake?elapsed:-2
 const stop=6.2,phase=Math.min(stop,Math.max(0,t))
 const offset=t<0?50:Math.max(0,(stop-phase)**2*.983)
 const speed=t<0?0:1.966*(stop-phase)
 const door=ease((phase===stop?t-6.65:0)/1.14)
 const sleep=at==='wake'&&b.choice==='watch'?ease(seconds/.295)*(1-ease((seconds-1.72)/.73)):0
 const tapping=b?.choice==='private'&&(at==='wake'||at==='reply')
 const tapTime=seconds-(at==='wake'?.2:0)
 const tap=tapping?ease(tapTime/.32)*(1-.176*Math.sin(Math.PI*ease((tapTime-.32)/.21)))*(1-ease((tapTime-.565)/.42)):0
 return {offset,door,speed,tap,sleep}
}
function frameSeat47(r,q,b,lou){
 const V3=r.c.position.constructor,seat=new V3(seat47.x,0,seat47.z)
 const t=q.clock,c=r.c,focus=lou.eyes(),key=b.at
 const world=coords=>new V3(...coords).add(seat),drift=.5-.5*Math.cos(.44*t)
 let goal=focus.clone().add(new V3(.043,-.049,.021))
 let from=world([.678,1.229,1.317]),angle=24.1
 const close=['wind','second','hand','felt','quiet'].includes(key)
 if(close){
  from=world([.239,.63,.593])
  goal=world([.153,.537,.214]);angle=33
 }else if(key==='wake'&&b.choice==='watch'&&t<2.46){
  goal=focus.clone();from=world([.312,1.22,1.271]);angle=22.5
 }else if(b.choice==='private'&&(key==='wake'||key==='reply')&&t<1.2){
  goal=world([-.062,.535,.163]);from=world([.169,.801,.821]);angle=30
 }else if(['seat','depart'].includes(key)){
  // Looking back across the curb from Eli's end of the bench.
  goal=world([-.63,1.04,3.48]);from=world([1.136,1.388,-.152]);angle=52
 }else if(['bench','again','end'].includes(key)){
  goal=world([-.127,1.052,.127])
  from=world([.655,1.326,2.456]);angle=39
 }else if(['memory','requestWake','story','shut','ask','settle','terms'].includes(key)){
  // A frame with room for Lou's hands when Eli speaks.
  goal=focus.clone().add(new V3(.032,-.184,0))
  from=world([.868,1.299,1.1]);angle=37
 }
 c.position.copy(from).lerp(goal,.019*drift)
 c.position.x+=.003*Math.sin(.91*t)
 c.lookAt(goal);c.near=close?.018:.059;c.far=2000;c.fov=angle;c.updateProjectionMatrix()
 r.stage38.focus=0;r.stage38.exposure=close?.93:.89
}
function service47(T,sc){
 const fx=effects47()
 let bay=null,alarm=null,lou=null,coach=null,light=null,edge=null,wake=-1,gone=-1,sat=false
 function create(){
  bay=makeStand47(T);sc.add(bay.root)
  light=new T.PointLight(0xffdfbf,3.09,3.7,1.95);light.position.set(.124,2.107,.98)
  edge=new T.PointLight(0x81d8ff,1.91,2.671,1.91);edge.position.set(-1.28,1.706,-.172)
  bay.root.add(light,edge)
 }
 function furnish(){
  lou=makeLou47(T);lou.root.position.set(-.55,0,.006)
  lou.root.rotation.y=.125
  alarm=makeAlarm47(T);alarm.root.position.set(.147,.463,.201);alarm.root.rotation.y=.078
  coach=makeCoach47(T);coach.root.rotation.y=Math.PI
  bay.root.add(lou.root,alarm.root,coach.root)
 }
 function step(r,q,d,p,dt){
  const b=d.standby47,active=d.sitting47,now=r.time
  const distance=Math.hypot(p.x-seat47.x,p.z-seat47.z)
  const visible=active||!d.ship.pilot&&d.level<0&&!d.deck44&&distance<31
  if(!visible){
   if(bay)bay.root.visible=false
   if(sat)fx.stop()
   sat=false;wake=gone=-1;return
  }
  if(!bay)create()
  bay.root.visible=true
  if(!openSeat47(d))return
  if(!lou)furnish()
  if(b?.awake&&active&&wake<0)wake=now
  if(!b?.awake)wake=-1
  if(!active&&sat&&wake>=0)gone=now
  if(active)gone=-1
  const t=wake<0?-1:now-wake
  const pose=bayPose47(b,t,active?q.clock:9)
  const off=gone<0?0:now-gone
  // The driver brakes to a standstill, waits for the sliding leaf, and only
  // pulls out after the close delay. Curb traffic is confined to the scene.
  const pull=Math.max(0,off-1.54)
  const x=pose.offset-1.27*pull*pull
  const door=pose.door*(1-Math.min(1,off/.97))
  coach.root.visible=t>=0&&x<38&&x>-26
  if(coach.root.visible){
   coach.root.position.set(.96+x,.014,5.54)
   coach.update(now,{distance:38-x,door,speed:pose.speed+2.54*pull,blink:true,headlights:true})
  }
  if(pull>5){gone=wake=-1}
  if(active&&q.nextLine47&&q.clock>=.82){
   const l=q.nextLine47;q.nextLine47=null
   play33(r,[l.actor,l.text]);hud28(r)
  }
  const line=active&&line47(b),v=r.voice33
  const speaking=line&&line.actor===67&&v&&seconds36(r)<(v.clip?.[2]||5)
  const look=active?['wind','second','felt','hand','quiet'].includes(b.at)?'clock':
   ['seat','depart','remember'].includes(b.at)?'window':q.clock>1.83&&q.clock<2.42&&b.at==='answer'?'down':
    new T.Vector3(seat47.x+.731,1.229,seat47.z+.74):
    distance<4?new T.Vector3(p.x,1.59,p.z):'window'
  lou.update(now,{speaking,emotion:line?.emotion||'quiet',gaze:look,mouth:speaking?v.mouth:0,
   sleep:active?pose.sleep:0,tap:active?pose.tap:0})
  alarm.update(now,b||{})
  if(active){
   if(q.blocked47&&q.clock>=waitSeat47(b)){
    for(const button of ui.querySelectorAll('.seat47 footer button'))button.disabled=false
    q.blocked47=false
   }
   frameSeat47(r,q,b,lou)
   fx.step(b,q.clock,pose)
  }else if(sat)fx.stop()
  sat=active
 }
 function dispose(){
  fx.dispose();lou?.dispose();alarm?.dispose();coach?.dispose();bay?.dispose()
 }
 return {step,dispose}
}
