// Carillon night service. Absolute coordinates are independent of the camera,
// the craft and the contents of the currently visible neighbourhood.
function blockSeed26(a,b){
 let n=Math.imul(a,0x3f9218ab)^Math.imul(b,0x3c6ef35f)^71159
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
 }
function waypoint26(index){
 if(!Number.isSafeInteger(index)||index<0||index>1000000)throw RangeError('Invalid itinerary index')
 let x=0,z=-160
 for(let n=1;n<=index;n++){
  if(n%2)x+=blockSeed26(x/80,z/80)%2?160:-160
  else z-=160
 }
 return {x,z}
}
// Open water, road and sky. All simulation coordinates are signed metres.
// Translate a small neighbourhood around the vehicle to keep GPU precision
// stable, even after many shifts of the rendering origin.
function free25(r){
 const w=r.road,k=r.k
 if(!w||w.rail||r.open25)return
 const {ship,v,water,road,air,impact}=w,sc=r.sc,c=r.c
 const V=T.Vector3,F=T.MathUtils.clamp,pi=Math.PI,tau=pi*2
 const old=[],cache=new Set(),keep=x=>{cache.add(x);return x}
 const oldFog=sc.fog,oldFar=c.far,oldP=ship.position.clone(),oldQ=ship.quaternion.clone()
 const oldCam=c.position.clone(),oldAim=c.quaternion.clone(),oldFov=c.fov
 for(const o of sc.children){
  if(o===ship||o.isLight||o.name==='South Port • breakaway loads')continue
  old.push([o,o.visible]);o.visible=false
 }
 drive24(false)
 let dead=false
 const root=new T.Group(),city=new T.Group(),beacon=new T.Group()
 root.name='Outer districts';sc.add(root);root.add(city,beacon)
 const group=()=>{const g=new T.Group();root.add(g);return g}
 c.far=620;sc.fog=new T.FogExp2(k===4?0xbe9386:road?0x906e58:0x5a727e,.00595)
 const block=80,deck=49
 let x=0,z=0,h=air?(k===4?36:23):0,yaw=0,speed=0,lift=0,turn=0,time=0
 let ix=Infinity,iz=Infinity,nextX=0,nextZ=-block*2,count=0,note='',until=0,lock=0
 let objects=[],meter,radar,ctx,readout,alert,trip,knob,words
 const signed=()=>({x,z,y:h,yaw})
 const mod=(n,d)=>((n%d)+d)%d
 const seed=blockSeed26
 let pilot=false,path=[],escaping=false,arrival=null,arrivalTime=-80,drift=0
 const snapshot=()=>({x,z,y:h,yaw,count,nextX,nextZ,dist:w.dist})
 const saved=r.restore26
 r.restore26=null
 if(saved&&Number.isSafeInteger(saved.count)&&saved.count>=0&&saved.count<=1000000&&
    ['x','z','y','yaw','nextX','nextZ','dist'].every(f=>Number.isFinite(saved[f]))&&
    Math.max(Math.abs(saved.x),Math.abs(saved.z))<1e9&&saved.dist>=0){
  x=saved.x;z=saved.z;yaw=saved.yaw
  count=saved.count;w.dist=saved.dist
  h=air?F(saved.y,1.2,169):0
  const goal=waypoint26(count)
  nextX=goal.x;nextZ=goal.z
 }
 const names=['Perch','Kingsley','Northglass','Opal','Valentine','Meridian','Cinder','Silver','Juniper','Nightjar','Ash','Carillon','Lowell','Alton','Amber','Harper']
 const wards=['Ward','Exchange','Reach','Quay','Square','Arcade','Mile','Point','Cross','Viaduct','Dock','Row']
 function district(a,b){
  const q=seed(Math.floor((a+2)/4),Math.floor((b+2)/4))
  return names[q%names.length]+' '+wards[(q>>>10)%wards.length]
 }
 function texture(i,n=1){
  const m=keep(new T.TextureLoader().load(art24(i)))
  m.colorSpace=T.SRGBColorSpace;m.wrapS=m.wrapT=T.RepeatWrapping
  m.anisotropy=4;m.repeat.set(n,n)
  return m
 }
 const cube=keep(new T.BoxGeometry()),stamp=new T.Object3D(),paint=new T.Color()
 const lit=(tint=0xffffff,more={})=>keep(new T.MeshBasicMaterial({color:tint,...more}))
 const mix=(color,roughness=.7)=>keep(new T.MeshStandardMaterial({color,roughness,metalness:.24}))
 function batch(parent,material,n){
  const o=keep(new T.InstancedMesh(cube,material,n))
  o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.setColorAt(0,paint);o.instanceColor.setUsage(T.DynamicDrawUsage)
  parent.add(o);return o
 }
 function rect(b,X,Y,Z,W,H,D,tint=0xffffff,a=0){
  if(b.count>=b.instanceMatrix.count)return
  stamp.position.set(X,Y,Z);stamp.scale.set(W,H,D);stamp.rotation.y=a;stamp.updateMatrix()
  b.setMatrixAt(b.count,stamp.matrix);b.setColorAt(b.count++,paint.setHex(tint))
 }
 function flush(b){b.instanceMatrix.needsUpdate=true;b.instanceColor.needsUpdate=true}
 const backMaterial=lit(0xffffff,{map:texture(k===5?14:12+k),fog:false,depthWrite:false})
 backMaterial.onBeforeCompile=sh=>{
  sh.uniforms.horizonColor25={value:sc.fog.color}
  sh.fragmentShader='uniform vec3 horizonColor25;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
   '#include <map_fragment>',
   'diffuseColor.rgb=mix(horizonColor25,diffuseColor.rgb, .86*smoothstep(.26,.69,vMapUv.y));'
  ].join('\n'))
 }
 const back=new T.Mesh(keep(new T.PlaneGeometry(1,1)),backMaterial)
 back.renderOrder=-1;root.add(back)
 const faces=[48,49,50,51,52,53].map(i=>{
  const m=lit(0xffffff,{map:texture(i)})
  // Size the facade to actual storey count instead of stretching one
  // photograph over a whole high-rise.
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',[
   '#include <uv_vertex>',
   'vMapUv*=vec2(max(1.,floor(length(instanceMatrix[0].xyz)/24.+.3)),max(1.,floor(length(instanceMatrix[1].xyz)/37.+.4)));'
  ].join('\n'))}
  return batch(city,m,384)
 })
 const podium=batch(city,mix(0xa8b3be),2050),edge=batch(city,lit(),2100)
 const fender=batch(city,mix(0x383e45),1550),boards=batch(city,lit(0xc4c7cc,{map:texture(water?54:56)}),390)
 // Printed storefronts are legible from either street. Box UVs keep the
 // names forward-reading on both orientations, even when flying south.
 function shop(label,sub,color){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=192
  const pen=canvas.getContext('2d')
  pen.fillStyle='#0a1a23';pen.fillRect(0,0,768,192)
  pen.fillStyle=color;pen.fillRect(0,0,9,192);pen.fillRect(759,0,9,192)
  pen.shadowColor=color;pen.shadowBlur=13;pen.textAlign='center';pen.font='bold 83px sans-serif'
  pen.fillText(label,384,100,694)
  pen.shadowBlur=2;pen.fillStyle='#f5ecdd';pen.font='bold 32px monospace'
  pen.fillText(sub,384,157,701)
  const map=keep(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return batch(city,lit(0xffffff,{map,toneMapped:false}),176)
 }
 const shops=[
  shop('ORCHARD','WALK-IN CLINIC  /  OPEN ALL NIGHT','#99f3ee'),
  shop('CORMORANT','HOTEL    •    LIFT TO LEVEL 08','#ffb37c'),
  shop('PORT RADIO','THE NIGHT DESK    /    FM 93.7','#ff7062'),
  shop('RIVET','AIRFRAME SALES & SERVICE','#83deff'),
  shop('ALTON','PICTURE HOUSE    /    SCREEN 02','#ffce8e'),
  shop('TIDELINE','BREAKFAST    /    COFFEE    /    BAR','#ffe3a1')
 ]
 const lineColors=[0xffb361,0xf5785d,0x9cebef,0xffceb2,0xf0a690]
 const seaShift={value:new T.Vector2()},pace={value:0}
 const surface=lit(0xbfcfd3,{map:texture(water?58:57,44)})
 surface.onBeforeCompile=sh=>{
  sh.uniforms.shift25=seaShift;sh.uniforms.pace25=pace
  sh.fragmentShader='uniform vec2 shift25;\nuniform float pace25;\n'+sh.fragmentShader.replace('#include <map_fragment>',[
   'vec2 street=vec2(vMapUv.x,-vMapUv.y)*20.+shift25+vec2(40.);',
   'vec2 st=abs(mod(street+40.,80.)-40.);',
   'float nearLane=min(st.x,st.y);float along=max(st.x,st.y);',
   water?[
    'vec2 drift=vMapUv+vec2(shift25.x,-shift25.y)*.05;',
    'vec3 ripple=texture2D(map,drift*2.+vec2(.001,.008)*pace25).rgb;',
    'vec3 deep=texture2D(map,drift+vec2(.004,-.003)*pace25+ripple.rb*.065).rgb;',
    'float glint=smoothstep(.015,.13,deep.g+ripple.g*.23);',
    'diffuseColor.rgb*=deep*.87+vec3(.005,.015,.024)+vec3(.49,.19,.04)*glint*smoothstep(5.,16.,nearLane);'
   ].join('\n'):[
    'diffuseColor*=texture2D(map,vMapUv+vec2(shift25.x,-shift25.y)*.05);',
    'float solid=1.-smoothstep(.10,.20,abs(nearLane-12.));',
    'float divider=(1.-smoothstep(.08,.15,abs(nearLane-5.8)))*step(2.6,mod(along,6.));',
    'float median=1.-smoothstep(.081,.18,abs(nearLane-.27));',
    'float walk=step(13.,along)*step(along,15.)*step(.86,mod(nearLane,1.5));',
    'diffuseColor.rgb+=step(12.,along)*(vec3(.43,.22,.05)*max(median,solid)+vec3(.29,.31,.30)*max(walk,divider));'
   ].join('\n')
  ].join('\n'))
 }
 const ground=new T.Mesh(keep(new T.PlaneGeometry(880,880)),surface)
 ground.rotation.x=-pi/2;ground.position.y=water?-.127:-.019;root.add(ground)
 const shadeMat=lit(0x010714,{map:flare,transparent:true,opacity:.77,depthWrite:false})
 const shade=new T.Mesh(keep(new T.PlaneGeometry(v.width*1.86,v.length*1.41)),shadeMat)
 shade.rotation.x=-pi/2;shade.position.y=water?-.101:.01;root.add(shade)
 // Every island owns the same collision bounds used to draw its foundation,
 // inhabited floors and roof plant. Seeding by absolute parcel permits backtracking.
 function rebuild(A,B){
  ix=A;iz=B;objects=[]
  for(const m of city.children)m.count=0
  for(let a=A-4;a<=A+3;a++)for(let b=B-4;b<=B+3;b++){
   let state=seed(a,b)
   const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
   const ox=(a+.5)*block,oz=(b+.5)*block,X=ox-A*block,Z=oz-B*block
   const near=Math.max(Math.abs(X),Math.abs(Z))<205
   const color=lineColors[Math.floor(rand()*lineColors.length)],pod=water?2.2:1.05
   const id=seed(Math.floor(a/3),Math.floor(b/3))%6
   const roof=rand()<.17,loft=roof?4.3:6.8+rand()*6
   objects.push([ox,oz,deck*.5,deck*.5,pod+.19])
   rect(podium,X,pod*.5-.24,Z,deck,pod+.48,deck,0x495769)
   rect(fender,X,pod,Z,deck+.1,.21,deck+.1)
   rect(faces[id],X,pod+loft*.5,Z,deck-3,loft,deck-3,0xd0dad6)
   objects.push([ox,oz,23,23,pod+loft+.44])
   rect(podium,X,pod+loft,Z,46.5,.71,46.5,0x343a42)
   for(const side of [-1,1]){
    rect(edge,X,pod-.28,Z+side*24.54,47,.102,.089,color)
    rect(edge,X+side*24.54,pod-.28,Z,.089,.102,47,color)
    if(near){
     rect(edge,X,pod+loft-.53,Z+side*23.101,45,.112,.109,0xffbd88)
     rect(edge,X+side*23.101,pod+loft-.53,Z,.109,.112,45,0x85cfe9)
     const t=X+side*23.59,u=Z-side*23.59
     rect(fender,t,pod+4.1,u,.16,8.2,.16);rect(fender,t,pod+8.14,u-side*1.3,.29,.23,2.91)
     rect(edge,t,pod+7.98,u-side*1.86,.29,.081,1.6,color)
     for(let q=-2;q<=2;q++){
      rect(fender,X+q*8,pod+1.6,Z+side*23.23,.43,3.29,.49)
      rect(fender,X+side*23.23,pod+1.6,Z+q*8,.49,3.29,.43)
     }
     rect(boards,X+7*side,pod+1.5,Z+side*23.35,9,2.75,1.215)
     rect(boards,X-side*23.35,pod+1.5,Z+9*side,1.22,2.75,8)
     const sign=seed(a+side,b)
     rect(shops[sign%6],X-8*side,pod+Math.min(4.23,loft*.57),Z+side*23.23,11.2,2.8,.28)
     rect(shops[(sign>>>5)%6],X-side*23.23,pod+Math.min(4.23,loft*.57),Z-7*side,.28,2.8,11.2)
    }
   }
   const towers=roof?1:rand()<.25?2:4
   for(let n=0;n<towers;n++){
    const w=towers===1?32:17+rand()*3,d=towers<4?35:16+rand()*4
    const tx=towers===1?0:n%2?11:-11,tz=towers<4?0:n<2?11:-11
    const xx=X+tx,zz=Z+tz,base=pod+loft
    const ht=roof?4+rand()*8:12+Math.pow(rand(),1.52)*103
    const top=base+ht,m=faces[(id+Math.floor(rand()*3))%6],tint=rand()<.51?0xf0fafb:0xc0cad5
    const side=tx>0?1:-1,sign=tz<0?-1:1
    rect(m,xx,base+ht*.5,zz,w,ht,d,tint)
    objects.push([ox+tx,oz+tz,w*.5,d*.5,top+.41])
    rect(podium,xx,top,zz,w+.4,.66,d+.4,0x435264)
    rect(podium,xx,top+1.1,zz,w*.46,2.2,d*.46,0x384655)
    objects.push([ox+tx,oz+tz,w*.23,d*.23,top+2.2])
    rect(edge,xx,top-.36,zz+sign*(d*.5+.04),w,.146,.102,color)
    rect(edge,xx+side*(w*.5+.04),top-.36,zz,.102,.146,d,0x83c4cd)
    if(ht>45){
     rect(podium,xx,top+4,zz,.22,8,.22,0xc3d3dc)
     rect(edge,xx,top+8.2,zz,.36,.35,.36,0xff5042)
     objects.push([ox+tx,oz+tz,.21,.21,top+8.41])
     rect(podium,xx+side*(w*.5+.05),top-ht*.37,zz,1.1,ht*.62,2,0x263444)
     rect(edge,xx+side*(w*.5+.65),top-ht*.37,zz,.2,ht*.58,.38,color)
    }
    if(near)for(let j=1;j<ht/18;j++){
     rect(fender,xx,top-j*17,zz,w+.11,.42,d+.11)
    }
   }
  }
  for(const m of city.children)flush(m)
 }
 // The first six relay transmissions tell one story. Later arrivals reveal
 // the public night services hiding among the towers.
 const destinations=[
  ['PIER SIX','TAILOR   /   ALTERATIONS',0xffb86b],
  ['CARILLON','FARE OFFICE   /   NIGHT LINE',0x94e6f6],
  ['GLASSHOUSE','FLOOD CLINIC   /   BATHS',0x7bf0ad],
  ['ROOFTOP','KITCHEN   /   LAST ORDERS',0xff8c5d],
  ['JUNIPER','APARTMENTS   /   LIFT',0x9fc9ff],
  ['MERIDIAN','CINEMA   /   LATE SHOW',0xff737d]
 ]
 // Six physical marquees. Use only the sidewalk behind the curb, including
 // their illuminated fascia. Signs always face the incoming line of travel.
 const frontage=group(),trim=batch(frontage,mix(0x959ca4),1350),bulbs=batch(frontage,lit(),2560)
 frontage.name='Night service • street entrances'
 const plane=keep(new T.PlaneGeometry(1,1))
 const places=destinations.map(([title,small,tone],i)=>{
  const {x:X,z:Z}=waypoint26(i)
  const prior=i?waypoint26(i-1):{x:0,z:0}
  const yaw=Math.atan2(prior.x-X,prior.z-Z),sn=Math.sin(yaw),cs=Math.cos(yaw)
  const cv=document.createElement('canvas');cv.width=960;cv.height=352
  const g=cv.getContext('2d'),ink='#'+tone.toString(16).padStart(6,'0')
  g.fillStyle='#09121a';g.fillRect(0,0,960,352)
  for(let j=0;j<352;j+=8){g.fillStyle='#10202a';g.fillRect(0,j,960,2)}
  g.fillStyle=ink
  g.fillRect(16,17,928,4);g.fillRect(16,331,928,4)
  g.textAlign='center';g.shadowColor=ink;g.shadowBlur=16
  g.font='bold 39px monospace';g.fillText('SOUTH PORT     /     0'+(i+1),480,79)
  g.font=(i%2?'bold ':'')+'132px '+(i%2?'sans-serif':'serif')
  g.fillText(title,480,219,902)
  g.font='bold 44px monospace';g.shadowBlur=4;g.fillStyle='#fff0d4';g.fillText(small,480,298,875)
  const map=keep(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const panel=new T.Mesh(plane,lit(0xffffff,{map,toneMapped:false}))
  panel.scale.set(18,7.52,1);panel.rotation.y=yaw;frontage.add(panel)
  const shine=new T.Mesh(plane,lit(tone,{transparent:true,opacity:.26,depthWrite:false,map:flare,blending:T.AdditiveBlending}))
  shine.rotation.x=-pi/2
  shine.scale.set(28,25,1);frontage.add(shine)
  return{panel,shine,X,Z,yaw,sn,cs,tone,i}
 })
 function frontages(){
  trim.count=bulbs.count=0
  for(const {X,Z,sn,cs,yaw,tone,panel,shine,i} of places){
   const u=X-x,v=Z-z,d=Math.hypot(u,v)
   panel.visible=shine.visible=d<260
   if(!panel.visible)continue
   const box=(b,x,y,z,w,a,l,t)=>rect(b,u+x*cs+z*sn,y,v+z*cs-x*sn,w,a,l,t,yaw)
   const pod=water?2.3:1.16
   panel.position.set(u-25.9*cs-15.94*sn,pod+9.42,v-15.94*cs+25.9*sn)
   shine.position.set(u-15*cs-10*sn,water?-.108:.019,v-10*cs+15*sn)
   shine.material.opacity=.21+.035*Math.cos(time*3.71+i)
   box(trim,-27.8,pod+7,-16.55,22.84,14,1.15,0x1c292b)
   box(trim,-27.8,pod+3,-16.1,22.41,4.95,.22,0x2c4b59)
   for(const side of [-1,1]){
    // Warm glass, slatted shutters and a pair of split centre doors.
    for(let j=1;j<=4;j++){
     const px=-27.8+side*(1.1+j*2.18)
     box(bulbs,px,pod+2.43,-15.88,1.95,2.89,.03,j%2?0x645345:0x416575)
     for(let f=0;f<8;f++)box(trim,px,pod+1.07+f*.37,-15.85,2,.062,.018,0x163643)
     box(bulbs,px,pod+3.87,-15.8,1.95,.092,.04,tone)
    }
    box(bulbs,-27.8+side*.96,pod+2.12,-15.93,1.79,3.58,.02,0x557279)
   }
   box(trim,-27.8,pod+5.15,-16.1,23.3,.41,.74,0x5b3828)
   box(bulbs,-27.8,pod+5.32,-15.7,23.24,.12,.12,tone)
   for(const sign of [-1,1]){
    box(bulbs,-27.8+11.23*sign,pod+9.4,-15.85,.13,8.4,.11,tone)
    box(bulbs,-27.8+1.92*sign,pod+2.5,-15.82,.12,4.78,.075,0xffecc0)
    box(trim,-27.8+1.79*sign,pod+1.9,-15.73,.09,1.16,.1,0xcfac7d)
   }
   for(let j=-5;j<=5;j++){
    box(trim,-27.8+2.18*j,pod+2.57,-15.89,.18,5.1,.18,0x162a38)
    box(bulbs,-27.8+2.18*j,pod+4.25,-15.84,1.99,.38,.1,j%3?tone:0xfff4cd)
   }
   if(d>147)continue
   // Sequential bulbs echo the number of the stop. A different illuminated
   // sculpture is mounted on the opposite corner of each intersection.
   for(let j=0;j<28;j++){
    const blink=mod(j-Math.floor(time*12),28)<7
    box(bulbs,-38.9+.812*j,pod+13.78,-15.88,.32,.25,.12,blink?0xffffff:tone)
   }
   const base=pod+9.52
   box(trim,20.5,base,-16.65,8.18,18.82,1.74,0x10161b)
   for(const s of [-1,1])box(bulbs,20.5+s*3.8,base,-15.7,.12,18.62,.08,tone)
   const led=(a,b,w,l,t=tone)=>box(bulbs,20.5+a,base+b,-15.65,w,l,.11,t)
   const dot=(a,b,t=tone)=>led(a,b,.225,.23,t)
   const ring=(x0,y0,rx,ry,n=56)=>{
    for(let j=0;j<n;j++){
     const angle=j*tau/n
     dot(x0+Math.cos(angle)*rx,y0+Math.sin(angle)*ry,mod(j-time*8,n)<6?0xffffff:tone)
    }
   }
   if(i===0){
    // A tailor's needle and the hem behind it.
    const y=1.43*Math.sin(time*3.24)
    ring(0,y+3.1,.47,1.26,32);led(0,y-1.8,.24,7.42,0xffffc4)
    for(let j=-15;j<=15;j++)dot(j*.202,-4.6+Math.sin(time*2+j*.35)*.45)
   }else if(i===1){
    ring(0,1,3,3,75)
    for(let j=0;j<14;j++)dot(Math.sin(time*.67)*j*.2,1+Math.cos(time*.67)*j*.2,0xffda8b)
    led(-.72,1,1.44,.21);led(0,-4,3.3,.6);led(0,-5,2.7,.22)
   }else if(i===2){
    led(0,2.1,4.72,1.52);led(0,2.1,1.52,4.72)
    for(let j=-15;j<=15;j++)dot(j*.2,-3.27+Math.sin(j*1.48)*Math.exp(-.22*j*j)*2.68,mod(j-time*14,31)<8?0xffffea:tone)
   }else if(i===3){
    led(0,-3,5.9,.32);led(0,-5.7,3,.21)
    for(let j=0;j<32;j++)dot(2.88*Math.cos(j*pi/32),-3-2.45*Math.sin(j*pi/32))
    for(const a of [-1.4,0,1.4])for(let j=0;j<24;j++)dot(a+.39*Math.sin(time*2.6+j*.35),-1.4+j*.23)
   }else if(i===4){
    for(let j=0;j<4;j++){
     const b=-5.3+j*3.3
     for(let f=-1;f<=1;f++)led(f*1.81,b,1.15,1.94,Math.floor(time*.84+f+j*3)%4===0?0x48462f:tone)
    }
   }else{
    ring(0,2.1,2.9,2.9,76)
    for(let j=0;j<5;j++){
     const a=j*tau/5+time*.77
     ring(Math.sin(a)*1.78,2.1+Math.cos(a)*1.78,.54,.54,15)
    }
    for(let j=-3;j<=3;j++)led(.82*j,-3.37,.5,1.66,j%2?tone:0xffefd7)
   }
   // Pools of reflected neon at the wet berth.
   for(let j=0;j<38;j++){
    const drift=time*1.6+j*Math.PI*.64
    const ax=-13+Math.sin(j*7.87)*1.94,zz=-17+j*.42
    box(bulbs,ax,water?-.108:.026,zz,.08+.82*Math.abs(Math.sin(drift)),.025,.053,tone)
   }
  }
  flush(trim);flush(bulbs)
 }
 const calls=[
  '“Someone keeps paying my mother’s fare.”',
  '“She died the night the lower platforms flooded.”',
  '“I checked the log. My father gets on at Carillon.”',
  '“He buys the window seat beside him, too.”',
  '“I finally asked him who the second ticket was for.”',
  '“He said, when you’re ready, it’s yours.”'
 ]
 const services=[
  'The flood clinic has reopened above the baths.',
  'A tailor at Pier Six stitches names into the cuffs of lost coats.',
  'The dawn ferry is carrying hospital staff home for free.',
  'Tenants at Juniper keep a room warm for night divers.',
  'The rooftop kitchen is serving breakfast until the rain stops.',
  'There’s a brass band rehearsing under the pump station.',
  'A pilot is circling the maternity ward so his wife can see him.',
  'The last cinema on the flood line has turned its screen to the street.'
 ]
 const green=lit(0x7afff1,{toneMapped:false}),hot=lit(0xffb975,{toneMapped:false})
 const hoop=keep(new T.TorusGeometry(1,.017,6,54))
 for(let j=0;j<3;j++){
  const ring=new T.Mesh(hoop,j?green:hot)
  ring.scale.setScalar((air?10:5.48)+j*.31);beacon.add(ring)
 }
 const marker=new T.Mesh(keep(new T.CylinderGeometry(.13,.13,144,6)),lit(0x53f4fb,{transparent:true,opacity:.31,depthWrite:false}))
 root.add(marker)
 function distance(){return Math.hypot(nextX-x,nextZ-z)}
 function angleTo(){return Math.atan2(x-nextX,z-nextZ)}
 function collect(){
  note=calls[count]||services[seed(nextX/block,nextZ/block)%services.length]
  arrival=[count,nextX,nextZ]
  count++;until=time+6.6
  if(pilot){
   arrivalTime=time
   // The pilot engages the mooring latch only at walking speed.
   speed=lift=turn=0
   setPilot(false)
  }
  const sign=seed(nextX/block,nextZ/block)%2?1:-1
  if(count%2)nextX+=sign*block*2
  else nextZ-=block*2
  r.sfx?.hit?.('ferry')
 }
 // Flyover traffic is on a separate express deck. Routes wrap well beyond
 // the live neighbourhood so no car materialises near the camera.
 // A synchronized night route. Each surface cab approaches the next traffic
 // light, waits, then traverses the junction while the cross street waits.
 // Service fans lift cabs into a passing flight lane near the player's craft.
 const shuttles=group(),coach=batch(shuttles,mix(0xe4e6eb),1370),windows=batch(shuttles,lit(),1560)
 const streak=batch(shuttles,lit(0xffffff,{transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}),1200)
 function cabs(){
  coach.count=windows.count=streak.count=0
  const cycle=mod(time*.098,1)
  for(let axis=0;axis<2;axis++){
   const u=F(mod(cycle+axis*.5,1)*2.09,0,1)
   const flow=80*u*u*(3-2*u)-19
   const center=axis?z:x,across=axis?x:z
   const start=Math.round(center/block),lane=Math.round(across/block)
   for(let i=lane-2;i<=lane+2;i++)for(let j=start-3;j<=start+3;j++)for(const sign of [-1,1]){
    const q=seed(i*2+axis,(j-Math.floor(time*.098+axis*.5)*sign)*2+sign)
    if(q%11<4)continue
    const transverse=i*80-across-(axis?sign:-sign)*8.8
    const axial=j*80-center+sign*flow
    const X=axis?transverse:axial,Z=axis?axial:transverse,d2=X*X+Z*Z
    if(d2>33000)continue
    const coachBus=q%5===1,sz=coachBus?8.8:4.49,L=sz*.5
    // Far above the street the player sees surface traffic at its normal level.
    const d=Math.sqrt(d2),yielding=F((45-d)/26,0,1)
    const slip=yielding*yielding*(3-2*yielding)*F((20-h)/12,0,1)
    const y=(water?.32:.69)+(axis?9:12)*slip
    const col=[0x918279,0x156c76,0xa73722,0x234054,0xd8a543][(q>>>3)%5]
    const box=(m,dx,b,dz,w,t,l,color)=>{
     const V=sign*dz,U=(axis?1:-1)*sign*dx
     rect(m,X+(axis?U:V),b,Z+(axis?V:U),axis?w:l,t,axis?l:w,color)
    }
    const hh=coachBus?1.83:1.09
    box(coach,0,y,0,2.29,.75,sz,col)
    box(coach,0,y-.37,-.15,2.05,.31,sz-.51,0x142c36)
    box(coach,0,y+.34+hh*.44,-.21,2.1,hh,sz-.98,0x0e2934)
    box(coach,0,y+.38+hh*.92,-.27,2.16,.15,sz-1.13,col)
    box(windows,0,y-.06,-L,1.86,.13,.112,0xf23e31)
    if(d<123){
     for(const edge of [-1,1]){
      const leds=coachBus?5:2
      for(let j=0;j<leds;j++)box(windows,edge*1.07,y+.36+hh*.47,j*1.27-(leds-1)*.635-.27,.043,hh*.63,1.08,coachBus?0xffbe65:0x5894b3)
      box(windows,edge*.71,y+.05,L,.63,.17,.087,0xfff6c7)
      box(coach,edge*1.11,y-.24,.03,.44,.57,sz-.24,0x2e4251)
      box(windows,edge*1.29,y-.46,.07,.086,.095,sz-.79,slip>.1?0xff9243:0x84e7ff)
      for(let l=0;l<6;l++){
       const tint=l%3===1?0xb99564:0x987841
       box(streak,edge*.64,water?-.087:.021,L+.71+l*.62,.6+l*.15,.019,.51,tint)
       box(streak,edge*.64,water?-.084:.024,-L-.21-l*.36,.51+.08*l,.016,.26,0x872312)
      }
     }
     box(windows,0,y+.43+hh*.68,L-.68,1.12,.19,.12,0xffda8e)
    }
   }
  }
  flush(coach);flush(windows);flush(streak)
 }
 const cars=group(),bodies=batch(cars,mix(0xb1bfc7),622),lamps=batch(cars,lit(),420)
 function traffic(){
  bodies.count=lamps.count=0
  for(let a=0;a<2;a++)for(let j=-3;j<=3;j++){
   const lane=(a?ix:iz)+j
   for(let t=0;t<7;t++){
    const n=seed(lane*2+a,t+917),s=t%2?1:-1
    const cross=lane*block+6*s
    const along=mod((n%600)+time*s*(9+n%14)-(a?z:x)+300,600)-300
    const X=a?cross-x:along,Z=a?along:cross-z
    if(Math.abs(X)+Math.abs(Z)>350)continue
    const alt=15+15*a+6*(t%3)+s*3
    if(Math.abs(alt-h)<13&&Math.hypot(X,Z)<26)continue
    const d=a?0:pi/2,skin=[0x4a596f,0xb37651,0xd8e4e9,0x44434e][n%4]
    rect(bodies,X,alt,Z,2.03,.81,4.68,skin,d)
    rect(bodies,X,alt+.44,Z,1.79,.59,2.71,0x152636,d)
    rect(bodies,X,alt+.75,Z,1.65,.09,2.33,skin,d)
    rect(bodies,X,alt-.12,Z,3.7,.14,1.9,0x36475a,d)
    for(const q of [-1,1]){
     const A=X+(a?q*1.85:0),B=Z+(a?0:q*1.85)
     rect(bodies,A,alt-.17,B,.63,.51,2.38,skin,d)
     rect(lamps,A,alt-.45,B,.41,.07,1.73,0x7ed6ff,d)
    }
    const dx=a?0:s*2.39,dz=a?s*2.39:0
    rect(lamps,X+dx,alt,Z+dz,1.39,.116,.11,0xaaffff,d)
    rect(lamps,X-dx,alt,Z-dz,1.56,.126,.11,0xff533c,d)
   }
  }
  flush(bodies);flush(lamps)
 }
 // Resolve three overlapping circles along the local keel against parcel
 // boundaries. Vertical and planar motion are separated so a roof can support
 // a stationary aircraft without applying a damage event each frame.
 const beam=v.width*.46,reach=Math.max(0,v.length*.5-beam)
 function ceiling(X,Z,a){
  let high=-1
  const dx=reach*Math.sin(a),dz=reach*Math.cos(a)
  for(const b of objects){
   if(Math.abs(b[0]-X)>b[2]+beam+reach||Math.abs(b[1]-Z)>b[3]+beam+reach)continue
   for(let q=-1;q<=1;q++){
    const rx=Math.max(0,Math.abs(X+dx*q-b[0])-b[2]),rz=Math.max(0,Math.abs(Z+dz*q-b[1])-b[3])
    if(rx*rx+rz*rz<beam*beam)high=Math.max(high,b[4])
   }
  }
  return high
 }
 function collision(v,side){
  if(lock>0||v<2.4||!impact.health)return
  impact.hit(Math.min(.48,.035+v*v*.00031),side)
  lock=1.1
 }
 // The automatic route first rejoins a marked lane, then turns at
 // intersections. Taking the wheel never changes position or heading.
 function setPilot(enabled){
  if(dead)return false
  pilot=!!enabled&&impact.health>0
  path=[];escaping=false
  if(!pilot)return false
  w.paused=false;w.auto=false
  const X=block*Math.round(x/block),Z=block*Math.round(z/block)
  const dx=Math.abs(X-x),dz=Math.abs(Z-z)
  const push=(a,b)=>{
   if(!path.length||a!==path.at(-1)[0]||b!==path.at(-1)[1])path.push([a,b])
  }
  // A manually piloted aircraft can be above an arbitrary rooftop.
  // Lift into free air before turning toward a street in that case.
  escaping=air&&Math.min(dx,dz)>4.8
  if(!escaping&&Math.min(dx,dz)>1.1){
   if(dx<dz)push(X,z)
   else push(x,Z)
  }
  if(dx>1.1||dz>1.1)push(X,Z)
  // A full grid traversal needs only two straight legs, even after a
  // detour. Intermediate segments are always at street centre.
  if(X!==nextX&&Z!==nextZ){
   if(Math.abs(Math.sin(yaw))>.7)push(nextX,Z)
   else push(X,nextZ)
  }
  push(nextX,nextZ)
  return true
 }
 function guide(dt,max){
  // Stop the previous user's lateral drift before leaving a narrow lane.
  if(escaping){
   speed*=Math.exp(-dt*10);turn*=Math.exp(-dt*9)
   lift+=((h<145?20:0)-lift)*(1-Math.exp(-dt*6))
   if(h>143)escaping=false
   return
  }
  const point=path[0],dx=x-point[0],dz=z-point[1],d=Math.hypot(dx,dz)
  const terminal=path.length===1
  const error=Math.atan2(Math.sin(Math.atan2(dx,dz)-yaw),Math.cos(Math.atan2(dx,dz)-yaw))
  const turnLimit=k===4?1.03:1.62
  const targetTurn=F(error*4.7,-turnLimit,turnLimit)
  const align=F(1-(Math.abs(error)*5.9)**2,0,1)
  const target=align*Math.min(max*.94,Math.max(0,(d-(terminal?1.16:.09))*2.1),Math.sqrt(35*d))
  speed+=(target-speed)*(1-Math.exp(-dt*(target>speed?2.32:6.48)))
  turn+=(targetTurn-turn)*(1-Math.exp(-dt*10.8))
  // Keep a low approach over the express deck, then settle to the curb.
  const approach=Math.min(1,d/95)
  const level=terminal?3.8+(k===4?30:20)*approach:air?23:0
  const safe=ceiling(x,z,yaw)+2
  lift+=((air?F((Math.max(safe,level)-h)*1.94,-17,18):0)-lift)*(1-Math.exp(-dt*7))
  if(!terminal&&d<.68){path.shift();speed*=.53}
 }
 function move(dt){
  const hold=r.inside25||w.auto||!impact.health
  const input=(a,b)=>hold?0:Number(!!(keys[a]||keys[b]))
  const W=input('w','arrowup'),S=input('s','arrowdown'),D=input('a','arrowleft')-input('d','arrowright')
  const up=hold?0:Number(!!keys.e)-Number(!!keys.q)
  const max=impact.health<45?12:k===5?68:k===4?32:air?49:road?38:26
  const desired=max*(W-S*.41)
  const easing=(a,q,number)=>a+(q-a)*(1-Math.exp(-dt*number))
  if(pilot&&(!impact.health||W||S||D||up))setPilot(false)
  if(pilot&&!hold)guide(dt,max)
  else{
   speed=easing(speed,desired,hold?2.6:W||S?1.68:.83)
   turn=easing(turn,D*(k===4?.89:1.44),hold?8:5.7)
   lift=easing(lift,air?up*(k===4?13:21):0,hold?7:3.1)
  }
  if(!impact.health){turn=speed=lift=0}
  if(Math.abs(speed)<.028)speed=0
  const attempt=yaw+turn*dt
  if(ceiling(x,z,attempt)<h)yaw=attempt
  else {
   turn=0
   if(pilot&&air)escaping=true
   else if(pilot&&!hold&&dt>0){
    // A hull can be parallel to the curb with too little clearance to turn.
    // Use low-speed lateral docking thrust to clear its tail. Every increment
    // passes the same three-circle tests as hand steering.
    const ax=block*Math.round(x/block)-x,az=block*Math.round(z/block)-z
    const lateral=Math.abs(ax)<Math.abs(az)
    const tx=x+(lateral?F(ax,-3.6*dt,3.6*dt):0),tz=z+(lateral?0:F(az,-3.6*dt,3.6*dt))
    if(ceiling(tx,tz,yaw)<h){
     w.dist+=Math.hypot(tx-x,tz-z)
     x=tx;z=tz
    }
   }
  }
  const dx=-Math.sin(yaw)*speed*dt,dz=-Math.cos(yaw)*speed*dt
  let blocked=0
  if(ceiling(x+dx,z,yaw)<h)x+=dx
  else blocked=Math.abs(dx)
  if(ceiling(x,z+dz,yaw)<h)z+=dz
  else blocked=Math.max(blocked,Math.abs(dz))
  if(blocked>0){
   if(pilot&&air)escaping=true
   else if(!pilot)collision(blocked/dt,turn<0?1:-1)
   speed=0
  }
  if(air){
   const floor=Math.max(1.2,ceiling(x,z,yaw)+.34)
   if(h+lift*dt<floor){collision(-lift,-1);lift=0;h=floor}
   else if(h+lift*dt>169){h=169;lift=0}
   else h+=lift*dt
  }
  w.dist+=Math.abs(speed)*dt
  if(!dt||hold||r.inside25)return
  if(pilot){
   if(distance()<1.94&&Math.abs(speed)<1.65&&(!air||h<6.5))collect()
  }else if(distance()<14)collect()
 }
 // Retract the chase arm if a building would obscure the hull.
 function camera(dt){
  const near=w.cam===2
  const waiting=count<=6&&time-arrivalTime<4.5&&Math.abs(speed)<1
  const glide=pilot&&count<6?F((47-distance())/31,0,1):waiting?1:0
  drift+=(glide-drift)*(1-Math.exp(-dt*3.7))
  const sweep=w.cam===0?drift:0
  const side=w.cam===1?1.01:sweep*.22,offset=yaw+side+w.angle
  const height=near?v.height*.66:v.height+Math.max(3,v.length*.315)
  const wanted=near?-v.length*.55:Math.max(v.length*1.12,v.width*1.33)+4.8+sweep*4.8
  const sx=Math.sin(offset),sz=Math.cos(offset)
  let range=wanted
  if(!near)for(let j=1;j<=12;j++){
   const u=wanted*j/12,high=h+v.height*.6+(height-v.height*.6)*j/12
   const X=x+sx*u,Z=z+sz*u
   if(objects.some(b=>b[4]>high&&Math.abs(X-b[0])<b[2]+.39&&Math.abs(Z-b[1])<b[3]+.39)){
    range=u-wanted/11;break
   }
  }
  c.position.set(sx*range,h+height+sweep*1.05,sz*range)
  const target=near?46:w.cam===1?1:8.4
  r.look.set(-Math.sin(yaw)*target,h+(near?v.height*.55:v.height*.64),-Math.cos(yaw)*target)
  r.look.y+=sweep*1.33
  c.aspect=cam.aspect;c.clearViewOffset();c.fov=near?69:60+sweep*4;c.lookAt(r.look);c.updateProjectionMatrix()
  back.quaternion.copy(c.quaternion)
  back.position.set(0,0,-473).applyQuaternion(c.quaternion).add(c.position)
  const H=946*Math.tan(c.fov*pi/360)*1.01
  back.scale.set(H*Math.max(1.78,c.aspect),H,1)
 }
 function chart(){
  if(!ctx)return
  const g=ctx,L=126,scale=.56
  g.clearRect(0,0,252,252)
  g.save();g.translate(L,L);g.beginPath();g.arc(0,0,123,0,tau);g.clip()
  g.fillStyle='#021724dd';g.fillRect(-126,-126,252,252)
  g.lineWidth=1.5;g.strokeStyle='#73d7d96b'
  for(const radius of [123,72]){g.beginPath();g.arc(0,0,radius,0,tau);g.stroke()}
  g.save();g.rotate(yaw)
  for(const o of objects){
   if(Math.abs(o[0]-x)>243||Math.abs(o[1]-z)>243||o[2]<8)continue
   g.fillStyle=o[4]>=h?'#54808c':'#2b4653'
   g.fillRect((o[0]-o[2]-x)*scale,(o[1]-o[3]-z)*scale,o[2]*scale*2,o[3]*scale*2)
  }
  g.fillStyle='#d0f2f6';g.font='600 17px system-ui';g.fillText('N',-6,-100)
  const angle=angleTo(),len=Math.min(108,distance()*scale)
  g.rotate(-angle)
  g.fillStyle='#75fff1';g.shadowColor='#39ffc4';g.shadowBlur=8
  g.beginPath();g.arc(0,-len,6+Math.sin(time*4),0,tau);g.fill()
  g.strokeStyle='#9bffef';g.setLineDash([5,6]);g.beginPath();g.moveTo(0,-12);g.lineTo(0,-len);g.stroke()
  g.restore()
  g.beginPath();g.moveTo(0,-15);g.lineTo(10,9);g.lineTo(0,5);g.lineTo(-10,9);g.closePath();g.fillStyle='#ffc178';g.fill()
  g.restore()
 }
 function display(){
  if(r.mode!=='drive'||r.inside25)return
  if(!meter?.isConnected){
   meter=ui.querySelector('#speed24')
   if(!meter)return
   readout=ui.querySelector('#message24');trip=ui.querySelector('.trip24 i')
   alert=ui.querySelector('.alert25');knob=ui.querySelector('.x24_auto')
   const section=meter.closest('section')
   words=section.querySelector('footer small')
   if(words)words.textContent='W S  Thrust / reverse    ·    A D  Turn'+(air?'    ·    E Q  Altitude':'')+'    ·    X  Hold    ·    Esc  Motor pool'
   radar=document.createElement('canvas');radar.width=radar.height=252
   radar.setAttribute('aria-label','Rotating radar with next transmission in cyan')
   radar.style.cssText='position:absolute;right:4vw;bottom:22vh;width:clamp(85px,17vmin,205px);height:auto;pointer-events:none'
   section.appendChild(radar);ctx=radar.getContext('2d')
  }
  if(knob)knob.textContent=w.auto?'Resume · X':'Hold · X'
  const angle=angleTo()-yaw,dir=Math.atan2(Math.sin(angle),Math.cos(angle))
  const arrow=Math.abs(dir)<.095?'Ahead':Math.abs(dir)>2.9?'Behind':dir>0?'‹ Left':'Right ›'
  const here=district(ix,iz),metres=Math.round(distance())
  meter.textContent=here+'  ·  '+(speed<-.05?'R ':'')+Math.round(3.6*Math.abs(speed))+' km/h'+(air?'  ·  '+Math.round(h)+' m':'')
  trip.style.width=(100*F(1-distance()/175,0,1))+'%'
  readout.textContent=!impact.health?'Engines offline  ·  B for cabin  /  R for breakers':w.paused?'Paused   /   P to resume':lock>.29?'Hull contact   /   Reverse or turn clear':w.auto?'Position hold   /   X to release':until>time?note:'Signal '+String(count+1).padStart(2,'0')+'   ·   '+arrow+'   '+metres+' m'
  if(pilot&&impact.health&&!w.paused&&!w.auto)readout.textContent='Auto  /  '+(destinations[count]?.[0]||'Relay '+(count+1))+'   ·   '+metres+' m'
  if(alert){
   alert.textContent='Hull '+impact.health+'%   /   '+count+' heard'+(impact.health<100?'   ·   B to repair':'')+(k!==5?'   ·   N weather':'')
   alert.classList.toggle('hot25',impact.health<45)
  }
  chart()
 }
 // Explicit travel is limited to addresses already heard on this service.
 // Keep the odometer, hull and the pending transmission unchanged.
 function returnTo(index){
  if(dead||!Number.isInteger(index)||index<0||index>=Math.min(count,6))return false
  const gate=waypoint26(index)
  setPilot(false)
  x=gate.x;z=gate.z;h=air?5:0
  turn=lift=speed=yaw=drift=until=lock=0
  arrival=null;arrivalTime=-80
  w.angle=w.cam=w.throttle=w.brake=0
  const paused=w.paused
  w.paused=false
  step(0)
  w.paused=paused
  return true
 }
 const frame={x:0,z:0}
 function step(dt){
  if(dead)return
  if(w.paused){display();return}
  const beforeX=x,beforeZ=z
  dt=Number.isFinite(dt)?F(dt,0,.16):0
  time+=dt;w.time+=dt;lock=Math.max(0,lock-dt)
  if(ix!==Math.round(x/block)||iz!==Math.round(z/block))rebuild(Math.round(x/block),Math.round(z/block))
  const n=Math.max(1,Math.ceil(dt*60))
  for(let j=0;j<n;j++)move(dt/n)
  if(ix!==Math.round(x/block)||iz!==Math.round(z/block))rebuild(Math.round(x/block),Math.round(z/block))
  w.throttle=Math.abs(speed);w.y=h-w.height;w.brake=Math.max(0,w.brake-dt)
  ship.position.set(0,h+(water?.067*Math.sin(time*1.96):0),0)
  ship.rotation.set(air?lift*.005:0,yaw,air?turn*.131:turn*.022,'YXZ')
  v.step(w.time,w.throttle/44)
  frame.x=beforeX-x;frame.z=beforeZ-z
  impact.step(dt,frame)
  city.position.set(ix*block-x,0,iz*block-z)
  seaShift.value.set(mod(x,400),mod(z,400));pace.value=time
  shade.rotation.z=yaw
  shadeMat.opacity=air?.51*Math.max(0,1-h*.036):.77
  beacon.position.set(nextX-x,h+(air?3:3.2),nextZ-z)
  beacon.rotation.y=angleTo()
  marker.position.set(nextX-x,72,nextZ-z)
  for(let j=0;j<3;j++)beacon.children[j].position.z=Math.sin(time*2+j*1.7)*1.46
  frontages();traffic();cabs();camera(dt);display()
  // A handler may open a venue, pause, save or dispose the outside world.
  // It must see a complete snapshot and never fire twice for one marker.
  if(arrival){
   const event=arrival;arrival=null
   r.arrived26?.(...event)
  }
 }
 function dispose(){
  if(dead)return
  dead=true;radar?.remove();root.removeFromParent()
  for(const o of cache)o.dispose()
  cache.clear();objects.length=0
  for(const [o,value] of old)o.visible=value
  sc.fog=oldFog;c.far=oldFar;c.fov=oldFov;c.position.copy(oldCam);c.quaternion.copy(oldAim);c.updateProjectionMatrix()
  ship.position.copy(oldP);ship.rotation.order='XYZ';ship.quaternion.copy(oldQ)
  impact.reset()
  if(r.open25?.dispose===dispose)r.open25=null
 }
 // A saved position is shared across the fleet. A larger replacement craft
 // may overlap a wall, or the previous aircraft may be above a rooftop.
 // Test the replacement hull against the actual parcel before first motion.
 if(saved){
  rebuild(Math.round(x/block),Math.round(z/block))
  const top=ceiling(x,z,yaw)
  if(top>=h){
   if(air)h=Math.max(147,Math.min(169,top+1))
   else{x=ix*block;z=iz*block}
   note=air?'Clearance adjusted above the roof':'Nearest open junction   /   Transfer complete'
   until=3.4
  }
 }
 r.open25={step,dispose,setPilot,snapshot,returnTo,get pilot(){return pilot},get district(){return district(ix,iz)},get position(){return signed()},get heard(){return count},get target(){return {x:nextX,z:nextZ}}}
 step(0)
}
