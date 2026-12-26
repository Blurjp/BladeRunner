function street40(r,sc){
 const block=block40(T,sc),shops=shops40(T,sc),people=actors40(r,sc),bus=bus40(T,sc),post=signal40(T,sc)
 const blue=new T.Color(0x336878),rust=new T.Color(0x233e53),floor=sc.fog
 const fill=new T.PointLight(0xffd29f,0,3.6,1.86)
 sc.add(fill)
 let opened=false,vehicle=85,hum=null
 function step(dt,t,p,c,local){
  const f=T.MathUtils.smoothstep(p.z,10.1,18)
  floor.color.copy(blue).lerp(rust,f);floor.density=.039-.019*f;sc.background.copy(floor.color)
  const spot=c.spot,actor=local?buildings40[spot]?.[3]??-1:-1
  const mood=['mLove','mAsk','mWish','tYes','home2','van2','dName','mSalt','son2'].includes(c.cue)?'tender':
   ['tAnswer','tPrivate','tBed','dAfter','mWork','iCost','mDebt','tLight','tHold'].includes(c.cue)?'hurt':
   ['stamp2','iDev','ink2','tNo','mNext','dPrint'].includes(c.cue)?'relief':spot===5?'guarded':'work'
  const playing=c.cue==='dTape'
  people.step(dt,t,p,playing?-1:actor,mood)
  vehicle=bus.step(dt,t,c.heard,c.choice)
  block.step(dt,t,p,vehicle)
  shops.step(dt,t,p,{key:c.key,choice:c.choice,tape:playing?Math.min(seconds36(r),r.voice33?.clip?.[2]||0):0,flipped:c.photo,code:pattern40(c).map(i=>colors40[i])})
  post.step(c,t)
  if(playing){
   fill.position.set(6.95,1.91,31.59);fill.color.setHex(0xffcf90);fill.intensity=1.83
  }else if(local&&actor>=0){
   const [,x,z]=buildings40[spot]
   fill.position.set(x+.68,2.09,z+4.22);fill.intensity=1.57
   fill.color.setHex(spot===0?0xc3f6ff:0xffd6ae)
  }else if(spot===6||Math.hypot(4.69-p.x,37.6-p.z)<3.4){
   fill.position.set(3.91,2.05,37.33);fill.color.setHex(0xffc588);fill.intensity=1.53
  }else fill.intensity=0
  if(!opened&&p.z>13){opened=true;bell39(r.stage38.walk39,'switch')}
  if(p.z<11)opened=false
  if(!hum&&audioBus17&&!s.mute15&&p.z>12){
   const {ctx,master}=audioBus17,src=ctx.createOscillator(),level=ctx.createGain()
   level.gain.value=0;src.type='triangle';src.frequency.value=40
   src.connect(level);level.connect(master);src.start()
   hum={ctx,src,level}
  }
  if(hum){
   const d=Math.hypot(vehicle-p.x,39-p.z,3),{src,ctx,level}=hum
   const volume=s.mute15||document.hidden||p.z<13?0:(local?.018:.057)*Math.max(0,1-d/24)
   level.gain.setTargetAtTime(volume,ctx.currentTime,.21)
   src.frequency.setTargetAtTime(42+18/(1+d*.05)+Math.sin(t*2.2)*1.1,ctx.currentTime,.16)
  }
 }
 function dispose(){
  if(hum){hum.src.stop();hum.level.disconnect();hum.src.disconnect()}
  fill.removeFromParent();people.dispose();bus.dispose();post.dispose();shops.dispose();block.dispose()
  sc.background.copy(blue);floor.color.copy(blue);floor.density=.039
 }
 return {step,dispose,people,busX:()=>vehicle}
}
function view40(r,c,q){
 const f=r.stage38,id=buildings40[c.spot]?.[3]??-1,cam=r.c,t=q.clock
 let at,from,angle
 if(c.cue==='dTape'){
  at=new V(6.621,1.56,32.332);from=new V(6.92-.18*Math.sin(t*.24),1.735,30.934);angle=37
 }else if(id>=0){
  const side=(c.spot===0||c.spot===2)?1:-1
  const eyes=q.street.people.eyes(id)
  at=eyes.clone().add(new V(.073*side,-.065,0))
  from=eyes.clone().add(new V(-.185*side,.036,-1.27+.088*(1-Math.exp(-t*.47))))
  angle=27
 }else if(c.spot===3){
  at=new V(22,1.241,34.29);from=new V(22.095,1.301,33.26);angle=44
 }else if(c.spot===4){
  if(c.key&&c.cue==='kBack'){
   at=new V(-11,1.26,54.53);from=new V(-11.87,1.68,52.08);angle=43
  }else{
  at=new V(-11,.91,54.26);from=new V(-10.82,1.52,53.81);angle=36
  }
 }else if(c.heard&&Math.abs(q.street.busX())<14&&c.cue!=='bFirst'){
  const x=clamp(q.street.busX(),-2.3,2.3)
  at=new V(x,4.89,39);from=new V(3.41+.24*Math.sin(.37*t),3.28,47.69);angle=47
  if(c.choice===0||c.choice===1){at=new V(4.69,1.68,37.6);from=new V(2.28,1.45,38.42);angle=48}
 }else{
  at=new V(4.4,1.42,37.6);from=new V(3.02,1.49,37.66);angle=48
 }
 cam.position.copy(from);cam.lookAt(at);cam.fov=angle;cam.updateProjectionMatrix()
 f.focus=from.distanceTo(at);f.exposure=id>=0?.82:.92
}
function guideTo40(r,id){
 const f=r.stage38,q=f.walk39
 keys={};f.notes=q.map=q.hidden=false;q.route=null;q.target=q.target===id?-1:id
 hud28(r)
}
function key40(r,k){
 const f=r.stage38,q=f.walk39,h=r.d.half39,c=r.d.court40
 const local=c.mode!=='walk',outside=h.pos.z>13.43||q.target>=6
 if(h.mode!=='walk')return false
 if(['l','p','m'].includes(k)){
  if(k==='m'&&local){
   s.mute15=!s.mute15
   if(!s.mute15){unlockBus17();f.effects??=foley38()}
   enter39(r);return true
  }
  return false
 }
 if(k==='j'){q.map=false;return false}
 if(f.notes)return false
 if(local){
  if(k==='escape'){close40(c);enter39(r);return true}
  if(k==='r'){enter39(r);return true}
  if(k==='t'){h.auto=!h.auto;save();hud28(r);return true}
  if(c.mode==='post'){
   const v=press40(c,k)
   if(v){bell39(q,c.heard?'bell':'switch');if(c.heard)enter39(r)
    else{q.note=v==='miss'?'No answer. Check the reverse of the print.':'';hud28(r);save()}}
   return true
  }
  const opts=replies40(c),j=(k==='e'||k==='enter')?(opts.length===1?0:-1):+k-1
  if(Number.isInteger(j)&&j>=0&&choose40(c,j))enter39(r)
  return true
 }
 if(k==='n'||q.map&&k==='escape'){
  keys={};q.map=!q.map;q.hidden=false;q.target=-1;q.route=null;hud28(r);return true
 }
 if(q.map){
  if(/^[1-8]$/.test(k))guideTo40(r,+k===8?0:5+Number(k))
  return true
 }
 if(k==='x'){guideTo40(r,7);return true}
 if(k==='8'){guideTo40(r,0);return true}
 if(!outside)return false
 if(k==='g'||/^[1-7]$/.test(k)){guideTo40(r,k==='g'?6+objective40(c)[0]:5+Number(k));return true}
 if(k==='c'){guideTo40(r,0);return true}
 if(k==='escape'&&!q.hidden&&q.target<0){q.map=true;keys={};hud28(r);return true}
 if(k==='e'||k==='enter'){
  if(q.near>=6){meet40(c,h,q.near-6);enter39(r)}
  else guideTo40(r,6+objective40(c)[0])
  return true
 }
 return false
}
