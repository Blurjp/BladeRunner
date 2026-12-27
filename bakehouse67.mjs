import * as T from 'three'

// All dimensions are in world metres. The two work islands and the two
// window counters share the collision footprints of the south arcade.
const PI=Math.PI,H=PI/2,sides=[-1,1]
const coal=0x14191c,iron=0x28363a,slate=0x405157,ink=0x14282b,old=0x774623,
 brass=0xe0a555,gold=0xffda87,copper=0xa45b33,burnt=0x763112,teal=0x0e514c,
 jade=0x297267,chalk=0xe1d3b4,rust=0xbc3e21,milk=0xfff0cd,honey=0xffb85f,
 linen=0xcfa775,coffee=0x321f1a,tan=0xd07e32

function canvas(width,height){
 const sheet=globalThis.document?.createElement?.('canvas')
 if(!sheet)return
 sheet.width=width;sheet.height=height
 return sheet.getContext('2d')
}
function grain(ctx,rnd){
 const {width:w,height:h}=ctx.canvas
 ctx.fillStyle='#b2784e';ctx.fillRect(0,0,w,h)
 for(let i=0;i<1230;i++){
  const x=rnd()*w*1.65-w*.68,y=h*rnd(),l=w*rnd()*.73
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.bezierCurveTo(x+l*.43,y-3.8,x+l*.75,y+rnd()*5,x+l,y)
  ctx.strokeStyle=i%3?'#5b240b49':'#fbc5843e'
  ctx.lineWidth=.2+rnd()*1.7;ctx.stroke()
 }
 for(let k=0;k<6;k++){
  const x=rnd()*w,y=rnd()*h
  for(let j=1;j<8;j++){
   ctx.strokeStyle='#642e1659';ctx.lineWidth=rnd()*2
   ctx.beginPath();ctx.ellipse(x,y,7*j,j*1.35,.012*j,0,2*PI);ctx.stroke()
  }
 }
 for(let k=0;k<5200;k++){
  ctx.fillStyle=k%5?'#491c0e2e':'#ffe0a863'
  ctx.fillRect(w*rnd(),h*rnd(),.4+rnd()*9,.5+rnd()*.63)
 }
}
// One padded atlas. Small docket copies use the exact same crop as
// their original. Keep the token separate so taking it leaves the die.
function printShop(placards,attach,own,rnd){
 const W=2048,N=512,ctx=canvas(W,W),plates=new Map()
 const pages=new Map()
 const type=[
  ['#142822','#ffd27c','#ede7cc'],['#e6c792','#311d14','#90331f'],
  ['#782315','#ffe7ad','#ffb95e'],['#132020','#f6e4b9','#8ccbb8'],
  ['#b4742e','#251507','#fcdb8c'],['#133a38','#ffe0a9','#f8bc57']
 ]
 function expose(s){
  const [paper,pen,accent]=type[s.style]
  const degree=s.kind==='coin'?1:s.kind==='menu'?1:s.kind==='bag'?1:s.kind==='strip'?4:2
  const w=N,h=N/degree
  const key=[s.title,s.memo,s.style,s.kind].join('/')
  if(plates.has(key))return plates.get(key)
  let x=0
  for(let k=1;k<4;k++)if(rows[k]<rows[x])x=k
  const y=rows[x]
  if(y+h>W)throw Error('Gannet print sheet overflow')
  rows[x]+=h
  x*=N
  const plate={x,y,w,h}
  plates.set(key,plate)
  if(!ctx)return plate
  ctx.save();ctx.translate(x,y)
  ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
  ctx.fillStyle=paper
  const circle=s.kind==='coin'
  if(circle){
   ctx.beginPath();ctx.arc(256,256,250,0,PI*2);ctx.clip()
   const bevel=ctx.createLinearGradient(0,0,382,480)
   for(const [u,c] of [[0,'#965118'],[.37,'#f8cc70'],[.43,'#ffe093'],[.85,'#b7732e'],[1,'#8a4a1e']])bevel.addColorStop(u,c)
   ctx.fillStyle=bevel
  }
  ctx.fillRect(0,0,w,h)
  ctx.textAlign='center';ctx.textBaseline='middle'
  function text(t,x,y,size,max=w-44,c=pen,font='bold',family='sans-serif'){
   ctx.fillStyle=c;ctx.font=font+' '+size+'px '+family
   ctx.fillText(t,x,y,max)
  }
  ctx.strokeStyle=pen;ctx.lineWidth=4
  if(circle){
   for(const r of [212,235]){ctx.beginPath();ctx.arc(256,256,r,0,PI*2);ctx.stroke()}
   for(let n=0;n<60;n++){
    ctx.save();ctx.translate(256,256);ctx.rotate(n*PI/30)
    ctx.fillStyle=pen;ctx.fillRect(-2,-232,4,n%5===0?17:9)
    ctx.restore()
   }
   text('G A N N E T',256,120,33,255,pen,'700','serif')
   text(s.title,260,276,263,332,'#ffdb84','bold','serif')
   text(s.title,256,271,263,332,pen,'bold','serif')
   text(s.memo,256,394,30,253,pen,'700','monospace')
  }else if(s.kind==='menu'){
   ctx.strokeRect(9,9,w-18,h-18)
   text(s.title,256,79,71,440,pen,'italic bold','serif')
   ctx.fillStyle=accent;ctx.fillRect(37,126,438,4)
   const lines=s.memo.split('|')
   for(const [i,line] of lines.entries()){
    const [item,price]=line.split('/')
    ctx.textAlign='left';text(item,42,179+63*i,37,327,pen,'bold','monospace')
    ctx.textAlign='right';text(price,466,179+63*i,39,105,accent,'bold','monospace')
   }
   ctx.textAlign='center';text('F R O M   T H E   O V E N',256,461,22,453,accent,'bold','monospace')
  }else if(s.kind==='bag'){
   ctx.strokeRect(14,14,w-28,h-28)
   ctx.strokeRect(25,25,w-50,h-50)
   text(s.title,256,100,75,411,pen,'bold','serif')
   for(const k of sides){
    ctx.save();ctx.translate(256,318);ctx.rotate(k*.79);ctx.translate(0,-75)
    ctx.fillStyle=accent;ctx.fillRect(-6,-108,12,221)
    for(let n=0;n<4;n++)for(const d of sides){
     ctx.beginPath();ctx.ellipse(d*19,n*42-89,28,12,d*1.02,0,2*PI);ctx.fill()
    }
    ctx.restore()
   }
   text(s.memo,256,421,48,407,pen,'bold','monospace')
  }else{
   ctx.strokeRect(8,8,w-16,h-16)
   if(s.memo){
    text(s.title,256,97,94,461,pen,'bold','serif')
    ctx.fillStyle=accent;ctx.fillRect(27,154,458,4)
    text(s.memo,256,198,38,456,accent,'bold','monospace')
   }else text(s.title,256,h*.52,h*.69,459,pen,s.style===3?'italic bold':'bold',s.style===3?'serif':'sans-serif')
  }
  for(let i=0;i<1000;i++){
   ctx.fillStyle=i%3?'#13080338':'#fff3dc41'
   ctx.fillRect(rnd()*w,rnd()*h,rnd()*3+.3,rnd()*2+.4)
  }
  ctx.restore()
  return plate
 }
 const rows=[0,0,0,0]
 for(const s of [...placards].sort((a,b)=>a.kind.localeCompare(b.kind))){
  const {x,y,w,h}=expose(s)
  if(!pages.has(s.token))pages.set(s.token,{p:[],uv:[],i:[]})
  const {p,uv,i}=pages.get(s.token),n=p.length/3
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const pt=new T.Vector3((u-.5)*s.w,(v-.5)*s.h,0)
   pt.applyEuler(new T.Euler(s.pitch,s.yaw,0,'YXZ'))
   p.push(s.x+pt.x,s.y+pt.y,s.z+pt.z)
   uv.push((x+3+u*(w-6))/W,1-(y+3+(1-v)*(h-6))/W)
  }
  i.push(n,n+1,n+2,n,n+2,n+3)
 }
 const print=own(new T.MeshBasicMaterial({alphaTest:.48,toneMapped:false}))
 if(ctx){
  const map=own(new T.CanvasTexture(ctx.canvas))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;print.map=map
 }
 for(const [token,buf] of pages){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(buf.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(buf.uv,2))
  g.setIndex(buf.i);g.computeVertexNormals()
  attach(new T.Mesh(g,print),token,token?'Stamped face / 13':'Gannet / painted signs and order slips')
 }
}

