window.take40=async name=>{
 const [id,type,v]=name.replace('_','').split('.')
 if(id!=='court'){
  if(run28.d.court40)close40(run28.d.court40)
  return take39(name)
 }
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const h=r.d.half39,q=r.stage38.walk39,c=r.d.court40
 Object.assign(c,fresh40())
 Object.assign(h,new39(r.d),{on:true})
 const p=h.pos
 const presets={gate:[.1,10.6,3.14],street:[.1,17.62,3.14],wide:[-17.46,21.12,-1.9],alley:[.12,29.6,3.14],
  quay:[23,43.6,1.76],diner:[-9.64,22.85,2.96],glass:[20.3,24.18,-2.79],inside:[-10.78,30.52,3.11],
  home:[-11,50.46,3.14],map:[-9.6,26,3.14],avenue:[23.82,21.4,1.95],door:[-11,26.96,3.14],
  radio:[10.94,30.72,3.12],signal:[3.43,37.69,-1.57]}
 const [x,z,yaw]=presets[type]||[0,21,3.14]
 Object.assign(p,{x,z,yaw,pitch:type==='street'||type==='avenue'?.086:0})
 if(type==='inside'||type==='radio'||type==='home')p.first=true
 const lines={room:'kBack',tape:'dTape',mika:'mCoffee',tomas:'tPrivate',dev:'dName',inspect:'iWhy',print:'p0',key:'k0',post:'bFirst',bus:'bStay'}
 if(lines[type]){
  const j=cueSpot40(lines[type]),[,px,pz,a]=sites40[j]
  Object.assign(p,{x:px,z:pz,yaw:a})
  Object.assign(c,{spot:j,origin:-1})
  if(type==='room')Object.assign(c,{choice:0,permit:true,key:true,heard:true,ready:true,mika:true,van:true,photo:true,dev:true,lamps:[1,2,0]})
  if(type==='tape')Object.assign(c,{photo:true,dev:true})
  if(type==='key')c.permit=true
  if(type==='post'||type==='bus')Object.assign(c,{photo:true,mika:true,van:true,permit:true,key:true,dev:true,lamps:[1,2,0],heard:type==='bus'})
  speak40(c,lines[type])
 }
 enter39(r)
 if(type==='map')keyAction28(r,'n')
 for(let i=0;i<+(v||33);i++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,280));r.lens();return true
}
window.suite40=async()=>{
 let r=run28,steps=0,loaded=0
 const k=q=>keyAction28(r,String(q)),c=()=>r.d.court40,h=()=>r.d.half39,q=()=>r.stage38.walk39
 const pause=ms=>new Promise(ok=>setTimeout(ok,ms))
 const ck=(b,m)=>{if(!b)throw Error(m+' '+JSON.stringify([h(),c(),r.stage38?.walk39?.target]))}
 const tick=(n=1)=>{for(let i=0;i<n;i++){tick28(r,.09);steps++}}
 const saveCheck=()=>{valid39(s);validate40(s)}
 const guided=(j,button=j+1)=>{
  const stage=r.stage38,rig=q().actor,cam=r.c
  k(button)
  ck(q().target===j+6,'Target '+j)
  for(let i=0;i<500&&q().target>=0;i++){
   const {x,z}=h().pos
   tick()
   const p=h().pos
   ck(inside40(p.x,p.z)&&Math.hypot(p.x-x,p.z-z)<.4,'No warp')
   if(p.z>16)ck(ui.querySelector('.walk40 h2')?.textContent===place40(p),'Street name at '+p.z)
   ck(r.c===cam&&stage===r.stage38&&rig===q().actor,'Same camera, actor and scene')
  }
  ck(q().target===-1&&q().near===j+6,'Arrival '+j)
  saveCheck()
 }
 const visit=(i,start,button=i+1)=>{
  guided(i,button)
  k('e');tick(3);ck(c().cue===start,'Start '+start);saveCheck()
 }
 const go=x=>{
  const o=replies40(c()),i=o.findIndex(a=>a[1]===x)
  ck(i!==-1,'No reply '+x)
  k(o.length===1?'e':1+i);tick()
  ck(x[0]==='@'?c().mode===x.slice(1):c().cue===x,'Missing '+x)
  if(x[0]!=='@')ck(r.voice33?.clip?.[2]>0,'No audio for '+x)
  saveCheck()
 }
 const path=x=>x.split(' ').forEach(go)
 async function load(){
  const snap=JSON.stringify([c(),h().pos])
  await pause(340);k('l');ck(!run28,'Save exit');await pause(500)
  loadSave();start28();r=run28;tick(2);await pause(170)
  ck(JSON.stringify([c(),h().pos])===snap,'Resume exact state');loaded++
 }
 s.mute15=false;k('o');k(0);tick()
 ck(h().on&&!ui.innerText.includes('undefined'),'Entered station')
 k('n');ck(q().map&&ui.querySelector('svg'),'Open map')
 k('escape');k('x');tick(18);keys={w:true};tick();keys={}
 ck(q().target<0,'Manual cancel')
 visit(1,'m0','x')
 for(let tries=0;tries<80&&!(r.rx33.currentTime>0)&&!r.rx33.error;tries++)await pause(55)
 ck(r.rx33.currentTime>0,'Mika playback')
 k('m');ck(s.mute15,'Muted')
 path('mCoffee mSalt mStart @walk')
 visit(0,'tSalt','g');path('t0 tPrivate tBed tLight tProof @walk')
 visit(3,'p0','g');path('pFlip @walk')
 visit(2,'dPrint','g');path('dKey dListen dTape dAfter dHold @walk')
 visit(1,'mDebt');path('mLove mAsk mWish mNext @walk')
 visit(4,'k0','g');path('kTake @walk')
 visit(6,'bFirst','g');go('@post');k('e');ck(c().tries===1,'Rejected');k('1')
 k('j');ck(ui.querySelector('.log39'),'Notes');k('escape')
 console.log('Reached Ferry Walk',steps)
 await load()
 k(2);k(2);k('e');tick(82);ck(c().cue==='bRun'&&Math.abs(q().street.busX())<2,'Bus arrived')
 path('bBoy bStay bCall @walk')
 visit(5,'iOffer','g');path('iRide iReady')
 ck(replies40(c()).length===3,'No third agreement yet')
 go('@walk');visit(0,'tAnswer','g');path('tNo @walk')
 visit(5,'iOffer','g');path('iRide iCrew iCost iReady @walk')
 visit(2,'iDev','g');go('@walk');visit(5,'iOffer','g')
 path('iRide iCrew iReady stamp2 @walk')
 visit(6,'box2','g');path('eve2 @walk')
 visit(1,'home2');go('@walk')
 guided(-6,8);k('e');tick();ck(h().cue==='cold','Back at Nina')
 k('escape');k('c');tick();ck(!h().on,'Original counter')
 k('z');tick();ck(h().on&&c().choice===2,'Retained choice')
 saveCheck()
 return {steps,loaded,street:c().choice,reply:c().call,voice:true}
}
