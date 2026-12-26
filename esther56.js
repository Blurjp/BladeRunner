import * as T from 'three'

// Esther Pike, Merrow night porter. Millimetres within Standing rig, metres
// outside. The portrait grid, voice articulation and limb solver share the
// construction conventions of Rosa Flint (rosa54.js) and June (june53.js).
export const estherViews56={
 portrait:[-.19,1.566,.925,0,1.494,.095,28],
 medium:[.23,1.46,1.37,0,1.318,.154,38],
 linen:[-.24,1.475,1.096,0,1.085,.309,31]
}
export function makeEsther56(){
 const {PI,sin,cos,sqrt,abs,exp,pow,floor,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=410087
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x673827,mahogany=0x381e1e,high=0x854c36,
  ink=0x111a22,brass=0xeab866
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Esther Pike'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Esther / torso',0,1009),head=node(chest,'Esther / head',0,514,34)
 const eyePoint=node(head,'Esther / sightline',0,0,81)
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
 const sections=[[-117,1,54,28,6],[-115,19,79,13,-8],[-108,29,88,8,-27],
  [-95,44,91,7,-43],[-82,53,90,7,-63],[-69,60,93,4,-76],[-51,66,91,3,-81],
  [-34,73,88,2,-92],[-23,75,85,-1,-99],[-8,74,84,-3,-102],[6,74,85,-2,-105],
  [18,74,89,0,-106],[36,74,90,0,-105],[54,72,86,-3,-104],[77,65,75,-6,-93],
  [94,54,60,-9,-80],[109,37,29,-12,-57],[119,1,-13,-13,-13]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }
 // The narrow jaw and softened cheek pads meet at two deep smile folds.
 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1),b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.39))
  const ridge=x-.82*bell(y,-29,16),fold=18-.35*(y+40)-.0051*(y+42)**2
  return b+6.91*bell(a,38,24)*bell(y,-29,20)-1.8*bell(a,48,12)*bell(y,-58,14)
   -7.19*bell(a,31,18)*bell(y,-.4,11)+3.2*bell(a,26,21)*bell(y,14,8)
   +3.46*bell(a,33,13)*bell(y,-10.7,3.04)+2.23*bell(a,16,13)*bell(y,-18,6)
   +12.1*bell(ridge,0,10.9)*bell(y,-16,27)+19.17*bell(ridge,0,14.2)*bell(y,-34.8,13.2)
   +14.3*bell(a,16.1,8.5)*bell(y,-39,6.1)-3.11*bell(a,13.1,5.9)*bell(y,-44.5,2.18)
   -1.86*bell(x,.2,3.4)*bell(y,-52,7.4)-3.65*bell(a,fold+5,2.4)*bell(y,-54,21)
   +3.1*bell(a,12,18)*bell(y,-62,13)-2.09*bell(y,-81,4.1)*bell(x,0,22)
   +3.9*bell(y,-96,12)*bell(x,0,23)-2.41*bell(a,31+.13*(-65-y),2.77)*bell(y,-70,9)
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
  const tint=hue(0x572d23,0x834531,.17+ruddiness+.18*bell(x,0,28))
  return [x,y,faceZ(x,y),tint,shade*(.969+.063*random())]
 },'Esther / portrait')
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
  bulb(head,metal,brass,s*76,-29,11,5.16,5.16,3)
  bulb(head,wet,0xf4dfbb,s*76,-29,14,3.89,3.89,3.47)
  stroke(head,0x241111,trail(14,t=>[s*(6.1+12.36*t),-44.2+2.36*sin(PI*t)-.76*t]),1.04,.24)
  stroke(head,mahogany,trail(11,t=>[s*(21.3+1.7*sin(PI*t)),-34.4-9.8*t]),.36)
  stroke(head,0x5c3029,trail(15,t=>[s*(18+32*t),-8.38-3.82*sin(PI*t)]),.23)
  stroke(head,0x59302a,trail(9,t=>[s*(47+10*t),.2-2.7*t]),.18)
  for(let j=0;j<17;j++){
   const x=s*(6+random()*47),y=-15-random()*19+2*sin(x*.28),r=.22+.93*random()**2
   bulb(head,skin,hue(0x4a2820,brown,random()*.81),x,y,faceZ(x,y)+.18,r,.91*r,.21,.16,6,3)
  }
 }
 bulb(head,skin,0x2d1817,-34,-46,faceZ(-34,-46),1.49,1.44,1.09)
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
 // Two warm lamps at reception reflected in each iris.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xdecbbb,0x885449,(r/19)**1.7)
  if(r<6.17)c=hue(0x151310,0x814927,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
   const x=s*(10.4+44.7*t),y=15.4+6.22*sin(t*2.8)-13.9*(t-.49)**2*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x35292b,hair.slice(1,21),2.21,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.22-1.61
   seam(brow,wool,i%5?0x251d21:0x948b7f,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Esther / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x170e10,0x211216,0x3c201d,0x804b3f,0x55271c,0x85503b,0x784332]
  const lower=[0x4f221c,0x743f31,0x8b503f,0x864937,0x532a22,0x784333,0x753e2f]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.72+t*15.51)*s,y=1.1*t-.41,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+3.57*raise;brow.rotation.z=-s*.125*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.16*open+.73*v),bot=y+a*(-2.15-2.46*open+.73*v)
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
 const lipColors=[brown,0x562125,0x752737,0x853240,0xab5d5a,0x842938,0x631c2c,
  0x391514,0x1b1013,0x30121b,0x210f12,0x907460,0xd7ccbe,0x42171c,0x59211f,
  0x592123,0x672929,0x732d2d,0x6a332f,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Esther / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(25.86+wide*2.92-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.81),line=-64.8+smile*(6.66*u*u-1.78*t)-1.91*u*u+.63*sin(u*u*4.49)-.65*t
   const a=line+2.6*open*r,b=line-10.66*open*r,hi=a+r*(5.94+bell(u,.24,.15)*2.04+round),lo=b-r*(7.91+round)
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

 // Draw the hair back in raised, silver-streaked channels. Three strands
 // cross over and under one another along each of the two tilted coronets.
 const hair=node(head,'Esther / silver crown braids'),ash=0x767075,silver=0xdcd8cb,charcoal=0x272731
 function scalp(a,v){
  const i=sin(a),j=cos(a)
  const edge=62+5*sin(2*a-.3)-18*bell(j,.4,.24)-123*ramp(j,.61,-.63)
  const y=mix(edge,118.9,v),x=i*cross(y,1)
  const z=j>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-j)
  const r=(4+8*sin(PI*v)+1.22*sin(29*a-5*v))*(1-v**5)
  return [x+i*r,y+9*v,z+j*r-8*v]
 }
 sheet(hair,wool,84,22,(u,v)=>{
  const a=tau*(u-.5)
  return [...scalp(a,v),hue(charcoal,ash,.23+.17*sin(29*a-5*v)),.68+.32*random()]
 })
 for(let i=0;i<76;i++){
  const a=i*tau/76,h=bell(cos(a),.48,.35)
  seam(hair,wool,hue(ash,silver,h*.46+.21*random()),trail(19,t=>scalp(a+.15*t,.015+.95*t)),.27+random()*.72,19,4)
 }
 for(const s of S)for(let i=0;i<6;i++){
  const start=scalp(s*(1.03+.04*i),.026),[x,y,z]=start
  seam(hair,wool,i%2?ash:silver,trail(12,u=>[x+2*s*sin(5.4*u),y-u*(22+i*2),z+3-8*u+3*sin(u*6.4)]),.62,12,4)
 }
 bulb(hair,wool,ash,-9,41,-103,64,58,53,-.37,26,14)
 for(let tier=0;tier<3;tier++){
  const turns=[19,16,12][tier],n=turns*8
  for(let strand=0;strand<3;strand++){
   function plait(t,glint){
    const a=t*tau,p=a*turns+strand*tau/3
    const j=cos(a),i=sin(a),crossing=sin(p)*11.23,depth=cos(2*p)*5.29+glint
    if(tier===2)return [-9+i*(54+depth),41+j*(51+depth),-123+crossing-12*j]
    const r=82-tier*15+depth-.39*j*crossing
    return [i*r,50+36*j+22*tier-7*i+crossing, -11+j*(r+5)-.55*crossing]
   }
   const dye=[[0xb2aba0,0x69636a,0x8d898a],[0x746f72,0xaea9a2,0x4a484c],[ash,0xbbb6b3,0x999597]][tier][strand]
   seam(hair,wool,dye,trail(n,t=>plait(t,0)),7.91,n,6)
   seam(hair,wool,hue(dye,silver,.69),trail(n,t=>plait(t,7.67)),.87,n,4)
  }
 }
 // Fine oval readers lower than the irises, with a long draped curb chain.
 const readers=node(head,'Esther / Merrow readers'),gold=0xffce78
 const glass=mat(.13)
 glass.transparent=true;glass.opacity=.067;glass.depthWrite=false;glass.side=T.DoubleSide
 for(const s of S){
  const rim=(a,k=1)=>{
   const x=34+24.1*k*sin(a)
   return [s*x,-12+16.2*k*cos(a)+.086*(x-34),109-.36*x+1.19*k*cos(a)]
  }
  seam(readers,metal,gold,trail(36,t=>rim(t*tau)),1.03,36,6)
  sheet(readers,glass,32,3,(u,v)=>[...rim(u*tau,v),0xa4c9d0])
  seam(readers,metal,brass,[[58*s,-9,88],[65*s,-8,81],[73*s,-2,39],[77*s,4,9],[78*s,1,-8],[74*s,-13,-18]],1.12,22)
  bulb(readers,metal,gold,59*s,-9,87,1.81,1.99,2.51)
  bulb(readers,metal,brass,12*s,-14,97,2.4,5.7,2.8,-s*.4)
  const chain=t=>[s*(63+9*t+21*sin(PI*t)), -8-83*sin(PI*t)-21*t,80-124*t+14*sin(PI*2*t)]
  seam(readers,metal,gold,trail(27,chain),.49,27,4)
  for(let j=0;j<35;j++){
   const [x,y,z]=chain(j/35)
   bulb(readers,metal,j%3?brass:gold,x,y,z,.96,1.36,.95,0,6,3)
  }
  bulb(readers,wet,0x34716e,...chain(.47),2.4,4.1,2.39)
 }
 seam(readers,metal,gold,[[-11,-8,105],[-6,-6,108],[0,-5,109],[6,-6,108],[11,-8,105]],1.21,15)


 // Fitted double-breasted hotel jacket, woven cuffs and gilt buttons.
 const navy=0x114347,lagoon=0x135155,deep=0x13232c,velvet=0x0b3439,
  cream=0xf3dfb4,thread=0xdba65f,steel=0xc5c6b6,rubber=0x182326
 spindle(chest,skin,brown,[[238,65,59,8],[292,58,62,15],[347,53,56,17],[377,51,52,18],[438,57,59,21]],.013)
 const body=[[-240,195,135],[-185,197,137],[-151,203,138],[-108,197,127],
  [-79,191,134],[-40,184,133],[-29,186,136],[4,176,132],[25,171,133],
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

 sheet(chest,linen,74,52,(u,v)=>{
  const a=tau*(u-.5)
  return [...surface(a,mix(-240,330,v)),hue(velvet,lagoon,.53+.39*v),.92+.12*random()]
 })
 spindle(chest,linen,cream,[[245,79,94,5],[305,71,83,9],[333,64,76,14],[367,61,65,14],[370,48,58,14]],.01)
 spindle(chest,linen,velvet,[[253,99,96,3],[312,87,89,5],[335,83,86,6],[346,79,83,6],[348,71,77,6]],.012)
 seam(chest,linen,thread,trail(40,t=>[81*sin(t*tau),342,6+85*cos(t*tau)]),1.78,40)
 for(const s of S){
  bulb(chest,linen,navy,s*121,252,0,81,63,75,-.22*s,26,15)
  seam(chest,linen,velvet,trail(27,t=>surface(s*(.38+.57*t),-62-64*t,4)),8,27)
  seam(chest,linen,thread,trail(27,t=>surface(s*(.38+.57*t),-58-64*t,9)),1.5,27)
  const flap=(t,u,lift=0)=>{
   const y=155+180*t,a=s*(.028+.47*t+.37*u*t*(1-.32*t))
   const [x,,z]=surface(a,y,8+lift+5*sin(u*PI))
   return [x,y,z+23*t**4]
  }
  sheet(chest,wool,12,22,(u,v)=>[...flap(v,u),velvet], '',s<0)
  for(const u of [0,1])seam(chest,linen,u?thread:navy,trail(22,t=>flap(t,u,1.4)),u?1.52:2.44,22)
  for(let j=0;j<4;j++){
   const [x,y,z]=surface(s*.25,133-87*j,6)
   bulb(chest,metal,brass,x,y,z,8.22,8.22,3.6,0,16,8)
   circle(chest,metal,gold,x,y,z+2.93,5.67,.59,14)
   solid(chest,metal,velvet,x,y,z+3.66,4.47,1,.37)
  }
 }
 seam(chest,linen,velvet,trail(33,u=>surface(.39*(1-u),-237+394*u,3)),3.4,33)
 // Raised chain-stitch embroidery with a three-lobed bow and two wards.
 const key=node(chest,'Esther / brass key',95,208,124)
 key.rotation.set(.38,.4,-.37,'YXZ')
 for(const [x,y] of [[0,18],[-8,11],[8,11]])circle(key,linen,thread,x,y,0,7,1.71)
 seam(key,linen,thread,[[0,10,0],[0,-7,0],[0,-24,0]],2.32)
 for(const y of [-21,-14])solid(key,linen,thread,5,y,0,9,4,3)
 for(let j=0;j<16;j++)solid(key,linen,cream,.43,8-2*j,2.33,2.8,.71,.57,0,0,-.37)
 const badge=node(chest,'Esther / MERROW name badge',-97,209,126)
 badge.rotation.set(.36,-.4,.012,'YXZ')
 solid(badge,metal,brass,0,0,0,89,34,4)
 solid(badge,wet,ink,0,0,2,85,30,1.7)
 const letters={
  M:'00 06 23 46 40',E:'46 06 00 40/03 33',R:'00 06 36 45 44 33 03/23 40',
  O:'10 00 06 36 46 40 10',W:'06 00 23 40 46',P:'00 06 36 45 44 33 03',
  I:'06 46/26 20/00 40',K:'06 00/46 02/13 40','.':'10 11',' ':''
 }
 function engraving(text,y,k,c){
  for(let i=0;i<text.length;i++)for(const line of letters[text[i]].split('/')){
   if(!line)continue
   const pts=line.split(' ').map(v=>[(6*(i-text.length/2)+1+Number(v[0]))*k,y+Number(v[1])*k,3])
   for(let j=1;j<pts.length;j++){
    const [x0,y0]=pts[j-1],[x1,y1]=pts[j]
    solid(badge,metal,c,(x0+x1)*.5,(y0+y1)*.5,3,hypot(x1-x0,y1-y0)+.68,.85*k,.73,0,0,atan2(y1-y0,x1-x0))
   }
  }
 }
 engraving('MERROW',2,1.68,brass)
 engraving('E. PIKE',-11,1.37,cream)
 for(const s of S)bulb(badge,metal,brass,s*37,0,3,1.44,1.44,1)
 // Twill trousers with pressed seams and a pair of oxblood brogues.
 for(const s of S){
  const zz=s*35,xx=s*109
  const trouser=[[80,60,67,zz,xx],[118,69,71,zz,xx],[136,65,73,zz,xx],[156,74,77,zz,xx],
   [182,67,78,zz,xx],[231,70,80,zz,xx],[281,73,77,zz,xx],[363,78,83,zz,xx],
   [401,73,86,zz+9,xx],[431,80,91,zz+13,s*102],[462,73,91,zz+11,s*102],[516,83,91,zz+9,s*98],
   [602,86,96,zz*.6+4,s*97],[746,98,109,zz*.35,s*91],[883,98,109,0,s*91]]
  spindle(rig,linen,deep,trouser,.046)
  seam(rig,linen,navy,trouser.map(([y,w,d,z,x])=>[x,y,z+d]),1.78,32)
  const boot=node(rig,'Esther / brogue '+s,xx,0,zz);boot.rotation.y=s*.158
  spindle(boot,wet,0x422424,[[7,59,124,39],[25,62,125,40],[44,60,119,38],[61,55,107,32],[75,53,81,19],[94,52,65],[112,61,67]])
  spindle(boot,wet,rubber,[[4,62,126,40],[13,65,127,41],[24,65,128,41],[28,63,128,41]])
  spindle(boot,wet,0x835738,[[18,66,129,41],[22,66,129,41]])
  for(let j=0;j<10;j++)solid(boot,wet,rubber,0,5,-60+23*j,115-abs(j-5)*8,10,12)
  for(let j=0;j<4;j++)seam(boot,linen,ink,[[-28,67+j*6,107-j*13],[2,72+j*6,108-j*13],[28,67+j*6,107-j*13]],3,6)
 }


 // Three layers with rounded selvages. The top piece is a live, double
 // sided cloth whose loose end bends over the front edge as she folds.
 const signals={eyes:eyePoint}
 const towels=signals.linen=node(rig,'Esther / folded linen')
 const sign=x=>Math.sign(x)*pow(abs(x),.245)
 for(let j=0;j<3;j++){
  const y=-36+j*36,c=[0xa8bab3,0xd7cfb6,0xdddcca][j]
  sheet(towels,linen,48,14,(u,v)=>{
   const a=tau*(u-.5),b=(v-.5)*PI,r=sign(cos(b))
   return [(156-j*2)*sign(sin(a))*r+3*sin(j),y+18*sign(sin(b))+1.35*cos(a*4+j),86*sign(cos(a))*r,c,.88+.12*random()]
  })
  for(let k=0;k<2;k++)seam(towels,linen,k?cream:navy,trail(38,t=>[-136+272*t,y-2+6*k+sin(t*14+j),86-4*(2*t-1)**6]),1.46,38)
 }
 const terry=mat(.92);terry.side=T.DoubleSide
 const fold=sheet(towels,terry,32,24,(u,v,i,j)=>[0,0,0,j===21||j===19?navy:j===20?thread:0xf2e7d0,.87+.13*random()],'Esther / rolling fold')
 function crease(amount){
  let y=57,z=12
  for(let j=0;j<=24;j++){
   const a=1.61*ramp(j,11,17)*amount
   if(j){y-=5.3*sin(a);z+=5.3*cos(a)}
   for(let i=0;i<=32;i++){
    const x=i/16-1,wave=cos(x*9+j*.14)*1.22+sin(13*x)*1.39
    fold.attributes.position.setXYZ(j*33+i,137*x,y+wave*cos(a),z+wave*sin(a))
   }
  }
  refresh(fold)
 }
 const tag=signals.tag=node(towels,'Esther / woven label',-31,61,44)
 solid(tag,linen,cream,0,0,0,72,2,28)
 for(const d of S)solid(tag,linen,thread,0,1,d*12,71,1,1)
 const inkLine=sheet(tag,terry,24,1,()=>[0,0,0,0xd63524],'Esther / red stroke')
 const strokeAt=u=>[-25+50*u,1.51,6-12*u+3*sin(tau*u)]
 const nib=new V()
 function write(f){
  for(let j=0;j<=24;j++){
   const [x,y,z]=strokeAt(f*j/24)
   for(let i=0;i<2;i++)inkLine.attributes.position.setXYZ(i*25+j,x,y,z+(i-.5)*2.72)
  }
  refresh(inkLine)
 }
 const pencil=signals.pencil=node(rig,'Esther / carmine marker')
 spindle(pencil,linen,0xe82f22,[[14,5,5],[149,5,5]],0,6)
 spindle(pencil,linen,0xf0ba74,[[5,2,2],[14,5,5]],0,6)
 spindle(pencil,linen,0xbe261e,[[0,.67,.67],[5,2.09,2.09]],0,6)
 spindle(pencil,metal,brass,[[142,5.34,5.34],[146,5.34,5.34],[146,4.71,4.71],[152,5,5],[152,0,0]],0,12)
 const Q=T.Quaternion,axis=new V(0,1,0)
 function pose(position,finger,dorsal){
  const y=new V(...finger).normalize(),x=y.clone().cross(new V(...dorsal)).normalize()
  return [new V(...position),new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))]
 }
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side),hand=node(rig,'Hand '+side)
  spindle(upper,linen,lagoon,[[-45,0,0],[-41,24,22],[-23,52,48],[8,67,68],[44,72,75],[85,65,67],[104,64,68],[117,63,63]],.048)
  spindle(upper,linen,velvet,[[88,67,69],[105,66,71]],.042)
  spindle(upper,linen,lagoon,[[109,66,69],[117,66,69]],.046)
  spindle(upper,linen,navy,[[116,65,68],[134,63,65],[169,65,66],[181,62,58],[205,61,59],
   [236,54,57],[253,58,55],[273,53,50],[291,47,44],[308,31,31],[319,0,0]],.047)
  spindle(fore,linen,navy,[[-47,0,0],[-34,32,32],[-15,45,42],[8,53,51],[35,54,50],[66,51,51],
   [98,47,46],[117,48,48],[135,44,41],[151,47,46],[166,45,45],[180,41,41],[187,39,39]],.053)
  spindle(fore,linen,lagoon,[[171,43,44],[181,45,45],[191,42,42],[208,36,36],[210,30,30]],.044)
  for(let i=0;i<2;i++)spindle(fore,linen,i?thread:velvet,[[189+i*7,44-i*3,44-i*3],[193+i*7,43-i*3,43-i*3]])
  spindle(fore,skin,brown,[[182,31,31],[212,28,28],[237,26,24],[249,24,24],[266,21,18]],.015)
  if(!R){
   spindle(fore,wet,0x562218,[[209,31,31],[213,33,32],[229,32,31],[233,30,30]])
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
   bulb(tip,skin,0xa16859,0,len*.34,r*.698,r*.578,7.9,2.15,0,9,5)
   seam(tip,skin,mahogany,[[-6,1,r*.71],[0,1.8,r+.22],[6,.88,r*.72]],.49,6)
   if(!j)signals[side+'Index']=node(tip,'Index contact '+side,0,len*.49,0)
   fingers.push({f,tip})
  }
  const thumb=node(hand,'Thumb '+side,s*29,34,-7)
  seam(thumb,skin,brown,[[0,-5,0],[s*13,18,-10],[s*17,39,-21],[s*13,54,-29]],12,17,8)
  bulb(thumb,skin,brown,s*13,54,-29,12.52,12.08,11)
  bulb(thumb,skin,0xa16859,s*13,54,-20,6.9,7.6,3)
  signals[side]=node(hand,'Palm '+side,0,68,-21)
  const shoulder=new V(),wrist=new V(),elbow=new V(),dir=new V(),pole=new V()
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }

   const bind=new V(s*177,267,8)
   const [offset,w]=R?pose([-15*.91,149*.91,-91*.91],[1,0,0],[0,1,0]):pose([148,-78,52],[-1,0,0],[0,-1,0])
   if(R)offset.applyQuaternion(w)
   return function move(g,beat){
    shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
    if(R)wrist.copy(nib).sub(offset)
    else wrist.copy(towels.position).add(offset)
    thumb.rotation.set(R?-.17:.08,R?.12:0,R?-.07:.055)
    fingers.forEach(({f,tip},i)=>{
     f.rotation.x=R?-.81-.065*i:-.075-.018*i
     f.rotation.z=s*(i-1.5)*.031
     tip.rotation.x=R?-1.31+.03*i:-.13-.05*g.offer
    })
    hand.position.copy(wrist);hand.quaternion.copy(w)
   dir.subVectors(wrist,shoulder)
   const a=278,b=249,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.74+.08*beat),-1.16,-.54)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 for(const b of parts.values())finish(b)
 parts.clear()


 const moods={quiet:[.08,.08,.105,.02],guarded:[-.41,-.26,.186,-.047],
  warm:[.34,.84,.081,.052],hurt:[.49,-.48,.19,.042]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 const gestures=['mark','fold','listen','work','offer','rest']
 pencil.quaternion.setFromUnitVectors(axis,new V(-47,56,-22).normalize())
 let last=null,disposed=false,marked=0
 function step(t,{line=null,speaking=false,mouth=null,look=null,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))

  const self=line?.actor==null||line.actor===78
  const gesture=!self?'listen':gestures.includes(line?.gesture)?line.gesture:'rest'
  const emotion=self?line?.emotion??line?.mood:'quiet'
  for(const n of gestures)g[n]=blend(n,+(gesture===n),6.21)
  const voice=+(self&&speaking),beat=.48*sin(2.77*t)+.34*sin(1.76*t)+.18*cos(5.37*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=Object.hasOwn(moods,emotion)?moods[emotion]:moods.quiet
  let h=.12*sin(.47*t),v=-.09+.06*cos(.56*t)
  if(look?.isVector3){
   root.worldToLocal(loc.copy(look))
   h=atan2(loc.x,loc.z-.115)/.88
   v=atan2(loc.y-1.523,hypot(loc.x,loc.z-.115))/.56
  }

  const motion=.5+.5*sin(2.47*t),trace=.5-.5*cos(2.13*t)
  const attention=g.mark+.62*g.work+.85*g.fold
  h=sat(h*(1-.9*attention)+.1*g.listen-.19*attention,-1,1)
  v=sat(v*(1-.8*attention)-.97*attention-.16*g.offer,-1,1)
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

  chest.rotation.set(.007+.017*effort+.035*attention+.05*g.offer+.021*g.listen,
   .054*focus-.022*g.listen-.037*attention,.008*beat-.016*g.listen,'YXZ')
  head.rotation.set(-.42*pitch+.024*voice*beat+.01*open+.018*g.listen+.007*cos(2.82*t),
   .47*focus+.011*cos(t*1.46)-.053*g.listen,blend('lean',roll,4)-.065*g.listen+.014*sin(.77*t),'YXZ')
  towels.position.set(12+4*beat,1055+53*g.offer+16*g.listen+7*g.fold*motion+3*sin(t*1.31),307+77*g.offer+9*g.work*beat)
  crease(1-g.fold*(.5+.5*sin(2.47*t)))
  // A greasy pencil mark stays on the linen when she raises the nib.
  if(gesture==='mark'&&g.mark>.84)marked=max(marked,trace)
  write(marked)
  nib.set(-45+21*beat,91+5*beat,43)
  nib.lerp(loc.set(...strokeAt(trace)).add(tag.position),g.mark)
  nib.x+=g.fold*(68*motion-12)+g.work*29*beat-42*g.offer-28*g.listen
  nib.y+=g.fold*(12*motion-8)-g.work*16+g.listen*63+g.offer*16
  nib.z+=g.fold*(50+18*motion)+g.work*15-24*g.listen
  nib.add(towels.position)
  pencil.position.copy(nib)
  for(const move of arms)move(g,beat)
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
 return {root,step,eyes,contact,views:estherViews56,dispose}
}
