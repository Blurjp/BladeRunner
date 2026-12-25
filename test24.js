window.verifyPort24=async()=>{
 const prior=s,raw=localStorage.getItem(slot)
 let checks=0,legs=0,walks=0
 function ok(q,tag){checks++;if(!q)throw Error(tag+' @ '+port24?.k+'/'+port24?.mode+' '+ui.textContent.slice(0,165))}
 function click(n){
  const el=ui.querySelector('.x24_'+n)
  ok(el,'No button '+n);el.click()
 }
 const press=k=>{window.onkeydown({key:k,repeat:false,preventDefault(){}});window.onkeyup({key:k})}
 function finish(){
  let n=12;while(n-->0&&port24.mode==='line'){ok(port24.track&&port24.duration>.3,'Missing voice '+port24.speaker);click('next')}
  ok(port24.mode!=='line','Dialogue loop')
 }
 function go(n){
  if(port24.mode!=='walk')back24()
  press(String(n+1))
  for(let a=0;a<220&&port24.auto!==-1;a++)tick24(1/24)
  ok(port24.mode!=='walk'&&port24.auto===-1,'Walk '+n)
  walks++
 }
 try{
  await window.begin24()
  const r=port24,d=r.d
  ok(r.people.length===3&&r.k===0,'First stop')
  keys.w=true;tick24(.063);keys={};ok(r.z<3.45,'Manual movement')
  press('h');ok(!ui.textContent,'Hide')
  press('h');press('j');ok(r.mode==='book','Journal');press('Escape')
  const voiceSet=new Set()
  for(let j=0;j<12;j++){
   file24(j).slice(4).forEach(t=>voiceSet.add(spoken19[j+30][t]))
   const a=pages24.calls[j],to=target24(j)
   voiceSet.add(spoken19[j+42][a[2]]);voiceSet.add(spoken19[j+42][a[3]]);voiceSet.add(spoken19[to<12?to+42:to+18][a[5]])
  }
  radio24.forEach(t=>voiceSet.add(spoken19[20][t]))
  ok(voiceSet.size===127,'Voice total')
  for(const a of voiceSet)ok(a&&a[0].length&&a[1].length&&a[2]>.25,'Bad audio')
  for(let k=0;k<6;k++){
   await r.ready
   ok(d.at===k&&r.k===k&&!r.road&&r.people.length===3,'Arrival')
   for(const m of [0,1]){
    const j=k*2+m
    const a=r.people[m].actor
    ok(a.caller21===30+j&&a.skin.userData.identity21.mapped>300&&a.skin.userData.identity21.mouth>5,'Wrong cast')
    go(m);finish();click('personal');finish();click('show')
    for(let n=0;n<146&&r.auto>=0;n++)tick24(1/30)
    ok(r.mode==='inspect','Object reached')
    click('act');click('turn');for(let i=0;i<25;i++)tick24(.05)
    ok(r.open[m]>.98,'Not open')
    click('question')
    for(let n=0;n<140&&r.auto>=0;n++)tick24(.05)
    click('ask');finish();click('cross');finish()
    ok(d.known&(1<<j),'Known')
    press('Escape');press('r');click('crew'+j)
    click('look');tick24(.04);click('toggle');click('turn');tick24(.05);press('Escape')
    click('accept');finish();ok(d.jobs[j]===1,'Accepted')
    back24()
   }
   go(4);click('both');finish()
   click(k%2?'right':'left');finish()
   ok(d.cases[k]===k%2,'Written')
   click('desk');finish();click('board');ok(r.road&&r.mode==='dock','Boarding')
   click('orbit');click('pilot')
   press('v');ok(r.road.cam===1,'Look')
   press('p');tick24(.05);ok(r.road.dist===0,'Pause')
   press('p');keys.d=true;keys.w=true;keys.e=true
   for(let n=0;n<12;n++)tick24(.04)
   keys={};ok(r.road.dist>2&&(k===1||r.road.x>0),'Pilot')
   if(r.road.air)ok(r.road.y>0,'Climb')
   press('Escape');click('assist')
   for(let n=0;n<1450&&r.mode==='drive';n++)tick24(1/24)
   ok(r.mode==='receipt'&&d.runs[k]===6,'Arrival '+k+' / '+d.runs[k])
   legs++
   click('land');finish();normalize24(JSON.parse(JSON.stringify(s)))
   back24()
  }
  ok(endReady24(d),'Return')
  final24();ok(!ui.querySelector('.x24_end2'),'No crew ending yet')
  for(let k=0;k<6;k++){
   house24(k)
   for(const m of todo24()){
    calls24();click('hand'+m);finish()
    ok(d.jobs[m]===2,'Handover')
    book24(true);click('cell'+m);click('finish');finish()
    ok(d.jobs[m]===3,'Message returned')
   }
  }
  ok(total24(d.jobs,3)===12,'All side cases')
  for(let i=0;i<3;i++){
   d.end=-1;final24();click('end'+i);finish()
   ok(d.end===i,'Broadcast');normalize24(s)
  }
  click('exit');ok(!port24,'Exit')
  const saved=JSON.parse(localStorage.getItem(slot));normalize24(saved);ok(saved.route24.end===2,'Resume')
  for(const patch of [{at:7},{heard:0},{cases:[1]},{reached:1},{jobs:nums24(12,4)}]){
   let hit=false;try{normalize24({route24:{...saved.route24,...patch}})}catch{hit=true}
   ok(hit,'Bad save')
  }
  ui.querySelector('.garage24').click()
  for(let k=0;k<6;k++){click('pick'+k);ok(port24.k===k&&port24.free,'Fleet')}
  press('Escape');ok(!port24,'Garage exit')
  return {checks,walks,legs,voices:voiceSet.size,deliveries:12}
 }finally{
  if(port24)leave24()
  s=prior;intro();if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
 }
}
