// Floor queries use metres in the North Apron frame. Yaw zero faces -Z.
// Lift shaft is deliberately absent from the walking graph during a ride.
const points49={
 top:{x:40.6,z:-4.5,yaw:-Math.PI/2},
 stairs:{x:44.5,z:-7,yaw:0},
 bottom:{x:44.5,z:-25,yaw:0},
 door:{x:44.5,z:-27.3,yaw:0},
 liftTop:{x:47.4,z:-6.5,yaw:-Math.PI/2},
 liftBottom:{x:49.5,z:-8.65,yaw:Math.PI},
 street:{x:44.5,z:-33,yaw:Math.PI/2},
 front:{x:25,z:-33,yaw:Math.PI/2},
 kitchen:{x:17,z:-26,yaw:Math.PI},
 laundry:{x:26.7,z:-26,yaw:Math.PI},
 pump:{x:38,z:-26,yaw:-Math.PI/2}
}
// Interior rectangles are already inset by the walker's shoulder radius.
const paths49=[
 [42.26,50.73,-28.03,-24.31],[43.695,45.305,-31.11,-27.93],
 [48.39,50.61,-24.62,-8.305],[12.93,50.74,-37.03,-30.903],
 [13.35,20.63,-30.03,-22.86],[18.74,20.04,-31.05,-29.91],
 [23.35,32.64,-30.03,-22.86],[28.24,29.56,-31.05,-29.91],
 [35.35,41.32,-30.03,-22.86],[36.04,37.36,-31.05,-29.91]
]
const obstacles49=[
 // kitchen / counter, cook's space, stove, cupboard, baskets
 [15.28,18.72,-25.21,-24.27],[16.59,17.41,-24.32,-23.62],
 [13,14.02,-28.42,-23.9],[14.18,16.25,-23.6,-22.4],
 [19.88,21.05,-27.65,-25.53],[13.84,17.57,-30.64,-29.85],
 // laundry / rinse trough, banks of washers, folding station
 [25.7,27.7,-25.34,-24.21],[25.58,27.82,-24.263,-23.88],
 [23,24.29,-29.23,-24.06],[31.56,33.04,-28.58,-23.31],
 [25.2,27.17,-30.57,-29.45],[28.7,30.66,-23.81,-22.44],
 // pump / pressure bank, accumulator cylinders, relay cabinet
 [40.27,41.77,-28.55,-23.31],[35,36.36,-26.63,-23.57],
 [39.77,40.81,-27.83,-26.22], // plate shelf, including lever sweep
 [37.46,39.96,-23.66,-22.43],[38.13,40.61,-30.58,-29.88],
 // street furniture
 [12.46,13.47,-35.43,-32.55],[17.13,18.86,-37.42,-36.11],
 [22.16,23.19,-31.56,-30.34],[31.35,33.09,-37.41,-36.26],
 [34.04,35,-31.53,-30.37],[48.92,51.1,-32.43,-30.37],
 [47.16,49.45,-37.43,-36.21]
]
function floor49(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 if(x>=40&&x<42.36&&z>=-6.235&&z<=-2.97)return 0
 if(x>=42.29&&x<=50.61&&z>=-7.649&&z<=-2.27&&(x<=47.726||z>=-4.65))return 0
 if(x>=43.213&&x<=45.787&&z>=-24.55&&z<=-7.48){
  // Two 23-step runs plus a level resting platform. Interpolate at the
  // centre of the nosing so third-person camera motion stays continuous.
  const s=Math.min(7.13,Math.max(0,-z-8))+Math.min(7.13,Math.max(0,-z-16.87))
  return s===0?0:s>=14.26?-6.9:-s*3.45/7.13
 }
 let path=false
 for(const p of paths49)if(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3]){path=true;break}
 if(!path)return null
 for(const p of obstacles49)if(x>p[0]-.284&&x<p[1]+.284&&z>p[2]-.284&&z<p[3]+.284)return null
 return -6.9
}
function makeLower49(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='Lower Street / night kitchens'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=49032
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 function group(name,x=0,y=0,z=0,p=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 function mesh(p,name,geo,mat,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 const unit=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12)),
  sphere=own(new T.SphereGeometry(.5,18,12)),hoop=own(new T.TorusGeometry(.43,.07,7,26))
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
 const labels=[],labelsMat=own(new T.MeshBasicMaterial({vertexColors:true}))
 function sign(x,y,z,w,h,top,bottom='',yaw=0,ink=0,turn=0){
  labels.push({x,y,z,w,h,top,bottom,yaw,ink,turn})
  labelKeys.push(top)
 }
 function atlas(){
  const cols=4,rows=Math.ceil(labels.length/cols),W=512,H=128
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
    g.fillStyle=accent[ink];g.fillRect(11,10,8,H-20)
    g.textAlign='left';g.textBaseline='middle'
    g.font='bold '+(bottom?57:78)+'px sans-serif'
    g.fillText(top,34,bottom?50:67,450)
    if(bottom){
     g.fillStyle=ink===3?'#572b17':'#ffefd0';g.font='bold 25px monospace';g.fillText(bottom,36,98,454)
    }
    for(let j=0;j<210;j++){
     g.fillStyle=j%2?'#0b161929':'#fee4bb14'
     g.fillRect(22+480*rand(),115*rand(),rand()*6,1.8)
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
  mesh(root,'Enamel signs and flight tags',geo,labelsMat)
 }
 const D=-6.9,sea=-9
 const linen=0xe5dac3,wood=0x703a23,honey=0xd88939,green=0x23605b
 const floor=(x,z,w,d,y=D,c=ash)=>{
  slab(c,x,y-.145,z,w,.29,d)
  slab(iron,x,y-.327,z,w-.127,.085,d-.131)
 }
 function guard(x,y,z,X,Y,Z,run=2.04){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/run)
  for(let i=0;i<=n;i++){
   const u=i/n,xx=x+(X-x)*u,yy=y+(Y-y)*u,zz=z+(Z-z)*u
   slab(iron,xx,yy+.456,zz,.067,1.174,.067)
   slab(steel,xx,yy+.097,zz,.103,.058,.103)
  }
  for(const h of [.22,.57,1.057])beam(h>1?ochre:iron,h>1?.069:.044,x,y+h,z,X,Y+h,Z)
 }
 function bollard(x,z,level=D){
  post(iron,x,level+.338,z,.31,.676)
  post(steel,x,level+.705,z,.473,.115)
  post(ochre,x,level+.511,z,.324,.067)
 }
 function plate(x,y,z,r,c=linen){
  post(c,x,y,z,r,.029)
  ring(ochre,x,y+.017,z,r,half)
 }
 // Extension on the other side of the apron guardrail. A rest landing
 // splits the 46 anti-slip steps. No beam projects above a tread.
 district=group('Landing 2 / switch house')
 floor(45,-5,6,6,0)
 floor(49.5,-3.5,3,3,0)
 for(let i=0;i<12;i++)slab(steel,42.38+i*.734,.004,-3.46,.036,.007,2.773)
 guard(42.044,0,-2.11,50.898,0,-2.11)
 guard(50.899,0,-2.11,50.899,0,-5.039)
 guard(42.066,0,-2.09,42.066,0,-2.61)
 guard(42.066,0,-6.609,42.066,0,-7.886)
 guard(42.069,0,-7.89,42.89,0,-7.89)
 guard(46.137,0,-7.89,47.928,0,-7.89)
 for(const x of [42.89,46.11]){
  post(iron,x,1.82,-7.94,.129,3.665)
  light(mint,x,2.017,-7.862,.084,1.603,.037)
  for(const [a,b] of [[0,0],[-3.45,-8.87]]){
   guard(x,a,-8+b,x,a-3.45,-15.13+b)
   beam(iron,.226,x,a-.245,-8+b,x,a-3.695,-15.13+b,unit)
   beam(mint,.026,x,a+.834,-8+b,x,a-2.616,-15.13+b,unit,lamp)
  }
  guard(x,-3.45,-15.13,x,-3.45,-16.87)
  post(iron,x,-6.22,-16,.272,6.466)
 }
 slab(iron,44.5,3.192,-7.94,3.709,.876,.136)
 sign(44.5,3.183,-7.861,3.622,.772,'LOWER STREET','46 STEPS     /     LIFT  >',0,1)
 sign(44.5,.012,-6.655,2.572,.661,'LOWER STREET','',0,3,-half)
 for(let i=0;i<46;i++){
  const h=-(i+.5)*.15,z=-8-(i+.5)*.31-(i>=23?1.74:0)
  slab(i%2?ash:stone,44.5,h-.086,z,3.27,.172,.31)
  slab(ochre,44.5,h+.004,z-.126,3.25,.009,.034)
  for(const s of sides)light(i%5?mint:amber,44.5+s*1.386,h+.01,z-.125,.342,.014,.045)
 }
 floor(44.5,-16,3.284,1.74,-3.45)
 floor(46.5,-26.25,9,4.5)
 floor(49.5,-16,3,16)
 floor(44.5,-29.5,3,2)
 guard(42.112,D,-28.5,42.112,D,-24.094)
 guard(42.114,D,-24.094,42.88,D,-24.094)
 guard(46.119,D,-24.094,48.079,D,-24.094)
 for(const x of [48.076,50.918]){
  guard(x,D,-23.98,x,D,-8.04)
  for(const z of [-22,-17,-12]){
   post(iron,x,-7.33,z,.133,4.16)
   lens(cream,x,-5.151,z,.189,.397)
  }
 }
 guard(50.918,D,-28.41,50.918,D,-23.98)
 for(let i=0;i<11;i++)slab(paper,49.5,D+.007,-9.1-i*1.33,.413,.011,.065)
 // Through-door lift. Depart west from the car at apron level, north
 // at the lower landing. No animation teleports the structural frame.
 const liftCar=group('Lift 2 / platform',49.5,0,-6.5)
 for(const s of sides)for(const k of sides){
  const x=49.5+1.435*s,z=-6.5+1.429*k
  slab(iron,x,-1.732,z,.194,13.454,.192)
  slab(steel,x-.094*s,-1.651,z-.097*k,.043,12.45,.039)
  light(s===k?amber:mint,x+.102*s,-1.42,z,.024,10.641,.066)
 }
 for(const y of [-6.91,-4,-.05,3.18]){
  slab(steel,49.5,y,-5.038,2.81,.189,.16)
  slab(steel,50.96,y,-6.5,.141,.182,2.866)
 }
 slab(iron,49.5,4.44,-6.5,3.32,.622,3.294)
 for(const s of sides){
  ring(ochre,49.5+s*.679,4.857,-6.5,1.093,0,half)
  post(iron,49.5+s*.679,4.857,-6.5,.646,.358,0,0,half)
  post(iron,49.5+s*1.43,-1.011,-5.987,.044,10.73)
  beam(iron,.051,49.5+s*.679,4.694,-5.988,49.5+s*1.43,4.364,-5.987)
 }
 sign(47.833,3.301,-6.5,2.77,.777,'LIFT   02','LOWER STREET',-half,0)
 sign(49.5,-3.72,-8.104,2.77,.777,'LIFT   02','NORTH APRON',pi)
 slab(iron,47.97,3.3,-6.5,.227,.824,2.902)
 slab(iron,49.5,-3.707,-8.011,2.84,.835,.159)
 for(const [x,y,z] of [[47.883,1.217,-5.113],[50.863,D+1.217,-8.124]]){
  slab(iron,x,y,z,.184,.578,.18)
  light(mint,x-.067,y+.096,z-.065,.096,.088,.092)
  light(amber,x-.067,y-.074,z-.065,.096,.088,.092)
 }
 district=liftCar
 floor(0,0,2.693,2.693,0,steel)
 slab(iron,0,2.743,0,2.697,.136,2.695)
 light(cream,0,2.669,0,1.966,.034,.392)
 for(const s of sides)for(const k of sides)slab(iron,1.286*s,1.338,1.286*k,.126,2.671,.125)
 pane(1.324,1.333,0,.035,2.476,2.448)
 pane(0,1.331,1.316,2.479,2.47,.046)
 for(const y of [.222,.966]){
  slab(enamel,1.288,y,0,.09,.096,2.59)
  slab(enamel,0,y,1.288,2.588,.096,.09)
 }
 for(let j=0;j<10;j++)slab(ash,0,.005,-1.02+.227*j,2.43,.009,.022)
 const topGate=group('Upper gate',48.006,0,-6.5)
 const lowGate=group('Lower gate',49.5,D,-8.017)
 for(const g of [topGate,lowGate]){
  district=g
  for(let j=0;j<10;j++)slab(iron,-1.179+j*.262,.559,0,.048,1.132,.057)
  slab(ochre,0,1.107,0,2.516,.091,.084)
 }
 topGate.rotation.y=-half
 // The old lock sits on the moving leaf, not the jamb. All addresses
 // in this group are local to its closed centre on the lower floor.
 district=group('Lower Street / iron threshold')
 for(const [x,w] of [[42.653,1.306],[48.348,5.303]]){
  slab(iron,x,D+1.781,-28.89,w,3.566,.453)
  for(let k=0;k<Math.floor(w/.242);k++)slab(enamel,x-w/2+.121+k*.242,D+1.82,-28.627,.067,3.31,.056)
 }
 slab(ash,44.5,D+3.128,-28.883,2.44,.928,.452)
 for(const x of [43.308,45.693]){
  slab(iron,x,D+1.339,-28.368,.108,2.689,.104)
  light(amber,x,D+1.517,-28.305,.044,1.904,.026)
 }
 slab(iron,44.49,D+2.691,-28.462,2.786,.165,.311)
 slab(steel,44.5,D+3.574,-28.953,3.79,.211,3.32)
 guard(43.098,D,-28.49,43.098,D,-30.544)
 guard(45.902,D,-28.49,45.902,D,-30.544)
 sign(44.5,D+3.089,-28.603,2.607,.558,'LOWER STREET','TIDE HOUSE     /     03',0,1)
 sign(44.5,D+3.089,-29.13,2.607,.55,'LOADING BAY','STEPS  ^    /    LIFT  >',pi)
 const doorPanel=group('Tide House / sliding iron door',44.5,D,-28.5)
 district=doorPanel
 slab(canal,0,1.294,0,2.407,2.572,.132)
 for(let j=-4;j<=4;j++)slab(enamel,j*.262,1.28,.079,.053,2.351,.046)
 for(const h of [.141,.366,1.996,2.389])slab(iron,0,h,.083,2.328,.088,.057)
 for(let j=-3;j<4;j++)for(const y of [.149,2.381])post(steel,j*.31,y,.123,.031,.023,half)
 slab(iron,0,1.576,.102,1.102,.534,.047)
 for(const h of [1.411,1.741])for(const x of [-.162,.162])slab(ochre,x,h,.134,.22,.035,.019)
 for(const x of [-.27,-.054,.27])slab(ochre,x,1.576,.134,.029,.359,.019)
 slab(ochre,.175,1.576,.134,.206,.035,.019)
 slab(iron,.941,1.094,.109,.313,.556,.067)
 post(ochre,.97,1.08,.15,.174,.039,half)
 post(black,.97,1.097,.174,.059,.005,half)
 slab(black,.97,1.065,.176,.028,.067,.005)
 ring(steel,.694,1.022,.221,.198)
 post(ochre,.694,1.12,.163,.062,.122,half)
 part(sphere,structure,paper,.97,1.298,.144,.043,.058,.013)
 slab(paper,.97,1.242,.145,.011,.079,.013)

 district=group('Lower Street / canal promenade')
 floor(31.8,-33.98,38.6,6.96)
 // The Tide House bridge now meets the promenade at grade. The
 // crossing has handrails of its own at 24.765 and 27.235 metres.
 guard(12.57,D,-37.39,24.704,D,-37.39)
 guard(27.296,D,-37.39,51.06,D,-37.39)
 for(const x of [12.57,51.06])guard(x,D,-37.39,x,D,-30.54)
 guard(46.03,D,-30.59,51.07,D,-30.59)
 guard(41.65,D,-30.59,42.99,D,-30.59)
 for(const z of [-36.04,-31.82]){
  slab(dark,31.8,D+.004,z,38.6,.006,.128)
  for(let i=0;i<100;i++)slab(stone,12.66+i*.386,D+.009,z,.044,.008,.126)
 }
 for(let i=0;i<19;i++){
  const x=13.47+i*2.03
  slab(iron,x,D+.004,-33.98,.021,.007,6.754)
  if(i%3===0&&i!==6){
   post(iron,x,-8.31,-36.58,.55,2.62)
   slab(iron,x,D+1.16,-37.39,.164,2.623,.17)
   slab(iron,x,D+2.38,-37.228,.18,.138,.529)
   lens(mint,x,D+2.22,-37.034,.218,.254)
   for(let j=0;j<7;j++)light(0x294447,x+rand()*.28,D+.013,-36.86+rand()*.793,.042,.004,.076+rand()*.3)
  }
  for(let j=0;j<3;j++)slab(ochre,x-.7+j*.115,D+.011,-36.58,.047,.012,.37,0,-.43)
 }
 function crate(x,z,h=D,c=wood,w=.837){
  slab(c,x,h+.324,z,w,.644,.739)
  for(const s of sides){
   slab(iron,x+w*.39*s,h+.322,z,.056,.693,.76)
   slab(steel,x,h+.32,z+.375*s,.246,.124,.011)
  }
  for(let i=0;i<4;i++)slab(iron,x,h+.127+i*.137,z,w+.004,.013,.744)
 }
 for(const [x,z] of [[12.97,-34.8],[18.36,-36.658],[22.669,-31.11],[32.31,-36.73],[34.52,-31.07],[49.52,-31.13],[48.1,-36.79]]){
  crate(x,z,D,rand()<.5?green:wood)
  crate(x,z,D+.683,rand()<.5?ash:rust,.762)
 }
 for(const x of [17.52,31.65,49.06])bollard(x,-36.83)
 slab(iron,12.988,D+1.165,-33.149,.594,2.18,1.014)
 sign(13.295,D+1.492,-33.149,.972,.353,'END OF PIER','',half,2)
 sign(50.484,D+1.476,-31.545,1.638,.462,'KITCHEN  32 m','PUMPS   /   LAUNDRY',-half,1)
 post(iron,50.605,D+1.205,-31.595,.088,2.419)
 slab(iron,50.55,D+1.476,-31.545,.101,.512,1.73)
 // The western three pontoons are now full interiors in berth50.
 district=group('Low tide / moorings')
 for(let i=3;i<7;i++){
  const x=14+i*6.9,h=2+(i*3%4),z=-46-rand()*1.33
  slab(i%2?iron:canal,x,sea+1.5*h,z,6.712,h*3,5.96)
  slab(ash,x,sea+.415,z+2.971,6.764,.583,2.519)
  slab(ochre,x,sea+.598,z+4.241,6.712,.107,.117)
  for(let k=0;k<h;k++){
   const y=sea+1.622+k*3
   slab(stone,x,y+1.28,z+3.018,6.758,.167,1.114)
   for(let j=0;j<3;j++){
    const a=x-2.125+j*2.072
    slab(black,a,y,z+3.006,1.867,1.763,.141)
    if(rand()>.34)light([0xb66037,0xffcf8b,0x427982,0x376074][4*rand()|0],a,y,z+3.093,1.73,1.621,.08)
    slab(iron,a,y,z+3.156,.082,1.711,.061)
    slab(iron,a,y+.384,z+3.156,1.798,.067,.056)
    if(rand()<.32)slab(stone,a,y+.53,z+3.197,1.74,.626,.06)
    else slab(iron,a+.413,y-.537,z+3.173,.324+rand()*.444,.636,.163)
   }
   post(rust,x+3.058,y,z+3.214,.135,3)
   post(steel,x+3.058,y+.894,z+3.214,.184,.11)
  }
  slab(iron,x-.69,sea+h*3+.519,z,2.316,1.037,1.65)
  post(steel,x+1.589,sea+h*3+.965,z,.075,2.12)
  lens(signal,x+1.589,sea+h*3+2.09,z,.146,.189,true)
 }
 for(const x of [32.79,36.55])beam(iron,.084,x,-4.74,-43.98,x,-4.74,-41.93)
 slab(iron,34.67,-4.74,-41.927,4.781,.916,.133)
 sign(34.67,-4.74,-41.84,4.673,.805,'<  TIDE HOUSE','FOOTBRIDGE    /    01 - 06',0,1)
 const launch=group('Pilot launch / canal watch',43.15,sea,-39.73)
 district=launch
 slab(iron,0,.133,0,6.846,.637,1.967)
 slab(rust,0,.183,0,6.933,.166,1.991)
 slab(stone,0,.476,0,6.62,.088,1.871)
 slab(enamel,1.199,1.067,0,2.22,1.188,1.565)
 light(amber,1.199,1.423,0,2.246,.461,1.574)
 for(const s of sides)for(const a of [-1,0,1])slab(iron,1.199+a*1.071,1.425,s*.788,.091,.548,.056)
 slab(iron,1.201,1.731,0,2.489,.128,1.792)
 post(iron,1.174,2.126,0,.047,.816)
 lens(signal,1.174,2.54,0,.142,.124,true)
 for(const x of [-2.151,-.95])crate(x,0,.543)
 for(const x of [-2.65,-.45,1.69,2.74])ring(black,x,.342,1.034,.483)
 // Three tenancies beneath the apron, each a separate culling volume.
 function room(name,subtitle,a,b,hole,ink,c){
  district=group(name)
  const x=(a+b)/2,w=b-a
  floor(x,-26.45,w,8.1,D,c)
  for(const xx of [a,b])slab(stone,xx,D+1.857,-26.45,.123,3.714,8.16)
  slab(c,x,D+1.831,-22.391,w,3.662,.118)
  slab(iron,x,D+3.721,-26.539,w+.094,.197,8.543)
  for(const [u,v] of [[a,hole-1.062],[hole+1.062,b]]){
   const width=v-u,mid=(u+v)/2
   slab(c,mid,D+.35,-30.486,width,.701,.179)
   pane(mid,D+1.632,-30.487,width,1.887,.051)
   for(let j=0;j<Math.ceil(width/1.17);j++){
    const px=u+j*width/Math.ceil(width/1.17)
    slab(iron,px,D+1.687,-30.494,.051,2.266,.141)
   }
   for(const y of [.713,2.209,2.592])slab(iron,mid,D+y,-30.49,width,.08,.164)
  }
  for(const s of sides){
   slab(iron,hole+s*1.066,D+1.348,-30.485,.125,2.697,.236)
   light(ink===1?amber:mint,hole+s*1.073,D+1.633,-30.616,.037,1.599,.028)
  }
  slab(c,x,D+3.117,-30.491,w,1.065,.211)
  slab(dark,x,D+3.17,-30.633,4.662,.777,.129)
  sign(x,D+3.17,-30.712,4.542,.706,name,subtitle,pi,ink)
  slab(iron,x,D+3.599,-31.577,w+.079,.139,2.436)
  light(ink===1?cream:mint,x,D+3.509,-32.473,w-.644,.047,.078)
  for(let j=1;j<7;j++)slab(iron,x,D+.003,-30.23+j*1.093,w-.163,.004,.018)
  for(const s of sides){
   const u=x+w*.319*s
   slab(iron,u,D+3.539,-26.487,.136,.255,7.984)
   slab(iron,u,D+3.332,-26.487,.375,.151,2.575)
   light(ink===1?cream:mint,u,D+3.237,-26.487,.266,.066,2.38)
  }
  for(let j=0;j<4;j++)slab(steel,hole-.74+.486*j,D+.012,-30.876,.263,.021,.074)
 }

 // A kitchen running on salvaged induction plates. Whoever was in the
 // middle of setting the table has left their own place unset.
 room('NIGHT KITCHEN','HOT PLATES    /    LOWER STREET   01',13,21,19.39,1,wood)
 slab(honey,17,D+.856,-24.74,3.44,.088,.94)
 for(const s of sides){
  slab(steel,17,D+.839,-24.74+s*.472,3.448,.05,.012)
  for(const r of sides)slab(iron,17+s*1.551,D+.42,-24.74+r*.342,.084,.84,.084)
 }
 for(let i=0;i<6;i++){
  const x=15.62+.31*(i%3),z=-24.88+.339*(i/3|0)
  if(i!==2)plate(x,-5.982,z,.278)
  slab(wood,x,-5.999,z,.281,.011,.308)
  for(const off of [-.139,.139])slab(iron,x+off,-5.987,z,.007,.048,.295)
 }
 // Seventh bread roll and a spare spoon beside the bell.
 part(sphere,structure,ochre,16.631,-5.949,-24.885,.23,.096,.118,0,-.321)
 for(let j=-1;j<=1;j++)slab(paper,16.631+j*.043,-5.903,-24.885+j*.009,.009,.006,.059,0,.179)
 for(let j=0;j<4;j++)plate(17.822,-5.982+.039*j,-24.697,.347)
 part(sphere,structure,steel,17.676,-5.986,-25.054,.086,.019,.053)
 slab(steel,17.806,-5.988,-25.054,.205,.012,.018)
 slab(wood,18.33,-4.441,-24.77,.109,.097,4.597)
 post(iron,18.33,-3.827,-24.777,.034,1.184)
 slab(iron,13.515,D+.464,-26.16,.98,.928,4.256)
 slab(steel,13.519,D+.946,-26.16,.989,.057,4.265)
 for(let j=0;j<4;j++){
  const z=-27.788+j*1.028
  post(black,13.498,D+.992,z,.764,.033)
  lens(glow,13.498,D+1.018,z,.657,.021)
  post(steel,13.498,D+1.222,z,.614,.404)
  post(iron,13.498,D+1.447,z,.65,.047)
  post(black,13.498,D+1.488,z,.11,.069)
  for(const s of sides)slab(black,13.498,D+1.318,z+s*.337,.219,.075,.111)
  slab(black,14.017,D+.43,z,.018,.586,.951)
  light(0x824026,14.03,D+.425,z,.013,.363,.751)
  beam(steel,.035,14.068,D+.707,z-.376,14.068,D+.707,z+.376)
 }
 slab(steel,13.688,D+2.618,-26.162,1.31,.448,4.526)
 light(cream,14.256,D+2.381,-26.162,.078,.032,4.288)
 for(const [x,z,w] of [[15.21,-22.941,2.018],[15.693,-30.181,3.642]]){
  slab(wood,x,D+.457,z,w,.915,.652)
  slab(linen,x,D+.943,z,w,.087,.694)
  for(let i=0;i<6;i++){
   const u=x-w*.406+i*w*.161
   post(i%2?green:rust,u,D+1.151,z,.247,.31)
   post(ochre,u,D+1.32,z,.257,.036)
   post(linen,u,D+1.184,z,.249,.136)
  }
 }
 for(let j=0;j<3;j++)crate(20.42,-26.15,D+.683*j)
 crate(20.42,-27.12,D,green)
 for(let j=0;j<9;j++)slab(honey,13.62+j*.847,D+1.233,-22.481,.021,2.208,.033)
 slab(iron,17,D+2.02,-22.57,3.652,.955,.12)
 sign(17,D+2.03,-22.645,3.576,.776,'COME IN WET','BREAD   /   TEA   /   BEAN STEW',pi,1)
 light(amber,17,D+2.63,-22.749,3.701,.057,.064)
 // Continuous pipe rails through the unheated laundry. A small cutout
 // over the trough keeps room for the interactive sheet.
 room('LINEN EXCHANGE','RINSE     /     REPAIR    /    RETURN',23,33,28.9,0,enamel)
 slab(iron,26.7,D+.367,-24.79,1.876,.734,1.001)
 slab(0x247881,26.7,-6.363,-24.79,1.832,.028,.89)
 for(const s of sides){
  slab(linen,26.7,D+.768,-24.79+s*.489,1.98,.304,.102)
  slab(linen,26.7+s*.95,D+.768,-24.79,.08,.304,.901)
  post(steel,26.7+s*.64,D+.568,-24.046,.072,1.135)
  beam(steel,.07,26.7+s*.64,D+1.12,-24.046,26.7+s*.64,D+1.12,-24.476)
  post(enamel,26.7+s*.64,D+1.079,-24.462,.093,.113)
 }
 slab(steel,26.7,D+.842,-24.046,2.173,.069,.211)
 for(let j=0;j<3;j++){
  post(j===2?ochre:enamel,26.452+j*.219,D+.985,-24.049,.172,.217)
  ring(linen,26.452+j*.219,D+1.097,-24.049,.181,half)
 }
 sign(26.7,D+.438,-25.361,1.31,.308,'CHECK POCKETS','',pi,2)
 for(let j=0;j<4;j++)for(let k=0;k<2;k++){
  const y=D+.593+k*1.2,z=-28.528+j*1.274
  slab(j%2?stone:paper,23.61,y,z,1.042,1.159,1.228)
  beam(iron,.834,24.13,y-.092,z,24.238,y-.092,z)
  ring(steel,24.237,y-.092,z,.809,0,half)
  beam(canal,.571,24.237,y-.092,z,24.25,y-.092,z)
  for(let a=0;a<4;a++)light(a===j?amber:mint,24.148,y+.441,z-.153+a*.104,.022,.029,.062)
 }
 slab(iron,32.276,D+.477,-25.922,1.18,.954,5.094)
 slab(linen,32.256,D+.969,-25.922,1.283,.096,5.096)
 for(let k=0;k<5;k++)for(let j=0;j<3+(k%3);j++)
  slab([paper,steel,enamel][k%3],32.122,D+1.079+j*.127,-28+k*1.031,.898,.124,.808,0,rand()*.081)
 crate(25.711,-29.889)
 crate(26.627,-29.889,D,green)
 crate(29.13,-23.013)
 crate(30.131,-23.013,D,green)
 const clothes=[]
 for(const [x,z,w,y] of [[28,-23.16,8,-3.79],[27.866,-31.606,7.87,-3.788],[17.028,-31.635,7.65,-3.917]]){
  beam(iron,.024,x-w*.5,y,z,x+w*.5,y,z)
  const line=group('Drying line',x,y,z)
  clothes.push(line);district=line
  for(let j=0;j<7;j++){
   const u=(j-3)*w*.13,h=.478+rand()*.336,c=[paper,enamel,steel,rust,linen,green][6*rand()|0]
   for(let k=-2;k<=2;k++)slab(c,u+k*.145,-h/2,.021*(k%2),.16,h,.026,0,.152*(k%2))
   for(const s of sides)slab(honey,u+s*.287,-.021,0,.037,.133,.045)
   slab(steel,u,-h+.077,.026,.706,.036,.044)
  }
 }
 // Pump gallery. Wheel and analog gauge occupy the upper half of the
 // pressure cabinet. Lever and outlet fit in the blank panel to its left.
 room('PUMP ROOM','PRESSURE   /   LOWER CIRCUIT   03',35,41.7,36.7,2,ash)
 slab(iron,41.213,D+1.388,-25.927,.806,2.776,5.179)
 for(const z of [-27.72,-26.37]){
  slab(iron,40.36,-6.081,z,.919,.059,.054)
  beam(steel,.047,39.955,-6.09,z,40.819,-6.609,z)
 }
 for(const z of [-24.478,-23.859]){
  post(rust,40.598,D+1.824,z,.283,3.64)
  for(let k=0;k<4;k++)post(steel,40.598,D+.56+k*.793,z,.365,.092)
 }
 beam(steel,.194,40.81,-5.65,-26,40.507,-5.65,-26)
 ring(red,40.616,-5.65,-26,.702,0,half)
 for(let i=0;i<6;i++)beam(red,.035,40.616,-5.65,-26,40.616,-5.65+.31*Math.cos(i*tau/6),-26+.31*Math.sin(i*tau/6))
 beam(iron,.499,40.813,-5.03,-26,40.666,-5.03,-26)
 beam(linen,.446,40.663,-5.03,-26,40.64,-5.03,-26)
 for(let i=-7;i<=7;i++){
  const a=i*.321
  slab(i>4?red:iron,40.633,-5.03+.176*Math.cos(a),-26+.176*Math.sin(a),.011,i%2?.027:.052,.011,a)
 }
 const needle=group('Pressure / needle',40.619,-5.03,-26)
 district=needle;slab(red,0,.073,0,.013,.175,.015)
 district=needle.parent
 sign(40.801,-4.581,-26,1.178,.27,'RETURN LINE','',-half,3)
 for(const z of [-25.922,-24.427]){
  post(enamel,35.74,D+1.381,z,1.074,2.76)
  post(steel,35.74,D+3.042,z,.316,.776)
  for(let j=0;j<4;j++)post(steel,35.74,D+.216+j*.749,z,1.118,.084)
  ring(ochre,36.287,D+1.377,z,.494,0,half)
 }
 for(const z of [-23.037,-30.223]){
  slab(green,39.034,D+1.22,z,1.826,2.44,.588)
  const side=z<-28?1:-1
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   slab(iron,38.37+i*.324,D+1.25+j*.23,z+side*.309,.27,.18,.052)
   light(i===j?glow:mint,38.37+i*.324,D+1.25+j*.23,z+side*.34,.177,.028,.025)
  }
 }

 district=group('Headers / hot water')
 for(const x of [22,34]){
  slab(iron,x,D+1.807,-30.415,2.006,3.625,.257)
  for(const s of sides){
   post(s===1?rust:enamel,x+.303*s,D+1.796,-30.66,.183,3.588)
   for(let k=0;k<4;k++)post(steel,x+.303*s,D+.362+k*.911,-30.66,.218,.06)
  }
 }
 for(const z of [-31.9,-32.17]){
  beam(z===-31.9?enamel:rust,.197,12.966,D+3.325,z,41.682,D+3.325,z)
  for(let j=0;j<18;j++){
   const x=13.57+j*1.591
   beam(iron,.256,x,D+3.325,z,x+.084,D+3.325,z)
  }
 }
 const practicals=[]
 for(const [x,z,c,p,r] of [[17,-25.33,0xffd8ae,5.48,6],[26.83,-25.5,mint,4.5,5.3],[39.77,-26.42,0xffd7aa,5.56,5.3]]){
  const l=new T.PointLight(c,p,r,1.74)
  l.position.set(x,D+2.51,z);root.add(l);practicals.push(l)
 }
 finish();atlas()
 root.userData.signs=labelKeys
 let closed=false
 const clamp=n=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0
 function update(t=0,{door=0,lift=0,rain=0,wind=0,pressure=.47}={}){
  if(closed)return
  const a=clamp(lift),gust=clamp(wind)
  doorPanel.position.x=44.5+2.64*clamp(door)
  liftCar.position.y=D*a
  topGate.position.y=-1.185*Math.max(0,1-a*14)
  lowGate.position.y=D-1.185*Math.max(0,1-(1-a)*14)
  needle.rotation.x=(clamp(pressure)-.5)*4.16+Math.sin(t*11)*.019
  for(let j=0;j<clothes.length;j++)clothes[j].rotation.x=(.025+gust*.12)*Math.sin(t*1.71+j*1.09)
  launch.position.x=43.15+8.15*Math.sin(t*.092)
  launch.position.y=sea+.046*Math.sin(t*1.53)
  launch.rotation.x=(.017+gust*.021)*Math.sin(t*2.102)
  flash.color.setScalar(Math.sin(t*4.375)>.049?1:.22)
  structure.roughness=.657-.19*clamp(rain)
  practicals[1].intensity=4.49+.114*Math.sin(t*19.121)
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const o of resources)o.dispose()
  resources.clear();root.clear()
 }
 update()
 return {root,update,dispose,doorPanel,liftCar}
}
export {makeLower49,points49,floor49}
