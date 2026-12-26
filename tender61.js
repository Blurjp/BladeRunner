// Nightjar 07 in the waterway simulation. The ship is in metres with its
// skids at y=0 and port at -X. The ferry runs in a different moving frame.
import * as T from 'three'
import {hull42} from './hull61.mjs'
import {airPose61,gate61} from './bridge61.mjs'
import {makeGangway53} from './gangway53.js'

const tau=2*Math.PI,span=Math.hypot(1.81,.70)
const smooth=T.MathUtils.smoothstep,V=T.Vector3
const weatherLight=[
 [0x93e0ff,.41,.39],[0xffe9c1,.88,.07],[0xc1e9ff,.53,.16],
 [0x91c8f8,.34,1],[0xafd8e7,.20,.021]
]

// The surface film must follow the same two wave trains as canal51.js.
// It is displaced into world space before sampling the phase so that the
// wakes stay on the water while the rescue ship turns above them.
const wave61=`
uniform float seconds;
uniform float sea;
float water(vec2 p){
 float a=sin(seconds*1.87+dot(p,vec2(.156,.11)));
 float b=sin(seconds*2.83+dot(p,vec2(-.251,.19)));
 return .123*(1.+1.1*sea)*(.67*a+.33*b)+.012*sin(1.61*p.y+p.x-.946*seconds);
}`
const filmV=wave61+`
varying vec2 uv61;
void main(){
 vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
 uv61=uv*2.-1.;
 p.y=water(p.xz)+.042;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const filmF=`
