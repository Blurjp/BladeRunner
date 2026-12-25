// Six civic landmarks. Interior coordinates are metres relative to the host pier.
// The far, middle and near picture planes are the skyline, a mounted print and a document.
function makeVenue21(d,k){
 if(!Number.isInteger(k)||k<0||k>5)throw RangeError('Unknown venue')
 const sc=new T.Scene(),owned=new Set(),own=o=>{owned.add(o);return o}
 const r={station:d,floor20:k,index:k,venue21:true,sc,own,owned,c:new T.PerspectiveCamera(60,cam.aspect,.055,165),
  blocks:[],people:[],points:[],lamps:[],live:[],finds:[],moving:[],turns:[],seek:-1,guide:0,near:-2,
  x:[-.72,0,-.16,.18,0,-.43][k],z:4.51,yaw:0,pitch:[.49,.58,.34,.45,.3,.69][k],clock:0,stride:0,view:'walk',
  slots:[0,1,2].map(n=>venueCast21(d,k,n))}
 const rand=n=>dockSeed19(d.ix,d.iz,71000+k*7000+n)/4294967296
 const pi=Math.PI,hp=pi/2,tau=2*pi,pm=[-1,1]
 const key=[0xffb757,0xffcd78,0xfc6753,0xff8c42,0x81fff9,0xaee3ff][k]
 const cool=[0x68d7eb,0x77e8bc,0x7feaff,0x7cc7cf,0xff723f,0xf7c983][k]
 const sky=[0x304456,0x382928,0x264e61,0x412923,0x162b3f,0x182548][k]
 const bone=0xe0d9c1,tin=0x849098,brass=0xc58b4c,iron=0x303b40,black=0x10181e,oak=0x633b2c,
  wine=0x662534,mint=0x35857b,green=0x385e45,light=0xffe5bb,glass=0x0a2435,orange=0xda5626
 const H=[9.4,10,14,11,7.8,12][k],out=k===2||k===4
 sc.background=new T.Color(sky);sc.fog=new T.FogExp2(sky,[.022,.017,.017,.029,.026,.016][k])
 sc.environment=probe17(96);sc.environmentIntensity=[.6,.57,.9,.4,.35,.67][k]
 sc.add(new T.HemisphereLight([0xafd9f6,0xffe9c7,0xb5d7ee,0xffcda2,0x85d5e4,0x8badd8][k],0x715345,[.96,.81,1.35,.85,.78,.86][k]))
 const rim=new T.DirectionalLight(cool,k===2?1.8:.71);rim.position.set(3,6,-10);sc.add(rim)
 const cube=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,20)),
  ball=own(new T.SphereGeometry(.5,16,10)),torus=own(new T.TorusGeometry(.49,.014,6,56)),
  cup=own(new T.CylinderGeometry(.5,.28,1,20)),cone=own(new T.CylinderGeometry(.32,.5,1,22))
 const mats=new Map(),plates=new Map(),steps=[]
 const mat=(c,lit=false,map=null)=>{
  const index=c+'-'+lit+'-'+(map?.id??'-')
  if(!mats.has(index)){
   const metal=c===brass||c===tin||c===iron||c===glass
   mats.set(index,own(lit?new T.MeshBasicMaterial({color:c,map}):
    new T.MeshStandardMaterial({color:c,map,roughness:c===glass?.115:metal?.29:c===wine?.88:.54,metalness:metal?.67:.12})))
  }
  return mats.get(index)
 }
 const mesh=(g,m,x,y,z,w,h,l,parent=sc)=>{
  const o=new T.Mesh(g,m);o.scale.set(w,h,l);o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(x,y,z,w,h,l,c=iron,b=false,p)=>mesh(cube,mat(c,b),x,y,z,w,h,l,p)
 const cyl=(x,y,z,w,h,c=tin,b=false,p)=>mesh(tube,mat(c,b),x,y,z,w,h,w,p)
 const egg=(x,y,z,w,h,l,c,b=false,p)=>mesh(ball,mat(c,b),x,y,z,w,h,l,p)
 const ring=(x,y,z,w,c=brass,b=false,p)=>mesh(torus,mat(c,b),x,y,z,w,w,w,p)
 const link=(x,y,z,a,b,c,w,color=iron,lit=false,p=sc)=>{
  const v=new T.Vector3(a-x,b-y,c-z),o=cyl((x+a)/2,(y+b)/2,(z+c)/2,w,v.length(),color,lit,p)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
 }
 const group=(x,y,z,p=sc)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const groupBatch=p=>batch16({sc:p,own})
 // Static pieces assembled in rotated coordinate frames can share scene batches.
 // Moving subgroups remain under their original pivots.
 function setDressing(g){
  g.updateMatrix()
  for(const o of [...g.children])if(o.isMesh&&!o.isInstancedMesh){
   o.applyMatrix4(g.matrix);sc.add(o)
  }
 }
 const lamp=(x,y,z,c,power,reach=7)=>{
  const a=new T.PointLight(c,power,reach,1.9);a.position.set(x,y,z);sc.add(a);r.lamps.push([a,power]);return a
 }
 const halo=(x,y,z,w,h,c,opacity=.33)=>{
  const m=own(new T.SpriteMaterial({color:c,opacity,transparent:true,map:flare,depthWrite:false,blending:T.AdditiveBlending}))
  const o=new T.Sprite(m);o.scale.set(w,h,1);o.position.set(x,y,z);sc.add(o);return o
 }
 // All three plates are local to this room. The caller may wait on ready20 before capturing a frame.
 const waits=[]
 function art(x,y,z,w,h,n=0,angle=0,c=0xe7e7e7,p=sc){
  if(!plates.has(n)){
   const img=new Image(),map=own(new T.Texture(img))
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   waits.push(new Promise(resolve=>{
    img.onload=()=>{map.needsUpdate=true;resolve(true)}
    img.onerror=()=>resolve(false);img.src=[venueArt21,mural21,clueArt21][n](k)
   }))
   plates.set(n,map)
  }
  const o=mesh(plane,mat(c,true,plates.get(n)),x,y,z,w,h,1,p)
  o.rotation.y=angle;return o
 }
 const sign=(x,y,z,w,h,text,line,c=key,angle=0,p=sc)=>{
  const m=lightbox(x,y,z,w,h,[text.toUpperCase(),line.toUpperCase()],dockHex19(c),'#0b1118')
  own(m.geometry);own(m.material);own(m.material.map);p.add(m);m.rotation.y=angle;return m
 }
 const yAt=r.yAt20=()=>0
 const shade=own(new T.MeshBasicMaterial({map:flare,transparent:true,color:0,opacity:.81,depthWrite:false}))
 const block=(x,z,w,l)=>{
  r.blocks.push([x,z,.28+w*.5,.28+l*.5])
  const o=mesh(plane,shade,x,yAt(x,z)+.026,z,w*1.79,l*1.85,1)
  o.rotation.x=-hp;o.renderOrder=4
 }
 const plinth=(x,z,w,h,l,c=iron,y=yAt(x,z))=>{
  block(x,z,w,l);return box(x,y+h/2,z,w,h,l,c)
 }
 const plank=own(wrap13([8,93,2,8,93,1][k]))
 plank.repeat.set(5,4);plank.anisotropy=6
 const deck=own(new T.MeshStandardMaterial({map:plank,bumpMap:plank,bumpScale:.019,color:[0x838c90,0xa99679,0x94a4af,0xbe885c,0x1d4e58,0x9999bf][k],roughness:.4,metalness:.2}))
 if(k!==4)mesh(plane,deck,0,0,0,20,16,1).rotation.x=-hp
 const mover=(x,y,z,p=sc)=>{const a=group(x,y,z,p);if(!r.motion21)r.motion21=a;return a}
 const hoop=(x,y,z,w,c=brass,on=false,p)=>{const o=ring(x,y,z,w,c,on,p);o.rotation.x=hp;return o}
 const stripe=(x,z,w,l,c=key,on=true,y=.016)=>box(x,y,z,w,.007,l,c,on)
 const pipe=(coords,w,c=brass,p=sc)=>{
  for(let j=1;j<coords.length;j++)link(...coords[j-1],...coords[j],w,c,false,p)
  for(let a of coords)egg(...a,w*1.19,w*1.19,w*1.19,c,false,p)
 }
 function arc(x,y,z,radius,start,end,w,color,lit=false,p=sc){
  const g=own(new T.TorusGeometry(radius,w,6,48,end-start))
  const m=mesh(g,mat(color,lit),x,y,z,1,1,1,p);m.rotation.z=start;return m
 }
 function fan(x,y,z,w,p=sc){
  const g=group(x,y,z,p)
  ring(0,0,0,w,iron,false,g);ring(0,0,.03,w*.9,tin,false,g)
  cyl(0,0,-.08,w,.13,black,false,g).rotation.x=hp
  const spin=mover(0,0,.08,g)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   egg(Math.cos(a)*w*.24,Math.sin(a)*w*.24,0,w*.39,w*.115,.12,tin,false,spin).rotation.z=a-.33
  }
  egg(0,0,.14,w*.24,w*.24,w*.16,iron,false,g);groupBatch(spin);groupBatch(g)
  steps.push(t=>spin.rotation.z=t*3.78)
  return g
 }
 function crate(x,z,w,h,l,color=orange,y=0,solid=true){
  if(solid)block(x,z,w,l)
  box(x,y+h/2,z,w,h,l,color)
  for(const s of pm){
   box(x,y+h/2,z+s*l*.49,w*.63,h*.44,.044,black)
   box(x+s*w*.38,y+h*.5,z,.061,h+.02,l+.052,iron)
   box(x,y+h*.45,z+s*l*.504,w*.43,.023,.009,bone)
   for(let t of pm)box(x+t*w*.305,y+h*.86,z+s*l*.505,.08,.104,.054,tin)
  }
 }
 // The document is a real freestanding, backlit contact print, not a UI panel.
 function proof(x,z,turn=0){
  const g=group(x,0,z);g.rotation.y=turn
  block(x,z,1.68,.7)
  box(0,.08,0,1.56,.16,.55,black,false,g)
  for(const s of pm)box(s*.6,.64,0,.071,1.22,.12,brass,false,g)
  box(0,1.53,0,1.77,1.42,.13,iron,false,g)
  box(0,1.53,.07,1.645,1.29,.025,key,true,g)
  box(0,1.53,.092,1.6,1.235,.017,black,false,g)
  art(0,1.53,.109,1.47,1.1025,2,0,0xffffff,g)
  sign(0,.648,.04,1.24,.296,'Exhibit 0'+(k+1),'FIELD COPY',bone,0,g)
  groupBatch(g);r.exhibit21=g
 }
 function mural(x,y,z,w,turn=0){
  const g=group(x,y,z);g.rotation.y=turn
  box(0,0,0,w+.26,.75*w+.26,.15,iron,false,g)
  box(0,0,.084,w+.1,.75*w+.1,.031,k===1?brass:cool,k!==1,g)
  art(0,0,.109,w,.75*w,1,0,0xe6ebea,g)
 }
 function railing(x,z,len,turn=0){
  const g=group(x,0,z);g.rotation.y=turn
  const n=Math.ceil(len/1.7)
  for(let i=0;i<=n;i++){
   const u=len*(i/n-.5)
   box(u,.53,0,.078,1.06,.094,iron,false,g)
   box(u,.96,.054,.081,.095,.032,key,true,g)
  }
  for(const y of [.14,.52,1.02])box(0,y,0,len,.067,.078,tin,false,g)
  groupBatch(g)
 }
 function roof(tone,div=3){
  box(0,H+.14,0,20,.28,16,tone)
  for(let x=-9;x<=9;x+=div)box(x,H-.22,0,.26,.44,16,iron)
  for(let z=-7;z<=7;z+=3.5){
   for(let y of [H-.18,H-1.05])box(0,y,z,20,.11,.15,iron)
   for(let j=0;j<20;j++)link(j-10,H-.19-(j%2)*.85,z,j-9,H-.19-((j+1)%2)*.85,z,.066,tin)
  }
 }
 function windows(){
  for(let s of pm){
   box(9.99*s,H*.5,0,.16,H,16,black)
   for(let j=-3;j<=3;j++){
    box(9.8*s,H*.5,j*2.45,.31,H,.21,iron)
    box(9.63*s,H*.56,j*2.45,.047,H*.74,.043,key,true)
   }
  }
  for(let j=-4;j<=4;j++)box(j*2.45,H*.5,-7.96,.128,H,.24,iron)
  for(let y of [.92,H-.2,H*.61])box(0,y,-7.92,20,.121,.19,tin)
  box(0,.43,-7.93,20,.86,.21,black)
 }
 function railLamp(x,y,z,w,c){
  box(x,y+.095,z,w+.23,.15,.29,black)
  box(x,y,z,w,.09,.251,c,true)
  halo(x,y-.04,z,w*1.3,1.25,c,.27)
 }
 // Receding roof edges give the painted skyline parallax from the walkable area.
 art(0,6,-24,54,27,0,0,0xf0f0f0)
 for(const s of pm)art(23*s,6,0,50,25,0,-s*hp,0xadb2bc)
 if(k===2||k===5)art(0,7,22,54,27,0,pi,0xadb6cf)
 for(let j=0;j<18;j++){
  const x=j*2.45-21,h=rand(811+j)*7-.8,z=-14-rand(97+j)*7
  box(x,h*.5-4,z,2.39,h+8,1.92,iron)
  for(let a=0;a<6;a++)for(let b=0;b<4;b++){
   if(rand(320+j*25+a*4+b)<.47)continue
   box(x-.81+b*.53,h-.36-a*.64,z+.969,.38,.24,.035,a%2?cool:key,true)
  }
  if(j%4===0){
   cyl(x,h+1.5,z,.042,3,black)
   egg(x,h+3,z,.18,.16,.18,0xff442a,true)
  }
 }
 const lift=group(0,0,7.94)
 if(k!==2&&k!==5)box(0,H/2,8.11,20,H,.25,black)
 box(0,1.98,.11,3.74,3.96,.51,iron,false,lift)
 for(const s of pm){
  box(.766*s,1.61,-.16,1.505,3.22,.09,k===1?brass:tin,false,lift)
  box(1.59*s,1.64,-.21,.045,3.26,.048,cool,true,lift)
  for(let j=0;j<12;j++)box(s*(.12+j*.116),1.64,-.214,.022,3.12,.025,iron,false,lift)
 }
 sign(0,3.57,-.21,2.63,.55,'LIFT',d.name,key,pi,lift)
 groupBatch(lift)
 let people

 if(k===0){
  // Bay nine. Two telescopic jacks hold a ducted cab clear of the induction bed.
  people=[[-1.61,-2.14],[-6.58,1.5],[5.14,2.24]]
  roof(black,3)
  for(const s of pm){
   railing(s*9.82,0,15.6,-s*hp)
   box(s*8.24,4.31,-7.72,3.45,8.62,.3,iron)
   for(let j=-1;j<=1;j++){
    const z=j*6.55
    box(9.54*s,4.79,z,.42,9.58,.5,black)
    box(9.35*s,4.42,z,.082,8.25,.105,key,true)
    link(9.56*s,5.92,z,6.23*s,8.98,z,.21,iron)
   }
   railLamp(s*4.65,6.2,2.25,5.22,cool)
   for(let x of [s*4.65-2,s*4.65+2])cyl(x,7.7,2.25,.027,3,iron)
   lamp(s*5.3,5.53,1.53,cool,24,11)
  }
  railing(0,-7.74,13)
  sign(1.93,6.07,-7.53,7.24,1.42,venueNames21[k],'CAB 09     /     NIGHT REPAIRS',key)
  mural(-5.12,3.17,-7.62,4.41)
  proof(-3.86,-3.18,.2)
  const yellow=0xe19420
  block(3.46,-3.42,7.88,3.82)
  box(3.46,.18,-3.42,7.81,.36,3.85,black)
  for(let j=0;j<22;j++)box(.03+j*.329,.35,-3.42,.176,.04,3.58,iron)
  for(const s of pm){
   box(3.46,.365,-3.44+1.84*s,7.6,.072,.088,key,true)
   const x=3.46+2.36*s
   cyl(x,.86,-3.42,.42,1.21,orange);cyl(x,1.61,-3.42,.26,1.18,tin)
   for(let j=0;j<6;j++)cyl(x,1.1+j*.066,-3.42,.48,.033,black)
   box(x,1.92,-3.42,.49,.18,2.4,iron)
   box(x,7.94,0,.36,.45,16,yellow)
   box(x,7.63,-3.47,.85,.46,1.04,iron)
   for(const side of pm)link(x,7.56,-3.45+side*.32,x,2.24,-3.46+side*1.59,.028,brass)
  }
  for(let j=0;j<23;j++)stripe(.09+j*.321,-1.07,.157,.49,j%2?yellow:black,false).rotation.y=-.55
  const cab=group(3.46,2.43,-3.41)
  cab.rotation.y=-.08
  egg(0,0,0,7.66,1.38,3.04,yellow,false,cab)
  box(.12,-.16,0,5.77,.65,2.61,yellow,false,cab)
  box(.23,-.42,0,5.47,.29,2.73,black,false,cab)
  egg(.24,.64,0,5.06,1.85,2.68,glass,false,cab)
  egg(.44,1.32,0,3.23,.49,2.32,yellow,false,cab)
  for(let s of pm){
   for(let j=0;j<20;j++)for(let a=0;a<2;a++)
    box(-1.59+j*.174,.115+a*.12,s*1.505,.173,.123,.027,(j+a)%2?black:bone,false,cab)
   for(const x of [-1.33,.43,1.78])box(x,.88,s*1.17,.097,1.03,.087,yellow,false,cab).rotation.x=-.35*s
   box(-3.45,.06,s*.67,.46,.29,.97,light,true,cab)
   box(3.45,.025,s*.64,.54,.18,.78,0xff4829,true,cab)
   for(const t of pm){
    const x=t*2.64,z=s*1.28
    cyl(x,-.24,z,1.47,.76,black,false,cab)
    for(const y of [-.54,-.46,.13])hoop(x,y,z,1.49,y===-.54?cool:tin,y===-.54,cab)
    cyl(x,.16,z,.43,.21,iron,false,cab)
    for(let j=0;j<9;j++){
     const a=j*tau/9
     box(x+.43*Math.cos(a),.16,z+.43*Math.sin(a),.42,.04,.13,tin,false,cab).rotation.y=-a+.36
    }
   }
  }
  box(.51,1.67,0,1.17,.39,.44,black,false,cab)
  sign(.51,1.67,.234,1.13,.35,'TAXI','09',key,0,cab)
  groupBatch(cab)
  lamp(3.42,1.48,-1.46,cool,14,6)
  fan(8.31,4.98,-7.43,2.82);fan(-8.25,4.62,-7.43,2.68)
  plinth(-7.25,-3.5,2.38,.92,5.26,iron)
  box(-7.25,.98,-3.5,2.45,.12,5.3,tin)
  for(let j=0;j<17;j++){
   const z=-5.7+j*.28
   const h=.22+.52*rand(j)
   cyl(-7.85,1.04+h/2,z,.17,h,[orange,mint,black][j%3])
   cyl(-7.85,1.07+h,z,.091,.064,tin)
   link(-7.14,1.079,z,-6.54,1.079,z+.09,.025,tin)
   hoop(-6.53,1.09,z+.09,.16,tin)
  }
  crate(-6.46,4.46,2.61,1.19,1.7,mint)
  crate(-6.85,4.46,1.31,.66,1.27,orange,1.19,false)
  crate(7.39,4,1.36,.85,2.68)
  for(let j=0;j<4;j++)hoop(7.39,.93+j*.135,4.32,1,black)
  const tool=group(.08,0,-.59)
  block(.08,-.59,.68,.68)
  cyl(0,.19,0,.65,.38,yellow,false,tool)
  pipe([[0,.35,0],[-.29,1.51,0],[.69,2.06,0],[1.1,2.02,-.97]],.146,yellow,tool)
  for(let a of [[-.29,1.51,0],[.69,2.06,0]])egg(...a,.32,.32,.32,iron,false,tool)
  groupBatch(tool)
  const spark=mover(1.18,2.02,-1.56)
  for(let j=0;j<34;j++){
   const dx=rand(107+j)-.5,z=rand(140+j)*.75,h=rand(j)
   link(dx,-h,z,dx*1.18,-h-.16,z+.043,.012,j%2?light:key,true,spark)
  }
  groupBatch(spark)
  const welding=lamp(1.18,2,-1.37,0x90ebff,4,4)
  steps.push(t=>{
   spark.visible=Math.sin(t*2.15)>.14;spark.rotation.y=.29*Math.sin(t*41)
   spark.scale.y=.83+.52*Math.cos(42*t);welding.intensity=spark.visible?6+3*Math.sin(t*115):.28
  })
 }

 if(k===1){
  // An inlaid sunburst runs from the entrance carpet to a double-height reception.
  people=[[.12,-2.11],[-6.31,-1.84],[6.34,-1.32]]
  windows()
  const jade=0x12413c
  box(0,H+.05,0,20,.1,16,oak)
  for(let j=0;j<6;j++){
   const size=17-j*1.5
   box(0,H-.12*j,-.55,size,.13,size*.79,j%2?brass:jade)
  }
  for(let j=0;j<5;j++)stripe(0,2.81,3.46-j*.111,9.72-j*.12,[wine,brass,wine,brass,0x7f223c][j],false,.012+j*.004)
  for(let j=-2;j<=3;j++)for(let s of pm)stripe(.61*s,j*1.35+2.48,.044,1.85,brass,false,.036).rotation.y=s*.77
  for(let s of pm){
   for(let z of [-4.82,1.1,5.98]){
    const x=s*4.19
    block(x,z,.96,.96)
    cyl(x,4.84,z,.91,9.68,jade)
    for(let j=0;j<18;j++){
     const a=tau*j/18
     cyl(x+.46*Math.sin(a),4.43,z+.46*Math.cos(a),.048,7.72,j%3===0?brass:iron)
    }
    for(let y of [.11,.35,.62,7.86,8.21,8.46,8.77,9.08])cyl(x,y,z,y<8?1.19:1.26+(y-8)*.59,.19,brass)
    for(let j=0;j<5;j++)cyl(x,1.54+j*.2,z,1,.043,key,true)
   }
   box(9.69*s,4,0,.16,8,15.62,jade)
   mural(9.47*s,3,-2.42,5,-hp*s)
   const x=6.84*s
   block(x,3.77,3.39,1.24)
   box(x,.18,3.77,3.37,.36,1.24,oak)
   box(x,.39,3.68,3.21,.26,1.04,wine)
   for(let j=-6;j<=6;j++)egg(x+j*.25,.88,4.18,.35,1.36,.38,wine)
   for(let side of pm)box(x+side*1.59,.65,3.77,.15,.67,1.21,brass)
   block(x,1.64,1.32,1.32)
   cyl(x,.34,1.64,.41,.68,brass);cyl(x,.69,1.64,1.51,.082,bone)
   for(let v of [-.41,0,.41]){
    cyl(x+v,.78,1.69,.15,.16,bone)
    cyl(x+v,.862,1.69,.13,.012,oak)
    cyl(x+v,.741,1.69,.29,.025,bone)
   }
   lamp(x,3.37,1.55,key,16)
   for(let j=0;j<4;j++){
    const z=3.76+j*.25,y=3.33+j*.46
    cyl(x,(H+y)/2,z,.016,H-y,brass)
    egg(x,y,z,.47,.78,.47,light,true);halo(x,y,z,1,1.45,key)
   }
   for(let j=0;j<20;j++){
    const a=s*j*1.54/19
    link(0,3.27,-7.05,4.92*Math.sin(a),3.27+4.92*Math.cos(a),-7.05,.05,j%3?brass:key,j%3===0)
   }
  }
  for(const radius of [4.95,4.72,3.7,3.48,2.09])arc(0,3.27,-7.016,radius,0,pi,.057,brass)
  box(0,2.24,-7.42,8.22,4.48,.3,jade)
  for(let i=0;i<19;i++)for(let j=0;j<5;j++){
   const x=(i-9)*.38,y=1.48+j*.31
   box(x,y,-7.24,.334,.26,.24,oak);box(x,y,-7.08,.181,.074,.035,brass)
   if(rand(i*5+j)<.36)box(x,y+.073,-7.05,.29,.125,.016,bone)
  }
  sign(0,3.99,-6.69,5.62,1.25,venueNames21[k],'RECEPTION       /       ALL NIGHT',key)
  plinth(0,-4.66,6.65,1.14,1.34,jade)
  for(let j=-26;j<=26;j++)box(j*.123,.58,-3.96,.03,1.04,.064,brass)
  box(0,1.175,-4.66,6.86,.12,1.49,bone)
  for(const s of pm){
   const x=s*2.45
   cyl(x,1.48,-4.57,.062,.5,brass);cyl(x,1.28,-4.57,.46,.082,brass)
   egg(x,1.82,-4.57,.73,.41,.46,key,true)
   lamp(x,1.73,-4.17,light,4,3)
  }
  for(let j=0;j<5;j++)box(-.31,1.25+j*.035,-4.52,.73,.032,.49,j%2?oak:bone).rotation.y=j*.08
  cyl(.7,1.26,-4.24,.29,.059,iron);egg(.7,1.33,-4.24,.24,.15,.24,brass);cyl(.7,1.425,-4.24,.052,.084,brass)
  proof(-2.34,-3.05,.15)
  const jewel=mover(0,5.48,.17)
  for(let j=0;j<5;j++){
   const w=1.07+j*.94,y=j*.53
   hoop(0,y,0,w,brass,false,jewel)
   for(let i=0;i<14+10*j;i++){
    const a=i*tau/(14+j*10),x=Math.cos(a)*w*.49,z=Math.sin(a)*w*.49
    cyl(x,y+.41,z,.064,.8,i%3?bone:light,i%3===0,jewel)
    egg(x,y-.154,z,.098,.34,.098,brass,false,jewel)
   }
  }
  groupBatch(jewel)
  steps.push(t=>jewel.rotation.y=t*.071)
  lamp(0,5,.14,light,53,12)
 }

 if(k===2){
  // A windward rescue deck, with the rear boom extending over the edge of the pad.
  people=[[-2.24,-1.63],[-6.46,-4.29],[6.41,2.27]]
  railing(0,-7.78,19.72)
  for(const s of pm){
   railing(9.81*s,.03,15.5,-s*hp)
   railing(s*5.76,7.79,7.52,pi)
   for(const t of pm){
    const x=s*9.16,z=t*7.29
    block(x,z,.31,.43)
    for(let j=-1;j<=1;j++)cyl(x+j*.18,3.3,z,.067,6.6,iron)
    for(let j=0;j<12;j++)link(x-.18,6.6-j*.52,z,x+.18,6.1-j*.52,z,.037,tin)
    for(let j=-1;j<=1;j++){
     box(x+j*.46,6.5,z,.453,.78,.31,iron)
     for(let b=0;b<3;b++)box(x+j*.46,6.27+.24*b,z-.173*t,.381,.161,.064,light,true)
    }
    halo(x,6.45,z,4.7,2.92,cool,.51)
    lamp(x*.94,5.63,z*.89,t===1?cool:light,43,12)
   }
  }
  const center=[2.09,-2.16]
  cyl(center[0],.011,center[1],9.71,.014,iron)
  for(let j=0;j<3;j++)hoop(center[0],.019,center[1],9.52-j*.21,j===1?orange:bone,j===1)
  for(let j=0;j<28;j++){
   const a=j*tau/28,x=center[0]+4.88*Math.cos(a),z=center[1]+4.88*Math.sin(a)
   cyl(x,.047,z,.19,.094,black);cyl(x,.094,z,.122,.071,j%2?cool:key,true)
   if(j%4===0)halo(x,.134,z,.74,.44,key)
  }
  stripe(2.09,-2.16,4.6,.54,bone,false,.032)
  for(let s of pm)stripe(2.09+s*1.74,-2.16,.61,5,bone,false,.036)
  for(let x of [-8.82,8.82])for(let j=0;j<21;j++)stripe(x,j*.61-6,.34,.39,key,false).rotation.y=.5
  const rescue=0xd4381f
  block(1.88,-2.33,6.07,3.66)
  block(6.84,-2.33,4.25,1.35)
  const heli=group(1.96,.04,-2.32)
  // Pressed aluminium cabin, canopy panels and rear medical doors.
  egg(0,1.77,0,5.74,2.78,2.65,bone,false,heli)
  egg(-1.13,1.94,0,3.64,2.25,2.7,glass,false,heli)
  egg(-.16,1.09,0,5.39,1.16,2.26,rescue,false,heli)
  egg(.34,2.98,0,3.89,.88,1.68,rescue,false,heli)
  egg(-2.64,1.37,0,.54,.44,.77,iron,false,heli)
  egg(-2.88,1.38,0,.18,.24,.39,light,true,heli)
  for(const s of pm){
   const z=1.065*s
   link(-2.13,.17,z,1.94,.17,z,.145,tin,false,heli)
   link(-2.13,.17,z,-2.42,.33,z,.146,tin,false,heli)
   for(const a of pm)link(a*1.14,.15,z,a*1.09,.84,z*.59,.109,iron,false,heli)
   box(.45,1.81,z*1.19,2.42,1.91,.145,bone,false,heli)
   for(const a of pm){
    box(.44+a*.59,2.16,z*1.273,.98,.84,.051,glass,false,heli)
    box(.44+a*.22,1.57,z*1.282,.28,.042,.034,iron,false,heli)
   }
   box(.45,1.115,z*1.28,2.46,.26,.06,rescue,false,heli)
   link(-1.86,1.12,z,-1.6,2.78,z*.984,.073,rescue,false,heli)
   box(-.726,2.03,1.354*s,.082,1.55,.032,rescue,false,heli)
   sign(.4,.991,z*1.342,1.41,.396,'RESCUE','SOUTH PORT     /     07',light,s<0?pi:0,heli)
   partEngine(s)
  }
  function partEngine(s){
   const z=.58*s
   cyl(.72,3.24,z,.73,2.62,iron,false,heli).rotation.z=hp
   cyl(2.08,3.24,z,.61,.11,black,false,heli).rotation.z=hp
   for(let i=0;i<6;i++)cyl(i*.28,3.24,z,.77,.044,tin,false,heli).rotation.z=hp
  }
  const tail=mesh(cone,mat(bone),4.47,2.28,0,.76,5.28,.76,heli);tail.rotation.z=hp-.132
  for(let j=0;j<6;j++)cyl(5.51+j*.19,2.42+j*.025,0,.62,.093,rescue,false,heli).rotation.z=hp-.132
  box(6.83,3.07,0,.72,2.08,.29,rescue,false,heli).rotation.z=-.28
  box(6.18,2.61,0,1.04,.081,2.84,iron,false,heli)
  cyl(0,3.74,0,.137,1.37,tin,false,heli)
  for(let j=0;j<3;j++)cyl(0,3.81+j*.15,0,.45,.068,iron,false,heli)
  const mainRotor=mover(0,4.34,0,heli),tailRotor=mover(6.8,3.19,.29,heli)
  for(let j=0;j<4;j++){
   const a=j*hp,x=3.11*Math.sin(a),z=3.11*Math.cos(a)
   box(x,0,z,.26,.064,5.46,black,false,mainRotor).rotation.y=a
   box(x*1.83,.002,z*1.83,.263,.074,.28,key,true,mainRotor).rotation.y=a
   box(.49*Math.cos(a),.49*Math.sin(a),0,.96,.128,.081,black,false,tailRotor).rotation.z=a
  }
  groupBatch(mainRotor);groupBatch(tailRotor);groupBatch(heli)
  const flash=lamp(2.84,3.74,-2.05,0xff3832,10,6)
  const blink=egg(2.84,3.74,-2.05,.22,.28,.22,key,true,group(0,0,0))
  halo(2.84,3.74,-2.05,.96,.77,key,.4)
  const wind=group(-7.62,4.43,-6.42)
  block(-7.62,-6.42,.23,.23);cyl(-7.62,2.29,-6.42,.063,4.58,tin)
  const sock=[]
  for(let j=0;j<10;j++){
   const w=.54-j*.036
   const o=cyl(.25+j*.21,0,0,w,.226,j%2?bone:rescue,false,wind)
   o.rotation.z=hp;sock.push(o)
  }
  steps.push(t=>{
   mainRotor.rotation.y=t*2.05;tailRotor.rotation.z=-t*8.1
   flash.intensity=(blink.visible=Math.sin(t*6.6)>.45)?22:.05
   wind.rotation.y=.27*Math.sin(t*.87)
   sock.forEach((a,j)=>a.position.y=.018*j*Math.sin(5*t-j*.58)-j*.028)
  })
  proof(-4.14,-2.39,.18)
  crate(-7.68,1.42,2.11,.83,2.04,bone)
  crate(-7.68,1.42,1.83,.44,1.44,rescue,.83,false)
  crate(-6.34,4.21,2.27,.92,1.43,orange)
  for(const z of [4.6,5.6])crate(6.79,z,2.41,.89,.98,rescue)
  block(-8.56,-2.49,.61,3.27)
  box(-8.56,1.84,-2.49,.61,3.68,3.26,iron)
  mural(-8.16,2.23,-2.49,2.86,hp)
  sign(-1.41,3.6,-7.68,5.75,1.06,venueNames21[k],'EMERGENCY FLIGHTS     /     07',light)
  for(const x of [-4.23,1.4])cyl(x,1.83,-7.73,.075,3.66,iron)
  const rain=[]
  for(let j=0;j<1550;j++){
   const x=(rand(110+j)-.5)*31,y=rand(1850+j)*17,z=(rand(3841+j)-.5)*26
   rain.push(x,y,z,x+.063,y-.25,z+.05)
  }
  const drops=own(new T.BufferGeometry())
  drops.setAttribute('position',new T.Float32BufferAttribute(rain,3))
  r.drizzle=new T.LineSegments(drops,own(new T.LineBasicMaterial({color:0xcae9ff,transparent:true,depthWrite:false,opacity:.18})))
  sc.add(r.drizzle)
 }

 if(k===3){
  // The production floor is organised as two lines, separated by a flour-dusted aisle.
  people=[[-.46,-3.14],[-6.98,2.48],[5.59,3.71]]
  const dough=0xedb772,crust=0xb86929,rust=0x713321
  roof(iron,3);windows()
  // Stacked gravity-fed fermenters and a bridge high above the shift.
  for(let j=-2;j<=2;j++){
   const x=3.8*j
   cyl(x,8.13,-5.67,2.81,3.69,tin)
   mesh(cup,mat(brass),x,5.73,-5.67,2.81,1.14,2.81)
   cyl(x,4.93,-5.67,.41,.79,tin)
   for(let a=0;a<4;a++)cyl(x,6.52+.98*a,-5.67,2.86,.087,iron)
   for(let a=0;a<13;a++)box(x+.055*(a%2),6.72+a*.182,-4.236,.25+(a%2)*.13,.041,.057,a%2?iron:key,a%2===0)
   if(j)sign(x-.66,7.98,-4.36,.86,.8,'0'+(j+3),'FLOUR',light)
  }
  box(0,4.67,-4.41,19.94,.26,1.71,iron)
  for(let j=-10;j<=10;j++)cyl(j*.966,5.38,-3.6,.051,1.28,tin)
  for(let y of [5.06,5.95])box(0,y,-3.6,19.94,.062,.061,y<5.2?tin:orange)
  sign(0,5.38,-3.44,5.4,1.13,venueNames21[k],'OVEN HOUSE     /     THIRD SHIFT',light)
  // Four glowing brick ovens, each with its own moving band of heat.
  for(let j=0;j<4;j++){
   const x=-6.21+j*4.14
   plinth(x,-6.38,4.04,4.43,2.41,rust)
   for(let n=0;n<15;n++){
    const y=.22+n*.274
    box(x,y,-5.161,4.04,.038,.04,oak)
    for(let t=-2;t<=2;t++)box(x+t*.782+(n%2?-.21:.21),y+.133,-5.156,.039,.27,.04,oak)
   }
   box(x,1.6,-5.09,3.46,1.25,.22,black)
   arc(x,2.1,-4.98,1.58,0,pi,.169,iron)
   cyl(x,2.08,-5.05,3.09,.2,black).rotation.x=hp
   for(let n=0;n<5;n++)arc(x,1.91,-4.881,1.35-.17*n,0,pi,.044,n<3?orange:key,true)
   box(x,1.5,-4.89,2.79,.68,.041,0xff4f17,true)
   box(x,1.04,-4.91,3.54,.112,.72,iron)
   for(let a=-4;a<=4;a++){
    egg(x+a*.28,1.27,-4.783,.33,.44,.15,crust)
    const flame=egg(x+a*.28,1.55,-4.822,.27,.25,.11,light,true,group(0,0,0))
    r.live.push(flame)
   }
   halo(x,1.94,-4.56,5.61,3.24,key,.51)
   const fire=lamp(x,1.73,-4.26,key,12,5.4)
   steps.push(t=>fire.intensity=13+2*Math.sin(j+t*6.73)+1.4*Math.cos(j+t*11.9))
  }
  function loaf(x,y,z,a,p=sc){
   egg(x,y,z,.328,.244,.535,crust,false,p).rotation.y=a
   for(let j=-1;j<=1;j++)box(x+j*Math.sin(a)*.094,y+.113,z+j*.094,.201,.021,.032,dough,false,p).rotation.y=a+.27
  }
  // Moving pans return behind a lipped belt housing.
  const belt=group(-3.93,0,.95)
  block(-3.93,.95,2.5,8.05)
  box(0,.86,0,2.45,.38,8.02,tin,false,belt)
  box(0,1.07,0,2.22,.05,7.9,black,false,belt)
  for(let i=0;i<4;i++)for(let a of pm)box(a*1.05,.41,-3+i*2,.19,.82,.19,iron,false,belt)
  for(let a of pm){
   box(a*1.15,1.19,0,.1,.22,8.07,brass,false,belt)
   cyl(0,.867,a*3.99,.36,2.34,iron,false,belt).rotation.z=hp
  }
  for(let i=0;i<11;i++){
   const tray=mover(0,1.12,0,belt)
   box(0,0,0,2.07,.052,.66,iron,false,tray)
   for(let a=-2;a<=2;a++)loaf(a*.386,.127,0,(i%2-.5)*.26,tray)
   groupBatch(tray)
   steps.push(t=>{
    const s=(i*.728+t*.529)%8
    tray.position.z=s-4;tray.scale.y=clamp(Math.min(s,8-s)*4,.04,1)
   })
  }
  groupBatch(belt)
  for(let j=0;j<2;j++){
   const x=4.06+j*3.02,z=-.18-j*.88
   block(x,z,2.43,3.35)
   cyl(x,.18,z,2.31,.36,iron)
   mesh(cup,mat(tin),x,.95,z,2.42,1.29,2.42)
   cyl(x,1.55,z,2.2,.055,dough)
   hoop(x,1.6,z,2.45,brass)
   box(x,1.59,z-1.41,.76,3.18,.61,rust)
   box(x,3.07,z-.62,1.06,.49,2.41,bone)
   const hook=mover(x,2.34,z)
   cyl(0,0,0,.16,1.7,tin,false,hook)
   for(const s of pm)pipe([[0,.04,0],[s*.62,-.06,0],[s*.62,-.93,0]],.102,iron,hook)
   steps.push(t=>hook.rotation.y=(j?1:-1)*t*3.2)
   pipe([[x,3.35,z],[x,6.56,z],[x,6.56,4.1],[x,9.86,4.1]],.33,brass)
  }
  function rack(x,z){
   block(x,z,1.94,1.23)
   for(let a of pm)for(let b of pm)cyl(x+a*.91,1.14,z+b*.54,.051,2.28,tin)
   for(let i=0;i<7;i++){
    const y=.215+i*.289
    box(x,y,z,1.91,.044,1.14,iron)
    for(let j=-2;j<=2;j++)egg(x+.341*j,y+.113,z,.312,.199,1,i%2?crust:dough).rotation.y=.094
   }
  }
  rack(8.22,2.63);rack(8.22,4.51);rack(-7.99,-2.61);rack(-7.99,-.85)
  mural(9.52,3.14,.92,5.46,-hp)
  proof(1.65,-3.68,-.19)
  for(let s of pm){
   railLamp(s*3.8,4.82,3.37,5.81,light)
   for(let m of pm)cyl(s*3.8+m*2.68,7.92,3.37,.029,6.12,iron)
   lamp(s*4.29,4.63,2.16,light,31,9)
   for(let j=0;j<5;j++)box(s*9.51,3.25+j*.32,-2.92,.29,.194,8.7,j===3?orange:tin)
  }
  const steam=group(0,0,0)
  const mist=own(new T.SpriteMaterial({map:flare,color:0xffc993,transparent:true,opacity:.17,depthWrite:false,blending:T.AdditiveBlending}))
  for(let a=0;a<22;a++){
   const w=new T.Sprite(mist);steam.add(w)
   const h=rand(471+a)*2.3
   steps.push(t=>{
    const u=(h+.54*t)%2.3
    w.position.set((a%2?4.06:7.08)+.45*Math.sin(t+a),u+1.61,-.45-.4*Math.cos(a))
    w.scale.setScalar(Math.max(.01,Math.sin(pi*u/2.3)*1.01))
   })
  }
 }

 if(k===4){
  // The service pit has flooded. Two narrow crosswalks connect the dry side galleries.
  people=[[-.42,-2.07],[-6.01,2.52],[6.34,-2.62]]
  roof(black,3);windows()
  mesh(plane,deck,0,-.575,0,20,16,1).rotation.x=-hp
  const water=own(new T.MeshStandardMaterial({color:0x17647a,roughness:.23,metalness:.54}))
  mesh(plane,water,0,-.271,0,20,16,1).rotation.x=-hp
  const grate=(x,z,w,l,n)=>{
   box(x,-.263,z,w,.48,l,black)
   for(let a=0;a<n;a++){
    const v=z+l*((a+.5)/n-.5)
    box(x,-.024,v,w-.04,.048,l/n-.025,a%4?iron:0x454b4f)
    for(const s of pm)box(x+s*w*.428,.001,v,.085,.009,.067,tin)
   }
   for(const s of pm)box(x+w*.489*s,-.031,z,.053,.082,l,tin)
  }
  grate(0,0,3.72,16,64)
  for(let s of pm){
   grate(s*7.34,0,5.32,16,49)
   for(let j of [-1,1])grate(s*3.27,j*2.79,2.82,2.36,16)
   for(let [z,len] of [[-5.99,4.02],[0,3.22],[5.99,4.02]]){
    const x=s*3.27
    r.blocks.push([x,z,1.54,len*.5+.13])
    for(let j of pm){
     const u=x+1.35*j
     box(u,.06,z,.13,.12,len,orange)
     box(u,.127,z,.028,.022,len,key,true)
     for(let a of [-1,0,1])cyl(u,.42,z+a*(len/2-.14),.051,.84,brass)
     box(u,.83,z,.06,.048,len-.247,brass)
    }
    for(let i=0;i<4;i++){
     const g=group(x+(rand(i+49)-.5)*1.41,-.231,z+(rand(i+28)-.5)*(len-.77))
     const j=i+Math.sign(x)*3+z
     box(0,0,0,.38,.062,.25,i%2?oak:bone,false,g)
     steps.push(t=>{g.position.y=-.251+.036*Math.sin(t*2+j);g.rotation.set(.14*Math.sin(t+j),j+t*.22,.08*Math.cos(t))})
    }
   }
   // Lockable banks. Late contacts cycle through amber, red and green.
   for(let a=0;a<5;a++){
    const z=a*2.76-5.4,x=s*8.96
    block(x,z,1.45,2.41)
    const rack=group(x,0,z);rack.rotation.y=-s*hp
    box(0,1.86,0,2.36,3.72,1.4,iron,false,rack)
    for(let j=0;j<5;j++){
     const y=1.13+j*.357
     box(0,y,.71,2.16,.316,.08,black,false,rack)
     for(let m=0;m<10;m++){
      const u=-.94+m*.207
      box(u,y,.81,.083,.216,.096,tin,false,rack).rotation.x=rand(m+j+a)>.43?.61:-.61
      box(u,y+.096,.866,.051,.039,.017,(m+j+a)%3?key:cool,true,rack)
     }
    }
    for(const u of [-.63,0,.63]){
     cyl(u,3.15,.733,.49,.19,black,false,rack).rotation.x=hp
     cyl(u,3.15,.844,.421,.031,light,true,rack).rotation.x=hp
     const needle=box(u,3.15,.878,.029,.297,.012,black,false,group(0,0,0,rack))
     steps.push(t=>needle.rotation.z=.61*Math.sin(t*.56+a+u))
    }
    for(let j=0;j<6;j++)box(0,.278+j*.098,.72,2.11,.061,.044,black,false,rack)
    setDressing(rack)
   }
   lamp(6.37*s,3.33,-1.6,key,21)
   lamp(5.63*s,2.91,4.52,cool,11)
   for(let j of [-1,1]){
    const z=4.9*j
    railLamp(5.96*s,4.62,z,4.06,key)
    for(const a of pm)cyl(5.96*s+a*1.72,6.31,z,.034,3.35,iron)
   }
   for(let j=0;j<6;j++){
    const x=s*(4.61+j*.4)
    pipe([[x,0,6.58],[x,5.61,6.58],[x,5.61,-6.68],[x,-.35,-6.68]],.255,j===0?orange:iron)
    for(let z of [-5,0,5])cyl(x,5.61,z,.315,.11,tin).rotation.x=hp
   }
   for(let a of pm){
    const z=6.26*a,x=s*3.36
    pipe([[x,-.62,z],[x,1.32,z],[x+s*1.05,1.32,z],[x+s*1.05,5.58,z]],.424,iron)
    const y=1.55
    cyl(x,y,z,.12,.51,brass)
    ring(x,y,z+.26,.89,cool)
    for(let j=0;j<3;j++)box(x,y,z+.25,.844,.046,.056,orange).rotation.z=j*pi/3
    egg(x,y,z+.252,.21,.21,.13,brass)
   }
  }
  mural(-5.84,2.61,-7.59,4.49)
  proof(.84,-4.81,-.16)
  sign(.09,4.58,-7.49,6.13,1.26,venueNames21[k],'RELAY  04     /     HIGH WATER',key)
  const bridge=group(0,0,-10.36)
  box(0,.52,0,36,.68,3.18,black,false,bridge)
  for(let s of pm)box(0,.92,s*.97,36,.121,.071,tin,false,bridge)
  groupBatch(bridge)
  const train=mover(0,1.05,-10.4)
  for(let a=0;a<2;a++){
   const x=11.42*a-6.91
   box(x,1.41,0,11.13,2.82,2.69,tin,false,train)
   box(x,.75,1.35,11.1,.38,.069,orange,false,train)
   for(let j=-3;j<=3;j++){
    box(x+j*1.48,1.85,1.36,1.27,1.13,.096,black,false,train)
    box(x+j*1.48,1.85,1.421,1.154,.996,.04,j===3?cool:light,true,train)
    egg(x+j*1.48,1.6,1.496,.59,.67,.044,black,false,train)
    egg(x+j*1.48,2.05,1.496,.32,.41,.049,black,false,train)
   }
  }
  groupBatch(train)
  steps.push(t=>train.position.x=((t*5.89+27)%66)-33)
  for(let j=-2;j<=2;j++)link(j*2.04,-.29,-7.11,j*2.04,6.16,-7.11,.082,tin)
  for(let n=0;n<10;n++){
   const x=(n%2?1:-1)*(2.4+rand(n)*1.75),z=[6.16,-5.6,1.05,-.63][n%4]
   const drip=group(x,0,z)
   const line=cyl(0,2,0,.022,.49,key,true,drip)
   const wave=hoop(0,-.251,0,1,key,true,drip)
   steps.push(t=>{
    const u=(t+n*.237)%1
    line.position.y=5.35-5.26*u*u
    wave.scale.setScalar(.025+.82*u);wave.position.y=-.251-.025*u
   })
  }
 }

 if(k===5){
  // A slotted rotunda with an equatorial refractor, calibration wheels and an orrery.
  people=[[-1.98,-1.04],[5.67,2.43],[-6.48,1.85]]
  const cobalt=0x213767,blue=0x88eaff
  for(let j=0;j<24;j++){
   const a=tau*j/24,x=Math.cos(a),z=Math.sin(a)
   const g=group(9.94*x,0,8.42*z)
   g.rotation.y=hp-a
   box(0,3.59,0,.113,7.18,.132,iron,false,g)
   box(0,3.55,-.087,.03,6.82,.046,key,true,g)
   link(0,6.91,0,0,10.24,-2.12,.128,brass,false,g)
   link(0,10.24,-2.12,0,12.28,-6.14,.137,brass,false,g)
   setDressing(g)
   if(Math.abs(z)>.49)r.blocks.push([x*10.41,z*8.93,1.087,.81])
   if(j%2===0)continue
   const rad=11+rand(j+90)*7
   const pennant=group(rad*x,4.7,rad*z)
   for(let u=0;u<7;u++)egg((rand(j+u)-.5)*5,1.28+rand(j*9+u)*6,0,.07,.07,.07,blue,true,pennant)
   setDressing(pennant)
  }
  for(let j=0;j<=3;j++)hoop(0,6.88+j*.166,0,20.2,j===1?blue:brass,j===1).scale.y=17.14
  hoop(0,10.27,0,16.02,brass).scale.y=13.11
  hoop(0,12.26,0,7.23,key,true)
  const dome=own(new T.SphereGeometry(45,40,20,0,tau,0,1.12))
  const night=own(new T.MeshBasicMaterial({color:0x071427,side:T.BackSide,fog:false}))
  sc.add(new T.Mesh(dome,night))
  const stars=[]
  for(let j=0;j<1360;j++){
   const a=j*2.4,p=Math.acos(.52+.479*rand(j+28))
   stars.push(39*Math.sin(a)*Math.sin(p),39*Math.cos(p),39*Math.cos(a)*Math.sin(p))
  }
  const field=own(new T.BufferGeometry())
  field.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  const astra=new T.Points(field,own(new T.PointsMaterial({size:.103,color:0xb9e3ff,fog:false})))
  sc.add(astra);steps.push(t=>astra.rotation.y=.01*t)
  // Tripod, declination axis, brass sight tube and concentric focuser.
  const x=2.64,z=-2.34
  block(x,z,4.27,4.04)
  for(let j=0;j<4;j++)cyl(x,.13+j*.234,z,4.49-j*.52,.25,j%2?iron:cobalt)
  cyl(x,2.28,z,1.43,3.14,bone)
  for(let j=0;j<6;j++)hoop(x,1.42+j*.39,z,1.47,j===3?blue:brass,j===3)
  for(let s of pm){
   link(x+s*1.34,.74,z+1.06,x,3.4,z,.28,brass)
   link(x+s*1.34,.74,z-1.06,x,3.4,z,.28,brass)
  }
  const scope=mover(x,4.16,z)
  cyl(0,0,0,1.52,2.63,cobalt,false,scope).rotation.x=hp
  ring(0,0,1.334,1.4,key,true,scope)
  const tubeHead=group(0,0,0,scope);tubeHead.rotation.z=-hp+.6
  cyl(0,.12,0,1.39,6.65,bone,false,tubeHead)
  for(let j=-3;j<=3;j++)cyl(0,j,0,1.52,.119,brass,false,tubeHead)
  cyl(0,3.52,0,1.86,1.57,cobalt,false,tubeHead)
  cyl(0,4.33,0,1.72,.075,glass,false,tubeHead)
  hoop(0,4.36,0,1.82,key,true,tubeHead)
  for(let j=0;j<5;j++)cyl(0,-3.27-j*.199,0,1.35-.23*j,.222,j%2?iron:brass,false,tubeHead)
  cyl(-.81,.57,0,.21,3.74,brass,false,tubeHead)
  groupBatch(tubeHead)
  steps.push(t=>{scope.rotation.y=.62+.32*Math.sin(t*.18);tubeHead.rotation.z=-1.02+.097*Math.sin(t*.28)})
  for(const rad of [5.1,5.54,6.7])hoop(x,.023,z,rad,brass)
  for(let j=0;j<60;j++){
   const a=tau*j/60
   stripe(x+3*Math.sin(a),z+3*Math.cos(a),.041,j%5?.26:.47,j%5?brass:blue,j%5===0).rotation.y=a
  }
  // Clockwork weather model at eye level.
  const ox=-5.88,oz=-2.75
  block(ox,oz,3.41,3.34);cyl(ox,.85,oz,1.32,1.7,cobalt)
  cyl(ox,1.68,oz,3.5,.19,iron)
  for(let j=0;j<4;j++){
   const a=group(ox,1.84+j*.18,oz),radius=.72+j*.31
   hoop(0,0,0,radius*2,brass,false,a)
   egg(radius,0,0,.24,.24,.24,j%2?light:blue,true,a)
   link(0,0,0,radius,0,0,.037,brass,false,a)
   steps.push(t=>a.rotation.y=t*(.77-.14*j)+j)
  }
  egg(ox,2.43,oz,.96,.96,.96,key,true);halo(ox,2.43,oz,3,3,blue,.42)
  lamp(ox,2.64,oz,blue,8,6)
  mural(-5.21,3.09,-6.63,4.41,.26)
  proof(-1.88,-3.27,.12)
  sign(.25,5.73,-7.48,5.45,1.11,venueNames21[k],'METEOROLOGY     /     UPPER AIR',cool)
  for(let u of [-2.06,2.56])cyl(u,6.26,-7.5,.045,1.21,iron)
  for(const s of pm){
   lamp(s*4.43,4.32,-.73,s===1?light:key,26,10)
   plinth(s*5.73,4.86,3.42,.94,1.13,cobalt)
   box(s*5.73,.969,4.86,3.48,.11,1.21,brass)
   for(let j=0;j<4;j++){
    const u=s*5.73-1.27+.832*j
    box(u,1.32,5.06,.786,.69,.134,iron).rotation.x=.19
    for(let v=0;v<8;v++)box(u-.28+v*.081,1.3,4.963,.032,.05+.39*rand(j+v),.138,v%2?key:cool,true).rotation.x=.19
   }
  }
 }


 for(const [n,[x,z]] of people.entries()){
  lamp(x+.48,2.72,z+1.47,n===0?0xffe3c4:0xffe9d4,n===0?6.76:4.38,4.89)
 }
 const [leadX,leadZ]=people[0]
 lamp(leadX-.9,2.38,leadZ-.94,cool,3.8,3.45)
 r.ready20=Promise.all(waits)
 r.fill=lamp(0,2.43,3,0xffe2c9,2.69,4.26)
 batch16(r)
 const mirror=own(new Reflector(own(new T.PlaneGeometry(20,16)),{textureWidth:544,textureHeight:306,multisample:0,clipBias:.0005}))
 mirror.material.vertexShader=wm.vertexShader
 mirror.material.fragmentShader=wm.fragmentShader.replace('float rip=sin',out?'float rip=sin':'float rip=0.*sin').replace('*.04)+off',out?'*.032)+off':'*.011)+off').replace('.39+.48',out?'.34+.43':k===1?'.13+.18':'.24+.33')
 mirror.material.uniforms.phase={value:0};mirror.material.uniforms.pool17=wm.uniforms.pool17
 mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=2
 mirror.rotation.x=-hp;mirror.position.y=k===4?-.26:.007;sc.add(mirror);r.mirror=mirror
 const person=(id,x,z,yaw)=>{
  const b=openWard18(k,id)
  b.owned.forEach(own)
  if(b.fabric)r.fabric=b.fabric
  const a=b.actor,y=yAt(x,z)
  a.x=x;a.z=z;a.home=yaw
  a.o.position.set(x,y+.024,z);a.o.rotation.y=yaw;a.shadow.position.set(x,y+.024,z)
  sc.add(a.o,a.shadow);return a
 }
 r.actor=person(24,r.x,r.z,pi)
 for(let [n,[x,z]] of people.entries()){
  const a=person(r.slots[n].id,x,z,Math.atan2(-x,3-z))
  a.id=n;a.mark.position.set(x,2.2+yAt(x,z),z);sc.add(a.mark)
  r.people.push(a);r.points.push([x,z]);r.blocks.push([x,z,.45,.45])
 }
 r.dots=own(new T.InstancedMesh(tube,mat(0xffca80,true),64))
 r.dots.count=0;r.dots.frustumCulled=false;sc.add(r.dots)
 r.beacon=mesh(own(new T.RingGeometry(.67,.696,42)),mat(0xffca80,true),0,.031,0,1,1,1)
 r.beacon.rotation.x=-hp;r.beacon.visible=false

 r.stepFloor20=()=>{for(const fn of steps)fn(r.clock)}
 grid16(r)
 return r
}
