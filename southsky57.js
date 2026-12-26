import * as T from 'three'

// Bridge Street. Keep the skyline in local metres to preserve subpixel
// mullions and wet flagstone detail at the far end of the original canal.
const X=1543,Y=12.27,TAU=Math.PI*2
const end57=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const common57=`
 uniform float pulse57,density57,rain57,snow57,wind57,cover57,flakes57;
 uniform vec3 horizon57,zenith57;
 float hash57(vec2 p){
  vec3 t=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
 }
 float noise57(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash57(i),hash57(i+vec2(1.,0.)),u.x),
   mix(hash57(i+vec2(0.,1.)),hash57(i+1.),u.x),u.y);
 }
 float trans57(float d){float s=d*density57;return exp(-s*s);}
 vec3 eye57(){return cameraPosition-vec3(1543.,0.,0.);}
`
const space57=`
 varying vec3 ray57;
 void main(){
  ray57=position;
  vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=clip.xyww;
 }`
const clouds57=common57+`
 varying vec3 ray57;
 void main(){
  vec3 v=normalize(ray57);
  vec2 uv=v.xz/max(.13,v.y+.18);
  uv.x+=pulse57*(.003+wind57*.009);
  float layer=noise57(uv*1.8)*.52+noise57(uv*4.)*.29+noise57(uv*12.)*.19;
  float weight=smoothstep(-.03,.86,v.y);
  vec3 sky=mix(horizon57,zenith57,weight);
  sky+=horizon57*(layer-.47)*weight*(.7+cover57*.8);
  float glow=max(0.,dot(v,normalize(vec3(.45,.33,1.))));
  sky+=vec3(.96,.48,.21)*pow(glow,13.)*(.05+.42*layer*layer)*(1.-.72*cover57);
  sky+=vec3(.09,.18,.27)*pow(glow,72.)*(1.-cover57);
  gl_FragColor=vec4(sky,1.);
  ${end57}
 }`
const towerV57=`
 varying vec3 wall57,tint57,normal57;
 varying float lot57;
 void main(){
  vec4 pos=instanceMatrix*vec4(position,1.);
  wall57=pos.xyz;
  normal57=normalize(mat3(instanceMatrix)*normal);
  tint57=instanceColor;
  lot57=dot(instanceMatrix[3].xz,vec2(.16,.72));
  gl_Position=projectionMatrix*modelViewMatrix*pos;
 }`
const towerF57=common57+`
 varying vec3 wall57,tint57,normal57;
 varying float lot57;
 void main(){
  vec3 p=wall57,n=normal57;
  float dist=length(p-eye57()),haze=trans57(dist);
  float shade=.46+.36*n.y-.12*n.z+.22*n.x;
  vec3 base=tint57*shade;
  if(abs(n.y)<.5&&haze>.018){
   float seed=hash57(vec2(lot57,4.));
   vec2 uv=vec2(abs(n.x)>.5?p.z:p.x,p.y);
   vec2 facade=uv/vec2(1.14+seed*.97,2.83+seed*.73);
   vec2 cell=floor(facade);
   vec2 q=abs(fract(facade)-.5);
   vec2 aa=clamp(fwidth(facade)*.48,.002,.18);
   vec2 span=vec2(.41-seed*.094,.303);
   vec2 sash=1.-smoothstep(span-aa,span+aa,q);
   float pane=sash.x*sash.y;
   float tenancy=hash57(floor(cell*vec2(.31,1.))+lot57);
   float office=hash57(cell+vec2(19.,lot57));
   float divider=smoothstep(.016,.036+aa.x,q.x);
   float blind=mix(.38,1.,smoothstep(.4,.6,fract(facade.y)+tenancy*.7));
   float lit=smoothstep(.66,.78,tenancy*.68+office*.58);
   vec3 light=mix(vec3(.18,.55,.72),vec3(1.,.51,.18),step(.48,tenancy));
   if(seed>.71)light=mix(light,vec3(.53,.85,.87),.59);
   base*=.83+.36*noise57(.08*uv)+.13*office;
   base+=horizon57*pane*(.11+.14*office);
   base+=light*lit*pane*blind*(.32+.77*office)*(.31+.69*divider);
   base*=.68+.32*smoothstep(.006,.034,abs(fract(facade.x*.2)-.5));
   float lamps=exp(-abs(p.y-8.)*.41);
   base+=vec3(.07,.025,.012)*lamps;
  }else if(n.y>.5)base=mix(base,vec3(.45,.55,.6),snow57*.53);
  gl_FragColor=vec4(mix(horizon57,base,haze),1.);
  ${end57}
 }`
