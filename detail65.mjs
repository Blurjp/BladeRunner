import * as T from 'three'

// Rook Motors bolt-on hardware for the three Vale coupés. Attach directly
// below the interceptor root to inherit its small body-envelope correction.
// Metres, +X forward. The two lifting decks share the existing hinge line.
const {PI,abs,sin,cos,max,min}=Math,H=PI*.5,tau=PI*2
const sides=[-1,1],Vector=T.Vector3
const line=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const sat=x=>min(1,max(0,x))
function smooth(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
const black=0x0e131a,seal=0x151f2a,coal=0x242e37,graphite=0x38434c,steel=0x748796,
 alloy=0xb4c1c3,brass=0xcf9156,white=0xf3e9cf,ivory=0xd6e3dc,ochre=0xffae39,
 red=0xff2b15,ice=0x74daff,bronze=0xbd8e56,cinder=0xdb3619,blue=0x243852
const glyph={
 A:[14,17,17,31,17,17,17],C:[15,16,16,16,16,16,15],E:[31,16,16,30,16,16,31],
 G:[15,16,16,23,17,17,14],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
 R:[30,17,17,30,20,18,17],T:[31,4,4,4,4,4,4],V:[17,17,17,17,10,10,4],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 4:[2,6,10,18,31,2,2],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
 '/':[1,1,2,4,8,16,16]
}
export function makeKit65(variant=0){
 if(!Number.isInteger(variant)||variant<0||variant>2)throw new RangeError('Kit requires a Vale chassis')
 const city=variant===0,patrol=variant===1,rally=variant===2
 const enamel=patrol?ivory:rally?cinder:0x88aebe
 const edge=patrol?blue:rally?brass:bronze
 const resources=new Set(),groups=new Map(),segments=[]
 const own=x=>{resources.add(x);return x}
 function group(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z)
  p?.add(g);return g
 }
 const root=group(null,['Rook / Meridian touring','Rook / Patrol pursuit','Rook / Cinder 27'][variant])
 const servo=group(root,'Rook deck',-2.366,.918,0)
 const mat=(name,roughness,metalness)=>{
  const m=own(new T.MeshStandardMaterial({roughness,metalness,vertexColors:true,side:T.DoubleSide}))
  m.name=name;return m
 }
 const glow=name=>{
  const m=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}))
  m.name=name;return m
 }
 const bright=mat('Nickel and anodized trim',.266,.66),ceramic=mat('Ceramic lacquer',.23,.32)
 const weave=mat('Carbon twill',.435,.28),markers=glow('Markers'),stop=glow('High stop'),matrix=glow('Telemetry')
 const texels=new Uint8Array(32*32*4)
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const bias=(((x>>2)+(y>>2))%4<2),w=bias?x:y
  const q=(bias?197:151)+22*sin((w+.5)*H)
  texels.set([q,q,q,255],(x+y*32)*4)
 }
 const fibre=own(new T.DataTexture(texels,32,32))
 fibre.wrapS=fibre.wrapT=T.RepeatWrapping
 fibre.generateMipmaps=true;fibre.magFilter=T.LinearFilter;fibre.minFilter=T.LinearMipmapLinearFilter
 fibre.needsUpdate=true;weave.map=fibre
 const tmp=new T.Object3D(),v=new Vector(),tint=new T.Color(),cube=new T.BoxGeometry()
 function bucket(p,m){
  const key=p.id+'/'+m.id
  if(!groups.has(key))groups.set(key,{p,m,xyz:[],rgb:[],tri:[],uv:[]})
  return groups.get(key)
 }
 function vertex(b,c,x,y,z,gain=1){
  b.xyz.push(x,y,z)
  tint.setHex(c)
  b.rgb.push(tint.r*gain,tint.g*gain,tint.b*gain)
  if(b.m===weave)b.uv.push((z+x*.8)/.113,(x+.86*y)/.109)
 }
 function copy(p,m,c,g,M,gain=1){
  const b=bucket(p,m),off=b.xyz.length/3
  const attr=g.attributes.position
  for(let i=0;i<attr.count;i++){
   v.fromBufferAttribute(attr,i)
   if(M)v.applyMatrix4(M)
   vertex(b,c,v.x,v.y,v.z,gain)
  }
  for(const ix of g.index.array)b.tri.push(ix+off)
 }
 function box(p,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,gain=1){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  copy(p,m,c,cube,tmp.matrix,gain)
 }
 function wire(p,m,c,points,r,n=points.length-1,k=6){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new Vector(...a))),n,r,k)
  copy(p,m,c,g);g.dispose()
 }
 function face(p,m,c,pts,gain=1){
  const b=bucket(p,m),off=b.xyz.length/3
  for(const a of pts)vertex(b,c,...a,gain)
  for(let i=2;i<pts.length;i++)b.tri.push(off,off+i-1,off+i)
 }
 function plate(p,m,c,z,d,profile){
  const a=profile.map(([x,y])=>[x,y,z-d*.5]),b=a.map(([x,y])=>[x,y,z+d*.5])
  const tris=T.ShapeUtils.triangulateShape(profile.map(([x,y])=>new T.Vector2(x,y)),[])
  for(const tri of tris)for(const path of [a,b])face(p,m,c,tri.map(i=>path[i]))
  for(let i=0;i<a.length;i++){
   const j=(i+1)%a.length
   face(p,m,c,[a[i],a[j],b[j],b[i]],.75)
  }
 }
 // Revolve a section about X, with the opening facing aft.
 function ring(p,m,c,x,y,z,path,n=24){
  const b=bucket(p,m),off=b.xyz.length/3
  for(let j=0;j<path.length;j++)for(let i=0;i<=n;i++){
   const a=tau*i/n,[u,r,k=1]=path[j]
   vertex(b,c,x+u,y+r*sin(a),z+r*cos(a),k)
   if(i&&j){
    const k=off+j*(n+1)+i
    b.tri.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
  }
 }
 // Raised matrix lettering, in solid horizontal strokes.
 function mark(p,m,c,word,x,y,z,unit,side=0){
  let center=(1-word.length)*3.28*unit
  for(const ch of word){
   const rows=glyph[ch]
   if(rows)for(let j=0;j<7;j++)for(let i=0;i<5;){
    if(!(rows[j]&(16>>i))){i++;continue}
    const start=i
    while(i<5&&(rows[j]&(16>>i)))i++
    const along=center+unit*(start+i-5)*.5,w=unit*(i-start),Y=y+unit*(3-j)
    if(side)box(p,m,c,x+side*along,Y,z,w,unit,.002)
    else box(p,m,c,x,Y,z+along,.002,unit,w)
   }
   center+=6.56*unit
  }
 }
 function segment(mode,side,ordinal,c,...args){
  const b=bucket(servo,matrix),first=b.rgb.length/3
  box(servo,matrix,c,...args)
  segments.push({mode,side,ordinal,first,last:b.rgb.length/3,c:new T.Color(c)})
 }
 const height=city?.052:patrol?.174:.359
 const span=city?.849:patrol?.974:1.006
 const trailing=city?-.221:patrol?-.237:-.248
 const chord=city?.119:patrol?.24:.314
 const thickness=city?.027:patrol?.053:.041
 function station(z,u,f=0){
  const tip=smooth(.61,span,abs(z))
  return [trailing+chord*u+tip*(.048-.028*u),
   height+(.5-u)*(rally?.054:.021)+tip*(rally?.019:.012)+f*thickness,z]
 }
 // Sweep the wing, then close its leading nose and narrow return. A
 // patrol unit carries a stationary light bridge above the lower lip.
 const foil=[[0,-.44],[0,.47],[.23,.69],[.67,.72],[.921,.53],[1,.11],[.983,-.29],[.68,-.49],[.28,-.53],[0,-.44]]
 for(let j=1;j<foil.length;j++){
  for(let i=0;i<32;i++){
   const a=span*(i/16-1),b=span*((i+1)/16-1)
   face(servo,weave,j===1?black:graphite,[station(a,...foil[j-1]),station(b,...foil[j-1]),station(b,...foil[j]),station(a,...foil[j])])
  }
 }
 const lightY=height+(rally?.027:.0105)
 for(const s of sides){
  face(servo,bright,edge,foil.slice(0,-1).map(f=>station(s*span,...f)))
  const crest=line(26,t=>station(t*span*s,.047,.61))
  wire(servo,bright,city?bronze:alloy,crest,.0048)
  // Contrasting painted protection on the outer 14 centimetres.
  for(let j=0;j<3;j++){
   const z0=(span-.151+j*.035)*s,z1=z0+.021*s
   face(servo,ceramic,j===1?edge:enamel,[station(z0,.077,.81),station(z0,.91,.81),station(z1,.91,.81),station(z1,.077,.81)])
  }
  if(rally){
   // Bolt the upper plane to the original split-wing end plates.
   const outside=s*.989
   plate(servo,weave,graphite,outside,.026,[[-.268,.179],[-.255,.403],[-.164,.424],[.092,.37],[.115,.309],[.069,.195],[-.119,.159]])
   plate(servo,ceramic,enamel,s*1.005,.011,[[-.259,.189],[-.254,.389],[-.162,.411],[.081,.359],[.094,.324],[-.142,.359],[-.164,.194]])
   plate(servo,weave,black,s*1.014,.009,[[-.238,.228],[-.217,.35],[-.004,.332],[.043,.26],[-.057,.204]])
   mark(servo,ceramic,white,'27',-.106,.281,1.022*s,.0132,s)
   for(const dx of [-.134,.019]){
    box(servo,bright,steel,dx,.25,s*.965,.034,.057,.041)
    box(servo,bright,alloy,dx,.206,s*.965,.031,.013,.046)
   }
   box(servo,markers,ochre,-.263,.329,outside,.011,.091,.011)
   for(const x of [-.216,.024])for(const y of [.205,.37])
    box(servo,bright,alloy,x,y,s*1.012,.013,.013,.007)
  }else if(patrol){
   plate(servo,ceramic,blue,s*.972,.033,[[-.251,.114],[-.226,.231],[.061,.194],[.082,.083],[-.158,.078]])
   plate(servo,ceramic,enamel,s*.991,.012,[[-.232,.119],[-.214,.212],[.048,.188],[.064,.112]])
   mark(servo,ceramic,blue,'041',-.088,.157,1.001*s,.0094,s)
   plate(servo,weave,graphite,s*.597,.051,[[-.163,.014],[-.116,.166],[.011,.146],[.127,.008]])
   box(servo,bright,steel,-.004,.019,s*.597,.231,.023,.104,0,0,-.081)
   wire(servo,bright,alloy,[[.055,.025,s*.621],[-.041,.143,s*.621]],.012)
   wire(servo,bright,graphite,[[-.121,.021,s*.57],[-.053,.154,s*.57]],.018)
   for(let j=0;j<7;j++){
    const z=s*(.656+.039*j),[x,y]=station(z,0,0)
    segment('escort',s,j,s>0?0x32b6ff:red,x-.006,y,z,.012,.03,.03)
   }
  }else{
   for(const z of [.268,.635]){
    box(servo,bright,steel,-.154,.035,s*z,.053,.044,.034,0,0,-.19)
    box(servo,bright,bronze,-.189,.047,s*z,.059,.016,.042,0,0,-.19)
   }
   plate(servo,ceramic,enamel,s*.851,.023,[[-.188,.037],[-.177,.093],[.032,.077],[.061,.026],[-.114,.015]])
  }
  for(let j=0;j<10;j++){
   const z=s*(.166+.044*j)
   segment('bank',s,j,ochre,trailing-.004,lightY,z,.009,city?.012:.021,.035)
  }
  for(let j=0;j<(city?2:rally?5:1);j++){
   const z=(.673+.054*j)*s,[x,y]=station(z,0)
   if(!patrol)box(servo,stop,red,x-.006,y,z,.011,city?.013:.018,.046)
  }
 }
 box(servo,bright,steel,trailing-.003,lightY,0,.009,city?.031:.048,.277)
 box(servo,weave,black,trailing-.009,lightY,0,.008,city?.028:.043,.268)
 mark(servo,markers,patrol?ice:rally?ochre:white,patrol?'041':rally?'ROOK 27':'GT',trailing-.014,lightY,0,city?.0035:.0049)
 // Telescopic stays track the same hinge angles as the lower foil.
 // The spring and heat sleeve stay fixed to the lower cylinder.
 const stays=[]
 if(rally)for(const s of sides){
  const anchor=new Vector(-2.209,.946,s*.765),socket=new Vector(-.038,.211,s*.742)
  const post=group(root,'Gas stay '+s,...anchor.toArray())
  const rod=group(post,'Chrome piston')
  box(root,bright,graphite,-2.219,.944,s*.765,.167,.027,.103,0,0,.106)
  box(root,bright,alloy,-2.214,.961,s*.765,.084,.021,.054)
  box(servo,bright,steel,-.038,.209,s*.742,.092,.027,.048)
  wire(post,bright,coal,[[0,0,0],[0,.154,0]],.022,1,12)
  wire(rod,bright,alloy,[[0,0,0],[0,1,0]],.011,1,10)
  for(const y of [.028,.141])wire(post,bright,steel,[[0,y,0],[0,y+.013,0]],.034,1,12)
  wire(post,bright,ochre,line(64,t=>[.029*cos(12*PI*t),.042+.097*t,.029*sin(12*PI*t)]),.005,64,5)
  stays.push({post,rod,anchor,socket})
 }
 const fans=[]
 for(const s of sides){
  // Reversible fan cassettes over the battery cooler, inside the
  // existing intake. Meridian retains the factory horizontal louvres.
  if(!city){
   const x=-2.693,y=.358,z=s*.51
   const fan=group(root,'Heat scavenger '+s,x-.006,y,z)
   fans.push({fan,s})
   ring(root,weave,black,x,y,z,[[.003,0],[.003,.111],[.028,.128]],32)
   ring(root,bright,patrol?steel:brass,x,y,z,[[.011,.116],[-.012,.112],[-.014,.098],[.009,.096]],32)
   ring(fan,bright,alloy,0,0,0,[[.001,0],[-.012,.024],[-.003,.031],[.002,.024]],18)
   for(let j=0;j<8;j++){
    const a=tau*j/8
    const polar=(q,r,u)=>[u,r*sin(a+s*q),r*cos(a+s*q)]
    face(fan,bright,steel,[polar(0,.022,-.003),polar(.22,.061,-.005),polar(.27,.091,-.003),polar(.65,.092,.001),polar(.57,.062,.001),polar(.36,.023,-.001)])
    const at=(r)=>[x-.015,y+r*sin(a),z+r*cos(a)]
    if(j%2===1)wire(root,weave,graphite,[at(.026),at(.106)],.006)
   }
   ring(root,bright,alloy,x-.014,y,z,[[.002,.014],[0,.027],[.004,.031]],14)
   ring(root,markers,patrol?ice:ochre,x-.011,y,z,[[0,.104],[0,.108]],36)
   ring(root,bright,black,x-.015,y,z,[[0,0],[0,.015]],12)
   for(let i=0;i<4;i++){
    const a=(i+.5)*H
    ring(root,bright,alloy,x-.014,y+.114*sin(a),z+.114*cos(a),[[0,0],[0,.006],[.008,.006]],7)
   }
   // Ceramic corner vanes over the original mesh.
   for(let k=0;k<4;k++){
    const p=.669+k*.052,offset=.423*max(0,p-.68)**1.23
    const curve=line(6,t=>[-2.694+offset+.007*t,.298+.161*t,s*(p+.039*t)])
    wire(root,bright,k===0?edge:steel,curve,.008)
   }
   const sill=line(23,t=>[-2.702+.121*t*t,.203-.021*t,s*(.334+.541*t)])
   wire(root,bright,graphite,sill,.021)
   wire(root,bright,enamel,sill.map(([X,Y,Z])=>[X,Y+.022,Z]),.007)
   for(let j=0;j<3;j++){
    const z=s*(.199+j*.119)
    plate(root,weave,graphite,z,.013,[[-2.689,.102],[-2.62,.077],[-2.285,.088],[-2.256,.141],[-2.689,.232]])
    wire(root,bright,edge,[[-2.69,.222,z],[-2.694,.111,z],[-2.627,.084,z]],.006,4)
   }
  }
  if(patrol){
   // Brushed protective frame and radio antenna base. Retain clear
   // sight lines to the registration plate and original brake matrix.
   wire(root,bright,graphite,[[-2.665,.215,s*.329],[-2.69,.282,s*.336],[-2.692,.456,s*.355],[-2.666,.531,s*.399]],.022,10,9)
   wire(root,bright,alloy,[[-2.692,.276,s*.332],[-2.692,.202,s*.287],[-2.69,.191,s*.028]],.019,8,9)
   wire(root,bright,steel,[[-1.857,1.012,s*.722],[-1.942,1.227,s*.752],[-2.106,1.496,s*.793]],.0051,8)
   wire(root,bright,coal,[[-1.853,.968,s*.724],[-1.871,1.061,s*.733]],.024)
   box(root,markers,ice,-2.102,1.493,s*.793,.009,.019,.009)
  }else if(city){
   const low=line(22,t=>[-2.698+.092*t**3,.225+.018*t,s*(.375+.467*t)])
   wire(root,bright,bronze,low,.008)
   wire(root,bright,alloy,low.map(([x,y,z])=>[x+.008,y+.245,z]),.006)
   for(let j=0;j<3;j++)box(root,markers,white,-2.689,.379+j*.028,s*.43,.006,.005,.051)
  }
  // Fitted shoulder panel, outside the glass. Bolt holes are rebated
  // into a tapered surround. Its forward edge picks up the C pillar.
  const shoulder=(u,v)=>{
   const x=-2.37+.621*u,a=.621+.047*u+v*(.263-.076*u)
   const y=.927+.067*u-.035*(u-.61)**2+.027*v
   return [x,y,s*a]
  }
  for(let i=0;i<12;i++){
   const u=i/12,v=(i+1)/12
   face(root,weave,graphite,[shoulder(u,0),shoulder(v,0),shoulder(v,1),shoulder(u,1)])
  }
  for(const k of [0,1])wire(root,bright,k===0?edge:steel,line(16,t=>shoulder(t,k)),city?.005:.009)
  for(let j=0;j<(city?3:7);j++){
   const a=.09+j*.113,b=shoulder(a,.5)
   box(root,bright,j===0?edge:graphite,b[0],b[1]+.014,b[2],.049,.016,.208-.08*a,0,.12*s,.28)
   box(root,weave,black,b[0]-.019,b[1]+.008,b[2],.023,.015,.197-.08*a,0,.12*s,.15)
  }
  if(!city){
   // Competition sash tapering around the rear wheel shoulder.
   const curve=(t,k)=>[-2.338+.689*t,.812+.093*t+k*.036,s*(1.01+.033*t+.012*sin(PI*t))]
   for(let i=0;i<14;i++){
    const a=i/14,b=(i+1)/14
    face(root,ceramic,patrol?ivory:coal,[curve(a,0),curve(a,1),curve(b,1),curve(b,0)])
   }
   wire(root,bright,patrol?steel:bronze,line(13,t=>curve(t,1)),.004)
   for(let j=0;j<3;j++){
    const u=.029+j*.067
    face(root,ceramic,rally?white:blue,[curve(u,-.22),curve(u+.031,1.19),curve(u+.066,1.19),curve(u+.035,-.22)])
   }
  }
 }
 if(rally){
  // A visible folding recovery eye on a separate lower crossmember.
  ring(root,bright,steel,-2.682,.244,-.296,[[.026,.034],[-.017,.028],[-.015,0]],12)
  wire(root,ceramic,ochre,line(24,t=>[-2.704,.218+.041*sin(t*tau),-.293+.038*cos(t*tau)]),.009,24,7)
  const rack=group(root,'Rook / data logger',-1.105,1.219,.013)
  box(rack,weave,coal,0,0,0,.163,.041,.821,0,0,.36)
  for(const s of sides)for(let j=0;j<7;j++)
   box(rack,stop,red,-.077,-.022,s*(.037+.049*j),.021,.022,.041,0,0,.36)
 }
 if(patrol){
  const guard=group(root,'Pursuit lamp guards',-.303,1.507,0)
  for(const s of sides){
   wire(guard,bright,steel,[[.104,-.046,s*.639],[-.023,.062,s*.678],[-.143,.056,s*.661],[-.14,-.042,s*.635]],.011,12)
   wire(guard,bright,alloy,[[.092,.065,s*.633],[-.124,.065,s*.633]],.013)
   box(guard,bright,graphite,-.033,.057,s*.308,.162,.009,.591)
  }
 }
 cube.dispose()
 let leds
 for(const batch of groups.values()){
  const {p,m,xyz,tri,rgb,uv}=batch
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere()
  if(m===matrix){leds=g.attributes.color;leds.setUsage(T.DynamicDrawUsage)}
  const mesh=new T.Mesh(g,m);mesh.name=p.name+' / '+m.name
  mesh.receiveShadow=mesh.castShadow=!m.isMeshBasicMaterial
  p.add(mesh)
 }
 groups.clear()
 let removed=false,clock=0
 const up=new Vector(0,1,0),axis=new Vector()
 function update(dt=0,speed=0,steer=0,brake=0,t){
  if(removed)return
  dt=Number.isFinite(dt)?max(0,dt):0
  speed=Number.isFinite(speed)?abs(speed):0
  brake=sat(Number(brake)||0)
  clock=Number.isFinite(t)?t:clock+dt
  const lift=smooth(13,34,speed)
  servo.position.y=.918+(city?.078:rally?.019:0)*lift
  servo.rotation.z=patrol?0:(rally?-.143:-.08)*brake*lift
  servo.updateMatrix()
  for(const {post,rod,anchor,socket} of stays){
   axis.copy(socket).applyMatrix4(servo.matrix).sub(anchor)
   rod.scale.y=axis.length()
   post.quaternion.setFromUnitVectors(up,axis.normalize())
  }
  for(const {fan,s} of fans)fan.rotation.x=(fan.rotation.x+s*dt*(3.14+speed*.94+brake*8))%tau
  stop.color.setScalar(.193+brake*3.25)
  for(const {mode,side,ordinal,first,last,c} of segments){
   let power
   if(mode==='escort'){
    const beat=((clock+(side>0?0:.51))%1.02+1.02)%1.02
    power=beat<.081||beat>.128&&beat<.229?3.42:.118
   }else power=.108+1.63*sat(1.17+speed*.56-ordinal)+.39*brake
   for(let i=first;i<last;i++)leds.setXYZ(i,c.r*power,c.g*power,c.b*power)
  }
  leds.needsUpdate=true
 }
 function dispose(){
  if(removed)return
  removed=true;root.removeFromParent();root.clear()
  for(const obj of resources)obj.dispose()
  resources.clear()
 }
 update()
 return {root,update,dispose}
}
