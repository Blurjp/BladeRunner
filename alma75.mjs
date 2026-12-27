import * as T from 'three'

// Alma Price, West Pier Lift Works. Shares Nell's millimetre-based surface
// builder and facial rig. All paint and movement are deterministic.
export function makeAlma75(){
 const name='Alma Price'
 const person={hair:0x231e22,iris:0x673b1d,high:0xb27052}
 const coat=0x225079,leg=0x1c334c,brown=0x693726,mahogany=0x34161a
 const ochre=0xdb882b,deep=0x101f30,white=0xf4ecd3,signal=0xffcc47,steel=0x8ba3ae
 let card
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=750942
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.664),wool=mat(.772),metal=mat(.293,.69)
 const coils=mat(.774),hide=mat(.528),shell=mat(.686),tape=mat(.278,.23)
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

 const root=node(null,name)
 const eyeY=1562,eyeHeight=eyeY*.001
 root.scale.set(.001,.001,.000995)
 const tweed=new Uint8Array(96*96*4)
 for(let i=0;i<96*96;i++){
  const n=(i%96+(i/96|0))%4===0?210:222+33*random()
  tweed.set([n,n,n,255],i*4)
 }
 wool.map=keep(new T.DataTexture(tweed,96,96))
 wool.map.wrapS=wool.map.wrapT=T.RepeatWrapping
 wool.map.magFilter=T.LinearFilter;wool.map.generateMipmaps=true;wool.map.minFilter=T.LinearMipmapLinearFilter;wool.map.needsUpdate=true
 const brass=0xb88a52,thread=0xe4c598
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
 [-112,3,59,31,4],[-108,25,79,20,-13],[-100,40,91,14,-26],[-86,54,90,9,-43],
 [-68,65,97,7,-64],[-48,71,98,6,-85],[-27,80,90,5,-94],[-15,81,87,1,-100],
 [3,78,85,-2,-106],[19,76,91,-3,-109],[39,75,89,-6,-106],[56,72,84,-7,-100],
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
  const w=x+.64*bell(y,-25,23),fold=26-(y+40)*.41
  return b+(16.8+.027*x)*bell(a,43,22)*bell(y,-28,19)+1.25*bell(a,48,13)*bell(y,-58,23)
   -7.65*bell(a,32,18)*bell(y,1,10)+6.49*bell(a,24,22)*bell(y,14+.034*x,8)
   +3.89*bell(a,32,16)*bell(y,-10,5)-2.16*bell(a,28,16)*bell(y,-15,2.81)
   +11.82*bell(w,0,12.5)*bell(y,-13,25)+21.4*bell(w,0,15.4)*bell(y,-32,11.42)
   +15.61*bell(abs(w),17.5,9.58)*bell(y,-36.71+.035*x,7.46)
   -4.79*bell(abs(w),17,7.69)*bell(y,-41.25+.04*x,2.61)
   -3.12*bell(w,0,4.5)*bell(y,-46.62,6.63)-4.45*bell(a,fold,3.88)*bell(y,-53,21)
   +8.78*bell(a,9,23)*bell(y,-59,13)-3.19*bell(y,-80,5.1)*bell(x,0,22)
   +6.86*bell(y,-96,13)*bell(x,0,21)-3.76*bell(y,-58,6.41)*bell(x,-32,5.1)
   -1.78*bell(a,3.86+.036*y,2.65)*bell(y,22,13)-1.03*bell(x,0,39)*bell(y,34+.64*sin(x*.18),1.61)
 }
 const portrait=mat(.627)
 portrait.emissive.setHex(0x4e231c);portrait.emissiveIntensity=.142
 skin.emissive.setHex(0x682926);skin.emissiveIntensity=.078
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
  const warm=hue(brown,0xb74630,.135*cheek+.172*red)
  const shade=hue(warm,0x3a1820,.335*tired+.21*temple+.27*bell(s,32,22)*bell(y,6,10))
  const glaze=hue(shade,high,.089*bell(s,44,17)*bell(y,-24,10)+.08*bell(x,0,9)*bell(y,-22,17))
  const light=1-.38*ramp(y,34,65)-.41*ramp(-y,101,117)-.31*bell(s,11,12)*bell(y,-42,4)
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
   const x=1.1+s*(7+15.3*u),y=-42.76+.049*x+3.02*sin(u*PI)+4.16*(v-.52)*sin(u*PI)
   return [x,y,faceZ(x,y)+.55,hue(0x301715,mahogany,.29*(1-v)+.43*u**4)]
  },'',s<0)
  stroke(head,hue(mahogany,brown,.43),trail(12,t=>[s*(22.62+3.51*sin(PI*t)),-32.74-7.31*t]),.42)
  for(let i=0;i<3;i++)stroke(creases,hue(mahogany,brown,.49),
   trail(13,t=>[s*(46+12*t),3.77-3*i+t*(3.4-3.7*i)]),.29)
  stroke(creases,hue(mahogany,brown,.71),trail(13,t=>[s*(19+25*t),-10.9-3.6*sin(PI*t)+3*t]),.27)
  for(let i=0;i<22;i++){
   const x=s*(14+random()*42),y=-12-21*random()+.065*abs(x),r=.23+random()**3
   bulb(head,skin,hue(0x3a1c17,brown,.26+random()*.47),x,y,faceZ(x,y)+.29,r,r*.93,.25,.16,5,3)
  }

  // Under-eye folds fan toward her temples. The dimple on the right is deeper.
  for(let i=0;i<2;i++)stroke(creases,hue(mahogany,brown,.54+i*.12),
   trail(14,t=>[s*(25+11*t+2*i),-38-26*t+2.2*i]),.34)
  bulb(head,metal,brass,s*82,-21,9,4.96,5.27,4.1)
  bulb(head,tape,white,s*82,-21,11,3.77,3.72,3.45)
  seam(head,metal,brass,trail(28,t=>[s*(82+5.4*sin(t*tau)),-31+10*cos(t*tau),8+6*sin(t*tau)]),1.7,29,6)
 }
 bulb(head,skin,0x2e1317,43,-31,faceZ(43,-31)+.29,1.94,2.2,.95)
 for(const [j,y] of [27,36,43].entries()){
  stroke(creases,hue(mahogany,brown,.76),trail(32,t=>[(2*t-1)*(38-6*j),y+1.36*sin(9*t)+1.79*sin(PI*t)]),.28)
 }
 // An induction loop lets her hear the controller relays on the shop floor.
 seam(head,hide,deep,[[83,-12,-14],[89,11,-13],[85,20,-2],[85,17,12],[86,7,17],[83,0,13]],3.08,21)
 bulb(head,metal,steel,87,-5,-15,5,14,7,.01,14,7)
 bulb(head,metal,steel,83,-3,13,5.2,7.8,5)
 bulb(head,tape,signal,83,-3,17,3.62,4.87,2)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.515)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xc4b6a7,0x865144,(r/16)**1.44)
  if(r<6.45)c=hue(0x100d10,person.iris,(.56+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<3.14)c=0x100d10
  if(hypot(x+1.75,y-1.27)<1.1||hypot(x-2.74,y+.59)<.53)c=0xfffcf1
  pixels.set([c>>16,(c>>8)&255,c&255,255],i*4)
 }
 eyeMat.map=keep(new T.DataTexture(pixels,W,H));eyeMat.map.colorSpace=T.SRGBColorSpace
 eyeMat.map.minFilter=eyeMat.map.magFilter=T.LinearFilter;eyeMat.map.needsUpdate=true
 eyeMat.emissiveMap=eyeMat.map;eyeMat.emissive.setHex(0xfff4e7);eyeMat.emissiveIntensity=.139
 const refresh=g=>{g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 const eyesRig=S.map(s=>{
  const brow=node(head,'Brow '+s,s*32,15)
   const browAt=t=>{
    const x=s*(10.3+46*t)
    const y=13.71+6.42*sin(2.91*t)+.52*cos(9*t)-25*t*(t-.45)**2+(s<0?2.78:-.34)
    return [x-s*32,y-15,faceZ(x,y)+1.38]
   }
   sheet(brow,wool,22,5,(u,v)=>{
    const [x,y,z]=browAt(u),r=(.77+1.22*(1-u))*(.51+.49*sin(1.28*PI*u))
    return [x,y+(v-.5)*4.03*r*ramp(u,0,.114)*ramp(u,1,.867),z+.72*sin(PI*v),hue(0x24161a,mahogany,.45*abs(2*v-1))]
   },'',s<0)
   for(let i=0;i<39;i++){
    const u=i/40,[x,y,z]=browAt(u),j=random()*2.11-1.27
    seam(brow,wool,hue(person.hair,mahogany,.14+.43*random()),
     [[x,y-1.7*(1-u)+j,z],[x+s*(1+u),y+.36+j,z+1.38],[x+s*(2.6+u),y+2.46-3.64*u+j,z-.11]],.328,3,4)
   }
  const n=23,k=6,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,.77-.47*v**2-.15*(1-v)**4],name+' / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x0b080a,0x170c10,mahogany,hue(mahogany,brown,.41),hue(mahogany,0x2d1519,.42),mahogany,brown]
  const lower=[mahogany,hue(mahogany,brown,.15),brown,hue(mahogany,brown,.73),mahogany,hue(mahogany,brown,.6),brown]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(33.18+t*16.82)*s,y=1.09*t-1.43,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise,sad){
   brow.position.y=15+3.94*raise+sad*1.56;brow.rotation.z=-s*(.136*raise+.153*sad)
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.96*open+.73*v),bot=y+a*(-2.15-2.82*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+1.1+a*(4.3-1.43*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*33.79-2.73*h)*5.22/W,.5+(y1-1.84*v+1.12)*5.22/H)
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

 const vermilion=hue(brown,0x964642,.413)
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
   const t=i/24-1,u=abs(t),x=t*(31.87+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-61.15+smile*(10.5*u*u+3.96*t)-1.21*u*u+.69*sin(u*u*4.22)-1.14*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(9.64+bell(u,.287,.195)*1.94+round),lo=b-r*(11.85+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.61+r*(1.21*thick[j]+round*2.36)+.79*smile*u)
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



 for(const [key,m] of Object.entries({Portrait:portrait,Skin:skin,Canvas:wool,Brass:metal,Curls:coils,
   Shoe:hide,Poplin:shell,Enamel:tape,Iris:eyeMat}))m.name=key
 const hair=node(head,'Alma / silver edges')
 const ash=0xdacfc4,base=person.hair
 function edgeOf(a){
  const z=cos(a)
  return 61-ramp(z,.843,-.57)*117+6*bell(z,.77,.161)-17*ramp(z,-.43,-1)
    -4*bell(z,1,.11)+1.39*sin(a*9)+.63*sin(a*19)+2.3*sin(a*2)
 }
 function scalp(a,y,puff=0){
  const z=cos(a),x=sin(a),k=ramp(y,23,122),u=cross(y,1)*x
  const back=z>0?faceZ(u,y):mix(cross(y,3),cross(y,4),-z)
  const h=(puff+6.95+4*k)
  return [u+x*h*(1-k**3),y+h*(.047+k),back+z*h*(1-k**3)]
 }
 // A small unpigmented patch at the left temple widens toward the crown.
 // The curls follow the scalp rather than rings of constant height.
 function grey(a,v){
  return .012+.67*bell(a,-.505+.247*v,.126+.144*v)+.51*bell(abs(a),1.42,.56)*bell(v,.052,.31)
 }
 sheet(hair,coils,96,30,(u,v)=>{
  const a=(u-.5)*tau
  return [...scalp(a,mix(edgeOf(a)-2.1,121,v),.75*cos(a*49+3*v)-6.5*(1-v)**26),
   hue(base,ash,.42*grey(a,v)+.067*random()**5),.71+.28*v]
 })
 for(let i=0;i<515;i++){
  const a=tau*((.61803399*i+.021*random())%1-.5)
  const v=(i+random())/515,h=edgeOf(a),k=ramp(v,0,.49),y=mix(h,120.95,v)
  const tone=grey(a,v),dye=hue(base,ash,tone*(.41+.56*random())+.19*random()**6)
  const [x,b,z]=scalp(a,y,1.89)
  const r=5.6+3.49*random()+1.48*k
  // Build only the outward half of each lock. The combed grain, tilt and
  // irregular radius break up repeated highlights across her temples.
  const w=ramp(y,31,122)*1.57,phase=tau*random()
  function local(f,g,h){
   const d=h*cos(w)-g*sin(w)
   return [x+f*cos(a)+d*sin(a),b+g*cos(w)+h*sin(w),z-f*sin(a)+d*cos(a)]
  }
  sheet(hair,coils,6,3,(u,v)=>{
   const a=tau*u+phase+v*.62,p=mix(-.24,PI*.5,v)
   const l=r*cos(p)*(1+.138*sin(a*3+p*4))
   return [...local(l*cos(a)-v*r*.22,l*sin(a)*1.23,r*sin(p)*.93),dye,.51+v*.54+.08*cos(a)]
  })
  if(i%4===1||v<.062||tone>.48){
   const arc=trail(10,t=>{
    const j=PI*t*3.38+phase,dr=r*(.45+.16*cos(t*PI))
    return local(dr*cos(j)-r*.15,dr*sin(j),r*(.68+.18*sin(t*PI)))
   })
   seam(hair,coils,hue(dye,ash,.18*random()**5),arc,.61,11,3)
  }
 }
 return (t,voice,mouth,gaze,nod,sad,blinkOverride)=>{
  const beat=t*2.81+.13*sin(t*1.9)
  const amp=voice*(.19+.81*ramp(sin(beat*1.09)+.37*cos(beat*.63),-.81,-.07))
  const open=Number.isFinite(mouth)?sat(mouth):amp*pow(abs(sin(PI*beat)),1.36)*(.64+.29*sin(beat*2.12))
  const stress=max(open,.29*amp),round=stress*ramp(cos(1.52*beat),.02,.82)
  const wide=stress*ramp(sin(1.31*beat),-.15,.73)
  const smile=.399-sad*.57+.081*cos(2.12*t)+.095*voice
  const phase=t/3.826
  const clock=phase-Math.floor(phase)
  const blink=Number.isFinite(blinkOverride)?sat(blinkOverride):bell(clock,.661,.014)+.86*bell(clock,.705,.012)*ramp(sin(.51*t+.42),.29,.86)
  const dart=.135*Math.tanh(8*cos(1.41*t))+.073*sin(2.67*t)+.094
  for(const eye of eyesRig)eye(dart+gaze*.948,-.024-.31*sad-.41*nod,
   sat(.879-blink-sad*.159-.066*nod,.018,1),stress*.391+.108*sin(t*1.937),sad)
  say(open,round,wide,smile,.19*open)
 }
 }

 const rise=935
 const front=node(root,'Alma / shoulders',0,rise)
 const head=node(front,name+' / head',0,eyeY-rise,18)
 head.scale.set(1.004,1.047,1.025)
 const expression=portraitOf(head)
 const shoulder=182
 spindle(front,skin,hue(brown,mahogany,.27),[[401,90,86],[444,72,72],[480,59,53],
  [515,54,56,0,0,.79],[533,53,57,0,0,.68],[560,56,58,0,0,.51],[588,58,60,0,0,.34]])
 // The high stand collar is open at centre front with a rolled binding.
 spindle(front,shell,coat,[[399,109,105],[446,94,92],[457,82,83],[488,74,75],[490,61,62],[468,51,51]],.016,48)
 for(const y of [457,486]){
  const r=y===457?88:77
  seam(front,shell,ochre,trail(46,t=>[sin(t*tau)*r,y,cos(t*tau)*r]),2.55,48)
 }
 const sections=[[-209,207,147],[-196,212,151],[-102,214,152],[-22,210,149],[52,195,141],[110,183,133],
  [172,184,132],[209,187,145],[279,201,155],[327,202,146],[362,202,128],[397,194,115],[421,178,107],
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

 const jacket=(m,c,left,right,bottom,top,r,n=48,k=10)=>sheet(front,m,n,k,(u,v)=>{
  const a=mix(left,right,u),y=mix(bottom(a),top(a),v)
  return [...chest(a,y,r),c,.85+.09*sin(v*PI)+.07*random()]
 })
 jacket(shell,coat,-PI,PI,a=>-67+21*cos(2*a),()=>467,0,74,71)
 // Work coveralls. Reflective tape follows the folds of the yoke and
 // continues over the shoulders, with a reflective crossbar on the back.
 jacket(shell,ochre,-PI,PI,a=>306+17*cos(2*a),()=>453,3.8,76,19)
 for(const s of S){
  const strap=(u,v,d)=>{
   const y=mix(42,453,v)
   const off=.63-.174*sin(PI*v)+.108*v+.13*ramp(v,.86,1)
   return chest(s*off+(u-.5)*.307,y,d)
  }
  for(const side of [0,PI]){
   for(const [u,v,c,d,m] of [[0,1,deep,8,wool],[.059,.941,signal,10,wool],[.248,.752,white,12,tape]]){
    sheet(front,m,6,49,(x,y)=>{
     const [w,h,z]=strap(mix(u,v,x),y,d)
     return [side?-w:w,h,side?-z:z,c,.97+.031*cos(y*94)]
    })
   }
  }
  const from=strap(.5,1,10)
  const x=Math.abs(from[0])
  const arch=[[s*(x+7),432,77],[s*x,445,70],[s*99,455,50],[s*91,463,21],
   [s*91,464,-16],[s*99,454,-47],[s*x,440,-70],[s*(x+7),430,-78]]
  seam(front,wool,signal,arch,16,21,9)
  seam(front,tape,white,arch.map(([x,y,z])=>[x,y+9,z*1.065]),8,19,7)
  for(const a of [.58,1.28,2.31]){
   const [x,y,z]=chest(s*a,52,22)
   solid(front,hide,deep,x,y,z,26,74,9,0,s*a)
   bulb(front,metal,brass,...chest(s*a,76,27),4.3,4.3,4.3)
  }
  // Double-needle seams, patch pockets, and steel clasps.
  for(const a of [1.25,2.02]){
   seam(front,shell,steel,trail(42,t=>chest(a*s,-79+t*459,5)),1.79,45)
  }
  sheet(front,wool,18,11,(u,v)=>{
   const a=s*(.52+.566*u)
   const y=mix(103+14*(2*u-1)**4,228,v)
   return [...chest(a,y,15+5*sin(PI*u)),0x203f5c]
  },'',s<0)
  for(const y of [119,201,219])seam(front,shell,y===201?ochre:steel,
    trail(16,t=>chest(s*(.55+t*.499),y+7*(2*t-1)**4,22)),1.48,19)
  bulb(front,metal,brass,...chest(s*.79,211,24),7,7,4)
 }
 for(const [bottom,top,c,off,m] of [[146,193,signal,13,wool],[159,180,white,15,tape]]){
  wrap(m,c,PI-.78,PI+.78,bottom,top,off,42,8)
 }
 for(const x of [-9,9]){
  seam(front,hide,deep,trail(61,t=>angle(x,37+t*424,7)),7.55,68,7)
  seam(front,shell,thread,trail(61,t=>angle(x*1.86,37+t*424,5)),.95,62)
 }
 for(let i=0;i<59;i++){
  const y=48+i*7
  solid(front,metal,steel,...angle(i%2?2:-2,y,12),11,3.1,4)
 }
 const pull=node(front,'Alma / zipper',0,433,119)
 solid(pull,metal,steel,0,9,-9,18,21,13)
 seam(pull,metal,brass,[[-6,7,0],[-7,-21,6],[6,-21,6],[6,7,0],[-6,7,0]],2.83,13,6)
 wrap(hide,deep,-PI,PI,21,82,18,78,11)
 for(const y of [26,73])wrap(wool,steel,-PI,PI,y,y+2.5,20,82,2)
 solid(front,metal,steel,0,54,162,82,55,13)
 solid(front,hide,deep,0,54,170,68,42,6)
 for(const s of S)for(let i=0;i<3;i++)solid(front,metal,steel,s*(i*9+11),54,174,3,28,6)
 const casework=node(front,'Alma / meter holster',153,22,118)
 casework.rotation.y=.915
 solid(casework,hide,deep,0,-18,0,101,172,61)
 solid(casework,metal,steel,0,59,1,77,54,36)
 solid(casework,wool,coat,0,-9,31,96,105,8)
 solid(casework,hide,ochre,0,28,39,22,55,7)
 bulb(casework,metal,brass,0,7,43,6,6,4)
 for(const s of S)seam(casework,hide,s>0?deep:ochre,[[s*27,79,3],[s*29,112,13],[s*25,92,38],[s*17,46,44],[s*17,-43,46]],4.89,17)
 const pin=node(front,'Alma / enamel nameplate',-79,295,164)
 pin.rotation.y=-.37;pin.rotation.z=-.053
 solid(pin,metal,steel,0,0,-4,111,42,17)
 solid(pin,tape,deep,0,0,4,105,36,4)
 // ALMA and the paired up/down triangles of the Works.
 for(const letter of [[[-44,-9],[-36,9],[-28,-9]],[[-41,-2],[-31,-2]],
   [[-22,9],[-22,-9],[-10,-9]],[[-4,-9],[-4,9],[4,-3],[12,9],[12,-9]],
   [[18,-9],[26,9],[34,-9]],[[21,-2],[31,-2]],[[38,3],[42,9],[46,3]],[[38,-3],[42,-9],[46,-3]]]){
  for(let i=1;i<letter.length;i++){
   const [a,b]=letter[i-1],[x,y]=letter[i]
   solid(pin,tape,x>=38?signal:white,(x+a)/2,(y+b)/2,7,hypot(y-b,x-a)+2,2.56,1.9,0,0,atan2(y-b,x-a))
  }
 }
 // A cable-reel gauge marked by hand, with the worn copper bezel and
 // lanyard visible even from behind the service counter.
 const gauge=node(front,'Alma / cable gauge',88,303,167)
 gauge.rotation.y=.384;gauge.rotation.z=.063
 solid(gauge,hide,deep,0,27,-5,30,67,15)
 for(const [m,c,z,w,r] of [[metal,steel,0,47,18],[metal,brass,10,44,12],[tape,white,18,39,8]]){
  bulb(gauge,m,c,0,0,z,w,w,r,0,32,12)
 }
 for(let i=-14;i<=14;i++){
  const a=i*.171
  solid(gauge,tape,i>=10?0xb13819:deep,sin(a)*31,cos(a)*31,24,1.57,i%4?4:9,2,0,0,-a)
 }
 solid(gauge,metal,deep,0,-22,26,28,7,2)
 solid(gauge,tape,0x9e2e18,-9,9,28,32,3,2,0,0,-PI/4)
 bulb(gauge,metal,steel,0,0,29,6,6,3)
 seam(front,hide,deep,[[111,327,155],[152,314,134],[164,260,124],[154,215,130],[130,189,139]],4.5,23,6)
 card=node(front,'Alma / load tag',-69,227,168)
 card.rotation.y=-.32;card.rotation.z=-.15
 solid(card,metal,brass,0,0,0,59,72,4)
 solid(card,tape,white,0,0,3,54,63,3)
 solid(card,tape,ochre,0,21,5,54,14,2)
 for(let i=0;i<9;i++)solid(card,tape,deep,-18+4.51*i,-14,5,1.17+(i%3),18,1)
 solid(card,metal,steel,0,34,0,13,19,7)
 solid(card,tape,deep,0,0,-3,54,63,3)
 for(let j=0;j<4;j++)solid(card,tape,j===2?signal:white,-4*j,16-10*j,-5,42-8*j,4,2)
 // A tapered hip panel and inner seam join the two trouser legs.
 spindle(front,wool,leg,[[-172,4,4],[-169,61,39],[-148,134,81],
  [-113,164,111],[-78,186,129],[-54,201,134],[-29,206,139],[16,202,141]],.009,48)
 for(const j of [0,1])seam(front,wool,j?0x4b6372:deep,
  trail(75,t=>chest(t*tau,-66+21*cos(t*tau*2)+7*j,1.2)),j?1.4:3.36,76,5)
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

  // Oil-resistant sleeves, brass press-studs, and a second reflective band.
  spindle(upper,shell,ochre,[[-114,75,87,4,s*23],[-88,84,89,4,s*21],[-55,81,92,1,s*13],
   [-29,82,94,0,s*1],[0,78,94,-1,-s*7],[39,56,70,-2,-s*20],[55,8,7,0,-s*49]],.02,31)
  spindle(upper,wool,signal,[[-166,77,83,4,s*27],[-123,78,86,4,s*24]],.016,31)
  spindle(upper,tape,white,[[-155,79,86,4,s*27],[-133,80,88,4,s*24]],.01,31)
  spindle(lower,shell,coat,[[-254,39,44],[-227,43,49],[-210,50,52],[-197,49,56],
   [-174,54,58],[-141,58,61],[-94,62,70],[-59,66,72],[-32,67,71],[0,66,67],[34,54,58],[56,4,7]],.03,26)
  spindle(lower,hide,deep,[[-257,37,42],[-251,45,48],[-216,49,52],[-211,43,43]],.016,26)
  bulb(lower,metal,brass,0,-235,49,6.86,7.1,4.6)
  for(const y of [-110,-89])spindle(lower,wool,ochre,[[y,63,71],[y+8,66,73]],.014,26)
  // Each finger tapers. The thumb ends forward of the curled palm.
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
  if(s<0){
   // The key bow is hooked over her index finger. A small pivot keeps
   // its triangular socket pointed down until the key is offered.
   const key=node(wrist,'Alma / release key',-4,-92,39)
   arms[arms.length-1].key=key
   seam(key,metal,brass,trail(26,t=>[17*sin(t*tau),19*cos(t*tau),0]),3.6,29,7)
   solid(key,metal,steel,0,-56,0,11,84,12)
   solid(key,hide,ochre,0,-41,0,17,29,16)
   for(let i=0;i<4;i++)solid(key,metal,brass,0,-31-i*7,0,18,2,17)
   for(let i=0;i<3;i++){
    const a=i*tau/3
    solid(key,metal,steel,7*sin(a),-104,7*cos(a),27,19,5,0,a)
   }
   seam(key,hide,deep,[[8,-5,0],[28,23,-2],[35,75,3],[19,98,10],[2,108,3]],2.55,16)
  }
  if(s>0)spindle(hand,metal,0xb99563,[[-94,11.22,10.74,-.9,4],[-89,11.2,11.2,-1,5.3]],0,16)
  const legRig=node(root,'Shoe '+s,s*97,0,0)
  boots.push(legRig)
  legRig.scale.y=1.053
  legRig.rotation.y=s*.131
  legRig.position.z=s*19
  spindle(legRig,wool,leg,[[91,67,76],[144,74,81,4],[177,68,77,4],[202,74,78,9],[263,66,75,4],[357,72,83],[426,68,81,6],[476,73,91,14],[504,78,98,15],[537,78,88,12],[592,81,93,7],
   // Tuck the trousers under the belt. The stance staggers the
   // feet fore and aft, but the thighs return under the pelvis by the hips.
   [706,89,103,-s*14,-s*6],[776,101,109,-s*21,-s*10],[861,97,113,-s*22,-s*14],
   [923,77,79,-s*23,-s*19],[966,73,71,-s*22,-s*21]],.039,32)
  seam(legRig,wool,hue(leg,0xa9b6bf,.13),[[s*71,151,0],[s*71,384,0],[s*78,551,11],[s*85,706,-s*14],[s*93,786,-s*21],[s*77,897,-s*22]],2.41,19)
  spindle(legRig,wool,ochre,[[218,76,83,8],[247,73,82,6]],.021,29)
  spindle(legRig,tape,white,[[226,78,86,8],[239,76,84,6]],.011,29)
  spindle(legRig,hide,deep,[[422,69,82,6],[462,76,92,11],[503,80,101,16],[552,82,95,12]],.012,29)
  for(const y of [452,474,496,518]){
   seam(legRig,hide,0x425364,[[-58,y,67],[0,y+2,119],[58,y,67]],4.78,9,6)
  }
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
 for(const anchor of [pin,pull,gauge,casework,...boots]){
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

  const talk=+!!act?.talking,nod=val(act?.nod),gaze=val(act?.gaze,-1)
  const tag=act?.card,decision=act?.decision
  const braced=act?.weight==='hold'?1:act?.weight==='release'?-1:val(act?.weight,-1)
  const relief=+(decision==='share'),wait=+(decision==='delay'),turn=+(tag==='back')
  const reach=val(act?.reach),sad=val(val(act?.sad)+.145*wait+.223*(decision==='erase')-.137*relief)
  const u=t+.75,breath=sin(u*1.308+.154*sin(t*.7))
  const inflect=(sin(2.83*u)+.19*sin(5.2*u))*(.005+.028*talk)
  const listen=.5+.5*Math.tanh(3*cos(u*.641))
  card.visible=tag==='front'||tag==='back'
  card.rotation.y=-.32+PI*turn
  card.rotation.z=-.15+.032*breath+.17*turn
  card.position.z=168+19*turn
  front.position.y=rise+3.39*breath-6.59*sad-2.89*reach-2.2*braced
  front.rotation.set(.006+.008*breath+.039*sad+.038*braced+reach*(.066-.04*abs(gaze)-.037*sad),
   gaze*(.148-.077*reach-.036*sad)+.016*sin(u*.81)+.079*reach,.009*cos(.72*u)-.012*sad+.026*braced)
  head.rotation.set(.019+.186*nod+.139*sad+inflect+.036*wait,
   gaze*.338-.046*sin(u*.91)-.043*turn,.02*sin(u*.938)-.081*sad+.053*(1-talk)*listen-.044*braced)
  head.position.y=eyeY-rise+1.19*breath
  for(const {s,upper,lower,wrist,key} of arms){
   const ext=s<0?reach:.125*reach+.085*card.visible+.12*wait
   upper.rotation.set(.019+.016*breath-.47*ext,-s*(.081+.027*breath),s*(.085+.013*breath+.043*ext))
   lower.rotation.set(-.328-.028*breath-1.028*ext-.109*braced,-s*(.127+.34*ext),-.06*s)
   wrist.rotation.set(.059+.325*ext,1.124*s*ext,-s*(.038+.141*ext))
   if(key)key.rotation.set(.243+.87*ext+.043*sin(2.48*t),.286-.093*ext,.105*sin(u*1.87)-.56*ext)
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
