import decks12 from './decks.json'
let rooms12=[]
async function loadRooms12(){
 rooms12=await Promise.all(decks12.map(async data=>(await new GLTFLoader().parseAsync(Uint8Array.from(atob(data),v=>v.charCodeAt(0)).buffer,'')).scene))
}
const stories12=[
 ['The Empty Train','An armed courier has the platform recorder. Follow the amber signal through three cars. Stop his escort and recover the spool before the doors open.','Platform recorder','The train brakes hard. The courier drops a waterproof case. Inside is a second copy of the passenger roll, signed after the hearing.','Line 09 • Two copies of the roll exist. Only the wet one carries the clerk’s signature.'],
 ['The Second Beacon','Boarders are feeding coordinates to the drones. Stop the relay crew and reach the forward transponder.','Transponder','The coordinates lead to a rescue channel. The last ship to answer was carrying an empty passenger cabin.','Solstice • A false rescue call drew the escort away from the harbor.'],
 ['Cabin Pressure','A flight marshal is trying to destroy the witness statement. Intercept the marshal and recover the recorder near the flight deck.','Cockpit recorder','The pilot is hurt. With the statement secured, Eli can take the controls. The runway is ahead.','Flight 608 • A new witness checked in under a name already on the ferry roll.']
]
function input12(e){
 let t=bay,k=e.key.toLowerCase()
 if(k==='escape'){
  if(t.finished)return show11(t.i)
  if(t.mode==='roam')return t.idle?flightHud12():pause12()
  return t.idle?deckUI12():deckPause12()
 }
 if(t.idle||t.finished)return
 if(k==='r')return t.mode==='roam'?start12(t.i):board12(t.i,t.active)
 if(t.mode==='roam'){if(k==='c')t.front=!t.front;return}
 if(k==='e')take12()
 if(k==='c')t.angle+=Math.PI
 if(k==='f')pulse12(t)
 if(k===' '&&t.roll<=0){t.roll=1.27;t.dodge=.32}
}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(bay?.mode==='sweep'&&!bay.idle){bay.mouse=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)}
})
renderer.domElement.addEventListener('pointermove',e=>{
 let t=bay;if(t?.mouse&&!t.idle){t.angle+=(e.clientX-t.mouse[0])*.006;t.tilt=clamp(t.tilt+(e.clientY-t.mouse[1])*.006,-.36,.45);t.mouse=[e.clientX,e.clientY]}
})
renderer.domElement.addEventListener('lostpointercapture',()=>{if(bay)bay.mouse=null})
function cast12(t,id,x,z){
 let src=actors[id],data=src.userData;src.userData={};let o=copyRig(src);src.userData=data
 let mix=new T.AnimationMixer(o),acts={}
 for(let name of ['Walk','Run','Idle'])acts[name]=mix.clipAction(data.actions[name].getClip())
 o.visible=true;t.sc.add(o);let a={o,mix,acts,x,z,hp:id?3:6,cd:0,knock:0,hit:0,hand:o.getObjectByName('hand_r'),arm:o.getObjectByName('upperarm_r'),spine:o.getObjectByName('chest'),tint:id?0xff5544:0x42edff}
 a.shadow=glow11(x,.038,z,1.502,.773,0,.81)
 let gear=new T.Group(),light=block11(0,0,.083,.08,.098,.311,a.tint,true),muzzle=block11(0,.009,.172,.103,.149,.169,0x394451)
 gear.add(light,muzzle);a.gear=gear;t.sc.add(gear);gear.visible=t.active
 o.position.set(x,.047,z);o.rotation.y=id?-Math.PI/2:Math.PI/2;return a
}
function board12(i,active){
 let t=new11(i,'sweep'),j=i-2
 Object.assign(t,{active,angle:0,tilt:.079,roll:0,dodge:0,fire:0,time:i===2?75:52,span:i===2?26.25:8.32,foes:[],fx:[],windows:[],drops:0,shake:0,stick:false})
 t.m.visible=false;t.c.fov=74;t.c.near=.042;t.sc.fog=new T.FogExp2(0x1a2e3c,.032)
 t.sc.environmentIntensity=.24
 t.sc.children.filter(o=>o.isLight).forEach(o=>o.intensity*=.22)
 let shifts=i===2?[-18,0,18]:[0]
 for(let xx of shifts){
  let cabin=rooms12[j].clone();cabin.position.x=xx;t.sc.add(cabin)
  for(let z of [-1,1]){
   for(let n=0;n<12;n++){
    let x=xx+1.5*n-8.25
    let mat=new T.MeshBasicMaterial({map:own12(t,texture12((c,w,h)=>{
     c.fillStyle=['#101e2c','#010815','#324c65'][j];c.fillRect(0,0,w,h)
     if(j===1)for(let q=0;q<65;q++){c.fillStyle='white';c.fillRect(Math.random()*w,Math.random()*h,1.4,1.4)}
     else for(let q=0;q<35;q++){c.fillStyle=q%3?'#ffb16f55':'#61deff53';c.fillRect(Math.random()*w,Math.random()*h,Math.random()*w*.5,2)}
    },128,96)),side:T.DoubleSide})
    let window=local11(new T.PlaneGeometry(1.244,.861),mat,x,1.575,z*1.918);t.windows.push(window)
   }
  }
 }
 for(let s of [-1,1]){
  let x=s*(t.span+.536)
  block11(x,1.178,0,.143,2.372,1.902,0x263743)
  block11(x-s*.09,1.499,0,.058,.559,1.435,0x0b151d)
  block11(x-s*.095,1.012,0,.06,.067,1.594,0x57d5dc,true)
  let sign=lightbox(x-.124*s,1.52,0,1.278,.372,[s>0?['09    END','RELAY','FLIGHT DECK'][j]:'EXIT',fleet11[i].toUpperCase()],'#ffda91','#0b1b22')
  sign.rotation.y=-s*Math.PI/2;t.sc.add(mark12(sign))
 }
 for(let x of i===2?[-9,9]:[-3,3]){
  let sign=lightbox(x-.076,2.532,0,1.728,.357,[x<0?'SECTION   02':'SECTION   03','TRANSIT   /   '+fleet11[i].toUpperCase()],'#f4db9f','#0b1828')
  sign.rotation.y=-Math.PI/2;t.sc.add(mark12(sign));block11(x,2.559,0,.09,.466,1.838,0x101926)
 }
 for(let k=-1;k<=1;k++){
  let l=new T.PointLight(k===1?0xff7632:i===2?0xfcb866:0x78d8fe,7,8);l.position.set(k*5,2.23,-.2);t.sc.add(l);t.actors.push(l)
 }
 t.alert=new T.PointLight(0xff270e,0,5);t.sc.add(t.alert)
 t.hero=cast12(t,0,-t.span+1.78,0)
 if(active){
  t.foes=[cast12(t,3,t.hero.x+5.6,.29),cast12(t,4,i===2?-11:2.44,-.31)]
  if(i===2)t.foes.push(cast12(t,5,8,.02))
  t.foes[0].runner=true
  for(let f of t.foes){f.bar=block11(0,2,0,.053,.061,.8,0xff4531,true)}
 }
 t.goal=t.span-.91;t.halo=glow11(t.goal,.046,0,2.51,2.31,0xf9bd43,.85)
 t.recorder=block11(t.goal,.321,0,.388,.491,.793,0x273140)
 block11(t.goal,.592,0,.411,.055,.794,0xffba39,true)
 deckUI12()
 if(active){
  t.idle=true;acts=[];let r=stories12[j]
  panel(fleet11[i]+'   /   ON BOARD',r[0],'<p>'+r[1]+'</p><p>Move with WASD. Drag to look or turn with Q / E (use the arrow keys for precise turns). Face a target and hold F to stun. Space dodges incoming fire. E collects the evidence.</p>'.replace('Q / E (use the arrow keys for precise turns)','the arrow keys')+row4(btn('Begin pursuit',deckUI12,'primary'),btn('Hangar',()=>show11(i))),false)
 }
}
function deckUI12(){
 let t=bay;t.idle=false;t.mouse=null;keys={};acts=[]
 ui.innerHTML='<div class=hud><small>'+fleet11[t.i]+' / '+(t.active?stories12[t.i-2][0]:'Free walk')+'</small><div id=deck12></div><small id=stat12></small></div><div style="position:absolute;top:49%;left:50%;width:13px;height:13px;border-radius:50%;transform:translate(-50%,-50%);border:1px solid #fcfffa;box-shadow:0 0 5px black"></div><div class=menu>'+btn('Turn C',()=>t.angle+=Math.PI)+(t.active?btn('Pulse F',()=>pulse12(t))+btn('Collect E',take12):btn('Pursuit',()=>board12(t.i,true)))+btn('Hangar',()=>show11(t.i))+'<span>WASD move · Drag / arrows look · Shift run · Space dodge</span></div>'
}
function deckPause12(){
 let t=bay;t.idle=true;keys={};acts=[]
 panel('Transit / Paused',fleet11[t.i],row4(btn('Resume',deckUI12,'primary'),btn('Restart',()=>board12(t.i,t.active)),btn('Hangar',()=>show11(t.i))),false)
}
function ray12(t,a,x,z,c){
 let p=vec12(a.x,1.164,a.z),end=vec12(x,1.25,z),mid=p.clone().lerp(end,.5)
 let o=block11(mid.x,mid.y,mid.z,.037,.037,p.distanceTo(end),c,true);o.lookAt(end)
 t.fx.push({o,life:.126});a.hit=.22
}
function pulse12(t){
 if(t.idle||!t.active||t.fire>0)return
 t.fire=.264
 let a=t.hero,cs=Math.cos(t.angle),sn=Math.sin(t.angle)
 let foe=t.foes.filter(f=>f.hp>0).map(f=>[f,Math.hypot(f.x-a.x,f.z-a.z),(f.x-a.x)*cs+(f.z-a.z)*sn,Math.abs((f.x-a.x)*sn-(f.z-a.z)*cs)]).filter(([f,d,p,m])=>d<14&&p>-.03&&m<.76+d*.13).sort((a,b)=>a[1]-b[1])[0]?.[0]
 ray12(t,a,foe?.x??a.x+cs*12,foe?.z??a.z+sn*12,0x55edff)
 if(foe){foe.hp--;foe.knock=.38;foe.x=clamp(foe.x+cs*.17,-t.span,t.span);if(foe.hp<=0){t.drops++;foe.gear.visible=false}}
}
function take12(){
 let t=bay;if(!t||t.idle||!t.active)return
 if(t.drops<t.foes.length)return tip('Stop the remaining escorts first.')
 if(Math.abs(t.hero.x-t.goal)>1.8)return tip('Reach the amber evidence case.')
 finish12(t,true)
}
function finish12(t,win){
 t.idle=t.finished=true;acts=[];keys={}
 let j=t.i-2,r=stories12[j];s.raids12??=[0,0,0];let paid=win&&!s.raids12[j]
 if(win){s.raids12[j]=1;if(paid)state().credits+=12;save()}
 panel(fleet11[t.i]+'  /  '+(win?'Record secured':'Intercept failed')+(paid?'  +₵12':''),r[0],'<p>'+(win?r[3]:'The crew closed the pressure door. Use short bursts, watch the red warning light and dodge before the guard fires.')+'</p>'+row4(win?(j===2?btn('Take controls',()=>start12(4),'primary'):btn('Next • '+fleet11[t.i+1],()=>board12(t.i+1,true),'primary')):btn('Retry',()=>board12(t.i,true),'primary'),btn('Evidence board',()=>{close11();case10()}),btn('Hangar',()=>show11(t.i))),false)
}
function stepActor12(t,a,moving,run,angle,dt){
 let name=moving?(run?'Run':'Walk'):'Idle'
 if(a.current!==name){a.acts[a.current]?.fadeOut(.1);a.acts[name].reset().fadeIn(.1).play();a.current=name}
 a.mix.update(dt);a.o.position.set(a.x,.044,a.z);a.o.rotation.y=angle;a.shadow.position.set(a.x,.042,a.z)
 a.hit=Math.max(0,a.hit-dt)
 if(a.hp<=0){a.o.rotation.z=T.MathUtils.damp(a.o.rotation.z,1.545,7,dt);a.o.position.y=.281;a.gear.visible=false;return}
 if(t.active&&a.arm){
  let u=a.arm;a.o.updateMatrixWorld(true)
  let d=a.hand.getWorldPosition(new V()).sub(u.getWorldPosition(new V())).normalize()
  let dir=vec12(Math.sin(angle),-.14+a.hit,Math.cos(angle)).normalize()
  let q=u.parent.getWorldQuaternion(q12());u.quaternion.premultiply(q.clone().invert().multiply(q12().setFromUnitVectors(d,dir)).multiply(q))
  a.gear.position.copy(a.hand.getWorldPosition(new V())).addScaledVector(dir,.046);a.gear.quaternion.setFromUnitVectors(Z12,dir)
 }
}
function sweep12(t,dt){
 if(t.idle)return
 let a=t.hero
 t.angle+=(axis12('arrowright','arrowleft')+axis12('l','q'))*dt*2.46
 t.tilt=clamp(t.tilt+axis12('arrowdown','arrowup')*dt,-.36,.45)
 let cs=Math.cos(t.angle),sn=Math.sin(t.angle),forward=axis12('w','s'),side=axis12('d','a')
 let dx=forward*cs-side*sn,dz=forward*sn+side*cs
 let speed=(t.dodge>0?8:keys.shift?5.7:3.15)/Math.max(1,Math.hypot(dx,dz))
 t.dodge=Math.max(0,t.dodge-dt);t.roll-=dt;t.fire-=dt;t.shake=Math.max(0,t.shake-dt)
 let prev=a.x
 a.x=clamp(a.x+dx*speed*dt,-t.span,t.span);a.z=clamp(a.z+dz*speed*dt,-.828,.828)
 if(t.i===2&&Math.abs(Math.abs(a.x)-9)<.36&&Math.abs(a.z)>.593){if(Math.abs(Math.abs(prev)-9)<.36)a.z=clamp(a.z,-.59,.59);else a.x=prev}
 if(t.active&&keys.f)pulse12(t)
 let warning=false
 for(let f of t.foes){
  let d=Math.hypot(f.x-a.x,f.z-a.z),sign=Math.sign(a.x-f.x)||-1,live=f.hp>0,moving=false
  f.knock=Math.max(0,f.knock-dt);f.cd-=dt
  if(live&&f.knock<=0){
   if(f.runner&&f.x<t.goal-1.31){f.x+=dt*(t.i===2?3.35:2.04);moving=true;f.z=.398*Math.sin(f.x)}
   else if(d<16.7&&d>3.88){f.x+=sign*dt*1.78;moving=true}
   else if(d<=3.88){
    if(!f.ready&&f.cd<0)f.ready=.77
    if(f.ready){warning=true;f.ready-=dt;if(f.ready<=0){
     f.ready=0;f.cd=1.48;ray12(t,f,a.x,a.z,0xff5837)
     if(t.dodge<=0){a.hp--;t.shake=.245}
    }}
   }
  }
  f.bar.visible=live;f.bar.scale.z=Math.max(.01,f.hp/3);f.bar.position.set(f.x,2.094,f.z);f.bar.rotation.y=-t.angle;f.bar.material.color.setHex(f.ready?0xffc628:0xff4531)
  stepActor12(t,f,moving,f.runner,Math.atan2(f.runner&&moving?1:a.x-f.x,a.z-f.z),dt)
 }
 for(let f of t.fx){f.life-=dt;if(f.life<=0){t.sc.remove(f.o);f.o.geometry.dispose();f.o.material.dispose()}}
 t.fx=t.fx.filter(f=>f.life>0)
 stepActor12(t,a,dx||dz,keys.shift||t.dodge>0,Math.PI/2-t.angle,dt)
 if(t.dodge>0)a.o.position.y-=.23*Math.sin(t.dodge/.32*Math.PI)
 if(t.active){t.time-=dt;if(a.hp<=0||t.time<=0)return finish12(t,false)}
 t.actors.forEach((l,k)=>l.position.x=a.x+(k-1)*4.77)
 t.alert.position.set(a.x+1.81,2.14,-.86);t.alert.intensity=warning?11:41*t.shake+.56
 t.windows.forEach((o,j)=>o.material.color.setScalar(.84+.47*Math.sin(j+t.clock*7)))
 let p=vec12(a.x,1.542,a.z),aim=p.clone().add(vec12(cs*4,-4*t.tilt,sn*4)),goal=p.clone().add(vec12(-cs*2.58-sn*.46,.42+t.tilt, -sn*2.58+cs*.46))
 goal.z=clamp(goal.z,-.984,.984);goal.x=clamp(goal.x,-t.span-.395,t.span+.395)
 if(goal.distanceTo(p)<1.11){goal.y=2.19;goal.z=clamp(goal.z-.36,-1,1)}
 a.o.visible=goal.distanceTo(p)>.83
 t.c.position.copy(goal);t.c.lookAt(aim);t.c.rotateZ(Math.sin(t.clock*63)*t.shake*.105+.009*Math.sin(t.clock*2.27))
 t.c.updateProjectionMatrix()
 $('deck12').textContent=t.active?(warning?'Incoming • Space to dodge':t.drops===t.foes.length?(Math.abs(a.x-t.goal)<1.8?'E • Recover '+stories12[t.i-2][2]:'Reach evidence • '+Math.ceil(Math.abs(t.goal-a.x))+' m'):'Stun escorts  '+t.drops+' / '+t.foes.length+'    ·    '+Math.ceil(t.time)+' s'):'Section '+(t.i===2?clamp(Math.floor((a.x+27)/18)+1,1,3):a.x< -3?1:a.x<3?2:3)+' / 3'
 $('stat12').textContent=(t.active?'Armor '+Math.max(0,a.hp)+' / 6   ·   ':'')+(t.roll>0?'Recovering':'Dodge ready')
 grade12(t)
}
