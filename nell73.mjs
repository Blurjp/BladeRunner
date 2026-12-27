import * as T from 'three'

// Nell Archer, night cook at the Exchange. Millimetres about the sole plane.
// As with the Palmers and Marnie, the head tracks a speaker and the lips,
// cheeks and eyelids move independently. No network or canvas is required.
export function makeNell73(){
 const name='Nell Archer'
 const person={hair:0x1c171b,iris:0x71442d,high:0xd88a66}
 const coat=0xeee0bc,leg=0x233339,brown=0x86412e,mahogany=0x421b21
 const green=0x166463,deep=0x112e35,white=0xffedd0,saffron=0xeb9a42,brick=0xb53d2a
 let scarf,cap,card
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=73439
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.596),wool=mat(.772),metal=mat(.293,.69)
 const coils=mat(.625),hide=mat(.528),shell=mat(.686),tape=mat(.278,.23)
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
 const eyeY=1511,eyeHeight=eyeY*.001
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
 [-112,3,59,31,4],[-108,31,79,22,-15],[-100,49,89,13,-30],[-86,63,91,8,-51],
 [-68,72,93,9,-67],[-48,79,98,5,-87],[-27,82,92,4,-97],[-15,81,89,-1,-102],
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
  return b+(13.27-.016*x)*bell(a,43,22)*bell(y,-28,19)+3.55*bell(a,46,16)*bell(y,-58,23)
   -7.65*bell(a,32,18)*bell(y,1,10)+6.49*bell(a,24,22)*bell(y,14+.034*x,8)
   +3.89*bell(a,32,16)*bell(y,-10,5)-2.16*bell(a,28,16)*bell(y,-15,2.81)
   +10.2*bell(w,0,14.2)*bell(y,-13,25)+18.8*bell(w,0,16.2)*bell(y,-32,11.42)
   +13.92*bell(abs(w),18.1,8.37)*bell(y,-36.71+.035*x,7.46)
   -4.79*bell(abs(w),17,7.69)*bell(y,-41.25+.04*x,2.61)
   -3.12*bell(w,0,4.5)*bell(y,-46.62,6.63)-4.45*bell(a,fold,3.88)*bell(y,-53,21)
   +6.85*bell(a,9,21)*bell(y,-59,13)-3.19*bell(y,-80,5.1)*bell(x,0,22)
   +4.44*bell(y,-96,12)*bell(x,0,21)-2.7*bell(y,-63,6.41)*bell(x,34,5.1)
   -1.78*bell(a,3.86+.036*y,2.65)*bell(y,22,13)-1.03*bell(x,0,39)*bell(y,34+.64*sin(x*.18),1.61)
 }
 const portrait=mat(.543)
 portrait.emissive.setHex(0x74342a);portrait.emissiveIntensity=.142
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
   const x=1.1+s*(7+15.3*u),y=-42.76+.049*x+3.02*sin(u*PI)+4.16*(v-.52)*sin(u*PI)
   return [x,y,faceZ(x,y)+.55,hue(0x301715,mahogany,.29*(1-v)+.43*u**4)]
  },'',s<0)
  stroke(head,hue(mahogany,brown,.43),trail(12,t=>[s*(22.62+3.51*sin(PI*t)),-32.74-7.31*t]),.42)
  for(let i=0;i<2;i++)stroke(creases,hue(mahogany,brown,.63),
   trail(13,t=>[s*(46+12*t),3.77-3*i+t*(3.4-3.7*i)]),.29)
  stroke(creases,hue(mahogany,brown,.71),trail(13,t=>[s*(19+25*t),-10.9-3.6*sin(PI*t)+3*t]),.27)
  for(let i=0;i<11;i++){
   const x=s*(14+random()*42),y=-12-21*random()+.065*abs(x),r=.23+random()**3
   bulb(head,skin,hue(0x3a1c17,brown,.26+random()*.47),x,y,faceZ(x,y)+.29,r,r*.93,.25,.16,5,3)
  }

  // Under-eye folds fan toward her temples. The dimple on the right is deeper.
  for(let i=0;i<2;i++)stroke(creases,hue(mahogany,brown,.54+i*.12),
   trail(14,t=>[s*(25+11*t+2*i),-38-26*t+2.2*i]),.34)
  bulb(head,metal,brass,s*82,-21,9,4.96,5.27,4.1)
  bulb(head,tape,0x4fbbaa,s*82,-21,11,3.77,3.72,3.45)
 }
 bulb(head,skin,0x2e1317,-41,-52,faceZ(-41,-52)+.29,1.94,2.2,.95)
 for(const [j,y] of [27,36,43].entries()){
  stroke(creases,hue(mahogany,brown,.76),trail(32,t=>[(2*t-1)*(38-6*j),y+1.36*sin(9*t)+1.79*sin(PI*t)]),.28)
 }
 // Reading frames sit slightly below her pupils. Offset temples
 // wrap past the cheekbones without hiding the activity of either lid.
 const rim=0x482b23
 for(const s of S){
  const round=a=>[s*(34.8+24.19*sin(a)),-4.87+16.88*cos(a)+1.22*sin(a),112-7.15*sin(a)-1.1*cos(a)]
  seam(head,metal,brass,trail(32,t=>round(t*tau)),1.08,36,7)
  seam(head,hide,rim,trail(18,t=>round((t-.5)*PI)),2.18,20,7)
  seam(head,metal,brass,[[s*58,-2,105],[s*69,1,93],[s*81,6,44],[s*83,10,2],[s*82,4,-11]],1.55,17)
  bulb(head,metal,0xf2bf75,s*58,-2.4,106,2.1,2.2,2.35)
 }
 seam(head,metal,brass,[[-12,1,119],[0,4,116],[12,1,119]],1.55,18,7)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.341)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xd4cabf,0x8d4845,(r/16)**1.44)
  if(r<6.19)c=hue(0x100d10,person.iris,(.56+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
    const y=14.46+3.39*sin(2.8*t)+.39*cos(9*t)-24.6*t*(t-.45)**2+(s>0?1.58:-.24)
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
  const upper=[0x12090b,0x251014,mahogany,hue(mahogany,brown,.41),hue(mahogany,0x2d1519,.42),mahogany,brown]
  const lower=[mahogany,hue(mahogany,brown,.15),brown,hue(mahogany,brown,.73),mahogany,hue(mahogany,brown,.6),brown]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(32.03+t*16.64)*s,y=-.43*t-1.46,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise,sad){
   brow.position.y=15+3.94*raise+sad*1.56;brow.rotation.z=-s*(.136*raise+.153*sad)
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.71*open+.73*v),bot=y+a*(-2.15-2.82*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+1.1+a*(4.3-1.43*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*33.29-2.73*h)*5.22/W,.5+(y1-1.84*v+1.12)*5.22/H)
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

 const vermilion=hue(brown,0xad544d,.507)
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
   const t=i/24-1,u=abs(t),x=t*(34.8+wide*3.19-6.47*round+smile*4.16)
   const r=pow(max(0,1-t*t),.81),line=-61.15+smile*(8.29*u*u-1.96*t)-1.21*u*u+.69*sin(u*u*4.22)-1.14*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(8.84+bell(u,.287,.195)*1.94+round),lo=b-r*(11.06+round)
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



 for(const [key,m] of Object.entries({Portrait:portrait,Skin:skin,Canvas:wool,Brass:metal,Curls:coils,
   Shoe:hide,Poplin:shell,Enamel:tape,Iris:eyeMat}))m.name=key
 const hair=node(head,'Nell / silver edges')
 const ash=0xbaada1,base=person.hair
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

 // Short grey curls, tucked into the cloth except on both temples.
 for(let i=0;i<89;i++){
  const a=(i/89-.5)*tau+.028*random(),height=edgeOf(a),b=cos(a)
  const dye=hue(base,ash,.04+.39*random()**4+.23*bell(b,.36,.24))
  const [x,y,z]=scalp(a,height+1,4.6)
  bulb(hair,coils,dye,x,y,z,6.7,5.2+random()*5,6.3,.4*sin(a),7,5)
  const fringe=trail(16,t=>{
   const r=PI*t*4.63,amp=5.6*sin(t*PI)
   return scalp(a+.076*t+.052*cos(r),height-7.8*sin(t*PI)+amp*sin(r)+3,5.71+cos(r)*1.4)
  })
  seam(hair,coils,hue(dye,ash,random()**4*.37),fringe,.82,17,4)
 }
 scarf=node(head,'Nell / patterned wrap')
 cap=node(head,'Nell / swimming cap')
 function wrapPoint(a,v,k=0,swim=false){
  const w=sin(a),z=cos(a),edge=11+42*z-23*max(0,-z)+14*z*z+4.5*w
  const y=mix(edge,swim?146:156,sin(v*PI/2))
  const scale=sqrt(max(0,1-((y-19)/(swim?127:137))**2))
  const r=scale*(1+(swim?.004:.032)*sin(9*a+v*11)*sin(v*PI))
  const roll=(swim?1:2.15)*sin(a*3+v*32)*cos(v*PI/2)
  return [(106*r+roll+k)*w+v*v*7,y,-12+z*((z>0?120:131)*r+roll+k)]
 }
 for(const [group,swim] of [[scarf,false],[cap,true]]){
  const m=swim?hide:shell,color=swim?0x2ca4ad:brick
  sheet(group,m,84,32,(u,v,i,j)=>{
   const a=u*tau
   const print=swim?color:hue(color,saffron,
    j===6||j===13?.95:.29+.24*cos(31*a+6*v)*sin(7*a+v*26))
   return [...wrapPoint(a,v,0,swim),print,.95+.062*sin(a*6-v*32)]
  })
  for(const [v,c,r] of [[.005,color,4.16],[.051,white,1.26],[.086,swim?green:saffron,2.46],[.138,white,1.05]])
   seam(group,m,c,trail(73,t=>wrapPoint(t*tau,v,1.56,swim)),r,78,r===4.16?7:5)
  if(swim){
   for(const sign of S){
    seam(group,hide,0x9de4d6,trail(43,t=>wrapPoint(t>.5?PI-sign*.37:sign*.37,1-abs(t*2-1),1,true)),1.94,44)
   }
  }else{
   for(let j=0;j<24;j++){
    const a=j*tau/24
    seam(group,shell,j%3===0?0x5d2130:0xf5cc82,
     trail(12,t=>wrapPoint(a+.063*sin(t*tau),.239+.064*cos(t*tau),1.38)),1.22,14)
   }
   // The two ends of the wrap pass through a small off-centre knot.
   for(const side of S){
    bulb(group,shell,0xc85621,33+side*25,125,68,31,15,18,side*.43,22,13)
    seam(group,shell,saffron,trail(18,t=>[33+side*27+29*cos(t*tau),125+12.6*side*cos(t*tau)+10*sin(t*tau),82]),2.6,21)
   }
   bulb(group,shell,brick,33,117,79,16,18,17,-.16,18,10)
   seam(group,shell,0xe99332,[[27,100,79],[26,108,92],[29,122,95],[35,132,89],[36,135,78]],2.22,15)
  }
 }
 return (t,voice,mouth,gaze,nod,sad,blinkOverride)=>{
  const beat=t*3.212
  const amp=voice*(.19+.81*ramp(sin(beat*1.09)+.37*cos(beat*.63),-.81,-.07))
  const open=Number.isFinite(mouth)?sat(mouth):amp*pow(abs(sin(PI*beat)),1.36)*(.64+.29*sin(beat*2.12))
  const stress=max(open,.29*amp),round=stress*ramp(cos(1.52*beat),.02,.82)
  const wide=stress*ramp(sin(1.31*beat),-.15,.73)
  const smile=.149-sad*.423+.058*cos(2.72*t)
  const phase=t/4.438
  const clock=phase-Math.floor(phase)
  const blink=Number.isFinite(blinkOverride)?sat(blinkOverride):bell(clock,.661,.014)+.86*bell(clock,.705,.012)*ramp(sin(.51*t+.42),.29,.86)
  const dart=.135*Math.tanh(8*cos(1.41*t))+.073*sin(2.67*t)+.094
  for(const eye of eyesRig)eye(dart+gaze*.948,-.024-.31*sad-.41*nod,
   sat(.968-blink-sad*.149-.055*nod,.018,1),stress*.391+.108*sin(t*1.937),sad)
  say(open,round,wide,smile,.19*open)
 }
 }

 const rise=884
 const front=node(root,'Nell / shoulders',0,rise)
 const head=node(front,name+' / head',0,eyeY-rise,18)
 head.scale.set(1.034,1.025,1.012)
 const expression=portraitOf(head)
 const straps=node(front,'Nell / apron straps')
 const shoulder=182
 spindle(front,skin,hue(brown,mahogany,.27),[[401,90,86],[444,72,72],[480,59,53],
  [515,54,56,0,0,.79],[533,53,57,0,0,.68],[560,56,58,0,0,.51],[588,58,60,0,0,.34]])
 // The high stand collar is open at centre front with a rolled binding.
 spindle(front,shell,coat,[[399,109,105],[446,94,92],[457,82,83],[488,74,75],[490,61,62],[468,51,51]],.016,48)
 for(const y of [457,486]){
  const r=y===457?84:76
  seam(front,shell,green,trail(46,t=>[sin(t*tau)*r,y,cos(t*tau)*r]),2.19,48)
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
 jacket(shell,coat,-PI,PI,()=>-209,()=>467,0,74,71)
 // Work shirt, asymmetrical kitchen placket with white enamel snaps.
 for(const x of [-33,-18,6,27]){
  seam(front,shell,x===-33||x===27?0xe9c18e:white,trail(16,t=>angle(x,311+t*146,5.1)),1.64,18)
 }
 for(const y of [359,412,453]){
  bulb(front,metal,brass,...angle(6,y,6),7,7,4)
  bulb(front,tape,white,...angle(6,y,9),5,5,3)
 }
 // Apron bib, skirt and reinforcement around the pocket.
 function apron(a,y,d=0){
  const shape=chest(a,y,d+10)
  const fold=ramp(120-y,0,327)
  return [shape[0]+12*fold*sin(a),y,shape[2]+fold*(18+11*sin(12*a-y*.006)+6*cos(a*7))]
 }
 sheet(front,wool,66,43,(u,v)=>{
  const y=mix(-346,342,v),a=(2*u-1)*mix(1.831,.56,ramp(y,88,314))
  return [...apron(a,y),hue(green,0x548e86,.18*random()+.11*sin(11*a)*sin(11*a)),.94+.06*sin(16*a-y*.058)]
 })
 for(const sign of S){
  const rim=trail(42,t=>{
   const y=mix(-346,342,t),a=sign*mix(1.831,.56,ramp(y,88,314))
   return apron(a,y,2)
  })
  seam(front,wool,deep,rim,3.21,46)
  seam(front,wool,thread,rim.map(([x,y,z])=>[x-sign*5.37,y,z+2.31]),1.28,44)
  const join=trail(31,t=>angle(sign*(94+11*sin(PI*t)),342+108*t,11))
  const strap=[...join,[sign*95,458,41],[sign*94,464,17],[sign*95,460,-11],[sign*98,447,-41],[sign*109,425,-94],[sign*112,376,-121],[sign*118,314,-133],[sign*139,205,-111],[sign*142,96,-92]]
  seam(straps,wool,deep,strap,13.9,54,8)
  for(const i of S)seam(straps,wool,white,join.map(([x,y,z])=>[x+i*5.6,y,z+13.68]),1.29,33)
  const [x,y,z]=strap[0]
  bulb(front,metal,brass,x,y-6,z+11,10,10,5.66)
  bulb(front,hide,deep,x,y-6,z+14,4.2,4.2,3.6)
  sheet(front,wool,13,8,(u,v)=>[...apron((.016+u*.571)*sign,-121+v*169-8*sin(PI*u),6),0x165452],'',sign<0)
 }
 for(const y of [-338,-328,319,332]){
  const a=y<0?1.827:.562
  seam(front,wool,y===-338||y===332?deep:thread,trail(60,t=>apron((2*t-1)*a,y,3.6)),1.97,60)
 }
 for(const y of [-301,-290,41]){
  const a=y>0?.589:1.85
  seam(front,wool,0x749c8f,trail(48,t=>apron((2*t-1)*a,y,7.73)),2.12,49)
 }
 wrap(wool,deep,-PI,PI,74,114,19,76,8)
 for(const y of [75,108])wrap(wool,thread,-PI,PI,y,y+3,21,81,2)
 // Cream tea towel with three woven red stripes through the right loop.
 const towel=node(front,'Nell / tea towel',144,104,135)
 towel.rotation.y=.71
 sheet(towel,shell,17,56,(u,v,i,j)=>{
  const z=7*cos(tau*u*2.51+v*1.91)
  return [(u-.5)*(109-35*v),-306+332*v,61-43*v+z,j===3||j===4||j===8||j===10?brick:coat]
 })
 seam(towel,wool,white,[[-41,-3,19],[-14,12,26],[21,11,19],[38,0,17]],3.21,9)
 const pin=node(front,'Nell / enamel nameplate',-46,282,169)
 pin.rotation.y=-.176;pin.rotation.z=-.019
 solid(pin,metal,brass,0,0,0,91,36,7)
 solid(pin,tape,white,0,0,4,87,32,4)
 solid(pin,tape,brick,-31,0,7,15,24,2)
 solid(pin,tape,white,-31,0,8,11,3,1)
 for(const letter of [[[-16,-8],[-16,8],[-7,-8],[-7,8]],[[8,8],[-2,8],[-2,-8],[8,-8]],[[-2,0],[5,0]],[[13,8],[13,-8],[23,-8]],[[27,8],[27,-8],[37,-8]]]){
  for(let i=1;i<letter.length;i++){
   const [a,b]=letter[i-1],[x,y]=letter[i]
   solid(pin,tape,deep,(x+a)/2,(y+b)/2,7,hypot(y-b,x-a)+2,2.36,1.9,0,0,atan2(y-b,x-a))
  }
 }
 // The disputed shift is visible on a grey rather than brass card.
 card=node(front,'Nell / food card',60,225,163)
 card.rotation.y=.29;card.rotation.z=.142
 solid(card,metal,0x657678,0,0,0,60,84,4)
 for(let i=0;i<6;i++)solid(card,tape,deep,-12+5*i,-18,2,2.58,16,1)
 solid(card,metal,brass,0,42,0,13,18,6)
 for(let i=0;i<54;i++){
  const y=-167+random()*412,a=(random()-.5)*1.54
  bulb(front,wool,hue(green,thread,random()*.36),...apron(a,y,4.3),.88+random()*1.92,.86+random()*3.57,1,.367,5,4)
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

  // Rolled cuffs, bare forearms and the band from the municipal pool.
  spindle(upper,shell,white,[[-289,71,70,4,s*39],[-279,78,73,4,s*39],
   [-246,79,78,2,s*36],[-237,76,76,2,s*35],[-234,64,65,1,s*34]],.036,32)
  for(const y of [-281,-273,-247])
   seam(upper,wool,y===-273?saffron:green,trail(37,t=>[s*38+78*sin(t*tau),y+4.4*cos(t*tau),4+76*cos(t*tau)]),2.63,39)
  spindle(lower,skin,brown,[[-264,30,33],[-246,32,36],[-210,35,37],[-192,36,42],[-160,39,47],[-141,43,51],
   [-123,46,54],[-59,56,60],[-32,58,62],[0,60,61],[32,49,47],[51,2,5]],.014,26)
  for(let j=0;j<2;j++)seam(lower,skin,hue(mahogany,brown,.8),[[27*s,-49+j*4,51],[9*s,-51+j*5,61],[-17*s,-38+j*2,59]],1.42,7)
  if(s<0){
   spindle(lower,hide,0x209a9f,[[-239,34,38],[-214,37,40]],.01,27)
   for(const y of [-235,-216])spindle(lower,hide,white,[[y,37,41],[y+2,37,41]],0,27)
   solid(lower,metal,brass,0,-225,39,26,16,4)
  }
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
  if(s>0)spindle(hand,metal,0xb99563,[[-94,11.22,10.74,-.9,4],[-89,11.2,11.2,-1,5.3]],0,16)
  const legRig=node(root,'Shoe '+s,s*96,0,0)
  boots.push(legRig)
  legRig.rotation.y=s*.131
  legRig.position.z=s*19
  spindle(legRig,wool,leg,[[91,67,76],[144,74,81,4],[177,68,77,4],[202,74,78,9],[263,66,75,4],[357,72,83],[426,68,81,6],[476,73,91,14],[504,78,98,15],[537,78,88,12],[592,81,93,7],
   // Tuck the trousers into the apron. The stance staggers the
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
 for(const anchor of [pin,towel,...boots]){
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
 // On Ruth's trial rota, Nell comes back wearing a coat done up in a hurry.
 // One side hangs a button pitch below the other. Keep this on a separate
 // mesh so the day-to-day cook's uniform remains the neutral export pose.
 const over=node(front,'Nell / missed button')
 const street=[over],indigo=0x333f5b,lining=0xb58965
 for(const {s,upper} of arms){
  const sleeve=node(upper,'Nell / rolled coat sleeve '+s)
  street.push(sleeve)
  spindle(sleeve,wool,indigo,[[-304,74,72,8,s*39],[-298,89,87,5,s*39],[-220,91,88,5,s*37],
   [-210,86,86,6,s*33],[-178,89,91,3,s*31],[-121,92,97,4,s*25],[-85,95,103,3,s*17],
   [-36,93,108,3,s*11],[10,84,104,1,-s*7],[51,63,76,1,-s*19],[80,8,16,2,-s*47]],.013,28)
  spindle(sleeve,wool,lining,[[-302,92,91,5,s*38],[-287,96,91,5,s*38],[-238,94,93,5,s*38]],.021,24)
  function at(u,v){
   const y=mix(-287+43*s,466,v)
   const a=s*mix(-.114+.544*ramp(y,254,466),PI,u)
   const b=ramp(196-y,0,371)
   const [x,,z]=chest(a,y,39+16*b)
   return [x,y,z+14*b+6*s*bell(a,0,.38)]
  }
  sheet(over,wool,29,38,(u,v)=>[...at(u,v),indigo,.84+.14*cos(16*u+v)],'',s<0)
  seam(over,wool,lining,trail(37,t=>at(.005,t)),2.97,38)
  seam(over,wool,0x789499,trail(37,t=>at(.015,t)),1.4,38)
  // Cover the sleeve join with a double-faced storm yoke, overstitched at the edge.
  const yoke=(u,v)=>{
   const a=mix(.44,PI,u),x=sin(a),z=cos(a)
   const w=mix(326,113,v)+29*sin(v*PI)
   const h=mix(199,112,v)+15*sin(v*PI)
   return [s*w*x,309+v*166+27*sin(PI*v)+10*z-20*x, h*z]
  }
  sheet(over,wool,31,9,(u,v)=>[...yoke(u,v),0x384962,.81+.14*v],'',s<0)
  seam(over,wool,indigo,trail(24,t=>yoke(t,0)),5.67,26)
  seam(over,wool,0x8396a6,trail(24,t=>yoke(t,.053)),1.22,26,4)
  // Facing follows the open collar up to the nape, hiding the work shirt straps.
  const lapel=[[s*5,253,206],[s*62,318,188],[s*96,371,157],[s*83,431,124],
   [s*65,476,86],[s*89,496,54],[s*102,504,5],[s*89,503,-54],[0,502,-102]]
  seam(over,wool,0x2d354d,lapel,16,27,9)
  const edge=[[s*5,253,206],[s*119,328,194],[s*165,399,159],[s*129,413,149],
   [s*173,441,106],[s*115,481,65],[s*110,484,3],[s*89,489,-54],[0,489,-114]]
  sheet(over,wool,5,8,(u,v,i,j)=>[
   ...lapel[j].map((a,k)=>mix(a,edge[j][k],u)+(k===2?18*sin(u*PI):0)),0x42536b],'',s<0)
  seam(over,wool,0x566977,edge,3.58,19)
  bulb(over,wool,0xbe9661,s*107,375,182,5.2,5.2,4)

 }
 for(let i=0;i<6;i++){
  const y=-210+i*86
  const [x,,z]=chest(.024,y,45)
  bulb(over,wool,lining,x,y,z+32*ramp(196-y,0,371)+6,12,12,5.5,0,11,5)
 }
 for(const a of parts.values())finish(a)
 parts.clear()
 const val=(v,a=0)=>Number.isFinite(v)?sat(v,a):0
 function update(t=0,act={}){
  if(!Number.isFinite(t))t=0

  const d=act?.duty||{},paired=d.choice==='pair',relief=d.decision==='share'||d.decision==='loan'
  const wear=!!(paired&&d.proof&&d.decision!=='private'&&act?.after!=='lane')
  const outdoors=d.decision==='share'&&act?.shift!==false
  for(const part of street)part.visible=outdoors
  straps.visible=!outdoors
  cap.visible=wear;scarf.visible=!wear
  card.visible=d.deal==='clock'&&!d.decision
  const talk=+!!act?.talking,nod=val(act?.nod),gaze=val(act?.gaze,-1)
  const reach=val(val(act?.reach)+.082*paired+.063*talk)
  const sad=val(val(act?.sad)+.128*card.visible+.283*(d.decision==='private')-.195*relief)
  const u=t+.31,breath=sin(u*1.647+.226*sin(t*.7))
  const inflect=(sin(3.31*u)+.22*sin(7.2*u))*(.005+.032*talk)
  front.position.y=rise+3.12*breath-6.59*sad-2.89*reach
  front.rotation.set(.006+.008*breath+.039*sad+reach*(.071-.047*abs(gaze)-.037*sad),
   gaze*(.148-.077*reach-.036*sad)+.028*sin(u*.81),.008+.009*cos(.72*u)-.012*sad)
  head.rotation.set(.014+.206*nod+.099*sad+inflect,
   gaze*.32-.028*sin(u*.91),.021*sin(u*1.067)-.087*sad+.042*paired)
  head.position.y=eyeY-rise+1.09*breath
  for(const {s,upper,lower,wrist} of arms){
   const ext=s<0?reach:.119*reach+.094*card.visible
   upper.rotation.set(.035+.014*breath-.471*ext,-s*(.081+.027*breath),s*(.077+.014*breath+.044*ext))
   lower.rotation.set(-.318-.033*breath-1.064*ext,-s*(.119+.36*ext),-.064*s)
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
