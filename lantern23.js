// Lantern Court, night watch. Distances in metres, apartment origin at floor height.
// All dressing is batched by finish. A shared dimmer changes the actual lamps,
// the visible light sources and their local bounce together.
function lantern23(r){
 const sc=r.sc,own=a=>{r.own(a);return a},blocks=[],loads=[],lamps=[],groups=new Map()
 const pi=Math.PI,hp=pi/2,pm=[-1,1],tau=2*pi
 let seed=423
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const set=new T.Group();set.name='Lantern Court / The rooms they kept';sc.add(set)
 const iron=0x24333a,black=0x101b20,ink=0x06131b,oak=0x975e39,wood=0x75462b,walnut=0x4a3027,gold=0xe6a55a,bronze=0xb47746,tin=0xc8cbc3
 const teal=0x23545b,cyan=0xb0faff,ivory=0xf7ebce,paper=0xd9bf96,red=0xa04030,amber=0xffc071
 function texture(i,repeat=1){
  let map
  loads.push(new Promise(ok=>{
   map=own(new T.TextureLoader().load(art23(i),()=>ok(true),undefined,()=>ok(false)))
  }))
  map.name='Lantern Court / plate '+i;map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.repeat.setScalar(repeat)
  return map
 }
 const photo=i=>texture(i)
 const plaster=photo(1),grain=photo(2),tile=photo(3),alloy=photo(4),rug=photo(5)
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
 const unit=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,18),new T.SphereGeometry(.5,14,9),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,5,5,5),new T.CylinderGeometry(.335,.5,1,32,1,true)]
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
 let frame=new T.Matrix4()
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
  if(!groups.has(mat))groups.set(mat,[])
  groups.get(mat).push([unit[shape],frame.clone().multiply(tmp.matrix),new T.Color(color).multiplyScalar(intensity),scale,w,h,d])
 }
 const box=(...a)=>part(0,...a),tube=(...a)=>part(1,...a),orb=(...a)=>part(2,...a)
 const soft=(...a)=>part(4,...a),plane=(x,y,z,w,h,c,m,rx=0,ry=0,rz=0,k=1,s=0)=>part(3,x,y,z,w,h,1,c,m,rx,ry,rz,k,s)
 function link(x,y,z,a,b,c,w,col,m=metal){
  const v=new T.Vector3(a-x,b-y,c-z),l=v.length()
  tube((x+a)/2,(y+b)/2,(z+c)/2,w,l,w,col,m,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function groupMesh(mat,parts){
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
  const mesh=new T.Mesh(geom,mat);mesh.name='Apartment / '+(mat.map?.name||mat.type)
  mesh.frustumCulled=false;mesh.renderOrder=mat.transparent?mat===ao?2:3:0;set.add(mesh)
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
 const block=(x,z,w,d)=>blocks.push([x,z,w/2,d/2])
 const slab=(x,y,z,w,h,d,c=0xffffff,m=timber,k=.85)=>box(x,y,z,w,h,d,c,m,0,0,0,1,k)
 const point=(x,y,z,c,power,distance)=>{
  const l=new T.PointLight(c,power,distance,2);l.position.set(x,y,z);set.add(l);lamps.push([l,power])
 }
 const hemi=new T.HemisphereLight(0xc4dee9,0x664637,.53);set.add(hemi)
 // Parquet with offset joints and a handbound rug.
 slab(0,-.065,0,12.16,.12,10.14,0x2c1f18,paint)
 for(let j=0;j<40;j++){
  const z=-4.875+j*.25
  for(let x=-6;x<5.99;){
   const w=Math.min(6-x,(x===-6?.68:2.25)+rnd()*1.46)
   const color=new T.Color(0xaa866d).multiplyScalar(.64+.34*rnd())
   slab(x+w/2,-.023,z,w-.003,.046,.248,color,timber,.51);x+=w
  }
 }
 const rx=4.82,rz=3.21
 slab(0,.005,-.48,rx,.008,rz,0x551d1a,paint)
 plane(0,.0095,-.48,rx,rz,0xd0b7a9,standard(.85,.0,rug,.016),-hp)
 for(const s of pm)for(let i=0;i<92;i++)
  box(s*2.436,.006,-2.04+i*.0343,.066+rnd()*.046,.005,.01,paper,cloth,0,.06*s*rnd())
 // Walls, overhead cove and stepped reveals.
 slab(0,3.76,0,12.18,.12,10.15,0x807469,wall,.34)
 for(const s of pm){
  slab(s*6.065,1.85,0,.13,3.7,10.1,0xb4a997,wall,.52)
  slab(s*5.79,1.85,-5.08,.47,3.7,.16,0x8c867d,wall)
  slab(s*5.89,.44,0,.19,.88,10,0x573d2d,timber)
  slab(s*5.839,.896,0,.118,.09,10,bronze,metal)
  shadow(s*5.78,0,1.02,11)
  for(let j=0;j<14;j++)box(s*5.776,.461,-4.9+j*.754,.043,.75,.075,wood)
 }
 slab(0,.3,-5.08,11.18,.6,.16,0x856752)
 slab(0,3.56,-5.08,11.18,.28,.16,iron,metal)
 slab(0,1.85,5.07,12,3.7,.14,0xa49b8a,wall,.45)
 for(const s of pm){
  at(s*5.82,0,0,-hp*s,()=>molding(10))
  at(0,0,s*4.81,s>0?pi:0,()=>molding(11.85))
 }
 function molding(w){
  box(0,3.54,-.02,w,.31,.36,iron)
  box(0,3.53,.172,w,.038,.061,amber,bulb,0,0,0,1.7)
  box(0,3.391,.012,w,.061,.425,bronze,metal)
  box(0,3.435,.184,w,.058,.076,black)
  box(0,.08,.019,w,.16,.082,black)
 }
 for(const z of [-3.75,-1.03,1.69,4.4]){
  box(0,3.65,z,11.72,.12,.17,walnut)
  for(const s of pm)box(0,3.61,z+s*.092,11.8,.065,.019,bronze,metal)
 }
 box(0,3.64,-.6,2.67,.09,.38,black,metal)
 // The dining light has nested shades, frosted diffusers and weighted pendants.
 for(const s of [-1,0,1]){
  const x=s*.765,y=s?2.61:2.43
  link(x,3.63,-.6,x,y+.1,-.6,.018,black)
  tube(x,y+.18,-.6,.084,.256,.084,gold,brass)
  part(5,x,y,-.6,.465,.261,.465,0xebb36e,brass)
  tube(x,y-.119,-.6,.431,.035,.431,0xffc683,bulb,0,0,0,3.2)
  orb(x,y-.144,-.6,.166,.137,.166,0xffecd6,bulb,0,0,0,3.6)
  tube(x,y-.134,-.6,.467,.017,.467,bronze,metal)
  plane(x,y-.13,-.59,.75,.75,amber,bloom,0,0,0,1.8)
 }
 point(0,2.12,-.52,0xffba77,7.3,5.9)
 // Table top is kept flat so the photo bath, letters and punch discs sit flush.
 block(0,-.6,2.4,1.1);shadow(0,-.6,3.28,1.76,.011)
 slab(0,.738,-.6,2.4,.084,1.1,0xf0ceac,timber,.5)
 slab(0,.674,-.6,2.275,.054,1.007,0x77402a)
 for(const s of pm){
  box(0,.697,-.6+s*.551,2.37,.018,.009,bronze,brass)
  slab(s*.91,.37,-.6,.13,.655,.82,0x915738)
  slab(s*.91,.081,-.6,.188,.116,.906,0x724431)
  shadow(s*.91,-.6,.4,1.34,.012)
  for(const t of pm)box(s*.91,.125,-.6+t*.378,.139,.087,.16,bronze,metal)
 }
 box(0,.245,-.6,1.74,.056,.07,gold,metal)


 // A collection of tide tables, old paperbacks, jars and cuttings grown in tins.
 const jackets=[0x8b3726,0x4c6650,0x539694,0x203542,0x643032,0xba894d,0x73514b,0xb3a895]
 function books(x,y,z,count){
  for(let i=0;i<count;i++){
   const w=.032+rnd()*.052,h=.16+rnd()*.165,ink=jackets[(rnd()*8)|0],depth=.15+rnd()*.052
   x+=w/2
   box(x,y+h/2,z,w,h,depth,ink)
   box(x,y+h-.005,z+.007,w*.79,.007,depth-.02,paper)
   for(const k of [.12,.78,.82])box(x,y+k*h,z-depth/2-.002,w*.94,.004,.003,i%2?gold:paper)
   x+=w/2+.004
  }
 }
 function pot(x,y,z,h,green=true){
  const a=h*.26
  tube(x,y+a/2,z,a,a,a,green?0x436969:paper)
  for(const v of [.055,.81,.94])tube(x,y+v*a,z,a*1.06,a*.055,a*1.06,bronze,metal)
  tube(x,y+a,z,a*.934,.01,a*.934,walnut)
  for(let j=0;j<11;j++){
   const ang=j*2.399+.2,L=h*(.33+.43*rnd()),span=(h-L)*(.35+.38*rnd())
   const v=new T.Vector3(Math.sin(ang)*span,L,Math.cos(ang)*span)
   const b=new T.Vector3(x,y+.92*a,z),end=b.clone().add(v)
   link(b.x,b.y,b.z,end.x,end.y,end.z,h*.008,0x45542e,paint)
   for(const sign of pm){
    const m=b.clone().addScaledVector(v,.68)
    const dir=v.clone().multiplyScalar(.37).add(new T.Vector3(.12*h*sign*Math.cos(ang),.028*h,-.12*h*sign*Math.sin(ang)))
    m.addScaledVector(dir,.33)
    const q=new T.Quaternion().setFromUnitVectors(up,dir.normalize())
    orb(m.x,m.y,m.z,.104*h,.38*h,.032*h,[0x477560,0x7d9152,0x657b53,0x305947][(j+(sign+1))%4],paint,q)
   }
  }
 }
 const atlases=[standard(.61,0,photo(6)),standard(.59,0,photo(7))]
 function art(x,y,z,w,index){
  const h=w*(index?2/3:3/2)
  box(x,y,z,w+.23,h+.23,.065,walnut)
  box(x,y,z-.04,w+.17,h+.17,.024,ivory)
  for(const k of pm){
   box(x+k*(w/2+.117),y,z-.03,.035,h+.261,.082,bronze,metal)
   box(x,y+k*(h/2+.117),z-.03,w+.232,.035,.082,bronze,metal)
  }
  plane(x,y,z-.055,w,h,0xfff5dc,atlases[index],0,pi)
 }
 function jar(x,y,z,w,h,col,lid=bronze){
  tube(x,y+h/2,z,w,h,w,col)
  tube(x,y+h,z,w*.91,h*.11,w*.91,lid,metal)
  tube(x,y+h*.45,z,w*1.014,h*.28,w*1.014,ivory)
  tube(x,y+h*.46,z,w*1.028,h*.052,w*1.028,black)
 }
 // Local -Z points into the room. The counter centers stay clear for hero props.
 block(-5.40,-.9,1.16,3);shadow(-5.41,-.94,1.7,4.2)
 at(-5.4,0,-.9,-hp,()=>{
  box(0,.407,0,2.94,.806,1.09,black)
  slab(0,.864,0,3,.092,1.16,0xd5cdbe,stone,.72)
  box(0,.825,-.582,2.995,.013,.009,bronze,metal)
  for(let i=0;i<5;i++){
   const x=(i-2)*.582
   soft(x,.479,-.544,.56,.677,.057,teal)
   box(x,.453,-.575,.44,.49,.016,0x204047)
   link(x-.11,.708,-.625,x+.11,.708,-.625,.018,gold)
   for(const s of pm)box(x+.095*s,.708,-.595,.018,.018,.061,gold,metal)
  }
  slab(0,1.545,.525,3,1.256,.108,0xd8e7df,stone,1.12)
  slab(0,2.716,.261,3.09,1.169,.616,0xaf8a68)
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.503
   slab(x,2.71,-.086,.483,1.106,.061,0x956842)
   for(let v=0;v<7;v++)box(x-.186+v*.062,2.71,-.118,.024,.973,.009,v%2?walnut:wood)
   tube(x+(i%2?.154:-.154),2.296,-.159,.05,.079,.05,gold,brass,hp)
  }
  box(0,2.103,.03,2.92,.027,.054,amber,bulb,0,0,0,2.4)
  box(0,2.087,0,3.08,.071,.099,walnut)
  box(0,1.597,.312,2.7,.047,.342,walnut)
  box(0,1.596,.139,2.7,.021,.018,bronze,metal)
  for(let i=0;i<10;i++){
   const x=-1.19+i*.179
   if(i<6)jar(x,1.621,.3,.122,.145+rnd()*.13,jackets[(i+3)%8])
   else{
    tube(x,1.733,.31,.117,.217,.117,i%2?teal:0x846435,metal)
    tube(x,1.865,.31,.057,.104,.057,jackets[i%8])
    tube(x,1.933,.31,.066,.032,.066,tin,metal)
   }
  }
  pot(1.024,1.621,.34,.446,false)
  link(-1.2,1.473,.194,.15,1.473,.194,.022,bronze)
  for(let i=0;i<5;i++){
   const x=-1.12+i*.22
   link(x,1.47,.193,x,1.279,.18,.016,i<2?bronze:wood)
   if(i<3)orb(x,1.24,.18,.078,.129,.03,gold,brass)
   else for(let t=0;t<4;t++)box(x-.031+.02*t,1.236,.18,.013,.11,.017,bronze,metal)
  }
  at(.813,1.345,.379,0,()=>{
   for(const q of [0,.195]){
    box(q,0,0,.169,.255,.016,q?paper:ivory,paint,0,0,q?.085:-.055)
    for(let i=0;i<7;i++)box(q,-.08+.022*i,-.011,.121-rnd()*.041,.004,.002,0x524746)
    orb(q,.091,-.012,.036,.036,.022,q?red:teal)
   }
  })
 })
 point(-4.97,1.899,-.88,0xffbe77,3.44,4.31)
 // A stack of faded navigational charts and a clipped reading light above the tape deck.
 block(5.32,-1.1,1.24,2.9);shadow(5.39,-1.1,1.82,3.9)
 at(5.32,0,-1.1,hp,()=>{
  slab(0,.755,0,2.90,.09,1.24,0xfbe2c8)
  box(0,.72,-.623,2.901,.019,.014,bronze,metal)
  for(const s of pm){
   slab(1.076*s,.381,.015,.566,.662,1.002,0x674834)
   for(let j=0;j<4;j++){
    const y=.142+.151*j
    slab(1.076*s,y,-.523,.528,.134,.049,0xbe895e)
    box(1.076*s,y,-.56,.167,.056,.036,gold,metal)
    box(1.076*s,y,-.58,.122,.027,.005,paper)
   }
   for(const t of pm)link(s*1.288,.822,.433+t*.06,s*1.288,3.28,.433+t*.06,.022,bronze)
  }
  for(const y of [1.783,2.272,2.761,3.229]){
   slab(0,y,.383,2.88,.068,.48,0xe7ccb1)
   box(0,y,.132,2.881,.016,.022,bronze,metal)
  }
  books(-1.16,1.817,.33,11);books(.15,2.306,.373,16);books(-1.16,2.795,.317,15)
  for(let i=0;i<5;i++){
   const x=.273+i*.197
   box(x,1.971,.372,.185,.305,.339,i%2?0x4b645a:0x6c4739)
   box(x,2.04,.196,.109,.11,.014,paper)
   tube(x,1.895,.194,.035,.015,.035,black,metal,hp)
  }
  pot(.826,2.795,.328,.431,false)
  for(let i=0;i<3;i++){
   box(-.63,2.363+.102*i,.378,.841,.093,.345,black)
   box(-.63,2.363+.102*i,.187,.817,.082,.046,i===1?teal:tin,metal)
   box(-.822,2.363+.102*i,.156,.242,.03,.026,amber,bulb)
   for(let j=0;j<5;j++)tube(-.54+.061*j,2.363+.102*i,.145,.032,.053,.032,gold,metal,hp)
  }
  for(const s of pm)link(1.111,1.804,.153+s*.024,.79,2.11,.013+s*.024,.018,bronze)
  link(.79,2.11,.013,.33,1.87,-.161,.032,gold)
  part(5,.306,1.82,-.161,.346,.14,.346,teal,paint,0,0,-.29)
  orb(.306,1.755,-.161,.231,.086,.23,0xffdead,bulb,0,0,0,3)
  plane(.306,1.72,-.201,.62,.62,amber,bloom,0,pi)
  // Notes on the pinboard behind the machine never interrupt the deck silhouette.
  slab(-.14,1.293,.481,1.897,.756,.064,0xb67d48)
  for(let i=0;i<6;i++){
   const x=-.9+i*.294,y=1.245+rnd()*.124
   const c=i%2?paper:ivory
   box(x,y,.432,.261,.34,.01,c,paint,0,0,rnd()*.18-.09)
   box(x,y+.07,.425,.197,.113,.007,i%2?ink:teal)
   for(let j=0;j<4;j++)box(x,y-.106+j*.021,.424,.168+rnd()*.032,.005,.006,walnut)
   orb(x,y+.143,.418,.039,.039,.019,red)
  }
 })
 point(5.02,1.562,-1.41,0xffda99,2.27,3.75)


 // The old lookout seat still has the marks where the two women used to sit.
 function seat(n,color){
  const span=.752*n
  shadow(0,0,span+.85,1.68)
  for(const s of pm){
   for(const t of pm)tube(s*(span*.5-.065),.108,t*.373,.078,.214,.078,bronze,metal)
   soft(s*(span/2+.104),.479,0,.219,.582,1.097,color,cloth)
   box(s*(span/2+.114),.25,-.49,.21,.016,.1,gold,metal)
  }
  soft(0,.271,0,span+.096,.218,1.086,color,cloth)
  soft(0,.632,.399,span+.096,.84,.242,color,cloth,-.104)
  box(0,.279,-.545,span+.12,.011,.008,bronze,metal)
  for(let j=0;j<n;j++){
   const x=(j+.5-n/2)*.752
   soft(x,.434,-.144,.748,.18,.838,color,cloth)
   soft(x,.789,.245,.748,.569,.221,color,cloth,-.136)
   for(const t of pm)tube(x+t*.163,.775,.119,.032,.026,.032,0x67412d,cloth,hp)
   box(x,.428,-.564,.593,.009,.004,0xaa6d4e,cloth)
  }
  for(const s of pm)soft(s*(span/2-.24),.751,-.028,.414,.431,.173,s<0?0xad5938:0x4e8179,cloth,-.23,.45*s,-.28*s)
 }
 block(-5.21,2.933,1.11,2.717)
 at(-5.21,0,2.933,-hp,()=>seat(3,0x784433))
 at(-5.938,0,2.91,-hp,()=>art(0,2.08,0,2.225,1))
 block(5.285,3.79,1.109,1.29)
 at(5.285,0,3.79,hp,()=>seat(1,0x395760))
 at(5.945,0,3.79,hp,()=>art(0,2.04,0,.923,0))
 // High banks of insulated radiator ribs against the window reveals.
 for(const s of pm){
  block(s*5.318,-3.89,1.001,.784)
  shadow(s*5.287,-3.89,1.4,1.17)
  pot(s*5.199,0,-3.889,1.358+s*.297)
  at(s*5.673,0,-3.712,hp*s,()=>{
   for(let j=-6;j<=6;j++){
    const x=.093*j
    soft(x,.564,0,.077,.811,.124,iron,metal)
   }
   for(const t of pm){
    link(-.718,.55+t*.316,0,.723,.55+t*.316,0,.081,tin)
    link(.675*t,.866,0,.675*t,.866,.224,.058,bronze)
   }
   link(.713,.86,.08,.713,3.421,.08,.053,bronze)
   link(.838,.86,.08,.838,3.421,.08,.04,iron)
  })
 }
 function fixture(x,y,z){
  box(x,y,z,.316,.59,.138,walnut)
  tube(x,y,z-.137,.157,.47,.157,amber,bulb,0,0,0,2.8)
  for(const t of pm){
   tube(x,y+t*.24,z-.137,.204,.079,.204,gold,brass)
   link(x+t*.081,y-.213,z-.167,x+t*.081,y+.213,z-.167,.017,bronze)
  }
  plane(x,y,z-.099,1.541,1.997,0xff9345,bloom,0,pi,0,1.72)
 }
 for(const s of pm){
  at(5.899*s,0,1.026,hp*s,()=>fixture(0,2.366,0))
  fixture(s*1.523,2.126,4.901)
 }
 // An original pressure door and ceramic mail slots. Shelved stays at both sides.
 box(0,1.398,4.977,2.47,2.81,.16,black)
 for(const s of pm){
  slab(s*.53,1.293,4.845,1.043,2.58,.102,0x6c4637)
  box(s*.514,.48,4.789,.877,.768,.031,iron,metal)
  for(const y of [.149,.858,2.451])box(s*.531,y,4.742,.933,.015,.023,bronze,metal)
  box(s*1.148,1.366,4.798,.124,2.73,.211,iron,metal)
  box(s*.991,1.349,4.752,.03,2.571,.034,gold,metal)
  tube(s*.53,1.762,4.742,.703,.091,.703,bronze,brass,hp)
  tube(s*.53,1.762,4.689,.609,.023,.609,black,metal,hp)
  tube(s*.53,1.762,4.666,.547,.023,.547,0x235d71,fixed,hp)
  for(let j=0;j<10;j++){
   const a=tau*j/10
   tube(s*.53+.331*Math.sin(a),1.762+.331*Math.cos(a),4.684,.021,.041,.021,tin,metal,hp)
  }
  for(let j=0;j<7;j++)box(s*.53,.286+j*.064,4.738,.687,.029,.049,black)
  link(s*.133,.824,4.652,s*.133,1.352,4.652,.041,gold)
  for(const y of [.862,1.306])link(s*.133,y,4.65,s*.133,y,4.791,.049,bronze)
  box(s*1.229,1.614,4.713,.044,.461,.035,cyan,bulb)
  slab(s*3.51,.439,4.661,2.28,.751,.584,0xb88961)
  slab(s*3.51,.84,4.64,2.38,.068,.631,0xc6a585)
  shadow(s*3.51,4.591,3.02,1.059)
  block(s*3.51,4.646,2.381,.648)
  for(let i=0;i<4;i++){
   const x=3.51*s+(i-1.5)*.556
   box(x,.44,4.36,.531,.681,.066,teal)
   box(x,.656,4.316,.172,.05,.033,gold,metal)
  }
  art(s*3.462,2.229,4.911,s<0?1.117:1.702,s<0?0:1)
  books(s*3.51-.607,.874,4.51,13)
  pot(s*3.51+.801,.874,4.548,.712,s<0)
 }
 box(0,2.68,4.74,1.609,.062,.117,amber,bulb)
 // Three lengths of soft spun thread in a shallow mending tin at the entry.
 for(let j=0;j<3;j++)jar(2.572+.062*j,.875,4.562,.057,.092,jackets[2*j])
 // Dust in front of the lamps is independent of the neon that crosses the sill.
 const motes=own(new T.BufferGeometry()),array=new Float32Array(3*101)
 for(let i=0;i<array.length;i+=3){
  array[i]=(rnd()-.5)*10.5;array[i+1]=.58+rnd()*2.41;array[i+2]=(rnd()-.5)*6.8
 }
 motes.setAttribute('position',new T.BufferAttribute(array,3))
 const sparkle=own(new T.PointsMaterial({color:0xffdfae,map:feather,size:.018,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.4}))
 const flock=new T.Points(motes,sparkle);flock.frustumCulled=false;set.add(flock)
 let pieces=0
 for(const [m,rows] of groups){groupMesh(m,rows);pieces+=rows.length}
 for(const g of unit)g.dispose()
 groups.clear()
 let dim=1
 function step(dt,time,state={}){
  const v=state.power==='dark'?0:state.power==='signal'?.059:1
  dim+=(v-dim)*(1-Math.exp(-dt*(v<dim?16:6.9)))
  const flicker=.993+.005*Math.sin(time*4.02)+.003*Math.cos(time*17.1)
  for(const [o,power] of lamps)o.intensity=power*dim*flicker
  hemi.intensity=.262+.268*dim
  bulb.color.setScalar(.004+.996*dim*flicker)
  bloom.opacity=.294*dim;sparkle.opacity=.115+.222*dim
  flock.position.set(.263*Math.sin(time*.18),.119*Math.cos(time*.28),.171*Math.cos(time*.13))
 }
 return {blocks,ready:Promise.all(loads),step,root:set,pieces}
}
