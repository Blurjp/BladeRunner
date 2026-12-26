function launch39(r){
 // Mark the desired entry before launch38 builds Station Six. Any save
 // taken by launch34 during embarkation must still describe a valid cabin.
 if(!onboard33(r)||r.nj34?.mode!=='ride')launch34(r,'ride')
 else resetView34(r)
 const h=r.d.half39??=new39(r.d)
 h.on=true
 const b=r.d.seam38??=fresh38(r.d,s.windows23)
 b.active=true
 open38(r)
}
function enterHall39(r){
 const h=r.d.half39??=new39(r.d)
 h.entered=true;h.on=true
 if(!h.open&&!h.talked&&!h.key)h.prev=r.d.seam38.choice
 open39(r)
}
function backToCoat39(r){
 const h=r.d.half39,f=r.stage38
 if(!h.entered)r.d.seam38=fresh38(r.d,s.windows23)
 h.entered=true;h.on=false
 f.walk39.dispose();f.walk39=null
 keys={};r.drag=null;line38(r)
}
function board39(r,rail=false,menu=false){
 const h=r.d.half39
 h.on=false
 if(rail)set39(h,'walk')
 exit38(r,menu)
 if(rail){
  returnLine34(r,true)
  enter30(r,h.choice)
 }
}
function open39(r){
 const f=r.stage38,h=r.d.half39
 const hall=hall39(T,f.sc),hardware=fares39(T,f.sc),actor=walker39(r,f.sc)
 const opt=new AbortController(),view=renderer.domElement
 const light=new T.PointLight(0xffdfaf,0,2.4,1.8)
 f.sc.add(light);f.people.showAda(true)
 const q=f.walk39={hall,hardware,actor,light,near:-1,target:-1,hidden:false,clock:0,note:'',lines:new Set(),belt:-1,
  dispose(){
   opt.abort();light.removeFromParent();stopBells39(q)
   actor.dispose();hardware.dispose();hall.dispose()
  }}
 let grab
 view.addEventListener('pointerdown',e=>{grab=[e.clientX,e.clientY]}, {signal:opt.signal})
 view.addEventListener('pointermove',e=>{
  if(!grab||!e.buttons||h.mode!=='walk'||f.notes)return
  h.pos.yaw=turn17(h.pos.yaw-(e.clientX-grab[0])*.005)
  h.pos.pitch=clamp(h.pos.pitch-(e.clientY-grab[1])*.004,-.88,.62)
  grab=[e.clientX,e.clientY];q.target=-1
 }, {signal:opt.signal})
 view.addEventListener('lostpointercapture',()=>grab=null,{signal:opt.signal})
 hardware.step(2,r.time,h)
 enter39(r)
}
function stopBells39(q){
 for(const voice of q.lines){
  try{voice.stop()}catch{}
  voice.disconnect()
 }
 q.lines.clear()
}
function bell39(q,kind){
 if(s.mute15||!audioBus17||document.hidden)return
 const {ctx,master}=audioBus17,at=ctx.currentTime
 // A physical click and an inharmonic metal ring. No external sound files.
 const tones=kind==='bell'?[[917,.32,.075],[1425,.21,.045],[2417,.19,.039]]:kind==='punch'?[[85,.19,.28],[284,.048,.09]]:[[543,.052,.048]]
 for(const [hz,len,v] of tones){
  const src=ctx.createOscillator(),gain=ctx.createGain()
  src.type=kind==='bell'?'sine':'triangle';src.frequency.value=hz
  gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(v,at+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,at+len)
  src.connect(gain);gain.connect(master);q.lines.add(src)
  src.onended=()=>{q.lines.delete(src);src.disconnect();gain.disconnect()}
  src.start();src.stop(at+len+.02)
 }
}
function enter39(r){
 const h=r.d.half39,f=r.stage38,q=f.walk39
 r.drag=null;keys={}
 quiet33(r);stopBells39(q)
 r.speech33={i:6,scene39:true}
 f.notes=false;q.hidden=false;q.clock=0;q.note='';q.target=-1;q.hold=0;q.rings=0
 if(h.mode==='line')play33(r,words39[h.cue])
 if(h.cue==='punch')bell39(q,'punch')
 if(h.cue==='glove')bell39(q,'switch')
 snapshot34(r);step39(r,0);hud28(r);save();r.redraw=true
}
function guide39(h,q,k,dt){
 const pos=h.pos,move=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(key=>k[key])
 if(move)q.target=-1
 if(q.target<0)return k
 const [,x,z,yaw]=spots39[q.target],dx=x-pos.x,dz=z-pos.z
 const dist=Math.hypot(dx,dz),dir=dist>.132?Math.atan2(-dx,-dz):yaw,delta=turn17(dir-pos.yaw)
 pos.yaw=turn17(pos.yaw+clamp(delta,-4.6*dt,4.6*dt))
 pos.pitch*=Math.exp(-8*dt)
 if(dist<=.132&&Math.abs(delta)<.044)q.target=-1
 return {w:dist>.132&&Math.abs(delta)<.31}
}
function nearest39(p){
 let found=-1,limit=1.295
 for(let j=0;j<spots39.length;j++){
  const [,x,z]=spots39[j],dist=Math.hypot(x-p.x,z-p.z)
  if(dist<limit){limit=dist;found=j}
 }
 return found
}
function view39(r,h,q,id){
 const f=r.stage38,c=r.c,x=h.cue
 const seat=h.at===0||h.at===1||x==='third'
 let from,at,angle
 if(seat){
  const person=id===2?2:0,sign=person===2?1:-1
  at=f.people.eyes(person);at.y-=.072;at.x-=.074*sign
  from=new V(.44*sign+.026*Math.sin(.72*q.clock),1.69,1.53-.08*(1-Math.exp(-q.clock*.48)))
  angle=25.5
 }else if(h.at===5){
  from=new V(.24,1.53,9.34);at=new V(0,1.53,13.31);angle=49
 }else{
  at=q.hardware.target(h.at-2)
  if(h.at===2){
   const close=h.open&&h.choice!==1
   if(close){at=new V(-2.84,1.33,6.1);from=new V(-1.975,1.41,6.12);angle=33}
   else{from=new V(-1.41,1.53,6.04);angle=43}
  }else if(h.at===3){
   from=new V(1.36,1.49,8.19);at.y-=.101;angle=39
   if(h.punched&&q.clock>.78){
    const f=T.MathUtils.smoothstep(q.clock,.78,1.77)
    from.lerp(new V(1.91,1.28,8.2),f);at.lerp(new V(2.58,1.108,8.2),f);angle-=13*f
   }
  }else{
   from=new V(-1.36,1.49,10.58+.068*Math.sin(q.clock*.47));at.y-=.072;angle=46
  }
 }
 c.position.copy(from);c.lookAt(at);c.fov=angle;c.updateProjectionMatrix()
 f.focus=from.distanceTo(at);f.exposure=seat?.84:.92
}
function step39(r,dt){
 const f=r.stage38,q=f.walk39,h=r.d.half39,v=r.voice33
 const id=words39[h.cue]?.[0]??-1
 let done=false
 q.clock+=dt;r.power=0;r.sound.step()
 if(v){
  v.t+=dt
  const t=v.skip?v.t:r.rx33.currentTime,dur=v.clip?.[2]||6
  if(v.clip){v.mouth=mouth19(v.clip,t);v.open=v.mouth.open}
  done=v.skip?t>=dur:r.rx33.ended||t>=dur
  const meter=ui.querySelector('.time39 i')
  if(meter)meter.style.transform='scaleX('+clamp(t/dur,0,1)+')'
 }
 const walking=h.mode==='walk',p=h.pos,ring=h.mode==='bell',count=bells39(h)
 const prior=q.near,goal=q.target
 if(walking){
  const input=f.notes?{}:guide39(h,q,keys,dt)
  q.actor.step(dt,r.time,p,input)
  q.near=nearest39(p)
 }else q.actor.hide()
 const mood=['thread','apast','adetail','after2','nwhy'].includes(h.cue)?'tender':
  ['alast','nfile0','afile1','third'].includes(h.cue)?'hurt':h.key?'work':'guarded'
 f.people.step(dt,r.time,id,mood,h.at===0||h.at===1||h.cue==='third'?'eli':'coat')
 f.coat.step(dt,r.time,-1,0);f.lamp.intensity=.14;f.lamp.color.setHex(0xffe0b8);f.lamp.position.set(.12,1.81,1.19)
 f.room.step(dt,r.time,'');f.effects?.step(dt,r.time,'')
 q.hall.step(dt,r.time,h.mode==='gate'||walking&&p.z>11.81&&Math.abs(p.x)<1.5)
 if(ring&&q.rings<count&&q.clock>.31+.65*q.rings){
  ++q.rings;bell39(q,'bell')
  const label=ui.querySelector('.calls39')
  if(label)label.textContent=q.rings+' / '+(q.rings===count?'Signal complete':'Bell')
 }
 const lit=ring?q.rings>0&&q.clock-.31-.65*(q.rings-1)<.36:h.open&&!h.heard
 q.hardware.step(dt,r.time,{...h,ring:lit,empty:h.choice===1})
 if(!walking)view39(r,h,q,id)
 const mark=walking?(q.near===-1?nextStop39(h):q.near):h.at
 q.light.intensity=mark>=2&&mark<=4?(walking?.76:.92):0
 if(q.light.intensity>0){
  const at=q.hardware.target(mark-2)
  q.light.position.copy(at);q.light.position.x*=.657;q.light.position.y+=.39;q.light.position.z+=.26
 }
 if(walking&&!f.notes&&!q.hidden){
  if(prior!==q.near||goal!==q.target)hud28(r)
  const target=q.target<0?nextStop39(h):q.target
  const [,x,z]=spots39[target],bearing=turn17(Math.atan2(p.x-x,p.z-z)-p.yaw)
  const meter=ui.querySelector('.range39')
  if(meter)meter.textContent=(Math.abs(bearing)<.41?'↑':Math.abs(bearing)>2.63?'↓':bearing>0?'←':'→')+'  '+Math.hypot(p.x-x,p.z-z).toFixed(1)+' m'
 }
 if(done&&h.auto&&!f.notes&&!document.hidden){
  const o=options39(h)
  if(o.length===1&&o[0][0]==='Continue'&&(q.hold+=dt)>.45){select39(h,0);enter39(r)}
 }
 if(r.age>2.3){save();r.age=0}
}
function key39(r,k){
 const h=r.d.half39,f=r.stage38,q=f.walk39,walk=h.mode==='walk'
 if(k==='p'){save();download();return}
 if(k==='l'){save();leave28();return}
 if(k==='j'||(k==='escape'&&f.notes)){
  keys={};f.notes=!f.notes;q.hidden=false;hud28(r);return
 }
 if(k==='m'){
  s.mute15=!s.mute15
  if(!s.mute15){unlockBus17();f.effects??=foley38()}
  if(h.mode==='line'||h.mode==='bell')enter39(r)
  else{hud28(r);save()}
  return
 }
 if(f.notes)return
 if(k==='o'){board39(r,false,true);return}
 if(k==='escape'){
  if(walk&&(q.hidden||q.target>=0)){q.hidden=false;q.target=-1;hud28(r);return}
  if(walk){board39(r);return}
  set39(h,'walk');enter39(r);return
 }
 if(walk){
  if(k==='h'){q.hidden=!q.hidden;hud28(r);return}
  if(k==='c'){backToCoat39(r);return}
  if(k==='v'){h.pos.first=!h.pos.first;h.pos.pitch=0;step39(r,0);hud28(r);save();return}
  if(k==='g'||/^[1-6]$/.test(k)){
   const target=k==='g'?nextStop39(h):Number(k)-1
   q.target=q.target===target?-1:target
   q.hidden=false;hud28(r);return
  }
  if(k==='e'||k==='enter'){
   if(q.near===-1){q.target=nextStop39(h);q.hidden=false;hud28(r);return}
   approach39(h,q.near);enter39(r)
  }
  return
 }
 if(k==='r'&&(h.mode==='line'||h.mode==='bell')){enter39(r);return}
 if(k==='t'&&h.mode==='line'){h.auto=!h.auto;q.hold=0;save();hud28(r);return}
 if(h.mode==='press'){
  if(!h.heard||h.punched){if(k==='e'||k==='enter'){set39(h,'walk');enter39(r)}return}
  const result=punch39(h,k)
  if(!result)return
  if(h.punched){enter39(r);return}
  q.note=result==='miss'?'Rejected. Check the station, locker and bell count.':''
  bell39(q,'switch');hud28(r);save();return
 }
 const opts=options39(h),j=(k==='e'||k==='enter')?0:Number(k)-1
 if(!Number.isInteger(j)||!opts[j])return
 if(opts.length>1&&(k==='e'||k==='enter'))return
 const result=select39(h,j)
 if(result==='@cabin'||result==='@rail')board39(r,result==='@rail')
 else if(result)enter39(r)
}
