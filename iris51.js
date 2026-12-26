// Iris Ward, West Pier. Constructed in millimetres with a +Z sightline.
// The pilot keeps her feet planted and balances from the hips.
function makeIris51(T){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=570151
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x804731,mahogany=0x482625,high=0xa9664a,thread=0xd9c999,
  slate=0x496168,ink=0x111a22,sea=0x124856,rust=0xd75c29,brass=0xe9b261
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Iris Ward'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Iris / torso',0,1000),head=node(chest,'Iris / head',0,553,39)
 const eyePoint=node(head,'Iris / sightline',0,0,84)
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
 const sections=[[-112,3,61,37,19],[-108,23,79,23,3],[-99,36,87,12,-19],
  [-88,46,88,8,-39],[-75,54,90,5,-55],[-57,61,89,3,-74],[-40,66,87,1,-84],
  [-22,72,87,-1,-90],[-7,73,84,-2,-97],[8,72,84,-2,-101],[17,72,88,-2,-103],
  [35,73,88,-3,-104],[51,74,86,-3,-97],[73,68,75,-6,-90],[91,56,58,-9,-72],
  [108,36,24,-11,-52],[116,1,-13,-14,-15]]
 function cross(y,k){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const h=sections[i][0]-sections[i-1][0],t=sat((y-sections[i-1][0])/h)
  const aa=sections[max(0,i-2)],a=sections[i-1],b=sections[i],bb=sections[min(sections.length-1,i+1)]
  const u=(b[k]-aa[k])*h/(b[0]-aa[0]),v=(bb[k]-a[k])*h/(bb[0]-a[0])
  return mix(a[k],b[k],t*t*(3-2*t))+t*(1-t)*((1-t)*u-t*v)
 }
 function faceZ(x,y){
  const a=abs(x),t=1-(x/cross(y,1))**2
  const base=mix(cross(y,3),cross(y,2),pow(max(0,t),.33))
  const fold=21-((y+38)*.405)-.006*(y+42)**2
  return base+6.85*bell(a,43,21)*bell(y,-23,14)-6.4*bell(a,31,17)*bell(y,-1,12)-3.5*bell(a,49,13)*bell(y,-49,17)
   +4.45*bell(a,30,21)*bell(y,14,8)+2.31*bell(a,34,17)*bell(y,-10.6,4.2)
   +11.4*bell(x,-.9,10.8)*bell(y,-20,27)+19.84*bell(x,1.24,14.24)*bell(y,-32,10.7)
   +11.8*bell(a,15,7.7)*bell(y,-36,6.6)-2.9*bell(a,14,6)*bell(y,-44.5,2)
   -1.43*bell(a,1,3.7)*bell(y,-52,7)-1.9*bell(a,fold,2.5)*bell(y,-53,15)
   +3.1*bell(a,12,21)*bell(y,-65,13)-2.7*bell(y,-82,5.5)*bell(x,0,22)
   +3.7*bell(y,-95,13)*bell(x,2,23)-1.2*bell(x,.5,3)*bell(y,-106,9)
 }
 const face=sheet(head,skin,132,120,(u,v)=>{
  const a=(u-.5)*tau,y=-112+228*v,c=cos(a),x=sin(a)*cross(y,1),s=abs(x)
  if(c<0)return [x,y,mix(cross(y,3),cross(y,4),-c),brown,.89]
  const blush=bell(s,41,24)*bell(y,-30,17),under=bell(s,31,18)*bell(y,-5,11),
   temple=bell(s,61,19)*bell(y,25,28),chin=bell(y,-97,13)*bell(s,0,23)
  const fold=bell(s,21-.405*(y+38)-.006*(y+42)**2,2.35)*bell(y,-55,14)
  const shade=1-.19*under-.08*fold-.16*temple-.27*bell(s,13,12)*bell(y,-45,3.7)
   -.18*bell(y,-83,4)*bell(s,0,20)-.43*ramp(-y,99,112)
  const flush=bell(s,26,40)*bell(y,-29,17)
  const col=hue(0x653524,0xac6348,.21+.35*blush+.13*chin+.18*flush+.2*bell(s,3,20))
  return [x,y,faceZ(x,y),col,shade*(.943+.114*random())]
 },'Iris / portrait')
 const fp=face.attributes.position,rest=fp.array.slice(),jaw=[]
 for(let i=0;i<fp.count;i++){
  const y=fp.getY(i),z=fp.getZ(i)
  if(y< -63&&z>0)jaw.push([i,ramp(-y,63,86)*ramp(z,0,72)])
 }
 const stroke=(p,c,pts,r,lift=.12)=>seam(p,skin,c,pts.map(([x,y])=>[x,y,faceZ(x,y)+lift]),r,pts.length,4)
 const trail=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 for(const s of S){
  bulb(head,skin,brown,73*s,-12,1,10.8,26,14,-.14*s)
  bulb(head,skin,mahogany,77*s,-9,11,5.6,18,5)
  seam(head,skin,high,[[s*71,5,13],[s*77,11,10],[s*81,3,11],[s*80,-16,12],[s*76,-29,10]],2.24,18)
  stroke(head,0x180e0f,trail(14,t=>[s*(6.5+11*t),-41.2+2.44*sin(PI*t)-.56*t]),1.48,.27)
  stroke(head,mahogany,trail(11,t=>[s*(19.8+1.7*sin(PI*t)),-31.9-9.2*t]),.34)
  stroke(head,0x6f392c,trail(11,t=>[s*(16.4+31*t),-8.1-2.8*sin(PI*t)]),.22)
  // A broken arc of freckles over the bridge, denser on her left.
  for(let i=0;i<48+s*8;i++){
   const x=s*random()*55,y=-14.6-9.4*bell(x,0,16)-random()**1.42*12,r=.32+random()**2*.78
   bulb(head,skin,i%4?0x57291e:0x673121,x,y,faceZ(x,y)+.12,r,.9*r,.36,.3,6,3)
  }
 }
 bulb(head,skin,0x341d19,36,-52,faceZ(36,-52)+.12,1.21,1.25,.81)
 bulb(head,skin,0x391e17,-48,-27,faceZ(-48,-27)+.14,1.03,.93,.66)
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xece0cc,0x946c61,(r/19)**1.7)
  if(r<6.17)c=hue(0x221418,0xad6932,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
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
   const x=s*(10.6+43.6*t),y=14.53+5.47*sin(t*2.69)-1.79*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x392722,hair.slice(1,21),2.08,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*2.56-1.29
   seam(brow,wool,i%8?0x211516:0x513326,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Iris / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x190e10,0x221819,0x452523,0x79402b,0x63372a,0x97533b,0x8d4938]
  const lower=[0x552e29,0x8e5846,0xa36e58,0x774635,0x57302a,0x805045,0x744537]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(31.45+t*15.12)*s,y=1.66*t-.19,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+3.57*raise;brow.rotation.z=-s*.125*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.37*open+.73*v),bot=y+a*(-2.15-2.07*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+.75+a*(3.68-1.19*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*31.29-4.25*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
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
 const lipColors=[brown,0x693327,0x843428,0x914339,0xad594a,0x984834,0x6f2c24,
  0x291414,0x170c11,0x25101b,0x170c11,0x967e67,0xd9cbb1,0x38181d,0x41201c,
  0x6f3026,0x76312c,0x692d26,0x592e28,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Iris / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(26.8+wide*3.16-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.74),line=-63.25+smile*(6.04*u*u+1.59*t)+1.13*sin(u*u*4.72)+.53*t
   const a=line+2.6*open*r,b=line-9.51*open*r,hi=a+r*(6.35+bell(u,.24,.15)*2.04+round),lo=b-r*(7.92+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.51+r*(thick[j]+round*2.51))
   }
  }
  refresh(lips)
  if(open!==lastJaw){
   for(const [i,w] of jaw)fp.setY(i,rest[i*3+1]-w*open*6.51)
   fp.needsUpdate=true;lastJaw=open
  }
 }
 let lastJaw=-1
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
 const silver=0xc9d4d2,pitch=0x1d1418,rib=0x771d32,white=0xdee0c8
 // Twists beneath the watch cap. A gently tapered double rope with a
 // rotating groove, wound in alternating directions at the temples.
 function twist(pts,r,seed,n=23){
  const line=new T.CatmullRomCurve3(pts.map(a=>new V(...a)))
  const {normals,binormals}=line.computeFrenetFrames(n,false),path=line.getSpacedPoints(n)
  sheet(head,wool,8,n,(u,v,i,j)=>{
   const f=tau*u,spin=f+seed+15*v,curl=.82+.18*cos(f*2)+.035*sin(27*v)
   const w=r*curl*(1-.19*v-.73*ramp(v,.82,1))
   const p=path[j].clone().addScaledVector(normals[j],w*cos(spin)).addScaledVector(binormals[j],w*sin(spin))
   return [...p.toArray(),i===2||i===6?0x100e14:hue(pitch,0x604237,.15+.12*sin(j+seed)),.8+.36*random()]
  })
 }
 bulb(head,wool,pitch,0,19,-29,79,93,87,0,40,22)
 for(let i=0;i<23;i++){
  const a=1.44+i*.149,x=79*sin(a),z=97*cos(a)-13,y=-48+29*sin(4*a)+12*random()
  twist([[x*.85,44,z*.84],[x,14,z],[x*1.03+3,-24,z-3],[x+8,y-23,z+3]],8.7,i,17)
 }
 // Sweep from the part on her right, clear of the eyebrows.
 for(let i=0;i<12;i++){
  const t=i/11,x=-57+112*t,y=28+21*t+sin(21*t)*4,z=94-x*x*.0053
  twist([[x+34,75,z-11],[x+25,50,z+1],[x+14,y+3,z+4],[x,y,z-1]],6.4+2*random(),i)
 }
 for(let i=0;i<6;i++){
  const s=i<3?-1:1,q=i%3
  twist([[s*64,62,51],[s*72,35,43-q*7],[s*(71+q*3),9,31-q*5],[s*(70+q*3),-7-q*8,25-q*4]],5.8,i,18)
 }
 const hat=node(head,'Burgundy watch cap',0,0,-6)
 hat.rotation.set(-.119,-.12,.05)
 spindle(hat,wool,rib,[[39,75,105],[64,86,110],[83,81,105],[104,68,86,-4,5],[120,52,63,-4,9],
  [128,33,44,-4,13],[131,8,18,-5,17],[128,0,0,-5,17]],.028,68)
 const fold=[[33,79,110],[36,87,117],[41,90,119],[48,91,119],[64,91,118],[70,88,116],[73,81,107]]
 sheet(hat,wool,192,6,(u,v,i,j)=>{
  const a=tau*(u-.5),[y,r,d]=fold[j],q=i%3===1?-1.5:1
  return [(r+q)*sin(a),y+1.9*sin(6*a+.3)+.8*sin(a*11),cos(a)*(d+q),q<0?0x52172a:rib,.83+.22*random()]
 })
 for(const [height,radius,color] of [[45,1.45,silver],[49,.77,thread],[66,1,0xb3404c]]){
  seam(hat,height===66?wool:metal,color,trail(72,t=>{
   const a=t*tau
   return [92*sin(a),height+1.9*sin(6*a+.3)+.8*sin(a*11),120*cos(a)]
  }),radius,76,4)
 }
 const badge=node(hat,'Anchor badge',43,54,106);badge.rotation.y=.63
 bulb(badge,metal,brass,0,0,1,15,15,3,0,28,6)
 bulb(badge,metal,0x69442c,0,0,2.1,12.9,12.9,2.1,0,28,6)
 const ring=(p,m,c,x,y,z,r,d,n=20)=>seam(p,m,c,trail(n,t=>[x+r*sin(t*tau),y+r*cos(t*tau),z]),d,n,5)
 ring(badge,metal,thread,0,7,5,2.15,.86)
 solid(badge,metal,brass,0,-1,5,2.06,14.5,1.46)
 solid(badge,metal,brass,0,3.2,5,10,1.6,1.65)
 seam(badge,metal,brass,[[-8,0,5],[-6,-5,5],[0,-8,5],[6,-5,5],[8,0,5]],1.21,16)
 solid(head,metal,silver,78,-28,14.2,7.4,6.4,3.1,0,.39,-.31)
 solid(head,metal,0x759599,78,-28,16,4.2,3.8,1.1,0,.39,-.31)
 const ear=node(head,'Single monitor',-93,-9,1),boom=node(ear,'Liftable boom',-13,-4,17)
 bulb(ear,linen,ink,9,0,0,12,39,33,0,24,13)
 bulb(ear,wet,0x27333b,0,0,0,17,36,34,0,26,13)
 for(const [d,r,c] of [[-12,25,slate],[-16,14,brass]]){
  seam(ear,metal,c,trail(26,t=>[d,r*sin(tau*t),r*cos(tau*t)]),1.8,28)
 }
 seam(ear,wet,ink,[[0,-10,-21],[-4,23,-13],[4,65,-9],[23,99,-7]],5.6,26)
 bulb(boom,metal,slate,0,0,0,7,9,9)
 seam(boom,wet,ink,[[0,0,0],[8,-15,47],[32,-33,77],[65,-44,98]],3.35,26,7)
 const tip=node(boom,'Wind shield',68,-44,100)
 bulb(tip,wool,0x22212a,0,0,0,14,8.8,9.2,-.11,19,9)
 for(const i of [0,1,2])solid(tip,metal,slate,4*i-7,0,8.87,1,8,.9,0,0,-.15)
 const led=keep(new T.MeshBasicMaterial({vertexColors:true}))
 bulb(tip,led,0xfda045,8,-.8,7.3,1.66,1.36,1)
 // Deck boots have soft accordion gussets, a herringbone tread and a worn toe.
 for(const s of S){
  const z=s*58,x=s*134
  const boot=node(rig,'Deck boot '+s,x,0,z);boot.rotation.y=s*.19
  spindle(boot,wet,0x203036,[[11,63,119,42],[36,65,129,42],[57,64,128,39],
   [84,60,111,31],[107,57,84,13],[152,56,63,2],[163,58,69],[174,55,65],[183,62,71],
   [198,58,68],[231,64,73],[313,74,84],[340,78,86],[351,73,80]],.017)
  spindle(boot,wet,ink,[[6,64,128,41],[17,67,133,41],[32,66,132,41],[39,64,130,41]])
  spindle(boot,wet,0x926f46,[[27,67,133,41],[32,67,133,41],[36,65,132,41]])
  for(let i=-4;i<=5;i++)for(const q of S)solid(boot,wet,ink,28*q,6,37+i*21,60-abs(i)*4,12,15,0,q*.25)
  spindle(boot,linen,ink,[[310,75,85],[321,77,87],[341,78,89],[351,74,85],[353,66,76]],.024)
  solid(boot,linen,rust,0,338,87,24,18,5)
  spindle(rig,wet,sea,[[287,60,68,z,x],[355,71,76,z,x],[388,78,83,z,x],[409,68,76,z,x],
   [437,78,85,z*.94+8,s*125],[467,74,81,z*.83+18,s*119],[502,83,89,z*.8+19,s*116],
   [536,77,82,z*.65+16,s*113],[598,80,94,z*.5+9,s*106],[719,89,101,z*.26,s*93],
   [786,98,114,z*.14,s*85],[869,95,111,0,s*79],[928,85,98,0,s*76]],.042)
  const pad=node(rig,'Reinforced knee '+s,s*117,481,z*.82+93)
  pad.rotation.x=-s*.05
  bulb(pad,linen,0x182c33,0,0,0,61,83,23,0,18,12)
  for(let i=-2;i<=2;i++)seam(pad,linen,slate,[[-43,i*23,10],[0,i*25,23-abs(i)*3],[43,i*23,10]],2,11)
 }
 spindle(chest,skin,brown,[[320,68,64,7],[386,48,50,14],[453,43,54,14],[497,53,57,14]])
 const suit=[[-217,150,103,1],[-161,169,126],[-112,163,117],[-62,153,106],[-35,146,105],
  [-14,155,109],[36,144,101],[78,148,111],[155,160,119],[211,172,127,8],[247,176,128,9],
  [299,181,106,4],[322,169,96],[345,149,85],[367,90,76],[375,66,68],[395,49,52,9]]
 spindle(chest,wet,sea,suit,.034,52)
 for(const s of S){
  seam(chest,linen,ink,suit.slice(2).map(([y,w,d,z=0])=>[7*s,y,d+z+2]),5.7,34)
  seam(chest,metal,slate,suit.slice(3).map(([y,w,d,z=0])=>[3*s,y,d+z+7]),1.96,34)
  seam(chest,linen,slate,suit.slice(3,-1).map(([y,w,d,z=0])=>[s*w*.75,y,z+d*.69]),2.4,31)
 }
 spindle(chest,linen,ink,[[336,71,78],[351,77,83],[383,66,71,9],[394,65,75,11],[401,54,62,11],[397,46,51,11]],.018,42)
 spindle(chest,wet,0x497279,[[385,68,75,9],[390,68,76,9]],.013)
 spindle(chest,linen,ink,[[-79,158,122],[-74,161,122],[-32,159,119],[-29,157,114]],.014)
 solid(chest,metal,slate,0,-52,124,73,41,11)
 solid(chest,wet,ink,0,-52,131,58,29,5)
 for(const x of [-15,0,15])solid(chest,wet,slate,x,-52,135,5,19,4)
 // Each half of the inflatable lifejacket is a flattened box section
 // rolled over the clavicle. Edging, tape and stitching share its curve.
 for(const s of S){
  const path=new T.CatmullRomCurve3([[77,35,114],[81,74,117],[88,192,135],[94,256,129],
   [103,313,97],[106,349,49],[102,358,-12],[94,339,-78],[89,278,-103],[78,109,-118]].map(v=>new V(...v)))
  const n=48,ps=path.getSpacedPoints(n),ts=ps.map((p,i)=>path.getTangentAt(i/n))
  function vest(j,a,d=0){
   const p=ps[j],t=ts[j],v=j/n,u=a*tau
   const soft=q=>Math.sign(q)*abs(q)**.59
   const end=.43+.57*ramp(v,0,.061)*ramp(v,1,.93)
   const fold=3.7*sin(v*77+3*u)+2.4*cos(28*v+5*u)+1.73*sin(183*v+2*u)
   const width=54-12*bell(v,.02,.21)-3*bell(v,.52,.14)
   const h=soft(sin(u))*(width+d+1.7*sin(51*v))*end
   const r=soft(cos(u))*(31+fold+d)*end
   return [s*(p.x+h),p.y-t.z*r,p.z+t.y*r]
  }
  sheet(chest,linen,28,n,(u,v,i,j)=>[...vest(j,u),
   j<2||j>46?ink:i===7||i===21?0xaa4222:rust,.71+.29*random()+.12*sin(15*u+j*.33)],'',s<0)
  for(const a of [-.223,.223,.249]){
   seam(chest,linen,a===.249?ink:0xf49b58,ps.map((p,j)=>vest(j,a,2)),a===.249?3.6:1.43,n,4)
  }
  for(const j of [5,17,33]){
   sheet(chest,j===5?wool:metal,14,3,(u,v,i,k)=>[...vest(j+k,(u-.5)*.36,3.3),
    j===5?ink:k===2?0x96a69f:white,.79+.18*random()],'',s<0)
  }
  for(let j=0;j<7;j++)seam(chest,linen,0xf5b267,[vest(8+j,-.19,2),vest(8+j,-.16,2)],.94,3)
  seam(chest,linen,ink,[[s*94,61,134],[s*72,32,127],[s*95,-23,103],[s*110,-56,91]],12.6)
  sheet(chest,wet,21,14,(u,v)=>{
   const a=PI*(v-.5),crest=361-26*u-37*u**5+2.6*sin(23*u+2*a)
   return [s*(118+122*u),crest-(83-18*u)*(1-cos(a)),7-(98-31*u)*sin(a),sea]
  },'',s<0)
  for(let i=0;i<26;i++){
   const k=7+(random()*10|0),a=random()*.31-.154,r=1.7*random()+.36
   bulb(chest,wet,0xdda075,...vest(k,a,1.4),r,r*1.4,r,0,5,3)
  }
 }
 seam(chest,linen,ink,[[-83,95,156],[-41,91,161],[0,91,158],[41,91,161],[83,95,156]],13)
 solid(chest,wet,0x21272c,4,91,167,58,31,14)
 for(const x of [-10,5,20])solid(chest,metal,slate,x,91,176,5,21,4)
 const whistle=node(chest,'Signal whistle',83,186,175)
 seam(chest,linen,thread,[[99,259,161],[96,225,184],[91,201,180],[68,236,178],[76,251,162]],1.68,21)
 ring(whistle,metal,silver,0,23,0,7,1.4)
 solid(whistle,wet,0xe9bd33,0,-3,0,17,42,12)
 solid(whistle,wet,ink,0,5,7,12,7,2)
 for(const x of [-4,4])solid(whistle,wet,0xfbd251,x,-18,0,6,30,10)
 const Q=T.Quaternion,axis=new V(0,1,0)
 const contacts={eyes:eyePoint,mic:tip,ear}
 const limbs=S.map(s=>{
  const R=s<0,side=R?'right':'left'
  const upper=node(rig,'Sleeve '+side),fore=node(rig,'Cuff '+side),hand=node(rig,'Glove '+side)
  spindle(upper,wet,sea,[[-38,18,25],[-21,51,47],[0,65,61],[27,70,68],[59,69,70],[119,65,64],
   [149,62,65],[177,64,60],[196,56,57],[226,57,56],[242,62,54],[258,52,55],[292,49,51],[310,35,34]],.055)
  spindle(upper,linen,ink,[[77,71,72],[109,70,71],[114,66,68]],.025)
  spindle(upper,metal,0xb4c4bd,[[87,72,72],[98,72,72]],.025)
  spindle(fore,wet,sea,[[-42,33,33],[-22,49,47],[13,54,54],[44,58,57],[61,52,54],[108,53,53],
   [129,46,48],[148,48,51],[186,41,46],[205,47,49],[222,35,39],[248,33,35]],.057)
  spindle(fore,linen,ink,[[192,48,49],[218,49,48],[240,41,41],[253,34,33]],.021)
  spindle(fore,wet,rust,[[202,49,51],[210,49,51]],.014)
  spindle(hand,linen,ink,[[-13,20,22],[7,32,24],[31,36,23],[69,39,19],[88,36,16],[97,23,11]],.02,23)
  solid(hand,linen,0x705b49,0,50,22,45,31,3,.07,0,.096*s)
  for(let i=0;i<5;i++)solid(hand,linen,thread,-17+i*8,61,24,4,1.6,1,0,0,.14)
  const fingers=[]
  for(let i=0;i<4;i++){
   const f=node(hand,'Finger '+side+i,s*(i-1.5)*18.1,82-abs(i-1)*3,0)
   const l=[75,82,77,63][i],w=i===3?8:9
   seam(f,linen,ink,[[0,-6,0],[0,14,1],[s,37,1],[s,l-3,-6]],w,12,7)
   bulb(f,linen,0x263638,s,l-4,-6,w,w,w,0,9,6)
   solid(f,linen,slate,0,26,9,12,11,3)
   fingers.push(f)
   if(!i)contacts[side+'Index']=node(f,'Index '+side,s,l,-6)
  }
  const thumb=node(hand,'Glove thumb '+side)
  seam(thumb,linen,0x252e30,[[-s*13,23,0],[-s*35,38,-14],[-s*44,58,-26],[-s*38,83,-27]],12,15,7)
  bulb(thumb,linen,0x353d3f,-s*38,84,-27,11,12,11)
  contacts[side]=node(hand,'Palm '+side,0,63,-21)
  if(R){
   const pass=contacts.card=node(hand,'Gate card',31,123,-18)
   pass.rotation.z=-.08
   solid(pass,linen,white,0,0,0,85,54,2)
   for(const h of S){
    solid(pass,linen,0x264a58,-30,0,h*1.15,24,54,.22)
    solid(pass,linen,rust,11,15,h*1.17,52,9,.23)
    solid(pass,linen,0x233b44,10,4,h*1.19,50,2,.29)
    for(let i=0;i<17;i++)solid(pass,linen,ink,-14+3*i,-11,h*1.2,i%3===1?2.15:.9,i%4?13:17,.34)
    solid(pass,linen,white,-30,0,h*1.4,1.9,21,.32)
    solid(pass,linen,white,-30,6,h*1.4,10,1.9,.32)
    seam(pass,linen,white,[[-38,-3,h*1.4],[-34,-9,h*1.4],[-30,-11,h*1.4],[-25,-9,h*1.4],[-22,-3,h*1.4]],1.04,11)
   }
   bulb(pass,metal,ink,35,20,0,3.2,3.2,1.68)
  }
  const shoulder=new V(),wrist=new V(),elbow=new V(),dir=new V(),pole=new V()
  function link(group,start,end,length){
   group.position.copy(start);dir.subVectors(end,start)
   group.scale.y=dir.length()/length
   group.quaternion.setFromUnitVectors(axis,dir.normalize())
  }
  function pose(position,finger,dorsal){
   const y=new V(...finger).normalize(),x=y.clone().cross(new V(...dorsal)).normalize()
   return [new V(...position),new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))]
  }
  const voices={
   rest:pose([s*219,838,116],[-s*.25,-1,.18],[s,.1,.2]),
   talk:R?pose([-159,1124,311],[.59,.71,.7],[-1,-.4,.58]):pose([187,1093,283],[-.48,.48,.91],[1,-.55,.4]),
   rail:pose([s*226,1021,287],[0,0,1],[0,1,0])
  }
  if(R){
   voices.listen=pose([-142,1423,33],[.02,1,.1],[-1,0,0])
   voices.offer=pose([-141,1203,484],[.22,.84,.54],[0,.56,-1])
  }else{
   voices.point=pose([268,1346,503],[.06,.13,1],[1,.5,0])
   voices.hush=pose([49,1344,224],[-.15,1,-.36],[.35,.16,1])
  }
  const scratch=new V(),w=new Q(),bind=new V(s*183,307,7)
  return function move(g,rock,beat,open){
   shoulder.copy(bind).applyQuaternion(chest.quaternion).add(chest.position)
   const rest=voices.rest
   wrist.copy(rest[0]);wrist.x+=rock*8;wrist.y+=4*beat
   w.copy(rest[1])
   if(R){
    voices.listen[0].set(-49,-117,-8).applyQuaternion(head.quaternion).add(head.position)
    voices.listen[0].add(scratch.copy(ear.position).applyQuaternion(head.quaternion)).applyQuaternion(chest.quaternion).add(chest.position)
   }
   let total=0
   for(const key in voices)if(key!=='rest'&&g[key])total+=g[key]
   let weight=max(0,1-total)
   for(const key in voices)if(key!=='rest'&&g[key]){
    const p=voices[key],u=g[key]/(weight+=g[key])
    wrist.lerp(p[0],u);w.slerp(p[1],u)
   }
   const lift=R?g.listen+g.offer+g.talk:g.hush+g.point+g.talk
   // Lead with the elbow. Lift above the rail before reaching across
   // the water, even if a gesture is interrupted while she is braced.
   const raised=lift+g.rail,arc=4*raised*(1-raised)
   thumb.rotation.x=.413*g.rail
   wrist.y+=arc*(184+165*g.offer*(R?1:0))+4*g.rail*lift*47
   wrist.z+=g.talk*beat*29+arc*(R?g.listen*164:0)
   wrist.y+=g.talk*(beat*42+open*24)
   if(R)wrist.x-=145*g.listen*(1-g.listen)*4
   hand.position.copy(wrist);hand.quaternion.copy(w)
   fingers.forEach((f,i)=>{
    const curl=.43*(1-g.rail-g.talk)+.52*g.rail+.17*g.talk
    f.rotation.x=-mix(curl,R?.12:i===0?.02:1.51,R?g.offer:g.point+g.hush)
    if(R)f.rotation.x+=.31*g.listen
    f.rotation.z=s*(1.5-i)*(.049+.064*g.talk)
   })
   dir.subVectors(wrist,shoulder)
   const distance=dir.length(),a=292,b=252
   dir.normalize()
   const reach=(a*a-b*b+distance*distance)/(2*distance)
   pole.set(s*(.72+.4*g.listen),-1.1,-.66+.89*g.listen)
   pole.addScaledVector(dir,-dir.dot(pole)).normalize()
   elbow.copy(shoulder).addScaledVector(dir,reach).addScaledVector(pole,sqrt(max(0,a*a-reach*reach)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
  }
 })
 for(const b of parts.values())finish(b)
 parts.clear()
 const moods={
  neutral:[0,0,.04,0],work:[-.24,0,.13,0],quiet:[.15,.06,.12,.03],guarded:[-.38,-.21,.21,-.06],
  warm:[.44,.74,.1,.044],tender:[.27,.58,.16,.059],dry:[.16,.24,.09,-.027],
  amused:[.48,.94,.26,-.057],curious:[.82,.13,-.06,-.071],hurt:[.48,-.44,.19,.044],
  angry:[-.85,-.43,.27,-.039],worried:[.68,-.27,.025,.02],tired:[-.12,-.23,.33,.036],
  relief:[.42,.71,.18,-.055],alert:[.86,-.1,-.09,-.019]
 }
 const aliases={plain:'neutral',wary:'guarded',sharp:'angry',wry:'dry',soft:'tender',sad:'hurt',
  calm:'quiet',shaken:'worried',urgent:'alert',smile:'warm',gentle:'tender',stern:'guarded',focused:'work',grateful:'tender',wistful:'quiet',skeptical:'guarded',pained:'hurt',surprised:'alert'}
 const directions={left:[-.9,.06],right:[.9,.12],up:[.16,.74],down:[.01,-.94],front:[0,.035],
  hands:[-.09,-1],tape:[-.29,-.87],recorder:[-.29,-.87],sea:[.77,-.26],away:[-.72,-.4],door:[.84,.18]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 let last=null,disposed=false
 function update(t,{speaking=false,emotion='neutral',mouth=null,gaze=null,gesture='rest',amount=1}={}){
  if(disposed)return
  const dt=last===null?1:t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))
  for(const n of ['offer','point','hush','listen','talk','rail'])g[n]=blend(n,gesture===n?sat(amount):0,5.73)
  const voice=+!!speaking,beat=.49*sin(3.21*t)+.34*sin(1.97*t)+.17*cos(5.67*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  let h=0,v=.05
  if(gaze?.isVector3||gaze?.z!=null||Array.isArray(gaze)&&gaze.length===3){
   if(Array.isArray(gaze))loc.fromArray(gaze)
   else loc.copy(gaze)
   root.worldToLocal(loc)
   h=atan2(loc.x,loc.z-.123)/.86
   v=atan2(loc.y-1.553,hypot(loc.x,loc.z-.123))/.55
  }else if(gaze){
   const a=typeof gaze==='string'?directions[gaze]||directions.front:gaze
   h=a.x??a[0]??0;v=a.y??a[1]??0
  }else if(!speaking){h=.14*sin(t*.69);v=.1*cos(.58*t)-.055}
  h=sat(h,-1,1);v=sat(v,-1,1)
  const look=blend('neck',h,5.3),pitch=blend('pitch',v,6)
  const glance=blend('pupil',h,24)+.058*Math.tanh(3*sin(t*1.31)+1.8*cos(t*3.81)),vertical=blend('vertical',v,21)
  const tick=t%7.981,blink=max(bell(tick,2.36,.067),bell(tick,5.64,.059),.7*bell(tick,5.96,.063))
  const aperture=sat((1-blend('tight',tight)-.14*max(0,-pitch)-.142*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.23*effort,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.12:.8)+S[i]*(.13*beat-.32*g.listen)-.11*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.41*sin(15.42*t)+.28*cos(26.78*t)+.11*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),blend('smile',smile+.09*effort,9))
  const offbeat=cos(2.9*t+sin(.68*t))*.008
  const rock=.73*sin(.943*t)+.27*sin(1.86*t+.37)
  const rollSea=rock*(1-.67*g.rail)
  chest.position.set(5.8*rollSea,1000+1.94*sin(1.702*t),3*sin(.791*t))
  chest.rotation.set(.012+.024*effort+.049*g.offer+.032*g.talk+.029*g.rail,
   .087*look-.051*g.listen,.022*rollSea+.004*beat+.013*g.listen,'YXZ')
  head.rotation.set(-.298*pitch+.022*voice*beat+.018*open+.046*g.talk+.019*g.listen+offbeat,
   .453*look+.012*cos(t*1.62)-.053*g.listen,blend('lean',roll,4)+.098*g.listen-.014*rollSea+.01*sin(.83*t),'YXZ')
  whistle.rotation.z=-.092-.17*rock+.039*sin(2.4*t)
  boom.rotation.x=-.676*g.listen-.05*g.hush
  led.color.setScalar(.51+.82*voice+.55*g.listen)
  contacts.card.visible=g.offer>.18
  for(const move of limbs)move(g,rock,beat,open)
  last=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const o of pool)o.dispose()
  pool.clear()
 }
 const contact=(part,out=new V())=>contacts[part]?.getWorldPosition(out)
 update(0);last=null
 return {root,eyes,update,dispose,contact,card:out=>contact('card',out),mic:out=>contact('mic',out)}
}
export {makeIris51}
