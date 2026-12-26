window.suite42=async()=>{
 let r=run28,steps=0,loads=0
 const k=s=>keyAction28(r,String(s)),d=()=>r.d.cross41,q=()=>r.stage38.walk39,p=()=>r.d.half39.pos
 const ck=(ok,m)=>{if(!ok)throw Error(m+' / '+JSON.stringify([p(),d(),q()?.target,q()?.near,q()?.cross,ui.innerText.slice(0,158)]))}
 const valid=()=>{upgrade42(s);valid39(s);validate40(s);validate41(s)}
 const tick=(n=1)=>{for(let i=0;i<n;i++){tick28(r,.085);steps++}}
 const wait=n=>new Promise(ok=>setTimeout(ok,n))
 async function load(){
  valid();const old=JSON.parse(JSON.stringify(d())),pos={...p()}
  await wait(250);k('l');if(run28)throw Error('Exit failed')
  await wait(500);normalize18(JSON.parse(localStorage.getItem(slot)));loadSave();start28();r=run28;await wait(200)
  ck(d().rail.z===old.rail.z&&Math.abs(p().z-pos.z)<.00001&&d().ship.phase===old.ship.phase&&d().ship.z===old.ship.z,'Resume')
  valid();loads++
 }
 function walk(index,key){
  const sc=r.stage38.sc,actor=q().actor,cam=r.c
  k(key);ck(q().target===index,'Destination '+index)
  let i=0
  while(q().target>=0&&i++<2200){
   const {x,z}=p()
   tick()
   ck(Math.hypot(p().x-x,p().z-z)<.394&&inside40(p().x,p().z),'Continuous walk')
   ck(r.c===cam&&sc===r.stage38.sc&&actor===q().actor,'Same live player')
  }
  ck(q().near===index&&q().target===-1,'Arrive at '+index)
  valid()
 }
 const answer=s=>{for(const a of s.split(' ')){const opts=answers41(d()),j=opts.findIndex(x=>x[1]===a);ck(j!==-1,'Option '+a);k(j+1);tick();valid()}}
 const ride=(n,limit=450)=>{
  for(let j=0;j<limit&&d().rail.target>=0;j++){
   let offset=p().z-d().rail.z
   tick()
   ck(Math.abs(p().z-d().rail.z-offset)<.0001,'Car motion')
  }
  ck(d().rail.stop===n&&d().rail.door===1,'Arrived');valid()
 }
 s.mute15=true;k('o');k(0);tick(1)
 const tag=()=>boardTag42(d(),p())
 k('i');ck(ui.querySelectorAll('.casebook41 article').length===8,'Eight cases');k('escape')
 walk(42,'b')
 console.log('Pier reached',p(),steps)
 const airframe=q().trip.dock.hull,eli=q().actor.a.o,scene=r.stage38.sc
 const seen=new Set(),board=()=>{
  const cam=r.c.position.clone(),from={...p()}
  tick();valid();seen.add(tag())
  ck(scene===r.stage38.sc&&eli===q().actor.a.o&&airframe===q().trip.dock.hull,'No swap')
  ck(Math.hypot(p().x-from.x,p().z-from.z)<.39,'No warp')
  ck(eli.visible&&Number.isFinite(eli.position.y)&&Number.isFinite(cam.distanceTo(r.c.position)),'Visible Eli')
 }
 keys={w:true}
 for(let j=0;j<17;j++)board()
 keys={}
 ck(p().x< -39&&tag()!=='','Manual boarding')
 k('e')
 for(let j=0;j<109&&q().way42;j++)board()
 ck(tag()==='chair','Reached chair')
 k('e');for(let i=0;i<22;i++)board()
 ck(tag()==='seat','Took seat');console.log('Sitting',steps,JSON.stringify(eli.position))
 k('e');tick(6);k('escape');tick(18);ck(tag()==='seat'&&!d().ship.pilot,'Aborted')
 k('e');tick(58);ck(d().ship.phase==='free'&&eli.visible,'VTOL')
 keys={w:true,e:true};tick(18);keys={}
 ck(d().ship.z>46&&d().ship.y>17,'Flying')
 k('v');tick();k('v');tick()
 console.log('Flying',steps)
 await load()
 const inside=q().actor.a.o,world=r.stage38.sc
 k(4);tick(330)
 ck(d().ship.stop===3&&tag()==='seat'&&p().x< -41,'Landed seated')
 k('f');tick(22);ck(tag()==='chair','Stood up')
 k('r');tick(125);ck(p().x> -36.47&&!q().way42&&q().actor.a.o===inside&&world===r.stage38.sc,'Walked out')
 console.log('Saltworks',steps)
 walk(25,1);k('e');tick();ck(d().cue==='A'&&r.voice33?.clip?.[2]>0,'Yusuf');answer('Aa A2 -')
 walk(27,3);k('e');tick();answer('C2 -')
 walk(40,'y');k('e')
 for(let j=0;j<410&&(q().waitFor!==-1||q().cross);j++)tick()
 ck(p().x>33.22&&d().rail.stop===3,'Board recalled metro')
 k(5);tick(31);ck(d().rail.target===4&&d().rail.speed>0,'Train')
 await load();ride(4);k('e');tick(51)
 ck(p().x<31.2,'Exit train')
 walk(32,2);k('e');tick();answer('Bc B2 ride -')
 k('i');walk(25,5);k('e');tick();answer('opt o2 -');ck(d().files[4].ending===2,'Hearing')
 console.log('New case filed',steps)
 walk(45,'b');k('e');tick(90);ck(tag()==='chair','Walk aboard')
 k('e');tick(26);k('e');tick(56);k(5);tick(313);ck(tag()==='seat','Seat at Highgarden')
 k('f');tick(22);k('r');tick(140)
 walk(41,'y');k('e');tick(50);ck(p().x>33.22,'Board return');k(1);ride(0);k('e');tick(50)
 walk(0,8);k('e');tick();ck(r.d.half39.cue==='cold','Back at prior task')
 valid();return {steps,loads,seen:[...seen],stops:z41.length}
}

