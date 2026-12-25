window.begin27=async()=>{
 if(port24)leave24()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
 state27().intro=true;dispatch27();await port24.ready
 return port24.mode
}
window.look27=async(kind,clean=false)=>{
 const i=Number(kind.match(/\d+/)?.[0]||0),name=kind.replace(/\d+/,'')
 const r=port24,a=state27()
 halt24(r)
 if(r.foot27)dropFoot27(r)
 const p=waypoint26(i),prior=i?waypoint26(i-1):{x:0,z:0}
 const flight=name==='flight',k=flight?2:name==='rover'?3:name==='yacht'?4:name==='ship'?5:2
 dock24(k,false)
 const at=flight?prior:p,n=flight?i:i+1,target=waypoint26(n)
 a.log.location={...at,y:flight?27:4,yaw:flight?Math.atan2(prior.x-p.x,prior.z-p.z):0,count:n,nextX:target.x,nextZ:target.z,dist:n*160}
 a.log.k=k;a.echo=(1<<n)-1;a.decisions=Array(i).fill(1);a.clues=a.heard=(1<<(2*i))-1
 for(let z=0;z<i;z++)a.settings[z]=signature27(z)
 launch26(r,false);await r.ready
 if(flight){
  r.open25.setPilot(true)
  for(let j=0;j<440&&Math.hypot(r.open25.position.x-p.x,r.open25.position.z-p.z)>79;j++)tick24(.05)
 }else{
  alight27(i);await r.ready
  const q=r.foot27
  const pose=(dx,dz,yaw,tilt=0)=>{
   q.x=q.stop.x+dx;q.z=q.stop.z+dz;q.yaw=yaw;q.face=Math.PI-yaw;q.tilt=tilt
  }
  if(['walk','hud','kiosk'].includes(name))pose(name==='walk'?1.68:0,name==='walk'?6.18:8.1,name==='walk'?-.25:0,-.15)
  if(name==='crowd')pose(-9,1.6,-Math.PI/2,-.37)
  if(name==='rain')pose(-11,3,-Math.PI/2,-.36)
  if(name==='corner')pose(7.43,7.71,-.69,-.46)
  if(['yacht','rover','ship','kite'].includes(name))pose(21-q.width*.6-3.5,13.8+q.length*.54+2.2,.75,-.32)
  if(name==='face'||name==='other'){
   const j=+(name==='other');pose(j?1.5:-1.5,2.74,0)
   use27(j)
  }
  if(name==='signal'){pose(5,1.3,0);q.focus=3;state27().settings[i]=[signature27(i)[0],0];signal27()}
  if(name==='gauge'){pose(-5,1.31,0);use27(2)}
  if(name==='road'){pose(2.1,7.3,-.09,-.33);q.face=-2.6}
 }
 for(let j=0;j<(flight?2:17);j++)tick24(.05)
 await new Promise(ok=>setTimeout(ok,130))
 if(clean){r.c.clearViewOffset();r.c.aspect=cam.aspect;r.c.updateProjectionMatrix()}
 r.paint()
 return clean?renderer.domElement.toDataURL('image/jpeg',.96):[r.mode,renderer.info.memory]
}
