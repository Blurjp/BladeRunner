import * as T from 'three'
import * as scope60 from './scope60.js'

// Martin Doyle. Local geometry is in millimetres, public points and
// lenses are metres. Like the other speaking rigs he faces local +Z.
export const martinViews60={
 portrait:[-.214,1.591,.953,0,1.528,.099,29],
 medium:[-.163,1.461,1.433,0,1.341,.181,37],
 hands:[-.045,1.276,.866,-.015,1.171,.367,27],
 clip:[.312,1.339,.872,.106,1.239,.131,17.8]
}
export function makeMartin60(){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=600412
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.558),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x774631,mahogany=0x4c2b23,high=0x8d523e,brass=0xd2a355
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Martin Doyle'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Martin / torso',0,978),head=node(chest,'Martin / head',0,552,32)
 const eyePoint=node(head,'Martin / sightline',0,0,81)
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
  if(a.m.name==='Canvas'){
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


 // The cheek planes are broad and the temples narrow; a shallow notch
 // at the lower lip separates it from the centre of the chin.
 const sections=[[-117,1,57,23,-8],[-115,24,81,16,-23],[-107,36,92,12,-34],
  [-93,51,95,9,-44],[-81,58,93,6,-61],[-69,62,95,6,-76],[-51,67,93,4,-86],
  [-39,71,90,1,-97],[-27,75,88,1,-103],[-8,76,84,-2,-108],[8,74,85,-3,-110],
  [22,72,86,-3,-109],[41,72,86,-3,-105],[56,71,82,-6,-103],[76,66,72,-7,-94],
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
  return b+8.37*bell(a,41,21)*bell(y,-21,19)-3.56*bell(a,50,16)*bell(y,-60,16)
   -7.72*bell(a,31,17)*bell(y,1,11)+4.94*bell(a,26,19)*bell(y,16,9)
   +3.46*bell(a,31,16)*bell(y,-11,4.71)-.95*bell(a,29,15)*bell(y,-18,3.11)
   +9.02*bell(w,0,11.67)*bell(y,-14,23.96)+20.65*bell(w,0,15.21)*bell(y,-31.43,10.58)
   +14.7*bell(abs(w),16.86,7.16)*bell(y,-37.22+.047*x,7.83)
   -3.85*bell(abs(w),14.81,7.09)*bell(y,-41.88+.055*x,2.69)
   -1.76*bell(x,0,4.24)*bell(y,-48.04,8.01)-1.94*bell(a,smile,3.38)*bell(y,-51,18)
   +5.33*bell(a,11,24)*bell(y,-57,14)-3.18*bell(y,-80,6.1)*bell(x,0,24)
   +3.22*bell(y,-95,12)*bell(x,0,22)-3.26*bell(y,-65,5.93)*bell(x,32,4.1)
   -1.41*bell(a,4.17+.03*y,2.15)*bell(y,22,12)
 }
 const portrait=mat(.528)
 const poreSize=128,dust=new Uint8Array(poreSize*poreSize*4)
 for(let i=0;i<dust.length;i+=4){
  const q=random(),r=q<.056?170+34*random():231+24*random()
  dust.set([r,r*.976+random()*6,r*.98+random()*5,255],i)
 }
 const pores=portrait.map=keep(new T.DataTexture(dust,poreSize,poreSize))
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter
 pores.needsUpdate=true

 const F=132,Ht=112,skinUv=[]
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
  const tint=hue(0x865139,0x773635,.082+.41*cheek+.55*red+.39*tired+.21*temple)
  const c=hue(tint,0x261d1d,.19*random()*ramp(-y,41,79)+.42*ramp(-y,62,98))
  return [x,y,faceZ(x,y),c,shade*(.937+.13*random())]
 },'Martin / portrait')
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

 const creases=node(head,'Martin / smile lines')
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
  for(let j=0;j<423;j++){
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
  if(r<6.17)c=hue(0x100d10,0x795036,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
  seam(brow,wool,0x201616,hair.slice(1,21),2.79,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.59-1.74
   seam(brow,wool,i%8?0x251a17:0x553c31,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Martin / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x170f12,0x25171a,0x603532,0x875041,0x5d332c,0x895348,0x93553d]
  const lower=[0x5e3328,0x6b4037,0xad7256,0x995a46,0x82513d,0x95573b,0x955a46]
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

 const lipColors=[brown,0x744034,0x763734,0x8c4940,0xa35e51,0x954f45,0x6c3333,
  0x481e20,0x200e10,0x34181b,0x3d2923,0x8c6554,0xe8e0cf,0x4b2127,0x5b2930,
  0x572a27,0x622c2a,0x6e342e,0x68342b,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Martin / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile,tremble){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(28.71+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-60.56+smile*(8.29*u*u-1.96*t)-1.21*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(6.34+bell(u,.27,.16)*2.33+round),lo=b-r*(9.11+round)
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

 // A close crop. The silver patch starts at the right temple, thinning
 // into the crown. The underside follows the skull, including the nape.
 const hair=node(head,'Martin / grey temple'),ash=0xaea695,coal=0x191518
 function scalp(a,v,h=0){
  const c=cos(a),sn=sin(a)
  const edge=60+2.47*sin(7*a)+.72*sin(34*a)-126*ramp(c,.707,-.45)+5*bell(c,.66,.17)-21*ramp(c,-.18,-.96)
  const y=mix(edge,123.96,v),x=sn*cross(y,1),r=2.43+6.3*sin(.94*PI*v)+h
  const z=c>=0?faceZ(x,y):mix(cross(y,3),cross(y,4),-c)
  const t=1-v**5
  return [x+sn*r*t,y+r*(.073+v),z+c*r*t]
 }
 const silver=(a,v)=>ramp(-sin(a+.27*v),.34,.87)*ramp(cos(a),-.51,.36)*ramp(v,.94,.23)
 sheet(hair,wool,78,25,(u,v)=>{
  const a=(u-.5)*tau
  return [...scalp(a,v),hue(coal,ash,(.106+.38*random())*silver(a,v)),.63+.58*random()]
 })
 for(let j=0;j<310;j++){
  const a=j*2.399963,v=.82*random()**1.07,phase=random()*tau
  const p=trail(7,t=>{
   const w=phase+t*5.15
   return scalp(a+.071*cos(w)-.073*t,sat(v+.061*sin(w)*(.43+v),0,.996),-.13+2.19*sin(t*PI))
  })
  const tint=hue(coal,ash,(.03+.92*silver(a,v))*random()**1.65)
  seam(hair,wool,tint,p,1.07+random()*1.63,7,4)
 }
 for(const side of S){
  const a=side*1.19
  for(let j=0;j<42;j++){
   const w=.13*random()+a,t=random()*.36
   seam(hair,wool,hue(coal,ash,silver(w,t)*random()),trail(4,u=>scalp(w-.041*u,t+.05*u-.014,2.16)),.59,4,3)
  }
 }
 // Steel reading glasses with a stepped bridge, clear lenses, spring
 // hinges and a sliver of exposed metal on the left temple.
 const frames=node(head,'Martin / steel rims',0,-2.96,102)
 const steel=0xaabac1,tin=0xd3e0dd,black=0x202025
 const glass=mat(.119)
 glass.transparent=true;glass.opacity=.085;glass.side=T.DoubleSide;glass.depthWrite=false
 const oval=x=>Math.sign(x)*pow(abs(x),.78)
 for(const s of S){
  function rim(t){
   const u=oval(cos(t*tau)),v=oval(sin(t*tau))
   return [s*(32.56+24.72*u),1.4+17.18*v+.43*u,-5.8*u-.72*u*u-1.8*v]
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
 // The guernsey uses a horizontal split purl below the shoulder and
 // an alternating diamond panel above the waterproof bib.
 const knit=0x18303b,navy=0x12232b,rib=0x314d54,lead=0x506169,saffron=0xe2a334,
  ochre=0xbc741c,canvas=mat(.59),tar=0x383632,thread=0xe8cd81
 const fibres=new Uint8Array(128*128*4)
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=4*(x+128*y)
  const value=(214+25*random()+(x%2?11:0)+(y%3?5:0))*(random()<.013?.48:1)
  fibres.set([value,value,value,255],i)
 }
 canvas.name='Canvas'
 canvas.map=keep(new T.DataTexture(fibres,128,128))
 canvas.map.wrapS=canvas.map.wrapT=T.RepeatWrapping;canvas.map.generateMipmaps=true
 canvas.map.minFilter=T.LinearMipmapLinearFilter;canvas.map.magFilter=T.LinearFilter;canvas.map.needsUpdate=true
 spindle(chest,skin,brown,[[297,59,58,7],[342,54,54,7],[407,48,46,7],[477,51,48,12]],.013)
 const body=[[-176,165,113],[-141,171,119],[-98,163,117],[-52,154,116],
  [-12,147,111],[39,144,109],[75,143,112],[112,148,119],[151,155,124],[216,167,119],
  [244,176,113],[278,185,105],[303,177,91],[319,137,77],[344,82,69],[355,65,62]]
 function surface(a,y,lift=0){
  let i=1
  while(i<body.length-1&&body[i][0]<y)i++
  const [y1,w1,d1]=body[i-1],[y2,w2,d2]=body[i],t=sat((y-y1)/(y2-y1))
  const w=mix(w1,w2,t),d=mix(d1,d2,t)
  const f=1+.011*cos(17*a-y*.038)+.004*sin(11*a+y*.051)+.009*sin(21*a+y*.028)*bell(y,19,61)
  return [(w*f+lift)*sin(a),y,(d*f+lift)*cos(a)]
 }
 sheet(chest,wool,68,31,(u,v)=>{
  const a=tau*(u-.5),y=mix(-176,355,v)
  return [...surface(a,y),hue(navy,knit,ramp(y,130,346)),.81+.21*random()]
 })
 for(let j=0;j<8;j++){
  const y=213+9.7*j
  seam(chest,wool,j%3?knit:rib,trail(35,t=>surface(2.87*t-1.435,y,1.36)),2.4,35,4)
 }
 for(let i=0;i<9;i++){
  const a=(i-4)*.226
  for(const s of S)seam(chest,wool,i%2?rib:lead,trail(9,t=>surface(a+.106*s*(1-abs(t*2-1)),226+45*t,3.3)),1.42,9,4)
 }
 const collar=node(chest,'Martin / guernsey',0,359,14)
 sheet(collar,wool,68,11,(u,v)=>{
  const a=(u-.5)*tau,r=77-27*ramp(v,.81,1)+1.61*cos(28*a)
  return [r*sin(a),-55+86*v-6*cos(a),r*cos(a),v>.18&&v<.68&&cos(a*32)>.1?rib:knit]
 })
 const bib=node(chest,'Martin / saffron bib')
 const material=(u,v,margin=0)=>{
  const y=mix(-223,210,v),a=u*(PI-(PI-.77)*ramp(y,-54,179))
  const [x,,z]=surface(a,y,12+margin+7*ramp(-y,126,221))
  const crease=4.92*cos(13*a+.025*y)+3.88*sin(16*a-.017*y)+7.28*cos(7*a+.051*y)*bell(y,-4,79)
  return [x,y,z+6+.053*max(0,26-y)+crease]
 }
 sheet(bib,canvas,68,33,(u,v)=>{
  const c=hue(ochre,saffron,.3+.6*v+.09*random())
  return [...material(u*2-1,v),hue(c,tar,ramp(v,.62,.05)*(.08+.26*random())),.84+.16*random()]
 })
 for(const side of S){
  seam(bib,canvas,ochre,trail(31,t=>material(side,t,2)),2.6,32,4)
  const [x,y,z]=material(side*.748,.963,6)
  const strap=node(bib,'Martin / strap '+side)
  const points=[[x,y,z],[side*97,236,111],[side*98,282,103],[side*93,311,78],
   [side*91,334,36],[side*95,334,-26],[side*101,310,-79],[side*87,216,-112],[side*63,-46,-143]]
  const curve=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
  const strip=(u,v,z=0)=>{
   const point=curve.getPoint(v)
   return [point.x+(u-.5)*31,point.y,point.z+z]
  }
  sheet(strap,canvas,4,32,(u,v)=>[...strip(u,v),v<.17?ochre:saffron])
  for(const t of [.04,.94])seam(strap,linen,ochre,trail(30,v=>strip(t,v,0)),2.6,32,4)
  solid(strap,linen,navy,x,y+4,z+9,36,33,8,0,.26*side)
  for(const s of S)solid(strap,metal,steel,x+side,y+4+12*s,z+14,34,4,6,0,.26*side)
  bulb(strap,metal,brass,x,y-15,z+6,5.71,5.71,4.57)
 }
 for(const v of [.957,.98,1])seam(bib,canvas,v===.98?thread:ochre,trail(33,t=>material(2*t-1,v,4)),v===.98?1.14:2.22,35)
 const pocket=(u,v,z=0)=>material((2*u-1)*mix(.37,.57,v),.493+v*.274,15+9*sin(u*PI)+z)
 sheet(bib,canvas,26,11,(u,v)=>[...pocket(u,v),hue(ochre,saffron,.28+.26*v)])
 for(const u of [.02,.974])seam(bib,linen,thread,trail(16,t=>pocket(u,t,1)),1.73,17)
 for(const v of [.03,.963])seam(bib,linen,thread,trail(28,t=>pocket(t,v,1)),1.36,29)
 for(let i=0;i<48;i++){
  const p=material(1.61*random()-.805,.06+.82*random(),3)
  const r=.62+2.16*random()**2
  bulb(bib,wet,i%3?ochre:0x91702a,...p,r,r*1.98,r*.76,.22,6,3)
 }
 const signals={eyes:eyePoint}
 // The old left glove clasp pivots around a webbing loop. Its two
 // spring jaws carry teeth and a tiny catch cut into the thumb lever.
 const loop=node(bib,'Martin / strap loop',99,291,118)
 circle(loop,metal,brass,0,0,0,10.3,2.8,23)
 const clip=signals.clip=node(loop,'Martin / glove clip',0,-9,5)
 const gold=0xf1c575,patina=0x805223
 for(const side of S){
  seam(clip,metal,brass,[[0,2,1],[side*7,-4,3],[side*5,-12,3],[side*9,-20,4]],2.42,12,7)
  solid(clip,metal,brass,side*10,-34,3,4,29,7)
  solid(clip,metal,gold,0,-36,3+side*4,19,26,3,-side*.099)
  for(let j=0;j<5;j++)solid(clip,metal,brass,(j-2)*3.68,-50,3+side*1.6,2.1,4,3)
 }
 solid(clip,metal,patina,0,-25,5,25,7,7)
 solid(clip,metal,brass,0,-30,12,14,26,3,-.28)
 bulb(clip,metal,gold,0,-25,13,3.37,3.37,1.67,0,10,6)
 for(let j=0;j<4;j++)solid(clip,metal,patina,0,-39+1.65*j,15.19-.43*j,11,.62,.96,-.28)
 signals.catch=node(clip,'Martin / catch',0,-34,12)
 for(const s of S){
  const zz=s*28,xx=s*86
  const trouser=[[80,60,67,zz,xx],[118,69,71,zz,xx],[136,65,73,zz,xx],[156,74,77,zz,xx],
   [182,67,78,zz,xx],[231,70,80,zz,xx],[281,73,77,zz,xx],[363,78,83,zz,xx],
   [401,73,86,zz+9,xx],[431,80,91,zz+13,s*102],[462,73,91,zz+11,s*102],[516,83,91,zz+9,s*98],
   [602,86,96,zz*.6+4,s*97],[746,98,109,zz*.35,s*91],[883,98,109,0,s*91]]
  spindle(rig,canvas,ochre,trouser.map(([y,w,d,z,x])=>[y,w*.918,d*.91,z,x*.94]),.054)
  seam(rig,canvas,saffron,trouser.map(([y,w,d,z,x])=>[x*.94+s*w*.913,y,z]),2.1,32)
  spindle(rig,wet,tar,[[297,72,83,zz,xx],[329,72,82,zz,xx]],.033)
  spindle(rig,wet,steel,[[323,73,84,zz,xx],[333,73,83,zz,xx]],.033)
  const boot=node(rig,'Martin / rubber boot '+s,xx,0,zz);boot.rotation.y=s*.158
  spindle(boot,wet,0x243336,[[7,59,124,39],[25,62,125,40],[44,60,119,38],[61,55,107,32],[75,53,81,19],[94,52,65],[112,61,67]])
  spindle(boot,wet,tar,[[4,62,126,40],[13,65,127,41],[24,65,128,41],[28,63,128,41]])
  spindle(boot,wet,0x976332,[[18,66,129,41],[22,66,129,41]])
  for(let j=0;j<10;j++)solid(boot,wet,tar,0,5,-60+23*j,115-abs(j-5)*8,10,12)

  spindle(boot,wet,0x273738,[[78,58,69],[121,78,84],[165,84,84],[245,88,95],[279,91,99]],.016,23)
  spindle(boot,linen,ochre,[[257,91,99],[272,92,102]],.014,23)
 }

 // A blue return ticket. There is no canvas/context dependency. The
 // type, stock fibres and security pattern share a single data texture.
 const font={
  W:'hhhllla',R:'uhhukih',E:'vgguggv',N:'hpljhhh',T:'v444444',U:'hhhhhhe',
  0:'ehjlphe',4:'26aiv22'
 }
 const paper=keep(new T.MeshStandardMaterial({roughness:.87}))
 const width=512,height=256,stock=new Uint8Array(4*width*height)
 const write=(word,x,y,scale)=>{
  for(let i=0;i<word.length;i++)for(let j=0;j<7;j++)for(let k=0;k<5;k++){
   if(!(parseInt(font[word[i]][j],32)&(16>>k)))continue
   for(let a=0;a<scale;a++)for(let b=0;b<scale;b++){
    const u=x+(6*i+k)*scale+a,v=y+j*scale+b
    stock.set([10,31,48,255],4*((height-1-v)*width+u))
   }
  }
 }
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
  const n=13*random()+5.31*sin((i+j)*.19)
  const fibre=n+11*bell(sin(.081*i+2*sin(j*.051)),.05,.26)
  const strip=j>194&&j<229
  const edge=(i>14&&i<497&&[13,14,15,180,181].includes(j))||j>13&&j<181&&[15,16,342,343,376,377,494,495].includes(i)
  const c=strip?[8,14,23]:edge?[207,229,238]:[78+fibre,150+fibre,191+fibre]
  stock.set([...c,255],4*((height-1-j)*width+i))
 }
 write('WREN',87,28,8);write('RETURN',45,99,8);write('04',392,67,8)
 paper.map=keep(new T.DataTexture(stock,width,height))
 paper.map.colorSpace=T.SRGBColorSpace;paper.map.generateMipmaps=true
 paper.map.minFilter=T.LinearMipmapLinearFilter;paper.map.magFilter=T.LinearFilter;paper.map.needsUpdate=true
 const ticket=signals.ticket=node(rig,'Martin / blue return')
 const blue=node(ticket,'Martin / stock')
 const stub=signals.crease=node(blue,'Martin / perforations',26,0,0)
 const cardBack=mat(.89)
 cardBack.side=T.BackSide
 function panel(p,a,b,offset,low=-32,high=32){
  const g=keep(new T.PlaneGeometry(b-a,high-low)),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,mix((a+offset+64)/128,(b+offset+64)/128,uv.getX(i)),mix(low+32,high+32,uv.getY(i))/64)
  const front=new T.Mesh(g,paper)
  front.position.set((a+b)/2,(low+high)/2,0);front.name='Martin / ticket print';p.add(front)
  sheet(p,cardBack,2,2,(u,v)=>[mix(a,b,u),mix(low,high,v),-.19,0x71accf])
 }
 const corner=node(stub,'Martin / torn square')
 panel(blue,-64,25.18,0)
 panel(stub,.82,28,26)
 panel(stub,28,38,26,-32,22)
 panel(corner,28,38,26,22,32)
 // Paper bridges across the perforation. The unfilled holes show the
 // scene behind the ticket. The tear line is also the hinge axis.
 for(let j=0;j<=10;j++){
  const y=-30+j*6
  for(const [p,x] of [[blue,25.59],[stub,.41]])solid(p,linen,j===1?0x101621:0x679fbb,x,y,0,.89,3.22,.26)
 }
 signals.stub=node(stub,'Martin / loose edge',32,1,0)
 signals.grip=node(ticket,'Martin / ticket grip',-58.5,-8,0)
 const mark=signals.mark=node(ticket,'Martin / graphite',-18,-13,1)
 seam(mark,linen,0x3c5260,[[0,0,0],[2.74,-3,.015],[5.03,.54,0],[10.74,6.51,0]],.76,9,5)
 // All hand inserts use the same wrist frame as the blue ticket. The
 // right glove pinches a fixed point. His free hand works in paper space.
 const flatKey=node(ticket,'Martin / flat key',-48,-9,0)
 flatKey.rotation.z=-.17
 circle(flatKey,metal,gold,0,0,0,12,3.76,32)
 circle(flatKey,metal,patina,0,0,2,13.28,.63,30)
 solid(flatKey,metal,brass,41,0,0,62,9,4)
 solid(flatKey,metal,gold,40,3,2,61,1.53,1.3)
 solid(flatKey,metal,patina,41,-1,2,59,.98,.35)
 for(let i=0;i<4;i++)solid(flatKey,metal,i%2?gold:brass,14+1.9*i,0,0,1.68,17-i*2,4)
 for(let i=0;i<6;i++){
  const h=[3,8,6,2,9,6][i]
  solid(flatKey,metal,brass,50+3.84*i,-3-h/2,0,3.93,h,3.46)
  solid(flatKey,metal,gold,50+3.84*i,-3-h,0,3.44,1,3.44)
 }
 const prints=node(ticket,'Martin / photographs'),slide=node(prints,'Martin / second negative')
 for(const right of [false,true]){
  const p=right?slide:prints
  const frame=right?0xcd813c:0xe4dfcd
  for(const s of S){
   solid(p,linen,frame,0,s*30,0,136,4,.73)
   solid(p,linen,frame,s*66,0,0,4,56,.73)
   for(let i=0;i<9;i++)solid(p,linen,0x241817,s*66,23-5.4*i,.44,2.3,2,.1)
  }
  const map=scope60.exposure60(right)
  if(map){
   // This print covers a few hundred pixels in close-up. Retain only
   // the reduced plate and release the full-size canvas after sampling.
   const plate=document.createElement('canvas')
   plate.width=1024;plate.height=448
   const context=plate.getContext('2d')
   if(context){context.drawImage(map.image,0,0,1024,448);map.image=plate}
   keep(map)
  }
  const m=keep(new T.MeshBasicMaterial({map,color:map?0xffffff:frame,transparent:right,
   depthWrite:!right,opacity:right?.78:1,blending:right?T.AdditiveBlending:T.NormalBlending}))
  const photo=new T.Mesh(keep(new T.PlaneGeometry(128,56)),m)
  photo.name=right?'Martin / amber slide':'Martin / Merrow negative'
  p.add(photo)
 }
 // The three photographed windows are live pieces of the same print
 // used in the viewer. Match the lit pane even after closing a saved scene.
 const glazing=['closed','clear'].map((id,i)=>{
  const map=scope60.pane60?.(id)??null
  if(map)keep(map)
  return keep(new T.MeshBasicMaterial({map,color:map?0xffffff:(i?0xeccd83:0x375c69)}))
 })
 const windows=[-1,0,1].map((d,i)=>{
  const pane=new T.Mesh(keep(new T.PlaneGeometry(21,21.875)),glazing[0])
  pane.position.set(d*31.375,.4375,.36)
  pane.name='Martin / window '+i
  prints.add(pane)
  return pane
 })
 const page=node(ticket,'Martin / letter'),flap=node(page,'Martin / fold')
 const ivory=0xf6e7c6,graphiteInk=0x3e4251
 for(const s of S){
  const parent=s<0?page:flap
  solid(parent,linen,ivory,s*34.55,0,0,69,88,.43)
  for(let i=0;i<5;i++)solid(parent,linen,0xb3bec0,s*34.55,26-13*i,.29,69,.32,.078)
  solid(parent,linen,0xcbba9d,s*.53,0,.282,.83,88,.08)
 }
 const envelope=node(ticket,'Martin / envelope')
 solid(envelope,linen,ivory,0,0,0,140,76,.69)
 for(const s of S){
  seam(envelope,linen,0x9c8160,[[s*70,37,.68],[s*12,1,.68],[s*4,-1,.68],[0,-1,.68]],.57,16,4)
  seam(envelope,linen,0xc5a882,[[s*69,-37,.68],[s*29,-1,.68],[s*20,5,.68]],.41,9,4)
 }
 circle(envelope,linen,0xb14e36,0,4,1,7.8,.73)
 bulb(envelope,linen,0xa24f35,0,4,.6,6.7,6.7,.74)
 const drawing=node(page,'Martin / thumb drawing')
 const thumbLines=[
  [[-46,-28],[-40,-16],[-41,-4],[-28,2],[-21,10],[-12,17],[-2,20],[6,17],[5,11],[-6,6],[-9,2],[4,4],[15,6],[32,5],[35,2],[32,-1],[8,-4]],
  [[23,0],[35,-1],[35,-6],[3,-11]],[[12,-10],[30,-7],[31,-12],[26,-15],[6,-17]],
  [[5,-17],[23,-15],[26,-20],[13,-24],[-3,-25],[-27,-36]],
  [[-15,15],[-9,14],[-6,9],[-7,5]], [[-19,12],[-15,10],[-13,5],[-13,0]],
  [[-11,17],[-8,17],[-6,16],[-7,14]], [[1,18],[-4,15],[-3,13],[3,12]],
  [[-26,2],[-15,-3],[-12,-9],[-20,-19]]
 ]
 for(const line of thumbLines)seam(drawing,linen,graphiteInk,line.map(([x,y])=>[x,y,.9]),.46,14,4)
 // A single continuous contour for his boat. The pencil follows each
 // segment of the actual ink mesh in the same frame in which it appears.
 const hull=[[-47,-11],[-35,-26],[31,-26],[45,-13],[-45,-11],[-24,-11],[-24,-6],
  [-25,17],[-28,20],[-25,23],[-22,20],[-24,17],[-24,6],[-21,9],[-17,10],
  [-7,9],[-4,7],[-9,5],[-23,6],[-23,0],[23,0],[23,6],[-12,6],[-10,5],
  [-10,0],[-9,-3],[21,-3],[22,12],[20,14],[23,16],[25,14],[23,12],[23,-12],
  [-5,-11],[-5,-5],[-23,-5],[-23,-11],[-9,-11],[-9,-22],[3,-22],
  [4,-11],[3,-20],[6,-23],[15,-23],[17,-20],[14,-17],[9,-17],[6,-20],
  [23,-20],[29,-21],[34,-18],[34,-14],[45,-14],[35,-23],[29,-26],[38,-29],[47,-27]]
 // Compact pen alphabet. Each path retains its own pen lift and timing.
 const hand={
  A:'002640 1031',I:'0656 3620 0040',a:'4304140110304244 443040',
  c:'43140301103041',h:'0610 122434433040',i:'132130 1615',r:'1300 022434',
  s:'43140332211000',o:'341403011030414334',n:'1300 022434433040',t:'360120 0434',
  w:'140021334053',y:'040110304244 4420',f:'46361100 0434',g:'4314030110304340',
  e:'024234140301103041',d:'3414030110304640',"'":'2624','.':'1011'
 }
 function script(words,x,y,k){
  const paths=[]
  for(const letter of words){
   if(letter===' '){x+=3*k;continue}
   for(const row of hand[letter].split(' ')){
    const pts=[]
    for(let i=0;i<row.length;i+=2){
     const h=Number(row[i+1]),w=Number(row[i])
     pts.push([x+k*(w+.18*h),y+k*h])
    }
    paths.push(pts)
   }
   if(letter==='y'||letter==='g')paths.push([[x+2*k,y],[x+k,y-2*k],[x-k,y-2*k]])
   x+=k*('it.'.includes(letter)?3.7:5.7)
  }
  return paths
 }
 function strokePath(parent,label,paths,reverse=false){
  const b=make(parent,linen,label),segments=[]
  let length=0
  for(const line of paths){
   for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[u,v]=line[i],d=hypot(u-x,v-y)
    if(d<.001)continue
    const n=Math.ceil(d/1.22),dx=.51*(y-v)/d,dy=.51*(u-x)/d
    for(let j=1;j<=n;j++){
     const X=mix(x,u,j/n),Y=mix(y,v,j/n),at=b.X.length/3
     for(const f of [(j-1)/n,j/n])for(const s of [-1,1])
      emit(b,(mix(x,u,f)+s*dx)*(reverse?-1:1),mix(y,v,f)+s*dy,reverse?-1.03:1.03,graphiteInk)
     b.I.push(at,at+2,at+1,at+1,at+2,at+3)
     length+=d/n
     segments.push([length,X,Y])
    }
   }
  }
  const geo=finish(b)
  return (progress,tip)=>{
   if(progress<0){geo.setDrawRange(0,0);return}
   let i=0
   while(i+1<segments.length&&segments[i][0]<progress*length)i++
   const [,x,y]=segments[i]
   geo.setDrawRange(0,(i+1)*6)
   tip?.set(x,y,1.52)
  }
 }
 const boat=strokePath(page,'Martin / boat',[hull])
 const inside=strokePath(page,'Martin / first sentence',[
  ...script("I wasn't",-55,15,1.23),...script("frightened.",-61,-22,1.02)])
 const outside=strokePath(flap,'Martin / reply',script("I was.",-53,4,1.72),true)
 const chair=strokePath(envelope,'Martin / address',script('A chair is on its way.',-59,-20,1.12))
 // Both hands are positioned from the ticket. The left index tracks
 // the edge of the perforated stub or the end of the pencil stroke.
 const right=node(rig,'Hand right'),left=node(rig,'Hand left')
 const pencil=signals.pencil=node(left,'Martin / pencil',-19,1,-6)
 pencil.rotation.z=-PI*.5+.081
 spindle(pencil,linen,0x1f2c31,[[0,0,0],[3,1.17,1.17]],0,8)
 spindle(pencil,linen,0xdebb85,[[3,1.12,1.12],[11,3.84,3.84]],0,8)
 spindle(pencil,linen,0xb5512b,[[11,3.88,3.88],[59,3.88,3.88],[61,0,0]],0,6)
 const axis=new V(0,1,0)
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left',hand=R?right:left
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side)
  spindle(upper,wool,knit,[[-45,0,0],[-36,34,27],[-21,52,49],[12,64,67],[45,63,64],
    [78,59,62],[101,62,63],[121,60,57],[149,59,62],[182,59,58],[236,47,49],[266,49,44],
    [293,42,42],[303,34,35],[312,0,0]],.042)
  for(let j=0;j<4;j++)spindle(upper,wool,j===1?lead:rib,[[54+5*j,65,65],[57+5*j,65,65]],.031,20)
  spindle(fore,wool,knit,[[-48,0,0],[-32,36,32],[-14,43,44],[7,47,49],[33,51,53],[49,47,49],
   [59,52,52],[91,46,47],[125,42,41],[138,47,46],[156,42,43],[167,39,39],[179,41,42],[196,37,37]],.048)
  spindle(fore,wool,navy,[[186,39,39],[190,44,45],[196,45,44],[206,39,39],[222,37,36],[222,26,25]],.046)
  for(let j=0;j<17;j++){
   const a=j*tau/17
   seam(fore,wool,j%2?rib:knit,[[44*sin(a),196,44*cos(a)],[37*sin(a),219,37*cos(a)]],1.73,4,4)
  }
  spindle(fore,skin,brown,[[209,28,22],[235,27,25],[253,27,24],[264,20,18]],.014)
  const palm=node(hand,'Martin / '+side+' palm',s*71,-22,-22)
  const form=(a,x)=>{
   const k=ramp(x,-52,-31)*ramp(x,66,49),sn=sin(a)
   const d=24+3*bell(x,15,28)-3*bell(sn,.29,.44)*bell(x,-9,22)-1.27*bell(x,-17+14*sn,1.78)
   return [s*x,-.076*x+(38-11*ramp(x,-4,49))*sn*k,-.18*x+d*k*cos(a)]
  }
  sheet(palm,skin,25,16,(u,v)=>[...form(tau*(u-.5),118*v-52),brown,.88+.12*random()],'',s>0)
  bulb(palm,skin,brown,42*s,-6,-9,32,29,26,.31*s,15,9)
  for(let i=0;i<3;i++){
   const y=-14-i*17.6,r=9.12-.48*i,d=[17,21,32][i]
   const pts=[[s*69,y,-12],[s*46,y+1,5],[s*(d+8),y-2,11],[s*d,y-5,3],[s*(d+2),y-8,-11]]
   seam(hand,skin,brown,pts,r,14,8)
   for(let j=1;j<4;j++)bulb(hand,skin,j===1?high:brown,...pts[j],r,r,r,0,8,5)
   bulb(hand,skin,brown,...pts[4],r,r,r,0,9,6)
  }
  // The thumb is in front of the ticket, with the fingers behind it.
  const thumb=signals[side]=node(hand,'Martin / '+side+' thumb')
  const tint=0xaf775d
  seam(thumb,skin,brown,[[s*83,-13,-26],[s*48,9,-14],[s*25,12,6],[s*8,2,11]],11.12,19,9)
  bulb(thumb,skin,high,s*7,.94,11,12,10.84,10.13,-s*.51)
  bulb(thumb,skin,tint,s*5.7,2.12,19.83,7.53,6.44,2.08,-s*.38)
  seam(thumb,skin,mahogany,[[s*14,6,18],[s*16,.93,19.21],[s*19,-4.12,12]],.45,6,4)
  seam(hand,skin,brown,[[s*65,7,-19],[s*41,10,-14],[s*21,6,-11],[s*6,0,-11]],9.56,17,9)
  bulb(hand,skin,brown,s*5,0,-11,10.2,10.14,10.13)
  for(let i=0;i<13;i++){
   const p=form((random()-.5)*1.74,(random()-.5)*54)
   bulb(palm,skin,mahogany,...p,1.26,.74,.28,.31,5,3)
  }
  const wristGuide=signals[side+'Wrist']=node(hand,'Wrist '+side,120*s,-26,-31)
  const wrist=new V(),shoulder=new V(),elbow=new V(),dir=new V(),pole=new V()
  const bind=new V(s*162,272,7)
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  return function drive(beat){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   wrist.copy(wristGuide.position).applyQuaternion(hand.quaternion).add(hand.position)
   dir.subVectors(wrist,shoulder)
   const a=271,b=248,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.69+.076*beat),-1.14,-.53)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 for(const b of parts.values())finish(b)
 parts.clear()
 const moods={quiet:[.08,.05,.062,.014],guarded:[-.63,-.176,.246,-.023],
  warm:[.49,.98,.138,.064],hurt:[.82,-.47,.137,.037]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 const gestures=['rest','listen','mark','rub','offer','withdraw','fold']

 const target=new V(),end=new V()
 let last=null,disposed=false,active='',began=0,graphite=0,initialMark=0
 function step(t,{line=null,speaking=false,mouth=null,look=null,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))

  if(!Number.isFinite(t))return
  const self=line?.actor==null||line.actor===91

  const prop=line?.prop
  const insert=['letter','boat','thumb','photographs','turn','envelope','key'].includes(prop)
  const writing=prop==='letter'||prop==='boat'||prop==='envelope'
  const gesture=writing?'mark':insert?(prop==='turn'?'fold':'offer'):
   !self?'listen':gestures.includes(line?.gesture)?line.gesture:'rest'
  const cue=insert?prop:gesture
  if(cue!==active||t<last||last===null){
   began=t
   active=cue
   initialMark=graphite
   if(!line||t<last||gesture==='mark')graphite=0
  }
  const age=t-began
  const emotion=self?line?.emotion??line?.mood:'quiet'
  for(const n of gestures)g[n]=blend(n,+(gesture===n),6.21)
  const voice=+(self&&speaking),beat=.48*sin(2.4*t)+.34*sin(1.43*t)+.18*cos(4.22*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=Object.hasOwn(moods,emotion)?moods[emotion]:moods.quiet
  let h=.12*sin(.47*t),v=-.09+.06*cos(.56*t)
  if(look?.isVector3){
   root.worldToLocal(loc.copy(look))
   h=atan2(loc.x,loc.z-.115)/.88
   v=atan2(loc.y-1.530,hypot(loc.x,loc.z-.115))/.56
  }

  const hurt=blend('hurt',+(emotion==='hurt'),4.3)
  const motion=.5+.5*sin(2.41*t),trace=.5-.5*cos(2.53*t)
  const attention=insert&&prop!=='key'?.85:g.mark+.89*g.rub+.81*g.fold+.32*g.withdraw
  const tremor=hurt*(.61*sin(18*t)+.39*cos(23.4*t))
  h=sat(h*(1-.83*attention)+.08*g.listen-.19*attention+.07*g.mark*sin(2.53*t),-1,1)
  v=sat(v*(1-.84*attention)-.96*attention-.19*g.offer-.20*hurt,-1,1)
  const focus=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.053*Math.tanh(3*sin(t*1.27)+1.84*cos(t*3.54)),vertical=blend('vertical',v,23)
  const tick=t%8.21,blink=max(bell(tick,2.18,.079),bell(tick,6.18,.069),.76*bell(tick,6.44,.082))
  const aperture=sat((1-blend('tight',tight)-.11*max(0,-pitch)-.07*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.15*effort+.094*tremor,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.16:.82)+S[i]*(.12*beat+.32*g.listen)-.09*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.37*sin(15.42*t)+.24*cos(26.78*t)+.13*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  // One corner lifts first. A laugh reaches the eyes before he
  // lets the smile settle and turns the paper over.
  const flare=emotion==='warm'?bell(age,.47,.34):0
  const catchBreath=prop==='thumb'?bell(age,1.27,.124):0
  const grin=blend('smile',smile*(.82+.35*flare)+.056*effort+.035*tremor-.41*catchBreath,14)

  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),grin,.61*tremor*open)
  chest.position.set(2.8*sin(t*.63),978+3.18*sin(1.31*t)+hurt*sin(2.74*t),1.7*cos(.83*t))
  chest.rotation.set(.007+.017*effort+.043*attention+.05*g.offer+.021*g.listen,
   .054*focus-.026*g.listen-.048*attention,.014*beat-.027*g.listen,'YXZ')
  head.rotation.set(-.42*pitch+.023*voice*beat+.011*open+.018*g.listen+.01*cos(2.82*t),
   .47*focus+.013*cos(t*1.46)-.061*g.listen,blend('lean',roll,4)-.073*g.listen+.013*sin(.77*t)-.04*g.withdraw,'YXZ')

  // Keep the clip and the ticket in separate planes of focus. The
  // enamel lever swings a little later than his shift in weight.
  clip.rotation.set(.081*sin(t*4.43),.057*beat,-.088+.151*beat-.096*g.withdraw)
  const work=g.mark+g.rub+g.fold
  ticket.position.set(-21+4.36*beat+13*work+19*g.offer-34*g.withdraw,
   1152+52*g.offer+18*work-12*g.withdraw+4.1*sin(1.61*t)+1.16*tremor,
   319+45*work+129*g.offer-53*g.withdraw+3.77*beat)
  ticket.rotation.set(-.161+.051*beat-.19*g.offer,.09*beat+.22*g.withdraw-.08*g.offer,
   .086*beat+.031*sin(1.26*t)+.13*g.listen-.29*g.withdraw,'YXZ')
  const turn=.5-.5*cos(3.81*age)
  const turning=prop==='turn',tearing=turning&&line.at!=='return-title'
  if(insert&&prop!=='key'){
   ticket.position.set(-15+3*beat,1164+4*motion,358+7*beat)
   ticket.rotation.set(-.181+.014*beat,.08*beat,.052*beat,'YXZ')
  }
  blue.visible=!insert||turning
  flatKey.visible=prop==='key';prints.visible=prop==='photographs'
  page.visible=prop==='boat'||prop==='letter'||prop==='thumb'
  envelope.visible=prop==='envelope';drawing.visible=prop==='thumb'
  stub.rotation.y=turning?0:-.096-.051*beat-g.fold*(.131+1.78*turn)
  blue.rotation.x=tearing?4*PI*ramp(age,.22,2.41):turning?.38*beat+2*PI*ramp(age%9,3.58,4.91):0
  const rip=ramp(age,2.66,3.03)
  corner.visible=!tearing||age<3.16
  corner.position.set(tearing?rip*31:0,tearing?rip*8:0,0)
  if(prints.visible){
   const pane=line.pane??1
   for(let i=0;i<3;i++)windows[i].material=glazing[+(i===pane)]
   slide.position.set(39*(1-ramp(age,.26,1.82)),0,2.12)
  }
  flap.position.z=prop==='letter'?1.72*ramp(age,1.88,2.44):0
  flap.rotation.y=prop==='boat'?-2.88*(1-ramp(age,.01,.61)):prop==='letter'?-.995*PI*ramp(age,1.88,2.52):0
  right.position.copy(signals.grip.position).applyQuaternion(ticket.quaternion).add(ticket.position)
  right.quaternion.copy(ticket.quaternion)
  right.rotateZ(-.06*beat)
  left.position.set(88+13*trace+9*g.offer+31*g.withdraw,1127+7.9*motion+11*g.listen,
   298-43*g.withdraw+5*beat)
  left.rotation.set(.11+.083*beat,-.12+.072*work,.14-.066*trace-.16*work)
  if(g.fold>0){
   target.copy(signals.stub.position).applyQuaternion(stub.quaternion).add(stub.position)
   target.applyQuaternion(ticket.quaternion).add(ticket.position)
   left.position.lerp(target,g.fold)
   left.rotateY(stub.rotation.y*.24*g.fold)
  }
  const stroke=ramp(age,.46,.98),back=1-ramp(age,1.02,1.52)
  if(gesture==='mark'&&!insert)graphite=stroke
  if(gesture==='rub')graphite=initialMark*(1-stroke)
  mark.visible=!insert&&graphite>.02
  mark.scale.x=max(.01,graphite)
  pencil.visible=g.mark>.25
  if(g.mark>0){
   const x=10.74*stroke
   const y=x<2.74?-3*x/2.74:x<5.03?mix(-3,.54,(x-2.74)/2.29):mix(.54,6.51,(x-5.03)/5.71)
   target.set(x,y,.17).add(mark.position)
   target.applyQuaternion(ticket.quaternion).add(ticket.position)
   target.sub(end.copy(pencil.position).applyQuaternion(left.quaternion))
   left.position.lerp(target,g.mark*back)
  }
  if(g.rub>0){
   target.set(-18+13.6*sin(7.11*age),-13+4*turn,0)
   target.applyQuaternion(ticket.quaternion).add(ticket.position)
   left.position.lerp(target,g.rub*back)
  }
  if(insert){
   pencil.visible=writing
   const foldFront=prop==='letter'&&age<2.46
   boat(prop==='boat'&&age>.66?ramp(age,.67,3.13):-1,target)
   inside(prop==='letter'&&age>.21?ramp(age,.21,1.84):-1,foldFront?target:null)
   outside(prop==='letter'&&age>2.56?ramp(age,2.56,3.46):-1,target)
   chair(prop==='envelope'&&age>.17?ramp(age,.17,2.58):-1,target)
   if(prop==='key')target.set(108,-17,-51)
   else if(prop==='thumb')target.set(mix(57,3,ramp(age,.14,1.12)),13,1.52)
   else if(turning&&!tearing)target.set(57,0,1.36)
   else if(tearing)target.set(57+31*rip,26*ramp(age,2.25,2.56)+8*rip,1.36)
   else if(prop==='photographs')target.set(slide.position.x+57,-7,2.11)
   else if(prop==='boat'&&age<=.66)target.set(-47,-11,3.53)
   else if(prop==='letter'&&age<=.21)target.set(-55,15,2.3)
   else if(prop==='letter'&&age>=1.88&&age<=2.56)target.set(-52,3,21.4)
   else if(prop==='envelope'&&age<=.17)target.set(-59,-20,1.52)
   if(prop==='letter'&&age>2.56)target.z+=2.54
   if(writing)target.z+=7*ramp(age,prop==='boat'?3.14:prop==='letter'?3.49:2.61,3.9)
   target.applyQuaternion(ticket.quaternion).add(ticket.position)
   if(writing)target.sub(end.copy(pencil.position).applyQuaternion(left.quaternion))
   left.position.copy(target)
  }
  for(const move of arms)move(beat)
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
 return {root,step,eyes,contact,views:martinViews60,dispose}
}
