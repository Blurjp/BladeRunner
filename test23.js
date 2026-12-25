window.verifyRoom23=async()=>{
 let checks=0,paths=0
 const old=s,raw=localStorage.getItem(slot)
 function expect(v,n){
  checks++
  if(!v)throw Error(n+' / '+flat23?.mode+' / '+ui.textContent.slice(0,195))
 }
 function click(sel){
  const b=ui.querySelector('.'+sel+'23');expect(!!b,'Button '+sel);b.click()
 }
 const key=k=>{const e={key:k,repeat:false,preventDefault(){}};window.onkeydown(e);window.onkeyup(e)}
 const lines=()=>{
  for(let i=0;i<22&&flat23.mode==='line';i++)click('forward')
  expect(flat23.mode!=='line','dialogue loop')
 }
 const tick=t=>{const r=flat23;for(let j=0;j<Math.round(t*20);j++)update23(r,.05)}
 const event=()=>{for(let i=0;i<315&&flat23.mode==='event';i++)update23(flat23,.05);expect(flat23.mode!=='event','event timeout')}
 const walk=()=>{
  const r=flat23
  for(let i=0;i<240&&r.moving;i++)update23(r,1/20)
  expect(!r.moving&&r.mode!=='walk','unreachable');paths++
 }
 const go=k=>{
  if(flat23.mode!=='walk')key('Escape')
  click('to'+k);walk()
 }
 const saveState=()=>{saveRoom23();const q=JSON.parse(localStorage.getItem(slot));normalize5(q);normalize23(q);return q}
 const restore=q=>{s=JSON.parse(JSON.stringify(q));flat23.d=s.windows23;walk23()}
 try{
  if(flat23)leave23()
  await window.begin23()
  const r=flat23
  for(const [k,[id,t]] of Object.entries(words23)){
   const a=spoken19[id][t]
   expect(a?.[0].length&&a[1].length>4&&a[2]>.25,'missing audio '+k)
  }
  expect(r.key==='open','opening')
  click('replay');lines()
  key('j');expect(r.mode==='notes','journal');key('Escape')
  keys.w=true;tick(.4);keys={};expect(r.z<2.6,'manual motion')
  go('phone');expect(!ui.querySelector('.send023'),'phone locked')
  go('ada');click('listen');lines();click('promise');lines();click('consent');lines()
  go('rosa');click('press');lines()
  go('tape');click('blue');expect(!ui.querySelector('.listenBlue23'),'white before blue')
  click('white');click('listenWhite');expect(r.playing,'reel playback');tick(.22);expect(r.head>.12,'reel seek');lines()
  const initial=saveState()
  click('blue');click('listenBlue');lines()
  expect(r.d.breach&&!proof23(r.d),'without permission')
  go('phone');lines();expect(!ui.querySelector('.send223'),'joint result locked')
  click('send1');click('hold');expect(r.d.end===-1,'hold')
  click('send1');click('commit');lines()
  expect(r.d.end===1&&echo23(r.d,true)==='coldA','privacy consequence')
  click('coda');lines();expect(saveState().windows23.coda,'epilogue')
  for(const end of [0,3]){
   restore(initial);go('phone');lines();click('send'+end);click('commit');lines()
   expect(saveState().windows23.end===end,'result '+end)
  }
  restore(initial)
  go('tea');click('pour');event();lines();click('pour');event();lines();click('pour');event();lines()
  expect(r.d.tea===3,'tea')
  go('box');click('lid');event();click('flip');lines()
  go('ada');click('confide');lines()
  go('rosa');click('confide');lines();click('consent');lines()
  go('tape');click('blue');click('listenBlue');lines();click('mend');lines()
  expect(r.d.apology&&!r.d.breach,'consent and apology')
  go('photo');click('electric');walk();click('powerdark');click('resume');walk();click('shade');walk();click('blinds');click('paper');walk()
  click('develop');tick(2.7);click('fix');expect(!r.d.photo,'underexposure')
  click('retry');click('develop');tick(7);key('e');lines();expect(r.d.photo,'print')
  go('window');click('blinds');click('electric');walk();click('powersignal');click('resume');walk()
  click('lamp1');click('hail');lines();expect(!r.d.signal,'single red')
  click('lamp2');click('hail');tick(6);expect(Math.abs(r.ferry-.5)<.01,'boat in view');event();lines()
  expect(proof23(r.d)&&!r.d.stamp,'signed evidence gate')
  go('ada');click('sign');lines()
  go('phone');lines();click('send2');click('commit');lines()
  expect(r.d.end===2&&r.d.stamp,'joint statement')
  click('coda');lines();const final=saveState()
  click('exit');expect(!flat23&&!!ui.querySelector('.start23'),'return to title')
  click('start');expect(flat23.d.end===2&&flat23.d.coda,'resume')
  click('back');go('tape');expect(!ui.querySelector('.blue23'),'no amendments')
  leave23();ui.querySelector('.crossing22').click();const w=sky19.walk22
  guide22(3)
  for(let i=0;i<300&&w.to>=0;i++)tickWalk22(sky19,.05)
  expect(!!ui.querySelector('.recall23'),'echo available')
  click('recall');expect(ui.textContent.includes(line23('backA')),'echo played')
  skyExit19()
  for(const change of [{tea:6},{ada:null},{end:5},{blue:false,breach:true},{stamp:false},{heard:['toString']},{last:[1,2,3,4]}]){
   let failed=false;try{normalize23({windows23:{...final.windows23,...change}})}catch{failed=true}
   expect(failed,'malformed save')
  }
  const legacy={...final};delete legacy.windows23;normalize5(legacy)
  return {checks,paths,voices:Object.keys(words23).length,files:4,receipts:final.windows23.heard.length}
 }finally{
  if(flat23)leave23();if(sky19)skyExit19();s=old;intro()
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
 }
}
window.voiceCheck23=async()=>{
 if(flat23)leave23()
 s=fresh();normalize5(s);s.mute15=false;s.rpg=campaignState(s);intro()
 ui.querySelector('.start23').click()
 const r=flat23
 await r.ready
 const results=[]
 for(const key of ['open','knock','archiveA','knell']){
  play23([key],walk23,{reel:key==='archiveA',total:1,span:.27,at:.13})
  await r.voice.play()
  await new Promise(ok=>setTimeout(ok,310))
  update23(r,.05)
  if(r.voice.paused||r.voice.currentTime<=0||!Number.isFinite(r.voice.duration)||Math.abs(r.voice.duration-r.duration)>.14)throw Error('Voice transport '+key)
  if(r.playing!==(key==='archiveA')||!!r.filter23!==(key==='archiveA'||key==='knell'))throw Error('Voice routing '+key)
  results.push([key,r.voice.currentTime,r.voice.duration,r.track[1].length/2])
 }
 leave23()
 return results
}
