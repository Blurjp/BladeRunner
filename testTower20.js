// Test build only. Follow the same button bindings, interviews and save path as play.
window.verifyTower20=()=>{
 const old=s,raw=localStorage.getItem(slot)
 const address=['-71361972483168175995526303786751','90216412897003641283750069310513']
 let checks=0,floor=-1,interviews=0,questions=0
 const outcomes=[],legs=[],people=new Set()
 const check=(pass,why)=>{
  checks++
  if(!pass)throw Error('Tower '+floor+' · '+why+' · '+ui.textContent.slice(0,140))
 }
 const all=sel=>ui.querySelectorAll(sel)
 const click=(sel,n=0)=>{
  const el=all(sel)[n]
  check(el,sel+' #'+n)
  // Retain the specific action to exercise a second delivery of the same input.
  const callback=acts[el.dataset.id]
  el.click()
  return ()=>callback(el)
 }
 const key=key=>{
  const e={key,repeat:false,preventDefault(){}}
  window.onkeydown(e);window.onkeyup(e)
 }
 const read=()=>{
  const data=JSON.parse(localStorage.getItem(slot))
  normalize5(data);normalizeTower20(data)
  return data
 }
 function meet(n){
  const r=dockScene19
  if(r.guide!==n)click('.who20',n)
  if(nearWard18()!==n)click('.meet20')
  check(nearWard18()===n&&r.guide===n,'meeting point '+n)
 }
 function witness(n){
  const r=dockScene19,slot=towerLog20().files[floor],script=towerRoster20[floor].people[n]
  meet(n);click('.speak20')
  check(r.view==='listen20'&&r.speaker20===n&&slot.heard[n]===1,'opening interview '+n)
  check(ui.textContent.includes(script[1])&&all('.query20').length===2,'statement')
  click('.again20')
  check(slot.heard[n]===1,'replay granted extra information')
  people.add(script[0]);interviews++
 }
 try{
  s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s);intro()
  const money=state().credits,skill=state().xp
  check(!s.tower20,'legacy state changed at title')
  click('.startFloor20')
  const r=sky19
  check(r?.express20&&r.mode==='dock'&&dockScene19?.view==='lift20'&&atLake20(dockScene19.station),'express lift')
  check(all('.level20').length===6&&all('.studio20').length===0,'lift inventory')
  // Studio Nine is explorable from the start, but the testimony is sealed.
  click('.level20-5')
  check(dockScene19.floor20===5&&dockScene19.view==='walk','studio locked to visitors')
  meet(0);key('e')
  check(!all('.query20').length&&towerLog20().files[5].heard.every(n=>n===0),'early studio interview')
  airRoom20()
  check(!all('.finale20').length&&towerLog20().end===-1,'early broadcast')
  key('i')
  for(floor=0;floor<6;floor++){
   click('.level20-'+floor)
   const room=dockScene19,f=towerRoster20[floor],file=towerLog20().files[floor]
   check(room===ward18&&room.floor20===floor&&room.view==='walk'&&all('.who20').length===3,'floor arrival')
   talkFloor20(2)
   check(file.heard.every(n=>n===0),'remote interview')
   click('.clue20')
   check(!all('.option20').length,'early answers')
   chooseProof20(room,floor,f.correct);signProof20(room,floor,0)
   check(!file.solved&&file.side===-1,'bypassed evidence')
   click('.return20')
   witness(0);click('.return20')
   witness(1)
   check(!evidenceReady20(file)&&!all('.inspect20').length,'follow-up gate')
   for(let n=0;n<2;n++){
    if(floor===0)key(String(n+1));else click('.query20',n)
    check(file.heard[1]===(n?7:3)&&ui.textContent.includes(f.people[1][3+n*2]),'follow-up '+n)
    questions++
   }
   check(evidenceReady20(file)&&all('.inspect20').length===1,'two witnesses should suffice')
   click('.return20');witness(2);click('.inspect20')
   check(all('.option20').length===3&&ui.textContent.includes(f.question),'evidence question')
   click('.option20',(f.correct+1)%3)
   check(file.miss===1&&!file.solved&&all('.warning20').length===1,'wrong proof')
   click('.option20',f.correct)
   check(file.solved&&file.side===-1&&all('.fileIt20').length===2,'filing options')
   const side=floor%2,replay=click('.fileIt20',side)
   replay();signProof20(room,floor,1-side)
   check(file.side===side&&filed20()===floor+1&&state().credits===money+(floor+1)*8,'double disposition')
   check(ui.textContent.includes(f.effects[side]),'wrong filing effect')
   const saved=read()
   check(saved.tower20.files[floor].side===side&&saved.flight19.place===null&&!saved.flight19.opened,'express save changed air route')
   if(floor<5){
    check(!all('.studio20').length,'premature ending')
    key('j');check(all('.note20').length===6,'case notes')
    click('.note20',floor)
    check(ui.textContent.includes(f.people[1][5])&&ui.textContent.includes(f.effects[side]),'missing interview notes')
    key('i')
   }
  }
  check(people.size===18,'witness identities')
  const checkpoint=localStorage.getItem(slot)
  click('.studio20')
  for(let i=0;i<3;i++){
   if(i){
    // Return to the saved, undecided studio session without reconstructing the room.
    localStorage.setItem(slot,checkpoint);loadSave();airRoom20()
   }
   check(all('.finale20').length===3&&towerLog20().end===-1,'broadcast choices')
   const again=click('.outcome20-'+i)
   again();airRoom20()
   const data=read()
   check(data.tower20.end===i&&state().xp===skill+2&&state().credits===money+68,'broadcast reward')
   check(!all('.finale20').length&&ui.textContent.includes(radioLines20[10+i]),'closing broadcast')
   outcomes.push(data.tower20.end)
  }
  key('Escape')
  click('.launch20')
  check(r.mode==='flight'&&!r.express20&&!dockScene19&&airHistory19().opened,'express departure')
  key('m')
  $('east19').value=address[0];$('south19').value=address[1]
  click('.locate19');click('.jump19');key('e')
  check(r.mode==='landing','remote landing gate')
  for(let j=0;j<210&&r.mode==='landing';j++)stepAir19(r,1/60)
  check(r.mode==='dock'&&dockKey19(dockScene19.station)===address.join(','),'distant pier')
  click('.liftLink20');click('.flyer20 .gold20')
  const task=routeTask20(dockScene19.station),cash=state().credits
  check(task?.here&&task.progress===0&&towerLog20().order.site.join()===address.join(),'local exchange')
  for(let i=0;i<3;i++){
   floor=task.floors[i]
   const target=task.people[i]
   check(all('.activeLeg20').length===1,'current stop')
   click('.taskGo20')
   check(dockScene19.floor20===floor&&dockScene19.guide===target,'wrong stop')
   if(i===0){
    meet((target+1)%3);click('.speak20')
    check(!all('.hand20').length&&towerLog20().order.progress===0,'wrong recipient')
    click('.return20')
   }
   meet(target);click('.speak20')
   const repeat=click('.hand20')
   repeat();legs.push(floor)
   if(i===2)break
   check(towerLog20().order?.progress===i+1&&state().credits===cash,'handoff progression')
   if(i===0){
    key('Escape');click('.exit20')
    const data=read()
    check(!sky19&&!ward18&&!dockScene19&&data.flight19.floor20===floor&&data.tower20.order.progress===1,'stop save')
    loadSave();intro();click('.airStart19')
    check(sky19?.mode==='dock'&&dockScene19.floor20===floor&&dockKey19(dockScene19.station)===address.join(','),'remote resume')
    key('j')
    const next=routeTask20(dockScene19.station)
    check(next.here&&next.k===task.floors[1]&&next.n===task.people[1]&&next.progress===1,'restored stop')
   }
  }
  check(new Set(legs).size===3&&towerLog20().runs===1&&!towerLog20().order,'exchange complete')
  check(state().credits===cash+12&&state().xp===skill+2,'exchange payment')
  const saved=read()
  check(saved.tower20.runs===1&&saved.tower20.end===2,'exchange changed studio result')
  saved.tower20.files[0].heard=[1,0,0]
  let denied=false
  try{normalizeTower20(saved)}catch{denied=true}
  check(denied,'unearned filing accepted')
  click('.exit20')
  check(!sky19&&!dockScene19&&!ward18&&all('.startFloor20').length===1,'title handoff')
  return {checks,interviews,questions,outcomes,legs,payout:state().credits-money}
 }finally{
  try{if(sky19)skyExit19()}finally{
   if(dockScene19)leaveDock19()
   s=old;keys={}
   if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
   $('msg').textContent='';intro()
  }
 }
}
