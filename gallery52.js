import * as THREE from 'three'

// West Pier. The numbers used by the lift and by the foot controller are
// integer deck IDs. Public points and inspection cameras use world metres.
const floors52=[2.1,6.5,10.9],base52=1483,shaft52={x:1487.5,z:8.4}
const stop52=(x,z,yaw,level)=>({x,y:floors52[level],z,yaw,level})
const rooms52={
 entrance:stop52(1484.21,13,-Math.PI/2,0),
 shop:stop52(1494.1,18.54,Math.PI,0),
 console:stop52(1492.1,18.53,0,1),
 eddie:stop52(1494.38,18.79,0,1),
 roof:stop52(1494.13,13.26,0,2),
 lift0:stop52(1487.5,11.50,0,0),lift1:stop52(1487.5,11.50,0,1),lift2:stop52(1487.5,11.50,0,2)
}
const props52={
 panel:{x:1492.1,y:6.5,z:17.05},
 operator:{x:1494.38,y:6.5,z:17.05}
}
const views52={
 entrance:[1480.88,3.585,12.875,1483.6,3.813,13.026,52],
 shop:[1493.774,3.678,17.853,1494.32,3.22,20.162,43],
 console:[1492.357,7.861,19.19,1492.12,7.677,17.376,52],
 eddie:[1493.748,8.084,18.732,1494.38,8.039,17.118,33],
 roof:[1496.103,12.681,16.834,1492.643,12.225,9.96,53]
}
for(let j=0;j<3;j++)views52['lift'+j]=[1486.9,floors52[j]+1.61,12.676,1487.759,floors52[j]+1.422,9.738,49]
const level52=f=>Number.isInteger(f)&&f>=0&&f<3
const ease52=v=>v*v*(3-2*v)
const duration52=s=>s.phase==='moving'?1.154+1.829*Math.abs(s.target-s.level):.872
// The lift controller has no render or clock dependencies. Calls summon
// the empty platform; rides carry the player. The cabin and landing
// doors are linked, with no walking through a moving door. While ride
// is true, hold the player at shaft52 and sample liftY52(s) every frame.
function firstLift52(){
 return {level:0,target:0,phase:'idle',elapsed:0,ride:false}
}
function validLift52(s){
 if(!s||Array.isArray(s)||typeof s!=='object'||Object.keys(s).length!==5||
   !level52(s.level)||!level52(s.target)||typeof s.ride!=='boolean'||
   !Number.isFinite(s.elapsed)||s.elapsed<0)return false
 if(s.phase==='idle')return !s.ride&&s.elapsed===0&&s.level===s.target
 if(s.elapsed>=duration52(s))return false
 if(s.phase==='opening')return s.level===s.target
 return (s.phase==='closing'||s.phase==='moving')&&s.level!==s.target
}
function dispatch52(s,to,ride){
 if(!validLift52(s)||s.phase!=='idle'||!level52(to)||to===s.level)return false
 s.target=to;s.ride=ride;s.phase='closing'
 return true
}
function callLift52(s,to){return dispatch52(s,to,false)}
function rideLift52(s,to){return dispatch52(s,to,true)}
function stepLift52(s,dt){
 if(!validLift52(s)||!Number.isFinite(dt)||dt<=0)return false
 while(s.phase!=='idle'&&dt>0){
  const span=duration52(s)
  if(s.elapsed+dt<span){s.elapsed+=dt;break}
  dt=Math.max(0,dt-(span-s.elapsed));s.elapsed=0
  if(s.phase==='closing')s.phase='moving'
  else if(s.phase==='moving'){s.level=s.target;s.phase='opening'}
  else{s.ride=false;s.phase='idle'}
 }
 return true
}
function liftY52(s){
 const y=floors52[s.level]
 return s.phase!=='moving'?y:y+(floors52[s.target]-y)*ease52(s.elapsed/duration52(s))
}
function open52(s){
 if(s.phase==='idle')return 1
 if(s.phase==='moving')return 0
 const t=ease52(s.elapsed/duration52(s))
 return s.phase==='closing'?1-t:t
}
// Fixture footprints as [west,east,front,back] plus a shoulder inset.
const fixtures52=[
 [
  [.04,.97,16.073,20.381],[1.842,4.999,19.24,20.224],
  [1.293,4.095,24.344,25.797],[5.717,5.969,15.378,19.434],
  [5.717,5.969,21.93,25.79],[6.601,9.289,15.303,15.57],
  [11.90,15.96,15.303,15.57],[7.34,8.805,18.06,20.615],
  [9.689,12.677,19.465,20.657],[14.848,16,16.409,21.688],
  [12.806,15.982,24.392,25.787],[7.127,10.211,23.949,25.771],
  [14.847,15.958,11.092,13.414],[9.194,12.518,9.84,10.886]
 ],
 [
  [.02,1.116,14.526,19.487],[.736,3.63,24.353,25.78],
  [2.077,3.711,16.291,18.967],[4.329,4.558,14.822,18.891],
  [4.329,4.558,21.791,25.84],[8.19,10.01,16.623,17.479],
  [10.784,11.991,16.686,17.805],[6.387,9.414,21.759,22.969],
  [6.711,12.597,24.491,25.761],[14.901,15.979,18.616,24.715],
  [13.939,15.917,12.216,15.126],[9.183,12.966,9.84,10.884]
 ],
 [
  [.846,3.675,15.574,17.198],[.521,2.912,21.061,24.78],
  [6.191,9.023,17.567,20.454],[13.039,15.194,17.761,22.406],
  [6.089,11.518,24.034,25.518],[8.107,8.942,11.113,12.007]
 ]
]
function walkGallery52(level,x,z,lift){
 if(!level52(level)||!Number.isFinite(x)||!Number.isFinite(z))return false
 const u=x-base52
 if(level===0&&u>=-5.661&&u<=.601&&z>=12.17&&z<=13.83)return true
 if(z<10.444){
  if(!lift||lift.level!==level||lift.phase!=='idle'||lift.target!==level||
     lift.ride!==false||lift.elapsed!==0)return false
  if(z>=9.219)return Math.abs(u-4.5)<=.553
  return z>=7.497&&Math.abs(u-4.5)<=.936
 }
 if(u<.451||u>15.549||z>25.335)return false
 for(const r of fixtures52[level])
  if(u>r[0]-.279&&u<r[1]+.279&&z>r[2]-.279&&z<r[3]+.279)return false
 return true
}

