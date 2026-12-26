import cues31 from './cues31.json'
import voices31 from './audio31.json'
function normalize31(v){
 const d=v.sky28
 if(!d)return
 const c=d.service31,w=d.watch31,n=(x,m)=>Number.isInteger(x)&&x>=0&&x<m
 if(c&&(!n(c.leg,3)||!Number.isFinite(c.t)||c.t<0||c.t>=64))throw Error('Invalid service time')
 if(w&&(!n(w.count,4)||!n(w.choice+1,3)||!Number.isInteger(w.choice)||!n(w.berth+1,4)||!Number.isInteger(w.berth)||
  typeof w.started!=='boolean'||typeof w.done!=='boolean'||w.choice>=0&&w.count<3||w.done&&w.choice<0||w.count&&!w.started))
  throw Error('Invalid dispatch')
}
function initWatch31(r){
 r.watch31=r.d.watch31??={started:false,count:0,berth:-1,choice:-1,done:false}
 r.auto31=false;r.hold31=0;r.lock31=0
}
function emit31(r,line,id){
 const player=r.rx31??=new Audio(),clip=voices31[line]
 player.pause()
 r.caption31={name:residents18[id].name,text:line,ttl:clip[2]+.66}
 if(!s.mute15&&!document.hidden){
  player.src='data:audio/mpeg;base64,'+clip[0];player.volume=.83;player.play().catch(()=>{})
 }
}
function watchHud31(r,g){
 const w=r.watch31
 const opt=(key,t,style='')=>btn('<kbd>'+key+'</kbd> '+t,()=>watchKey31(r,key),style)
 const action=w.count<3?'Track from the air':'Rejoin the train'
 ui.innerHTML='<div class="sky28 menu28 book29 transit30"><header><label>South Port &nbsp; / &nbsp; Dispatch</label>'+g('Esc','Back')+'</header><section><h2>'+cues31.title+'</h2>'+
 '<p>“'+cues31.start+'” &nbsp; — Kai Bennett</p>'+
 '<article><div><label>01 &nbsp; / &nbsp; Flight</label><h3>Follow the second signal</h3><p>Take a Petrel into formation above the moving train. Press P for each of three readings. Keep within 75 m. Steering returns control to you.</p></div>'+opt('1',action+' →','gold28')+'</article>'+
 '<article><div><label>02 &nbsp; / &nbsp; Manual flight</label><h3>Use your current aircraft</h3><p>Follow the marker and fly alongside the train yourself.</p></div>'+opt('2','Mark train')+'</article>'+
 '<div class="quiet29">Y reopens dispatch. After three readings, use Y to fly to the station, U to reach the platform and Y on board to find Tess. Your other cases stay open.</div></section></div>'
}
function watchBar31(r,g){
 const w=r.watch31,bar=ui.querySelector('.sky28 footer nav')
 if(!bar)return
 if(!r.foot){
  bar.insertAdjacentHTML('afterbegin',g('y',w.count===3&&w.choice<0?'Meet train':'Dispatch','gold28')+
   (w.started&&w.count<3?g('p','Scan '+w.count+'/3','scan31'):''))
 }
 ui.querySelector('.sky28')?.insertAdjacentHTML('beforeend','<div class="tail31" hidden></div><div class="call31" hidden></div><div class="pin31" hidden></div>')
}
function watchKey31(r,k){
 const a=r.rail,w=r.watch31
 if(a){
  if(a.dialog||r.menu||a.lift31||a.wait31||a.chase)return false
  if(k==='y'&&w.count===3&&w.choice===-1&&a.q.x<1.86){
   path30(r,[[0,a.q.z],[0,14],[.18,13.46]],'wheel',1)
   return true
  }
  return false
 }
 if(r.converse29)return false
 if(r.menu==='watch31'){
  if(k==='escape'||k==='y')toggle28(r)
  if(k==='1'||k==='2'){
   const first=!w.started
   r.hold31=0;w.started=true
   toggle28(r)
   if(k==='1')join31(r)
   else r.auto31=false
   if(first)emit31(r,cues31.start,cues31.actors.start)
   save();hud28(r)
  }
  return true
 }
 if(r.menu||r.foot)return false
 if(k==='y'){
  if(w.count===3&&w.choice<0){
   const i=w.berth
   r.auto31=false;auto28(r,site28(railStops30[i]))
   emit31(r,cues31.dock,cues31.actors.dock)
  }else toggle28(r,'watch31')
  return true
 }
 if(k==='p'&&w.started&&w.count<3){
  if(r.hold31<=0&&r.lock31<=0&&r.line31.live.speed>2&&range31(r)<75)r.hold31=1.75
  else if(r.line31.live.speed<=2)tip('Wait for the train to move')
  else if(range31(r)>=75)tip('Close to within 75 m')
  return true
 }
 if(k==='escape'&&r.auto31){
  r.auto31=false;r.lift=r.vel=0;hud28(r);return true
 }
 return false
}
function join31(r){
 const d=r.d
 equip28(r,9);r.auto31=true;r.nav=null
 const m=r.line31
 if(m.clock.t<16&&r.watch31.count<3){m.clock.t=16;m.render()}
 if(!track31(r,0))tip('Flight path blocked · use manual flight')
 r.city.stream(d.x,d.z)
}
function range31(r){
 const p=r.line31.pose[1],d=r.d
 return Math.hypot(d.x-p.x,d.z-p.z,d.y-r.line31.path.floor)
}
function track31(r,dt){
 const m=r.line31,d=r.d,s=m.live.s,p=m.path.point(s-32)
 // Always keep the service to port. Sample the local normal even on the
 // curved track so the aircraft stays in the same open road corridor.
 const v=location31(p,8.4,m.path.floor+13,0)
 const yaw=p.yaw
 let n=dt?Math.max(1,Math.ceil(Math.hypot(v.x-d.x,v.y-d.y,v.z-d.z)*1.7)):1
 for(let j=1;j<=n;j++){
  const f=j/n
  if(touch28(r,d.x+(v.x-d.x)*f,d.y+(v.y-d.y)*f,d.z+(v.z-d.z)*f,d.yaw+(yaw-d.yaw)*f)){
   r.auto31=false;r.vel=r.lift=0;bump28(r);return false
  }
 }
 const delta=turn17(yaw-d.yaw)
 d.x=v.x;d.y=v.y;d.z=v.z;d.yaw=yaw
 r.vel=m.live.speed;r.bank=T.MathUtils.damp(r.bank,dt?clamp(.51*delta/dt,-.26,.26):0,3,dt)
 return true
}
function tailCamera31(r){
 const m=r.line31,c=r.c,d=r.d,p=m.path.point(m.live.s-32)
 const from=location31(p,4.6,76.7,17*r.zoom),target=location31(p,3.65,63.7,-13.72)
 for(let j=1;j<=32;j++){
  let f=j/32,x=d.x+f*(from.x-d.x),y=d.y+2+f*(from.y-d.y-2),z=d.z+f*(from.z-d.z)
  if(r.city.hit(x,y,z,.38,.38,.38))break
  c.position.set(x,y,z)
 }
 c.lookAt(target)
}
function watchTick31(r,dt){
 const w=r.watch31,m=r.line31
 if(r.caption31&&(r.caption31.ttl-=dt)<=0)r.caption31=null
 if(!r.foot&&w.choice>=0&&!w.done){
  emit31(r,cues31.followup[w.choice],cues31.actors.followup[w.choice]);w.done=true;save()
 }
 r.lock31=Math.max(0,r.lock31-dt)
 const range=range31(r)
 if(r.hold31>0){
  if(r.foot||range>=75){r.hold31=0;tip('Signal lost · move closer')}
  else if(m.live.speed>2){
   r.hold31=Math.max(0,r.hold31-dt)
   if(r.hold31===0){
    let n=w.count++
    emit31(r,cues31.signals[n],cues31.actors.signals[n])
    r.lock31=r.caption31.ttl
    if(w.count===3){
     w.berth=(m.clock.leg+1)%3
     r.d.target=railStops30[w.berth]
    }
    save();hud28(r)
   }
  }
 }
 if(r.hidden||r.converse29||r.menu)return
 const box=ui.querySelector('.tail31'),cap=ui.querySelector('.call31'),pin=ui.querySelector('.pin31')
 if(!box||!cap||!pin)return
 cap.hidden=!r.caption31
 if(r.caption31){
  const label='<b>'+r.caption31.name+'</b> '+r.caption31.text
  if(cap.innerHTML!==label)cap.innerHTML=label
 }
 const target=w.started&&w.count<3&&!r.foot
 pin.hidden=true
 if(target&&!r.auto31){
  const p=m.pose[1],v=new V(p.x,m.path.floor+4,p.z)
  r.c.updateMatrixWorld(true);v.project(r.c)
  if(v.z<1&&v.z>0&&Math.abs(v.x)<.96&&Math.abs(v.y)<.85){
   pin.hidden=false;pin.style.left=(50+v.x*50)+'%';pin.style.top=(50-v.y*50)+'%'
  }
 }
 box.hidden=!target&&!(w.count===3&&w.choice<0)
 if(!box.hidden){
  const p=m.pose[1],d=r.d,angle=turn17(Math.atan2(d.x-p.x,d.z-p.z)-d.yaw),dir=Math.abs(angle)<.1?'↑':angle<0?'→':'←'
  box.textContent=target?'ELEVATED   /   '+(r.auto31?'FORMATION':dir+' '+Math.round(range)+' m')+'    ·    '+(r.hold31?'Reading '+Math.round(100*(1-r.hold31/1.75))+'%':r.lock31?'Receiver busy':m.live.speed<2?'Await departure':'P   Scan '+(w.count+1)+' of 3'):
    r.foot?'U    /    Take the lift at '+title30(w.berth):'Y    /    Dock at '+title30(w.berth)
 }
}
function question31(r){
 const a=r.rail
 a.dialog={id:1,wheel:true,choices:[],note:'Dispatch   /   The Fourth Wheel',part:0}
 a.pa?.pause();speak30(r,cues31.evidence)
 r.drag=null;keys={};hud28(r)
}
function watchAboard31(r,a){
 const d=a.dialog
 if(d?.wheel&&d.part===0&&(d.fallback?d.time:r.sound29.currentTime)>d.clip[2]-.08)wheelAsk31(r,d)
}
function wheelAsk31(r,d){
 d.part=1;d.choices=cues31.choices.slice()
 speak30(r,cues31.question);hud28(r)
}
function wheelKey31(r,k){
 const a=r.rail,d=a.dialog,n=+k-1
 if(k==='r')speak30(r,d.text)
 else if(k==='e'&&d.part===0)wheelAsk31(r,d)
 else if(['t','e','escape','enter'].includes(k)){r.sound29?.pause();a.dialog=null;keys={}}
 else if(d.choices[n]){
  r.watch31.choice=n;d.choices=[];d.part=2;d.note='Mika will call when you take off.'
  speak30(r,cues31.replies[n]);save()
 }
 hud28(r)
}
