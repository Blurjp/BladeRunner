// Exercise the actual deck controllers. Run only in review.html.
window.deckStage22=async(k=0,spot=-1,talk=false)=>{
 if(sky19)skyExit19()
 s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s);log22().step=k;intro()
 ui.querySelector('.crossing22').click()
 const r=sky19,w=r.walk22
 if(spot>=0){guide22(spot);for(let n=0;n<1200&&w.to>=0;n++)tickWalk22(r,1/30)}
 if(!talk)walkHud22()
 const ready=await w.geo.ready
 frameWalk22(r,.04)
 return {ready,k:w.k,near:w.near,geo:renderer.info.memory}
}
window.deckFrame22=(offset=0,hide=true,sec=0)=>{
 const r=sky19,w=r.walk22
 if(hide&&!w.focus){r.quietUI=true;walkHud22()}
 w.yaw+=offset
 for(let j=0;j<sec*30;j++)tickWalk22(r,1/30)
 frameWalk22(r,.03)
 return renderer.domElement.toDataURL('image/jpeg',.97)
}
window.verifyCrossing22=async()=>{
 const old=s,raw=localStorage.getItem(slot)
 let checks=0,journeys=0
 function check(a,t){checks++;if(!a)throw Error('Crossing '+t+' '+ui.textContent.slice(0,110))}
 const click=q=>{const el=ui.querySelector(q);check(el,q);el.click()}
 const walk=()=>{
  const r=sky19,w=r.walk22
  if(!w)return
  for(let n=0;n<1500&&r.walk22&&w.to>=0;n++)tickWalk22(r,1/30)
  check(w.to===-1||!r.walk22,'auto walk stopped')
 }
 const key=key=>{const e={key,repeat:false,preventDefault(){}};window.onkeydown(e);window.onkeyup(e)}
 const landed=k=>{
  walk()
  const r=sky19,sc=r.sc
  check(r.y<portY19+2&&r.canopy22,'pad held on departure')
  check(r.mode==='flight'&&r.auto,'boarded')
  for(let n=0;n<8500&&r.auto&&r.mode==='flight';n++)stepAir19(r,1/30)
  check(!r.auto&&separation19(r,...sites21[k])<4,'approach '+k)
  key('e');check(r.mode==='landing','descent');const bridge=r.canopy22?.geo
  for(let n=0;n<112&&r.mode==='landing';n++)stepAir19(r,1/30)
  check(r.sc===sc&&r.walk22?.geo===bridge&&r.walk22?.k===k&&r.walk22.main,'preserve skyline '+k);journeys++
 }
 try{
  if(sky19)skyExit19()
  s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s);intro()
  click('.wardrobe22');click('.back22');click('.crossing22')
  check(useDeck22(),'default')
  for(let i=0;i<6;i++){
   const row=crossing22[i],w=sky19.walk22
   check(w.crowd.length===3,'commuters')
   check(w.k===i&&w.main,'stop '+i)
   check((await w.geo.ready).every(Boolean),'art')
   check(spoken19[row[0]][row[2]]&&spoken19[row[0]][row[3]]&&spoken19[20][row[4]],'voices')
   if(i===0){
    keys.w=true;tickWalk22(sky19,.35);keys={};check(Math.hypot(w.x-w.geo.spots[0][0],w.z-w.geo.spots[0][1])>.95,'manual movement')
    key('5');walk();check(!ui.querySelector('.ch22_1'),'evidence gate');key('Escape')
   }
   click('.pin22_3');walk();check(w.focus==='talk','talk')
   click('.question22');check(log22().note,'statement');click('.tobeacon22');walk()
   if(i===1){
    key('Escape');const pos=[w.x,w.z];key('Escape');click('.airStart19')
    check(Math.hypot(sky19.walk22.x-pos[0],sky19.walk22.z-pos[1])<.01,'resume on beacon');key('e')
   }
   key(String(row[5]%5+1));check(log22().step===i,'reject wrong band')
   click('.ch22_'+row[5]);check(log22().step===i+1&&log22().notes===i+1,'recover '+i)
   const a=JSON.parse(localStorage.getItem(slot));normalize5(a);normalize22(a)
   if(i<5){click('.forward22');landed(i+1)}
  }
  click('.relief22')
  const before=JSON.stringify(s)
  for(let j=0;j<3;j++){
   s=JSON.parse(before);relief22();click('.relief22_'+j);check(log22().end===j,'outcome '+j)
   normalize22(s)
  }
  s=JSON.parse(before);log22().notes=5;relief22();check(!ui.querySelector('.relief22_2'),'joint line locked')
  key('Escape');key('2');walk();check(dockScene19?.venue21&&dockScene19.floor20===5,'walk into venue')
  click('.outside22');check(sky19.walk22?.k===5,'return to deck')
  key('3');walk();check(dockScene19?.view==='walk','tower lobby')
  click('.outside22');key('1');walk();check(sky19.mode==='flight','free departure')
  const r=sky19
  resetGrid19(r,121,987);r.leg=[121,987];arrivePier19()
  const w=r.walk22
  check(!w.main,'satellite')
  key('4');walk();key('Escape');key('5');walk();key(String(w.bearing))
  check(log22().scans===1,'local scan')
  key('Escape');key('e');check(!ui.querySelector('.ch22_1'),'no duplicate reward')
  key('Escape');key('Escape')
  const a=JSON.parse(localStorage.getItem(slot));normalize5(a);normalize22(a)
  for(const p of [{step:8},{notes:7},{end:2,notes:4},{miss:-1}]){
   let rejected=false
   try{normalize22({...a,crossing22:{...a.crossing22,...p}})}catch{rejected=true}
   check(rejected,'reject changed save')
  }
  return {checks,journeys,stops:6,voices:21,branches:3}
 }finally{
  if(sky19)skyExit19()
  s=old;intro()
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
 }
}
