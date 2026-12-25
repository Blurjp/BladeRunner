// The street remains allocated at its berth. All indoor render resources are local.
const spots26=[[-.92,-1.28],[.92,-1.28],[-1.15,1.98],[1.15,1.98],[0,-3.93],[0,5.1]]
const offLimits26=(x,z,m=0)=>Math.abs(x)>2.65-m||Math.abs(z)>5.31-m||
 (Math.abs(z-1.04)<.65+m&&Math.abs(Math.abs(x)-1.6)<.78+m)||
 (Math.hypot(Math.abs(x)-1.44,z+2.06)<.64+m)||
 (Math.abs(z+4.97)<.72+m&&Math.abs(x)<1.55+m)
function path26(start,goal){
 // Grid in decimetres with line-of-sight smoothing, including narrow outside aisles.
 const safe=(a,b)=>{
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.047)
  for(let j=1;j<=n;j++)if(offLimits26(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n))return false
  return true
 }
 if(safe(start,goal))return [goal]
 const cells=[],seen=new Set(),moves=[[1,0],[-1,0],[0,-1],[0,1]]
 const put=(x,z,p)=>{
  const id=x+80*z
  if(seen.has(id)||offLimits26(x/10,z/10,.016))return
  const at=[x/10,z/10]
  if(!safe(p?.at??start,at))return
  seen.add(id);cells.push({x,z,p,at})
 }
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)put(Math.round(start[0]*10)+i,Math.round(start[1]*10)+j,null)
 for(let n=0;n<cells.length;n++){
  const q=cells[n]
  if(Math.hypot(q.at[0]-goal[0],q.at[1]-goal[1])<1&&safe(q.at,goal)){
   const full=[goal]
   for(let v=q;v;v=v.p)full.unshift(v.at)
   const result=[];let a=start
   for(let i=0;i<full.length;i++){
    while(i+1<full.length&&safe(a,full[i+1]))i++
    a=full[i];result.push(a)
   }
   return result
  }
  for(const [x,z] of moves)put(q.x+x,q.z+z,q)
 }
 return []
}
function tally26(q){
 const m=stop26(q.i),cv=document.createElement('canvas');cv.width=512;cv.height=260
 const g=cv.getContext('2d'),paper=q.own(new T.CanvasTexture(cv))
 paper.colorSpace=T.SRGBColorSpace;paper.anisotropy=6
 const mesh=new T.Mesh(q.own(new T.PlaneGeometry(.345,.175)),q.own(new T.MeshStandardMaterial({map:paper,roughness:.8,side:T.DoubleSide})))
 mesh.position.set(-1.6,1.025,1.246)
 q.sc.add(mesh)
 g.fillStyle='#e7ca99';g.fillRect(0,0,512,260);g.strokeStyle='#77361c';g.lineWidth=4;g.strokeRect(12,12,488,236)
 g.fillStyle='#1c2927';g.font='bold 23px monospace';g.fillText('CARILLON   /   CLAIM '+two24(q.i),36,54)
 g.fillRect(34,76,445,2)
 for(let n=0;n<m.code[1];n++){g.beginPath();g.arc(67+61*n,130,20,0,Math.PI*2);g.fill()}
 g.font='22px monospace';g.fillText('CENTER   /   COUNT THE CUTS',36,217)
 for(let j=0;j<34;j++){const x=340+j*4;if(j%3)g.fillRect(x,99+(j%5),1+j%3,57-j%6)}
 return mesh
}
function enterStop26(i){
 const r=port24,a=file26()
 if(!r?.open25||i<0||i>=found26(a)||nearStop26(r)!==i)return
 halt24(r);r.open25.setPilot(false);r.road.paused=true
 dropSite26(r)
 const m=stop26(i),owned=new Set(),sc=new T.Scene()
 const q=r.site26={i,sc,c:new T.PerspectiveCamera(60,cam.aspect,.035,320),look:new T.Vector3(),time:r.time,owned,own:o=>{owned.add(o);return o},
  x:0,z:3.88,yaw:0,tilt:0,face:Math.PI,path:[],goal:-1,near:-1,pace:0,foot:0,
  mode:'walk',people:[],ready:r.ready,paint:r.paint,focus:-1,open:0,tag:null,reveal:bit26(a.tags,i),sets:venue26(i),machine:instrument26(i),
  prop:m.thing[0]==='token'?token24(m.thing[1]):relics24(m.thing[1])}
 sc.environment=probe17(96);sc.environmentIntensity=.27
 sc.background=new T.Color(0x07131e)
 q.prop.root.position.set(-1.6,.884,1.04);q.machine.root.position.set(1.6,.884,1.04)
 sc.add(q.sets.root,q.machine.root,q.prop.root)
 q.tag=tally26(q)
 const key=new T.SpotLight(0xffd9bc,14,9,1.19,.7,1.82)
 key.position.set(-.65,3.28,-.35);key.target.position.set(0,1.24,-2.08)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.009;key.shadow.bias=-.0003
 q.own(key.shadow)
 q.fill=new T.PointLight(0xffe1bf,1,4.5)
 q.rim=new T.PointLight([0x53daff,0xff6f36,0x65dbf5,0xff7830,0xffda9b,0x9abdff][i],4.7,5)
 sc.add(key,key.target,q.fill,q.rim)
 for(let n=0;n<3;n++){
  const id=m.cast[n],j=id-30
  const b=n===2?openWard18(i,24):id>=42?passenger25(q,id-42):openWard18(i,slots24[j])
  const actor=b.actor
  if(id<42)cast24(q,actor,j)
  const pos=n===2?[0,.017,q.z]:[n?1.44:-1.44,.017,-2.06]
  actor.o.position.set(...pos);actor.shadow.position.set(pos[0],.014,pos[2]);actor.o.rotation.y=n===2?Math.PI:n?-.49:.49
  actor.o.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  q.people.push(b);sc.add(actor.o,actor.shadow)
 }
 r.ready=Promise.all([q.sets.ready,...q.people.slice(0,2).map(b=>b.actor.ready25||b.actor.ready21)])
 r.paint=optics23(q)
 stroll26()
 persist26(r)
}
function dropSite26(r){
 const q=r.site26
 if(!q)return
 r.paint=q.paint;r.ready=q.ready;r.site26=null
 for(const item of [q.machine,q.prop,q.sets])item.dispose()
 for(const b of q.people){
  b.actor.mix.stopAllAction();b.actor.mix.uncacheRoot(b.actor.o)
  for(const x of b.owned)x.dispose()
 }
 q.sc.clear()
 for(const x of q.owned)x.dispose()
 renderer.renderLists.dispose()
}
function navigate26(n){
 const r=port24,q=r.site26
 if(r.mode!=='stroll')stroll26()
 q.path=path26([q.x,q.z],spots26[n]);q.goal=q.path.length?n:-1
}
function move26(r,q,dt){
 const a=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),b=Number(!!(keys.w||keys.arrowup))-Number(!!(keys.s||keys.arrowdown)),turn=Number(!!keys.c)-Number(!!keys.z)
 if(a||b||turn){q.path=[];q.goal=-1}
 q.yaw=turn17(q.yaw+turn*2.3*dt)
 let x=a*Math.cos(q.yaw)+b*Math.sin(q.yaw),z=a*Math.sin(q.yaw)-b*Math.cos(q.yaw),len=Math.max(1,Math.hypot(x,z))
 const oldX=q.x,oldZ=q.z
 let step=dt*(keys.shift?4.46:2.43)
 if(q.path.length){
  const goal=q.path[0]
  x=goal[0]-q.x;z=goal[1]-q.z;len=Math.hypot(x,z)
  if(len<.056){
   q.x=goal[0];q.z=goal[1];q.path.shift()
   if(!q.path.length){const n=q.goal;q.goal=-1;q.pace=0;activate26(n)}
   return
  }
  step=Math.min(step,len)
  q.yaw+=turn17(Math.atan2(x,-z)-q.yaw)*Math.min(1,dt*6)
 }
 if(q.path.length){
  q.x+=x*step/len;q.z+=z*step/len
 }else{
  const parts=Math.max(1,Math.ceil(step/.055))
  for(let j=0;j<parts;j++){
   const nx=q.x+x*step/len/parts,nz=q.z+z*step/len/parts
   if(!offLimits26(nx,q.z))q.x=nx
   if(!offLimits26(q.x,nz))q.z=nz
  }
 }
 const d=Math.hypot(q.x-oldX,q.z-oldZ)
 q.pace=d/Math.max(dt,.001)
 if(d>.001)q.face+=turn17(Math.atan2(q.x-oldX,q.z-oldZ)-q.face)*Math.min(1,dt*15)
 q.foot+=d
 if(q.foot>.89){q.foot=0;stepSound26(q)}
 let near=-1,best=1.19
 spots26.forEach(([x,z],n)=>{const d=Math.hypot(x-q.x,z-q.z);if(d<best){near=n;best=d}})
 q.near=near
 const readout=ui.querySelector('#context26')
 if(readout)readout.textContent=near<0?'':'E   /   '+labels26(q.i)[near]
}
function stepSound26(q){
 if(s.mute15||!audioBus17)return
 const {ctx,master}=audioBus17,start=ctx.currentTime,g=ctx.createGain(),src=ctx.createBufferSource()
 if(!q.sole){
  const b=q.sole=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.118),ctx.sampleRate),d=b.getChannelData(0)
  for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*Math.exp(-i*5/d.length)
 }
 src.buffer=q.sole;src.playbackRate.value=(keys.shift?1.15:.9)+Math.random()*.08
 const lp=ctx.createBiquadFilter();lp.frequency.value=[680,1220,1540,950,530,380][q.i]
 g.gain.value=.19;src.connect(lp);lp.connect(g);g.connect(master);src.start(start)
}
function tickSite26(r,dt){
 const q=r.site26
 if(r.mode==='stroll')move26(r,q,dt)
 if(q!==r.site26||port24!==r)return
 const i=q.i,m=stop26(i),t=r.time,a=file26()
 q.time=t;q.mode=r.mode==='stroll'?'walk':r.mode
 const walking=r.mode==='stroll',speaking=r.mode==='line',actor=speaking?m.cast.indexOf(r.speaker):r.mode==='talk'?q.focus:-1
 const item=r.mode==='item',machine=r.mode==='machine'
 q.sets.step(t,bit26(a.solved,i),a.cases[i])
 q.machine.step(t,a.dials[i],bit26(a.solved,i))
 q.open+=(+q.reveal-q.open)*Math.min(1,6*dt)
 q.prop.step(t,q.open)
 q.prop.root.rotation.y=item?r.spin:-.1
 q.tag.visible=item&&q.reveal
 q.tag.rotation.x=-.16-.08*Math.cos(t);q.tag.position.y=.93+q.open*.15
 for(let j=0;j<3;j++){
  const u=q.people[j].actor,o=u.o,hero=j===2,active=speaking&&actor===j,moving=hero&&walking&&q.pace>.15
  if(hero){
   o.position.set(q.x,.014,q.z);o.rotation.y=q.face;o.visible=u.shadow.visible=walking;u.shadow.position.set(q.x,.014,q.z)
  }else{
   const watch=actor!==-1&&actor!==j
   const target=watch?j?-1.35:1.35:walking?clamp(Math.atan2(q.x-o.position.x,Math.max(.05,q.z-o.position.z)),-1.4,1.4):j?-.43:.43
   o.rotation.y+=turn17(target-o.rotation.y)*Math.min(1,dt*4)
  }
  const aim=hero?null:q.people[actor>=0&&actor!==j?1-j:2].actor.o.position
  const mouth=active&&r.track?mouth19(r.track,r.voice&&!r.voice.paused?r.voice.currentTime:r.elapsed):silent
  pose22(u,moving?keys.shift?'Run':'Walk':active?'Talk':'Idle',dt,{speech:mouth.open,offset:j*.86,look:aim?{x:aim.x,y:1.59,z:aim.z}:null})
  if(!hero)u.garment(dt,o.rotation.y,0,mouth)
 }
 const c=q.c,p=c.position,l=q.look
 c.clearViewOffset();c.aspect=cam.aspect;c.fov=56;q.fill.intensity=.83
 const slide=Math.sin(t*.6+i)
 q.rim.position.set(2.15*slide,2.31,-3.18);q.rim.intensity=3.8+1.2*slide+.85*Math.cos(1.72*t)
 if(actor>=0){
  const u=q.people[actor].actor,pos=u.o.position,sgn=actor?-1:1
  l.set(pos.x,1.545*u.height,pos.z)
  p.set(pos.x+sgn*.64,1.56+.017*Math.cos(t*.6),pos.z+1.44+.03*slide)
  c.fov=speaking?31.4:37
  q.fill.position.set(pos.x+.57*sgn,1.98,pos.z+.76)
 }else if(item||machine){
  const target=item?q.prop:q.machine
  l.copy(target.root.position);l.y+=target.height*.47
  p.copy(l);p.x+=item?.19:-.22;p.z+=item?.85:1.16;p.y+=item?.23:.245
  c.fov=item?41:39
  q.fill.position.set(l.x*.7,l.y+.57,l.z+.72);q.fill.intensity=1.85
 }else if(walking){
  const sx=Math.sin(q.yaw),sz=Math.cos(q.yaw)
  let v=2.34
  while(v>.06){
   const x=q.x-sx*v+sz*.28,z=q.z+sz*v+sx*.28
   if(Math.abs(x)<2.69&&Math.abs(z)<5.7&&!(Math.abs(z+2.06)<.37&&Math.abs(Math.abs(x)-1.44)<.38))break
   v-=.057
  }
  p.set(q.x-sx*v+sz*.28,1.82+q.tilt+.013*Math.sin(q.foot*7)*Math.min(1,q.pace),q.z+sz*v+sx*.28)
  l.set(q.x+sx*2.8+sz*.25,1.19-q.tilt*.54,q.z-sz*2.8+sx*.25)
  c.fov=64
  const u=q.people[2].actor
  u.o.visible=u.shadow.visible=v>.84
  q.fill.position.set(q.x,2.2,q.z+.35)
 }else{
  p.set(.23*slide,1.81,4.56);l.set(0,1.29,-2.03);q.fill.position.set(.26,2.11,.52)
 }
 if(cam.aspect>1.19&&(item||machine||r.mode==='talk'))c.setViewOffset(innerWidth,innerHeight,innerWidth*.18,0,innerWidth,innerHeight)
 c.lookAt(l);c.updateProjectionMatrix()
}
