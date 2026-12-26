// South Port refits. All new hard points are in the original model's own
// coordinates, before the aircraft is centred for the flight dynamics.
function aviator32(i,ship){
 const root=ship.root,base=root.children[0],saved=ship.step,drop=ship.dispose
 const V=(...p)=>new T.Vector3(...p),sides=[-1,1],tau=Math.PI*2,Q=tau/4
 const res=new Set(),own=m=>(res.add(m),m),groups=[],buckets=new Map(),vanes=[],thrust=[]
 const mat=own(new T.MeshStandardMaterial({vertexColors:true,metalness:.58,roughness:.32,side:T.DoubleSide}))
 const lit=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}))
 mat.name='Titanium and ceramic';lit.name='Navigation lights'
 const bronze=0xd4803d,black=0x0e1922,blue=0x253f54,steel=0x8c9ba4,trim=0xd2cbb6
 // Glossy paint catches passing strips of light on the route. Compute the
 // reflected vector in world space so highlights respond to bank and orbit.
 // Imported hangar materials are shared with other chapters, so clone those.
 const copy=new Map(),uniform={value:0}
 root.traverse(o=>{
  if(!o.isMesh||!o.material?.isMeshStandardMaterial)return
  if(i>=13){
   if(!copy.has(o.material))copy.set(o.material,own(o.material.clone()))
   o.material=copy.get(o.material)
  }
  const m=o.material
  if(m.roughness>.58)return
  m.onBeforeCompile=sh=>{
   sh.uniforms.rainFilm32=uniform
   sh.vertexShader='varying vec3 skinPos32;\n'+sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nskinPos32=(modelMatrix*vec4(transformed,1.)).xyz;')
   sh.fragmentShader='uniform float rainFilm32; varying vec3 skinPos32;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',[
    'vec3 ref32=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
    'float edge32=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);',
    'vec3 plane32=skinPos32 + ref32*15.;',
    'float interval32=abs(fract(plane32.y*.127)-.5);',
    'float x32=.5+.5*cos(plane32.x*.29-plane32.z*.37);',
    'float broad32=exp(-8.*interval32);',
    'float glint32=broad32*.52+1.3*(1.-smoothstep(.012,.034+min(.095,fwidth(plane32.y)*.14),interval32));',
    'vec3 lit32=mix(vec3(.13,.6,.93),vec3(1.,.42,.11),smoothstep(.4,.62,x32));',
    'outgoingLight+=lit32*glint32*(.03+.31*edge32)*(.6+.7*rainFilm32)*smoothstep(.18,.81,1.-roughnessFactor)*(.47+.53*cos(plane32.z*.18))* (1.-smoothstep(112.,240.,skinPos32.y));',
    '#include <opaque_fragment>'].join('\n'))
  }
  m.customProgramCacheKey=()=>'port-coating-32'
 })
 const unit=new T.BoxGeometry(),circle=new T.CylinderGeometry(1,1,1,9),up=V(0,1,0)
 // Rigid parts share one indexed mesh per material and moving parent.
 function place(parent,g,col,x,y,z,sx,sy,sz,rot,isLit=false){
  const m=isLit?lit:mat
  if(!buckets.has(parent))buckets.set(parent,new Map())
  const batch=buckets.get(parent)
  if(!batch.has(m))batch.set(m,{p:[],n:[],rgb:[],idx:[]})
  const {p,n,rgb,idx}=batch.get(m),offset=p.length/3,c=new T.Color(col),a=g.attributes,tmp=V()
  for(let j=0;j<a.position.count;j++){
   tmp.fromBufferAttribute(a.position,j)
   tmp.set(tmp.x*sx,tmp.y*sy,tmp.z*sz).applyQuaternion(rot)
   p.push(x+tmp.x,y+tmp.y,z+tmp.z)
   tmp.fromBufferAttribute(a.normal,j)
   tmp.set(tmp.x/sx,tmp.y/sy,tmp.z/sz).normalize().applyQuaternion(rot)
   n.push(tmp.x,tmp.y,tmp.z);rgb.push(...c.toArray())
  }
  for(let j of g.index.array)idx.push(j+offset)
 }
 function box(parent,col,x,y,z,w,h,l,rx=0,ry=0,rz=0,isLit=false){
  place(parent,unit,col,x,y,z,w,h,l,new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'ZYX')),isLit)
 }
 function link(p,col,a,b,r,emit=false){
  const v=V(...a),u=V(...b).sub(v),len=u.length()
  v.addScaledVector(u,.5)
  place(p,circle,col,v.x,v.y,v.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,u.normalize()),emit)
 }
 function group(p,name,x=0,y=0,z=0){
  const q=new T.Group();q.name=name;q.position.set(x,y,z);p.add(q);groups.push(q);return q
 }
 const mount=group(i<13?base:root,'South Port retrofit')
 if(i>=13)mount.position.copy(base.position)
 const gas=own(new T.ShaderMaterial({
  uniforms:{power:{value:0},clock:{value:0}},transparent:true,blending:T.AdditiveBlending,
  side:T.FrontSide,depthWrite:false,toneMapped:false,
  vertexShader:'varying vec2 polar; void main(){polar=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:[
   'uniform float power,clock; varying vec2 polar; void main(){',
   'float z=polar.y, v=polar.x*6.2831853;',
   'float plume=pow(1.-z,2.)*(.53+.19*cos(33.*z-2.+power*3.)+.20*cos(15.*v+14.*z+sin(clock*11.))) ;',
   'vec3 shade=mix(vec3(.12,.43,.98),vec3(.56,1.7,2.3),pow(1.-z,6.));',
   'gl_FragColor=vec4(shade,plume*power);}'].join('\n')
 }))
 const cone=own(new T.CylinderGeometry(.045,.706,1,28,1,true).translate(0,.5,0).rotateX(Q))
 // Segmented exhaust petals and eight removable latches around a ceramic lip.
 function exhaust(p,x,y,z,r,air=true){
  const n=16
  for(let j=0;j<n;j++){
   const a=j*tau/n,X=Math.cos(a)*r,Y=Math.sin(a)*r
   box(p,j%2?blue:steel,x+.92*X,y+.92*Y,z-.145*r,.088*r,.32*r,.405*r,0,-.19,a)
   box(p,j%4?black:bronze,x+.96*X,y+.96*Y,z-.22*r,.089*r,.145*r,.292*r,0,-.19,a)
   box(p,trim,x+.875*X,y+.875*Y,z+.053*r,.077*r,.26*r,.024*r,0,0,a)
   if(j%2===0)box(p,0xffac42,x+.8*X,y+.8*Y,z+.047*r,.063*r,.119*r,.047*r,0,0,a,true)
  }
  if(!air)return
  const jet=new T.Mesh(cone,gas)
  jet.position.set(x,y,z-.06*r);jet.scale.set(r,r,r)
  jet.userData={effect32:true};jet.name='Condensation';p.add(jet)
  thrust.push([jet,r])
 }
 const sockets=[
  [[.77,.861,4.015,.409]],[[.501,.939,3.419,.269]],[],[[2.138,2.386,4.958,.645]],
  [[4.372,3.077,8.27,1.232],[4.372,3.077,-1.78,1.232,false]],[],[],
  [[.749,2.806,1.903,.315,false]],[[.791,2.613,3.459,.285,false]],[],[[.553,2.401,3.596,.52]],[],
  [[2.369,1.937,6.929,.656],[.914,2.224,7.355,.878]],[[1.585,1.497,11.445,1.48]],[[4.49,.014,5.82,.76,false]]
 ]
 for(let s of sides){
  for(let [x,y,z,r,b] of sockets[i])exhaust(mount,x*s,y,z,r,b)
  if(i===9){
   const pod=base.getObjectByName('Vector turbine '+(s===1?'R':'L'))
   // The rescue ship's own jets are already steered by its gimbals.
   exhaust(group(pod,'Engine latches '+s),0,0,1.159,.482,false)
  }
  if(i===2||i===5||i===11){
   // Searchlights and service cages ahead of the pusher propellers.
   for(const z of (i===11?[-4.047,3.45]:[i===2?2.998:3.327])){
    const x=(i===11?2.402:i===2?3.013:2.825)*s,y=i===11?1.759:1.57
    for(let k=0;k<14;k++){
     const a=tau*k/14,X=Math.cos(a),Y=Math.sin(a)
     link(mount,k%2?bronze:trim,[x+.50*X,y+.50*Y,z+.26],[x+.41*X,y+.41*Y,z-.69],.027)
     box(mount,0xffc474,x+.52*X,y+.52*Y,z,.047,.15,.1,0,0,a,true)
    }
    link(mount,blue,[x,y-.2,z-.41],[x,y-.76,z-.41],.18)
    link(mount,0xffd696,[x,y-.7,z-.41],[x,y-.784,z-.41],.14,true)
   }
  }
  if(i===6){
   // Hinged mooring guides stay on the gondola during envelope release.
   for(let j=0;j<6;j++){
    let z=-1.26+j*.505
    link(mount,steel,[s*.84,.61,z],[s*1.18,1.03,z],.045)
    link(mount,bronze,[s*.84,1.32,z],[s*1.18,1.03,z],.047)
   }
   link(mount,black,[s*1.18,1.03,-1.32],[s*1.18,1.03,1.33],.072)
   link(mount,0xffbe6b,[s*1.236,1.06,-1.32],[s*1.236,1.06,1.33],.023,true)
  }
 }

 // Split speed brakes on the two patrol craft. Each bank has an independent
 // pivot so the high wing can be trimmed in a turn. Hinges rotate around the
 // forward pin, not the centre of the plate.
 if(i===0||i===9){
  const pet=i===9
  for(const s of sides){
   const x=(pet?.71:.78)*s,y=pet?.615:1.907,z=pet?2.157:1.743
   const r=group(base,'Split brake '+(s>0?'starboard':'port'),x,y,z)
   vanes.push([r,s])
   const l=pet?.803:1.4,w=pet?.633:.85
   link(mount,steel,[x-s*.12,y-.233,z-.138],[x-s*.12,y,z],.055)
   link(mount,blue,[x+s*.16,y-.334,z+.085],[x+s*.16,y,z],.064)
   link(mount,black,[x-.28,y,z],[x+.28,y,z],.065)
   link(mount,bronze,[x-.224,y,z],[x-.095,y,z],.076)
   link(mount,bronze,[x+.095,y,z],[x+.224,y,z],.076)
   // Stacked trailing-edge skin, torque rib, inset port/starboard markers.
   box(r,black,0,0,l*.52,w,.062,l)
   box(r,pet?trim:blue,0,.03,l*.43,w*.97,.046,l*.82)
   box(r,pet?blue:steel,0,-.005,l*.947,w*.962,.082,l*.12)
   box(r,bronze,s*w*.427,.057,l*.442,w*.116,.02,l*.894)
   box(r,black,-s*w*.221,.059,l*.428,w*.064,.02,l*.796)
   for(let j=0;j<7;j++)box(r,j%3?black:steel,s*w*.056,.056,l*(.15+j*.071),w*.42,.045,l*.032,.29)
   for(let j=0;j<4;j++)box(r,j%2?bronze:trim,(j-1.5)*w*.18,.048,l*.917,w*.127,.017,l*.15,0,-s*.314)
   box(mount,s<0?0xff5535:0x61eece,x,y-.067,z-.088,.47,.035,.055,0,0,0,true)
   if(pet){
    // Hinged searchlight pods on the forward cheeks.
    link(mount,blue,[s*1.008,-.136,-3.185],[s*1.184,-.074,-3.313],.114)
    link(mount,steel,[s*1.184,-.074,-3.297],[s*1.184,-.074,-3.497],.139)
    link(mount,black,[s*1.184,-.074,-3.484],[s*1.184,-.074,-3.517],.119)
    link(mount,0xaff5ff,[s*1.184,-.074,-3.509],[s*1.184,-.074,-3.527],.097,true)
    // Laced structural rails between the recovery hook and the canopy.
    for(let k=0;k<2;k++)link(mount,k?steel:black,[s*(.84+k*.12),.407,1.413],[s*(1.03+k*.12),.187,2.985],.039)
    for(let j=0;j<6;j++)link(mount,j%3?blue:bronze,[s*(.855+.031*j),.419-.036*j,1.48+.233*j],[s*(1.015+.031*j),.386-.036*j,1.62+.233*j],.028)
    for(let j=0;j<3;j++)box(mount,0x91ebff,s*(.787+j*.073),.506,3.264,.033,.02,.121,0,s*.27,0,true)
    continue
   }
   for(const d of sides){
    const X=2.08*s,Z=2.38*d
    // Flush carriage fasteners lie just outside the swept rotor disk.
    for(let j=0;j<32;j++){
     const a=tau*j/32,u=Math.cos(a),v=Math.sin(a)
     box(mount,j%4===0?bronze:black,X+u,1.446,Z+v,.137,.029,j%4?.036:.102,0,-a)
     if(j%4===0)link(mount,trim,[X+u,1.451,Z+v],[X+u,1.482,Z+v],.024)
     if(j%8<4)box(mount,s<0?0xff6740:0x69dcff,X+u*.926,1.436,Z+v*.926,.022,.032,.147,0,-a,0,true)
    }
    for(let j=0;j<10;j++){
     const a=tau*j/10,u=Math.cos(a),v=Math.sin(a)
     link(mount,bronze,[X+u*.202,1.412,Z+v*.202],[X+u*.202,1.46,Z+v*.202],.022)
    }
    // Rear heat exchangers behind the lift ducts.
    if(d>0)for(let j=0;j<6;j++){
     const u=1.806+.116*j,h=.991+.041*Math.cos((j-2.5)*.61)
     box(mount,black,u*s,h,3.444,.112,.367,.183,-.185)
     box(mount,j%2?steel:blue,u*s,h,3.525,.053,.353,.07,-.185)
     box(mount,0xff532a,u*s,h+.033,3.57,.025,.196,.041,-.185,0,0,true)
    }
   }
   for(let j=0;j<5;j++){
    const z=-.58+j*.285
    link(mount,steel,[s*1.496,1.184,z],[s*1.294,1.47,z+.071],.024)
    box(mount,bronze,s*1.535,1.206,z,.123,.047,.145,0,.09,-s*.064)
   }
   link(mount,steel,[s*1.56,1.157,-.76],[s*1.563,1.157,.829],.019)
   box(mount,black,s*1.503,1.219,.033,.119,.067,1.876)
   box(mount,0xff9550,s*1.561,1.237,.033,.03,.021,1.564,0,0,0,true)
   // Towed rescue line and red guarded locking levers.
   link(mount,blue,[s*.131,.547,3.589],[s*.191,.636,3.944],.068)
   link(mount,0xb43119,[s*.194,.622,3.906],[s*.193,.558,3.846],.067)
  }
  if(!pet){
   box(mount,black,0,.889,3.708,.739,.351,.159)
   for(let d of sides)link(mount,bronze,[d*.364,.781,3.781],[d*.365,.981,3.781],.023)
   if(typeof document!=='undefined'){
    const c=document.createElement('canvas');c.width=384;c.height=144;const g=c.getContext('2d')
    g.fillStyle='#fbc376';g.fillRect(0,0,384,144)
    g.fillStyle='#132127';g.textAlign='center';g.font='bold 27px monospace';g.fillText('S O U T H   P O R T',192,34)
    g.fillRect(22,43,340,4);g.font='bold 92px monospace';g.fillText('NG  04',192,127)
    const tex=own(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
    const m=own(new T.MeshBasicMaterial({map:tex}));m.name='Port Authority'
    const tag=new T.Mesh(own(new T.PlaneGeometry(.658,.249)),m)
    tag.position.set(0,.89,3.789);mount.add(tag)
   }
  }
 }
 function flush(){
  for(const [parent,b] of buckets)for(const [m,{p,n,rgb,idx}] of b){
   const g=own(new T.BufferGeometry())
   for(const [k,a] of [['position',p],['normal',n],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(a,3))
   g.setIndex(idx)
   const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;mesh.castShadow=m===mat
   mesh.name=parent.name+' / '+m.name;parent.add(mesh)
  }
  buckets.clear()
 }
 flush()
 let power=0,tick=0,tape=0,pit=null,screen=null,screenTex=null,previous=V(),velocity=0
 ship.step=function(t,v=0){
  const dt=Math.min(.1,Math.max(0,t-tick))
  power=Math.min(1,Math.max(0,v));saved(t,power)
  const bank=root.rotation.z
  for(const [a,s] of vanes){
   const target=.265-.535*Math.max(0,1-power*2.27)-.45*s*bank
   a.rotation.x+=(target-a.rotation.x)*(1-Math.exp(-7.55*dt))
  }
  gas.uniforms.clock.value=t;gas.uniforms.power.value=power
  for(const [jet,r] of thrust){
   jet.visible=power>.18
   jet.scale.z=r*(.12+power*power*3.79)*(.97+.043*Math.sin(t*39.6))
  }
  const pos=root.position
  const instant=Math.hypot(pos.x-previous.x,pos.z-previous.z)/Math.max(.001,dt)
  velocity=tick===0||instant>260?0:velocity+(instant-velocity)*(1-Math.exp(-7*dt))
  previous.copy(pos);tick=t
 }

 // The pilot sees a separate near-field assembly. It renders on its own
 // camera layer only and never appears in the street puddle reflections.
 function instrumentBay(){
  pit=group(root.parent,'Forward flight station')
  const frame=group(pit,'Window frames')
  const tone=i===1||i===4||i===6||i===9?bronze:i===3||i===8?0xad2f22:blue
  for(const s of sides){
   // Front posts angle inward to meet the brow. Double seals with grab
   // handles, hand-wound harnesses and illuminated circuit breakers.
   for(const [dx,r,col] of [[-.051,.021,black],[-.017,.022,steel],[.028,.052,blue],[.086,.048,black]]){
    link(frame,col,[s*(.919+dx),-.695,-.962],[s*(.677+dx),.782,-.954],r)
   }
   link(frame,tone,[s*.829,-.465,-.908],[s*.662,.55,-.902],.012)
   link(frame,black,[s*.922,-.531,-.938],[s*.969,.668,-.947],.043)
   for(const y of [-.344,-.248,.312,.495,.581]){
    const x=s*(.788-.164*y)
    box(frame,steel,x,y,-.899,.092,.042,.079,0,0,.164*s)
    box(frame,black,x,y,-.855,.078,.034,.012,0,0,.164*s)
    box(frame,0xffb16d,x,y,-.847,.047,.011,.007,0,0,.164*s,true)
   }
   link(frame,black,[s*.69,.768,-.947],[s*.823,.915,-.939],.118)
   link(frame,blue,[s*.765,.917,-.962],[s*.205,.985,-.972],.098)
   link(frame,trim,[s*.701,.841,-.904],[s*.259,.898,-.916],.011)
   link(frame,0x92d5df,[s*.647,.86,-.936],[s*.436,.884,-.938],.006,true)
   box(frame,black,s*.6,-.789,-.954,.795,.53,.175)
   box(frame,tone,s*.572,-.532,-.966,.56,.039,.212)
   link(frame,blue,[s*.812,-.584,-.879],[s*.251,-.443,-.89],.063)
   link(frame,trim,[s*.812,-.532,-.876],[s*.237,-.389,-.884],.009)
   link(frame,blue,[s*.917,-.42,-.946],[s*.657,-.742,-.963],.142)
   for(let j=0;j<8;j++){
    const y=-.437-.032*j
    box(frame,steel,s*.764,y,-.791,.058,.027,.056)
    box(frame,j%2?tone:black,s*.763,y,-.752,.039,.016,.029)
    box(frame,j===1||j===6?0xff9243:0x86c5bc,s*.734,y,-.763,.01,.008,.035,0,0,0,true)
   }
  }
  box(frame,black,0,-.713,-.893,.605,.61,.194)
  box(frame,blue,0,-.393,-.891,.502,.041,.228)
  box(frame,0xa0bac6,0,-.377,-.788,.465,.018,.035,0,0,0,true)
  box(frame,black,0,.992,-.988,.668,.211,.12)
  for(let j=-6;j<=6;j++){
   box(frame,j%2?steel:blue,j*.042,.886,-.913,.038,.127,.066,-.23)
   box(frame,j%3?0x78b6cd:0xffb876,j*.042,.863,-.879,.015,.025,.027,0,0,0,true)
  }
  flush()
  const surf=document.createElement('canvas');surf.width=1120;surf.height=164
  screen=surf.getContext('2d');screenTex=own(new T.CanvasTexture(surf));screenTex.generateMipmaps=false
  screenTex.minFilter=T.LinearFilter;screenTex.colorSpace=T.SRGBColorSpace
  const display=own(new T.MeshBasicMaterial({map:screenTex,toneMapped:false}))
  display.name='Flight parameters'
  const plane=new T.Mesh(own(new T.PlaneGeometry(1.026,.208)),display)
  plane.name='PFD';plane.position.set(0,-.486,-.742);pit.add(plane)
  // Rain beads are confined to the edges and slide down at different rates.
  const dewMat=own(new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{rain:uniform,clock:gas.uniforms.clock},
   vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:[
    'uniform float rain,clock; varying vec2 st;',
    'float bead(vec2 p,float speed){',
    'float col=fract(sin(floor(p.x)*327.33)*1342.33);',
    'p.y+=col*29.+speed*clock*(.34+.66*col);',
    'float seed=fract(sin(dot(floor(p),vec2(103.7,135.2)))*5261.7);',
    'vec2 g=(fract(p)-.5)*vec2(1.2,1.)+vec2(.47*(seed-.5),0.);',
    'float d=length(g);',
    'float rim=smoothstep(.105,.174,d)*(1.-smoothstep(.174,.234,d));',
    'float shine=1.-smoothstep(.018,.097,length(g-vec2(-.038,.079)));',
    'return (rim*.35+shine)*smoothstep(.44,.67,seed);}',
    'void main(){vec2 p=st-.5;float lim=smoothstep(.17,.388,abs(p.x))+.55*smoothstep(.27,.45,p.y);',
    'float a=bead(st*vec2(96.,37.),.74)+.53*bead(st*vec2(167.,88.),.01);',
    'gl_FragColor=vec4(.64,.823,.91,a*lim*rain*.47);}'].join('\n')
  }))
  const dew=new T.Mesh(own(new T.PlaneGeometry(2.6,2.2)),dewMat);dew.position.z=-1.055;pit.add(dew)
  pit.traverse(o=>{o.layers.set(26);o.frustumCulled=false;o.castShadow=o.receiveShadow=false})
 }
 function drawPanel(){
  const g=screen,h=((Math.round(-root.rotation.y*360/tau)%360)+360)%360
  g.fillStyle='#03131b';g.fillRect(0,0,1120,164)
  g.textAlign='center'
  const field=(x,head,str,col)=>{
   g.fillStyle='#0a242b';g.fillRect(x-95,7,190,150)
   g.fillStyle=col;g.font='bold 24px monospace';g.fillText(head,x,36)
   g.font='bold 65px monospace';g.fillStyle='#bbfff0';g.fillText(str,x,109,181)
   for(let j=-6;j<=6;j++){g.fillStyle=j===0?col:'#43777e';g.fillRect(x+j*13-1,128,j===0?4:2,j%3?7:16)}
  }
  const pad=n=>Math.max(0,Math.round(n)).toString().padStart(3,'0')
  field(107,'SPD   KM/H',pad(velocity*3.6),'#55dcee')
  field(306,'ALT     M',pad(root.position.y),'#f9b978')
  field(814,'HDG   DEG',pad(h),'#55dcee')
  field(1013,'PWR     %',pad(power*100),'#f9b978')
  g.save();g.beginPath();g.rect(418,4,284,156);g.clip()
  g.translate(560,82);g.rotate(root.rotation.z)
  g.translate(0,root.rotation.x*145)
  g.fillStyle='#1d5368';g.fillRect(-216,-216,432,216)
  g.fillStyle='#392d28';g.fillRect(-216,0,432,216)
  g.fillStyle='#b5ebef';g.fillRect(-216,-1,432,3)
  for(let j=-3;j<=3;j++)if(j)g.fillRect(-26,j*22,52,2)
  g.restore();g.fillStyle='#ffbc68';g.fillRect(478,78,60,7);g.fillRect(582,78,60,7);g.fillRect(555,77,10,9)
  screenTex.needsUpdate=true
 }
 ship.cockpit32=function(camera,on,climate=0){
  uniform.value=+(climate===1)
  if(!on){
   camera.layers.disable(26)
   if(pit){pit.visible=false;pit.removeFromParent()}
   return
  }
  if(!pit)instrumentBay()
  if(pit.parent!==root.parent)root.parent.add(pit)
  camera.layers.enable(26);pit.visible=true
  const f=Math.tan(camera.fov*tau/720),d=.462
  pit.scale.set(d*f*camera.aspect,d*f,d);pit.position.copy(camera.position);pit.quaternion.copy(camera.quaternion)
  if(!tape||tick-tape>=1/16){drawPanel();tape=tick}
 }
 ship.dispose=function(){
  for(const o of groups)o.removeFromParent()
  for(const [o] of thrust)o.removeFromParent()
  unit.dispose();circle.dispose()
  for(const o of res)o.dispose()
  res.clear();drop()
 }
 return ship
}
