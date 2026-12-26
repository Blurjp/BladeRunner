// Passage 07 / exchange telephone. Built in room metres. Fixed hardware
// shares a buffer per finish, the brass vane is an independent pivot.
function phone37(r){
 const room=r.room,root=new T.Group(),owned=new Set(),keep=v=>(owned.add(v),v)
 const X=-2.874,Y=1.517,Z=5.197
 root.position.set(X,Y,Z);root.name='Nightjar / laundry exchange';room.root.add(root)
 const tau=Math.PI*2,half=tau*.25,cos=Math.cos,sin=Math.sin,V=(...a)=>new T.Vector3(...a)
 let state=53290
 const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 function paper(w,h,paint){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  const p=c.getContext('2d');paint(p,w,h)
  const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 const texture=paper(512,512,(p,w,h)=>{
  p.fillStyle='#fff';p.fillRect(0,0,w,h)
  for(let i=0;i<11500;i++){
   p.fillStyle='rgba(31,14,8,'+(.01+rnd()*.14)+')'
   p.fillRect(rnd()*w,rnd()*h,rnd()*1.7+.33,rnd()*1.1+.33)
  }
  for(let j=0;j<100;j++){
   p.save();p.translate(w*rnd(),h*rnd());p.rotate(2.2*rnd())
   p.fillStyle='rgba(32,16,10,'+rnd()*.1+')';p.fillRect(0,0,.34+rnd(),13+66*rnd());p.restore()
  }
 })
 const mat=(name,props={},ctor=T.MeshStandardMaterial)=>{
  const m=keep(new ctor({vertexColors:true,...props}))
  m.name=name
  return m
 }
 const enamel=mat('Claret vitreous enamel',{map:texture,metalness:.205,roughness:.279,bumpMap:texture,bumpScale:.00018})
 const bronze=mat('Brass, hand worn',{map:texture,metalness:.675,roughness:.299,bumpMap:texture,bumpScale:.00025})
 const rubber=mat('Carbon black',{roughness:.41})
 const backlit=mat('Tungsten',{},T.MeshBasicMaterial)
 const glass=mat('Perspex',{opacity:.097,transparent:true,depthWrite:false,roughness:.1,metalness:.64})
 const cardStock=0xefd2a0,gold=0xe4a856,old=0x835432,black=0x130f13,claret=0x721720,red=0x991e21,cream=0xf9dfb4
 const scraps=[],source=g=>(scraps.push(g),g),cube=source(new T.BoxGeometry()),plane=source(new T.PlaneGeometry())
 const disk=source(new T.CylinderGeometry(.5,.5,1,40)),band=source(new T.TorusGeometry(.469,.031,6,48))
 const dome=source(new T.SphereGeometry(.5,18,12)),flare=source(new T.CylinderGeometry(.5,.284,1,40))
 const rounded=source(new T.BoxGeometry(1,1,1,5,5,5))
 const pt=V(),normal=V(),norm=new T.Matrix3(),col=new T.Color()
 const pos=rounded.attributes.position
 for(let i=0;i<pos.count;i++){
  pt.fromBufferAttribute(pos,i)
  for(const a of ['x','y','z'])pt[a]=Math.sign(pt[a])*(Math.abs(pt[a])>.4?.5:Math.abs(pt[a])>.2?.46:.375)
  normal.copy(pt).clampScalar(-.375,.375);pt.sub(normal).normalize()
  rounded.attributes.normal.setXYZ(i,...pt.toArray());pt.multiplyScalar(.125).add(normal);pos.setXYZ(i,...pt.toArray())
 }
 const stage=new T.Object3D(),bins=new Map()
 let space=new T.Matrix4()
 function within(x,y,z,rx,ry,rz,fn){
  const outer=space
  space=space.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
  fn();space=outer
 }
 function stamp(g,x,y,z,w,h,d,c,m=enamel,rx=0,ry=0,rz=0,gain=1,uv){
  if(!bins.has(m))bins.set(m,{p:[],n:[],u:[],c:[],i:[]})
  const v=bins.get(m),idx=v.p.length/3,A=g.attributes
  stage.position.set(x,y,z);stage.rotation.set(rx,ry,rz,'YXZ');stage.scale.set(w,h,d)
  stage.updateMatrix();stage.matrix.premultiply(space);norm.getNormalMatrix(stage.matrix)
  col.setHex(c).multiplyScalar(gain)
  for(let j=0;j<A.position.count;j++){
   pt.fromBufferAttribute(A.position,j).applyMatrix4(stage.matrix)
   normal.fromBufferAttribute(A.normal,j).applyNormalMatrix(norm)
   v.p.push(pt.x,pt.y,pt.z);v.n.push(normal.x,normal.y,normal.z);v.c.push(col.r,col.g,col.b)
   const a=A.uv.getX(j),b=A.uv.getY(j)
   if(uv)v.u.push(uv[0]+a*uv[2],uv[1]+b*uv[3])
   else v.u.push(a,b)
   if(!g.index)v.i.push(idx+j)
  }
  if(g.index)for(const j of g.index.array)v.i.push(idx+j)
 }
 const box=(...a)=>stamp(cube,...a),round=(...a)=>stamp(rounded,...a)
 const stop=source(new T.CylinderGeometry(.5,.5,1,9))
 const cap=(x,y,z,w,d,c,m)=>stamp(w<.013?stop:disk,x,y,z,w,d,w,c,m,half)
 const ring=(x,y,z,w,c,m=bronze)=>stamp(band,x,y,z,w,w,w,c,m)
 function pipe(points,rad,c,m,steps=26,sides=8){
  const line=new T.CatmullRomCurve3(points.map(p=>V(...p)))
  const g=source(new T.TubeGeometry(line,steps,rad,sides))
  stamp(g,0,0,0,1,1,1,c,m)
 }
 // The backboard and two rigid conduit pipes seat on the post room bulkhead.
 for(const x of [-.128,.128]){
  stamp(disk,x,.49,.033,.022,.73,.022,old,bronze)
  for(let j=0;j<4;j++)stamp(disk,x,.24+.15*j,.032,.03,.02,.03,gold,bronze)
 }
 round(.074,0,.012,.633,.49,.069,0x111d21,rubber)
 round(.074,0,.033,.611,.476,.057,0x344441,bronze)
 round(.074,0,.053,.598,.461,.036,0x1c2629,rubber)
 round(0,0,.083,.408,.44,.092,0x3e1018)
 round(0,0,.111,.398,.419,.109,old,bronze)
 round(0,0,.124,.393,.413,.111,claret)
 round(0,0,.147,.382,.405,.08,red)
 round(0,0,.172,.369,.391,.038,0x78161c)
 for(let s of [-1,1])for(let x of [-.167,.166]){
  const y=s*.169
  cap(x,y,.192,.011,.005,gold,bronze);box(x,y,.195,.008,.0015,.001,black,rubber,0,0,x*4+s)
 }
 // Shadow and a pair of polished hook switches behind the receiver.
 round(-.119,0,.194,.106,.331,.025,0x420d13)
 for(const y of [-.084,.085]){
  round(-.117,y,.222,.067,.026,.07,gold,bronze)
  for(let i of [-1,1])round(-.117+i*.033,y+.011,.251,.012,.04,.037,0xc29352,bronze)
 }
 // Moulded grip and angled acoustic bells. Red and dark rings step down
 // to perforated earpieces. A spiral cord leaves the lower strain relief.
 pipe([[-.117,-.136,.249],[-.117,-.105,.269],[-.117,-.066,.278],[-.117,.007,.281],
  [-.117,.082,.277],[-.117,.111,.265],[-.117,.136,.251]],.023,0x1d1516,enamel,36,14)
 for(const s of [-1,1]){
  within(-.117,s*.132,.251,s*.194,0,0,()=>{
   stamp(dome,0,0,.008,.089,.082,.075,0x211618)
   stamp(flare,0,0,-.009,.103,.058,.103,0x281d1f,enamel,-half)
   cap(0,0,-.04,.102,.017,black,rubber);ring(0,0,-.032,.104,gold)
   ring(0,0,-.046,.105,0x302728,rubber)
   cap(0,0,.041,.044,.005,old,bronze);ring(0,0,.044,.047,gold)
   cap(0,0,.045,.039,.003,0x18161a,rubber)
   for(let k=0;k<=2;k++){
    const total=1+6*k
    for(let i=0;i<total;i++){
     const a=tau*i/total
     cap(.0063*k*cos(a),.0063*k*sin(a),.047,.0042,.001,0x8b6a49,bronze)
     cap(.0063*k*cos(a),.0063*k*sin(a),.048,.003,.001,black,rubber)
    }
   }
  })
 }
 for(let i=0;i<5;i++)stamp(disk,-.117,-.172-.005*i,.256,.021-.001*i,.0042,.021-.001*i,i===0?gold:0x2c2423,i===0?bronze:rubber)
 const coil=[]
 for(let j=0;j<=220;j++){
  const t=j/220,a=t*tau*22,b=t*Math.PI
  coil.push([-.117-.104*t+.0074*sin(a)*sin(b),-.195-.168*sin(b)+.004*cos(a)*sin(b),.256-.151*t+.008*cos(a)*sin(b)])
 }
 pipe(coil,.0039,0x251a20,rubber,480,6)
 pipe([[-.221,-.195,.105],[-.231,-.116,.103],[-.202,-.061,.101]],.0042,black,rubber)
 // A single illuminated graphic atlas for the needle scale, central word
 // mark and the ten recessed finger stops. Unlit metal stays fully physical.
 const atlas=paper(1024,1024,p=>{
  p.fillStyle='#25191b';p.fillRect(0,0,1024,1024)
  p.textAlign='center';p.textBaseline='middle'
  const g=p.createLinearGradient(0,0,0,384)
  g.addColorStop(0,'#ce6c21');g.addColorStop(.2,'#ffca68');g.addColorStop(.75,'#ffeab4');g.addColorStop(1,'#c1773e')
  p.fillStyle=g;p.fillRect(0,0,1024,384)
  p.lineWidth=8
  for(let i=0;i<=40;i++){
   const a=(i-20)*.046,u=sin(a),v=-cos(a)
   p.strokeStyle=i>30?'#a82122':'#362622'
   p.beginPath();p.moveTo(512+u*533,599+v*533);p.lineTo(512+u*(i%5?502:468),599+v*(i%5?502:468));p.stroke()
   if(i%10===0){
    p.font='bold 41px monospace';p.fillStyle=p.strokeStyle
    p.fillText(['20','10','5','0','+3'][i/10],512+u*425,599+v*425)
   }
  }
  p.font='bold 49px serif';p.fillStyle='#503321';p.fillText('V U',512,265)
  for(let i=0;i<10;i++){
   const x=(i%5)*192,y=414+192*Math.floor(i/5)
   p.fillStyle='#ecc58f';p.fillRect(x,y,192,192)
   p.fillStyle='#25191b';p.font='bold 162px serif';p.fillText((i+1)%10,x+96,y+99)
  }
  p.fillStyle='#c9ede7';p.font='bold 93px monospace';p.fillText('NIGHTJAR   /   07',512,907,913)
 })
 const ink=mat('Printed dials',{map:atlas},T.MeshBasicMaterial)
 function dial(x,y,z,w,h,u,v,U,W,gain=1){
  stamp(plane,x,y,z,w,h,1,0xffffff,ink,0,0,0,gain,[u/1024,1-(v+W)/1024,U/1024,W/1024])
 }
 const mx=.058,my=.124
 round(mx,my,.199,.187,.092,.028,0x371518,rubber)
 round(mx,my,.206,.18,.086,.027,gold,bronze)
 round(mx,my,.216,.168,.073,.017,black,rubber)
 dial(mx,my,.225,.154,.059,0,0,1024,384,1.1)
 const needle=new T.Group();root.add(needle)
 needle.name='Moving coil / speech level';needle.position.set(mx,my-.029,.226)
 const vane=new T.Mesh(keep(new T.BoxGeometry(.0023,.049,.001)),keep(new T.MeshBasicMaterial({color:0x8f160e})))
 vane.position.y=.024;needle.add(vane)
 cap(mx,my-.028,.228,.012,.004,black,rubber)
 box(mx,my,.232,.156,.06,.002,0x9dddeb,glass)
 const dx=.058,dy=-.035
 cap(dx,dy,.196,.206,.024,0x42121b,rubber)
 cap(dx,dy,.212,.202,.024,gold,bronze)
 cap(dx,dy,.226,.192,.01,0x382125,bronze)
 ring(dx,dy,.231,.197,0xe0ac68)
 cap(dx,dy,.234,.176,.005,0xbb8249,bronze)
 for(let i=0;i<10;i++){
  const a=.246+i*.527,x=dx+.068*cos(a),y=dy+.068*sin(a)
  cap(x,y,.237,.033,.004,black,rubber)
  ring(x,y,.24,.032,cardStock)
  dial(x,y,.24,.019,.019,i%5*192+1,415+192*Math.floor(i/5),190,190,.85)
 }
 cap(dx,dy,.237,.091,.01,0x201819)
 ring(dx,dy,.241,.089,cream)
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  if(i*i+j*j>=13)continue
  cap(dx+.009*i,dy+.009*j,.244,.005,.004,0xb28a5e,bronze)
  cap(dx+.009*i,dy+.009*j,.2461,.003,.002,black,rubber)
 }
 round(.113,-.099,.252,.019,.062,.021,cream,bronze,0,0,.67)
 box(dx,-.161,.2,.177,.04,.016,old,bronze)
 dial(dx,-.161,.209,.172,.034,0,804,1024,214,.95)
 for(let i=0;i<7;i++)box(-.056,-.011+.011*i,.194,.006,.004,.006,black,rubber)
 // The witness slip is punched through, with two slightly different axes.
 const W=.162,H=.266,slug=.0092
 const holes=[[.042,.118],[.096,.109]]
 const sh=new T.Shape()
 sh.moveTo(0,0);sh.lineTo(W,0);sh.lineTo(W,H-.016);sh.lineTo(W-.016,H);sh.lineTo(0,H);sh.closePath()
 for(const [x,y] of holes){
  const h=new T.Path()
  h.absarc(x,y,slug,0,tau,true);sh.holes.push(h)
 }
 const ticket=paper(512,840,(p,w,h)=>{
  p.fillStyle='#e6c99a';p.fillRect(0,0,w,h)
  for(let i=0;i<12000;i++){
   p.fillStyle='rgba(95,46,18,'+rnd()*.22+')';p.fillRect(w*rnd(),h*rnd(),.33+2*rnd(),.23+3*rnd())
  }
  p.strokeStyle='#8a562a';p.lineWidth=3;p.strokeRect(23,24,464,772)
  p.fillStyle='#422624';p.textAlign='center';p.font='bold 66px serif';p.fillText('THE ORISON',256,113,424)
  p.font='bold 33px monospace';p.fillText('LAUNDRY   /   09',256,169)
  for(let i=0;i<=6;i++)p.fillRect(26,207+i*77,457,2)
  p.fillRect(219,207,2,462);p.fillRect(386,207,2,462)
  p.fillStyle='#a23d27';p.font='bold 62px monospace';p.fillText('OUT',120,269)
  p.fillStyle='#473127';p.font='bold 39px monospace';p.fillText('THU',304,267)
  p.font='bold 34px monospace';p.fillText('NIGHT',117,339)
  p.save();p.translate(307,602);p.rotate(-.139)
  p.strokeStyle='#9e3f29';p.strokeRect(-154,-43,307,86)
  p.font='bold 48px serif';p.fillStyle='#9e3f29';p.fillText('COPY',0,16);p.restore()
  for(const [x,y] of holes){
   p.strokeStyle='#8d422b';p.lineWidth=6;p.beginPath();p.arc(x/W*w,(1-y/H)*h,35,0,tau);p.stroke()
  }
 })
 const paperMat=mat('Laundry copy',{map:ticket,side:T.DoubleSide,roughness:.92,emissive:0x24190a,emissiveMap:ticket})
 round(.286,-.01,.095,.186,.335,.053,0x684734,bronze)
 round(.286,-.01,.114,.174,.314,.04,0x15191e,rubber)
 within(.218,-.149,.151,-.034,0,.074,()=>{
  stamp(source(new T.ShapeGeometry(sh,16)),0,0,0,1,1,1,0xffffff,paperMat,0,0,0,1,[0,0,1/W,1/H])
 })
 round(.286,-.142,.152,.194,.08,.071,old,bronze)
 round(.286,-.136,.18,.185,.057,.046,0x382f2b,rubber)
 for(let j=0;j<9;j++)box(.224+j*.015,-.138,.204,.009,.013,.004,j===4?gold:0xbf8150,bronze)
 box(.286,-.109,.176,.19,.006,.027,gold,bronze)
 round(.286,.153,.134,.186,.048,.044,old,bronze)
 round(.286,.153,.151,.159,.036,.029,black,rubber)
 for(let j=0;j<6;j++)box(.235+j*.02,.153,.167,.014,.015,.002,0x88e4de,backlit)
 const onAir=keep(new T.MeshBasicMaterial({color:0xff4626}))
 const bulb=new T.Mesh(keep(new T.SphereGeometry(.011,18,12)),onAir)
 bulb.position.set(.369,.153,.163);root.add(bulb)
 for(const [m,v] of bins){
  const g=keep(new T.BufferGeometry())
  for(const [name,key,n] of [['position','p',3],['normal','n',3],['uv','u',2],['color','c',3]])g.setAttribute(name,new T.Float32BufferAttribute(v[key],n))
  g.setIndex(v.i)
  const mesh=new T.Mesh(g,m);mesh.name='Exchange / '+m.name;mesh.receiveShadow=true
  root.add(mesh)
 }
 for(const g of scraps)g.dispose()
 scraps.length=0;bins.clear()
 let energy=0,dead=false,elapsed=0
 function step(dt){
  if(dead)return
  elapsed+=dt
  const voice=r.voice33,t=r.time,c=r.c
  const pulse=voice?Math.min(1,(voice.open||0)*1.14+.04*Math.sin(41*t)**2):0
  energy=T.MathUtils.damp(energy,pulse,pulse>energy?31:9,dt)
  needle.rotation.z=.823-1.67*energy
  onAir.color.setHex(0xff4021).multiplyScalar(.65+energy*4.85)
  if(room.eye34){
   room.eye34.position.set(X+.377,Y+.29,Z+.623)
   room.eye34.color.setHex(0xffdeb6);room.eye34.intensity=.77+.043*energy
  }
  r.eli.o.visible=r.eli.shadow.visible=false
  const lean=.014*Math.sin(t*.63),sway=.009*Math.cos(t*.82)
  c.position.copy(toWorld33(r,X+.292+lean,Y+.184+sway,Z+1.535-.063*Math.min(1,elapsed*.14)))
  const wide=Math.min(1,Math.max(.38,c.aspect/1.65))
  c.lookAt(toWorld33(r,X-.123*wide,Y-.097,Z+.215))
  c.fov=2*Math.atan(.279/Math.min(1,Math.max(.33,c.aspect/1.67)))*180/Math.PI
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent()
  for(const o of owned)o.dispose()
  owned.clear()
 }
 return {root,step,dispose}
}
