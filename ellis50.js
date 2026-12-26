// Ellis Ward, maintenance pontoon. Standing, in metres, +Z forward.
// Batching, lid mechanics and jaw drive share the June Bell rig conventions.
// All measuring points, cloth, grooming and playback hardware are local here.
function makeEllis50(T){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=391170
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x62372b,mahogany=0x321b1a,high=0x784531,thread=0xd9c999,
  slate=0x3c5361,ink=0x111922,ocean=0x172d43,mango=0xf3a026,brass=0xe9b261
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'Ellis Ward'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'Ellis / torso',0,1110),head=node(chest,'Ellis / head',0,555,46)
 const eyePoint=node(head,'Ellis / sightline',0,0,91)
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
 function spindle(p,m,c,rings,pleat=.0,n=32){
  sheet(p,m,n,rings.length-1,(u,v,i,j)=>{
   const [y,width,depth,z=0,x=0,tone=1]=rings[j]
   const a=tau*(u-.5),r=1+pleat*(.72*cos(9*a+v)+.31*sin(13*a-1.78*v))
   return [x+r*width*sin(a),y,z+depth*r*cos(a),c,tone*(.96+.08*random())]
  })
 }
 // Neutral head. Cross sections run from the underside of the chin to
 // the crown. Relief in the same coordinate frame anchors lids and lips.
 const sections=[[-122,6,50,37,30],[-118,26,81,21,0],[-110,42,95,8,-23],
  [-98,58,94,4,-40],[-81,68,93,1,-58],[-61,69,91,2,-75],[-41,70,90,0,-86],
  [-26,76,89,0,-91],[-8,78,84,-3,-99],[7,78,86,-3,-105],[18,75,91,-2,-108],
  [35,74,88,-4,-108],[56,76,84,-6,-99],[78,72,72,-9,-88],[94,57,52,-11,-72],
  [109,36,24,-18,-54],[116,1,-18,-20,-21]]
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
  return base+6.4*bell(a,47,20)*bell(y,-23,14)-8.7*bell(a,33,18)*bell(y,-1,12)-3.5*bell(a,49,13)*bell(y,-49,17)
   +6.1*bell(a,30,22)*bell(y,14,8)+2.31*bell(a,34,17)*bell(y,-10.6,4.2)
   +13.4*bell(x,-1,11.4)*bell(y,-20,27)+20.4*bell(x,1.5,14.7)*bell(y,-36,10.7)
   +13.3*bell(a,16,7.9)*bell(y,-40,6.6)-2.9*bell(a,14,6)*bell(y,-44.5,2)
   -1.43*bell(a,1,3.7)*bell(y,-52,7)-1.9*bell(a,fold,2.5)*bell(y,-53,15)
   +3.1*bell(a,12,21)*bell(y,-65,13)-2.7*bell(y,-82,5.5)*bell(x,0,22)
   +5.1*bell(y,-101,13)*bell(x,2,23)-1.2*bell(x,.5,3)*bell(y,-106,9)
 }
 const face=sheet(head,skin,132,120,(u,v)=>{
  const a=(u-.5)*tau,y=-122+238*v,c=cos(a),x=sin(a)*cross(y,1),s=abs(x)
  if(c<0)return [x,y,mix(cross(y,3),cross(y,4),-c),brown,.89]
  const blush=bell(s,41,24)*bell(y,-30,17),under=bell(s,31,18)*bell(y,-5,11),
   temple=bell(s,61,19)*bell(y,25,28),chin=bell(y,-97,13)*bell(s,0,23)
  const fold=bell(s,21-.405*(y+38)-.006*(y+42)**2,2.35)*bell(y,-55,14)
  const shade=1-.31*under-.16*fold-.16*temple-.27*bell(s,13,12)*bell(y,-45,3.7)
   -.18*bell(y,-83,4)*bell(s,0,20)-.43*ramp(-y,103,122)
  const beard=ramp(-y,44+16*bell(s,40,24)-24*ramp(s,53,68),73-16*ramp(s,50,68))
  const col=hue(hue(0x532f26,0x8d5137,.28+.43*blush+.15*chin+.26*bell(s,0,24)),0x29252a,.5*beard)
  return [x,y,faceZ(x,y),col,shade*(.92+.16*random())]
 },'Ellis / portrait')
 const fp=face.attributes.position,rest=fp.array.slice(),jaw=[]
 for(let i=0;i<fp.count;i++){
  const y=fp.getY(i),z=fp.getZ(i)
  if(y< -63&&z>0)jaw.push([i,ramp(-y,63,86)*ramp(z,0,72)])
 }
 const stroke=(p,c,pts,r,lift=.12)=>seam(p,skin,c,pts.map(([x,y])=>[x,y,faceZ(x,y)+lift]),r,pts.length,4)
 const trail=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
 for(const s of S){
  bulb(head,skin,brown,77*s,-12,1,11.4,29,15,-.14*s)
  bulb(head,skin,mahogany,81*s,-9,11,5.6,18,5)
  seam(head,skin,high,[[s*75,5,13],[s*82,11,10],[s*86,3,11],[s*84,-16,12],[s*78,-29,10]],2.24,18)
  // The nostril and alar crease follow the tip, avoiding decal shadows.
  stroke(head,0x180e0f,trail(14,t=>[s*(6.9+12*t),-44.8+2.44*sin(PI*t)-.56*t]),1.48,.27)
  stroke(head,mahogany,trail(11,t=>[s*(21.4+1.7*sin(PI*t)),-35.2-10.1*t]),.34)
  for(let n=0;n<3;n++){
   stroke(head,0x512c26,trail(10,t=>[s*(47+12.6*t),-.6+(n-1)*(1.8+t*4.7)-2.25*t]),.235)
   stroke(head,0x552e25,trail(12,t=>[s*(20+30*t),-8-3.15*sin(PI*t)-2.7*n]),.24)
  }
  for(let i=0;i<39;i++){
   const x=s*(17+random()*44),y=-14-random()*24,r=.22+random()**3*.79
   bulb(head,skin,i%3?0x402225:0x3f201e,x,y,faceZ(x,y)+.07,r,.89*r,.235,0,6,3)
  }
 }
 for(let j=0;j<3;j++)stroke(head,0x4e2720,trail(26,t=>[69*(t-.5),29+5.4*j+1.8*sin(PI*t)+.61*sin(14*t+j)]),.18)
 bulb(head,skin,0x3c201e,-55,-31,faceZ(-55,-31),1.36,1.09,.83)
 // Iris fibres and two glints on an actual curved corneal strip. The
 // moving lids meet at the lash line, while the gaze stays independent.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xece0cc,0x946c61,(r/19)**1.7)
  if(r<6.17)c=hue(0x1c1315,0x9c673d,(.53+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<2.9)c=0x100d10
  if(hypot(x+1.75,y-1.27)<1.1||hypot(x-2.74,y+.59)<.53)c=0xfff6e2
  pixels.set([c>>16,(c>>8)&255,c&255,255],i*4)
 }
 eyeMat.map=keep(new T.DataTexture(pixels,W,H));eyeMat.map.colorSpace=T.SRGBColorSpace
 eyeMat.map.minFilter=eyeMat.map.magFilter=T.LinearFilter;eyeMat.map.needsUpdate=true
 // Carry a trace of the illuminated quay into the sockets, modulated
 // by the iris artwork so the pupil remains black even in silhouette.
 eyeMat.emissiveMap=eyeMat.map;eyeMat.emissive.setHex(0xfff4e7);eyeMat.emissiveIntensity=.115
 const refresh=g=>{g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 const eyesRig=S.map(s=>{
  const brow=node(head,'Brow '+s,s*32,15)
  const hair=trail(24,t=>{
   const x=s*(10.8+47*t),y=14.13+3.35*sin(t*2.92)-2.36*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x392722,hair.slice(1,21),2.65,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*2.56-1.29
   seam(brow,wool,i%7?0x21191a:0x837d73,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'Ellis / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x190e10,0x221819,0x482625,0x683c31,0x4c2822,0x83503c,0x7a473b]
  const lower=[0x552e29,0x8e5846,0xa36e58,0x774635,0x57302a,0x805045,0x744537]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(32.73+t*15.4)*s,y=.91*t-.38,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+3.57*raise;brow.rotation.z=-s*.125*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+7.02*open+.73*v),bot=y+a*(-2.15-2.07*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+.75+a*(3.68-1.19*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*32.43-4.25*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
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
 // Two lip rolls enclose the gum line and an oral cavity. The jaw follows
 // the lower lip rather than scaling the head or the entire mouth.
 const lipColors=[brown,0x532d26,0x633227,0x754032,0x995b4a,0x844334,0x5e302b,
  0x291414,0x170c11,0x25101b,0x170c11,0x967e67,0xd9cbb1,0x38181d,0x41201c,
  0x512722,0x66322c,0x5a2c24,0x592e28,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'Ellis / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(28.7+wide*3.16-6.47*round+smile*1.98)
   const r=pow(max(0,1-t*t),.74),line=-67.4+smile*5.98*u*u+1.13*sin(u*u*4.72)+.53*t
   const a=line+2.6*open*r,b=line-10.4*open*r,hi=a+r*(6.35+bell(u,.24,.15)*2.04+round),lo=b-r*(7.92+round)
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
   for(const [i,w] of jaw)fp.setY(i,rest[i*3+1]-w*open*7.2)
   fp.needsUpdate=true;stubble(open)
  }
 }
 // Short hair and beard. The silver along the chin moves with the jaw.
 const fuzz=make(head,wool,'Ellis / pepper stubble'),rootWeights=[]
 for(let j=0;j<5400;j++){
  const y=-117+random()*110,x=(random()-.5)*150,s=abs(x)
  const moustache=y> -59&&y< -49&&s>2&&s<27
  if(!moustache&&(y> -57-10*bell(s,25,18)+55*ramp(s,52,71)||s<34&&y> -88))continue
  if(s>cross(y,1)-1.7)continue
  const z=faceZ(x,y)+.18,d=(random()-.5)*.59-.41*Math.sign(x),h=.99+2*random()
  const r=.17+.37*random(),k=fuzz.X.length/3
  const c=random()<(moustache?.2:.31+.18*ramp(-y,81,113))?hue(0x463f3c,0xb1aca5,random()*.63):0x1e1819
  emit(fuzz,x-r,y,z,c);emit(fuzz,x+d,y-h,z+.79,c);emit(fuzz,x+r,y,z,c)
  fuzz.I.push(k,k+1,k+2)
  rootWeights.push(ramp(-y,63,86)*ramp(z,0,72))
 }
 const hairs=finish(fuzz).attributes.position
 let lastJaw=-1
 function stubble(open){
  if(open===lastJaw)return
  lastJaw=open
  for(let i=0;i<hairs.count;i++)hairs.setY(i,fuzz.X[i*3+1]-7.2*open*rootWeights[(i/3)|0])
  hairs.needsUpdate=true
 }
 function scalp(a,v,d){
  const s=sin(a),c=cos(a)
  const edge=67+6*sin(5*a)-24*bell(abs(s),.79,.31)-102*ramp(c,.54,-.48)
  const y=mix(edge,116,v),x=cross(y,1)*s
  const z=c>0?faceZ(x,y):mix(cross(y,3),cross(y,4),-c)
  return [x+d*s,y+v*d,z+c*d]
 }
 sheet(head,wool,84,30,(u,v)=>[...scalp(u*tau,v,1.55),0x4b4644,.62+.67*random()])
 for(let i=0;i<728;i++){
  const a=i*2.39939,v=1-pow(1-(i+random()*.88)/728,1.34)
  const [x,y,z]=scalp(a,v,2.57)
  const grey=random()*.74+.22*ramp(abs(x),42,75)+.18*ramp(y,52,19)
  const c=hue(0x18171a,0xbdb7b2,grey**2*.66),r=3.6+random()*2.81
  bulb(head,wool,c,x,y,z,r,1.19*r,r,a,5,3)
  if(i%5===0){
   const points=trail(7,t=>{
    const dx=sin(7*t)*r*.73,dz=r*.88,dy=r*(.83*cos(7*t)+t*.61)
    return [x+dx*cos(a)+dz*sin(a),y+dy,z-dx*sin(a)+dz*cos(a)]
   })
   seam(head,wool,hue(c,0xb5ae9d,.31),points,.62,7,3)
  }
 }
 // The clear lenses sit close to the brows. Put the faint blue coating
 // at the edge, keeping the moving eyes legible against the quay lights.
 const frames=node(head,'Wire readers')
 const glass=keep(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.034,depthWrite:false}))
 const lens=(x,y)=>93.2-.237*(abs(x)-34)+1.16*bell(y,-6,11)
 const rim=(s,a,v=1)=>{
  const x=s*(34+24.3*cos(a)*v),y=-2.56+(16.28*sin(a)+.92*cos(a))*v
  return [x,y,lens(x,y)]
 }
 for(const s of S){
  const line=trail(58,t=>rim(s,tau*t))
  seam(frames,metal,brass,line,.91,60,7)
  sheet(frames,glass,32,10,(u,v)=>{
   const [x,y,z]=rim(s,tau*u,v)
   return [x,y,z+1.06*(1-v*v),0xa8daeb,.14+.86*v**4]
  },'',s>0)
  seam(frames,metal,0xc3914c,[line[0],[s*66,-.3,85],[s*78,5.1,42],[s*81,9.35,7],[s*81,1,-11]],.91,23)
  seam(frames,wet,ink,[[s*81,8.1,12],[s*81,7.9,-3],[s*80,-6,-16]],1.64,11)
  bulb(frames,metal,brass,...line[0],2.2,2.17,2.09)
  bulb(frames,glass,thread,11*s,-9,93,2.65,5.22,4,-s*.4)
  seam(frames,metal,0xc3914c,[rim(s,PI+.27),[s*12,-6,97],[s*11,-7,94]],.7,6)
 }
 seam(frames,metal,brass,[rim(-1,PI-.56),[-7,7.8,101],[0,8.7,102],[7,7.8,101],rim(1,PI-.56)],1.11,20,7)
 // Shared shaped hard parts for coat toggles, tape transport and soles.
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
 const wax=mat(.424),lining=mat(.65),pink=0xb47771
 spindle(chest,skin,brown,[[319,72,70,6],[383,56,60,18],[429,54,62,18],[497,59,59,19]],.008)
 // Coarse cotton work shirt, salt-bleached at the seams.
 const shirts=[[-231,176,128],[-139,186,138],[-87,178,133],[-58,180,132],
  [-22,173,136],[26,181,142],[78,178,139],[153,186,134],[227,199,139],[284,212,128],
  [331,209,101],[358,138,78],[373,84,66],[382,72,63],[385,59,52]]
 spindle(chest,linen,pink,shirts,.022,56)
 const placket=shirts.slice(2,-2).map(([y,w,d])=>[0,y,d+4])
 seam(chest,linen,0xc98b81,placket,5.22,26,7)
 for(const i of [0,2,3,4,5,6,7]){
  const [x,y,z]=placket[i]
  bulb(chest,wet,thread,x,y,z+5,5,5,2.3)
  for(const a of S)bulb(chest,linen,0x673737,a*1.47,y,z+7,1,1,.8,0,5,3)
 }
 // Unzipped oilskin wraps around the back. Face of each storm flap,
 // marigold facing, hem seams and pocket flaps lie on the same pattern.
 const pattern=[[-408,225,174,133],[-389,221,172,124],[-323,217,173,113],
  [-232,209,168,83],[-93,205,151,55],[0,208,153,60],[91,207,157,62],[182,217,159,70],
  [273,229,149,102],[311,228,139,124],[340,196,125,109],[368,133,98,70],[382,103,91,63]]
 function jacket(s,u,v,d=0){
  const f=v*(pattern.length-1),a=min(pattern.length-2,f|0)
  const [y,w,l,gap]=pattern[a].map((q,i)=>mix(q,pattern[a+1][i],f-a))
  const x0=gap+s*(5+9*sin(v*4))
  const angle=mix(Math.asin(x0/w),PI,u)
  const ridge=3*sin(angle*19+s*v*9)+5*sin(7*angle+v*4)-2*cos(v*31+s*angle)
  const delta=d+ridge+21*bell(u,.025,.1)*ramp(v,.53,.81)
  return [s*(w+delta)*sin(angle),y-7*s*cos(angle)*(1-v),cos(angle)*(l+delta)+3]
 }
 for(const s of S){
  sheet(chest,wax,42,45,(u,v,i,j)=>[...jacket(s,u,v),j===1||j===41?slate:ocean,
   (.78+.23*random()+.075*sin(v*58+u*17))*(.76+.29*ramp(v,0,.45))],'',s<0)
  sheet(chest,lining,18,22,(u,v)=>[...jacket(s,u,v,-3),0xb86519,.76+.24*random()],'',s>0)
  sheet(chest,lining,6,45,(u,v,i)=>{
   const a=jacket(s,.031*u,v,5),tab=23+31*bell(v,.723,.148)
   a[0]-=s*tab*(1-u)
   a[2]+=9*(1-u)+10*sin(u*PI)
   return [...a,i===0?thread:i===1?0xc4751c:mango,.83+.18*random()]
  },'',s<0)
  for(const u of [.026,.174,.875])seam(chest,linen,u===.026?ink:slate,trail(42,v=>jacket(s,u,v,4)),u===.026?2.6:1.36,54)
  for(let i=0;i<9;i++){
   const [x,y,z]=jacket(s,.049,.095+i*.098,6)
   bulb(chest,metal,i===5?brass:0xb39a65,x,y,z,5,5,2.83)
  }
  sheet(chest,wax,14,4,(u,v,i,j)=>{
   const a=.061+u*.168,b=.346+v*.058-.043*u
   return [...jacket(s,a,b,8+7*v),j===0?slate:0x253e53]
  },'',s<0)
  seam(chest,linen,ink,trail(15,u=>jacket(s,.061+u*.168,.4-.043*u,15)),3.25)
  seam(chest,linen,0xd19686,[[s*11,270,142],[s*67,309,130],[s*47,372,76],[s*48,379,13]],11.28,19)
  // Lined collar standing off the neck.
  sheet(chest,lining,19,10,(u,v,i,j)=>{
   const t=.46+u*2.68,r=91+34*v
   return [s*sin(t)*r,319+v*(86+24*u),cos(t)*(121-26*v),j>8?ocean:mango,.84+.1*cos(u*19)]
  },'',s<0)
  // Raglan storm yoke. The hem crosses the upper chest and rolls back
  // under the sleeve, leaving the arm free to lift the recorder.
  function yoke(u,v,raise=0){
   const a=mix(-1.69,1.72,v),arch=cos(a),fall=1-arch
   const fold=sin(19*u+2*a+s)*2.7+sin(34*u-5*a+s)*1.56
   const roll=3.2*bell(v,.042,.031)+2.1*bell(v,.964,.039)-4*bell(u,.62,.04)
   const x=96+187*u+(31-46*u)*fall
   const crest=390-31*u-49*u**8+fold
   const depth=146-59*u-17*u**7
   const y=crest-(92+19*u-54*u**7)*fall+(roll+raise)*arch
   return [s*x,y,8-(depth+fold+roll+raise)*sin(a)]
  }
  sheet(chest,wax,30,21,(u,v,i,j)=>[...yoke(u,v),j===0||j===21?ink:0x213b50,
   .82+.11*sin(21*u+10*v)+.045*cos(i*2.1+j*.9)+.11*cos(v*4)],'',s<0)
  // Turned hem, double needle stitch and a sewn-down shoulder strap.
  seam(chest,linen,slate,trail(26,u=>yoke(u,.024,1)),1.64,26)
  seam(chest,linen,0x466172,trail(18,v=>yoke(.606,v,1.3)),1.46,23)
  seam(chest,linen,ink,trail(18,v=>yoke(.64,v,1.4)),1.89,23)
  sheet(chest,wax,16,6,(u,v,i,j)=>{
   const t=.157+.62*u+.035*abs(v-.5)*(1-u)
   return [...yoke(t,.311+.152*v,4.6+1.3*sin(u*PI)),j===0||j===6?slate:0x2e495b]
  },'',s<0)
  bulb(chest,metal,0xad9058,...yoke(.246,.379,7.2),6.4,2.9,6.4,0,10,6)
 }
 // Frayed grey repair tape covers an old tear across the left front.
 for(const [a,b,skew,shade] of [[.087,.531,.041,0x69797c],[.101,.572,-.03,0x7b8886]]){
  sheet(chest,linen,19,4,(u,v,i,j)=>[...jacket(1,a+.097*u,b+.027*v+u*skew,6+j),
   i%6===0?0x929c9d:shade,.84+.22*random()])
 }
 for(let i=0;i<82;i++){
  const a=.043+random()*.219,v=.39+random()*.42,r=.58+random()*1.14
  bulb(chest,wet,0x667a84,...jacket(i%2?1:-1,a,v,2),r*.73,r*1.4,r,0,5,3)
 }
 // Alternating rubber treads, a green left boot and an older ochre one
 // whose loose top is turned over to show its ribbed canvas lining.
 for(const s of S){
  const advance=s>0?52:-53
  spindle(rig,linen,0x3d4147,[[243,66,72,advance,126*s],[362,76,83,advance,122*s],[436,74,77,advance*.87,110*s],
   [473,82,88,advance*.72+20,112*s],[508,86,85,advance*.69+12,109*s],[548,88,95,advance*.6,106*s],
   [688,92,106,advance*.35,102*s],[816,109,133,advance*.16,91*s],[915,112,126,0,84*s],[994,101,118,0,84*s]],.046)
  const boot=node(rig,s<0?'Rolled boot':'Harbour boot',126*s,0,advance)
  boot.rotation.y=s*.161
  const H=s>0?406:283,c=s>0?0x354740:0x805133
  spindle(boot,wet,c,[[12,72,134,41],[22,73,139,41],[39,74,142,45],[63,69,135,45],
   [85,65,123,40],[99,62,99,23],[121,61,79,3],[139,60,71,-2],[158,64,72,-6],
   [173,67,74,-5],[201,68,80,-5],[H-14,84,95,-2],[H,86,96],[H+4,75,85]],.018)
  spindle(boot,wet,ink,[[5,71,135,41],[14,76,144,41],[28,76,144,41],[35,74,143,41]],.01)
  for(let i=-4;i<=5;i++)solid(boot,wet,ink,0,6,33+i*24,135-abs(i)*9,12,14)
  if(s<0){
   spindle(boot,linen,0xb19667,[[226,81,90],[229,91,100],[267,94,102],[282,91,99],[293,77,85]],.034,38)
   for(let i=0;i<3;i++)spindle(boot,linen,i===2?0x5d4739:0x766045,[[231+i*6,93,102],[234+i*6,93,102]],.013)
  }else spindle(boot,wet,ink,[[378,85,98],[384,87,99],[402,88,98],[409,83,94]],.014)
 }
 // Right hand. The thumb falls on the latch while four fingers wrap
 // the left edge of a pocket recorder. The card and transport are not
 // printed textures: the reels keep turning even in a close tracking shot.
 const right=node(rig,'Recorder hand'),recorder=node(right,'Ellis / microcassette',0,69,3)
 const casing=mat(.59),tan=0xb68c5f,cream=0xedd2a9,rust=0x815435
 const reels=[],plastic=0x302c2b
 const panel=(c,x,y,z,w,h,d,rot=0)=>solid(recorder,casing,c,x,y,z,w,h,d,0,0,rot)
 panel(tan,0,0,0,67,118,26)
 panel(cream,0,0,12.66,65,115,1.74)
 panel(rust,0,-54.3,13.97,65,5,1.28)
 for(const s of S){
  panel(0x886547,s*33,0,8,2.4,113,1.67)
  panel(0x5c4536,s*30,0,13.91,1.44,102,.84)
  for(const y of [-54,54]){
   bulb(recorder,metal,slate,s*29,y,14,1.47,1.47,.56)
   panel(ink,s*29,y,14.61,2.1,.23,.17,s*.66)
  }
  panel(ink,s*22,59,1,12,4,14)
 }
 panel(0xb49067,0,-19,14.51,54,57,2)
 panel(0x514138,0,-18,15.81,51,38,.77)
 panel(0x292427,0,-17,16.34,47,34,.61)
 panel(0xdabc83,0,-7,16.78,45,9,.65)
 panel(mango,0,-5,17.22,43,2,.24)
 panel(0x967951,0,-18,17.31,17,4,.8)
 for(const s of S){
  const spool=node(recorder,'Tape reel '+s,s*13,-19,17.63)
  reels.push(spool)
  bulb(spool,wet,0x191616,0,0,0,8.58,8.58,.9,0,24,5)
  bulb(spool,wet,thread,0,0,.93,6.02,6.02,.68,0,20,5)
  bulb(spool,wet,plastic,0,0,1.77,2.37,2.37,.38)
  for(let i=0;i<5;i++){
   const a=tau*i/5
   solid(spool,wet,0x50322b,3.95*sin(a),3.95*cos(a),1.61,1.73,2.41,.41,0,0,-a)
  }
  seam(recorder,metal,brass,[[s*19,-32.7,17],[s*17.3,-29.4,17],[s*11,-28,17]],.56,7)
 }
 // Grille, an analogue peak indicator, knurled rocker and a cracked
 // battery door closed by a faded stripe of yellow cloth tape.
 panel(rust,0,35.4,14,49,35,2)
 for(let i=-5;i<=5;i++){
  const w=40-.43*i*i
  panel(ink,0,35+i*2.72,15.3,w,1.44,.78)
  panel(0xe8c698,0,34.12+i*2.72,15.8,w,.49,.16)
 }
 panel(plastic,-8.5,12.2,14,24,5,2)
 for(let i=0;i<8;i++)panel(i>5?0xdb6730:0x94aa81,-18+i*2.76,12.2,15.29,1.93,2.15,.65)
 panel(ink,15,12,14,16,5,1.8)
 for(let i=0;i<14;i++)panel(i%4===0?0x573b2a:cream,14+i*.6,11.88,15.09,.29,1+i%2,.44)
 for(let i=0;i<5;i++)panel(i===1?0xba3728:0xb7a67e,33.25,44-i*14,-2,3.94,12.13,13.75)
 for(let i=0;i<15;i++)panel(0x876444,-33.5,22+1.66*i,1,2.07,.77,15)
 panel(ink,0,-22,-13.16,58,64,.62)
 panel(tan,0,-22,-13.73,56,61,.83)
 panel(0xb79848,3,-44,-14.17,66,9.35,.59,-.195)
 for(let i=0;i<23;i++){
  const x=(random()-.5)*53
  panel(i%2?cream:rust,x,-47.7+random()*4,16.2,1+2*random(),.41,.27,random())
 }
 const pilot=keep(new T.MeshBasicMaterial({vertexColors:true}))
 bulb(recorder,pilot,0xff3c11,8.61,12,15,1.56,1.52,1.1)
 // Wire lanyard anchored through the lower lug.
 seam(recorder,wool,0x634334,[[24,-57,-4],[24,-91,-18],[8,-123,-24],[-8,-92,-31],[18,-61,-8]],1.89,29)
 bulb(right,skin,brown,-8,37,-31,38,52,21,-.24,19,11)
 bulb(right,skin,brown,17,29,-22,22.38,36,16,-.4)
 const thumb=node(right,'Thumb on the latch',26,39,-14)
 seam(thumb,skin,brown,[[0,-11,-7],[16,4,3],[16,27,14],[13,39,21]],11.82,13,8)
 bulb(thumb,skin,brown,13,39,21,11.3,12.11,11.21)
 bulb(thumb,skin,0x986955,11,41,29.3,6.53,9.26,3.1,.179)
 for(let j=0;j<4;j++){
  const y=79-18.8*j,k=j===3?.88:1
  seam(right,skin,brown,[[-25,y-7,-31],[-41,y-4,-17],[-45,y,4],[-40,y-1,21],[-29,y-3,26]],9.5*k,15,8)
  bulb(right,skin,brown,-29,y-3,26,9*k,9.81*k,9.87*k)
  bulb(right,skin,0x96624d,-28,y-2,34,7,5.15,1.98,-.19)
 }
 // The free hand has a separate thumb, fingernails and independently
 // curling knuckles. A brass ring catches the edge light near the rail.
 const left=node(rig,'Free hand'),knuckles=[]
 bulb(left,skin,brown,0,0,43,41,23,54,0,22,12)
 bulb(left,skin,brown,-27,-5,27,19,19,32)
 seam(left,skin,brown,[[-22,0,21],[-44,-11,49],[-51,-21,77]],12,12,9)
 bulb(left,skin,brown,-51,-21,77,11.98,11.83,11.62)
 bulb(left,skin,0x91604b,-56,-13,79,6.28,3.22,8.75,.24)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*20.33,z=69-(j===3?7:0),h=[79,84,77,62][j],r=j===3?8.65:10.2
  const finger=node(left,'Knuckle '+j,x,-2,z),tip=node(finger,'Last knuckle',x*.09,-5,h*.47)
  knuckles.push({finger,tip})
  seam(left,skin,0x714334,[[x*.3,19,9],[x*.64,21-abs(x)*.12,34],[x,11,z]],1.38)
  seam(finger,skin,brown,[[0,0,-8],[0,0,1],[x*.09,-5,h*.47]],r,8,8)
  bulb(finger,skin,brown,0,0,0,r,r+1,r)
  bulb(tip,skin,brown,0,0,0,r,r,r)
  seam(tip,skin,brown,[[0,0,0],[x*.14,-6,h*.31],[x*.21,-14,h*.53]],r*.95,8,8)
  bulb(tip,skin,brown,x*.21,-14,h*.53,r,r,r)
  bulb(tip,skin,0x945c48,x*.19,-6,h*.53,6.21,2.43,8)
  if(j===2)seam(finger,metal,brass,trail(22,t=>[11*sin(t*tau),-2+11*cos(t*tau),13]),1.88,22,7)
 }
 const axis=new V(0,1,0)
 const arms=S.map(s=>{
  const fore=node(rig,'Cuff '+s),upper=node(rig,'Upper arm '+s)
  spindle(upper,wax,ocean,[[-38,29,31],[-20,62,66],[0,77,77],[34,81,82],[63,78,79],
   [79,82,83],[87,77,80],[120,77,71],[173,78,78],[202,68,67],[225,61,59],[241,72,65],[265,63,58],[277,57,56],[306,59,61]],.055)
  spindle(upper,wax,0x263f52,[[77,82,83],[81,82,83]],.053)
  spindle(fore,wax,ocean,[[-49,23,23],[-32,47,47],[0,61,64],[44,61,63],[79,55,59],
   [94,59,58],[113,53,57],[143,53,55],[191,48,50],[224,52,50],[249,46,47],[255,38,38]],.044)
  spindle(fore,lining,mango,[[229,52,54],[244,55,54],[256,51,52],[263,31,33]],.018)
  spindle(fore,wax,slate,[[218,51,54],[239,54,56],[244,51,52]],.024)
  spindle(fore,skin,brown,[[242,25,26],[273,27,28],[288,23,26]])
  const hand=s<0?right:left
  const shoulder=new V(),wrist=new V(),d=new V(),pole=new V(),elbow=new V(),forearm=new V()
  function link(b,a,c,span){
   b.position.copy(a);forearm.copy(c).sub(a)
   b.scale.y=forearm.length()/span
   b.quaternion.setFromUnitVectors(axis,forearm.normalize())
  }
  return (g,beat,voice,sound,t)=>{
   const {offer,listen,hush,pockets,point,speak}=g
   const turn=s<0
   const breath=2.5*sin(1.43*t)
   shoulder.set(s*210,1427+breath+listen*(turn?21:-5),11)
   if(turn){
    wrist.set(-161-23*listen+50*offer-32*pockets+73*speak+33*point+3*beat,
     1189+360*listen+41*offer-182*pockets+248*speak-43*point+7*beat,
     294-200*listen+219*offer-139*pockets-41*speak+35*point+5*voice)
    hand.rotation.set(.48-.54*listen+.51*offer-.75*pockets-.33*speak+.046*beat,
     .24+1.22*listen-.25*offer+.97*speak-.45*pockets,-.17-.27*speak+.18*listen+.022*beat,'YXZ')
    thumb.rotation.z=.076*sound+.094*listen+.018*beat
   }else{
    wrist.set(207-59*hush+36*point-39*pockets-102*offer-113*listen-133*speak+4*beat,
     1002+408*hush+348*point+27*pockets+91*offer+104*listen+131*speak+18*voice+breath,
     233+8*hush+286*point-87*pockets+98*offer+62*listen+73*speak)
    hand.rotation.set(.59-2.11*hush-.81*point+.58*pockets-.42*offer-.37*listen-.61*speak+.086*voice,
     -.91-.74*hush+1.37*point+.53*pockets-.42*listen-.41*speak,
     .57+1.24*hush+.73*point-.63*pockets+1.73*offer+.77*listen-.073*beat,'YXZ')
    knuckles.forEach(({finger,tip},j)=>{
     const curl=.24+.207*pockets+.13*voice+(j===0?-.224:.8)*(point+hush)-.147*offer
     finger.rotation.set(curl,(j-1.5)*(.041+.047*offer),0)
     tip.rotation.x=curl*.76
    })
   }
   d.copy(wrist).sub(shoulder)
   const length=d.length(),a=306,b=277
   d.normalize()
   const reach=(a*a-b*b+length*length)/(2*length)
   pole.set(s*(.71+.57*listen),-1.18,-.67+(turn?listen*1.22:0))
   pole.addScaledVector(d,-pole.dot(d)).normalize()
   elbow.copy(shoulder).addScaledVector(d,reach).addScaledVector(pole,sqrt(max(0,a*a-reach*reach)))
   link(upper,shoulder,elbow,a);link(fore,elbow,wrist,b)
   hand.position.copy(wrist)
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
  for(const n of ['offer','point','hush','listen','speak','pockets'])g[n]=blend(n,gesture===n?sat(amount):0,5.73)
  const voice=+!!speaking,beat=.49*sin(3.21*t)+.34*sin(1.97*t)+.17*cos(5.67*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  let h=0,v=.05
  if(gaze?.isVector3||gaze?.z!=null||Array.isArray(gaze)&&gaze.length===3){
   if(Array.isArray(gaze))loc.fromArray(gaze)
   else loc.copy(gaze)
   root.worldToLocal(loc)
   h=atan2(loc.x,loc.z-.13)/.86
   v=atan2(loc.y-1.665,hypot(loc.x,loc.z-.13))/.55
  }else if(gaze){
   const a=typeof gaze==='string'?directions[gaze]||directions.front:gaze
   h=a.x??a[0]??0;v=a.y??a[1]??0
  }else if(!speaking){h=.14*sin(t*.69);v=.1*cos(.58*t)-.055}
  h=sat(h,-1,1);v=sat(v,-1,1)
  const look=blend('neck',h,5.3),pitch=blend('pitch',v,6)
  const glance=blend('pupil',h,24)+.058*Math.tanh(3*sin(t*1.31)+1.8*cos(t*3.81)),vertical=blend('vertical',v,21)
  const tick=t%7.351,blink=max(bell(tick,2.61,.065),bell(tick,6.08,.069),.7*bell(tick,6.42,.061))
  const aperture=sat((1-blend('tight',tight)-.14*max(0,-pitch)-.142*g.listen)*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.23*effort,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?1.12:.8)+S[i]*(.13*beat-.32*g.listen)-.11*effort)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.41*sin(15.42*t)+.28*cos(26.78*t)+.11*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),blend('smile',smile+.09*effort,9))
  const offbeat=cos(2.9*t+sin(.68*t))*.008
  chest.position.y=1110+2.5*sin(1.43*t)+.51*cos(.84*t)
  chest.rotation.set(.008+.021*effort+.056*g.offer+.037*g.speak,.078*look+.043*g.listen,
   .004*beat+.018*g.listen,'YXZ')
  // He presents his right ear to the machine, listening a fraction past
  // the last word before straightening up. The chin stays off the mic.
  const attentive=blend('attend',g.listen,3.4)
  head.rotation.set(-.336*pitch+.023*voice*beat+.021*open+.073*g.speak+.019*attentive+offbeat,
   .437*look+.014*cos(t*1.6)+.143*attentive,blend('lean',roll,4)+.107*attentive+.013*sin(.9*t),'YXZ')
  frames.position.y=-.37-.92*max(0,-pitch)-.46*g.speak
  for(const move of arms)move(g,beat,effort,open,t)
  const run=sat(g.listen+g.speak)
  pilot.color.setScalar(.19+run*(2.1+open))
  if(dt>0&&dt<.58){
   reels[0].rotation.z-=dt*4.31*run
   reels[1].rotation.z-=dt*3.97*run
  }
  last=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const o of pool)o.dispose()
  pool.clear()
 }
 const tape=(out=new V())=>recorder.getWorldPosition(out)
 update(0);last=null
 return {root,eyePoint,eyes,recorder,tape,update,dispose}
}
export {makeEllis50}
