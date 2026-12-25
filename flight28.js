// The Ebb Line • High Water
const stops28=['Lantern Garage','The Orison','Kestrel Roof','Holloway Bakehouse','Sump Junction','Northglass','Loft 41','Mercy Annex','The Low Room','Rain Market','Meridian Rail','Studio Nine','Low Bell','Cinder Loop','St. Alden','Nine Locks','Hotel Lucent','Dawn Array']
const uses28=['Taxi repair dock','Art deco hotel','Emergency ward','Bread factory','Rail bridge','Observatory','Garden residences','Medical annex','High-rise lounge','Market arcade','Elevated rail','Broadcast station','Fish auction','Monorail depot','Hospital','Container yard','Airship mooring','Orbital relay']
const vessels28=[...airNames28,'Petrel 29','Kite','Lucent','Daybreak','Solstice S2','Albatross']
const type28=['Quad duct interceptor','Air taxi','Royal airship','Air ambulance','Cargo lifter','Silver airship','Weather balloon','Patrol helicopter','Medevac','Rescue VTOL','Clinic VTOL','Sky yacht','Orbital shuttle','Orbital shuttle','Passenger jet']
const max28=[84,63,37,110,51,42,28,76,69,98,87,72,140,165,118]
const fresh28=()=>({craft:0,light:0,target:0,x:46,z:98,y:79,yaw:.236,visited:0,traces:Array(18).fill(0),foot:null,room:null})
let run28=null
function normalize28(data){
 const d=data.sky28
 if(d===undefined)return
 const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n,position=p=>p&&[p.x,p.z,p.yaw].every(n=>Number.isFinite(n)&&Math.abs(n)<1e8)
 if(!position(d)||!Number.isFinite(d.y)||d.y<0||d.y>650||!valid(d.craft,vessels28.length)||!valid(d.light,3)||!valid(d.target,18)||!valid(d.visited,1<<18)||
 !Array.isArray(d.traces)||d.traces.length!==18||!d.traces.every(n=>valid(n,16))||
 d.foot&&!position(d.foot)||d.room&&(!position(d.room)||!d.foot||!Number.isInteger(d.room.a)||!Number.isInteger(d.room.b)||Math.max(Math.abs(d.room.a),Math.abs(d.room.b))>1e6))throw Error('Invalid High Water save')
}
function frameModel28(i){
 if(i<9)return airframe28(i)
 if(i>=10&&i<13)return fleet24([2,4,5][i-10])
 let pet=i===9?craft19():null
 const root=new T.Group(),o=pet?pet.o:(i===13?s2:hangar[4]).clone()
 if(!pet){
  o.rotation.y=Math.PI/2
  o.traverse(a=>{if(a.name.startsWith('Interior')||a.name.startsWith('NearWall'))a.visible=false})
 }
 root.add(o)
 const box=new T.Box3().setFromObject(root,true),center=box.getCenter(new V()),sz=box.getSize(new V())
 o.position.sub(new V(center.x,box.min.y,center.z))
 let last=0
 function step(t,v){if(pet)pet.update(clamp(t-last,0,.1),v*75,0,0,t,v);last=t}
 return {root,width:sz.x,length:sz.z,height:sz.y,step,dispose(){root.removeFromParent();pet?.dispose()}}
}
function equip28(r,i){
 const v=frameModel28(i)
 if(r.ship){r.ship.root.removeFromParent();r.ship.dispose()}
 r.ship=v;r.d.craft=i
 const d=r.d
 r.sc.add(v.root)
 v.root.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
 r.detached=false;r.span=Math.max(v.width,v.length,v.height*1.6,4)
 r.vel=r.lift=r.bank=r.drift=0;r.orbit=0;r.tilt=0;r.view=0;r.zoom=1
 r.nav=null;r.landing=false
 if(!r.foot&&touch28(r,d.x,d.y,d.z,d.yaw)){
  d.y=419;tip('Wide airframe · moved to the upper flight lane')
 }
}
function touch28(r,x,y,z,yaw){
 const v=r.ship,c=Math.abs(Math.cos(yaw)),a=Math.abs(Math.sin(yaw))
 const w=v.width*.483,l=v.length*.482
 return r.city.hit(x,y,z,c*w+a*l,a*w+c*l,v.height)
}
function engine28(r){
 unlockBus17()
 if(!audioBus17)return {step(){},stop(){},tap(){}}
 const {ctx,master}=audioBus17,amp=ctx.createGain(),g=ctx.createGain(),noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),buf=noise.getChannelData(0)
 for(let j=0;j<buf.length;j++)buf[j]=Math.random()*2-1
 const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),osc=ctx.createOscillator(),buzz=ctx.createOscillator()
 air.buffer=noise;air.loop=true;air.connect(filter);filter.connect(amp);amp.connect(master)
 osc.connect(g);buzz.connect(g);g.connect(master);amp.gain.value=g.gain.value=0
 osc.type='triangle';buzz.type='sine';air.start();osc.start();buzz.start()
 const steps=Array.from({length:3},()=>new Audio(sounds16.step));let j=0
 return {tap(volume){if(s.mute15)return;let a=steps[j++%3];a.volume=volume;a.currentTime=0;a.play().catch(()=>{})},step(){
  const t=ctx.currentTime,mute=s.mute15||document.hidden||r.menu,airborne=!r.foot,v=r.power
  filter.frequency.setTargetAtTime(r.room?158:r.d.light===1?1550:390+600*v,t,.32)
  amp.gain.setTargetAtTime(mute?0:r.room?.024:.044+v*.037,t,.2)
  g.gain.setTargetAtTime(mute||!airborne?0:.024+.036*v,t,.14)
  osc.frequency.setTargetAtTime(40+v*71+r.d.craft*.94,t,.17);buzz.frequency.setTargetAtTime(75+v*137,t,.16)
 },stop(){for(let a of steps)a.pause();osc.stop();buzz.stop();air.stop();g.disconnect();amp.disconnect()}}
}
function start28(){
 if(run28)return
 stop16();finishLine();stopRadio15();tags.hidden=true;modal=true;canExit=false;target=null;keys={}
 const d=s.sky28??=fresh28()
 const r=run28={d,sc:new T.Scene(),inside:new T.Scene(),c:new T.PerspectiveCamera(56,cam.aspect,.083,2000),time:0,age:0,menu:'',owned:new Set(),hit:0,power:0,foot:d.foot,room:null,near:-1,focus:-1,held:{}}
 r.own=o=>{r.owned.add(o);return o}
 r.inside.environment=probe17(96);r.inside.environmentIntensity=.28;r.inside.background=new T.Color(0x17232a)
 r.city=scene28(r);r.city.stream(d.foot?.x??d.x,d.foot?.z??d.z)
 r.lens=lens28(r);r.sound=engine28(r);equip28(r,d.craft)
 if(d.x===46&&d.z===98){r.orbit=.46;r.tilt=.135}
 const keyLight=new T.DirectionalLight(0xffddb3,.83)
 keyLight.position.set(-4,9,5);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024)
 Object.assign(keyLight.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:37})
 keyLight.shadow.camera.updateProjectionMatrix();keyLight.shadow.bias=-.00064;keyLight.shadow.normalBias=.014;r.own(keyLight.shadow);r.inside.add(keyLight)
 r.avatar=openWard18(0,24);r.eli=r.avatar.actor
 r.eli.o.traverse(n=>{if(n.isMesh)n.castShadow=true})
 r.sc.add(r.eli.o,r.eli.shadow)
 if(d.room)open28(r,parcel28(d.room.a,d.room.b),d.room)
 r.pointer=new AbortController()
 const canvas=renderer.domElement,opt={signal:r.pointer.signal}
 canvas.addEventListener('pointerdown',e=>{if(!r.menu){r.drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}},opt)
 canvas.addEventListener('pointermove',e=>{
  if(!r.drag||r.menu)return
  let amount=(e.clientX-r.drag[0])*.006
  if(r.foot){(r.d.room||r.foot).yaw-=amount;r.focus=-1;r.path=null}
  else r.orbit-=amount
  r.tilt=clamp(r.tilt+(e.clientY-r.drag[1])*.005,-.97,1.16);r.drag=[e.clientX,e.clientY]
 },opt)
 canvas.addEventListener('lostpointercapture',()=>r.drag=null,opt)
 canvas.addEventListener('wheel',e=>{if(!r.menu)r.zoom=clamp(r.zoom*Math.exp(e.deltaY*.001),.44,2.35)},opt)
 hud28(r);save()
}
function leave28(){
 const r=run28
 if(!r)return
 r.sound.stop();r.pointer.abort();r.room?.dispose();r.ship.dispose();r.city.dispose()
 r.eli.mix.stopAllAction();for(let item of r.avatar.owned)item.dispose()
 for(let v of r.owned)v.dispose()
 r.owned.clear();r.sc.clear();r.inside.clear();run28=null
 keys={};acts=[];tags.hidden=false;save();intro()
}
function arrive28(r,p){
 const d=r.d
 d.x=p.x;d.z=p.z+54;d.y=.08;d.yaw=0
 r.nav=null;r.vel=r.drift=r.lift=r.bank=0;r.landing=false;r.orbit=r.tilt=0;r.zoom=1
}
function preview28(r,index){
 const p=site28(index),d=r.d
 r.menu='';keys={};d.target=index
 r.city.stream(p.x,p.z)
 let h=r.city.display.get(index).height
 d.x=p.x+42;d.z=p.z+93;d.yaw=.425;d.y=clamp(h*.76+6,28,267)
 if(touch28(r,d.x,d.y,d.z,d.yaw)){
  d.x=p.x+12;d.z=p.z+55;d.yaw=.19;d.y=Math.max(h+9,d.y)
 }
 r.nav=null;r.landing=false;r.orbit=0;r.tilt=.04;r.vel=r.lift=r.drift=r.bank=0;r.zoom=1;r.view=0
 hud28(r);save()
}
function auto28(r,p){
 const d=r.d
 r.menu='';keys={};r.landing=false;r.orbit=r.tilt=0;r.zoom=1;r.view=0
 if(p.id>=0)d.target=p.id
 const dx=p.x-d.x,dz=p.z+54-d.z,dist=Math.hypot(dx,dz),a=dist<.01?0:Math.atan2(-dx,-dz)
 let top=Math.max(d.y,18),x=d.x,z=d.z
 // Search for a clear crossing altitude, starting at the current flight level.
 // With very distant addresses, use the clear air layer over the tallest antenna.
 if(dist>1800)top=Math.max(top,411)
 else for(;top<411;top+=21){
  let blocked=false
  for(let n=0;n<=Math.ceil(dist/3);n++){
   const u=n/Math.max(1,Math.ceil(dist/3))
   if(touch28(r,x+u*dx,top,z+u*dz,a)){blocked=true;break}
  }
  if(!blocked)break
 }
 r.nav={p,top,a,start:[x,d.y,z,d.yaw],phase:0,t:0,dist}
 r.vel=r.lift=r.bank=r.drift=0;hud28(r)
}
function pilot28(r,dt){
 const d=r.d,n=r.nav,{p,start:[x,y,z,b],a,dist,top}=n
 const duration=[clamp((top-y)/52,.6,4.2),clamp(dist/84,1,14),clamp(top/42,1.6,6.1)][n.phase]
 n.t=clamp(n.t+dt/duration,0,1)
 let f=n.t*n.t*(3-2*n.t)
 let X=d.x,Y=d.y,Z=d.z,Yaw=d.yaw
 if(n.phase===0){d.y=y+(top-y)*f;d.yaw=b+turn17(a-b)*T.MathUtils.smoothstep(f,.69,1)}
 else if(n.phase===1){d.x=x+(p.x-x)*f;d.z=z+(p.z+54-z)*f;d.yaw=a+turn17(-a)*T.MathUtils.smoothstep(f,.71,1)}
 else {d.y=top+(.08-top)*f;d.yaw=0}
 const stride=Math.max(1,Math.ceil(Math.hypot(d.x-X,d.z-Z,d.y-Y)/1.5))
 for(let j=1;j<=stride;j++){
  const a=j/stride
  if(touch28(r,X+(d.x-X)*a,Y+(d.y-Y)*a,Z+(d.z-Z)*a,Yaw+turn17(d.yaw-Yaw)*a)){
   d.x=X;d.y=Y;d.z=Z;d.yaw=Yaw;r.nav=null;r.vel=r.lift=0
   bump28(r);tip('Path blocked · steer clear, then re-engage the pilot');hud28(r);return
  }
 }
 r.vel=Math.hypot(d.x-X,d.z-Z)/Math.max(dt,.0001);r.lift=(d.y-Y)/Math.max(dt,.0001)
 if(n.t>=1){
  n.phase++;n.t=0
  if(n.phase===3){
   arrive28(r,p);walk28(r);if(r.foot)go28(r,-2,p)
  }
 }
}
function bump28(r){
 if(r.hit<.07){r.sound.tap(.8);tip('Proximity brake · E to climb clear')}
 r.hit=.8
}
function fly28(r,dt){
 const d=r.d,k=keys,turn=+(k.a||k.arrowleft||false)-+(k.d||k.arrowright||false),side=+(k.x||false)-+(k.z||false)
 const climb=+(k.e||false)-+(k.q||false),throttle=+(k.w||k.arrowup||false)-+(k.s||k.arrowdown||false)
 if(turn||throttle)r.orbit=T.MathUtils.damp(r.orbit,0,3.5,dt)
 if(turn||side||climb||throttle||k[' ']){
  if(r.nav||r.landing){r.nav=null;r.landing=false;r.lift=r.vel=0;hud28(r)}
 }
 if(r.nav)return pilot28(r,dt)
 let v=max28[d.craft]*(k.shift?1.68:1),drag=k[' ']?9:throttle?1.51:2.25
 const damp=T.MathUtils.damp
 r.vel=damp(r.vel,throttle*v*(throttle<0?.5:1),drag,dt)
 r.drift=damp(r.drift,side*v*.45,3.6,dt)
 r.lift=damp(r.lift,r.landing?-clamp(d.y*1.7,1.9,62):climb*(k.shift?72:31),4.25,dt)
 r.bank=damp(r.bank,turn*.27-side*.15,4,dt)
 const steps=Math.max(1,Math.ceil((Math.abs(r.vel)+Math.abs(r.drift)+Math.abs(r.lift)+21)*dt/.56))
 for(let i=0;i<steps;i++){
  const h=dt/steps,yaw=d.yaw+h*turn*(r.span>21?.82:1.43),y=clamp(d.y+h*r.lift,.08,635)
  if(!touch28(r,d.x,y,d.z,d.yaw))d.y=y
  else {r.lift=0;if(r.landing){r.landing=false;hud28(r)}bump28(r)}
  if(!touch28(r,d.x,d.y,d.z,yaw))d.yaw=yaw
  const x=d.x+h*(-r.vel*Math.sin(d.yaw)+r.drift*Math.cos(d.yaw)),z=d.z+h*(-r.vel*Math.cos(d.yaw)-r.drift*Math.sin(d.yaw))
  if(!touch28(r,x,d.y,z,d.yaw)){d.x=x;d.z=z}
  else{r.vel*=-.19;r.drift*=-.19;bump28(r)}
 }
 if(r.landing&&d.y<.1){r.landing=false;walk28(r)}
}

