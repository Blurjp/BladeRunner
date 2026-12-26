// Route Six keeps the bus, driver and lift fans in a single moving frame.
// +X is the driving direction. The 37.72..40.28 slot belongs to Ferry Walk.
function bus40(T,sc){
 const root=new T.Group(),ownSet=new Set(),own=x=>(ownSet.add(x),x)
 sc.add(root);root.name='Night bus / Lantern Court';root.visible=false
 const q=Math.PI*.5,pi=Math.PI,ink=0x0a151d,iron=0x21323f,teal=0x095464,gold=0xb87d36
 const glass=0x10353a,rust=0xab4824,ivory=0xd4bf89,ice=0x6ceaff,white=0xffdb94,red=0xf93916
 const cube=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,22))
 const globe=own(new T.SphereGeometry(.5,16,12)),wheel=own(new T.TorusGeometry(.449,.051,8,28)),plane=own(new T.PlaneGeometry())
 let state=29790,parent=root,closed=false
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 function tex(w,h,paint){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  const seed=state
  paint(c.getContext('2d'),w,h);state=seed
  const t=own(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 const wear=tex(768,256,(p,w,h)=>{
  p.fillStyle='#fff6ec';p.fillRect(0,0,w,h)
  for(let j=0;j<8500;j++){
   p.fillStyle='rgba(35,13,4,'+rand()*.49+')'
   p.fillRect(rand()*w,rand()*h,rand()*2.67+.25,j%47===0?rand()*94:rand()*2.6)
   if(j%7===0)p.fillRect(rand()*w,rand()>.5?0:h-1,1+rand()*11,rand()*9-4)
  }
  for(let i=0;i<9;i++){
   p.fillStyle='#292c2788';p.fillRect(i*96,0,1,h)
   for(let j=0;j<4;j++)p.fillRect(i*96+6,j*74+12,3,4)
  }
 })
 const steel=own(new T.MeshStandardMaterial({metalness:.38,roughness:.331,map:wear,bumpMap:wear,bumpScale:.00054}))
 const matt=own(new T.MeshStandardMaterial({roughness:.705,metalness:.04}))
 const light=own(new T.MeshBasicMaterial())
 const glassMap=tex(384,256,(p,w,h)=>{
  p.fillStyle='#245564';p.fillRect(0,0,w,h)
  for(let j=0;j<860;j++){
   p.fillStyle='rgba(196,253,255,'+rand()*.534+')'
   p.fillRect(rand()*w,rand()*h,1+rand()*1.4,rand()*3.71+(j%41===0?24:0))
  }
  for(let j=0;j<12;j++){
   p.fillStyle='rgba(226,248,255,'+rand()*.32+')'
   p.fillRect(rand()*w,0,rand()*32,h)
  }
 })
 const wet=own(new T.MeshBasicMaterial({map:glassMap,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}))
 const batch=new Map(),col=new T.Color(),proto=new T.Object3D()
 function shape(g,x,y,z,w,h,d,c,m=steel,ax=0,ay=0,az=0,lum=1){
  const id=parent.id+'_'+g.id+'_'+m.id
  if(!batch.has(id))batch.set(id,{g,m,list:[],parent})
  proto.position.set(x,y,z);proto.rotation.set(ax,ay,az,'YXZ');proto.scale.set(w,h,d);proto.updateMatrix()
  batch.get(id).list.push([proto.matrix.clone(),col.setHex(c).multiplyScalar(lum).clone()])
 }
 const box=(...v)=>shape(cube,...v)
 const lamp=(x,y,z,w,h,d,c,power=2.41)=>shape(cube,x,y,z,w,h,d,c,light,0,0,0,power)
 const ring=(x,y,z,D,c,rx=0,ry=0)=>shape(wheel,x,y,z,D,D,D,c,steel,rx,ry)
 const round=(x,y,z,w,h,d,c,m=matt,rx=0,ry=0,rz=0)=>shape(globe,x,y,z,w,h,d,c,m,rx,ry,rz)
 const rod=(x,y,z,D,h,c,rz=0,rx=0)=>shape(tube,x,y,z,D,h,D,c,steel,rx,0,rz)
 const boards={}
 function display(name,x,y,z,w,h,rot,fg,bg){
  if(!boards[name]){
   const map=tex(1024,156,(p,W,H)=>{
    p.fillStyle=bg;p.fillRect(0,0,W,H)
    p.font='bold 126px sans-serif';p.fillStyle=fg;p.textAlign='center';p.textBaseline='middle'
    p.fillText(name,W*.5,82,W*.958)
    p.fillStyle='#160a0070'
    for(let i=0;i<H;i+=6)p.fillRect(0,i,W,2)
    for(let i=0;i<W;i+=6)p.fillRect(i,0,2,H)
   })
   boards[name]=own(new T.MeshBasicMaterial({map,color:map?new T.Color().setScalar(3.36):new T.Color(fg)}))
  }
  const o=new T.Mesh(plane,boards[name]);o.name=name
  o.position.set(x,y,z);o.rotation.y=rot;o.scale.set(w,h,1);root.add(o)
 }
 // Tapered skirting and the hood over the windscreen.
 box(0,-.65,0,8.28,.575,2.031,ink)
 box(-.027,-.481,0,8.913,.556,1.917,teal)
 box(-.143,.914,0,8.125,.149,1.911,ivory)
 box(-.17,.825,0,8.211,.092,2.065,ink)
 box(-.251,1.009,0,7.714,.11,1.754,teal)
 box(-.671,1.069,0,4.023,.131,1.179,iron)
 for(let j=-6;j<=6;j++)box(-.622+j*.274,1.126,0,.043,.046,1.21,gold)
 for(const s of [-1,1]){
  box(-.145,.897,s*.982,8.125,.158,.121,teal)
  box(-.203,-.513,s*.996,8.065,.585,.117,teal)
  box(-.166,-.268,s*1.049,8.018,.163,.065,ivory)
  box(-.166,-.745,s*1.054,8.046,.073,.046,gold)
  lamp(-.166,-.392,s*1.059,8.054,.039,.029,0xff9a28,1.84)
  for(let j=0;j<8;j++){
   const x=-3.677+j*.893
   box(x,-.553,s*1.064,.81,.193,.018,j%3?0x103d51:0x145966)
   for(let k=-1;k<=1;k+=2)box(x+k*.374,-.548,s*1.081,.021,.097,.017,gold)
   if(j===2||j===5)for(let k=-3;k<=3;k++)box(x+k*.094,-.553,s*1.08,.042,.114,.031,ink,steel,0,0,-.181)
  }
  box(-.681,.748,s*1.01,6.96,.105,.079,gold)
  for(let j=0;j<6;j++){
   const x=-3.673+1.019*j
   box(x-.491,.25,s*.997,.088,1.061,.104,ink)
   box(x-.48,.264,s*1.055,.029,1.031,.021,ivory)
   shape(plane,x,.268,s*.998,.947,.936,1,0xffffff,wet)
   box(x,.49,s*1.011,.928,.026,.024,ink)
   lamp(x,.699,s*.918,.845,.028,.036,j<3?white:ice,1.935)
   box(x,-.103,s*.572,.439,.084,.523,0x633529,matt)
   box(x-.171,.129,s*.584,.089,.478,.504,0x583425,matt,0,0,.132)
   rod(x-.236,.224,s*.811,.027,.609,gold)
   if(j%2===0)rod(x+.302,.252,s*.491,.029,1.11,gold)
  }
  // Folding doors, split seals and side inspection hatches.
  box(2.273,.05,s*1.008,1.311,1.667,.125,ink)
  for(const k of [-1,1]){
   const x=2.273+k*.308
   box(x,.019,s*1.078,.551,1.558,.021,iron)
   box(x,.206,s*1.096,.471,.924,.016,glass)
   lamp(x,.575,s*1.104,.426,.087,.015,white,.714)
   box(x,-.419,s*1.099,.437,.117,.031,teal)
   lamp(x,-.642,s*1.096,.467,.033,.028,white,1.33)
   box(x+k*.227,.158,s*1.112,.019,1.202,.018,ivory)
  }
  box(2.263,-.797,s*1.092,1.53,.056,.166,iron)
  for(let j=0;j<11;j++)box(1.604+j*.134,-.792,s*1.181,.059,.048,.018,gold,steel,0,0,.41)
  shape(plane,3.482,.259,s*.974,1.055,.955,1,0xffffff,wet)
  box(2.982,.249,s*.995,.158,1.107,.134,ink)
  box(3.962,.268,s*.938,.128,1.155,.144,ivory,steel,0,0,.303)
  box(-1.161,.717,s*1.062,3.407,.441,.104,ink)
  display('LANTERN COURT',-1.161,.716,s*1.118,3.283,.397,s>0?0:pi,'#ffb836','#101410')
  box(-3.498,-.079,s*1.05,1.154,.165,.092,teal)
  display('SOUTH PORT',-3.498,-.079,s*1.111,1.086,.152,s>0?0:pi,'#ffde9e','#083436')
  lamp(-4.154,.761,s*1.029,.123,.086,.044,red,3.61)
  rod(3.942,.429,s*1.049,.032,.323,ink,0,q)
  box(3.942,.357,s*1.192,.067,.268,.132,ink)
  box(3.902,.357,s*1.19,.014,.226,.113,teal)
 }
 // Rear heat exchanger, registration, abraded steps.
 box(-4.23,.17,0,.18,1.428,1.992,ink)
 for(let j=0;j<11;j++)box(-4.345,-.139+j*.069,0,.117,.037,1.287,iron,steel,0,0,.116)
 for(let k of [-1,1]){
  box(-4.39,.261,k*.845,.079,1.11,.193,teal)
  for(let i=0;i<4;i++)lamp(-4.442,-.115+.179*i,k*.835,.069,.092,.119,red)
 }
 display('NIGHT  06',-4.363,.692,0,1.412,.24,-q,'#ffa141','#10191d')
 // Raked cab glass, enameled front apron and metal bumper.
 shape(plane,4.165,.262,0,1.801,1.084,1,0xffffff,wet,.407,q,0)
 for(const s of [-1,1]){
  box(4.165,.24,s*.90,.129,1.18,.107,teal,steel,0,0,.407)
  box(4.38,-.426,s*.562,.319,.47,.767,teal)
  box(4.564,-.415,s*.604,.091,.247,.599,ink)
  for(let j=0;j<3;j++)lamp(4.623,-.397,s*(.446+.152*j),.079,.097,.119,ice,4.922)
  lamp(4.617,-.521,s*.593,.067,.034,.439,red,2.228)
  box(4.253,.074,s*.377,.011,.024,.76,ink,steel,0,.087,0)
 }
 box(4.507,-.396,0,.178,.451,.51,ivory)
 box(4.522,-.692,0,.223,.101,1.836,iron)
 box(3.978,.852,0,.31,.246,1.813,ink)
 display('LANTERN COURT',4.141,.856,0,1.694,.225,q,'#ffaf26','#141510')
 // Protective mesh, side steps and edge fillets.
 for(const s of [-1,1]){
  rod(4.544,-.707,s*.813,.142,.497,gold,q)
  rod(4.344,-.214,s*.724,.074,.481,ivory,0,q)
  round(4.345,-.452,s*.889,.542,.436,.192,teal,steel)
  for(let j=0;j<7;j++)box(4.171+j*.045,-.391,s*.968,.024,.164,.022,ink,steel,0,0,-.24)
  rod(-4.191,.269,s*.969,.102,1.233,iron)
  box(4.179,-.235,s*.925,.498,.056,.071,gold)
  box(-.161,.994,s*.836,7.997,.064,.113,iron)
  for(let j=0;j<13;j++)box(-3.91+j*.61,.993,s*.906,.039,.081,.197,gold)
  for(let j=0;j<4;j++){
   box(4.611,-.398,s*(.367+.154*j),.049,.197,.016,iron)
   box(-3.361+j*1.446,-.633,s*1.079,.332,.045,.017,ink)
   lamp(-3.361+j*1.446,-.636,s*1.093,.146,.021,.011,ice,1.242)
  }
  box(4.574,-.691,s*.911,.107,.171,.176,teal)
  rod(-.282,-.812,s*1.026,.067,7.911,iron,q)
 }
 for(let j=0;j<9;j++)box(4.605,-.551+j*.037,0,.022,.022,.411,iron)
 box(4.627,-.428,0,.022,.076,.263,ink)
 lamp(4.639,-.428,0,.015,.026,.187,white,1.61)
 // Driver, coat collar, cap and brass headphones. Facing +X, the
 // driver glances at the kerb as the brakes take hold.
 box(3.141,.041,0,.16,.827,.567,0x67452c,matt)
 box(3.397,-.206,0,.594,.142,.582,0x67452c,matt)
 round(3.44,.074,0,.413,.681,.526,0x112133)
 rod(3.53,.304,0,.352,.082,ivory)
 for(const s of [-1,1]){
  round(3.612,.075,s*.224,.411,.143,.151,teal,matt,0,0,-.31)
  round(3.817,.065,s*.172,.153,.097,.101,0xa67047)
 }
 box(3.978,-.089,0,.337,.221,1.36,iron)
 for(let j=-4;j<=4;j++)lamp(3.94,.039,j*.12,.08,.024,.074,j%3?ice:red)
 ring(3.829,.02,0,.409,ink,0,q)
 const head=new T.Group();head.position.set(3.534,.477,0);head.name='Driver / lookout';root.add(head)
 parent=head
 round(0,0,0,.268,.337,.253,0xaa7453)
 round(.129,-.022,0,.063,.084,.047,0xb58567)
 round(.051,-.095,0,.196,.157,.204,0x77543e)
 round(0,.118,0,.31,.139,.289,0x112033)
 round(.139,.077,0,.186,.024,.243,ink)
 for(const s of [-1,1]){
  round(.108,.018,s*.065,.056,.031,.032,ink)
  round(-.006,-.009,s*.126,.112,.126,.048,gold)
  round(-.01,-.009,s*.149,.081,.093,.026,iron)
 }
 parent=root
 // Four independent ducted lift units. The vanes spin independently
 // of the cowls while the cutting lights under the cabin pulse at idle.
 const fans=[]
 for(const s of [-1,1])for(const k of [-1,1]){
  const x=2.987*s,z=.785*k
  box(x,-.788,z,1.421,.218,.704,iron)
  rod(x,-.896,z,.819,.247,ink)
  ring(x,-1.013,z,.829,gold,q)
  shape(tube,x,-1.022,z,.693,.037,.693,ice,light,0,0,0,2.421)
  rod(x,-1.066,z,.263,.088,iron)
  rod(x,-1.103,z,.149,.047,gold)
  for(let j=0;j<10;j++){
   const angle=2*pi*j/10
   box(x+.419*Math.cos(angle),-.893,z+.419*Math.sin(angle),.045,.16,.078,teal,steel,0,-angle,0)
  }
  parent=new T.Group();parent.position.set(x,-1.057,z)
  root.add(parent);fans.push(parent)
  for(let j=0;j<8;j++){
   const angle=2*pi*j/8
   box(.215*Math.cos(angle),0,.215*Math.sin(angle),.239,.018,.076,ink,steel,.313,-angle+.294)
  }
  parent=root
 }
 for(let j=-3;j<=3;j++){
  box(j*.538,-.976,0,.381,.091,1.534,iron)
  for(const s of [-1,1])box(j*.538,-1.031,s*.482,.263,.051,.346,teal)
 }
 for(const s of [-1,1]){
  lamp(0,-1.026,s*.804,3.688,.039,.043,white,2.32)
  for(let j=0;j<3;j++)rod(.019,-1.027,s*(.122+j*.115),.067,4.71,j===1?gold:ink,q)
 }
 for(const {parent,g,m,list} of batch.values()){
  const a=own(new T.InstancedMesh(g,m,list.length))
  for(let k=0;k<list.length;k++){
   a.setMatrixAt(k,list[k][0]);a.setColorAt(k,list[k][1])
  }
  a.computeBoundingSphere();parent.add(a)
 }
 batch.clear()
 let phase='',x=-60,wait=0,start=0,age=0
 function step(dt,t,answered=false,choice=-1){
  if(closed)return 85
  const leave=answered&&(choice===0||choice===1)
  if(!phase){
   phase=leave?'gone':answered?'dock':'line'
   if(answered)x=leave?85:0
  }
  if(!answered){
   phase='line'
   x=((t*10.9+11)%232+232)%232-60
  }else if(leave&&phase!=='depart'&&phase!=='gone'){
   phase='depart';age=0;start=x
  }else if(!leave&&phase==='line'){
   phase='approach';age=0
   if(x>6&&x<52){wait=(52-x)/17.3;start=-52}
   else{wait=0;start=x>=52?-52:x}
  }
  if(phase==='approach'){
   age+=dt
   if(age<wait)x=52-17.3*(wait-age)
   else{
    const f=Math.max(0,1-(age-wait)/4.3)
    x=start*f*f
    if(f===0){x=0;phase='dock'}
   }
  }else if(phase==='depart'){
   age+=dt;x=start+3.48*age*age
   if(x>52){phase='gone';x=85}
  }
  const hold=phase==='dock'
  root.visible=Math.abs(x)<52
  root.position.set(x,4.991+.051*Math.sin(1.36*t)+.013*Math.sin(2.13*t),39)
  root.rotation.x=.009*Math.sin(.91*t)
  root.rotation.z=phase==='approach'?-.009*Math.sin(age*.73):phase==='depart'?.007:0
  head.rotation.y=T.MathUtils.damp(head.rotation.y,(hold?-.904:.038)+.078*Math.sin(t*.93),2.17,dt)
  head.rotation.z=hold?-.168+.043*Math.sin(2*t):-.023
  for(let j=0;j<fans.length;j++)fans[j].rotation.y=(j%2?1:-1)*t*(hold?12.9:21.1)
  return x
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const item of ownSet)item.dispose()
  ownSet.clear();root.clear()
 }
 return {root,step,dispose}
}
