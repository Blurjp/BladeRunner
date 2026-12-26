// The upper rooms. All dimensions in metres, room origin at the floor centre.
// Standing points, props, sight lines and collision proxies share one coordinate space.
function suite32(i){
 const titles=['The Orison  /  Wedding suite','St. Alden  /  Voice clinic','Studio Nine  /  Mastering']
 if(!Number.isInteger(i)||!titles[i])throw RangeError('Unknown suite')
 const root=new T.Group();root.name=titles[i]
 const H=i===0,A=i===1,S=i===2,pi=Math.PI,hp=pi/2,TAU=pi*2
 const walls=[],spots=[],updates=[],owned=[],own=o=>(owned.push(o),o)
 let seed=104729+791*i
 function rnd(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 const iron=0x31353a,ebony=0x151c24,bronze=0xb67f4d,alloy=0xa5b5c2,paper=0xf4e4c9
 const trim=[0xeeb571,0x619e9b,0xa0724d][i],key=[0xffbe72,0x7defff,0xff8a54][i]
 const rim=[0x7ee1ff,0xffcb91,0x83cfff][i],panel=[0x623238,0x5b797c,0x433a42][i]
 const base=[0x231a22,0x173a45,0x25242a][i],oak=H?0x81442f:0x62382b
 const mat=(name,opts,ctor=T.MeshStandardMaterial)=>{
  const m=own(new ctor({vertexColors:true,...opts}));m.name=name;return m
 }
 function canvas(w,h,fn){
  const el=document.createElement('canvas');el.width=w;el.height=h
  fn(el.getContext('2d'),w,h)
  const m=own(new T.CanvasTexture(el));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
 }
 const grain=canvas(256,256,(p,w,h)=>{
  p.fillStyle='#f7f5f2';p.fillRect(0,0,w,h)
  for(let n=0;n<800;n++){
   p.fillStyle='rgba(70,48,38,'+(.04+rnd()*.12)+')'
   p.fillRect(rnd()*w,rnd()*h,.4+rnd(),4+rnd()*190)
  }
 })
 const fabric=canvas(128,128,(p,w,h)=>{
  const d=p.createImageData(w,h)
  for(let n=0;n<w*h;n++){
   let t=192+36*rnd()+15*(n%2)+12*((n>>7)%2)
   d.data.set([t,t,t,255],n*4)
  }
  p.putImageData(d,0,0)
 })
 fabric.wrapS=fabric.wrapT=T.RepeatWrapping
 const pool=canvas(128,128,(p,w,h)=>{
  const c=p.createRadialGradient(64,64,0,64,64,64)
  for(const [u,a] of [[0,.93],[.35,.61],[.67,.19],[1,0]])c.addColorStop(u,'rgba(255,255,255,'+a+')')
  p.fillStyle=c;p.fillRect(0,0,w,h)
 })
 let atlas
 const signs=canvas(2048,1024,p=>{atlas=p;p.fillStyle='#0d171e';p.fillRect(0,0,2048,1024)})
 let signN=0
 const coat=mat('Satin enamel',{roughness:.43,metalness:.11})
 const soft=mat('Woven wool',{map:fabric,bumpMap:fabric,bumpScale:.004,roughness:.9})
 const wood=mat('Lacquered veneer',{metalness:.075,map:grain,roughness:.32,bumpMap:grain,bumpScale:.002})
 const metal=mat('Brushed alloy',{metalness:.71,roughness:.3})
 const tile=mat('Polished terrazzo',{roughness:.21,metalness:.24})
 const glass=mat('Smoked glass',{metalness:.28,roughness:.13,opacity:.195,transparent:true,depthWrite:false,side:T.DoubleSide})
 const light=mat('Lamps',{},T.MeshBasicMaterial)
 const type=mat('Letterpress',{map:signs},T.MeshBasicMaterial)
 const smear=mat('Bounce',{map:pool,depthWrite:false,transparent:true,blending:T.AdditiveBlending},T.MeshBasicMaterial)
 const shadow=mat('Contact',{map:pool,depthWrite:false,opacity:.83,transparent:true},T.MeshBasicMaterial)
 const volume=mat('Window shafts',{map:pool,opacity:.18,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending},T.MeshBasicMaterial)
 const litAir=mat('Live indicator',{},T.MeshBasicMaterial)
 const liveType=mat('Lamp legend',{map:signs},T.MeshBasicMaterial)
 const shape=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,20),new T.SphereGeometry(.5,16,10),new T.TorusGeometry(.46,.04,8,36),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,3,3,3),new T.CylinderGeometry(.34,.5,1,24),new T.CylinderGeometry(.5,.16,1,24)]
 {
  const {position:p,normal:n}=shape[5].attributes,v=new T.Vector3(),b=new T.Vector3()
  for(let k=0;k<p.count;k++){
   v.fromBufferAttribute(p,k)
   for(const a of ['x','y','z'])v[a]=Math.sign(v[a])*(Math.abs(v[a])>.42?.5:.39)
   b.copy(v).clampScalar(-.39,.39);v.sub(b).normalize()
   n.setXYZ(k,v.x,v.y,v.z);b.addScaledVector(v,.11);p.setXYZ(k,b.x,b.y,b.z)
  }
 }
 const ob=new T.Object3D(),c=new T.Color(),pt=new T.Vector3(),norm=new T.Matrix3(),bins=new Map()
 let target=root,section='Envelope',transform=new T.Matrix4()
 function local(x,y,z,ry,fn,rx=0){
  const p=transform
  transform=p.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')).setPosition(x,y,z))
  fn();transform=p
 }
 function moving(name,x,y,z,fn,update){
  const q=new T.Group(),t=target,m=transform
  q.name=name;q.position.set(x,y,z).applyMatrix4(m);q.quaternion.setFromRotationMatrix(m)
  t.add(q);target=q;transform=new T.Matrix4();fn();transform=m;target=t
  updates.push((...args)=>update(q,...args))
 }
 function part(k,x,y,z,w,h,d,col,m=coat,rx=0,ry=0,rz=0,gain=1,rect=null){
  const g=shape[k],at=g.attributes
  ob.position.set(x,y,z);ob.rotation.set(rx,ry,rz,'YXZ');ob.scale.set(w,h,d);ob.updateMatrix()
  ob.matrix.premultiply(transform);norm.getNormalMatrix(ob.matrix)
  const tag=target.id+' / '+section+' / '+m.name
  if(!bins.has(tag))bins.set(tag,{m,section,target,P:[],N:[],C:[],U:[],I:[]})
  const {P,N,C,U,I}=bins.get(tag),j=P.length/3
  c.setHex(col).multiplyScalar(gain)
  for(let a=0;a<at.position.count;a++){
   pt.fromBufferAttribute(at.position,a).applyMatrix4(ob.matrix);P.push(pt.x,pt.y,pt.z)
   pt.fromBufferAttribute(at.normal,a).applyNormalMatrix(norm);N.push(pt.x,pt.y,pt.z)
   C.push(c.r,c.g,c.b)
   const u=at.uv.getX(a),v=at.uv.getY(a)
   if(rect)U.push(rect[0]+u*rect[2],rect[1]+v*rect[3])
   else U.push(u,v)
  }
  for(const a of g.index.array)I.push(j+a)
 }
 const box=(...v)=>part(0,...v),cyl=(...v)=>part(1,...v),oval=(...v)=>part(2,...v)
 const ring=(...v)=>part(3,...v),round=(...v)=>part(5,...v),cone=(...v)=>part(6,...v)
 const led=(x,y,z,w,h,d,col=key,g=3,ry=0)=>box(x,y,z,w,h,d,col,light,0,ry,0,g)
 function label(x,y,z,w,h,text,col='#f6d59c',ry=0,rx=0,bg='#102027'){
  const id=signN++,px=id%4*512,py=(id>>2)*128
  if(id>=32)throw Error('Label atlas full')
  const p=atlas
  p.save();p.translate(px,py);p.fillStyle=bg;p.fillRect(0,0,512,128)
  p.fillStyle=col;p.font='bold 72px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(text,256,67,466);p.restore()
  part(4,x,y,z,w,h,1,0xffffff,text==='ON AIR'?liveType:type,rx,ry,0,1,[(px+5)/2048,1-(py+123)/1024,502/2048,118/1024])
 }
 function block(x,z,w,d){walls.push([x,z,w/2,d/2])}
 function clue(x,z,y){spots.push({x,z:z+1.5,lookX:x,lookY:y,lookZ:z})}
 function floor(x,z,w,d,col=0x000000,pow=1,y=.01){
  part(4,x,y,z,w,d,1,col,col?smear:shadow,-hp,0,0,pow)
 }
 function lamp(x,y,z,color,power,reach,focus=-1){
  const l=new T.PointLight(color,power,reach,2);l.position.set(x,y,z).applyMatrix4(transform);root.add(l)
  l.name=titles[i]+' / Practical '+focus
  updates.push((t,f)=>l.intensity=power*(1+.022*Math.sin(t*2.1+x)+(focus!==-1&&focus===f?.62:0)))
 }
 function table(x,z,w,d,y=1.0,col=oak){
  block(x,z,w,d)
  floor(x,z,w*1.72,d*2.1)
  box(x,y-.054,z,w,.108,d,col,A?coat:wood)
  box(x,y-.144,z,w-.11,.088,d-.08,ebony)
  for(let t of [-1,1]){
   for(let u of [-1,1])cyl(x+t*(w*.5-.12),y*.48,z+u*(d*.5-.1),.06,y*.96,.06,trim,metal)
   box(x+t*(w*.5-.12),.114,z,.054,.035,d-.16,trim,metal)
  }
 }
 function monitor(x,y,z,w,h,text,col){
  box(x,y,z,w,.95*h,.074,ebony)
  label(x,y,z+.039,w-.044,h*.75,text,col)
  led(x-.34*w,y-.43*h,z+.039,w*.2,.009,.009,rim)
 }
 // Perimeter. Window mullions line up with seams in the terrazzo.
 box(0,-.12,0,16.3,.208,14.3,ebony)
 for(let j=0;j<8;j++)for(let k=0;k<7;k++){
  const x=-7+2*j,z=-6+2*k
  box(x,-.026,z,1.99,.052,1.99,A?((j+k)%2?0x688185:0x5d747c):S?0x4b3330:0x41323a,S?wood:tile)
 }
 box(0,4.47,0,16.3,.14,14.3,base)
 for(let j=0;j<8;j++){
  const x=-7+j*2
  for(let z of [-3.3,3.3])box(x,4.352,z,1.925,.093,6.36,panel,soft)
  box(x,4.285,0,.23,.08,13.95,base,metal)
  led(x,4.236,-3.3,.055,.016,6.34,j%3?key:rim,2.35)
  led(x,4.236,3.3,.055,.016,6.34,j%3?key:rim,2.35)
 }
 box(0,2.2,7.077,16.3,4.4,.154,base)
 box(8.077,2.2,0,.154,4.4,14.1,base)
 for(let j=0;j<14;j++){
  const z=j-6.5
  box(7.965,2.2,z,.07,4.08,.96,panel,S?soft:wood)
  box(7.908,2.15,z,.045,4.2,.022,trim,metal)
 }
 for(let x of [-7,-5,-3,3,5,7]){
  box(x,2.18,6.958,1.966,4.27,.084,panel,wood)
  for(let d of [-1,1])box(x+.893*d,2.1,6.898,.024,3.9,.024,trim,metal)
 }
 for(let y of [.22,3.88]){
  box(0,y,6.84,15.99,.18,.146,ebony)
  led(0,y,6.758,15.99,.034,.019,key,1.37)
  box(7.854,y,0,.108,.182,13.82,iron)
  led(7.791,y,0,.01,.044,13.82,key,1.2)
 }
 function glazing(w,n){
  for(let y of [.252,4.08]){
   box(0,y,0,w,.51,.25,base)
   led(0,y,.13,w,.039,.015,rim,1.82)
  }
  box(0,2.165,-.032,w,3.33,.014,0x6e9eae,glass)
  for(let j=0;j<=n;j++){
   const x=-w*.5+j*w/n
   box(x,2.11,.052,.105,3.75,.235,ebony,metal)
   box(x,2.11,.174,.03,3.75,.013,trim,metal)
   if(j===0||j===n)continue
   box(x-.044,1.19,.108,.021,.76,.17,alloy,metal)
   led(x+.047,3.17,.171,.01,.84,.025,rim,1)
  }
  box(0,1.05,.127,w,.063,.092,trim,metal)
  box(0,.98,.13,w,.011,.011,alloy)
  for(let j=0;j<4;j++)box(0,3.71-j*.156,.043,w,.038,.225,ebony,metal,-.36)
 }
 local(0,0,-6.99,0,()=>glazing(16,8))
 local(-7.99,0,0,hp,()=>glazing(14,7))
 for(let j=0;j<6;j++){
  const x=-6.72+j*1.93
  part(4,x,1.87,-4.01,1.91,7,1,rim,volume,1.05,-.2,0,.38)
  floor(x-.91,-1.6,.82,7.5,rim,.23,.018)
  floor(-6,j*1.92-4.93,4.64,.31,key,.28,.017)
 }
 // The lift is closed behind the player.
 for(const q of [-1,1]){
  box(.62*q,1.61,6.87,1.228,3.19,.079,0x526067,metal)
  box(1.31*q,1.66,6.855,.16,3.32,.18,trim,metal)
  led(1.198*q,1.635,6.822,.022,3.198,.01,key)
 }
 box(0,3.41,6.855,2.83,.42,.18,ebony)
 label(0,3.4,6.748,1.51,.295,'LOBBY   /   ↓','#ffdeb1',pi)
 led(-1.5,1.264,6.829,.168,.22,.05,rim)
 floor(0,5.68,3.8,3,key,.11)
 // The partition has two seated-height glazed bays and a clear passage.
 block(2.2,-2.75,.36,8.5);block(2.2,5.625,.36,2.75)
 box(2.2,2.2,5.625,.302,4.4,2.75,panel,S?soft:wood)
 for(let [y,h] of [[.44,.88],[3.91,.98]])box(2.2,y,-2.75,.285,h,8.5,base)
 box(2.2,2.13,-2.75,.046,2.6,8.45,0x6fa0a7,glass)
 for(let z of [-6.9,-4.84,-2.78,-.72,1.405,4.34,6.87]){
  box(2.2,2.2,z,.36,4.4,.154,trim,metal)
  if(z===1.405||z===4.34)for(let q of [-1,1])led(2.2+.187*q,2.05,z,.022,3.66,.045,rim,2)
 }
 box(2.2,3.79,2.875,.36,1.22,2.75,base)
 for(let q of [-1,1]){
  label(2.2+.19*q,3.53,2.875,2.32,.45,
   q===1?['SUITE','THERAPY','MIX ROOM'][i]:['DRESSING','INTAKE','STAGE B'][i],'#f5dfc1',q*hp)
 }
 for(let j=0;j<(S?3:1);j++)box(2.2,1.22+j*.08,-2.74,.067,.024,8.43,trim,metal)
 led(2.2,3.165,2.875,.31,.021,2.75,rim,2.8)
 lamp(2.17,2.97,2.87,rim,15,6)
 lamp(-4.3,3.71,-4.48,rim,23,8.85)
 lamp(-2,3.58,4.71,key,16,8)
 floor(2.22,2.875,5.4,2.66,rim,.27)
 floor(-3.4,-4.55,7.05,4.95,rim,.17)
 function cover(x,z,w,d,col){
  box(x,.009,z,w,.018,d,col,soft)
  for(const q of [-1,1])for(let t of [.11,.17]){
   box(x+q*(w/2-t),.02,z,.019,.005,d-2*t,trim,soft)
   box(x,.02,z+q*(d/2-t),w-2*t,.005,.019,trim,soft)
  }
 }
 function plant(x,z,h){
  block(x,z,1,1);floor(x,z,1.67,1.59)
  cyl(x,.31,z,.66,.62,.66,base);cyl(x,.604,z,.681,.05,.681,trim,metal)
  for(let j=0;j<17;j++){
   const theta=TAU*j/17,sz=h*(.36+.56*rnd()),theta2=.13+rnd()*.42
   oval(x+.12*Math.sin(theta),.53+sz/2,z+.12*Math.cos(theta),.08+sz*.062,sz,.048,j%2?0x357469:0x4d8873,coat,theta2,theta)
  }
 }
 function pendant(x,z,y,col){
  cyl(x,(4.28+y)/2,z,.026,4.28-y,.026,trim,metal)
  cyl(x,y,z,.29,.164,.29,base,metal)
  cyl(x,y-.103,z,.42,.08,.42,trim,metal)
  oval(x,y-.305,z,.5,.47,.5,col,light,0,0,0,2.51)
  floor(x,z,2.76,3.62,col,.2,.028)
 }
 function drawers(x,z,w,n){
  box(x,.49,z,w,.98,.87,panel,wood)
  block(x,z,w,.87);floor(x,z,w*1.8,1.88)
  for(let j=0;j<n;j++){
   box(x,(j+.5)*.92/n+.05,z+.445,w-.087,.864/n,.035,base,coat)
   box(x,(j+.5)*.92/n+.084,z+.5,.31,.044,.086,trim,metal)
  }
 }
 function reel(x,y,z,r,speed){
  moving('Take-up spool',x,y,z,()=>{
   cyl(0,0,-.02,2*r,.04,r*2,iron,metal,hp)
   cyl(0,0,.013,1.84*r,.043,1.84*r,ebony,coat,hp)
   ring(0,0,.041,2*r,2*r,r,alloy,metal)
   for(let j=0;j<3;j++)box(0,0,.043,r*1.94,.094*r,.013,alloy,metal,0,0,pi*j/3)
   cyl(0,0,.055,r*.42,.052,r*.42,trim,metal,hp)
   box(0,0,.084,.02,r*.38,.009,iron)
  },(o,t)=>o.rotation.z=t*speed)
 }
 if(H){
  section='Wedding suite'
  cover(-3,-1.02,7.79,9.67,0x8c3144)
  // A high velvet headboard with pleating, two pillows and one unmade place.
  block(-3.83,-4.17,3.45,3.85)
  floor(-3.83,-4.16,5.6,5.8,0,1,.031)
  round(-3.83,.222,-4.17,3.4,.43,3.68,oak,wood)
  round(-3.83,.591,-4.15,3.36,.411,3.45,paper,soft)
  box(-3.83,1.33,-5.98,3.42,2.65,.21,trim,metal)
  for(let j=0;j<13;j++)round(-5.35+j*.254,1.345,-5.834,.242,2.53,.14,0x7c293c,soft)
  for(const q of [-1,1]){
   round(-3.83+q*.714,.992,-5.24,1.23,.34,.855,paper,soft,.31,q*.13)
   round(-3.83+q*.69,.882,-4.93,1.15,.26,.73,0xdbb49b,soft,.15,q*.21)
   pendant(-3.83+q*2.37,-4.95,2.26,key)
   drawers(-3.83+q*2.33,-5.08,1.14,2)
  }
  round(-3.8,.805,-3.92,3.43,.218,2.26,0xd8b4a0,soft)
  round(-3.88,.543,-2.658,3.32,.93,.27,0x87293b,soft,-.08)
  for(let n=0;n<19;n++)oval(-5.47+.177*n,.925,-3.184,.263,.094,.931,0x9e3a4a,soft,.098,.04*rnd())
  for(let x of [-7.23,-.99,1,3.21,7.12]){
   for(let j=0;j<12;j++)cyl(x+(j-6)*.081,2.16,-6.344-.072*Math.sin(j*2.1),.131,4.134,.18,j%2?0x852d36:0x532132,soft)
   block(x,-6.344,1.15,.51)
  }
  plant(-6.923,-2.86,2.29);plant(6.89,5.633,2.26)
  // Table laid for two. Only the first flute has a lipstick mark.
  section='Wedding breakfast'
  const x=-5.9,z=.55
  clue(x,z,1.18);block(x,z,1.85,1.85)
  floor(x,z,3.61,3.61,0,1,.031)
  cyl(x,.12,z,.93,.18,.93,bronze,metal)
  cone(x,.5,z,.331,.8,.331,trim,metal)
  cyl(x,.88,z,1.81,.113,1.81,oak,wood)
  cone(x,.777,z,1.86,.322,1.86,paper,soft)
  cyl(x,.959,z,1.68,.088,1.68,paper)
  for(const q of [-1,1]){
   const u=x+q*.14
   cyl(u,1.019,z,.142,.015,.142,trim,metal)
   cyl(u,1.092,z,.019,.154,.019,paper,metal)
   part(7,u,1.242,z,.122,.188,.122,0xb1efff,glass)
   part(7,u,1.218,z,.107,.12,.107,0xffaa3f,light,0,0,0,.73)
   ring(u,1.338,z,.122,.122,.079,q>0?paper:0xee758a,metal,hp)
   box(u-.036,1.267,z+.034,.006,.126,.008,0xffedc7,light,0,0,0,1.71)
   cyl(x+q*.56,1.016,z,.397,.021,.397,trim,metal)
   cyl(x+q*.56,1.034,z,.365,.022,.365,paper)
   box(x+q*.546,1.062,z,.123,.034,.226,0x87314e,soft,0,q*.42)
   for(let j=0;j<3;j++)box(x+q*(.338-.036*j),1.024,z,.02,.024,.24,alloy,metal)
  }
  cyl(x,1.209,z-.476,.122,.396,.122,0x22605c)
  cyl(x,1.47,z-.476,.054,.169,.054,trim,metal)
  cyl(x,1.181,z-.476,.124,.137,.124,paper)
  oval(x+.254,1.107,z-.38,.185,.224,.185,trim,metal)
  for(let j=0;j<13;j++){
   const dx=rnd()*.31-.15,dz=rnd()*.248-.122
   cyl(x+.254+dx/2,1.286,z-.38+dz/2,.009,.32,.009,0x20744a,coat,dz*2.9,0,-dx*2.9)
   oval(x+.254+dx,1.428+rnd()*.088,z-.38+dz,.112,.117,.107,j%2?paper:0xb42149,soft)
  }
  pendant(x,z,3.03,key);lamp(x+.08,2.541,z+.32,key,11,4.9,0)
  // Dressing mirror and room key.
  section='Dressing room'
  clue(5.1,-4.3,1.16)
  table(5.1,-4.37,3.96,1.09,1.03)
  cover(5.14,.68,4.6,7.67,0x883243)
  round(5.1,2.21,-4.857,2.42,2.24,.19,trim,metal)
  round(5.1,2.21,-4.748,2.288,2.096,.045,0x578592,metal)
  for(const q of [-1,1])for(let j=0;j<8;j++){
   oval(5.1+q*1.061,1.33+j*.244,-4.671,.107,.107,.107,0xffdb9e,light,0,0,0,3.83)
  }
  lamp(5.2,2.31,-3.94,key,11,6.6,1)
  for(let j=0;j<9;j++){
   const u=j<5?3.47+j*.204:5.023+j*.183,h=.08+rnd()*.183
   cyl(u,1.033+h/2,-4.539,.102,h,.102,j%2?0x98284f:0xcb9c73)
   cyl(u,1.056+h,-4.539,.079,.048,.079,trim,metal)
  }
  round(5.1,1.08,-4.31,.933,.089,.68,0x621833,soft)
  local(5.1,1.14,-4.31,-.33,()=>{
   ring(-.186,.01,0,.208,.208,.36,0xffc55d,metal,hp)
   box(.087,.01,0,.356,.039,.044,0xffc86d,metal)
   for(let j=0;j<3;j++)box(.132+j*.058,.012,.04,.033,.038,.113-j*.016,0xffca68,metal)
  })
  label(5.1,1.29,-4.683,.716,.146,'ORISON','#efbc73')
  // Portable recorder on its own stand.
  section='Rehearsal tape'
  clue(-1.12,-3,1.281);table(-1.12,-3.13,1.259,.813,.899)
  round(-1.12,1.267,-3.118,1.02,.71,.268,0x4b2926,wood)
  box(-1.12,1.265,-2.978,.94,.608,.052,0x41403a,metal)
  for(let j of [-1,1]){
   reel(-1.12+j*.219,1.368,-2.928,.188,j*1.21)
   cyl(-1.12+j*.33,1.054,-2.911,.111,.073,.111,bronze,metal,hp)
  }
  for(let j=0;j<7;j++)box(-1.335+j*.071,1.067,-2.917,.058,.105,.061,j?paper:0xc82442)
  led(-1.458,1.159,-2.939,.086,.016,.024,0xff2e38)
  lamp(-.716,2.32,-2.47,rim,9.7,5.9,2)
 }
 function scope(x,y,z,w,h,text,ink,hue,pattern){
  round(x,y,z,w,h,.121,iron)
  box(x,y,z+.062,w-.067,h-.061,.02,0x07121b)
  for(let j=0;j<32;j++){
   let v=Math.max(.024,Math.abs(Math.sin((j+1)*1.3+pattern)*Math.cos(j*.26+pattern))**2)
   led(x+w*(j-15.5)/36,y-.089*h,z+.076,w/54,v*h*.488+.019,.009,hue,1.23)
  }
  label(x,y+h*.315,z+.076,w*.787,h*.209,text,ink)
  for(let j=0;j<5;j++)box(x-w*.342+j*.042,y-h*.455,z+.072,.034,.013,.015,paper)
 }
 if(A){
  section='Therapy'
  // Adjustable examination recliner beside the acoustic test rig.
  block(-3.25,2.71,1.79,3.45);floor(-3.25,2.71,3.91,5.16)
  local(-3.25,0,2.71,0,()=>{
   round(0,.17,0,1.21,.28,1.53,0x9dbbc0)
   cyl(0,.475,0,.49,.54,.49,alloy,metal)
   round(0,.685,0,1.215,.28,1.191,0xc5dcdf)
   round(0,.854,0,1.06,.187,1.064,trim,soft)
   for(const q of [-1,1]){
    round(0,.953-q*.296,q*.885,1.122,.23,1.22,0xc5dcdf,coat,.45)
    round(0,1.103-q*.296,q*.94,1.086,.136,1.112,trim,soft,.45)
    cyl(.57*q,.98,-.12,.105,.51,.107,alloy,metal)
    round(.57*q,1.24,.016,.24,.121,.926,0xe0ebdb)
    for(let j=0;j<4;j++)box(.57*q,1.313,j*.06+.172,.103,.03,.043,j===0?0xd74432:base)
   }
   round(0,1.646,-1.258,.71,.189,.472,paper,soft,.451)
   cyl(.746,1.747,-1.123,.056,3.4,.056,alloy,metal)
   box(.106,3.367,-1.123,1.413,.068,.078,trim,metal)
   cyl(-.427,3.111,-1.123,.063,.493,.069,iron,metal)
   cone(-.427,2.871,-1.123,1.035,.303,1.035,alloy)
   for(let j=0;j<7;j++){
    const f=j*TAU/7
    cyl(-.427+.302*Math.sin(f),2.691,-1.123+.302*Math.cos(f),.164,.092,.164,0x9be8ff,light,0,0,0,2)
   }
  })
  for(let k=0;k<4;k++){
   const x=-4.92+k*.964
   block(x,-5.89,.91,.972);floor(x,-5.866,1.93,1.991)
   box(x,1.494,-5.89,.931,2.988,.87,base)
   box(x,1.505,-5.43,.836,2.795,.04,0xa6c0bd)
   for(let j=0;j<12;j++)box(x,2.148+.041*j,-5.399,.62,.015,.031,ebony)
   led(x,1.963,-5.398,.606,.023,.024,jade(k),1.425)
   box(x+.303,1.582,-5.377,.037,.413,.087,iron,metal)
   label(x-.048,1.818,-5.4,.48,.119,'S  /  0'+(k+3),'#dcecea')
  }
  function jade(k){return k===1?0xff6136:0x8fffea}
  // Cabinet of individually tuned phonation rings and a resin mannequin.
  section='Phonation'
  clue(-5.1,-3,1.553);block(-5.1,-3,2.26,1.71)
  floor(-5.1,-3,3.7,3.01);floor(-5.1,-3,4,3.91,key,.43,.021)
  local(-5.1,0,-3,0,()=>{
   round(0,.434,0,2.12,.811,1.414,base)
   round(0,.856,0,2.192,.084,1.484,0xbeccce)
   led(0,.717,.699,1.979,.027,.049,key)
   label(0,.473,.712,1.043,.264,'MODEL  04','#9dfdff')
   cyl(0,.919,0,.859,.081,.859,iron,metal)
   cyl(0,.972,0,.705,.044,.705,key,light,0,0,0,2.681)
   cone(0,1.211,0,.647,.422,.563,paper)
   oval(0,1.353,0,.803,.216,.373,0xdce3e5)
   cyl(0,1.593,0,.247,.54,.248,0xc7dfdf)
   oval(0,1.987,-.017,.464,.539,.438,0x9fbec9,glass)
   round(0,1.875,.084,.32,.193,.27,0xcadbd6)
   // Ceramic half-shells, amber contacts, spine and transducer.
   for(let j=0;j<5;j++){
    const y=1.413+j*.068,w=.399-.019*j
    ring(0,y,0,w,w,.689,j%2===0?0x24bbff:0x244f79,j%2?metal:light,hp,0,0,j%2?1:2.18)
   }
   for(let q of [-1,1]){
    box(q*.17,1.535,0,.067,.31,.096,alloy,metal)
    for(let j=0;j<5;j++)box(q*.145,1.444+j*.049,.107,.037,.027,.058,bronze,metal)
   }
   round(0,1.541,.193,.139,.215,.053,0x176eb2,metal)
   cyl(0,1.557,.226,.092,.042,.092,key,light,hp,0,0,2.63)
   cyl(0,1.574,0,1.03,1.164,1.03,0xb2ecff,glass)
   ring(0,2.161,0,1.035,1.035,.53,iron,metal,hp)
   lamp(.04,1.49,.62,0x1264ff,1.695,3,0)
   for(let j of [-1,1]){
    cyl(j*.863,1.739,-.466,.051,1.775,.051,alloy,metal)
    led(j*.863,1.736,-.43,.03,1.619,.043,key)
   }
   monitor(0,2.536,-.496,1.75,.347,'VOICE  /  04','#a0fcff')
  })
  // Spirometry apparatus with a moving pleated bellows, oxygen and mask.
  section='Breath'
  clue(-.3,-.4,1.441);table(-.3,-.467,2.513,1.151,.939,0xcce4de)
  local(-.3,0,-.4,0,()=>{
   scope(.03,2.17,-.476,1.69,.891,'EXHALE','#bdeadb',key,1)
   for(let q of [-1,1])box(q*.686,1.399,-.47,.037,.96,.042,alloy,metal)
   round(.03,1.018,.047,1.884,.151,.749,base)
   for(let n=0;n<2;n++){
    const x=-.717+.422*n
    moving('Pleated bellows',x,1.095,.012,()=>{
     for(let j=0;j<10;j++){
      cyl(0,.024+j*.047,0,.378-.019*(j%2),.032,.374-.019*(j%2),j%2?0x579da1:0xb7e3eb)
      cyl(0,.04+j*.047,0,.301,.028,.301,base)
     }
     cyl(0,.513,0,.383,.05,.383,alloy,metal)
    },(o,t)=>o.scale.y=.849+.112*Math.sin(t*1.241+n*.193))
   }
   box(.36,1.347,.037,.39,.521,.436,0xcde2d9)
   cyl(.36,1.386,.257,.311,.039,.311,alloy,metal,hp)
   cyl(.36,1.386,.286,.254,.038,.254,paper,coat,hp)
   moving('Peak flow',.36,1.386,.312,()=>{
    box(0,.047,0,.009,.139,.011,0xdb4239)
   },(o,t)=>o.rotation.z=.611*Math.sin(t*1.241))
   cyl(.812,1.344,-.027,.037,.588,.037,alloy,metal)
   oval(.812,1.55,.084,.275,.373,.257,0xb7dfdf,glass)
   ring(.812,1.58,.057,.276,.37,.358,trim,metal)
   cyl(.812,1.479,.213,.101,.113,.101,alloy,metal,hp)
   lamp(.13,2.85,.516,key,9.821,5.1,1)
  })
  plant(6.921,5.81,2.268)
  // Paper intake desk. A second page under the form is visibly torn away.
  section='Intake'
  clue(5,-4.3,1.102);table(5,-4.41,3.92,1.446,1.016,0xb6cbca)
  local(5,0,-4.3,0,()=>{
   scope(-1.233,1.654,-.526,1.05,.806,'INTAKE','#b9e7dc',0xffb994,.23)
   box(-1.233,1.288,-.528,.126,.552,.127,iron,metal)
   for(let j=0;j<3;j++)box(.916+j*.24,1.296,-.434,.22,.551,.341,j===1?0x9b4938:0x427978)
   for(let j=0;j<14;j++)box(1.346,1.025+j*.007,.178,.487,.007,.347,paper,coat,0,.083*Math.sin(j*3))
   local(0,1.099,.019,-.205,()=>{
    box(0,0,0,.517,.043,.699,base)
    box(0,.029,0,.483,.021,.654,paper)
    label(0,.041,-.235,.38,.084,'CONSENT','#182d35',0,-hp,'#f5e7cb')
    for(let j=0;j<11;j++)box(0,.041,-.136+j*.025,.388-.11*(j%3),.003,.006,0x273941)
    box(-.027,.041,.247,.304,.003,.009,0x23393a)
    box(0,.068,-.314,.223,.061,.074,iron,metal)
    box(.169,.044,.189,.092,.009,.041,0xc03631)
   },.173)
   cyl(.435,1.055,.107,.024,.404,.024,0x174e7c,metal,1.566,.362)
   pendant(-.06,-.15,3.14,rim);lamp(.23,2.366,.416,rim,9.372,6.08,2)
  })
  for(let j=0;j<3;j++)drawers(3.81+j*1.27,-6.046,1.243,5)
 }
 if(S){
  // The console sits between two floor-standing nearfield cabinets.
  section='Master desk'
  cover(-2.82,-1.54,8.42,7.127,0x47283c)
  clue(-3,-3,1.171);table(-3,-3.195,4.084,1.533,.83)
  for(let q of [-1,1]){
   const x=-3+q*3.146
   block(x,-4.503,1.069,1.052);floor(x,-4.503,2.242,2.431,0,1,.041)
   local(x,0,-4.503,-q*.346,()=>{
    box(0,1.421,0,.983,2.809,.833,oak,wood)
    box(0,1.421,.409,.886,2.689,.085,ebony)
    for(let j=0;j<3;j++){
     const y=.573+j*.844,r=j<2?.341:.259
     ring(0,y,.465,r*2,r*2,.675,j===2?trim:iron,metal)
     cyl(0,y,.475,r*1.759,.029,r*1.759,0x644b3d,soft,hp)
     oval(0,y,.486,r*.643,r*.643,.12,iron)
    }
    led(0,2.611,.454,.288,.037,.019,key)
    pendant(0,0,3.58,key)
   })
  }
  floor(-3,-3.119,6.292,2.9,0,1,.034)
  local(-3,.974,-3.069,0,()=>{
   local(0,0,0,0,()=>{
    box(0,0,0,3.949,.272,1.217,iron,metal)
    for(let q of [-1,1])round(q*1.963,.038,0,.142,.368,1.264,oak,wood)
    for(let j=0;j<24;j++){
     const x=(j-11.5)*.152
     box(x,.14,0,.145,.019,1.165,j%4===0?0x253646:0x435260)
     box(x,.154,.283,.018,.014,.471,ebony)
     box(x,.181,.146+rnd()*.295,.101,.046,.062,j%4?paper:0xff7131)
     for(let k=0;k<4;k++){
      const z=-.084-k*.115
      box(x,.189,z,.077,.072,.071,k===3?0xe57d49:k===2?0x6e9caf:ebony)
      box(x,.228,z,.011,.011,.055,paper,coat,0,3.364*rnd())
     }
     led(x,.166,-.526,.07,.021,.048,j%4?rim:key,rnd()*2+.34)
     box(x,.156,.534,.124,.014,.031,paper)
    }
   },.147)
   box(0,.391,-.831,3.811,.471,.456,ebony)
   for(let j=0;j<12;j++){
    const x=.306*(j-5.5)
    box(x,.366,-.588,.252,.358,.056,0x10181a)
    moving('Meter '+(j+1),x,.214,-.553,()=>{
     led(0,.15,0,.139,.3,.011,j%4?0xe7c465:0x93fce9,1.36)
    },(o,t)=>o.scale.y=.531+.404*Math.sin(t*3.143+j*1.022)*Math.cos(j*.6))
    led(x,.496,-.559,.026,.077,.021,0xff4332)
   }
   for(let q of [-1,1]){
    scope(q*.842,.992,-.873,1.624,.779,q<0?'MONITOR':'BYPASS','#ffe1a6',q>0?key:rim,q*.351)
    box(q*1.694,.978,-.85,.064,.932,.088,trim,metal)
   }
  })
  lamp(-2.86,2.521,-2.1,rim,12.52,6.31,0)
  // Diffusers and patch bay.
  for(let j=0;j<17;j++){
   let x=-7.56+.318*j,h=1.715+.976*rnd()
   box(x,2.2,6.779,.29,h,.067,oak,wood)
  }
  for(let n=0;n<2;n++){
   const x=-5.911+1.46*n
   block(x,-5.942,1.263,.834)
   box(x,1.42,-5.942,1.258,2.84,.834,iron,metal)
   for(let j=0;j<11;j++){
    const y=.265+j*.233
    box(x,y,-5.506,1.091,.215,.053,j%3?ebony:0x424851)
    for(let k=0;k<7;k++)led(x-.413+k*.112,y,-5.472,.05,.039,.018,k%4?key:rim,.45+rnd())
   }
  }
  // Edit desk with an empty splicer and a pink paper leader trailing off the blade.
  section='Edit station'
  clue(-5.95,1.75,1.155);table(-5.95,1.621,2.724,1.456,.968)
  local(-5.95,0,1.75,0,()=>{
   round(0,1.078,.044,2.157,.201,.88,0x454745,metal)
   box(0,1.522,-.427,2.31,1.157,.247,oak,wood)
   box(0,1.534,-.293,2.206,1.064,.043,iron,metal)
   for(let q of [-1,1]){
    reel(q*.525,1.612,-.236,.415,.971)
    cyl(q*.236,1.172,.092,.081,.071,.081,alloy,metal)
    led(q*.232,1.207,.109,.059,.024,.058,0xff4d83,1.63)
    for(let k=0;k<4;k++)box(q*(.464+.139*k),1.195,.284,.104,.046,.148,k===0?0xcc2931:paper)
   }
   box(.041,1.211,.097,1.868,.029,.081,0xf55e9e,light,0,.031,0,1.32)
   box(.024,1.237,.197,.046,.021,.206,paper)
   box(.091,1.226,.223,.085,.03,.304,0xea5a9d,coat,0,-.411)
   box(.011,1.897,-.205,.22,.117,.138,ebony)
   led(.012,1.904,-.11,.109,.027,.017,0xff435e,2.7)
   monitor(-.18,2.322,-.401,1.601,.388,'TAPE  /  B','#fed7c5')
   lamp(.162,2.5,.486,key,9.626,4.66,1)
  })
  // Hanging microphone. The live lamp is driven by the actual recording cue.
  section='Stage B'
  clue(5.05,-2,1.63);block(5.05,-2,.916,.92)
  cover(5.06,-1.37,4.832,7.17,0x65222d)
  for(let n=0;n<51;n++){
   const x=2.633+n*.101
   cyl(x,2.165,-5.697+.047*Math.cos(n),.168,4.228,.16,n%2?0x6f222e:0x912e3d,soft)
  }
  block(5.156,-5.697,5.291,.361)
  local(5.05,0,-2,0,()=>{
   box(0,4.121,0,.243,.126,4.972,iron,metal)
   cyl(0,3.328,0,.052,1.596,.052,alloy,metal)
   cyl(0,2.338,0,.062,.521,.062,iron,metal)
   ring(0,1.753,0,.822,.822,.564,bronze,metal)
   round(0,1.778,0,.338,.577,.202,alloy,metal)
   round(0,1.801,.096,.281,.471,.063,ebony)
   for(let j=0;j<9;j++)box(0,1.603+j*.047,.134,.274,.019,.023,trim,metal)
   box(0,1.795,.14,.034,.441,.029,trim,metal)
   for(let n=0;n<6;n++){
    const a=n*TAU/6
    box(.212*Math.sin(a),1.768+.216*Math.cos(a),0,.014,.239,.023,bronze,metal,0,0,-a)
   }
   round(0,2.693,0,1.347,.583,.221,ebony)
   box(0,2.693,.128,1.248,.474,.049,0xee2033,litAir)
   label(0,2.692,.164,1.053,.358,'ON AIR','#ffefd7',0,0,'#9b1720')
   const lamp32=new T.PointLight(0xff131d,1,2.43)
   lamp32.position.set(5.05,2.49,-1.561);lamp32.name='Live microphone';root.add(lamp32)
   updates.push((t,f,onAir)=>{
    const power=onAir?1.62:0
    lamp32.intensity=power*2.83;litAir.color.setScalar(.033+power*2.13)
    liveType.color.setScalar(onAir?1.82:.079)
   })
   lamp(.19,2.357,.693,key,6.517,6.16,2)
   floor(0,0,3.4,3.1,key,.372,.051)
  })
  for(let q of [-1,1]){
   const x=5.16+q*1.796
   pendant(x,-3.196,3.214,0xffbf93)
   for(let k=0;k<3;k++)round(x,.49+k*.923,-4.817,.803,.91,.746,0x302937,soft)
   block(x,-4.817,.857,.849)
  }
 }
 for(const g of shape)g.dispose()
 for(const {m,section,target,P,N,C,U,I} of bins.values()){
  const g=own(new T.BufferGeometry())
  for(const [name,data,k] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,k))
  g.setIndex(I);g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name=section+' / '+m.name
  o.castShadow=m.isMeshStandardMaterial&&!m.transparent;o.receiveShadow=o.castShadow
  if(m===shadow)o.renderOrder=1
  if(m===smear)o.renderOrder=2
  target.add(o)
 }
 bins.clear();signs.needsUpdate=true
 const bounce=new T.HemisphereLight(A?0xc0eaff:0xf9d0af,S?0x6e475d:0x715650,.486)
 bounce.name='Window fill';root.add(bounce)
 function step(t,focus=-1,onAir=false){for(const fn of updates)fn(t,focus,onAir)}
 function dispose(){root.removeFromParent();for(const obj of owned)obj.dispose();owned.length=updates.length=0}
 step(0)
 return {root,width:16,depth:14,spawn:[0,5.5],walls,spots,step,dispose,ready:Promise.resolve()}
}
