window.verifyEcho19=()=>{
 const old=s,raw=localStorage.getItem(slot)
 let calls=0,checks=0
 const check=(ok,id)=>{if(!ok)throw Error('Counterfoil '+id);checks++}
 const click=(css,n=0)=>{const el=ui.querySelectorAll(css)[n];check(el,css);el.click()}
 try{
  for(let branch=0;branch<2;branch++)for(let decision=0;decision<3;decision++){
   s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
   const h=airHistory19();h.opened=true;h.ruling=branch;h.route=4;h.place=[0,66.4,-3360,0,1]
   startSky19()
   const credits=state().credits,xp=state().xp
   const expected=branch?['Mica Port','Mirror Gardens','Hollow Stead','Snow Lake']:['Mica Port','Hawk Springs','Salt Strait','Snow Lake']
   for(let i=0;i<=3;i++){
    check(dockScene19.station.name===expected[i],'location')
    click('.echoCall19');calls++
    if(i<3){
     const correct=echoNow19()[7]
     click('.answerEcho19',(correct+1)%3)
     check((h.echo||0)===i,'wrong answer')
     click('.answerEcho19',correct)
     check(h.echo===i+1,'evidence')
     click('.buttonsDock19 button')
     check(sky19.mode==='flight'&&h.nav[0]===echoNow19()[0]&&h.nav[1]===echoNow19()[1],'route')
     window.onkeydown({key:'x'});window.onkeyup({key:'x'})
     for(let j=0;j<120*60&&sky19.auto;j++)stepAir19(sky19,1/60)
     startDescent19()
     check(sky19.mode==='landing','landing gate')
     for(let j=0;j<220&&sky19.mode==='landing';j++)stepAir19(sky19,1/60)
     check(sky19.mode==='dock','new pier')
    }else{
     click('.answerEcho19',decision)
     check(!echoNow19()&&h.broadcast===decision&&verdictArc19(5,decision),'record')
     check(state().credits===credits+25&&state().xp===xp+1,'award')
     check(!readEcho19()&&state().credits===credits+25,'duplicate')
    }
    const data=JSON.parse(localStorage.getItem(slot));normalize5(data);normalizeSky19(data)
    check(data.flight19.echo===i+1,'checkpoint')
   }
   if(decision===2){
    click('.buttonsDock19 button')
    check(!sky19&&!!port18,'ground link')
    close18()
   }else skyExit19()
  }
  return {branches:2,outcomes:3,calls,checks}
 }finally{
  if(sky19)skyExit19()
  if(port18)close18()
  s=old;keys={}
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  intro()
 }
}
