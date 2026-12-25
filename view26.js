window.begin26=async()=>{
 if(port24)leave24()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
 file26().started=true;depart26();await port24.ready
 return port24.mode
}
window.look26=async(kind,clean=false)=>{
 const k=Number(kind.match(/\d+/)?.[0]||0),name=kind.replace(/\d+/,'')
 let r=port24
 const a=file26()
 halt24(r)
 if(r.site26)dropSite26(r)
 if(name==='street'||name==='pilot'){
  dock24(name==='street'?3:2,false)
  const pos=waypoint26(k),before=k?waypoint26(k-1):{x:0,z:0}
  a.location={x:before.x,z:before.z,y:25,yaw:Math.atan2(before.x-pos.x,before.z-pos.z),dist:k*160,nextX:pos.x,nextZ:pos.z,count:k}
  launch26(r,false);await r.ready;pilot26()
  for(let j=0;j<450&&Math.hypot(r.open25.position.x-pos.x,r.open25.position.z-pos.z)>63;j++)tick24(.05)
  await new Promise(res=>setTimeout(res,290))
 }else{
  dock24(2,false)
  const p=waypoint26(k),next=waypoint26(k+1)
  a.location={...p,y:18,yaw:0,count:k+1,nextX:next.x,nextZ:next.z,dist:(k+1)*160};a.room=-1
  launch26(r,false);await r.ready
  if(name==='chart')map26()
  else{
   enterStop26(k);await r.ready
   const q=r.site26,m=stop26(k)
   q.z=3.03;q.x=.24
   if(name==='face'||name==='other'){const n=+(name==='other');q.z=-1.23;say24([[m.cast[n],m.lines[n][0]]],stroll26)}
   if(name==='item'){q.reveal=true;evidence26()}
   if(name==='machine'||name==='open'){
    a.met|=3<<(k*2);a.tags|=1<<k
    if(name==='open'){a.dials[k]=m.code.map(n=>n-1);a.solved|=1<<k}
    machine26()
   }
   if(name==='talk')witness26(0)
  }
 }
 for(let j=0;j<(r.mode==='drive'?2:24);j++)tick24(.05)
 const c=r.site26?.c||r.c
 if(clean){c.clearViewOffset();c.aspect=cam.aspect;c.updateProjectionMatrix()}
 r.paint()
 return clean?renderer.domElement.toDataURL('image/jpeg',.96):[r.mode,renderer.info.memory]
}
