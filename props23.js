// Lantern Court. Local +Z faces the viewer. Dimensions and camera anchors are in metres.
function props23(r){
 const own=o=>(r.own(o),o),P=Math.PI,H=P/2,A=P*2,V=(...a)=>new T.Vector3(...a)
 const items={},pending=[],clockwork=[],groups=[],cache=new Map(),damp=T.MathUtils.damp
 const clip=n=>Math.max(0,Math.min(1,n)),sm=x=>clip(x)**2*(3-2*clip(x))
 const ink=0x13202a,black=0x080d11,ivory=0xfbe9c3,gold=0xe3ab61,bronze=0x936138,steel=0x839198,
  red=0xc7462e,mint=0x66e5c6,amber=0xffaa48,verdi=0x164d50,ox=0x79291e
 function group(p,x=0,y=0,z=0,n=''){
  const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);groups.push(g);return g
 }
 function site(name,x,y,z,rot,target,eye){
  const o=group(r.sc,x,y,z,'Lantern Court • '+name);o.rotation.y=rot;o.updateMatrixWorld(true)
  items[name]={o,target:o.localToWorld(V(...target)).toArray(),eye:o.localToWorld(V(...eye)).toArray()}
  return o
 }
 function art(i){
  let tex
  pending.push(new Promise(resolve=>{tex=own(new T.TextureLoader().load(art23(i),()=>resolve(true),undefined,()=>resolve(false)))}))
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.name='Port plate '+i;return tex
 }
 const brass=own(new T.MeshStandardMaterial({map:art(4),color:0xeac896,metalness:.56,roughness:.45}))
 const porcelain=own(new T.MeshStandardMaterial({map:art(11),color:0xece7ce,metalness:.04,roughness:.25}))
 function paint(c,t=0){
  if(typeof c!=='number')return c
  const key=c+'_'+t;if(cache.has(key))return cache.get(key)
  const m=own(t===2?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:[.04,.64,0,.32][t],roughness:[.56,.32,0,.19][t]}))
  m.userData.batch=t;cache.set(key,m);return m
 }
 function shine(c,gain=1){
  const m=own(new T.MeshBasicMaterial({color:c}));m.color.multiplyScalar(gain);return m
 }
 function mesh(p,g,c,x,y,z,t=0,rx=0,ry=0,rz=0){
  const o=new T.Mesh(own(g),paint(c,t));o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');p.add(o)
  return o
 }
 function box(p,c,x,y,z,w,h,l,t=0,b=0){
  const g=new T.BoxGeometry(w,h,l,b?5:1,b?5:1,b?5:1)
  if(b){
   const pos=g.attributes.position,nor=g.attributes.normal,low=V(-w/2+b,-h/2+b,-l/2+b),high=low.clone().negate(),a=V(),u=V()
   for(let i=0;i<pos.count;i++){
    a.fromBufferAttribute(pos,i);u.copy(a).clamp(low,high);a.sub(u)
    if(a.lengthSq()<1e-14)continue
    a.normalize();nor.setXYZ(i,a.x,a.y,a.z);u.addScaledVector(a,b);pos.setXYZ(i,u.x,u.y,u.z)
   }
  }
  return mesh(p,g,c,x,y,z,t)
 }
 const stem=(p,c,x,y,z,a,h,t=1,rx=0,rz=0,b=a,n=28)=>mesh(p,new T.CylinderGeometry(a,b,h,n),c,x,y,z,t,rx,0,rz)
 const face=(p,c,x,y,z,a,h,t=1)=>stem(p,c,x,y,z,a,h,t,H)
 function oval(p,c,x,y,z,w,h,d,t=1){
  const o=mesh(p,new T.SphereGeometry(1,24,14),c,x,y,z,t);o.scale.set(w,h,d);return o
 }
 const ring=(p,c,x,y,z,a,b,t=1,rx=H,n=48)=>mesh(p,new T.TorusGeometry(a,b,8,n),c,x,y,z,t,rx)
 const pipe=(p,c,path,radius,t=1,n=16)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>V(...a))),n,radius,8,false),c,0,0,0,t)
 function lathe(p,c,x,y,z,profile,t=1,n=48){return mesh(p,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),n),c,x,y,z,t)}
 function plate(w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const ctx=cv.getContext('2d');draw(ctx,w,h)
  const tex=own(new T.CanvasTexture(cv));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 function graphic(p,x,y,z,w,h,tex,rx=0,lit=false,cut=false){
  const m=own(lit?new T.MeshBasicMaterial({map:tex,transparent:cut}):new T.MeshStandardMaterial({map:tex,roughness:.52,transparent:cut}))
  return mesh(p,new T.PlaneGeometry(w,h),m,x,y,z,0,rx)
 }
 function lettering(c,txt,x,y,w,h,color='#f1d4a1',font='monospace'){
  c.fillStyle=color;c.font='bold '+h+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y,w)
 }
 function label(p,x,y,z,w,h,txt,bg='#11262a',col='#ffd692',rx=0,lit=true){
  return graphic(p,x,y,z,w,h,plate(512,96,(c,a,b)=>{
   c.fillStyle=bg;c.fillRect(0,0,a,b);lettering(c,txt,a/2,b/2+3,a-32,59,col)
  }),rx,lit)
 }
 const falloff=plate(128,128,c=>{
  const gr=c.createRadialGradient(64,64,0,64,64,64)
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.58,'rgba(255,255,255,.74)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,128,128)
 })
 const shadeMat=own(new T.MeshBasicMaterial({color:0x020400,map:falloff,transparent:true,opacity:.79,depthWrite:false}))
 const shade=(p,x,y,z,w,h)=>mesh(p,new T.PlaneGeometry(w,h),shadeMat,x,y,z,0,-H)
 function screw(p,x,y,z,rad=.008){
  face(p,steel,x,y,z,rad,.004);box(p,black,x,y,z+.0021,1.4*rad,.23*rad,.001).rotation.z=(x-2*y)*19
 }
 function bolts(p,w,h,y,z){for(const s of [-1,1])for(const t of [-1,1])screw(p,s*w,y+t*h,z)}
 const tape=site('tape',5.32,.8,-1.10,-H,[0,.312,.012],[.045,.505,1.12])
 shade(tape,0,.001,0,1.29,.84)
 const monitor=group(tape,0,.044,.121,'Meridian dual track recorder')
 monitor.rotation.x=-.16
 for(const s of [-1,1]){
  box(tape,black,s*.269,.026,.02,.092,.052,.395,0,.012)
  box(monitor,ox,s*.373,.277,-.084,.041,.552,.237,0,.012)
  box(monitor,bronze,s*.358,.277,.031,.009,.538,.016,1)
 }
 box(monitor,ink,0,.28,-.098,.726,.558,.216,1,.025)
 box(monitor,0x5e6b68,0,.28,.011,.706,.538,.014,1,.005)
 box(monitor,0x1a2d31,0,.334,.019,.689,.422,.008,1)
 bolts(monitor,.333,.244,.28,.027)
 for(let i=-14;i<=14;i++)box(monitor,black,i*.019,.559,-.092,.010,.003,.111)
 const deckGlow=shine(amber),recLight=shine(red)
 const meterMap=plate(576,312,(c,w,h)=>{
  c.fillStyle='#ffe1a1';c.fillRect(0,0,w,h);c.strokeStyle='#2b2420';c.lineWidth=4
  for(let j=0;j<=32;j++){
   const a=(j/32-.5)*1.43,r=j%4?302:273
   c.strokeStyle=j>23?'#b6301c':'#241612';c.beginPath();c.moveTo(w/2+Math.sin(a)*r,403-Math.cos(a)*r);c.lineTo(w/2+Math.sin(a)*324,403-Math.cos(a)*324);c.stroke()
  }
  lettering(c,'−20    −10    −3    0   +3',w*.5,42,496,34,'#2c2015')
  lettering(c,'VU',w/2,213,116,52,'#472309','serif')
 })
 const meters=[],spools=[]
 for(const s of [-1,1]){
  const x=s*.166
  const hub=group(monitor,x,.370,.032,s<0?'Supply':'Take up')
  face(hub,black,0,0,0,.154,.011)
  face(hub,0x302121,0,0,.027,.126,.025)
  const wound=hub.children[1]
  const rotor=group(hub,0,0,.051,'Reel')
  ring(rotor,bronze,0,0,0,.145,.007,1,0);ring(rotor,steel,0,0,.003,.151,.0022,1,0)
  face(rotor,steel,0,0,.003,.062,.013);face(rotor,black,0,0,.013,.041,.011)
  face(rotor,gold,0,0,.022,.019,.013);face(rotor,ink,0,0,.031,.011,.009)
  for(let j=0;j<3;j++){
   const ang=j*A/3,bar=group(rotor,0,0,0);bar.rotation.z=ang
   box(bar,j===1?bronze:steel,0,.096,.005,.045,.1,.012,1,.004)
   box(bar,ink,0,.101,.012,.008,.059,.003,1)
   face(bar,black,0,.049,.013,.007,.004)
   box(bar,gold,0,.141,.009,.023,.010,.002,1)
  }
  spools.push({rotor,wound,s})
  box(monitor,black,x,.070,.025,.144,.087,.025,1,.008)
  const meter=graphic(monitor,x,.070,.039,.127,.066,meterMap,0,true)
  const needle=group(monitor,x,.039,.041,'Level needle');box(needle,black,0,.026,0,.002,.051,.001,2)
  meters.push({needle,meter})
  const roller=group(monitor,s*.253,.203,.054)
  face(roller,steel,0,0,0,.024,.05);face(roller,gold,0,0,.03,.009,.01)
  box(monitor,black,s*.32,.069,.031,.043,.072,.022)
  face(monitor,steel,s*.286,.073,.048,.031,.034);face(monitor,ink,s*.286,.073,.067,.024,.008)
  for(let j=0;j<12;j++){
   const x=s*.286+Math.sin(j*.424-2.33)*.041,y=.073+Math.cos(j*.424-2.33)*.041
   face(monitor,ivory,x,y,.025,.0015,.005,2)
  }
  for(let j=0;j<3;j++)face(monitor,j===1?deckGlow:steel,s*.32,.049+j*.021,.045,.006,.008)
 }
 pipe(monitor,0x321e13,[[-.286,.34,.059],[-.273,.18,.059],[-.19,.157,.059],[0,.157,.059],[.19,.157,.059],[.273,.18,.059],[.286,.34,.059]],.0045,0)
 box(monitor,verdi,0,.167,.057,.259,.075,.084,1,.009)
 label(monitor,0,.173,.100,.223,.037,'MERIDIAN   M–7')
 box(monitor,black,0,.066,.043,.169,.084,.046,1,.011)
 for(let i=-2;i<=2;i++)box(monitor,i===2?red:i===-1?amber:steel,i*.03,.058,.079,.026,.033,.033,1,.006)
 face(monitor,recLight,.041,.095,.068,.006,.006)
 face(monitor,deckGlow,-.041,.095,.068,.006,.006)
 pipe(tape,black,[[-.28,.022,-.13],[-.45,.012,-.26],[-.71,.021,-.087],[-.84,.145,-.22],[-.75,.05,-.52]],.009,0)
 const marker=box(monitor,ivory,.286,.089,.073,.003,.014,.002,2)
 const dial=group(monitor,.286,.073,.073,'Jog')
 marker.removeFromParent();dial.add(marker);marker.position.set(0,.016,.001)
 clockwork.push((dt,time,s)=>{
  const on=s.power==='home',p=clip(s.tape||0),run=s.playing&&on
  for(const {rotor,wound,s:side} of spools){
   const f=side<0?1-p:p,diam=Math.sqrt(.22+.78*f)
   rotor.rotation.z=-(9.5*P*p+side*3.5*p*(1-p))
   wound.scale.x=wound.scale.y=diam
  }
  deckGlow.color.set(amber).multiplyScalar(on?1.8:.053);recLight.color.set(red).multiplyScalar(run?2:.081)
  dial.rotation.z=2.33-p*4.66
  meters.forEach(({needle,meter},i)=>{
   const movement=.81*(run?.86+.26*Math.sin(time*19+i)*Math.cos(time*11.3)+.32*Math.sin(time*5+i*.46):0)
   needle.rotation.z=damp(needle.rotation.z,.68-movement,17,dt)
   meter.material.color.setScalar(on?1.16:.098)
  })
 })

 // Three places at the stove, including the guest's unmarked cup.
 const tea=site('tea',-5.4,.91,-1,H,[0,.262,.012],[.1,.74,1.36])
 const kettle=group(tea,-.408,.082,-.096,'Kettle')
 shade(tea,-.408,.0009,-.096,.72,.62)
 box(tea,0x324142,-.408,.032,-.096,.505,.062,.485,1,.022)
 stem(tea,black,-.408,.068,-.096,.198,.015)
 const stove=shine(red)
 ring(tea,stove,-.408,.076,-.096,.173,.006)
 face(tea,stove,-.604,.032,.148,.011,.009)
 for(let j=0;j<3;j++)face(tea,j===0?bronze:steel,-.278+.041*j,.036,.151,.015,.012)
 const shell=[[.001,.002],[.108,.002],[.133,.008],[.145,.024],[.153,.062],[.154,.121],[.144,.159],[.122,.197],[.09,.218],[.081,.224],[.001,.224]]
 lathe(kettle,brass,0,0,0,shell)
 for(const [y,rad] of [[.018,.140],[.033,.147],[.17,.138],[.195,.123],[.225,.082]])ring(kettle,gold,0,y,0,rad,.0042)
 oval(kettle,gold,0,.225,0,.084,.022,.084)
 stem(kettle,black,0,.255,0,.016,.026);oval(kettle,ink,0,.273,0,.031,.014,.031)
 for(const side of [-1,1]){
  pipe(kettle,bronze,[[0,.134,.144*side],[0,.195,.171*side],[0,.343,.164*side],[0,.391,.112*side],[0,.391,0]],.010)
  stem(kettle,gold,0,.135,.148*side,.022,.027,1,H)
 }
 stem(kettle,0x382720,0,.391,0,.021,.236,0,H)
 for(let j=-7;j<=7;j++)ring(kettle,j===7||j===-7?gold:bronze,0,.391,j*.016,.021,.002,1,0,20)
 const tip=V(.273,.219,0)
 pipe(kettle,brass,[[.112,.075,0],[.184,.084,0],[.227,.129,0],[.248,.188,0],[tip.x,tip.y,tip.z]],.024)
 stem(kettle,bronze,.162,.088,0,.025,.064,1,0,-1.26,.055)
 stem(kettle,gold,tip.x,tip.y,0,.029,.009,1,0,-.71)
 stem(kettle,black,tip.x+.003,tip.y+.004,0,.020,.008,1,0,-.71)
 pipe(kettle,0x63392c,[[-.135,.146,0],[-.193,.158,0],[-.213,.106,0],[-.172,.058,0],[-.145,.049,0]],.011)
 const cups=[]
 for(const [i,x] of [.046,.322,.602].entries()){
  const c=group(tea,x,.003,.137,'Cup '+(i+1)),glaze=[porcelain,0x265b6a,0xe6e0d4][i]
  const edge=[gold,0x95cfbb,steel][i]
  shade(c,0,0,0,.34,.32)
  lathe(c,glaze,0,0,0,[[0,.003],[.086,.003],[.112,.011],[.116,.018],[.11,.021],[.073,.011],[0,.01]],3)
  ring(c,edge,0,.020,0,.108,.0022)
  const cup=lathe(c,glaze,0,.011,0,[[.001,0],[.043,0],[.044,.013],[.060,.029],[.068,.06],[.074,.119],[.069,.119],[.062,.057],[.052,.03],[0,.017]],3,64)
  if(i!==2){
   const p=cup.geometry.attributes.position
   for(let j=0;j<p.count;j++){
    const a=Math.atan2(p.getX(j),p.getZ(j)),n=a-(i?.47:-.24)
    if(p.getY(j)>.115&&Math.abs(n)<.16)p.setY(j,.119-.015*(1-Math.abs(n)/.16))
   }
   cup.geometry.computeVertexNormals()
   ring(c,edge,0,.107,0,.072,.0025)
   ring(c,edge,0,.101,0,.071,.0014)
   pipe(c,bronze,[[.033,.121,.065],[.031,.11,.065],[.038,.102,.061],[.033,.08,.06],[.046,.066,.047]],.0014)
  }
  const sign=i===0?-1:1
  pipe(c,glaze,[[.058*sign,.105,0],[.101*sign,.118,0],[.112*sign,.084,0],[.092*sign,.059,0],[.061*sign,.055,0]],.009,3)
  const teaLevel=stem(c,0x7b3312,0,.093,0,.064,.005,3)
  const rim=ring(c,0xa35a20,0,.095,0,.062,.0016)
  teaLevel.visible=rim.visible=false
  cups.push({teaLevel,rim,x,steam:0})
 }
 const tray=group(tea,.377,.002,-.226,'Loose leaf')
 box(tray,0x472916,0,.022,0,.685,.032,.205,0,.012)
 for(let j=-1;j<=1;j++){
  const y=.152+j*.039,x=j*.174,t=[verdi,ox,0x313940][j+1]
  stem(tray,t,x,.035+y/2,0,.073,y,3)
  stem(tray,brass,x,y+.045,0,.076,.022)
  ring(tray,gold,x,.049,0,.073,.002)
  label(tray,x,.046+y/2,.074,.096,.042,['PEKOE','SALT','EARL GREY'][j+1],'#e0ceaf','#321e13',0,false)
 }
 const teaStream=stem(tea,0xc17822,0,.22,0,.005,1,3)
 let sequence=[],elapsed=0,last=null
 const vapor=[]
 for(let i=0;i<27;i++){
  const cloud=own(new T.SpriteMaterial({map:falloff,opacity:0,blending:T.AdditiveBlending,depthWrite:false,transparent:true,color:0xd4e2df}))
  const billow=new T.Sprite(cloud);tea.add(billow);vapor.push(billow)
 }
 // The hand follows the turned handle, not the spout. The wrist twists
 // separately to keep the forearm in a natural line back toward the shoulder.
 function pourGlove(){
  const hand=group(tea,0,0,0,'Eli • gripping hand')
  const storm=0x273641,hide=0x252931,pad=0x131a20,seam=0x7b7768,welt=0x39434b
  const wrist=group(hand,-.091,.032,.002,'Storm cuff')
  // Fitted, reinforced palm and saddle seam across the back.
  oval(hand,hide,-.039,.027,0,.071,.031,.057,0).rotation.z=.092
  oval(hand,welt,-.044,.046,0,.052,.016,.047,0).rotation.z=.078
  oval(hand,pad,-.021,.052,-.001,.029,.014,.047,0)
  for(const z of [-.032,-.010,.012,.034]){
   const joint=oval(hand,welt,-.008,.06,z,.022,.009,.009,0)
   joint.rotation.z=-.11
  }
  for(const side of [-1,1]){
   pipe(hand,hide,[[-.089,.048,.035*side],[-.056,.057,.040*side],[-.028,.057,.045*side],[-.006,.053,.049*side]],.0024,0,8)
   for(let j=0;j<8;j++)box(hand,seam,-.077+j*.007,.052+j*.00083,side*(.037+j*.0013),.0037,.001,.0014)
  }
  // Four different-length phalange arcs wrap the brass-bound grip.
  const fingers=[]
  for(let j=0;j<4;j++){
   const z=(1.5-j)*.0235,b=[.0118,.0126,.0121,.0108][j],end=[-.009,-.014,-.01,-.004][j]
   const finger=group(hand,-.003,.046,z,'Flexion '+j)
   fingers.push(finger)
   const offset=[-.002,.001,.002,-.002][j]
   pipe(finger,hide,[[-.026,.001,0],[-.005,.003,0],[.018,-.005,0],[.034,-.023,0],[.039+offset,-.046,0],[.030,-.068,0],[.012,-.079,0],[end,-.079,0]],b,0,22)
   oval(finger,pad,end,-.079,0,b*.99,b,b*.91,0)
   const joint=oval(finger,welt,.021,-.006,0,.015,.010,b*.97,0)
   joint.rotation.z=-.71
   oval(finger,pad,.038+offset,-.039,0,.012,.014,b,0)
   for(let q=0;q<2;q++){
    const a=box(finger,welt,.042+offset,-.032-.006*q,0,.009,.002,.015,0)
    a.rotation.z=.27
   }
  }
  const thumb=group(hand,-.06,.027,.039,'Thumb')
  oval(thumb,hide,.006,-.003,0,.034,.022,.017,0).rotation.z=-.27
  pipe(thumb,hide,[[0,.003,0],[.016,-.016,.006],[.033,-.031,.011],[.054,-.037,.012],[.073,-.028,.008]],.0143,0,15)
  oval(thumb,pad,.071,-.028,.008,.017,.015,.014,0)
  pipe(thumb,welt,[[.017,-.015,.02],[.032,-.03,.026],[.05,-.033,.026],[.063,-.031,.022]],.0017,0,9)
  // Tapered sleeve with raised folds, stitched band, and oxide buckle.
  const sleeve=group(wrist,0,0,0,'Waxed canvas')
  sleeve.rotation.z=-.16;sleeve.rotation.y=.58
  const shape=[[.043,-.004],[.045,.017],[.052,.038],[.05,.051],[.055,.078],[.070,.097],[.073,.109],[.070,.121],[.076,.143],[.07,.16],[.082,.199],[.085,.207],[.077,.216],[.085,.274],[.088,.29],[.089,.30],[.083,.316],[.096,.419],[.101,.453],[.099,.473],[.12,.564],[.112,.61],[.141,.79],[.16,1.5]]
  const fabric=lathe(sleeve,storm,0,0,0,shape,0,24)
  fabric.rotation.z=H
  const pos=fabric.geometry.attributes.position
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),a=Math.atan2(x,z)
   const fold=1+.061*Math.cos(7*a+y*11)*sm(y*5)+.034*Math.sin(4*a+y*31)
   pos.setXYZ(j,x*fold,y+Math.sin(a*2+y*14)*.015*sm(y*7),z*fold)
  }
  fabric.geometry.computeVertexNormals()
  for(const [x,d,c] of [[-.01,.045,black],[-.027,.049,welt],[-.042,.051,pad],[-.071,.054,welt],[-.096,.068,pad],[-.113,.072,welt]]){
   ring(sleeve,c,x,0,0,d,.0024,0,0,26).rotation.y=H
  }
  stem(sleeve,pad,-.055,0,0,.056,.036,0,0,H)
  box(sleeve,bronze,-.056,.015,.054,.038,.03,.009,1,.004)
  box(sleeve,ink,-.056,.015,.06,.021,.017,.003)
  box(sleeve,steel,-.056,.015,.062,.004,.024,.001,1)
  pipe(sleeve,welt,[[-.108,.025,.067],[-.223,.033,.071],[-.345,.031,.081],[-.46,.024,.097],[-.59,.046,.10],[-.774,.065,.124]],.0026,0,17)
  hand.visible=false
  const grip=V()
  return f=>{
   hand.visible=f>.001
   if(!hand.visible)return
   hand.position.copy(grip.set(0,.391,0).applyQuaternion(kettle.quaternion)).add(kettle.position)
   const loose=1-f
   hand.position.x-=loose*.83;hand.position.y+=loose*.32
   hand.position.z+=loose*.19
   hand.rotation.z=kettle.rotation.z*.38-.06*loose
   sleeve.rotation.z=-.13-kettle.rotation.z*.23
   sleeve.rotation.y=.60+.16*clip((hand.position.x+.3)*1.1)
   for(const [j,o] of fingers.entries())o.rotation.z=loose*(.83+j*.06)
   thumb.rotation.z=-loose*.57
  }
 }
 const grasp=r.editable23?null:pourGlove()
 let holding=false
 const down=V(-.408,.082,-.096),out=V(),spout=V()
 clockwork.push((dt,time,s)=>{
  const q=s.tea||0
  if(last===null||q<last){
   sequence=[];holding=false;elapsed=0;cups.forEach((cup,i)=>cup.steam=q>=2&&i<q?1:0)
  }else if(q>last&&q>=2){
   for(let i=last>=2?last:0;i<q;i++)sequence.push(i)
   if(!elapsed)elapsed=.0001
  }
  last=q;teaStream.visible=false
  if(sequence.length){
   elapsed=Math.min(1.52,elapsed+dt)
   const a=cups[sequence[0]],u=elapsed/1.52
   const reach=holding?1:sm(u/.165),release=sequence.length===1?sm((1-u)/.165):1
   const f=sm((u-.165)/.187)*sm((.835-u)/.187),tilt=sm((u-.265)/.10)*sm((.735-u)/.1)
   kettle.rotation.z=-.955*tilt
   spout.copy(tip).applyQuaternion(kettle.quaternion)
   out.set(a.x-spout.x,.289+.064*tilt,.137)
   kettle.position.copy(down).lerp(out,f);kettle.position.y+=.077*Math.sin(P*f)
   grasp?.(reach*release)
   if(u>.361&&u<.646){
    const start=spout.add(kettle.position)
    teaStream.visible=true;teaStream.position.set(start.x,(start.y+.093)*.5,start.z)
    teaStream.scale.set(.6+.4*Math.sin((u-.345)*3*P),start.y-.093,1)
    a.steam=sm((u-.345)*3)
   }
   if(u>=1){a.steam=1;sequence.shift();elapsed=0;holding=sequence.length>0}
  }else{kettle.position.copy(down);kettle.rotation.z=0;holding=false;grasp?.(0)}
  for(const a of cups){
   a.teaLevel.visible=a.rim.visible=a.steam>.01
   a.teaLevel.position.y=.048+a.steam*.048;a.rim.position.y=a.teaLevel.position.y+.003
   a.teaLevel.scale.x=a.teaLevel.scale.z=a.rim.scale.x=a.rim.scale.z=.85+a.steam*.15
  }
  const active=q>0&&s.power==='home'
  stove.color.set(red).multiplyScalar(active?2:.075)
  const pos=spout.copy(tip).applyQuaternion(kettle.quaternion).add(kettle.position)
  vapor.forEach((o,i)=>{
   const cup=i<9?null:cups[Math.floor((i-9)/6)],t=(time*.46+i*.383)%1
   const opacity=cup?cup.steam:q>0?.9:0
   o.visible=opacity>.01;if(!o.visible)return
   o.position.set((cup?cup.x:pos.x)+Math.sin(t*7+i)*t*.048,(cup?.112:pos.y)+t*.37,(cup?.137:pos.z)+Math.cos(7*t+time)*t*.044)
   o.material.opacity=opacity*.095*Math.sin(t*P)
   o.scale.set(.024+t*.13,.09+t*.11,1)
  })
 })

 // Wet print in a ribbed bath. The paper and its image occupy separate layers.
 const photo=site('photo',-.56,.78,-.58,0,[.02,.044,0],[.02,.76,.475])
 shade(photo,0,.001,0,.98,.84)
 box(photo,0x282c32,0,.025,0,.696,.047,.51,0,.015)
 for(const s of [-1,1]){
  box(photo,ink,.329*s,.057,0,.039,.073,.495,0,.014)
  box(photo,ink,0,.056,.242*s,.686,.074,.029,0,.012)
  box(photo,0x8a7770,0,.095,.242*s,.641,.004,.003,1)
  for(let j=0;j<12;j++)box(photo,0x495960,s*.33,.095,(j-5.5)*.032,.028,.005,.008)
 }
 for(let i=-12;i<=12;i++)box(photo,verdi,i*.025,.049,0,.012,.009,.416,0,.004)
 const paper=group(photo,-.014,.058,.006,'Silver print')
 paper.rotation.y=-.051
 box(paper,0xd9d2b9,0,.002,0,.545,.005,.369)
 const image=graphic(paper,0,.005,0,.5025,.335,art(10),-H,true,true)
 image.material.depthWrite=false;image.renderOrder=1
 const wet=own(new T.MeshStandardMaterial({color:0xd2e3ee,opacity:.126,transparent:true,depthWrite:false,roughness:.18,metalness:.33}))
 const water=mesh(photo,new T.PlaneGeometry(.618,.448),wet,0,.072,0,0,-H);water.renderOrder=2
 const ripple=own(new T.MeshBasicMaterial({color:0xf4eede,transparent:true,opacity:.15,depthWrite:false}))
 const rings=[]
 for(let i=0;i<3;i++){const a=ring(photo,ripple,.139,.073,-.036,.09,.00075,0,H);a.renderOrder=3;rings.push(a)}
 const safe=shine(red)
 stem(photo,black,-.401,.013,-.228,.075,.026)
 stem(photo,bronze,-.401,.027,-.228,.066,.010)
 stem(photo,safe,-.401,.102,-.228,.046,.145)
 for(let j=0;j<=5;j++)ring(photo,black,-.401,.044+j*.023,-.228,.048,.002)
 stem(photo,black,-.401,.177,-.228,.054,.026)
 stem(photo,bronze,-.401,.194,-.228,.027,.015)
 for(let j=0;j<6;j++)stem(photo,bronze,-.401+.049*Math.cos(j*A/6),.106,-.228+.049*Math.sin(j*A/6),.003,.142)
 const redLight=new T.PointLight(0xff1c0a,0,1.75,2)
 redLight.position.set(-.324,.17,-.226);photo.add(redLight)
 const tongs=group(photo,.393,.011,.023);tongs.rotation.y=-.064
 for(const s of [-1,1]){
  const arm=box(tongs,steel,.012*s,.003,0,.012,.012,.325,1);arm.rotation.y=s*.061
  box(tongs,verdi,s*.021,.006,.151,.018,.018,.046,0,.004)
 }
 ring(tongs,steel,0,.007,-.14,.012,.004)
 label(photo,0,.056,.257,.206,.043,'DEVELOPER     01','#282d2c','#b6b5a6',0,false)
 clockwork.push((dt,time,s)=>{
  const active=s.power==='dark',reveal=clip(s.photo||0)
  safe.color.setHex(red).multiplyScalar(active?2.6:.14)
  redLight.intensity=damp(redLight.intensity,active?.51:0,9,dt)
  image.material.opacity=sm(reveal)
  image.material.color.set(active?0xffb593:0xfff4dc)
  rings.forEach((a,i)=>{
   const v=(time*.47+.067*i)%1
   a.scale.setScalar(.08+v*1.6);a.visible=active&&v<.89&&v>.03
  })
  wet.opacity=.093+.022*Math.sin(time*1.5)
 })
 // The lockbox. Turned rim, guilloche on the lid, felt bed and old brass hinges.
 const tin=site('box',.56,.78,-.58,0,[0,.19,-.052],[.036,.617,.804])
 shade(tin,0,.001,0,.97,.674)
 const coffer=group(tin,0,0,0,'Wedding tin')
 coffer.rotation.y=.097
 box(coffer,brass,0,.043,0,.543,.077,.378,1,.019)
 box(coffer,ox,0,.082,0,.501,.012,.341,0,.005)
 for(const s of [-1,1]){
  box(coffer,brass,s*.262,.092,0,.019,.069,.36,1,.008)
  box(coffer,brass,0,.092,s*.181,.534,.069,.019,1,.008)
  box(coffer,gold,0,.118,s*.19,.525,.007,.004,1)
  box(coffer,bronze,0,.045,s*.19,.521,.009,.004,1)
  stem(coffer,gold,.155*s,.129,-.189,.015,.109,1,0,H)
  for(let j=-2;j<=2;j++)screw(coffer,.105*j,.083,.192,.005)
 }
 const lid=group(coffer,0,.128,-.189,'Brass hinge')
 box(lid,brass,0,.033,.189,.543,.066,.378,1,.021)
 box(lid,verdi,0,.066,.189,.495,.009,.33,1,.004)
 for(let i=0;i<2;i++){
  for(const s of [-1,1]){
   box(lid,gold,0,.071,.189+s*(.151-.01*i),.47-i*.023,.003,.002,1)
   box(lid,gold,s*(.234-.01*i),.071,.189,.002,.003,.302-i*.02,1)
  }
  ring(lid,gold,0,.072,.189,.117-.009*i,.0017)
 }
 for(let j=0;j<16;j++){
  const x=Math.sin(j*P/8)*.053,z=.189+Math.cos(j*P/8)*.053
  ring(lid,bronze,x,.072,z,.047,.001)
 }
 label(lid,0,.073,.189,.171,.048,'LANTERN  COURT','#0e2b30','#e9c58d',-H,false)
 box(lid,gold,0,.022,.38,.086,.032,.006,1)
 box(coffer,gold,0,.091,.196,.041,.058,.008,1)
 face(coffer,black,0,.086,.202,.009,.004)
 const cover=group(lid,0,-.001,.189,'Lining');cover.rotation.x=P
 box(cover,verdi,0,.002,0,.496,.004,.333)
 for(let j=-6;j<=6;j++)box(cover,0x2c5e59,j*.036,.005,0,.001,.001,.302)
 for(let j=-1;j<=1;j++)ring(cover,gold,j*.052,.006,0,.065,.001)
 const note=group(coffer,-.101,.092,.006,'Fare stub');note.rotation.y=-.14
 const stub=plate(528,752,(c,w,h)=>{
  c.fillStyle='#d7b982';c.fillRect(0,0,w,h)
  c.strokeStyle='#79301c';c.lineWidth=4;c.strokeRect(17,17,w-34,h-34)
  lettering(c,'SOUTH PORT',264,86,424,74,'#76251c','serif')
  lettering(c,'SLATE WHARF',264,160,420,52,'#331f1b')
  for(let j=0;j<3;j++)c.fillRect(49,211+j*181,430,6)
  lettering(c,'2',264,305,228,140,'#822e15','serif')
  lettering(c,'PASSENGERS',264,451,406,50,'#38251b')
  lettering(c,'ONE WAY',264,527,375,40,'#38251b')
  lettering(c,'F  /  009481',264,656,414,47,'#38251b')
 })
 box(note,0xcbb993,0,.001,0,.188,.003,.266)
 graphic(note,0,.003,0,.186,.265,stub,-H)
 for(let j=0;j<2;j++)stem(note,ox,-.058+j*.113,.005,-.026,.011,.002)
 const slip=group(coffer,-.04,.09,0,'Receipt');slip.rotation.y=.09
 const receipt=plate(336,688,(c,w,h)=>{
  c.fillStyle='#c9c6ac';c.fillRect(0,0,w,h)
  lettering(c,'PILOTS   UNION',w*.5,42,279,34,'#34241f')
  for(let j=0;j<21;j++){
   c.fillStyle='#463c2f';c.fillRect(25,81+25*j,92+(j*83)%89,6);c.fillRect(222,81+25*j,72,6)
  }
  lettering(c,'RECEIVED',w*.5,627,248,35,'#762a20')
 })
 graphic(slip,0,.0015,0,.144,.292,receipt,-H)
 for(const [j,x,z] of [[0,.094,.033],[1,.168,-.052]]){
  const a=group(coffer,x,.093,z,'Band '+(j+1))
  shade(a,0,0,0,.143,.144)
  const band=group(a,0,.016,0);band.rotation.x=j?.089:-.073
  const rad=j?.051:.043
  lathe(band,j?0xf4c161:0xe6b881,0,0,0,[[rad,-.013],[rad+.005,-.010],[rad+.006,.007],[rad+.004,.013],[rad,.014],[rad-.003,.009],[rad-.003,-.011],[rad,-.013]],1)
  ring(band,0xffdf98,0,.008,0,rad+.006,.0018)
  ring(band,bronze,0,-.005,0,rad+.006,.0011)
 }
 let angle=null
 clockwork.push((dt,time,s)=>{
  const to=s.box?-1.78:0
  angle=angle==null?to:damp(angle,to,6.7,dt)
  lid.rotation.x=angle
 })

 // Main changeover. The lever is physically aligned to each of the three detents.
 const panel=site('panel',5.91,1.44,2.10,-H,[0,0,.149],[.052,.036,1.62])
 box(panel,0x203334,0,0,.022,.68,.91,.145,1,.023)
 box(panel,bronze,0,0,.095,.633,.868,.021,1,.009)
 box(panel,0x283a45,0,0,.106,.616,.851,.022,1,.010)
 bolts(panel,.282,.39,0,.118)
 label(panel,0,.361,.118,.435,.073,'LANTERN  /  23','#13252e','#f4d5a1',0,false)
 box(panel,black,0,.218,.128,.536,.166,.021,1,.009)
 const indicators=[]
 for(const [j,x] of [[0,-.166],[1,0],[2,.166]]){
  const glow=shine(ivory)
  indicators.push(glow)
  face(panel,bronze,x,.241,.148,.049,.028)
  face(panel,black,x,.241,.167,.040,.015)
  oval(panel,glow,x,.241,.177,.034,.034,.016)
  label(panel,x,.166,.140,.142,.043,['HOUSE','SAFE','PILOT'][j],'#142322','#e7e1ca',0,false)
  for(let a=0;a<5;a++)box(panel,bronze,x+(a-2)*.016,.405,.12,.008,.012,.004,1)
 }
 box(panel,black,0,-.092,.124,.544,.399,.012,1,.004)
 const lever=group(panel,0,-.169,.158,'Changeover lever')
 face(panel,brass,0,-.169,.154,.09,.048);face(panel,steel,0,-.169,.179,.073,.017)
 for(let j=-8;j<=8;j++){
  const a=.119*j,x=Math.sin(a)*.23,y=-.169+Math.cos(a)*.23
  const line=box(panel,j%6?steel:ivory,x,y,.133,.008,j%6?.017:.032,.007,1)
  line.rotation.z=-a
 }
 for(let j=-1;j<=1;j++){
  const a=j*.73
  face(panel,bronze,Math.sin(a)*.185,-.169+Math.cos(a)*.185,.136,.015,.008)
 }
 box(lever,steel,0,.072,.050,.036,.162,.039,1,.008)
 box(lever,red,0,.16,.096,.065,.110,.131,0,.012)
 for(let j=-2;j<=2;j++)box(lever,ox,0,.164+j*.018,.162,.062,.006,.007,0)
 face(lever,gold,0,0,.071,.037,.019)
 label(panel,0,-.359,.119,.468,.073,'HOME    DARK    SIGNAL')
 for(const s of [-1,1]){
  stem(panel,bronze,s*.21,-.465,.034,.042,.116)
  stem(panel,ink,s*.21,-.927,.034,.026,.815)
  for(let j=0;j<4;j++)ring(panel,steel,s*.21,-.571-.199*j,.034,.027,.006)
 }
 clockwork.push((dt,time,s)=>{
  const level=s.power==='dark'?1:s.power==='signal'?2:0
  lever.rotation.z=damp(lever.rotation.z,.73*(1-level),12,dt)
  indicators.forEach((m,i)=>m.color.setHex([mint,red,amber][i]).multiplyScalar(i===level?2.21:.09))
 })
 // Exchange nine. The dial travels against its stop, then winds back.
 const phone=site('phone',5.22,.80,-2.09,-H,[0,.176,0],[.044,.571,.619])
 shade(phone,0,.001,0,.68,.61)
 box(phone,black,0,.034,0,.424,.061,.448,0,.023)
 box(phone,verdi,0,.089,0,.412,.095,.431,3,.036)
 for(const s of [-1,1]){
  box(phone,bronze,s*.196,.062,0,.010,.017,.417,1,.005)
  box(phone,verdi,s*.135,.173,-.148,.099,.19,.095,3,.021)
  for(const z of [-.202,-.111])box(phone,bronze,s*.135,.265,z,.053,.079,.028,1,.013)
 }
 const rotary=group(phone,0,.134,.04,'Telephone dial')
 rotary.rotation.x=.333
 box(rotary,verdi,0,0,0,.403,.091,.347,3,.026)
 stem(rotary,brass,0,.046,0,.148,.015)
 stem(rotary,ink,0,.059,0,.138,.016)
 const numerals=plate(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#e6dab4';ctx.fillRect(0,0,w,h)
  for(let j=0;j<10;j++){
   const a=.45-j*.499
   lettering(ctx,''+((j+1)%10),256+214*Math.cos(a),256+214*Math.sin(a),62,39,'#131f23')
  }
  lettering(ctx,'EXCHANGE',256,220,182,28,'#12353b')
  lettering(ctx,'09',256,284,148,72,'#b14125','serif')
 })
 const dialFace=stem(rotary,own(new T.MeshBasicMaterial({map:numerals})),0,.068,0,.131,.009,2,0,0,.131,48)
 dialFace.rotation.y=H
 const wind=group(rotary,0,.076,0,'Rotary return')
 ring(wind,bronze,0,0,0,.129,.005)
 ring(wind,gold,0,0,0,.064,.004)
 for(let j=0;j<10;j++){
  const a=.45-j*.499
  ring(wind,gold,Math.cos(a)*.109,0,Math.sin(a)*.109,.017,.0035,1,H,24)
  box(wind,bronze,Math.cos(a)*.077,0,Math.sin(a)*.077,.032,.005,.006,1).rotation.y=-a
 }
 box(rotary,steel,.108,.084,.085,.068,.012,.016,1).rotation.y=-.5
 const receiver=group(phone,0,.31,-.157,'Bakelite handset')
 pipe(receiver,ink,[[-.181,0,0],[-.101,.029,0],[.101,.029,0],[.181,0,0]],.029,3)
 for(const s of [-1,1]){
  const bell=group(receiver,s*.186,0,0)
  bell.rotation.z=-s*.319
  lathe(bell,ink,0,0,0,[[0,-.072],[.071,-.072],[.073,-.061],[.067,-.045],[.047,-.008],[.042,.027],[.033,.04],[.001,.047]],3)
  ring(bell,bronze,0,-.058,0,.072,.003)
  stem(bell,black,0,-.073,0,.061,.006)
  for(let i=0;i<12;i++)stem(bell,steel,.041*Math.cos(i*A/12),-.076,.041*Math.sin(i*A/12),.004,.003,1,0,0,.004,8)
 }
 const coil=[]
 for(let j=0;j<=138;j++){
  const u=j/138,a=u*P*34
  coil.push([.268+.013*Math.cos(a),.02+.013*Math.sin(a),-.127+.286*u])
 }
 pipe(phone,black,coil,.005,0,138)
 pipe(phone,black,[[.268,.019,.159],[.241,.029,.216],[.207,.076,.143]],.006,0)
 const cord=pipe(phone,black,[[.222,.312,-.157],[.302,.286,-.192],[.315,.068,-.231],[.268,.021,-.127]],.007,0)
 const led=shine(mint)
 face(phone,led,-.134,.085,.218,.009,.008)
 label(phone,0,.085,.219,.184,.043,'PORT   /   LINE  09','#071a1e','#ffdaa1',0,false)
 let act=0,seconds=0
 clockwork.push((dt,time,s)=>{
  act=damp(act,s.calling?1:0,5,dt)
  seconds=s.calling?seconds+dt:0
  const u=seconds%1.1
  wind.rotation.y=seconds<3.3?-2.28*act*sm(u/.38)*sm((1.1-u)/.72):0
  led.color.set(mint).multiplyScalar(s.calling?2.2+Math.sin(time*8):.085)
  dialFace.material.color.setScalar(.42+act*(.74+.065*Math.cos(time*5)))
  receiver.position.y=.31+.092*act
  receiver.position.x=.083*act
  receiver.rotation.z=.13*act
  cord.scale.y=1+act*.32
 })
 // Combine fixed pieces in pivot space. Dynamic children keep their own transforms.
 const dynamic=[...spools.map(a=>a.wound),teaStream,...cups.flatMap(c=>[c.teaLevel,c.rim])]
 function batch(g){
  const pools=new Map()
  for(const o of g.children){
   if(!o.isMesh||dynamic.includes(o))continue
   const m=o.material,key=m.userData.batch??m
   if(m.transparent)continue
   if(!pools.has(key))pools.set(key,[])
   pools.get(key).push(o)
  }
  for(const [kind,rows] of pools){
   if(rows.length<2)continue
   const p=[],n=[],rgb=[],uv=[],idx=[]
   for(const o of rows){
    o.updateMatrix()
    const source=o.geometry,gg=source.clone().applyMatrix4(o.matrix)
    const a=gg.attributes,off=p.length/3
    for(let i=0;i<a.position.count;i++){
     p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i))
     n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i))
     uv.push(a.uv.getX(i),a.uv.getY(i))
     const c=o.material.color;rgb.push(c.r,c.g,c.b)
    }
    if(gg.index){for(const i of gg.index.array)idx.push(i+off)}
    else for(let i=0;i<a.position.count;i++)idx.push(i+off)
    gg.dispose();o.removeFromParent();source.dispose()
    if(r.owned?.delete)r.owned.delete(source)
   }
   const out=new T.BufferGeometry()
   out.setAttribute('position',new T.Float32BufferAttribute(p,3));out.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   out.setAttribute('uv',new T.Float32BufferAttribute(uv,2));out.setIndex(idx)
   let m=rows[0].material
   if(typeof kind==='number'){
    m=own(m.clone());m.color.setHex(0xffffff);m.vertexColors=true
    out.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   }
   const o=mesh(g,out,m,0,0,0);o.name='Formed components'
  }
 }
 if(!r.editable23)groups.forEach(batch)
 for(const {o} of Object.values(items))o.traverse(p=>{
  if(p.isMesh&&!p.material.transparent&&!p.material.isMeshBasicMaterial){p.castShadow=true;p.receiveShadow=true}
 })
 return {items,ready:Promise.all(pending),step(dt,time,s){for(const f of clockwork)f(dt,time,s)}}
}
