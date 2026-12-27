import * as T from 'three'

// Faces use the same millimetre-space eyelid, skin and lip sampler as
// guest63. The rig now stands at street level, with +Z toward the player.
// Colour values are sRGB. Easier to dial the two sisters together here.
const cast=[
 {name:'Tess Arlen',height:1.716,width:.958,brown:0xc2805e,mahogany:0x97564a,high:0xd49a72,iris:0x6d492a,hair:0x291b1a,coat:0xa4462d,trim:0xeacfa6,leg:0x283547},
 {name:'Leon Gray',height:1.837,width:1.088,brown:0x804932,mahogany:0x57312a,high:0x9a6045,iris:0x664126,hair:0x181419,coat:0x345056,trim:0xe3a048,leg:0x32474b},
 {name:'Nora Arlen',height:1.686,width:.932,brown:0xbf815f,mahogany:0x8b4c3b,high:0xd69f75,iris:0x83703f,hair:0x1a1419,coat:0x247768,trim:0xc4e1cc,leg:0x283c3e},
 {name:'Perry Blake',height:1.79,width:1.029,brown:0xb47858,mahogany:0x864834,high:0xd39a75,iris:0x634126,hair:0x231c20,coat:0x41679b,trim:0x82a0be,leg:0x2b3346},
 {name:'Frances Locke',height:1.69,width:1.012,brown:0x8d523b,mahogany:0x633627,high:0xb77457,iris:0x6c4228,hair:0x9fa1a8,coat:0x27476d,trim:0xd9ba86,leg:0x222d41},
 {name:'Ivan West',height:1.81,width:1.018,brown:0xe4a782,mahogany:0xb47255,high:0xf2be91,iris:0x507073,hair:0x2e211e,coat:0x774834,trim:0x9e6f48,leg:0x283646}
]

