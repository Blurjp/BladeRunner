import * as T from 'three'

// Ada Mercer, scenic artist. Uses the portrait grid and two-bone sleeve
// solver from esther56.js. Rig units are millimetres. Root units are metres.
export const adaViews57={
 portrait:[-.24,1.555,.892,0,1.505,.098,27],
 medium:[-.19,1.451,1.312,0,1.331,.174,36],
 scales:[.15,1.446,.985,0,1.133,.324,32]
}
export function makeAda57(){
 const {PI,sin,cos,sqrt,abs,exp,pow,floor,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=573139
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0xe1aa83,mahogany=0xaa6958,high=0xf2c899,
  ink=0x111a22,brass=0xad7754
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Ada Mercer'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Ada / torso',0,1009),head=node(chest,'Ada / head',0,514,34)
 const eyePoint=node(head,'Ada / sightline',0,0,81)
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
 function spindle(p,m,c,rings,pleat=0,n=32){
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

 const sections=[[-117,1,52,28,6],[-115,17,80,12,-7],[-108,28,88,9,-22],
  [-95,43,92,6,-39],[-82,54,89,6,-59],[-69,61,91,4,-75],[-51,66,88,3,-80],
  [-34,72,86,1,-90],[-23,74,84,-1,-98],[-8,72,83,-3,-101],[6,71,85,-1,-104],
  [18,71,88,0,-106],[36,72,89,0,-105],[54,70,84,-3,-104],[77,64,72,-8,-97],
  [94,53,57,-9,-85],[109,36,33,-11,-61],[119,1,-13,-13,-13]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }

 // Graham's stepped bridge and Beth's high right brow. Ada has a slightly
 // crooked tip, a cleft chin, softer cheeks and a shorter Cupid's bow.
 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1),b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.41))
  const ridge=x+.94*bell(y,-31,12)
  return b+7.4*bell(a,39,24)*bell(y,-29,23)-1.4*bell(a,47,12)*bell(y,-58,15)
   -6.73*bell(a,31,17)*bell(y,-.4,11)+3.8*bell(a,26,21)*bell(y,15,8)
   +2.45*bell(a,31,13)*bell(y,-10.3,3.6)+2.12*bell(a,15,11)*bell(y,-18,6)
   +12.9*bell(ridge,0,9.7)*bell(y,-14,24)+19.39*bell(ridge,0,11.6)*bell(y,-31.8,10.2)
   -2.19*bell(ridge,0,8.6)*bell(y,-21.1,3.1)+1.93*bell(ridge,0,7.9)*bell(y,-14,4.2)
   +9.91*bell(a,12.1,6)*bell(y,-37.5,5.9)-2.76*bell(a,10.3,5.7)*bell(y,-41.1,2.05)
   -1.48*bell(x,-.31,3.8)*bell(y,-49.1,7.4)-1.4*bell(a,18-.34*(y+40),3.2)*bell(y,-52,17)
   +3.4*bell(a,11,18)*bell(y,-60,14)-2.41*bell(y,-79,4.1)*bell(x,0,21)
   +4.2*bell(y,-96,12)*bell(x,0,24)-1.42*bell(y,-97,6.3)*bell(x,.4,3.6)
   -1.78*bell(y,-62,5.1)*bell(x,30,3.33)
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
 const F=136,Ht=126,skinUv=[]
 const face=sheet(head,portrait,F,Ht,(u,v)=>{
  const a=(u-.5)*tau,y=-117+236*v,x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(u*10,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.88]
  const cheek=bell(s,37,19)*bell(y,-26,18),temple=bell(s,62,14)*bell(y,22,21)
  const red=bell(s,11,11)*bell(y,-34,14),lip=bell(s,18,17)*bell(y,-66,9)
  const shadow=bell(s,34,17)*bell(y,-5,10),ruddiness=cheek*.42+red*.47+lip*.23
  const shade=1-.23*shadow-.18*temple-.28*bell(s,11,11)*bell(y,-41,3)
   -.09*bell(s,18-.34*(y+40),2.1)*bell(y,-54,21)-.24*bell(y,-84,5)*bell(s,0,21)-.42*ramp(-y,101,116)
  const tint=hue(0xe8b48e,0xbf6656,.039+ruddiness+.12*temple)
  return [x,y,faceZ(x,y),tint,shade*(.98+.04*random())]
 },'Ada / portrait')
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
  bulb(head,skin,brown,72*s,-9,0,11.4,26,13,-.17*s)
  bulb(head,skin,mahogany,76*s,-10,9,5.5,19,5)
  seam(head,skin,high,[[s*72,5,13],[s*78,12,11],[s*81,3,11],[s*79,-14,12],[s*73,-28,10]],1.9,19)

  stroke(head,0x673a32,trail(15,t=>[s*(4.96+10.36*t),-41.2+2.1*sin(PI*t)-.56*t]),.93,.24)
  stroke(head,mahogany,trail(11,t=>[s*(16.7+1.52*sin(PI*t)),-34.1-6.8*t]),.31)
  stroke(head,0xb77965,trail(16,t=>[s*(17+29*t),-7.34-3.94*sin(PI*t)]),.19)
  for(let j=0;j<37;j++){
   const x=s*(4+random()*49),y=-18-random()*15+3*sin(x*.24),r=.16+.82*random()**2
   bulb(head,skin,hue(0x945849,brown,random()*.76),x,y,faceZ(x,y)+.18,r,.89*r,.24,.16,6,3)
  }
 }
 // Paint transferred from the heel of her hand.
 const silver=0xd2e1df,steel=0x829390
 for(let i=0;i<4;i++){
  const a=42+random()*8,b=-28-2*i
  seam(head,metal,i?steel:silver,trail(9,u=>{
   const x=a+8*u,y=b+4*u+sin(u*5)*.63
   return [x,y,faceZ(x,y)+.68]
  }),.31+.54*random(),9,4)
 }
 bulb(head,skin,0x864532,-31,27,faceZ(-31,27),1.04,1.07,.59)
 // Hazel iris, two reflected work lights and a dark limbal ring.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xf1ded0,0x885449,(r/19)**1.7)
  if(r<6.17)c=hue(0x151310,0xa57846,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
   const x=s*(10.4+44.7*t),y=14.1+5.15*sin(t*2.55)-10.6*(t-.49)**2*t+(s===-1?2.2:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x582e26,hair.slice(1,21),2.21,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.22-1.61
   seam(brow,wool,i%5?0x371b1a:0x774337,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Ada / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x2a191b,0x37201b,0x7b3e34,0xe1a482,0x9c594b,0xd99a77,0xe6b28c]
  const lower=[0x934b3e,0xce816c,0xf3c49d,0xe7af8a,0xc48d77,0xde9f78,0xe5ae89]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.16+t*15.73)*s,y=1.41*t-.21,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+4.36*raise;brow.rotation.z=-s*.147*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.6*open+.73*v),bot=y+a*(-2.15-2.94*open+.73*v)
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

 const lipColors=[brown,0xc37a65,0xbf6458,0xd47c69,0xe3987d,0xcb6a5c,0x924b41,
  0x612a28,0x28171d,0x42212a,0x39191f,0x8c695a,0xe3d5c3,0x62282e,0x763530,
  0x9d423a,0xb8554a,0xb86354,0xce8171,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Ada / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile,tremble){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(26.14+wide*3.19-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.81),line=-62.2+smile*(7.41*u*u+1.83*t)-.83*u*u+.69*sin(u*u*4.22)-.49*t
   const a=line+2.6*open*r,b=line-(10.66*open+tremble)*r,hi=a+r*(5.85+bell(u,.21,.15)*2.34+round),lo=b-r*(8.01+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.61+r*(thick[j]+round*2.36)+.79*smile*u)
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


 // A short auburn buzz, with a fine stippled skin fade, short guard hairs
 // and two interrupted lines shaved just above the left ear.
 const hair=node(head,'Ada / auburn buzz')
 function scalp(a,v,lift=0){
  const i=sin(a),j=cos(a),temples=bell(j,.38,.21)
  const edge=55-2*cos(6*a)-2.21*cos(3*a)-33*temples-124*ramp(j,.61,-.63)
  const y=mix(edge,118.98,v),x=i*cross(y,1)
  const z=j>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-j)
  const h=.86+3.08*ramp(v,0,.44)+lift,r=h*(1-v**8)
  return [x+i*r,y+h*v,z+j*r]
 }
 const stubble=mat(.85),speck=new Uint8Array(128*128*4)
 for(let j=0;j<speck.length;j+=4){
  const f=random()<.38?100+random()*62:189+random()*66
  speck.set([f,f*.98,f*.97,255],j)
 }
 const grain=stubble.map=keep(new T.DataTexture(speck,128,128))
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter
 grain.needsUpdate=true
 const buzzUV=[]
 const fuzz=sheet(hair,stubble,108,40,(u,v)=>{
  const a=tau*(u-.5),f=bell(cos(a),.45,.47)
  const fade=(1-ramp(v,0,.33))*(.13+.43*f)
  const color=hue(0x492421,0x612f22,random()*.7+.24*v)
  buzzUV.push(u*8.4,v*3.9)
  return [...scalp(a,v),hue(color,0xb47658,fade),.68+random()*.35]
 },'Ada / stippled hairline')
 fuzz.setAttribute('uv',new T.Float32BufferAttribute(buzzUV,2))
 const fibers=mat(.87)
 fibers.side=T.DoubleSide
 for(let i=0;i<1710;i++){
  const a=(random()-.5)*tau,v=random()*.98,h=.7+random()*1.31,d=.0034
  const color=hue(0x341c1b,0x9d5336,random()**3)
  const pts=[scalp(a-d,v,.16),scalp(a+d,v,.16),scalp(a+.012,v+.013,h)]
  const b=make(hair,fibers),j=b.X.length/3
  for(const p of pts)emit(b,...p,color)
  b.I.push(j,j+1,j+2)
 }
 for(let j=0;j<2;j++)seam(hair,skin,0xb77a62,trail(16,t=>scalp(1.08+t*.54,.11+.045*j+.25*t,.61)),.68,16,4)
 // Tiny silver fish on a split ring. The drop swings independently when
 // she follows the brush. A plain pair of studs on her other ear.
 for(let j=0;j<2;j++)bulb(head,metal,j?silver:steel,76+j*3,-29+j*7,11,2.72-j,2.72-j,2.1)
 circle(head,metal,silver,-77,-36,12,6.8,1.05,19)
 const fish=node(head,'Ada / silver fish',-77,-42,12)
 circle(fish,metal,steel,0,-1.5,0,2.34,.72)
 spindle(fish,metal,silver,[[-22,.81,.58],[-19,3.77,1.76],[-14,5.41,2.44],[-10,5.86,2.31],[-6,4.32,2.23],[-3,.78,.61]],0,15)
 for(const s of S){
  bulb(fish,metal,silver,s*3.3,-25,0,1.71,6.28,.99,s*.77)
  bulb(fish,metal,steel,s*5.3,-14,0,1.36,4.52,.78,s*.67)
  bulb(fish,wet,ink,1.7,-7,2.14*s,.94,1.01,.65)
  for(let i=0;i<3;i++)seam(fish,metal,steel,[[-3,-9-i*3,1.8*s],[0,-11-i*3,2.49*s],[3,-9-i*3,1.8*s]],.32,5,4)
 }


 // The boiler suit has a partially open zip, a brushed cotton collar and
 // a hand-darned pocket. Pleats tighten where the half belt pulls it in.
 const navy=0x263b53,faded=0x4d6678,deep=0x182838,thread=0x7e92a0,orange=0xbd4d20,
  cream=0xe7d1ab,rubber=0x131a24
 spindle(chest,skin,brown,[[238,61,56,8],[292,58,62,15],[347,48,52,17],[377,47,48,18],[438,57,59,21]],.013)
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


 sheet(chest,linen,84,61,(u,v)=>{
  const a=tau*(u-.5),y=mix(-206,330,v),d=bell(y,39,22)*.13
  return [...surface(a,y),hue(deep,navy,.61+v*.28-d),.89+.16*random()]
 })
 spindle(chest,linen,orange,[[248,70,78,5],[305,68,76,9],[332,66,73,12],[355,63,61,14],[358,48,56,14]],.016)
 seam(chest,linen,0xd26836,trail(44,t=>[62*sin(t*tau),351,14+64*cos(t*tau)]),3.1,44)
 const edge=t=>.015+.47*t
 sheet(chest,wool,32,36,(u,t)=>{
  const a=(2*u-1)*edge(t),y=115+214*t
  const [x,,z]=surface(a,y,4.4+1.5*sin(56*a))
  return [x,y,z+19*t**5,hue(0x9e361e,orange,.46+.36*t),.94+.1*random()]
 })
 for(const s of S){
  bulb(chest,linen,navy,s*121,252,0,81,63,75,-.22*s,26,15)
  seam(chest,linen,deep,trail(27,t=>surface(s*(.41+.49*t),-48-65*t,4)),8,27)
  seam(chest,linen,faded,trail(27,t=>surface(s*(.41+.49*t),-43-65*t,9)),1.81,27)
  const flap=(t,u,lift=0)=>{
   const y=114+219*t,a=s*(edge(t)+(.52*u-.04)*t)
   const [x,,z]=surface(a,y,9+lift+8*sin(u*PI))
   return [x,y-28*(u*t)**4,z+24*t**4]
  }
  sheet(chest,wool,15,29,(u,v)=>[...flap(v,u),hue(navy,faded,.26+.24*sin(u*PI))],'',s<0)
  seam(chest,metal,steel,trail(26,t=>flap(t,0,2.2)),1.52,26)
  seam(chest,linen,faded,trail(26,t=>flap(t,1,1.4)),2.86,26)
  // Bellows pockets and bar tacks on the chest.
  const pocket=(u,v,q)=>surface(s*(.37+.54*u),93+v*107+7*abs(u-.5),q+4*sin(u*PI))
  sheet(chest,linen,16,18,(u,v)=>[...pocket(u,v,5),navy],'',s<0)
  sheet(chest,linen,16,7,(u,v)=>[...pocket(u,.78+.24*v,11-2*v),0x374e64],'',s<0)
  for(const u of [0,1])seam(chest,linen,faded,trail(22,v=>pocket(u,v,6)),1.51,22)
  for(const v of [.012,.79])seam(chest,linen,faded,trail(19,u=>pocket(u,v,v>.5?12:7)),1.31,19)
  bulb(chest,metal,steel,...pocket(.5,.881,12),5,5,4,0,12,7)
  if(s<0)for(let i=0;i<8;i++)seam(chest,linen,i%3?orange:cream,trail(3,t=>pocket(.56+.08*t,.43+.03*i-.023*t,7)),1.32,3,4)
 }
 seam(chest,linen,deep,trail(35,t=>surface(0,-204+318*t,5)),6.71,35)
 for(let i=0;i<59;i++)solid(chest,metal,steel,...surface(0,-202+5.39*i,10),7.4,2.96,3.32)
 const pull=node(chest,'Ada / zip pull',0,113,155)
 solid(pull,metal,steel,0,0,0,13,19,9)
 circle(pull,metal,silver,0,-13,6,7.11,1.78,18)
 seam(pull,linen,orange,[[-2,-22,6],[0,-35,10],[3,-53,14]],3.21,7)
 spindle(chest,linen,navy,[[-11,171,129],[-6,169,127],[22,159,124],[28,157,119]],.013)
 for(const j of [-6,21])seam(chest,linen,faded,trail(46,t=>[(169-j*.39)*sin(t*tau),j,(128-j*.2)*cos(t*tau)]),1.49,46)
 for(let j=0;j<112;j++){
  const a=(j%3?1:-1)*(.22+random()*.83),y=-161+random()*416
  const size=.57+3.18*random()**4
  if(y>94&&y<210||y>-14&&y<30)continue
  bulb(chest,metal,j%5?silver:steel,...surface(a,y,3.36),size,size*(.85+random()),size*.71,-a,7,4)
 }
 for(let j=0;j<7;j++)seam(chest,metal,j%3?silver:steel,trail(14,t=>surface(-.49-.038*j-.13*t,-57-54*t+13*sin(5*t+j*.18),6.36)),.51+random()*1.74,14,4)
 for(const s of S){
  const zz=s*35,xx=s*109
  const trouser=[[80,60,67,zz,xx],[118,69,71,zz,xx],[136,65,73,zz,xx],[156,74,77,zz,xx],
   [182,67,78,zz,xx],[231,70,80,zz,xx],[281,73,77,zz,xx],[363,78,83,zz,xx],
   [401,73,86,zz+9,xx],[431,80,91,zz+13,s*102],[462,73,91,zz+11,s*102],[516,83,91,zz+9,s*98],
   [602,86,96,zz*.6+4,s*97],[746,98,109,zz*.35,s*91],[883,98,109,0,s*91]]
  spindle(rig,linen,navy,trouser,.048)
  seam(rig,linen,faded,trouser.map(([y,w,d,z,x])=>[x+s*w,y,z]),1.78,32)
  for(let j=0;j<28;j++){
   const k=6+floor(random()*7),[y,w,d,z,x]=trouser[k],a=random()*1.26-.63
   bulb(rig,metal,silver,x+w*sin(a),y+17*random(),z+4+d*cos(a),1.74,1.28+random()*4,1.67,-a,6,3)
  }
  const boot=node(rig,'Ada / work boot '+s,xx,0,zz);boot.rotation.y=s*.158
  spindle(boot,wet,0x684435,[[7,59,124,39],[25,62,125,40],[44,60,119,38],[61,55,107,32],[75,53,81,19],[94,52,65],[112,61,67]])
  spindle(boot,wet,rubber,[[4,62,126,40],[13,65,127,41],[24,65,128,41],[28,63,128,41]])
  spindle(boot,wet,0x97664c,[[18,66,129,41],[22,66,129,41]])
  for(let j=0;j<10;j++)solid(boot,wet,rubber,0,5,-60+23*j,115-abs(j-5)*8,10,12)
  for(let j=0;j<4;j++)seam(boot,linen,ink,[[-28,67+j*6,107-j*13],[2,72+j*6,108-j*13],[28,67+j*6,107-j*13]],3,6)
 }


 // A rubbed-back scenic brush with a copper ferrule. Its origin is at
 // the bristle tips so the paint and the wrist can share one contact.
 const signals={eyes:eyePoint}
 const brush=signals.brush=node(rig,'Ada / scenic brush')
 spindle(brush,wool,0x774537,[[0,7,1],[4,8,1.5],[23,7.7,2.79],[35,6.9,3.2]],0,13)
 spindle(brush,metal,silver,[[0,7.24,1.29],[3,8.38,1.96],[7,8.18,2.33]],0,13)
 for(let j=0;j<16;j++){
  const x=-7+j*.91
  seam(brush,wool,j%3?0xb98959:0x392124,[[x,.44*random()+5,1],[x,18,2.5],[.92*x,27,2.6]],.41,4,4)
 }
 spindle(brush,metal,0xb87048,[[25,7.9,3.7],[30,7.9,3.7],[41,5.8,5.6],[53,5.8,5.6]],0,16)
 for(const y of [44,48,52])spindle(brush,metal,steel,[[y,6,5.9],[y+1,6,5.9]],0,14)
 spindle(brush,wet,0xae4427,[[53,5.74,5.7],[93,5.15,5.15],[172,3.31,3.31],[205,3.1,3.1],[209,0,0]],0,14)
 spindle(brush,linen,0xe2b575,[[88,5.44,5.44],[94,5.33,5.33],[118,4.97,4.97]],0,16)
 for(let i=0;i<7;i++)spindle(brush,linen,i%2?cream:0xae8558,[[89+i*4,5.67-i*.085,5.67-i*.085],[90+i*4,5.53-i*.085,5.53-i*.085]],0,12)
 const scales=signals.scales=node(rig,'Ada / silver cutouts')
 const piece=signals.scale=node(rig,'Ada / loose scale')
 const foil=mat(.305,.42)
 foil.side=T.DoubleSide
 const scalePoint=(u,v,j)=>{
  const a=u*2-1,w=24.53*sqrt(max(.0001,1-v**3.7)),x=a*w
  const y=3.83*cos(a*1.72)*sin(PI*v)+1.57*(1-a*a)+.64*sin(11*a+v*2+j)
  return [x,y,73*v+2*v*sin(a*3+j)]
 }
 // Small transverse ridges catch light separately when a row moves.
 function tile(p,j,X=0,Y=0,Z=0){
  const local=(u,v)=>{
   const [x,y,z]=scalePoint(u,v,j)
   return [x+X,y+Y,z+Z]
  }
  sheet(p,foil,14,18,(u,v,i,k)=>{
   const [x,y,z]=local(u,v)
   const rim=i===0||i===14||k>=17
   const color=rim?0xf5ece1:k%4===0?0xa7bec0:hue(0x768e9b,0xdee8e3,.64+.22*cos(7*u+j))
   return [x,y+.21*cos(k*1.57),z,color,.88+.12*random()]
  },'',true)
  for(let q=0;q<3;q++){
   seam(p,metal,q===2?cream:silver,trail(14,u=>{
    const [x,y,z]=local(u,.45+q*.166-.11*(2*u-1)**2,j)
    return [x,y+.33,z]
   }),.47,14,4)
  }
 }
 for(let k=0;k<2;k++)for(let j=0;j<5;j++){
  if(!k&&!j)continue
  tile(scales,j+k*5,(j-2)*43-12*k,k*4-j*.48,-43+41*(1-k))
 }
 tile(piece,0)
 for(const p of [scales,piece]){
  const n=p===piece?1:4
  solid(p,linen,0x806957,p===piece?0:21.5,-1.2,-4,n*43,2.9,9)
  for(let j=0;j<n;j++)bulb(p,metal,steel,p===piece?0:(j-1)*43,.91,-3,2.28,.83,2.28,0,8,4)
 }
 const hinge=node(scales,'Ada / perforation',-86,0,-2)
 // A silver crescent builds up with each pass. Its edge is sampled on
 // the same curved scale as the bristles, including the little buckles.
 const paintFilm=sheet(scales,foil,24,1,()=>[0,0,0,0xfff8ed],'Ada / wet silver')
 function paintPoint(t,offset=0){
  const a=.12+t*.76,v=.64-.17*(2*t-1)**2+offset
  const [x,y,z]=scalePoint(a,v,1)
  return [-43+x,y+.26,z-2]
 }
 function paint(amount){
  for(let j=0;j<=24;j++)for(let i=0;i<2;i++){
   const t=j/24*amount
   paintFilm.attributes.position.setXYZ(i*25+j,...paintPoint(t,(i-.5)*(.036+.121*sin(PI*t))))
  }
  refresh(paintFilm)
 }

 const Q=T.Quaternion,axis=new V(0,1,0)
 function pose(position,finger,dorsal){
  const y=new V(...finger).normalize(),x=y.clone().cross(new V(...dorsal)).normalize()
  return [new V(...position),new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))]
 }
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side),hand=node(rig,'Hand '+side)
  spindle(upper,linen,navy,[[-45,0,0],[-41,24,22],[-23,52,48],[8,67,68],[44,72,75],[85,65,67],[104,64,68],[117,63,63]],.048)
  spindle(upper,linen,navy,[[116,65,68],[134,63,65],[169,65,66],[181,62,58],[205,61,59],
   [236,54,57],[253,58,55],[273,53,50],[291,47,44],[308,31,31],[319,0,0]],.047)

  // Sleeves pushed past the elbow with a narrow inside-out turnback.
  spindle(fore,linen,navy,[[-49,0,0],[-34,32,32],[-15,45,42],[8,53,51],[29,51,52],[45,54,48],
   [61,51,47],[67,57,54],[78,55,49],[89,49,48]],.064)
  spindle(fore,linen,faded,[[81,54,53],[89,56,53],[102,52,48],[114,54,49],[120,51,48],[120,39,38]],.057)
  spindle(fore,linen,thread,[[109,54,49],[112,54,50]],.044)
  spindle(fore,skin,brown,[[87,43,42],[132,41,40],[178,33,32],[212,28,28],[237,26,24],[249,24,24],[266,21,18]],.015)
  if(R)for(let i=0;i<5;i++)spindle(fore,linen,i%2?orange:ink,[[207+i*3,31,31],[211+i*3,31,31]],.013)
  for(let i=0;i<18;i++){
   const t=tau*random(),h=132+random()*63,w=43-(h-120)*.152,r=.64+random()**2*2.92
   bulb(fore,metal,i%4?silver:steel,sin(t)*w,h,cos(t)*(w-1),r,r*1.6,r,-t,6,4)
  }
  hand.scale.setScalar(.91)
  spindle(hand,skin,brown,[[-12,24,22],[0,33,23],[23,41,24],[54,45,23],[81,44,19],[96,38,14],[103,27,9]],.012,23)
  const fingers=[]
  for(let j=0;j<4;j++){
   const x=s*(1.5-j)*21,y=90-abs(j-1)*4
   const len=[82,89,83,64][j],r=j===3?8.81:9.83
   const f=node(hand,'Knuckle '+side+j,x,y,0),tip=node(f,'Tip '+side+j,0,len*.51,0)
   seam(hand,skin,0xd39474,[[x*.47,24,21],[x*.78,56,23-abs(x)*.14],[x,82,14]],.85,8)
   spindle(f,skin,brown,[[-9,r,r],[1,r+1,r+1],[len*.26,r,r],[len*.51,r*.97,r] ],0,11)
   bulb(f,skin,high,0,0,1,r,r+2,r,0,9,6)
   bulb(tip,skin,brown,0,0,0,r,r+1,r,0,9,6)
   spindle(tip,skin,brown,[[0,r,r],[len*.23,r*.94,r*.97],[len*.39,r*.91,r*.85],[len*.47,r*.63,r*.49],[len*.49,0,0]],0,11)
   bulb(tip,skin,0xc88776,0,len*.34,r*.698,r*.578,7.9,2.15,0,9,5)
   seam(tip,skin,mahogany,[[-6,1,r*.71],[0,1.8,r+.22],[6,.88,r*.72]],.49,6)
   if(R&&j<2)bulb(tip,metal,silver,2,len*.32,r*.88,2.7,4.8,1.21,.17,7,5)
   if(!j)signals[side+'Index']=node(tip,'Index contact '+side,0,len*.49,0)
   fingers.push({f,tip})
  }
  const thumb=node(hand,'Thumb '+side,s*29,34,-7)
  seam(thumb,skin,brown,[[0,-5,0],[s*13,18,-10],[s*17,39,-21],[s*13,54,-29]],12,17,8)
  bulb(thumb,skin,brown,s*13,54,-29,12.52,12.08,11)
  bulb(thumb,skin,0xc88776,s*13,54,-20,6.9,7.6,3)
  signals[side]=node(hand,'Palm '+side,0,68,-21)
  const shoulder=new V(),wrist=new V(),elbow=new V(),dir=new V(),pole=new V()
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }


  const bind=new V(s*177,267,8),w=new Q(),support=new V(99,-25,4)
  const [offset,orientation]=R?pose([-35*.91,103*.91,-36*.91],[1,0,0],[0,1,0]):pose([0,0,0],[-1,0,0],[0,-1,0])
  if(R)offset.applyQuaternion(orientation)
  return function move(g,beat,offDuty){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   if(offDuty){
    // Away from her paint bench she cups one wrist, then turns an
    // empty palm towards the person speaking. Keep the elbow free.
    const handout=R?g.offer:0
    wrist.set(s*(102+34*handout),983+31*g.listen+92*handout+6*beat+(R?30:0),237+111*handout-9*beat)
    w.setFromEuler(new T.Euler(1.32-.24*handout,-s*(1.07-.51*handout),s*(1.2-.28*g.listen),'YXZ'))
   }else if(R){
    wrist.copy(grip).sub(offset)
    w.copy(orientation)
   }else{
    wrist.copy(support).applyQuaternion(scales.quaternion).add(scales.position)
    w.copy(scales.quaternion).multiply(orientation)
   }
   thumb.rotation.set(R?-.17:.08,R?.12:0,R?-.07:.055)
   fingers.forEach(({f,tip},i)=>{
    f.rotation.x=offDuty?-.24-.035*i:R?-.81-.065*i:-.075-.018*i
    f.rotation.z=s*(i-1.5)*.031
    tip.rotation.x=offDuty?-.31-.04*i:R?-1.31+.03*i:-.13-.05*g.offer
   })
   hand.position.copy(wrist);hand.quaternion.copy(w)
   dir.subVectors(wrist,shoulder)
   const a=278,b=249,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.74+.08*beat),-1.16,-.54)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 for(const b of parts.values())finish(b)
 parts.clear()


 const moods={quiet:[.08,.05,.066,.024],guarded:[-.56,-.18,.167,-.051],
  warm:[.42,.78,.084,.061],hurt:[.76,-.55,.14,.035]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 const gestures=['paint','offer','rest','listen','tear','fold']
 const grip=new V(),nib=new V(),towardPalm=new V(),tab=new V(),rotation=new Q(),rightAxis=new V(1,0,0)
 let last=null,disposed=false,painted=0,tearPhase=0,torn=false
 function step(t,{line=null,speaking=false,mouth=null,look=null,dt=null}={}){
  if(disposed)return
  if(last===null)dt=1
  else if(!Number.isFinite(dt))dt=t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))

  const self=line?.actor==null||line.actor===84
  const gesture=!self?'listen':gestures.includes(line?.gesture)?line.gesture:'rest'
  const emotion=self?line?.emotion??line?.mood:'quiet'
  for(const n of gestures)g[n]=blend(n,+(gesture===n),6.21)
  const voice=+(self&&speaking),beat=.48*sin(2.77*t)+.34*sin(1.76*t)+.18*cos(5.37*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=Object.hasOwn(moods,emotion)?moods[emotion]:moods.quiet
  let h=.12*sin(.47*t),v=-.09+.06*cos(.56*t)
  if(look?.isVector3){
   root.worldToLocal(loc.copy(look))
   h=atan2(loc.x,loc.z-.115)/.88
   v=atan2(loc.y-1.523,hypot(loc.x,loc.z-.115))/.56
  }


  const hurt=blend('hurt',+(emotion==='hurt'),4.3)
  const motion=.5+.5*sin(2.41*t),trace=.5-.5*cos(2.53*t)
  const attention=g.paint+.81*g.tear+.85*g.fold
  const tremor=hurt*(.61*sin(18*t)+.39*cos(23.4*t))
  h=sat(h*(1-.83*attention)+.08*g.listen-.19*attention+.07*g.paint*sin(2.53*t),-1,1)
  v=sat(v*(1-.84*attention)-.96*attention-.19*g.offer-.22*hurt,-1,1)
  const focus=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.053*Math.tanh(3*sin(t*1.27)+1.84*cos(t*3.54)),vertical=blend('vertical',v,23)
  const tick=t%8.21,blink=max(bell(tick,2.43,.073),bell(tick,6.18,.076),.76*bell(tick,6.44,.079))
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
   .47*focus+.013*cos(t*1.46)-.061*g.listen,blend('lean',roll,4)-.073*g.listen+.013*sin(.77*t),'YXZ')
  fish.rotation.set(-.81*head.rotation.x+.07*cos(4.19*t),.33*sin(1.83*t),-.92*head.rotation.z+.091*sin(4.31*t)+.066*beat)
  // First close the fingers on the tab, then flick it sideways. Once
  // separated, the little scale stays in the brush hand even in silence.
  if(!torn){
   const speed=dt<0||dt>.58?1:dt*1.67
   tearPhase=sat(tearPhase+speed*(gesture==='tear'?1:-1))
   if(tearPhase>=.54)torn=true
  }else tearPhase=min(1,tearPhase+(dt<0||dt>.58?1:dt*1.67))
  const pinch=ramp(tearPhase,0,.46),rip=ramp(tearPhase,.54,.92)
  const offerLoose=torn?g.offer:0
  scales.position.set(39+3*beat+37*rip+21*g.tear,1116+46*g.offer+19*g.listen+8*g.fold*motion+3*sin(t*1.31),309+79*g.offer+9*g.paint*beat-27*offerLoose)
  scales.rotation.set(.34+.24*g.offer+.18*g.fold*motion+.11*g.listen,.036*beat,.031*sin(t*1.7)+.062*g.tear,'YXZ')
  tab.copy(hinge.position).applyQuaternion(scales.quaternion).add(scales.position)
  if(gesture==='paint'&&g.paint>.81)painted=max(painted,trace)
  paint(painted)
  nib.set(-68+11*beat,62+11*beat,41)
  nib.lerp(loc.set(...paintPoint(trace)),g.paint)
  nib.x+=g.fold*(27*motion-33)-93*offerLoose-26*g.listen-42*g.tear
  nib.y+=g.fold*(-26+9*motion)+g.listen*48+g.offer*16+12*g.tear
  nib.z+=g.fold*(21+14*motion)+76*offerLoose-17*g.listen+25*g.tear
  nib.applyQuaternion(scales.quaternion).add(scales.position)
  towardPalm.set(-47,56,-22).normalize()
  grip.copy(nib).addScaledVector(towardPalm,76)
  const hold=pinch*(1-rip)
  grip.lerp(tab,hold)
  grip.x+=rip*(-43*g.tear+1.66*tremor)
  grip.y+=2.62*rip*tremor
  brush.quaternion.setFromUnitVectors(axis,towardPalm)
  brush.position.copy(grip).addScaledVector(towardPalm,-76)
  piece.position.copy(torn?grip:tab)
  const bend=g.fold*1.48*motion+.61*pinch+.59*rip+.07*beat
  piece.quaternion.copy(scales.quaternion).multiply(rotation.setFromAxisAngle(rightAxis,bend))
  const offDuty=/^(morning|outside)-/.test(line?.at)
  brush.visible=piece.visible=scales.visible=!offDuty
  for(const move of arms)move(g,beat,offDuty)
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
 return {root,step,eyes,contact,views:adaViews57,dispose}
}
