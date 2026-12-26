window.take36=async name=>{
 const [id,W,U,A,H]=name.replace('_','').split('.')
 if(id!=='bell')return take35(name)
 const r=run28,k=t=>keyAction28(r,t),tick=n=>{while(n-->0)tick28(r,.05)}
 if(r.nj34)returnLine34(r,true)
 r.menu='';r.d.bell36=blankBell36();r.hidden=false;r.d.light=+W;r.city.climate(+W)
 k('o');k('8')
 if(+A===1||+A===2){k('v');if(+A===2)k('v')}
 tick(+U)
 if(+H){k('f');tick(+H)}
 await new Promise(ok=>setTimeout(ok,225));r.lens()
 if(name.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.978)
}
window.suite36=async()=>{
 let r=run28
 const k=t=>keyAction28(r,t),n=()=>r.nj34,b=()=>r.d.bell36,u=()=>n()?.bell
 const tick=(count=1)=>{while(count-->0)tick28(r,.05)}
 const ck=(test,msg)=>{if(!test)throw Error(msg+' '+JSON.stringify([b(),n()?.mode,n()?.study,u()?.rig.p,r.d.scars36,r.facade36.stats]))}
 const until=(fun,msg,steps=300)=>{while(!fun()&&steps-->0)tick();ck(fun(),msg)}
 const resume=async()=>{
  await new Promise(ok=>setTimeout(ok,300))
  snapshot34(r);save();normalize28(s);normalize33(s);normalize34(s);normalize36(s)
  leave28();loadSave();start28();r=run28;tick(2)
 }
 k('o');k('7');k('5');tick(3)
 ck(n().study===5,'Orison approach')
 k('f');until(()=>n().mode==='crash','Orison strike')
 ck(n().wall36&&n().wall36.nx===1&&n().angle35===3&&r.facade36.stats.active>0,'Orison wall')
 tick(4);k('p');const clock=r.facade36.stats.clock
 tick(4);ck(clock===r.facade36.stats.clock,'debris pause')
 k('.');tick();ck(r.facade36.stats.clock>clock,'debris step')
 k('g');k('p');tick(130)
 ck(r.facade36.stats.rebounds>0,'wall rebounds')
 const scar=n().wall36.seed
 console.log('Reached wall '+JSON.stringify([n().wall36,r.facade36.stats]))
 k('o');k('8');tick(2)
 ck(u()&&u().assist&&b().stage===0,'dispatch')
 ck(!probeHull34(r,n().pos,n().yaw),'safe standoff')
 ck(r.d.scars36.some(q=>q.seed===scar),'damage persists at scene')
 k('f');ck(!u().busy,'cannot latch too early')
 keys={x:true};tick(11);keys={};ck(!u().assist&&u().rig.p.z>113,'takeover')
 k('g');until(()=>u().ready(),'stabilize')
 k('f');until(()=>b().stage===1,'recover')
 ck(!bonus36(r),'new save');k('3');ck(b().stage===1,'missing relay')
 await resume()
 ck(u()&&b().stage===1&&r.d.scars36.some(q=>q.seed===scar),'saved lift and breach')
 k('1');until(()=>u().ready(),'upper')
 k('f');until(()=>b().stage===3,'public lift')
 k('e');tick(2);ck(!u()&&!b().active&&n().mode==='fly','helm')
 k('o');ck(ui.textContent.includes('wristband'),'flight log')
 for(const route of [1,2]){
  r.d.bell36={stage:1,choice:-1,active:false}
  if(route===2)r.d.command34.choice=1
  k('8');tick();k(String(route+1));tick()
  ck(b().choice===route&&b().stage===2,'branch')
  until(()=>u().ready(),'dock '+route)
  k('f');until(()=>b().stage===3,'outcome '+route)
  k('t');tick();ck(!n()&&!b().active&&!r.sc.getObjectByName('The Orison / recovery line'),'cleanup')
  k('o')
 }
 k('4');tick(2)
 ck(n().mode==='fly'&&!u(),'ordinary flight')
 const count=r.d.scars36.length
 ck(normalizeScars36([...r.d.scars36,{x:NaN},null]).length===count,'invalid wall filter')
 const bad=structuredClone(r.d);bad.bell36.stage=1
 let rejected=false;try{normalize36({sky28:bad})}catch{rejected=true}
 ck(rejected,'invalid mission import')
 return {scars:count,choices:3,stage:b().stage}
}