const filmV57=`
 varying vec3 at57;
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  at57=p.xyz-vec3(1543.,0.,0.);
  gl_Position=projectionMatrix*viewMatrix*p;
 }`
// Mirror each actual lamp across the local plane. Project its virtual
// position onto the view ray, then broaden the glint along the ripples.
const water57=common57+`
 varying vec3 at57;
 uniform vec4 lamps57[12];
 uniform vec3 colors57[12];
 void main(){
  vec3 p=at57,eye=eye57(),toEye=eye-p;
  float d=length(toEye),t=pulse57;
  vec3 ray=toEye/max(.001,d);
  bool deck=p.y>10.;
  vec2 uv=p.xz;
  vec2 v=uv*vec2(.69,3.1);
  float wave=noise57(v+vec2(t*.28,-t*.62))-.5;
  wave+=.48*(noise57(3.82*v+vec2(t*.35,t*1.4))-.5);
  float speck=noise57(uv*41.);
  float ripple=0.;
  if(rain57>.08&&d<17.){
   vec2 drop=uv*2.3;
   vec2 cell=floor(drop);
   float life=fract(t*1.45+hash57(cell));
   vec2 center=.28+.44*vec2(hash57(cell+2.),hash57(cell+5.));
   float edge=abs(length(fract(drop)-center)-life*.25);
   ripple=(1.-smoothstep(.006,.034,edge))*(1.-life)*rain57;
  }
  float damp=deck?rain57:1.;
  float fresnel=pow(1.-clamp(ray.y,0.,1.),3.);
  vec3 c=mix(vec3(.006,.022,.034),horizon57,.08+.42*fresnel);
  c*=1.+.47*wave;
  if(!deck){
   float bank=(47.-p.z)/max(.03,-ray.z);
   float mirrorX=p.x-ray.x*bank+wave*(1.+wind57)*1.93;
   float line=hash57(floor(vec2(mirrorX*.41,0.)));
   vec3 sheen=mix(vec3(.025,.127,.151),vec3(.27,.082,.016),step(.81,line));
   c+=sheen*line*line*max(0.,-ray.z)*(.35+wave*.65)*smoothstep(-19.,44.,p.z);
  }
  float grain=deck?(speck-.5)*.025:wave*(.024+.035*wind57);
  for(int i=0;i<12;i++){
   vec4 lamp=lamps57[i];
   if(lamp.y<=p.y||lamp.w<=0.)continue;
   vec3 towards=vec3(lamp.x,2.*p.y-lamp.y,lamp.z)-eye;
   float dist=max(length(towards),.1);
   vec3 e=-ray-towards/dist;
   float width=deck?.024:.007;
   e.x+=grain+.03*ripple;
   e.z+=grain*.52;
   e.y*=deck?.49:.24;
   float fall=width*width/(width*width+dot(e,e));
   c+=colors57[i]*fall*lamp.w/(1.+dist*.047)*(.73+speck*.24);
  }
  float patches=smoothstep(.11,.72,noise57(uv*1.75)+.17*speck);
  float alpha=1.;
  if(deck){
   alpha=(.12+.53*damp)*(.23+.77*patches)*(.71+.29*fresnel);
   if(snow57>.01){
    float drift=smoothstep(.47,.84,noise57(uv*1.1)+speck*.27+.15*abs(uv.y+37.3));
    c=mix(c,vec3(.56,.68,.71),drift*snow57);
    alpha+=.56*drift*snow57;
   }
  }
  if(deck){
   // Warm window spill across the wet tiles. Keep brass pools on the
   // rail side and cyan light near the shuttered shops.
   float doors=exp(-abs(p.z+38.85)*1.65);
   float edge=exp(-abs(p.z+35.72)*1.31);
   float glow=pow(.5+.5*cos((p.x-11.)*1.13),3.);
   float puddle=(.45+.48*speck+.23*wave)*(.17+.83*damp);
   c+=puddle*(vec3(.056,.38,.48)*doors+vec3(.64,.28,.075)*edge*(.32+glow));
  }
  c+=vec3(.17,.25,.29)*ripple;
  gl_FragColor=vec4(mix(horizon57,c,trans57(d)),min(alpha,1.));
  ${end57}
 }`
