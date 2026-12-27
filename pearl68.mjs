import * as T from 'three'

// A hanging archive built into the existing cabinets in Pearl Laundry.
// Coordinates are the north shop's world metres, with the viewer at +Z.
const pi=Math.PI,tau=pi*2,H=pi/2,{sin,cos}=Math
const ink=0x08191e,metal=0x314348,shadow=0x13252b,teal=0x115861,deep=0x103a40,
 jade=0x278b86,bronze=0xad693a,brass=0xe9ac5a,rust=0xb94723,red=0xd32616,
 ivory=0xeed6ad,cream=0xf6e9cd,mint=0x6bf5d3,honey=0xff9b3d,wine=0x62352e
const stamps=['UNCLAIMED','PRIVATE','JOINT','RELIEF','STRIKE','REFUND']
const coatX=24.13,coatZ=-17.348,terminalX=25.273
const dark=(c,a)=>new T.Color(c).multiplyScalar(a)

function lettering(own){
 const sheet=globalThis.document?.createElement?.('canvas')
 if(sheet)sheet.width=sheet.height=2048
 const ctx=sheet?.getContext('2d'),slots=new Map(),titles=[]
 let next=0
 const type={
  enamel:['#0c292b','#f7d9a0','#ee753e'],ticket:['#dec393','#321f17','#91260c'],
  jade:['#164c49','#e9ddc1','#73e6c3'],burnt:['#93371b','#ffda98','#431c11'],
  screen:['#0a2021','#80fadd','#e48539'],ink:['#09191a','#f8a54b','#529a89']
 }
 let salt=6491
 const rnd=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296)
 function tile(a,b='',style='enamel',kind='sign'){
  const key=[a,b,style,kind].join('|')
  if(slots.has(key))return slots.get(key)
  const tall=kind==='receipt',h=tall?512:256,w=512
  if(next+(tall?2:1)>32)throw Error('Pearl print sheet full')
  const x=(next>>3)*w,y=(next%8)*256
  if(y+h>2048){next++;return tile(a,b,style,kind)}
  next+=tall?2:1
  const rect=[(x+4)/2048,1-(y+h-4)/2048,(w-8)/2048,(h-8)/2048]
  slots.set(key,rect)
  titles.push(a)
  if(!ctx)return rect
  const [bg,fg,hi]=type[style]
  ctx.save();ctx.translate(x,y)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
  ctx.textAlign='center';ctx.textBaseline='middle'
  function text(msg,cy,px,color=fg,font='monospace',limit=w-48){
   ctx.fillStyle=color;ctx.font='bold '+px+'px '+font;ctx.fillText(msg,w/2,cy,limit)
  }
  function rule(py,color=hi){ctx.fillStyle=color;ctx.fillRect(22,py,w-44,4)}
  if(tall){
   text('PEARL   /   CLAIM CHECK',51,39)
   rule(87);text('CAROUSEL   B     •     04',128,32,hi)
   ctx.save();ctx.translate(256,242);ctx.rotate(-.065);ctx.translate(-256,-242)
   ctx.strokeStyle=hi;ctx.lineWidth=7;ctx.strokeRect(28,160,456,144)
   text(a,237,89,hi,'sans-serif',427);ctx.restore()
   text('KEEP THIS HALF',349,37)
   for(let i=0;i<67;i++){
    ctx.fillStyle=fg;ctx.fillRect(48+i*6.1,384,rnd()>.67?5:2,49+rnd()*7)
   }
   text('P 4 7   /   0 4',472,25)
  }else if(kind==='screen'){
   ctx.shadowColor=fg;ctx.shadowBlur=8
   text(b,47,37,hi);rule(78);text(a,151,92,fg,'monospace',450)
   ctx.shadowBlur=0;rule(219,fg)
   for(let y=0;y<256;y+=5){ctx.fillStyle='#021f2544';ctx.fillRect(0,y,512,2)}
  }else{
   if(kind!=='number'&&kind!=='digit'){
    ctx.lineWidth=4;ctx.strokeStyle=hi;ctx.strokeRect(14,14,w-28,h-28)
    for(let j=0;j<4;j++){ctx.fillStyle=hi;ctx.fillRect(23+(j%2)*456,23+(j>>1)*200,10,10)}
   }
   if(kind==='digit'){
    ctx.save();ctx.scale(3.6,1);ctx.fillStyle=fg;ctx.font='bold 176px monospace';ctx.fillText(a,256/3.6,131);ctx.restore()
   }else text(a,b?98:131,kind==='number'?225:b?110:142,fg,'sans-serif',kind==='number'?490:441)
   if(b)text(b,193,39,style==='ink'?hi:fg)
  }
  for(let n=0;n<600;n++){
   ctx.fillStyle=n%3?'#06080729':'#f8eba92e'
   ctx.fillRect(rnd()*w,rnd()*h,rnd()*3.8,.5+rnd()*2.3)
  }
  ctx.restore()
  return rect
 }
 const texture=ctx?own(new T.CanvasTexture(sheet)):null
 if(texture){texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4}
 return {tile,texture,titles}
}

