// The Window Seat. Six hand-staged sets with one shared circulation plan.
// Metres, Y up. Front of each model faces +Z. The host owns all actors and evidence.
// The batched geometry helpers are adapted from the V25 vehicle interiors.
function venue26(i){
 const names=['Pier Six','Carillon','Glasshouse','Rooftop Kitchen','Juniper','The Meridian']
 if(!Number.isInteger(i)||!names[i])throw RangeError('Unknown venue')
 const set=new T.Group(),root=set,loads=[],ams=[],lamps=[],groups=new Map(),resources=new Set()
 const own=o=>{resources.add(o);return o}
 set.name='The Window Seat / '+names[i]
 const pi=Math.PI,hp=pi/2,tau=2*pi,pm=[-1,1]
 let seed=19681+i
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const iron=0x3d5360,black=0x101b20,ink=0x06131b,wood=0x875238,gold=0xe6a55a,bronze=0xb47746,tin=0xc8cbc3
 const teal=0x23545b,cyan=0x8efaff,ivory=0xffebce,paper=0xd9bf96,red=0xa04030,amber=0xffc071,white=0xffffff
 function texture(n,name){
  let map
  loads.push(new Promise(ok=>{
   map=own(new T.TextureLoader().load(n>=60?frames25[n-60]:n>11?art24(n):art23(n),()=>ok(true),undefined,()=>ok(false)))
  }))
  map.name=name;map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  map.userData.mimeType='image/jpeg'
  return map
 }
 const plaster=i===4||i===0?texture(1,'Fan paper'):null,grain=[0,1,3,4,5].includes(i)?texture(2,'Rosewood'):null
 const tile=[1,2,3].includes(i)?texture(3,'Tile'):null,alloy=texture(4,'Alloy')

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
 const unit=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,10),new T.SphereGeometry(.5,11,7),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,3,3,3),new T.CylinderGeometry(.335,.5,1,32,1,true),new T.TorusGeometry(.46,.04,7,48),new T.TorusGeometry(.405,.095,10,44)]
 // Chamfer with a cylindrical tangent through each edge and a smooth corner.
 {
  const {position:p,normal:n}=unit[4].attributes
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3()
  const round=u=>Math.sign(u)*(Math.abs(u)>.44?.50:.394)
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
    if(a.color){
     col[j*3]*=a.color.getX(i)
     col[j*3+1]*=a.color.getY(i)
     col[j*3+2]*=a.color.getZ(i)
    }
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
 const W=5,H=[4.22,5.20,4.64,4.36,3.94,5.75][i],L=6.5
 const trim=[0xffa253,0xff9f61,0x7df2eb,0xf75541,0xffc976,0xffc567][i]
 const steel=[0x10535a,0x143843,0x277f80,0x7b2521,0x43342e,0x661828][i]
 const gloss=standard(.25,.32),rubber=standard(.92,.04)
 const slab=(x,y,z,w,h,d,c=white,m=timber,k=.85)=>box(x,y,z,w,h,d,c,m,0,0,0,1,k)
 const post=(x,z,h=H,w=.16,c=ink)=>box(x,h/2,z,w,h,w,c,metal)
 const halo=(x,y,z,w,h,c,rot=0,p=.55)=>plane(x,y,z,w,h,c,bloom,rot,0,0,p)
 const strip=(x,y,z,w,h,d,c,v=3)=>box(x,y,z,w,h,d,c,bulb,0,0,0,v)
 const key=(x,y,z,c,p,d=9)=>{
  const l=new T.PointLight(c,p,d,2);l.position.set(x,y,z);l.name='Pool '+(lamps.length+1)
  set.add(l);lamps.push([l,p]);return l
 }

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
  ctx.textAlign='center';ctx.font=(i===4||i===5||i===0?'500 94px Georgia, serif':'bold 87px Arial,sans-serif')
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
 const sea=[0x6ae9ff,0x80e5ff,0x82e9ea,0x5ddce4,0x8191ff,0x7dc9ff][i]
 const warm=[0xffb768,0xffad6d,0xffefc7,0xffb967,0xffbd74,0xff9e63][i]
 const signal=own(new T.MeshBasicMaterial({vertexColors:true}))
 const outside=own(new T.MeshBasicMaterial({map:texture([60,61,62,64,63,60][i],'Outer districts'),vertexColors:true}))
 const caption=['MENDING   •   DRY CLEANING   •   06','NIGHT SERVICES   /   FARES','BATHS   /   NIGHT CLINIC','OPEN UNTIL DAWN','NIGHT DIVERS   /   05','SCREEN ONE   •   LATE SHOW'][i]
 const letters=['warm','black','ice','pearl','warm','warm'][i]
 const silk=[0xcbd3c1,0xbad3d6,0xede9e0,0xb99f8a,0xf4ca9b,0x7b2132][i]
 const ceil=[0x9c8171,0xb7a986,0xd5f7ee,0x3b3536,0xc1a680,0x1f2437][i]
 const rug=(i===4||i===0)?standard(.82,0,texture(5,'Persian runner')):null
 const house=i===0||i===4
 const thin=(x,y,z,w,h,c,m=metal)=>box(x,y,z,w,h,.022,c,m)
 const front=(x,y,z,r,c,m=metal,d=.044)=>tube(x,y,z,r,d,r,c,m,hp)
 function tallFrame(x,z,y=H,w=.22){
  box(x,y*.5,z,w,y,w,steel)
  for(const height of [.27,y-.23]){
   box(x,height,z,w+.074,.19,w+.074,black,metal)
   box(x,height+.064,z,w+.088,.033,w+.088,gold,brass)
  }
 }
 function fan(x,y,z,r,wallMount=false){
  if(wallMount){
   front(x,y,z,r,ink)
   part(6,x,y,z+.086,r,r,r,tin,metal)
  }else link(x,H,z,x,y,z,.053,bronze)
  assembly(wallMount?'Cooler fan':'Ceiling fan',x,y,z+(wallMount?.058:0),wallMount?'z':'y',t=>t*(wallMount?3.7:.93),()=>{
   if(wallMount){
    front(0,0,0,r*.22,gold)
    for(let j=0;j<3;j++){
     const a=tau*j/3
     box(Math.cos(a)*r*.24,Math.sin(a)*r*.24,0,r*.35,r*.132,.036,iron,metal,0,.21,a)
    }
   }else{
    tube(0,0,0,.32,.17,.32,ink,metal)
    tube(0,-.084,0,.24,.066,.24,amber,bulb)
    for(let j=0;j<4;j++)at(0,0,0,j*hp,()=>{
     box(r*.25,0,0,r*.438,.046,.169,0xdcb47c,timber,.12)
     box(r*.084,.002,0,r*.114,.065,.092,bronze,brass)
    })
   }
  })
 }
 function pendant(x,y,z,r,c=warm){
  link(x,H,z,x,y,z,.021,black)
  tube(x,H-.041,z,.211,.085,.211,ink)
  tube(x,y+.193,z,.148,.254,.148,gold,brass)
  part(5,x,y+.084,z,r,.212,r,steel,gloss)
  tube(x,y-.028,z,r*.984,.036,r*.984,gold,brass)
  tube(x,y-.05,z,r*.878,.032,r*.878,c,bulb,0,0,0,3.9)
  orb(x,y-.072,z,.14,.14,.14,ivory,bulb,0,0,0,2.48)
  halo(x,y-.115,z+.03,r*2.2,.88,c,0,1.36)
 }
 function arch(x,y,z,r,w,c,m=metal,n=26,depth=.105){
  for(let j=0;j<n;j++){
   const a=pi*j/n,b=pi*(j+1)/n
   batten(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(b),y+r*Math.sin(b),z,w,depth,c,m)
  }
 }
 function skyline(x,z,w,bottom,top,divisions=4){
  const h=top-bottom,m=(top+bottom)*.5
  plane(x,m,z,w,h,white,outside,0,0,0,i===1?1.47:1.16)
  for(let j=0;j<=divisions;j++){
   const p=x-w/2+j*w/divisions
   box(p,m,z+.067,.12,h+.092,.136,ink,metal)
   box(p-.019,m,z+.144,.026,h,.017,0x7e91a2,gloss)
  }
  for(const f of [bottom,top-.49,top])box(x,f,z+.09,w+.12,.098,.15,black,metal)
  box(x,bottom-.036,z+.136,w+.18,.104,.37,tin,gloss)
  for(const s of pm)box(x+s*w*.477,m,z+.092,.038,h-.18,.018,sea,bulb,0,0,0,1.4)
  for(let j=0;j<56;j++){
   const height=.017+.15*rnd()
   box(x+w*(rnd()-.5),bottom+.12+rnd()*(h-.24),z+.008,.003,height,.002,0x77989f,fixed,-.01,0,.026)
  }
  halo(x,m,z+.023,w,h,sea,0,.23)
 }
 function door(x,z,label){
  box(x,1.12,z,1.47,2.24,.14,black)
  for(const s of pm){
   box(x+s*.33,1.055,z+.08,.636,2.105,.097,steel,gloss)
   thin(x+s*.335,1.48,z+.14,.386,.713,ink)
   thin(x+s*.335,1.48,z+.159,.314,.635,0x56807f,gloss)
   box(x+s*.097,.94,z+.188,.047,.366,.086,bronze,brass)
   box(x+s*.71,1.08,z+.12,.054,2.17,.05,tin,metal)
  }
  sign(x,2.323,z+.15,1.18,label,'','ice')
 }
 function fabricRoll(x,y,z,l,c){
  tube(x,y,z,.162,l,.162,c,cloth,hp)
  front(x,y,z+l*.5,.086,paper,paint,.017)
  front(x,y,z+l*.5+.012,.044,black,metal,.015)
 }
 function stack(x,y,z,n=4){
  for(let j=0;j<n;j++){
   const h=y+.032+j*.067,w=.278+rnd()*.18
   const spine=[paper,red,teal,iron,bronze][Math.floor(rnd()*5)]
   at(x,h,z,(rnd()-.5)*.25,()=>{
    box(0,0,0,w,.056,.25,paper)
    box(0,0,.125,w,.06,.027,spine)
    box(0,.03,0,w,.005,.27,spine)
    for(const s of pm)thin(s*w*.387,0,.136,.009,.052,gold,brass)
   })
  }
 }
 function greens(x,y,z,f=1){
  tube(x,y+.113*f,z,.252*f,.225*f,.252*f,steel,gloss)
  tube(x,y+.198*f,z,.29*f,.037*f,.29*f,gold,brass)
  for(let j=0;j<12;j++)at(x,y+.2*f,z,2.39*j,()=>{
   const h=(.335+rnd()*.34)*f
   link(0,0,0,.25*f,h*.7,0,.009*f,0x476633,paint)
   orb(.17*f,h*.45,0,.133*f,h,.041*f,[0x425f3e,0x748a4d,0x204e4a][j%3],paint,0,0,-.35-rnd()*.6)
  })
 }
 function mug(x,y,z,c=ivory){
  tube(x,y+.056,z,.101,.112,.101,c,gloss)
  tube(x,y+.113,z,.09,.003,.09,0x2b1614,gloss)
  part(6,x+.053,y+.063,z,.079,.08,.117,c,gloss)
 }
 function footprint(){
  // Central aisle stays clear. The two tables and reporting counter match the interaction bounds.
  const floor=house?timber:i===5?cloth:stone
  slab(0,-.108,0,10.24,.216,13.21,i===5?0x60222e:i===3?0xbca692:i===1?0xb0ada8:0xddd7cc,floor,house?.42:.344)
  if(rug)plane(0,.006,-1.11,5.42,5.36,white,rug,-hp)
  for(const s of pm){
   box(2.677*s,.006,0,.035,.012,12.84,gold,brass)
   shadow(s*4.55,0,2.33,13.8)
   shadow(0,s*6.03,10.15,1.86)
   if(i===1||i===2)for(let j=-7;j<8;j++)box(2.511*s,.008,j*.78,.031,.014,.388,trim,bulb,0,0,0,1.1)
   const x=s*1.6,z=1.04
   shadow(x,z,1.49,1.24,.011)
   box(x,.041,z,.86,.075,.622,black,rubber)
   box(x,.44,z,.749,.744,.52,steel,house?timber:paint)
   for(const a of pm){
    thin(x,.425,z+a*.262,.62,.573,house?wood:ink,house?timber:metal)
    box(x+.357*a,.407,z,.04,.741,.562,gold,brass)
   }
   box(x,.808,z,.848,.044,.598,white,signal)
   soft(x,.852,z,.92,.064,.68,house?0xdba169:tin,house?timber:gloss)
   sign(x,.586,z+.289,.49,s<0?'01':'02','',letters)
   for(let j=0;j<6;j++)thin(x,.207+.031*j,z+.279,.426,.013,black,metal)
  }
  shadow(0,-4.97,3.18,1.26)
  box(0,.426,-4.97,2.32,.842,.675,steel,house?timber:gloss)
  for(const s of pm){
   box(1.085*s,.43,-4.97,.112,.86,.741,bronze,brass)
   box(.943*s,.459,-4.609,.054,.482,.015,white,signal)
   stack(.838*s,.902,-4.976,3)
  }
  box(0,.795,-4.97,2.375,.031,.724,white,signal)
  soft(0,.863,-4.97,2.44,.074,.78,house?0xceab88:tin,house?timber:gloss)
  sign(0,.45,-4.618,1.36,names[i].toUpperCase(),'NIGHT DESK',letters)
  box(0,.948,-5.041,.478,.096,.198,ink,metal)
  box(0,1.09,-5.061,.462,.27,.072,black,metal,-.25)
  box(0,1.105,-5.017,.397,.195,.012,white,signal,-.25)
  for(let z=0;z<3;z++)for(let x=-5;x<=5;x++)box(x*.035,.923,-4.927+z*.034,.029,.02,.026,x===4?trim:ink)
  slab(0,H+.16,0,10.16,.32,13.21,ceil,house?timber:paint,.39)
  for(const s of pm){
   half(s,()=>{
    slab(0,H/2,-.09,13.29,H+.25,.18,silk,i===2?stone:wall,.384)
    box(0,.346,.04,13,.682,.133,steel,house?timber:gloss)
    box(0,.697,.124,13,.07,.078,bronze,brass)
    box(0,H-.221,.087,13,.268,.244,steel)
    box(0,H-.338,.215,13,.028,.037,trim,bulb)
    if(i!==5)skyline(-2.34,.009,6.66,.904,H-.485,4)
   })
   at(0,0,L*s,s===1?pi:0,()=>{
    slab(0,H/2,-.094,10.2,H+.18,.185,silk,i===2?stone:wall,.348)
    box(0,.33,.08,10,.66,.16,steel)
    box(0,.687,.109,10,.043,.104,bronze,brass)
    if(s===1){
     door(0,.12,'EXIT')
     for(const n of pm)skyline(n*2.847,.021,3.196,.94,H-.691,2)
     sign(0,2.975,.19,2.864,names[i].toUpperCase(),caption,letters)
    }
   })
   for(const z of [-5.871,-2.45,.46,3.68,5.893])tallFrame(s*4.787,z)
  }
  for(let j=-2;j<=2;j++){
   box(0,H-.118,j*2.85,9.78,.236,.217,steel,house?timber:metal)
   if(i===1||i===3)strip(0,H-.24,j*2.85,8.93,.021,.066,ivory)
  }
  for(const s of pm){
   for(let j=0;j<3;j++)link(s*(3.04+j*.193),H-.27,-6.42,s*(3.04+j*.193),H-.27,6.42,j===0?.086:.042,j===1?bronze:iron)
  }
 }

 const roundFrame=(x,y,z,size,col)=>part(6,x,y,z,size,size,size*.57,col,brass)
 const bench=(x,z,w,m=timber)=>{
  for(const a of pm)for(const b of pm)box(x+a*(w/2-.09),.436,z+b*.312,.087,.872,.087,ink,metal)
  box(x,.872,z,w,.077,.84,m===timber?0xc09572:tin,m)
  shadow(x,z,w+.39,1.45)
 }
 // A tapered torso passes through six custom rings. Lower panels show the old waterline.
 function coatModel(){
  const positions=[],uv=[],index=[],color=[]
  const loops=[[.016,.098,.068],[-.064,.241,.086],[-.258,.204,.099],[-.606,.194,.111],[-.85,.224,.13],[-1.015,.244,.134],[-1.156,.258,.142]]
  for(let j=0;j<loops.length;j++){
   const [y,w,d]=loops[j]
   for(let k=0;k<=20;k++){
    const a=k/20*tau,pleat=1+.062*Math.cos(7*a)*Math.min(j/3,1)
    positions.push(Math.sin(a)*w*pleat,y-.013*Math.sin(4*a)*j/6,Math.cos(a)*d*pleat)
    uv.push(k/5,j*.47)
    const l=j>=5?.43:j===4?.89:1;color.push(l,l,j>=5?.565:l)
    const v=k+j*21
    if(k<20&&j)index.push(v-21,v,v+1,v-21,v+1,v-20)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setIndex(index);g.computeVertexNormals();unit.push(g)
 }
 function coat(x,y,z,c){
  part(8,x,y,z,1,1,1,c,cloth)
  part(7,x,y+.016,z,.226,.195,.26,c,cloth,hp)
  for(const s of pm){
   soft(x+s*.25,y-.367,z,.109,.741,.198,c,cloth,-.082,0,s*.14)
   box(x+s*.277,y-.688,z+.023,.099,.057,.183,ink,cloth,-.082,0,s*.14)
   box(x+s*.066,y-.124,z+.094,.079,.316,.028,c,cloth,0,0,-s*.28)
   link(x,y+.063,z,x+s*.232,y-.044,z,.032,bronze,brass)
  }
  part(6,x,y+.119,z,.126,.132,.127,tin,metal)
  for(let j=0;j<4;j++)front(x+.017,y-.297-j*.124,z+.119,.022,gold,brass,.014)
  box(x+.127,y-.305,z+.094,.06,.098,.007,paper)
 }
 function tailor(){
  coatModel()
  for(const s of pm){
   half(s,()=>{
    for(const x of [-2.92,1.5]){
     for(const a of pm){
      tube(x+a*1.36,.989,.784,.046,1.978,.046,tin,metal)
      box(x+a*1.36,.08,.784,.071,.092,.8,ink)
     }
     link(x-1.423,1.937,.784,x+1.423,1.937,.784,.037,gold,brass)
     shadow(x,.784,3.14,1.47)
     for(let k=-3;k<=3;k++)at(x+k*.338,1.815,.798,.78+rnd()*.31,()=>coat(0,0,0,[0x2b464b,0x674638,0x8a6038,0x183237,0x982d24,0x354358,0x986d44][Math.floor(7*rnd())]))
     box(x,2.43,.244,3.04,.083,.581,0x99684a,timber)
     for(let j=-7;j<=7;j++)fabricRoll(x+.184*j,2.565,.299,.509,[red,teal,ivory,wood,ink][(j+7)%5])
    }
    sign(2.65,3.077,.656,2.444,'REPAIRS','ALL CLOTH • ALL HOURS')
    at(4.46,0,.69,0,()=>{
     bench(0,0,2.314)
     machine(0,0)
     stack(.82,.912,0)
    })
   })
   pendant(s*1.672,2.716,-1.94,.574)
   pendant(s*1.765,2.811,2.033,.514)
   for(const z of [-5.53,-2.44,.31,4.13])tallFrame(s*4.517,z,H,.129,wood)
   bench(s*3.295,-5.724,2.183)
   machine(s*3.295,-5.696)
   for(let j=-2;j<=2;j++)for(let m=0;m<4;m++){
    const x=s*3.297+.46*j,y=1.316+m*.428
    box(x,y,-6.172,.488,.04,.503,wood,timber)
    fabricRoll(x-.101,y+.113,-6.159,.416,[teal,ivory,red,tin][m])
    fabricRoll(x+.101,y+.113,-6.159,.41,[paper,gold,iron,green26][m])
    fabricRoll(x,y+.262,-6.159,.415,ivory)
   }
  }
  function machine(x,z){
   soft(x,.955,z,.776,.092,.354,black,gloss)
   soft(x+.224,1.153,z,.21,.401,.269,black,gloss)
   soft(x-.035,1.311,z,.646,.14,.218,black,gloss)
   thin(x,1.31,z+.112,.421,.023,gold,brass)
   tube(x-.279,1.202,z,.061,.17,.061,tin,metal)
   tube(x-.279,1.063,z,.012,.122,.012,tin,metal)
   roundFrame(x+.342,1.246,z,.243,bronze)
   for(const j of [-1,0,1])tube(x+.611,.976,z+j*.111,.072,.132,.072,j?red:ivory,cloth)
  }
  skyline(0,.013-L,3.531,.862,3.494,3)
  sign(0,2.872,-6.117,3.29,'PIER SIX',caption)
  pendant(0,2.739,-4.555,.549)
  fan(0,3.492,.102,2.32)
  greens(3.44,0,4.3,1.66)
 }
 const green26=0x316157
 function carillon(){
  const face=own(new T.MeshBasicMaterial({map:texture(61,'Rain at the loop'),vertexColors:true}))
  plane(0,2.228,-6.452,9.61,4.31,white,face,0,0,0,1.21)
  for(const s of pm){
   for(const z of [-5.187,-2.443,.541,3.618,5.87]){
    const x=3.701*s
    tallFrame(x,z,3.47,.361,teal)
    batten(x,3.45,s*1.946,4.83,z,.195,.298,steel)
    batten(x-.05*s,3.14,s*1.36,4.78,z,.065,.24,bronze,brass)
    box(x,1.682,z+.198,.064,2.388,.024,trim,bulb)
    box(x,3.491,z,.523,.232,.523,tin,metal)
   }
   half(s,()=>{
    for(const x of [-3.792,-1.115,1.542,4.223])at(x,0,1.221,0,()=>{
     soft(0,.857,0,.98,1.71,.784,steel,gloss)
     box(0,1.218,.398,.832,.822,.059,ink)
     sign(0,1.443,.426,.703,'FARES','',letters)
     box(0,1.188,.419,.512,.229,.064,0x4baba0,bulb)
     for(let n=0;n<5;n++)box(-.191+n*.095,1.139,.455,.069,.043,.006,ivory,bulb)
     box(0,.789,.443,.799,.073,.229,tin,metal)
     box(0,.609,.431,.37,.131,.057,black)
     strip(0,.643,.462,.298,.015,.016,cyan)
     thin(0,.24,.411,.714,.076,bronze)
     shadow(0,.024,1.27,1.189)
    })
    sign(1.83,2.823,.427,2.41,'TRACK 04','LATE EXPRESS','ice')
   })
   for(let n=0;n<6;n++){
    const z=-6.125+n*.046
    box(s*(2.64+n*.05),.63,z,.896,1.26,.069,steel)
   }
   for(let n=-2;n<=2;n++){
    const x=s*3.089+n*.643
    box(x,1.555,-6.18,.046,3.11,.049,ink)
    box(x,.826,-5.92,.058,1.652,.055,tin,metal)
   }
   box(s*3.091,1.623,-5.899,2.65,.055,.092,bronze,brass)
   sign(s*3.084,3.092,-5.724,2.481,s<0?'PLATFORM':'RETURNS',s<0?'WEST  /  04':'LOST FARES','ice')
  }
  for(const z of [-4.916,-1.774,1.484,4.687]){
   arch(0,1.501,z,3.334,.263,steel,metal,38,.18)
   arch(0,1.501,z,3.216,.035,trim,bulb,38,.152)
  }
  for(const z of [-5,-2.46,0,2.46,5])for(const s of pm)pendant(s*1.912,3.553,z,.454,ivory)
  sign(0,2.23,-5.57,3.383,'CARILLON',caption,'warm')
  box(0,3.881,-5.767,.079,2.041,.242,tin,metal)
  front(0,3.633,-5.54,1.773,black,metal,.258)
  front(0,3.633,-5.39,1.599,ivory,bulb,.052)
  roundFrame(0,3.633,-5.365,1.716,bronze)
  for(let j=0;j<60;j++){
   const b=j*pi/30
   box(Math.sin(b)*.686,3.633+Math.cos(b)*.686,-5.322,j%5?.014:.044,j%5?.072:.167,.032,ink,metal,0,0,-b)
  }
  for(const [hand,a,len,d,speed,c] of [['Hour',1.1,.415,.047,.000145444,black],['Minute',-2.26,.633,.033,.00174533,ink],['Sweep',1.9,.644,.02,.10471976,red]]){
   assembly(hand,0,3.633,-5.292+d,'z',t=>a-speed*t,()=>{
    box(0,len*.385,0,d,len*1.17,.024,c)
    front(0,0,.016,.093,bronze)
   })
  }
 }

 function clinic(){
  const pool=own(new T.MeshStandardMaterial({color:0x17778a,roughness:.15,metalness:.556,map:tile,emissive:0x0a616b,emissiveMap:tile,emissiveIntensity:.86,vertexColors:true}))
  const aqua=own(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.56,depthWrite:false}))
  skyline(0, -6.46,9.19,1.313,4.141,5)
  sign(0,3.61,-6.24,3.061,'GLASSHOUSE',caption,'ice')
  for(const s of pm){
   const x=s*3.881
   slab(x,.17,-3.654,2.077,.34,4.844,white,stone,1.45)
   plane(x,.348,-3.654,1.813,4.354,white,pool,-hp,0,0,1,.84)
   for(const a of pm){
    slab(x+.964*a,.245,-3.654,.145,.49,4.847,white,stone,1)
    slab(x,.245,-3.654+a*2.305,2.074,.49,.226,white,stone,1)
    link(x+.951*a,.495,-5.81,x+.951*a,1.05,-5.81,.06,tin)
    link(x+.951*a,.495,-1.495,x+.951*a,1.05,-1.495,.06,tin)
    link(x+.951*a,1.05,-1.495,x+.951*a,1.05,-5.81,.06,tin)
    strip(x+a*.875,.424,-3.654,.015,.021,4.419,cyan)
   }
   for(let j=-1;j<=1;j++){
    const z=j*1.352-3.733
    for(const a of pm){
     const b=x+a*.323
     bend([[b,.335,z+.39],[b,.67,z+.39],[b,.748,z+.308],[b,.748,z-.283],[b,.67,z-.351],[b,.335,z-.351]],.045,tin)
    }
    for(let m=-3;m<=3;m++){
     const z0=z+m*.139
     box(x+Math.cos(m)*.279,.354,z0,.221+rnd()*.547,.006,.016,0x8bdcdc,aqua)
    }
   }
   at(x,0,1.13,0,()=>{
    shadow(0,.055,1.794,2.889)
    for(const a of pm){
     for(const b of pm){
      const u=.432*a,v=b*.881
      front(u,.114,v,.159,ink,rubber)
      box(u,.342,v,.071,.45,.095,tin,metal)
     }
     bend([[.511*a,.531,-.663],[.511*a,.97,-.663],[.511*a,.97,.676],[.511*a,.544,.676]],.039,tin)
     box(.512*a,.812,0,.044,.086,1.3,teal)
    }
    soft(0,.589,0,1.054,.197,2.178,steel)
    soft(0,.753,.159,.977,.171,1.627,ivory,cloth,.052)
    soft(0,.926,-.721,.966,.168,.795,white,cloth,.33)
    soft(0,1.046,-.854,.77,.164,.39,0xd2edda,cloth,.33)
    soft(0,.843,.346,.986,.089,1.082,0x27818b,cloth,.049)
    box(0,.866,.784,.989,.034,.071,ivory,cloth,.049)
    tube(.78,1.204,-.596,.039,2.408,.039,tin,metal)
    link(.59,2.334,-.596,.966,2.334,-.596,.027,tin)
    soft(.623,2.079,-.596,.157,.352,.082,0xa5e9ed,gloss)
    box(.623,2.09,-.548,.1,.071,.017,teal)
    bend([[.623,1.914,-.596],[.557,1.593,-.679],[.557,1.104,-.531],[.378,.896,-.394]],.012,paper)
    box(-.686,1.394,-.729,.39,.31,.134,ivory)
    thin(-.686,1.394,-.654,.348,.248,ink)
    link(-.686,1.336,-.729,-.686,.041,-.729,.064,tin)
    for(let j=0;j<22;j++)box(-.825+j*.013,1.392,-.634,.009,.023+(j%10===4?.092:.028*rnd()),.012,cyan,bulb)
    strip(0,3.392,0,.523,.039,2.42,ivory,2.81)
    box(0,3.489,0,.636,.151,2.456,teal)
   })
   for(let j=-1;j<=1;j++){
    const u=j*.414+x
    box(u,1.166,5.759,.393,2.333,.535,steel)
    for(const m of pm){
     const y=1.166+m*.538
     box(u,y,5.479,.352,1.04,.034,0xbac7b7,metal)
     for(let n=0;n<4;n++)box(u,y+.288+n*.036,5.459,.193,.014,.014,iron)
     front(u+.113,y,5.446,.045,black)
    }
   }
   fan(x,2.208,-5.845,.772,true)
   greens(s*3.41,0,4,1.483)
   for(const z of [-3.319,1.828]){
    box(1.257*s,3.736,z,.421,.142,2.797,tin,metal)
    strip(1.257*s,3.655,z,.296,.024,2.608,0xdcf7f3)
   }
   for(let j=0;j<4;j++)link(s*(.584+.288*j),H-.372,-6.35,s*(.584+.288*j),H-.372,6.35,.082,j%2?tin:teal)
   for(let j=0;j<5;j++)tallFrame(2.803*s, -5.55+2.771*j,H,.14,0x94a9a3)
   box(1.703*s,.509,-5.981,.325,1.016,.316,tin)
   tube(1.703*s,1.203,-5.981,.213,.422,.213,steel)
   box(1.703*s,1.433,-5.981,.244,.059,.239,ivory)
  }
  for(const a of [0,hp])box(0,2.388,-5.927,.299,.922,.072,0x71ffc7,bulb,0,0,a,2.42)
  halo(0,2.388,-5.823,2.71,2.71,cyan)
  ams.push(t=>{aqua.opacity=.46+.2*Math.sin(2.01*t);pool.emissiveIntensity=.93+.136*Math.sin(2.67*t)})
 }
 function diner(){
  skyline(0,-6.438,9.213,1.85,3.951,6)
  sign(0,3.311,-6.226,3.911,'ROOFTOP KITCHEN',caption,'pearl')
  const steam=own(new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,opacity:.23,map:feather}))
  const enamel=0x9b2c20
  for(const s of pm){
   fan(s*2.821,3.016,-5.934,.865,true)
   half(s,()=>{
    const leaf=s<0
    for(const a of pm)bench(a*1.914,.518,3.821,gloss)
    box(0,.463,.527,7.782,.832,.891,steel,gloss)
    for(let j=-3;j<=3;j++){
     box(j*1.067,.489,.976,.941,.645,.059,iron,metal)
     box(j*1.067,.703,1.024,.579,.036,.055,tin,metal)
    }
    box(0,2.787,.607,7.882,.34,1.132,iron,metal)
    box(0,2.977,.449,7.697,.164,.747,tin,metal)
    strip(0,2.589,.969,7.716,.058,.082,ivory)
    for(let j=-4;j<=4;j++){
     const u=j*.858
     link(u,2.613,.925,u,2.14,.925,.012,black)
     front(u,1.985,.925,.366,iron,metal,.066)
     front(u,1.985,.962,.32,0x232f2e,metal,.012)
    }
    if(leaf){
     for(let j=-2;j<=2;j++){
      const x=j*1.321
      tube(x,.966,.656,.471,.082,.471,ink,metal)
      tube(x,1.002,.656,.397,.044,.397,0xff460b,bulb)
      tube(x,1.164,.656,.385,.303,.385,j%2?bronze:tin,metal)
      tube(x,1.313,.656,.363,.012,.363,0xd6781a,gloss)
      for(const a of pm)box(x+a*.221,1.243,.656,.11,.046,.103,black)
      plane(x,1.673,.673,.362,.837,ivory,steam)
     }
     sign(0,3.526,.509,2.538,'HOT PLATES','NIGHT KITCHEN','black')
    }else{
     sign(0,3.526,.509,2.538,'COUNTER','PAY WHAT YOU CAN','pearl')
     box(0,1.083,1.13,8.114,.093,.529,0xce795e,timber)
     for(let j=-3;j<=3;j++){
      const x=j*1.118
      tube(x,.36,1.853,.067,.686,.067,tin,metal)
      tube(x,.053,1.853,.371,.083,.371,ink,metal)
      part(6,x,.283,1.853,.458,.47,.51,tin,metal,hp)
      tube(x,.686,1.853,.506,.128,.506,enamel,gloss)
      shadow(x,1.853,.75,.748)
      mug(x,1.131,1.172,j%2?ivory:red)
      for(let m=0;m<5;m++)tube(x+.271,1.145+.018*m,1.097,.239,.021,.239,ivory)
     }
    }
    for(const a of pm){
     at(4.82*a,0,.806,0,()=>{
      bench(0,0,1.16)
      for(let j=0;j<3;j++)for(const s of pm){
       const p=j*.185-.21
       tube(p+.022*s,1.012,.172*s,.124,.206,.124,j%2?red:gold,gloss)
       tube(p+.022*s,1.129,.172*s,.084,.068,.084,ink)
      }
     })
    }
   })
   for(let j=-2;j<=2;j++)pendant(s*2.154,2.734,j*2.341,.423)
   for(let j=0;j<3;j++){
    const x=s*(1.932+j*.78)
    box(x,1.398,-5.888,.714,.715,.584,steel)
    thin(x,1.398,-5.581,.614,.497,ink)
    front(x+.219,1.478,-5.549,.059,trim)
    stack(x,1.762,-5.886,2)
   }
   bench(s*2.769,-5.831,2.882,metal)
  }
  link(-4,3.845,-5.242,4,3.845,-5.242,.052,iron)
  for(let j=-9;j<=9;j++){
   const x=j*.392
   const y=3.846-.268*(1-Math.abs(j/9))
   link(x,3.845,-5.242,x,y,-5.242,.013,ink)
   orb(x,y,-5.242,.136,.184,.131,j%3?amber:red,bulb,0,0,0,2.57)
  }
  ams.push(t=>{steam.opacity=.275+.071*Math.sin(t*3.253)})
 }

 function apartment(){
  const stills=own(new T.MeshBasicMaterial({map:texture(7,'First ferry'),vertexColors:true}))
  skyline(0,-6.484,5.132,.849,3.76,3)
  sign(0,3.19,-6.124,2.739,'JUNIPER',caption,'warm')
  for(const s of pm){
   const x=3.44*s
   for(let j=-4;j<=4;j++){
    const u=s*(2.264+.094*j)
    tube(u,1.971,-6.139+.061*Math.sin(j*3.02),.116,3.541,.123,(j%2?0x66382e:0xaf643e),cloth)
   }
   for(const d of pm)box(x+d*.992,1.618,-6.055,.065,3.247,.611,0x926340,timber)
   for(let n=0;n<7;n++){
    const y=.199+n*.498
    box(x,y,-6.061,2.046,.058,.638,0xae784f,timber)
    for(let j=-8;j<=8&&n<6;j++){
     const height=.19+.241*rnd(),u=x+j*.111
     if(j<2&&j>-2&&n===3)continue
     const binding=[0x84302b,0x403695,0xc79356,paper,ink,0x446861][Math.floor(rnd()*6)]
     box(u,y+.026+height*.5,-5.966,.082,height,.334,binding)
     thin(u,y+height*.71,-5.801,.074,.017,gold,brass)
    }
   }
   mug(x,1.722,-5.816)
   greens(x,3.221,-6.071,.611)
   pendant(s*1.872,2.734,-1.806,.526)
   pendant(s*1.845,2.736,2.846,.525)
   bench(s*3.628,4.493,1.521)
   greens(s*3.792,.912,4.508,1.253)
   mug(s*3.23,.911,4.502)
   stack(s*3.152,.915,4.222,3)
  }
  half(-1,()=>{
   shadow(-1.212,.976,4.072,2.511)
   box(-1.186,.273,.882,3.936,.521,1.527,wood,timber)
   soft(-1.186,.584,.883,3.871,.326,1.516,0xb19670,cloth)
   soft(-1.186,1.078,.261,3.86,1.064,.464,green26,cloth,-.12)
   for(const s of pm){
    soft(-1.186+s*1.731,.728,.916,.417,.798,1.535,green26,cloth)
    soft(-1.186+s*1.136,.998,.742,.762,.668,.362,s<0?0xb75024:paper,cloth,-.32,0,s*.18)
   }
   soft(-1.186,.771,1.077,1.566,.088,1.124,0x3f5459,cloth)
   soft(-1.186,.538,1.631,1.564,.541,.088,0x3f5459,cloth)
   for(let j=-11;j<=11;j++)box(-1.186+j*.066,.221,1.651,.007,.124,.007,gold)
   box(2.261,1.972,.047,2.838,1.618,.086,black)
   plane(2.261,1.972,.092,2.713,1.505,white,stills)
   bench(2.272,.638,2.652)
   for(let j=-3;j<=3;j++)stack(2.197+j*.362,.922,.635,2+Math.floor(rnd()*3))
  })
  half(1,()=>{
   bench(.536,.654,3.136)
   bench(-2.422,.654,2.711)
   // Brass dive helmet with guard bars, collar and side inspection ports.
   at(-.531,.915,.746,-.354,()=>{
    tube(0,.043,0,.65,.086,.65,bronze,brass)
    tube(0,.172,0,.483,.223,.483,ink,gloss)
    orb(0,.493,0,.707,.717,.722,0xaaaa84,brass)
    front(0,.48,.274,.453,ink,gloss,.088)
    roundFrame(0,.48,.323,.454,bronze)
    for(const d of pm){
     link(.058*d,.301,.342,.058*d,.655,.342,.018,bronze,brass)
     link(-.179,.48+.058*d,.346,.179,.48+.058*d,.346,.018,bronze,brass)
     at(.322*d,.482,.021,d*hp,()=>{
      front(0,0,0,.273,ink,gloss,.076)
      roundFrame(0,0,.031,.291,gold)
     })
    }
    bend([[-.177,.758,.021],[-.177,.927,.021],[.185,.927,.021],[.185,.749,.021]],.028,tin)
   })
   for(let j=0;j<3;j++){
    const u=.278+j*.397
    tube(u,1.468,.607,.277,1.1,.277,j===1?amber:steel)
    tube(u,2.074,.607,.132,.106,.132,tin,metal)
    for(const y of [1.244,1.797])tube(u,y,.607,.288,.097,.288,black,rubber)
   }
   for(let j=0;j<6;j++)part(6,-2.526,1.233,.644+j*.046,.696,.698,.965,0xc0532e,rubber)
   for(let j=0;j<4;j++)mug(1.528+j*.119,.916,.679,j%2?amber:ivory)
   // A small wall stove, opening onto the view of the harbor.
   soft(3.63,.777,.684,1.214,1.523,.913,ink,metal)
   front(3.63,.865,1.126,.734,0xa13712,gloss)
   roundFrame(3.63,.865,1.177,.746,bronze)
   for(let j=-2;j<=2;j++)box(3.63+.08*j,.677,1.184,.044,.198+rnd()*.229,.01,0xff701b,bulb)
   tube(3.632,2.732,.671,.297,2.435,.297,iron,metal)
  })
  fan(0,3.433,-.163,2.139)
  greens(2.031,.05,5.973,1.26)
 }
 function cinema(){
  const claret=0x8d1628
  for(const s of pm){
   half(s,()=>{
    for(let j=0;j<6;j++){
     const x=j*1.927-4.83
     box(x,H/2,.206,.46,H,.462,0x57212c,cloth)
     for(const a of pm)box(x+a*.208,H/2,.457,.028,H*.881,.035,gold,brass)
     strip(x,2.891,.472,.149,.926,.052,amber)
     halo(x,2.891,.504,1.35,2.5,warm)
    }
   })
   for(let row=0;row<6;row++){
    const z=-2.996+row*1.397
    box(s*3.728,.031+.044*row,z,2.064,.062+.088*row,1.397,0x45252c,cloth)
    strip(s*2.693,.045+row*.088,z,.054,.032,1.069,amber)
    for(const x of [3.215,4.133])at(s*x,.062+.088*row,z,pi,()=>{
     shadow(0,.041,1.084,1.294)
     box(0,.231,0,.647,.461,.651,ink,metal)
     soft(0,.496,0,.761,.23,.764,claret,cloth)
     soft(0,.767,-.313,.744,.957,.247,claret,cloth,-.112)
     soft(0,1.019,-.479,.703,.356,.077,0x6a1a2a,cloth,-.112)
     for(const a of pm){
      box(a*.391,.356,0,.095,.707,.676,ink,metal)
      soft(a*.391,.718,0,.107,.116,.736,0x75432c,timber)
      tube(a*.39,.772,.235,.086,.014,.086,ink,rubber)
     }
    })
   }
   for(let j=0;j<9;j++){
    const x=s*(3.085+j*.206)
    tube(x,2.552,-5.941+Math.sin(j*3.067)*.09,.258,5.046,.313,j%2?0x842330:0x571823,cloth)
   }
   sign(s*3.94,2.801,-5.515,1.314,s<0?'EXIT':'AISLE','',letters)
   for(const z of [-4.58,.12,4.943]){
    box(s*3.308,4.126,z,.211,2.863,.283,bronze,brass)
    batten(s*3.308,4.267,s*1.997,5.321,z,.131,.215,bronze,brass)
   }
  }
  const screen=own(new T.MeshBasicMaterial({map:texture(64,'Meridian reel'),vertexColors:true}))
  box(0,2.747,-6.151,6.303,3.776,.21,ink,metal)
  plane(0,2.745,-6.039,6.046,3.401,white,screen)
  for(const a of pm)strip(0,2.747+a*1.838,-6.032,6.194,.024,.03,amber)
  sign(0,4.847,-5.935,3.362,'THE MERIDIAN',caption)
  for(const z of [-4.58,.12,4.943]){
   arch(0,2.061,z,3.329,.308,0x9b5434,brass,38,.214)
   arch(0,2.061,z,3.261,.044,amber,bulb,38,.225)
  }
  // Projector hangs from rear balcony. Rays stay above the walking camera.
  at(0,3.482,3.923,pi,()=>{
   box(0,1.137,-.363,.137,2.274,.171,iron,metal)
   soft(0,.031,0,.843,.574,.873,ink,metal)
   for(const x of pm){
    assembly('Reel',x*.262,.504,.193,'z',t=>x*t*1.173,()=>{
     front(0,0,0,.455,iron,metal,.117)
     roundFrame(0,0,.064,.487,gold)
     for(let j=0;j<5;j++)front(.132*Math.sin(1.257*j),.132*Math.cos(1.257*j),.068,.122,ink,rubber,.017)
    })
   }
   front(0,0,.488,.411,tin,metal,.341)
   front(0,0,.661,.313,0xd6e4fd,bulb)
   halo(0,0,.773,1.806,1.806,0xa3d1ff)
   for(let j=0;j<33;j++)halo(0,-j*.009,.801+j*.229,.277+.151*j,.221+.053*j,0xd9e2ff,0,.117)
  })
  ams.push((t,v,a)=>{
   const f=(.81+.04*Math.sin(t*28)+.076*Math.sin(t*7.41))*(v?.97:.61)
   screen.color.setHex(a===0?0xffffbe:a===1?0xbdcfff:0xe4e8ff).multiplyScalar(f)
  })
 }
 footprint()
 ;[tailor,carillon,clinic,diner,apartment,cinema][i]()
 const hemi=new T.HemisphereLight(i===4?0xffdfc6:0xd5eaff,i===2?0x599692:0x774636,[.729,.75,.918,.675,.681,.565][i])
 hemi.name='Ambient reflection';set.add(hemi)
 key(-1.271,2.594,-2.116,warm,i===5?3.46:5.84,6)
 key(1.341,2.723,1.153,warm,i===5?4.25:6.24,6)
 key(0,2.937,-4.561,i===0?amber:sea,i===5?12.754:7.458,7)
 for(const s of pm)key(s*3.62,2.327,.18,i===4?amber:s<0?sea:warm,i===5?3.725:7.962,6.427)
 let pieces=countParts
 for(const [mat,rows] of groups){groupMesh(mat,rows);pieces+=rows.length}
 for(const g of unit)g.dispose()
 groups.clear()
 const ready=Promise.all(loads)
 function step(t,active=false,resolved=-1){
  const pulse=active?.871+.112*Math.sin(5*t):.73+.285*Math.sin(2.02*t)
  for(const f of ams)f(t,active,resolved)
  signal.color.setHex(resolved===0?0xffd66c:resolved===1?0xfca2c7:active?0x78fff2:0xf9a441).multiplyScalar(pulse*1.72)
  for(let index=0;index<lamps.length;index++){
   const [l,p]=lamps[index]
   if(index===2){
    l.color.setHex(resolved===0?warm:resolved===1?0xe595f2:active?0x78fff6:i===0?amber:sea)
    l.intensity=p*(1+(active?.23:0)+.09*Math.sin(t*3.13))
   }else if(index>2){
    const side=index===3?-1:1
    l.position.z=side*3.486*Math.sin(t*.412+side*.754)
    l.intensity=p*(.872+.2*Math.cos(2.929*t+side))
   }
  }
 }
 step(0)
 function dispose(){
  set.removeFromParent();set.clear()
  for(const r of resources)r.dispose()
  resources.clear();ams.length=lamps.length=nodes.length=0
 }
 return {root,step,ready,dispose,pieces,nodes}
}
