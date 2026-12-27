import * as T from 'three'

// Miles Vega at Low Tide, portable performance rig. Local millimetres,
// +Z towards the audience. All geometry, colour and poses are local.
export function makeMiles76() {
 const {sin,cos,abs,exp,sqrt,hypot,min,max,PI}=Math, TAU=2*PI, signs=[-1,1]
 const mix=(a,b,p)=>a+(b-a)*p
 const clamp=(x,a=0,b=1)=>Number.isFinite(x)?max(a,min(b,x)):0
 const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 const peak=(x,a,b)=>exp(-(((x-a)/b)**2))
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const add=(a,b,r=1)=>a.map((v,i)=>v+r*b[i])
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>{const h=hypot(...a)||1;return a.map(v=>v/h)}
 const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 let seed=762859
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
 const tan=0xa76545,shadow=0x572621,light=0xd9946c,ink=0x201b1d,hair=0x1e1717
 const rust=0x923924,piping=0xe0b373,sea=0x76b2b2,trouser=0x293039,silver=0xabc3cd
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
 const root=group(null,'Miles Vega'),eyeHeight=1.672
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
 const torso=group(root,'Miles / shoulders',0,1000)
 const head=group(torso,'Miles Vega / head',0,672,18)
 const sections=[
  [-117,3,55,30,9],[-113,27,91,20,-11],[-105,45,99,13,-29],[-92,57,97,8,-48],
  [-75,68,96,1,-65],[-57,69,95,-1,-79],[-35,71,94,3,-92],[-17,78,92,3,-104],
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
   +(11.29+.016*x)*peak(a,46,17)*peak(y,-23,16)-3.7*peak(a,49,19)*peak(y,-56,18)
   -9.22*peak(a,31,17)*peak(y,0,9.4)+8.72*peak(a,23,24)*peak(y,13+.021*x,7.5)
   +2.57*peak(a,31,15)*peak(y,-11,4.2)-1.82*peak(a,29,14)*peak(y,-15,2.74)
   +20.27*peak(w,0,10.82)*peak(y,-17,26.2)+20.56*peak(w,0,12.3)*peak(y,-33,10.17)
   +12.29*peak(abs(w),14.2,6.91)*peak(y,-37.17-.039*x,7.43)
   -5.48*peak(abs(w),14.1,6.12)*peak(y,-41.02-.04*x,2.81)
   -2.82*peak(w,0,4.91)*peak(y,-49,7.31)-2.57*peak(a,22-(y+40)*.48,4.1)*peak(y,-53,23)
   +8.11*peak(a,8,21)*peak(y,-62,15.4)-3.5*peak(y,-82,4.18)*peak(x,0,23)
   +5.29*peak(y,-101,12)*peak(x,0,24)-1.99*peak(y,-103,7.21)*peak(x,-1.47,4.47)
 }
 const bust=grid(head,skin,122,104,(u,v)=>{
  const theta=TAU*(u-.5),a=theta-.59*sin(theta),y=-117+242*v,x=profile(y,1)*sin(a),s=abs(x)
  if(cos(a)<0)return [x,y,mix(profile(y,3),profile(y,4),-cos(a)),tan,.83]
  const flush=dye(tan,0xb74b36,.196*peak(s,39,22)*peak(y,-24,22)+.21*peak(x,0,19)*peak(y,-34,11))
  const eyes=dye(flush,0x42232b,.43*peak(s,32,17)*peak(y,-9,12)+.34*peak(s,31,23)*peak(y,5,9))
  const beard=dye(eyes,0x413636,ramp(-y,40+36*peak(s,0,41),87)*(.31+.34*random()))
  const colour=dye(beard,light,.12*peak(s,44,18)*peak(y,-24,10)+.11*peak(x,0,9)*peak(y,-23,18))
  const f=1-.28*ramp(y,42,68)-.37*ramp(-y,103,118)-.36*peak(s,13,11)*peak(y,-43,4)
    -.113*peak(s,23-.37*(y+42),3.65)*peak(y,-54,16)-.21*peak(y,-82,6)*peak(s,0,23)
  return [x,y,face(x,y),colour,f*(.929+.102*random())]
 },false,'Miles Vega / portrait')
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
  ellipsoid(head,skin,tan,74*s,-7,-3,13,32,16,-.13*s)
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
  for(let i=0;i<11;i++){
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
     dye(ink,s>0?tan:shadow,s>0?.87*peak(u,.714,.031):.23*abs(2*v-1))]
  },s<0)
  for(let j=0;j<32;j++){
   const v=j/32,[x,y,z]=ridge(v),q=random()*2.3-1.29
   if(s>0&&abs(v-.71)<.04)continue
   tube(brow,locks,dye(hair,shadow,.13+.31*random()),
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
  const iris=dye(0x382218,0x905e34,.63),sclera=color(0xd1bcb1),pupil=color(0x100c0f),catchlight=color(0xfff9e6)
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
 const lips=grid(head,skin,40,15,(u,v,i,j)=>[0,0,0,lipColours[j],.63+.37*sin(u*PI)],false,'Miles / articulation')
 const trim=signs.map(s=>grid(head,locks,31,6,(u,v,i)=>[0,0,0,dye(hair,0x895338,.044+.26*random()+.36*(i%5===0))],s<0,'Trim '+s))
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
    const x=s*(.51+u*(32.8-3.77*round)+.68*sin(u*6)-2.18*v*u)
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

 // Brushed waves grow from a short undercut. A loose lock hangs over
 // the hairline. The tapered sweeps have separate highlights.
 function hairline(a){
  const z=cos(a)
  return 63-ramp(z,.836,-.52)*122-14*ramp(z,-.46,-1)-8*peak(z,.25,.12)+5.3*peak(z,.8,.16)-4.8*peak(z,1,.11)+1.2*sin(a*9)
 }
 function scalp(a,y,d){
  const x=profile(y,1)*sin(a),q=cos(a),v=ramp(y,26,125)
  const z=q>0?face(x,y):mix(profile(y,3),profile(y,4),-q)
  return [x+sin(a)*d*(1-v**3),y+d*(.034+v),z+q*d*(1-v**3)]
 }
 grid(head,locks,78,26,(u,v)=>{
  const a=TAU*(u-.5)
  return [...scalp(a,mix(hairline(a),125,v),8.39-.43*cos(a*51+v*5)-7.6*(1-v)**22),dye(hair,0x674131,.072*random())]
 })
 function wave(points,r,tone,flat=1){
  const curve=u=>r*(.042+.958*sin(u*PI)**.52)
  tube(head,locks,dye(hair,0x623624,tone),points,curve,r>7?19:12,r>7?10:7,flat)
 }
 for(let i=0;i<47;i++){
  const a=TAU*(i/47-.5)
  wave(path(7,t=>{
   const u=a+.23*t*(a<0?-1:1)+.061*sin(TAU*t+1.56*a)
   return scalp(u,mix(hairline(u)-2,119,t),7.83+2.61*sin(t*PI))
  }),5.52+1.12*random(),.06+.081*random(),.79)
 }
 for(let i=0;i<10;i++){
  const v=i/9
  wave([[46,59+5*v,69-85*v],[38,81+24*v,82-105*v],[12,99+29*v,77-125*v],
    [-25,83+48*v,86-127*v],[-58,72+37*v,65-130*v],[-74,59+23*v,31-111*v],[-73,32+23*v,7-85*v]],
    12.6,.15+.116*random(),.92)
 }
 for(let i=0;i<5;i++){
  const v=i/4
  wave([[37,67+8*v,72-29*v],[59,86+6*v,56-28*v],[74,76+9*v,27-48*v],
    [84,45+13*v,13-68*v],[74,18+22*v,-22-49*v]],10.4,.071+.088*random(),.82)
 }
 wave([[41,81,77],[19,83,91],[-3,70,98],[-29,63,94],[-54,74,70],[-72,50,36]],8.9,.22,.79)
 wave([[14,77,89],[-17,58,96],[-43,54,83],[-58,66,64],[-69,51,41]],4.46,.19)
 for(const s of signs)wave([[s*69,62,42],[s*77,38,27],[s*79,16,22],[s*79,-18,21]],6.64,.041,.77)

 // A cotton camp shirt, T-shirt and piped waistcoat sit on the same
 // torso. The V and the armholes have their own changing cut lines.
 form(torso,skin,dye(tan,shadow,.19),[[419,85,85],[477,77,72],[503,65,64],[545,59,57],
   [569,56,62,0,0,.76],[601,58,63,0,0,.51],[622,62,65,0,0,.37]])
 const trunk=[[-80,183,122],[-32,185,125],[6,175,119],[84,162,108],[166,157,111],[219,165,116],
  [296,189,128],[351,199,131],[402,210,119],[433,204,109],[462,186,99],[486,149,86],[500,94,74],[504,67,62]]
 function chest(a,y,d=0){
  let k=1
  while(k<trunk.length-1&&trunk[k][0]<y)k++
  const l=trunk[k-1],r=trunk[k],q=clamp((y-l[0])/(r[0]-l[0]))
  const f=1+.013*sin(11*a+.014*y)+.011*cos(.024*y+6*a)+.019*sin(.091*y+a*3.8)*peak(y,159,89)
  return [(mix(l[1],r[1],q)*f+d)*sin(a),y,(mix(l[2],r[2],q)*f+d)*cos(a)]
 }
 grid(torso,cloth,54,38,(u,v)=>[...chest(u*TAU,mix(24,503,v)),ink])
 form(torso,cloth,ink,[[434,115,101],[482,103,92],[495,90,83],[506,73,67],[509,60,58],[493,51,49]],.011,44)
 loop(torso,cloth,0x444549,t=>[sin(TAU*t)*85,498,cos(TAU*t)*78],2.5,42)
 const arms=[]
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
  grid(torso,cloth,43,46,(u,v)=>[...vest(u,v),dye(rust,0xad603b,.14*random()+.08*cos(u*41+v*4)),.91+.08*sin(v*PI)],s<0)
  for(const [u,d,r,c] of [[0,16,3.97,0x4d2020],[.005,19,1.67,piping],[.017,18,1,0xc2784e]])
   loop(torso,cloth,c,t=>vest(u,t*.837,d),r,37)
  for(const v of [0,.017])loop(torso,cloth,v?piping:0x4e2120,t=>vest(t,v,18),v?1.53:3.12,39)
  const yoke=[
   [[94,329,137],[153,331,108]],[[112,394,128],[174,390,99]],[[104,447,111],[177,443,87]],
   [[97,487,85],[164,474,65]],[[86,505,31],[162,493,28]],[[89,504,-21],[163,492,-22]],
   [[96,494,-54],[171,479,-61]],[[102,458,-104],[181,441,-81]],[[105,395,-118],[183,391,-104]],[[96,341,-128],[161,348,-109]]]
  function across(t,j,pad=0){
   const [a,b]=yoke[j],d=pad+2.2*sin(PI*t)
   return [s*mix(a[0],b[0],t),mix(a[1],b[1],t)+d*sin(j*PI/9),mix(a[2],b[2],t)+d*cos(j*PI/9)]
  }
  grid(torso,cloth,8,9,(u,v,i,j)=>[...across(u,j),rust],s<0)
  for(const u of [.95,1])tube(torso,cloth,u===1?0x62281e:piping,yoke.map((_,j)=>across(u,j,1.19)),u===1?2.52:1.48,22)
  ellipsoid(torso,steel,piping,...across(.94,0,4),5,5,4)
  const inner=[[15,330,144],[46,388,146],[75,452,112],[67,504,71],[73,518,22],[79,517,-29],[39,509,-76],[0,509,-81]]
  const outer=[[20,327,151],[129,383+13*s,138],[127,456,115],[111,491,81],[106,496,6],[112,489,-42],[65,470,-91],[0,471,-112]]
  function lapel(u,j){
   const [x,y,z]=lerp(inner[j],outer[j],u)
   return [s*x,y,z+7*sin(u*PI)]
  }
  grid(torso,cloth,9,7,(u,v,i,j)=>[...lapel(u,j),dye(sea,0xa6d9d3,.39+.42*sin(u*PI))],s<0)
  for(const t of [.94,1])tube(torso,cloth,t===1?0x548888:0xc9e3d3,inner.map((_,j)=>lapel(t,j)),t===1?3.58:1.31,17)
  grid(torso,cloth,15,5,(u,v)=>[...chest(s*(.2+.84*u),53+u*27+31*v,22),0x732720],s<0)
  loop(torso,cloth,piping,t=>chest(s*(.2+.84*t),81+t*27,24),1.61,16)
  tube(torso,steel,silver,[[s*68,511,-6],[s*68,510,39],[s*51,489,83],[s*42,458,105],
   [s*27,403,129],[s*15,358,143],[s*3,317,152]],1.94,34)

  // Sleeves end above the elbow. Separate hand pivots let him turn the
  // imaginary spindle using his fingertips or point out the projection.
  const up=group(torso,'Upper sleeve '+s,s*194,395,-7)
  const low=group(up,'Elbow '+s,s*35,-311,2)
  const wrist=group(low,'Wrist '+s,0,-272,2)
  const fingers=group(wrist,'Knuckles '+s,0,-77,0)
  const index=group(wrist,'Index '+s,0,-77,0)
  arms.push({s,up,low,wrist,fingers,index})
  form(up,cloth,sea,[[-266,57,58,3,s*33],[-244,66,71,2,s*29],[-186,71,75,1,s*28],
   [-164,64,73,1,s*28,.74],[-147,71,75,1,s*26],[-96,73,83,2,s*22],[-61,75,87,1,s*11],
   [-31,75,89,0,s],[-4,72,86,-1,-s*6],[27,61,72,-2,-s*14],[51,45,57,-1,-s*29],[65,4,6,0,-s*52]],.034)
  form(up,cloth,0x8ab7b4,[[-266,64,66,5,s*31],[-255,74,76,4,s*31],[-219,77,78,2,s*30],
    [-212,74,74,1,s*30],[-207,67,68,1,s*29]],.029)
  for(const y of [-255,-247,-218])loop(up,cloth,y===-247?0xf7e5c6:0x4b7476,
   t=>[s*31+74*sin(t*TAU),y+4*cos(t*TAU),4+76*cos(t*TAU)],2.32,32)
  form(up,skin,tan,[[-344,13,16,3,s*35],[-325,48,48,2,s*35],[-292,53,56,0,s*34],[-232,58,63,0,s*32]])
  form(low,skin,tan,[[-288,30,32],[-256,34,37],[-227,35,42],[-195,38,44],[-159,41,47],
   [-122,47,54],[-64,52,57],[-28,53,61],[0,54,56],[31,45,43],[47,9,12]],.011)
  if(s<0){
   form(low,cloth,ink,[[-259,36,39],[-227,37,43]])
   ellipsoid(low,steel,silver,-37,-244,3,7,19,19)
   ellipsoid(low,cloth,ink,-42,-244,3,5,15,15)
  }
  form(wrist,skin,tan,[[-89,6,10,4],[-82,16,38,6],[-63,23,47,5],[-42,28,46,5],[-18,28,39],[0,34,38],[19,35,38]],.013,21)
  for(let i=0;i<4;i++){
   const z=-25+21*i,len=[54,68,76,66][i],hand=i===3?index:fingers
   const bend=(t,b=0)=>[s*(8-29*t*t+b),6-t*len,z+4*t+4*sin(PI*t)]
   grid(hand,skin,9,11,(u,v)=>{
    const t=1-v,r=(i?9.82:8.34)*(1-.14*t+.066*cos(t*15))*(1-.89*ramp(t,.91,1))
    const [x,y,z]=bend(t)
    return [x+r*sin(u*TAU),y,z+r*cos(u*TAU),tan,.82+.17*cos(u*TAU)]
   })
   ellipsoid(hand,skin,dye(tan,0xe7b697,.37),...bend(.83,8.71),2.51,7.13,5.38,-s*.43,8,5)
  }
  tube(wrist,skin,tan,[[-9*s,-29,25],[-17*s,-47,44],[-24*s,-66,58],[-22*s,-86,56]],12.6,11,8)
  ellipsoid(wrist,skin,tan,-22*s,-86,56,12,11,12)
  const shoe=group(root,'Shoe '+s,s*97,0,s*19)
  shoe.rotation.y=s*.13
  form(shoe,cloth,trouser,[[103,62,73],[166,68,77,4],[214,64,72,4],[264,69,82,8],[403,67,79],[491,65,79,6],
   [548,73,88,15],[582,74,91,14],[664,77,89,6],[781,84,98,-s*14,-s*6],[868,94,104,-s*21,-s*10],[949,91,106,-s*22,-s*14],
   [1031,72,76,-s*23,-s*19]],.039)
  form(shoe,cloth,ink,[[18,72,145,62],[42,72,143,59],[69,70,136,56],[85,68,121,49],[108,64,102,23],
   [127,61,87,8],[183,68,81,1],[205,69,78,1],[208,64,71]],.009)
  form(shoe,cloth,0x17191b,[[0,1,1,60],[0,70,141,61],[8,73,146,61],[32,73,146,61],[38,72,144,59]])
  for(let j=0;j<4;j++){
   const y=99+j*12,z=136-j*16
   tube(shoe,cloth,0x6e625a,[[-43,y,z-17],[0,y+3,z+4],[43,y,z-17]],3.21,7)
  }
 }
 form(torso,cloth,trouser,[[-161,5,5],[-143,129,81],[-115,166,107],[-73,187,123],[-35,184,125],[5,178,123],[23,169,116]],.009,43)
 for(const y of [8,64,121,178]){
  const xyz=chest(0,y,24)
  ellipsoid(torso,steel,piping,...xyz,9.7,9.7,7.63)
  ellipsoid(torso,cloth,0x442621,xyz[0],y,xyz[2]+6,5.29,5.29,2.36)
 }
 const band=group(torso,'Miles / steel band',0,305,154)
 loop(band,steel,silver,t=>[12.56*sin(t*TAU),12.56*cos(t*TAU),0],3.46,30,8)
 loop(band,steel,0x627584,t=>[13.71*sin(t*TAU),13.71*cos(t*TAU),2.96],.69,30)
 const tag=group(torso,'Miles / Low Tide enamel',-119,277,117)
 tag.rotation.y=-.55
 ellipsoid(tag,steel,piping,0,0,-3,62,23,13,0,24,11)
 ellipsoid(tag,cloth,ink,0,0,0,59,20,12,0,24,11)
 for(const points of [
  [[-38,-7],[-38,7],[-31,-2],[-24,7],[-24,-7]],[[-17,7],[-17,-7]],
  [[-10,7],[-10,-7],[0,-7]],[[15,7],[5,7],[5,-7],[15,-7]],[[5,0],[12,0]],
  [[32,7],[22,7],[22,0],[32,0],[32,-7],[22,-7]]]){
  for(let j=1;j<points.length;j++)tube(tag,cloth,0xffedc0,
   points.slice(j-1,j+1).map(([x,y])=>[x,y,12.51-2.4*(x/39)**2]),1.35,2,6)
 }
 const punch=group(torso,'Miles / ticket nippers',106,158,134)
 punch.rotation.y=.55;punch.rotation.z=-.15
 tube(punch,cloth,0x572d24,[[0,98,-15],[0,63,-10],[0,37,-8]],11.3)
 for(const s of signs){
  const h=[[s*4,47,0],[s*15,46,0],[s*14,24,0],[0,0,0],[-s*17,-26,0],[-s*23,-71,0],[-s*18,-92,0]]
  tube(punch,steel,silver,h,5.94,18,7)
  tube(punch,cloth,ink,h.slice(4),7.7,9,7)
 }
 loop(punch,steel,silver,t=>[-14+28*t,-26+3.4*sin(t*TAU*6),3.4*cos(t*TAU*6)],1.21,38,5)
 ellipsoid(punch,steel,piping,0,0,4.8,9.21,9.21,5.3)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()

 function update(t=0,act={}){
  t=Number.isFinite(t)?t:0
  const {prior,track,decision}=act??{}
  const talk=+!!act?.talking,nod=clamp(act?.nod),gaze=clamp(act?.gaze,-1,1),reach=clamp(act?.reach)
  const quiet=+(decision==='quiet'),show=+(decision==='show'),mask=+(decision==='mask')
  const sad=clamp(clamp(act?.sad)+.22*quiet+.12*mask+.094*(prior==='delay')+.16*(prior==='erase')-.19*show-.09*(prior==='share'))
  const rolling=track==='wide'||track==='crop'
  const cycle=rolling&&talk&&!decision ? ramp(sin(t*1.25),-.65,.19)*(track==='crop' ? .69 : .39) : 0
  const wind=(Number.isFinite(act?.wind)?clamp(act.wind):cycle)*(1-reach)
  const phase=t*3.49+.244*sin(1.88*t)+.39,breath=sin(t*1.49+.183*cos(t*.71))
  const beat=t*3.075+.083*sin(t*2.41)
  const amp=talk*(.19+.81*ramp(sin(beat*1.09)+.37*cos(beat*.63),-.81,-.07))
  const open=Number.isFinite(act?.mouth)?clamp(act.mouth):amp*abs(sin(PI*beat))**1.36*(.64+.29*sin(beat*2.12))
  const smile=.212-.46*sad+.063*cos(t*2.81)+.084*talk
  const clock=t/3.737-Math.floor(t/3.737)
  const blink=Number.isFinite(act?.blink)?clamp(act.blink):peak(clock,.661,.014)+.88*peak(clock,.705,.012)*ramp(sin(.51*t+.42),.29,.86)
  const dart=.139*Math.tanh(8*cos(1.42*t))+.07*sin(2.67*t)+.059
  for(const drive of sockets)drive(dart+gaze*.899+.32*wind+.12*reach,-.04-.32*sad-.41*nod,
    clamp(.891-blink-.162*sad-.071*nod,.018,1),.39*open+.113*sin(t*1.81),sad)
  say(open,open*ramp(cos(1.54*beat),.01,.81),smile)
  torso.position.y=1000+2.89*breath-4.91*sad-2.4*reach
  torso.rotation.set(.013+.009*breath+.054*sad+.032*wind+.029*reach,
    gaze*(.153-.043*reach)+.018*sin(t*.83)+.12*reach-.036*wind,-.029-.014*sin(t*.76)-.021*quiet+.04*wind)
  head.position.y=672+1.24*breath
  head.rotation.set(.011+.212*nod+.141*sad+.095*(prior==='delay'||mask)+.132*(track==='blank')+
    .079*wind+(.004+.024*talk)*(sin(3.12*t)+.27*sin(5.47*t)),
    gaze*.354+.023*sin(t*.93)+.082*reach-.051*wind,.012*sin(t*1.05)+.049*sad-.034*show+.028*(prior==='erase'))
  band.rotation.set(.117*abs(breath)+.048*wind,0,.085*sin(t*1.37)+.031*reach)
  for(const {s,up,low,wrist,index,fingers} of arms){
   const ext=(s>0?1:.07)*reach,orbit=s>0?wind:0
   const angle=orbit*sin(phase),lift=orbit*cos(phase)
   fingers.rotation.z=-s*(.579*wind+.111*angle+.481*ext)
   index.rotation.z=-s*(.274*wind-.344*ext-.094*angle)
   up.rotation.set(.023+.017*breath-.552*ext-.387*wind-.066*lift,
    -s*(.06+.022*breath+.057*wind)+.143*ext,s*(.068+.012*breath-.034*wind+.125*angle)+.237*ext)
   low.rotation.set(-.292-.019*breath-1.27*ext-1.473*wind-.121*lift,
    s*(-.137-.55*wind+.146*angle)+.29*ext,-s*(.061+.271*wind)+.107*angle)
   wrist.rotation.set(.049+.32*ext+.34*wind-.119*lift,s*(1.127*ext+.68*wind+.285*angle),
    -s*(.034+.071*ext+.012*breath)+.177*lift)
  }
 }
 update()
 return {root,eyeHeight,update,dispose(){
  if(root.parent)root.parent.remove(root)
  for(const x of owned)x.dispose()
  owned.clear()
 }}
}
