window.survey31=()=>{
 const r=run28,m=r.line31,d=r.d
 const obstacles=[],aprons=[],bad=[]
 equip28(r,9)
 for(let i=0;i<m.path.length;i+=1){
  let p=m.path.point(i),v=location31(p,8.4,70,0)
  if(touch28(r,v.x,70,v.z,p.yaw)&&(!obstacles.length||obstacles.at(-1)[0]+8<i))obstacles.push([i,v.x,v.z])
 }
 for(let i=0;i<18;i++){
  equip28(r,i%15);let p=site28(i)
  arrive28(r,p);let pad=d.z-p.z
  if(touch28(r,d.x,d.y,d.z,0))bad.push([i,pad,r.ship.length,r.ship.width])
  equip28(r,0);arrive28(r,p)
  let at=-1
  for(let y=.08;y<=155;y+=.5)if(touch28(r,d.x,y,d.z,0)){at=y;break}
  aprons.push([i,pad,d.z-p.z,at])
 }
 return {obstacles,aprons,bad}
}
window.shot31=async key=>{
 const r=run28,d=r.d,m=r.line31
 if(r.rail){dispose30(r);delete d.trip30}
 r.foot=d.foot=d.room=null;r.room=null;r.menu='';r.nav=null;r.tilt=0;r.view=0;r.zoom=1;r.hidden=false
 const [mode,j,w,k,z,x,yaw,tilt]=key.replace('_','').split('.')
 const i=+j||0,t=+k||3
 m.clock.leg=i;m.clock.t=t;m.render()
 r.city.climate(d.light=+(w??1))
 if(mode==='air'||mode==='pass'){
  r.watch31.started=true;join31(r)
  if(mode==='pass'){r.auto31=false;r.vel=0;r.orbit=(+yaw||0)/100;r.tilt=(+tilt||0)/100;r.zoom=(+z||108)/100}
 }else{
  enter30(r,i)
  let a=r.rail,q=a.q
  q.t=t;q.x=(x===undefined?0:+x/100);q.z=(z===undefined?18:+z/100)
  q.yaw=(+yaw||0)/100;r.tilt=(+tilt||0)/100
  if(mode==='cab'||mode==='window')r.view=1
  if(mode==='tess'){question31(r);r.rail.dialog.note='Dispatch   /   The Fourth Wheel'}
  if(mode==='elevator'){takeLift31(r,true);a.lift31.t=.55}
  r.eli.o.rotation.y=q.yaw+Math.PI
 }
 for(let g=0;g<5;g++)tick28(r,.037)
 hud28(r);tick28(r,.02)
 await new Promise(ok=>setTimeout(ok,170))
 r.lens()
 if(key.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.98)
}
window.suite31=async()=>{
 if(!run28)start28()
 let r=run28
 const press=k=>keyAction28(r,k),tick=(n=1)=>{while(n-->0)tick28(r,.06)}
 function ck(v,m){if(!v)throw Error(m+' '+JSON.stringify([snapshot28(),r.line31.clock,r.watch31,r.rail?.q,r.foot,r.rail?.path?.why,r.path?.j,r.nav?.phase,r.rail?.wait31,r.rail?.lift31,r.address?.id]))}
 const until=(f,msg,max=2100)=>{while(!f()&&max-->0)tick();ck(f(),msg)}
 const resume=()=>{save();normalize31(s);normalize30(s);leave28();loadSave();start28();r=run28;tick()}
 // Check an unassisted scan, then hand the controls back to the escort pilot.
 press('y');press('1');tick(27)
 ck(r.auto31&&range31(r)<75,'formation')
 keys={w:true};tick(2);keys={}
 ck(!r.auto31,'manual input')
 press('p');tick(34)
 ck(r.watch31.count===1,'manual lock')
 press('y');press('1')
 for(let i=1;i<3;i++){
  until(()=>r.lock31<=0&&r.line31.live.speed>3,'signal clock')
  press('p');tick(35);ck(r.watch31.count===i+1,'escort lock')
 }
 await new Promise(ok=>setTimeout(ok,305))
 ck(r.rx31.currentTime>0&&r.rx31.error===null,'radio')
 let berth=r.watch31.berth
 ck(berth===1,'destination')
 press('y')
 until(()=>r.room,'guided landing')
 ck(r.address.id===railStops30[berth],'station hall')
 await r.room.ready
 tick(4);press('u')
 until(()=>r.rail,'reach lift')
 ck(r.rail.lift31&&r.rail.lift31.y<1,'lift starts at street')
 let prior=r.c.position.clone()
 tick()
 prior.copy(r.c.position)
 for(let i=0;i<82;i++){tick();ck(prior.distanceTo(r.c.position)<1.32,'lift pop');prior.copy(r.c.position)}
 until(()=>!r.rail.lift31,'complete lift')
 press('f');until(()=>!r.rail.wait31&&!r.rail.path&&r.rail.q.x<1,'board')
 let car=r.line31.coach.root
 ck(car.parent===r.sc&&r.rail.sc.parent===r.sc,'single scene')
 ck(r.c.position.y>56&&Math.hypot(r.c.position.x-r.line31.pose[1].x,r.c.position.z-r.line31.pose[1].z)<6,'world camera')
 press('y');until(()=>r.rail.dialog,'Tess')
 ck(r.rail.dialog.wheel,'interview type')
 press('e');ck(r.rail.dialog.choices.length===2,'decision')
 press('1');press('e')
 until(()=>r.rail.q.t>19,'in motion')
 let prev=r.line31.live.s
 resume()
 ck(Math.abs(r.line31.live.s-prev)<2&&r.watch31.choice===0,'service resume')
 press(' ');press('f')
 until(()=>!r.rail.path,'next station')
 ck(r.rail.q.leg===2&&r.rail.q.x>2.17,'alight')
 press('t');until(()=>!r.rail,'lift down')
 ck(r.foot&&stationHere30(r)===2,'street exit')
 press('f');until(()=>!r.foot,'aircraft')
 tick();ck(r.watch31.done&&r.caption31?.text===cues31.followup[0],'radio consequence')
 normalize31(s);normalize30(s);normalize29(s);normalize28(s)
 leave28()
 return 'Manual and assisted scans, flight and hall, lift, same train, Tess, live save, second station, street, follow-up passed'
}
