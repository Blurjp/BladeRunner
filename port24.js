// One route, with optional side jobs that can be returned after disembarking.
import frames24 from './plates24.json'
import workers24 from './people24.json'
import pages24 from './data24.json'
import radio24 from './returns24.json'
const art24=i=>frames24[i],portInfo24=i=>pages24.watch[i*3],file24=j=>pages24.watch[1+Math.floor(j/2)*3+j%2]
let port24=null
const two24=i=>String(i+1).padStart(2,'0')
const nums24=(n,x)=>Array(n).fill(x)
const full24=()=>({at:0,reached:0,heard:0,known:0,tools:0,trust:0,cases:nums24(6,-1),runs:nums24(6,-1),jobs:nums24(12,0),end:-1,started:false})
const endReady24=d=>d.reached===5&&d.runs[5]>=0
const total24=(a,v)=>a.filter(n=>n===v).length
function normalize24(v){
 const d=v.route24
 if(d===undefined)return
 function ok(x){if(!x)throw Error('Invalid night route')}
 const val=(n,m,a=0)=>Number.isInteger(n)&&n>=a&&n<=m
 ok(d&&typeof d.started==='boolean'&&val(d.at,5)&&val(d.reached,5)&&d.at<=d.reached)
 for(const k of ['heard','known','tools','trust'])ok(val(d[k],4095))
 ok(!(d.known&~d.tools)&&!(d.known&~d.heard)&&!(d.trust&~d.heard))
 ok(Array.isArray(d.cases)&&d.cases.length===6&&Array.isArray(d.runs)&&d.runs.length===6)
 for(let i=0;i<6;i++){
  ok(val(d.cases[i],1,-1)&&val(d.runs[i],6,-1))
  if(i<d.reached)ok(d.runs[i]>=0)
  if(i>d.reached)ok(d.cases[i]<0)
  if(i===d.reached&&i<5)ok(d.runs[i]<0)
  if(d.runs[i]>=0)ok(d.cases[i]!==-1)
  if(d.cases[i]>=0)ok(((d.known>>(i*2))&3)===3)
 }
 ok(Array.isArray(d.jobs)&&d.jobs.length===12&&d.jobs.every((n,i)=>val(n,3)&&(!n||i<d.reached*2+2)))
 ok(val(d.end,2,-1)&&(d.end===-1||endReady24(d)))
 if(d.end===2)ok(total24(d.jobs,3)>=6)
}
function door24(){
 return '<div class="launch24">'+btn('<small>New route &nbsp; / &nbsp; '+(s.route24?'Continue':'South Port')+'</small><b>Night Freight</b>',()=>enter24(),'start24')+
 btn('<small>Free runs</small><b>Motor pool</b>',()=>enter24(true),'garage24')+'</div>'
}
function halt24(r){
 if(r.voice){r.voice.pause();r.voice=null}
 r.track=null;r.speaker=-1;r.done=null
}
function clear24(r){
 halt24(r)
 for(const q of r.drop)q.dispose()
 for(const b of r.people){
  b.actor.mix.stopAllAction();b.actor.mix.uncacheRoot(b.actor.o)
  for(const o of b.owned)o.dispose()
 }
 for(const o of r.owned)o.dispose()
 r.sc.clear();renderer.renderLists.dispose()
 r.owned=new Set();r.drop=[];r.people=[];r.road=null;r.home=null;r.token=null
 keys={};r.drag=null;r.hidden=false;r.auto=-1;r.near=-1
}
function leave24(){
 const r=port24
 if(!r)return
 clear24(r);r.sfx.stop();port24=null;keys={};acts=[];tags.hidden=false;save();intro()
}
function enter24(free=false){
 if(port24)return
 if(sky19)skyExit19()
 stop16();finishLine();stopRadio15();tags.hidden=true;modal=true;canExit=false;target=null
 const d=s.route24??=full24(),r=port24={d,free,people:[],drop:[],owned:new Set(),time:0,z:3.8,sc:new T.Scene(),c:new T.PerspectiveCamera(58,cam.aspect,.035,320),look:new T.Vector3(),near:-1,auto:-1}
 r.own=x=>{r.owned.add(x);return x}
 r.sfx=audio23(r)
 if(free)return dock24(0,false)
 house24(d.at)
 if(!d.started){
  d.started=true;save()
  const f=s.windows23
  say24([[20,radio24[f&&f.end>=0?(f.breach||f.oath==='seal'&&f.end===1?2:1):0]]],()=>brief24())
 }else if(d.cases[d.at]<0)brief24()
}
function house24(k){
 const r=port24,d=r.d
 clear24(r);r.free=false;d.at=k;r.k=k;r.x=0;r.z=3.55;r.yaw=0;r.tilt=0;r.pace=0
 r.mode='walk';r.drag=null;r.inspect=0;r.spin=0
 const sc=r.sc
 sc.environment=probe17(96);sc.environmentIntensity=.22;sc.background=new T.Color(0x07121c);sc.fog=null
 r.home=stations24(k)
 sc.add(r.home.root);r.drop.push(r.home)
 r.home.root.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
 const key=new T.SpotLight(0xffd7ac,14,10,1.16,.79,1.75)
 key.position.set(.21,3.14,-.62);key.target.position.set(0,1,-1.7)
 key.castShadow=true;key.shadow.normalBias=.009;key.shadow.bias=-.0003;key.shadow.mapSize.set(1024,1024)
 sc.add(key,key.target);r.own(key.shadow)
 r.fill=new T.PointLight(0xffdeba,.82,3.8);sc.add(r.fill)
 r.items=[];r.open=[0,0]
 for(let m=0;m<2;m++){
  const j=2*k+m,item=relics24(j),stand=stand24(j)
  stand.root.position.set(m?1.15:-1.15,0,.3)
  item.root.position.copy(stand.root.position);item.root.position.y=.883
  sc.add(stand.root,item.root);r.items.push(item);r.drop.push(item,stand)
 }
 for(let m=0;m<3;m++){
  const j=2*k+m,b=openWard18(k,m<2?slots24[j]:24),a=b.actor
  if(m<2)cast24(r,a,j)
  a.o.position.set(m===2?0:m?1.06:-1.06,.017,m===2?r.z:-2.49)
  a.o.rotation.y=m===2?Math.PI:m?-.46:.46
  a.shadow.position.set(a.o.position.x,.014,a.o.position.z)
  a.o.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  r.people.push(b);sc.add(a.o,a.shadow)
 }
 const mat=(c,emit=false)=>r.own(emit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.36,metalness:.5}))
 const base=r.own(new T.BoxGeometry())
 const box=(x,y,z,w,h,q,c,l=false)=>{
  const o=new T.Mesh(base,mat(c,l));o.scale.set(w,h,q);o.position.set(x,y,z);sc.add(o);return o}
 box(0,.5,-4.89,.87,1,.45,0x173441);box(0,.98,-4.88,.93,.12,.57,0x994726)
 box(0,1.31,-4.87,1.08,.56,.093,0x172025)
 box(0,.88,-4.648,.77,.021,.019,0x9ffdf3,true)
 const o=lightbox(0,1.31,-4.817,1.02,.496,[portInfo24(k)[2].toUpperCase(),'BOARD  /  05'],'#ffd9a0','#07141e')
 sc.add(o);r.own(o.geometry);r.own(o.material);if(o.material.map)r.own(o.material.map)
 r.paint=optics23(r)
 r.ready=Promise.all([r.home.ready,...r.people.slice(0,2).map(b=>b.actor.ready21)])
 back24()
}
const marks24=[[-.46,-1.78],[.46,-1.78],[-.42,.86],[.42,.86],[0,-3.94]]
function back24(){
 const r=port24;halt24(r);r.mode='walk';r.hidden=false;r.drag=null;r.spin=0;r.auto=-1;r.near=-1;r.shot='';keys={};save();walkHud24()
}
function steer24(n){
 const r=port24
 if(r.mode!=='walk')back24()
 r.auto=n;r.hidden=false;walkHud24()
}
function advance24(r,dt){
 const m=marks24[r.auto],strafe=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),forward=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown))
 const turn=Number(!!keys.c)-Number(!!keys.z)
 if(m&&(forward||strafe||turn)){r.auto=-1;walkHud24()}
 let vx,vz,arrived=-1
 if(r.auto!==-1){
  vx=m[0]-r.x;vz=m[1]-r.z
  const l=Math.hypot(vx,vz)
  if(l<.085){arrived=r.auto;r.auto=-1;vx=vz=0}
  else{vx/=l;vz/=l;r.yaw+=turn17(Math.atan2(vx,-vz)-r.yaw)*Math.min(1,dt*7)}
 }else{
  r.yaw=turn17(r.yaw+turn*dt*2.5)
  const sn=Math.sin(r.yaw),cs=Math.cos(r.yaw),l=Math.max(1,Math.hypot(strafe,forward))
  vx=(sn*forward+cs*strafe)/l;vz=(sn*strafe-cs*forward)/l
 }
 const vs=dt*(keys.shift?3.95:2.48)
 const prevX=r.x,prevZ=r.z
 r.z=clamp(r.z+vz*vs,-4.24,4.8)
 // NPCs and plinths occupy the two side strips. Keep a clear path through the aisle.
 const width=Math.min(1.27,.51+Math.max(0,Math.abs(r.z-.3)-.58)*.94,.51+Math.max(0,Math.abs(r.z+2.49)-.58)*.94)
 r.x=clamp(r.x+vx*vs,-width,width)
 const dist=Math.hypot(prevX-r.x,prevZ-r.z)
 r.pace=dist/Math.max(dt,.001)
 if(arrived>=0){open24(arrived);return}
 let best=1.14,near=-1
 for(let j=0;j<5;j++){
  const [x,z]=marks24[j],l=Math.hypot(r.x-x,r.z-z)
  if(l<best){best=l;near=j}
 }
 if(near!==r.near){r.near=near;walkHud24()}
}
function updateHouse24(r,dt){
 if(r.mode==='walk')advance24(r,dt)
 if(!r.home)return
 const t=r.time
 r.home.step(t,r.k===1?.83:r.k===4||r.k===5?.35:0)
 const n=r.focus,inspect=r.mode==='inspect'||r.mode==='token',talk=r.mode==='line'&&r.speaker>=30&&r.speaker<=41,face=talk?r.speaker-30-r.k*2:r.mode==='talk'?n:-1
 const voice=r.voice&&!r.voice.paused?r.voice.currentTime:r.elapsed
 for(let j=0;j<3;j++){
  const a=r.people[j].actor,o=a.o,hero=j===2,moving=hero&&r.mode==='walk'&&r.pace>.1
  if(hero){
   o.position.set(r.x,.017,r.z);o.visible=r.mode==='walk'
   o.rotation.y=Math.PI-r.yaw;a.shadow.position.set(r.x,.016,r.z);a.shadow.visible=o.visible
  }else{
   const watching=face!==-1&&face!==j
   const goal=watching?(j?-1.37:1.37):(j?-.4:.4)
   o.rotation.y+=turn17(goal-o.rotation.y)*Math.min(1,dt*4)
  }
  const mouth=face===j&&talk&&r.track?mouth19(r.track,voice):silent
  const focus=hero?null:face!==-1&&face!==j?r.people[1-j].actor.o.position:r.people[2].actor.o.position
  pose22(a,moving?keys.shift?'Run':'Walk':face===j&&talk?'Talk':'Idle',dt,{look:focus?{x:focus.x,y:1.57,z:focus.z}:null,speech:mouth.open,offset:j*.7})
  if(!hero){
   a.garment(dt,o.rotation.y,0,mouth)
   const rig=pose17.get(o)
   if(rig){rig.bones.head.rotateZ(.032*Math.sin(.78*t+3*j));rig.bones.head.rotateX(.03*Math.sin(t*4)*(face===j?1:.2))}
   const q=r.items[j]
   r.open[j]+=((r.d.tools>>(r.k*2+j)&1)-r.open[j])*Math.min(1,dt*4.7)
   q.root.rotation.y=inspect&&n===j+2?r.spin:.05*(j?1:-1)
   q.step(t,r.open[j])
  }
 }
 const c=r.c,p=c.position,l=r.look
 c.clearViewOffset();c.aspect=cam.aspect;c.fov=55
 r.fill.intensity=.93
 if(inspect){
  const a=r.mode==='token'?r.token:r.items[n-2],o=a.root.position
  if(r.mode==='token'){a.root.rotation.y=r.spin;r.u=(r.u||0)+((r.unfold?1:0)-(r.u||0))*Math.min(1,dt*6);a.step(t,r.u)}
  l.set(o.x,o.y+a.height*.465,o.z)
  p.copy(l).add(new T.Vector3(-Math.sign(l.x)*.275,.24,.80));c.fov=42
  r.fill.position.set(l.x*.58,l.y+.44,l.z+.54);r.fill.intensity=2.25
 }else if(face>=0&&face<2){
  const a=r.people[face].actor,o=a.o.position,sign=face===0?1:-1
  l.set(o.x,1.55*a.height,o.z)
  p.set(o.x+sign*.66,1.58,o.z+1.43)
  c.fov=talk?31.4:37
  r.fill.position.set(o.x+sign*.48,1.96,o.z+.78);r.fill.intensity=.69
 }else if(r.mode==='walk'){
  const sn=Math.sin(r.yaw),cs=Math.cos(r.yaw)
  let v=2.28
  while(v>.05&&(Math.abs(r.x-sn*v+cs*.28)>1.54||r.z+cs*v+sn*.28>5.43||r.z+cs*v+sn*.28< -4.47))v-=.056
  p.set(r.x-sn*v+cs*.28,1.74+r.tilt+Math.min(1,v)*.15,r.z+cs*v+sn*.28)
  l.set(r.x+sn*2.3+cs*.25,1.24-r.tilt*.56,r.z-cs*2.3+sn*.25);c.fov=66
  const a=r.people[2].actor
  a.o.visible=a.shadow.visible=v>.78
  r.fill.position.set(r.x,2.14,r.z+.03)
 }else{
  p.set(.06*Math.sin(t*.45),1.63,4.22);l.set(0,1.34,-2.46);c.fov=55;r.fill.position.set(0,2,.91)
 }
 if(cam.aspect>1.23&&(inspect||r.mode==='talk'))c.setViewOffset(innerWidth,innerHeight,innerWidth*.162,0,innerWidth,innerHeight)
 c.lookAt(l);c.updateProjectionMatrix()
}
