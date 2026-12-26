import * as T from 'three'
import {makeCanal51} from './canal51.js'
import {makeFerry51} from './ferry51.js'
import {makePier51,views51} from './pier51.js'
import {makeAces51} from './aces51.js'
import {makeEli51} from './eli51.js'
import {makeIris51} from './iris51.js'
import {deck51,passage51} from './walk51.mjs'
import {channel51} from './tide51.mjs'
import {line51} from './watch51.mjs'
import {context51} from './crossing51.mjs'
import {makeSound51} from './sound51.mjs'
export function stage51(performer=null){
 const scene=new T.Scene(),V=T.Vector3,c=new T.PerspectiveCamera(57,16/9,.083,2000)
 const ferry=makeFerry51(T),iris=makeIris51(T),canal=makeCanal51(),pier=makePier51(),noise=makeSound51()
 const aces=makeAces51(),eli=performer||makeEli51(T)
 const boat=ferry.root,o=eli.root
 const sky=new T.Color(0x263750),cold=new T.Color(0x455064),amber=new T.Color(0x5b4955)
 scene.background=sky;scene.fog=new T.FogExp2(sky,.0031)
 const dome=new T.HemisphereLight(0xb7d9ff,0x786a65,1.14)
 const sun=new T.DirectionalLight(0xf9cfa7,1.38)
 sun.position.set(-14,23,10)
 const key=new T.PointLight(0xffd2a2,1,5.4,1.72)
 const rim=new T.PointLight(0x79e9ff,1,5.1,1.75)
 const cab=new T.PointLight(0xffbd75,2.18,4.7,1.73)
 const beacon=new T.PointLight(0x9affdd,1,9)
 const flash=new T.PointLight(0xffebb3,1,14)
 cab.position.set(1.74,3.232,.55);flash.position.set(4.33,2.5,-.41)
 iris.root.position.set(-1.18,1.4,-.81)
 boat.add(iris.root,cab,flash)
 scene.add(boat,canal.root,pier.root,dome,sun,key,rim,beacon,o,aces.root)
 const own=[],keep=a=>(own.push(a),a)
 const low=keep(new T.SphereGeometry(.35,12,8)),bulb=keep(new T.MeshBasicMaterial({color:0xffffcc}))
 const signal=new T.Group()
 scene.add(signal)
 for(const x of [-.65,.65]){
  const l=new T.Mesh(low,bulb);l.position.x=x;signal.add(l)
 }
 const post=new T.Mesh(keep(new T.BoxGeometry(.13,4,.13)),keep(new T.MeshStandardMaterial({color:0x3a393f})))
 post.position.y=-1.94;signal.add(post)
 const beaconX=753,edge=channel51(beaconX)
 signal.position.set(beaconX,5,edge.z-edge.width+.25)
 beacon.position.copy(signal.position);beacon.position.z+=1
 const count=1950,data=new Float32Array(count*6),drops=keep(new T.BufferGeometry())
 drops.setAttribute('position',new T.BufferAttribute(data,3))
 const streak=keep(new T.LineBasicMaterial({color:0xb2d6ff,transparent:true,opacity:.19,depthWrite:false}))
 const curtain=new T.LineSegments(drops,streak)
 curtain.frustumCulled=false;scene.add(curtain)
 const rainSeed=new Float32Array(count*3)
 for(let i=0;i<rainSeed.length;i++)rainSeed[i]=((i*163.94347+i*i*.00141421)%21)-10.5
 function rain(w,t,shelter){
  const snow=w.weather===2,b=w.b
  curtain.visible=!shelter&&w.weather!==1&&w.weather!==4
  if(!curtain.visible)return
  const n=Math.round(count*(snow?.86:.21+.79*b.weather))
  const len=snow?.026:.098+b.weather*.206,wind=snow?.14:.32*b.weather
  const x=c.position.x,y=c.position.y,z=c.position.z
  streak.opacity=snow?.68:.17
  drops.setDrawRange(0,n*2)
  const wrap=v=>v-21*Math.floor((v+10.5)/21)
  for(let i=0;i<n;i++){
   const j=i*6,k=i*3,fall=t*(snow?.82:8.9)*(1+rainSeed[k]*.016)
   data[j]=x+wrap(rainSeed[k]-x+wind*fall)
   data[j+1]=y+wrap(rainSeed[k+1]-y-fall)
   data[j+2]=z+wrap(rainSeed[k+2]-z+.1*fall+Math.sin(i+t)*.15)
   data[j+3]=data[j]+wind*len;data[j+4]=data[j+1]-len;data[j+5]=data[j+2]+.1*len
  }
  drops.attributes.position.needsUpdate=true
 }
 const local=(x,y,z)=>new V(x,y,z).applyMatrix4(boat.matrixWorld)
 const aim=new V(),eye=new V(),mark=new V()
 const takes={meet:'rail',rain:'talk',cup:'talk',question:'listen',ticket:'offer',slip:'offer',protect:'listen',shame:'hush',
  radio:'point',walk:'rail',underway:'rail',water:'rail',secret:'rail',out:'rail',promise:'listen',waitBack:'talk',boat:'point',withdraw:'rail',court:'listen'}
 let closed=false,gate=1
 function step(w,q,dt,feet){
  const {b,p,a:story,talk,seated}=w,where=deck51(w),t=b.time
  const aboard=p.area==='boat',at=talk&&story.at,l=talk&&line51(story)
  const radioPortrait=talk&&story.place==='phone'&&l.actor===71&&at!=='extra'
  const close=talk&&story.place==='iris',inside=p.area==='west'&&p.z>14.34
  const onSet=aboard&&p.x>.24&&!talk
  const ink=w.weather===1?.59:w.weather===2?.33:w.weather===3?.14:.09
  scene.background.set(0x263750).lerp(cold,ink).lerp(amber,w.weather===4?.44:.085)
  scene.fog.color.copy(scene.background)
  scene.fog.density=w.weather===1?.0096:.0025+.0029*b.weather
  boat.position.set(b.x,b.heave,b.z)
  boat.rotation.set(b.roll,b.heading,b.pitch,'YZX')
  boat.updateMatrixWorld(true)
  gate=b.dock?Math.min(1,gate+dt*2.35):Math.max(0,gate-dt*3.6)
  ferry.update(t,{open:gate,speed:b.speed,steer:b.rudder,throttle:b.throttle,rain:b.weather,wind:b.weather})
  aces.update(w,q.clock,dt)
  pier.update(b,{chair:story.chair,light:!story.done||story.outcome!=='quiet',outcome:story.outcome},dt)
  const lit=t%4.2<.46||t%4.2>.74&&t%4.2<1.2
  bulb.color.setScalar(lit?6.4:.18);beacon.intensity=lit?32:.1
  flash.intensity=(b.lights?7.8:0)+q.pulse*86
  const active=l&&l.actor===71&&(q.speaking??(q.clock<Math.max(1.2,l.text.length*.062)))
  iris.root.visible=Math.abs(b.x-where.x)<42
  mark.set(where.x,where.y+1.57,where.z)
  if(iris.root.visible)iris.update(t,{speaking:!!active,mouth:active?q.mouth:null,emotion:l?.emotion||'work',
   gaze:radioPortrait||at==='water'||at==='secret'&&q.clock<1.53?'down':close?(at==='slip'?'hands':at==='out'?'sea':local(-1.45,3.045,.68)):aboard&&p.x<.3?mark:'sea',
   gesture:radioPortrait?'listen':close?takes[at]||(active?'talk':'rail'):'rail',amount:1})
  const {x,y,z,yaw}=where,sn=Math.sin(yaw),cs=Math.cos(yaw)
  o.position.set(x,y+.012,z)
  o.rotation.set(0,yaw+Math.PI,0)
  let show=false,fov=56
  if(close){
   const reverse=l.actor===68,offer=['ticket','slip','trust'].includes(at)
   aim.copy(iris.eyes());aim.y-=offer?.19:.065
   eye.copy(offer?local(-2.02,3.07,1.12):reverse?local(-.53,3.06,.989):local(-1.85,3.028,.98))
   if(at==='out'||at==='secret')eye.copy(local(-1.68,3.011,.75))
   fov=offer?41:reverse?36:at==='secret'?29:32
   eye.lerp(aim,.062*(1-Math.exp(-.42*q.clock)))
  }else if(radioPortrait){
   aim.copy(iris.eyes());aim.y-=.062;eye.copy(local(-.65,3.08,.81));fov=32
  }else if(talk&&views51[story.place]){
   const id=story.place==='phone'&&['extra','reopened','silent','key','grey','witness'].includes(at)?'bed':story.place
   const insert=['sleeve','witness','back'].includes(at)?'ace':['table','ace','loss','last','look'].includes(at)?'deal':
    ['button','fifth','check','lunch'].includes(at)?'swatch':null
   const off={wheels:'bed',still:'bed',ask:'clock',fix:'clock',offer:'bed',quietCost:'window',hand:'window',price:'locker',agree:'locker',open:'clock',leave:'locker',relief:'bed'}
   const view=insert?aces.views[insert]:views51[off[at]||id]
   eye.fromArray(view);aim.fromArray(view,3);fov=view[6]
   if(!insert)eye.lerp(aim,.10*(1-Math.exp(-.31*q.clock)))
  }else if(talk){
   eye.copy(story.place==='stern'?local(-3.7,3.12,1.12):new V(1.6,3.8,7.45))
   aim.copy(local(-1.1,2.87,-.7));fov=47
  }else if(seated){
   if(w.view===2){
    eye.copy(local(1.24,3.184,-.423));aim.copy(local(3.76,2.775,.29));fov=65
   }else if(w.view===1){
    eye.copy(local(2.16,3.014,.14));aim.copy(local(5.8,2.56,.14));fov=66
   }else{
    const shake=b.impact*Math.sin(47*t)
    eye.copy(local(-13.9,6.41+Math.abs(b.speed)*.046+.087*shake,4.02))
    aim.copy(local(5.42,2.13+.18*shake,-.31))
    fov=53+Math.abs(b.speed)*.25
   }
  }else{
   let d=0
   if(w.view!==1){
    if(!aboard&&p.z<9&&p.z>4.1)d=3.51
    else if(aboard&&p.x<.02&&Math.sin(p.yaw)<-.37)d=2.29
    else if(aboard&&p.z>.73&&Math.cos(p.yaw)>.66)d=2.18
    else for(let i=1;i<=24;i++){
     const dist=i*.102,dx=Math.sin(p.yaw)*dist,dz=Math.cos(p.yaw)*dist
     if(!passage51(w,p.x+dx,p.z+dz))break
     d=dist
    }
   }
   show=d>.66
   if(!show)d=0
   if(aboard&&p.x>.54&&Math.sin(p.yaw)<-.54&&show)d=Math.min(d,Math.max(.68,p.x-.74))
   const level=show?aboard?1.744:2.043:1.593
   eye.set(x+d*sn,y+level-d*Math.sin(w.pitch),z+d*cs)
   aim.set(x-2.2*sn,y+(show?1.32:1.53)+Math.tan(w.pitch)*2.2,z-2.2*cs)
   fov=show?57:70
  }
  if(seated){
   o.position.copy(local(2.236,1.4,.14))
   o.quaternion.copy(boat.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI/2))
   show=w.view!==1
  }
  o.visible=show
  eli.update(t,{pilot:seated,pace:dt>0?feet/dt:0,rudder:b.rudder,dt,feet,boat})
  c.userData.focus=close||radioPortrait?eye.distanceTo(aim):0
  c.position.copy(eye);c.lookAt(aim);c.fov=fov+Math.max(0,Math.min(16,(1.39-c.aspect)*26))
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
  if(seated&&w.view===0){
   key.position.copy(local(-6.69,3.26,.33));key.intensity=7.45
   rim.position.copy(local(-3.37,4.65,-1.59));rim.intensity=8.14
  }else if(close||radioPortrait){
   key.position.copy(local(-1.99,3.46,.134));key.intensity=2.77
   rim.position.copy(local(-.42,3.47,-1.25));rim.intensity=3.92
  }else{
   key.position.copy(talk?aim:mark).lerp(eye,.47)
   key.position.x-=.48;key.position.y+=.69
   key.intensity=talk?1.48:seated?.04:1.62
   rim.position.copy(mark);rim.position.x+=.94;rim.position.y+=1.07;rim.position.z-=.79
   rim.intensity=inside?.32:1.6
  }
  canal.update(b,c,dt)
  const shelter=inside||onSet&&(!seated||w.view!==0)
  rain(w,t,shelter)
  noise.step(q.bus,b,{on:!q.mute&&!q.paused,shelter,feet,inside,tone:q.pulse,
   ring:!talk&&context51(w).near==='phone',dt,listen:at==='water',voice:!!l&&(at!=='water'||!!active)})
 }
 function dispose(){
  if(closed)return
  closed=true;noise.dispose()
  for(const obj of [ferry,iris,pier,aces,canal,eli,...own])obj.dispose()
  scene.clear()
 }
 return {scene,c,step,dispose}
}
