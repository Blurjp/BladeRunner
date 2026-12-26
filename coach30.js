// Four linked elevated coaches. Metres, +Y up. Train motion is relative to the cabin.
// Geometry and materials are shared by all cars, including moving door leaves.
function coach30(r){
 const root=new T.Group(),P=Math.PI,H=P/2,S=[-1,1],own=new Set(),keep=x=>(own.add(x),x)
 root.name='South Port / S series / 204';r.sc.add(root)
 const point=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 let seed=0x19728128
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const paint=keep(new T.MeshStandardMaterial({vertexColors:true,metalness:.36,roughness:.38}))
 const vinyl=keep(new T.MeshStandardMaterial({vertexColors:true,metalness:.08,roughness:.63}))
 const lit=keep(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 const card=keep(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.138,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
 const black=0x0d171b,rubber=0x1e2527,steel=0x739293,nickel=0xb7c1af,brass=0xd0985b,teal=0x226169,petrol=0x123941,ivory=0xd3c7a4
 const cyan=0x57e9ff,orange=0xff9238,hot=0xff4c23,warm=0xffdea7,snow=0xdffbff
 paint.name='Marine enamel and fittings';vinyl.name='Vinyl and rubber';lit.name='Recessed luminaires';card.name='Laminated windows'
 function surface(w,h,draw){
  const el=document.createElement('canvas');el.width=w;el.height=h
  const ctx=el.getContext('2d');draw(ctx,w,h)
  const tex=keep(new T.CanvasTexture(el));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
 }
 function noise(c,n,w,h){
  for(let j=0;j<n;j++){
   c.fillStyle=rand()<.54?'#080c1255':'#d9eeff33';c.fillRect(rand()*w,rand()*h,rand()*2+.5,.55+rand())
  }
 }
 const deckMap=surface(512,2048,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,w,0)
  for(const [x,v] of [[0,'#070f12'],[.17,'#16242a'],[.24,'#485354'],[.31,'#354749'],[.5,'#6a7370'],[.69,'#354749'],[.76,'#455858'],[.83,'#15272b'],[1,'#070f12']])g.addColorStop(x,v)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<32;i++){
   c.fillStyle=i%2?'#05091216':'#4d6d7816';c.fillRect(64,i*64,w-128,64)
   c.fillStyle='#071012aa';c.fillRect(0,i*64,w,1)
   c.fillStyle='#eaf2d555';c.fillRect(0,i*64+1,w,1)
   for(let j=0;j<8;j++){
    c.fillStyle='#081c20ae';c.fillRect(j*64+(i%2)*32,i*64,1.5,64)
   }
  }
  for(const s of S){
   c.save();c.translate(w/2,h/2);c.scale(s,1)
   c.fillStyle='#e9be67';c.fillRect(129,-h/2,2,h);c.fillRect(140,-h/2,5,h)
   for(let z=-h/2;z<h/2;z+=48){c.fillStyle='#a7c9c1';c.fillRect(133,z,4,22)}
   c.fillStyle='#081618';c.fillRect(151,-175,111,350)
   c.fillStyle='#91522b';c.fillRect(155,-173,1,346)
   for(let z=-162;z<=162;z+=9)for(let x=166;x<256;x+=9){
    c.fillStyle=(x>228&&s===1)?'#e4a339':'#475955';c.fillRect(x,z-2,4,4)
   }
   c.restore()
  }
  for(let i=0;i<6000;i++){
   c.fillStyle=i%2?'#ffd7a619':'#02060b1c';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*17)
  }
  noise(c,79000,w,h)
 })
 const deck=keep(new T.MeshStandardMaterial({map:deckMap,metalness:.3,roughness:.29}))
 deck.name='Scuffed non-slip rubber'
 // Eight destination strips and four numbered car cards in one sheet.
 const labels=surface(1024,1024,(c,w,h)=>{
  c.fillStyle='#09171b';c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++){
   const x=i%2*512,y=Math.floor(i/2)*256
   c.fillStyle=['#8b3e2b','#176169','#235978','#ab6335'][i];c.fillRect(x+6,y+6,500,244)
   c.fillStyle='#ffe9bf';c.font='bold 145px sans-serif';c.fillText('0'+(i+1),x+27,y+177)
   c.fillStyle='#fff3cf';c.fillRect(x+248,y+42,2,174)
   c.font='bold 34px sans-serif';c.fillText('SOUTH',x+274,y+101);c.fillText('PORT',x+274,y+145)
   c.font='23px monospace';c.fillText('S-204 / '+(i+1),x+274,y+189)
  }
  c.fillStyle='#0d2529';c.fillRect(4,516,1016,248)
  c.strokeStyle='#50c5c2';c.lineWidth=12;c.beginPath();c.moveTo(85,646);c.lineTo(949,646);c.stroke()
  c.fillStyle='#f4d7a1';c.font='bold 30px sans-serif';c.fillText('SOUTH PORT    /    ELEVATED SERVICE',45,578)
  for(let i=0;i<3;i++){
   const x=175+i*338;c.fillStyle='#ffd487';c.beginPath();c.arc(x,646,24,0,P*2);c.fill()
   c.fillStyle='#103537';c.beginPath();c.arc(x,646,13,0,P*2);c.fill()
   c.textAlign='center';c.fillStyle='#fff0d5';c.font='bold 31px sans-serif'
   c.fillText(['Sump Junction','Cinder Loop','Meridian Rail'][i],x,721)
  }
  c.textAlign='left';c.fillStyle='#eac173';c.fillRect(4,774,w-8,115)
  c.fillStyle='#1e1c1a';c.font='bold 58px sans-serif';c.fillText('KEEP CLEAR OF DOORS',113,853)
  c.fillStyle='#def5f4';c.font='bold 54px sans-serif';c.fillText('PRIORITY   /   SEATING',136,981)
  noise(c,26000,w,h)
 })
 const signs=keep(new T.MeshBasicMaterial({map:labels}));signs.name='Wayfinding'
 let panelCtx,lastPanel=''
 const panel=keep(new T.MeshBasicMaterial({map:surface(1024,128,c=>panelCtx=c)}));panel.name='Route status'
 function route(from,to,open,speed){
  const c=panelCtx,km=Math.round(Math.abs(speed)*3.6),at=open>.16
  const key=from+'/'+to+'/'+at+'/'+km
  if(lastPanel===key)return
  lastPanel=key
  c.fillStyle='#051316';c.fillRect(0,0,1024,128)
  c.fillStyle=at?'#64fbdb':'#ffd690';c.font='bold 36px monospace';c.fillText(at?'AT':'NEXT',20,78)
  c.fillRect(126,27,3,74)
  c.fillStyle='#ffd295';c.font='bold 66px sans-serif';c.fillText((at?from:to).toUpperCase(),157,87,638)
  c.fillStyle='#8feeea';c.font='bold 33px monospace'
  c.fillText(at?'DOORS OPEN':km+' KM/H',820,77,184)
  for(let j=1;j<128;j+=4){c.fillStyle='#01090e48';c.fillRect(0,j,1024,1)}
  panel.map.needsUpdate=true
 }
 const unit=keep(new T.BoxGeometry()),flat=keep(new T.PlaneGeometry()),cyl=keep(new T.CylinderGeometry(1,1,1,9))
 let batch
 function stamp(g,mat,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,uv=null,lum=1){
  if(!batch.has(mat))batch.set(mat,{v:[],n:[],c:[],t:[],ix:[]})
  const b=batch.get(mat),base=b.v.length/3,m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  m.scale(point(w,h,d));m.setPosition(x,y,z)
  const a=g.attributes,N=new T.Matrix3().getNormalMatrix(m),v=point(),tint=new T.Color(col).multiplyScalar(lum)
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i).applyMatrix4(m);b.v.push(v.x,v.y,v.z)
   v.fromBufferAttribute(a.normal,i).applyNormalMatrix(N);b.n.push(v.x,v.y,v.z)
   b.c.push(tint.r,tint.g,tint.b)
   const u=a.uv.getX(i),v0=a.uv.getY(i)
   if(uv)b.t.push(uv[0]+u*uv[2],1-uv[1]-(1-v0)*uv[3]);else b.t.push(u,v0)
  }
  for(let i of g.index.array)b.ix.push(i+base)
 }
 function model(name,build){
  const node=new T.Group();node.name=name;batch=new Map();build()
  for(const [mat,b] of batch){
   const g=keep(new T.BufferGeometry())
   for(const [k,v,n] of [['position',b.v,3],['normal',b.n,3],['uv',b.t,2],['color',b.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
   g.setIndex(b.ix);g.computeBoundingBox();g.computeBoundingSphere()
   const mesh=new T.Mesh(g,mat);mesh.name=name+' / '+mat.name
   mesh.receiveShadow=mat===paint||mat===deck||mat===vinyl;node.add(mesh)
  }
  return node
 }
 function box(col,x,y,z,w,h,d,rz=0,mat=paint,rx=0){stamp(unit,mat,col,x,y,z,w,h,d,rx,0,rz)}
 function bulb(col,x,y,z,w,h,d,lum=1.6){stamp(unit,lit,col,x,y,z,w,h,d,0,0,0,null,lum)}
 function pipe(col,x,y,z,r,h,rx=0,rz=0){stamp(cyl,paint,col,x,y,z,r,h,r,rx,0,rz)}
 function label(x,y,z,w,h,yaw,uv,mat=signs){stamp(flat,mat,snow,x,y,z,w,h,1,0,yaw,0,uv)}
 function glass(x,y,z,w,h,yaw){stamp(flat,card,0x5a9fa7,x,y,z,w,h,1,0,yaw)}

 // Continuous aisle, recessed LED ribs and a suspended light trough.
 const body=model('Coach / common fittings',()=>{
  box(black,0,-.166,0,3.68,.326,13.7)
  stamp(flat,deck,snow,0,0,0,3.68,13.7,1,-H)
  box(petrol,0,2.745,0,2.72,.18,13.62)
  box(black,0,2.64,0,1.28,.047,13.46)
  box(steel,0,2.626,0,.406,.06,13.5)
  for(let i=-5;i<=5;i++){
   box(teal,0,2.595,i*1.2,.388,.037,1.166)
   for(let j=-3;j<=3;j++)box(black,j*.048,2.571,i*1.2,.031,.012,1)
  }
  for(const s of S){
   box(petrol,s*1.486,2.535,0,.778,.203,13.61,-s*.505)
   box(steel,s*1.149,2.59,0,.271,.09,13.48,-s*.33)
   box(petrol,s*.876,2.615,0,.42,.126,13.48)
   box(nickel,s*.533,2.586,0,.052,.065,13.51)
   box(black,s*.39,2.582,0,.24,.05,13.45)
   box(brass,s*.257,2.574,0,.035,.049,13.45)
   box(steel,s*.652,2.607,0,.032,.054,13.52)
   bulb(orange,s*.635,2.565,0,.022,.016,13.45,2.2)
   box(black,s*1.266,2.435,0,.16,.08,13.5,s*-.41)
   for(let k=-4;k<=4;k++){
    const z=k*1.46
    box(black,s*.39,2.543,z,.235,.055,.128)
    bulb(k===0?snow:warm,s*.39,2.545,z,.18,.028,1.319,3.1)
    bulb(k===0?cyan:snow,s*1.259,2.39,z,.09,.029,1.344,2.2)
    box(black,s*.878,2.54,z,.29,.035,.051)
    box(brass,s*.85,2.517,z,.085,.015,.022)
   }
   box(black,s*1.727,2.352,0,.232,.32,13.48)
   box(teal,s*1.585,2.438,0,.119,.12,13.47,-s*.32)
   box(brass,s*1.575,2.278,0,.084,.021,13.44)
   box(black,s*1.619,2.21,0,.093,.14,2.62)
   box(black,s*1.856,2.339,0,.076,.365,2.622)
   box(teal,s*1.549,2.521,0,.654,.125,13.514,-s*.595)
   box(black,s*.718,2.855,0,.88,.165,8.12)
   for(let j=0;j<32;j++)box(steel,s*.736,2.951,j*.241-3.753,.793,.064,.114)
   box(petrol,s*1.643,-.181,0,.319,.394,13.545)
   box(black,s*.675,-.506,0,1.096,.531,5.643)
   for(let k of S){
    const m=k*4.51
    box(rubber,s*.597,-.494,m,1.086,.309,2.712)
    box(steel,s*1.055,-.611,m,.174,.17,2.423)
    for(let n of S){
     const z=m+n*.918
     pipe(black,s*.416,-.726,z,.066,.832,0,H)
     pipe(steel,s*.85,-.726,z,.33,.163,0,H)
     pipe(black,s*.85,-.726,z,.271,.181,0,H)
     pipe(nickel,s*.85,-.726,z,.084,.337,0,H)
    }
    box(black,s*1.834,1.525,k*4.05,.105,1.096,.13)
    box(nickel,s*1.875,.659,k*4,.042,.246,5.534)
    box(black,s*1.88,.847,k*4,.021,.059,5.526)
    bulb(cyan,s*1.893,.861,k*4,.014,.023,5.53,2.3)
    box(brass,s*1.873,.326,k*4,.02,.041,5.562)
    box(teal,s*1.851,1.542,k*6.652,.088,1.95,.222)
    for(let n=0;n<14;n++)box(black,s*1.876,.191,k*(4.78+n*.111),.019,.152,.061)
   }
   box(rubber,s*1.413,2.326,0,.171,.312,2.575)
   label(s*1.319,2.326,0,2.39,.265,-s*H,null,panel)
   for(const k of S){
    const z=3.99*k
    // A split skin leaves an actual opening for the glass.
    box(petrol,s*1.784,.463,z,.169,.936,5.57)
    box(nickel,s*1.774,2.177,z,.192,.171,5.574)
    box(black,s*1.729,2.082,z,.196,.064,5.57)
    box(black,s*1.736,.959,z,.175,.083,5.57)
    box(black,s*1.761,1.454,1.562*k,.18,1.354,.706)
    box(petrol,s*1.66,1.462,1.564*k,.061,1.429,.619)
    box(black,s*1.768,1.501,6.49*k,.176,1.233,.602)
    box(teal,s*1.663,1.501,6.49*k,.071,1.24,.589)
    box(brass,s*1.605,1.524,1.724*k,.056,1.494,.019)
    box(steel,s*1.625,1.526,1.459*k,.036,1.437,.041)
    box(rubber,s*1.569,1.419,1.57*k,.135,.24,.142)
    bulb(k===1?cyan:orange,s*1.495,1.445,1.57*k,.022,.102,.091)
    box(steel,s*1.489,1.33,1.57*k,.026,.026,.08)
    box(black,s*1.675,1.523,4.05*k,.148,1.078,.088)
    box(brass,s*1.586,1.523,4.05*k,.034,1.093,.023)
    glass(s*1.749,1.525,4.053*k,4.282,1.06,-s*H)
    box(teal,s*1.528,2.275,z,.144,.365,5.226,-s*.21)
    box(black,s*1.448,2.29,z,.06,.276,4.983)
    label(s*1.41,2.29,z,1.07,.251,-s*H,[0,.5,1,.25])
    for(const a of S){
     for(let j=0;j<10;j++){
      box(steel,s*1.403,2.286,z+a*(.77+j*.157),.036,.156,.062,-s*.1)
     }
     box(nickel,s*1.527,1.512,z+a*2.115,.084,1.2,.059)
     box(brass,s*1.481,1.514,z+a*2.115,.019,1.172,.016)
    }
    for(const y of [.989,2.063]){
     box(steel,s*1.618,y,k*4.05,.193,.038,4.408)
     bulb(orange,s*1.52,y+.015,k*4.05,.016,.014,4.351,1.3)
    }
    // Seat rails, backs and contrasting head pads. The seat fronts pitch upward.
    box(black,s*1.395,.297,z,.51,.206,4.391)
    box(teal,s*1.387,.191,z,.49,.153,4.386)
    box(nickel,s*1.113,.32,z,.06,.111,4.35)
    bulb(orange,s*1.136,.18,z,.03,.023,4.224,1.42)
    for(let j=0;j<7;j++){
     const pos=k*(2.05+j*.612),cover=j===0?0xb27037:0x803329,roll=j===0?0xc88b43:0xa9482e
     box(black,s*1.591,.719,pos,.129,.709,.606,-s*.14,vinyl)
     box(cover,s*1.54,.707,pos,.14,.517,.551,-s*.144,vinyl)
     box(roll,s*1.571,.987,pos,.143,.124,.537,-s*.14,vinyl)
     box(black,s*1.37,.379,pos,.585,.073,.592,0,vinyl)
     box(cover,s*1.36,.427,pos,.556,.086,.572,-s*.037,vinyl)
     box(roll,s*1.095,.423,pos,.073,.084,.542,-s*.053,vinyl)
     box(cover,s*1.065,.412,pos,.03,.047,.535,s*.52,vinyl)
     for(let a of S){
      box(roll,s*1.455,.692,pos+a*.267,.033,.408,.031,-s*.149,vinyl)
      box(brass,s*1.087,.321,pos+a*.192,.02,.016,.021)
     }
    }
    // Divider stanchions and grab rails. The hand straps do not enter the aisle.
    for(const a of S){
     const end=z+a*2.29
     pipe(nickel,s*1.077,1.097,end,.025,2.136)
     pipe(brass,s*1.077,.974,end,.029,.84)
     pipe(black,s*1.077,.107,end,.049,.206)
     pipe(steel,s*1.338,.605,end,.032,.547,0,H)
     box(black,s*1.37,.44,end,.597,.199,.075)
     box(petrol,s*1.349,.481,end,.55,.146,.078)
     pipe(black,s*1.077,2.112,end,.055,.131)
    }
    pipe(steel,s*1.077,2.13,z,.031,4.816,H)
    for(let j=0;j<5;j++){
     const u=k*(2.26+j*.847)
     pipe(black,s*1.077,2.13,u,.052,.101,H)
     box(brass,s*1.078,2.017,u,.034,.187,.042)
     for(const a of S)box(orange,s*1.077,1.894,u+a*.05,.038,.13,.029,0,vinyl,a*-.719)
     pipe(ivory,s*1.077,1.851,u,.019,.197,H)
    }
    box(black,s*1.734,1.102,k*1.181,.302,2.22,.11)
    box(brass,s*1.569,1.102,k*1.181,.04,2.213,.092)
    bulb(s>0?cyan:orange,s*1.546,1.152,k*1.181,.015,1.943,.024)
   }
   box(steel,s*1.627,.003,0,.378,.006,2.331)
   for(let j=0;j<6;j++)box(black,s*(1.491+j*.052),.008,0,.012,.007,2.25)
   bulb(s>0?orange:cyan,s*1.404,.009,0,.019,.009,2.218)
   for(let n=0;n<17;n++)box(s>0?0xe8ae51:steel,s*1.318,.008,n*.127-1.02,.094,.01,.028,0,vinyl)
  }
 })
 // A matched pair of sliding door leaves, facing the appropriate side.
 function leaf(s,k){
  return model((s>0?'Platform':'Track')+' door / '+(k>0?'right':'left'),()=>{
   const x=s*1.78
   box(petrol,x,.418,0,.092,.828,1.194)
   box(teal,x,2.02,0,.092,.31,1.194)
   for(const a of S){
    box(teal,x,1.331,a*.521,.092,1.116,.151)
    box(black,x-s*.03,1.341,a*.455,.058,1.067,.06)
   }
   for(const y of [.81,1.874]){
    box(black,x-s*.04,y,0,.049,.064,.963)
    box(nickel,x-s*.069,y,0,.015,.016,.905)
   }
   glass(x,1.345,0,.904,1.026,-s*H)
   box(black,x-s*.027,1.09,-k*.58,.102,2.155,.045)
   box(brass,x-s*.047,1.09,-k*.542,.038,2.166,.024)
   box(steel,x-s*.061,.18,0,.033,.238,1.041)
   box(black,x-s*.059,.58,0,.031,.322,.934)
   label(x-s*.076,.573,0,.81,.1,-s*H,[0,.75,1,.125])
   bulb(s>0?cyan:orange,x-s*.047,2.06,0,.018,.035,.978)
  })
 }

 const portals=model('Flexible gangway',()=>{
  box(black,0,2.5,0,3.57,.457,1.06)
  box(rubber,0,-.096,0,2.21,.184,.79)
  box(steel,0,.001,0,1.679,.006,.734)
  for(let i=-8;i<=8;i++)box(black,0,.004,i*.042,1.58,.003,.013)
  for(const s of S){
   box(petrol,s*1.298,1.143,0,.863,2.283,1.05)
   box(black,s*.921,1.114,0,.187,2.237,.987)
   for(let i=-5;i<=5;i++){
    box(i%2?steel:rubber,s*.87,1.124,i*.084,.099,2.251,.033)
    if(s===1)box(i%2?steel:rubber,0,2.226,i*.084,1.78,.128,.033)
   }
   pipe(nickel,s*.812,1.12,0,.023,.941,H)
   for(const d of S){
    const z=d*.536
    box(black,s*.929,1.076,z,.251,2.181,.127)
    box(brass,s*.841,1.079,z,.04,2.163,.147)
    bulb(cyan,s*.89,1.132,d*.609,.025,1.954,.019,1.9)
    box(steel,s*1.295,1.116,z,.454,2.169,.082)
    box(teal,s*1.293,1.119,d*.584,.417,2.128,.041)
    box(black,s*1.291,.47,d*.598,.358,.787,.039)
    for(let j=0;j<12;j++)box(steel,s*1.293,.195+.046*j,d*.63,.281,.014,.039)
    box(black,s*1.298,1.673,d*.6,.386,.221,.066)
    box(black,s*1.302,1.341,d*.615,.218,.182,.047)
    bulb(hot,s*1.301,1.326,d*.643,.046,.062,.018)
    box(brass,s*1.304,1.247,d*.627,.166,.023,.032)
   }
   box(teal,0,2.421,s*.542,2.276,.538,.156)
   box(black,0,2.335,s*.636,2.112,.322,.092)
   label(0,2.335,s*.685,1.976,.252,s>0?0:P,null,panel)
   bulb(orange,0,2.137,s*.608,1.637,.031,.091)
   box(brass,0,.007,s*.359,1.587,.006,.043)
  }
 })
 const end=model('Observation screen',()=>{
  box(petrol,0,.408,0,3.536,.815,.24)
  box(black,0,.831,.032,3.54,.092,.25)
  box(teal,0,2.334,0,3.541,.66,.24)
  glass(0,1.442,0,3.26,1.17,0)
  for(const s of S){
   box(black,s*1.6,1.387,0,.311,1.499,.24)
   box(steel,s*.903,1.45,.005,.084,1.19,.141)
   box(brass,s*.904,1.45,.079,.026,1.18,.026)
   box(steel,s*1.31,.409,.144,.426,.661,.049)
   box(black,s*1.31,.409,.171,.379,.616,.025)
   bulb(s<0?orange:cyan,s*1.314,.566,.19,.278,.027,.039)
   pipe(steel,s*1.23,1.004,.195,.019,.414)
   bulb(hot,s*1.399,.671,-.13,.301,.086,.051)
  }
  pipe(nickel,0,1.192,.195,.024,3.145,0,H)
  box(steel,0,.803,.115,1.945,.06,.221)
  bulb(orange,0,.794,.226,1.925,.029,.01)
  box(black,0,2.288,.133,2.471,.395,.092)
  label(0,2.293,.185,2.3,.295,0,null,panel)
  label(0,.527,.123,1.412,.352,0,[0,.5,1,.25])
 })
 const doors=[],clones=[]
 for(let s of S)for(let k of S)clones.push({s,k,node:leaf(s,k)})
 for(let n=0;n<4;n++){
  const car=new T.Group();car.name='Car 0'+(n+1);car.position.z=n*14;root.add(car)
  car.add(body.clone())
  for(let {s,k,node} of clones){
   const wing=node.clone();car.add(wing);wing.position.z=k*.601
   if(s>0)doors.push({wing,k})
  }
  if(n<3){const link=portals.clone();link.position.z=7;car.add(link)}
  if(n===0||n===3){
   const cab=end.clone();cab.position.z=n===0?-6.713:6.713;cab.rotation.y=n===0?0:P;car.add(cab)
  }
  const badge=model('Coach 0'+(n+1)+' / identity',()=>{
   const uv=[n%2*.5,Math.floor(n/2)*.25,.5,.25]
   for(let s of S){
    for(let k of S){
     box(black,s*1.541,1.831,k*1.558,.06,.237,.447)
     label(s*1.506,1.831,k*1.558,.408,.204,-s*H,uv)
     if(k<0&&n===0||k>0&&n===3)continue
     label(s*1.298,1.673,k*6.364,.348,.176,k<0?0:P,uv)
    }
    label(s*1.873,1.57,1.526,.524,.262,s*H,uv)
    label(s*1.899,2.339,0,2.381,.301,s*H,null,panel)
   }
  });car.add(badge)
 }
 function step(dt,open,from,to,speed,time){
  const t=Math.min(1,Math.max(0,open))
  for(const {wing,k} of doors)wing.position.z=k*(.601+1.192*t)
  route(from,to,open,speed)
 }
 function dispose(){
  root.removeFromParent()
  for(const obj of own)obj.dispose()
  own.clear()
 }
 step(0,0,'Sump Junction','Cinder Loop',0,0)
 return {root,step,dispose,doors}
}
