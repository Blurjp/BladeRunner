// The Borrowed Hour • articulated evidence, local +Z faces the inspector.
// Model in millimetres first, then fit the complete hinge sweep to a tabletop.
function stand24(i){return evidenceWorks24(i,true)}
function relics24(i){return evidenceWorks24(i,false)}
function evidenceWorks24(i,stand,custom=null){
 if(!Number.isInteger(i)||i<0||i>=12)throw RangeError('Unknown exhibit')
 const titles=['Tide clock','Mess tin','Ticket punch','Fare meter','Cold case','Pulse cuff','Freight reader','Transit recorder','Singing bird','Instant camera','Star sextant','Rescue beacon']
 const root=new T.Group(),bin=new Set(),groups=[],parts=new Map(),materials=new Map(),moves=[]
 root.name=(stand?'Exhibit stand ':'')+titles[i]
 const PI=Math.PI,H=PI/2,A=PI*2,cos=Math.cos,sin=Math.sin,V=(...a)=>new T.Vector3(...a)
 const own=v=>(bin.add(v),v),sat=x=>Math.min(1,Math.max(0,x)),sm=x=>sat(x)**2*(3-2*sat(x))
 const ink=0x16212a,rubber=0x0e151e,graphite=0x374653,tin=0x70818a,silver=0xb9c9c7,pearl=0xefe0ba,
 copper=0x9e542d,gold=0xf0be70,brass=0xb17a3b,green=0x155054,teal=0x297371,red=0xb52f25,orange=0xe85824,
 aqua=0x83fff3,ice=0xaddef4,amber=0xffb053,scarlet=0xff513e,yellow=0xe8af43,blue=0x2378ab
 let seed=86717+i
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed*2.3283064365386963e-10}
 function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);groups.push(g);return g
 }
 const model=group(root,'Housing')
 function texture(name,w,h,draw){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const c=cv.getContext('2d');draw(c,w,h)
  const tex=own(new T.CanvasTexture(cv));tex.name=name;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 function wear(c,w,h){
  c.lineWidth=.58
  for(let n=0;n<5500;n++){
   const x=rand()*w,y=rand()*h
   c.strokeStyle=rand()<.4?'#2625200f':'#39312c1b'
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()**5*48,y+rand()**7*9);c.stroke()
  }
  for(let n=0;n<1550;n++){
   c.fillStyle=rand()<.4?'#88633717':'#29180924'
   c.fillRect(rand()*w,rand()*h,.65+rand()*1.8,.5+rand()*1.4)
  }
 }
 let patina
 function finish(kind){
  if(kind?.isMaterial)return kind
  if(materials.has(kind))return materials.get(kind)
  if(!patina&&kind<2)patina=texture('Minute scratches',256,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);wear(c,w,h)})
  const cfg=kind===3?{metalness:.12,roughness:.18,transparent:true,opacity:.31,depthWrite:false}:
   kind===1?{metalness:.47,roughness:.32,map:patina}:{metalness:.12,roughness:.56,map:patina}
  const m=own(kind===2?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshStandardMaterial({...cfg,vertexColors:true}))
  m.name=['Lacquer','Brushed alloy','Indicator','Optical resin'][kind];materials.set(kind,m);return m
 }
 // Static geometry is merged per material and pivot. Keep every moving joint independent.
 function add(g,color,x,y,z,geo,k=0,ax=0,ay=0,az=0){
  const m=finish(k),col=new T.Color(color)
  let mats=parts.get(g)
  if(!mats){mats=new Map();parts.set(g,mats)}
  let b=mats.get(m)
  if(!b){b={P:[],N:[],U:[],C:[],I:[]};mats.set(m,b)}
  if(ax||ay||az)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ')))
  const {position:p,normal:n,uv:u}=geo.attributes,of=b.P.length/3
  for(let j=0;j<p.count;j++){
   b.P.push(p.getX(j)+x,p.getY(j)+y,p.getZ(j)+z)
   b.N.push(n.getX(j),n.getY(j),n.getZ(j))
   b.U.push(u?u.getX(j):0,u?u.getY(j):0)
   b.C.push(col.r,col.g,col.b)
  }
  const ids=geo.index?.array
  for(let j=0;j<(ids?ids.length:p.count);j++)b.I.push(of+(ids?ids[j]:j))
  geo.dispose()
 }
 function bake(){
  for(const [g,mats] of parts)for(const [m,b] of mats){
   const geo=own(new T.BufferGeometry())
   for(const [a,k] of [['position','P'],['normal','N'],['uv','U'],['color','C']])geo.setAttribute(a,new T.Float32BufferAttribute(b[k],k==='U'?2:3))
   geo.setIndex(b.I);geo.computeBoundingBox();geo.computeBoundingSphere()
   const mesh=new T.Mesh(geo,m);mesh.name=g.name+' • '+m.name
   mesh.castShadow=!m.transparent&&!m.isMeshBasicMaterial;mesh.receiveShadow=true;g.add(mesh)
  }
  parts.clear()
 }
 function edge(x,w,r){const v=Math.abs(x)/w;return Math.sign(x)*(w*.5-r*(v>.4?0:v>.2?.52:1))}
 function block(g,c,x,y,z,w,h,d,k=0,r=0,rz=0,rx=0,ry=0){
  const n=r?(Math.min(w,h,d)<=12?3:5):1,geo=new T.BoxGeometry(w,h,d,n,n,n)
  if(r){
   r=Math.min(r,Math.min(w,h,d)*.49)
   const {position:p,normal:q}=geo.attributes,low=V(-w/2+r,-h/2+r,-d/2+r),hi=low.clone().negate(),u=V(),v=V()
   for(let j=0;j<p.count;j++){
    u.fromBufferAttribute(p,j);u.set(edge(u.x,w,r),edge(u.y,h,r),edge(u.z,d,r));v.copy(u).clamp(low,hi);u.sub(v).normalize()
    if(u.lengthSq()){v.addScaledVector(u,r);p.setXYZ(j,v.x,v.y,v.z);q.setXYZ(j,u.x,u.y,u.z)}
   }
  }
  add(g,c,x,y,z,geo,k,rx,ry,rz)
 }
 const cyl=(g,c,x,y,z,r,h,k=1,rx=0,rz=0,r2=r,n=24)=>add(g,c,x,y,z,new T.CylinderGeometry(r,r2,h,n),k,rx,0,rz)
 const dial=(g,c,x,y,z,r,d,k=1,n=36)=>cyl(g,c,x,y,z,r,d,k,H,0,r,n)
 const ring=(g,c,x,y,z,r,t,k=1,rx=0,n=48)=>add(g,c,x,y,z,new T.TorusGeometry(r,t,8,n),k,rx)
 const arc=(g,c,x,y,z,r,t,start,angle,k=1)=>add(g,c,x,y,z,new T.TorusGeometry(r,t,9,48,angle),k,0,0,start)
 const oval=(g,c,x,y,z,w,h,d,k=1,rz=0,rx=0)=>add(g,c,x,y,z,new T.SphereGeometry(1,18,12).scale(w,h,d),k,rx,0,rz)
 function pipe(g,c,points,r,k=1,n=24){
  add(g,c,0,0,0,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),n,r,8,false),k)
 }
 function panel(g,c,x,y,z,points,d,k=1,r=1){
  const s=new T.Shape(points.map(a=>new T.Vector2(...a)))
  const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:r>0,bevelThickness:r,bevelSize:r,bevelSegments:2})
  const uv=geo.attributes.uv
  for(let a=0;a<uv.count;a++)uv.setXY(a,uv.getX(a)/500+.5,uv.getY(a)/500+.5)
  add(g,c,x,y,z-d/2,geo,k)
 }
 function rivet(g,x,y,z,r=5){
  dial(g,silver,x,y,z,r,2,1,10)
  block(g,ink,x,y,z+1.4,r*1.46,r*.30,1,0,0,(x-y)*.18)
 }
 function corners(g,w,h,y,z,r=5,x=0){for(const a of [-1,1])for(const b of [-1,1])rivet(g,x+a*w,y+b*h,z,r)}
 function teeth(g,x,y,z,r,h,c,k=20){
  for(let a=0;a<k;a++)block(g,c,x+r*cos(A*a/k),y+h*.5,z+r*sin(A*a/k),r*.18,h,2,1,0,0,0,H-A*a/k)
 }
 function cog(g,x,y,z,r,count=22){
  ring(g,brass,x,y,z,r*.81,r*.12,1,0,36)
  for(let a=0;a<count;a++){
   const t=A*a/count
   block(g,gold,x+r*.94*cos(t),y+r*.94*sin(t),z,r*.23,r*2.9/count,r*.17,1,0,t)
  }
  for(let a=0;a<3;a++)block(g,brass,x,y,z,1.5*r,r*.14,r*.16,1,0,a*PI/3)
  dial(g,copper,x,y,z,r*.22,.35*r)
  rivet(g,x,y,z+.18*r,r*.12)
 }
 function inkline(c,str,x,y,w,h,col='#fce5b9',face='monospace'){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.font='bold '+h+'px '+face;c.fillText(str,x,y,w)
 }
 function decal(g,x,y,z,w,h,texture,rx=0,round=false,lit=true){
  const m=own(lit?new T.MeshBasicMaterial({map:texture}):new T.MeshStandardMaterial({map:texture,roughness:.56}))
  m.name=texture.name
  add(g,0xffffff,x,y,z,round?new T.CircleGeometry(w/2,64):new T.PlaneGeometry(w,h),m,rx)
 }
 function label(g,x,y,z,w,h,str,bg='#102329',col='#ffe7b5',rx=0,lit=true){
  const hpx=Math.min(192,Math.max(54,Math.round(h*512/w)))
  decal(g,x,y,z,w,h,texture(str,512,hpx,(c,a,b)=>{
   c.fillStyle=bg;c.fillRect(0,0,a,b);c.strokeStyle=col;c.lineWidth=2;c.strokeRect(5,5,a-10,b-10)
   inkline(c,str,a*.5,b*.52,a*.92,b*.65,col);if(!lit)wear(c,a,b)
  }),rx,false,lit)
 }
 function vents(g,x,y,z,w,num,step=7,c=ink){
  for(let j=0;j<num;j++)block(g,c,x,y+j*step,z,w,step*.48,3)
 }
 function lens(g,x,y,z,r,col){
  dial(g,rubber,x,y,z,r*1.28,4);ring(g,silver,x,y,z+3,r*.98,r*.12)
  dial(g,col,x,y,z+2.2,r*.87,3,2)
 }
 if(stand){
  const accent=[0x6ef6e4,0xff7560,0x89ddff,0xffc15c,0xff93a3,0x88e8ff][i>>1]
  for(const u of [-1,1])for(const v of [-1,1]){
   cyl(model,rubber,242*u,15,242*v,44,30,0)
   block(model,tin,221*u,419,v*221,40,736,40,1,6)
   block(model,accent,221*u,704,242*v,18,92,3,2)
  }
  for(const [y,w,h,c,k,r] of [[48,600,46,graphite,1,16],[80,550,18,tin,1,6],[420,426,680,ink,0,30],[767,506,30,tin,1,8],[801,587,49,ink,1,14],[827,597,7,accent,2,3],[846,620,35,graphite,1,12],[871,590,18,green,0,8]])block(model,c,0,y,0,w,h,w,k,r)
  for(let z of [-1,1])for(let j=-6;j<=6;j++)block(model,graphite,j*27,394,z*216,8,467,10,1,2)
  for(const j of [-1,1])block(model,silver,0,879,270*j,535,2,3,1)
  label(model,0,698,216,250,40,'ARCHIVE    /    '+String(i+1).padStart(2,'0'))
 }

 else if(custom){
  custom({root,model,moves,group,add,block,cyl,dial,ring,arc,oval,pipe,panel,rivet,corners,teeth,cog,lens,label,decal,texture,wear,inkline,rand,
   PI,H,A,cos,sin,sm,sat,V,ink,rubber,graphite,tin,silver,pearl,copper,gold,brass,green,teal,red,orange,aqua,ice,amber,scarlet,yellow,blue})
 }
 else if(i===0){
  // Tide clock. Calibrate against the exposed eccentric and missing hour on the bezel.
  const g=model
  block(g,ink,0,15,0,344,30,168,0,10)
  block(g,brass,0,34,0,322,12,166,1,4)
  block(g,green,0,59,0,290,43,138,1,11)
  for(const a of [-1,1]){cyl(g,gold,137*a,106,0,18,126);cyl(g,copper,137*a,59,0,24,34)}
  dial(g,green,0,238,-10,189,118,1,72)
  for(const [r,z,t,c] of [[176,-54,9,brass],[182,40,12,brass],[170,55,11,gold],[158,65,4,copper],[151,64,2,gold]])ring(g,c,0,238,z,r,t,1,0,72)
  dial(g,ink,0,238,54,162,10,0,72)
  decal(g,0,238,60,312,312,texture('Harbor chronometer',768,768,(c,w,h)=>{
   c.fillStyle='#0c2931';c.fillRect(0,0,w,h);c.translate(384,384)
   c.fillStyle='#b82d20';c.beginPath();c.moveTo(0,0);c.arc(0,0,375,-H+PI/3,-H+H);c.closePath();c.fill()
   c.fillStyle='#0c2931';c.beginPath();c.arc(0,0,239,0,A);c.fill()
   for(let n=0;n<120;n++){
    const a=A*n/120;c.save();c.rotate(a)
    c.fillStyle=n%10?'#c7b48f':'#fff0bf';c.fillRect(-2,-370,n%10?3:6,n%10===0?40:n%5?16:24);c.restore()
    if(n%10===0)inkline(c,n?n/10:12,sin(a)*283,-cos(a)*283,96,60,'#f9e8bb','Georgia')
   }
   for(const r of [236,242,371,376]){
    c.beginPath();c.strokeStyle='#cfa658';c.lineWidth=2;c.arc(0,0,r,0,A);c.stroke()
   }
   inkline(c,'LOW BELL',0,-131,270,42,'#ffd98b','Georgia')
   inkline(c,'HIGH    •    LOW',0,-87,252,21,'#74dad1')
   inkline(c,'PORT  AUTHORITY',0,197,218,19)
   c.translate(-384,-384);wear(c,w,h)
  }),0,true)
  cog(g,-23,194,68,20);cog(g,12,194,68,14)
  const hr=group(g,'Tide arm',0,238,82),mn=group(g,'Minute arm',0,238,89)
  panel(hr,gold,0,0,0,[[-5,-24],[6,-24],[6,65],[11,69],[0,94],[-11,69],[-5,65]],4)
  panel(mn,silver,0,0,0,[[-3,-32],[3,-32],[4,117],[0,138],[-4,117]],3)
  block(mn,scarlet,0,102,2.6,4,36,1,2)
  dial(g,brass,0,238,93,14,12);rivet(g,0,238,100,8)
  for(let a=0;a<12;a++)rivet(g,176*sin(A*a/12),238+176*cos(A*a/12),66,4)
  label(g,0,57,71,179,26,'TIDE     /     09')
  const knob=group(g,'Winding stem',0,425,0)
  cyl(knob,copper,0,0,0,13,24);cyl(knob,brass,0,17,0,25,16);teeth(knob,0,10,0,24,14,gold)
  moves.push((t,o)=>{hr.rotation.z=-.94-o*.52;mn.rotation.z=1.16-A*o-.0125*sin(t*3);knob.rotation.y=o*PI})
 }
 else if(i===1){
  const g=model
  block(g,green,0,17,0,390,34,224,1,13)
  for(let a of [-1,1]){
   block(g,teal,0,85,104*a,390,136,19,1,8)
   block(g,teal,185*a,85,0,20,136,212,1,8)
   for(const y of [36,131,146])block(g,silver,0,y,113*a,382,4,3,1)
   block(g,brass,a*140,139,119,42,54,9,1,5)
   block(g,ink,a*140,142,126,26,27,6,0,3)
   cyl(g,gold,a*140,152,133,6,37,1,0,H)
   rivet(g,a*140,121,126)
  }
  corners(g,96,26,85,114,4)
  label(g,0,87,115,173,43,'LOW BELL   •   2','#e2c287','#462619',0,false)
  const lid=group(g,'Gasket lid',0,154,-111)
  block(lid,ink,0,3,111,392,7,224,0,3)
  block(lid,teal,0,22,111,397,36,230,1,15)
  block(lid,silver,0,9,225,379,5,4,1,2)
  block(lid,pearl,0,-1,111,345,4,177,0,2)
  pipe(lid,brass,[[-108,37,111],[-100,76,111],[-74,85,111],[74,85,111],[100,76,111],[108,37,111]],8)
  cyl(lid,ink,0,85,111,14,141,0,0,H)
  for(const a of [-1,1]){
   block(lid,brass,a*96,38,111,56,12,35,1,4)
   for(const b of [-1,1])block(lid,copper,a*87+b*40,-7,111,11,12,70,1,4)
  }
  const insert=group(g,'Enamel insert',0,106,0)
  block(insert,pearl,0,0,0,340,22,177,0,9)
  for(const a of [-1,1])for(const b of [-1,1]){
   cyl(g,brass,a*161,83,b*70,10,109)
   cyl(insert,silver,a*161,-28,b*70,6,60)
   cyl(insert,brass,a*161,13,b*70,7,3)
  }
  cyl(insert,silver,-6,38,-43,38,232,1,0,H)
  cyl(insert,red,-13,38,-43,39,146,0,0,H)
  for(let a of [-1,1])for(const b of [-1,1])cyl(insert,brass,a*92+4*b,38,-43,40,4,1,0,H)
  cyl(insert,ink,122,38,-43,34,29,0,0,H)
  cyl(insert,silver,142,38,-43,31,9,1,0,H)
  for(let a of [-1,1]){
   const z=44+a*24
   oval(insert,silver,94*a,21,z,42,10,22)
   oval(insert,tin,94*a,26,z,34,6,18)
   block(insert,silver,-29*a,23,z,198,8,14,1,4)
   block(insert,gold,-94*a,28,z,58,2,8,1)
  }
  for(let a of [-1,1])cyl(g,brass,a*118,155,-110,10,94,1,0,H)
  moves.push((t,o)=>{lid.rotation.x=-1.71*sm(o*1.35);insert.position.y=61+129*sm((o-.35)/.65)})
 }
 else if(i===2){
  // The lever drives two sliding punches through the paper.
  const g=model
  panel(g,brass,0,0,0,[[-210,26],[-199,3],[-92,3],[-68,21],[47,30],[185,0],[211,11],[211,37],[92,69],[-189,61]],70,1,4)
  panel(g,ink,0,0,37,[[33,37],[185,8],[202,14],[202,34],[76,61],[33,55]],6,0,2)
  for(let t=0;t<11;t++)block(g,graphite,70+t*11,46-t*2,42,5,19,5,0,2,-.27)
  for(const s of [-1,1])block(g,copper,-155,59,s*25,110,12,18,1,2)
  block(g,rubber,-144,66,0,62,3,31,0)
  const hinge=group(g,'Crimp lever',-37,123,0)
  panel(g,brass,0,0,0,[[-192,112],[-184,141],[-151,155],[-43,157],[-16,152],[2,135],[2,57],[-73,44],[-77,113]],63,1,3)
  panel(g,green,0,0,35,[[-178,118],[-175,133],[-150,144],[-86,144],[-91,119]],5,0,1)
  for(let j=0;j<3;j++)rivet(g,-107-j*25,131,39,6)
  panel(hinge,gold,0,0,0,[[-16,-18],[18,-22],[90,8],[222,21],[238,37],[216,53],[105,47],[36,37],[-10,24]],59,1,4)
  panel(hinge,green,0,0,33,[[90,18],[218,28],[226,36],[215,46],[100,39]],5,0,2)
  const dies=group(g,'Sliding dies',-148,111,0)
  for(const a of [-1,1]){
   cyl(g,copper,-148,110,a*13,14,22)
   cyl(dies,silver,0,0,a*13,9,39)
   cyl(dies,graphite,0,-18,a*13,8,9)
  }
  for(const a of [-1,1])dial(g,copper,-37,121,a*38,44,12)
  dial(g,brass,-37,121,46,36,5)
  ring(g,gold,-37,121,50,30,3)
  dial(g,green,-37,121,51,25,5)
  rivet(g,-37,121,54,13)
  const spring=group(g,'Return spring',58,64,0)
  cyl(g,brass,58,64,0,19,9)
  pipe(spring,silver,Array.from({length:140},(_,j)=>[13*cos(j*.47),j*.674,13*sin(j*.47)]),2,1,160)
  const ticket=group(g,'Paper fare',-161,69,44)
  block(ticket,pearl,0,0,15,87,3,240)
  decal(ticket,0,1.9,15,84,236,texture('Transit fare',180,500,(c,w,h)=>{
   c.fillStyle='#e8ca91';c.fillRect(0,0,w,h)
   c.strokeStyle='#992817';c.lineWidth=4;c.strokeRect(7,9,w-14,h-18)
   for(const a of [35,310])inkline(c,'CINDER',90,a,136,31,'#622317')
   inkline(c,'ONE WAY',90,157,135,36,'#842111');inkline(c,'RIDE',90,354,134,36,'#55251f')
   for(let j=0;j<29;j++)c.fillRect(24+4.6*j,385,rand()*4.5,50)
   inkline(c,'0345712',90,460,137,20,'#241d16');wear(c,w,h)
  }),-H,false,false)
  label(g,-139,32,38,125,24,'LOOP   07')
  for(const s of [-1,1])rivet(g,-138+s*75,34,39)
  const bite=group(ticket,'Cut',3,0,-21)
  for(const s of [-1,1])cyl(bite,rubber,10,0,s*13,8,2,0)
  // The stationary die guides the upper jaw. Small overtravel releases the fare.
  moves.push((t,o)=>{
   const close=sm(o*1.75)-sm((o-.6)/.24);hinge.rotation.z=.245-.62*close;dies.position.y=112-22*close;spring.scale.y=1-.64*close
   ticket.position.z=21+84*sm((o-.79)/.21)
   bite.position.y=-4+6*sm((o-.52)/.09)
  })
 }
 else if(i===3){
  const g=model
  for(let a of [-1,1])block(g,rubber,140*a,17,0,45,34,169,0,8)
  block(g,graphite,0,151,0,391,252,158,1,27)
  block(g,copper,0,154,79,383,232,21,1,9)
  block(g,red,0,155,90,365,216,11,1,5)
  corners(g,169,95,155,95)
  block(g,rubber,-4,186,99,308,101,13,0,6)
  block(g,brass,-4,186,107,303,88,6,1,3)
  block(g,ink,-4,186,109,296,82,6,0,3)
  for(let j=0;j<6;j++){
   const g2=group(g,'Number drum '+j,-121+j*47,186,70)
   cyl(g2,j===5?red:ink,0,0,0,52,44,0,0,H)
   const strip=texture('Digits '+j,96,840,(c,w,h)=>{
    c.fillStyle=j===5?'#aa2d21':'#122229';c.fillRect(0,0,w,h)
    for(let k=0;k<10;k++){inkline(c,k,48,42+84*k,82,80,'#fff5d3');c.fillStyle='#77908e';c.fillRect(0,k*84+2,w,2)}
    wear(c,w,h)
   })
   const geo=new T.CylinderGeometry(53,53,41,60,1,true)
   const uv=geo.attributes.uv
   for(let n=0;n<uv.count;n++)uv.setXY(n,uv.getY(n),1-uv.getX(n))
   const m=own(new T.MeshBasicMaterial({map:strip}));m.name='Painted digits'
   add(g2,0xffffff,0,0,0,geo,m,0,0,-H)
   const value=[0,0,4,5,9,9][j],spin=[0,0,0,1,1,11][j]
   moves.push((t,o)=>{g2.rotation.x=-A*(value+.5+spin*sm((o-(5-j)*.145)/(1-(5-j)*.145)))/10})
  }
  for(let j=0;j<=6;j++)block(g,brass,-145+j*47,186,122,4,82,8,1,2)
  label(g,-51,93,98,190,41,'CITY FARE','#eac994','#942717')
  lens(g,81,96,99,10,aqua);lens(g,118,96,99,10,amber)
  const arm=group(g,'Flag',204,245,-16)
  cyl(g,brass,197,245,-16,27,28,1,0,H);cyl(arm,gold,13,63,0,8,146)
  block(arm,red,-70,130,0,181,52,13,1,5)
  label(arm,-70,130,8,164,40,'ENGAGED','#a61e19','#fff1ca')
  moves.push((t,o)=>arm.rotation.x=-1.4*o)
 }

 else if(i===4){
  const g=model
  block(g,graphite,0,20,0,373,40,239,0,12)
  block(g,pearl,0,89,0,373,107,230,0,12)
  for(const a of [-1,1]){
   block(g,green,a*167,102,0,34,169,233,1,7)
   for(let b of [-1,1]){
    block(g,ink,148*a,186,104*b,27,129,16,0,6)
    block(g,silver,148*a,186,114*b,6,110,4,1)
   }
   rivet(g,167*a,54,118)
  }
  block(g,ice,0,191,111,275,120,8,3,3)
  block(g,teal,0,185,-100,292,144,15,1,4)
  block(g,ink,0,134,0,303,18,208,0,7)
  const rack=group(g,'Infusion rack',0,143,0)
  block(rack,tin,0,0,0,282,9,168,1,4)
  for(let a of [-1,1])for(let b of [-1,1])cyl(rack,silver,a*124,-33,b*62,7,70)
  for(let j=0;j<5;j++){
   const x=(j-2)*52
   cyl(rack,rubber,x,8,20,24,17,0)
   cyl(rack,ice,x,59,20,22,94,3)
   cyl(rack,blue,x,50,20,18,62,1)
   cyl(rack,0x45cdea,x,78,20,19,5,2)
   cyl(rack,pearl,x,46,20,21,28,0)
   block(rack,red,x,46,41,5,19,2,0)
   block(rack,red,x,46,41,18,5,2,0)
   cyl(rack,ice,x,106,20,16,15,3,0,0,22)
   cyl(rack,silver,x,115,20,18,14)
   cyl(rack,j===3?red:teal,x,125,20,19,10)
   for(let a of [-1,1])cyl(rack,silver,x+a*15,49,-45,6,93)
  }
  const cover=group(g,'Insulated lid',0,260,-107)
  block(cover,graphite,0,-7,107,370,14,230,0,6)
  block(cover,pearl,0,19,107,388,40,233,0,13)
  block(cover,silver,0,-15,107,275,10,156,1,4)
  for(let a of [-1,1]){
   block(cover,red,0,-21,107,a>0?100:26,3,a>0?26:100)
   block(cover,teal,167*a,24,107,39,36,235,1,6)
  }
  label(cover,0,19,225,176,28,'COLD CHAIN')
  label(g,-35,88,116,162,48,'ST. ALDEN','#164049','#e0f4e4')
  for(let a of [-1,1])lens(g,-76+a*22,50,117,7,a===1?aqua:amber)
  const seal=group(g,'Tamper seal',88,136,120)
  block(seal,yellow,0,-38,0,46,99,5,0,2)
  dial(seal,red,0,-9,6,31,10)
  ring(seal,gold,0,-9,12,24,2)
  block(seal,pearl,0,-9,12,27,8,2)
  block(seal,pearl,0,-9,12,8,27,2)
  for(let j=0;j<8;j++)block(seal,ink,-16+j*4,-63,3,1+j%3,27,1)
  moves.push((t,o)=>{cover.rotation.x=-1.55*sm(o*1.5);rack.position.y=137+58*sm((o-.45)/.55);seal.rotation.z=-.48*sm(o*4)})
 }
 else if(i===5){
  const g=model
  // Dual straps with toothed guides wrap around the wrist.
  for(let j=-12;j<=12;j++){
   const a=j*.212
   block(g,Math.abs(j)>9?graphite:teal,177*sin(a),87,110*cos(a)-29,46,113,15,0,5,0,0,a)
   for(let m of [-1,1])block(g,tin,185*sin(a),87+m*45,118*cos(a)-29,28,6,7,1,2,0,0,a)
   if(Math.abs(j)>3)for(let m of [-1,1])block(g,rubber,186*sin(a),87+m*16,119*cos(a)-29,13,17,4,0,1,0,0,a)
  }
  for(let a of [-1,1]){
   block(g,tin,a*138,88,54,38,91,45,1,7,0,0,.81*a)
   cyl(g,silver,a*135,88,62,9,117)
  }
  block(g,rubber,0,87,94,260,174,61,0,19)
  block(g,silver,0,89,129,259,158,22,1,10)
  block(g,green,0,89,140,245,144,14,1,6)
  block(g,ink,-9,89,148,196,114,9,0,4)
  corners(g,113,61,89,148,5)
  const screen=texture('Pulse record',616,350,(c,w,h)=>{
   c.fillStyle='#071c24';c.fillRect(0,0,w,h)
   c.strokeStyle='#173940';c.lineWidth=1;c.beginPath()
   for(let j=0;j<616;j+=21){c.moveTo(j,0);c.lineTo(j,h);c.moveTo(0,j);c.lineTo(w,j)}c.stroke()
   inkline(c,'WARD   /   03',148,46,237,32,'#cee5dd');inkline(c,'68',481,63,126,110,'#66ffcd')
   inkline(c,'BPM',572,88,57,22,'#66ffcd')
   inkline(c,'ECG   II',75,311,135,23,'#ffb159');inkline(c,'REPLAY',539,308,114,27,'#fee5aa')
   c.strokeStyle='#55ffbf';c.shadowColor='#55ffbf';c.shadowBlur=9;c.lineWidth=5;c.beginPath()
   for(let j=0;j<620;j++){
    const f=(j%204)/204
    const gauss=(t,r)=>Math.exp(-((f-t)**2)/r)
    c.lineTo(j,218-18*gauss(.17,.002)+22*gauss(.26,.0006)-129*gauss(.3,.00022)+51*gauss(.349,.0008)-37*gauss(.61,.005))
   }
   c.stroke()
  })
  decal(g,-9,89,153,182,104,screen)
  const cursor=group(g,'Beat index',-99,86,154)
  block(cursor,amber,0,0,0,1.3,94,1,2)
  for(let a of [-1,1])lens(g,105,89+a*34,148,9,a>0?scarlet:aqua)
  dial(g,brass,105,89,150,13,9)
  const crown=group(g,'Scroll wheel',105,89,156)
  block(crown,rubber,0,4,0,3,14,4)
  moves.push((t,o)=>{cursor.position.x=-99+177*(.09+.87*o+.018*sin(t*1.9));crown.rotation.z=-5*o})
 }
 else if(i===6){
  const g=model
  block(g,ink,-21,21,-31,164,42,199,0,14)
  block(g,yellow,-21,48,-31,165,22,193,1,7)
  const grip=group(g,'Rubber grip',-20,55,-35)
  grip.rotation.x=.265
  block(grip,graphite,0,110,0,103,238,122,0,20)
  for(let j=0;j<7;j++)block(grip,ink,0,22+j*19,0,111,12,131,0,5)
  block(grip,yellow,0,189,61,74,79,31,1,9)
  const button=group(grip,'Trigger',0,183,85)
  block(button,red,0,0,0,56,53,30,0,8)
  const head=group(g,'Scan head',0,333,12)
  head.rotation.x=.08
  block(head,ink,0,0,-25,250,162,242,0,31)
  block(head,yellow,0,6,-28,261,153,177,1,25)
  block(head,rubber,0,0,90,244,148,58,0,16)
  block(head,tin,0,3,118,213,95,15,1,6)
  block(head,ink,0,3,127,198,82,13,0,6)
  dial(head,copper,0,3,132,34,10);dial(head,green,0,3,139,27,9);ring(head,silver,0,3,145,25,2)
  for(const a of [-1,1]){
   lens(head,a*69,3,135,17,scarlet)
   for(let b=0;b<6;b++)block(head,ink,a*130,9,-81+b*19,3,64,9)
  }
  const line=group(head,'Laser slot',0,0,148)
  block(line,scarlet,0,0,0,191,6,2,2);block(line,0xffedc9,0,0,2,186,1,1,2)
  corners(head,103,52,0,119,4)
  label(head,0,83,-40,153,41,'NINE LOCKS','#101b26','#ffc566',-H)
  label(g,-21,26,69,111,15,'GATE   /   42')
  moves.push((t,o)=>{line.position.y=-22+45*o+3*sin(t*4);line.scale.x=.65+.35*sm(o*6);button.position.z=85-19*o})
 }
 else if(i===7){
  const g=model
  block(g,rubber,0,21,0,409,40,235,0,13)
  block(g,graphite,0,118,0,395,179,233,1,17)
  block(g,ink,0,215,0,412,31,249,1,9)
  for(let a of [-1,1]){
   block(g,orange,a*145,119,0,37,234,257,1,6)
   block(g,ink,145*a,193,129,26,37,8,0,3)
   for(let b of [-1,1])rivet(g,145*a,191+b*12,135,4)
   block(g,tin,a*189,117,116,16,200,12,1,4)
   for(let j=0;j<4;j++)rivet(g,a*189,52+j*44,123,5)
   pipe(g,silver,[[163*a,40,-85],[208*a,52,-84],[215*a,137,-68],[215*a,173,75],[181*a,169,85]],9)
  }
  label(g,0,181,118,206,32,'TRANSIT LOG','#eb6b25','#1c2026')
  for(let j=0;j<5;j++)lens(g,-82+j*41,143,117,8,j<3?aqua:amber)
  block(g,ink,0,85,120,223,87,21,0,7)
  block(g,silver,0,85,132,185,52,8,1,4)
  block(g,rubber,0,85,137,161,42,7,0,2)
  for(let j=0;j<12;j++)for(let b of [-1,1])dial(g,gold,-67+j*12+b*2,85+b*9,143,4,8,1,10)
  const hatch=group(g,'Service hatch',0,42,147)
  block(hatch,tin,0,43,5,210,87,10,1,5)
  block(hatch,ink,0,43,11,197,75,5,0,2)
  vents(hatch,0,23,14,111,6)
  for(let a of [-1,1]){
   cyl(g,silver,76*a,43,147,10,57,1,0,H)
   rivet(hatch,83*a,61,15,7)
  }
  label(g,0,232,1,209,61,'SEALED   •   908','#192431','#f9cf8e',-H)
  moves.push((t,o)=>{hatch.rotation.x=1.89*o})
 }

 else if(i===8){
  const g=model
  for(const a of [-1,1])for(const b of [-1,1])oval(g,brass,154*a,20,87*b,25,20,26)
  block(g,tin,0,40,0,393,38,243,1,13)
  block(g,silver,0,91,0,370,96,211,1,13)
  block(g,green,0,89,105,310,74,12,1,6)
  block(g,gold,0,134,0,381,11,226,1,4)
  block(g,0x492b46,0,141,0,358,10,206,0,4)
  for(const a of [-1,1]){
   for(let j=0;j<4;j++)cog(g,a*(45+j*29),89+sin(j*1.8)*12,114,9+j*1.55,14)
   for(let j=0;j<3;j++)block(g,gold,a*(165+j*7),88,105,3,84,4,1)
   cyl(g,brass,a*128,146,-107,9,81,1,0,H)
  }
  dial(g,brass,0,89,117,26,11);dial(g,rubber,0,93,123,7,4)
  block(g,rubber,0,82,124,8,21,3)
  const lid=group(g,'Mirror',0,148,-109)
  block(lid,silver,0,14,109,385,48,231,1,16)
  block(lid,tin,0,37,109,330,17,198,1,8)
  block(lid,green,0,-11,109,345,9,203,1,4)
  oval(lid,brass,0,-16,109,132,4,88)
  oval(lid,0x75a5ae,0,-19,109,125,4,81)
  for(let j=0;j<17;j++)for(let a of [-1,1])oval(lid,gold,138*cos(PI*j/16),-17,109+a*91*sin(PI*j/16),4,3,4)
  label(lid,0,16,226,137,25,'L U C E N T')
  const bird=group(g,'Oriole',0,176,24)
  cyl(g,brass,0,144,24,78,14)
  cyl(bird,copper,0,-58,0,8,91);cyl(bird,gold,0,-31,0,28,10)
  oval(bird,gold,-8,0,0,55,37,33)
  oval(bird,green,33,31,0,29,27,27)
  for(const s of [-1,1]){
   oval(bird,pearl,42,37,s*22,8,8,6)
   oval(bird,rubber,43,37,s*26,5,5,4)
   const wing=group(bird,s<0?'Left wing':'Right wing',1,14,s*19)
   for(let j=0;j<5;j++)oval(wing,j%2?teal:silver,-30-j*4,3+j*7,s*(j*4+6),45-j*3,10,6,1,.08-j*.15)
   moves.push((t,o)=>{wing.rotation.x=s*(.12+o*(.60+.43*sin(t*8)))})
  }
  cyl(bird,gold,70,29,0,1.4,33,1,0,-H,10)
  for(let j=-1;j<=1;j++)oval(bird,teal,-68,-12,9*j,47,12,6,1,.26+j*.18)
  moves.push((t,o)=>{
   lid.rotation.x=-1.77*sm(o*1.6)
   const up=sm((o-.36)/.64)
   bird.position.y=122+115*up;bird.scale.setScalar(.24+up*.76);bird.rotation.y=up*(.25*sin(t*2.8)+.2)
  })
 }
 else if(i===9){
  const g=model
  block(g,rubber,0,19,0,390,38,203,0,13)
  block(g,pearl,0,151,0,386,251,183,0,16)
  block(g,green,0,145,2,390,106,186,1,12)
  block(g,graphite,0,37,0,398,60,209,1,12)
  block(g,rubber,0,39,104,285,19,9,0,4)
  const print=group(g,'Developing film',0,39,-8)
  block(print,pearl,0,0,0,171,3,204,0,1)
  decal(print,0,1.75,-10,149,146,texture('The tower',384,384,(c,w,h)=>{
   const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#102533');sky.addColorStop(.55,'#d09261');sky.addColorStop(.72,'#8d6353');sky.addColorStop(1,'#1d343c')
   c.fillStyle=sky;c.fillRect(0,0,w,h)
   c.fillStyle='#ffe49f';c.beginPath();c.arc(118,135,53,0,A);c.fill()
   for(let n=0;n<28;n++){
    const x=rand()*w,ht=35+rand()*150
    c.fillStyle=n<15?'#496267':'#19323c';c.fillRect(x,246-ht,16+rand()*34,ht)
    for(let z=0;z<ht;z+=14){c.fillStyle=rand()>.5?'#ffcf7e':'#4f9d99';c.fillRect(x+4,246-ht+z,7,3)}
   }
   c.fillStyle='#12212b';c.fillRect(243,25,25,224);c.fillRect(208,70,90,18);c.fillRect(0,238,w,11)
   c.fillStyle='#ff4f1c';c.fillRect(250,20,11,11)
   for(let z=0;z<90;z++){c.fillStyle=rand()>.6?'#ecab7a':'#365764';c.fillRect(rand()*w,252+rand()*126,rand()*45,2)}
   wear(c,w,h)
  }),-H)
  dial(g,ink,20,151,102,81,44)
  for(const [r,z,h,c] of [[76,128,14,tin],[69,144,24,rubber],[66,157,7,copper],[60,162,7,ink],[50,166,6,silver],[44,170,4,rubber]])dial(g,c,20,151,z,r,h)
  for(let j=0;j<48;j++){
   const a=A*j/48
   block(g,graphite,20+70*cos(a),151+70*sin(a),143,6,4,19,1,0,a)
  }
  oval(g,0x1f4e5a,20,151,173,40,40,8)
  oval(g,rubber,20,151,179,25,25,5)
  oval(g,ice,6,166,184,8,4,1,2,.4)
  lens(g,-131,144,102,22,scarlet)
  block(g,ink,-119,235,96,127,55,13,0,6)
  for(let j=0;j<17;j++)block(g,pearl,-171+6.4*j,236,104,4.9,34,3,2)
  block(g,graphite,140,235,98,70,50,16,0,6)
  block(g,tin,140,235,107,53,33,4,1)
  block(g,ink,140,235,110,44,26,3)
  for(let j=0;j<4;j++)block(g,[yellow,orange,red,teal][j],-40+j*10,253,93,9,43,3)
  label(g,61,250,93,72,22,'LX 84')
  cyl(g,rubber,-135,281,0,23,17)
  const shutter=group(g,'Shutter',-135,293,0);cyl(shutter,red,0,0,0,18,13)
  moves.push((t,o)=>{print.position.z=-5+201*sm((o-.16)/.84);shutter.position.y=293-8*sin(PI*sat(o*3))})
 }
 else if(i===10){
  const g=model
  block(g,green,0,14,0,324,28,167,1,9)
  block(g,brass,0,27,0,302,13,142,1,5)
  label(g,0,13,85,154,19,'DAWN   /   30')
  cyl(g,copper,0,147,-54,19,229);cyl(g,ink,0,143,-54,28,151,0)
  for(let j=0;j<8;j++)ring(g,brass,0,79+j*18,-54,28,3,1,H,20)
  for(const a of [-1,1]){
   cyl(g,brass,a*107,66,0,14,71)
   cyl(g,green,a*107,42,0,24,20)
   cyl(g,tin,a*107,81,0,19,18)
  }
  const origin=group(g,'Fixed limb',0,339,0)
  for(let a of [-1,1]){
   block(origin,gold,90*a,-128,0,20,325,25,1,4,a*.61)
   block(origin,brass,58*a,-177,-3,9,183,17,1,3,a*.31)
  }
  for(const [r,t,c] of [[274,9,gold],[251,7,copper],[210,9,brass],[149,5,gold],[85,4,gold]])arc(origin,c,0,0,0,r,t,-H-.69,1.38)
  for(let j=-30;j<=30;j++){
   const a=j*.0227
   block(origin,j%5?brass:pearl,262*sin(a),-262*cos(a),5,j%5?2:4,j%5?19:29,7,1,0,a)
  }
  const arm=group(origin,'Index arm',0,0,29)
  block(arm,gold,0,-119,0,22,304,13,1,3)
  block(arm,green,0,-119,8,11,180,5)
  block(arm,green,0,-265,0,71,36,22,1,8)
  lens(arm,0,-265,14,8,amber)
  dial(arm,copper,0,0,0,35,36)
  dial(arm,gold,0,0,23,26,11)
  cog(arm,0,0,34,23)
  cyl(origin,green,-84,-82,39,22,182,1,0,H)
  for(let a of [-1,1])for(let j=0;j<2;j++)cyl(origin,gold,-84+a*(67+j*12),-82,39,27,7,1,0,H)
  cyl(origin,tin,113,-90,0,27,58,1,0,.2)
  dial(origin,brass,113,-90,31,31,9)
  dial(origin,blue,113,-90,37,24,6)
  moves.push((t,o)=>{arm.rotation.z=-.51+1.01*o})
 }
 else if(i===11){
  const g=model
  cyl(g,rubber,0,19,0,121,38,0,0,0,121,12)
  cyl(g,orange,0,133,0,98,202,1,0,0,117,12)
  for(let j=0;j<12;j++){
   const a=A*(j+.5)/12
   block(g,graphite,105*sin(a),126,105*cos(a),12,195,12,1,3,0,-.09,a)
  }
  for(const [y,r,h,c] of [[43,121,13,tin],[58,120,12,ink],[189,110,22,pearl],[211,109,16,graphite],[228,106,10,tin],[246,92,33,red],[269,91,12,ink]])cyl(g,c,0,y,0,r,h,1,0,0,r,24)
  block(g,rubber,0,134,106,115,107,27,0,10)
  block(g,orange,0,135,121,107,97,8,1,3)
  label(g,0,158,126,92,29,'RESCUE','#151e25','#fff6db')
  corners(g,46,40,135,126,4)
  lens(g,-25,116,128,12,aqua);lens(g,21,116,128,12,scarlet)
  cyl(g,scarlet,0,300,0,44,62,2)
  oval(g,orange,0,313,0,68,60,68,3)
  const pulse=group(g,'Distress lamp',0,314,0)
  oval(pulse,0xffe19c,0,0,0,55,43,55,2)
  for(let j=0;j<6;j++){
   const a=A*j/6
   pipe(g,tin,[[76*sin(a),268,76*cos(a)],[74*sin(a),333,74*cos(a)],[48*sin(a),368,48*cos(a)],[0,379,0]],5,1,14)
  }
  ring(g,tin,0,325,0,75,4,1,H)
  cyl(g,graphite,0,379,0,28,13)
  for(let a of [-1,1]){
   const rod=group(g,a<0?'Port aerial':'Starboard aerial',a*110,204,-19)
   dial(g,gold,a*110,204,-19,22,55)
   cyl(rod,ink,0,-58,0,10,126)
   cyl(rod,silver,0,-136,0,5,61)
   cyl(rod,orange,0,-173,0,10,26)
   for(let j=0;j<3;j++)cyl(rod,brass,0,-28-j*26,0,13,5)
   moves.push((t,o)=>{rod.rotation.z=a*(.15+2.56*o)})
  }
  moves.push((t,o)=>pulse.scale.setScalar(.41+o*(.54+.17*sin(t*9))))
 }
 bake()
 function step(t=0,o=0){for(const f of moves)f(t,sat(o))}
 const swept=new T.Box3(),box3=new T.Box3(),size=V(),center=V()
 if(stand){model.scale.setScalar(.001);size.set(.62,.88,.62)}
 else{
  for(let n=0;n<=12;n++){
   step(n/4,n/12);root.updateMatrixWorld(true)
   swept.union(box3.setFromObject(root))
  }
  swept.getSize(size);swept.getCenter(center)
  const scale=0.46/Math.max(size.x,size.y,size.z)
  model.scale.setScalar(scale)
  model.position.set(-center.x,-swept.min.y,-center.z).multiplyScalar(scale)
  size.multiplyScalar(scale)
  step(0,0)
 }
 root.updateMatrixWorld(true)
 function dispose(){root.removeFromParent();for(const x of bin)x.dispose();bin.clear()}
 return {root,step,dispose,height:size.y,width:size.x,depth:size.z}
}
