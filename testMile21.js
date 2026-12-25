// In-browser integration. Exercise navigation, real case interface, save and delivery paths.
window.verifyMile21=()=>{
 const old=s,raw=localStorage.getItem(slot)
 let checks=0,flights=0,steps=0,rooms=0
 const check=(ok,msg)=>{checks++;if(!ok)throw Error('Mile '+msg+' · '+ui.textContent.slice(0,170))}
 const click=(sel,n=0)=>{
  const el=ui.querySelectorAll(sel)[n]
  check(el,sel+' #'+n)
  const fn=acts[el.dataset.id];el.click();return ()=>fn(el)
 }
 const key=k=>{const e={key:k,repeat:false,preventDefault(){}};window.onkeydown(e);window.onkeyup(e)}
 const read=()=>{const a=JSON.parse(localStorage.getItem(slot));normalize5(a);normalizeMile21(a);return a}
 const meet=n=>{
  const r=dockScene19
  if(r.guide!==n)click('.who20',n)
  if(nearWard18()!==n)click('.meet20')
  check(nearWard18()===n,'wrong meeting')
  key('e')
 }
 function travel(coords){
  const r=sky19
  check(r.mode==='flight'&&r.auto,'launch')
  for(let n=0;n<8000&&r.mode==='flight'&&r.auto;n++){steps++;stepAir19(r,1/30)}
  check(r.mode==='flight'&&separation19(r,...coords)<3&&r.speed<5&&r.y<=190,'approach '+JSON.stringify([coords,r.x,r.z,r.y,r.speed,r.auto,r.mode]))
  key('e')
  check(r.mode==='landing','descent')
  for(let n=0;n<105&&r.mode==='landing';n++)stepAir19(r,1/30)
  check(r.mode==='dock'&&dockScene19.venue21&&pair21(dockScene19.station,coords),'arrival')
  flights++
 }
 try{
  s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s);intro()
  const before=state().credits,xp=state().xp
  click('.mileStart21')
  check(ui.querySelectorAll('.stop21').length===6,'board')
  click('.stop21-5');click('.visit21');meet(0)
  check(!ui.querySelector('.query20')&&!state21().files[5].mask,'early interview')
  key('k')
  click('.fly21');travel(sites21[0])
  const activeRoster=new Set()
  for(let k=0;k<6;k++){
   check(dockScene19.floor20===k&&dockScene19.primary21,'wrong venue')
   const g=file21[k],p=state21().files[k]
   rooms++
   dockScene19.slots.forEach(a=>activeRoster.add(a.name))
   if(k===1){click('.exit20');click('.airStart19');check(dockScene19.venue21&&dockScene19.floor20===k,'resume venue')}
   click('.proof21');check(!ui.querySelector('.answer21'),'early puzzle');click('.return20')
   meet(0)
   check(ui.textContent.includes(g.line),'wrong testimony')
   click('.query20');click('.query20',1)
   check(ui.textContent.includes(g.answer[1]),'follow up')
   key('Escape');meet(1)
   check(ui.querySelector('.inspect21'),'gate')
   click('.return20');meet(2);click('.inspect21')
   click('.answer21',(g.correct+1)%3)
   check(!p.solved&&p.miss===1,'wrong guess')
   click('.answer21',g.correct)
   check(p.solved&&p.mask===31&&p.side<0,'facts')
   const duplicate=click('.file21',k%2)
   duplicate()
   check(read().mile21.files[k].side===k%2&&state().credits===before+14*(k+1),'filing persisted once')
   if(k<5){click('.onward21');travel(sites21[k+1])}
  }
  check(activeRoster.size===18,'cast')
  click('.closeCase21')
  check(ui.querySelectorAll('.verdict21').length===3,'three endings')
  const snapshot=JSON.stringify(read())
  for(let i=0;i<3;i++){
   s=JSON.parse(snapshot);finale21()
   const again=click('.verdict21-'+i);again()
   check(ui.textContent.includes(end21[i].radio)&&state().credits===before+114&&state().xp===xp+3,'ending '+i)
   check(read().mile21.end===i,'end did not persist')
  }
  const bad=read();bad.mile21.files[0].mask=1
  let threw=false;try{normalizeMile21(bad)}catch{threw=true}check(threw,'broken save')
  const allOpen=read();allOpen.mile21.files.forEach(f=>f.side=0)
  check(!access21(allOpen.mile21,2)&&!access21(allOpen.mile21,1),'ending gates')
  skyExit19()
  const address=['-92805320945003281238563941570188','40021789536451986287395118372449']
  startSky19(false,true)
  sky19.express20=false
  resetGrid19(sky19,...address);enterDock19(...address)
  click('.entry21')
  check(!dockScene19.primary21,'satellite')
  meet(0);click('.relay21');click('.pickup21')
  const credit=state().credits
  for(let leg=0;leg<2;leg++){
   const t=relayLeg21()
   check(!!t&&t.who===leg+1,'assignment')
   click('.depart21')
   travel(t.site)
   if(leg===0){
    click('.exit20');s=read();intro();click('.airStart19')
    check(dockScene19.venue21&&pair21(dockScene19.station,t.site),'resume remote')
   }
   meet(t.who);const duplicate=click('.hand21');duplicate()
  }
  check(!state21().relay&&state21().chits===1&&state().credits===credit+36,'relay pay')
  for(let i=0;i<100;i++){
   const [x,y]=relayPaths21(address,i)
   check(x&&y&&x.k!==y.k&&x.k!==venueIndex21(dockData19(...address)),'relay variety')
  }
  check(read().mile21.end===2,'relay changed case')
  return {checks,rooms,cast:activeRoster.size,flights,steps,credits:state().credits-before}
 }finally{
  if(sky19)skyExit19()
  s=old;keys={};if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  $('msg').textContent='';intro()
 }
}
