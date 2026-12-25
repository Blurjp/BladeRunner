// South Port weather stops. All coordinates are local metres. The curb points +Z.
// The back wall is a single print atlas, including the hand-painted ward posters.
function shelter27(i){
 const names=['Pier Six','Carillon','Glasshouse','Rooftop','Juniper','Meridian']
 if(!Number.isInteger(i)||!names[i])throw RangeError('Unknown weather stop')
 const name=names[i],root=new T.Group(),resources=new Set(),nodes=[],batches=new Map()
 root.name=name+' weather stop'
 const own=x=>(resources.add(x),x)
 const pi=Math.PI,H=pi/2,tau=pi*2,sides=[-1,1],U=0xffffff,jet=0x0b161b,iron=0x425965,
  frost=0xbcd1cc,brass=0xc89557,rust=0xa34924,ivory=0xffebc3
 const color=[0xff8a3c,0xffc563,0x64fbd4,0xff5d42,0xe3fb8c,0xd188ff][i],
  body=[0x114858,0x802c21,0x186359,0xa53825,0x355137,0x402345][i],
  counter=[0x71defa,0x8ad6d4,0xbfeeff,0xffbc74,0x75dde7,0x79ccff][i]
 let seed=i*4821+3502
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function canvas(w,h,label,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const m=own(new T.CanvasTexture(c))
  m.name=name+' '+label;m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return m
 }
 const tint='#'+color.toString(16).padStart(6,'0')
 const print=canvas(2048,1024,'transfer films',(g,W,L)=>{
  const night='#09171b',snow='#ffefd8',ink='#122025',font='Arial, sans-serif',mono='monospace'
  function fill(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function word(t,x,y,sz,c,w=1600,f=font,align='left'){
   g.fillStyle=c;g.font='bold '+sz+'px '+f;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y,w)
  }
  function circle(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  function stroke(points,w,c){
   g.strokeStyle=c;g.lineWidth=w;g.beginPath()
   for(const [x,y] of points)g.lineTo(x,y)
   g.stroke()
  }
  fill(0,0,W,L,night)
  // Porcelain header, 5.75 metres across.
  fill(0,0,2048,200,tint);fill(4,4,2040,192,night)
  fill(11,11,220,178,tint);word('0'+(i+1),121,106,153,night,195,font,'center')
  word(name.toUpperCase(),275,112,164,snow,1125)
  fill(1440,33,3,135,tint)
  word('S O U T H   P O R T',1496,64,44,tint,480,mono)
  word('NIGHT SERVICE',1496,129,68,snow,498)
  // Service diagram with interchange, local and express stops.
  fill(0,208,1232,388,'#102528')
  word('09    /    CARILLON LINE',34,251,39,snow,640,mono)
  word('LOCAL      •      ALL STOPS',1190,252,28,tint,468,mono,'right')
  fill(34,290,1150,3,'#486965')
  const points=[[0,416],[276,416],[369,357],[654,357],[799,444],[1232,444]]
  stroke(points,14,tint)
  stroke([[170,325],[170,477],[242,555],[545,555],[686,482],[1168,482]],7,'#608d8a')
  for(const [n,[x,y]] of [[107,416],[260,416],[451,357],[634,357],[853,444],[1090,444]].entries()){
   circle(x,y,n===i?31:17,n===i?tint:snow);circle(x,y,n===i?21:8,night)
   if(n===i)circle(x,y,12,snow)
   word(names[n].toUpperCase(),x,y+(n<=1?-57:n<=3?59:84),26,n===i?tint:snow,159,mono,'center')
  }
  word('EASTBOUND     →',51,515,23,tint,202,mono)
  // Two-colour local print with a different skyline, tide line and moon at each stop.
  const motto=['LAST FERRY','HIGH WATER','GOOD AIR','STAY LATE','COME HOME','ONE SHOW'][i]
  const X=1244
  fill(X,208,400,752,tint)
  fill(X+13,222,374,721,ink)
  word('S O U T H  /  0'+(i+1),X+29,261,22,snow,320,mono)
  word(motto,X+25,335,77,tint,348)
  circle(X+155+i*23,522,113,tint)
  for(let y=430;y<700;y+=10)fill(X+20,y,360,2.6,ink)
  for(let x=X+25;x<X+373;){
   const w=10+noise()*25,roof=515+noise()*184
   fill(x,roof,w,800-roof,ink);fill(x,roof,w,3,tint)
   fill(x+3,roof-32,1,32,tint)
   for(let k=roof+11;k<810;k+=11)if(noise()<.36)fill(x+3,k,w*.43,4,snow)
   x+=w+3
  }
  for(let n=0;n<190;n++)fill(X+23+noise()*294,735+noise()*104,7+noise()*53,2,noise()>.7?snow:tint)
  fill(X+22,849,356,81,tint)
  word(['PIER SIX','BELL TOWER','SPA HOURS','DINER','TIDE FLATS','MERIDIAN'][i],X+202,893,45,ink,339,font,'center')
  // Brass readouts for the rain gauge and emergency call board.
  fill(0,602,588,412,night);fill(8,610,572,396,'#223437')
  word('RAIN   /   MILLIMETRES',296,657,37,snow,510,mono,'center')
  for(let j=0;j<=40;j++){
   const a=-1.17+j*.0585,dx=Math.sin(a),dy=-Math.cos(a),r=j%5?214:195
   stroke([[294+r*dx,948+r*dy],[294+238*dx,948+238*dy]],j%5?3:6,j>33?'#ff7957':tint)
   if(j%5===0)word(String(j),294+161*dx,948+161*dy,26,snow,55,mono,'center')
  }
  word('S P  •  0'+(i+1),294,975,20,snow,211,mono,'center')
  fill(601,610,625,396,night);fill(608,619,610,376,tint);fill(616,627,594,360,night)
  word('CALL BOX',913,712,113,snow,530,font,'center')
  word('DISPATCH   /   0'+(i+1),913,838,50,tint,528,mono,'center')
  word('PRESS TO SPEAK',913,934,39,snow,525,mono,'center')
  // Rolling departures and platform number.
  fill(1658,211,384,749,ink)
  word('BUS    /    N9',1848,270,45,snow,332,mono,'center')
  fill(1681,320,337,3,tint);word('VIA',1685,361,24,tint,265,mono)
  for(let j=1;j<5;j++){
   word(names[(i+j)%6].toUpperCase(),1684,377+94*j,35,snow,305,mono)
   fill(1682,419+94*j,334,2,'#416466')
  }
  word('24 H',1850,872,91,tint,300,mono,'center')
  for(let y=0;y<L;y+=4)fill(0,y,W,1,'rgba(6,21,27,.13)')
  for(let j=0;j<4800;j++)fill(noise()*W,noise()*L,1+noise()*4,1+noise()*3,noise()>.45?'#13151253':'#f0e9b73a')
 })
 const wet=canvas(256,256,'rain film',(g,w,h)=>{
  g.fillStyle='#b6b6b6';g.fillRect(0,0,w,h)
  for(let j=0;j<480;j++){
   const x=noise()*w,y=noise()*h,r=.5+noise()*1.5
   g.fillStyle='#373737';g.beginPath();g.ellipse(x,y,r,r*1.56,0,0,tau);g.fill()
   g.fillStyle='#eee';g.fillRect(x-r*.75,y-r*.88,r,.72)
   if(j%13===0)g.fillRect(x,y,.67,noise()*30)
  }
 })
 wet.colorSpace=T.NoColorSpace
 const enamel=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.32,roughnessMap:wet,bumpMap:wet,bumpScale:.005}))
 const steel=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.68}))
 const glow=own(new T.MeshBasicMaterial({vertexColors:true}))
 const signs=own(new T.MeshBasicMaterial({map:print,vertexColors:true}))
 const window=own(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false,roughness:.39,
  metalness:.4,roughnessMap:wet,bumpMap:wet,bumpScale:.014,side:T.DoubleSide}))
 const live=own(new T.MeshBasicMaterial({color:color}))
 const mist=canvas(96,96,'spill',(g,w,h)=>{
  const d=g.createRadialGradient(48,48,.5,48,48,48)
  d.addColorStop(0,'#ffffffff');d.addColorStop(.45,'#ffffff65');d.addColorStop(1,'#ffffff00');g.fillStyle=d;g.fillRect(0,0,w,h)
 })
 const bloom=own(new T.MeshBasicMaterial({map:mist,blending:T.AdditiveBlending,transparent:true,depthWrite:false,vertexColors:true,opacity:.31}))
 const dark=own(new T.MeshBasicMaterial({map:mist,transparent:true,depthWrite:false,vertexColors:true,opacity:.84}))
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,14),new T.CylinderGeometry(.5,.27,1,24,1,true),
  new T.TorusGeometry(.445,.055,6,28),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,3,3,3)]
 // Filleted housings and handles. Bake transforms and colours into one draw per finish per pivot.
 const a=new T.Vector3(),b=new T.Vector3(),norm=new T.Matrix3(),dummy=new T.Object3D(),up=new T.Vector3(0,1,0)
 const {position:P,normal:N}=shapes[5].attributes
 for(let j=0;j<P.count;j++){
  a.fromBufferAttribute(P,j)
  for(const k of ['x','y','z'])a[k]=Math.sign(a[k])*(Math.abs(a[k])>.45?.5:.409)
  b.copy(a).clampScalar(-.409,.409);a.sub(b).normalize();N.setXYZ(j,a.x,a.y,a.z)
  b.addScaledVector(a,.091);P.setXYZ(j,b.x,b.y,b.z)
 }
 let current=root,pieces=0
 function pivot(title,x,y,z,fn){
  const o=current=new T.Group()
  root.add(o);o.name=name+' '+title;o.position.set(x,y,z)
  nodes.push(o);fn();current=root;return o
 }
 function part(k,x,y,z,w,h,d,col,m=enamel,rx=0,ry=0,rz=0,s=1,rect=null){
  if(!batches.has(current))batches.set(current,new Map())
  const bin=batches.get(current)
  if(!bin.has(m))bin.set(m,{p:[],n:[],c:[],uv:[],f:[]})
  const {p,n,c,uv,f}=bin.get(m),offset=p.length/3,g=shapes[k],att=g.attributes
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d)
  if(rx?.isQuaternion)dummy.quaternion.copy(rx)
  else dummy.rotation.set(rx,ry,rz,'YXZ')
  dummy.updateMatrix();norm.getNormalMatrix(dummy.matrix)
  const C=new T.Color(col).multiplyScalar(s)
  for(let j=0;j<att.position.count;j++){
   a.fromBufferAttribute(att.position,j).applyMatrix4(dummy.matrix)
   b.fromBufferAttribute(att.normal,j).applyNormalMatrix(norm)
   p.push(a.x,a.y,a.z);n.push(b.x,b.y,b.z);c.push(C.r,C.g,C.b)
   const u=att.uv.getX(j),v=att.uv.getY(j)
   if(rect)uv.push((rect[0]+u*rect[2])/2048,1-(rect[1]+(1-v)*rect[3])/1024)
   else uv.push(u,v)
  }
  for(const v of g.index.array)f.push(offset+v)
  pieces++
 }
 const box=(...args)=>part(0,...args),cyl=(...args)=>part(1,...args),rim=(...args)=>part(3,...args),soft=(...args)=>part(5,...args)
 const plate=(x,y,z,w,h,rect,k=1)=>part(4,x,y,z,w,h,1,U,signs,0,0,0,k,rect)
 const lamp=(x,y,z,w,h,d,col,k=1.8)=>box(x,y,z,w,h,d,col,glow,0,0,0,k)
 const pool=(x,y,z,w,h,c,m=bloom,k=1)=>part(4,x,y,z,w,h,1,c,m,-H,0,0,k)
 function pipe(x,y,z,X,Y,Z,d,c=iron,m=steel){
  const delta=new T.Vector3(X-x,Y-y,Z-z),q=new T.Quaternion().setFromUnitVectors(up,delta.clone().normalize())
  cyl((x+X)/2,(y+Y)/2,(z+Z)/2,d,delta.length(),d,c,m,q)
 }

 // Deep cornice with cantilevered ribs. The metal curb is the footprint for collision.
 pool(0,.012,0,6.58,2.18,jet,dark)
 box(0,.072,0,6.54,.14,2.14,jet)
 box(0,.156,0,6.5,.036,2.1,iron,steel)
 for(let n=0;n<33;n++)box((n-16)*.19,.178,.03,.174,.017,1.89,n%4===1?iron:jet,steel)
 lamp(0,.101,1.071,6.28,.016,.005,color)
 box(0,1.41,-.922,6.24,2.48,.122,body)
 box(0,1.46,-.808,3.48,1.27,.157,iron,steel)
 plate(0,1.46,-.725,3.29,1.048,[2,210,1225,383],.79)
 box(0,2.24,-.796,3.52,.18,.183,jet)
 for(let n=0;n<6;n++){
  const x=(n-2.5)*.566
  box(x,2.24,-.69,.53,.068,.02,iron,steel)
  lamp(x,2.24,-.672,n===i?.45:.264,.027,.016,n===i?color:counter,n===i?3:.34)
 }
 for(const s of sides){
  const x=s*2.343
  soft(x,1.413,-.785,1.011,2.07,.163,jet,steel)
  plate(x,1.42,-.698,.965,1.84,s<0?[1245,209,396,747]:[1659,212,381,745])
  box(x,1.42,-.683,.981,1.91,.015,U,window)
  for(const n of sides)lamp(x+n*.499,1.44,-.67,.012,1.982,.017,s>0?counter:color)
  for(const z of [-.90,.805]){
   soft(3.038*s,1.442,z,.238,2.53,.209,body)
   box(3.038*s,1.38,z+.117,.15,2.42,.039,iron,steel)
   box(3.038*s,.37,z,.285,.39,.303,jet)
   for(const y of [.43,2.41])box(3.038*s,y,z,.29,.056,.27,brass,steel)
   lamp(3.038*s,1.43,z+.142,.028,1.56,.009,color)
   for(const y of [.711,2.32])cyl(3.038*s,y,z+.139,.069,.021,.069,brass,steel,H)
  }
  box(3.034*s,1.382,-.039,.023,2.137,1.451,counter,window)
  for(let n=-3;n<4;n++)box(3.047*s,1.35+n*.059,-.043,.03,.019,1.47,frost)
  pipe(3.036*s,1.896,-.79,3.036*s,2.636,.58,.104)
  pipe(3.029*s,.343,-.775,3.029*s,.343,.848,.092)
  // Slatted waiting benches, heater grills and folded transfer dispensers.
  for(let j=0;j<5;j++)box(.864*s,.621,-.313+j*.107,1.57,.066,.096,i===4||i===1?0x884528:body)
  for(const n of sides){
   const a=.864*s+n*.609
   pipe(a,.207,-.27,a,.577,.036,.061)
   pipe(a,.207,.047,a,.577,-.329,.061)
   box(a,.211,-.101,.108,.048,.45,iron,steel)
  }
  box(1.72*s,.569,-.147,.1,.655,.538,jet)
  soft(1.72*s,.864,-.154,.108,.09,.549,iron,steel)
  for(let n=0;n<9;n++)box(s*(.266+n*.14),.789,-.818,.091,.148,.036,jet)
  box(2.291*s,.314,.89,1.078,.153,.162,jet)
  for(let n=0;n<13;n++)lamp(s*(1.863+n*.071),.33,.974,.026,.055,.005,n<3?color:counter,.67)
  // Hinged deflector fins along either edge of the overhang.
  for(let j=0;j<4;j++)box(s*3.182,2.783+j*.06,-.04,.054,.031,1.84,iron,steel,-.02)
 }
 soft(0,2.67,0,6.594,.184,2.195,jet)
 box(0,3.029,0,6.37,.482,1.93,body)
 box(0,3.01,.98,6.26,.669,.183,iron,steel)
 box(0,3.016,1.066,6.169,.628,.047,jet)
 plate(0,3.016,1.095,5.997,.565,[2,2,2044,196])
 lamp(0,2.611,1.091,6.305,.031,.014,color,2.94)
 part(4,0,2.605,1.099,6.454,.61,1,color,bloom,0,0,0,.61)
 for(let j=0;j<6;j++){
  const x=.979*(j-2.5)
  box(x,2.566,.13,.941,.042,1.575,iron,steel)
  for(let p=0;p<3;p++)lamp(x,2.528,.195-.133*p,.834,.045,.047,j%3===0?color:ivory)
  box(x,3.33,-.04,.941,.124,1.806,iron,steel)
 }
 // District silhouettes. Funnel stacks, clockwork chimes, a glazed ridge,
 // heat exchangers, curved lifeboat trusses and a cinema marquee.
 if(i===0){
  for(let n=0;n<3;n++){
   const x=-2.47+n*.52,y=.81-n*.164
   cyl(x,3.34+y*.5,-.698,.306,y,.306,iron,steel)
   cyl(x,3.34+y,-.698,.42,.084,.42,jet)
   cyl(x,3.21+y,-.698,.322,.078,.322,rust)
  }
  for(let n=0;n<12;n++)box(.756+.181*n,3.467,.72,.1,.171,.046,n%2?rust:brass,enamel,0,0,.401)
 }else if(i===1){
  for(let n=-3;n<=3;n++){
   const x=n*.666,h=.825-Math.abs(n)*.153
   cyl(x,3.359+h/2,0,.235,h,.235,brass,steel)
   rim(x,3.36+h,.006,.29,.29,.29,color,glow)
  }
 }else if(i===2){
  for(const s of sides){
   box(0,3.644,s*.501,5.66,.055,1.039,counter,window,s*.52)
   for(let n=-3;n<=3;n++)pipe(.935*n,3.892,0,.935*n,3.379,s*.957,.062)
  }
  lamp(0,3.898,0,5.73,.061,.061,color)
 }else if(i===3){
  for(const x of [-2.25,-.87,1.96]){
   box(x,3.65,-.048,1.25,.6,.97,body)
   for(let n=0;n<7;n++)box(x,3.426+n*.071,.498,1.141,.019,.191,iron,steel,.304)
   lamp(x,3.962,-.021,1.234,.056,.75,color)
  }
 }else if(i===4){
  for(const s of sides)for(let n=0;n<12;n++){
   const u=n*pi/12,v=u+pi/12,z=s*.719
   pipe(Math.cos(u)*2.98,3.364+Math.sin(u)*.735,z,Math.cos(v)*2.98,3.364+Math.sin(v)*.735,z,.087,brass)
   if(n%2===0)pipe(Math.cos(u)*2.98,3.364+Math.sin(u)*.735,z,Math.cos(u)*2.98,3.364+Math.sin(u)*.735,0,.053)
  }
 }else{
  for(let n=-5;n<=5;n++){
   const h=1.002-.167*Math.abs(n)
   soft(n*.437,3.37+h/2,.005,.387,h,.603,body)
   lamp(n*.437,3.37+h/2,.319,.097,h*.927,.028,n%2?counter:color)
  }
 }
 // A front-access tipping-bucket pluviometer with independently moving dial and vane.
 for(const s of sides){
  const x=5*s
  cyl(x,.062,0,.932,.124,.932,jet)
  cyl(x,.15,0,.747,.076,.747,iron,steel)
  cyl(x,.535,0,.4,.782,.4,body)
  for(let n=0;n<10;n++){
   const px=x+.302*Math.sin(tau*n/10),pz=.302*Math.cos(tau*n/10)
   cyl(px,.205,pz,.046,.051,.046,brass,steel)
  }
  for(const y of [.233,.642,.87])cyl(x,y,0,.44,.049,.44,y===.642?color:brass,y===.642?glow:steel)
  soft(x,1.32,0,.664,1.04,.53,body)
  soft(x,1.3,.238,.614,.911,.145,jet,steel)
  for(const j of sides){
   box(x+j*.29,1.285,.315,.023,.802,.019,brass,steel)
   for(const y of [.924,1.626])cyl(x+j*.285,y,.331,.026,.022,.026,frost,steel,H)
  }
 }
 plate(-5,1.463,.317,.531,.376,[4,605,580,405],1.243)
 cyl(-5,1.344,.348,.066,.052,.066,brass,steel,H)
 const hand=pivot('rain indicator',-5,1.344,.339,()=>{
  box(0,.09,0,.011,.207,.012,0xff6c32,glow)
 })
 soft(-5,1.111,.287,.49,.214,.089,iron,steel)
 for(let n=0;n<9;n++)lamp(-5+(n-4)*.041,1.111,.334,.03,.107,.008,n<6?counter:color,n<6?.95:.31)
 cyl(-5,1.844,0,.495,.086,.495,iron,steel)
 cyl(-5,2.09,0,.42,.436,.42,counter,window)
 cyl(-5,2.021,0,.362,.297,.362,counter,glow)
 for(const x of [-5.22,-4.78])cyl(x,2.132,0,.03,.535,.03,brass,steel)
 part(2,-5,2.416,0,.813,.253,.813,brass,steel)
 cyl(-5,2.475,0,.721,.069,.721,jet)
 rim(-5,2.544,0,.876,.876,.742,iron,steel,H)
 cyl(-5,2.668,-.15,.045,.49,.045,frost,steel)
 const cups=pivot('wind cups',-5,2.868,-.15,()=>{
  for(let n=0;n<3;n++){
   const a=tau*n/3,x=.261*Math.sin(a),z=.261*Math.cos(a)
   pipe(0,0,0,x,0,z,.023)
   cyl(x,0,z,.118,.114,.118,brass,steel,H,H+a)
  }
 })
 // City telephone. Articulated lever, grille, coiled lead and paged indicator.
 plate(5,1.466,.318,.507,.353,[604,613,620,400],1.11)
 for(let j=0;j<8;j++)box(4.882,1.027+j*.029,.321,.201,.013,.03,iron,steel)
 cyl(5.13,1.124,.326,.189,.095,.189,brass,steel,H)
 rim(5.13,1.124,.365,.18,.18,.04,color,glow)
 const push=pivot('call button',5.13,1.124,.39,()=>{
  cyl(0,0,0,.126,.058,.126,rust,enamel,H)
 })
 soft(5.3,1.174,.204,.089,.412,.187,jet)
 for(let j=0;j<=22;j++){
  const u=j*pi/22
  cyl(5.265-.42*j/22,.827-.215*Math.sin(u),.282,.043,.032,.043,iron,steel,H,0,u)
 }
 cyl(5,1.885,0,.505,.102,.505,iron,steel)
 cyl(5,2.044,0,.446,.213,.446,color,window)
 cyl(5,2.193,0,.52,.087,.52,jet)
 const pager=pivot('rotating signal',5,2.044,0,()=>{
  cyl(0,0,0,.17,.191,.17,brass,steel)
  for(const j of sides)box(0,0,j*.133,.223,.166,.039,U,live)
 })
 for(const [where,parts] of batches){
  for(const [m,{p,n,c,uv,f}] of parts){
   const g=own(new T.BufferGeometry())
   for(const [k,v,z] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,z))
   g.setIndex(f)
   const mesh=new T.Mesh(g,m)
   mesh.name=where.name+' '+(m===steel?'hardware':m===signs?'transfers':m===glow?'neon':m===window?'glazing':m===enamel?'enamel':'spill')
   mesh.receiveShadow=m===enamel||m===steel
   where.add(mesh)
  }
 }
 for(const g of shapes)g.dispose()
 batches.clear()
 const lamps=sides.map((s,n)=>{
  const p=new T.PointLight(n?counter:color,2.9,4.96,2)
  p.position.set(s*1.59,2.391,.986);p.name=name+(s<0?' west':' east')
  root.add(p);return p
 })
 let dead=false
 function step(t,power=1,active=-1){
  if(dead)return
  const gain=.22+.78*Math.min(1,Math.max(0,+power))
  hand.rotation.z=.53-.24*Math.sin(t*.8+i)-(active===0?1.26:0)
  cups.rotation.y=t*pi*.8+.292*Math.sin(t*.9+i)
  pager.rotation.y=t*pi*(active===1?2.5:.5)
  push.position.z=active===1?.363:.39
  const pulse=.5+.5*Math.cos(6.71*t)
  live.color.setHex(active===1?counter:color).multiplyScalar(gain*(1.21+pulse*2.1))
  for(let n=0;n<2;n++)lamps[n].intensity=gain*(3.21+.102*Math.sin(t*3.3+n)+(active===n?.89:0))
  signs.color.setScalar(.44+.44*gain);glow.color.setScalar(gain)
 }
 step(0)
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent();root.clear()
  for(const item of resources)item.dispose()
  resources.clear()
 }
 return {root,nodes,pieces,step,dispose}
}
