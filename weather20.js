// Roof installations, luminous silk screens and the free atmosphere.
// All dimensions are in metres. Seeds use complete signed pier addresses.
// Mesh positions are expressed only in the current 420 m reference frame.
function weather20(r){
 const G=420,pi=Math.PI,half=pi*.5,turn=2*pi
 const root=new T.Group(),owned=new Set(),pool=[],clock={value:0}
 const keep=item=>{owned.add(item);return item}
 root.name='South Port / weather and civic works';r.sc.add(root)
 const stats={zone:-1,sites:0,signs:0,ships:0,wind:0,clouds:0,draws:0,instances:0,overflow:0}
 const lowMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 const flat=keep(new T.MeshBasicMaterial())
 const anodized=keep(new T.MeshStandardMaterial({metalness:.69,roughness:.36}))
 const satin=keep(new T.MeshStandardMaterial({metalness:.32,roughness:.58}))
 function mesh(name,geometry,material,count,moving=false){
  const m=keep(new T.InstancedMesh(keep(geometry),material,count))
  m.name=name;m.count=0;m.frustumCulled=false
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(count*3),3)
  if(moving){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage)}
  root.add(m);pool.push({m,moving})
  return m
 }
 const body=new T.BoxGeometry(),oval=new T.SphereGeometry(1,20,12)
 const pipe=new T.CylinderGeometry(.5,.5,1,20),hoop=new T.TorusGeometry(1,.026,5,34)
 const steel=mesh('Trusses',body,anodized,3200),bar=mesh('Guide lights',body,flat,3600)
 const deck=mesh('Terraces',pipe,anodized,1250),slit=mesh('Skylights',pipe,flat,900)
 const needle=mesh('Spindle',new T.CylinderGeometry(.047,.5,1,11),anodized,1050)
 const globes=mesh('Reflectors',oval,satin,220),rings=mesh('Orbitals',hoop,flat,580)
 const hull=mesh('Aerostats',oval,satin,112,true),cab=mesh('Baskets',body,anodized,550,true)
 const fin=mesh('Vaned surface',new T.CylinderGeometry(.06,.5,1,5),satin,660,true)
 const running=mesh('Transport lights',body,flat,1200,true)
 const hoops=mesh('Envelope seams',hoop,anodized,260,true)
 const col=new T.Color(),obj=new T.Object3D()
 const graphite=0x1c303e,steelBlue=0x405f6b,tin=0x98adb6,gold=0xc69761
 const accents=[0x70fff4,0xff983d,0x8bceff,0xff6eb8],rim=[0x9edcea,0xffcc81,0xe0eaff,0xffadce]
 const mod=(a,n)=>((a%n)+n)%n
 const quadrant=(x,z)=>mod(Math.floor((x+10)/20)+3*Math.floor((z+10)/20)+1,4)
 function put(m,x,y,z,w,h,d,c,k=1,yaw=0,pitch=0,bank=0){
  const i=m.count
  if(i===m.instanceMatrix.count){stats.overflow++;return}
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  obj.rotation.set(pitch,yaw,bank,'YXZ');obj.updateMatrix()
  m.setMatrixAt(i,obj.matrix);m.setColorAt(i,col.setHex(c).multiplyScalar(k));m.count++
 }
 function sync(moving){
  for(const a of pool)if(a.moving===moving){
   const m=a.m
   m.visible=m.count>0
   if(m.visible)for(const b of [m.instanceMatrix,m.instanceColor]){
    b.clearUpdateRanges();b.addUpdateRange(0,b.itemSize*m.count);b.needsUpdate=true
   }
  }
 }
 // Curved LED mesh. Preserve the artwork, taper the edges and attenuate
 // the scanlines in the distance, where a hard grille would cause aliasing.
 const veil=new T.PlaneGeometry(1,1,16,1),attr=veil.attributes.position
 for(let i=0;i<attr.count;i++)attr.setZ(i,.033*Math.cos(pi*attr.getX(i)))
 const silk=[12,13,14,15].map(index=>{
  const tx=keep(new T.TextureLoader().load(floorArt20(index)))
  tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=2
  const m=keep(new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}))
  m.customProgramCacheKey=()=>'silk20'
  m.onBeforeCompile=s=>{
   s.uniforms.pulse20=clock
   s.fragmentShader='uniform float pulse20;\n'+s.fragmentShader.replace('#include <map_fragment>',[
    '#include <map_fragment>',
    'vec2 edge20=min(vMapUv,1.-vMapUv);',
    'float cut20=min(edge20.x,edge20.y*1.77);',
    'float scan20=vMapUv.y*332.;',
    'float freq20=1.-smoothstep(.30,1.,fwidth(scan20));',
    'float glow20=.5+.5*cos(6.283*(vMapUv.y-pulse20*.086));',
    'diffuseColor.rgb*=1.19+freq20*.118*cos(scan20*6.283)+.092*glow20;',
    'diffuseColor.rgb+=vec3(.011,.034,.055)+vec3(.31,.53,.54)*(1.-smoothstep(.001,.006,cut20));',
    'diffuseColor.a=.83*smoothstep(.002,.026,cut20);'
   ].join('\n'))
  }
  const q=mesh('Light screen '+index,veil,m,120);q.renderOrder=2;return q
 })
 function ad(x,y,z,yaw,i,w,light){
  const h=w*16/9,cs=Math.cos(yaw),sn=Math.sin(yaw)
  put(silk[i],x,y,z,w,h,w,0xffffff,1.29,yaw)
  for(const v of [-1,1]){
   put(steel,x,y+v*h*.5,z,w+1.8,1.95,2.85,graphite,1,yaw)
   put(bar,x+1.66*sn,y+v*h*.5,z+1.66*cs,w,.76,.37,light,1.81,yaw)
   put(bar,x+v*cs*w*.5,y,z-v*sn*w*.5,.53,h,.65,light,.69,yaw)
  }
  // Two outriggers reach through the lower corner roof even when the
  // advertised surface is taller than its host building.
  const lift=y-h*.5
  put(steel,x-17*sn,lift-1,z-17*cs,w*.86,2.7,34,steelBlue,1,yaw)
  for(const side of [-1,1]){
   const px=x-29*sn+side*w*.26*cs,pz=z-29*cs-side*w*.26*sn
   put(steel,px,lift*.5,pz,3.6,lift,4,graphite,1,yaw)
   put(bar,px+sn*2.08,lift*.5,pz+cs*2.08,.82,lift,.32,light,.73,yaw)
  }
  stats.signs++
 }
 // Each landmark grows from a real central roof. Heights are sampled from
 // the city's collision survey, so a new skyline seed cannot detach the mast.
 const mills=[],ships=[]
 function crown(x,y,z,zone,seed){
  const a=accents[zone],b=rim[zone],phase=seed/4294967296*turn
  const base=29+seed%9
  const ring=(radius,height,tilt=half,az=0,glow=a,power=1.65)=>{
   put(rings,x,y+height,z,radius,radius,radius,glow,power,az,tilt)
  }
  put(deck,x,y+4,z,base,10,base,graphite)
  put(slit,x,y+9,z,base+1,1.45,base+1,b,1.53)
  if(zone===0){
   // Tidal power exchanges. An offset three-blade rotor clears the spindle.
   const angle=.46*Math.sin(phase),hub=y+112,reach=57+seed%19
   put(needle,x,y+59,z,14,108,14,tin)
   put(globes,x,hub,z,7,7,14,tin,1,angle)
   put(steel,x,hub-13,z,4,40,4,graphite)
   put(bar,x,hub+7,z,2.4,1.7,2.4,0xff512e,1.9)
   for(let i=0;i<3;i++)ring(19-i*2,13+i*4,half,0,i===2?b:a,.94)
   const sx=x+13*Math.sin(angle),sz=z+13*Math.cos(angle)
   put(globes,sx,hub,sz,5.4,5.4,5.4,graphite)
   mills.push({x:sx,y:hub,z:sz,angle,reach,phase,a})
  }else if(zone===1){
   // Copper Sound. Ribbed pressure stills and stepped condenser galleries.
   const h=78+seed%43
   put(needle,x,y+h*.92,z,37,h*1.73,37,gold)
   for(let j=0;j<4;j++){
    const radius=34-j*4,level=15+j*h*.19
    put(deck,x,y+level,z,radius*2,6,radius*2,graphite)
    put(slit,x,y+level+2,z,radius*2+.5,.99,radius*2+.5,b,1.56)
    ring(radius*.88,level-4,half,0,a,1.13)
   }
   for(let k=0;k<8;k++){
    const theta=k*turn/8,dx=Math.sin(theta),dz=Math.cos(theta)
    put(steel,x+25*dx,y+h*.422,z+25*dz,3,h*.92,3,gold,1,theta,-.189)
    put(bar,x+26.6*dx,y+h*.422,z+26.6*dz,1.4,h*.85,.66,a,2,theta,-.189)
    if(k%2)continue
    const hh=h*(.89+.22*(k===2))
    put(deck,x+18*dx,y+hh*.5,z+18*dz,6,hh,6,steelBlue)
    put(slit,x+18*dx,y+hh,z+18*dz,6.1,2.8,6.1,b,1.64)
   }
   ring(13,h*1.19);ring(11.5,h*1.25)
  }else if(zone===2){
   // Moon Basin. Offset armillary frames and the silver transit mirror.
   put(needle,x,y+46,z,29,94,29,steelBlue)
   put(globes,x,y+87,z,26,26,26,tin)
   for(let j=0;j<4;j++)ring(44+j*5,87,phase+j*.83,phase*.37+j*.5,j===2?b:a,1.08)
   for(let k=0;k<6;k++){
    const rad=phase+k*turn/6,dx=Math.sin(rad),dz=Math.cos(rad)
    put(steel,x+16*dx,y+38,z+16*dz,3.2,72,4,tin,1,rad,.35)
    put(bar,x+29*dx,y+71,z+29*dz,2,12,2,b,1.34,rad,.35)
   }
   ring(32,88,half+.03,phase,b)
  }else{
   // Orchid Coast. Cross-braced fan of twelve tapering pink glass flutes.
   const h=88+seed%54
   put(needle,x,y+h*.64,z,21,h*1.27,21,graphite)
   for(let j=0;j<12;j++){
    const u=j*turn/12+phase,dx=Math.sin(u),dz=Math.cos(u),length=h*(j%2?.64:1)
    const tilt=j%2?.59:.26,radius=10+Math.sin(tilt)*length*.5
    const d=Math.cos(tilt)*length*.5
    put(needle,x+radius*dx,y+d,z+radius*dz,14,length,9,steelBlue,1,u,tilt)
    put(bar,x+(radius+3)*dx,y+d,z+(radius+3)*dz,1.83,length,.88,j%2?a:b,1.51,u,tilt)
   }
   for(let j=0;j<4;j++)ring(17+5*j,13+j*9,half,phase,a,.92)
  }
  stats.sites++
 }
 // Shared service dirigibles hold station over high-altitude transfer lanes.
 // The transverse branch stays centered over an arterial and clears street flight.
 function airship({x,y,z,phase,c,s},t){
  const az=s?half:0,dx=Math.cos(az),dz=Math.sin(az)
  const lift=y+Math.sin(t*.27+phase)*3.5,slide=33*Math.sin(t*.092+phase)
  function add(m,u,v,w,a,b,d,tint,power=1,pitch=0){
   w+=slide
   put(m,x+dx*u+dz*w,lift+v,z-dz*u+dx*w,a,b,d,tint,power,az,pitch)
  }
  add(hull,0,0,0,22,20,87,0xb1b4aa)
  add(hull,0,-5,3,21.62,15.91,83,0x394854)
  for(let i=-3;i<=3;i++){
   const w=20*i,rp=Math.sqrt(1-w*w/(87*87))
   add(hoops,0,0,w,22.36*rp,20.35*rp,20,graphite)
  }
  add(cab,0,-20,1,11,6,53,graphite)
  add(running,0,-20.31,1,11.2,1.87,50,c,1.93)
  for(const side of [-1,1]){
   add(fin,0,side*13,71,3,29,20,steelBlue,1,side===1?.45:pi-.45)
   add(cab,side*12,0,67,26,2.7,15,graphite)
   add(running,side*24,1,68,2.3,1.6,11,side>0?0x72ffe1:0xff5541,2)
   add(hull,side*14,-14,28,3.4,3.4,17,steelBlue)
   add(running,side*14,-14,44,4,4,2,c,1.7)
   for(let j=-6;j<=6;j++){
    const w=j*10,rp=Math.sqrt(1-w*w/(87*87))
    add(running,side*rp*22.03,0,w,.84,1.62,8.8,j%4?c:0xffe4b7,1.7)
   }
  }
 }
 // Sample an actual density volume, not camera-facing cloud cards. One draw
 // covers all cells. Back faces also integrate correctly from inside the layer.
 const noiseSize=32,data=new Uint8Array(noiseSize**3)
 let random=1907
 for(let i=0;i<data.length;i++){
  random=(Math.imul(1664525,random)+1013904223)>>>0
  data[i]=random>>>24
 }
 const field=keep(new T.Data3DTexture(data,noiseSize,noiseSize,noiseSize))
 field.format=T.RedFormat;field.minFilter=field.magFilter=T.LinearFilter
 field.wrapS=field.wrapT=field.wrapR=T.RepeatWrapping;field.needsUpdate=true
 const fogMat=keep(new T.ShaderMaterial({
  uniforms:{field20:{value:field},wind20:clock,amount20:{value:1}},
  transparent:true,depthWrite:false,side:T.BackSide,
  vertexShader:[
   'varying vec3 ray20,centre20,rad20,tint20;',
   'void main(){',
   'vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);',
   'ray20=p.xyz-cameraPosition;',
   'centre20=(modelMatrix*instanceMatrix[3]).xyz-cameraPosition;',
   'rad20=vec3(instanceMatrix[0].x,instanceMatrix[1].y,instanceMatrix[2].z);',
   'tint20=instanceColor;gl_Position=projectionMatrix*viewMatrix*p;}'
  ].join('\n'),
  fragmentShader:[
   'uniform highp sampler3D field20;uniform float wind20,amount20;',
   'varying vec3 ray20,centre20,rad20,tint20;',
   'void main(){',
   'vec3 u=normalize(ray20);vec3 axis=u/rad20;vec3 w=centre20/rad20;',
   'float a=dot(axis,axis),b=dot(axis,w),h=b*b-a*(dot(w,w)-1.);',
   'if(h<=0.)discard;',
   'float lo=max(0.,(b-sqrt(h))/a),hi=(b+sqrt(h))/a;',
   'if(hi<=lo)discard;',
   'float step20=(hi-lo)*.125;',
   'vec3 wind=vec3(wind20*.002,0.,wind20*.00076);float v=0.;',
   'for(int i=0;i<8;i++){',
   'vec3 p=axis*(lo+(float(i)+.5)*step20)-w;',
   'vec3 q=p*vec3(.14,.07,.137)+wind;',
   'float f=texture(field20,q).r*.72+texture(field20,q*3.83+wind).r*.28;',
   'v+=smoothstep(.14,.65,f-.48*dot(p,p));}',
   'float alpha=(1.-exp(-step20*v*.0032))*.54*amount20;',
   'vec3 sky=mix(tint20*.29,tint20*.9+vec3(.13,.15,.16),smoothstep(-.87,.88,-w.y));',
   'gl_FragColor=vec4(sky,alpha);',
   '#include <colorspace_fragment>','}'
  ].join('\n')
 }))
 const clouds=mesh('Sea fog',new T.SphereGeometry(1.05,10,8),fogMat,90)
 clouds.renderOrder=3
 const profile=[0x7ab7bb,0xda9969,0x698ac2,0xc185b6]
 function build(ax,az,d){
  for(const p of pool)if(!p.moving)p.m.count=0
  stats.sites=stats.signs=stats.overflow=0;ships.length=mills.length=0
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
   const range=Math.hypot(i+.5,j+.5)
   if(range>4.85)continue
   const sx=addGrid19(d[0],i),sz=addGrid19(d[1],j),seed=dockSeed19(sx,sz,291)
   const x=i*G,z=j*G,a=x+210,b=z+210,zone=quadrant(ax+i,az+j)
   const concert=sx===0&&sz===-1
   if(seed%3!==2||range<1.42){
    const px=ax*G+a,pz=az*G+b
    let roof=null
    for(const v of r.scenery.blocks(px,pz,26)){
     if(v.w<14||v.d<17||v.base)continue
     if(!roof||v.h>roof.h)roof=v
    }
    if(roof)crown(roof.x-ax*G,roof.h-.86,roof.z-az*G,zone,seed)
   }
   if(range<3.2){
    // Two perpendicular presentations face approaching pilots. The nearest
    // physical trim is >49 m from either axis, outside the 47.5 m flight lanes.
    const n=(seed>>>9)%4,sel=[1,0,3,2][zone],side=(seed&1)?-1:1
    const art=(seed>>>14)%3?sel:n,w=74+(seed>>>4)%14
    const y=144+(seed>>>7)%96
    if(concert)ad(x+106,197,z+366,0,0,77,accents[1])
    else ad(x+(side>0?106:314),y,z+(side>0?366:54),side>0?0:pi,art,w,accents[zone])
    if(seed%4!==0)ad(x+(side>0?54:366),166+seed%69,z+(side>0?106:314),-half*side,(n+2)%4,w*.92,rim[zone])
   }
   if(concert)ships.push({x,y:348,z,phase:.26,c:accents[1],s:true})
   else if(range<4.5&&(seed>>>8)%9===0&&ships.length<16){
    ships.push({x,y:359+seed%237,z,phase:(seed%1701)*.00368,c:accents[zone],s:!!(seed&1)})
   }
   if(seed%4!==0){
    const high=(seed>>>9)%3===0
    put(clouds,a,high?971+seed%163:564+seed%177,b,388+(seed>>>14)%206,64+(seed>>>21)%69,266+seed%167,profile[zone])
   }
  }
  stats.ships=ships.length;stats.wind=mills.length
  sync(false)
 }
 function moving(t){
  for(const p of pool)if(p.moving)p.m.count=0
  for(let k of mills){
   const {x,y,z,angle,reach,phase,a}=k
   for(let j=0;j<3;j++){
    const theta=phase+j*turn/3+t*(.24+phase*.028)
    const dx=-Math.sin(theta)*Math.cos(angle),dy=Math.cos(theta),dz=Math.sin(theta)*Math.sin(angle)
    put(fin,x+dx*reach*.51,y+dy*reach*.51,z+dz*reach*.51,7.6,reach,3.4,0xd4e2dc,1,angle,0,theta)
    put(running,x+dx*reach*.98,y+dy*reach*.98,z+dz*reach*.98,1.1,5,1.35,a,1.31,angle,0,theta)
   }
  }
  for(const ship of ships)airship(ship,t)
  sync(true)
 }
 let oldX=null,oldZ=null,closed=false
 function update(dt){
  if(closed)return
  const ax=snapSky19(r.x),az=snapSky19(r.z),d=nearPort19(r)
  if(d[0]!==oldX||d[1]!==oldZ){
   oldX=d[0];oldZ=d[1];build(ax,az,d)
  }
  stats.zone=quadrant(r.x/G,r.z/G)
  root.position.set(ax*G-r.x,0,az*G-r.z)
  clock.value=lowMotion?0:r.clock
  moving(clock.value)
  clouds.visible=!!(r.fx&&r.y>310&&clouds.count)
  fogMat.uniforms.amount20.value=T.MathUtils.smoothstep(r.y,310,515)
  stats.clouds=clouds.visible?clouds.count:0
  stats.draws=stats.instances=0
  for(const {m} of pool)if(m.visible){stats.draws++;stats.instances+=m.count}
 }
 function dispose(){
  if(closed)return
  closed=true;r.sc.remove(root);root.clear()
  for(const o of owned)o.dispose()
  owned.clear();ships.length=mills.length=pool.length=0
 }
 return {update,dispose,stats,root}
}
