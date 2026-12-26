import * as T from 'three'

// Four at Last Lock. Seated rigs use millimetres along the local +Z axis.
// The parent coach carries the entire group in metres. The facial sampler
// adapts passengers61.js so the Nightjar guests retain their features.
// Bake trim, fabric, hair and skin into batches around each moving pivot.
export function makeGuests63(){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=613119
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.558),wool=mat(.77),linen=wool,metal=mat(.34,.49),wet=skin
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
 function bulb(p,m,c,x,y,z,a,b,d,angle=0,n=9,k=6){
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



 const root=node(null,'Four / passengers')
 const tweed=new Uint8Array(96*96*4)
 for(let i=0;i<96*96;i++){
  const n=(i%96+(i/96|0))%4===0?210:222+33*random()
  tweed.set([n,n,n,255],i*4)
 }
 wool.map=keep(new T.DataTexture(tweed,96,96))
 wool.map.wrapS=wool.map.wrapT=T.RepeatWrapping
 wool.map.magFilter=T.LinearFilter;wool.map.generateMipmaps=true;wool.map.minFilter=T.LinearMipmapLinearFilter;wool.map.needsUpdate=true
 const brass=0xb79050,thread=0xe4c598,navy=0x1c2a40,coal=0x131920
 function portraitOf(head,person){
 const {name,brown,mahogany,high}=person
 const graham=person.id==='graham',lena=person.id==='lena',jo=person.id==='jo',viv=!graham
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
  // The jaw, nose and bridge differ even in silhouette.
  if(jo)return b+6.9*bell(a,44,17)*bell(y,-20,17)-5.3*bell(a,30,16)*bell(y,1,10)+
   4.8*bell(a,26,14)*bell(y,16,9)+8*bell(x,0,9)*bell(y,-6,21)+22*bell(w,0,11)*bell(y,-31,11)+
   10*bell(abs(w),13.9,6.8)*bell(y,-37,6.2)+6*bell(a,12,19)*bell(y,-60,12)+3*bell(x,0,20)*bell(y,-93,8)
  if(lena)return b+10.1*bell(a,38,21)*bell(y,-26,21)-6.4*bell(a,31,18)*bell(y,0,10)+
   3.81*bell(a,22,20)*bell(y,16,9)+5.3*bell(x,0,13)*bell(y,-12,24)+
   19.8*bell(w,0,15)*bell(y,-31,11.6)+13*bell(abs(w),18,8.3)*bell(y,-37,9)+
   8.4*bell(a,12,19)*bell(y,-60,14)+3.1*bell(x,0,19)*bell(y,-94,15)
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

 const F=54,Ht=48,skinUv=[]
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
  for(let j=0;j<8;j++){
   const x=s*(8+random()*48),y=-13-random()*26,r=.16+random()**2*.81
   bulb(head,skin,hue(0x321a16,brown,random()*.59),x,y,faceZ(x,y)+.17,r,r*.83,.26,.21,6,3)
  }
  const beard=make(head,wool)
  for(let j=0;j<(viv?0:134);j++){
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
 if(!lena)stroke(creases,0x603726,trail(25,faceLine),.31,.09)
 if(!lena)stroke(creases,0x70412f,trail(24,t=>{const [x,y]=faceLine(t*.73+.13);return [x,y+7.31]}),.34,.08)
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
  for(let i=0;i<48;i+=8){
   const [x,y,z]=hair[i>>1],h=random()*3.59-1.74
   seam(brow,wool,i%8?0x251a17:0x553c31,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=23,k=6,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],name+' / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=jo?[0x281817,0x68352a,0x925a45,0xb96b4f,0xbb8060,0xbe8c6f,0xb78262]:viv?[0x160e14,0x251214,0x482025,0x603531,0x4b2521,0x74433a,0x784634]:[0x170f12,0x25171a,0x603532,0x875041,0x5d332c,0x895348,0x93553d]
  const lower=jo?[0x57372e,0x9e5e4b,0xbe7f5c,0xc58365,0xc58365,0xc98468,0xb87c62]:viv?[0x5e342c,0x493131,0x875945,0x784335,0x603931,0x774e33,0x764732]:[0x5e3328,0x6b4037,0xad7256,0x995a46,0x82513d,0x95573b,0x955a46]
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
 if(jo)lipColors.splice(0,20,brown,brown,0xb8725e,0xc27462,0xe89180,0xb96761,0x9e5553,0x663d3d,0x311519,0x34181b,0x3d2923,0x8c6554,0xe8e0cf,0x753839,0x914743,0x984443,0xad6356,0xbc7a61,brown,brown)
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
  const edge=(lena?69:viv?52:65)+2.47*sin(7*a)+.72*sin(34*a)-126*ramp(c,.707,-.45)+5*bell(c,.66,.17)-21*ramp(c,-.18,-.96)
  const y=mix(edge,123.96,v),x=sn*cross(y,1),r=4.27+7.5*sin(.94*PI*v)+h
  const z=c>=0?faceZ(x,y):mix(cross(y,3),cross(y,4),-c)
  const t=1-v**5
  return [x+sn*r*t,y+r*(.073+v),z+c*r*t]
 }

 const base=lena?0x140f14:jo?0x412b24:viv?0x21191b:0x68666a,ash=viv?0x947872:0xb6b9ae
 sheet(hair,wool,45,13,(u,v)=>{
  const a=(u-.5)*tau,grey=abs(sin(a))*max(0,1-v*1.32)
  return [...scalp(a,v),hue(base,ash,(viv?.047:.27)*random()*grey),.72+random()*.29]
 })
 if(jo){
  // Cropped russet curls tucked under a waterproof service cap.
  for(let j=0;j<28;j++){
   const a=1+4.25*j/28
   bulb(hair,wool,hue(base,0x9f5939,random()*.55),...scalp(a,.14*random()),13,21+8*random(),15,-.14,8,5)
  }
  spindle(hair,wool,0x172937,[[58,71,78,-8],[59,83,104,-8],[79,86,109,-6],[94,103,121,-1],[111,99,119,4],[133,65,76,-5],[141,1,1]],.018)
  spindle(hair,linen,0x456071,[[63,84,107,-8],[71,85,109,-8]])
  bulb(hair,wet,0x0c1821,0,59,97,78,6,54,0,22)
  seam(hair,metal,brass,trail(22,u=>[78*cos(u*PI),59-2.4*sin(u*PI),97+54*sin(u*PI)]),1.7,22)
  bulb(hair,metal,brass,0,91,118,14,12,5)
  solid(hair,linen,navy,0,91,123,14,5,2)
  seam(head,metal,coal,[[-86,-1,-5],[-95,-37,12],[-87,-64,57],[-44,-68,102]],2.3,16)
  bulb(head,wet,coal,-45,-68,102,12,6,7)
 }else if(lena){
  // Each plait starts on the scalp. Twist into a short gathered tail.
  for(let j=-10;j<=10;j++){
   const az=j*.286
   seam(hair,wool,hue(base,0x704537,.27*random()),trail(20,t=>
     scalp(az+.09*sin(t*PI),.982*t,3+1.61*sin(t*42))),4.37,21,5)
  }
  for(let j=0;j<7;j++){
   const d=tau*j/7
   for(let sign of S)seam(hair,wool,hue(base,0x735041,.19+.15*random()),trail(29,t=>{
    const x=49*cos(d)*(1-.16*t),z=16*sin(d),v=46*t+d
    return [x+11*t+sign*4*cos(v),83-194*t,-99-42*sin(t*2.98)+z+sign*4*sin(v)]
   }),5.2,22,4)
   if(j%3===0)bulb(hair,metal,brass,41*cos(d)+10,-111,-106+16*sin(d),7,9,7,0,8,5)
  }
  // Copper tips on three braids resting clear of the cheek.
  for(let j=0;j<3;j++){
   for(let sign of S)seam(hair,wool,j===1?0x2e1d1c:0x21191b,trail(23,t=>{
    const a=t*42+sign*PI/2
    return [-66-12*sin(t*PI)-5*j+3.3*cos(a),48-172*t+9*j,-5+j*17+18*t+3.8*sin(a)]
   }),4.3,22,4)
   bulb(hair,metal,brass,-66-5*j,-124+9*j,13+j*17,7,9,7)
  }
  for(let s of S)seam(head,metal,thread,trail(18,t=>[s*(78+8*sin(t*tau)),-37+13*cos(t*tau),10+3*sin(t*tau)]),1.7,18,4)
 }else if(viv){
  // Copper thread woven into the plaits. The bun sits off the nape
  // so the wisps at the temple stay clear of her earrings.
  bulb(hair,wool,base,13,93,-84,71,65,65,-.18,28,15)
  for(let k=-15;k<=15;k+=3){
   const a=.196*k
   for(const s of S){
    const pts=trail(23,t=>{
     const d=t*42+s*PI*.5
     return scalp(a+.038*cos(d)+.14*t,t*.997,2.71+2.0*sin(d))
    })
    seam(hair,wool,k===-6&&s===1?0xaf7743:hue(base,0x4d3530,random()*.5),pts,4.48,23,4)
   }
   const m=a*.45
   seam(hair,wool,hue(base,0x55443e,.27*random()),trail(21,t=>{
    const theta=5.7*t
    return [13+72*sin(m)+2*sin(t*50),93+65*cos(m)*sin(theta),-84+67*cos(m)*cos(theta)]
   }),4.2,15,4)
  }
  for(const s of S){
   bulb(head,metal,brass,78*s,-22,12,4.5,4.5,4.5)
   seam(head,metal,0xe8b575,trail(27,t=>[s*(78+10*sin(t*tau)),-36+14*cos(t*tau),12+7*sin(t*tau)]),1.35,27,6)
   bulb(head,wet,0x30abac,78*s,-51,12,3.6,5.4,3.3)
  }
 }else{
  // Follow Coach 04's slate curls, greying temples and thin half rims.
  for(let i=0;i<34;i++){
   const a=i*2.39996,v=random()*.93
   const silver=min(1,max(0,abs(sin(a))-.5)*2.34)*(1-v)
   const c=hue(base,ash,silver*(.19+.46*random()))
   const p=scalp(a,v,3)
   bulb(hair,wool,c,...p,13+random()*6,12,14,random()-.5,8,5)
   for(let k=-1;k<=-1;k+=2){
    const points=trail(10,t=>[p[0]+10*sin(5*t+k*.23)+k*2,p[1]+11*cos(5*t)+3.1*k,p[2]+11-3*cos(5*t)])
    seam(hair,wool,hue(c,ash,random()**4*.31),points,1.94,9,4)
   }
  }
  for(let i=0;i<9;i++){
   const x=-59+13*i,y=73+12*sin(i*.4),z=faceZ(x,y)+9
   for(let k=0;k<2;k++)seam(hair,wool,hue(base,ash,random()**3*.23),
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
 function tailor(rig,chest,person){
  const {brown,fabric,edge,trim,id}=person,viv=id==='vivian'
  spindle(chest,wool,fabric,[[-85,5,5],[-76,154,128],[-29,188,146],[67,194,141],[98,182,136],[112,195,143],[142,173,128],[231,171,132],[332,191,136,6],[441,216,128],[490,222,112],[525,175,95],[564,68,75],[565,1,1]],.033,32)

  spindle(chest,skin,brown,[[484,61,61],[551,58,56],[590,56,54,11],[642,61,60,16]],0,28)
  spindle(chest,wool,viv?0x872d32:id==='lena'?0x358083:0x4b4547,[[279,2,2,130],[341,64,20,129],[462,108,44,93],[526,119,82,33],[547,93,87,14],[568,81,79,6],[583,76,73,6],[585,58,55,6]],0,34)
  for(let j=0;j<14;j++){
   const a=(j-6.5)*.161
   seam(chest,wool,viv?0xc1523f:trim,[[66*sin(a),347,130+20*cos(a)],[104*sin(a),458,95+44*cos(a)],[98*sin(a),518,43+78*cos(a)],[78*sin(a),567,7+80*cos(a)],[76*sin(a),583,6+73*cos(a)]],2,9,4)
  }
  for(const s of S){
   // Faced storm collar with the turned edge running down the lapel.
   const lapel=[[s*89,582,40],[s*150,523,85],[s*115,454,131],[s*136,436,122],[s*14,293,153],[s*53,495,144]]
   const a=make(chest,wool),off=a.X.length/3
   for(const [x,y,z] of lapel)emit(a,x,y,z,trim)
   for(const [i,j,k] of [[0,1,5],[1,2,5],[5,2,4],[2,3,4]])a.I.push(off+i,off+(s>0?k:j),off+(s>0?j:k))
   seam(chest,wool,edge,lapel.slice(0,5),4.4,16)
   seam(chest,wool,trim,[[s*89,582,40],[s*53,495,144],[s*14,293,153],[s*11,114,142]],5.4,16)
   for(let i=0;i<6;i++){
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
   const leg=node(rig,'Pressed wool',s*100,0,0)
   const thigh=node(leg,'Seat crease')
   thigh.rotation.x=PI/2
   spindle(thigh,wool,0x292c38,[[-88,2,2],[-48,92,103],[36,106,110],[219,95,90],[301,84,87],[328,89,84],[365,78,75],[415,47,43],[437,1,1]],.034,17)
   const knee=node(leg,'Knee')
   const shin=node(knee,'Gaiter',0,0,0)
   spindle(shin,wool,0x252a33,[[-516,62,63,343],[-493,76,74,342],[-457,68,71,344],[-443,83,77,345],[-422,70,63,346],[-231,76,77,360],[-157,81,79,368],[-123,71,74,372],[-106,82,82,374],[-73,75,77,377],[13,75,77,371],[53,50,58,364],[72,1,1,359]],.036,17)
   const shoe=node(leg,'Boot',0,-529,354)
   shoe.rotation.y=.16*s
   spindle(shoe,wet,0x1c1819,[[3,2,2],[4,67,146,55],[32,68,147,55],[41,66,143,55],[70,63,136,51],[89,55,94,15],[123,57,65],[163,59,64],[164,1,1]],.007,17)
   spindle(shoe,linen,0x080b11,[[-2,2,2,55],[0,69,148,55],[27,70,148,55]],0,17)
   for(let k=0;k<5;k++)seam(shoe,linen,0x67554a,[[-34,107-5*k,61+k*14],[0,119-7*k,66+14*k],[34,107-5*k,61+k*14]],2.7,5)
  }
 }
 function arm(rig,s,person,hand){
  const {fabric:color,edge,brown,id}=person,viv=id==='vivian'
  const upper=node(rig,'Shoulder'),lower=node(rig,'Forearm')
  spindle(upper,wool,color,[[-54,4,6],[-39,54,47],[4,81,86],[47,83,89],[88,79,86],[138,76,83],[233,65,67],[241,79,73],[265,61,64],[288,70,71],[312,62,61],[342,36,38],[354,1,1]],.047,22)
  spindle(lower,wool,color,[[-24,25,27],[7,65,66],[47,70,69],[58,68,62],[84,76,68],[111,66,66],[186,60,59],[197,65,66],[223,56,55],[266,51,49]],.04,20)
  spindle(lower,wool,edge,[[213,61,61],[223,63,63],[249,62,62],[262,60,61],[269,51,50],[271,39,39]],.023,22)
  if(viv){
   spindle(lower,linen,0xddd6b6,[[164,65,65],[189,64,64]],.019,22)
   spindle(upper,linen,0xcccdbb,[[84,84,88],[116,82,88]],.026,22)
  }
  const glove=viv?0x22597e:brown,m=viv?wet:skin
  const palm=node(hand,viv?'Blue glove':'Palm')
  bulb(palm,m,glove,0,-11,-12,38,52,27,.24*s,13,7)
  bulb(palm,m,glove,s*19,-37,-36,44,51,39,-.58*s,12,7)
  for(let j=0;j<4;j++){
   const y=14-18*j
   const z=viv?8:-25
   seam(palm,m,glove,[[19*s,y,-16],[-12*s,y+2,-8],[-36*s,y+1,z],[-s*(j===3?51:63),y-2,z+4]],8.24,9,6)
   bulb(palm,m,glove,-s*(j===3?51:63),y-2,z+4,8.3,8,8,0,6,4)
  }
  const thumb=node(palm,'Thumb',s*11,8,5)
  bulb(thumb,m,glove,0,1,1,18,24,13,-.12*s,9,6)
  seam(thumb,m,glove,[[0,0,0],[-s*14,11,17],[-s*34,20,24],[-s*56,19,25]],11,8,6)
  for(let j=0;j<2;j++){
   seam(thumb,m,viv?0x205681:person.mahogany,[[-s*(28+j*3),16,34],[-s*(27+j*3),20,34.8],[-s*(27+j*3),23,34.6]],.37,4,4)
  }
  bulb(thumb,m,glove,-s*56,19,25,13,10,11,0,8,5)
  if(!viv)bulb(thumb,skin,person.high,-s*57,19,34,8,6,2,.11*s,6,4)
  const up=new V(0,1,0),direction=new V(),elbow=new V(),shoulder=new V(),wrist=new V()
  function place(o,start,end,length){
   o.position.copy(start);direction.subVectors(end,start)
   o.scale.y=direction.length()/length
   o.quaternion.setFromUnitVectors(up,direction.normalize())
  }
  return function pose(t,cover,breath){
   const p=hand.position
   shoulder.set(194*s,466+breath,3)
   wrist.set(p.x+s*26,p.y-38,p.z-46)
   elbow.set(s*(233+5*sin(t*1.17)+cover*54),194+.24*(p.y-268),70+.34*(p.z-291))
   place(upper,shoulder,elbow,302)
   place(lower,elbow,wrist,266)
   thumb.rotation.z=-.12*cover
  }
 }
 // Seat-specific details. The ticket makes a low tent and stands on the
 // fabric, readable from the aisle without an additional sprite or canvas.
 const triangle=node(root,'Vivian / reserved fare',-24.52,2.788,10.12)
 triangle.scale.setScalar(.001)
 triangle.rotation.y=.24
 for(const s of S){
  const fold=node(triangle,'Perforated counterfoil',0,53,36*s)
  fold.rotation.x=-s*.555
  solid(fold,linen,0xffdeb0,0,0,0,154,131,2)
  solid(fold,linen,0xb3462e,0,48,2*s,151,16,1)
  for(let j=-3;j<=3;j++)solid(fold,linen,navy,9*j,-42,s*2,4,14,1)
  for(let j=-1;j<=1;j++)solid(fold,linen,navy,-26*s,j*33,s*2,35,6,1)
  for(const side of S)solid(fold,linen,navy,(-26+side*18)*s,0,s*2,5,69,1)
  solid(fold,linen,navy,35*s,0,s*2,6,70,1)
  solid(fold,linen,navy,23*s,-6,s*2,44,6,1)
  solid(fold,linen,navy,6*s,13,s*2,6,36,1)
 }
 const bellBox=node(root,'Four / stop bell',-24.357,3.052,9.764)
 bellBox.scale.setScalar(.001)
 spindle(bellBox,metal,brass,[[0,34,34],[8,34,34],[11,27,27],[16,27,27],[16,1,1]])
 bulb(bellBox,wet,0xce4930,0,17,0,23,10,23)
 const cast=[
  {name:'Vivian Reed',id:'vivian',x:-24.53,brown:0x9b5e47,high:0xd28b65,mahogany:0x5c3028,fabric:0x86342b,trim:0xc35b40,edge:0x39192a},
  {name:'Graham Mercer',id:'graham',x:-16.64,brown:0xbc815e,high:0xe4a780,mahogany:0x843d2f,fabric:0x2d3c53,trim:0x536175,edge:0x182132},
  {name:'Lena Moss',id:'lena',x:-17.92,brown:0x824934,high:0xcb8059,mahogany:0x633125,fabric:0x1a3949,trim:0x3c8381,edge:0x142434},
  {name:'Jo Hart',id:'jo',x:-14.69,brown:0xcf9374,high:0xe8b093,mahogany:0x94503a,fabric:0x1f363d,trim:0x466174,edge:0x111b29}
 ]
 function passenger(person,index){
  const {name,id,x}=person,viv=id==='vivian',graham=id==='graham',lena=id==='lena',jo=id==='jo'
  const rig=node(root,name,x,2.861,jo?7.99:10.14)
  rig.scale.setScalar(.001);rig.rotation.y=PI/2
  const chest=node(rig,name+' / coat')
  const head=node(chest,name+' / gaze',0,graham?681:668,40)
  if(jo)head.scale.set(.94,1.02,.98)
  if(lena)head.scale.set(1.025,1.041,1.01)
  const expression=portraitOf(head,person)
  tailor(rig,chest,person)
  const left=node(rig,name+' / left'),right=node(rig,name+' / right')
  const arm1=arm(rig,-1,person,left),arm2=arm(rig,1,person,right)
  if(viv){
   // Knitted red scarf with a tuck at the throat and a fringed end.
   spindle(chest,wool,0xb82c2a,[[492,92,91,16],[505,114,105,12],[534,121,116,14],[549,116,111,11],[555,119,118,9],[569,103,105,8],[575,62,64,9]],.029)
   for(let j=0;j<8;j++)seam(chest,wool,j===6?0xe38d57:0x873033,
    trail(19,t=>[119*cos(t*PI),504+7.3*j+8.2*cos(t*PI),16+112*sin(t*PI)]),1.72,18,4)
   for(let i=0;i<10;i++){
    const u=42+i*7.4
    seam(chest,wool,i===2?0xf3874c:0xb7312e,[[u-13,531,113],[u-7,477,152],[u,392,162],[u-13,302,152]],5.17,13)
    seam(chest,wool,0x9e282a,[[u-13,302,152],[u-17,283,157],[u-12,257+8*sin(i),151]],2.4,6,4)
   }
   const flask=node(rig,'Vivian / dinner',0,99,296)
   spindle(flask,metal,0x4b7779,[[0,99,99],[4,118,118],[123,120,120],[128,119,119],[129,1,1]])
   spindle(flask,metal,0xbeb8a4,[[113,121,121],[119,123,123],[134,123,123],[139,114,114],[140,1,1]])
   spindle(flask,wet,0x4e3030,[[139,14,14],[148,21,21],[157,17,17],[158,1,1]])
   spindle(flask,metal,brass,[[32,119,119],[39,120,120]])
  }
  if(lena||jo){
   const badge=node(chest,name+' / badge',102,408,146)
   badge.rotation.y=.24
   solid(badge,metal,brass,0,0,0,87,48,3)
   solid(badge,linen,lena?0xd9ddd0:navy,0,0,2,83,45,2)
   const ink=lena?0x207578:0xf4cf94
   for(let i=0;i<3;i++)solid(badge,linen,ink,7,i*8-10,4,44-i*7,3.4,1)
   solid(badge,linen,ink,-26,4,4,7,21,1)
   solid(badge,linen,ink,-26,4,4,20,7,1)
   for(const s of S){
    solid(chest,wool,jo?0xaba089:0x329e96,s*173,490,83,82,14,20,0,.28*s,.13*s)
    solid(chest,metal,brass,s*142,484,102,8,8,5)
   }
  }
  let book,pencil,smile
  if(graham){
   book=node(rig,'Graham / report',0,170,335)
   book.rotation.x=-1.1
   solid(book,linen,0x513931,0,0,-6,213,164,10)
   solid(book,linen,0xefe2c6,0,0,1,208,161,5)
   solid(book,linen,0x996854,0,0,4,4,159,1)
   for(let j=0;j<8;j++)solid(book,linen,0x9f8c72,-52,58-14*j,4,84,1.58,1)
   smile=node(book,'Graham / six marks',52,0,5)
   for(let s of S){
    seam(smile,linen,coal,[[s*17,18,0],[s*14,20,0],[s*9,18,0]],1.13,7)
    seam(smile,linen,coal,[[s*19,12,0],[s*14,15,0],[s*8,12,0]],1.17,7)
   }
   seam(smile,linen,coal,[[-24,-8,0],[-4,-18,0],[11,-16,0],[24,-7,0]],1.35,13)
   seam(smile,linen,coal,[[-31,37,0],[-4,49,0],[27,40,0],[30,35,0],[-31,37,0]],1.52,15)
   pencil=node(right,'Graham / pencil',-31,17,20)
   pencil.rotation.z=-.44
   spindle(pencil,linen,0xd6993c,[[-63,1,1],[-53,4,4],[93,4,4],[94,1,1]],0,6)
   spindle(pencil,metal,coal,[[-68,.2,.2],[-59,2.2,2.2]],0,7)
  }
  const drift=index*1.38+.71,dir=jo?-1:1
  let gaze=0,cover=0,down=0,last=-1,lastPose=-1,prev='',start=0
  function pose(p,g,t){
   const {origin,row,lastLight}=g.s
   rig.visible=!graham&&!viv||origin.visitor===id
   if(!rig.visible){last=-1;return}
   const actor=row?.actor||'',line=row?.text||'',rolling=g.t<row?.until
   const talk=!rolling&&(actor===name||actor===name.split(' ')[0])
   const delta=t-last,lastStop=last<0||delta<0||delta>1
   last=t
   if(prev!==line||lastStop){prev=line;start=t;lastPose=-1}
   const spring=lastStop||delta===0?1:1-exp(-delta*7.3)
   const a=t+drift,breathe=3.9*sin(1.78*a)+1.22*sin(2.24*a)
   const stop=lastLight==='shade',light=lastLight==='lamp'
   const looking=viv&&stop||graham&&light
   const window=lena&&row?.view==='net'&&!talk
   const near=bell(-25+(g.i??100)*.05,x,1.9)
   const target=jo&&rolling?0:window?-.51:talk?.91:looking?.33:jo?.28:.12+.58*near
   gaze+=(target-gaze)*spring
   cover+=((viv&&stop?1:0)-cover)*spring
   down+=((graham&&light&&!talk?1:0)-down)*spring
   const speaking=talk&&t-start<.42+line.length*.067
   const smileCue=light?.63:stop?.28:window?-.19:talk?.087:.008
   const nod=speaking?.032*sin(a*5.7):0
   chest.position.y=breathe
   chest.rotation.set(.004*sin(a)+.035*down,dir*.21*gaze,.008*cos(1.56*a)-.034*cover)
   head.rotation.set(-.066+.024*sin(1.42*a)+.41*down+nod,
    dir*(gaze+.033*sin(1.2*a)),.024*cos(a*.93)+.038*dir*gaze,'YXZ')
   const beat=(a%(4.21+index*.12)),blink=1-.994*bell(beat,1.37,.074)-.96*bell(beat,3.914,.081)
   // Update detailed lids and cheek weights at film cadence. Gross body
   // movement and all attachments remain tied to the render clock.
   if(lastPose<0||t-lastPose>=.039||delta===0){
    const syllable=(t-start)*14.6
    const letter=line[Math.floor(syllable)]?.toLowerCase()||''
    const phoneme=speaking?{open:.13+.76*abs(sin(syllable*.86)*cos(syllable*.319)),close:/[pmb ,.!?]/.test(letter)?1:0,
     round:/[ouw]/.test(letter)?.68:.02,wide:/[eiy]/.test(letter)?.65:.03}:null
    expression(a,blink*.89,dir*(.55*gaze+.056*sin(a*2.3)),.43-1.20*down,
     speaking?.31+.22*cos(a*3.15):window?.29:.055,smileCue,phoneme)
    lastPose=t
   }
   if(jo){
    const lift=stop&&line.includes('straighten')?1:0
    const wobble=(p?.speed||0)*.038*sin(t*1.41)
    left.position.set(-164+38*lift,319+16*wobble,440)
    right.position.set(164-62*lift,319+146*lift-16*wobble,440-74*lift)
   }else if(viv){
    left.position.set(-133,166+breathe,332)
    right.position.set(133+242*cover,166+breathe+86*cover+56*sin(cover*PI),332-151*cover)
   }else if(graham){
    const draw=down*sin(3.16*t)
    pencil.visible=light;smile.visible=light&&(line.includes('six strokes')||line.includes('gives back'))
    book.visible=!stop
    left.position.set(-111,155+18*down+breathe,352)
    right.position.set(118-46*down+draw*18,159+57*down+breathe,354-26*down)
   }else{
    left.position.set(-76,140+breathe,284)
    right.position.set(45,177+breathe+6*sin(a),313)
   }
   arm1(a,0,breathe);arm2(a,cover,breathe)
  }
  return {rig,pose}
 }
 const people=cast.map(passenger)
 for(const a of parts.values())if(a.I.length)finish(a)
 parts.clear()
 function update(p,g,t=0){
  triangle.visible=g.s.origin.visitor==='graham'&&!!g.s.origin.paid
  for(const guest of people)guest.pose(p,g,t)
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const item of pool)item.dispose()
  pool.clear()
 }
 update({}, {s:{origin:{visitor:'vivian'}},i:100,t:0},0)
 return {root,update,dispose}
}