function rig(index){
 const person=cast[index],{name,coat,trim,leg,brown,mahogany}=person
 const [tess,leon,nora,perry,frances,ivan]=cast.map((_,i)=>i===index)
 const woman=tess||nora||frances,older=frances||leon||perry
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=613119+index*401
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.544),wool=mat(.736),linen=wool,metal=mat(.316,.56),wet=skin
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
  const o=new T.Mesh(g,a.m);o.name=a.name||a.p.name+' / details';o.castShadow=true;o.receiveShadow=true;a.p.add(o)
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



 const root=node(null,name)
 const hairLift=tess?39:nora?14:frances?19:ivan?21:perry?12:5
 const eyeY=1800-133-hairLift
 root.scale.set(person.width*.001,person.height/1800,person.width*.001)
 const tweed=new Uint8Array(96*96*4)
 for(let i=0;i<96*96;i++){
  const n=(i%96+(i/96|0))%4===0?210:222+33*random()
  tweed.set([n,n,n,255],i*4)
 }
 wool.map=keep(new T.DataTexture(tweed,96,96))
 wool.map.wrapS=wool.map.wrapT=T.RepeatWrapping
 wool.map.magFilter=T.LinearFilter;wool.map.generateMipmaps=true;wool.map.minFilter=T.LinearMipmapLinearFilter;wool.map.needsUpdate=true
 const brass=0xb79050,thread=0xe4c598,navy=0x1c2a40,coal=0x131920
 function portraitOf(head){
 const {high}=person
 const sections=woman?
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
  // Siblings share the bridge and chin. The width, pocket below
  // the cheekbone, orbital shelf and nostril flare vary independently.
  const cheek=frances?10.4:nora?9.1:leon?8.8:tess?8:4.9
  const bridge=perry?13.4:ivan?11.1:leon?6.4:frances?7.1:nora?7.5:8.42
  const flare=leon||frances?16.76:perry?14.1:13.24
  const lower=perry?3.6:frances?3:leon?2.7:1.91
  return b+cheek*bell(a,40,21)*bell(y,-21,19)-(woman?1.41:4.76)*bell(a,50,16)*bell(y,-60,16)
   -7.52*bell(a,31,17)*bell(y,1,11)+(woman?4.25:5.74)*bell(a,26,19)*bell(y,16,9)
   +lower*bell(a,31,16)*bell(y,-11,4.71)-(older?1.67:.58)*bell(a,29,15)*bell(y,-17,3.11)
   +bridge*bell(w,0,leon?13:10)*bell(y,-14,23.96)+(woman?17.7:20.2)*bell(w,0,leon?15.8:12.7)*bell(y,-31.43,10.58)
   +(leon||frances?13.8:10.1)*bell(abs(w),flare,leon||frances?8.4:6.2)*bell(y,-37.22+.047*x,7.83)
   -3.85*bell(abs(w),14.81,7.09)*bell(y,-41.88+.055*x,2.69)
   -1.76*bell(x,0,4.24)*bell(y,-48.04,8.01)-(older?2.87:1.14)*bell(a,smile,3.38)*bell(y,-51,18)
   +5.33*bell(a,11,24)*bell(y,-57,14)-3.18*bell(y,-80,6.1)*bell(x,0,24)
   +(ivan?6.72:3.22)*bell(y,-95,12)*bell(x,0,22)-3.26*bell(y,-65,5.93)*bell(x,32,4.1)
   -1.41*bell(a,4.17+.03*y,2.15)*bell(y,22,12)
 }
 const portrait=mat(.54)
 portrait.emissive.setHex(woman?0x2c120c:0x331a12);portrait.emissiveIntensity=.21
 const poreSize=128,dust=new Uint8Array(poreSize*poreSize*4)
 for(let i=0;i<dust.length;i+=4){
  const q=random(),r=q<.056?170+34*random():231+24*random()
  dust.set([r,r*.976+random()*6,r*.98+random()*5,255],i)
 }
 const pores=portrait.map=keep(new T.DataTexture(dust,poreSize,poreSize))
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter
 pores.needsUpdate=true

 const F=92,Ht=76,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  // Pack most of the angular samples around the nose and eyelids.
  const angle=(u-.5)*tau,a=angle-.57*sin(angle),y=-117+241*v
  const x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(a*1.61,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.83]

  const cheek=bell(s,39,22)*bell(y,-24,22),red=bell(x,0,22)*bell(y,-34,14)
  const tired=bell(s,32,18)*bell(y,-8,13),temple=bell(s,61,16)*bell(y,21,21)
  const shade=1-(perry?.43:.27)*tired-.18*temple-.24*bell(s,11,12)*bell(y,-43-.09*x,4)
   -.14*bell(s,23-.39*(y+41),2.61)*bell(y,-55,21)-.24*bell(y,-82,6)*bell(s,0,22)-.54*ramp(-y,101,117)
   -.27*ramp(y,35,76)-.084*bell(y,36+2.3*sin(.099*x),1.6)*bell(s,12,33)
  const tint=hue(brown,woman?0x954539:0xa45746,.082+.41*cheek+.55*red+.39*tired+.21*temple)
  const c=woman?tint:hue(tint,0x342828,.13*random()*ramp(-y,41,79)+.2*ramp(-y,62,98))
  return [x,y,faceZ(x,y),c,shade*(.951+.095*random())]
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
  if(older)stroke(head,mahogany,trail(17,t=>[s*(19+29*t),-6.84-4.77*sin(PI*t)]),.28)
  for(let j=0;j<(older?3:0);j++)stroke(creases,0x532e26,trail(11,t=>[s*(47+12*t),1.05-2.2*j-(8-4.36*j)*t*t]),.29)
  for(let j=0;j<(older?8:4);j++){
   const x=s*(8+random()*48),y=-13-random()*26,r=.16+random()**2*.81
   bulb(head,skin,hue(0x321a16,brown,random()*.59),x,y,faceZ(x,y)+.17,r,r*.83,.26,.21,6,3)
  }
  const beard=make(head,wool)
  for(let j=0;j<(woman?0:perry?408:217);j++){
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
 if(older)stroke(creases,0x603726,trail(25,faceLine),.31,.09)
 if(older)stroke(creases,0x70412f,trail(24,t=>{const [x,y]=faceLine(t*.73+.13);return [x,y+7.31]}),.34,.08)
 bulb(head,skin,0x321c1a,-41,-24,faceZ(-41,-24)+.23,1.26,1.08,.57)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe2d8cb,0x75433c,(r/19)**1.7)
  if(r<6.17)c=hue(0x100d10,person.iris,(.56+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
  seam(brow,wool,frances?0x574844:woman?0x36211b:0x281c1b,hair.slice(1,21),woman?2.1:2.68,22)
  for(let i=0;i<48;i+=8){
   const [x,y,z]=hair[i>>1],h=random()*3.59-1.74
   seam(brow,wool,i%8?0x251a17:0x553c31,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=23,k=6,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],name+' / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x170f12,0x25171a,mahogany,hue(mahogany,brown,.41),hue(mahogany,0x2d1519,.42),mahogany,brown]
  const lower=[mahogany,hue(mahogany,brown,.15),brown,hue(mahogany,brown,.73),mahogany,hue(mahogany,brown,.6),brown]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.31+t*(woman?15.59:15.13))*s,y=1.16*t-.84,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+4.36*raise;brow.rotation.z=-s*.147*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.97*open+.73*v),bot=y+a*(-2.15-2.94*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+1.1+a*(4.3-1.43*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*31.46-3.23*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
    }
    for(let r=0;r<2;r++)for(let j=0;j<=6;j++){
     const f=[0,.108,.28,.56,.77,.92,1][j],bulge=sin(f*PI)*a
     rims[r].attributes.position.setXYZ(j*l+i,x,mix(r?top:bot,r?hi:lo,f),
      mix(z+1.18+a*(r?3.1:2.9),base[r]+.1,f)+bulge*(r?1.4:.72))
    }
   }
   uv.needsUpdate=true;refresh(eye);refresh(rims[0]);refresh(rims[1])
  }
 })

 const vermilion=hue(brown,0xa0293e,woman?.43:.23)
 const lipColors=[brown,hue(brown,mahogany,.42),mahogany,vermilion,hue(vermilion,0xe5a998,.28),vermilion,hue(vermilion,mahogany,.46),
  0x481e20,0x200e10,0x34181b,0x3d2923,0x8c6554,0xe8e0cf,0x4b2127,0x5b2930,
  hue(vermilion,0x412222,.35),vermilion,hue(mahogany,vermilion,.51),mahogany,brown]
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
   const t=i/24-1,u=abs(t),x=t*((woman?30.9:27.4)+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-60.56+smile*(8.29*u*u-1.96*t)-1.21*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*((woman?7.2:4.38)+bell(u,.27,.16)*2.33+round),lo=b-r*((woman?10.1:6.7)+round)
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
  const edge=(leon?59:perry?79:frances?58:woman?62:63)+2.47*sin(7*a)+.72*sin(34*a)-126*ramp(c,.707,-.45)+5*bell(c,.66,.17)-21*ramp(c,-.18,-.96)
  const y=mix(edge,123.96,v),x=sn*cross(y,1),r=(leon?2.8:4.27)+(leon?2:7.5)*sin(.94*PI*v)+h
  const z=c>=0?faceZ(x,y):mix(cross(y,3),cross(y,4),-c)
  const t=1-v**5
  return [x+sn*r*t,y+r*(.073+v),z+c*r*t]
 }

 const base=person.hair,ash=frances?0xe2dccd:leon?0x70706a:0x976d53
 sheet(hair,wool,76,23,(u,v)=>{
  const a=(u-.5)*tau,grey=abs(sin(a))*max(0,1-v*1.32)
  return [...scalp(a,v),hue(base,ash,(older?.24:.047)*random()*grey),.72+random()*.29]
 })
 const strand=(p,c,pts,r=.88,n=11)=>seam(p,wool,c,pts,r,n,4)
 // A short taper, pulled-back knot, layered waves, silver coils or parted forelock.
 for(let j=0;j<(leon?185:142);j++){
  const a=j*2.39998,v=random()*.104
  const age=older?.06:.017
  const c=hue(base,ash,(age+random()**4*(frances?.76:leon?.19:.185)))
  if(leon){
   for(let k=0;k<2;k++){
    const t=modOne(v+k*.45+.44*random())
    const [x,y,z]=scalp(a,t,.24)
    strand(hair,c,[[x-2,y-1,z+.24],[x,y+.61,z+1.14],[x+1,y+1,z+.33]],.894,3)
   }
  }else if(frances){
   const t=.93*random()
   const [x,y,z]=scalp(a,t,4)
   const size=8+random()*6
   bulb(hair,wool,c,x,y,z,size*1.03,size,size*.92,.34*sin(a),7,5)
   strand(hair,hue(c,ash,random()*.39),trail(13,u=>{
    const dx=size*.78*cos(u*5.64),dz=size*.77*sin(u*5.64)
    return [x+dx,y+dz,z+size*.75+u*3.1]
   }),.97,13)
  }else{
   const offset=(ivan?.62:tess?.018:.24)*cos(a)+.12*sin(a)
   const stroke=trail(14,t=>scalp(a+offset*t+.037*sin(6*t+a),v*.3+t*.96,tess?1.6:3.92+4.56*sin(t*3.13)))
   strand(hair,c,stroke,1.4+random()*(tess?.81:1.62),14)
  }
 }
 function modOne(n){return n-Math.floor(n)}
 if(tess){
  bulb(hair,wool,base,-11,94,-82,66,63,61,-.19,23,16)
  for(let j=0;j<42;j++){
   const a=-1.47+2.94*j/41
   strand(hair,hue(base,ash,random()*.197),trail(21,t=>{
    const h=6.2*t
    return [-11+66*sin(a)+3*sin(7*h+a),94+63*cos(a)*sin(h),-82+62*cos(a)*cos(h)]
   }),2.82,21)
  }
  for(const s of S){
   for(let j=0;j<4;j++)strand(hair,hue(base,ash,random()*.29),trail(15,t=>{
    return [s*(54+19*t+5*sin(t*8+j*.3)),65-(108-j*8)*t,52-33*t+5*sin(t*11+j)]
   }),.794)
   bulb(head,metal,brass,78*s,-23,15,4.1,4.1,4)
   seam(head,metal,thread,trail(24,t=>[s*(78+8*sin(t*tau)),-34+12*cos(t*tau),13+7*sin(t*tau)]),1.17,24)
  }
 }else if(nora){
  for(const s of S)for(let j=0;j<42;j++){
   const theta=j*.067+1.076,phase=theta*3,extent=180+random()*56
   const c=hue(base,ash,.015+random()**3*.157)
   const x0=sin(theta)*79,z0=cos(theta)*112
   strand(hair,c,trail(22,t=>[
    s*(x0+10+6.6*sin(13*t+phase)+8*t),66-extent*t, z0-9+8*sin(t*10.4+phase)+20*t
   ]),3.2+random()*5.2,22)
  }
  for(const s of S)for(let i=0;i<12;i++){
   const a=.71+i*.039
   strand(hair,hue(base,ash,random()*.18),trail(18,t=>[s*(57+18*t+6*sin(8*t+a)+i*.69),62-141*t+7*cos(i),40-11*t+8*sin(9*t+a)-i*.9]),.9+i*.096,18)
  }
 }else if(frances){
  for(const s of S){
   bulb(head,metal,thread,s*79,-21,17,5.4,5.5,4.45)
   bulb(head,skin,0xe4d7c5,s*79,-29,17,5.11,6.23,4.21)
   for(let i=0;i<4;i++){
    const c=hue(brown,mahogany,.65+.25*random())
    stroke(creases,c,trail(17,t=>[s*(20+9*t+i*1.16),-38-26*t+.41*i]),.32,.16)
    stroke(creases,c,trail(17,t=>[s*(16+24*t),-13-2.4*sin(PI*t)-i*1.4]),.31,.23)
   }
  }
  const pin=node(head,'Relay / earpiece')
  bulb(pin,metal,coal,-84,-1,4,8,16,12)
  seam(pin,metal,thread,[[-83,7,14],[-92,-14,20],[-85,-35,12]],1.9)
  bulb(pin,metal,0x80b9ce,-88,-12,19,2.71,2.87,2.81)
 }else if(ivan||perry){
  for(let j=0;j<46;j++){
   const a=-.796+1.68*j/45,d=random()*9
   strand(hair,hue(base,ash,.009+random()**4*.21),trail(20,t=>{
    const [x,y,z]=scalp(a-(ivan?.71:.13)*sin(t*3.1),t*.772,(ivan?5.13:2.21)+d+(ivan?7:1)*sin(PI*t))
    return [x+24*t,y+(ivan?13:3)*sin(t*3.1),z+2.5*sin(t*4)]
   }),1.46+random()*(ivan?2.16:1.77),20)
  }
  if(ivan)for(let j=0;j<9;j++){
   const u=j*.73
   strand(hair,hue(base,ash,random()*.17),trail(15,t=>[-32+16*sin(t*4.3)+u,44+72*t+2*sin(u),79+5*sin(t*4.7)-38*t*t+u]),1.26,15)
  }
 }
 const jaw=node(head,'Jaw / lower beard')
 if(perry){
  sheet(jaw,wool,38,17,(u,v)=>{
   const x=(u-.5)*112,a=abs(x),y=mix(-111+.31*a,-75+max(0,a-26)*1.06,v)
   return [x,y,faceZ(x,y)+1.89,base,.68+random()*.59]
  })
  for(let k=0;k<436;k++){
   const x=(random()-.5)*119,a=abs(x),top=-77+max(0,a-24)*1.32
   const y=top-random()*(top+111)
   if(a>cross(y,1)-2||y< -110+abs(x)*.14)continue
   const z=faceZ(x,y),c=hue(base,0x99897c,random()**12*.78)
   const h=3.8+5*random()
   bulb(jaw,wool,c,x,y,z+.57,4.1,h,4.2,-x*.008,6,4)
   strand(jaw,c,[[x,y,z+1],[x-1.1,y-5,z+4.9],[x*.97,y-12,z+2]],1.14,4)
  }
  for(const s of S)for(let i=0;i<46;i++){
   const x=s*(.41+random()*26),y=-45-7*random()-9*(abs(x)/29)**3,z=faceZ(x,y)
   const c=hue(base,0x97705b,random()**8*.5)
   strand(head,c,[[x,y,z+.9],[x+s*3.7,y-3,z+4.6],[x+s*5,y-8,z+2]],1.56,5)
  }
 }
 if(leon){
  // Twin nicks in the left brow. A small cut and repair under the temple.
  stroke(head,high,trail(9,t=>[-51+8*t,14+14*t]),.88,.56)
  stroke(head,mahogany,trail(13,t=>[-52+4*t,-8-18*t]),.61,.27)
  bulb(head,metal,0xbdc9ca,76,-21,16,3.39,3.39,3.4)
 }
 return (t,talk,gesture,act)=>{
  // Two overlapping phoneme envelopes leave gaps between phrases.
  const beat=t*(perry?3.41:frances?3.11:4.09)+.69*index
  const u=modOne(beat),voice=talk*(.14+.86*ramp(sin(beat*1.09)+.37*cos(beat*.63),-.81,-.07))
  const open=voice*pow(sin(PI*u),1.31)*(.58+.29*sin(2.19*beat))
  const round=voice*ramp(cos(1.52*beat),.02,.82)
  const wide=voice*ramp(sin(1.31*beat),-.15,.73)
  const smile=(nora?.21:tess?.16:frances?.137:perry?-.069:.042)+.119*gesture+(act?.smile||0)
  const clock=modOne((t+.473*index)/(3.86+.19*index))
  const close=bell(clock,.68,.014)+.84*bell(clock,.729,.011)*ramp(sin(.74*t),.23,.97)
  const dart=.23*sin(1.76*t)+.28*Math.tanh(8*cos(t*1.77+index))+.23*gesture
  for(const eye of eyesRig)eye(dart+(act?.side||0),.16*gesture-.085-(act?.eyes||0),sat((perry?.78:frances?.89:.981)-close-(act?.squint||0)),gesture*.52+.19*voice+(act?.brow||0))
  say(open,round,wide,smile,.29*voice)
  jaw.position.y=-6.9*open
 }
 }
 const rise=982+(tess?26:leon?52:ivan?37:44)
 const front=node(root,'Stance / shoulders',0,rise)
 const head=node(front,name+' / head',0,eyeY-rise,12)
 const drive=portraitOf(head)
 head.scale.set(ivan?1.06:leon?1.055:frances?1.08:1.027,1.047,1.04)
 const shadow=hue(coat,coal,.41),seamColor=hue(coat,0xf2ddbd,.164)
 const cuff=leon?0x485d5e:perry?0x6181ad:shadow
 const textile=ivan?mat(.418,.045):wool
 const under=leon?0x26343d:perry?0xd9d5ce:nora?0xe5dfca:0x272d31
 const shoulderY=416
 const neckY=eyeY-rise-49
 const jawShade=hue(brown,mahogany,.47),neckW=leon?64:woman?48:56
 spindle(front,skin,jawShade,[[411,99,73,1,0,.62],[454,neckW+22,64,2,0,.82],[483,neckW+5,52,3,0,.99],[neckY-42,neckW,54,6,0,.75],[neckY,neckW+7,59,-9,0,.53]],0,32)
 if(leon||nora||perry){
  spindle(front,linen,under,[[399,97,97],[445,91,88],[461,83,78,2],[471,76,67,3],[472,56,54,3]],.009)
  spindle(front,linen,hue(under,coal,.28),[[461,85,77,3],[469,79,71,3]])
  for(const s of S){
   sheet(front,textile,11,9,(u,v)=>{
    const x=s*(52+71*u+8*v+11*sin(v*PI)),y=389+v*(98-51*u)-9*u
    return [x,y,127-31*u-45*v+11*sin(PI*u),v>.914?seamColor:coat]
   },'',s<0)
  }
 }
 spindle(front,textile,coat,[
  [-143,1,1],[-141,206,149],[-116,213,159,-4],[-61,203,148],[0,184,133],
  [73,161,119,-3],[93,158,123],[154,165,116],[217,176,125,2],[278,186,139,5],
  [317,192,138,9],[376,205,125,2],[403,207,111],[423,186,101],[451,106,84],[461,67,64],[465,1,1]
 ],.031,54)
 spindle(front,linen,shadow,[[-143,210,155,-3],[-137,218,161,-3],[-128,218,162,-3],[-121,211,159,-3]],.021)
 // Shaped facings follow the zipper in depth, with a bent seam over the ribs.
 function chestZ(x,y){
  const width=174+33*ramp(y,217,399)-73*ramp(y,413,460)
  const center=132+25*ramp(y,0,-94)-13*bell(y,127,88)+17*bell(y,305,67)-45*ramp(y,364,454)
  return center*sqrt(max(0,1-(x/width)**2))
 }
 const trace=(p,m,c,pts,r,h=6)=>seam(p,m,c,pts.map(([x,y])=>[x,y,chestZ(x,y)+h]),r,pts.length,5)
 function panel(m,c,cx,cy,w,h,lift=6,skew=0){
  sheet(front,m,9,5,(u,v)=>{
   const x=cx+(u-.5)*w,y=cy+(v-.5)*h+(u-.5)*skew
   return [x,y,chestZ(x,y)+lift+3*sin(PI*u)*sin(PI*v),c]
  })
 }
 if(ivan||nora||perry||leon){
  sheet(front,linen,18,12,(u,v)=>{
   const x=(u-.5)*(16+121*v),y=295+156*v
   return [x,y,chestZ(x,y)+8+11*v*v,under]
  })
 }
 for(const s of S){
  if(!tess){
   sheet(front,textile,8,10,(u,v)=>{
    const x=s*(14+58*v+36*u),y=293+147*v+u*(56-97*v)
    return [x,y,chestZ(x,y)+14+4*sin(u*PI),u<.96?coat:seamColor]
   },'',s<0)
   trace(front,wool,seamColor,trail(14,t=>[s*(17+58*t),298+137*t]),1.34,15)
  }
  trace(front,wool,shadow,trail(11,t=>[s*(108+44*t),-22+113*t]),6.29)
  trace(front,wool,seamColor,trail(11,t=>[s*(114+44*t),-24+113*t]),1.32,9)
  trace(front,wool,seamColor,trail(17,t=>[s*(122+21*sin(PI*t)),156+247*t]),1.54)
  for(let k=0;k<4;k++){
   const y=24+k*28
   trace(front,wool,shadow,trail(8,t=>[s*(101+t*41),y-11*sin(t*3)]),1.11,2)
  }
  if(!leon){
   panel(textile,shadow,s*91,236,95,91,6,s*7)
   panel(textile,coat,s*91,239,88,84,8,s*7)
   panel(linen,seamColor,s*91,275,94,27,14,s*7)
   bulb(front,metal,frances?brass:0xadb6b2,s*91,271,chestZ(s*91,271)+19,4,4,3)
  }
 }
 const lineEnd=tess||frances?433:305
 trace(front,metal,shadow,trail(29,t=>[0,-132+(lineEnd+132)*t]),5.6,9)
 if(!leon){
  if(perry||frances)for(let j=0;j<6;j++){
   const y=-82+j*77
   bulb(front,metal,frances?brass:0xc8c1b6,0,y,chestZ(0,y)+14,7.1,7.1,3.1,0,10)
  }else{
   for(let j=0;j<53;j++){
    const y=-124+j*(lineEnd+124)/53
    solid(front,metal,0x85847d,j%2?1.84:-1.84,y,chestZ(0,y)+14,6.1,2.7,2.76)
   }
   solid(front,metal,brass,0,lineEnd-22,chestZ(0,lineEnd-22)+22,11,29,4,0,0,-.074)
  }
 }
 if(tess){
  spindle(front,linen,trim,[[346,61,64,34],[375,119,106,23],[406,134,114,23],[452,119,118,19],[488,95,89,8],[499,76,75,7],[489,57,57,9]],.037,45)
  for(let j=0;j<7;j++){
   const y=381+j*14
   seam(front,linen,j%3?0xcbb89c:0xefe0c2,trail(26,t=>{
    const a=(t-.5)*2.2
    return [(127-abs(y-414)*.33)*sin(a),y+8*sin(a*2+j*.45),19+(122-abs(y-410)*.58)*cos(a)]
   }),2.7,26,5)
  }
  for(let j=0;j<2;j++){
   const x=-39+62*j
   spindle(front,wool,trim,[[172+26*j,26,9,164,x-24],[213+26*j,38,10,155,x-22],[329,41,11,162,x-8],[407,28,10,111,x]],.061,24)
   for(let i=0;i<10;i++)seam(front,wool,trim,[[x-51+i*6,175+26*j,161],[x-53+i*6,153+26*j+4*sin(i),158]],1.44,3)
  }
 }else if(leon){
  for(const s of S){
   trace(front,wool,0x20343a,trail(13,t=>[s*(80+t*57),223+198*t]),23,7)
   trace(front,wool,0x45585b,trail(13,t=>[s*(80+t*57),223+198*t]),18,12)
   const x=s*112
   solid(front,metal,brass,x,304,chestZ(x,304)+32,49,31,5,0,-s*.34,s*.18)
   solid(front,wool,0x354c4d,x,304,chestZ(x,304)+36,31,16,6,0,-s*.34,s*.18)
  }
  panel(wool,coat,0,134,239,218,21)
  panel(wool,shadow,0,138,181,123,27)
  panel(wool,coat,0,141,177,115,31)
  for(let j=0;j<3;j++)solid(front,metal,j?0x475154:trim,-53+17*j,217,chestZ(0,217)+32,10,50+12*j,9)
  for(let i=0;i<29;i++){
   const x=random()*153-73,y=random()*96+88
   bulb(front,wool,hue(shadow,0x241f1a,random()),x,y,chestZ(x,y)+34,1+4*random(),.69+6*random(),.97,.61)
  }
 }else if(frances){
  spindle(front,linen,coat,[[422,99,95,4],[458,86,87,1],[496,76,84,9],[498,55,63,4]],.011)
  spindle(front,metal,trim,[[491,79,87,8],[496,78,86,9]])
  for(const s of S){
   solid(front,linen,shadow,s*157,414,32,89,11,69,0,0,-s*.256)
   for(let j=0;j<3;j++)solid(front,metal,trim,s*(119+11*j),432-j*3,32,6,12,69,0,0,-s*.256)
  }
  for(let j=0;j<4;j++)panel(metal,[trim,0xb04831,0x638888,trim][j],66+16*j,302,14,16,11)
 }else if(nora||perry){
  for(const s of S)trace(front,wool,nora?0x284238:navy,trail(22,t=>[s*(73-59*t),418-206*t]),5.93,21)
  solid(front,metal,0xaeada3,0,205,169,26,25,7)
  solid(front,wool,0xe6e5d7,0,159,173,63,84,5,0,0,-.07)
  solid(front,wool,coat,2,188,176,61,17,3,0,0,-.07)
  for(let j=0;j<4;j++)solid(front,metal,navy,-4-j,149-j*6,176,39-3*j,1.46,2,0,0,-.07)
  solid(front,wool,0x917866,0,168,176,21,17,2)
  if(nora){
   panel(linen,trim,-93,317,39,9,12)
   panel(linen,trim,-93,317,9,39,13)
  }
 }else{
  spindle(front,textile,shadow,[[419,78,69],[443,116,102],[481,105,91,-9],[488,98,87,-8]],.013)
  for(const s of S)trace(front,metal,0x9f8f7e,trail(7,t=>[s*(54+74*t),312+12*t]),2.33,7)
 }
 const sleeves=[]
 for(const s of S){
  const upper=node(front,'Upper sleeve '+s,s*202,shoulderY-34,0)
  const lower=node(upper,'Elbow '+s,s*25,-296,1)
  sleeves.push({upper,lower,s})
  spindle(upper,textile,coat,[[-321,47,48,0,s*25],[-302,63,63,-2,s*26],[-277,57,57,-5,s*23],[-252,67,64,1,s*22],[-208,61,65,1,s*24],[-114,70,81,4,s*16],[-31,79,87,0,s*3],[12,71,76],[34,55,59,0,-s*16],[48,17,27,0,-s*33],[49,1,1,0,-s*41]],.041,29)
  if(leon||frances){
   for(let j=0;j<2;j++)spindle(upper,linen,trim,[[-143+j*19,72,82,4,s*17],[-134+j*19,71,83,4,s*17]],.019)
  }
  if(nora||leon)solid(upper,linen,trim,s*78,-68,15,10,51,54)
  spindle(lower,textile,perry?brown:coat,[[-260,perry?36:46,perry?38:51],[-225,perry?38:53,perry?43:56,4],[-204,perry?41:57,perry?45:54],[-185,51,56],[-144,63,57,1],[-80,63,64],[-28,62,63],[6,55,51],[23,24,21]],.043,26)
  if(!perry)spindle(lower,textile,shadow,[[-48,61,65,0],[-43,68,69],[-21,68,70],[2,68,68],[12,62,60]],.013)
  const y=perry?-55:-242
  spindle(lower,linen,cuff,perry?[[y-34,66,67],[y-16,71,72],[y+4,72,72],[y+22,67,70],[y+45,68,69],[y+54,64,65]]:[[y-23,55,56],[y-4,54,59],[y+7,58,63],[y+29,59,61],[y+31,56,59]],.019)
  bulb(lower,metal,brass,s*44,y,39,5.7,5.7,4.1)
  if(s<0&&(perry||ivan||frances)){
   spindle(lower,linen,coal,[[-281,43,48],[-259,45,48]])
   bulb(lower,metal,frances?brass:0x8b9394,0,-270,48,18,17,6)
   bulb(lower,metal,coal,0,-270,53,14,13,4)
  }
  // Hands rest edge-on beside the thigh, fingers curled inwards.
  spindle(lower,skin,brown,[[-365,1,1,7],[-360,16,33,7],[-353,21,38,7],[-335,24,46,6],[-312,26,39,4],[-287,25,37,0],[-264,33,39,0],[-228,35,39]],0,19)
  for(let k=0;k<4;k++){
   const z=-24+20*k,len=[58,72,79,72][k]
   const path=[[0,-337,z],[s*3,-357,z+2],[-6*s,-342-len*.64,z+5],[-18*s,-341-len,z+7]]
   seam(lower,skin,brown,path,9.71,10,7)
   for(const [x,y,z] of path)bulb(lower,skin,brown,x,y,z,9.81,10.27,9.42)
   bulb(lower,skin,hue(brown,0xeac1ad,.31),-11*s,-339-len,z+7,4.82,6.34,5.42)
  }
  seam(lower,skin,brown,[[s*-9,-303,24],[-s*17,-327,54],[-s*26,-351,57]],13.6,9,8)
  bulb(lower,skin,brown,-s*26,-351,57,13,14,13)
  const legRig=node(root,'Boot '+s,s*99,0,0)
  legRig.rotation.y=s*.117
  spindle(legRig,wool,leg,[[91,67,76],[144,74,81,4],[177,68,77,4],[202,74,78,9],[263,66,75,4],[357,72,83],[426,68,81,6],[476,73,91,14],[504,78,98,15],[537,78,88,12],[592,81,93,7],[776,95,111,1],[861,101,115,-3,-s*6],[923,99,104,0,-s*13],[976,87,84,1,-s*15]],.039,32)
  seam(legRig,wool,hue(leg,0xa9b6bf,.13),[[s*71,151,0],[s*71,384,0],[s*78,551,11],[s*94,786,1],[s*92,897,0]],2.41,19)
  const leather=tess||ivan?0x432e26:0x20252a
  spindle(legRig,textile,leather,[[17,76,154,64],[35,75,154,61],[56,74,145,60],[77,72,131,51],[95,68,107,25],[114,65,91,9],[167,71,84,1],[181,73,81,1],[184,67,74]],.009,32)
  spindle(legRig,wool,0x151920,[[0,1,1,64],[0,73,149,64],[8,77,155,64],[28,77,155,63],[33,76,153,61]],0,32)
  for(let j=0;j<4;j++){
   const y=89+j*11,z=147-j*17
   seam(legRig,linen,0x716960,[[-43,y,z-17],[0,y+3,z+4],[43,y,z-17]],3.2,7)
  }
 }
 for(const a of parts.values())finish(a)
 parts.clear()
 function perform(t,active,act){
  const talk=active?(act?.voice??1):0,u=t+index*.763,breath=sin(u*(perry?1.87:2.42))
  const gesture=.53*sin(1.36*u)+.32*cos(2.33*u)+talk*.15*sin(6.51*u)
  const emphasis=talk*ramp(sin(2.18*u),.16,.84)
  front.position.y=rise+3.23*breath+gesture
  front.rotation.set(.018+.008*breath+.009*emphasis,.056*sin(u*.68)+.038*(index%2?1:-1),.012*sin(u*.76))
  head.rotation.set(.037+(perry?.07:0)+.04*gesture+.036*emphasis*cos(5.4*u),-.79*front.rotation.y+.062*sin(u*.813),-.046*gesture)
  head.position.y=eyeY-rise+1.21*breath
  if(act){
   head.rotation.x+=act.down;head.rotation.y+=act.turn;head.rotation.z+=act.lean
   front.rotation.x+=act.bend;front.rotation.y+=act.turn*.28
   front.position.y-=act.bend*34
  }
  for(const {upper,lower,s} of sleeves){
   const hand=act?act.reach*(s===act.hand?1:.12):emphasis*(s===(index%2?1:-1)?1:.23)
   upper.rotation.set(.066+.016*breath-.332*hand,-s*(.06+.056*gesture),s*(.075+.019*breath+.056*hand))
   lower.rotation.set(-.238-.044*gesture-.783*hand,-s*(.075+.412*hand),-.082*s)
  }
  drive(u,talk,gesture,act)
 }
 return {root,perform,dispose(){for(const x of pool)x.dispose();root.clear()}}
}

// Build a profile only when first met. Switching conversations detaches
// the previous actor, preserving its geometry for a return visit.
export function makeActors65(){
 const root=new T.Group(),models=[]
 root.name='Last Lock / speaking cast'
 let current=-1,released=false
 function update(t=0,profile=0,active=false,act=null){
  if(released)return
  if(!Number.isInteger(profile)||!cast[profile])profile=0
  if(profile!==current){
   if(!models[profile])models[profile]=rig(profile)
   root.clear();root.add(models[profile].root)
   current=profile
  }
  models[current].perform(Number.isFinite(t)?t:0,active,act)
 }
 function dispose(){
  if(released)return
  released=true;root.removeFromParent();root.clear()
  for(const m of models)m?.dispose()
  models.length=0
 }
 return {root,update,dispose}
}
