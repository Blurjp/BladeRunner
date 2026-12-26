// Exercise the same keys, world clock and validation as desk play.
// Optional START49 seeds a real V49 save at the old slot for a migration check.
window.take50=async name=>{
 if(!window.roomCheck50){
  let r=run28
  const press=k=>keyAction28(r,String(k)),tick=(n=1)=>{while(n--)tick28(r,.0625)}
  const d=()=>r.d.cross41,q=()=>r.stage38.walk39,f=()=>d().fare48,p=()=>r.d.half39.pos
  const u=()=>f()?.under49,b=()=>u()?.room50
  const check=(cond,msg)=>{if(!cond)throw Error(msg+' '+JSON.stringify([f()?.foot,b(),q().panel44,q().target49])+' '+ui.innerText.slice(0,200))}
  const valid=()=>{valid39(s);validate40(s);validate41(s);check(!f()||check48(d(),p()),'Route validation')}
  const until=(cond,msg,n=860)=>{let i=0;while(!cond()&&i++<n)tick();check(cond(),msg);valid()}
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
  async function reload(){
   if(window.light50)return
   valid()
   const saved=JSON.stringify(u())
   press('l');await wait(450);loadSave();start28();r=run28;await wait(180)
   check(saved===JSON.stringify(u())&&d().riding48,'Resume at the water');valid();tick()
  }
  s.mute15=true
  if(!window.start49){
   press('o');press(0);tick();press('k')
  }else{tick();check(u()?.story?.done&&!b(),'V49 save migration')}
  const walk=id=>{
   if(q().auto48)until(()=>!q().auto48,'Arrive')
   if(!close49(f(),id)){
    const k=id==='ellis'?'g':id.slice(-1)
    press(k);until(()=>!q().auto48,'Find '+id)
   }
   tick(4);check(close49(f(),id),'Arrived at '+id)
  }
  const engage=id=>{
   walk(id);press('e');tick(3)
   check(u()?.talk50&&b()?.place===id,'Talk '+id)
  }
  const next=()=>{
   const opts=actions50(b())
   check(opts.length,'No step here')
   press(opts.length===1?'e':b().at==='click'||b().at==='stay'&&window.start49?2:1);tick(2);valid()
  }
  async function leg(name){
   if(name==='cases'){check(q().panel44==='ledger','Casebook');return}
   if(name==='select'){press(9);press(1);tick();check(q().panel44==='jump50','Selection');return}
   if(name==='confirm'){press('g');until(()=>q().panel44==='confirm50','Approach the bench');return}
   if(name==='apron'){if(!window.start49)press(8);tick(5);check(d().riding48&&u()?.story?.done,'North Apron');return}
   if(name==='descent'){press('g');until(()=>f().foot.y< -1.2,'On stairs');return}
   if(name==='lowerStreet'){until(()=>f().foot.z< -31,'On the quay');return}
   if(name==='bridge'){until(()=>f().foot.z< -37.35,'On bridge');return}
   if(name==='ellis'){walk('ellis');return}
   if(name==='roam'){next();check(b().at==='hunt','Explore');return}
   if(name==='walk'){
    q().auto48=path49(f().foot,destination49('walk'),true)
    until(()=>!q().auto48,'Homes');tick(4);return
   }
   if(name.startsWith('flat')){
    if(u().talk50)next()
    check(b().at==='hunt','Between rooms')
    walk(name);return
   }
   if(name==='checkin'){
    next();check(b().at==='hunt','Bring both slips back')
    engage('ellis');press(2);tick()
    check(b().at==='hunt','Can still walk away')
    engage('ellis');return
   }
   if(name==='audio'){
    if(s.mute15)press('m')
    tick(3);await wait(220);tick()
    const ctx=audioBus17?.ctx
    check(ctx?.state==='running','Audio unlock')
    const analyser=ctx.createAnalyser(),data=new Float32Array(2048)
    audioBus17.master.connect(analyser)
    await wait(390)
    analyser.getFloatTimeDomainData(data)
    audioBus17.master.disconnect(analyser);analyser.disconnect()
    check(data.some(x=>Math.abs(x)>.00001),'Sound output')
    press('m');tick(2);check(s.mute15,'Mute')
    return
   }
   if(name==='solo'){
    press('2');press('arrowright');press('arrowright');tick(7);press('e')
    check(b().offset===2&&b().mix==='right'&&b().at==='tune','Mismatch')
    press('escape');tick(2);press('e');tick(3);check(b().offset===2,'Stepped away')
    await reload();tick(3);return
   }
   if(name==='compare'){
    press('3');press('arrowright');press('arrowright');press('arrowright');tick(19)
    check(b().offset===5&&b().mix==='both','Matched');return
   }
   if(name==='recount'||name==='reroute'){
    check(b().at==='stay'&&actions50(b()).length===3,'Three live choices')
    const prior=JSON.stringify(b()),land=name==='recount'?'courtCoda':'boatCoda'
    press(name==='recount'?1:3);tick(14)
    for(let j=0;j<12&&b().at!==land;j++){next();tick(14)}
    check(b().at===land,'Outcome shot');tick(25);valid()
    window.rewind50=()=>{u().room50=JSON.parse(prior);q().spoken50='';tick();valid()}
    return
   }
   if(name==='finish'){
    next();tick(3);check(b().done&&b().verdict===(window.start49?'withdraw':'court'),'Count')
    const old=JSON.stringify(b())
    press('escape');tick();check(!d().riding48,'Return to Station Six')
    press(8);tick(4);check(old===JSON.stringify(b()),'Pick up a finished investigation');await reload();return
   }
   if(!u().talk50){
    const near=leads50(b()).find(k=>close49(f(),k))
    check(near,'No nearby contact');engage(near)
   }
   for(let n=0;n<80;n++){
    const a=b(),l=line50(a)
    if(l)check(r.voice33?.clip&&l.text===r.voice33.text&&l.actor===r.voice33.id,'Voice '+a.at)
    if(a.at===name){
     tick(16)
     if(name==='window')await reload()
     return
    }
    next()
   }
   check(false,'Missing line '+name)
  }
  window.roomCheck50=async name=>{
   if(window.rewind50){window.rewind50();window.rewind50=null}
   await leg(name);valid()
   if(!window.skip50){await wait(40);r.lens()}
   return name
  }
 }
 return window.roomCheck50(name)
}
