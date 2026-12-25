// Port Authority portable shortwave set. The bench is in metres, the chassis in millimetres.
function receiver25(r){
 const root=new T.Group(),owned=new Set(),own=x=>{owned.add(x);return x}
 root.name='South Port / RK-72 field receiver'
 root.position.set(-1.05,.884,1.1);root.scale.setScalar(.001)
 const pi=Math.PI,turn=2*pi,half=pi/2,pm=[-1,1],copper=0xc48549,chrome=0xb2b0a5,blue=0x2f444a,ink=0x101820,tar=0x171d1d,amber=0xff9a33
 const block=new T.BoxGeometry(),can=new T.CylinderGeometry(.5,.5,1,48),ring=new T.TorusGeometry(.472,.028,7,56),pin=new T.CylinderGeometry(.5,.5,1,10)
 const coat=own(new T.MeshStandardMaterial({roughness:.54,metalness:.24,vertexColors:true}))
 const bright=own(new T.MeshStandardMaterial({roughness:.327,metalness:.75,vertexColors:true}))
 const knob=own(new T.MeshStandardMaterial({roughness:.69,metalness:.06,vertexColors:true}))
 const pearl=own(new T.MeshBasicMaterial({color:0xfff0ad}))
 const cyan=own(new T.MeshBasicMaterial({color:0x85ffce}))
 const tilt=-.195
 const panel=new T.Group();root.add(panel);panel.position.set(0,126,94);panel.rotation.x=tilt
 const layers=new Map(),tmp=new T.Object3D()
 function piece(parent,geom,x,y,z,w,h,d,color,mat,rx=0,ry=0,rz=0){
  if(!layers.has(parent))layers.set(parent,new Map())
  const batch=layers.get(parent)
  if(!batch.has(mat))batch.set(mat,[])
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'ZXY');tmp.updateMatrix()
  batch.get(mat).push([geom,tmp.matrix.clone(),new T.Color(color)])
 }
 const box=(p,...a)=>piece(p,block,...a)
 const circle=(p,x,y,z,w,d,c,m)=>piece(p,can,x,y,z,w,d,w,c,m,half)
 const bezel=(p,x,y,z,w,c,m)=>piece(p,ring,x,y,z,w,w,w,c,m)
 // Rear impact cage and a finned transformer. The forward fascia leans toward the listener.
 box(root,0,122,-36,486,214,214,blue,coat)
 box(root,0,229,-36,485,9,214,ink,coat)
 box(root,0,235,-36,479,6,206,blue,coat)
 for(let j=-11;j<=11;j++){
  const x=j*9
  box(root,x,238.4,-32,5,1,126,ink,knob)
  box(root,x+2.7,239,-32,.9,2,126,chrome,bright)
 }
 for(const s of pm){
  for(const z of [-101,74]){
   piece(root,can,s*211,8,z,44,16,44,tar,knob)
   piece(root,can,s*211,14,z,46,5,46,copper,bright)
  }
  box(root,s*245,124,-28,19,224,229,tar,knob)
  box(root,s*255,125,-31,4,182,201,copper,bright)
  box(root,s*259,125,-31,5,168,183,blue,coat)
  for(let j=-5;j<=5;j++)box(root,s*262,125+j*12,-30,6,7,127,ink,knob,.0,.0,s*.27)
  for(const y of [29,219])box(root,s*247,y,-32,25,29,230,ink,knob)
  box(root,s*167,241,-62,53,6,37,copper,bright)
  box(root,s*167,242,-62,41,11,28,ink,knob)
  box(root,s*167,263,-62,15,40,19,chrome,bright)
  box(root,s*167,277,-62,26,20,23,ink,knob)
  for(const z of [-119,46]){
   piece(root,pin,s*207,240,z,12,5,12,chrome,bright)
   box(root,s*207,243,z,7,1,1,tar,coat,0,.4*s)
  }
 }
 piece(root,can,0,278,-62,18,338,18,chrome,bright,0,0,half)
 piece(root,can,0,278,-62,26,261,26,tar,knob,0,0,half)
 for(let j=-11;j<=11;j++)piece(root,pin,j*11,278,-62,27,2,27,blue,knob,0,0,half)
 // Hinged aerial folded along the top.
 piece(root,can,-175,248,41,20,23,20,chrome,bright)
 piece(root,can,-2,254,41,8,349,8,chrome,bright,0,0,half)
 piece(root,can,-97,254,41,12,165,12,ink,coat,0,0,half)
 piece(root,can,175,254,41,13,19,13,copper,bright,0,0,half)
 box(root,143,246,41,18,17,12,ink,knob)
 box(panel,0,0,-22,494,223,84,ink,knob)
 box(panel,0,0,18,475,213,10,copper,bright)
 box(panel,0,0,23,464,203,4,blue,coat)
 for(const s of pm){
  box(panel,s*244,0,13,16,209,31,tar,knob)
  for(const d of pm){
   box(panel,s*235,d*102,20,37,21,19,chrome,bright)
   circle(panel,s*232,d*100,31,10,4,ink,coat)
   box(panel,s*232,d*100,33.2,6,1.2,.6,chrome,bright,0,0,.48*d)
  }
 }
 function placard(parent,x,y,z,width,height,w,h,emissive){
  const paper=document.createElement('canvas');paper.width=w;paper.height=h
  const ctx=paper.getContext('2d')
  const texture=own(new T.CanvasTexture(paper));texture.anisotropy=4;texture.colorSpace=T.SRGBColorSpace
  const m=own(emissive?new T.MeshBasicMaterial({map:texture}):new T.MeshStandardMaterial({map:texture,roughness:.53,metalness:.28,emissive:0xdddddd,emissiveMap:texture,emissiveIntensity:.33}))
  const mesh=new T.Mesh(own(new T.PlaneGeometry(width,height)),m)
  mesh.position.set(x,y,z);mesh.name=emissive?'Phosphor readout':'Silkscreen';parent.add(mesh)
  return [ctx,texture,m]
 }
 const [face]=placard(panel,0,0,25.5,452,194,1808,776,false)
 face.scale(4,4);face.translate(226,97)
 face.fillStyle='#243434';face.fillRect(-226,-97,452,194)
 const print=(str,x,y,size,color='#eee1c5')=>{
  face.font='bold '+size+'px monospace';face.fillStyle=color;face.textAlign='center';face.fillText(str,x,y)
 }
 print('SOUTH PORT    /    RK–72',0,-76,10)
 print('SHORTWAVE RECEIVER',0,-63,6,'#ffbf7e')
 print('SIGNAL',-41,61,7);print('CARRIER',41,61,7)
 print('FINE ADJUST',0,89,5,'#c9c8b6')
 const needles=[],angle=d=>(d-4.5)*.527
 for(const s of pm){
  const x=s*145
  print(s<0?'A   /   BAND':'B   /   TUNE',x,-76,10,'#ffc282')
  face.save();face.translate(x,0)
  for(let n=0;n<=45;n++){
   const a=angle(n/5)
   face.save();face.rotate(a);face.fillStyle=n%5?'#aeb8ad':'#ffe2a2';face.fillRect(-.8,-56,1.6,n%5?3:7);face.restore()
   if(n%5===0)print(n/5,Math.sin(a)*64,-Math.cos(a)*64+4,12)
  }
  face.restore()
  print(s<0?'CHANNEL A':'CHANNEL B',x,85,7)
  circle(panel,x,0,27,96,3,tar,knob)
  bezel(panel,x,0,29,94,copper,bright)
  circle(panel,x,0,30,86,7,chrome,bright)
  const dial=new T.Group();dial.name=s<0?'Band selector':'Tuning selector';dial.position.set(x,0,32)
  panel.add(dial);needles.push(dial)
  circle(dial,0,0,9,77,20,tar,knob)
  for(let j=0;j<36;j++){
   const a=j*turn/36
   box(dial,38*Math.sin(a),38*Math.cos(a),10,3.1,3.6,19,blue,coat,0,0,-a)
  }
  circle(dial,0,0,20,71,3,ink,coat)
  bezel(dial,0,0,21,66,chrome,bright)
  circle(dial,0,0,22,54,3,copper,bright)
  circle(dial,0,0,24,47,2,blue,coat)
  box(dial,0,33,25,4.4,24,3,0xffffff,pearl)
  circle(dial,0,-13,25,11,3,ink,knob)
  circle(dial,0,-13,27,7,2,tar,coat)
  for(const d of pm){
   circle(panel,210*s,74*d,27,9,4,chrome,bright)
   box(panel,210*s,74*d,29.1,6,1.5,.9,tar,coat,0,0,d*.34)
  }
 }
 box(panel,0,8,27,149,105,6,ink,knob)
 box(panel,0,8,30,143,99,6,chrome,bright)
 box(panel,0,8,33,139,95,7,tar,coat)
 const [crt,map,screen]=placard(panel,0,8,37.1,130,84,520,336,true)
 screen.color.multiplyScalar(1.59)
 for(const s of pm){
  for(let j=-1;j<=1;j++)box(panel,s*41+j*12,-74,28,7,6,5,0xffffff,s>0?cyan:pearl)
  box(panel,s*41,-84,27,43,2,3,copper,bright)
 }
 for(let n=-2;n<=2;n++)box(panel,n*7,-67,27,4,22,3,tar,knob)
 // Merge static parts and each moving selector by finish.
 for(const [parent,group] of layers)for(const [mat,parts] of group){
  const point=new T.Vector3(),normal=new T.Matrix3(),ps=[],ns=[],cs=[],ids=[]
  for(const [g,tx,c] of parts){
   const pos=g.attributes.position,offset=ps.length/3
   normal.getNormalMatrix(tx)
   for(let n=0;n<pos.count;n++){
    point.fromBufferAttribute(pos,n).applyMatrix4(tx).toArray(ps,ps.length)
    point.fromBufferAttribute(g.attributes.normal,n).applyMatrix3(normal).normalize().toArray(ns,ns.length)
    c.toArray(cs,cs.length)
   }
   for(const v of g.index.array)ids.push(v+offset)
  }
  const g=own(new T.BufferGeometry());g.setIndex(ids)
  g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3))
  if(mat.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(cs,3))
  const o=new T.Mesh(g,mat);o.receiveShadow=true;parent.add(o)
 }
 layers.clear();for(const g of [block,can,ring,pin])g.dispose()
 let prev=''
 function step(t,dials=[0,0],locked=false,damage=100){
  const a=dials[0],b=dials[1],hp=Math.max(0,Math.min(100,Math.round(damage)))
  const tick=Math.floor(t*9),state=[tick,a,b,locked,hp].join('/')
  if(prev===state)return
  prev=state
  needles[0].rotation.z=-angle(a);needles[1].rotation.z=-angle(b)
  const hue=hp<=25?'#ff7047':locked?'#80ffad':'#ffb45d'
  cyan.color.set(hue).multiplyScalar(locked?2.19:.67)
  pearl.color.set(hp<=25?0xff3811:0xffb548).multiplyScalar(hp<=25?1+.64*Math.sin(7*t):1.46)
  crt.fillStyle='#061210';crt.fillRect(0,0,520,336)
  crt.textAlign='center';crt.fillStyle=hue
  crt.font='bold 39px monospace';crt.fillText(!hp?'NO POWER':locked?'LOCKED':'SEEKING',261,46)
  crt.fillStyle=hp<30?hue:'#adffce';crt.font='bold 172px monospace'
  crt.fillText(a,164,205);crt.fillText(b,360,205)
  crt.fillRect(255,121,13,13);crt.fillRect(255,164,13,13)
  crt.strokeStyle=hue;crt.lineWidth=4;crt.beginPath()
  for(let x=18;x<=502;x+=4){
   const jitter=Math.sin(x*130.3+tick*471.136)*Math.cos(x*1.154+tick*8.21)
   crt.lineTo(x,251+(hp?Math.sin(x*(.048+.001*a)+t*4)*(13+b*.68)+jitter*(locked?1:18):0))
  }
  crt.stroke()
  crt.font='bold 27px monospace';crt.fillStyle=hue;crt.fillText('HULL '+hp+'%',112,315)
  for(let j=0;j<20;j++){
   crt.fillStyle=j<hp/5?hue:'#263334'
   crt.fillRect(228+j*13,295,10,20)
  }
  crt.fillStyle='#00000023';for(let y=0;y<336;y+=5)crt.fillRect(0,y,520,1)
  map.needsUpdate=true
 }
 step(0)
 function dispose(){root.removeFromParent();root.clear();for(const res of owned)res.dispose();owned.clear()}
 return {root,step,dispose}
}
