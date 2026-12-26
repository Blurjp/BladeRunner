window.suite44=async()=>{
 let r=run28,steps=0,loads=0
 const k=key=>keyAction28(r,String(key)),d=()=>r.d.cross41,q=()=>r.stage38.walk39,p=()=>r.d.half39.pos
 const ck=(expr,msg)=>{if(!expr)throw Error(msg+' '+JSON.stringify([p(),q().target,q().ground43,q().auto44,d().elevator,d().deck44,d().level,d().hearing44,ui.innerText.slice(0,144)]))}
 function check(){valid39(s);validate40(s);validate41(s)}
 const tick=(n=1)=>{for(let j=0;j<n;j++){tick28(r,.082);steps++}}
 const until=(test,n=4500)=>{
  const actor=q().actor.a.o,scene=r.stage38.sc,cam=r.c
  let j=0
  while(!test()&&j++<n){
   const pos={...p()}
   tick()
   if(!d().ship.pilot)ck(Math.hypot(pos.x-p().x,pos.z-p().z)<.37,'Warp')
   ck(actor===q().actor.a.o&&scene===r.stage38.sc&&cam===r.c,'Cut')
   if(!(j%27))check()
  }
  ck(test(),test.toString());check()
 }
 const wait=n=>new Promise(ok=>setTimeout(ok,n))
 async function load(){
  check()
  const y=height43(d()),old=JSON.parse(JSON.stringify(d())),pos={...p()}
  await wait(350);k('l');await wait(510)
  normalize18(JSON.parse(localStorage.getItem(slot)));loadSave();start28();r=run28;await wait(290)
  ck(Math.abs(y-height43(d()))<.025&&Math.abs(p().z-pos.z)<.001&&old.ledgers44[0].bits===d().ledgers44[0].bits,'Restored progress')
  check();loads++
 }
 const free=()=>q().target<0&&!q().auto44&&!q().ground43&&!q().way42&&!d().elevator
 const reach=()=>until(free)
 const log=t=>console.log('Check44',t,steps)
 s.mute15=true;k('o');k(0);tick()
 k('k');ck(q().panel44==='ledger','Register at station');k(1);k('f');k('b')
 until(()=>q().near===56&&q().target<0);k('e');until(()=>boardTag42(d(),p())==='chair')
 k('e');until(()=>d().board.phase==='seat');k('e');until(()=>d().ship.phase==='free')
 k('k');k('z');ck(q().pane43===8,'Northern flight map');k('g')
 ck(d().ship.aim?.roof===121,'Fly to Alice');k('f');until(()=>d().board.phase==='foot')
 keys={s:true};tick(9);keys={};until(()=>!d().ship.pilot&&!d().ship.hatch)
 k('r');reach();ck(d().level===121&&onShip43(d()),'Roof')
 log('Arrived')
 k('t');ck(q().panel44==='lift','Lift panel');k(1);until(()=>!!d().elevator)
 tick(8);await load();until(free);ck(floor44(d())===1,'Middle floor')
 k('e');reach();ck(atConsole44(121,p()),'Terminal')
 k('e');ck(q().panel44==='terminal','Open letter');k('escape')
 k('t');k(2);reach()
 ck(floor44(d())===2&&atConsole44(121,p()),'Loft');check()
 log('Loft')
 k('g');reach();ck(floor44(d())===0&&atConsole44(121,p()),'Counter')
 k('e');tick();ck(d().hearing44?.who===29&&r.voice33?.clip?.[2]>0,'Alice voice');k(1);tick();check()
 await load();ck(d().hearing44?.cue==='reply0','Dialogue reload');k('e')
 log('Alice')
 const meet=(role,option)=>{
  k('g');reach();k('e');tick();ck(d().hearing44?.who===role,'Meeting '+role);k(option);tick();check();k('e');tick()
  log(person44(role).name)
 }
 meet(32,1);meet(30,2);meet(31,1)
 k('g');reach();k('e');ck(d().hearing44?.cue==='choose','Open filing')
 k(3);tick();ck(d().ledgers44[0].ending===2,'Filed');check();k('escape')
 k('k');k(2);k('g');reach();k('e');tick()
 ck(d().hearing44?.cue==='callback'&&r.voice33?.clip?.[2]>0,'Consequence voiced');k('escape')
 k('y');reach();ck(q().near===55,'Return to rail')
 log('Cross-case transfer')
 if(!window.keepShort44){
  for(let file=1;file<4;file++){
   const role=29+file*4
   k('k');k(file+1);k('j');ck(q().panel44==='journal','Read notes')
   k('z');k('g');reach();k('e');tick()
   ck(d().hearing44?.cue==='callback','Voice link');k('e');k(1+person44(role).trust);k('e')
   meet(role+3,1);meet(role+1,1+person44(role+1).trust);meet(role+2,1+person44(role+2).trust)
   k('g');reach();k('e');ck(d().hearing44?.cue==='choose','Choice '+file)
   k(file);check();k('escape')
  }
  k('k');k('b');reach()
  ck(nearCall44(d(),p())&&ready44(d()),'Reach the phone on foot');k('e');tick()
  for(const cue of callRoute44(d())){
   ck(d().phone44===cue&&r.voice33?.clip?.[2]>0,'Call voice '+cue)
   if(cue!=='offer'){k('e');tick()}
  }
  ck(phoneOptions44(d()).length===3,'Signal');k(3);tick();await load()
  ck(d().phone44==='knock','Call restore');k('escape');tick();k('e');tick()
  ck(d().phone44==='knock','Call resume');k('e');k('e');tick();k('e');tick()
  ck(d().phone44==='later2','Return call');k('e');check()
  log('North Span')
 }
 return {steps,loads,floors:d().stamps44.length,ended:d().ledgers44[0].ending}
}

