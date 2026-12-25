window.verifyRain27=async()=>{
 const prior=s,raw=localStorage.getItem(slot)
 let checks=0,voices=0,streets=0,restores=0
 const ok=(x,m)=>{checks++;if(!x)throw Error(m+' / '+port24?.mode+' / '+port24?.foot27?.i+' / '+ui.textContent.slice(0,180))}
 const tap=k=>{const btn=ui.querySelector('.x24_'+k);ok(btn,'Missing '+k);btn.click()}
 const press=key=>{window.onkeydown({key,preventDefault(){}});window.onkeyup({key})}
 const tick=(n=1)=>{while(n-->0)tick24(.06)}
 const finish=()=>{
  for(let n=0;n<8&&port24.mode==='line';n++){
   ok(port24.track&&port24.duration>.3,'Clip');voices++;tick();tap('next')
  }
  ok(port24.mode!=='line','End line')
 }
 const saved=()=>{
  const d=JSON.parse(localStorage.getItem(slot));normalize5(d);return d
 }
 const walk=n=>{
  const q=port24.foot27
  press(String(n+1))
  for(let t=0;t<460&&port24.mode==='street';t++){
   tick()
   ok(!blocked27(q,q.x,q.z),'Obstructed '+n)
  }
  ok(port24.mode!=='street','No arrival '+n+' '+q.notice)
  streets++
 }
 const open=async()=>{ui.querySelector('.start27').click();await port24.ready}
 try{
  if(port24)leave24()
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
  await open();finish()
  ok(port24.open25.pilot,'First call')
  for(let i=0;i<6;i++){
   let r=port24
   if(i===1||i===3||i===4||i===5){
    press('m');tap('swap27_'+({1:3,3:4,4:5,5:2})[i]);tap('next27')
   }
   for(let j=0;j<2100&&!r.foot27;j++){
    tick()
    if(r.shot27&&i===3){tick(2);press('Enter');ok(r.foot27,'Landing skip')}
   }
   await r.ready
   ok(r.foot27?.i===i&&r.road.impact.health===100,'Landing '+i+' '+JSON.stringify(r.open25.position))
   finish()
   let q=r.foot27
   ok(r.mode==='street'&&q.people.length===3,'Pedestrian')
   if(i===0){
    const firstX=q.x
    keys.w=true;tick(7);keys={}
    ok(q.x!==firstX,'Manual')
    press('h');ok(q.hidden&&ui.textContent==='','Clean HUD');press('h')
    press('n');tick();ok(!r.storm25.visible,'Weather');press('n')
    press('6');ok(!ui.querySelector('.x24_choose27_0'),'Block early filing');press('Escape')
   }
   for(let n=0;n<2;n++){
    walk(n);finish();tap('listen27');finish();press('Escape')
    ok(bit26(state27().private,i*2+n),'Confided')
   }
   walk(2);tap('wire27')
   for(let t=0;t<160&&r.mode==='street';t++)tick()
   ok(r.mode==='signal','Call box')
   press('Enter');ok(!bit26(state27().clues,i*2+1),'No false positive')
   if(i===2){
    press('ArrowRight');press('Escape')
    const {x,z}=q
    press('m');tap('save27')
    s=saved();await open();r=port24;q=r.foot27;restores++
    ok(q?.x===x&&q.z===z&&state27().settings[i][0]===1,'Resume exact address')
    walk(3)
   }
   for(let j=0;j<2;j++)for(let u=0;u<6&&state27().settings[i][j]!==signature27(i)[j];u++)tap('more27_'+j)
   press('Enter');tap('weigh27');tap('report27');tap('choose27_'+(i%2));finish();saved()
   ok(state27().decisions.length===i+1,'Record')
   if(i===1){
    const car=r.open25.position
    tap('hike27')
    for(let t=0;t<900&&r.foot27?.i===i;t++)tick()
    const after=r.open25.position
    ok(r.foot27?.i===i+1&&after.x===car.x&&after.z===car.z,'Walk to next shelter with parked car')
   }else if(i<5){
    tap('return27')
    for(let t=0;t<950&&r.mode==='street';t++)tick()
    tap('ride27');ok(r.mode==='drive'&&r.open25.pilot,'Reboard')
   }
  }
  ok(!s.window26,'Chapters independent')
  const a=state27()
  ok(a.private===4095&&a.clues===4095,'All interviews')
  for(let e=0;e<3;e++){
   a.decisions=Array.from({length:6},(_,i)=>i<e*3?0:1)
   ok(end27(a)===e,'Ending index')
   outcome27();finish();ok(saved().rain27.played&&ui.textContent.includes(rainStory27.endings[e].title),'Ending '+e)
  }
  const d=saved().rain27
  for(const row of [{private:8192},{log:{...d.log,k:0}},{foot:{x:NaN,z:0,yaw:0}},{focus:6},{heard:0},{clues:0},{settings:[]},{decisions:[3,3]}]){
   let bad=false
   try{normalize27({rain27:{...d,...row}})}catch{bad=true}
   ok(bad,'Damaged save')
  }
  tap('city27');press('m');tap('visit27_0');ok(port24.foot27.i===0,'Return')
  press('m');tap('taxi27');ok(!port24.foot27&&port24.mode==='drive','Back to car')
  press('l');ok(port24.foot27.i===0,'Park again')
  press('m');tap('save27')
  s=saved();ok(s.rain27.foot&&s.rain27.focus===0,'Foot record')
  file26().started=true;depart26();tap('manual26');press('l');ok(port24.mode==='street'&&port24.foot27.i===-1,'Free walk from V26')
  const q=port24.foot27;keys.w=true;keys.shift=true;tick(310);keys={}
  ok(Math.abs(q.z)>80,'Streamed on foot')
  const prevX=q.x;q.x=-13.07;tick(15);ok(q.neighbors.size>0&&q.neighbors.size<=5,'Near pedestrian rigs');q.x=prevX;tick(1)
  press('l');for(let j=0;j<460&&port24.mode==='street';j++)tick()
  ok(port24.mode==='drive','Returned across block')
  return {checks,streets,voices,restores,endings:3,stops:6}
 }finally{
  if(port24)leave24()
  s=prior
  if(raw==null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  intro()
 }
}
