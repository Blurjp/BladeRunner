import {print98,views98,portraits98,proofView98,filingView98,nellView98} from './print98.mjs'
import {sites98,outcomes98,target98} from './blue98.mjs'
import {plates98} from './plates98.mjs'
import {waterline97,views97,portraits97,wageView98} from './waterline98.mjs'
import {sites97,outcomes97,target97} from './call97.mjs'
import {stairs96,views96,portraits96} from './stairs97.mjs'
import {sites96,outcomes96,target96} from './answer96.mjs'
import {lane95,views95,portraits95} from './lane96.mjs'
import {sites95,outcomes95,target95} from './place95.mjs'
import {causeway94,views94,portraits94} from './causeway95.mjs'
import {sites94,outcomes94,contact94} from './reed94.mjs'
import {glassworks93,views93,portraits93} from './glassbridge94.mjs'
import {sites93,outcomes93,turn93} from './bed93.mjs'
import {airwaves92,views92,portraits92} from './linnet93.mjs'
import {sites92,outcomes92} from './key92.mjs'
import {undercroft91,views91,portraits91} from './soundings92.mjs'
import {outcomes91,sites91} from './sole91.mjs'
import {tram90,views90,portraits90} from './breakwater91.mjs'
import {outcomes90,sites90} from './reel90.mjs'
import {baths89,views89,portraits89} from './promenade90.mjs'
import {outcomes89,sites89} from './towel89.mjs'
import {mailroom88,views88,portraits88} from './postwalk89.mjs'
import {outcomes88,sites88} from './signature88.mjs'
import {lastbus87,views87} from './line88.mjs'
import {viaduct87} from './horizon98.mjs'
import {sites87,outcomes87} from './window87.mjs'
import {infirmary86,views86} from './infirmary86.mjs'
import {sites86,outcomes86} from './relief86.mjs'
import {crew85} from './crew85.mjs'
import {ferry85,shots85} from './ferry85.mjs'
import {spool84,shots84,solids84} from './spool84.mjs'
import {home83,shots83} from './home84.mjs'
import {landing86} from './wharf86.mjs'
import {sorter82,shots82} from './sorter82.mjs'
import {launch81,shots81} from './launch81.mjs'
import {fittings80,shots80} from './fittings80.mjs'
import {makeSalt79,shots79} from './salt79.mjs'
import {makeTins78,pulse78} from './tin78.mjs'
import {makeTickets77} from './stubs77.mjs'
import {makeGabriel77} from './gabriel77.mjs'
import {makeCinema76,shots76} from './tide76.mjs'
import {makeMiles76} from './vega76.mjs'
import {makeAlma75} from './alma75.mjs'
import {makeDepot75,shots75} from './depot75.mjs'
import {makeHatch73} from './hatch73.mjs'
import {makeNell73} from './nell73.mjs'
import {makeDressing73,shots73} from './dressing74.mjs'
import {makeBridge71} from './bridge71.mjs'
import {makeMariner71} from './mariner71.mjs'
import {makePalmer70} from './actors70.mjs'
import {makeRepair70} from './repair70.mjs'
import {frontage70} from './frontage79.mjs'
import {signals69} from './signal69.mjs'
import {rainFinish68} from './finish68.mjs'
import {makePearl68} from './pearl68.mjs'
import {makeSocket68} from './socket68.mjs'
import {makeWindow67} from './window67.mjs'
import {makeBakehouse67} from './bakehouse67.mjs'
import {cue66,sample66} from './beats66.mjs'
import {mountWake66} from './wake66.mjs'
import {makeHorizon66} from './horizon66.mjs'
import {pads66,boom66} from './flight66.mjs'
import {makeCockpit66} from './cockpit66.mjs'
import {makeSkyports66} from './skyports66.mjs'
import {actors66} from './aircase66.mjs'
import {atPort,roofMaps66} from './roofs66.mjs'
import {profile65} from './bell65.mjs'
import {makeGate65} from './gate65.mjs'
import {makeKit65} from './detail65.mjs'
import {makeMist65} from './mist65.mjs'
import {makeMaps65,elevation} from './passage84.mjs'
import {makeLifts65,floors65} from './lifts65.mjs'
import {makeTowers65} from './towers65.mjs'
import {makeQuay65} from './quay65.mjs'
import {makeActors65} from './actors65.mjs'
import {craft19} from 'port:rescue'
import {makeCrowd64} from './crowd64.mjs'
import * as T from 'three'
import {pavement64,cityEnv64,dice64} from './wet64.mjs'
import {district70,glow64} from './district79.mjs'
import {makeFreight64} from './freight64.mjs'
import {makeInterceptor64} from './interceptor64.mjs'
import {makeShops64} from './shops64.mjs'
import {bound64} from './drive64.mjs'
const clamp=bound64
function finish64(renderer){
 // Blur hot pixels at quarter-resolution, then composite the highlights in linear space.
 const quad=new T.PlaneGeometry(2,2),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const make=(depthBuffer=false)=>new T.WebGLRenderTarget(1,1,{depthBuffer,type:hdr?T.HalfFloatType:T.UnsignedByteType})
 const image=make(true),half=make(),soft=make()
 const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xyz,1.);}'
 function pass(code){
  return new T.Mesh(quad,new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{source:{value:null},bloom:{value:null},stepSize:{value:new T.Vector2()},day:{value:0}},
   vertexShader:v,fragmentShader:'varying vec2 u;uniform vec2 stepSize; uniform float day;uniform sampler2D source,bloom;\n'+code}))
 }
 const horizontal=pass(`void main(){
  vec3 c=vec3(0.);
  for(int i=-5;i<=5;i++){
   vec3 s=min(texture2D(source,u+stepSize*float(i)).rgb,vec3(3.));
   c+=s*smoothstep(.28,.92,max(s.r,max(s.g,s.b)))*exp(-.089*float(i*i));
  }
  gl_FragColor=vec4(c*.173,1.);
 }`)
 const vertical=pass(`void main(){
  vec3 c=vec3(0.);
  for(int i=-5;i<=5;i++) c+=texture2D(source,u+stepSize*float(i)).rgb*exp(-.084*float(i*i));
  gl_FragColor=vec4(c*.17,1.);
 }`)
 const display=pass(`void main(){
  vec3 c=texture2D(source,u).rgb;
  vec3 bloomLight=texture2D(bloom,u).rgb;
  c+=bloomLight*mix(.52,.28,day);
  vec2 edge=u-.5;
  c*=mix(.88,1.03,day)-.90*dot(edge,edge);
  c*=mix(vec3(1.01,1.025,1.07),vec3(1.,.96,.88),day);
  c=clamp((c*(2.33*c+.059))/(c*(2.02*c+.88)+.17),0.,1.);
  c+=vec3(.001,.002,.004);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`)
 let prior=''
 return (scene,cam,w,h,sky,ultra)=>{
  const key=[w,h,ultra].join('/')
  if(key!==prior){
   prior=key;image.samples=ultra?4:0
   image.dispose();image.setSize(w,h)
   half.setSize(Math.ceil(w/4),Math.ceil(h/4));soft.setSize(half.width,half.height)
   horizontal.material.uniforms.stepSize.value.set(1.1/half.width,0)
   vertical.material.uniforms.stepSize.value.set(0,1/half.height)
   horizontal.material.uniforms.source.value=image.texture
   vertical.material.uniforms.source.value=half.texture
   display.material.uniforms.source.value=image.texture
   display.material.uniforms.bloom.value=soft.texture
  }
  display.material.uniforms.day.value=sky===2?1:0
  renderer.setRenderTarget(image);renderer.render(scene,cam)
  renderer.setRenderTarget(half);renderer.render(horizontal,camera)
  renderer.setRenderTarget(soft);renderer.render(vertical,camera)
  renderer.setRenderTarget(null);renderer.render(display,camera)
 }
}
function rain64(scene){
 const rnd=dice64(803),p=[]
 for(let i=0;i<2450;i++){
  const x=rnd()*47-23.5,y=rnd()*19,z=rnd()*39-19.5
  const d=rnd()*.19+.10
  p.push(x,y,z,x+.05,y-d,z+.018)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const o=new T.LineSegments(g,new T.LineBasicMaterial({color:0xb0cbdd,transparent:true,opacity:.244,depthWrite:false}))
 scene.add(o);o.frustumCulled=false
 return (t,sky,x,z)=>{
  o.visible=sky===0
  if(!o.visible)return
  o.position.set(x+Math.sin(t*.52)*.7,Math.max(0,scene.userData.highY-8),z)
  const a=g.attributes.position
  for(let i=1;i<p.length;i+=6){
   let y=(p[i]-t*11%19+19)%19
   const X=p[i-1]+o.position.x,Z=Math.abs(p[i+1]+z),Y=y+o.position.y
   const covered=(X>10.66&&X<23.32&&Z>12.18&&Z<21.67&&Y<23)||
    (Math.abs(X-17)<1.67&&Z<12.33&&Y<17.21)||
    (Math.abs(X)<32&&Z>12.22&&Y<4)||(X>172&&X<184&&z+p[i+1]>14&&Y<5.6)
   if(covered)y=-50
   a.array[i]=y;a.array[i+3]=y+(p[i+3]-p[i])
  }
  a.needsUpdate=true
 }
}
function lights64(scene){
 const sky=new T.HemisphereLight(0xc3e1ff,0x574157,.94)
 const sun=new T.DirectionalLight(0xffdcac,1.0)
 const rim=new T.DirectionalLight(0x72dcff,1.32);rim.position.set(12,7,-24)
 const f=new T.PointLight(0x20e9ed,30,10),r=new T.PointLight(0xff4521,29,12),head=new T.SpotLight(0xb9f4ff,100,26,.644,.46,1.45)
 scene.add(sky,sun,sun.target,rim,f,r,head,head.target)
 Object.assign(sun.shadow.camera,{top:18,bottom:-18,left:-20,right:20,near:1,far:83})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00036;sun.shadow.normalBias=.035
 return (hero,view,mode,high)=>{
  const {x,z,a}=hero,day=mode===2,p=Math.cos(a),q=Math.sin(a)
  sky.intensity=day?1.92:mode===1?.98:.62
  const level=view.level||0
  sun.position.set(view.x-13,level+27,view.z+18);sun.castShadow=high
  sun.target.position.set(view.x,level,view.z)
  sun.intensity=day?3:.53
  const cast=1+Math.sin(x*.398)
  f.position.set(x+p*1.38+q*3.2,2.56,z+q*1.38-p*3.2)
  r.position.set(x-p*2.18-q*3.4,2.81,z-q*2.18+p*3.4)
  f.intensity=14+cast*9;r.intensity=33-cast*8
  head.position.set(x+2.7*p,1.1,z+2.7*q)
  head.target.position.set(x+14*p,.34,z+14*q)
  head.intensity=day?18:76
 }
}
const build=(v,detail)=>v<3?makeInterceptor64({variant:v,detail}):makeFreight64({variant:v-3})
export function createLens98(surface,game){
 const renderer=new T.WebGLRenderer({canvas:surface,antialias:false,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.055,620),fog=new T.FogExp2(0x132438,.009)
 scene.fog=fog;scene.background=new T.Color(0x163346)
 const finish=finish64(renderer),street=district70(scene,opts=>makeShops64({...opts,bakery:true}),true)
 const bakery=makeBakehouse67(),windowDesk=makeWindow67()
 frontage70(street.street)
 const signal=signals69(scene)
 street.solids.push([96.48,97.52,10.76,11.44],[-53.58,-52.42,-11.46,-10.63])
 const pearl=makePearl68(),socket=makeSocket68()
 scene.add(bakery.root,windowDesk.root,pearl.root,socket.root)
 const recorder=makeBridge71()
 let pilot71
 scene.add(recorder.root)
 const lifts=makeLifts65(),towers=makeTowers65(),quay=makeQuay65(),cast=makeActors65()
 const sundaySet=makeDressing73(towers)
 scene.add(sundaySet.root)
 let cook73,hatch73,alma
 const depot=makeDepot75()
 const tins=makeTins78()
 scene.add(tins.root)
 const tickets=makeTickets77()
 scene.add(tickets.root)
 let gabriel
 const saltSteps=makeSalt79()
 scene.add(saltSteps.root)
 const sorter=sorter82()
 scene.add(sorter.root)
 const wardrobe=fittings80()
 scene.add(wardrobe.root)
 const pier=launch81(),vessel=pier.root.getObjectByName('Launch 6')
 scene.add(pier.root)
 const lowTide=makeCinema76()
 let miles
 scene.add(depot.root,lowTide.root)
 const bayLight=new T.PointLight(0xffcc92,0,7.1,1.68)
 bayLight.position.set(-56.95,3.48,16.21)
 scene.add(bayLight)
 const rescue=craft19(),wake=mountWake66(scene,rescue)
 const gate=makeGate65();scene.add(gate.root)
 street.lamps.push(...(gate.root.userData.lamps||[]))
 const mist=makeMist65();scene.add(mist.root)
 const ports=makeSkyports66(),roofs=roofMaps66(ports.solids),cockpit=makeCockpit66()
 const horizon=makeHorizon66()
 const avenue=viaduct87(scene,horizon),lateBus=lastbus87()
 lateBus.root.name='Lantern Hill line';lateBus.root.userData.avenue=avenue
 const office=mailroom88()
 office.root.name='Low Water Post'
 const baths=baths89()
 baths.root.name='Argent Baths'
 const line90=tram90()
 line90.root.name='Farthing Market'
 const quick94=typeof location!=='undefined'&&['#route-four','#first-light','#meridian','#spindle','#rill'].includes(location.hash)
 const works98=print98(plates98)
 works98.root.name='Rill Baths'
 scene.add(works98.root)
 const sound97=waterline97()
 sound97.root.name='Spindle Sound'
 scene.add(sound97.root)
 const court96=stairs96()
 court96.root.name='Meridian Court'
 scene.add(court96.root)
 const strip95=lane95()
 strip95.root.name='First Light'
 scene.add(strip95.root)
 const road94=causeway94(true)
 road94.root.name='Reed Island'
 scene.add(road94.root)
 const mill93=glassworks93()
 mill93.root.name='Kiln Walk'
 scene.add(mill93.root)
 const launch92=airwaves92()
 launch92.root.name='Mariner Pier'
 scene.add(launch92.root)
 const tide91=undercroft91()
 tide91.root.name='The Soundings'
 scene.add(horizon.root,lateBus.root,office.root,baths.root,line90.root,tide91.root)
 const runway=[186,194,-23.1,-14.5]
 rescue.o.add(cockpit.gear);camera.add(cockpit.root);scene.add(camera,ports.root)
 const repair=makeRepair70(),receipt=notice70(scene)
 repair.solids.push([97.95,98.45,17.41,17.87],[99.9,100.4,17.3,17.75])
 scene.add(repair.root)
 const flat83=home83(),tailor84=spool84()
 const cab119=ferry85(),staff85=crew85(cab119.boat,cab119.school)
 const hospital=infirmary86()
 hospital.root.name='East Quay Hospital'
 const desks88=[hospital.root,lateBus.root,office.root].map(r=>r.getObjectByName('Mara Finch'))
 landing86(quay);scene.add(flat83.root,tailor84.root,cab119.root,hospital.root)
 const maps=makeMaps65(street.solids,towers.solids,[...gate.solids,...quay.solids,runway],repair.solids,depot.solids,lowTide.solids,saltSteps.solids,flat83.solids,solids84)
 let family=null,seenLine=null,began=0
 const softbox=new T.PointLight(0xffdda8,0,6,1.7)
 const strip=new T.PointLight(0x7ee8fa,0,6,1.87)
 scene.add(lifts.root,towers.root,quay.root,cast.root,rescue.o,softbox,strip)
 const pavement=pavement64(scene),lights=lights64(scene),rain=rain64(scene)
 cityEnv64(scene)
 const crowd=makeCrowd64();scene.add(crowd.root)
 const pools=[new T.PointLight(0xffffff,1,7),new T.PointLight(0xffffff,1,7)]
 scene.add(...pools)
 // The direct boarding link skips distant districts and their lights
 // while on the east bank. Reuse the same scene, lens, fog and colour pass.
 const local94=new T.HemisphereLight(0xffe1cd,0x737caa,1.49)
 const edge94=new T.DirectionalLight(0x7abaff,.84)
 edge94.position.set(-12,9,6)
 scene.add(local94,edge94)
 local94.visible=edge94.visible=false
 const focus94=new Set([camera,mill93.root,works98.root,sound97.root,court96.root,strip95.root,road94.root,softbox,local94,edge94])
 const carLights=glow64()
 let hero,kit,finishPaint,variant=-1
 const traffic=game.cars.map((c,i)=>{
  const a=build((i%4===0?0:3)+c.variant,'traffic')
  scene.add(a.root);return a
 })
 const halo=new T.Group();scene.add(halo)
 const spots=[]
 for(const side of [-1,1])for(const front of [-1,1]){
  const lamp=new T.Sprite(new T.SpriteMaterial({map:carLights,color:front<0?0xff200a:0xbef6ff,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}))
  lamp.scale.set(2.4,1.41,1);halo.add(lamp);spots.push({lamp,side,front})
 }
 let t=0,high=false,acting=null,beat,started=0
 function render(s,dt){
  const {car,sky,ultra,view,pan,tilt}=s,ride=s.cross
  const wing=s.ward,bus=s.bus
  const walk=bus?{x:232+bus.x+(s.step87||0),z:10.34+bus.z+(s.step85||0),a:s.walk.a}:wing?{x:205.7+wing.x,z:24.38+wing.z+(s.step85||0),a:s.walk.a}:ride?{x:188+ride.x,z:24.38+ride.z+(s.step85||0),a:s.walk.a}:s.walk&&(s.step85||s.step87)?{...s.walk,x:s.walk.x+(s.step87||0),z:s.walk.z+(s.step85||0)}:s.walk
  const f=s.flight,dock=atPort(s),above=s.pilot||dock
  const body=s.pilot?{x:f.x,z:f.z,a:f.a-Math.PI/2}:walk||car
  const boarding=s.transfer,inside=s.pilot&&!boarding&&view===1
  if(high!==ultra){high=ultra;renderer.shadowMap.enabled=ultra}
  if(variant!==car.variant){
   kit?.dispose();kit=null
   if(hero)hero.dispose()
   variant=car.variant;hero=build(variant)
   if(variant<3){kit=makeKit65(variant);hero.root.add(kit.root)}
   hero.root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
   finishPaint=rainFinish68(hero.root)
   scene.add(hero.root)
  }
  const ww=surface.clientWidth,hh=surface.clientHeight
  const scale=high?Math.min(1.55,2560/ww):Math.min(devicePixelRatio||1,1536/ww)
  const w=Math.max(1,Math.round(ww*scale)),h=Math.max(1,Math.round(hh*scale))
  if(surface.width!==w||surface.height!==h)renderer.setSize(w,h,false)
  t+=dt
  finishPaint(t,sky,car.v)
  bakery.update(t,sky,s.story);windowDesk.update(t,s.story,!!s.contact)
  signal(s,t);pearl.update(t,s.story);socket.update(s,car.variant>=3)
  const day=sky===2
  fog.color.setHex([0x153443,0x60818d,0xd4aa81][sky])
  const skyMix=above?clamp(f.y/33,0,1):0
  fog.density=[.0105,.028,.0096][sky]*(1-skyMix)+[.0057,.014,.004][sky]*skyMix
  scene.background.copy(fog.color)
  scene.environmentIntensity=day?1.82:1.01
  const pose=(obj,c)=>{
   obj.root.position.set(c.x,0,c.z)
   obj.root.rotation.y=-c.a
   obj.update(dt,c.v,c.steer,c.brake,t)
  }
  pose(hero,car);kit?.update(dt,car.v,car.steer,car.brake,t);traffic.forEach((o,i)=>pose(o,s.cars[i]))
  halo.position.copy(hero.root.position);halo.rotation.y=-car.a
  const truck=variant>=3
  for(const {lamp,side,front} of spots){
   lamp.position.set(front*(truck?3.135:2.683),front===-1?(truck?.67:.85):.65,side*(truck?.93:.77))
   lamp.material.opacity=front===-1?.34+.25*car.brake:.50
  }
  const tr=s.transit,Y=above?f.y:bus?bus.y+.155:wing?wing.y+.155:elevation(tr)
  scene.userData.highY=Y
  lifts.update(tr.lifts[1],tr.lifts[0])
  const sunday=!!s.story.sunday73,focus=s.contact?.sunday?s.contact.focus:null
  const atTable=focus==='nell73'||focus==='return73',duty=s.story.duty73||{}
  towers.update(t,sky,sunday?{result:{last:'join',bed:duty.decision!=='back'}}:s.story)
  sundaySet.update(t,{story:s.story,focus,level:tr.level,side:Math.sign(body.z),weather:sky})
  quay.update(t,sky);gate.update(t,sky);ports.update(t,sky,s.story);horizon.update(t,sky)
  cockpit.root.visible=!!inside;rescue.o.visible=!inside
  rescue.o.position.set(f.x,f.y+1.48,f.z)
  rescue.o.rotation.set(f.pitch,-f.a,f.roll,'YXZ')
  const speed3=Math.hypot(f.vx,f.vy,f.vz),power=f.docked?(s.pilot?.48:.10):.87+Math.min(.13,speed3*.005)
  wake.update(t,f,sky,power)
  rescue.update(dt,speed3,-f.roll,f.docked?0:1,t,power)
  mist.update(t,sky,body,[car,...s.cars])
  cast.root.visible=false;softbox.color.setHex(0xffdda8);softbox.intensity=strip.intensity=0
  crowd.root.visible=!s.contact||!!s.contact.l||s.contact.pad
  crowd.update(t,sky,body);street.update(t,sky,car);rain(t,inside||!!bus&&!s.chase87&&(bus.onboard()||bus.z< -1.45&&(bus.x<164||bus.x>190||bus.z<=-9)||bus.x>53&&bus.x<102&&bus.z>0)||!!wing&&wing.z>3||!!ride&&!s.chase85||Math.abs(body.x-131)<2.2&&body.z>12.41&&body.z<21.41||Math.abs(body.x-139)<5&&body.z>12.41&&body.z<22.41||body.x>-49&&body.x<-35&&body.z< -12.5||body.x>-77&&body.x<-63&&body.z< -12||body.x>-63&&body.x<-49&&body.z>12||body.x>91&&body.x<105&&body.z>12||dock&&body.x>f.x+10?2:sky,body.x,body.z)
  pavement(t,sky,[car,...s.cars.slice().sort((a,b)=>Math.abs(a.x-body.x)-Math.abs(b.x-body.x)).slice(0,11)],street.lamps.slice().sort((a,b)=>Math.abs(a[0]-body.x)-Math.abs(b[0]-body.x)),high)
  lights(car,{...body,level:Y},sky,high)
  for(let i=0;i<2;i++){
   const side=i?1:-1,lamp=pools[i]
   const nearest=street.lamps.filter(b=>b[1]*side>0).sort((a,b)=>Math.abs(a[0]-body.x)-Math.abs(b[0]-body.x))[0]
   if(nearest){
    lamp.position.set(nearest[0],2.84,side*11.59);lamp.color.setHex(nearest[2])
    lamp.intensity=28*clamp((6.0-Math.abs(nearest[0]-body.x))/2.7,0,1)
   }
  }
  const {x,z,a}=body
  camera.aspect=w/h
  // A film shift keeps the whole ticket in the portion outside the dialogue panel.
  if(camera.view?.enabled)camera.clearViewOffset()
  const zoom=clamp(1.5-camera.aspect,0,.9)
  let angle=a+pan,elev=(truck?1.3:0),height=1.7,fov=57
  const ahead=(h,dx,dz=0)=>[x+Math.cos(angle)*dx-Math.sin(angle)*dz,h,z+Math.sin(angle)*dx+Math.cos(angle)*dz]
  if(s.pilot||boarding){
   // Start beside the boarding ladder. The lens arcs around the tail
   // and rises above the fins, clear of the cabin throughout the cut.
   if(inside){
    const look=f.a+clamp(pan,-1.39,1.39)
    camera.position.set(f.x+Math.sin(f.a)*1.34,f.y+2.28,f.z-Math.cos(f.a)*1.34)
    camera.lookAt(camera.position.x+Math.sin(look),camera.position.y+Math.tan(tilt+f.pitch-.106),camera.position.z-Math.cos(look))
    camera.rotateZ(f.roll*.69)
    fov=66+zoom*5
   }else{
    const side=view===2
    const base=(side?10.72:12.6)+zoom*7.6
    const sweep=boarding?1-(.5-.5*Math.cos(Math.PI*(boarding.enter?boarding.t:1-boarding.t))):0
    const ds=boarding?Math.hypot(boarding.from.x-f.x,boarding.from.z-f.z):0
    const az=boarding?Math.atan2(f.x-boarding.from.x,boarding.from.z-f.z):0
    const theta=boarding?az*sweep:f.a+pan+(side?-1.18:0)
    const len=base*(1-sweep)+ds*sweep
    const back=Math.sin(theta),rear=Math.cos(theta)
    let h=clamp((side?3.6:5.13)-tilt*10,1.22,11.3)
    h=h*(1-sweep)+sweep*1.68+Math.sin(sweep*Math.PI)*1.5
    let cx=f.x-back*len,cz=f.z+rear*len
    const boom=boarding?{x:cx,y:f.y+h,z:cz,ratio:1}:boom66(f,cx,f.y+h,cz)
    camera.position.set(boom.x,boom.y,boom.z)
    const aim=(side?.2:3.35)*(1-sweep)*boom.ratio
    camera.lookAt(f.x+back*aim,f.y+1.68,f.z-rear*aim)
    if(boarding){
     const a=boarding.from.a+(boarding.enter?0:Math.PI)
     const dir=new T.Quaternion().setFromEuler(new T.Euler(0,-a-Math.PI/2,0))
     camera.quaternion.slerp(dir,clamp((sweep-.72)/.28,0,1))
    }else camera.rotateZ(f.roll*.16)
    fov=(side?44:53)*(1-sweep)+70*sweep
   }
  }else if(walk){
   height=1.68+(bus||tr.level||tr.riding||Math.abs(z)>8.13?Y:0)
   camera.position.set(x,height,z);camera.lookAt(...ahead(height+6*Math.tan(tilt),6));fov=70
  }else if(view===2){
   const p=Math.cos(a),q=Math.sin(a)
   const hx=x+2.16*p,hz=z+2.16*q,y=truck?3.28:1.52
   camera.position.set(hx,y,hz);camera.lookAt(hx+6*Math.cos(angle),y-.49+tilt*7,hz+6*Math.sin(angle))
   fov=66
  }else{
   let wide=view===0
   if(wide)angle-=.54
   if(view===3)angle+=Math.PI-.58
   const speed=view===1?clamp(Math.abs(car.v)/20,0,1):0
   const dist=(wide||view===3?7.45:7.07)+(truck?1.44:0)+zoom*3.22+.32*speed
   const base=(wide||view===3?1.42:2.56)+elev*.77,up=clamp(base-tilt*9,.49,7.3)
   let [cx,cy,cz]=ahead(up,-dist)
   cx=clamp(cx,-103.23,231.2);cz=clamp(cz,-11.23,11.23)
   camera.position.set(cx,cy,cz)
   const k=view===1?3.6:1.42
   camera.lookAt(...ahead((view===1?1.27:1.32)+elev*.57,k,car.steer*speed*3.7))
   fov=view===1?54+speed*4:41
  }
  // Keep the chase lens out of other vehicles and street furniture.
  if(!walk&&!s.pilot&&view!==2){
   const v=camera.position,tx=x,tz=z
   function obscured(x,z){
    return street.solids.some(([l,r,t,b])=>x>=l-.19&&x<=r+.19&&z>=t-.19&&z<=b+.19)
   }
   for(let k=.38;k<1.04;k+=.028){
    if(!obscured(tx+(v.x-tx)*k,tz+(v.z-tz)*k))continue
    if(k<.7){
     v.set(clamp(x-Math.cos(a)*6.7,-102.7,230.9),4.1,clamp(z-Math.sin(a)*6.7,-7.95,7.95))
     camera.lookAt(x,.94,z)
    }else{
     v.set(tx+(v.x-tx)*(k-.04),v.y+.8,tz+(v.z-tz)*(k-.04))
     camera.lookAt(x,1.12,z);fov+=10
    }
    break
   }
  }
  traffic.forEach((o,i)=>{
   const m=s.cars[i],v=camera.position,dx=v.x-x,dz=v.z-z
   const along=clamp(((m.x-x)*dx+(m.z-z)*dz)/(dx*dx+dz*dz+.001),0,1)
   const overlap=Math.abs(m.x-x-dx*along)<m.half+.10&&Math.abs(m.z-z-dz*along)<m.width+.16
   o.root.visible=Math.abs(m.x-x)<(sky===1?90:185)&&(!!walk||view===2||!overlap||along<.26||v.y*along>3.3)
  })
  if(!s.contact&&walk&&tr.level&&!tr.riding){
   // Stage the person assigned to the next interview before the camera cuts.
   const pending=s.story.place.replace(/Prop$/,'')
   const mark=towers.contacts.find(p=>p.floor===tr.level&&p.key===(pending==='june'?'exchange':pending))
   if(mark&&!s.story.done&&z*mark.side>=2){
    const [X,Z]=mark.actor
    cast.root.visible=true;cast.root.position.set(X,mark.y,Z)
    cast.root.rotation.y=(mark.side>0?Math.PI:0)+clamp((X-x)*mark.side*.19,-.61,.61)
    cast.update(t,pending==='june'?7:profile65[mark.key],false)
    strip.position.set(X+mark.side*.76,mark.y+2,Z-mark.side)
    strip.intensity=2.2
   }
  }
  if(dock&&!s.contact&&walk&&!s.story.done&&s.story.place?.replace(/Prop$/,'')===f.docked){
   cast.root.visible=true;cast.root.position.set(f.x+20,f.y,f.z)
   cast.root.rotation.y=-Math.PI/2-clamp((f.z-z)*.23,-.7,.7)
   cast.update(t,actors66[f.docked],false)
   strip.position.set(f.x+20.37,f.y+1.99,f.z-.62);strip.intensity=2.5
  }
  const insideGannet=walk&&!dock&&!tr.level&&x>21.9&&x<32&&z>9.72
  if(insideGannet){
   pools[0].position.set(29.3,1.8,16.82)
   pools[0].color.setHex(0xff7834)
   pools[0].intensity=3.7+.19*Math.sin(t*15)+.13*Math.sin(t*8)
   pools[1].position.set(24.6,2.64,16.11)
   pools[1].color.setHex(0xffca82);pools[1].intensity=4.6
   if(!s.contact){
    const table=s.story.place==='bench'||s.story.last67&&s.story.place!=='gannet'
    const X=table?27:29.54,Z=table?17.2:16.86
    cast.root.visible=true;cast.root.position.set(X,.155,Z)
    cast.root.rotation.y=Math.PI+clamp((X-x)*.21,-.8,.8)
    cast.update(t,6,false)
   }
  }
  if(acting!==s.contact){
   acting=s.contact;started=t
   beat=acting&&s.story.previous&&s.story.row?cue66(s.story.row,s.story):null
  }
  const act=beat?sample66(beat,t-started):null
  if(walk&&!dock&&!tr.level&&x>21.9&&x<32&&z<-9.6){
   pools[0].position.set(25.3,2.62,-15.83);pools[0].color.setHex(0x82e6eb);pools[0].intensity=3.7
   pools[1].position.set(23.08,2.02,-16.75);pools[1].color.setHex(0xff7734);pools[1].intensity=2.4
  }
  const call81=s.story.sounding81||{},atSea=!!s.contact?.boat&&!!s.contact.sound81
  const absent81=call81.decision==='along'||call81.decision==='out'
  pier.root.visible=x>2||atSea
  if(pier.root.visible)pier.update(t,{...call81,band:atSea?s.contact.band:call81.band,viewing:atSea,sky:s.sky})
  const onSteps=walk&&!dock&&!tr.level&&x>=88&&x<106&&z>7.87
  receipt(s.story)
  repair.root.visible=Math.abs(x-98)<85
  if(family)for(const actor of family)actor.root.visible=onSteps
  if(onSteps){
   if(!family){
    family=['Grace','Anna'].map((name,k)=>{
     const actor=makePalmer70(name)
     actor.root.position.set(k?100.15:98.2,.155,k?17.52:17.63)
     actor.root.rotation.y=Math.PI+(k?.234:-.15)
     scene.add(actor.root)
     return actor
    })
   }
   const st=s.story,conversation=s.contact?.steps,row=s.contact?.sound81?s.contact.row:st.row
   family[0].root.name='East Steps / Grace'
   family[1].root.name='East Steps / Anna'
   family[1].root.visible=!absent81
   if(row!==seenLine){began=t;seenLine=row}
   const age=t-began,pace=clamp((row?.text?.length||0)*.056,1.5,8.2)
   repair.update(t,st)
   for(let i=0;i<2;i++){
    const actor=family[i],who=i?'Anna Palmer':'Grace Palmer'
    const telling=conversation&&row?.actor===who,reply=conversation&&row?.actor===(i?'Grace Palmer':'Anna Palmer')
    const taking=telling&&(s.mouth!=null||age<pace)
    const live81=!!s.contact?.sound81
    const glance=reply||telling&&age<.83&&!!st.privacy70
    const look=glance?(i?.89:-.89):clamp((actor.root.position.x-x)*.47,-.54,.54)
    actor.update(t,{
     talk:taking,mouth:taking?(live81?.36+.32*Math.sin(age*16.2)*Math.sin(age*4.5):s.mouth):0,
     gaze:look,reach:telling&&(!st.file70||live81)?.53*Math.max(0,Math.sin(age*2.25))*Math.exp(-age*.42):0,
     sad:st.privacy70?(reply?.62:.39):i?.28:.115,
     nod:reply?.51*Math.exp(-Math.pow((age-1.45)*2.7,2)):taking?.14*Math.max(0,Math.sin(age*3)):.04
    })
   }
   pools[0].position.set(98.66,2.56,16.05);pools[0].color.setHex(0xffcf94);pools[0].intensity=3.07
   pools[1].position.set(100.75,2.43,16.36);pools[1].color.setHex(0xffd0a6);pools[1].intensity=2.3
  }
  const st71=s.story,view71=!!s.contact?.seat
  recorder.root.visible=!dock&&Math.abs(x-17)<85
  if(recorder.root.visible)recorder.update(t,s.deck||{channel:'both',playing:false,progress:0,weather:sky,file:st71.file71||''})
  const letter82=st71.forward82||{}
  const inRadio=!!((st71.east71||letter82.open)&&walk&&!dock&&tr.level===3&&z>10&&x<24)
  const marnie82=inRadio&&s.contact?.post82&&s.contact.focus==='radio82'&&s.contact.row?.actor==='Marnie Cole'
  const portrait82=marnie82&&letter82.show!==undefined
  const present82=!letter82.done||letter82.decision==='hold'
  if(inRadio&&!pilot71){
   pilot71=makeMariner71();scene.add(pilot71.root)
   pilot71.root.name='Beacon / Marnie Cole'
   pilot71.root.position.set(13.7,floors65[3],17.63)
  }
  if(pilot71){
   pilot71.root.visible=inRadio&&present82
   if(inRadio&&present82){
    const age=t-started,respond=marnie82||view71&&s.contact.talking
    const speech82=!!marnie82&&age<clamp(s.contact.row.text.length*.052,2.2,8.4)
    const pause=age<.42||age>2.24&&age<2.73
    const glance=portrait82?(letter82.show?-.27:.39)*Math.exp(-Math.pow((age-1.8)*.92,2)):0
    pilot71.root.rotation.y=Math.PI+(view71||portrait82?.065:clamp((13.7-x)*.24,-.68,.68))
    pilot71.update(t,{talking:marnie82?speech82&&!pause:respond&&age<6.7,
     mouth:marnie82?speech82&&!pause?.32+.28*Math.sin(17.7*age)*Math.cos(4.2*age):0:respond?s.mouth:0,
     gaze:portrait82?glance+.085*Math.sin(age*.7):view71?.24*Math.sin(age*.75):clamp((13.7-x)*.37,-.8,.8),
     reach:portrait82?(letter82.show?.56:.23)*Math.exp(-Math.pow((age-1.13)*1.45,2)):view71&&st71.promise71&&!st71.file71?.74*Math.exp(-Math.pow((age-1.35)*1.28,2)):0,
     sad:marnie82?letter82.permit?.36:.66:st71.file71?.39:st71.call71==='patch'?.82:.22,
     nod:portrait82?.29*Math.exp(-Math.pow((age-2.43)*2.9,2)):respond?.16*Math.sin(age*2.4):0})
   }
  }
  const inLunch=!!(sunday&&walk&&!dock&&tr.level===2&&z>9.2&&x<25&&!(st71.done&&st71.after73==='lane'))
  const openHatch=!!(sunday&&walk&&!dock&&tr.level===2&&z>9.2)
  if(openHatch&&!hatch73){
   hatch73=makeHatch73(floors65[2])
   scene.add(hatch73.root)
  }
  if(hatch73){
   hatch73.root.visible=openHatch
   if(openHatch)hatch73.update(st71)
  }
  if(inLunch&&!cook73){
   cook73=makeNell73()
   cook73.root.position.set(20.35,floors65[2],17.63)
   scene.add(cook73.root)
  }
  if(cook73){
   cook73.root.visible=inLunch
   if(inLunch){
    const age=t-started,talk=atTable&&s.contact.talking
    const voice=talk&&age<Math.min(8,(st71.row?.text?.length||0)*.052+1)
    cook73.root.rotation.y=Math.PI+(atTable?.09:clamp((20.35-x)*.18,-.72,.72))
    cook73.update(t,{talking:voice,mouth:voice?null:0,gaze:atTable?.26*Math.sin(age*.92):clamp((20.35-x)*.38,-1,1),
      reach:talk?.55*Math.exp(-((age-1.41)**2)*1.4):.01,sad:duty.decision==='private'||st71.delivery73==='page'?.66:.23,
      nod:voice?.12*Math.sin(age*2.25):0,duty,after:st71.after73,shift:!!st71.shift73})
   }
  }
  const works=s.story.works75||{},inShop=!!(walk&&!dock&&!tr.level&&Math.abs(x+56)<13&&z>3)
  depot.root.visible=Math.abs(body.x+56)<161
  if(depot.root.visible)depot.update(t,walk&&!dock&&!tr.level?walk:null,works)
  bayLight.intensity=inShop?8.1:0
  if(inShop&&!alma){
   alma=makeAlma75()
   alma.root.position.set(-56,.155,18.25)
   scene.add(alma.root)
  }
  if(alma){
   alma.root.visible=inShop
   if(inShop){
    const age=t-started,speak=focus==='desk75'&&s.contact?.talking&&age<5.5
    alma.root.rotation.y=Math.PI+(focus==='desk75'?.085:clamp((-56-x)*.27,-.86,.86))
    alma.update(t,{...works,talking:speak,mouth:speak?null:0,
     gaze:focus==='desk75'?.14*Math.sin(age*.8):clamp((-56-x)*.35,-1,1),
     reach:speak?.84*Math.exp(-((age-1.21)**2)*1.7):.06,
     nod:speak?.09*Math.sin(age*2.04):0,sad:works.weight?.68:.14})
   }
  }
  const echo=s.story.echo77||{}
  const readingEarlier=!s.contact?.ticket&&(focus==='piano72'||focus==='booth76')
  tickets.update(echo,tr.level)
  tickets.root.visible=!readingEarlier
  const upper=!!(!readingEarlier&&walk&&!dock&&tr.level===3&&!tr.riding&&z< -8&&echo.open&&!echo.done&&!echo.carried)
  if(upper&&!gabriel){
   gabriel=makeGabriel77()
   gabriel.root.position.set(13.84,18.942,-14.093)
   gabriel.root.rotation.y=Math.PI
   scene.add(gabriel.root)
  }
  const trial=!!s.contact?.ticket,age77=t-started
  if(gabriel){
   gabriel.root.visible=upper
   if(upper)gabriel.update(t,{...echo,talking:trial&&focus==='piano72'&&age77<Math.min(9,(echo.row?.text?.length||0)*.051),
    reach:trial?.74*Math.exp(-((age77-1.22)**2)*1.15):0})
  }
  const film=s.story.house76||{},atCinema=!!(walk&&!dock&&!tr.level&&Math.abs(x+70)<13&&z< -2.5)
  lowTide.root.visible=Math.abs(body.x+70)<166
  if(lowTide.root.visible)lowTide.update(t,atCinema?walk:null,{...film,track:film.preview})
  if(atCinema&&!miles){
   miles=makeMiles76()
   miles.root.position.set(-70,.155,-18.25)
   scene.add(miles.root)
  }
  if(miles){
   miles.root.visible=atCinema
   if(atCinema){
    const age=t-started,interview=focus==='booth76'
    const talking=!!(interview&&s.contact?.talking&&age<Math.min(9,((trial?echo:film).row?.text?.length||0)*.05+.3))
    const gaze=interview?-.12+.08*Math.sin(age*.77):clamp((x+70)*.29,-1,1)
    miles.root.rotation.y=interview?-.04:gaze*.69
    miles.update(t,{...film,track:film.preview,gaze,talking,
     sad:film.decision?(film.stayed?.22:.44):film.personal?.58:.28,
     reach:interview?.052+.76*Math.exp(-((age-1.45)**2)*1.46):.06,
     wind:!interview&&film.track&&!film.done?.47:0,nod:talking?.108*Math.sin(age*2.15):0})
   }
  }
  const fare=s.story.chime78,byTin=!!s.contact?.tin
  const atPrevious=!byTin&&(focus==='tray72'||focus==='booth76')
  const pulse=pulse78(s.ring78,performance.now()*.001)
  tins.update(fare,tr.level,openHatch,atCinema,byTin,atPrevious,pulse,dt)
  const salt=s.story.undertow79||{},examining=!!s.contact?.salt
  const inSalt=!!(walk&&!dock&&!tr.level&&Math.abs(x+42)<10&&z< -7)
  saltSteps.root.visible=Math.abs(body.x+42)<166
  if(saltSteps.root.visible)saltSteps.update(t,inSalt?walk:null,examining?{...salt,view:s.contact.view}:salt)
  const fitting=s.story.needle80||{},item=!!s.contact?.fitting&&shots80[focus],preview=item?s.contact.preview:0
  const bank=Math.sign(z)
  wardrobe.update(t,{...fitting,site:item?focus:null,preview,level:walk&&!tr.riding&&!dock?tr.level:0,sideSign:bank})
  const postal=!!s.contact?.post82&&shots82[s.contact.focus]
  const mail=s.story.forward82||{}
  sorter.update(t,{site:postal?s.contact.focus:null,slot:postal?s.contact.slot82:0,pocket:mail.pocket??0,decision:mail.decision,gate:!!s.contact?.gate82})
  const visitor=s.story.visitor83||{},room=s.contact?.visit83||s.contact?.focus==='watch84'?s.contact.focus:null
  const passage84=s.story.passenger84||{},atelier=s.contact?.fare84&&!room?s.contact.focus:null
  const indoors=walk&&!dock&&!tr.level&&z>12.41&&(Math.abs(x-139)<5&&z<22.41||Math.abs(x-131)<2.2&&z<21.41)
  tailor84.root.visible=!!atelier||!dock&&Math.abs(x-131)<118
  if(tailor84.root.visible)tailor84.update(t,{
   x:walk&&!dock&&!tr.level?x:-400,z,site:atelier,sky,
   position:atelier?s.contact.position84:passage84.slot>=0?passage84.slot:1,
   decision:passage84.decision,thread:!!passage84.thread,mirror:!!passage84.mirror
  })
  flat83.root.visible=!!room||!dock&&Math.abs(x-139)<118
  if(flat83.root.visible)flat83.update(t,{
   x:walk&&!dock&&!tr.level?x:-400,z,site:room,
   slot:room&&room!=='watch84'?s.contact.minute83:visitor.slot>=0?visitor.slot:1,
   decision:visitor.decision,watch:passage84.watch,wet:visitor.wet===true,sky
  })
  const crossing=s.story.manifest85||{},address85=s.contact?.roll85?s.contact.focus:null
  const hospitalSite=s.contact?.shift86?sites86.indexOf(s.contact.focus):-1
  const record86=s.story.relief86||{}
  hospital.root.visible=!!wing||Math.abs(x-205.7)<139
  if(hospital.root.visible)hospital.update(t,{
   height:wing?.height??0,level:Math.round((wing?.height??0)/4.4),door:wing?.door??1,access:!!record86.access,site:hospitalSite,
   index:hospitalSite===3?s.contact.position86:record86.slot>=0?record86.slot:1,
   decision:outcomes86.indexOf(record86.decision)+1,sky
  })
  const busSite=s.contact?.hill87?sites87.indexOf(s.contact.focus):-1
  const claim87=s.story.window87||{}
  const mailSite=s.contact?.mail88?sites88.indexOf(s.contact.focus):-1
  const claim88=s.story.signature88||{}
  const bathSite=s.contact?.bath89?sites89.indexOf(s.contact.focus):-1
  const service=s.story.reed94||{},site94=s.contact?.island94?sites94.indexOf(s.contact.focus):-1,reed=bus?.reed??660
  const meal95=s.story.place95||{},site95=s.contact?.lane95?sites95.indexOf(s.contact.focus):-1
  const day96=s.story.answer96||{},site96=s.contact?.meridian96?sites96.indexOf(s.contact.focus):-1
  const shift97=s.story.call97||{},site97=s.contact?.spindle97?sites97.indexOf(s.contact.focus):-1,launch97=bus?.launch??1006
  const bath98=s.story.blue98||{},site98=s.contact?.rill98?sites98.indexOf(s.contact.focus):-1
  works98.root.visible=site98>=0||site97<0&&x>1290
  if(works98.root.visible){
   const dial=site98>=0&&s.contact.groove87?s.contact.position87:
    site98===7&&target98(bath98)>=0?target98(bath98):site98===5&&bath98.cycle>=0?bath98.cycle:bath98.slot>=0?bath98.slot:1
   works98.update(t,{cup:s.story.cup98,escort:bus?.escortPose98?.(),nell:s.story.nell98,reading:s.story.reading98,stayed:s.story.stayed98,keepsake:s.story.keepsake98,filing:s.story.filing98,reply:s.story.reply98,custody:s.story.custody98,site:site98,dial,weather:sky,prior:outcomes97.indexOf(shift97.decision)+1,side:bath98.side||0,
    decision:outcomes98.indexOf(bath98.decision)+1,x:bus?.x??0,z:bus?.z??0,level:bus?.rillLevel??0,height:bus?.rillHeight??0,gate:bus?.rillGate??1})
  }
  sound97.root.visible=site97>=0||site96<0&&site98<0&&x>1094
  if(sound97.root.visible){
   const dial=site97>=0&&s.contact.groove87?s.contact.position87:
    site97===6&&target97(shift97)>=0?target97(shift97):site97===4&&shift97.cycle>=0?shift97.cycle:shift97.slot>=0?shift97.slot:1
   sound97.update(t,{register:s.contact?.register98,stub:s.story.stub98,wage:s.story.wage98,account:s.story.return98,site:site97,dial,weather:sky,prior:outcomes96.indexOf(day96.decision)+1,side:shift97.side||0,
    decision:outcomes97.indexOf(shift97.decision)+1,launch:launch97,phase:bus?.launchPhase??0,gate:bus?.launchDoor??1,speed:bus?.launchSpeed??0,x:bus?.x??0,z:bus?.z??0})
  }
  court96.root.visible=site97<0&&x>1014&&x<1298||site96>=0
  if(court96.root.visible){
   const dial=site96>=0&&s.contact.groove87?s.contact.position87:
    site96===6&&target96(day96)>=0?target96(day96):site96===4&&day96.cycle>=0?day96.cycle:day96.slot>=0?day96.slot:1
   court96.update(t,{site:site96,dial,wet:sky===0,prior:outcomes95.indexOf(meal95.decision)+1,
    decision:outcomes96.indexOf(day96.decision)+1,side:day96.side||0,locked:!!bus?.westShut,
    x:bus?.x??0,z:bus?.z??0,level:bus?.towerLevel??0,height:bus?.towerHeight??0,gate:bus?.towerGate??1})
  }
  strip95.root.visible=site95>=0||site96<0&&x>933&&x<1194
  if(strip95.root.visible){
   const dial=site95>=0&&s.contact.groove87?s.contact.position87:
    site95===5&&meal95.decision?target95(meal95):site95===3&&meal95.cycle>=0?meal95.cycle:meal95.slot>=0?meal95.slot:1
   strip95.update(t,{site:site95,dial,wet:sky===0,service:outcomes94.indexOf(service.decision)+1,
    decision:outcomes95.indexOf(meal95.decision)+1,served:!!meal95.served,side:meal95.side||0})
  }
  road94.root.visible=site94>=0||site95<0&&x>753&&x<1108
  if(road94.root.visible)road94.update({t,sky,wet:sky===0,site:site94,index:site94>=0&&s.contact?.groove87?s.contact.position87:site94===7&&service.join?contact94(service):site94===4&&service.cycle>=0?service.cycle:service.slot>=0?service.slot:1,
    decision:outcomes94.indexOf(service.decision)+1,reed,door:bus?.reedDoor??1,live:!!bus?.reedMoving(),kept:!!service.kept,privateRun:!!service.privateRun})
  const bed=s.story.bed93||{},site93=s.contact?.works93?sites93.indexOf(s.contact.focus):-1
  mill93.root.visible=x>684&&x<951||site93>=0
  if(mill93.root.visible)mill93.update({t,site:site93,sky,wet:sky===0,
   index:site93===5?(s.contact.row?s.contact.position87:bed.fit?turn93(bed.slot,bed.cycle):0):site93===2?s.contact.position87:bed.slot>=0?bed.slot:1,
   decision:outcomes93.indexOf(bed.decision)+1,heights:bus?.worksHeight??[0,0],gates:bus?.worksGate??[1,1],level:bus?.worksLevel??0,
   phase:s.drum93||0,kept:!!bed.kept,privateBed:!!bed.privateBed})
  const room92=s.story.key92||{},site92=s.contact?.radio92?sites92.indexOf(s.contact.focus):-1,boat92=bus?.ferry??449
  launch92.root.visible=x>562||site92>=0
  if(launch92.root.visible)launch92.update({t,site:site92,sky,wet:sky===0,index:site92===4?s.contact.position87:room92.slot>=0?room92.slot:1,
   decision:outcomes92.indexOf(room92.decision)+1,ferry:boat92,door:bus?.ferryDoor??1,live:!!bus?.ferryMoving(),muted:!!room92.muted,kept:!!room92.kept})
  const shoes91=s.story.sole91||{},site91=s.contact?.market91?sites91.indexOf(s.contact.focus):-1
  tide91.root.visible=x>409||site91>=0
  if(tide91.root.visible)tide91.update({t,site:site91,sky,wet:sky===0,
   index:site91===4?s.contact.position87:shoes91.slot>=0?shoes91.slot:1,decision:outcomes91.indexOf(shoes91.decision)+1,
   height:bus?.marketHeight??0,door:bus?.marketGate??1,level:bus?.marketLevel??0,dry:!!shoes91.dry,returned:shoes91.decision==='return'})
  const movie90=s.story.reel90||{},site90=s.contact?.tram90?sites90.indexOf(s.contact.focus):-1
  const rail90=bus?.rail??264
  line90.root.visible=x>312||site90>=0
  if(line90.root.visible)line90.update({t,rail:rail90,door:bus?.tramDoor??1,speed:bus?.tramSpeed??0,
   site:site90,sky,wet:sky===0,decision:outcomes90.indexOf(movie90.decision)+1,
   index:site90===4?s.contact.position87:movie90.slot>=0?movie90.slot:1,lit:!!movie90.lit&&(!movie90.decision||movie90.decision==='show'),boarded:!!movie90.boarded})
  const batch=s.story.towel89||{}
  baths.root.visible=x>258||bathSite>=0
  if(baths.root.visible)baths.update(t,{
   site:bathSite,sky,wet:sky===0,decision:outcomes89.indexOf(batch.decision)+1,
   index:bathSite===3?s.contact.position87:batch.slot>=0?batch.slot:1,
   height:bus?.height??0,level:bus?.level??0,door:bus?.gate??1,
   carried:batch.hem===false,heated:batch.gear===true
  })
  // She leaves Admissions at the handoff and takes the eastbound shift.
  // After the first interview, revisiting the depot shows an empty desk.
  const desk88=claim88.open&&(claim88.trust!==undefined||bus?.x>=81)?2:claim87.open?1:0
  for(let j=0;j<3;j++)desks88[j].visible=j===desk88
  office.root.visible=x>198||mailSite>=0
  if(office.root.visible)office.update(t,{
   site:mailSite,sky,wet:sky===0,decision:outcomes88.indexOf(claim88.decision)+1,
   index:mailSite===3?s.contact.position87:claim88.slot>=0?claim88.slot:1
  })
  lateBus.root.visible=!!bus||x>68
  if(lateBus.root.visible)lateBus.update(t,{
   progress:bus?.progress??0,door:bus?.door??1,speed:bus?.speed??0,
   wet:sky===0,site:busSite,sky,decision:outcomes87.indexOf(claim87.decision)+1,
   index:busSite===2?s.contact.position87:claim87.slot>=0?claim87.slot:1
  })
  const progress=ride?.progress??0,shot85=site98>=0&&nellView98(site98,s.story.nell98)?nellView98(site98,s.story.nell98):site98===6&&s.contact.filing98>=0?filingView98(s.contact.filing98):site98>=0?(s.contact.proof98>=0?proofView98(s.contact.proof98):portraits98(site98)||views98(site98)):site97===2&&s.contact.register98>=0?{eye:[1232.032,1.81,10.18],target:[1232+(s.contact.register98?.15:-.15),1.787,8.95],width:1.37,height:.91}:site97===3&&s.contact.wage98?wageView98(launch97):site97>=0?(portraits97(site97,launch97)||views97(site97,launch97)):site96>=0?(portraits96(site96)||views96(site96)):site95>=0?(portraits95(site95)||views95(site95)):site94>=0?(portraits94(site94,reed)||views94(site94,reed)):site93>=0?(portraits93(site93)||views93(site93)):site92>=0?(portraits92(site92,boat92)||views92(site92,boat92)):site91>=0?(portraits91(site91)||views91(site91)):site90>=0?(portraits90(site90,rail90)||views90(site90,rail90)):bathSite>=0?(portraits89[bathSite]||views89(bathSite)):mailSite>=0?views88(mailSite):busSite>=0?views87(busSite,bus?.progress??0):hospitalSite>=0?views86[hospitalSite]:address85&&shots85[address85]
  cab119.root.visible=!!ride||Math.abs(x-188)<146
  if(cab119.root.visible){
   const stage85={
    progress,stern:ride?.stern??1,bow:ride?.bow??0,speed:ride?.speed??0,
    sky,site:address85,index:address85==='booth85'?s.contact.position85:crossing.slot>=0?crossing.slot:1,
    gloves:!!crossing.gloves&&!!crossing.decision,decision:crossing.decision
   }
   cab119.update(t,stage85)
   staff85.update(t,stage85)
  }
  if(bus?.onboard()&&s.chase87&&busSite<0){
   const shot=bus.launchAboard()?{eye:[232+launch97-11,5.9,25.7],target:[232+launch97+.8,1.4,14.55]}:bus.reedAboard()?{eye:[232+reed-11,5.9,25.7],target:[232+reed+.8,1.4,14.55]}:bus.onFerry()?{eye:[232+boat92-10.83,5.62,25.57],target:[232+boat92+.65,1.405,14.4]}:bus.onTram()?{eye:[232+rail90-7.9,4.22,21.54],target:[232+rail90+.63,1.59,13.52]}:views87(6,bus.progress)
   camera.position.set(...shot.eye);camera.lookAt(...shot.target)
   fov=61+Math.max(0,1-camera.aspect)*44
   softbox.intensity=0
  }else if(address85==='shore85'||ride?.onboard()&&s.chase85&&!address85){
   const along=28.38+22*progress,low=address85==='shore85'
   camera.position.set(197.4+Math.sin(.29*t)*.49,low?2.18:4.9+.46*Math.sin(.24*t),along+(low?-3.6:4.2*Math.sin(.28*t)))
   camera.lookAt(188,1.34,along)
   fov=(low?53:59)+Math.max(0,1-camera.aspect)*35
   if(low&&!s.clean&&ww>=hh)camera.setViewOffset(w,h,.208*w,0,w,h)
  }else if(shot85){
   const lift=address85==='meter85'||address85==='jump85'?22*progress:0
   // Keep the face and the object that made the witness look up
   // together in frame, even when the lower half holds the transcript.
   const speak86=hospitalSite===0||hospitalSite===2
   const family87=busSite===0||busSite===4
   const staff88=mailSite===0||mailSite===2
   const shot=staff88?s.clean?portraits88[mailSite]:{...shot85,width:1.52,height:1.04,
    target:[shot85.target[0]+(mailSite===0?-.34:.34),1.505,shot85.target[2]]}:family87?{...shot85,width:1.58,height:1.03,
    target:[shot85.target[0]+(busSite===0?-.41:.41),1.541,shot85.target[2]]}:speak86?{eye:[206.44,1.81+2.2*hospitalSite,31.82],
    target:[204.85,1.497+2.2*hospitalSite,31.985],width:1.27,height:.97}:shot85
   const {eye,target,width,height}=shot,wide=ww>=1.18*hh
   const radius=Math.hypot(...eye.map((c,i)=>c-target[i]))
   camera.position.set(eye[0],eye[1],eye[2]+lift)
   camera.lookAt(target[0],target[1],target[2]+lift)
   const span=s.clean?.84:wide?.466:.918,vert=s.clean?.83:wide?.68:.37
   fov=360/Math.PI*Math.atan(Math.max(width/(camera.aspect*span),height/vert)/(2*radius))-zoom*9
   if(!s.clean)camera.setViewOffset(w,h,wide?.238*w:0,wide?0:.246*h,w,h)
   softbox.position.copy(camera.position);softbox.intensity=.57;softbox.color.setHex(0xffdfac)
   for(const light of pools)light.intensity=0
  }else if(bus){
   softbox.position.set(x,2.17+bus.y,z)
   softbox.intensity=bus.onboard()?.32:bus.z< -1.45?.37:.08
   softbox.color.setHex(bus.onboard()?0xaccfea:0xffdfa9)
   for(const light of pools)light.intensity=0
  }else if(wing){
   softbox.position.set(x,wing.y+2.01,z);softbox.intensity=.39;softbox.color.setHex(0xffe6c4)
   for(const light of pools)light.intensity=0
  }else if(ride){
   softbox.position.set(x,2.04,z);softbox.intensity=.36;softbox.color.setHex(0xffddb1)
  }else if(room||atelier){
   const {eye,target,width,height}=atelier?shots84[atelier]:shots83[room],wide=ww>=1.18*hh
   const radius=Math.hypot(...eye.map((c,i)=>c-target[i]))
   const span=s.clean?.82:wide?.467:.918,vert=s.clean?.81:wide?.71:.378
   camera.position.set(eye[0]+.002*Math.sin(t*.61),eye[1],eye[2])
   camera.lookAt(...target)
   fov=360/Math.PI*Math.atan(Math.max(width/(camera.aspect*span),height/vert)/(2*radius))-zoom*9
   if(!s.clean)camera.setViewOffset(w,h,wide?.238*w:0,wide?0:.246*h,w,h)
   const [a,b,d]=target
   softbox.position.set(a-.168,b+.315,d-.31)
   softbox.color.setHex(0xffd39b);softbox.intensity=.53
   strip.position.set(a+.24,b+.22,d-.18)
   strip.color.setHex(0x81c8e7);strip.intensity=.19
   for(const light of pools)light.intensity=0
  }else if(postal&&!portrait82){
   const {eye,target,width,height}=postal,wide=ww>=1.18*hh
   const radius=Math.hypot(...eye.map((coord,i)=>coord-target[i]))
   const span=s.clean?.855:wide?.476:.925,vert=s.clean?.85:wide?.79:.375
   camera.position.set(eye[0]+.002*Math.sin(.58*(t-started)),eye[1],eye[2])
   camera.lookAt(...target)
   fov=360/Math.PI*Math.atan(Math.max(width/(camera.aspect*span),height/vert)/(2*radius))-zoom*7
   if(!s.clean)camera.setViewOffset(w,h,wide?.234*w:0,wide?0:.247*h,w,h)
   const [a,b,d]=target
   softbox.position.set(a-.19,b+.43,d+bank*.19)
   softbox.color.setHex(0xffd4a1);softbox.intensity=.56
   strip.position.set(a+.35,b+.255,d-bank*.24)
   strip.color.setHex(0x87c9f4);strip.intensity=.34
   for(const light of pools)light.intensity=0
  }else if(atSea){
   const receiver=s.contact.dial,view=receiver?shots81.tuner:shots81.boat
   const wide=ww>=1.18*hh,dx=receiver?(s.contact.band-1)*.088:0
   const {x:bx,y:by,z:bz}=vessel.position
   const eye=receiver?view.eye:[bx+1.85,4.61,Math.max(21.15,bz-9.05)]
   const target=receiver?view.target:[bx,by+1.58,bz]
   const span=s.clean?.916:wide?.472:.944,vert=s.clean?.89:wide?.79:.39
   const distance=Math.hypot(...eye.map((q,i)=>q-target[i]))
   camera.position.set(eye[0]+dx,eye[1]+.005*Math.sin(t*1.14),eye[2])
   camera.lookAt(target[0]+dx,target[1],target[2])
   fov=360/Math.PI*Math.atan(Math.max(Math.min(view.width,!wide&&!receiver?7.72:view.width)/(camera.aspect*span),view.height/vert)/(2*distance))-zoom*7
   fov=clamp(fov,32,94)
   if(!s.clean)camera.setViewOffset(w,h,wide?.235*w:0,wide?0:.246*h,w,h)
   if(receiver){
    softbox.position.set(155.67,1.93,23.94);softbox.intensity=1.34
    softbox.color.setHex(0xffc46e);strip.position.set(156.44,1.52,23.81)
    strip.color.setHex(0x90f1ff);strip.intensity=.52
   }else{
    softbox.position.set(bx-.17,by+2.35,bz-1.67)
    softbox.color.setHex(0xffba71);softbox.intensity=call81.decision==='silent'?0:2.9
    strip.position.set(bx+3.3,by+2.98,bz-2.4);strip.color.setHex(0x96dafa);strip.intensity=2.9
   }
  }else if(item){
   const {eye,target,width}=item,wide=ww>=1.18*hh
   const radius=Math.hypot(...eye.map((coord,i)=>coord-target[i]))
   const span=s.clean?.855:wide?.476:.925,vert=s.clean?.85:wide?.79:.375
   const drift=.004*Math.sin(.61*(t-started))
   camera.position.set(eye[0]+drift,eye[1],eye[2])
   camera.lookAt(...target)
   fov=360/Math.PI*Math.atan(Math.max(width/(camera.aspect*span),.38/vert)/(2*radius))-zoom*9
   if(!s.clean)camera.setViewOffset(w,h,wide?.234*w:0,wide?0:.247*h,w,h)
   const [a,b,d]=target
   softbox.position.set(a-(preview===1?.44:.22),b+(preview===1?.125:.48),d+bank*.19)
   softbox.color.setHex(preview===1?0xffb467:0xffdbaf);softbox.intensity=preview===2?.17:.62
   strip.position.set(a+.31,b+.22,d-bank*.24)
   strip.color.setHex(preview===2?0x86dcff:0x9bd0e7);strip.intensity=preview===2?.85:.29
   for(const light of pools)light.intensity=0
  }else if(examining&&shots79[focus]){
   const {eye,target,width}=shots79[focus],wide=ww>=1.18*hh
   const drift=.017*Math.sin(.53*(t-started))
   const index=focus==='gallery79'&&s.contact.crank?(s.contact.view-1)*.09:0
   const distance=Math.hypot(...eye.map((p,i)=>p-target[i]))
   const frame=s.clean?.89:wide?.466:.905
   const vert=s.clean?.84:wide?.81:.385
   const span=width*(s.contact.crank?.77:.888)
   camera.position.set(eye[0]+drift+index,eye[1],eye[2])
   camera.lookAt(target[0]+index,target[1],target[2])
   fov=360/Math.PI*Math.atan(Math.max(span/(camera.aspect*frame),1.79/vert)/(2*distance))-zoom*14
   if(!s.clean)camera.setViewOffset(w,h,wide?.232*w:0,wide?0:.244*h,w,h)
   softbox.position.set(target[0]-.814,target[1]+.73,target[2]+.687)
   softbox.color.setHex(focus==='gallery79'?0xffcca3:0xadd3f3)
   softbox.intensity=2.03
   strip.position.set(target[0]+.961,target[1]+.27,target[2]+.41)
   strip.color.setHex(salt.decision==='flood'?0xffdfa7:0x82c3dc)
   strip.intensity=1.059
   for(const light of pools)light.intensity=0
  }else if(byTin){
   const up=focus==='tray72',unit=up?tins.tray:tins.booth
   const mid=unit.set.position,wide=ww>=1.18*hh
   camera.position.set(mid.x+(up?-.155:.15),mid.y+.446,mid.z+.475)
   camera.lookAt(mid.x,mid.y+.149,mid.z+.004)
   fov=360/Math.PI*Math.atan(Math.max(.205/(camera.aspect*(s.clean?.84:wide?.43:.84)),.191/(s.clean?.74:wide?.73:.38))/.479)-zoom*14
   if(!s.clean)camera.setViewOffset(w,h,wide?.232*w:0,wide?0:.249*h,w,h)
   softbox.position.set(mid.x-.266,mid.y+.52,mid.z+.193)
   softbox.color.setHex(0xffceb2);softbox.intensity=1.45
   strip.position.set(mid.x+.228,mid.y+.25,mid.z-.18)
   strip.color.setHex(0x63bdda);strip.intensity=.68
   for(const p of pools)p.intensity=0
  }else if(trial&&(!echo.row||echo.place!==focus)){
   const up=focus==='piano72',center=up?tickets.bench.position:tickets.booth.position
   const dir=up?1:-1,wide=ww>=1.18*hh,aspect=w/h
   camera.position.set(center.x,center.y+.39,center.z-dir*.19)
   camera.lookAt(center)
   const horizontal=s.clean?.84:wide?.43:.84
   const vertical=s.clean?.72:wide?.62:.285
   fov=360/Math.PI*Math.atan(Math.max(.169/(aspect*horizontal),.074/vertical)/.396)-zoom*14
   if(!s.clean)camera.setViewOffset(w,h,wide?.232*w:0,wide?0:.247*h,w,h)
   softbox.position.set(center.x+.26,center.y+.64,center.z-dir*.19)
   softbox.color.setHex(0xffcb91);softbox.intensity=1.32
   strip.position.set(center.x-.4,center.y+.4,center.z+dir*.29);strip.intensity=.57
  }else if(upper&&trial&&focus==='piano72'){
   const level=18.942+gabriel.eyeHeight,compact=w/h<1.18&&!s.clean
   camera.position.set(13.49+.029*Math.sin(age77*.48),level+.026,-15.353)
   camera.lookAt(13.84-(compact?.082:s.clean?.09:clamp(.225+.14*(w/h-1),.24,.42)),level-(compact?.49:.203),-14.139)
   fov=compact?62:42
   softbox.position.set(14.41,level+.44,-14.827);softbox.color.setHex(0xffcab2);softbox.intensity=1.92
   strip.position.set(13.34,level+.36,-13.92);strip.color.setHex(0x8be2d8);strip.intensity=1.73
   for(const p of pools)p.intensity=0
  }else if(atCinema&&shots76[focus]){
   const {eye,target,width}=shots76[focus],aspect=w/h,narrow=aspect<1.18&&!s.clean
   const age=t-started,portrait=focus==='booth76',offset=s.clean||narrow?0:clamp(aspect*.26,.31,.59)
   const drift=.034*Math.sin(age*.47)
   if(portrait){
    const level=.155+miles.eyeHeight
    camera.position.set(-69.85+drift,level-.037,-16.92-.056*(1-Math.exp(-age*.41)))
    camera.lookAt(-70+offset*.735,level-(narrow?.52:.117),-18.19)
    fov=narrow?65:38
    softbox.position.set(-70.61,level+.54,-17.48);softbox.intensity=2.12
    strip.position.set(-69.57,level+.38,-18.54);strip.intensity=1.94
   }else{
    const distance=Math.hypot(...target.map((p,i)=>p-eye[i]))
    camera.position.set(eye[0]+offset+drift,eye[1],eye[2])
    camera.lookAt(target[0]+offset,target[1]-(narrow?.79:.02),target[2])
    fov=clamp(360/Math.PI*Math.atan((width+offset*2.8)/(2*distance*aspect)),39,88)
    softbox.position.set(eye[0]-.56,eye[1]+.24,eye[2]);softbox.intensity=2.44
    strip.position.set(target[0]+.7,target[1]+.46,target[2]+.57);strip.intensity=1.28
   }
   softbox.color.setHex(0xffd8ae);strip.color.setHex(0x97dafa)
   for(const lamp of pools)lamp.intensity=0
  }else if(focus==='desk75'&&inShop){
   const narrow=w/h<1.18&&!s.clean,eye=.155+alma.eyeHeight
   camera.position.set(-56.175,eye-.041,16.89+.045*Math.sin((t-started)*.41))
   camera.lookAt(-56-(s.clean?.03:narrow?.04:clamp(.31+.12*(w/h-1.25),.22,.48)),eye-(narrow?.53:.105),18.22)
   fov=narrow?65:37
   softbox.position.set(-55.39,eye+.39,17.46);softbox.color.setHex(0xffe1bc);softbox.intensity=1.84
   strip.position.set(-56.53,eye+.43,18.5);strip.intensity=2.02
   for(const p of pools)p.intensity=0
  }else if(atTable&&inLunch){
   const X=20.35,Z=17.63,eye=floors65[2]+cook73.eyeHeight,narrow=w/h<1.18&&!s.clean
   const advance=.084*(1-Math.exp(-Math.max(0,t-started)*.34))
   camera.position.set(X-.185,eye-.012,Z-1.31+advance)
   camera.lookAt(X-(s.clean?.03:narrow?.05:clamp(.285+.11*(w/h-1.25),.22,.49)),eye-(narrow?.53:.097),Z-.026)
   fov=narrow?65:36
   softbox.position.set(X+.61,eye+.54,Z-.87);softbox.color.setHex(0xffe1bf);softbox.intensity=1.79
   strip.position.set(X-.53,eye+.44,Z+.155);strip.intensity=2.1
   for(const p of pools)p.intensity=0
  }else if(focus&&(shots73[focus]||shots75[focus])){
   const {eye,target,width}=shots73[focus]||shots75[focus]
   const wide=w/h>1.18||s.clean
   const side=Math.sign(target[2]),aspect=w/h
   const tallPiano=focus==='piano72'&&st71.done&&st71.quiet74&&aspect<.7
   const shift=tallPiano?.31:s.clean?0:wide?side*(shots75[focus]?-.66:.575):0
   const fall=wide?0:.55
   const from=new T.Vector3(...eye),to=new T.Vector3(...target)
   const span=width+(s.clean?.09:wide?1.15:.23),dist=to.distanceTo(from)
   const drift=.036*Math.sin((t-started)*.47)
   camera.position.set(from.x+shift+drift,from.y,from.z)
   camera.lookAt(to.x+shift,to.y-fall,to.z)
   fov=clamp(360/Math.PI*Math.atan(span/(2*dist*aspect)),32,88)
   softbox.position.set(from.x+side*.35,from.y+.22,from.z);softbox.color.setHex(0xffedd4);softbox.intensity=3.3
   strip.position.set(to.x-side*.74,to.y+.59,to.z-.48*side);strip.intensity=1.52
   for(const p of pools)p.intensity=0
  }else if(view71&&st71.place==='spoolProp'){
   const narrow=w/h<1.13
   if(s.clean){
    camera.position.set(17.26,15.22,1.42);camera.lookAt(...recorder.focus)
    fov=Math.max(42,2*Math.atan(.62/(w/h))*180/Math.PI)
   }else if(narrow){
    camera.position.set(16.08,15.22,1.45);camera.lookAt(18.19,14.58,1.45);fov=56
   }else{
    camera.position.set(16.70,15.20,1.46);camera.lookAt(18.19,15.165,1.89)
    fov=2*Math.atan(.752/(w/h))*180/Math.PI
   }
   softbox.position.set(17.55,15.72,1.05);softbox.intensity=3.62
   strip.position.set(17.81,15.38,2.37);strip.intensity=1.42
   for(const p of pools)p.intensity=0
  }else if(portrait82||view71&&inRadio&&st71.place==='marnie71'){
   const X=13.7,Z=17.63,eye=floors65[3]+pilot71.eyeHeight,narrow=w/h<1.12
   const push=.085*(1-Math.exp(-(t-started)*.4))
   camera.position.set(X-.19,eye+.009,Z-1.52+push)
   camera.lookAt(X-(narrow?0:s.clean?.035:clamp(.25+.105*(w/h-1.15),.24,.44)),eye-(narrow?.54:.112),Z)
   fov=narrow?61:32
   softbox.position.set(X+.54,eye+.431,Z-.768);softbox.color.setHex(0xffe0c2);softbox.intensity=1.61
   strip.position.set(X-.565,eye+.46,Z+.107);strip.intensity=2.38
   for(const p of pools)p.intensity=0
  }else if(s.contact?.steps&&onSteps){
   const st=s.story,site=s.contact.sound81?(s.contact.focus==='anna81'?'anna70':'grace70'):st.place,portrait=w/h<1.14
   if(site==='soleProp'||site==='bootProp'){
    const boot=site==='bootProp'
    camera.position.set(...(boot?[93.32,1.57,16.87]:[96.32,1.62,16.1]))
    camera.lookAt(...(boot?[92.55,1.46-(portrait?.17:0),17-(portrait||s.clean?0:.22)]:[96.28-(portrait||s.clean?0:.199),1.262-(portrait?.17:0),16.91]))
    fov=portrait?66:boot?47:37
    softbox.position.set(...(boot?[92.99,1.83,16.76]:[96.6,1.83,16.51]));softbox.intensity=.27
   }else{
    const anna=site==='anna70',actor=family[+anna]
    const {x:X,z:Z}=actor.root.position,eye=.155+actor.eyeHeight
    const two=s.contact?.sound81&&anna&&absent81||st.row?.actor==='East Steps · Shoe Repair'||st.row?.actor==='East Steps'
    const push=.067*(1-Math.exp(-(t-began)*.38))
    if(two){
     camera.position.set(98.78,1.757,14.16)
     camera.lookAt(portrait||s.clean?99.14:98.05,portrait?.39:1.47,17.59)
     fov=portrait?73:s.clean?39:51
    }else{
     camera.position.set(X+(anna?-.283:.207),eye+.015,Z-1.49+push)
     camera.lookAt(X-(portrait?0:s.clean?.212:clamp(.304+.18*(w/h-1.36),.275,.52)),eye-(portrait?.57:.10),Z)
     fov=portrait?63:29
    }
    softbox.position.set(X+(anna?.64:-.64),eye+.37,Z-.86);softbox.intensity=1.47
    strip.position.set(X+(anna?-.57:.57),eye+.39,Z+.15);strip.intensity=3.05
   }
  }else if(s.contact&&['lampProp','lockerProp','pier73'].includes(s.story.place)){
   const compact=w/h<1.16,east=s.story.place==='lampProp',side=east?1:-1,X=east?97:-53,Z=side*11.15
   const hFocus=east?1.54:1.38
   camera.position.set(X+.61*side,hFocus+.035,Z-side*(east?1.63:2.17))
   camera.lookAt(X-side*(compact?0:east?.43:.54),hFocus-(compact?.61:0),Z-side*.19)
   fov=compact?77:east?54:49
   softbox.position.set(X+side*.9,hFocus+.72,Z-side*1.33);softbox.intensity=1.7
   strip.position.set(X-side*.81,hFocus+.59,Z-side*.6);strip.intensity=.93
  }else if(s.contact?.wheel){
   const compact=w/h<1.16,cp=Math.cos(car.a),sp=Math.sin(car.a)
   const pos=(d,r,y)=>[car.x+d*cp-r*sp,y,car.z+d*sp+r*cp]
   const front=s.story.place!=='west69'
   camera.position.set(...(front?pos(6.23,-4.96,1.17):pos(-6.58,4.63,1.31)))
   camera.lookAt(...pos(compact?0:front?-.91:1.03,compact?0:front?-.99:.97,compact?-1.05:.985))
   fov=compact?69:44
   softbox.position.set(...pos(front?2:-2,front?-2.3:2.3,3));softbox.intensity=5
   strip.position.set(...pos(front?-1.34:1.34,front?1.9:-1.9,2.32));strip.intensity=4.1
   for(let i=0;i<traffic.length;i++)if(Math.hypot(s.cars[i].x-car.x,s.cars[i].z-car.z)<10)traffic[i].root.visible=false
  }else if(s.contact&&['pearlProp','hemProp'].includes(s.story.place)){
   const compact=w/h<1.16,hem=s.story.place==='hemProp'
   camera.position.set(...(hem?[24.93,1.93,-15.93]:[24.76,1.855,-15.18]))
   camera.lookAt((hem?24.78:24.56)+(compact?0:.39),1.946-(compact?.54:0),hem?-17.3:-17.4)
   fov=compact?72:hem?53:49
   softbox.position.set(24.96,2.42,-16.29);softbox.intensity=1.5
   strip.position.set(23.36,2.14,-16.26);strip.intensity=.67
  }else if(s.contact&&s.story.place==='carProp'){
   const compact=w/h<1.16,angle=car.a,cp=Math.cos(angle),sp=Math.sin(angle),v=socket.root.position
   const pos=(d,r,y)=>[v.x+d*cp-r*sp,v.y+y,v.z+d*sp+r*cp]
   const close=s.story.row?.actor!=='Fleet car'||s.story.filing68
   // Opening angle shows the host vehicle. The inspection view follows the side socket.
   camera.position.set(...(close?pos(.28,.82,.188):pos(3.82,4.82,.99)))
   camera.lookAt(...(close?pos(compact?0:.184,0,compact?-.255:-.024):pos(compact?0:.89,-.82,compact?-1.76:.028)))
   fov=compact?68:close?37:36
   softbox.position.set(...pos(.63,1.6,1.32));softbox.intensity=3.1
   strip.position.set(...pos(-1.04,.97,.96));strip.intensity=1.84
   for(let i=0;i<traffic.length;i++)if(Math.hypot(s.cars[i].x-car.x,s.cars[i].z-car.z)<11)traffic[i].root.visible=false
  }else if(s.contact&&['pressProp','havenProp','bench','gannet'].includes(s.story.place)){
   const place=s.story.place,compact=w/h<1.16
   const off=compact?0:clamp(.46+.235*(w/h-1.28),.42,.68)
   if(place==='pressProp'||place==='havenProp'){
    const press=place==='pressProp',X=press?24.4:-5
    const focus=press?1.58:1.86,Z=press?17.43:17.93
    camera.position.set(X+.055,press?1.655:1.79,press?15.72:15.91)
    camera.lookAt(X-off*(press?.95:.78),focus-(compact?.57:.022),Z)
    fov=compact?65:press?52:57
    softbox.position.set(X+.54,2.03,Z-.74);softbox.intensity=2.85
    strip.position.set(X-.67,2.23,Z-.4);strip.intensity=1.68
   }else{
    const table=place==='bench',X=table?27:29.54,Z=table?17.2:16.86
    const eye=.155+1.545
    cast.root.visible=true;cast.root.position.set(X,.155,Z)
    cast.root.rotation.y=Math.PI-(table?.068:.29)
    cast.update(t,6,s.contact.talking,act)
    camera.position.set(X+(table?.12:.59),eye-.047,Z-(compact?1.96:1.68))
    camera.lookAt(X-off*.842,eye-(compact?.72:.182),Z)
    fov=compact?59:34
    softbox.position.set(X+.61,eye+.49,Z-1.14);softbox.intensity=3.78
    strip.position.set(X-.66,eye+.36,Z-.27);strip.intensity=2.1
    pools[0].position.set(X+.71,eye+.26,Z+.22);pools[0].intensity=2.4
   }
  }else if(s.contact&&s.story.place==='june'){
   const compact=w/h<1.12,X=20.35,Z=17.63,eye=floors65[2]+1.553
   cast.root.visible=true;cast.root.position.set(X,floors65[2],Z)
   cast.root.rotation.y=Math.PI-.158
   cast.update(t,7,s.contact.talking,act)
   const drift=clamp((t-started)*.05,0,.10)
   camera.position.set(X+.35,eye+.009,Z-(compact?1.76:1.51)+drift)
   camera.lookAt(X-(compact?0:.362),eye-(compact?.58:.111),Z)
   fov=compact?59:31
   softbox.position.set(X+.59,eye+.58,Z-.81);softbox.color.setHex(0xffc78e);softbox.intensity=2.65
   strip.position.set(X-.54,eye+.26,Z+.16);strip.intensity=3.76
   for(const p of pools)p.intensity=0
  }else if(s.contact?.roof){
   const {profile,prop,talking}=s.contact,compact=w/h<1.12
   const off=compact?0:clamp(.39+.235*(w/h-1.28),.36,.77)
   if(prop){
    camera.position.set(f.x+16,f.y+1.46,f.z+4.6)
    camera.lookAt(f.x+16-off,f.y+1.50-(compact?.54:0),f.z+6.36)
    fov=compact?62:51
    softbox.position.set(f.x+15.5,f.y+2.1,f.z+5.5);softbox.intensity=2
   }else{
    const eye=f.y+[1.55,1.70,1.54,1.64,1.55,1.66,1.557,1.554][profile]
    cast.root.visible=true;cast.root.position.set(f.x+20,f.y,f.z)
    cast.root.rotation.y=-Math.PI/2;cast.update(t,profile,talking,act)
    camera.position.set(f.x+17.94,eye-.026,f.z+.105)
    camera.lookAt(f.x+20,eye-(compact?.78:.16),f.z+off)
    fov=compact?59:33
    softbox.position.set(f.x+18.76,eye+.44,f.z+.67);softbox.intensity=4.3
    strip.position.set(f.x+20.38,eye+.33,f.z-.68);strip.intensity=3.6
   }
  }else if(s.contact){
   const {x:X,side,l,profile,prop,pad,talking}=s.contact
   const base=floors65[l],compact=w/h<1.12
   const off=compact?0:clamp(.38+.235*(w/h-1.28),.36,.77)
   if(prop){
    const [top,focus]=({flatProp:[.84,.43],mailProp:[1.86,1.14],phoneProp:[1.86,1.14],parcelProp:[1.86,1.14],docketProp:[1.63,1],stampProp:[1.55,.95],radioProp:[1.72,1.07]})[s.story.place]||[1.45,.82]
    camera.position.set(X,base+top,side*15.25)
    camera.lookAt(X+side*off,base+focus-(compact?.54:0),side*13.69)
    fov=compact?64:52
    softbox.position.set(X-.43,base+1.83,side*14.83);softbox.intensity=4
   }else{
    const target=side*(l?17.63:pad?19.1:12.92),eye=base+[1.55,1.70,1.54,1.64,1.55,1.66,1.557,1.554][profile]
    cast.root.visible=true;cast.root.position.set(X,base,target)
    cast.root.rotation.y=side>0?Math.PI:0
    cast.update(t,profile,talking,act)
    camera.position.set(X-side*.15,eye-.015,target-side*(compact?1.95:1.83))
    camera.lookAt(X-side*off,eye-(compact?.73:.193),target)
    fov=compact?60:34
    softbox.position.set(X-side*.73,eye+.52,target-side*1.26);softbox.intensity=4.3
    strip.position.set(X+side*.69,eye+.36,target+side*.21);strip.intensity=2.9
    for(const p of pools)p.intensity=0
   }
  }else if(indoors){
   softbox.intensity=.28;softbox.color.setHex(0xffdcb1);softbox.position.set(x,2.1,z)
  }else if(walk&&(tr.level||tr.riding||Math.abs(z)>12.5)){
   softbox.intensity=3.6;softbox.position.set(x,Y+2.53,z)
  }
  camera.fov=fov+zoom*14;camera.updateProjectionMatrix()
  cockpit.update(t,sky,f)
  if(quick94&&bus&&bus.x>620){
   const all=scene.children
   local94.intensity=day?2.08:1.56
   local94.visible=edge94.visible=true
   scene.children=all.filter(x=>focus94.has(x))
   try{finish(scene,camera,w,h,sky,high)}
   finally{scene.children=all;local94.visible=edge94.visible=false}
  }else finish(scene,camera,w,h,sky,high)
 }
 // Only the three address plates can move the selector. A punch is a separate action.
 function pick82(x,y){
  if(!sorter.root.visible||!Number.isFinite(x+y))return -1
  const origin=camera.position.clone()
  const ray=new T.Ray(origin,new T.Vector3(x,y,.5).unproject(camera).sub(origin).normalize())
  const hits=[]
  sorter.root.traverseVisible(m=>{
   if(m.isMesh)m.raycast({ray,near:camera.near,far:camera.far,params:{Mesh:{}}},hits)
  })
  hits.sort((a,b)=>a.distance-b.distance)
  return hits[0]?.object.userData.slot??-1
 }
 return {pick82,render,maps,roofs,solids:street.solids,anchors:street.anchors,scene,camera,renderer}
}

function notice70(root){
 // A change in tenancy is visible from the pavement on a later visit.
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=256
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 const paper=new T.Mesh(new T.PlaneGeometry(1.89,.63),new T.MeshBasicMaterial({map}))
 paper.position.set(97.88,1.985,11.939)
 paper.rotation.y=Math.PI
 paper.rotation.z=.033
 root.add(paper)
 const changes={
  porter:['NIGHT PORTER','ASK FOR ANNA    /    BEFORE SIX'],
  empty:['CURRENCY EXCHANGE','FERRY HALL    /    MONDAY'],
  audit:['ACCOUNT ON HOLD','KEEP YOUR TICKETS    /    30 DAYS'],
  tenant:['POST FOR ANNA PALMER','LEAVE WITH GRACE'],
  chairs:['WAITING ROOM   02','TWELVE SEATS    /    NO CHARGE'],
  list:['HEARING NOTICES','PLEASE COLLECT IN PERSON']
 }
 let prior
 return s=>{
  const key=s.file70
  paper.visible=!!key
  if(!key||prior===key)return
  prior=key
  const [title,sub]=changes[key],ctx=canvas.getContext('2d')
  ctx.fillStyle='#d3b47f';ctx.fillRect(0,0,768,256)
  ctx.strokeStyle=ctx.fillStyle='#34281f';ctx.lineWidth=5
  ctx.strokeRect(12,12,744,232);ctx.textAlign='center'
  ctx.font='bold 29px monospace';ctx.fillText('E A S T   S T E P S',384,60)
  ctx.font='bold 62px Georgia';ctx.fillText(title,384,143,706)
  ctx.font='bold 32px monospace';ctx.fillText(sub,384,211,682)
  map.needsUpdate=true
 }
}