window.take44=async name=>{
 const [,type,v]=name.replace('_','').split('.')
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39
 q.chart43=q.book=q.map=false;q.page=0;q.way42=q.ground43=q.auto44=q.panel44=null;q.cross=0;q.waitFor=-1
 d.focus=-1;close41(d);close40(r.d.court40);set39(h,'walk')
 q.trip.train.restore(freshMetro41(5));Object.assign(d.ship,park41(5));d.board=foot42();d.level=-1;d.elevator=null
 Object.assign(d,fresh44());d.forecast44=1
 const marks={
  market:[7.5,468,3.01,.167],bazaar:[21,516,-3.02,.074],stall:[-19,534,1.18,.13],span:[0,592,3.12,.161],
  foundry:[-71.52,491,3.11,.163],prism:[71.15,499,-3.02,.132],snow:[-71.51,544,3.085,.205],
  fog:[70.93,546,3.068,.08],pier:[49.74,517,1.18,.021],copper:[-75,245.1,2.15,.081],
  west:[-58.43,569.57,3.087,.071],bridge:[-25,594,1.54,.035],
  plane:[-28,545,3.031,.19],flight:[-41,469,3.116,.19],ship:[10.4,516.5,-2.46,.055]
 }
 const [x,z,yaw,pitch]=marks[type]||marks.foundry
 Object.assign(p,{x,z,yaw,pitch,first:false})
 if(type==='snow'||type==='fog'||type==='flight'||type==='plane')d.forecast44=type==='snow'?3:type==='fog'?2:4
 if(type==='flight'||type==='plane'){
  const a=d.ship;Object.assign(a,{x,y:type==='plane'?77:43,z,yaw,pilot:true,phase:'free',view:false})
  d.board.phase='air';Object.assign(p,{x:x-.79,z:z+2.18,yaw:Math.PI,pitch:0})
 }
 if(type==='ship')Object.assign(d.ship,{field:true,x:15,z:526})
 if(type==='lift'||type==='car'||type==='roof'){
  const i=121,L=apron43(i)
  Object.assign(p,{x:L.x,z:L.z,yaw:type==='car'?-.46:Math.PI,pitch:type==='car'?-.23:0})
  d.level=i
  if(type==='car')d.elevator={id:i,s:.33,from:3,to:1,up:false}
 }
 if(/^[irs]\d/.test(type)){
  const role=+type.slice(1),isWho=type[0]==='s',room=isWho?person44(role):{id:Math.floor(role/10),f:role%10}
  const {id,f}=room,[u,w]=surfaces43[id]
  d.deck44=f?[id,f]:null
  Object.assign(p,{x:u,z:w+(isWho||type[0]==='r'?2.05:-4.55),yaw:Math.PI,first:type[0]==='i',pitch:-.075})
  if(isWho)start44(d,room)
 }
 if(['phone','ring','journal','beacon'].includes(type)){
  for(const [j,b] of d.ledgers44.entries())Object.assign(b,{bits:15,first:0,trust:7,ending:j%2})
  Object.assign(p,{x:0,z:595,yaw:Math.PI,first:false,pitch:.072})
  if(type==='beacon')Object.assign(p,{x:-71,z:545,pitch:.24})
  if(type==='ring')pickUp44(d)
  if(type==='journal'){Object.assign(d,fresh44());Object.assign(d.ledgers44[0],{bits:9,first:0,trust:1})}
 }
 enter39(r)
 if(type==='journal')for(const key of ['k','1','j'])keyAction28(r,key)
 if(type==='lift')keyAction28(r,'t')
 if(type==='book'||type==='file'||type==='all'){
  keyAction28(r,'k')
  if(type==='file')keyAction28(r,'1')
  if(type==='all')keyAction28(r,'x')
 }
 if(/^r[0-9]/.test(type))keyAction28(r,'e')
 for(let i=0;i<+(v||26);i++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,120));r.lens();return true
}

