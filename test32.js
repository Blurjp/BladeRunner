window.suiteCases32=async()=>{
 if(!run28)start28()
 let r=run28
 const dump=()=>JSON.stringify([r.room?.venue,r.hall29?.p,r.address?.id,r.d.room,r.foot,r.focus,r.view,r.nav?.phase,r.tour32?.phase,r.menu,r.d.clues32,r.path?.j])
 const ck=(t,msg)=>{if(!t)throw Error(msg+' '+dump())}
 const press=k=>keyAction28(r,k),tick=(n=1)=>{while(n--)tick28(r,.055)}
 const until=(f,msg,n=2300)=>{while(!f()&&n-->0)tick();ck(f(),msg)}
 const resume=()=>{save();normalize32(s);normalize28(s);leave28();loadSave();start28();r=run28;tick(3)}
 let lastSite
 press('k');press('v');press('4');until(()=>!r.nav,'flyby')
 ck(!r.foot&&Math.abs(r.d.y-25)<.05&&r.way32?.index32===3,'hover');press('g')
 until(()=>r.room?.venue===3,'enter from hover')
 for(const i of [3,4,5,6,7,8,0,1,2]){
  press('k');ck(r.menu==='docket32','log');press(String(i+1))
  until(()=>r.room?.venue===i&&!r.tour32&&!r.path,'arrive '+i)
  tick(4);ck(r.room.root.parent===r.sc,'same world')
  if(i===5||i===1){resume();ck(r.room?.venue===i,'restore')}
  for(let j=0;j<3;j++){
   press(String(j+1));until(()=>r.focus===j,'reach '+i+'/'+j)
   tick(3)
   if(i===2&&j===0){press('[');press(']');ck(r.d.clues32.channel===3,'compare')}
   if(i>=3&&j===0)press('r')
   press('e')
  }
  ck(read32(r,i)===7,'log entries')
  if(i>=3){
   press('t');until(()=>r.converse29,'talk');tick(4)
   ck(r.converse29.clip&&r.converse29.text===count32.witnesses[i-3][1],'speech')
   press('e')
  }
  console.log('Reached',sites32[i][0],i,read32(r,i))
  lastSite=i
 }
 for(const [i,k] of [[2,'vote'],[4,'file']]){
  if(i!==lastSite){press('k');press(String(i+1));until(()=>r.room?.venue===i&&!r.tour32&&!r.path,'retry')}
  press('p');until(()=>r.focus===2,'decision');press('p')
  ck(r.decide32&&full32(r.d.clues32,i===2?0:1),'unlocked')
  for(let n=0;n<3;n++){
   r.decide32=true;r.d.clues32[k]=-1
   press(String(n+1));ck(r.d.clues32[k]===n,'ending')
   normalize32(s)
  }
  if(i===2){tick(64);ck(!r.silence32&&r.sub32.pair[1]===tone32.consequences[2][3],'live line');press('f');until(()=>r.room&&!r.room.upper,'lobby')}
 }
 resume();ck(r.d.clues32.vote===2&&r.d.clues32.file===2,'saved conclusions')
 press('k');press('6');until(()=>r.room?.venue===5&&!r.tour32&&!r.path,'return')
 press('1');until(()=>r.focus===0,'lining');ck(r.d.clues32.liner&&ui.innerText.includes('seventh'),'echo')
 resume();ck(r.d.clues32.liner,'saved lining')
 press('f');until(()=>!r.room&&!r.path,'leave');press('f');until(()=>!r.foot,'vehicle')
 return 'Nine buildings, 27 leads, 6 witnesses, 6 outcomes, street, lift, flight and save passed'
}
window.shot32=async name=>{
 const r=run28,d=r.d
 const [m,i,w,x,z,o,h,cam]=name.replace('_','').split('.'),j=+i
 r.menu='';r.converse29=null;r.tour32=null;r.nav=r.path=null;r.view=0;r.zoom=1;r.orbit=r.tilt=0
 r.hidden=false;mute32(r)
 if(r.foot)board28(r)
 r.city.climate(d.light=+w)
 const p=site32(j)
 if(m==='air'||m==='deck'){
  reference28(r,[1,14,11,5,6,16,2,4,0][j]);equip28(r,+x)
  r.orbit=+o/100;r.tilt=+h/100;r.zoom=+z/100;r.view=+cam||0;r.city.climate(d.light=+w)
 }else if(m==='city'){
  equip28(r,+x);preview28(r,site32(j).id)
  r.orbit=+o/100;r.tilt=+h/100;r.zoom=+z/100;r.view=+cam||0
 }else if(m==='book'){toggle28(r,'docket32');return true}
 else{
  r.city.stream(p.x,p.z);arrive28(r,p);walk28(r)
  if(m==='street'){r.foot.x=p.x+ +x/100;r.foot.z=p.z+ +z/100;r.foot.yaw=+o/100}
  else{
   if(j<3)deck32(r,j,{x:+x/100,z:+z/100,yaw:+o/100})
   else open28(r,p,{a:p.a,b:p.b,x:+x/100,z:+z/100,yaw:+o/100})
   await r.room.ready
   if(m==='look'){
    const a=r.room.spots[+cam]
    r.foot.x=r.hall29.x+a.x;r.foot.z=r.hall29.z+a.z
    threshold29(r);check28(r,+cam)
   }
  }
  if(j>=3&&r.room?.trigger)r.time+=3,r.room.trigger(r.time-1.38)
  r.tilt=+h/100;r.view=m==='look'?1:+cam||0
  r.eli.o.rotation.y=r.foot.yaw+Math.PI
 }
 for(let t=0;t<7;t++)tick28(r,.043)
 hud28(r);tick28(r,.02);await new Promise(ok=>setTimeout(ok,150));r.lens()
 if(name.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.97)
}
