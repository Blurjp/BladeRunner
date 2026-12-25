// Coordinates are signed world metres. A neighborhood is a set of square
// sidewalk loops with rounded corners, always outside the painted traffic lane.
function promenade27(neighbors=null){
 const root=new T.Group(),owned=new Set(),layers=[],rgb=new Map()
 root.name='Late market • pavement'
 const pi=Math.PI,half=pi/2,sin=Math.sin,cos=Math.cos
 const wrap=(x,n)=>x-Math.floor(x/n)*n
 const save=v=>{owned.add(v);return v}
 const steel=save(new T.MeshStandardMaterial({roughness:.4,metalness:.3}))
 const cloth=save(new T.MeshLambertMaterial({side:T.DoubleSide}))
 // Let the follow camera pass through the crowd without a full-screen coat.
 // Screen-door coverage preserves normal depth testing and avoids draw sorting.
 cloth.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',[
   '#include <clipping_planes_fragment>',
   'if(vViewPosition.z<1.12){',
   ' float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));',
   ' if(grain>=smoothstep(.41,1.12,vViewPosition.z))discard;',
   '}'
  ].join('\n'))
 }
 const lit=save(new T.MeshBasicMaterial({toneMapped:false}))
 const tint=h=>{if(!rgb.has(h))rgb.set(h,new T.Color(h));return rgb.get(h)}
 const hash=(a,b)=>{
  let n=Math.imul(a,0x3845d36f)^Math.imul(b,0x17b83ef3)^1303193
  n=Math.imul(n^(n>>>15),0x7feb352d)
  return (n^(n>>>16))>>>0
 }
 function batch(label,g,m,count){
  const b=save(new T.InstancedMesh(save(g),m,count))
  b.name=label;b.frustumCulled=false;b.count=0
  b.instanceMatrix.setUsage(T.DynamicDrawUsage)
  b.setColorAt(0,tint(0xffffff));b.instanceColor.setUsage(T.DynamicDrawUsage)
  root.add(b);layers.push(b);return b
 }
 // Local forward is +Z. Direct writes avoid allocating an object per joint.
 let x=0,z=0,c=1,s=0,size=1
 function base(X,Z,yaw,k=1){x=X;z=Z;c=cos(yaw);s=sin(yaw);size=k}
 function draw(b,X,Y,Z,w,h,d,color,pitch=0){
  const i=b.count++
  const a=b.instanceMatrix.array,j=i*16,C=pitch?cos(pitch):1,S=pitch?sin(pitch):0
  const W=w*size,H=h*size,D=d*size
  a[j]=c*W;a[j+1]=0;a[j+2]=-s*W
  a[j+4]=s*S*H;a[j+5]=C*H;a[j+6]=c*S*H
  a[j+8]=s*C*D;a[j+9]=-S*D;a[j+10]=c*C*D
  a[j+12]=x+size*(X*c+Z*s);a[j+13]=size*Y;a[j+14]=z+size*(Z*c-X*s)
  b.setColorAt(i,tint(color))
 }
 function profile(rows,n=8,scallop=false){
  const g=new T.BufferGeometry(),xyz=[],index=[]
  for(let j=0;j<rows.length;j++){
   const [y,w,d,v=0]=rows[j]
   for(let i=0;i<n;i++){
    const a=i*2*pi/n
    xyz.push(w*sin(a),y+(scallop&&j===0&&i%2?.042:0),d*cos(a)+v)
    if(j){
     const A=(j-1)*n+i,B=(j-1)*n+(i+1)%n
     index.push(A,B,A+n,A+n,B,B+n)
    }
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 const coat=batch('Outerwear',profile([[0,.02,.01],[.01,.235,.165],[.35,.194,.138],[.55,.171,.127],[.81,.216,.16],[.926,.224,.126],[1,.096,.098]]),cloth,420)
 const limb=batch('Sleeves and trousers',profile([[-.5,.36,.41],[-.42,.415,.447],[.33,.5,.5],[.5,.42,.42]],6),cloth,2450)
 const head=batch('Faces',profile([[-.51,.21,.24,.088],[-.35,.42,.437,.05],[.12,.50,.50],[.38,.422,.446],[.51,.1,.09]],8),cloth,1250)
 const flex=batch('Commuter details',new T.BoxGeometry(),cloth,2500)
 const cap=batch('Rain canopies',profile([[0,.64,.64],[.108,.518,.518],[.205,.278,.278],[.24,.013,.013]],20,true),cloth,295)
 const iron=batch('Service carts',new T.BoxGeometry(),steel,2400)
 const strip=batch('Strip lamps',new T.BoxGeometry(),lit,1000)
 const pot=batch('Cookware',new T.CylinderGeometry(.5,.44,1,12),steel,420)
 const plane=new T.PlaneGeometry()
 function texture(w,h,paint){
  if(typeof document==='undefined')return null
  const cv=document.createElement('canvas');cv.width=w;cv.height=h
  const ctx=cv.getContext('2d')
  if(!ctx?.createRadialGradient)return null
  paint(ctx)
  const tx=save(new T.CanvasTexture(cv));tx.colorSpace=T.SRGBColorSpace
  tx.anisotropy=4
  return tx
 }
 // One seamless mottled wet-concrete sample for the sidewalks and stall frames.
 // Express UVs in metres to keep each fleck stable when the camera origin shifts.
 const texels=new Uint8Array(128*128*4)
 for(let j=0;j<128;j++)for(let i=0;i<128;i++){
  const id=(j*128+i)*4,q=hash(i,j),grit=q%61
  const mottling=20*sin((i+3*j)*pi/64)+14*cos((i*5-j*13)*pi/64)
  const g=Math.min(255,204+mottling+grit-(q%19===2?68:0))
  texels[id]=texels[id+1]=texels[id+2]=g;texels[id+3]=255
 }
 const pavementMap=save(new T.DataTexture(texels,128,128))
 pavementMap.wrapS=pavementMap.wrapT=T.RepeatWrapping
 pavementMap.generateMipmaps=true;pavementMap.minFilter=T.LinearMipmapLinearFilter
 pavementMap.magFilter=T.LinearFilter;pavementMap.needsUpdate=true
 steel.map=pavementMap
 steel.onBeforeCompile=program=>{
  program.vertexShader=program.vertexShader.replace('#include <uv_vertex>',[
   '#include <uv_vertex>',
   'vec3 stretch=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));',
   'vMapUv *= max(vec2(.14),vec2(abs(normal.x)>.5?stretch.z:stretch.x, abs(normal.y)>.5?stretch.z:stretch.y)*.68);'
  ].join('\n'))
 }
 const haze=texture(64,64,g=>{
  const v=g.createRadialGradient(32,32,1,32,32,32)
  v.addColorStop(0,'white');v.addColorStop(.52,'#ffffff62');v.addColorStop(1,'#ffffff00')
  g.fillStyle=v;g.fillRect(0,0,64,64)
 })
 const soft=(label,alpha,blend,count)=>batch(label,plane,save(new T.MeshBasicMaterial({
  map:haze,transparent:true,opacity:alpha,blending:blend,side:T.DoubleSide,depthWrite:false,forceSinglePass:true
 })),count)
 const shadow=soft('Contact shadows',.82,T.NormalBlending,470)
 const steam=soft('Kitchen vapor',.17,T.AdditiveBlending,390)
 const glow=soft('Lanterns in mist',.46,T.AdditiveBlending,430)
 const types=[
  ['DOCK  8','HOT BROTH    /    4.50','#ff8949',0xff8a41,0x763c36],
  ['TIDE PAPER','FERRY TIMES    /    2.00','#7fe5e6',0x86eeee,0x194552],
  ['SLEEPER','COFFEE    /    2.80','#ffdd9b',0xffcf73,0x51362d],
  ['NORTH PIER','NIGHT BLOOMS    /    6.00','#ff7d94',0xff7293,0x692b43]
 ]
 const signs=types.map(([name,sub,hue])=>{
  const map=texture(512,128,g=>{
   g.fillStyle='#101a22';g.fillRect(0,0,512,128)
   g.fillStyle=hue;g.fillRect(0,5,512,3);g.fillRect(0,120,512,3)
   g.textAlign='center';g.shadowColor=hue;g.shadowBlur=7
   g.font='bold 60px sans-serif';g.fillText(name,256,71,475)
   g.shadowBlur=0;g.fillStyle='#fff3da'
   g.font='bold 25px monospace';g.fillText(sub,256,107)
  })
  return batch(name,plane,save(new T.MeshBasicMaterial({map,toneMapped:false})),52)
 })
 const colors=[0xb56034,0xb87c46,0x1d3542,0x4e7273,0x315566,0x913a3d,0x263741,0x655653,0x6c3343,0x41414d,0x456057,0x796453]
 const faces=[0x884b32,0xd7a486,0x704532,0xae7554,0xe1b298,0xc4916c]
 const hair=[0x201e1d,0x39302d,0x242326,0x674130,0x978b83]
 const trousers=[0x263442,0x232328,0x303844,0x3f403a,0x4d3a39]
 const canopy=[0xa9522c,0x122d40,0x6b2a46,0xab332b,0x203847,0x386269,0x5c555d,0x274659]
 const dark=0x131a21
 // Foot plants slide back by the distance the hips travel in half a stride.
 // The second half of the cycle brings each ankle forward over the pavement.
 function body(n,X,Z,yaw,walk,dist2,rain){
  const scale=.89+.018*(n%12),width=.89+.039*((n>>>6)%7)
  const clothColor=colors[(n>>>11)%colors.length],legs=trousers[(n>>>9)%5]
  const skin=faces[(n>>>14)%6],top=hair[(n>>>7)%5],bag=(n>>>27)%5
  const umbrella=rain&&((n>>>19)%10)<6,style=(n>>>23)%4
  const close=dist2<31*31,mid=dist2<57*57
  const phase=wrap(walk/(1.28*scale)+(n%39)/39,1),wave=sin(2*pi*phase)
  const hip=.93+.018*sin(4*pi*phase-pi/2),bob=hip-.93
  base(X,Z,yaw,scale)
  draw(shadow,0,.004,-.02,.98,1.18,1,0x010611,-half)
  const rigged=neighbors&&dist2<11.5*11.5&&neighbors.place(n,X,Z,yaw,scale,width,umbrella,bag,bob)
  if(!rigged){
   const hem=style===0?.567:style===1?.712:.875
   draw(coat,0,hem+bob,-.014,width,1.51-hem,1,clothColor,-.052)
   draw(head,0,1.636+bob,.036,.189,.26,.218,skin,.044)
   const hood=style===2
   draw(head,0,(hood?1.64:1.712)+bob,hood?-.028:.021,hood?.269:.214,hood?.316:.145,hood?.25:.243,hood?clothColor:top)
   if(close){
    draw(limb,0,1.484+bob,.012,.289,.123,.257,style===1?0xa77851:clothColor)
    if(style===2||bag===3)draw(flex,0,1.637+bob,.138,.148,.036,.016,dark)
    else for(let a=-1;a<=1;a+=2){
     draw(flex,a*.04,1.642+bob,.134,.043,.011,.023,top)
     draw(flex,a*.04,1.624+bob,.136,.027,.009,.017,dark)
     draw(head,a*.092,1.626+bob,.029,.036,.062,.045,skin)
    }
    draw(flex,0,1.566+bob,.132,.055,.008,.011,0x894b44)
    draw(flex,0,1.581+bob,-.043,.115,.102,.12,skin)
    draw(limb,0,1.462+bob,.012,.341,.072,.281,style===1?0x552e21:legs)
    draw(flex,0,1.416+bob,-.147,.094,.019,.017,0xa8aaa3)
    for(let j=-1;j<=1;j+=2){
     draw(flex,j*.095,1.076+bob,.115,.112,.041,.038,clothColor,-.15)
     draw(flex,j*.095,1.096+bob,.138,.098,.011,.008,legs,-.15)
     draw(flex,j*.142*width,1.476+bob,-.014,.044,.023,.181,bag===1||bag===4?dark:legs)
    }
    draw(flex,0,1.608+bob,.142,.031,.045,.021,skin)
    draw(flex,0,1.282+bob,.137,.013,.322,.014,dark,.108)
    draw(flex,.109,1.347+bob,.136,.073,.027,.01,0xbaaf8f)
    if(style===3)draw(flex,0,1.729+bob,.112,.214,.018,.18,top,.15)
    if(style===0)draw(limb,0,1.074+bob,.006,.42,.044,.302,dark)
   }
   if(mid){
    if(bag===1||bag===4){
     draw(flex,0,1.243+bob,-.182,.314,.394,.165,dark,.09)
     draw(flex,0,1.232+bob,-.265,.254,.13,.023,legs,.09)
     draw(flex,0,1.294+bob,-.284,.241,.014,.007,0x8fb2ae)
    }
    if(style===3)draw(flex,0,1.342+bob,-.146,.319,.027,.012,0xc1b69f)
   }
   for(let a=-1;a<=1;a+=2){
    const f=wrap(phase+(a<0?.5:0),1),swing=f<.5?0:sin(pi*(f*2-1))
    const az=f<.5?.32-f*1.28:-.32*cos(pi*(f*2-1)),ay=.097+.139*swing
    const dy=hip-ay,dx=.108*a*width
    if(mid){
     const len=Math.hypot(az,dy),bend=Math.sqrt(Math.max(.0003,.455*.455-len*len*.25))
     const ky=(hip+ay)*.5+az*bend/len,kz=az*.5+dy*bend/len
     draw(limb,dx,(hip+ky)*.5,kz*.5,.2,.492,.195,legs,-Math.atan2(kz,hip-ky))
     draw(limb,dx,(ky+ay)*.5,(kz+az)*.5,.145,.476,.154,legs,Math.atan2(kz-az,ky-ay))
     draw(flex,dx,ay-.051,az+.031,.118,.081,.175,dark,swing*.34)
     if(close){
      draw(head,dx,ky,kz,.149,.151,.159,legs)
      draw(head,dx,ay-.055,az+.119,.128,.078,.129,dark,swing*.34)
      draw(limb,dx,ay+.025,az,.149,.145,.172,dark)
      draw(flex,dx,ay+.037,az+.084,.089,.024,.017,0x373d3d)
      draw(flex,dx,ay-.084,az+.055,.121,.023,.205,0x252a30,swing*.34)
     }
    }else draw(limb,dx,(hip+ay)*.5,az*.5,.183,.92,.17,legs,-az)
    const side=a*.247*width
    const hold=a===1&&umbrella,pull=a===-1&&bag===2
    const stride=hold?.008:pull?-.114:-az*.43
    if(mid){
     const ey=1.135+bob,hz=hold?.199:pull?-.31:2*stride+.062
     const hy=(hold?1.303:pull?.915:.92)+bob+stride*stride
     draw(limb,side,1.281+bob,stride*.5,.136,.376,.157,clothColor,-stride*3.07)
     draw(limb,side,(hy+ey)*.5,(hz+stride)*.5,.122,Math.hypot(hz-stride,hy-ey)+.049,.124,clothColor,Math.atan2(stride-hz,ey-hy))
     draw(head,side,hy,hz,.093,.117,.098,skin)
     if(close){
      draw(head,side,ey,stride,.128,.129,.136,clothColor)
      draw(head,side,1.427+bob,0,.155,.162,.174,clothColor)
      draw(limb,side,1.367+bob,stride*.3,.146,.029,.162,bag===4?0xb3cec8:legs,-stride*3.07)
      draw(limb,side,hy*.819+ey*.181,hz*.819+stride*.181,.133,.03,.139,legs,Math.atan2(stride-hz,ey-hy))
     }
    }else draw(limb,side,1.183+bob,stride,.126,.538,.144,clothColor,-stride*4)
   }
  }
  if(umbrella){
   const shade=canopy[(n>>>18)%8]
   draw(cap,.247*width,1.88+bob,.19,1,1,1,shade,.05+wave*.016)
   if(mid){
    draw(flex,.247*width,1.693+bob,.204,.019,.96,.019,dark)
    draw(flex,.247*width,2.118+bob,.205,.044,.085,.044,dark)
    draw(limb,.247*width,1.968+bob,.19,.044,.302,.044,dark)
    draw(limb,.247*width,1.984+bob,.19,.122,.036,.122,0x566377)
    draw(limb,.247*width,1.329+bob,.191,.042,.213,.042,0x202528)
   }
  }
  if(bag===2&&mid){
   draw(flex,-.28,.327,-.563,.306,.478,.223,canopy[(n>>>8)%8],.37)
   draw(flex,-.28,.71,-.404,.032,.45,.031,0x62747a,.37)
   draw(flex,-.28,.338,-.683,.217,.104,.043,dark,.37)
   draw(flex,-.28,.052,-.606,.267,.101,.115,dark)
  }
 }
 const stripColors=[0xbbccdd,0xe0b172,0xd37757,0x90bac3]
 const lamp=new T.PointLight(0xffd396,0,7)
 root.add(lamp)
 let nearest,nearestX,nearestZ,nearestTint,disposed=false
 function stall(kind,X,Z,yaw,t,rain,dist2){
  base(X,Z,yaw)
  const glowColor=types[kind][3],paint=types[kind][4],bar=0x25353a
  draw(iron,0,.518,0,3.5,1,.855,paint)
  draw(iron,0,.094,0,3.53,.168,.88,dark)
  draw(iron,0,1.03,.015,3.64,.087,.97,bar)
  draw(iron,0,1.69,-.446,3.45,1.309,.083,bar)
  draw(iron,0,2.51,.097,3.68,.56,1.22,paint)
  draw(signs[kind],0,2.51,.717,2.21,.545,1,0xffffff)
  draw(strip,0,2.21,.637,3.64,.047,.049,glowColor)
  draw(strip,0,2.19,.012,3.18,.052,.272,0xfff2d5)
  draw(glow,0,2.206,.673,4.29,.725,1,glowColor)
  draw(shadow,0,.007,.33,4.45,2.71,1,dark,-half)
  draw(glow,0,.011,1.11,4.9,rain?4.8:2.8,1,glowColor,-half)
  for(let side=-1;side<=1;side+=2){
   draw(iron,side*1.682,1.68,.367,.059,1.17,.063,dark)
   draw(strip,side*1.59,1.75,-.368,.05,.619,.066,glowColor)
   draw(iron,side*1.61,2.747,.107,.195,.215,1.135,bar)
   draw(iron,side*1.612,.584,.444,.113,.641,.088,bar)
   draw(iron,side*1.555,.231,.426,.343,.3,.11,dark)
   draw(strip,side*1.42,2.471,.715,.316,.051,.013,glowColor)
  }
  if(dist2>58*58)return
  const bx=X+s*1.14,bz=Z+c*1.14,d=bx*bx+bz*bz
  if(d<nearest){nearest=d;nearestX=bx;nearestZ=bz;nearestTint=glowColor}
  for(let j=-4;j<=4;j++){
   draw(iron,.267*j,.61,.441,.214,.64,.036,j%2?paint:bar)
   draw(strip,.267*j,.877,.48,.196,.022,.018,glowColor)
   draw(iron,.285*j,1.72,-.397,.191,.696,.047,dark)
   draw(strip,.285*j,1.98,-.365,.15,.047,.014,0xccad83)
   draw(iron,.285*j,2.81,.168,.05,.024,.98,bar)
   if(rain)draw(glow,.291*j,.012,2.5,.243,4+1.5*sin(j*7.123),1,glowColor,-half)
  }
  draw(strip,0,.178,.461,3.14,.024,.037,glowColor)
  for(let j=0;j<2;j++){
   const v=j===0?-1.34:1.38
   draw(pot,v,1.975,.53,.212,.361,.229,glowColor)
   draw(pot,v,2.151,.53,.128,.117,.131,bar)
   draw(strip,v,1.952,.658,.145,.147,.011,0xffe9c8)
   draw(glow,v,1.952,.661,.992,.977,1,glowColor)
  }
  // An attendant lit by the counter. A low head tilt reads as checking the till.
  const dy=.019*Math.sin(t*2.47+kind)
  draw(coat,.205,.862+dy,-.136,1,.707,1,0x303f46,.08)
  draw(flex,.204,1.289+dy,.051,.309,.418,.034,paint,.09)
  draw(head,.205,1.68+dy,-.037,.2,.265,.209,faces[kind],.31)
  draw(head,.205,1.747+dy,-.091,.226,.18,.247,0x1e1919,.34)
  draw(flex,.205,1.782+dy,-.009,.221,.037,.247,paint,.19)
  draw(flex,.205,1.693+dy,.057,.157,.031,.029,bar)
  for(let a=-1;a<=1;a+=2){
   draw(limb,.205+a*.252,1.32+dy,-.008,.141,.371,.153,0x303f46,-.56)
   draw(limb,.205+a*.252,1.196+dy,.194,.129,.299,.147,0x444555,1.233)
   draw(head,.205+a*.251,1.244+dy,.346,.086,.119,.128,faces[kind])
  }
  for(let j=0;j<6;j++){
   const u=-.468-.161*j
   draw(pot,u,1.175,.212,.111,.201,.101,0xd7c49e)
   draw(pot,u,1.257,.212,.124,.042,.127,bar)
  }
  if(kind%2===0){
   for(let j=0;j<2;j++){
    const u=.809+j*.492
    draw(pot,u,1.244,.079,.386,.361,.397,0x86908b)
    draw(pot,u,1.416,.079,.415,.046,.45,0x36383a)
    draw(pot,u,1.437,.079,.302,.028,.329,0xb77554)
    for(let k=0;k<6;k++){
     const f=wrap(.55*t+k/6+j*.37,1),r=.19+.51*f,xx=u+.13*sin(3.125*f+t+j)+.14*f
     draw(steam,xx,1.459+f*.84,.131,r,r*1.738,1,f>.832?0x5a514e:0xb4cad0)
    }
   }
  }else if(kind===1){
   for(let a=0;a<2;a++)for(let j=0;j<6;j++){
    draw(flex,.804+a*.461,1.098+j*.051,.119,.387,.045,.539,j%2?0xb5af9c:0x968675)
   }
  }else{
   for(let j=0;j<3;j++){
    const u=.736+j*.309
    draw(pot,u,1.189,.134,.211,.267,.244,bar)
    for(let k=-1;k<=1;k++){
     draw(limb,u+k*.066,1.432,.134,.08,.327,.089,0x326749,k*.438)
     draw(head,u+k*.071,1.55+.085*sin(j*3+k),.141+k*.075,.144,.157,.142,k===0?0xe07769:0xf6d591)
    }
   }
  }
 }
 function pavement(a,b,ox,oz,t,rain){
  // Three-metre concrete paving strip between the lane and the building plinth.
  for(let side=0;side<4;side++){
   const yaw=side*half,C=cos(yaw),S=sin(yaw)
   const u=ox+S*26.13,v=oz+C*26.13,d2=u*u+v*v
   if(d2>104*104)continue
   const h=hash(a*4+side,b),metal=0x393e43,stone=0x49535a
   base(u,v,yaw)
   draw(iron,0,-.025,0,side%2?48.97:55.49,.041,3.237,stone)
   draw(iron,0,-.003,1.496,52.02,.018,.091,0x84664c)
   draw(iron,0,-.004,-1.366,48.92,.02,.312,dark)
   if(d2<66*66){
    for(let j=-12;j<=12;j++){
     draw(iron,2*j,-.003,0,.031,.019,3.22,dark)
     draw(iron,2*j+.419,-.003,1.382,.78,.018,.067,metal)
    }
    for(let j=-2;j<=2;j++){
     const q=9*j+2.63
     draw(iron,q,-.002,1.225,.85,.022,.52,dark)
     for(let m=-3;m<=3;m++)draw(iron,q+m*.116,.005,1.22,.052,.016,.52,metal)
     draw(strip,q+2.067,.012,1.481,.546,.01,.044,stripColors[h%4])
    }
   }
   // Avoid clutter at intersections. A few quiet curbs have no concession.
   if(h%4===0||d2>82*82)continue
   const mx=ox+S*25.084,mz=oz+C*25.084
   stall((h>>>9)%4,mx,mz,yaw,t,rain,d2)
  }
 }
 let reserveA=null,reserveB=null,rotation=0
 function reserve(X,Z,yaw=0){
  reserveA=X==null?null:Math.floor(X/80)
  reserveB=Z==null?null:Math.floor(Z/80)
  rotation=Math.round(yaw/half)*half
 }
 function blocked(X,Z){
  const a=Math.floor(X/80),b=Math.floor(Z/80)
  const u=X-a*80-40,v=Z-b*80-40
  if(Math.min(Math.abs(u),Math.abs(v))>2.12||Math.abs(Math.max(Math.abs(u),Math.abs(v))-25.084)>.802)return false
  const side=Math.abs(u)>Math.abs(v)?(u>0?1:3):(v>0?0:2)
  return hash(a*4+side,b)%4!==0
 }
 const r0=1.165,r1=2.316
 const D0=50+r0*half,D1=50+r1*half
 const L0=D0*3+31,L1=D1*3+31,turn=(r1-r0)*.5,round=pi*turn
 const total=L0+L1+2*round
 // A walker remembers the selected passing side while close to Eli. Test
 // both sides against solid stalls and the curb before steering laterally.
 const passing=new Map()
 let epoch=0
 function yieldToPlayer(id,x,z,yaw,px,pz,t){
  const dx=cos(yaw),dz=-sin(yaw)
  const lateral=x*dx+z*dz,along=z*dx-x*dz
  if(Math.abs(lateral)>.84||Math.abs(along)>2.55)return
  const q=Math.min(1,Math.max(0,(2.55-Math.abs(along))/2.05))
  const weight=q*q*(3-2*q)
  const prev=passing.get(id)
  const direction=prev?.sign??(lateral<0?-1:1)
  const clear=(X,Z)=>{
   const off=Math.min(Math.abs(X-Math.round(X/80)*80),Math.abs(Z-Math.round(Z/80)*80))
   return off>12.17&&off<15.1&&!blocked(X,Z)
  }
  const X=px+x,Z=pz+z
  let best=0,sign=direction
  for(let j=0;j<2;j++){
   const side=j?-direction:direction
   let amount=side*Math.max(0,.77-side*lateral)
   // Leave a little extra room before the end of each stall so an
   // oncoming commuter won't have to step back into the player's path.
   while(Math.abs(amount)>.015){
    const U=X+amount*dx,V=Z+amount*dz
    if(clear(U,V)&&clear(U-.47*dz,V+.47*dx)&&clear(U+.47*dz,V-.47*dx))break
    amount*=.62
   }
   if(Math.abs(lateral+amount)>Math.abs(lateral+best)+.005){best=amount;sign=side}
   if(Math.abs(lateral+best)>.58)break
  }
  const target=best*weight,dt=prev?t-prev.time:1
  let shift=prev&&dt>=0&&dt<.18?prev.shift+(target-prev.shift)*(1-Math.exp(-dt*15)):target
  if(!clear(X+shift*dx,Z+shift*dz))shift=0
  const result=prev||{}
  result.shift=shift;result.x=x+dx*shift;result.z=z+dz*shift
  result.lean=shift*.14*Math.max(-1,Math.min(1,-along))
  result.sign=sign;result.epoch=epoch;result.time=t
  passing.set(id,result)
  return result
 }
 function procession(a,b,ox,oz,t,rain,X0,Z0){
  const reserved=reserveA===a&&reserveB===b
  const seed=hash(a,b*3+1),yaw=reserved?rotation:0
  const CS=cos(yaw),SN=sin(yaw)
  // At the occupied corner the two lanes join via semicircular turnarounds.
  // This keeps pedestrians clear of the awning, witnesses and both props.
  for(let lane=0;lane<(reserved?1:2);lane++){
   const m=hash(seed,lane)
   const n=reserved?32+m%6:16+m%6
   const length=reserved?total:(lane?4*D1:4*D0)
   const along=t*(1.07+.076*((m>>>14)%7))
   for(let j=0;j<n;j++){
    const id=hash(m,j+1)
    let travel=wrap(along+length*(j+.72*(id%113)/113+(m%29)/29)/n,length)
    let u,v,theta,curve=false
    let r=lane?r1:r0,d=lane?D1:D0,dir=lane?-1:1
    if(reserved){
     const mid=25+(r1+r0)*.5
     if(travel<L0)travel=wrap(travel+2*D0+14,4*D0)
     else if(travel<L0+round){
      const a=(travel-L0)/turn
      u=mid-turn*cos(a);v=20+turn*sin(a);theta=a;curve=true
     }else if(travel<L0+round+L1){
      r=r1;d=D1;dir=-1;travel=wrap(D1+45-(travel-L0-round),4*D1)
     }else{
      const a=(travel-L0-round-L1)/turn
      u=11+turn*sin(a);v=mid+turn*cos(a);theta=half+a;curve=true
     }
    }else if(dir===-1)travel=wrap(-travel,4*d)
    if(!curve){
     const q=Math.floor(travel/d),at=travel-d*q
     const a=Math.max(0,(at-50)/r)
     const U=Math.min(25,at-25)+r*sin(a),V=-25-r*cos(a)
     u=q===0?U:q===1?-V:q===2?-U:V
     v=q===0?V:q===1?U:q===2?-V:-U
     theta=half-q*half-a+(dir<0?pi:0)
    }
    const X=ox+CS*u+SN*v,Z=oz+CS*v-SN*u,dist2=X*X+Z*Z
    if(dist2>=100*100)continue
    const slide=dist2<8&&yieldToPlayer(id,X,Z,theta+yaw,X0,Z0,t)
    if(slide)body(id,slide.x,slide.z,theta+yaw+slide.lean,along,dist2,rain)
    else body(id,X,Z,theta+yaw,along,dist2,rain)
   }
  }
 }
 function step(t,X,Z,rain=true){
  if(disposed)return
  for(const b of layers)b.count=0
  nearest=1e6;epoch++
  const A=Math.floor(X/80),B=Math.floor(Z/80)
  for(let a=A-2;a<=A+2;a++)for(let b=B-2;b<=B+2;b++){
   const ox=a*80+40-X,oz=b*80+40-Z
   if(ox*ox+oz*oz>141*141)continue
   pavement(a,b,ox,oz,t,rain)
   procession(a,b,ox,oz,t,rain,X,Z)
  }
  for(const [id,p] of passing)if(p.epoch<epoch)passing.delete(id)
  lamp.intensity=nearest<81?11*(1-Math.sqrt(nearest)/9):0
  if(lamp.intensity>0){
   lamp.position.set(nearestX,2.018,nearestZ);lamp.color.setHex(nearestTint)
  }
  for(const b of layers){
   b.visible=b.count>0
   if(!b.count)continue
   for(const attr of [b.instanceMatrix,b.instanceColor]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,attr.itemSize*b.count);attr.needsUpdate=true
   }
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const obj of owned)obj.dispose()
  root.clear();passing.clear();rgb.clear();owned.clear()
 }
 return {root,step,reserve,blocked,dispose}
}
