// South Port working fleet. All hull stations in metres relative to the keel.
// Positive Y is up. The bow points toward -Z.
function fleet24(index){
 const names=['Minnow','Claret','Kite','Ox','Lucent','Daybreak']
 if(!names[index])throw RangeError('Unknown vessel index')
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
    if(index===0||index===3)for(let a=0;a<5;a++){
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
 const paint=c([0x398b8b,0xe63616,0xffedd4,0xffbc1d,0x343060,0xf6f2e8][index],shell)
 const coat=c(paint[0]),ash=c(0x17252b),coal=c(0x111921,rubber),seal=c(0x0a1017,rubber),
 steel=c(0x899ca6,metal),al=c(0xe1dfd3,metal),gun=c(0x496271,metal),cream=c(0xffefca),
 trim=c([0xe8903c,0xffedc7,0xf24122,0x393c3d,0xf3c680,0xff5918][index]),gold=c(0xffc364,metal),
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
 function hull(m,stations,power=.44,n=24){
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
  g.setIndex(indices);g.computeVertexNormals();put(g,m,0,0,0);g.dispose()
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
 function minnow(){
  hull(paint,[[-6.27,.52,1.28,.13],[-5.68,.12,1.18,.98],[-4.4,-.26,1.1,1.74],[-3.1,-.43,1.1,1.96],[4.5,-.4,1.1,1.96],[5.72,-.25,1.1,1.6]],.59)
  hull(ash,[[-6.32,1.14,1.25,.16],[-5.63,1.04,1.16,1.1],[-4.4,.96,1.07,1.8],[-3.1,.94,1.07,2.035],[4.56,.94,1.07,2.035],[5.82,.94,1.07,1.68]],.36)
  hull(cream,[[-4.58,1.09,1.43,1.22],[-3.47,1.05,2.74,1.52],[-2.84,1.05,2.82,1.62],[3.99,1.05,2.82,1.62],[4.21,1.1,2.51,1.43]],.26)
  hull(paint,[[-3.71,2.65,2.79,1.48],[-3.04,2.67,2.96,1.78],[4.27,2.67,2.92,1.78],[4.48,2.68,2.8,1.5]],.38)
  hull(coat,[[-3.35,2.88,3.09,.98],[-2.6,2.88,3.85,1.28],[-.94,2.88,3.85,1.25],[-.63,2.88,3.26,1.08]],.24)
  box(cream,0,3.9,-1.84,2.79,.12,2.03)
  for(const s of sides){
   // Side entry and wheelhouse
   for(let j=0;j<5;j++){
    const z=-2.43+j*1.13
    rim(s*1.613,2.153,z,1.06,.86,s)
    box(warm,s*1.666,2.5,z,.022,.021,.89)
   }
   box(ash,s*1.61,1.91,3.22,.118,1.65,1.13)
   box(coat,s*1.68,1.91,3.22,.045,1.57,1.03)
   rim(s*1.708,2.2,3.22,.43,.63,s)
   box(trim,s*1.759,1.64,3.53,.044,.24,.043)
   box(gun,s*1.84,1.05,3.23,.5,.12,1.29)
   box(trim,s*1.627,1.57,-.33,.032,.06,5.28)
   sign('MINNOW','#114848','#ffe3ab',s*1.644,1.342,-1.59,2.27,.358,s*H)
   sign('SP  14','#0d3540','#e9dfb8',s*1.976,.62,-1.88,1.44,.29,s*H)
   rim(s*1.25,3.43,-1.83,1.31,.59,s)
   rod(steel,[s*1.31,1.596,-4.42],[s*1.373,2.465,-3.777],.033)
   rod(ash,[s*.37,1.704,-4.461],[s*.972,1.97,-4.284],.018)
   box(windowPane,s*.69,2.04,-4.08,1.29,1.07,.07,.699)
   box(windowPane,s*.536,3.45,-3.01,.998,.739,.072,.761)
   box(aqua,s*1.62,2.789,-3.07,.14,.1,.12)
   cyl(s===1?hot:aqua,s*1.2,4.03,-2.6,.062,.113)
   guard(1.89*s,1.064,-.62,5.88,.58)
   guard(1.674*s,1.063,4.83,1.05,.631,3)
   rod(al,[1.89*s,1.64,-3.56],[1.39*s,1.64,-4.92])
   rod(al,[1.39*s,1.64,-4.92],[0,1.64,-6.04])
   rod(steel,[1.39*s,1.06,-4.92],[1.39*s,1.64,-4.92])
   for(const z of [-2.6,1.98,4.5]){
    hoop(coal,s*2.04,.87,z,.238,.072,0,H,base,22)
    rod(steel,[s*1.89,1.64,z],[s*2.04,1.16,z],.013)
   }
   hoop(c(0xf9510d),s*1.96,1.58,1.34,.322,.084,0,H)
   for(const a of [0,H,P,3*H])box(cream,s*1.96,1.58+.321*Math.cos(a),1.34+.321*Math.sin(a),.173,.166,.12,a)
   // Twin submerged foils and waterjet drives
   for(const z of [-3.22,3.33]){
    rod(gun,[s*1.35,.25,z-.44],[s*2.12,-.763,z],.098)
    box(steel,s*1.434,-.77,z,1.73,.076,.421,.09)
    box(ash,s*1.678,.25,z,.36,.2,.76)
   }
   const x=s*1.25
   rod(steel,[x,-.29,4.86],[x,-.21,5.75],.129)
   cyl(gun,x,-.179,5.77,.338,.551,H)
   hoop(al,x,-.179,6.058,.326,.04)
   const fan=spin('Impeller '+s,x,-.179,6.086,'z',25*s,.36*s)
   for(let i=0;i<3;i++)box(gold,0,0,0,.54,.071,.05,0,0,i*P/3,fan)
   cyl(seal,x,-.179,6.118,.092,.089,H)
   lampPair(s*1.08,1.215,5.742,s,false)
   cyl(gun,s*1.17,3.22,3.31,.143,.78)
   cyl(coal,s*1.17,3.572,3.31,.177,.12)
   cyl(cream,s*1.17,3.35,3.31,.15,.11)
   cyl(al,s*.662,3.281,1.899,.263,1.5,H)
   for(const z of [1.34,2.43])hoop(gun,s*.662,3.281,z,.266,.021)
   lampPair(s*.741,1.26,-4.528,s)
  }
  box(gun,0,2.06,-4.132,.082,1.43,.057,.699)
  box(ash,0,3.47,-3.059,.057,.96,.057,.761)
  box(al,0,1.48,-6.05,.067,.322,.067)
  cyl(steel,0,1.377,-5.21,.19,.29);hoop(ash,0,1.48,-5.21,.193,.044,H)
  rod(gun,[0,3.93,-1.32],[0,4.96,-1.32],.041)
  const radar=spin('Harbor radar',0,4.61,-1.32,'y',.1,1.32)
  box(cream,0,0,0,1.35,.112,.118,0,0,0,radar)
  cyl(warning,0,4.974,-1.32,.071,.096)
  box(ash,0,3.466,-.858,1.91,.573,.052,-.436)
  box(windowPane,0,3.488,-.768,1.74,.446,.084,-.436)
  box(cream,0,3.831,-.939,2.269,.041,.366)
  for(let i=0;i<5;i++)box(gun,0,1.797+i*.203,4.296,1.371,.049,.062)
  box(windowPane,0,2.1,4.22,2.44,.83,.063)
  sign('SOUTH PORT','#101d21','#ffb53b',0,2.566,4.266,1.86,.224)
  box(gun,0,1.064,5.975,1.76,.11,.63)
  for(let i=-3;i<=3;i++)box(trim,i*.24,1.127,6.124,.13,.022,.263,0,.42)
 }
 function claret(){
  const bottom=[[-7.34,.81,1.134,.63],[-6.9,.36,1.23,1.192],[-5.64,.31,1.23,1.476],[5.73,.31,1.23,1.476],[6.9,.36,1.23,1.192],[7.34,.81,1.134,.63]]
  hull(ash,bottom,.48)
  hull(paint,[[-7.37,1.01,1.396,.688],[-7.14,.79,1.78,1.094],[-6.06,.651,3.25,1.42],[-5.325,.651,3.469,1.529],[5.325,.651,3.469,1.529],[6.06,.651,3.25,1.42],[7.14,.79,1.78,1.094],[7.37,1.01,1.396,.688]],.288)
  hull(ash,[[-6.245,3.11,3.278,1.09],[-5.21,3.28,3.57,1.412],[5.21,3.28,3.57,1.412],[6.245,3.11,3.278,1.09]],.38)
  for(let s of sides){
   // Rail bogies, turn guides and overhead pickup
   const rotor=spin('Guide wheels '+s,0,.369,s*4.75,'x',-18)
   cyl(steel,0,0,0,.353,1.63,0,H,rotor)
   for(let d of sides){
    cyl(ash,.854*d,0,0,.369,.24,0,H,rotor)
    for(let j=0;j<4;j++)box(gun,.986*d,0,0,.045,.062,.65,j*P/4,0,0,rotor)
    cyl(steel,1.013*d,0,0,.125,.067,0,H,rotor)
    box(ash,s*1.416,.658,4.54*d,.167,.326,1.74)
    vent(s*1.506,.626,4.54*d,1.468,.176,s,4)
    const z=3.52*d
    box(coal,s*1.511,1.885,z,.076,2.59,1.56)
    for(let a of sides){
     const center=z+.376*a
     box(trim,s*1.55,1.928,center,.041,2.38,.696)
     rim(s*1.583,2.33,center,.554,1.207,s)
     box(ash,s*1.605,1.446,z+.119*a,.04,.287,.052)
    }
    box(seal,s*1.52,.73,z,.298,.139,1.58)
    box(warm,s*1.68,.75,z,.008,.03,1.49)
    box(ice,s*1.53,3.162,z,.054,.043,1.34)
    rim(s*1.521,2.259,d*4.908,1.029,1.298,s)
    vent(s*1.53,1.104,d*4.86,.8,.226,s,4)
    box(ash,d*.595,3.632,3.16*s,.733,.241,2.824)
    for(let i=0;i<9;i++)box(steel,d*.595,3.757,3.16*s+i*.292-1.16,.61,.036,.093)
   }
   box(ash,s*1.502,2.29,0,.092,1.551,5.45)
   for(let j=-2;j<=2;j++){
    rim(s*1.555,2.313,j*1.056,1.019,1.3,s)
    box(warm,s*1.608,2.89,1.056*j,.015,.023,.812)
   }
   for(let a of [.869,1.495])box(trim,s*1.529,a,0,.046,.047,5.274)
   sign('CLARET','#7a160a','#ffdc91',s*1.541,1.186,0,2.32,.505,H*s,0,'09    •    CITY RAIL')
   box(ice,s*1.468,3.275,0,.044,.022,9.78)
   // End cap and tapered driving glass
   box(seal,0,2.347,s*6.753,2.39,1.838,.105,-.643*s)
   box(windowPane,0,2.347,s*6.82,2.257,1.661,.059,-.643*s)
   box(ash,0,2.347,s*6.87,.07,1.672,.061,-.643*s)
   sign(s===1?'LAST CAR':'SOUTH PORT','#0d1a24','#ffaa37',0,2.919,6.472*s,1.438,.297,s===1?0:P,-.643)
   box(seal,0,1.103,s*7.31,1.99,.361,.182)
   for(let a of sides){
    lampPair(a*.674,1.139,7.406*s,a,s<0)
    box(gun,.858*a,.608,7.032*s,.185,.118,.432)
    rod(gun,[a*1.198,1.63,s*7.281],[a*1.175,3.084,s*6.253],.067)
    rod(steel,[a*.225,1.837,s*7.286],[a*.892,2.109,s*7.095],.022)
    box(ash,a*1.398,2.267,s*5.838,.119,1.266,.709,0,-a*s*.168)
    box(windowPane,a*1.459,2.267,s*5.838,.064,1.151,.58,0,-a*s*.168)
   }
   box(ash,0,1.477,s*7.217,1.947,.119,.132)
   box(trim,0,1.471,s*7.291,1.764,.041,.019)
   box(s>0?hot:aqua,0,1.133,s*7.405,.712,.045,.021)
   box(steel,0,.602,s*7.14,.246,.209,.586)
   box(coal,0,.602,s*7.41,.524,.278,.121)
   rod(steel,[s*.344,3.54,.639],[s*.344,4.09,-.85],.036)
   rod(steel,[s*.344,4.09,-.85],[s*.344,4.65,.514],.038)
   cyl(gun,s*.344,4.09,-.85,.097,.12,0,H)
   rod(ash,[s*.344,3.58,.196],[s*.344,3.938,-.402],.044)
  }
  box(coal,0,4.66,.506,1.86,.078,.175)
  box(gold,0,4.707,.506,1.783,.022,.064)
 }
 function kite(){
  hull(paint,[[-4.94,1.24,1.611,.36],[-4.36,.871,2.249,1.058],[-3.054,.594,2.94,1.374],[-1.993,.538,3.052,1.538],[.97,.548,2.92,1.552],[2.43,1.19,2.62,.958],[3.78,1.721,2.42,.534]],.69)
  hull(ash,[[-4.824,1.094,1.34,.546],[-4.064,.659,1.204,1.045],[-2.735,.403,1.046,1.308],[1.39,.498,.964,1.32],[2.57,1.196,1.501,.719]],.526)
  hull(windowPane,[[-4.878,1.59,1.876,.749],[-4.194,1.64,2.603,1.261],[-3.197,1.79,3.056,1.477],[-2.619,1.811,3.106,1.475],[-2.461,2.655,2.973,1.31]],.667)
  for(let s of sides){
   rod(ash,[s*.743,1.707,-4.86],[s*1.238,2.431,-4.174],.053)
   rod(gun,[s*1.238,2.431,-4.174],[s*1.41,2.612,-2.65],.051)
   rod(gun,[s*1.437,1.756,-2.781],[s*1.106,3.058,-2.647],.068)
   hull(trim,[[-4.224,1.334,1.46,.221,s*.93],[-3.013,1.286,1.507,.34,s*1.156],[-1.932,1.295,1.497,.42,s*1.117],[1.749,1.249,1.483,.36,s*1.105]],.37)
   lampPair(s*.67,1.463,-4.545,s)
   // Rescue hatch with high contrast medical insignia
   box(ash,s*1.489,1.75,-1.313,.123,1.698,1.687)
   box(coat,s*1.553,1.771,-1.313,.116,1.573,1.572)
   rim(s*1.618,2.224,-1.313,1.29,.477,s)
   box(trim,s*1.614,1.484,-1.313,.041,.669,.235)
   box(trim,s*1.626,1.484,-1.313,.04,.238,.679)
   box(ash,s*1.638,1.64,-1.946,.071,.076,.201)
   box(steel,s*1.509,.938,-1.313,.525,.054,1.89)
   box(warm,s*1.783,.949,-1.313,.037,.035,1.485)
   sign('KITE 08','#f7e7d1','#23252a',s*1.554,1.625,.349,1.485,.403,H*s,0,'MEDICAL   AIRLIFT')
   // Hollow lift shroud, untied rotor, struts, distance lights
   const x=3.35*s,z=.484
   for(const [r,t,y,m] of [[1.347,.255,2.23,paint],[1.359,.209,2,trim],[1.34,.167,1.91,ash],[1.289,.154,2.396,coat],[1.165,.056,2.417,gun],[1.563,.046,2.361,trim],[1.094,.038,2.39,aqua]])hoop(m,x,y,z,r,t,H,0,base,56)
   for(let j=0;j<6;j++){
    const u=j*P/3,dx=Math.cos(u),dz=Math.sin(u)
    rod(gun,[x,2.41,z],[x+dx*1.148,2.407,z+dz*1.148],.027)
    rod(steel,[x,1.948,z],[x+dx*1.193,1.948,z+dz*1.193],.035)
   }
   const fan=spin('Lift fan '+s,x,2.19,z,'y',s*33,s*1.57)
   for(let j=0;j<12;j++){
    const a=j*P/6
    box(gun,Math.cos(a)*.596,0,-Math.sin(a)*.596,.936,.041,.173,.356,a,.024,fan)
    box(trim,Math.cos(a)*.99,.016,-Math.sin(a)*.99,.111,.051,.175,.356,a,.024,fan)
   }
   cyl(steel,x,2.212,z,.256,.571,0,0,base,.327)
   cyl(ash,x,2.503,z,.171,.124,0,0,base,.266)
   cyl(trim,x,2.588,z,.148,.05)
   cyl(s===1?hot:aqua,x+1.516*s,2.443,z,.043,.1)
   box(gun,s*1.754,2.212,z,.978,.231,1.188)
   for(let d of sides)rod(ash,[s*1.184,1.867,d*.819+.601],[x-s*.83,2.25,z+d*1.172],.091)
   vent(1.531*s,2.167,-.095,.575,.363,s)
   for(let j=0;j<6;j++)box(ash,.604*s,2.947,.029+.146*j,.663,.074,.079,0,0,-s*.216)
   box(ash,.57*s,3.045,-.377,.84,.156,.223,0,0,-s*.185)
   box(steel,.57*s,3.051,-.367,.741,.159,.178,0,0,-s*.185)
   sign('08','#1f2f32','#fff0ce',s*1.25,3.057,4.074,.588,.466,H*s)
   // Landing gear and tail
   rod(ash,[s*1.03,.204,-3.244],[s*1.03,.204,1.94],.092)
   rod(ash,[s*1.03,.204,-3.244],[s*1.03,.482,-3.93],.092)
   for(let a of [-2.676,1.273])rod(steel,[s*.73,1.083,a-.37],[s*1.03,.204,a],.081)
   hull(paint,[[1.39,1.666,2.178,.184,.859*s],[2.69,1.864,2.454,.296,1.048*s],[4.53,1.999,2.347,.158,1.055*s]],.51)
   hull(trim,[[2.44,2.08,2.436,.104,1.088*s],[4.02,2.047,3.694,.147,1.139*s],[4.591,2.048,3.694,.07,1.157*s]],.32)
   box(ash,s*1.143,3.714,4.213,.289,.092,.825)
   box(warning,s*1.159,3.769,4.52,.091,.061,.147)
   tail(s*.553,2.401,3.081,.52)
  }
  rod(ash,[0,1.704,-4.892],[0,2.641,-4.184],.048)
  rod(ash,[0,2.641,-4.184],[0,3.074,-3.166],.048)
  box(ash,0,1.948,3.787,.526,.234,.057)
  box(hot,0,1.984,3.825,.397,.054,.026)
  box(coat,0,2.196,4.206,3.115,.145,.733)
  box(trim,0,2.195,4.57,3.113,.114,.067)
  box(ash,0,3.114,-1.476,1.784,.084,.304)
  for(let s of sides)box(s>0?warning:aqua,s*.452,3.188,-1.476,.846,.085,.252)
  box(seal,0,.808,-4.146,.477,.298,.364)
  cyl(ice,0,.812,-4.356,.144,.083,H)
 }
 function ox(){
  hull(ash,[[-4.554,.736,1.34,1.32],[-4.302,.44,1.73,1.608],[3.96,.44,1.776,1.618],[4.439,.794,1.37,1.311]],.27)
  hull(paint,[[-4.352,1.42,1.927,1.356],[-3.883,1.425,2.359,1.681],[-3.015,1.488,3.244,1.696],[-1.431,1.424,3.269,1.702],[-1.211,1.334,2.97,1.535]],.196)
  box(ash,0,2.019,-4.169,3.156,.584,.242,.436)
  box(trim,0,2.084,-4.347,2.944,.385,.073,.436)
  for(let i=-6;i<=6;i++)box(coat,i*.205,2.103,-4.405,.116,.194,.049,.436)
  box(steel,0,1.857,-4.446,3.137,.055,.069)
  rod(ash,[-1.438,2.296,-4.166],[1.438,2.296,-4.166],.043)
  box(seal,0,2.745,-3.558,3.059,1.291,.078,.75)
  for(let s of sides){
   box(windowPane,s*.745,2.699,-3.654,1.396,1.128,.064,.75)
   rod(gun,[s*.052,2.367,-4.112],[s*.881,2.749,-3.736],.026)
   box(steel,1.505*s,2.691,-3.681,.052,1.325,.085,.75)
   rim(s*1.685,2.698,-2.196,1.244,.836,s)
   box(trim,s*1.706,2.084,-2.227,.042,.301,1.194)
   sign('OX  62','#171d22','#ffd077',s*1.734,2.084,-2.227,.914,.243,s*H)
   vent(s*1.72,2.058,-3.461,.855,.385,s)
   rod(ash,[1.578*s,2.437,-2.817],[1.917*s,2.713,-3.215],.04)
   box(gun,s*1.94,2.711,-3.196,.209,.431,.207)
   lampPair(1.123*s,1.721,-4.484,s)
   box(steel,s*1.141,1.033,-4.498,.256,.696,.233)
   for(let j=0;j<3;j++)box(coal,1.446*s,1.242,-4.474+j*.184,.358,.316,.119)
   cyl(ash,s*1.52,2.359,-1.061,.137,2.503)
   cyl(steel,s*1.52,3.578,-1.061,.16,.192)
   cyl(seal,s*1.52,3.676,-1.061,.124,.019)
   cyl(warning,s*1.374,3.385,-1.672,.088,.173)
   for(const [i,z] of [-2.746,1.002,3.038].entries()){
    const x=s*1.565
    const wheel=spin('All terrain wheel '+s+' '+i,x,.856,z,'x',-12.1)
    cyl(coal,0,0,0,.807,.681,0,H,wheel,.807,32)
    hoop(seal,s*.277,0,0,.686,.127,0,H,wheel)
    for(let j=0;j<22;j++){
     const a=2*P*j/22
     box(seal,0,Math.cos(a)*.819,Math.sin(a)*.819,.762,.076,.146,a,0,0,wheel)
    }
    cyl(gun,s*.346,0,0,.558,.126,0,H,wheel,.558,32)
    cyl(ash,s*.393,0,0,.443,.083,0,H,wheel)
    hoop(coat,s*.429,0,0,.535,.034,0,H,wheel)
    cyl(steel,s*.433,0,0,.237,.114,0,H,wheel)
    for(let j=0;j<8;j++)cyl(al,s*.448,.336*Math.cos(j*P/4),.336*Math.sin(j*P/4),.042,.059,0,H,wheel,.042,6)
    box(coat,x,1.796,z,.898,.096,1.608)
    for(let d of sides)box(ash,x,1.624,z+d*.877,.899,.103,.397,d*.886)
    box(warm,2.021*s,1.793,z,.021,.055,.294)
   }
   box(gun,s*1.619,1.186,-.903,.209,.7,1.34)
   vent(s*1.727,1.182,-.903,1.208,.454,s)
   box(steel,s*1.748,.782,-.903,.391,.154,1.408)
   for(let j=0;j<6;j++)box(ash,s*1.781,.885,-1.445+j*.205,.374,.062,.108)
   lampPair(1.065*s,1.081,4.394,s,false)
  }
  box(ash,0,3.298,-2.766,2.71,.102,.29)
  for(let i=-3;i<=3;i++)box(ice,i*.365,3.36,-2.837,.26,.086,.16)
  box(seal,0,1.514,-4.469,1.774,.664,.103)
  for(let j=0;j<6;j++)box(gun,0,1.247+.103*j,-4.539,1.675,.038,.07)
  sign('HAULAGE','#ef9e1f','#181c1f',0,.908,-4.566,1.296,.288,P)
  // Coupled, individually latched cargo shielding
  for(let i=0;i<2;i++){
   const z=.414+i*2.532
   box(ash,0,2.586,z,3.344,1.824,2.472)
   for(let j=0;j<6;j++)box(trim,0,3.525,z-.676+j*.275,3.146,.048,.109)
   box(gun,0,3.546,z,1.188,.09,1.111)
   for(let d of sides)box(steel,d*.42,3.61,z,.068,.064,.721)
   box(ash,0,3.598,z,.641,.035,.717)
   box(paint,0,2.651,z,3.445,1.469,2.26)
   for(const s of sides){
    for(let j of sides){
     box(steel,s*1.731,2.672,z+j*.938,.137,1.594,.115)
     box(steel,0,3.521,z+j*.938,3.53,.14,.115)
     box(gun,s*1.778,2.232,z+j*.938,.166,.339,.212)
     box(warm,s*1.869,2.202,z+j*.938,.014,.085,.109)
    }
    for(let j=0;j<10;j++)box(coat,s*1.754,2.696,z-.741+j*.165,.104,1.22,.093)
    box(ash,s*1.811,2.699,z,.053,.556,1.473)
    sign('HOLD 0'+(i+1),'#16232b','#ffdc89',s*1.843,2.699,z,1.459,.487,H*s,0,'PORT    FREIGHT')
   }
  }
  for(let s of sides){
   box(trim,s*.826,2.623,4.195,1.52,1.594,.092)
   box(coat,s*.826,2.627,4.247,1.417,1.474,.077)
   rod(steel,[s*.29,1.924,4.32],[s*.29,3.322,4.32],.062)
   for(let j=0;j<4;j++)box(ash,s*1.51,2.147+j*.328,4.31,.264,.127,.115)
   box(gun,s*.802,2.559,4.293,.626,.202,.13)
  }
 }
 function lucent(){
  const girth=[[-10.14,.084],[-9.997,.227],[-9.59,.391],[-8.81,.576],[-7.616,.743],[-6.12,.87],[-4.288,.955],[-2.49,.993],[-.43,1],[1.73,.961],[3.74,.877],[5.577,.744],[7.16,.579],[8.39,.409],[9.56,.209],[10.04,.093]]
  const stations=girth.map(([z,r])=>[z,4.602-r*2.588,4.602+r*2.588,r*3.073])
  hull(paint,stations,.984,44)
  // gold-tipped bow, mooring collar and articulated air screws
  hull(gold,[[-10.224,4.52,4.68,.098],[-10.034,3.959,5.24,.762],[-9.732,3.674,5.535,1.134]],.998,32)
  hull(ash,[[9.446,3.975,5.229,.746],[10.102,4.38,4.824,.266]],1,32)
  cyl(motor,0,4.602,10.116,.178,.124,H)
  const place=([z,r],a)=>[Math.cos(a)*(3.078*r+.012),4.602+Math.sin(a)*(2.592*r+.012),z]
  for(let j=0;j<18;j++){
   const a=j*P/9
   for(let i=0;i<girth.length-1;i++){
    const mat=j%9===0?gold:gun
    rod(mat,place(girth[i],a),place(girth[i+1],a),j%9===0?.038:.012)
   }
  }
  for(let idx of [3,6,10,13]){
   for(let j=0;j<44;j++){
    const a=j*P/22
    rod(idx===3||idx===13?gold:gun,place(girth[idx],a),place(girth[idx],a+P/22),.018)
   }
  }
  hull(ash,[[-7.888,1.715,2.237,.299],[-6.67,.879,2.667,1.109],[-4.643,.55,2.37,1.409],[2.708,.594,2.424,1.443],[4.934,.998,2.796,1.035],[5.884,1.687,2.196,.427]],.456)
  hull(cream,[[-7.826,1.908,2.226,.492],[-6.606,1.241,2.608,1.203],[-4.621,1.118,2.297,1.487],[2.727,1.119,2.333,1.487],[4.91,1.419,2.741,1.143],[5.897,1.877,2.163,.548]],.343)
  hull(windowPane,[[-7.934,2.068,2.35,.399],[-6.704,1.681,2.768,1.304],[-5.159,1.449,2.389,1.497]],.363)
  hull(trim,[[4.814,5.436,6.306,.121],[8.761,5.084,7.693,.078],[9.574,4.974,7.614,.059]],.49)
  hull(coat,[[5.491,5.693,6.088,.144],[8.85,5.144,7.478,.116],[9.428,4.987,7.443,.099]],.418)
  box(warning,0,7.693,9.197,.124,.081,.257)
  for(let s of sides){
   hull(trim,[[4.929,4.367,4.685,.519,1.737*s],[8.325,4.362,4.786,1.717,2.425*s],[9.316,4.447,4.692,1.51,2.636*s]],.47)
   hull(coat,[[5.6,4.431,4.72,.591,1.731*s],[8.408,4.446,4.841,1.628,2.325*s],[9.263,4.52,4.791,1.427,2.544*s]],.415)
   box(s>0?hot:aqua,s*4.103,4.647,8.797,.125,.092,.286)
   for(let j=0;j<10;j++){
    const z=-4.599+j*.759
    rim(s*1.461,1.692,z,.682,.721,s)
    box(warm,s*1.522,1.974,z,.025,.041,.48)
    box(gold,s*1.514,1.647,z-.335,.041,.763,.031)
   }
   box(gold,1.452*s,1.259,-1.049,.127,.073,7.603)
   box(warm,1.521*s,1.251,-1.049,.018,.027,7.592)
   box(gold,1.467*s,2.089,-.976,.094,.048,7.84)
   box(gold,s*1.452,1.201,-1,.08,.041,5.21)
   for(let w=0;w<4;w++)rod(gold,[s*.978,2.242,-5.412+w*3.103],[s*1.439,2.784,-5.412+w*3.103],.051)
   // Deco stripe and signature below the waterline of the envelope
   for(let i=1;i<girth.length-2;i++){
    const a=s>0?-.192:P+.192
    rod(gold,place(girth[i],a),place(girth[i+1],a),.057)
    rod(warm,place(girth[i],a-.043*s),place(girth[i+1],a-.043*s),.024)
   }
   box(gold,s*3.046,4.845,-.974,.094,1.018,4.348)
   sign('L U C E N T','#1e1937','#ffe1a0',3.099*s,4.848,-.974,4.278,.943,H*s,0,'S K Y   C L U B      •      06')
   for(let z of [-4.047,3.45]){
    const x=s*2.402
    rod(al,[1.093*s,1.134,z-.524],[2.671*s,3.708,z+.212],.061)
    rod(gold,[1.216*s,1.322,z+.746],[2.748*s,3.805,z+.112],.067)
    cyl(coat,x,1.759,z,.455,1.869,H,0,base,.319)
    cyl(gold,x,1.759,z+.736,.484,.177,H)
    for(let a of [-1,1])hoop(gold,x,1.759,z+a*.537,.4+.036*a,.029)
    for(let j=-2;j<=2;j++)rod(steel,[x-.029,2.126,z+j*.163],[x+s*.361,1.857,z+j*.163],.023)
    cyl(ash,x,1.759,z-.965,.289,.179,H)
    cyl(ice,x,1.759,z-1.069,.098,.053,H)
    hoop(gold,x,1.759,z+1.143,.904,.049)
    hoop(gun,x,1.759,z+1.022,.905,.064)
    const prop=spin('Port screw '+s+' '+z,x,1.759,z+1.115,'z',s*26,s*.842)
    for(let j=0;j<5;j++){
     const a=j*2*P/5
     box(steel,Math.cos(a)*.456,Math.sin(a)*.456,0,.758,.132,.052,.32,0,a,prop)
     box(cream,Math.cos(a)*.749,Math.sin(a)*.749,0,.142,.149,.068,.32,0,a,prop)
    }
    cyl(gold,x,1.759,z+1.148,.101,.509,H,0,base,.223)
    for(let a of [0,H,P,3*H])rod(steel,[x,1.759,z+.671],[x+Math.cos(a)*.887,1.759+Math.sin(a)*.887,z+1.019],.031)
    rod(al,[1.116*s,1.002,z],[.962*s,.106,z+.317],.094)
    box(gun,.962*s,.097,z+.317,.553,.194,1.266)
   }
   rod(gold,[s*.694,2.506,-7.628],[s*.874,1.54,-7.184],.036)
   lampPair(.644*s,1.435,-7.153,s)
  }
  box(ash,0,.615,-1.553,1.218,.337,2.827)
  box(gold,0,.444,-1.553,1.104,.076,2.732)
  box(warm,0,.405,-1.553,.971,.048,2.561)
 }
 function daybreak(){
  // Blunt heat shield and the pressurised upper body
  hull(coal,[[-7.344,1.567,1.887,.267],[-7.002,1.17,1.973,.923],[-5.891,.883,2.023,1.445],[-3.871,.694,1.718,1.85],[4.846,.638,1.632,2.089],[6.271,1.086,1.907,1.84]],.484)
  hull(paint,[[-7.274,1.708,1.918,.293],[-6.936,1.371,2.167,.984],[-5.618,1.295,2.606,1.474],[-3.722,1.215,3.526,1.83],[-2.647,1.214,3.722,1.91],[3.935,1.268,3.522,1.981],[5.672,1.479,3.314,1.987],[6.392,1.481,3.234,1.825]],.612)
  hull(ash,[[-7.404,1.592,1.902,.298],[-7.059,1.216,2.158,.954],[-6.704,1.181,2.216,1.098]],.573)
  hull(windowPane,[[-5.859,2.296,2.592,1.026],[-4.414,2.323,3.42,1.554],[-3.487,2.348,3.666,1.667],[-2.966,2.684,3.684,1.597]],.455)
  hull(ash,[[-.641,3.394,3.716,.154],[4.523,3.183,5.883,.106],[6.659,3.106,5.886,.07]],.33)
  hull(trim,[[.164,3.393,3.747,.173],[4.61,3.327,5.697,.167],[6.328,3.244,5.697,.116]],.345)
  hull(coat,[[1.19,3.32,3.704,.189],[4.802,3.376,5.453,.183],[6.096,3.313,5.465,.142]],.33)
  box(warning,0,5.918,5.978,.13,.068,.353)
  for(let s of sides){
   // Cranked delta wing, leading edges and tail fins
   const a=[[-4.376,1.382,1.773,.533,1.34],[-2.282,1.077,1.97,.927,1.777],[3.501,.936,1.778,2.436,3.262],[5.72,1.078,1.583,2.342,3.431],[6.311,1.186,1.426,1.533,3.1]]
   hull(ash,a.map(([z,l,h,r,x])=>[z,l,h,r,x*s]),.64)
   hull(paint,a.map(([z,l,h,r,x])=>[z+.021,l+.185,h+.044,r*.909,x*s]),.634)
   hull(trim,[[-1.14,1.561,1.903,.102,2.458*s],[3.891,1.366,1.763,.324,4.88*s],[5.736,1.376,1.504,.317,4.918*s]],.327)
   hull(ash,[[2.784,1.29,1.64,.187,5.16*s],[4.895,1.219,2.754,.11,5.754*s],[5.835,1.201,2.776,.111,5.86*s]],.352)
   hull(trim,[[3.465,1.333,1.667,.196,5.347*s],[5.016,1.399,2.61,.136,5.799*s],[5.695,1.378,2.609,.123,5.835*s]],.451)
   box(s>0?hot:aqua,5.83*s,2.78,5.513,.131,.068,.455)
   hull(gun,[[.39,1.697,2.076,.357,1.836*s],[3.696,1.125,2.875,.817,2.168*s],[6.51,1.343,2.595,.678,2.351*s]],.753)
   hull(coat,[[.646,1.796,2.274,.269,1.917*s],[3.691,1.545,2.984,.742,2.208*s],[5.827,1.568,2.751,.601,2.356*s]],.668)
   tail(2.369*s,1.937,6.276,.656)
   tail(s*.914,2.224,6.486,.878)
   sign('DAYBREAK','#15232c','#fffcdf',s*2.041,2.396,-.548,3.101,.62,H*s,0,'O R B I T A L    R E S C U E')
   box(ash,s*1.905,2.384,-.545,.254,.686,3.121)
   box(trim,s*1.992,1.996,-.545,.117,.093,3.164)
   for(let j=0;j<3;j++){
    const z=1.264+j*.664
    hoop(ash,1.26*s,3.489,z,.202,.046,H,0.0)
    cyl(windowPane,1.26*s,3.491,z,.176,.052,0,-.314*s)
   }
   // Orbital observation hatch, thermal panel dividers and control flaps
   sign('09','#151d26','#f8ecce',s*.204,4.476,4.927,1.289,.81,H*s)
   for(let j=0;j<2;j++){
    box(ash,s*(3.277+j*.971),1.585,4.94,.935,.055,1.072,.105,0,-.053*s)
    box(trim,s*(3.277+j*.971),1.644,4.929,.825,.043,.972,.105,0,-.053*s)
   }
   box(coal,s*2.282,2.849,4.846,.492,.139,1.544,.112)
   for(let j=0;j<6;j++)box(steel,s*2.282,2.981-j*.022,4.332+j*.196,.457,.031,.106,.112)
   for(let j=0;j<3;j++)cyl(steel,1.602*s,2.001,-4.566+.196*j,.051,.098,0,H)
   box(ash,s*1.294,3.435,1.93,.583,.084,2.212,0,0,-s*.32)
   rod(al,[s*1.453,3.409,.864],[s*1.453,3.34,3.12],.042)
   rod(gun,[1.038*s,2.411,-5.824],[1.52*s,2.984,-4.31],.064)
   rod(ash,[1.52*s,2.984,-4.31],[1.489*s,3.245,-3.39],.057)
   rod(ash,[1.652*s,2.561,-3.469],[1.019*s,3.549,-3.384],.096)
   box(warm,s*1.448,2.106,-5.37,.12,.087,.418,0,-s*.322)
   const x=s*1.968
   rod(steel,[x,.359,3.172],[x,1.362,2.669],.118)
   rod(gun,[x,.348,3.172],[x,1.078,4.25],.087)
   const axle=spin('Main gear '+s,x,.357,3.172,'x',-19.5)
   for(let d of sides){
    cyl(seal,d*.18,0,0,.357,.218,0,H,axle)
    cyl(steel,d*.291,0,0,.182,.053,0,H,axle)
    for(let j=0;j<3;j++)box(ash,d*.322,0,0,.032,.034,.344,j*P/3,0,0,axle)
   }
  }
  const steer=spin('Nose gear',0,.291,-4.26,'x',-24)
  for(let d of sides){
   cyl(coal,.141*d,0,0,.291,.189,0,H,steer)
   cyl(steel,.246*d,0,0,.169,.046,0,H,steer)
   for(let j=0;j<3;j++)box(ash,d*.272,0,0,.034,.034,.306,j*P/3,0,0,steer)
  }
  rod(ash,[0,2.563,-5.901],[0,3.439,-4.423],.072)
  rod(steel,[0,.291,-4.26],[0,1.346,-4.861],.083)
  box(ash,0,.843,-4.606,.54,.262,.231)
  box(ice,0,.882,-4.731,.28,.058,.036)
  box(coat,0,3.789,-2.379,1.351,.124,.96)
  rod(ash,[0,3.79,-2.031],[0,3.766,-.209],.036)
  cyl(warning,0,3.892,-2.465,.078,.113)
 }
 ;[minnow,claret,kite,ox,lucent,daybreak][index]()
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
 base.position.set(-center.x,index===0?0:-bounds.min.y,-center.z)
 function step(t,speed=0){for(const f of actions)f(t,Math.max(0,Math.min(1,speed)))}
 function dispose(){root.removeFromParent();for(const o of owned)o.dispose();owned.clear();actions.length=0}
 root.userData={name:names[index],unit:'m',forward:'-Z',type:['Hydrofoil','Monorail','Medical VTOL','Freight rover','Sky yacht','Orbital shuttle'][index]}
 step(0,0)
 return {root,step,dispose,length:size.z,width:size.x,height:size.y}
}
