// South Port rolling interiors. Metres, Y up, windscreen on -Z.
// The central walk strip, two exhibit stands and crew clearances belong to the host.
// Windows open onto the live travelling world; there is no static scenery here.
function cabin25(i){
 const names=['Minnow','Claret','Kite','Ox','Lucent','Daybreak']
 if(!Number.isInteger(i)||!names[i])throw RangeError('Unknown cabin')
 const set=new T.Group(),root=set,loads=[],ams=[],lamps=[],groups=new Map(),resources=new Set()
 const own=o=>{resources.add(o);return o}
 set.name='South Port / Cabin / '+names[i]
 const pi=Math.PI,hp=pi/2,tau=2*pi,pm=[-1,1]
 let seed=1423+i
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const iron=0x3d5360,black=0x101b20,ink=0x06131b,wood=0x875238,gold=0xe6a55a,bronze=0xb47746,tin=0xc8cbc3
 const teal=0x23545b,cyan=0x8efaff,ivory=0xffebce,paper=0xd9bf96,red=0xa04030,amber=0xffc071,white=0xffffff
 function texture(n,name){
  let map
  loads.push(new Promise(ok=>{
   map=own(new T.TextureLoader().load(n>11?art24(n):art23(n),()=>ok(true),undefined,()=>ok(false)))
  }))
  map.name=name;map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  map.userData.mimeType='image/jpeg'
  return map
 }
 const plaster=i===4?texture(1,'Fan paper'):null,grain=[0,3,4].includes(i)?texture(2,'Rosewood'):null
 const tile=[0,2].includes(i)?texture(3,'Tile'):null,alloy=texture(4,'Alloy')
 const seams=[2,3,5].includes(i)?texture(56,'Pressure skin'):null
 const fabric=(()=>{
  const data=new Uint8Array(256*256*4)
  for(let i=0;i<65536;i++){
   const f=199+Math.round(31*rnd())+(i%2?8:-8)+((i>>8)%2?11:-11)
   data[i*4]=data[i*4+1]=data[i*4+2]=f;data[i*4+3]=255
  }
  const t=own(new T.DataTexture(data,256,256,T.RGBAFormat));t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;return t
 })()
 const standard=(roughness,metalness=0,map=null,bumpScale=.0)=>own(new T.MeshStandardMaterial({roughness,metalness,map,
  ...(map&&bumpScale?{bumpMap:map,bumpScale}:{}),vertexColors:true}))
 const paint=standard(.55,.09),metal=standard(.3,.66),brass=standard(.32,.54,alloy,.007),timber=standard(.47,.025,grain,.009)
 const stone=standard(.49,.045,tile,.01),wall=standard(.84,0,plaster,.006),cloth=standard(.89,.0,fabric,.014)
 const bulb=own(new T.MeshBasicMaterial({vertexColors:true})),fixed=own(new T.MeshBasicMaterial({vertexColors:true}))
 const unit=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,18),new T.SphereGeometry(.5,14,9),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,5,5,5),new T.CylinderGeometry(.335,.5,1,32,1,true),new T.TorusGeometry(.46,.04,7,48),new T.TorusGeometry(.405,.095,10,44)]
 // Chamfer with a cylindrical tangent through each edge and a smooth corner.
 {
  const {position:p,normal:n}=unit[4].attributes
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3()
  const round=u=>Math.sign(u)*(Math.abs(u)>.44?.50:Math.abs(u)>.24?.452:.394)
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i);a.set(round(a.x),round(a.y),round(a.z))
   b.copy(a).clampScalar(-.394,.394);v.subVectors(a,b).normalize();a.copy(b).addScaledVector(v,.106)
   p.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i,v.x,v.y,v.z)
  }
 }
 let frame=new T.Matrix4(),moving=null
 const tmp=new T.Object3D(),up=new T.Vector3(0,1,0)
 function at(x,y,z,yaw,fn){
  const prev=frame
  frame=prev.clone().multiply(new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
  fn();frame=prev
 }
 function part(shape,x,y,z,w,h,d,color,mat=paint,rx=0,ry=0,rz=0,intensity=1,scale=0){
  tmp.position.set(x,y,z)
  if(rx?.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.scale.set(w,h,d);tmp.updateMatrix()
  const group=moving||groups
  if(!group.has(mat))group.set(mat,[])
  group.get(mat).push([unit[shape],frame.clone().multiply(tmp.matrix),new T.Color(color).multiplyScalar(intensity),scale,w,h,d])
 }
 const box=(...a)=>part(0,...a),tube=(...a)=>part(1,...a),orb=(...a)=>part(2,...a)
 const soft=(...a)=>part(4,...a),plane=(x,y,z,w,h,c,m,rx=0,ry=0,rz=0,k=1,s=0)=>part(3,x,y,z,w,h,1,c,m,rx,ry,rz,k,s)
 function link(x,y,z,a,b,c,w,col,m=metal){
  const v=new T.Vector3(a-x,b-y,c-z),l=v.length()
  tube((x+a)/2,(y+b)/2,(z+c)/2,w,l,w,col,m,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function groupMesh(mat,parts,where=set){
  let count=0,indices=0
  for(const [g] of parts){count+=g.attributes.position.count;indices+=g.index.count}
  const v=new T.Vector3(),n=new T.Vector3(),normals=new T.Matrix3(),geom=own(new T.BufferGeometry())
  const arrays=[new Float32Array(3*count),new Float32Array(3*count),new Float32Array(2*count),new Float32Array(3*count)]
  const [pos,dir,uv,col]=arrays,idx=count>65535?new Uint32Array(indices):new Uint16Array(indices)
  let offset=0,index=0
  for(const [g,t,c,s,w,h,d] of parts){
   const a=g.attributes
   normals.getNormalMatrix(t)
   for(let i=0;i<a.position.count;i++){
    const j=offset+i
    v.fromBufferAttribute(a.position,i).applyMatrix4(t).toArray(pos,j*3)
    n.fromBufferAttribute(a.normal,i)
    const edge=Math.abs(n.x)>.7,cap=Math.abs(n.y)>.7
    uv[j*2]=a.uv.getX(i)*(s?(edge?d:w)*s:1)
    uv[j*2+1]=a.uv.getY(i)*(s?(cap?d:h)*s:1)
    n.applyNormalMatrix(normals).toArray(dir,j*3);c.toArray(col,j*3)
   }
   for(let i=0;i<g.index.count;i++)idx[index++]=offset+g.index.array[i]
   offset+=a.position.count
  }
  ;['position','normal','uv','color'].forEach((a,i)=>geom.setAttribute(a,new T.BufferAttribute(arrays[i],i===2?2:3)))
  geom.setIndex(new T.BufferAttribute(idx,1))
  const mesh=new T.Mesh(geom,mat);mesh.name=names[i]+' / '+(mat.map?.name||mat.type)
  mesh.receiveShadow=!mat.isMeshBasicMaterial;mesh.renderOrder=mat.transparent?mat===ao?2:3:0;where.add(mesh)
 }
 function gradient(square){
  const pixels=new Uint8Array(128*128*4)
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const x=(i-63.5)/63.5,y=(j-63.5)/63.5
   const r=square?Math.pow(x**8+y**8,1/8):Math.hypot(x,y)
   const alpha=square?1-T.MathUtils.smoothstep(r,.52,1):Math.max(0,1-r*r)**3
   const off=(j*128+i)*4;pixels[off]=pixels[off+1]=pixels[off+2]=255;pixels[off+3]=Math.round(255*alpha)
  }
  const t=own(new T.DataTexture(pixels,128,128,T.RGBAFormat))
  t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t
 }
 const feather=gradient(false)
 const ao=own(new T.MeshBasicMaterial({transparent:true,map:gradient(true),opacity:.58,depthWrite:false,color:0x070909}))
 const bloom=own(new T.MeshBasicMaterial({transparent:true,map:feather,opacity:.29,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false}))
 const shadow=(x,z,w,d,y=.002)=>plane(x,y,z,w,d,0xffffff,ao,-hp)
 const W=[2.28,2.17,2.32,2.32,2.74,2.52][i],H=[2.84,2.86,2.76,2.88,3.56,3.12][i],L=5.58
 const trim=[0xff8d38,0xff4b2a,0x58dfec,0xffb231,0xffbd70,0x96ceff][i],steel=[0x17454a,0xa02014,0x2c797e,0x434b4d,0x4f2629,0x596678][i]
 const gloss=standard(.25,.32),rubber=standard(.92,.04)
 const slab=(x,y,z,w,h,d,c=white,m=timber,k=.85)=>box(x,y,z,w,h,d,c,m,0,0,0,1,k)
 const post=(x,z,h=H,w=.16,c=ink)=>box(x,h/2,z,w,h,w,c,metal)
 const halo=(x,y,z,w,h,c,rot=0,p=.55)=>plane(x,y,z,w,h,c,bloom,rot,0,0,p)
 const strip=(x,y,z,w,h,d,c,v=3)=>box(x,y,z,w,h,d,c,bulb,0,0,0,v)
 const key=(x,y,z,c,p,d=9)=>{
  const l=new T.PointLight(c,p,d,2);l.position.set(x,y,z);l.name='Pool '+(lamps.length+1)
  set.add(l);lamps.push([l,p]);return l
 }
 const idx=String(i+1).padStart(2,'0')
 const mats=new Map()
 function graphic(title,tag='',kind='warm'){
  const id=title+tag+kind
  if(mats.has(id))return mats.get(id)
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  canvas.width=768;canvas.height=192
  const tint={warm:'#ffcb81',ice:'#99effc',acid:'#d3ef5d',red:'#ff5934',pearl:'#fff2d2',black:'#13232b'}[kind]
  ctx.fillStyle=kind==='black'?'#f3a939':kind==='pearl'?'#671b11':'#09171d';ctx.fillRect(0,0,768,192)
  ctx.fillStyle=tint
  ctx.fillRect(10,12,3,168);ctx.fillRect(754,12,3,168)
  for(let x=31;x<746;x+=18){const h=x%5?4:9;ctx.fillRect(x,176-h,2,h)}
  ctx.textAlign='center';ctx.font=(i===4?'500 94px Georgia, serif':'bold 87px Arial,sans-serif')
  ctx.fillText(title,384,tag?103:123,690)
  ctx.font='bold 28px monospace';ctx.fillText(tag,384,148,693)
  const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.name=title
  const m=own(new T.MeshBasicMaterial({map:tex,vertexColors:true}));mats.set(id,m);return m
 }
 function sign(x,y,z,w,title,tag='',kind='warm',rot=0){
  box(x,y,z,w+.066,w/4+.066,.066,ink,metal,rot)
  plane(x,y-.035*Math.sin(rot),z+.035*Math.cos(rot),w,w/4,white,graphic(title,tag,kind),rot,0,0,1.45)
 }
 function half(s,fn){at(s*W,0,0,-s*hp,fn)}
 function lug(x,y,z,w,h,d,c){
  soft(x,y,z,w,h,d,c)
  for(const a of pm){
   box(x+w*a*.35,y,z,.03,h+.01,d+.01,ink,rubber)
   box(x,y+h*.5,z+a*.09,w*.28,.025,.017,black)
  }
 }

 const claret=0x9d2624, night=0x162834, chestnut=0x643d2b, mint=0xbcffdb, salt=0xdce5d3
 const satin=standard(.4,.36),skin=seams?standard(.54,.18,seams,.0046):paint
 const redlamp=own(new T.MeshBasicMaterial({vertexColors:true}))
 const led=own(new T.MeshBasicMaterial({vertexColors:true}))
 const glass=own(new T.MeshStandardMaterial({transparent:true,color:0x9dceca,roughness:.1,metalness:.12,side:T.DoubleSide,opacity:.073,depthWrite:false}))
 const heading=['MINNOW','CLARET','KITE','OX','Lucent','DAYBREAK'][i]
 const desc=['LOW BELL   /   HYDROFOIL 12','CINDER LOOP    •    EXPRESS','LIFE FLIGHT    •    04','NINE LOCKS    /    TOW 86','THE  OBSERVATION  DECK','ORBITAL     /     RS 06'][i]
 const hue=['warm','pearl','ice','black','warm','ice'][i]
 const bevel=[.29,.4,.48,.32,.64,.67][i]
 const ribs=[0x27535a,0xd1b98a,0xe8efe7,0x3f4747,0xeab366,0x415261][i]
 const seat=[0x27665e,claret,0x336d78,0x494440,0x5d1730,0x475965][i]
 const ceil=[0xe2cfaf,0xd9cab0,0xc8dfdc,0x3c4342,0xc5794d,0xb5bece][i]
 const deck=[0x435655,0x4e4948,0x587885,0x333c40,0x772338,0x37445d][i]
 let countParts=0
 const nodes=[]
 function assembly(name,x,y,z,axis,fn,draw){
  const parent=new T.Group();parent.name=name;parent.matrix.copy(frame);parent.matrix.multiply(new T.Matrix4().makeTranslation(x,y,z));parent.matrix.decompose(parent.position,parent.quaternion,parent.scale)
  const pivot=new T.Group();pivot.name='Axis_'+nodes.length
  parent.add(pivot);set.add(parent)
  const saved=frame;frame=new T.Matrix4();moving=new Map();draw()
  for(const [mat,parts] of moving){groupMesh(mat,parts,pivot);countParts+=parts.length}
  const change=(t,v,a)=>{pivot.rotation[axis]=fn(t,v,a)}
  ams.push(change);nodes.push(pivot)
  frame=saved;moving=null
 }
 function bend(points,width,c,m=metal){
  for(let n=1;n<points.length;n++)link(...points[n-1],...points[n],width,c,m)
 }
 function batten(x1,y1,x2,y2,z,w,depth,c,m=metal){
  box((x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(x2-x1,y2-y1)+.006,w,depth,c,m,0,0,Math.atan2(y2-y1,x2-x1))
 }
 function truss(z,reach=bevel,width=.108){
  for(const s of pm){
   box(s*(W-.063),(H-reach)/2,z,.129,H-reach,.12,black)
   box(s*(W-.136),(H-reach)/2,z,.036,H-reach,width,ribs,satin)
   batten(s*(W-.085),H-reach-.07,s*(W-reach-.065),H-.088,z,.144,.13,black)
   batten(s*(W-.16),H-reach-.054,s*(W-reach-.055),H-.159,z,.063,width,ribs,satin)
  }
  box(0,H-.08,z,2*(W-reach),.158,.125,black)
  box(0,H-.154,z,2*(W-reach),.028,width,ribs,satin)
 }
 function handrail(x,y,z,l,w=.027,c=tin){
  link(x-l/2,y,z,x+l/2,y,z,w,c)
  for(const s of pm)link(x+l*.48*s,y,z,x+l*.48*s,y,z-.12,w,c)
 }
 function vent(x,y,z,w,h,n=6){
  box(x,y,z,w,h,.043,ink)
  for(let j=0;j<n;j++)box(x,y-h/2+(j+.5)*h/n,z+.026,w*.97,h/n*.49,.019,iron,satin,.18)
 }
 function shell(){
  // Fitted utility plates, carpet and wet-service timber are unique to their vehicle.
  slab(0,-.098,0,W*2+.12,.164,L*2+.074,black,paint)
  if(i===0){
   for(let j=-12;j<=12;j++){
    const p=2*W/25
    for(let n=0;n<6;n++){
     const z=-L+(n+.5)*2*L/6
     slab(p*j,-.024,z,p-.004,.048,2*L/6-.008,rnd()<.5?0xe9c49a:0xcda07c,timber,1.2)
     for(const d of pm)tube(p*j,.001,z+d*.883,.012,.003,.012,0x36211b)
    }
   }
  }else if(i===4){
   slab(0,-.03,0,W*2,.06,L*2,0xffddab,timber)
   const rug=standard(.92,0,texture(5,'Imperial runner'),.003)
   for(const s of pm)slab(0,.004,s*L*.5,2.72,.008,L,0xffdab5,rug,0)
   for(const s of pm){box(1.47*s,.002,0,.028,.007,L*2,gold,metal);box(1.553*s,.002,0,.009,.007,L*2,bronze)}
  }else{
   const p=2*W/5,q=L/6
   for(let n=-2;n<=2;n++)for(let j=0;j<12;j++){
    const x=n*p,z=-L+(j+.5)*q
    slab(x,-.026,z,p-.014,.052,q-.014,n===0&&i===2?0x7897a2:deck,i===5||i===3?skin:paint,i===3?.53:.87)
    if(i===3||i===5){
     for(const side of pm){
      box(x+p*.41*side,.002,z,.028,.005,q*.81,iron,satin)
      for(const t of pm)box(x+p*.36*side,.003,z+q*.41*t,.04,.006,.04,tin,metal)
     }
    }
   }
   for(const s of pm){
    const x=i===1?1.23:1.19
    box(x*s,.003,0,.079,.007,2*L,ink)
    box(x*s,.01,0,.03,.003,2*L,trim,bulb,0,0,0,.59)
    if(i===3||i===2)for(let j=0;j<28;j++)box(x*s*.86,.008,-L+.199+j*.398,.118,.007,.062,trim,paint,0,.517*s)
   }
  }
  box(0,H+.044,0,W*2,.105,L*2,black)
  for(const s of pm){
   half(s,()=>{
    box(0,.049,.141,2*L,.098,.17,ink,metal)
    box(0,.104,.184,2*L,.055,.075,steel,gloss)
    shadow(0,.27,L*2,.84,.014)
    for(let b=0;b<9;b++){
     const u=2*L/9,x=-L+(b+.5)*u
     if(i===4)slab(x,.44,0,u-.008,.78,.153,0xe7a776,timber,.9)
     else slab(x,.425,0,u-.008,.85,.166,i===2?salt:steel,i===5||i===3?skin:paint,.69)
    }
    box(0,.87,.018,L*2,.09,.248,black,metal)
    box(0,.92,.066,L*2,.044,.252,ribs,satin)
    box(0,H-.141,.06,L*2,.34,.159,steel)
    // Transparent moving glazing only. No photograph is attached to the hull.
    plane(0,H*.51+.237,-.035,L*2,H-.58,white,glass)
   })
  }
  for(const s of pm)at(0,0,s*L,s>0?pi:0,()=>{
   box(0,.414,0,2*W,.83,.18,steel)
   box(0,.818,.069,W*2,.082,.21,ribs,satin)
   box(0,H-.21,0,W*2,.5,.22,i===4?chestnut:steel)
   if(s<0){
    for(const d of pm){
     const x=d*(W-.255),l=d*(W*.57)
     box(x,H/2,.047,.42,H,.21,steel)
     box(x-d*.22,H/2,.132,.044,H,.138,ribs,metal)
     batten(l,.84,l*.82,H-.355,.05,.069,.117,ink)
     batten(x,.874,x-d*.31,1.18,.084,.121,.116,ribs)
     batten(x,H-.473,x-d*.35,H-.856,.075,.078,.153,ribs)
     box(x,1.49,.153,.247,.862,.143,black)
     for(let n=0;n<7;n++)strip(x,1.2+n*.091,.226,.164,.023,.008,n===5?trim:cyan,.76)
    }
    plane(0,H*.5+.195,-.03,W*2,H-.91,white,glass)
    box(0,H-.453,.153,W*2,.06,.22,black,metal)
    for(const d of pm)strip(d*(W-.554),H-.502,.179,.596,.019,.127,trim,2.42)
    sign(0,H-.283,.153,[2.04,2.08,1.89,1.89,2.42,2.32][i],heading,desc,hue,.06)
   }else{
    // Rear access with a paired pressure door and recessed manual release.
    box(0,H*.5,0,W*2,H,.146,black)
    for(const d of pm){
     const x=d*.464
     slab(x,1.24,.108,.904,2.48,.127,i===4?0xd19978:steel,i===4?timber:gloss)
     soft(x,1.636,.182,.628,.742,.115,ink)
     soft(x,1.636,.244,.533,.627,.015,night,gloss)
     for(let n=0;n<4;n++)box(x,1.4+.156*n,.26,.449,.011,.016,iron,metal)
     box(d*.13,1.12,.267,.045,.351,.061,tin,metal)
     box(d*.965,1.218,.101,.082,2.445,.266,ribs)
     vent(x,.482,.183,.548,.382,7)
     slab(d*(W+1)*.5,H*.5,.086,W-1.08,H,.217,i===2?salt:steel,i===5?skin:i===4?wall:gloss)
     box(d*1.151,1.213,.228,.21,.459,.093,black)
     orb(d*1.151,1.25,.282,.118,.118,.058,d>0?red:teal)
     strip(d*1.151,1.12,.28,.145,.019,.018,cyan)
    }
    sign(0,2.49,.233,1.27,'EXIT','MANUAL RELEASE  /  AFT','ice')
   }
  })
 }
 function stripLamps(pos,y,w,c,p=3,bar=1.28){
  const dz=2*L/Math.round(2*L/bar)
  for(let z=-L+dz*.5;z<L;z+=dz){
   box(pos,y+.021,z,w+.112,.101,dz-.04,ink,metal)
   strip(pos,y-.036,z,w,.024,dz-.143,c,p)
   halo(pos,y-.052,z,w*3.2,dz*1.45,c,hp,.47)
  }
 }
 function pipe(x,y,w,c=iron){
  link(x,y,-L,x,y,L,w,c)
  for(let k=-4;k<=4;k++)tube(x,y,k*1.13,w*1.23,.054,w*1.23,tin,metal,hp)
 }
 function railCap(j,hood,color){
  // Local coordinates on each side run along the hull.
  box(0,H-hood*.5,.067,L*2,hood,.236,color)
  box(0,H-hood,.054,L*2,.079,.176,ink,metal)
  box(0,H-hood-.03,.107,L*2,.024,.146,ribs,satin)
  for(let k=0;k<=j;k++){
   const x=-L+k*2*L/j
   box(x,H*.5,.023,.13,H,.171,ink,metal)
   box(x,H*.5,.128,.079,H,.038,ribs,satin)
   for(const y of [.98,H-hood-.12])tube(x,y,.164,.043,.028,.043,black,metal,hp)
  }
 }
 function cove(x,r,sheet,thick=.124,steps=6){
  // Tangent strips describe a varying radius overhead without pinching the window frame.
  for(const s of pm)for(let j=0;j<steps;j++){
   const a=j*hp/steps,b=(j+1)*hp/steps
   batten(s*(x+r*Math.cos(a)),H-r+r*Math.sin(a),s*(x+r*Math.cos(b)),H-r+r*Math.sin(b),0,thick,2*L,sheet,i===4?timber:paint)
  }
 }


 // Vessel-specific CRTs. The lettering and marks stay legible when approached on foot.
 let animateDisplay
 function tubeFace(n) {
  const label=['ECHO SOUNDER','BLOCK OCCUPANCY','FLIGHT PATH','LOAD CELLS','TRIM / FWD','RENDEZVOUS'][i]
  const ca=document.createElement('canvas'),ct=ca.getContext('2d'),w=ca.width=640,h=ca.height=320
  const line=i===4?'#ffd585':i===3?'#d6ff93':'#86f8e9',bg=i===4?'#2f1320':'#071821'
  ct.fillStyle=bg;ct.fillRect(0,0,w,h)
  ct.strokeStyle=line;ct.lineWidth=1;ct.globalAlpha=.24
  for(let x=0;x<w;x+=24){ct.beginPath();ct.moveTo(x,44);ct.lineTo(x,280);ct.stroke()}
  for(let y=46;y<280;y+=24){ct.beginPath();ct.moveTo(0,y);ct.lineTo(w,y);ct.stroke()}
  ct.globalAlpha=1;ct.fillStyle=line;ct.font='bold 24px monospace'
  ct.fillText(n===1?i===2?'VITALS  /  INPUT B':'RESERVE  /  AUX':n===2?'BATTERY BANKS':label,13,29);ct.fillText(n===1?'74.4':'01.A',550,29)
  if(n===0&&(i===0||i===4||i===5)){
   for(let j=0;j<3;j++){
    ct.globalAlpha=.54;ct.lineWidth=3;ct.beginPath();ct.arc(300,162,41+j*36,0,tau);ct.stroke()
   }
   for(let j=0;j<70;j++){
    const x=rnd()*540+60,y=rnd()*200+60
    ct.fillStyle=rnd()<.14?'#f98122':line;ct.globalAlpha=.38+rnd()*.62
    ct.fillRect(x,y,4,4)
   }
   ct.globalAlpha=1
   ct.fillStyle=line;ct.fillText(['-8.4 M','','','','-2°','+12.6'][i],18,183);ct.fillText('17.4',525,183)
  }else if(n===0&&i===1){
   for(let j=0;j<7;j++){
    const x=27+j*88
    ct.beginPath();ct.lineWidth=5
    ct.moveTo(20,152);ct.lineTo(609,152);ct.moveTo(114,152);ct.lineTo(182,222);ct.lineTo(389,222);ct.lineTo(454,152);ct.stroke()
    ct.fillStyle=[1,5].includes(j)?'#ffbd63':line;ct.fillRect(x-7,134,14,38);ct.fillText(('0'+(12+j)).slice(-2),x-12,105)
   }
   ct.fillText('PASSING LOOP',205,255)
  }else if(n===0&&i===3){
   for(let j=0;j<6;j++){
    const x=37+j*96,h=[92,75,102,143,112,95][j]
    ct.lineWidth=3;ct.strokeRect(x,63,76,163)
    ct.fillStyle=j===3?'#fcb245':line
    ct.fillRect(x+5,221-h,66,h);ct.fillText('0'+(j+1),x+21,256)
   }
  }else if(n===2){
   for(let j=0;j<19;j++){
    const h0=52+Math.floor(154*rnd())
    ct.fillStyle=h0<89?'#ff865a':line;ct.fillRect(18+j*32,265-h0,22,h0)
   }
  }else{
   for(const s of pm){
    ct.lineWidth=4;ct.strokeStyle=s<0?line:'#f6ad54';ct.beginPath()
    for(let j=0;j<=90;j++){
     const phase=j%17
     const pulse=phase===9?-43:phase===10?23:phase===11?-5:0
     ct.lineTo(12+j*6.72,166+s*50+Math.cos(.24*j)*9+(n===1&&i===2?pulse:24*Math.sin(j*.28*s+.6)))
    }
    ct.stroke()
   }
  }
  ct.fillStyle=line;ct.font='bold 20px monospace';ct.fillText(heading+'   •   '+idx+'    /    LINK ENABLED',15,305)
  const map=own(new T.CanvasTexture(ca));map.name=label+' • '+n;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  if(n===0){
   // Keep the calibrated graticule. Redraw only the moving layer at instrument rate.
   const grid=document.createElement('canvas')
   grid.width=w;grid.height=h;grid.getContext('2d').drawImage(ca,0,0)
   let shown=-1
   animateDisplay=(t,v,a)=>{
    const tick=Math.floor(t*8)*2+Number(!!a)
    if(tick===shown)return
    shown=tick
    ct.drawImage(grid,0,0)
    ct.save()
    ct.fillStyle=bg;ct.fillRect(0,275,w,45);ct.fillRect(484,0,156,43)
    ct.fillStyle=a?'#ff7246':line;ct.font='bold 23px monospace'
    ct.fillText(a?'CAUTION   /   CHECK SYSTEMS':heading+'    •    '+idx+'    /    LINK ENABLED',15,307)
    ct.fillText('PWR '+Math.round(100*v)+'%',492,30)
    ct.strokeStyle=a?'#ff6332':'#ffbf63';ct.lineWidth=4
    if(i===1){
     ct.fillStyle=a?'#ff6332':'#ffbf63';ct.fillRect(28+513*v,117,26,12)
    }else if(i===2){
     const x=18+(t*157)%590;ct.beginPath();ct.moveTo(x,51);ct.lineTo(x,264);ct.stroke()
    }else if(i===3){
     const y=191-v*106;ct.beginPath();ct.moveTo(16,y);ct.lineTo(611,y);ct.stroke()
    }else{
     const a0=t*1.62
     ct.translate(300,162);ct.rotate(a0);ct.beginPath();ct.moveTo(0,0);ct.lineTo(115,0);ct.stroke()
     ct.fillStyle=line;ct.globalAlpha=.24;ct.beginPath();ct.moveTo(0,0);ct.arc(0,0,112,-.61,0);ct.fill()
    }
    ct.restore();map.needsUpdate=true
   }
  }
  return own(new T.MeshBasicMaterial({vertexColors:true,map}))
 }
 const dials=[0,1,2].map(tubeFace)
 function screen(x,y,z,w,n,rot=0){
  const h=w*.51
  box(x,y,z,w+.065,h+.069,.087,ink,gloss,rot)
  plane(x,y-.046*Math.sin(rot),z+.046*Math.cos(rot),w,h,white,dials[n],rot,0,0,1.65)
  for(let j=-2;j<=2;j++){
   const dy=-h*.57
   box(x+j*w*.16,y+dy*Math.cos(rot)-.046*Math.sin(rot),z+.047*Math.cos(rot)+dy*Math.sin(rot),w*.091,.009,.005,j===2?amber:cyan,fixed,rot)
  }
 }
 function wheel(x,y,z,size,ornate){
  const m=ornate?bronze:iron
  tube(x,y,z-.097,size*.26,.196,size*.26,ink,metal,hp)
  assembly('Steering column',x,y,z,'z',(t,v)=>.363*Math.sin(t*.63)*v,()=>{
   part(6,0,0,0,size,size,size,ornate?gold:tin,satin)
   for(let n=0;n<8;n++){
    let a=n*pi/4
    link(0,0,0,size*.47*Math.sin(a),size*.47*Math.cos(a),0,.024,m)
    if(ornate)orb(size*.53*Math.sin(a),size*.53*Math.cos(a),0,.032,size*.21,.032,0x622f16,timber,0,0,-a)
   }
   tube(0,0,.006,size*.23,.055,size*.23,m,metal,hp)
   tube(0,0,.036,size*.14,.008,size*.14,gold,metal,hp)
  })
 }
 function bridge(){
  const brassWheel=i===0||i===4,desk=i===4?0xbf8156:i===2?0xcde0d9:steel
  const woodwork=i===4||i===0
  at(0,0,-L,0,()=>{
   const w=W-.36
   for(const s of pm){
    const x=s*w*.59
    slab(x,.455,.523,w*.756,.89,.862,desk,woodwork?timber:gloss)
    vent(x,.38,.973,w*.511,.37,6)
    box(x,.736,.967,w*.678,.078,.073,ink,metal)
    box(x,.736,1.011,w*.53,.013,.02,ribs,satin)
   }
   box(0,.836,.521,w*2,.172,.927,black,metal)
   slab(0,.947,.538,w*2,.076,.958,desk,woodwork?timber:paint)
   box(0,.87,1.004,2*w,.044,.019,woodwork?gold:steel,gloss)
   sign(0,.734,.882,.68,'HELM','HAND CONTROL',hue)
   if(brassWheel){
    wheel(0,.974,1.179,.37,true)
    screen(0,1.187,.336,.63,0,-.21)
   }else{
    screen(0,1.166,.489,.688,0,-.41)
    if(i===3)wheel(0,.907,1.147,.389,false)
    else{
     for(const s of pm){
      const x=s*.194
      tube(x,.999,.855,.129,.041,.129,black)
      link(x,1.0,.84,x,1.137,.811,.028,0x939693)
      soft(x,1.148,.814,.074,.141,.077,ink,gloss,-.25)
      orb(x,1.21,.821,.047,.041,.048,s>0?red:trim)
     }
    }
   }
   for(const s of pm){
    const x=s*w*.481,z=.36
    screen(x,1.124,z,.578,s>0?1:2,-.36)
    box(x,1.025,.769,.749,.082,.369,iron,metal,.0)
    for(let n=-3;n<=3;n++)for(let m=0;m<3;m++){
     const q=m===0&&n%3===0
     box(x+n*.091,1.071,.684+m*.087,.063,.024,.049,q?trim:ink,q?bulb:paint)
     if(!q)box(x+n*.091,1.085,.684+m*.087,.035,.003,.009,tin,satin)
    }
    for(let j=0;j<4;j++){
     const u=s*(w-.23)
     tube(u,1.013,.485+.128*j,.066,.083,.066,black)
     tube(u,1.062,.485+.128*j,.066,.014,.066,j===0?amber:tin,metal)
    }
    soft(s*(w-.274),1.193,.223,.365,.45,.166,iron,gloss)
    sign(s*(w-.274),1.346,.342,.333,s>0?'AUX':'MAIN','','ice')
    tube(s*(w-.274),1.141,.319,.214,.029,.214,ink,metal,hp)
    tube(s*(w-.274),1.141,.338,.196,.011,.196,ivory,bulb,hp)
    for(let j=-5;j<=5;j++){
     const a=j*.415
     box(s*(w-.274)+.079*Math.sin(a),1.141+.079*Math.cos(a),.345,.005,.02,.006,black,paint,0,0,-a)
    }
    assembly(s>0?'Auxiliary pressure':'Engine speed',s*(w-.274),1.141,.351,'z',(t,v,a)=>1.52-2.91*v+.04*Math.cos(t*4.2)+(a?.18:0),()=>{
     box(0,.037,0,.009,.083,.006,0xc33822)
     tube(0,0,.007,.018,.009,.018,black,metal,hp)
    })
   }
   shadow(0,.681,w*2+.26,1.61,.019)
  })
 }
 // MINNOW. Varnished deck, woven fenders, paired cork rings and articulated scuppers.
 function hydrofoil(){
  cove(W-.35,.35,teal)
  slab(0,H-.031,0,W*2-.67,.078,2*L,0xe7c798,timber,1)
  for(let j=-4;j<=4;j++)box(j*.373,H-.079,0,.014,.034,L*2,chestnut)
  for(const s of pm){
   pipe(s*.92,H-.194,.049,gold)
   half(s,()=>{
    railCap(6,.45,steel)
    box(0,1.017,.144,2*L,.056,.099,chestnut,timber)
    box(0,2.365,.191,2*L,.037,.022,bronze,metal)
    for(let n=-2;n<=2;n++){
     const x=n*L/3
     box(x,.483,.219,1.734,.173,.279,0x40231a,timber)
     for(let j=0;j<6;j++)slab(x,.509,.208+j*.091,1.692,.052,.084,0xebbd88,timber)
     for(let j=0;j<3;j++)slab(x,.636+.103*j,.173,1.655,.088,.072,0xd1ae86,timber)
     for(const d of pm){
      box(x+.659*d,.227,.416,.087,.449,.391,steel,metal)
      box(x+.706*d,.235,.652,.067,.454,.038,gold,metal)
     }
     handrail(x,1.017,.248,1.359,.027,gold)
     shadow(x,.44,1.86,1.092,.008)
    }
    for(const n of [-2,0,2]){
     const x=n*L/3
     box(x,1.713,.159,.56,1.387,.138,teal)
     box(x,1.978,.236,.523,.039,.127,black)
     part(7,x,1.597,.278,.69,.69,.61,0xdd4b19)
     part(6,x,1.597,.267,.825,.825,.46,0xe2d7b3,cloth)
     for(let a=0;a<4;a++){
      const q=a*hp
      box(x+.279*Math.sin(q),1.597+.279*Math.cos(q),.28,.081,.142,.126,salt,cloth,0,0,-q)
     }
     const txt=n===0?'DECK 01':'PFD'
     sign(x,2.172,.255,.636,txt,'MINNOW','warm')
    }
    for(const n of [-1,1]){
     const x=n*L/3
     sign(x,2.521,.246,1.32,n<0?'LOW BELL':'PIER 12',n<0?'NIGHT CROSSING':'TIDE WATCH','warm',.16)
     for(let j=0;j<9;j++){
      const u=x+(j-4)*.069
      tube(u,2.291,.226,.045,.191,.045,0x514330)
     }
    }
    for(const e of pm){
     post(4.615*e,.211,H,.094,black)
     if(e*s<0){
      for(let j=-1;j<=1;j++)tube(e*4.228+j*.125,.41,.531,.111,.698,.111,j===0?red:ivory)
      box(e*4.228,.36,.611,.529,.134,.042,black,metal)
      sign(e*4.228,.402,.649,.49,'AIR','','black')
     }else{
      for(let j=0;j<12;j++)part(6,4.116*e,.137+.036*j,.476,.487,.487,.475,0xb9a574,cloth,hp)
     }
    }
   })
  }
  for(let j=-2;j<=2;j++){
   const z=j*2.13
   box(0,H-.116,z,2*W-.334,.127,.091,teal)
   tube(0,H-.206,z,.345,.159,.345,black,metal)
   part(5,0,H-.268,z,.59,.114,.59,0xcda353,brass)
   tube(0,H-.323,z,.491,.028,.491,ivory,bulb,0,0,0,3.56)
   halo(0,H-.322,z,1.86,.774,amber,0,1)
  }
  for(const s of pm)assembly('Windscreen wiper '+s,s*.91,.936,-L+.201,'z',(t,v)=>.81*Math.sin(t*(1.41)+s*.14)*(.32+.67*v),()=>{
   link(0,0,0,.169,1.124,0,.025,ink)
   box(.168,1.012,-.031,.046,.72,.034,black)
  })
 }


 // CLARET. Fluted ivory roof and a mahogany red operator car, old platform panels.
 function train(){
  cove(W-.429,.429,0xe3d5bb)
  box(0,H-.039,0,2*W-.79,.099,L*2,0xe6dbc7)
  for(let j=-4;j<=4;j++)box(j*.112,H-.099,0,.046,.032,L*2,j%2===0?tintSteel:0xa99e85,satin)
  for(const s of pm){
   stripLamps(s*.932,H-.112,.229,ivory,2.63,1.88)
   pipe(s*1.488,H-.153,.055,tin)
   half(s,()=>{
    railCap(5,.51,claret)
    box(0,H-.246,.216,2*L,.413,.134,steel,gloss,.147)
    box(0,H-.472,.258,2*L,.049,.092,ivory)
    for(let j=0;j<5;j++){
     const x=(j-2)*2*L/5
     if(j===2){
      // Sliding doors retain clear upper panes.
      for(const d of pm){
       const a=d*.519
       box(a,.56,.223,1.026,1.112,.141,0xd53624,gloss)
       box(a,2.247,.219,1.026,.349,.14,0xd53624,gloss)
       box(d*.046,1.356,.229,.074,2.247,.143,black)
       box(d*.132,1.546,.223,.098,1.087,.13,0xc73721,gloss)
       box(d*.914,1.546,.226,.235,1.087,.137,0xc73721,gloss)
       for(const y of [1.087,2.071])box(a,y,.243,.733,.076,.091,black)
       box(d*.484,1.568,.214,.664,.939,.034,0x6a9aa6,glass)
       vent(a,.368,.314,.734,.361)
       handrail(a,.889,.341,.671,.041,tin)
       strip(d*.054,1.537,.306,.013,1.56,.011,amber,1.4)
      }
      sign(0,2.54,.347,1.356,'STAND CLEAR','POWER DOORS  /  02','black',.19)
      continue
     }
     shadow(x,.376,2.281,1.182,.022)
     box(x,.333,.377,1.969,.16,.411,night,metal)
     for(let q=-1;q<=1;q++){
      const p=x+q*.645
      box(p,.24,.323,.517,.36,.341,0x18272b,metal)
      soft(p,.447,.454,.614,.143,.643,0xac241e,cloth)
      soft(p,.741,.229,.603,.664,.154,0xad1e16,cloth,-.132)
      soft(p,1.061,.185,.551,.143,.133,0x6d1713,cloth,-.132)
      for(let d=-2;d<=2;d++)box(p+d*.079,.762,.307,.013,.384,.018,0x751c19,paint,-.132)
      box(p,.418,.781,.577,.018,.026,gold,satin)
      for(const d of pm)box(p+d*.284,.48,.472,.029,.078,.566,black)
     }
     sign(x,2.557,.342,1.374,j<2?'CINDER LOOP':'ST. ALDEN',j<2?'LAST SERVICE  •  WEST':'NEXT STOP   /   03','pearl',.217)
     for(const d of pm)link(x+1.012*d,.09,.712,x+1.012*d,H-.1,.712,.043,tin)
     link(x-.987,2.19,.723,x+.988,2.19,.723,.049,tin)
     for(const d of pm){
      const u=x+d*.55
      tube(u,2.19,.722,.081,.084,.081,bronze,metal,0,0,hp)
      for(const t of pm)link(u,2.18,.721,u+t*.084,1.929,.721,.018,ink)
      link(u-.09,1.911,.722,u+.091,1.911,.722,.036,ivory)
     }
    }
    for(const s of pm){
     post(s*1.132,.647,H-.04,.058,gold)
     handrail(s*1.158,1.195,.716,.243,.029,tin)
    }
   })
  }
  for(let n=-2;n<=2;n++){
   const z=n*L*.432
   box(0,H-.146,z,W*2-.6,.081,.063,claret,satin)
   box(0,H-.169,z,W*2-.59,.052,.036,gold,metal)
  }
  // Two synchronous signalling flags mounted in front of the cab.
  for(const s of pm)assembly('Signal flag '+s,s*.81,2.31,-L+.147,'z',(t,v,a)=>a?.57*s:.109*s*Math.sin(t*2.74)*v,()=>{
   box(0,-.053,0,.012,.172,.031,ink)
   box(0,-.153,0,.289,.115,.049,black,gloss)
   strip(0,-.153,.032,.25,.053,.016,s<0?cyan:amber,2.18)
  })
 }
 const tintSteel=0x6a7878
 // KITE. Sealed transfer sled, trauma bays, air feeds, green emergency power.
 function tank(x,z,h,col,c,cross){
  tube(x,h*.51,z,.227,h*.814,.227,col,satin)
  for(const s of pm){
   orb(x,h*(.51+s*.388),z,.229,.19,.229,col,satin)
   tube(x,h*(.5+s*.245),z,.242,.078,.242,c)
  }
  tube(x,h*.88,z,.114,.18,.114,tin,metal)
  box(x,h,z,.082,.077,.108,bronze,metal)
  tube(x,h+.035,z,.119,.019,.119,c,metal)
  if(cross){
   box(x,h*.508,z+.117,.12,.038,.011,white)
   box(x,h*.508,z+.118,.036,.117,.013,white)
  }
 }
 function plus(x,y,z,w,col,base) {
  soft(x,y,z,w,w,.041,base)
  box(x,y,z+.023,w*.642,w*.213,.019,col)
  box(x,y,z+.028,w*.213,w*.642,.019,col)
 }
 function medical(){
  cove(W-.64,.64,salt,.116,2)
  box(0,H-.026,0,W*2-.94,.087,L*2,salt)
  for(const s of pm){
   stripLamps(s*.817,H-.082,.358,0xcdfffe,3.2,2.22)
   box(s*1.272,H-.079,0,.097,.131,L*2,teal)
   pipe(s*1.462,H-.306,.038,tin)
   half(s,()=>{
    railCap(5,.485,0xd9d9cb)
    box(0,.879,.083,L*2,.102,.266,0x11656e,gloss)
    for(let n=0;n<5;n++){
     const x=(n-2)*2*L/5
     box(x,H-.414,.189,1.938,.067,.19,teal)
     plus(x-.79,H-.296,.305,.214,red,ivory)
     sign(x,H-.286,.269,1.127,n%2?'OXYGEN':'KITE',n%2?'MANUAL VALVE':'ST. ALDEN  /  04','ice',.21)
    }
   })
  }
  for(let n=-3;n<=3;n++)box(0,H-.091,n*1.398,3.55,.085,.059,tintSteel,satin)
  for(let j=-2;j<=2;j++)box(j*.164,H-.075,0,.115,.08,L*2,j%2?0x738483:0xa3b7ba,gloss)
  half(-1,()=>{
   for(const x of [-2.862,.45,3.441]){
    // Wheeled stretchers strapped into the left rail.
    shadow(x,.508,2.491,1.213,.019)
    for(const d of pm)for(const s of pm){
     const p=x+s*.741,z=.524+d*.276
     tube(p,.129,z,.191,.059,.191,ink,gloss,hp)
     tube(p,.129,z,.09,.069,.09,tin,metal,hp)
     link(p,.179,z,x-s*.55,.619,z,.048,tin)
    }
    box(x,.628,.51,2.052,.106,.794,tin,satin)
    soft(x,.755,.508,1.998,.169,.76,0xade1db,cloth)
    soft(x+.716,.918,.51,.47,.176,.694,ivory,cloth,0,0,.24)
    soft(x-.231,.85,.506,1.398,.187,.711,0x26737e,cloth)
    for(const s of pm){
     box(x-.248+s*.374,.966,.508,.081,.039,.721,ink)
     box(x-.248+s*.374,.918,.861,.081,.089,.023,tin)
     link(x+.885,.744,.87,x+.885,1.947,.87,.024,tin)
    }
    for(const u of pm){
     soft(x+.881+u*.085,1.723,.818,.152,.286,.084,0xa4dacc)
     tube(x+.881+u*.085,1.569,.818,.045,.046,.053,ivory)
    }
    link(x+.884,1.93,.882,x+.738,1.93,.882,.019,tin)
    link(x+.88,1.931,.882,x+1.062,1.93,.882,.019,tin)
    handrail(x,.714,.896,1.873,.038,teal)
    screen(x-.727,1.15,.225,.503,1)
   }
  })
  half(1,()=>{
   for(let n=0;n<6;n++){
    const x=(n-2.5)*1.39
    shadow(x,.332,1.454,.992,.017)
    slab(x,.501,.363,1.314,.998,.557,salt,gloss)
    for(let j=0;j<4;j++){
     const y=.181+j*.195
     box(x,y,.669,1.23,.172,.064,j%2?0xc5dada:0x95bfc5)
     box(x,y,.709,.337,.043,.039,teal,metal)
     box(x-.432,y,.705,.182,.059,.018,j===0?red:ivory)
    }
    box(x,1.018,.394,1.358,.055,.712,night,satin)
    if(n%2===0){
     screen(x,1.285,.418,.674,1,-.105)
     for(let b=0;b<3;b++){
      soft(x+.495,1.095+.118*b,.534,.205,.099,.202,0xe5ebe3)
      strip(x+.494,1.095+.118*b,.642,.134,.027,.02,mint)
     }
    }else{
     lug(x+.261,1.213,.444,.538,.366,.325,red)
     plus(x+.262,1.216,.612,.248,white,red)
     for(let j=0;j<3;j++){
      tube(x-.491+j*.138,1.163,.39,.097,.241,.097,0x266a72)
      tube(x-.491+j*.138,1.291,.39,.068,.062,.068,ivory)
     }
    }
   }
   for(const d of pm){
    const x=4.566*d
    for(let j=-1;j<=1;j++)tank(x+.27*j,.485,1.271,ivory,teal,true)
    handrail(x,.996,.736,.995,.05)
   }
  })
 }


 // OX. Cargo straps, locking rails, shoring struts and paired service reels.
 function freight(){
  cove(W-.427,.427,steel,.104,1)
  slab(0,H-.031,0,W*2-.74,.092,2*L,0x65706d,skin,.52)
  for(const s of pm){
   stripLamps(s*.743,H-.106,.147,0xffbf69,3.63,1.7)
   pipe(s*1.415,H-.249,.132,0xab4a22)
   pipe(s*1.581,H-.334,.086,0x2a5a64)
   half(s,()=>{
    railCap(5,.514,0x99501f)
    for(let n=0;n<5;n++){
     const x=(n-2)*2*L/5
     box(x,H-.486,.203,1.911,.063,.189,ink)
     for(let j=0;j<12;j++)box(x+(j-5.5)*.139,H-.48,.313,.074,.092,.027,amber,paint,0,0,-.427)
     sign(x,H-.266,.254,1.381,n%2?'STRAP UP':'LOCKS 09',n%2?'RESCUE USE ONLY':'AMPHIBIOUS   •   HAUL','black',.146)
     if(n!==3){
      box(x,.132,.472,2.128,.187,.782,ink,metal)
      box(x,.191,.887,2.117,.054,.059,bronze,metal)
      shadow(x,.456,2.218,1.296,.023)
      const colors=[0x3a5154,0xc66d27,0x835538,0x636c4d]
      for(const d of pm){
       const p=x+d*.493
       const top=(d===s&&n!==2)?2:1
       for(let b=0;b<top;b++){
        const y=.486+b*.547
        const c=colors[(n+b+1+(d===1?1:0))%4]
        soft(p,y,.479,.938,.537,.724,c)
        box(p,y+.131,.48,.966,.031,.746,black,metal)
        box(p,y-.135,.849,.711,.123,.021,tintSteel,satin)
        for(let j=-1;j<=1;j++)box(p+j*.17,y-.133,.867,.084,.037,.019,ink)
        box(p,y+.07,.86,.224,.055,.024,salt)
        for(const q of pm){
         box(p+q*.323,y,.475,.055,.549,.768,0x2c2723,rubber)
         box(p+q*.323,y,.867,.079,.127,.026,gold,metal)
         box(p+q*.323,y,.883,.053,.065,.011,ink)
        }
       }
      }
      for(const d of pm){
       link(x+d*1.016,.224,.886,x-d*.843,1.265,.879,.038,0xdf581d,satin)
       box(x+d*.912,1.181,.882,.139,.121,.041,ink,metal)
      }
     }else{
      for(const d of pm)tank(x+d*.741,.573,1.071,red,black,false)
      box(x,.714,.359,1.034,1.35,.417,iron,metal)
      for(let j=0;j<7;j++)part(6,x,.839,.579+j*.037,.729,.729,.917,0xc6542c)
      part(6,x,.839,.847,.87,.87,.834,ribs,satin)
      tube(x,.839,.86,.264,.079,.264,black,metal,hp)
      sign(x,.258,.634,.729,'WINCH','45 m','black')
     }
     if(n<4){
      const u=x+L*.2
      box(u,H*.432,.223,.18,H*.843,.223,iron,metal)
      for(let j=0;j<9;j++){
       box(u,.396+j*.235,.346,.092,.09,.018,ink)
       box(u,.415+j*.235,.357,.09,.014,.011,tin)
      }
      link(u,.32,.753,u,2.456,.753,.049,bronze)
      for(const y of [.336,2.431])link(u,y,.747,u,y,.324,.049,bronze)
     }
    }
   })
  }
  for(let n=-3;n<=3;n++){
   const z=n*1.637
   truss(z,.372,.11)
   for(const s of pm){
    box(s*1.469,H-.257,z,.326,.051,.286,black)
    strip(s*1.469,H-.293,z,.256,.024,.219,amber)
   }
  }
  vent(0,.449,-5.28,1.495,.68)
 }
 // LUCENT. Brass, burl walnut, pleated velvet, frosted lamps and a glazed arched roof.
 function palace(){
  const satinRuby=0x842a40
  cove(W-.712,.712,0xbf784c,.113,9)
  slab(0,H-.034,0,W*2-1.39,.092,L*2,0xe8ae75,wall,.42)
  for(const s of pm){
   for(let j=0;j<3;j++)box(s*(.831+j*.083),H-.088,0,.024,.088,L*2,[bronze,gold,bronze][j],metal)
   strip(s*1.129,H-.127,0,.069,.037,2*L,amber,1.447)
   half(s,()=>{
    railCap(5,.684,0x5b2c2b)
    slab(0,.853,.163,L*2,.101,.141,0xd8a678,timber)
    box(0,.917,.267,L*2,.036,.097,gold,metal)
    box(0,H-.712,.219,L*2,.042,.068,gold,metal)
    for(let n=0;n<5;n++){
     const x=(n-2)*L*.4
     if(n===2){
      // Service table with etched carafe, stemware and a narrow drinks cabinet.
      slab(x,.508,.514,2.052,.98,.884,0xe3a76e,timber)
      slab(x,.997,.536,2.176,.097,.986,0xa97a5d,timber)
      box(x,.964,1.047,2.153,.045,.026,gold,metal)
      for(let j=-3;j<=3;j++){
       const p=x+j*.277
       slab(p,.505,.966,.24,.786,.044,0xdca37f,timber)
       box(p,.508,.998,.024,.714,.027,bronze,metal)
       box(p,.511,.999,.186,.019,.027,bronze,metal)
       tube(p,1.181,.456,.105,.264,.105,j%2?0x21483a:0x753e28,gloss)
       part(5,p,1.345,.456,.102,.093,.102,j%2?0x21483a:0x753e28,gloss)
       tube(p,1.43,.456,.044,.129,.044,j%2?0x21483a:0x753e28,gloss)
       tube(p,1.186,.456,.106,.107,.106,j%2?paper:satinRuby)
       tube(p,1.497,.456,.054,.043,.054,gold,metal)
      }
      sign(x,1.212,.922,.688,'AURORA','NIGHT BAR','warm')
     }else{
      shadow(x,.712,2.28,1.642,.014)
      box(x,.208,.435,1.872,.316,.57,chestnut,timber)
      box(x,.332,.526,1.994,.036,.871,gold,metal)
      soft(x,.468,.552,1.961,.232,.798,satinRuby,cloth)
      for(let j=-6;j<=6;j++)soft(x+j*.141,.839,.251,.174,.744,.25,j%2?0x722236:0x822942,cloth,-.113)
      for(const d of pm){
       soft(x+d*.924,.627,.527,.163,.464,.832,0x5b1428,cloth)
       soft(x+d*.919,.852,.557,.167,.073,.792,0xae7249,timber)
      }
      const q=x+(n<2?.416:-.416)
      tube(q,.076,1.054,.484,.094,.484,bronze,metal)
      tube(q,.404,1.054,.086,.632,.086,gold,metal)
      tube(q,.719,1.054,.612,.072,.612,gold,metal)
      tube(q,.762,1.054,.596,.038,.596,0x4e2b23,timber)
      tube(q,.809,1.054,.246,.032,.246,tin,satin)
      tube(q,.891,1.054,.136,.144,.136,paper,gloss)
      tube(q,.966,1.054,.119,.009,.119,0x45281d)
      part(6,q+.081,.904,1.074,.089,.114,.111,ivory)
     }
     for(const d of pm){
      const p=x+.964*d
      for(let j=0;j<5;j++){
       const u=p+(j-2)*.047
       tube(u,1.935,.203+.062*Math.sin(2*j),.099,1.989,.125,j%2?0x872b38:0x722331,cloth)
      }
      box(p,1.721,.298,.286,.054,.05,gold,metal)
     }
     const q=x-.972
     tube(q,2.175,.425,.124,.519,.124,0xffca84,bulb,0,0,0,2.7)
     for(const d of pm)tube(q,2.175+.262*d,.425,.146,.041,.146,gold,metal)
     halo(q,2.175,.504,.724,1.231,amber,0,1.24)
    }
   })
  }
  for(let j=-2;j<=2;j++){
   const z=j*L*.4
   for(const s of pm){
    const coords=Array.from({length:12},(_,n)=>{
     const a=n/11*hp
     return [s*(W-.791+.689*Math.cos(a)),H-.794+.647*Math.sin(a),z]
    })
    bend(coords,.057,gold)
   }
   box(0,H-.122,z,3.953,.029,.055,gold,metal)
   if(j%2===0)continue
   tube(0,H-.27,z,.052,.464,.052,gold,metal)
   for(let n=0;n<3;n++){
    const y=H-.462-n*.119,d=.714-.136*n
    tube(0,y,z,d,.142,d,0xffd799,bulb,0,0,0,2.41)
    tube(0,y-.046,z,d+.052,.024,d+.052,bronze,metal)
    for(let m=0;m<16;m++){
     const a=m*pi/8
     box(Math.sin(a)*d*.5,y,z+Math.cos(a)*d*.5,.01,.144,.017,gold,metal,0,a)
    }
   }
   halo(0,H-.499,z+.39,2.465,1.481,amber,0,1.32)
  }
 }
 // DAYBREAK. Concentric pressure rings, sleeping pods, high-g equipment and hold fasts.
 function shuttle(){
  cove(W-.836,.836,0xd2dbe2,.148,5)
  slab(0,H-.029,0,W*2-1.61,.079,L*2,0xd4dfe3,skin,.55)
  for(let j=-4;j<=4;j++){
   const z=j*(L/5)
   truss(z,.883,.123)
   for(const s of pm){
    const x=s*1.746
    box(x,H-.547,z,.164,.068,.084,ink,metal,0,0,-s*.7)
    strip(x,H-.594,z,.138,.026,.043,cyan,3.16)
   }
  }
  for(const s of pm){
   stripLamps(.918*s,H-.162,.171,0xadcbff,4,1.133)
   pipe(s*1.263,H-.194,.081,ribs)
   pipe(s*1.445,H-.236,.063,s>0?0xec791c:0x5283af)
   half(s,()=>{
    railCap(5,.787,0xa1acb5)
    box(0,H-.752,.182,L*2,.046,.18,s>0?0xd86517:0x348aba,satin)
    for(let j=-2;j<=2;j++){
     const x=j*L*.4
     sign(x,2.54,.32,1.194,j===0?'DAYBREAK':(s>0?'RESCUE':'EVAC POD'),j===0?'FLIGHT DECK':'NET  /  '+(j+5),'ice',.375)
     for(const q of pm){
      const u=x+q*.906
      box(u,1.562,.127,.179,1.47,.174,tin,metal)
      for(const d of pm){
       batten(u,1.625+d*.304,u-.325*q,1.625+d*.697,.114,.178,.178,tin,satin)
       box(u-q*.086,1.622+d*.26,.216,.021,.133,.052,ink)
      }
     }
     if(j===0||j===-1&&s<0){
      shadow(x,.542,2.434,1.186,.023)
      for(let k=0;k<2;k++){
       const y=.377+k*.666
       soft(x,y,.588,1.977,.642,.917,0x97a8ba,gloss)
       soft(x,y,1.018,1.812,.512,.144,ink)
       soft(x-.147,y,1.096,1.472,.424,.075,0x345968,gloss)
       box(x-.146,y+.168,1.142,1.22,.029,.016,0x9cf6fb,bulb,0,0,0,1.61)
       for(let n=-1;n<=1;n++)strip(x+.719,y+.094*n,1.113,.132,.036,.02,n===1?amber:cyan,2)
       for(let d of pm)box(x+d*.831,y,1.113,.061,.563,.041,0xdb6c1a)
      }
     }else{
      for(const q of pm){
       const p=x+q*.457
       box(p,.281,.571,.68,.524,.484,0x525662,metal)
       box(p,.504,.543,.813,.038,.876,0xff7837,satin)
       soft(p,.618,.564,.728,.214,.774,night,cloth)
       soft(p,.976,.331,.716,.922,.286,night,cloth,-.11)
       soft(p,1.479,.295,.492,.262,.281,0xd7e3ed,cloth,-.079)
       for(const d of pm){
        const u=p+.176*d
        box(u,.955,.486,.086,.678,.046,0xd76a23,cloth,-.154,0,d*.218)
        box(p+.116*d,.708,.546,.069,.085,.034,bronze,metal)
        box(p+d*.346,.744,.581,.112,.219,.742,tintSteel,metal)
        box(p+d*.346,.857,.795,.089,.042,.232,0x1b2931)
        strip(p+d*.346,.889,.847,.063,.015,.074,cyan,2.5)
       }
       shadow(p,.611,1.112,1.342,.023)
      }
     }
    }
   })
  }
 }
 shell()
 ;[hydrofoil,train,medical,freight,palace,shuttle][i]()
 bridge()
 // Continuous lateral warning strips pulse on a slow cycle under emergency power.
 for(const s of pm){
  for(let n=0;n<7;n++){
   const z=(n-3)*1.47
   box(1.302*s,.011,z,.034,.005,.981,white,redlamp)
   box(1.061*s,H-.205,z,.056,.048,.854,white,led)
  }
 }
 const hemi=new T.HemisphereLight(i===4?0xffdbc2:0xd5eaff,i===2?0x91aaa3:0x80513b,[.77,.77,.91,.79,.72,.74][i])
 hemi.name='Ceiling diffusion';set.add(hemi)
 const near=[0xffb570,0xffc996,0xb7f1f7,0xffb769,0xffb872,0xdbe4ff][i]
 const cool=[0x76d6ef,0x94e6ff,0xa8edff,0x9be6ff,0xb686e4,0x82abff][i]
 key(-.276,H-.343,-1.894,near,[7,7.5,8,9,11.8,8.4][i],6)
 key(.136,H-.329,2.225,near,[8.5,7,8.9,9,11.9,8.4][i],6)
 key(.132,2.126,-4.603,cool,[4.2,4.3,4.7,4.2,4.6,5.1][i],5.2)
 for(const s of pm)key(s*(W-.688),2.11,.18,i===4?amber:cool,i===4?3.47:3.64,5.8)
 let pieces=0
 for(const [m,rows] of groups){groupMesh(m,rows);pieces+=rows.length}
 pieces+=countParts
 for(const g of unit)g.dispose()
 groups.clear()
 const ready=Promise.all(loads),warmColor=new T.Color(0xff3212),normalColor=new T.Color(near)
 function step(t,speed=0,alarm=false){
  const v=Math.min(1,Math.max(speed,0)),pulse=alarm?.62+.38*Math.sin(3.68*t):0
  if(animateDisplay)animateDisplay(t,v,alarm)
  for(const f of ams)f(t,v,alarm)
  redlamp.color.setHex(alarm?0xff1607:trim).multiplyScalar(alarm?.61+2.5*pulse:.22)
  led.color.setHex(alarm?0xff1507:trim).multiplyScalar(alarm?1.31+2.51*pulse:.36)
  for(let n=0;n<5;n++){
   const [l,p]=lamps[n]
   if(n<2){
    l.intensity=p*(alarm?.36+pulse*.6:1)
    l.color.copy(normalColor).lerp(warmColor,alarm?.89:0)
   }else if(n>=3){
    const offset=n===3?0:pi
    l.position.z=(n===3?1:-1)*2.75*Math.sin(t*(i===1?1.83:.51))
    l.color.setHex(i===4?amber:cool).lerp(warmColor,pulse*.9)
    l.intensity=p*(.829+.18*Math.sin(3.28*t+offset)+v*.24+pulse*.69)
   }
  }
 }
 step(0)
 function dispose(){
  animateDisplay=null
  set.removeFromParent();set.clear()
  for(const r of resources)r.dispose()
  resources.clear();ams.length=lamps.length=nodes.length=0
 }
 return {root,step,dispose,ready,pieces,nodes}
}