export function makePearl68(){
 const root=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 root.name='Pearl Laundry / Lost property'
 const ui=lettering(own),batches=new Map()
 const paint=(roughness,metalness=0,side=T.FrontSide)=>own(new T.MeshStandardMaterial({roughness,metalness,vertexColors:true,side}))
 const iron=paint(.32,.62),enamel=paint(.41,.24),cotton=paint(.8,.019,T.DoubleSide),
  shell=paint(.43,.12,T.DoubleSide),paper=paint(.74),sign=own(new T.MeshBasicMaterial({map:ui.texture,vertexColors:true,toneMapped:false})),
  light=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})),
  glass=own(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.116,depthWrite:false,
   roughness:.128,metalness:.39,side:T.DoubleSide,forceSinglePass:true}))
 const family=new Map([[iron,'Brass and steel'],[enamel,'Baked enamel'],[cotton,'Wool'],
  [shell,'Waxed canvas'],[paper,'Claim card'],[sign,'Lettering'],[light,'Lamps'],[glass,'Glass']])
 const group=name=>{const o=new T.Group();o.name=name;root.add(o);return o}
 const coat=group('Pearl / Coat 47'),slip=group('Pearl / Relief slip'),
  screen=group('Pearl / Filing display'),scan=group('Pearl / Scanner')
 let parent=root
 const batch=m=>{
  const key=parent.id+'/'+m.id
  if(!batches.has(key))batches.set(key,{parent,m,p:[],c:[],u:[],i:[]})
  return batches.get(key)
 }
 const hue=new T.Color(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 const tmp=new T.Object3D(),box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,14),
  washer=new T.CylinderGeometry(.5,.5,1,28),bar=new T.CylinderGeometry(.5,.5,1,7),
  torus=new T.TorusGeometry(.474,.026,6,26)
 function vert(b,p,c,u,w){
  b.p.push(...p);b.u.push(u,w);hue.set(c);b.c.push(hue.r,hue.g,hue.b)
 }
 function solid(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const b=batch(m),base=b.p.length/3,a=g.attributes
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(rx?.isQuaternion)tmp.quaternion.copy(rx)
  else tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.updateMatrix()
  for(let j=0;j<a.position.count;j++){
   v.fromBufferAttribute(a.position,j).applyMatrix4(tmp.matrix)
   vert(b,[v.x,v.y,v.z],c,a.uv.getX(j),a.uv.getY(j))
  }
  if(g.index)for(const i of g.index.array)b.i.push(base+i)
  else for(let i=0;i<a.position.count;i++)b.i.push(base+i)
 }
 const plate=(c,...a)=>solid(box,enamel,c,...a),trim=(c,...a)=>solid(box,iron,c,...a),
  lit=(c,...a)=>solid(box,light,c,...a),drum=(c,x,y,z,d,h,m=iron,g=cyl)=>solid(g,m,c,x,y,z,d,h,d,H),
  rim=(c,x,y,z,d,m=iron)=>solid(torus,m,c,x,y,z,d,d,d)
 function rod(c,d,p,q,m=iron){
  v.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);const h=v.length()
  const rot=new T.Quaternion().setFromUnitVectors(up,v.normalize())
  solid(bar,m,c,(p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,d,h,d,rot)
 }
 function wire(c,d,points,m=iron){
  for(let i=1;i<points.length;i++)rod(c,d,points[i-1],points[i],m)
 }
 function sheet(m,c,n,k,point,rect=[0,0,1,1]){
  const b=batch(m),base=b.p.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const u=i/n,w=j/k,p=point(u,w)
   vert(b,p,typeof c==='function'?c(u,w):c,rect[0]+u*rect[2],rect[1]+w*rect[3])
   if(i&&j){
    const s=base+j*(n+1)+i
    b.i.push(s-n-2,s-n-1,s,s-n-2,s,s-1)
   }
  }
 }
 function label(x,y,z,w,h,...args){
  sheet(sign,0xffffff,1,1,(u,v)=>[x+(u-.5)*w,y+(v-.5)*h,z],ui.tile(...args))
 }
 function bolt(x,y,z,d=.019,angle=.435){
  drum(brass,x,y,z,d,.007)
  trim(shadow,x,y,z+.004,d*.68,d*.12,.002,0,0,angle)
 }
 function carrier(x,z,length=.2){
  trim(ink,x,2.947,z,.105,.082,.071)
  drum(bronze,x,2.957,z+.048,.072,.031)
  drum(brass,x,2.957,z+.068,.035,.013)
  trim(metal,x,2.875,z,.027,.143,.028)
  rim(brass,x,2.823,z+.006,.066)
  wire(brass,.014,[[x-.035,2.798,z],[x-.028,2.823,z],[x,2.833,z],[x+.027,2.808,z],[x+.023,2.774,z],[x,2.757,z],[x,2.746-length*.15,z]])
 }
 // Chain, twin-run monorail and addressable trolley stops. The public
 // aisle runs between the two housings, including beneath the back sign.
 for(const side of [-1,1]){
  const x=27+side*2.817
  plate(deep,x,2.206,-18.038,3.535,2.091,.076)
  for(let j=0;j<25;j++){
   const u=x-1.688+j*.141
   plate(j%2?0x132f30:0x13282a,u,2.185,-17.987,.132,1.965,.043)
   if(j%3===0)trim(metal,u,2.14,-17.956,.013,1.95,.03)
  }
  for(const d of [-1,1]){
   const u=x+1.719*d
   trim(ink,u,2.15,-17.714,.08,1.957,.713)
   trim(jade,u,2.15,-17.348,.059,1.937,.024)
   trim(brass,u,2.142,-17.329,.013,1.724,.009)
   for(let j=0;j<5;j++)bolt(u,1.342+j*.388,-17.319,.024)
  }
  trim(ink,x,1.258,-17.418,3.445,.152,.055)
  trim(bronze,x,1.339,-17.397,3.445,.022,.036)
  plate(teal,x,3.139,-17.737,3.541,.239,.766)
  trim(brass,x,3.022,-17.341,3.534,.025,.04)
  for(let j=0;j<32;j++){
   const u=x-1.561+j*.101
   trim(ink,u,2.971,-17.408,.092,.082,.054)
   trim(j%7===2?brass:metal,u,2.988,-17.376,.079,.018,.024)
   drum(j%7===2?brass:bronze,u,2.954,-17.372,.023,.021)
   if(j<6||j>25)trim(ink,u,3.141,-17.346,.062,.103,.018,0,0,-.169)
  }
  trim(metal,x,2.913,-17.431,3.463,.041,.089)
  trim(brass,x,2.922,-17.379,3.367,.01,.023)
  lit(side<0?mint:honey,x,2.892,-17.659,3.234,.018,.072)
  label(x,3.135,-17.347,1.831,.199,side<0?'PEARL   /   CLAIMS':'PEARL   /   STORAGE','','jade')
  // Frosted fronts slide in front of the existing wrapped garments.
  trim(ink,x,1.451,-17.441,3.322,.284,.027)
  for(let j=0;j<18;j++){
   const u=x-1.539+j*.181
   trim(j%3===2?teal:deep,u,1.467,-17.423,.17,.233,.013)
   trim(j%4?metal:bronze,u,1.415,-17.405,.123,.034,.022)
  }
 }
 // Coats farther along the line face end-on with progressively darker
 // shoulders. The brass hooks remain distinct against the back plates.
 const colors=[0x542f27,0x264659,0x914723,0x23353f,0x456669,0x263843,0x536163,0x3d5c59,0x744232,0x465063]
 function parked(x,j,n){
  const q=j/(n-1),z=-17.71+.157*q,lean=.087*sin(j*7.67)
  const low=1.622+.225*(.5+.5*sin(j*3.765))
  const shade=colors[j%colors.length]
  carrier(x,-17.411)
  rod(metal,.024,[x,2.773,-17.418],[x,2.675,z])
  rod(bronze,.041,[x,2.669,z],[x+.066,2.548,z+.214],enamel)
  function cut(u,w,off=0){
   const a=(u-.5)*tau,p=1-(w>.84?Math.pow((w-.84)/.16,2)*.622:0)
   const f=.008*sin(7*a+5*w)+.006*cos(4*a-w*4)
   return [x+sin(a)*(.071+.019*(1-w)+f+off)*p+lean*(1-w)+.049*cos(a),
    low+(2.653-low)*w+.024*sin(a)*(1-w),z+cos(a)*(.225+.014*cos(4*w)+f+off)*p]
  }
  sheet(cotton,(u,w)=>dark(shade,(.55+.48*w)*(.73+.27*q)*(.91+.09*cos(u*31+w*4))),14,8,cut)
  sheet(cotton,ink,14,1,(u,w)=>cut(u,.942+w*.049,.009))
  sheet(cotton,dark(shade,1.31),10,1,(u,w)=>cut(u,.022+w*.024,.008))
  wire(ink,.008,[[x,2.55,z+.167],[x+.014,2.482,z+.231],[x+.017,2.397,z+.243]])
  plate(j%3?ivory:rust,x+.018,2.372,z+.253,.072,.109,.012,0,0,lean*1.6)
  trim(ink,x+.018,2.399,z+.262,.033,.011,.005)
  for(let i=0;i<3;i++)plate(ink,x+.01,2.341+i*.013,z+.262,.039-i*.004,.004,.004)
 }
 for(let i=0;i<6;i++)parked(22.654+i*.184,i,6)
 for(let i=0;i<12;i++)parked(28.347+i*.211,i,12)
 for(const x of [30.936,31.281]){
  plate(deep,x,2.143,-17.467,.332,1.393,.143)
  for(let i=0;i<4;i++){
   const y=1.722+i*.32
   plate(ink,x,y,-17.389,.302,.305,.033)
   plate(i===1?rust:teal,x,y,-17.356,.292,.29,.038)
   trim(bronze,x,y,-17.331,.202,.093,.012)
   trim(ivory,x,y,-17.322,.177,.067,.008)
   trim(ink,x,y,-17.313,.107,.012,.008)
   trim(brass,x,y-.094,-17.301,.116,.02,.055)
  }
 }
 label(31.097,2.788,-17.319,.639,.14,'HOLD   /   48 H','','burnt')
 // Laminated timber hanger with a hooked neck and retaining clips.
 const X=coatX,Z=coatZ
 carrier(X,Z)
 for(const s of [-1,1]){
  const neck=[[X,2.733,Z],[X+.084*s,2.707,Z],[X+.234*s,2.642,Z],[X+.319*s,2.597,Z],[X+.324*s,2.553,Z]]
  wire(0xa06031,.047,neck,enamel)
  wire(0xdd984e,.013,neck.map(([x,y,z])=>[x,y+.009,z+.021]),enamel)
  wire(0x633416,.007,neck.map(([x,y,z])=>[x,y-.009,z+.021]),enamel)
 }
 rod(bronze,.023,[X-.321,2.556,Z],[X+.321,2.556,Z])
 trim(brass,X,2.724,Z+.017,.071,.053,.022)
 bolt(X,2.725,Z+.031,.016)
 // The hanging garment uses a continuous shell, front storm placket and
 // separate bent sleeves. The copper tape follows the cloth at each fold.
 parent=coat
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
 const fabric=(u,w)=>dark(0x105055,(.63+.48*w)*(.83+.12*cos(12*u*tau+3*w)+.12*cos(7*u*tau-w*2)))
 function body(u,w,off=0){
  const a=(u-.5)*tau
  const top=smooth(.915,1,w),hem=(1-w)**4
  const fold=(.012*sin(8*a+3*w)+.007*cos(13*a-7*w)+.006*sin(5*a-w*4))*(.57+.53*hem)
  const width=.264+.063*hem-.021*Math.exp(-(((w-.38)/.17)**2))+.052*smooth(.70,.90,w)-.202*top
  const y=1.214+w*1.434-.117*sin(a)**2*smooth(.77,1,w)
  return [X+(width+fold+off)*sin(a),y+(.021*sin(5*a)+.014*sin(3*a))*hem,
   Z+(.064+.014*hem+.012*smooth(.55,.89,w)+fold+off)*cos(a)+.005*sin(w*18)]
 }
 sheet(shell,fabric,64,38,body)
 function facing(c,a,b,lo,hi,off=.004,m=shell,n=36,k=2){
  sheet(m,c,n,k,(u,v)=>body(a+(b-a)*u,lo+(hi-lo)*v,off))
 }
 for(const [y,h,c] of [[.026,.007,0x367772],[.038,.003,ink],[.445,.046,deep],[.492,.003,jade],[.639,.005,honey],[.65,.074,0xce5931],[.674,.022,0xf7b568],[.732,.005,bronze]]){
  facing(c,0,1,y,y+h,y===.674?.008:.004,y===.674?iron:shell,64)
 }
 for(const s of [-1,1]){
  const x=X+s*.306
  function sleeve(u,w,off=0){
   const a=(u-.5)*tau,r=(.061+.035*w+.009*sin(w*8)+.004*cos(a*4+w*18))*(1-.75*smooth(.905,1,w))
   return [x+s*(.056*(1-w)-.031*smooth(.748,1,w))+(r+off)*sin(a),
    1.503+w*1.052+.015*s*cos(a)+.029*sin(a)*s*(1-w),Z+.009+.014*sin(w*5)+(r*.766+off)*cos(a)]
  }
  sheet(shell,fabric,28,23,sleeve)
  for(const [v,h,c] of [[.009,.087,deep],[.088,.005,bronze],[.111,.009,jade],[.597,.105,0xc55627],[.631,.035,0xfdb562],[.71,.009,bronze]]){
   sheet(shell,c,28,2,(u,w)=>sleeve(u,v+h*w,v===.631?.009:.005))
  }
  const cuff=sleeve(.5,.044,.012)
  bolt(...cuff,.023)
  const a=s<0?.315:.559
  sheet(shell,deep,14,9,(u,w)=>body(a+u*.128,.184+w*.184+s*u*.008,.008))
  sheet(shell,0x176260,14,3,(u,w)=>body(a+u*.128,.321+w*.052+s*u*.011,.013))
  sheet(shell,jade,14,1,(u,w)=>body(a+u*.128,.321+w*.003+s*u*.011,.016))
  bolt(...body(a+.068,.347,.019),.019)
  // Collar points, topstitching and hanger clips.
  const lapel=(u,w,p=0)=>[X+s*(.029+.086*u+.075*w*(1-u)+.032*w),
    2.39+.257*w+.064*u*(1-w)-.062*u*w,Z+.098+p-.025*u+.018*sin(w*pi)]
  sheet(shell,0x215f60,7,7,(u,w)=>lapel(u,w))
  sheet(shell,0x477e72,9,1,(u,w)=>lapel(u,.034+w*.015,.003))
  trim(metal,X+s*.218,2.595,Z+.03,.041,.114,.043,0,0,s*.214)
  trim(brass,X+s*.217,2.556,Z+.061,.051,.04,.029,0,0,s*.214)
  bolt(X+s*.217,2.559,Z+.076,.013)
 }
 facing(ink,.483,.518,.075,.884,.009,enamel,4,38)
 facing(0x2a706a,.485,.495,.075,.884,.012,shell,2,38)
 for(let i=0;i<35;i++)trim(bronze,...body(.504,.092+i*.022,.013),.009,.006,.006)
 for(let i=0;i<6;i++)bolt(...body(.488,.133+i*.137,.019),.014)
 trim(brass,...body(.504,.812,.023),.021,.06,.018,0,0,-.19)
 // Narrow raised brass rails distinguish the belt from the storm flap.
 for(const s of [-1,1]){
  trim(brass,X+s*.047,1.886,Z+.081,.009,.064,.012)
  trim(brass,X,1.886+s*.03,Z+.081,.102,.008,.012)
 }
 // Folded hood and a lined neck opening settle over the wood.
 sheet(shell,(u,w)=>dark(0x174e4e,.57+.75*w),32,7,(u,w)=>{
  const a=(u-.5)*tau,r=.103+.024*sin(pi*w)
  return [X+sin(a)*r,2.538+.128*w-.083*w*Math.max(0,cos(a)),Z+.083*cos(a)+.009]
 })
 const seam=[]
 for(let j=0;j<=24;j++){
  const a=(j/24-.5)*tau
  seam.push([X+.104*sin(a),2.667-.083*Math.max(0,cos(a)),Z+.084*cos(a)+.011])
 }
 wire(0x698373,.007,seam,shell)
 const patch=[X+.134,2.33,Z+.094]
 trim(ink,...patch,.162,.141,.022)
 label(patch[0],patch[1],patch[2]+.012,.151,.129,'47','','ink','number')
 parent=root
 // A vacant hook still points to its original claim number.
 label(X,2.462,-17.939,.341,.191,'47','','ink','number')
 // The control box sits against the rear wall. Its sloping metal edges,
 // bezels, selector rings and torn paper all project towards the customer.
 const C=terminalX
 function rounded(x,y,z,w,h,d,r,c,m=enamel){
  const s=new T.Shape(),a=w/2-r,b=h/2-r
  s.moveTo(-a,-h/2)
  s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b)
  s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2)
  s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b)
  s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2)
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:2,curveSegments:4})
  solid(g,m,c,x,y,z-d*.5,1,1,1)
  g.dispose()
 }

 for(const s of [-1,1]){
  const x=C+s*.484
  rod(ink,.057,[x,1.172,-17.63],[x,2.922,-17.63])
  for(const y of [1.68,2.885])rod(bronze,.08,[x,y-.031,-17.63],[x,y+.031,-17.63])
  wire(bronze,.021,[[x,2.713,-17.51],[x,2.839,-17.48],[x-s*.09,2.916,-17.398],[x-s*.198,2.923,-17.398]])
 }
 rounded(C,2.172,-17.561,1.054,1.381,.324,.072,ink)
 rounded(C,2.172,-17.38,1.031,1.365,.062,.063,bronze,iron)
 rounded(C,2.172,-17.339,.996,1.335,.029,.052,deep)
 rounded(C,2.172,-17.318,.929,1.265,.019,.037,teal)
 for(const s of [-1,1])for(let i=0;i<5;i++)bolt(C+.475*s,1.599+i*.287,-17.312,.024,i*1.327)
 label(C,2.706,-17.301,.873,.122,'MOTOR  /  04','ROTARY GARMENT RETURN','ink')
 // Black gasket, copper raster surround and inset glass.
 rounded(C,2.452,-17.291,.864,.32,.031,.049,ink)
 rounded(C,2.452,-17.27,.835,.29,.019,.041,brass,iron)
 rounded(C,2.452,-17.251,.806,.263,.014,.035,shadow)
 const faces=stamps.map((a,i)=>ui.tile(a,i?'47   /   FILED':'47   /   RELIEF','screen','screen'))
 parent=screen
 sheet(sign,0xffffff,1,1,(u,w)=>[C+(u-.5)*.744,2.452+(w-.5)*.227,-17.239],faces[0])
 parent=root
 sheet(glass,0x408b82,10,6,(u,w)=>[C+(u-.5)*.759,2.452+(w-.5)*.246,-17.232+.009*sin(u*pi)*sin(w*pi)])
 parent=scan
 lit(0x53ad94,C,0,-17.236,.72,.0029,.003)
 parent=root
 const dialY=2.117
 for(const s of [-1,1]){
  const x=C+s*.29
  drum(ink,x,dialY,-17.292,.29,.034,iron,washer)
  drum(0x745138,x,dialY,-17.269,.243,.024,iron,washer)
  rim(brass,x,dialY,-17.248,.234)
  for(let i=0;i<21;i++){
   const a=(i-10)*.235,r=.123
   trim(i%5?ivory:red,x+sin(a)*r,dialY+cos(a)*r,-17.245,.005,i%5?.012:.025,.007,0,0,-a)
  }
  drum(brass,x,dialY,-17.247,.163,.032,iron,washer)
  drum(ink,x,dialY,-17.227,.098,.018)
  trim(bronze,x,dialY,-17.223,.058,.169,.038,0,0,s*.73)
  trim(brass,x,dialY,-17.202,.048,.157,.006,0,0,s*.73)
  drum(0x8d512e,x,dialY,-17.199,.031,.006)
  trim(ink,x,dialY,-17.194,.024,.004,.003,0,0,-.81)
  label(x,dialY-.182,-17.302,.245,.059,s<0?'RACK':'TRACK','','jade')
 }
 trim(ink,C,dialY,-17.274,.257,.201,.08)
 for(const s of [-1,1]){
  label(C+s*.057,dialY,-17.229,.105,.15,s<0?'4':'7','','ink','digit')
  trim(metal,C+s*.057,dialY,-17.225,.11,.004,.004)
 }
 rim(bronze,C,dialY-.148,-17.263,.071)
 drum(red,C,dialY-.148,-17.253,.05,.041,light)
 // Tear bar, feed rollers and replaceable spool.
 rounded(C,1.697,-17.326,.902,.334,.113,.024,ink)
 for(const s of [-1,1]){
  const x=C+s*.316
  for(let j=0;j<6;j++)trim(metal,x,1.599+.024*j,-17.254,.174,.012,.029)
  bolt(x-.053,1.783,-17.256);bolt(x+.053,1.783,-17.256)
 }
 rim(brass,C-.328,1.841,-17.319,.064)
 drum(mint,C-.328,1.841,-17.303,.047,.022,light)
 trim(metal,C,1.753,-17.245,.431,.129,.052)
 trim(ink,C,1.753,-17.216,.413,.074,.012)
 for(const s of [-1,1])drum(bronze,C+s*.188,1.753,-17.207,.04,.013)
 const rollerX=C+.297
 trim(ink,rollerX,1.836,-17.29,.173,.056,.052)
 trim(red,rollerX,1.836,-17.242,.116,.036,.063)
 for(let i=0;i<3;i++)trim(rust,rollerX-.029+i*.029,1.836,-17.208,.008,.031,.004)
 // Thermal receipt bows out from the slot, then curls in towards the toe.
 parent=slip
 const ticket=ui.tile('47 / RELIEF','','ticket','receipt')
 const curl=(u,w,lift=0)=>[C+(u-.5)*.327-.011*(1-w),1.274+w*.476+.006*sin(10*u)*(1-w),-17.208-.026*sin(2*pi*w)-.069*(1-w)+lift]
 sheet(paper,ivory,9,18,curl)
 sheet(sign,0xffffff,9,18,(u,w)=>curl(u,.018+.968*w,.002),ticket)
 for(let j=0;j<21;j++)solid(box,paper,ivory,...curl((j+.5)/21,0),.013,.015,.003,0,0,pi/4)
 parent=root
 // A slim service channel between the moving coats and the selector.
 trim(ink,24.637,2.114,-17.372,.08,1.478,.119)
 for(let j=0;j<16;j++)lit(j===7?red:j<8?honey:0x296565,24.637,1.487+j*.084,-17.307,.043,.039,.008)
 // Every material and story group is one indexed mesh. The filing stamp
 // changes only the display's atlas coordinates. No frame rebuilds geometry.
 let view
 for(const b of batches.values()){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2))
  g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
  g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,b.m)
  mesh.name=b.parent.name+' / '+family.get(b.m)
  b.parent.add(mesh)
  if(b.parent===screen)view=g.attributes.uv
 }
 batches.clear()
 for(const g of [box,cyl,washer,bar,torus])g.dispose()
 const meta=root.userData
 meta.labels=ui.titles
 meta.coat=[X,2.185,Z+.08];meta.slip=curl(.5,.509,.002)
 meta.display=[C,2.452,-17.239]
 meta.camera=[24.76,1.855,-15.18];meta.target=[24.56,1.946,-17.4]
 let current=-1
 function update(t=0,st={}){
  const filing=typeof st?.filing68==='string'?st.filing68.toUpperCase():''
  const status=Math.max(0,stamps.indexOf(filing))
  coat.visible=!st?.left68;slip.visible=!st?.slip68
  scan.position.y=2.452+.106*(1-2*((t*.316%1+1)%1))
  if(status!==current){
   current=status
   const [x,y,w,h]=faces[status]
   for(let i=0;i<4;i++)view.setXY(i,x+w*(i%2),y+h*(i>>1))
   view.needsUpdate=true
   meta.status=stamps[status]
  }
 }
 update()
 return {root,update,dispose(){
  root.removeFromParent()
  for(const item of assets)item.dispose()
  assets.clear()
 }}
}
