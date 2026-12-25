// The Ebb Line / South Port public realm. Local +Z faces the apron.
// Shop type, trading name, counter notices, enamel, signal, poster, stopping service.
const trades29=[
 [0,'Third Shift','BEEF BROTH','CHILI OIL','PICKLED LIME',0x9e3920,0xff6d24,2,'Workshop circle'],
 [1,'Morrow Coffee','NIGHT ROAST','DARK HONEY','ICED LATTE',0x235455,0xffc876,0,'Hotel shuttle'],
 [2,'Goodnight','FIRST AID','OXYGEN','PRESCRIPTIONS',0x8e2536,0xff4452,1,'Hospital link'],
 [3,'Holloway','RYE LOAF','WARM BUNS','SALT BUTTER',0xac4927,0xffac49,3,'Mill terrace'],
 [4,'Token Works','FARE CREDIT','VALIDATION','LOST PASSES',0x145463,0x32e1f2,2,'Tram exchange'],
 [5,'Meridian','STAR CHARTS','LENS CARE','CLOUD REPORT',0x23374d,0xffcd71,3,'Observatory'],
 [3,'Loft Pantry','FIG BREAD','SHARP CHEDDAR','COFFEE',0x265548,0xa7eb9a,2,'Garden loop'],
 [2,'Relay Health','BANDAGES','OXYGEN','WATER',0x146465,0x54fada,1,'Mercy express'],
 [1,'The Counter','COLD BREW','VANILLA ICE','PEAR CIDER',0x52203b,0xff8274,0,'Parliament'],
 [0,'Copper Moon','WILD MUSHROOM','SOUP NOODLES','ROAST PEPPERS',0x9d392c,0xff8039,0,'Night bazaar'],
 [4,'Carillon','RAIL TICKETS','PARCEL POST','TRANSFERS',0x234b75,0x69c4ff,2,'Westbound'],
 [5,'Weather Eye','BEACON TEST','FIELD RADIOS','ANTENNAS',0x853948,0xfb7b59,1,'Transmitter'],
 [0,'Brine House','FISH SOUP','HOT MUSSELS','LEMON SALT',0x19576b,0x6bebea,1,'Tidal ferry'],
 [4,'Cinder Desk','TAP CARDS','BAG STORAGE','RESERVATIONS',0x964631,0xff8430,2,'End of line'],
 [2,'Alden Care','NIGHT NURSE','COOL PACKS','DISPENSARY',0x255375,0x9ce1ff,3,'Day ward'],
 [5,'Barge Supply','SHORE POWER','CABLE REELS','FOG HORNS',0x70351e,0xff9340,3,'Dock workers'],
 [1,'High Society','ESPRESSO','CLOUD CAKE','SPARKLING TEA',0x173e76,0xffc65d,0,'Mooring deck'],
 [5,'Apogee','MOON CHARTS','TELEMETRY','TRACKING',0x3d566f,0x6bcbfe,3,'Launch control']
]
// X, Z, full width & depth, ceiling, sill. Low canopies clear pedestrians.
// Furniture silhouettes are stable regardless of model streaming.
const clearances29=[
 [-12.85,26.34,7.08,3.56,3.42,0],[-12.85,26.87,7.55,5.4,4.16,2.4],
 [-8.88,27.14,.66,1.58,4.7,0],[-17.53,26.54,1.67,2.77,3.58,0],
 [12.93,25.47,7.92,2.27,3.53,0],[12.93,26.87,8.37,5.42,3.7,2.63],
 [9.28,27.15,.66,3.09,3.91,0],[16.68,27.13,.65,3,3.5,0],
 [15.06,27.36,1.21,1.04,2.41,0],[8.7,26.75,.65,1.25,4.57,0],
 [19.11,26.37,2.46,2.9,3.23,0],[-26.4,26.55,10.25,4.2,4.35,0],
 [27.41,26.55,10.25,4.2,4.35,0],
 [-33.92,26.46,2.7,3.13,3.74,0],[34.85,26.46,2,3.13,3.74,0],
 [-30.14,35.48,9.88,3.2,2.98,0],[30.14,35.48,9.88,3.2,2.98,0]
]
function streetKit29(i){
 const [kind,business,...terms]=trades29[i],place=stops28[i]
 const [word1,word2,word3,enamel,lit,poster,service]=terms
 const group=new T.Group(),fx=new T.Group(),resource=new Set(),own=t=>{resource.add(t);return t}
 group.name='South Port / '+place+' / Street';fx.name='Atmosphere';group.add(fx)
 const loads=[],shells=new Map(),geos=new Map(),V=T.Vector3,P=Math.PI,H=P/2,U=P*2,S=[-1,1]
 const steel=0x324655,carbon=0x131d23,iron=0x536570,brass=0xb7894d,copper=0xaf5d32,tile=0xe5dcc4
 const white=0xfff3d9,amber=0xffac57,snow=0xbff7ff,red=0xef4b2a,ink=0x09141c,ice=0x50cdec
 let seed=(10121+i*1769)>>>0
 function rnd(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 const code=String(i+1).padStart(2,'0'),route=String(32+i*3)
 const host=typeof document!=='undefined'
 function photo(src,title){
  if(!host)return null
  let map
  loads.push(new Promise(ok=>{map=own(new T.TextureLoader().load(src,()=>ok(true),undefined,()=>ok(false)))}))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.name=title;map.userData.mimeType='image/jpeg'
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
 }
 function surface(n,color,metal,rough,map,options={}){
  const m=own(new T.MeshStandardMaterial({color,metalness:metal,roughness:rough,map:map||null,vertexColors:true,...options}));m.name=n;return m
 }
 function basic(n,map,options={}){
  const m=own(new T.MeshBasicMaterial({map:map||null,vertexColors:true,...options}));m.name=n;return m
 }
 function drawing(w,h,fn,n){
  if(!host)return null
  const el=document.createElement('canvas');el.width=w;el.height=h
  fn(el.getContext('2d'),w,h)
  const t=own(new T.CanvasTexture(el));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.name=n;return t
 }
 const varnish=photo(host?art23(2):null,'Rosewood'),cladding=photo(host?art24(56):null,'Panel seams')
 const rail=surface('Wet steel',0xffffff,.64,.265),paint=surface('Paint',0xffffff,.19,.43)
 const plank=surface('Counters',0xffffff,.15,.35,varnish)
 const panel=surface('Cabinet panels',0xffffff,.37,.43,cladding)
 const glass=surface('Shelter glazing',0xd3ffff,.42,.115,null,{transparent:true,opacity:.33,depthWrite:false,side:T.DoubleSide})
 const bulb=basic('Tube lights',null,{toneMapped:false})
 const lith=basic('Higgsfield city poster',photo(host?towerImages20[poster+12]:null,'Municipal lithograph'))
 const promo=basic('Higgsfield platform advert',photo(host?art22(i%6+6):null,'Service poster'))
 const shade=basic('Contact shadows',drawing(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.48,'#ffffffb3');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 },'Soft edge'),{transparent:true,opacity:.81,depthWrite:false})
 const pool=basic('Coloured bounce',shade.map,{transparent:true,opacity:.3,depthWrite:false,blending:T.AdditiveBlending})
 // Four columns of 512 x 128. One atlas for all of the district enamel signs.
 const pages=[
  [business.toUpperCase(),word1,word2,word3],['OPEN  /  24 H','NIGHT WINDOW','CASH  •  TAP','ORDER HERE'],
  [place.toUpperCase(),service.toUpperCase(),'SOUTH PORT   /   '+code,'CARILLON   '+route],
  ['SERVICE  '+route,'LATE BUS','PAY HERE','WEST  /  TRACK  '+(1+i%4)],
  ['BAY   '+code,'WAIT BEHIND LINE','TO  THE  LIFT','RESTROOMS'],
  ['EAST   /   '+(i%4+1),'PLATFORM   '+(3+i%5),'LUGGAGE','TICKETS'],
  ['FREIGHT  '+route,'KEEP CLEAR','HIGH VOLTAGE','CHARGING'],
  ['FIRST AID','OXYGEN','COFFEE','TAKE AWAY']
 ].flat()
 const textMat=basic('Street lettering',drawing(2048,1024,(c,W,h)=>{
  const tint='#'+lit.toString(16).padStart(6,'0')
  pages.forEach((s,j)=>{
   const x=(j%4)*512,y=Math.floor(j/4)*128
   c.fillStyle=[0,7,8,13,16,23,30].includes(j)?tint:'#0a171f';c.fillRect(x,y,512,128)
   c.fillStyle=[0,7,8,13,16,23,30].includes(j)?'#131e25':j===9?'#f1f2d6':tint
   c.fillRect(x+19,y+12,474,2);c.fillRect(x+19,y+114,474,2)
   c.textBaseline='middle';c.textAlign='center';c.font='bold 72px Arial,sans-serif'
   c.fillText(s,x+256,y+68,462)
  })
 },place+' / Typography'))
 const timetable=basic('Night schedule',drawing(512,768,(c,w,h)=>{
  c.fillStyle='#0b222e';c.fillRect(0,0,w,h)
  const tint='#'+lit.toString(16).padStart(6,'0')
  c.fillStyle=tint;c.fillRect(0,0,w,103)
  c.font='bold 45px Arial';c.fillStyle='#102031';c.fillText('NIGHT BUS   '+route,24,65)
  c.font='bold 25px Arial';c.fillStyle='#93c7d2';c.fillText('FROM   '+place.toUpperCase(),25,147,460)
  for(let j=0;j<7;j++){
   let y=202+67*j
   c.fillStyle=tint;c.beginPath();c.arc(43,y,10,0,U);c.fill()
   if(j!==6)c.fillRect(41,y,4,68)
   c.font='bold 26px Arial';c.fillStyle=j?'#bfd3ce':'#ffe5bf';c.fillText(stops28[(i+j)%18],73,y+9,278)
   c.font='24px monospace';c.fillText('0'+Math.floor((16+11*j)/60)+'.'+String((16+11*j)%60).padStart(2,'0'),391,y+9)
  }
  c.fillStyle='#254252';c.fillRect(12,665,488,85);c.font='bold 23px Arial';c.fillStyle='#f6edd3';c.fillText('TAP ONCE    /    EXACT FARE',37,718)
 },place+' / Timetable'))
 const get=(id,make)=>{if(!geos.has(id))geos.set(id,make());return geos.get(id)}
 const cube=get('case',()=>new T.BoxGeometry()),plane=get('card',()=>new T.PlaneGeometry())
 const orb=get('orb',()=>new T.SphereGeometry(1,9,5))
 const rounded=get('cushion',()=>new T.BoxGeometry(1,1,1,3,3,3))
 {
  let a=new V(),b=new V(),n=new V(),p=rounded.attributes.position,k=rounded.attributes.normal
  const push=x=>Math.sign(x)*(Math.abs(x)>.44?.5:.405)
  for(let j=0;j<p.count;j++){
   a.fromBufferAttribute(p,j);a.set(push(a.x),push(a.y),push(a.z))
   b.copy(a).clampScalar(-.405,.405);n.subVectors(a,b).normalize();b.addScaledVector(n,.095)
   p.setXYZ(j,b.x,b.y,b.z);k.setXYZ(j,n.x,n.y,n.z)
  }
 }
 const euler=new T.Euler(),m=new T.Matrix4(),normal=new T.Matrix3(),pos=new V(),rot=new T.Quaternion(),size=new V(),u=new V(),col=new T.Color()
 let count=0,world=new T.Matrix4()
 function transform(x,y,z,w,h,d,a=0,b=0,c=0){
  if(a?.isQuaternion)rot.copy(a);else rot.setFromEuler(euler.set(b,a,c,'YXZ'))
  return m.compose(pos.set(x,y,z),rot,size.set(w,h,d)).premultiply(world)
 }
 function local(x,y,z,a,fn){
  const prev=world;world=transform(x,y,z,1,1,1,a).clone();fn();world=prev
 }
 function add(mat,color,g,frame,power=1,idx=-1){
  count++
  if(!shells.has(mat))shells.set(mat,{position:[],normal:[],uv:[],color:[],index:[]})
  const buf=shells.get(mat),offset=buf.position.length/3,A=g.attributes
  normal.getNormalMatrix(frame);col.set(color).multiplyScalar(power)
  for(let j=0;j<A.position.count;j++){
   u.fromBufferAttribute(A.position,j).applyMatrix4(frame);buf.position.push(u.x,u.y,u.z)
   u.fromBufferAttribute(A.normal,j).applyNormalMatrix(normal);buf.normal.push(u.x,u.y,u.z)
   buf.color.push(col.r,col.g,col.b)
   const vx=A.uv.getX(j),vy=A.uv.getY(j)
   if(idx<0)buf.uv.push(vx,vy)
   else buf.uv.push(((idx%4)+vx*.982+.009)/4,1-(Math.floor(idx/4)+.977-vy*.954)/8)
  }
  for(const j of g.index.array)buf.index.push(offset+j)
 }
 function box(k,x,y,z,w,h,d,c,a=0,b=0,l=0){add(k,c,cube,transform(x,y,z,w,h,d,a,b,l))}
 function soft(k,x,y,z,w,h,d,c,a=0,b=0,l=0){add(k,c,rounded,transform(x,y,z,w,h,d,a,b,l))}
 function light(x,y,z,w,h,d,c,power=3,a=0,b=0,l=0){add(bulb,c,cube,transform(x,y,z,w,h,d,a,b,l),power)}
 function tube(k,x,y,z,r,h,c,s=10,rt=r,b=0,l=0){
  const geo=get(s+'/'+(rt/r),()=>new T.CylinderGeometry(rt/r,1,1,s))
  add(k,c,geo,transform(x,y,z,r,h,r,0,b,l))
 }
 function ellipse(k,x,y,z,w,h,d,c,power=1){add(k,c,orb,transform(x,y,z,w,h,d),power)}
 function sticker(k,x,y,z,w,h,a=0,j=-1,p=.89){add(k,0xffffff,plane,transform(x,y,z,w,h,1,a),p,j)}
 function sign(j,x,y,z,w,h,a=0,p=.88){sticker(textMat,x,y,z,w,h,a,j,p)}
 function rod(p,q,r,c,k=rail,n=6){
  let v=new V(...q).sub(new V(...p)),len=v.length()
  let center=new V(...p).lerp(new V(...q),.5),a=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.normalize())
  add(k,c,get('rod'+n,()=>new T.CylinderGeometry(1,1,1,n)),transform(center.x,center.y,center.z,r,len,r,a))
 }
 function pad(x,z,w,d,c=0x03070b,power=1,above=.004){
  add(c===0x03070b?shade:pool,c,plane,transform(x,above,z,w,d,1,0,-H),power)
 }
 function grate(x,y,z,w,h,c=ink,n=8){
  box(rail,x,y,z,w,h,.06,c)
  for(let k=0;k<n;k++)box(rail,x,y-h*.4+h*.8*k/(n-1),z+.045,w*.91,h*.37/n,.046,iron,0,.24)
 }
 function caseBox(x,y,z,w,h,d,c){
  box(panel,x,y,z,w,h,d,c)
  for(let s of S){
   box(rail,x+s*w*.465,y,z,w*.05,h+.025,d+.038,iron)
   box(rail,x,y+s*h*.443,z,w+.024,h*.11,d+.036,steel)
   box(rail,x+s*w*.33,y+h*.3,z+d*.51,w*.083,h*.153,.035,brass)
  }
  box(rail,x,y+h*.296,z+d*.513,w*.27,h*.099,.052,ink)
 }
 function flag(x,z,a=0){
  local(x,0,z,a,()=>{
   tube(rail,0,.18,0,.216,.36,carbon);tube(rail,0,2.32,0,.077,4.35,steel)
   box(paint,0,2.5,0,.51,3.42,.42,enamel)
   light(0,4.31,0,.6,.13,.5,lit)
   for(let s of S)light(s*.23,2.63,.213,.043,3.05,.028,lit)
   for(let j=0;j<6;j++)light(0,1.08+j*.105,.217,.254,.039,.023,snow,.7)
   box(rail,0,3.113,0,.68,1.28,.49,carbon)
   sticker(lith,0,3.11,.252,.595,1.19);sticker(lith,0,3.11,-.252,.595,1.19,P)
   for(let j=0;j<3;j++)box(rail,0,1.856+j*.194,.219,.25-j*.048,.111,.043,brass)
   pad(0,0,1.52,1.6)
  })
 }

 // The service counter has a clear vendor position at (-12.85, .08, 26.6).
 function carafe(x,y,z,k=0){
  const color=[0xcd623d,0x4fa2a6,0x993f29,0x203a3c,0xc09b45,0x5c749d][k%6]
  tube(paint,x,y+.118,z,.062,.236,color,8)
  tube(paint,x,y+.106,z,.064,.075,k%2?white:amber,8)
  tube(rail,x,y+.27,z,.059,.074,color,8,.026)
  tube(rail,x,y+.321,z,.029,.048,brass,8)
 }
 function bowl(x,y,z){
  tube(paint,x,y+.075,z,.093,.15,tile,14,.186)
  tube(paint,x,y+.148,z,.167,.014,0x70391c,14)
  for(let j=0;j<4;j++)ellipse(paint,x-.089+.054*j,y+.172,z+.025*Math.cos(j*2.1),.041,.026,.038,j%2?0x679446:0xd7a849)
  for(let s of S)rod([x+.045,y+.134,z+.05*s],[x+.18,y+.427,z+.12*s],.0085,0xd8ae75)
 }
 function mug(x,y,z,c=tile){
  tube(paint,x,y+.1,z,.075,.205,c,12,.086)
  tube(rail,x,y+.216,z,.092,.036,carbon,12)
  tube(rail,x,y+.237,z,.08,.029,carbon,12)
  tube(paint,x,y+.09,z,.083,.071,enamel,12)
 }
 function cross(x,y,z,w){
  light(x,y,z,w,.30*w,.064,lit,4.5)
  light(x,y,z+.004,.30*w,w,.064,lit,4.5)
 }
 function lantern(x,y,z,high=3.06){
  tube(rail,x,(high+y)/2,z,.013,high-y,carbon)
  ellipse(bulb,x,y,z,.21,.296,.21,lit,2.15)
  for(const s of S)tube(rail,x,y+s*.269,z,.115,.08,carbon,9)
  for(let j=-2;j<=2;j++)tube(paint,x,y+j*.089,z,.22-.01*j*j,.012,0x90241b,12)
  tube(bulb,x,y-.374,z,.015,.169,amber)
 }
 function till(x,z,y=1.1){
  box(rail,x,y+.054,z,.42,.105,.35,carbon)
  box(rail,x,y+.167,z,.092,.24,.083,steel)
  soft(rail,x,y+.297,z,.413,.327,.074,carbon,0,-.32)
  box(bulb,x,y+.314,z+.043,.336,.223,.018,ice,0,-.32)
  for(let j=0;j<4;j++)box(rail,x-.055,y+.38-.033*j,z+.034+.012*j,.163,.017,.013,steel,0,-.32)
  box(rail,x+.109,y+.287,z+.066,.071,.071,.012,carbon,0,-.32)
 }
 function range(x,y,z,wide){
  box(panel,x,y+.277,z,wide,.554,.573,carbon)
  for(let j=0;j<4;j++)tube(rail,x-wide*.361+j*.241*wide,y+.394,z+.301,.041,.042,brass,10,.041,H)
  grate(x,y+.173,z+.3,wide*.95,.212)
  for(let s of S){
   tube(bulb,x+s*wide*.251,y+.56,z,.226,.049,ice,14)
   tube(rail,x+s*wide*.251,y+.76,z,.184,.373,iron,14,.235)
   tube(rail,x+s*wide*.251,y+.95,z,.25,.041,tile,14)
   tube(paint,x+s*wide*.251,y+.974,z,.216,.012,0x593218,14)
   for(let k of S)box(rail,x+s*wide*.251+k*.285,y+.861,z,.164,.052,.127,ink)
  }
 }
 function bakery(x,y,z){
  box(rail,x,y+.045,z,1.59,.084,.616,brass)
  box(glass,x,y+.304,z+.262,1.57,.5,.021,snow,0,-.19)
  for(const s of S){
   box(glass,x+s*.78,y+.295,z,.025,.485,.568,snow)
   box(rail,x+s*.78,y+.316,z+.272,.028,.521,.028,brass,0,-.19)
  }
  box(glass,x,y+.559,z-.024,1.58,.019,.526,snow)
  light(x,y+.543,z+.217,1.589,.032,.028,amber)
  for(let j=0;j<4;j++)for(const s of S){
   const X=x-.553+j*.364,Z=z+s*.139
   ellipse(paint,X,y+.184,Z,.167,.112,.103,0xc27233)
   for(let n=-1;n<=1;n++)box(paint,X+n*.074,y+.298-.014*n*n,Z,.012,.012,.046,0xf4d596,.21)
  }
 }
 function espresso(x,y,z){
  soft(rail,x,y+.344,z,1.25,.638,.518,brass)
  box(rail,x,y+.32,z+.248,1.19,.41,.207,carbon)
  for(let s of S){
   tube(rail,x+s*.266,y+.47,z+.264,.145,.149,iron)
   tube(rail,x+s*.266,y+.39,z+.264,.044,.14,brass)
   mug(x+s*.266,y+.081,z+.292)
   tube(bulb,x+s*.293,y+.579,z+.269,.058,.036,amber,10,.058,H)
   for(let n=0;n<3;n++)tube(paint,x+s*.499,y+.707+n*.034,z,.062,.071,tile,12,.073)
  }
 }
 function counter(){
  const inset=kind===1?brass:steel
  box(rail,0,.04,-.178,6.7,.08,3.205,steel)
  box(panel,0,1.568,-1.653,6.676,3.121,.268,enamel)
  box(plank,0,1.501,-1.509,5.804,2.503,.115,white)
  box(panel,0,.495,-1.215,6.4,.899,.558,carbon)
  for(let j=0;j<3;j++){
   const y=1+j*.465
   box(rail,-.792,y,-1.307,4.252,.05,.419,inset)
   light(-.792,y-.028,-1.114,4.215,.024,.028,amber,2.3)
   for(let k=0;k<14;k++){
    const X=-2.706+k*.29
    if(kind===3)ellipse(paint,X,y+.156,-1.242,.113,.139,.10,k%2?amber:copper)
    else if(kind===4||kind===5)box(paint,X,y+.176,-1.272,.26,.299,.223,[enamel,steel,tile,copper][(k+j)%4])
    else if(k%4!==1)carafe(X,y+.03,-1.24,j+k)
   }
  }
  box(rail,2.21,1.737,-1.357,1.232,2.245,.196,ink)
  sticker(promo,2.21,1.737,-1.248,1.168,2.149)
  for(const s of S){
   box(panel,s*3.17,1.48,-.263,.325,2.903,2.93,enamel)
   box(rail,s*3.186,1.47,1.263,.287,2.94,.17,carbon)
   light(s*3.18,1.513,1.361,.078,2.83,.037,lit,2.38)
   box(panel,s*3.376,1.674,-.24,.112,1.986,1.461,steel)
   sticker(lith,s*3.44,1.666,-.24,1.299,1.807,s*H)
   for(let j=0;j<5;j++)box(rail,s*3.402,.345+j*.071,-.226,.08,.024,1.311,inset)
   rod([s*3.07,1.979,1.204],[s*3.07,2.83,2.511],.048,iron)
   box(rail,s*2.91,2.441,-.4,.148,.655,2.38,carbon)
   for(let k=0;k<2;k++)lantern(s*(2.67+k*.513),2.351+.136*k,1.791)
  }
  box(panel,0,.501,1.117,6.221,1.003,.623,enamel)
  for(let k=0;k<28;k++)box(rail,-2.979+k*.221,.532,1.443,.046,.785,.061,inset)
  box(plank,0,1.047,1.122,6.422,.096,.751,white)
  box(rail,0,1.097,1.128,6.44,.028,.789,inset)
  box(rail,0,.504,1.489,2.78,.569,.076,carbon)
  sign(5,0,.508,1.536,2.647,.471)
  light(0,1.002,1.504,6.201,.028,.068,amber)
  for(let n=0;n<3;n++){
   const x=(n-1)*1.524
   box(rail,x,2.644,1.353,1.487,.465,.086,carbon)
   sign(n+1,x,2.643,1.404,1.392,.375)
  }
  sign(7,-1.254,.549,-1.798,1.443,.391,P)
  grate(1.063,1.541,-1.825,2.713,1.423,steel,14)
  sign(7,1.63,2.44,-1.81,1.639,.426,P)
  till(-.127,1.169,1.11)
  if(kind===0){
   range(-1.572,1.11,1.122,1.292)
   for(let j=0;j<3;j++)bowl(.704+j*.477,1.11,1.21+.062*Math.sin(j))
   for(let j=0;j<4;j++)carafe(2.144+j*.16,1.11,1.114,j)
  }else if(kind===1){
   espresso(-1.769,1.11,1.097)
   bakery(1.88,1.11,1.127)
   for(let k=0;k<3;k++)mug(.424+.207*k,1.119,1.199)
  }else if(kind===2){
   caseBox(-2.279,1.432,1.083,.942,.642,.562,white)
   cross(-2.279,1.467,1.406,.425)
   for(let j=0;j<7;j++){
    box(paint,.677+.156*j,1.293,1.053,.134,.358,.26,j%2?tile:red)
    box(rail,.677+.156*j,1.332,1.195,.114,.035,.012,ice)
   }
   for(let j=0;j<5;j++)carafe(1.97+j*.175,1.11,1.13,j)
  }else if(kind===3){
   for(const s of S)bakery(s*1.774,1.113,1.137)
   bowl(.533,1.114,1.22)
  }else{
   for(const s of S){
    till(1.744*s,1.136,1.11)
    for(let j=0;j<9;j++)box(paint,s*.824,1.126+.016*j,1.147,.376,.017,.279,j%2?white:amber,j*.022)
    caseBox(2.51*s,1.324,1.19,.62,.416,.408,enamel)
   }
  }
  box(rail,0,3.072,-.28,7.295,.195,3.54,carbon)
  box(rail,0,3.181,-.34,6.79,.115,3.294,inset)
  for(let j=0;j<18;j++)box(paint,-3.398+j*.4,2.902,2.068,.405,.104,1.778,j%2?enamel:kind===3?tile:carbon,0,.151)
  box(rail,0,2.728,2.946,7.233,.185,.095,carbon)
  light(0,2.656,2.91,7.113,.041,.064,lit)
  for(let j=0;j<9;j++)box(rail,-3.194+j*.8,3.277,-.18,.041,.119,2.707,steel)
  box(rail,0,3.681,1.32,6.04,.828,.195,carbon)
  sign(0,0,3.681,1.429,5.878,.708)
  for(const s of S)light(0,3.681+s*.396,1.424,6,.026,.042,lit,2)
  for(const s of S){
   light(s*1.948,2.947,.074,2.201,.052,.149,snow,2.18)
   light(s*3.451,3.054,-.168,.058,.071,3.352,lit)
  }
  if(kind===2){
   box(rail,3.33,3.681,1.32,.65,.828,.195,carbon)
   cross(3.33,3.681,1.452,.484)
  }
  pad(0,.072,11,6)
  pad(0,1.716,9.1,3.935,lit,.72,.009)
 }
 // Transit bay. The near edge is open so a passenger can stand under the roof.
 function transit(){
  for(let s of S){
   box(rail,s*3.70,1.559,-.06,.257,3.161,3.451,carbon)
   box(rail,s*3.78,1.613,1.714,.274,3.12,.289,brass)
   light(s*3.78,1.633,1.877,.061,2.763,.068,snow,1.41)
   sticker(promo,s*3.851,1.696,.124,1.536,2.313,s*H)
   sticker(lith,s*3.543,1.705,.172,1.492,2.24,-s*H)
   box(rail,s*3.133,2.481,-1.38,.163,1.261,.181,iron)
   rod([s*2.951,2.156,-1.65],[s*2.951,3.15,.176],.064,brass)
  }
  box(panel,0,.364,-1.63,7.627,.73,.14,enamel)
  box(glass,0,1.81,-1.649,7.44,2.136,.053,ice)
  for(let k=-4;k<=4;k++){
   box(rail,k*.87,1.802,-1.612,.038,2.66,.11,steel)
   box(paint,k*.87,1.418,-1.546,.307,.065,.024,amber)
  }
  box(rail,0,3.159,.724,8.294,.274,5.186,carbon)
  box(panel,0,3.312,.397,7.987,.13,4.287,enamel)
  for(let k=-5;k<=5;k++)box(rail,k*.696,3.377,.514,.088,.061,4.19,steel)
  for(let k=-3;k<=3;k++){
   box(rail,k*.932,3.002,.417,.094,.098,4.716,iron)
   light(k*.932,2.941,.735,.064,.034,3.78,snow,1.63)
  }
  box(rail,0,3.271,3.333,8.217,.554,.146,steel)
  light(0,2.986,3.391,8.138,.042,.064,ice)
  sign(8,-1.691,3.262,3.417,4.32,.471)
  sign(9,2.34,3.262,3.417,3.475,.47)
  light(0,3.348,-1.879,8.123,.072,.078,ice,1.69)
  sign(11,0,2.695,-1.735,3.838,.549,P)
  box(rail,1.917,1.59,-1.486,1.349,2.105,.109,ink)
  sticker(timetable,1.917,1.589,-1.422,1.256,1.967)
  for(let j=0;j<5;j++){
   let X=-2.814+j*.713
   box(rail,X,.345,-.986,.116,.69,.241,iron)
   soft(paint,X,.551,-.878,.685,.146,.672,enamel)
   soft(paint,X,.965,-1.113,.685,.768,.146,enamel,0,-.185)
   for(let s of S)rod([X+s*.301,.437,-.576],[X+s*.301,.789,-.824],.023,brass)
  }
  soft(rail,2.126,1.076,.955,1.104,2.147,.84,carbon)
  box(panel,2.126,1.182,1.36,.911,1.845,.041,enamel)
  sticker(timetable,2.126,1.561,1.387,.646,.768)
  sign(14,2.126,2.02,1.368,.84,.22)
  for(let j=0;j<3;j++)box(rail,2.126,.546+j*.155,1.397,.637,.063,.085,steel)
  light(2.127,1.009,1.415,.463,.032,.031,ice)
  pad(0,-.165,9.91,5.076);pad(0,1.72,8.41,4.57,ice,.58,.008)
 }

 function vent(){
  box(panel,0,.719,0,1.41,1.43,2.541,steel)
  for(let s of S){
   tube(rail,0,2.185,.511*s,.388,1.991,iron)
   for(let j=0;j<4;j++)tube(rail,0,1.742+.35*j,.511*s,.422,.096,carbon)
   tube(rail,0,3.158,.511*s,.51,.192,iron)
   box(rail,.581*s,1.323,.001,.186,2.512,2.144,carbon)
   light(.583*s,2.41,.001,.212,.092,2.181,amber,1.49)
  }
  grate(0,.902,1.288,1.133,.781)
  pad(0,0,3.5,4)
 }
 function charge(){
  soft(panel,0,1.281,0,2.308,2.579,1.628,enamel)
  sign(kind===2?28:27,0,2.111,.817,2.063,.456)
  for(let s of S){
   const x=s*.518
   box(rail,x,1.125,.838,.828,1.364,.174,carbon)
   if(kind===2){
    cross(x,1.369,.968,.594)
    grate(x,.729,.954,.652,.413)
   }else{
    box(bulb,x,1.393,.931,.567,.425,.049,ice)
    box(rail,x,.817,.938,.689,.434,.166,steel)
    let prev=[x,.819,1.017]
    for(let j=1;j<=9;j++){
     const pt=[x+s*.53*j/9,.819+.482*j/9-.701*Math.sin(P*j/9),1.021+.219*Math.sin(P*j/9)]
     rod(prev,pt,.034,ink);prev=pt
    }
   }
  }
  grate(0,1.283,-.876,1.76,1.117,carbon)
  box(rail,0,2.682,0,2.381,.213,1.782,iron)
  light(0,2.57,.862,2.241,.063,.082,lit)
  pad(0,0,4.2,3.74)
 }
 function table(x,z,j,parasol=true){
  tube(rail,x,.054,z,.378,.11,carbon,12)
  tube(rail,x,.427,z,.076,.85,brass,9)
  tube(rail,x,.852,z,.613,.091,iron,16)
  tube(plank,x,.905,z,.595,.034,tile,16)
  for(const s of S){
   const X=x+s*.879
   tube(rail,X,.25,z,.06,.49,iron)
   tube(paint,X,.514,z,.289,.125,j%2?enamel:carbon)
   tube(rail,X,.069,z,.261,.139,carbon)
   mug(x+s*.316,.918,z+.101,.7<rnd()?white:amber)
  }
  pad(x,z,3.8,2.31)
  if(!parasol)return
  tube(rail,x,1.772,z,.042,1.79,iron)
  tube(paint,x,2.391,z,1.468,.459,j%2?enamel:brass,10,.094)
  tube(rail,x,2.106,z,1.471,.139,carbon,10)
  for(let k=0;k<10;k++)rod([x,2.62,z],[x+1.465*Math.cos(k*U/10),2.173,z+1.465*Math.sin(k*U/10)],.021,tile)
  tube(bulb,x,1.988,z,.233,.138,amber)
 }
 function rack(n){
  for(let s of S){
   box(rail,s*4.59,1.702,0,.167,3.44,3.39,iron)
   light(s*4.59,3.136,0,.182,.069,3.421,lit,1.21)
  }
  box(panel,0,3.384,0,9.653,.216,3.65,steel)
  sign(n,0,3.32,1.843,2.653,.447)
  box(rail,0,1.633,-1.551,9.211,3.261,.118,carbon)
  for(let k=-3;k<=3;k++){
   let X=k*1.23
   if(kind===4||kind===2||kind===5){
    const high=Math.floor(1+2.98*rnd())
    for(let l=0;l<high;l++)caseBox(X,.484+l*.964,.354,1.151,.922,1.64,l%2?enamel:steel)
   }else{
    box(panel,X,1.322,.133,1.216,2.636,1.83,steel)
    if(k%2)sticker(k>0?lith:promo,X,1.334,1.068,1.064,2.109)
    else{
     grate(X,.732,1.062,.97,.903)
     box(rail,X,1.857,1.062,.958,1.16,.154,enamel)
     sign(k===0?23:6,X,2.081,1.155,.9,.227)
     light(X,1.524,1.147,.714,.116,.061,lit)
    }
   }
  }
  light(0,3.201,1.287,8.901,.046,.107,snow,1.78)
  pad(0,.292,13,6.57)
 }
 function barrier(x,z,s){
  local(x,0,z,0,()=>{
   for(let m of S){
    const X=m*3.848
    tube(rail,X,.662,0,.081,1.314,steel)
    tube(bulb,X,1.33,0,.09,.156,snow,8)
    for(let k=-1;k<=1;k++)box(paint,X,.41+.226*k,0,.19,.094,.16,amber)
   }
   for(let k=0;k<3;k++)box(rail,0,.401+k*.369,0,7.769,.057,.099,iron)
   for(let j=-2;j<=2;j++){
    if(kind===0||kind===1||kind===3){
     const X=j*1.412
     box(panel,X,.316,0,1.295,.621,.863,carbon)
     for(let a=0;a<13;a++){
      const l=rnd()*1.042-.524
      rod([X+l,.565,.023],[X+l+.34*rnd()-.17,.691+.51*rnd(),rnd()*.556-.259],.077,a%2?0x37705a:0x1f5035,paint,4)
     }
    }else caseBox(j*1.366,.414,.537,1.32,.816,.788,j%2?copper:steel)
   }
   box(rail,0,1.169,.124,2.314,.515,.077,ink)
   sign(25,0,1.162,.171,2.241,.454)
   for(let k of S)light(k*2.39,.991,.098,2.301,.044,.057,lit,1.182)
   pad(0,.362,11.02,2.533)
  })
 }
 flag(-8.882,27.131,.041);flag(8.746,26.715,-.04)
 local(-12.85,0,26.6,0,counter);local(12.93,0,26.13,0,transit)
 local(-17.536,0,26.535,0,vent);local(19.105,0,26.356,0,charge)
 for(let s of S){
  const x=s<0?-26.4:27.41
  if(kind===1||kind===3||kind===0&&s<0){
   for(let j=-1;j<=1;j++)table(x+j*3.196,26.447,j+1)
  }else local(x,0,26.54,0,()=>rack(s===1?22:24))
  if(s===1)local(34.85,0,26.46,0,vent)
  else local(-33.92,0,26.46,0,charge)
  barrier(s*30.14,35.48,s)
 }
 // Strings are suspended over the side pitches, never over the apron.
 if(kind===0||kind===1||kind===3){
  for(let s of S){
   const x=s<0?-26.4:27.41
   for(let sign of S)tube(rail,x+sign*4.938,2.095,25.51,.048,4.186,iron,7)
   let prev=null
   for(let j=0;j<=12;j++){
    const X=x-4.938+j*.823,Y=4.194-Math.sin(P*j/12)*.602,Z=25.51
    if(prev)rod(prev,[X,Y,Z],.018,carbon)
    if(j%2)lantern(X,Y-.367,Z,Y)
    prev=[X,Y,Z]
   }
  }
 }
 const meshes=[],total=[...shells.entries()].reduce((v,[,b])=>v+b.index.length/3,0)
 for(let [mat,b] of shells){
  const g=own(new T.BufferGeometry())
  for(let key of ['position','normal','color','uv'])g.setAttribute(key,new T.Float32BufferAttribute(b[key],key==='uv'?2:3))
  g.setIndex(b.index);g.computeBoundingSphere()
  let mesh=new T.Mesh(g,mat);mesh.name=place+' / '+mat.name
  mesh.castShadow=!mat.isMeshBasicMaterial&&!mat.transparent;mesh.receiveShadow=!mat.isMeshBasicMaterial
  meshes.push(mesh);group.add(mesh)
 }
 for(let g of geos.values())g.dispose()
 shells.clear();geos.clear()
 const mist=own(new T.SpriteMaterial({map:shade.map,color:0xdce2e1,transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false}))
 const sprites=Array.from({length:kind===0||kind===1?13:8},(_,n)=>{
  const o=new T.Sprite(mist)
  o.name='Vapour '+n;fx.add(o);return o
 })
 function step(t){
  for(let j=0;j<sprites.length;j++){
   const o=sprites[j],pot=j>=8,u=(t*(pot?.38:.21)+j*(pot?.2:.125))%1
   const size=(.063+u)*(pot?.63:2.45)*Math.sin(Math.PI*u)**.69
   o.position.set((pot?-14.45:-17.53)+u*u*.76+.141*Math.sin(t*2.1+j),pot?(kind===0?2.063:1.764)+u*.91:3.28+u*3.29,pot?27.78:26.97+.323*Math.sin(j+t))
   o.scale.set(size,size*1.64,1)
  }
 }
 function dispose(){
  group.removeFromParent();group.clear();fx.clear()
  for(let v of resource)v.dispose()
  resource.clear()
 }
 group.userData={place,business,triangles:total,parts:count,service,arrivalCode:code}
 return {root:group,fx,step,dispose,ready:Promise.all(loads),pieces:count,triangles:total,meshes}
}
function street29(r){
 const plots=route28.map(([x,z],i)=>({x:x*112,z:z*112,i})),pool=new Map()
 const warm=new T.PointLight(0xffb563,0,11),blue=new T.PointLight(0x87ebff,0,12)
 r.sc.add(warm,blue)
 function hit(x,y,z,rx=.3,rz=rx,h=1.8){
  if(y>4.71||y+h<=0)return false
  for(let p of plots){
   const X=x-p.x,Z=z-p.z
   if(Math.abs(X)>36+rx||Math.abs(Z-31)>8+rz)continue
   for(let [a,b,w,d,top,base] of clearances29){
    if(y<top&&y+h>base&&Math.abs(X-a)<w*.5+rx&&Math.abs(Z-b)<d*.5+rz)return true
   }
  }
  return false
 }
 const blocked=(x,z,pad=.3)=>hit(x,.01,z,pad,pad,1.84)
 function step(dt){
  const pos=r.foot||r.d,t=r.time
  let nearest=null,best=Infinity
  for(let p of plots){
   const d=Math.hypot(p.x-pos.x,p.z+28-pos.z,r.foot?0:r.d.y)
   let set=pool.get(p.i)
   if(!set&&d<109){
    set=streetKit29(p.i);set.root.position.set(p.x,0,p.z)
    r.sc.add(set.root);pool.set(p.i,set)
   }
   if(set&&d>133){
    set.dispose();pool.delete(p.i);set=null
   }
   if(!set)continue
   set.step(t)
   if(d<best){nearest=p;best=d}
  }
  if(nearest){
   warm.position.set(nearest.x-12.82,2.236,nearest.z+28.287)
   blue.position.set(nearest.x+12.893,2.372,nearest.z+28.272)
   warm.intensity=24.3+.549*Math.sin(t*8.51)
   blue.intensity=22.57+.6*Math.sin(t*4.41)
  }else warm.intensity=blue.intensity=0
 }
 function dispose(){
  warm.removeFromParent();blue.removeFromParent()
  for(let kit of pool.values())kit.dispose()
  pool.clear()
 }
 return {step,blocked,hit,dispose,get active(){return pool.size}}
}
