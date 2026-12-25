// Included only in developer builds.
window.verifyImpact17=()=>{
 const draw=grade12,report=[]
 const check=(cond,msg)=>{if(!cond)throw Error('Impact 17 / '+msg)}
 grade12=()=>{}
 try{
  for(const i of [0,1,3,4]){
   lab17(i)
   const t=bay,b=t.body,mass=b.mass()
   for(let j=0;j<260&&!t.impact;j++){t.clock+=1/90;step12(t,1/90)}
   check(t.hit17&&t.health===0,'no crash '+i)
   check(t.dents>0&&t.split.size>0,'no deformation '+i)
   check(t.shards.some(o=>o.kind==='glass')&&t.shards.some(o=>o.kind==='panel'),'missing debris '+i)
   check(t.shards.some(o=>new V().copy(o.rb.angvel()).length()>1),'no angular velocity '+i)
   const err=mass-b.mass()-t.shards.reduce((n,o)=>n+o.rb.mass(),0)
   check(Math.abs(err)<.1,'mass drift '+err)
   const balance=new V().copy(b.linvel()).multiplyScalar(b.mass())
   for(const {rb} of t.shards)balance.addScaledVector(rb.linvel(),rb.mass())
   const residual=balance.distanceTo(t.hit17.momentum)/mass
   check(residual<.0001,'momentum drift '+residual)
   check(clockLab17(t,1)===.22,'auto slow motion')
   const origin=new V().copy(t.shards[0].rb.translation())
   for(let j=0;j<25;j++){t.clock+=1/90;step12(t,1/90);updateImpact17(t,1/90)}
   check(origin.distanceTo(t.shards[0].rb.translation())>.04,'part stuck '+i)
   check(t.bursts17.length&&t.bursts17[0].lines.visible,'sparks')
   keyLab17(t,' ');keyLab17(t,'c')
   check(clockLab17(t,.1)===0&&t.lab17.az>0,'paused orbit')
   keyLab17(t,' ');keyLab17(t,'s')
   check(clockLab17(t,.1)===.1,'live time')
   for(let j=0;j<140;j++)updateImpact17(t,.05)
   check(!t.bursts17.length&&!t.lamp.intensity,'plume cleanup')
   report.push({i,speed:t.impact,kJ:Math.round(t.hit17.joules/1000),dents:t.dents,parts:t.shards.length,split:[...t.split],massError:err,momentumErrorPerKg:residual})
  }
  for(const speed of [5,12]){
   start12(0)
   const t=bay,b=t.body
   b.setTranslation({x:206.2,y:.02,z:0},true);b.setLinvel({x:speed,y:0,z:0},true)
   for(let j=0;j<100&&!t.impact;j++)step12(t,1/90)
   check(t.dents>0&&t.health>0&&t.wear17>0,'drivable dent')
   check(speed===5?t.shards.length===0:t.shards.length>0,'impact threshold')
   report.push({speed,dents:t.dents,parts:t.shards.length,health:t.health,wear:t.wear17})
  }
  start12(0)
  const t=bay,other=t.cars[0],pos=other.rb.translation()
  t.body.setTranslation({x:pos.x-9,y:.01,z:pos.z},true)
  t.body.setLinvel({x:25,y:0,z:0},true)
  for(let j=0;j<65&&!t.impact;j++)step12(t,1/90)
  check(other.crashed&&t.trafficDents17>0&&t.dents>0,'two-car response')
  check(t.hit17.speed<t.hit17.closing,'reduced mass')
  report.push({traffic:true,otherDents:t.trafficDents17,deltaV:t.hit17.speed})
  return report
 }finally{grade12=draw;close11();intro()}
}
window.shotImpact17=(i=0,secondsAfter=.32,az=0,zoom=1)=>{
 const draw=grade12
 grade12=()=>{}
 try{
  lab17(i)
  const t=bay
  t.lab17.az=az;t.lab17.zoom*=zoom
  for(let j=0;j<270&&!t.hit17;j++){t.clock+=1/90;roam12(t,1/90)}
  if(!t.hit17)throw Error('lab missed impact')
  const at=t.clock+secondsAfter
  for(;t.clock<at;){t.clock+=1/90;roam12(t,1/90)}
  clockLab17(t,0)
 }finally{grade12=draw}
 roam12(bay,0)
 return renderer.domElement.toDataURL('image/jpeg',.96)
}
