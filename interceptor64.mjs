import * as T from 'three'

// Vale 08. All frame stations are metres from the centre of the floor.
// Local +X is forward. Elements with their own pivots are batched separately
// so that the car can turn, brake and deploy its aero without per-frame uploads.
const {PI,sin,cos,min,max,abs,sqrt}=Math,tau=PI*2,H=PI*.5
const V=T.Vector3,S=[-1,1]
const mix=(a,b,u)=>a+(b-a)*u
const sat=t=>min(1,max(0,t))
const fade=(x,a,b)=>{const q=sat((x-a)/(b-a));return q*q*(3-2*q)}
const bell=(v,x,w)=>Math.exp(-(((v-x)/w)**2))
const line=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const circ=(n,f)=>line(n,t=>f(tau*t))
const endFront=2.666,endBack=-2.663
const axleX=1.659,tyre=.403
// A monotone cubic between design sections retains the wheel shoulders
// without flattening the sill or overshooting the ends of the hood.
function profile(rows){
 const sec=(a,b,j)=>(rows[b][j]-rows[a][j])/(rows[b][0]-rows[a][0])
 const slopes=rows.map((_,i)=>rows[0].map((v,j)=>{
  if(!i)return sec(0,1,j)
  if(i===rows.length-1)return sec(i-1,i,j)
  const a=sec(i-1,i,j),b=sec(i,i+1,j)
  return a*b<=0?0:2*a*b/(a+b)
 }))
 return (x,j=1)=>{
  let i=0
  while(i<rows.length-2&&x>rows[i+1][0])i++
  const a=rows[i],b=rows[i+1],d=b[0]-a[0],t=sat((x-a[0])/d)
  return mix(a[j],b[j],t*t*(3-2*t))+d*t*(1-t)*((1-t)*slopes[i][j]-t*slopes[i+1][j])
 }
}
const bodyline=profile([
 // station, beam, wing crest, bonnet centre
 [-2.663,.651,.804,.814],[-2.622,.827,.841,.863],[-2.516,.951,.898,.898],
 [-2.313,.998,.942,.912],[-2.068,1.028,.964,.911],[-1.692,1.041,.979,.921],
 [-1.339,1.032,.952,.919],[-1.007,1.003,.903,.902],[-.51,.968,.874,.875],
 [-.02,.951,.853,.854],[.36,.949,.841,.836],[.87,.963,.837,.828],
 [1.179,.992,.886,.823],[1.593,1.022,.942,.815],[1.827,1.015,.929,.791],
 [2.131,.997,.86,.728],[2.319,.987,.802,.675],[2.492,.938,.736,.627],
 [2.614,.833,.663,.596],[2.666,.654,.599,.579]
])
const cabinLine=profile([
 // station, crown, top half-width
 [-2.046,.929,.542],[-1.849,.975,.573],[-1.45,1.108,.611],
 [-1.051,1.29,.647],[-.688,1.409,.661],[-.411,1.442,.657],
 [-.184,1.437,.649],[.04,1.382,.646],[.29,1.267,.662],
 [.63,1.087,.688],[.908,.941,.714],[1.109,.842,.741]
])
export function makeInterceptor64({variant=0,detail='hero'}={}){
 const police=variant===1,rs=variant===2
 const pool=new Set(),own=v=>(pool.add(v),v)
 const groups=new Map()
 function node(parent,name,x=0,y=0,z=0){
  const p=new T.Group();p.name=name;p.position.set(x,y,z);parent?.add(p);return p
 }
 const root=node(null,police?'Vale 08 / City patrol':rs?'Vale 08 / Split wing':'Vale 08 / Meridian')
 // The class envelope includes both end tags, marker LEDs and wheel trim.
 root.scale.set(5.35/5.419,1,2.10/2.11511)
 const material=(name,opts)=>{const m=own(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,...opts}));m.name=name;return m}
 const basic=(name,color=0xffffff)=>{const m=own(new T.MeshBasicMaterial({side:T.DoubleSide,color,vertexColors:true}));m.name=name;return m}
 const paint=own(new T.MeshPhysicalMaterial({vertexColors:true,roughness:rs?.259:.233,metalness:police?.54:.47,
  clearcoat:1,clearcoatRoughness:.143,side:T.DoubleSide}))
 paint.name='Ceramic clearcoat'
 const glass=material('Smoked electroglass',{roughness:.159,metalness:.34,envMapIntensity:.65})
 const trim=material('Ceramic and rubber',{roughness:.655,metalness:.13})
 const bright=material('Brushed aluminium',{roughness:.29,metalness:.62})
 const lamps=basic('Cooling lamps'),stop=basic('Brake matrix'),left=police?basic('Port beacon'):null,right=police?basic('Starboard beacon'):null
 const white=0xd0e2e4,ink=0x080e16,rubber=0x181a20,carbon=0x19222d,gun=0x384355,alloy=0xb0bdc7
 const bronze=0xc5995f,red=0xff3012,ice=0xbeebff,amber=0xff9b37
 const coat=police?0x26354d:rs?0xca3516:0x86a9b9
 const accent=police?0xd3dedc:rs?0x1f252b:0xbd9460
 const lens=police?0x75daff:rs?0xffd49a:0xa5f6ff
 const pigment=new T.Color(),temp=new T.Object3D()
 const bin=(p,m)=>{
  const key=p.id+':'+m.id
  if(!groups.has(key))groups.set(key,{p,m,positions:[],indices:[],colors:[]})
  return groups.get(key)
 }
 function vertex(batch,v,c,gain=1){
  batch.positions.push(v[0],v[1],v[2])
  pigment.setHex(c).multiplyScalar(gain)
  batch.colors.push(pigment.r,pigment.g,pigment.b)
 }
 // Parametric sheets. Coincident section edges are separate on hard
 // panel folds. Soft contours share their normal all along a panel.
 function sheet(p,m,c,n,k,f){
  const b=bin(p,m),base=b.positions.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const v=f(i/n,j/k,i,j)
   vertex(b,v,v[4]??c,v[3]??1)
   if(i&&j){
    const q=base+j*(n+1)+i,a=q-n-1
    b.indices.push(a-1,a,q,a-1,q,q-1)
   }
  }
 }
 function strip(p,m,c,a,b,ga=1,gb=1){
  sheet(p,m,c,a.length-1,1,(u,v,i)=>[...(v?b[i]:a[i]),v?gb:ga])
 }
 function plate(p,m,c,pts,gain=1){
  const b=bin(p,m),base=b.positions.length/3
  for(let i=0;i<pts.length;i++){
   vertex(b,pts[i],c,gain)
   if(i>1)b.indices.push(base,base+i-1,base+i)
  }
 }
 const block=new T.BoxGeometry(),v0=new V()
 function box(p,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,gain=1){
  const b=bin(p,m),base=b.positions.length/3
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ')
  temp.updateMatrix()
  for(let i=0;i<24;i++){
   v0.fromBufferAttribute(block.attributes.position,i).applyMatrix4(temp.matrix)
   vertex(b,[v0.x,v0.y,v0.z],c,gain)
  }
  for(const i of block.index.array)b.indices.push(base+i)
 }
 function tube(p,m,c,pts,r,gain=1,n=5){
  const tang=new V(),side=new V(),up=new V(0,1,0),frames=[]
  const q=pts.map(v=>new V(...v))
  for(let i=0;i<q.length;i++){
   tang.subVectors(q[min(i+1,q.length-1)],q[max(0,i-1)]).normalize()
   side.crossVectors(tang,up)
   if(side.lengthSq()<1e-6)side.crossVectors(tang,new V(0,0,1))
   side.normalize();up.crossVectors(side,tang).normalize()
   frames.push([side.clone().multiplyScalar(r),up.clone().multiplyScalar(r)])
  }
  sheet(p,m,c,q.length-1,n,(u,v,i)=>{
   const [s,t]=frames[i],a=cos(v*tau),b=sin(v*tau),o=q[i]
   return [o.x+s.x*a+t.x*b,o.y+s.y*a+t.y*b,o.z+s.z*a+t.z*b,gain]
  })
 }
 // Filled and hollow revolved sections about local +Z.
 function band(p,m,c,x,y,z,profile,n=40){
  sheet(p,m,c,n,profile.length-1,(u,v,i,j)=>{
   const [r,d,l=1]=profile[j],a=tau*u
   return [x+r*cos(a),y+r*sin(a),z+d,l]
  })
 }
 const halo=(p,m,c,x,y,z,r,w,gain=1,n=40)=>band(p,m,c,x,y,z,[[r-w,0,gain],[r,0,gain]],n)
 const width=x=>bodyline(x,1)
 const crest=x=>bodyline(x,2)
 const center=x=>bodyline(x,3)
 const radius=.462
 const arch=x=>{
  const d=abs(abs(x)-axleX)
  return d<=radius+1e-7?tyre+sqrt(max(0,radius*radius-d*d)):.176
 }
 function top(x,u,s=1){
  const a=abs(u),h=crest(x),b=center(x)
  const morph=fade(x,.39,1.978)
  const ridge=.031*bell(a,.707,.076)*morph-.029*bell(a,.477,.133)*morph
  const bowl=fade(a,.41,.902)
  return [x,mix(b,h,bowl)+ridge+.012*sin(a*PI)-.048*fade(a,.921,1),s*a*width(x)]
 }
 function flank(x,t,s=1){
  const w=width(x),y=mix(crest(x)-.048,arch(x),t)
  const h=fade(y,.194,.893)
  const panel=fade(x,-1.48,-1.119)*(1-fade(x,1.019,1.418))
  const line=mix(.374,.285,fade(x,-1.24,.99))
  const tuck=panel*(.071*bell(y,line,.125)+.031*bell(y,.608,.118))
  const inset=(1-h)*.024+.017*sin(PI*t*2)-.017*fade(t,.81,1)
  return [x,y,s*(w+(inset-tuck)*fade(t,0,.133))]
 }
 function side(x,y,s,lift=0){
  const a=crest(x)-.048,t=sat((a-y)/(a-arch(x)))
  return [x,y,flank(x,t,s)[2]+s*lift]
 }
 // Structural surfaces stop at proper wheel cutouts. Duplicate the two
 // end stations of each arch to form a straight return at the rocker.
 const centres=[-axleX,axleX]
 const stations=[]
 function run(a,b,n){
  for(let i=0;i<n;i++)stations.push(mix(a,b,i/n))
 }
 run(endBack,-axleX-radius-.003,15)
 for(let k=0;k<2;k++){
  const x=centres[k]
  stations.push(x-radius-.002)
  for(let j=0;j<=32;j++)stations.push(x-radius*cos(PI*j/32))
  if(!k)run(x+radius+.002,axleX-radius-.003,32)
 }
 run(axleX+radius+.002,endFront,16);stations.push(endFront)
 // Narrow side bands interpolate the undercut into the raised shoulder.
 for(const s of S){
  sheet(root,paint,coat,stations.length-1,17,(u,v,i)=>{
   const x=stations[i],pos=top(x,v,s)
   return [...pos,.83+.19*sin(v*PI)+.26*bell(v,.89,.088)]
  })
  sheet(root,paint,coat,stations.length-1,14,(u,v,i)=>{
   const x=stations[i],p=flank(x,v,s)
   const whitePanel=police&&x> -1.173&&x<1.099&&v>.115&&v<.727
   return [...p,.39+.52*(1-v)+.25*bell(v,.193,.078),whitePanel?white:coat]
  })
  const spine=stations.map(x=>{const p=top(x,.941,s);p[1]+=.002;return p})
  tube(root,bright,police?gun:alloy,spine,.004,.77,4)
  for(const x of centres){
   const ring=circ=>line(38,t=>{
    const a=t*PI,r=radius+circ
    const xx=x+r*cos(a)
    return [xx,tyre+r*sin(a),s*(width(xx)+.009)]
   })
   const inner=ring(-.006),outer=ring(.031)
   strip(root,trim,carbon,inner,outer,.41,1)
   tube(root,bright,rs?gun:alloy,outer,.005,.89,5)
   strip(root,trim,ink,inner,inner.map(([u,y,z])=>[u,y,s*.608]),.79,.42)
   // Wheel well liners and boxed returns keep the opposite running
   // gear and the bright road surface hidden from a low camera.
   const liner=inner.map(([u,y])=>[u,y,s*.604])
   plate(root,trim,ink,[[x+radius,.157,s*.604],...liner,[x-radius,.157,s*.604]],.37)
   for(const d of S){
    const xx=x+d*radius
    const z=(width(xx)+.011)*s
    plate(root,trim,ink,[[xx,.156,s*.598],[xx,.405,s*.598],[xx,.405,z],[xx,.156,z]],.56)
    plate(root,trim,carbon,[[xx,.176,z],[xx,tyre,z],[xx+d*.028,tyre,z],[xx+d*.023,.16,z]])
   }
  }
  for(const a of [-1,1]){
   const ledge=line(25,t=>flank(a*mix(2.124,abs(a>0?endFront:endBack),t),1,s))
   strip(root,trim,ink,ledge,ledge.map(([x,y,z])=>[x,.129,z*.988]),.73,.35)
   strip(root,trim,ink,ledge.map(([x,y,z])=>[x,.129,z*.988]),ledge.map(([x,y])=>[x,.129,s*.53]))
  }
 }
 box(root,trim,ink,0,.164,0,4.853,.098,1.303)


 // Glasshouse. The A and C pillars taper above the belt rail. The outer
 // rails meet the windscreen arc at the same section as the side glazing.
 const crown=x=>cabinLine(x)-(rs?.048:0)*bell(x,-.416,.688)
 const roof=(x,q,s=1)=>[x,crown(x)-.038*q*q,s*cabinLine(x,2)*q]
 function pane(t,v,s){
  const x=mix(mix(-1.764,-1.026,v),mix(.924,.006,v),t),a=roof(x,1,s)
  const edge=top(x,.834,s)
  const b=crest(x)-.014+.008*bell(x,-1.38,.461)
  const h=mix(b,a[1],v)+.013*sin(v*PI)
  return [x,h,mix(edge[2],a[2],v)+s*.023*sin(v*PI)]
 }
 const rearRoof=rs?-1.173:-1.052
 for(const s of S){
  for(const [a,b,kind] of [[-2.04,rearRoof,0],[rearRoof,.018,1],[.018,1.11,0]]){
   sheet(root,kind?paint:glass,kind?(rs||police?carbon:coat):0x183752,20,12,(u,v)=>{
    const x=mix(a,b,u),p=roof(x,v,s)
    return [...p,kind?1:.38+.67*u+.283*bell(v,.61,.091)]
   })
  }
  const windshield=line(25,u=>roof(mix(.018,1.105,u),1,s))
  const backlight=line(21,u=>roof(mix(-2.04,rearRoof,u),1,s))
  for(const [rail,id] of [[windshield,1],[backlight,0]]){
   const sec=line(rail.length-1,t=>{
    const x=mix(id?.006:-1.026,id?1.115:-2.057,t)
    const p=top(x,id?.832:.867,s)
    return [x,p[1]+.014,p[2]]
   })
   strip(root,paint,coat,rail,sec,1,.73)
  }
  sheet(root,glass,0x132235,42,11,(u,v)=>{
   const p=pane(u,v,s)
   const streak=.37+1.07*v*v+.17*sin(2.7*PI*u+v)
   return [...p,streak]
  })
  const sill=line(42,t=>pane(t,0,s)),gutter=line(42,t=>pane(t,1,s))
  strip(root,paint,coat,sill,sill.map(([x])=>top(x,.834,s)),.94,.79)
  tube(root,bright,rs?gun:alloy,sill,.011)
  tube(root,trim,ink,gutter,.022)
  tube(root,bright,rs?gun:alloy,gutter.map(([x,y,z])=>[x,y+.017,z]),.009)
  // Window pillars bridge the tapering ends instead of floating
  // beside the body. Thin rubber reveals leave the glass visible.
  for(const t of [0,1]){
   const pillar=line(18,v=>pane(t,v,s))
   const out=pillar.map(([x,y,z],i)=>{
    const a=i/(pillar.length-1),k=t?.034:-.113
    return [x+k*(1-.36*a),y+.013,s*(Math.abs(z)+.008)]
   })
   strip(root,paint,t?ink:coat,pillar,out)
   tube(root,trim,sealColor(),pillar,.016)
   tube(root,bright,t?gun:accent,out,.006)
  }
  function pillar(hx,width){
   const a=line(9,v=>pane(hx,v,s))
   for(const d of S)strip(root,trim,ink,a,a.map(([x,y,z],i)=>[x+width*d,y,z+s*.005]),.62,1)
  }
  pillar(.477,.043);pillar(.112,.015)
  const roofRail=line(38,v=>roof(mix(-1.032,.018,v),.893,s))
  tube(root,trim,ink,roofRail,.004,.7,4)
  // Paired hood ducts, lip and mesh close the forward face of the
  // extractor. The flank channels share the ceramic outline.
  const a=line(21,t=>{const p=top(1.18+.867*t,.521+.057*t,s);p[1]+=.004;return p})
  const b=line(21,t=>{const p=top(1.18+.867*t,.521+.057*t+(rs?.159:.091)*sin(PI*t)**.63,s);p[1]+=.009;return p})
  strip(root,trim,ink,a,b,.96,.49)
  tube(root,bright,gun,b,.005)
  for(let i=4;i<=17;i+=3){
   const A=a[i].slice(),B=b[i-1].slice();A[1]+=.009;B[1]+=.011
   tube(root,trim,gun,[A,B],.006)
  }
  const crease=line(34,v=>{const a=top(1.015+1.475*v,.775-.1*v,s);a[1]+=.002;return a})
  tube(root,trim,carbon,crease,.005)
  const cowl=line(22,t=>{const a=top(1.112+.044*sin(t*PI),.79*t,s);a[1]+=.006;return a})
  tube(root,trim,ink,cowl,.009)
  // Door shut lines, ceramic edge guards and flush pull handles.
  const shut=(a,b)=>line(31,t=>{
   const x=mix(a,b,t)+.017*sin(PI*t)
   return side(x,mix(crest(x)-.048,.252,t),s,.005)
  })
  const cut=[[-1.223,-1.037],[-.392,-.345],[.872,1.106]]
  for(const [a,b] of cut){
   tube(root,trim,ink,shut(a,b),.005,.8)
   tube(root,trim,ink,line(10,t=>{const p=top(a,.849+.149*t,s);p[1]+=.0025;return p}),.004)
  }
  tube(root,trim,ink,line(38,t=>side(mix(-1.023,1.102,t),.252+.005*sin(PI*t),s,.004)),.005)
  for(const x of [-.935,-.203]){
   const y=crest(x)-.167
   const pts=line(8,t=>side(x+t*.173,y+.006*t,s,.006))
   tube(root,trim,ink,pts,.015,.88)
   tube(root,bright,police?gun:alloy,pts.map(([x,y,z])=>[x,y+.003,z+s*.011]),.005)
  }
  // Open black scallop in front of each rear wheel, held off the door
  // by a return flange. Small blades face the cooling flow.
  const channel=(u,v)=>{
   const x=mix(mix(-1.162,-1.093,v),mix(.182,-.738,v),u)
   const y=mix(.241+.033*u,.647-.369*u,v)
   return side(x,y,s,.009+v*.006)
  }
  sheet(root,trim,ink,20,7,(u,v)=>[...channel(u,v),.52+.93*u])
  tube(root,bright,rs?accent:gun,line(27,t=>channel(t,1)),.011)
  tube(root,bright,gun,line(15,t=>channel(0,t)),.017)
  for(let j=0;j<4;j++){
   const f=.19+j*.17
   tube(root,bright,gun,line(9,t=>{
    const [x,y,z]=channel(.029+.488*t,f)
    return [x,y,z+s*.011]
   }),.007)
  }
  const sillPath=line(40,u=>[-1.188+u*2.383,.175+.042*(2*u-1)**2,s*(.991-.043*sin(PI*u))])
  const lower=sillPath.map(([x,y,z])=>[x,y-.074,z+.013*s])
  strip(root,trim,carbon,sillPath,lower,.96,.54)
  strip(root,trim,ink,lower,lower.map(([x,y,z])=>[x,y,s*.512]))
  tube(root,bright,rs?bronze:accent,sillPath,.011)
  tube(root,lamps,lens,sillPath.slice(6,29).map(([x,y,z])=>[x,y-.028,z+s*.007]),.003,.41)
  // Side-view camera in an aerodynamic two-piece housing.
  tube(root,trim,carbon,[[.683,.864,s*.789],[.667,.934,s*.855],[.64,.969,s*.961]],.018)
  sheet(root,paint,rs?ink:coat,13,8,(u,v)=>{
   const a=tau*u,b=(v-.5)*PI
   return [.657+.121*sin(b),.974+.043*sin(a)*cos(b),s*(.953+.063*cos(a)*cos(b))]
  })
  tube(root,lamps,amber,[[.627,.978,s*1.011],[.706,.981,s*1.009],[.738,.981,s*.996]],.005)
  if(rs){
   // Additional exposed pressure slots behind the front arch.
   for(let i=0;i<3;i++){
    const x=1.091-i*.053
    tube(root,trim,carbon,line(9,t=>side(x+.026*t,.417+t*.229,s,.008)),.013)
   }
  }
 }
 function sealColor(){return 0x101921}
 // Inverse sections let both lamp arrays wrap from the flat fascia around
 // the rounded corners. Reference the skin at the actual lamp height.
 function face(d,z,y,offset=.006){
  const cap=d>0?endFront:endBack
  const a=abs(z)
  let l=abs(cap)-.441,h=abs(cap)
  if(a>width(cap))for(let i=0;i<14;i++){
   const mid=(l+h)/2,x=d*mid
   const edge=y>crest(x)-.048?width(x):side(x,y,1)[2]
   if(edge>a)l=mid
   else h=mid
  }
  return [d*(h+offset),y,z]
 }
 for(const d of S){
  const x=d>0?endFront:endBack
  // Radiused end cap below the deck and between the quarter panels.
  sheet(root,paint,coat,36,10,(u,v)=>{
   const a=u*2-1
   return [x,mix(.176,top(x,a)[1],v),a*abs(flank(x,1-v,1)[2]),.27+.56*v]
  })
  for(const s of S){
   // Lower splitter and chamfer. Corners turn in before the contact patch.
   const f=line(30,t=>face(d,s*t*.931,.172-.032*t,.006))
   const g=f.map(([x,y,z])=>[x-d*.17,.093+abs(z)*.022,z*1.066])
   strip(root,trim,carbon,f,g,1,.42)
   strip(root,trim,ink,g,g.map(([x,y,z])=>[d*2.193,.103,z]))
   tube(root,bright,rs?bronze:gun,f,.009)
   tube(root,trim,ink,line(17,t=>face(d,s*(.145+.786*t),d>0?.171:.22,.009)),.009)
  }
 }
 function ribbon(p,m,c,d,a,b,lo,hi,lift=.011,gain=1){
  sheet(p,m,c,32,2,(u,v)=>{
   const z=mix(a,b,u),y=mix(lo(u),hi(u),v)
   return [...face(d,z,y,lift),gain]
  })
 }
 for(const s of S){
  // Negative-space muzzle and the separated intake under each eye.
  ribbon(root,trim,ink,1,0,.935*s,t=>.395+.012*t,t=>.517+.071*t*t,.012,.6)
  ribbon(root,trim,ink,1,0,.446*s,t=>.197+.022*t,t=>.367-.032*t,.012)
  for(let i=0;i<4;i++){
   const y=.21+i*.032
   tube(root,bright,gun,line(12,t=>face(1,t*s*.412,y+.009*t,.019)),.005,.77,4)
  }
  ribbon(root,trim,ink,1,.52*s,.922*s,t=>.212-.035*t,t=>.361+.029*t,.012)
  for(let i=0;i<5;i++){
   const a=.549+i*.068
   tube(root,bright,gun,line(8,t=>face(1,s*(a+.043*t),.234+.104*t,.019)),.009,.75)
  }
  const eyebrow=line(37,t=>face(1,s*(.131+.799*t),.497+.074*t*t,.027))
  tube(root,lamps,lens,eyebrow,.009,2.14)
  tube(root,lamps,ice,eyebrow.slice(11,36).map(([x,y,z])=>[x,y-.013,z]),.004,1.47)
  for(let i=0;i<5;i++){
   const z=(.46+i*.079)*s,y=.453+.013*i
   const [x]=face(1,z,y,.029)
   box(root,bright,alloy,x,y,z,.012,.049,.069)
   box(root,trim,ink,x+.005,y,z,.014,.041,.057)
   box(root,lamps,i===0&&police?0x51abff:ice,x+.013,y,z,.006,.023,.047,0,0,0,2.95)
  }
  const fang=line(14,t=>face(1,s*(.917-.077*t),.517-.267*t,.021))
  tube(root,lamps,rs?amber:lens,fang,.008,1.21)
  tube(root,lamps,amber,line(10,t=>side(2.353+.11*t,.501+.042*t,s,.006)),.008,1.55)
  // Rear blade is continuous across the deck. Three inset return claws
  // brighten under braking while the running light remains legible.
  ribbon(root,trim,ink,-1,0,.939*s,t=>.557+.015*t,t=>.708+.03*t*t,.013,.71)
  const blade=line(48,t=>face(-1,s*t*.931,.673+.041*t*t,.024))
  tube(root,lamps,red,blade,.012,1.96)
  tube(root,lamps,0xff734b,blade.map(([x,y,z])=>[x-.004,y+.009,z]),.004,1.92)
  for(let j=0;j<3;j++){
   const z=.618+j*.108
   tube(root,stop,0xff2910,line(16,t=>face(-1,s*(z+.054*t),.591+.084*t,.024)),.015,1.64,6)
  }
  tube(root,stop,red,line(14,t=>face(-1,s*(.237+.312*t),.616+.002*t,.024)),.008)
  tube(root,lamps,red,line(18,t=>side(-2.46+.224*t,.706+.014*t,s,.013)),.009,1.42)
  ribbon(root,trim,sealColor(),-1,.363*s,.924*s,t=>.23-.042*t,t=>.464+.027*t,.013,.68)
  for(let i=0;i<5;i++)tube(root,bright,gun,line(16,t=>face(-1,s*(.403+t*.439),.294+.033*i+.02*t,.021)),.007,.63)
  tube(root,lamps,amber,line(9,t=>face(-1,s*(.724+.14*t),.251,.023)),.006)
  // Rear diffuser vanes lie in the low-pressure shadow of the floor.
  for(let i=0;i<=3;i++){
   const z=s*(.079+.168*i)
   box(root,trim,carbon,-2.494,.171,z,.361,.152,.028,0,0,-.139)
  }
 }


 // Matrix lettering is real relief. It shares a batch with the rest
 // of the running lights, with no atlas requests or canvas dependency.
 const type={
  A:[14,17,17,31,17,17,17],E:[31,16,16,30,16,16,31],L:[16,16,16,16,16,16,31],
  V:[17,17,17,17,10,10,4],0:[14,17,19,21,25,17,14],8:[14,17,17,14,17,17,14],
  4:[2,6,10,18,31,2,2],1:[4,12,4,4,4,4,14],P:[30,17,17,30,16,16,16],
  O:[14,17,17,17,17,17,14],I:[14,4,4,4,4,4,14],C:[15,16,16,16,16,16,15]
 }
 function sign(word,x,y,z,unit,spacing,c,axis){
  const step=unit*spacing
  let pos=(1-word.length)*step*.5
  for(const ch of word){
   const rows=type[ch]
   if(rows)for(let i=0;i<7;i++){
    let j=0
    while(j<5){
     if(!(rows[i]&(16>>j))){j++;continue}
     const first=j
     while(j<5&&(rows[i]&(16>>j)))j++
     const len=(j-first)*unit,k=pos+(first+j-5)*.5*unit
     if(axis){
      const X=x+axis*k,Y=y+(3-i)*unit
      const a=side(X-len/2,Y,axis,.015),b=side(X+len/2,Y,axis,.015)
      box(root,trim,c,X,Y,(a[2]+b[2])*.5,len,unit,.003,0,-Math.atan((b[2]-a[2])/len))
     }
     else box(root,lamps,c,x,y+(3-i)*unit,z+k,.002,unit*.894,len)
    }
   }
   pos+=step
  }
 }
 box(root,trim,ink,-2.679,.407,0,.032,.197,.555)
 box(root,bright,gun,-2.695,.407,0,.009,.159,.494)
 box(root,trim,sealColor(),-2.701,.407,0,.005,.145,.478)
 sign(police?'041':'VALE 08',-2.707,.406,0,.0095,6.43,police?ice:0xffdfa3,0)
 sign('VALE',-2.684,.767,0,.0077,11.8,white,0)
 for(const d of S){
  const x=d>0?2.69:-2.688,y=d>0?.47:.617
  for(const s of S){
   tube(root,bright,alloy,[[x,y-.022,0],[x,y+.033,s*.057],[x,y+.033,s*.109]],.008)
   tube(root,lamps,lens,[[x+.004*d,y+.011,0],[x+.004*d,y+.033,s*.022]],.004)
  }
 }
 // Three body specifications share their shell. The intercept package
 // carries a protected nose and a roof bridge. The track car has a full
 // split rear wing, side fences, and additional extractor slats.
 const wing=node(root,'Active tail',-2.366,.918,0)
 for(const s of S){
  const lip=line(30,t=>{const [x,y,z]=top(-2.405-.039*t,t*.943,s);return [x,y+.023,z]})
  const edge=lip.map(([x,y,z])=>[x-.087,y+.032,z])
  strip(root,paint,rs?carbon:coat,lip,edge)
  strip(root,trim,gun,edge,edge.map(([x,y,z])=>[x+.01,y-.037,z]))
  tube(root,bright,police?gun:accent,edge,.006)
  if(rs){
   plate(root,trim,carbon,[[-2.16,.907,s*.512],[-2.303,1.158,s*.512],[-2.433,1.166,s*.512],[-2.313,.909,s*.512]])
   for(const dx of [-.058,.044])tube(root,bright,gun,[[-2.235+dx,.907,s*.53],[-2.358+dx,1.143,s*.53]],.021)
   box(wing,paint,ink,-.028,.232,s*.457,.238,.044,.925,0,0,-.112)
   box(wing,paint,coat,-.069,.243,s*.94,.293,.147,.023,0,0,-.112)
   box(wing,lamps,red,-.151,.23,s*.454,.014,.008,.878,0,0,0,1.5)
   tube(root,trim,ink,[[-1.368,1.125,.512*s],[-1.792,1.039,.714*s],[-1.911,.977,.815*s]],.034)
   for(let i=0;i<6;i++){
    const x=-1.876+.114*i
    const slots=line(18,t=>{const [a,b,c]=roof(x,.91*t,s);return [a,b+.015,c]})
    strip(root,trim,carbon,slots,slots.map(([x,y,z])=>[x+.047,y+.01,z]))
   }
   // Low fins set behind the wheel.
   plate(root,paint,coat,[[2.419,.177,s*.992],[2.027,.178,s*1.016],[2.11,.293,s*1.015]])
  }
  if(police){
   const outside=s*.477
   box(root,trim,carbon,-.293,1.45,outside,.156,.056,.132,0,0,.025)
   box(root,trim,ink,-.303,1.507,s*.317,.238,.069,.639)
   box(root,bright,gun,-.303,1.549,s*.312,.202,.017,.614)
   const signal=s>0?left:right,lightColor=s>0?0x28afff:0xff3922
   for(const d of S){
    for(let i=0;i<6;i++){
     box(root,signal,lightColor,-.303+d*.119,1.512,s*(.071+.096*i),.033,.046,.079,0,0,0,2.06)
    }
    box(root,signal,lightColor,d>0?2.69:-2.684,d>0?.323:.477,.292*s,.012,.028,.079,0,0,0,1.82)
   }
   box(root,signal,lightColor,-.303,1.512,.64*s,.164,.044,.016,0,0,0,2.06)
   tube(root,trim,carbon,[[2.525,.186,.469*s],[2.63,.236,.469*s],[2.652,.509,.469*s],[2.589,.562,.469*s]],.032)
   tube(root,trim,carbon,[[2.674,.272,.478*s],[2.674,.272,.191*s]],.026)
   // Broad protective waist ribbon and unit designation.
   const shield=line(32,t=>side(-1.082+2.121*t,.568,s,.018))
   strip(root,paint,white,shield,shield.map(([x,y,z])=>side(x,.596,s,.013)))
   tube(root,bright,gun,shield,.009)
   sign('POLICE',.327,.665,0,.0148,7.3,ink,s)
  }
 }
 if(police){
  const base=crown(-.882)
  box(root,trim,carbon,-.882,base,0,.081,.029,.066,0,0,.323)
  tube(root,trim,ink,[[-.882,base+.007,0],[-.998,1.642,0]],.005)
 }else if(!rs){
  // A second floating tail blade lifts in a straight line at highway speed.
  box(wing,paint,ink,-.117,.015,0,.115,.026,1.604,0,0,-.056)
  for(const s of S)box(wing,bright,gun,-.076,-.041,s*.489,.029,.123,.031,0,0,.31)
 }
 // Directional turbine wheels. The vented discs are attached to the
 // axle, with a separate unsprung caliper that does not spin with them.
 const wheels=[]
 for(const d of S)for(const s of S){
  const pivot=node(root,d>0?'Front upright':'Rear upright',d*axleX,tyre,s*.842)
  const spin=node(pivot,'Rotating assembly')
  const side=node(spin,'Rim')
  if(s<0)side.rotation.y=PI
  const rubberProfile=[[.289,-.144,.54],[.353,-.148,.81],[.384,-.134,1.04],[.402,-.103,.87],
    [.403,-.067,1.3],[.403,-.055,1.12],[.397,-.049,.31],[.403,-.042,1.06],
    [.403,-.009,1.23],[.397,0,.37],[.403,.009,1.23],[.403,.042,1.06],
    [.397,.049,.31],[.403,.055,1.12],[.403,.067,1.3],[.402,.11,.94],[.388,.139,1.09],[.365,.153,.87],
    [.321,.156,.79],[.299,.149,.62],[.29,.14,.63],[.289,-.144,.63]]
  band(side,trim,rubber,0,0,0,rubberProfile,48)
  halo(side,trim,gun,0,0,.157,.315,.004,.78,48)
  halo(side,trim,gun,0,0,.155,.348,.002,.57,48)
  band(side,trim,ink,0,0,0,[[.265,-.103],[.294,-.103],[.295,.15],[.26,.153],[.26,-.103]],48)
  band(side,bright,rs?gun:alloy,0,0,0,[[.294,.129,.67],[.296,.158,.95],[.284,.166,1.13],[.272,.152,.76]],48)
  band(side,bright,0x666d73,0,0,0,[[0,.072],[.193,.072],[.201,.067],[.201,.047],[0,.047]],36)
  halo(side,bright,0x90969b,0,0,.073,.189,.017,.7,36)
  for(let i=0;i<26;i++){
   const a=tau*i/26
   box(side,trim,sealColor(),.18*cos(a),.18*sin(a),.074,.011,.011,.003,0,0,a)
   box(side,trim,rubber,.355*cos(a),.355*sin(a),.155,.011,.024,.003,0,0,a,1.53)
  }
  for(let i=0;i<39;i++){
   const a=tau*i/39
   box(side,trim,ink,.4*cos(a),.4*sin(a),0,.005,.008,.211,0,0,a)
  }
  const count=rs?7:police?6:10
  for(let i=0;i<count;i++){
   const a=tau*i/count
   const spoke=(f,t,z)=>{
    const angle=a+f*tau/count
    return [t*cos(angle),t*sin(angle),z]
   }
   const q=[spoke(.026,.061,.132),spoke(.182,.263,.17),spoke(.373,.293,.158),
    spoke(.66,.275,.162),spoke(.568,.229,.155),spoke(.226,.059,.133)]
   plate(side,bright,rs?0x746052:gun,q)
   strip(side,trim,ink,q,q.map(([x,y,z])=>[x,y,z-.022]))
   plate(side,bright,rs?bronze:alloy,[spoke(.06,.07,.144),spoke(.21,.258,.181),
    spoke(.37,.283,.169),spoke(.507,.278,.176),spoke(.305,.238,.174)])
   if(!police)plate(side,bright,rs?coat:accent,[spoke(.45,.248,.181),spoke(.552,.274,.175),spoke(.641,.265,.17)])
  }
  if(police){
   band(side,trim,carbon,0,0,0,[[0,.184],[.163,.179],[.188,.156]],32)
   halo(side,bright,alloy,0,0,.181,.162,.006)
  }
  band(side,bright,gun,0,0,0,[[0,.188],[.072,.188],[.083,.175],[.085,.123]],22)
  halo(side,bright,rs?bronze:alloy,0,0,.19,.049,.004,.98,24)
  halo(side,trim,ink,0,0,.19,.041,.041,.98,22)
  for(let i=0;i<5;i++){
   const a=tau*i/5
   box(side,bright,alloy,.058*cos(a),.058*sin(a),.191,.013,.013,.008,0,0,a)
  }
  box(pivot,paint,rs?red:police?white:bronze,-.191,.027,s*.103,.064,.157,.051,0,0,-.114)
  wheels.push({pivot,spin,d,s})
 }
 // Passing traffic keeps the hero mesh up close. Beyond the changeover,
 // the sampled sections retain its highlight lines, day lamps and brakes.
 // Both levels share paint and lighting state. Hysteresis prevents flicker
 // at the boundary when a camera tracks a vehicle at a matching speed.
 let model=root
 if(detail==='traffic'){
  model=new T.LOD()
  model.name=root.name
  model.scale.copy(root.scale);root.scale.setScalar(1)
  const distant=node(null,'Distant shell')
  const xs=stations.filter((x,i)=>{
   const d=abs(abs(x)-axleX)
   return d<=radius+1e-7 ? i%4===0||d>radius-.001 : i%5===0||d<radius+.003||x===endFront
  })
  for(const s of S){
   sheet(distant,paint,coat,xs.length-1,6,(u,v,i)=>[...top(xs[i],v,s),.83+.25*v])
   sheet(distant,paint,coat,xs.length-1,5,(u,v,i)=>{
    const x=xs[i]
    return [...flank(x,v,s),.93-.46*v,police&&x>-1.173&&x<1.099&&v>.115&&v<.727?white:coat]
   })
   for(const [a,b,metal] of [[-2.04,rearRoof,0],[rearRoof,.018,1],[.018,1.11,0]]){
    sheet(distant,metal?paint:glass,metal?(rs||police?carbon:coat):0x183752,6,3,(u,v)=>roof(mix(a,b,u),v,s))
   }
   sheet(distant,glass,0x132235,12,3,(u,v)=>pane(u,v,s))
   const rim=line(12,t=>roof(mix(-2.04,1.11,t),1,s))
   strip(distant,paint,coat,rim,rim.map(([x])=>top(x,.807,s)))
   box(distant,trim,carbon,0,.176,.946*s,2.385,.089,.059)
   for(const x of centres){
    band(distant,trim,rubber,x,tyre,.845*s,[[0,-.145*s],[.402,-.145*s],[.403,.139*s],[.291,.153*s],[0,.153*s]],16)
    band(distant,paint,rs?bronze:alloy,x,tyre,1.005*s,[[.291,0],[.271,.011*s],[.182,.013*s,.27],[.083,.012*s,.43]],16)
    halo(distant,trim,gun,x,tyre,1.019*s,.08,.08,.97,10)
    for(let i=0;i<7;i++){
     const a=tau*i/7
     box(distant,trim,gun,x+.182*cos(a),tyre+.182*sin(a),1.021*s,.166,.037,.006,0,0,a+.21)
    }
   }
   ribbon(distant,trim,ink,1,0,s*.92,t=>.4,t=>.534+.043*t,.021)
   ribbon(distant,trim,ink,1,0,s*.9,t=>.199,t=>.347,.021)
   ribbon(distant,trim,ink,-1,s*.353,s*.899,t=>.201,t=>.46,.021)
   box(distant,trim,carbon,-2.447,.938,s*.438,.099,.047,.872)
   ribbon(distant,lamps,lens,1,.23*s,.92*s,t=>.462+.013*t,t=>.508+.053*t,.031,2.15)
   ribbon(distant,trim,ink,-1,0,.934*s,t=>.523,t=>.719+.024*t,.021)
   ribbon(distant,lamps,red,-1,0,.934*s,t=>.641+.031*t,t=>.684+.033*t,.033,1.98)
   ribbon(distant,stop,red,-1,.434*s,.877*s,t=>.568,t=>.626,.032)
   if(police)box(distant,s>0?left:right,s>0?ice:red,-.301,1.506,.322*s,.218,.082,.634)
   if(rs)box(distant,trim,carbon,-2.287,1.023,.51*s,.132,.279,.029,0,0,.49)
  }
  for(const x of [endBack,endFront]){
   sheet(distant,paint,coat,8,3,(u,v)=>[x,mix(.156,top(x,2*u-1)[1],v),(2*u-1)*width(x),.31+.6*v])
  }
  box(distant,trim,ink,0,.248,0,4.939,.235,1.474)
  box(distant,trim,ink,-2.695,.396,0,.018,.169,.52)
  box(distant,lamps,white,-2.706,.391,0,.003,.04,.311)
  if(rs)box(distant,trim,carbon,-2.396,1.143,0,.24,.059,1.87)
  if(police)box(distant,trim,ink,-.293,1.452,0,.118,.058,.97)
  model.addLevel(root,0);model.addLevel(distant,37,.092)
  distant.visible=false
 }
 // A feathered contact term under the chassis avoids a floating wheel
 // when the street is running with shadow maps disabled.
 const shadow=own(new T.BufferGeometry()),pos=[],rgba=[],idx=[]
 const radii=[0,.54,.84,1]
 for(let j=0;j<radii.length;j++)for(let i=0;i<=36;i++){
  const a=i*tau/36,r=radii[j],q=j*37+i
  const ease=x=>Math.sign(x)*abs(x)**.51
  pos.push(r*2.693*ease(cos(a)),.008,r*1.051*ease(sin(a)))
  rgba.push(.004,.006,.009,[.86,.72,.46,0][j])
  if(j&&i)idx.push(q-38,q-1,q,q-38,q,q-37)
 }
 shadow.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shadow.setAttribute('color',new T.Float32BufferAttribute(rgba,4));shadow.setIndex(idx)
 const poolShadow=own(new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}))
 poolShadow.forceSinglePass=true
 const shade=new T.Mesh(shadow,poolShadow);shade.name='Ambient contact';root.add(shade)
 // Finalize once. All vertices under a single rigid pivot and material
 // share an indexed mesh, including the badge, louvers and rim cuts.
 for(const {p,m,positions,indices,colors} of groups.values()){
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,m);mesh.name=p.name+' / '+m.name;p.add(mesh)
 }
 groups.clear();block.dispose()
 let clock=0,angle=0,disposed=false
 function update(dt=0,speed=0,steer=0,brake=0,t){
  if(disposed)return
  dt=Number.isFinite(dt)?max(0,dt):0
  clock=Number.isFinite(t)?t:clock+dt
  speed=Number.isFinite(speed)?speed:0
  steer=Number.isFinite(steer)?max(-.62,min(.62,steer)):0
  angle=(angle-dt*speed/tyre)%tau
  for(const {pivot,spin,d,s} of wheels){
   pivot.rotation.y=d>0?-Math.atan2(Math.tan(steer),1-s*.842/(2*axleX)*Math.tan(steer)):0
   spin.rotation.z=angle
  }
  const pressure=sat(Number(brake)||0)
  stop.color.setScalar(.34+pressure*3.56)
  const lift=fade(abs(speed),13,34)
  if(!police){
   wing.position.y=.918+(rs?.019:.078)*lift
   wing.rotation.z=(rs?-.143:-.08)*pressure*lift
  }
  if(police){
   const phase=((clock%1.02)+1.02)%1.02
   const flash=x=>x<.081||x>.128&&x<.229?2.67:.087
   left.color.setScalar(flash(phase));right.color.setScalar(flash((phase+.51)%1.02))
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true;model.removeFromParent();model.clear()
  if(model.isLOD)model.levels.length=0
  for(const res of pool)res.dispose()
  pool.clear()
 }
 update()
 return {root:model,update,dispose}
}
