window.suite34=async()=>{
 if(!run28)start28()
 let r=run28
 const n=()=>r.nj34
 const dump=()=>JSON.stringify([r.menu,r.d.command34,r.d.post33?.ride,n()?.mode,n()?.race?.read(),n()?.fight?.stats,n()?.last])
 const ck=(v,t)=>{if(!v)throw Error(t+' '+dump())}
 const press=k=>keyAction28(r,k),tick=(c=1)=>{while(c-->0)tick28(r,.05)}
 const until=(f,msg,c=600)=>{while(!f()&&c-->0)tick();ck(f(),msg)}
 const go=k=>{press('o');ck(r.menu==='post33','menu');press(String(k));tick()}
 const resume=()=>{snapshot34(r);save();normalize28(s);normalize33(s);normalize34(s);leave28();loadSave();start28();r=run28;tick(2)}
 go(4);ck(n()?.mode==='fly'&&n().pos.x===56,'free flight')
 keys={w:true,e:true,a:true};tick(11);keys={}
 ck(n().v.y>10&&n().yaw>.2,'climb and bank')
 press('v');press('v');tick(2);ck(n().cam===2,'cockpit');press('v')
 press('b');until(()=>onboard33(r),'hover transfer')
 ck(n().mode==='ride','hover');const pos=n().pos.clone()
 tick(10);ck(n().pos.equals(pos),'stationary')
 resume();ck(n()?.mode==='ride'&&onboard33(r),'resume aboard')
 press('b');tick(3);ck(n()?.mode==='fly'&&!r.foot,'reclaim')
 resume();ck(n()?.mode==='fly'&&!r.foot,'resume free')
 console.log('Reached free flight / hover')
 go(5);tick(4);press('g');ck(!n().guided,'pilot');press('g');ck(n().guided,'guide')
 let missed=false,decoys=0
 for(let i=0;i<2100&&n().mode==='chase';i++){
  const a=n().race.read()
  if(a.fire)press('f')
  if(a.decoy){if(n().hp<100){press('r');decoys++}else missed=true}
  tick()
 }
 ck(n().mode==='fight'&&missed&&decoys===2,'boarding')
 console.log('Reached chase / boarding')
 until(()=>n().mode==='lost','defeat')
 press('r');tick();ck(n().mode==='fight','retry')
 keys={' ':true};tick(72);press('e')
 until(()=>n().mode==='offer','defence');keys={}
 press('1');tick();ck(n().mode==='report'&&r.d.command34.choice===0,'report')
 resume();ck(n().mode==='report'&&r.d.command34.clears===1,'resume report')
 press('e');tick(2);press('b');tick(2);ck(n().mode==='fly','flight')
 console.log('Reached recorder')
 press('t');tick(3);ck(!n()&&r.ferry33.hold,'return to V33')
 go(6);const station=n().pos.clone();keys={' ':true};until(()=>n().mode==='ride','drill');keys={}
 ck(station.distanceTo(n().pos)>20,'movement during boarding')
 press('b');tick(2)
 keys={q:true,shift:true};until(()=>n().mode==='crash','crash');keys={}
 tick(130);const stats={...n().damage.stats}
 ck(stats.parts>8&&stats.contacts>0&&stats.mass>20000,'impact')
 console.log('Reached destruction '+JSON.stringify(stats))
 press('r');tick(3);ck(n().mode==='fly'&&n().hp===100&&r.ferry33.ship.root.visible,'rebuild')
 press('l');until(()=>n().grounded,'landing')
 keys={e:true};tick(20);keys={};ck(n().pos.y>12,'takeoff')
 press('t');tick();press('f');until(()=>onboard33(r),'scheduled dock')
 press('b');tick(3);ck(n()?.mode==='fly','scheduled takeover')
 const completed={case:structuredClone(r.d.command34),stats}
 // An off-route intercept must not teleport the pilot to the mail circuit.
 go(5);press('g');n().pos.y+=68;const off=n().pos.clone()
 boarded34(r);tick(4)
 ck(n().mode==='fight'&&n().cruise==null&&n().pos.distanceTo(off)<2,'off-route boarding')
 resume();ck(n().fight&&n().cruise==null,'off-route checkpoint')
 press('escape');press('o');press('5');tick()
 ck(n().guided,'guidance re-engaged on next sortie')
 hurt34(r,120);press('g')
 ck(n().downed&&!n().guided,'cannot fly after engine failure')
 until(()=>n().mode==='crash','gravity after lift failure');tick(15)
 ck(n().last.part==='keel'&&n().last.speed>30,'unpowered ground strike')
 press('r');tick(2);ck(n().mode==='chase'&&n().hp===100,'retry pursuit')
 return completed
}
window.shot34=async name=>{
 const r=run28,h=r.ferry33,d=r.d
 const [m,W,U,A,H,Z]=name.replace('_','').split('.')
 const tick=(c=1)=>{while(c-->0)tick28(r,.05)},key=k=>keyAction28(r,k)
 if(r.nj34)returnLine34(r,true)
 r.menu='';r.hidden=false;r.d.light=+W;r.city.climate(+W)
 if(m==='menu'){key('o');return true}
 if(m==='face'){launch34(r,'fly');walkDeck34(r);Object.assign(r.foot,{x:1.1,z:-10.5,yaw:-Math.PI/2});interview33(r,+U);tick(32)}
 else if(m==='fight'||m==='hold'){
  launch34(r,'drill')
  tick(+U);if(+A){keys={' ':true};tick(+A);keys={}}
 }else if(m==='pursuit'||m==='escort'){
  launch34(r,'chase')
  for(let j=0;j<+U;j++){
   const a=r.nj34.race.read()
   if(a.fire&&m==='escort')key('f')
   if(a.decoy&&m==='escort'&&j>690)key('r')
   tick()
  }
  if(+A!==0){r.orbit=+A/100;r.tilt=+H/100;r.zoom=+Z/100}
 }else{
  h.b.s=+U;h.p=path33.point(+U)
  launch34(r,'fly')
  if(m==='deck'){key('v');key('v');tick(8)}
  else if(m==='drop'||m==='strike'){
   if(m==='strike'){r.nj34.pos.set(56,72,0);r.nj34.yaw=Math.PI/2;r.nj34.v.set(-29,0,0);keys={w:true,shift:true}}
   else keys={q:true,shift:true}
   for(let j=0;j<170&&r.nj34.mode!=='crash';j++)tick()
   keys={};if(r.nj34.mode!=='crash')throw Error('No impact')
   tick(+A)
  }else{r.orbit=+A/100;r.tilt=+H/100;r.zoom=+Z/100;tick(4)}
 }
 hud28(r);tick()
 await new Promise(ok=>setTimeout(ok,220));r.lens()
 if(name.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.978)
}
