import * as T from 'three'
import {makeCanal51} from './canal51.js'
import {makeFerry51,walkFerry51} from './ferry51.js'
import {makePier51,views51} from './pier51.js'
import {makeAces51} from './aces51.js'
import {makeEli51} from './eli51.js'
import {makeIris51} from './iris51.js'
import {passage52} from './walk52.mjs'
import {channel51} from './tide51.mjs'
import {line51} from './watch51.mjs'
import {context51} from './crossing51.mjs'
import {makeGallery52,props52,views52} from './gallery52.js'
import {makeEddie52} from './eddie52.js'
import {makeExchange52,firstExchange52} from './exchange52.js'
import {details52} from './details52.js'
import {testGlow52} from './signal52.mjs'
import {makeSound51} from './sound51.mjs'
import {deck53} from './pilot53.mjs'
import {makeOrchard53,floor53,views53,orchardProps53} from './orchard53.js'
import {makeGangway53} from './gangway53.js'
import {makeJune53} from './june53.js'

// A single shoulder-cam collision frame extends from Orchard onto the
// moving deck. The stern faces +X and the gate opens towards negative Z.
function support53(b,x,z){
 const u=b.x-x,v=b.z-z
 // The low bench outside Stock & Scion blocks feet, not a camera
 // above the backrest. Avoid dropping to first person at this turn.
 if(x>=1484.87&&x<1487.64&&z> -36.66&&z<= -35.92)return floor53(x,-36.87)
 if(v>=3.4-1e-9)return floor53(x,z)
 if(v<=1.59)return walkFerry51(u,v)?1.4+b.heave:null
 if(Math.abs(u+2.8)>.47)return null
 return 2.1-(.7-b.heave)*(3.4-v)/1.81
}
function covered53(x,z){
 return x>1478.75&&z< -38.76&&z> -42.99||
  z< -44.3&&x>1465.9||z< -48.88
}
export function stage53(performer=null){
 const scene=new T.Scene(),V=T.Vector3,c=new T.PerspectiveCamera(57,16/9,.083,2000)
 const ferry=makeFerry51(T),iris=makeIris51(T),canal=makeCanal51(),pier=makePier51(),noise=makeSound51()
 const aces=makeAces51(),eli=performer||makeEli51(T)
 const gallery=makeGallery52(pier.root),eddie=makeEddie52(T),board=makeExchange52(),details=details52()
 const orchard=makeOrchard53(),bridge=makeGangway53(T),june=makeJune53(T)
 const bench=orchardProps53.operator
 // Keep the V52 signal sequencer. Its old facade never enters the scene.
 const proxy=details.root.getObjectByName('Orchard Rise / glasshouse')
 const answers=proxy.getObjectByName('Orchard Rise / eleven answering windows')
 proxy.removeFromParent()
 scene.add(orchard.root,bridge.root,june.root)
 const shopLight=gallery.root.getObjectByName('Night flowers / walk-in shop').children.find(o=>o.isPointLight)
 const rest=firstExchange52(),op=props52.operator,panel=props52.panel
 board.root.position.copy(panel);eddie.root.position.copy(op)
 scene.add(gallery.root,eddie.root,board.root,details.root)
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
 // Eye, aim and vertical field of view. The clerk stays on the wire.
 const inserts={
  slip:[1494.119,3.959,19.919,1494.113,3.278,20.096,44],
  stem:[1493.923,3.742,19.457,1493.688,3.622,19.876,35],
  glass:[1493.975,3.523,19.286,1493.672,3.435,19.874,44],
  phone:[1494.352,3.665,19.215,1494.604,3.351,19.857,38],
  counter:[1494.727,3.921,18.514,1494.121,3.415,19.94,37],
  repeater:[1494.835,12.523,11.219,1494.109,12.275,9.877,34],
  windows:[1493.19,13.615,10.996,1474.864,23.946,-44.497,13.1],
  footprints:[1494.303,11.947,11.49,1493.918,10.931,10.944,43],
  carbon:[1494.275,12.146,9.149,1494.184,12.082,9.766,37],
  skyline:[1496.098,12.859,12.556,1493.475,12.387,9.28,55],
  aerial:[1495.662,12.479,11.802,1490.648,15.714,18.461,51],
  socket:[1494.473,8.145,17.979,1494.088,7.609,17.477,38],
  pencil:[1494.911,8.108,17.913,1494.602,7.538,17.566,36]
 }
 const shopCuts={slip:'slip',dated:'slip',dirt:'glass',stem:'stem',bulb:'stem',plant:'glass',keep:'counter',
  order:'slip',glass:'glass',counter:'counter',price:'counter',short:'glass',hand:'stem',choose:'slip',
  eighty:'slip',pocket:'glass',truth:'counter',sleep:'stem',lamps:'counter',lease:'counter'}
 const roofCuts={wind:'footprints',habit:'footprints',rooftest:'repeater',roofreply:'windows',birds:'windows',
  trees:'windows',motors:'aerial',wait:'aerial',paper:'carbon',carbon:'carbon',twin:'carbon',nopen:'windows',nights:'windows'}
 const gestures={wife:'ring',ring:'ring',marry:'ring',late:'ring',jack:'jack',draw:'jack',splice:'jack',
  pull:'jack',dial:'jack',key:'offer',lend:'offer',newkey:'offer',care:'offer',
  hush:'listen',trace:'listen',june:'listen',ask:'listen',nearby:'listen'}
 const monitor=new V(),officer=new V()
 const cut=(view,anchor)=>{
  eye.fromArray(view);aim.fromArray(view,3)
  if(anchor){eye.add(anchor);aim.add(anchor)}
  return view[6]
 }
 let closed=false,gate=1
 function step(w,q,dt,feet){
  const {b,p,a:story,talk,seated}=w,where=deck53(w),t=b.time
  const shore=p.area==='orchard',story53=shore&&talk
  const stop=story53&&w.orchard53?.place
  const story52=talk&&!story53&&w.x52?.at?w.x52:null,beat=story52?.at,place=story52?.place
  const clock=q.clock||0,desk=w.desk52||rest,site=p.area==='west'&&p.x>1477.58
  const aboard=p.area==='boat',at=talk&&!story52&&!story53&&story.at
  const l=story53?q.line53:story52?q.line52:talk&&line51(story)
  const cut53=story53&&(l?.shot||stop||'wide')
  const juneSpeaks=story53&&l?.actor===75
  const lift=site&&p.z<10.444
  const atPier=where.x>1420
  const panelBeat=place==='console',speaks=!!l&&(q.speaking??(clock<Math.max(1.2,(l.text?.length||0)*.062)))
  const bell=beat==='rooftest'?testGlow52(clock):0
  const actor=story52&&l?.actor===73
  const portrait=place==='eddie'||actor&&panelBeat&&beat!=='patch'
  const action=gestures[beat]||(actor?'talk':'desk')
  const task=place==='shop'?(shopCuts[beat]||'phone'):place==='roof'?(roofCuts[beat]||'skyline'):''
  gallery.update(t,w.lift52,{rain:b.weather},dt)
  board.root.visible=eddie.root.visible=atPier
  const outcome=w.x52?.done?w.x52.outcome:null
  details.update(t,bell,place==='shop',outcome,w.x52,beat,clock)
  orchard.root.visible=where.x>1030
  bridge.update(b)
  june.root.visible=atPier&&!!w.x52?.done
  if(orchard.root.visible){
   let lit=0
   while(lit<answers.count&&answers.instanceColor.array[lit*3]>1)lit++
   orchard.update(t,{rain:b.weather,wind:b.weather,outcome,lit})
  }
  if(atPier){
   board.update(t,desk,dt)
   if(shopLight)shopLight.intensity=outcome==='lease'?.17:5.41
  }
  const radioPortrait=talk&&!story52&&!story53&&story.place==='phone'&&l?.actor===71&&at!=='extra'
  const close=talk&&!story52&&!story53&&story.place==='iris'
  const inside=shore?covered53(p.x,p.z):site?lift||!p.level||p.level===1:p.area==='west'&&p.z>14.34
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
  flash.intensity=(b.lights?7.8:0)+(q.pulse||0)*86
  const active=l&&l.actor===71&&speaks
  iris.root.visible=Math.abs(b.x-where.x)<42
  mark.set(where.x,where.y+1.57,where.z)
  if(june.root.visible){
   const visiting=story53&&(Object.hasOwn(june.views,cut53)||stop==='graft')
   const holding=cut53==='cup'||cut53==='offer'
   const gesture=visiting?(l?.gesture||(holding?cut53:cut53==='work'?'work':juneSpeaks?'talk':'listen')):'rest'
   // Let her find the handleless cup first, then look up at Eli. Keep
   // the reaction shot alive even while the player's line is playing.
   const near=shore&&Math.hypot(p.x-bench.x,p.z-bench.z)<4.8
   const gaze=visiting?(l?.gaze||(cut53==='cups'||holding&&clock<.58?'cups':
    gesture==='work'&&clock<1.2?'hands':gesture==='point'?'trees':mark)):near?mark:'down'
   june.update(t,{gaze,gesture,dt,amount:1,speaking:juneSpeaks&&speaks,
    mouth:juneSpeaks&&speaks?q.mouth:null,emotion:juneSpeaks?l.emotion:visiting?'quiet':'work'})
  }
  if(atPier){
   monitor.set(panel.x,panel.y+1.36,panel.z+.2)
   officer.set(op.x-.173,op.y+1.623,op.z+1.417)
   const glance=portrait?
    (action==='jack'&&clock<1.37?'jack':action==='ring'&&clock<1.91?'hands':panelBeat?monitor:officer):
    panelBeat?'left':site&&p.level===1&&p.z>op.z&&Math.abs(p.x-op.x)<3.71?mark:'down'
   eddie.update(t,{speaking:!!actor&&speaks,mouth:actor&&speaks?q.mouth:null,
    gaze:glance,emotion:actor?l.emotion:portrait?'quiet':'work',
    gesture:portrait?action:panelBeat?'listen':'desk',amount:1})
  }
  if(iris.root.visible)iris.update(t,{speaking:!!active,mouth:active?q.mouth:null,emotion:l?.emotion||'work',
   gaze:radioPortrait||at==='water'||at==='secret'&&q.clock<1.53?'down':close?(at==='slip'?'hands':at==='out'?'sea':local(-1.45,3.045,.68)):aboard&&p.x<.3?mark:'sea',
   gesture:radioPortrait?'listen':close?takes[at]||(active?'talk':'rail'):'rail',amount:1})
  const {x,y,z,yaw}=where,sn=Math.sin(yaw),cs=Math.cos(yaw)
  o.position.set(x,y+.012,z)
  o.rotation.set(0,yaw+Math.PI,0)
  let show=false,fov=56
  let take=seated?'pilot':talk?'ward':'walk'
  if(story53){
   take=Object.hasOwn(june.views,cut53)||Object.hasOwn(views53,cut53)?cut53:'wide'
   fov=cut(june.views[take]||views53[take])
   // Camera travel stays on the visitor's side of the table, clear of
   // the task light and of June's forward reach on the offer.
   eye.lerp(aim,(take==='cups'?.011:.039)*(1-Math.exp(-.43*clock)))
  }else if(portrait){
   if(beat==='jack'||beat==='splice'){
    take='socket';fov=cut(inserts.socket)
   }else if(beat==='draw'){
    take='pencil';fov=cut(inserts.pencil)
   }else{
    // Keep both eyelines on the same side of the counter. Move the
    // frame down slightly when Eddie brings his hand above the desk.
    const hands=action==='ring'||action==='offer'||action==='jack'
    const listening=!actor,wide=hands||listening
    take=hands?'hands':listening?'reaction':'eddie'
    eddie.eyes(aim)
    aim.y-=hands?.211:listening?.116:.071
    aim.x-=hands?.055:listening?.087:.041
    eye.set(op.x+(hands?.302:listening?-.553:-.289),op.y+(hands?1.413:listening?1.647:1.599),op.z+(wide?1.574:1.107))
    fov=hands?37:listening?34:32
   }
   eye.lerp(aim,.067*(1-Math.exp(-.46*clock)))
  }else if(panelBeat){
   const focus=beat==='patch'?q.focus52:'line'
   const shot=focus==='line'?'patch':Object.hasOwn(board.views,focus)?focus:'wide'
   take='board / '+shot
   fov=cut(board.views[shot],panel)
   if(shot==='wide'&&c.aspect<1.38)eye.lerp(aim,-.19)
  }else if(story52){
   take=task||'entrance'
   fov=cut(inserts[task]||views52.entrance)
   eye.lerp(aim,(task==='slip'?.017:.059)*(1-Math.exp(-.34*clock)))
   if(place==='roof'&&task!=='carbon')eye.x+=.021*Math.sin(t*.56)
  }else if(close){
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
  }else if(shore||b.dock==='orchard'&&aboard&&p.z>.14&&Math.abs(p.x+2.8)<.56){
   // Clip to walkable headroom one shoulder-width before a wall. On
   // stairs, follow the slope independently of the player's look angle.
   let d=0,ground=y
   if(w.view!==1)for(let i=1;i<=37;i++){
    const r=i*.078,next=support53(b,x+sn*r,z+cs*r)
    if(next===null||Math.abs(next-ground)>.063)break
    d=r;ground=next
   }
   show=d>.59
   if(!show){d=0;ground=y}
   const ahead=support53(b,x-1.47*sn,z-1.47*cs)
   const slope=ahead===null?0:Math.max(-.82,Math.min(.82,ahead-y))
   const height=show?2.04-d*Math.sin(w.pitch)+Math.max(-.19,(ground-y)*.69):1.593
   eye.set(x+d*sn,Math.max(y+height,ground+1.27),z+d*cs)
   if(covered53(eye.x,eye.z)||inside)eye.y=Math.min(eye.y,ground+2.257)
   if(eye.z>b.z-1.59)eye.y=Math.min(eye.y,ground+1.809)
   aim.set(x-2.2*sn,y+(show?1.32:1.53)+Math.tan(w.pitch)*2.2+slope,z-2.2*cs)
   fov=show?57+13*Math.max(0,1.54-d):70
   take=aboard?'gangway':inside?z< -48.88?'watch':z< -44.3?'nursery':x<1483.48?'shelter':'store':
    z> -31.21&&x<1461.5?'orchard':z< -44.3?'landing':'stairs'
  }else{
   let d=0
   if(w.view!==1){
    if(!site&&!aboard&&p.z<9&&p.z>4.1)d=3.51
    else if(aboard&&p.x<.02&&Math.sin(p.yaw)<-.37)d=2.29
    else if(aboard&&p.z>.73&&Math.cos(p.yaw)>.66)d=2.18
    else for(let i=1;i<=24;i++){
     const dist=i*.102,dx=Math.sin(p.yaw)*dist,dz=Math.cos(p.yaw)*dist
     if(!passage52(w,p.x+dx,p.z+dz))break
     d=dist
    }
   }
   show=d>(site?.52:.66)
   if(!show)d=0
   if(aboard&&p.x>.54&&Math.sin(p.yaw)<-.54&&show)d=Math.min(d,Math.max(.68,p.x-.74))
   const level=show?aboard?1.744:2.043:1.593
   eye.set(x+d*sn,y+level-d*Math.sin(w.pitch),z+d*cs)
   aim.set(x-2.2*sn,y+(show?1.32:1.53)+Math.tan(w.pitch)*2.2,z-2.2*cs)
   fov=show?57:70
   if(site){
    // The camera follows the same moving floor as the player. Keep the
    // near plane below the door lintel, including when looking down.
    const throat=lift||Math.min(z,eye.z)<10.62
    const top=throat?2.247:x<1483.46?2.504:3.385
    eye.y=Math.min(eye.y,y+top)
    if(show&&d<1.41){
     const k=(1.41-d)/.89
     fov+=k*17
     const shift=.295*k
     if(passage52(w,eye.x+cs*shift,eye.z-sn*shift)){eye.x+=cs*shift;eye.z-=sn*shift}
    }
    take=lift?'car':p.level===2?'aerial':p.level===1?'exchange':x<1483?'bridge':'flowers'
   }
  }
  if(seated){
   o.position.copy(local(2.236,1.4,.14))
   o.quaternion.copy(boat.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI/2))
   show=w.view!==1
  }
  o.visible=show
  eli.update(t,{pilot:seated,pace:dt>0?feet/dt:0,rudder:b.rudder,dt,feet,boat})
  c.userData.shot=take
  c.userData.focus=story53||portrait||close||radioPortrait?eye.distanceTo(aim):0
  c.position.copy(eye);c.lookAt(aim);c.fov=fov+Math.max(0,Math.min(16,(1.39-c.aspect)*26))
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
  key.color.set(0xffd2a2);rim.color.set(0x79e9ff)
  if(story53&&Object.hasOwn(june.views,take)){
   key.position.set(bench.x-.807,bench.y+1.973,bench.z+.524)
   key.color.set(0xffdfba);key.intensity=1.154
   rim.position.set(bench.x+.329,bench.y+1.784,bench.z-.541)
   rim.color.set(0x83dbec);rim.intensity=1.517
  }else if(story53){
   key.position.copy(eye).lerp(aim,.51);key.position.y+=.83
   key.intensity=take==='graft'?.36:1.47
   rim.position.copy(aim);rim.position.x+=.67;rim.position.y+=.73;rim.intensity=.57
  }else if(portrait){
   key.position.set(op.x-.712,op.y+1.992,op.z+.894)
   key.intensity=1.385;key.color.set(0xffdbbd)
   rim.position.set(op.x+.493,op.y+1.833,op.z-.351);rim.intensity=1.78
  }else if(panelBeat){
   key.position.set(panel.x+.47,panel.y+1.82,panel.z+.995);key.intensity=1.141
   rim.position.set(panel.x-.794,panel.y+1.613,panel.z+.668);rim.intensity=.772
  }else if(place==='shop'){
   key.position.set(1494.653,4.31,19.577);key.intensity=.358
   rim.position.set(1493.611,3.925,20.478);rim.intensity=.788
  }else if(place==='roof'){
   key.position.set(1494.784,13.32,10.962);key.intensity=.983
   rim.position.set(1493.401,13.64,9.113);rim.intensity=1.77
   if(task==='footprints'){
    key.position.set(1494.02,11.75,11.272);key.intensity=.61
   }
   if(task==='aerial'){
    key.position.set(1491.463,16.378,16.21);key.intensity=7.1
   }
  }else if(seated&&w.view===0){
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
  const shelter=inside||shore&&covered53(eye.x,eye.z)||onSet&&(!seated||w.view!==0)
  rain(w,t,shelter)
  noise.step(q.bus,b,{on:!q.mute&&!q.paused,shelter,feet,inside,tone:q.pulse,
   ring:!talk&&!site&&!shore&&context51(w).near==='phone',dt,listen:at==='water',voice:!!l&&(at!=='water'||!!active)})
 }
 function dispose(){
  if(closed)return
  closed=true;noise.dispose()
  for(const obj of [orchard,bridge,june,gallery,eddie,board,details,ferry,iris,pier,aces,canal,eli,...own])obj.dispose()
  scene.clear()
 }
 return {scene,c,step,dispose}
}
