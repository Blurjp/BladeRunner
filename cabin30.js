// The courier uses the same carriage coordinates as Eli. Its pulse is aimed
// at the player's lateral position when fired, giving time to sidestep.
function startRush30(r){
 const a=r.rail,q=a.q,dir=q.z>21?-1:1
 a.info=-1;a.pace=1
 a.chase={dir,z:q.z+dir*7.6,life:3,armor:3,clock:0,shot:1.75,lock:0,bolt:null,flash:0,leg:q.leg}
 q.yaw=dir>0?Math.PI:0;r.tilt=0;r.zoom=1
}
function rushInfo30(a){
 const u=a.chase
 return 'Drone '+u.life+'/3    ·    Shield '+u.armor+'/3    ·    '+Math.ceil(Math.abs(u.z-a.q.z))+' m    /    '+(u.lock>0?'Charging':Math.abs(u.z-a.q.z)<6?'Pulse now':'Close the gap')
}
function pulse30(r){
 const a=r.rail,u=a.chase
 if(!u||u.lock>0)return
 u.lock=.72;u.flash=.22;a.sound.hit()
 if(Math.hypot(u.z-a.q.z,a.q.x)<6&&Math.sign(u.z-a.q.z)===u.dir){
  u.life--
  if(!u.life)return endRush30(r,true)
  u.z+=u.dir*2.1
 }
}
function endRush30(r,won,msg){
 const a=r.rail
 if(won){a.book.cleared|=1<<a.chase.leg;save()}
 a.chase=null;hud28(r);r.hit=0
 tip(won?'Courier intercepted   /   '+bitCount28(a.book.cleared)+' of 3 routes secured':(msg||'Pursuit ended')+'   ·   K to retry')
}
function rushTick30(r,dt){
 const a=r.rail,q=a.q,u=a.chase
 u.clock+=dt;u.lock=Math.max(0,u.lock-dt);u.flash=Math.max(0,u.flash-dt)
 u.z+=u.dir*dt*(u.flash?1:2.35+.45*Math.sin(u.clock*2.6))
 if(q.x>1.8||u.z< -6||u.z>48||u.dir*(u.z-q.z)<-.45)return endRush30(r,false,'Courier escaped')
 if((u.shot-=dt)<0&&!u.bolt){
  u.bolt={x:q.x,z:u.z,age:0}
  u.shot=1.68
 }
 r.hit=Math.max(0,r.hit-dt*2.4)
 if(u.bolt){
  const f=u.bolt;f.age+=dt
  if(f.age>.39)f.z-=dt*u.dir*5.7
  if(u.dir*(f.z-q.z)<.2){
   if(Math.abs(f.x-q.x)<.32){r.hit=.64;u.armor--;a.sound.hit()}
   u.bolt=null
   if(!u.armor)return endRush30(r,false,'Shield down')
  }
 }
}
function wheels30(){
 if(!audioBus17)return {step(){},hit(){},stop(){}}
 const {ctx,master}=audioBus17,n=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),v=n.getChannelData(0)
 for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
 const noise=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),motor=ctx.createOscillator(),amp=ctx.createGain()
 noise.buffer=n;noise.loop=true;noise.connect(f);f.connect(g);g.connect(master)
 motor.type='triangle';motor.connect(amp);amp.connect(master)
 g.gain.value=amp.gain.value=0;noise.start();motor.start()
 let state=-1,beat=0
 function cue(freq=.28,gain=.17){
  if(s.mute15||document.hidden)return
  let src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),out=ctx.createGain()
  src.buffer=n;filter.type='bandpass';filter.frequency.value=freq*2000
  out.gain.setValueAtTime(gain,ctx.currentTime);out.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.38)
  src.connect(filter);filter.connect(out);out.connect(master);src.start();src.stop(ctx.currentTime+.4)
  src.onended=()=>{src.disconnect();filter.disconnect();out.disconnect()}
 }
 return {step(speed,t,mute){
  const u=ctx.currentTime,h=t<1.7?0:t<14?1:t<16?2:3
  if(!mute&&h!==state&&(h===2||h===0))cue(.85,.24)
  if(!mute&&speed>2&&beat<u){cue(.055,.15);beat=u+9/speed}
  state=h;f.frequency.setTargetAtTime(180+speed*14,u,.19)
  g.gain.setTargetAtTime(mute?0:.054+speed*.006,u,.14)
  amp.gain.setTargetAtTime(mute?0:.0014*speed,u,.12)
  motor.frequency.setTargetAtTime(43+3.3*speed,u,.12)
 },hit(){cue(.41,.33)},stop(){noise.stop();motor.stop();g.disconnect();amp.disconnect()}}
}
function cabinSky30(a){
 const sc=a.sc,own=a.own
 sc.fog=new T.FogExp2(0x536e83,.0048)
 const sky=new T.Mesh(own(new T.SphereGeometry(830,32,14)),own(new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{up:{value:new T.Color()},low:{value:new T.Color()},sun:{value:new T.Color()}},
   vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 up,low,sun;varying vec3 d;void main(){vec3 dir=normalize(d); float v=pow(max(0.,dot(dir,normalize(vec3(.9,.27,-.92)))),10.); gl_FragColor=vec4(mix(low,up,smoothstep(.0,.76,dir.y))+sun*(v*.32+pow(v,85.)*1.6),1.);}'
 })))
 const hemi=new T.HemisphereLight(0xb4cddb,0x655046,1),key=new T.DirectionalLight(0xffdcac,1),fill=new T.DirectionalLight(0xbaddef,.63)
 key.position.set(12,14,-9);fill.position.set(-9,3,4);sc.add(hemi,key,fill,sky)
 for(let j=0;j<4;j++){
  const lamp=new T.PointLight(j%2?0xffd3a5:0xffdfb2,3.6,6,1.5)
  lamp.position.set(.27,2.22,14*j+.31);sc.add(lamp)
 }
 const street=new T.PointLight(0xffd5a2,6,9,1.4);street.position.set(4.8,2.8,14);sc.add(street)
 const strip=new T.PointLight(0x5addff,3,7,1.6);sc.add(strip)
 const rain=new Float32Array(2600*6)
 for(let i=0;i<rain.length;i+=6){
  let x=(Math.random()>.5?-1:1)*(2.5+Math.random()*23),y=Math.random()*20-10,z=Math.random()*90-24
  rain.set([x,y,z,x+.029,y-.55,z+.38],i)
 }
 const geo=own(new T.BufferGeometry())
 geo.setAttribute('position',new T.BufferAttribute(rain,3))
 const drops=new T.LineSegments(geo,own(new T.LineBasicMaterial({color:0xb0cde4,transparent:true,opacity:.21,depthWrite:false})))
 sc.add(drops)
 let old=-1
 return {step(dt,i,time){
  if(old!==i){
   old=i
   let w=weather28(i),u=sky.material.uniforms
   sc.fog.color.setHex(w.haze);u.low.value.setHex(w.haze);u.up.value.setHex(w.high);u.sun.value.setHex(w.sun)
   key.color.setHex(w.sun);key.intensity=[1.47,.68,1.72][i];hemi.intensity=[1,.79,1.09][i]
  }
  drops.visible=i===1;drops.position.y=-((time*9)%5);drops.position.z=(time*a.profile.speed)%10
  strip.position.set(-1.59,1.87,a.q.z+1.52)
  strip.intensity=1.32+.82*Math.sin(.49*a.profile.distance)+.15*Math.sin(3*time)
  street.position.z=14+a.profile.distance-(a.profile.distance>360?720:0)
 }}
}
function details30(r,a){
 const own=a.own,sc=a.sc
 const cube=own(new T.BoxGeometry()),ball=own(new T.SphereGeometry(.5,12,9)),tube=own(new T.CylinderGeometry(.46,.36,1,24))
 const paint=new Map()
 function add(o,g,c,x,y,z,w,h,d,l=0){
  const k=c+'_'+l
  if(!paint.has(k))paint.set(k,own(l?new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(l)}):new T.MeshStandardMaterial({color:c,metalness:.42,roughness:.35})))
  const m=new T.Mesh(g,paint.get(k));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 const ink=0x18202b,brass=0xd58e37,ice=0x9ceeff,red=0xff391c
 const box=(...x)=>add(sc,cube,...x),round=(...x)=>add(sc,tube,...x)
 const indicators=[]
 for(let i=0;i<4;i++){
  const z=14*i+.74
  box(0x364355,-1.48,.923,z,.42,.054,.61)
  box(brass,-1.27,.942,z,.013,.013,.61)
  box(ink,-1.62,.726,z,.12,.4,.22)
  indicators.push(box(ice,-1.26,.92,z,.017,.014,.19,1.53))
  if(i===0){
   round(0xf57926,-1.37,1.037,z,.149,.177,.15)
   round(0xffe8be,-1.37,1.122,z,.16,.014,.16)
   round(0x31160d,-1.37,1.13,z,.128,.004,.128)
   round(0xffd48e,-1.37,1.03,z,.152,.028,.152)
   const curl=own(new T.TorusGeometry(.031,.006,6,19,4.3))
   add(sc,curl,0xff8d22,-1.37,1.14,z,1,1,1).rotation.x=.85
   for(let j=0;j<18;j++)box(ink,-1.306,1.088,z-.032+j*.0036,.003,.005+.009*seed28(i,j,44),.002)
  }else if(i===1){
   box(ink,-1.38,1.08,z,.074,.26,.167)
   box(0xc3d1ce,-1.338,1.11,z,.016,.081,.132)
   for(let j=0;j<19;j++)box(0x143c53,-1.327,1.11,z-.055+j*.006,.008,.047*Math.abs(Math.sin(j*.55))+.002,.003)
   for(let k=-1;k<=1;k++)box(k===0?red:0x9aa0af,-1.33,1.02,z+.043*k,.013,.046,.031,k===0?2:0)
   add(sc,ball,red,-1.34,1.18,z,.017,.016,.017,4)
   for(let k=-1;k<=1;k++)round(0xb7aba0,-1.38,1.222,z+.044*k,.031,.024,.031)
  }else if(i===2){
   box(0x205eb3,-1.354,1.04,z,.034,.18,.296)
   box(0xffe5b5,-1.333,1.059,z,.009,.1,.244)
   for(let k of [-1,1]){
    round(ink,-1.321,1.048,z+.057*k,.057,.021,.057).rotation.z=Math.PI/2
    round(0xe3ded8,-1.307,1.048,z+.057*k,.026,.021,.026).rotation.z=Math.PI/2
   }
   box(0x386194,-1.324,1.094,z,.007,.006,.196)
  }else{
   box(ink,-1.44,1.09,z,.07,.26,.34)
   box(brass,-1.39,1.063,z+.02,.029,.029,.18)
   add(sc,own(new T.TorusGeometry(.039,.012,10,24)),brass,-1.39,1.063,z-.088,1,1,1).rotation.y=1.57
   for(let k=0;k<3;k++)box(brass,-1.39,1.04,z+.054+k*.023,.026,.05+.01*(k%2),.013)
  }
  const rig=r.people29.rigFor(radio30.actors[i],-1)
  a.rigs.push(rig);let p=rig.actor
  sc.add(p.o,p.shadow);p.o.position.set(-1.08,.022,z-1.54);p.o.rotation.y=1.45
  p.shadow.position.set(-1.08,.018,z-1.54)
  rig.cloth=tailor(p.skin,donor19(p.id))
 }
 const drone=new T.Group();sc.add(drone)
 add(drone,ball,ink,0,0,0,.36,.24,.39)
 add(drone,cube,brass,0,.066,0,.34,.078,.34)
 for(let j of [-1,1]){
  add(drone,ball,red,0,0,.188*j,.081,.082,.053,4)
  add(drone,own(new T.TorusGeometry(.129,.022,8,24)),ice,.235*j,.02,0,1,1,1,1.9).rotation.x=Math.PI/2
 }
 const shot=add(sc,ball,red,0,0,0,.18,.18,.41,5)
 const flash=new T.PointLight(0x5bdcff,0,5,1.6);sc.add(flash)
 return {step(dt,t){
  let q=a.q,d=a.dialog
  if(d){d.time+=dt;d.mouth=d.clip?mouth19(d.clip,d.fallback?d.time:r.sound29.currentTime):silent}
  for(let i=0;i<4;i++){
   const rig=a.rigs[i],p=rig.actor,o=p.o,x=o.position.x,z=o.position.z
   const voice=d?.id===i,near=Math.hypot(q.x-x,q.z-z)<4
   const id=voice?d.mouth:silent
   if(!near&&!voice&&!rig.talking&&rig.cool>0){rig.cool-=dt;continue}
   rig.cool=.17
   o.rotation.y+=turn17((near?Math.atan2(q.x-x,q.z-z):1.42)-o.rotation.y)*(1-Math.exp(-dt*6))
   pose22(p,voice?'Talk':'Idle',dt,{offset:i*2.61,virtual:{x,z},look:near?{x:q.x,y:1.56,z:q.z}:null,speech:id.open})
   if(voice||rig.talking)rig.cloth(dt,o.rotation.y,0,id)
   rig.talking=voice
   p.skin.morphTargetInfluences[p.skin.morphTargetDictionary.JawOpen]=id.open*.92
   rig.speech.value.set(id.open,id.close,id.wide,id.round)
   indicators[i].visible=!(a.book.found>>i&1)||leads30(a.book).includes(i)
  }
  let u=a.chase
  drone.visible=!!u;shot.visible=!!u?.bolt;flash.intensity=u?u.flash*48:0
  if(u){
   drone.position.set(.29*Math.sin(t*3.83),1.42+.12*Math.cos(t*4.4),u.z)
   drone.rotation.z=.15*Math.sin(t*3.83)
   if(u.bolt)shot.position.set(u.bolt.x,1.18,u.bolt.z)
   flash.position.set(q.x,1.45,q.z+u.dir*.67)
  }
 }}
}
