import * as T from 'three'

// The relief skipper, Marnie Cole, wears her father's brass seaboot.
// Geometry is authored in millimetres, with the origin under her boots.
// The eyes, lip rig and mesh batching use the Palmers' animation convention.
export function makeMariner71(){
 const name='Marnie Cole'
 const person={hair:0x1d1619,iris:0xad7440,high:0xe8ad83}
 const coat=0x204057,leg=0x2a3640,brown=0x955437,mahogany=0x572623
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=4270867
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.562),wool=mat(.75),metal=mat(.293,.69)
 const coils=mat(.625),hide=mat(.528),shell=mat(.495),tape=mat(.278,.23)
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
  if(a.m===wool||a.m===coils||a.m===shell||a.m===hide){
   const uv=[]
   for(let i=0;i<a.X.length;i+=3)uv.push((a.X[i]+.67*a.X[i+2])/(a.m===wool?198:71),(a.X[i+1]-.39*a.X[i+2])/(a.m===wool?184:71))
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
 const eyeY=1584,eyeHeight=eyeY*.001
 root.scale.set(.000968,.001,.000968)
 const tweed=new Uint8Array(96*96*4)
 for(let i=0;i<96*96;i++){
  const n=(i%96+(i/96|0))%4===0?210:222+33*random()
  tweed.set([n,n,n,255],i*4)
 }
 wool.map=keep(new T.DataTexture(tweed,96,96))
 wool.map.wrapS=wool.map.wrapT=T.RepeatWrapping
 wool.map.magFilter=T.LinearFilter;wool.map.generateMipmaps=true;wool.map.minFilter=T.LinearMipmapLinearFilter;wool.map.needsUpdate=true
 const brass=0xb88a52,thread=0xe4c598,navy=0x1c2a35,coal=0x141920
 function portraitOf(head){
 const {high}=person
 shell.map=wool.map
 const fibre=new Uint8Array(128*128*4)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const v=153+41*sin(i*3.14+.42*sin(j*.147)+.92*cos(i*3.2))+.32*random()*154
  fibre.set([v,v,v,255],4*(128*j+i))
 }
 const strands=coils.map=keep(new T.DataTexture(fibre,128,128))
 strands.wrapS=strands.wrapT=T.RepeatWrapping
 strands.magFilter=T.LinearFilter;strands.minFilter=T.LinearMipmapLinearFilter
 strands.generateMipmaps=true;strands.needsUpdate=true
 const sections=[
 [-112,3,59,31,4],[-108,24,81,22,-15],[-100,39,90,13,-30],[-86,55,91,8,-51],
 [-68,65,93,7,-67],[-48,73,96,4,-87],[-27,79,94,2,-97],[-15,80,91,-1,-102],
 [3,77,86,-2,-106],[19,76,91,-3,-109],[39,75,89,-6,-106],[56,72,84,-7,-100],
 [76,67,72,-7,-92],[92,55,55,-9,-81],[108,39,37,-10,-56],[117,24,18,-10,-39],[121,2,-8,-9,-11]]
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
  // Broad, low-bridged nose, prominent cheek arches and asymmetrical brow.
  const w=x-1.35*bell(y,-25,23),fold=24-(y+40)*.315
  return b+(10.62+.028*x)*bell(a,42,21)*bell(y,-16,16)-3.53*bell(a,47,17)*bell(y,-55,17)
   -9.24*bell(a,32,18)*bell(y,1,10)+6.49*bell(a,24,22)*bell(y,14+.034*x,8)
   +2.14*bell(a,32,16)*bell(y,-10,5)-1.23*bell(a,28,16)*bell(y,-15,2.81)
   +8.6*bell(w,0,12.4)*bell(y,-13,23.93)+16.3*bell(w,0,14.25)*bell(y,-30,10.86)
   +13.21*bell(abs(w),17.3,7.26)*bell(y,-36.71+.035*x,7.46)
   -4.79*bell(abs(w),17,7.69)*bell(y,-41.25+.04*x,2.61)
   -3.12*bell(w,0,4.5)*bell(y,-46.62,6.63)-2.23*bell(a,fold,3.65)*bell(y,-51,15)
   +6.85*bell(a,9,21)*bell(y,-59,13)-3.19*bell(y,-80,5.1)*bell(x,0,22)
   +4.44*bell(y,-96,12)*bell(x,0,21)-2.7*bell(y,-63,6.41)*bell(x,34,5.1)
   -1.1*bell(a,3.86+.036*y,2.65)*bell(y,22,13)-1.03*bell(x,0,39)*bell(y,34+.64*sin(x*.18),1.61)
 }
 const portrait=mat(.543)
 portrait.emissive.setHex(0x62240f);portrait.emissiveIntensity=.165
 const poreSize=128,dust=new Uint8Array(poreSize*poreSize*4)
 for(let i=0;i<dust.length;i+=4){
  const q=random(),r=q<.056?170+34*random():231+24*random()
  dust.set([r,r*.976+random()*6,r*.98+random()*5,255],i)
 }
 const pores=portrait.map=keep(new T.DataTexture(dust,poreSize,poreSize))
 pores.wrapS=pores.wrapT=T.RepeatWrapping
 pores.generateMipmaps=true;pores.minFilter=T.LinearMipmapLinearFilter;pores.magFilter=T.LinearFilter
 pores.needsUpdate=true
 portrait.bumpMap=pores;portrait.bumpScale=.000095

 const F=132,Ht=112,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  // Pack most of the angular samples around the nose and eyelids.
  const angle=(u-.5)*tau,a=angle-.57*sin(angle),y=-112+233*v
  const x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(a*1.61,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.83]

  const cheek=bell(s,39,22)*bell(y,-24,22),red=bell(x,0,22)*bell(y,-34,14)
  const tired=bell(s,32,18)*bell(y,-8,13),temple=bell(s,61,16)*bell(y,21,21)
  const warm=hue(brown,0xb74630,.29*cheek+.38*red)
  const shade=hue(warm,0x3a1820,.335*tired+.21*temple+.27*bell(s,32,22)*bell(y,6,10))
  const glaze=hue(shade,high,.13*bell(s,44,17)*bell(y,-24,10)+.08*bell(x,0,9)*bell(y,-22,17))
  const light=1-.35*ramp(y,32,66)-.41*ramp(-y,101,117)-.31*bell(s,11,12)*bell(y,-42,4)
   -.159*bell(s,24-.32*(y+41),3.61)*bell(y,-52,18)-.21*bell(y,-81,6)*bell(s,0,23)
   -.12*bell(s,36,17)*bell(y,-56,13)-.123*bell(s,31,15)*bell(y,-15,3.31)
  return [x,y,faceZ(x,y),glaze,light*(.961+.058*random())]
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

 const creases=head
 for(const s of S){
  const sy=s<0?-8:-6
  bulb(head,skin,brown,76*s,sy,-3,12.4,28,15,-.17*s)
  bulb(head,skin,mahogany,80*s,sy-1,9,5.6,17,5.3)
  seam(head,skin,high,[[s*74,7,12],[s*79,15,11],[s*84,7,10],[s*82,-13,13],[s*77,-23,9]],1.82,16)
  sheet(head,skin,17,4,(u,v)=>{
   const x=1.1+s*(6.6+14.7*u),y=-42.76+.049*x+3.02*sin(u*PI)+3.85*(v-.52)*sin(u*PI)
   return [x,y,faceZ(x,y)+.55,hue(0x301715,mahogany,.29*(1-v)+.43*u**4)]
  },'',s<0)
  stroke(head,hue(mahogany,brown,.43),trail(12,t=>[s*(22.62+3.51*sin(PI*t)),-32.74-7.31*t]),.42)
  for(let i=0;i<2;i++)stroke(creases,hue(mahogany,brown,.63),
   trail(13,t=>[s*(46+12*t),3.77-3*i+t*(3.4-3.7*i)]),.29)
  stroke(creases,hue(mahogany,brown,.71),trail(13,t=>[s*(19+25*t),-10.9-3.6*sin(PI*t)+3*t]),.27)
  for(let i=0;i<22;i++){
   const x=s*(14+random()*42),y=-12-21*random()+.065*abs(x),r=.23+random()**3
   bulb(head,skin,hue(0x3a1c17,brown,.26+random()*.47),x,y,faceZ(x,y)+.29,r,r*.93,.25,.16,5,3)
  }
  const earring=0xde9c53
  circle(head,metal,earring,79*s,-34,11,8.4,1.29,16)
  bulb(head,metal,earring,79*s,-26,12,2.71,2.71,2.6)
 }
 // A pale old split through the left brow, and one beauty mark.
 stroke(creases,hue(brown,high,.274),trail(9,t=>[42-t*5,28-t*18 ]),.58,.37)
 bulb(head,skin,0x371e18,42,-45,faceZ(42,-45)+.21,1.33,1.12,.62)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xded2c4,0x8d4845,(r/16)**1.44)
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
   const browAt=t=>{
    const x=s*(10.3+46*t)
    const y=15.7+5.11*sin(2.28*t)+.39*cos(9*t)-24.6*t*(t-.45)**2+(s>0?1.29:-.15)
    return [x-s*32,y-15,faceZ(x,y)+1.38]
   }
   sheet(brow,wool,22,5,(u,v)=>{
    const [x,y,z]=browAt(u),r=(.77+1.22*(1-u))*(.51+.49*sin(1.28*PI*u))
    return [x,y+(v-.5)*4.03*r*ramp(u,0,.114)*ramp(u,1,.867),z+.72*sin(PI*v),hue(0x24161a,mahogany,.45*abs(2*v-1))]
   },'',s<0)
   for(let i=0;i<39;i++){
    if(s>0&&i>=24&&i<28)continue
    const u=i/40,[x,y,z]=browAt(u),j=random()*2.11-1.27
    seam(brow,wool,hue(person.hair,mahogany,.14+.43*random()),
     [[x,y-1.7*(1-u)+j,z],[x+s*(1+u),y+.36+j,z+1.18],[x+s*(2.6+u),y+2.46-3.64*u+j,z-.11]],.328,3,4)
   }
  const n=23,k=6,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,.93-.49*v**2-.12*(1-v)**4],name+' / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x12090b,0x251014,mahogany,hue(mahogany,brown,.41),hue(mahogany,0x2d1519,.42),mahogany,brown]
  const lower=[mahogany,hue(mahogany,brown,.15),brown,hue(mahogany,brown,.73),mahogany,hue(mahogany,brown,.6),brown]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(32.03+t*16.64)*s,y=1.23*t-.91,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise,sad){
   brow.position.y=15+3.94*raise+sad*1.56;brow.rotation.z=-s*(.136*raise+.153*sad)
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+8.14*open+.73*v),bot=y+a*(-2.15-2.82*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+1.1+a*(4.3-1.43*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*32.09-3.23*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
    }
    for(let r=0;r<2;r++)for(let j=0;j<=6;j++){
     const f=[0,.156,.32,.56,.77,.92,1][j],bulge=sin(f*PI)*a
     rims[r].attributes.position.setXYZ(j*l+i,x,mix(r?top:bot,r?hi:lo,f),
      mix(z+1.18+a*(r?3.53:3.14),base[r]+.1,f)+bulge*(r?1.4:.72))
    }
   }
   uv.needsUpdate=true;refresh(eye);refresh(rims[0]);refresh(rims[1])
  }
 })

 const vermilion=hue(brown,0xad544d,.655)
 const lipColors=[brown,hue(brown,mahogany,.42),mahogany,vermilion,hue(vermilion,0xe5a998,.15),vermilion,hue(vermilion,mahogany,.46),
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
   const t=i/24-1,u=abs(t),x=t*(32.64+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-60.32+smile*(8.29*u*u-1.96*t)-1.21*u*u+.69*sin(u*u*4.22)-1.14*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(8.09+bell(u,.287,.195)*1.94+round),lo=b-r*(10.41+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.61+r*(1.16*thick[j]+round*2.36)+.79*smile*u)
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


 for(const [label,m] of Object.entries({Portrait:portrait,Skin:skin,Tweed:wool,Metal:metal,Hair:coils,
  Leather:hide,Jacket:shell,Reflector:tape,Iris:eyeMat}))m.name=label
 const hair=node(head,name+' / rope twists')
 const ash=0x835641,base=person.hair
 function edgeOf(a){
  const z=cos(a)
  return 56-ramp(z,.843,-.57)*119+6*bell(z,.77,.161)-17*ramp(z,-.43,-1)
    -4*bell(z,1,.11)+1.39*sin(a*9)+.63*sin(a*19)+2.3*sin(a*2)
 }
 function scalp(a,y,puff=0){
  const z=cos(a),x=sin(a),k=ramp(y,23,122),u=cross(y,1)*x
  const back=z>0?faceZ(u,y):mix(cross(y,3),cross(y,4),-z)
  const h=(puff+6.95+4*k)
  return [u+x*h*(1-k**3),y+h*(.047+k),back+z*h*(1-k**3)]
 }
 sheet(hair,coils,96,26,(u,v)=>{
  const a=(u-.5)*tau
  const edge=edgeOf(a)
  return [...scalp(a,mix(edge-1.5,120.98,v),.48*cos(a*49+3*v)-7*(1-v)**28),
   hue(base,ash,random()*.15),.67+.34*v]
 })
 // A swept elliptical section gives each lock a crest and a tapered end.
 function lock(points,r,c,roll=0){
  const normals=[],flanks=[],path=points.map(p=>new V(...p))
  let last
  for(let i=0;i<path.length;i++){
   const tangent=path[min(i+1,path.length-1)].clone().sub(path[max(0,i-1)]).normalize()
   const n=(last||path[i].clone().sub(new V(0,8,-12))).clone()
   n.addScaledVector(tangent,-n.dot(tangent)).normalize()
   if(n.lengthSq()<.1)n.set(0,1,0)
   last=n
   normals.push(n.clone().applyAxisAngle(tangent,roll))
   flanks.push(tangent.clone().cross(normals[i]).normalize())
  }
  sheet(hair,coils,6,path.length-1,(u,v,i,j)=>{
   const t=r*(.12+.95*pow(sin(v*PI),.45)),a=u*tau
   const p=path[j].clone().addScaledVector(normals[j],t*.62*cos(a)).addScaledVector(flanks[j],t*sin(a))
   return [...p.toArray(),c,.72+.19*cos(a)+.088*random()]
  })
 }
 // The rows on the crown follow the skull before converging under the tie.
 // Alternating rope ridges catch light in profile. Keep the silhouette fine.
 for(let j=0;j<38;j++){
  const f=j/38,a=tau*(f-.5)+.078
  const height=edgeOf(a),y0=height/121,r0=sqrt(1-y0*y0),x0=r0*sin(a),z0=r0*cos(a)
  const dye=hue(base,ash,.061+random()**1.49*.25)
  const point=(t,extra=0,swirl=0)=>{
   const b=1-t,wind=sin(PI*t),ridge=1.03*cos(t*91+j)+.61*cos(t*44+j*.3)
   const x=x0*b*b + .37*t*t*sin(a)-.075*t + 1.43*sin(a)*b*t+.025*wind*sin(t*19+j*.76)
   const y=y0*b*b + t*t*(.52+.43*cos(a)) + (1.21+1.25*z0)*b*t
   const z=z0*b*b - t*t*.83 + .167*b*t
   const tilt=atan2(x,z)+swirl,py=121*y/hypot(x,y,z)
   const point=scalp(tilt,py,5.1+ridge*wind-12*(1-t)**18-9*t**9+extra)
   point[2]-=4.5*t*t
   return point
  }
  const points=trail(26,t=>point(t))
  lock(points,7.78+random()*1.37,dye,.28)
  const phase=random()*tau
  const ridge=trail(27,t=>{
   const a=phase+t*48,wrap=sin(PI*t)**.44
   return point(t,5.27*wrap*cos(a),.063*wrap*sin(a))
  })
  seam(hair,coils,hue(dye,ash,.113),ridge,1.78,30,4)
  if([4,6,31,33].includes(j)){
   seam(hair,metal,0xcb8d47,trail(5,t=>point(.215+.037*t)),6.88,5,7)
  }
 }
 for(const s of S){
  // Loose wet coils around each temple and down the side of her jaw.
  for(let j=0;j<(s>0?4:2);j++){
   const t0=random()*2,len=s>0?94+11*j:71+8*j
   const pts=trail(20,t=>[
    s*(68+10*t+.89*j+4.46*cos(t0+10*t+j*.85))-(s<0?5*t:0),
    59-t*len+2.2*sin(23*t+1.16*j),
    42-5.46*j+8.7*sin(12*t+t0)+.12*len*t
   ])
   lock(pts,3.33+random()*2.26,hue(base,ash,.13+random()*.23))
   seam(hair,coils,hue(base,ash,.27),pts.map(([x,y,z],i)=>[x+.86*cos(i*1.4),y,z+2.9]),.78,21,4)
  }
 }
 // Loose bun in an amber waterproof band behind the occipital ridge.
 bulb(hair,coils,base,-13,64,-104,65,64,54,-.16,24,16)
 for(let j=0;j<25;j++){
  const a=j*tau/25
  lock(trail(16,t=>{
   const theta=PI*(t-.5),r=cos(theta)*1.107
   return [-13+65*r*sin(a+1.13*t),64+63*r*cos(a+1.13*t),-104-53*sin(theta)]
  }),8.41,hue(base,ash,.03+random()*.24))
 }
 for(const z of [-95,-101,-104]){
  seam(hair,shell,z===-101?0xfac25c:0x924915,trail(36,t=>[-13+73*sin(t*tau),64+69*cos(t*tau),z]),3.72,36)
 }
 // Fine, damp hairline. Both ends of the curves tuck into the crown.
 for(let j=-17;j<=17;j++){
  const f=j*.078
  const strand=trail(11,t=>{
   const a=f+.113*t+.019*sin(t*4.8)
   return scalp(a,edgeOf(a)+10-13.66*sin(t*PI),-8.27+3.76*sin(t*PI))
  })
  seam(hair,coils,hue(base,ash,.08+random()*.21),strand,.61+random()*.29,11,4)
 }
 return (t,voice,mouth,gaze,nod,sad,blinkOverride)=>{
  const beat=t*3.667
  const amp=voice*(.19+.81*ramp(sin(beat*1.09)+.37*cos(beat*.63),-.81,-.07))
  const open=Number.isFinite(mouth)?sat(mouth):amp*pow(abs(sin(PI*beat)),1.36)*(.64+.29*sin(beat*2.12))
  const stress=max(open,.29*amp),round=stress*ramp(cos(1.52*beat),.02,.82)
  const wide=stress*ramp(sin(1.31*beat),-.15,.73)
  const smile=.098-sad*.397+.058*cos(2.72*t)
  const phase=t/4.157
  const clock=phase-Math.floor(phase)
  const blink=Number.isFinite(blinkOverride)?sat(blinkOverride):bell(clock,.661,.014)+.86*bell(clock,.705,.012)*ramp(sin(.51*t+.42),.29,.86)
  const dart=.21*Math.tanh(8*cos(1.41*t))+.117*sin(2.67*t)-.059
  for(const eye of eyesRig)eye(dart+gaze*.948,-.08-.41*sad-.51*nod,
   sat(.968-blink-sad*.149-.055*nod,.018,1),stress*.391+.108*sin(t*1.937),sad)
  say(open,round,wide,smile,.19*open)
 }
 }
 const rise=946
 const front=node(root,'Marnie / shoulders',0,rise)
 const head=node(front,name+' / head',0,eyeY-rise,13)
 head.scale.set(1.031,1.018,1.014)
 const expression=portraitOf(head)
 // A snug merino neck beneath a dropped offshore collar. The shoulders
 // slope from the trapezius to the top of each raglan seam.
 const shoulder=181,shadow=hue(coat,coal,.53),seamColor=hue(coat,thread,.23)
 spindle(front,skin,hue(brown,mahogany,.38),[[413,83,76],[472,68,65],[498,51,49,0,0,.35],
  [507,49,49,0,0,.59],[515,48,49,0,0,.79],[532,47,49,0,0,.81],[548,49,54,0,0,.54],[589,54,56,0,0,.35]])
 spindle(front,wool,0x313035,[[401,109,101],[433,108,108],[453,96,99],[480,76,83],[499,62,67],[506,57,64],[503,43,44]],.009,76)
 seam(front,wool,0x423d3a,trail(55,t=>[59*sin(tau*t),503,65*cos(tau*t)]),3.86,56,6)
 seam(front,wool,0x3b3432,trail(55,t=>[101*sin(tau*t),451,104*cos(tau*t)]),3.13,56,6)
 for(let j=0;j<63;j++){
  const a=tau*j/63,x=sin(a),z=cos(a)
  seam(front,wool,j%3===0?0x514848:0x443b36,
   [[100*x,451,104*z],[78*x,480,84*z],[62*x,499,67*z],[57*x,506,65*z],[47*x,503,51*z]],1.69,7,4)
 }
 const sections=[[-209,201,139],[-196,205,142],[-102,207,145],[-22,195,139],[52,178,134],[110,166,124],
  [172,168,120],[209,175,131],[279,197,143],[327,200,142],[362,201,132],[397,194,115],[421,178,107],
  [444,129,90],[463,94,76],[467,65,66]]
 function chest(a,y,d=0){
  let i=1
  while(i<sections.length-1&&y>sections[i][0])i++
  const [ya,wa,da]=sections[i-1],[yb,wb,db]=sections[i],t=sat((y-ya)/(yb-ya))
  const w=mix(wa,wb,t),h=mix(da,db,t),p=1+.017*sin(11*a+.014*y)+.012*cos(.024*y+6*a)+.019*sin(.098*y+a*3.8)*bell(y,159,89)
  return [(w*p+d)*sin(a),y,(h*p+d)*cos(a)]
 }
 function wrap(m,c,a,b,l,h,d=0,n=42,k=3){
  sheet(front,m,n,k,(u,v)=>[...chest(mix(a,b,u),mix(l,h,v),d),c])
 }
 const angle=(x,y,d)=>chest(Math.asin(sat(x/chest(PI/2,y)[0],-.973,.973)),y,d)
 function pad(m,c,x,y,w,h,d=10,tilt=0){
  sheet(front,m,10,4,(u,v)=>[...angle(x+(u-.5)*w,y+(v-.5)*h+(u-.5)*tilt,d),c])
 }
 const ochre=0xd68a28,signal=0xe8d9ad,tar=0x15232a,lemon=0xffc86a
 const weather=(c,a,y)=>hue(c,0xb8a478,
   .13*bell(y,393,49)+.061*bell(y,-122,28)+random()**7*.18+.046*pow(sin(a*16+y*.02),4))
 const suit=(m,c,left,right,bottom,top,r,n=48,k=10)=>sheet(front,m,n,k,(u,v)=>{
  const a=mix(left,right,u),y=mix(bottom(a),top(a),v)
  return [...chest(a,y,r),weather(c,a,y),.84+.11*sin(v*PI)+.06*random()]
 })
 suit(shell,coat,-PI,PI,()=>-209,()=>467,0,74,71)
 wrap(shell,shadow,-PI,PI,-208,-182,2.62)
 // A sloped yoke, sewn piping and exposed safety tape. Dull salt staining
 // follows the seams. The back has twin stripes, the front is asymmetric.
 const shoulderLine=a=>328+44*pow(sin(a),2)+13*cos(a+.37)
 suit(shell,ochre,-PI,PI,shoulderLine,()=>447,4.61,63,14)
 suit(tape,signal,-PI,PI,a=>shoulderLine(a)-22,a=>shoulderLine(a)-7,5.9,63,2)
 seam(front,shell,shadow,trail(56,t=>chest(tau*t,shoulderLine(tau*t),7)),3.26,56)
 for(const s of S){
  const strip=s*.866
  wrap(hide,tar,strip-.128,strip+.128,159,449,11,7,32)
  for(const j of S)wrap(wool,0x50606a,strip+j*.11-.005,strip+j*.11+.005,159,448,13,2,32)
  // Rubber D-rings clip into the harness, not into the coat itself.
  const buckle=(u,v)=>chest(strip+u*.121,231+v*21,18)
  seam(front,metal,0x675c49,[buckle(-.91,-.88),buckle(-1,.66),buckle(-.52,.91),buckle(.99,.82),
   buckle(1,-.66),buckle(.56,-.89),buckle(-.91,-.88)],4.3,21)
  pad(shell,shadow,s*99,19,115,136,7,s*16)
  pad(shell,coat,s*99,21,104,122,11,s*16)
  pad(shell,navy,s*99,76,119,42,16,s*18)
  seam(front,shell,seamColor,trail(8,t=>angle(s*(44+103*t),49+15*t,18)),1.34,10,4)
  for(const j of [59,132])bulb(front,metal,brass,...angle(s*j,67+.15*(j-80),21),5.79,5.77,5.94)
 }
 // Stitch down the top edge of the lining around the neck opening.
 for(let j=0;j<2;j++){
  const c= j ? 0xd09245 : 0x663f24
  const neckLine=trail(58,t=>{
   const a=t*tau
   return [sin(a)*(109-2*j),428+j*4-8*cos(a),cos(a)*(114-3*j)]
  })
  seam(front,shell,c,neckLine,j?3.81:5.71,57,6)
 }
 // Cinched waist and an offset centre fastening.
 wrap(hide,tar,-PI,PI,117,162,15,57,4)
 for(const y of [121,158])wrap(wool,0x384149,-PI,PI,y-1,y+1,17,57,2)
 for(const j of S){
  solid(front,metal,0x5b5646,-61+j*13,137,145,31,44,15,0,-.22)
  solid(front,hide,coal,-61+j*14,137,152,24,37,9,0,-.22)
 }
 solid(front,metal,brass,-62,137,160,22,20,4,0,-.22)
 wrap(hide,tar,-.083,.048,-189,332,17,5,43)
 for(let i=0;i<55;i++){
  const y=-165+i*9.43
  for(const j of S)solid(front,metal,0x83765e,...chest(.017*j-.021,y+j*1.82,20),6,3.44,4)
 }
 bulb(front,metal,0xba8c4b,...chest(-.017,321,21),10,14,9)
 seam(front,metal,brass,[[-4,323,164],[-3,319,176],[6,296,173],[-7,295,173],[-5,319,164]],2.8,8)
 seam(front,hide,0xc36930,[[-2,293,175],[3,264,170],[-3,248,163]],3.41,8)
 // Twin folding edges frame the open portion of the waterproof zipper.
 for(const sign of S){
  const strip=t=>chest(sign*(.036+.366*t),333+86*t,14-6*t)
  seam(front,hide,0x142832,trail(14,strip),5.18,16,6)
  for(let i=0;i<12;i++){
   const [x,y,z]=strip(i/12)
   solid(front,metal,0x756650,x,y,z+4.71,7,3.16,4.5,0,0,-sign*.59)
  }
 }
 // The high stiff storm collar opens over her throat. The ochre lining is
 // visible from above and its bound outer lip casts onto the jacket.
 function collar(a,v,r=0){
  const q=a/PI,θ=a+Math.sign(a)*(.007+.64*v)*(1-abs(q))
  const x=sin(θ),z=cos(θ),w=119+8*v+r,d=155-48*v+r
  return [x*w,341+v*(105+56*(1-z)*.5+27*abs(x)+12*sin(θ*3))+7*q,z*d+14]
 }
 for(const j of S){
  const arc=t=>j*(.001+(PI-.001)*t)
  sheet(front,shell,36,9,(u,v)=>[...collar(arc(u),v),weather(0x173044,u,v*197+287)],'',j<0)
  sheet(front,shell,36,9,(u,v)=>[...collar(arc(u),v,-5.1),ochre,.61+.43*v],'',j>0)
  seam(front,shell,0x6f5133,trail(32,t=>collar(arc(t),1,-2.33)),4.78,36,7)
  seam(front,shell,lemon,trail(31,t=>collar(arc(t),.965,1.1)),1.46,36,5)
  seam(front,hide,0x2b2b2a,trail(15,t=>collar(arc(0),t,-2.53)),4.42,15,6)
  const start=collar(arc(.11),.785,4.5),end=angle(j*98,247,30)
  bulb(front,metal,brass,...start,8,8,5)
  seam(front,hide,tar,[start,[96*j,386,129],[114*j,344,153],[101*j,302,159],end],3.86,17,6)
  solid(front,hide,0x423d37,j*107,329,156,16,31,13,0,.24*j,.22*j)
  bulb(front,metal,brass,j*107,330,162,5.1,5.3,3.83)
 }
 // Two storm flaps. A punched brass seaboot on the port flap carries a
 // stitched blue stripe. A covered VHF speaker clips to the opposite side.
 pad(hide,0x502e20,68,287,65,70,23)
 pad(shell,0xb76a25,68,287,58,64,25)
 const pin=node(front,'Marnie / seaboot pin',76,287,160)
 pin.rotation.y=.255;pin.rotation.z=-.16
 const brassKey=0xefbb59
 const outline=[[5,22],[6,-1],[21,-8],[21,-14],[-14,-14],[-12,21],[5,22]]
 seam(pin,metal,brassKey,outline.map(([x,y])=>[x,y,1]),2.45,26,7)
 solid(pin,metal,0xcd9028,-3,5,0,18,30,5)
 solid(pin,metal,0xa77428,3,-10,0,32,8,5)
 solid(pin,metal,0x58b7b6,-3,11,4,18,5,3)
 solid(pin,metal,brassKey,-9,-17,2,14,5,7)
 bulb(pin,metal,lemon,-3,17,5,2.55,2.55,1.4)
 const radio=node(front,'Marnie / launch receiver',-81,290,163)
 radio.rotation.y=-.33;radio.rotation.z=.158
 solid(radio,hide,tar,0,0,0,51,78,26)
 solid(radio,metal,0x4e5a5e,0,0,11,45,70,7)
 solid(radio,hide,0x0d161b,0,-6,14,41,45,4)
 for(let j=0;j<6;j++)solid(radio,metal,0x435259,0,-24+j*7.2,16,35,2.11,4)
 solid(radio,hide,ochre,-26,7,2,6,26,14)
 bulb(radio,tape,0x72e5c4,-13,24,15,4.1,4.1,2.81)
 seam(front,hide,0x0b1a22,trail(86,t=>[-77-24*t-26*sin(PI*t)+4.58*cos(92*t),254-115*t,171-42*t+4.58*sin(92*t)]),3.04,111,5)
 const brine=0x94b0b9
 for(let j=0;j<184;j++){
  const a=(random()-.5)*3.8,y=random()*530-108
  const [x,y0,z]=chest(a,y,8)
  bulb(front,tape,hue(coat,brine,.22+random()*.61),x,y0,z,.68+random()*.64,.89+random()*1.72,.83,a,4,3)
 }
 const arms=[],boots=[]
 for(const s of S){
  const upper=node(front,'Upper sleeve '+s,s*shoulder,363,-7)
  const lower=node(upper,'Elbow '+s,s*40,-283,2)
  const wrist=node(lower,'Wrist '+s,0,-252,2)
  const hand=node(wrist,'Palm '+s)
  const glove=skin,flesh=brown
  arms.push({upper,lower,wrist,s})
  spindle(upper,shell,coat,[[-319,40,43,5,s*39],[-296,68,65,8,s*40],[-266,66,62,0,s*37,.78],[-249,74,71,-1,s*33],
   [-208,72,73,4,s*29],[-192,70,68,4,s*30,.68],[-181,74,77,4,s*30],[-114,73,81,4,s*23],
   [-88,80,86,4,s*21],[-55,76,89,1,s*13],[-29,78,90,0,s*1],[0,74,90,-1,-s*7],[39,53,66,-2,-s*20],[55,3,4,0,-s*49]],.032,32)
  spindle(upper,shell,ochre,[[-63,82,91,1,s*16],[-38,83,96,1,s*7],[-20,82,97,0,-s*2],[11,77,91,0,-s*10],
   [43,56,71,-1,-s*24],[61,32,41,0,-s*44],[68,3,6,0,-s*62]],.015,32)
  spindle(upper,tape,signal,[[-85,84,91,2,s*21],[-71,83,93,1,s*18]],.018,32)
  spindle(upper,shell,tar,[[-64,83,95,1,s*17],[-56,84,96,1,s*14]],.024,32)
  seam(upper,shell,shadow,[[s*21,-96,86],[s*61,-153,72],[s*74,-226,51],[s*80,-293,49]],2.87,16)
  spindle(lower,shell,coat,[[-251,37,37],[-232,53,54],[-205,55,52,2,.0,.78],[-194,59,54],
   [-161,60,58],[-143,62,56,2,.0,.71],[-129,66,63],[-59,70,70],[-34,68,65,1,.0,.76],
   [-27,72,70],[4,65,61],[32,50,46],[49,4,5]],.039,29)
  spindle(lower,hide,tar,[[-263,41,41],[-246,47,46],[-223,61,57],[-195,66,61],[-190,58,58]],.012,24)
  spindle(lower,shell,ochre,[[-241,58,53],[-227,65,61],[-206,68,62]],.018,25)
  spindle(lower,tape,signal,[[-230,67,62],[-219,69,64]],.018,25)
  for(const y of [-126,-76])seam(lower,shell,shadow,trail(13,t=>{
   const a=t*2.53-.49
   return [sin(a)*s*65,y+8*sin(t*4),cos(a)*62]
  }),2.22,14,5)
  if(s<0){
   // A mechanical dive watch worn on the inside of her wrist.
   spindle(lower,hide,0x131917,[[-255,56,56],[-226,62,65]],0,24)
   bulb(lower,metal,brass,0,-238,57,26,26,11,0,24,8)
   bulb(lower,hide,tar,0,-238,62,23,23,9,0,24,7)
   seam(lower,tape,signal,[[-13,-246,69],[0,-238,71],[9,-224,70]],1.3,6)
  }
  // Edge-on hands. Each finger has tapered phalanges and a separate nail
  // or a turned seam. The opposed thumb ends forward of the curled palm.
  spindle(hand,glove,flesh,[[-89,6,10,4],[-82,16,38,6],[-63,23,47,5],[-42,28,46,5],[-18,28,39],[0,34,38],[19,35,38]],.015,22)
  for(let j=0;j<4;j++){
   const z=-25+j*21,length=[54,68,76,66][j]
   const bend=(t,bias=0)=>[s*(8-29*t*t+bias),-71-t*length,z+4*t+4*sin(PI*t)]
   sheet(hand,glove,9,10,(u,v)=>{
    const f=1-v,r=(j===0?8.28:9.85)*(1-.14*f+.07*cos(f*15))*(1-.88*ramp(f,.906,1))
    const [x,y,z]=bend(f)
    return [x+sin(u*tau)*r,y,z+cos(u*tau)*r,flesh,.81+.16*cos(u*tau)]
   })
   bulb(hand,skin,hue(flesh,0xe9bfa7,.38),...bend(.825,8.74),2.71,7.34,5.38,-s*.44)
  }
  seam(hand,glove,flesh,[[-9*s,-29,25],[-17*s,-47,44],[-24*s,-66,58],[-22*s,-86,56]],12.61,11,8)
  bulb(hand,glove,flesh,-22*s,-86,56,12.17,11.21,12.14)
  for(let i=0;i<4;i++){
   const z=-27+i*19
   seam(hand,skin,hue(brown,mahogany,.37),[[24*s,-26,z*.44],[25*s,-45,z*.71],[19*s,-64,z]],.98,7)
   bulb(hand,skin,hue(flesh,person.high,.11),16*s,-72,z+3,6.63,8.2,6.74)
  }
  if(s>0)spindle(hand,metal,0xb99563,[[-94,11.22,10.74,-.9,4],[-89,11.2,11.2,-1,5.3]],0,16)
  const legRig=node(root,'Boot '+s,s*96,0,0)
  boots.push(legRig)
  legRig.rotation.y=s*.131
  legRig.position.z=s*19
  spindle(legRig,wool,leg,[[91,67,76],[144,74,81,4],[177,68,77,4],[202,74,78,9],[263,66,75,4],[357,72,83],[426,68,81,6],[476,73,91,14],[504,78,98,15],[537,78,88,12],[592,81,93,7],
   // Tuck both trouser legs inside the moving hem. The stance staggers the
   // feet fore and aft, but the thighs return under the pelvis by the hips.
   [706,84,96,-s*14,-s*6],[776,85,93,-s*21,-s*10],[861,82,87,-s*22,-s*14],
   [923,77,79,-s*23,-s*19],[966,73,71,-s*22,-s*21]],.039,32)
  seam(legRig,wool,hue(leg,0xa9b6bf,.13),[[s*71,151,0],[s*71,384,0],[s*78,551,11],[s*75,706,-s*14],[s*75,786,-s*21],[s*61,897,-s*22]],2.41,19)
  const leather=0x222827
  spindle(legRig,hide,leather,[[17,76,154,64],[35,75,154,61],[56,74,145,60],[77,72,131,51],[95,68,107,25],[114,65,91,9],[167,71,84,1],[181,73,81,1],[184,67,74]],.009,32)
  spindle(legRig,wool,0x151920,[[0,1,1,64],[0,73,149,64],[8,77,155,64],[28,77,155,63],[33,76,153,61]],0,32)
  for(let j=0;j<4;j++){
   const y=89+j*11,z=147-j*17
   seam(legRig,wool,0x716960,[[-43,y,z-17],[0,y+3,z+4],[43,y,z-17]],3.2,7)
  }
 }
 // Keep transforms for the prop sockets, but batch their fixed surfaces with
 // the host. Animated wrists, face and each eyelid keep separate drivers.
 for(const anchor of [pin,radio,...boots]){
  anchor.updateMatrix()
  for(const [key,src] of parts){
   if(src.p!==anchor)continue
   const dst=make(anchor.parent,src.m),off=dst.X.length/3
   for(let i=0;i<src.X.length;i+=3){
    vec.fromArray(src.X,i).applyMatrix4(anchor.matrix)
    dst.X.push(vec.x,vec.y,vec.z)
    dst.C.push(src.C[i],src.C[i+1],src.C[i+2])
   }
   for(const j of src.I)dst.I.push(j+off)
   parts.delete(key)
  }
 }
 for(const a of parts.values())finish(a)
 parts.clear()
 const val=(v,a=0)=>Number.isFinite(v)?sat(v,a):0
 function update(t=0,act={}){
  if(!Number.isFinite(t))t=0
  const talk=+!!act?.talking,nod=val(act?.nod),gaze=val(act?.gaze,-1),reach=val(act?.reach),sad=val(act?.sad)
  const u=t+.94,breath=sin(u*1.83+.19*sin(t*.7))
  const inflect=(sin(3.31*u)+.22*sin(7.2*u))*(.005+.032*talk)
  front.position.y=rise+3.12*breath-6.59*sad-2.89*reach
  front.rotation.set(.006+.008*breath+.039*sad+reach*(.071-.047*abs(gaze)-.037*sad),
   gaze*(.148-.077*reach-.036*sad)+.028*sin(u*.81),.008+.009*cos(.72*u)-.012*sad)
  head.rotation.set(.014+.206*nod+.099*sad+inflect,
   gaze*.32-.028*sin(u*.91),.021*sin(u*1.067)-.096*sad)
  head.position.y=eyeY-rise+1.09*breath
  for(const {s,upper,lower,wrist} of arms){
   const ext=s<0?reach:.136*reach
   upper.rotation.set(.035+.014*breath-.542*ext,-s*(.081+.027*breath),s*(.077+.014*breath+.044*ext))
   lower.rotation.set(-.235-.026*breath-1.201*ext,-s*(.119+.36*ext),-.064*s)
   wrist.rotation.set(.058+.367*ext,1.292*s*ext,-s*(.039+.165*ext))
  }
  expression(t,talk,act?.mouth,gaze,nod,sad,act?.blink)
 }
 update()
 return {root,eyeHeight,update,dispose(){
  root.removeFromParent()
  for(const x of pool)x.dispose()
  pool.clear()
 }}
}
