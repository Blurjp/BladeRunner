// NIGHTJAR. Local Y is vertical and -Z is ahead. All positions in metres.
// The cabin module replaces the plating on boarding. The pods remain outside.
function courier33(){
 const root=new T.Group(),owned=new Set(),own=v=>(owned.add(v),v)
 root.name='Nightjar 07'
 const V=(...a)=>new T.Vector3(...a),tau=Math.PI*2,h=tau*.25,S=[-1,1]
 const group=(parent,name,x=0,y=0,z=0)=>{
  const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a
 }
 const skin=group(root,'Passenger vessel'),wing=group(root,'Engineering'),moving=[],flash=group(wing,'Navigation strobes')
 let seed=73
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
 const coal=0x141d22,ink=0x101519,iron=0x42535c,blue=0x24646b,ice=0x98f8ff,hot=0xff692a,
  flame=0xffc657,bronze=0xb97731,cream=0xd0c7ac,steel=0x9ca9aa,slate=0x253b42,moss=0x377578,violet=0x6aa7eb
 const texture=(w,b,fn,data=false)=>{
  if(typeof document==='undefined')return null
  const cv=document.createElement('canvas');cv.width=w;cv.height=b
  const c=cv.getContext('2d')
  if(!c||!c.createLinearGradient)return null
  fn(c,w,b)
  const t=own(new T.CanvasTexture(cv));t.anisotropy=4
  if(!data)t.colorSpace=T.SRGBColorSpace
  return t
 }
 const weather=texture(512,512,(c,w,H)=>{
  c.fillStyle='#eeeae3';c.fillRect(0,0,w,H)
  for(let i=0;i<4900;i++){
   const x=rnd()*512,y=rnd()*512
   c.fillStyle=i%2?'#12334916':'#fff7d619';c.fillRect(x,y,rnd()*1.84,rnd()*(i%11===0?86:6))
  }
  for(let i=0;i<165;i++){
   const x=rnd()*512,y=rnd()*512
   c.fillStyle='#14243125';c.fillRect(x,y,rnd()*32,.9)
  }
  for(let x of [3,262,505])for(let y=6;y<512;y+=32){
   c.fillStyle='#152b3779';c.fillRect(x,y,2.2,2.2)
   c.fillStyle='#fffeec';c.fillRect(x,y+2.2,1.4,1.4)
  }
 })
 if(weather)weather.wrapT=weather.wrapS=T.RepeatWrapping
 function metal(name,m,r,addon={}){
  const s=own(new T.MeshStandardMaterial({vertexColors:true,metalness:m,roughness:r,...addon}));s.name=name;return s
 }
 const painted=metal('Marine enamel',.57,.36,{map:weather,bumpMap:weather,bumpScale:.015})
 const black=metal('Seals',.29,.57),metallic=metal('Alloy',.81,.27),glass=metal('Cabin glass',.66,.153,{emissive:0x0d222d,emissiveIntensity:.46})
 const bright=own(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2.42,2.42,2.42)}))
 const warm=own(new T.MeshBasicMaterial({vertexColors:true}));bright.name='High beams';warm.name='Window light'
 const batches=new Map(),indices=new Map()
 const cube=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(1,1,1,20))
 const obj=new T.Object3D(),point=V(),normal=V(),normMat=new T.Matrix3(),col=new T.Color()
 function pool(p,m){
  if(!batches.has(p))batches.set(p,new Map())
  const table=batches.get(p)
  if(!table.has(m))table.set(m,{pos:[],nor:[],rgb:[],uv:[],idx:[]})
  return table.get(m)
 }
 const shader=c=>c===ink||c===coal?black:c===steel||c===iron||c===bronze?metallic:painted
 function build(p,g,c,m){
  const q=pool(p,m||shader(c)),base=q.pos.length/3
  obj.updateMatrix();normMat.getNormalMatrix(obj.matrix)
  const {position:P,normal:N,uv:UV}=g.attributes
  col.set(c);if(m!==bright)col.multiplyScalar(.874+rnd()*.197)
  for(let j=0;j<P.count;j++){
   point.fromBufferAttribute(P,j).applyMatrix4(obj.matrix)
   normal.fromBufferAttribute(N,j).applyMatrix3(normMat).normalize()
   q.pos.push(point.x,point.y,point.z);q.nor.push(normal.x,normal.y,normal.z)
   q.rgb.push(col.r,col.g,col.b);q.uv.push(UV.getX(j),UV.getY(j))
  }
  for(let i=0;i<g.index.count;i++)q.idx.push(base+g.index.getX(i))
 }
 function box(p,c,x,y,z,w,H,d,m,rx=0,ry=0,rz=0){
  obj.position.set(x,y,z);obj.scale.set(w,H,d);obj.rotation.set(rx,ry,rz,'YXZ');build(p,cube,c,m)
 }
 function cyl(p,c,x,y,z,r,len,m,rx=0,rz=0){
  obj.position.set(x,y,z);obj.scale.set(r,len,r);obj.rotation.set(rx,0,rz);build(p,round,c,m)
 }
 const axis=V(0,1,0)
 function pipe(p,c,a,b,r,m){
  const dir=V(...b).sub(V(...a))
  obj.position.set(...a).addScaledVector(dir,.5)
  obj.scale.set(r,dir.length(),r);obj.quaternion.setFromUnitVectors(axis,dir.normalize());build(p,round,c,m)
 }
 function hoop(p,c,x,y,z,r,t,m,rx=0,ry=0,N=44){
  let k=t/r+' '+N
  if(!indices.has(k))indices.set(k,own(new T.TorusGeometry(1,t/r,6,N)))
  obj.position.set(x,y,z);obj.scale.setScalar(r);obj.rotation.set(rx,ry,0);build(p,indices.get(k),c,m)
 }
 function face(p,c,pts,m){
  let q=pool(p,m||shader(c)),b=q.pos.length/3
  const a=V(...pts[0]),u=V(...pts[1]).sub(a),v=V(...pts.at(-1)).sub(a),n=V().crossVectors(u,v).normalize()
  col.set(c);if(m!==bright)col.multiplyScalar(.92+.12*rnd())
  for(let k=0;k<pts.length;k++){
   q.pos.push(...pts[k]);q.nor.push(n.x,n.y,n.z);q.rgb.push(col.r,col.g,col.b)
   q.uv.push(k===1||k===2?1:0,k<2?0:1)
  }
  for(let k=2;k<pts.length;k++)q.idx.push(b,b+k-1,b+k)
 }
 // Clockwise in a front view. Flat shoulders keep the cabin silhouette.
 const oct=([z,w,y,f,b])=>[[-w+b,f,z],[w-b,f,z],[w,f-b,z],[w,y+b,z],[w-b,y,z],[-w+b,y,z],[-w,y+b,z],[-w,f-b,z]]
 function loft(p,shapes,palette){
  let prev
  for(let j=0;j<shapes.length;j++){
   let b=oct(shapes[j])
   if(!prev)face(p,iron,b)
   else for(let i=0;i<8;i++){
    const n=(i+1)%8
    let [c,m]=palette(i,j)
    face(p,c,[prev[i],b[i],b[n],prev[n]],m)
   }
   prev=b
  }
  face(p,iron,prev.reverse())
 }
 function fin(p,c,poly,thick,x,lean){
  const a=poly.map(([y,z])=>[x+y*lean-thick/2,y,z]),b=a.map(([u,v,w])=>[u+thick,v,w])
  face(p,c,a.slice().reverse());face(p,c,b)
  for(let j=0;j<b.length;j++){let k=(j+1)%b.length;face(p,iron,[a[j],a[k],b[k],b[j]])}
 }
 const plates=[
  [-23.94,1.52,-1.63,-.6,.27],[-23.42,2.93,-1.98,-.15,.51],
  [-21.7,4.33,-2.58,.47,.73],[-19.18,5.15,-2.83,1.82,1.08],
  [-16.83,5.48,-3.1,3.28,1.16],[-15.42,5.55,-3.17,3.75,1.13],
  [13.88,5.55,-3.17,3.75,1.13],[16.1,5.51,-3.08,3.56,1.16],
  [18.7,5.2,-2.88,3.22,1.02],[21.28,4.1,-2.12,3.33,.77],[23.73,3.37,-1.61,2.28,.52]]
 loft(skin,plates,(i,j)=>{
  if((j===3||j===4)&&[0,1,7].includes(i))return [0x154456,glass]
  if(i===2||i===6)return [j===6?ink:j===7?bronze:j===2?cream:blue]
  return [[blue,moss,iron,slate,coal,slate,iron,moss][i]]
 })
 for(let j of [2,3,4,5,6,7,8,9]){
  let [z,w,y,f,b]=plates[j]
  const a=oct([z,w+.042,y-.065,f+.063,b])
  for(let k=0;k<8;k++)if(k!==0||j!==3)pipe(skin,j===2||j===7?bronze:iron,a[k],a[(k+1)%8],.082)
 }
 for(const s of S){
  for(let i=0;i<4;i++){
   const r=(i+.38)/3.45
   pipe(skin,iron,[s*3.67*r,.513,-21.77],[s*4.37*r,3.32,-16.85],i===3?.103:.064)
  }
  pipe(skin,cream,[s*3.58,.499,-21.8],[s*4.38,3.326,-16.88],.112)
  pipe(skin,ice,[s*1.72,-.18,-23.53],[s*2.85,-.175,-23.53],.105,bright)
  for(let j=0;j<4;j++)pipe(skin,steel,[s*(.4+j*.24),-.839,-23.945],[s*(.4+j*.24),-1.42,-23.945],.035)
  for(let i=0;i<12;i++){
   const z=-14.07+2.48*i
   if(s===1&&Math.abs(z-8)<2.87)continue
   box(skin,iron,s*5.56,.39,z,.128,3.434,2.448)
   box(skin,0x153448,s*5.65,.39,z,.119,3.237,2.247,glass)
   const amber=i%4!==3?0xffbe6b:0x76d6e3
   box(skin,amber,s*5.719,.75,z,.031,1.958,2.067,warm)
   for(let j=0;j<5;j++)box(skin,0x574639,s*5.743,1.442+.048*j,z,.024,.016,2.12)
   for(let j=0;j<5;j++){
    const y=.44+rnd()*.562
    box(skin,i%2?0x54403c:0x3b4a54,s*5.743,y/2-.26,z-.85+.412*j,.042,y,.308)
   }
   box(skin,coal,s*5.767,.86,z-.298,.041,2.206,.067)
   box(skin,slate,s*5.76,.73,z-1.211,.258,3.73,.169)
   box(skin,cream,s*5.824,2.234,z,.15,.226,2.349)
   box(skin,flame,s*5.907,2.25,z,.048,.055,2.254,bright)
   box(skin,blue,s*5.747,-1.525,z,.28,.426,2.433)
   box(skin,coal,s*5.81,-.777,z,.22,.666,2.404)
   if(i%2===1)for(let k=-5;k<=5;k++)box(skin,iron,s*5.938,-.777,z+k*.174,.055,.412,.106,null,0,0,.264*s)
  }
  // Service spine and lower keel, tapered loading arms and stabilisers.
  for(let k=0;k<10;k++){
   let z=-13.48+k*3.039
   box(skin,k%3?slate:blue,s*4.72,-2.675,z,.61,.57,2.96,null,0,0,h/2*s)
   for(let j of [0,1])box(skin,j?steel:bronze,s*5.03,-2.93,z+j*.22,.15,.071,.126)
   box(skin,iron,s*4.74,3.31,z,.548,.194,2.967,null,0,0,-h/2*s)
   box(skin,ice,s*4.824,3.455,z,.215,.087,1.957,bright)
  }
  for(const x of [2.19,2.6,3.09])pipe(skin,x===3.09?bronze:iron,[s*x,-3.31,-15.81],[s*x,-3.31,16.39],.132)
  for(let z of [-13,-2.7,4.3,14]){
   box(skin,coal,s*2.8,-3.34,z,2.09,.522,1.63)
   box(skin,iron,s*2.8,-3.66,z,1.88,.22,1.49)
   for(let u of S)box(skin,hot,s*(2.8+u*.72),-3.786,z,.08,.038,1.152,bright)
  }
  fin(skin,blue,[[-.54,13.45],[6.3,19.42],[6.3,21.08],[-.54,22.49]],.454,4.64*s,.596*s)
  fin(skin,cream,[[4.9,18.26],[5.52,18.83],[5.52,21.326],[4.9,21.432]],.484,4.64*s,.596*s)
  pipe(skin,hot,[s*8.42,6.322,19.54],[s*8.42,6.322,20.98],.069,bright)
  pipe(skin,iron,[s*5.81,2.135,15.63],[s*8.391,6.35,19.39],.081)
 }
 // Roof walk, power cells and serialised cowl. Large side lettering reads from the air.
 for(let i=0;i<11;i++){
  let z=-14.16+2.75*i
  box(skin,i%2?blue:moss,0,3.801,z,8.64,.119,2.68)
  for(let s of S){
   box(skin,coal,s*3.054,3.94,z,1.764,.177,2.391)
   for(let j=0;j<9;j++)box(skin,iron,s*3.054,4.017,z-1+j*.25,1.63,.166,.075,null,-.37)
  }
 }
 for(let s of S){
  box(skin,slate,s*1.96,3.98,-1,.171,.287,28.665)
  for(let j=0;j<12;j++)box(skin,bronze,s*1.96,4.137,-13.87+j*2.35,.141,.064,1.19)
 }
 box(skin,iron,0,3.24,17.18,5.7,1.44,4.72)
 for(let j=0;j<6;j++)box(skin,coal,0,3.977,15.61+j*.664,4.67,.115,.432)
 const scanner=group(skin,'Traffic radar',0,4.51,17)
 cyl(skin,coal,0,4.17,17,.62,.58);cyl(scanner,steel,0,0,0,.321,.45)
 box(scanner,iron,0,.2,0,3.78,.336,.49);box(scanner,hot,0,.2,.251,3.416,.104,.022,bright)
 moving.push([scanner,'rotation',t=>{scanner.rotation.y=t*tau*.5}])
 for(let x of [-1.9,1.9]){
  pipe(skin,iron,[x,4.06,17.8],[x,5.84,18.73],.068)
  cyl(flash,hot,x,5.88,18.73,.097,.155,bright)
 }

 // Lift nacelles leave a gap at the boarding point. Bellmouths are annular,
 // with a clear view through both stages of each turbine.
 for(const s of S){
  const nav=s>0?0x32e594:0xff3325
  for(const [k,z] of [-11.91,14.88].entries()){
   const x=10.466*s,y=-2.985,r=4.586,port=s<0?'L':'R'
   const fac=group(wing,'Impeller '+port+(k+1),x,y,z)
   const v=group(fac,'Rotor '+port+(k+1))
   moving.push([v,'rotation',t=>{v.rotation.y=t*tau*2.5*s*(k?-1:1)}])
   for(let n=0;n<16;n++){
    const a=n*tau/16,u=Math.cos(a),w=Math.sin(a)
    box(v,n%4===1?steel:iron,1.94*u,0,1.94*w,2.435,.078,.584,null,.44,-a,0)
    box(v,cream,2.987*u,0,2.987*w,.138,.078,.613,null,.44,-a,0)
   }
   cyl(fac,slate,0,0,0,1.088,1.51)
   cyl(v,iron,0,.838,0,.946,.285)
   cyl(v,coal,0,1.062,0,.775,.257)
   cyl(v,bronze,0,1.221,0,.511,.173)
   box(v,cream,0,1.325,0,.156,.039,.864)
   hoop(fac,ice,0,.91,0,.938,.064,bright,h)
   cyl(fac,iron,0,-.8,0,.972,.31)
   cyl(fac,ice,0,-.999,0,.801,.111,bright)
   for(let d of S){
    hoop(fac,slate,0,.42*d,0,3.701,.579,null,h,0,52)
    hoop(fac,iron,0,.75*d,0,3.346,.176,null,h,0,52)
    hoop(fac,steel,0,.642*d,0,4.127,.129,null,h,0,52)
    hoop(fac,d>0?flame:ice,0,.561*d,0,3.147,.071,bright,h)
    hoop(fac,d>0?blue:slate,0,.13*d,0,4.277,.233,null,h)
   }
   for(let t=0;t<32;t++){
    const a=t*tau/32,u=Math.cos(a),w=Math.sin(a)
    box(fac,t%8<2?bronze:t%2===0?blue:moss,4.137*u,0,4.137*w,.747,1.467,.777,null,0,-a)
    if(t%4===0){
     box(fac,iron,3.875*u,.856,3.875*w,.726,.367,.57,null,0,-a)
     box(fac,t%8?ice:flame,3.875*u,1.053,3.875*w,.59,.038,.14,bright,0,-a)
     pipe(fac,coal,[.96*u,.61,.96*w],[3.31*u,.941,3.31*w],.093)
    }
    if(t%8<5)box(fac,nav,r*u,0,r*w,.09,.085,.703,bright,0,-a)
   }
   box(fac,coal,4.42*s,0,0,.61,1.14,1.666)
   box(flash,nav,x+4.8*s,y,z,.152,.637,1.308,bright)
   for(let l of S){
    const e=z+l*2.37
    pipe(wing,iron,[3.41*s,-2.79,e+l*1.144],[7.621*s,-3.12,e],.451)
    pipe(wing,bronze,[4.03*s,-2.91,e+l*1.65],[7.882*s,-2.82,e+l*.46],.128)
    box(wing,blue,5.389*s,-2.691,e,3.19,1,1.83,null,0,s*l*.175)
    box(wing,iron,5.125*s,-2.19,e,3.13,.134,1.396,null,0,s*l*.175)
    for(let t=0;t<4;t++)box(wing,coal,(6.153-t*.419)*s,-2.099,e,.25,.069,.917)
   }
  }
  // Mid-chord service deck. The orange catwalk is visible through the lower windows.
  box(wing,iron,s*7.07,-3.02,-1.16,2.21,.462,16.51)
  box(wing,coal,s*7.07,-2.764,-1.16,1.81,.209,16.47)
  for(let j=0;j<25;j++){
   const z=-8.82+j*.652
   box(wing,j%4===0?bronze:steel,s*7.07,-2.658,z,1.63,.137,.413)
   if(j%4===0)box(wing,ice,s*8.106,-2.732,z,.064,.065,1.38,bright)
  }
  for(let sgn of S){
   for(const y of [-3.274,-2.428])pipe(wing,y===-3.274?bronze:iron,[s*8.266,y,-8.763],[s*8.266,y,7.42],.119)
   const z=sgn*4.57
   box(wing,slate,s*5.706,-2.992,z,4.085,.65,1.656,null,0,sgn*s*.54)
  }
  // Twin screened rear thrust assemblies with luminous vanes.
  const x=6.84*s,y=-.229
  box(wing,slate,5.293*s,-.263,18.57,4.33,1.85,3.31)
  cyl(wing,slate,x,y,19.647,1.671,5.96,null,h)
  cyl(wing,iron,x,y,16.747,1.467,.78,null,h)
  cyl(wing,coal,x,y,16.3,1.347,.121,null,h)
  hoop(wing,flame,x,y,16.207,1.12,.086,bright)
  for(const [z,rad,c] of [[17.34,1.72,bronze],[17.76,1.733,iron],[20.91,1.737,iron],[21.37,1.725,bronze],[22.25,1.714,iron],[22.57,1.547,coal],[22.75,1.417,steel]]){
   hoop(wing,c,x,y,z,rad,.117)
  }
  cyl(wing,coal,x,y,22.703,1.401,.17,null,h)
  cyl(wing,0x2291ae,x,y,22.805,1.258,.069,warm,h)
  for(const r of [.516,.695,1.04,1.219])hoop(wing,ice,x,y,22.889,r,.06,bright)
  for(let k=0;k<18;k++){
   const a=k*tau/18,u=Math.cos(a),v=Math.sin(a)
   box(wing,k%3?iron:blue,x+1.71*u,y+1.71*v,19.318,.221,.462,2.994,null,0,0,a)
   box(wing,k%4?steel:bronze,x+1.489*u,y+1.489*v,22.571,.243,.344,1.413,null,0,0,a)
   box(wing,ice,x+1.529*u,y+1.529*v,23.3,.118,.264,.064,bright,0,0,a)
   box(wing,steel,x+.676*u,y+.676*v,16.197,1.133,.07,.052,null,0,0,a)
  }
  cyl(wing,steel,x,y,22.9,.446,.549,null,h)
  cyl(wing,hot,x,y,23.223,.21,.1,bright,h)
 }
 // Pressure lock, moving seals, four guides and paired door leaves.
 const collar=group(skin,'Air lock extension',5.908,.3,8)
 moving.push([collar,'position',(t,k)=>{collar.position.x=5.908+1.104*k}])
 cyl(skin,coal,5.61,.3,8,2.517,.521,null,0,h)
 for(let j=0;j<4;j++)hoop(skin,j===3?bronze:iron,5.567+j*.158,.3,8,2.285-j*.092,.134,null,0,h)
 cyl(collar,iron,-.814,0,0,1.834,1.586,null,0,h)
 cyl(collar,ink,.038,0,0,1.704,.081,null,0,h)
 for(let j=0;j<5;j++)hoop(collar,j%2?coal:blue,-.25*j,0,0,1.85,.066,null,0,h)
 for(let j=0;j<16;j++){
  const a=j*tau/16,u=Math.sin(a),w=Math.cos(a)
  box(collar,j%4?bronze:iron,.167,1.916*u,1.916*w,.34,.771,.269,null,-a)
  box(collar,j%4?flame:ice,.35,1.945*u,1.945*w,.05,.541,.13,bright,-a)
  if(j%4===0)pipe(collar,steel,[-1.31,1.994*u,1.994*w],[.213,1.994*u,1.994*w],.126)
 }
 for(let side of S){
  const door=group(collar,side===1?'Pressure door aft':'Pressure door forward')
  moving.push([door,'position',(t,k)=>{door.position.z=side*1.039*k}])
  box(door,blue,.165,0,side*.54,.142,2.514,1.034)
  box(door,cream,.239,0,side*.095,.044,2.511,.123)
  box(door,coal,.255,.317,side*.575,.028,.891,.579)
  box(door,ice,.274,.338,side*.578,.01,.72,.461,warm)
  for(let j=0;j<5;j++)box(door,iron,.26,-.936+.125*j,side*.628,.052,.049,.488)
 }
 // Pressure seal recess, handrails, fold marks and the safety ladder.
 // The inner plate stays with the hull while the guides extend away from it.
 const throat=texture(512,512,(c,w,b)=>{
  const g=c.createRadialGradient(256,256,12,256,256,256)
  g.addColorStop(0,'#163644');g.addColorStop(.69,'#0d1317');g.addColorStop(1,'#2a4044')
  c.fillStyle=g;c.fillRect(0,0,w,b)
  for(let n=0;n<9;n++){
   const y=256+Math.pow(n/9,1.37)*210
   c.fillStyle=n%3?'#313b3c':'#bea56a'
   c.fillRect(157,y,198,n*.58+.66)
  }
  c.fillStyle='#172228';c.fillRect(140,114,232,210)
  for(let n=0;n<2;n++){
   const x=151+n*108
   c.fillStyle='#28494f';c.fillRect(x,126,102,197)
   c.fillStyle='#91e1e8';c.fillRect(x+16,153,68,73)
   c.fillStyle='#e2cb8e';c.fillRect(x+16,274,68,12)
  }
  c.fillStyle='#cee6da';c.font='bold 36px Arial';c.textAlign='center';c.fillText('BOARD  07',256,107)
  for(let n=0;n<20;n++){
   const a=n*tau/20
   c.save();c.translate(256,256);c.rotate(a)
   c.fillStyle=n%5===0?'#b0ffee':'#c59762';c.fillRect(-22,232,44,10)
   c.restore()
  }
 })
 if(throat){
  const display=own(new T.MeshBasicMaterial({map:throat}));display.name='Threshold'
  const hatch=new T.Mesh(own(new T.CircleGeometry(1.616,40)),display)
  hatch.rotation.y=h;hatch.position.set(.086,0,0);hatch.name='Nightjar boarding platform';collar.add(hatch)
 }
 for(let s of S){
  const z=8+2.26*s
  box(skin,slate,5.662,.4,z,.327,4.055,.756)
  box(skin,iron,5.872,.413,z,.118,3.673,.542)
  for(let n=0;n<13;n++)box(skin,n%4?coal:bronze,5.97,-1.21+n*.271,z,.122,.148,.405)
  box(skin,coal,5.628,.27,8+2.787*s,.161,4.71,.405)
  for(let n=0;n<6;n++)box(skin,n%2?steel:bronze,5.901,-1.52+n*.62,8+2.787*s,.312,.092,.285)
  pipe(skin,cream,[6.104,-1.625,8+2.787*s],[6.104,1.886,8+2.787*s],.045)
  for(let n of S){
   box(skin,iron,6.01,.31+1.59*s,8+n*1.65,.261,.237,.423)
   box(skin,flame,6.161,.31+1.59*s,8+n*1.65,.086,.087,.311,bright)
  }
  box(skin,blue,5.551,.3+2.425*s,8,.48,.552,5.461)
  box(skin,slate,5.816,.3+2.425*s,8,.084,.419,5.236)
 }
 // Bridge glazing outline follows the rising sill of the front cowl.
 for(const s of S){
  function pane(tint,vertices,surface){
   const data=vertices.map(([x,y,z])=>[x*s,y,z])
   face(skin,tint,s===1?data:data.reverse(),surface)
  }
  const left=[4.793,-.646,-20.597],mid=[5.246,-.442,-19.17],aft=[5.574,-.297,-16.869]
  const l2=[4.793,-.096,-20.597],m2=[5.246,.652,-19.17],a2=[5.574,1.983,-16.869]
  pane(0x1c3c43,[left,l2,m2,mid],glass)
  pane(0x174654,[mid,m2,a2,aft],glass)
  for(const [a,b,c,r] of [[left,mid,iron,.058],[mid,aft,iron,.058],[left,l2,steel,.049],[l2,m2,bronze,.089],[m2,a2,bronze,.089],[mid,m2,iron,.082],[aft,a2,iron,.099]]){
   pipe(skin,c,[s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],r)
  }
  pipe(skin,flame,[5.32*s,-.301,-19.1],[5.576*s,-.205,-17.08],.044,warm)
  pipe(skin,ice,[5.327*s,.610,-19.02],[5.596*s,1.831,-16.986],.044,bright)
  // Diagnostic repeater and radiator shutter below the pilot.
  const a=.154*s
  box(skin,ink,s*5.399,-1.08,-17.985,.167,.936,2.259,null,0,a)
  for(let j=-3;j<=3;j++){
   box(skin,j===3?bronze:iron,(5.508+j*.046)*s,-1.106,-17.985+j*.261,.141,.593,.144,null,.085,a)
  }
  for(let j of S)box(skin,cream,(5.609+.142*j)*s,-1.633,-17.985+j*.946,.253,.134,.269,null,0,a)
  pipe(skin,steel,[5.156*s,-1.63,-18.914],[5.754*s,-1.63,-17.037],.063)
  pipe(skin,iron,[4.816*s,-.711,-20.41],[5.104*s,-.528,-19.57],.072)
  pipe(skin,hot,[4.808*s,-.868,-20.427],[5.113*s,-.694,-19.562],.031,bright)
  for(const j of [-1,1]){
   const x=(1.84+j*.48)*s
   box(skin,coal,x,-.948,-23.453,.856,.872,.507)
   cyl(skin,iron,x,-.941,-23.718,.321,.12,null,h)
   cyl(skin,ink,x,-.941,-23.797,.254,.06,null,h)
   cyl(skin,j>0?ice:flame,x,-.941,-23.851,.194,.038,bright,h)
  }
  pipe(skin,iron,[1.61*s,-1.615,-23.827],[4.335*s,-1.819,-21.74],.102)
  box(skin,slate,1.611*s,-1.66,-23.751,.256,.278,.243)
  for(let j=0;j<5;j++){
   const x=(.457+j*.619)*s
   pipe(skin,flame,[x,.506,-21.678],[x+.025*s,.593,-21.492],.064,warm)
  }
  // Thin blade fairings, pressure dump louvers, and red tail lamps.
  const y=6.163
  for(let n=0;n<3;n++){
   const Y=y-n*.345-.064,Z=20.27+n*.01,X=s*(4.64+.596*Y)
   box(skin,n===1?flame:iron,X+s*.235,Y,Z,.13,.109,1.262,n===1?bright:null,0,0,-.53*s)
  }
  for(let j=-2;j<=2;j++){
   const x=(2.844+j*.423)*s
   box(skin,iron,x,3.005,20.67,.192,.465,1.11,null,.089)
   box(skin,hot,x,3.149,20.67,.125,.26,.834,bright)
  }
  pipe(skin,cream,[5.842*s,1.53,15.06],[7.768*s,5.162,20.948],.074)
  box(skin,bronze,s*3.156,.126,23.55,.361,1.792,.362)
  for(let m=0;m<4;m++)box(skin,hot,s*3.156,.856-.434*m,23.767,.183,.244,.113,bright)
 }
 for(let j=-3;j<=3;j++){
  box(skin,coal,.684*j,2.789,22.629,.561,.545,1.499,null,.32)
  box(skin,j%2?bronze:slate,.684*j,3.158,22.59,.342,.299,1.148,null,.32)
 }
 // Far side transfer rack under the long bay.
 for(const s of S){
  for(const z of [-7.8,1.12,9.945]){
   const x=2.923*s
   box(skin,slate,x,-3.325,z,2.205,.605,4.177)
   box(skin,coal,x,-3.671,z,1.992,.401,3.798)
   for(let j=-3;j<=3;j++)box(skin,j%4?iron:bronze,x,-3.913,z+.549*j,1.667,.101,.281,null,.071)
  }
  box(skin,iron,.804*s,-3.792,-.09,.532,.881,25.793)
  box(skin,moss,.794*s,-4.275,-.15,.441,.204,25.732)
  for(let j=-6;j<=6;j++)box(skin,ice,.791*s,-4.378,-.15+j*1.96,.169,.068,1.571,bright)
 }

 // Printed and luminous panels share a custom texture atlas.
 const names=texture(1536,768,(c,w,H)=>{
  c.fillStyle='#10282f';c.fillRect(0,0,w,H)
  c.fillStyle='#ff9449';c.fillRect(0,0,w,12);c.fillRect(0,238,w,14)
  c.fillStyle='#f7dcc0';c.textAlign='left';c.textBaseline='middle';c.font='bold 197px Arial'
  c.fillText('N I G H T J A R',44,135,1200)
  c.fillStyle='#d16b33';c.fillRect(1265,0,271,247);c.fillStyle='#fff1d0';c.fillText('07',1292,132,219)
  c.fillStyle='#132029';c.fillRect(0,256,w,256)
  c.fillStyle='#72ffee';c.font='bold 158px Arial';c.fillText('PIER  SIX',57,390,797)
  c.fillStyle='#ffc07b';c.fillText('→   07',952,390,497)
  c.fillStyle='#cc772b';c.fillRect(0,519,w,249)
  for(let j=-1;j<11;j++){
   c.fillStyle='#1a2125';c.beginPath();c.moveTo(j*171,519);c.lineTo(j*171+77,519);c.lineTo(j*171+177,768);c.lineTo(j*171+100,768);c.fill()
  }
 })
 if(names){
  const m=own(new T.MeshBasicMaterial({map:names,color:new T.Color(1.28,1.28,1.28),vertexColors:true}));m.name='Light boxes'
  function sign(n,x,y,z,w,H,ry,rx=0){
   const b=pool(skin,m),k=b.pos.length/3
   obj.position.set(x,y,z);obj.scale.set(w,H,1);obj.rotation.set(rx,ry,0,'YXZ');obj.updateMatrix()
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    point.set(u-.5,v-.5,0).applyMatrix4(obj.matrix);normal.set(0,0,1).transformDirection(obj.matrix)
    b.pos.push(point.x,point.y,point.z);b.nor.push(normal.x,normal.y,normal.z);b.rgb.push(1,1,1)
    b.uv.push(.002+.996*u,.6671-n/3+.327*v)
   }
   b.idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  sign(0,0,4.167,-1.4,15.38,3.52,-h,-h)
  sign(2,5.861,-2.122,8,4.935,.244,h)
  sign(1,5.861,2.724,8,4.931,.346,h)
  for(let s of S){
   box(skin,slate,s*5.924,-.833,-6.31,.201,.942,12.63)
   sign(0,6.031*s,-.833,-6.31,12.363,.831,h*s)
   box(skin,coal,s*5.765,2.42,.612,.31,.866,6.712)
   sign(1,5.934*s,2.42,.612,6.426,.778,h*s)
   sign(2,5.75*s,-1.14,12.902,3.998,.386,h*s)
  }
  box(skin,coal,0,.216,23.782,6.23,2.48,.144)
  sign(1,0,.42,23.864,5.902,1.419,0)
  sign(2,0,-.753,23.866,5.92,.344,0)
 }
 for(const [p,meshes] of batches)for(const [mat,v] of meshes){
  const g=own(new T.BufferGeometry())
  for(let [name,arr,n] of [['position',v.pos,3],['normal',v.nor,3],['uv',v.uv,2],['color',v.rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(arr,n))
  g.setIndex(v.idx);g.computeBoundingSphere()
  const m=new T.Mesh(g,mat);m.name=p.name+' | '+mat.name
  m.castShadow=m.receiveShadow=!mat.isMeshBasicMaterial;p.add(m)
 }
 batches.clear()
 // The two tapered slipstream ribbons use additive falloff and never write depth.
 let plume
 const falloff=texture(128,256,(c,w,H)=>{
  let g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,'#ffffffff');g.addColorStop(.13,'#ffffffa8');g.addColorStop(.51,'#ffffff2a');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,w,H)
 })
 if(falloff){
  plume=own(new T.MeshBasicMaterial({color:0x87f5ff,map:falloff,transparent:true,opacity:.21,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
  plume.name='Runtime exhaust'
  const g=own(new T.CylinderGeometry(1.204,.19,5.021,24,1,true))
  for(const s of S){
   const mist=new T.Mesh(g,plume);mist.name='Jet wash';mist.position.set(s*6.84,-.229,25.35);mist.rotation.x=-h;wing.add(mist)
  }
 }
 function step(t,docked=false,inside=false){
  const k=Math.min(1,Math.max(0,+docked||0))
  skin.visible=!inside
  for(const [p,key,apply] of moving)apply(t,k)
  flash.visible=(t%1.65<.104||Math.abs(t%1.65-.258)<.065)
  if(plume)plume.opacity=(.134+.027*Math.sin(t*9.36)+.033*Math.cos(t*23.52))*(1-.34*k)
 }
 function dispose(){root.removeFromParent();for(const o of owned)o.dispose();owned.clear()}
 step(0);return {root,step,dispose,moving}
}
