// THE NINTH BELL. The pilot hands station keeping to the bridge while
// flying an electrically tethered rescue capsule from the forward bay.
const blankBell36=()=>({stage:0,choice:-1,active:false})
function normalize36(v){
 const d=v.sky28
 if(!d)return
 d.scars36=normalizeScars36(d.scars36)
 const b=d.bell36
 if(b===undefined)return
 if(!b||![0,1,2,3].includes(b.stage)||![-1,0,1,2].includes(b.choice)||
  (b.stage<2)!==(b.choice===-1)||typeof b.active!=='boolean'||b.active&&d.command34?.phase!=='fly')
  throw Error('Invalid Orison rescue')
}
function siteCamera36(r){
 const n=r.nj34,w=n.wall36,c=r.c
 if(n.angle35!==3||!w)return false
 const side=new V(w.nx,w.ny,w.nz),p=new V(w.x,w.y,w.z)
 const across=w.ny?new V(0,0,1):new V(-w.nz,0,w.nx)
 const at=p.clone().addScaledVector(side,20).addScaledVector(across,19)
 at.y=Math.max(5,at.y+5)
 const q=new V()
 for(let i=2;i<50;i++){
  q.lerpVectors(p,at,i/50)
  if(r.city.hit(q.x,q.y,q.z,.2,.2,.2)&&i>12){at.lerpVectors(p,at,(i-2)/50);break}
 }
 c.position.copy(at);c.lookAt(p);c.fov=46;c.updateProjectionMatrix();c.updateMatrixWorld(true)
 return true
}
function field36(r){
 const n=r.nj34,b=r.d.bell36??=blankBell36()
 b.active=true
 n.pos.set(-174,33,112);n.v.set(0,0,0);n.yaw=0;n.speed=n.bank=n.pitch=n.yawRate=0
 n.spin.set(0,0,0);n.cam=0
 turnDeck34(r,false);r.city.stream(-174,112)
 const dent=r.d.scars36.find(a=>a.nx===1&&Math.hypot(a.x+205.65,a.y-27,a.z-112)<4&&a.radius>=3)
 if(!dent){
  r.facade36.hit({point:new V(-205.65,27,112),normal:new V(1,0,0),velocity:new V(-61,0,0),speed:61,energy:46e6})
  fx34(r,'boom',.49)
 }
 const sc=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o)
 sc.name='The Orison / recovery line';r.sc.add(sc)
 const drone=finch36(),rig=tender36()
 sc.add(drone.root)
 const p=rig.p,v=rig.v
 const station=[[-202.6,27,112],[-202.6,35.6,104],[-202.6,22,121],[-202.6,40,118]]
 const vector=()=>new V(...station[b.stage<2?0:b.choice+1])
 let target=vector(),assist=true,returning=false,lock=0,secured=0,cam=0
 const glow=own(new T.MeshBasicMaterial({color:0x62faff})),black=own(new T.MeshStandardMaterial({color:0x141f2b,roughness:.6})),
  safety=own(new T.MeshStandardMaterial({color:0xf09b3c,metalness:.45,roughness:.39}))
 glow.color.multiplyScalar(2.8)
 const cube=own(new T.BoxGeometry()),marker=new T.Group()
 sc.add(marker)
 const part=(parent,mat,x,y,z,w,h,d)=>{
  const a=new T.Mesh(cube,mat);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a
 }
 // The illuminated cleat is a real object on the outside of the building.
 for(const k of [-1,1]){
  part(marker,black,0,0,k*1.75,.32,3.48,.29)
  part(marker,safety,.21,0,k*1.75,.22,3.46,.12)
  for(const j of [-1,1]){
   part(marker,glow,.37,j*1.26,k*1.75,.067,.8,.144)
   part(marker,glow,.37,j*1.61,k*1.41,.064,.144,.77)
  }
  part(marker,black,0,k*1.65,0,.25,.23,3.52)
 }
 // Spring-loaded red call box. It travels back with the tender on
 // the first pass. Nine independent contacts illuminate on the second.
 const caseBox=new T.Group(),switches=new T.Group()
 sc.add(caseBox, switches)
 caseBox.name='Ninth floor / call box';switches.name='Evacuation contacts'
 const vermilion=own(new T.MeshStandardMaterial({color:0xc92b19,metalness:.29,roughness:.32}))
 const mint=own(new T.MeshBasicMaterial({color:0x6bffca}))
 mint.color.multiplyScalar(2.3)
 part(caseBox,vermilion,0,0,0,.43,.93,1.44)
 part(caseBox,black,.24,.14,-.12,.13,.42,.75)
 part(caseBox,mint,.31,.14,-.13,.04,.05,.41)
 part(caseBox,safety,.23,-.21,-.06,.07,.06,.99)
 part(caseBox,black,.29,.03,.51,.15,.68,.14)
 for(const j of [-1,1])part(caseBox,vermilion,.38,.31*j,.51,.23,.21,.28)
 for(const j of [-1,1])part(caseBox,safety,0,0,.71*j,.46,.91,.058)
 part(switches,black,0,-.37,0,.31,1.81,1.78)
 const contacts=Array.from({length:9},(_,i)=>{
  const y=.13-.48*Math.floor(i/3),z=(i%3-1)*.48
  part(switches,safety,.19,y,z,.12,.29,.33)
  return part(switches,vermilion,.28,y,z,.13,.16,.19)
 })
 const spot=new T.SpotLight(0xffe9c4,960,37,.42,.66,1.7)
 sc.add(spot,spot.target)
 const beam=own(new T.CylinderGeometry(.034,.034,1,7))
 const axis=new V(0,1,0),delta=new V(),q=new V(),end=new V()
 const cable=Array.from({length:16},(_,i)=>{
  const a=new T.Mesh(beam,i%5===0?safety:black);sc.add(a);return a
 })
 const socket=new V(-182,33.06,112)
 function draw(dt){
  const t=r.time,l=dt>0?Math.min(1,dt*9):1
  marker.position.copy(target);marker.position.x=-205.3
  marker.visible=b.stage!==1&&(!returning||b.stage===2)
  caseBox.visible=b.stage===0||b.stage===1
  caseBox.position.set(-205.19,26.55,112)
  if(b.stage===1||returning||secured>.61){
   const travel=b.stage===1||returning?1:clamp((secured-.61)/.66,0,1)
   caseBox.position.lerp(new V(p.x-2.29,p.y-.45,p.z),travel)
  }
  switches.visible=b.stage>=2;switches.position.copy(marker.position)
  contacts.forEach((o,i)=>o.material=(b.stage===3||b.stage===2&&(returning||secured>.54+.108*i))?mint:vermilion)
  glow.color.set(b.stage===3?0x77ffc6:ready()||secured>0?0x89ffb7:0xff8b35).multiplyScalar(2.5+.65*Math.sin(t*5))
  drone.root.position.copy(p);drone.root.position.y+=.06*Math.sin(t*3.9)*(1-lock)
  drone.root.rotation.copy(rig.rot)
  drone.step(t,Math.min(1,secured*2),Math.sin(t*2)*.051)
  spot.position.copy(p).add(new V(-1.77,-1.07,0))
  spot.target.position.copy(p).add(new V(-14,-3+Math.sin(t*2),.5))
  const start=drone.root.position.clone().add(new V(1.91,.25,0))
  q.copy(start)
  for(let i=0;i<cable.length;i++){
   const u=(i+1)/16,h=4*u*(1-u)
   end.lerpVectors(start,socket,u);end.y-=h*(1.68+.33*Math.sin(t*.9))
   end.z+=.17*h*Math.sin(t*1.74+2*u)
   delta.subVectors(end,q)
   const a=cable[i];a.position.lerpVectors(q,end,.5);a.scale.y=Math.max(.001,delta.length()+.006)
   a.quaternion.setFromUnitVectors(axis,delta.normalize());q.copy(end)
  }
  const at=p.clone().lerp(target,b.stage===1||b.stage===3?.27:cam===2?.03:.31)
  const camera=r.c,aim=p.clone()
  if(cam===2)aim.add(new V(3.7,1.08,2.55))
  else if(cam===1)aim.set(-187,43,128)
  else aim.set(Math.min(-191.,p.x+7.8),p.y+3.28,p.z+10.93)
  camera.position.lerp(aim,l);camera.lookAt(at)
  camera.fov=[50,48,61][cam];camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 }
 function ready(){return rig.ready(target)&&lock>=.43}
 const update=()=>{
  const label=ui.querySelector('.signal36')
  if(!label)return
  const dx=target.x-p.x,dy=target.y-p.y,dz=target.z-p.z,dist=p.distanceTo(target)
  const name=b.stage===0?'Recover the call box':['Bridge the public lift','Cut the audit fuse','Patch the mail relay'][b.choice]
  const mode=returning?'Returning to Nightjar':secured?'Clamps engaged':ready()?'Aligned   /   F to latch':assist?'Auto approach':'Manual approach'
  const hint=(a,key1,key2)=>Math.abs(a)<.6?'—':(a<0?key1:key2)+' '+Math.abs(a).toFixed(1)
  const text=returning?Math.ceil(p.distanceTo(rig.dock))+' m to the bay':mode+'   ·   '+dist.toFixed(1)+' m'
  const put=(el,str)=>{if(el.textContent!==str)el.textContent=str}
  put(label.querySelector('strong'),name);put(label.querySelector('span'),text)
  put(label.querySelector('small'),returning?'Line secure':assist||ready()?'Finch 09   /   '+v.length().toFixed(1)+' m/s':
   'Reach '+hint(dx,'W','S')+'    Lift '+hint(dy,'Q','E')+'    Side '+hint(dz,'Z','X'))
  const tgt=ui.querySelector('.reticle36')
  if(tgt){
   const pt=target.clone().project(r.c)
   tgt.hidden=returning||pt.z>1||Math.abs(pt.x)>.94||Math.abs(pt.y)>.83||dist<2.6
   tgt.style.left=(50+pt.x*50)+'%';tgt.style.top=(50-pt.y*50)+'%'
  }
 }
 function act(k){
  if(k==='v'){cam=(cam+1)%3;draw(0);return}
  if(k==='n'){r.city.climate(r.d.light=(r.d.light+1)%3);hud28(r);save();return}
  if(k==='h'){r.hidden=!r.hidden;hud28(r);return}
  if(b.stage===1){
   if(k==='1'||k==='2'||k==='3'&&bonus36(r)){
    b.choice=+k-1;b.stage=2;target=vector();lock=0;assist=true;keys={};fx34(r,'zap',.28)
    hud28(r);save()
   }
  }else if(b.stage===3){
   if(k==='e'||k==='enter'){
    dispose();n.bell=null;r.hidden=false;keys={};r.orbit=r.tilt=0;camera34(r,0)
    hud28(r);save()
   }
  }else if(!secured&&!returning){
   if(k==='g'){assist=!assist;keys={};hud28(r)}
   if(k==='f'){
    if(!ready())tip('Hold at the brackets until they turn green. G toggles assistance.')
    else{fx34(r,'hit',.44);secured=.001;keys={};assist=true;hud28(r)}
   }
  }
 }
 function step(dt){
  if(b.stage===0||b.stage===2){
   if(assist&&!returning&&!secured&&['w','s','q','e','x','z'].some(k=>keys[k])){assist=false;hud28(r)}
   rig.move(returning?rig.dock:target,dt,assist,keys)
   if(returning){
    if(rig.ready(rig.dock)){
     returning=false;b.stage++;keys={};r.hidden=false;lock=0;fx34(r,'zap',.27);hud28(r);save()
    }
   }else if(secured){
    secured+=dt
    if(secured>1.64){secured=0;returning=true;lock=0;fx34(r,'hit',.49);hud28(r)}
   }else{
    const before=ready()
    lock=rig.ready(target)?lock+dt:0
    if(!before&&ready())fx34(r,'zap',.19)
   }
  }
  draw(dt);update()
 }
 function dispose(){
  b.active=false;drone.dispose();sc.removeFromParent();for(const a of owned)a.dispose();owned.clear()
 }
 if(b.stage===1||b.stage===3)p.copy(rig.dock)
 draw(0)
 return {step,act,dispose,ready,rig,get assist(){return assist},get returning(){return returning},get busy(){return !!(returning||secured)}}
}
function bonus36(r){return r.d.post33.choice===2||r.d.command34.choice===1}
function hudBell36(r,g){
 const n=r.nj34,h=n.bell,b=r.d.bell36
 if(r.hidden){ui.innerHTML='';return}
 const talk=b.stage===1||b.stage===3
 const outcomes=[
  ['Filed under her own name','The lift opens on the pavement. Eight guests walk out, then a woman in an old porter’s coat. Two men check the carbon copy. She asks them to wait while she finishes her cigarette.'],
  ['The empty register','The service doors release. Nine people cross the laundry yard under one umbrella. At the hearing, the hotel will swear there were eight. Nina keeps the brass bell.'],
  ['Receipt for nine','Nine stamped luggage tags arrive at the public desk. The city owes nine nights of shelter. None of the tags has a name. The last one is still warm.']
 ]
 const lock=b.stage===1,done=b.stage===3
 const saved=r.d.command34.choice
 const clue=saved===0?'Dispatch still has the tape you sent. They know your voice. ':saved===1?'Lena kept the empty spool. I can use it to take the names off the wire. ':r.d.post33.choice===2?'The blank postcards will fit through a luggage printer. ':''
 const brief='A courier clipped the east wall. Eight guests called their rooms in. Somebody rang a ninth bell from inside the lift.'
 const line=lock?clue+'“It’s my mother, Eli. She’s been taking the night shift under my name. If we use the public lift she gets a hospital bed. They’ll have her name by morning.”':done?outcomes[b.choice][1]:b.stage===0?brief:[
  'Bridge the lift at the upper switch. She needs the oxygen in that ambulance. Give them my name too.',
  'Pull the fuse by the laundry chute. My mother can get them down the back stairs. I’ll meet her in the yard.',
  'Run the cable through the old mail relay. Give the city a count they can’t erase.'
 ][b.choice]
 const nav=lock?g('1','Log all nine')+g('2','Open the back stairs')+(bonus36(r)?g('3','File nine blank tags','gold28'):''):done?g('e','Return to the helm','gold28'):
  (h.busy?'':g('f','Latch','gold28')+g('g',h.assist?'Fly manually':'Auto approach'))+g('v','View')+g('n',weather28(r.d.light).name)
 const guide=lock?(bonus36(r)?'Mail relay available':'An empty spool or a blank postcard opens a third route.'):done?'Case filed   /   South Port':h.busy?'Keep the line clear. Finch returns automatically.':'W / S reach   ·   E / Q lift   ·   Z / X slide   ·   H hide instruments'
 ui.innerHTML='<div class="sky28 helm34 orison36 '+(talk?'talk36':'')+'"><header><div><label>South Port &nbsp; / &nbsp; 08 · The Orison</label><h2>The Ninth Bell</h2></div><nav>'+g('o','Flights')+g('Esc','Log')+'</nav></header>'+
  (talk?'':'<div class="task34 signal36"><strong></strong><span></span><small></small></div><i class="reticle36" hidden></i>')+
  '<aside><img src="'+photo18(0)+'" alt="Nina Cole"><div><label>'+(done?outcomes[b.choice][0]:'Nina Cole   /   Triage')+'</label><p>'+line+'</p></div></aside><footer><nav>'+nav+'</nav><div class="guide28">'+guide+'</div></footer></div>'
}
function echo36(r){
 const b=r.d.bell36
 if(b?.stage!==3)return ''
 return ['Nina checks a hospital wristband against the hotel guest list.','Nina left a brass bell at the desk. There is no name under it.','A blank baggage tag with nine notches is tied to the handrail.'][b.choice]
}
