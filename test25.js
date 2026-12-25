window.verifyBetween25=async()=>{
 let checks=0,walks=0,read=0
 const prev=s,raw=localStorage.getItem(slot)
 const ok=(c,msg)=>{checks++;if(!c)throw Error(msg+' • '+port24?.mode+' '+port24?.k+' '+ui.textContent.slice(0,115))}
 const click=n=>{const b=ui.querySelector('.x24_'+n);ok(b,'Missing '+n);b.click()}
 const press=key=>{window.onkeydown({key,preventDefault(){}});window.onkeyup({key})}
 const frames=(n=1)=>{for(let i=0;i<n;i++)tick24(1/24)}
 const finish=()=>{for(let i=0;i<9&&port24.mode==='line';i++){
  ok(port24.track&&port24.duration>.25,'Missing voice '+port24.speaker);read++;frames(1);click('next')
 }}
 const esc=()=>press('Escape')
 const go=n=>{
  ok(port24.mode==='cabin','Need deck');press(String(n))
  for(let i=0;i<120&&port24.mode==='cabin';i++)frames()
  ok(port24.mode!=='cabin','Step '+n);walks++
 }
 try{
  await window.begin25()
  const r=port24,a=state25()
  press('h');ok(!ui.textContent,'Hidden');press('h')
  const old=r.road.dist;keys.w=true;frames(6);keys={}
  ok(r.z<3.1&&r.road.dist>old,'Independent motion')
  press('b');ok(r.mode==='drive','Pilot')
  press('n');ok(!a.weather,'Toggle weather');press('n')
  press('b');ok(r.mode==='cabin','Board')
  go(3);click('lock');ok(!a.tuned,'No bypass');esc()
  for(let k=0;k<6;k++){
   await r.ready
   ok(r.k===k&&r.inside25&&r.people.length===3,'Passengers ready')
   go(4);click('swap');click('flip');frames();ok(r.deck25.flip,'Moving prop');esc()
   for(let i=0;i<2;i++){
    const b=r.people[i].actor,j=2*k+i
    ok(b.id===j+42&&b.skin.userData.identity25.mapped>500,'Face')
    go(i+1);click('ask');finish()
    ok((a.heard&(1<<j))!==0,'Heard')
    click('aside');finish()
    if(j===0){click('take');finish();ok(r.d.jobs[j]===1,'Courier handoff')}
    esc()
   }
   go(3);click('lock');ok(r.mode==='tune','Reject wrong pair')
   for(let i=0;i<2;i++)for(let j=0;j<+case25(k)[3+i];j++)click('up'+i)
   frames();click('lock');finish()
   ok(tuned25(k)&&r.mode==='proof','Station lock')
   click('photo');ok(r.mode==='lightbox','Loupe');esc()
   click(k%2?'local':'public');finish()
   ok(a.cases[k]===k%2&&r.mode==='brief','Broadcast');normalize25(s);normalize24(s)
   if(k<5)click('onward')
  }
  ok(a.private===4095&&a.tuned===63,'Full route')
  for(let i=0;i<3;i++){
   a.end=-1;log25();click('report');finish()
   click('send'+i);finish();normalize25(s)
   ok(a.end===i,'Ending '+i)
  }
  click('resume');ok(!port24,'Return')
  const saved=JSON.parse(localStorage.getItem(slot))
  normalize25(saved);ok(saved.between25.end===2&&saved.between25.at===5,'Saved route')
  for(const change of [{at:-2},{private:'2'},{heard:1},{tuned:12},{cases:[]},{end:3},{cases:Array(6).fill(0)}]){
   let bad=false
   try{normalize25({between25:{...saved.between25,...change}})}catch{bad=true}
   ok(bad,'Bad state loaded')
  }
  ui.querySelector('.garage24').click()
  const p=port24
  for(let k=0;k<6;k++){
   click('pick'+k);click('pilot')
   const w=p.road
   frames(20);const dist=w.dist
   press('b');await p.ready;frames(8)
   ok(w.dist>dist&&p.inside25&&w.auto,'Guidance transition')
   press('b');ok(!w.auto&&!p.inside25&&w.ship.visible,'Control restored')
   w.impact.hit(105,1);frames();ok(w.disabled&&w.paused,'Power loss')
   press('b');press('r');frames()
   let order=ui.querySelectorAll('article h2')[1].textContent.split(' → ')
   click('wire'+order[1]);ok(w.impact.health===0,'Early repair')
   for(const n of order)click('wire'+n)
   ok(w.impact.health===100,'Repaired');click('bridge');ok(p.mode==='drive','Back at helm')
   w.dist=739.9;press('b');frames(7)
   ok(p.mode==='cabin'&&w.paused&&w.dist===740,'Wait at berth')
   press('b');ok(p.mode==='receipt','Arrive from deck');click('land')
   if(k===1)continue
   click('roam');keys.w=true;frames(36);keys={}
   const start=p.open25.position
   ok(start.z< -8,'Open navigation');press('b');frames(55)
   ok(p.inside25&&Math.abs(w.throttle)<1,'Holding');press('b');frames()
   ok(p.open25&&p.mode==='drive','City resume');esc()
   ok(!p.open25&&p.mode==='dock'&&w.impact.health===100,'City cleanup')
  }
  esc();ok(!port24,'End')
  return {checks,walks,linesHeard:read,files:6,endings:3,repairs:6,cities:5}
 }finally{
  if(port24)leave24()
  s=prev;intro();if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
 }
}
