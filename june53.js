import {orchardProps53} from './orchard53.js'

// June Price. Uses the portrait buffers, eyelid rig and IK conventions of
// eddie52.js. Dimensions in the rig are millimetres. +Z faces the visitor.
export const juneViews53={
 portrait:[1481.931,24.016,-47.199,1482.863,23.985,-46.939,28],
 listen:[1482.071,23.998,-46.633,1482.846,23.978,-46.916,30],
 wide:[1481.511,23.919,-47.248,1482.683,23.753,-46.938,42],
 cup:[1481.734,23.922,-47.265,1482.725,23.881,-46.913,39],
 offer:[1481.628,23.773,-46.581,1482.622,23.775,-46.923,43],
 cups:[1482.155,23.821,-47.052,1482.627,23.407,-46.823,31],
 work:[1481.906,23.992,-47.31,1482.527,23.498,-46.956,39]
}
export function makeJune53(T){
 const {PI,sin,cos,sqrt,abs,exp,pow,floor,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=752693
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0xaf7052,mahogany=0x764332,high=0xc98763,thread=0xd9c999,
  ink=0x111a22,brass=0xe9b261
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'June Price'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const {x,y,z,yaw}=orchardProps53.operator
 root.position.set(x,y,z);root.rotation.y=yaw
 const chest=node(rig,'June / torso',0,1054),head=node(chest,'June / head',0,514,32)
 const eyePoint=node(head,'June / sightline',0,0,88)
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
 const sections=[[-117,1,52,28,6],[-115,20,83,13,-8],[-108,32,91,8,-27],
  [-95,46,93,8,-43],[-82,55,91,7,-62],[-69,62,91,4,-76],[-51,67,87,3,-81],
  [-34,73,85,2,-92],[-23,76,86,-1,-99],[-8,75,84,-3,-102],[6,74,85,-2,-105],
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
  return b+7.31*bell(a,43,20)*bell(y,-27,21)-2.5*bell(a,48,13)*bell(y,-58,17)
   -7.19*bell(a,31,18)*bell(y,-.4,11)+3.2*bell(a,26,21)*bell(y,14,8)
   +2.6*bell(a,33,13)*bell(y,-11.8,4)+2.23*bell(a,16,13)*bell(y,-18,6)
   +13.7*bell(ridge,0,9.1)*bell(y,-14,27)+22.13*bell(ridge,0,12.42)*bell(y,-35.6,10)
   +12.1*bell(a,13.4,6.9)*bell(y,-39,6.1)-3.11*bell(a,13.1,5.9)*bell(y,-44.5,2.18)
   -1.86*bell(x,.2,3.4)*bell(y,-52,7.4)-1.26*bell(a,fold,3.4)*bell(y,-51,17)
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
   -.24*bell(y,-84,5)*bell(s,0,21)-.42*ramp(-y,101,116)
  const tint=hue(0xa66546,0xd58d6a,.19+ruddiness+.16*bell(x,0,28))
  return [x,y,faceZ(x,y),tint,shade*(.969+.063*random())]
 },'June / portrait')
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
  stroke(head,0x311716,trail(14,t=>[s*(6.1+10.29*t),-44.2+2.36*sin(PI*t)-.76*t]),1.04,.24)
  stroke(head,mahogany,trail(11,t=>[s*(19.2+1.5*sin(PI*t)),-34.4-9.8*t]),.36)
  stroke(head,0x925744,trail(15,t=>[s*(18+32*t),-8.38-3.82*sin(PI*t)]),.23)
  stroke(head,0x905340,trail(9,t=>[s*(47+10*t),.2-2.7*t]),.18)
  for(let j=0;j<65;j++){
   const x=s*(6+random()*47),y=-13-random()*18+2*sin(x*.28),r=.24+.52*random()**2
   bulb(head,skin,hue(0x87503d,brown,random()*.81),x,y,faceZ(x,y)+.18,r,.91*r,.21,.16,6,3)
  }
 }
 bulb(head,skin,0x573124,44,-30,faceZ(44,-30),1.01,.86,.68)
 // Two greenhouse panes reflected in each hazel iris.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe8d6be,0x946c61,(r/19)**1.7)
  if(r<6.17)c=hue(0x151310,0xa58c44,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
   const x=s*(10.4+44.7*t),y=15.2+5.62*sin(t*2.54)-17*(t-.53)**2*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x392722,hair.slice(1,21),2.21,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.22-1.61
   seam(brow,wool,i%8?0x281c19:0x725543,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'June / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x190e10,0x221819,0x593129,0xae7158,0x7f4a37,0xc1815c,0xb47455]
  const lower=[0x63362d,0xa46247,0xba8061,0xb6755c,0x925240,0xb77357,0xb16d56]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.72+t*15.51)*s,y=1.24*t-.23,a=pow(max(0,1-t*t),.68)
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
 const lipColors=[brown,0x934d40,0xa94f44,0xbd6354,0xd4846c,0xb1584e,0x913d34,
  0x391514,0x1b1013,0x30121b,0x210f12,0x907460,0xd7ccbe,0x42171c,0x59211f,
  0x8a392e,0xa14a3b,0x964436,0x8b4336,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'June / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(26.3+wide*2.92-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.74),line=-64.2+smile*(6.13*u*u+2.09*t)+.94*sin(u*u*4.49)+.55*t
   const a=line+2.6*open*r,b=line-10.66*open*r,hi=a+r*(6.29+bell(u,.24,.15)*2.04+round),lo=b-r*(7.51+round)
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
 // A twisted knot, hand-wound brass ferrule and a few loose curls.
 // Follow the scalp from hairline to crown to avoid a cap seam.
 const umber=0x241a19,coffee=0x37201c,peach=0xd98b51,cream=0xeadebc,teal=0x286662
 function lock(a,u,extra=0){
  const i=sin(a),j=cos(a)
  const hairline=57+9.4*cos(a*3.4+.48)-47*bell(abs(i),1,.16)-111*ramp(j,.42,-.8)
  const y=mix(hairline,119,u),x=cross(y,1)*i
  const z=j>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-j)
  const volume=(5+9.2*u+9.3*bell(i,-.45,.51)*max(0,j)+2*sin(a*19+u*4)+1.94*cos(14*u+9*a))*ramp(u,-.09,.23)+extra
  return [x+i*volume*(1-u*.65)-4*u,y+volume*(.24+u*.91)-9*ramp(u,.84,1),z+j*volume*(1-u*.56)]
 }
 sheet(head,wool,96,35,(u,v)=>[...lock((u-.5)*tau,v,1.5),umber,.68+.5*random()])
 for(let i=0;i<94;i++){
  const a=tau*i/94,d=1.33+1.57*random(),tone=hue(0x191417,0x694535,.217*random()**2)
  const path=trail(18,u=>lock(a+.21*sin(u*PI)+.057*sin(11*u+2*a),u,d+1.3*sin(PI*u)))
  seam(head,wool,tone,path,d,19,5)
  if(i%2)seam(head,wool,hue(tone,0x976049,random()*.134),path.map(([x,y,z])=>[x+sin(a)*d,y+1.2,z+cos(a)*d]),.36,19,3)
 }
 const knot=node(head,'June / pinned curls',-19,99,-69)
 bulb(knot,wool,umber,0,0,0,60,53,60,.34,22,14)
 for(let j=0;j<38;j++){
  const a=tau*j/38,q=random()*tau
  const path=trail(19,u=>{
   const b=PI*(u-.5),f=a+u*1.21+.12*sin(10*u+q),r=(55+4*sin(q+u*8))*cos(b)
   return [r*cos(f),r*sin(f)*.9,58*sin(b)]
  })
  seam(knot,wool,hue(0x231817,0x513026,.3*random()),path,4.8+2.7*random(),23,6)
  seam(knot,wool,hue(umber,0x956958,.27*random()),path.map(([x,y,z])=>[x*1.12,y*1.12,z*1.07]),.72,22,4)
 }
 for(const s of S)for(let i=0;i<(s===1?3:6);i++){
  const path=trail(22,u=>{
   const f=u*8.5+s*1.2+i*.44
   return [s*(58+17*u+7.31*sin(f)+i*1.2),61-u*(74-8*s+6*i),54+16*cos(f)-u*23]
  })
  seam(head,wool,i%3?umber:coffee,path,2.51-i*.31,23)
 }
 // The old lipstick brush used to pollinate the dahlia.
 const brush=node(head,'June / pollination brush',6,80,-69)
 brush.rotation.z=-1.09
 spindle(brush,wet,0x803528,[[-83,1,1],[-75,3.7,3.7],[71,4.78,4.78]])
 spindle(brush,metal,brass,[[68,5,5],[70,5.43,5.43],[73,4.92,4.92],[91,5.2,5.2]])
 spindle(brush,wool,coffee,[[91,5.1,5.1],[96,5.55,5.55],[104,3,2.1],[107,.1,.1]],.067)
 const terracotta=0x87422f,clay=0xaf6950,apron=0x275451,edge=0x63877b,bronze=0xbd8252,rubber=0x182326
 // Close fitting twill jacket beneath a darker water-resistant bib.
 spindle(chest,skin,brown,[[206,67,70,14],[278,64,64,15],[331,49,51,15],[368,48,49,17],[437,53,56,19]])
 const body=[[-229,169,99],[-157,186,117],[-95,177,123],[-28,147,110],
  [39,139,108],[89,147,124],[134,162,141],[173,169,144],[204,172,129],[242,175,107],
  [276,177,93],[297,143,79],[313,107,75],[326,70,69]]
 spindle(chest,linen,terracotta,body,.024,53)
 spindle(chest,linen,clay,[[291,79,91,6],[296,85,93,6],[313,80,84,6],[331,73,77,6],[342,72,76,6],[346,65,72,6],[344,53,65,6],[333,48,60,6]],.023)
 for(const [h,w,d] of [[296,85,93],[342,72,76]])seam(chest,linen,terracotta,
   trail(47,u=>[w*sin(u*tau),h+1.1*cos(u*24),6+d*cos(u*tau)]),2.9,47)
 for(const s of S){
  bulb(chest,linen,terracotta,s*114,257,1,79,59,79,-.18*s,26,14)
  seam(chest,linen,clay,trail(17,u=>{
   const a=PI*(u-.5)
   return [s*(137+u*5),251+55*cos(a),1-75*sin(a)]
  }),1.56,17)
 }
 seam(chest,linen,0xa4583a,[[0,221,125],[0,260,104],[0,292,99],[0,347,82]],8,14)
 for(let j=0;j<4;j++)bulb(chest,metal,bronze,0,241+j*28,[114,104,108,96][j],4.44,4.42,2.6)
 // Heavy duck apron. The triangular gap below the hem is functional,
 // allowing her to kneel without splitting the front pocket.
 function bib(u,v){
  const y=-474+713*v,t=sat((y+228)/65,0,9)
  const a=u*(1.72-1.12*ramp(v,.65,1)),f=sin(21*u+5*v)+.65*cos(15*v+21*u)
  const w=192-32*bell(y,12,111)+7*bell(y,154,99)+f*3
  const d=143+16*bell(y,164,95)+4*bell(y,-318,131)+f*3.66
  return [(w+4*t/9)*sin(a),y+bell(u,0,.16)*111*(1-ramp(v,0,.33)),d*cos(a)+12]
 }
 sheet(chest,linen,60,36,(u,v,i,j)=>[...bib(2*u-1,v),i===0||i===60||j===36?edge:apron,.82+.14*random()+.11*cos(23*u-v*5)])
 for(const v of [.013,.023,.972,.994])seam(chest,linen,edge,trail(37,u=>bib(u*2-1,v)),1.51,37)
 for(const s of S){
  seam(chest,linen,edge,trail(32,v=>bib(s*.966,v)),1.71,36)
  function strap(u,v){
   const q=v*PI*.821
   return [s*(78+29*u+9*sin(q)),215+(110+3*sin(q*4))*sin(q),137*cos(q)+10]
  }
  sheet(chest,linen,8,21,(u,v,i,j)=>[...strap(u,v),i===1||i===7?edge:apron], '',s<0)
  for(const k of [0,1])seam(chest,linen,teal,trail(18,v=>strap(k,v)),1.9,18)
  for(const k of [0,1])solid(chest,metal,brass,s*94,220+18*k,151,33,3.5,5)
  for(const k of [0,1])solid(chest,metal,brass,s*(79+29*k),229,151,3.5,19,5)
  bulb(chest,metal,bronze,s*91,201,154,5.25,5.25,2.37)
 }
 // Turned edges, a dark water mark and a stitched pocket for secateurs.
 function pocket(u,v){
  const [x,y,z]=bib(.04+.486*u,.701+.175*v)
  return [x,y,z+13+7*sin(u*PI)]
 }
 sheet(chest,linen,16,12,(u,v,i,j)=>[...pocket(u,v),i===0||j===0||i===16||j===12?edge:0x24504b,.66+.4*v+.11*random()])
 for(const k of [0,1])seam(chest,linen,edge,trail(11,v=>pocket(k,v)),1.46,11)
 seam(chest,linen,edge,trail(16,u=>pocket(u,.96)),1.24,16)
 for(let i=0;i<11;i++){
  const [x,y,z]=pocket(.08+i*.082,.917)
  solid(chest,linen,thread,x,y,z+1,3.83,.79,1.54,0,.32)
 }
 // A field badge: three stitched leaves, the middle one apricot.
 seam(chest,linen,edge,[[-68,116,173],[-57,137,175],[-64,167,174]],1.87,9)
 for(const [x,y,color,a] of [[-73,143,edge,.86],[-45,143,thread,-.88],[-64,161,peach,.23]]){
  bulb(chest,linen,color,x,y,174,5.5,12.5,2.46,a,10,6)
 }
 const tool=node(chest,'June / budding knife',42,143,176)
 tool.rotation.z=-.105
 spindle(tool,wet,0x703429,[[-20,9,5],[-15,11,6],[36,11,6],[39,9,5]])
 spindle(tool,metal,0xb1afa3,[[35,11,6],[38,11,6],[44,8,5],[46,0,0]])
 bulb(tool,metal,brass,0,27,6,2.7,2.7,1)
 seam(chest,linen,cream,[[69,129,164],[69,171,162],[75,198,153]],3.8,8)
 for(const s of S){
  const zz=s*31,xx=s*112
  spindle(rig,linen,0x29373a,[[125,64,72,zz,xx],[179,74,79,zz,xx],[262,73,81,zz,xx],[313,76,84,zz,xx],
   [388,72,83,zz,xx],[422,77,85,zz+11,xx],[467,74,86,zz+17,s*103],[512,75,84,zz+22,s*103],
   [552,84,87,zz+16,s*97],[627,88,96,zz*.6+4,s*94],[752,91,107,zz*.4,s*92],[936,89,102,0,s*89]],.053)
  const boot=node(rig,'June / rubber boot '+s,xx,0,zz);boot.rotation.y=s*.128
  spindle(boot,wet,ink,[[7,63,123,40],[37,65,125,39],[66,61,107,32],[89,56,81,19],[117,58,69],[172,64,75],[203,71,80]])
  spindle(boot,wet,rubber,[[9,68,124,42],[27,68,127,41],[33,65,126,41]])
  for(let j=0;j<11;j++)solid(boot,wet,rubber,0,7,-60+20*j,119-abs(j-5)*8,14,13)
  for(let j=0;j<3;j++)spindle(boot,wet,j===1?peach:0x554633,[[176+j*7,72,81],[183+j*7,73,82]])
 }
 // Matching celadon tea bowls stand on the bare strip of wood behind
 // the cutting mat. A repaired saucer is the only mismatch in the set.
 const signals={eyes:eyePoint,brush,tool}
 const glaze=mat(.265),saucerY=902,bowlY=911,bowlZ=343
 for(let i=0;i<2;i++){
  const x=i*339,q=i?cream:teal
  const saucer=node(rig,i?'Spare saucer':'Repaired saucer',x,saucerY,bowlZ)
  const bowl=signals[i?'spare':'cup']=node(rig,i?'Second cup':'June / good cup',x,bowlY,bowlZ)
  spindle(saucer,glaze,i?teal:cream,[[0,28,28],[2,33,33],[9,59,59],[13,62,62],[16,61,61],[12,53,53],[9,33,33],[9,0,0]],.002,48)
  spindle(saucer,metal,brass,[[14,62,62],[16,61,61],[16.2,60,60]],0,44)
  if(!i)seam(saucer,metal,brass,[[5,9.36,23],[11,9.41,33],[19,11.51,42],[17,13,47],[24,16.5,56]],.94,10)
  spindle(bowl,glaze,q,[[0,27,27],[4,28,28],[11,32,32],[23,39,39],[42,44,44],[65,46,46],
   [82,45.4,45.4],[85,46,46],[87,44,44],[86,42.5,42.5],[80,42,42],[60,41,41],[20,33,33],[11,23,23],[10,0,0]],.002,48)
  spindle(bowl,metal,brass,[[81,45.85,45.85],[85,46.32,46.32],[87.2,44,44],[87,43,43]],0,48)
  for(const [y,r] of [[9,31.5],[73,46.23]])spindle(bowl,glaze,i?teal:cream,[[y,r,r],[y+2,r+.56,r+.56]],0,48)
  // Apricot blossom and stem fired into the glaze.
  for(let j=0;j<5;j++){
   const a=tau*j/5
   bulb(bowl,glaze,i?peach:cream,10*sin(a),49+10*cos(a),44.26-1.2*sin(a)**2,4.01,7.1,1.7,-a,11,6)
  }
  bulb(bowl,metal,brass,0,49,45,4.2,4.1,1.3)
  seam(bowl,glaze,i?teal:peach,[[2,38,43.67],[-5,30,41],[-5,25,39.4],[-14,21,35.5]],1.21,10)
  if(!i)spindle(bowl,wet,0x7c3c1a,[[67,41.7,41.7],[66,39.7,39.7],[66,0,0]],0,40)
 }
 const cup=signals.cup,grip=new V()
 const Q=T.Quaternion,axis=new V(0,1,0)
 function pose(position,finger,dorsal){
  const y=new V(...finger).normalize(),x=y.clone().cross(new V(...dorsal)).normalize()
  return [new V(...position),new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))]
 }
 // The two hands solve independently towards the same rigid cup. Their
 // index fingers sit highest, with the thumbs bracing the back rim.
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side),hand=node(rig,'Hand '+side)
  spindle(upper,linen,terracotta,[[-56,0,0],[-51,25,26],[-34,51,52],[2,66,68],[39,71,74],[81,66,64],[121,61,64],
   [148,59,62],[167,62,59],[180,58,55],[192,61,56],[218,57,55],[233,51,50]],.059)
  spindle(upper,linen,clay,[[186,62,59],[190,61,61],[196,66,64],[208,64,64],[214,61,57],[220,64,61],[228,62,57],[236,51,52]],.045)
  spindle(upper,skin,brown,[[221,48,46],[243,49,46],[262,48,44],[278,42,41],[294,32,29]],.015)
  spindle(fore,skin,brown,[[-36,17,16],[-19,35,31],[4,44,42],[31,49,43],[63,47,42],[86,42,41],[134,36,36],[184,31,31],[216,29,28],[244,25,26],[260,22,21]],.013)
  seam(fore,skin,0xb77456,[[31,34,28],[32,68,29],[27,128,26],[19,192,23],[13,231,22]],1.02,17)
  if(R){
   spindle(fore,wet,teal,[[197,34,32],[201,35,32],[218,32,31],[222,31,31]])
   for(const y of [198,218])spindle(fore,metal,brass,[[y,34,32],[y+2,34,33]])
  }
  hand.scale.setScalar(.855)
  spindle(hand,skin,brown,[[-12,24,22],[0,33,23],[23,41,24],[54,45,23],[81,44,19],[96,38,14],[103,27,9]],.012,23)
  const fingers=[]
  for(let j=0;j<4;j++){
   const x=s*(1.5-j)*21,y=90-abs(j-1)*4
   const len=[82,89,83,64][j],r=j===3?8.81:9.83
   const f=node(hand,'Knuckle '+side+j,x,y,0),tip=node(f,'Tip '+side+j,0,len*.51,0)
   seam(hand,skin,0xb87959,[[x*.47,24,21],[x*.78,56,23-abs(x)*.14],[x,82,14]],1.77,8)
   spindle(f,skin,brown,[[-9,r,r],[1,r+1,r+1],[len*.26,r,r],[len*.51,r*.97,r] ],0,11)
   bulb(f,skin,high,0,0,1,r,r+2,r,0,9,6)
   bulb(tip,skin,brown,0,0,0,r,r+1,r,0,9,6)
   spindle(tip,skin,brown,[[0,r,r],[len*.23,r*.94,r*.97],[len*.39,r*.91,r*.85],[len*.47,r*.63,r*.49],[len*.49,0,0]],0,11)
   bulb(tip,skin,0xd5957a,0,len*.34,r*.698,r*.578,7.9,2.15,0,9,5)
   seam(tip,skin,mahogany,[[-6,1,r*.71],[0,1.8,r+.22],[6,.88,r*.72]],.49,6)
   if(!j)signals[side+'Index']=node(tip,'Index contact '+side,0,len*.49,0)
   fingers.push({f,tip})
  }
  const thumb=node(hand,'Thumb '+side,s*29,34,-7)
  seam(thumb,skin,brown,[[0,-5,0],[s*13,18,-10],[s*17,39,-21],[s*13,54,-29]],12,17,8)
  bulb(thumb,skin,brown,s*13,54,-29,12.52,12.08,11)
  bulb(thumb,skin,0xd5987e,s*13,54,-20,6.9,7.6,3)
  signals[side]=node(hand,'Palm '+side,0,68,-21)
  const shoulder=new V(),wrist=new V(),elbow=new V(),dir=new V(),pole=new V()
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  const poses={
   idle:pose([s*186,960,232],[-s*.08,-.16,1],[s*.19,1,.21]),
   talk:R?pose([-175,1166,254],[.47,.43,1],[-1,-.4,.25]):pose([153,1113,228],[-.37,.52,.85],[1,-.27,.5]),
   heart:R?pose([-92,1222,197],[.79,.57,-.18],[0,.17,1]):pose([143,1044,233],[-.09,-.25,1],[.89,.52,.2]),
   listen:R?pose([-208,973,232],[.14,-.13,1],[-.18,1,.14]):pose([143,1026,245],[-.07,-.1,1],[1,.55,.16]),
   point:R?pose([-129,1142,343],[-.64,.04,1],[-.76,.58,.04]):pose([187,966,232],[-.11,-.18,1],[.14,1,.15]),
   work:R?pose([-134,1038,394],[.47,-.5,1],[-.18,1,.38]):pose([163,984,293],[-.31,-.09,1],[.21,1,.09]),
   hold:pose([0,0,0],[0,0,1],[s,0,0])
  }
  const bind=new V(s*165,266,8),w=new Q()
  return function move(g,beat,voice,open,hold){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   wrist.copy(poses.idle[0]);w.copy(poses.idle[1])
   wrist.y+=1.98*beat+3*voice
   const total=g.talk+g.heart+g.listen+g.point+g.work
   let weight=max(0,1-total)
   for(const n of ['talk','heart','listen','point','work'])if(g[n]){
    const a=g[n]/(weight+=g[n]);wrist.lerp(poses[n][0],a);w.slerp(poses[n][1],a)
   }
   wrist.y+=112*4*total*(1-total)+g.talk*(31*beat+19*open)+g.work*(5+5*beat)
   wrist.z+=18*g.talk*beat
   grip.copy(cup.position);grip.x+=s*62.2;grip.y+=47;grip.z-=86
   wrist.lerp(grip,hold);w.slerp(poses.hold[1],1-(1-hold)**3)
   wrist.y+=4*hold*(1-hold)*45
   wrist.x+=s*4*hold*(1-hold)*27
   thumb.rotation.set(.489*hold,-.18*s*hold,s*(.051+.19*hold))
   fingers.forEach(({f,tip},i)=>{
    const pointing=R?g.work+g.point:0
    const base=.098+.36*g.listen+.27*g.talk+.055*i-.092*g.heart
    f.rotation.x=-mix(mix(base,i?.76+i*.1:.015,pointing),.239+i*.009,hold)
    f.rotation.z=s*(i-1.5)*(.029+.056*g.talk-.025*hold)
    tip.rotation.x=-mix(mix(.27+.24*g.listen-.091*g.heart,i?.96:.025,pointing),.527+i*.02,hold)
   })
   hand.position.copy(wrist);hand.quaternion.copy(w)
   dir.subVectors(wrist,shoulder)
   const a=278,b=249,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.59+.26*hold),-1.16,-.54)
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
 const directions={left:[-.9,.06],right:[.9,.12],up:[.16,.74],down:[.01,-.94],front:[0,.035],
  hands:[-.09,-1],cups:[.28,-1],trees:[.89,-.23],away:[-.72,-.4],door:[.11,.18]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 let last=null,disposed=false,cupPhase=0
 function update(t,{speaking=false,emotion='neutral',mouth=null,gaze=null,gesture='rest',amount=1,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))
  const action=({speak:'talk',graft:'work',tea:'cup',hold:'cup'})[gesture]||gesture
  for(const n of ['talk','listen','point','heart','work','cup','offer'])g[n]=blend(n,action===n?sat(amount):0,5.74)
  // Reach, grip, then lift. Reverse that sequence at a controlled speed
  // on release so that the bowl never drops the last few centimetres.
  const take=action==='cup'||action==='offer'?sat(amount):0
  const step=dt<0||dt>.58?1:dt*1.70
  cupPhase+=sat(take-cupPhase,-step,step)
  const hold=ramp(cupPhase,0,.33),lift=ramp(cupPhase,.33,1)
  const extend=g.offer/max(.0001,g.cup+g.offer)
  const voice=+!!speaking,beat=.49*sin(3.21*t)+.34*sin(1.97*t)+.17*cos(5.67*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  let h=0,v=.05
  if(gaze?.isVector3||gaze?.z!=null||Array.isArray(gaze)&&gaze.length===3){
   if(Array.isArray(gaze))loc.fromArray(gaze)
   else loc.copy(gaze)
   root.worldToLocal(loc)
   h=atan2(loc.x,loc.z-.12)/.86
   v=atan2(loc.y-1.568,hypot(loc.x,loc.z-.12))/.55
  }else if(gaze){
   const a=typeof gaze==='string'?directions[gaze]||directions.front:gaze
   h=a.x??a[0]??0;v=a.y??a[1]??0
  }else{
   h=(speaking?0:.11*sin(t*.69))-.33*g.point-.2*g.work
   v=.056+.072*cos(.58*t)-.87*g.work-.66*(hold-lift)-.22*lift-.26*g.heart
  }
  h=sat(h,-1,1);v=sat(v,-1,1)
  const look=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.058*Math.tanh(3*sin(t*1.33)+1.84*cos(t*3.81)),vertical=blend('vertical',v,23)
  const tick=t%7.631,blink=max(bell(tick,2.41,.064),bell(tick,5.89,.081),.73*bell(tick,6.22,.058))
  const aperture=sat((1-blend('tight',tight)-.11*max(0,-pitch)-.09*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.21*effort,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.12:.79)+S[i]*(.16*beat+.29*g.listen)-.11*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.27+.4*sin(15.42*t)+.27*cos(26.78*t)+.12*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  const grin=blend('smile',smile+.092*effort,9)
  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),grin)
  chest.position.set(2.2*sin(t*.63),1054+1.97*sin(1.46*t),1.72*cos(.83*t))
  chest.rotation.set(.008+.019*effort+.086*g.offer+.022*g.talk+.071*g.work+.032*g.listen,
   .071*look-.042*g.listen,.008*beat-.024*g.listen,'YXZ')
  head.rotation.set(-.347*pitch+.022*voice*beat+.012*open+.026*g.talk+.036*g.listen+.007*cos(2.82*t),
   .437*look+.012*cos(t*1.62)-.069*g.listen,blend('lean',roll,4)-.113*g.listen+.011*sin(.82*t),'YXZ')
  cup.position.set(lift*(4.91*beat+3.7*sin(t*.81)),bowlY+lift*(295-122*extend+4.7*beat),
   bowlZ+lift*(-27+194*extend+4*sin(2.11*t)))
  for(const move of arms)move(g,beat,effort,open,hold)
  last=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const a of pool)a.dispose()
  pool.clear()
 }
 const contact=(name,out=new V())=>signals[name]?.getWorldPosition(out)
 update(0);last=null
 return {root,update,eyes,contact,views:juneViews53,dispose}
}
