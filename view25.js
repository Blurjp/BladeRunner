window.begin25=async()=>{
 if(port24)leave24()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
 ui.querySelector('.start25').click()
 const r=port24
 await r.ready;halt24(r);deckHud25()
 return [r.k,r.people.length,r.people[0].actor.skin.userData.identity25.mapped]
}
window.look25=async(kind,clean=false)=>{
 const r=port24,k=+kind.match(/\d+/)?.[0]||0,key=kind.replace(/\d+/,'')
 halt24(r)
 dock24(k,false);await r.ready
 if(['city','street','shock','road'].includes(key)){
  if(['city','street'].includes(key)){
   free25(r);keys.w=true
   for(let j=0;j<95;j++){
    keys.d=j>73&&key==='city'
    keys.e=j<32;tick24(.05)
   }
   keys={};await new Promise(done=>setTimeout(done,230))
  }else{
   drive24(key==='road')
   for(let j=0;j<220;j++){
    tick24(.05)
    if(key==='road'&&j>=43||key==='shock'&&r.road.impact.events>0)break
   }
  }
 }else{
  board25(r,true);await r.ready
  r.z=2.2;r.x=-.12
  if(key==='face'||key==='guest'){
   const j=k*2+ +(key==='guest');r.z=-.99
   say24([[42+j,voice25(j)[0]]],deckHud25)
  }
  if(key==='dial'){state25().heard=4095;r.deck25.knobs=[4,7];tune25()}
  if(key==='window'){r.yaw=1.51;r.x=.38;r.z=-.10}
  if(key==='photo')record25()
  if(key==='item')object25(1)
  if(key==='log')log25()
  if(key==='talk')talk25(0)
 }
 for(let j=0;j<(key==='shock'?4:19);j++)tick24(.05)
 if(clean){r.c.clearViewOffset();r.c.aspect=cam.aspect;r.c.updateProjectionMatrix()}
 r.paint()
 return clean?renderer.domElement.toDataURL('image/jpeg',.966):[r.mode,r.road.dist,renderer.info.memory]
}
