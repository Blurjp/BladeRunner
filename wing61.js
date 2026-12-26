import * as T from 'three'
import {makeWalker61} from './walker61.js'
import {gate61,cabin61,passage61} from './bridge61.mjs'
import {makeTender61} from './tender61.js'
import {makePassengers61} from './passengers61.js'
import {status61} from './windows61.mjs'
import {airPose61,approachTime61,secured61,tread61} from './bridge61.mjs'
import {deck53} from './pilot53.mjs'
import {expression58} from './speech58.mjs'

const sat=x=>Math.max(0,Math.min(1,x))
const vec=(a,x,y,z)=>[a.x+x*Math.cos(a.heading)+z*Math.sin(a.heading),y+(a.y||0),a.z+z*Math.cos(a.heading)-x*Math.sin(a.heading)]
const shot=(place,v)=>[...vec(place,...v.slice(0,3)),...vec(place,...v.slice(3,6)),v[6]]
function walk(w){
 const {p,b}=w,feet=deck53(w),sn=Math.sin(feet.yaw),cs=Math.cos(feet.yaw)
 const ramp=p.z<6.6
 const range=ramp?2.29:1.44
 let d=0
 if(w.view!==1){
  for(let i=.09;i<=range;i+=.05){
   const x=p.x+i*Math.sin(p.yaw),z=p.z+i*Math.cos(p.yaw)
   if(z>6.25&&!tread61(w,x,z))break
   if(z<6.25&&z>1.59&&Math.abs(x+2.8)>.61)break
   if(z<1.59&&x> -2.1)break
   d=i
  }
 }
 const show=d>.73
 if(!show)d=0
 const y=feet.y+(show?1.846:1.56)
 const view=[feet.x+sn*d,y+Math.min(.19,Math.max(-.24,-d*Math.sin(w.pitch))),feet.z+cs*d,
  feet.x-1.65*sn,feet.y+(show?1.16:1.56)+1.65*Math.tan(w.pitch),feet.z-1.65*cs,show?65:76]
 // Frame the hatch while coming up the stairs. The camera remains
 // over the same rising tread as the leading foot.
 if(ramp&&show&&d>1&&p.z<5.65&&Math.abs(cs)>.8){
  view[1]+=Math.min(.12,(p.z-1.8)*.057)
  view[4]+=.33*Math.sign(cs)
 }
 return {name:ramp?'Nightjar / gangway':'Nightjar / aisle',view,showEli:show}
}