// Capture the actual WebGL scene and its normal HUD. Only the starting
// location, flight state and elapsed time are set by the capture harness.
window.take42=async name=>{
 const [id,type,v]=name.replace('_','').split('.')
 if(id!=='tide')return take41(name)
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39
 q.book=q.map=false;q.page=0;q.way42=null;q.cross=0;q.waitFor=-1
 d.focus=-1;close41(d);close40(r.d.court40);set39(h,'walk')
 q.trip.train.restore(freshMetro41(3));Object.assign(d.ship,park41(3));d.board=foot42()
 const marks={
  pier:[-30.19,235.68,1.226,.045],gate:[-33.68,232.88,1.53,.076],
  ramp:[-37.42,233.07,1.57,.051],entry:[-39.69,233,1.57,-.003],
  walk:[-41.09,233,-3.1,-.041],chair:[-41.79,235.18,3.14,-.072],
  stand:[-41.73,234.87,-.22,-.052],leave:[-39.88,233,-1.57,-.078],out:[-36.71,233,-1.58,.063],
  dock:[0,192,3.14,.107],red:[-7.5,210,3.11,.106],flood:[.01,235,2.5,.205],
  arcade:[0,258,3.14,.127],bank:[7.39,277,3.14,.124],
  crown:[2.43,272,2.38,.147],lark:[-17.7,275,2.94,.081],
  vale:[-10.4,303,3.015,.122],rail:[24.2,228.8,-2.095,.038],
  train:[34,229.61,3.14,0,1],cases:[-12,228,3,.17],map:[12,287,3.1,.1]
 }
 const [x,z,yaw,pitch,first]=marks[type]||marks.chair
 Object.assign(p,{x,z,yaw,pitch:pitch||0,first:!!first})
 if(type==='train')q.trip.train.send(4)
 if(type==='seat'||type==='sitting'){d.board.phase='seat'}
 if(['chase','cockpit','cruise','air'].includes(type)){
  const [x,y,z,yaw]=type==='air'?[-30,34,269,-2.04]:type==='cruise'?[-37,23,202,-2.43]:[-37,28,245,-2.415]
  Object.assign(d.ship,{x,y,z,yaw,pilot:true,phase:'free',bank:-.077,view:type==='cockpit'})
  d.board.phase='air'
 }
 if(/^[sic]\d/.test(type)){
  const i=+type.slice(1),[,u,w]=venues41[i]
  Object.assign(p,{x:u,z:w+(type[0]==='i'?.55:3.72),yaw:Math.PI,first:type[0]==='i',pitch:-.043})
  if(type[0]!=='i')part41(d,i)
  if(type[0]==='c')answer41(d,0)
 }
 enter39(r)
 if(type==='cases')keyAction28(r,'i')
 if(type==='map')keyAction28(r,'n')
 for(let i=0;i<+(v||39);i++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,250));r.lens();return true
}

// A single uninterrupted input trace. No coordinates or camera transforms
// are supplied after frame zero. The game advances twice for each frame.
window.ferryClip42=async()=>{
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39,a=d.ship
 Object.assign(a,park41(3))
 Object.assign(p,{x:-33.15,z:233,yaw:Math.PI/2,first:false,pitch:.018})
 d.board=foot42();set39(h,'walk');enter39(r)
 const press=k=>keyAction28(r,k)
 const sc=r.stage38.sc,body=q.actor.a.o,hull=q.trip.dock.hull
 let phase='start',elapsed=0,n=0
 const go=(x,key)=>{phase=x;elapsed=0;if(key)press(key)}
 for(let i=0;i<4;i++)tick28(r,.037)
 await new Promise(ok=>setTimeout(ok,540))
 window.nextFrame42=()=>{
  const tag=boardTag42(d,p)
  if(phase==='start'&&elapsed>5){keys={w:true};go('walk')}
  if(phase==='walk'&&p.x< -39.95){keys={};go('aisle','e')}
  if(phase==='aisle'&&!q.way42&&tag==='chair')go('wait')
  if(phase==='wait'&&elapsed>4)go('sit','e')
  if(phase==='sit'&&tag==='seat')go('ready')
  if(phase==='ready'&&elapsed>6)go('launch','e')
  if(phase==='launch'&&a.phase==='free'){keys={w:true,e:true};go('manual')}
  if(phase==='manual'&&elapsed>12){keys={};go('approach','5')}
  if(phase==='approach'&&a.stop===4&&tag==='seat')go('land')
  if(phase==='land'&&elapsed>5)go('rise','f')
  if(phase==='rise'&&tag==='chair')go('leave','r')
  if(phase==='leave'&&p.x> -36&&!q.way42){keys={w:true};go('street')}
  if(phase==='street'&&elapsed>33){keys={};go('finish')}
  if(phase==='finish'&&elapsed>6)return null
  for(let i=0;i<2;i++)tick28(r,1/24)
  if(sc!==r.stage38.sc||q.actor.a.o!==body||q.trip.dock.hull!==hull||!body.visible)throw Error('Discontinuous player '+phase)
  if(++n>465)throw Error('Trace stalled at '+phase+' '+tag)
  elapsed++;r.lens()
  return [phase,renderer.domElement.width,renderer.domElement.height,renderer.domElement.toDataURL('image/jpeg',.964).split(',')[1]]
 }
}
