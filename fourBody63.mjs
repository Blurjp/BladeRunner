import * as T from 'three'

// The vehicle stays in Last Lock coordinates. Its route supplies one rigid
// transform for saloon, running gear, seated actors and walking passenger.
const {PI,min,max,cos,sin}=Math,H=PI*.5,tau=PI*2
const V=T.Vector3
const clamp=v=>Number.isFinite(v)?min(1,max(0,v)):0
const letters={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e',
 '2':'0e11010204081f','3':'1e01010601011e','4':'02060a121f0202','5':'1f10101e01011e',
 '6':'0e10101e11110e','7':'1f010204040808','8':'0e11110e11110e','9':'0e11110f01010e',
 '/':'01020204080810','-':'0000001f000000',':':'00040400040400'
}

export function makeCoachBody63(){
 const owned=new Set(),keep=o=>(owned.add(o),o)
 function group(parent,name,x=0,y=0,z=0){
  const p=new T.Group()
  p.position.set(x,y,z);p.name=name;parent?.add(p);return p
 }
 const root=group(null,'Four / Last Lock')
 const shell=group(root,'Enamel and salt glass')
 const salon=group(root,'Passenger saloon')
 const cab=group(root,'Driving position')
 const mat=(roughness,metalness=0)=>keep(new T.MeshStandardMaterial({roughness,metalness}))
 const paint=mat(.34,.28),metal=mat(.31,.53),wool=mat(.89),soft=mat(.48)
 const light=keep(new T.MeshBasicMaterial({toneMapped:false}))
 const glass=keep(new T.MeshStandardMaterial({roughness:.38,transparent:true,opacity:.078,depthWrite:false,side:T.DoubleSide}))
 const cube=keep(new T.BoxGeometry()),ball=keep(new T.SphereGeometry(.5,16,10))
 const axle=keep(new T.CylinderGeometry(.5,.5,1,36)),rod=keep(new T.CylinderGeometry(.5,.5,1,8))
 const plane=keep(new T.PlaneGeometry())
 const batches=new Map(),obj=new T.Object3D(),tint=new T.Color()
 const ink=0x0a151c,slate=0x233442,seal=0x101820,sea=0x1c5c63,cloth=0x244c51,
       steel=0xb8bfbd,brass=0xc69148,pearl=0xe2debe,red=0xc84a24,orange=0xf6aa44,
       sky=0x86fbef,snow=0xd4efff
 function put(p,g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,gain=1){
  const key=p.id+'/'+g.id+'/'+m.id
  if(!batches.has(key))batches.set(key,{p,g,m,list:[]})
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  if(rx?.isQuaternion)obj.quaternion.copy(rx)
  else obj.rotation.set(rx,ry,rz,'YXZ')
  obj.updateMatrix()
  batches.get(key).list.push([obj.matrix.clone(),c,gain])
 }
 const box=(p,c,...v)=>put(p,cube,paint,c,...v)
 const lit=(p,c,...v)=>put(p,cube,light,c,...v)
 const softBox=(p,c,...v)=>put(p,cube,wool,c,...v)
 const bead=(p,c,...v)=>put(p,ball,soft,c,...v)
 const round=(p,c,...v)=>put(p,axle,metal,c,...v)
 function bar(p,c,a,b,d,m=metal){
  const u=new V(...a),v=new V(...b),ctr=u.clone().lerp(v,.5)
  const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),v.clone().sub(u).normalize())
  put(p,rod,m,c,ctr.x,ctr.y,ctr.z,d,u.distanceTo(v),d,q)
 }
 function arc(p,c,points,d,m=metal){
  for(let i=1;i<points.length;i++)bar(p,c,points[i-1],points[i],d,m)
 }
 const maps=new Map()
 function sign(parent,text,x,y,z,w,h,yaw=0,color=0xffc86c,background=0x0b1820){
  const id=text+'-'+color+'-'+background
  if(!maps.has(id)){
   const W=(text.length*6+1)*4,bits=new Uint8Array(W*36*4)
   for(let j=0;j<36;j++)for(let i=0;i<W;i++){
    const row=7-(j>>2),u=(i>>2)-1,mark=letters[text[Math.floor(u/6)]]
    const dot=mark&&row>=0&&row<7&&(parseInt(mark.slice(row*2,row*2+2),16)&(16>>(u%6)))&&j%4&&i%4
    const v=dot?color:background
    bits.set([v>>16,(v>>8)&255,v&255,255],(i+j*W)*4)
   }
   const map=keep(new T.DataTexture(bits,W,36))
   map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
   map.magFilter=T.LinearFilter;map.needsUpdate=true
   const m=keep(new T.MeshBasicMaterial({map,toneMapped:false}))
   m.color.multiplyScalar(1.48);maps.set(id,m)
  }
  const a=new T.Mesh(plane,maps.get(id))
  a.name=text;a.position.set(x,y,z);a.scale.set(w,h,1);a.rotation.y=yaw;parent.add(a)
  return a
 }
 // A continuous floor and roof, with equipment behind the slatted covers.
 box(shell,slate,-20,2.236,9,12.8,.17,3.06)
 softBox(shell,0x394650,-20,2.321,9,12.7,.018,3.03)
 box(shell,sea,-20,4.702,9,12.73,.28,3.08)
 box(shell,pearl,-20,4.842,9,12.48,.066,2.97)
 for(const x of [-23.62,-19.06,-15.71]){
  box(shell,slate,x,4.98,9,2.76,.21,1.89)
  box(shell,ink,x,5.091,9,2.56,.025,1.64)
  for(let i=-8;i<=8;i++)box(shell,steel,x+i*.141,5.11,9,.038,.028,1.57)
 }
 for(const side of [-1,1]){
  const z=9+1.48*side
  function skirt(a,b){
   const x=(a+b)*.5,w=b-a
   box(shell,sea,x,2.69,z,w,.84,.113)
   box(shell,pearl,x,3.045,z,w,.125,.139)
   box(shell,red,x,3.003,z,w,.071,.152)
   for(let i=0;i<3;i++)box(shell,i===1?brass:seal,x,2.46+i*.051,z+.057*side,w,.027,.033)
   box(shell,ink,x,3.14,z,w,.084,.133)
   box(shell,pearl,x,4.49,z,w,.146,.14)
   box(shell,seal,x,4.401,z,w,.05,.151)
   put(shell,cube,glass,0x558ea1,x,3.786,z,w,1.212,.009)
  }
  if(side===1){skirt(-26.32,-16.12);skirt(-14.23,-13.69)}
  else skirt(-26.32,-13.69)
  const pillars=[-26.32,-25.29,-23.68,-21.35,-19.18,-17.36,-16.12,...(side>0?[]:[-15.38]),-14.23,-13.69]
  for(let i=0;i<pillars.length;i++){
   const x=pillars[i],n=pillars[i+1],seam=x===-21.35&&side===1
   box(shell,seal,x,3.777,z,seam?.047:.079,1.258,.119)
   box(shell,steel,x,3.786,z+.058*side,.018,1.24,.024)
   if(seam){
    box(salon,brass,x,3.772,10.39,.029,1.263,.019)
    lit(salon,0xc39356,x-.012,3.774,10.379,.003,1.244,.003)
    for(let j=0;j<4;j++)round(salon,steel,x,3.265+.336*j,10.377,.008,.009,.008,H)
   }
   if(!n||side===1&&x===-16.12)continue
   const c=(x+n)*.5
   box(shell,steel,c,4.354,z-.036*side,.14,.018,.095)
   lit(shell,orange,c,2.345,z+.067*side,.103,.036,.034,0,0,0,1.5)
   // Keep the eye line clear of handles, mullions and interior glass.
   for(const y of [3.198,4.355])round(shell,steel,x,y,z+.08*side,.026,.015,.026,H)
  }
  box(shell,ink,-20,4.654,z+.069*side,12.73,.111,.041)
  for(let j=0;j<8;j++)box(shell,ink,-25.82,2.591+.047*j,z+.069*side,.7,.024,.029)
  box(shell,ink,-20.49,2.78,z+.063*side,2.78,.27,.035)
  sign(shell,'04  LAST LOCK',-20.49,2.78,z+.084*side,2.66,.255,side>0?0:PI)
 }
 // Two independent axle assemblies. Tires and rim inserts turn together
 // about the wheel centre. The arches stay fixed to the sprung body.
 const wheelsets=[]
 for(const x of [-24.57,-17.71]){
  const wheel=group(root,'Wheelset',x,2.62,9)
  wheelsets.push(wheel)
  for(const s of [-1,1]){
   const z=1.48*s
   const tire=(c,r,depth,off,m=metal)=>put(wheel,axle,m,c,0,0,z+s*off,r,depth,r,H)
   round(shell,ink,x,2.62,9+z+s*.077,1.154,.059,1.154,H)
   tire(0x17191c,1.04,.22,.064,wool);tire(0x282c31,.891,.048,.161,wool)
   tire(steel,.687,.052,.192);tire(slate,.56,.055,.207)
   tire(sea,.332,.069,.232);tire(sky,.185,.031,.266)
   for(let i=0;i<12;i++){
    const a=i*tau/12
    round(wheel,i%2?ink:steel,.222*cos(a),.222*sin(a),z+.232*s,.06,.02,.06,H)
    box(wheel,i===0?brass:slate,.399*cos(a),.399*sin(a),z+.184*s,.057,.014,.008,0,0,a)
   }
   for(let i=0;i<9;i++){
    const a=PI*(i+.5)/9
    box(shell,sea,x+.599*cos(a),2.62+.599*sin(a),9+z+.158*s,.224,.065,.22,0,0,a-H)
   }
  }
 }
 // The two sweep shafts share the timing of the rain relay.
 const wipers=[]
 // Windscreen edges are outside the forward camera sight cone.
 for(const s of [-1,1]){
  const x=-20+s*6.32
  box(shell,sea,x,2.73,9,.15,.89,3.06)
  box(shell,ink,x,4.584,9,.15,.298,3.04)
  put(shell,cube,glass,0x6c9dbd,x,3.804,9,.012,1.262,2.98)
  sign(shell,s>0?'04  LAST LOCK':'04  FOUR',x+s*.078,4.585,9,2.64,.263,s*H)
  box(shell,seal,x+s*.068,2.363,9,.145,.175,3.03)
  for(const k of [-1,1]){
   const h=9+1.427*k
   box(shell,slate,x,3.804,h,.17,1.277,.143)
   box(shell,ink,x+s*.08,2.794,9+k*1.015,.086,.31,.877)
   for(let i=0;i<4;i++)lit(shell,s>0?snow:0xff280e,x+s*.127,2.819,9+k*(.8+i*.163),.026,.083,.138,0,0,0,3)
   lit(shell,orange,x+s*.134,2.714,9+1.01*k,.018,.024,.698,0,0,0,2)
   const arm=group(shell,s===1?'Wiper shaft':'Rear stay',x+s*.077,3.162,9+.128*k)
   if(s===1)wipers.push(arm)
   bar(arm,seal,[0,0,0],[0,.147,.78*k],.022)
   bar(arm,ink,[0,.032,.078*k],[0,.215,1.199*k],.036)
   bar(arm,steel,[0,.121,.601*k],[0,.163,.82*k],.047)
  }
  for(let i=0;i<5;i++)box(shell,slate,x+s*.08,2.6+.084*i,9,.053,.043,.937)
 }


 // Surface water is tied to the glass, not the camera. The fleck and
 // its dark under-edge share one batch. Wiper travel erases front drops
 // within its swept arc. The same deterministic time rebuilds the film.
 const drops=[],narrow=keep(new T.OctahedronGeometry(.5))
 let seed=63815
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<664;i++){
  const front=i<264,side=i%2?1:-1,size=.0013+.0063*rand()**2
  const xx=-26.24+12.44*rand(),x=side===1&&xx> -16.16?-21.35+(rand()-.5)*4:xx
  const z=front?9+side*(.069+1.288*rand()):9+side*1.461
  drops.push({front,x:front?-13.649:x,z,side,size,offset:rand(),fall:i%12?0:.062+.23*rand()})
 }
 const film=keep(new T.InstancedMesh(narrow,keep(new T.MeshBasicMaterial({
  transparent:true,opacity:.53,depthWrite:false,toneMapped:false
 })),drops.length*2))
 film.name='Four / surface water';shell.add(film)
 film.instanceMatrix.setUsage(T.DynamicDrawUsage)
 film.boundingSphere=new T.Sphere(new V(-20,3.77,9),6.83)
 for(let i=0;i<drops.length;i++){
  film.setColorAt(2*i,tint.setHex(0x071621))
  film.setColorAt(2*i+1,tint.setHex(i%15?0xb0e7f6:0xffb057))
 }
 const span=.96
 let lastFilm=-Infinity
 function rain(g,t){
  const wet=g?.sky===0,clock=Number.isFinite(t)?t:0
  film.visible=wet
  const cycle=(clock%2.86+2.86)%2.86,phase=min(1,cycle/1.73)
  const wipe=wet?span*sin(PI*phase)**2:0
  wipers[0].rotation.x=wipe;wipers[1].rotation.x=-wipe
  if(!wet||clock>=lastFilm&&clock-lastFilm<1/24)return
  lastFilm=clock
  for(let i=0;i<drops.length;i++){
   const {front,x,z,size,offset,fall,side}=drops[i]
   const run=((offset+fall*clock)%1+1)%1,y=4.361-run*1.152
   let radius=size
   if(front){
    const a=Math.abs(z-9)-.128,b=y-3.162,r=Math.hypot(a,b),angle=Math.atan2(b,a)-.186
    if(r>.1&&r<1.202&&angle>=0&&angle<=span){
     const first=1.73*Math.asin(Math.sqrt(angle/span))/PI
     const second=1.73-first
     const age=cycle>=second?cycle-second:cycle>=first?cycle-first:cycle+2.86-second
     radius*=.028+.972*clamp(age*(.6+offset*.91))
    }
   }
   const trail=fall?1+fall*5:1
   obj.rotation.set(0,0,0)
   obj.position.set(x,y,z)
   obj.scale.set(radius,radius*1.54*trail,radius)
   obj.updateMatrix();film.setMatrixAt(i*2,obj.matrix)
   obj.position.set(x-(front?.001:0),y+radius*.47,z-(front?0:side*.001))
   obj.scale.set(radius*.79,radius*1.12*trail,radius*.79)
   obj.updateMatrix();film.setMatrixAt(i*2+1,obj.matrix)
  }
  film.instanceMatrix.needsUpdate=true
 }
 // Twin leaves travel into separate outboard tracks, keeping the entrance
 // full width. A shallow telescopic plate slides out below the sill.
 const ramp=group(root,'Four / bridge plate',-15.19,2.33,10.55)
 const length=Math.hypot(.23,1.45),incline=Math.atan2(.23,1.45)
 box(ramp,slate,0,-.026,length*.5,1.815,.049,length)
 for(let i=-7;i<=7;i++)box(ramp,i===0?brass:steel,i*.113,0,length*.5,.023,.005,length-.014)
 for(const s of [-1,1]){
  box(ramp,orange,s*.891,.023,length*.5,.052,.046,length)
  lit(ramp,snow,s*.84,.003,length*.5,.006,.004,length-.022)
 }
 box(ramp,brass,0,.003,length-.032,1.726,.006,.056)
 box(ramp,steel,0,-.003,length-.003,1.803,.011,.016)
 box(shell,brass,-15.19,2.332,10.46,1.78,.005,.139)
 box(shell,ink,-15.19,4.503,10.517,1.947,.089,.168)
 lit(shell,snow,-15.19,4.449,10.498,1.655,.037,.043,0,0,0,2)
 const leaves=[]
 for(const s of [-1,1]){
  const x=-15.175+s*.894
  box(shell,seal,x,3.423,10.468,.099,2.201,.09)
  bar(shell,brass,[x,2.367,10.35],[x,4.448,10.35],.045)
  for(const y of [2.44,3.28,4.381])box(shell,sea,x,y,10.402,.075,.061,.158)
  lit(shell,sky,x,3.661,10.526,.017,1.246,.015)
  const panel=group(root,s<0?'Aft leaf':'Forward leaf')
  leaves.push(panel)
  for(const edge of [-1,1]){
   box(panel,seal,.423*edge,3.406,0,.049,2.119,.051)
   box(panel,steel,.431*edge,3.402,.024,.017,2.082,.011)
  }
  put(panel,cube,glass,0x7197a0,0,3.496,0,.818,1.773,.013)
  box(panel,sea,0,2.497,0,.862,.281,.052)
  box(panel,seal,0,4.394,0,.891,.132,.062)
  for(const y of [2.437,2.508])box(panel,brass,0,y,0,.847,.018,.068)
  box(panel,seal,0,3.076,0,.816,.045,.029)
  for(let i=-3;i<=3;i++)box(panel,pearl,i*.109,3.08,0,.022,.073,.038,0,0,-.545*s)
 }
 const threshold=group(shell,'Threshold / caution')
 for(const s of [-1,1])for(let j=0;j<16;j++){
  box(shell,seal,-15.19+s*.698,2.333,9.361+.064*j,.053,.006,.032)
  lit(threshold,orange,-15.19+s*.698,2.337,9.361+.064*j,.046,.003,.021)
 }
 // Passenger seats, with exposed kick plates, stitching and aisle grips.
 // Every named seat has an identical floor offset. The narrow window bay
 // between them has two folded jump seats below the sight line.
 function seat(x,z,featured=false,driver=false){
  const cover=driver?0x713428:featured?0x216773:cloth
  const piping=featured?brass:0x6a9a95,k=z>9?-1:1
  box(salon,ink,x-.052,2.518,z,.214,.303,.401)
  box(salon,slate,x,2.379,z,.446,.092,.451)
  box(salon,slate,x,2.663,z,.544,.073,.612)
  softBox(salon,cover,x,2.737,z,.49,.086,.579)
  softBox(salon,piping,x,2.703,z,.495,.012,.594)
  bead(salon,cover,x+.221,2.739,z,.101,.086,.573)
  box(salon,seal,x-.311,3.129,z,.093,.953,.613,0,0,.084)
  softBox(salon,cover,x-.255,3.094,z,.071,.823,.566,0,0,.084)
  for(let i=-3;i<=3;i++)softBox(salon,driver?0x8a4632:0x2c696b,x-.219,3.053,z+i*.064,.013,.668,.017,0,0,.084)
  bead(salon,driver?0x51282a:sea,x-.27,3.524,z,.181,.223,.576)
  softBox(salon,piping,x-.282,3.487,z,.116,.032,.568)
  if(featured){
   for(const j of [-1,1])for(let i=0;i<26;i++){
    const y=2.818+i*.023
    softBox(salon,pearl,x-.214-(y-3.09)*.084,y,z+j*.238,.004,.01,.003,0,0,.084)
   }
  }
  const u=z+k*(driver?.319:.376)
  bar(salon,steel,[x-.243,2.726,z+.264*k],[x-.157,3.021,u],.036)
  softBox(salon,ink,x,3.032,u,.42,.04,.063)
  box(salon,steel,x,3.009,u,.386,.016,.041)
  if(!driver){
   box(salon,slate,x-.374,2.983,z,.029,.259,.419)
   bar(salon,brass,[x-.381,3.279,z-.17],[x-.381,3.279,z+.17],.026)
   for(const s of [-1,1])box(salon,steel,x-.344,3.281,z+s*.152,.1,.05,.036)
  }
 }
 seat(-14.69,7.99,false,true)
 for(const x of [-24.53,-17.92,-16.64])seat(x,10.14,true)
 for(let i=0;i<9;i++)seat(-24.71+1.038*i,7.989)
 for(const x of [-22.36,-20.362]){
  box(salon,seal,x,2.778,10.321,1.812,.695,.133)
  softBox(salon,cloth,x,2.803,10.216,1.743,.58,.167)
  bar(salon,brass,[x-.89,3.106,10.121],[x+.89,3.106,10.121],.027)
  for(const j of [-1,1]){
   round(salon,steel,x+j*.792,2.584,10.103,.091,.078,.091,H)
   box(salon,slate,x+j*.792,2.525,10.101,.071,.161,.082)
  }
  for(let i=-3;i<=3;i++)softBox(salon,0x2c696b,x+.217*i,2.834,10.125,.187,.399,.023)
 }
 // A heel has worn a pale crescent into the first coach's brake patch.
 softBox(salon,0x6b7778,-24.051,2.332,10.124,.251,.003,.151)
 for(let k=0;k<9;k++)softBox(salon,0x898d81,-24.145+k*.025,2.334,10.116+.039*cos(k*.65),.014,.002,.061)
 bar(salon,0x866035,[-24.31,2.39,9.774],[-24.31,2.39,10.396],.068)
 bar(salon,0xe3c486,[-24.31,2.39,9.902],[-24.31,2.39,10.042],.07)
 // Low lighting and route to the exit. The brass seam remains the only
 // vertical stroke in the middle of the atlas window.
 for(const k of [-1,1]){
  for(const dx of [-.074,.074])box(salon,dx<0?ink:0x6aa09e,-20.62,2.332,9+k*(.323+dx),10.651,.003,.015)
  for(let j=0;j<10;j++){
   const x=-25.46+1.077*j
   lit(salon,0x76acac,x,2.335,9+k*.377,.163,.005,.007)
   box(salon,slate,x,4.497,9+1.029*k,1.058,.093,.914)
   box(salon,seal,x,4.435,9+1.186*k,1.038,.041,.25)
   lit(salon,0xffdfae,x,4.406,9+1.185*k,.97,.024,.073)
   lit(salon,0x58878b,x,4.408,9+.761*k,.995,.016,.041)
   const z=9+k*.544
   if(k===1&&x> -23.8&&x< -18.98)continue
   box(salon,steel,x,4.457,z,.044,.217,.056)
   const loop=[[x,4.352,z],[x-.103,4.164,z],[x+.103,4.164,z],[x,4.352,z]]
   arc(salon,ink,loop,.022);bar(salon,brass,loop[1],loop[2],.029)
  }
  bar(salon,brass,[-25.81,4.362,9+.544*k],[-15.34,4.362,9+.544*k],.037)
  for(const x of k>0?[-25.19,-16.143]:[-25.19,-21.689,-17.577,-15.608]){
   const z=9+.578*k
   bar(salon,brass,[x,2.346,z],[x,4.362,z],.042)
   for(const y of [2.37,4.361])round(salon,ink,x,y,z,.074,.077,.074)
   bar(salon,sea,[x,3.21,z],[x,3.512,z],.048)
   for(const y of [3.212,3.51])round(salon,steel,x,y,z,.051,.027,.051)
  }
 }
 for(let j=0;j<15;j++){
  const x=-25.76+.714*j
  box(salon,ink,x,4.531,9,.636,.058,.484)
  for(let i=-2;i<=2;i++)box(salon,steel,x+.123*i,4.499,9,.023,.016,.368)
 }
 sign(salon,'04  LAST LOCK',-26.232,4.577,9,1.932,.217,H,sky)
 // Reading light and retractable fabric blind use the same seat code as
 // the story. One warm pool of light follows the traveller between saves.
 const lamp=group(salon,'Four / reading lamp')
 const bulb=new T.PointLight(0xffbe69,0,1.96,1.72)
 bulb.name='Four / reading pool';salon.add(bulb)
 bulb.position.set(.196,4.09,9.853)
 round(lamp,orange,.191,4.344,9.894,.128,.025,.128)
 lit(lamp,0xffdfa1,.187,4.317,9.889,.121,.026,.122,0,0,0,2.8)
 const blind=group(salon,'Four / blind',0,4.336,10.368)
 softBox(blind,0x614638,0,-.55,0,1.138,1.102,.018)
 for(let i=0;i<14;i++){
  const y=-.047-.077*i
  softBox(blind,i%3?0x815e44:0x906c4d,0,y,-.011,1.13,.054,.016,.126)
 }
 box(blind,brass,0,-1.112,-.009,1.154,.036,.04)
 bar(blind,pearl,[.364,-1.111,-.009],[.364,-1.237,-.03],.012)
 for(const x of [-24.53,-17.92,-16.64]){
  bar(salon,seal,[x-.561,4.351,10.368],[x+.562,4.351,10.368],.056)
  round(salon,steel,x+.191,4.391,9.894,.173,.064,.173)
  round(salon,ink,x+.191,4.356,9.894,.159,.012,.159)
 }
 // Jo's steering wheel. The crosspiece meets both thumbs, while the
 // upper rim turns toward the windscreen and clears the driving camera.
 const column=group(cab,'Four / steering column',-14.25,3.18,7.99)
 const wheel=group(column,'Four / steering wheel')
 column.rotation.z=-.528
 const rim=[]
 for(let i=0;i<=40;i++)rim.push([0,.175*cos(tau*i/40),.175*sin(tau*i/40)])
 arc(wheel,ink,rim,.031,soft)
 for(const k of [-1,1])bar(wheel,slate,[0,0,0],[0,-.013,.172*k],.029)
 bar(wheel,slate,[0,0,0],[0,-.173,0],.038)
 round(wheel,ink,0,0,0,.111,.086,.111,0,0,H)
 round(wheel,brass,-.047,0,0,.066,.009,.066,0,0,H)
 bar(column,seal,[0,0,0],[.242,0,0],.086)
 box(cab,slate,-13.899,2.814,8.149,.379,.97,1.036)
 box(cab,ink,-13.951,3.26,8.152,.374,.232,1.082)
 for(let i=0;i<5;i++){
  box(cab,seal,-14.149,3.292,7.752+.19*i,.027,.139,.169)
  lit(cab,i===1?orange:sky,-14.164,3.317,7.752+.19*i,.009,.013,.115)
  for(let k=0;k<3;k++)box(cab,i===4?red:steel,-14.173,3.265,7.705+.19*i+.047*k,.017,.043,.024)
 }
 // The ticket punch has a sprung post and two feed paths. The receipt
 // changes with the selected crossing, including an imported itinerary.
 box(cab,slate,-14.022,2.847,9.49,.402,1.024,.453)
 box(cab,ink,-14.059,3.383,9.49,.437,.438,.422)
 box(cab,steel,-14.291,3.386,9.49,.037,.395,.397)
 box(cab,seal,-14.309,3.388,9.49,.028,.383,.375)
 sign(cab,'FOUR',-14.326,3.496,9.49,.298,.086,-H,sky)
 sign(cab,'PAID',-14.327,3.385,9.49,.263,.09,-H)
 box(cab,steel,-14.329,3.283,9.49,.041,.042,.272)
 box(cab,ink,-14.354,3.283,9.49,.014,.022,.222)
 box(cab,pearl,-14.419,3.275,9.49,.128,.005,.176,0,0,.123)
 box(cab,pearl,-14.507,3.221,9.49,.106,.004,.176,0,0,1.131)
 for(let i=0;i<5;i++)box(cab,i===3?red:slate,-14.511,3.224,9.426+i*.032,.077,.003,.005,0,0,1.131)
 for(const side of [-1,1]){
  lit(cab,side<0?sky:orange,-14.332,3.388,9.49+.151*side,.018,.039,.015)
  for(const j of [-1,1])round(cab,steel,-14.328,3.389+.171*j,9.49+.17*side,.012,.013,.012,0,0,H)
 }
 for(let i=0;i<9;i++)box(cab,ink,-14.238,2.637+i*.038,9.49,.041,.02,.275)
 bar(cab,steel,[-14.061,2.489,9.167],[-14.061,3.285,9.167],.053)
 box(cab,steel,-14.26,3.056,9.489,.103,.179,.368)
 for(let i=0;i<2;i++){
  const y=3.011+i*.084
  sign(cab,i?'HATCH STEPS':'NORTHLIGHT',-14.315,y,9.49,.277,.047,-H,0x2e2730,0xedc177)
  round(cab,brass,-14.331,y,9.329,.032,.067,.032,0,0,H)
 }
 bar(cab,brass,[-14.353,3.011,9.329],[-14.353,3.095,9.329],.012)
 for(let j=0;j<8;j++)round(cab,steel,-14.353,3.026+j*.008,9.329,.026,.004,.026)


 const display=group(cab,'Next stop',-13.824,4.527,9)
 box(display,seal,.053,0,0,.092,.239,2.07)
 const steps=sign(display,'04  HATCH STEPS',0,0,0,1.836,.177,-H)
 const train=sign(display,'04  NORTHLIGHT',0,0,0,1.836,.177,-H)
 const proof=group(cab,'Folded transfer',-13.812,3.222,9.819)
 box(proof,pearl,0,0,0,.008,.183,.176)
 box(proof,ink,-.006,-.026,0,.006,.069,.07)
 for(const s of [-1,1])box(proof,ink,-.006,.02,s*.024,.007,.008,.067,s*.691)
 const call=group(cab,'Open line',-14.123,3.489,8.494)
 box(call,seal,0,0,0,.031,.212,.124)
 box(call,steel,0,-.104,0,.079,.037,.144)
 sign(call,'ELI',-.017,.036,0,.094,.047,-H,sky)
 for(let j=0;j<7;j++)lit(call,sky,-.018,-.032,-.043+.014*j,.006,.01+.025*Math.abs(sin(j*3.8)),.006)
 // Dynamic hardware is batched per moving part. A wheel or blind may
 // change at every tick without rebuilding or re-uploading static batches.
 for(const {p,g,m,list} of batches.values()){
  const o=keep(new T.InstancedMesh(g,m,list.length))
  o.name=p.name+' / fittings'
  for(let i=0;i<list.length;i++){
   const [matrix,c,gain]=list[i]
   o.setMatrixAt(i,matrix);o.setColorAt(i,tint.setHex(c).multiplyScalar(gain))
  }
  o.computeBoundingSphere();p.add(o)
 }
 batches.clear();maps.clear()
 let ended=false
 function update(p={},g={},t=0){
  if(ended)return
  const d=clamp(p.doors),r=clamp(p.ramp),x=g?.s?.origin?.visitor==='graham'?-16.64:-24.53
  const spin=Number.isFinite(p.wheel)?p.wheel:0
  for(const axle of wheelsets)axle.rotation.z=spin
  // The steering angle follows the curvature of the lane, leaving the
  // tyres straight while the elevator turns the whole vehicle.
  const b=clamp(((p.distance||0)-37)/92)
  const trainLine=(p.route||g?.s?.origin?.route)==='train'
  wheel.rotation.x=(trainLine?.38:-.6)*b*(1-b)*(1-2*b)*8
  ramp.visible=r>0
  ramp.scale.z=max(.0001,r);ramp.rotation.x=incline*r
  // Lift clear of the guides before sliding the doors behind their seals.
  const out=clamp(d*7),slide=clamp((d-1/7)*7/6)
  for(let i=0;i<2;i++){
   leaves[i].position.set(-15.6225+i*.895-slide*(.985+i*.895),0,10.496+out*(.104+i*.081))
  }
  threshold.visible=d>0&&(d===1||Math.sin(t*18)>-.23)
  steps.visible=!trainLine;train.visible=trainLine
  const choice=g?.s?.lastLight
  blind.visible=choice==='shade'
  blind.position.x=x
  lamp.position.x=x
  lamp.visible=choice==='lamp'
  bulb.position.x=x+.196
  bulb.intensity=lamp.visible?1.32:0
  rain(g,t)
  const repair=!!g?.s?.origin?.repair
  proof.visible=!repair;call.visible=repair
 }
 function dispose(){
  if(ended)return
  ended=true;root.removeFromParent();root.clear()
  for(const item of owned)item.dispose()
  owned.clear()
 }
 update({ramp:1,doors:1})
 return {root,update,dispose}
}
