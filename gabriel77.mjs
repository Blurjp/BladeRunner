import * as T from 'three'

// Gabriel Vega on the Salt Terrace piano stool. Local millimetres, +Z
// toward the visitor. Seat top is y=0. The same family portrait construction
// as vega76 supplies the father and son with a related nose and brow line.
export function makeGabriel77() {
 const {sin,cos,abs,exp,hypot,min,max,PI}=Math, TAU=2*PI, signs=[-1,1]
 const mix=(a,b,p)=>a+(b-a)*p
 const clamp=(x,a=0,b=1)=>Number.isFinite(x)?max(a,min(b,x)):0
 const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 const peak=(x,a,b)=>exp(-(((x-a)/b)**2))
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const add=(a,b,r=1)=>a.map((v,i)=>v+r*b[i])
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>{const h=hypot(...a)||1;return a.map(v=>v/h)}
 const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 let seed=774319
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function spline(points,t){
  const q=clamp(t)*(points.length-1),i=Math.min(q|0,points.length-2),f=q-i
  const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  return b.map((x,k)=>mix(x,c[k],f*f*(3-2*f))+.5*f*(1-f)*((c[k]-a[k])*(1-f)-(d[k]-x)*f))
 }
 const rgbCache=new Map()
 function color(c){
  if(Array.isArray(c))return c
  if(!rgbCache.has(c))rgbCache.set(c,[16,8,0].map(k=>{
   const v=((c>>>k)&255)/255
   return v<.04045?v/12.92:((v+.055)/1.055)**2.4
  }))
  return rgbCache.get(c)
 }
 const dye=(a,b,t)=>lerp(color(a),color(b),clamp(t))
 const tan=0x9e6243,shadow=0x562c23,light=0xd59368,ink=0x201b1d,hair=0x322d2c
 const rust=0x8c402b,piping=0xc69b60,sea=0x2f5256,trouser=0x35383e,silver=0xa9aba8
 const smoke=0x74716b,white=0xe8e0c9,coat=0x243c3d,deep=0x16282c,leather=0x533321
 const owned=new Set(),batches=new Map()
 function group(p,name,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);g.name=name
  if(p)p.add(g)
  return g
 }
 function finish(name,roughness,metalness=0){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
  m.name=name;owned.add(m);return m
 }
 const skin=finish('Skin',.6),cloth=finish('Twill',.78),locks=finish('Hair',.57)
 const gloss=finish('Eyes',.37),steel=finish('Polished fittings',.29,.58)
 const root=group(null,'Gabriel Vega'),eyeHeight=.761
 root.scale.set(.001,.001,.001)
 function batch(p,m,tag){
  if(!batches.has(p))batches.set(p,new Map())
  const map=batches.get(p)
  if(!tag&&map.has(m))return map.get(m)
  const row={p,m,tag,X:[],C:[],I:[]}
  if(!tag)map.set(m,row)
  return row
 }
 function build(row){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(row.X,3))
  g.setAttribute('color',new T.Float32BufferAttribute(row.C,3))
  g.setIndex(row.I);g.computeVertexNormals()
  const o=new T.Mesh(g,row.m)
  o.name=row.tag||row.p.name+' / '+row.m.name
  o.castShadow=true;o.receiveShadow=true
  if(row.tag)o.frustumCulled=false
  row.p.add(o);owned.add(g)
  return g
 }
 function grid(p,m,n,k,sample,flip=false,tag=''){
  const b=batch(p,m,tag),offset=b.X.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c,gain=1]=sample(i/n,j/k,i,j)
   b.X.push(x,y,z)
   const rgb=color(c)
   b.C.push(rgb[0]*gain,rgb[1]*gain,rgb[2]*gain)
   if(i&&j){
    const d=offset+j*(n+1)+i,a=d-n-2
    if(flip)b.I.push(a,d,a+1,a,d-1,d)
    else b.I.push(a,a+1,d,a,d,d-1)
   }
  }
  if(tag)return build(b)
 }
 function ellipsoid(p,m,c,x,y,z,w,h,d,tilt=0,n=13,k=8){
  const A=cos(tilt),B=sin(tilt)
  grid(p,m,n,k,(u,v)=>{
   const a=(u-.5)*TAU,b=(v-.5)*PI,q=w*sin(a)*cos(b),r=h*sin(b)
   return [x+A*q-B*r,y+A*r+B*q,z+d*cos(a)*cos(b),c]
  })
 }
 function form(p,m,c,rows,wrinkle=0,n=29){
  grid(p,m,n,rows.length-1,(u,v,i,j)=>{
   const [y,w,d,z=0,x=0,g=1]=rows[j]
   const a=(u-.5)*TAU,r=1+wrinkle*(.74*cos(a*9+4*v)+.39*sin(14*a-1.7*v))
   return [x+w*r*sin(a),y,z+d*r*cos(a),c,g*(.954+.062*random())]
  })
 }
 // Parallel transport keeps the seam of each pipe from twisting at bends.
 function tube(p,m,c,points,r,n=12,k=6,flat=1){
  let axis
  const frames=path(n,t=>{
   const pos=spline(points,t),dir=unit(add(spline(points,t+.002),spline(points,t-.002),-1))
   if(!axis||abs(axis[0]*dir[0]+axis[1]*dir[1]+axis[2]*dir[2])>.992)
    axis=abs(dir[2])<.9?[0,0,1]:[1,0,0]
   const side=unit(cross(dir,axis))
   axis=unit(cross(side,dir))
   return [pos,side,axis]
  })
  grid(p,m,k,n,(u,v,i,j)=>{
   const [q,s,b]=frames[j],a=u*TAU,h=typeof r==='function'?r(v):r
   return [...add(add(q,s,h*sin(a)),b,h*flat*cos(a)),c,.926+.074*cos(5*a+v*4)]
  })
 }
 const loop=(p,m,c,f,r,n=26,k=5)=>tube(p,m,c,path(n,f),r,n,k)
 const torso=group(root,'Gabriel / shoulders',0,112,15)
 const head=group(torso,'Gabriel Vega / head',0,658,11)
 const sections=[
  [-117,9,59,30,9],[-113,31,89,20,-11],[-105,48,96,13,-29],[-92,61,96,8,-48],
  [-75,70,96,1,-65],[-57,71,94,-1,-79],[-35,73,93,3,-92],[-17,78,92,3,-104],
  [2,76,87,-2,-111],[20,74,93,-3,-113],[40,72,89,-5,-111],[61,70,82,-6,-104],
  [80,65,70,-7,-97],[98,54,53,-8,-77],[112,39,35,-10,-58],[121,23,19,-10,-41],[125,1,-8,-9,-11]]
 function profile(y,k){
  let j=1
  while(j<sections.length-1&&y>sections[j][0])j++
  const a=sections[j-1],b=sections[j],h=b[0]-a[0],v=clamp((y-a[0])/h)
  const prev=sections[max(0,j-2)],next=sections[min(sections.length-1,j+1)]
  return mix(a[k],b[k],v*v*(3-2*v))+h*v*(1-v)*((1-v)*(b[k]-prev[k])/(b[0]-prev[0])-v*(next[k]-a[k])/(next[0]-a[0]))
 }
 function face(x,y){
  const u=x/profile(y,1),a=abs(x),w=x+1.31*peak(y,-19,14)-.92*peak(y,-35,8)
  return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.441)
   +(9.29+.016*x)*peak(a,46,17)*peak(y,-23,16)-5.1*peak(a,48,17)*peak(y,-51,16)
   -9.22*peak(a,31,17)*peak(y,0,9.4)+10.11*peak(a,23,24)*peak(y,13+.021*x,7.5)
   +3.74*peak(a,31,15)*peak(y,-11,4.2)-2.4*peak(a,29,14)*peak(y,-15,2.74)
   +20.27*peak(w,0,10.82)*peak(y,-17,26.2)+21.66*peak(w,0,13.1)*peak(y,-34,10.47)
   +12.29*peak(abs(w),14.2,6.91)*peak(y,-37.17-.039*x,7.43)
   -5.48*peak(abs(w),14.1,6.12)*peak(y,-41.02-.04*x,2.81)
   -2.82*peak(w,0,4.91)*peak(y,-49,7.31)-4.84*peak(a,22-(y+40)*.48,3.3)*peak(y,-53,23)
   +7.42*peak(a,8,21)*peak(y,-62,15.4)-3.5*peak(y,-82,4.18)*peak(x,0,23)
   +5.29*peak(y,-101,12)*peak(x,0,24)-1.99*peak(y,-103,7.21)*peak(x,-1.47,4.47)
 }
 const bust=grid(head,skin,108,96,(u,v)=>{
  const theta=TAU*(u-.5),a=theta-.59*sin(theta),y=-117+242*v,x=profile(y,1)*sin(a),s=abs(x)
  if(cos(a)<0)return [x,y,mix(profile(y,3),profile(y,4),-cos(a)),tan,.83]
  const flush=dye(tan,0xb74b36,.196*peak(s,39,22)*peak(y,-24,22)+.21*peak(x,0,19)*peak(y,-34,11))
  const eyes=dye(flush,0x42232b,.43*peak(s,32,17)*peak(y,-9,12)+.34*peak(s,31,23)*peak(y,5,9))
  const beard=dye(eyes,0x705c4d,ramp(-y,38+37*peak(s,0,41),85)*(.42+.39*random()))
  const colour=dye(beard,light,.12*peak(s,44,18)*peak(y,-24,10)+.11*peak(x,0,9)*peak(y,-23,18))
  const f=1-.15*ramp(y,61,88)-.37*ramp(-y,103,118)-.36*peak(s,13,11)*peak(y,-43,4)
    -.23*peak(s,23-.37*(y+42),3.65)*peak(y,-54,16)-.21*peak(y,-82,6)*peak(s,0,23)
  return [x,y,face(x,y),colour,f*(.929+.102*random())]
 },false,'Gabriel Vega / portrait')
 const jaw=[],neutral=bust.attributes.position.array.slice()
 for(let i=0;i<neutral.length;i+=3){
  const x=neutral[i],y=neutral[i+1],front=ramp(neutral[i+2],12,72)
  const d=front*ramp(-y,62,91),lift=front*peak(abs(x),33,19)*peak(y,-49,24)
  if(d+lift>.003)jaw.push([i,d,lift])
 }

 function put(g,i,x,y,z){
  const a=g.attributes.position.array
  a[i*3]=x;a[i*3+1]=y;a[i*3+2]=z
 }
 function refresh(g){
  g.attributes.position.needsUpdate=true
  g.computeVertexNormals()
 }
 const sockets=[]
 for(const s of signs){
  ellipsoid(head,skin,tan,74*s,-7,-3,14,36,17,-.13*s)
  ellipsoid(head,skin,shadow,78*s,-6,10,5.71,19,5.1)
  tube(head,skin,light,[[s*74,7,12],[s*79,18,11],[s*84,7,10],[s*82,-13,13],[s*77,-23,9]],1.71,16)
  grid(head,skin,16,4,(u,v)=>{
   const x=.8+s*(5.32+13.2*u),y=-42.01-.04*x+2.88*sin(u*PI)+4.21*(v-.53)*sin(u*PI)
   return [x,y,face(x,y)+.61,0x2b1517]
  },s<0)
  for(let i=0;i<2;i++){
   const crease=path(15,t=>{
    const x=s*(16+(33-i*14)*t),y=-9.93-4.91*sin(t*PI)+1.8*t-2.97*i
    return [x,y,face(x,y)+.23]
   })
   tube(head,skin,dye(shadow,tan,.63+i*.12),crease,.33,16,4)
  }
  for(let i=0;i<19;i++){
   const x=s*(19+random()*39),y=-16-19*random()+.072*abs(x),r=.23+random()**3
   ellipsoid(head,skin,dye(0x4c2921,tan,.35+random()*.46),x,y,face(x,y)+.34,r,r*.93,.25,.16,6,3)
  }
  const brow=group(head,'Brow '+s,s*32,15)
  function ridge(t){
   const x=s*(8.8+47.61*t),y=12+4.43*sin(2.42*t)+.26*cos(9*t)-22*t*(t-.49)**2+(s>0?2.35:-.31)
   return [x-s*32,y-15,face(x,y)+1.61]
  }
  grid(brow,locks,39,5,(u,v)=>{
   const [x,y,z]=ridge(u),r=(1.01+1.39*(1-u))*(.71+.34*sin(1.2*PI*u))
   return [x,y+(v-.5)*4.03*r*ramp(u,0,.114)*ramp(u,1,.867),z+.89*sin(PI*v),
     dye(hair,smoke,.17+.23*abs(2*v-1))]
  },s<0)
  for(let j=0;j<32;j++){
   const v=j/32,[x,y,z]=ridge(v),q=random()*2.3-1.29
   if(s<0&&abs(v-.37)<.03)continue
   tube(brow,locks,dye(hair,white,random()**4*.69),
    [[x,y-2*(1-v)+q,z],[x+s*(1+v),y+.36+q,z+1.51],[x+s*(2.6+v),y+2.55-3.64*v+q,z]],.35,3,4)
  }
  // The lid edges also bound the visible eye. Its painted iris tracks
  // independently of the head and stays occluded through a blink.
  const n=32,k=10,L=n+1
  const eye=grid(head,gloss,n,k,()=>[0,0,0,0xfff4e4],s<0,'Eye '+s)
  const rims=signs.map((side,j)=>grid(head,skin,n,5,(u,v,i,q)=>[0,0,0,
   (j?[0x160c0e,0x271414,shadow,0x6d392e,shadow,tan]:[shadow,0x6a382c,tan,0x8f4b34,0x884531,tan])[q]],
   side*s<0,'Lid '+s+' '+side))
  const columns=path(n,u=>{
   const t=2*u-1,x=(31.51+t*15.82)*s,y=.38*t-1.42,a=max(0,1-t*t)**.67
   const hi=y+9.82*a+.2,lo=y-8.93*a-.16
   return {x,y,a,z:face(x,y),hi,lo,base:[face(x,lo),face(x,hi)]}
  })
  const iris=dye(0x302320,0x8a643b,.49),sclera=color(0xd1bcb1),pupil=color(0x100c0f),catchlight=color(0xfff9e6)
  sockets.push((h,v,open,lift,down)=>{
   brow.position.y=15+3.56*lift+1.61*down
   brow.rotation.z=-s*(.137*lift+.148*down)
   for(let i=0;i<=n;i++){
    const {x,y,a,z,lo,hi,base}=columns[i]
    const top=y+a*(-2.11+7.88*open+.58*v),bottom=y+a*(-2.11-2.91*open+.58*v)
    for(let j=0;j<=k;j++){
     const f=j/k,p=j*L+i,Y=mix(bottom,top,f),u=x-s*31.91-2.97*h,b=Y-1.47*v+1.64
     put(eye,p,x,Y,z+1.13+a*(4.22-1.37*(2*f-1)**2))
     const r=hypot(u,b)
     const c=hypot(u+1.57,b-1.42)<1.03||hypot(u-2.67,b+.68)<.58?catchlight:
      r<3.07||r>5.71&&r<6.55?pupil:r<6.55?iris:sclera
     const gain=c===catchlight?1.91:(.87-.4*f**3-.13*(1-f)**4)*(.69+.31*a)
     const attr=eye.attributes.color.array
     for(let q=0;q<3;q++)attr[p*3+q]=c[q]*gain
    }
    for(let r=0;r<2;r++)for(let j=0;j<=5;j++){
     const f=[0,.18,.41,.67,.81,1][j]
     put(rims[r],j*L+i,x,mix(r?top:bottom,r?hi:lo,f),
      mix(z+1.2+a*(r?3.49:3.11),base[r]+.17,f)+sin(f*PI)*a*(r?1.43:.76))
    }
   }
   eye.attributes.color.needsUpdate=true
   refresh(eye);refresh(rims[0]);refresh(rims[1])
  })
 }
 ellipsoid(head,skin,0x4c221a,-47,-36,face(-47,-36)+.23,1.6,1.73,.51)
 const lipColours=[tan,shadow,0x9c5244,0xaf6753,0xb77261,0x934f3d,0x401919,0x170e11,
  0x261214,0xd3b7a4,0x562c25,shadow,0x995341,0x884536,shadow,tan]
 const lips=grid(head,skin,40,15,(u,v,i,j)=>[0,0,0,lipColours[j],.63+.37*sin(u*PI)],false,'Gabriel / articulation')
 const trim=signs.map(s=>grid(head,locks,31,6,(u,v,i)=>[0,0,0,dye(hair,white,.07+.39*random()+.29*(i%4===0))],s<0,'Trim '+s))
 const depthTable=Array.from({length:41},(_,i)=>Array.from({length:58},(_,j)=>face(i,j-99)))
 function rolling(x,y){
  const a=clamp(abs(x),0,39),b=clamp(y+99,0,56),i=a|0,j=b|0
  const A=depthTable[i],B=depthTable[i+1]
  return mix(mix(A[j],A[j+1],b-j),mix(B[j],B[j+1],b-j),a-i)
 }
 function say(open,round,smile){
  const z=[.15,1.48,3.36,5.21,5.03,3.26,1.28,.54,.63,1.04,1.86,2.41,4.64,4.21,1.09,.14]
  for(let i=0;i<=40;i++){
   const t=i/20-1,u=abs(t),x=t*(30.9-5.43*round+3.74*smile)
   const f=max(0,1-t*t)**.8,line=-62.44+smile*(8.74*u*u-2.97*t)-1.12*u*u+.38*t
   const a=line+2.57*open*f,b=line-10.74*open*f
   const hi=a+f*(6.64+peak(u,.299,.211)*1.66+round),lo=b-f*(8.48+round)
   const y=[lo-2,lo,mix(lo,b,.28),mix(lo,b,.53),mix(lo,b,.74),mix(lo,b,.9),b-.21,b,
    mix(b,a,.56),mix(b,a,.85),a,a+.21,mix(a,hi,.38),mix(a,hi,.67),hi,hi+1.7]
   for(let j=0;j<16;j++)put(lips,j*41+i,x,y[j],rolling(x,y[j])+.63+f*(z[j]+2.37*round)+.74*smile*u)
  }
  refresh(lips)
  for(let k=0;k<2;k++){
   const m=trim[k],s=signs[k]
   for(let i=0;i<=31;i++)for(let j=0;j<=6;j++){
    const u=i/31,v=j/6,p=sin(u*PI)**.5
    const x=s*(.51+u*(35.2-3.77*round)+.68*sin(u*6)-2.18*v*u)
    const y=-56.91-7.39*u**3+.86*peak(u,.26,.28)+v*(6.51+3.41*p-2.84*u)+.51*sin(2.77*i+1.3*v)
     +(1-.86*v)*(2.53*open*(1-u*u)+smile*(8.24*u*u-3.02*u*s))
    put(m,j*32+i,x,y,rolling(x,y)+.89+2.86*(1-v)*(1-u)+p*(3.74*sin(PI*v)+1.31+round))
   }
   refresh(m)
  }
  const a=bust.attributes.position.array
  for(const [i,d,w] of jaw){
   a[i+1]=neutral[i+1]-7.83*d*open+3.87*w*smile
   a[i+2]=neutral[i+2]+1.48*w*smile-1.29*d*open
  }
  bust.attributes.position.needsUpdate=true
 }

 // Fold lines follow the surface, with a highlight on the lower lip
 // of each crease. A few sun spots, the split eyebrow and grey whiskers
 // keep their positions on every reload.
 function fold(xy,r=.42,length=19){
  for(const k of [0,1]){
   tube(head,skin,k?dye(light,tan,.49):dye(shadow,tan,.34),path(length,t=>{
    const [x,Y]=xy(t),y=Y-k*r*1.5
    return [x,y,face(x,y)+.24]
   }),t=>r*(.09+.91*max(0,sin(PI*t))**.54),length,4)
  }
 }
 for(let j=0;j<4;j++)fold(t=>{
  const x=(t-.5)*(85-7*j)
  return [x,30+8.2*j+.86*sin(.18*x+.35*j)+.003*x*x-2.44*peak(x,0,18)]
 },.57,34)
 for(const s of signs){
  fold(t=>[s*(4.2+3*t),16+16*t],.73)
  for(let j=0;j<3;j++)fold(t=>[s*(43+t*(20-j)),.8-2*j-t*(6*j-4)+1.33*sin(PI*t)],.46)
  fold(t=>[s*(18+21*t+1.7*sin(t*PI)), -39-36*t],.68,22)
  fold(t=>[s*(31+6*t+2*sin(t*PI)),-64-18*t],.47)
  for(let i=0;i<13;i++){
   const x=s*(24+random()*38),y=18+random()*43,r=.31+1.31*random()**2
   ellipsoid(head,skin,dye(tan,shadow,.22+.33*random()),x,y,face(x,y)+.18,r,r*.87,.21,-.21,6,3)
  }
  for(let i=0;i<196;i++){
   const x=s*(3+58*random()),y=-106+random()*71
   if(abs(x)>profile(y-4,1)-4||y>-76+33*ramp(abs(x),29,60))continue
   const r=.21+.38*random(),color=dye(hair,white,random()**2*.71)
   tube(head,locks,color,path(3,t=>{
    const X=x+1.13*s*t,Y=y-3.34*t
    return [X,Y,face(X,Y)+.34+.5*sin(PI*t)]
   }),t=>r*(1-.92*t),3,3)
  }
 }
 // Receding hairline with distinct temple grey and a loose brushed crown.
 function hairline(a){
  const q=cos(a)
  return 79-127*ramp(q,.72,-.55)-16*ramp(q,-.36,-1)+12*peak(q,.74,.13)-13*peak(q,.23,.13)
   -9*peak(q,1,.08)+2.4*sin(7*a)
 }
 function scalp(a,y,d){
  const x=profile(y,1)*sin(a),q=cos(a),v=ramp(y,35,125)
  const z=q>0?face(x,y):mix(profile(y,3),profile(y,4),-q)
  return [x+sin(a)*d*(1-v**3),y+d*(.01+v),z+q*d*(1-v**3)]
 }
 grid(head,locks,83,25,(u,v)=>{
  const a=TAU*(u-.5)
  return [...scalp(a,mix(hairline(a),125,v),4.9-.25*cos(a*43+v*7)-4.1*(1-v)**19),
   dye(hair,white,.031+.16*random()+.23*(1-v)*peak(abs(a),1.51,.75))]
 })
 for(let i=0;i<108;i++){
  const a=TAU*(i/108-.5),h=hairline(a)
  const grey=clamp(.01+.47*random()**3+.24*peak(abs(a),1.51,.51))
  const width=2.5+1.1*random()
  tube(head,locks,dye(hair,white,grey),path(9,t=>{
   const u=a+.317*t*(a<0?-1:1)+.049*sin(TAU*t+1.84*a)
   return scalp(u,mix(h-2,122,t),5.1+1.84*sin(t*PI))
  }),t=>width*(.09+.91*max(0,sin(PI*t))**.51),13,5,.67)
 }
 for(let i=0;i<29;i++){
  const v=i/28
  tube(head,locks,dye(hair,white,.024+.42*random()**3),
   [[49,79+8*v,54-47*v],[33,101+14*v,58-63*v],[5,116+14*v,48-62*v],
    [-24,113+13*v,47-63*v],[-53,92+9*v,47-59*v],[-67,65+12*v,31-47*v]],
   t=>(2.8+1.32*sin(PI*v))*(.08+.92*max(0,sin(PI*t))**.42),16,5,.62)
 }
 for(const s of signs)for(let j=0;j<8;j++){
  const z=11+j*2.8
  tube(head,locks,dye(hair,white,.21+.47*random()),
   [[s*70,65,35],[s*76,35,z],[s*77,2,z+1],[s*73,-21,z+5]],t=>2.9*(1-.84*t*t),10,5)
 }
 // Narrow oval distance frames. The pupils remain visible through
 // neutral lenses. He turns to a voice before shifting his gaze.
 const lens=finish('Glass',.21)
 lens.transparent=true;lens.opacity=.082;lens.depthWrite=false
 const frame=0x835333,copper=0x7a4a2b
 for(const s of signs){
  function rim(a,k=1){
   const x=s*(36+28.3*k*cos(a)),y=-3.3+21.8*k*sin(a)
   return [x,y,108-.244*(abs(x)-36)+.095*y]
  }
  loop(head,steel,frame,t=>rim(TAU*t),1.43,46,7)
  tube(head,steel,piping,path(21,t=>add(rim(PI*t),[0,.44,.92])),.51,24,4)
  grid(head,lens,32,6,(u,v)=>[...rim(TAU*u,.004+.966*v),0x94bec0],s>0)
  tube(head,steel,frame,[[63*s,3,102],[71*s,4,93],[75*s,7,53],[78*s,13,17],[77*s,17,-2]],1.92,16,6)
  tube(head,cloth,leather,[[75*s,9,46],[78*s,14,19],[80*s,17,0],[80*s,8,-19],[80*s,-7,-22]],2.97,14,7)
  ellipsoid(head,steel,piping,s*64,3,102,4,3,2)
  ellipsoid(head,steel,copper,s*64,3,104,1.01,1.01,.9)
 }
 tube(head,steel,frame,[[-10,4,115],[-6,8,115],[0,10,116],[6,8,115],[10,4,115]],1.79,18,7)

 // Broad, repaired work jacket over a terracotta jumper.
 form(torso,skin,dye(tan,shadow,.19),[[419,85,85],[477,77,72],[503,65,64],[545,59,57],
   [569,56,62,0,0,.76],[601,58,63,0,0,.51],[622,62,65,0,0,.37]])
 const trunk=[[-80,183,122],[-32,189,123],[6,188,128],[84,183,133],[166,179,133],[219,177,130],
  [296,189,128],[351,199,131],[402,210,119],[433,204,109],[462,186,99],[486,149,86],[500,94,74],[504,67,62]]
 function chest(a,y,d=0){
  let k=1
  while(k<trunk.length-1&&trunk[k][0]<y)k++
  const l=trunk[k-1],r=trunk[k],q=clamp((y-l[0])/(r[0]-l[0]))
  const f=1+.013*sin(11*a+.014*y)+.011*cos(.024*y+6*a)+.019*sin(.091*y+a*3.8)*peak(y,159,89)
  return [(mix(l[1],r[1],q)*f+d)*sin(a),y,(mix(l[2],r[2],q)*f+d)*cos(a)]
 }
 grid(torso,cloth,54,38,(u,v)=>[...chest(u*TAU,mix(9,503,v)),rust])
 form(torso,cloth,rust,[[434,115,101],[482,103,92],[495,90,83],[506,73,67],[509,60,58],[493,51,49]],.011,44)
 loop(torso,cloth,0x444549,t=>[sin(TAU*t)*85,498,cos(TAU*t)*78],2.5,42)
 for(let j=-9;j<=9;j++)loop(torso,cloth,j%2?0x743420:0x9d4c36,t=>chest(j*.045,t*416+44,1.84),1.21,22,4)
 const arms=[],hands=[]
 for(const s of signs){
  grid(torso,cloth,32,38,(u,v)=>{
   const y=mix(6,497,v),a=.012+.586*ramp(y,287,489)+.11*ramp(y,469,497)
   return [...chest(s*mix(a,PI,u),y,5.7),sea,.96+.05*cos(v*47+u*69)]
  },s<0)
  function vest(u,v,d=15){
   const a=mix(.021+.85*ramp(v,.44,1),PI,u)
   const hem=-31+27*ramp(a,.37,1.28)-31*peak(a,.28,.21)+14*peak(a,0,.144)
   const y=mix(hem,464-137*peak(a,1.62,.49)+4*cos(a),v)
   return chest(s*a,y,d+2.26*sin(4*a+8*v)+1.27*cos(16*a+12*v))
  }
  grid(torso,cloth,43,46,(u,v)=>[...vest(u,v),dye(coat,sea,.14*random()+.08*cos(u*41+v*4)),.91+.08*sin(v*PI)],s<0)
  for(const [u,d,r,c] of [[0,16,3.97,deep],[.005,19,1.67,0x72908e],[.017,18,1,deep]])
   loop(torso,cloth,c,t=>vest(u,t*.837,d),r,37)
  for(const v of [0,.017])loop(torso,cloth,v?piping:deep,t=>vest(t,v,18),v?1.53:3.12,39)
  const yoke=[
   [[94,329,137],[153,331,108]],[[112,394,128],[174,390,99]],[[104,447,111],[177,443,87]],
   [[97,487,85],[164,474,65]],[[86,505,31],[162,493,28]],[[89,504,-21],[163,492,-22]],
   [[96,494,-54],[171,479,-61]],[[102,458,-104],[181,441,-81]],[[105,395,-118],[183,391,-104]],[[96,341,-128],[161,348,-109]]]
  function across(t,j,pad=0){
   const [a,b]=yoke[j],d=pad+2.2*sin(PI*t)
   return [s*mix(a[0],b[0],t),mix(a[1],b[1],t)+d*sin(j*PI/9),mix(a[2],b[2],t)+d*cos(j*PI/9)]
  }
  grid(torso,cloth,8,9,(u,v,i,j)=>[...across(u,j),coat],s<0)
  for(const u of [.95,1])tube(torso,cloth,u===1?deep:sea,yoke.map((_,j)=>across(u,j,1.19)),u===1?2.52:1.48,22)
  ellipsoid(torso,steel,piping,...across(.94,0,4),5,5,4)
  const inner=[[15,330,144],[46,388,146],[75,452,112],[67,504,71],[73,518,22],[79,517,-29],[39,509,-76],[0,509,-81]]
  const outer=[[20,327,151],[129,383+13*s,138],[127,456,115],[111,491,81],[106,496,6],[112,489,-42],[65,470,-91],[0,471,-112]]
  function lapel(u,j){
   const [x,y,z]=lerp(inner[j],outer[j],u)
   return [s*x,y,z+7*sin(u*PI)]
  }
  grid(torso,cloth,9,7,(u,v,i,j)=>[...lapel(u,j),dye(sea,0x617678,.39+.42*sin(u*PI))],s<0)
  for(const t of [.94,1])tube(torso,cloth,t===1?deep:0x899785,inner.map((_,j)=>lapel(t,j)),t===1?3.58:1.31,17)
  grid(torso,cloth,15,5,(u,v)=>[...chest(s*(.2+.84*u),53+u*27+31*v,22),deep],s<0)
  loop(torso,cloth,piping,t=>chest(s*(.2+.84*t),81+t*27,24),1.61,16)
  tube(torso,steel,silver,[[s*68,511,-6],[s*68,510,39],[s*51,489,83],[s*42,458,105],
   [s*27,403,129],[s*15,358,143],[s*3,317,152]],1.94,34)
  const pocket=(u,v,d=19)=>chest(s*(.345+.655*u),232+v*65+4*sin(PI*u)+u*11,d)
  grid(torso,cloth,13,6,(u,v)=>[...pocket(u,v),sea],s<0)
  for(const v of [0,.71,1])loop(torso,cloth,v===.71?0x78938a:deep,t=>pocket(t,v,22),v===.71?.84:2.12,19)
  ellipsoid(torso,steel,copper,...pocket(.48,.811,24),5,5.4,4.8)
  const right=s>0
  const up=group(torso,'Worn shoulder '+s,s*197,400,7)
  const elbow=group(up,'Elbow '+s,s*42,right?-262:-307,right?56:62)
  const hand=group(elbow,'Hand '+s,right?25:70,right?40:45,right?202:211)
  arms.push({s,up,elbow});hands.push(hand)
  const upper=t=>[s*(42*(1-t)+6*sin(PI*t)),mix(elbow.position.y,55,t),mix(elbow.position.z,-3,t)]
  tube(up,cloth,coat,path(8,upper),t=>(61+14*sin(PI*t)+2.72*sin(t*34))*(1-.88*ramp(t,.81,1)),26,18,1.066)
  ellipsoid(up,cloth,coat,s*42,elbow.position.y,elbow.position.z,62,61,63)
  for(const u of [.18,.57])loop(up,cloth,sea,t=>add(upper(u),[(65+9*u)*cos(TAU*t),9*sin(TAU*t),(68+8*u)*sin(TAU*t)]),2.6,23)
  tube(up,cloth,0x547170,path(8,t=>add(upper(t*.77),[s*(61+13*sin(t*2.41)),1,19])),1.64,24,4)
  const w=[hand.position.x,hand.position.y,hand.position.z]
  const lower=t=>add(lerp([0,0,0],w,t),[3*s*sin(t*PI),4*sin(PI*t),0])
  tube(elbow,cloth,coat,path(8,t=>lower(.89*t)),t=>mix(62,44,t)+3.8*sin(37*t),25,19)
  tube(elbow,cloth,sea,path(6,t=>lower(.644+.233*t)),t=>49+4*sin(t*PI)+1.4*cos(t*13),12,22)
  for(const t of [.661,.714,.858])loop(elbow,cloth,t===.714?0x67817b:deep,a=>add(lower(t),[sin(a*TAU)*52,cos(a*TAU)*53,-cos(a*TAU)*8]),2.08,31,5)
  tube(elbow,skin,tan,[lower(.789),lower(.974),lower(1.064)],t=>mix(39,33,t),9,16,.9)
  if(!right){
   loop(hand,cloth,leather,t=>[35*cos(TAU*t),31*sin(TAU*t),-9],6.21,31,8)
   ellipsoid(hand,steel,piping,-6,30,-9,17,7,18)
   ellipsoid(hand,cloth,ink,-6,36,-9,14,3,15)
   tube(hand,steel,white,[[-13,39,-13],[-6,40,-9],[0,39,-17]],1.28,5)
   ellipsoid(hand,skin,tan,6,-5,31,41,23,54,.16,20,12)
   for(let i=0;i<4;i++){
    const x=-22+18*i,z=[114,128,138,133][i]
    const finger=[[x,-6,47],[x+2,-7,75],[x+6,-17,z-28],[x+9,-29,z-9],[x+8,-46,z]]
    tube(hand,skin,tan,finger,t=>(i?9.32:8.45)*(1-.13*t+.069*cos(17*t)),13,8)
    ellipsoid(hand,skin,tan,...finger[4],7.4,8,8)
    ellipsoid(hand,skin,dye(tan,light,.66),x+8,-42,z+6.6,5.1,7.18,2)
    tube(hand,skin,dye(tan,shadow,.23),[[x*.6,14,6],[x,16,26],[x+1,12,47],[x+3,3,74]],1.01,10,5)
    if(i===1)loop(hand,steel,piping,t=>[x+3+10*cos(TAU*t),-9+10*sin(TAU*t),81+3*sin(TAU*t)],2.38,22)
   }
   tube(hand,skin,tan,[[29,-10,13],[44,-16,38],[58,-17,57],[64,-24,76]],t=>14-t*4,12,9)
   ellipsoid(hand,skin,tan,64,-24,76,10,10,11)
  }else{
   ellipsoid(hand,skin,tan,9,0,38,32,42,55,-.23,20,13)
   for(let i=0;i<4;i++){
    const y=23-16*i,z=66-i*2
    const finger=[[8,y,z-22],[21,y+1,z],[37,y,z+9],[49,y-2,z+5],[54,y-4,z-8],[45,y-5,z-19]]
    tube(hand,skin,tan,finger,t=>(i===3?7.4:8.51)*(1+.087*cos(PI*t*4)-.21*t),13,8)
    ellipsoid(hand,skin,tan,...finger[5],6.5,6.9,7)
    ellipsoid(hand,skin,dye(tan,light,.47),50,y-5,z-15,3.1,4.6,5.7)
   }
   tube(hand,skin,tan,[[4,21,16],[16,37,37],[27,41,56],[44,38,75],[55,30,77]],t=>14-4*t,18,11)
   ellipsoid(hand,skin,tan,55,30,77,11,10,11)
   ellipsoid(hand,skin,dye(tan,light,.73),55,35,84,6,5,3)
  }
 }
 for(const y of [61,127,193,249]){
  const p=chest(.051,y,23)
  ellipsoid(torso,steel,piping,...p,9.1,9.1,6.1)
  ellipsoid(torso,cloth,leather,...add(p,[0,0,5]),4.3,4.3,1.8)
 }
 const badge=group(torso,'Retired fitter badge',-103,258,128)
 badge.rotation.y=-.518
 ellipsoid(badge,cloth,deep,0,0,0,34,19,6)
 for(let i=0;i<3;i++)tube(badge,steel,piping,[[-13,-10+6*i,6],[0,-2+6*i,6.9],[13,-10+6*i,6]],1.57,7)
 for(const s of signs)ellipsoid(badge,steel,piping,s*24,0,5.1,2,2,1.2)
 const badgeRing=group(torso,'Old locker key',0,304,154)
 loop(badgeRing,steel,silver,t=>[12.56*sin(t*TAU),12.56*cos(t*TAU),0],3.46,26,7)
 tube(badgeRing,steel,piping,[[0,-11,0],[0,-36,2],[8,-36,2]],3.54,8)
 // The seat and feet stay still when he leans out. Hip fabric flattens
 // against the top of the stool, then breaks into folds over the knees.
 form(root,cloth,trouser,[[0,117,89,0],[5,164,117,4],[43,189,141,7],[81,196,149,11],[119,189,132,13],
  [147,174,117,19],[161,144,89,21]],.012,41)
 for(const s of signs){
  const thigh=[[-94,85,81,43,51],[-44,96,91,84,83],[5,97,92,92,91],[86,102,89,91,88],
    [149,110,86,84,84],[196,119,82,82,80],[226,127,76,79,74],[253,133,55,78,81],
    [297,140,36,76,83],[356,149,15,74,81],[398,152,1,74,79],[436,154,-8,67,73],[467,155,-16,51,59],[483,155,-23,21,27]]
  grid(root,cloth,28,25,(u,v)=>{
   const [z,x,y,w,h]=spline(thigh,v),a=u*TAU
   const r=1+.023*cos(8*a+z*.046)+.014*sin(17*a-z*.09)
   return [x*s+w*r*sin(a),z<230?max(.1,y+h*r*cos(a)):y+h*r*cos(a),z,trouser,.76+.25*cos(a)]
  },true)
  for(const q of [-1,1]){
   tube(root,cloth,q===1?0x515257:ink,thigh.slice(2,-2).map(([z,x,y,w])=>[s*(x+w),y+q*2,z]),1.19,22,4)
  }
  const shoe=group(root,'Work shoe '+s,161*s,-580,354+s*21)
  shoe.rotation.y=s*.113
  const shin=group(root,'Trouser cuff '+s,0,-580,0)
  const rows=[[104,60,71],[137,68,84],[155,62,73],[182,65,77],[227,62,71],[289,66,73],
    [339,69,81],[413,72,86],[448,68,78],[475,73,85],[498,66,79],[524,70,73],[570,69,71],[605,49,59],[628,18,22]]
  const leg=(y,w,d)=>[y,w,d,mix(shoe.position.z,406,ramp(y,151,573)),s*mix(161,153,y/610)]
  form(shin,cloth,trouser,rows.map(row=>leg(...row)),.038,27)
  for(const y of [132,153,462,492])loop(shin,cloth,y===153?0x57555a:ink,t=>{
   const [h,w,d,z,x]=leg(y,67,75)
   return [x+w*sin(TAU*t),h+6*sin(TAU*t),z+d*cos(TAU*t)]
  },1.45,24)
  form(shoe,cloth,leather,[[21,69,138,57],[43,72,136,55],[65,67,132,53],[76,66,118,49],[101,60,97,34],[131,56,82,8],[164,61,74,4]],.012)
  form(shoe,cloth,ink,[[0,2,2,60],[0,67,141,61],[7,72,145,61],[24,72,145,61],[31,71,141,59]])
  loop(shoe,cloth,0x825639,t=>[71*sin(TAU*t),30,59+142*cos(TAU*t)],2.18,35)
  for(let j=0;j<4;j++){
   const y=84+j*11,z=159-j*16
   tube(shoe,cloth,0x33211a,[[-40,y,z-14],[0,y+3,z+2],[40,y,z-14]],3.3,9)
   for(const q of signs)ellipsoid(shoe,steel,copper,42*q,y,z-14,5,4,5,0,7,4)
  }
 }
 // Old hinged spring punch. The jaws clear the hand at local +X.
 const punch=group(hands[1],'Vega / ticket punch',51,12,90)
 const levers=[]
 for(const s of signs){
  const arm=group(punch,'Punch lever '+s)
  levers.push(arm)
  const line=[[21+s*5,41-s*4,18],[17+s*11,37-s*7,16],[11+s*9,18-s*4,8],[0,0,0],
    [-8-s*9,-18,-13],[-19-s*12,-36,-22],[-26-s*13,-63,-37],[-26-s*11,-73,-45]]
  tube(arm,steel,s===1?copper:silver,line,5.68,23,8)
  tube(arm,cloth,s<0?leather:ink,line.slice(4),7.32,12,7)
  tube(arm,steel,piping,[line[0],[24,41,18]],4.06,5,8)
  ellipsoid(arm,steel,silver,...line[0],6,5.1,6)
 }
 loop(punch,steel,silver,t=>[-19+22*t,-24+3.7*sin(t*TAU*6),-15+3.7*cos(t*TAU*6)],1.1,41,5)
 ellipsoid(punch,steel,piping,0,0,3,10.2,10.2,5)
 ellipsoid(punch,steel,ink,0,0,8,4.3,4.3,1.1)
 tube(punch,steel,silver,[[-2,-2,9],[2,2,9]],.82,3,4)
 group(punch,'Punch contact',24,41,18)
 group(head,'Eye midpoint',0,-2,83)
 group(head,'Portrait target',0,-39,87)
 // Short whiskers and smile lines share the jaw displacement. Static
 // scalp, frame and ear vertices are excluded from the moving subset.
 const tracking=[]
 for(const [part,map] of batches)for(const row of map.values()){
  const geometry=build(row)
  if(part!==head||row.m!==locks&&row.m!==skin)continue
  const attr=geometry.attributes.position,points=[]
  for(let i=0;i<attr.array.length;i+=3){
   const x=attr.array[i],y=attr.array[i+1],z=attr.array[i+2]
   if(y>-36||z<39)continue
   const front=ramp(z,12,72),d=front*ramp(-y,62,91),lift=front*peak(abs(x),33,19)*peak(y,-49,24)
   if(d+lift>.003)points.push([i,y,z,d,lift])
  }
  if(points.length)tracking.push({attr,points})
 }
 batches.clear()
 rgbCache.clear()

 function update(t=0,act={}){
  t=Number.isFinite(t)?t:0
  const talk=+!!act?.talking,tested=+!!act?.tested,privateTalk=+!!act?.private,carried=+!!act?.carried
  const reach=typeof act?.reach==='boolean'?+act.reach:clamp(act?.reach)
  const breath=sin(t*1.33+.137*cos(t*.82)),beat=t*2.88+.068*sin(t*2.41)
  const amplitude=talk*(.24+.76*ramp(sin(beat*1.03)+.23*cos(beat*.8),-.71,-.17))
  const open=amplitude*abs(sin(PI*beat))**1.28*(.68+.26*sin(beat*1.88))
  const smile=.16+.124*carried-.18*privateTalk+.046*cos(t*1.74)+.073*talk
  const clock=t/4.167-Math.floor(t/4.167)
  const blink=peak(clock,.654,.017)+.83*peak(clock,.709,.014)*ramp(sin(.52*t+.42),.24,.77)
  const thought=privateTalk*.52+tested*.16+.35*reach
  const nod=.016*sin(t*.94)+(.021+.019*privateTalk)*talk*sin(beat*.83)
  const listen=sin(t*.73+.4)*.035
  for(const drive of sockets)drive(.19+.069*sin(.91*t),-.12-.27*thought,
    clamp(.802-blink-.087*thought,.024,1),.29*open+.123*sin(t*1.54),thought)
  say(open,open*ramp(cos(1.61*beat),.05,.79),smile)
  for(const {attr,points} of tracking){
   for(const [i,y,z,d,w] of points){
    attr.array[i+1]=y-7.83*d*open+3.87*w*smile
    attr.array[i+2]=z+1.48*w*smile-1.29*d*open
   }
   attr.needsUpdate=true
  }
  torso.position.y=112+2.71*breath-3.4*reach
  torso.rotation.set(.074+.008*breath+.027*privateTalk+.021*reach,
   .011+.004*sin(t*.83)+.018*reach,-.004-.003*sin(t*.71))
  head.position.y=658+1.1*breath
  head.rotation.set(-.012+nod+.045*tested+.065*privateTalk+.13*reach,
   .192+listen+.074*talk+.212*reach-.051*privateTalk,.014*sin(t*.8)-.029*privateTalk)
  badgeRing.rotation.set(.067*breath,0,.04*sin(t*1.21)+.08*reach)
  const press=reach*(.67+.32*sin(t*3.54))+.12*tested
  for(const {s,up,elbow} of arms){
   const use=s>0?1:0
   up.rotation.set(-use*(.202*reach+.02*tested),use*.021*reach,.009*breath*s)
   elbow.rotation.set(use*(.169*reach+.013*breath+.051*privateTalk-.084*carried),
    use*.051*reach,-use*.05*reach)
  }
  hands[0].rotation.x=.04*breath
  hands[1].rotation.set(.017*breath+.082*reach,-.032+.122*reach,-.063*reach)
  punch.rotation.z=-.054+.049*tested+.032*breath
  levers[0].rotation.z=-.081*press
  levers[1].rotation.z=.081*press
 }
 update()
 return {root,eyeHeight,update,dispose(){
  if(root.parent)root.parent.remove(root)
  for(const x of owned)x.dispose()
  owned.clear()
 }}
}