uniform float seconds,force;
uniform vec3 tint;
varying vec2 uv61;
void main(){
 float a=atan(uv61.y,uv61.x+.00004);
 float radius=length(uv61);
 float n=sin(17.*a+5.1*radius+2.2*seconds)*cos(13.*a-5.*radius-1.9*seconds);
 float chop=sin(dot(uv61,vec2(19.,24.))+2.*seconds)*cos(dot(uv61,vec2(-15.,11.))-seconds);
 float r=radius+smoothstep(.12,.36,radius)*(.058*chop+.016*n+.031*sin(4.*a+7.*radius-2.*seconds));
 float film=.23*exp(-23.*radius*radius);
 float fringe=.31*exp(-75.*(r-.35)*(r-.35));
 float ripple=pow(.5+.5*cos(83.*r-24.*seconds+1.3*n),3.);
 float sheen=(1.-smoothstep(.4,1.,r))*smoothstep(.18,.48,r);
 float fleck=abs(sin(16.*r+47.*a-3.*seconds)*cos(92.*a+6.*seconds));
 float alpha=film+fringe*(.74+.38*n)+sheen*ripple*(.13+.59*fleck)*(.58+.33*chop);
 gl_FragColor=vec4(tint,force*alpha);
 #include <colorspace_fragment>
}`
// Ballistic spray. The first two components are the centre of each fan,
// the next two are its ejection angle and droplet speed. High gusts bias
// the trail without moving the four distinct pressure centres.
const sprayV=wave61+`
attribute vec4 plume;
uniform float force;
uniform float wind;
varying float fade;
void main(){
 float life=position.z/4.905;
 float u=fract(position.y+seconds/life);
 float t=life*u;
 float a=plume.z+.42*u;
 float radius=.84+plume.w*t;
 vec4 p=modelMatrix*vec4(plume.x+radius*cos(a),0.,plume.y+radius*sin(a),1.);
 p.x+=wind*t*t;
 p.y=water(p.xz)+.07+t*(position.z-4.905*t);
 vec4 eye=viewMatrix*p;
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp(position.x/max(.15,-eye.z),1.,8.);
 fade=1.06*force*smoothstep(0.,.22,u)*(1.-smoothstep(.52,1.,u));
}`
const sprayF=`
uniform vec3 tint;
varying float fade;
void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(tint,fade*(1.-smoothstep(.06,.5,r)));
 #include <colorspace_fragment>
}`
const shaftV=`
varying float falloff;
varying float density;
void main(){
 vec3 point=position;
 point.xz*=.116+.19*length(modelMatrix[1].xyz)*uv.y;
 vec4 eye=modelViewMatrix*vec4(point,1.);
 falloff=uv.y;
 density=abs(dot(normalize(normalMatrix*normal),normalize(-eye.xyz)));
 gl_Position=projectionMatrix*eye;
}`
const shaftF=`
uniform float air;
uniform vec3 tint;
varying float falloff;
varying float density;
void main(){
 float cone=(1.-smoothstep(.06,1.,falloff))*.25+.18*exp(-10.*falloff);
 float soft=smoothstep(0.,.44,density);
 gl_FragColor=vec4(tint,air*cone*(.24+.76*soft));
 #include <colorspace_fragment>
}`

export function makeTender61(){
 const root=new T.Group(),cabin=new T.Group(),cloud=new T.Group(),assets=new Set()
 const keep=o=>{assets.add(o);return o}
 root.name='Nightjar / rescue transfer';cabin.name='Nightjar 07 / cabin and airframe'
 cloud.name='Nightjar / pressure on the cut'
 const ship=hull42(T,cabin,keep),gangway=makeGangway53(T),link=gangway.root
 link.name='Nightjar / Wren transfer span'
 root.add(cabin,link,cloud)
 root.visible=false
 // Any passengers are added to cabin by the caller. Both the stock
 // courtesy light and the rear reading lamp remain fixed to that frame.
 const glass=cabin.getObjectByName('NJ07 / laminated rain glass').material
 glass.uniforms.wet61={value:1}
 glass.fragmentShader=glass.fragmentShader.replace('uniform float clock,motor;', 'uniform float clock,motor,wet61;')
  .replace('float drop=','float drop=wet61*')
 const reading=new T.PointLight(0xffe2b7,1.92,2.87,1.7)
 reading.position.set(.20,2.857,1.69);reading.name='Nightjar / bench task light'
 cabin.add(reading)
 function mesh(parent,name,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(keep(g),keep(m));o.name='Nightjar / '+name
  o.position.set(x,y,z);parent.add(o);return o
 }
 const iron=new T.MeshStandardMaterial({color:0x334550,roughness:.44,metalness:.49})
 const enamel=new T.MeshStandardMaterial({color:0xc88d52,roughness:.36,metalness:.34})
 const diffuser=new T.MeshBasicMaterial({color:0xffe6ad})
 mesh(cabin,'strip housing',new T.BoxGeometry(.72,.052,.203),iron,.20,3.128,1.69)
 mesh(cabin,'reading strip',new T.BoxGeometry(.63,.032,.164),diffuser,.20,3.092,1.69)
 const uniforms={seconds:{value:0},force:{value:0},sea:{value:0},wind:{value:0},
  tint:{value:new T.Color()},air:{value:0}}
 function effect(vertexShader,fragmentShader){
  return keep(new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,transparent:true,
   side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,forceSinglePass:true}))
 }
 // Four separate wash discs use a single draw. They are unparented
 // from the aircraft altitude, which must not affect the water height.
 const rings=keep(new T.InstancedMesh(keep(new T.PlaneGeometry(7.9,7.9,16,16)),effect(filmV,filmF),4))
 rings.name='Nightjar / surface rings';cloud.add(rings)
 const tmp=new T.Object3D(),points=[],seeds=[]
 let seed=0x6115
 const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(const [i,[fan]] of ship.fans.entries()){
  const {x,z}=fan.position
  tmp.position.set(x,.02,z);tmp.rotation.x=-Math.PI/2;tmp.updateMatrix()
  rings.setMatrixAt(i,tmp.matrix)
  for(let n=0;n<320;n++){
   points.push(13+29*rng(),rng(),1.1+2.31*rng())
   seeds.push(x,z,rng()*tau,1.96+3.2*rng())
  }
 }
 const sprayG=keep(new T.BufferGeometry())
 sprayG.setAttribute('position',new T.Float32BufferAttribute(points,3))
 sprayG.setAttribute('plume',new T.Float32BufferAttribute(seeds,4))
 sprayG.boundingSphere=new T.Sphere(new V(),13)
 const spray=new T.Points(sprayG,effect(sprayV,sprayF))
 spray.name='Nightjar / salt spray';cloud.add(spray)
 const beams=effect(shaftV,shaftF)
 const bulb=new T.MeshBasicMaterial({color:new T.Color(2.7,3.05,3.17)})
 const up=new V(0,1,0),aim=new V(),where=new V()
 const lamps=[-1,1].map(side=>{
  const pivot=new T.Group()
  pivot.name='Nightjar / search head '+side
  pivot.position.set(side*.616,.358,-4.85);cabin.add(pivot)
  mesh(cabin,'gimbal',new T.CylinderGeometry(.185,.119,.257,14),iron,side*.616,.521,-4.85)
  mesh(pivot,'search housing',new T.CylinderGeometry(.171,.138,.209,24),iron)
  mesh(pivot,'guard',new T.CylinderGeometry(.178,.178,.043,24),enamel,0,.103)
  mesh(pivot,'Fresnel',new T.CylinderGeometry(.148,.145,.027,24),bulb,0,.131)
  const cone=mesh(pivot,'light in mist',new T.CylinderGeometry(1,1,1,28,1,true),beams)
  const light=new T.SpotLight(0xcceeff,48,36,.238,.63,1.83)
  light.name='Nightjar / sweep '+side
  light.position.set(0,.118,0);light.target.position.y=1
  pivot.add(light,light.target)
  return function scan(clock,a,progress){
   // A small lateral fan on descent. Near the boat point clear of the
   // passengers and keep the moving pools of light on the water.
   const scan=1+2.5*(1-progress)
   aim.set(side*(1.86+.76*scan*Math.sin(.52*clock))-.65*progress,
    -a.y,-6.85-scan*(.72+.42*Math.cos(.68*clock+side)))
   aim.sub(pivot.position)
   const length=aim.length()
   pivot.quaternion.setFromUnitVectors(up,aim.normalize())
   cone.position.y=.142+.5*length
   cone.scale.set(1,length,1)
   light.intensity=28+124*(1-progress)
   light.color.copy(uniforms.tint.value).lerp(bulb.color,.08)
   light.distance=length+6
  }
 })
 const north=new V(0,1,0),delta=new V(),right=new V(),out=new V(),basis=new T.Matrix4()
 function connect(b,a,t){
  // Handrails rise only after the aircraft ramp has fully telescoped.
  // The dock end is free to follow Wren's roll, pitch and heave.
  const d=smooth(t,13.12,14.35)
  link.visible=d>.0001
  if(!link.visible)return
  const foot=gate61(b)
  where.set(foot.x,foot.y,foot.z)
  link.position.copy(where).lerp(a.lip,d)
  delta.subVectors(where,link.position)
  link.scale.set(1,.075+.925*smooth(d,.18,.98),delta.length()/span)
  delta.normalize()
  right.crossVectors(north,delta).normalize();out.crossVectors(delta,right)
  link.quaternion.setFromRotationMatrix(basis.makeBasis(right,out,delta))
 }
 let disposed=false
 function step(b,t,weather=0){
  if(disposed)return
  root.visible=!!b&&Number.isFinite(t)&&t>=0
  if(!root.visible)return
  const a=airPose61(b,t),clock=b.time??t
  const [color,haze,wet]=weatherLight[weather]||weatherLight[0]
  cabin.position.set(a.x,a.y,a.z)
  cabin.rotation.set(0,a.heading,0,'YXZ')
  const low=1-smooth(a.y,2.5,17)
  uniforms.seconds.value=clock
  uniforms.sea.value=b.weather??0
  uniforms.wind.value=weather===3?3.95:weather===0?1.41:.5
  uniforms.air.value=haze
  glass.uniforms.wet61.value=weather===4?0:weather===1?.18:weather===2?.56:1
  uniforms.force.value=low*(.71+.15*wet)
  uniforms.tint.value.setHex(color)
  cloud.position.set(a.x,0,a.z)
  cloud.rotation.y=a.heading
  cloud.visible=low>.001
  const power=.779+.166*(1-low)+.048*Math.sin(clock*1.41)
  ship.step(clock,a.hatch,power,false)
  for(const scan of lamps)scan(clock,a,low)
  connect(b,a,t)
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.removeFromParent()
  gangway.dispose()
  cabin.clear();root.clear()
  for(const o of assets)o.dispose()
  assets.clear()
 }
 return {root,cabin,step,dispose}
}
