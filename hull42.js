// Street-scale Nightjar 07. Local axes follow the pad, -Z is the nose.
// The passage, cockpit and window openings are holes in the actual hull.
// The dock and the seat animator consume the same metre grid.
function hull42(T,parent,own){
 const pi=Math.PI,tau=2*pi,S=[-1,1],V=(...a)=>new T.Vector3(...a)
 const group=name=>{const g=new T.Group();g.name=name;parent.add(g);return g}
 const fixed=group('NJ07 / airframe'),bridge=group('NJ07 / telescoping ramp')
 const leaves=S.map(n=>group('NJ07 / hatch '+n)),fans=[],buckets=new Map()
 let base=fixed,seed=0x22ac
 const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const ink=0x0b1015,black=0x111b21,carbon=0x1a242e,slate=0x293d49,titan=0x455762,
  steel=0x70838d,alum=0x9eadaa,enamel=0xc2c5bb,ceramic=0x8c9d9e,brass=0xa67a42,
  copper=0x955530,orange=0xde5721,ochre=0xcf8d35,chestnut=0x632f1f,leather=0x482520,
  white=0xffedd4,amber=0xff9429,teal=0x4ff7ed,ice=0x88d9ff,red=0xff3720,green=0x64ffa1
 function canvas(w,h,draw){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const ctx=c.getContext('2d')
  if(!ctx)return null
  draw(ctx,w,h)
  const t=own(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 const patina=canvas(256,256,(p,w,h)=>{
  p.fillStyle='#eff2f4';p.fillRect(0,0,w,h)
  for(let i=0;i<7500;i++){
   p.fillStyle='rgba(16,31,38,'+(.11*rng())+')'
   p.fillRect(rng()*w,rng()*h,rng()+.35,i%41?rng()+.41:1+rng()*22)
  }
  for(let i=0;i<88;i++){
   p.fillStyle=i%2?'#c3c6c6':'#fffae9'
   p.fillRect(i%3?rng()*255:0,rng()*255,1.3+i%7,.7)
  }
 })
 // Printed placards and luminous instrument clusters share a single atlas.
 const atlas=canvas(2048,1024,p=>{
  const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
  const type=(s,x,y,size,c='#c2faff',max=980)=>{
   p.fillStyle=c;p.font='bold '+size+'px monospace';p.fillText(s,x,y,max)
  }
  const a='#ffae5a',b='#76fff0',d='#081318',w='#fff1d8',g='#29444c'
  rect(0,0,2048,1024,d)
  type('NIGHTJAR',55,171,170,w,876)
  rect(60,200,480,7,a);rect(553,200,175,7,g);rect(740,200,221,7,g)
  type('07',1060,202,216,a,408)
  type('PORT',1575,106,92,b,435);type('AIR SERVICE',1575,186,58,w,425)
  rect(8,268,988,205,'#372213')
  type('MIND THE STEP',58,363,100,w,890)
  for(let j=0;j<27;j++)for(let k=0;k<28;k++)rect(20+j*35+k,396+k,19,1,a)
  type('CABIN   /   03',1060,364,114,b,917)
  type('NJ   /   07     •     SOUTH PORT',1064,451,50,w,910)
  for(let i=0;i<3;i++){
   const start=i*680
   rect(start+11,519,658,484,g);rect(start+15,524,650,474,'#071925')
   const axes=i===1?a:b
   type(['LIFT   /   LOCAL','SOUTH PORT   /   07','THERMAL   /   VTOL'][i],start+41,586,40,axes,606)
   for(let f=0;f<9;f++)rect(start+29,611+f*44,619,1,g)
   for(let f=0;f<15;f++)rect(start+29+f*44,605,1,366,g)
   if(i===1){
    for(let k=1;k<5;k++){
     p.beginPath();p.arc(start+346,804,k*42,0,tau);p.strokeStyle=k===4?a:g;p.lineWidth=3;p.stroke()
    }
    for(let j=0;j<3;j++)for(let k=0;k<7;k++)rect(start+238+j*82+k*9,935-k*48,10,7,b)
    type('N',start+333,648,32,w);type('NAV',start+42,958,34,b)
   }else{
    for(let j=0;j<4;j++){
     const u=start+68+(j%2)*286,y=661+Math.floor(j/2)*178
     type((j<2?'F':'A')+' '+(j%2?'R':'L'),u,y,30,w)
     type(i?'C':'RPM',u+162,y,26,a)
     for(let l=0;l<19;l++)rect(u+12*l,y+24,9,61,l>16?g:l>14?a:b)
     rect(u,y+97,230,2,g)
    }
   }
  }
 })
 const material=(name,opt)=>{
  const m=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,...opt}))
  m.name='NJ07 / '+name;return m
 }
 const basic=(name,opt={})=>{
  const m=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...opt}))
  m.name='NJ07 / '+name;return m
 }
 const metal=material('brushed alloy',{metalness:.33,roughness:.364,map:patina})
 const cloth=material('padded leather',{metalness:.03,roughness:.78,map:patina})
 const glow=basic('practicals'),marks=basic('displays',{map:atlas}),drive=basic('ion wash'),blink=basic('beacon')
 const canopy=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock:{value:0},motor:{value:0}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:[
   'varying vec2 st;uniform float clock,motor;',
   'void main(){vec2 uv=st;vec2 g=uv*vec2(70.,16.);',
   'float speed=fract(sin(floor(g.x)*231.71)*761.36);g.y+=11.7*speed;',
   'g.y+=clock*(.018+.24*speed*speed+.68*motor);',
   'float drop=(1.-smoothstep(.012,.19,length((fract(g)-.5)*vec2(1.,.53))))*step(.73,speed);',
   'float rim=1.-smoothstep(.0,.14,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));',
   'float arc=pow(max(0.,.5+.5*cos(12.*uv.x-5.*uv.y)),5.);',
   'gl_FragColor=vec4(vec3(.035,.16,.24)+drop*.11+arc*.037,.041+.19*rim+.065*arc+.143*drop*speed);',
   '#include <colorspace_fragment>',
   '}'
  ].join('\n')
 }));canopy.name='NJ07 / laminated rain glass'
 // Merge by movable part and finish, keeping the entire stationary hull to
 // a handful of submissions. Per-face normals preserve the panel breaks.
 const tint=new T.Color(),u=V(),v=V(),normal=V(),a0=V(),a1=V(),a2=V()
 function face(c,a,b,e,f,m=metal,gain=1,uv=[0,0,1,1]){
  const key=base.id+'-'+m.id
  if(!buckets.has(key))buckets.set(key,{base,m,p:[],n:[],k:[],uv:[],ind:[]})
  const buf=buckets.get(key),i=buf.p.length/3
  a0.fromArray(a);a1.fromArray(b);a2.fromArray(e)
  normal.crossVectors(u.subVectors(a1,a0),v.subVectors(a2,a0)).normalize()
  tint.setHex(c).multiplyScalar(gain)
  const vv=f?[a,b,e,f]:[a,b,e]
  for(const point of vv){
   buf.p.push(...point);buf.n.push(normal.x,normal.y,normal.z);buf.k.push(tint.r,tint.g,tint.b)
  }
  const [l,h,r,d]=uv
  buf.uv.push(l,h,r,h,r,d);buf.ind.push(i,i+1,i+2)
  if(f){buf.uv.push(l,d);buf.ind.push(i,i+2,i+3)}
 }
 function sticker(a,b,e,f,j,c=white,power=1.12){
  const [x,y,w,h]=[[4,2,1014,246],[1026,5,497,233],[1543,8,503,230],[4,262,1003,216],[1035,259,1008,233],[9,519,659,484],[689,519,659,484],[1369,519,659,484]][j]
  face(c,a,b,e,f,marks,power,[x/2048,1-(y+h)/1024,(x+w)/2048,1-y/1024])
 }
 function join(c,A,B,m=metal,cap=true){
  const n=A.length
  for(let i=0;i<n;i++)face(c,A[i],A[(i+1)%n],B[(i+1)%n],B[i],m)
  if(cap)for(let i=1;i<n-1;i++){
   face(c,A[0],A[i+1],A[i],null,m)
   face(c,B[0],B[i],B[i+1],null,m)
  }
 }
 const deck=(c,y,h,pts,m=metal)=>join(c,pts.map(([x,z])=>[x,y,z]),pts.map(([x,z])=>[x,y+h,z]),m)
 function box(c,x,y,z,w,h,d,m=metal,gain=1,rx=0,rz=0,ry=0){
  const corners=[]
  const q=rx||rz||ry?new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')):null
  for(let j=0;j<8;j++){
   const p=V((j&1?1:-1)*w*.5,(j&2?1:-1)*h*.5,(j&4?1:-1)*d*.5)
   if(q)p.applyQuaternion(q)
   corners.push([p.x+x,p.y+y,p.z+z])
  }
  for(const [a,b,e,f] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])
   face(c,corners[a],corners[b],corners[e],corners[f],m,gain)
 }
 function rail(c,A,B,w,h=w,m=metal,gain=1){
  const p=V(...A),d=V(...B).sub(p),size=d.length(),n=d.normalize()
  const tangent=V().crossVectors(n,Math.abs(n.y)>.9?V(0,0,1):V(0,1,0)).normalize().multiplyScalar(w/2)
  const side=V().crossVectors(n,tangent).normalize().multiplyScalar(h/2)
  const section=Q=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>Q.clone().addScaledVector(tangent,a).addScaledVector(side,b).toArray())
  const a=section(p),b=section(p.clone().addScaledVector(n,size))
  if(gain!==1){
   for(let j=0;j<4;j++)face(c,a[j],a[(j+1)%4],b[(j+1)%4],b[j],m,gain)
  }else join(c,a,b,m)
 }
 const lit=(c,x,y,z,w,h,d,g=2.63,rx=0,rz=0,ry=0)=>box(c,x,y,z,w,h,d,glow,g,rx,rz,ry)
 const arc=(x,y,z,r,i,n,phase=0)=>[x+r*Math.cos(i*tau/n+phase),y,z+r*Math.sin(i*tau/n+phase)]
 function hoop(c,x,y,z,r,w,h,m=metal,g=1,n=36,phase=0,count=n){
  for(let j=0;j<count;j++){
   const q=(dy,dr,i=0)=>arc(x,y+dy,z,r+dr,j+i,n,phase)
   face(c,q(0,0),q(0,0,1),q(h,0,1),q(h,0),m,g)
   face(c,q(0,-w,1),q(0,-w),q(h,-w),q(h,-w,1),m,g)
   face(c,q(h,0),q(h,0,1),q(h,-w,1),q(h,-w),m,g)
   face(c,q(0,-w),q(0,-w,1),q(0,0,1),q(0,0),m,g)
  }
 }
 function wheel(c,x,y,z,r,h,m=metal,n=24){
  const ring=dy=>Array.from({length:n},(_,i)=>arc(x,y+dy,z,r,i,n))
  join(c,ring(0),ring(h),m)
 }

 // Nose, belly keel and broad shoulder panels. The front windshield reaches
 // down to the glare shield, preserving the sightline from the pilot's eyes.
 const floor=[[-1.68,3.75],[-1.68,-3.07],[-1.28,-4.3],[1.28,-4.3],[1.68,-3.07],[1.68,3.75]]
 deck(carbon,.219,.217,floor);deck(black,.532,.074,floor)
 const belly=(z,w,b,h)=>[[-w,b+.185,z],[-w+.28,b,z],[w-.28,b,z],[w,b+.185,z],[w,h,z],[-w,h,z]]
 join(slate,belly(-3.21,1.66,.257,1.49),belly(-4.28,1.36,.369,1.427))
 join(titan,belly(-4.28,1.36,.369,1.427),belly(-5.34,.76,.76,1.066))
 join(slate,belly(3.57,1.67,.28,1.598),belly(4.66,1.22,.74,1.36))
 for(const n of S){
  face(ceramic,[n*1.338,1.431,-4.282],[n*.718,1.082,-5.36],[n*.08,1.157,-5.25],[n*.084,1.455,-4.27])
  rail(ink,[n*1.373,1.285,-4.284],[n*.752,1.001,-5.36],.081,.146)
  rail(ice,[n*1.273,1.234,-4.457],[n*.819,1.036,-5.244],.085,.045,glow,4.4)
  rail(black,[n*.682,.756,-5.341],[n*.702,.943,-5.349],.081)
  for(let j=0;j<4;j++)box(ink,n*(.132+.109*j),.898,-5.346,.054,.139,.025)
 }
 box(black,0,1.105,-5.123,.172,.121,.48,metal,1,.24)
 lit(amber,0,1.015,-5.374,.114,.044,.048)
 const canopyPoints=n=>[[n*1.37,1.435,-4.293],[n*1.36,3.232,-3.176],[n*1.649,1.446,-3.21],[n*1.639,3.23,-2.917]]
 face(white,canopyPoints(-1)[0],canopyPoints(1)[0],canopyPoints(1)[1],canopyPoints(-1)[1],canopy)
 rail(black,[-1.396,1.446,-4.28],[1.396,1.446,-4.28],.116)
 rail(steel,[-1.382,3.209,-3.17],[1.382,3.209,-3.17],.105)
 for(const n of S){
  const [a,b,c,d]=canopyPoints(n)
  face(white,a,c,d,b,canopy)
  rail(carbon,a,b,.111,.128);rail(steel,b,d,.129);rail(black,c,d,.09)
  rail(black,a,c,.112)
  rail(titan,[n*1.39,1.271,-4.221],[n*1.657,1.289,-3.188],.134,.21)
  // Nose anti-icing filaments and windshield wipers.
  rail(black,[n*.95,1.487,-4.207],[n*.374,1.578,-4.156],.023,.014)
  rail(ink,[n*.129,1.621,-4.126],[n*.785,1.566,-4.16],.025,.022)
  rail(black,[n*1.318,1.446,-4.29],[n*1.311,3.198,-3.191],.014)
  box(slate,n*1.631,1.02,-2.16,.115,.866,2.15)
  box(slate,n*1.636,1.02,2.418,.114,.866,2.69)
  box(white,n*1.637,2.257,-2.097,.023,1.607,1.974,canopy)
  box(white,n*1.637,2.252,2.378,.023,1.604,2.534,canopy)
  box(titan,n*1.641,3.143,.388,.228,.218,6.931)
  for(const z of [-3.064,-1.125,1.125,2.707,3.549]){
   box(black,n*1.615,2.226,z,.174,1.724,.113)
   box(steel,n*1.698,2.198,z,.041,1.545,.062)
  }
  box(enamel,n*1.638,1.428,-2.108,.221,.074,2.059)
  box(enamel,n*1.638,1.428,2.381,.217,.074,2.59)
  for(const z of [-2.15,2.22]){
   const l=z<0?1.945:2.225
   box(slate,n*1.69,.887,z,.139,.494,l)
   box(ink,n*1.761,.814,z,.033,.181,l-.13)
   box(copper,n*1.785,.932,z,.009,.037,l-.13)
   for(let k=-3;k<=3;k++)box(carbon,n*1.785,.815,z+k*.212,.025,.109,.117,metal,1,.21)
   box(black,n*1.582,1.437,z,.176,.076,l+.01)
   box(alum,n*1.485,1.445,z,.028,.046,l-.041)
   lit(amber,n*1.47,1.414,z,.012,.013,l-.062,1.48)
  }
  // Splayed braces in front of the docking seal.
  for(const dir of S){
   const z=1.212*dir
   box(ink,n*1.654,1.841,z,.199,2.378,.223)
   box(titan,n*1.665,1.841,z,.216,2.33,.161)
   box(steel,n*1.546,1.849,z,.04,2.173,.089)
   box(ink,n*1.451,1.812,z,.061,1.876,.083)
   for(const height of [1.055,2.494]){
    box(steel,n*1.496,height,z,.152,.076,.068)
    box(ochre,n*1.443,height,z,.069,.081,.095)
   }
   for(let k=0;k<3;k++)box(orange,n*1.449,2.256+k*.028,z,.067,.018,.087)
  }
  // Rear gunwales and swept canted fins.
  box(black,n*1.554,1.936,3.673,.315,2.551,.279)
  const fin=x=>[[n*(x-.22),1.71,2.545],[n*(x-.148),2.48,2.553],[n*x,3.514,3.901],
   [n*(x+.13),4.152,5.134],[n*(x+.13),4.198,5.327],[n*x,2.256,4.716]]
  join(slate,fin(1.914),fin(2.072))
  rail(carbon,[n*1.855,2.396,2.55],[n*2.1,4.13,5.132],.195,.086)
  rail(ochre,[n*2.143,3.757,4.471],[n*2.17,3.814,5.203],.211,.138)
  lit(red,n*2.119,4.178,5.238,.11,.033,.157,2.72)
  // Front and rear horizontal outriggers carry the duct loads.
  for(const dir of S){
   const z=dir*2.64
   const spar=x=>[[x,1.049,z-.78],[x,1.39,z-1.24],[x,1.627,z-.651],[x,1.584,z+.583],[x,1.299,z+1.177],[x,1.001,z+.69]]
   join(titan,spar(n*1.562),spar(n*2.578))
   box(black,n*2.041,1.493,z,.54,.153,.718)
   box(orange,n*2.057,1.571,z,.448,.032,.086)
   for(let j=0;j<4;j++)box(steel,n*2.04,1.576,z-.272+.062*j,.415,.018,.038)
  }
 }
 // A shallow crown and removable service panels, visible from chase view.
 const cap=[[-1.715,3.69],[-1.715,-2.907],[-1.382,-3.242],[1.382,-3.242],[1.715,-2.907],[1.715,3.69]]
 deck(slate,3.24,.145,cap)
 const ridge=(w,y,a,b)=>[[-w,y,a+.36],[-w+.398,y,a],[w-.398,y,a],[w,y,a+.36],[w,y,b-.2],[w-.24,y,b],[-w+.24,y,b],[-w,y,b-.2]]
 join(titan,ridge(1.712,3.38,-3.217,3.689),ridge(1.182,3.588,-2.752,3.343))
 for(const n of S){
  rail(steel,[n*.856,3.614,-2.324],[n*.856,3.614,2.837],.078,.041)
  box(carbon,n*.94,3.591,-.456,.293,.025,2.648)
  box(orange,n*.94,3.606,-.596,.187,.011,2.189)
  for(let j=0;j<15;j++)box(steel,n*.652,3.611,1.259+j*.123,.728,.038,.074,metal,1,-.28)
  box(black,n*.655,3.598,2.113,.779,.023,1.985)
 }
 for(let j=0;j<4;j++)box(steel,0,3.599,-1.951+j*.761,1.411,.034,.722)
 wheel(black,0,3.618,-.375,.526,.067)
 hoop(steel,0,3.684,-.375,.481,.089,.034)
 wheel(carbon,0,3.684,-.375,.388,.043)
 for(let j=0;j<8;j++){
  const [x,,z]=arc(0,0,-.375,.431,j,8)
  wheel(brass,x,3.71,z,.027,.024,metal,8)
 }
 box(ink,0,3.757,2.733,.322,.319,.72)
 rail(carbon,[0,3.874,2.821],[0,4.316,3.277],.11)
 box(red,0,4.339,3.299,.089,.06,.152,blink)
 // Pressure bulkhead at the aft end and the distinctive twin tail light bars.
 box(carbon,0,2.384,3.709,3.151,1.746,.167)
 box(titan,0,1.099,3.738,3.251,1.251,.284)
 for(const n of S){
  const band=y=>[[n*1.583,y,3.752],[n*1.458,y,4.153],[n*.314,y,4.648],[n*.203,y,3.794]]
  join(slate,band(1.26),band(2.971))
  box(carbon,n*.884,2.143,4.218,1.249,1.075,.642,metal,1,0,0,n*.171)
  for(let j=0;j<2;j++){
   const y=2.359-j*.486
   box(ink,n*.893,y,4.666,1.418,.191,.161,metal,1,0,0,n*.187)
   box(red,n*.893,y,4.741,1.241,.071,.049,drive,3.17,0,0,n*.187)
   box(orange,n*.893,y-.047,4.744,1.232,.014,.026,glow,1.78,0,0,n*.187)
  }
  for(let k=0;k<7;k++)box(steel,n*(.444+k*.15),2.117,4.577-k*.028,.036,.249,.114,metal,1,0,0,n*.19)
  rail(steel,[n*1.622,1.152,4.45],[n*.335,1.152,4.791],.087)
 }
 box(black,0,2.271,4.774,.409,1.487,.184)
 sticker([-.163,1.988,4.867],[.163,1.988,4.867],[.163,2.182,4.867],[-.163,2.182,4.867],1,amber,1.62)
 rail(black,[-1.473,2.997,3.859],[1.473,2.997,3.859],.181,.164)
 box(black,0,3.205,3.775,2.985,.322,.149)
 sticker([-.604,3.062,3.853],[.604,3.062,3.853],[.604,3.346,3.853],[-.604,3.346,3.853],0,white,1.41)
 for(const n of S)lit(amber,n*1.052,3.205,3.851,.573,.057,.041)

 // A pair of counter-rotating fan pods per side. The layered scarfed lips,
 // cooling slots, torque arms and running lights remain stationary.
 for(const n of S)for(const dir of S){
  const z=dir*2.64,x=n*3.648
  hoop(black,x,.676,z,1.302,.225,.261)
  hoop(steel,x,.862,z,1.378,.322,.114)
  hoop(slate,x,.972,z,1.444,.327,.588)
  hoop(titan,x,1.56,z,1.45,.305,.106)
  hoop(enamel,x,1.651,z,1.422,.306,.116)
  hoop(black,x,1.764,z,1.223,.128,.047)
  hoop(ice,x,1.659,z,1.123,.031,.056,drive,2.3)
  hoop(ice,x,.665,z,1.239,.118,.039,drive,3.93)
  hoop(black,x,1.404,z,1.453,.021,.091)
  hoop(orange,x,1.128,z,1.462,.023,.117)
  for(let k=0;k<4;k++){
   hoop(titan,x,1.763,z,1.424,.204,.017,metal,1,36,k*pi/2,3)
   hoop(ink,x,1.126,z,1.466,.026,.121,metal,1,36,k*pi/2,3)
   const a=arc(x,1.531,z,.276,k,4),b=arc(x,1.61,z,1.166,k,4,.15)
   rail(titan,a,b,.056,.045)
   const P=arc(x,1.38,z,1.428,k,4,pi/4)
   box(black,P[0],P[1],P[2],.246,.58,.136,metal,1,0,0,-k*pi/2+pi/4)
   lit(amber,P[0]+.082*(P[0]-x),1.38,P[2]+.082*(P[2]-z),.124,.069,.072)
  }
  for(let j=0;j<18;j++){
   const [u,,v]=arc(x,1.79,z,1.31,j,18,.04)
   wheel(black,u,1.779,v,.022,.012,metal,6)
  }
  wheel(black,x,1.182,z,.277,.436)
  wheel(steel,x,1.602,z,.239,.082)
  wheel(titan,x,1.672,z,.182,.094)
  wheel(ice,x,1.764,z,.078,.012,drive)
  box(ink,x+n*1.436,1.416,z,.154,.351,.537)
  box(n<0?red:green,x+n*1.526,1.442,z,.051,.097,.366,blink)
  // Individual spoke profiles are swept and twisted, not billboard discs.
  base=group('NJ07 / fan '+n+' '+dir);base.position.set(x,1.277,z)
  fans.push([base,n*dir])
  for(let i=0;i<15;i++){
   const a=arc(0,-.041,0,.196,i,15),b=arc(0,.011,0,1.06,i,15,.046)
   const e=arc(0,.094,0,1.061,i,15,.31),f=arc(0,.046,0,.191,i,15,.386)
   face(i%3===1?steel:titan,a,b,e,f)
   rail(i%3===1?brass:carbon,b,e,.019,.021)
  }
  base=fixed
  // Braked skids, landing jacks, internal springs and powered landing wash.
  const z0=dir*2.974
  box(black,n*1.692,.083,z0,.383,.166,1.18)
  box(steel,n*1.692,.175,z0,.313,.095,1.083)
  for(const sign of S){
   rail(titan,[n*1.701,.131,z0+.514*sign],[n*1.701,.208,z0+.619*sign],.306,.076)
   rail(black,[n*1.708,.126,z0+sign*.336],[n*1.519,.834,z0+sign*.085],.156)
   rail(steel,[n*1.757,.161,z0+sign*.346],[n*1.646,.661,z0+sign*.144],.077)
  }
  rail(black,[n*1.69,.226,z0],[n*2.406,1.368,z],.144)
  rail(ochre,[n*1.975,.673,z0-.134*dir],[n*2.314,1.216,z0-.281*dir],.159)
  for(let i=0;i<4;i++)box(ink,n*1.693,.116,z0+(i-1.5)*.079,.399,.072,.036)
 }
 // Starboard observation window. The matching port opening is entirely
 // clear when its two doors are parked over the side panels.
 box(slate,1.633,1.03,0,.134,.859,2.167)
 box(white,1.637,2.242,0,.013,1.603,2.167,canopy)
 box(black,1.594,1.437,0,.177,.092,2.167)
 box(steel,1.491,1.443,0,.034,.048,2.154)
 lit(amber,1.468,1.411,0,.015,.021,2.109,1.46)
 for(const n of S){
  const x=n*1.772
  box(ink,x,3.152,0,.131,.359,2.379)
  box(slate,x,3.317,0,.212,.064,2.641)
  box(black,x,2.992,0,.206,.068,2.422)
  const A=x+n*.068
  sticker([A,3.037,.748*n],[A,3.037,-.344*n],[A,3.281,-.344*n],[A,3.281,.748*n],0,white,1.75)
  sticker([A,3.03,-.379*n],[A,3.03,-.807*n],[A,3.287,-.807*n],[A,3.287,-.379*n],1,white,2.34)
  for(const t of S){
   lit(teal,x+n*.113,3.163,.964*t,.024,.203,.034)
   box(black,x+n*.119,3.153,1.089*t,.094,.218,.126)
   lit(amber,x+n*.174,3.154,1.089*t,.018,.091,.063)
  }
 }
 for(const [i,n] of S.entries()){
  base=leaves[i]
  const z=n*.539
  box(slate,-1.815,1.026,z,.084,.833,1.073)
  box(steel,-1.815,1.906,n*1.022,.076,2.548,.095)
  box(ink,-1.831,1.874,n*.045,.098,2.529,.089)
  box(titan,-1.813,2.87,z,.084,.574,1.073)
  box(white,-1.813,2.009,z,.013,1.181,.92,canopy)
  box(black,-1.815,2.584,z,.127,.092,1.057)
  box(black,-1.815,1.441,z,.127,.098,1.057)
  box(titan,-1.868,.895,z,.037,.414,.911)
  box(orange,-1.889,.932,z,.021,.078,.904)
  lit(teal,-1.771,1.945,n*.046,.027,1.959,.024)
  lit(amber,-1.887,1.341,z,.021,.033,.677,1.8)
  for(let j=0;j<3;j++)box(black,-1.863,2.721,n*(.22+j*.192),.015,.045,.138)
  base=fixed
 }
 // Hinged, telescoping plate. Its *top* surface runs exactly between
 // x = -1.58, y = .62 and x = -4.55, y = 0 in the open position.
 base=bridge
 const throwLength=Math.hypot(2.97,.62),tilt=Math.atan2(.62,2.97)
 box(carbon,-throwLength*.5,-.039,0,throwLength,.078,2.047)
 for(let i=0;i<18;i++){
  const x=-(i+.5)*throwLength/18
  box(i%3===0?slate:titan,x,-.006,0,throwLength/18-.008,.015,1.837)
  for(const n of S){
   box(ink,x,.002,n*.557,.014,.009,.473)
   if(i%3===1)lit(amber,x,.004,n*.853,.108,.009,.051,2.1)
  }
 }
 for(const n of S){
  box(steel,-throwLength*.5,-.013,n*.97,throwLength,.061,.1)
  lit(teal,-throwLength*.5,.019,n*.974,throwLength-.114,.008,.033,2.12)
 }
 for(let i=0;i<3;i++)for(const n of S)
  rail(enamel,[-2.572+i*.339,.006,n*.173],[-2.411+i*.339,.006,0],.044,.006)
 // A telescoping handrail folds flat into each side of the ramp tray.
 const handles=group('NJ07 / retracting rails')
 bridge.add(handles);base=handles
 for(const n of S){
  const z=1.036*n
  for(const k of [0,1,2]){
   const x=-.319-k*1.255
   rail(ink,[x,.014,z],[x+.162,.875,z],.043)
   rail(ceramic,[x+.043,.246,z],[x+.132,.746,z],.029)
   box(titan,x,.093,z,.069,.142,.067)
   box(orange,x+.151,.823,z,.077,.082,.073)
  }
  box(black,-1.412,.869,z,2.569,.057,.056)
  box(brass,-1.412,.881,z,2.553,.055,.064)
  lit(amber,-1.412,.911,z,2.541,.011,.036,2.25)
 }
 base=fixed
 // Interior deck panels, scuff bands and light carried under the sill.
 for(let j=0;j<19;j++){
  const z=3.404-j*.36
  box(j%3?carbon:slate,0,.612,z,3.15,.016,.352)
  for(const n of S){
   box(black,.763*n,.621,z,.071,.009,.357)
   box(steel,.763*n,.627,z,.037,.008,.356)
   box(ink,.763*n,.633,z,.019,.005,.201)
   for(let k=0;k<2;k++)box(black,.398*n,.621,z+.082*k,.454,.005,.017)
   box(black,n*1.431,.62,z,.182,.012,.351)
   if(j%3===1)lit(amber,n*1.431,.628,z,.054,.007,.254)
  }
 }
 for(const n of S){
  box(black,-1.483,.626,n*.998,.233,.016,.068)
  lit(teal,-1.46,.637,n*.998,.138,.011,.029)
 }
 sticker([-1.489,.639,-.298],[-1.489,.639,.298],[-1.347,.639,.298],[-1.347,.639,-.298],2,white,.89)
 // Overhead beams, individually recessed ceiling lamps and switch console.
 for(let j=0;j<7;j++){
  const z=2.978-j*.938
  box(slate,0,3.218,z,3.183,.042,.923)
  box(black,0,3.178,z,.887,.045,.764)
  for(let k=0;k<9;k++)box(titan,0,3.151,z+(k-4)*.074,.772,.036,.043)
  for(const n of S){
   box(ink,n*.866,3.156,z,.231,.085,.885)
   box(titan,n*1.301,3.085,z,.47,.244,.901,metal,1,0,-.325*n)
   const c=j===3?amber:j>=5?ice:white
   lit(c,n*.866,3.108,z,.087,.011,.783,j===3?2.63:1.38)
   for(const t of S)box(steel,n*(.866+.08*t),3.108,z,.021,.02,.788)
   lit(amber,n*1.163,3.064,z,.018,.109,.098,1.4)
  }
 }
 box(ink,0,3.057,-2.756,.98,.188,.528)
 for(let j=0;j<13;j++){
  box(slate,(j-6)*.071,2.951,-2.739,.062,.039,.46)
  for(let i=0;i<3;i++){
   const z=-2.739+i*.128-.128
   lit(j%3?amber:teal,(j-6)*.071,2.922,z+.03,.039,.017,.012,rng()+.51)
   box(black,(j-6)*.071,2.921,z-.019,.027,.035,.041)
  }
 }

 // The pilot's chair is fixed to the floor on an isolation mount. Leave a
 // full-height path down the right side of the console for lateral entry.
 function pad(c,x,y,z,w,h,d,r=.064){
  const section=(v,R)=>{
   const X=w/2-R,Y=h/2-R,t=Math.min(r,X*.78,Y*.78)
   return [[-X,-Y+t],[-X+t,-Y],[X-t,-Y],[X,-Y+t],[X,Y-t],[X-t,Y],[-X+t,Y],[-X,Y-t]].map(([a,b])=>[x+a,y+b,z+v])
  }
  const R=Math.min(d*.21,w*.12,h*.12,.036)
  const rear=section(-d/2+R,0),front=section(d/2-R,0)
  join(c,section(-d/2,R),rear,cloth)
  join(c,rear,front,cloth,false)
  join(c,front,section(d/2,R),cloth)
 }
 wheel(ink,0,.637,-2.35,.372,.064)
 hoop(steel,0,.696,-2.35,.342,.044,.041)
 wheel(black,0,.721,-2.35,.194,.248)
 for(let j=0;j<6;j++)hoop(titan,0,.756+j*.035,-2.35,.209,.044,.018,metal,1,14)
 pad(ink,0,.989,-2.327,.74,.125,.717)
 pad(leather,0,1.041,-2.351,.621,.118,.589)
 pad(black,0,1.376,-2.031,.675,.885,.142)
 pad(chestnut,0,1.466,-2.107,.463,.691,.094)
 pad(ink,0,1.847,-2.061,.415,.241,.168)
 pad(leather,0,1.861,-2.136,.353,.18,.084)
 pad(titan,0,1.459,-1.95,.495,.447,.049)
 pad(black,0,1.477,-1.915,.422,.344,.048)
 sticker([-.192,1.454,-1.888],[.192,1.454,-1.888],[.192,1.545,-1.888],[-.192,1.545,-1.888],0,white,1.33)
 for(let k=0;k<5;k++)box(carbon,0,1.363+k*.014,-1.882,.315,.007,.019)
 for(const n of S){
  pad(carbon,n*.286,1.454,-2.078,.113,.612,.194)
  rail(steel,[n*.293,1.665,-1.948],[n*.274,1.064,-1.917],.053,.036)
  rail(orange,[n*.273,1.673,-1.922],[n*.255,1.321,-1.89],.021,.014)
  box(ink,n*.344,1.24,-2.215,.095,.326,.098)
  pad(carbon,n*.345,1.355,-2.369,.103,.091,.466,.034)
  box(steel,n*.345,1.318,-2.478,.087,.051,.213)
  rail(carbon,[n*.348,1.318,-2.574],[n*.34,1.466,-2.612],.057)
  box(black,n*.34,1.464,-2.609,.074,.088,.071)
  lit(n<0?red:teal,n*.34,1.514,-2.618,.039,.018,.034,1.63)
  for(let k=0;k<4;k++)lit(k===3?amber:teal,n*.342,1.408,-2.466+k*.044,.038,.015,.022,1.19)
  box(orange,n*.374,1.047,-2.349,.065,.024,.244)
  rail(steel,[n*.241,.662,-2.884],[n*.241,.821,-3.017],.165,.067)
  for(let j=0;j<5;j++)rail(ink,[n*.241-.086,.688+j*.032,-2.818-j*.027],[n*.241+.086,.688+j*.032,-2.818-j*.027],.015)
 }
 // Switch decks, sloping flight displays and twin knee wells.
 box(black,0,1.174,-3.29,2.44,.576,.268)
 box(slate,0,1.448,-3.27,2.63,.213,.447)
 for(let j=-1;j<=1;j++){
  const x=j*.541,z=-2.987+.042*Math.abs(j)
  box(ink,x,1.32,z-.04,.555,.461,.201,metal,1,-.307)
  sticker([x-.234,1.178,z+.113],[x+.234,1.178,z+.113],[x+.234,1.506,z+.009],[x-.234,1.506,z+.009],5+j+1,white,2.21)
  for(let k=0;k<9;k++){
   const X=x+(k-4)*.052
   box(carbon,X,1.136,z+.121,.045,.044,.044)
   lit(k===6?amber:ice,X,1.136,z+.145,.028,.009,.007,.98+rng())
  }
  box(carbon,x,1.564,z-.031,.553,.046,.213)
  box(titan,x,1.589,z-.051,.481,.012,.129)
 }
 for(const n of S){
  box(black,n*1.132,1.11,-2.978,.487,.781,.441)
  box(carbon,n*1.136,1.361,-2.73,.489,.367,.117,metal,1,-.213)
  for(let j=0;j<6;j++)for(let k=0;k<4;k++){
   const x=n*(.961+k*.101),y=1.229+j*.051,z=-2.615-j*.011
   box(j===1?slate:black,x,y,z,.089,.044,.032)
   lit(j===2?amber:k===1?ice:teal,x,y,z+.018,.068,.016,.005,rng()*1.5+.68)
  }
  box(titan,n*1.121,1.563,-2.923,.463,.063,.547)
  rail(steel,[n*1.301,.644,-2.611],[n*1.298,1.451,-2.676],.062)
 }
 // Low profile demister grilles and a pivoting glass combiner. Light
 // reflects off the windshield without painting over the street view.
 for(const n of S){
  box(ink,n*.781,1.568,-3.367,.754,.044,.185)
  for(let k=-6;k<=6;k++)box(titan,n*.781+.048*k,1.593,-3.367,.033,.016,.157,metal,1,0,.28)
  box(ink,n*.886,1.59,-3.153,.286,.031,.195)
  for(let k=-2;k<=2;k++)lit(k>1?amber:teal,n*.886+k*.046,1.608,-3.153,.027,.004,.063,1.14)
  box(carbon,n*.328,1.605,-3.208,.087,.075,.252)
  rail(titan,[n*.328,1.611,-3.107],[n*.343,1.786,-3.166],.027,.03)
  rail(black,[n*.343,1.786,-3.166],[n*.343,1.872,-3.194],.018,.014)
 }
 const hud=group('NJ07 / pilot combiner');base=hud
 const y2z=y=>-3.107-(y-1.61)*.33
 face(white,[-.341,1.621,-3.113],[.341,1.621,-3.113],[.341,1.959,-3.224],[-.341,1.959,-3.224],canopy)
 for(const n of S){
  for(let j=-3;j<=3;j++){
   const y=1.793+j*.036
   lit(teal,.266*n,y,y2z(y)+.005,j%2?.027:.061,.003,.003,1.34)
  }
  lit(teal,.134*n,1.793,y2z(1.793)+.005,.098,.004,.003,1.16)
  lit(teal,.085*n,1.804,y2z(1.804)+.005,.004,.023,.003,1.17)
  for(let j=0;j<3;j++)lit(amber,(.011+j*.036)*n,1.663,y2z(1.663)+.005,.023,.008,.004,1.31)
 }
 lit(amber,0,1.793,y2z(1.793)+.005,.048,.004,.003,1.43)
 lit(amber,0,1.793,y2z(1.793)+.005,.004,.035,.003,1.44)
 base=fixed
 // Folded rescue benches face forward. Cargo restraints and storage live
 // entirely aft of the playable aisle.
 box(black,0,1.103,3.291,2.978,.887,.58)
 for(let j=-1;j<=1;j++){
  const x=.895*j
  box(slate,x,.806,2.866,.873,.354,.617)
  box(ink,x,.782,2.543,.701,.231,.056)
  box(steel,x,.817,2.506,.208,.043,.028)
  pad(leather,x,1.067,2.849,.814,.167,.684)
  pad(carbon,x,1.438,3.135,.827,.829,.21)
  pad(leather,x,1.496,3.016,.593,.653,.116)
  pad(carbon,x,1.956,3.071,.467,.234,.209)
  for(const n of S){
   pad(chestnut,x+n*.341,1.452,2.982,.136,.727,.215)
   rail(black,[x+n*.239,1.784,2.915],[x+n*.159,1.126,2.879],.056,.018)
   box(steel,x+n*.197,1.336,2.885,.073,.051,.031)
   box(orange,x+n*.191,1.337,2.865,.051,.028,.012)
   lit(amber,x+n*.325,.781,2.501,.022,.101,.023,1.54)
  }
  for(let k=0;k<6;k++)box(chestnut,x,1.136,2.6+.049*k,.548,.043,.031,cloth)
 }
 box(titan,0,2.641,3.266,3.073,.93,.626)
 box(black,0,2.642,2.929,3.013,.827,.116)
 for(const n of S){
  box(slate,n*1.142,2.648,2.851,.619,.711,.087)
  box(steel,n*1.142,2.753,2.806,.286,.067,.035)
  box(ink,n*1.142,2.748,2.784,.198,.033,.015)
  for(let k=-3;k<=3;k++)box(black,n*1.142+k*.063,2.483,2.804,.034,.189,.029)
  lit(amber,n*.891,2.924,2.789,.029,.081,.018)
 }
 sticker([.764,2.48,2.857],[-.764,2.48,2.857],[-.764,2.831,2.857],[.764,2.831,2.857],4,white,1.43)
 lit(amber,0,2.372,2.81,1.37,.028,.024)
 // Port airlock lintel as seen looking out towards the street.
 box(black,-1.499,3.069,0,.109,.276,2.146)
 sticker([-1.44,2.962,.495],[-1.44,2.962,-.495],[-1.44,3.173,-.495],[-1.44,3.173,.495],3,white,1.68)
 // Flush each material into one indexed mesh and retain only the handles.
 let triangles=0
 for(const b of buckets.values()){
  const g=own(new T.BufferGeometry())
  for(const [name,data,count] of [['position',b.p,3],['normal',b.n,3],['color',b.k,3],['uv',b.uv,2]])
   g.setAttribute(name,new T.Float32BufferAttribute(data,count))
  g.setIndex(b.ind);g.computeBoundingSphere()
  const piece=new T.Mesh(g,b.m)
  piece.name=b.m.name
  b.base.add(piece);triangles+=b.ind.length/3
 }
 const draws=buckets.size;buckets.clear()
 const task=new T.PointLight(0xffbd78,2.2,4.27,1.78)
 task.position.set(-.671,2.93,0);task.name='NJ07 / courtesy';fixed.add(task)
 const fill=new T.PointLight(0x53e0ff,1.036,3.4,1.79)
 fill.position.set(.127,2.128,-2.933);fill.name='NJ07 / binnacle';fixed.add(fill)
 let rotorAngle=0,lastTime=0
 function step(t,open,power,seated){
  const smooth=T.MathUtils.smoothstep
  const split=smooth(open,.368,1),extend=smooth(open,0,.245),angle=tilt*smooth(open,.228,.445)
  bridge.rotation.z=angle
  bridge.position.set(-1.58+(1-extend)*(throwLength+.02),.619-.115*(1-smooth(open,.211,.48)),0)
  handles.scale.y=.012+.988*smooth(open,.456,.832)
  leaves[0].position.z=-1.115*split;leaves[1].position.z=1.115*split
  rotorAngle=(rotorAngle+Math.min(.128,Math.max(0,t-lastTime))*(1.5+power*15.34))%tau
  lastTime=t
  for(const [fan,sign] of fans)fan.rotation.y=sign*rotorAngle
  blink.color.setScalar(.417+2.071*Math.pow(.5+.5*Math.cos(t*5.46),8))
  drive.color.setScalar(.619+power*(1.912+.091*Math.cos(t*24.1)))
  canopy.uniforms.clock.value=t;canopy.uniforms.motor.value=power
  hud.visible=!!seated
  task.intensity=1.814+2.01*open
  fill.intensity=(seated?2.04:1.221)+power*.421+.048*Math.sin(t*1.88)
 }
 step(0,1,0,false)
 return {step,bridge,leaves,fans,draws,triangles}
}
