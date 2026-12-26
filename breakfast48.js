// A two-hand breakfast tray from the Last Cup. The salt is displaced along
// both paths of the van, with individual grains gathering at each lip.
function breakfast48(T){
 const root=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 root.name='Last Cup / takeaway for Tomas'
 const pi=Math.PI,tau=2*pi
 let seed=32151
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const patina=0x094644,glaze=0xffdfac,red=0x982a12
 const matte=own(new T.MeshStandardMaterial({roughness:.71}))
 const clay=own(new T.MeshStandardMaterial({roughness:.3,metalness:.17}))
 const spoon=own(new T.MeshStandardMaterial({roughness:.37,metalness:.69}))
 const food=new T.Group();root.add(food)
 const box=own(new T.BoxGeometry(1,1,1)),cyl=own(new T.CylinderGeometry(.5,.5,1,42)),
  round=own(new T.SphereGeometry(.5,28,14))
 const batches=[]
 const o=new T.Object3D()
 function stamp(geometry,material,parent,color,x,y,z,w,h,d,yaw=0){
  let rack=batches.find(b=>b.geometry===geometry&&b.material===material&&b.parent===parent)
  if(!rack)batches.push(rack={geometry,material,parent,parts:[]})
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,yaw,0);o.updateMatrix()
  rack.parts.push([o.matrix.clone(),new T.Color(color)])
 }
 const tile=(...args)=>stamp(box,clay,root,...args)
 tile(patina,0,0,0,.481,.005,.294)
 for(const s of [-1,1]){
  tile(patina,0,.008,.145*s,.482,.02,.007)
  tile(0xf1b76c,0,.017,.145*s,.481,.005,.007)
  tile(patina,.239*s,.008,0,.007,.02,.292)
  tile(0xf1b76c,.239*s,.017,0,.007,.005,.292)
  for(const u of [-1,1])tile(patina,.257*s,.015,.064*u,.034,.012,.014)
  tile(0xcc8744,.274*s,.016,0,.009,.016,.139)
 }
 const plate=(m,c,x,y,z,r,h)=>stamp(cyl,m,food,c,x,y,z,r,h,r)
 const dot=(c,...args)=>stamp(round,matte,food,c,...args)
 plate(clay,glaze,-.113,.011,0,.225,.013)
 plate(clay,red,-.113,.018,0,.211,.002)
 plate(clay,glaze,-.113,.019,0,.207,.002)
 for(let i=0;i<3;i++){
  const x=-.117+i*.005,z=-.034+i*.019
  stamp(box,matte,food,0x7c4419,x,.026+i*.011,z,.121,.013,.082,.16+i*.14)
  stamp(box,matte,food,0xc38437,x,.032+i*.011,z,.112,.004,.074,.16+i*.14)
  for(let j=0;j<31;j++)dot(0x945225,x+(rand()-.5)*.097,.034+i*.011,z+(rand()-.5)*.051,.0021,.0014,.0023)
 }
 for(const s of [-1,1]){
  const x=-.114+s*.039,z=s*.016
  dot(0xf4dec2,x,.059,z,.089,.014,.092)
  for(let i=0;i<8;i++){
   const a=i*tau/8
   dot(i%2?0xffe7b4:0xffdfc2,x+.032*Math.cos(a),.056,z+.035*Math.sin(a),.029+.015*rand(),.011,.032)
  }
  dot(0xe9a119,x,.066,z,.045,.021,.045)
  dot(0xffdfa7,x-.008,.075,z-.005,.009,.002,.006)
  for(let i=0;i<16;i++){
   const a=rand()*tau
   dot(0x643719,x+.035*Math.cos(a),.063,z+.033*Math.sin(a),.0017,.0021,.002)
  }
 }
 // Table fork with four tines and steel band.
 stamp(box,spoon,food,0xb4b3a1,-.117,.014,.122,.166,.006,.013)
 stamp(box,spoon,food,0xb4b3a1,-.059,.014,.122,.027,.006,.024)
 for(let i=0;i<4;i++)stamp(box,spoon,food,0xb4b3a1,-.03,.014,.113+i*.006,.036,.004,.003)
 // Green scatter dish with two red enamel reference marks.
 const depth=.014
 tile(0x0a2727,.119,.009,0,.204,.008,.231)
 for(const s of [-1,1]){
  tile(0xdfb67a,.119,.017,.115*s,.213,.016,.004)
  tile(0xdfb67a,.119+.104*s,.017,0,.005,.016,.23)
  tile(0xc64825,.119+.103*s,.025,.071*s,.008,.003,.011)
 }
 for(const b of batches){
  const g=own(new T.InstancedMesh(b.geometry,b.material,b.parts.length))
  b.parts.forEach(([m,c],i)=>{g.setMatrixAt(i,m);g.setColorAt(i,c)});b.parent.add(g)
 }
 const positions=[],salt=own(new T.InstancedMesh(box,matte,7680))
 salt.frustumCulled=false;salt.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(salt)
 for(let i=0;i<salt.count;i++){
  const u=rand(),x=.119+.186*u,z=(rand()-.5)*.211
  const y=depth+.003*rand(),size=.0017+.0018*rand()
  positions.push([x-.093,z,y-.001,size,rand()*pi])
  salt.setColorAt(i,new T.Color(0xffecd2).multiplyScalar(.68+.42*rand()))
 }
 function track(u,alt){
  // The two routes share their endpoints, but split around the clinic.
  const d=Math.exp(-(((u-.54)/.218)**4))
  return .057-.112*u+(alt?-.044:.034)*d
 }
 const clamp=v=>Math.max(0,Math.min(1,v))
 let signature='',disposed=false
 function update(t,{damaged=false,line=0,lower=0}={}){
  if(disposed)return
  const mark=[damaged,Math.floor(clamp(line)*145),Math.floor(clamp(lower)*145)].join('/')
  if(mark===signature)return
  signature=mark
  food.visible=!damaged
  for(let i=0;i<positions.length;i++){
   let [x,z,y,width,a]=positions[i]
   const u=(x-.026)/.186
   if(damaged&&i%5===0){x=.187+u*.029;z=.068+z*.362;y+=.005}
   for(const pass of [0,1]){
    const d=(pass?lower:line)*1.06-u
    if(d<=0)continue
    const mid=track(u,pass),side=z<mid?-1:1
    const shift=clamp(d*20)*Math.max(0,.009-Math.abs(z-mid))
    z+=side*shift
    y+=shift*.42
   }
   o.position.set(x,y,z);o.scale.setScalar(width);o.rotation.set(a,a*.27,a*.87)
   o.updateMatrix();salt.setMatrixAt(i,o.matrix)
  }
  salt.instanceMatrix.needsUpdate=true
 }
 function dispose(){if(disposed)return;disposed=true;root.removeFromParent();for(const g of assets)g.dispose();assets.clear()}
 update(0)
 return {root,update,dispose}
}
export {breakfast48}
