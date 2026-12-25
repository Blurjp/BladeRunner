// Release-only harness. Travel uses production controls at both sites and on the train.
window.verifyTenant16=(combat=false)=>{
 let old=s,store=localStorage.getItem(slot),render=grade12,log=[],visits=0
 function check(x,m){if(!x)throw Error('Tenant • '+m+' / '+ui.textContent.slice(0,125))}
 function button(txt){return [...ui.querySelectorAll('button')].find(b=>b.textContent.trim()===txt)}
 function click(txt){let el=button(txt);check(!!el,'missing button '+txt);el.click()}
 function press(key){window.onkeydown({key});window.onkeyup({key})}
 function walk(k){
  let r=flat16;check(r&&!sheet16,'no floor '+k)
  let path=path16(r,k)
  check(path.length<1200,'unbounded path')
  let fold=r.fabric;r.fabric=null
  for(let [x,z] of path){
   let dx=x-r.x,dz=z-r.z
   r.yaw=Math.atan2(dx,-dz)
   keys={w:true}
   animate16(Math.hypot(dx,dz)/2.73)
   if(nearest16(r)===k&&Math.hypot(r.x-r.points[k][0],r.z-r.points[k][1])<1.48)break
   check(free16(r,r.x,r.z),'overlapping collider')
  }
  keys={};r.fabric=fold;animate16(1/60)
  check(nearest16(r)===k,'wrong target '+k+' at '+r.x+' '+r.z+' goal '+JSON.stringify(r.points[k]))
  visits++;press('e');check(sheet16,'interaction '+k)
 }
 function tick(n,hold={}){
  keys=hold
  for(let i=0;i<n;i++)update11(i*1000/45,1/45)
  keys={}
 }
 try{
  grade12=()=>{};s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  if(combat)Object.assign(file15(),{decision:3,order:1,visited:31,protect:2})
  if(bay)close11()
  intro();ui.querySelector('.call16').click();click('Enter apartment')
  press('j');check(sheet16,'journal button');press('Escape');check(!sheet16,'journal did not close')
  walk(0);click('Log evidence');walk(1);click('Keep the tape')
  click('Notes J');click('Title');loadSave();openTenant16();click('Resume case')
  check(memory16().home===3,'missing saved evidence')
  walk(2)
  function dial(n){ui.querySelectorAll('.knobs15 button')[n-1].click()}
  ;[2,2,2].forEach(dial);check(memory16().attempt===1,'wrong sequence accepted')
  ;[3,1,2].forEach(dial)
  click(combat?'Leave it running':'Unplug the recorder');walk(3)
  click('Descend to Line 09');click(combat?'Intercept the crew':'Use the readers')
  check(!!bay?.rail16&&!sheet16&&!flat16,'train not started')
  if(combat){tick(430,{w:true,shift:true,f:true});press('e')}
  else{tick(148,{w:true});press('e');tick(250,{w:true});press('e');tick(220,{w:true,shift:true})}
  tick(990-Math.round(bay.rail16.seconds*45))
  check(bay.rail16.secured&&bay.rail16.open===1,'door stayed shut')
  log.push(['train',bay.hero.hp,bay.rail16.travel])
  press('e');check(memory16().stage===2&&!bay,'handoff')
  click('Enter the exchange')
  walk(0);click('What happens if I name you?');click('Back to the floor')
  walk(1);click('Copy gauge reading');walk(2);click('Trace circuit IV');walk(3)
  click('Test the feed');check(memory16().attempt===2,'accepted a power failure')
  for(let i of [1,3])ui.querySelectorAll('.grid16 button')[i].click()
  click('Test the feed')
  check(!!button('Send the tape')===combat,'battery rules')
  check(!!button('File two addresses')!==combat,'receipt rules')
  click(combat?'Send the tape':'File two addresses')
  check(memory16().stage===3,'choice not saved')
  click('Go home');walk(0);click('Answer the landing');walk(2)
  let credits=state().credits
  click(combat?'Ask what he brought':'Ask for his name');finishTenant16(1)
  check(memory16().stage===4&&state().credits===credits+(combat?18:14),'double reward')
  click('Case board')
  check(ui.textContent.includes('Flood Exchange')&&access10()[combat?2:0],'missing court consequence')
  loadSave();check(memory16().stage===4,'case lost on reload')
  return {combat,visits,log,record:memory16()}
 }finally{
  grade12=render;keys={};s=old
  if(store===null)localStorage.removeItem(slot);else localStorage.setItem(slot,store)
  leave16()
 }
}
window.shot16=(index,x,z,yaw,stage=0)=>{
 if(flat16)clearSpace16()
 if(bay)close11()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
 if(index)Object.assign(memory16(),{stage:2,home:7,reply:1,route:1,exchange:stage})
 enterSite16(index);let r=flat16;Object.assign(r,{x,z,yaw})
 r.actor.o.rotation.y=Math.PI-yaw;animate16(.04)
 return renderer.domElement.toDataURL('image/jpeg',.963)
}
window.checkClips16=async()=>{
 let out=[]
 for(let k of Object.keys(sounds16)){
  let a=new Audio(sounds16[k])
  await new Promise((res,rej)=>{a.oncanplay=res;a.onerror=()=>rej(Error('decode '+k))})
  if(!a.duration||a.duration<.15)throw Error('duration '+k)
  out.push([k,+a.duration.toFixed(2)])
 }
 return out
}
window.prepare16=()=>{leave16();s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()}

window.checkSlots16=()=>{
 const old=s,stateBefore=localStorage.getItem(slot),saved=[1,2,3].map(n=>localStorage.getItem(keySlot16(n)))
 function click(label){const b=[...ui.querySelectorAll('button')].find(x=>x.textContent===label);if(!b)throw Error('Checkpoint • '+label+' missing');b.click()}
 try{
  for(let n=1;n<=3;n++)localStorage.removeItem(keySlot16(n))
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  intro();click('Save slots')
  for(let i=1;i<=3;i++){
   state().credits=30+i
   click('Save '+i)
   if(snapshot16(i).game.rpg.credits!==30+i)throw Error('checkpoint data')
  }
  click('Save 1');click('Cancel')
  if(snapshot16(1).game.rpg.credits!==31)throw Error('unexpected overwrite')
  click('Save 1');click('Replace')
  if(snapshot16(1).game.rpg.credits!==33)throw Error('replace failed')
  click('Load 2');click('Restore')
  if(state().credits!==32||!ui.querySelector('.home15')||sheet16)throw Error('restore failed')
  return '3 manual slots, cancel, overwrite and reload'
 }finally{
  saved.forEach((v,i)=>v===null?localStorage.removeItem(keySlot16(i+1)):localStorage.setItem(keySlot16(i+1),v))
  s=old
  if(stateBefore===null)localStorage.removeItem(slot);else localStorage.setItem(slot,stateBefore)
  leave16()
 }
}
