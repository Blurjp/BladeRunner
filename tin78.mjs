import * as T from 'three'

// Two transport tins, each with a brass plunger, sprung latch and a bell.
// Local +Z faces the visitor. The tray hinge opens away from the camera.
export function makeTins78(){
 const root=new T.Group(),resources=new Set(),paint=new Map()
 const enamel=0xdabf8a,marine=0x22647a,lacquer=0x813324,brass=0xc48a42,
  steel=0xb4aea6,ink=0x1d2426,rubber=0x111619,cream=0xf1dfb9,patina=0x376763
 function finish(color){
  if(!paint.has(color)){
   const metal=[brass,steel,patina].includes(color)
   const m=new T.MeshStandardMaterial({color,metalness:metal?.71:.095,roughness:metal?.35:.47})
   paint.set(color,m);resources.add(m)
  }
  return paint.get(color)
 }
 function part(parent,o,x,y,z,name){
  o.position.set(x,y,z);o.name=name||'Enamel tin';parent.add(o);return o
 }
 function draw(parent,shape,m,x,y,z,name){
  resources.add(shape)
  const o=part(parent,new T.Mesh(shape,typeof m==='number'?finish(m):m),x,y,z,name)
  o.castShadow=o.receiveShadow=true
  return o
 }
 function block(p,m,x,y,z,w,h,d,name){
  return draw(p,new T.BoxGeometry(w,h,d),m,x,y,z,name)
 }
 function disc(p,m,x,y,z,r,h,name){
  return draw(p,new T.CylinderGeometry(r,r,h,32),m,x,y,z,name)
 }
 function rim(p,m,x,y,z,r,g){
  const o=draw(p,new T.TorusGeometry(r,g,7,40),m,x,y,z)
  o.rotation.x=Math.PI/2;return o
 }
 function station(up){
  const set=part(root,new T.Group(),up?14.73:-71.13,up?14.658:1.156,up?14.16:-16.69,up?'Exchange / cream tin':'Low Tide / blue tin')
  const hue=up?enamel:marine
  const box=(...a)=>block(set,...a)
  box(rubber,0,.006,0,.282,.012,.191)
  box(steel,0,.014,0,.287,.007,.192)
  box(ink,0,.018,0,.273,.006,.18)
  for(const sign of [-1,1]){
   box(hue,0,.065,.094*sign,.284,.1,.009)
   box(hue,.14*sign,.065,0,.009,.1,.181)
   for(const y of [.024,.103]){
    box(steel,0,y,.099*sign,.29,.004,.004)
    box(steel,.144*sign,y,0,.004,.004,.195)
   }
   box(brass,.14*sign,.067,.013,.016,.019,.029)
   box(ink,.12*sign,.066,.1,.004,.065,.002)
   disc(set,steel,.119*sign,.087,.102,.004,.004).rotation.x=Math.PI/2
  }
  box(cream,-.056,.066,.099,.085,.043,.002)
  for(let j=-2;j<4;j++)box(j===-2?lacquer:ink,-.058+.001*j,.07-.005*j,.1003,.041+j*.004,.0017,.001)
  // Front acoustic grille and service lamp.
  const lampMat=new T.MeshStandardMaterial({color:0xffce83,emissive:0xff8c25,emissiveIntensity:.015})
  resources.add(lampMat)
  box(ink,.048,.065,.1,.106,.057,.005)
  for(let j=0;j<10;j++)box(patina,.012+.006*j,.066,.104,.002,.043,.002)
  const lamp=disc(set,lampMat,.086,.066,.105,.01,.004,'Service / lamp')
  lamp.rotation.x=Math.PI/2
  const packets=part(set,new T.Group(),0,.069,0,'Wafer sleeves')
  const tubs=part(set,new T.Group(),0,.056,0,'Six ices')
  for(const s of [-1,1])for(let j=-1;j<=1;j++){
   const x=.085*j,z=.04*s
   const carton=part(packets,new T.Group(),x,.003*j,z,'Wax paper')
   carton.rotation.y=.044*s*j
   block(carton,cream,0,0,0,.077,.003,.068)
   for(let i=-1;i<=1;i++)block(carton,s===1?marine:lacquer,.018*i,.002,0,.006,.001,.067)
   block(carton,brass,0,.003,-.024,.078,.001,.007)
   disc(tubs,cream,x,0,z,.036,.064)
   disc(tubs,0xe2ac39,x,.033,z,.033,.003)
  }
  const paper=part(set,new T.Group(),0,.102,0,'Terminus tickets')
  for(const sign of up?[1]:[-1,1]){
   const stub=part(paper,new T.Group(),sign*.049,0,.001,'Single fare')
   stub.rotation.y=.19*sign
   block(stub,cream,0,0,0,.079,.001,.13)
   block(stub,lacquer,0,.001,.047,.077,.001,.009)
   for(let j=0;j<5;j++)block(stub,ink,0,.001,-.035+j*.008,.058-j*.004,.001,.002)
  }
  const towel=part(set,new T.Group(),.061,.171,.062,'Folded tea towel')
  block(towel,cream,0,0,0,.099,.008,.104)
  block(towel,cream,0,-.018,-.052,.099,.04,.005)
  for(const x of [-.039,-.03])block(towel,lacquer,x,.0045,0,.003,.001,.105)
  const lid=part(set,new T.Group(),0,.118,-.096,'Fare lid')
  block(lid,hue,0,.006,.096,.29,.012,.197)
  block(lid,steel,0,.013,.096,.274,.003,.177)
  block(lid,hue,0,.015,.096,.267,.003,.17)
  block(lid,cream,0,-.001,.096,.269,.002,.176)
  for(const x of [-.089,.089])disc(lid,brass,x,.001,0,.007,.067).rotation.z=Math.PI/2
  const fare=part(lid,new T.Group(),-.061,-.004,.104,'Night fare')
  disc(fare,brass,0,0,0,.030,.004,'Brass token')
  rim(fare,steel,0,-.002,0,.026,.0011)
  disc(fare,patina,0,-.002,0,.014,.0018)
  block(fare,ink,.028,-.0025,0,.006,.001,.002).rotation.y=.68
  const second=part(lid,new T.Group(),.003,-.004,.104,'Matching fare')
  disc(second,brass,0,0,0,.03,.004)
  rim(second,steel,0,-.002,0,.026,.0011)
  block(second,ink,-.028,-.0025,0,.006,.001,.002).rotation.y=-.68
  block(lid,steel,-.061,-.008,.092,.012,.003,.075)
  block(lid,ink,-.061,-.006,.053,.017,.004,.012)
  for(let k=-3;k<=3;k++)block(lid,marine,.047,-.003,.099+k*.008,.062-.004*k,.001,.003)
  const bell=part(set,new T.Group(),.086,.136,.108,'Cycle bell')
  box(brass,.086,.116,.11,.024,.054,.008)
  disc(bell,ink,0,.006,0,.04,.011)
  const dome=draw(bell,new T.SphereGeometry(.0415,40,15,0,Math.PI*2,0,Math.PI/2),brass,0,.014,0,'Bell / spun brass')
  rim(bell,steel,0,.014,0,.041,.0017)
  disc(bell,ink,0,.057,0,.005,.005)
  const strike=part(bell,new T.Group(),-.043,.008,0,'Thumb / spring')
  block(strike,steel,-.014,.004,0,.044,.004,.013)
  block(strike,ink,-.034,.007,0,.023,.014,.028)
  disc(strike,brass,.001,.018,0,.005,.017)
  const latch=block(lid,brass,-.073,0,.195,.055,.021,.01)
  const eye=part(set,new T.Group(),0,.13,.038,'Tin focus')
  let angle=0
  function pose(page,pulse,dt,active){
   const done=page.done,decision=page.decision
   const open=done?decision==='round'||decision==='fare':active&&(!page.row?.bell)
   // Rotate on negative X so the front lip rises and moves behind the hinge.
   const target=open?-1.82:0
   angle+= (target-angle)*(1-Math.exp(-Math.max(dt,0)*9))
   if(Math.abs(angle-target)<.001)angle=target
   lid.rotation.x=angle
   packets.visible=decision==='round'
   tubs.visible=!done?(up?!page.carried||!page.stock:!!page.stock):decision==='fare'&&(up?!page.stock:page.stock)
   fare.visible=done?decision==='leave':!up||!page.carried
   second.visible=!up&&!done&&!!page.carried
   paper.visible=decision==='fare'
   towel.visible=up&&decision==='leave'
   latch.rotation.x=open?-.97:0
   bell.rotation.z=decision==='stop'?0:-.13
   lampMat.emissiveIntensity=.12+pulse*4.8
   strike.rotation.z=-.34*pulse
   dome.rotation.z=.024*pulse
  }
  return {set,pose,eye,lamp,dome,fare,packets,lid}
 }
 const tray=station(true),booth=station(false)
 function update(page,level,atTable,atCinema,visiting,hidden,pulse,dt){
  root.visible=!!page?.open&&!hidden
  tray.set.visible=level===2&&atTable
  booth.set.visible=level===0&&atCinema
  if(!root.visible)return
  for(const unit of [tray,booth])if(unit.set.visible)unit.pose(page,pulse,dt,visiting)
 }
 return {root,tray,booth,update,dispose(){root.removeFromParent();for(const x of resources)x.dispose()}}
}

