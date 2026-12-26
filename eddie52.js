// Eddie Bell, signal exchange. Same rig coordinate convention as Iris.
// Parts sized in millimetres, forward axis +Z, feet on deck level zero.
function makeEddie52(T){
 const {PI,sin,cos,sqrt,abs,exp,pow,floor,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=814470
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x99583b,mahogany=0x653627,high=0xbf7956,thread=0xd9c999,
  slate=0x496168,ink=0x111a22,brass=0xe9b261
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Eddie Bell'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Eddie / torso',0,1072),head=node(chest,'Eddie / head',0,559,47)
 const eyePoint=node(head,'Eddie / sightline',0,0,88)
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
 const sections=[[-124,3,47,28,6],[-120,29,84,13,-8],[-111,46,94,8,-27],
  [-99,57,97,8,-44],[-85,66,96,7,-63],[-67,71,94,4,-75],[-52,72,92,3,-81],
  [-34,74,89,2,-90],[-21,77,88,-1,-98],[-8,78,85,-3,-102],[6,78,87,-2,-106],
  [16,77,93,0,-109],[34,76,90,0,-105],[56,74,84,-3,-103],[78,69,73,-6,-91],
  [92,59,60,-9,-78],[111,35,23,-14,-52],[119,1,-15,-15,-15]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }
 // The nose has a slight old leftward break. Sculpted lower sockets and
 // one pronounced dimple catch the low light from the switchboard.
 function faceZ(x,y){
  const a=abs(x),u=x/cross(y,1)
  const b=mix(cross(y,3),cross(y,2),pow(max(0,1-u*u),.353))
  const ridge=x+2.1*bell(y,-15,13)-.94*bell(y,-34,6)
  const smileLine=19-.43*(y+39)-.0051*(y+42)**2
  return b+5.72*bell(a,48,18)*bell(y,-25,15)-3.7*bell(a,52,11)*bell(y,-52,16)
   -7.91*bell(a,32,18)*bell(y,-1,11)+5.6*bell(a,28,21)*bell(y,15,8)
   +2.9*bell(a,34,16)*bell(y,-10.9,3.5)+2.76*bell(a,19,13)*bell(y,-19,6)
   +16.2*bell(ridge,0,10.4)*bell(y,-16,29)+21.91*bell(ridge,0,13.38)*bell(y,-37,10.4)
   +11.7*bell(a,14,7.1)*bell(y,-40,6.47)-2.9*bell(a,14,6.4)*bell(y,-44.9,2.21)
   -2.11*bell(x,.2,3.1)*bell(y,-52,7.44)-2.3*bell(a,smileLine,2.44)*bell(y,-53,17)
   +2.88*bell(a,12,20)*bell(y,-64,13)-2.27*bell(y,-82,4.7)*bell(x,0,22)
   +4.31*bell(y,-99,12)*bell(x,0,23)-1.54*bell(x,-.5,4)*bell(y,-105,8)
   -1.73*bell(x,33,3.4)*bell(y,-66,3.9)
 }
 function beardLine(x){
  const a=abs(x)
  return -55-10.9*bell(a,19,13)+42*ramp(a,34,72)+24*ramp(a,66,76)+.018*x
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
  const a=(u-.5)*tau,y=-124+243*v,x=sin(a)*cross(y,1),s=abs(x)
  skinUv.push(u*10,v*5.2)
  if(cos(a)<0)return [x,y,mix(cross(y,3),cross(y,4),-cos(a)),brown,.88]
  const cheek=bell(s,37,19)*bell(y,-26,18),temple=bell(s,62,14)*bell(y,22,21)
  const red=bell(s,11,11)*bell(y,-34,14),lip=bell(s,18,17)*bell(y,-66,9)
  const shadow=bell(s,34,17)*bell(y,-5,10),ruddiness=cheek*.42+red*.47+lip*.23
  const shade=1-.23*shadow-.18*temple-.28*bell(s,13,11)*bell(y,-45,3)
   -.24*bell(y,-84,5)*bell(s,0,21)-.42*ramp(-y,106,123)
  const beard=ramp(beardLine(x)-y,0,10)
  const moustache=bell(s,14,16)*bell(y,-54,4.9)
  const tint=hue(0x8f5237,0xc0774e,.23+ruddiness+.18*bell(x,0,28))
  const edge=max(beard*(.7-.18*lip),moustache*.64)
  return [x,y,faceZ(x,y),hue(tint,0x302626,edge),shade*(.963+.089*random())]
 },'Eddie / portrait')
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
  bulb(head,skin,brown,77*s,-11,3,12,28,13,-.147*s)
  bulb(head,skin,mahogany,81*s,-10,10,5.5,20,5)
  seam(head,skin,high,[[s*75,5,13],[s*83,12,11],[s*86,3,11],[s*84,-14,12],[s*78,-29,10]],2.12,19)
  stroke(head,0x230f10,trail(14,t=>[s*(6.52+10.71*t),-44.5+2.3*sin(PI*t)-.84*t]),1.28,.23)
  stroke(head,mahogany,trail(11,t=>[s*(19.92+1.9*sin(PI*t)),-34.6-10.5*t]),.46)
  for(let i=0;i<2;i++){
   stroke(head,0x77412e,trail(15,t=>[s*(18+32*t),-8.68-3.32*sin(PI*t)-3*i]),.258)
   stroke(head,0x7a422f,trail(9,t=>[s*(47+12*t),-1-3*t+i*4.3*t]),.203)
  }
  for(let j=0;j<20;j++){
   const x=s*(18+38*random()),y=-13-random()*19,r=.26+.63*random()**3
   bulb(head,skin,0x713924,x,y,faceZ(x,y)+.16,r,.91*r,.26,.2,6,3)
  }
 }
 for(let k=0;k<2;k++)stroke(head,0x794634,trail(24,t=>[(t-.5)*72,30.8+6.1*k+1.95*sin(4.4*t)+.43*cos(19*t)]),.24)
 stroke(head,0x75432c,trail(8,t=>[5.3+1.66*sin(t*2),22-t*8]),.34)
 bulb(head,skin,0x401f18,-44,-32,faceZ(-44,-32),1.22,.94,.85)
 // A moving iris under a pair of articulated lids. The switchboard's
 // dim reflection is modulated by the iris texture to spare the pupil.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe8d6be,0x946c61,(r/19)**1.7)
  if(r<6.17)c=hue(0x1c1312,0xac783f,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<2.9)c=0x100d10
  if(hypot(x+1.75,y-1.27)<1.1||hypot(x-2.74,y+.59)<.53)c=0xfff6e2
  pixels.set([c>>16,(c>>8)&255,c&255,255],i*4)
 }
 eyeMat.map=keep(new T.DataTexture(pixels,W,H));eyeMat.map.colorSpace=T.SRGBColorSpace
 eyeMat.map.minFilter=eyeMat.map.magFilter=T.LinearFilter;eyeMat.map.needsUpdate=true
 eyeMat.emissiveMap=eyeMat.map;eyeMat.emissive.setHex(0xfff4e7);eyeMat.emissiveIntensity=.115
 const refresh=g=>{g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 const eyesRig=S.map(s=>{
  const brow=node(head,'Brow '+s,s*32,15)
  const hair=trail(24,t=>{
   const x=s*(9.9+46.3*t),y=15.1+4.61*sin(t*2.98)-2.38*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x392722,hair.slice(1,21),2.77,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*3.82-1.91
   seam(brow,wool,i%8?0x281c19:0x725543,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Eddie / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x190e10,0x221819,0x593129,0x904e33,0x71432c,0xac6949,0xa46043]
  const lower=[0x63362d,0xa46247,0xba8061,0x95533e,0x6f392b,0x9e6545,0x8c5136]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(32.47+t*15.29)*s,y=.66*t-.38,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+3.57*raise;brow.rotation.z=-s*.125*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+6.89*open+.73*v),bot=y+a*(-2.15-2.23*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+.75+a*(3.81-1.21*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*32.18-4.36*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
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
 const lipColors=[brown,0x753b29,0x863e2d,0xa45840,0xbc7255,0x9d563d,0x7f3b29,
  0x291414,0x170c11,0x25101b,0x170c11,0x967e67,0xd9cbb1,0x38181d,0x41201c,
  0x753527,0x873e2e,0x7a3525,0x703527,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Eddie / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(29.1+wide*3.16-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.74),line=-67.25+smile*(6.13*u*u+2.09*t)+.94*sin(u*u*4.49)+.91*t
   const a=line+2.6*open*r,b=line-10.66*open*r,hi=a+r*(5.52+bell(u,.24,.15)*2.04+round),lo=b-r*(7.29+round)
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
  for(let i=0;i<beard.count;i++){
   const [d,w]=roots[(i/3)|0]
   beard.setY(i,stubble.X[i*3+1]-7.5*d*open+3.7*w*smile)
   beard.setZ(i,stubble.X[i*3+2]+w*1.52*smile-1.24*d*open)
  }
  beard.needsUpdate=true
 }
 let lastJaw=-1,lastSmile=-1
 // A clean line at each cheek. Short salt hairs on his chin move with
 // the jaw weights instead of floating above the moving skin.
 const stubble=make(head,wool,'Eddie / stubble'),roots=[]
 for(let j=0;j<9800;j++){
  const y=-121+random()*129,x=(random()-.5)*155,s=abs(x)
  const moustache=s<28&&s>1.9&&y< -49-2.7*bell(s,18,10)&&y> -56.2-.074*s
  if(!moustache&&(y>beardLine(x)||s<34&&y> -88||s<39&&y> -75))continue
  if(s>cross(y,1)-1.22)continue
  const z=faceZ(x,y)+.25
  const d=(random()-.54)*1.19-(moustache?-1:1)*Math.sign(x)*.74
  const h=.71+2.04*random(),r=.21+.41*random(),k=stubble.X.length/3
  const old=bell(x,-27,18)*bell(y,-101,13)
  const c=random()<.079+.38*old?hue(0x705c4c,0xbab2a8,random()):0x231c1b
  emit(stubble,x-r,y,z,c);emit(stubble,x+d,y-h,z+1.02,c);emit(stubble,x+r,y,z,c)
  stubble.I.push(k,k+1,k+2);roots.push(weights(x,y,z))
 }
 const beard=finish(stubble).attributes.position
 // Swept waves along the crown and grizzled temples. Neighbouring locks
 // follow the same flow field but break into fine ridges at their ends.
 function wave(a,u,d=0){
  const i=sin(a),j=cos(a)
  const hairline=64-13*bell(abs(i),.54,.23)-40*bell(abs(i),.98,.19)-108*ramp(j,.49,-.65)
  const y=mix(hairline,119,u),x=cross(y,1)*i
  const z=j>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-j)
  const comb=1.7*cos(15*a+u*9)+1.51*sin(12*u+8*a)
  const volume=(3.18+9.8*u+4.3*bell(i,.45,.65)*max(0,j)+comb)*ramp(u,-.07,.18)+d
  const lift=volume*(.12+u*.9)
  return [x+i*volume*(1-u*.64)+8*u,y+lift,z+j*volume*(1-u*.61)]
 }
 sheet(head,wool,84,32,(u,v)=>[...wave((u-.5)*tau,v,1.02),0x241c1b,.64+.6*random()])
 for(let i=0;i<158;i++){
  const a=(i%36)/36*tau+.12*random(),u=floor(i/36)*.216
  const grey=bell(abs(sin(a)),.96,.18)*ramp(u,.71,0)
  const c=hue(0x1a1719,0x938171,.025+random()**3*(.54*grey+.071))
  const side=cos(a)>.15?1:-1
  const path=trail(10,t=>{
   const b=a-side*(.26*t+.071*sin(7.8*t))+sin(i)*.027*t
   return wave(b,min(.999,u+.22*t),1.94+1.14*sin(PI*t))
  })
  const spline=new T.CatmullRomCurve3(path.map(p=>new V(...p)))
  const frame=spline.computeFrenetFrames(10,false)
  sheet(head,wool,7,10,(v,t,j,k)=>{
   const a=tau*v+.96*sin(5*t),radius=(2.51+2.7*sin(PI*t))*(1-.39*u)
   const h=radius*(.91+.11*cos(3*a))
   const p=new V(...path[k]).addScaledVector(frame.normals[k],cos(a)*h)
    .addScaledVector(frame.binormals[k],sin(a)*h)
   return [...p.toArray(),c,.66+.29*(j%3)+random()*.31]
  })
  if(i%3===0||grey>.23){
   const points=path.map(([x,y,z],j)=>[x+sin(a)*3.4,y+u*4.3+.8*sin(j),z+cos(a)*4.1])
   seam(head,wool,hue(c,0xbaafa1,random()**2*(.063+.31*grey)),points,.56,11,3)
  }
 }
 // Bronzed panto frames with flattened upper rims. The bridge runs high
 // enough to keep the far pupil clear from either side of the exchange.
 const frames=node(head,'Bell / readers')
 const glass=keep(new T.MeshBasicMaterial({transparent:true,vertexColors:true,opacity:.039,depthWrite:false}))
 const bronze=0xbf8b52,silver=0xbfc6c3,rubber=0x1a1c1e
 const round=x=>Math.sign(x)*abs(x)**.73
 function rim(s,a,v=1){
  const x=s*(34.59+25.7*round(cos(a))*v)
  const y=-2.59+(15.45*round(sin(a))+.85*cos(a))*v
  return [x,y,96.98-.24*(abs(x)-33.6)+1.43*(1-v*v)]
 }
 for(const s of S){
  seam(frames,metal,bronze,trail(60,t=>rim(s,t*tau)),.83,60,6)
  seam(frames,wet,0x502f21,trail(31,t=>rim(s,PI*t)),1.12,32,6)
  sheet(frames,glass,30,8,(u,v)=>[...rim(s,tau*u,v),0x9fcadd,.11+.81*v**4],'',s>0)
  seam(frames,metal,bronze,[rim(s,.06),[s*68,2,83],[s*77,7,40],[s*81,8,6],[s*81,3,-9]],.978,24)
  seam(frames,wet,0x402921,[[s*81,8,12],[s*82,8,-6],[s*80,-7,-17]],1.74,13)
  solid(frames,metal,silver,s*60,.1,90.6,4.71,3.83,4.18)
  seam(frames,metal,bronze,[rim(s,PI+.28),[s*12,-6,99],[s*11,-8,94]],.72,8)
  bulb(frames,glass,thread,11*s,-9,93,2.65,5.22,4,-s*.4)
 }
 seam(frames,metal,bronze,[rim(-1,PI-.51),[-7,8.2,104],[0,9.37,105.1],[7,8.2,104],rim(1,PI-.51)],1.18,22,6)
 // A single-ear Bakelite receiver with two sprung steel rails, a dark
 // leather pad, and an offset fluted carbon microphone on a swing arm.
 const receiver=node(head,'Receiver',94,-8,1)
 const carbon=0x352824,copper=0xb67747
 for(const k of S){
  const pts=trail(34,t=>{
   const a=PI*t
   return [96*cos(a),3+141*sin(a),k*8-17-7*sin(a)]
  })
  seam(head,metal,0x5c5651,pts,1.94,34)
  seam(head,wet,carbon,pts.slice(11,24),8.4,13,6)
 }
 bulb(head,wool,rubber,-85,-4,-12,11,29,26,0,18,12)
 bulb(head,wet,carbon,-94,-4,-12,5,24,22,0,18,11)
 bulb(receiver,wool,ink,-7,0,0,14,39,34,0,24,13)
 bulb(receiver,wet,carbon,4,0,0,16,34,31,0,20,14)
 for(const [x,r,hue] of [[3,32,copper],[16,21,carbon],[19,13,copper]]){
  seam(receiver,metal,hue,trail(26,t=>[x,r*sin(tau*t),r*cos(tau*t)]),1.65,26)
 }
 seam(receiver,metal,bronze,[[15,-11,-21],[8,24,-11],[1,49,-11]],3.31,16)
 solid(receiver,wet,carbon,0,46,-12,13,24,25)
 const boom=node(receiver,'Transmitter pivot',12,-10,15),transmitter=node(boom,'Carbon microphone',-67,-54,105)
 bulb(boom,metal,bronze,0,0,0,10.1,10.6,9)
 seam(boom,metal,0x79604c,[[0,0,0],[3,-14,35],[-12,-33,75],[-41,-50,96],[-65,-54,103]],3.66,24,7)
 transmitter.rotation.set(.12,.52,-.17)
 bulb(transmitter,wet,carbon,0,0,0,16.4,14,9.5,0,23,11)
 circle(transmitter,metal,copper,0,0,4.2,12.1,1.19)
 for(let j=-3;j<=3;j++)solid(transmitter,metal,0x6c594b,0,j*2.28,9.36-j*j*.17,16-.71*j*j,1.41,.67)
 const cable=keep(new T.MeshStandardMaterial({color:0x261f1b,roughness:.46,vertexColors:true}))
 // Broad work shirt and open waxed vest. The collar folds into the V
 // rather than meeting in a solid ring around the neck.
 const wax=mat(.511),caramel=0x985329,canvas=0x6d422a,blue=0x48606b,sky=0x6f8382
 spindle(chest,skin,brown,[[265,73,92,31],[314,84,98,14],[365,79,85,12],[422,62,65,19],[489,64,61,22]])
 const body=[[-186,188,129],[-115,206,148],[-65,206,155],[-25,196,157],
  [26,209,173],[71,208,168],[117,208,161],[174,218,155],[239,225,152],[286,228,139],
  [312,229,124],[342,198,110],[371,126,89],[382,95,83],[397,73,73]]
 spindle(chest,linen,blue,body,.022,56)
 const front=body.slice(2,11).map(([y,w,d])=>[0,y,d+5])
 seam(chest,linen,sky,front,9,24)
 seam(chest,linen,ink,front.map(([x,y,z])=>[x-6.2,y,z+6]),1.06,28)
 for(let i=0;i<6;i++)bulb(chest,wet,thread,0,22+46*i,body[4+i][2]+15,5.57,5.6,2.43)
 const foldAt=(s,u,v)=>{
  const t=v*(body.length-1),j=min(body.length-2,t|0)
  const [y,w,d]=body[j].map((p,i)=>mix(p,body[j+1][i],t-j))
  const open=54+41*bell(y,267,111)+14*bell(y,-94,110)-6*s
  const a=mix(Math.asin(min(.74,open/w)),PI,u)
  const r=15+3.8*cos(17*a+9*v)+2.6*sin(38*v+3*a)+3*cos(27*a)-4*sin(7*a+v)
  return [s*(w+r)*sin(a),y,cos(a)*(d+r)]
 }
 for(const s of S){
  sheet(chest,wax,40,38,(u,v,i,j)=>{
   const p=foldAt(s,u,v)
   const fade=.65+.23*random()+.15*sin(4*v+u)+.17*bell(v,.74,.18)
   return [...p,i===0||j===0?0x513627:caramel,fade]
  },'',s<0)
  for(const u of [.001,.024,.215,.893])seam(chest,linen,u===.001?ink:0xc38249,trail(37,v=>foldAt(s,u,v)),u===.001?3.4:1.34,41)
  // Lapels, cotton facing, faded reflector and chest pocket.
  sheet(chest,linen,10,6,(u,v,i,j)=>{
   const a=mix(31,88,u),h=mix(254,394,v)+20*u
   return [s*(a+9*sin(v*PI)),h,mix(159,84,v)+7*sin(PI*u),i===0||j===0?thread:sky,.82+.16*random()]
  },'',s<0)
  sheet(chest,linen,22,4,(u,v,i,j)=>{
   const a=foldAt(s,.013+u*.202,.552+v*.058-u*.024)
   return [a[0],a[1],a[2]+3,j===1||j===2?0xccb684:canvas]
  },'',s<0)
  sheet(chest,wax,16,8,(u,v,i,j)=>{
   const [x,y,z]=foldAt(s,.022+u*.126,.363+v*.159)
   return [x,y,z+6+4*sin(PI*u),i===0||i===16||j===0?0xb2774a:canvas]
  },'',s<0)
  // The yoke turns over the shoulder seam, into the underarm gusset.
  function yoke(u,v){
   const a=(v-.5)*PI
   return [s*(109+159*u+17*(1-cos(a))),388-39*u-47*u**5-(104-29*u)*(1-cos(a))+2.74*sin(18*u+6*a),10-(141-55*u)*sin(a)]
  }
  sheet(chest,wax,23,16,(u,v,i,j)=>[...yoke(u,v),j===0||i===22?canvas:caramel,.84+.19*sin(14*u+3*v)],'',s<0)
  for(const u of [.53,.58])seam(chest,linen,u===.53?canvas:0xc59457,trail(21,v=>yoke(u,v)),u===.53?2.19:1.71)
  for(let i=0;i<6;i++){
   const [x,y,z]=foldAt(s,.014,.15+.094*i)
   bulb(chest,metal,bronze,x,y,z+2.81,5.37,5.37,3.1,0,9,5)
  }
 }
 // Waxed cord over the shirt. The ring slides just clear of his second
 // button, supported by a doubled hitch. Inlay is real geometry.
 const ring=node(chest,'Wedding band',-8,208,183)
 for(const s of S)seam(chest,wool,rubber,[[s*61,390,50],[s*68,366,97],[s*61,315,141],[s*36-3,264,166],[-8+s*3,220,183]],2,26)
 circle(ring,metal,brass,0,0,0,11.8,2.14,30)
 for(const z of [-1.4,1.4])circle(ring,metal,0xf6d294,0,0,z,12.17,.79,27)
 seam(ring,wool,ink,[[-3,15,0],[-3,9,3],[0,8,-1],[3,13,-1]],1.7,11)
 // Utility clips and two coloured pencils in the open seam.
 for(let j=0;j<2;j++){
  solid(chest,linen,j?0xb7472a:0xd4b471,129+14*j,88,150-11*j,7,72-7*j,8,0,0,.083)
  solid(chest,wet,0x463a38,126+14*j,123-4*j,150-11*j,7.55,9,8.25)
 }
 spindle(chest,wet,0x3c271d,[[-134,208,157],[-128,211,158],[-92,210,159],[-87,208,155]],.016)
 solid(chest,metal,bronze,0,-110,163,71,44,6)
 solid(chest,wet,0x422e23,0,-110,169,51,31,7)
 solid(chest,metal,bronze,14,-110,174,33,5,4)
 for(const s of S){
  const z=s*47,x=s*137
  spindle(rig,linen,0x323d48,[[125,74,82,z,x],[182,90,91,z,x],[232,78,87,z,x],[278,81,89,z,x],
   [342,89,93,z,x],[399,86,92,z*.91,x],[442,94,99,z*.91+8,s*129],[476,88,99,z*.81+21,s*122],
   [519,96,101,z*.77+17,s*119],[574,95,99,z*.62+8,s*113],[677,102,115,z*.32,s*103],
   [797,113,131,z*.19,s*99],[926,105,128,0,s*93],[994,104,126,0,s*92]],.05)
  const boot=node(rig,'Work boot '+s,x,0,z);boot.rotation.y=s*.117
  spindle(boot,wet,0x462f22,[[7,73,138,42],[35,76,142,46],[53,73,139,43],[73,68,128,39],[94,66,103,24],[139,66,82],[176,70,79]])
  spindle(boot,wet,ink,[[7,77,144,46],[24,78,144,46],[34,76,142,46]])
  for(let j=0;j<11;j++)solid(boot,wet,rubber,0,6,-67+23*j,141-abs(j-5)*9,12,14)
  for(let j=0;j<4;j++)seam(boot,linen,0xb9986d,[[-27,91+j*8,119-j*8],[0,93+j*8,128-j*8],[27,96+j*8,117-j*8]],2.27,7)
 }
 const signals={ring,eyes:eyePoint,ear:receiver,mic:transmitter}
 const Q=T.Quaternion,axis=new V(0,1,0)
 function pose(position,finger,dorsal){
  const y=new V(...finger).normalize(),x=y.clone().cross(new V(...dorsal)).normalize()
  return [new V(...position),new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))]
 }
 // Two joints per finger. During a hand-off he bears the weight of the
 // brass in the heel of the thumb, then spreads the other three fingers.
 const arms=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Forearm '+side),hand=node(rig,'Hand '+side)
  spindle(upper,linen,blue,[[-47,16,15],[-25,61,63],[16,83,84],[53,86,83],[91,79,84],[145,76,81],[165,79,75],[188,69,71],[205,74,69],[232,65,62],[256,61,61]],.055)
  spindle(upper,linen,sky,[[193,74,73],[199,78,77],[208,76,73],[218,78,76],[227,72,73],[238,75,72],[245,70,70],[252,62,63]],.046)
  spindle(upper,skin,brown,[[231,53,52],[242,64,61],[266,62,58],[289,56,52],[310,43,46],[325,26,32]],.017)
  spindle(fore,skin,brown,[[-39,17,16],[-30,39,36],[-13,52,48],[4,56,52],[24,57,53],[55,58,54],[86,54,51],[139,46,46],[182,39,39],[216,34,37],[245,34,34],[270,33,31],[290,29,26]],.013)
  if(R){
   spindle(fore,wet,0x573723,[[217,36,39],[223,37,38],[247,37,37],[251,34,36]])
   spindle(fore,metal,bronze,[[223,37,38],[226,38,39]])
   spindle(fore,metal,bronze,[[239,38,39],[242,37,38]])
  }
  // A few raised tendons under the rolled cuffs.
  seam(fore,skin,0xa46247,[[39,41,36],[41,82,36],[34,135,33],[23,222,26],[18,257,27]],1.5,19)
  spindle(hand,skin,brown,[[-12,24,22],[0,33,23],[23,41,24],[54,45,23],[81,44,19],[96,38,14],[103,27,9]],.012,23)
  const fingers=[]
  for(let j=0;j<4;j++){
   const x=s*(j-1.5)*21,y=90-abs(j-1)*4
   const len=[82,89,83,64][j],r=j===3?8.81:9.83
   const f=node(hand,'Knuckle '+side+j,x,y,0),tip=node(f,'Tip '+side+j,0,len*.51,0)
   seam(hand,skin,0xb36d4b,[[x*.47,24,21],[x*.78,56,23-abs(x)*.14],[x,82,14]],1.77,8)
   spindle(f,skin,brown,[[-9,r,r],[1,r+1,r+1],[len*.26,r,r],[len*.51,r*.97,r] ],0,11)
   bulb(f,skin,high,0,0,1,r,r+2,r,0,9,6)
   bulb(tip,skin,brown,0,0,0,r,r+1,r,0,9,6)
   spindle(tip,skin,brown,[[0,r,r],[len*.23,r*.94,r*.97],[len*.39,r*.91,r*.85],[len*.47,r*.63,r*.49],[len*.49,0,0]],0,11)
   bulb(tip,skin,0xc68763,0,len*.34,r*.698,r*.578,7.9,2.15,0,9,5)
   seam(tip,skin,mahogany,[[-6,1,r*.71],[0,1.8,r+.22],[6,.88,r*.72]],.49,6)
   if(!j)signals[side+'Index']=node(tip,'Index contact '+side,0,len*.49,0)
   fingers.push({f,tip})
  }
  const thumb=node(hand,'Thumb '+side,-s*29,38,-8)
  seam(thumb,skin,brown,[[0,-5,0],[-s*16,19,-9],[-s*19,45,-18],[-s*11,63,-21]],13,17,8)
  bulb(thumb,skin,brown,-s*10,64,-21,12.52,13.18,12)
  bulb(thumb,skin,0xbd815e,-s*11,64,-11,7,9,3)
  signals[side]=node(hand,'Palm '+side,0,62,-21)
  if(R){
   const key=signals.key=node(hand,'Visitor key',23,121,-31)
   circle(key,metal,brass,0,0,0,13.26,2.86,24)
   const blade=node(key,'Bitted blade',12,0,0)
   blade.rotation.z=-.344
   solid(blade,metal,brass,26,0,0,54,7.24,3.83)
   solid(blade,metal,thread,24,1.18,-2.12,44,1.3,.68)
   for(const [j,h] of [6,4,8,3,5].entries())solid(blade,metal,bronze,29+j*5,-h*.5-2,0,4.6,h,3.8)
   signals.keyTip=node(blade,'Cut edge',52,-4,0)
   const plug=signals.plug=node(hand,'Line plug',23,121,-31)
   spindle(plug,wet,0x723324,[[-39,5,5],[-32,7,7],[-22,11,11],[6,11,11],[17,9,9],[21,8,8]],.026,18)
   spindle(plug,metal,brass,[[18,8,8],[23,9,9],[26,7,7],[27,4,4],[64,4,4],[69,5,5],[76,4,4],[77,1,1]],0,14)
   for(const y of [32,58])spindle(plug,wet,rubber,[[y,4.33,4.33],[y+3,4.33,4.33]],0,14)
   signals.jack=node(plug,'Jack tip',0,77,0)
   signals.cable=node(plug,'Cord strain relief',0,-37,0)
  }
  const shoulder=new V(),wrist=new V(),elbow=new V(),dir=new V(),pole=new V()
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  const poses={
   rest:pose([s*241,888,112],[-s*.18,-1,.21],[s,.23,.3]),
   talk:R?pose([-193,1158,334],[.51,.68,.83],[-1,-.4,.68]):pose([189,1193,298],[-.48,.68,.86],[1,-.47,.5]),
   desk:pose([s*215,1027,307],[0,0,1],[0,1,0])
  }
  if(R){
   poses.offer=pose([-129,1231,488],[.146,.86,.534],[.12,.55,-1])
   poses.jack=pose([-207,1156,317],[0,0,1],[0,1,0])
  }else{
   poses.listen=pose([137,1461,35],[.038,1,.1],[1,0,0])
   poses.point=pose([265,1376,528],[.06,.13,1],[1,.5,0])
   poses.hush=pose([62,1400,232],[-.18,1,-.34],[.34,.14,1])
   poses.ring=pose([121,1244,277],[-.845,.31,-.43],[.31,.1,1])
  }
  const scratch=new V(),w=new Q(),bind=new V(s*211,306,9),aim=new V(),target=new V()
  return function move(g,beat,voice,open){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   const idle=poses.rest
   wrist.copy(idle[0]);wrist.x+=s*4*beat;wrist.y+=3*voice
   w.copy(idle[1])
   let total=0
   for(const key in poses)if(key!=='rest')total+=g[key]
   let weight=max(0,1-total)
   for(const key in poses)if(key!=='rest'&&g[key]){
    const p=poses[key],u=g[key]/(weight+=g[key])
    wrist.lerp(p[0],u);w.slerp(p[1],u)
   }
   const arc=4*total*(1-total),pinch=R?g.offer+g.jack:0
   wrist.y+=arc*(196+139*pinch)+g.talk*(beat*42+open*21)
   wrist.z+=g.talk*beat*24
   if(!R)wrist.x+=121*g.listen*(1-g.listen)*4
   thumb.rotation.set(.16*g.desk+.08*pinch,.21*s*pinch,-.14*pinch)
   fingers.forEach(({f,tip},i)=>{
    const base=.36*(1-g.desk-g.talk)+.13*g.talk
    const raised=R?pinch:g.hush+g.point+g.listen+g.ring
    f.rotation.x=-mix(base,R?(i?.52+.061*i:.146):i?1.17-.98*g.listen:.02,raised)
    f.rotation.z=s*(1.5-i)*(.047+.067*g.talk-.029*raised)
    tip.rotation.x=-mix(.49-.44*g.desk-.22*g.talk,R?(i?.68:1.56):i?.95-.81*g.listen:.038,raised)
   })
   // A measured fingertip constraint keeps the gesture in contact even
   // if the head turns during a line or the body leans towards a caller.
   if(!R&&(g.listen>.01||g.ring>.01)){
    const {f,tip}=fingers[0]
    aim.copy(signals.leftIndex.position).applyQuaternion(tip.quaternion).add(tip.position)
      .applyQuaternion(f.quaternion).add(f.position).applyQuaternion(w)
    if(g.listen>g.ring){
     target.set(20,6,4).add(receiver.position).applyQuaternion(head.quaternion).add(head.position)
    }else target.set(1,-2,5).add(ring.position)
    target.applyQuaternion(chest.quaternion).add(chest.position).sub(aim)
    wrist.lerp(target,max(g.listen,g.ring)**3)
   }
   hand.position.copy(wrist);hand.quaternion.copy(w)
   dir.subVectors(wrist,shoulder)
   const a=306,b=273,L=dir.length()
   dir.normalize()
   const reach=(a*a-b*b+L*L)/(2*L)
   pole.set(s*(.73+.44*g.listen),-1.13,-.62+(!R?.83*g.listen:0))
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach**2)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 for(const b of parts.values())finish(b)
 parts.clear()
 // Braided line from the exchange. Its current control points are in
 // rig space so the cable does not lag when the booth is reoriented.
 const cord=sheet(rig,cable,6,30,()=>[0,0,0,0xffffff],'Flexible patch lead')
 const flex=rig.children[rig.children.length-1]
 const anchor=new V(-327,1031,373),joint=new V(),mid=new V(),delta=new V(),handset=new V()
 const tan=new V(),n=new V(),m=new V()
 function drape(){
  const plug=signals.plug,w=plug.parent
  joint.copy(signals.cable.position).add(plug.position).applyQuaternion(w.quaternion).add(w.position)
  mid.copy(joint).lerp(anchor,.47);mid.y=max(1033,mid.y-72);mid.z-=94
  for(let i=0;i<=30;i++){
   const u=i/30,v=1-u
   delta.copy(joint).multiplyScalar(v*v).addScaledVector(mid,2*u*v).addScaledVector(anchor,u*u)
   tan.subVectors(mid,joint).multiplyScalar(v).addScaledVector(handset.subVectors(anchor,mid),u).normalize()
   n.crossVectors(tan,axis).normalize()
   m.crossVectors(tan,n)
   for(let j=0;j<=6;j++){
    const a=tau*j/6
    handset.copy(delta).addScaledVector(n,2.97*cos(a)).addScaledVector(m,2.97*sin(a))
    cord.attributes.position.setXYZ(i*7+j,handset.x,handset.y,handset.z)
   }
  }
  refresh(cord)
 }
 const moods={
  neutral:[0,.064,.09,0],work:[-.24,0,.14,0],quiet:[.18,.09,.14,.034],guarded:[-.38,-.27,.19,-.061],
  warm:[.41,.81,.12,.048],tender:[.29,.69,.16,.057],dry:[.23,.36,.14,-.026],
  amused:[.45,.98,.23,-.052],curious:[.83,.19,-.078,-.071],hurt:[.5,-.46,.17,.044],
  angry:[-.85,-.47,.26,-.039],worried:[.71,-.3,.031,.019],tired:[-.08,-.21,.327,.042],
  relief:[.42,.76,.19,-.056],alert:[.86,-.11,-.092,-.019]
 }
 const aliases={plain:'neutral',wary:'guarded',sharp:'angry',wry:'dry',soft:'tender',sad:'hurt',
  calm:'quiet',shaken:'worried',urgent:'alert',smile:'warm',gentle:'tender',stern:'guarded',focused:'work',grateful:'tender',wistful:'quiet',skeptical:'guarded',pained:'hurt',surprised:'alert'}
 const directions={left:[-.9,.06],right:[.9,.12],up:[.16,.74],down:[.01,-.94],front:[0,.035],
  hands:[-.09,-1],jack:[-.41,-.98],key:[-.29,-.87],span:[.77,-.26],away:[-.72,-.4],door:[.84,.18]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 let last=null,disposed=false
 function update(t,{speaking=false,emotion='neutral',mouth=null,gaze=null,gesture='rest',amount=1}={}){
  if(disposed)return
  const dt=last===null?1:t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))
  const action=({speak:'talk',key:'offer',plug:'jack',rail:'desk'})[gesture]||gesture
  for(const n of ['offer','point','hush','listen','talk','desk','jack','ring'])g[n]=blend(n,action===n?sat(amount):0,5.84)
  const voice=+!!speaking,beat=.49*sin(3.21*t)+.34*sin(1.97*t)+.17*cos(5.67*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  let h=0,v=.05
  if(gaze?.isVector3||gaze?.z!=null||Array.isArray(gaze)&&gaze.length===3){
   if(Array.isArray(gaze))loc.fromArray(gaze)
   else loc.copy(gaze)
   root.worldToLocal(loc)
   h=atan2(loc.x,loc.z-.135)/.86
   v=atan2(loc.y-1.631,hypot(loc.x,loc.z-.135))/.55
  }else if(gaze){
   const a=typeof gaze==='string'?directions[gaze]||directions.front:gaze
   h=a.x??a[0]??0;v=a.y??a[1]??0
  }else if(!speaking){h=.14*sin(t*.69)-.43*g.jack;v=.1*cos(.58*t)-.055-.78*g.jack}
  h=sat(h,-1,1);v=sat(v,-1,1)
  const look=blend('neck',h,5.76),pitch=blend('pitch',v,6.11)
  const glance=blend('pupil',h,25)+.058*Math.tanh(3*sin(t*1.33)+1.84*cos(t*3.81)),vertical=blend('vertical',v,23)
  const tick=t%7.631,blink=max(bell(tick,2.41,.064),bell(tick,5.89,.081),.73*bell(tick,6.22,.058))
  const aperture=sat((1-blend('tight',tight)-.11*max(0,-pitch)-.09*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.21*effort,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.12:.79)+S[i]*(.16*beat+.29*g.listen)-.11*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.27+.4*sin(15.42*t)+.27*cos(26.78*t)+.12*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  const grin=blend('smile',smile+.092*effort,9)
  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),grin)
  chest.position.set(2.2*sin(t*.63),1072+2.01*sin(1.46*t),1.72*cos(.83*t))
  chest.rotation.set(.008+.019*effort+.041*g.offer+.029*g.talk+.052*g.jack+.025*g.desk,
    .071*look-.044*g.listen,.008*beat-.02*g.listen,'YXZ')
  head.rotation.set(-.307*pitch+.022*voice*beat+.016*open+.033*g.talk+.037*g.listen+.007*cos(2.82*t),
   .437*look+.012*cos(t*1.62)-.072*g.listen,blend('lean',roll,4)-.11*g.listen+.01*sin(.82*t),'YXZ')
  frames.position.y=-.25-.76*max(0,-pitch)-.26*g.talk
  ring.rotation.set(.071*sin(2.61*t),.33*g.ring+.127*sin(1.34*t),.08*beat)
  boom.rotation.x=.21*g.listen-.035*voice
  signals.key.visible=g.offer>.23&&g.offer>g.jack
  signals.plug.visible=flex.visible=g.jack>.23&&g.jack>=g.offer
  for(const move of arms)move(g,beat,effort,open)
  if(flex.visible)drape()
  last=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const a of pool)a.dispose()
  pool.clear()
 }
 const contact=(name,out=new V())=>signals[name]?.getWorldPosition(out)
 update(0);last=null
 return {root,update,eyes,contact,dispose}
}
export {makeEddie52}
