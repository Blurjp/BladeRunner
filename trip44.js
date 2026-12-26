function trip41(r,sc){
 const d=r.d.cross41??=blank41(),train=metro41(T,sc),districts=blocks41(T,sc),rooms=rooms41(T,sc),upper=rooms42(T,sc),objects=clues42(T,sc),dock=pier41(r,sc),items=clues41(T,sc),north=rooms43(T,sc,upper),props=clues43(T,sc),lift=lifts43(T,sc),lofts=lofts44(T,sc,north)
 if(!train.restore(d.rail))throw Error('Cannot locate carriage')
 const m=d.rail=train.state,a=d.ship
 activeTrack41=m;activeShip42=a;district43=d
 let ambient=null,coast=false
 function sound(p,dt){
  if(!ambient&&audioBus17&&!s.mute15){
   const {ctx,master}=audioBus17,source=ctx.createOscillator(),level=ctx.createGain(),filter=ctx.createBiquadFilter()
   source.type='sawtooth';source.frequency.value=44;level.gain.value=0;filter.type='lowpass';filter.frequency.value=146
   source.connect(filter);filter.connect(level);level.connect(master);source.start()
   ambient={source,level,filter,ctx}
  }
  if(!ambient)return
  const {source,level,filter,ctx}=ambient,t=ctx.currentTime
  const rail=Math.max(0,1-Math.hypot(p.x-34,p.z-m.z)/14),vtol=a.pilot?1:Math.max(0,1-Math.hypot(p.x-a.x,p.z-a.z,a.y)/21)
  const power=Math.abs(m.speed)*rail/14+(Math.abs(a.v)+Math.abs(a.lift))*vtol/23
  level.gain.setTargetAtTime(document.hidden||s.mute15?0:.048*vtol+.052*rail+power*.052,t,.093)
  filter.frequency.setTargetAtTime(135+power*155,t,.085)
  source.frequency.setTargetAtTime(33+power*18+vtol*9+Math.sin(r.time*5),t,.084)
 }
 function before(q,dt,p){
  const z=m.z,on=!a.pilot&&p.x>=33.22&&p.x<=34.78&&p.z<450,depart=m.target
  train.step(dt,r.time);activeTrack41=m;activeShip42=a;district43=d
  if(on){
   p.z+=m.z-z
   d.railMiles+=Math.abs(m.z-z)
  }
  if(depart!==-1&&m.target===-1){
   if(on||by41(p,49+m.stop,2.1))bell39(q,'bell')
   if(q.waitFor===m.stop&&by41(p,49+m.stop))q.cross=1
   q.waitFor=-1
  }
  if((q.cross||q.waitFor!==-1)&&['w','a','s','d','arrowup','arrowdown'].some(k=>keys[k])){q.cross=0;q.waitFor=-1}
  ride43(d,p,q,dt)
  travel44(d,p,q)
  boardStep42(d,q,p,dt)
  const old=a.pilot,x=a.x,az=a.z
  const msg=airStep41(a,keys,dt)
  if(old){
   const dx=a.x-x,dz=a.z-az
   p.x+=dx;p.z+=dz
   if(q.way42)for(const step of q.way42.list){step[0]+=dx;step[1]+=dz}
   d.airMiles+=Math.hypot(dx,dz)
  }
  if(q.bodyYaw43!=null){q.actor.a.o.rotation.set(0,q.bodyYaw43,0);q.bodyYaw43=null}
  if(msg&&q.message!==msg){q.message=msg;q.expires=r.time+2.1}
  if(r.time>q.expires)q.message=''
  if(old&&!a.pilot){
   land42(d,p,q)
   bell39(q,'punch');save()
  }
  if(a.pilot||d.site>=0)q.target=-1
 }
 function step(q,dt,p){
  const player=a.pilot?a:p
  const f=sc.fog,flight=T.MathUtils.smoothstep(a.y,2,31)
  f.density-=T.MathUtils.smoothstep(player.z,49,81)*.0042
  f.density*=1-.625*flight*+a.pilot
  if(player.z>122)f.color.lerp(new T.Color(0x413048),T.MathUtils.smoothstep(player.z,122,180)*.69)
  sc.background.copy(f.color)
  districts.step(dt,r.time,player,a)
  upper.step(dt,r.time,player,d);objects.step(dt,r.time,d)
  north.step(dt,r.time,player,d);props.step(dt,r.time,d);lift.step(d,r.time)
  rooms.step(dt,r.time,player,d)
  items.step(dt,r.time,d)
  sound(player,dt)
  dock.step(dt,p,a,q,d.board)
  lofts.step(d,p,r.time)
  update44(r,q,d,p)
  if(d.site>=0)view41(r,d,q)
  const sig=[q.sig44,d.level,d.elevator?.id,q.ground43?.lift,!!a.hatch,rampNear43(d,p),
   liftNear43(d,p),a.pilot&&a.phase==='free'?landing43(a.x,a.z)?.roof:null,boardTag42(d,p),q.way42?.goal,m.target,m.stop,a.pilot,a.phase,a.dest,p.x>32.13,p.x>=33.22,q.cross,q.waitFor,q.message,
   closest41(p.z),across41(p),q.target>=13,Math.abs(m.z-p.z)<6&&p.x>30].join('|')
  if(sig!==q.travelSig){q.travelSig=sig;hud28(r)}
  const read=ui.querySelector('.speed41')
  if(read){
   if(a.pilot)read.textContent=Math.round(a.y)+' m   /   '+Math.round(Math.hypot(a.lift,a.v)*3.6)+' km/h   /   '+Math.round((360-180*a.yaw/Math.PI)%360)+'°'
   else read.textContent=m.target>=0?Math.round(Math.abs(m.speed)*3.6)+' km/h  ·  '+Math.round(Math.abs(z41[m.target]-m.z))+' m':'Doors open'
  }
  if((d.site>=0||a.pilot)&&r.age>2){save();r.age=0}
 }
 function dispose(){
  if(ambient){ambient.source.stop();ambient.source.disconnect();ambient.filter.disconnect();ambient.level.disconnect()}
  if(activeTrack41===m)activeTrack41=null
  if(activeShip42===a)activeShip42=null
  if(district43===d)district43=null
  lofts.dispose();north.dispose();props.dispose();lift.dispose();upper.dispose();objects.dispose();items.dispose();dock.dispose();train.dispose();rooms.dispose();districts.dispose()
 }
 return {before,step,dispose,train,dock}
}
function view41(r,d,q){
 const [name,x,z,id]=venues41[d.site],cam=r.c,f=r.stage38,t=q.clock
 let at,from,angle
 if(id<0){
  at=new V(x,1.082,z+4.99);from=new V(x+.091,1.462,z+4.4+.036*Math.sin(t*.54));angle=36
 }else{
  const eye=q.street.people.eyes(id),sign=d.site%2?1:-1
  at=eye.clone().add(new V(.074*sign,-.059,0))
  from=eye.clone().add(new V(-.18*sign,.049,-1.245+.084*(1-Math.exp(-.6*t))))
  angle=26.9
 }
 cam.position.copy(from);cam.lookAt(at);cam.fov=angle;cam.updateProjectionMatrix()
 f.focus=from.distanceTo(at);f.exposure=id<0?.94:.86
}
function doorway41(p,q,m,dt){
 if(m.target!==-1||Math.abs(p.z-m.z)>4.8){q.cross=0;return {}}
 const dz=m.z-p.z,centering=Math.abs(dz)>.58
 const dx=(centering?(q.cross===1?30.75:34):q.cross===1?34:30.75)-p.x,d=Math.hypot(dx,dz)
 if(d<.071){q.cross=0;return {}}
 const yaw=Math.atan2(-dx,-dz),turn=turn17(yaw-p.yaw)
 p.yaw=turn17(p.yaw+clamp(turn,-5.6*dt,5.6*dt))
 return {w:Math.abs(turn)<.13,limit:d}
}
const across41=p=>p.z>48.6&&entrance40(p.x,p.z)<0
const extended41=(q,p)=>across41(p)||Math.abs(p.x)>30&&p.z>=37||q.target>=13||q.near>=13
function hint41(d,p){
 const i=d.focus>=0?d.focus:(p.z>398?11:p.z>332?8:p.z>266?7:p.z>200?4:p.z>134?2:0)
 const [site,desc]=lead41(d,i)
 return [site+13,desc]
}
function to41(r,n){
 const q=r.stage38.walk39
 q.way42=null;q.ground43=null;q.book=false;q.cross=0;q.waitFor=-1
 guideTo40(r,n)
}
function key41(r,k){
 const h=r.d.half39,c=r.d.court40,f=r.stage38,q=f.walk39,d=r.d.cross41,p=h.pos,a=d.ship,m=d.rail
 if(h.mode!=='walk'||c.mode!=='walk')return false
 const cr=Math.abs(p.x)>=49&&!a.pilot?6:closest41(p.z),on=!a.pilot&&p.x>32.13&&p.x<35&&p.z<450,book=q.book,local=d.site>=0
 const update=()=>{hud28(r);save();return true}
 if(k==='p'||k==='l')return false
 if(key44(r,k,d,p,q))return true
 if(k==='m'&&(local||a.pilot||on||book||d.level>=0||d.elevator)){
  s.mute15=!s.mute15
  if(!s.mute15){unlockBus17();f.effects??=foley38()}
  if(local)enter39(r)
  return update()
 }
 const j=k.length===1?'1234567890-='.indexOf(k):-1,act=k==='e'||k==='enter'
 if(local){
  if(k==='escape'){close41(d);enter39(r)}
  else if(k==='t'){h.auto=!h.auto;q.hold=0;return update()}
  else if(k==='r')enter39(r)
  else if(answer41(d,act&&answers41(d).length===1?0:j))enter39(r)
  return true
 }
 if(keyBoard42(r,k,act))return update()
 if(a.pilot){
  const notify=message=>{q.message=message;q.expires=r.time+2.4}
  if(q.chart43){
   if(k==='k'||k==='escape')q.chart43=false
   else if(k==='z'||k==='x')q.pane43=(q.pane43+(k==='z'?8:1))%9
   else if(k==='j'&&q.mark43){dispatch41(a,7,q.mark43);q.chart43=false;q.message=''}
   return update()
  }
  if(k==='v')a.view=!a.view
  if(k==='h')q.hidden=!q.hidden
  if(a.phase==='lift')return update()
  if(k==='escape'||k==='c'&&activeAuto43(a)){
   q.hidden=false
   if(a.y>=7.5&&(a.z>=55||a.y>=12)){
    hold43(a);a.phase='free';q.message=''
   }else notify('Final descent · wait for touchdown')
  }else if(k==='c') {hold43(a);q.message=''}
  else if(k==='f'&&activeAuto43(a)){
   d.board={phase:'rise',t:0};a.view=true;keys={};p.first=false;p.pitch=0
   bell39(q,'switch')
  }else if(k==='k'&&a.y>=(a.z<55?12:7.5)){
   hold43(a);q.hidden=false;q.chart43=true;q.pane43=chartPage44(a.z);q.mark43=null;q.message='';keys={}
  }else if(k==='j'){
   const point=landing43(a.x,a.z)
   if(point){dispatch41(a,7,point);q.message=''}
   else notify('No clearance · K opens the landing chart')
  }else if(j>=0&&j<7){dispatch41(a,j);q.message=''}
  return (j>=0||['v','h','escape','k','j','c','f'].includes(k))?update():true
 }
 if(d.elevator)return true
 if(q.ground43){
  if(k==='escape'){q.ground43=null;return update()}
  return true
 }
 if(!q.map&&!q.book){
  const id=liftNear43(d,p)
  if(k==='t'&&id>=0){localGuide43(d,p,q,id);return update()}
  if((act||k==='b')&&rampNear43(d,p)){
   if(Math.abs(p.z-a.z)<.4)guideCabin42(q,p,a,'chair')
   else localGuide43(d,p,q,-1)
   return update()
  }
  if(d.level>=0){
   if(k==='b'&&onShip43(d))localGuide43(d,p,q,-1)
   if(k==='h')q.hidden=!q.hidden
   if(k==='v')p.first=!p.first
   if(k==='escape')q.hidden=false
   return update()
  }
 }
 if(on||q.cross){
  if(k==='v'){p.first=!p.first;p.pitch=0}
  if(k==='h')q.hidden=!q.hidden
  if(k==='escape'){q.cross=0;q.hidden=false}
  if(!q.cross&&m.target<0){
   if(j>=0&&j<7&&p.x>=33.22&&q.trip.train.send(j)){bell39(q,'switch');keys={}}
   if(act){q.cross=p.x>=33.22?-1:1;keys={}}
  }
  return update()
 }
 if(f.notes)return false
 if(k==='i'||book&&(k==='escape'||k==='j')){
  q.book=!book;q.hidden=q.map=false;q.target=-1;q.waitFor=-1;keys={};return update()
 }
 if(book){
  if(j>=0&&j<12){
   d.focus=j
   const [n]=hint41(d,p);to41(r,n)
  }
  return true
 }
 if(k==='n'){
  if(!q.map)q.page=cr
  q.waitFor=-1
  return false
 }
 if(q.map){
  if(['arrowleft','arrowright','z','x'].includes(k)){
   q.page=((q.page||0)+(['arrowleft','z'].includes(k)?6:1))%7
   return update()
  }
  if(q.page&&j>=0&&j<8){to41(r,j<6?13+6*(q.page-1)+j:j===6?49+q.page:56+q.page);return true}
  return false
 }
 if(k==='y'||k==='b'||k==='u'||k==='f'){to41(r,k==='y'?49+cr:k==='b'?56+cr:k==='f'?25:13);return true}
 if(!extended41(q,p))return false
 if(k==='j'){q.book=true;q.target=-1;keys={};return update()}
 if(k==='escape'&&q.waitFor>=0){q.waitFor=-1;return update()}
 if(k==='escape'&&q.target<0&&!q.hidden){q.page=cr;q.map=true;keys={};return update()}
 if(k==='g'){to41(r,hint41(d,p)[0]);return true}
 if(k==='8'){to41(r,0);return true}
 if(j>=0&&j<6&&cr){to41(r,13+(cr-1)*6+j);return true}
 if(act){
  const i=q.near
  if(i>=13&&i<49){part41(d,i-13);enter39(r);return true}
  if(i>=49&&i<56){
   keys={};q.route=null;q.target=-1
   if(m.target===-1&&m.stop===cr)q.cross=1
   else if(m.target===cr||q.trip.train.send(cr)){q.waitFor=cr;bell39(q,'switch')}
   return update()
  }
  if(i>=56){
   keys={};q.route=null;q.target=-1
   if(a.phase==='park'&&!a.field&&a.stop===cr){guideCabin42(q,p,a,'chair');q.hidden=false;bell39(q,'switch')}
   else if(a.phase==='park')dispatch41(a,cr)
   return update()
  }
  to41(r,hint41(d,p)[0]);return true
 }
 return false
}