// The lamp follows the same relative event times as the impact sound. The
// practice buttons neither submit a reply nor impose a timing requirement.
export const strikes78={single:[0],double:[0,.23,1.1],listen:[]}
export function beats78(kind,reply){
 const a=strikes78[kind]
 if(!a||!reply)return a
 const gap=kind==='double'?1.59:kind==='single'?.095:.53
 return [...a,...strikes78.double.map(t=>t+gap)]
}
export function pulse78(mark,now){
 const a=beats78(mark?.kind,mark?.reply)
 if(!a||!Number.isFinite(mark.start))return 0
 const t=now-mark.start
 let peak=0
 for(const time of a)if(t>=time)peak=Math.max(peak,Math.exp(-(t-time)*13))
 return peak
}
export function serviceBell78(){
 let context,nodes=[]
 function stop(){
  for(const source of nodes)try{source.stop()}catch{}
  nodes=[]
 }
 function play(kind,enabled,reply){
  stop()
  const offsets=beats78(kind,reply)
  if(!enabled||!offsets)return
  try{
   const Engine=window.AudioContext||window.webkitAudioContext
   if(!Engine)return
   context??=new Engine()
   if(context.state==='suspended')context.resume().catch(()=>{})
   const t=context.currentTime+.012
   for(const delay of offsets)for(const [hz,amp,tail] of [[1117,.059,.47],[2564,.033,.24],[3872,.015,.08]]){
    const src=context.createOscillator(),env=context.createGain(),start=t+delay
    src.frequency.value=hz*(delay>(strikes78[kind].at(-1)??-1) ? .91 : 1)
    env.gain.setValueAtTime(.0001,start);env.gain.linearRampToValueAtTime(amp,start+.002)
    env.gain.exponentialRampToValueAtTime(.0001,start+tail)
    src.connect(env);env.connect(context.destination)
    src.start(start);src.stop(start+tail+.01);nodes.push(src)
   }
  }catch{stop()}
 }
 return {play,stop}
}