// Four rotor motors share the scene's audio bus. The release click has a
// damped metal tail. The filters shut as the camera moves into the cabin.
function motors(bus){
 const {ctx:c,master}=bus,level=c.createGain(),filter=c.createBiquadFilter(),rotors=[]
 level.gain.value=0;filter.frequency.value=500
 filter.connect(level);level.connect(master)
 for(const f of [39.1,42.5,78.9,83.1]){
  const o=c.createOscillator()
  o.type='sawtooth';o.frequency.value=f;o.connect(filter);o.start()
  rotors.push([o,f])
 }
 function strike(good){
  const t=c.currentTime
  for(const [f,at] of good?[[874,0],[1743,.052],[279,.076]]:[[153,0],[127,.125]]){
   const o=c.createOscillator(),g=c.createGain()
   o.type='triangle';o.frequency.value=f;g.gain.value=.00001
   g.gain.setTargetAtTime(.056,t+at,.003);g.gain.setTargetAtTime(.00001,t+at+.015,.032)
   o.connect(g);g.connect(master);o.onended=()=>{o.disconnect();g.disconnect()}
   o.start(t+at);o.stop(t+at+.27)
  }
 }
 return {
  step(w,q){
   const v=w.link61?.t||0,amount=sat(v/10),inside=w.p.z>6.32
   const t=c.currentTime
   level.gain.setTargetAtTime(q.mute||q.paused?0:amount*(inside?.013:.024)*(w.talk?.47:1),t,.083)
   filter.frequency.setTargetAtTime(inside?149:470+amount*220,t,.12)
   for(const [o,f] of rotors)o.frequency.setTargetAtTime(f*(1.41-.47*amount+.011*Math.sin(.9*w.b.time+f)),t,.075)
   if(!q.mute&&q.catch61)strike(q.catch61==='lock')
  },
  dispose(){
   for(const [o] of rotors){o.stop();o.disconnect()}
   level.disconnect();filter.disconnect()
  }
 }
}
export function wing61(root){
 let ship,people,passenger,lights,bus,sound,log,n,arc,view,lit=false
 const speech=expression58()
 function cross(w,who,clock){
  if(!passenger){
   if(!who)return
   passenger=makeWalker61();root.add(passenger.root)
  }
  const b=w.b,distance=clock*1.16
  passenger.step(who,distance<8.72?1.16:0,b.time,w.windows61?.log.includes('stew')?'stew':'bag')
  if(!who)return
  const a=airPose61(b,approachTime61)
  const points=[[-4.54,who==='graham'?7.13:8.77],[-3.81,7.92],[-2.8,7.91],[-2.8,1.59],[-3.66,.64]]
  let run=distance,x,z,yaw
  for(let i=1;i<points.length;i++){
   const [u,v]=points[i-1],[r,s]=points[i],dx=r-u,dz=s-v,l=Math.hypot(dx,dz)
   if(run>l&&i<points.length-1){run-=l;continue}
   x=u+dx*sat(run/l);z=v+dz*sat(run/l);yaw=b.heading+Math.atan2(dx,dz)
   break
  }
  const foot=z<=1.59?gate61(b,x,z):z<=6.37?passage61(b,a,x,z):cabin61(a,z-7.95,-x-2.8)
  if(!foot){passenger.root.visible=false;return}
  passenger.root.position.copy(foot)
  passenger.root.rotation.y=distance>9.55?b.heading+1.68:yaw
  if(!Number.isFinite(clock))return
  // Follow the passenger from the open port side of the tender. The
  // last step lands on the heaving deck and remains visible from Wren.
  const angle=sat((distance-1.65)/3.1)
  const eye=vec(b,-6.63-angle*1.42,5.18,4.54-angle*2.05)
  if(distance<2.25)return {name:'Nightjar / leaving',view:shot(a,[-1.16,2.139,-.34,.03,1.623,1.349,56])}
  return {name:'Nightjar / passenger',view:[...eye,foot.x,foot.y+.99,foot.z,46]}
 }
 function step(t,w,q,dt,aspect){
  lit=false;view=null
  const b=w.b,link=w.link61
  if(bus!==q.bus){sound?.dispose();sound=null;bus=q.bus}
  if(bus?.ctx?.state==='running'&&link?.t>0&&!q.mute&&!q.paused)sound??=motors(bus)
  sound?.step(w,q);q.catch61=''
  if(log!==w.windows61||n!==log?.log.length){
   log=w.windows61;n=log?.log.length;arc=log?status61(w):null
  }
  const line=w.inWindows61?q.line52:null
  const who=line?.crossing||(arc?.visitor&&(link||arc.done&&!b.dock)?arc.visitor:null)
  const crossing=cross(w,who,line?.crossing?q.clock:Infinity)
  if(!link?.t){
   if(ship)ship.root.visible=false
   if(sound){sound.dispose();sound=null}
   return
  }
  if(!ship){
   ship=makeTender61();people=makePassengers61()
   ship.cabin.add(people.root);root.add(ship.root)
   // Three glass pips above the push plate use the same irreversible
   // catch count as the release chair. An error never darkens a set lamp.
   const switchBody=people.root.getObjectByName('Amber release')
   if(switchBody){
    lights=[]
    for(let i=0;i<3;i++){
     const lens=new T.Mesh(new T.SphereGeometry(2.85,10,8),new T.MeshBasicMaterial({color:0x1e150c}))
     lens.name='Window repeater '+(i+1);lens.position.set((i-1)*11,34,20.3)
     lens.scale.z=.73;switchBody.add(lens);lights.push(lens)
    }
   }
  }
  ship.root.visible=true
  ship.step(b,link.t,w.weather)
  people.step(t,line,who,speech(line,t),dt)
  lights?.forEach((light,i)=>{
   const count=arc?.catches||0
   light.material.color.setHex(i<count?0xffb653:0x130f0c).multiplyScalar(i<count?2.87:1)
  })
  if(crossing)return crossing
  const a=airPose61(b,link.t)
  if(!secured61(w)){
   const u=sat((link.t-7.6)/5.1),v=u*u*(3-2*u)
   const eye=vec(b,-8-6*v,4.7+.9*v,.215+8.185*v)
   const aim=vec(b,-2.25,2.95,5.18)
   for(let i=0;i<3;i++)aim[i]=v*aim[i]+(1-v)*[a.x,a.y+1.6,a.z][i]
   return {name:'Nightjar / approach',showEli:true,view:[...eye,...aim,47+7*v]}
  }
  if(line){
   if(['iris','back'].includes(line.place))return
   const which=line.shot
   const local=which==='chair'?[.55,2.05,-.43,0,1.84,-3.13,55]:people.view(which,aspect)
   if(which==='gate'||!local)return {name:'Nightjar / threshold',view:shot(b,[7.6,10.1,1.58,-2.46,3.35,5.44,55])}
   view=shot(a,local);lit=true
   return {name:'Nightjar / '+which,view,move:.012}
  }
  if(!w.seated&&w.p.z>1.1)return walk(w)
  if(!w.seated&&w.view!==1&&w.p.x< -2.28&&w.p.x> -3.28&&w.p.z>.48&&!q.walk)
   return {name:'Nightjar / open gate',showEli:true,view:shot(b,[-2.8,3.37,-1.43,-2.8,3.2,6.22,58])}
 }
 function light(w,q,key,rim){
  if(!lit||!view)return false
  key.position.fromArray(view);key.position.y+=.26;key.position.x-=.33
  key.color.set(0xffdcc0);key.intensity=.88
  rim.position.fromArray(view,3);rim.position.y+=.47;rim.position.x+=.39
  rim.color.set(0x81d8ff);rim.intensity=.48
  return true
 }
 return {step,light,dispose(){sound?.dispose();lights?.forEach(l=>{l.geometry.dispose();l.material.dispose()});passenger?.dispose();people?.dispose();ship?.dispose()}}
}