function nearestDoor28(x,z){
 return near28(x,z-21.7)
}
function name28(p){return p.id<0?p.code+' / '+uses28[p.kind]:stops28[p.id]}
function wall28(r,x,z,pad=.31){
 if(r.room){
  const b=r.room
  if(Math.abs(x)>b.width/2-pad||Math.abs(z)>b.depth/2-pad)return true
  return b.walls.some(([X,Z,w,d])=>Math.abs(x-X)<w+pad&&Math.abs(z-Z)<d+pad)
 }
 const d=r.d,v=r.ship,c=Math.cos(d.yaw),a=Math.sin(d.yaw),dx=x-d.x,dz=z-d.z
 return r.city.hit(x,.05,z,pad,pad,1.83)||(Math.abs(c*dx-a*dz)<v.width/2+pad&&Math.abs(a*dx+c*dz)<v.length/2+pad)
}
function walk28(r){
 const d=r.d
 if(r.foot)return
 if(d.y>.14){
  r.landing=true;r.nav=null;r.vel=r.drift=0;r.lift=Math.min(r.lift,0);hud28(r);return
 }
 const seat=seat28(r)
 if(!seat){tip('No clearance · climb and choose open ground');return}
 r.foot=d.foot={x:seat[0],z:seat[1],yaw:d.yaw}
 r.focus=-1;r.view=0;r.zoom=1;r.tilt=0;r.near=-1;r.vel=r.lift=r.bank=r.drift=0;r.nav=null
 r.eli.o.rotation.y=d.yaw+Math.PI
 hud28(r);save()
}
function seat28(r){
 const d=r.d,v=r.ship,c=Math.cos(d.yaw),a=Math.sin(d.yaw)
 for(let [u,j] of [[v.width/2+1.31,0],[-v.width/2-1.31,0],[0,-v.length/2-1.52],[0,v.length/2+1.52]]){
  let x=d.x+c*u+a*j,z=d.z-a*u+c*j
  if(!wall28(r,x,z))return [x,z]
 }
}
function board28(r){
 if(r.room)exit28(r)
 r.foot=r.d.foot=null;r.path=null;r.view=0;r.tilt=r.orbit=0;r.zoom=1;r.focus=-1;r.menu=''
 r.city.stream(r.d.x,r.d.z);keys={};hud28(r);save()
}
function open28(r,p,restore=null){
 if(r.room||!r.foot)return
 let b=r.room=inside28(p.kind)
 r.address=p;r.inside.add(b.root,r.eli.o,r.eli.shadow)
 r.d.room=restore||{a:p.a,b:p.b,x:b.spawn[0],z:b.spawn[1],yaw:0}
 if(p.id>=0){r.d.visited|=1<<p.id;r.d.target=p.id}
 r.c.near=.036;r.c.far=115;r.c.updateProjectionMatrix()
 r.view=0;r.tilt=0;r.zoom=1;r.near=r.focus=-1;r.path=null;r.menu='';keys={}
 r.eli.o.rotation.y=r.d.room.yaw+Math.PI
 hud28(r);save()
}
function exit28(r){
 r.sc.add(r.eli.o,r.eli.shadow)
 r.room.dispose();r.room=r.d.room=null
 r.c.near=.083;r.c.far=2000;r.c.updateProjectionMatrix()
 r.focus=r.near=-1;r.view=0;r.tilt=0;r.zoom=1;r.path=null;r.foot.yaw=Math.PI;r.eli.o.rotation.y=0
 keys={};hud28(r);save()
}
function check28(r,j){
 const spot=r.room.spots[j],d=r.d.room
 d.yaw=Math.atan2(d.x-spot.lookX,d.z-spot.lookZ)
 r.focus=j;r.tilt=0;r.zoom=1;r.path=null
 if(r.address.id>=0)r.d.traces[r.address.id]|=1<<j
 r.sound.tap(.45);hud28(r);save()
}
function go28(r,j,p){
 // -3 seat, -2 entrance, -1 lift. Prop positions are clear walkable locations.
 const q=r.d.room||r.foot
 let x,z
 if(j===-3){
  if(Math.hypot(r.d.x-q.x,r.d.z-q.z)>160)return board28(r)
  let seat=seat28(r)
  if(!seat)return board28(r)
  ;[x,z]=seat
 }else if(j===-2){x=p.x;z=p.z+21.84}
 else if(j===-1)[x,z]=r.room.spawn
 else ({x,z}=r.room.spots[j])
 const nodes=plan27({x:q.x,z:q.z,block28:(x,z)=>wall28(r,x,z)},x,z)
 if(!nodes.length){tip('Path blocked · move clear and try again');return}
 r.focus=-1;r.path={j,nodes,p};r.tilt=0;hud28(r)
}
function footstep28(r,dt){
 const q=r.d.room||r.foot,k=keys
 const turn=+(k.arrowleft||k.z||false)-+(k.arrowright||k.x||false)
 const forward=+(k.w||k.arrowup||false)-+(k.s||k.arrowdown||false)
 const side=+(k.d||false)-+(k.a||false)
 if((turn||forward||side)&&(r.path||r.focus>=0)){r.path=null;r.focus=-1;hud28(r)}
 q.yaw+=turn*dt*2.1
 const len=Math.max(1,Math.hypot(side,forward)),spd=r.path?r.room?2.8:5.6:k.shift?5.9:2.56
 let dx=(Math.cos(q.yaw)*side-Math.sin(q.yaw)*forward)*spd*dt/len,dz=(-Math.cos(q.yaw)*forward-Math.sin(q.yaw)*side)*spd*dt/len
 let prevX=q.x,prevZ=q.z
 if(r.path){
  let path=r.path,[x,z]=path.nodes[0],d=Math.hypot(x-q.x,z-q.z),f=d>.001?Math.min(1,dt*spd/d):1
  dx=(x-q.x)*f;dz=(z-q.z)*f
  if(d>.15)q.yaw+=turn17(Math.atan2(-dx,-dz)-q.yaw)*(1-Math.exp(-dt*6))
  q.x+=dx;q.z+=dz
  if(f===1){
   path.nodes.shift()
   if(!path.nodes.length){
    r.path=null
    if(path.j===-3)return board28(r)
    if(path.j===-2)return open28(r,path.p)
    if(path.j===-1)return exit28(r)
    check28(r,path.j)
   }
  }
 }else{
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)*8))
  for(let i=0;i<n;i++){
   if(!wall28(r,q.x+dx/n,q.z))q.x+=dx/n
   if(!wall28(r,q.x,q.z+dz/n))q.z+=dz/n
  }
 }
 const distance=Math.hypot(q.x-prevX,q.z-prevZ),a=r.eli
 if(distance>.001){
  a.o.rotation.y+=turn17(Math.atan2(dx,dz)-a.o.rotation.y)*(1-Math.exp(-dt*13))
  r.stride=(r.stride||0)+distance
  if(r.stride>(spd>4?1.27:.82)){r.sound.tap(.47);r.stride=0}
 }
 a.o.position.set(q.x,.025,q.z);a.shadow.position.set(q.x,.018,q.z)
 pose22(a,distance<.001?'Idle':spd>4?'Run':'Walk',dt,{virtual:{x:q.x,z:q.z},offset:0})
 if(r.room){
  let n=r.room.spots.findIndex(p=>Math.hypot(q.x-p.x,q.z-p.z)<1.48)
  if(r.near!==n){r.near=n;hud28(r)}
 }else{
  let p=nearestDoor28(q.x,q.z),n=p.a+':'+p.b
  if(r.near!==n){r.near=n;hud28(r)}
 }
}
function follow28(r,dt){
 const d=r.d,p=r.d.room||r.foot||d,c=r.c,foot=!!r.foot,v=r.ship
 const high=foot?1.55:d.y+v.height*.52
 const base=new V(p.x,high,p.z)
 if(!r.room){
  r.city.stream(p.x,p.z)
  v.root.position.set(d.x,d.y+(d.y>.5?.055*Math.sin(r.time*1.73):0),d.z)
  v.root.rotation.set(clamp((r.lift*.026-r.vel*.009)*.17,-.155,.155),d.yaw,r.bank,'YXZ')
  if(d.y<1){v.root.rotation.x*=d.y;v.root.rotation.z*=d.y}
  v.step(r.time,foot?0:r.power)
 }
 r.eli.o.visible=foot;r.eli.shadow.visible=foot
 let view=r.view
 const target=base.clone()
 let yaw=p.yaw+(foot?0:r.orbit),tilt=r.tilt
 let back=Math.max(4.5,r.span*1.97)*r.zoom
 let fov=56
 v.root.visible=true
 if(foot){
  fov=r.room?67:63;back=(r.room?2.55:3.72)*r.zoom
  tilt+=r.room?.17:.055
  if(view===1){back=0;r.eli.o.visible=false;target.y+=.06}
  if(r.focus>=0&&r.room){
   r.room.step(r.time,r.focus)
   let j=r.room.spots[r.focus]
   c.position.set(p.x,1.57,p.z);target.set(j.lookX,j.lookY,j.lookZ)
   c.lookAt(target);r.eli.o.visible=false;c.fov=clamp(47*r.zoom,28,81);c.updateProjectionMatrix()
   return
  }
 }else{
  tilt+=.226
  if(view===1){yaw+=1.085;tilt-=.086;back*=1.08;fov=47}
  if(view===2){v.root.visible=false;back=0;fov=78;tilt-=.16}
  if(view===3){yaw-=2.62;tilt-=.18;fov=45}
 }
 const a=clamp(tilt,-1.22,1.42)
 const axis=new V(Math.sin(yaw)*Math.cos(a),Math.sin(a),Math.cos(yaw)*Math.cos(a))
 let len=back
 if(back){
  for(let l=.14;l<=back;l+=foot?.08:.46){
   const x=base.x+axis.x*l,z=base.z+axis.z*l,y=base.y+axis.y*l
   if(y<.23|| (r.room?wall28(r,x,z,.12):r.city.hit(x,y,z,.22,.22,.25))){len=Math.max(.01,l-.24);break}
  }
  if(!foot&&len<r.span*.49)v.root.visible=false
  if(foot&&len<.76)r.eli.o.visible=false
 }
 c.position.copy(base).addScaledVector(axis,len)
 target.addScaledVector(axis,-1)
 if(!foot&&view===0)target.y+=.143*len
 if(foot&&back>0)target.y-=.16
 c.lookAt(target)
 if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
 if(!r.room)r.city.update(base,r.time,dt)
 else r.room.step(r.time,r.focus)
}
function tick28(r,dt){
 if(r.menu){r.sound.step();return}
 r.time+=dt;r.age+=dt;r.hit=Math.max(0,r.hit-dt*2.4)
 if(r.foot)footstep28(r,dt)
 else fly28(r,dt)
 r.power=r.foot?0:clamp(.12+Math.abs(r.vel)/max28[r.d.craft]*.75+Math.abs(r.lift)/72,0,1)
 r.sound.step();follow28(r,dt);readout28(r)
 if(r.age>2.5){save();r.age=0}
}
function frame28(dt){
 const r=run28
 tick28(r,dt)
 if(!r.menu||r.redraw){r.lens();r.redraw=false}
}

