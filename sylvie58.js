import * as T from 'three'

// Sylvie Nash. The same millimetre rig convention, portrait mesh and
// two-link arm solver as Ada's. Contact points are returned in world metres.
export const sylvieViews58={
 portrait:[.165,1.596,.959,0,1.544,.104,31],
 medium:[-.172,1.465,1.49,0,1.369,.186,38],
 hands:[.164,1.387,1.128,0,1.184,.342,38]
}
export function makeSylvie58(){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=580331
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x88513b,mahogany=0x5c302c,high=0xa66b4f,brass=0xc17447
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Sylvie Nash'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Sylvie / torso',0,1009),head=node(chest,'Sylvie / head',0,528,34)
 const eyePoint=node(head,'Sylvie / sightline',0,0,81)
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

 // A wide oval, full cheeks and a low bridge. Cross sections run from
 // chin to crown and give width, front, temple and back in profile.
 const sections=[[-117,1,52,28,6],[-115,20,78,12,-7],[-108,32,86,9,-22],
  [-95,46,90,6,-39],[-82,55,90,6,-59],[-69,62,92,4,-75],[-51,69,90,3,-82],
  [-34,76,87,1,-93],[-23,78,85,-1,-98],[-8,76,84,-3,-101],[6,75,85,-1,-104],
  [18,75,87,0,-106],[36,76,88,0,-105],[54,74,84,-3,-104],[77,69,74,-8,-97],
  [94,56,57,-9,-85],[109,39,35,-11,-61],[119,1,-13,-13,-13]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }

 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1),b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.435))
  return b+9.7*bell(a,39,23)*bell(y,-26,22)-2.1*bell(a,51,14)*bell(y,-62,16)
   -7.23*bell(a,31,17)*bell(y,1,12)+3.8*bell(a,29,22)*bell(y,15,8)
   +2.51*bell(a,31,13)*bell(y,-10.3,3.6)+1.91*bell(a,14,12)*bell(y,-18,6)
   +8.86*bell(x,0,11.7)*bell(y,-14,25)+18.91*bell(x,0,13.1)*bell(y,-32,10.3)
   +12.51*bell(a,14.9,6.9)*bell(y,-37.2,6.55)-3.15*bell(a,13,6.9)*bell(y,-41.7,2.32)
   -1.33*bell(x,0,4.2)*bell(y,-49.1,7.4)-1.2*bell(a,22-.35*(y+40),3.1)*bell(y,-54,17)
   +4.35*bell(a,11,19)*bell(y,-59,14)-2.52*bell(y,-82,5.1)*bell(x,0,24)
   +3.31*bell(y,-96,12)*bell(x,0,22)-2.2*bell(y,-60,5.4)*bell(x,33,3.1)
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
 const F=120,Ht=114,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  const a=(u-.5)*tau,y=-117+236*v,x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(u*10,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.88]
  const cheek=bell(s,37,19)*bell(y,-26,18),temple=bell(s,62,14)*bell(y,22,21)
  const red=bell(s,11,11)*bell(y,-34,14),lip=bell(s,18,17)*bell(y,-66,9)
  const shadow=bell(s,34,17)*bell(y,-5,10),ruddiness=cheek*.42+red*.47+lip*.23
  const shade=1-.23*shadow-.18*temple-.28*bell(s,11,11)*bell(y,-41,3)
   -.09*bell(s,18-.34*(y+40),2.1)*bell(y,-54,21)-.24*bell(y,-84,5)*bell(s,0,21)-.42*ramp(-y,101,116)
  const tint=hue(0x965b40,0x873a32,.039+ruddiness+.12*temple)
  return [x,y,faceZ(x,y),tint,shade*(.98+.04*random())]
 },'Sylvie / portrait')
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
  bulb(head,skin,brown,76*s,-9,0,11.4,26,13,-.17*s)
  bulb(head,skin,mahogany,80*s,-10,9,5.5,19,5)
  seam(head,skin,high,[[s*76,5,13],[s*82,12,11],[s*85,3,11],[s*83,-14,12],[s*77,-28,10]],1.9,19)

  stroke(head,0x36191a,trail(15,t=>[s*(5.12+12.09*t),-41.2+2.1*sin(PI*t)-.56*t]),.93,.24)
  stroke(head,mahogany,trail(11,t=>[s*(20.5+1.52*sin(PI*t)),-34.1-6.8*t]),.31)
  stroke(head,0x6c4135,trail(16,t=>[s*(17+29*t),-7.34-3.94*sin(PI*t)]),.19)
  for(let j=0;j<16;j++){
   const x=s*(4+random()*49),y=-18-random()*15+3*sin(x*.24),r=.16+.82*random()**2
   bulb(head,skin,hue(0x472227,brown,random()*.76),x,y,faceZ(x,y)+.18,r,.89*r,.24,.16,6,3)
  }
 }

 // The small mole under her left eye, and another just below the chin.
 for(const [x,y,r] of [[42,-16,1.37],[-24,-94,1.12]])
  bulb(head,skin,0x39211b,x,y,faceZ(x,y)+.13,r,r,.52)
 // Cocoa iris, two reflected work lights and a dark limbal ring.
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
   const x=s*(10.4+44.7*t),y=15.6+7.59*sin(t*2.44)-16.4*(t-.49)**2*t+(s===1?1.74:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x281b1a,hair.slice(1,21),2.21,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.22-1.61
   seam(brow,wool,i%5?0x231415:0x4b3024,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Sylvie / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x170f12,0x25171a,0x603532,0x875041,0x5d332c,0x895348,0x93553d]
  const lower=[0x5e3328,0x6b4037,0xad7256,0x995a46,0x82513d,0x95573b,0x955a46]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.81+t*16.05)*s,y=2.68*t-.46,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+4.36*raise;brow.rotation.z=-s*.147*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.99*open+.73*v),bot=y+a*(-2.15-2.94*open+.73*v)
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

 const lipColors=[brown,0x78413a,0x883c40,0x974b48,0xae6159,0x944845,0x763b3e,
  0x47212a,0x230f15,0x331823,0x351c22,0x8c6554,0xe4d8be,0x4e2229,0x5f2c33,
  0x733337,0x763637,0x703333,0x823d37,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Sylvie / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile,tremble){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(29.04+wide*3.19-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.81),line=-62.2+smile*(7.41*u*u-1.93*t)-.83*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(7.99+bell(u,.22,.14)*2.53+round),lo=b-r*(9.53+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.61+r*(1.17*thick[j]+round*2.36)+.79*smile*u)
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

 // Twists run from the hairline into a pinned knot. Offset the two
 // strands on either side of the central path, then wind them together.
 const hair=node(head,'Sylvie / swept twists')
 const espresso=0x20171c,umber=0x322027,copper=0xcf7852,champagne=0xf0b671
 function crown(a,v,lift=0){
  const i=sin(a),j=cos(a),corner=bell(j,.37,.27)
  const edge=64+3*sin(3*a)-2*cos(7*a)-32*corner-131*ramp(j,.67,-.62)
  const y=mix(edge,118.967,v),x=i*cross(y,1)
  const z=j>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-j)
  const r=2.64+4.41*ramp(v,.02,.48)+lift
  return [x+i*r*(1-v**7),y+r*(.11+v),z+j*r*(1-v**7)]
 }
 sheet(hair,wool,76,21,(u,v)=>[...crown((u-.5)*tau,v),espresso,.54+random()*.73])
 const knot=node(head,'Sylvie / pinned knot',3,135,-49)
 bulb(knot,wool,espresso,0,5,0,57,46,58,.018,22,16)
 for(let i=0;i<22;i++){
  const a=tau*(i/22-.48)
  const rootA=a+.04*sin(5*a)
  const radius=3.96+random()
  for(const side of S){
   const c=hue(espresso,umber,.11+.68*random())
   const strands=trail(28,t=>{
    const winding=5*tau*t+.13*i
    const b=rootA-.56*t+.053*side*cos(winding)
    const [x,y,z]=crown(b,t**.98,.64+side*2.36*sin(winding))
    return [x,y,z-26*t**3]
   })
   seam(hair,wool,c,strands,radius,25,5)
  }
  const p=trail(25,t=>{
   const angle=a+1.67*t,rad=31+22*sin(t*PI)+2.8*sin(10*t*PI)
   return [rad*sin(angle),-25+75*t+9.4*sin(t*PI),rad*cos(angle)]
  })
  seam(knot,wool,hue(espresso,umber,random()),p,7.1,21,5)
  if(i%4===0)seam(knot,metal,brass,p.slice(8,12),7.9,4,7)
 }
 for(let i=0;i<44;i++){
  const a=-1.1+2.2*i/43,v=.018+random()*.076
  seam(hair,wool,i%3?espresso:umber,trail(5,t=>crown(a+.04*t,v*t-.028,.7+1.17*sin(t*PI))),.58,6,4)
 }
 // Her reading frames rest above the eyebrows. The lenses sit just
 // behind the wire, tinted enough to catch the florist's grow lights.
 const specs=node(head,'Sylvie / copper readers',0,48,98)
 specs.rotation.x=-.137;specs.rotation.z=-.036
 const lens=mat(.176)
 lens.transparent=true;lens.opacity=.16;lens.depthWrite=false;lens.side=T.DoubleSide
 for(const s of S){
  const frame=t=>[s*(32.2+24.72*cos(t*tau)),18.77*sin(t*tau),-2.1-4.1*cos(t*tau)]
  seam(specs,metal,copper,trail(36,frame),1.19,36,6)
  seam(specs,metal,champagne,trail(18,t=>frame(t*.49)),.41,18,4)
  sheet(specs,lens,32,4,(u,v)=>{
   const [x,y,z]=frame(u)
   return [mix(32.2*s,x,v),y*v,-2.5+v*(z+1.69),0xbbd9cc]
  },'',s>0)
  seam(specs,metal,copper,[[s*55,4,-6],[s*67,2,-13],[s*76,-9,-46],[s*80,-37,-94]],1.52,19,5)
  bulb(specs,metal,champagne,s*58,3,-5,3,1.84,1.9)
  bulb(specs,skin,0x674039,s*11,-10,-6,2.28,5.7,2.3,-.23*s)
 }
 seam(specs,metal,copper,[[-8.6,4,2],[-5,8,2],[0,9.2,3],[5,8,2],[8.6,4,2]],1.22,16,6)
 const drops=S.map(s=>{
  const p=node(head,'Sylvie / ear wire '+s,s*79,-31,13)
  bulb(p,metal,champagne,0,0,0,2.71,2.44,2.33)
  circle(p,metal,copper,0,-9,0,8.22,.94,20)
  bulb(p,wet,0x2f8c7d,0,-19.7,0,3.43,5.57,3.36)
  bulb(p,metal,brass,0,-24.2,0,1.71,1.6,1.52)
  return p
 })

 // The waterproof bib hangs over a ribbed wool pullover. The liner is
 // opaque. A separate translucent skin carries the creases of the vinyl.
 const evergreen=0x12493e,rib=0x257263,pine=0x10332f,amber=0xd6822b,
  ochre=0xaf5b23,thread=0xf2c588,denim=0x20333d,rubber=0x121e24
 spindle(chest,skin,brown,[[238,61,56,8],[292,58,62,15],[347,48,52,17],[387,47,48,18],[453,61,62,21]],.012)
 const body=[[-206,187,130],[-185,192,136],[-151,193,135],[-108,194,133],
  [-79,193,132],[-40,177,128],[-29,179,129],[4,158,119],[25,151,115],
  [60,160,128],[89,163,135],[121,165,142],[150,170,144],[164,171,143],
  [182,180,147],[220,188,129],[248,190,113],[278,179,95],[294,152,85],[314,119,78],[330,66,68]]
 function surface(a,y,lift=0){
  let index=1
  while(index<body.length-1&&body[index][0]<y)index++
  const [y1,w1,d1]=body[index-1],[y2,w2,d2]=body[index],u=sat((y-y1)/(y2-y1))
  const w=mix(w1,w2,u),d=mix(d1,d2,u)
  const f=1+.013*cos(17*a-y*.043)+.009*sin(12*a+y*.052)+.021*sin(21*a+y*.028)*bell(y,19,61)
  return [(w*f+lift)*sin(a),y,(d*f+lift)*cos(a)]
 }

 sheet(chest,wool,76,37,(u,v)=>{
  const a=tau*(u-.5),y=mix(-206,330,v)
  return [...surface(a,y),hue(pine,evergreen,.54+v*.35),.83+.17*random()]
 })
 for(const s of S){
  bulb(chest,wool,evergreen,s*121,252,0,84,64,77,-.224*s,26,14)
  for(let j=0;j<12;j++){
   const a=s*(.47+.09*j)
   seam(chest,wool,j%3?evergreen:rib,trail(15,t=>surface(a-.14*t*s,-54+330*t,.77)),.906,16,4)
  }
 }
 spindle(chest,wool,evergreen,[[252,72,79,7],[307,77,83,12],[324,82,82,12],[341,78,77,14],
  [349,70,72,15],[365,72,72,15],[373,66,67,15],[373,48,55,15]],.038)
 for(let j=0;j<38;j++){
  const a=tau*j/38
  seam(chest,wool,j%3?rib:pine,[[82*sin(a),322,12+82*cos(a)],[78*sin(a),341,14+78*cos(a)],
   [71*sin(a),355,15+71*cos(a)],[67*sin(a),372,15+68*cos(a)]],1.78,7,4)
 }
 const apron=node(chest,'Sylvie / wet amber apron')
 const vinyl=mat(.237,.091)
 vinyl.transparent=true;vinyl.opacity=.46;vinyl.depthWrite=false;vinyl.side=T.DoubleSide
 const bib=(u,v,margin=0)=>{
  const y=-442+682*v
  const width=1.49-.79*ramp(y,36,237)
  const a=u*width
  const [x,,z]=surface(a,max(-199,y),8+5*bell(y,-69,98)+(y<-145?16*ramp(-y,145,442):0))
  const crease=4.48*cos(18*a+.015*y)+6.7*sin(10*a+.005*y)
  return [x,y,z+5+.011*max(0,21-y)+crease+margin]
 }
 sheet(apron,linen,41,51,(u,v)=>[...bib(u*2-1,v),hue(ochre,amber,.26+.26*v),.94+.07*random()])
 sheet(apron,vinyl,41,51,(u,v)=>[...bib(u*2-1,v,3.1),0xf59b3b,.8+.28*random()])
 for(const s of S){
  seam(apron,metal,brass,trail(37,t=>bib(.995*s,t,2)),2.51,42)
  const [x,y,z]=bib(.826*s,.973,6)
  seam(apron,linen,ochre,[[x,y,z],[s*98,262,114],[s*96,312,73],[s*93,332,31],
    [s*94,332,-16],[s*106,266,-119],[s*156,96,-98]],10,22,6)
  circle(apron,metal,copper,x,y,z+8,12.66,2.87,19)
  bulb(apron,metal,champagne,x,y-16,z,5.33,5.33,3.74)
 }
 for(const y of [.005,.977,.996])seam(apron,linen,y===.977?thread:ochre,trail(39,t=>bib(t*2-1,y,5)),y===.977?1.08:3.04,56)
 const pocket=(u,v)=>bib((u*2-1)*.472,.358+v*.228,12.6+8.8*sin(u*PI))
 sheet(apron,linen,24,20,(u,v)=>[...pocket(u,v),ochre])
 for(const u of [.008,.516,.992])seam(apron,linen,thread,trail(21,t=>pocket(u,t)),1.82,21)
 for(const v of [.031,.955])seam(apron,linen,thread,trail(28,t=>pocket(t,v)),1.84,31)
 // A brass reel of tying wire and a half-used stub of chalk.
 const reel=node(apron,'Sylvie / spool',-49,-19,162)
 for(let j=0;j<8;j++)circle(reel,metal,j%4?copper:champagne,0,0,j*2.08,32+j%3,1.37,20)
 solid(apron,linen,thread,58,-29,145,11,132,12,0,0,-.22)
 for(let j=0;j<56;j++){
  const [x,y,z]=bib(random()*1.79-.895,.47+random()*.46,4)
  const r=.56+random()**2*2.12
  bulb(apron,wet,0xeab579,x,y,z,r,r*1.81,r*.72,.06,5,3)
 }
 // Ruth's hand-stitched narcissus on the bib. The stem is two strands
 // of cotton and the petals are loop stitches around an amber centre.
 const mark=node(apron,'Sylvie / Ruth’s flower')
 const stitch=(x,y)=>bib(.389+x*.0067,(634+y)/682,9.3)
 for(let j=0;j<6;j++){
  const angle=j*PI/3
  seam(mark,linen,0xf2e7c7,trail(13,t=>{
   const radius=4+13*sin(t*PI),bow=3.91*sin(t*tau)
   return stitch(radius*cos(angle)-bow*sin(angle),radius*sin(angle)+bow*cos(angle))
  }),1.68,14,5)
 }
 bulb(mark,linen,0xffac29,...stitch(0,0),5.94,5.78,3)
 for(let j=0;j<2;j++)seam(mark,linen,j?rib:pine,trail(12,t=>stitch(2-6*t+5*sin(t*PI)+j,-3-t*39)),1.48,14,5)
 for(const s of S){
  const zz=s*35,xx=s*109
  const trouser=[[80,60,67,zz,xx],[118,69,71,zz,xx],[136,65,73,zz,xx],[156,74,77,zz,xx],
   [182,67,78,zz,xx],[231,70,80,zz,xx],[281,73,77,zz,xx],[363,78,83,zz,xx],
   [401,73,86,zz+9,xx],[431,80,91,zz+13,s*102],[462,73,91,zz+11,s*102],[516,83,91,zz+9,s*98],
   [602,86,96,zz*.6+4,s*97],[746,98,109,zz*.35,s*91],[883,98,109,0,s*91]]
  spindle(rig,linen,denim,trouser,.048)
  seam(rig,linen,pine,trouser.map(([y,w,d,z,x])=>[x+s*w,y,z]),1.78,32)
  const boot=node(rig,'Sylvie / rubber boot '+s,xx,0,zz);boot.rotation.y=s*.158
  spindle(boot,wet,0x253d3b,[[7,59,124,39],[25,62,125,40],[44,60,119,38],[61,55,107,32],[75,53,81,19],[94,52,65],[112,61,67]])
  spindle(boot,wet,rubber,[[4,62,126,40],[13,65,127,41],[24,65,128,41],[28,63,128,41]])
  spindle(boot,wet,0x976332,[[18,66,129,41],[22,66,129,41]])
  for(let j=0;j<10;j++)solid(boot,wet,rubber,0,5,-60+23*j,115-abs(j-5)*8,10,12)

  spindle(boot,wet,0x233836,[[78,58,69],[121,78,84],[165,84,84],[245,88,95],[279,91,99]],.016,23)
  spindle(boot,linen,ochre,[[257,91,99],[272,92,102]],.014,23)
 }

 // The stem bends just below the spathe. Six curved tepals enclose a
 // fluted cup. Use individual veins instead of a camera-facing decal.
 const signals={eyes:eyePoint}
 const flower=signals.flower=node(rig,'Sylvie / narcissus')
 const narcissus=signals.bloom=node(flower,'Sylvie / white petals',-17,154,32)
 const petals=mat(.64)
 petals.side=T.DoubleSide
 const leaf=0x477842,pollen=0xf3b932,ivory=0xfff6e5
 // The bottom two inches share a moving joint with the breaking hand.
 const offcut=signals.offcut=node(flower,'Sylvie / offcut',3,-72,-1)
 signals.end=node(offcut,'Sylvie / stem tip',4,-50,-1)
 const shortStem=[[4,-50,-1],[1,-25,-.3],[0,0,0]]
 seam(offcut,wool,leaf,shortStem,4.37,8,9)
 seam(offcut,linen,0x89a65e,shortStem.map(([x,y,z])=>[x-.81,y,z+4.09]),.68,8)
 bulb(offcut,linen,0xc9d896,4,-50,-1,4.3,1.3,4.3,0,8,4)
 bulb(flower,linen,0xc9d896,3,-72,-1,4.3,1.3,4.3,0,8,4)
 const stem=[[3,-72,-1],[0,-34,0],[0,0,0],[0,56,0],[-4,117,-1],[-12,149,12],[-17,154,32]]
 seam(flower,wool,leaf,stem,4.37,32,9)
 seam(flower,linen,0x89a65e,stem.map(([x,y,z])=>[x-.81,y,z+4.09]),.68,29)
 for(const s of S){
  const blade=t=>[s*(3+12*t**2),-62+215*t,-4-19*t*t]
  sheet(flower,petals,5,19,(u,v)=>{
   const [x,y,z]=blade(v)
   return [x+(u-.5)*13*(1-v**5)+s*22*v**4,y,z-6*v**4+2.41*sin(u*PI),u<.5?leaf:0x799955]
  })
 }
 bulb(flower,wool,0x88a85a,-10,145,10,6.5,14,6,-.35)
 seam(flower,linen,0xc0b271,[[-9,128,6],[-15,150,6],[-30,166,10]],2.51,9)
 const flowerHead=(angle,r,t,w)=>{
  const x=(w-.5)*31*pow(max(.001,sin(t*PI)),.68)
  const y=(5+t*r),z=2.4*sin(w*PI)+5.37*sin(t*PI)-5*t**4+1.4*cos(4*PI*w)*t
  return [x*cos(angle)-y*sin(angle),x*sin(angle)+y*cos(angle),z]
 }
 for(let i=0;i<6;i++){
  const a=i*PI/3+.192,r=36+4*(i%2)+1.58*cos(i*3.88)
  sheet(narcissus,petals,12,15,(u,v)=>{
   const [x,y,z]=flowerHead(a,r,v,u)
   return [x,y,z+2*(i%2),hue(0xe8d287,ivory,ramp(v,.011,.46)),.87+.11*sin(v*PI)+.06*random()]
  })
  seam(narcissus,petals,0xf5e8c7,trail(12,t=>{
   const [x,y,z]=flowerHead(a,r,.18+.73*t,.5)
   return [x,y,z+2*(i%2)+.28]
  }),.41,12,4)
 }
 sheet(narcissus,petals,44,9,(u,v)=>{
  const a=u*tau,r=7+6.66*v**3+1.27*v*sin(11*a)
  return [r*cos(a),r*sin(a),1.4+16.73*v+v*sin(11*a),hue(pollen,0xff7421,v**3)]
 })
 for(let j=0;j<6;j++){
  const a=j*PI/3
  bulb(narcissus,wool,0xffcd4a,3*cos(a),3*sin(a),13,1.05,1.49,3.34,a)
 }
 bulb(narcissus,wet,0xe1d093,0,0,9,4.7,4.7,3.3)
 const knotPoint=signals.tie=node(flower,'Sylvie / tie',-3,43,6)
 const fixedWire=node(flower,'Sylvie / binding')
 seam(fixedWire,metal,copper,trail(59,t=>[7*sin(7*tau*t),26+17*t,7*cos(7*tau*t)]),1.11,83,6)
 // The flexible end of the wire is re-sampled in the same space as
 // the working hand. Endpoints therefore agree even mid-transition.
 const wire=sheet(flower,metal,7,24,()=>[0,0,0,champagne],'Sylvie / copper tail')
 const loop=new V(),edge=new V(),tangent=new V(),across=new V(),along=new V(),normal=new V(0,0,1)
 const curve=new T.QuadraticBezierCurve3(knotPoint.position,loop,new V())
 function wireTo(end,sag){
  curve.v2.copy(end)
  loop.copy(knotPoint.position).lerp(end,.45)
  loop.y-=sag;loop.z+=13
  for(let i=0;i<=24;i++){
   const u=i/24
   curve.getPoint(u,edge)
   tangent.subVectors(loop,knotPoint.position).multiplyScalar(1-u).addScaledVector(end,u).addScaledVector(loop,-u).normalize()
   across.crossVectors(tangent,normal).normalize()
   along.crossVectors(tangent,across)
   for(let j=0;j<=7;j++){
    const a=tau*j/7
    vec.copy(edge).addScaledVector(across,1.08*sin(a)).addScaledVector(along,1.08*cos(a))
    wire.attributes.position.setXYZ(i*8+j,vec.x,vec.y,vec.z)
   }
  }
  refresh(wire)
 }
 const bead=signals.bead=node(rig,'Sylvie / dew')
 bulb(bead,wet,0x77babc,0,0,0,2.81,3.46,2.51)
 bulb(bead,wet,0xffeee3,-.76,.82,2.11,.96,1.01,1.07)
 const runnel=new T.CatmullRomCurve3(trail(5,()=>new V()))
 const forearms={}
 const axis=new V(0,1,0)
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side),hand=node(rig,'Hand '+side)
  forearms[side]=fore
  spindle(upper,linen,evergreen,[[-45,0,0],[-41,24,22],[-23,52,48],[8,67,68],[44,72,75],[85,65,67],[104,64,68],[117,63,63]],.048)
  spindle(upper,linen,evergreen,[[116,65,68],[134,63,65],[169,65,66],[181,62,58],[205,61,59],
   [236,54,57],[253,58,55],[273,53,50],[291,47,44],[308,31,31],[319,0,0]],.047)

  // Sleeves pushed past the elbow with a narrow inside-out turnback.
  spindle(fore,linen,evergreen,[[-49,0,0],[-34,32,32],[-15,45,42],[8,53,51],[29,51,52],[45,54,48],
   [61,51,47],[67,57,54],[78,55,49],[89,49,48]],.064)
  spindle(fore,linen,pine,[[81,54,53],[89,56,53],[102,52,48],[114,54,49],[120,51,48],[120,39,38]],.057)
  spindle(fore,linen,thread,[[109,54,49],[112,54,50]],.044)
  spindle(fore,skin,brown,[[87,43,42],[132,41,40],[178,33,32],[212,28,28],[237,26,24],[249,24,24],[266,21,18]],.015)
  for(let i=0;i<9;i++)spindle(fore,wool,i%3===0?rib:evergreen,[[79+i*4,55-i*.48,53-i*.41],[81+i*4,55-i*.48,53-i*.41]],.044,19)
  const stain=0x505031
  signals[side]=node(hand,'Sylvie / '+side+' grip')
  const wristGuide=signals[side+'Wrist']=node(hand,'Wrist '+side,121*s,-24,-42)
  // Four successive finger joints wrap the stalk. The other hand
  // pinches between index and thumb, leaving the heel free to turn.
  bulb(hand,skin,brown,78*s,-17,-21,54,37,26,-.13*s,17,11)
  bulb(hand,skin,brown,111*s,-23,-34,31,26,24,0,14,8)
  for(let i=0;i<4;i++){
   const r=9.51-i*.48,base=12-i*18.64
   const y=R?base-7:base
   const grip=i===0?0:i===1?1:i===2?7:19
   const reach=R?(i===0?0:13+i*6):grip-10
   const points=[[s*77,y,-11],[s*49,y+1,6],[s*(22+grip+(R&&i>0?11:0)),y+1,16],
    [s*(reach+7),y-1,13],[s*reach,y-2,R&&i===0?4:2]]
   seam(hand,skin,brown,points,r,15,8)
   for(let n=1;n<4;n++)bulb(hand,skin,n===1?high:brown,...points[n],r+.3,r,r,0,8,5)
   bulb(hand,skin,i<2?0x78523b:brown,...points[4],r,r,r,0,10,6)
   bulb(hand,skin,0xb17361,s*(reach+7),y-1,13+r-.92,6.6,4.96,1.84,0,8,5)
   for(let j=0;j<4;j++)bulb(hand,skin,stain,s*(reach+2+random()*9),y-6+random()*11,13+r+.62,1.06,.71,.62,.34,6,3)
  }
  seam(hand,skin,brown,[[s*85,-5,-28],[s*54,10,-31],[s*30,14,-27],[s*9,7,-11]],13,18,8)
  bulb(hand,skin,brown,s*9,7,-11,13.2,13.5,12.5)
  for(let j=0;j<5;j++)seam(hand,skin,mahogany,[[s*(82+j*5),-9,3],[s*(76+j*5),-17,5],[s*(62+j*5),-34,1]],.57,6,4)

  const wrist=new V(),shoulder=new V(),elbow=new V(),dir=new V(),pole=new V()
  const bind=new V(s*177,267,8)
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  return function drive(g,beat){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   hand.quaternion.copy(flower.quaternion)
   if(R){
    hand.position.copy(working).applyQuaternion(flower.quaternion).add(flower.position)
    hand.rotateX(.094*beat+.211*g.bind)
   }else hand.position.copy(flower.position)
   wrist.copy(wristGuide.position).applyQuaternion(hand.quaternion).add(hand.position)
   dir.subVectors(wrist,shoulder)
   const a=278,b=249,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.74+.07*beat),-1.16,-.54)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 const snips=signals.snips=node(flower,'Sylvie / cutters')
 const blades=S.map(s=>{
  const p=node(snips,'Sylvie / blade '+s)
  solid(p,metal,0xacc1bb,14,0,0,32,3.8,2.66,0,0,.01)
  solid(p,metal,brass,-14,0,0,31,3,3)
  circle(p,metal,copper,-37,s*4,0,10.47,2.46,16)
  return p
 })
 bulb(snips,metal,champagne,0,0,0,4.33,4.34,3.32)
 for(const b of parts.values())finish(b)
 parts.clear()
 const working=new V()
 const moods={quiet:[.08,.05,.062,.014],guarded:[-.62,-.19,.214,-.051],
  warm:[.38,.84,.081,.084],hurt:[.84,-.55,.134,.042]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 const gestures=['rest','listen','bind','trim','offer','withdraw']
 const silent=['snap','drip','shorten']
 const ear=new V()
 let last=null,disposed=false,active='',began=0,clipped=false
 function step(t,{line=null,speaking=false,mouth=null,look=null,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))

  if(!Number.isFinite(t))return
  const self=line?.actor==null||line.actor===88
  const narrated=line?.actor===85&&silent.includes(line.gesture)
  const gesture=narrated?line.gesture:!self?'listen':gestures.includes(line?.gesture)?line.gesture:'rest'
  if(active!==gesture||last===null||t<last){began=t;active=gesture}
  if(!line||t<last||gesture==='snap')clipped=false
  const age=t-began
  const snap=ramp(age,.69,.81),slice=ramp(age,.74,.89)
  if(gesture==='shorten'&&slice>.91)clipped=true
  const emotion=self?line?.emotion??line?.mood:'quiet'
  for(const n of gestures)g[n]=blend(n,+(gesture===n),6.21)
  for(const n of silent)g[n]=blend(n,+(gesture===n),6.21)
  const voice=+(self&&speaking),beat=.48*sin(2.77*t)+.34*sin(1.76*t)+.18*cos(5.37*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=Object.hasOwn(moods,emotion)?moods[emotion]:moods.quiet
  let h=.12*sin(.47*t),v=-.09+.06*cos(.56*t)
  if(look?.isVector3){
   root.worldToLocal(loc.copy(look))
   h=atan2(loc.x,loc.z-.115)/.88
   v=atan2(loc.y-1.537,hypot(loc.x,loc.z-.115))/.56
  }

  const hurt=blend('hurt',+(emotion==='hurt'),4.3)
  const motion=.5+.5*sin(2.41*t),trace=.5-.5*cos(2.53*t)
  const attention=g.bind+.88*g.trim+.31*g.withdraw+.78*g.drip+.98*g.shorten
  const tremor=hurt*(.61*sin(18*t)+.39*cos(23.4*t))
  h=sat(h*(1-.83*attention)+.08*g.listen-.19*attention+.07*g.bind*sin(2.53*t),-1,1)
  v=sat(v*(1-.84*attention)-.96*attention-.19*g.offer-.20*hurt,-1,1)
  const focus=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.053*Math.tanh(3*sin(t*1.27)+1.84*cos(t*3.54)),vertical=blend('vertical',v,23)
  const tick=t%8.21,blink=max(bell(tick,2.87,.068),bell(tick,5.67,.071),.76*bell(tick,5.94,.081))
  const aperture=sat((1-blend('tight',tight)-.11*max(0,-pitch)-.07*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.15*effort+.094*tremor,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.16:.82)+S[i]*(.12*beat+.32*g.listen)-.09*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.37*sin(15.42*t)+.24*cos(26.78*t)+.13*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  const grin=blend('smile',smile+.092*effort+.035*tremor,9)

  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),grin,.71*tremor*open)
  chest.position.set(2.8*sin(t*.63),1009+2.61*sin(1.31*t)+hurt*sin(2.74*t),1.7*cos(.83*t))
  chest.rotation.set(.007+.017*effort+.043*attention+.05*g.offer+.021*g.listen,
   .054*focus-.026*g.listen-.048*attention,.014*beat-.027*g.listen,'YXZ')
  head.rotation.set(-.42*pitch+.023*voice*beat+.011*open+.018*g.listen+.01*cos(2.82*t),
   .47*focus+.013*cos(t*1.46)-.061*g.listen,blend('lean',roll,4)-.073*g.listen+.013*sin(.77*t)-.133*g.snap,'YXZ')
  for(let i=0;i<drops.length;i++)drops[i].rotation.set(-.84*head.rotation.x+.067*cos(4.19*t+i),
   .3*sin(1.73*t+i),-.85*head.rotation.z+.093*sin(4.26*t+i)+.071*beat)
  // All hand targets derive from the same moving stem. The wire's
  // end tracks the right fingertips until it folds under the cutters.
  flower.position.set(21+4*beat+17*g.listen+64*g.withdraw-21*g.offer,
   1146+34*g.drip+24*g.shorten+48*g.offer+13*g.listen+6*g.bind*motion-17*g.withdraw+3*sin(t*1.31),
   315+112*g.offer+8*g.bind*beat-62*g.withdraw)
  flower.rotation.set(-.069-.966*g.snap+.399*g.offer-.137*g.withdraw+.035*beat,
   .074*beat-.142*g.offer+.193*g.bind*trace,.072-.39*g.drip-.16*g.withdraw+.121*g.offer+.066*g.bind*beat,'YXZ')
  // Follow the moving ear even as she turns her head toward Eli.
  ear.set(141,-24,64).applyQuaternion(head.quaternion).add(head.position)
  ear.applyQuaternion(chest.quaternion).add(chest.position)
  flower.position.lerp(ear.sub(loc.copy(narcissus.position).applyQuaternion(flower.quaternion)),g.snap)
  offcut.rotation.z=-g.snap*(.02+1.31*snap)
  offcut.position.set(3,-72,-1)
  const fall=gesture==='shorten'?ramp(age,.88,1.23):0
  offcut.position.y-=219*fall*fall
  offcut.rotation.z+=.51*fall
  offcut.visible=!clipped||gesture==='shorten'&&fall<1
  narcissus.rotation.set(-.31+.57*g.snap+.041*sin(1.9*t)+.058*beat,-.077+.032*cos(1.7*t),.128*beat)
  working.set(-95+7*beat,33+9*beat,19)
  working.lerp(loc.set(-24-12*trace,48+7*motion,10+12*sin(t*2.53)),g.bind)
  working.lerp(loc.set(-68,45,14),g.trim)
  working.lerp(loc.set(-55,-70,-1),g.shorten)
  working.lerp(loc.set(-.5,-40,0).applyQuaternion(offcut.quaternion).add(offcut.position),g.snap)
  working.x-=56*g.offer
  working.y-=69*g.offer
  working.z+=12*g.withdraw-64*g.offer
  wireTo(loc.set(-10,47-4*g.trim,7+7*g.trim).lerp(working,g.bind),8+6*trace)
  snips.visible=g.trim+g.shorten>.04
  snips.position.copy(working).addScaledVector(axis,-2)
  snips.position.x+=31
  const jaw=mix(ramp(motion,.16,.81),1-slice,g.shorten)
  for(let i=0;i<2;i++)blades[i].rotation.z=S[i]*(.019+.318*jaw)
  for(const move of arms)move(g,beat)
  // Rebuild the water's course over the fingers, wrist and forearm
  // in rig space, so the bead stays on her skin as her arm moves.
  bead.visible=gesture==='drip'&&age>.28&&age<2.48
  if(bead.visible){
   const points=runnel.points,fore=forearms.left
   points[0].set(4,22,9)
   points[1].set(19,12,30)
   points[2].set(61,7,19)
   points[3].set(104,-14,7)
   for(let i=0;i<4;i++)points[i].applyQuaternion(flower.quaternion).add(flower.position)
   points[4].set(0,210,0).applyQuaternion(fore.quaternion).add(fore.position)
   points[4].z+=41
   points[5].set(0,117,0).applyQuaternion(fore.quaternion).add(fore.position)
   points[5].z+=55
   runnel.getPoint(ramp(age,.28,2.48),bead.position)
   bead.scale.setScalar(1.31*ramp(age,.28,.51)*ramp(age,2.48,2.21))
  }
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
 return {root,step,eyes,contact,views:sylvieViews58,dispose}
}
