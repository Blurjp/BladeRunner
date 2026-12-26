// World movement is continuous. The service car uses the same pose and
// same street scene as the stairs. Only the deck height changes.
function walkLower49(r,q,f,dt){
 const p=f.foot,u=f.under49,c=r.c,s=q.actor.a.shadow,o=q.actor.a.o
 const x=p.x,z=p.z,open=u.gate>.94
 const input=f.card||u.speaking||u.ride?{}:keys
 const forward=+!!input.w-!!input.s,right=+!!input.d-!!input.a
 const turn=+!!input.arrowleft-!!input.arrowright
 const rate=input.shift?4.23:2.36
 if(forward||right||turn){q.auto48=null;q.target49=''}
 p.pitch=clamp(p.pitch+1.07*dt*(+!!input.arrowup-!!input.arrowdown),-.77,.47)
 const move=(x,z)=>{
  const y=surface49(x,z,p.y,open)
  if(y===null)return false
  p.x=x;p.z=z;p.y=y
  return true
 }
 if(u.ride){
  rideStep49(u,p,dt)
 }else if(q.auto48&&!f.card&&!u.speaking){
  const v=q.auto48[0],d=Math.hypot(p.x-v.x,p.z-v.z),n=Math.min(d,dt*3.45)
  if(d>.01){
   const yaw=Math.atan2(p.x-v.x,p.z-v.z)
   p.yaw=turn17(p.yaw+turn17(yaw-p.yaw)*(1-Math.exp(-dt*9)))
  }
  const count=Math.max(1,Math.ceil(n/.055)),dx=(v.x-p.x)*n/(d||1)/count,dz=(v.z-p.z)*n/(d||1)/count
  for(let i=0;i<count;i++)if(!move(p.x+dx,p.z+dz)){q.auto48=null;q.target49='';break}
  if(q.auto48&&n>=d-1e-7){
   move(v.x,v.z);q.auto48.shift()
   if(!q.auto48.length){
    q.auto48=null;q.target49=''
    if(v.yaw!==undefined)p.yaw=v.yaw
   }
  }
 }else if(!u.speaking&&!f.card){
  p.yaw=turn17(p.yaw+2.04*turn*dt)
  const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw),n=Math.max(1,Math.ceil(dt*82))
  const stride=rate*dt/n/(Math.hypot(forward,right)||1)
  const dx=(right*cs-forward*sn)*stride,dz=-(right*sn+forward*cs)*stride
  for(let j=0;j<n;j++){move(p.x+dx,p.z);move(p.x,p.z+dz)}
 }
 const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw)
 o.position.set(p.x,p.y+.026,p.z);s.position.set(p.x,p.y+.022,p.z)
 o.rotation.set(0,p.yaw+Math.PI,0)
 let d=0,y=p.y
 if(!f.first&&!u.ride)for(let i=1;i<=24;i++){
  const step=i*.099,h=surface49(p.x+sn*step,p.z+cs*step,y,open)
  if(h===null)break
  d=step;y=h
 }
 const first=d<.665
 const down=Math.min(.58,Math.max(-.37,(y-p.y)*.55))
 const eye=first?1.603:1.91-Math.sin(p.pitch)*d+Math.max(0,down)
 const slope=p.x>43.1&&p.x<45.92&&p.z<-7.34&&p.z> -24.02
 c.position.set(p.x+(first?0:d*sn),p.y+eye,p.z+(first?0:d*cs))
 c.fov=first?69:56;c.near=.039;c.far=1200
 c.lookAt(p.x-sn*2.4,p.y+(first?1.55:1.23)+2.4*Math.tan(p.pitch)-(slope?.83*cs:0),p.z-cs*2.4)
 c.updateProjectionMatrix()
 o.visible=s.visible=!first&&!f.card&&!u.speaking
 return Math.hypot(p.x-x,p.z-z)
}
// The guide follows the path actually walked. Preserve intermediate corners
// as well as the vertical samples at each step, even when the player runs.
function guided49(r,q,id,scene){
 const {g,resident}=q.street.people.companion48(id)
 const o=g.actor.o,prior=o.parent,holder=new T.Group()
 const shadow=g.actor.shadow,former=shadow.parent
 scene.add(holder);holder.add(o,shadow)
 const oldS=shadow.position.clone()
 const V=T.Vector3,pi=Math.PI
 const places={bay:[41.38,0,-5.45],door:[43.7,-6.9,-26.51],laundry:[25.33,-6.9,-25.8],
  pump:[39.21,-6.9,-25.05],kitchen:[19.08,-6.9,-25.85],return:[41.38,0,-5.45]}
 let path=[],last=null,facing=-.62,mode='',pivot=new V(),follow=new V()
 function step(f,t,dt,l){
  const u=f.under49,b=u.story,p=f.foot,at=u.speaking?b.place:''
  const here=new V(p.x,p.y,p.z),talk=l?.actor===id,v=r.voice33
  const stay=!b||b.done&&!u.speaking
  const label=stay?'bay':at
  if(label){
   follow.fromArray(places[label]);facing=Math.atan2(p.x-follow.x,p.z-follow.z)
   if(label==='kitchen')facing=-1.1
   path=[];last=null
  }else if(u.ride){
   follow.set(p.x+.45,p.y,p.z+.43);facing=p.yaw+pi;path=[];last=null
  }else{
   if(!last||here.distanceTo(last)>.096){
    path.unshift(here.clone());last=here.clone();if(path.length>29)path.pop()
   }
   let left=1.44
   follow.copy(here)
   for(const dest of path){
    const length=follow.distanceTo(dest)
    if(length>left){follow.lerp(dest,left/length);break}
    follow.copy(dest);left-=length
   }
   if(path.length<4&&follow.distanceTo(here)<.32){
    const x=p.x+.82*Math.cos(p.yaw),z=p.z-.82*Math.sin(p.yaw)
    if(surface49(x,z,p.y,true)!==null)follow.set(x,p.y,z)
    else follow.copy(pivot)
   }
   const d=Math.hypot(p.x-follow.x,p.z-follow.z)
   if(d>.02)facing=Math.atan2(p.x-follow.x,p.z-follow.z)
  }
  const dx=pivot.distanceTo(follow)
  const moving=!label&&dx>.012&&dx<.85
  holder.position.copy(follow);pivot.copy(follow)
  holder.rotation.y=facing-pi;holder.updateWorldMatrix(true,false)
  o.position.set(0,.024,0);shadow.position.set(0,.019,0)
  g.x=g.z=0
  const mood=({dry:'relief',warm:'tender',urgent:'angry',tender:'tender',hurt:'hurt',shaken:'hurt'})[l?.emotion]||'work'
  if(moving&&!u.ride){
   o.visible=true;o.rotation.y=pi
   pose22(g.actor,dt>0&&dx/dt>3.63?'Run':'Walk',dt,{combat:true})
   stepCrew35(r,g,id,false,dt);g.speech.value.set(0,0,0,0)
  }else resident(g,dt,t,{x:.226,z:-1.85},talk,mood)
  shadow.visible=true
  if(!label&&(follow.distanceTo(here)<.39||follow.distanceTo(r.c.position)<.88||u.ride)){
   o.visible=shadow.visible=false
  }
  mode=label
 }
 function dispose(){
  prior.add(o);former.add(shadow);shadow.position.copy(oldS);holder.removeFromParent()
  g.smooth={}
 }
 return {step,dispose,eyes:()=>q.street.people.eyes(id),o,shadow}
}
function streetBelow49(r,q,scene,evidence){
 const block=makeLower49(T),june=makeJune49(T)
 const tools=makeInstruments49(T,block.doorPanel)
 const id=r.d.cross41.fare48.b.guide==='mika'?14:1,guide=guided49(r,q,id,scene)
 const room=evidence.root.getObjectByName('Tide kitchen')
 const key=new T.PointLight(0xffdeb4,0,3.94,1.76),rim=new T.PointLight(0x64badd,0,3.54,1.69)
 scene.add(block.root,june.root,tools.root,key,rim)
 june.root.position.set(17,-6.9,-24);june.root.rotation.y=Math.PI
 const sounds=foleyLower49()
 function update(f,t,dt,wind,rain){
  const p=f.foot,u=f.under49,b=u.story,l=u.speaking?line49(b):null
  const below=p.y<-2.9
  if(room)room.visible=f.card==='lookout'&&f.trace.lookout>0
  block.root.visible=!(f.card==='lookout'&&f.trace.lookout>0)
  const at=b?.at
  const m=control49[at],amount=m?u.hold/m[1]:0
  block.update(t,{door:u.gate,lift:u.lift,rain,wind,pressure:b?.choice?0:at==='sample'?.97:.47})
  tools.update(t,{at,amount,story:b,wet:u.wet,elapsed:q.clock,rain})
  guide.step(f,t,dt,l)
  const c=r.c
  const cooking=below&&p.x<25
  june.root.visible=cooking
  const active=l?.actor===69&&r.voice33&&seconds36(r)<(r.voice33.clip?.[2]||6)
  if(cooking)june.update(t,{speaking:!!active,emotion:l?.emotion,mouth:active?r.voice33.mouth:null,
   gaze:new T.Vector3(p.x,p.y+1.5,p.z),gesture:({rack:'count',match:'point',bell:'hold',ring:'hush',drain:'wipe'})[at]||
    (active?'offer':'rest'),amount:1})
  if(u.speaking)filmLower49(r,q,f,l,guide,june)
  if(f.card){guide.o.visible=false;june.root.visible=false}
  const focus=l&&l.actor===id?guide.eyes():cooking&&l?.actor===69?june.eyes():new T.Vector3(p.x,p.y+1.35,p.z)
  key.position.copy(focus).lerp(c.position,.61);key.position.x-=.489;key.position.y+=.52
  rim.position.copy(focus);rim.position.x+=.946;rim.position.y+=.69;rim.position.z+=.391
  key.intensity=u.speaking?(l.actor===69?.96:1.04):below?.734:.19
  rim.intensity=u.speaking?1.13:below?.49:.11
  if(below){
   r.stage38.exposure=.956
   scene.fog.color.lerp(new T.Color(0x162a36),.92)
   scene.fog.density=.022
  }
  sounds.step(f,t)
 }
 function dispose(){
  sounds.dispose();guide.dispose();tools.dispose();block.dispose();june.dispose()
  key.removeFromParent();rim.removeFromParent()
 }
 return {update,dispose}
}

