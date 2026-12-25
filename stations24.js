// Walkable route interiors for The Borrowed Hour. Metres, Y up, bow at -Z.
// Furnishings share a small set of draws grouped by finish. The actors and evidence
// belong to the navigation system and can be reused between locations.
function stations24(i){
 const names=['Low Bell','Cinder Loop','St. Alden','Nine Locks','Hotel Lucent','Dawn Array']
 const set=new T.Group(),root=set,loads=[],ams=[],lamps=[],groups=new Map(),resources=new Set()
 const own=o=>{resources.add(o);return o}
 set.name='South Port / '+names[i]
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
  map.wrapS=map.wrapT=n>11?T.ClampToEdgeWrapping:T.RepeatWrapping;map.anisotropy=4
  map.userData.mimeType='image/jpeg'
  return map
 }
 const plaster=i===4?texture(1,'Fan paper'):null,grain=[0,3,4].includes(i)?texture(2,'Rosewood'):null
 const tile=[0,2].includes(i)?texture(3,'Tile'):null,alloy=texture(4,'Alloy')
 const city=texture(i+12,names[i]+' | View')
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
  const mesh=new T.Mesh(geom,mat);mesh.name=names[i]+' / '+(mat.map?.name||mat.type)
  mesh.receiveShadow=!mat.isMeshBasicMaterial;mesh.renderOrder=mat.transparent?mat===ao?2:3:0;set.add(mesh)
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
 const W=[4.95,2.36,4.48,5.27,4.17,2.83][i],H=[5.75,2.98,3.63,5.05,4.26,3.47][i],L=5.75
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
 // An exterior at viewing distance. Cool reflections, moving guide lights,
 // and nearer rain move separately from the photographic backdrop.
 const sky=own(new T.MeshBasicMaterial({map:city,vertexColors:true}))
 const lightGain=[1.07,1.77,1.53,1.02,1.18,1.37][i]
 for(const s of pm){
  half(s,()=>plane(0,2.15,-1.55,17.8,10,s===1?0xb5d4d7:0xc4b6c0,sky,0,0,0,lightGain))
  at(0,0,-s*(L+1.05),s>0?0:pi,()=>plane(0,2.11,0,16,9,white,sky,0,0,0,lightGain))
 }
 // Reframe the side windows on different parts of the harbor. Daybreak
 // keeps the low sun only to starboard. A distant train bridge drifts more
 // slowly than the pylons passing beside the carriage.
 function parallax(){
  const left=[[.04,.435,.86,.33],[0,.514,.823,.329],[0,.719,.796,.429],[0,.7,.9,.4],[0,.704,.967,.42],[.487,.993,.891,.312]][i]
  const right=[[.617,.986,.775,.195],[.521,.989,.921,.368],[.488,.991,.83,.273],[.28,.985,.935,.327],[.402,.938,.932,.364],[0,.548,.801,.201]][i]
  const bow=[[.202,.866,.921,.334],[.112,.93,.899,.154],[.237,.828,.833,.24],[.118,.91,.964,.077],[.063,.864,.89,.169],[.208,.999,.887,.054]][i]
  const uv=set.children.find(m=>m.material===sky).geometry.attributes.uv
  const base=uv.array.slice(),views=[left,bow,right,bow]
  const sides=[]
  for(let n=0;n<uv.count;n++){
   const k=n>>2,u=base[n*2],v=base[n*2+1]
   const [x0,x1,y1,y0]=views[k],x=x0+u*(x1-x0)
   uv.setXY(n,x,y0+(y1-y0)*v)
   if(k===0||k===2)sides.push([n,x,k===2?1:-1])
  }
  if(i===1||i===4||i===5)ams.push((t,drive)=>{
   const q=i===1?.029+drive*.014:.007
   for(const [n,x,d] of sides)uv.setX(n,x+d*q*Math.sin(t*(i===1?.21:.087)))
   uv.needsUpdate=true
  })
 }
 function pylons(){
  if(i!==1)return
  const m=own(new T.MeshStandardMaterial({color:ink})),g=own(new T.BoxGeometry(.218,4.12,.143))
  const lamp=own(new T.MeshBasicMaterial({color:0xff7a23})),lens=own(new T.BoxGeometry(.245,.123,.206))
  let distance=0,last=0
  const bridges=[]
  for(const s of pm)for(let n=0;n<3;n++){
   const p=new T.Group();p.name='Wayside mast'
   p.add(new T.Mesh(g,m));const b=new T.Mesh(lens,lamp);b.position.y=.166;p.add(b)
   set.add(p);p.position.set(s*(W+.68),1.72,(n-1)*5)
   bridges.push([p,n])
  }
  ams.push((t,drive)=>{
   distance+=Math.max(0,Math.min(.125,t-last))*(1.61+drive*6.12);last=t
   for(const [p,n] of bridges)p.position.z=(distance+n*5)%15-7.5
  })
 }
 const lanes=own(new T.BufferGeometry()),traffic=new Float32Array(88*6),vel=[],colours=[]
 for(let j=0;j<88;j++){
  const s=j%2===0?-1:1,y=.45+rnd()*3.2,z=13*(rnd()-.5),c=new T.Color(j%3?amber:cyan)
  traffic.set([s*(W+.75),y,z,s*(W+.75),y,z+.2],j*6)
  colours.push(c.r,c.g,c.b,0,0,0);vel.push((.45+rnd())*(j%5?-1:1))
 }
 lanes.setAttribute('position',new T.BufferAttribute(traffic,3));lanes.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 const lines=new T.LineSegments(lanes,own(new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.79,blending:T.AdditiveBlending,depthWrite:false})))
 lines.frustumCulled=false;lines.name='Traffic';set.add(lines)
 let previous=0
 ams.push((t,speed)=>{
  const dt=Math.min(.125,Math.max(0,t-previous));previous=t
  for(let j=0;j<88;j++){
   let z=traffic[j*6+2]+dt*(vel[j]+speed*8)
   z=(z+19.5)%13-6.5;traffic[j*6+2]=z;traffic[j*6+5]=z+vel[j]*(.12+speed*.47)
  }
  lanes.attributes.position.needsUpdate=true
 })
 // The common concourse carries an unbroken footpath under the cast.
 const foundation=[0x495959,0x46484d,0xacc4c0,0x554f45,0x704441,0x5c697c][i]
 slab(0,-.158,0,W*2+.13,.252,L*2+.12,ink,paint)
 for(let a=0;a<8;a++)for(let b=0;b<10;b++){
  const x=(a-3.5)*W/4,z=(b-4.5)*L/5,v=new T.Color(foundation).multiplyScalar(.77+rnd()*.22)
  slab(x,-.034,z,W/4-.006,.068,L/5-.006,v,i===4?timber:i===0||i===2?stone:gloss,.38)
 }
 box(0,H+.14,0,W*2+.1,.26,L*2+.18,i===2?0xbfd7d1:i===4?0x4a2d27:0x121d23,paint)
 if(i===4)plane(0,.004,0,2.93,L*2,0xc28876,standard(.82,.0,texture(5,'Rose runner')),-hp)
 for(const s of pm){
  const x=s*(i===4?1.51:1.29)
  box(x,.002,0,.055,.004,L*2,steel,gloss)
  box(x+s*.051,.002,0,.014,.004,L*2,trim,metal)
  for(let b=0;b<10;b++){
   const z=(b-4.5)*L/5
   strip(x,.005,z,.029,.004,.33,trim,1.32)
   halo(x,.007,z,.29,.85,trim,-hp,.48)
   if(i===1||i===5||i===3){
    for(let n=0;n<5;n++)box(s*(1.454+n*.043),.003,z,.029,.005,.77,ink,metal)
    box(s*1.07,.003,z-.36,.175,.005,.023,paper,paint,0,s*.58)
   }
  }
  shadow(s*(W-.23),0,1.18,L*2)
 }
 // The camera can turn all the way around at either end.
 function bulkhead(fore){
  const gate=fore?1.06:1.27
  if(i===1||i===5){
   for(const s of pm){
    box(s*(W+gate)/2,H*.5,0,W-gate,H,.18,steel)
    box(s*(gate+.12),H*.5,.12,.18,H,.24,black,metal)
    strip(s*(gate+.127),1.58,.247,.034,1.71,.014,trim)
    box(s*(W+gate)/2,.91,.113,W-gate-.41,.72,.085,tin)
    for(let v=0;v<7;v++)box(s*(W+gate)/2,.65+.082*v,.157,W-gate-.57,.033,.042,ink)
    sign(s*(W+gate)/2,1.75,.132,W-gate-.42,s<0?'01':'02','CABIN',i===1?'warm':'ice')
   }
  }
  if(!fore){
   box(0,H/2,0,W*2,H,.18,i===2?0xd6e4dd:steel,i===4?wall:paint)
   for(const s of pm){
    box(s*gate*.43,1.18,.14,gate*.845,2.35,.11,i===4?0x552619:iron,i===4?timber:gloss)
    box(s*gate*.41,1.54,.217,.72,.68,.05,ink)
    box(s*gate*.41,1.54,.245,.66,.62,.021,0x183240,gloss)
    box(s*gate*.84,1.18,.23,.066,2.35,.1,bronze,metal)
    strip(s*.04,1.3,.202,.017,.54,.012,trim)
   }
   sign(0,2.58,.163,1.66,'RETURN','SOUTH PORT   /   '+idx,'ice')
   return
  }
  box(0,.32,0,W*2,.64,.19,steel)
  box(0,.672,.046,W*2,.077,.32,black,metal)
  for(const s of pm)for(let n=0;n<Math.floor(W);n++)post((n+.5)*s*W/Math.floor(W),0,H,.084)
  if(i!==4)box(0,H-.31,0,W*2,.65,.21,steel)
  const title=['LOW BELL','CINDER LOOP','ST. ALDEN','NINE LOCKS','Hotel Lucent','DAWN ARRAY'][i]
  const tag=['FISH EXCHANGE    /    04.20','NIGHT SERVICE    +    CAR 7','EMERGENCY   +   LANDING 3','FREIGHT      /      WEST LINE','THE   UPPER   ROOM','RESCUE  06    /   AFT'][i]
  const y=[2.829,2.526,2.99,2.61,2.11,2.87][i],w=[4.19,2.26,2.95,3.92,3.4,2.94][i]
  for(const s of pm)link(s*w*.39,H,.255,s*w*.39,y,.255,.024,tin)
  sign(0,y,.264,w,title,tag,['warm','pearl','ice','black','warm','ice'][i])
  halo(0,y,.312,w*1.8,w*.7,trim,0,.28)
 }
 at(0,0,-L,0,()=>bulkhead(true));at(0,0,L,pi,()=>bulkhead(false))
 function windowBay(base,header,gap=2.3,panel=steel){
  box(0,base/2,0,L*2,base,.17,panel)
  box(0,base,.07,L*2,.093,.22,tin,metal)
  box(0,H-header/2,0,L*2,header,.2,panel)
  box(0,H-header,.089,L*2,.12,.17,ink)
  for(let n=0;n<6;n++){
   const x=(n-2.5)*gap
   post(x,.024,H,.093,iron)
   box(x,H/2,.09,.024,H,.06,bronze,metal)
   if(n<5)strip(x+gap/2,H-header+.024,.185,gap-.17,.023,.036,trim,1.6)
  }
 }
 function monitor(x,y,z,w,sig='EKG'){
  soft(x,y,z,w,.66*w,.15,ink,gloss)
  box(x,y,z+.081,w*.92,.56*w,.016,0x0c2431,fixed)
  if(sig==='EKG'){
   for(let n=0;n<33;n++){
    const a=[0,0,.012,.01,0,.01,.06,-.084,.151,.008,-.031,.002]
    const v=a[n%12],u=a[(n+1)%12]
    link(x+w*(n/40-.41),y+w*v,z+.094,x+w*((n+1)/40-.41),y+w*u,z+.094,.008,0x59ffac,fixed)
   }
  }
  for(let n=0;n<9;n++)strip(x+w*(n-4)*.091,y-w*.201,z+.094,w*.066,.012,.01,n%4?cyan:amber,1.35)
  strip(x-.25*w,y+.201*w,z+.094,.28*w,.011,.01,cyan,1.7)
 }
 function pendant(x,y,z,c,scale=1){
  link(x,H,z,x,y+.06,z,.016,black)
  for(const [r,h,k,color] of [[.145,.19,.241,black],[.36,.08,.14,bronze],[.49,.127,.05,c],[.51,.024,-.014,ink]]){
   tube(x,y+h*scale,z,r*scale,k*scale,r*scale,color,metal)
  }
  tube(x,y-.003,z,.425*scale,.032,.425*scale,c,bulb,0,0,0,4)
  orb(x,y-.026,z,.23,.098,.23,ivory,bulb,0,0,0,3.4)
  halo(x,y-.075,z,1.7*scale,.93*scale,c,0,1.29)
  halo(x,.012,z,3,3,c,-hp,.6)
 }
 function rib(z,c){
  for(const s of pm){
   const x=s*(W-.25)
   box(x,H*.47,z,.164,H*.94,.14,c,metal)
   box(s*(W-.43),H-.28,z,.166,.723,.139,c,metal,0,0,s*.78)
  }
  box(0,H-.092,z,2*W-.52,.154,.14,c,metal)
 }
 function swivel(y,z,hue){
  // Test stations and equipment cases use a recessed wet-ink status strip.
  soft(0,y,z,.78,.99,.62,hue)
  for(let p=-1;p<=1;p++){
   box(0,y+p*.31,z+.32,.67,.28,.024,black)
   for(let n=0;n<6;n++)box(-.262+n*.105,y+p*.31,z+.34,.034,.14,.022,n%3?iron:tin,metal)
   strip(.228,y+p*.31+.106,z+.34,.126,.015,.012,amber)
  }
 }
 // Low Bell. A wet auction floor lined with cast columns, channel drains,
 // hanging scales, stacked nets and shallow enamel trays of the morning catch.
 function market(){
  for(const s of pm){
   half(s,()=>{
    windowBay(1.04,.82)
    for(const y of [1.61,2.3,3.3])box(0,y,.12,L*2,.053,.08,iron,metal)
    for(let n=-2;n<=2;n++){
     const x=n*2.24
     at(x,0,2.01,0,()=>{
      slab(0,.41,0,2.17,.82,1.43,0xd1f5ec,stone)
      box(0,.834,0,2.22,.098,1.55,tin,metal)
      box(0,.29,.74,1.96,.38,.04,steel,gloss)
      for(let a=0;a<9;a++)box(-.77+a*.19,.29,.769,.11,.26,.028,black)
      strip(0,.747,.74,2.07,.035,.03,cyan)
      shadow(0,0,2.63,2.42)
      for(const u of pm){
       const xx=u*.511
       box(xx,.914,.095,.95,.089,1.08,tin)
       for(const side of pm){
        box(xx+.457*side,.98,.095,.047,.18,1.09,teal)
        box(xx,.98,.095+side*.536,.91,.18,.044,teal)
       }
       for(let a=0;a<4;a++){
        const fx=xx+(a-1.5)*.202,fy=1.033+.02*rnd(),z=.165-.12*rnd()
        const fin=a%3?0x80adbd:0xde805d
        orb(fx,fy,z,.156,.154,.664,fin,gloss,-.083,rnd()*.17-.08)
        orb(fx,fy-.032,z,.147,.105,.553,ivory,gloss)
        orb(fx,fy+.041,z+.262,.055,.043,.06,black,gloss)
        for(const f of pm)orb(fx+.038*f,fy,z-.336,.054,.045,.159,fin,gloss,0,-f*.5)
       }
      }
      link(-.86,.91,-.43,-.86,1.55,-.43,.031,tin)
      const fares=['SNAPPER','HAKE','BLUEFIN','PERCH','PLAICE']
      sign(-.41,1.45,-.42,.918,fares[n+2],'LOT  '+String(n+11)+'   /   '+(13+n*2)+'  KG','black')
      // A curtain of coarse trawl net over the boiler pipes.
      for(let a=0;a<18;a++){
       const q=a*.11-.9
       link(q,2.91,-1.72,q-.3,4.21,-1.75,.009,paper)
       link(q-.3,2.91,-1.72,q,4.21,-1.75,.009,paper)
      }
      for(let a=0;a<7;a++){
       const u=(a-3)*.291
       orb(u,2.91+.06*u*u,-1.74,.182,.247,.176,a%2?ivory:red)
      }
     })
    }
    for(let n=-2;n<=2;n++)for(let b=0;b<3;b++){
     const xx=n*2.22-.42,yy=.21+b*.414
     box(xx,yy,.61,.82,.379,.69,bronze,timber)
     for(const f of pm)box(xx+.355*f,yy,.968,.065,.407,.033,wood,timber)
     box(xx,yy,.975,.22,.135,.016,ivory)
    }
   })
   for(const z of [-4.55,-2.22,0,2.22,4.55]){
    const x=s*1.86
    tube(x,H/2,z,.135,H,.135,steel,metal)
    for(const h of [.128,.4,2.87,4.48,H-.17])tube(x,h,z,.247,.138,.247,bronze,brass)
    link(x,3.45,z,x*.19,H-.5,z,.105,iron)
    link(x,3.45,z,x*2.11,H-.5,z,.105,iron)
    pendant(x*.786,2.92,z,amber)
   }
   for(let b=0;b<72;b++)box(s*1.64,.0035,(b-35.5)*.157,.196,.007,.059,ink)
   box(s*1.86,4.44,0,.175,.27,11.36,steel,metal)
   box(s*.21,4.82,0,.14,.35,11.36,iron,metal)
   for(let b=0;b<4;b++)pipe(s*(2.44+b*.235),4.78,.162,b%2?0xce7043:teal)
  }
  for(let j=-4;j<=4;j++)box(0,5.26,j*1.28,2*W,.21,.163,iron,metal)
  for(let j=-2;j<=2;j++)strip(0,5.041,j*2.25,2.36,.062,.089,cyan,2)
  for(let n=0;n<6;n++){
   const z=1.57+.117*n
   link(.88,3.659,z,.91,4.89,z,.021,black)
  }
 }
 function pipe(x,y,w,c){
  link(x,y,-5.71,x,y,5.71,w,c)
  for(let j=-4;j<=4;j++)tube(x,y,j*1.241,w*1.2,.071,w*1.2,tin,metal,hp)
 }
 // Cinder Loop. Paired moulded seats, red hand straps and mechanical door panels.
 function tram(){
  const oxide=steel
  for(const s of pm){
   half(s,()=>{
    windowBay(1.14,.596,2.3,0xa62218)
    box(0,2.657,.198,L*2,.547,.288,oxide,gloss,0.35)
    strip(0,2.376,.21,L*2,.028,.09,ivory)
    box(0,1.06,.144,L*2,.047,.078,ink)
    for(const j of [-2,-1,1,2]){
     const x=j*2.3
     for(let a=-1;a<=1;a++){
      const xx=x+a*.634
      box(xx,.283,.26,.546,.412,.38,black,metal)
      soft(xx,.477,.436,.605,.154,.621,a===0?0xac3625:0x96221b,cloth)
      soft(xx,.844,.267,.605,.708,.167,0xc53823,cloth,-.14)
      for(let k=0;k<4;k++)box(xx,.721+k*.089,.369-.013*k,.494,.015,.011,0x852116)
      for(const u of pm)box(xx+.281*u,.501,.455,.045,.081,.59,tin,metal)
      box(xx,.409,.744,.5,.018,.023,tin,metal)
      box(xx,2.057,.731,.038,.261,.037,ink)
      for(const u of pm)link(xx,1.95,.732,xx+u*.092,1.793,.732,.024,red)
      link(xx-.092,1.793,.732,xx+.092,1.793,.732,.027,amber)
     }
     const tx=x-Math.sign(j)*.988
     post(tx,.729,H,.038,tin)
     sign(x,2.593,.388,1.39,Math.abs(j)===2?'NEXT STOP':'CINDER LOOP',Math.abs(j)===2?'ST. ALDEN   /   3 MIN':'NIGHT LINE     07','ice',.35)
     shadow(x,.486,2.33,1.23)
    }
    link(-5.62,2.207,.731,5.62,2.207,.731,.046,tin)
    for(const u of pm){
     const x=.536*u
     box(x,1.206,.132,1.053,2.39,.231,oxide,gloss)
     soft(x,1.621,.252,.844,1.016,.062,black)
     soft(x,1.621,.283,.778,.949,.032,0x184359,gloss)
     strip(x,1.92,.301,.556,.023,.011,0x9bd4dd,.45)
     box(x,.383,.252,.851,.449,.024,iron,metal)
     strip(.079*u,1.13,.281,.026,2.082,.025,amber)
    }
    sign(0,2.59,.409,1.85,'KEEP CLEAR','AUTOMATIC DOORS','black',.31)
   })
   box(s*.887,H-.03,0,.389,.13,11.4,ink)
   strip(s*.887,H-.103,0,.216,.016,11.4,ivory)
   for(const z of [-3,0,3])halo(s*.867,H-.121,z,1.67,4,ivory,hp,.74)
   for(let j=-5;j<=5;j++){
    const z=j*1.029
    box(s*1.438,H-.204,z,.348,.51,.084,tin,gloss,0,0,s*.71)
    box(s*1.439,H-.436,z,.15,.018,.17,ink)
   }
  }
  for(let n=-4;n<=4;n++)box(n*.11,H-.039,0,.059,.041,11.4,iron)
  for(const z of [-4.89,-1.25,1.25,4.89])box(0,H-.119,z,3.88,.052,.069,tin)
 }
 // A triage bay. Four side rooms of stretchers, monitoring and saline stands.
 function hospital(){
  for(const s of pm){
   half(s,()=>{
    windowBay(1.32,.52,2.3,0xc3dad2)
    box(0,1.142,.086,11.445,.255,.212,steel)
    for(const j of [-2,-1,0,1,2]){
     at(j*2.283,0,1.497,0,()=>{
      for(const u of pm){
       for(const v of pm){
        tube(.341*u,.134,.696*v,.144,.054,.143,black,rubber,0,0,hp)
        link(.344*u,.092,.699*v,.344*u,.377,.699*v,.04,tin)
        link(.356*u,.741,.937*v,.356*u,.979,.937*v,.027,teal)
       }
       link(-.356,.975,.937*u,.356,.975,.937*u,.027,teal)
       link(-.213*u,.359,-.705,-.213*u,.645,.705,.029,tin)
       link(-.213*u,.359,.705,-.213*u,.645,-.705,.029,tin)
       for(const v of pm)link(.465*u,.69,.612*v,.465*u,.97,.612*v,.021,tin)
       link(.465*u,.97,-.612,.465*u,.97,.612,.031,teal)
      }
      box(0,.321,0,.719,.11,1.59,iron)
      box(0,.699,0,.934,.117,2.094,tin)
      soft(0,.784,0,.932,.137,2.059,ivory,cloth)
      soft(0,.903,-.652,.694,.139,.478,white,cloth,.115)
      soft(0,.834,.368,.936,.101,1.069,j%2?0x61a8ad:0x71a1b8,cloth)
      for(let p=0;p<3;p++)box(0,.885,.699+.046*p,.772,.004,.015,white,cloth)
      post(.71,-.507,2.16,.034,tin)
      link(.49,2.14,-.507,.9,2.14,-.507,.024,tin)
      soft(.544,1.923,-.507,.178,.344,.092,0xc3f3ea,gloss)
      strip(.544,1.872,-.46,.098,.036,.005,cyan,.8)
      link(.544,1.76,-.507,.453,1.126,-.071,.012,ivory)
      monitor(-.612,1.596,-1.19,.658)
      shadow(0,0,1.51,2.94)
      sign(.315,1.156,-1.211,.571,'BAY 0'+(j+3),'','ice')
      // Partition curtains are bunched on their tracking rails.
      box(-1.13,H-.188,-.066,.043,.086,2.64,tin,metal)
      for(let n=0;n<9;n++){
       const z=-1.132+n*.102
       box(-1.109,.4+(H-.95)/2,z,.034,H-.95,.122,n%2?0x9fdbd6:0x5b999c,cloth,0,n%2?.535:-.535)
       link(-1.113,H-.61,z,-1.113,H-.223,z,.014,tin)
      }
     })
    }
    for(const z of [-4.556,-2.279,0,2.279,4.556]){
     box(z,H-.102,1.57,1.15,.137,1.54,iron)
     strip(z,H-.178,1.57,1.048,.035,1.448,cyan,1.63)
     halo(z,H-.228,1.57,2.41,2.66,cyan,hp,.78)
    }
   })
   box(s*1.66,H-.081,0,.398,.155,L*2,teal)
   strip(s*1.66,H-.173,0,.161,.024,L*2,cyan)
   for(let j=0;j<8;j++)box(s*1.67,H-.192,(j-3.5)*1.43,.25,.033,.038,tin,metal)
  }
  for(let j=-5;j<=5;j++)box(0,H-.027,j,3.222,.044,.02,iron)
  for(let j=-3;j<=3;j++){
   const z=j*1.67
   for(const s of pm)box(.304*s,H-.082,z,.429,.102,.886,tin)
   for(let a=-4;a<=4;a++)box(0,H-.134,z+a*.087,.981,.031,.018,iron)
  }
 }
 // Freight carousels, a mezzanine and a suspended gantry at Nine Locks.
 function locks(){
  for(const s of pm){
   half(s,()=>{
    windowBay(3.18,.397,2.3,iron)
    for(let j=-2;j<=2;j++){
     const x=j*2.283
     for(const u of pm)post(x+u*1.062,1.86,3.21,.104,bronze)
     for(let n=0;n<3;n++){
      const y=.111+n*1.07
      box(x,y,1.033,2.16,.097,1.588,tin,metal)
      box(x,y,1.855,2.168,.06,.054,amber)
      for(const u of pm){
       const xx=x+u*.481,colour=[0xbd5d2a,0x38656c,0x796044,0xbab7a3][Math.floor(rnd()*4)]
       const h=.68+rnd()*.19
       lug(xx,y+.058+h/2,1.013,.882,h,1.41,colour)
       box(xx,y+.378,1.721,.333,.191,.013,paper)
       for(let k=0;k<11;k++)box(xx+(k-5)*.025,y+.368,1.729,.006+rnd()*.011,.148,.003,ink)
      }
     }
     sign(x,3.204,1.91,1.361,'DOCK '+(13+j+3*s),j?'TRANSIT':'BONDED','black')
    }
    for(let j=-5;j<=5;j++){
     post(j,2.117,3.921,.065,black)
     if(j%2===0)strip(j,1.93,2.157,.031,2.51,.017,cyan)
    }
    for(let b=0;b<3;b++)link(-5.61,3.648+b*.198,2.117,5.61,3.648+b*.198,2.117,.044,gold)
    box(0,3.335,1.127,L*2,.187,2.054,iron)
    for(const z of [2.301,3.45]){
     box(0,.767,z,L*2,.211,.114,0xe59022)
     for(let n=-12;n<=12;n++)box(n*.434,.778,z+.063,.149,.203,.014,ink,paint,0,0,.53)
     for(let n=-3;n<=3;n++)post(n*1.738,z,.675,.125,iron)
    }
    for(let n=0;n<88;n++)link((n-43.5)*.128,.828,2.33,(n-43.5)*.128,.828,3.422,.123,n%8?tin:bronze)
    shadow(0,2.822,L*2,2.104)
    for(const x of [-3.821,2.564]){
     for(const z of [2.184,3.607]){
      box(x,1.216,z,.207,2.447,.147,iron)
      strip(x,1.578,z+.078,.089,1.604,.016,amber)
     }
     box(x,2.436,2.887,.341,.297,1.603,iron)
     strip(x,2.276,2.881,.06,.018,1.41,0xff5b27,4.8)
     sign(x,2.449,3.697,.794,'SCAN','KEEP OUT','red')
    }
   })
   for(let n=0;n<4;n++){
    const parcel=new T.Group(),q=own(new T.BoxGeometry()),mk=(x,y,z,w,h,d,c)=>{
     const o=new T.Mesh(q,own(new T.MeshStandardMaterial({color:c})))
     o.position.set(x,y,z);o.scale.set(w,h,d);parcel.add(o)
    }
    parcel.name='Transit bin '+(n+1)+(s<0?' left':' right')
    mk(0,.235,0,.798,.462,.893,n%2?0x9e5d3e:0xb5a173)
    mk(0,.234,0,.803,.469,.085,0x512d1b)
    mk(-s*.402,.26,.204,.008,.169,.204,paper)
    parcel.position.set(s*(W-2.891),.891,n*2.61-3.94);set.add(parcel)
    ams.push(t=>parcel.position.z=((n*2.61+t*.368)%10.44-5.22)*s)
   }
   pipe(s*1.331,4.764,.21,bronze)
   for(let j=-2;j<=2;j++)pendant(s*1.295,3.589,j*2.27,amber,.986)
  }
  for(const z of [-4.94,-.66,3.632]){
   box(0,4.335,z,2*W,.379,.512,0xc77619)
   for(let n=-10;n<=10;n++)box(n*.482,4.335,z+.261,.221,.311,.015,ink,paint,0,0,.583)
   for(const x of [-.29,.29])link(x,4.106,z,x,3.388,z,.046,tin)
   box(0,3.322,z,.829,.211,.531,iron)
   strip(0,3.203,z,.654,.036,.341,cyan)
  }
 }
 // Hotel Lucent. A long lacquered bar and an opposite crescent of
 // upholstered booths. The overhead shades are articulated brass rings.
 function hotel(){
  for(const s of pm){
   half(s,()=>{
    windowBay(.588,.367,2.3,0x6d382b)
    if(s===-1)slab(0,H*.5,-.047,L*2,H,.115,0xf1ac82,wall,.43)
    for(let j=-2;j<=2;j++){
     const x=j*2.25
     for(const u of pm){
      const xx=x+u*.998
      post(xx,.236,H,.15,bronze)
      box(xx,H/2,.331,.064,H,.036,gold,brass)
      strip(xx,1.936,.354,.016,2.57,.019,amber)
      for(let k=0;k<3;k++)link(xx-.185*u,.648+k*.244,.139,xx+.012*u,1.181+k*.244,.139,.018,gold)
     }
     if(s===-1){
      for(let n=0;n<3;n++){
       const y=1.139+n*.532
       box(x,y,.418,1.938,.063,.51,wood,timber)
       strip(x,y+.042,.624,1.864,.028,.037,ivory)
       halo(x,y+.091,.708,2.3,.53,amber)
       for(let k=0;k<8;k++){
        const xx=x+(k-3.5)*.209
        const glass=[0x722e1e,0x375751,0xc36c31,0x214449][Math.floor(rnd()*4)]
        const h=.169+rnd()*.118
        tube(xx,y+.044+h/2,.487,.103,h,.103,glass,gloss)
        tube(xx,y+.113+h,.487,.044,.15,.044,glass,gloss)
        tube(xx,y+.152,.487,.108,.087,.108,k%3?paper:bronze)
        tube(xx,y+.179+h,.487,.05,.034,.05,gold,metal)
       }
      }
      box(x,.533,1.496,2.249,1.072,.643,0x895337,timber)
      box(x,1.085,1.484,2.242,.095,.831,white,timber)
      for(let n=-7;n<=7;n++)box(x+n*.147,.485,1.822,.057,.905,.049,bronze,brass)
      strip(x,1.008,1.842,2.237,.02,.027,amber)
      shadow(x,1.628,2.971,1.36)
      for(const u of pm){
       const xx=x+.522*u
       tube(xx,.054,2.283,.433,.062,.433,black,metal)
       tube(xx,.397,2.283,.076,.71,.076,gold,metal)
       tube(xx,.263,2.283,.293,.028,.293,gold,brass)
       tube(xx,.688,2.283,.449,.073,.449,gold,metal)
       tube(xx,.743,2.283,.448,.11,.448,0x8c2b21,cloth)
       shadow(xx,2.283,.841,.841)
       tube(xx,1.144,1.561,.217,.022,.217,bronze,brass)
       tube(xx,1.259,1.561,.049,.222,.049,gold,metal)
       orb(xx,1.476,1.561,.291,.343,.291,ivory,bulb,0,0,0,1.95)
       halo(xx,1.486,1.71,.96,1.097,amber,0,1.27)
      }
     }else{
      soft(x,.292,.692,2.021,.521,1.079,0x651f21,cloth)
      soft(x,.749,.311,2.023,1.138,.439,0x8b2529,cloth,-.061)
      for(let k=-4;k<=4;k++){
       soft(x+k*.209,.926,.52,.196,.691,.112,0x862529,cloth,-.09)
       orb(x+k*.209,.951,.574,.028,.028,.028,gold,metal)
      }
      shadow(x,.814,2.58,1.888)
      for(const u of pm)soft(x+u*.928,.664,.819,.176,.311,.956,0x5c201f,cloth)
      for(const u of pm)soft(x+u*.471,.542,.834,.893,.155,.739,0xa94132,cloth)
      tube(x,.082,1.896,.58,.103,.58,bronze,brass)
      tube(x,.382,1.896,.107,.611,.107,bronze,brass)
      tube(x,.717,1.896,1.094,.074,1.094,gold,brass)
      tube(x,.764,1.896,1.065,.037,1.065,white,timber)
      shadow(x,1.896,1.47,1.47)
      for(const u of pm){
       tube(x+.317*u,.8,1.921,.241,.037,.241,ivory)
       tube(x+.314*u,.87,1.927,.142,.128,.142,paper)
       tube(x+.314*u,.937,1.927,.128,.01,.128,black)
      }
      tube(x,.939,1.887,.043,.309,.043,gold,metal)
      part(5,x,1.176,1.887,.326,.269,.326,amber,bulb,0,0,0,1.61)
      halo(x,1.136,2.055,1.056,1.15,amber,0,1.31)
     }
    }
   })
   for(let j=0;j<7;j++)box(s*(1.421+j*.388),H-.077,0,.084,.104,11.5,j%2?bronze:wood,timber)
   strip(s*1.316,H-.103,0,.039,.019,L*2,gold)
  }
  for(const z of [-3.94,-.37,3.27]){
   tube(0,H-.437,z,.061,.831,.061,bronze,metal)
   for(const r of [.399,.716,1.065]){
    const y=2.341+r*.762
    tube(0,y,z,r*2,.067,r*2,bronze,brass)
    tube(0,y-.039,z,r*1.911,.018,r*1.911,amber,bulb,0,0,0,2.42)
    for(let n=0;n<28;n++){
     const a=n*tau/28,x=Math.sin(a)*r,q=Math.cos(a)*r
     tube(x,y-.126,z+q,.035,.249,.035,ivory,bulb,0,0,0,n%3?1.15:1.89)
     if(n%7===0)link(x,y,z+q,0,H-.316,z,.013,gold)
    }
   }
   halo(0,2.934,z+1.071,3.658,1.478,amber,0,.69)
   halo(0,.013,z,2.95,3.95,amber,-hp,.46)
  }
 }
 // Orbital rescue shuttle. Framed pressure shell, restraint harnesses,
 // removable survival lockers, flight consoles and strobe lights.
 function shuttle(){
  for(const s of pm){
   half(s,()=>{
    windowBay(1.403,.689,2.3,0xb7c1bf)
    for(let j=-2;j<=2;j++){
     const x=j*2.29
     box(x,1.37,.129,2.17,.154,.197,iron)
     box(x,.316,.163,2.231,.61,.267,black)
     for(const n of [-1,0,1]){
      const xx=x+n*.589
      soft(xx,2.751,.181,.547,.471,.42,paper,cloth,.479)
      box(xx,2.684,.39,.074,.49,.029,iron,metal,.479)
      strip(xx,2.691,.421,.022,.107,.012,amber,1.47)
      soft(xx,.347,.29,.517,.41,.328,0xdb6c22)
      box(xx,.448,.458,.189,.047,.023,ink)
     }
     if(j!==-2*s){
      for(const u of pm){
       const xx=x+.467*u
       box(xx,.366,.627,.481,.319,.499,iron,metal)
       soft(xx,.577,.626,.676,.163,.728,0x3a4c5b,cloth)
       soft(xx,1.031,.426,.667,1.003,.254,iron,cloth,-.152)
       soft(xx,1.582,.316,.479,.321,.256,0xc6d2d2,cloth)
       for(const a of pm){
        box(xx+a*.147,1.118,.586,.089,.753,.039,black,rubber,-.152,0,a*-.182)
        box(xx+a*.147,1.118,.612,.024,.711,.012,0xe8823f,cloth,-.152,0,a*-.182)
        link(xx+a*.317,.538,.829,xx+a*.317,.817,.798,.042,tin)
        link(xx+a*.319,.817,.398,xx+a*.319,.817,.847,.057,tin)
       }
       box(xx,.789,.651,.194,.142,.036,tin,metal)
       strip(xx,.792,.674,.084,.034,.012,amber)
       shadow(xx,.532,1.109,1.574)
      }
     }else{
      for(const u of pm)at(x+.482*u,0,.496,0,()=>{
       swivel(.597,.128,tin)
       monitor(0,1.272,.16,.739)
       sign(0,1.706,.169,.741,u<0?'OXYGEN':'CABIN',u<0?'98 PCT':'101 KPA','ice')
      })
     }
    }
   })
   for(const z of [-4.43,-2.18,0,2.18,4.43]){
    box(s*1.711,H-.259,z,.917,.199,1.914,0xb4c4d3,paint,0,0,-s*.477)
    strip(s*1.669,H-.367,z,.242,.059,1.691,cyan,2.1)
    halo(s*1.669,H-.432,z,1.068,2.241,cyan,hp,.77)
   }
   pipe(s*.998,3.249,.116,amber)
   pipe(s*.731,3.299,.114,tin)
  }
  for(let n=0;n<6;n++)rib((n-2.5)*2.258,iron)
  for(let j=-5;j<=5;j++){
   const z=j*1.027
   box(0,H-.148,z,1.19,.172,.949,iron)
   for(let n=-3;n<=3;n++)box(0,H-.237,z+n*.092,.813,.032,.048,ink)
  }
 }
 ;[market,tram,hospital,locks,hotel,shuttle][i]()
 const hemi=new T.HemisphereLight(i===4?0xffd7bd:0xc7e4ff,i===2?0x768986:0x765140,[.72,.69,.9,.77,.66,.74][i])
 set.add(hemi)
 const near=[0xffb476,0xffaf72,0xadf4f6,0xffac54,0xffb372,0xe3f5ff][i]
 const back=[0x65daf8,0x72daf9,0xf6cbc9,0x6ad8fc,0xb384e3,0x73affd][i]
 key(-.36,Math.min(H-.41,3.16),-1.77,near,[12,9,11,12,10,11][i],8)
 key(.61,Math.min(H-.43,3.27),2.54,near,[11,9,11,12,9,10][i],8)
 key(.61,2.19,-4.57,back,8)
 for(const s of pm){
  key(s*(W-.94),2.18,.16,i===4?amber:back,i===4?4:5.3,7.1)
 }
 let pieces=0
 for(const [m,rows] of groups){groupMesh(m,rows);pieces+=rows.length}
 parallax();pylons()
 for(const g of unit)g.dispose()
 groups.clear()
 const ready=Promise.all(loads)
 function step(t,drive=0){
  for(const change of ams)change(t,drive)
  for(let n=3;n<5;n++){
   const [light,p]=lamps[n]
   light.position.z=(n===4?1:-1)*Math.sin(t*(i===1||i===5?2:.51))*2.7
   light.intensity=p*(.834+.24*Math.sin(t*1.4+n)+.16*drive)
  }
 }
 function dispose(){
  set.removeFromParent();set.clear()
  for(const r of resources)r.dispose()
  resources.clear();ams.length=lamps.length=0
 }
 return {root,step,dispose,ready,pieces}
}
