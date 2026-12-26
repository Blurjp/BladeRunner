import post33 from './post33.json'
import audio33 from './audio33.json'

const path33=line33(),speed33=21,term33=[-2,0]
const atPier33=p=>p&&p.a===term33[0]&&p.b===term33[1]
function blank33(){
 return {s:24,forward:0,sent:false,found:0,answers:[-1,-1,-1,-1,-1,-1],power:false,time:0,leg:0,miss:0,choice:-1,delivered:false,ride:null,tracked:false}
}
function normalize33(v){
 const d=v.sky28,b=d?.post33
 if(b===undefined)return
 const num=(n,m)=>Number.isInteger(n)&&n>=0&&n<m,bad=()=>{throw Error('Invalid Nightjar save')}
 if(!b||!Number.isFinite(b.s)||b.s<0||b.s>=path33.length||!num(b.found,64)||!num(b.choice+1,4)||
  !Array.isArray(b.answers)||b.answers.length!==6||!b.answers.every(n=>num(n+1,3))||
  ![b.power,b.delivered,b.tracked].every(n=>typeof n==='boolean')||!Number.isFinite(b.time)||b.time<0||b.time>62||!num(b.leg,4)||!num(b.miss,1000000))bad()
 if(!num(b.forward,64)||typeof b.sent!=='boolean'||(b.forward&&!b.power)||(b.sent&&b.forward!==63))bad()
 if((b.power||b.time>0)&&((b.found&7)!==7||b.answers[2]<0)||b.power!==(b.leg===3)||b.time>0&&(!b.ride||b.power)||
   !b.time&&!b.power&&b.leg||b.choice>=0&&!ready33(b)||b.choice===2&&!whole33(b)||b.delivered&&b.choice<0)bad()
 if(b.ride&&(![b.ride.x,b.ride.z,b.ride.yaw].every(Number.isFinite)||Math.abs(b.ride.x)>5||Math.abs(b.ride.z)>15||
    d.room||d.foot||d.trip30||d.craft!==9||b.tracked))bad()
}
function initialize33(r){
 const b=r.d.post33??=blank33()
 const ship=courier33()
 r.sc.add(ship.root)
 const f=r.ferry33={ship,b,p:path33.point(b.s),hold:false,align:null,door:0,walk:null}
 if(b.ride)embark33(r,true);else renderHull33(r,0)
}
function renderHull33(r,dt){
 const f=r.ferry33,b=f.b,root=f.ship.root
 const p=f.p=path33.point(b.s)
 root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw
 const focus=r.foot&&!b.ride?r.foot:r.d
 root.visible=!!b.ride||Math.hypot(focus.x-p.x,focus.z-p.z)<950
 if(root.visible)f.ship.step(r.time,b.ride?1:f.door,!!b.ride)
 if(b.ride){
  const deck=r.room.root
  deck.position.set(p.x,p.y-1.8,p.z);deck.rotation.y=p.yaw
  deck.updateMatrixWorld(true)
 }
}
function cruise33(r,dt){
 const f=r.ferry33,b=f.b
 b.s=(b.s+speed33*dt)%path33.length
 renderHull33(r,dt)
}
function stopFollow33(r){
 const f=r.ferry33
 if(!f)return
 f.hold=false;f.b.tracked=false;f.align=null;f.door=0
}
function distance33(r){
 const a=offset33(r.ferry33.p,r.d)
 return Math.hypot(a.u-18,a.y,a.v-8)
}
function flank33(r,u=19,y=3,z=25){
 const f=r.ferry33,p=f.p,d=r.d
 Object.assign(d,place33(p,u,y,z),{yaw:p.yaw})
 r.vel=speed33;r.bank=r.lift=r.drift=0
}
function escort33(r,assisted){
 const f=r.ferry33,b=f.b
 r.menu='';keys={};r.hidden=false;r.auto31=false;r.landing=false;r.way32=r.nav=r.path=r.tour32=null
 if(assisted){
  equip28(r,9);flank33(r);r.orbit=.66;r.zoom=1.27;r.tilt=.015;r.view=0
  r.city.stream(r.d.x,r.d.z)
 }
 b.tracked=true;f.hold=assisted;f.align=null
 play33(r,post33.air[0]);hud28(r);save()
}
function latch33(r){
 const f=r.ferry33,b=f.b,d=r.d
 if(f.align)return
 const a=offset33(f.p,d)
 if(distance33(r)>59||a.u<6||Math.abs(a.y)>24){tip('Approach the amber mark on the right side · O for assistance');return}
 if(d.craft!==9){tip('Transfer in the Petrel · choose O then 1');return}
 f.hold=false
 f.align={...a,t:0,angle:turn17(d.yaw-f.p.yaw)}
 r.nav=null;r.vel=speed33;r.landing=false;r.lift=r.bank=r.drift=0;r.view=0;r.tilt=.02;r.zoom=1.16;r.orbit=.68;keys={}
 play33(r,post33.air[6]);hud28(r)
}
function flyer33(r,dt){
 const f=r.ferry33,b=f.b
 if(!b.tracked){
  if(!r.nav&&!r.auto31&&sweep33(f.p,{...r.d,height:r.ship.height},r.ship.width*.48,r.ship.length*.48)){
   const clear=f.p.y+8.5
   if(!touch28(r,r.d.x,clear,r.d.z,r.d.yaw)){bump28(r);r.d.y=clear;r.lift=0}
  }
  return false
 }
 if(f.align){
  let s=f.align
  s.t+=dt
  const u=T.MathUtils.smoothstep(s.t,0,2.1),k=T.MathUtils.smoothstep(s.t,2.1,4.1)
  const mix=T.MathUtils.lerp
  // First settle beside the hull, then slide in. The port lies between fans.
  flank33(r,mix(mix(s.u,18,u),7.03+r.ship.width*.50,k),mix(s.y,.3-r.ship.height*.52,u),mix(s.v,8,u))
  r.d.yaw+=s.angle*(1-u);f.door=k
  if(s.t>=4.55)embark33(r,false)
  return true
 }
 if(['w','a','s','d','q','e','x','z',' ','arrowup','arrowdown','arrowleft','arrowright'].some(k=>keys[k])){
  if(f.hold){f.hold=false;hud28(r)}
 }
 if(f.hold){flank33(r);return true}
 const p=offset33(f.p,r.d)
 if(sweep33(f.p,{...r.d,height:r.ship.height},r.ship.width*.48,r.ship.length*.48)){
  bump28(r);flank33(r,Math.sign(p.u||1)*22,10,31);tip('Collision avoidance · clear of the ferry')
 }
 return false
}
function flightCamera33(r){
 const f=r.ferry33
 if(!f?.b.tracked||(!f.hold&&!f.align)||r.view!==0||r.foot)return
 const p=f.p,c=r.c,a=offset33(p,r.d)
 const orbit=r.orbit-.66
 const range=17.2*r.zoom
 const pan=f.align?.t||0
 const pos=place33(p,a.u+range*Math.cos(orbit+1.34+pan*.06),a.y+7.4+range*r.tilt,a.v+range*Math.sin(orbit+1.34+pan*.06))
 const at=place33(p,a.u*.55,a.y*.73,a.v*.48-1.75)
 // Avoid letting an extended orbit put the lens behind a tower.
 const from=new V(r.d.x,r.d.y+r.ship.height*.55,r.d.z)
 const to=new V(pos.x,pos.y,pos.z),q=new V()
 const n=Math.ceil(from.distanceTo(to)/.48)
 for(let j=1;j<=n;j++){
  q.lerpVectors(from,to,j/n)
  if(r.city.hit(q.x,q.y-.35,q.z,.35,.35,.7)){
   to.lerpVectors(from,new V(pos.x,pos.y,pos.z),Math.max(0,j-2)/n)
   break
  }
 }
 c.position.copy(to);c.lookAt(at.x,at.y,at.z)
 c.fov=clamp(56-pan*2,43,70);c.updateProjectionMatrix()
}
function trackHud33(r){
 const panel=ui.querySelector('.beacon33')
 if(!panel||r.foot||r.menu)return
 const f=r.ferry33,t=distance33(r),a=offset33(f.p,r.d),p=place33(f.p,18,0,8),c=r.c
 const dir=turn17(Math.atan2(r.d.x-p.x,r.d.z-p.z)-r.d.yaw)
 panel.textContent=f.align?'Docking   /   '+Math.min(100,Math.round(f.align.t*100/4.55))+'%':
  (f.hold?'Formation':(Math.abs(dir)<.15?'Ahead':dir<0?'Right':'Left')+'   '+Math.round(t)+' m    ·    '+Math.round(-a.y)+' m vertical')+
  (t<59&&a.u>6&&Math.abs(a.y)<24?'     F   /   Dock':'    O   /   Assist')
 const beacon=ui.querySelector('.pipper33')
 if(!beacon)return
 c.updateMatrixWorld(true)
 let q=new V(p.x,p.y,p.z).project(c)
 beacon.hidden=!!f.align||f.hold||q.z>=1||q.z<=0||Math.abs(q.x)>.95||Math.abs(q.y)>.86
 if(!beacon.hidden){beacon.style.left=50*(1+q.x)+'%';beacon.style.top=50*(1-q.y)+'%'}
}
