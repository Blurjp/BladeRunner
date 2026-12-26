// Wren. Local X points to the bow and +Z is starboard. These are the
// walking targets rather than the pilot's controls or Iris's own mark.
const seats51={
 board:{x:-2.8,z:.94,yaw:0},stern:{x:-4.01,z:0,yaw:-Math.PI/2},
 iris:{x:-1.18,z:.55,yaw:0},helm:{x:2.16,z:.14,yaw:-Math.PI/2}
}
function walkFerry51(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 // The outside ramp shares the final centimetre of the flush threshold.
 if(x>=-3.276&&x<=-2.324&&z>=1.007&&z<=1.60)return true
 if(x< -4.227||x>2.278||z< -1.058||z>1.061)return false
 if(x< -3.33&&Math.abs(z)>.992)return false
 if(x< -1.583&&z< -1.007)return false // folded stretcher
 if(x> -2.047&&x< -.313&&z< -.133)return false // Iris and radio
 if(x>=.047&&x<=.802&&Math.abs(z)>.506)return false // aft sill
 if(x>.802&&Math.abs(z)>.947)return false
 if(x>1.84&&z>.348)return false // engine telegraph
 if(x>1.814&&z< -.348)return false // breaker cabinet
 return true
}
function makeFerry51(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='Wren / crew transfer'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=51022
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
  transparent:true,opacity:.171,depthWrite:false}))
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
  mesh(parent,'Wren / enamel lettering',geo,labelsMat)
 }

 const D=1.4,linen=0xf1debb,wood=0x6e3a2b,honey=0xb47943,gun=0x23303a,brass=0xd49e4b
 const oval=(c,x,y,z,w,h,d,a=0,b=0,r=0)=>part(sphere,structure,c,x,y,z,w,h,d,a,b,r)

 const salt=0xc3bca4,ochreWhite=0xe4dcc3,paint=0xe8541e,blue=0x275a80,
  navy=0x102534,oxide=0x5f4136,grit=0x343e46,rope=0xb7925c,leather=0x754638
 function plaque(x,y,z,w,h,a,b='',yaw=0,ink=0,p=district,tilt=0){
  sign(x,y,z,w,h,a,b,yaw,ink,tilt,p)
 }
 function raised(c,x,y,z,d,h,material=structure){
  part(tube,material,c,x,y,z,d,h,d,0,0,half)
 }
 // Loft the hull over true longitudinal sections. Each chine gets
 // a separate strip of normals, with a low toe and a raised prow.
 const stations=[
  [-5.7,1.026],[-5.45,1.289],[-4.94,1.454],[-4.22,1.514],[-3.66,1.545],
  [-2.8,1.558],[-1.65,1.55],[.58,1.515],[1.814,1.47],[2.858,1.401],
  [3.692,1.259],[4.241,1.115],[4.813,.888],[5.263,.546],[5.531,.271],[5.7,.018]
 ]
 const surface=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.364,roughness:.514}))
 const seams=[
  [-.68,.041,0x101921],[-.447,.429,0x47342e],[-.321,.722,0x85391e],[-.15,.821,0x733324],
  [.114,.867,0x253843],[.148,.882,navy],[.305,.95,0x1b3242],[.442,.951,0x122632],
  [.495,.971,navy],[.934,.98,0x213744],[1.052,.994,blue],[1.11,.99,paint],
  [1.185,.997,iron],[1.206,1.018,0x101b22],[1.309,1.018,0x192833],[1.329,.999,steel],
  [1.4,1,grit]
 ]
 const P=[],C=[],I=[]
 function quad(a,b,c,d,tint){
  const i=P.length/3,col=new T.Color(tint)
  P.push(...a,...b,...c,...d)
  for(let i=0;i<4;i++)C.push(col.r,col.g,col.b)
  I.push(i,i+1,i+2,i+2,i+3,i)
 }
 const section=(i,j,s)=>{
  const [x,z]=stations[i],[u,w]=seams[j],toe=Math.max(0,1.4-u)
  return [x-Math.pow(Math.max(0,(x-3.3)/2.4),1.18)*.26*toe,u,z*s*w]
 }
 const m=stations.length-1,n=seams.length-1
 for(let i=0;i<m;i++){
  for(let j=0;j<n;j++)for(const s of sides)quad(section(i,j,s),section(i+1,j,s),
   section(i+1,j+1,s),section(i,j+1,s),seams[j][2])
  for(const j of [0,n])quad(section(i,j,-1),section(i+1,j,-1),section(i+1,j,1),section(i,j,1),seams[j][2])
 }
 for(const i of [0,m])for(let j=0;j<n;j++)quad(section(i,j,-1),section(i,j,1),section(i,j+1,1),section(i,j+1,-1),seams[j][2])
 const shell=own(new T.BufferGeometry())
 shell.setAttribute('position',new T.Float32BufferAttribute(P,3))
 shell.setAttribute('color',new T.Float32BufferAttribute(C,3))
 shell.setIndex(I);shell.computeVertexNormals()
 mesh(root,'Wren / shallow draft chine',shell,surface)
 district=group('Wren / stencilled hull')
 // Submerged foil and two guarded waterjets. All guards sit inside
 // the fender line so the pilot can come alongside a wall.
 for(const x of [-3.561,2.94]){
  for(const s of sides){
   slab(iron,x,-.667,s*.774,.54,1.133,.097,.229*s,0,.18)
   slab(blue,x-.066,-1.148,s*.624,.728,.095,1.307,.071*s,0,0)
   slab(rust,x-.066,-1.19,s*1.253,.728,.1,.061)
  }
 }
 for(const s of sides){
  raised(iron,-5.524,.018,s*.587,.616,.253)
  ring(steel,-5.658,.016,s*.587,.528,0,half)
  raised(black,-5.672,.016,s*.586,.423,.031)
  for(let k=-2;k<=2;k++)slab(iron,-5.697,.016+k*.071,s*.586,.016,.018,.327)
  plaque(-1.057,.81,1.536*s,1.821,.499,'W R E N','HARBOUR  /  TRANSFER   51',s===1?0:pi,0)
  for(let j=0;j<6;j++)slab(j%2?paint:salt,-3.569+.172*j,.867,1.53*s,.104,.428,.028,0,0,-.436)
  for(let j=0;j<44;j++){
   const x=-4.62+rand()*7.46
   const z=(x<1.0?1.515:1.512-.065*(x-1))*s
   slab(j%3?oxide:iron,x,.603+rand()*.437,z,.008+rand()*.022,.03+rand()*.168,.015)
  }
  for(const x of [-3.858,-1.595,1.509,3.107]){
   const z=(x<0?1.483:x<2?1.40:1.346)*s
   post(black,x,.949,z,.191,.649)
   for(let i=0;i<5;i++)post(iron,x,.739+i*.094,z,.212,.029)
   post(steel,x,1.259,z,.21,.088)
   beam(rope,.023,x,1.295,z,x-.074,1.518,z-.079*s)
  }
 }
 slab(iron,-5.691,.854,0,.025,.474,1.592)
 plaque(-5.708,.854,0,1.513,.394,'WREN','LOWER STREET',-half,1)
 // Coaming, stanchions and the gate recess on the boarding side.
 function rail(x,z,X,Z,h=.941){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/1.264)
  for(let i=0;i<=n;i++){
   const u=i/n,a=x+(X-x)*u,b=z+(Z-z)*u
   post(iron,a,D+h/2,b,.052,h)
   post(steel,a,D+.077,b,.091,.147)
   post(paint,a,D+h-.109,b,.063,.064)
   if(i%2===0)lens(cream,a,D+.169,b,.094,.046)
  }
  for(const [y,d,c] of [[.084,.077,iron],[.399,.024,steel],[h,.06,salt]])beam(c,d,x,D+y,z,X,D+y,Z)
 }
 rail(-3.664,-1.448,.341,-1.405)
 rail(-1.936,1.466,.341,1.405)
 for(const s of sides){
  rail(3.643,s*1.17,4.529,s*.923,.654)
  rail(4.529,s*.923,5.451,s*.168,.654)
  post(iron,4.521,1.547,s*.589,.139,.293)
  post(steel,4.521,1.71,s*.589,.246,.062)
  for(let j=0;j<4;j++)ring(rope,4.522,1.431+j*.049,s*.589,.424,half)
  post(iron,-2.8+s*.852,1.914,1.466,.112,1.044)
  lens(amber,-2.8+s*.852,2.462,1.466,.105,.102)
 }
 rail(5.451,-.168,5.451,.168,.654)
 const gates=[]
 for(const s of sides){
  const g=group('Boarding / sliding leaf',-2.8+s*.411,D,1.472)
  gates.push(g);district=g
  for(const j of [-.376,.376])slab(iron,j,.464,0,.051,.925,.063)
  for(const y of [.147,.453,.907])slab(y>.85?ochre:iron,0,y,0,.796,.054,.065)
  for(let j=-2;j<=2;j++)slab(j%2?paper:paint,j*.148,.456,.031,.077,.056,.017)
 }
 district=group('Weather deck / drains')
 slab(salt,-2.8,D+.009,1.47,1.615,.018,.24)
 for(let i=-5;i<=5;i++)slab(i%2?paint:iron,-2.8+i*.14,D+.023,1.468,.071,.008,.224,0,-.244)
 for(let j=0;j<17;j++){
  const x=-4.297+j*.277
  slab(j%2?stone:ash,x,D+.006,0,.269,.012,2.617)
  for(const s of sides){
   slab(black,x,D+.016,s*1.194,.242,.008,.123)
   for(let i=-1;i<=1;i++)slab(steel,x+.059*i,D+.021,s*1.194,.019,.008,.123)
  }
 }
 for(let j=0;j<18;j++)slab(j%3?ochre:iron,-4.31+j*.261,D+.017,.813,.201,.009,.026)
 slab(iron,-1.451,D+.011,.033,.715,.017,.66)
 for(let i=-3;i<=3;i++)slab(steel,-1.451,D+.024,i*.082,.611,.01,.024)
 plaque(-2.764,1.429,.317,.895,.306,'PILOTHOUSE  >','',0,1,district,-half)

 // Iris's handrail turns down into the deck. Its contact surface is
 // one metre above the grating and 35 cm to starboard of her boot mark.
 beam(salt,.057,-1.73,2.3715,-.46,-.63,2.3715,-.46)
 for(const x of [-1.73,-.63]){
  post(iron,x,1.875,-.46,.049,.984)
  post(steel,x,1.452,-.46,.073,.107)
  post(ochre,x,2.293,-.46,.062,.066)
 }
 // Hand litter. Two low retaining clips let a deckhand lift it off
 // the port rail without a strap dangling into the gangway.
 slab(navy,-2.627,1.962,-1.385,1.856,.497,.086)
 slab(paint,-2.627,1.947,-1.332,1.829,.444,.052)
 for(const k of sides){
  beam(steel,.045,-3.653,1.938+.234*k,-1.369,-1.589,1.938+.234*k,-1.369)
  for(const x of [-3.539,-1.701])beam(black,.056,x-.108,1.938+.234*k,-1.369,x+.108,1.938+.234*k,-1.369)
 }
 for(const x of [-3.291,-2.626,-1.984]){
  slab(iron,x,1.962,-1.302,.078,.579,.036)
  slab(steel,x,1.953,-1.277,.091,.078,.026)
 }
 slab(linen,-2.939,1.962,-1.297,.176,.047,.014)
 slab(linen,-2.939,1.962,-1.297,.047,.176,.014)
 plaque(-2.269,1.941,-1.286,.405,.156,'LITTER','2 CREW',0,2)
 // Aft wash shelter. Split cushions, rolling louvers, a clipped oilskin
 // and a thermos left tucked into the webbing under the rear window.
 district=group('Aft / storm shelter')
 slab(blue,-5.312,1.807,0,.132,.813,2.493)
 slab(iron,-5.318,2.919,0,.097,1.51,2.481)
 // Stern identification, weather louvers, life rings and running lamps.
 for(let j=0;j<7;j++)slab(j%2?steel:blue,-5.389,2.453+j*.099,0,.056,.042,1.33,0,0,.21)
 for(const s of sides){
  slab(blue,-5.402,2.87,s*1.133,.085,1.39,.092)
  slab(paint,-5.428,2.136,s*.645,.064,.089,1.22)
  light(s>0?mint:signal,-5.451,3.477,s*1.144,.057,.067,.249)
  light(red,-5.453,2.045,s*1.092,.048,.043,.261)
  ring(paint,-5.471,2.77,s*.862,.5,0,half)
  for(let i=0;i<4;i++)slab(cream,-5.495,2.77+.214*Math.cos(i*half),s*.862+.214*Math.sin(i*half),.083,.072,.082,0,0,0)
 }
 plaque(-5.402,3.298,0,1.788,.34,'WREN    /   51','',-half,1)
 pane(-5.246,2.909,.071,.041,1.039,1.925)
 for(let j=0;j<9;j++)slab(j%2?steel:stone,-5.216,2.503+j*.115,0,.077,.052,2.337,0,0,-.348)
 slab(salt,-4.566,3.615,0,1.948,.131,2.869)
 slab(blue,-4.567,3.706,0,1.947,.064,2.888)
 slab(iron,-3.587,3.606,0,.048,.209,2.853)
 light(amber,-4.437,3.536,0,.277,.026,1.398)
 plaque(-3.548,3.609,0,1.401,.171,'CREW    /    02','',half,0)
 for(const s of sides){
  slab(iron,-4.655,1.686,s*1.327,1.174,.569,.094)
  for(const x of [-5.146,-4.18,-3.734])post(iron,x,2.51,s*1.334,.066,2.227)
  pane(-4.638,2.763,s*1.329,1.013,1.428,.045)
  for(let j=0;j<11;j++)slab(j%3?steel:blue,-4.072,2.382+j*.104,s*1.339,.538,.054,.096,.386*s)
  for(const y of [1.984,2.229,3.411])slab(salt,-4.501,y,s*1.331,1.58,.069,.094)
  ring(paint,-4.271,2.559,s*1.416,.76)
  for(let j=0;j<4;j++)slab(cream,-4.271+.335*Math.cos(j*half),2.559+.335*Math.sin(j*half),s*1.416,.129,.084,.115,0,0,j*half)
  const z=s*.558
  slab(iron,-4.964,1.61,z,.585,.384,1.06)
  slab(blue,-4.973,1.839,z,.586,.126,1.079)
  slab(navy,-5.182,2.087,z,.124,.53,1.056,0,0,.083)
  for(const k of sides)slab(steel,-4.658,1.609,z+k*.392,.02,.164,.018)
  slab(steel,-4.652,1.706,z,.024,.051,.201)
  slab(iron,-4.619,1.981,z+.331*s,.104,.231,.044,0,0,-.273)
  slab(red,-4.606,2.073,z+.331*s,.079,.034,.051)
 }
 slab(iron,-5.137,3.192,-.84,.188,.081,.576)
 for(const z of [-.988,-.731]){
  post(steel,-5.059,3.193,z,.034,.181)
  beam(ochre,.129,-5.051,3.147,z,-4.888,2.598,z-.012)
  beam(iron,.134,-4.906,2.675,z,-4.889,2.626,z)
 }
 oval(ochre,-5.029,2.849,-.861,.205,.772,.363)
 oval(rust,-5.036,3.103,-.862,.187,.23,.28)
 slab(iron,-4.914,2.864,-.87,.016,.612,.014)
 slab(iron,-4.985,2.306,.918,.311,.037,.376)
 post(blue,-4.962,2.478,.919,.121,.328)
 post(steel,-4.962,2.674,.919,.118,.077)
 slab(salt,-5.174,3.429,.144,.181,.194,1.511)
 plaque(-5.071,3.426,.144,1.39,.153,'CLIP IN ON DEPARTURE','',half,3)
 // Cabin frame. The windshield leans inboard with a clear central
 // view from the helm. The aft door has no collidable lip.
 district=group('Pilothouse / pressure shell')
 slab(ash,1.943,1.407,0,3.032,.014,2.681)
 for(let j=0;j<9;j++)slab(iron,.599+.338*j,1.421,0,.024,.009,2.618)
 slab(salt,1.96,3.749,0,3.324,.138,2.867)
 slab(blue,1.96,3.844,0,3.324,.057,2.881)
 slab(dark,1.906,3.644,0,2.392,.083,.867)
 for(const s of sides)light(0xffcb89,1.73,3.591,s*.316,1.916,.026,.051)
 slab(steel,.441,1.412,0,.226,.021,1.596)
 slab(iron,.427,3.543,0,.175,.277,2.771)
 plaque(.333,3.539,0,1.556,.208,'WREN    /    51','',-half,1)
 for(const s of sides){
  const z=1.345*s
  slab(salt,.452,2.417,1.127*s,.115,2.023,.478)
  slab(blue,.445,1.719,1.121*s,.154,.382,.484)
  slab(iron,.452,2.407,.845*s,.177,2.018,.078)
  light(mint,.356,2.453,.845*s,.021,1.733,.025)
  slab(salt,2.041,1.926,z,3.216,1.036,.124)
  slab(blue,2.067,1.588,z+s*.068,3.239,.218,.039)
  slab(paint,2.135,1.762,z+s*.069,3.052,.057,.039)
  for(let j=0;j<5;j++)slab(j%2?paint:blue,.784+j*.184,2.054,z+s*.076,.105,.424,.035,0,0,-.427)
  plaque(2.536,2.031,z+s*.104,1.663,.389,'W R E N','51   /   TRANSFER',s===1?0:pi,0)
  pane(1.937,3.053,z,2.851,1.183,.041)
  for(const x of [.506,1.492,2.476,3.342])slab(iron,x,3.033,z,.078,1.248,.104)
  for(const y of [2.455,3.512])slab(iron,1.98,y,z,3.077,.094,.126)
  slab(salt,3.513,3.008,z,.112,1.317,.135,0,0,.303)
  beam(steel,.041,.652,2.326,1.246*s,3.219,2.326,1.246*s)
  for(const x of [.719,1.07,2.904,3.171])beam(iron,.037,x,2.326,1.243*s,x,2.326,z)
  slab(iron,1.091,3.328,1.27*s,.988,.143,.082)
  plaque(1.093,3.329,1.212*s,.877,.123,s===1?'STARBOARD':'PORT','',s===1?pi:0,0)
 }
 slab(salt,3.658,1.915,0,.165,1.028,2.487)
 slab(blue,3.761,1.634,0,.041,.243,2.421)
 slab(iron,3.711,2.42,0,.161,.108,2.765)
 pane(3.526,3.014,0,.042,1.238,2.713,0,0,.313)
 for(const z of [-1.305,-.62,.853,1.305])slab(iron,3.526,3.014,z,.104,1.304,.061,0,0,.313)
 slab(iron,3.384,3.598,0,.179,.141,2.786)
 slab(blue,3.594,3.734,0,.142,.146,2.856)
 for(const s of sides){
  slab(gun,3.645,3.616,s*.978,.157,.168,.528)
  light(cream,3.737,3.614,s*.977,.031,.112,.413)
 }
 const windshield=group('Windscreen / seal',3.701,2.478,.138)
 windshield.rotation.z=.313
 const wiper=group('Windscreen / wiper',.048,0,0,windshield)
 district=wiper
 beam(iron,.019,0,0,0,0,.634,.006)
 beam(black,.033,.013,.391,.005,.013,1.042,.008)
 // Pilot station. The outboard breaker panel and radio occupy the two
 // corners, preserving the sightline from the open door to the wheel.
 district=group('Wren / helm')
 slab(navy,3.209,1.929,.041,.779,.984,2.435)
 slab(iron,3.216,2.45,.02,.681,.188,2.457)
 slab(grit,3.227,2.562,.021,.591,.072,2.433)
 slab(blue,3.374,2.288,.015,.309,.391,2.466)
 for(const s of sides){
  slab(iron,2.739,1.877,s*.937,1.107,.907,.56)
  slab(ash,2.742,2.357,s*.932,1.141,.089,.614)
  for(let j=0;j<5;j++){
   slab(black,2.16,1.545+j*.105,.951*s,.059,.032,.335)
   slab(j===2?paint:steel,2.126,1.545+j*.105,.951*s,.035,.041,.126)
  }
 }
 // Recess the dais behind the wheel hub to avoid occluding spokes.
 slab(gun,2.953,2.473,.14,.264,.337,.603)
 raised(black,2.834,2.51,.14,.194,.212)
 raised(steel,2.786,2.51,.14,.092,.21)
 const wheel=group('Wheel / rudder',2.756,2.51,.14)
 district=wheel
 ring(black,0,0,0,.574,0,half)
 ring(steel,-.016,0,0,.51,0,half)
 for(let j=0;j<6;j++){
  const y=Math.cos(j*tau/6),z=Math.sin(j*tau/6)
  beam(steel,.029,-.051,y*.035,z*.035,-.004,y*.243,z*.243)
  beam(gun,.038,-.019,y*.129,z*.129,0,y*.24,z*.24)
  raised(brass,-.097,y*.052,z*.052,.017,.019)
 }
 raised(blue,-.063,0,0,.157,.064)
 raised(salt,-.098,0,0,.083,.013)
 raised(black,-.077,.205,.148,.057,.137)
 raised(ochre,-.151,.205,.148,.063,.025)
 slab(paint,-.019,.249,0,.063,.047,.058)
 const lever=group('Throttle / port and starboard',2.572,2.438,.888)
 district=lever
 for(const s of sides){
  const z=s*.065
  beam(steel,.033,0,0,z,0,.271,z)
  slab(gun,0,.246,z,.054,.111,.083)
  post(paint,0,.308,z,.07,.112,half)
  post(iron,0,.308,z+.056*s,.059,.014,half)
 }
 district=group('Pilot / instruments')
 slab(dark,2.573,2.418,.888,.645,.072,.373)
 for(const s of sides)slab(black,2.573,2.455,.888+s*.066,.537,.011,.042)
 for(let i=-4;i<=4;i++)light(i===0?amber:mint,2.571+i*.064,2.46,.733,.014,.008,i%2?.019:.043)
 plaque(2.568,2.466,1.119,.416,.074,'ASTERN    /    AHEAD','',half,0,district,-half)
 // A fixed north-up harbour chart and a physical travelling cursor.
 // Every lit line is geometry, including the shoals and turning basin.
 slab(iron,3.116,2.811,-.493,.139,.565,.774)
 slab(black,3.035,2.798,-.493,.032,.488,.717)
 for(let j=0;j<7;j++){
  light(0x123b41,3.016,2.611+j*.058,-.493,.008,.002,.647)
  light(0x123b41,3.015,2.786,-.792+j*.098,.009,.347,.003)
 }
 for(let j=0;j<9;j++){
  const z=-.786+j*.072
  for(const s of sides){
   const y=2.778+s*.078+.057*Math.sin(j*.68)
   light(s===1?0x3a8485:0x25656c,3.012,y,z,.008,.019,.066)
  }
  if(j%2===0)light(amber,3.003,2.776+.053*Math.sin(j*.68),z,.011,.012,.012)
 }
 plaque(3.001,3.001,-.492,.632,.061,'QUAY    /    NORTH REACH','',-half,0)
 const cursor=group('Plotter / position',2.997,2.777,-.653)
 district=cursor
 light(cream,0,0,0,.009,.029,.037)
 light(mint,0,0,.017,.012,.013,.036)

 district=group('Pilot / gauges')
 const needles=[]
 for(const [j,z] of [[0,.105],[1,.477]]){
  raised(iron,3.064,2.812,z,.346,.174)
  raised(black,2.974,2.812,z,.301,.012)
  ring(steel,2.967,2.812,z,.339,0,half)
  for(let k=-8;k<=8;k++){
   const a=k*.273
   light(k>5?glow:mint,2.961,2.812+.122*Math.cos(a),z+.122*Math.sin(a),.007,k%2?.017:.031,.006,a)
  }
  plaque(2.959,2.739,z,.136,.042,j===0?'M / S':'TURN','',-half,0)
  const needle=group(j===0?'Speed log':'Helm angle',2.953,2.812,z)
  district=needle
  light(j===0?amber:cream,0,.056,0,.009,.136,.012)
  raised(steel,-.009,0,0,.039,.021)
  needles.push(needle)
  district=needle.parent
 }
 slab(iron,3.093,2.756,.912,.141,.346,.378)
 light(0x1c5d6c,3.015,2.832,.912,.023,.111,.326)
 plaque(2.994,2.83,.912,.318,.091,'VHF  16','',-half,0)
 for(let j=0;j<4;j++)raised(j===3?paint:stone,2.985,2.691,.801+j*.078,.047,.087)
 for(let j=0;j<8;j++){
  const z=-1.165+j*.061
  slab(iron,2.509,2.414,z,.104,.021,.048)
  slab(j===0?red:salt,2.509,2.449,z,.062,.055,.026,0,0,(j%2?1:-1)*.37)
  light(j===2?amber:mint,2.691,2.412,z,.045,.012,.019)
 }
 post(iron,2.887,2.477,-.977,.325,.163)
 lens(0xa09e53,2.887,2.573,-.977,.26,.042)
 ring(black,2.887,2.587,-.977,.29,half)
 for(let i=0;i<12;i++)slab(iron,2.887+.104*Math.cos(i*pi/6),2.597,-.977+.104*Math.sin(i*pi/6),.029,.006,.007,0,-i*pi/6)
 slab(red,2.886,2.6,-.977,.161,.009,.013,0,-.423)
 // Saltproof antenna pedestal and running lights.
 district=group('Wren / array')
 for(const s of sides){
  slab(iron,1.945,4.079,s*.833,.116,.56,.087,-s*.499)
  slab(gun,2.956,3.945,s*1.176,.255,.174,.193)
  lens(s===1?mint:signal,2.956,4.091,s*1.176,.151,.163)
  post(steel,.966,4.359,s*.871,.029,1.126)
  post(black,.966,3.968,s*.871,.075,.172)
  post(iron,2.563,4.117,s*.523,.199,.539)
  post(black,2.563,4.357,s*.523,.249,.111)
  post(ochre,2.563,4.319,s*.523,.258,.025)
 }
 slab(iron,1.941,4.321,0,.158,.082,1.525)
 post(iron,1.94,4.478,0,.169,.291)
 const radar=group('Sweep / radar',1.94,4.67,0)
 district=radar
 slab(salt,0,0,0,.154,.152,1.554)
 slab(iron,.067,0,0,.027,.057,1.579)
 slab(blue,-.068,0,0,.03,.072,1.579)
 post(steel,0,.126,0,.088,.171)
 lens(amber,0,.249,0,.108,.157,true)
 // Motion pools. The hull remains in the player's local frame. Aftward
 // tracks age and spread while droplets follow short ballistic arcs.
 function pool(name,n,c,opacity){
  const mat=own(new T.MeshBasicMaterial({color:c,transparent:true,opacity,depthWrite:false}))
  const o=own(new T.InstancedMesh(sphere,mat,n))
  o.name=name;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(o);return o
 }
 const wake=pool('Wake / foil tracks',86,0x96bdbe,.29)
 const spray=pool('Spray / pressure bow',112,0xc3d9d3,.47)
 const wash=pool('Wash / transom',29,0x609897,.29)
 function place(o,i,x,y,z,l,h,w,a=0,g=0){
  tmp.position.set(x,y,z);tmp.rotation.set(0,a,g,'YXZ');tmp.scale.set(l,h,w)
  tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix)
 }
 const droplet=Array.from({length:spray.count},()=>[rand(),rand(),rand(),rand()])
 const glint=Array.from({length:wake.count},()=>[rand(),rand(),rand()])
 const clips=[
  [1.846,3.362,.25,0xffbe81,1.63,3.121],
  [-4.392,3.217,-.287,0xffcc93,.98,2.42]
 ]
 for(const [x,y,z,c,p,r] of clips){
  const l=new T.PointLight(c,p,r,1.94);l.position.set(x,y,z);root.add(l)
 }
 finish()
 for(const [parent,entries] of signs)atlas(parent,entries)
 signs.clear()
 root.userData.signs=labelKeys
 let dead=false,last=-1,metres=0
 const clamp=(x,l=0,h=1)=>Number.isFinite(x)?Math.min(h,Math.max(l,x)):0
 function update(t=0,{speed=0,steer=0,throttle=0,rain=0,wind=0,open=0}={}){
  if(dead)return
  const time=Number.isFinite(t)?t:0
  const v=clamp(speed,0,23),s=clamp(steer,-1,1),u=clamp(throttle,-1,1)
  const power=v/23,flow=Math.sqrt(power),gate=clamp(open),wet=clamp(rain),gust=clamp(wind)
  if(last>=0)metres=(metres+clamp(time-last,0,1)*v)%180
  last=time
  wheel.rotation.x=2.717*s
  lever.rotation.z=-.877*u
  for(let i=0;i<2;i++){
   const side=i?1:-1
   gates[i].position.x=-2.8+side*(.411+.859*gate)
   gates[i].position.z=1.475+.076*Math.min(1,gate*8)
  }
  radar.rotation.y=time*1.952
  wiper.rotation.x=wet>.025?1.29*Math.cos(time*(2.18+wet*2.69)):-1.29
  needles[0].rotation.x=4.36*power-2.18
  needles[1].rotation.x=1.889*s
  cursor.position.z=-.792+metres/180*.575
  cursor.position.y=2.778+.053*Math.sin(metres/180*5.44)
  cursor.rotation.x=-.472*s
  flash.color.setScalar(.23+1.724*(.5+.5*Math.sin(time*5.595))**7)
  structure.roughness=.641-.229*wet
  surface.roughness=.451-.164*wet
  const moving=v>.08
  wake.visible=wash.visible=moving
  spray.visible=v>1.6
  if(!moving)return
  wake.material.opacity=.086+.297*flow
  wash.material.opacity=.083+.27*flow
  spray.material.opacity=.087+.356*flow
  for(let i=0;i<wake.count;i++){
   const side=i%2?1:-1,[phase,a,b]=glint[i],age=(phase+metres/18)%1
   const x=4.728-age*17.949
   const z=(.953+Math.min(.584,age*5.02)+age*2.84*flow+age*.842*a)*side+2.166*age*age*s
   const swell=Math.sin(pi*age)**.43
   place(wake,i,x,.018+.05*b,z,.055+swell*(.928+1.29*b)*flow,.017+.056*a*flow,
    .025+.26*a*swell*flow,side*(.221+a*.227))
  }
  for(let i=0;i<wash.count;i++){
   const age=(i*.618034+metres/12)%1,side=i%2?1:-1
   place(wash,i,-5.414-age*11.42,.021,side*(.49+age*.686)+age*age*1.568*s,
    .071+1.53*flow,.019+.074*flow,.082+(.49+.328*Math.sin(age*pi))*flow,.103*side)
  }
  if(spray.visible){
   for(let i=0;i<spray.count;i++){
    const side=i%2?1:-1,[phase,a,b,c]=droplet[i]
    const age=(phase+time*(1.64+.701*a))%1
    const height=.14+flow*(1.208+.38*gust)*c
    const y=.055+4*height*age*(1-age)
    const x=4.746-.677*a-age*(.658+v*.25)
    const z=side*(1.033+a*.261+(1.17+1.976*b)*age*flow)+age*age*gust*.492
    const scale=.022+.052*flow*(1-age)
    place(spray,i,x,y,z,scale*(1.493+2.12*b),scale*.646,scale*.74,side*.341,Math.atan2(-height*4*(1-2*age),1+v*.22))
   }
   spray.instanceMatrix.needsUpdate=true
  }
  wake.instanceMatrix.needsUpdate=wash.instanceMatrix.needsUpdate=true
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent()
  for(const o of resources)o.dispose()
  resources.clear();root.clear()
 }
 update()
 return {root,update,dispose}
}
export {makeFerry51,walkFerry51,seats51}

