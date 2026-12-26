// Station Six / passenger hardware. The facing of each part is local +Z.
// Fixed fittings are grouped by finish. Only moving mechanisms need pivots.
function fares39(T,sc){
 const resources=new Set(),own=v=>(resources.add(v),v)
 let seed=8304,closed=false
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tau=Math.PI*2,half=tau*.25,sin=Math.sin,cos=Math.cos,V=(...a)=>new T.Vector3(...a)
 function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 const root=group(sc,'Station Six / passenger hardware')
 const bank=group(root,'Cloakroom',-3.12,0,6.1),desk=group(root,'Fare press',3.12,0,8.2),booth=group(root,'Night line',-3.12,0,10.6)
 bank.rotation.y=booth.rotation.y=half;desk.rotation.y=-half
 const iron=0x19262b,black=0x070f14,steel=0x43545c,slate=0x2c3b42,teal=0x126262,green=0x04383d
 const cream=0xffdf9d,amber=0xffaf42,aqua=0x67fbef,bronze=0x986034,gold=0xe0a154,lemon=0xffce7a
 const plum=0x702f26,oxide=0x9d3c26,rust=0x72311e,red=0xab161e,mute=0x87938d
 function texture(w,h,paint){
  if(typeof document==='undefined')return null
  const b=document.createElement('canvas');b.width=w;b.height=h
  const old=seed;paint(b.getContext('2d'),w,h);seed=old
  const t=own(new T.CanvasTexture(b));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 function scuff(p,w,h,n){
  for(let j=0;j<n;j++){
   p.fillStyle='rgba(41,21,10,'+rand()*.27+')'
   p.fillRect(w*rand(),h*rand(),j%55===0?32*rand():1.2+2*rand(),j%55===0?.6:1.1+rand())
  }
 }
 const speck=texture(512,512,(p,w,h)=>{
  p.fillStyle='#fffef9';p.fillRect(0,0,w,h);scuff(p,w,h,21800)
  for(let j=0;j<340;j++){
   p.fillStyle='rgba(59,25,12,'+rand()*.28+')'
   p.fillRect(w*rand(),j%2?0:h,rand()*3,.4+rand()*(j%2?12:-12))
  }
 })
 const finish=(name,metalness,roughness)=>Object.assign(own(new T.MeshStandardMaterial({
  vertexColors:true,metalness,roughness,map:speck,bumpMap:speck,bumpScale:.00026
 })),{name})
 const enamel=finish('Fire enamel',.22,.43),metal=finish('Burnished brass',.47,.32),matte=finish('Bakelite',.03,.73)
 const lit=own(new T.MeshBasicMaterial({vertexColors:true}));lit.name='Indirect light'
 const simple=(name,map,k=1)=>Object.assign(own(new T.MeshBasicMaterial({map,color:new T.Color().setScalar(k)})),{name})
 const proto=[]
 const base=g=>(proto.push(g),g)
 const boxG=base(new T.BoxGeometry()),discG=base(new T.CylinderGeometry(.5,.5,1,20)),ringG=base(new T.TorusGeometry(.463,.037,6,32))
 const knob=base(new T.SphereGeometry(.5,14,10)),bevel=base(new T.BoxGeometry(1,1,1,3,3,3))
 const card=own(new T.PlaneGeometry())
 const batches=new Map(),stage=new T.Object3D(),nmat=new T.Matrix3(),pt=V(),normal=V(),col=new T.Color()
 let parent=bank
 for(let i=0;i<bevel.attributes.position.count;i++){
  pt.fromBufferAttribute(bevel.attributes.position,i)
  for(const a of ['x','y','z'])if(Math.abs(pt[a])<.45)pt[a]=.427*Math.sign(pt[a])
  normal.copy(pt).clampScalar(-.427,.427);pt.sub(normal).normalize()
  bevel.attributes.normal.setXYZ(i,pt.x,pt.y,pt.z)
  pt.multiplyScalar(.073).add(normal)
  bevel.attributes.position.setXYZ(i,pt.x,pt.y,pt.z)
 }
 function stamp(g,x,y,z,w,h,d,c,m=enamel,rx=0,ry=0,rz=0,gain=1){
  const key=parent.id+'/'+m.id
  if(!batches.has(key))batches.set(key,{parent,m,p:[],n:[],u:[],c:[],i:[]})
  const b=batches.get(key),idx=b.p.length/3,A=g.attributes
  stage.position.set(x,y,z);stage.rotation.set(rx,ry,rz,'YXZ');stage.scale.set(w,h,d);stage.updateMatrix()
  nmat.getNormalMatrix(stage.matrix);col.setHex(c).multiplyScalar(gain)
  for(let j=0;j<A.position.count;j++){
   pt.fromBufferAttribute(A.position,j).applyMatrix4(stage.matrix)
   normal.fromBufferAttribute(A.normal,j).applyNormalMatrix(nmat)
   b.p.push(pt.x,pt.y,pt.z);b.n.push(normal.x,normal.y,normal.z);b.u.push(A.uv.getX(j),A.uv.getY(j));b.c.push(col.r,col.g,col.b)
   if(!g.index)b.i.push(idx+j)
  }
  if(g.index)for(const j of g.index.array)b.i.push(idx+j)
 }
 const box=(...a)=>stamp(boxG,...a),soft=(...a)=>stamp(bevel,...a)
 const cap=(x,y,z,r,d,c,m=metal)=>stamp(discG,x,y,z,r,d,r,c,m,half)
 const ring=(x,y,z,r,c,m=metal)=>stamp(ringG,x,y,z,r,r,r,c,m)
 const bar=(x,y,z,w,h,d,c,gain=1.65)=>box(x,y,z,w,h,d,c,lit,0,0,0,gain)
 function pipe(points,r,c,m=matte,n=25,k=7){
  stamp(base(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V(...v))),n,r,k)),0,0,0,1,1,1,c,m)
 }
 function screw(x,y,z,size=.012){
  cap(x,y,z,size,.006,gold);box(x,y,z+.0032,size*.74,.0015,.0008,iron,matte,0,0,rand()*tau)
 }
 function label(name,x,y,z,w,h,text,bg='#102a30',fg='#ffc479',gain=1.05,rot=0,draw){
  const H=Math.min(768,Math.max(86,Math.round(h/w*512)))
  const t=texture(512,H,(p,a,b)=>{
   p.fillStyle=bg;p.fillRect(0,0,a,b);p.strokeStyle=fg;p.lineWidth=2;p.strokeRect(6,6,a-12,b-12)
   p.fillStyle=fg;p.font='bold '+Math.floor(.69*b)+'px "DejaVu Sans Mono",monospace';p.textAlign='center';p.textBaseline='middle'
   if(draw)draw(p,a,b)
   else p.fillText(text,a*.5,b*.54,a*.875)
   scuff(p,a,b,920)
  })
  const o=new T.Mesh(card,simple(name,t,gain))
  o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.z=rot;o.name=name;parent.add(o)
  return o
 }
 // Five columns of pressed steel. The brass barrel of the centre lock and
 // its punched louvres follow the hinge, in both directions.
 box(0,1.319,.029,2.366,2.637,.055,black)
 for(const s of [-1,1]){
  box(1.153*s,1.291,.196,.068,2.582,.387,steel)
  box(1.142*s,1.335,.391,.026,2.494,.02,bronze,metal)
  bar(s*1.144,1.44,.402,.008,1.975,.006,aqua,1.2)
 }
 box(0,2.4,.18,2.287,.26,.361,green)
 box(0,2.63,.202,2.37,.192,.411,iron)
 box(0,2.739,.22,2.395,.039,.438,bronze,metal)
 label('Cloakroom sign',0,2.629,.413,1.38,.16,'L E F T   L U G G A G E')
 for(const s of [-1,1])for(let i=0;i<9;i++)bar(s*(.748+i*.041),2.629,.414,.018,.063,.01,amber)
 for(let i=0;i<5;i++)box(0,.012+i*.565,.206,2.256,.023,.351,slate)
 for(let j=0;j<6;j++)box(-1.12+j*.448,1.427,.21,.014,2.276,.349,green)
 const door=group(bank,'4B / hinge',-.213,1.423,.381)
 const decals=texture(512,1024,(p,w,h)=>{
  p.fillStyle='#d6b074';p.fillRect(0,0,w,h);p.fillStyle='#1c1515'
  p.font='bold 74px monospace';p.textAlign='center';p.textBaseline='middle'
  for(let i=0;i<20;i++)p.fillText(String(5-Math.floor(i/5))+'EABCD'[i%5],(i%4+.5)*128,(Math.floor(i/4)+.5)*128)
  scuff(p,w,h,7000)
 })
 const plate=simple('Locker IDs',decals,.84)
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  const middle=j===2&&i===2
  parent=middle?door:bank
  const x=middle?.213:(i-2)*.448,y=middle?0:.293+j*.565,z=middle?0:.381
  const paint=middle?oxide:[0x335960,0x2c464d,0x284147,0x3d6065][Math.floor(rand()*4)]
  box(x,y,z-.015,.427,.537,.03,paint)
  box(x,y-.01,z+.001,.395,.491,.005,middle?plum:green)
  box(x,y-.01,z+.004,.382,.479,.006,paint)
  for(let k=0;k<5;k++){
   box(x,y+.131+.018*k,z+.009,.247,.008,.007,black)
   box(x,y+.138+.018*k,z+.014,.255,.009,.012,paint)
  }
  box(x,y+.057,z+.012,.124,.069,.015,bronze,metal)
  if(middle)label('4B door',x,y+.057,z+.021,.11,.054,'4B','#ffcf72','#361e19')
  else{
   const order=(3-j)*5+i
   const tile=base(new T.PlaneGeometry())
   const tex=tile.attributes.uv
   for(let v=0;v<4;v++)tex.setXY(v,(order%4+tex.getX(v))/4,1-(Math.floor(order/4)+1-tex.getY(v))/8)
   stamp(tile,x,y+.057,z+.021,.052,.052,1,0xffffff,plate)
  }
  cap(x+.137,y-.074,z+.017,.066,.025,bronze)
  cap(x+.137,y-.074,z+.032,.049,.013,gold)
  box(x+.137,y-.074,z+.0395,.006,.026,.003,iron)
  for(const sign of [-1,1]){
   box(x-.212,y+sign*.146,z,.019,.071,.031,bronze,metal)
   box(x+.047*sign,y-.055,z+.026,.016,.02,.053,bronze,metal)
  }
  soft(x,y-.055,z+.053,.119,.022,.018,gold,metal)
  for(let n=0;n<11;n++)box(x-.192+rand()*.362,y-.243+rand()*.009,z+.008,.003+rand()*.01,.0007+rand()*.002,.0006,n%2?rust:mute,matte)
 }
 parent=bank
 box(0,1.432,.124,.43,.546,.048,0x633d28,matte)
 box(0,1.414,.151,.398,.489,.012,0x3b2822,matte)
 box(0,1.236,.25,.394,.158,.149,bronze,matte)
 for(let j=0;j<4;j++)box(0,1.168+j*.031,.325,.374,.013,.007,iron,matte)
 bar(0,1.668,.251,.343,.013,.14,cream,2.55)
 // A glove with ribbed cuff, four separate fingertips and a turned thumb.
 // Soft forms overlap each other as a glove laid against the ledge.
 const wool=texture(192,256,(p,w,h)=>{
  p.fillStyle='#e8c8ab';p.fillRect(0,0,w,h)
  for(let i=0;i<24;i++)for(let j=0;j<32;j++){
   p.lineWidth=2.4;p.strokeStyle='rgba(41,9,6,.36)';p.beginPath()
   p.moveTo(i*8,j*8+1);p.lineTo(i*8+4,j*8+7);p.lineTo(i*8+8,j*8+1);p.stroke()
  }
 })
 const yarn=finish('Red wool',0,.91)
 yarn.map=yarn.bumpMap=wool;yarn.bumpScale=.0007;yarn.emissive.setHex(0x480403)
 const inside=group(bank,'Register contents')
 const glove=group(inside,'Left glove',-.088,1.412,.271);glove.rotation.z=.129;parent=glove
 const mitten=(x,y,z,w,h,d,a=0,c=red)=>stamp(knob,x,y,z,w,h,d,c,yarn,0,0,a)
 mitten(0,0,0,.108,.138,.046)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.023,h=[.07,.099,.104,.087][i]
  mitten(x,.032+h*.38,.001,.026,h,.03,(1.5-i)*.107)
 }
 mitten(.052,.009,.002,.037,.084,.035,-.71)
 soft(0,-.061,0,.108,.054,.048,0x8d101a,yarn)
 for(let i=0;i<16;i++)box((i-7.5)*.0065,-.062,.024,.003,.047,.003,i%2?0xc11f1c:0xaf1519,yarn)
 for(let j=0;j<2;j++)box(0,-.079+j*.005,.027,.101,.0028,.001,cream,matte)
 for(let i=0;i<37;i++){
  const x=rand()*.068-.034,y=rand()*.08-.039
  stamp(knob,x,y,.023*Math.sqrt(Math.max(0,1-(x/.054)**2-(y/.069)**2)),.0023,.002,.002,i%3?plum:oxide,yarn)
 }
 parent=inside
 // Three feet of yarn looped between the ribbed cuff and the folded fare.
 const thread=[]
 for(let j=0;j<100;j++){
  const t=j/99,a=t*tau*2.35
  thread.push([-.024+.068*cos(a)+.062*t,1.31+.026*sin(a)-.019*t,.316-.018*cos(a*.39)+.011*sin(a)])
 }
 thread.unshift([-.09,1.338,.299],[-.062,1.328,.31],[-.004,1.345,.312])
 thread.push([-.073,1.297,.306],[-.059,1.277,.312],[-.075,1.266,.319])
 pipe(thread,.0029,red,yarn,132,7)
 pipe([[-.078,1.337,.294],[-.089,1.341,.303],[-.079,1.35,.301],[-.068,1.333,.3],[-.086,1.336,.311]],.0023,red,yarn)
 function transfer(x,y,z,angle,issued){
  const slip=group(parent,issued?'Validated fare':'Transfer',x,y,z),save=parent
  parent=slip;slip.rotation.z=angle
  box(0,0,-.002,.178,.106,.003,cream,matte)
  label('Half fare ticket',0,0,0,.177,.105,'','#f7da9d','#301a18',.93,0,(p,w,h)=>{
   p.fillStyle='#9d2822';p.fillRect(9,9,w-18,57)
   p.fillStyle='#fddfa9';p.font='bold 36px monospace';p.fillText('SOUTH PORT   /   BUS',w/2,40)
   p.fillStyle='#342423';p.font='bold 71px serif';p.fillText('HALF FARE',w/2,135,w*.9)
   p.font='bold 24px monospace';p.fillText(issued?'ELI    /    EVE NORTH':'TRANSFER   ·   INLAND',w/2,201)
   if(!issued){
    p.save();p.translate(.75*w,.8*h);p.rotate(-.19)
    p.font='italic 41px "Liberation Serif",serif';p.fillStyle='#2d5381'
    p.fillText('G. Pike',0,0);p.restore()
   }
   for(let j=0;j<(issued?97:51);j++)p.fillRect(53+4*j,232+rand()*4,rand()*4,29+rand()*16)
  })
  if(issued)for(let j=0;j<3;j++)cap(-.074,.015-j*.027,.001,.009,.001,black,matte)
  else cap(-.076,-.027,.002,.011,.001,black,matte)
  parent=save
  return slip
 }
 transfer(.085,1.384,.308,-.114,false)
 // The station punch. Printed numerals follow the convex face of each
 // wheel. Ten stations are equally spaced around each horizontal spindle.
 parent=desk
 for(const sign of [-1,1]){
  box(sign*.778,1.3,.095,.35,2.6,.142,iron)
  box(sign*.776,1.4,.174,.302,1.843,.025,bronze,metal)
  for(let j=0;j<21;j++){
   const y=.558+.085*j
   box(sign*.782,y,.199,.284,.063,.037,slate)
   for(let k=0;k<3;k++)box(sign*.782-.066+k*.065,y,.226,.043,.022,.027,k===1?steel:black)
  }
  bar(sign*.571,1.5,.203,.016,1.881,.02,cream)
 }
 box(0,1.24,.126,1.116,2.48,.25,green)
 for(let j=0;j<22;j++)box(-.482+j*.046,.51,.245,.026,.942,.078,slate)
 label('Tickets',0,2.219,.263,.931,.24,'T I C K E T S','#ffd577','#411e13',1.27)
 soft(0,1.411,.276,.918,1.097,.253,bronze,metal)
 soft(0,1.408,.293,.894,1.066,.251,plum)
 soft(0,1.408,.345,.841,1.017,.173,oxide)
 for(let n=0;n<3;n++)for(const s of [-1,1])screw(s*.361,1.408+.449*(n-1),.434,.021)
 label('Electric punch',0,1.762,.434,.625,.089,'E L E C T R I C   /   P U N C H')
 soft(0,1.516,.428,.616,.395,.089,bronze,metal)
 soft(0,1.516,.449,.59,.354,.066,black,matte)
 // Cylinder axis runs along X. Positive rotation advances one number.
 const numbers=texture(256,2048,(p,w,h)=>{
  p.fillStyle='#fbcb76';p.fillRect(0,0,w,h)
  p.textAlign='center';p.textBaseline='middle';p.font='bold 153px monospace'
  for(let i=0;i<10;i++){
   const y=(9-i+.5)*h/10
   p.fillStyle='#9e5c2a';p.fillRect(0,y-h/20,w,5)
   p.fillStyle='#211c1c';p.fillText(''+i,w/2,y+8)
   for(const a of [0,1])p.fillRect(a*241,y-7,15,14)
  }
  scuff(p,w,h,4100)
 })
 const ink=simple('Roller enamel',numbers,.99)
 const barrel=own(new T.PlaneGeometry(.129,1,1,80))
 const points=barrel.attributes.position
 for(let j=0;j<points.count;j++){
  const a=(barrel.attributes.uv.getY(j)-.05)*tau
  points.setXYZ(j,points.getX(j),.119*sin(a),.119*cos(a))
 }
 barrel.computeVertexNormals()
 const wheels=[],lamps=[]
 for(let i=0;i<3;i++){
  const x=(i-1)*.18
  const wheel=group(desk,'Wheel '+i,x,1.513,.414);wheels.push(wheel)
  wheel.add(new T.Mesh(barrel,ink))
  parent=wheel
  for(const s of [-1,1]){
   stamp(discG,s*.07,0,0,.241,.013,.241,gold,metal,0,0,half)
   for(let k=0;k<40;k++){
    const a=k*tau/40
    box(s*.07,.12*sin(a),.12*cos(a),.014,.005,.005,lemon,metal,-a)
   }
  }
  parent=desk
  const indicator=own(new T.MeshBasicMaterial());lamps.push(indicator)
  const q=new T.Mesh(card,indicator);q.name='Selector '+i;q.position.set(x,1.412,.542);q.scale.set(.134,.017,1);parent.add(q)
  for(const s of [-1,1]){
   box(x,1.513+s*.11,.515,.173,.13,.037,bronze,metal)
   box(x,1.513+s*.107,.535,.152,.106,.01,s===1?green:iron)
   box(x,1.513+s*.048,.54,.153,.005,.008,lemon,metal)
  }
  ring(x,1.371,.547,.036,bronze)
  cap(x,1.371,.548,.028,.014,gold)
 }
 const press=group(desk,'Punch head',0,1.267,.49)
 parent=press;soft(0,0,0,.484,.085,.085,steel,metal)
 box(0,0,.046,.458,.022,.01,gold,metal)
 for(const s of [-1,1])cap(.198*s,0,.054,.037,.01,black,matte)
 parent=desk
 for(const s of [-1,1])stamp(discG,.207*s,1.252,.479,.029,.168,.029,bronze,metal)
 soft(0,1.103,.459,.59,.217,.087,green)
 box(0,1.169,.523,.25,.035,.046,black,matte)
 box(0,1.189,.533,.262,.012,.052,gold,metal)
 soft(0,1,.511,.371,.045,.163,bronze,metal)
 for(const s of [-1,1])box(s*.176,1.021,.518,.015,.064,.128,steel,metal)
 const print=transfer(0,1.214,.549,0,true)
 const latch=group(desk,'Handle',.362,1.379,.473)
 parent=latch
 cap(0,0,0,.094,.094,bronze)
 cap(0,0,.05,.078,.034,gold)
 soft(.05,-.071,.069,.036,.192,.031,bronze,metal,0,0,.56)
 stamp(knob,.102,-.146,.083,.089,.089,.099,plum)
 parent=booth
 // Cast payphone, battery indicator, speaker holes and coiled cord.
 box(0,1.3,.057,1.326,2.6,.098,green)
 for(let j=0;j<22;j++)box(-.613+j*.058,1.34,.109,.017,2.486,.029,teal)
 for(const s of [-1,1]){
  soft(s*.596,1.49,.223,.08,1.489,.347,slate)
  bar(s*.599,1.494,.403,.021,1.384,.012,aqua)
 }
 soft(0,2.217,.255,1.275,.135,.363,bronze,metal)
 bar(0,2.141,.326,1.137,.016,.184,aqua,.91)
 soft(0,1.45,.231,.82,1.038,.273,iron)
 soft(0,1.45,.267,.783,1.009,.237,bronze,metal)
 soft(0,1.45,.278,.757,.99,.246,teal)
 label('Night line',0,1.828,.407,.623,.116,'N I G H T   L I N E','#092627','#87fff3',1.31)
 box(.112,1.56,.41,.391,.324,.018,green)
 for(let y=0;y<4;y++)for(let x=0;x<3;x++){
  const u=.11+(x-1)*.094,v=1.67-y*.074
  soft(u,v,.444,.079,.068,.043,bronze,metal)
  soft(u,v,.463,.071,.058,.022,gold,metal)
  const n='123456789*0#'[y*3+x]
  label('Dial '+n,u,v,.475,.055,.045,n,'#e7bd7c','#1f1710',.85)
 }
 box(.12,1.254,.414,.389,.183,.023,iron)
 for(let i=0;i<13;i++)for(let j=0;j<4;j++)cap(.12+(i-6)*.027,1.277+j*.024,.429,.012,.007,black,matte)
 label('Rate',.12,1.205,.428,.328,.053,'NO COIN REQUIRED','#1e3434','#dfd2b2')
 const signal=simple('Connecting',null)
 const pilot=new T.Mesh(card,signal);pilot.name='Ring lamp';booth.add(pilot)
 pilot.scale.set(.285,.029,1);pilot.position.set(.111,1.101,.425)
 for(const s of [-1,1]){
  screw(s*.329,1.774,.405);screw(s*.329,1.047,.405)
  box(-.207,1.454+s*.21,.445,.129,.06,.099,bronze,metal)
  cap(-.214,1.45+s*.217,.515,.151,.123,black,matte)
  cap(-.214,1.45+s*.217,.571,.144,.036,green)
  ring(-.214,1.45+s*.217,.593,.114,gold)
  cap(-.214,1.45+s*.217,.593,.046,.011,black,matte)
 }
 pipe([[-.214,1.226,.531],[-.251,1.327,.546],[-.257,1.56,.546],[-.214,1.668,.531]],.038,black)
 const coils=[]
 for(let j=0;j<=186;j++){
  const f=j/186,a=21*tau*f
  coils.push([-.21+.315*f+.014*cos(a),1.165-.179*f-.359*sin(f*Math.PI),.49-.109*f+.014*sin(a)])
 }
 pipe(coils,.006,0x181518,matte,189,6)
 for(let j=0;j<4;j++)cap(-.21,1.16+j*.009,.49,.032,.015,black,matte)
 for(const {parent,m,p,n,u,c,i} of batches.values()){
  const g=own(new T.BufferGeometry())
  for(const [name,b,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(name,new T.Float32BufferAttribute(b,size))
  g.setIndex(i);g.computeBoundingSphere()
  const item=new T.Mesh(g,m);item.name=parent.name+' / '+m.name;parent.add(item)
 }
 for(const g of proto)g.dispose()
 batches.clear()
 let opened=0,punched=0
 const target=i=>[V(-2.76,1.43,6.1),V(2.64,1.42,8.2),V(-2.685,1.44,10.6)][i]
 function step(dt,t,state={}){
  if(closed)return
  const ease=T.MathUtils.smoothstep
  const seconds=Math.max(0,dt)
  opened=T.MathUtils.clamp(opened+(state.open?1:-1)*seconds*2.1,0,1)
  inside.visible=!state.empty
  door.rotation.y=-1.767*ease(opened,0,1)
  for(let i=0;i<3;i++){
   const active=i===state.index
   lamps[i].color.setHex(active?0xeaffce:0x634329).multiplyScalar(active?2.95:.67)
   const n=state.digits?.[i]||0
   const d=n*tau*.1-wheels[i].rotation.x
   wheels[i].rotation.x+=Math.atan2(sin(d),cos(d))*(1-Math.exp(-22*seconds))
  }
  punched=T.MathUtils.clamp(punched+(state.punched?1:-1)*seconds*1.6,0,1)
  const load=sin(Math.PI*ease(punched,0,.59))
  latch.rotation.z=-1.22*load
  press.position.y=1.267-.069*load
  print.visible=punched>.3
  print.scale.y=Math.max(.001,ease(punched,.3,1))
  print.position.y=1.164-.053*print.scale.y
  const pulse=state.ring?Math.pow(.5+.5*cos(11*t),.9):0
  signal.color.setHex(state.ring?0x68ffe8:0x536458).multiplyScalar(state.ring?.79+3.1*pulse:.57)
 }
 step(0,0)
 return {step,target,dispose(){
  if(closed)return
  closed=true
  root.removeFromParent();root.clear()
  for(const o of resources)o.dispose()
  resources.clear()
 }}
}
