// Highline air traffic, rebuilt by eye from the in-world Higgsfield archive.
// Same metre / +Y / -Z contract and material batching as the South Port fleet.
const airNames28=['Nightglass','Hail','Regent','Cardinal','Foundry','Argent','Isobar','Osprey','Gannet']
function airframe28(index){
 const names=airNames28
 if(!Number.isInteger(index)||!names[index])throw RangeError('Unknown vessel index')
 const root=new T.Group(),base=new T.Group(),owned=new Set(),batches=new Map(),actions=[]
 root.name=names[index];base.name=root.name+' • airframe';root.add(base)
 const own=o=>{owned.add(o);return o},V=(...a)=>new T.Vector3(...a),P=Math.PI,H=P/2,sides=[-1,1]
 const spin=(name,x,y,z,axis,rate,idle=0)=>{
  const p=new T.Group();base.add(p);p.name=name;p.position.set(x,y,z)
  p.userData={axis,rate,idle}
  let last,rot=0
  actions.push((t,v)=>{
   if(last!==undefined)rot=(rot+(t-last)*(idle+v*rate))%(2*P)
   last=t;p.rotation[axis]=rot
  })
  return p
 }
 let seed=index+2841
 const rand=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)*2.3283064365386963e-10}
 function surface(w,h,draw){
  if(typeof document==='undefined')return null
  const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h)
  const tex=own(new T.CanvasTexture(el));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  return tex
 }
 const patina=surface(512,512,(c,w,h)=>{
  c.fillStyle='#faf9f6';c.fillRect(0,0,w,h)
  for(let j=0;j<22000;j++){
   c.fillStyle=j%3?'rgba(25,10,6,.125)':'rgba(203,161,130,.22)'
   c.fillRect(rand()*w,rand()*h,rand()*(j%12?1.2:9),rand()*2.6)
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*128,y=j*128
   c.fillStyle='rgba(15,25,28,'+(.01+rand()*.088)+')';c.fillRect(x,y,128,128)
   c.strokeStyle='rgba(40,36,32,.38)';c.lineWidth=.95;c.strokeRect(x+.6,y+.6,127,127)
   c.strokeStyle='rgba(255,240,226,.86)';c.strokeRect(x+2,y+2,124,124)
   for(let dx of [6,122])for(let dy of [6,122]){
    c.fillStyle='rgba(20,22,25,.45)';c.beginPath();c.arc(x+dx,y+dy,1.25,0,2*P);c.fill()
    if(index===0||index===3||index===4)for(let a=0;a<5;a++){
     c.fillStyle='rgba(99,48,12,.12)'
     c.fillRect(x+dx+rand()*4-2,y+dy,1.5,rand()**2*32)
    }
   }
   if(rand()<.44){
    c.fillStyle='#afa095';c.fillRect(x+13,y+108,23,2);c.fillRect(x+13,y+112,17,1)
   }
  }
 })
 const reflect=surface(256,256,(c,w,h)=>{
  const f=c.createLinearGradient(8,0,48,h)
  for(const [v,col] of [[0,'#051522'],[.37,'#274659'],[.55,'#7798a3'],[.563,'#112632'],[1,'#061318']])f.addColorStop(v,col)
  c.fillStyle=f;c.fillRect(0,0,w,h)
  for(let n=0;n<26;n++){
   const x=rand()*w,y=74+rand()*65,b=rand()*22+2
   c.fillStyle='#0617215d';c.fillRect(x,y,b,155)
   c.fillStyle=n%4?'#a5e9fe61':'#ffad51bc'
   for(let i=0;i<9;i++)if(rand()>.4)c.fillRect(x+1,y+i*6,b*.78,2)
  }
  c.fillStyle='#899eae24';c.beginPath();c.moveTo(112,0);c.lineTo(181,0);c.lineTo(57,h);c.lineTo(0,h);c.fill()
 })
 function material(name,met=.35,rough=.46,map=null,unlit=false){
  const opts={vertexColors:true,side:T.DoubleSide,map}
  const m=own(unlit?new T.MeshBasicMaterial({...opts,toneMapped:false}):new T.MeshStandardMaterial({...opts,metalness:met,roughness:rough}))
  m.name=name
  return m
 }
 const enamel=material('Enamel',.27,.36),metal=material('Machined metal',.61,.30),
 shell=material('Weatherproof finish',.35,.42,patina),glass=material('Polarised safety glass',.22,.16,reflect),
 lamp=material('Light',0,1,null,true),pulse=material('Strobe',0,1,null,true),thrust=material('Nozzle',0,1,null,true),
 rubber=material('Rubber',.07,.77)
 actions.push((t,v)=>{
  pulse.color.setScalar(.27+2.1*Math.pow(.5+.5*Math.cos(t*5.5),14))
  thrust.color.setScalar(.4+v*(1.6+.23*Math.sin(t*28)))
 })
 const c=(hex,mat=enamel)=>[hex,mat]
 const paint=c([0x233343,0xff9e20,0x23477d,0xcb1716,0x82766a,0xc5cfd2,0xf0dec0,0x3f5558,0xf2dfc5][index],shell)
 const coat=c(paint[0]),ash=c(0x17252b),coal=c(0x111921,rubber),seal=c(0x0a1017,rubber),
 steel=c(0x899ca6,metal),al=c(0xe1dfd3,metal),gun=c(0x496271,metal),cream=c(0xffefca),
 trim=c([0xf28138,0x253038,0xd3a256,0xffe5cb,0xff892e,0x503f35,0x9a4d3f,0xf0ce5e,0xc63428][index]),gold=c(0xffc364,metal),
 windowPane=c(0xffffff,glass),ice=c(0xc8fbff,lamp),aqua=c(0x32f3ec,lamp),hot=c(0xff5814,lamp),
 warm=c(0xffbf57,lamp),warning=c(0xff3913,pulse),flame=c(0x5fddff,thrust),motor=c(0xff9d38,thrust)
 // Material buckets are fixed per moving assembly. Build compact indexed geometry with
 // intrinsic panel colour so the same shader handles all enamel surfaces on the vessel.
 const unitBox=new T.BoxGeometry(),geoCache=new Map()
 const cache=(k,gen)=>{if(!geoCache.has(k))geoCache.set(k,gen());return geoCache.get(k)}
 function put(g,[hex,m],x,y,z,rx=0,ry=0,rz=0,p=base,sx=1,sy=1,sz=1){
  if(!batches.has(p))batches.set(p,new Map())
  const bucket=batches.get(p)
  if(!bucket.has(m))bucket.set(m,{pos:[],nor:[],uv:[],rgb:[],idx:[]})
  const {pos,nor,uv,rgb,idx}=bucket.get(m),offset=pos.length/3,color=new T.Color(hex)
  const r=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
  const a=g.attributes,pt=V(),n=V()
  for(let i=0;i<a.position.count;i++){
   pt.fromBufferAttribute(a.position,i)
   pt.set(pt.x*sx,pt.y*sy,pt.z*sz).applyQuaternion(r)
   pos.push(pt.x+x,pt.y+y,pt.z+z)
   n.fromBufferAttribute(a.normal,i)
   n.set(n.x/sx,n.y/sy,n.z/sz).normalize().applyQuaternion(r)
   nor.push(n.x,n.y,n.z);uv.push(a.uv.getX(i),a.uv.getY(i));rgb.push(color.r,color.g,color.b)
  }
  if(g.index)for(const i of g.index.array)idx.push(i+offset)
  else for(let i=0;i<a.position.count;i++)idx.push(offset+i)
 }
 function box(m,x,y,z,w,h,l,rx=0,ry=0,rz=0,p=base){
  put(unitBox,m,x,y,z,rx,ry,rz,p,w,h,l)
 }
 function cyl(m,x,y,z,r,h,rx=0,rz=0,p=base,b=r,n=20){
  const k='C'+n+':'+(b/r)
  put(cache(k,()=>new T.CylinderGeometry(1,b/r,1,n)),m,x,y,z,rx,0,rz,p,r,h,r)
 }
 function rod(m,a,b,r=.021,p=base){
  const v=V(...b).sub(V(...a)),u=v.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize())
  cyl(m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,u,q,0,p,r,8)
 }
 function hoop(m,x,y,z,r,t,rx=0,ry=0,p=base,n=32){
  const k='H'+n+':'+t/r
  put(cache(k,()=>new T.TorusGeometry(1,t/r,7,n)),m,x,y,z,rx,ry,0,p,r,r,r)
 }
 function sign(txt,bg,fg,x,y,z,w,h,ry=0,rx=0,sub=''){
  const key='L'+txt+bg+fg+sub
  const tex=cache(key,()=>surface(768,192,(o,a,b)=>{
   o.fillStyle=bg;o.fillRect(0,0,a,b);o.fillStyle=fg
   o.textAlign='center';o.textBaseline='middle';o.font='bold '+(sub?110:142)+'px Arial'
   o.fillText(txt,a/2,sub?69:103,a-54)
   if(sub){o.font='bold 41px monospace';o.fillText(sub,a/2,150,a-45)}
   o.strokeStyle=fg;o.lineWidth=4;o.strokeRect(8,8,a-16,b-16)
   for(let i of [20,a-20])for(let j of [21,b-21])o.fillRect(i-3,j-3,6,6)
  }))
  const label=cache('tag'+key,()=>material(txt,0,.65,tex,true))
  put(cache('quad',()=>new T.PlaneGeometry()),c(0xffffff,label),x,y,z,rx,ry,0,base,w,h,1)
 }
 // Station tuple: z, keel, crown, half beam, lateral offset. Superellipses have
 // continuous normals around each section and crisp creases between body panels.
 function hull(m,stations,power=.44,n=24,p=base){
  const points=[],uv=[],indices=[]
  const trig=v=>Math.sign(v)*Math.abs(Math.abs(v)<1e-8?0:v)**power
  const add=([z,a,b,w,x=0],j,u,v)=>{
   const theta=j*2*P/n
   points.push(x+w*trig(Math.cos(theta)),a+(b-a)*(.5+.5*trig(Math.sin(theta))),z)
   uv.push(u,v)
  }
  for(let i=0;i<stations.length-1;i++){
   const start=points.length/3,A=stations[i],B=stations[i+1]
   const circumference=Math.max(1,(A[3]+B[3]+(A[2]-A[1]+B[2]-B[1])*.5)*1.65)
   for(let j=0;j<=n;j++){
    const v=j/n*(m[1]===shell?circumference/3:1)
    if(m[1]===glass){
     const theta=j*2*P/n,g=.14+.68*(trig(Math.sin(theta))+1)*.5
     add(A,j,A[0]*.26+.41*Math.cos(theta),g);add(B,j,B[0]*.26+.41*Math.cos(theta),g)
    }else{add(A,j,A[0]/3,v);add(B,j,B[0]/3,v)}
    if(j<n){const k=start+2*j;indices.push(k,k+2,k+1,k+1,k+2,k+3)}
   }
  }
  for(const k of [0,stations.length-1]){
   const start=points.length/3
   for(let j=0;j<n;j++)add(stations[k],j,.5+.5*Math.cos(2*P*j/n),.5+.5*Math.sin(2*P*j/n))
   for(let j=1;j<n-1;j++)indices.push(start,start+j+(k?0:1),start+j+(k?1:0))
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals();put(g,m,0,0,0,0,0,0,p);g.dispose()
 }
 function vent(x,y,z,w,h,s,slots=6){
  box(seal,x,y,z,.046,h,w)
  for(let i=0;i<slots;i++)box(steel,x+s*.028,y-h*.44+h*.88*i/(slots-1),z,.045,h*.33/slots,w*.96,0,0,-s*.35)
 }
 function guard(x,y,z,l,h,posts=6){
  for(let k of [.5,1])rod(al,[x,y+h*k,z-l*.5],[x,y+h*k,z+l*.5],.023)
  for(let i=0;i<posts;i++)rod(steel,[x,y,z-l*.5+i*l/(posts-1)],[x,y+h,z-l*.5+i*l/(posts-1)],.022)
 }
 function rim(x,y,z,w,h,s){
  box(seal,x,y,z,.087,h,w)
  box(windowPane,x+s*.033,y,z,.046,h-.087,w-.087)
  box(al,x+s*.038,y-h*.5+.012,z,.037,.033,w)
  box(coal,x+s*.037,y+h*.46,z,.073,.07,w)
 }
 function lampPair(x,y,z,s,front=true){
  const d=front?-1:1
  box(coal,x,y,z,.48,.19,.1)
  for(let j of sides){
   cyl(steel,x+j*.116,y,z+d*.044,.078,.067,H)
   cyl(front?ice:hot,x+j*.116,y,z+d*.078,.062,.014,H)
  }
  box(front?warm:warning,x+.206*s,y+.014,z+d*.052,.036,.09,.013)
 }
 function dish(x,y,z,k=1){
  cyl(ash,x,y,z,.21*k,.2*k)
  cyl(steel,x,y+.26*k,z,.07*k,.35*k)
  cyl(cream,x,y+.48*k,z,.38*k,.15*k,0,0,base,.41*k)
  hoop(gun,x,y+.42*k,z,.4*k,.02*k,H)
  cyl(warning,x,y+.59*k,z,.055*k,.06*k)
 }
 function tail(x,y,z,r){
  for(const [m,d,a,b,len] of [[seal,0,1,.94,.52],[gun,.22,1.045,1,.19],[steel,.45,.83,1,.34],[coal,.69,.84,.79,.23],[seal,.84,.9,.84,.13]]){
   cyl(m,x,y,z+d*r,a*r,len*r,H,0,base,b*r,32)
  }
  for(let j=0;j<14;j++){
   const a=j*P/7
   box(gun,x+Math.cos(a)*.89*r,y+Math.sin(a)*.89*r,z+.59*r,.084*r,.14*r,.54*r,0,0,a)
  }
  hoop(al,x,y,z+.88*r,.91*r,.026*r)
  cyl(flame,x,y,z+.913*r,.655*r,.04*r,H,0,base,.75*r)
  cyl(gun,x,y,z+.949*r,.36*r,.072*r,H)
  cyl(ice,x,y,z+.995*r,.23*r,.015*r,H)
 }
 // A closed, swept polygon for tapered fins, blades and flaps. Its two faces
 // can be offset in any direction so the tips can rise above the wing root.
 function plate(m,pts,d,p=base){
  const pos=[],uv=[],n=pts.length
  function v(i,k){const a=pts[i%n];pos.push(...a.map((q,j)=>q+k*d[j]));uv.push((a[0]+a[1])/3,a[2]/3)}
  for(let i=1;i<n-1;i++){v(0,0);v(i+1,0);v(i,0);v(0,1);v(i,1);v(i+1,1)}
  for(let i=0;i<n;i++){v(i,0);v(i+1,0);v(i,1);v(i,1);v(i+1,0);v(i+1,1)}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals();put(g,m,0,0,0,0,0,0,p);g.dispose()
 }
 function fin(m,x,thick,profile){
  plate(m,profile.map(([z,y])=>[x-thick/2,y,z]),[thick,0,0])
 }
 function foil(m,s,thick,profile){
  plate(m,profile.map(([x,z,y])=>[s*x,y-thick/2,z]),[0,thick,0])
 }
 function fins(p,m,r,n=12,axis='y',hub=.22){
  for(let j=0;j<n;j++){
   const a=2*j*P/n
   const points=[[hub,-.06],[.73,-.07],[.99,-.025],[.96,.11],[.5,.055],[hub,.035]].map(([u,v])=>{
    let x=r*(u*Math.cos(a)-v*Math.sin(a)),z=r*(u*Math.sin(a)+v*Math.cos(a)),y=v*r*.65
    return axis==='y'?[x,y,z]:axis==='x'?[y,x,z]:[x,z,y]
   })
   plate(m,points,['x','y','z'].map(k=>axis===k?.018:0),p)
  }
 }
 // Follow the local superellipse of the glass. Straight struts at the same
 // stations would disappear inside the curved canopy at the belt line.
 function brace(m,s,z,a,b,w,power,r){
  let last
  for(let i=-2;i<=6;i++){
   const u=P*i/12
   const pt=[s*w*Math.cos(u)**power,(a+b)/2+(b-a)*.5*Math.sign(u)*Math.abs(Math.sin(u))**power,z]
   if(last)rod(m,last,pt,r)
   last=pt
  }
 }
 function runners(x,y,z,l){
  for(let s of sides){
   for(let d of sides){
    rod(steel,[s*x*.62,y,d*l*.37+z],[x*s,.11,z+d*l*.29],.084)
    cyl(gun,x*s,.12,z+d*l*.29,.118,.155)
   }
   rod(ash,[x*s,.09,z-.5*l],[x*s,.09,z+.5*l],.09)
   rod(gun,[x*s,.09,z-.5*l],[x*s,.29,z-.5*l-.36],.09)
   rod(gun,[x*s,.09,z+.5*l],[x*s,.19,z+.5*l+.16],.09)
  }
 }
 function nightglass(){
  // Four annular lift ducts flank a faceted, low rescue cockpit.
  hull(ash,[[-3.94,.69,.84,.91],[-3.46,.31,1.02,1.44],[-2.61,.22,1.16,1.58],[2.7,.24,1.21,1.57],[3.67,.58,1.28,1.37]],.4)
  hull(paint,[[-3.98,.76,1,.82],[-3.5,.83,1.19,1.46],[-2.4,.88,1.32,1.54],[1.98,.87,1.43,1.59],[3.64,.88,1.31,1.31]],.36)
  hull(windowPane,[[-2.82,1.22,1.26,1],[-1.26,1.19,1.96,1.27],[-.52,1.23,2.06,1.32],[1.15,1.31,1.97,1.31],[2.91,1.31,1.45,1.11]],.44)
  hull(paint,[[-1.27,1.92,1.96,.84],[-.59,1.95,2.11,1.07],[.91,1.9,2.05,1.1],[2.95,1.33,1.47,1]],.52)
  runners(1.09,.44,0,3.94)
  for(let s of sides){
   rod(gun,[s*1.07,1.24,-2.72],[s*1.06,1.94,-1.23],.044)
   brace(coat,s,-.52,1.23,2.06,1.321,.44,.052)
   brace(coat,s,1.15,1.31,1.97,1.31,.44,.054)
   for(let j=0;j<2;j++){
    const x=s*(.671+j*.127)
    rod(j?trim:gun,[x,.996,-3.954],[x,1.197,-3.478],.024)
    rod(j?trim:gun,[x,1.197,-3.478],[x,1.31,-2.674],.026)
   }
   box(gun,s*.872,2.102,.057,.054,.034,1.318,.042)
   rod(gun,[1.363*s,1.196,-1.056],[1.716*s,1.441,-.954],.038)
   box(ash,s*1.696,1.456,-.97,.257,.129,.166)
   box(ice,s*1.815,1.456,-.97,.032,.041,.098)
   box(gun,1.581*s,.965,.02,.083,.64,2.07)
   sign('RESCUE','#203240','#ffd298',1.631*s,.94,.07,1.44,.389,H*s,0,'NIGHTGLASS   /   04')
   box(trim,1.641*s,.588,.03,.064,.091,1.95)
   box(hot,1.642*s,.51,0,.047,.029,1.76)
   box(s<0?ice:warning,.467*s,2.127,.18,.88,.08,.128)
   box(steel,s*1.123,1.01,-3.66,.605,.128,.16,0,-s*.46)
   box(ice,s*1.123,1.03,-3.747,.554,.068,.087,0,-s*.46)
   for(let d of sides){
    const x=2.08*s,z=2.38*d,r=1
    foil(paint,s,.28,[[1.28,z-1.13,1.06],[2.26,z-1.03,1.13],[2.37,z+.98,1.13],[1.13,z+1.18,1.06]])
    cyl(seal,x,.989,z,1.056,.49,0,0,base,.94,40)
    for(let [m,y,b] of [[paint,1.3,.132],[gun,1.405,.038],[steel,.761,.048],[flame,.705,.026]])hoop(m,x,y,z,y<1?.9:r,b,H,0,base,40)
    const p=spin('Lift rotor '+s+' '+d,x,1.284,z,'y',s*d*23,s*d*2.5)
    fins(p,steel,.88,16)
    cyl(ash,x,1.32,z,.26,.187,0,0,base,.32)
    cyl(al,x,1.42,z,.144,.039)
    for(let j=0;j<3;j++){
     const a=2*P*j/3
     rod(ash,[x,1.427,z],[x+Math.cos(a),1.403,z+Math.sin(a)],.038)
    }
    for(let k of [-1,0,1])box(trim,x+s*1.088,1.31,z+k*.128,.114,.137,.066,0,0,s*.25)
    box(d<0?ice:warning,x,1.08,z+1.062*d,.376,.086,.101)
   }
   tail(.77*s,.861,3.61,.409)
  }
  box(ice,0,.87,-3.985,1.61,.054,.04)
  for(let j=0;j<8;j++)box(ash,0,1.162+.017*j,-3.532+.094*j,.871,.097,.039,-.245)
  for(let j of [-1,1])box(trim,j*.668,1.865,1.742,.069,.04,1.543,.269)
  box(hot,0,1.19,3.679,2.5,.066,.056)
  for(let i=-6;i<=6;i++)box(gun,i*.145,1.755,1.994,.06,.14,1.822,.27)
 }
 function hail(){
  // The white enamel door and high tail come from the city poster.
  hull(ash,[[-3.42,.83,1,.63],[-2.78,.46,1.29,1.16],[-1.83,.38,1.43,1.31],[1.71,.42,1.44,1.34],[3.49,.93,1.29,.69]],.49)
  hull(paint,[[-3.47,.91,1.14,.59],[-2.89,.76,1.38,1.1],[-1.85,.43,1.66,1.32],[.99,.52,1.76,1.35],[2.73,.94,1.63,1.15],[3.51,1.17,1.27,.66]],.53)
  hull(windowPane,[[-2.77,1.24,1.36,.89],[-1.54,1.32,2.2,1.17],[-.43,1.48,2.41,1.21],[.59,1.52,2.31,1.22],[2.7,1.38,1.58,.94]],.59)
  hull(paint,[[-1.64,2.08,2.19,.72],[-.57,2.24,2.47,.98],[.7,2.11,2.35,1.05],[2.81,1.45,1.69,.91]],.49)
  fin(ash, .0,.21,[[1.48,1.91],[2.78,3.07],[3.37,3.1],[3.02,1.44],[2.34,1.46]])
  fin(trim,0,.24,[[2.96,2.91],[3.32,2.91],[3.09,1.78]])
  box(gold,0,2.46,0,.96,.12,.5)
  box(coal,0,2.607,0,.93,.256,.347)
  for(let d of sides)sign('TAXI','#ffc441','#141b20',0,2.61,d*.18,.863,.218,d>0?0:P)
  for(let s of sides){
   brace(cream,s,-1.54,1.32,2.2,1.17,.59,.048)
   brace(cream,s,-.16,1.49,2.38,1.217,.59,.056)
   brace(trim,s,.59,1.52,2.31,1.22,.59,.069)
   rod(gold,[1.334*s,1.47,-1.613],[1.346*s,1.66,-.159],.042)
   rod(steel,[1.281*s,1.419,-1.559],[1.536*s,1.647,-1.566],.045)
   box(ash,s*1.542,1.663,-1.536,.263,.135,.151)
   box(warm,s*1.562,1.676,-1.606,.156,.035,.028)
   box(gun,s*1.378,.606,-.283,.147,.11,2.918)
   box(gold,s*1.433,.676,-.266,.05,.024,2.877)
   rod(cream,[1.333*s,1.684,.029],[1.159*s,1.393,2.585],.033)
   for(let j=0;j<7;j++)box(trim,s*(1.267-.019*j),.859,1.084+j*.106,.11,.253,.052,-.29)
   for(let d of sides)box(gun,s*1.516,.579,2*d,.323,.236,.858)
   fin(cream,1.33*s,.068,[[-1.63,.665],[-1.72,1.44],[-.16,1.68],[-.22,.667]])
   box(steel,s*1.386,1.444,-.46,.04,.062,.28)
   sign('HAIL','#fbecd3','#17242c',1.371*s,1.094,-.899,1.01,.36,s*H,0,'METERED   /   2194')
   for(let j=0;j<8;j++)box(trim,1.361*s,1.129+.092*(j%2),.074+j*.118,.057,.092,.123)
   cyl(gold,s*.12,2.138,2.587,.22,.039,0,H)
   cyl(coat,s*.143,2.138,2.587,.139,.039,0,H)
   lampPair(.341*s,1,-3.446,s)
   for(let d of sides){
    const x=1.55*s,z=d*2
    rod(gun,[x,.65,z],[.76*s,.61,z-.43*d],.19)
    hull(paint,[[z-.84,.41,.6,.2,x],[z-.42,.189,1.021,.463,x],[z,.117,1.13,.514,x],[z+.41,.16,1.011,.465,x],[z+1.033,.3,.58,.14,x]],.79)
    cyl(seal,x+s*.36,.54,z,.529,.32,0,H)
    hoop(al,x+s*.523,.54,z,.485,.043,0,H)
    hoop(motor,x+s*.521,.54,z,.425,.022,0,H)
    const p=spin('Induction fan '+s+' '+d,x+s*.541,.54,z,'x',-20,-1.9)
    fins(p,gun,.408,12,'x')
    cyl(gold,x+s*.55,.54,z,.162,.156,0,H)
    cyl(trim,x+s*.629,.54,z,.107,.034,0,H)
    cyl(motor,x,.11,z,.333,.042)
    hoop(ash,x,.087,z,.36,.057,H)
   }
   box(warm,s*.916,1.327,3.085,.491,.043,.071,0,-s*.65)
   tail(s*.501,.939,3.154,.269)
  }
  box(hot,0,1.218,3.53,1.37,.068,.055)
 }
 // Woven envelope. Keep shared normals across the seams and tile the skin by
 // distance along the fabric. Regent and Argent have different girth curves.
 function fabric(m,surfaceFn,rows,cols,vertical=false,p=base){
  const pos=[],uv=[],idx=[]
  for(let j=0;j<=rows;j++){
   for(let i=0;i<=cols;i++){
    pos.push(...surfaceFn(j/rows,i/cols*P*2))
    uv.push(i/cols*3,j/rows*4)
    if(j&&i){
     const a=j*(cols+1)+i,b=a-cols-1
     if(vertical)idx.push(b-1,a-1,b,b,a-1,a)
     else idx.push(b-1,b,a-1,b,a,a-1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  const norm=g.attributes.normal
  for(let j=0;j<=rows;j++){
   const a=j*(cols+1),b=a+cols
   const q=V().fromBufferAttribute(norm,a).add(V().fromBufferAttribute(norm,b)).normalize()
   norm.setXYZ(a,q.x,q.y,q.z);norm.setXYZ(b,q.x,q.y,q.z)
  }
  put(g,m,0,0,0,0,0,0,p);g.dispose()
 }
 function airship(liner){
  const L=liner?11.22:11.96,R=liner?2.52:3.29,Y=R+(liner?3.34:2.67),ribs=liner?12:16
  const radius=t=>R*Math.pow(Math.max(.0003,1-(2*t-1)**2),liner?.52:.56)*(1.13-.27*t)
  const pos=(t,a,dr=0)=>[(radius(t)+dr)*Math.cos(a),Y+(radius(t)+dr)*Math.sin(a),(2*t-1)*L]
  const rib=liner?steel:gold
  fabric(paint,pos,48,48)
  // Alternating bright and dull longitudinals, gilt station hoops, raised
  // medallions and the profile of the trim are all geometry, not a decal.
  for(let j=0;j<ribs;j++){
   const a=j*2*P/ribs,beam=j%(ribs/2)===0
   const points=[]
   for(let i=0;i<=20;i++){
    const t=.5-.496*Math.cos(i*P/20)
    points.push(pos(t,a,beam?.056:.015))
   }
   for(let k=1;k<points.length;k++){
    rod(beam?rib:liner?al:trim,points[k-1],points[k],beam?(liner?.07:.12):.03)
    if(beam){
     const t0=.5-.496*Math.cos((k-1)*P/20),t1=.5-.496*Math.cos(k*P/20)
     rod(liner?gold:warm,pos(t0,a,.17),pos(t1,a,.17),liner?.048:.021)
    }
   }
  }
  for(let t of liner?[.038,.16,.69,.863,.957]:[.047,.26,.422,.584,.74,.94]){
   const z=2*L*t-L,r=radius(t)
   hoop(rib,0,Y,z,r,.068,0,0,base,48)
   if(t>.08&&t<.9){
    hoop(rib,0,Y,z+.146,radius(t+.146/(2*L)),.032,0,0,base,48)
    if(!liner)for(let s of sides){
     cyl(gold,(r+.124)*s,Y,z,.455,.101,0,H,base,.51,32)
     cyl(coat,(r+.184)*s,Y,z,.341,.079,0,H)
     hoop(trim,(r+.244)*s,Y,z,.264,.026,0,H)
     cyl(warm,(r+.244)*s,Y,z,.126,.054,0,H)
     for(let d of sides)rod(gold,[(r+.025)*s,Y,z],[radius(t+.042*d)*s,Y,z+d*.997],.075)
    }
   }
  }
  for(let d of sides){
   cyl(rib,0,Y,L*d*.974,.93,.58,H*d,0,base,1.414,32)
   cyl(rib,0,Y,L*d*1.011,.12,.435,H*d,0,base,.97,32)
   cyl(d<0?ice:warning,0,Y,d*1.033*L,.122,.193,H)
  }
  // The private dirigible has a long two-level observation gallery. The
  // postal craft carries a compact underslung crew compartment and rails.
  const len=liner?7:5.03,b=liner?1.315:1.029,f=liner?2.78:2.083
  hull(ash,[[-len-.34,.91,1.07,.34],[-len+.423,.42,1.21,b*.81],[-len+1.19,.21,1.27,b],[len-1.152,.26,1.35,b],[len+.758,1.17,1.331,.59]],.64)
  hull(liner?trim:coat,[[-len-.27,.99,1.51,.679],[-len+1,.67,f,b],[len-1,.68,f,b],[len+.419,1.158,1.96,.793]],.29)
  hull(rib,[[-len+.04,1.54,1.659,.77],[-len+1,f-.081,f+.166,b+.125],[len-1,f-.081,f+.156,b+.125],[len+.511,1.937,2.089,.804]],.51)
  hull(windowPane,[[-len-.436,1.01,1.526,.736],[-len+.83,1.119,f+.065,b+.068],[-len+.968,1.128,f+.051,b+.066]],.34)
  rod(rib,[0,1.176,-len-.469],[0,f+.134,-len+.827],.055)
  for(let s of sides)rod(rib,[.649*s,1.135,-len-.426],[(b-.142)*s,f+.101,-len+.849],.051)
  if(liner){
   // Stepped Art Deco crown and a glazed double-height bow. The stern has
   // a balcony canopy and three gold pinstripes sweeping up from the bow.
   fin(rib,0,.214,[[-1.24,Y+R-.213],[5.679,Y+R+.569],[9.823,Y+R+.368],[11.471,Y+.862]])
   fin(gold,0,.235,[[-.74,Y+R-.166],[5.677,Y+R+.575],[8.834,Y+R+.419],[5.121,Y+R+.402]])
   hull(steel,[[len-1.808,2.769,2.939,1.421],[len-.32,2.813,2.972,1.447],[len+.981,2.431,2.558,1.151],[len+1.381,2.178,2.305,.651]],.471)
   hull(windowPane,[[len-1.313,1.118,2.88,1.341],[len-.219,1.179,2.877,1.321],[len+.962,1.164,2.514,1.123],[len+1.269,1.323,2.212,.644]],.439)
   hull(gold,[[len-.889,.667,.79,1.391],[len+.869,1.018,1.171,1.197],[len+1.278,1.318,1.476,.693]],.344)
   for(let s of sides){
    for(let j=0;j<3;j++){
     let last
     for(let k=0;k<=22;k++){
      const t=.039+.89*k/22,a=.425*(t-.499)+.135*j-.249
      const v=pos(t,s===1?a:P-a,.076)
      if(last)rod(j===1?gold:steel,last,v,j===1?.065:.043)
      last=v
     }
    }
    for(let k=0;k<4;k++)rod(al,[(1.375-k*.092)*s,1.122+k*.016,len-.444+k*.412],[(1.321-k*.096)*s,2.858-k*.125,len-.393+k*.417],.046)
    for(let j of [0,1,2]){
     const w=1.513+.122*j
     foil(j===1?gold:steel,s,.068,[[.384,-len+.771,.588+j*.039],[w,-len+1.922,.636+j*.064],[w,len-.426,.642+j*.071],[.567,len+.774,1.151+j*.044]])
    }
   }
  }else{
   for(let j of [-1,1]){
    rod(gold,[.94*j,2.163,-3.933],[1.162*j,Y-.532,-8.331],.044)
    rod(gold,[.862*j,2.126,3.918],[1.231*j,Y-1.044,8.176],.044)
   }
  }
  for(let s of sides){
   const gl=liner?12:7
   for(let d of liner?[0,1]:[0]){
    for(let j=0;j<gl;j++){
     const z=(j/(gl-1)-.5)*(len*2-2.962),y=1.338+d*.901
     rim(b*s,y,z,.852,.675,s)
     box(j%4?warm:ice,(b+.066)*s,y+.153,z,.033,.125,.689)
     if((j+d)%4)box(j%3?warm:ice,(b+.066)*s,y-.064,z,.033,.238,.497)
    }
   }
   for(let k of [0,1]){
    box(rib,(b+.053)*s,.846+k*(f-.93),0,.147,.074,len*2-1.71)
    box(warm,(b+.123)*s,.873+k*(f-.93),0,.073,.022,len*2-1.926)
   }
   guard((b+.186)*s,.389,-.127,len*1.42,.486,14)
   box(steel,(b+.113)*s,.386,-.127,.402,.091,len*1.42)
   for(let d of sides){
    for(let a of [-1,1]){
     const z=d*(len-1.52)
     rod(rib,[b*s,f-.18,z],[s*(b+.271),Y-R+.922,z+a*1.378],.088)
    }
    rod(gun,[s*.512,.761,d*2.54],[s*.911,.088,d*2.12],.091)
   }
   rod(coal,[s*.911,.08,-2.445],[s*.911,.08,2.445],.08)
   if(liner)box(gold,(b+.089)*s,1.77,0,.056,.072,len*2-1.822)
   // A narrow pod on open trusses keeps each pusher clear of the gallery.
   const x=s*(liner?2.825:3.013),z=liner?3.327:2.998
   for(let d of sides)rod(rib,[b*s,1.009,z+d*.982],[x,1.565,z],.102)
   rod(steel,[s*(b+.35),Y-R+.833,z],[x,1.585,z],.115)
   hull(liner?paint:trim,[[z-1.433,1.432,1.692,.142,x],[z-.944,1.094,2.02,.478,x],[z+.381,1.063,2.098,.568,x],[z+.867,1.227,1.863,.321,x]],.94)
   for(let j=0;j<5;j++)hoop(rib,x,1.577,z+j*.115,.541,.039)
   cyl(ash,x,1.567,z+.865,.243,.502,H)
   const p=spin('Gallery pusher '+s,x,1.567,z+1.159,'z',s*17,s*1.3)
   fins(p,rib,1.31,liner?5:4,'z',.079)
   cyl(gold,x,1.567,z+1.199,.21,.219,H)
   cyl(warm,x,1.567,z+1.322,.084,.037,H)
   // Twin horizontal and vertical stabilizers, with inset contrasting trim.
   const f0=liner?3.865:3.961
   fin(coat,0,.157,[[liner?4.722:6.432,Y+s*1.255],[9.582,Y+s*f0],[11.871,Y+s*f0],[11.26,Y+s*.811]])
   fin(rib,0,.194,[[9.582,Y+s*f0],[11.871,Y+s*f0],[11.831,Y+s*(f0-.122)],[9.46,Y+s*(f0-.122)]])
   fin(rib,0,.192,[[11.32,Y+s*1.418],[11.897,Y+s*f0],[11.702,Y+s*f0],[11.036,Y+s*1.393]])
   foil(coat,s,.148,[[.618,liner?3.309:6.355,Y],[f0+.41,9.89,Y],[f0+.41,11.835,Y],[.818,11.241,Y]])
   foil(rib,s,.163,[[f0+.26,9.75,Y],[f0+.435,9.879,Y],[f0+.435,11.836,Y],[f0+.26,11.809,Y]])
   box(s<0?warning:aqua,s*(f0+.41),Y,11.716,.16,.17,.216)
  }
  box(ash,0,.611,-len+.069,1.692,.509,.289,-.273)
  sign(liner?'ARGENT':'REGENT','#281f1a','#ffcf7b',0,.601,-len-.14,1.607,.455,P,.273,liner?'SKY LOUNGE     /     05':'ROYAL POST     /     02')
  cyl(warning,0,Y+R+.105,0,.114,.158)
 }
 function regent(){airship(false)}
 function argent(){airship(true)}
 function star(x,y,z,r,s){
  // Six-point emergency star, with its own recessed rim.
  cyl(ash,x,y,z,r,.088,0,H,base,r,24)
  hoop(cream,x+.051*s,y,z,r*.91,r*.042,0,H)
  for(let j=0;j<3;j++)box(ice,x+.058*s,y,z,.028,.39*r,1.438*r,H+j*P/3)
 }
 function cardinal(){
  hull(paint,[[-6.942,1.363,1.81,.321],[-6.396,.852,1.926,.975],[-5.151,.479,2.269,1.285],[-3.21,.31,2.698,1.451],[2.577,.337,2.693,1.514],[4.42,.963,2.646,1.128],[7.17,1.798,2.367,.351]],.79,32)
  hull(windowPane,[[-6.445,1.823,2.047,.866],[-5.01,1.783,2.987,1.217],[-4.031,1.768,3.253,1.268],[-3.366,1.796,3.102,1.242],[-2.019,2.355,2.655,.891]],.62)
  hull(paint,[[-4.668,2.955,3.146,.713],[-4.106,3.004,3.282,.85],[-2.107,2.473,2.872,1.053],[2.042,2.55,2.907,1.125],[3.687,2.463,2.644,.814]],.46)
  hull(ash,[[-6.86,1.235,1.436,.551],[-5.17,.488,1.207,1.232],[-4.316,.319,.991,1.28],[2.732,.31,1.142,1.241],[4.769,1.119,1.456,1.003]],.59)
  rod(coat,[0,2.022,-6.442],[0,3.036,-4.954],.062)
  fin(paint,0,.239,[[2.57,2.75],[5.762,5.236],[6.664,5.236],[7.111,2.133],[5.92,2.132]])
  fin(cream,0,.248,[[5.492,5.03],[5.758,5.251],[6.681,5.251],[6.712,5.03]])
  fin(ash,0,.258,[[6.416,5.051],[6.717,5.051],[7.127,2.35],[6.857,2.378]])
  cyl(warning,0,5.299,6.268,.101,.125)
  for(let s of sides){
   brace(coat,s,-5.01,1.783,2.987,1.217,.62,.062)
   brace(coat,s,-3.74,1.777,3.194,1.26,.62,.085)
   star(s*.112,4.155,6.048,.462,s)
   rod(gun,[s*5.404,2.395,-.408],[s*5.618,2.395,1.74],.027)
   box(ice,s*3.683,2.45,-1.364,.442,.122,.185,0,-s*.48)
   box(coat,1.406*s,1.684,-1.315,.159,1.292,2.686)
   for(let j=0;j<3;j++)rim(1.492*s,1.919,-2.2+j*.823,.688,.573,s)
   box(trim,1.494*s,1.251,-1.197,.05,.314,2.824)
   sign('CARDINAL','#e5decf','#9a1915',1.538*s,1.262,-1.261,1.506,.264,s*H)
   star(s*1.468,1.494,2.005,.593,s)
   vent(s*1.506,1.33,.606,.585,.444,s)
   // Cambered wing root, short outboard panel and independently modelled
   // slats and flaps. The leading edge sweeps up to the beacon on the tip.
   const wing=[[1,-2.155,2.437],[2.853,-1.766,2.377],[6.972,.396,2.078],[7.202,1.711,2.077],[3.182,1.838,2.443],[1,1.937,2.533]]
   foil(paint,s,.253,wing)
   foil(coat,s,.281,[[1,-2.154,2.44],[2.837,-1.765,2.379],[6.972,.393,2.091],[7.015,.558,2.103],[2.79,-1.497,2.436],[1,-1.79,2.479]])
   foil(ash,s,.274,[[3.179,1.156,2.422],[7.097,1.252,2.081],[7.209,1.762,2.077],[3.182,1.879,2.437]])
   foil(coat,s,.288,[[3.203,1.209,2.421],[7.044,1.293,2.091],[7.128,1.712,2.088],[3.233,1.851,2.431]])
   foil(trim,s,.313,[[5.641,-.278,2.181],[5.906,-.141,2.158],[6.228,1.735,2.167],[5.943,1.736,2.188]])
   fin(coat,7.118*s,.218,[[.494,1.956],[1.636,2.646],[1.862,2.652],[1.691,1.966]])
   box(s>0?aqua:warning,7.212*s,2.332,1.24,.092,.092,.36,.533)
   for(let j of [2.741,4.064,5.698])box(gun,j*s,2.51-(j-1)*.093,1.184,.116,.149,1.921,0,.083*s)
   foil(paint,s,.176,[[.03,4.616,2.809],[3.158,6.183,2.716],[3.31,6.992,2.724],[.033,6.635,2.854]])
   rod(trim,[s*.171,2.894,4.619],[s*3.143,2.803,6.175],.064)
   const x=2.138*s
   hull(coat,[[1.953,1.776,2.931,.586,x],[2.427,1.536,3.182,.819,x],[3.771,1.56,3.212,.831,x],[4.361,1.753,3.02,.636,x]],.927)
   rod(gun,[x,2.004,3.491],[1.221*s,1.989,3.491],.218)
   cyl(ash,x,2.377,2.009,.59,.206,H)
   hoop(al,x,2.386,1.918,.524,.075)
   const p=spin('Bypass fan '+s,x,2.386,1.901,'z',-s*31,-s*1.62)
   fins(p,steel,.469,13,'z')
   cyl(gun,x,2.386,1.855,.151,.178,H)
   tail(x,2.386,4.316,.645)
   lampPair(s*.624,1.459,-6.691,s)
   for(let z of [-3.072,2.153]){
    rod(gun,[s*.938,.932,z-.578],[s*1.217,.33,z],.103)
    cyl(coal,1.215*s,.345,z,.345,.242,0,H)
    cyl(steel,1.34*s,.345,z,.177,.053,0,H)
    cyl(ash,1.379*s,.345,z,.101,.044,0,H)
   }
  }
  dish(0,2.959,-1.031,.691)
  box(hot,0,2.247,7.184,.427,.096,.054)
 }
 function foundry(){
  // A load-bearing spine holds the cab and four axial turbines over a
  // separate, truss-mounted cargo cassette with reinforced hatch doors.
  const rust=c(0xbd5c34,metal),ochre=c(0xe88c2a,shell)
  hull(paint,[[-8.54,1.93,2.593,1.28],[-7.807,.881,2.771,1.853],[-6.69,.64,3.056,2.015],[-5.64,.633,3.384,2.098],[-5.307,.638,4.62,2.18],[-4.7,.638,4.62,2.18],[-3.51,1.048,3.956,1.915]],.32)
  hull(windowPane,[[-8.578,2.467,2.745,1.464],[-7.215,2.416,4.333,2.124],[-5.571,2.491,4.441,2.22],[-5.321,2.662,4.018,2.088]],.321)
  hull(ash,[[-7.349,4.108,4.291,1.908],[-6.821,4.307,4.681,2.207],[-4.257,4.38,4.628,2.103]],.382)
  box(ash,0,3.688,1.791,4.064,.988,11.928)
  box(paint,0,4.063,1.524,3.686,.518,12.024)
  box(ash,0,1.908,2.064,4.226,3.147,10.986)
  for(let i=0;i<3;i++){
   let z=-1.504+i*3.576
   box(i===1?ochre:paint,0,1.893,z,4.297,2.866,3.436)
   for(let s of sides){
    for(let j=0;j<9;j++)box(gun,2.17*s,1.859,z-1.398+j*.346,.089,2.218,.121)
    for(let d of sides){
     box(ash,2.21*s,1.87,z+1.635*d,.169,2.682,.161)
     box(steel,2.24*s,1.84+1.245*d,z,.139,.139,3.487)
    }
    box(ash,2.216*s,1.897,z,.093,.923,2.741)
    sign('FOUNDRY','#292925','#fba345',2.278*s,1.895,z,2.614,.775,s*H,0,'PORTSIDE    /    BULK FREIGHT')
   }
  }
  for(let s of sides){
   const x=4.372*s
   rod(ash,[s*.627,2.617,-8.673],[s*.958,4.359,-7.221],.068)
   rod(coat,[s*1.272,2.563,-8.54],[s*1.823,4.288,-7.223],.109)
   brace(ash,s,-7.215,2.416,4.333,2.124,.321,.093)
   brace(gun,s,-5.577,2.491,4.441,2.22,.321,.122)
   rod(al,[s*1.261,2.903,-8.398],[s*.498,3.21,-8.218],.025)
   box(trim,s*1.697,4.579,-6.415,.229,.093,.241)
   box(gun,s*1.718,4.48,-6.899,.28,.205,.294)
   box(ice,s*1.718,4.48,-7.045,.224,.149,.105)
   vent(s*2.205,1.837,-5.795,1.481,1.087,s,9)
   lampPair(s*1.011,2.285,-8.586,s)
   cyl(warning,s*1.813,4.724,-5.87,.128,.206)
   for(let j=0;j<3;j++){
    const u=(.674+j*.432)*s,y=4.474+.144*(j%2)
    rod(j===1?steel:rust,[u,y,-4.974],[u,y,6.687],.146)
    rod(j===1?steel:rust,[u,y,6.687],[u,3.891,7.303],.146)
    for(let k=0;k<7;k++)hoop(ash,u,y,-3.969+k*1.699,.163,.043,0,0,base,12)
   }
   guard(s*1.978,4.247,1.427,11.038,.825,10)
   for(let z of [-4.438,5.614]){
    box(gun,2.852*s,3.094,z,2.654,.794,2.516)
    for(let k of [-1,1]){
     rod(steel,[s*1.797,1.04,z+k*1.317],[x,2.877,z],.185)
     rod(steel,[s*1.818,4.207,z+k*1.617],[x,3.169,z],.109)
    }
    const r=1.574,y=3.077
    for(let [m,d,b,f,l] of [[gun,-1.254,.961,.874,.854],[paint,-.143,1,.962,1.381],[ochre,.717,.948,1,.407],[steel,1.164,.788,.948,.51]]){
     cyl(m,x,y,z+d,r*b,l,H,0,base,r*f,40)
    }
    cyl(seal,x,y,z-1.687,1.312,.052,H,0,base,1.334,40)
    hoop(al,x,y,z-1.677,1.286,.101)
    hoop(warm,x,y,z-1.736,1.171,.026)
    const p=spin('Compressor '+s+' '+z,x,y,z-1.768,'z',s*23,s*1.267)
    fins(p,steel,1.159,16,'z')
    cyl(ash,x,y,z-1.801,.482,.296,H,0,base,.27)
    cyl(trim,x,y,z-1.957,.192,.034,H)
    for(let k=0;k<12;k++){
     const a=P*k/6
     box(gun,x+1.538*Math.cos(a),y+1.538*Math.sin(a),z-.194,.122,.18,1.12,0,0,a)
    }
    tail(x,y,z+1.429,1.232)
    box(hot,x+s*1.564,y,z+.52,.1,.122,.805)
   }
   box(gun,1.064*s,1.883,7.611,2.038,2.938,.198)
   for(let j of [-1,1]){
    rod(al,[(1.046+.771*j)*s,.633,7.727],[(1.046+.771*j)*s,3.122,7.727],.066)
    box(gold,(1.046+.771*j)*s,1.443,7.799,.122,.325,.078)
   }
   box(warning,1.847*s,3.697,7.785,.292,.218,.12)
   box(hot,1.104*s,.659,7.715,.871,.078,.131)
  }
  dish(0,4.675,-5.925,1.257)
  rod(ash,[0,2.564,-8.673],[0,4.357,-7.208],.069)
  box(ash,0,1.768,-8.363,2.586,.635,.163)
  for(let j=-6;j<=6;j++)box(steel,j*.183,1.747,-8.451,.104,.55,.059)
  runners(2.318,.956,0,13.827)
 }
 function isobar(){
  // The cutaway is a separate pivot with its own bridles, envelope and valve.
  // The mast, turbine pods and instrument shelter remain with the pilot.
  const envelope=new T.Group()
  envelope.name='Isobar lift envelope'
  base.add(envelope)
  root.setEnvelopeAttached=attached=>{envelope.visible=!!attached}
  const R=t=>4.43*(.585+.751*t)*Math.sqrt(Math.max(.003,1-(2*t-1)**2))
  const f=(t,a,d=0)=>[(R(t)+d)*Math.cos(a),5.077+9.624*t,(R(t)+d)*Math.sin(a)]
  fabric(paint,f,48,64,true,envelope)
  for(let j=0;j<16;j++){
   const a=j*P/8
   for(let k=0;k<16;k++){
    const t=i=>.5-.493*Math.cos(i*P/16)
    rod(j%4?trim:gold,f(t(k),a),f(t(k+1),a),j%4?.035:.054,envelope)
   }
   const knot=[.808*Math.cos(a),3.178,.808*Math.sin(a)]
   rod(ash,knot,f(.088,a),.031,envelope)
   rod(gold,knot,f(.088,a+.377),.025,envelope)
  }
  for(let t of [.046,.217,.423,.74,.923]){
   const r=R(t),y=f(t,0)[1]
   hoop(gold,0,y,0,r,.069,H,0,envelope,48)
   if(t>.4){
    cyl(trim,0,y,0,R(t+.018)+.031,.35,0,0,envelope,R(t-.018)+.03,64)
    hoop(warm,0,y-.179,0,R(t-.018)+.031,.029,H,0,envelope,48)
   }
  }
  cyl(gun,0,5.291,0,.911,.444,0,0,envelope,.67)
  cyl(ash,0,14.652,0,.674,.218,0,0,envelope,.826)
  cyl(warning,0,14.83,0,.217,.167,0,0,envelope)
  hull(ash,[[-2.495,.683,.971,.451],[-2.126,.364,1.825,1.116],[-1.093,.203,2.524,1.326],[1.636,.281,2.536,1.349],[2.353,.604,2.025,1.118]],.383)
  hull(windowPane,[[-2.356,1.027,1.245,.915],[-1.029,1.001,2.462,1.345],[.067,1.219,2.495,1.37],[.536,1.227,2.318,1.329]],.378)
  hull(trim,[[-1.455,2.111,2.226,1.337],[-1.012,2.397,2.563,1.445],[1.817,2.381,2.544,1.447],[2.311,2.021,2.251,1.118]],.411)
  rod(cream,[0,1.132,-2.341],[0,2.398,-1.207],.073)
  cyl(gun,0,2.678,0,.418,.367,0,0,base,.762)
  cyl(al,0,2.963,0,.864,.185,0,0,base,.428)
  hoop(trim,0,3.093,0,.817,.092,H)
  for(let j=0;j<8;j++){
   const a=j*P/4
   cyl(gold,.807*Math.cos(a),3.166,.807*Math.sin(a),.064,.185)
  }
  for(let s of sides){
   box(paint,1.361*s,1.388,1.085,.175,1.834,1.43)
   vent(1.462*s,1.813,1.084,.99,.663,s)
   sign('ISOBAR','#35201d','#ead7ac',1.457*s,1.098,1.14,1.187,.376,s*H,0,'WEATHER SERVICE')
   brace(gold,s,-1.029,1.001,2.462,1.345,.378,.072)
   brace(trim,s,-.221,1.166,2.481,1.364,.378,.085)
   box(gun,1.843*s,.977,.247,1.719,.245,.784)
   const x=2.625*s
   cyl(seal,x,.858,.247,.877,.498)
   hoop(trim,x,1.143,.247,.877,.145,H)
   hoop(motor,x,.571,.247,.858,.068,H)
   const p=spin('Survey thruster '+s,x,1.164,.247,'y',s*23,s*1.361)
   fins(p,al,.778,11)
   cyl(ash,x,1.176,.247,.195,.241)
   cyl(gold,x,1.284,.247,.118,.058)
   lampPair(.65*s,1.018,-2.291,s)
   tail(s*.683,.844,2.264,.329)
  }
  runners(1.316,.66,0,3.69)
  const p=spin('Wind cups',0,2.978,1.752,'y',6.217,1.873)
  cyl(steel,0,2.711,1.752,.054,.678)
  for(let j=0;j<3;j++){
   const a=j*2*P/3,x=.384*Math.cos(a),z=.384*Math.sin(a)
   rod(al,[0,0,0],[x,0,z],.028,p)
   cyl(al,x,0,z,.093,.155,0,0,p,.133)
  }
  for(let i=0;i<3;i++)box(warm,(i-1)*.53,1.848,2.378,.365,.188,.07)
 }
 function rotor(name,x,y,z,r,n,hand){
  const p=spin(name,x,y,z,'y',hand*(r<4?23:17),hand*1.84)
  cyl(steel,x,y-.418,z,.109,.834)
  cyl(gun,x,y-.261,z,.203,.212)
  cyl(ash,0,0,0,.286,.167,0,0,p)
  cyl(al,0,.116,0,.154,.113,0,0,p)
  for(let i=0;i<n;i++){
   const a=i*2*P/n,c=Math.cos(a),s=Math.sin(a),b=.093+r*.018
   const phi=(l,w,h)=>[r*l*c-b*w*s,h+b*w*.074,r*l*s+b*w*c]
   const blade=(m,poly)=>plate(m,poly.map(k=>phi(...k)),[0,.041,0],p)
   blade(ash,[[.125,-.747,-.022],[.942,-.755,.067],[1,.373,.07],[.983,1.22,.068],[.22,1.102,-.013],[.125,.612,-.022]])
   blade(trim,[[.899,-.752,.079],[.941,-.747,.079],[.935,1.216,.079],[.899,1.208,.079]])
   rod(gun,[0,0,0],phi(.19,0,0),.066,p)
   rod(al,phi(.042,-.55,-.103),phi(.197,-.5,0),.022,p)
  }
  return p
 }
 function osprey(){
  hull(paint,[[-4.777,1.243,1.843,.498],[-4.226,.81,2.272,1.039],[-3.181,.448,2.866,1.372],[-1.488,.378,3.164,1.435],[.704,.439,3.138,1.398],[2.096,.911,2.743,.981],[2.863,1.473,2.432,.562]],.777,32)
  hull(windowPane,[[-4.796,1.276,1.848,.542],[-4.216,1.219,2.393,1.159],[-3.081,1.341,3.021,1.368],[-1.974,1.366,3.124,1.422],[-1.336,1.488,2.955,1.328]],.697)
  hull(ash,[[-3.026,2.963,3.028,.681],[-1.662,2.91,3.386,1.062],[.801,2.807,3.15,1.144],[1.788,2.507,2.853,.783]],.605)
  hull(gun,[[-1.996,3.018,3.315,.548],[-1.353,3.125,3.821,.582],[-.43,3.146,3.727,.543],[.052,3.068,3.252,.443]],.734)
  hull(paint,[[1.594,1.199,2.599,.699],[2.857,1.601,2.401,.48],[6.791,2.349,2.812,.231],[7.516,2.602,2.885,.146]],.877)
  fin(coat,0,.194,[[5.88,2.565],[6.858,4.689],[7.495,4.689],[7.309,2.482]])
  fin(trim,0,.205,[[6.7,4.378],[6.86,4.702],[7.513,4.702],[7.496,4.378]])
  fin(ash,0,.161,[[6.048,2.379],[7.011,1.207],[7.388,1.209],[7.327,2.614]])
  rod(steel,[0,1.234,-4.793],[0,1.907,-4.785],.042)
  rod(ash,[0,1.906,-4.785],[0,2.619,-3.897],.05)
  rod(ash,[0,2.619,-3.897],[0,3.042,-2.977],.065)
  runners(1.357,.969,-1.316,4.629)
  rotor('Main rotor',-0,4.208,-1.176,5.969,4,1)
  const yaw=spin('Anti-torque rotor',.37,2.896,7.063,'x',31,3.883)
  cyl(gun,0,2.896,7.063,.142,.887,0,H)
  hoop(gun,.37,2.896,7.063,1.183,.059,0,H)
  for(let j=0;j<3;j++){
   const a=j*2*P/3
   rod(gun,[.157,2.896,7.063],[.269,2.896+1.17*Math.cos(a),7.063+1.17*Math.sin(a)],.029)
  }
  for(let k=0;k<3;k++){
   const a=k*2*P/3
   box(ash,0,.565*Math.cos(a),.565*Math.sin(a),.053,1.104,.111,a,0,0,yaw)
   box(trim,0,1.012*Math.cos(a),1.012*Math.sin(a),.068,.096,.122,a,0,0,yaw)
  }
  for(let s of sides){
   brace(ash,s,-4.216,1.219,2.393,1.165,.697,.057)
   brace(coat,s,-3.081,1.341,3.021,1.37,.697,.061)
   brace(coat,s,-1.974,1.366,3.124,1.425,.697,.076)
   box(coat,1.358*s,1.741,-.415,.167,1.527,1.956)
   for(let z of [-.849,.015])rim(1.448*s,2.106,z,.769,.668,s)
   sign('PATROL','#233b40','#ebd592',1.451*s,1.402,-.425,1.634,.399,H*s,0,'SOUTH PORT   •   071')
   box(trim,1.433*s,1.067,-.47,.067,.081,1.846)
   box(steel,1.452*s,1.729,-1.182,.046,.072,.239)
   rod(gun,[s*1.588,.716,-1.55],[s*1.588,.716,.343],.056)
   for(let z of [-1.422,.298])rod(steel,[s*1.145,1.153,z],[s*1.588,.716,z],.047)
   hull(coat,[[-.783,2.807,3.331,.272,s*.923],[-.433,2.638,3.464,.419,s*.909],[.997,2.632,3.422,.414,s*.849],[1.636,2.516,3.095,.287,s*.744]],.87)
   cyl(seal,.946*s,3.075,-.798,.263,.066,H)
   hoop(gun,.946*s,3.075,-.824,.256,.049)
   tail(.749*s,2.806,1.592,.315)
   foil(coat,s,.161,[[.061,4.962,2.426],[1.865,5.282,2.319],[1.925,5.938,2.321],[.098,5.702,2.523]])
   box(s<0?hot:aqua,s*1.872,2.329,5.662,.154,.135,.426)
   for(let j=0;j<3;j++)rod(trim,[s*.402,2.038,3.816+j*.246],[s*.338,2.627,4.094+j*.247],.051)
  }
  cyl(ash,0,.872,-4.072,.341,.421)
  cyl(steel,0,.703,-4.203,.237,.478,H)
  cyl(ice,0,.697,-4.447,.196,.033,H)
  cyl(warning,0,4.77,7.129,.091,.157)
 }
 function gannet(){
  const red=c(0xcc271c,shell)
  hull(red,[[-5.213,1.116,1.705,.503],[-4.897,.918,2.032,1.114],[-3.735,.632,2.315,1.522],[-2.899,.574,2.53,1.708],[1.879,.626,2.604,1.709],[3.26,1.416,2.704,1.073]],.581)
  hull(paint,[[-5.142,1.592,1.96,.641],[-3.853,1.603,3.318,1.463],[-2.87,1.719,3.621,1.708],[1.907,1.772,3.677,1.699],[3.326,2.068,3.308,1.135]],.367)
  hull(windowPane,[[-5.203,1.669,2.053,.744],[-4.244,1.644,3.098,1.405],[-3.39,1.774,3.512,1.599],[-2.749,1.847,3.503,1.743],[-2.19,1.853,3.339,1.689]],.436)
  hull(red,[[-3.838,3.254,3.389,1.138],[-2.652,3.406,3.884,1.428],[1.846,3.573,3.892,1.377],[3.21,3.197,3.392,.99]],.487)
  hull(paint,[[2.31,1.925,3.372,.861],[3.549,2.228,3.181,.626],[7.572,2.896,3.512,.329],[8.083,3.239,3.586,.231]],.814)
  fin(red,0,.241,[[6.447,3.071],[7.558,4.885],[8.139,4.885],[8.024,3.166]])
  fin(cream,0,.254,[[7.399,4.626],[7.563,4.896],[8.149,4.896],[8.125,4.626]])
  rod(cream,[0,1.697,-5.228],[0,2.095,-5.213],.053)
  rod(cream,[0,2.089,-5.213],[0,3.423,-3.881],.07)
  // Four independent drivetrains, guarded slings and a belly hoist.
  for(let s of sides){
   brace(cream,s,-4.244,1.644,3.098,1.405,.436,.06)
   brace(cream,s,-3.39,1.774,3.512,1.599,.436,.068)
   brace(trim,s,-2.749,1.847,3.503,1.743,.436,.072)
   box(cream,1.688*s,2.681,-.031,.169,1.736,3.633)
   for(let j=0;j<3;j++)rim(1.782*s,2.813,-1.325+j*.847,.697,.796,s)
   box(trim,1.78*s,1.646,-.078,.08,.836,3.222)
   star(s*1.786,2.752,1.227,.443,s)
   sign('GANNET','#aa201a','#fff2df',1.828*s,1.692,-.163,1.684,.451,H*s,0,'COASTAL AIRLIFT   •   08')
   for(let d of sides){
    const x=3.881*s,z=2.941*d-.417
    foil(paint,s,.328,[[1.219,z-.735,3.423],[3.918,z-.317,3.937],[3.918,z+.417,3.935],[1.198,z+.699,3.394]])
    for(let a of sides){
     rod(steel,[s*1.311,1.271,z-a*.516-d*1.674],[x,3.874,z+a*.158],.082)
     rod(trim,[s*1.144,3.611,z+a*.582-d*.564],[x,3.94,z+a*.289],.119)
    }
    cyl(trim,x,4.08,z,.398,.561,0,0,base,.337)
    hoop(cream,x,4.286,z,.389,.067,H)
    cyl(s>0?aqua:hot,x,3.764,z,.171,.095)
    rotor('Wingtip lift '+s+' '+d,x,4.816,z,2.766,4,s*d)
    const q=d*1.995-.736
    rod(steel,[s*1.211,1.219,q+d*.671],[s*1.683,.402,q],.078)
    rod(gun,[s*1.184,1.131,q-d*.527],[s*1.683,.402,q],.123)
    cyl(coal,s*1.683,.378,q,.378,.289,0,H)
    cyl(al,s*1.841,.378,q,.227,.06,0,H)
    cyl(trim,s*1.882,.378,q,.139,.055,0,H)
   }
   rod(ash,[s*3.882,3.878,-3.342],[s*3.882,3.879,2.521],.093)
   foil(red,s,.158,[[0,6.365,3.271],[2.256,7.159,3.114],[2.367,7.811,3.106],[0,7.644,3.212]])
   box(cream,s*2.234,3.123,7.507,.246,.189,.655)
   lampPair(s*.642,1.394,-5.099,s)
   cyl(ash,s*.791,2.613,3.296,.291,.251,H)
   hoop(gun,s*.791,2.613,3.441,.275,.058)
  }
  cyl(warning,0,4.96,7.796,.085,.158)
  box(gun,0,.629,-.493,1.102,.298,1.306)
  cyl(gold,0,.437,-.453,.213,.989,0,H)
  for(let j=0;j<12;j++)hoop(ash,-.378+j*.069,.441,-.447,.21,.035,0,H,base,16)
  hoop(trim,0,.165,-.428,.124,.042,0,H)
 }
 ;[nightglass,hail,regent,cardinal,foundry,argent,isobar,osprey,gannet][index]()
 for(const [parent,channels] of batches){
  for(const [m,b] of channels){
   const g=own(new T.BufferGeometry())
   for(const [attr,key,n] of [['position','pos',3],['normal','nor',3],['color','rgb',3],['uv','uv',2]]){
    g.setAttribute(attr,new T.Float32BufferAttribute(b[key],n))
   }
   g.setIndex(b.idx)
   const mesh=new T.Mesh(g,m)
   mesh.name=parent.name+' / '+m.name;mesh.castShadow=!m.isMeshBasicMaterial;mesh.receiveShadow=true
   parent.add(mesh)
  }
 }
 batches.clear();unitBox.dispose()
 for(const g of geoCache.values())if(g?.isBufferGeometry)g.dispose()
 geoCache.clear()
 const bounds=new T.Box3().setFromObject(base,true),center=bounds.getCenter(V()),size=bounds.getSize(V())
 base.position.set(-center.x,-bounds.min.y,-center.z)
 function step(t,speed=0){for(const f of actions)f(t,Math.max(0,Math.min(1,speed)))}
 function dispose(){root.removeFromParent();for(const o of owned)o.dispose();owned.clear();actions.length=0}
 root.userData={name:names[index],unit:'m',forward:'-Z',type:['Rescue sedan','Air taxi','Postal airship','Aeroambulance','Turbine hauler','Luxury dirigible','Weather surveyor','Patrol helicopter','Rescue quadrotor'][index]}
 step(0,0)
 return {root,step,dispose,length:size.z,width:size.x,height:size.y}
}
