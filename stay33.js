function onboard33(r){return !!r.d.post33?.ride}
function unlocked33(b){return (b.found&24)===24}
function ready33(b){return b.power&&(b.found&63)===63&&b.answers[4]>=0&&b.answers[5]>=0}
function whole33(b){return ready33(b)&&b.answers.every(a=>a>=0)}
function initRoom33(r,room,k){
 room.post33=k;room.cast=[]
 for(let j=0;j<3;j++){
  const [name,part,text]=post33.objects[3*(k-1)+j]
  Object.assign(room.spots[j],{name,room:part,text})
 }
 if(k===2)stamps33(r,room)
 if(k===2)room.step(r.time,-1,unlocked33(r.d.post33))
 const dispose=room.dispose
 room.dispose=()=>{
  for(const a of room.cast)r.people29.release(a)
  room.cast.length=0;dispose()
 }
 return room
}
function embark33(r,restore){
 const f=r.ferry33,b=f.b
 if(r.hall29)dropFloor29(r)
 const room=initRoom33(r,salon33(),1)
 const q=restore?b.ride:{x:room.spawn[0],z:room.spawn[1],yaw:Math.PI/2}
 stopFollow33(r);r.ship.cockpit32(r.c,false);r.ship.root.visible=false
 r.foot=b.ride=q;r.d.foot=r.d.room=null
 r.room=room;r.hall29={x:0,z:0,room};r.sc.add(room.root)
 r.people29.root.visible=false
 room.root.add(r.eli.o,r.eli.shadow)
 r.eli.o.rotation.y=q.yaw+Math.PI
 r.eli.o.visible=r.eli.shadow.visible=true
 r.view=0;r.hidden=false;r.menu='';r.tilt=r.orbit=0;r.zoom=1;r.address=null;r.focus=r.near=-1
 r.nav=r.path=r.drag=null;keys={}
 if(wall28(r,q.x,q.z)){q.x=room.spawn[0];q.z=room.spawn[1]}
 f.door=1;renderHull33(r,0)
 if(!restore){r.sound.tap(.66);veil33('NIGHTJAR    /    ARRIVALS')}
 if(b.choice>=0&&!b.delivered){b.delivered=true;play33(r,post33.returns[b.choice])}
 hud28(r);save()
}
function veil33(text){
 const d=document.createElement('div');d.className='lift32';d.textContent=text;document.body.appendChild(d)
 setTimeout(()=>d.remove(),945)
}
function disembark33(r){
 const f=r.ferry33,b=f.b
 b.ride=null;b.time=0;if(!b.power)b.leg=0
 r.sc.add(r.eli.o,r.eli.shadow)
 r.eli.o.visible=r.eli.shadow.visible=false
 r.people29.root.visible=true;dropFloor29(r)
 r.foot=r.d.foot=null;r.view=0;r.tilt=.07;r.orbit=.58;r.zoom=1.19;r.path=r.drag=null
 r.focus=r.near=-1;r.hidden=false;r.menu='';r.speech33=null;keys={}
 quiet33(r);flank33(r,19,3,24);f.hold=true;b.tracked=true;f.door=0
 r.ship.root.visible=true;renderHull33(r,0)
 veil33('PETREL 29    /    RELEASE');hud28(r);save()
}
function toWorld33(r,x,y,z){
 if(onboard33(r)){
  const a=place33(r.ferry33.p,x,y-1.8,z)
  return new V(a.x,a.y,a.z)
 }
 const h=r.hall29
 return new V(h.x+x,.062+y,h.z+z)
}
function tickSalon33(r,dt){
 const f=r.ferry33,b=f.b,q=b.ride
 if(!q)return
 r.cover29=1
 footstep28(r,dt);if(!b.ride)return
 if(b.time>0){
  b.time=Math.max(0,b.time-dt)
  if(!b.time){b.leg=0;b.miss=Math.min(b.miss+1,999999);play33(r,post33.air[2]);hud28(r);save()}
 }
 const room=r.room,c=r.c,k=f.p
 r.power=0;r.sound.step();r.tracks29.step(dt);r.street29.step(dt)
 room.step(r.time,r.focus,b.power?2:b.time>0?1:0)
 const near=r.view===1||r.focus>=0
 let len=near?0:2.76*r.zoom
 const a=clamp(.107+r.tilt,-1.2,1.31),dx=Math.sin(q.yaw)*Math.cos(a),dz=Math.cos(q.yaw)*Math.cos(a),dy=Math.sin(a)
 for(let u=.12;u<len;u+=.072){
  const y=1.53+dy*u
  if(y<.32||y>4.04||wall28(r,q.x+dx*u,q.z+dz*u,.17,true)){len=Math.max(0,u-.22);break}
 }
 r.eli.o.visible=r.eli.shadow.visible=len>.68
 c.position.copy(toWorld33(r,q.x+len*dx,1.55+len*dy,q.z+len*dz))
 const spot=room.spots[r.focus]
 const at=spot?toWorld33(r,spot.lookX,spot.lookY,spot.lookZ):toWorld33(r,q.x-dx,1.55-dy-(len?.15:0),q.z-dz)
 c.lookAt(at);c.rotateZ(-.019*Math.sin(r.time*.67)-k.curve*1.3)
 c.fov=spot?clamp(52*r.zoom,31,82):68;c.updateProjectionMatrix()
 r.city.update(c.position.clone(),r.time,dt)
 tickCase33(r,dt)
 if(r.age>=2.5){save();r.age=0}
}
function title33(r,j){return residents18[post33.staff[j+(onboard33(r)?0:3)]].name}
function cast33(r,dt){
 const q=r.d.post33.ride||r.d.room,room=r.room,b=r.d.post33
 if(!room?.post33||!q)return
 for(let j=0;j<3;j++){
  let i=j+(room.post33-1)*3,who=room.staff[j],id=post33.staff[i]
  if(!room.cast[j])room.cast.push(r.people29.rigFor(id,-1))
  const actor=room.cast[j],talk=r.speech33?.i===i
  if(i===5&&!unlocked33(b)){actor.actor.o.visible=actor.actor.shadow.visible=false;continue}
  const x=who.x,z=who.z,axis=talk||Math.hypot(q.x-x,q.z-z)<3.2?Math.atan2(q.x-x,q.z-z):Math.atan2(who.approach[0]-x,who.approach[1]-z)+.28*Math.sin(j*4.3+r.time*.97)
  r.people29.move(actor,{x,z,angle:axis,id:-800-i,inside:true,staff:true,talk,voice33:talk?r.voice33:null,host:true,reach:talk?.28*Math.sin(r.time*3.3):0},dt,r.time)
 }
 if(r.speech33&&r.speech33.i<6){
  const h=room.staff[r.speech33.i%3],angle=Math.atan2(q.x-h.x,q.z-h.z)
  const side=Math.cos(r.time*.44)*.047
  r.eli.o.visible=r.eli.shadow.visible=false
  const o=toWorld33(r,h.x+1.41*Math.sin(angle)+side*Math.cos(angle),1.646,h.z+1.41*Math.cos(angle)-side*Math.sin(angle))
  const target=toWorld33(r,h.x-.057*Math.cos(angle),1.53,h.z+.057*Math.sin(angle))
  r.c.position.copy(o);r.c.lookAt(target);r.c.fov=41;r.c.updateProjectionMatrix()
 }
}
function play33(r,[id,text]){
 const clip=audio33[text],a=r.rx33??=new Audio()
 mute32(r);r.rx31?.pause();r.caption31=null;r.sound29?.pause();a.pause()
 const v=r.voice33={id,text,t:0,clip,mouth:silent,open:0,skip:s.mute15||!clip||document.hidden}
 if(!v.skip){a.src='data:audio/mpeg;base64,'+clip[0];a.volume=.92;a.play().catch(()=>v.skip=true)}
 sub33(r)
}
function quiet33(r){r.rx33?.pause();r.voice33=null;r.pending33=null;sub33(r)}
function sub33(r){
 const v=r.voice33,el=ui.querySelector('.sub33')||(v&&active32(r)?ui.querySelector('.inside32 .voice32'):null)
 if(!el)return
 el.hidden=!v||!!r.speech33
 if(!el.hidden&&el.dataset.line!==v.text){
  el.dataset.line=v.text;el.innerHTML='<b>'+(v.id===63?'Sylvie Shaw':residents18[v.id].name)+'</b>'+v.text
 }
}
function inspect33(r,j){
 const b=r.d.post33,i=(r.room.post33-1)*3+j
 const old=unlocked33(b)
 if(i===5&&!old){r.focus=-1;return}
 b.found|=1<<i
 if(b.time>0&&i===b.leg){
  ++b.leg;r.sound.tap(.82);r.focus=-1
  if(b.leg===3){b.time=0;b.power=true;play33(r,post33.air[3])}
  else tip(b.leg===1?'Mail live · relay the recorder':'Lounge live · relay the bridge')
 }else if(b.time>0){r.focus=-1;tip('Wrong relay · follow the amber step')}
 else{
  play33(r,post33.voices[i])
  if(!old&&unlocked33(b)){r.room.step(r.time,r.focus,true);r.pending33=4}
 }
}
function interview33(r,j){
 const i=j+(r.room.post33-1)*3,b=r.d.post33,t=post33.talk[i]
 r.speech33={i,phase:0,text:t[0]};r.focus=-1;r.path=r.drag=null;r.hidden=false;r.pending33=null;keys={}
 play33(r,[post33.staff[i],t[0]]);hud28(r)
}
function closeLine33(r){
 quiet33(r);r.speech33=null;r.path=null;r.focus=-1;r.drag=null;keys={};hud28(r);save()
}
function answer33(r,k){
 const a=r.speech33,b=r.d.post33
 if(k==='escape'||k==='e'||k==='enter'){closeLine33(r);return}
 if(k==='r'){play33(r,[a.actor??post33.staff[a.i],a.text]);return}
 const index=+k-1
 if(a.phase||!Number.isInteger(index)||index<0)return
 if(a.i===6){
  if(index>2||index===2&&!whole33(b))return
  b.choice=index
  const end=post33.results[index]
  a.actor=end[2];a.text=end[3];a.phase=1
  play33(r,end.slice(2))
 }else{
  if(index>1)return
  b.answers[a.i]=index
  a.text=post33.talk[a.i][2][index];a.phase=1
  play33(r,[post33.staff[a.i],a.text])
 }
 hud28(r);save()
}
function startRelay33(r){
 const b=r.d.post33
 if(b.time||b.power)return
 if((b.found&7)!==7||b.answers[2]<0){tip('Inspect all three objects and question the pilot first');return}
 r.path=null;r.focus=-1;b.leg=0;b.time=b.answers[2]===0?62:46
 play33(r,post33.air[1]);hud28(r);save()
}
function tickCase33(r,dt){
 const v=r.voice33,b=r.d.post33
 if(v){
  v.t+=dt
  const t=v.skip?v.t:r.rx33.currentTime
  if(v.clip){v.mouth=mouth19(v.clip,t);v.open=v.mouth.open}
  if(v.t>(v.clip?.[2]||5)+.8&&!r.speech33){
   r.voice33=null
   if(r.pending33!==null&&r.pending33!==undefined&&r.room?.post33===2)play33(r,post33.air[r.pending33])
   r.pending33=null
  }
 }
 if(r.room?.post33)cast33(r,dt)
 if(b.time>0){
  let el=ui.querySelector('.dial33')
  if(el)el.textContent=Math.ceil(b.time)+' s   /   '+['01   •   Mail bay','02   •   Lounge','03   •   Bridge'][b.leg]
 }
 sub33(r);trackHud33(r)
 if(r.ferry33.walk&&!r.path)connect33(r)
}
