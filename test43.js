window.suite43=async()=>{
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
 k('i');ck(ui.querySelectorAll('.casebook41 article').length===12,'Twelve cases');k('escape')
 walk(56,'b')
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
 const a=()=>d().ship
 const run=(done,limit=620)=>{
  let i=0
  while(!done()&&i++<limit){tick();valid()}
  ck(done(),'Timeout '+done)
 }
 const mark=(x,z)=>{
  k('k');tick()
  ck(q().chart43&&ui.querySelector('.chart43 svg'),'Chart')
  q().mark43=fieldPick43(x,z);ck(q().mark43,'Pick '+x+','+z)
  k('j');tick()
  ck(!q().chart43&&a().dest===7&&activeAuto43(a()),'Departure')
 }
 const exit=()=>{k('r');run(()=>!q().way42);ck(!tag(),'Walk outside')}
 const fly=()=>{k('e');run(()=>tag()==='seat');k('e');run(()=>a().phase==='free')}
 const stand=()=>{k('f');run(()=>tag()==='chair')}
 const lift=()=>{k('t');run(()=>!!d().elevator);run(()=>!d().elevator)}
 const deck=()=>{k('b');run(()=>tag()==='chair')}
 const ack=tag=>console.log('Check43',tag,steps)
 k('c');tick();ck(a().phase==='hold','Hold')
 stand();keys={s:true};tick(13);keys={}
 ck(tag()==='cabin'&&Math.abs(p().z-a().z)<.75,'Hold walk')
 k('e');run(()=>tag()==='chair');k('e');run(()=>tag()==='air')
 k('c');ck(a().phase==='free','Manual')
 mark(-19.36,355.47);stand()
 const passenger=q().actor.a.o,airframe1=q().trip.dock.hull
 keys={s:true};tick(18);keys={}
 const offset=p().z-a().z
 ck(offset<0&&a().pilot,'Underway')
 tick(28);ck(Math.abs(p().z-a().z-offset)<.001&&passenger.visible&&q().trip.dock.hull===airframe1,'World lock')
 ack('Passenger')
 await load()
 run(()=>!a().pilot&&!a().hatch)
 ck(d().level===24&&Math.abs(p().z-a().z-offset)<.001&&tag()==='cabin','Remain standing after landing')
 exit();ack('Roof')
 k('t');run(()=>!!d().elevator);tick(13);valid()
 await load();run(()=>!d().elevator)
 ck(d().level===-1,'Ground')
 walk(37,1);k('e');tick();ck(d().cue==='A'&&r.voice33?.clip?.[2]>0,'Maren');answer('Aa A2 -')
 walk(39,3);k('e');tick();answer('C2 -')
 walk(54,'y');k('e');run(()=>q().waitFor===-1&&!q().cross)
 ck(p().x>=33.22,'Board metro')
 k(7);tick();ride(6);k('e');tick(57)
 walk(44,2);k('e');tick();answer('Bc B2 ride -')
 k('i');walk(37,9);k('e');tick();answer('opt o2 -')
 ck(d().files[8].ending===2,'Two Coats')
 ack('Case filed')
 keys={s:true};tick(44);keys={};tick()
 ck(liftNear43(d(),p())===24,'Door lift');lift()
 deck();fly();mark(3.43,435.49);run(()=>tag()==='seat')
 ck(d().level===-1&&a().field,'Street landing')
 stand();exit();walk(46,4);k('e');tick();ck(d().site===33,'Dawn Bureau');k('escape')
 ack('Meridian')
 walk(62,'b');k('e');run(()=>a().phase==='park');k('e');run(()=>tag()==='chair')
 fly();mark(85.5,240);run(()=>tag()==='seat')
 ck(d().level>=76,'Outer bank roof')
 stand();exit();lift()
 ck(zone41(p())==='Glass Bank','On bank')
 walk(55,'y');ack('Outer bank crossing')
 valid()
 return {steps,loads,seen:[...seen],stops:z41.length}
}

