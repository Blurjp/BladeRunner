// Review-bundle-only traversal. Warp the car between addresses, never the avatar.
// All walking, evidence, dialogue and terminal actions use gameplay code.
window.verifyWalk15=()=>{
 const saved=s,stored=localStorage.getItem(slot),oldGrade=grade12,log=[]
 function check(ok,why){if(!ok)throw Error('Walk test • '+why)}
 function click(label){
  const b=[...ui.querySelectorAll('button')].find(o=>o.textContent.trim()===label)
  check(b,'missing action '+label)
  b.click()
 }
 function walk(key,count){
  keys={[key]:true}
  for(let n=0;n<count;n++){
   move15(1/60)
   const r=room15,p=r.hero.o.position
   check(!r.blocks.some(([u,v,w,d])=>Math.abs(p.x-u)<w&&Math.abs(p.z-v)<d),'walked through a fixture '+r.index)
   check(Number.isFinite(r.c.position.length())&&Number.isFinite(r.c.quaternion.length()),'invalid camera '+r.index)
  }
  keys={};move15(1/60)
 }
 try{
  if(room15)dropRoom15()
  if(bay)close11()
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  grade12=()=>{}
  open15();click('Drive to '+stops15[0][0])
  const parkedCar=bay
  for(let i=0;i<5;i++){
   const [name,x,z]=stops15[i]
   check(bay===parkedCar&&point15()===i,'route to '+name)
   bay.body.setTranslation({x,y:.035,z},true)
   bay.body.setLinvel(vec12(),true)
   enter15()
   check(room15?.index===i&&bay.idle&&!reading15,'enter '+name)
   // Confirm early exit resumes the same vehicle, then re-enter.
   click('Return to car')
   check(!room15&&bay===parkedCar&&!bay.idle,'return to car at '+name)
   enter15()
   const r=room15,d=file15(),distances=[]
   function use(index){
    const p=r.places[index],dist=Math.hypot(r.x-p.x,r.z-p.z)
    check(objective15()===index&&dist<2.25,'cannot reach '+name+' target '+index)
    distances.push(+dist.toFixed(2))
    click('Interact E')
    check(reading15,'interaction did not open '+name+' target '+index)
   }
   walk('w',98);walk('d',35);use(1);click('Log evidence')
   check(!!(d.read&1<<i),'missing evidence at '+name)
   walk('a',70);use(0);click(interviews15[i][1][0]);click('Continue interview');click('File testimony')
   check(!!(d.spoken&1<<i),'missing testimony at '+name)
   walk('d',35);walk('w',50);use(2)
   if(i<3)click('Route to '+stops15[i+1][0])
   if(i===3){
    click('Test line')
    check(d.tries===1,'incorrect combination accepted')
    for(const k of [0,0,1,2,2]){
     const dial=ui.querySelectorAll('.knobs15 button')[k]
     check(dial,'missing dial '+k);dial.click()
    }
    click('Test line');click('Preserve the master')
    check(d.protect===2,'lost recorder choice')
   }
   if(i===4)click('Submit the original')
   check(!room15&&!!(d.visited&1<<i),'room did not exit '+name)
   if(i<4)check(!reading15&&bay===parkedCar&&!bay.idle,'car did not resume '+name)
   log.push({name,distances})
  }
  const d=file15()
  check(d.visited===31&&d.read===31&&d.spoken===31&&d.decision===3&&d.order===1&&!bay,'incomplete route')
  const after=JSON.parse(localStorage.getItem(slot))
  check(after?.transfer15?.decision===3,'unsaved decision')
  check(access10()[2]&&d.follow===682,'missing tide strip or court access')
  check(!docket10().verdict,'filed without confirmation')
  return log
 } finally {
  keys={};stopRadio15();grade12=oldGrade
  if(room15)dropRoom15()
  if(bay)close11()
  s=saved
  if(stored===null)localStorage.removeItem(slot)
  else localStorage.setItem(slot,stored)
  back15()
 }
}