// Connect the old V51 promenade at run time. The east rail is three
// continuous battens across ten bays. Trim the first bay rather than
// hiding the entire rail, and restore the original matrices on disposal.
function connectPier52(pierRoot){
 const T=THREE,changes=[]
 if(!pierRoot?.traverse)return ()=>{}
 const m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3()
 const buffer=new T.Matrix4()
 function refresh(o){
  o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()
 }
 pierRoot.traverse(o=>{
  if(!o.isInstancedMesh||o.parent?.name!=='West Pier / boarding')return
  const rows=[]
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,m);m.decompose(v,q,size)
   if(Math.abs(v.x-17.913)>.004||v.y<2.085||v.y>3.31)continue
   if(Math.abs(v.z-13.8023)<.01){
    rows.push([j,m.clone()])
    buffer.makeScale(0,0,0);buffer.setPosition(17.91,1.71,14.25)
   }else if(Math.abs(v.z-22.7315)<.015&&Math.abs(size.y-22.323)<.015){
    rows.push([j,m.clone()])
    size.y=33.893-14.232;v.z=14.232+size.y/2
    buffer.compose(v,q,size)
   }else continue
   o.setMatrixAt(j,buffer)
  }
  if(rows.length){refresh(o);changes.push([o,rows])}
 })
 return ()=>{
  for(const [o,rows] of changes){
   for(const [i,matrix] of rows)o.setMatrixAt(i,matrix)
   refresh(o)
  }
  changes.length=0
 }
}
function makeGallery52(pierRoot=null){
 const T=THREE
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='West Pier / Exchange'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=52066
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
  mesh(parent,'Exchange / lettering',geo,labelsMat)
 }

 const D=0,linen=0xf1debb,wood=0x6e3a2b,honey=0xb47943,gun=0x23303a,brass=0xd49e4b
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

 root.position.set(base52,0,0)
 let restore=connectPier52(pierRoot)
 function connect(p){restore();restore=connectPier52(p)}
 const ivory=0xe3d5b2,dust=0x53625e,walnut=0x693623,moss=0x326650
 const level=(name,i)=>group(name,0,floors52[i])
 const floor=(x,z,w,d,c=ash)=>slab(c,x,-.137,z,w,.274,d)
 const trim=(x,y,z,w,d)=>slab(iron,x,y,z,w,.073,d)
 const lampPoint=(x,y,z,c,n,r,p=district)=>{
  const a=new T.PointLight(c,n,r,1.885);a.position.set(x,y,z);p.add(a);return a
 }
 function bench(x,z,w,along=false){
  for(const s of sides)slab(iron,x+(along?0:s*w*.379),.246,z+(along?s*w*.379:0),along?.61:.059,.493,along?.059:.61)
  for(let j=-2;j<=2;j++)slab(j%2?wood:honey,x+(along?j*.141:0),.504,z+(along?0:j*.141),along?.128:w,.062,along?w:.128)
 }
 function rail(x,z,X,Z){
  const n=Math.ceil(Math.hypot(x-X,z-Z)/1.872)
  for(let i=0;i<=n;i++){
   const a=i/n,u=x+(X-x)*a,v=z+(Z-z)*a
   post(iron,u,.546,v,.065,1.113)
   post(steel,u,.111,v,.127,.173)
   if(i%3===0)lens(cream,u,1.131,v,.081,.064)
  }
  for(const h of [.182,.553,1.059])beam(h>1?ochre:iron,h>1?.074:.038,x,h,z,X,h,Z)
 }
 district=level('Covered footbridge / West Pier',0)
 floor(-2.5,13,5,2.562,stone)
 slab(iron,-2.525,3.211,13,5.268,.184,2.746)
 for(const s of sides){
  const z=13+s*1.226
  slab(canal,-2.531,.314,z,5.174,.628,.102)
  pane(-2.537,1.82,z,5.138,2.437,.043)
  for(let i=0;i<=4;i++){
   const x=-5.077+i*1.259
   slab(iron,x,1.517,z,.083,3.122,.113)
   if(i%2)light(mint,x,1.872,z-s*.062,.029,1.978,.023)
  }
  for(const y of [.629,1.072,2.62,3.034])trim(-2.536,y,z,5.181,.128)
  beam(steel,.053,-5.03,1.064,z-s*.079,-.037,1.064,z-s*.079)
  slab(iron,-2.51,3.06,z-.419*s,4.754,.146,.178)
  light(amber,-2.51,2.974,z-.419*s,4.505,.043,.097)
  beam(iron,.204,-3,-.199,z,-1,-1.075,z)
 }
 for(let j=0;j<16;j++){
  slab(iron,-4.903+.313*j,.004,13,.017,.006,2.36)
  for(const s of sides)slab(j%2?ochre:paper,-4.885+.313*j,.01,13+s*.825,.133,.013,.039)
 }
 slab(iron,-5.044,2.817,13,.144,.559,2.455)
 plaque(-5.126,2.817,13,2.374,.486,'EXCHANGE','LIFT   /   NIGHT FLOWERS',-half,1)
 plaque(-4.959,2.817,13,2.374,.486,'WEST PIER','WARD   /   WREN',half,0)
 // Two occupied levels on columns with long sightlines to the channel.
 for(let i=0;i<3;i++){
  district=level(['Exchange / arrival hall','Exchange / carrier room','Exchange / roof deck'][i],i)
  floor(8,17.8,16,16,i===2?stone:i?0x4d4137:0x455958)
  for(const x of [.153,5.429,10.601,15.841]){
   if(!i)for(const z of [10.16,17.91,25.493]){
    post(gun,x,-2.084,z,.682,4.197)
    for(const y of [-1.977,-1.815,-.611])post(oxide,x,y,z,.723,.129)
   }
  }
  for(let j=0;j<22;j++){
   const t=j*.726
   slab(iron,.345+t,.002,17.788,.011,.004,15.821)
   if(!i||i===2)slab(iron,8,.002,10.05+t,15.855,.005,.011)
  }
  for(const s of sides){
   slab(iron,4.5+s*1.064,1.479,9.883,.277,2.96,.183)
   light(amber,4.5+s*.949,1.747,10.009,.051,1.51,.043)
  }
  slab(iron,4.5,2.697,9.917,2.414,.542,.193)
  plaque(4.5,2.699,10.027,2.303,.409,['G   /   FLOWERS','1    /   EXCHANGE','2    /   AERIAL'][i],'',0,1)
  // Landing call box faces into the public corridor.
  slab(gun,5.588,1.361,10.042,.22,.57,.114)
  for(let j=0;j<2;j++){
   post(steel,5.588,1.251+j*.161,10.111,.122,.036,half)
   part(tube,lamp,j?mint:amber,5.588,1.251+j*.161,10.134,.071,.013,.071,half)
  }
  slab(iron,4.504,.014,9.968,1.847,.025,.269)
  if(i===2)continue
  const windowWall=(a,b,c,d)=>{
   const width=Math.hypot(c-a,d-b),x=(a+c)/2,z=(b+d)/2
   const tall=a===c,wu=tall?.145:width,du=tall?width:.145
   slab(i?gun:canal,x,.309,z,wu,.621,du)
   pane(x,2.067,z,tall?.038:width,2.899,tall?width:.038)
   slab(dust,x,3.824,z,wu,.674,du)
   for(const h of [.662,2.805,3.566])trim(x,h,z,tall?.17:width,tall?width:.172)
   const n=Math.ceil(width/1.449)
   for(let k=0;k<=n;k++)slab(gun,a+(c-a)*k/n,2.094,b+(d-b)*k/n,tall?.17:.068,4.158,tall?.068:.17)
  }
  windowWall(.084,9.888,3.305,9.888)
  windowWall(5.708,9.888,15.917,9.888)
  windowWall(15.91,9.877,15.91,25.728)
  windowWall(.083,25.709,15.916,25.709)
  if(!i){
   windowWall(.084,9.923,.084,11.776)
   windowWall(.084,14.224,.084,25.694)
   slab(iron,.085,3.479,13,.186,1.293,2.543)
   plaque(-.023,3.024,13,2.41,.372,'WEST EXCHANGE','',-half,1)
  }else windowWall(.084,9.923,.084,25.694)
  for(const x of [1.775,5.283,8.773,12.297,15.008]){
   slab(iron,x,4.015,17.811,.314,.211,15.878)
   for(const z of [12.478,18.389,23.427]){
    slab(gun,x,3.824,z,.363,.232,2.246)
    light(x>10?cream:mint,x,3.693,z,.212,.044,2.061)
   }
  }
 }

 // Lift is external to the glass façade. One travelling car has an
 // independently sliding pair of doors at each landing as well as
 // its own two leaves. The controller interlocks these before travel.
 district=group('External lift / guide shoes')
 for(const s of sides){
  const x=4.5+s*1.386
  for(const z of [7.027,9.765]){
   slab(iron,x,7.162,z,.164,15.116,.167)
   slab(steel,x-.091*s,7.532,z,.049,14.347,.054)
   light(mint,x+.086*s,7.228,z,.018,13.882,.055)
  }
  for(const y of [1.861,6.31,10.72,14.247]){
   slab(iron,x,y,8.411,.137,.189,2.758)
   slab(iron,4.5,y,7.079,2.771,.189,.126)
  }
  slab(stone,x+s*.177,7.466,8.384,.139,13.704,.322)
  ring(ochre,x,14.939,8.431,.691,0,half)
  raised(steel,x,14.939,8.431,.222,.289)
 }
 slab(gun,4.5,14.349,8.4,3.293,.473,3.216)
 slab(steel,4.5,14.681,8.4,2.141,.316,1.458)
 const car=group('Lift / moving car',4.5,2.1,8.4)
 district=car
 floor(0,0,2.631,2.691,steel)
 slab(iron,0,2.735,0,2.644,.186,2.686)
 light(cream,0,2.619,0,1.486,.042,.723)
 pane(0,1.264,-1.291,2.564,2.384,.046)
 for(const s of sides){
  pane(s*1.295,1.263,-.027,.032,2.371,2.521)
  for(const z of [-1.251,1.254])slab(gun,1.253*s,1.324,z,.086,2.672,.094)
  for(const y of [.241,1.056,2.471]){
   slab(enamel,1.277*s,y,0,.082,.085,2.583)
   slab(enamel,0,y,-1.269,2.495,.086,.046)
  }
  slab(iron,s*1.09,1.313,1.284,.408,2.614,.079)
  light(amber,s*.924,1.359,1.218,.026,1.984,.029)
 }
 slab(iron,.97,1.371,1.211,.249,.683,.084)
 for(let j=0;j<3;j++){
  const y=1.176+j*.178
  post(steel,.923,y,1.154,.123,.038,half)
  part(tube,lamp,j===2?amber:mint,.923,y,1.131,.064,.012,.064,half)
  plaque(1.048,y,1.159,.08,.069,['G','1','2'][j],'',pi,1)
 }
 for(let j=-3;j<=3;j++)slab(ash,j*.324,.005,0,.014,.009,2.358)
 const doors=[],telltales=[]
 for(let i=0;i<4;i++){
  const moving=i===3
  for(const s of sides){
   const leaf=group('Lift / '+(moving?'inner':'landing '+i)+' gate',0,moving?0:floors52[i],moving?1.309:9.863,moving?car:root)
   doors.push({leaf,i,s});district=leaf
   slab(moving?iron:canal,0,.454,0,.889,.887,.058)
   slab(moving?iron:canal,0,2.294,0,.889,.322,.058)
   for(const edge of sides)slab(steel,edge*.412,1.503,0,.065,1.324,.062)
   pane(0,1.495,0,.781,1.253,.034)
   slab(ochre,0,.799,0,.868,.047,.083)
   light(moving?mint:amber,-s*.414,1.472,0,.024,1.11,.071)
  }
  if(!moving){
   const on=group('Lift / car present '+i,4.5,floors52[i]+2.418,10.02)
   telltales.push(on);district=on
   light(mint,0,0,0,1.743,.042,.063)
  }
 }
 const ropes=[]
 for(const s of sides){
  const cable=group('Lift / traction cable',4.5+s*.918,14.113,8.39)
  district=cable;ropes.push(cable)
  for(const z of [-.061,.061])post(steel,0,-.5,z,.026,1)
 }
 // Late flowers. The shop still serves the night staff, and a cooler
 // is set into the back wall. Bouquets use cut stems in ribbed pails,
 // clipped tickets, paper collars and hand-tied ribbons.
 district=level('Night flowers / walk-in shop',0)
 function split(x,z,w,d){
  slab(canal,x,.671,z,w,1.342,d)
  pane(x,2.39,z,w>.5?w:.027,2.046,d>.5?d:.027)
  slab(iron,x,3.758,z,w,.68,d)
  for(const y of [.148,1.306,2.736,3.436])trim(x,y,z,w+.019,d+.019)
 }
 split(5.841,17.396,.184,3.969)
 split(5.841,23.814,.184,3.697)
 split(7.913,15.461,2.591,.144)
 split(13.931,15.461,3.832,.144)
 for(const x of [9.204,12.027]){
  slab(gun,x,1.67,15.457,.104,3.339,.169)
  light(amber,x,1.744,15.349,.041,1.815,.038)
 }
 slab(moss,10.587,3.404,15.412,4.373,.998,.262)
 plaque(10.587,3.401,15.253,4.177,.83,'NIGHT FLOWERS','STEMS    /    SEEDS    /    WRAPPING',pi,1)
 slab(wood,11.193,.531,20.098,2.933,1.039,.982)
 slab(honey,11.193,1.079,20.098,2.972,.085,1.043)
 for(let j=0;j<29;j++)slab(0x8c5632,9.814+j*.099,.539,19.588,.061,.929,.046)
 slab(iron,11.185,.633,19.524,1.851,.386,.036)
 plaque(11.185,.637,19.491,1.746,.348,'OPEN LATE','',pi,3)
 for(const [x,z,w,d,h] of [[8.064,19.325,1.371,2.508,.383],[15.461,19.095,1.004,5.09,.631],
  [10.824,10.372,3.22,.946,.439],[.486,18.175,.863,4.071,.652]]){
  slab(wood,x,h/2,z,w,h,d);slab(green,x,h-.02,z,w+.012,.099,d+.012)
 }
 const palette=[0xf8b539,0xd95e42,0xe4ae88,0x9984bd,0xe48395,0xf3e3b7]
 function flowers(x,y,z,kind,size=1){
  const q=size,c=palette[kind%palette.length],can=kind%2?steel:enamel
  post(can,x,y+.181*q,z,.293*q,.362*q)
  for(const h of [.041,.106,.324,.361])post(iron,x,y+h*q,z,.304*q,.017*q)
  post(gun,x,y+.369*q,z,.269*q,.012*q)
  for(let i=0;i<7;i++){
   const a=i*2.3995+kind*.533,r=(i?(.159+.084*rand()):0)*q
   const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),Y=y+(.671+.244*rand())*q
   beam(i%2?0x59894c:moss,.016*q,x,y+.326*q,z,X,Y,Z)
   oval(i%3?0x657a37:green,(x+X)*.5,Y-.166*q,(z+Z)*.5,.071*q,.23*q,.039*q,.211,a,.634)
   if(i===0||i===4){
    for(let p=0;p<5;p++){
     const b=p*tau/5
     oval(c,X+.04*q*Math.cos(b),Y,Z+.04*q*Math.sin(b),.092*q,.087*q,.071*q,.233,b,.36)
    }
    oval(ochre,X,Y+.056*q,Z,.067*q,.048*q,.067*q)
   }else oval(c,X,Y,Z,.114*q,.142*q,.094*q,.317,a,.218)
  }
 }
 for(let j=0;j<4;j++){
  flowers(7.958,.414,18.399+j*.598,j)
  flowers(15.399,.666,17.331+j*1.099,j+2,1.068)
  flowers(9.737+.719*j,.472,10.371,5-j)
 }
 for(let j=0;j<3;j++)flowers(.517,.687,16.967+j*1.155,j+1)
 flowers(10.172,1.126,20.12,2,.824)
 slab(iron,12.181,1.234,20.215,.621,.214,.54)
 slab(gun,12.178,1.441,20.282,.604,.303,.161,0,0,.0)
 light(0x385d49,12.179,1.44,20.195,.548,.224,.016)
 plaque(12.173,1.441,20.18,.468,.171,'02.70','',pi,0)
 for(let j=0;j<6;j++)slab(j%2?paper:ivory,11.107,1.129+j*.008,20.117,.649,.006,.469,0,(rand()-.5)*.23)
 for(const j of [0,1,2]){
  post([rust,moss,ochre][j],11.517+j*.122,1.189,20.346,.104,.136)
  post(paper,11.517+j*.122,1.271,20.346,.112,.016)
 }
 slab(enamel,8.674,1.282,24.943,2.986,2.563,1.731)
 for(const s of sides){
  const x=8.674+s*.704
  slab(gun,x,1.346,24.055,1.308,2.203,.063)
  pane(x,1.33,24.009,1.281,2.078,.029)
  for(const h of [.479,.997,1.51,2.019])light(0x4a7d70,x,h,24.021,1.137,.054,.031)
  slab(steel,8.674+s*.117,1.41,23.991,.033,.617,.047)
 }
 plaque(8.674,2.316,23.988,2.151,.249,'FRESH CUTS','',pi,0)
 for(const [x,z] of [[13.489,25.023],[14.554,25.023],[15.484,25.023],[1.886,24.946],[3.162,24.946]]){
  slab(wood,x,.317,z,.824,.634,.787)
  for(const k of sides)slab(iron,x+.281*k,.332,z,.054,.657,.819)
  slab(cream,x,.384,z-.405,.303,.145,.012)
 }
 bench(3.414,19.726,2.882)
 bench(15.41,12.271,1.932,true)
 lampPoint(11.156,2.964,19.609,0xffc384,5.41,5.872)

 // Upstairs, a cassette archive on one side, a manual exchange on
 // the other. The central work area is free for the live console and
 // Eddie, which have their own models, poses and interaction rigs.
 district=level('Exchange / cable archive',1)
 for(const [x,z,w,d] of [[4.444,16.864,.154,4.017],[4.444,23.795,.154,3.881]])split(x,z,w,d)
 slab(iron,4.457,3.301,20.327,.211,.651,3.497)
 plaque(4.578,3.303,20.327,3.311,.503,'RECORDS','AUTHORIZED STAFF',half,3)
 slab(dust,.554,1.432,17.041,.936,2.864,4.749)
 for(let j=0;j<6;j++)for(let k=0;k<5;k++){
  const y=.356+j*.439,z=15.135+k*.928
  slab(iron,1.023,y,z,.039,.388,.844)
  slab(steel,1.053,y-.031,z,.042,.038,.236)
  slab(paper,1.052,y+.073,z,.033,.073,.269)
 }
 plaque(1.064,2.731,17.031,2.938,.227,'LONG DISTANCE    /    LAST MONTH','',half,0)
 slab(iron,2.906,.417,17.629,1.46,.834,2.549)
 slab(walnut,2.906,.865,17.629,1.545,.091,2.633)
 for(let j=0;j<7;j++){
  const z=16.68+j*.295,h=1+(j*7%4)
  for(let i=0;i<h;i++)slab(i%2?ivory:paper,2.935,.937+i*.052,z,.451,.046,.291,0,(rand()-.5)*.126)
 }
 for(const x of [1.19,2.154,3.103]){
  slab(iron,x,1.111,25.107,.866,2.222,1.326)
  slab(enamel,x,1.16,24.428,.792,2.091,.086)
  slab(steel,x+.293,1.078,24.366,.039,.363,.046)
  for(let i=0;i<7;i++)slab(gun,x,1.567+i*.055,24.371,.567,.029,.029)
 }
 district=level('Exchange / live lines',1)
 for(const [x,z,along] of [[7.361,25.129,false],[8.683,25.129,false],[10.013,25.129,false],[11.364,25.129,false],
  [15.488,19.43,true],[15.488,20.845,true],[15.488,22.322,true],[15.488,23.78,true]]){
  const rack=group('Carrier amplifier',x,floors52[1],z)
  rack.rotation.y=along?half:0
  district=rack
  slab(iron,0,1.644,0,1.249,3.28,.916)
  for(let j=0;j<7;j++){
   const y=.298+j*.423
   slab(j%2?stone:ash,0,y,-.482,1.115,.366,.057)
   post(gun,-.413,y,-.522,.181,.052,half)
   slab(cream,-.411,y+.034,-.551,.011,.073,.009,0,0,.329*j)
   for(let k=0;k<5;k++){
    const u=-.188+k*.136
    slab(gun,u,y-.056,-.516,.089,.104,.012)
    light(k===j%5?amber:0x376f68,u,y+.071,-.519,.049,.029,.016)
   }
  }
  slab(gun,0,3.146,-.468,1.012,.096,.07)
 }
 district=level('Exchange / patch room',1)
 bench(7.899,22.318,2.866)
 bench(11.058,10.342,3.543)
 slab(enamel,14.949,.487,13.719,1.759,.959,2.589)
 slab(wood,14.903,1.012,13.719,1.822,.113,2.624)
 for(let j=0;j<4;j++){
  const z=12.797+.557*j
  post(j%2?ochre:honey,14.809,1.291,z,.326,.456)
  for(const h of [1.091,1.535])post(iron,14.809,h,z,.432,.043)
  for(let k=0;k<4;k++)ring(0x814629,14.809,1.137+k*.093,z,.349,half)
 }
 for(const x of [5.673,8.761,11.849,14.932]){
  beam(iron,.194,x,3.526,14.037,x,3.526,24.663)
  for(let j=0;j<8;j++){
   const z=14.523+j*1.314
   post(steel,x,3.526,z,.239,.089,half)
   slab(iron,x,3.837,z,.049,.558,.076)
  }
 }
 slab(gun,10.222,3.496,17.25,4.232,.661,.096)
 plaque(10.222,3.491,17.307,4.124,.59,'WEST EXCHANGE','NIGHT SERVICE   /   01',0,1)
 for(const x of [8.353,12.084])post(iron,x,3.843,17.25,.047,.67)
 // Operator shelf and jack are relative to Eddie's standing mark. The
 // forward face of the counter remains below his chest during dialogue.
 const desk=group('Eddie / connection desk',props52.operator.x-base52,props52.operator.y,props52.operator.z)
 district=desk
 slab(walnut,0,.957,.499,1.156,.096,.402)
 slab(honey,0,.982,.694,1.171,.041,.019)
 for(const s of sides){
  slab(iron,.506*s,.475,.501,.075,.949,.349)
  slab(stone,.506*s,.066,.496,.098,.091,.407)
 }
 slab(gun,0,.783,.557,1.046,.173,.103)
 plaque(.187,.792,.617,.473,.102,'EXTENSION    08','',0,3)
 slab(enamel,-.23,1.071,.484,.177,.132,.061)
 post(steel,-.23,1.125,.498,.074,.024,half)
 post(black,-.23,1.125,.511,.052,.007,half)
 ring(brass,-.23,1.125,.515,.061)
 for(const s of sides)post(steel,-.23+s*.063,1.066,.519,.014,.009,half)
 slab(iron,-.417,1.099,.467,.228,.188,.166)
 slab(black,-.417,1.119,.556,.204,.113,.019)
 for(let j=0;j<4;j++){
  const x=-.49+.049*j
  post(iron,x,1.119,.552,.081,.046,0,0,half)
  plaque(x,1.118,.596,.043,.061,j===3?'1':'0','',0,0)
 }
 slab(steel,-.417,1.038,.555,.217,.021,.039)
 // A right-handed pad with curled leaves, eraser dust and pressure
 // stains on the top page. Its spine is clear of Eddie's patch hand.
 for(let j=0;j<7;j++)slab(j%2?paper:linen,.223,1.009+j*.004,.501,.269,.004,.312,0,.013*Math.sin(4*j))
 slab(wood,.224,1.038,.364,.267,.007,.022)
 for(let j=0;j<7;j++){
  const z=.411+j*.032
  slab(0xb7ae94,.226,1.036,z,.251,.001,.0018)
  const n=6+(j*7%6)
  for(let k=0;k<n;k++)slab(iron,.123+.015*k,1.038,z-.008,.019,.002,.002,0,1.636*rand()-.573)
 }
 for(let j=0;j<5;j++)oval(0xb7a47c,.324+rand()*.016,1.037,.604+rand()*.029,.022,.001,.014)
 for(let k=0;k<8;k++)ring(iron,.116+.03*k,1.029,.352,.024,0,half)
 beam(ochre,.012,.411,1.011,.405,.484,1.012,.566)
 beam(black,.006,.484,1.012,.566,.491,1.011,.582)
 lampPoint(11.411,2.828,18.182,0xffc480,4.19,6.917,level('Exchange / task light',1))
 // Rooftop line test. The broad face of the reflector looks over the
 // channel. A clear strip beside its service stairs leads to the rail.
 district=level('Roof / signal walk',2)
 rail(.08,9.887,3.349,9.887)
 rail(5.627,9.887,15.913,9.887)
 rail(15.913,9.887,15.913,25.706)
 rail(.083,25.706,15.913,25.706)
 rail(.083,25.706,.083,9.887)
 wet(ash,7.991,.006,17.774,15.73,.012,15.709)
 for(let j=0;j<20;j++){
  slab(ochre,4.504,.017,10.726+j*.511,.311,.007,.049)
  for(const s of sides)slab(iron,4.507+s*.873,.012,10.754+j*.512,.032,.011,.481)
 }
 plaque(11.364,.027,11.666,3.666,.611,'CAUTION   /   AERIAL','',0,3,district,-half)
 bench(2.266,16.381,2.756)
 bench(8.832,24.814,5.071)
 for(const z of [18.899,21.197]){
  slab(dust,14.118,.732,z,1.947,1.43,2.082)
  post(gun,14.118,1.471,z,1.636,.059)
  ring(steel,14.118,1.524,z,1.554,half)
  for(let i=0;i<9;i++)slab(iron,14.118,1.564,z,.041,.019,1.496,0,i*pi/9)
  post(steel,14.118,1.594,z,.234,.056)
  for(let j=0;j<7;j++)slab(iron,13.13,.404+j*.112,z,.083,.061,1.899)
 }
 slab(iron,1.692,1.334,22.917,2.118,2.641,3.454)
 for(const z of [21.811,22.92,24.061]){
  slab(green,2.759,1.301,z,.064,2.488,1.004)
  slab(steel,2.806,1.426,z-.388,.035,.349,.022)
  plaque(2.807,2.102,z,.751,.241,'HIGH VOLTAGE','',half,3)
 }
 const mastX=7.62,mastZ=19.017
 post(iron,mastX,.313,mastZ,2.58,.613)
 post(steel,mastX,.626,mastZ,2.499,.081)
 for(const s of sides)for(const k of sides){
  const x=mastX+s*.773,z=mastZ+k*.773
  beam(steel,.121,x,.632,z,mastX+s*.235,10.628,mastZ+k*.235)
  for(let j=0;j<8;j++){
   const x0=x-s*.065*j,z0=z-k*.065*j,y=.678+j*1.218
   beam(j%3?iron:paint,.067,x0,y,z0,x0-s*.064,y+1.213,2*mastZ-z0+k*.064)
   beam(iron,.069,x0,y,z0,2*mastX-x0,y,z0)
  }
 }
 post(iron,mastX,11.256,mastZ,.088,2.395)
 lens(signal,mastX,12.496,mastZ,.188,.273,true)
 post(iron,8.536,1.439,11.536,.182,2.856)
 lens(mint,8.536,2.913,11.536,.198,.319)
 const dish=group('Aerial / receiving horn',mastX,15.901,mastZ-.797)
 district=dish
 post(stone,0,0,0,2.322,.188,half)
 ring(iron,0,.012,-.072,2.454)
 post(iron,0,0,-.493,.163,1.036,half)
 for(let j=0;j<6;j++){
  const a=j*tau/6
  beam(steel,.024,0,0,-.978,Math.sin(a)*1.044,Math.cos(a)*1.044,-.115)
 }
 finish()
 for(const [parent,entries] of signs)atlas(parent,entries)
 signs.clear();root.userData.signs=labelKeys
 const rest=firstLift52()
 let closed=false
 function update(t=0,lift=rest,flags={},dt=0){
  if(closed)return
  const s=validLift52(lift)?lift:rest
  const y=liftY52(s),door=open52(s)
  car.position.y=y
  for(const g of ropes)g.scale.y=Math.max(.099,14.113-y-2.784)
  for(const {leaf,i,s:side} of doors){
   const slide=i===3||i===s.level?door:0
   leaf.position.x=(i===3?0:4.5)+side*(.443+.977*slide)
  }
  for(let j=0;j<3;j++)telltales[j].visible=j===s.level&&s.phase==='idle'
  flash.color.setScalar(.145+1.287*Math.max(0,Math.cos(t*2.762))**5)
  wetDeck.roughness=.53-.284*Math.max(0,Math.min(1,flags?.rain||0))
  dish.rotation.x=-.229+.007*Math.sin(.96*t)
 }
 function dispose(){
  if(closed)return
  closed=true;restore();root.removeFromParent()
  for(const o of resources)o.dispose()
  resources.clear();root.clear()
 }
 update()
 return {root,car,connect,update,dispose}
}
export {makeGallery52,rooms52,views52,props52,walkGallery52,connectPier52,
 floors52,shaft52,firstLift52,callLift52,rideLift52,stepLift52,validLift52,liftY52}
