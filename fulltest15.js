// Review-bundle-only drive. All player movement uses the production 90 Hz
// simulation with the ten traffic controllers running. No pose overrides.
window.verifyFullDrive15=()=>{
 const saved=s,stored=localStorage.getItem(slot),oldGrade=grade12
 function check(ok,why){if(!ok)throw Error('Road test • '+why)}
 function press(key){window.onkeydown({key});window.onkeyup({key})}
 function click(text){
  const b=[...ui.querySelectorAll('button')].find(o=>o.textContent.trim()===text)
  check(b,'missing button '+text);b.click()
 }
 const round=x=>+x.toFixed(3)
 try{
  if(room15)dropRoom15()
  if(bay)close11()
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  grade12=()=>{}
  intro();click('The Last Transfer');click('Drive to Last Cup')
  const t=bay,b=t.body,spawn=b.translation(),dt=1/90
  check(t.route15&&!t.air&&t.cars.length===10&&point15()===0,'missing scene or traffic')
  check(Math.abs(spawn.x+116)<.1&&Math.abs(spawn.z+3.7)<.1,'unexpected spawn')
  const speed=()=>vec12().copy(b.linvel()).length()
  let steps=0
  function step(){
   t.clock+=dt;step12(t,dt);steps++
   check(t.health===100&&bay===t&&!t.idle,'collision or pause '+steps+' '+JSON.stringify(b.translation())+' health '+t.health)
  }
  press('e');check(!room15,'entered at spawn')
  keys.w=true
  // Space applies 21 m/s² before tyre friction and drag. Start braking
  // when the estimated stopping distance reaches the destination.
  while(steps<900&&stops15[0][1]-b.translation().x>speed()**2/49)step()
  check(steps<900,'failed to approach diner')
  const accelSteps=steps,peak=speed()
  keys.w=false;keys[' ']=true
  let blocked=false
  for(let n=0;n<180;n++){
   step()
   if(!blocked&&distance15(t,b.translation())<6&&speed()>2.6){
    press('e');check(!room15&&!t.idle,'entered while moving');blocked=true
   }
  }
  keys={}
  const p=b.translation(),d=distance15(t,p),v=speed()
  check(d<6&&v<2.6&&blocked,'failed to park or enforce brake gate '+JSON.stringify({p,d,v,blocked}))
  check(peak>10&&t.elapsed14>4&&t.cars.some(car=>car.v>2),'inactive physics or traffic')
  // Query Rapier's actual static colliders using a box larger than the car
  // plus its roof. Include two approach positions at each address.
  const hull=new RP.Cuboid(2.6,.78,1.1),rot={x:0,y:0,z:0,w:1}
  const fixed=(x,z)=>t.world.intersectionWithShape({x,y:.82,z},rot,hull,RP.QueryFilterFlags.ONLY_FIXED)
  check(fixed(211,0),'static collision query missed known roadblock')
  for(const [name,x,z] of stops15)for(const offset of [-9,0,9])
   check(!fixed(x+offset,z),'static obstruction at '+name)
  tick15(t,p)
  check($('target15').textContent.includes('E · Enter'),'missing parking prompt')
  press('e')
  check(room15?.index===0&&t.idle&&!reading15&&ui.textContent.includes('Last Cup'),'E failed to enter diner')
  // Earn the next route using the evidence and dialogue interaction sequence.
  function walk(key,count){
   keys={[key]:true}
   for(let i=0;i<count;i++)move15(1/60)
   keys={};move15(1/60)
  }
  const log=[{name:stops15[0][0],distance:round(d),speed:round(v)}]
  const routes=[
   [[0,-3.7],[0,82],[28,82]],
   [[172,82],[172,-83],[114,-83]],
   [[-144,-83]],
   [[-172,-83],[-172,83],[-144,83]]
  ]
  function visit(i){
   const state=file15()
   walk('w',98);walk('d',35);press('e');click('Log evidence')
   walk('a',70);press('e');click(interviews15[i][1][0]);click('Continue interview');click('File testimony')
   check((state.spoken&state.read&1<<i)!==0,'missing witness or evidence '+i)
   walk('d',35);walk('w',50);press('e')
   if(i<3)click('Route to '+stops15[i+1][0])
   if(i===3){
    click('Test line');check(state.tries===1,'incorrect combination accepted')
    for(const dial of [0,0,1,2,2])ui.querySelectorAll('.knobs15 button')[dial].click()
    click('Test line');click('Preserve the master');check(state.protect===2,'lost recording')
   }
   if(i===4)click('Submit the original')
   check(!!(state.visited&1<<i),'visit not registered '+i)
  }
  for(let k=1;k<5;k++){
   visit(k-1)
   check(bay===t&&!bay.idle&&!room15&&point15()===k,'wrong onward route '+k)
   // Approach Central from the east to continue west along the freight road.
   const waypoints=routes[k-1]
   for(let j=0;j<waypoints.length;j++){
    const [x,z]=waypoints[j],last=j===waypoints.length-1
    for(let i=0;i<6500;i++){
     const pos=b.translation(),delta=Math.hypot(x-pos.x,z-pos.z),v=speed()
     if(delta<(last?Math.max(1.4,v*v/48):10.9))break
     check(i<6499,'missed turn '+j)
     const q=b.rotation(),angle=Math.atan2(z-pos.z,x-pos.x)+2*Math.atan2(q.y,q.w)
     const error=Math.atan2(Math.sin(angle),Math.cos(angle))
     keys={w:v<8,a:error<-.028,d:error>.028}
     step()
    }
   }
   keys={' ':true};for(let i=0;i<130;i++)step();keys={}
   const stop=b.translation(),dist=distance15(t,stop),rest=speed()
   check(dist<6&&rest<2.6,'did not park at '+k+' distance '+dist)
   press('e');check(room15?.index===k&&t.idle&&!reading15,'failed to enter '+k)
   log.push({name:stops15[k][0],distance:round(dist),speed:round(rest)})
  }
  visit(4)
  const result=file15()
  check(result.visited===31&&result.read===31&&result.spoken===31&&result.decision===3&&!bay,'missing final evidence')
  check(JSON.parse(localStorage.getItem(slot)).transfer15.decision===3,'decision not saved')
  return {log,steps,peak:round(peak),hull:t.health,tries:result.tries,decision:result.decision}
 }finally{
  keys={};stopRadio15();grade12=oldGrade
  if(room15)dropRoom15()
  if(bay)close11()
  s=saved
  if(stored===null)localStorage.removeItem(slot)
  else localStorage.setItem(slot,stored)
  back15()
 }
}