// A stable eye line across the worktop. Inserts use the world mesh, so the
// partial turn, fill level and sample survive stepping away from the shot.
import {marks49} from './marks49.js'
function filmLower49(r,q,f,l,guide,june){
 const c=r.c,b=f.under49.story,k=b.at,who=l.actor,p=f.foot
 const fixed={load:'trolley',heave:'trolley',loaded:'trolley',takePlate:'tin',
  pipe:'pipe',control:'pipe',key:'key',turn:'key',bolt:'bolt',open:'threshold',
  hem:'hem',dip:'dip',stain:'stain',spout:'spout',catch:'spout',sample:'sample',
  join:'kitchen',rack:'rack',match:'match',six:'match',ring:'bell',drain:'drain',
  back:'trolley',proof:'proof',dish:'pipe',dry:'pipe',streak:'pipe',end:'pipe'}
 const name=fixed[k]||(who===69?(['cook','late','press','gift','welcome'].includes(k)?'table':
  ['mine','book','consent','june','page','cost'].includes(k)?'face':'june'):
  who===68?({bay:'tin',door:'threshold',kitchen:'table',return:'pipe',pump:'valve',laundry:'laundry'})[b.place]:null)
 const push=1-Math.exp(-q.clock*.43)
 const v=new T.Vector3()
 if(name){
  const [from,target,fov]=marks49[name]||marks49.trolley
  v.fromArray(target);c.position.fromArray(from)
  if(['table','face','june','kitchen','threshold','trolley'].includes(name))c.position.lerp(v,.044*push)
  c.fov=fov
  guide.o.visible=guide.shadow.visible=false
 }else{
  v.copy(guide.eyes());v.y-=.063
  const x=p.x-v.x,z=p.z-v.z,a=(b.place==='kitchen'?-1.1:Math.atan2(x,z))+.21
  const reach=1.132-.068*push
  c.position.set(v.x+reach*Math.sin(a),v.y+.109,v.z+reach*Math.cos(a))
  v.x+=Math.cos(a)*.051;v.z-=Math.sin(a)*.051
  c.fov=34
 }
 c.lookAt(v);c.far=1200;c.near=.017;c.updateProjectionMatrix()
}
// Air in water pipes, the lift motor and the mechanical evacuation bell.
// The resonators share the global mute bus and are dropped on station exit.
function foleyLower49(){
 let ctx,master,air,drive,steel,drip,alarm,prev='',prior=-1,nodes=[]
 function start(){
  if(!audioBus17)return
  ctx=audioBus17.ctx;master=ctx.createGain()
  master.connect(audioBus17.master);master.gain.value=0
  const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=2*Math.random()-1
  const source=ctx.createBufferSource();source.buffer=buf;source.loop=true
  source.start();nodes.push(source)
  function band(freq,res){
   const filter=ctx.createBiquadFilter(),g=ctx.createGain()
   g.gain.value=0;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=res
   source.connect(filter);filter.connect(g);g.connect(master)
   return g.gain
  }
  air=band(318,.86);drive=band(91,6);steel=band(1273,17)
  drip=band(2146,2.5);alarm=[band(1150,126),band(2931,153),band(3706,89)]
 }
 function step(f,t){
  if(!ctx&&!s.mute15)start()
  if(!ctx)return
  const u=f.under49,b=u.story,n=ctx.currentTime,at=u.speaking?b.at:''
  const stamp=[at,u.hold,!!u.ride].join('-')
  if(n-prior<.033&&stamp===prev)return
  prior=n
  const fade=(v,x)=>v.setTargetAtTime(x,n,.069)
  const pulse=(v,x,dt,delay=0)=>{
   v.setValueAtTime(x,n+delay);v.exponentialRampToValueAtTime(.0001,n+delay+dt)
  }
  fade(master.gain,s.mute15||document.hidden?0:1)
  fade(air,(f.foot.y< -2?.052:.003)+u.wet*.025)
  fade(drive,u.ride?.32:f.foot.y< -3&&!b?.choice?.068:0)
  if(stamp!==prev){
   if(['key','bolt','open','match','heave','loaded'].includes(at)||u.ride)pulse(steel,.37,.32)
   if(['sample','dip','streak','drain'].includes(at))pulse(drip,at==='drain'?.23:.136,at==='drain'?3.4:1)
   if(at==='ring')alarm.forEach((a,i)=>{
    a.cancelScheduledValues(n)
    for(const d of [.09,.87,1.65])pulse(a,.455-i*.105,.771,d)
   })
   prev=stamp
  }
 }
 return {step,dispose(){for(const n of nodes){n.stop();n.disconnect()}master?.disconnect()}}
}
