import * as T from 'three'

// Rosa Flint. The portrait sheet, articulation grid, independent eyes and
// two-bone hand method follow june53.js. Lengths are millimetres inside the
// rig. The origin sits between the shoes, with the swimmer looking along +Z.
export const rosaViews54={
 portrait:[-.26,1.555,1.025,0,1.49,.108,28],
 medium:[.34,1.50,1.38,0,1.36,.11,37],
 whistle:[.29,1.32,.94,-.03,1.261,.192,29],
 count:[-.365,1.466,1.157,-.108,1.428,.14,32]
}
export function makeRosa54(){
 const {PI,sin,cos,sqrt,abs,exp,pow,floor,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=760625
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x753e2f,mahogany=0x44221e,high=0x935440,
  ink=0x111a22,brass=0xe9b261
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Rosa Flint'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Rosa / torso',0,1009),head=node(chest,'Rosa / head',0,514,34)
 const eyePoint=node(head,'Rosa / sightline',0,0,81)
 function make(p,m,name=''){
  const key=p.id+'-'+m.id
  if(!name&&parts.has(key))return parts.get(key)
  const a={p,m,name,X:[],C:[],I:[]}
  if(!name)parts.set(key,a)
  return a
 }
 function emit(a,x,y,z,c,gain=1){
  a.X.push(x,y,z);tint.setHex(c).multiplyScalar(gain)
  a.C.push(tint.r,tint.g,tint.b)
 }
 function finish(a){
  const g=keep(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(a.X,3))
  g.setAttribute('color',new T.Float32BufferAttribute(a.C,3))
  g.setIndex(a.I);g.computeVertexNormals()
  const o=new T.Mesh(g,a.m);o.name=a.name||a.p.name+' / details';a.p.add(o)
  if(a.name){o.frustumCulled=false;g.attributes.position.setUsage(T.DynamicDrawUsage)}
  return g
 }
 function sheet(p,m,n,k,point,name='',flip=false){
  const a=make(p,m,name),offset=a.X.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   emit(a,...point(i/n,j/k,i,j))
   if(!i||!j)continue
   const y=offset+j*(n+1)+i,x=y-n-1
   if(flip)a.I.push(x-1,y,x,x-1,y-1,y)
   else a.I.push(x-1,x,y,x-1,y,y-1)
  }
  if(name)return finish(a)
 }
 function bulb(p,m,c,x,y,z,a,b,d,angle=0,n=12,k=8){
  const C=cos(angle),D=sin(angle)
  sheet(p,m,n,k,(u,v)=>{
   const lon=tau*(u-.5),lat=PI*(v-.5),h=a*cos(lat)*sin(lon),j=b*sin(lat)
   return [x+C*h-D*j,y+C*j+D*h,z+d*cos(lon)*cos(lat),c]
  })
 }
 function seam(p,m,c,points,r,n=points.length*2,k=5){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(x=>new V(...x))),n,r,k)
  const b=make(p,m),first=b.X.length/3,a=g.attributes.position
  for(let i=0;i<a.count;i++)emit(b,a.getX(i),a.getY(i),a.getZ(i),c)
  for(const i of g.index.array)b.I.push(i+first)
  g.dispose()
 }
 function spindle(p,m,c,rings,pleat=0,n=32){
  sheet(p,m,n,rings.length-1,(u,v,i,j)=>{
   const [y,width,depth,z=0,x=0,tone=1]=rings[j]
   const a=tau*(u-.5),r=1+pleat*(.72*cos(9*a+v)+.31*sin(13*a-1.78*v))
   return [x+r*width*sin(a),y,z+depth*r*cos(a),c,tone*(.96+.08*random())]
  })
 }
 const block=keep(new T.BoxGeometry()),tmp=new T.Object3D(),vec=new V()
 function solid(p,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(w,h,d);tmp.updateMatrix()
  const a=make(p,m),off=a.X.length/3
  for(let i=0;i<block.attributes.position.count;i++){
   vec.fromBufferAttribute(block.attributes.position,i).applyMatrix4(tmp.matrix)
   emit(a,vec.x,vec.y,vec.z,c)
  }
  for(const i of block.index.array)a.I.push(off+i)
 }
 const trail=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 const circle=(p,m,c,x,y,z,r,d,n=20)=>seam(p,m,c,trail(n,t=>[x+r*sin(t*tau),y+r*cos(t*tau),z]),d,n,5)
 const sections=[[-117,1,52,28,6],[-115,23,82,13,-8],[-108,38,91,8,-27],
  [-95,51,92,7,-43],[-82,61,89,7,-62],[-69,66,91,4,-76],[-51,70,89,3,-81],
  [-34,76,86,2,-92],[-23,78,84,-1,-99],[-8,75,84,-3,-102],[6,74,85,-2,-105],
  [18,73,88,0,-106],[36,72,87,0,-105],[54,71,82,-3,-104],[77,64,72,-6,-93],
  [94,54,59,-9,-80],[109,37,29,-12,-57],[119,1,-13,-13,-13]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }
 // High cheeks and a low bridge. The left side of her mouth pulls up
 // faster than the right. Two dimples are carved into the profile.
 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1),b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.39))
  const ridge=x+.63*bell(y,-29,16),fold=18-.35*(y+40)-.0051*(y+42)**2
  return b+6.15*bell(a,42,21)*bell(y,-32,21)-2.5*bell(a,48,13)*bell(y,-58,17)
   -7.19*bell(a,31,18)*bell(y,-.4,11)+3.2*bell(a,26,21)*bell(y,14,8)
   +3.46*bell(a,33,13)*bell(y,-10.7,3.04)+2.23*bell(a,16,13)*bell(y,-18,6)
   +10*bell(ridge,0,10.5)*bell(y,-14,27)+21.54*bell(ridge,0,14.9)*bell(y,-34.1,11.6)
   +13.7*bell(a,15.3,7.8)*bell(y,-39,6.1)-3.11*bell(a,13.1,5.9)*bell(y,-44.5,2.18)
   -1.86*bell(x,.2,3.4)*bell(y,-52,7.4)-2.49*bell(a,fold+4,2.7)*bell(y,-54,21)
   +3.1*bell(a,12,18)*bell(y,-62,13)-2.09*bell(y,-81,4.1)*bell(x,0,22)
   +3.9*bell(y,-96,12)*bell(x,0,23)-(1.1+.019*x)*bell(a,31,3.8)*bell(y,-64,4)
 }
 const portrait=mat(.535)
 const poreSize=128,dust=new Uint8Array(poreSize*poreSize*4)
 for(let i=0;i<dust.length;i+=4){
  const q=random(),r=q<.056?170+34*random():231+24*random()
  dust.set([r,r*.976+random()*6,r*.98+random()*5,255],i)
 }
 const pores=portrait.map=keep(new T.DataTexture(dust,poreSize,poreSize))
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter
 pores.needsUpdate=true
 const F=136,Ht=126,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  const a=(u-.5)*tau,y=-117+236*v,x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(u*10,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.88]
  const cheek=bell(s,37,19)*bell(y,-26,18),temple=bell(s,62,14)*bell(y,22,21)
  const red=bell(s,11,11)*bell(y,-34,14),lip=bell(s,18,17)*bell(y,-66,9)
  const shadow=bell(s,34,17)*bell(y,-5,10),ruddiness=cheek*.42+red*.47+lip*.23
  const shade=1-.23*shadow-.18*temple-.28*bell(s,13,11)*bell(y,-45,3)
   -.18*bell(s,23-.31*(y+41),2.1)*bell(y,-54,21)-.24*bell(y,-84,5)*bell(s,0,21)-.42*ramp(-y,101,116)
  const tint=hue(0x683826,0x934d38,.23+ruddiness+.16*bell(x,0,28))
  return [x,y,faceZ(x,y),tint,shade*(.969+.063*random())]
 },'Rosa / portrait')
 face.setAttribute('uv',new T.Float32BufferAttribute(skinUv,2))
 const fp=face.attributes.position,rest=fp.array.slice(),cheek=[]
 function weights(x,y,z){
  const front=ramp(z,10,72)
  const jaw=front*ramp(-y,61,88)
  const lift=front*bell(abs(x),34,17)*bell(y,-46,25)*(1+.22*Math.sign(x))
  return [jaw,lift]
 }
 for(let i=0;i<fp.count;i++){
  const w=weights(fp.getX(i),fp.getY(i),fp.getZ(i))
  if(w[0]+w[1]>.003)cheek.push([i,...w])
 }
 const stroke=(p,c,pts,r,lift=.16)=>seam(p,skin,c,pts.map(([x,y])=>[x,y,faceZ(x,y)+lift]),r,pts.length,4)
 for(const s of S){
  bulb(head,skin,brown,72*s,-9,0,11.4,26,13,-.17*s)
  bulb(head,skin,mahogany,76*s,-10,9,5.5,19,5)
  seam(head,skin,high,[[s*72,5,13],[s*78,12,11],[s*81,3,11],[s*79,-14,12],[s*73,-28,10]],1.9,19)
  circle(head,metal,brass,s*76,-37,8.5,9.76,1.21)
  bulb(head,metal,brass,s*76,-29,10,2.27,2.27,1.7)
  if(s<0)bulb(head,wet,0xa2d2c8,s*79,-21,12,1.73,1.69,1.8)
  stroke(head,0x241111,trail(14,t=>[s*(6.1+12.36*t),-44.2+2.36*sin(PI*t)-.76*t]),1.04,.24)
  stroke(head,mahogany,trail(11,t=>[s*(21.3+1.7*sin(PI*t)),-34.4-9.8*t]),.36)
  stroke(head,0x5c3029,trail(15,t=>[s*(18+32*t),-8.38-3.82*sin(PI*t)]),.23)
  stroke(head,0x59302a,trail(9,t=>[s*(47+10*t),.2-2.7*t]),.18)
  for(let j=0;j<33;j++){
   const x=s*(6+random()*47),y=-15-random()*19+2*sin(x*.28),r=.22+.93*random()**2
   bulb(head,skin,hue(0x4a2820,brown,random()*.81),x,y,faceZ(x,y)+.18,r,.91*r,.21,.16,6,3)
  }
 }
 bulb(head,skin,0x402623,44,-30,faceZ(44,-30),1.01,.86,.68)
 // Folds above the brow and fine creases that follow each cheek.
 for(let j=0;j<3;j++){
  stroke(head,0x532a21,trail(47,u=>{
   const a=u*2-1
   return [(37-j*4)*a,30+6*j-3.9*a*a+.44*sin(8*a+j)]
  }),.25,.13)
 }
 for(const s of S){
  for(let j=0;j<3;j++)stroke(head,0x4c2921,trail(15,u=>
    [s*(45+(16-j)*u),-.75-j*1.46+(2.55-j*4)*u-.85*sin(PI*u)]),.255,.09)
  stroke(head,0x5b3028,trail(24,u=>[s*(13+35*u),-11.4-4.47*sin(PI*u)+.7*u]),.27)
  stroke(head,0x673328,trail(16,u=>[s*(9.6+3.2*u+.7*sin(PI*u)),21.25+6*u]),.31)
 }
 // Two pinlights from the pool reflected in each iris.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xdecbbb,0x885449,(r/19)**1.7)
  if(r<6.17)c=hue(0x151310,0x8b4e2b,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<2.9)c=0x100d10
  if(hypot(x+1.75,y-1.27)<1.1||hypot(x-2.74,y+.59)<.53)c=0xfffcf1
  pixels.set([c>>16,(c>>8)&255,c&255,255],i*4)
 }
 eyeMat.map=keep(new T.DataTexture(pixels,W,H));eyeMat.map.colorSpace=T.SRGBColorSpace
 eyeMat.map.minFilter=eyeMat.map.magFilter=T.LinearFilter;eyeMat.map.needsUpdate=true
 eyeMat.emissiveMap=eyeMat.map;eyeMat.emissive.setHex(0xfff4e7);eyeMat.emissiveIntensity=.115
 const refresh=g=>{g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 const eyesRig=S.map(s=>{
  const brow=node(head,'Brow '+s,s*32,15)
  const hair=trail(24,t=>{
   const x=s*(10.4+44.7*t),y=15.2+4.78*sin(t*2.72)-14*(t-.53)**2*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x35292b,hair.slice(1,21),2.21,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.22-1.61
   seam(brow,wool,i%5?0x251d21:0x948b7f,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Rosa / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x170e10,0x211216,0x3c201d,0x804b3f,0x55271c,0x85503b,0x784332]
  const lower=[0x4f221c,0x743f31,0x8b503f,0x864937,0x532a22,0x784333,0x753e2f]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.72+t*15.51)*s,y=.14*t-.52,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+3.57*raise;brow.rotation.z=-s*.125*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.43*open+.73*v),bot=y+a*(-2.15-2.46*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+.75+a*(3.81-1.21*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*31.46-4.36*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
    }
    for(let r=0;r<2;r++)for(let j=0;j<=6;j++){
     const f=[0,.108,.28,.56,.77,.92,1][j],bulge=sin(f*PI)*a
     rims[r].attributes.position.setXYZ(j*l+i,x,mix(r?top:bot,r?hi:lo,f),
      mix(z+1+a*(r?2.9:2.46),base[r]+.1,f)+bulge*(r?1.4:.72))
    }
   }
   uv.needsUpdate=true;refresh(eye);refresh(rims[0]);refresh(rims[1])
  }
 })
 const lipColors=[brown,0x693333,0x7f393a,0x8e4541,0xac6456,0x903f40,0x693232,
  0x391514,0x1b1013,0x30121b,0x210f12,0x907460,0xd7ccbe,0x42171c,0x59211f,
  0x592123,0x672929,0x732d2d,0x6a332f,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Rosa / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(27.84+wide*2.92-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.74),line=-64.2+smile*(6.13*u*u+2.09*t)+.94*sin(u*u*4.49)+.55*t
   const a=line+2.6*open*r,b=line-10.66*open*r,hi=a+r*(6.96+bell(u,.24,.15)*2.04+round),lo=b-r*(8.94+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.61+r*(thick[j]+round*2.36)+.79*smile*u)
   }
  }
  refresh(lips)
  if(open===lastJaw&&smile===lastSmile)return
  lastJaw=open;lastSmile=smile
  for(const [i,d,w] of cheek){
   fp.setY(i,rest[i*3+1]-7.5*d*open+3.7*w*smile)
   fp.setZ(i,rest[i*3+2]+w*1.52*smile-1.24*d*open)
  }
  fp.needsUpdate=true
 }
 let lastJaw=-1,lastSmile=-1
 // Short, tightly coiled hair. The crown leans to one side and the
 // two pale temples narrow to a pair of soft sideburns. Each coil
 // follows a tangent frame of the same scalp used for the undercoat.
 const dark=0x201d22,ash=0x756e6c,silver=0xd5cec1
 const hair=node(head,'Rosa / silver waves')
 function scalp(a,v){
  const i=sin(a),j=cos(a),temples=bell(j,.4,.24)
  const edge=54-2.4*sin(6*a)+4.5*sin(2*a-.3)-41*temples-118*ramp(j,.61,-.63)
  const y=mix(edge,118.9,v),x=i*cross(y,1)
  const z=j>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-j)
  const hi=ramp(v,0,.47)*(16+4*sin(a*3-v*5))+4
  const radius=hi*(1-v**6)
  const crown=15+9*bell(i,-.31,.64)*max(0,j)
  return new V(x+i*radius-11*v*v,y+crown*v+3*cos(a*6)*sin(v*PI),z+j*radius-8*v)
 }
 function hairTone(a,v){
  const sun=max(0,cos(a)),temple=bell(cos(a),.43,.29)
  const fraction=.09+.15*sun+.83*temple*(1-.73*v)+.25*bell(v,.11,.24)
  return hue(dark,ash,.025+fraction*.46+random()*.11)
 }
 sheet(hair,wool,76,28,(u,v)=>{
  const a=tau*(u-.5)
  return [...scalp(a,v).toArray(),hairTone(a,v),.56+.33*random()]
 })
 for(let b=0;b<11;b++){
  const n=41-floor(b*2.09)
  for(let i=0;i<n;i++){
   const a=(i+.46*(b%2)+.34*random())/n*tau,v=(b+.35+.29*random())/11
   const p=scalp(a,v),sz=7.4+4.7*random()
   const tangent=scalp(a+.024,v).sub(p).normalize(),up=scalp(a,v+.004).sub(p).normalize()
   const normal=tangent.clone().cross(up).normalize()
   const spin=tau*random(),s=10.2+random()*3.5,temple=bell(cos(a),.43,.23)
   const tone=hairTone(a,v)
   const weather=temple*(1-.72*v)*.95+.29*bell(v,.22,.16)+.13
   const grey=random()<weather?.08+random()**2*.79:.003
   const stripe=hue(tone,silver,grey)
   const path=trail(10,u=>{
    const q=spin+s*u,side=sz*(.81*cos(q)+.64*(u-.5)),top=sz*(.8*sin(q)+.55*(u-.5))
    const depth=sz*(.37+.46*sin(q*.51-spin*.51)+.58*sin(u*PI))
    return p.clone().addScaledVector(tangent,side).addScaledVector(up,top).addScaledVector(normal,depth).toArray()
   })
   const center=p.clone().addScaledVector(normal,sz*.63)
   bulb(hair,wool,hue(tone,stripe,.22),center.x,center.y,center.z,sz*1.31,sz*1.19,sz*1.18,spin,8,5)
   if(i%3||b<2){
    const flash=path.map(x=>x.map((k,j)=>k+normal.getComponent(j)*sz*.73))
    seam(hair,wool,stripe,flash,1.12+random()*1.14,10,4)
   }
  }
 }
 // Temple flyaways and a strand curled across the forehead.
 for(let i=0;i<20;i++){
  const a=(i%2?1:-1)*(.4+random()*.77),start=scalp(a,.08)
  const pts=trail(14,u=>{
   const y=start.y-22*u,x=start.x+sin(6*u+.6*i)*4
   return [x,y,faceZ(x,y)+3.1+2.5*cos(u*7-i)]
  })
  seam(hair,wool,i%4?ash:silver,pts,.69,13,4)
 }
 // Warm-up suit. Cream and copper lane stripes meet at the front zip.
 const navy=0x183244,lagoon=0x13706f,poolBlue=0x2dabab,deep=0x132733,
  cream=0xf2dfb2,orange=0xe07333,steel=0xb7c0bf,rubber=0x182326
 spindle(chest,skin,brown,[[238,65,59,8],[292,58,62,15],[347,53,56,17],[377,51,52,18],[438,57,59,21]],.013)
 const body=[[-215,179,121],[-185,197,137],[-151,203,138],[-108,197,127],
  [-79,200,137],[-40,184,133],[-29,186,136],[4,176,132],[25,171,133],
  [60,166,131],[89,167,135],[121,170,151],[150,175,154],[164,176,153],
  [182,180,147],[220,188,129],[248,190,113],[278,179,95],[294,152,85],[314,119,78],[330,66,68]]
 function surface(a,y,lift=0){
  let index=1
  while(index<body.length-1&&body[index][0]<y)index++
  const [y1,w1,d1]=body[index-1],[y2,w2,d2]=body[index],u=sat((y-y1)/(y2-y1))
  const w=mix(w1,w2,u),d=mix(d1,d2,u)
  const f=1+.011*cos(17*a-y*.049)+.008*sin(12*a+y*.057)+.004*sin(21*a+y*.048)
  return [(w*f+lift)*sin(a),y,(d*f+lift)*cos(a)]
 }
 const bands=[[-215,140,navy,41],[140,149,cream,1],[149,154,navy,1],[154,162,orange,1],[162,330,lagoon,19]]
 for(const [lo,hi,color,steps] of bands){
  sheet(chest,linen,70,steps,(u,v)=>{
   const a=tau*(u-.5),d=61*(1-cos(a))
   const y=mix(lo+(lo<0?0:d),hi+(hi>300?0:d),v)
   return [...surface(a,y),color,.94+.08*random()]
  })
 }
 for(const s of S){
  // Piping on the curved side pocket and the shoulder.
  seam(chest,linen,deep,trail(27,t=>surface(s*(.43+.44*t),-34-109*t,3)),6,27)
  seam(chest,wet,poolBlue,trail(27,t=>surface(s*(.43+.44*t),-29-109*t,5)),1.82,27)
  const [x,y,z]=surface(s*.45,-36,6)
  solid(chest,metal,steel,x,y-8,z+3,7,24,4,0,s*.48,-s*.2)
  seam(chest,linen,cream,trail(23,u=>surface(s*(1.54-u*.94),221+97*u,2.88)),2.84,23)
  bulb(chest,linen,lagoon,s*121,252,0,81,63,75,-.22*s,26,15)
 }
 spindle(chest,linen,deep,[[-220,172,114],[-214,184,124],[-186,194,135],[-175,196,135]],.022)
 spindle(chest,linen,lagoon,[[263,87,101,4],[284,97,111,4],[306,94,105,4],[325,91,99,4],
  [352,89,92,4],[361,84,89,4],[361,78,85,4],[348,75,80,4],[325,73,74,4]],.038)
 spindle(chest,linen,deep,[[321,74,82,4],[327,80,85,4],[341,77,80,4],[344,58,62,4]],.021)
 for(let j=0;j<2;j++)seam(chest,linen,j?cream:poolBlue,
  trail(40,u=>[(86-j)*sin(tau*u),350+j*7+sin(14*u),4+(94-j*2)*cos(tau*u)]),2.56,43)
 const zipAt=y=>y<263?surface(0,y,4):[0,y,121-(y-263)*.22]
 seam(chest,wet,deep,trail(70,t=>zipAt(-214+t*574)),7,70,8)
 for(let i=0;i<92;i++){
  const [,y,z]=zipAt(-212+i*6.15)
  solid(chest,metal,steel,i%2?-1:1,y,z+7,7,2.82,2.56)
 }
 const pull=node(chest,'Rosa / zipper',0,354,110)
 solid(pull,metal,steel,0,0,0,13,19,10)
 solid(pull,metal,steel,0,-11,6,4,25,5)
 circle(pull,metal,brass,0,-25,6,8,2)
 // Circular embroidered club patch, waves and a diving lark.
 const patch=node(chest,'Rosa / Lark crest',89,216,129)
 patch.rotation.set(.43,.389,0,'YXZ')
 bulb(patch,linen,deep,0,0,0,32,32,5,0,24,10)
 circle(patch,linen,cream,0,0,3,30,1.81,35)
 for(let i=0;i<2;i++)seam(patch,linen,poolBlue,trail(14,t=>[(t-.5)*35,-10-i*6+sin(9*t)*2,6]),1.45,15)
 seam(patch,linen,orange,[[-17,3,6],[-10,2,6],[0,4,7],[8,7,6],[15,7,6],[21,5,6]],2.25,14)
 for(let i=0;i<3;i++)seam(patch,linen,cream,[[-4,5+i,6],[-9,12-i,6],[-18+i*4,18-i*2,6]],1.51,7)
 // Track trousers sit over pale canvas deck shoes.
 for(const s of S){
  const zz=s*35,xx=s*109
  const trouser=[[80,60,67,zz,xx],[118,69,71,zz,xx],[136,65,73,zz,xx],[156,74,77,zz,xx],
   [182,67,78,zz,xx],[231,70,80,zz,xx],[281,73,77,zz,xx],[363,78,83,zz,xx],
   [401,73,86,zz+9,xx],[431,80,91,zz+13,s*102],[462,73,91,zz+11,s*102],[516,83,91,zz+9,s*98],
   [602,86,96,zz*.6+4,s*97],[746,98,109,zz*.35,s*91],[883,98,109,0,s*91]]
  spindle(rig,linen,deep,trouser,.046)
  for(let i=0;i<2;i++)seam(rig,linen,i?poolBlue:lagoon,trouser.map(([y,w,d,z,x])=>[x+s*(w+1.3),y,z+11*i]),i?2.3:4,34)
  const boot=node(rig,'Rosa / deck shoe '+s,xx,0,zz);boot.rotation.y=s*.158
  spindle(boot,linen,cream,[[7,59,124,39],[25,62,125,40],[44,60,119,38],[61,55,107,32],[75,53,81,19],[94,52,65],[112,61,67]])
  spindle(boot,wet,rubber,[[4,62,126,40],[13,65,127,41],[24,65,128,41],[28,63,128,41]])
  spindle(boot,wet,orange,[[18,66,129,41],[22,66,129,41]])
  for(let j=0;j<10;j++)solid(boot,wet,rubber,0,5,-60+23*j,115-abs(j-5)*8,10,12)
  for(let j=0;j<4;j++)seam(boot,linen,lagoon,[[-28,67+j*6,107-j*13],[2,72+j*6,108-j*13],[28,67+j*6,107-j*13]],3,6)
 }
 // Two live, stitched tapes from the collar to the same steel ring.
 // They shorten against the chest, then slacken as she lifts the whistle.
 const signals={eyes:eyePoint}
 const whistle=signals.whistle=node(rig,'Rosa / brass whistle',0,1181,188)
 circle(whistle,metal,steel,0,0,0,9,1.82)
 bulb(whistle,metal,brass,0,-10,0,4,5,3)
 solid(whistle,metal,brass,0,-23,0,13,23,9)
 solid(whistle,metal,deep,0,-23,5,8,6,2)
 solid(whistle,metal,brass,0,-33,1,19,6,14)
 const barrel=node(whistle,'Rosa / resonator',0,-39,0)
 barrel.rotation.z=-PI/2
 spindle(barrel,metal,brass,[[-11,0,0],[-11,10,10],[-9,12,12],[9,12,12],[11,10,10],[11,0,0]],0,26)
 for(const s of S)bulb(barrel,metal,steel,0,11*s,0,6,1,6)
 const straps=mat(.77);straps.side=T.DoubleSide
 const cords=S.map(s=>{
  const n=23
  const strap=sheet(rig,straps,4,n,(u,v,i)=>[0,0,0,i===2?cream:orange],'Rosa / tape '+s)
  const eye=new V(),base=new V()
  return (rise,t)=>{
   base.set(s*78,319,71).applyQuaternion(chest.quaternion).add(chest.position)
   eye.copy(whistle.position);eye.x+=s*5;eye.y+=6
   for(let j=0;j<=n;j++){
    const u=j/n,h=sin(u*PI)
    const x=mix(base.x,eye.x,u)+s*(8+23*rise)*h+1.4*sin(t+u)*h
    const y=mix(base.y,eye.y,u)-34*rise*h*h
    const z=mix(base.z,eye.z,u)+52*h+rise*11*h*h
    for(let i=0;i<=4;i++)strap.attributes.position.setXYZ(j*5+i,x+2.47*(i-2),y,z+.92*cos(i*1.32))
   }
   refresh(strap)
  }
 })
 const Q=T.Quaternion,axis=new V(0,1,0)
 function pose(position,finger,dorsal){
  const y=new V(...finger).normalize(),x=y.clone().cross(new V(...dorsal)).normalize()
  return [new V(...position),new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))]
 }
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side),hand=node(rig,'Hand '+side)
  spindle(upper,linen,lagoon,[[-45,0,0],[-41,24,22],[-23,52,48],[8,67,68],[44,72,75],[85,65,67],[104,64,68],[117,63,63]],.048)
  spindle(upper,linen,cream,[[88,67,69],[105,66,71]],.042)
  spindle(upper,linen,orange,[[109,66,69],[117,66,69]],.046)
  spindle(upper,linen,navy,[[116,65,68],[134,63,65],[169,65,66],[181,62,58],[205,61,59],
   [236,54,57],[253,58,55],[273,53,50],[291,47,44],[308,31,31],[319,0,0]],.047)
  spindle(fore,linen,navy,[[-47,0,0],[-34,32,32],[-15,45,42],[8,53,51],[35,54,50],[66,51,51],
   [98,47,46],[117,48,48],[135,44,41],[151,47,46],[166,45,45],[180,41,41],[187,39,39]],.053)
  spindle(fore,linen,lagoon,[[171,43,44],[181,45,45],[191,42,42],[208,36,36],[210,30,30]],.044)
  for(let i=0;i<2;i++)spindle(fore,linen,i?cream:orange,[[189+i*7,44-i*3,44-i*3],[193+i*7,43-i*3,43-i*3]])
  spindle(fore,skin,brown,[[182,31,31],[212,28,28],[237,26,24],[249,24,24],[266,21,18]],.015)
  if(!R){
   spindle(fore,wet,orange,[[209,31,31],[213,33,32],[229,32,31],[233,30,30]])
   bulb(fore,metal,steel,0,220,31,18,18,3,0,18,9)
   bulb(fore,wet,ink,0,220,34,15,15,2,0,18,9)
   solid(fore,linen,cream,1,225,36,1.1,10,1)
   solid(fore,linen,cream,-4,219,36,8,1.1,1)
  }
  hand.scale.setScalar(.91)
  spindle(hand,skin,brown,[[-12,24,22],[0,33,23],[23,41,24],[54,45,23],[81,44,19],[96,38,14],[103,27,9]],.012,23)
  const fingers=[]
  for(let j=0;j<4;j++){
   const x=s*(1.5-j)*21,y=90-abs(j-1)*4
   const len=[82,89,83,64][j],r=j===3?8.81:9.83
   const f=node(hand,'Knuckle '+side+j,x,y,0),tip=node(f,'Tip '+side+j,0,len*.51,0)
   seam(hand,skin,0x794030,[[x*.47,24,21],[x*.78,56,23-abs(x)*.14],[x,82,14]],.85,8)
   spindle(f,skin,brown,[[-9,r,r],[1,r+1,r+1],[len*.26,r,r],[len*.51,r*.97,r] ],0,11)
   bulb(f,skin,high,0,0,1,r,r+2,r,0,9,6)
   bulb(tip,skin,brown,0,0,0,r,r+1,r,0,9,6)
   spindle(tip,skin,brown,[[0,r,r],[len*.23,r*.94,r*.97],[len*.39,r*.91,r*.85],[len*.47,r*.63,r*.49],[len*.49,0,0]],0,11)
   bulb(tip,skin,0xb57761,0,len*.34,r*.698,r*.578,7.9,2.15,0,9,5)
   seam(tip,skin,mahogany,[[-6,1,r*.71],[0,1.8,r+.22],[6,.88,r*.72]],.49,6)
   if(!j)signals[side+'Index']=node(tip,'Index contact '+side,0,len*.49,0)
   fingers.push({f,tip})
  }
  const thumb=node(hand,'Thumb '+side,s*29,34,-7)
  seam(thumb,skin,brown,[[0,-5,0],[s*13,18,-10],[s*17,39,-21],[s*13,54,-29]],12,17,8)
  bulb(thumb,skin,brown,s*13,54,-29,12.52,12.08,11)
  bulb(thumb,skin,0xb57761,s*13,54,-20,6.9,7.6,3)
  signals[side]=node(hand,'Palm '+side,0,68,-21)
  const shoulder=new V(),wrist=new V(),elbow=new V(),dir=new V(),pole=new V()
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  const poses={
   rest:pose([s*167,973,242],[-s*.36,-.38,1],[s*.39,1,.34]),
   talk:R?pose([-132,1161,275],[.43,.42,1],[-.81,-.63,.04]):pose([178,1052,275],[-.63,.19,.74],[.61,-.27,.73]),
   listen:R?pose([-117,1020,240],[.94,-.19,.27],[-.15,1,.24]):pose([112,1089,246],[-.97,-.05,.07],[.1,.99,.21]),
   heart:R?pose([-108,1157,225],[.61,.8,-.18],[0,.14,1]):pose([185,1030,238],[-.19,-.09,1],[.97,.5,.16]),
   point:R?pose([-304,1199,336],[-.74,.07,1],[-.68,.77,.1]):pose([121,1007,241],[-.49,-.18,.87],[.28,.99,.17]),
   stop:R?pose([-169,1263,345],[.07,1,.12],[0,0,-1]):pose([186,962,223],[-.52,-.3,.86],[.44,.81,.25]),
   count:R?pose([-157,1278,272],[.15,1,.14],[.31,.03,-1]):pose([191,1046,243],[-.09,-.3,1],[.46,.98,.17]),
   length:pose([s*84,1194,418],[-s*.17,.06,1],[s*.21,1,.12]),
   whistle:R?pose([-130,1154,257],[.968,.225,-.101],[.11,.04,1]):pose([152,1014,216],[-.41,-.33,1],[.63,.75,.18])
  }
  const bind=new V(s*177,267,8),w=new Q()
  return function move(g,beat,effort,open,hold,t){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   wrist.copy(poses.rest[0]);w.copy(poses.rest[1])
   wrist.y+=1.97*beat+3.1*effort
   let applied=g.rest
   for(const n of Object.keys(poses)){
    if(n==='rest'||g[n]<1e-6)continue
    const a=g[n]/(applied+=g[n])
    wrist.lerp(poses[n][0],a);w.slerp(poses[n][1],a)
   }
   wrist.y+=g.talk*(24*beat+17*open)+g.count*(11*beat)+g.length*21*sin(t*3.12)
   wrist.z+=14*g.talk*beat+g.point*9*beat
   wrist.x+=s*g.length*142*(1+sin(t*3.12))*.5
   if(R){
    wrist.lerp(poses.whistle[0],hold)
    w.slerp(poses.whistle[1],hold)
    wrist.z+=hold*(whistle.position.z-188)
    wrist.y+=hold*(whistle.position.y-1181)
    wrist.x+=hold*whistle.position.x
   }
   thumb.rotation.set((R?.41*hold+.26*g.count:0),R?-.18*s*hold:0,s*(.051+(R?.23*hold:0)))
   fingers.forEach(({f,tip},i)=>{
    const extend=R?(i===0?g.point+g.count:i===1?g.count:0):0
    const bent=R?g.point+g.count-extend:0
    const base=.23+.27*g.listen+.22*g.talk+.046*i-.13*g.heart
    const relax=sat(g.length+extend+(R?g.stop:0))
    const grip=R?hold:0
    f.rotation.x=-mix(mix(mix(base,1.1+.045*i,bent),.044,relax),.55+.046*i,grip)
    const spread=s*(i-1.5)*(.036+.035*g.talk+.024*g.stop)+(R&&i<2?(.5-i)*g.count*.22:0)
    f.rotation.z=mix(spread,s*(i-1.5)*.036,grip)
    tip.rotation.x=-mix(mix(mix(.34+.12*g.listen-.09*g.heart,1.29,bent),.055,relax),.71,grip)
   })
   hand.position.copy(wrist);hand.quaternion.copy(w)
   dir.subVectors(wrist,shoulder)
   const a=278,b=249,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.62+.18*hold),-1.16,-.54)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 for(const b of parts.values())finish(b)
 parts.clear()
 const moods={
  neutral:[0,.064,.09,0],work:[-.24,0,.14,0],quiet:[.18,.09,.14,.034],guarded:[-.38,-.27,.19,-.061],
  warm:[.41,.81,.12,.048],tender:[.29,.69,.16,.057],dry:[.23,.36,.14,-.026],
  amused:[.45,.98,.23,-.052],curious:[.83,.19,-.078,-.071],hurt:[.5,-.46,.17,.044],
  angry:[-.85,-.47,.26,-.039],worried:[.71,-.3,.031,.019],tired:[-.08,-.21,.327,.042],
  relief:[.42,.76,.19,-.056],alert:[.86,-.11,-.092,-.019]
 }
 const aliases={plain:'neutral',wary:'guarded',sharp:'angry',wry:'dry',soft:'tender',sad:'hurt',
  calm:'quiet',shaken:'worried',urgent:'alert',smile:'warm',gentle:'tender',stern:'guarded',focused:'work',grateful:'tender',wistful:'quiet',skeptical:'guarded',pained:'hurt',surprised:'alert'}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 let last=null,disposed=false,phase=0
 const gestures=['rest','talk','listen','heart','count','point','whistle','stop','length']
 function step(t,{line=null,speaking=false,mouth=null,look=null,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))
  const self=line?.actor===76
  const gesture=self?(gestures.includes(line.gesture)?line.gesture:'talk'):line?'listen':'rest'
  const emotion=self?line.emotion:line?'quiet':'neutral'
  for(const n of gestures)g[n]=blend(n,+(gesture===n),6.21)
  // Fingers close on the ring before the whistle leaves the jacket.
  // A release follows the same arc in reverse.
  const delta=dt<0||dt>.58?1:2.08*dt
  phase+=sat(+(gesture==='whistle')-phase,-delta,delta)
  const hold=ramp(phase,0,.41),lift=ramp(phase,.41,1)
  const voice=+(self&&speaking),beat=.48*sin(2.77*t)+.34*sin(1.76*t)+.18*cos(5.37*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  let h=.12*sin(.47*t),v=-.09+.06*cos(.56*t)
  if(look?.isVector3){
   root.worldToLocal(loc.copy(look))
   h=atan2(loc.x,loc.z-.115)/.88
   v=atan2(loc.y-1.523,hypot(loc.x,loc.z-.115))/.56
  }
  h=sat(h-.37*g.point+.088*g.listen-.13*g.count,-1,1)
  v=sat(v-.39*g.whistle-.24*g.length-.085*g.heart,-1,1)
  const focus=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.053*Math.tanh(3*sin(t*1.27)+1.84*cos(t*3.54)),vertical=blend('vertical',v,23)
  const tick=t%8.21,blink=max(bell(tick,2.68,.07),bell(tick,5.94,.083),.76*bell(tick,6.29,.062))
  const aperture=sat((1-blend('tight',tight)-.11*max(0,-pitch)-.07*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.15*effort,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.16:.82)+S[i]*(.12*beat+.32*g.listen)-.09*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.37*sin(15.42*t)+.24*cos(26.78*t)+.13*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  const grin=blend('smile',smile+.092*effort,9)
  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),grin)
  chest.position.set(2.2*sin(t*.63),1009+2.3*sin(1.31*t),1.7*cos(.83*t))
  chest.rotation.set(.008+.02*effort+.024*g.talk+.052*g.length+.029*g.listen,
   .065*focus-.035*g.listen-.14*g.point,.007*beat-.019*g.listen,'YXZ')
  head.rotation.set(-.35*pitch+.026*voice*beat+.01*open+.018*g.talk+.024*g.listen+.007*cos(2.82*t),
   .43*focus+.011*cos(t*1.46)-.061*g.listen,blend('lean',roll,4)-.088*g.listen+.012*sin(.77*t),'YXZ')
  whistle.position.set(-17*lift+3.6*beat,1181+lift*(123+6*beat)+2*sin(1.31*t),188+lift*(87+3*sin(t)))
  whistle.rotation.z=.07*beat-.17*lift
  for(const move of arms)move(g,beat,effort,open,hold,t)
  for(const cord of cords)cord(lift,t)
  last=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const a of pool)a.dispose()
  pool.clear()
 }
 const contact=(name,out=new V())=>signals[name]?.getWorldPosition(out)
 step(0);last=null
 return {root,step,eyes,contact,views:rosaViews54,dispose}
}