// A reproducible camera mark at each real address. The same manual controls,
// collision tests and scene update continue to run after the cut.
const views28=[
  [0,1,116,6,119],[0,1,113,11,127],[3,1,110,8,119],[4,1,122,11,138],
  [1,1,103,17,105],[7,2,117,7,108],[1,1,115,6,120],[8,1,114,10,129],
  [5,0,120,15,156],[0,1,118,18,122],[1,1,110,19,121],[6,2,113,8,158],
  [4,2,114,15,132],[1,0,113,15,117],[8,1,115,12,130],[4,2,109,15,132],
  [2,0,158,5,126],[12,1,112,8,154]
 ]
function reference28(r,i){
 const [ship,light,orbit,tilt,zoom]=views28[i]
 const d=r.d,a=site28(i)
 equip28(r,ship);preview28(r,i)
 const h=r.city.display.get(i).height
 d.x=a.x-6;d.z=a.z+60;d.y=h*.76+3;d.yaw=-.92
 if(i===16){d.y=h*.72;d.z=a.z+50;d.x=a.x+22;d.yaw=-.74}
 if(i===4){d.y=42;d.yaw=-.7}
 if(i===2)d.y=h*.86+6
 if(i===5)d.y=h*.82
 if(touch28(r,d.x,d.y,d.z,d.yaw)){d.z=a.z+54;d.y=h+20}
 r.orbit=orbit/100;r.tilt=tilt/100;r.zoom=zoom/100
 r.city.climate(d.light=light);hud28(r);save()
}
