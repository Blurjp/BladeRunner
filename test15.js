window.alt15=()=>{
 const before=s,stored=localStorage.getItem(slot),oldGrade=grade12
 function ok(test,msg){if(!test)throw Error('Transfer • '+msg)}
 function click(txt){let b=[...ui.querySelectorAll('button')].find(x=>x.textContent===txt);ok(b,txt);b.click()}
 function key(k){window.onkeydown({key:k});window.onkeyup({key:k})}
 function stop(){let [,x,z]=stops15[point15()];bay.body.setTranslation({x,y:.04,z},true);bay.body.setLinvel(vec12(),true);key('e')}
 function visit(x,z=-.82){room15.x=x;room15.z=z;move15(.02);key('e')}
 let result=[]
 try{
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;grade12=()=>{}
  intro();click('The Last Transfer');click('Drive to Last Cup');key('r');ok(bay.route15,'restart')
  key('e');ok(!room15,'too far');key('j');click('Back to wheel')
  let d=file15();d.visited=d.spoken=d.read=1
  key('j');click('Reroute to Central');stop();key('Escape');ok(!d.order,'early exit');key('r');ok(distance15(bay,bay.body.translation())<6,'parked checkpoint')
  for(let k of [2,1,3,4]){
    stop();ok(room15.index===k,'wrong room')
    visit(0,-3.1);ok(!reading15,'incomplete evidence bypass')
    visit(-1.45);click('Look for evidence');ok(!(d.spoken&1<<k),'preliminary response')
    visit(1.52);click('Log evidence');visit(-1.45);click('File testimony');visit(0,-3.1)
    if(k<3)click(k===2?'Route to Mercy':'Route to Pier 6')
    if(k===3){fuse15(2,1,2);click('Test line');click('Protect the cleaner');loadSave();d=file15();ok(d.protect===1&&d.order===2&&point15()===4,'resume at radio')}
    if(k===4){
     ok(!ui.textContent.includes('Submit the original'),'leaked uncut option')
     const balance=state().credits
     fileDecision15(3);ok(!d.decision,'unguarded audit')
     click('Suspend the gate');fileDecision15(2);ok(state().credits===balance+16&&d.decision===1,'duplicate award')
     click('The Borrowed Hour');ok(ui.textContent.includes('Central stops collecting fares'),'docket carry-over')
     result=[d.order,d.visited,d.decision,d.protect,state().credits]
    }
  }
  return result
 }finally{
  keys={};stopRadio15();grade12=oldGrade
  if(room15)dropRoom15()
  if(bay)close11()
  s=before
  if(stored===null)localStorage.removeItem(slot)
  else localStorage.setItem(slot,stored)
  back15()
 }
}
window.look15=(i)=>{
 if(room15)dropRoom15()
 if(bay)close11()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
 open15()
 if(i===6)return
 drive15()
 if(i===5){bay.clock=1;roam12(bay,.035)}
 else{
  bay.idle=true;interior15(i);roomUI15()
  room15.z=2.14;room15.x=-.43;room15.angle=.107;move15(1/30)
 }
 return renderer.domElement.toDataURL('image/jpeg',.955)
}
window.clear15=()=>{if(room15)dropRoom15();if(bay)close11();back15()}
window.speakTest15=i=>{
 if(room15)dropRoom15()
 if(bay)close11()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
 file15().read=1<<i
 open15();drive15()
 bay.idle=true;interior15(i);roomUI15();witness15()
 if(!room15?.interview||!room15.npc.face)throw Error('missing interview rig')
 return {face:room15.npc.face.name,frames:channel15['m'+i]?.length}
}
window.mediaTest15=async()=>{
 for(let k of ['0','1','2','3','4','w0','w1','w3','w4','rain']){
  let audio=new Audio(channel15[k]);await new Promise((ok,err)=>{audio.oncanplay=ok;audio.onerror=()=>err(Error('decode failed '+k))})
  if(audio.duration<1)throw Error('short clip '+k)
  if(k.startsWith('w')){
   const keys=channel15['m'+k[1]]
   if(Math.abs(audio.duration*50-keys.length)>7||Math.max(...keys)<60||Math.min(...keys)>15)throw Error('mouth curve '+k)
  }
 }
 return '10 decodes and 4 jaw curves'
}
// Exercise all three court referrals, including the transcript-only branch.
window.verifyCourt15=()=>{
 const snapshot=s,stored=localStorage.getItem(slot)
 try{
  for(let n=1;n<=3;n++){
   s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
   let d=file15();Object.assign(d,{order:2,visited:15,read:31,spoken:31,protect:2})
   fileDecision15(n)
   if(access10().some(Boolean))throw Error('missing corroboration allowed')
   d.follow=1<<(2*[0,2,4,3][n]+1)
   if(access10().join()!=[1,2,3].map(x=>x===n).join())throw Error('wrong referral')
   file10(n+1)
   if(docket10().verdict)throw Error('skipped the sworn comparisons')
   docket10().pairs=7
   file10(n+1)
   if(docket10().verdict!==n+1)throw Error('court filing failed')
  }
  return '3 referrals guarded and filed'
 }finally{
  s=snapshot
  if(stored===null)localStorage.removeItem(slot)
  else localStorage.setItem(slot,stored)
  back15()
 }
}
