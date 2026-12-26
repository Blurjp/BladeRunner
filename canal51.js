// The last reach, from the municipal cold stores to the western graving
// docks. All geometry is in the same metre frame as the ferry controller.
import * as THREE from 'three'
import {channel51} from './tide51.mjs'

const common51=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 #include <fog_fragment>
`
const brick51=`
 attribute vec4 finish51;
 attribute vec3 tint51;
 varying vec4 pigment;
 varying vec3 wall;
 varying vec2 facade;
 varying vec3 orient;
 #include <fog_pars_vertex>
 void main(){
  vec4 v=instanceMatrix*vec4(position,1.);
  vec4 mvPosition=modelViewMatrix*v;
  gl_Position=projectionMatrix*mvPosition;
  wall=v.xyz;
  mat3 basis=mat3(instanceMatrix);
  vec3 spans=vec3(length(basis[0]),length(basis[1]),length(basis[2]));
  orient=normalize(basis*normal);
  vec2 extent=vec2(abs(normal.x)>.4?spans.z:spans.x,spans.y);
  facade=uv*extent/vec2(64.,53.6)+finish51.zw;
  pigment=vec4(tint51*finish51.y,finish51.x);
  #include <fog_vertex>
 }`
const masonry51=`
 varying vec4 pigment;
 varying vec3 wall;
 varying vec2 facade;
 varying vec3 orient;
 uniform sampler2D offices;
 uniform sampler2D grain;
 uniform float wet;
 #include <fog_pars_fragment>
 void main(){
  vec3 n=normalize(orient);
  float ceiling=max(n.y,0.);
  float street=exp(-max(wall.y-1.,0.)*.086);
  vec3 stone=pigment.rgb;
  vec3 illumination=vec3(.31,.42,.63)*(.64+.28*n.y+.3*n.x)+
    vec3(1.,.48,.26)*street*(.36+.21*cos(wall.x*.436));
  vec3 color=stone*illumination;
  if(pigment.a>.5){
   color=stone;
  }else{
   vec3 cameraRay=normalize(cameraPosition-wall);
   float glint=pow(max(0.,dot(reflect(-cameraRay,n),normalize(vec3(.56,.35,-.76)))),12.);
   color+=vec3(.093,.15,.23)*glint*(.45+wet);
   if(pigment.a<-.5&&abs(n.y)<.1){
    vec4 pane=texture2D(offices,facade);
    color=color*(.42+.6*pane.a)+pane.rgb*vec3(.86,.89,1.)*(.21+.89*stone.g);
   }else if(length(wall-cameraPosition)<145.){
    vec2 v=vec2(wall.x+wall.z*.72,wall.y+wall.z*.27);
    vec3 pat=texture2D(grain,v*.081).rgb;
    float stains=texture2D(grain,v*vec2(.09,.013)).b;
    color*=.72+.34*pat.r+.31*stains;
    float slick=ceiling*(.068+wet*.25)*(.4+stains);
    color+=vec3(.15,.28,.39)*slick*(.4+pat.b);
   }
  }
  gl_FragColor=vec4(color,1.);
  ${common51}
 }`
const tideVertex51=`
 uniform float clock51;
 uniform float wet;
 varying vec3 p;
 varying vec2 coast;
 attribute vec2 edge51;
 #include <fog_pars_vertex>
 void main(){
  float t=clock51;
  vec2 q=position.xz;
  float tide=sin(t*1.87+dot(q,vec2(.156,.11)));
  float crossSea=sin(t*2.83+dot(q,vec2(-.251,.19)));
  float swell=smoothstep(45.,133.,min(q.x,1470.-q.x));
  float openWater=smoothstep(12.,50.,min(q.x,1470.-q.x));
  float h=mix(.009,.065+.058*swell,openWater)*(1.+1.1*wet)*(.67*tide+.33*crossSea);
  p=position+vec3(0.,h+.012*sin(1.61*q.y+q.x-.946*t),0.);
  coast=edge51;
  vec4 mvPosition=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
 }`
// Intersect the reflected ray with a compressed vertical radiance map of
// each bank. The map and collision channel share the same edge samples.
// The second lookup adjusts the intersection along the curve. No second
// scene render or dependence on a framebuffer texture.
const tideFragment51=`
 uniform float clock51;
 uniform float wet;
 uniform vec4 pilot;
 uniform vec4 lamps;
 uniform sampler2D bankProfile;
 uniform sampler2D skyline;
 uniform sampler2D grain;
 varying vec3 p;
 varying vec2 coast;
 #include <fog_pars_fragment>
 vec3 quay(vec3 ray){
  float bank=step(0.,ray.z);
  float signZ=bank*2.-1.;
  float dz=max(.024,abs(ray.z));
  float d=max(0.,signZ*(mix(coast.x,coast.y,bank)-p.z));
  float travel=clamp(d/dz,.01,400.);
  vec2 bounds=texture2D(bankProfile,vec2((p.x+ray.x*travel+256.)/2048.,.5)).rg*160.-80.;
  float target=mix(bounds.x,bounds.y,bank);
  float slope=clamp(signZ*(target-p.z)-d,-travel*.23,travel*.23)/travel;
  travel=clamp(d/max(.014,dz-slope),.01,475.);
  float top=clamp(p.y+travel*max(.001,ray.y),0.,219.);
  vec2 radiant=vec2((p.x+ray.x*travel+256.)/2048.,.5*bank+(top+.55)/448.);
  vec3 image=texture2D(skyline,radiant,-1.16).rgb;
  float haze=exp(-travel*(.006+.005*wet))*(1.-smoothstep(172.,218.,top));
  return mix(vec3(.028,.057,.11),image*image*3.5+vec3(.006,.012,.027),haze);
 }
 float bell(float x){return exp(-x*x);}
 void main(){
  float dist=length(cameraPosition-p);
  vec3 eye=(cameraPosition-p)/max(dist,.001);
  vec2 q=p.xz;
  float t=clock51;
  vec3 longWave=texture2D(grain,q*.039+vec2(.023,-.057)*t).rgb;
  vec3 shortWave=texture2D(grain,q*.162+vec2(-.043,.072)*t).rgb;
  vec3 tiny=texture2D(grain,q*.533+vec2(.096,.142)*t).rgb;
  float choppy=mix(.83,1.54,wet);
  vec2 slopes=(longWave.rg-.5)*.092+(shortWave.gr-.5)*.068+
    (tiny.rg-.5)*(.023+.073*wet);
  slopes+=vec2(.009,.008)*cos(t*1.87+dot(q,vec2(.156,.11)))+
    vec2(-.009,.007)*cos(t*2.83+dot(q,vec2(-.251,.19)));
  vec2 v=q-pilot.xy;
  vec2 local=vec2(dot(v,pilot.zw),dot(v,vec2(-pilot.w,pilot.z)));
  float speed=abs(lamps.x),flow=smoothstep(.7,18.,speed);
  float run=local.x*(-sign(lamps.x));
  float axis=abs(local.y);
  float stern=smoothstep(3.,6.,run)*exp(-max(0.,run-6.)*.063);
  float rail=axis-1.18-.273*max(run-1.,0.);
  float comb=sin(8.2*rail+2.*longWave.b-2.3*t);
  float wake=bell(rail/(.53+.038*max(run,0.)))*stern;
  float wash=bell(axis/(1.1+.056*max(run,0.)))*stern;
  float bow=bell((axis-1.6)/.45)*bell((run+1.8)/3.2);
  slopes.y+=flow*sign(local.y)*(.174*wake*comb+.11*bow);
  vec3 n=normalize(vec3(slopes.x*choppy,1.,slopes.y*choppy));
  vec3 ray=reflect(-eye,n);
  float fresnel=.079+.91*pow(1.-clamp(dot(n,eye),0.,1.),3.4);
  vec3 reflected=quay(ray);
  vec3 deep=vec3(.004,.024,.036)*(.66+.55*longWave.b);
  vec3 color=deep+reflected*(.34+.68*fresnel);
  // Warm cabin spill, thin red and green quarter lights, the forward
  // work light and diffuse propeller wash. No lights added to the scene.
  float shimmer=.33+1.38*shortWave.b+.45*tiny.b;
  float footprint=bell(local.x/3.76)*bell((axis-1.82)/1.5);
  float prop=bell((local.x+4.94)/1.5)*bell(axis/2.);
  float cone=smoothstep(4.2,6.2,local.x)*bell(axis/(1.6+.157*max(local.x,0.)))*
             exp(-max(local.x-5.,0.)*.112);
  vec3 paint=local.y>0.?vec3(.04,.47,.32):vec3(.85,.054,.031);
  color+=shimmer*(lamps.y*(vec3(.41,.28,.14)*footprint+vec3(.15,.29,.33)*cone+
     paint*prop)+vec3(.072,.12,.13)*footprint);
  float eddy=flow*(wake*(.31+.29*comb)+wash*.66+bow*.54);
  color+=vec3(.25,.57,.62)*eddy*smoothstep(.19,.81,shortWave.b*.56+tiny.g*.54);
  float foam=exp(-4.9*abs(min(q.y-coast.x,coast.y-q.y)));
  color+=vec3(.13,.22,.24)*foam*smoothstep(.41,.81,shortWave.b);
  color+=vec3(.18,.30,.36)*lamps.z*footprint*shimmer;
  gl_FragColor=vec4(color,1.);
  ${common51}
 }`

function makeCanal51(){
 const T=THREE,root=new T.Group(),assets=new Set(),own=a=>(assets.add(a),a)
 root.name='The last reach / city and water'
 const {PI,cos,sin,max,min,exp,abs,floor,ceil}=Math,tau=2*PI
 const clamp=(v,a,b)=>min(max(v,a),b)
 let seed=70164033
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pick=a=>a[floor(rand()*a.length)]
 const V=T.Vector3,c=new T.Color(),dummy=new T.Object3D()
 const black=0x101c29,metal=0x46535b,slate=0x293e50,soil=0x514443,stone=0x62707a
 const mint=0x58e8dc,ice=0x79cfff,peach=0xffb464,red=0xff5033,rose=0xff588a,cream=0xffdfb2
 const profile=(x,s)=>{const {z,width}=channel51(x);return z+s*width}
 function image(bytes,w,h,repeat=false,minify=true){
  const t=own(new T.DataTexture(bytes,w,h))
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
  t.generateMipmaps=minify
  t.minFilter=minify?T.LinearMipmapLinearFilter:T.LinearFilter
  t.magFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 function makeGrain(){
  // Periodic aggregate capillary slopes. The B channel shares a broad
  // phase field with the street's concrete and the ship's wake.
  const size=128,p=new Uint8Array(size*size*4)
  const freqs=[[3,1,1.42],[5,-6,.67],[3,9,.89],[18,7,.39],[17,-34,.42],[-22,39,.24]]
  for(let i=0;i<size*size;i++){
   const x=tau*(i%size)/size,y=tau*floor(i/size)/size
   let a=0,b=0,g=0
   for(const [f,h,w] of freqs){
    a+=w*sin(x*f+y*h+2*cos(3*y))
    b+=w*sin(x*h-y*f+1.7*cos(4*x+y))
    g+=w*cos(x*h+y*f+2*cos(2*y+3*x))
   }
   for(let k=0;k<3;k++)p[i*4+k]=clamp(128+41*[a,b,g][k]+42*(rand()-.5),0,255)
   p[i*4+3]=255
  }
  return image(p,size,size,true)
 }
 function officeTexture(){
  const p=new Uint8Array(512*512*4)
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const tone=pick([0xffb76a,0xffdfba,0x91d2f0,0x66aaa6,0xffb76a])
   const level=rand()<(j%4===2?.57:.31)?.13+.72*rand()**2:.012
   c.setHex(tone)
   const curtain=floor(13*rand())
   for(let v=0;v<32;v++)for(let u=0;u<32;u++){
    const offset=((j*32+v)*512+i*32+u)*4
    const lit=u>2&&u<29&&u!==14&&v>6&&v<28
    let f=lit?level*.95*(v>8&&v<11?.53:v>27-curtain?.46:1):0
    if(lit&&v===26)f=level*1.25
    p[offset]=min(255,255*f*c.r);p[offset+1]=min(255,255*f*c.g);p[offset+2]=min(255,255*f*c.b)
    p[offset+3]=lit?53:v<2||u<2?131:v===30?227:191
   }
  }
  return image(p,512,512,true)
 }
 const atlasWidth=4096,bankPixels=new Uint8Array(atlasWidth*448*4)
 const depths=new Uint8Array(2048*4)
 for(let i=0;i<2048;i++){
  const x=i-255.5
  depths[4*i]=(profile(x,-1)+80)*255/160;depths[4*i+1]=(profile(x,1)+80)*255/160
  depths[4*i+3]=255
 }
 function reflect(s,x,y,w,h,hue,strength){
  const a=clamp(floor((x-w*.5+256)*2),0,atlasWidth)
  const b=clamp(ceil((x+w*.5+256)*2),0,atlasWidth)
  const lo=clamp(floor(y-h*.5),0,224),hi=clamp(ceil(y+h*.5),0,224)
  c.setHex(hue)
  const r=Math.sqrt(c.r)*strength,g=Math.sqrt(c.g)*strength,z=Math.sqrt(c.b)*strength
  const row=s<0?0:224
  for(let j=lo;j<hi;j++)for(let i=a;i<b;i++){
   const k=((row+j)*atlasWidth+i)*4
   bankPixels[k]=max(bankPixels[k],r);bankPixels[k+1]=max(bankPixels[k+1],g)
   bankPixels[k+2]=max(bankPixels[k+2],z);bankPixels[k+3]=255
  }
 }
 const grain={value:makeGrain()},wet={value:0},clock51={value:0}
 const pilot={value:new T.Vector4(5.7,0,1,0)},lamps={value:new T.Vector4(0,1,0,0)}
 function program(vertexShader,fragmentShader,uniforms){
  return own(new T.ShaderMaterial({vertexShader,fragmentShader,fog:true,
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...uniforms}}))
 }
 const city=program(brick51,masonry51,{offices:{value:officeTexture()},grain,wet})
 const water=program(tideVertex51,tideFragment51,{clock51,wet,grain,pilot,lamps,
  skyline:{value:image(bankPixels,atlasWidth,448)},bankProfile:{value:image(depths,2048,1,false,false)}})
 const cube=own(new T.BoxGeometry()),zones=[],messages=[],glows=[],routes=[]
 const lanes=[-1,1],up=new V(0,1,0),axis=new V()
 let batch=[]
 function piece(hue,x,y,z,w,h,d,style=0,power=1,turn=0,slope=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(turn?.isQuaternion)dummy.quaternion.copy(turn)
  else dummy.rotation.set(0,turn,0)
  dummy.updateMatrix()
  if(slope)dummy.matrix.elements[2]=w*slope
  c.setHex(hue)
  batch.push({m:dummy.matrix.clone(),c:[c.r,c.g,c.b],a:[style,power,(x*.013+.719)%1,.013*z]})
 }
 const lit=(hue,x,y,z,w,h,d,power=2.2)=>piece(hue,x,y,z,w,h,d,1,power)
 function line(hue,r,x,y,z,X,Y,Z,power=0){
  axis.set(X-x,Y-y,Z-z)
  const span=axis.length()
  dummy.quaternion.setFromUnitVectors(up,axis.normalize())
  piece(hue,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,span,r,power?1:0,power||1,dummy.quaternion)
 }
 function cast(g,pieces,n){
  const obj=own(new T.InstancedMesh(g,city,pieces.length)),a=[],b=[]
  obj.name=n
  for(const [i,o] of pieces.entries()){
   a.push(...o.c);b.push(...o.a);obj.setMatrixAt(i,o.m)
  }
  g.setAttribute('tint51',new T.InstancedBufferAttribute(new Float32Array(a),3))
  g.setAttribute('finish51',new T.InstancedBufferAttribute(new Float32Array(b),4))
  obj.computeBoundingSphere()
  root.add(obj)
  return obj
 }
 function swell(x0,x1){
  // Retain the water beneath the shoreward end of each pontoon.
  const P=[],UV=[],I=[],n=36,k=84
  for(let j=0;j<=k;j++){
   const x=x0+(x1-x0)*j/k,l=profile(x,-1),r=profile(x,1)
   const reach=x>-20&&x<29||x>1441&&x<1489?34.47:r
   for(let i=0;i<=n;i++){
    const p=j*(n+1)+i
    P.push(x,0,l-.34+(reach-l+.68)*i/n);UV.push(l,r)
    if(i&&j)I.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
   }
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('edge51',new T.Float32BufferAttribute(UV,2));g.setIndex(I)
  const m=new T.Mesh(g,water);m.name='Tidal reach '+x0;root.add(m)
  g.computeBoundingSphere();g.boundingSphere.radius+=.35
  return m
 }
 const districts=[
  ['Cold Chain','Ice Works','The Salt Cellar','Overnight Freight','Hake & Sons','Knuckle Wharf'],
  ['Glass Eel Line','Mariner House','Westbound','The Late Show','Waveform','Eel Market'],
  ['Flux Refining','Dock Labour','Arden Glass','Quench','Boiler House','Kiln Nine'],
  ['Arcade Hotel','Long Distance','Club Static','Hotel Europa','Newsreel','Velvet Room'],
  ['Night Clinic','Seven Bells','Four Winds','Georgian Arcade','All Hours','Millfield'],
  ['Jubilee Locks','Sailmakers','Water Taxi','Aurora','Breakers Club','Pumping Hall'],
  ['Spur Freight','Chandlers','West Kitchens','Dry Dock','Pier Road','Beacon Court']
 ]
 const styles=[[peach,ice],[mint,peach],[red,peach],[rose,ice],[ice,rose],[mint,red],[peach,mint]]
 function district(x){return clamp(floor((x+10)/213),0,6)}
 function mark(x,y,z,w,h,s,text,hue){
  messages.push({x,y,z,w,h,s,text,hue})
  reflect(s,x,y,w,h,hue,206)
  if(w>11)glows.push([x,y,z-s*.5,hue,min(12,w*.74),.09])
 }
 function quay(x,s,layers){
  const z=profile(x,s),delta=(profile(x+2,s)-profile(x-2,s))/4
  batch=layers[1]
  const cut=s===1&&(x>=-14&&x<=24||x>=1446&&x<=1484)
  const e=cut?34.14:z
  piece(0x314050,x,-.74,e+s*6,4.04,5.36,12.04,0,1,0,delta)
  piece(0x252e37,x,1.94,z+s*14,4.04,.09,6,0,1,0,delta)
  if(cut)return
  const tone=styles[district(x)][s===1?1:0]
  piece(black,x,.038,z+s*.08,4.04,.72,.13,0,1,0,delta)
  piece(stone,x,2.04,z+s*.56,4.03,.21,1.08,0,1,0,delta)
  piece(0x594e46,x,.93,z+s*.119,.28,2.25,.21)
  // Deep vertical rubbing strakes and skimmer stripes, safety strip.
  if((x-2)%8===0){
   piece(black,x-1,1,z+s*.19,.55,2.42,.39)
   lit(peach,x-1,1.91,z+s*.01,.56,.122,.04,.66)
  }
  const lamp=(x-2)%24===0
  if(lamp){
   const h=5.81+rand()*1.7
   piece(slate,x,h*.5+2,z+s*1.45,.126,h,.126)
   line(metal,.119,x,h+1.36,z+s*1.45,x,h+2.2,z+s*.47)
   lit(tone,x,h+2.15,z+s*.47,1.44,.127,.327,3.64)
   lit(peach,x,1.65,z+s*.03,1.98,.124,.06,2.6)
   reflect(s,x,h+2.12,1.89,1.72,tone,251)
   reflect(s,x,1.65,1.97,.4,peach,218)
   reflect(s,x,3.3,5.5,4.9,tone,83)
   glows.push([x,h+2.14,z+s*.44,tone,4.81,.24],[x,1.65,z-s*.18,peach,2.9,.18])
  }
  batch=layers[2]
  // A raised service walk, steel rails and asphalt lane paint.
  piece(0x64696b,x,2.01,z+s*1.95,4.02,.14,1.82,0,1,0,delta)
  piece(0xb7b6a3,x,1.962,z+s*6.5,1.93,.034,.114,0,1,0,delta)
  piece(metal,x,2.59,z+s*.6,.094,1.08,.094)
  for(const h of [2.67,3.11])piece(slate,x,h,z+s*.6,4.04,.072,.071,0,1,0,delta)
  if((x-2)%16===0){
   for(const dx of [-.32,.32])piece(metal,x+dx,1.23,z+s*.067+dx*delta,.066,2.34,.066)
   for(let j=0;j<7;j++)piece(0xbd8252,x,.26+j*.337,z+s*.028,.68,.059,.051,0,1,0,delta)
  }else if(rand()<.4){
   const h=.66+rand()*.6
   piece(pick([slate,soil,metal]),x,2.11+h*.5,z+s*1.61,1.24,h,.68)
   piece(black,x,h+2.14,z+s*1.61,1.28,.075,.715)
  }
 }
 function building(x,w,h,d,s,layers,index){
  const at=profile(x,s)
  const edge=s*max(s*at,s*profile(x-w*.5,s),s*profile(x+w*.5,s))
  const offset=12+rand()*3.2+(s<0&&x>1488&&x<1535?39:0),front=edge+s*offset,center=front+s*d*.5
  const mood=district(x),tone=styles[mood][index%2]
  const grey=pick([slate,0x404d5a,0x314557,0x4c494a,0x3c4656,0x484e59])
  const warehouse=mood===2||mood===0||mood===6
  if(warehouse&&rand()<.53)h=10+rand()*9
  batch=layers[0]
  piece(grey,x,h*.5+1,center,w,h,d,-1)
  piece(black,x,h+1.1,center,w+.72,.45,d+.73)
  const wing=rand()
  if(wing<.67){
   piece(metal,x-w*.13,h+2.4,center,w*.44,2.58,d*.55)
   piece(0x903528,x+w*.28,h+4,center,.49,6,.49)
   lit(red,x+w*.28,h+7,center,.53,.54,.53,2.87)
  }
  // A thin skin of brass outriggers cuts strong profiles against the
  // skyline. Upper decks break up the mass of the office blocks.
  for(const r of lanes)piece(black,x+w*r*.471,h*.5+1,front,w*.032,h,.63)
  reflect(s,x,h*.5,w,h,grey,51)
  for(let y=7;y<h;y+=3.45){
   for(let j=0;j<4;j++)if(rand()<.54)
    reflect(s,x+w*((j+.5)/4-.5),y,w*.177,1.86,pick([tone,peach,cream,ice]),69+rand()*82)
  }
  batch=layers[1]
  piece(soil,x,4.46,front,w+.15,5.4,1.41)
  piece(black,x,6.37,front-s*.94,w+.24,.49,2.67)
  for(const r of [-1,0,1]){
   const u=x+r*w*.32
   const warm=pick([cream,peach,tone])
   lit(warm,u,4.11,front-s*.732,w*.274,2.46,.16,.18+rand()*.44)
   piece(black,u,4.12,front-s*.874,.13,2.53,.124)
   reflect(s,u,4.11,w*.27,2.46,warm,93+rand()*40)
  }
  const vertical=!warehouse&&h>26&&rand()<.56
  if(vertical){
   const v=x+w*.432,y=7.1+min(23,h-10)*.5
   piece(black,v,y,front-s*1.62,1.32,2*y-14.2,2.97)
   lit(tone,v,y,front-s*3.13,.68,2*y-14.25,.075,2.16)
   reflect(s,v,y,1,2*y-14,tone,241)
   for(let i=0;i<5;i++)piece(black,v,7.9+(y-7.9)*i*.5,front-s*3.3,.82,.217,.1)
  }
  if(index%3!==2){
   const banner=index%4===0&&h>20,H=banner?min(w*.38,h-12):1.21
   const W=banner?w*.85:w*.586,dy=banner?8.29+H*.5:6.68
   const msg=districts[mood][((floor(x/24)+(s>0?3:0))%6+6)%6]
   piece(black,x,dy,front-s*2.23,W+.53,H+.33,.414)
   mark(x,dy,front-s*2.46,W,H,s,msg,tone)
   lit(tone,x,dy-H*.5-.12,front-s*2.49,W,.14,.08)
  }
  batch=layers[2]
  for(const r of lanes){
   piece(metal,x+w*r*.38,5.7,front-s*1.2,.09,.92,2.3)
   piece(black,x+w*r*.47,4.12,front-s*1.07,.34,4.12,.57)
  }
  for(let j=8;j<h-2;j+=9.4){
   const l=rand()*.46+.37
   piece(metal,x,j,front-s*.4,w*l,.29,1.75)
   if(warehouse||j===8)lit(tone,x,j-.146,front-s*1.32,w*l*.71,.094,.06,.64)
  }
  if(warehouse){
   piece(metal,x-w*.24,h+2.2,center-s*4.21,4.31,3.6,4.46)
   for(let i=0;i<4;i++)piece(black,x-w*.24,h+1.04+i*.7,center-s*6.48,3.8,.23,.12)
  }
 }
 function spire(x,z,h,w,s,shade){
  const l=pick([.87,1.17,.74,1.31]),d=w*l
  piece(pick([0x3c4b5c,slate,0x394152]),x,h*.5-2,z,w,h+4,d,-1)
  const r=.42+.51*rand(),top=h+10+rand()*24
  piece(0x344556,x,(top+h)*.5,z,w*r,top-h,d*.81,-1)
  if(rand()<.58)lit(shade,x,h+1,z,w+.14,.46,d+.23,1.57)
  if(rand()<.63){
   piece(black,x,top+7,z,.64,15,.64)
   lit(red,x,top+14.8,z,.94,.99,.94,3)
  }
  if(rand()<.46){
   lit(shade,x-w*.41,h*.65,z-s*(d*.5+.04),.54,h*.68,.21,1.3)
   reflect(s,x-w*.41,h*.82,1.4,h*.38,shade,129)
  }
  for(let i=0;i<21;i++){
   const y=h*rand(),width=w*.21*rand()+1
   reflect(s,x+(rand()-.5)*w,y,width,2,pick([cream,shade,ice,peach]),40+61*rand())
  }
 }
 const crossings=[[173,19,0,'Glass Eel'],[421,29,1,'Refinery'],[673,15,2,'Arcade'],
  [896,23,3,'Cable ferry'],[1142,32,0,'Night Mail'],[1330,16,4,'The western gates']]
 function bridge(x,height,kind,title,layers){
  const {z,width}=channel51(x),D=width+4.4,accent=[ice,peach,rose,mint,red][kind]
  const H=height,train=kind===0||kind===2
  const span=(color,y,dx,w,h)=>piece(color,x+dx,y,z,w,h,D*2)
  const beam=(color,...args)=>line(color,...args)
  batch=layers[0]
  if(kind===1){
   for(const d of [-3,0,3]){
    const r=1.35+.39*(d+3)
    piece(metal,x+d,H+r,z,r*.81,r*.81,2*D)
    const twist=new T.Quaternion().setFromAxisAngle(new V(0,0,1),PI*.25)
    piece(0x855137,x+d,H+r,z,r*.81,r*.81,2*D,0,1,twist)
    for(let j=-3;j<4;j++)piece(black,x+d,H+r,z+j*D*.25,r,r,.32)
   }
  }
  span(black,H-1.07,0,8.67,1.22)
  span(soil,H-.26,0,9.1,.45)
  for(const s of lanes){
   const Z=z+s*D,X=x+s*4
   const crest=H+(kind===3?36:kind===4?21:kind===1?14:6.2)
   if(train){
    for(const u of lanes)piece(metal,x+u*3.14,crest*.5,Z,1.8,crest,3.04)
    piece(black,x,H+5.39,Z,8.16,1.62,3.09)
    piece(slate,x,H*.5,Z,7.8,H,3.03)
    piece(black,x,H-.83,Z+s*4.7,6.71,1.31,9.4)
   }else piece(0x374957,x,crest*.5,Z,8.1,crest,3.04,-1)
   piece(metal,x,H*.5,Z-s*1.32,5.78,H,1.37)
   lit(accent,x,crest-.45,Z,8.75,.57,3.27)
   reflect(s,x,crest,9,.91,accent,204)
   lit(accent,x-4.17,H*.55,Z,.39,H*.71,1.09)
   reflect(s,x-4.17,H*.55,1.17,H*.69,accent,231)
   for(const a of lanes){
    const f=z+a*(D-1.66)
    if(kind===3){
     for(let j=1;j<=8;j++){
      beam(0x98b3b9,.13,X,crest-.89,f,X,H+.17,f-a*(D-.7)*j/8)
     }
     piece(metal,X,crest*.5,f,.83,crest,1.1)
     lit(red,X,crest+.27,f,.48,.53,.48)
    }
    if(kind===4){
     beam(metal,.59,X,H+17,f,X,H+.51,z)
     lit(accent,X,H+8.5,f,.51,16.7,.54,1.65)
    }
   }
   lit(accent,X,H-.55,z,.33,.13,D*1.95,1.97)
   if(kind!==3){
    const d=kind===2?3.01:4.25
    piece(slate,X,H+d,z,.57,.71,2*D)
    for(let j=0;j<12;j++){
     const v=z-D+(D*2)*j/12
     beam(j%2?metal:slate,.31,X,H+(j%2?d:0),v,X,H+(j%2?0:d),v+D/6)
    }
   }
   for(let j=-3;j<=3;j++){
    const v=z+D*j*.245
    piece(black,X,H-1.56,v,.79,.72,1.16)
    lit(j===0?mint:peach,X,H-1.94,v,.69,.12,.96,2.3)
    glows.push([X,H-2.1,v,peach,3.88,.17])
   }
   if(train)span(metal,H,s,1.9,.19)
   if(kind===4)span(slate,H+17,0,7.41,1.14)
   if(!train)piece(black,x,H+5.86,Z,9.81,1.92,4.67)
  }
  batch=layers[1]
  for(let i=-4;i<5;i++){
   const v=z+D*i*.22
   piece(black,x,H-1.74,v,8.19,.43,.38)
   if(i%2===0)lit(cream,x,H-1.99,v,5.67,.08,.28,1.82)
  }
  if(train)routes.push({x,z,H,title})
 }
 function crane(x,s,height){
  const z=profile(x,s)+s*8,w=height,h=height*.56
  const z1=z-s*4.24,z2=z+s*3.83
  for(const q of lanes){
   piece(slate,x+q*1.91,h*.5,z1,.66,h,.8)
   piece(slate,x+q*1.91,h*.5,z2,.66,h,.8)
   line(metal,.43,x+q*1.91,h-1,z2,x+q*1.91,7,z1)
  }
  piece(slate,x,h-1.41,z,5.05,1.36,9.17)
  piece(soil,x,h,z,8.2,3.1,6.23)
  for(const q of lanes){
   const X=x+q*1.92
   line(0xbe733c,.86,X,h+1,z,X,w,z-s*3.5)
   line(0xc37c42,.66,X,h+2,z+s*8.4,X,h+5,z-s*20)
   line(slate,.118,X,w,z-s*3.5,X,h+5,z-s*20)
   line(slate,.142,X,w,z-s*3.5,X,h+2,z+s*8.4)
   lit(red,X,w,z-s*3.5,.58,.71,.58)
  }
  piece(black,x,h+2,z+s*7.12,4.22,4,5.32)
  lit(peach,x,h+1.49,z-s*2.03,3.74,1.41,2.62,.83)
  for(const q of lanes)line(black,.074,x+q*1.33,h+5,z-s*16,x+q*1.04,h-4,z-s*16)
  piece(0xa45f37,x,h-4,z-s*16,3.16,.77,.67)
 }
 for(let left=-240;left<1680;left+=120){
  const layers=[[],[],[]]
  for(const s of lanes){
   for(let i=left+2;i<left+120;i+=4)quay(i,s,layers)
   for(let i=0;i<5;i++){
    const x=left+12+i*24+rand()*3-1.5
    building(x,17+rand()*5,16+rand()**2*59,14+rand()*9,s,layers,i)
   }
   batch=layers[0]
   for(let i=0;i<8;i++){
    const x=left+12+i%4*30+rand()*8
    spire(x,profile(x,s)+s*(57+floor(i/4)*56+rand()*19),46+143*rand()**1.58,
     15+rand()*12,s,pick(styles[district(x)]))
   }
   for(let i=0;i<3;i++){
    const x=left+i*40+18
    spire(x,s*(199+105*rand()),141+rand()*170,32+23*rand(),s,pick([mint,peach,ice,rose]))
   }
  }
  for(const cross of crossings)if(cross[0]>=left&&cross[0]<left+120)bridge(...cross,layers)
  for(const [x,s,h] of [[67,-1,32],[101,1,41],[336,1,49],[374,1,39],[983,-1,37],[1371,1,45],[1401,1,34],[1542,-1,42]]){
   if(x>=left&&x<left+120){batch=layers[0];crane(x,s,h)}
  }
  // Stop the view beyond the end basins with a pair of lock houses.
  if(left===-120||left===1440){
   const x=left<0?-41:1511
   batch=layers[0]
   for(const s of lanes){
    piece(slate,x,19,s*20,18,43,19,-1)
    lit(peach,x,25,s*19,18.2,.7,18)
   }
   piece(metal,x,5,0,14,13,27)
   for(let i=0;i<6;i++)piece(black,x,1.6*i+.76,0,14.2,.52,25)
   lit(red,x,11.53,0,14.4,.23,27)
  }
  const m=layers.map((list,id)=>cast(own(cube.clone()),list,
    ['Skyline ','Waterfront ','Street fixtures '][id]+left))
  zones.push({x:left+60,m,sea:swell(left,left+120)})
 }
 // One atlas contains every municipal sign and theatre marquee. Their
 // front normals point toward the channel, so neither bank reads backwards.
 function signage(){
  const words=[...new Set(messages.map(m=>m.text))]
  const w=384,h=120,cols=4,rows=ceil(words.length/cols)
  const canvas=globalThis.document?.createElement?.('canvas')
  let tex=null
  if(canvas){
   canvas.width=cols*w;canvas.height=rows*h
   const a=canvas.getContext('2d')
   if(a){
    for(const [i,text] of words.entries()){
     a.save();a.translate(w*(i%cols),h*floor(i/cols))
     a.fillStyle=i%3===2?'#27333d':'#101922';a.fillRect(0,0,w,h)
     a.strokeStyle='#90adba';a.lineWidth=2;a.strokeRect(6,6,w-12,h-12)
     a.globalAlpha=.73
     for(let j=0;j<8;j++)a.fillRect(12+13*j,13,10,4)
     a.globalAlpha=1;a.fillStyle='#ffffff';a.textAlign='center'
     a.shadowColor='#99cadd';a.shadowBlur=6
     a.font=i%3===1?'italic bold 52px serif':'bold 56px sans-serif'
     a.fillText(i%3===1?text:text.toUpperCase(),w*.5,72,w-27)
     a.shadowBlur=0;a.font='14px monospace';a.fillStyle='#cbdddb'
     a.fillText(['NIGHT SERVICE','WESTERN REACH','OPEN ALL HOURS','QUAY ENTRANCE'][i%4],w*.5,100)
     a.restore()
    }
    tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
   }
  }
  const P=[],C=[],I=[],U=[]
  for(const [i,m] of messages.entries()){
   const n=words.indexOf(m.text),j=i*4
   c.setHex(m.hue).multiplyScalar(1.68)
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    P.push(m.x-m.s*(u-.5)*m.w,m.y+(v-.5)*m.h,m.z)
    C.push(c.r,c.g,c.b)
    U.push((n%cols+.01+.98*u)/cols,1-(floor(n/cols)+.984-.968*v)/rows)
   }
   I.push(j,j+1,j+2,j,j+2,j+3)
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I)
  const m=new T.Mesh(g,own(new T.MeshBasicMaterial({map:tex,vertexColors:true})))
  m.name='Marquees / '+words.length+' addresses';root.add(m)
 }
 signage()
 // Anchored in view space, additive only. Transparent pixels do not
 // occlude pedestrians or the ferry when crossing a lamp's falloff.
 function pools(){
  const P=[],U=[],I=[],C=[]
  for(const [i,[x,y,z,hue,d,opacity]] of glows.entries()){
   c.setHex(hue)
   const j=i*4
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    P.push(x,y,z);U.push(u,v);C.push(c.r*opacity,c.g*opacity,c.b*opacity,d)
   }
   I.push(j,j+1,j+2,j,j+2,j+3)
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('corona51',new T.Float32BufferAttribute(C,4));g.setIndex(I)
  const m=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{wet},vertexShader:`
   attribute vec4 corona51;
   varying vec2 offset51;
   varying vec3 light51;
   uniform float wet;
   void main(){
    vec4 pos=modelViewMatrix*vec4(position,1.);
    float atten=exp(-.000024*pos.z*pos.z);
    light51=corona51.rgb*atten*(1.+wet*.47);
    offset51=uv;
    pos.xy+=uv*corona51.a*.5*(1.+wet*.23);
    gl_Position=projectionMatrix*pos;
   }`,fragmentShader:`
   varying vec2 offset51;
   varying vec3 light51;
   void main(){
    float d=length(offset51);
    float a=pow(max(0.,1.-d),3.);
    gl_FragColor=vec4(light51,a);
   }`}))
  const obj=new T.Mesh(g,m);obj.name='Quayside / salt haze';root.add(obj)
 }
 pools()
 // Bake each moving assembly once. Only its root matrix is sent to the GPU
 // per frame. The same program handles cars, foot traffic and aircraft.
 function rolling(name,capacity,paint){
  batch=[];paint()
  const P=[],N=[],I=[],A=[],C=[],U=[],v=new V(),normals=new T.Matrix3()
  for(const b of batch){
   const first=P.length/3
   const {position,normal}=cube.attributes
   normals.getNormalMatrix(b.m)
   for(let j=0;j<position.count;j++){
    v.fromBufferAttribute(position,j).applyMatrix4(b.m);P.push(v.x,v.y,v.z)
    v.fromBufferAttribute(normal,j).applyMatrix3(normals).normalize();N.push(v.x,v.y,v.z)
    C.push(...b.c);A.push(...b.a);U.push(0,0)
   }
   for(const ix of cube.index.array)I.push(ix+first)
  }
  const g=own(new T.BufferGeometry())
  for(const [name,data,n] of [['position',P,3],['normal',N,3],['uv',U,2],['tint51',C,3],['finish51',A,4]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(I)
  const vehicle=own(new T.InstancedMesh(g,city,capacity))
  vehicle.instanceMatrix.setUsage(T.DynamicDrawUsage);vehicle.frustumCulled=false
  vehicle.count=0;vehicle.name=name;root.add(vehicle)
  return vehicle
 }
 const commuter=rolling('Glass Eel / all stations',24,()=>{
  piece(0x7a736b,0,1.84,0,2.84,2.86,11.92)
  piece(slate,0,3.34,0,2.54,.29,11.6)
  piece(black,0,.43,0,2.42,.73,11.1)
  for(const s of lanes){
   lit(cream,1.43*s,2.02,0,.069,1.09,11.48,1.23)
   lit(peach,1.48*s,1.08,0,.07,.14,11.85)
   for(let j=-3;j<4;j++)piece(slate,s*1.47,2.05,j*1.65,.09,1.48,.21)
   for(const z of [-3.7,3.7])piece(black,1.5*s,1.75,z,.12,2.43,.82)
   lit(ice,s*1.17,.93,5.98,.25,.18,.23,3.13)
  }
 })
 function van(taxi){
  piece(taxi?0xbd6740:slate,0,.62,0,4.75,.82,1.76)
  piece(black,.18,.23,0,4.29,.36,1.68)
  piece(0x182632,.11,1.23,0,3.39,.64,1.64)
  piece(taxi?0x965835:0x768591,.03,1.61,0,3.19,.17,1.71)
  if(taxi)lit(peach,0,1.81,0,.37,.19,.77)
  else piece(0x475d6b,-.74,1.38,0,3.14,1.51,1.84)
  for(const s of lanes){
   lit(cream,2.402,.74,s*.57,.12,.193,.54,3.6)
   lit(red,-2.392,.65,s*.57,.106,.22,.47,2.84)
   lit(taxi?peach:mint,.9,1.32,s*.873,.87,.42,.08,.44)
   if(taxi)lit(ice,-.51,1.31,s*.873,1.5,.42,.08,.32)
   for(const x of [-1.5,1.56])piece(black,x,.29,s*.82,.67,.59,.26)
  }
 }
 const cabs=rolling('Water taxis / landside',48,()=>van(true))
 const couriers=rolling('Municipal parcels',48,()=>van(false))
 function skiff(freight){
  piece(freight?0x7f674a:0x516473,0,.46,0,7.1,1.29,2.24)
  piece(0x192331,1.35,1.42,0,3.87,.79,1.98)
  piece(slate,.56,1.96,0,3.21,.45,2.11)
  if(freight){
   piece(soil,-1.87,1.05,0,4.83,2.2,3.1)
   for(let j=0;j<7;j++)piece(black,-3.97+.71*j,1.06,0,.17,2.34,3.25)
  }
  for(const s of lanes){
   line(metal,.52,-1.67,.84,s*1.04,-2.65,1.41,s*3.49)
   piece(black,-1.93,1.53,s*3.53,3.23,1.11,1.07)
   piece(0x7e8489,-1.74,1.84,s*3.53,2.72,.66,1.19)
   lit(freight?peach:mint,-3.61,1.43,s*3.53,.24,.68,.73,4.14)
   lit(freight?red:ice,-4.42,1.43,s*3.53,1.67,.079,.13,1.92)
   lit(cream,3.65,.49,.65*s,.34,.27,.38,3.1)
   lit(ice,2.22,1.34,1.036*s,1.53,.59,.173,.78)
   lit(s<0?red:mint,-.33,1.94,3.53*s,.28,.22,.31)
   piece(black,.17,.019,s*1.23,3.2,.26,1.08)
  }
 }
 const express=rolling('Air express / two seats',14,()=>skiff(false))
 const haulers=rolling('Vertical freight',14,()=>skiff(true))
 function walker(cape){
  piece(cape?0xb6683b:slate,0,1.12,0,.33,.64,.44)
  piece(cape?0x885336:0x453a39,.03,1.61,0,.22,.28,.23)
  for(const s of lanes){
   piece(black,s*.116,.446,s*.108,.147,.794,.142)
   line(cape?soil:slate,.12,0,1.36,s*.247,-s*.17,.79,s*.259)
  }
  if(cape){
   lit(cream,0,1.08,0,.345,.064,.463,.65)
   piece(soil,0,1.73,0,.331,.14,.32)
  }else{
   piece(black,.147,1.65,.23,.029,1.21,.029)
   piece(0x304155,.093,2.09,0,.94,.158,.76)
   piece(0x253449,.093,2.18,0,.72,.096,.48)
  }
 }
 const workers=rolling('Early shift',64,()=>walker(true)),people=rolling('Umbrellas',64,()=>walker(false))
 const mobile=[commuter,cabs,couriers,express,haulers,workers,people]
 function set(obj,x,y,z,angle,size=1,bank=0,tilt=0){
  if(obj.count>=obj.instanceMatrix.count)return
  dummy.position.set(x,y,z);dummy.scale.setScalar(size);dummy.rotation.set(bank,angle,tilt,'YXZ')
  dummy.updateMatrix();obj.setMatrixAt(obj.count++,dummy.matrix)
 }
 const wrap=(n,L)=>((n%L)+L)%L
 const foot=Array.from({length:138},(_,i)=>({
  home:44+floor(i*.5)*20.2,s:i%2?1:-1,phase:rand()*tau,k:.91+rand()*.17
 }))
 function motion(t,x){
  for(const o of mobile)o.count=0
  for(const r of routes){
   if(abs(r.x-x)>395)continue
   const v=wrap(t*16.82+r.x*1.52,407)-150
   for(let j=0;j<6;j++)set(commuter,r.x,r.H+.16,r.z+v-j*12.13,0)
  }
  for(const s of lanes){
   for(let j=0;j<42;j++){
    const dir=j%2?1:-1
    const u=wrap(j*40.5+t*dir*(j%2?13:10.4)+s*11+sin(j)*7.3,1701)-113
    if(abs(u-x)>296)continue
    const road=profile(u,s)+s*(dir===1?7.19:9.32)
    const turn=-Math.atan((profile(u+1,s)-profile(u-1,s))*.5)
    set(j%4===1||j%4===2?cabs:couriers,u,1.992,road,turn+(dir===1?0:PI),1,.004*sin(4*t+j))
   }
   for(let j=0;j<9;j++){
    const u=wrap(j*212+t*s*(s>0?39.3:26.81),1908)-219
    if(abs(u-x)>649)continue
    const {z}=channel51(u)
    const yaw=-Math.atan(.5*(channel51(u+1).z-channel51(u-1).z))
    const freight=j%3===2
    const h=67+(s===1?0:14)+(freight?28:0)+1.74*cos(j+t*.38)
    set(freight?haulers:express,u,h,z+8*s,yaw+(s===1?0:PI),freight?1.77:1.34,yaw*.61,.037*sin(t*.56+j))
   }
  }
  for(const {home,s,phase,k} of foot){
   if(abs(home-x)>164)continue
   const v=phase+t*.127,u=home+8.41*sin(v),y=t*9.61+phase
   const sign=cos(v)>0?1:-1
   const road=profile(u,s)+s*2.32
   set(phase>3?people:workers,u,2.044+.039*abs(cos(y)),road,sign===1?0:PI,k,.044*sin(y),.056*sin(y))
  }
  for(const o of mobile){
   o.visible=!!o.count
   if(o.visible)o.instanceMatrix.needsUpdate=true
  }
 }
 let disposed=false
 function update(b,cam,dt){
  if(disposed)return
  const x=cam?.parent?cam.getWorldPosition(axis).x:cam?.position?.x??b.x,t=b.time
  wet.value=clamp(b.weather||0,0,1);clock51.value=t
  pilot.value.set(b.x,b.z,cos(b.heading),-sin(b.heading))
  lamps.value.set(b.speed,+b.lights,b.impact||0,0)
  for(const z of zones){
   const d=abs(x-z.x)
   z.m[0].visible=d<820;z.m[1].visible=d<516;z.m[2].visible=d<218
   z.sea.visible=d<780
  }
  motion(t,x)
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const o of assets)o.dispose()
  assets.clear()
 }
 update({x:5.7,z:0,heading:0,time:0,speed:0,lights:true},null,0)
 return {root,update,dispose}
}
export {makeCanal51}