// Stills use the released scene, player, props, camera, HUD and post pass.
window.take43=async name=>{
 const [id,type,v]=name.replace('_','').split('.')
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39
 q.chart43=q.book=q.map=false;q.page=0;q.way42=q.ground43=null;q.cross=0;q.waitFor=-1
 d.focus=-1;close41(d);close40(r.d.court40);set39(h,'walk')
 q.trip.train.restore(freshMetro41(5));Object.assign(d.ship,park41(5));d.board=foot42();d.level=-1;d.elevator=null
 const marks={
  entry:[.31,321,3.14,.122],spire:[-1,390,3.095,.21],link:[-32,456.8,1.478,.12],
  bell:[-18.1,341,-3.02,.129],clock:[17,407,2.96,.145],
  pearl:[12,372,3.138,.18],train:[34,361.68,3.14,0,1],rail:[24.5,359,-2.11,.124],
  copper:[-71.28,175,-3.13,.19],glass:[72.71,315,3.131,.259],pier:[-30,366.24,1.321,.046],
  bridge:[0,391,3.14,.077],street:[-9,437.88,-1.96,.12],pad:[12,434,1.64,.06],
  rooftop:[-2.21,355.44,1.56,.04],look:[-3.87,349.79,-.91,-.24],lift:[-7.5,347.05,-.23,-.12],
  book:[-12,371,3,.17],map:[12,433,3,.17]
 }
 const [x,z,yaw,pitch,first]=marks[type]||marks.bell
 Object.assign(p,{x,z,yaw,pitch:pitch||0,first:!!first})
 if(type==='train')q.trip.train.send(6)
 const a=d.ship
 if(['street','pad','rooftop','look','lift'].includes(type)){
  d.level=['pad','street'].includes(type)?-1:25
  Object.assign(a,d.level<0?{x:1.5,z:435.61,stop:6}:{x:-7.5,y:62.29,z:355,stop:5},{field:true,roof:d.level})
  if(type==='lift')d.elevator={id:25,s:.42,up:false}
 }
 if(['cruise','fly','land','night','glassair','pilot','chart','walk','aft'].includes(type)){
  const [x,y,z,yaw]=({cruise:[-43,56,301,-2.57],fly:[-32,55,403,-2.19],land:[3.4,8.5,435.38,-3.14],night:[-70.9,29,316,-3.01],glassair:[66,73,327,2.35],pilot:[-34,34,335,-2.35]})[type]||[-35,55,339,-2.46]
  Object.assign(a,{x,y,z,yaw,pilot:true,phase:'free',bank:0,view:type==='pilot'||type==='walk'||type==='aft'})
  d.board.phase='air';Object.assign(p,{x:x-.79,z:z+2.18,yaw:Math.PI,pitch:0})
  if(type==='walk'||type==='aft'){
   d.board.phase='foot';Object.assign(p,{x:x+.04,z:z-.411,yaw:type==='walk'?Math.PI:.001,pitch:-.035})
   hold43(a)
  }
 }
 if(/^[sic]\d/.test(type)){
  const i=+type.slice(1),[,u,w]=venues41[i]
  Object.assign(p,{x:u,z:w+(type[0]==='i'?.62:3.72),yaw:Math.PI,first:type[0]==='i',pitch:-.048})
  if(type[0]!=='i')part41(d,i)
  if(type[0]==='c')answer41(d,0)
 }
 enter39(r)
 if(type==='book')keyAction28(r,'i')
 if(type==='map')keyAction28(r,'n')
 if(type==='chart'){keyAction28(r,'k');q.pane43=5;q.mark43=fieldPick43(-7.5,355);hud28(r)}
 for(let i=0;i<+(v||25);i++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,170));r.lens();return true
}

// A single stepped shot. Once airborne, use the actual flight controls,
// elevator and on-foot controller. The camera is never reset between legs.
window.ferryClip43=async()=>{
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39,a=d.ship
 Object.assign(a,park41(4),{x:-14,y:69,z:301,yaw:-3.02,pilot:true,phase:'free',view:true})
 Object.assign(p,{x:a.x-.79,z:a.z+2.18,yaw:Math.PI,first:false,pitch:.01})
 d.board={phase:'air',t:0};d.level=-1;set39(h,'walk');enter39(r)
 const press=k=>keyAction28(r,k)
 const sc=r.stage38.sc,body=q.actor.a.o,hull=q.trip.dock.hull
 let phase='start',elapsed=0,n=0
 const go=(x,key)=>{phase=x;elapsed=0;if(key)press(key)}
 for(let i=0;i<5;i++)tick28(r,.045)
 await new Promise(ok=>setTimeout(ok,420))
 window.nextFrame43=(capture=true)=>{
  const tag=boardTag42(d,p)
  if(phase==='start'&&elapsed>5){
   press('k');q.mark43=fieldPick43(-7.53,355.22);go('course','j')
  }
  if(phase==='course'&&elapsed>9)go('rise','f')
  if(phase==='rise'&&tag==='chair'){keys={arrowleft:true};go('turn')}
  if(phase==='turn'&&Math.abs(p.yaw)<.113){keys={w:true};go('walk')}
  if(phase==='walk'&&p.z-a.z<-.31){keys={arrowright:true};go('window')}
  if(phase==='window'&&p.yaw< -1.43){keys={};go('glide')}
  if(phase==='glide'&&!a.pilot&&!a.hatch)go('roof','r')
  if(phase==='roof'&&!q.way42&&p.x>a.x+4.55)go('view')
  if(phase==='view'&&elapsed>6)go('walkway','t')
  if(phase==='walkway'&&d.elevator)go('elevator')
  if(phase==='elevator'&&d.level===-1)go('street','2')
  if(phase==='street'&&q.near===38&&q.target===-1){go('finish')}
  if(phase==='finish'&&elapsed>11)return null
  for(let i=0;i<2;i++)tick28(r,1/20)
  if(sc!==r.stage38.sc||q.actor.a.o!==body||q.trip.dock.hull!==hull)throw Error('Scene changed '+phase)
  if(++n>465)throw Error('Trace stalled at '+phase+' '+tag+' '+JSON.stringify([p,d.ship,q.target,q.near]))
  elapsed++
  if(!capture)return phase
  r.lens()
  return [phase,renderer.domElement.width,renderer.domElement.height,renderer.domElement.toDataURL('image/jpeg',.969).split(',')[1]]
 }
}
