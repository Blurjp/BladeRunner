// Instrumented build only. Keep browser saves intact even if an assertion fails.
;(()=>{
 let restore=null
 function begin(){
  window.endFlight19()
  restore={state:s,raw:localStorage.getItem(slot)}
  reset()
 }
 function reset(){
  if(sky19)skyExit19()
  s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
  intro();startSky19()
 }
 window.endFlight19=()=>{
  if(!restore)return
  const {state,raw}=restore
  try{
   if(sky19)skyExit19()
  }finally{
   if(dockScene19)leaveDock19()
   sky19=null;keys={};s=state;restore=null
   if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
   $('msg').textContent=''
   intro()
  }
 }
 const snap=()=>{
  const {x,y,z,heading,mode,view,elapsed,intro,auto,hp,speed,scenery}=sky19
  return {x,y,z,heading,mode,view,elapsed,intro,auto,hp,speed,route:airHistory19().route,stats:scenery&&{...scenery.stats}}
 }
 function advance(t){
  if(!Number.isFinite(t)||t<0)throw Error('Expected positive seconds')
  for(let n=0;n<Math.ceil(t*60);n++){
   if(!['flight','landing'].includes(sky19.mode))break
   stepAir19(sky19,Math.min(1/60,t-n/60))
  }
 }
 window.stageFlight19=(t=0,view=-1)=>{
  try{
   begin();advance(t)
   if(view>=0&&sky19.mode==='flight'){
    takeControls19(sky19);sky19.view=view;sky19.lastHUD=-1
   }
   $('msg').textContent=''
   frameAir19(0)
   return snap()
  }catch(err){window.endFlight19();throw err}
 }
 window.flyStep19=(dt=0)=>{
  if(!sky19)throw Error('No active flight')
  advance(dt);frameAir19(0)
  return snap()
 }
 window.verifyFlight19=()=>{
  let checks=0,steps=0
  const runs=[]
  const require=(ok,label)=>{
   checks++
   if(!ok)throw Error('Air route · '+label+' · '+(sky19?JSON.stringify(snap()):'no flight'))
  }
  const press=key=>{
   const e={key,repeat:false,preventDefault(){}}
   window.onkeydown(e);window.onkeyup(e)
  }
  const until=(seconds,done,why)=>{
   for(let n=0;n<seconds*60&&!done();n++){stepAir19(sky19,1/60);steps++}
   require(done(),why)
  }
  const read=()=>{
   const data=JSON.parse(localStorage.getItem(slot))
   normalize5(data);normalizeSky19(data);data.rpg=campaignState(data)
   return data
  }
  const arrival=(i,j)=>{
   until(110,()=>!sky19.auto,'approach timed out')
   require(sky19.mode==='flight'&&separation19(sky19,i,j)<2&&sky19.y<125&&Math.abs(sky19.speed)<4,'unsafe approach')
   press('e')
   require(sky19.mode==='landing','landing input')
   until(4,()=>sky19.mode==='dock','touchdown timed out')
   const d=dockScene19?.station
   require(d?.ix===i&&d?.iz===j&&ward18===dockScene19,'wrong pier')
   const h=read().flight19
   require(h.place[4]===1&&h.log[0][0]===i&&h.log[0][1]===j,'missing dock save')
  }
  try{
   begin()
   for(let pick=0;pick<=1;pick++){
    if(pick)reset()
    const r=sky19,h=airHistory19(),before=state().credits,xp=state().xp
    require(r.intro&&r.auto&&!h.opened&&r.scenery,'opening')
    until(32,()=>!r.intro,'opening handoff')
    require(h.opened&&r.auto&&r.z<-1300&&r.cue===3,'opening cues')
    for(const route of [1,2]){
     until(50,()=>h.route===route,'missed relay '+route)
     const [i,j]=itinerary19[route]
     require(r.auto&&h.nav[0]===i&&h.nav[1]===j,'guidance interrupted')
    }
    until(50,()=>r.mode==='decision','missing choice')
    require(h.route===2&&h.ruling===-1&&!r.auto,'premature ruling')
    skyChoose19(2)
    require(r.mode==='decision','invalid choice')
    skyChoose19(pick);skyChoose19(1-pick)
    require(h.ruling===pick&&r.auto&&h.route===3,'choice not locked')
    arrival(0,-8)
    require(h.route===4&&h.landings===1&&state().credits===before+18&&state().xp===xp+1,'route reward')
    require(read().flight19.ruling===pick,'ruling save')
    runs.push({pick,travel:Math.round(h.travel),seconds:Math.round(r.elapsed)})
   }
   skyExit19()
   s=read();startSky19()
   require(sky19.mode==='dock'&&dockScene19?.station.iz===-8,'resume dock')
   const credits=state().credits
   press('l')
   const r=sky19
   require(r.mode==='flight'&&r.scenery&&!dockScene19&&!ward18,'relaunch')
   require(setSkyNav19(-3,-6),'negative waypoint')
   press('x');require(r.auto,'X engage')
   press('x');require(!r.auto,'X cancel')
   press('x');arrival(-3,-6)
   require(state().credits===credits,'repeated story reward')
   press('l')
   const fromY=r.y,fromX=r.x,fromZ=r.z
   keys={w:true,shift:true,r:true,d:true};advance(.6);keys={}
   require(r.speed>25&&r.y>fromY+10&&r.turnVel>0&&Math.hypot(r.x-fromX,r.z-fromZ)>8,'manual lift, turn and throttle')
   press('e');require(r.mode==='flight','unsafe landing')
   keys={' ':true};advance(1);keys={}
   require(Math.abs(r.speed)<3,'air brake')
   // Fly into a real tower from the adjacent open lane, not a dummy collider.
   const tower=r.scenery.blocks(210,210,205).find(b=>!b.base&&b.h>48)
   require(tower,'no test tower')
   Object.assign(r,{x:0,y:36,z:tower.z,speed:129,heading:Math.PI/2,turnVel:0,lift:0,auto:false})
   until(5,()=>r.contact>0,'tower collision')
   require(r.hp<1&&r.speed<0,'impact response')
   press('b')
   require(r.hp===1&&r.speed===0&&r.y===156&&separation19(r,...nearPort19(r))===0,'B recovery')
   // Restore a remote airborne save. Fly the last two blocks and land normally.
   const i=74193261,j=-63957192
   require(setSkyNav19(i,j),'remote navigation')
   require(!setSkyNav19(1.5,0)&&!setSkyNav19(0,1e9+1),'invalid waypoint')
   Object.assign(r,{x:(i-1)*420,y:211,z:(j+1)*420,heading:0})
   skyCheckpoint19();skyExit19();s=read()
   require(s.flight19.nav[0]===i&&s.flight19.nav[1]===j&&s.flight19.place[4]===0,'remote save')
   startSky19()
   require(!sky19.intro&&sky19.x===(i-1)*420&&sky19.z===(j+1)*420,'remote resume')
   sky19.scenery.update(sky19.x,sky19.y,sky19.z,0)
   press('x');require(sky19.auto,'remote approach')
   arrival(i,j)
   const final=read().flight19
   require(final.landings===3&&final.log.length===3&&final.route===4,'flight log')
   for(const invalid of [{ruling:-1},{log:[[0,.5]]},{travel:-1},{place:[0,Infinity,0,0,0]},{nav:[0,1e9+1]}]){
    let rejected=false
    try{normalizeSky19({flight19:{...final,...invalid}})}catch{rejected=true}
    require(rejected,'invalid flight save accepted')
   }
   // A replay from the title must leave the real route exactly as we found it.
   skyExit19();startSky19(true)
   require(sky19.intro&&sky19.replay,'opening replay')
   advance(1.1);skyExit19()
   require(JSON.stringify(read().flight19)===JSON.stringify(final),'opening replay changed saved route')
   return {checks,steps,runs,log:final.log,travel:Math.round(final.travel)}
  }finally{window.endFlight19()}
 }
})()
