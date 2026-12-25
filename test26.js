window.verifyWindow26=async()=>{
 const prior=s,raw=localStorage.getItem(slot)
 let checks=0,voices=0,walks=0,returns=0
 const ok=(p,msg)=>{checks++;if(!p)throw Error(msg+'   '+port24?.mode+'  '+port24?.site26?.i+'  '+ui.textContent.slice(0,144))}
 const click=k=>{const el=ui.querySelector('.x24_'+k);ok(el,'Miss '+k);el.click()}
 const press=key=>{window.onkeydown({key,preventDefault(){}});window.onkeyup({key})}
 const tick=n=>{while(n-->0)tick24(.05)}
 const esc=()=>press('Escape')
 const finish=()=>{
  for(let j=0;j<12&&port24.mode==='line';j++){
   ok(port24.track&&port24.duration>.3,'No clip')
   tick(1);voices++;click('next')
  }
  ok(port24.mode!=='line','Loop')
 }
 const go=i=>{
  ok(port24.mode==='stroll','Walk interrupted')
  press(String(i+1))
  for(let j=0;j<270&&port24.mode==='stroll';j++){
   tick(1);const q=port24.site26
   if(q)ok(!offLimits26(q.x,q.z),'Obstruction')
  }
  ok(port24.mode!=='stroll','Missed '+i);walks++
 }
 const start=async()=>{ui.querySelector('.start26').click();await port24.ready;finish()}
 const saved=()=>{
  const data=JSON.parse(localStorage.getItem(slot))
  normalize26(data);normalize5(data);return data
 }
 try{
  if(port24)leave24()
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
  const a=file26()
  normalize26({});ok(ui.querySelector('.all26'),'Archive')
  ui.querySelector('.all26').click()
  ok(!ui.querySelector('.shelf26').hidden,'Open archive');ui.querySelector('.all26').click()
  await start()
  ok(port24.mode==='chart','First map')
  click('manual26');tick(3)
  press('g');tick(41)
  const p=port24.open25.snapshot()
  ok(p.dist>3,'Pilot movement')
  press('m');click('exit26');ok(!port24,'Exit')
  s=saved();await start()
  ok(Math.abs(port24.open25.position.z-p.z)<.01,'Moving save')
  for(let i=0;i<6;i++){
   const m=stop26(i)
   if(i===2){click('fleet26');click('swap26_3');ok(port24.k===3,'Change craft')}
   click('auto26')
   for(let j=0;j<1800&&port24.mode==='drive';j++)tick(1)
   ok(port24.mode==='line'&&port24.open25.heard===i+1,'Autopilot stop '+i)
   ok(port24.road.impact.health===100,'Autopilot damage')
   finish();ok(port24.mode==='landing','No landing')
   click('enter26');await port24.ready
   const q=port24.site26
   ok(q.i===i&&q.people.length===3,'Cast')
   tick(2);ok(q.c.position.toArray().every(Number.isFinite),'Camera')
   if(i===0){
    press('h');ok(port24.hidden,'Hide');press('h')
    keys.w=true;tick(5);keys={};ok(q.z<3.5,'Walk')
    go(3);click('lock26');ok(file26().solved===0,'Early lock');esc()
   }
   for(let n=0;n<2;n++){
    go(n);finish();ok(port24.mode==='talk','Witness');click('ask26');finish()
    click('listen26');finish();ok(bit26(file26().private,2*i+n),'Confidence')
    esc();ok(port24.mode==='stroll','Return')
   }
   go(2);click('turn26');click('tag26');tick(2)
   ok(bit26(file26().tags,i),'Opened tag')
   esc()
   if(i===2){
    press('j');click('quit26');s=saved()
    ok(file26().room===i,'Saved inside');await start()
    ok(port24.mode==='stroll'&&port24.site26.i===i,'Room restored')
   }
   go(3);click('lock26');ok(!bit26(file26().solved,i),'Bad combination accepted')
   for(const n of (i===4?[1,0,2]:[0,1,2])){
    for(let j=0;j<3&&file26().dials[i][n]+1!==m.code[n];j++)click('up26_'+n)
   }
   press('Enter');tick(23);ok(bit26(file26().solved,i),'Unlock '+i)
   click('testimony26');finish();esc()
   go(4);click('choose26_'+[1,1,0,1,0,0][i]);finish()
   ok(file26().cases[i]!==-1,'Action');saved()
   click('travel26');ok(port24.mode==='chart'&&!port24.site26,'Street')
   if(i===3){
    click('visit26_0');ok(port24.site26.i===0,'Revisit');returns++
    press('m');ok(port24.open25.heard===4,'Progress preserved')
   }
  }
  ok(file26().solved===63&&file26().private===4095,'All evidence')
  click('screen26')
  for(let i=0;i<3;i++){
   file26().end=-1;final26();click('print26_'+i);finish();ok(saved().window26.end===i,'Ending')
  }
  const snapshot=saved()
  for(const delta of [{end:7},{room:7},{met:0},{tags:0},{dials:[]},{hull:[0]},{cases:[0]},{location:{...snapshot.window26.location,nextX:13}},{private:0}]){
   let bad=false
   try{normalize26({window26:{...snapshot.window26,...delta}})}catch{bad=true}
   ok(bad,'Invalid log')
  }
  click('exit26');ok(!port24,'Exit')
  await start();ok(port24.site26.i===5&&file26().end===2,'Persistent ending')
  press('m');click('manual26');tick(2)
  port24.road.impact.hit(.24,1);press('m');click('exit26')
  s=saved();await start();ok(port24.road.impact.health===76,'Damage restored')
  click('orders26')
  for(let i=0;i<6;i++){
   click('pickup26');await port24.ready;finish()
   ok(port24.site26.i===i,'Collection booth')
   click('load26');tick(1)
   ok(file26().carry&&port24.mode==='drive','Load')
   if(i===1){
    press('m');click('exit26');s=saved();await start()
    ok(file26().carry,'Receipt on restore');click('manual26')
   }
   press('g')
   for(let j=0;j<3100&&port24.mode==='drive';j++)tick(1)
   ok(port24.mode==='line','Handoff '+i+' '+JSON.stringify(port24.open25.snapshot()))
   finish()
   ok(file26().runs.length===i+1&&!file26().carry,'Delivered');saved()
   click('more26')
  }
  ok(file26().runs[0]===1&&file26().runs[2]===0,'Damage and guidance rules')
  return {checks,walks,voices,returns,stops:6,endings:3,runs:file26().runs}
 }finally{
  if(port24)leave24()
  s=prior;intro()
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
 }
}
