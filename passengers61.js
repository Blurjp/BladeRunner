import * as T from 'three'

// The aft row in Nightjar 07. Build in millimetres in each seat's local
// axes. The ship, sight lines and returned lens coordinates use metres.
// Profile sampling, eyelid and articulation routines follow Martin's rig.
export function makePassengers61(walker=null){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=613119
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.558),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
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
  if(a.m===wool){
   const uv=[]
   for(let i=0;i<a.X.length;i+=3)uv.push((a.X[i]+.67*a.X[i+2])/198,(a.X[i+1]-.39*a.X[i+2])/184)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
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
 function spindle(p,m,c,rings,pleat=0,n=25){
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



 const root=node(null,'Nightjar / aft passengers')
 const tweed=new Uint8Array(96*96*4)
 for(let i=0;i<96*96;i++){
  const n=(i%96+(i/96|0))%4===0?210:222+33*random()
  tweed.set([n,n,n,255],i*4)
 }
 wool.map=keep(new T.DataTexture(tweed,96,96))
 wool.map.wrapS=wool.map.wrapT=T.RepeatWrapping
 wool.map.magFilter=T.LinearFilter;wool.map.generateMipmaps=true;wool.map.minFilter=T.LinearMipmapLinearFilter;wool.map.needsUpdate=true
 const brass=0xb79050,thread=0xe4c598,navy=0x1c2a40,coal=0x131920
 function portraitOf(head,viv,name,brown,mahogany,high){
 const sections=viv?
 [[-117,2,54,20,-11],[-114,22,72,18,-27],[-103,36,87,14,-37],[-90,49,90,9,-53],
 [-72,61,94,6,-66],[-48,73,95,4,-85],[-28,79,91,0,-97],[-11,79,88,-1,-106],
 [5,76,86,-2,-107],[24,74,87,-3,-105],[46,73,84,-4,-102],[65,69,79,-5,-99],
 [86,60,65,-8,-91],[105,46,45,-11,-69],[117,33,30,-12,-49],[124,1,-8,-8,-8]]:
 [[-117,1,57,23,-8],[-115,24,81,16,-23],[-107,36,92,12,-34],
  [-93,55,93,9,-44],[-81,61,91,6,-61],[-69,66,93,6,-76],[-51,69,91,4,-86],
  [-39,71,90,1,-97],[-27,75,88,1,-103],[-8,76,84,-2,-108],[8,74,85,-3,-110],
  [22,72,86,-3,-109],[41,74,84,-3,-105],[56,71,82,-6,-103],[76,66,72,-7,-94],
  [94,59,59,-10,-86],[108,48,44,-11,-69],[118,33,25,-12,-51],[124,1,-9,-9,-9]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }


 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1),b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.441))
  const w=x+1.72*bell(y,-28,15),smile=21-(y+39)*.38
  return b+(viv?9.3:5.7)*bell(a,40,21)*bell(y,-21,19)-(viv?1.1:4.76)*bell(a,50,16)*bell(y,-60,16)
   -7.72*bell(a,31,17)*bell(y,1,11)+4.94*bell(a,26,19)*bell(y,16,9)
   +3.46*bell(a,31,16)*bell(y,-11,4.71)-.95*bell(a,29,15)*bell(y,-18,3.11)
   +(viv?6.3:13.28)*bell(w,0,viv?12:9.5)*bell(y,-14,23.96)+(viv?17.7:21.2)*bell(w,0,viv?15.8:12.7)*bell(y,-31.43,10.58)
   +(viv?14.2:10.1)*bell(abs(w),viv?17.45:13.2,viv?8.4:6.2)*bell(y,-37.22+.047*x,7.83)
   -3.85*bell(abs(w),14.81,7.09)*bell(y,-41.88+.055*x,2.69)
   -1.76*bell(x,0,4.24)*bell(y,-48.04,8.01)-1.94*bell(a,smile,3.38)*bell(y,-51,18)
   +5.33*bell(a,11,24)*bell(y,-57,14)-3.18*bell(y,-80,6.1)*bell(x,0,24)
   +3.22*bell(y,-95,12)*bell(x,0,22)-3.26*bell(y,-65,5.93)*bell(x,32,4.1)
   -1.41*bell(a,4.17+.03*y,2.15)*bell(y,22,12)
 }
 const portrait=mat(.54)
 portrait.emissive.setHex(viv?0x2c120c:0x331a12);portrait.emissiveIntensity=.21
 const poreSize=128,dust=new Uint8Array(poreSize*poreSize*4)
 for(let i=0;i<dust.length;i+=4){
  const q=random(),r=q<.056?170+34*random():231+24*random()
  dust.set([r,r*.976+random()*6,r*.98+random()*5,255],i)
 }
 const pores=portrait.map=keep(new T.DataTexture(dust,poreSize,poreSize))
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter
 pores.needsUpdate=true

 const F=walker?52:96,Ht=walker?46:78,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  // Pack most of the angular samples around the nose and eyelids.
  const angle=(u-.5)*tau,a=angle-.57*sin(angle),y=-117+241*v
  const x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(a*1.61,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.83]

  const cheek=bell(s,39,22)*bell(y,-24,22),red=bell(x,0,22)*bell(y,-34,14)
  const tired=bell(s,32,18)*bell(y,-8,13),temple=bell(s,61,16)*bell(y,21,21)
  const shade=1-.29*tired-.18*temple-.24*bell(s,11,12)*bell(y,-43-.09*x,4)
   -.14*bell(s,23-.39*(y+41),2.61)*bell(y,-55,21)-.24*bell(y,-82,6)*bell(s,0,22)-.54*ramp(-y,101,117)
   -.27*ramp(y,35,76)-.084*bell(y,36+2.3*sin(.099*x),1.6)*bell(s,12,33)
  const tint=hue(brown,viv?0x743f3a:0xa45746,.082+.41*cheek+.55*red+.39*tired+.21*temple)
  const c=viv?tint:hue(tint,0x342828,.13*random()*ramp(-y,41,79)+.2*ramp(-y,62,98))
  return [x,y,faceZ(x,y),c,shade*(.937+.13*random())]
 },name+' / portrait')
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

 const creases=node(head,name+' / smile lines')
 for(const s of S){
  const sy=s<0?-8:-6
  bulb(head,skin,brown,74*s,sy,-3,12.4,28,15,-.17*s)
  bulb(head,skin,mahogany,79*s,sy-1,9,5.6,17,5.3)
  seam(head,skin,high,[[s*74,7,12],[s*79,15,11],[s*84,7,10],[s*82,-13,13],[s*77,-23,9]],1.82,16)
  stroke(head,0x301716,trail(18,t=>[-1.1+s*(5.7+13.33*t),-41.74+1.95*sin(PI*t)+.73*s*t]),1.17,.49)
  stroke(head,mahogany,trail(10,t=>[s*(20.31+2.86*sin(PI*t)),-33.12-7.07*t]),.34)
  stroke(head,0x512c25,trail(17,t=>[s*(19+29*t),-6.84-4.77*sin(PI*t)]),.28)
  for(let j=0;j<3;j++)stroke(creases,0x532e26,trail(11,t=>[s*(47+12*t),1.05-2.2*j-(8-4.36*j)*t*t]),.29)
  for(let j=0;j<26;j++){
   const x=s*(8+random()*48),y=-13-random()*26,r=.16+random()**2*.81
   bulb(head,skin,hue(0x321a16,brown,random()*.59),x,y,faceZ(x,y)+.17,r,r*.83,.26,.21,6,3)
  }
  const beard=make(head,wool)
  for(let j=0;j<(viv||walker?0:311);j++){
   const x=s*(1+49*random()),y=-42-72*random()
   if(abs(x)>cross(y,1)-4||abs(x)<32&&abs(y+62)<13.63)continue
   const z=faceZ(x,y),c=hue(0x211717,0xae9683,random()**6)
   const off=beard.X.length/3
   emit(beard,x-.41,y,z,c);emit(beard,x-.75+s*.98,y-1.2-1.58*random(),z+2.35,c)
   emit(beard,x+.41,y,z,c)
   beard.I.push(off,off+1,off+2)
  }
 }
 const faceLine=t=>[(t-.5)*98,35.1+2.27*sin(9*t+.45)+.85*cos(18*t)]
 stroke(creases,0x603726,trail(25,faceLine),.31,.09)
 stroke(creases,0x70412f,trail(24,t=>{const [x,y]=faceLine(t*.73+.13);return [x,y+7.31]}),.34,.08)
 bulb(head,skin,0x321c1a,-41,-24,faceZ(-41,-24)+.23,1.26,1.08,.57)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe2d8cb,0x75433c,(r/19)**1.7)
  if(r<6.17)c=hue(0x100d10,viv?0x71492c:0x68878a,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<3.11)c=0x100d10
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
   const x=s*(8.1+48.7*t),y=17.06+5.95*sin(t*2.53)-19.7*(t-.49)**2*t+(s===1?.86:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x201616,hair.slice(1,21),viv?2.13:3.19,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.59-1.74
   seam(brow,wool,i%8?0x251a17:0x553c31,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],name+' / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=viv?[0x160e14,0x251214,0x482025,0x603531,0x4b2521,0x74433a,0x784634]:[0x170f12,0x25171a,0x603532,0x875041,0x5d332c,0x895348,0x93553d]
  const lower=viv?[0x5e342c,0x493131,0x875945,0x784335,0x603931,0x774e33,0x764732]:[0x5e3328,0x6b4037,0xad7256,0x995a46,0x82513d,0x95573b,0x955a46]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.31+t*15.48)*s,y=1.16*t-.84,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+4.36*raise;brow.rotation.z=-s*.147*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.97*open+.73*v),bot=y+a*(-2.15-2.94*open+.73*v)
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

 const lipColors=viv?[brown,0x794838,0x8e514c,0x994854,0xb96a68,0x985154,0x683438,0x471821,0x210f14,0x34181b,0x3d2923,0x8c6554,0xe8e0cf,0x4b2127,0x5b2930,0x5c262a,0x6c3836,0x64302d,0x744033,brown]:[brown,0x744034,0x763734,0x8c4940,0xa35e51,0x954f45,0x6c3333,
  0x481e20,0x200e10,0x34181b,0x3d2923,0x8c6554,0xe8e0cf,0x4b2127,0x5b2930,
  0x572a27,0x622c2a,0x6e342e,0x68342b,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],name+' / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile,tremble){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*((viv?30.9:27.4)+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-60.56+smile*(8.29*u*u-1.96*t)-1.21*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*((viv?7.2:4.38)+bell(u,.27,.16)*2.33+round),lo=b-r*((viv?10.1:6.7)+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.61+r*(1.06*thick[j]+round*2.36)+.79*smile*u)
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


 const hair=node(head,name+' / hair')
 function scalp(a,v,h=0){
  const c=cos(a),sn=sin(a)
  const edge=(viv?52:65)+2.47*sin(7*a)+.72*sin(34*a)-126*ramp(c,.707,-.45)+5*bell(c,.66,.17)-21*ramp(c,-.18,-.96)
  const y=mix(edge,123.96,v),x=sn*cross(y,1),r=4.27+7.5*sin(.94*PI*v)+h
  const z=c>=0?faceZ(x,y):mix(cross(y,3),cross(y,4),-c)
  const t=1-v**5
  return [x+sn*r*t,y+r*(.073+v),z+c*r*t]
 }

 const base=viv?0x21191b:0x35313a,ash=viv?0x947872:0xb6b9ae
 sheet(hair,wool,64,20,(u,v)=>{
  const a=(u-.5)*tau,grey=abs(sin(a))*max(0,1-v*1.32)
  return [...scalp(a,v),hue(base,ash,(viv?.047:.27)*random()*grey),.72+random()*.29]
 })
 if(viv){
  // Copper thread woven into the plaits. The bun sits off the nape
  // so the wisps at the temple stay clear of her earrings.
  bulb(hair,wool,base,13,93,-84,71,65,65,-.18,28,15)
  for(let k=-15;k<=15;k++){
   const a=.196*k
   for(const s of S){
    const pts=trail(23,t=>{
     const d=t*42+s*PI*.5
     return scalp(a+.038*cos(d)+.14*t,t*.997,3.71+2.8*sin(d))
    })
    seam(hair,wool,k===-6&&s===1?0xaf7743:hue(base,0x4d3530,random()*.5),pts,4.48,23,4)
   }
   const m=a*.45
   seam(hair,wool,hue(base,0x55443e,.27*random()),trail(21,t=>{
    const theta=5.7*t
    return [13+72*sin(m)+2*sin(t*50),93+65*cos(m)*sin(theta),-84+67*cos(m)*cos(theta)]
   }),4.5,23,5)
  }
  for(const s of S){
   bulb(head,metal,brass,78*s,-22,12,4.5,4.5,4.5)
   seam(head,metal,0xe8b575,trail(27,t=>[s*(78+10*sin(t*tau)),-36+14*cos(t*tau),12+7*sin(t*tau)]),1.35,27,6)
   bulb(head,wet,0x30abac,78*s,-51,12,3.6,5.4,3.3)
  }
 }else{
  // Follow Coach 04's slate curls, greying temples and thin half rims.
  for(let i=0;i<(walker?56:89);i++){
   const a=i*2.39996,v=random()*.93
   const silver=min(1,max(0,abs(sin(a))-.5)*2.34)*(1-v)
   const c=hue(base,ash,silver*(.19+.46*random()))
   const p=scalp(a,v,3)
   bulb(hair,wool,c,...p,10+random()*6,13,15,random()-.5,10,6)
   for(let k=-1;k<=(walker?-1:1);k+=2){
    const points=trail(10,t=>[p[0]+10*sin(5*t+k*.23)+k*2,p[1]+11*cos(5*t)+3.1*k,p[2]+11-3*cos(5*t)])
    seam(hair,wool,hue(c,ash,random()**4*.31),points,1.94,9,4)
   }
  }
  for(let i=0;i<9;i++){
   const x=-59+13*i,y=73+12*sin(i*.4),z=faceZ(x,y)+9
   for(let k=0;k<6;k++)seam(hair,wool,hue(base,ash,random()**3*.23),
    trail(14,t=>[x+14*cos(t*5.3)+17*t,y+13*sin(t*5.3)+1.73*k,z+sin(PI*t)*12+.7*k]),2.4,14,5)
  }
 const frames=node(head,'Graham / half frames',0,-2.96,102)
 const steel=0xaba999,tin=0xd3e0dd,black=0x202025
 const glass=mat(.119)
 glass.transparent=true;glass.opacity=.085;glass.side=T.DoubleSide;glass.depthWrite=false
 const oval=x=>Math.sign(x)*pow(abs(x),.78)
 for(const s of S){
  function rim(t){
   const u=oval(cos(t*tau)),v=oval(sin(t*tau))
   return [s*(32.56+26.3*u),1.4+17.3*v+1.27*u-2.2*max(0,v)*u*u,-5.8*u-.72*u*u-1.8*v]
  }
  seam(frames,metal,steel,trail(40,rim),1.28,40,6)
  seam(frames,metal,tin,trail(16,t=>rim(t*.406+.054)),.63,18,5)
  sheet(frames,glass,36,4,(u,v)=>{
   const [x,y,z]=rim(u)
   return [mix(s*32.56,x,v),mix(1.4,y,v),z*v-.94+3*(1-v*v),0xcde2d4]
  },'',s>0)
  solid(frames,metal,steel,s*60,4.9,-7,7.83,4.13,4.45)
  bulb(frames,metal,tin,s*61.7,4.9,-4.79,1.04,1.04,.63,0,7,4)
  seam(frames,metal,steel,[[s*63,4,-6],[s*68,5,-24],[s*76,12,-70],[s*79,16,-105]],1.86,17,5)
  seam(frames,linen,black,[[s*77,13,-77],[s*80,17,-104],[s*80,14,-119],[s*76,-4,-134]],2.68,13)
  seam(frames,metal,tin,[[s*8,3,5],[s*12,-1,2],[s*12,-5,-4]],.82,8)
  bulb(frames,wet,0x957a6c,s*11.91,-7.7,-6,2.28,6.48,3.7,s*.28,8,5)
 }
 seam(frames,metal,steel,[[-9,7,5],[-6,8.92,6],[0,10.16,8],[6,8.92,6],[9,7,5]],1.45,14,6)

 }
 return function expression(t,blink,h,v,brow,smile,mouth){
  const open=sat(mouth?.open||0)*(1-sat(mouth?.close||0))
  say(open,sat(mouth?.round||0),sat(mouth?.wide||0),smile,.28*sin(t*3)*open)
  eyesRig[0](h,v,blink,brow)
  eyesRig[1](h,v,blink,brow*.81+.06)
  creases.position.y=smile*.89
 }
 }
 // Small monospaced sorts. The ribbon weakens over a line and leaves the
 // occasional pinhole in an impression. The reverse is separate paper.
 function cue(holder){
  const core=node(holder,'Crown / cue')
  const paper=node(core,'Curl',111,0,8)
  const glyph={
   A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
   E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
   I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
   M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',
   Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
   U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
   Y:'11110a04040404',Z:'1f01020408101f','3':'1e01010601011e','.':'00000000000c0c',
   '/':'01020204080810'
  }
  const w=768,h=356,texels=new Uint8Array(w*h*4)
  const ink=(x,y,c,val)=>{
   const j=(x+(h-1-y)*w)*4
   texels.set([c>>16,(c>>8)&255,c&255,255].map((v,i)=>i===3?v:min(255,v*val)),j)
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)ink(x,y,0xffeac3,.89+.13*random()-.12*bell(x,372,5)-.13*bell(y,22,23))
  function type(text,y,d,color=0x24232c){
   let x=58+Math.floor((w-(text.length*7-2)*d)/2)
   for(const char of text){
    const shape=glyph[char],r=y+Math.floor(random()*3)-1
    if(shape)for(let j=0;j<7*d;j++)for(let i=0;i<5*d;i++){
     if(parseInt(shape.slice(2*(j/d|0),2*(j/d|0)+2),16)&(16>>(i/d|0)))
      ink(x+i,r+j,color,random()<.025?4.4:.72+.76*random())
    }
    x+=7*d
   }
  }
  type('WAIT FOR BELL',47,6);type('I CAME TO GET YOU.',140,5)
  type('TAKE  3  /  CROWN',262,4,0x8b3024)
  for(let x=174;x<702;x++)ink(x,222,0x8b3024,.86+random()*.48)
  const map=keep(new T.DataTexture(texels,w,h))
  map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  const front=keep(new T.MeshStandardMaterial({map,roughness:.88,emissive:0x533923,emissiveMap:map,emissiveIntensity:.28}))
  const back=keep(new T.MeshStandardMaterial({color:0xead8bc,roughness:.95,side:T.BackSide}))
  const g=keep(new T.PlaneGeometry(210,94,38,9)),a=g.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),y=a.getY(i),e=x/105
   a.setXYZ(i,x,y+3*e*e+.9*sin(x*.12),11*e+12*e**6+3.4*sin(3*e)+1.2*cos(.12*y)-2.7*bell(x,-5,7))
  }
  g.computeVertexNormals()
  const sheet=new T.Mesh(g,front),blank=new T.Mesh(g,back)
  sheet.name='Prompt side';blank.name='Blank reverse';paper.add(sheet,blank)
  return core
 }
 function switch61(holder){
  const pendant=node(holder,'Amber release')
  solid(pendant,metal,coal,0,0,0,68,96,26)
  solid(pendant,metal,brass,0,0,14,64,91,4)
  solid(pendant,metal,0x343a41,0,0,17,59,87,5)
  for(const s of S){
   solid(pendant,wet,0x11191b,s*34,2,-4,6,71,24)
   for(let i=-4;i<=4;i++)solid(pendant,linen,0x41454b,s*36,i*7,-4,3,3,22)
   for(const j of S){
    bulb(pendant,metal,0x9c9d98,s*24,37*j,20,3,3,1.5,0,7,4)
    solid(pendant,linen,coal,s*24,37*j,21.6,3.4,.71,.3,0,0,.78*s)
   }
  }
  const lamp=mat(.25,.17)
  lamp.emissive.setHex(0xee5f04);lamp.emissiveIntensity=.59
  circle(pendant,metal,0xadaaa1,0,6,20,20,3,32)
  circle(pendant,linen,coal,0,6,20,17,2.7,26)
  bulb(pendant,lamp,0xffa01f,0,6,22,16,16,8,0,24,12)
  seam(pendant,linen,0x4d301a,[[-8,5,29],[0,14,30],[8,5,29]],1.5,8,5)
  solid(pendant,linen,0x4d301a,0,3,30,2.6,14,1.4)
  for(let i=-3;i<4;i++)solid(pendant,metal,i===0?thread:0xac6c24,i*5,-25,20,2.64,9,1.8,0,0,-.35)
  seam(pendant,linen,0x15191d,[[0,-45,-1],[0,-104,-4],[33,-132,-72],[80,-81,-141],[72,-45,-105]],5.8,23,8)
  for(let i=0;i<6;i++)bulb(pendant,metal,i===0?brass:coal,0,-49-i*4,-1,9,3,9)
  const links=node(pendant,'Bell chain')
  for(let i=0;i<12;i++){
   const k=i%2?.82:.22
   seam(links,metal,i%3?0xd7a65a:0x986426,trail(14,t=>[4*sin(t*tau)*cos(k),-70-9*i+6.2*cos(t*tau),8+4*sin(t*tau)*sin(k)]),1.1,14,4)
  }
  return pendant
 }
 function kitchen(group){
  const soup=node(group,'Vivian / supper')
  const shell=mat(.41),seal=0xabe1e6
  shell.transparent=true;shell.opacity=.21;shell.depthWrite=false
  spindle(soup,shell,0xc0ede6,[[-76,1,1],[-73,115,115],[-65,121,121],[58,134,134],[62,131,131]],0,40)
  spindle(soup,wet,0xb35124,[[-70,113,113],[-66,117,117],[-42,119,119],[31,126,126],[40,125,125],[41,1,1]],0,42)
  for(let i=0;i<78;i++){
   const a=tau*random(),h=random()*85-52,r=114+.088*h
   bulb(soup,wet,[0xce7e35,0x783621,0x9f461c,0xb69d48,0xa84111][i%5],r*sin(a),h,r*cos(a),8+7*random(),5+7*random(),8,a,6,4)
  }
  spindle(soup,wet,seal,[[-75,1,1],[-74,121,121],[-68,123,123],[-65,121,121]],0,40)
  const hinge=node(soup,'Vent',0,62,-123)
  const lid=node(hinge,'Lid',0,-62,123)
  spindle(lid,wet,0xddd8b6,[[55,131,131],[57,143,143],[63,143,143],[65,137,137],[69,140,140],[77,139,139],[81,135,135],[81,128,128],[77,121,121],[77,1,1]],0,48)
  spindle(lid,wet,0xc9c1a7,[[57,1,1],[57,123,123],[55,131,131]],0,48)
  spindle(lid,wet,0x9e492b,[[62,142,142],[65,142,142]],0,48)
  for(let j=0;j<3;j++){
   const r=104-17*j
   seam(lid,wet,0xb2ac91,trail(39,t=>[r*cos(t*tau),77,r*sin(t*tau)]),1.4,39,4)
  }
  // A missing latch has been replaced with tape folded back on itself.
  solid(lid,wet,0xbcb699,0,52,137,54,26,12)
  solid(lid,wet,0xb65b2c,0,49,144,27,8,4)
  for(const s of S)solid(lid,wet,0xfce5b7,s*25,49,143,3,22,3)
  for(let j=-2;j<=2;j++)solid(lid,wet,0xb0b29b,101+j*8,79,3,7,4,91,.035,.07,0)
  if(!walker){
   // Potatoes break the surface. The ladle is visible only for the taste.
   for(let i=0;i<25;i++){
    const a=tau*random(),r=96*random()
    bulb(soup,wet,[0xedbd70,0xb25c1f,0xb65223,0xd08f36][i%4],r*sin(a),35+random()*7,r*cos(a),12+7*random(),12,15,a,8,5)
   }
   seam(soup,wet,seal,trail(42,t=>[133*cos(t*tau),55,133*sin(t*tau)]),4.5,42,6)
   const spoon=node(soup,'Bay spoon',12,95,55)
   bulb(spoon,metal,0xa4b6b3,0,0,0,43,10,32,0,18,10)
   seam(spoon,metal,0xced7cc,[[32,0,0],[71,11,43],[126,26,84],[221,58,131]],5.5,18,6)
   seam(spoon,wet,0x653526,[[187,47,114],[221,58,131],[344,98,192]],11,13,8)
   for(let i=0;i<3;i++){
    const leaf=node(spoon,'Bay leaf',i*7-10,10+i*3,0)
    leaf.rotation.y=i*1.21
    bulb(leaf,wet,0x697c34,0,0,0,30,4,10,0,10,6)
    seam(leaf,linen,0x989555,[[-27,1,0],[0,4,0],[29,1,0]],1,8)
   }
   const vapour=node(soup,'Vapour')
   const haze=mat(1)
   haze.transparent=true;haze.opacity=.069;haze.depthWrite=false;haze.side=T.DoubleSide
   for(let k=0;k<7;k++)sheet(vapour,haze,3,16,(u,v)=>[
    52+31*sin(4.1*k)+sin(9*v+1.36*k)*(11+14*v)+26*(u-.5)*sin(PI*v),
    48+v*(92+13*k),74+21*cos(v*6+k),0xc1d4d9])
  }
  return soup
 }
 function holdall(rig){
  const pack=node(rig,'Jo / work shoes')
  spindle(pack,wool,0x3e4c4b,[[-149,1,1],[-145,169,71],[-119,199,88],[24,189,91],[45,177,64],[62,164,12],[64,1,1]],.038,28)
  seam(pack,metal,brass,[[-161,61,0],[-60,65,0],[161,61,0]],2.6,12)
  for(const s of S){
   seam(pack,wet,0x613b2b,[[s*118,-142,47],[s*111,-41,78],[s*107,31,72],[s*89,107,2],[s*12,113,5]],10,16,6)
   seam(pack,wet,0x613b2b,[[s*118,-142,-47],[s*111,-41,-78],[s*107,31,-72],[s*89,107,2]],9,14,6)
   bulb(pack,metal,brass,s*108,16,76,8,8,5)
  }
  solid(pack,wet,0x846443,0,-23,91,111,57,9)
  solid(pack,linen,0xdec999,0,-23,96,94,48,5)
  for(let j=0;j<5;j++)solid(pack,linen,0x766251,0,-7-j*7,99,61-j*6,2,2)
  return pack
 }
 function tailor(rig,chest,viv,brown){
  const fabric=viv?0xf39122:navy,edge=viv?0x8b3d19:0x11182b,trim=viv?0xffbf55:0x394558
  spindle(chest,wool,fabric,[[-85,5,5],[-76,154,128],[-29,188,146],[67,194,141],[98,182,136],[112,195,143],[142,173,128],[231,171,132],[332,191,136,6],[441,216,128],[490,222,112],[525,175,95],[564,68,75],[565,1,1]],.033,48)
  if(walker){
   spindle(rig,wool,0x242734,[[-116,23,33],[-95,161,102],[-54,188,119],[13,183,128],[42,1,1]],0,24)
   spindle(chest,wool,edge,[[-48,196,156],[-42,202,157],[-26,202,158],[-21,199,155]],.018,36)
   spindle(chest,wool,fabric,[[-25,201,156],[7,204,155],[45,202,152],[76,192,143]],.021,40)
   if(!viv)for(const s of S){
    solid(chest,wool,0x0d1620,135*s,102,119,118,123,33,0,s*.41)
    solid(chest,wool,trim,135*s,143,126,118,23,36,0,s*.41,-s*.17)
    if(s<0)solid(chest,linen,0xe1cdac,108*s,156,136,54,47,4,0,s*.42,.21)
   }
  }
  spindle(chest,skin,brown,[[484,61,61],[551,58,56],[590,56,54,11],[642,61,60,16]],0,28)
  spindle(chest,wool,viv?0x223945:0x4b4547,[[279,2,2,130],[341,64,20,129],[462,108,44,93],[526,119,82,33],[547,93,87,14],[568,81,79,6],[583,76,73,6],[585,58,55,6]],0,34)
  for(let j=0;j<14;j++){
   const a=(j-6.5)*.161
   seam(chest,wool,viv?0x344e57:0x60575a,[[66*sin(a),347,130+20*cos(a)],[104*sin(a),458,95+44*cos(a)],[98*sin(a),518,43+78*cos(a)],[78*sin(a),567,7+80*cos(a)],[76*sin(a),583,6+73*cos(a)]],2,9,4)
  }
  for(const s of S){
   // Faced storm collar with the turned edge running down the lapel.
   const lapel=[[s*89,582,40],[s*150,523,85],[s*115,454,131],[s*136,436,122],[s*14,293,153],[s*53,495,144]]
   const a=make(chest,wool),off=a.X.length/3
   for(const [x,y,z] of lapel)emit(a,x,y,z,trim)
   for(const [i,j,k] of [[0,1,5],[1,2,5],[5,2,4],[2,3,4]])a.I.push(off+i,off+(s>0?k:j),off+(s>0?j:k))
   seam(chest,wool,edge,lapel.slice(0,5),4.4,16)
   seam(chest,wool,trim,[[s*89,582,40],[s*53,495,144],[s*14,293,153],[s*11,114,142]],5.4,16)
   for(let i=0;i<8;i++){
    const y=153+29*i
    bulb(chest,metal,brass,s*7,y,148,4,3.8,2,0,6,4)
   }
   solid(chest,wool,edge,s*124,317,114,102,91,23,.04,s*.34)
   solid(chest,wool,fabric,s*124,317,120,94,84,24,.04,s*.34)
   solid(chest,wool,trim,s*123,351,123,106,28,26,.04,s*.34)
   bulb(chest,metal,brass,s*122,350,137,8,8,4)
   if(viv)for(let i=0;i<2;i++)solid(chest,linen,i?0xc7c8ba:0x764225,s*164,421,97+i*3,88-i*5,30-i*11,19,0,s*.52,.04*s)
   else for(let i=0;i<2;i++){
    const x=s*82,y=409-i*165,z=i?129:141
    bulb(chest,metal,0x837359,x,y,z,16,16,6)
    bulb(chest,wet,coal,x,y,z+3,13,13,5)
    for(const v of S)seam(chest,linen,0x9f9274,[[x-6,y+v*6,z+8],[x+6,y-v*6,z+8]],1.24,2)
   }
   const leg=node(rig,'Pressed wool',s*(walker?98:115),0,0)
   const thigh=node(leg,'Seat crease')
   thigh.rotation.x=PI/2
   spindle(thigh,wool,0x292c38,[[-88,2,2],[-48,92,103],[36,106,110],[219,95,90],[301,84,87],[328,89,84],[365,78,75],[415,47,43],[437,1,1]],.034,24)
   const knee=node(leg,'Knee')
   const shin=node(knee,'Gaiter',0,0,walker?-368:0)
   spindle(shin,wool,0x252a33,[[-516,62,63,343],[-493,76,74,342],[-457,68,71,344],[-443,83,77,345],[-422,70,63,346],[-231,76,77,360],[-157,81,79,368],[-123,71,74,372],[-106,82,82,374],[-73,75,77,377],[13,75,77,371],[53,50,58,364],[72,1,1,359]],.036,24)
   const shoe=node(leg,'Boot',0,-624,354)
   shoe.rotation.y=.16*s
   spindle(shoe,wet,0x1c1819,[[3,2,2],[4,67,146,55],[32,68,147,55],[41,66,143,55],[70,63,136,51],[89,55,94,15],[123,57,65],[163,59,64],[164,1,1]],.007,24)
   spindle(shoe,linen,0x080b11,[[-2,2,2,55],[0,69,148,55],[27,70,148,55]],0,24)
   for(let k=0;k<5;k++)seam(shoe,linen,0x67554a,[[-34,107-5*k,61+k*14],[0,119-7*k,66+14*k],[34,107-5*k,61+k*14]],2.7,5)
  }
 }
 function arm(rig,s,viv,hand,withSwitch=false){
  const color=viv?0xf19923:navy,edge=viv?0xcd651a:0x273650
  const upper=node(rig,'Shoulder'),lower=node(rig,'Forearm')
  spindle(upper,wool,color,[[-54,4,6],[-39,54,47],[4,81,86],[47,83,89],[88,79,86],[138,76,83],[233,65,67],[241,79,73],[265,61,64],[288,70,71],[312,62,61],[342,36,38],[354,1,1]],.047,22)
  spindle(lower,wool,color,[[-24,25,27],[7,65,66],[47,70,69],[58,68,62],[84,76,68],[111,66,66],[186,60,59],[197,65,66],[223,56,55],[266,51,49]],.04,20)
  spindle(lower,wool,edge,[[213,61,61],[223,63,63],[249,62,62],[262,60,61],[269,51,50],[271,39,39]],.023,22)
  if(viv){
   spindle(lower,linen,0xddd6b6,[[164,65,65],[189,64,64]],.019,22)
   spindle(upper,linen,0xcccdbb,[[84,84,88],[116,82,88]],.026,22)
  }
  const glove=viv?0x216da6:0xb87c59,m=viv?wet:skin
  const palm=node(hand,viv?'Blue glove':'Palm')
  bulb(palm,m,glove,0,-11,-12,38,52,27,.24*s,20,12)
  bulb(palm,m,glove,s*19,-37,-36,44,51,39,-.58*s,19,12)
  for(let j=0;j<4;j++){
   const y=14-18*j
   const z=viv?8:-25
   seam(palm,m,glove,[[19*s,y,-16],[-12*s,y+2,-8],[-36*s,y+1,z],[-s*(j===3?51:63),y-2,z+4]],8.24,9,6)
   bulb(palm,m,glove,-s*(j===3?51:63),y-2,z+4,8.3,8,8)
  }
  const thumb=node(palm,'Thumb',s*11,8,5)
  bulb(thumb,m,glove,0,1,1,18,24,13,-.12*s,14,10)
  seam(thumb,m,glove,[[0,0,0],[-s*14,11,17],[-s*34,20,24],[-s*56,19,25]],11,13,10)
  for(let j=0;j<2;j++){
   seam(thumb,m,viv?0x205681:0x894b35,[[-s*(28+j*3),16,34],[-s*(27+j*3),20,34.8],[-s*(27+j*3),23,34.6]],.37,4,4)
  }
  bulb(thumb,m,glove,-s*56,19,25,13,10,11)
  if(!viv)bulb(thumb,skin,0xd99879,-s*57,19,34,8,6,2,.11*s)
  const up=new V(0,1,0),direction=new V(),elbow=new V(),shoulder=new V(),wrist=new V()
  function place(o,start,end,length){
   o.position.copy(start);direction.subVectors(end,start)
   o.scale.y=direction.length()/length
   o.quaternion.setFromUnitVectors(up,direction.normalize())
  }
  return function pose(t,cover,breath){
   const p=hand.position
   shoulder.set(212*s,466+breath,3)
   wrist.set(p.x+s*26,p.y-38,p.z-46)
   elbow.set(s*(264+7*sin(t*1.17)),185+.17*(p.y-268),97+.19*(p.z-371))
   place(upper,shoulder,elbow,302)
   place(lower,elbow,wrist,266)
   if(withSwitch)thumb.rotation.z=mix(-.75,.21,cover)
  }
 }
 function passenger(viv){
  const name=viv?'Vivian Reed':'Graham Mercer'
  const rig=node(root,name,viv?.895:-.895,1.25,2.69)
  rig.rotation.y=PI;rig.scale.setScalar(.001)
  const chest=node(rig,name+' / coat')
  const head=node(chest,name+' / gaze',0,viv?668:684,40)
  const base=viv?0x794734:0xb47955
  const expression=portraitOf(head,viv,name,base,viv?0x492423:0x804938,viv?0x965740:0xd29677)
  tailor(rig,chest,viv,base)
  const left=node(rig,'Left grasp'),right=node(rig,'Right grasp')
  const arm1=arm(rig,-1,viv,left),arm2=arm(rig,1,viv,right,!viv)
  const slip=viv?null:cue(left),button=viv?null:switch61(right),tub=viv?kitchen(rig):null
  const vent=tub?.getObjectByName('Vent'),spoon=tub?.getObjectByName('Bay spoon')
  const steam=tub?.getObjectByName('Vapour'),links=button?.getObjectByName('Bell chain')
  const bag=walker&&viv?holdall(rig):null
  const props=viv?{stew:tub}:{slip,pendant:button}
  const angles={cover:0,turn:0,gaze:0,read:0,offer:0,smile:0,brow:0,withdraw:0}
  const drift=viv?2.1:.1,who=viv?95:94,id=viv?'vivian':'graham'
  function pose(t,line,visitor,mouth,dt){
   rig.visible=visitor!==id
   if(!rig.visible)return
   const my=line?.actor===who,close=Object.hasOwn(props,line?.shot)
   const g=my||close?line?.gesture:'hold',e=my?line.emotion:'listen'
   const f=dt>0?1-exp(-min(dt,.33)*10):1
   const approach=(k,end)=>angles[k]+=f*(end-angles[k])
   const reading=approach('read',g==='read'||g==='turn'||g==='fold'?1:0)
   const offer=approach('offer',g==='offer'||g==='release'?1:0)
   const retreat=approach('withdraw',g==='withdraw'?1:0)
   const cover=approach('cover',g==='cover'?1:0)
   const turn=approach('turn',g==='turn'?1:0)
   const smile=approach('smile',e==='warm'||e==='relieved'?.61:e==='hurt'||e==='angry'?-.36:0)
   const brow=approach('brow',e==='guarded'||e==='angry'?-.47:e==='hurt'||e==='worried'?.51:e==='warm'?.26:0)
   const look=approach('gaze',walker?.025:!my&&line?.actor===(viv?94:95)?.78:.27)
   const b=t+drift,breath=3.7*sin(b*1.73),h=(viv?1:-1)*look
   chest.position.y=breath
   chest.rotation.x=.018+.031*offer+.026*reading-.042*retreat+.004*sin(b)
   head.rotation.set(-.06+.032*sin(b*1.16)+.31*reading+.093*cover+(g==='nod'?.09*sin(b*5.4):0),
    h+.023*sin(b*.9),-.025+.029*sin(b*.91)+brow*.087,'YXZ')
   const phase=(t+drift)%4.37
   const blink=1-.995*bell(phase,1.36,.073)-.94*bell(phase,3.93,.095)
   expression(b,blink*(.833+.055*brow),h*.58+.064*sin(t*3.5),.56-reading, brow,smile,my?mouth:null)
   if(viv){
    const taste=close&&line?.text?.includes('bay leaves')
    const hot=close&&line?.text?.includes('steam')
    if(spoon){
     vent.rotation.x=taste?-1.26:hot?-.166:0
     spoon.visible=!!taste
     spoon.position.y=101+12*sin(t*2.8)
     steam.visible=!!(taste||hot)
     steam.position.x=sin(t*2.4)*8
     steam.scale.y=.93+.23*cos(t*2.33)
    }
    tub.rotation.z=.1*sin(PI*turn)
    tub.position.set(0,201+breath+85*offer,354+56*offer-28*retreat)
    for(const [o,s] of [[left,-1],[right,1]])o.position.set(s*138,tub.position.y-4,tub.position.z+49)
    if(bag){
     bag.visible=line?.carry==='stew'
     tub.visible=!bag.visible
     bag.position.set(0,89+breath,291)
     if(bag.visible)for(const [o,s] of [[left,-1],[right,1]])o.position.set(s*63,194+breath,301)
    }
   }else{
    links.rotation.y=.46*sin(t*3)
    links.rotation.z=.075*sin(t*1.7)
    left.position.set(-166,267+breath+68*reading+39*offer,392+48*offer-41*retreat)
    right.position.set(165,273+breath+19*cover+20*offer,377+62*offer-38*retreat)
    slip.rotation.set(-.21+PI*turn, .043*sin(b),.019-.063*reading)
    button.position.set(-37,18,5)
    button.rotation.x=-.16
    if(walker){
     left.visible=right.visible=false
     left.position.set(-118,125+breath,119)
     right.position.set(118,125+breath,119)
    }
   }
   arm1(b,cover,breath);arm2(b,cover,breath)
  }
  return {rig,pose,props}
 }
 const actors=walker?[passenger(walker==='vivian')]:[passenger(false),passenger(true)]
 for(const a of parts.values())finish(a)
 parts.clear()
 let ended=false
 function step(t=0,line=null,visitor=null,mouth=null,dt=0){
  if(ended)return
  for(const a of actors)a.pose(t,line,visitor,mouth,dt)
 }
 function view(shot,aspect=1.6){
  if(walker)return null
  const viv=shot==='vivian'||shot==='stew',a=actors[+viv]
  if(!a.rig.visible)return null
  const lens=(cam,aim,fov)=>[...cam,...aim,fov]
  if(shot==='graham'||shot==='vivian'){
   const s=viv?1:-1
   return lens([s*.665,1.997,1.55],[s*.888,1.815-(aspect<.9?.084:0),2.569],
    max(36,2*atan2(.226,max(aspect,.36))*180/PI))
  }
  if(!Object.hasOwn(a.props,shot))return null
  const prop=a.props[shot],soup=shot==='stew',paper=shot==='slip'
  const pivot=soup?{x:0,y:0,z:0}:prop.parent.position
  const x=a.rig.position.x-.001*(pivot.x+prop.position.x+(paper?111:0)),y=1.25+.001*(pivot.y+prop.position.y)
  const z=2.69-.001*(pivot.z+prop.position.z)
  const size=soup?.255:paper?.134:.094
  const half=size*max(1,.95/max(.38,aspect))
  return lens([x-.038,y+(soup?.352:.093),z-(soup?.59:.395)],[x,y-half*.215,z],
   2*atan2(half,soup?.695:.413)*180/PI)
 }
 function dispose(){
  if(ended)return
  ended=true;root.visible=false;root.removeFromParent();root.clear()
  for(const item of pool)item.dispose()
  pool.clear()
 }
 step()
 return {root,step,view,dispose}
}
