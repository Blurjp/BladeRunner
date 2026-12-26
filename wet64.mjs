import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
export function dice64(seed){return ()=>{seed=1664525*seed+1013904223>>>0;return seed/4294967296}}
export function paint64(w,h,draw,srgb=true){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c)
 if(srgb)tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
function aggregate(){
 const r=dice64(62)
 const tex=paint64(512,512,(c,w,h)=>{
  const m=c.createImageData(w,h)
  for(let p=0;p<m.data.length;p+=4){
   m.data[p]=r()*255;m.data[p+1]=r()*255;m.data[p+2]=80+r()*140;m.data[p+3]=255
  }
  c.putImageData(m,0,0)
  for(let i=0;i<1450;i++){
   c.fillStyle=i%2?'#1c161738':'#c8cbcc48'
   c.fillRect(r()*512,r()*512,r()*11,.7)
  }
  for(let i=0;i<14;i++){
   let x=r()*512,y=r()*512
   c.beginPath();c.moveTo(x,y);c.strokeStyle='#080d1555';c.lineWidth=.3+1.6*r()
   for(let n=0;n<14;n++)c.lineTo(x+=r()*8,y+=r()*17-7)
   c.stroke()
  }
 },false)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
// The road is a single reflection plane. Its noise map stores aggregate and cracks.
// Distortion, contact shadows, tyre wear, paint, film and lamp scatter are evaluated in metres.
export function pavement64(scene){
 const shader=Reflector.ReflectorShader
 const wet=new Reflector(new T.PlaneGeometry(522,16.6),{textureWidth:768,textureHeight:448,clipBias:.002,multisample:0,
 shader:{...shader,uniforms:{...shader.uniforms,stones:{value:null},clock:{value:0},sky:{value:0},cars:{value:Array.from({length:12},()=>new T.Vector4())},lamps:{value:Array.from({length:12},()=>new T.Vector4())},tints:{value:Array.from({length:12},()=>new T.Color())}},
 vertexShader:'varying vec3 world;\n'+shader.vertexShader.replace('void main() {','void main() { world=(modelMatrix * vec4(position,1.)).xyz;'),
 fragmentShader:`
 uniform sampler2D tDiffuse,stones;
 uniform vec4 cars[12],lamps[12];
 uniform vec3 tints[12];
 uniform float clock,sky;
 varying vec4 vUv;
 varying vec3 world;
 float h(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float band(float edge,float d){return 1.-smoothstep(edge-.009,edge+.016,d);}
 void main(){
  vec2 p=world.xz;float z=abs(p.y);
  float d=length(world-cameraPosition);
  vec3 grain=texture2D(stones,p*.33).rgb;
  vec3 blot=texture2D(stones,p*.021).rgb;
  vec3 stain=texture2D(stones,p*.007).rgb;
  float fade=1.-smoothstep(6.,42.,d);
  float tyre=band(.155,abs(abs(mod(z+.04,3.83)-1.9)-.83));
  float mask=blot.r*.62+stain.g*.36+grain.b*.09+tyre*.044;
  float film=smoothstep(.481,.606,mask);
  float damp=sky>1.5?.46:sky>.5?.65:1.;
  vec2 drop=p*2.55;
  float seed=h(floor(drop));
  float age=fract(clock*1.32+seed*4.);
  vec2 cell=fract(drop)-.5;
  float wave=length(cell)-age*.45;
  vec2 ring=sky<.5&&seed>.66?cell*exp(-wave*wave*980.)*(1.-age):vec2(0.);
  vec2 uv=vUv.xy/vUv.w;
  vec2 offset=(grain.rg-.5)*mix(.04,.008,film)+(blot.gb-.5)*.029+ring*.29;
  vec2 b=uv+offset*vec2(.15,1.)*(.32+.68*fade);
  float smear=(.002+.012*(1.-film))*(.3+.7*fade);
  vec3 refl=texture2D(tDiffuse,b).rgb*.37;
  for(int i=1;i<=3;i++){
   vec2 a=vec2(0.,float(i)*smear);
   refl+=(texture2D(tDiffuse,b+a).rgb+texture2D(tDiffuse,b-a).rgb)*.105;
  }
  float split=band(.084,abs(z-3.86))*step(mod(p.x+.8,5.5),2.74);
  float cross=band(2.1,abs(abs(p.x)-36.))*band(.275,abs(mod(z+.05,1.)-.5))*step(z,7.68);
  float side=band(.081,abs(z-7.54));
  float centre=band(.052,abs(z-.14));
  float stripe=band(.62,abs(z-6.42))*band(.065,abs(mod(p.x+.38*p.y,3.)-1.5))*step(73.,abs(p.x));
  float wear=smoothstep(.28,.48,stain.r*.35+grain.g*.38+blot.b*.27);
  vec3 road=vec3(.009,.012,.016)*(.35+grain.r*.80)*(.62+stain.b)*mix(1.,.50,film);
  road+=((split+cross)*vec3(.34,.40,.37)+(stripe+side+centre)*vec3(.65,.29,.045))*wear;
  road*=mix(.7,1.6,sky/2.);
  float shadow=1.;
  vec3 glow=vec3(0.);
  for(int i=0;i<12;i++){
   vec4 car=cars[i];vec2 a=p-car.xy;
   vec2 v=vec2(dot(a,car.zw),dot(a,vec2(-car.w,car.z)));
   shadow*=smoothstep(0.,1.15,length(max(abs(v)-vec2(1.77,.61),vec2(0.))))*.87+.13;
   vec2 head=vec2((v.x-4.)*.38,abs(v.y)-.76);
   glow+=vec3(.26,.4,.49)*exp(-dot(head,head)*.65)*smoothstep(1.7,3.25,v.x);
   vec2 tail=vec2((v.x+3.1)*.62,(abs(v.y)-.72)*1.6);
   glow+=vec3(.48,.018,.008)*exp(-dot(tail,tail))*smoothstep(1.84,3.1,-v.x);
   vec4 l=lamps[i];vec2 q=(p-l.xy)*vec2(.31,.39);
   glow+=tints[i]*l.z/(1.+dot(q,q));
  }
  float viewing=clamp(1.-abs(normalize(cameraPosition-world).y),.0,1.);
  float spec=mix(.042,.42,film)*damp*(.32+.8*viewing);
  vec3 col=(road+glow*(.044+grain.r*.079)+spec*refl)*shadow;
  col=mix(col,sky>1.5?vec3(.30,.23,.154):vec3(.008,.031,.051),smoothstep(45.,192.,d));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`}})
 wet.rotation.x=-Math.PI/2;wet.position.y=-.006
 scene.add(wet)
 const u=wet.material.uniforms
 u.stones.value=aggregate()
 let old=false
 return (time,sky,vehicles,bulbs,high)=>{
  if(old!==high){old=high;wet.getRenderTarget().setSize(high?1536:768,high?864:448)}
  u.clock.value=time;u.sky.value=sky
  for(let i=0;i<12;i++){
   const a=vehicles[i]
   if(a)u.cars.value[i].set(a.x,a.z,Math.cos(a.a),Math.sin(a.a))
   else u.cars.value[i].set(-1000,0,1,0)
   const l=bulbs[i]
   if(l){u.lamps.value[i].set(l[0],l[1],l[3],0);u.tints.value[i].set(l[2])}
   else u.lamps.value[i].z=0
  }
 }
}
export function cityEnv64(scene){
 const random=dice64(246)
 const map=paint64(768,384,(g)=>{
  const w=2048,h=1024;g.scale(.375,.375)
  const a=g.createLinearGradient(0,0,0,h)
  for(const [p,c] of [[0,'#54728a'],[.31,'#29394e'],[.43,'#304056'],[.53,'#283c53'],[.56,'#151921'],[1,'#121b29']])a.addColorStop(p,c)
  g.fillStyle=a;g.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=78){
   const y=210+random()*138
   g.fillStyle='#060d17';g.fillRect(x,y,69,570-y)
   for(let i=0;i<25;i++)if(random()<.38){
    g.fillStyle=['#94c5d8','#ffe9c9','#fd9b68'][i%3];g.fillRect(x+8,y+i*7,35*random()+12,4)
   }
   g.fillStyle=['#3bc7dd','#fa5532','#fff6ca','#59f6e0','#d4e5ff'][Math.floor(x/78)%5]
   g.fillRect(x+9,389,11,120);g.fillRect(x+2,423+random()*90,52,17)
  }
  for(const x of [35,640,880,1460,1698]){
   g.fillStyle='#ffffff';g.fillRect(x,296,235,16);g.fillRect(x+9,364,169,6)
  }
 })
 map.mapping=T.EquirectangularReflectionMapping
 scene.environment=map;scene.environmentIntensity=1.56
 return map
}
