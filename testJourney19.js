// Isolated route exercise. Never added to the release.
window.verifyJourney19=()=>{
 const state=s,backup=localStorage.getItem(slot),draw=grade12,report=[]
 const assert=(v,k)=>{if(!v)throw Error('Travel · '+k+' · '+ui.textContent.slice(0,150))}
 const press=key=>{window.onkeydown({key});window.onkeyup({key})}
 const tap=(sel,n=0)=>{const b=ui.querySelectorAll(sel)[n];assert(b,sel+' '+n);b.click()}
 const pick=s=>{const b=[...ui.querySelectorAll('button')].find(o=>o.textContent.trim().includes(s));assert(b,s);b.click()}
 const tick=(n,pressed={})=>{keys=pressed;for(let j=0;j<n;j++)update11(j*1000/45,1/45);keys={}}
 try{
  grade12=()=>{}
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  intro();open18();tap('.bottom18 .trip19')
  assert(ui.querySelectorAll('.stops19 button').length===6,'route list')
  tap('.stops19 button',1);tap('.ride19',0)
  const t=bay,r=t.intercity19
  assert(r.from===0&&r.to===1&&t.mode==='roam'&&t.i===0&&!t.route15,'first departure')
  press('e');assert(bay===t&&!t.idle,'remote entry')
  press('Escape');assert(t.idle,'pause road');press('Escape');assert(!t.idle,'unpause')
  tick(2) // Rapier builds its query pipeline on the first physics step.
  const box=new RP.Cuboid(3.3,.73,1.07),rot={x:0,y:0,z:0,w:1}
  const fixed=(x,z)=>t.world.intersectionWithShape({x,y:.83,z},rot,box,RP.QueryFilterFlags.ONLY_FIXED)
  assert(fixed(211,0),'collision query')
  let pairs=0
  for(const [n,[name,x,z]] of streetStops19.entries()){
   for(const off of [-6,0,6])assert(!fixed(x+off,z),'blocked entrance '+name)
   for(let k=0;k<6;k++){
    if(n===k)continue
    r.to=k
    drawMap12(t,{x,z},{x:1,z:0})
    const final=t.path19.at(-1)
    assert(final[0]===streetStops19[k][1]&&final[1]===streetStops19[k][2],'disconnected '+name+' to '+k)
    pairs++
   }
  }
  r.to=1
  const b=t.body,speed=()=>vec12().copy(b.linvel()).length()
  let count=0
  const step=()=>{t.clock+=1/90;step12(t,1/90);count++}
  // Cover a full city block with throttle and brakes and live traffic.
  keys.w=true
  while(count<950&&28-b.translation().x>speed()**2/49)step()
  const peak=speed()
  assert(peak>12&&count<950,'stalled car')
  keys={' ':true}
  let tested=false
  for(let j=0;j<180;j++){
   step()
   if(!tested&&Math.hypot(b.translation().x-28,b.translation().z+6)<6&&speed()>2.6){
    press('e');assert(bay===t,'entry at speed');tested=true
   }
  }
  keys={}
  tick(1)
  assert(tested&&$('turn19').textContent.includes('Enter'),'brake gate '+JSON.stringify(b.translation()))
  press('e')
  assert(!bay&&!journey19&&ward18?.venue===1&&canWalk18(),'road arrival')
  report.push({pairs,steps:count,peak:Math.round(peak)})
  press('t');tap('.stops19 button',2);tap('.ride19',1)
  assert(bay.i===1,'sedan')
  press('t');tap('.redirect19 button',3)
  assert(!bay.idle&&journey19.to===3,'reroute')
  press('r');assert(bay.intercity19.to===3&&bay.i===1,'lost reroute on restart')
  press('Escape');pick('Return to Lantern Court')
  assert(ward18.venue===1&&!s.voyage19.stamps[3],'cancelled trip stamp')
  accept18(0);file18(0)
  const witness=target18(0),goal=residents18[witness].venue
  pick('Travel to '+residents18[witness].name);tap('.ride19',2)
  assert(bay.rail16&&!bay.active&&journey19.to===goal&&ui.textContent.includes(lineName19()),'train assignment')
  press('Escape');tick(12);assert(bay.rail16.seconds===0,'stopped time')
  press('Escape')
  tick(148,{w:true});press('e');tick(250,{w:true});press('e')
  tick(220,{w:true,shift:true});press('e')
  assert(bay.rail16.stamps===2&&bay.rail16.open===0,'early alight')
  tick(384);press('e')
  assert(canWalk18()&&ward18.venue===goal&&ward18.guide===witness,'witness handoff')
  assert(ledger18().step[0]===0,'travel advanced a case')
  report.push({quiet:goal,guide:witness})
  press('t');tap('.stops19 button',5);tap('.ride19',3)
  assert(bay.active&&bay.rail16,'interception')
  tick(430,{w:true,shift:true,f:true});press('e')
  assert(bay.rail16.secured&&bay.drops===3,'courier')
  tick(570);press('e')
  assert(canWalk18()&&ward18.venue===5,'pursuit handoff')
  press('t');tap('.stops19 button',4);tap('.ride19',2)
  press('Escape');pick('Leave train')
  assert(!journey19&&!bay&&ward18.venue===5,'train cancellation')
  const data=JSON.parse(localStorage.getItem(slot))
  normalize5(data)
  assert(data.voyage19.at===5&&data.voyage19.stamps[5]===4&&data.voyage19.stamps[goal]===2&&data.voyage19.stamps[1]===1,'ticket history')
  assert(!data.tenant16.stage&&!data.transfer15.visited,'story isolation')
  close18();start12(0);tick(4)
  const vehicle=bay.body,origin=vehicle.translation()
  press('t')
  assert(bay.idle&&journey19?.direct,'free drive planner')
  tap('.redirect19 button',4)
  assert(journey19.to===4&&bay.body===vehicle&&vehicle.translation().x===origin.x,'free drive re-spawn')
  press('Escape');pick('Free drive')
  assert(!journey19&&!bay.idle&&bay.body===vehicle,'free drive cancel')
  pick('Travel · T');tap('.redirect19 button',0);tick(2)
  assert(!bay.idle&&bay.intercity19.to===0&&bay.address19.length===6,'repeated navigation')
  press('Escape');pick('Free drive')
  return [...report,{stamps:data.voyage19.stamps,direct:true}]
 }finally{
  grade12=draw;keys={}
  if(journey19)finishTrip19(false)
  if(bay)close11()
  if(port18)close18()
  s=state
  if(backup==null)localStorage.removeItem(slot);else localStorage.setItem(slot,backup)
  intro()
 }
}
let oldTripTest19
window.stageJourney19=(mode='map')=>{
 window.endJourney19()
 $('msg').textContent=''
 oldTripTest19={state:s,raw:localStorage.getItem(slot)}
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
 intro();open18()
 if(mode==='map'){planTrip19(3);return}
 if(mode==='drive')startTrip19(1,0)
 else startTrip19(4,mode==='intercept'?3:2)
 if(bay.rail16){
  bay.hero.x=mode==='intercept'?-21.12:-16.16;bay.rail16.seconds=7.41;bay.clock=7.41
 }
 update11(0,.04)
}
window.endJourney19=()=>{
 if(!oldTripTest19)return
 if(journey19)finishTrip19(false)
 if(port18)close18()
 const {state,raw}=oldTripTest19
 s=state
 if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
 oldTripTest19=null
 $('msg').textContent=''
 intro()
}
