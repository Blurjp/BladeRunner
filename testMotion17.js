// Offline harness only. Inspect animated world-space joint positions and drift.
window.verifyMotion17=()=>{
 const start=JSON.stringify(s)
 const check=(v,msg)=>{if(!v)throw Error('Character studio / '+msg)}
 const report={actors:0,plantSamples:0,slip:0,swing:0,reach:0,jaw:0}
 try{
  const r=studio17(0,'Walk'),a=pose17.get(r.o),b=a.bones
  const step=(n=1)=>{for(let i=0;i<n;i++)updateStudio17(1/60)}
  step(40)
  let prev=null
  for(let i=0;i<130;i++){
   step()
   let f=b.foot_r.getWorldPosition(vec12()).add(r.travel)
   if(a.plant[0]){
    if(prev){report.plantSamples++;report.slip=Math.max(report.slip,f.distanceTo(prev))}
    prev=f
   }else prev=null
   report.swing=Math.max(report.swing,f.y)
  }
  check(report.plantSamples>27&&report.slip<.008,'ankle drift '+JSON.stringify(report))
  check(report.swing>.2,'no clearance')
  travel17(r,1);step(50);check(a.dx>.95&&Math.abs(a.dz)<.05,'lateral travel')
  r.action='Run';travel17(r,2);step(50);check(a.run>.95&&a.dz<-.95,'running backward')
  r.action='Idle';step(60)
  const hand=b.hand_r.getWorldPosition(vec12())
  r.action='Reach';r.age=0;step(60)
  report.reach=hand.distanceTo(b.hand_r.getWorldPosition(vec12()))
  check(report.reach>.28&&r.reader17?.group.visible,'wrist extension or scan panel missing')
  r.action='Talk';r.age=0;step(45)
  report.jaw=r.skin.morphTargetInfluences[r.skin.morphTargetDictionary.JawOpen]
  check(report.jaw>.05,'facial performance')
  const q=b.head.quaternion.clone();r.paused=true;step(30)
  check(q.angleTo(b.head.quaternion)<1e-6,'paused drift')
  for(let id=0;id<6;id++){
   const t=studio17(id,'Run',id%3)
   step(15)
   const st=pose17.get(t.o)
   check(t.skin.geometry!==actors[id].userData.skin.geometry,'shared mutable cloth')
   for(let bone of Object.values(st.bones))check(Math.abs(bone.quaternion.length()-1)<.0001,'pose '+id+' '+bone.name)
   restore17(t.o)
   for(let [bone,c] of st.saved)check(c.equals(bone.quaternion),'additive drift')
   report.actors++
  }
 }finally{exitStudio17()}
 check(!rehearsal17&&JSON.stringify(s)===start,'save mutation')
 return report
}
window.shotMotion17=(i=0)=>{
 const [id,mode,light,age,az,close]=[
  [0,'Walk',0,42,-.55,false],[1,'Talk',1,43,-.31,true],[0,'Reach',0,61,-.97,false],
  [4,'Run',2,39,1.13,false],[2,'Talk',0,42,.26,true],[5,'Sidestep',0,40,.08,false]
 ][i]
 const r=studio17(id,mode,light)
 r.azimuth=az;r.close=close;r.centered=true
 for(let j=0;j<age;j++)updateStudio17(1/60)
 renderStudio17(0)
 const image=renderer.domElement.toDataURL('image/jpeg',.96)
 r.centered=false;renderStudio17(0)
 return image
}
