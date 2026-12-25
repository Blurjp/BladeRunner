// Instrumented build. Drive with throttle, brakes, lift and the actual scanner input.
;(()=>{
 let backup=null
 const press=key=>{
  const e={key,repeat:false,preventDefault(){}}
  window.onkeydown(e);window.onkeyup(e)
 }
 function begin(){
  window.endPursuit20()
  backup={state:s,save:localStorage.getItem(slot)}
  s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
  intro();startSky19();takeControls19(sky19)
  skyHud19()
 }
 window.endPursuit20=()=>{
  if(!backup)return
  try{if(sky19)skyExit19()}finally{
   s=backup.state;keys={}
   if(backup.save==null)localStorage.removeItem(slot);else localStorage.setItem(slot,backup.save)
   backup=null;$('msg').textContent='';intro()
  }
 }
 function pilot(r,q){
  const speed=q.id===0?56+8.84*Math.cos(q.t*.52)+.43*(q.target-q.p-97):q.id===1?49+.54*(q.target-q.p-38):107
  const lift=q.dy-r.lift*.236
  keys={w:r.speed<speed,s:r.speed>speed+2,j:true,r:lift>1,f:lift< -1}
  if(q.id===0&&q.target===2520)keys={' ':true,j:true}
 }
 function drive(r,seconds,fail=false){
  let i=0
  for(;i<60*seconds&&r.chase20&&r.mode==='flight';i++){
   if(fail)keys={' ':true};else pilot(r,r.chase20)
   stepAir19(r,1/60)
  }
  keys={}
  return i
 }
 window.stagePursuit20=(id=-1,seconds=4)=>{
  try{
   begin();frameAir19(0);press('p')
   if(id>=0){
    press(String(id+1));drive(sky19,seconds)
    if(sky19.mode==='flight')frameAir19(0)
   }
   const r=sky19,q=r.chase20
   return {mode:r.mode,t:q?.t,gate:q?.gate,link:q?.link,grade:r.result20?.rating}
  }catch(e){window.endPursuit20();throw e}
 }
 window.verifyPursuit20=()=>{
  let checks=0,steps=0
  const check=(ok,m)=>{
   checks++
   if(!ok)throw Error('Signals · '+m+' · '+JSON.stringify([sky19?.mode,sky19?.chase20?.id,sky19?.chase20?.t,sky19?.result20])+' · '+ui.textContent.slice(0,128))
  }
  try{
   begin()
   const r=sky19,base=r.sc.children.length,nav=airHistory19().nav.slice()
   const balance=state().credits,xp=state().xp
   check(!r.chase20&&ui.querySelector('.signal20'),'entry')
   ui.querySelector('.signal20').click()
   check(r.mode==='pursuit'&&ui.querySelectorAll('.job20').length===3,'desk')
   press('Escape');check(!r.chase20&&r.mode==='flight','decline')
   const far=['-22319780657092346128701987846327','17888060030948210042982760586308']
   resetGrid19(r,...far)
   press('p');press('1')
   check(r.chase20?.port.every((v,i)=>v===far[i]),'signed dispatch')
   check(ui.querySelector('.scope20 canvas')&&r.chase20.visual.root.parent===r.sc,'radar and target')
   press('e');check(r.mode==='flight','landing override')
   press('a');check(!r.chase20.assist,'manual')
   press('x');check(r.chase20.assist,'assist')
   press('b');check(r.chase20.cost>0&&r.hp===1,'recovery')
   press('m');check(r.mode==='pursuit'&&r.chase20,'map pause')
   press('p');check(r.mode==='flight'&&r.chase20,'resume')
   press('Escape');press('q')
   check(!r.chase20&&r.sc.children.length===base&&separation19(r,...far)<1,'abort and cleanup')
   check(balance===state().credits,'abort paid')
   const runs=[]
   for(const i of [0,1,2,2]){
    press('p');press(String(i+1))
    const q=r.chase20,first=records20().wins[i]===0
    check(q&&q.id===i&&q.visual.root.children.length>=2,'job launch')
    const before=state().credits,skill=state().xp
    if(first){
     steps+=drive(r,69,true)
     check(r.result20&&!r.result20.win&&!q.visual.root.parent,'failed attempt')
     check(before===state().credits&&skill===state().xp,'failure paid')
     press('r');check(r.chase20?.seed===q.seed,'retry')
    }
    const live=r.chase20
    steps+=drive(r,70)
    check(r.result20?.win&&r.mode==='pursuit'&&(live.spoke||i===2&&live.gate===8),'finish '+i)
    check(!live.visual.root.parent&&r.sc.children.length===base,'geometry release')
    check(state().credits===before+calls20[i][3]&&state().xp===skill+(first?1:0),'reward')
    runs.push({id:i,time:live.t,grade:r.result20.rating,gates:live.count})
    press('Enter');check(!r.result20&&r.mode==='flight','continue')
   }
   const data=JSON.parse(localStorage.getItem(slot))
   normalize5(data);normalizePursuit20(data)
   check(data.pursuit20.wins.join()==='1,1,2'&&state().xp===xp+3,'persistent records')
   check(data.flight19.nav.join()===nav.join()&&data.flight19.route===0,'story isolation')
   data.pursuit20.best[2]=101
   let bad=false
   try{normalizePursuit20(data)}catch{bad=true}
   check(bad,'bad grade accepted')
   return {checks,steps,runs,wins:records20().wins}
  }finally{window.endPursuit20()}
 }
})()
