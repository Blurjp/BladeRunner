import * as T from 'three'

// Cab 119 and East Tide. Figures are authored at millimetre scale with
// their own foot pivots. Local +Z faces the helm or the front of class.
export function crew85(boat,school){
 if(!boat?.isObject3D||!school?.isObject3D)throw TypeError('Cab and school groups required')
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
 let seed=11985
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

 const skin=finish('Skin',.599),cloth=finish('Knit',.811),hair=finish('Hair',.493)
 const steel=finish('Hardware',.279,.54),eyes=finish('Eye light',.241)
 const rubber=finish('Rubber and oilskin',.427,.102)
 const black=0x181c24,navy=0x18313c,teal=0x155459,green=0x327377,
  brass=0xc3975c,silver=0x9cafb2,cream=0xead8b1,orange=0xdb792f,plum=0x742f48,
  rose=0xae5966,brown=0x5a3026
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

 function character(operator,station,x,z){
  const name=operator?'Irene Moss':'Ruth Avery'
  const root=group(station,name,x,0,z)
  root.rotation.y=operator?0:PI;root.scale.setScalar(.001)
  root.userData.role=operator?'Cab operator':'Head teacher'
  const chest=group(root,name+' / chest',0,operator?941:916)
  const head=group(chest,name+' / head',0,operator?615:598,operator?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=operator?0x814a34:0xe5b597,shade=operator?0x461f1d:0x995c55
  const flush=operator?0xab6251:0xd18d79,tint=operator?0xb07452:0xfbd6ad
  const hairBase=operator?0x241c20:0x918c86,streak=operator?0x858181:0xf2e9d6
  const jacket=operator?teal:plum,edge=operator?green:rose,coat=operator?rubber:cloth
  const eyeshade=operator?0x493322:0x45707a
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=operator?[
   [-109,1,42,39,35],[-106,18,83,18,1],[-99,38,96,11,-23],[-86,55,96,1,-47],
   [-66,66,94,1,-67],[-42,72,92,2,-84],[-21,76,93,0,-103],[0,72,87,-3,-111],
   [17,73,91,-4,-113],[43,72,87,-6,-109],[66,67,83,-9,-101],
   [88,59,68,-8,-86],[104,46,49,-9,-67],[119,21,20,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,48,88,0,-45],
   [-71,60,86,-1,-68],[-48,64,91,-2,-84],[-23,72,91,1,-98],[0,69,86,-1,-102],
   [20,67,92,-4,-105],[45,68,88,-6,-106],[64,64,80,-8,-99],
   [87,56,66,-8,-88],[107,39,44,-8,-66],[117,20,21,-9,-41],[121,1,-9,-10,-11]
  ]
  const ymin=sections[0][0],ymax=sections.at(-1)[0]
 function profile(y,k){
  let j=1
  while(j<sections.length-1&&y>sections[j][0])j++
  const a=sections[j-1],b=sections[j],h=b[0]-a[0],v=clamp((y-a[0])/h)
  const prev=sections[max(0,j-2)],next=sections[min(sections.length-1,j+1)]
  return mix(a[k],b[k],v*v*(3-2*v))+h*v*(1-v)*((1-v)*(b[k]-prev[k])/(b[0]-prev[0])-v*(next[k]-a[k])/(next[0]-a[0]))
 }

  function face(x,y){
   const w=abs(x),k=operator?1.19:.92,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=operator?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(operator?2.7:6.3)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(operator?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(operator?15:21)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(operator?1.83:3.67)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
    +6.37*peak(w,7,21)*peak(y,-61,15)
    -4.8*peak(x,0,19)*peak(y,-82,5.9)+6.19*peak(x,0,20)*peak(y,-96,11)
  }
  grid(head,skin,74,61,(u,v)=>{
   const theta=TAU*(u-.5),a=theta-.551*sin(theta),y=mix(ymin,ymax,v)
   const x=profile(y,1)*sin(a),w=abs(x)
   if(cos(a)<0)return [x,y,mix(profile(y,3),profile(y,4),-cos(a)),colour,.81]
   const warm=dye(colour,flush,.49*peak(w,39,21)*peak(y,-28,19)+.44*peak(w,4,20)*peak(y,-36,12))
   const socket=dye(warm,shade,.521*peak(w,31,18)*peak(y,-8,12)+.3*peak(w,29,24)*peak(y,8,11))
   const c=dye(socket,tint,.17*peak(w,41,17)*peak(y,-24,12)+.16*peak(w,3,7)*peak(y,-27,29))
   const g=1-.23*ramp(y,43,78)-.34*ramp(-y,93,113)-.42*peak(w,11,11)*peak(y,-44,3)
    -.154*peak(w,24-(y+43)*.44,4)*peak(y,-56,18)-.181*peak(w,16,21)*peak(y,-78,6)
   return [x,y,face(x,y),c,g*(.965+.082*random())]
  })
  function stroke(s,fn,c,w,n=12){
   const pts=path(n,t=>{
    const [u,y,d=.93]=fn(t)
    return [u*s,y,face(u*s,y)+d]
   })
   tube(head,skin,c,pts,w,n,5)
  }
  for(const s of signs){
   const ear=operator?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(operator?6:4)+(operator?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(operator?1:3);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(!operator)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(operator?9:19);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*15),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,operator?5.37:4.62,v)+.72*q
    const z=face(x,-1)+1.6+h*(5.7-1.22*(2*v-1)**2)
    return [x,y,z]
   }
   grid(gaze,eyes,26,9,(u,v)=>{
    const [x,y,z]=point(u,v)
    const d=hypot(x-s*30.5,y-.11)
    const spark=hypot(x-s*30.5+1.71,y-1.33)<1.05
    const c=spark?0xfff7dd:d<2.94?0x100e0c:d<5.33?eyeshade:d<6.19?black:0xe2d4bc
    return [x,y,z,c,spark?2.88:.91-.32*v**5]
   },s<0)
   for(const j of [0,1]){
    tube(gaze,hair,j?black:shade,path(19,u=>point(u,j)),t=>.41+sin(PI*t)*(j?.58:.29),19,4)
   }
   stroke(s,t=>[16+t*30,6.27+2.93*sin(PI*t),1.03],shade,.47)
   grid(brows,hair,21,4,(u,v)=>{
    const x=s*(10+43*u),y=12+sin(PI*u)*5+u*(s>0?1.2:-1.6)+
     (v-.5)*(operator?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),operator?hairBase:0x756055,.87+.19*random()]
   },s<0)
  }
  if(!operator)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(operator?29:26.5),f=max(0,1-a*a)**.721
   const line=2.97*a*a+.8*a
   const y=line+mix(operator?-8:-5,(operator?6.27:4.18)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,operator?0xb2645b:0xb87064,flush,shade,0x331a1b,shade,operator?0x854137:0x99433e,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })

  // Curls tucked under the storm cap, a thin run of silver at the temples.
  // The teacher's brushed part continues over the crown into a pinned bun.
  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(54-81*(1-cos(a))*.5-16*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(operator?7:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*(operator?1:12),
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,42,15,(u,v)=>[...scalp(u,v),hairBase,.82+.28*random()])
  if(operator){
   for(let i=0;i<37;i++){
    const u=(i%2?1:-1)*i/101+.5,q=scalp(u,.04)
    if(abs(u-.5)<.17)continue
    ellipsoid(head,hair,dye(hairBase,streak,random()**5*.42),q[0],q[1]-13,q[2],10,17+random()*8,12,.2,8,6)
   }
   form(head,cloth,navy,[[36,73,100,-13],[41,84,118,-12],[56,86,120,-10],[59,85,117,-9]])
   form(head,rubber,teal,[[54,84,114,-9],[67,91,116,-11],[88,88,112,-11],[116,66,80,-19],[131,28,30,-21],[133,1,1,-21]],.034)
   ellipsoid(head,coat,navy,0,43,99,85,6,58)
   tube(head,cloth,brass,[[-77,47,43],[-54,48,89],[0,48,113],[54,48,89],[77,47,43]],2.2,21)
   for(const s of signs)tube(head,cloth,green,[[0,131,-21],[s*36,115,50],[s*44,86,87],[s*41,58,94]],1.8)
   ellipsoid(head,steel,brass,0,78,106,14,14,3)
   ellipsoid(head,cloth,navy,0,78,109,9,9,1.7)
   tube(head,steel,brass,[[0,84,111],[0,71,111]],1.3,2)
   tube(head,steel,brass,[[-6,75,111],[0,71,111],[6,75,111]],1.4,6)
  }else{
   for(let i=0;i<79;i++){
    const f=i/79
    tube(head,hair,dye(hairBase,streak,.13+random()*.8),path(15,t=>scalp(f+.085*sin(t*PI)*sin(TAU*(f-.43)),t)),
     t=>.3+(1.9+1.5*sin(i))*sin(PI*t)**.6,15,4)
   }
   ellipsoid(head,hair,hairBase,0,-3,-113,59,52,51)
   for(let i=0;i<16;i++){
    const a=TAU*i/16
    tube(head,hair,dye(hairBase,streak,random()*.7),path(11,t=>[
     57*sin(a+t)*sin(t*PI),-3+49*cos(a+t)*sin(PI*t),-113+49*cos(t*PI)]),5.5,11,5)
   }
   for(const s of signs){
    loop(head,steel,brown,t=>[s*(33+27*cos(TAU*t)),-7+19*sin(TAU*t),104-8*cos(TAU*t)],1.55)
    tube(head,steel,brass,[[6*s,-2,110],[0,4,111],[-6*s,-2,110]],1.27)
    tube(head,steel,brown,[[59*s,-3,97],[72*s,1,69],[74*s,4,5],[73*s,-2,-12]],1.64)
   }
  }
  const high=operator?941:916
  for(const s of signs){
   const X=s*95
   form(root,cloth,operator?navy:0x433544,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[operator?296:166,79,82,1,X],[operator?300:171,53,57,0,X]],.01,22)
   for(const h of [32,operator?275:142])
    form(root,rubber,operator?green:brown,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)
  if(operator){
   ellipsoid(chest,coat,navy,0,437,-87,176,99,88)
   form(chest,coat,teal,[[415,130,121,-9],[486,116,110,-9],[511,116,106,-11],[515,54,51,-11]],.02)
   form(chest,cloth,orange,[[494,119,114,-10],[508,120,112,-11]],.012)
   form(chest,cloth,cream,[[287,175,154,9],[309,179,159,9]],.012)
   for(const y of [292,303])form(chest,cloth,silver,[[y,180,160,9],[y+5,181,160,9]])
  }else{
   ellipsoid(chest,cloth,cream,0,409,68,91,83,82)
   for(const s of signs)tube(chest,cloth,edge,[[0,251,152],[s*49,350,153],[s*78,419,122],[s*72,481,37],[s*54,486,-19]],12,21)
  }
  tube(chest,cloth,operator?navy:edge,[[0,-160,148],[0,53,140],[0,183,127],[0,303,167],[0,343,164],[0,operator?505:366,operator?104:152]],operator?6:9,21)
  for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+87*j,j<3?146:135,6,6,5)
  for(const s of signs){
   tube(chest,cloth,edge,[[s*67,-102,138],[s*109,1,116],[s*129,49,99]],6)
   const arm=group(chest,name+' / sleeve '+s,s*171,413)
   const elbow=group(arm,name+' / elbow '+s,s*24,-276,5)
   const wrist=group(elbow,name+' / wrist '+s,0,-231)
   arms.push({arm,elbow,wrist,s})
   form(arm,coat,jacket,[[-319,8,8,0,s*24],[-282,68,63,0,s*24],[-254,72,71,0,s*22],[-211,63,62,1,s*26],[-69,75,79,1,s*9],[-11,75,81],[22,64,65],[41,31,47,1,-14*s],[44,2,3,2,-26*s]],.038,18)
   form(elbow,coat,jacket,[[-245,37,38],[-207,52,51],[-185,61,61],[-141,56,58],[-89,68,67],[-35,65,64],[0,60,62],[39,52,47],[54,5,5]],.039,17)
   form(elbow,cloth,operator?orange:edge,[[-244,44,43],[-207,56,55]])
   if(operator)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }

  // At the wheel Irene braces herself. The quieter turn at the berth
  // makes eye contact with passengers through the gap beside the seats.
  // Ruth lowers the index hand to punctuate the selected playback.
  const phase=operator?.2:2.71
  function pose(t,p){
   const speed=clamp(p.speed)
   const breath=sin(t*1.73+phase),sway=sin(t*1.29+phase)
   const focus=operator?['meter85','jump85'].includes(p.site):['desk85','booth85','rack85'].includes(p.site)
   const listen=focus?1:0
   const beat=(1+sin(t*2.12+phase))*.5
   const gesture=listen*(.31+.69*beat)
   const nod=sin(t*3.55+phase)*gesture
   const look=operator?(1-speed)*(.35+listen*.65):listen
   const lift=p.decision===(operator?'ride':'stay')
   const blink=peak((t+phase)%4.19,1.8,.079)+.92*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   brows.position.y=14+.94*nod+(lift?.81:0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set(.025+.012*breath,.031*sway+(operator?.48*look:.17+.083*gesture),.014*sway)
   head.rotation.z=.044*breath+(lift?.04:-.017)
   head.rotation.x=.081+.036*nod+.06*breath+(operator?.121*speed:.196*(1-look))
   const turn=p.site==='booth85'?-.78:p.site==='rack85'?.47:.024
   head.rotation.y=.104*sway+(operator?1.069*look:.092+turn)
   for(const {arm,elbow,wrist,s} of arms){
    const tap=gesture*(.3+.7*sin(phase+t*2.88))
    arm.rotation.z=s*(.071+.019*breath)
    elbow.rotation.z=-s*(.137+.042*sway)
    if(operator){
     if(s<0){
      arm.rotation.x=-.358-.022*sway
      elbow.rotation.x=-1.959+.036*breath
      wrist.rotation.x=.917+.078*sway
     }else{
      arm.rotation.x=-.248-.129*speed+.029*breath
      elbow.rotation.x=-1.916+.109*speed-.208*gesture
      wrist.rotation.x=.063-.117*tap
      elbow.rotation.z=-.329-.118*gesture
     }
    }else{
     const indicate=s>0
     const index=clamp(p.index,0,2)
     arm.rotation.x=indicate?-.2-.21*gesture:.016+.031*breath
     elbow.rotation.x=indicate?-1.116-.567*gesture:-.68-.17*gesture
     elbow.rotation.z=indicate?-.36+.103*(index-1):.39
     wrist.rotation.set(.261-.208*tap,s*.22*gesture,s*(.18+.22*tap))
    }
   }
  }
  return {root,pose}
 }
 const irene=character(true,boat,-1.73,7.12),ruth=character(false,school,1.27,10.04)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 function update(t=0,state={}){
  if(!owned.size)return
  t=Number.isFinite(t)?t:0
  irene.pose(t,state)
  ruth.pose(t,state)
 }
 function dispose(){
  irene.root.removeFromParent()
  ruth.root.removeFromParent()
  for(const obj of owned)obj.dispose()
  owned.clear()
 }
 update()
 return {update,dispose}
}
