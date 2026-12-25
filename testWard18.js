// Developer-only checks for each live venue and its four contacts.
window.verifyWard18=()=>{
 const check=(x,m)=>{if(!x)throw Error('Night district · '+m)}
 const grade=grade12,muted=s.mute15,old=keys,report=[]
 try{
  grade12=()=>{};s.mute15=true;keys={}
  for(let i=0;i<6;i++){
   const r=openWard18(i)
   check(free16(r,r.x,r.z),'invalid entry '+i)
   check(nearWard18()===-1,'entry overlap '+i)
   check(r.people.length===4,'missing residents '+i)
   const m=r.people[0].skin.material
   check(r.people.every(n=>n.o.visible&&n.skin.material!==actors[0].userData.skin.material),'shared materials')
   const walk=[]
   for(let p of r.people){
    check(p.id===4*i+walk.length,'incorrect resident ID')
    const route=path16(r,p.id%4)
    check(route.length>0&&route.length<110,'no route to '+p.id)
    r.guide=p.id
    for(let [x,z] of route){
     check(free16(r,x,z),'blocked path')
     r.x=x;r.z=z
    }
    tickWard18(.03)
    check(nearWard18()===p.id,'cannot speak to '+p.id)
    check(warpWard18(p.id),'meeting blocked '+p.id)
    tickWard18(.03)
    check(free16(r,r.x,r.z),'meeting inside prop')
    check(nearWard18()===p.id,'wrong meeting')
    walk.push(route.length)
   }
   keys.w=true
   for(let j=0;j<9;j++)tickWard18(1/15)
   check(free16(r,r.x,r.z)&&Math.hypot(r.x-r.people[3].x,r.z-r.people[3].z)>.38,'collision failure '+i)
   keys={}
   report.push({venue:i,walk})
   dropWard18()
  }
  return report
 }finally{dropWard18();keys=old;grade12=grade;s.mute15=muted}
}
window.shotWard18=(venue=0,id=-1)=>{
 const r=openWard18(venue)
 r.hideMarkers=true
 if(id>=0)warpWard18(id)
 r.clock=1.74
 tickWard18(.055)
 return renderer.domElement.toDataURL('image/jpeg',.969)
}
