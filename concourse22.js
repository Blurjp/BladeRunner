// The Petrel and the city stay in the same scene from flare to disembarkation.
// Never apply global survey coordinates to local character bones or navigation.
import prints22 from './plates22.json'
import crossing22 from './signals22.json'
import endings22 from './choices22.json'
const art22=k=>prints22[k],ad22=k=>prints22[k+6]
const log22=()=>s.crossing22??={step:0,heard:false,note:false,notes:0,miss:0,end:-1,scans:0}
const useDeck22=()=>!s.direct22
function normalize22(v){
 const p=v.crossing22,b=v.flight19
 function require(ok){if(!ok)throw Error('Invalid crossing record')}
 if(v.bands22!==undefined)require(Number.isInteger(v.bands22)&&v.bands22===(v.bands22|0))
 if(v.direct22!==undefined)require(typeof v.direct22==='boolean')
 if(b?.deck22!==undefined){
  require(b.place?.[4]===1&&b.floor20===undefined&&b.venue21===undefined)
  require(Array.isArray(b.deck22)&&b.deck22.length===3&&b.deck22.every(n=>Number.isFinite(n)&&Math.abs(n)<=100))
 }
 if(p===undefined)return
 require(p&&Number.isInteger(p.step)&&p.step>=0&&p.step<=6&&[-1,0,1,2].includes(p.end))
 require(typeof p.heard==='boolean'&&typeof p.note==='boolean'&&(!p.note||p.heard)&&(!p.heard||p.step<6))
 require(Number.isInteger(p.notes)&&p.notes>=0&&p.notes<=p.step&&Number.isInteger(p.miss)&&p.miss>=0&&p.miss<=600)
 require(Number.isInteger(p.scans)&&p.scans>=0&&p.scans<=32)
 require((v.bands22>>>0).toString(2).split('1').length-1===p.scans)
 require((p.end<0||p.step===6)&&(p.end!==2||p.notes===6))
}
function crossingStart22(){
 const p=log22()
 startSky19(false,{crossing:Math.min(p.step,5)})
}
function fromDock22(){
 const r=sky19,d=dockScene19.station,gate=dockScene19.venue21?1:2
 leaveDock19();airScene19(r);startDeck22(r,d,null,gate)
}
function startDeck22(r,d,saved=null,gate=0){
 r.mode='dock';r.auto=r.mileRide21=r.quietUI=false;r.mileAim21=null
 r.call?.pause();r.call=null;r.captionEnd=0;engineGain19(r)
 keys={};tags.hidden=true;modal=true;target=null
 const geo=r.canopy22?.geo||skywalk22(r,d),k=geo.k,id=crossing22[k][0]
 r.canopy22=null;geo.root.position.set(0,portY19,0)
 const [x,z,yaw]=saved&&geo.free(saved[0],saved[1])?saved:[...geo.spots[gate],geo.yaw+(gate?Math.PI:0)]
 const w=r.walk22={geo,d,k,x,z,yaw,tilt:0,staff:openWard18(k,id),hero:openWard18(k,24),route:[],to:-1,near:-1,stride:0,
   blend:r.touch?0:1,prior:r.c.position.clone(),priorQ:r.c.quaternion.clone(),main:mainIndex21(d)>=0,
   focus:false,id,bearing:dockSeed19(d.ix,d.iz,458)%5+1}
 r.touch=0
 w.crowd=[]
 const ids=residents18.map((_,i)=>i).filter(i=>i!==id)
 for(const [i,lane] of (geo.commuters||[]).entries()){
  const index=dockSeed19(d.ix,d.iz,100+i)%ids.length
  const extra=openWard18(k,ids.splice(index,1)[0])
  r.sc.add(extra.actor.o,extra.actor.shadow)
  extra.lane=lane;extra.phase=i*5.72+k*.42
  w.crowd.push(extra)
 }
 const p=w.staff.actor,a=w.hero.actor
 p.garment=tailor(p.skin,donor19(id))
 for(const b of [a,p]){r.sc.add(b.o,b.shadow);b.o.visible=b.shadow.visible=true}
 const [px,pz]=geo.npc
 p.o.position.set(px,portY19+geo.height(px,pz)+.02,pz);p.shadow.position.copy(p.o.position)
 p.home=p.o.rotation.y=Math.atan2(geo.spots[3][0]-px,geo.spots[3][1]-pz)
 a.o.rotation.y=Math.PI-yaw
 r.craft.o.visible=true;r.craft.o.position.set(0,portY19+1.4,0);r.craft.o.rotation.set(0,-r.heading,0)
 w.near=nearest22(w)
 skyCheckpoint19();walkHud22()
}
function clearDeck22(r){
 const w=r.walk22
 if(!w)return
 w.voice?.pause();if(r.canopy22?.geo!==w.geo)w.geo.dispose()
 for(const b of [w.hero,w.staff,...w.crowd]){
  const a=b.actor
  a.o.removeFromParent();a.shadow.removeFromParent();a.mix.stopAllAction();a.mix.uncacheRoot(a.o)
  for(const o of b.owned)o.dispose()
  b.owned.clear();b.sc.clear()
 }
 r.walk22=null;r.quietUI=false;keys={};acts=[]
}
function enterBuilding22(j){
 const r=sky19,{d,k}=r.walk22
 freeAir19(r);enterDock19(d.ix,d.iz)
 if(j===1)openVenue21(k,true)
 skyCheckpoint19()
}
function board22(dest=-1){
 const r=sky19
 r.canopy22={geo:r.walk22.geo,site:nearPort19(r)}
 clearDeck22(r);flyAgain19()
 r.y=portY19+1.4;r.lift=0;r.takeoff22=0;skyCheckpoint19()
 if(dest>=0){r.mileAim21=dest;setSkyNav19(...sites21[dest]);r.auto=true;r.mileRide21=true;r.mileReel21=r.clock;skyCheckpoint19();skyHud19()}
}
function nearest22(w){
 let best=2.35,near=-1
 w.geo.spots.forEach(([x,z],i)=>{let d=Math.hypot(w.x-x,w.z-z);if(d<best){near=i;best=d}})
 return near
}
function guide22(i,flight=-1){
 const w=sky19.walk22
 if(w.near===i)return interact22(i,flight)
 w.route=w.geo.path(w.x,w.z,i);w.to=w.route.length?i:-1;w.fly=flight
 if(!w.route.length)tip('Step into the marked lane and try again.')
 walkHud22()
}
function interact22(i,flight=-1){
 const w=sky19.walk22
 if(i<0||i!==nearest22(w))return
 w.to=-1;w.route=[];w.fly=-1
 if(i===0)return board22(flight)
 if(i<=2)return enterBuilding22(i)
 if(i===3)return signalDesk22()
 tune22()
}
function walkKeys22(e){
 const w=sky19.walk22,k=e.key.toLowerCase()
 if(e.repeat)return true
 if(w.focus){
  if(k==='escape')walkHud22()
  else if(k>='1'&&k<='5')ui.querySelector('.ch22_'+k)?.click()
  return true
 }
 if(k==='h'){sky19.quietUI=!sky19.quietUI;walkHud22()}
 if(k==='escape')skyExit19()
 if(k==='e')interact22(nearest22(w))
 if(k==='k')journal22()
 if(w===sky19?.walk22&&k>='1'&&k<='5')guide22(Number(k)-1)
 return true
}
function walkMotion22(w,dt){
 if(w.focus)return
 const dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)
 const turn=(keys.c?1:0)-(keys.z?1:0)
 if((dx||dz)&&w.to>=0){w.route=[];w.to=-1;w.fly=-1;walkHud22()}
 w.yaw=turn17(w.yaw+turn*dt*1.7)
 let vx=dx*Math.cos(w.yaw)+dz*Math.sin(w.yaw),vz=dx*Math.sin(w.yaw)-dz*Math.cos(w.yaw)
 if(w.route.length){
  const [tx,tz]=w.route[0];vx=tx-w.x;vz=tz-w.z
  if(Math.hypot(vx,vz)<.055){
   w.route.shift()
   if(!w.route.length){
    const j=w.to,flight=w.fly
    w.near=nearest22(w);w.to=-1;w.fly=-1
    if(w.near===j)return interact22(j,flight)
    walkHud22()
   }
   return
  }
  w.yaw+=turn17(Math.atan2(vx,-vz)-w.yaw)*(1-Math.exp(-dt*5.8))
 }
 const length=Math.hypot(vx,vz)
 if(!length)return
 const speed=w.to>=0?5.65:keys.shift?6.6:3.05
 const f=Math.min(length,dt*speed)/length
 const x=w.x+vx*f,z=w.z+vz*f
 if(w.geo.free(x,z)){w.x=x;w.z=z}
 else if(w.to>=0){w.route=[];w.to=-1;w.fly=-1;walkHud22();tip('Lane obstructed. Select your destination again.')}
 else if(w.geo.free(x,w.z))w.x=x
 else if(w.geo.free(w.x,z))w.z=z
}
function pose22(a,clip,dt,args){
 if(a.name!==clip){a.clips[a.name].fadeOut(.21);a.clips[clip].reset().fadeIn(.19).play();a.name=clip}
 advance17(a.o,a.mix,dt,{act:a.clips[clip],clip,...args})
}
function tickWalk22(r,dt){
 const w=r.walk22,oldX=w.x,oldZ=w.z
 r.clock+=dt
 const count=Math.max(1,Math.ceil(dt*55))
 for(let j=0;j<count;j++){walkMotion22(w,dt/count);if(w!==r.walk22)return}
 const near=nearest22(w)
 if(near!==w.near){w.near=near;if(!w.focus)walkHud22()}
 const a=w.hero.actor,p=w.staff.actor,d=Math.hypot(w.x-oldX,w.z-oldZ),walk=d>.0001,run=d>dt*4
 const py=portY19+w.geo.height(w.x,w.z)
 a.o.position.set(w.x,py+.021,w.z);a.shadow.position.set(w.x,py+.018,w.z)
 const pos=p.o.position,x=pos.x-w.x,z=pos.z-w.z,close=Math.hypot(x,z)<4
 if(walk||close){
  const target=walk?Math.atan2(w.x-oldX,w.z-oldZ):Math.atan2(x,z)
  a.o.rotation.y+=turn17(target-a.o.rotation.y)*(1-Math.exp(-dt*15))
 }
 w.stride+=d
 if(w.stride>(run?1.33:.87)){w.stride=0;fx16('step',.4)}
 const mouth=w.track&&w.voice&&!w.voice.paused?mouth19(w.track,w.voice.currentTime):silent
 p.o.rotation.y+=turn17((close?Math.atan2(-x,-z):p.home+.11*Math.sin(r.clock*.6))-p.o.rotation.y)*(1-Math.exp(-dt*5))
 pose22(p,mouth===silent?'Idle':'Talk',dt,{speech:mouth.open,offset:w.id*1.3})
 p.garment(dt,p.o.rotation.y,0,mouth)
 pose22(a,walk?run?'Run':'Walk':'Idle',dt,{})
 w.hero.fabric(dt,a.o.rotation.y,walk?d/Math.max(dt,.001):0,silent)
 for(const b of w.crowd){
  const c=b.actor,[[x1,z1],[x2,z2]]=b.lane
  const sec=Math.hypot(x2-x1,z2-z1)/1.16
  const t=(r.clock+b.phase)%(sec*2+5),back=t>=sec+2.5
  const leg=back?t-sec-2.5:t,f=Math.min(1,leg/sec),u=back?1-f:f
  const x=x1+(x2-x1)*u,z=z1+(z2-z1)*u
  c.o.position.set(x,portY19+w.geo.height(x,z)+.02,z);c.shadow.position.copy(c.o.position)
  const move=leg<sec,face=move?Math.atan2(x2-x1,z2-z1)+(back?Math.PI:0):Math.atan2(-x,-z)
  c.o.rotation.y+=turn17(face-c.o.rotation.y)*(1-Math.exp(-dt*7))
  c.o.visible=c.shadow.visible=Math.hypot(w.x-x,w.z-z)>.7
  pose22(c,move?'Walk':'Idle',dt,{offset:b.phase})
 }
 w.geo.step(dt,w.x,w.z)
 if((w.saveIn=(w.saveIn??7)-dt)<=0){skyCheckpoint19();w.saveIn=7}
}
function frameWalk22(r,dt){
 const w=r.walk22,c=r.c
 tickWalk22(r,dt)
 if(w!==r.walk22)return
 const py=w.hero.actor.o.position.y,si=Math.sin(w.yaw),co=Math.cos(w.yaw)
 const p=w.staff.actor.o.position
 if(w.focus==='talk'){
  const f=Math.atan2(p.x-w.x,p.z-w.z),sx=Math.sin(f),sz=Math.cos(f)
  c.position.set(p.x-sx*2.12+sz*.68,p.y+1.63,p.z-sz*2.12-sx*.68)
  c.fov=34;c.lookAt(p.x+sx*.18-sz*.51,p.y+1.51,p.z+sz*.18+sx*.51)
 }else{
  let reach=4.25
  for(let t=.6;t<4;t+=.22)if(!w.geo.free(w.x-si*t,w.z+co*t)&&t>1.4){reach=Math.max(1.4,t-.24);break}
  c.position.set(w.x-si*reach+co*.43,py+2.05+w.tilt,w.z+co*reach+si*.43)
  c.fov=57;c.lookAt(w.x+si*3+co*.43,py+1.33,w.z-co*3+si*.43)
 }
 w.blend=Math.min(1,w.blend+dt*.75)
 if(w.blend<1){const b=1-T.MathUtils.smoothstep(w.blend,0,1);c.position.lerp(w.prior,b);c.quaternion.slerp(w.priorQ,b)}
 c.aspect=cam.aspect;c.updateProjectionMatrix();c.updateMatrixWorld()
 r.scenery.update(r.x,r.y,r.z,r.clock);r.piers();r.skies(dt);r.rain(dt);r.weather.update(dt);r.landmark21()
 r.paint(()=>renderer.render(r.sc,c))
}
