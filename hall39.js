// Delivery corridor behind the station counter. Positions are in station
// metres. The first service bay starts immediately after the locker wall.
function hall39(T,sc){
 const root=new T.Group(),store=new Set(),own=x=>(store.add(x),x)
 root.name='Station 06 / Nightjar concourse'
 sc.add(root)
 let state=6639,closed=false
 const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
 const pi=Math.PI,q=pi*.5,dark=0x07171e,mid=0x24444c,ink=0x0a242b,brass=0xb27541,flax=0xd5ac70,cream=0xffbf70,ice=0x78e7f6,tan=0x8d422c,red=0xfd5028
 const batch=new Map(),cube=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,16)),plane=own(new T.PlaneGeometry())
 const colour=new T.Color(),obj=new T.Object3D()
 const canvas=(w,h,make)=>{
  if(typeof document==='undefined')return null
  const seed=state,c=document.createElement('canvas')
  c.width=w;c.height=h;make(c.getContext('2d'),w,h);state=seed
  const m=own(new T.CanvasTexture(c));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return m
 }
 const aged=canvas(384,384,(p,w,h)=>{
  p.fillStyle='#f8f6f1';p.fillRect(0,0,w,h)
  for(let i=0;i<12200;i++){
   p.fillStyle='rgba(19,28,19,'+rand()*.29+')'
   p.fillRect(rand()*w,rand()*h,1+rand()*1.8,rand()*2+.33)
  }
  for(let j=0;j<110;j++){
   p.fillStyle='rgba(38,11,6,'+rand()*.21+')'
   p.fillRect(rand()*w,rand()*h,.35+rand()*.76,rand()*120)
  }
 })
 const paint=own(new T.MeshStandardMaterial({map:aged,bumpMap:aged,bumpScale:.0011,roughness:.46,metalness:.25}))
 const metal=own(new T.MeshStandardMaterial({map:aged,bumpMap:aged,bumpScale:.0007,roughness:.29,metalness:.57}))
 const lamp=own(new T.MeshBasicMaterial())
 let group=root
 function part(g,x,y,z,w,h,d,c,m=paint,rx=0,ry=0,rz=0,power=1){
  const key=[group.id,g.id,m.id].join('.')
  if(!batch.has(key))batch.set(key,{group,g,m,list:[]})
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
  batch.get(key).list.push([obj.matrix.clone(),colour.setHex(c).multiplyScalar(power).clone()])
 }
 const box=(...a)=>part(cube,...a)
 const strip=(x,y,z,w,h,d,c,power=2)=>box(x,y,z,w,h,d,c,lamp,0,0,0,power)
 const pipe=(x,y,z,w,len,c,rx=0,rz=0)=>part(tube,x,y,z,w,len,w,c,metal,rx,0,rz)
 function panel(name,x,y,z,w,h,rot,bg,fg,lines,power=1.6){
  const width=896,H=Math.max(90,Math.round(width*h/w))
  const map=canvas(width,H,(p,W,h)=>{
   p.fillStyle=bg;p.fillRect(0,0,W,h)
   p.strokeStyle=fg;p.lineWidth=3;p.strokeRect(9,9,W-18,h-18)
   p.textAlign='center';p.textBaseline='middle';p.fillStyle=fg
   for(const [words,size,y,face='sans-serif'] of lines){
    p.font='bold '+Math.round(h*size)+'px '+face
    p.fillText(words,W/2,y*h,W-62)
   }
   for(let j=0;j<3100;j++){
    p.fillStyle='rgba(24,13,10,'+rand()*.32+')'
    p.fillRect(rand()*W,rand()*h,rand()*2.5+.3,rand()*2.7+.6)
   }
  })
  const mat=own(new T.MeshBasicMaterial({map,color:map?new T.Color().setScalar(power):new T.Color(fg)}))
  const mesh=new T.Mesh(plane,mat);mesh.name=name;mesh.rotation.y=rot;mesh.position.set(x,y,z)
  mesh.scale.set(w,h,1);group.add(mesh)
 }
 function bulb(x,y,z,c,w,range){
  const light=new T.PointLight(c,w,range,1.72)
  light.position.set(x,y,z);root.add(light);return light
 }
 bulb(-1.24,2.48,5.93,0xffac66,2.19,3.74)
 bulb(1.58,2.25,8.25,0x71eaff,2.28,3.68)
 bulb(-1.33,2.26,10.55,0xffb361,1.98,3.19)
 const gateLamp=bulb(0,2.12,12.62,0x83edff,2.1,3.42)
 // Patinated enamel tiles. Mirror the ceiling ribs, berth lights and
 // windows analytically on the broken glaze, avoiding a second scene pass.
 const time={value:0},floorMat=own(new T.ShaderMaterial({
  uniforms:{clock:time},
  vertexShader:'varying vec3 fn;void main(){vec4 p=modelMatrix*vec4(position,1.);fn=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
   'varying vec3 fn;uniform float clock;',
   'float grit(vec2 a){vec3 b=fract(a.xyx*vec3(.1031,.103,.0973));b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}',
   'float mist(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(grit(a),grit(a+vec2(1.,0.)),b.x),mix(grit(a+vec2(0.,1.)),grit(a+1.),b.x),b.y);}',
   'float pool(vec2 p,vec2 w){vec2 a=p/w;return 1./(1.+dot(a,a));}',
   'void main(){vec2 p=fn.xz;vec2 a=p/.534;vec2 gap=abs(fract(a)-.5);',
   'float edge=1.-smoothstep(.477,.497,max(gap.x,gap.y));',
   'float fine=mist(p*vec2(187.,47.)),wear=mist(p*vec2(3.6,1.8));',
   'float glaze=.27+.64*smoothstep(.12,.83,wear)*(.55+.45*fine);',
   'vec3 v=normalize(cameraPosition-fn);float fres=pow(1.-max(.0,v.y),2.);',
   'vec2 roof=p-v.xz*(2.79/max(.16,v.y))+(vec2(fine,wear)-.5)*vec2(.25,.39);',
   'float side=abs(p.x);vec3 warm=vec3(.92,.344,.075),cool=vec3(.063,.58,.75);',
   'float ribs=abs(fract((roof.y-4.32)/2.21+.5)-.5)*2.21;',
   'vec3 ref=mix(cool,warm,step(0.,sin(1.42*(roof.y-3.15))))*pool(vec2(abs(roof.x)-1.28,ribs),vec2(.64,.12));',
   'ref+=cool*.5*pool(roof-vec2(0.,13.37),vec2(1.22,.81));',
   'ref+=cool*.19*pool(vec2(abs(roof.x)-3.53,roof.y-8.79),vec2(.69,4.7));',
   'vec3 c=mix(vec3(.012,.025,.032),vec3(.028,.068,.076),grit(floor(a))+.15*wear);',
   'c+=warm*.17*(pool(p-vec2(-2.,6.),vec2(.63,1.33))+pool(p-vec2(-2.,10.6),vec2(.63,1.33)));',
   'c+=cool*.17*(pool(p-vec2(2.,8.2),vec2(.68,1.12))+pool(p-vec2(0.,12.94),vec2(.74,.63)));',
   'c+=cool*.12*pool(vec2(side-2.89,p.y-4.33-mod(clock*5.,11.)),vec2(.84,.91));',
   'float inlay=1.-smoothstep(.006,.013,abs(abs(side-1.11)-.037));',
   'c+=vec3(.26,.138,.044)*inlay;c*=.73+fine*.42;',
   'c*=.28+.72*edge;c+=ref*glaze*(.051+fres*.5);',
   'c*=smoothstep(1.01,1.59,p.y)*.67+.33;c*=1.-.73*smoothstep(1.82,3.25,side);',
   'gl_FragColor=vec4(c,1.);}'
  ].join('\n')
 }))
 const floor=new T.Mesh(plane,floorMat);floor.name='Concourse / enamel tiles'
 floor.position.set(0,.002,7.23);floor.scale.set(6.42,12.4,1);floor.rotation.x=-q;root.add(floor)
 box(0,-.054,8.96,6.53,.093,9.12,dark)
 box(0,3.283,8.89,6.53,.112,9.18,mid)
 // Conduit, service rails and suspended baffles trace the route.
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   pipe(s*(2.02+.156*i),3.115,8.87,i%3===0?.102:.063,9.16,i===2?brass:ink,q)
  }
  for(const x of [.29,.46,1.99,2.98]){
   box(x*s,3.069,8.87,.068,.198,9.16,dark)
   box(x*s,2.961,8.87,.039,.024,9.16,brass,metal)
  }
  strip(s*.367,3.091,8.87,.069,.027,9.16,ice,1.26)
  for(let j=0;j<11;j++){
   box(s*1.2,3.111,4.73+.79*j,1.31,.081,.743,j%2?mid:ink)
   for(let i=-3;i<=3;i++)box(s*1.21,3.057,4.73+.79*j+i*.095,1.302,.028,.041,dark)
  }
 }
 for(let j=0;j<5;j++){
  const z=4.32+j*2.21
  box(0,2.972,z,6.29,.183,.198,dark)
  box(0,2.87,z,5.22,.036,.11,brass,metal)
  for(const s of [-1,1]){
   box(s*1.289,2.84,z,1.57,.061,.145,brass,metal)
   strip(s*1.289,2.803,z,1.481,.021,.12,j%2?cream:ice,2.76)
   for(let k=-4;k<=4;k++)box(s*1.29+k*.152,2.795,z,.009,.023,.157,ink)
   if((s<0&&(j===1||j===3))||(s>0&&j===2))continue
   box(s*2.747,2.73,z,.808,.18,.227,mid,paint,0,0,-s*.635)
   box(s*2.68,2.636,z,.802,.033,.242,brass,metal,0,0,-s*.635)
   for(const dz of [-.139,.139])box(s*2.775,2.764,z+dz,.908,.018,.027,flax,metal,0,0,-s*.635)
  }
 }
 // Two hanging departure boards face in opposite directions.
 const board=(z,near,far)=>{
  box(0,2.609,z,2.39,.418,.119,dark)
  for(const s of [-1,1]){
   pipe(s*.902,2.887,z,.031,.435,brass)
   box(0,2.609+s*.205,z,2.39,.017,.145,flax,metal)
  }
  panel(near,0,2.609,z-.061,2.329,.377,pi,'#0b2027','#f7cc83',[[near,.478,.512]])
  panel(far,0,2.609,z+.061,2.329,.377,0,'#132628','#a5f0e5',[[far,.478,.512]])
 }
 board(4.42,'N I G H T J A R   ↑     /     06','A L T E R A T I O N S   ↑')
 board(9.02,'↑   NIGHTJAR      PHONE   →','↑   ALTERATIONS      LOCKERS   ←')

 // Individual rain beads and vapour trapped under the double glazing.
 const wet=own(new T.ShaderMaterial({
  uniforms:{clock:time},transparent:true,depthWrite:false,
  vertexShader:'varying vec2 pane; varying vec3 wh; void main(){vec4 p=modelMatrix*vec4(position,1.);wh=p.xyz;pane=uv;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
   'uniform float clock;varying vec2 pane;varying vec3 wh;',
   'float noise39(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.224,.312,.294)); v+=dot(v,v.yzx+7.);return fract((v.x+v.z)*v.y);}',
   'void main(){vec2 grid=wh.zy*vec2(96.,9.);float g=noise39(vec2(floor(grid.x),29.));',
   'grid.y+=clock*(.39+1.25*g*g)+g*17.;float a=noise39(floor(grid));',
   'vec2 d=fract(grid)-vec2(.19+.59*a,.24);d.x+=.063*sin((wh.y+g)*46.);',
   'float bead=1.-smoothstep(.14,.258,length(d*vec2(1.,11.)));',
   'float trail=(1.-smoothstep(.023,.159,abs(d.x)))*smoothstep(-.03,.01,d.y)*(1.-smoothstep(.02,.48,d.y));',
   'vec2 edge=abs(pane-.5)*2.;float mist=.11+.36*pow(max(edge.x,edge.y),5.);',
   'vec3 tint=mix(vec3(.048,.165,.20),vec3(.62,.81,.99),bead);',
   'gl_FragColor=vec4(tint,mist+.77*bead*a+.46*trail*g);}'
  ].join('\n')
 }))
 function windowBay(s,z1,z2){
  const length=z2-z1,z=(z1+z2)*.5
  const pane=new T.Mesh(plane,wet);pane.name='East pier / storm glass'
  root.add(pane);pane.scale.set(length,1.94,1);pane.position.set(s*3.16,1.56,z);pane.rotation.y=-s*q
  box(s*3.24,.294,z,.14,.596,length,mid)
  box(s*3.24,2.88,z,.14,.719,length,ink)
  for(const y of [.593,2.553]){
   box(s*3.098,y,z,.151,.084,length,brass,metal)
   box(s*3.037,y+.017,z,.047,.079,length,ink)
   strip(s*3.061,y-.052,z,.023,.008,length,ice,1.02)
  }
  for(const y of [.795,.84,2.274]){
   pipe(s*3.062,y,z,y<.835?.041:.017,length,brass,q)
  }
  const n=Math.max(1,Math.round(length/1.02))
  for(let i=0;i<=n;i++){
   const u=z1+i*length/n
   box(s*3.104,1.558,u,.144,1.997,.081,ink)
   box(s*3.024,1.558,u,.016,2.02,.024,brass,metal)
   for(let j=0;j<=5;j++)part(tube,s*3.01,.718+.331*j,u,.009,.027,.009,flax,metal,0,0,q)
  }
  for(const y of [.29,2.767])for(let j=0;j<6;j++){
   box(s*3.16,y+j*.034,z,.041,.018,length,dark)
  }
 }
 function bay(s,a,b){
  // Flush panels for the separate interactive fittings.
  const z=(a+b)*.5,L=b-a
  box(s*3.191,1.6,z,.142,3.2,L,mid)
  for(const u of [a+.082,b-.082]){
   box(s*3.052,1.58,u,.164,3.112,.171,ink)
   box(s*2.959,1.58,u,.028,3.101,.092,brass,metal)
   strip(s*2.934,1.676,u,.018,1.886,.036,s<0?cream:ice,1.93)
  }
  for(let j=0;j<3;j++)box(s*3.077,2.78+.059*j,z,.098,.027,L-.197,brass,metal)
 }
 bay(-1,4.3,7.56);windowBay(-1,7.56,9.49);bay(-1,9.49,11.72);windowBay(-1,11.72,13.42)
 windowBay(1,4.3,6.87);bay(1,6.87,9.53);windowBay(1,9.53,13.42)
 for(const s of [-1,1]){
  box(s*3.075,.081,8.879,.203,.154,9.118,ink)
  strip(s*2.967,.087,8.879,.022,.018,9.112,s>0?ice:cream,2.24)
  for(let j=0;j<8;j++){
   const z=4.59+j*1.162
   box(s*2.922,.026,z,.097,.044,.113,brass,metal)
   strip(s*2.919,.051,z,.07,.006,.081,s>0?ice:cream,1.56)
  }
 }
 // The waiting benches are shallow enough for the walking camera.
 function bench(s,z,n){
  const L=n*.584
  for(let j=0;j<=n;j++){
   const u=z-L*.5+j*.584
   for(const x of [2.54,2.881]){
    box(s*x,.235,u,.061,.379,.066,ink)
    box(s*x,.068,u,.096,.097,.093,brass,metal)
   }
   box(s*2.712,.623,u,.441,.042,.046,brass,metal)
   box(s*2.529,.514,u,.03,.185,.049,brass,metal)
   box(s*2.907,.62,u,.042,.758,.049,brass,metal,0,0,-s*.077)
  }
  for(let j=0;j<5;j++){
   box(s*(2.526+j*.09),.43,z,.083,.035,L+.038,j%2?0x8a4a2f:0x6e3523)
   box(s*(2.847+j*.01),.52+j*.106,z,.062,.099,L+.047,j%2?0x873a28:0x83321a,paint,0,0,-s*.09)
  }
  for(const x of [2.497,2.875])box(s*x,.368,z,.046,.08,L+.041,ink)
 }
 bench(1,5.606,3)
 bench(1,11.344,4)
 bench(-1,8.52,2)
 // Layered high-rise blocks stand below the railway. The further rows have
 // denser windows. A distinct instanced batch per side permits view culling.
 const shuttles=[]
 for(const s of [-1,1]){
  group=new T.Group();group.name='Harbour / towers';root.add(group)
  for(let row=0;row<2;row++)for(let i=-6;i<=6;i++){
   const x=s*(10+row*7+rand()*3),z=9+i*3.21+rand()*.77,H=1.91+rand()*13
   const w=1.35+rand()*1.73
   box(x,H/2-4,z,2.8,H+8,w,[dark,ink,mid][(row+i+6)%3])
   const tone=rand()>.68?cream:ice
   for(let j=0;j<11;j++){
    const y=H-.58-j*.874
    if(y< -4.5)break
    box(x-1.41*s,y-.33,z,.211,.078,w,ink)
    for(let k=0;k<5;k++){
     if(rand()>.36)strip(x-1.417*s,y,z+(k-2)*w*.177,.022,.194,w*(.119+rand()*.051),tone,.55+rand()*3.09)
    }
   }
   if(i%3===0){
    strip(x-1.44*s,H-2.71,z-w*.39,.079,4.22,.113,s>0?red:ice,3.53)
    for(let k=0;k<9;k++)strip(x-1.47*s,H-.73-k*.442,z-w*.29,.061,.087,.121,cream,2.6)
   }
   pipe(x,H+.64,z,.082,1.41,ink)
   strip(x,H+1.364,z,.114,.126,.114,red,3.68)
  }
  for(let k=0;k<2;k++){
   const x=s*(5.86+k*2.28),y=.34+2.86*k
   box(x,y,8,1.51,.231,45,dark)
   strip(x-s*.78,y+.073,8,.037,.032,44,ice,2.42)
   for(let i=-4;i<=4;i++){
    box(x,y-3.55,i*6.12,.47,7.09,.91,mid)
    box(x-s*.214,y-.42,i*6.12,.87,.702,.99,dark)
   }
  }
  // A maintenance railcar on the lower guideway. Each lamp is a tiny
  // piece of geometry, so street furniture can occlude its light trail.
  group=new T.Group();group.name='Harbour / shuttle '+s
  root.add(group);shuttles.push(group)
  for(let i=-1;i<2;i++){
   const z=i*4.44
   box(0,1.432,z,1.406,1.75,4.266,mid)
   box(0,1.642,z,1.433,.852,4.297,dark)
   box(0,2.338,z,1.219,.096,3.969,ink)
   strip(-s*.726,2.131,z,.017,.048,4.266,cream,3.6)
   strip(-s*.711,.936,z,.017,.018,4.266,red,3.7)
   for(let j=-2;j<=2;j++){
    strip(-s*.722,1.641,z+j*.8,.018,.647,.726,i===1?ice:0xffd598,2.65)
    box(-s*.739,1.642,z+j*.8,.023,.656,.022,dark)
   }
  }
  for(const j of [-1,1]){
   box(0,1.511,j*6.581,1.304,.682,.047,dark)
   for(const k of [-1,1])strip(.48*k,1.065,6.608*j,.21,.088,.031,j*s===1?0xbffbff:red,4.68)
  }
 }
 group=root
 // Art Deco lift surround. Six leaves of gold inlay radiate around
 // an illuminated ribbon, above a pair of sliding enamel doors.
 const doors=[]
 box(0,2.859,13.412,6.571,.769,.182,ink)
 for(const s of [-1,1]){
  box(s*2.087,1.268,13.411,2.336,2.571,.184,mid)
  box(s*1.927,1.477,13.269,1.434,1.956,.126,dark)
  for(let i=0;i<16;i++){
   const x=s*(1.236+i*.09)
   box(x,1.49,13.181,.022,1.931,.049,i%3===0?brass:mid,metal)
  }
  for(let j=0;j<4;j++){
   box(s*(.992+j*.057),1.326,13.125+j*.018,.051,2.662,.13,j%2?brass:ink,metal)
   box(0,2.486+j*.059,13.151+j*.011,1.974+j*.126,.034,.057,j%2?brass:ink,metal)
  }
  strip(s*.974,1.247,13.084,.019,2.446,.052,ice,2.22)
  for(let j=0;j<3;j++){
   const x=s*(2.814+j*.117),y=1.628-j*.109
   pipe(x,y,13.21,.099,2.96,brass)
   for(const h of [.44,1.21,2.24])pipe(x,h,13.21,.123,.091,dark)
  }
  for(let j=0;j<4;j++){
   box(s*1.945,1.537+(.153-j*.102),13.132,.94,.049,.026,brass,metal,0,0,-s*.741)
   box(s*1.945,1.537+(.153-j*.102),13.131,.94,.049,.026,brass,metal,0,0,s*.741)
  }
  for(let j=0;j<2;j++){
   pipe(s*(1.435+j*.989),1.607,13.078,.042,1.612,brass)
   strip(s*(1.435+j*.989),1.607,13.062,.036,1.404,.049,cream,2.87)
  }
  panel('Platform '+s,s*1.935,1.603,13.078,.634,.644,pi,'#142323','#ffa957',[['0 6',.534,.53]],2)
 }
 box(0,2.83,13.106,2.79,.441,.164,brass,metal)
 panel('Nightjar',0,2.83,13.019,2.74,.392,pi,'#071b25','#aeffff',[['N I G H T J A R',.71,.526]],2.57)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)strip(s*(1.701+j*.064),2.75+.057*j,13.175,.422+j*.11,.022,.025,cream,2.71)
  group=new T.Group();doors.push(group);root.add(group)
  group.name='Nightjar / gate '+s
  box(0,1.236,0,.951,2.471,.064,0x18414b)
  box(0,1.427,-.037,.813,1.654,.011,ink)
  for(const i of [-1,1])box(i*.407,1.235,-.044,.018,2.342,.023,brass,metal)
  for(let j=0;j<9;j++)box(0,.179+j*.033,-.044,.725,.012,.024,dark)
  for(let i=0;i<5;i++){
   box(s*(-.109+i*.074),1.694,-.054,.029,.991-.122*i,.022,brass,metal)
   strip(s*(-.109+i*.074),1.694,-.069,.016,.922-.123*i,.008,ice,1.14)
  }
  box(0,.944,-.051,.792,.089,.028,brass,metal)
  strip(s*-.452,1.245,-.057,.015,2.414,.012,cream,2.27)
 }
 group=root
 box(0,.003,13.95,2.09,.01,2.03,brass,metal)
 box(0,1.189,15.111,2.04,2.412,.196,dark)
 for(let j=0;j<7;j++){
  const z=13.459+j*.251
  box(0,2.421,z,2.112,.16,.25,ink)
  strip(0,2.336,z,1.712,.022,.043,ice,2.85)
  for(const s of [-1,1]){
   box(s*1.014,1.245,z,.141,2.476,.27,mid)
   strip(s*.929,1.155,z,.035,.057,.242,ice,2.33)
  }
 }
 panel('Departures',0,1.484,15.006,1.498,.436,pi,'#09212c','#ffcc8a',[['↑   BOARD',.615,.507]],2.36)
 // Convert each family under its own movable parent to one draw call.
 for(const {group,g,m,list} of batch.values()){
  const q=own(new T.InstancedMesh(g,m,list.length))
  for(let i=0;i<list.length;i++){
   q.setMatrixAt(i,list[i][0]);q.setColorAt(i,list[i][1])
  }
  q.computeBoundingSphere();group.add(q)
 }
 batch.clear()
 let aperture=0
 function step(dt,t,opened=false){
  if(closed)return
  time.value=t
  aperture=T.MathUtils.damp(aperture,opened?1:0,6.1,Math.max(0,dt))
  gateLamp.intensity=1.63+aperture*.681
  for(let i=0;i<2;i++){
   const s=i*2-1
   doors[i].position.set(s*(.477+.929*aperture),0,13.252)
   const coord=(t*6.74+i*19+9.41)%48
   shuttles[i].position.set(s*5.86,0,8+s*((coord+48)%48-24))
  }
 }
 function dispose(){
  if(closed)return
  closed=true
  root.removeFromParent()
  for(const part of store)part.dispose()
  store.clear();root.clear()
 }
 step(0,0)
 return {step,dispose}
}
