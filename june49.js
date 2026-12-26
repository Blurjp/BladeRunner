// June Bell • Night kitchen, North Apron
// World in metres, the tailoring and sculpt use millimetres. No asset loader.
function makeJune49(T){
 const {PI,sin,cos,sqrt,abs,exp,pow,min,max,atan2,hypot}=Math,tau=PI*2,S=[-1,1],V=T.Vector3
 const sat=(v,l=0,h=1)=>max(l,min(h,v)),mix=(x,y,t)=>x+(y-x)*t
 const ramp=(v,a,b)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)}
 const bell=(x,mid,radius)=>exp(-(((x-mid)/radius)**2))
 let seed=77149
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pool=new Set(),keep=x=>(pool.add(x),x),parts=new Map()
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}))
 const skin=mat(.555),linen=mat(.84),metal=mat(.34,.53),wool=mat(.77),wet=mat(.365)
 const brown=0x805044,mahogany=0x502a25,high=0x9c6046,thread=0xd4b682,
  sage=0x35564f,ink=0x172e39,ocean=0x264859,mango=0xb06128,brass=0xe3af68
 const tint=new T.Color(),dye=new T.Color()
 function hue(c,d,x){return tint.setHex(c).lerp(dye.setHex(d),sat(x)).getHex()}
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p?.add(g);return g
 }
 const root=node(null,'June Bell'),rig=node(root,'Standing rig')
 rig.scale.setScalar(.001)
 const chest=node(rig,'June / torso',0,1000),head=node(chest,'June / head',0,505,38)
 const eyePoint=node(head,'June / sightline',0,0,91)
 function make(p,m,name=''){
  const key=p.id*100000+m.id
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
 const sections=[[-113,8,58,32,26],[-108,32,77,18,0],[-100,47,89,10,-22],
  [-90,56,91,6,-39],[-70,66,94,3,-60],[-53,70,94,3,-72],[-38,75,92,1,-85],
  [-21,79,91,0,-92],[0,77,87,-1,-98],[16,76,89,-2,-100],[32,78,88,-3,-99],
  [51,79,83,-4,-96],[72,72,74,-7,-90],[91,61,55,-10,-76],[105,40,32,-13,-52],[114,4,-8,-12,-17]]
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
  return base+4.9*bell(a,43,22)*bell(y,-25,18)-9*bell(a,32,19)*bell(y,1,10)
   +3.3*bell(a,30,20)*bell(y,13,7)+1.6*bell(a,35,16)*bell(y,-10,3.9)
   +10.3*bell(x,0,11)*bell(y,-19,25)+18.5*bell(x,.5,14)*bell(y,-35,10)
   +11.9*bell(a,15.5,7.2)*bell(y,-40,6.6)-2.9*bell(a,14,6)*bell(y,-44.5,2)
   -1.43*bell(a,1,3.7)*bell(y,-52,7)-1.9*bell(a,fold,2.5)*bell(y,-53,15)
   +3.1*bell(a,12,21)*bell(y,-65,13)-2.7*bell(y,-82,5.5)*bell(x,0,22)
   +3.7*bell(y,-95,9)*bell(x,1,25)
 }
 const face=sheet(head,skin,140,126,(u,v)=>{
  const a=(u-.5)*tau,y=-113+227*v,c=cos(a),x=sin(a)*cross(y,1),s=abs(x)
  if(c<0)return [x,y,mix(cross(y,3),cross(y,4),-c),brown,.89]
  const blush=bell(s,41,24)*bell(y,-30,17),under=bell(s,31,18)*bell(y,-5,11),
   temple=bell(s,61,19)*bell(y,25,28),chin=bell(y,-97,13)*bell(s,0,23)
  const fold=bell(s,21-.405*(y+38)-.006*(y+42)**2,2.35)*bell(y,-55,14)
  const shade=1-.31*under-.16*fold-.16*temple-.27*bell(s,13,12)*bell(y,-45,3.7)
   -.18*bell(y,-83,4)*bell(s,0,20)-.48*ramp(-y,96,113)
  const col=hue(0x784739,0xa66449,.24+.45*blush+.13*chin+.24*bell(s,0,23))
  return [x,y,faceZ(x,y),col,shade*(.92+.16*random())]
 },'June / portrait')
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
  bulb(head,metal,brass,79*s,-32,13,4,4,3.7)
  bulb(head,metal,0x368b81,79*s,-32,16.2,2.3,2.3,1.3)
  // The nostril and alar crease follow the tip, avoiding decal shadows.
  stroke(head,0x291716,trail(14,t=>[s*(6.9+12*t),-44.8+2.44*sin(PI*t)-.56*t]),1.48,.27)
  stroke(head,mahogany,trail(11,t=>[s*(21.4+1.7*sin(PI*t)),-35.2-10.1*t]),.34)
  for(let n=0;n<3;n++){
   stroke(head,0x744638,trail(10,t=>[s*(47+12.6*t),-.6+(n-1)*(1.8+t*4.7)-2.25*t]),.235)
   stroke(head,0x784638,trail(12,t=>[s*(20+30*t),-8-3.15*sin(PI*t)-2.7*n]),.24)
  }
  for(let i=0;i<39;i++){
   const x=s*(17+random()*44),y=-14-random()*24,r=.22+random()**3*.79
   bulb(head,skin,i%3?0x603632:0x4c2825,x,y,faceZ(x,y)+.07,r,.89*r,.235,0,6,3)
  }
 }
 for(let j=0;j<3;j++)stroke(head,0x764538,trail(26,t=>[69*(t-.5),29+5.4*j+1.8*sin(PI*t)+.61*sin(14*t+j)]),.18)
 bulb(head,skin,0x3c201e,38,-52,faceZ(38,-52),1.36,1.09,.83)
 // Iris fibres and two glints on an actual curved corneal strip. The
 // moving lids meet at the lash line, while the gaze stays independent.
 const W=256,H=128,pixels=new Uint8Array(W*H*4),eyeMat=mat(.29)
 for(let i=0;i<W*H;i++){
  const x=(i%W-128)/5.5,y=((i/W|0)-64)/5.5,r=hypot(x,y),a=atan2(y,x)
  let c=hue(0xe4d8c0,0x92665d,r/19)
  if(r<6.17)c=hue(0x1c1315,0x90512d,(.49+.17*cos(49*a+r)+random()*.28)*ramp(r,2.4,3.55)*ramp(r,6.1,4.98))
  if(r<2.9)c=0x100d10
  if(hypot(x+1.75,y-1.72)<.91||hypot(x-2.74,y+.59)<.39)c=0xfff6e2
  pixels.set([c>>16,(c>>8)&255,c&255,255],i*4)
 }
 eyeMat.map=keep(new T.DataTexture(pixels,W,H));eyeMat.map.colorSpace=T.SRGBColorSpace
 eyeMat.map.minFilter=eyeMat.map.magFilter=T.LinearFilter;eyeMat.map.needsUpdate=true
 const refresh=g=>{g.attributes.position.needsUpdate=true;g.computeVertexNormals()}
 const eyesRig=S.map(s=>{
  const brow=node(head,'Brow '+s,s*32,15)
  const hair=trail(24,t=>{
   const x=s*(11.7+44*t),y=13.9+5.35*sin(t*3.34)-1.27*t+(s===1?.28:0)
   return [x-s*32,y-15,faceZ(x,y)+1.12]
  })
  seam(brow,wool,0x392722,hair.slice(1,21),1.89,22)
  for(let i=0;i<48;i++){
   const [x,y,z]=hair[i>>1],h=random()*2.56-1.29
   seam(brow,wool,i%15?0x2b2020:0x928277,[[x,y+h-1,z],[x+1.8*s,y+h+.86,z+.97],[x+3.71*s,y+h+1.74-i*.045,z-.38]],.47,3,4)
  }
  const n=34,k=10,l=n+1
  const eye=sheet(head,eyeMat,n,k,(u,v)=>[0,0,0,0xffffff,1-.47*v*v],'June / eye '+s,s<0)
  const uv=new T.Float32BufferAttribute(new Float32Array(l*(k+1)*2),2)
  eye.setAttribute('uv',uv)
  const upper=[0x190e10,0x221819,0x482625,0x683c31,0x4c2822,0x83503c,0x7a473b]
  const lower=[0x552e29,0x8e5846,0xa36e58,0x774635,0x57302a,0x805045,0x744537]
  const rims=S.map((h,j)=>sheet(head,skin,n,6,(u,v,i,q)=>[0,0,0,(j?upper:lower)[q]],'Lid '+s+' '+h,h*s<0))
  const cols=trail(n,u=>{
   const t=2*u-1,x=(32.15+t*14.71)*s,y=.53*t-.15,a=pow(max(0,1-t*t),.68)
   const hi=y+10*a+.21,lo=y-8.8*a-.12
   return {x,y,a,hi,lo,z:faceZ(x,y),base:[faceZ(x,lo),faceZ(x,hi)]}
  })
  return function drive(h,v,open,raise){
   brow.position.y=15+3.57*raise;brow.rotation.z=-s*.125*raise
   for(let i=0;i<=n;i++){
    const {x,y,a,hi,lo,z,base}=cols[i],top=y+a*(-2.15+6.59*open+.73*v),bot=y+a*(-2.15-1.83*open+.73*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*l+i,y1=mix(bot,top,f)
     eye.attributes.position.setXYZ(p,x,y1,z+.75+a*(3.68-1.19*(2*f-1)**2))
     uv.setXY(p,.5+(x-s*31.74-4.25*h)*5.5/W,.5+(y1-2.36*v-.38)*5.5/H)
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
 const lipColors=[brown,0x764039,0x894846,0x975352,0xb26d64,0x8a4b4a,0x643136,
  0x3b1720,0x170c11,0x25101b,0x170c11,0xaa967d,0xe2d2b6,0x38181d,0x4f2729,
  0x663133,0x753b3c,0x663331,0x714034,brown]
 const lips=sheet(head,skin,48,19,(u,v,i,j)=>[0,0,0,lipColors[j],
  (.69+.31*sin(u*PI))*(j===12&&i%5===2?.82:1)],'June / articulation')
 const grid=Array.from({length:43},(_,x)=>Float32Array.from({length:47},(_,j)=>faceZ(x,j-95)))
 function rolling(x,y){
  const u=sat(abs(x),0,41),v=sat(y+95,0,45),i=u|0,j=v|0
  return mix(mix(grid[i][j],grid[i][j+1],v-j),mix(grid[i+1][j],grid[i+1][j+1],v-j),u-i)
 }
 function say(open,round,wide,smile){
  const thick=[.05,.35,1.7,3.9,5.21,5.47,3.76,2.11,1.21,.56,.53,.64,.93,1.58,2.7,4.66,5,3.37,1.17,.09]
  for(let i=0;i<=48;i++){
   const t=i/24-1,u=abs(t),x=t*(27.6+wide*2.8-5.34*round+smile*2)
   const r=pow(max(0,1-t*t),.74),line=-65.3+smile*5.98*u*u+1.13*sin(u*u*4.72)+.53*t
   const a=line+2.6*open*r,b=line-10.4*open*r,hi=a+r*(7.75+bell(u,.28,.17)*2.33+round),lo=b-r*(9.15+round)
   const yy=[lo-2,lo,mix(lo,b,.16),mix(lo,b,.33),mix(lo,b,.56),mix(lo,b,.72),mix(lo,b,.88),
    b-.34,b,mix(b,a,.34),mix(b,a,.69),mix(b,a,.7),mix(b,a,.92),a,a+.28,
    mix(a,hi,.27),mix(a,hi,.54),mix(a,hi,.85),hi,hi+1.86]
   for(let j=0;j<20;j++){
    const y=yy[j]
    lips.attributes.position.setXYZ(j*49+i,x,y,rolling(x,y)+.51+r*(thick[j]+round*2.51))
   }
  }
  refresh(lips)
  for(const [i,w] of jaw)fp.setY(i,rest[i*3+1]-w*open*7.2)
  fp.needsUpdate=true
 }
 // Coils gathered up at the back. The wrap crosses the hairline in
 // indigo and brass bands, with a double knot above her left temple.
 const curl=0x231f24
 bulb(head,wool,curl,1,63,-18,81,66,84,.01,34,19)
 bulb(head,wool,curl,-2,103,-50,68,53,66,0,28,16)
 function cap(a,v){
  const c=cos(a),s=sin(a),y=53-38*s*s-74*ramp(c,.43,-.81)+12*s
  const h=mix(y,117,v),z=c>0?faceZ(cross(h,1)*s,h):mix(cross(h,3),cross(h,4),-c)
  return [s*(cross(h,1)+5),h+v*4,z+c*6]
 }
 sheet(head,wool,64,16,(u,v)=>[...cap(tau*u,v),curl,.77+.29*random()])
 for(let i=0;i<308;i++){
  const a=tau*i*.61803,v=i/308,base=i<122
  let x,y,z
  if(base)[x,y,z]=cap(a,(i%7)*.026)
  else{
   const h=(v-.396)*1.61,r=sqrt(1-h*h)
   x=sin(a)*65*r-2;y=104+54*h;z=cos(a)*64*r-50
  }
  const r=base?4.1+3.2*random():7.13+5.1*random()
  const grey=random()<(base?.48:.21)
  const shade=grey?hue(0x443f40,0x968579,random()*.48):hue(0x121116,0x443530,random()*.51)
  bulb(head,wool,shade,x,y,z,r,1.21*r,r,a,7,4)
  if(!base&&random()<.56)continue
  const pts=trail(8,t=>{
   const b=t*7.87,dx=r*.76*cos(b),dy=r*.73*sin(b),d=.91*r
   return [x+dx*cos(a)+d*sin(a),y+dy+3*t,z-dx*sin(a)+d*cos(a)]
  })
  seam(head,wool,grey?0x9c8d81:0x4a403c,pts,grey?.67:.88,8,4)
 }
 sheet(head,linen,112,26,(u,v,i,j)=>{
  const a=tau*(u-.5),c=cos(a),s=sin(a),k=sin(6*PI*v+sin(a*3))*.86+1.56*sin(v*PI)
  const y=66+39*v-33*s*s-65*ramp(c,.51,-.91)+s*12
  const r=93+1.3*k-5*v*v
  const col=[2,23].includes(j)?thread:[3,21,24].includes(j)?mango:
   j>6&&j<18&&(i+j)%10<2?0x639491:j>8&&j<16&&(i-j+40)%10<2?0xae8541:ocean
  return [s*r,y,-7+c*(112+1.6*k-24*v*v),col,.83+.1*k+.12*random()]
 })
 bulb(head,linen,ocean,49,92,66,18,14,17,-.48,18,10)
 for(const s of S){
  bulb(head,linen,ocean,51+16*s,91+7*s,78,26,13,14,.67*s,18)
  const p=[[51,91,85],[54+15*s,97+9*s,89],[63+22*s,101+14*s,90]]
  seam(head,linen,thread,p,1.65)
 }
 bulb(head,linen,sage,54,96,87,12,13,11,.06)
 // Neck, rolled work shirt, trousers and two well-used rubber boots.
 spindle(chest,skin,brown,[[253,74,64,7],[322,59,59,11],[372,52,51,14],[416,50,54,16],[473,59,54,23]],.018)
 for(const s of S){
  spindle(rig,linen,0x323738,[[260,68,67,0,127*s],[387,81,90,-9,123*s],[453,84,79,9,115*s],
   [480,87,89,16,114*s],[605,91,95,6,108*s],[731,99,114,0,103*s],[856,116,134,1,99*s]],.049)
  const boot=node(rig,'Deck boot '+s,s*122,0,s*37)
  boot.rotation.y=.142*s
  spindle(boot,wet,0x292a29,[[0,68,124,37],[11,71,131,39],[23,71,131,39],[31,70,130,39],[55,67,127,38],
   [78,65,107,26],[107,60,80,8],[138,62,69,-3],[282,77,87,-3],[343,81,90],[349,83,91],[356,74,82]],.016)
  spindle(boot,linen,0x806141,[[321,82,93],[326,82,93],[329,82,93]],.01)
  for(let j=0;j<3;j++)bulb(boot,wet,0x393b36,0,54+j*8,123-j*5,49-j*3,17,23)
 }
 spindle(chest,linen,0xac572a,[[-285,208,144],[-175,213,150],[-67,192,144],[-46,209,148],
  [-17,198,141],[41,199,151,8],[122,211,157,19],[157,216,155,17],[205,208,146,12],
  [259,214,133,8],[293,216,108],[321,173,93],[348,92,82],[354,67,67]],.032,56)
 for(const s of S){
  seam(chest,linen,mango,[[s*9,265,141],[s*53,307,107],[s*92,343,49],[s*67,351,1]],12,18,9)
  seam(chest,linen,thread,[[s*7,266,153],[s*51,309,119],[s*96,351,62]],1.93)
  seam(chest,linen,ocean,[[s*113,209,160],[s*99,284,120],[s*94,338,78],[s*83,351,33],[s*87,343,-76]],13,20,9)
 }
 // The apron is pinned up diagonally, revealing the right trouser leg.
 function cloth(u,v){
  const t=u*2-1,a=t*1.33,width=220-70*ramp(v,.62,.96)
  const pin=bell(t,-.69,.39)*(1-v)**1.8
  const y=mix(-457,228,v)+211*pin+12*sin(9*u+1.7*v)*(1-v)
  const depth=y<0?173:177+22*bell(y,146,61)-17*ramp(y,183,232)
  const folds=4*sin(32*u+v*2.8)+7*(1-v)*sin(15*u+v*9)+7*pin*cos(v*46-u*14)
  return [width*sin(a),y,15+depth*pow(cos(a),.71)+folds]
 }
 sheet(chest,linen,60,52,(u,v,i,j)=>[...cloth(u,v),
  j<2||j>50?ink:i%16===0?0x466472:ocean,.84+.07*sin(u*32)+random()*.17])
 for(const v of [.022,.976])seam(chest,linen,thread,trail(40,u=>cloth(u,v)),1.52,55)
 for(const u of [.039,.946])seam(chest,linen,0x809d95,trail(29,v=>cloth(u,v)),1.24,40)
 function place(u,v,d=3){const q=cloth(u,v);q[2]+=d;return q}
 sheet(chest,linen,24,14,(u,v,i,j)=>[...place(.45+.37*u,.34+.211*v,6+5*sin(u*PI)),j===13?thread:sage])
 for(const u of [.45,.82])seam(chest,linen,thread,trail(14,v=>place(u,.34+.211*v,8)),1.23)
 for(let i=0;i<17;i++){
  const [x,y,z]=place(.23+random()*.39,.65+random()*.21,1)
  bulb(chest,linen,0x8a9390,x,y,z,.55+random()*.95,1.22,.61,0,6,3)
 }
 const [pinX,pinY,pinZ]=place(.16,.029,7)
 const pin=node(chest,'Apron safety pin',pinX,pinY,pinZ)
 pin.rotation.set(.1,-.54,-.34)
 seam(pin,metal,brass,[[-27,5,0],[24,5,0],[29,1,0],[25,-5,0],[-25,-5,0],[-27,5,0]],1.64,21,7)
 bulb(pin,metal,brass,25,0,0,8,6,3,.24)
 for(const x of [-157,155])bulb(chest,metal,brass,x,148,124,5,5,4)
 // Two-link arms solve to a contact point on the work surface. The
 // wrist can turn over without twisting the sleeve with it.
 const axis=new V(0,1,0),arms=S.map(s=>{
  const upper=node(rig,'Shirt sleeve '+s),lower=node(rig,'Cook forearm '+s),hand=node(rig,'June / hand '+s)
  spindle(upper,linen,mango,[[-53,13,13],[-38,48,49],[4,70,74],[58,71,71],[144,62,69],
   [186,65,65],[205,62,59],[238,57,58],[274,47,44],[293,36,38]],.041)
  spindle(upper,linen,sage,[[189,58,55],[193,64,68],[207,68,65],[229,64,63],[239,55,56],[245,47,48]],.027)
  spindle(upper,linen,thread,[[212,69,67],[218,68,67]],.022)
  spindle(lower,skin,brown,[[-33,16,18],[-16,40,39],[18,45,49],[58,47,49],[95,45,46],[155,36,38],
   [217,28,32],[250,23,28],[264,19,23]],.012,24)
  if(s===1)for(const y of [198,205])spindle(lower,metal,brass,[[y,31,34],[y+4,32,37],[y+7,31,34]],.0,26)
  bulb(hand,skin,brown,0,1,36,38,21,53,0,22,12)
  bulb(hand,skin,brown,-s*21,-2,30,18,18,32,.12*s)
  seam(hand,skin,brown,[[-s*20,0,24],[-s*39,-6,43],[-s*50,-12,64],[-s*55,-18,76]],11.6,11,8)
  bulb(hand,skin,brown,-s*55,-18,76,11.6,10.6,11)
  bulb(hand,skin,0xb17a61,-s*59,-10,79,7,3.5,7,.54*s)
  const fingers=[]
  for(let j=0;j<4;j++){
   const x=(j-1.5)*18.5*s,z=j===3?58:65,length=[73,81,74,59][j],r=j===3?8:9.3
   const digit=node(hand,'Finger '+j,x,0,z);fingers.push(digit)
   const pts=[[0,0,-9],[0,0,0],[x*.123,-1,length*.45],[x*.18,-7,length*.76],[x*.23,-16,length]]
   seam(digit,skin,brown,pts,r,12,9)
   bulb(digit,skin,brown,...pts[1],r+1,r+2,r+2)
   bulb(digit,skin,brown,...pts[4],r,r,r)
   bulb(digit,skin,0xaf7b64,x*.23,-9,length+2,5.74,2.8,7)
   seam(hand,skin,0x895540,[[x*.35,19,16],[x*.62,21-abs(x)*.15,39],[x,11,64]],1.3,7,4)
  }
  const shoulder=new V(),wrist=new V(),d=new V(),pole=new V(),elbow=new V(),fore=new V()
  return (y,t,g,beat,effort)=>{
   const right=s<0,tilt=right?g.point:g.count,offer=g.offer,stop=right?g.hush:0,
    wipe=right?g.wipe:0,grip=g.hold
   shoulder.set(s*191,1293+2*sin(1.66*t),8)
   wrist.set(s*(162-51*grip-34*offer-53*tilt-15*stop)+wipe*(126+104*sin(t*3.61)),
    y+40+effort*17+offer*95+stop*213+tilt*123+grip*67+beat*4,
    341+offer*57-63*stop-28*grip+24*tilt+wipe*28*cos(3.61*t))
   d.copy(wrist).sub(shoulder)
   const length=d.length(),a=288,b=253
   d.normalize()
   const along=(a*a-b*b+length*length)/(2*length)
   pole.set(s*.51,-.89,-1.07);pole.addScaledVector(d,-pole.dot(d)).normalize()
   elbow.copy(shoulder).addScaledVector(d,along).addScaledVector(pole,sqrt(max(0,a*a-along*along)))
   function link(obj,from,to,span){
    obj.position.copy(from);fore.copy(to).sub(from)
    obj.scale.y=fore.length()/span
    obj.quaternion.setFromUnitVectors(axis,fore.normalize())
   }
   link(upper,shoulder,elbow,a);link(lower,elbow,wrist,b)
   hand.position.copy(wrist)
   hand.rotation.set(.065-.33*offer-1.49*stop-.25*tilt-.12*grip-.087*effort,
    -s*(.27+.11*grip+.048*beat)-.07*wipe,s*(.04-2.66*offer-1.19*tilt-1.49*grip),'YXZ')
   fingers.forEach((f,j)=>{
    const fold=tilt*(j===0||(!right&&j===1)?-.06:1.16)+.56*grip
    f.rotation.set(fold+.027*effort+.17*offer,.047*(j-1.5)*s*(1+stop+offer),0)
   })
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
  calm:'quiet',shaken:'worried',urgent:'alert',smile:'warm',gentle:'tender',stern:'guarded',focused:'work'}
 const directions={left:[-.9,.06],right:[.9,.12],up:[.16,.74],down:[.01,-.94],front:[0,.035],
  hands:[-.09,-1],plate:[.09,-1],away:[-.72,-.4],door:[.84,.18]}
 const loc=new V(),state={},g={},eyes=(out=new V())=>eyePoint.getWorldPosition(out)
 let last=null,disposed=false
 function update(t,{speaking=false,emotion='neutral',mouth=null,gaze=null,gesture='rest',amount=1,counter=.90}={}){
  if(disposed)return
  const dt=last===null?1:t-last
  const blend=(key,value,k=8)=>state[key]=dt>.58||dt<0||state[key]==null?value:mix(state[key],value,1-exp(-k*dt))
  const voice=+!!speaking,beat=.49*sin(3.21*t)+.34*sin(1.97*t)+.17*cos(5.67*t)
  const effort=voice*(.55+.45*beat)
  const [brow,smile,tight,roll]=moods[emotion]||moods[aliases[emotion]]||moods.neutral
  let h=0,v=.05
  if(gaze?.isVector3||gaze?.z!=null||Array.isArray(gaze)&&gaze.length===3){
   if(Array.isArray(gaze))loc.fromArray(gaze)
   else loc.copy(gaze)
   root.worldToLocal(loc)
   h=atan2(loc.x,loc.z-.13)/.86
   v=atan2(loc.y-1.505,hypot(loc.x,loc.z-.13))/.55
  }else if(gaze){
   const a=typeof gaze==='string'?directions[gaze]||directions.front:gaze
   h=a.x??a[0]??0;v=a.y??a[1]??0
  }else if(!speaking){h=.14*sin(t*.69);v=.1*cos(.58*t)-.055}
  h=sat(h,-1,1);v=sat(v,-1,1)
  const look=blend('neck',h,5.3),pitch=blend('pitch',v,6)
  const glance=blend('pupil',h,24)+.058*Math.tanh(3*sin(t*1.31)+1.8*cos(t*3.81)),vertical=blend('vertical',v,21)
  const tick=t%6.94,blink=max(bell(tick,1.91,.059),bell(tick,5.64,.068),.7*bell(tick,5.91,.054))
  const aperture=sat((1-blend('tight',tight)-.14*max(0,-pitch))*(1-blink),.002,1.16)
  const raise=blend('raise',brow+.23*effort,10)
  for(let i=0;i<2;i++)eyesRig[i](glance,vertical,aperture,raise*(i?.84:1.2)+S[i]*.18*beat)
  const raw=typeof mouth==='number'?mouth:mouth?.open??mouth?.x??(.25+.41*sin(15.42*t)+.28*cos(26.78*t)+.11*sin(36.4*t))
  const open=voice*sat(raw*(1-sat(mouth?.close??0)))
  say(open,voice*sat(mouth?.round??(.24+.23*cos(t*7.3))),voice*sat(mouth?.wide??(.17+.16*sin(t*8.13))),blend('smile',smile+.09*effort,9))
  chest.position.y=1000+2.33*sin(1.63*t)+.58*cos(.79*t)
  chest.rotation.set(.009+.023*effort,.087*look,.006*beat)
  head.rotation.set(-.348*pitch+.023*voice*beat+.013*sin(t*.63)+.022*open,
   .459*look+.014*cos(t*1.6),blend('lean',roll,4)+.011*sin(.93*t),'YXZ')
  for(const n of ['offer','point','hush','count','hold','wipe'])g[n]=blend(n,gesture===n?sat(amount):0,6)
  for(const arm of arms)arm(sat(counter,.86,.98)*1000,t,g,beat,effort)
  last=t
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const o of pool)o.dispose()
  pool.clear()
 }
 update(0);last=null
 return {root,eyePoint,eyes,update,dispose}
}
export {makeJune49}
