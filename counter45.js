// Table 4 at Lamplight. All shot coordinates are local metres relative
// to g. The table looks along +Z. The seat, divider and tin are live
// scenery in the same booth, including when a save is restored mid-action.
const boothShots45={
 print0:[[-.366,1.146,-.731],[-.416,1.059,.041],35],
 print1:[[-.105,1.18,-.471],[-.121,.828,-.184],29],
 print2:[[-.339,1.053,-.441],[-.403,.982,.047],31],
 wide:[[.61,1.571,-1.968],[.008,.942,-.114],35],
 chair:[[-.976,1.062,-2.063],[-.092,.612,-.741],33],
 tin:[[-.086,1.363,-.899],[-.1,.852,-.181],34],
 lid:[[-.144,1.404,-.81],[-.123,.902,-.116],34],
 phone:[[.249,1.287,-.68],[.395,.961,-.024],37],
 paper:[[-.088,1.303,-.73],[-.126,.84,-.492],33],
 mark:[[-.129,1.247,-.711],[-.127,.847,-.458],31],
 rail:[[.077,1.612,-.87],[.056,.813,-.356],35],
 send:[[-.056,1.693,-.743],[-.101,.911,.095],41],
 far:[[.074,1.571,.231],[.041,.931,.478],40],
 note:[[-.078,1.265,-.7],[-.127,.843,-.456],33],
 seat:[[.067,1.246,-1.02],[-.023,.934,-.011],41],
 return:[[.216,1.831,.212],[.185,.841,.554],42]
}
function teaService45(T,sc){
 const g=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 const [x,z]=surfaces43[50],[u,v,w,l]=islands44(50,0,style44(50,0),1)
 g.name='Lamplight / Table 4';g.position.set(x+u,0,z+v);sc.add(g)
 const pi=Math.PI,half=pi*.5,tau=pi*2,sides=[-1,1]
 const dark=0x0e171c,turq=0x16756f,slate=0x2b3941,patina=0x114443,ivory=0xf4dba2,
  oak=0x723317,walnut=0x3a2018,copper=0xb16128,gold=0xf1b968,silver=0xd3d2bc,
  ruby=0xc22f1a,teal=0x74fff6,coal=0x241a18
 const two=0x37514d,ink=0x16314c,skin=0xefcb80
 const unit=t=>Math.max(0,Math.min(1,t))
 const smooth=t=>(t=unit(t),t*t*(3-2*t))
 const mix=(a,b,t)=>a+t*(b-a)
 let seed=45823
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const blocks=own(new T.BoxGeometry()),coin=own(new T.CylinderGeometry(.5,.5,1,36)),
  rod=own(new T.CylinderGeometry(.5,.5,1,12)),plane=own(new T.PlaneGeometry()),
  ball=own(new T.SphereGeometry(.5,12,8))
 const paint=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.496,metalness:.135}))
 const brass=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.256,metalness:.573}))
 const lit=own(new T.MeshBasicMaterial({vertexColors:true}))
 function group(p,name,x=0,y=0,z=0){
  const a=new T.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 function mesh(p,geo,mat,name,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 // Fusion is local to each pivot. An entire handset, lid or stamped coin
 // draws as one or two opaque surfaces regardless of the number of fittings.
 const temp=new T.Object3D(),nc=new T.Matrix3(),vec=new T.Vector3(),rgb=new T.Color(),batches=new Map()
 function part(p,geo,c,x,y,z,w,h,d,mat=paint,rx=0,ry=0,rz=0){
  const key=p.id+'-'+mat.id
  if(!batches.has(key))batches.set(key,{p,mat,verts:[],norm:[],tints:[],faces:[]})
  const {verts,norm,tints,faces}=batches.get(key)
  const v=geo.attributes.position,n=geo.attributes.normal,idx=geo.index,offset=verts.length/3
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');temp.scale.set(w,h,d)
  temp.updateMatrix();nc.getNormalMatrix(temp.matrix)
  rgb.setHex(c)
  if(mat===lit)rgb.multiplyScalar(1.696)
  for(let k=0;k<v.count;k++){
   vec.fromBufferAttribute(v,k).applyMatrix4(temp.matrix)
   verts.push(vec.x,vec.y,vec.z)
   vec.fromBufferAttribute(n,k).applyNormalMatrix(nc)
   norm.push(vec.x,vec.y,vec.z);tints.push(rgb.r,rgb.g,rgb.b)
  }
  for(let j=0;j<(idx?idx.count:v.count);j++)faces.push(offset+(idx?idx.getX(j):j))
 }
 function weld(){
  for(const {p,mat,verts,norm,tints,faces} of batches.values()){
   const geo=own(new T.BufferGeometry())
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
   geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
   geo.setIndex(faces);geo.computeBoundingSphere()
   mesh(p,geo,mat,mat===brass?'Burnished':mat===paint?'Enamel':'Pilot lamps')
  }
  batches.clear()
 }
 const box=(p,c,...a)=>part(p,blocks,c,...a)
 const disk=(p,c,x,y,z,d,h,m=brass,rx=0,rz=0)=>part(p,coin,c,x,y,z,d,h,d,m,rx,0,rz)
 const tube=(p,c,x,y,z,d,h,m=brass,rx=0,rz=0)=>part(p,rod,c,x,y,z,d,h,d,m,rx,0,rz)
 const oval=(p,c,x,y,z,w,h,d,m=paint,rx=0,ry=0,rz=0)=>part(p,ball,c,x,y,z,w,h,d,m,rx,ry,rz)
 function ring(p,c,x,y,z,r,a,m=brass,rx=half,ry=0){
  part(p,own(new T.TorusGeometry(r,a,6,36)),c,x,y,z,1,1,1,m,rx,ry)
 }
 function turn(p,c,x,y,z,scale,profile,m=paint){
  const arr=profile.map(([r,y])=>new T.Vector2(r,y))
  part(p,own(new T.LatheGeometry(arr,40)),c,x,y,z,scale,scale,scale,m)
 }
 function curve(p,c,points,r,m=brass,n=22){
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  part(p,own(new T.TubeGeometry(path,n,r,7,false)),c,0,0,0,1,1,1,m)
 }
 function rounded(p,c,x,y,z,w,h,d,r,m=paint){
  const X=w/2,Z=d/2,q=new T.Shape()
  q.moveTo(-X+r,-Z);q.lineTo(X-r,-Z);q.quadraticCurveTo(X,-Z,X,-Z+r)
  q.lineTo(X,Z-r);q.quadraticCurveTo(X,Z,X-r,Z);q.lineTo(-X+r,Z)
  q.quadraticCurveTo(-X,Z,-X,Z-r);q.lineTo(-X,-Z+r);q.quadraticCurveTo(-X,-Z,-X+r,-Z)
  const t=Math.min(h*.146,.0024)
  const geo=own(new T.ExtrudeGeometry(q,{depth:h-2*t,curveSegments:5,bevelThickness:t,bevelSize:t,bevelSegments:2}))
  part(p,geo,c,x,y+t-h/2,z,1,1,1,m,-half)
 }
 function canvas(w,h,draw){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  const context=c.getContext('2d')
  draw(context,w,h)
  const tex=own(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
 }
 function sign(p,name,x,y,z,w,h,map,rx=-half,rz=pi,light=.89){
  const m=own(new T.MeshBasicMaterial({map,color:new T.Color().setScalar(light)}))
  const a=mesh(p,plane,m,name,x,y,z)
  a.rotation.set(rx,0,rz);a.scale.set(w,h,1);return a
 }
 function text(g,str,x,y,w,px,color,family='monospace',weight='bold'){
  g.fillStyle=color;g.font=weight+' '+px+'px '+family
  g.textAlign='center';g.textBaseline='middle';g.fillText(str,x,y,w)
 }
 function stock(g,w,h,color='#f1d9a5'){
  g.fillStyle=color;g.fillRect(0,0,w,h)
  for(let j=0;j<Math.floor(w*h/22);j++){
   g.fillStyle=j%2?'rgba(38,16,6,.079)':'rgba(251,254,231,.17)'
   g.fillRect(random()*w,random()*h,random()*3+.61,random()*.8+.48)
  }
 }
 const table=group(g,'Table frame'),desk=group(g,'Receipt rail',0,.805,0)
 const chair=group(g,'Eli / sliding chair'),host=group(g,'Kit / opposite chair',0,0,1.072)
 host.rotation.y=pi
 for(const n of sides){
  box(table,slate,.24*n,.047,.014,.065,.042,l-.12,brass)
  box(table,gold,.24*n,.069,.01,.031,.004,l-.19,brass)
  for(let k=-4;k<=4;k++)disk(table,copper,.24*n,.074,.268*k,.012,.006)
  box(table,dark,.327*n,.372,.028,.072,.678,1.184)
  box(table,walnut,.327*n,.366,.044,.114,.591,.74)
  box(table,copper,.327*n,.108,.034,.132,.048,1.138,brass)
  for(const a of [chair,host]){
   for(const b of sides){
    const X=n*.18,Z=b*.168
    tube(a,dark,X,.236,Z,.036,.379)
    tube(a,gold,X,.117,Z,.041,.044)
    tube(a,copper,X,.081,Z,.047,.03)
   }
   tube(a,dark,n*.2,.674,-.191,.029,.493)
   tube(a,gold,n*.2,.852,-.191,.03,.049)
   tube(a,gold,n*.195,.277,0,.017,.353,brass,half)
  }
 }
 for(const a of [chair,host]){
  rounded(a,walnut,0,.419,0,.467,.064,.429,.068)
  rounded(a,gold,0,.451,0,.457,.012,.416,.05,brass)
  rounded(a,a===chair?turq:0x953a20,0,.48,0,.449,.058,.414,.063)
  box(a,oak,0,.775,-.201,.455,.243,.043)
  box(a,a===chair?patina:0x722816,0,.773,-.168,.36,.194,.028)
  for(let i=-3;i<=3;i++){
   box(a,gold,.06*i,.707,-.224,.002,.052,.003,brass)
   disk(a,gold,.054*i,.858,-.226,.009,.004,brass,half)
  }
 }
 rounded(desk,dark,0,-.076,.061,w-.025,.07,1.528,.091)
 rounded(desk,copper,0,-.044,.061,w-.019,.017,1.529,.087,brass)
 rounded(desk,oak,0,-.021,.061,w-.031,.037,1.521,.083)
 const timber=canvas(1024,1280,(ctx,W,H)=>{
  ctx.fillStyle='#743720';ctx.fillRect(0,0,W,H)
  for(let j=0;j<4800;j++){
   let r=random()
   ctx.fillStyle=r>.48?'rgba(255,165,91,.071)':'rgba(39,15,18,.117)'
   const y=random()*H,span=random()*1.4+.2
   for(let i=0;i<24;i++)ctx.fillRect(i*W/24,y+.71*Math.sin(i*.47+y),W/24+1,span)
  }
  for(let j=1;j<=10;j++){
   ctx.fillStyle='#42201a';ctx.fillRect(0,H*j/11,W,1.65)
   ctx.fillStyle='#a36340';ctx.fillRect(0,H*j/11+1.65,W,1)
  }
 })
 sign(desk,'Waxed boards',0,.0003,.061,1.151,1.469,timber,-half,pi,.55)
 // The left place is set with a folded mat. Hairline brass lines record
 // wear at the two spots where the penny tray and pencil rest.
 rounded(desk,patina,0,.0039,-.291,1.106,.007,.674,.022)
 for(const n of sides){
  box(desk,0xcf9568,.531*n,.008,-.291,.0017,.001,.624,brass)
  box(desk,copper,0,.008,-.291+n*.316,1.052,.001,.0017,brass)
 }

 // The hatch has 172 mm clearance. Brass posts stay in the fixed island
 // footprint. Both surfaces carry condensation and cold vertical fluting.
 const divider=group(desk,'Rain glass',0,0,.16),time={value:0}
 for(const n of sides){
  box(divider,dark,n*.541,.46,0,.037,.92,.047,brass)
  box(divider,gold,n*.541,.46,-.027,.019,.874,.012,brass)
  box(divider,dark,0,.546+n*.361,0,1.106,.027,.052,brass)
  box(divider,copper,0,.546+n*.361,-.027,1.116,.012,.014,brass)
  box(divider,n<0?0xffb457:teal,0,.543+n*.345,-.021,1.058,.004,.004,lit)
  for(const y of [.197,.443,.678,.893])disk(divider,gold,n*.54,y,-.035,.012,.007,brass,half)
  for(const h of [.31,.336])box(divider,ivory,n*.386,h,0,.271,.003,.009,brass)
 }
 const windowMat=own(new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock:time},
  vertexShader:'varying vec2 pt;varying vec3 view;void main(){vec4 p=modelMatrix*vec4(position,1.);view=cameraPosition-p.xyz;pt=uv;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
   'uniform float clock;varying vec2 pt;varying vec3 view;',
   'float hash(float a){return fract(sin(a*173.161)*7421.261);}',
   'void main(){float x=pt.x*53.;vec3 ray=normalize(view);float n=hash(floor(x));',
   'vec2 cell=fract(vec2(x,pt.y*3.2+clock*(.036+n*.121)+n*14.))-.5;',
   'float drops=1.-smoothstep(.102,.185,length(cell*vec2(1.,4.32)));',
   'float runoff=(1.-smoothstep(.011,.056,abs(cell.x)))*max(0.,cell.y)*1.38;',
   'float bead=pow(.5+.5*cos(x*3.14159+ray.x),6.);',
   'float sky=pow(.5+.5*cos(31.*pt.x+ray.x-5.*pt.y),5.)*.7;',
   'float haze=smoothstep(.23,.66,pt.y);float edge=pow(1.-abs(ray.z),2.);',
   'vec3 col=mix(vec3(.058,.218,.287),vec3(.79,.317,.087),sky)+vec3(.16,.396,.432)*bead;',
   'col+=.644*drops+runoff*.35;float alpha=.125+.11*sky+.28*haze+.224*bead+.36*edge+.55*drops+.31*runoff;',
   'gl_FragColor=vec4(col,clamp(alpha,.0,.92));}'
  ].join('\n')
 }))
 const pane=mesh(divider,plane,windowMat,'Flutes and droplets',0,.546,0)
 pane.scale.set(1.063,.711,1);pane.renderOrder=2
 box(divider,dark,.364,.751,-.023,.277,.151,.036)
 sign(divider,'Booth plate',.364,.75,-.043,.269,.143,canvas(424,222,(g,W,H)=>{
  stock(g,W,H,'#15262a');text(g,'04',212,87,352,142,'#ffbc5f','Georgia,serif')
  text(g,'L A M P L I G H T',212,183,350,24,'#ffdda6')
 }),0,pi,1.29).rotation.set(0,pi,0)
 // Steam curls in two intersecting sheets. The broth, ceramic profile, foot,
 // scallions, bread, spoon and the two place settings are all geometry.
 const steamMat=own(new T.ShaderMaterial({
  uniforms:{clock:time},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 pos;void main(){pos=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:[
   'uniform float clock;varying vec2 pos;void main(){float y=pos.y,x=pos.x-.5;',
   'float t=y*11.-clock*1.74;float fog=0.;',
   'for(int i=0;i<3;i++){float k=float(i);float z=x+.124*(k-1.)+(.049+.038*k)*sin(t+k*2.48);',
   'fog+=exp(-28.*z*z/(.102+y))*(.39+.29*sin(t*.55+k));}',
   'gl_FragColor=vec4(.89,.87,.786,fog*.284*smoothstep(0.,.16,y)*pow(1.-y,1.7));}'
  ].join('\n')
 }))
 function vapor(p,x,y,z,h){
  for(const n of [0,1]){
   const a=mesh(p,plane,steamMat,'Warm vapour',x,y+h*.5,z)
   a.rotation.y=half*n;a.scale.set(h*.67,h,1);a.renderOrder=3
  }
 }
 const stew=group(desk,'Night stew',-.435,.009,-.159)
 turn(stew,0xeac998,0,0,0,1,[[0,.005],[.058,.002],[.063,.014],[.086,.033],[.106,.071],[.118,.11],[.115,.116],[.11,.115],[.072,.045],[.041,.021],[0,.018]])
 ring(stew,ruby,0,.115,0,.115,.0037)
 ring(stew,turq,0,.083,0,.111,.003)
 disk(stew,0x8b3b16,0,.099,0,.212,.008,paint)
 for(let j=0;j<39;j++){
  const r=.097*Math.sqrt(random()),a=random()*tau
  oval(stew,[0xc25f21,0xc68d50,0x499138,0x6d3214][j%4],r*Math.sin(a),.104,r*Math.cos(a),.022,.009,.012,paint,0,a)
 }
 const fumes=group(stew,'Warmth')
 vapor(fumes,0,.103,0,.382)
 curve(stew,silver,[[-.048,.09,-.036],[-.071,.141,-.059],[-.091,.164,-.13],[-.097,.199,-.169]],.0053)
 oval(stew,silver,-.099,.195,-.169,.022,.009,.064,brass,.55)
 function cup(name,x,z,hue,y=.011){
  const p=group(desk,name,x,y,z)
  const body=group(p,'Cup'),drink=group(p,'Tea')
  disk(p,ivory,0,.003,0,.157,.008,paint);ring(p,copper,0,.011,0,.073,.003)
  turn(body,hue,0,.009,0,1,[[0,0],[.039,.002],[.048,.021],[.051,.103],[.049,.109],[.045,.108],[.04,.022],[0,.021]])
  disk(drink,0x682d10,0,.103,0,.092,.004,paint)
  ring(body,ivory,0,.117,0,.049,.003)
  curve(body,hue,[[.041,.1,0],[.07,.102,0],[.081,.073,0],[.072,.043,0],[.044,.039,0]],.0074,paint)
  vapor(drink,0,.104,0,.236)
  return p
 }
 const tea=cup('Eli / blue cup',-.445,-.457,turq),farCup=cup('Kit / small cup',.403,.381,0xc75423,.001)
 const extra=cup('Eve / spare cup',.386,.682,ivory,.001)
 const drying=[tea,farCup].map(p=>[p.getObjectByName('Cup'),p.getObjectByName('Tea')])
 const book=group(desk,'Eve / bookmark',.104,.005,.465)
 book.rotation.y=.13
 rounded(book,patina,0,.003,0,.316,.008,.22,.007)
 for(const n of sides){
  box(book,ivory,n*.076,.013,0,.149,.011,.204)
  for(let i=0;i<21;i++)box(book,walnut,n*.076,.019,.081-.008*i,.099+.019*random(),.0005,.0016)
 }
 box(book,ruby,.007,.021,-.021,.011,.002,.226)
 disk(book,ivory,-.086,.067,.027,.079,.094,paint)
 disk(book,gold,-.086,.118,.027,.084,.013)
 disk(book,turq,-.086,.127,.027,.028,.011)
 const newTin=group(desk,'Next collection',.168,.027,-.185)
 disk(newTin,ruby,0,.027,0,.148,.055,paint)
 disk(newTin,gold,0,.056,0,.158,.011)
 disk(newTin,ruby,0,.063,0,.147,.005,paint)
 sign(newTin,'Puddings',0,.066,0,.128,.052,canvas(512,206,(c,W,H)=>{
  stock(c,W,H,'#efdda6');text(c,'PUDDINGS',256,105,474,91,'#95321d','Georgia,serif')
 }))
 const threepence=group(desk,'Three for later',.171,.012,-.296)
 for(const n of [-1,0,1]){
  disk(threepence,copper,n*.049,0,0,.045,.004)
  ring(threepence,gold,n*.049,.002,0,.018,.0015)
 }
 const bread=group(desk,'Two pieces of bread',-.398,.01,.414)
 disk(bread,ivory,0,.006,0,.224,.012,paint)
 const crust=group(bread,'Larger piece')
 for(const n of sides){
  const a=n===1?crust:bread
  oval(a,0xd48d48,.045*n,.03,0,n===1?.094:.077,.052,n===1?.153:.123,paint,0,n*.16)
  for(let j=-1;j<=1;j++)oval(a,skin,.042*n,.054,.026*j,.063,.009,.013,paint,0,n*.37)
 }
 const warm=group(desk,'The warm side',-.416,.015,.68)
 box(warm,oak,0,-.012,0,.31,.014,.123)
 sign(warm,'Saved for Eli',0,-.004,0,.301,.109,canvas(672,216,(c,W,H)=>{
  stock(c,W,H)
  text(c,'I SAVED YOU',336,66,564,64,'#153744','sans-serif')
  text(c,'THE WARM SIDE.',336,146,576,73,'#153744','sans-serif')
 }))
 // Booth four's wall-phone folds forward over its cradle. Brass keys are
 // individually turned and the coil below is continuous.
 const phone=group(desk,'Booth 04 / local extension',.404,.009,-.044)
 rounded(phone,dark,0,.019,0,.226,.036,.233,.036)
 rounded(phone,turq,0,.047,.014,.211,.036,.193,.028)
 box(phone,two,0,.104,.014,.21,.084,.157,paint,-.196)
 box(phone,0xb37a34,0,.152,.025,.194,.017,.168,brass,-.196)
 for(let row=0;row<4;row++)for(let k=-1;k<=1;k++){
  const y=.168+.0059*row,z=-.024+.029*row
  disk(phone,dark,k*.044,y-.006,z,.029,.007,paint,-.196)
  disk(phone,k===1&&!row?ruby:gold,k*.044,y,z,.021,.014,brass,-.196)
  disk(phone,ivory,k*.044,y+.007,z,.006,.002,paint,-.196)
 }
 const hook=group(phone,'Receiver',0,.2,.093)
 curve(hook,dark,[[-.102,.014,-.021],[-.068,.047,0],[0,.056,.007],[.072,.046,0],[.102,.014,-.021]],.018,paint)
 for(const n of sides){
  disk(hook,patina,n*.104,.013,-.021,.057,.042,paint)
  disk(hook,gold,n*.104,.004,-.021,.06,.013,brass)
  disk(hook,dark,n*.104,-.003,-.021,.053,.006,paint)
 }
 const cord=Array.from({length:110},(_,i)=>[.118+.013*Math.sin(i*.882),.195-.159*i/109+.008*Math.cos(i*.882),.073-.133*i/109])
 curve(phone,coal,cord,.0033,paint,163)
 sign(phone,'Carbon dial',0,.071,-.086,.176,.044,canvas(496,112,(c,W,H)=>{
  stock(c,W,H,'#101b1b');text(c,'04   /   LOCAL',248,56,436,57,'#ffe8a2')
 }),0,0,1.24).rotation.set(0,pi,0)
 const amber=group(phone,'Line lamp',.078,.161,-.024)
 disk(amber,0xff5135,0,0,0,.023,.014,lit)

 // Unlike the clerk's receipt, both halves of the invitation travel with
 // the biscuit tin. Its cover has real thickness and a pin at the back.
 const tin=group(desk,'Kit / biscuit tin',-.121,.009,-.176)
 rounded(tin,copper,0,.004,0,.316,.008,.211,.024,brass)
 rounded(tin,patina,0,.009,0,.305,.006,.2,.021)
 for(const s of sides){
  box(tin,turq,0,.028,.101*s,.29,.042,.005,brass)
  box(tin,gold,0,.049,.101*s,.293,.003,.006,brass)
  box(tin,turq,.153*s,.028,0,.005,.042,.179,brass)
  box(tin,gold,.153*s,.049,0,.006,.003,.181,brass)
  for(const t of sides){
   tube(tin,patina,.145*s,.027,.091*t,.022,.047)
   tube(tin,gold,.145*s,.048,.091*t,.022,.003)
  }
  tube(tin,gold,.09*s,.051,.105,.012,.057,brass,0,half)
 }
 tube(tin,dark,0,.051,.105,.007,.267,brass,0,half)
 box(tin,gold,0,.027,-.109,.052,.014,.009,brass)
 const lid=group(tin,'Hinged lid',0,.051,.105)
 rounded(lid,gold,0,.006,-.105,.322,.015,.218,.023,brass)
 rounded(lid,patina,0,.014,-.105,.313,.008,.208,.024)
 box(lid,gold,0,-.005,-.216,.038,.029,.005,brass)
 disk(lid,copper,0,-.007,-.221,.011,.006,brass,half)
 sign(lid,'Shortbread',0,.019,-.105,.28,.172,canvas(704,432,(c,W,H)=>{
  stock(c,W,H,'#153a38')
  for(const t of [12,24]){
   c.fillStyle='#dfa752'
   for(const s of [0,1]){
    c.fillRect(t,s?H-t:t,W-2*t,3)
    c.fillRect(s?W-t:t,t,3,H-2*t)
   }
  }
  text(c,'C O P P E R   B A N K',352,89,540,33,'#d9b471')
  text(c,'Lamplight',352,186,567,128,'#ffe7ac','Georgia,serif','italic')
  text(c,'SHORTBREAD',352,285,568,66,'#f5cd76','Georgia,serif')
  text(c,'S A L T E D    B U T T E R',352,359,511,26,'#e6bd73')
 }),-half,pi,.92)
 const taped=sign(lid,'For Eli',-.091,.02,-.162,.115,.05,canvas(336,146,(c,W,H)=>{
  stock(c,W,H,'#f9daa2')
  text(c,'ELI',168,76,274,101,'#19384b','Georgia,serif','bold italic')
 }))
 taped.rotation.set(-half,0,pi-.128)
 const invite=sign(lid,'An invitation from Kit',0,-.003,-.105,.291,.18,canvas(792,490,(c,W,H)=>{
  stock(c,W,H)
  text(c,'ELI',396,58,572,68,'#164142','Georgia,serif')
  text(c,'WOULD YOU COME TO TEA WITH ME?',396,134,722,49,'#153747')
  text(c,'KIT',396,211,580,72,'#153747','Georgia,serif')
  c.fillStyle='#c07939';c.fillRect(42,265,708,3)
  text(c,'I AM',116,357,125,43,'#153747')
  text(c,'ASKING',408,353,403,119,'#9b3221','Georgia,serif')
  text(c,'THIS',689,327,103,39,'#153747')
  text(c,'TIME.',689,381,112,39,'#153747')
 }),half,pi,1)
 for(const s of sides)box(lid,gold,.141*s,-.005,-.105,.006,.004,.068,brass)

 // The slide previews the two sources separately. Copper and nickel pennies
 // never share a position in the saucer. Each copper piece has a different die.
 const tray=group(desk,'Sixpence / enamel saucer',.169,.01,-.188)
 turn(tray,ivory,0,0,0,1,[[0,.001],[.084,.001],[.091,.006],[.119,.031],[.118,.037],[.114,.037],[.109,.033],[.084,.013],[0,.013]])
 ring(tray,turq,0,.036,0,.117,.003)
 ring(tray,copper,0,.013,0,.081,.0018)
 const split=group(desk,'Brass register',.229,.009,-.438)
 rounded(split,copper,0,.012,0,.373,.024,.176,.023,brass)
 rounded(split,dark,0,.026,0,.362,.008,.161,.02)
 box(split,walnut,0,.033,0,.302,.003,.02)
 for(const s of sides)tube(split,gold,0,.035,s*.011,.005,.31,brass,0,half)
 for(let i=-1;i<2;i++){
  disk(split,i===0?teal:gold,i*.124,.037,0,.022,.004,lit)
  for(let j=-2;j<=2;j++)box(split,gold,i*.124+j*.011,.031,.025,.002,.002,j?.006:.013,brass)
 }
 for(const [z,txt] of [[.053,'KIT      EACH      ELI'],[-.051,'6 / 0    3 / 3    0 / 6']]){
  sign(split,'Choices',0,.032,z,.332,.035,canvas(840,88,(c,W,H)=>{
   stock(c,W,H,'#121a1c');text(c,txt,420,44,816,61,'#ffe4ac')
  }))
 }
 const slide=group(split,'Thumb slide')
 rounded(slide,gold,0,.045,0,.058,.021,.045,.008,brass)
 for(let j=-3;j<=3;j++)box(slide,j===0?teal:copper,j*.006,.056,0,.002,.002,.036,j===0?lit:brass)
 const coins=[],eliCoins=[],states=[],taps=[0,.072,.127,.229,.311,.394]
 for(let j=0;j<6;j++){
  const angle=j*pi/3+.222
  const homeX=tin.position.x+(.078-.078*(j%3)),paidX=tray.position.x+.055*Math.cos(angle)
  const offsetZ=j<3?.039:-.039,paidZ=tray.position.z+.055*Math.sin(angle)
  states.push({homeX,paidX,offsetZ,paidZ,f:0,e:0})
  for(const kit of [true,false]){
   const groupName=kit?'Kit / ':'Eli / '
   const p=group(desk,groupName+'Penny '+(1+j))
   const face=kit?0xe99452:silver,edge=kit?0x913414:0x515d6d
   disk(p,edge,0,0,0,.046,.004)
   disk(p,face,0,.002,0,.043,.002)
   ring(p,edge,0,.003,0,.018,.001)
   const n=kit?j+3:6
   for(let k=0;k<n;k++){
    const a=tau*k/n
    box(p,edge,.009*Math.sin(a),.0035,.009*Math.cos(a),.002,.001,.011,brass,0,a)
   }
   tube(p,gold,0,.004,0,.006,.001)
   ;(kit?coins:eliCoins).push(p)
  }
 }

 // The brass bar and break line are separate. Stages are reversible until
 // the tear completes, so a paused drag restores to the very same tooth.
 const pad=group(desk,'Register pad',-.127,.009,-.451)
 rounded(pad,walnut,0,.005,0,.313,.009,.254,.013)
 box(pad,skin,0,.011,0,.295,.004,.207)
 box(pad,dark,0,.016,.107,.267,.008,.026)
 box(pad,gold,0,.021,.107,.204,.009,.021,brass)
 for(let i=-3;i<=3;i++)tube(pad,patina,.008*i,.026,.107,.005,.003)
 const chip=group(pad,'Press playback')
 disk(chip,teal,-.086,.026,.107,.013,.005,lit)
 box(pad,gold,0,.017,-.064,.312,.008,.009,brass)
 const tab=group(pad,'Simon / kitchen tab',0,.016,-.09)
 box(tab,skin,0,0,0,.291,.003,.04)
 sign(tab,'Kitchen tab',0,.002,0,.29,.039,canvas(848,114,(c,W,H)=>{
  stock(c,W,H);text(c,'TABLE 4    ONE STEW    SIXPENCE',424,57,795,47,'#48271c')
 }))
 const rip=[]
 for(let i=0;i<3;i++){
  const r=group(pad,'Perf '+i,.097*(1-i),.021,-.064)
  for(let j=-3;j<=3;j++){
   box(r,ivory,j*.0137,.001,0,.01,.001,.006)
   box(tab,ivory,.097*(1-i)+j*.0137,.0001,.021,.009,.002,.004)
  }
  rip.push(r)
 }
 const paper=group(pad,'Eli / guest copy',0,.016,.015)
 box(paper,ivory,0,0,0,.291,.003,.151)
 sign(paper,'Guest copy',0,.002,0,.29,.15,canvas(800,416,(c,W,H)=>{
  stock(c,W,H,'#f1e1ba')
  text(c,'LAMPLIGHT     GUEST COPY',400,53,716,51,'#85482f')
  c.fillStyle='#a35737';c.fillRect(28,96,W-56,4)
  c.fillStyle='#ac9878'
  for(let j=0;j<3;j++)c.fillRect(33,197+88*j,W-66,2)
 }))
 // An actual stroke path, not a fade on a finished signature. The same
 // vertices set the pencil tip position and the visible length of the ink.
 const graphite=own(new T.MeshBasicMaterial({color:0x1f3446,side:T.DoubleSide}))
 const glyph={
  A:'0612203246 1333',C:'4130100105163645',D:'06003041453606',E:'40000646 0333',
  H:'0006 4046 0343',I:'0040 2026 0646',L:'000646',N:'06004640',O:'011030414536160501',
  R:'06003041423303 2346',S:'40100102133344453606',T:'0040 2026',Y:'002340 2326',
  a:'42464332120305163645',d:'4046 4332120305163645',e:'04444332120305163645',
  g:'4246372808 4332120305163645',h:'00060312324346',i:'2226 2021',
  l:'10152636',n:'02060312324346',o:'031232434536160503',p:'0208 0312324345361605',
  s:'4212031344453606',u:'02051636454246',w:'0216243642',y:'0205163643 4246372808',
  '.':'1526',',':'2517','?':'01103041422324 2526'
 }
 function sentence(value,y,r){
  const result=[],a=6.1
  let x=-a*(value.length-1)*r/2-2*r
  for(const letter of value){
   if(letter!==' '){
    for(const piece of glyph[letter].split(' ')){
     const points=[]
     for(let i=0;i<piece.length;i+=2){
      const h=+piece[i+1]
      points.push([x+(+piece[i]+.094*(6-h))*r,y+(3-h)*r])
     }
     result.push(points)
    }
   }
   x+=a*r
  }
  return result
 }
 function sketch(){
  const lines=[ [[-58,-19],[-58,1],[60,1],[60,-19]],[[-21,17],[-13,3],[12,3],[22,17],[-21,17]],
   [[-3,21],[-8,28],[-2,34],[-5,43]],[[9,23],[14,31],[8,41]] ]
  for(const s of [-1,1])for(const path of [[[78,-24],[78,31],[87,31],[87,-24]],[[58,-24],[58,-5],[85,-5]]]){
   lines.push(path.map(([x,y])=>[x*s,y]))
  }
  return lines.map(path=>path.map(([x,y])=>[x*.00128,y*.00122-.022]))
 }
 function strokes(p,label,lines,r){
  const verts=[],tips=[]
  for(const path of lines){
   for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],dist=Math.hypot(u-x,v-z)
    const dx=(u-x)/dist*r,dz=(v-z)/dist*r
    const n=Math.ceil(dist/.0022)
    for(let j=0;j<n;j++){
     const a=mix(x,u,j/n)-dx,b=mix(z,v,j/n)-dz,c=mix(x,u,(j+1)/n)+dx,d=mix(z,v,(j+1)/n)+dz
     for(const [x,z] of [[a-dz,b+dx],[a+dz,b-dx],[c+dz,d-dx],[a-dz,b+dx],[c+dz,d-dx],[c-dz,d+dx]]){
      verts.push(-x,.0027,z)
     }
     tips.push([-c,.0031,d])
    }
   }
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.computeBoundingSphere()
  const a=mesh(p,geo,graphite,label)
  a.userData.tips=tips
  return a
 }
 const signed=strokes(paper,'Yes, please. / Eli',[...sentence('Yes, please.',.001,.00321),...sentence('Eli',-.043,.00417)],.00137)
 const drawn=strokes(paper,'Two chairs and a bowl',sketch(),.00157)
 const note=group(desk,'Pencil note')
 box(note,skin,0,0,0,.265,.003,.137)
 sign(note,'Lamplight / reverse',0,.002,0,.264,.136,canvas(704,384,(c,W,H)=>{
  stock(c,W,H,'#f4deac')
  c.fillStyle='#a9723d';c.fillRect(25,229,W-50,3)
  for(let j=0;j<24;j++)c.fillRect(14+j*28,7,16,5)
 }))
 const question=strokes(note,'Can I still do the chair?',[...sentence('CAN I STILL',.043,.00304),...sentence('DO THE CHAIR?',.007,.00293)],.00128)
 const reply=strokes(note,'I was hoping you would.',sentence('I was hoping you would.',-.042,.0018),.00085)
 const pencil=group(desk,'Short pencil')
 tube(pencil,0xd6751c,0,.082,0,.012,.123,paint)
 for(const t of sides)box(pencil,0xffba57,t*.005,.08,0,.002,.124,.007)
 turn(pencil,skin,0,0,0,1,[[0,.001],[.006,.021],[0,.021]])
 turn(pencil,ink,0,0,0,1,[[0,0],[.0025,.008],[0,.008]])
 tube(pencil,0xe3635c,0,.155,0,.013,.02,paint)
 for(let j=0;j<3;j++)tube(pencil,j===1?copper:gold,0,.14+j*.005,0,.014,.005)
 // Every print is a separate piece of stock. Expose the negatives on
 // demand so an unvisited booth does not pay for any of these textures.
 const prints=[],pictures=[],proofs=new Map()
 const display=(i,w,h,x,y,z,tilt)=>{
  const mount=group(desk,['Above the till','Half the strip','After closing'][i],x,0,z)
  if(i!==1){
   rounded(mount,dark,0,.024,0,.187,.048,.116,.011)
   rounded(mount,copper,0,.049,0,.18,.008,.111,.008,brass)
   box(mount,patina,0,.065,0,.155,.025,.098)
   box(mount,dark,0,.078,-.012,.122,.004,.018)
   box(mount,ivory,0,.087,-.012,.096,.018,.002)
   for(let k=-1;k<=1;k++)tube(mount,gold,k*.032,.08,-.036,.015,.006)
   tube(mount,gold,0,y/2,.026,.018,y)
   box(mount,walnut,0,y,.013,w+.008,.057,.018)
  }
  const paper=group(mount,'Perforated paper',0,y,0)
  paper.rotation.x=tilt
  box(paper,ivory,0,0,0,w,.002,h)
  for(const n of sides)for(let k=0;k<14;k++){
   box(paper,skin,n*(w/2+.001),0,(k-6.5)*h/14,.002,.002,h/20)
  }
  pictures.push(sign(paper,'Photo '+i,0,.0014,0,w,h,null,-half,pi,.94))
  if(i===0){
   const tag=group(paper,'Monday tag',.102,.006,-.037)
   tag.rotation.y=.158
   box(tag,copper,0,0,0,.099,.002,.044,brass)
   sign(tag,'Return date',0,.0013,0,.095,.041,canvas(336,144,(c,W,H)=>{
    stock(c,W,H,'#fbd07a');text(c,'MONDAY',168,77,282,68,'#492614')
   }))
   disk(tag,patina,-.038,.0035,.015,.007,.003)
  }else if(i===1){
   paper.rotation.y=-.105
   for(const n of sides)box(paper,0x111421,-.091,.0022,-.045,.002,.0006,.024,paint,0,n*.75)
  }
  prints.push(mount)
 }
 display(0,.127,.341,-.444,.271,.041,-1.506)
 display(1,.229,.137,-.121,.034,-.176,0)
 display(2,.247,.173,-.403,.188,.047,-1.456)
 function printPhoto(i,sketch){
  const key=i+(sketch&&i!==2?3:0)
  if(proofs.has(key))return proofs.get(key)
  const blue='#10374e',night='#07263f',ice='#afd5cf',mist='#6aafbb',sand='#ecdab4'
  const tex=canvas(i===0?400:800,i===0?1072:i===1?478:560,(c,W,H)=>{
   stock(c,W,H,'#f0e4c9')
   function rect(t,x,y,w,h){c.fillStyle=t;c.fillRect(x,y,w,h)}
   function oval(t,x,y,w,h){
    c.fillStyle=t;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
   }
   function line(t,w,...xy){
    c.strokeStyle=t;c.lineWidth=w;c.beginPath();c.moveTo(xy[0],xy[1])
    for(let k=2;k<xy.length;k+=2)c.lineTo(xy[k],xy[k+1])
    c.stroke()
   }
   function seat(x,y,s){
    c.save();c.translate(x,y);c.scale(s,1)
    rect(night,-35,-23,74,8)
    for(const x of [-29,28])line(night,5,x,-20,x*1.18,20)
    line(night,6,-31,-22,-41,-66,-28,-72)
    rect(blue,-43,-72,29,17)
    line(ice,2,-41,-72,-19,-72)
    c.restore()
   }
   function frame(x,y,w,h,n){
    const crop=i===1?278:360
    c.save();c.translate(x,y);c.scale(w/crop,h/240)
    c.beginPath();c.rect(0,0,crop,240);c.clip()
    if(i===1)c.translate(-22,0)
    rect(blue,0,0,360,240)
    rect(mist,8,0,344,151)
    for(let j=0;j<30;j++){
     const px=j*13,py=random()*91
     rect(j%3?'#4988a0':'#366a85',px,py,11,152-py)
     for(let k=py;k<149;k+=10)if(random()>.46)rect(ice,px,k,6,3)
    }
    oval(ice,278,39,24,24)
    for(const k of [5,69,199,318])rect(night,k,0,6,155)
    for(let k=0;k<53;k++)rect('#defff950',random()*360,random()*134,.9,6+random()*20)
    rect(night,0,149,360,6)
    if(n===4){
     rect('#326981',0,155,360,85)
     for(let k=0;k<100;k++)rect('#5898a3',random()*360,156+random()*83,5+random()*24,.7)
     oval(blue,184,214,164,14)
     seat(73,188,1);seat(286,188,-1)
     rect(night,174,132,13,78);rect(night,144,206,73,6)
     rect(night,96,132,168,11);rect(ice,96,130,168,2)
     oval(ice,177,116,25,15);rect('#357896',151,102,52,11)
     oval(night,177,113,25,5);line(ice,3,188,111,210,97)
    }else{
     // The boy shifts in his seat, but only Eli's sleeve makes the frame.
     c.save()
     if(n===1)c.filter='blur(2.2px)'
     c.translate([17,39,-22,-4][n],n===0?18:0)
     oval(night,224,228,101,83);rect(blue,196,114,48,56)
     oval(ice,221,101,49,55);oval(ice,270,111,9,14)
     oval(night,222,67,57,39)
     for(let k=0;k<9;k++)oval(night,175+12*k,81+random()*13,13,16)
     rect(night,253,93,12,25)
     oval(night,194,113,3,4);oval(night,227,113,3,4)
     line(blue,2,209,115,205,128,211,128)
     if(n===1)oval(blue,211,137,12,6)
     else line(blue,3,201,136,209,140,223,135)
     line(mist,6,172,167,208,186,251,155)
     c.restore()
     oval(night,2,177,99,144)
     line(mist,4,60,45,85,86,104,149,139,232)
     line(blue,24,23,142,50,199,78,240)
     if(n===1)for(let k=0;k<19;k++)rect('#caefef35',random()*200,random()*173,76,3)
     if(n===3){
      c.save();c.translate(162,191);c.rotate(-.112)
      rect(sand,-69,-36,138,82)
      if(sketch){
       c.scale(.73,.7);seat(-45,29,.6);seat(45,29,-.6)
       rect(blue,-32,0,64,6);oval(blue,0,-6,11,7)
      }else text(c,'Eli',0,2,113,65,blue,'Georgia,serif','italic')
      oval(ice,67,19,8,16);oval(ice,-68,13,9,18)
      c.restore()
     }
    }
    for(let k=0;k<1900;k++)rect(k%2?'#dbfff336':'#03142529',random()*360,random()*240,1.4,.93)
    c.restore()
   }
   if(i===0){
    for(let k=0;k<4;k++)frame(20,19+k*251,360,238,k)
    text(c,'L A M P L I G H T   /   0 4',200,1040,363,21,blue)
   }else if(i===1){
    frame(16,20,376,376,1);frame(408,20,376,376,3)
    text(c,'LAMPLIGHT    04    /    02',310,436,492,27,blue)
   }else{
    frame(23,22,754,461,4);text(c,'LAMPLIGHT     /     AFTER CLOSING',400,521,668,29,blue)
   }
  })
  proofs.set(key,tex)
  return tex
 }
 // A clipping rail on the inside of the cover takes the signed copy.
 weld()
 const inside=paper.clone()
 lid.add(inside);inside.position.set(0,-.005,-.105);inside.rotation.x=pi
 const secondMark=inside.getObjectByName(signed.name),secondSketch=inside.getObjectByName(drawn.name)

 const confirmed=new Set(['paid','shared','returned'])
 const posted=new Set(['read','turn','pencilTime','ask','chairNote','yes','mug','upstairs','space','aside','scrape','guest','centre','host','end'])
 const back=new Set(['paidBack','sharedBack','returnedBack'])
 const writing=new Set(['signed','drawn'])
 const telephone=new Set(['eve','new','hearing','ticketBack','escort','saving','friday','askEve','earned','slow','string'])
 const press=new Set(['printer','blank','seal','blue','edge'])
 let last=-1,phaseBefore='',slider=0
 function reveal(ink,progress){
  const tips=ink.userData.tips,n=Math.floor(progress*tips.length)
  ink.geometry.setDrawRange(0,n*6)
  return tips[Math.max(0,n-1)]
 }
 function step(b,pose={},photo=-1){
  for(let i=0;i<3;i++)prints[i].visible=photo===i
  if(pictures[photo]){
   const mat=pictures[photo].material,map=printPhoto(photo,b?.mark==='sketch')
   if(mat.map!==map){mat.map=map;mat.needsUpdate=true}
  }
  const phase=pose.phase||b?.node||'',t=pose.time||0,seconds=pose.seconds??10
  const send=unit(pose.send||0),seat=unit(pose.seat||0),write=unit(pose.write??1)
  const progress=unit(pose.progress??1)
  time.value=t
  chair.position.z=-.929-.213*unit(pose.chair||0)
  const travel=smooth((send-.17)/.66)
  tin.position.z=mix(-.176,.423,travel)
  tin.position.y=.009-.007*travel+.016*Math.sin(travel*pi)
  lid.rotation.x=2.216*unit(pose.open||0)*(1-smooth(send/.17)+smooth((send-.83)/.17))
  const tear=b?.tear||0
  tab.visible=tear<1
  tab.rotation.y=.11*tear
  tab.position.set(.028*tear,.016+.003*tear,-.09-.014*tear)
  for(let j=0;j<3;j++)rip[j].visible=tear<(j+1)/3
  chip.visible=!press.has(phase)||Math.sin(t*25)>.16
  const call=telephone.has(phase)
  amber.visible=call||(phase==='receiver'&&Math.sin(t*17)>.28)
  const lift=call?(phase==='eve'?progress:1):phase==='paper'?1-progress:0
  hook.position.y=.2+.073*lift
  hook.rotation.set(.16*lift,0,-.316*lift)

  // Reconstruct the settled allocation directly on arrival. Only motion
  // between live rail positions needs a small amount of visual history.
  const active=phase==='rail',paid=confirmed.has(phase)
  const fromKit=b&&(active||b.pay)?supperBalance45(b).fromKit:0
  const delta=t-last,amount=active&&last>=0&&delta>0&&delta<.28&&phaseBefore==='rail'?1-Math.exp(-22*delta):1
  last=t;phaseBefore=phase
  slider=mix(slider,(1-(b?.detent??1))*.124,amount)
  slide.position.x=slider
  for(let j=0;j<6;j++){
   const a=states[j],k=coins[j],e=eliCoins[j]
   a.f=mix(a.f,j<fromKit?1:0,amount)
   a.e=mix(a.e,(active||paid)&&j>=fromKit?1:0,amount)
   const pass=paid?smooth((seconds-.796-.031*j)/.38):!active&&b?.pay?1:0
   const hit=paid?unit((seconds-taps[j])/.168):1
   const bounce=Math.sin(hit*pi)*.034*(1-hit)
   k.visible=a.f<.999||pass<1
   e.visible=a.e>.001&&pass<1
   if(k.visible){
    k.position.set(mix(a.homeX,a.paidX,a.f)+.631*pass*a.f,
      mix(tin.position.y+.0145,.0256+bounce+.083*pass,a.f)+.294*(1-a.f)*a.f,
      mix(tin.position.z+a.offsetZ,a.paidZ-.014*pass,a.f))
    k.rotation.set(bounce*5*a.f,j*1.16+.52*a.f,a.f*(1-a.f)*4.22)
   }
   if(e.visible){
    e.position.set(mix(.088+.052*j,a.paidX+.631*pass,a.e),
      mix(.017,.0256+bounce+.083*pass,a.e)+.468*(1-a.e)*a.e,
      mix(-.588,a.paidZ-.014*pass,a.e))
    e.rotation.set(bounce*8,j*.711+.822*a.e,a.e*(1-a.e)*5.13)
   }
  }
  // The writing is a physical insert beneath the latch, so opening the
  // same tin later still shows the response chosen on the first visit.
  const sent=!!(b?.done||posted.has(phase)||(back.has(phase)&&send>=.17))
  const name=b?.mark==='name',drawing=b?.mark==='sketch'
  inside.visible=sent;invite.visible=!sent;paper.visible=!sent
  signed.visible=secondMark.visible=name
  drawn.visible=secondSketch.visible=drawing
  const signing=writing.has(phase)
  const markTip=reveal(name?signed:drawn,signing?write:1)
  const kitWriting=phase==='pencilTime',answer=phase==='yes'&&b.note
  note.visible=!!(sent&&!back.has(phase)&&phase!=='read'&&phase!=='turn')
  const side=smooth((send-.09)/.207)
  note.scale.x=mix(1,.9,side)
  note.position.set(mix(-.127,.165,side),
   mix(.025,.003,travel)+.056*Math.sin(send*pi),mix(-.436,.441,travel))
  const tip=reveal(question,kitWriting?write:1)
  reply.visible=!!b?.note
  const answerTip=reveal(reply,answer?write:1)
  const point=kitWriting?tip:answer?answerTip:markTip
  const pressDown=(signing||kitWriting||answer)?smooth(write*18)*smooth((1-write)*16):0
  const origin=signing?null:note.position
  const X=origin?origin.x:pad.position.x,Y=origin?origin.y:pad.position.y+paper.position.y,Z=origin?origin.z:pad.position.z+paper.position.z
  // The pencil rides through the slot beside the tin, then travels back
  // with the question. The graphite point follows the drawn geometry.
  const parkX=mix(-.306,.057,side),parkZ=mix(-.535,.356,travel)
  pencil.position.set(mix(parkX,X+point[0]*(origin?note.scale.x:1),pressDown),
   mix(.018+.096*Math.sin(pi*send),Y+point[1],pressDown)+.066*Math.sin(pi*pressDown),
   mix(parkZ,Z+point[2],pressDown))
  pencil.rotation.set(mix(half,-.54-.05*Math.sin(t*11),pressDown),0,-pressDown*.482)
  const quiet=b?.place==='quiet',placing=['mug','upstairs','space'].includes(phase)
  const later=!!b?.visit,drain=later&&quiet
  fumes.visible=!later&&photo<0
  for(const [body,drink] of drying){
   body.rotation.x=drain?pi:0;body.position.y=drain?.13:0;drink.visible=!drain
  }
  if(drain)tea.position.set(.21,.001,.381)
  else tea.position.set(-.445,.011,-.457)
  book.visible=later&&!quiet
  newTin.visible=later&&b.pay==='kit'
  threepence.visible=later&&b.pay==='share'
  extra.visible=!!b?.place&&!drain
  extra.position.set(quiet?-.421:.386,.001+(placing?.093*(1-progress):0),quiet?.68:.682)
  warm.visible=seat>0&&!later
  warm.position.set(.164,.091+.128*(1-seat),-.223)
  warm.rotation.x=-.885
  const across=b?.pay==='share'&&!b?.visit?seat:0
  crust.position.set(.042*across,.036*Math.sin(across*pi),-.397*across)
  crust.rotation.y=across*-.92
 }
 function dispose(){
  g.removeFromParent()
  for(const item of assets)item.dispose()
  assets.clear()
  g.clear()
 }
 step(null)
 return {step,g,desk,tin,lid,invite,inside,coins,eliCoins,slide,chair,tab,rip,
  signed,drawn,pencil,question,note,reply,extra,warm,prints,pictures,dispose}
}
