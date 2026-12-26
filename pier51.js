import * as THREE from 'three'
// All walk queries and inspection shots are in reach coordinates. Static
// geometry is authored near each dock's own origin to keep sub-mm details.
const stops51={
 ward:{x:1461.5,z:13,yaw:Math.PI},clock:{x:1460.56,z:16.28,yaw:Math.PI/2},
 phone:{x:1463.78,z:17.30,yaw:-Math.PI/2},bed:{x:1469.2,z:16.82,yaw:Math.PI},
 locker:{x:1455.78,z:23.28,yaw:Math.PI/2},window:{x:1473,z:16.9,yaw:0}
}
const views51={
 ward:[1461.63,3.66,9.28,1461.54,4.02,14.39,46],
 clock:[1461.09,3.72,15.94,1459.44,3.56,16.28,48],
 phone:[1463.51,3.68,17.69,1464.92,3.49,17.30,42],
 bed:[1467.82,3.69,16.62,1469.2,2.977,19.27,39],
 locker:[1456.54,3.55,22.95,1454.76,3.37,23.28,55],
 window:[1472.26,3.593,17.65,1473.38,2.937,15.65,47]
}
// Rectangles are [left,right,front,back] before the shoulder inset.
// Keep both folding chairs and the fold-out camp bed clear when vacant.
const homeBoxes51=[
 [-6.72,-4.93,14,19.2],[-3.6,-2.39,19,23.9],
 [8.37,11.04,14.03,16.31],[10.11,11.28,19.56,23.23],
 [-6.82,13.83,27.02,34],[.14,1.67,23.29,25.63],
 [4.82,7.39,20.27,22.5],[11.25,13.94,24.5,27.42]
]
const westBoxes51=[
 // Exterior walls, public entrance, ward and staff passage.
 [-6.41,-6.20,14.28,31.68],[16.24,16.45,14.28,31.68],
 [-6.41,.063,14.20,14.49],[2.938,16.41,14.20,14.49],
 [-6.41,16.4,31.45,31.68],[-.969,-.635,14.36,19.066],
 [-.969,-.635,21.436,26.77],[5.045,5.344,14.41,19.733],[5.045,5.344,22.343,26.83],
 [-6.32,1.089,26.61,26.81],[3.66,16.36,26.61,26.81],
 // Public hall, clock, handset and benches.
 [-.745,-.367,15.7,16.84],[4.762,5.16,16.69,17.87],
 [-.738,.12,22.309,25.79],[4.397,5.18,23.29,25.71],
 // Staff accommodation. Kettle, clothes, cot, staff lockers, towel rail.
 [-6.28,-5.07,21.35,25.17],[-6.3,-5.35,15.125,19.37],
 [-4.868,-2.587,14.38,15.37],[-2.091,-.88,22.6,25.51],
 [-3.971,-2.54,25.35,26.71],
 // The old ward. Bed seven, cabinet and curtain, folding chairs,
 // the other shelter beds and a visitor's satchel.
 [8.556,9.842,18.035,20.57],[9.95,10.69,19.83,20.65],
 [7.192,10.86,20.396,20.761],[11.473,12.656,18.31,20.93],[12.391,14.55,15.021,16.098],
 [5.337,6.234,15.48,18.49],[13.666,16.32,18.124,19.46],
 [13.666,16.32,21.91,23.251],[15.37,16.32,24.178,26.72],
 [7.68,10.79,25.596,26.71],[6.014,7.211,23.894,25.296],
 // Shared kitchen, laundry and supper table behind the ward.
 [-6.29,-5.196,27.46,31.64],[-4.29,-.618,30.43,31.64],
 [4.89,8.54,28.05,30.27],[11.17,12.56,26.72,29.08],
 [13.48,16.31,30.411,31.68],[15.277,16.31,27.04,29.79]
]
const pierCargo51=[
 [4.72,6.79,4.37,6.88],[5.789,6.902,7.72,9.539]
]
function walkPier51(side,x,z){
 if(!(side==='home'||side==='west')||!Number.isFinite(x)||!Number.isFinite(z))return false
 const west=side==='west',u=x-(west?1460:2)
 const dock=u>=.408&&u<=6.592&&z>=3.383&&z<=12.11
 if(!dock&&(z<11.933||z>33.55||x<(west?1453.42:-6.58)||x>(west?1477.58:13.58)))return false
 if(z<11)for(const r of pierCargo51)if(u>r[0]-.286&&u<r[1]+.286&&z>r[2]-.286&&z<r[3]+.286)return false
 if(z<13)return true
 const bank=west?u:x
 for(const r of west?westBoxes51:homeBoxes51)
  if(bank>r[0]-.286&&bank<r[1]+.286&&z>r[2]-.286&&z<r[3]+.286)return false
 return true
}
function makePier51(returns=false){
 const T=THREE
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='West reach / patients and passengers'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=51029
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
  transparent:true,opacity:.112,depthWrite:false}))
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
  mesh(parent,'Pier service / printed matter',geo,labelsMat)
 }

 const D=2.10,linen=0xf1debb,wood=0x6e3a2b,honey=0xb47943,gun=0x23303a,brass=0xd49e4b
 const oval=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>part(sphere,structure,c,x,y,z,w,h,d,a,b,r)

 const salt=0xc3bca4,ochreWhite=0xe4dcc3,paint=0xe8541e,blue=0x275a80,
  navy=0x102534,oxide=0x5f4136,grit=0x343e46,rope=0xb7925c,leather=0x754638
 function plaque(x,y,z,w,h,a,b='',yaw=0,ink=0,p=district,tilt=0){
  sign(x,y,z,w,h,a,b,yaw,ink,tilt,p)
 }
 function raised(c,x,y,z,d,h,material=structure){
  part(tube,material,c,x,y,z,d,h,d,0,0,half)
 }

 const yellow=0xf2b934,green=0x376659,wetDeck=own(new T.MeshStandardMaterial({roughness:.31,metalness:.22}))
 const wet=(c,...a)=>part(unit,wetDeck,c,...a)
 const west=group('West Pier / former maternity wing',1460)
 const home=group('Home / Tide House')
 const bank=(name,p=west)=>group(name,0,0,0,p)
 function practical(p,x,y,z,c,power,radius){
  const l=new T.PointLight(c,power,radius,1.88)
  l.position.set(x,y,z);p.add(l)
  return l
 }
 function crate(x,z,w=.78,d=.69,y=D,c=wood){
  slab(c,x,y+.33,z,w,.655,d)
  for(const s of sides){
   slab(gun,x+s*w*.387,y+.333,z,.048,.684,d+.017)
   slab(linen,x,y+.383,z+s*(d*.5+.012),w*.342,.106,.017)
  }
  for(let j=0;j<3;j++)slab(iron,x,y+.171+j*.157,z,w+.009,.021,d+.009)
 }
 function bench(x,z,w,along=false,c=honey){
  for(const s of sides){
   const u=w*.403*s
   slab(iron,x+(along?0:u),D+.227,z+(along?u:0),along?.604:.078,.457,along?.078:.604)
  }
  for(let j=-2;j<=2;j++){
   slab(c,x+(along?.143*j:0),D+.478,z+(along?0:.143*j),along?.13:w,.071,along?w:.13)
  }
 }
 function parapet(x,z,X,Z){
  const count=Math.ceil(Math.hypot(x-X,z-Z)/2.256)
  for(let i=0;i<=count;i++){
   const u=i/count,xx=x+(X-x)*u,zz=z+(Z-z)*u
   post(iron,xx,D+.516,zz,.08,1.071)
   post(stone,xx,D+.105,zz,.118,.206)
   if(i%3===0)lens(amber,xx,D+1.093,zz,.092,.102)
  }
  for(const y of [.156,.557,1.051])beam(y>1?ochre:iron,y>1?.068:.047,x,D+y,z,X,D+y,Z)
 }
 function mooring(isWest){
  const p=isWest?west:home,x0=isWest?0:2,h=isWest?1.5:2.9
  const l=-7,r=isWest?18:14
  district=bank(isWest?'West Pier / boarding':'Tide House / boarding',p)
  // A rectangular notch keeps the bevel of the shore hinge out of the
  // floating walkway, even at the trough of the longest wave.
  wet(ash,x0+3.5,D-.184,7.44,7,.368,8.08)
  for(const [a,b] of [[x0,h-.807],[h+.807,x0+7]])wet(ash,(a+b)/2,D-.184,2.96,b-a,.368,.88)
  slab(iron,x0+3.5,D-.574,7.735,6.986,.459,7.469)
  for(const z of [3.6,7.541,11.16])for(const x of [x0+.523,x0+6.477]){
   post(iron,x,.672,z,.672,1.965)
   post(oxide,x,.357,z,.695,.163)
   post(stone,x,1.315,z,.816,.517)
  }
  for(const x of [x0+.078,x0+6.922]){
   parapet(x,2.61,x,11.53)
   for(const z of [3.875,8.836]){
    post(iron,x,D+1.64,z,.092,3.338)
    post(steel,x,D+2.918,z,.159,.628)
    lens(isWest?amber:mint,x,D+3.092,z,.174,.379)
    post(black,x,D+3.357,z,.223,.133)
   }
  }
  if(h-.786>x0+.2)parapet(x0+.078,2.61,h-.79,2.61)
  parapet(h+.79,2.61,x0+6.922,2.61)
  for(const x of [h-.804,h+.804]){
   post(iron,x,D+.448,2.937,.079,.964)
   lens(mint,x,D+.942,2.937,.096,.111)
   beam(steel,.048,x,D+.88,2.605,x,D+.88,3.099)
  }
  for(let j=0;j<14;j++){
   const z=3.7+j*.559
   slab(gun,x0+3.5,D+.004,z,6.788,.008,.026)
   for(const k of sides)slab(ochre,h+k*.646,D+.009,z,.034,.014,.412)
  }
  for(let j=-3;j<=3;j++)slab(paper,h+j*.177,D+.009,3.652,.096,.011,.219,0,.38)
  for(const dx of [3.37,4.461,5.548,6.421]){
   ring(black,x0+dx,1.537,2.645,.878)
   slab(ochre,x0+dx,1.625,2.564,.075,.494,.051)
  }
  for(const z of [4.909,6.171])for(const dx of [5.264,6.196]){
   crate(x0+dx,z,.834,.914,D,dx>6?green:wood)
   if(dx>6||z>5)crate(x0+dx,z,.812,.878,D+.674,dx>6?iron:rust)
  }
  slab(iron,x0+6.335,D+.967,8.639,.926,1.937,1.631)
  for(let j=0;j<7;j++)slab(stone,x0+5.844,D+.487+j*.103,8.641,.067,.048,1.432)
  plaque(x0+5.853,D+1.553,8.641,1.416,.44,'SHORE POWER','DISCONNECT BEFORE DEPARTURE',-half,3)
  slab(iron,x0+3.498,D+3.457,8.834,6.972,.645,.146)
  plaque(x0+3.498,D+3.451,8.746,5.81,.535,isWest?'WEST PIER':'TIDE HOUSE',isWest?'HOSPITAL   /   TEMPORARY ROOMS':'TRANSFER DOCK   /   WREN',pi,isWest?1:0)
  plaque(x0+3.498,D+3.451,8.915,5.81,.535,'BOARDING   /   WREN','KEEP RAMP CLEAR',0,1)
  light(cream,x0+3.502,D+3.111,8.843,4.615,.044,.117)
  // Dry route from the gangway to the access hall, empty of props.
  wet(stone,(l+r)/2,D-.181,22.74,r-l,.362,22.52)
  slab(iron,(l+r)/2,D-.642,22.81,r-l-.112,.562,22.345)
  parapet(l+.087,11.57,x0+.045,11.57)
  parapet(x0+6.956,11.57,r-.087,11.57)
  parapet(l+.087,isWest&&returns?14.07:11.57,l+.087,33.893)
  parapet(r-.087,11.57,r-.087,33.893)
  parapet(l+.087,33.893,r-.087,33.893)
  for(let i=0;i<8;i++){
   const x=l+.868+i*(r-l-1.736)/7
   post(iron,x,.637,12.17,.61,1.927)
   slab(iron,x,D+.003,12.886,.023,.006,2.806)
   slab(ochre,x,D+.007,11.885,.334,.009,.045)
  }
 }
 mooring(false);mooring(true)
 // One gangway follows Wren rather than leaving a ghost copy at the
 // last berth. Local front edge is z=-1, far shore pivot is z=0.
 const ramp=group('Gangway / extending bridge')
 district=ramp
 slab(gun,0,-.083,-.5,1.569,.159,1)
 for(let j=0;j<18;j++){
  const z=-(j+.5)/18
  slab(j===0||j===17?ochre:steel,0,-.006,z,1.533,.012,.046)
  for(const s of sides)slab(j%3?iron:yellow,s*.592,.002,z,.126,.006,.041)
 }
 for(const s of sides){
  slab(iron,s*.771,.424,-.574,.052,.044,.721)
  slab(ochre,s*.771,.882,-.574,.052,.044,.721)
  for(const z of [-.932,-.524,-.218])post(iron,s*.771,.42,z,.052,.934)
 }
 const tip=new T.Vector3(),pivot=new T.Vector3(),rot=new T.Euler(),iAxis=new T.Vector3(),jAxis=new T.Vector3(),kAxis=new T.Vector3()
 const basis=new T.Matrix4()
 function moveRamp(b){
  ramp.visible=b?.dock==='west'||b?.dock==='home'
  if(!ramp.visible)return
  rot.set(b.roll||0,b.heading||0,b.pitch||0,'YZX')
  tip.set(-2.8,1.40,1.59).applyEuler(rot)
  tip.x+=b.x;tip.y+=b.heave||0;tip.z+=b.z||0
  pivot.set(b.x-2.8,D,3.40)
  kAxis.subVectors(pivot,tip)
  const length=kAxis.length()
  kAxis.normalize()
  iAxis.crossVectors(up,kAxis).normalize()
  jAxis.crossVectors(kAxis,iAxis)
  ramp.position.copy(pivot)
  ramp.quaternion.setFromRotationMatrix(basis.makeBasis(iAxis,jAxis,kAxis))
  ramp.scale.z=length
 }
 // The departure apron has a shelter, unclaimed luggage, tide boards
 // and a locked baggage hall. Benches are clear of the boarding path.
 district=bank('Tide House / outbound waiting hall',home)
 slab(iron,3.612,D+2.328,30.573,20.389,4.656,6.566)
 slab(ash,3.612,D+4.678,30.214,20.727,.267,7.253)
 for(let j=0;j<9;j++){
  const x=-5.119+j*2.15
  slab(black,x,D+2.666,27.254,1.766,2.327,.112)
  light(j%3?0xa35932:0x275463,x,D+2.61,27.164,1.596,2.121,.065)
  for(const h of [2.043,3.233])slab(gun,x,D+h,27.111,1.682,.092,.043)
  slab(gun,x,D+2.592,27.104,.079,2.182,.037)
 }
 plaque(4.682,D+2.526,27.056,7.81,1.776,'TIDE HOUSE','BAGGAGE OFFICE   /   CLOSED',pi,1)
 bench(-2.98,21.43,4.571,true);bench(10.69,21.411,3.511,true)
 for(const [x,z] of [[5.54,21.369],[.914,24.37],[12.492,25.89],[9.692,15.131]]){
  for(const s of sides)crate(x,z+s*.465,1.127,.822,D,s>0?green:iron)
  crate(x,z-.421,1.083,.774,D+.677,wood)
 }
 slab(blue,-5.823,D+1.229,16.571,1.733,2.456,5.036)
 plaque(-4.943,D+1.596,16.655,4.413,.911,'CHANNEL REPORT','LOW TIDE    /    KEEP TO MARKERS',half,0)
 for(const x of [-5.67,9.697])for(const z of [15.263,25.69]){
  if(z<20)post(iron,x,D+1.855,z,.114,3.701)
 }
 slab(iron,2.014,D+3.697,17.333,16.595,.174,6.863)
 for(const x of [-3,7])light(amber,x,D+3.584,17.262,.177,.064,4.38)

 // The former maternity unit. Location numbers survive on green enamel
 // while the port authority has added temporary saffron room labels.
 district=bank('West Pier / windows and hospital shell')
 const tile=0x709188,rail=0x1c4c51,plaster=0xc1b99d,curtain=0x25636b
 slab(0x586863,4.99,D+.006,22.925,22.47,.012,17.094)
 for(let i=0;i<24;i++)slab(ash,-5.96+.948*i,D+.013,22.928,.012,.003,17.036)
 for(let i=0;i<18;i++)slab(ash,4.978,D+.013,14.912+i*.95,22.38,.003,.012)
 slab(rail,4.99,D+3.926,22.94,23.219,.24,17.855)
 slab(iron,5.021,D+4.157,22.69,23.434,.233,18.308)
 function partition(x,z,w,d,material=plaster){
  slab(material,x,D+2.525,z,w,2.55,d)
  slab(tile,x,D+.621,z,w,1.254,d)
  const a=w>d?0:.024,b=w>d?.024:0
  for(const y of [.114,1.227])slab(rail,x,D+y,z,w+a,.122,d+b)
  slab(steel,x,D+1.323,z,w+a,.026,d+b)
 }
 partition(-6.304,23,.184,17.34)
 partition(16.35,23,.184,17.34)
 partition(5.01,31.573,22.69,.202)
 for(const [x,Z,A] of [[-.83,14.35,18.98],[-.83,21.52,26.77],[5.195,14.38,19.64],[5.195,22.43,26.79]])
  partition(x,(Z+A)/2,.178,A-Z)
 for(const [x,X] of [[-6.32,1.021],[3.752,16.36]])partition((x+X)/2,26.71,X-x,.18)
 for(const [x,z,w,label] of [[-.83,20.25,2.54,'STAFF'],[5.195,21.035,2.79,'WARD  7']]){
  slab(rail,x,D+3.314,z,.203,1,w)
  for(const s of sides){
   slab(gun,x,D+1.394,z+w*.491*s,.21,2.845,.084)
   plaque(x+s*.117,D+3.131,z,w*.83,.411,label,s===1?'WEST PIER':'MATERNITY',s*half,0)
   light(amber,x+s*.099,D+1.575,z+w*.491*s,.054,1.913,.032)
  }
 }
 slab(rail,2.387,D+3.324,26.71,2.754,1.037,.205)
 plaque(2.387,D+3.196,26.584,2.431,.482,'SUPPER ROOM','RESIDENTS    /    STAFF',pi,0)
 for(const x of [1.044,3.727])slab(gun,x,D+1.416,26.709,.075,2.834,.228)
 for(const [a,b] of [[-6.32,-.03],[3.03,16.446]]){
  const mid=(a+b)/2,w=b-a
  slab(tile,mid,D+.348,14.386,w,.695,.15)
  slab(rail,mid,D+3.299,14.372,w,1.041,.183)
  const n=Math.ceil(w/1.346)
  for(let j=0;j<n;j++){
   const x=a+(j+.5)*w/n
   pane(x,D+1.704,14.384,w/n,2.033,.056)
   slab(iron,x-w/n*.5,D+1.69,14.376,.067,2.075,.153)
   if(x<7||x>15.29){
    for(let k=0;k<7;k++)slab(salt,x,D+2.12+k*.082,14.457,w/n-.077,.046,.069,.229)
   }
  }
  for(const y of [.695,2.449,2.741])slab(iron,mid,D+y,14.379,w,.082,.18)
  light(0xf2a75c,mid,D+2.696,14.265,w-.178,.039,.057)
 }
 for(const x of [-.02,3.02]){
  slab(rail,x,D+1.345,14.369,.118,2.718,.201)
  light(amber,x,D+1.547,14.241,.034,2.126,.043)
 }
 slab(enamel,1.5,D+3.248,14.376,3.044,1.117,.221)
 slab(iron,1.5,D+3.31,14.188,6.872,.873,.13)
 plaque(1.5,D+3.315,14.11,6.691,.729,'WEST PIER MATERNITY','FORMER PRIVATE WING     /     RESIDENT ENTRY',pi,0)
 plaque(1.5,D+.021,13.574,2.662,.585,'TEMPORARY ROOMS','',pi,3,district,-half)
 slab(salt,1.5,D+3.801,13.622,7.063,.113,1.891)
 light(cream,1.5,D+3.717,13.703,5.671,.043,.086)
 // A setback upper wing, ventilator stacks and night windows seen
 // across the water. No rooms above the suspended first floor.
 const upper=bank('West Pier / service roof')
 district=upper
 slab(iron,4.267,9.312,24.147,19.342,5.924,13.614)
 for(let j=0;j<2;j++){
  const y=7.76+j*2.85
  for(let i=0;i<11;i++){
   const x=-4.134+i*1.699
   slab(black,x,y,17.266,1.395,1.928,.175)
   if(i%3!==j)light(j%2?0xa97547:0x686654,x,y,17.156,1.252,1.786,.048)
   for(const s of sides)slab(iron,x+s*.222,y,17.116,.038,1.786,.043)
   slab(iron,x,y-.333,17.104,1.303,.053,.062)
   if(i%4===1)slab(stone,x,y+.488,17.088,1.321,.756,.04)
  }
  slab(ash,4.251,y+1.156,17.096,19.273,.155,.762)
 }
 for(const x of [-4.43,5.275,12.442]){
  post(gun,x,9.69,16.867,.186,7.214)
  for(let j=0;j<5;j++)post(steel,x,6.69+j*1.417,16.867,.246,.079)
  lens(signal,x,13.461,16.867,.171,.269,true)
 }
 slab(stone,4.307,12.423,24.192,19.861,.262,14.072)
 slab(iron,4.23,13.313,24.09,5.171,1.871,3.785)
 for(const x of [5.82,2.658]){
  post(ash,x,14.955,24.29,1.023,1.752)
  post(stone,x,15.819,24.29,1.234,.166)
 }
 // In the temporary hall the dark grout lines continue into all
 // adjacent rooms. Brass cart rails show the old route to the ward.
 district=bank('Admissions / late shift')
 for(const x of [.923,2.164]){
  slab(ochre,x,D+.021,20.592,.018,.008,12.153)
  slab(iron,x+.053,D+.019,20.592,.036,.006,12.153)
 }
 for(const z of [17.122,20.56,24.12,28.946]){
  const xs=z>26?[1.37,7.912,13.716]:[1.577,-3.486,7.652,13.194]
  for(const x of xs){
   slab(iron,x,D+3.666,z,2.216,.198,.603)
   light(x<0?0xf0bb72:0xffdea5,x,D+3.559,z,1.988,.039,.479)
   for(const k of [-.754,-.243,.243,.754])slab(stone,x+k,D+3.534,z,.029,.026,.511)
  }
 }
 bench(-.329,24.013,3.114,true,wood)
 bench(4.783,24.451,2.323,true,green)
 slab(wood,-.605,D+1.978,23.97,.17,1.598,3.262)
 plaque(-.507,D+2.471,23.968,3.056,.411,'RESIDENCE ROLL','TEMPORARY    /    NIGHT ONLY',half,1)
 for(let j=0;j<5;j++){
  const z=22.88+j*.512
  slab(linen,-.504,D+1.793,z,.041,.672,.416)
  for(let k=0;k<7;k++)slab(gun,-.479,D+1.677+.049*k,z,.011,.008,.181+.122*rand())
 }
 for(const z of [14.866,18.443,22.118,26.079]){
  slab(iron,-.694,D+.762,z,.057,.261,.146)
  light(amber,-.658,D+.773,z,.022,.122,.053)
 }
 // A mechanical punch recorder with two separately stamped cards.
 const clock=bank('Time office / two Bell cards')
 district=clock
 slab(wood,-.665,3.578,16.28,.108,1.341,1.026)
 slab(enamel,-.573,3.824,16.28,.173,.807,.636)
 raised(iron,-.487,3.91,16.28,.521,.092)
 raised(paper,-.43,3.91,16.28,.465,.023)
 for(let j=0;j<60;j++){
  const a=tau*j/60
  slab(j===15?red:iron,-.415,3.91+.200*Math.cos(a),16.28+.20*Math.sin(a),.006,j%5?.017:.043,j%5?.003:.009,a)
 }
 for(const [h,w,a,c] of [[.115,.016,-1.021,iron],[.171,.009,1.566,red]])
  slab(c,-.405,3.91+h*.5*Math.cos(a),16.28+h*.5*Math.sin(a),.012,h,w,a)
 raised(ochre,-.392,3.91,16.28,.034,.021)
 slab(black,-.474,3.539,16.28,.126,.057,.468)
 slab(steel,-.48,3.496,16.28,.142,.031,.538)
 for(const s of sides){
  const z=16.28+s*.21
  slab(linen,-.543,3.216,z,.041,.451,.361)
  slab(green,-.513,3.024,z,.042,.094,.391)
  plaque(-.514,3.336,z,.324,.133,s>0?'R. BELL':'E. BELL','',half,3)
  for(let i=0;i<5;i++){
   slab(steel,-.513,3.103+i*.034,z,.007,.003,.271)
   if(i!==2||s>0)raised(i===4?red:gun,-.501,3.118+i*.034,z+s*.087,.012,.009)
  }
 }
 plaque(-.609,4.303,16.277,.865,.106,'NIGHT TIMES     /    STAFF','',half,0)
 // Heavy Bakelite handset, coiled lead, individual keys and return.
 district=bank('West Pier / duty line')
 slab(rail,5.054,3.546,17.301,.093,1.188,.921)
 slab(iron,4.93,3.515,17.317,.226,.746,.504)
 slab(green,4.817,3.526,17.307,.035,.689,.448)
 plaque(4.788,3.737,17.319,.363,.124,'DUTY LINE','WARD   7',-half,3)
 for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
  raised(j===3&&i===1?red:linen,4.769,3.581-j*.079,17.309+i*.092,.059,.037)
  raised(gun,4.746,3.583-j*.079,17.308+i*.092,.016,.012)
 }
 post(black,4.871,3.536,16.957,.084,.481)
 for(const y of [3.306,3.769]){
  raised(gun,4.908,y,16.957,.16,.232)
  raised(iron,4.79,y,16.957,.14,.051)
 }
 for(let i=0;i<20;i++){
  const a=i/20
  ring(iron,4.839,3.245-a*.516,16.967+a*.071,.049,half)
 }
 beam(iron,.017,4.839,2.75,17.035,4.923,2.611,17.122)
 beam(iron,.017,4.923,2.611,17.122,4.947,3.178,17.199)
 slab(iron,4.983,4.047,17.3,.107,.174,.768)
 plaque(4.914,4.051,17.3,.693,.137,'VISITORS    /    03','',-half,0)

 // Two jackets left on the same bar. Both hooks are at adult height,
 // but the faded green one's cuffs are turned up several times.
 district=bank('Staff room / locker twelve')
 slab(gun,-6.134,3.184,23.274,.15,2.124,3.687)
 for(const u of [-1.779,-1.035,0,1.035,1.779])
  slab(rail,-5.654,3.184,23.28+u,.956,2.117,.062)
 for(const y of [2.147,2.564,4.237])slab(stone,-5.674,y,23.28,.947,.067,3.581)
 for(const r of sides){
  const z=23.28+r*1.394
  slab(enamel,-5.174,3.206,z,.055,2.039,.605)
  for(let j=0;j<6;j++)slab(iron,-5.137,3.729+.048*j,z,.013,.025,.394)
  raised(steel,-5.123,3.231,z,.064,.027)
  const mid=23.28+.502*r,c=r===1?green:blue,hem=r===1?3.171:2.919
  // Backed, quilted cotton, with an open collar and seam piping.
  beam(steel,.039,-5.764,4.052,mid-.433,-5.764,4.052,mid+.432)
  ring(brass,-5.764,3.981,mid,.161,0,half)
  slab(c,-5.733,(3.83+hem)/2,mid,.236,3.83-hem,r===1?.483:.539)
  oval(c,-5.733,3.818,mid,.257,.212,r===1?.556:.619)
  oval(iron,-5.621,3.849,mid,.105,.108,.152)
  for(const k of sides){
   const a=mid+k*.221,b=mid+k*(r===1?.329:.373)
   beam(c,.149,-5.737,3.817,a,-5.708,hem+.093,b)
   oval(c,-5.733,3.817,a,.151,.143,.151)
   post(stone,-5.696,hem+.089,b,.155,.082)
   if(r===1)post(paper,-5.696,hem+.157,b,.153,.046)
   slab(iron,-5.604,hem+.143,mid+k*.154,.027,.124,.144)
   slab(c,-5.587,hem+.187,mid+k*.151,.028,.051,.131)
  }
  slab(ochre,-5.606,(hem+3.793)/2,mid,.014,3.793-hem,.012)
  plaque(-5.597,3.702,mid+.149,.145,.065,r===1?'R. BELL':'E. BELL','',half,3)
  for(const k of sides){
   oval(wood,-5.586,2.709,mid+k*.124,.373,.127,.176)
   post(oxide,-5.723,2.749,mid+k*.124,.168,.239)
   post(black,-5.723,2.863,mid+k*.124,.147,.021)
  }
 }
 plaque(-5.152,4.209,23.281,.965,.112,'12     /     SHARED','',half,0)
 light(amber,-5.343,4.17,23.281,.096,.039,1.858)
 slab(wood,-5.869,2.559,17.157,.782,.916,3.986)
 slab(salt,-5.801,3.052,17.157,.851,.085,3.997)
 post(enamel,-5.726,3.251,17.212,.44,.333)
 ring(iron,-5.727,3.509,17.212,.391,0,half)
 for(let j=0;j<5;j++)post(j%2?paper:green,-5.585,3.186,17.761+j*.212,.164,.183)
 crate(-3.087,14.918,.86,.764);crate(-4.153,14.918,.874,.777,D,green)
 bench(-1.52,24.045,2.798,true)
 crate(-3.267,25.984,1.191,.95,D,green);crate(-3.267,25.984,.91,.826,D+.689)
 // Ward seven. Keep the linen smooth at the pillow and crease only
 // the folded lower end. There is no occupant, silhouette or body.
 district=bank('Ward B / empty bed seven')
 slab(green,9.018,3.328,20.647,3.647,2.462,.187)
 for(let j=0;j<26;j++)slab(j%3?curtain:green,7.298+.138*j,3.367,20.546,.068,2.339,.053)
 for(const x of [7.263,10.779]){
  post(steel,x,3.855,20.624,.065,3.515)
  post(gun,x,2.157,20.625,.123,.133)
 }
 beam(steel,.062,7.236,4.643,20.62,10.79,4.643,20.62)
 slab(gun,9.198,2.686,19.275,1.159,.159,2.379)
 for(const r of sides){
  const x=9.201+.534*r
  for(const z of [18.243,20.309]){
   post(steel,x,2.477,z,.069,.429)
   ring(black,x,2.201,z,.195,0,half)
   raised(steel,x,2.203,z,.092,.094)
  }
  for(const y of [2.672,2.975])beam(steel,.037,x,y,18.399,x,y,19.972)
  for(let j=0;j<6;j++)post(steel,x,2.821,18.425+j*.292,.024,.32)
 }
 slab(0xc1bbb0,9.202,2.806,19.279,1.033,.193,2.295)
 slab(0xece5cf,9.201,2.928,19.036,1.028,.101,1.846)
 slab(0xffefd6,9.201,2.978,19.729,1.057,.062,.323)
 for(const x of [8.717,9.683]){
  slab(linen,x,2.875,19.034,.044,.145,1.811)
  for(let j=0;j<5;j++)slab(0xccc2ac,x,2.947,18.451+j*.221,.031,.042,.021,0,0,.42)
 }
 slab(green,9.201,2.989,18.524,1.037,.042,.64)
 for(let j=0;j<4;j++)slab(paper,9.201,3.016,18.317+j*.035,1.055,.009,.015)
 oval(linen,9.2,2.989,20.115,.92,.205,.464,.038)
 slab(rail,9.201,3.087,20.471,1.121,.69,.063)
 for(const x of [8.627,9.775])post(steel,x,3.045,20.465,.052,.921)
 slab(iron,9.201,2.826,18.122,1.131,.317,.062)
 plaque(9.201,2.837,18.083,1.058,.246,'07 • R. BELL','',pi,3)
 slab(iron,9.201,3.828,20.488,1.891,.612,.07)
 plaque(9.201,3.827,20.438,1.813,.552,'07 • R. BELL','WEST PIER    /    WARD 7',pi,1)
 slab(wood,10.315,2.524,20.198,.673,.839,.584)
 slab(salt,10.308,2.978,20.194,.711,.068,.619)
 for(let j=0;j<3;j++)slab(steel,10.296,2.294+j*.232,19.886,.25,.043,.043)
 post(linen,10.226,3.108,20.051,.157,.191)
 post(honey,10.226,3.207,20.051,.135,.016)
 ring(paper,10.319,3.126,20.05,.122)
 post(iron,10.423,3.042,20.321,.257,.067)
 beam(steel,.034,10.42,3.062,20.316,10.357,3.586,20.383)
 beam(steel,.031,10.357,3.586,20.383,9.957,3.677,20.204)
 post(green,9.96,3.61,20.207,.321,.171)
 post(iron,9.96,3.512,20.207,.356,.039)
 const reading=bank('Bed seven / reading light')
 district=reading
 lens(cream,9.96,3.479,20.207,.289,.051)
 practical(reading,9.892,3.409,20.178,0xffb854,1.133,2.432)
 // A triangular camp bed opens over one fixed packet of floor space.
 const cot=group('Relief / hinged cot',12.062,2.516,20.756,west)
 district=cot
 for(const s of sides){
  beam(steel,.049,.459*s,0,0,.459*s,0,-2.196)
  for(const z of [-.212,-1.974])beam(iron,.041,s*.4,-.383,z,-s*.394,-.016,z)
 }
 slab(blue,0,.04,-1.084,.893,.087,2.124)
 slab(paper,0,.101,-1.098,.872,.049,2.041)
 oval(linen,0,.167,-.297,.786,.145,.349)
 slab(ochre,0,.151,-1.814,.882,.05,.41)
 for(const z of [-1.676,-1.709])slab(wood,0,.181,z,.883,.012,.013)
 const packageRoll=group('Ward / rolled spare bedding',12.062,2.353,20.433,west)
 district=packageRoll
 raised(blue,0,0,0,.468,1.001)
 for(const s of sides){
  raised(iron,s*.359,0,0,.477,.051)
  raised(linen,s*.503,0,0,.391,.02)
  ring(ochre,s*.518,0,0,.31,0,half)
 }
 // Yellow chairs face the channel. One is always here. When the other
 // is brought out it settles beside the first, without changing paths.
 const second=group('Window / visitor chair',14.006,2.121,15.556,west)
 for(const c of [group('Window / yellow folding chair',12.985,2.121,15.556,west),second]){
  district=c
  for(const s of sides){
   const x=.295*s
   beam(iron,.036,x,.012,-.343,x,1.007,.271)
   beam(steel,.037,x,.012,.318,x,.474,-.303)
   raised(steel,x,.239,.011,.067,.059)
   for(const z of [-.343,.318])post(black,x,.033,z,.048,.068)
   beam(honey,.026,x,.412,-.248,x,.412,.235)
  }
  slab(yellow,0,.468,-.023,.568,.073,.562)
  for(let j=0;j<3;j++)slab(j===2?0xe4a025:yellow,0,.732+j*.106,.156+j*.058,.605,.092,.047,.212)
  for(const x of [-.229,.229])post(steel,x,.947,.302,.019,.038,half)
  plaque(0,.822,.256,.21,.062,'WEST PIER','',0,1)
 }
 district=bank('Ward B / family quarters')
 bench(5.782,16.931,2.868,true,wood)
 for(const z of [18.803,22.607]){
  slab(wood,14.961,2.448,z,2.414,.553,1.082)
  slab(paper,14.979,2.816,z,2.398,.192,1.011)
  slab(z<20?blue:green,14.716,2.927,z,1.836,.059,1.018)
  oval(linen,15.859,3.012,z,.477,.198,.866)
  for(const j of [-1,1])slab(iron,14.846,2.547,z+.565*j,2.056,.131,.064)
  slab(iron,15.941,3.432,z,.395,.053,1.006)
  light(amber,15.782,3.394,z,.063,.013,.734)
 }
 slab(rail,15.816,3.267,25.345,.741,2.31,2.314)
 for(const z of [24.614,25.298,25.985])slab(stone,15.412,3.265,z,.056,2.256,.033)
 bench(9.293,26.114,2.784)
 crate(6.559,24.593,.927,1.09,D,blue)
 slab(leather,6.643,2.897,24.621,.672,.196,.623,0,.162)
 ring(black,6.697,3.073,24.637,.281)
 // The back room is still in use. Two small supper places and drying
 // bottles contrast with the old industrial laundry in the far corner.
 district=bank('Shared kitchen / late plates')
 slab(wood,6.702,2.872,29.131,3.067,.112,1.083)
 for(const x of [5.312,8.085])for(const z of [28.734,29.533])slab(iron,x,2.467,z,.089,.734,.079)
 for(const s of sides){
  bench(6.701,29.136+s*.752,3.264)
  post(linen,6.706+s*.733,2.946,29.115,.436,.04)
  ring(green,6.706+s*.733,2.979,29.115,.433,half)
  post(blue,6.722+s*.362,3.03,29.055,.146,.198)
 }
 post(honey,6.718,3.017,29.176,.212,.177)
 for(let j=0;j<5;j++)post(j%2?green:paper,6.677+rand()*.085,3.142,29.133+rand()*.079,.013,.208,.03,.015,.139)
 slab(rail,-2.465,2.541,31.015,3.351,.868,.738)
 slab(salt,-2.465,3.008,31.015,3.401,.079,.782)
 for(let j=0;j<7;j++){
  const x=-3.831+j*.428
  post(j%2?green:wood,x,3.21,31.013,.193,.313)
  post(steel,x,3.413,31.013,.15,.102)
  post(paper,x,3.205,31.013,.197,.067)
 }
 for(let j=0;j<3;j++){
  const z=28.213+j*1.068
  slab(stone,-5.823,2.732,z,.953,1.229,1.009)
  raised(iron,-5.32,2.612,z,.817,.067)
  ring(steel,-5.271,2.612,z,.721,0,half)
  light(amber,-5.313,3.213,z,.034,.044,.386)
 }
 for(const z of [27.306,28.434])crate(11.803,z,1.08,.942,D,green)
 for(const z of [27.723,28.816])crate(15.792,z,.766,.928,D,wood)
 crate(14.187,30.883,.93,.718,D,rail)
 plaque(6.648,4.47,31.452,4.732,.783,'SUPPER ROOM','PLEASE RETURN YOUR PLATE',pi,1)

 const service=bank('Admissions / duty light')
 district=service
 light(amber,1.488,4.655,14.267,2.808,.044,.067)
 light(mint,5.018,3.284,17.757,.033,.124,.076)
 const porch=practical(service,1.766,5.239,15.032,0xffc481,5.48,6.75)
 const states={},titles={
  open:['ADMISSIONS OPEN','BED 07   /   REGISTERED',mint],
  quiet:['NIGHT SERVICE OFF','ROOMS IN USE   /   PLEASE PASS QUIETLY',red],
  relief:['RELIEF BEDS','CHECK IN WITH THE NIGHT TEAM',amber]
 }
 for(const [code,[title,detail,col]] of Object.entries(titles)){
  const state=bank('Admissions / '+code);states[code]=state;district=state
  slab(iron,1.504,4.918,14.206,2.891,.422,.132)
  plaque(1.504,4.916,14.122,2.745,.383,title,detail,pi,code==='open'?0:code==='quiet'?2:3)
  slab(iron,9.2,4.303,20.463,1.546,.28,.088)
  plaque(9.201,4.303,20.41,1.493,.241,title,'',pi,code==='quiet'?2:0)
  for(const x of [.092,2.915])light(col,x,4.914,14.125,.044,.345,.024)
  if(code==='open'){
   for(let j=0;j<4;j++)slab(j%2?linen:paper,10.419,3.024+j*.018,20.052,.271,.016,.193)
   slab(red,10.417,3.095,20.056,.109,.009,.059)
   lens(mint,10.634,3.188,20.371,.051,.283)
  }
 }
 concreteLights()
 function concreteLights(){
  const pools=[[-4.18,4.087,23.497,0xffbe8c,3.67,4.44],
   [9.009,4.838,18.172,0xffc790,4.27,5.81],[1.728,4.726,18.602,0xffbe90,6.87,5.707],
   [13.482,4.601,15.729,0xffbc72,2.813,4.515]]
  for(const data of pools)practical(west,...data)
 }
 finish()
 for(const [parent,entries] of signs)atlas(parent,entries)
 signs.clear();root.userData.signs=labelKeys
 let done=false,progress=0,prior=null,initialized=false
 const saturate=v=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0
 function update(b,flags={},dt=1/60){
  if(done)return
  moveRamp(b)
  const wetness=saturate(b?.weather),time=Number.isFinite(b?.time)?b.time:0,outcome=flags.outcome
  home.visible=!b||b.x<375;west.visible=!b||b.x>1083
  second.visible=!!flags.chair;reading.visible=!!flags.light
  service.visible=outcome!=='quiet'
  porch.intensity=5.32+Math.sin(time*15.382)*.043
  for(const k in states)states[k].visible=k===outcome
  flash.color.setScalar(.29+1.08*Math.pow(.5+.5*Math.sin(3.614*time),7))
  wetDeck.roughness=.492-.268*wetness
  if(outcome==='relief'){
   if(!initialized)progress=1
   if(prior!=='relief'&&initialized)progress=0
   progress=saturate(progress+saturate(dt)/1.19)
   const a=progress*progress*(3-2*progress)
   cot.visible=true;cot.scale.z=.075+.925*a
   cot.rotation.x=.694*(1-a)
   packageRoll.visible=a<.635
   packageRoll.position.z=20.433-1.029*a
   packageRoll.rotation.x=3.882*a
  }else{
   cot.visible=false;packageRoll.visible=true
   packageRoll.position.z=20.433;packageRoll.rotation.x=0
  }
  initialized=!!b;prior=outcome
 }
 function dispose(){
  if(done)return
  done=true;root.removeFromParent()
  for(const o of resources)o.dispose()
  resources.clear();root.clear()
 }
 update(null)
 return {root,update,dispose}
}
export {makePier51,walkPier51,stops51,views51}
