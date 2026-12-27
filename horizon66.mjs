import * as T from 'three'

const H=Math.PI/2,D=[-1,1],night=0x182737,stone=0x425364,ash=0x232f3a,steel=0x5e7374,
 cyan=0x71d9f0,amber=0xffaf52,red=0xff5638,green=0x63f3bc,ivory=0xffe1ae
const pigments=[cyan,amber,0x7c92ff,0xec6543,0x29daca,0xff9482,0x859dca]

// This shader works in metres. Detail falls off once a mullion no longer
// covers one pixel, keeping the distant lights steady through banking turns.
function surface(clock,sky,land){
 const vary=`
  varying vec3 pos;
  varying vec3 facing;
  varying vec3 pigment;
  varying vec3 size;
 `
 const hash=`
  float h2(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
  }
  float ridge(float d,float w){
   float aa=clamp(fwidth(d)*.55,.005,.62);
   return 1.-smoothstep(w-aa,w+aa,abs(d));
  }
 `
 const vertexShader=`
  #include <fog_pars_vertex>
  `+vary+`
  void main(){
   vec4 p=vec4(position,1.);
   #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    facing=normalize(mat3(instanceMatrix)*normal);
    pigment=instanceColor;
    size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   #else
    pigment=vec3(1.);facing=vec3(0.,1.,0.);size=vec3(1.);
   #endif
   pos=(modelMatrix*p).xyz;
   vec4 mvPosition=viewMatrix*vec4(pos,1.);
   gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`
 const buildings=`
   vec2 side=facing.xz;
   float tangent=dot(pos.xz,vec2(-side.y,side.x));
   float phase=floor(dot(pos.xz,side)*.54);
   float kind=h2(vec2(phase,floor(size.y)));
   float paneWidth=1.23+floor(kind*4.)*.374;
   vec2 uv=vec2(tangent/paneWidth,pos.y/(2.64+.75*kind));
   vec2 cell=floor(uv),loc=fract(uv);
   vec2 footprint=fwidth(uv);
   float farMask=smoothstep(.34,.97,max(footprint.x,footprint.y));
   vec2 edge=abs(loc-.5);
   vec2 rim=1.-smoothstep(vec2(.38,.265)-footprint*.36,vec2(.41,.316)+footprint*.36,edge);
   float pane=rim.x*rim.y;
   float roll=h2(vec2(cell.y,phase));
   float tint=h2(cell+phase);
   float band=step(.921,roll);
   float office=step(.64+.16*kind,h2(vec2(floor(cell.x*.5),cell.y+phase)));
   vec3 glass=mix(vec3(.012,.033,.052),vec3(.137,.204,.252),day);
   vec3 lamp=mix(vec3(.48,.84,1.),vec3(1.,.59,.231),step(.44,tint));
   lamp=mix(lamp,pigment,band*.85);
   float lit=(.027+.31*office+.61*band)*(.079+.91*tint);
   vec3 panes=glass+lamp*lit*(1.04-day*.63);
   vec3 wall=(.026+.037*kind+.026*tint+.19*day)*mix(vec3(.33,.54,.69),pigment,.14);
   float breakLine=step(.944,fract(phase+.0458*cell.x));
   vec3 c=mix(wall,panes,pane*(1.-breakLine));
   c*=1.-.58*breakLine;
   c=mix(c,glass+vec3(.031,.036,.042),farMask*.96);
   float lightSide=dot(facing,normalize(vec3(-.71,.56,.32)));
   c*=.79+.23*lightSide;
   if(abs(facing.y)>.85){
    vec2 cut=abs(fract(pos.xz/3.39)-.5);
    c=mix(vec3(.018,.035,.059),vec3(.151,.164,.173),day)*(.88+.22*h2(floor(pos.xz/3.39)));
    c*=1.-.34*step(.456,max(cut.x,cut.y));
   }
   c+=pigment*.032*smoothstep(40.,140.,pos.y);
   c*=.54+.46*smoothstep(-1.,24.,pos.y);
   gl_FragColor=vec4(c,1.);
 `
 const water=`
   vec2 q=pos.xz;
   float a=sin(q.y*.582+time*.62+cos(q.x*.56-time*.19))*1.21;
   float b=sin(q.x*.557+q.y*1.193+time*1.61)*.481;
   float wave=a+b;
   vec2 uv=q*vec2(1.8,6.4)+vec2(time*.45,wave*1.76-time);
   vec2 shift=fract(uv);
   float noise=mix(h2(floor(uv)),h2(floor(uv)+vec2(0.,1.)),shift.y);
   vec3 eye=normalize(pos-cameraPosition);
   float rim=pow(1.-clamp(abs(eye.y),0.,1.),3.);
   float farSea=smoothstep(35.,190.,length(pos-cameraPosition));
   vec3 dusk=vec3(.029,.066,.096);
   vec3 morning=vec3(.48,.314,.182);
   vec3 c=mix(vec3(.004,.017,.028),mix(dusk,morning,day),.16+rim*.68+.13*noise);
   float shimmer=.35+.59*noise+.062*wave;
   c+=vec3(.025,.056,.071)*smoothstep(.57,.94,shimmer)*(1.-farSea);
   // Broken strips of colour cast from the two quay faces. Disturb the
   // projected strips along their length, then fade out at grazing angles.
   vec2 view=eye.xz/max(.001,length(eye.xz));
   vec2 limit=(vec2(view.x>0.?267.:-139.,sign(view.y)*174.)-q)/mix(vec2(.001),view,step(vec2(.001),abs(view)));
   float distanceToBank=max(0.,min(limit.x,limit.y));
   vec2 source=q+view*distanceToBank;
   float shore=mix(source.y,source.x,step(limit.y,limit.x))+wave*.469+(noise-.5)*(1.31+distanceToBank*.047);
   float shimmerBand=pow(max(0.,cos(shore*.357)),9.);
   vec3 strip=mix(vec3(.097,.671,.973),vec3(1.,.349,.063),step(0.,sin(shore*.187)));
   c+=strip*(shimmerBand*.468+.016)*pow(max(.03,shimmer),3.)*(1.-smoothstep(0.,134.,distanceToBank));
   c+=day*vec3(1.,.58,.26)*pow(max(0.,dot(view,vec2(-.771,.636))),17.)*shimmer*shimmer*.74;
   // Night street grid on reclaimed land. Each loaded road lane has
   // moving paired headlamps with independent offsets.
   float shoreDist=max(max(-q.x-139.,q.x-267.),abs(q.y)-174.);
   if(shoreDist>0.){
    vec2 cells=abs(fract((q-vec2(3.,0.))/31.)-.5)*31.;
    vec2 street=abs(cells-1.66);
    float grid=min(street.x,street.y);
    float stripe=ridge(grid,.16);
    float road=1.-smoothstep(2.18,2.68,min(cells.x,cells.y));
    vec3 t=mix(vec3(.011,.018,.024),vec3(.112,.092,.063),day);
    float pulse=fract((cells.x<cells.y?q.y:q.x)*.061+time*.516+h2(floor(q/31.)));
    vec3 moving=mix(vec3(1.,.19,.052),vec3(.42,.82,1.),step(.46,pulse));
    t+=stripe*vec3(.271,.135,.063)*(.67+.33*noise);
    t+=ridge(grid-.66,.15)*moving*step(.92,fract(pulse*2.))*1.7;
    c=mix(c,t+road*vec3(.037,.035,.023),smoothstep(0.,1.16,shoreDist));
   }
   gl_FragColor=vec4(c,1.);
 `
 const fragmentShader=`
  #include <fog_pars_fragment>
  uniform float time;
  uniform float weather;
  `+vary+hash+`
  void main(){
   float day=smoothstep(1.,2.,weather);
   `+(land?buildings:water)+`
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`
 return new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),time:clock,weather:sky},vertexShader,fragmentShader,fog:true})
}

