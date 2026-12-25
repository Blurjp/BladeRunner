window.shot29=async key=>{
 if(!run28)start28()
 const r=run28,d=r.d
 if(r.room)exit28(r)
 if(r.foot)board28(r)
 let [type,i,light,dist,yaw,tilt,view,ship]=key.replace('_','').split('.');i=+i||0
 let p=site28(i)
 equip28(r,+ship||0);preview28(r,i);r.city.climate(d.light=+(light??1))
 if(type==='fly'||type==='train'){reference28(r,i);r.city.climate(d.light=+(light??1))}
 else if(type==='rail'){
   d.x=p.x-14;d.z=p.z+52;d.y=+dist||36;d.yaw=+yaw/100||0;r.orbit=.69
 }else{
  arrive28(r,p);walk28(r)
  r.foot.x=p.x;r.foot.z=p.z+(+dist||24);r.foot.yaw=+yaw/100||0
  if(type==='street'){r.foot.x-=5;r.foot.yaw=1.44}
  if(type==='bay'){r.foot.x+=4.1;r.foot.yaw=-1.335}
  if(type==='room'||type==='talk'){
   open28(r,p);await r.room.ready
  }else {loadFloor29(r);threshold29(r)}
 }
 r.tilt=+tilt/100||0;r.view=+view||0
 if(type==='train'){
  d.x=p.x+57;d.z=p.z+19;d.y=34.325-r.ship.height*.52
  d.yaw=1.249;d.light=+light||0;r.city.climate(d.light)
  r.orbit=0;r.view=2;r.tilt=.162;r.zoom=40/78;r.time=.544
 }
 if(type==='stand'){r.foot.x=p.x-9.23;r.foot.z=p.z+35.62;r.foot.yaw=.361;r.view=1;r.tilt=-.088}
 if(type==='cab'){r.foot.x=p.x+4;r.foot.z=p.z+30;r.foot.yaw=-1.21;r.view=1;r.tilt=-.092}
 for(let j=0;j<16;j++)tick28(r,.056)
 if(r.hall29)await r.hall29.room.ready
 if(type==='talk'){
  keyAction28(r,'t')
  for(let n=0;n<140;n++){tick28(r,.05);if(r.converse29)break}
  for(let n=0;n<26;n++)tick28(r,.05)
 }
 if(type==='journal')keyAction28(r,'j')
 if(!r.menu)hud28(r)
 await new Promise(ok=>setTimeout(ok,190))
 r.lens()
 return renderer.domElement.toDataURL('image/jpeg',.98)
}

// Test continuity in both directions by walking, without calling any room-open helper.
window.passage29=async()=>{
 const r=run28,d=r.d,step=(n=1)=>{for(let j=0;j<n;j++)tick28(r,.05)}
 function ck(b,msg){if(!b)throw Error(msg+' '+JSON.stringify(snapshot28()))}
 let first,high=0
 const i=1,p=site28(i)
 equip28(r,0);arrive28(r,p);walk28(r)
 r.foot.x=p.x;r.foot.z=p.z+26;r.foot.yaw=0
 step(4);await r.hall29.room.ready
 const door=r.city.display.get(i)
 keys={w:true}
 for(let n=0;n<96;n++){
  const c=r.c.position.clone(),a=r.eli.o.position.clone()
  step()
  ck(r.c.position.distanceTo(c)<.48,'camera step '+n)
  ck(r.eli.o.position.distanceTo(a)<.16,'actor step')
  high=Math.max(high,r.c.position.distanceTo(c))
  if(r.room&&!first)first=r.foot.z-p.z
 }
 ck(r.room&&r.room.root.parent===r.sc&&first<19.82&&first>19.54,'one coordinate space')
 ck(door.door>.95,'door did not open')
 keys={s:true};step(100);keys={}
 ck(!r.room&&r.foot.z>p.z+25,'failed to exit manually')
 board28(r)
 return {crossed:first,maxCameraMotion:high}
}
window.suite29=async()=>{
 let doors=await passage29()
 console.log(JSON.stringify(doors))
 return [doors,await suite28()]
}


