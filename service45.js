// Shot selection stays inside the furnished booth. A real counter is
// visible on approach and after the meal, even outside the conversation.
const mealShots45={
 chair:'simon',saved:'simon',sticky:'chair',tin:'wide',lid:'tin',receiver:'lid',eve:'phone',
 new:'wide',hearing:'wide',ticketBack:'tin',escort:'wide',saving:'tin',friday:'phone',
 askEve:'phone',earned:'tin',string:'phone',slow:'wide',paper:'simon',
 printer:'paper',blank:'paper',seal:'paper',blue:'paper',edge:'paper',tab:'paper',
 normal:'simon',published:'simon',burnt:'simon',stubs:'simon',pencil:'paper',
 answer:'mark',signed:'mark',drawn:'mark',price:'simon',rail:'rail',paid:'rail',shared:'rail',
 returned:'rail',push:'send',paidBack:'send',sharedBack:'send',returnedBack:'send',
 read:'far',turn:'far',pencilTime:'far',ask:'send',chairNote:'note',yes:'note',mug:'wide',
 upstairs:'wide',space:'wide',aside:'simon',scrape:'chair',guest:'seat',centre:'seat',host:'seat',end:'seat',
 visitTwo:'return',visitThree:'return',againKit:'tin',againShare:'rail',againEli:'chair',exit:'seat'
}
function poseTable45(b,time,seconds,active){
 const phase=b?.node||'',fade=(a,d)=>smooth42((seconds-a)/d)
 const show=active?fade(0,.7):1
 const open=!b||['chair','saved','sticky','tin','lid'].includes(phase)?0:phase==='receiver'?fade(0,.54):1
 const send=['paidBack','sharedBack','returnedBack'].includes(phase)?fade(0,.6):
  ['read','turn','pencilTime'].includes(phase)?1:phase==='ask'?1-fade(0,.6):0
 const chair=phase==='scrape'?.74*fade(0,.45)+.26*fade(.65,.22):
  b?.done||['guest','centre','host'].includes(phase)?1:0
 const seat=b?.done?1:phase!=='scrape'&&chair===1?fade(0,.44):0
 const write=phase==='pencilTime'?fade(0,1.6):phase==='yes'&&b.note?fade(0,.65):
  ['signed','drawn'].includes(phase)?fade(0,.95):b?.mark?1:0
 return {phase,open,send,chair,seat,write,progress:show,time,seconds}
}
function frameTable45(r,q,b,pose,props){
 const c=r.c,t=pose.seconds,tag=b.node,print=r.d.cross41.photo45,f=r.stage38
 const shot=print>=0&&(tag==='visitTwo'||tag==='visitThree')?'print'+print:
  tag==='exit'&&print>=0?'simon':mealShots45[tag]
 if(shot==='simon'){
  view44(r,q,{hearing44:{who:33}})
  return
 }
 const [from,at,angle]=boothShots45[shot]
 const focus=new V(...at).add(props.g.position)
 const rest=new V(...from).add(props.g.position)
 const dolly=1-Math.exp(-t*.37)
 c.position.copy(rest).lerp(focus,.026*dolly)
 c.position.x+=Math.sin(t*.72)*.005
 if(['guest','centre','host'].includes(tag)){
  c.position.y+=.302*(1-pose.seat)
  c.position.z-=.173*(1-pose.seat)
 }
 if(tag==='yes')focus.y-=.024*Math.sin(Math.PI*clamp(t/.8,0,1))
 c.near=.083;c.far=2000;c.lookAt(focus)
 c.fov=angle;c.updateProjectionMatrix()
 f.focus=0;f.exposure=.91
}
function service45(T,sc){
 let props=null,lastCar=null
 const effects=foley45()
 const [x,z]=tablePoint45()
 function step(r,q,d,p,dt){
  const b=d.supper45,active=!!d.atTable45,c=r.c
  const inView=active||(!d.deck44&&d.level===-1&&!d.ship.pilot&&Math.hypot(p.x-x,p.z-z)<23)
  if(inView&&!props)props=teaService45(T,sc)
  const pose=poseTable45(b,r.time,active?q.clock:10,active)
  if(props){
   props.g.visible=inView
   if(inView)props.step(b,pose,d.photo45)
  }
  effects.step(b,pose,active)
  if(d.line45){lastCar=null;view39(r,{at:4,cue:'eve'},q,65);return}
  if(active){lastCar=null;frameTable45(r,q,b,pose,props);return}
  // Carry the moving lift camera through the first steps on the landing.
  if(d.elevator?.from!=null){
   lastCar={pos:c.position.clone(),quat:c.quaternion.clone(),angle:c.fov,t:0}
  }else if(lastCar){
   const a=lastCar
   if(d.ship.pilot||d.phone44||d.hearing44||d.site>=0||c.position.distanceTo(a.pos)>16||(a.t+=dt)>=.53){
    lastCar=null;return
   }
   const alpha=1-smooth42(a.t/.53)
   c.position.lerp(a.pos,alpha);c.quaternion.slerp(a.quat,alpha)
   c.fov+=(a.angle-c.fov)*alpha;c.updateProjectionMatrix()
  }
 }
 return {step,dispose(){effects.dispose();props?.dispose();props=null;lastCar=null}}
}
