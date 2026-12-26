// Exercise real UI handlers, world ticks, saves and the production lens.
window.take48=async name=>{
 if(!window.rideCheck48){
  let r=run28
  const press=k=>keyAction28(r,String(k)),tick=(n=1)=>{while(n--)tick28(r,.0625)}
  const d=()=>r.d.cross41,q=()=>r.stage38.walk39,f=()=>d().fare48,p=()=>r.d.half39.pos
  const mode=()=>routeUI48(f())
  const check=(a,msg)=>{if(!a)throw Error(msg+' '+JSON.stringify([p(),f()?.b.at,q().panel44,q().target,f()?.trip.leg,f()?.trip.phase,f()?.trip.zone])+' '+ui.innerText.slice(0,147))}
  const valid=()=>{valid39(s);validate40(s);validate41(s);check(!f()||check48(d(),p()),'Save validation')}
  const until=(cond,why,max=710)=>{let i=0;while(!cond()&&i++<max)tick();check(cond(),why);valid()}
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
  async function reload(){
   if(window.light48)return
   valid()
   const saved=JSON.stringify(f()),last=f().age
   press('l');await wait(410)
   loadSave();start28();r=run28;await wait(180)
   check(saved===JSON.stringify(f())&&d().riding48,'Resume trip '+last)
   valid();tick(1)
  }
  s.mute15=true;press('o');press(0);tick()
  check(r.d.half39.on&&!f(),'Fresh start')
  press('k');press(8);check(q().panel44==='salt48','Card')
  const leg=async name=>{
   if(name==='card')return
   if(name==='stop'){
    press('g')
    until(()=>!q().auto44&&q().target<0&&!q().ground43,'Bay 2')
    check(usable48(d(),p())&&ui.innerText.includes('Board 07'),'Stop prompt');return
   }
   if(name==='board'){
    press(8);tick(3)
    check(mode()==='board','Open door');valid();return
   }
   if(name==='aisle'){
    press('e');until(()=>mode()==='seat','Boarding')
    tick(3);return
   }
   if(name==='sit'){
    press('e');tick(26);valid();await reload()
    until(()=>mode()==='close','Sit')
    return
   }
   if(name==='freedom'){
    until(()=>mode()==='line','Leave the stop');press('f');tick(43)
    check(f().trip.phase==='walk','Stand')
    keys.w=true;tick(6);keys={}
    press('v');tick(4)
    check(f().first,'View')
    return
   }
   if(name==='resume'){
    press('v');press('f');tick(71)
    check(f().trip.phase==='seated','Return seat')
    await reload();valid()
    for(let i=0;i<5;i++){press('z');tick(2);check(f().sky===(i+1)%5,'Weather')}
    return
   }
   if(name==='yard'){
    press('e')
    until(()=>mode()==='quay','Exit')
    tick(5);return
   }
   if(['dispatch','lookout','hangar','knock','gift'].includes(name)){
    const i=({dispatch:1,lookout:2,hangar:3,knock:1,gift:3})[name]
    press(i);until(()=>!q().auto48,'Walk to '+name)
    if(mode()!=='card')press('e')
    check(f().card===locations48[i-1].id,'Found '+name)
    if(name==='knock')press(1)
    else if(name!=='gift'){press('e');press(name==='hangar'?'2':'e')}
    tick(2);valid()
    if(name==='hangar')await reload()
    tick(28)
    if(name==='gift')check(f().trace.reply&&f().trace.parcel==='plain','Gift')
    return
   }
   if(name==='back'){
    press('escape');check(!d().riding48&&!q().coach48&&usable48(d(),p()),'Station Six return')
    press(8);tick(2);valid();check(f().trip.out&&f().trace.reply,'Re-entry')
    press('escape');tick(4);return
   }
   for(let i=0;i<76;i++){
    until(()=>mode()==='line','Line '+name)
    const b=f().b,l=line48(b)
    check(r.voice33?.clip&&l.text===r.voice33.text&&l.actor===r.voice33.id,'Voice '+b.at)
    if(b.at===name){
     tick(b.at==='hit'?9:17)
     if(b.at==='rescue')await reload()
     return
    }
    check(!b.done,'Target '+name)
    if(pause48(f()))tick(24)
    const a=actions48(b)
    press(a.length===1?'e':b.at==='rescue'?2:1);tick(2)
   }
   check(false,'Cannot find '+name)
  }
  window.rideCheck48={take:async name=>{
   if(f()?.card){press('e');check(!f().card,'Done card')}
   await leg(name);valid();if(!window.skip48){await wait(40);r.lens()}return name
  }}
 }
 return window.rideCheck48.take(name)
}