window.caseTest29=async()=>{
 const r=run28,d=r.d
 const check=(b,m)=>{if(!b)throw Error(m+' '+JSON.stringify(snapshot28()))}
 const press=k=>keyAction28(r,k)
 const step=(n=1)=>{while(n-->0)tick28(r,.06)}
 const wait=()=>{for(let j=0;j<310&&r.path;j++)step();check(!r.path,'unfinished path')}
 const greet=()=>{press('t');wait();check(r.converse29,'no talk');step(4)}
 let options,seen=[]
 const allowAudio=async()=>{
  const audio=r.sound29
  await new Promise(ok=>setTimeout(ok,310))
  check(audio.currentTime>0&&audio.error===null,'voice blocked')
  const start=audio.currentTime
  await new Promise(ok=>setTimeout(ok,85));step()
  check(audio.currentTime>start,'voice clock stopped')
 }
 press('j')
 check(r.menu==='fare'&&ui.querySelectorAll('.book29 article').length===1,'unrevealed case')
 press('escape')
 const bring=async i=>{
  if(r.room)exit28(r)
  if(r.foot)board28(r)
  arrive28(r,site28(i));walk28(r);open28(r,site28(i));await r.room.ready;step(2)
 }
 for(let n of [0,2,1,3,4,5]){
  let i=fareBook29.route[n]
  await bring(i)
  greet()
  check(r.converse29.options.length===0,'prompt leaked')
  if(n===0)await allowAudio()
  press('e')
  press(String(fareBook29.evidence[n]+1));wait()
  check(r.focus===fareBook29.evidence[n],'object check')
  greet()
  options=r.converse29.options
  check(options.length===(n===5?3:2),'missing choice '+n)
  if(n===5){
   const a=structuredClone(r.fare)
   a.answers[3]=0;check(!original29(a),'copy conditional')
   a.answers[3]=1;a.answers[4]=0;check(!original29(a),'audio conditional')
   a.answers[4]=1;check(original29(a),'full record')
  }
  press(n===5?'3':'2')
  check(r.fare.answers[n]>=0&&r.converse29.options.length===0,'decision lost')
  press('e')
  seen.push(r.people29.greeter().id)
  normalize29(JSON.parse(JSON.stringify(s)))
 }
 await bring(0);greet();check(r.fare.epilogue&&active29(r).length===0,'last message')
 press('e')
 for(let i=0;i<18;i++){
  if(fareBook29.route.includes(i))continue
  await bring(i);greet()
  check(r.converse29.clip&&r.converse29.clip[2]>.25,'dialogue clip')
  seen.push(r.people29.greeter().id);press('e')
 }
 check(new Set(seen).size===18&&bitCount28(r.fare.met)===18,'contacts')
 let lines=Object.values(fareAudio29)
 check(lines.length===40,'clip count')
 normalize29(JSON.parse(JSON.stringify(s)))
 leave28()
 return ['Case complete, audio plays, all interviews',seen.length,lines.length]
}


// Camera-free path checks share the application's swept collision routine.
window.walkTest29=async()=>{
 const r=run28,step=()=>tick28(r,.05)
 let events=[],count=0
 for(let i of [1,0,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]){
  const p=site28(i)
  if(r.room)exit28(r)
  if(r.foot)board28(r)
  arrive28(r,p);walk28(r);open28(r,p);step();await r.room.ready
  for(let j of [0,3,1,2,-4,-1]){
   const q=r.foot,room=r.room
   let loc=[q.x-p.x,q.z-p.z]
   go28(r,j)
   if(!r.path)throw Error('No route '+[i,j,loc,room?.spots[j]?.name])
   let last=r.path.nodes.slice()
   for(let n=0;n<300&&r.path;n++){
    const [x,z]=r.path.nodes[0],l=Math.hypot(q.x-x,q.z-z),v=Math.min(1,.14/l),X=q.x+(x-q.x)*v,Z=q.z+(z-q.z)*v
    if(wall28(r,X,Z))throw Error('Collision '+JSON.stringify([i,j,loc,x-p.x,z-p.z,X-p.x,Z-p.z,last]))
    q.x=X;q.z=Z
    threshold29(r)
    if(v===1)r.path.nodes.shift()
    if(!r.path.nodes.length)r.path=null
   }
   if(r.path)throw Error('timeout '+[i,j])
   count++
  }
 }
 leave28()
 return count
}