window.ferryClip44=async()=>{
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39,a=d.ship
 const i=132,[x,z]=surfaces43[i]
 Object.assign(a,park41(6),{field:true,...landing43(x,z),y:elev43(i)+1.29})
 Object.assign(p,{x:x+5.32,z,yaw:1.22,first:false,pitch:.035})
 d.board=foot42();d.level=i;d.forecast44=3;set39(h,'walk');enter39(r)
 q.hidden=true;hud28(r)
 const press=k=>keyAction28(r,k)
 const sc=r.stage38.sc,body=q.actor.a.o,hull=q.trip.dock.hull
 let phase='start',elapsed=0,n=0
 const go=(x,key)=>{phase=x;elapsed=0;if(key)press(key)}
 for(let i=0;i<5;i++)tick28(r,.045)
 await new Promise(ok=>setTimeout(ok,420))
 window.nextFrame44=(capture=true)=>{
  if(phase==='start'&&elapsed>=12){press('t');go('walkway','2');q.hidden=true;hud28(r)}
  if(phase==='walkway'&&d.elevator)go('lift')
  if(phase==='lift'&&!d.elevator&&floor44(d)===2)go('landing')
  if(phase==='landing'&&p.z>z-5)go('nursery')
  if(phase==='nursery'&&!q.ground43&&!q.auto44&&atConsole44(i,p))go('arrive')
  if(phase==='arrive'&&elapsed>=6){go('finish','e');if(d.hearing44?.who!==34)throw Error('Wrong speaker')}
  if(phase==='finish'&&elapsed>=63)return null
  for(let i=0;i<2;i++)tick28(r,1/20)
  if(sc!==r.stage38.sc||q.actor.a.o!==body||q.trip.dock.hull!==hull)throw Error('Scene changed '+phase)
  if(++n>465)throw Error('Trace stalled at '+phase+' '+JSON.stringify([p,d.ship,q.target,q.near]))
  elapsed++
  if(!capture)return phase
  r.lens()
  return [phase,renderer.domElement.width,renderer.domElement.height,renderer.domElement.toDataURL('image/jpeg',.969).split(',')[1]]
 }
}
