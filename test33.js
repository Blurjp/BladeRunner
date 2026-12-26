window.suite33=async()=>{
 if(run28)leave28()
 delete s.sky28;s.mute15=false
 start28()
 let r=run28
 const dump=()=>JSON.stringify([r.room?.post33,r.d.room,r.foot,r.focus,r.menu,r.path?.j,r.speech33?.i,r.nav?.phase,r.d.x,r.d.y,r.d.z,r.d.post33])
 const ck=(t,msg)=>{if(!t)throw Error(msg+' '+dump())}
 const press=k=>keyAction28(r,k),tick=(n=1)=>{while(n--)tick28(r,.055)}
 const until=(f,msg,n=1200)=>{while(!f()&&n-->0)tick();ck(f(),msg)}
 const resume=()=>{save();normalize33(s);normalize28(s);leave28();loadSave();start28();r=run28;tick(3)}
 const stage=(k,fn)=>{press(String(k));until(fn,'step '+k);tick(1)}
 const ask=(k,j=1)=>{stage(k,()=>r.speech33);ck(r.voice33.clip,'voice');press(String(j));tick(3);ck(r.speech33.phase===1,'answer');press('e')}
 const look=k=>{stage(k,()=>r.focus===k-1);ck(r.voice33?.clip,'object audio');press('e')}
 const menu=k=>{press('o');ck(r.menu==='post33','route');press(String(k))}
 const ride=()=>r.d.post33.ride
 menu(2);ck(r.d.post33.tracked&&!r.ferry33.hold,'manual')
 press('g');tick(10);ck(r.ferry33.hold,'assist')
 keys.w=true;tick(3);keys={};ck(!r.ferry33.hold,'takeover')
 press('g');stage('f',()=>r.ferry33.align);press('escape');tick()
 ck(r.ferry33.hold,'abort')
 press('f');until(ride,'board');tick(3)
 ck(r.room.cast.length===3&&r.room.root.parent===r.sc,'actors')
 console.log('Reached airlock')
 const pos=r.foot.x,world=r.room.root.position.clone()
 keys.w=true;tick(8);keys={}
 ck(world.distanceTo(r.room.root.position)>7&&r.foot.x!==pos,'local walk')
 resume();ck(ride(),'restore at sea')
 for(let j=1;j<=3;j++){look(j);ask(j+3,j===3?2:1)}
 console.log('Reached flight deck')
 stage('p',()=>r.focus===2);press('p')
 ck(r.d.post33.time===46,'short')
 r.d.post33.time=.04;tick(2);ck(r.d.post33.miss===1,'retry')
 ask(6);stage('p',()=>r.focus===2);press('p');ck(r.d.post33.time===62,'extra time')
 stage('p',()=>r.d.post33.leg===1)
 resume();ck(r.d.post33.time>0&&r.d.post33.leg===1,'live resume')
 stage('p',()=>r.d.post33.leg===2);stage('p',()=>r.d.post33.power)
 console.log('Reached relay')
 menu(3);until(()=>r.room?.post33===2&&!r.path,'unit')
 press('3');ck(!r.path,'shelf');look(1);ask(4);look(2)
 resume();tick(40);ck(r.room?.post33===2,'restore flat')
 console.log('Reached flat')
 ask(5);ask(6);look(3)
 ck(whole33(r.d.post33),'all witnesses')
 for(let j=0;j<3;j++){
  const b=r.d.post33;b.choice=-1
  stage('p',()=>r.focus===2);press('p');press(String(j+1));tick(3)
  ck(b.choice===j&&r.voice33.clip,'choice '+j);normalize33(s);press('e')
 }
 console.log('Reached decision')
 resume();ck(r.d.post33.choice===2,'saved')
 menu(1);until(()=>r.ferry33.hold,'route back')
 press('f');until(ride,'reboard');ck(r.d.post33.delivered&&r.voice33.clip,'reply')
 stage('f',()=>!ride());press('escape')
 menu(3);until(()=>r.room?.post33===2&&!r.path,'return')
 press('f');until(()=>!r.room&&!r.path,'street');press('f');until(()=>!r.foot,'vehicle')
 press('k');press('4');until(()=>r.room?.venue===3&&!r.tour32&&!r.path,'casino')
 for(let i=3;i<=8;i++){
  if(i!==3){press('k');press(String(i+1));until(()=>r.room?.venue===i&&!r.tour32&&!r.path,'mail '+i)}
  stage(1,()=>r.focus===0)
  press('r');tick(3)
  ck(r.voice33?.clip&&r.voice33.text===post33.forwards[i-3][1]&&ui.innerText.includes(r.voice33.text),'read '+i)
  press('e');ck(!r.voice33,'dismiss')
 }
 ck(r.d.post33.forward===63,'all receipts')
 menu(3);until(()=>r.room?.post33===2&&!r.path,'slot')
 stage(1,()=>r.focus===0);press('p');tick()
 ck(r.d.post33.sent&&r.voice33.text===post33.home[1],'six deliveries')
 resume();ck(r.d.post33.sent,'receipts saved')
 menu(1);until(()=>r.ferry33.hold,'formation')
 press('f');until(ride,'return flight')
 press('k');press('6');until(()=>r.room?.venue===5&&!r.tour32&&!r.path,'exit via K')
 return 'All six forwarding slips, Nightjar, flight, takeover, dock, six conversations and clues, restart, relay, flat, shelf, three outcomes, post flight and casino passed'
}
window.shot33=async name=>{
 const r=run28,d=r.d,f=r.ferry33,b=f.b
 const [m,w,S,X,Y,Z,A,B,C,D]=name.replace('_','').split('.')
 r.menu='';r.converse29=null;r.tour32=null;r.nav=r.path=null;r.view=0;r.zoom=1;r.orbit=r.tilt=0
 r.hidden=false;mute32(r);quiet33(r);r.speech33=null;r.focus=-1
 if(b.ride&&m!=='cab')disembark33(r)
 if(!b.ride&&r.foot)board28(r)
 stopFollow33(r);r.city.climate(d.light=+w)
 b.s=+S||60;renderHull33(r,0)
 if(m==='air'||m==='fly'||m==='dock'){
  if(d.craft!==9)equip28(r,9)
  flank33(r);r.city.stream(d.x,d.z)
  f.hold=b.tracked=true
  if(m==='dock'){latch33(r);f.align.t=+X/100}
  else if(m==='fly'){r.orbit=.66;r.zoom=1.27;r.tilt=.015}
 }else if(m==='cab'){
  if(!b.ride){equip28(r,9);flank33(r);embark33(r,false)}
  Object.assign(b.ride,{x:X/100,z:Y/100,yaw:Z/100})
  r.tilt=A/100;r.view=+B||0;r.eli.o.rotation.y=b.ride.yaw+Math.PI
  if(C!==undefined)interview33(r,+C)
 }else if(m==='book'){toggle28(r,'post33');return true}
 else{
  const p=parcel28(...term33)
  r.city.stream(p.x,p.z);arrive28(r,p);walk28(r)
  if(m==='street'){r.foot.x=p.x+X/100;r.foot.z=p.z+Y/100;r.foot.yaw=Z/100}
  else {
   b.found=31
   open28(r,p,{a:p.a,b:p.b,x:X/100,z:Y/100,yaw:Z/100})
   for(let k=0;k<30;k++)r.room.step(r.time+k*.05,-1,true)
   r.time+=1.5
   if(C!==undefined)interview33(r,+C)
  }
  r.tilt=A/100;r.view=+B||0;r.eli.o.rotation.y=r.foot.yaw+Math.PI
 }
 for(let k=0;k<8;k++)tick28(r,.04)
 hud28(r);tick28(r,.03)
 if(m==='air'){
  const c=r.c,p=f.p,pos=place33(p,+X/10,+Y/10,+Z/10),at=place33(p,+A/10,+B/10,+C/10)
  c.position.set(pos.x,pos.y,pos.z);c.lookAt(at.x,at.y,at.z);c.fov=+D;c.updateProjectionMatrix()
  r.ship.root.visible=false
 }
 await new Promise(ok=>setTimeout(ok,130));r.lens()
 if(name.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.976)
}
