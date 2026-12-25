// Exercise the Atlas through the same controls as the pilot. All comparisons of
// far coordinates use exact integers, never Number(whole coordinate).
window.verifyGrid19=()=>{
 const old=s,raw=localStorage.getItem(slot),remote=['71684012731340829610237659384539','-84371598270134098235467192401678']
 let steps=0,checks=0,jumps=0,restores=0,shifts=0
 const history=()=>airHistory19(),same=(p,q)=>p?.length===2&&p[0]===q[0]&&p[1]===q[1]
 const check=(ok,why)=>{
  checks++
  if(!ok)throw Error('Atlas · '+why+' · '+(sky19?JSON.stringify([sky19.mode,sky19.base,sky19.x,sky19.z,history().nav]):'no flight')+' · '+ui.textContent.slice(0,100))
 }
 const click=(sel,index=0)=>{
  const el=ui.querySelectorAll(sel)[index]
  check(el,'missing '+sel+' #'+index)
  el.click()
 }
 const press=key=>{
  const ev={key,repeat:false,preventDefault(){}}
  window.onkeydown(ev);window.onkeyup(ev)
 }
 // Use a separate arithmetic oracle for all expected coordinates.
 function plus(a,d){
  const i=BigInt(a)+BigInt(d)
  return i>=BigInt(-1e9)&&i<=BigInt(1e9)?Number(i):String(i)
 }
 const diff=(a,b)=>Number(BigInt(a)-BigInt(b))
 const distance=(p,q)=>Math.hypot(diff(p[0],q[0]),diff(p[1],q[1]))*420
 function here(p){
  const r=sky19
  check(same(nearPort19(r),p),'wrong nearest pier '+p)
  check(separation19(r,...p)<.0005,'pier offset')
  check(Math.abs(diff(p[0],r.base[0])*420-r.x)<.0005&&Math.abs(diff(p[1],r.base[1])*420-r.z)<.0005,'floating origin offset')
 }
 function reload(){
  const p=nearPort19(sky19),mode=sky19.mode
  skyExit19()
  const data=JSON.parse(localStorage.getItem(slot))
  normalize5(data);normalizeSky19(data);normalizeDock19(data)
  data.rpg=campaignState(data)
  s=data;startSky19();restores++
  check(sky19.mode===mode&&same(nearPort19(sky19),p),'saved location')
  check(history().pins.some(q=>same(q,remote)),'saved pin')
 }
 function locate(p){
  mapAir19()
  check(sky19.mode==='map','atlas')
  $('east19').value=String(p[0]);$('south19').value=String(p[1])
  click('.locate19')
  check($('east19').value===String(p[0])&&$('south19').value===String(p[1]),'truncated input')
  check(ui.querySelector('.tiles19 .chosen19')?.textContent.includes(dockData19(...p).name),'wrong selected port')
  check(ui.querySelectorAll('.tiles19 button').length===35,'incomplete atlas')
  check(!/\b(?:NaN|Infinity|undefined)\b/.test(ui.textContent),'invalid chart number')
 }
 function jump(p,pin=false){
  locate(p)
  if(pin){
   click('.pin19')
   check(history().pins.some(q=>same(p,q)),'wrong pin')
  }
  click('.jump19');jumps++
  check(sky19.mode==='flight'&&!sky19.auto&&same(history().nav,p),'chart jump')
  here(p)
 }
 function signature(){
  const r=sky19
  r.scenery.update(r.x,r.y,r.z,r.clock)
  const x=Math.round(r.x/420)*420,z=Math.round(r.z/420)*420
  const blocks=r.scenery.blocks(x,z,398)
  check(blocks.length>12,'missing skyline')
  return JSON.stringify(blocks.map(b=>[b.x-x,b.z-z,b.w,b.d,b.h,b.base||0].map(n=>Math.round(n*1000))))
 }
 function step(){
  const r=sky19,[a,b]=r.base,x=r.x,z=r.z
  stepAir19(r,1/60);steps++
  if(a!==r.base[0]||b!==r.base[1])shifts++
  const dx=diff(r.base[0],a)*420+(r.x-x),dz=diff(r.base[1],b)*420+(r.z-z)
  if(!(Math.hypot(dx,dz)<3.21&&Number.isFinite(r.y)))check(false,'discontinuous motion')
 }
 function cruise(p,resume=false){
  check(sky19.auto&&same(history().nav,p),'approach missing')
  if(resume){
   for(let k=0;k<104;k++)step()
   const before=separation19(sky19,...p)
   reload()
   check(Math.abs(before-separation19(sky19,...p))<.001&&same(history().nav,p),'midflight save drift')
   if(!sky19.auto)press('x')
  }
  for(let k=0;k<20000&&sky19.auto;k++)step()
  check(!sky19.auto&&sky19.mode==='flight'&&sky19.hp===1&&sky19.y<125,'approach failed')
  here(p)
 }
 function land(p){
  press('e');check(sky19.mode==='landing','landing gate')
  for(let k=0;k<210&&sky19.mode==='landing';k++)step()
  const d=dockScene19?.station
  check(sky19.mode==='dock'&&same([d?.ix,d?.iz],p)&&same(history().log[0],p),'pier mismatch')
  here(p)
 }
 function launch(){
  press('l');check(sky19.mode==='flight'&&!ward18&&sky19.scenery,'relaunch')
 }
 function dispatch(){
  press('1')
  if(nearWard18()!==0)click('.dockMeet19')
  click('.dockUse19')
 }
 try{
  s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
  intro();startSky19();takeControls19(sky19)
  for(const a of [...remote,-1e9,1e9,0])for(const k of [-2,-1,0,1,2]){
   check(addGrid19(a,k)===plus(a,k),'coordinate representation '+a+' plus '+k)
  }
  jump(remote,true)
  const first=signature()
  reload();here(remote)
  check(signature()===first,'generation changed after reload')
  land(remote)
  dispatch()
  const offers=Array.from(ui.querySelectorAll('.jobDock19'))
  check(offers.length===3,'dispatch options')
  for(const [slot,el] of offers.entries()){
   const job=dockJob19(dockScene19.station,slot,dockBook19().runs)
   const metres=Math.round(distance(remote,[job.ix,job.iz]))
   check(metres>0&&el.textContent.includes(metres+' m'),'inexact delivery distance')
  }
  click('.jobDock19',1)
  const job=skyContract19(),to=[job.ix,job.iz],fare=dockPay19(job)
  check(same(history().nav,to),'dispatch target')
  reload()
  check(skyContract19()&&same([skyContract19().ix,skyContract19().iz],to),'saved cargo')
  launch();press('x')
  cruise(to);land(to)
  const wallet=state().credits
  dispatch();click('.deliverDock19')
  check(!skyContract19()&&state().credits===wallet+fare,'payment')
  launch()
  // Traverse both sides of the small-integer representation boundary.
  for(const sign of [1,-1]){
   const b=remote[sign===1?1:0],from=[sign*999999999,b],target=[String(sign*1000000002),b]
   jump(from)
   locate(target);click('.flyTo19')
   cruise(target,sign===1)
   setSkyNav19(...from);press('x');cruise(from)
  }
  // Stage the craft one metre before the 8,000-pier precision threshold.
  // The real integrator crosses it and must preserve the entire local skyline.
  jump(remote)
  for(const sign of [1,-1]){
   const r=sky19,n=shifts
   const axis=sign===1?0:1,local=axis===0?'x':'z'
   r[local]=sign*(8000*420-1)
   Object.assign(r,{heading:axis===0?Math.PI/2:0,speed:123,lift:0,turnVel:0})
   const at=nearPort19(r),stamp=signature(),metres=history().travel
   step()
   check(shifts===n+1&&Math.abs(r[local])<2&&same(nearPort19(r),at),'missing signed rebase')
   check(signature()===stamp,'city changed across seam')
   check(history().travel-metres>2&&history().travel-metres<2.1,'odometer jump')
   const next=at.slice();next[axis]=plus(next[axis],sign)
   setSkyNav19(...next);press('x');cruise(next)
   reload();here(next)
  }
  // Points differing by a single unit are indistinguishable as doubles.
  const adjacent=[plus(remote[0],1),remote[1]]
  jump(adjacent)
  check(signature()!==first,'neighbor repeated skyline')
  jump(remote)
  check(signature()===first,'return trip changed skyline')
  check(history().pins.length===1&&history().log.length===2&&dockBook19().runs===1,'journal integrity')
  mapAir19();click('.pin19')
  check(history().pins.length===0,'unpin')
  return {checks,steps,jumps,restores,shifts,remote,to,fare,landings:history().landings}
 }finally{
  try{if(sky19)skyExit19()}finally{
   if(dockScene19)leaveDock19()
   sky19=null;keys={};s=old
   if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
   $('msg').textContent='';intro()
  }
 }
}
