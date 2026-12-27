import * as T from 'three'

// A matching pair of municipal fixtures. North and south share a local
// frame in which positive Z faces the road and positive X reads right.
export function signals69(root){
 const H=Math.PI*.5,off=0x0a161b,ink=0x1e343a,blue=0x145660,steel=0x506771,
  brass=0xbf8437,gold=0xffc665,cream=0xffeecb,ruby=0x9f230b,amber=0xfc9521,yellow=0xffb623
 const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(.5,.5,1,28),
  loop=new T.TorusGeometry(.467,.033,6,28),orb=new T.SphereGeometry(.5,12,8),
  enamel=new T.MeshStandardMaterial({metalness:.33,roughness:.33}),
  alloy=new T.MeshStandardMaterial({metalness:.674,roughness:.276}),
  neon=new T.MeshBasicMaterial({toneMapped:false}),led=new T.MeshBasicMaterial({toneMapped:false})
 const D=[-1,1],groups=new Map(),tmp=new T.Object3D()
 const east=new T.Group(),west=new T.Group(),handle=new T.Group(),head=new T.Group()
 east.position.set(97,0,11.15);east.rotation.y=Math.PI;east.name='East Steps / Pair 07'
 west.position.set(-53,0,-11.15);west.name='West Pier / Attendant 07'
 handle.name='Portable lantern';head.name='Hinged signal head'
 root.add(east,west);west.add(handle);handle.add(head)
 let node=east
 function item(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=node.id+'-'+g.id+'-'+m.id
  if(!groups.has(key))groups.set(key,{g,m,node,parts:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(a,b,r);tmp.scale.set(w,h,d);tmp.updateMatrix()
  groups.get(key).parts.push([tmp.matrix.clone(),new T.Color(c)])
 }
 const body=(...a)=>item(cube,enamel,...a),trim=(...a)=>item(cube,alloy,...a),
  lit=(...a)=>item(cube,neon,...a),glow=(...a)=>item(cube,led,...a)
 function disc(c,x,y,z,d,h,m=alloy){item(rod,m,c,x,y,z,d,h,d,H)}
 function rim(c,x,y,z,d){item(loop,alloy,c,x,y,z,d,d,d)}
 function plate(name,x,y,z,w,h,paint,W=512,B=128){
  const paper=globalThis.document?.createElement?.('canvas')
  const m=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
  if(paper){
   paper.width=W;paper.height=B
   const ctx=paper.getContext('2d')
   if(ctx){
    ctx.textAlign='center';ctx.textBaseline='middle'
    paint(ctx,W,B)
    m.map=new T.CanvasTexture(paper);m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=4
   }
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m)
  mesh.position.set(x,y,z);mesh.name=name
  node.add(mesh)
  return mesh
 }
 function label(name,x,y,z,w,h,c='#ffdaa4',paper='#12252c'){
  return plate(name,x,y,z,w,h,(ctx,W,B)=>{
   ctx.fillStyle=paper;ctx.fillRect(0,0,W,B)
   ctx.strokeStyle=c;ctx.lineWidth=4;ctx.strokeRect(6,6,W-12,B-12)
   ctx.fillStyle=c;ctx.font='bold 79px sans-serif';ctx.fillText(name,W/2,B*.533,W-38)
  })
 }
 function practical(o,c,x,y,z){
  const p=new T.PointLight(c,.24,2.12,1.79);p.position.set(x,y,z);o.add(p);return p
 }
 const flash=practical(east,0x5dffbf,.062,1.91,.406),bulb=practical(head,0xffad53,0,.09,.161)
 // Brass call button with an irregularly worn enamel cap, raised paired
 // hand and shoe marks, and a prismatic wheel reflector on a wire loop.
 item(rod,alloy,steel,0,1.526,0,.145,2.842,.145)
 for(const [y,d,h] of [[.207,.356,.139],[.355,.228,.182],[.804,.168,.059],[2.43,.166,.063],[2.94,.187,.076]])
  item(rod,alloy,brass,0,y,0,d,h,d)
 body(ink,0,1.558,.061,.482,1.088,.281)
 body(yellow,0,1.555,.183,.451,1.021,.136)
 trim(brass,0,1.539,.253,.421,.977,.021)
 body(off,0,1.787,.273,.399,.401,.032)
 for(const d of D){
  for(const y of [1.102,1.993])disc(steel,d*.174,y,.267,.024,.018)
  trim(brass,d*.243,1.583,.061,.029,.967,.201)
 }
 disc(ink,0,1.379,.271,.351,.056)
 disc(yellow,0,1.379,.314,.32,.052,enamel)
 rim(gold,0,1.379,.345,.281)
 disc(brass,0,1.379,.343,.236,.034)
 disc(amber,0,1.379,.362,.209,.009,enamel)
 for(let i=0;i<26;i++){
  const a=i*.713
  trim(i%3?brass:gold,Math.cos(a)*.101,1.379+.101*Math.sin(a),.367,.014,.006,.004,0,0,a)
 }
 for(const d of D){
  trim(ink,.046+d*.019,1.372,.37,.027,.039,.004,0,0,-d*.18)
  for(let j=0;j<3;j++)trim(ink,.046+d*.019+(j-1)*.008,1.4,.37,.004,.026-j*.003,.004)
 }
 trim(ink,-.046,1.389,.369,.032,.049,.005,0,0,.222)
 trim(ink,-.04,1.366,.369,.059,.017,.006)
 label('PRESS   /   07',0,1.154,.269,.251,.069)
 trim(steel,-.308,1.378,.097,.249,.04,.036,0,0,-.32)
 rim(cream,-.372,1.451,.119,.137)
 disc(off,-.369,1.319,.119,.229,.047)
 disc(ruby,-.369,1.319,.145,.207,.022,enamel)
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)if(j*j+k*k<11){
  item(cube,neon,(j+k)%3?0xfb390c:0xff8561,-.369+j*.026,1.319+k*.026,.16,.017,.017,.007,0,0,.785)
 }
 label('WEST PIER   /   PAIR 07',-.366,1.179,.145,.259,.049,'#301c11','#ffdc95')
 trim(off,0,2.066,.246,.529,.043,.276)
 // A discrete LED silhouette remains legible at an oblique camera angle.
 const walk=['...##..','...##..','..###..','.###.#.','#.##..#','..##...','..#.#..','.#...#.','#....#.']
 for(const [j,line] of walk.entries())for(const [k,v] of [...line].entries()){
  const f=v==='#'?glow:trim
  f(v==='#'?0xffffff:0x17272a,-.166+.021*k,1.894-.023*j,.297,.017,.018,.014)
 }
 const timer=plate('Crossing timer',.076,1.779,.301,.202,.214,(ctx,W,B)=>{
  ctx.fillStyle='#081418';ctx.fillRect(0,0,W,B)
 },256,256)
 let previous=''
 const portableStatus=label('PAIR   /   16',0,2.244,.095,.492,.099,'#a4eee0')
 trim(steel,0,2.244,.047,.513,.128,.074)
 // Pier intercom with perforated grille and mechanical number plate.
 node=west
 body(ink,0,1.171,0,1.066,2.036,.454)
 body(blue,0,1.177,.192,.983,1.947,.136)
 trim(steel,0,2.213,.097,1.127,.097,.701)
 lit(gold,0,2.143,.357,.956,.026,.055)
 label('WEST PIER    /    07',0,1.993,.266,.836,.169)
 for(const d of D){
  trim(brass,d*.509,1.169,.214,.038,1.951,.116)
  trim(steel,d*.417,.239,.194,.154,.137,.14)
  for(const y of [.362,1.818,2.094])disc(brass,d*.429,y,.273,.025,.019)
 }
 for(let j=0;j<6;j++){
  trim(ink,0,1.559+j*.053,.279,.833,.042,.069,.31)
  trim(steel,0,.379+j*.056,.277,.76,.046,.088,.51)
 }
 body(off,.172,1.118,.268,.486,.758,.05)
 for(const d of D)trim(brass,.17+d*.245,1.119,.31,.033,.77,.044)
 for(const y of [.739,1.5])trim(steel,.17,y,.31,.519,.036,.044)
 disc(off,-.197,.927,.279,.218,.05)
 for(let i=-3;i<=3;i++)trim(steel,-.197,.927+i*.024,.311,.184-.019*Math.abs(i),.009,.016)
 disc(amber,-.395,.924,.281,.084,.048,neon)
 label('INTERCOM',-.222,.743,.286,.308,.075)
 body(cream,-.238,1.377,.326,.324,.361,.013,0,0,.077)
 // Four paper frames hang from the louvres. The final image can be left
 // with Anna while the upper three travel back to East Steps.
 const photos=[]
 for(let i=0;i<4;i++){
  const pic=plate('Palmer family / '+(i+1),-.226,1.63-i*.148,.35,.203,.148,(ctx,W,B)=>{
   ctx.fillStyle='#dbc595';ctx.fillRect(0,0,W,B)
   ctx.fillStyle=i%2?'#886c59':'#816851';ctx.fillRect(14,10,228,168)
   ctx.fillStyle='#ceb385';ctx.fillRect(14,31,228,84)
   ctx.fillStyle='#3e382c';ctx.fillRect(14,124,228,42)
   ctx.fillStyle='#74624e';ctx.beginPath();ctx.ellipse(128,147,93,17,0,0,Math.PI*2);ctx.fill()
   ctx.strokeStyle=ctx.fillStyle='#211e1a';ctx.lineWidth=8;ctx.lineCap='round'
   for(const d of D){
    const X=128+d*(22+i*2),Y=d===1?67:53
    ctx.beginPath();ctx.arc(X,Y,13,0,Math.PI*2);ctx.fill()
    ctx.fillRect(X-12,Y+11,24,32)
    for(const k of D){
     ctx.beginPath();ctx.moveTo(X,Y+39);ctx.lineTo(X+k*12,147);ctx.stroke()
     ctx.beginPath();ctx.moveTo(X,Y+17);ctx.lineTo(X+d*26,Y+16+k*8)
     ctx.lineTo(X+d*43,Y+11+k*(i+1)*7);ctx.stroke()
    }
   }
   ctx.fillStyle='#fce5b6';ctx.font='bold 14px monospace';ctx.fillText('47  /  0'+(i+1),197,164)
  },256,192)
  photos.push(pic)
 }
 trim(brass,-.226,1.696,.368,.073,.058,.034)
 node=handle
 for(const d of D)trim(brass,d*.128,.161,0,.029,.168,.051)
 trim(amber,0,.242,0,.298,.059,.064)
 trim(ink,0,.213,.026,.181,.031,.059)
 for(let j=0;j<8;j++)trim(brass,-.067+j*.019,.218,.057,.009,.045,.009)
 body(off,0,-.189,0,.344,.141,.157)
 label('HALF WAY',0,-.183,.086,.283,.073)
 node=head
 disc(ink,0,0,0,.389,.096)
 disc(brass,0,0,.059,.347,.05)
 rim(gold,0,0,.09,.306)
 disc(0xffb241,0,0,.088,.251,.035,neon)
 for(let k=-3;k<=3;k++)trim(brass,k*.03,0,.117,.008,.221-k*k*.01,.008)
 for(const {g,m,node,parts} of groups.values()){
  const mesh=new T.InstancedMesh(g,m,parts.length)
  parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere()
  node.add(mesh)
 }
 const bay=new T.Group(),marks=[]
 bay.name='Passenger hire / Bay 07'
 for(const [x,z] of [[97,5.85],[-53,-5.2]]){
  for(const d of D){
   marks.push([x+3.21*d,z,.078,2.727],[x+d*2.381,z+Math.sign(z)*1.31,1.694,.089])
   for(let j=0;j<3;j++)marks.push([x+d*(2.98-j*.26),z-Math.sign(z)*1.31,.122,.086])
  }
 }
 const lines=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xd49c47}),marks.length)
 marks.forEach(([x,z,w,d],i)=>{
  tmp.rotation.set(0,0,0);tmp.position.set(x,.017,z);tmp.scale.set(w,.005,d);tmp.updateMatrix();lines.setMatrixAt(i,tmp.matrix)
 })
 bay.add(lines);root.add(bay)
 return function update(s={},t=0){
  const st=s.story||{}
  const beat=Math.floor(t%16),paired=st.outcome69==='pair',open=beat<8||paired
  const carried=Object.hasOwn(st,'rider69')
  const mounted=carried&&(st.place==='lampProp'||!!st.outcome69)
  if(mounted){
   if(handle.parent!==east)east.add(handle)
   handle.position.set(.468,1.601,.113)
  }else{
   if(handle.parent!==west)west.add(handle)
   handle.position.set(.173,1.091,.356)
  }
  handle.visible=!carried||mounted
  head.rotation.y=st.photo69&&!carried?-.31:mounted?-.085:.073
  photos.forEach((p,i)=>{p.visible=!st.photo69||st.copy69||i===3&&!!st.frame69})
  portableStatus.visible=paired||!!st.knock69
  bulb.intensity=mounted&&paired&&beat>=8?.63:.091
  const pulse=Math.sin(t*6.28)>-.62
  const tone=open?0x57ffd2:0xff6824
  led.color.setHex(tone).multiplyScalar(open&&pulse?1.63:.086)
  flash.color.setHex(tone);flash.intensity=pulse?.134:.051
  const key=beat+':'+paired
  if(key===previous||!timer.material.map)return
  previous=key
  const map=timer.material.map,ctx=map.image.getContext('2d')
  ctx.fillStyle='#081418';ctx.fillRect(0,0,256,256)
  ctx.fillStyle=open?'#9affe0':'#ff9856'
  ctx.font='bold 105px monospace'
  ctx.fillText(String(open?(paired?16:8)-beat:16-beat).padStart(2,'0'),128,78)
  ctx.font='bold 41px monospace';ctx.fillText(open?'WALK':'WAIT',128,159)
  ctx.font='bold 30px monospace';ctx.fillText(paired?'16 / 16':'08 / 16',128,205)
  for(let j=0;j<16;j++)ctx.fillRect(18+14*j,231,j<=beat?10:4,11)
  map.needsUpdate=true
 }
}
