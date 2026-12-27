import * as T from 'three'

// The Palmers use the same millimetre working space as the speaking cast.
// +Z faces the camera. Eyes and mouths are driven directly from the sampled
// performance, so a cut or a scrub produces the same expression every time.
const looks={
 Grace:{height:1.642,width:1.017,hair:0x817c76,iris:0x537261,brown:0xbc8268,
  mahogany:0x834536,high:0xeec8a4,coat:0x173f40,leg:0x273335},
 Anna:{height:1.727,width:.995,hair:0x241d1d,iris:0x5b836b,brown:0xc38562,
  mahogany:0x814535,high:0xdab08e,coat:0xc04c19,leg:0x24353d}
}
export function makePalmer70(who){
 const grace=who==='Grace'
 if(!grace&&who!=='Anna')throw new RangeError('Expected Grace or Anna')
 const person=looks[who],name=who+' Palmer'
 const {coat,leg,brown,mahogany}=person
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=613119+(grace?11:13)*401
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.562),wool=mat(.75),metal=mat(.293,.69)
 const coils=mat(grace?.677:.607),hide=mat(.528),shell=mat(grace?.685:.452),tape=mat(.278,.23)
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
 const eyeY=grace?1641:1652,eyeHeight=eyeY*person.height/1800
 root.scale.set(person.width*.001,person.height/1800,person.width*.001)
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
 const sections=grace?
 [[-118,2,51,19,-13],[-114,21,76,19,-24],[-106,39,85,14,-40],[-93,54,90,7,-54],
 [-80,64,92,5,-67],[-57,72,98,3,-82],[-39,76,97,1,-96],[-25,79,94,-2,-105],
 [-9,77,88,-3,-108],[6,75,85,-3,-109],[21,74,88,-5,-108],[39,75,85,-5,-105],
 [56,72,80,-7,-103],[79,66,69,-9,-96],[99,54,51,-10,-83],[116,36,29,-10,-54],[124,1,-8,-8,-8]]:
 [[-117,2,54,20,-11],[-114,20,72,18,-27],[-103,34,86,14,-37],[-90,48,89,9,-53],
 [-72,58,93,6,-66],[-48,69,96,4,-85],[-28,77,93,0,-97],[-11,77,89,-1,-106],
 [5,75,86,-2,-107],[24,73,88,-3,-105],[46,72,85,-4,-102],[65,68,79,-5,-99],
 [86,60,65,-8,-91],[105,46,45,-11,-69],[117,33,30,-12,-49],[124,1,-8,-8,-8]]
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
  // The slightly left-leaning bridge, deep philtrum and unequal dimples
  // run in the family. Grace has heavier lids and a softer jaw line.
  const w=x+1.43*bell(y,-29,18),fold=21-(y+39)*.414
  const bag=grace?2.95:1.15
  const malar=grace?8.22:9.16
  const crease=grace?.86*bell(y,39+1.5*sin(x*.082),1.71)+.51*bell(y,47+1.3*cos(x*.13),1.22):0
  return b+(malar+.012*x)*bell(a,40,21)*bell(y,-21,19)-(grace?1.86:2.72)*bell(a,48,16)*bell(y,-60,16)
   -7.15*bell(a,31,17)*bell(y,1,11)+4.8*bell(a,26,19)*bell(y,16,9)
   +bag*bell(a,31,16)*bell(y,-11,5)-(grace?1.52:.51)*bell(a,29,15)*bell(y,-17,3.11)
   +9.2*bell(w,0,11.6)*bell(y,-14,23.96)+(grace?18.9:17.3)*bell(w,0,12.94)*bell(y,-31.43,10.58)
   +11.12*bell(abs(w),grace?15.72:14.62,7.16)*bell(y,-37.22+.047*x,7.83)
   -3.85*bell(abs(w),14.81,7.09)*bell(y,-41.88+.055*x,2.69)
   -2.04*bell(x,0,4.24)*bell(y,-48.04,8.01)-(grace?3.06:1.05)*bell(a,fold,3.38)*bell(y,-51,18)
   +4.93*bell(a,11,24)*bell(y,-57,14)-3.18*bell(y,-80,6.1)*bell(x,0,24)
   +4.7*bell(y,-95,12)*bell(x,0,22)-2.11*bell(y,-65,5.93)*bell(x,32,4.1)
   -1.41*bell(a,4.17+.03*y,2.15)*bell(y,22,12)-crease*bell(x,0,39)
 }
 const portrait=mat(grace?.59:.519)
 portrait.emissive.setHex(0x2d120b);portrait.emissiveIntensity=.165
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

 const F=116,Ht=97,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  // Pack most of the angular samples around the nose and eyelids.
  const angle=(u-.5)*tau,a=angle-.57*sin(angle),y=-117+241*v
  const x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(a*1.61,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.83]

  const cheek=bell(s,39,22)*bell(y,-24,22),red=bell(x,0,22)*bell(y,-34,14)
  const tired=bell(s,32,18)*bell(y,-8,13),temple=bell(s,61,16)*bell(y,21,21)
  const warm=hue(brown,0x99372a,.29*cheek+.38*red)
  const shade=hue(warm,0x3a1820,(grace?.32:.2)*tired+.21*temple+.27*bell(s,32,22)*bell(y,6,10))
  const glaze=hue(shade,high,.13*bell(s,44,17)*bell(y,-24,10)+.08*bell(x,0,9)*bell(y,-22,17))
  const light=1-.35*ramp(y,36,75)-.41*ramp(-y,101,117)-.31*bell(s,11,12)*bell(y,-42,4)
   -(grace?.19:.09)*bell(s,22-.39*(y+41),3.61)*bell(y,-52,18)-.21*bell(y,-81,6)*bell(s,0,23)
   -.12*bell(s,36,17)*bell(y,-56,13)-(grace?.17:.06)*bell(s,31,15)*bell(y,-15,3.31)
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

 const creases=node(head,name+' / smile lines')
 for(const s of S){
  const sy=s<0?-8:-6
  bulb(head,skin,brown,74*s,sy,-3,12.4,28,15,-.17*s)
  bulb(head,skin,mahogany,79*s,sy-1,9,5.6,17,5.3)
  seam(head,skin,high,[[s*74,7,12],[s*79,15,11],[s*84,7,10],[s*82,-13,13],[s*77,-23,9]],1.82,16)
  sheet(head,skin,17,4,(u,v)=>{
   const x=-.65+s*(5+14.87*u),y=-42.76+.049*x+2.15*sin(u*PI)+3.09*(v-.52)*sin(u*PI)
   return [x,y,faceZ(x,y)+.55,hue(0x301715,mahogany,.29*(1-v)+.43*u**4)]
  },'',s<0)
  stroke(head,hue(mahogany,brown,.43),trail(12,t=>[s*(20.68+3.11*sin(PI*t)),-32.74-7.31*t]),.42)
  for(let i=0;i<(grace?4:1);i++)stroke(creases,hue(mahogany,brown,.47),
   trail(11,t=>[s*(45+12*t+1.24*i),1.25-2*i+t*(4.5-3.6*i)]),.29)
  for(let i=0;i<(grace?17:12);i++){
   const x=s*(26+random()*29),y=-14-(grace?26:12)*random()+.057*abs(x),r=.19+(grace?.97:.65)*random()**2
   bulb(head,skin,hue(0x53281d,brown,.22+random()*.51),x,y,faceZ(x,y)+.19,r,r*.83,.21,.13,5,3)
  }
  if(grace){
   for(let k=0;k<2;k++)stroke(creases,hue(mahogany,brown,.47),trail(20,t=>[s*(18+27*t),-10.5-4.6*sin(PI*t)-3.28*k]),.29)
   stroke(creases,hue(mahogany,brown,.26),trail(15,t=>[s*(19+16*t+1.8*sin(t*PI)),-39-36*t]),.39)
  }
 }
 if(grace)for(let k=0;k<3;k++)stroke(creases,hue(mahogany,brown,.49+.06*k),
  trail(28,t=>[(t-.5)*(78-8*k),35+6.7*k+1.63*sin(7.9*t+k*.73)+.68*cos(18*t)]),.27)
 bulb(head,skin,0x693728,-46,-32,faceZ(-46,-32)+.22,1.17,1.05,.63)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe2d8cb,0x75433c,(r/19)**1.7)
  if(r<6.17)c=hue(0x100d10,person.iris,(.56+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<3.11)c=0x100d10
  if(hypot(x+1.75,y-1.27)<1.1||hypot(x-2.74,y+.59)<.53)c=0xfffcf1
  if(grace&&r>=6.17)c=hue(0xe1cdb5,0x965750,ramp(r,5,16)*.84)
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
    const y=15.1+6.92*sin(2.63*t)+.61*cos(9*t)-20.1*t*(t-.45)**2+(s>0?1.25:-.32)
    return [x-s*32,y-15,faceZ(x,y)+1.38]
   }
   sheet(brow,wool,22,5,(u,v)=>{
    const [x,y,z]=browAt(u),r=(.77+1.22*(1-u))*(.51+.49*sin(1.28*PI*u))
    return [x,y+(v-.5)*3.36*r,z+.72*sin(PI*v),hue(grace?0x62534d:0x281b1a,mahogany,.45*abs(2*v-1))]
   },'',s<0)
   for(let i=0;i<39;i++){
    const u=i/40,[x,y,z]=browAt(u),j=random()*2.11-1.27
    seam(brow,wool,hue(grace?0x5d514e:person.hair,mahogany,.14+.43*random()),
     [[x,y-1.7*(1-u)+j,z],[x+s*(1+u),y+.36+j,z+1.18],[x+s*(2.6+u),y+2.46-3.64*u+j,z-.11]],.328,3,4)
   }
  const n=23,k=6,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,grace?.94-.48*v*v:1-.42*v*v],name+' / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x170f12,0x25171a,mahogany,hue(mahogany,brown,.41),hue(mahogany,0x2d1519,.42),mahogany,brown]
  const lower=[mahogany,hue(mahogany,brown,.15),brown,hue(mahogany,brown,.73),mahogany,hue(mahogany,brown,.6),brown]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.31+t*(grace?15.29:15.66))*s,y=1.16*t-.84,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise,sad){
   brow.position.y=15+4.36*raise+sad*1.92;brow.rotation.z=-s*(.136*raise+.189*sad)
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+(grace?7.54:7.97)*open+.73*v),bot=y+a*(-2.15-(grace?2.69:2.94)*open+.73*v)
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

 const vermilion=hue(brown,0x893737,grace?.33:.43)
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
   const t=i/24-1,u=abs(t),x=t*((grace?31.3:30.32)+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-60.56+smile*(8.29*u*u-1.96*t)-1.21*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*((grace?5.86:7.2)+bell(u,.27,.16)*2.33+round),lo=b-r*((grace?8.44:10.1)+round)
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


 for(const [label,m] of Object.entries({Portrait:portrait,Skin:skin,Tweed:wool,Metal:metal,Hair:coils,
  Leather:hide,Jacket:shell,Reflector:tape,Iris:eyeMat}))m.name=label
 const hair=node(head,name+' / hair')
 const ash=grace?0xe4ddd4:0x77513c,base=person.hair
 function scalp(a,t,puff=0){
  const z=cos(a),x=sin(a),fall=ramp(z,.744,-.53)
  const edge=(grace?65:58)-fall*(grace?128:114)+8*bell(z,.67,.18)-22*ramp(z,-.35,-1)+1.35*sin(11*a)
  const y=mix(edge,123.87,t),u=cross(y,1)*x
  const bulge=3.92+sin(t*2.91)*(grace?9:6)+puff
  const back=z>0?faceZ(u,y):mix(cross(y,3),cross(y,4),-z)
  return [u+x*bulge*(1-t**5),y+bulge*(.14+t),back+z*bulge*(1-t**5)]
 }
 sheet(hair,coils,62,23,(u,v)=>{
  const a=(u-.5)*tau
  return [...scalp(a,v,.64*cos(a*36+6*v)),hue(base,ash,random()*.15),.67+.34*v]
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
 for(const s of S){
  if(grace){
   for(let k=0;k<18;k++){
    const f=k/17
    const points=trail(14,t=>scalp(s*(-.188+3.02*t+.083*f+.057*sin(12*t+f*3))-.16,
     .057+.867*f-.136*t+.06*sin(6.7*t+f*2),5.71+4*sin(10*t+5*f)))
    lock(points,9.41+random()*2.21,hue(base,ash,.17+random()*.62))
    if(k%2===0)seam(hair,coils,hue(base,ash,.58),points.map(([x,y,z])=>[x*1.041,y+2,z*1.046]),.96,17)
   }
   for(let j=0;j<5;j++)lock(trail(10,t=>[
    s*(73+j*1.5+8*sin(6*t+j*.81)),54-86*t+6*j,
    26+12*cos(4*t+.47*j)+9*t]),2.84+j*.209,hue(base,ash,.29+.1*j))
   // The frames sit low on the bridge for close leather work.
   const metalRim=0xc58d55
   const glasses=t=>{
    const a=t*tau
    const x=34+28*cos(a),y=-21+15.81*sin(a)+1.5*cos(a)
    return [s*x,y,120-.26*x+.116*y]
   }
   seam(head,metal,metalRim,trail(34,glasses),1.45,34,7)
   seam(head,metal,0x633722,trail(20,t=>glasses(.016+.485*t)),2.11,22,6)
   seam(head,metal,0xbb9461,[[s*61,-18,101],[s*73,-16,91],[s*79,6,33],[s*82,9,0],[s*79,-5,-20]],1.81,10)
   bulb(head,metal,0xffda93,64*s,-18,101,3.25,2.64,2.7)
   circle(head,metal,brass,78*s,-32,12,8.38,1.39,16)
   bulb(head,metal,0x2d8276,78*s,-42,12,3.96,6,4.6)
  }else{
   // Clipper tracks on the shorter side and a rough part over the brow.
   for(let j=0;j<27;j++){
    const a=1.05+.063*j
    const p=trail(6,t=>scalp(s*(a+.187*t),.05+.564*t,.46))
    seam(hair,coils,hue(base,ash,.09+.15*random()),p,.85+random()*.78,6,4)
   }
   const stud=s>0?0xc49b66:0x7da6a1
   for(let j=0;j<(s<0?3:1);j++)bulb(head,metal,stud,(77+3*j)*s,-25+6*j,11,3.1-j*.42,3.3-j*.46,3.2)
   if(s<0)stroke(creases,hue(mahogany,high,.37),trail(11,t=>[-51+5*t,19-12*t]),.649,.61)
  }
 }
 if(grace){
  seam(head,metal,0xc59965,[[-7,-18,116],[-5,-14,119],[4,-14,119],[7,-18,116]],1.44,13)
  bulb(hair,coils,base,-6,-17,-111,53,45,38,-.25,22,13)
  for(let j=0;j<17;j++){
   const a=tau*j/17
   lock(trail(13,t=>[-6+(51+4*sin(t*4))*cos(a+3*t),-17+46*sin(a+3*t),-103-46*sin(PI*t)]),
    6.7,hue(base,ash,.17+random()*.5))
  }
  // Silver part. Shorter hairs follow the sweep over the crown.
  for(let j=0;j<12;j++){
   lock(trail(16,t=>scalp((t-.5)*2.58-.15,.55+.033*j+.084*sin(t*3.52),7.14+2.41*sin(t*11+j))),
    5.76,hue(base,ash,.37+random()*.38))
  }
 }else{
  for(let j=0;j<40;j++){
   const u=j/39
   const p=trail(17,t=>[
    -51+99*u+26*sin(PI*t)+13*t+1.56*sin(9*t+u*8),
    39+28*u+77*sin(PI*t*.886)+13*t+6*sin(11*t+u*5)-22*(2*u-1)**2,
    81-19*(2*u-1)**2+15*sin(PI*t*2)-153*t**1.39+27*u*(1-u)])
   const c=hue(base,ash,.038+random()**2*.386)
   lock(p,5.86+random()*3.17,c,-.27)
   if(j%4===0)seam(hair,coils,hue(c,ash,.29),p.map(([x,y,z])=>[x+2,y+2.34,z+3.11]),.79,17)
  }
 }
 return (t,voice,mouth,gaze,nod,sad)=>{
  const beat=t*(grace?3.39:4.01)
  const amp=voice*(.19+.81*ramp(sin(beat*1.09)+.37*cos(beat*.63),-.81,-.07))
  const open=Number.isFinite(mouth)?sat(mouth):amp*pow(abs(sin(PI*beat)),1.36)*(.64+.29*sin(beat*2.12))
  const stress=max(open,.29*amp),round=stress*ramp(cos(1.52*beat),.02,.82)
  const wide=stress*ramp(sin(1.31*beat),-.15,.73)
  const smile=(grace?.15:.069)-sad*.46+.058*cos(2.72*t)
  const phase=t/(grace?4.314:3.695)
  const clock=phase-Math.floor(phase)
  const blink=bell(clock,.661,.014)+.86*bell(clock,.705,.012)*ramp(sin(.51*t+.42),.29,.86)
  const dart=.21*Math.tanh(8*cos(1.41*t))+.117*sin(2.67*t)-.059
  for(const eye of eyesRig)eye(dart+gaze*.948,-.08-.72*sad-.51*nod,
   sat((grace?.889:.981)-blink-sad*.149-.055*nod,.018,1),stress*.391+.108*sin(t*1.937),sad)
  say(open,round,wide,smile,.19*open)
 }
 }
 const rise=1026
 const front=node(root,'Stance / shoulders',0,rise)
 const head=node(front,name+' / head',0,eyeY-rise,12)
 head.scale.set(grace?1.032:1.014,1.043,1.024)
 const expression=portraitOf(head)
 // A wool collar sits under the leather bib or the storm collar.
 const shoulder=grace?202:219,shadow=hue(coat,coal,.46),seamColor=hue(coat,thread,.21)
 spindle(front,skin,hue(brown,mahogany,.51),[[409,83,72],[468,56,58],[532,49,52],[577,56,58]])
 spindle(front,wool,grace?0xa78668:0x272733,[[372,104,88],[411,109,103],[449,97,93],[485,83,87],[501,59,65]],.012)
 for(let i=0;i<4;i++)spindle(front,wool,grace?0xd4b088:0x3a414a,[[468+i*7,92-i*3,92-i*2],[471+i*7,93-i*3,93-i*2]],.022)
 const sections=[[-155,215,154],[-148,218,157],[-87,214,153],[-17,186,141],[49,178,136],[88,176,132],
  [177,181,132],[226,187,137],[285,194,147],[334,199,145],[381,shoulder,132],[421,194,113],[452,133,96],[461,73,72]]
 function chest(a,y,d=0){
  let i=1
  while(i<sections.length-1&&y>sections[i][0])i++
  const [ya,wa,da]=sections[i-1],[yb,wb,db]=sections[i],t=sat((y-ya)/(yb-ya))
  const w=mix(wa,wb,t),h=mix(da,db,t),p=1+.022*sin(11*a+.014*y)+.013*cos(.024*y+6*a)
  return [(w*p+d)*sin(a),y,(h*p+d)*cos(a)]
 }
 function wrap(m,c,a,b,l,h,d=0,n=42,k=3){
  sheet(front,m,n,k,(u,v)=>[...chest(mix(a,b,u),mix(l,h,v),d),c])
 }
 const angle=(x,y,d)=>chest(Math.asin(sat(x/chest(PI/2,y)[0],-.973,.973)),y,d)
 function pad(m,c,x,y,w,h,d=10,tilt=0){
  sheet(front,m,10,4,(u,v)=>[...angle(x+(u-.5)*w,y+(v-.5)*h+(u-.5)*tilt,d),c])
 }
 wrap(shell,coat,-PI,PI,-155,461,0,66,39)
 wrap(shell,shadow,-PI,PI,-156,-128,3)
 wrap(metal,brass,-.026,.026,-145,435,4,3,21)
 for(const s of S){
  wrap(shell,seamColor,s*.05-.013,s*.05+.013,-149,418,6,2,23)
  if(grace){
   seam(front,hide,0x63331d,trail(23,t=>angle(s*(125-25*t),454-172*t,12)),14,25,8)
   seam(front,hide,0xae7851,trail(23,t=>angle(s*(129-25*t),454-172*t,25)),2.7,22)
  }
 }
 const ochre=0xf1ac29,signal=0xd6d4ad
 if(grace){
  // Split leather apron with fading tannin, hand stitching and a raised
  // maker's pocket. The tools remain under the bib when the sleeve lifts.
  const tan=0x84452a,welt=0x411d12
  const bib=(u,v,d=0)=>{
   const f=u*2-1,y=-448+766*v-13*pow(abs(f),3)*(1-v)**4
   const a=f*(1.36-.727*ramp(y,67,302))
   let [x,,z]=chest(a,max(-155,y),16+d)
   const skirt=ramp(y,-40,-287)
   const crease=sin(f*12+.012*y)+.64*cos(f*19-.006*y)+.53*sin(28*f)
   z+=9+skirt*21+crease*(3.7+2.51*skirt)
   return [x,y,z]
  }
  hide.side=T.DoubleSide
  sheet(front,hide,45,35,(u,v)=>{
   const wear=.21*bell(u,.24,.24)*bell(v,.7,.45)+.11*bell(u,.69,.079)
   return [...bib(u,v),hue(tan,0xbf9462,wear),.82+.23*random()+.106*sin(v*12+u*23)]
  })
  for(const s of S){
   for(const offset of [.014,.034]){
    seam(front,hide,offset===.014?welt:0xcf9152,trail(28,t=>bib(s<0?offset:1-offset,t,4.2)),offset===.014?3.88:1.19,28)
   }
   const u=s<0?.111:.889
   const [x,y,z]=bib(u,.975,9)
   circle(front,metal,brass,x,y,z,11,3.4)
   bulb(front,metal,welt,x,y,z,9,9,3)
  }
  seam(front,hide,welt,trail(27,t=>bib(t,.985,3)),5,27)
  seam(front,hide,0xc38f60,trail(25,t=>bib(t,.035,4)),1.56,25)
  const pouch=(u,v)=>bib(.265+.456*u,.498+.178*v,9+sin(u*PI)*13)
  sheet(front,hide,23,8,(u,v)=>[...pouch(u,v),v>.87?welt:0x65331e,.86+.21*random()])
  for(const i of [0,.235,.497,.771,1])seam(front,hide,0xd0a06e,trail(13,t=>pouch(i,t)).map(([x,y,z])=>[x,y,z+3]),1.33,13)
  for(const [u,h] of [[.105,71],[.37,99],[.63,61]]){
   const [x,y,z]=pouch(u,1)
   const a=node(front,'Cobbler tool '+h,x,y,z-10)
   a.rotation.z=(u-.5)*.341
   spindle(a,metal,0xcd924a,[[-11,6,6],[13,6,6],[18,11,11],[22,10,10]],0,14)
   spindle(a,hide,h===99?0x2e221d:0xb6713f,[[22,9,9],[28,11,11],[h-12,15,15],[h,11,11],[h+2,1,1]],0,13)
  }
  const [x,y,z]=bib(.5,.872,16)
  solid(front,hide,welt,x,y,z,128,54,12)
  solid(front,hide,0x996340,x,y,z+6,116,42,6)
  // A boot with a brass heel is Grace's shop mark.
  seam(front,metal,thread,[[x-15,y+11,z+11],[x-12,y-8,z+11],[x+16,y-8,z+11],[x+10,y-3,z+11],[x+2,y+3,z+11],[x+1,y+11,z+11]],2.55,16)
  solid(front,metal,brass,x-8,y-13,z+12,13,6,3)
 }else{
  // A high standing sea collar, taped seams, salt-bleached reflective
  // bands and a recessed radio behind the left storm flap.
  spindle(front,shell,navy,[[393,128,136],[429,149,143],[452,136,124],[489,115,108],[506,117,109],[512,96,97]],.024,34)
  spindle(front,shell,ochre,[[488,119,112],[496,121,113]],.014,32)
  for(const y of [-67,215]){
   wrap(shell,0x633321,-PI,PI,y-7,y+53,5)
   wrap(shell,ochre,-PI,PI,y,y+46,8)
   wrap(tape,signal,-PI,PI,y+9,y+37,11)
  }
  for(const s of S){
   const a=s*.623
   wrap(shell,ochre,a-.202,a+.202,264,441,8,9,13)
   wrap(tape,signal,a-.132,a+.132,264,441,11,7,14)
   pad(shell,shadow,s*106,74,108,134,11,17*s)
   pad(shell,coat,s*106,68,99,121,15,15*s)
   pad(shell,navy,s*106,134,102,32,18,14*s)
   for(let j=0;j<3;j++){
    const [x,y,z]=angle(s*(69+j*33),132,23)
    bulb(front,metal,0xac8660,x,y,z,4.39,4.37,3.6)
   }
  }
  wrap(shell,navy,-.102,.089,-141,447,17,4,28)
  for(let i=0;i<42;i++){
   const y=-124+i*13
   solid(front,metal,0x8b9792,...chest(.003,y,22),11,4,5)
  }
  const [x,y,z]=angle(-89,316,23)
  solid(front,hide,coal,x,y,z,73,112,34,0,-.26,.09)
  seam(front,hide,0x17181b,[[x-25,y+44,z],[x-30,y+121,z-16],[x-43,y+162,z-27]],4.67,8)
  for(let j=0;j<7;j++)solid(front,metal,0x596467,x+3,y-41+j*6,z+18,43,2,5,0,-.22,.09)
  solid(front,tape,0x78ba98,x-4,y+19,z+21,35,18,5,0,-.19,.08)
  for(let j=0;j<74;j++){
   const a=(random()-.5)*2.61,y=random()*522-124
   const [x,y0,z]=chest(a,y,13)
   bulb(front,shell,hue(coat,0xdbcaa8,.23+random()*.34),x,y0,z,.63+2.26*random(),.9+1.75*random(),1.2,a,4,3)
  }
 }
 // They both wear the same two-blade enamel pin.
 const [px,py,pz]=angle(grace?125:89,grace?367:314,grace?31:19)
 for(const s of S)bulb(front,metal,0x56868a,px+s*9,py+3,pz,13.5,5.78,4.21,s*.53)
 bulb(front,metal,brass,px,py-2,pz+4,4.62,6.59,3)
 const arms=[]
 for(const s of S){
  const upper=node(front,'Upper sleeve '+s,s*(shoulder+8),385,0)
  const lower=node(upper,'Elbow '+s,s*25,-294,1)
  const wrist=node(lower,'Wrist '+s,0,-271,2)
  const hand=node(wrist,'Palm '+s)
  const glove=grace?hide:skin,flesh=grace?ochre:brown
  arms.push({upper,lower,wrist,s})
  spindle(upper,shell,coat,[[-319,47,48,0,s*25],[-301,65,61,-2,s*26],[-277,57,57,-5,s*23],[-246,68,67,1,s*22],[-198,61,66,1,s*24],[-104,68,78,4,s*16],[-31,75,86,0,s*4],[10,66,74],[37,46,44,0,-s*16],[54,2,3,0,-s*39]],.037,25)
  spindle(lower,shell,coat,[[-262,38,41],[-242,54,53],[-218,52,57,2],[-194,56,56],[-166,59,57],[-116,62,58],[-58,65,67],[-22,66,66],[13,57,58],[32,44,41],[42,2,3]],.047,23)
  if(grace){
   spindle(lower,hide,0xba6415,[[-289,38,39],[-264,41,44],[-233,55,57],[-203,61,65],[-187,63,66]],.024)
   spindle(lower,hide,ochre,[[-278,38,43],[-240,55,56],[-209,61,68],[-197,60,67]],.022)
   for(const j of [-244,-235])spindle(lower,hide,0xa4570e,[[j,54,57],[j+3,55,58]],.019)
  }else{
   for(const y of [-217,-156]){
    spindle(upper,shell,ochre,[[y,69,74,1,s*22],[y+45,73,81,1,s*19]],.017)
    spindle(upper,tape,signal,[[y+9,71,77,1,s*22],[y+33,74,82,1,s*19]],.012)
   }
   spindle(lower,shell,navy,[[-268,39,45],[-250,59,57],[-221,58,57],[-198,61,63]],.03)
   spindle(lower,shell,ochre,[[-225,60,62],[-218,62,61]])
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
   if(grace)seam(hand,hide,0xd18719,trail(7,t=>bend(.89*t,8.44)),.91,8)
   else bulb(hand,skin,hue(flesh,0xe9bfa7,.38),...bend(.825,8.74),2.71,7.34,5.38,-s*.44)
  }
  seam(hand,glove,flesh,[[-9*s,-29,25],[-17*s,-47,44],[-24*s,-66,58],[-22*s,-86,56]],12.61,11,8)
  bulb(hand,glove,flesh,-22*s,-86,56,12.17,11.21,12.14)
  if(grace){
   for(let j=0;j<3;j++)seam(hand,hide,0xab6818,[[24*s,-16,-19+18*j],[28*s,-35,-17+18*j],[22*s,-63,-21+19*j]],1.26,7)
  }
  const legRig=node(root,'Boot '+s,s*99,0,0)
  legRig.rotation.y=s*.117
  spindle(legRig,wool,leg,[[91,67,76],[144,74,81,4],[177,68,77,4],[202,74,78,9],[263,66,75,4],[357,72,83],[426,68,81,6],[476,73,91,14],[504,78,98,15],[537,78,88,12],[592,81,93,7],[776,95,111,1],[861,101,115,-3,-s*6],[923,99,104,0,-s*13],[976,87,84,1,-s*15]],.039,32)
  seam(legRig,wool,hue(leg,0xa9b6bf,.13),[[s*71,151,0],[s*71,384,0],[s*78,551,11],[s*94,786,1],[s*92,897,0]],2.41,19)
  const leather=grace?0x422e26:0x20252a
  spindle(legRig,hide,leather,[[17,76,154,64],[35,75,154,61],[56,74,145,60],[77,72,131,51],[95,68,107,25],[114,65,91,9],[167,71,84,1],[181,73,81,1],[184,67,74]],.009,32)
  spindle(legRig,wool,0x151920,[[0,1,1,64],[0,73,149,64],[8,77,155,64],[28,77,155,63],[33,76,153,61]],0,32)
  for(let j=0;j<4;j++){
   const y=89+j*11,z=147-j*17
   seam(legRig,wool,0x716960,[[-43,y,z-17],[0,y+3,z+4],[43,y,z-17]],3.2,7)
  }
 }
 for(const a of parts.values())finish(a)
 parts.clear()
 const val=(v,a=0)=>Number.isFinite(v)?sat(v,a):0
 function update(t=0,act={}){
  if(!Number.isFinite(t))t=0
  const talk=+!!act?.talk,nod=val(act?.nod),gaze=val(act?.gaze,-1),reach=val(act?.reach),sad=val(act?.sad)
  const u=t+(grace?.635:1.915),breath=sin(u*(grace?1.87:2.36))
  const inflect=sin(3.32*u)*(.025+.45*talk)*.047
  front.position.y=rise+3.11*breath-6.32*sad-3.41*reach
  front.rotation.set((grace?.038:.011)+.008*breath+.032*sad+.092*reach,
   gaze*.156+.033*sin(u*.78),(grace?.016:-.009)+.011*cos(.76*u))
  head.rotation.set(.016+.19*nod+.097*sad+inflect,
   gaze*.309-.027*sin(u*.89),.019*sin(u*1.197)+(grace?-.076:.065)*sad)
  head.position.y=eyeY-rise+1.04*breath
  for(const {s,upper,lower,wrist} of arms){
   const ext=(grace?s>0:s<0)?reach:reach*.079
   upper.rotation.set(.042+.016*breath-.527*ext,-s*(.072+.026*breath),s*(.095+.019*breath+.057*ext))
   lower.rotation.set(-.233-.022*breath-1.197*ext,-s*(.098+.28*ext),-.073*s)
   wrist.rotation.set(.069+.417*ext,1.162*s*ext,-s*(.041+.157*ext))
  }
  expression(t,talk,act?.mouth,gaze,nod,sad)
 }
 update()
 return {root,eyeHeight,update,dispose(){
  root.removeFromParent()
  for(const x of pool)x.dispose()
  pool.clear()
 }}
}