const dropsV57=common57+`
 attribute float tail57;
 varying float opacity57;
 void main(){
  vec3 s=position;
  float t=pulse57;
  vec3 p;
  #ifdef SCUPPER57
   p.x=s.x+.06*sin(58.*s.y+3.7*t);
   float phase=fract(s.z+t*.61);
   p.y=11.82-11.38*phase*phase-tail57*(.13+.26*s.y);
   p.z=-35.21+phase*(.76+s.y*.49);
   opacity57=.48*rain57;
  #else
   p.z=-38.92+31.*s.z;
   float floorY=p.z< -35.38?12.31:.45;
   float height=31.-floorY;
   float speed=mix(12.+s.x*3.,1.28+s.z,snow57);
   #ifdef FLAKE57
    speed=1.18+.92*s.z;
   #endif
   p.y=floorY+height*fract(s.y-t*speed/height);
   p.x=-42.+84.*fract(s.x+t*(wind57*.036+.003)+s.z*.2);
   #ifdef FLAKE57
    p.x+=sin(t*1.37+s.y*23.)*.46;
    p.z+=.25*cos(t*.9+s.x*17.);
   #else
    p.y+=tail57*(.18+s.z*.43);
    p.x-=tail57*(.055+.17*wind57);
   #endif
   float dist=length(p-eye57());
   opacity57=(1.-smoothstep(21.,47.,dist))*smoothstep(.52,2.4,dist)*smoothstep(floorY,floorY+.4,p.y);
   if(p.z< -36.1&&abs(p.x+15.)<3.35&&p.y<15.6)opacity57=0.;
   #ifdef FLAKE57
    gl_PointSize=clamp((11.+s.y*37.)/max(1.,dist),1.,9.);
   #else
    opacity57*=rain57*(.16+.28*tail57);
   #endif
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const dropsF57=common57+`
 varying float opacity57;
 void main(){
  vec3 color=vec3(.56,.77,.92);
  float alpha=opacity57;
  #ifdef FLAKE57
   vec2 v=gl_PointCoord-.5;
   if(flakes57<.5){v.y*=2.9;color=vec3(.76,.39,.12);}
   alpha*=.86*(1.-smoothstep(.08,.52,length(v)));
  #endif
  gl_FragColor=vec4(color,alpha);
  ${end57}
 }`

export function makeSouthSky57(scene){
 const root=new T.Group(),assets=new Set(),own=v=>(assets.add(v),v)
 root.name='South Port / night reach'
 root.position.x=X
 scene.add(root)
 const previous={fog:scene.fog,background:scene.background}
 const fog=scene.fog=new T.FogExp2(0x486372,.0078)
 const background=scene.background=new T.Color(0x486372)
 let seed=9357021,disposed=false
 function random(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 const lamps=Array.from({length:12},()=>new T.Vector4(0,0,0,0))
 const colors=lamps.map(()=>new T.Color())
 const uniforms={
  pulse57:{value:0},density57:{value:fog.density},horizon57:{value:background},zenith57:{value:new T.Color()},
  wind57:{value:0},rain57:{value:1},snow57:{value:0},cover57:{value:0},flakes57:{value:0},
  lamps57:{value:lamps},colors57:{value:colors}
 }
 const shader=(vertexShader,fragmentShader,extra={})=>own(new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...extra}))
 function add(o,name){o.name=name;root.add(o);return o}
 function skin(geo,material,name){return add(new T.Mesh(geo,material),name)}
 const sky=skin(own(new T.SphereGeometry(1,32,18)),shader(space57,clouds57,{side:T.BackSide,depthWrite:false}),'Stratus')
 sky.renderOrder=-99;sky.frustumCulled=false
 const box=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12))
 const masonry=shader(towerV57,towerF57)
 const black=own(new T.MeshStandardMaterial({roughness:.7,metalness:.23}))
 const glass=own(new T.MeshBasicMaterial())
 const batches=new Map(),tmp=new T.Object3D()
 function piece(geo,mat,color,x,y,z,w,h,d,roll=0,yaw=0,pitch=0,power=1){
  const key=geo.id+'-'+mat.id
  if(!batches.has(key))batches.set(key,{geo,mat,parts:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(pitch,yaw,roll,'YXZ');tmp.updateMatrix()
  batches.get(key).parts.push([tmp.matrix.clone(),new T.Color(color).multiplyScalar(power)])
 }
 const part=(...args)=>piece(box,black,...args)
 const light=(c,x,y,z,w,h,d,power=2.25)=>piece(box,glass,c,x,y,z,w,h,d,0,0,0,power)
 const ink=0x101a24,oil=0x273947,teal=0x58dedc,amber=0xffa24e,red=0xff4328
 const beacon=(i,x,y,z,c,power)=>{lamps[i].set(x,y,z,power);colors[i].set(c)}
 const towers=[0x172733,0x1d303e,0x233843,0x162532,0x20303e]
 let lots=0
 function block(x,z,w,d,h,side=false){
  const c=towers[lots%5],neon=[amber,teal,0xa7eaff,0xff6540,0x72bbff][lots++%5]
  const step=h>47?.68:.84
  piece(box,masonry,c,x,step*h*.5,z,w,step*h,d)
  piece(box,masonry,c,x,h*(1+step)*.5,z,w*.78,(1-step)*h,d*.75)
  part(oil,x,h*step+.3,z,w*1.05,.69,d*1.05)
  part(ink,x,h+.46,z,w*.84,.93,d*.79)
  const n=lots%3===0?4:2
  for(let j=0;j<n;j++){
   const u=(j/(n-1)-.5)*.89
   part(ink,x+w*u,step*h*.5,z,w*.046,h*step,d*1.035)
  }
  light(neon,x,step*h+.02,z,w*1.057,.15,d*1.057,1.36)
  if(!side){
   const x0=x+w*(lots%2?.33:-.33)
   part(ink,x0,h*.388,z-d*.52,.91,h*.52,.86)
   light(neon,x0,h*.388,z-d*.55-.32,.28,h*.49,.11)
  }
  if(h>43){
   const pole=4+h*.071
   part(oil,x,h+2,z,w*.42,3,d*.46)
   part(oil,x,h+3+pole*.5,z,.59,pole,.59)
   light(red,x,h+3+pole,z,.53,.61,.53,4)
   if(lots%3===1){
    piece(tube,black,oil,x,h+2.2,z,w*.75,2.9,w*.75)
    piece(tube,glass,neon,x,h+2.86,z,w*.76,.24,w*.76,0,0,0,2.4)
   }
  }
 }
 // Four staggered banks leave the long east-west air lanes unobstructed.
 for(let j=0;j<4;j++){
  for(let x=-228+j*9;x<238;){
   const w=8+random()*(11+j*4),d=13+random()*(5+j*4)
   const h=11+j*18+random()**1.5*(37+j*27)
   block(x+w*.5,49+j*43+random()*13,w,d,h)
   x+=w+2+random()*6
  }
 }
 for(const sign of [-1,1])for(let row=0;row<3;row++){
  for(let z=-144;z< -13;z+=25){
   block(sign*(54+row*39+random()*8),z,15+random()*11,18+random()*4,21+random()*70,true)
  }
 }
 for(let x=-110;x<=110;x+=24)block(x,-108-random()*26,19,21,34+random()*79,true)
 // Cross-water freight arcades, copper risers and the amber service line.
 part(ink,0,2.5,40,465,6,6)
 part(oil,0,5.62,39.5,465,.44,6)
 for(let i=-23;i<=23;i++){
  const x=i*9.2
  part(oil,x,4.6,38.1,1.46,9.2,4.6)
  part(ink,x,8.7,38.3,2.48,.87,5.1)
  light(i%3?amber:teal,x,7.4,35.72,.31,1.7,.18,3.8)
  for(let k=0;k<3;k++)light(i%2?amber:teal,x+2+k*2.45,4,36.87,1.7,.42,.18)
  if(i%6===2)piece(tube,black,0x774e34,x,14,36.5,1.13,19,1.13)
 }
 part(oil,0,9.54,38,462,.74,4.8)
 light(amber,0,9.63,35.53,462,.13,.12)
 part(ink,0,10.27,38,462,.35,3.7)
 for(const x of [-60,18,78]){
  part(ink,x,27,55,54,4.6,4.5)
  light(teal,x,26.3,52.68,53.4,.62,.1,1.4)
  for(let j=0;j<15;j++)part(oil,x-25+j*3.6,27,52.5,.29,5.4,.52,j%2?.48:-.48)
 }
 // Shutter at the west end. Lettering is geometry, including offline.
 part(oil,-26.33,Y-.27,-37.3,1.74,.52,3.6)
 part(ink,-27.1,Y+1.82,-37.3,.2,3.82,3.85)
 for(const z of [-39.03,-35.57]){
  part(oil,-26.88,Y+1.63,z,.4,3.92,.25)
  light(amber,-26.661,Y+2.12,z,.04,1.92,.044)
 }
 for(let j=0;j<18;j++)part(oil,-26.91,Y+.09+j*.136,-37.3,.18,.108,3.3)
 part(ink,-26.75,Y+2.93,-37.3,.31,.81,3.42)
 for(const y of [2.561,3.28])light(teal,-26.58,Y+y,-37.3,.025,.017,3.37)
 const glyph={L:[4,4,4,4,7],A:[2,5,7,5,5],R:[6,5,6,5,5],K:[5,5,6,5,5],B:[6,5,6,5,6],T:[7,2,2,2,2],H:[5,5,7,5,5],S:[7,4,7,1,7]}
 for(const [i,c] of [...'LARK BATHS'].entries())if(glyph[c])glyph[c].forEach((row,j)=>{
  for(let k=0;k<3;k++)if(row&(4>>k))light(0xffd287,-26.577,Y+3.09-j*.08,-35.89-(4*i+k)*.074,.036,.078,.071)
 })
 for(const x of [-23.36,-18,-12,-6.07,3,12,21]){
  part(ink,x,5.84,-36.49,.8,11.67,.88)
  part(oil,x,Y-1.04,-35.82,.79,.64,1.17)
  part(ink,x,11.39,-35.23,.47,.32,.1)
 }
 for(const {geo,mat,parts} of batches.values()){
  const group=add(own(new T.InstancedMesh(geo,mat,parts.length)),
   mat===masonry?'South Port / inhabited towers':mat===glass?'Marquees and approach lights':'Gantry and service decks')
  for(let i=0;i<parts.length;i++){
   group.setMatrixAt(i,parts[i][0]);group.setColorAt(i,parts[i][1])
  }
  group.computeBoundingSphere()
 }
 batches.clear()
 const sea=skin(own(new T.PlaneGeometry(480,113)),shader(filmV57,water57),'South channel')
 sea.rotation.x=-Math.PI*.5;sea.position.set(0,.47,-4)
 const layer=skin(own(new T.PlaneGeometry(51.7,3.49)),shader(filmV57,water57,
   {transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
   'Bridge Street / reflected marquee')
 layer.rotation.x=-Math.PI*.5;layer.position.set(-.85,Y+.004,-37.3)
 layer.renderOrder=1
 for(const [i,x] of [-23.36,-18,-12,-6.07].entries())beacon(i,x,Y+2.24,-35.64,amber,1.42)
 beacon(4,-15,Y+2.86,-36.29,0xffbb78,2.56)
 beacon(5,10,Y+4.22,-38.91,teal,2.24)
 beacon(6,17,Y+3.4,-38.91,red,2.26)
 for(const [i,x] of [-18.4,0,18.4].entries())beacon(7+i,x,7.4,35.72,i===1?teal:amber,2.87)

 // Loft the vehicles on their local +X axis. Two material batches for
 // each fleet keep all the moving trim, hulls and lights in four draws.
 function craft(ferry){
  const sheets=[[],[]],indices=[[],[]],shades=[[],[]]
  function loft(stations,color,z=0,segments=12,lit=false){
   const k=+lit,xyz=sheets[k],ix=indices[k],rgb=shades[k],c=new T.Color(color)
   const base=xyz.length/3
   for(let i=0;i<stations.length;i++){
    const [x,y,a,b]=stations[i]
    for(let j=0;j<segments;j++){
     const angle=j*TAU/segments,s=Math.sin(angle),v=Math.cos(angle)
     xyz.push(x,y+a*v,z+b*s)
     const gain=lit?3.7:.59+.35*(1+v)+.07*s
     rgb.push(c.r*gain,c.g*gain,c.b*gain)
     if(!i)continue
     const q=base+(i-1)*segments,A=q+j,B=q+(j+1)%segments
     ix.push(A,B,A+segments,B,B+segments,A+segments)
    }
   }
  }
  function pod(x,y,z,w,h,d,c,lit=false){
   const a=w*.5
   loft([[x-a,y,0,0],[x-a*.74,y,h*.45,d*.45],[x+a*.48,y,h*.5,d*.5],[x+a,y,0,0]],c,z,8,lit)
  }
  if(ferry){
   loft([[-13,.38,.04,.03],[-11,.35,1.05,1.1],[-8,.16,2.18,2.43],[-3,0,2.84,3.24],
    [3,.04,2.9,3.26],[8,.08,2.44,2.9],[10,.09,1.85,2.2],[11.41,.2,.81,1.11],[11.82,.21,.03,.03]],0x85989b,0,24)
   for(const [x,y,a,b] of [[-8,.16,2.2,2.46],[-3,0,2.87,3.28],[3,.04,2.94,3.29],[8,.08,2.47,2.94]]){
    loft([[x-.12,y,a,b],[x+.12,y,a,b]],0x3e4b50,0,24)
   }
   loft([[-9,-1.3,0,0],[-7,-2.64,.81,1.31],[3,-3,1.05,1.71],[8,-2.36,.63,1.23],[9,-1.21,0,0]],oil)
   loft([[-13.4,5.46,.01,.02],[-12,2.9,2.5,.31],[-10,.8,2.72,.44],[-7,0,.2,.24]],0x77433a)
   for(const d of [-1,1]){
    for(let i=0;i<13;i++)pod(-6.39+i*1.06,-3.07,d*(1.38+.36*Math.sin(i*.23)),.88,.38,.26,i%6===1?teal:amber,true)
    pod(-2,.04,d*3.21,11,.116,.2,teal,true)
    pod(-10,.37,d*1.65,5,.42,5.2,oil)
    pod(-8,-1.95,d*2.68,5.3,1.26,1.12,ink)
    pod(-10.49,-1.93,d*2.68,.42,.87,.81,amber,true)
    pod(10.54,.38,d*1.85,1.29,.26,.29,0xbefaff,true)
   }
   pod(-12.82,5.28,0,.71,.24,.21,red,true)
  }else{
   loft([[-3.7,.01,.03,.04],[-3,.23,.45,.84],[-1,.06,.78,1.21],
    [1.23,.08,.71,1.14],[2.54,.01,.43,.88],[3.38,-.12,.08,.38],[3.47,-.12,.02,.01]],0x536575)
   loft([[-1.44,.54,.18,.5],[-.55,.77,.52,.82],[.92,.7,.42,.89],[2.59,.21,.09,.37]],0x14384b)
   pod(.21,1.18,0,2.08,.27,1.42,oil)
   for(const d of [-1,1]){
    loft([[-3.2,.36,.01,.02],[-2.5,.72,.69,.09],[-.81,.29,.49,.1],[.23,.06,.04,.05]],0x93472b,d*.89,8)
    pod(-1.11,.03,d*1.61,3.04,.33,2.46,oil)
    pod(-.35,-.12,d*2.16,4.22,.88,.92,0x384852)
    pod(-2.24,-.12,d*2.16,.57,.46,.55,teal,true)
    pod(1.28,-.12,d*2.16,.73,.15,.69,0xffb561,true)
    pod(2.57,.064,d*.83,1.05,.13,.19,0xb7f4ff,true)
    pod(-2.48,.31,d*.91,1.19,.13,.19,red,true)
    pod(.33,.69,d*.79,1.23,.1,.22,0xffb970,true)
   }
  }
  return sheets.map((v,i)=>{
   const geo=own(new T.BufferGeometry())
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(shades[i],3))
   geo.setIndex(indices[i]);geo.computeVertexNormals();geo.computeBoundingSphere()
   return geo
  })
 }
 const body=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.36}))
 const lampsMaterial=own(new T.MeshBasicMaterial({vertexColors:true}))
 const fleet=[false,true].map(ferry=>{
  const count=ferry?2:10
  const pairs=craft(ferry).map((geo,index)=>{
   const m=add(own(new T.InstancedMesh(geo,index?lampsMaterial:body,count)),
    (ferry?'Estuary airship':'Night flyer')+(index?' / cabin lights':' / hull'))
   m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   return m
  })
  const lanes=Array.from({length:count},(_,i)=>{
   const dir=i%2?-1:1
   return ferry?
    {dir,phase:i?.294:.548,scale:i?.82:1,speed:i?3.12:2.22,y:i?47:31.2,z:i?7:22}:
    {dir,phase:((i*3)%10+.47)*.1,scale:.69+random()*.35,speed:8+random()*10,
     y:[15,20,9.1,21.6,14][i%5]+dir*.93,z:[-1,5,13,21,29][i%5]+dir*2.94}
  })
  return {ferry,lanes,pairs}
 })
 // Lens scatter is additive with depth testing. Match both moving lamps
 // to each local hull transform, including its pitch and banking.
 const glowPos=[],glowData=[]
 function flare(x,y,z,c,r){
  glowPos.push(x,y,z);const v=new T.Color(c);glowData.push(v.r,v.g,v.b,r)
 }
 for(let j=0;j<12;j++){
  flare(0,0,0,j>9?amber:teal,j>9?2.3:1.42)
  flare(0,0,0,j>9?red:0xffbb65,j>9?1.7:.94)
 }
 for(let i=0;i<=6;i++)flare(lamps[i].x,lamps[i].y,lamps[i].z,i===5?teal:amber,.64)
 // The theatre lamps sit on the same parapet as the hotel. Use the
 // bulb radius to bring the flare just in front of its own fixture.
 for(const x of [-11.8,-6.24,-2.72,2.72,6.24,11.8,14.92])
  flare(11+x,Y+2.32,-35.64,x<-7?teal:amber,1.58)
 for(const y of [3.488,4.403])for(let i=-16;i<=16;i+=2)
  flare(11+i*.259,Y+y,-36.096,amber,.53)
 for(let i=-19;i<=19;i++)flare(i*9.2,7.4,35.67,i%3?amber:teal,2.13)
 const glowGeo=own(new T.BufferGeometry()),glowXYZ=new T.Float32BufferAttribute(glowPos,3)
 glowXYZ.setUsage(T.DynamicDrawUsage)
 glowGeo.setAttribute('position',glowXYZ)
 glowGeo.setAttribute('tint57',new T.Float32BufferAttribute(glowData,4))
 const glows=add(new T.Points(glowGeo,shader(common57+`
  attribute vec4 tint57;
  varying vec4 lamp57;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   float d=max(.4,length(p.xyz));
   float inset=position.z< -35.?min(.209,tint57.w*.146):0.;
   gl_Position=projectionMatrix*vec4(p.xyz*(1.-inset/d),1.);
   gl_PointSize=clamp(1040.*tint57.w/d,2.,142.);
   lamp57=vec4(tint57.rgb,trans57(d)*smoothstep(.36,1.4,d));
  }`,`
  varying vec4 lamp57;
  void main(){
   vec2 v=gl_PointCoord-.5;
   float d=length(v);
   float flare=.53*exp(-d*8.)+.41*exp(-abs(v.y)*92.-abs(v.x)*8.);
   gl_FragColor=vec4(lamp57.rgb,flare*lamp57.a*(1.-smoothstep(.31,.5,d)));
   ${end57}
  }`,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})),'Traffic / halation')
 glows.frustumCulled=false;glows.renderOrder=3
 const tip=new T.Vector3()
 function traffic(t){
  let slot=0
  for(const {ferry,lanes,pairs} of fleet){
   for(let j=0;j<lanes.length;j++,slot++){
    const {dir,phase,scale,speed,y,z}=lanes[j],run=t*speed*dir/346+phase
    const x=(run-Math.floor(run)-.5)*346
    const wave=t*(ferry?.23:.54)+j*3.42
    const rise=Math.sin(wave)*(ferry?.73:.34)
    tmp.position.set(x,y+rise,z+Math.sin(wave*.52)*(ferry?.41:.17))
    tmp.rotation.set(.016*Math.sin(wave*.56),dir>0?0:Math.PI,.022*Math.cos(wave),'YXZ')
    tmp.scale.setScalar(scale);tmp.updateMatrix()
    for(const mesh of pairs)mesh.setMatrixAt(j,tmp.matrix)
    if(ferry)tip.set(-10.49,-1.93,-2.68*dir)
    else tip.set(-2.28,-.12,-2.16*dir)
    tip.applyMatrix4(tmp.matrix);glowXYZ.setXYZ(2*slot,tip.x,tip.y,tip.z)
    if(ferry)tip.set(-12.82,5.32,0)
    else tip.set(1.32,-.12,-2.16*dir)
    tip.applyMatrix4(tmp.matrix);glowXYZ.setXYZ(2*slot+1,tip.x,tip.y,tip.z)
    if(slot===5||slot===10)beacon(slot===5?10:11,x,y+rise,z,ferry?amber:teal,ferry?4:1.8)
   }
   for(const m of pairs)m.instanceMatrix.needsUpdate=true
  }
  glowXYZ.needsUpdate=true
 }
 function precipitation(name,n,drain=false,flakes=false){
  const pos=[],tail=[],g=own(new T.BufferGeometry())
  const outlets=[-23.36,-18,-12,-6.07,3,12,21]
  for(let j=0;j<n;j++){
   const x=drain?outlets[j%outlets.length]+(random()-.5)*.41:random(),y=random(),z=random()
   pos.push(x,y,z);tail.push(0)
   if(!flakes){pos.push(x,y,z);tail.push(1)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('tail57',new T.Float32BufferAttribute(tail,1))
  const mat=shader(dropsV57,dropsF57,{transparent:true,depthWrite:false,
   defines:drain?{SCUPPER57:1}:flakes?{FLAKE57:1}:{}})
  const o=add(flakes?new T.Points(g,mat):new T.LineSegments(g,mat),name)
  o.frustumCulled=false;o.renderOrder=4
  return o
 }
 const rain=precipitation('Rain / wind shear',3900)
 const runoff=precipitation('Rain / bridge scuppers',385,true)
 const flakes=precipitation('Snow and windblown leaves',2050,false,true)
 const climates=[
  [0x425769,0x09121f,.0081,1,.64,0,.83],
  [0x819299,0x293945,.021,.13,.06,0,1],
  [0x516578,0x0b1624,.0067,.025,1,0,.52],
  [0x718593,0x213142,.011,0,.36,1,.91],
  [0x3d526c,0x070f21,.0052,0,.13,0,.08]
 ]
 const target=new T.Color()
 let first=true
 function step(t=0,{weather=0,inside=false,camera,dt}={}){
  if(disposed)return
  if(!Number.isFinite(t))t=0
  const index=Number.isInteger(weather)&&climates[weather]?weather:0
  const [horizon,zenith,haze,wet,gust,snow,cover]=climates[index]
  const k=first||!Number.isFinite(dt)||dt<=0?1:1-Math.exp(-Math.min(dt,.25)*2.7)
  first=false
  background.lerp(target.set(horizon),k);fog.color.copy(background)
  uniforms.zenith57.value.lerp(target.set(zenith),k)
  fog.density+=(haze-fog.density)*k
  uniforms.density57.value=fog.density;uniforms.pulse57.value=t
  function fade(u,to){u.value+=(to-u.value)*k}
  fade(uniforms.rain57,wet);fade(uniforms.wind57,gust)
  fade(uniforms.snow57,snow);fade(uniforms.cover57,cover)
  // Keep the rain outside the window, including in the moving lift.
  rain.visible=index===0;runoff.visible=rain.visible
  flakes.visible=index===3||index===2;uniforms.flakes57.value=snow
  flakes.geometry.setDrawRange(0,index===2?74:2050)
  const far=!!inside&&camera?.position?.z< -61
  if(far)runoff.visible=false
  traffic(t)
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  if(scene.fog===fog)scene.fog=previous.fog
  if(scene.background===background)scene.background=previous.background
  for(const item of assets)item.dispose()
  assets.clear()
 }
 step();first=true
 return {root,step,dispose}
}
