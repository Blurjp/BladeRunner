// Instrumented build only. The real express connection constructs and tears down
// the same room, actor rigs and frame callbacks as a landing from free flight.
;(()=>{
 async function exercise(draw,run){
  const prev=s,raw=localStorage.getItem(slot),grade=grade12
  try{
   if(!draw)grade12=()=>{}
   s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
   intro();startSky19(false,true)
   return await run()
  }finally{
   grade12=grade
   try{if(sky19)skyExit19()}finally{
    if(dockScene19)leaveDock19()
    keys={};s=prev
    if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
    $('msg').textContent='';intro()
   }
  }
 }
 async function load(k){
  openVenue21(k)
  const room=dockScene19
  if(!room?.venue21||!room.primary21||room.floor20!==k||room!==ward18)throw Error('Venue '+k+' not reached')
  const [panels,identity]=await Promise.all([room.ready20,room.people[0].ready21])
  if(!identity||panels.length!==3||!panels.every(Boolean))throw Error('Venue '+k+' has missing art')
  return room
 }
 window.shotVenue21=(k,role=-1,time=1.29)=>exercise(true,async()=>{
  const r=await load(k)
  r.clock=time;r.hideMarkers=true
  if(role>=0){
   if(!warpWard18(role))throw Error('Cannot approach speaker '+role)
   startView20('listen20');r.speaker20=role
  }
  tickWard18(1/60)
  return renderer.domElement.toDataURL('image/jpeg',.98)
 })
 window.verifyVenues21=()=>exercise(false,async()=>{
  let checks=0,walks=0,k=0
  const rooms=[],plans=new Set(),check=(pass,why)=>{
   checks++
   if(!pass)throw Error('Venue '+k+' · '+why)
  }
  const layout=r=>JSON.stringify([r.blocks,r.points,r.slots.map(x=>x.name)])
  let snapshot
  for(;k<6;k++){
   const r=await load(k)
   check(r.guide===0&&r.people.length===3&&r.slots.length===3&&r.points.length===3,'contacts')
   check(r.people[0].caller21===24+k&&r.people[0].skin.userData.identity21,'lead identity')
   check(r.exhibit21.parent===r.sc&&r.motion21&&r.mirror,'room layers')
   check(free16(r,r.x,r.z)&&nearWard18()===-1,'entry')
   const reach=r.grid.field.reduce((x,y)=>x+y,0)
   check(reach>3000,'too little floor')
   plans.add(JSON.stringify(r.blocks))
   if(k===0)snapshot=layout(r)
   r.clock=.44;tickWard18(.03);r.motion21.updateMatrix()
   const pose=r.motion21.matrix.clone()
   r.clock=1.69;tickWard18(.03);r.motion21.updateMatrix()
   check(!r.motion21.matrix.equals(pose),'moving assembly stalled')
   const [x,z]=r.points[0]
   check(Math.hypot(r.exhibit21.position.x-x,r.exhibit21.position.z-z)<4,'missing exhibit near speaker')
   for(const n of [0,1,2,0]){
    r.guide=n
    const [a,b]=r.points[n]
    check(r.slots[n].name===venueCast21(r.station,k,n).name,'wrong speaker')
    check(!r.blocks.slice(0,-3).some(([x,z,w,h])=>Math.abs(x-a)<w&&Math.abs(z-b)<h),'fixture overlaps speaker')
    const path=path16(r,n)
    check(path.length>0,'disconnected contact '+n)
    check(path.every(([x,z])=>free16(r,x,z)),'path clips furniture')
    ;[r.x,r.z]=path[path.length-1]
    tickWard18(.02)
    check(nearWard18()===n,'unreachable interaction '+n)
    check(warpWard18(n)&&free16(r,r.x,r.z),'meeting point '+n)
    startView20('listen20');r.speaker20=n;tickWard18(.03)
    check(r.c.fov<=45&&r.c.position.toArray().every(Number.isFinite),'close camera')
    startView20('walk')
    walks++
   }
   rooms.push({name:venueNames21[k],blocks:r.blocks.length,reach,lights:r.lamps.length})
  }
  check(plans.size===6,'repeated plan')
  const again=await load(0)
  check(layout(again)===snapshot,'unstable revisit')
  return {checks,walks,rooms}
 })
})()
