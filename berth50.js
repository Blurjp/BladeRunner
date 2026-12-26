// Tide House uses the same north-facing -Z, metre-scale frame as Lower
// Street. The bridge overlaps the walk graph by 13 cm at the rail gap.
const centres50=[12.275,15.725,19.175,22.625,26.075,29.525]
const points50={
 bridge:{x:26,z:-39.47,yaw:0},walk:{x:26,z:-42.91,yaw:Math.PI/2},
 ellis:{x:26,z:-40.86,yaw:0}
}
centres50.forEach((x,i)=>{points50['flat'+(i+1)]={x,z:-48.51,yaw:0}})
// Rectangles describe the actual furniture footprint in each room.
// On alternating doors the berth and galley swap sides.
const furniture50=[
 [-1.67,-.826,-48.11,-45.87],[1.001,1.67,-46.17,-44.83],
 [.932,1.67,-48.468,-46.59],[-1.62,1.62,-50.92,-49.339]
]
function floor50(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 if(x>=25.12&&x<=26.88&&z>=-42.02&&z<=-36.9)return -6.9
 if(x<10.977||x>30.829||z> -41.98||z< -50.53)return null
 if(z>=-43.73)return -6.9
 const k=Math.floor((x-10.55)/3.45),u=(x-centres50[k])*(k%2?-1:1)
 if(z>=-44.828)return Math.abs(u)<=.516?-6.9:null
 if(Math.abs(u)>1.321)return null
 for(const [a,b,c,d] of furniture50)if(u>a-.284&&u<b+.284&&z>c-.284&&z<d+.284)return null
 return -6.9
}
function makeBerth50(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='Tide House / pontoon cabins'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=50003
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 function group(name,x=0,y=0,z=0,p=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 function mesh(p,name,geo,mat,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 const unit=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12)),
  sphere=own(new T.SphereGeometry(.5,12,8)),hoop=own(new T.TorusGeometry(.43,.07,6,23))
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
  if(m===structure&&district.userData.wash){
   // Under-shelf spill and a bounce from the domestic reading lamp.
   const edge=Math.exp(-.29*x*x-.53*(z+49.93)**2-.4*(y-1.86)**2)
   color.multiplyScalar(.82+.21*Math.max(0,y))
   color.r+=district.userData.wash.r*.42*edge
   color.g+=district.userData.wash.g*.42*edge
   color.b+=district.userData.wash.b*.42*edge
  }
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
 const items=[],spindles=[]

 // The crossing is deliberately level. Lifelines pass through hoops in
 // the posts and a brass strip marks each end of the moving water.
 district=group('Crossing / plank bridge',0,D)
 const deck=own(new T.MeshStandardMaterial({roughness:.46,metalness:.26}))
 const tread=(c,...a)=>part(unit,deck,c,...a)
 function rail(x,z,X,Z,span){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/span)
  for(let j=0;j<=n;j++){
   const f=j/n,u=x+(X-x)*f,v=z+(Z-z)*f
   post(iron,u,.528,v,.091,1.24)
   post(steel,u,.12,v,.136,.201)
   post(ochre,u,1.054,v,.12,.098)
   lens(cream,u,1.156,v,.093,.063)
  }
  for(const [y,r,c] of [[.195,.041,iron],[.578,.021,steel],[1.048,.073,ochre]])beam(c,r,x,y,z,X,y,Z)
 }
 slab(iron,26,-.201,-39.49,2.6,.256,4.06)
 for(let i=0;i<18;i++){
  const z=-37.46-(i+.5)*4.06/18
  tread([ash,stone,iron][i%3],26,-.038,z,2.589,.076,.221)
  for(const x of [24.97,27.03])post(steel,x,.004,z,.041,.012)
 }
 for(const z of [-37.539,-41.44])slab(ochre,26,.007,z,2.312,.013,.077)
 for(const x of [24.765,27.235]){
  rail(x,-37.48,x,-41.493,1.36)
  slab(dark,x,-.282,-39.49,.163,.432,4.05)
  light(mint,x,.116,-39.48,.044,.026,4.005)
  for(const z of [-37.84,-41.18]){
   post(iron,x,1.537,z,.134,3.115)
   slab(steel,x,2.933,z,.243,.346,.218)
   light(mint,x,2.939,z,.25,.198,.227)
  }
 }
 slab(canal,26,2.937,-37.832,2.44,.691,.131)
 sign(26,2.937,-37.751,2.34,.601,'TIDE HOUSE','BERTHS   01 — 06',0,1,0,district)
 sign(26,2.937,-37.914,2.34,.601,'LOWER STREET','KITCHEN    /    LIFT',pi,0,0,district)
 slab(iron,26,3.006,-41.18,2.452,.102,.101)
 // Raised pontoon deck with expansion joints, fenders and safety buoys.
 slab(iron,20.9,-.208,-42.935,20.7,.279,2.83)
 for(let j=0;j<84;j++){
  const x=10.55+(j+.5)*20.7/84
  tread(j%5===0?0x475559:j%3?ash:0x534945,x,-.036,-42.935,.242,.072,2.829)
  if(j%4===0)slab(steel,x,.004,-42.01,.045,.007,.211)
 }
 for(const [a,b] of [[10.621,24.747],[27.254,31.172]])rail(a,-41.597,b,-41.597,1.85)
 for(const x of [10.621,31.172])rail(x,-41.597,x,-44.342,1.41)
 for(const x of [11.13,15.23,20.85,24.45,27.67,30.64]){
  slab(canal,x,-.976,-41.795,.38,1.749,.347)
  ring(black,x,-.74,-41.587,1.116)
  for(const y of [-1.39,-1.57])slab(ochre,x,y,-41.598,.359,.065,.032)
 }
 for(const x of [14.201,22.89,29.88]){
  ring(rust,x,.736,-41.635,.664)
  for(let j=0;j<4;j++)slab(paper,x+.292*Math.sin(j*half),.736+.292*Math.cos(j*half),-41.636,.076,.097,.105,0,0,-j*half)
 }
 for(let i=0;i<6;i++){
  const x=centres50[i]
  slab(dark,x,-1.308,-47.625,3.433,2.299,6.55)
  for(const z of [-44.441,-50.413]){
   beam(iron,.338,x-1.678,-1.165,z,x+1.678,-1.165,z)
   slab(ochre,x,-1.31,z,3.41,.105,.139)
  }
 }
 slab(iron,20.9,3.244,-43.417,20.694,.108,2.101)
 for(let i=0;i<7;i++){
  const x=10.61+i*3.427
  slab(iron,x,3.114,-43.423,.101,.149,2.069)
  beam(steel,.059,x,2.666,-44.238,x,3.093,-43.245)
 }
 beam(steel,.096,10.526,3.263,-42.347,31.25,3.263,-42.347)
 light(amber,20.9,3.173,-42.424,20.522,.034,.049)
 // Three different setbacks retain the silhouette of the pontoons
 // opposite the south quay. Service stair windows climb the seams.
 district=group('Tide House / upper watch',0,D)
 for(let j=0;j<3;j++){
  const x=14+6.9*j,n=[3,5,2][j],z=-48.275-.31*j
  const shell=[0x23363f,0x3c4141,0x14444c][j]
  slab(shell,x,3.23+n*1.329,z,6.662,n*2.658,5.153)
  slab(iron,x,3.34+n*2.658,z,6.832,.326,5.343)
  slab(iron,x-.859,3.912+n*2.658,z,2.54,.974,2.253)
  for(let h=0;h<n;h++){
   const y=4.553+h*2.658
   slab(steel,x,y-1.167,z+2.649,6.674,.165,.739)
   for(let i=0;i<4;i++){
    const u=x-2.364+i*1.574
    slab(black,u,y,z+2.588,1.448,1.817,.157)
    const lit=rand()>.213
    if(lit)light([0x88613b,0xf79d59,0x7a948e,0x33505f][4*rand()|0],u,y,z+2.681,1.346,1.642,.037)
    for(const s of sides)slab(gun,u+s*.295,y,z+2.712,.041,1.686,.049)
    slab(iron,u,y+.297,z+2.718,1.382,.061,.068)
    if(rand()>.512)slab(ash,u,y+.497,z+2.789,1.36,.673,.058)
    else slab(gun,u+.221,y-.461,z+2.794,.543,.67,.057)
   }
   post(rust,x+3.173,y,z+2.821,.139,2.658)
   post(stone,x+3.173,y-.25,z+2.821,.195,.117)
   if(h%2===1){
    slab(iron,x-.816,y-.942,z+3.03,4.914,.123,1.063)
    for(let k=0;k<9;k++)slab(iron,x-3.126+k*.576,y-.462,z+3.463,.052,.999,.052)
    slab(steel,x-.819,y+.012,z+3.463,4.694,.077,.067)
   }
  }
  post(iron,x+1.79,4.965+n*2.658,z,.066,3.132)
  lens(signal,x+1.79,6.543+n*2.658,z,.169,.231,true)
 }
 const pennants=group('Weather / laundry tags',20.9,D+3.741,-44.27)
 district=pennants
 beam(steel,.018,-10.27,0,0,10.27,0,0)
 for(let j=0;j<24;j++){
  const x=-9.96+.862*j,h=.189+.217*rand()
  slab([rust,linen,ochre,enamel][j%4],x,-h/2,0,.304,h,.029)
  slab(steel,x,-.021,0,.054,.095,.043)
 }

 const sealedFronts=group('Six seals / belongings access',0,D),atHome=group('House lights / occupied',0,D)
 const roomTints=[0xec9e63,0x7fd1a6,0xeda759,0x7fa7cc,0xe78a51,0x93c3c0]
 const jobs=['ALTERATIONS','SEED LIBRARY','RADIO REPAIR','SHOE REPAIR','NIGHT BREAD','TIDE WATCH']
 const inventory=['Coat button','Seed envelope','Voice tape','Shoe last','Recipe card','Tide notebook']
 function bulb(c,x,y,z,diameter){part(sphere,lamp,c,x,y,z,diameter,diameter,diameter)}
 function button(c,x,y,z,d,r=0){
  post(c,x,y,z,d,.018,half)
  post(steel,x,y,z+.019,d*.51,.025,half,0,r)
 }
 function pot(x,y,z,r,c=rust){
  post(c,x,y+r*.44,z,r,r*.88)
  post(iron,x,y+r*.857,z,r*1.047,r*.09)
  post(wood,x,y+r*.92,z,r*.925,r*.052)
  for(let k=0;k<5;k++){
   const a=tau*k/5,h=r*(1.507+.51*rand()),u=x+Math.cos(a)*r*.32,v=z+Math.sin(a)*r*.32
   beam(greenLeaf,.012,x,y+r*.9,z,u,y+h,v)
   oval(k%2?0x537943:greenLeaf,u,y+h,v,.365*r,.81*r,.176*r,.15,a,.34)
  }
 }
 const greenLeaf=0x3b6447
 function mug(x,y,z,c){
  post(c,x,y+.065,z,.104,.13)
  post(wood,x,y+.131,z,.089,.006)
  ring(c,x+.053,y+.067,z,.082)
 }
 for(let k=0;k<6;k++){
  const x=centres50[k],n=k+1,s=k%2?-1:1,tint=roomTints[k],c=[rust,greenLeaf,enamel,0x26547a,honey,canal][k]
  const cabin=group('Berth 0'+n+' / '+jobs[k],x,D)
  cabin.userData.wash=new T.Color(tint)
  district=cabin
  // Floor and slim passages are real, continuous surfaces. The open
  // shutter occupies a recess above the door in both story states.
  slab(wood,0,-.095,-47.637,3.449,.19,6.575)
  for(let j=0;j<12;j++){
   const u=-1.579+j*.287
   slab(j%3?honey:wood,u,.003,-47.635,.282,.006,6.552)
  }
  slab(c,0,.01,-46.711,1.463,.012,2.823)
  for(const r of sides)for(let j=0;j<3;j++)slab(j===1?ochre:paper,0,.018,-46.711+r*(1.295-j*.046),1.455,.006,.027)
  slab(iron,0,3.125,-47.647,3.449,.204,6.592)
  slab(k%2?0x4d5458:0x604939,0,1.529,-50.825,3.426,3.065,.125)
  for(const r of sides){
   const u=r*1.692
   slab(iron,u,1.568,-47.6,.064,3.155,6.535)
   slab(k%3===0?0x615946:k%3===1?0x3e605b:0x43545e,r*1.632,1.788,-47.676,.031,2.271,6.227)
   for(let j=0;j<6;j++)slab(iron,r*1.608,1.389,-45-j*1.088,.033,2.432,.039)
   for(const h of [.141,.669,2.678])slab(c,r*1.606,h,-47.631,.046,.078,6.324)
   slab(c,r*1.28,.436,-44.35,.861,.875,.151)
   pane(r*1.28,1.61,-44.35,.736,1.5,.055)
   for(const d of [-.39,0,.39])slab(iron,r*1.28+d,1.613,-44.32,d===0?.038:.078,1.495,.128)
   for(const y of [.899,1.954,2.333])slab(iron,r*1.28,y,-44.316,.788,.048,.138)
   slab(iron,r*.856,1.21,-44.361,.087,2.428,.255)
   light(tint,r*.856,1.439,-44.216,.024,1.687,.024)
   slab(iron,r*1.659,1.217,-44.345,.089,2.426,.269)
  }
  slab(c,0,2.726,-44.342,3.434,.768,.203)
  slab(iron,0,2.716,-44.216,2.568,.509,.083)
  sign(x,D+2.718,-44.157,2.438,.434,'0'+n+'    /    '+jobs[k],'',0,k%2?0:1)
  slab(steel,0,2.392,-44.396,1.681,.119,.372)
  slab(steel,0,.011,-44.369,1.638,.019,.177)
  for(let j=0;j<4;j++)slab(dark,0,2.487+j*.128,-44.473,1.711,.052,.032)
  // Distinct external evidence of the player's decision. The red seal
  // sits on the jamb; an evacuation never silently blocks the doorway.
  district=sealedFronts
  slab(red,x+1.248,1.422,-44.208,.682,.433,.064,0,0,.054)
  sign(x+1.247,1.422,-44.157,.646,.278,'SEALED','RECOVERY ONLY',0,2,0,sealedFronts)
  for(const sx of sides)slab(red,x-.985,1.522,-44.179,.066,.677,.034,0,0,sx*.486)
  slab(iron,x+.918,2.101,-44.17,.212,.198,.128)
  bulb(signal,x+.918,2.101,-44.091,.131)
  light(red,x,2.434,-44.164,1.417,.039,.028)
  district=atHome
  light(amber,x,2.426,-44.18,1.389,.037,.047)
  light(0xf5a356,x-s*1.224,1.716,-44.505,.69,.998,.059)
  slab(wood,x+1.247,1.418,-44.195,.692,.269,.06)
  sign(x+1.247,1.418,-44.152,.66,.218,'AT HOME','',0,0,0,atHome)
  bulb(mint,x+.918,2.101,-44.134,.105)
  // A warm lamp by the bed, and two cups left on the sill.
  beam(steel,.022,x-s*1.41,2.94,-45.435,x-s*1.41,2.049,-45.435)
  lens(amber,x-s*1.41,1.989,-45.435,.199,.192)
  district=cabin
  // The bunk, locker and water point mirror on every other module.
  const bed=-1.233*s
  slab(wood,bed,.243,-46.99,.787,.477,2.204)
  slab(paper,bed,.536,-46.99,.783,.161,2.191)
  slab(c,bed,.621,-46.663,.795,.101,1.493)
  for(let j=0;j<3;j++)slab(ochre,bed,.678,-46.343-j*.196,.798,.014,.031)
  oval(linen,bed,.671,-47.781,.712,.163,.481,0,-.06*s)
  for(const z of [-47.531,-46.222]){
   slab(iron,bed,1.656,z,.372,.734,.026)
   slab(steel,-1.497*s,1.302,z,.237,.039,.066)
   slab(steel,-1.497*s,1.972,z,.237,.039,.066)
  }
  for(const y of [1.294,1.631,1.969]){
   slab(wood,bed,y,-46.875,.374,.051,1.49)
   for(let j=0;j<5;j++){
    const h=.137+rand()*.15
    slab([rust,greenLeaf,ash,ochre,canal][j],bed,y+h/2+.025,-47.444+.13*j,.252,h,.091)
    slab(linen,bed+.132*s,y+.121,-47.444+.13*j,.007,.029,.085)
   }
  }
  slab(c,1.354*s,1.021,-45.511,.566,2.035,1.245)
  slab(gun,1.057*s,1.031,-45.511,.036,1.974,.027)
  for(const z of [-45.419,-45.603])post(steel,1.027*s,1.164,z,.043,.288)
  for(let j=0;j<5;j++)slab(iron,1.061*s,1.626+j*.055,-45.226,.028,.021,.347)
  slab(wood,1.294*s,.437,-47.476,.65,.874,1.713)
  slab(steel,1.294*s,.907,-47.476,.674,.066,1.771)
  post(iron,1.277*s,.946,-47.815,.526,.027)
  post(enamel,1.277*s,.959,-47.815,.455,.012)
  beam(steel,.039,1.529*s,.95,-47.83,1.529*s,1.234,-47.83)
  beam(steel,.039,1.532*s,1.235,-47.83,1.283*s,1.235,-47.83)
  mug(1.193*s,.942,-47.278,paper)
  mug(1.332*s,.942,-47.094,c)
  slab(iron,1.261*s,1.925,-47.446,.626,.071,1.752)
  light(tint,1.026*s,1.88,-47.446,.026,.032,1.525)
  pot(1.325*s,.943,-46.831,.205,c)
  // The workbench gives every object the same inspection height. The
  // inner edge remains clear between the doorway and the player's mark.
  slab(honey,0,.796,-50.017,3.122,.088,1.343)
  slab(iron,0,.772,-49.353,3.107,.071,.023)
  for(const a of sides){
   slab(c,1.16*a,.389,-49.99,.691,.778,1.157)
   for(let j=0;j<3;j++)slab(steel,1.16*a,.151+j*.242,-49.394,.257,.041,.029)
  }
  slab(k%2?0x244744:0x43312a,0,k===2?.845:.847,-49.768,.882,k===2?.01:.014,.63)
  slab(wood,0,2.232,-50.511,3.013,.071,.458)
  light(tint,0,2.185,-50.32,2.555,.041,.066)
  for(let j=0;j<6;j++){
   const u=-1.194+j*.475,h=.244+.208*rand()
   slab(j%3?iron:c,u,2.271+h/2,-50.498,.406,h,.316)
   slab(paper,u,2.383,-50.334,.22,.068,.026)
  }
  slab(iron,0,2.96,-47.812,.48,.096,2.901)
  light(tint,0,2.901,-47.812,.393,.035,2.796)
  // Each keepsake is individually removable without culling the work
  // it belongs to. Their origins are the centres of the desk mats.
  const item=group(inventory[k],x,D+.854,-49.74)
  items.push(item)

  const board=(a,b)=>{
   slab(iron,0,1.964,-50.682,1.56,.33,.055)
   sign(x,D+1.964,-50.643,1.496,.278,a,b,0,k%2?0:1)
  }
  if(k===0){
   // A strip for shortening a child's coat is pinned to the feed plate.
   board('KEEP THE HEM','ANOTHER WINTER IN IT')
   slab(enamel,-.477,.913,-50.183,1.204,.129,.516)
   slab(linen,-.159,.985,-50.121,.461,.027,.735)
   for(let j=0;j<6;j++)slab(red,-.013,1.001,-50.219+.063*j,.009,.004,.038)
   slab(enamel,-.909,1.177,-50.17,.239,.479,.259)
   slab(enamel,-.504,1.402,-50.17,.978,.15,.254)
   slab(iron,-.072,1.331,-50.17,.113,.164,.161)
   post(steel,-.072,1.123,-50.17,.019,.259)
   ring(brass,-1.086,1.341,-50.175,.364,0,half)
   post(iron,-1.086,1.341,-50.175,.11,.178,0,0,half)
   for(let j=0;j<5;j++){
    const u=.387+j*.229
    post(j%2?red:ochre,u,.991,-50.358,.147,.231)
    for(const y of [.869,1.12])post(wood,u,y,-50.358,.174,.035)
   }
   beam(rust,.009,.398,1.118,-50.35,-.028,1.47,-50.193)
   slab(0x304744,.723,.872,-49.79,.44,.051,.607)
   for(let i=0;i<4;i++)post(ochre,.697,.906,-49.989+i*.129,.073,.024)
   district=item
   post(brass,0,.022,0,.169,.044);ring(honey,0,.049,0,.174,half)
   // The same anchor has been unpicked from four coats.
   ring(iron,0,.048,-.04,.027,half)
   slab(iron,0,.049,.007,.009,.006,.075)
   slab(iron,0,.049,-.019,.049,.006,.008)
   for(const s of sides){
    slab(iron,s*.018,.049,.033,.048,.007,.008,0,s*.56)
    slab(iron,s*.035,.049,.02,.011,.007,.018)
   }
  }else if(k===1){
   board('LAST SALT TOMATO','SAVE SIX FOR THE ROOF')
   slab(iron,0,.935,-50.387,2.94,.186,.456)
   for(let j=0;j<8;j++)pot(-1.24+j*.354,1.032,-50.392,.271,j%2?greenLeaf:rust)
   for(let j=0;j<3;j++)pot(-1.327+j*.321,.843,-49.792,.287)
   post(enamel,.885,1.015,-49.89,.429,.336)
   ring(enamel,1.117,1.118,-49.89,.287)
   beam(enamel,.076,.795,.991,-49.89,.432,1.29,-49.921)
   for(let j=0;j<6;j++)oval(ochre,-.293+.016*j,.862,-49.827+.046*j,.042,.018,.031)
   slab(honey,0,.849,-49.74,.361,.009,.41)
   district=item
   slab(paper,0,.008,0,.259,.016,.323,0,.082)
   slab(rust,0,.02,0,.218,.01,.177)
   post(red,0,.027,0,.123,.012)
   for(let j=0;j<3;j++)slab(greenLeaf,0,.038,-.052,.018,.01,.074,0,j*.69-.69)
   post(brass,0,.029,-.137,.025,.025)
   for(let j=0;j<6;j++)slab(enamel,-.08+j*.032,.02,.12,.006,.003,j===4?.057:.032)
  }else if(k===2){
   board('SIDE B   /   ROOM TONE','HOLD THAT QUIET FOR TEN')
   const deck=group('Tape deck / open reel',0,0,0,cabin)
   // Only the reels rotate. Share the housing with the cabin batches.
   slab(wood,0,1.258,-50.438,1.767,.809,.38)
   slab(iron,0,1.262,-50.221,1.681,.767,.069)
   slab(stone,0,1.279,-50.18,.031,.658,.019)
   for(const side of sides){
    const u=side*.393
    post(black,u,1.339,-50.163,.593,.059,half)
    post(side<0?wood:rust,u,1.339,-50.112,side<0?.47:.354,.067,half)
    const wheel=group(side<0?'Supply spindle':'Take-up spindle',u,1.339,-50.062,deck)
    spindles.push(wheel);district=wheel
    ring(steel,0,0,0,.578)
    ring(dark,0,0,.031,.399)
    for(let j=0;j<3;j++){
     const a=tau*j/3
     slab(paper,.145*Math.sin(a),.145*Math.cos(a),.019,.088,.21,.015,0,0,-a)
     post(black,.168*Math.sin(a),.168*Math.cos(a),.035,.049,.011,half)
    }
    post(brass,0,0,.041,.162,.059,half)
    post(black,0,0,.085,.072,.039,half)
    district=cabin
    button(steel,side*.707,1.018,-50.147,.121)
    post(steel,side*.398,1.011,-50.092,.066,.103,half)
    beam(wood,.012,u+side*(side<0?.234:.177),1.339,-50.083,u,1.011,-50.083)
   }
   beam(wood,.013,-.397,1.011,-50.083,.397,1.011,-50.083)
   slab(gun,0,.989,-50.064,.335,.166,.124)
   for(let i=0;i<6;i++)slab(i===0?red:steel,-.209+.083*i,.911,-50.021,.062,.064,.101)
   for(const side of sides){
    slab(gun,side*1.152,1.20,-50.33,.5,.722,.525)
    ring(iron,side*1.152,1.127,-50.056,.388)
    post(black,side*1.152,1.127,-50.064,.317,.061,half)
    post(steel,side*1.152,1.127,-50.027,.107,.053,half)
    light(amber,side*1.152,1.438,-50.059,.352,.121,.026)
    slab(red,side*1.152,1.435,-50.041,.018,.112,.019,0,0,side*.48)
   }
   // A pair of receipts only becomes legible once the cassette is lifted.
   for(const s of sides){
    slab(paper,s*.075,.851,-49.74,.143,.002,.175)
    sign(x+s*.075,D+.853,-49.761,.135,.052,s<0?'TIDE HOUSE':'WEST PIER','BOAT NINE',0,3,-half)
    sign(x+s*.075,D+.853,-49.703,.135,.046,'03:17','',0,0,-half)
   }
   // A transportable cassette, distinct from both machine spindles.
   district=item
   slab(black,0,.029,0,.315,.058,.192)
   slab(linen,0,.061,0,.286,.011,.131)
   slab(red,0,.069,.047,.284,.007,.016)
   slab(iron,0,.069,-.011,.073,.007,.032)
   for(const s of sides){
    post(black,s*.089,.071,-.012,.062,.011)
    ring(brass,s*.089,.079,-.012,.052,half)
    for(const r of sides)post(steel,s*.142,.064,r*.079,.011,.009)
   }
  }else if(k===3){
   board('LEFT ONE LEAKS','PATCH BOTH BEFORE SCHOOL')
   for(let j=0;j<2;j++){
    const u=-.985+.419*j
    oval(j?wood:iron,u,.94,-50.102,.326,.226,.541)
    oval(black,u,.874,-50.101,.339,.067,.58)
    post(j?wood:iron,u,1.177,-50.181,.296,.445)
    ring(honey,u,1.4,-50.181,.303,half)
    for(let i=0;i<4;i++)slab(linen,u,1.092+i*.058,-50.036,.153,.013,.023,0,0,i%2?.237:-.237)
   }
   slab(iron,.907,.891,-50.154,.744,.051,.673)
   for(let j=0;j<4;j++)oval(wood,.878,.945+j*.054,-50.164,.357,.057,.538)
   beam(wood,.064,.415,.886,-49.736,1.062,.89,-49.637)
   post(iron,1.051,.907,-49.628,.101,.253,half)
   for(let i=0;i<7;i++)post(steel,.44+i*.085,1.43,-50.561,.022,.335,half)
   district=item
   oval(brass,0,.083,.028,.208,.153,.446)
   oval(ochre,0,.14,-.064,.192,.214,.234)
   post(iron,0,.234,-.089,.068,.058)
   slab(linen,.126,.008,.02,.244,.014,.146)
   slab(paper,.064,.021,.02,.123,.011,.146)
   sign(.168,.018,.02,.126,.084,'E. WARD','LEFT HEEL',0,3,-half,item)
  }else if(k===4){
   board('ONE MORE LOAF','CUT THE FIRST SIX THICK')
   for(let i=0;i<3;i++){
    const u=-1.108+i*.741
    slab(iron,u,.934,-50.397,.646,.178,.419)
    oval(honey,u,1.04,-50.391,.612,.248,.361)
    for(let j=-1;j<=1;j++)slab(linen,u+.111*j,1.161,-50.391,.021,.009,.152,0,.274)
   }
   for(let j=0;j<15;j++)oval(paper,.494+.462*rand(),.852,-49.918+.381*rand(),.049,.009,.053)
   post(wood,.817,.943,-49.669,.16,.687,0,0,half)
   post(iron,.817,.943,-49.669,.065,.914,0,0,half)
   post(paper,-.88,1.02,-49.767,.459,.358)
   ring(c,-.88,1.212,-49.767,.473,half)
   district=item
   slab(linen,0,.007,0,.36,.014,.262)
   slab(rust,-.041,.016,-.092,.236,.003,.022)
   for(let j=0;j<6;j++)slab(iron,-.017,.017,-.049+j*.022,.257-.102*rand(),.003,.006)
   slab(red,-.078,.021,-.029,.153,.003,.009,0,.233)
   ring(honey,.079,.017,.046,.103,half)
   slab(paper,.094,.024,.069,.168,.008,.099)
   sign(.094,.03,.069,.16,.091,'5816','ENGINE ROOM',0,3,-half,item)
  }else{
   board('THIRD WATCH','WIND BY HAND AT SIX')
   const dial=group('Tide clock / 03.17',0,1.363,-50.368,cabin)
   district=dial
   post(wood,0,0,0,1.014,.339,half)
   post(paper,0,0,.179,.942,.029,half)
   ring(brass,0,0,.202,1.018)
   for(let i=0;i<60;i++){
    const a=i*tau/60
    slab(iron,.397*Math.sin(a),.397*Math.cos(a),.201,i%5?.009:.019,i%5?.031:.068,.009,0,0,-a)
   }
   const hand=(name,a,len,w,z,color)=>{
    const arm=group(name,0,0,z,dial)
    arm.rotation.z=-a;district=arm
    slab(color,0,.5*len,0,w,len,.014)
   }
   hand('Hour hand',tau*(3+17/60)/12,.247,.064,.224,iron)
   hand('Minute hand',tau*17/60,.369,.019,.247,red)
   district=dial;post(ochre,0,0,.265,.074,.038,half)
   slab(linen,-.224,-.302,.259,.404,.145,.009)
   sign(x-.224,D+1.061,-50.097,.402,.141,'LEAVE BATTERY OUT','UNTIL THEY VISIT',0,3)
   district=cabin
   for(const r of sides){
    slab(wood,.931*r,.907,-50.293,.695,.11,.608)
    for(let j=0;j<4;j++)post(j%2?paper:honey,.936*r,1.03+j*.145,-50.288,.138,.583,0,0,half)
    beam(steel,.021,.712*r,.962,-50.011,.712*r,1.582,-50.011)
   }
   district=item
   slab(canal,0,.013,0,.466,.024,.454)
   for(const r of sides)slab(paper,r*.113,.047,0,.207,.05,.433)
   for(let j=0;j<8;j++)ring(brass,0,.052,-.178+j*.05,.067)
   for(let j=0;j<6;j++){
    const z=-.164+j*.064
    slab(steel,-.113,.073,z+.019,.166,.002,.003)
    for(let r=0;r<4;r++)slab(iron,-.162+r*.027,.075,z,.037,.002,.005,0,.689-rand()*1.4)
   }
   sign(.113,.074,-.122,.188,.086,'BOAT NINE','03:17',0,0,-half,item)
   sign(.113,.074,0,.188,.086,'TIDE HOUSE','06 ON BOARD',0,3,-half,item)
   sign(.113,.074,.109,.188,.086,'WEST PIER','01 ON BOARD',0,3,-half,item)
  }
 }

 finish()
 for(const [parent,entries] of signs)atlas(parent,entries)
 signs.clear()
 root.userData.signs=labelKeys
 let closed=false
 const unitValue=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0
 function update(t=0,{rain=0,wind=0,sealed=false}={}){
  if(closed)return
  const time=Number.isFinite(t)?t:0
  const gust=unitValue(wind)
  deck.roughness=.57-.363*unitValue(rain)
  sealedFronts.visible=!!sealed
  atHome.visible=!sealed
  flash.color.setScalar(Math.sin(time*4.277)>.443?1:.267)
  pennants.rotation.x=(.074+.441*gust)*Math.sin(2.233*time)
  spindles[0].rotation.z=-time*1.736
  spindles[1].rotation.z=-time*2.305
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const o of resources)o.dispose()
  resources.clear();root.clear()
 }
 update(0)
 return {root,update,dispose,items}
}
export {makeBerth50,points50,floor50}
