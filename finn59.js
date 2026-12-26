import * as T from 'three'

// Finn Doyle, yard mechanic. Local geometry uses millimetres. Contact
// markers and the three close cameras use metres like the Bridge Street rig.
export const finnViews59={
 portrait:[-.131,1.721,.961,0,1.637,.123,30.8],
 medium:[-.215,1.578,1.504,0,1.397,.198,37.4],
 hands:[.018,1.278,.861,-.025,1.211,.372,27]
}
export function makeFinn59(){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=590908
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.558),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0xc68d6f,mahogany=0x895242,high=0xd19775,brass=0xc6984d
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Finn Doyle'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Finn / torso',0,1024),head=node(chest,'Finn / head',0,613,43)
 const eyePoint=node(head,'Finn / sightline',0,0,81)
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


 // A long bony face with a squared jaw, thin cheeks and one higher ear.
 // The last two dimensions describe the temple and the nape.
 const sections=[[-131,2,55,34,1],[-128,27,89,19,-14],[-120,43,99,9,-26],
  [-103,57,101,7,-45],[-87,66,98,6,-62],[-71,72,95,4,-81],[-56,74,91,3,-93],
  [-39,76,88,2,-105],[-25,79,86,1,-112],[-6,80,85,0,-116],[6,79,88,0,-117],
  [18,79,89,0,-118],[32,78,87,1,-117],[53,77,84,-2,-114],[71,73,76,-6,-108],
  [85,66,67,-7,-97],[97,55,49,-13,-86],[108,41,28,-14,-67],[116,23,6,-15,-47],[119,1,-19,-19,-19]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }


 // The bridge healed with a second, sideways ridge. The tip sits to the
 // right of the philtrum and the higher nostril is slightly compressed.
 const nose=y=>7.7*bell(y,-14,15)+2.61*bell(y,-37,7)
 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1),b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.449))
  const w=x-nose(y)
  const jaw=-3.21*bell(x,1,5.2)*bell(y,-110,8.9)
  const fold=23-.39*(y+41)
  return b+jaw+8.37*bell(a,41,20)*bell(y,-25,23)-4.05*bell(a,56,16)*bell(y,-61,16)
   -8.65*bell(a,32,18)*bell(y,1,12)+6.37*bell(a,27,23)*bell(y,14,9)
   +4.02*bell(a,31,15)*bell(y,-12,4.2)-1.95*bell(a,29,15)*bell(y,-17,3.1)
   +14.81*bell(w,0,10.8)*bell(y,-13,27.6)+5.42*bell(w,0,12.7)*bell(y,-6.2,5.71)
   +26.07*bell(w,0,12.88)*bell(y,-32.3,11.12)
   +13.8*bell(w,x<0?-14.1:13.6,7.6)*bell(y,-37.6-.11*x,7.95)
   -3.86*bell(abs(w),13,6.9)*bell(y,-43.67-.12*x,2.37)
   -2.71*bell(x,0,4.2)*bell(y,-51.5,9)-2.91*bell(a,fold,3.31)*bell(y,-58,20)
   +4.13*bell(a,9,22)*bell(y,-59,15)-3.27*bell(y,-84,6.1)*bell(x,0,29)
   +2.52*bell(y,-99,12)*bell(x,0,21)-2.61*bell(y,-68,6.4)*bell(x,32,5.1)
   -1.06*bell(a,4.3+.11*y,1.86)*bell(y,22,13)
   -1.1*bell(a,36,21)*bell(y,39+2.3*sin(.099*x),1.18)
 }
 const portrait=mat(.578)
 const poreSize=128,dust=new Uint8Array(poreSize*poreSize*4)
 for(let i=0;i<dust.length;i+=4){
  const q=random(),r=q<.056?170+34*random():231+24*random()
  dust.set([r,r*.976+random()*6,r*.98+random()*5,255],i)
 }
 const pores=portrait.map=keep(new T.DataTexture(dust,poreSize,poreSize))
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter
 pores.needsUpdate=true

 const F=138,Ht=110,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  // Pack most of the angular samples around the nose and eyelids.
  const angle=(u-.5)*tau,a=angle-.57*sin(angle),y=-131+250*v
  const x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(a*1.61,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.83]
  const cheek=bell(s,46,20)*bell(y,-32,22)
  const red=bell(x-nose(y),0,22)*bell(y,-34,14)
  const tired=bell(s,33,19)*bell(y,-9,13),temple=bell(s,65,15)*bell(y,24,26)
  const chops=ramp(s,48,73)*ramp(-y,9,39)*ramp(y,-106,-93)
  const shadow=.25*ramp(-y,47,77)+.12*bell(s,21,15)*bell(y,-55,9)
  const shade=1-.27*tired-.14*temple-.26*bell(s,11,12)*bell(y,-43-.09*x,4)
   -.15*bell(s,23-.39*(y+41),2.61)*bell(y,-58,23)-.26*bell(y,-85,6)*bell(s,0,22)-.4*ramp(-y,111,128)-.18*ramp(y,53,88)
   -.13*bell(y,36+2.3*sin(.099*x),1.6)*bell(s,12,33)
  const tint=hue(0xcb997c,0xb05343,.086+.59*cheek+.73*red+.39*tired+.15*temple)
  const c=hue(tint,0x483f3a,shadow+.63*chops+.19*random()*ramp(-y,44,88))
  return [x,y,faceZ(x,y),c,shade*(.947+.106*random())]
 },'Finn / portrait')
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

 const creases=node(head,'Finn / weather lines')
 const vein=0xaf7460,peach=0xd7a183
 for(const side of S){
  const sy=side===1?-6:-10
  bulb(head,skin,0xbb745c,80*side,sy,-6,14.6,33,17,-.18*side)
  bulb(head,skin,0x895044,85*side,sy-2,6,7.54,21,6)
  seam(head,skin,high,[[side*80,sy+14,10],[side*87,sy+26,5],[side*92,sy+18,6],
   [side*87,sy-7,9],[side*79,sy-22,11]],2.18,20)
  bulb(head,skin,0xc5866b,side*80,sy-23,5,7.6,10.6,9.3)
  stroke(head,0x4d231f,trail(13,t=>[1.8+side*(4+12*t),-44.1+2.39*sin(t*PI)-side*1.53*t]),1.18,.37)
  stroke(head,vein,trail(15,t=>[side*(18.8+2.31*sin(PI*t)),-34.1-9*t]),.47)
  stroke(creases,vein,trail(15,t=>[side*(21+16*t+.87*sin(PI*t)),-44-31*t+.92*side]),.53)
  stroke(creases,0xc4826b,trail(11,t=>[side*(31+3*t+.92*sin(PI*t)),-66-16*t]),.49,.34)
  for(let j=0;j<3;j++){
   stroke(creases,j?vein:0x8b5849,trail(12,t=>[side*(47+13*t),1.8-2.27*j-(9-4.8*j)*t*t]),.35)
   stroke(creases,j===1?0xad6e60:vein,trail(14,t=>[side*(16+36*t+j*1.2),-8-2.72*j-4.3*sin(PI*t)-.63*t]),.24)
  }
  stroke(creases,0xaf7564,trail(12,t=>[side*(5+2.1*sin(t*PI)),13+18*t+2.3*side]),.47)
  for(let j=0;j<40;j++){
   const x=side*(12+random()*52),y=-16-random()*28,r=.19+random()**3*1.2
   bulb(head,skin,hue(0x975347,high,random()*.75),x,y,faceZ(x,y)+.12,r,r*.72,.23,0,5,3)
  }
 }
 for(let j=0;j<4;j++){
  const line=t=>[(t-.5)*(106-j*8),28+j*8.4+1.93*sin(9*t+.46*j)+.77*cos(t*21)]
  stroke(creases,j===2?vein:0xbb8165,trail(28,line),.31-j*.036,.07)
  stroke(creases,peach,trail(26,t=>{const [x,y]=line(t*.85);return [x,y+.96]}),.18)
 }
 // Pale amber near the pupil, green-grey at the outer ring.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe2d8cb,0x75433c,(r/19)**1.7)
  if(r<6.17)c=hue(0x1f211c,r<4.8?0xbfa061:0x738660,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<2.99)c=0x100d10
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
   const x=s*(7+51*t),y=13.7+4.81*sin(t*2.44)-18.5*(t-.49)**2*t+(s===1?1.86:0)+t*2.3
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x513e32,hair.slice(1,21),2.66,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*4.79-2.39
   seam(brow,wool,i%4?0x4c3c32:0xb9a894,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.61,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Finn / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x462822,0x6f4539,0xbb7e65,0xc38c71,0x935a47,0xbe8469,0xcb9270]
  const lower=[0x895243,0x946358,0xcc9875,0xba7664,0xa26856,0xca8369,0xc1886e]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.81+t*16.05)*s,y=-.87*t-.71,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+4.36*raise;brow.rotation.z=-s*.147*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.51*open+.73*v),bot=y+a*(-2.15-2.94*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+.75+a*(4.22-1.53*(2*f-1)**2))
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


 const lipColors=[brown,0xbd846c,0xaf6b5e,0xbd6b63,0xc2796f,0xae6962,0x964e46,
  0x693332,0x29191a,0x341718,0x45302a,0x9d8279,0xe6d8ba,0x5d302c,0x763e37,
  0x98584d,0xa55f54,0xa86b5e,0xb1765f,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Finn / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile,tremble){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(30.97+wide*3.19-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.81),line=-65.3+smile*(6.35*u*u+2.94*t)-2.46*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(4.98+bell(u,.28,.16)*1.9+round),lo=b-r*(7.21+round)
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

 // A receding cap with uneven curls swept toward his right, silver
 // behind the ears. Short whiskers follow the lower jaw instead.
 const hair=node(head,'Finn / curls'),chops=node(head,'Finn / side whiskers')
 const ash=0x817369,salt=0xc2b7a6,coal=0x483a32
 function scalp(a,v,h=0){
  const c=cos(a),s=sin(a)
  const edge=88+9*bell(c,.846,.116)-128*ramp(c,.79,-.39)-30*ramp(c,-.12,-.94)
   -4*bell(s,0,.21)+1.47*sin(11*a)
  const y=mix(edge,118.94,v),x=s*cross(y,1)
  const z=c>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-c)
  const rise=1.1+3.6*sin(PI*v)+h
  return [x+rise*s*(1-v*v),y+rise*v,z+rise*c*(1-v*v)]
 }
 sheet(hair,wool,64,22,(u,v)=>{
  const a=tau*(u-.5)
  return [...scalp(a,v),hue(coal,salt,.11+.39*(1-v)*abs(sin(a))),.68+.41*random()]
 })
 for(let i=0;i<196;i++){
  const a=(i*.61803398%1-.5)*tau,t=.08+.84*random(),phase=random()*tau
  const spread=.089+.079*random(),h=2+random()*4.5
  const coil=trail(8,u=>{
   const angle=phase+5.46*u
   const q=a-.19*u+spread*sin(angle)
   return scalp(q,sat(t+.07*cos(angle)+.056*u,-.023,.99),.1+h*sin(u*PI))
  })
  seam(hair,wool,hue(coal,salt,.07+.42*random()**2+.32*(1-t)*abs(sin(a))),coil,1.24+random()*1.62,8,4)
  if(i%5===0)seam(hair,wool,salt,coil.map(([x,y,z])=>[x+2.4*sin(a),y+3.2*t,z+2.36*cos(a)]),.52,8,3)
 }
 for(const s of S){
  // The mutton chops begin at the temples and fan forward on the jaw.
  const side=(u,v)=>{
   const angle=1.34+.36*u-(.37+.34*(1-u))*ramp(v,.31,1)+.036*cos(v*28+u)
   const y=18-.7*sin(11*u)-v*(102+13*sin(3.3*u))
   const x=sin(angle)*cross(y,1)*s
   const z=cos(angle)>0?faceZ(x,y):cross(y,3)+cos(angle)*82
   return [x+2.13*s,y,z+1.12]
  }
  sheet(chops,wool,12,17,(u,v)=>[...side(u,v),hue(0xb4836d,coal,.5+.34*u-.23*v),.6+.47*random()],'',s>0)
  for(let j=0;j<139;j++){
   const u=random(),v=random()
   const [x,y,z]=side(u,v),d=4+random()*9
   seam(chops,wool,hue(coal,salt,random()**1.62),
    [[x,y,z],[x+s*(2.5-4*v),y-.58*d,z+3.1],[x+s*(2-7*v),y-d,z+2+4*v]],.71+.78*random(),3,3)
  }
  const stubble=make(chops,wool)
  for(let j=0;j<310;j++){
   const x=(7+49*random())*s,y=-49-68*random()
   if(abs(x)>cross(y,1)-5||abs(x)<34&&abs(y+66)<12)continue
   const z=faceZ(x,y),color=hue(0x795849,0xb19f89,random()**2)
   const off=stubble.X.length/3
   emit(stubble,x-.58,y,z,color);emit(stubble,x-.5+s*.91,y-1.4-2.5*random(),z+2.18,color)
   emit(stubble,x+.58,y,z,color)
   stubble.I.push(off,off+1,off+2)
  }
 }
 const canvas=mat(.81),yellow=0xc28a29,deep=0x775023,mud=0x43382a,dark=0x263034,
  wine=0x682e3b,trim=0xb5bb9a,stitch=0xd5bc76,slate=0x394953
 // A worn canvas weave. Anchor the grain to each rigid section, so
 // sleeves carry it with them when they move past a work light.
 const fibres=new Uint8Array(128*128*4)
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const i=4*(x+128*y),grain=218+random()*21+(x%2?9:0)+(y%3?6:0)
  const shade=grain*(random()>.014?1:.49)
  fibres.set([shade,shade,shade,255],i)
 }
 canvas.name='Canvas'
 canvas.side=T.DoubleSide
 canvas.map=keep(new T.DataTexture(fibres,128,128))
 canvas.map.wrapS=canvas.map.wrapT=T.RepeatWrapping;canvas.map.generateMipmaps=true
 canvas.map.minFilter=T.LinearMipmapLinearFilter;canvas.map.magFilter=T.LinearFilter;canvas.map.needsUpdate=true
 const body=[[-241,215,156],[-204,221,163],[-167,219,165],[-138,207,155],
  [-79,216,157],[-40,223,166],[3,215,167],[57,214,165],[99,211,162],
  [123,214,152],[169,211,154],[209,214,151],[253,222,142],[300,231,131],
  [348,224,106],[367,203,96],[390,132,83],[412,72,73]]
 function surface(a,y,lift=0){
  let i=1
  while(i<body.length-1&&body[i][0]<y)i++
  const [y1,w1,d1]=body[i-1],[y2,w2,d2]=body[i],t=sat((y-y1)/(y2-y1))
  const w=mix(w1,w2,t),d=mix(d1,d2,t)
  const f=1+.029*sin(a*19+y*.021)+.018*cos(a*11-y*.033)+.03*sin(a*7+.042*y)*bell(y,-108,103)
   +.015*sin(a*33+.015*y)*bell(y,206,123)
  return [(w*f+lift)*sin(a),y,(d*f+lift)*cos(a)]
 }
 const grime=(a,y)=>.22*bell(a,.76,.39)*bell(y,-118,49)+.33*bell(a,-.59,.21)*bell(y,262,35)
  +.39*bell(a,-.56,.29)*bell(y,-9,96)+.33*bell(a,1.1,.25)*bell(y,294,42)
  +.44*ramp(-y,129,243)*(.4+.52*random())
 const split=y=>.017+.529*ramp(y,94,424)
 const jacket=node(chest,'Finn / oilskin')
 // The pullover is a separate layer behind the parted zipper.
 spindle(chest,skin,brown,[[348,73,62,7],[412,64,62,8],[468,58,53,7],[499,54,48,4],[532,51,49,6],[564,46,43,11]],.012,30)
 sheet(chest,wool,28,25,(u,v)=>{
  const a=(u-.5)*1.4,y=64+339*v
  return [...surface(a,y,-24),wine,.7+.16*sin(89*a)+.16*random()]
 })
 spindle(chest,wool,slate,[[-256,188,146],[-210,202,150],[-146,202,148]])
 for(const s of S){
  sheet(jacket,canvas,42,43,(u,v)=>{
   const y=-240+650*v,a=mix(split(y),PI,u)
   return [...surface(s*a,y),hue(yellow,mud,.04+grime(s*a,y)),.71+.27*random()]
  },'',s<0)
  const edge=trail(39,t=>{const y=-239+641*t;return surface(split(y)*s,y,4)})
  seam(jacket,canvas,dark,edge,5,44,6)
  seam(jacket,linen,deep,trail(37,t=>{const y=-239+641*t;return surface(split(y)*s+.076*s,y,4)}),2.5,42)
  for(let j=0;j<=72;j++){
   const y=-233+8.4*j
   solid(jacket,metal,0xb8aa88,...surface(split(y)*s,y,8),6.8,3.9,3,0,s*split(y),-.28*s*ramp(y,81,413))
  }
  // Storm collar, scuffed reflective stripe and two low bellow pockets.
  sheet(jacket,canvas,22,9,(u,v)=>{
   const a=s*mix(.768,PI,u),r=149-23*v+4.8*cos(13*a+v)
   return [r*sin(a),360+v*(99+6*sin(a*7)),r*cos(a)*.9,hue(yellow,deep,.29+.21*v)]
  },'',s<0)
  seam(jacket,canvas,deep,trail(26,t=>{const a=s*mix(.768,PI,t);return [126*sin(a),457+6*sin(a*7),114*cos(a)]}),3.72,28)
  const pocket=(u,v,z=0)=>surface(s*(.24+.72*u),-172+145*v-7*u,10+9*sin(PI*u)+z)
  sheet(jacket,canvas,12,11,(u,v)=>[...pocket(u,v),hue(yellow,deep,.26+random()*.26)],'',s<0)
  sheet(jacket,canvas,12,6,(u,v)=>[...pocket(u,.749+.295*v,6),hue(yellow,mud,.16+.16*random())],'',s<0)
  for(const v of [0,.78,1.040])seam(jacket,linen,deep,trail(14,t=>pocket(t,v,6)),1.95,15)
  bulb(jacket,metal,0xa59772,...pocket(.55,.88,8),7,7,4)
  const stripe=(u,v)=>surface(s*(.73+1.45*u),316+23*v-7*cos(u*PI),5)
  sheet(jacket,wet,22,3,(u,v)=>[...stripe(u,v),hue(trim,mud,.31*random())],'',s<0)
  seam(jacket,linen,deep,trail(34,t=>surface(s*(1.13+.113*sin(t*PI)),-229+536*t,6)),2.27,35)
  for(let j=0;j<53;j++){
   const a=.33+.64*random(),y=-201+470*random(),r=.61+3.14*random()**2
   bulb(jacket,canvas,j%5?deep:0x403d32,...surface(a*s,y,2),r,r*2.6,r,.45*s,5,3)
  }
 }
 const zip=node(jacket,'Finn / zip pull',0,102,182)
 solid(zip,metal,dark,0,0,0,19,24,7)
 seam(zip,metal,brass,[[-6,-5,6],[-6,-31,9],[0,-34,10],[6,-31,9],[6,-5,6]],2.38,16)
 seam(jacket,linen,deep,trail(64,t=>surface(tau*(t-.5),-229,4)),5.03,64)
 const scarf=node(chest,'Finn / wool scarf',0,422,25)
 scarf.rotation.z=.058
 sheet(scarf,wool,43,33,(u,v)=>{
  const a=tau*(u-.5),y=-68+112*v-8*cos(a)+3.1*sin(3*a+v)
  const radius=101+8*sin(v*PI)-54*ramp(v,.853,1)+2.42*cos(v*50+1.9*sin(a))+.92*cos(48*a)
  const stripe=abs(v-.36)<.044||abs(v-.48)<.014
  return [radius*sin(a),y,radius*cos(a)+6,stripe?0x9d614e:slate,.78+.19*random()-.13*cos(v*94)]
 })
 // A 5 x 7 typeface woven into the badge. DataTexture keeps Node and
 // browser versions identical and allows a single draw call.
 const font={
  M:'hrrlhhh', '.' :'0000033','/':'122488g',W:'hhhllla',I:'e44444e',N:'hpljhhh',
  D:'uhhhhhu',O:'ehhhhhe',S:'fgge11u',E:'vgguggv',R:'uhhukih',
  V:'hhhhha4',C:'eggggge'
 }
 const label=node(jacket,'Finn / M. / WINDOW SERVICE',127,215,148)
 label.rotation.set(-.16,.475,-.024)
 solid(label,linen,dark,0,0,-9.1,137,51,18)
 const pixelsTag=new Uint8Array(180*48*4)
 for(let y=0;y<48;y++)for(let x=0;x<180;x++){
  const id=4*((47-y)*180+x),noise=27*random(),title=y<25
  const yy=(y-(title?6:27))>>1,xx=(x-(title?66:7))>>1
  const glyph=(title?'M. /':'WINDOW SERVICE')[Math.floor(xx/6)]
  const code=parseInt(font[glyph]?.[yy]||0,32)
  const ink=xx>=0&&xx%6<5&&(code&(16>>xx%6))
  const rgb=ink?[22,34,38]:[212-noise,198-noise,153-noise]
  pixelsTag.set([...rgb,255],id)
 }
 const badge=keep(new T.MeshStandardMaterial({roughness:.78}))
 badge.map=keep(new T.DataTexture(pixelsTag,180,48))
 badge.map.colorSpace=T.SRGBColorSpace
 badge.map.generateMipmaps=true;badge.map.minFilter=T.LinearMipMapLinearFilter
 badge.map.magFilter=T.LinearFilter;badge.map.needsUpdate=true
 const tag=new T.Mesh(keep(new T.PlaneGeometry(132,43)),badge)
 tag.name='Finn / woven label';label.add(tag)
 for(const s of S){
  const zz=s*36,xx=s*105
  const trouser=[[80,60,67,zz,xx],[118,69,71,zz,xx],[136,65,73,zz,xx],[156,74,77,zz,xx],
   [182,67,78,zz,xx],[231,70,80,zz,xx],[281,73,77,zz,xx],[363,78,83,zz,xx],
   [401,73,86,zz+9,xx],[431,80,91,zz+13,s*102],[462,73,91,zz+11,s*102],[516,83,91,zz+9,s*98],
   [602,86,96,zz*.6+4,s*97],[746,98,109,zz*.35,s*91],[883,98,109,0,s*91]]
  spindle(rig,linen,slate,trouser.map(([y,w,d,z,x])=>[y*1.076,w*(y<260?.96:1.1),d*(y<260?.99:1.09),z,x]),.061)
  seam(rig,linen,dark,trouser.map(([y,w,d,z,x])=>[x+s*w,y,z]),1.78,32)
  const boot=node(rig,'Finn / rubber boot '+s,xx,0,zz);boot.rotation.y=s*.158
  spindle(boot,wet,0x333535,[[7,59,124,39],[25,62,125,40],[44,60,119,38],[61,55,107,32],[75,53,81,19],[94,52,65],[112,61,67]])
  spindle(boot,wet,dark,[[4,62,126,40],[13,65,127,41],[24,65,128,41],[28,63,128,41]])
  spindle(boot,wet,0x66513a,[[18,66,129,41],[22,66,129,41]])
  for(let j=0;j<10;j++)solid(boot,wet,dark,0,5,-60+23*j,115-abs(j-5)*8,10,12)

  spindle(boot,wet,0x2b302f,[[78,58,69],[121,78,84],[165,84,84],[245,88,95],[279,91,99]],.016,23)
  for(let j=0;j<11;j++){
   const x=(random()-.5)*92
   bulb(boot,linen,j%2?mud:deep,x,31+random()*18,147-x*x*.012,2.41+random()*3,2.16+random()*4,2.37,0,6,4)
  }
  seam(boot,linen,mud,trail(18,t=>[70*sin(PI*t-PI*.5),56,38+105*sin(PI*t)]),2.61,18)
  spindle(boot,linen,mud,[[257,91,99],[272,92,102]],.014,23)
 }

 // An old pencil torch sits in the storm pocket, retained by its clip.
 const torch=node(jacket,'Finn / pencil torch',-135,219,141)
 torch.rotation.set(-.1,-.62,.12)
 spindle(torch,metal,dark,[[-52,9,9],[48,9,9],[51,12,12],[61,12,12],[62,0,0]],.02,18)
 spindle(torch,metal,brass,[[52,12.5,12.5],[56,12.5,12.5]],0,18)
 bulb(torch,wet,0xbfd9bd,0,62,0,10,1.3,10)
 seam(torch,metal,trim,[[2,44,8],[2,42,16],[2,-5,15],[2,-8,11]],1.95,9)
 solid(torch,canvas,deep,-2,-36,10,65,62,12)
 solid(torch,linen,yellow,-2,-14,15,68,13,9)

 const signals={eyes:eyePoint}
 const right=node(rig,'Hand right'),left=node(rig,'Hand left')
 // The right hand's pivot is the centre of the ring, not the wrist.
 // Thumb tip and palm share this pivot even as he turns it toward Eli.
 const thumb=node(right,'Finn / thumb')
 spindle(thumb,skin,brown,[[-58,18,14,-23,-21],[-46,24,21,-15,-17],[-35,21,20,-9,-11],
  [-20,16,14,-2,-4],[-10,13,13],[-6,12.3,12.2],[6,12.3,12.2],
  [10,13.9,13.9],[16,14,14,0,.7],[23,12,13,0,2],
  [31,12,12,0,3.6],[37,10,9,-1,4],[41,6,6,-1,4],[42,0,0,-1,4]],.009,24)
 bulb(thumb,skin,0xa7745c,4,30,10,8.8,10,2.74,-.15)
 bulb(thumb,skin,0xd4ac8f,4,31,11.4,7.8,8.46,2.24,-.14)
 seam(thumb,skin,0x725544,[[-2,36,12.7],[5,38,13.05],[10,36,12.6]],.47,8)
 for(let j=0;j<3;j++)seam(thumb,skin,mahogany,trail(10,t=>[12*sin(t*2.3-1),13+j*2.77+.97*cos(t*4),13.77*cos(t*2.3-1)]),.29,10,4)
 const ring=signals.ring=node(thumb,'Finn / thumb ring')
 const ringMetal=mat(.311,.551),gold=0xf2ca74
 const profile=[[12.21,-5.1],[12.8,-6.17],[14.8,-6.17],[15.37,-5.66],
  [15.57,-4.56],[15.61,3.84],[15.3,5.54],[14.64,6.1],[12.85,6.1],[12.21,5.31],[12.21,-5.1]]
 const bite=a=>max(0,1-abs(a)/.316)*5.49
 sheet(ring,ringMetal,80,profile.length-1,(u,v,i,j)=>{
  const a=(u-.5)*tau,[r,h]=profile[j]
  const dent=bite(a)*(j>4&&j<10?1:j===4?.05:0)
  const rim=j===3||j===6||j===8
  return [r*sin(a),h-dent,r*cos(a),rim?gold:j===7?0xd69e47:0xbc8535,
   (.94+.074*random())*(j===1?.69:1)]
 })
 signals.nick=node(ring,'Finn / nick',0,.61,15.64)
 // A raw edge catches the light across the two faces of the gouge.
 seam(ring,ringMetal,0xffda8f,trail(14,t=>{
  const a=(t-.5)*.63
  return [15.44*sin(a),5.81-bite(a),15.44*cos(a)]
 }),.43,15,5)
 for(let i=0;i<26;i++){
  const a=(random()-.5)*2.53,y=-4+7.3*random()-bite(a)*.44
  seam(ring,ringMetal,i%5?0x92632d:gold,trail(3,t=>[15.65*sin(a+t*.139),y+t*1.46,15.65*cos(a+t*.139)]),.162,3,3)
 }
 const dustMark=node(ring,'Finn / chalk trace')
 seam(dustMark,linen,0xfff5d4,trail(24,t=>{
  const a=(t-.5)*.86
  return [15.78*sin(a),-.77+.87*sin(t*5.2),15.78*cos(a)]
 }),.89,22,6)
 for(let j=0;j<29;j++){
  const a=(random()-.5)*1.05
  bulb(dustMark,linen,0xd9d6c8,15.88*sin(a),-2.3+2.22*random(),15.88*cos(a),.53,.44,.39,0,5,3)
 }
 const axis=new V(0,1,0),hands=[right,left]
 const arms=S.map((s,index)=>{
  const R=s<0,side=R?'right':'left',hand=hands[index]
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side)
  const cuff=node(fore,'Finn / cuff '+side)
  spindle(upper,canvas,yellow,[[-57,0,0],[-42,45,37],[-22,71,70],[4,84,82],[25,86,85],[64,84,79],[78,75,75],
    [92,78,81],[138,72,71],[169,75,75],[193,67,69],[208,72,68],[226,69,65],[260,64,64],
    [286,68,62],[307,64,60],[326,56,58],[351,32,31],[358,0,0]],.043)
  spindle(upper,wet,trim,[[105,81,82],[123,79,80]],.028)
  spindle(upper,canvas,deep,[[123,80,80],[129,80,80]],.032)
  spindle(fore,canvas,yellow,[[-56,0,0],[-42,46,43],[-21,60,59],[9,67,64],[35,69,64],
   [48,58,61],[67,71,69],[97,65,66],[118,69,65],[132,65,59],[146,55,57],[154,65,69],[181,61,61],
   [197,60,54],[208,61,62],[225,53,57],[241,49,49]],.069)
  spindle(cuff,linen,deep,[[221,56,57],[228,59,58],[249,49,48],[255,49,47],[256,32,31]],.04)
  spindle(cuff,wool,slate,[[251,41,40],[269,40,38],[272,33,35],[272,26,24]],.036)
  spindle(cuff,skin,brown,[[253,30,31],[287,31,28],[301,25,26]],.013)
  for(let j=0;j<4;j++)spindle(cuff,wool,dark,[[253+4*j,41,39],[255+4*j,41,39]],.031,19)
  for(let j=0;j<24;j++){
   const a=tau*random(),r=1.08+3.13*random()
   bulb(cuff,canvas,mud,54*cos(a),183+random()*62,56*sin(a),r,1.7*r,r,.16,6,4)
  }
  // Fingers have individual lengths. The left index is extended to
  // rub the notch. The right fingers curl back into the palm.
  const palm=node(hand,'Finn / '+side+' palm',R?-36:84,R?-43:-14,R?-26:-24)
  // Width varies along the metacarpals. A hollow beneath the thumb
  // becomes the hollow of the palm rather than a separate round hand.
  const handForm=(a,x)=>{
   const k=ramp(x,-56,-32)*ramp(x,77,55)
   const h=sin(a),depth=cos(a)
   const crease=bell(x,-21+12*h,1.8)+bell(x,-34-6*h+7*h*h,2.6)
   const d=26+6*bell(x,20,33)-6*bell(h,.26,.41)*bell(x,-8,22)
     +3*bell(h,-.54,.34)-1.77*crease
   const y=-5-.078*x+(41-11*ramp(x,-4,37))*h*k
   const z=-.19*x+d*k*depth
   return [s*x,y,z]
  }
  sheet(palm,skin,29,18,(u,v)=>{
   const a=tau*(u-.5),x=129*v-55
   return [...handForm(a,x),hue(brown,0x994938,.13+.38*bell(x,-34,12)),.93+.09*random()]
  },'',s>0)
  for(let j=0;j<4;j++)seam(palm,skin,j===0?0xae735c:0xb17c63,trail(13,t=>{
   const a=j===0?-.83+t*1.48:-.49+.23*j+.28*sin(PI*t)
   const x=j===0?-17+10*sin(a):-19+40*t
   const [px,py,pz]=handForm(a,x)
   return [px,py,pz+.18]
  }),.37,14,4)
  bulb(palm,skin,brown,42*s,-7,-11,39,34,31,.25*s,16,9)
  for(let j=0;j<4;j++){
   if(!R&&!j)continue
   const d=[55,57,53,41][j],y=23-19*j,r=10.53-j*.68
   const pts=[[s*-19,y,8],[s*-44,y,21],[-s*d,y-2,15],[-s*(d+9),y-5,-1],[-s*(d+4),y-11,-14]]
   seam(palm,skin,brown,pts,r,14,8)
   for(let i=1;i<4;i++)bulb(palm,skin,high,...pts[i],r*1.07,r,r*.99,0,9,6)
   bulb(palm,skin,brown,...pts[4],r,r,r,0,10,7)
   for(let i=0;i<3;i++)seam(palm,skin,mahogany,[[-s*(d-12+i*2),y-5,27],[-s*(d-10+i*2),y,29.2],[-s*(d-8+i*2),y+5,26]],.36,5,3)
  }
  for(let i=0;i<17;i++){
   const p=handForm((random()-.5)*1.7,(random()-.5)*62)
   const r=.47+random()**2*1.27
   bulb(palm,skin,0x915d4a,...p,r,r*.61,.32,0,5,3)
  }
  const wristGuide=signals[side+'Wrist']=node(palm,'Wrist '+side,58*s,-8,-17)
  const wrist=new V(),shoulder=new V(),elbow=new V(),dir=new V(),pole=new V()
  const bind=new V(s*207,318,4)
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  return function drive(beat){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   wrist.copy(wristGuide.position).add(palm.position).applyQuaternion(hand.quaternion).add(hand.position)
   dir.subVectors(wrist,shoulder)
   const a=309,b=282,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.72+.06*beat),-1.15,-.55)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 const nail=signals.finger=node(left,'Finn / index finger')
 seam(nail,skin,brown,[[72,4,-14],[48,5,-6],[26,4,1],[8,0,0]],11.18,21,9)
 bulb(nail,skin,brown,9,0,0,11.4,10.9,10.4)
 bulb(nail,skin,0xcd9c80,11,1,9.69,8.7,6.42,2.08)
 seam(nail,skin,mahogany,[[5,-3,11],[4,1,11.31],[6,5,11]],.73,7)
 seam(left,skin,brown,[[99,-15,-42],[68,5,-39],[42,14,-32],[25,2,-14]],14.38,18,9)
 bulb(left,skin,high,25,2,-14,14.5,14,14)
 const chalk=node(left,'Finn / chalk',-23,-5,-10)
 chalk.rotation.z=-PI*.5
 spindle(chalk,linen,0xf2ecd9,[[0,3,3],[5,6.1,6.1],[51,6.1,6.1],[52,0,0]],.03,12)
 bulb(chalk,linen,0xe7dfc7,0,0,0,3.46,3.73,3.51)
 signals.chalk=chalk
 for(const b of parts.values())finish(b)
 parts.clear()
 const moods={quiet:[.08,.05,.062,.014],guarded:[-.75,-.18,.259,.062],
  warm:[.31,.76,.105,-.041],hurt:[.78,-.45,.204,-.079]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 const gestures=['rest','listen','mark','rub','offer','withdraw']

 const target=new V()
 let last=null,disposed=false,active='',began=0,dustLevel=0
 function step(t,{line=null,speaking=false,mouth=null,look=null,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))

  if(!Number.isFinite(t))return
  const self=line?.actor==null||line.actor===89

  const gesture=!self?'listen':gestures.includes(line?.gesture)?line.gesture:'rest'
  if(gesture!==active||t<last||last===null){
   began=t
   active=gesture
   if(gesture==='rub')dustLevel=1
   else if(gesture==='mark'||!line||t<last)dustLevel=0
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
   v=atan2(loc.y-1.637,hypot(loc.x,loc.z-.115))/.56
  }

  const hurt=blend('hurt',+(emotion==='hurt'),4.3)
  const motion=.5+.5*sin(2.41*t),trace=.5-.5*cos(2.53*t)
  const attention=g.mark+.91*g.rub+.21*g.withdraw
  const tremor=hurt*(.61*sin(18*t)+.39*cos(23.4*t))
  h=sat(h*(1-.83*attention)+.08*g.listen-.19*attention+.07*g.mark*sin(2.53*t),-1,1)
  v=sat(v*(1-.84*attention)-.96*attention-.19*g.offer-.20*hurt,-1,1)
  const focus=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.053*Math.tanh(3*sin(t*1.27)+1.84*cos(t*3.54)),vertical=blend('vertical',v,23)
  const tick=t%8.21,blink=max(bell(tick,2.51,.078),bell(tick,5.67,.071),.76*bell(tick,5.94,.081))
  const aperture=sat((1-blend('tight',tight)-.11*max(0,-pitch)-.07*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.15*effort+.094*tremor,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.16:.82)+S[i]*(.12*beat+.32*g.listen)-.09*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.37*sin(15.42*t)+.24*cos(26.78*t)+.13*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  const grin=blend('smile',smile+.092*effort+.035*tremor,9)

  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),grin,.71*tremor*open)
  chest.position.set(2.8*sin(t*.63),1024+3.18*sin(1.31*t)+hurt*sin(2.74*t),1.7*cos(.83*t))
  chest.rotation.set(.007+.017*effort+.043*attention+.05*g.offer+.021*g.listen,
   .054*focus-.026*g.listen-.048*attention,.014*beat-.027*g.listen,'YXZ')
  head.rotation.set(-.42*pitch+.023*voice*beat+.011*open+.018*g.listen+.01*cos(2.82*t),
   .47*focus+.013*cos(t*1.46)-.061*g.listen,blend('lean',roll,4)-.073*g.listen+.013*sin(.77*t)-.04*g.withdraw,'YXZ')

  // In the offer the nick faces the glass. The inspection movements
  // are relative to this same hand so the chalk follows a moving mark.
  const work=g.mark+g.rub
  right.position.set(-48+4*beat+16*work-43*g.withdraw+24*g.offer,
   1190+36*g.offer+16*work+9*g.listen-13*g.withdraw+3.11*sin(1.48*t)+1.76*tremor,
   325+54*work+134*g.offer-56*g.withdraw+4*beat)
  right.rotation.set(-.138+.081*work+.05*beat,.19+.08*sin(1.54*t)-.31*g.withdraw,
   -.312+.21*work+.27*g.offer-.47*g.withdraw+.063*beat,'YXZ')
  const hold=1-ramp(age,1.16,1.51)
  const mark=g.mark*hold,rub=g.rub*hold
  if(gesture==='mark')dustLevel=ramp(age,.48,.94)
  if(gesture==='rub')dustLevel=1-ramp(age,.53,1.02)
  const stroke=sin((age-.47)*7.4)
  left.position.set(48+3*beat+18*g.offer+41*g.withdraw,1181+7*motion-33*g.withdraw,
   327-37*g.withdraw-2*g.offer)
  left.rotation.set(.09+.11*beat,-.18+.17*work,.19-.08*trace-.19*work)
  chalk.visible=g.mark>.14
  if(mark>0){
   target.set(5.3*stroke,-.18,18.76).applyQuaternion(right.quaternion).add(right.position)
   target.sub(loc.copy(chalk.position).applyQuaternion(left.quaternion))
   left.position.lerp(target,mark)
  }
  if(rub>0){
   target.set(7.1*stroke-4,-1,25.81).applyQuaternion(right.quaternion).add(right.position)
   left.position.lerp(target,rub)
  }
  dustMark.visible=dustLevel>.01
  dustMark.scale.x=max(.01,dustLevel)
  for(const move of arms)move(beat)
  zip.rotation.z=.098*beat+.15*work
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
 return {root,step,eyes,contact,views:finnViews59,dispose}
}
