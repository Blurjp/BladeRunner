// The two builds share one channel, one narrative, one walking controller
// and one boat. In the full game, keep the original Eli and speech layer.
import {stage52} from './stage52.js'
import {embark51} from './crossing51.mjs'
import {checkCrossing52,walkTime52,order52,context52,cue52,beat52} from './crossing52.mjs'
import {validWatch51} from './watch51.mjs'
import {panel52,stamp52,notes52} from './view52.mjs'
import {dial51} from './view51.mjs'
import {arrive52} from './start52.mjs'
import {makeSignal52} from './signal52.mjs'
function firstReach51(b){
 const prior=JSON.parse(JSON.stringify(b))
 return {...embark51({sky28:{cross41:{fare48:{under49:{room50:prior}}}}}),active:true}
}
function validReach51(f){
 const w=f.wren51,u=f.under49
 return typeof w?.active==='boolean'&&checkCrossing52(w)&&!!u?.room50?.done&&validWatch51(w.a,u.room50)&&
  !(w.active&&(f.card||u.speaking||u.ride||u.talk50))&&(w.active||!w.talk)
}
function dragReach51(q,w,e,grab){
 const j=q.journey51
 if(!j||j.paused||w.talk||w.seated)return
 w.p.yaw=turn17(w.p.yaw-(e.clientX-grab[0])*.005)
 w.pitch=clamp(w.pitch-(e.clientY-grab[1])*.004,-.89,.66)
 j.walk=null
}
function keyReach51(r,q,f,k){
 const w=f.wren51,j=q.journey51
 if(!j)return true
 if(k==='←')k='arrowleft'
 if(k==='→')k='arrowright'
 const quiet=()=>{j.voice='';q.clock=0;quiet33(r)}
 const refresh=()=>{step39(r,0);hud28(r);save();return true}
 if(k==='k'&&!w.talk||j.paused&&k==='escape'){
  j.paused=!j.paused;keys={};j.walk=null
 }else if(j.paused){
  const pane=ui.querySelector('.notes51')
  if(pane&&k.startsWith('arrow'))pane.scrollBy(0,pane.clientHeight*.72*(['arrowleft','arrowup'].includes(k)?-1:1))
  return true
 }
 else if(k==='m'){
  s.mute15=!s.mute15
  if(!s.mute15)unlockBus17()
  quiet()
 }else if(k==='r'&&w.talk)quiet()
 else if(k==='escape'&&!w.talk&&!j.walk){
  w.active=false;keys={};quiet();q.stamp48=q.stamp49='';q.auto48=null
 }else{
  const before=beat52(w)
  j.keys=keys
  if(!order52(w,j,k))return true
  keys=j.keys
  if(before!==(beat52(w)))quiet()
  else if(k==='j'||beat52(w)==='stamp')bell39(q,k==='j'?'switch':'punch')
 }
 return refresh()
}
function hudReach51(r,g,q,f){
 const j=q.journey51,w=f.wren51
 if(!j)return
 if(j.paused){
  const notes=notes52(w).map(([k,v])=>'<li><small>'+k+'</small><p>'+v+'</p></li>').join('')
  ui.innerHTML='<div class="sky28 reach51"><section class="notes51"><small>Field notes &nbsp; / &nbsp; West Pier</small><h2>'+(w.a.done?'The Long Ring':'Change of Watch')+'</h2><ul>'+notes+'</ul><nav>'+g('k','Close','gold28')+g('p','Export')+'</nav></section></div>'
  return
 }
 const {tag,heading,head,insert,line,actions,sub}=panel52(w,j,(k,t,h)=>g(k,t,h?'gold28':''))
 ui.innerHTML='<div class="sky28 supper45 salt48 plate49 radio50 reach51 '+(w.talk?'spoken49':'quay48')+
  '"><header><div><label>'+tag+'</label><h2>'+heading+'</h2>'+(w.talk?'<div class="time39"><i></i></div>':'')+
  '</div><nav>'+head+'</nav></header>'+insert+'<footer><small>'+sub+'</small>'+(line?'<p>'+line+'</p>':'')+
  '<nav class="legs48">'+actions+'</nav></footer></div>'
 dial51(w,id=>document.getElementById(id))
}
function stepReach51(r,q,f,dt){
 const w=f.wren51,{b,p,a}=w,j=q.journey51
 j.keys=keys;j.bus=audioBus17;j.mute=s.mute15||document.hidden
 if(j.paused)dt=0
 const feet=walkTime52(w,j,dt)
 const l=j.line52=cue52(w)
 if(l&&j.voice!==l.at){
  j.voice=l.at;q.clock=0;play33(r,[l.actor,l.text])
 }
 const v=r.voice33
 j.speaking=!!v&&seconds36(r)<(v.clip?.[2]||6)
 j.mouth=v?.mouth;j.clock=q.clock
 q.coach48.step(w,j,dt,feet)
 const {near,signal,goal}=context52(w)
 const stamp=[stamp52(w,j),w.seated,w.talk,p.area,p.z>14,near,goal,signal,a.at,!!j.walk,b.dock,b.auto,w.to,j.paused].join('/')
 if(stamp!==j.stamp){j.stamp=stamp;hud28(r);save()}
 if(r.age>2.3){save();r.age=0}
 if(!j.paused)dial51(w,id=>document.getElementById(id))
}
function reachWorld51(r,q){
 const {a,hero}=q.actor,o=a.o,V=T.Vector3
 q.journey51={keys:{},pulse:0,clock:0,voice:'',stamp:'',walk:null,paused:false}
 const sounds=makeSignal52(),world=stage52({
  root:o,
  update(t,{pilot,dt,feet,boat,rudder}){
   hero.time=r.time
   pose22(a,feet>.001?feet>dt*3.7?'Run':'Walk':'Idle',dt,{combat:true})
   stepPilot35(hero,dt,feet)
   if(pilot){
    const joints=hero.avatar.look35.bones
    joints.spine_01.rotateX(.088);joints.neck.rotateX(-.042)
    for(const sign of [1,-1]){
     const hand=sign>0?'l':'r',angle=sign*1.287-rudder*.664
     const target=new V(2.692,2.51+.266*Math.cos(angle),.14-.266*Math.sin(angle)).applyMatrix4(boat.matrixWorld)
     const pole=new V(-.28,-1,-sign*.378).applyQuaternion(boat.quaternion)
     solve17(joints['upperarm_'+hand],joints['lowerarm_'+hand],joints['hand_'+hand],target,pole,1)
    }
    o.updateMatrixWorld(true)
   }
   a.shadow.position.copy(o.position);a.shadow.visible=o.visible&&!pilot
  },
  dispose(){r.stage38.sc.add(o,a.shadow);q.actor.hide()}
 })
 world.scene.add(a.shadow)
 return {sailing:true,scene:world.scene,
  step(w,j,dt,feet){
   world.c.aspect=r.c.aspect;world.step(w,j,dt,feet);sounds.step(j.bus,w,j,dt)
   const c=r.c
   c.position.copy(world.c.position);c.quaternion.copy(world.c.quaternion)
   c.fov=world.c.fov;c.near=world.c.near;c.far=world.c.far;c.updateProjectionMatrix();c.updateMatrixWorld(true)
   r.stage38.focus=world.c.userData.focus;r.stage38.exposure=w.talk?.974:.949
  },
  dispose(){sounds.dispose();world.dispose();q.journey51=null}
 }
}