export function makeBakehouse67(){
 const root=new T.Group(),take=new T.Group(),pool=new Set(),own=o=>(pool.add(o),o)
 root.name='Gannet Bakery / The Thirteenth Place'
 take.name='Gannet / meal token 13';root.add(take)
 const labels=[],sets=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0),axis=new T.Vector3()
 let seed=672493
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=arr=>arr[Math.floor(arr.length*rnd())]
 const primitive=(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,token=false)=>{
  const key=[g.id,m.id,token].join('/')
  if(!sets.has(key))sets.set(key,{g,m,token,parts:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(rx?.isQuaternion)tmp.quaternion.copy(rx)
  else tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.updateMatrix()
  const tint=new T.Color(c)
  if(m===light)tint.multiplyScalar(1.42)
  sets.get(key).parts.push([tmp.matrix.clone(),tint])
 }
 function attach(mesh,token,name){
  mesh.name=name
  ;(token?take:root).add(mesh)
 }
 const box=own(new T.BoxGeometry()),pin=own(new T.CylinderGeometry(.5,.5,1,8)),
  disk=own(new T.CylinderGeometry(.5,.5,1,24)),orb=own(new T.SphereGeometry(.5,9,6)),
  loop=own(new T.TorusGeometry(.473,.027,6,26)),shade=own(new T.CylinderGeometry(.212,.5,1,16)),
  spike=own(new T.ConeGeometry(.5,1,7,8)),plane=own(new T.PlaneGeometry())
 const wall=own(new T.MeshStandardMaterial({roughness:.78,metalness:.045})),
  metal=own(new T.MeshStandardMaterial({roughness:.317,metalness:.56})),
  timber=own(new T.MeshStandardMaterial({roughness:.52,metalness:.055})),
  light=own(new T.MeshBasicMaterial({toneMapped:false})),
  fire=own(new T.MeshBasicMaterial({toneMapped:false})),
  pane=own(new T.MeshStandardMaterial({roughness:.17,metalness:.28,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}))
 // Sculpt the base flame into an asymmetric rolling tongue. A second
 // phase on the GPU catches turbulence above the grate.
 const firePos=spike.attributes.position
 for(let i=0;i<firePos.count;i++){
  const u=firePos.getY(i)+.5
  firePos.setX(i,firePos.getX(i)*(1+.34*Math.sin(u*PI))+.238*Math.sin(u*7.81)*u)
 }
 spike.computeVertexNormals()
 const wood=canvas(1024,256)
 if(wood){
  let n=323
  grain(wood,()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296))
  const map=own(new T.CanvasTexture(wood.canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  timber.map=map
 }else timber.color.set(0xa86641)
 const rain={value:1},time={value:0}
 fire.onBeforeCompile=s=>{
  s.uniforms.fireTime67=time
  s.vertexShader='varying float height67; uniform float fireTime67;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   height67=position.y+.5;
   float roll=instanceMatrix[3].x*38.+height67*7.-fireTime67*10.;
   transformed.x+=height67*.23*sin(roll);
   transformed.z+=height67*.127*cos(roll*.59);`)
  s.fragmentShader='varying float height67;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.rgb*=mix(vec3(2.4,3.,2.7),vec3(.374,.194,.12),height67);
   diffuseColor.rgb+=vec3(.168,.085,.04)*(1.-height67);`)
 }
 // Rivulets run on the outer glass only. The interior remains sheltered.
 pane.onBeforeCompile=s=>{
  s.uniforms.water67=rain;s.uniforms.clock67=time
  s.vertexShader='varying vec2 window67;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n window67=(instanceMatrix*vec4(transformed,1.)).xy;')
  s.fragmentShader='varying vec2 window67; uniform float water67,clock67;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 uv67=window67*vec2(76.,9.);
    float phase67=fract(sin(floor(uv67.x)*32.813)*437.78);
    uv67.y+=phase67*30.+clock67*(.26+phase67*.631);
    vec2 xy67=fract(uv67)-.5;
    float riv67=1.-smoothstep(.05,.26,length(xy67*vec2(.89,3.8)));
    float wet67=water67*(riv67+.3*(.5+xy67.y)*(1.-smoothstep(.02,.18,abs(xy67.x))))*step(.41,phase67);
    diffuseColor.a+=wet67*.53;`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=vec3(.244,.411,.52)*wet67;`)
 }
 for(const m of [wall,metal,timber]){
  m.customProgramCacheKey=()=> 'warm67'
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 place67;\n'+s.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n place67=(instanceMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='varying vec3 place67;\n'+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p67=place67;
     float grit67=fract(dot(fract(floor(p67.xy*vec2(155.,118.)+p67.z*117.)*.02331),vec2(13.78,74.22)));
     diffuseColor.rgb*=.918+.12*grit67;`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     float face67=abs(p67.x-27.);
     vec3 v67=vec3(face67-2.6,p67.y-1.9,p67.z-17.03);
     vec3 fire67=p67-vec3(29.44,1.31,17.3);
     float glow67=.76/(1.+2.31*dot(v67,v67));
     float hearth67=1.43/(1.+3.91*dot(fire67,fire67));
     float trough67=.566/(1.+5.8*pow(abs(p67.y-1.271),2.)+2.1*pow(abs(p67.z-13.563),2.));
     totalEmissiveRadiance+=(diffuseColor.rgb+.024)*(vec3(.997,.461,.148)*(glow67+trough67)+vec3(1.,.264,.064)*hearth67);`)
  }
 }
 const block=(...p)=>primitive(box,wall,...p),trim=(...p)=>primitive(box,metal,...p),
  board=(...p)=>primitive(box,timber,...p),lamp=(...p)=>primitive(box,light,...p),
  bulb=(...p)=>primitive(orb,light,...p),ball=(...p)=>primitive(orb,wall,...p)
 function column(c,x,y,z,d,h,...r){primitive(disk,metal,c,x,y,z,d,h,d,...r)}
 function ring(c,x,y,z,d,rx=0,ry=0){primitive(loop,metal,c,x,y,z,d,d,d,rx,ry)}
 function shaft(c,d,x,y,z,X,Y,Z){
  axis.set(X-x,Y-y,Z-z)
  const len=axis.length()
  primitive(pin,metal,c,(x+X)/2,(y+Y)/2,(z+Z)/2,d,len,d,tmp.quaternion.setFromUnitVectors(up,axis.normalize()))
 }
 function sign(x,y,z,w,h,title,memo='',style=0,kind='strip',yaw=PI,pitch=0,token=false){
  labels.push({x,y,z,w,h,title,memo,style,kind,yaw,pitch,token})
 }
 // Floor border, panelled walls and cream subway tile with contrasting
 // grout. The tile stops at the back of the shop, leaving the aisle intact.
 for(const k of sides){
  const x=27+k*4.729
  block(teal,x,.902,15.479,.081,1.478,5.55)
  block(0x8b5539,x,2.776,15.46,.081,1.072,5.523)
  for(let i=0;i<9;i++){
   const z=13.024+i*.608
   trim(jade,x-k*.042,.902,z,.034,1.247,.541)
   block(teal,x-k*.068,.902,z,.022,1.192,.497)
  }
  for(const y of [.232,1.62,2.249,3.09])trim(brass,x-k*.055,y,15.43,.093,.047,5.582)
  for(const s of [1.007,3.98]){
   trim(brass,27+s*k,.158,15.392,.027,.003,5.72)
   trim(old,27+(s+.06)*k,.158,15.392,.044,.003,5.72)
  }
 }
 block(0x744737,27,1.747,18.285,9.351,3.125,.03)
 for(let i=0;i<14;i++)for(let j=0;j<19;j++){
  const x=22.433+j*.49+(i%2)*.245
  block(pick(i<6?[teal,0x1c635f,0x2b726a]:[0xb4936a,0xcaa379,0xc9ab84,0xd2b388]),x,.242+i*.214,18.26,.481,.207,.022)
 }
 for(let i=0;i<3;i++)for(let j=0;j<11;j++){
  for(const k of sides)block(pick([0xc2ae8b,0xc5b496,0x9f936d]),27+k*4.737,1.742+i*.204,12.939+.485*j,.071,.197,.473)
 }
 for(const y of [.226,1.422,3.161])trim(old,27,y,18.228,9.231,.056,.077)
 // Ceiling steam lines, saddle clamps and pendant shades.
 for(const x of [22.645,23.061,30.887,31.316]){
  shaft(copper,.078,x,3.121,12.72,x,3.121,18.195)
  for(let j=0;j<5;j++)column(brass,x,3.121,13+j*1.21,.103,.09,H)
 }
 for(const z of [14.636,16.843]){
  trim(ink,27,3.182,z,9.238,.146,.164)
  shaft(copper,.064,22.58,3.065,z,31.44,3.065,z)
  for(const x of [23.92,24.91,29.073,30.04]){
   const y=z<15?2.476:2.635
   shaft(coal,.018,x,y,z,x,3.16,z)
   column(brass,x,y+.162,z,.117,.197)
   primitive(shade,metal,teal,x,y+.046,z,.434,.176,.434)
   ring(brass,x,y-.045,z,.438,H)
   bulb(0xffd697,x,y-.063,z,.295,.119,.295)
  }
 }
 function loaf(x,y,z,w=.28,d=.19,a=0,c=tan){
  const h=.155
  ball(c,x,y+h*.38,z,w,h,d,0,a)
  for(const s of [-1,0,1]){
   ball(0xffcb77,x+s*w*.216*Math.cos(a),y+h*(.861-.077*Math.abs(s)),z-s*w*.216*Math.sin(a),w*.049,.016,d*.499,0,a+.306,-s*.15)
  }
 }
 function sack(x,y,z,small=true){
  const w=small?.238:.41,h=small?.366:.627,d=small?.184:.391
  const color=pick([0xc79561,0xdca76b,0xdbb780])
  block(color,x,y+h*.438,z,w,h*.876,d)
  for(const k of sides){
   block(color,x,y+h*.903,z+k*d*.196,w*.99,d*.068,d*.571,k*.67)
   block(0xad7747,x+w*.48*k,y+h*.456,z,.015,h*.82,d*.26)
  }
  block(0xc78a4d,x,y+h*1.034,z,w*.965,h*.115,d*.132)
  trim(brass,x,y+h*1.071,z,.053,.021,d*.177)
  sign(x,y+h*.504,z-d*.5-.002,w*.715,w*.715,'GANNET',small?'DAILY':'FLOUR',1,'bag')
 }
 function worktop(x,z,w,d,y){
  const h=y-.237
  block(teal,x,h*.5+.161,z,w-.092,h,d-.084)
  for(const s of sides){
   trim(ink,x,.234,z+s*(d*.5-.039),w-.044,.143,.038)
   const front=z+s*(d*.5-.037)
   for(let i=0;i<4;i++){
    const u=x+(i-1.5)*w*.244
    trim(jade,u,h*.5+.181,front,.229*w,h*.766,.034)
    block(teal,u,h*.5+.181,front+s*.021,.21*w,h*.692,.019)
    trim(brass,u,y-.251,front+s*.043,.17,.041,.046)
   }
  }
  for(let j=0;j<4;j++){
   const Z=z+(j-1.5)*d*.25
   board(pick([0xfde9d4,0xd7b199,0xeac9aa]),x,y-.042,Z,w,.084,d*.25-.003)
   for(let k=0;k<5;k++)block(0xd2a071,x+(rnd()-.5)*w*.91,y+.001,Z+(rnd()-.5)*d*.18,.008+rnd()*.143,.002,.004,0,rnd()*.34)
  }
  for(const s of sides){
   trim(brass,x+w*.486*s,y-.046,z,.063,.098,d+.008)
   trim(copper,x,y-.096,z+d*.487*s,w*.993,.023,.027)
  }
 }
 // Cast iron press, twin guide rods, feed teeth, oiled lever and a
 // shallow brass catch. The stamped meal token leans against the anvil.
 worktop(24.129,17.744,3.692,1.037,1.079)
 const X=24.4
 trim(ink,X,1.111,17.726,.941,.064,.708)
 trim(old,X,1.157,17.726,.858,.043,.625)
 trim(teal,X,1.248,17.834,.654,.166,.39)
 for(const k of sides){
  const x=X+k*.319
  column(iron,x,1.579,17.747,.104,.822)
  column(brass,x,1.578,17.747,.072,.854)
  for(const y of [1.233,1.389,1.753,1.938])column(brass,x,y,17.747,.138,.064)
  column(coal,x,1.948,17.747,.082,.141)
  ball(brass,x,2.032,17.747,.073,.064,.072)
  for(const y of [1.147,1.872])column(gold,x,y,17.514,.042,.015,H)
  trim(old,X+k*.166,1.245,17.526,.024,.137,.211)
  for(let i=0;i<4;i++)shaft(brass,.024,x,1.412+i*.062,17.703,x,1.412+i*.062,17.61)
 }
 trim(iron,X,1.864,17.71,.762,.154,.271)
 trim(teal,X,1.739,17.727,.584,.412,.279)
 column(ink,X,1.725,17.589,.573,.301,H)
 column(brass,X,1.725,17.443,.522,.056,H)
 for(let i=0;i<42;i++){
  const a=i*PI/21
  trim(i%2?old:brass,X+.28*Math.cos(a),1.725+.28*Math.sin(a),17.546,.057,.024,.107,0,0,a)
 }
 ring(gold,X,1.725,17.414,.515)
 sign(X,1.725,17.409,.452,.452,'13','HELD',4,'coin')
 shaft(brass,.056,24.053,1.787,17.677,23.655,2.129,17.553)
 shaft(iron,.053,23.655,2.129,17.553,23.655,2.129,17.334)
 ball(0x962c18,23.655,2.129,17.323,.148,.144,.172)
 column(brass,24.049,1.79,17.601,.172,.101,H)
 ring(iron,24.049,1.79,17.54,.114)
 column(gold,24.049,1.79,17.529,.047,.019,H)
 column(old,X,1.356,17.711,.194,.224)
 column(gold,X,1.373,17.711,.244,.037)
 trim(coal,X,1.217,17.495,.312,.057,.226)
 trim(brass,X,1.237,17.366,.3,.023,.026)
 primitive(disk,metal,brass,X,1.31,17.42,.208,.035,.208,H+.18,0,0,true)
 sign(X,1.314,17.399,.205,.205,'13','OPERATOR',4,'coin',PI,-.18,true)
 // Carbon feed and the bent teaspoon wedged beneath the lever.
 block(0x171d38,X+.076,1.228,17.448,.419,.007,.194,0,.074)
 shaft(0xc5c7ce,.019,24.083,1.743,17.49,23.956,1.791,17.382)
 shaft(0xc5c7ce,.019,23.956,1.791,17.382,23.79,1.692,17.367)
 ball(0xaab4bd,23.762,1.676,17.365,.129,.077,.026,0,0,.621)
 sign(X,1.025,17.221,.61,.087,'13  •  HELD','',0)
 // A two-line brass issue board, handwritten tabs and a ledger.
 board(0xc79465,24.253,2.083,18.166,3.429,1.709,.105)
 for(const y of [1.369,1.943,2.403,2.862])trim(brass,24.253,y,18.089,3.298,.043,.063)
 sign(24.276,2.638,18.098,2.831,.377,'HAVEN  •  NIGHT MEALS','',0)
 for(let i=0;i<13;i++){
  const x=25.701-i*.24
  const y=2.193-rnd()*.043
  shaft(brass,.018,x,2.399,18.103,x,2.334,18.012)
  block(i===12?rust:chalk,x,y,18.036,.192,.305,.013)
  trim(old,x,2.333,18.015,.034,.059,.017)
  sign(x,y+.014,18.028,.171,.116,String(i+1).padStart(2,'0'),'',i===12?2:1,'number')
  block(i===12?milk:jade,x,y-.082,18.025,.103,.011,.004)
 }
 // A return rail holds the other twelve washes beside their slips.
 for(let i=0;i<12;i++){
  const x=25.701-i*.24
  column(brass,x,1.89,18.025,.14,.032,H)
  ring(old,x,1.89,18.004,.133)
 }
 shaft(copper,.023,22.93,1.84,17.997,25.821,1.84,17.997)
 for(const x of [23.111,23.422,25.215,25.553]){
  sack(x,1.079,17.665+rnd()*.19)
  if(x<23.4||x>25.4)loaf(x,1.079,17.391,.267,.152,.172)
 }
 trim(coal,23.51,1.338,17.371,.744,.409,.046)
 sign(23.51,1.338,17.344,.713,.376,'13  •  HELD','HAVEN  •  NIGHT MEALS',1,'card')
 for(const d of sides)shaft(brass,.027,23.51+d*.233,1.089,17.46,23.51+d*.233,1.426,17.395)
 for(let j=0;j<6;j++){
  const y=1.092+j*.019
  block(j%2?chalk:linen,25.112,y,17.435,.454,.018,.315,0,j*.024)
 }
 shaft(old,.016,24.939,1.208,17.426,25.174,1.208,17.402)
 shaft(gold,.016,25.174,1.208,17.402,25.215,1.208,17.4)
 for(let j=0;j<51;j++){
  const x=24.4+(rnd()-.5)*2.85,z=17.24+rnd()*.137
  if(Math.abs(x-24.4)>.484)block(j%2?chalk:tan,x,1.081,z,.002+rnd()*.012,.004,.009,0,rnd()*PI)
 }
 // The back oven has an arched brick reveal, recessed fire and double
 // cast doors below the hearth. Stone jambs contain the glow.
 const O=29.497
 trim(ink,O,1.628,17.952,2.356,2.903,.607)
 trim(copper,O,1.658,17.594,2.188,2.858,.171)
 trim(coal,O,1.677,17.487,2.023,2.733,.119)
 for(const k of sides){
  const u=O+k*.921
  column(copper,u,1.661,17.379,.116,2.735)
  for(let j=0;j<5;j++)column(brass,u,.489+j*.609,17.379,.151,.073)
  trim(iron,O+k*.427,.639,17.375,.806,.696,.126)
  trim(coal,O+k*.427,.625,17.301,.746,.537,.029)
  for(let j=0;j<6;j++)trim(slate,O+k*.427,.413+j*.071,17.269,.643,.041,.036,.57)
  trim(brass,O+k*.765,.749,17.23,.059,.197,.088)
  for(let j=0;j<5;j++)block(j%2?old:copper,O+k*.762,1.166+j*.122,17.341,.169,.115,.193)
 }
 for(let i=0;i<21;i++){
  const a=(i+.5)*PI/21
  const u=O+.764*Math.cos(a),v=1.711+.691*Math.sin(a)
  trim(i%3?copper:old,u,v,17.34,.166,.103,.194,0,0,a)
  column(brass,u,v,17.234,.041,.019,H)
 }
 trim(old,O,1.079,17.354,1.847,.119,.219)
 trim(brass,O,1.13,17.318,1.493,.037,.226)
 // Soot-stained firebrick courses darken toward the throat.
 for(let i=0;i<8;i++){
  const y=1.24+.131*i
  const n=i===7?3:i>=6?5:7
  for(let j=0;j<n;j++){
   const x=O+(j-(n-1)*.5)*.181
   block(i<3?0x7c2310:i<5?0x411a11:0x2c1713,x,y,17.408,.176,.126,.034)
  }
 }
 lamp(0xff4a0f,O,1.198,17.397,1.281,.11,.031)
 for(let j=0;j<17;j++){
  const x=O+(j-8)*.074
  const h=.244+.327*rnd()*(1-.093*Math.abs(j-8))
  for(let i=0;i<2;i++){
   const height=h*(i?.64:1.43)
   primitive(spike,fire,i?0xffba38:0xf44c10,x,1.177+height*.5,17.367-.061*i,.142,height,.083,0,0,(rnd()-.5)*.23)
  }
  shaft(j%2?coffee:burnt,.068,x-.066,1.176,17.229,x+.033,1.247,17.321)
  bulb(honey,x,1.183,17.264,.032,.028,.031)
 }
 for(let i=-6;i<=6;i++){
  const x=O+i*.097
  shaft(iron,.023,x,1.117,17.229,x,1.341,17.229)
 }
 trim(iron,O,1.305,17.228,1.28,.028,.034)
 sign(O,2.775,17.415,1.354,.284,'G A N N E T','',4)
 for(const k of sides){
  column(old,O+k*.746,2.751,17.379,.247,.103,H)
  column(chalk,O+k*.746,2.751,17.319,.202,.023,H)
  ring(brass,O+k*.746,2.751,17.299,.211)
  shaft(rust,.012,O+k*.746,2.751,17.296,O+k*.746+.051*k,2.816,17.296)
 }
 // Kitchen racks, cooling sheets, stacked loaves and a set of paddles.
 for(const u of [28.322,30.974]){
  const w=u<30?.532:.642
  for(const k of sides)column(iron,u+k*w*.456,1.521,17.607,.051,2.659)
  for(let i=0;i<6;i++){
   const y=.244+i*.434
   trim(ink,u,y,17.737,w,.037,.821)
   trim(brass,u,y,17.326,w,.031,.019)
   if(i<4){
    loaf(u,y+.017,17.503,w*.671,.258,0,i%2?burnt:tan)
    loaf(u,y+.017,17.931,w*.731,.337,0,old)
   }else sack(u,y+.017,17.694)
  }
 }
 for(const k of sides){
  const x=27+k*4.53
  shaft(copper,.039,x,2.803,14.377,x,2.803,16.99)
  for(let j=0;j<6;j++){
   const z=14.66+.389*j,y=2.284-.174*rnd()
   ring(brass,x,2.761,z,.112,0,H)
   shaft(old,.033,x,2.738,z,x,y,z)
   if(j%2){
    board(0xf2d69b,x,y-.144,z,.041,.348,.251)
    for(const d of sides)shaft(brass,.015,x-k*.022,y-.246,z+d*.083,x-k*.022,y-.09,z+d*.083)
   }else{
    column(copper,x,y-.093,z,.267,.083,0,0,H)
    ring(brass,x-.043*k,y-.093,z,.252,0,H)
   }
  }
 }
 sign(27,2.768,18.204,1.604,.371,'DAILY BREAD','',3)
 sign(27,1.915,18.193,1.264,1.122,'The Bake List','Salt loaf /  6|Dark rye /  7|Half dozen / 12|Butter bun /  3',3,'menu')
 for(const k of sides){
  const x=27+k*2.823
  worktop(x,13.537,3.321,1.166,.934)
  for(let j=0;j<3;j++){
   const u=x+(j-1)*1.055
   if(j===2&&k>0){
    sack(u,.934,13.569,false)
    sack(u-.368,.934,13.271)
    sack(u+.368,.934,13.804)
   }else{
    board(0xe9cd9e,u,.961,13.533,.986,.052,.95)
    for(const d of sides){
     board(0xeed59e,u+d*.477,1.054,13.53,.027,.137,.929)
     for(const y of [1.023,1.093])board(0xf3ddad,u,y,13.53+d*.459,.97,.051,.025)
    }
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
     const X=u+(a-1)*.288,Z=13.53+(b-1)*.272
     const c=pick([tan,0xdb9441,0xc57b28,0xb96225])
     loaf(X,.994,Z,.258,.218,rnd()*.21,c)
     if(j!==1&&a<2&&b<2)loaf(X+.139,1.107,Z+.121,.281,.205,rnd()*.65,c)
    }
   }
   for(const d of sides){
    sign(u,1.055,13.531+d*.482,.377,.103,['DARK RYE','SALT LOAF',k>0?'FLOUR':'BUTTER BUN'][j],'',1,'strip',d<0?PI:0)
   }
  }
  // Wrought brass window frame with narrow rain glass, hanging tins
  // and a lit pelmet. A second sign faces the queue inside.
  primitive(plane,pane,0x68a5ab,x,1.548,12.534,3.611,2.161,1,0,PI)
  for(const k of [-1,0,1])trim(old,x+k*1.216,1.546,12.51,.041,2.188,.072)
  for(const y of [.516,2.177,2.598])trim(brass,x,y,12.529,3.632,.038,.078)
  for(const d of sides){
   const z=12.536+d*.065
   sign(x,1.839,z,1.991,.364,k>0?'MILLED HERE':'HOT BREAD','',3,'strip',d<0?PI:0)
  }
  block(teal,x,1.843,12.547,2.044,.408,.073)
  for(const d of sides){
   shaft(brass,.014,x+d*.829,2.594,12.512,x+d*.829,2.037,12.512)
   for(let j=0;j<3;j++){
    const u=x+d*(1.089+j*.241)
    column(iron,u,1.571+j*.162,13.902,.162,.187)
    column(brass,u,1.661+j*.162,13.902,.172,.016)
    shaft(brass,.009,u,1.667+j*.162,13.902,u,2.769,13.902)
   }
  }
  trim(copper,x,2.61,12.639,3.545,.132,.376)
  lamp(honey,x,2.535,12.578,3.31,.031,.115)
  for(let j=0;j<8;j++){
   const u=x-1.508+j*.431
   trim(brass,u,2.951,10.799,.043,.198,.103)
   shaft(ink,.019,u,2.803,10.878,u,2.532+.153*Math.abs(j-3.5)*.285,10.878)
   bulb(0xffc271,u,2.516+.153*Math.abs(j-3.5)*.285,10.878,.092,.127,.092)
  }
  trim(brass,x,2.914,10.735,3.733,.027,.022)
  for(let j=0;j<3;j++)shaft(copper,.031,x-1.67+j*1.67,3.321,12.314,x-1.67+j*1.67,2.907,10.79)
 }
 // Inside pull bell and striker. The service cord leads back to the
 // delivery docket so the two separate rings have a physical source.
 primitive(shade,metal,brass,25.687,2.358,12.855,.255,.166,.255)
 ring(gold,25.687,2.276,12.855,.259,H)
 shaft(old,.021,25.687,2.412,12.855,25.687,2.544,12.716)
 ball(old,25.687,2.237,12.855,.069,.069,.069)
 shaft(gold,.01,25.687,2.241,12.855,25.687,1.46,12.855)
 ring(brass,25.687,1.411,12.855,.103)
 for(const x of [25.885,28.115]){
  trim(ink,x,2.297,11.938,.188,.236,.373)
  column(brass,x,2.18,11.827,.182,.068)
  bulb(honey,x,2.073,11.827,.154,.234,.154)
  ring(brass,x,1.987,11.827,.174,H)
 }
 trim(ink,27,.159,13.397,1.738,.006,1.254)
 for(let i=0;i<23;i++)block(coffee,26.207+i*.072,.163,13.393,.049,.004,1.202)
 for(const d of sides)trim(brass,27,.163,13.397+d*.611,1.718,.003,.013)
 // Just enough room for two. The legs and both chair backs stay in
 // the last half-metre of the aisle, against the menu wall.
 const blue=0x245393
 for(const d of sides){
  const x=27+d*.632
  for(const k of sides)for(const q of sides){
   shaft(old,.037,x+k*.172,.169,17.994+q*.152,x+k*.161,.621,17.994+q*.145)
  }
  board(0xf1d3b8,x,.626,17.993,.401,.064,.409)
  block(0x932d1b,x,.668,17.989,.377,.053,.403)
  shaft(brass,.028,x+d*.182,.644,17.877,x+d*.182,1.139,17.877)
  shaft(brass,.028,x+d*.182,.644,18.125,x+d*.182,1.139,18.125)
  for(let j=0;j<3;j++)board(0xd7a66b,x+d*.182,.947+j*.086,18.001,.047,.061,.383)
 }
 column(iron,27,.199,18,.419,.06)
 column(brass,27,.544,18,.083,.656)
 board(0xf0be8d,27,.871,18,.828,.068,.461)
 column(chalk,27,.917,17.99,.378,.039)
 loaf(27,.942,17.984,.286,.197)
 ball(blue,27,.996,17.991,.44,.221,.411)
 for(let j=0;j<16;j++){
  const x=26.814+j*.025,y=.9+.041*Math.sin(j*1.053)
  block(blue,x,y,17.806,.033,.163,.074,.136,0,-.041)
  if(j%3===0)block(0x80acce,x,y-.044,17.761,.032,.013,.009)
 }
 for(const d of sides){
  column(chalk,27+d*.294,.977,18.08,.118,.143)
  column(coffee,27+d*.294,1.052,18.08,.1,.008)
  ring(chalk,27+d*.362,.983,18.08,.075)
 }
 // Finish the printed labels and static batches once. Only the flame
 // silhouettes and weather uniforms change on a normal frame.
 printShop(labels,attach,own,rnd)
 root.userData.labels=[...new Set(labels.map(q=>q.title))]
 root.userData.token=[X,1.31,17.42]
 const motes=[]
 for(const {g,m,parts,token} of sets.values()){
  const obj=own(new T.InstancedMesh(g,m,parts.length))
  parts.forEach(([matrix,c],i)=>{
   obj.setMatrixAt(i,matrix);obj.setColorAt(i,c)
   if(m===fire)motes.push({obj,i,matrix})
  })
  if(m===fire)obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  obj.computeBoundingSphere()
  if(m===fire)obj.boundingSphere.radius+=.345
  attach(obj,token,token?'Meal token / brass':m===metal?'Gannet / brass and enamel':m===light?'Gannet / practicals':m===pane?'Gannet / rain glass':m===timber?'Gannet / worktops':m===fire?'Gannet / oven fire':'Gannet / bakery')
 }
 sets.clear()
 const flame=new T.Matrix4()
 function update(t=0,sky=0,story={}){
  time.value=t;rain.value=sky===0?1:sky===1?.29:.045
  metal.roughness=.399-.085*rain.value
  light.color.setScalar(sky===2?.75:1.07)
  take.visible=!story?.token67
  fire.color.setScalar(1.99+.11*Math.sin(t*18))
  for(const {obj,i,matrix} of motes){
   const dy=1+.172*Math.sin(t*8+i*.841)+.103*Math.sin(t*17-i*.6)
   const dx=.096*Math.sin(t*5+i*.5)
   flame.copy(matrix)
   flame.elements[13]=1.177+(matrix.elements[13]-1.177)*dy
   flame.elements[5]*=dy
   flame.elements[4]+=dx
   flame.elements[12]+=dx*.5
   obj.setMatrixAt(i,flame)
  }
  if(motes.length)motes[0].obj.instanceMatrix.needsUpdate=true
 }
 function dispose(){
  root.removeFromParent();root.clear();take.clear()
  for(const obj of pool)obj.dispose()
  pool.clear()
 }
 update()
 return {root,update,dispose}
}
