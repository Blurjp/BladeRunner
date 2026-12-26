// Consequences at Tide House. All three sit beyond the walking rail.
// Local Z points towards the kitchen, where the lanterns can be seen.
function makeAfter50(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='Tide House / first watch'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=509023
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 function group(name,x=0,y=0,z=0,p=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 function mesh(p,name,geo,mat,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 const unit=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12)),
  sphere=own(new T.SphereGeometry(.5,16,11)),hoop=own(new T.TorusGeometry(.43,.07,6,23))
 const structure=own(new T.MeshStandardMaterial({roughness:.65,metalness:.21}))
 const lamp=own(new T.MeshBasicMaterial()),flash=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({color:0x6cabb6,roughness:.16,metalness:.28,
  transparent:true,opacity:.28,depthWrite:false}))
 const batches=new Map(),tmp=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0)
 let district=root
 const labelKeys=[]
 function part(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=district.id+'-'+g.id+'-'+m.id
  if(!batches.has(key))batches.set(key,{p:district,g,m,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(a?.isQuaternion)tmp.quaternion.copy(a)
  else tmp.rotation.set(a,b,r,'YXZ')
  tmp.updateMatrix()
  const color=new T.Color(c)
  if(m===lamp||m===flash)color.multiplyScalar(1.74)

  batches.get(key).items.push([tmp.matrix.clone(),color])
 }
 const slab=(c,...a)=>part(unit,structure,c,...a),light=(c,...a)=>part(unit,lamp,c,...a)
 const post=(c,x,y,z,d,h,a=0,b=0,r=0)=>part(tube,structure,c,x,y,z,d,h,d,a,b,r)
 const ring=(c,x,y,z,d,a=0,b=0)=>part(hoop,structure,c,x,y,z,d,d,d,a,b)
 const lens=(c,x,y,z,d,h,blink=false)=>part(tube,blink?flash:lamp,c,x,y,z,d,h,d)
 const pane=(...a)=>part(unit,glass,0xffffff,...a)
 function beam(c,d,x,y,z,X,Y,Z,G=tube,m=structure){
  dir.set(X-x,Y-y,Z-z)
  const h=dir.length()
  tmp.quaternion.setFromUnitVectors(up,dir.normalize())
  part(G,m,c,(X+x)/2,(Y+y)/2,(Z+z)/2,d,h,d,tmp.quaternion)
 }
 function finish(){
  for(const {p,g,m,items} of batches.values()){
   const a=own(new T.InstancedMesh(g,m,items.length))
   a.name=p.name+(m===lamp?' / lamps':m===flash?' / warning lights':m===glass?' / panes':' / structure')
   items.forEach(([matrix,tint],i)=>{a.setMatrixAt(i,matrix);a.setColorAt(i,tint)})
   a.computeBoundingSphere();p.add(a)
  }
  batches.clear()
 }
 // All signs use one atlas. UV cuts inset the edges to keep the adjacent
 // exposure out of each sign at a distance.
 const signs=new Map()
 function sign(x,y,z,w,h,top,bottom='',yaw=0,ink=0,turn=0,parent=root){
  if(!signs.has(parent))signs.set(parent,[])
  signs.get(parent).push({x,y,z,w,h,top,bottom,yaw,ink,turn})
  labelKeys.push(top)
 }
 function atlas(parent,labels){
  const labelsMat=own(new T.MeshBasicMaterial({vertexColors:true}))
  const cols=Math.min(4,labels.length),rows=Math.ceil(labels.length/cols),W=384,H=96
  const cn=typeof document==='undefined'?null:document.createElement('canvas')
  if(cn){cn.width=cols*W;cn.height=rows*H}
  const g=cn?.getContext('2d'),P=[],U=[],F=[],C=[]
  const accent=['#78dfd0','#fdbb59','#f5cec1','#101c23']
  const bg=['#112f36','#101e2a','#812f20','#e0af59']
  for(let i=0;i<labels.length;i++){
   const {x,y,z,w,h,top,bottom,yaw,ink,turn}=labels[i]
   const col=i%cols,row=i/cols|0
   if(g){
    g.save();g.translate(col*W,row*H)
    g.fillStyle=bg[ink];g.fillRect(0,0,W,H)
    g.fillStyle=accent[ink];g.fillRect(7,7,6,H-14)
    g.textAlign='left';g.textBaseline='middle'
    g.font='bold '+(bottom?42:59)+'px sans-serif'
    g.fillText(top,22,bottom?36:51,346)
    if(bottom){
     g.fillStyle=ink===3?'#572b17':'#ffefd0';g.font='bold 22px monospace';g.fillText(bottom,24,73,346)
    }
    for(let j=0;j<210;j++){
     g.fillStyle=j%2?'#0b161929':'#fee4bb14'
     g.fillRect(19+360*rand(),91*rand(),rand()*6,1.8)
    }
    g.restore()
   }
   tmp.rotation.set(turn,yaw,0,'YXZ')
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    dir.set((u-.5)*w,(v-.5)*h,0).applyQuaternion(tmp.quaternion)
    P.push(x+dir.x,y+dir.y,z+dir.z);C.push(1.09,1.09,1.09)
    U.push((col+.008+.984*u)/cols,1-(row+.975-.95*v)/rows)
   }
   const j=4*i;F.push(j,j+1,j+2,j,j+2,j+3)
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  geo.setIndex(F)
  if(g){
   const tex=own(new T.CanvasTexture(cn))
   tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;labelsMat.map=tex
  }
  mesh(parent,'Tide House / enamel lettering',geo,labelsMat)
 }

 const D=-6.9,linen=0xf1debb,wood=0x6e3a2b,honey=0xb47943,gun=0x23303a,brass=0xd49e4b
 const oval=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>part(sphere,structure,c,x,y,z,w,h,d,a,b,r)

 const navy=0x112435,green=0x2f6962
 const oil=own(new T.MeshStandardMaterial({roughness:.22,metalness:.16}))
 const slick=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>part(sphere,oil,c,x,y,z,w,h,d,a,b,r)
 const chart=(x,y,z,w,h,top,sub='',ink=0,a=0,p=district)=>sign(x,y,z,w,h,top,sub,0,ink,a,p)
 const coat=group('Court / new head count',21.6,D,-40.77)
 const watch=group('Withdraw / first watch',21.6,D,-40.77)
 const boat=group('Boat / Nine',18,-9,-39.68)
 const station=group('Harbour inspection float',21.6,D,-40.77)
 district=station
 slab(canal,0,-.397,0,3.865,.702,1.394)
 slab(ochre,0,-.518,.703,3.852,.076,.018)
 for(let i=0;i<21;i++)slab(i%3?wood:honey,(i-10)*.183,-.052,0,.179,.104,1.415)
 for(const s of sides){
  slab(steel,s*1.855,-.433,.703,.092,.677,.019)
  post(iron,s*1.804,.344,.527,.076,.756)
  post(ochre,s*1.804,.738,.527,.115,.081)
  ring(black,s*1.242,-.488,.768,.668)
  post(iron,s*1.686,-1.031,-.351,.362,1.069)
  beam(steel,.079,s*1.686,-1.019,-.351,s*1.879,-1.019,-1.016)
 }
 for(const x of [-1.422,1.417]){
  post(iron,x,1.047,-.424,.067,2.21)
  slab(iron,x,2.103,-.139,.063,.062,.683)
  post(iron,x,2.049,.152,.302,.089)
  lens(amber,x,1.935,.152,.219,.163)
 }
 function glowAt(parent,x,y,z,color,p,d){
  const l=new T.PointLight(color,p,d,1.76)
  l.position.set(x,y,z);parent.add(l);return l
 }
 const lampHouse=glowAt(station,.315,1.924,.692,0xffd591,2.01,3.96)
 // Waterproof tally board and a sprung steel clip. Pencils are offset
 // to the right so the names remain legible under the lamp.
 function sheet(x,y,z,rot,p=watch){
  const page=group('Manifest / Tide House',x,y,z,p)
  page.rotation.x=rot;district=page
  slab(wood,0,0,0,.353,.478,.03)
  slab(paper,0,0,.017,.323,.444,.011)
  chart(0,.153,.024,.303,.081,'TIDE HOUSE','BERTH    /    NAME    /    TIME',3)
  slab(steel,0,.218,.031,.127,.058,.026)
  for(let j=0;j<6;j++){
   const v=.082-j*.052
   slab(iron,0,v-.019,.025,.285,.002,.003)
   for(let k=0;k<4;k++)slab(navy,-.084+k*.034,v,.026,.042,.004,.002,0,0,.614*(rand()-.38))
   if(j<3)slab(red,.117,v,.026,.031,.006,.003,0,0,.693)
  }
  for(const u of [-.109,.081])slab(iron,u,-.047,.025,.002,.307,.003)
  return page
 }
 function pencil(x,y,z,a){
  beam(ochre,.016,x,y,z,x+.176*Math.cos(a),y+.176*Math.sin(a),z+.024)
  beam(black,.007,x,y,z,x-.021*Math.cos(a),y-.021*Math.sin(a),z-.006)
  beam(red,.015,x+.176*Math.cos(a),y+.176*Math.sin(a),z+.024,x+.19*Math.cos(a),y+.19*Math.sin(a),z+.027)
 }
 // Paper duty desk. A coat remains slung over its empty chair.
 district=watch
 for(const s of sides){
  for(const k of sides){
   slab(iron,.715*s,.444,.259*k+.116,.052,.892,.052)
   slab(iron,-.128+.227*s,.235,.209*k-.372,.035,.47,.035)
  }
  post(iron,-.128+s*.227,.796,-.584,.033,.732)
  beam(iron,.037,.718*s,.144,-.124,.718*s,.144,.371)
 }
 slab(wood,-.128,.471,-.371,.53,.063,.476)
 slab(honey,-.128,1.013,-.591,.51,.282,.058)
 slick(navy,-.211,1.069,-.569,.297,.27,.105)
 slick(iron,-.28,.881,-.523,.218,.436,.094)
 slab(honey,0,.892,.132,1.678,.088,.633)
 slab(iron,0,.857,.447,1.701,.088,.043)
 chart(-.065,.841,.472,1.059,.194,'FIRST WATCH','',1)
 slab(iron,-.065,.841,.449,1.093,.214,.028)
 slab(0x185251,.027,.94,.126,.993,.009,.559)
 for(let j=0;j<4;j++)slab(j%2?linen:paper,.306,.951+j*.014,.116,.291,.013,.418,0,.027*j)
 const list=sheet(-.087,.971,.131,-half)
 pencil(.18,-.154,.063,1.17)
 district=watch
 post(iron,-.631,.964,.108,.217,.054)
 beam(steel,.031,-.627,.98,.111,-.684,1.44,-.044)
 beam(steel,.031,-.684,1.44,-.044,-.288,1.549,.049)
 post(green,-.287,1.492,.049,.23,.133)
 lens(cream,-.287,1.425,.049,.207,.029)
 post(paper,.654,1.016,.196,.146,.16)
 post(wood,.654,1.1,.196,.132,.007)
 ring(paper,.736,1.038,.195,.106)
 post(iron,.617,1.056,-.071,.128,.236)
 post(brass,.617,1.194,-.071,.118,.046)
 const pageLight=glowAt(watch,-.264,1.365,.064,0xffbc72,.438,1.085)
 const heads=[],torsos=[]
 let writing
 // Cloth profiles describe a fitted garment rather than a stack of
 // ellipsoids. Each horizontal section can lean, cinch and fold as
 // well as change colour. The same sweep runs along the sleeves.
 const textile=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.688,metalness:.035,side:T.DoubleSide}))
 const visor=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.248,metalness:.32}))
 function cut(name,rows,fold=.015,squash=.876,material=textile){
  const V=[],C=[],F=[],N=32
  const pow=u=>Math.sign(u)*Math.pow(Math.abs(u),squash)
  for(let j=0;j<rows.length;j++){
   const [y,rx,rz,z,c,off=0]=rows[j]
   for(let i=0;i<N;i++){
    const a=tau*i/N,s=Math.sin(a),k=Math.cos(a)
    const crease=fold*(Math.sin(6*a+j*.284)+.64*Math.sin(11*a-j*.191))
    const width=1+crease,shade=1+1.52*crease
    V.push(off+rx*pow(s)*width,y+fold*.173*Math.sin(a*3+j*.56),z+rz*pow(k)*width)
    const tint=new T.Color(c).multiplyScalar(shade)
    C.push(tint.r,tint.g,tint.b)
    if(j){
     const u=(j-1)*N+i,v=(j-1)*N+(i+1)%N
     F.push(u,v,u+N,u+N,v,v+N)
    }
   }
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(V,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3))
  g.setIndex(F);g.computeVertexNormals()
  return mesh(district,name,g,material)
 }
 function inspector(s,skin,shade){
  const officer=group(s<0?'Harbour / recorder':'Harbour / witness',s*.417,0,s<0?.071:-.083,coat)
  officer.rotation.y=-s*(s<0?.26:.626)
  officer.scale.setScalar(s<0?1:.975)
  const cloth=s<0?0xd08c1e:0xc18b25,wet=s<0?0x955321:0x885825
  const edge=0x172126,tape=0xaaa987,canvas=0x283538
  district=officer
  for(const k of sides){
   const x=k*.112
   oval(navy,x,.719,0,.197,.508,.209,.072)
   oval(iron,x,.338,.026,.157,.626,.179,-.042)
   post(black,x,.205,.025,.157,.328)
   oval(black,x,.078,.089,.176,.162,.322)
   post(ochre,x,.289,.021,.162,.042)
  }
  const body=group('Inspection / slicker',0,.892,0,officer)
  torsos.push(body);district=body
  cut('Storm coat / taped yoke',[
   [-.144,.246,.167,-.019,edge],[-.128,.245,.165,-.019,navy],
   [-.125,.242,.165,-.017,wet],[-.036,.221,.148,-.018,cloth],
   [-.004,.231,.156,-.014,wet],[.011,.218,.139,-.016,cloth],
   [.057,.211,.151,-.013,cloth],[.061,.212,.154,-.013,edge],
   [.112,.205,.155,-.011,canvas],[.116,.209,.155,-.012,wet],
   [.148,.218,.157,-.011,cloth],[.186,.202,.142,-.012,wet],
   [.218,.214,.156,-.008,cloth],[.33,.219,.154,-.006,cloth],
   [.352,.223,.154,-.006,edge],[.363,.223,.154,-.006,edge],
   [.367,.223,.154,-.006,tape],[.392,.229,.157,-.006,tape],
   [.396,.229,.156,-.006,cloth],[.448,.236,.15,-.003,cloth],
   [.467,.236,.148,-.004,edge],[.513,.241,.139,-.005,canvas],
   [.539,.215,.127,-.008,canvas],[.579,.119,.099,-.007,edge],
   [.582,.021,.014,0,edge]
  ],.028,.736)
  cut('Collar / wind stop',[
   [.474,.136,.136,.007,navy],[.516,.151,.146,.01,wet],
   [.532,.158,.15,.016,cloth],[.594,.135,.126,.024,cloth],
   [.603,.137,.127,.024,edge],[.608,.116,.118,.026,black]
  ],.031)
  slab(edge,0,.25,.153,.034,.626,.024)
  slab(steel,.003,.218,.166,.004,.466,.004)
  slab(canvas,.01,.446,.171,.012,.051,.013)
  slab(black,0,.089,.153,.104,.064,.029)
  slab(stone,0,.089,.171,.047,.033,.012)
  for(const k of sides){
   // Reinforced webbing turns back over the shoulder. Snap fasteners
   // and narrow tape help to pick out the shoulders in the rain.
   const harness=group('Harbour / webbing',.134*k,.347,.142,body)
   harness.rotation.y=.328*k;harness.rotation.z=-.097*k
   district=harness
   slab(edge,0,0,0,.061,.401,.018)
   slab(tape,0,.084,.013,.033,.178,.011)
   slab(iron,0,-.037,.012,.075,.047,.018)
   for(const dx of [-.022,.022])slab(stone,dx,-.038,.026,.005,.037,.009)
   for(let i=0;i<3;i++)slab(0x535950,0,-.085-.024*i,.058,.013,.011)
   slab(edge,0,-.163,.028,.126,.093,.054)
   slab(canvas,0,-.139,.063,.129,.051,.022)
   post(steel,0,-.154,.078,.013,.009,half)
   district=body
   beam(edge,.055,k*.156,.526,.133,k*.168,.546,-.084,unit)
   slab(navy,k*.198,.029,.111,.091,.153,.063,0,k*.581)
   beam(0x574328,.006,k*.093,.114,.144,k*.067,.161,.149)
  }
  slab(iron,-.079,.43,.169,.115,.065,.014)
  chart(-.079,.43,.179,.107,.054,s<0?'H 27':'H 31','',3)
  const head=group('Inspection / hood',0,.711,.018,body)
  heads.push(head);district=head
  cut('Oilskin / six panel hood',[
   [-.207,.139,.123,-.029,wet],[-.174,.161,.146,-.026,cloth],
   [-.147,.148,.133,-.013,wet],[-.116,.138,.136,-.009,cloth],
   [-.093,.141,.144,-.002,wet],[-.049,.139,.137,0,cloth],
   [.056,.134,.149,.012,cloth],[.098,.127,.142,.013,cloth],
   [.142,.101,.103,.008,cloth],[.163,.066,.081,0,wet],[.177,.001,.004,0,cloth]
  ],.021)
  // A cut-back brow and a double gasket around a curved, tinted
  // face shield leave a slim strip of cheek above the respirator.
  cut('Face seal',[
   [-.134,.061,.024,.127,edge],[-.075,.101,.059,.119,black],
   [-.038,.107,.057,.125,shade],[-.02,.104,.057,.131,skin],
   [.023,.111,.054,.123,skin],[.083,.115,.061,.112,edge],
   [.115,.097,.054,.11,black]
  ],.002,.823)
  cut('Impact goggles',[
   [-.023,.082,.049,.138,black],[-.012,.101,.066,.142,edge],
   [.001,.112,.069,.143,0x25363a],[.005,.114,.068,.143,0x0b202a],
   [.035,.116,.069,.141,0x192832],[.061,.114,.068,.14,0x365260],
   [.065,.113,.067,.139,0x17222b],[.076,.11,.063,.138,black],
   [.09,.102,.057,.133,edge]
  ],.001,.645,visor)
  // Reflected quay strips break the black surface without exposing eyes.
  for(const k of sides){
   slab(0x708381,k*.067,.056,.201,.067,.004,.003,0,k*.299,-.033*k)
   slab(0xb4a363,k*.083,.041,.196,.011,.019,.003,0,k*.377)
   slab(edge,k*.112,.023,.125,.021,.051,.094)
   beam(iron,.018,k*.102,.009,.16,k*.136,.029,.049)
   beam(edge,.017,k*.085,-.071,.16,k*.133,-.046,.056)
   post(navy,k*.137,-.002,.019,.116,.031,0,0,half)
   post(stone,k*.156,-.002,.019,.094,.014,0,0,half)
   post(iron,k*.164,-.002,.019,.084,.012,0,0,half)
   for(let j=-2;j<=2;j++)slab(black,k*.172,j*.011,.019,.006,.005,.049)
   beam(edge,.006,k*.093,-.105,.134,k*.101,-.224,.167)
   post(black,k*.101,-.216,.169,.012,.035)
  }
  cut('Filter / lower mask',[
   [-.139,.039,.025,.14,edge],[-.118,.07,.045,.148,canvas],
   [-.075,.093,.059,.153,0x344349],[-.025,.09,.051,.155,edge],
   [.007,.028,.032,.181,navy],[.009,.017,.029,.178,black]
  ],.003,.826)
  for(const k of sides){
   post(black,k*.066,-.077,.196,.067,.024,half,k*.482)
   post(s<0?stone:0x61726e,k*.071,-.077,.209,.056,.014,half,k*.482)
   for(let j=-1;j<=1;j++)slab(iron,k*.076,-.077+j*.009,.216,.032,.004,.01,0,k*.482)
  }
  beam(edge,.009,0,-.109,.205,0,-.024,.211)
  cut('Rain peak',[
   [.078,.112,.086,.117,black],[.086,.139,.106,.113,edge],
   [.092,.14,.107,.112,wet],[.113,.128,.079,.09,cloth],
   [.132,.104,.037,.077,cloth]
  ],.006,.77)
  for(const k of sides)beam(0x674d31,.005,k*.047,.159,.022,k*.071,.11,.13)
  district=body
  for(const k of sides){
   const endX=s<0?(k<0?-.178:.17):k*.081,endY=s<0?(k<0?.182:.304):.126
   const elbow=.301*k
   const arm=(x,y,z,X,Y,Z,fore)=>{
    const delta=new T.Vector3(X-x,Y-y,Z-z),h=delta.length()
    const path=fore?[
     [0,.071,wet],[.135,.078,cloth],[.181,.072,wet],[.237,.077,cloth],
     [.326,.073,cloth],[.336,.073,edge],[.368,.073,edge],[.385,.074,tape],
     [.513,.071,tape],[.531,.071,edge],[.579,.07,edge],[.595,.065,cloth],
     [.72,.068,cloth],[.795,.059,wet],[.826,.062,cloth],[.869,.059,edge],
     [.982,.051,navy],[1,.04,black]
    ]:[
     [-.136,.006,navy],[-.075,.056,canvas],[.04,.087,canvas],[.129,.093,edge],
     [.156,.093,wet],[.277,.087,cloth],[.445,.074,cloth],[.532,.073,wet],
     [.566,.075,cloth],[.668,.073,cloth],[.77,.078,wet],[.83,.074,navy],
     [1,.072,edge],[1.092,.044,edge],[1.136,.014,edge]
    ]
    const part=cut(fore?'Rolled cuff':'Salt stain',path.map(([u,r,c])=>[u*h,r,r*.944,0,c]),.031)
    part.position.set(x,y,z);part.quaternion.setFromUnitVectors(up,delta.normalize())
   }
   arm(.204*k,.481,.012,elbow,.121,.125,false)
   arm(elbow,.121,.125,endX,endY,.324,true)
   oval(navy,elbow,.119,.125,.148,.152,.151)
   oval(edge,endX,endY,.34,.108,.082,.103)
   for(let j=0;j<4;j++)oval(navy,endX-k*.032,endY+.029-.019*j,.367,.073,.021,.042,0,k*.369,.156*k)
   oval(iron,endX-k*.019,endY+.031,.379,.066,.024,.031,0,k*.302,-.431*k)
  }
  if(s<0){
   const p=sheet(.002,.214,.321,-.562,body)
   writing=group('Count / moving pencil',.012,.029,.045,p)
   district=writing;pencil(0,0,0,.363)
  }else{
   slab(iron,0,.17,.359,.127,.223,.065)
   post(black,-.043,.341,.359,.018,.147)
   light(mint,0,.216,.397,.095,.046,.014)
   for(let i=0;i<3;i++)slab(steel,0,.156-.023*i,.393,.081,.007,.009)
  }
 }
 inspector(-1,0xa56644,0x361916)
 inspector(1,0xc38661,0x392019)
 district=coat
 slab(iron,-1.43,1.299,-.33,.841,.386,.073)
 chart(-1.43,1.303,-.289,.798,.331,'HARBOUR','OFFICIAL COUNT',3)


 // Nine. A compact rescue cutter with a hard chine, raised foredeck,
 // stretcher hatch and a gang of rubber fenders against the tide wall.
 district=boat
 const profile=[[-3.31,-.824],[-3.02,-1.033],[1.532,-1.036],[2.313,-.871],[2.953,-.542],[3.577,0],
  [2.953,.542],[2.313,.871],[1.532,1.036],[-3.02,1.033],[-3.31,.824]]
 const hull=new T.Shape()
 for(const [i,[x,z]] of profile.entries())i?hull.lineTo(x,-z):hull.moveTo(x,-z)
 hull.closePath()
 function course(name,y,d,c,w){
  const g=own(new T.ExtrudeGeometry(hull,{depth:d,bevelEnabled:false}))
  const m=own(new T.MeshStandardMaterial({color:c,metalness:.36,roughness:.341}))
  const o=mesh(boat,name,g,m,0,y,0)
  o.rotation.x=-half;o.scale.set(w,w,1)
 }
 course('Restored keel',-.223,.416,red,.88)
 course('Waterline',.108,.611,canal,.986)
 course('Rescue strip',.555,.199,rust,1.003)
 course('Rubber rubbing strip',.731,.113,navy,1.027)
 course('Walking deck',.839,.067,stone,1)
 for(let i=0;i<profile.length;i++){
  const [x,z]=profile[i],[u,v]=profile[(i+1)%profile.length]
  if(Math.abs(z)>1&&Math.abs(v)>1)continue
  const h=x>1?.453:.269,k=u>1?.453:.269
  beam(iron,.055,x,.903,z,x,.903+h,z)
  beam(steel,.039,x,.903+h,z,u,.903+k,v)
 }
 slab(0xb9bea9,-.475,1.408,0,4.325,1.013,1.797)
 slab(navy,.337,2.116,0,2.529,.876,1.708)
 slab(iron,.325,2.612,0,2.792,.134,1.919)
 slab(ochre,-1.786,2.019,0,1.799,.114,1.917)
 for(const s of sides){
  const z=.877*s
  for(let i=0;i<3;i++){
   const u=-.451+i*.792
   light(i===2?0xec9248:0xd7a86b,u,2.202,z,.688,.57,.034)
   slab(iron,u-.132,2.135,z+.025*s,.04,.595,.027)
  }
  slab(rust,-.409,1.137,.903*s,4.226,.324,.029)
  slab(iron,-1.648,1.548,.919*s,1.585,.512,.044)
  for(let j=0;j<4;j++)post(j%2?canal:0x172426,.004+j*.414,1.437,.902*s,.243,.087,half)
  for(const x of [-2.879,-.572,1.139]){
   ring(black,x,.782,1.057*s,.516)
   beam(wood,.021,x,.98,1.07*s,x+.062,1.26,.91*s)
  }
  ring(rust,-2.069,2.368,.684*s,.582)
  post(iron,-2.069,2.252,.684*s,.042,.592)
  for(const a of [0,half,pi,-half])slab(cream,-2.069+.247*Math.sin(a),2.368+.247*Math.cos(a),.687*s,.069,.092,.096,0,0,-a)
  light(amber,-1.738,1.936,.954*s,1.258,.042,.028)
  lens(s===1?signal:mint,1.453,2.749,.854*s,.128,.175)
 }
 chart(-1.648,1.551,.954,1.547,.469,'RESCUE   09','WEST PIER   /   ON CALL',2)
 sign(-1.648,1.551,-.954,1.547,.469,'RESCUE   09','HARBOUR SERVICE',pi,2,0,boat)
 for(const s of sides){
  light(0xffbe78,1.637,2.205,s*.388,.029,.574,.671)
  slab(iron,1.683,2.206,.389*s,.031,.535,.027,.312*s)
 }
 // Through the bridge window, a pilot watches the landing.
 oval(black,.335,2.058,.903,.333,.289,.056)
 oval(gun,.334,2.274,.906,.177,.197,.046)
 slab(iron,.362,2.352,.91,.207,.045,.048)
 pane(.345,2.203,.943,.689,.574,.037)
 slab(navy,.326,2.575,.993,1.232,.387,.084)
 chart(.326,2.582,1.043,1.171,.327,'NINE','',1)
 post(iron,.289,3.077,0,.083,.805)
 slab(iron,.29,3.224,0,1.066,.059,.071)
 lens(amber,.289,3.545,0,.155,.211,true)
 for(const x of [-.242,.817])post(steel,x,3.413,0,.025,.388)
 post(iron,-1.334,2.441,-.223,.27,.764)
 post(rust,-1.334,2.646,-.223,.277,.12)
 post(iron,-1.334,2.784,-.223,.367,.105)
 post(black,-1.334,2.843,-.223,.21,.017)
 post(iron,2.517,1.064,0,.231,.318)
 post(steel,2.517,1.219,0,.365,.072)
 for(let j=0;j<4;j++)ring(wood,2.112,.923+j*.046,.211,.365,half)
 for(const x of [-2.982,2.867]){
  const z=x<0?.53:.317
  post(iron,x,1.137,z,.105,.474)
  lens(cream,x,1.391,z,.158,.117)
 }
 const vapour=own(new T.MeshBasicMaterial({color:0xb2d4d5,transparent:true,opacity:.087,depthWrite:false}))
 const steam=own(new T.InstancedMesh(sphere,vapour,13))
 steam.name='Nine / warm exhaust';steam.frustumCulled=false
 boat.add(steam)
 const wakeMat=own(new T.MeshBasicMaterial({color:0x568b97,transparent:true,opacity:.30,depthWrite:false}))
 const wake=own(new T.InstancedMesh(sphere,wakeMat,27))
 wake.name='Nine / bow wake';wake.frustumCulled=false;boat.add(wake)
 glowAt(boat,-1.351,2.04,1.202,0xffce82,1.12,2.22)
 finish()
 for(const [parent,entries] of signs)atlas(parent,entries)
 signs.clear()
 root.userData.signs=labelKeys
 let last=null,start=0,dead=false
 function update(t=0,{verdict=null,rain=0,wind=0}={}){
  if(dead)return
  coat.visible=verdict==='court';watch.visible=verdict==='withdraw'
  station.visible=coat.visible||watch.visible
  boat.visible=verdict==='boat'
  root.visible=station.visible||boat.visible
  if(verdict!==last){last=verdict;start=t}
  if(!root.visible)return
  const gust=Math.max(0,Math.min(wind,1))
  structure.roughness=.54-.27*rain
  oil.roughness=.317-.176*rain
  if(station.visible){
   lampHouse.intensity=1.757+.079*Math.sin(8.245*t)
   const y=D+.014*Math.sin(1.884*t)
   station.position.y=watch.position.y=coat.position.y=y
   if(watch.visible){
    list.rotation.x=-half+.024*gust*Math.abs(Math.sin(4.88*t))
    pageLight.intensity=.433+.019*Math.cos(9.725*t)
   }else{
    heads[0].rotation.x=.364+.043*Math.sin(t*3.54)
    heads[0].rotation.y=.051*Math.cos(t*2.31)
    heads[1].rotation.x=.15+.087*Math.sin(t*2.543)
    heads[1].rotation.y=.21*Math.sin(t*1.23)-.222
    for(let i=0;i<2;i++)torsos[i].rotation.z=.018*Math.sin(t*1.87+i)
    writing.position.x=.028*Math.sin(t*5.819)
    writing.position.y=.016+.011*Math.sin(t*12.765)
   }
  }else{
   const approach=Math.pow(1-Math.max(0,Math.min(1,(t-start)/4.78)),2)
   boat.position.set(18-1.379*approach,-9+.034*Math.sin(t*1.81),-39.68+.213*approach)
   boat.rotation.x=(.016+gust*.016)*Math.cos(t*1.67)
   boat.rotation.z=.009*Math.sin(1.81*t)
   flash.color.setScalar(.441+1.459*Math.pow(.5+.5*Math.sin(7.6*t),6))
   for(let j=0;j<steam.count;j++){
    const u=(t*.422+j/steam.count)%1,w=.104+.486*u
    tmp.position.set(-1.334-(.381+gust*.932)*u+.04*Math.cos(j),2.84+u*1.68,-.225+.116*Math.sin(j+u))
    tmp.rotation.set(0,0,.136);tmp.scale.set(w,w*1.39,w*.812);tmp.updateMatrix()
    steam.setMatrixAt(j,tmp.matrix)
   }
   for(let j=0;j<wake.count;j++){
    const u=(t*.24+j/wake.count)%1
    tmp.position.set(3.111-u*6.953,.063+.018*Math.cos(j+t),(j%2?1:-1)*(1.131+.147*Math.cos(j+u)))
    tmp.rotation.set(0,.196*Math.sin(j),0)
    tmp.scale.set(.332+approach*.415,.018,.036+.061*Math.sin(pi*u))
    tmp.updateMatrix();wake.setMatrixAt(j,tmp.matrix)
   }
   steam.instanceMatrix.needsUpdate=wake.instanceMatrix.needsUpdate=true
  }
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent()
  for(const a of resources)a.dispose()
  resources.clear();root.clear()
 }
 update()
 return {root,update,dispose}
}
export {makeAfter50}