export function makeHorizon66(){
 const root=new T.Group(),pool=new Set(),sets=new Map(),fleet=[],records=[]
 const own=a=>(pool.add(a),a)
 root.name='Outer basin / skyline and elevated rail'
 const clock={value:0},weather={value:0}
 const box=own(new T.BoxGeometry()),drum=own(new T.CylinderGeometry(.5,.5,1,12))
 const front=own(surface(clock,weather,true)),lamp=own(new T.MeshBasicMaterial()),pulse=own(new T.MeshBasicMaterial())
 const steelwork=own(new T.MeshStandardMaterial({metalness:.49,roughness:.63}))
 const sea=new T.Mesh(own(new T.PlaneGeometry(2100,2100)),own(surface(clock,weather,false)))
 sea.name='Outer basin / tidal water and outer streets'
 sea.rotation.x=-H;sea.position.y=-2.5;root.add(sea)
 const temp=new T.Object3D(),up=new T.Vector3(0,1,0),line=new T.Vector3()
 let seed=930843,moving
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function part(g,m,c,x,y,z,w,h,d,r=0,power=1){
  const key=g.id+':'+m.id+':'+Number(!!moving)
  if(!sets.has(key))sets.set(key,{g,m,items:[]})
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  if(r?.isQuaternion)temp.quaternion.copy(r)
  else temp.rotation.set(0,r,0)
  temp.updateMatrix()
  sets.get(key).items.push([temp.matrix.clone(),new T.Color(c).multiplyScalar(power),moving])
 }
 const block=(...p)=>part(box,steelwork,...p)
 const lit=(...p)=>part(box,lamp,...p)
 function beam(m,c,a,b,w){
  line.subVectors(b,a);const length=line.length()
  part(box,m,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,length+.082,w,new T.Quaternion().setFromUnitVectors(up,line.normalize()))
 }
 function tower(x,z,h,w,d,kind,tint){
  const shape=kind===2?drum:box
  const depth=shape===box?d:w
  const detail=Math.abs(z)<=260&&x>=-278&&x<=346
  const top=kind===1||kind===4?h*.754:h
  const cast=rand()
  const signX=x>63?-1:1,signZ=z<0?1:-1
  records.push([x,z,h,w,depth,kind])
  part(shape,front,tint,x,(top-3)*.5,z,w,top+3,depth)
  if(top<h){
   const n=kind===4?3:1
   const step=(h-top)/n
   for(let k=0;k<n;k++){
    const scale=1-(k+1)*.567/n
    part(shape,front,tint,x,top+(k+.5)*step,z,w*scale,step,depth*scale)
    if(detail)lit(tint,x,top+k*step+.24,z,w*scale+.163,.396,depth*scale+.195,0,.69)
   }
  }
  if(detail||rand()<.18){
   const scale=top===h?1:.46
   part(shape,steelwork,night,x,h+.24,z,w*scale+.3,.51,depth*scale+.3)
   part(shape,lamp,tint,x,h-.59,z,w*scale+.21,.44,depth*scale+.21,0,.89)
   const cap=2.02+rand()*3.57
   block(ash,x,h+.52+cap*.5,z,w*scale*.55,cap,depth*scale*.57)
   if(cast<.58){
    const length=h*.088+2.2
    block(steel,x,h+cap+.47+length*.5,z,.387,length,.381)
    part(box,pulse,red,x,h+cap+length+.731,z,.69,.742,.69)
   }
  }
  if(!detail)return
  // Rooftop utility cores, vertical mullions and oversized arc lamps
  // alternate between cylindrical plants and stepped residential towers.
  if(shape===box){
   block(ash,x+signX*w*.492,top*.465,z+.28*depth,1.23,top*.93,.59)
   const n=kind===3?4:1
   for(let i=0;i<n;i++){
    const X=x+(i*.065-.365)*w
    block(ash,X,top*.54,z+signZ*depth*.498,.89,top*.89,.84)
    if(i===0||cast>.57)lit(tint,X,top*.659,z+signZ*(depth*.5+.414),.35,top*(kind===3?.49:.28),.074,0,1.43)
   }
   if(cast>.62){
    block(ash,x,top*.622,z+signZ*(depth*.5+.236),w*.37,top*.318,.621)
    for(let k=0;k<4;k++){
     const gain=k===1?2.31:1.08
     lit(k===2?ivory:tint,x,top*(.521+.066*k),z+signZ*(depth*.5+.57),w*(.29-.044*k),Math.max(.24,top*.013),.089,0,gain)
    }
   }
  }else{
   for(let k=1;k<4;k++)part(drum,k===3?lamp:steelwork,k===3?tint:night,x,h*(.16+.18*k),z,w+.29,1.09,w+.29)
  }
  block(stone,x,.1,z,w+1.87,4.95,depth+1.9)
  if(rand()>.49)lit(rand()>.5?cyan:amber,x,1.63,z,w+2.34,.32,depth+2.42,0,1.43)
 }
 // Keep an empty rectangle around the complete flight envelope and a
 // berth around each earlier floodgate. Row six carries the two trams.
 for(let i=-14;i<=17;i++)for(let j=-14;j<=14;j++){
  if(Math.abs(j)===6)continue
  const x=3+i*31,z=j*31
  if(Math.abs(j)<7&&x>-139&&x<267)continue
  if(Math.abs(j)<=2&&((x>=-197&&x<0)||(x>0&&x<340)))continue
  const near=Math.abs(j)===7||(Math.abs(j)<6&&x>=-222&&x<305)
  if(rand()<(near?.203:.1))continue
  const family=(rand()*5)|0,cluster=.5+.5*Math.sin(i*.88+.73*j)*Math.cos(.86*j)
  const scale=near?.63:1
  const h=16+scale*(44+cluster*139)*(.35+rand()*.94)
  tower(x+3*rand()-1.5-(x===-152?1.16:0),z+rand()*3-1.5,h,14.25+rand()*8.76,13.91+rand()*8.72,family,pigments[Math.floor(rand()*pigments.length)])
 }
 // A continuous spine over each waterline. The six-car consists share
 // the same path function as the piers, parapets and illuminated edge.
 function rail(x,s,out=new T.Vector3()){
  return out.set(x,26.2+5.75*Math.cos(x*.027+s)+2.45*Math.sin(x*.057),s*(189.45+3.77*Math.sin(x*.022+s)))
 }
 const start=-350,span=780
 for(const s of D){
  for(let j=0;j<130;j++){
   const x=start+j*6,a=rail(x,s),b=rail(x+6,s)
   beam(steelwork,night,a,b,3.054)
   const offset=new T.Vector3(0,.75,-s*1.542)
   beam(lamp,s>0?amber:cyan,a.clone().add(offset),b.clone().add(offset),.161)
   if(j%4!==0)continue
   block(stone,x,(a.y-3)*.5,a.z,1.879,a.y+3,2.619)
   for(const f of D){
    beam(steelwork,ash,new T.Vector3(x,a.y-6,a.z),rail(x+f*4.3,s),.463)
   }
   lit(ivory,x,a.y-2.47,a.z-s*1.409,.645,.459,.415)
   block(ash,x,.4,a.z,4.6,5.81,5)
   if(j%12!==0)continue
   // Short paired station pylons span the rail, without walls on track.
   const h=41+rand()*31
   for(const f of D){
    part(box,front,s>0?amber:cyan,x,h*.49-1,a.z+f*6.496,9.17,h+1,6.58)
    lit(s>0?amber:cyan,x,h*.965,a.z+f*6.496,9.363,.487,6.726)
   }
   block(steel,x,h+.417,a.z,9.874,1.862,20.876)
   part(box,pulse,red,x,h+1.779,a.z,.71,.81,.71)
  }
  for(let k=0;k<3;k++)for(let j=0;j<6;j++){
   moving={s,offset:k*span/3-j*5.45*s,rows:[]}
   fleet.push(moving)
   block(s>0?0xa95b26:0x245370,0,0,0,5.197,2.436,2.368)
   block(night,0,1.203,0,5.22,.218,2.39)
   for(const d of D)lit(ivory,0,.17,d*1.196,4.779,.843,.049,0,1.89)
   if(j===0||j===5)lit(j===0?ivory:red,s*(j===0?1:-1)*2.609,-.414,0,.137,.243,2.237,0,2.23)
   moving=null
  }
 }
 for(const {g,m,items} of sets.values()){
  const mesh=own(new T.InstancedMesh(g,m,items.length))
  mesh.name=m===front?'Basin skyline / windows':m===pulse?'Beacon poles':items[0][2]?'Outer rail / tram':'District shell'
  const active=!!items[0][2]
  items.forEach(([matrix,color,row],i)=>{
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)
   if(row)row.rows.push({mesh,i,matrix})
  })
  if(active){
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false
  }else mesh.computeBoundingSphere()
  root.add(mesh)
 }
 root.userData.horizon=records
 const mat=new T.Matrix4(),fore=new T.Vector3(1,0,0),p1=new T.Vector3(),p2=new T.Vector3()
 function update(t=0,sky=0){
  clock.value=t;weather.value=sky
  lamp.color.setScalar(sky===2?.67:1.35)
  pulse.color.setScalar(.38+3.47*Math.pow(Math.max(0,Math.cos(3.19*t)),12))
  for(const {s,offset,rows} of fleet){
   const u=offset+t*s*13.7,x=start+((u%span+span)%span)
   const p=rail(x,s,p1),q=rail(x+.56,s,p2)
   temp.position.set(p.x,p.y+2.862,p.z)
   temp.scale.set(1,1,1)
   temp.quaternion.setFromUnitVectors(fore,line.subVectors(q,p).normalize())
   temp.updateMatrix()
   for(const {mesh,i,matrix} of rows){
    mesh.setMatrixAt(i,mat.multiplyMatrices(temp.matrix,matrix));mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const o of pool)o.dispose()
  pool.clear()
 }
 update()
 return {root,update,dispose}
}
