// Development harness only. Drive the same input and world transitions as play.
window.take49=async name=>{
 if(!window.walk49){
  window.skip48=window.light48=true
  for(const scene of 'card stop board aisle sit end yard dispatch lookout hangar knock gift'.split(' '))await take48(scene)
  let r=run28
  const press=k=>keyAction28(r,String(k)),tick=(n=1)=>{while(n--)tick28(r,.0625)}
  const d=()=>r.d.cross41,q=()=>r.stage38.walk39,f=()=>d().fare48,p=()=>r.d.half39.pos
  const u=()=>f().under49,b=()=>u()?.story
  const check=(a,msg)=>{if(!a)throw Error(msg+' '+JSON.stringify([f()?.foot,u(),q().target49])+' '+ui.innerText.slice(0,152))}
  const valid=()=>{valid39(s);validate40(s);validate41(s);check(check48(d(),p()),'Validation')}
  const until=(cond,why,max=520)=>{let i=0;while(!cond()&&i++<max)tick();check(cond(),why);valid()}
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
  async function reload(){
   if(window.light49)return
   valid()
   const saved=JSON.stringify(u())
   press('l');await wait(410);loadSave();start28();r=run28;await wait(180)
   check(saved===JSON.stringify(u())&&d().riding48,'Resume Lower Street')
   valid();tick()
  }
  press('e');tick();check(!f().card&&!!u(),'Outside')
  let count=0
  const leg=async name=>{
   if(name==='apron')return
   if(name==='lift'){
    check(b().at==='ready','Bay conversation');press('e');tick(2);count++
    press('t');until(()=>!q().auto48,'To the lift')
    check(liftSite49(f()),'On landing')
    press('t');tick(57);check(u().ride,'Travelling');await reload();return
   }
   if(name==='street'||name==='front'){
    q().auto48=path49(f().foot,destination49(name),true)
    check(q().auto48,'Route to '+name)
    until(()=>!q().auto48,'Cross street');tick(4)
    check(close49(f(),name),'At '+name)
    return
   }
   if(name==='backHome'){
    press('e');tick(4);check(!u().speaking&&b().done&&b().choice==='bell','Case closed')
    press('escape');tick(2);check(!d().riding48,'Leave')
    press(8);tick(2);check(u()?.story?.done,'Revisit');valid();await reload()
    return 'Route complete · '+count+' spoken lines'
   }
   for(let i=0;i<80;i++){
    if(u().ride)until(()=>!u().ride,'Arrival')
    if(!u().speaking){
     const goal=options49(u())[0]
     if(b()&&!['bay','door'].includes(b().place))until(()=>u().gate>.94,'Gate opens')
     if(!close49(f(),goal)){press('g');until(()=>!q().auto48,'Find '+name)}
     check(close49(f(),goal),'Reached '+goal);press('e');tick()
     check(u().speaking,'Started '+goal)
    }
    const at=b().at,l=line49(b())
    check(l&&r.voice33?.clip&&l.text===r.voice33.text&&l.actor===r.voice33.id,'Voice '+at)
    if(at===name){
     if(at==='key'){
      press('e');press('arrowright');press('arrowleft');tick(3)
      check(u().hold===1,'Partial turn')
      await reload()
      check(r.voice33?.text===l.text&&u().hold===1,'Restore turn')
     }
     if(at==='match'){
      press('e');press('escape');tick()
      check(!u().speaking,'Leave kitchen table')
      press('e');tick();check(u().hold===1,'Return to table');await reload()
     }
     tick(['sample','ring','streak','open'].includes(at)?7:18);return
    }
    check(!b().done,'Missing '+name)
    const a=actions49(b())
    if(control49[at])while(u().hold<control49[at][1]){press('e');tick(2)}
    press(a.length===1?'e':1);count++;tick(2);valid()
    if(b().at==='either'&&name==='either'){tick(25);return}
    if(b().at==='join'&&name==='walk'){tick(5);return}
   }
   check(false,'Not found '+name)
  }
  window.walk49=async name=>{
   const msg=await leg(name)
   valid()
   if(!window.skip49){await wait(36);r.lens()}
   return msg||name
  }
 }
 return window.walk49(name)
}
