// Walk to all three employees in each layout and complete repeatable contracts through the shipped controls.
function sampleDock19(theme){
 for(let i=-100;i<200;i++){
  const d=dockData19(i,0)
  if(d.theme===theme)return d
 }
 throw Error('Unknown theme')
}
window.shotDock19=(theme=2,role=-1)=>{
 const d=sampleDock19(theme)
 enterDock19(d.ix,d.iz)
 const r=dockScene19
 r.hideMarkers=true;r.clock=1.38
 if(role>=0)warpWard18(role)
 tickDock19(.04)
 return renderer.domElement.toDataURL('image/jpeg',.978)
}
window.verifyDock19=()=>{
 const saved=s,raw=localStorage.getItem(slot),old=grade12,oldKeys=keys
 const check=(ok,m)=>{if(!ok)throw Error('Dock · '+m)}
 const hit=(sel,n=0)=>{
  const node=ui.querySelectorAll(sel)[n]
  check(node,'missing '+sel+' #'+n)
  node.click()
 }
 const key=key=>keyDock19({key,repeat:false})
 const restart=()=>{
  const d=JSON.parse(localStorage.getItem(slot))
  normalize5(d);d.rpg=campaignState(d)
  check(JSON.stringify(d.skyJobs19)===JSON.stringify(s.skyJobs19),'save mismatch')
  s=d
 }
 const result={walks:0,themes:[],payouts:[],edges:0}
 try{
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  grade12=()=>{}
  for(let i of [-1e9,1e9])for(let z of [-1e9,1e9]){
   const d=dockData19(i,z)
   for(let j=0;j<12;j++)for(let k=0;k<3;k++){
    const c=dockJob19(d,k,j)
    check(dockInt19(c.ix)&&dockInt19(c.iz)&&!dockHere19(d,c),'edge destination')
    result.edges++
   }
  }
  for(let t=0;t<8;t++){
   const d=sampleDock19(t)
   check(JSON.stringify(d)===JSON.stringify(dockData19(d.ix,d.iz)),'unstable name')
   enterDock19(d.ix,d.iz)
   const r=dockScene19
   check(ward18===r&&r.people.length===3&&free16(r,r.x,r.z),'entry')
   check(!takeDock19(d,0)&&!deliverDock19(d),'remote transaction')
   check(!markRelay19(d,coilDock19(d))&&!pledgeDock19(d,1),'remote service')
   for(let n=0;n<3;n++){
    key(String(n+1))
    check(r.guide===n,'tracking')
    const path=path16(r,n)
    check(path.length>0,'no path '+t+'/'+n)
    for(let [x,z] of path){check(free16(r,x,z),'collision');r.x=x;r.z=z}
    tickDock19(.04)
    check(nearWard18()===n&&r.near===n,'contact out of reach')
    check(warpWard18(n)&&free16(r,r.x,r.z),'meet now')
    tickDock19(.04)
    key('e');check(ui.textContent.includes(r.slots[n].name),'missing name')
    if(n===1){
     hit('.reconnectDock19')
     check((dockStatus19(d)&1)===0,'bad signal accepted')
     const switches=1+d.seed%15
     for(let k=0;k<4;k++)if(switches&(1<<k))hit('.coilDock19',k)
     hit('.reconnectDock19')
     check(dockStatus19(d)===1&&!markRelay19(d,coilDock19(d)),'relay')
    }
    if(n===2){
     hit('.pledgeDock19',t%2)
     check(dockStatus19(d)===3+2*(t%2)&&!pledgeDock19(d,1),'watch choice')
    }
    key('Escape');result.walks++
   }
   result.themes.push(d.kind)
   leaveDock19()
   check(!ward18&&!dockScene19,'resources')
  }
  restart()
  const origin=sampleDock19(0)
  enterDock19(origin.ix,origin.iz)
  check(dockStatus19(origin)===3,'revisit')
  key('j');check(ui.textContent.includes('Beacon online'),'manifest');key('Escape')
  const xp=state().xp
  for(let k=0;k<4;k++){
   const d=dockScene19.station
   if(nearWard18()!==0){key('1');hit('.dockMeet19')}
   key('e');hit('.jobDock19',k%3)
   const job=skyContract19()
   check(job&&job.ix===airHistory19().nav[0]&&job.iz===airHistory19().nav[1],'autonav')
   check(!takeDock19(d,1)&&!deliverDock19(d),'duplicates at sender')
   restart()
   check(dockHere19(job,skyContract19()),'lost freight')
   leaveDock19();enterDock19(job.ix,job.iz)
   check(!deliverDock19(job.dest),'remote delivery')
   hit('.dockMeet19');hit('.dockUse19')
   const amount=dockPay19(job),balance=state().credits
   hit('.deliverDock19')
   check(!skyContract19()&&!deliverDock19(job.dest)&&state().credits===balance+amount,'duplicate payment')
   key('Escape')
   result.payouts.push(amount)
  }
  check(state().xp===xp+1&&dockBook19().runs===4&&dockBook19().receipts.length===4,'progress')
  restart()
  const malformed=JSON.parse(localStorage.getItem(slot))
  malformed.skyJobs19.active=[1.5,1,0]
  let rejected=false
  try{normalizeDock19(malformed)}catch{rejected=true}
  check(rejected,'bad save')
  return result
 }finally{
  leaveDock19();grade12=old;keys=oldKeys
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  s=saved;intro()
 }
}
