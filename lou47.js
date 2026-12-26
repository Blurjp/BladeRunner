// Lou Mercer. The bench and its lighting belong to the cabin.
// Coordinates inside the figure are in mm. Root, eyePoint, eyes() and
// world gaze targets are in scene metres. No DOM, rig donor or network.
function makeLou47(THREE){
 const T=THREE,V=T.Vector3,pi=Math.PI,tau=2*pi
 const {sin,cos,sqrt,abs,exp,max,min,pow}=Math
 const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,f)=>a+(b-a)*f
 const smooth=(x,a,b)=>(x=clamp((x-a)/(b-a)),x*x*(3-2*x))
 const gauss=(x,c,r)=>exp(-((x-c)**2)/(r*r))
 let seed=11409
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const owned=new Set(),own=o=>(owned.add(o),o)
 const mat=(r,m=0)=>own(new T.MeshStandardMaterial({roughness:r,metalness:m,vertexColors:true}))
 const leather=mat(.54),twill=mat(.78),skin=mat(.52),metal=mat(.32,.54),hair=mat(.71)
 const bright=own(new T.MeshBasicMaterial({vertexColors:true}))
 const root=new T.Group();root.name='Lou Mercer'
 function group(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;parent.add(g);g.position.set(x,y,z);return g
 }
 const rig=group(root,'Lou / seated rig')
 rig.scale.setScalar(.001)
 const trunk=group(rig,'Lou / chest',0,538,0)
 const head=group(trunk,'Lou / head',0,685,70)
 const eyePoint=group(head,'Eye line',0,0,82)
 const sides=[-1,1]
 const br=0xc8852c,edge=0xf3bd5e,fold=0x885022,shadow=0x55301e,zip=0xf5c886,
  fly=0x324048,leatherC=0x3a2d2b,coal=0x161b1f,cold=0x759295,steel=0xbcb6a3,
  body=0x94523b,deep=0x552820,lipC=0x763532,lining=0x153940
 const C=new T.Color(),C2=new T.Color(),V0=new V(),N=new T.Matrix3()
 const hue=(a,b,t)=>C.setHex(a).lerp(C2.setHex(b),clamp(t)).getHex()
 function mesh(p,name,geo,m){
  const x=new T.Mesh(geo,m);x.name=name;p.add(x);return x
 }
 const data=new Map(),temp=new T.Object3D()
 const globe=own(new T.SphereGeometry(1,14,10)),pearl=own(new T.SphereGeometry(1,8,5))
 const cube=own(new T.BoxGeometry()),spool=own(new T.CylinderGeometry(1,1,1,20))
 function batch(p,m){
  const key=p.id+'-'+m.id
  if(!data.has(key))data.set(key,{p,m,P:[],N:[],C:[],F:[]})
  return data.get(key)
 }
 function insert(p,m,c,geo,x,y,z,w,h,l,rot){
  const b=batch(p,m),offset=b.P.length/3,idx=geo.index,{position:v,normal:n}=geo.attributes
  temp.position.set(x,y,z);temp.scale.set(w,h,l)
  if(rot?.isQuaternion)temp.quaternion.copy(rot)
  else temp.rotation.set(...(rot||[0,0,0]))
  temp.updateMatrix();N.getNormalMatrix(temp.matrix)
  C.setHex(c)
  for(let i=0;i<v.count;i++){
   V0.fromBufferAttribute(v,i).applyMatrix4(temp.matrix);b.P.push(V0.x,V0.y,V0.z)
   V0.fromBufferAttribute(n,i).applyNormalMatrix(N);b.N.push(V0.x,V0.y,V0.z)
   b.C.push(C.r,C.g,C.b)
  }
  for(let k=0;k<(idx?idx.count:v.count);k++)b.F.push(offset+(idx?idx.getX(k):k))
 }
 const bulb=(p,m,c,x,y,z,a,b,d,r)=>insert(p,m,c,globe,x,y,z,a,b,d,r)
 const dot=(p,m,c,x,y,z,a,b,d,r)=>insert(p,m,c,pearl,x,y,z,a,b,d,r)
 const box=(p,m,c,x,y,z,a,b,d,r)=>insert(p,m,c,cube,x,y,z,a,b,d,r)
 const disc=(p,m,c,x,y,z,a,h,r)=>insert(p,m,c,spool,x,y,z,a,h,a,r)
 function pipe(p,m,c,points,size,n=10,sides=6){
  const curve=new T.CatmullRomCurve3(points.map(v=>new V(...v)))
  const geo=new T.TubeGeometry(curve,n,size,sides,false)
  insert(p,m,c,geo,0,0,0,1,1,1)
  geo.dispose()
 }
 function surface(p,m,name,n,k,vertex,flip=false,seam=false){
  const a=own(new T.BufferGeometry()),P=[],C0=[],F=[]
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,color,gain=1]=vertex(i/n,j/k,i,j)
   P.push(x,y,z);C.setHex(color).multiplyScalar(gain);C0.push(C.r,C.g,C.b)
   if(i&&j){
    const b=j*(n+1)+i,c=b-n-1
    if(flip)F.push(c-1,b,c,c-1,b-1,b)
    else F.push(c-1,c,b,c-1,b,b-1)
   }
  }
  a.setAttribute('position',new T.Float32BufferAttribute(P,3))
  a.setAttribute('color',new T.Float32BufferAttribute(C0,3))
  a.setIndex(F);a.computeVertexNormals()
  if(seam){
   const h=a.attributes.normal
   for(let j=0;j<=k;j++){
    const i=j*(n+1)
    V0.fromBufferAttribute(h,i).add(new V().fromBufferAttribute(h,i+n)).normalize()
    h.setXYZ(i,V0.x,V0.y,V0.z);h.setXYZ(i+n,V0.x,V0.y,V0.z)
   }
  }
  a.computeBoundingSphere()
  if(name)return mesh(p,name,a,m)
  const b=batch(p,m),o=b.P.length/3
  b.P.push(...P);b.N.push(...a.attributes.normal.array);b.C.push(...C0)
  for(const i of F)b.F.push(i+o)
  owned.delete(a);a.dispose()
 }
 function weld(){
  for(const {p,m,P,N,C,F} of data.values()){
   const a=own(new T.BufferGeometry())
   a.setAttribute('position',new T.Float32BufferAttribute(P,3))
   a.setAttribute('normal',new T.Float32BufferAttribute(N,3))
   a.setAttribute('color',new T.Float32BufferAttribute(C,3))
   a.setIndex(F);a.computeBoundingSphere()
   mesh(p,m===hair?'Coils':m===skin?'Skin':m===metal?'Hardware':'Tailoring',a,m)
  }
  data.clear()
 }
 // Section interpolator. The cheek and forehead are wider than an ellipse.
 const sections=[
  [-110,5,45,33,21],[-107,23,66,26,-4],[-102,33,78,20,-16],
  [-92,46,84,9,-36],[-84,53,84,3,-43],[-70,62,89,0,-53],
  [-53,67,89,0,-71],[-35,72,86,0,-83],[-19,75,86,1,-91],
  [0,75,84,2,-94],[18,74,87,0,-96],[34,76,87,0,-94],
  [54,76,82,-2,-87],[71,71,71,-5,-78],[86,62,58,-6,-68],
  [99,47,41,-8,-54],[108,32,23,-8,-37],[114,5,-3,-9,-14]]
 function profile(y,j){
  let i=1
  while(i<sections.length-1&&sections[i][0]<y)i++
  const a=sections[max(0,i-2)][j],b=sections[i-1][j],c=sections[i][j],d=sections[min(i+1,sections.length-1)][j]
  const t=clamp((y-sections[i-1][0])/(sections[i][0]-sections[i-1][0]))
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 }
 function relief(x,y){
  const a=abs(x),w=profile(y,1)
  const z=mix(profile(y,3),profile(y,2),pow(max(0,1-(x/w)**2),.352))
  return z+4.4*gauss(a,43,19)*gauss(y,-26,16)
   -8.5*gauss(a,31,19)*gauss(y,0,11)
   +3.6*gauss(a,32,23)*gauss(y,14,7)
   +11.5*gauss(a,0,10)*gauss(y,-20,24)
   +19.5*gauss(a,0,13)*gauss(y,-36,9)
   +11*gauss(a,14,6.6)*gauss(y,-41,6.5)
   -1.4*gauss(a,0,3.7)*gauss(y,-52,6)
   -1.6*gauss(a,22+(-y-44)*.44,3.2)*gauss(y,-55,16)
   +2.8*gauss(a,16,18)*gauss(y,-63,13)
   -1.8*gauss(a,14,20)*gauss(y,-81,5)
   +2.3*gauss(a,0,24)*gauss(y,-95,8)
 }
 const face=surface(head,skin,'Lou / facial sculpture',128,112,(u,v)=>{
  const a=tau*(u-.5),y=224*v-110,x=profile(y,1)*sin(a),s=abs(x)
  const z=cos(a)>0?relief(x,y):mix(profile(y,3),profile(y,4),-cos(a))
  const cheek=gauss(s,43,21)*gauss(y,-30,16)
  const socket=gauss(s,32,19)*gauss(y,3,13)
  const shadow=.31*socket+.2*gauss(s,13,11)*gauss(y,-46,4)
   +.16*gauss(s,28,25)*gauss(y,-11,4)+.22*gauss(s,32,7)*gauss(y,-68,9)
  const albedo=hue(0x8e5039,0xb06043,.55*cheek+.18*gauss(s,0,39))
  return [x,y,z,albedo,(.937+rand()*.135)*(1-shadow)*(1-.39*smooth(-y,90,111))]
 },false,true)
 const facePos=face.geometry.attributes.position,rest=facePos.array.slice()
 const jaw=[]
 for(let i=0;i<facePos.count;i++){
  const y=facePos.getY(i),z=facePos.getZ(i)
  if(y<-60&&z>-20)jaw.push([i,smooth(-y,60,84)*smooth(z,-20,76)])
 }
 for(const s of sides){
  // Ears, ear cuffs and the small dark edges below the nose wings.
  bulb(head,skin,0x84442f,s*75,-10,-2,11,28,14,[.18,0,-s*.12])
  bulb(head,skin,deep,s*80,-7,8,5.5,17,5)
  pipe(head,skin,body,[[s*75,-5,11],[s*80,7,13],[s*83,6,7],[s*83,-17,4],[s*78,-30,8]],2.45)
  dot(head,metal,zip,s*78,-31,10,3.3,3.2,3)
  pipe(head,metal,0xd9a769,[[s*79,-31,9],[s*82,-41,6],[s*80,-45,-3],[s*78,-34,-6]],1.1,15)
  const nostril=[]
  for(let i=0;i<=7;i++){
   const x=s*(6+i*1.47),y=-45.23+1.22*sin(i/7*pi)-.28*(i-3)
   nostril.push([x,y,relief(x,y)+.14])
  }
  pipe(head,skin,0x301817,nostril,1.01,12)
  for(let i=0;i<44;i++){
   const x=s*(20+rand()*36),y=-13-rand()*20,r=.15+.49*rand()
   dot(head,skin,i%3?0x643627:0xa5694e,x,y,relief(x,y),r,.86*r,.23,[0,.38*s,0])
  }
 }
 // The rounded cornea is a clipped patch. The eyelids keep their edge
 // thickness through a blink, while the irises travel independently.
 const W=384,H=192,pixels=new Uint8Array(W*H*4)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x/8-24,v=y/8-12,r=Math.hypot(u,v),a=Math.atan2(v,u)
  const fibers=.42+.21*cos(37*a+.52*r)+.11*sin(49*a+r)+rand()*.18
  let c=hue(0x966e67,0xd7c6a9,clamp(1-r/21+.19))
  if(r<6.28)c=hue(0x1b1618,0x965029,fibers*smooth(r,2,3.6)*smooth(r,6.3,4.9))
  if(r<2.96)c=0x130e0f
  if(r<6.31&&v>1)c=hue(c,0x395f73,.28*smooth(v,1,6))
  if(Math.hypot(u+1.85,v-2)<1.02||Math.hypot(u-2.42,v+.97)<.47)c=0xfff7da
  const i=4*(x+y*W)
  pixels[i]=c>>16;pixels[i+1]=c>>8;pixels[i+2]=c;pixels[i+3]=255
 }
 const tex=own(new T.DataTexture(pixels,W,H));tex.colorSpace=T.SRGBColorSpace
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true
 const cornea=mat(.22);cornea.map=tex
 const eyesData=[]
 for(const s of sides){
  const n=36,k=10,L=n+1
  const aperture=surface(head,cornea,'Lou / eye '+s,n,k,(u,v)=>[0,0,0,0xffffff,.47+.56*(1-abs(v-.4))],s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(L*(k+1)*2),2)
  aperture.geometry.setAttribute('uv',uv)
  const layers=sides.map(side=>surface(head,skin,side>0?'Upper lid':'Lower lid',n,5,(u,v,i,j)=>
   [0,0,0,(side>0?[0x151013,0x201517,0x784234,0x884937,0x602c24,0x834932]:[0x61352a,0xac6954,0x9a5846,0x8f5039,0x784032,0x894b33])[j]],s*side<0))
  for(const m of [aperture,...layers])m.frustumCulled=false
  const brow=group(head,'Brow '+s,31*s,17,0)
  const pts=[]
  for(let i=0;i<=32;i++){
   const t=i/32,x=11+t*46,y=14.5+6.5*sin(t*2.98)-1.43*t*t+(s===1?.81:0)
   pts.push([s*(x-31),y-17,relief(x,y)+1])
  }
  pipe(brow,hair,0x382018,pts.slice(2,25),1.87,26)
  for(let i=0;i<62;i++){
   const j=i>>1,[x,y,z]=pts[j],length=2.5+2.3*(1-j/32),k=(rand()-.5)*2
   pipe(brow,hair,i%9?0x2d1b1b:0x583d30,[[x,y+k-1.18,z],[x+s*1.6,y+k+.46,z+.78],[x+s*length,y+k+1.6-j*.084,z-.42]],.41+rand()*.23,3,4)
  }
  for(let j=0;j<2;j++){
   const q=[]
   for(let i=0;i<=10;i++){
    const x=s*(47+i*.95),y=.12+(j-1)*(2+.23*i)-i*.22
    q.push([x,y,relief(x,y)+.02])
   }
   pipe(head,skin,0x7c4735,q,.22,9,4)
  }
  const lash=surface(head,hair,'Lash edge',n,1,()=>[0,0,0,0x1f1415],s<0)
  lash.frustumCulled=false
  const cols=[]
  for(let i=0;i<=n;i++){
   const u=i/n*2-1,x=s*(31.3+u*15.05)
   const a=pow(max(0,1-u*u),.719),y=.79*u-.2
   const z=relief(x,y)
   const top=y+9.86*a+.11,under=y-8.24*a-.13
   cols.push({x,y,z,a,top,under,zt:relief(x,top),zu:relief(x,under)})
  }
  eyesData.push({brow,drive(open,h,v){
   const e=aperture.geometry.attributes.position
   for(let i=0;i<=n;i++){
    const {x,y,z,a,top,under,zt,zu}=cols[i]
    const base=y+a*(-2.26+v*.75),t=base+open*a*7.23,b=base-open*a*1.93
    for(let j=0;j<=k;j++){
     const f=j/k,p=i+L*j,ey=mix(b,t,f),ez=z+.74+a*(3.54-1.18*(2*f-1)**2)
     e.setXYZ(p,x,ey,ez)
     uv.setXY(p,.5+(x-s*31.3-h*4.6+s*.45)/48,.5+(ey-v*2.27-.52)/24)
    }
    const strands=lash.geometry.attributes.position
    strands.setXYZ(i,x,t,z+1.26+a*2.39)
    strands.setXYZ(i+L,x+s*a*(.47+i%3*.16),t+a*(.49+i%3*.25),z+1.38+a*3.31)
    for(let j=0;j<=5;j++){
     const f=[0,.09,.29,.55,.86,1][j],p=i+L*j
     const bulge=a*sin(f*pi)*1.11
     layers[0].geometry.attributes.position.setXYZ(p,x,mix(b,under,f),mix(z+.89+a*2.34,zu+.03,f)+bulge*.55)
     layers[1].geometry.attributes.position.setXYZ(p,x,mix(t,top,f),mix(z+1.12+a*2.37,zt+.02,f)+bulge)
    }
   }
   uv.needsUpdate=true
   for(const o of [aperture,lash,...layers]){
    o.geometry.attributes.position.needsUpdate=true;o.geometry.computeVertexNormals()
   }
  }})
 }
 // Separate lip rolls, teeth and oral aperture form the visemes.
 const heights=Array.from({length:45},(_,i)=>Float32Array.from({length:36},(_,j)=>relief(i,j-90)))
 function lipZ(x,y){
  const u=clamp(abs(x),0,43),v=clamp(y+90,0,34),i=u|0,j=v|0
  return mix(mix(heights[i][j],heights[i][j+1],v-j),mix(heights[i+1][j],heights[i+1][j+1],v-j),u-i)
 }
 const lipSteps=52,rows=18
 const tones=[0x894534,0x874232,0x87403a,0x9d4a41,0xaf6250,0x98433f,0x75332e,0x3c181a,
  0x220e12,0x180d10,0x251014,0xb2a085,0xd9c6a8,0x2f1114,0x562327,0x744038,0x73312c,0x8a4433,0x8a4c37]
 const lips=surface(head,skin,'Lou / lips and teeth',lipSteps,rows,(u,v,i,j)=>[0,0,0,tones[j],.65+.34*sin(u*pi)])
 lips.frustumCulled=false
 let lastJaw=-1
 function speak(open,round,wide,smile){
  const a=lips.geometry.attributes.position,half=25.1-4.81*round+3.3*wide+1.8*smile
  for(let i=0;i<=lipSteps;i++){
   const t=i/lipSteps*2-1,x=t*half,u=abs(t),f=pow(max(0,1-t*t),.76)
   const line=-66.2+.93*sin(u*5.12)+3.96*u*u*smile+.48*t
   const m=line+open*f*2.45,l=line-open*f*9.72
   const high=m+f*(6.04+1.88*gauss(u,.29,.187)+1.7*round)
   const low=l-f*(8.51+1.35*round)
   const span=m-l
   const Y=[low-2,low,mix(low,l,.12),mix(low,l,.32),mix(low,l,.47),mix(low,l,.69),mix(low,l,.88),
     l-.31,l,l+.44*span,m-.34*span,m-.316*span,m-.04*span,m,mix(m,high,.19),mix(m,high,.52),mix(m,high,.79),high,high+1.7]
   const depth=[0,.4,1.6,3.4,4.23,4.6,3.26,1.53,.57,.35,.42,.48,.68,2.2,3.55,4.3,2.77,.8,.04]
   for(let j=0;j<=rows;j++){
    const y=Y[j],z=lipZ(x,y)+.31+f*(depth[j]+round*2)
    a.setXYZ(j*(lipSteps+1)+i,x,y,z)
   }
  }
  a.needsUpdate=true;lips.geometry.computeVertexNormals()
  if(open!==lastJaw){
   for(const [i,f] of jaw)facePos.setY(i,rest[3*i+1]-open*f*7.9)
   facePos.needsUpdate=true
   lastJaw=open
  }
 }
 // A low fade behind the ears and tightly wound, asymmetric curls.
 function cap(u,v,thick=0){
  const a=tau*(u-.5),c=cos(a),base=56-15*sin(a)**2-111*smooth(c,.61,-.79)+4*sin(3*a)
  const y=mix(base,114,sin(v*pi*.5)),w=profile(y,1)
  const x=(w+thick)*sin(a),z=mix(profile(y,3),profile(y,c>=0?2:4),pow(abs(c),c>=0?.696:1))+c*thick
  return [x,y+thick*(.13+.9*v),z]
 }
 surface(head,hair,null,62,20,(u,v)=>[...cap(u,v,2.4),0x211a19,.71+.31*rand()],false,true)
 const curl=own(new T.IcosahedronGeometry(1,0))
 for(let j=0;j<15;j++){
  const n=Math.round(54*cos(j/15*pi*.5)+4)
  for(let k=0;k<n;k++){
   const u=(k+rand()*.7)/n,v=(j+rand()*.7)/15
   const [x,y,z]=cap(u,v,5+rand()*6+5*v)
   const radius=(5.8+rand()*4.3)*(.64+.5*smooth(y,21,74))
   const silver=rand()<.119+.47*gauss(y,37,22)*smooth(abs(x),47,72)
   const tint=silver?hue(0x332d31,0x746f69,rand()*.44):hue(0x171519,0x39231d,rand()*.73)
   insert(head,hair,tint,curl,x,y,z,radius,radius*1.13,radius,[rand(),rand(),rand()])
   if(rand()<.69){
    const points=[]
    for(let k=0;k<=8;k++){
     const b=k*.731,dx=radius*.62*cos(b),dy=radius*.64*sin(b)
     const a=tau*(u-.5),s=radius*.8
     points.push([x+cos(a)*dx+sin(a)*s,y+dy+v*3,z-sin(a)*dx+cos(a)*s])
    }
    pipe(head,hair,silver?0x99938c:hue(tint,0x735b47,.129),points,silver?.68:1.11,8,4)
   }
  }
 }
 // The luminous stitch on the patched name tape is the old flight
 // division's twin chevron. All garment sections are continuous sweeps.
 function loft(p,m,c,rows,n=30,noise=0){
  surface(p,m,null,n,rows.length-1,(u,v,i,j)=>{
   const t=(u-.5)*tau,[y,w,d,z=0,gain=1,x=0]=rows[j]
   const r=1+noise*(.44*cos(t*7+v*4)+.37*sin(t*11-3*v)+rand()*.18)
   return [x+w*sin(t)*r,y,z+d*cos(t)*r,c,gain*(.965+.064*rand())]
  },false,true)
 }
 function sweep(p,m,c,rows,count=20,crinkle=.025){
  const old=new V(1,0,0)
  const frames=rows.map((point,j)=>{
   const t=new V().fromArray(rows[min(rows.length-1,j+1)]).sub(new V().fromArray(rows[max(0,j-1)])).normalize()
   const z=new V().crossVectors(old,t).normalize(),x=old.crossVectors(t,z).normalize().clone()
   return [x,z]
  })
  surface(p,m,null,count,rows.length-1,(u,v,i,j)=>{
   const t=(u-.5)*tau,[x,y,z,w,d=w,gain=1]=rows[j],f=frames[j]
   const r=1+crinkle*(.45*cos(t*6+v*5)+.49*sin(t*11-v*4)+rand()*.32)
   const l=sin(t)*w*r,h=cos(t)*d*r
   return [x+l*f[0].x+h*f[1].x,y+l*f[0].y+h*f[1].y,z+l*f[0].z+h*f[1].z,c,gain*(.956+rand()*.089)]
  },false,true)
 }
 loft(trunk,skin,0x7f452d,[[403,68,62,32],[475,63,60,37],[522,54,50,45],[585,50,52,52],[641,58,63,58]])
 loft(trunk,twill,coal,[[380,74,75,35],[489,84,79,31],[510,80,68,35],[522,73,65,36],[526,56,56,36]],34,.045)
 loft(trunk,twill,br,[
  [-48,132,89,0,.58],[-24,175,121,0,.77],[-11,183,129,1,.9],[3,178,127,5,.74],
  [16,187,139,4],[28,180,129,3,.76],[52,174,131,6],[79,172,127,6],[91,168,120,8,.81],
  [107,171,125,8],[130,164,115,8,.74],[146,162,124,9],[182,155,119,9,.88],
  [238,156,118,7],[273,162,124,8],[314,169,130,13],[356,173,133,13],[386,177,126,16],
  [413,184,120,15],[433,198,110,15],[457,197,93,16],[473,181,80,16],
  [488,148,70,22],[500,103,67,23],[506,69,57,27,.71]],44,.034)
 loft(trunk,leather,shadow,[[-22,184,131],[8,188,138],[15,180,135]],36)
 loft(trunk,twill,fold,[[437,125,105,21],[474,125,99,22],[504,113,91,22],[548,103,84,19],[550,97,76,18,.85]],40,.051)
 loft(trunk,twill,lining,[[530,98,77,22],[547,101,82,22],[552,99,79,22],[551,88,68,24],[520,70,60,28],[517,40,42,31]],36)
 const front=[[0,5,141],[0,54,144],[0,99,136],[0,133,132],[0,185,136],[0,241,136],[0,294,145],[0,350,155],[0,383,153],[0,410,145],[0,444,139],[0,468,134],[0,499,120],[0,539,110]]
 pipe(trunk,twill,shadow,front,9,34)
 for(const s of sides){
  pipe(trunk,leather,fold,front.map(([x,y,z])=>[s*13,y,z]),5.6,35)
  pipe(trunk,metal,steel,front.map(([x,y,z])=>[s*2,y,z+8]),1.6,34)
  pipe(trunk,twill,edge,[[s*169,473,58],[s*143,458,97],[s*103,418,129],[s*83,391,136]],1.74,15)
  pipe(trunk,twill,shadow,[[s*151,460,71],[s*129,409,105],[s*125,349,112],[s*142,294,83],[s*142,218,73],[s*145,114,81]],1.7,15)
  pipe(trunk,twill,fold,[[s*141,180,86],[s*107,143,120],[s*65,119,136]],6.2)
  pipe(trunk,metal,steel,[[s*139,183,90],[s*105,147,124],[s*65,123,139]],1.62)
  const angle=s*.42
  box(trunk,leather,fold,s*77,318,135,91,81,10,[0,angle,0])
  box(trunk,twill,0xb47225,s*77,318,139,85,76,10,[0,angle,0])
  box(trunk,twill,0xe29a3b,s*77,349,142,91,28,11,[0,angle,0])
  disc(trunk,metal,zip,s*76,343,150,5,4,[pi*.5,0,0])
  box(trunk,twill,lining,s*82,393,139,98,29,10,[0,angle,0])
  for(let i=0;i<12;i++){
   const u=(i-5.5)*7
   box(trunk,twill,steel,s*(82+u*.915),404,145-u*.41,4,.94,.76,[0,angle,0])
  }
 }
 const zipper=new T.CatmullRomCurve3(front.map(x=>new V(...x)))
 for(let i=0;i<55;i++){
  const point=zipper.getPointAt((i+.5)/55)
  box(trunk,metal,0xceb48b,0,point.y,point.z+8,9,2.2,2.4)
 }
 box(trunk,metal,zip,0,428,153,16,20,7)
 box(trunk,metal,cold,1,411,162,8,24,4,[-.32,0,-.09])
 const alphabet={M:[17,27,21,17,17],E:[31,16,30,16,31],R:[30,17,30,20,18],C:[15,16,16,16,15]}
 for(let i=0;i<6;i++){
  const rows=alphabet['MERCER'[i]]
  for(let j=0;j<5;j++)for(let k=0;k<5;k++)if(rows[j]&(16>>k)){
   const x=(i*6+k-17)*2.34
   box(trunk,twill,0xffebb5,82+x*.914,393+(2-j)*2.63,145.65-x*.408,2.29,2.55,1.1,[0,.42,0])
  }
 }
 for(const s of sides)for(let j=0;j<3;j++){
  pipe(trunk,metal,zip,[[-82,387+j*4,146],[-82+s*15,391+j*4,146+s*6],[-82+s*31,395+j*4,146+s*13]],1.35,4)
 }
 for(let j=0;j<67;j++){
  const side=rand()>.5?1:-1,y=rand()*390+25,x=side*(165+rand()*14)
  dot(trunk,twill,j%2?0x916035:0xc5924c,x,y,rand()*22,1.1,rand()*3+.8,.99)
 }
 // Flight trousers, stitched knee guards and staggered boots.
 bulb(rig,twill,fly,0,542,-13,183,84,138)
 for(const s of sides){
  const X=s*129,K=s*158,Z=s>0?463:353
  sweep(rig,twill,fly,[
   [s*74,555,-87,83,70,.73],[s*86,553,-14,95,82],[s*101,552,83,98,88],
   [s*112,546,185,94,83],[X,530,277,85,78],[X+s*9,521,333,83,75],
   [K,507,386,80,71],[K,489,417,82,74],[K,448,428,76,73],
   [K,411,420,72,71],[K,373,416,73,69],[K,354,415,69,68,.72],
   [K+s*2,334,413,70,71],[K+s*6,290,mix(411,Z,.31),67,65],
   [K+s*6,242,mix(411,Z,.65),59,62],[K,217,Z,58,56]],26,.062)
  bulb(rig,leather,0x292e30,K,471,473,67,70,35,[-.265,0,0])
  for(let j=-1;j<=1;j++)pipe(rig,twill,0x46505b,[[K-38,478+j*14,501],[K,483+j*14,506],[K+38,480+j*14,501]],1.9)
  const boot=group(rig,s>0?'Port boot':'Starboard boot',K,0,Z)
  boot.rotation.y=s*.143
  loft(boot,leather,0x302929,[[41,64,73,-2],[90,61,75,-5],[125,60,68,-4],[149,61,61,2],
   [183,63,62,6],[193,59,59,6,.67],[211,62,61,5],[233,65,64,4],[245,64,61,6]],22,.041)
  loft(boot,leather,coal,[[3,62,136,59],[12,68,138,59],[28,69,138,59],[32,69,137,59]],26)
  loft(boot,leather,leatherC,[[31,68,134,59],[41,68,134,59],[62,66,133,59],[76,64,124,51],[91,61,98,36],[123,58,78,15],[138,41,53,0]],26,.019)
  for(let j=0;j<5;j++)pipe(boot,twill,0x71635a,[[-24,96+j*16,123-j*12],[0,103+j*16,122-j*12],[26,100+j*16,114-j*12]],2.7,7)
  for(let j=0;j<3;j++)box(boot,leather,coal,0,11,91+j*39,121-j*16,12,19)
  box(boot,metal,steel,58*s,193,23,11,19,33)
 }
 const hands=[]
 for(const s of sides){
  const left=s===1
  const cuff=group(rig,left?'Left sleeve / rolled':'Right sleeve')
  const elbow=group(rig,left?'Left elbow':'Right elbow',224*s,748,110)
  const arm=group(elbow,'Forearm',-224*s,-748,-110)
  // Shoulder and elbow. The underside of each cuff is darker.
  const upper=[[s*154,1050,13,29,30],[s*183,1030,21,54,58],[s*199,990,34,71,77],
   [s*208,950,45,68,76],[s*211,938,47,71,79],[s*214,926,48,66,72,.84],
   [s*217,895,57,63,72],[s*221,857,70,61,66],[s*225,829,77,63,66],
   [s*224,818,82,60,66,.77],[s*226,798,87,63,69],[s*226,774,94,61,65],
   [s*226,755,114,65,66],[s*223,733,137,64,66],[s*218,720,162,63,67]]
  const lower=[[s*215,714,184,63,65,.79],[s*208,703,212,62,62],
   [s*198,693,238,59,59],[s*189,687,254,58,57,.77],[s*185,683,273,57,56],
   [s*178,678,303,53,54],[s*164,669,326,52,52],[s*154,662,345,46,48]]
  sweep(cuff,twill,br,upper.slice(0,-1),23,.056)
  bulb(cuff,twill,br,s*223,744,127,63,61,61)
  if(!left)sweep(arm,twill,br,upper.slice(-3).concat(lower),23,.056)
  bulb(cuff,twill,br,s*173,998,13,65,54,61)
  pipe(cuff,leather,fold,[[s*203,1026,63],[s*219,967,112],[s*231,932,120],[s*235,809,147],[s*234,785,153]],2.15)
  box(cuff,twill,lining,s*232,899,121,49,70,9,[-.18,.25*s,.11*s])
  for(let j=-1;j<=1;j++)box(cuff,twill,j?edge:0xda7430,s*234,900+13*j,127-j*2.2,37,7,3,[-.18,.25*s,.11*s])
  if(left){
   sweep(arm,skin,body,[[220,718,154,46,46],[212,710,188,50,49],[202,694,229,48,45],[181,681,279,39,36],
    [164,669,332,34,31],[147,652,379,31,27]],22,.012)
   sweep(arm,twill,fold,[[218,722,150,65,66],[218,719,170,71,68],[214,712,189,72,68],
    [208,705,206,65,65,.71],[207,701,211,47,45,.52]],26,.082)
   sweep(arm,twill,edge,[[218,720,166,76,74],[216,717,175,77,74],[215,714,179,76,74]],24,.032)
   const watch=group(arm,'Watch',161,666,330)
   watch.rotation.set(.234,-.31,.149)
   sweep(watch,leather,coal,[[0,0,-13,35,32],[0,0,-12,38,35],[0,0,12,38,35],[0,0,13,35,32]],22,.01)
   disc(watch,metal,steel,0,34,0,22.3,9)
   disc(watch,leather,coal,0,39,0,18.5,2)
   for(let i=0;i<12;i++){
    const y=i*pi/6
    box(watch,bright,i%3?0xafb5a2:0xf3b64e,15*sin(y),40.3,15*cos(y),1,.6,i%3?1.6:3.8,[0,y,0])
   }
   pipe(watch,bright,0xf8e4b5,[[7,41,1],[0,41,0],[-10,41,-6]],.88,5)
   disc(watch,metal,zip,22,34,0,3.4,4,[0,0,pi/2])
  }else{
   sweep(arm,twill,shadow,[[-163,667,320,53,51],[-156,663,342,52,51],[-149,657,359,45,46],[-146,655,363,31,29]],24,.046)
   sweep(arm,leather,fold,[[-157,663,338,55,53],[-153,661,350,52,51]],24)
   disc(arm,metal,zip,-154,713,351,6,3)
  }
  const palm=group(arm,left?'Left hand':'Right hand',s*144,650,left?364:352)
  hands.push({s,cuff,palm,elbow})
  const rows=[[0,8,-22,28,25],[0,2,1,32,25],[0,-4,39,39,22],
   [0,-11,63,39,19],[0,-16,78,35,13],[0,-17,83,29,9]]
  sweep(palm,skin,body,rows,24,.017)
  bulb(palm,skin,body,-s*27,-13,37,19,21,32,[.32,-s*.44,0])
  const thumb=[[-27*s,-7,31],[-42*s,-22,48],[-51*s,-38,68],[-59*s,-47,89]]
  pipe(palm,skin,body,thumb,11.7,14,9)
  dot(palm,skin,body,...thumb[3],11.8,11.3,11.3)
  dot(palm,skin,0xc58765,-s*63,-40,89,7.4,3.2,8.7,[.39,-.42*s,.38*s])
  for(let j=0;j<4;j++){
   const u=(j-1.5)*s,X=u*18.2,length=[68,75,69,53][j],z=69-(j===3?8:0)
   const Y=-15-(j===3?5:0),fall=left?47:40
   const finger=group(palm,'Digit '+(j+1),X,Y,z)
   const r=[9.3,9.6,9.2,8.1][j]
   const q=[[0,0,-6],[1.2*u,-6,15],[2.3*u,-14,length*.54],[3.7*u,-.65*fall,length*.86],[4*u,-fall,length]]
   pipe(finger,skin,body,q,r,13,9)
   dot(finger,skin,body,0,0,0,r+1,r+2,r+1)
   dot(finger,skin,body,...q[4],r,r,r)
   dot(finger,skin,0xc38b72,4*u,-fall+6,length+6,r*.678,1.84,7.14,[.978,0,0])
   pipe(palm,skin,0x87513a,[[X*.4,21,7],[X*.84,17,42],[X,5,66]],1.48,8,5)
   if(left&&j===2)pipe(finger,metal,zip,[[0,2,9],[8,3,10],[11,-5,11],[4,-14,9],[-6,-9,9],[-6,-1,7],[0,2,9]],1.56,12)
  }
 }
 weld()
 // Brow, smile, tension, roll and forward lean. The same performer can
 // listen silently, speak to an envelope or run on procedural syllables.
 const moods={
  dry:[.13,.16,.06,-.018,-.003],plain:[-.08,.045,.025,0,.003],
  curious:[.78,.24,-.13,-.054,.036],quiet:[.22,.085,.16,.019,.012],
  wry:[.45,.72,.093,.043,.018],warm:[.27,.63,.085,.017,.02],
  neutral:[0,.02,0,0,0],work:[-.24,.03,.08,0,.004],guarded:[-.32,-.19,.17,-.038,.01],
  tender:[.4,.52,.07,.064,.031],hurt:[.57,-.43,.17,.047,.039],
  relief:[.42,.84,.15,-.042,-.012],angry:[-.91,-.35,.3,-.052,.054],
  tired:[-.19,-.22,.24,.032,.043],alert:[.92,-.08,-.16,-.019,.046],
  amused:[.64,.93,.21,-.071,.009],worried:[.63,-.37,.09,.028,.039]
 }
 const aliases={warm:'tender',soft:'tender',sad:'hurt',wary:'guarded',fear:'worried',focus:'work',
  calm:'neutral',smile:'amused',happy:'relief',relieved:'relief',quiet:'tired',sharp:'angry',wry:'amused',tense:'guarded'}
 const glances={front:[0,.08],left:[-.84,.07],right:[.84,.025],down:[.09,-.89],watch:[.34,-1],
  window:[-.92,.19],clock:[.94,-.85],up:[.12,.73],hands:[-.21,-.88],away:[-.74,-.32]}
 const local=new V(),inverse=new T.Quaternion()
 const eyes=(target=new V())=>eyePoint.getWorldPosition(target)
 let prev=-1,disposed=false
 const f={}
 function update(timeSeconds,{speaking=false,emotion='neutral',gaze=null,mouth=null,tap=0,sleep=0}={}){
  if(disposed)return
  const t=Number.isFinite(timeSeconds)?timeSeconds:0
  const dt=t-prev
  const ease=(k,v,s,immediate=false)=>f[k]=immediate||prev<0||dt>.63||dt<0||!(k in f)?v:mix(f[k],v,1-exp(-dt*s))
  const doze=clamp(emotion==='sleep'?1:sleep),touch=clamp(tap)
  const voice=speaking&&!doze?1:0
  const mode=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  const gesture=sin(3.91*t+.4)*.51+sin(2.32*t)*.33+sin(5.6*t)*.16
  const phrase=voice*(.5+.5*sin(t*3.623))
  const amount=typeof mouth==='number'?mouth:mouth?.open??(mouth?.x??max(0,.14+.43*sin(t*13.91)+.35*sin(t*22.39)+.15*cos(t*36.5)))
  const o=ease('open',clamp(amount*(1-(mouth?.close??0)))*voice,26,!voice||mouth!=null)
  const round=clamp(mouth?.round??(.29+.24*sin(9*t)))*voice
  const wide=clamp(mouth?.wide??(.17+.16*sin(t*7.51)))*voice
  const smile=ease('smile',mode[1]+phrase*.08,9),lean=ease('lean',mode[4]+phrase*.009,4.5)
  const brow=ease('brow',mode[0]+phrase*.245,10)
  const tension=ease('tight',mode[2],10)
  const roll=ease('roll',mode[3]+voice*.026*gesture,4)
  const breath=sin(t*1.72)+sin(t*.789)*.3
  let gx=0,gy=.07
  if(gaze?.isVector3||gaze?.z!=null||gaze?.length===3&&typeof gaze!=='string'){
   if(Array.isArray(gaze))local.fromArray(gaze)
   else local.copy(gaze)
   root.worldToLocal(local)
   gx=clamp(Math.atan2(local.x,local.z-.15)/.81,-1,1)
   gy=clamp(Math.atan2(local.y-1.224,Math.hypot(local.x,local.z-.15))/.54,-1,1)
  }else if(gaze!=null){
   const pick=glances[gaze]||gaze
   gx=clamp(pick.x??(typeof pick==='string'?0:pick[0]??0),-1,1)
   gy=clamp(pick.y??(typeof pick==='string'?0:pick[1]??0),-1,1)
  }else if(!voice){
   gx=.35*sin(t*.75)+.24*sin(t*.33)
   gy=-.098+.144*cos(.49*t)+.086*sin(.71*t)
  }
  const h=ease('head',gx,5)*(1-doze),v=ease('pitch',gy,6)*(1-doze)
  const saccade=.085*Math.tanh(3.7*sin(t*1.79)+1.4*cos(t*4.5))
  const glance=ease('look',gx,21)+saccade,vertical=ease('vertical',gy,22)+sin(t*3.1)*.055
  trunk.position.y=538+2.75*breath
  trunk.rotation.set(.007+lean+.007*breath+.068*doze,.112*h,.009*gesture+.009*roll+.152*doze)
  head.rotation.set(.23*doze-.335*v-lean*.47+.037*gesture*voice+.017*o+.015*sin(.8*t),h*.408+.018*sin(1.48*t),roll+.011*sin(.77*t)+.27*doze,'YXZ')
  const beat=t%7.21
  const blink=max(gauss(beat,2.21,.068),gauss(beat,5.923,.074),gauss(beat,6.26,.048)*.61)
  for(let i=0;i<2;i++){
   const s=sides[i],eye=eyesData[i]
   const lift=brow*(s===1?1.26:.96)+.24*s*gesture
   eye.brow.position.y=17+3.17*lift
   eye.brow.rotation.z=s*(-.095*brow+.018*gesture)
   const aperture=clamp((1-tension-max(0,-v)*.16)*(1-max(blink,doze)),.001,1.2)
   eye.drive(aperture,glance,vertical)
   const {palm,cuff,elbow}=hands[i]
   const check=gaze==='watch'&&s===1
   const liftHand=ease('wrist'+i,check?1:0,6)
   const shift=s===-1?phrase*(.4+.6*gesture):0
   cuff.position.y=breath*1.7+liftHand*4
   const reach=s===1?touch:doze
   elbow.rotation.set(s>0?.65*reach-.14*sin(reach*pi):-1.673*reach,s>0?1.75*reach:0,0,'YXZ')
   palm.position.y=642+shift*9+liftHand*15+8*reach
   palm.rotation.set(mix(.287-.177*shift-.43*liftHand,s>0?-.16:-1.974,reach),
    mix(-s*(.22+.047*gesture),s>0?1.38:.045,reach),mix(s*(.115+.046*gesture-.31*liftHand),s>0?0:.12,reach),'YXZ')
   palm.quaternion.premultiply(inverse.copy(elbow.quaternion).invert())
  }
  speak(o,round,wide,smile)
  prev=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const a of owned)a.dispose()
  owned.clear();root.clear()
 }
 update(0)
 prev=-1
 return {root,eyes,eyePoint,update,dispose}
}
export {makeLou47}
