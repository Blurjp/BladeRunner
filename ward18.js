// Night shift. World-space interaction and the camera use the same floor plan.
let ward18=null
function openWard18(venue){
 dropWard18()
 const sc=new T.Scene(),owned=new Set(),own=o=>{owned.add(o);return o}
 const r=ward18={sc,bounds18:[-10,10,-8,8],index:venue,venue,people:[],guide:-1,owned,own,clock:0,c:new T.PerspectiveCamera(58,cam.aspect,.055,120),
  x:0,z:4.33,yaw:0,pitch:0,blocks:[],points:[],stride:0,lamps:[],live:[]}
 const PI=Math.PI,hp=PI/2,blue=0x66efff,gold=0xffbc67,mint=0x7bffe5,red=0xff633e
 const steel=0x425761,ink=0x0e1a20,iron=0x25323b,brass=0x9e6237,bone=0xadbbb3,oak=0x653624
 const main=[mint,gold,0xff9556,blue,0xff7a35,0xf3654d][venue],edge=[0xe3f5ff,0xff7154,0x8ce3e4,gold,blue,mint][venue]
 const height=[4.5,6.8,5.6,5.2,11,4.65][venue],outside=venue===4
 const fog=[0x0d2931,0x2a232b,0x271920,0x162939,0x183546,0x181827][venue]
 sc.background=new T.Color(fog);sc.fog=new T.FogExp2(fog,outside?.054:.035)
 sc.add(new T.HemisphereLight([0xbde7ee,0xffce8d,0xffc098,0x8ed2fc,0x80b0e7,0xa0bff1][venue],0x52382c,outside?.96:.93))
 const box=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,20)),plane=own(new T.PlaneGeometry()),ball=own(new T.SphereGeometry(.5,20,12))
 const materials=new Map(),textures=new Map()
 const paint=(c,lit=false,tex=null)=>{
  let id=c+'-'+lit+'-'+tex
  if(!materials.has(id)){
   let map=null
   if(tex!=null){if(!textures.has(tex))textures.set(tex,own(wrap13(tex)));map=textures.get(tex)}
   const m=lit?new T.MeshBasicMaterial({color:c,map}):new T.MeshStandardMaterial({color:c,map,roughness:c===brass?.28:.48,metalness:c===brass?.79:c===steel?.62:.25})
   materials.set(id,own(m))
  }
  return materials.get(id)
 }
 function mesh(g,m,x,y,z,w,h,d,parent=sc){
  let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 const slab=(x,y,z,w,h,d,c=iron,lit=false)=>mesh(box,paint(c,lit),x,y,z,w,h,d)
 const pipe=(x,y,z,w,h,c=steel,lit=false)=>mesh(tube,paint(c,lit),x,y,z,w,h,w)
 function light(x,y,z,c,p,reach=7){
  let o=new T.PointLight(c,p,reach,2);o.position.set(x,y,z);sc.add(o);r.lamps.push([o,p]);return o
 }
 function panel(x,y,z,w,h,key,angle=0,tint=0xe7e5e2){
  let o=mesh(plane,paint(tint,true,key),x,y,z,w,h,1);o.rotation.y=angle;return o
 }
 function sign(x,y,z,w,h,a,b,c=main,angle=0){
  let o=lightbox(x,y,z,w,h,[a,b],'#'+c.toString(16).padStart(6,'0'),'#071116')
  own(o.geometry);own(o.material.map);own(o.material);o.rotation.y=angle;sc.add(o);return o
 }
 const occlusion=own(new T.MeshBasicMaterial({map:flare,color:0,transparent:true,depthWrite:false,opacity:.88}))
 function shade(x,z,w,d){
  let o=mesh(plane,occlusion,x,.023,z,w,d,1)
  o.rotation.x=-hp;o.renderOrder=4;return o
 }
 function solid(x,z,w,d){
  r.blocks.push([x,z,w*.5+.29,d*.5+.29]);shade(x,z,w*1.68,d*1.75)
 }
 function consoleAt(x,z,w,h=.98,c=iron){
  solid(x,z,w,.91)
  slab(x,h*.49,z,w,h*.98,.91,c);slab(x,h,z,w+.08,.086,.99,steel)
  slab(x,h-.12,z+.465,w-.08,.023,.025,main,true)
  slab(x,.12,z+.46,w-.19,.13,.032,ink)
  const word=venue===3?69:38
  panel(x-.44*w+.36,h+.28,z,.68,.4,word).rotation.x=-.27
  slab(x-.44*w+.36,h+.25,z-.065,.76,.45,.088,ink).rotation.x=-.27
  slab(x-.44*w+.36,h+.085,z+.24,.59,.04,.146,ink)
  for(let i=0;i<3;i++)slab(x+.33*w+i*.123,h+.061,z+.25,.069,.025,.071,i?main:edge,true)
 }
 const deck=own(wrap13([0,1,1,2,8,93][venue]))
 deck.repeat.set(4,3.2);deck.anisotropy=4
 let floor=mesh(plane,own(new T.MeshStandardMaterial({map:deck,color:[0x60737d,0xb5a58d,0xb89479,0x9ca7ac,0x818a98,0x8099af][venue],roughness:.38,metalness:.36,bumpMap:deck,bumpScale:.018})),0,0,0,20.32,16.28,1)
 floor.rotation.x=-hp
 // A deep window behind the set leaves a visible parallax gap at the mullions.
 const rear=[49,56,54,67,55,54][venue]
 panel(0,height*.52,-10.3,34,height*1.74,rear,0,0xc9d4dd)
 const wall=[49,58,58,64,64,52][venue]
 for(let s of [-1,1]){
  const turn=-hp*s
  for(let k of [-1,1]){
   panel(s*10.04,height*.5,k*4,8.05,height+.24,wall,turn,outside?0x88a7ca:0xbcbfbc)
   panel(k*5,height*.5,8.05,10.1,height+.12,[80,57,81,32,82,52][venue],PI,0xababb0)
  }
  for(let z of [-7.86,-4.2,0,4.2,7.9]){
   slab(s*9.93,height*.5,z,.4,height,.29,iron)
   slab(s*9.712,1.98,z,.041,2.5,.054,main,true)
  }
  slab(s*9.84,.26,0,.33,.52,16,ink)
  slab(s*9.655,.5,0,.041,.033,16,edge,true)
  for(let k of [-1,1])slab(s*9.74,3.12+k*.15,0,.16,.09,16,steel)
  slab(s*8.6,.016,0,.063,.018,15.8,main,true)
  for(let i=-7;i<8;i++)slab(s*8.43,.018,i,.19,.02,.048,bone)
 }
 for(let y of [.18,height-.17])slab(0,y,7.94,20,.39,.24,ink)
 if(!outside){
  slab(0,height+.09,0,20,.18,16,iron)
  for(let x=-9;x<=9;x+=3)slab(x,height-.08,0,.28,.134,16,ink)
  for(let z of [-6,-2.3,2.3,6]){
   slab(0,height-.24,z,20,.31,.41,ink)
   for(let s of [-1,1]){
    slab(4.8*s,height-.41,z,5.8,.056,.19,venue===5?bone:main,true)
    slab(4.8*s,height-.426,z+.16,5.8,.029,.021,steel)
   }
  }
 }
 const legend=[
  ['BREAKWATER','NIGHT CLINIC    /    ADMISSIONS'],['LANTERN COURT','BLOCK C    /    RESIDENTS'],
  ['TIDEGLASS','HOTEL    /    THE OBSERVATORY'],['TERMINAL NINE','NORTHBOUND    /    TRACK 03'],
  ['SLIPWAY 06','SALVAGE    /    AUTHORIZED ACCESS'],['BEACON','STUDIOS    /    CONTROL ROOM']
 ][venue]
 const marquee=venue===1?4.48:venue===4?5.02:venue===3?3.72:3.47
 slab(0,marquee,-7.65,6.03,1.41,.21,ink)
 sign(0,marquee,-7.53,5.86,1.27,...legend,main)
 for(let s of [-1,1]){
  slab(3.1*s,marquee,-7.62,.034,1.27,.064,edge,true)
  slab(6.63*s,marquee,-7.62,6.7,.068,.156,steel)
 }
 // Keep every post open along its positive Z face for a player approaching on foot.
 const sites=[
  [[-2.82,-2.78],[2.87,-2.22],[-5.9,1.85],[5.65,1.69]],
  [[-3.8,-2.83],[2.05,-3.73],[-6.83,2.22],[4.76,1.81]],
  [[-2.4,-2.57],[2.9,-2.72],[-5.55,1.4],[5.85,1.67]],
  [[-2.2,-3.28],[3.18,-3.94],[-5.14,1.4],[5.88,2.04]],
  [[-3.11,-2.75],[2.2,-3.7],[-6.18,1.72],[5.25,1.74]],
  [[-2.69,-2.19],[3.12,-3.32],[-5.45,1.92],[5.45,1.78]]
 ][venue]
 if(venue===0){
  // Triage pods with rails, medical monitors and articulated scan hoops.
  for(let s of [-1,1]){
   consoleAt(s*2.92,-4.54,4.64,1.03,0x425656)
   for(let i=0;i<8;i++){
    const x=s*(.74+i*.694)
    slab(x,1.39,-7.49,.65,2.78,.64,steel)
    for(let j=0;j<4;j++){
     slab(x,.48+j*.57,-7.13,.61,.484,.15,0x567371)
     slab(x,.51+j*.57,-7.046,.213,.037,.023,ink)
     slab(x+.2,.66+j*.57,-7.046,.062,.037,.015,mint,true)
    }
   }
   const x=s*7.32
   solid(x,-3.57,2.26,4.9)
   slab(x,.62,-3.57,2.1,.44,4.7,iron)
   slab(x,.96,-3.57,1.84,.28,4.44,bone)
   slab(x,1.18,-4.96,1.51,.24,.93,0xdbe8dd).rotation.x=.13
   for(let t of [-1,1]){
    slab(x+t*.99,1.19,-3.73,.042,.08,3.41,steel)
    for(let q of [-1,1])pipe(x+t*.99,.99,-3.73+q*1.67,.069,.41,steel)
   }
   for(let z of [-4.1,-3.86,-3.58])mesh(own(new T.TorusGeometry(1.17,.09,10,32,PI)),paint(z===-3.86?mint:steel,z===-3.86),x,1.21,z,1,1,1)
   panel(x,2.09,-7.92,3.89,2.63,42)
   sign(s*9.68,2.36,2.28,3.5,.87,s<0?'OBSERVATION':'DISPENSARY',s<0?'BAYS  01–04':'COLLECTION',edge,-hp*s)
   // Backlit transparent treatment partition, outside the interaction lanes.
   solid(s*6,-2.83,.1,3.8)
   mesh(box,own(new T.MeshStandardMaterial({color:0x71e3d4,roughness:.11,transparent:true,opacity:.21,depthWrite:false})),s*6,1.65,-2.83,.054,3.3,3.8)
   slab(s*6,1.65,-.93,.08,3.31,.085,steel)
   light(x,2.71,-3.43,blue,10,5.2)
   consoleAt(s*6.06,.32,3.35,.89,0x275054)
   for(let j=0;j<4;j++){pipe(s*6+j*.14,1.12,.33,.121,.36,bone);pipe(s*6+j*.14,1.32,.33,.102,.05,j%2?red:blue,true)}
   for(let i=0;i<4;i++)slab(s*1.08,.019,-6+3.09*i,.059,.018,2.66,0x69c5be)
  }
  for(let i=0;i<2;i++)slab(0,2.09,-7.58,i?1.13:.29,i?.29:1.13,.122,0xff6e5b,true)
 }
 if(venue===1){
  // A shared laundry beneath the gallery apartments.
  for(let s of [-1,1]){
   solid(s*7.6,-5.5,4.66,4.81)
   slab(s*7.6,3.38,-5.5,4.66,6.76,4.81,oak)
   for(let level of [0,3.34]){
    panel(s*7.6,1.47+level,-3.07,4.61,2.92,level?57:60)
    slab(s*7.6,3.16+level,-5.53,5.67,.235,6.69,ink)
    slab(s*7.6,2.99+level,-2.31,4.53,.063,.09,gold,true)
    sign(s*7.6,2.68+level,-2.95,1.25,.46,'C'+(s<0?'1':'2')+(level?3:2),'PRIVATE',gold)
   }
   for(let x=5;x<10;x+=.32)slab(s*x,3.81,-2.26,.037,1.14,.063,brass)
   slab(s*7.59,4.32,-2.24,5.39,.087,.092,steel)
   for(let z=-7;z<-2;z+=.32)slab(s*4.9,3.76,z,.035,1.1,.037,brass)
   slab(s*4.9,4.32,-4.93,.087,.087,5.6,steel)
   light(s*6.6,2.39,-1.9,gold,13,5.92)
   for(let z of [.16,4.94]){
    const x=7.42*s;solid(x,z,3.31,1.01)
    for(let k=-1;k<=1;k++){
     slab(x+k*1.09,.75,z,1.03,1.51,1.06,bone)
     for(let j=0;j<2;j++)pipe(x+k*1.09,.71,z+.531+j*.041,.811-j*.16,.068,j?ink:steel).rotation.x=hp
     slab(x+k*1.09,1.29,z+.54,.29,.082,.041,k===0?red:gold,true)
    }
   }
   for(let i=0;i<10;i++){
    const x=s*(.97+i*.44)
    for(let j=0;j<3;j++){
     slab(x,1.06+j*.43,-7.51,.411,.39,.67,j%2?brass:oak)
     slab(x,1.06+j*.43,-7.16,.23,.036,.016,ink)
    }
   }
  }
  for(let i=0;i<13;i++){
   let x=i*.76-4.56,y=5.33+.033*(i-6)**2
   pipe(x,y,-.98,.035,2.1,ink)
   mesh(ball,paint(i%3?gold:red,true),x,y-1.27,-.98,.46,.69,.46)
   for(let q of [-1,1])pipe(x,y-1.27+q*.29,-.98,.306,.065,brass)
  }
  for(let i=-2;i<=2;i++)slab(i*2.58,3.36,-7.86,.122,6.72,.18,iron)
  for(let y of [.72,2.68,3.48,5.87])slab(0,y,-7.86,10.74,.118,.19,steel)
 }
 if(venue===2){
  // A brass-railed bar with hanging globe lights and a sunken bottle wall.
  solid(0,-5.02,12.74,1.32)
  slab(0,.61,-5.02,12.69,1.22,1.23,oak)
  slab(0,1.23,-5.02,13,.094,1.41,brass)
  slab(0,1.15,-4.4,12.72,.055,.036,gold,true)
  for(let x=-6.25;x<6.28;x+=.25)slab(x,.61,-4.39,.054,.95,.048,brass)
  for(let x of [-5.4,-4.2,-1.19,0,1.19,4.2,5.4]){
   solid(x,-3.83,.56,.56);pipe(x,.11,-3.83,.48,.15,brass)
   pipe(x,.46,-3.83,.106,.86,brass);pipe(x,.9,-3.83,.54,.19,0x822f2c)
  }
  for(let s of [-1,1]){
   panel(s*7.18,2.56,-7.9,5.63,4.95,54)
   for(let k=0;k<3;k++){
    const x=s*(k*1.32+2.95),y=3.13+k*.31
    pipe(x,(height+y)*.5,-4.83,.052,height-y,brass)
    mesh(ball,paint(gold,true),x,y,-4.83,.47,.47,.47)
    pipe(x,y+.25,-4.83,.189,.145,brass)
   }
   light(s*3.6,2.47,-4.86,0xff9a45,11,6)
   panel(s*2.16,1.44,-7.78,4.37,2.9,48)
   for(let z of [-1.15,4.41]){
    let x=s*7.27
    solid(x,z,3.71,2.1)
    slab(s*8.77,.89,z,.48,1.67,2.13,0x6a2024)
    slab(s*8.09,.48,z,1.33,.52,2.11,0x8e3840)
    for(let k=-4;k<=4;k++)slab(s*8.48,1.2,z+k*.23,.23,1.04,.19,0x8e3840)
    pipe(s*6.73,.48,z,.15,.94,brass);pipe(s*6.73,.94,z,1.63,.11,brass)
    pipe(s*6.73,.995,z,1.58,.031,ink)
    for(let i=0;i<2;i++){
     pipe(s*6.63,1.16,z+i*.37,.112,.27,steel)
     pipe(s*6.63,1.287,z+i*.37,.11,.025,gold,true)
    }
   }
   for(let i=-1;i<=1;i++)panel(s*9.68,2.83,i*4,3.63,4.68,i===0?84:85,-hp*s)
   for(let x of [4.67,9.24]){
    pipe(x*s,2.75,-6.87,.36,5.5,brass)
    for(let i=0;i<6;i++)pipe(x*s,.27+i*.32,-6.87,.39,.052,edge,true)
    solid(x*s,-6.87,.35,.35)
   }
  }
  for(let row=0;row<2;row++)for(let j=0;j<21;j++){
   const x=(j-10)*.541,y=.9+row*.73,rad=.14+(j%3)*.028
   pipe(x,y,-7.21,rad,.39,[0x682820,0x24533d,0x9c642d][j%3])
   pipe(x,y+.228,-7.21,.084,.22,brass)
   pipe(x,y-.028,-7.21,rad+.01,.127,bone)
  }
  for(let y of [.69,1.42,2.15])slab(0,y,-7.29,11.74,.045,.39,brass)
 }
 if(venue===3){
  // A passing train beyond the platform screen. Its movement is independent of player movement.
  const train=r.train=new T.Group()
  sc.add(train)
  for(let i=-3;i<=3;i++)mesh(plane,paint(0xc7dde9,true,87),i*7.49,1.6,0,7.51,3.64,1,train)
  train.position.z=-8.69
  slab(0,.083,-7.56,20,.166,.67,steel)
  slab(0,.181,-7.24,20,.049,.112,gold,true)
  slab(0,.021,-6.91,20,.026,.25,0xd79128)
  solid(0,-7.68,20,.93)
  for(let x=-10;x<=10;x+=2.5){
   slab(x,1.71,-7.51,.128,3.22,.28,steel)
   slab(x,2.82,-7.29,.52,.066,.084,mint,true)
  }
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    let x=s*(4.06+1.31*i)
    solid(x,-.56,.73,1.62)
    slab(x,.63,-.56,.54,1.26,1.57,steel)
    slab(x,.81,-.56,.57,.087,1.58,main,true)
    panel(x,.79,.24,.49,.95,69)
    slab(x,1.34,-.52,.39,.09,.65,ink)
    slab(x,1.41,-.53,.26,.03,.21,edge,true)
   }
   for(let x of [3.17,7.74]){
    solid(s*x,-.56,.42,.53);slab(s*x,2.42,-.56,.4,4.89,.47,iron)
    slab(s*x,2.14,-.302,.052,3.92,.042,blue,true)
   }
   sign(s*5.38,3.39,-.56,4,.92,s===1?'EAST LINE':'TRANSFER',s===1?'GATES 04 — 06':'GATES 01 — 03',s===1?blue:gold)
   sign(s*6.42,3.43,-7.41,4.37,.83,s===1?'1 MIN':'9 MIN',s===1?'CANAL STREET':'OLD QUAY',gold)
   panel(s*9.61,2.16,3.95,6.87,3.89,67,-hp*s)
   panel(s*9.6,2.16,-4.4,5.94,3.89,66,-hp*s)
   light(s*4.43,3.08,-5.34,gold,13,6.5)
   let x=s*6.06
   solid(x,5.51,4.35,1.03)
   for(let k=-2;k<=2;k++){
    slab(x+k*.86,.63,5.51,.78,.145,.83,steel)
    slab(x+k*.86,.91,5.89,.78,.64,.17,steel)
    pipe(x+k*.86,.29,5.55,.133,.58,ink)
   }
   for(let k=0;k<5;k++){
    slab(s*.71,.02,6.4-k*2.19,.08,.03,1.64,main,true)
    slab(s*.94,.02,5.68-k*2.19,.091,.03,.58,main,true).rotation.y=.77*s
   }
  }
 }
 if(venue===4){
  // Loading cranes, container stacks and a wave break at the far end of the berth.
  panel(0,4.6,-10.06,33,14,55)
  for(let s of [-1,1]){
   for(let k=0;k<3;k++){
    const z=(k-1)*5.18
    for(let j=0;j<2+(k===0?1:0);j++){
     const x=s*(8.59+j*.068),y=j*2.59+1.31
     slab(x,y,z,2.51,2.58,5.06,[0x8e3921,iron,0x2f5b64][(j+k)%3])
     panel(x-s*1.266,y,z,4.92,2.49,k===1?62:64,-hp*s,0x93959c)
     for(let i=-3;i<=3;i++)slab(x-s*1.31,y,z+i*.74,.133,2.59,.11,steel)
     slab(x-s*1.37,y+1.21,z,.13,.046,4.84,j===0?gold:ink,j===0)
    }
    solid(s*8.59,z,2.79,5.09)
   }
   const x=s*6.34
   slab(x,4.5,-5.22,.67,9,.66,0xad6431);solid(x,-5.22,.67,.66)
   for(let n=0;n<28;n++)slab(x,.41+.294*n,-4.86,.5,.069,.06,steel)
   for(let q of [-1,1])slab(x+q*.29,4.63,-4.86,.072,8.96,.107,ink)
   light(x,4.31,-4.52,gold,27,8.88)
   for(let i=0;i<3;i++){
    const xx=s*(3.54+i*1.17)
    const h=1+i%2
    solid(xx,-6.46,1.11,1.22)
    for(let j=0;j<h;j++){
     slab(xx,.61+j*1.214,-6.46,1.14,1.19,1.21,iron)
     panel(xx,.61+j*1.214,-5.846,1.13,1.13,j?5:88)
     for(let y of [.11,1.04])slab(xx,y+j*1.214,-5.835,1.15,.059,.02,brass)
    }
   }
   for(let j=0;j<3;j++){
    let x=s*(4.45+j*.91)
    pipe(x,.66,-.58,.84,1.31,j===1?brass:steel);solid(x,-.58,.82,.82)
    for(let y of [.09,.53,1.21])pipe(x,y,-.58,.89,.097,ink)
    pipe(x,1.04,-.58,.86,.072,gold,true)
   }
   for(let k=-7;k<=7;k++)slab(s*3.44,.016,k,.12,.022,.61,bone).rotation.y=-.47*s
  }
  slab(0,8.5,-5.22,14.6,.71,.82,brass)
  for(let x of [-3.2,-2.24]){
   pipe(x,6.32,-5.22,.076,4.01,ink);slab(x,4.53,-5.22,.32,.84,.33,brass)
  }
  for(let x=-2;x<=2;x++)pipe(x*1.31,.71,-7.73,.22,1.42,brass)
  for(let y of [.86,1.38])slab(0,y,-7.73,8.2,.09,.089,iron)
  const g=own(new T.BufferGeometry()),drops=[]
  for(let i=1;i<=900;i++){
   let x=Math.sin(i*.19)*10,y=i*1.49%12-1,z=Math.cos(i*3.491)*8
   drops.push(x,y,z,x+.06,y+.38,z)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(drops,3))
  r.drizzle=new T.LineSegments(g,own(new T.LineBasicMaterial({transparent:true,opacity:.25,depthWrite:false,color:0xadddf0})))
  sc.add(r.drizzle)
 }
 if(venue===5){
  // The transmission floor has a rear mixing desk, tape racks, and two live booths.
  for(let s of [-1,1]){
   consoleAt(s*3.29,-5.01,5.64,1.05,ink)
   for(let k=0;k<3;k++){
    let x=s*(1.54+k*1.79)
    slab(x,1.83,-5.43,1.71,1.16,.139,iron)
    panel(x,1.83,-5.34,1.61,1.037,k===0?45:k===1?54:38)
    for(let j=0;j<9;j++){
     const a=x-.78+j*.181
     slab(a,1.113,-4.9,.051,.038,.61,steel)
     slab(a,1.16,-4.89+Math.sin(j*6.973)*.239,.091,.082,.13,j%3?bone:red,j%3===0)
    }
   }
   for(let k=0;k<5;k++){
    let z=(k-2)*3.08
    slab(9.49*s,1.98,z,.94,3.96,2.99,ink)
    panel(9*s,2.01,z,2.86,3.77,k%2?5:52,-hp*s)
    slab(8.94*s,3.86,z,.043,.069,2.19,mint,true)
    solid(9.49*s,z,.94,2.99)
   }
   let x=6.11*s,z=-.17
   solid(x,z,4.37,1.06)
   slab(x,1.13,z,4.22,.138,1.13,oak)
   for(let q of [-1,1])slab(x+q*1.85,.57,z,.17,1.15,.93,brass)
   for(let k of [-1,1]){
    pipe(x+k*1.21,1.44,z,.054,.58,steel)
    pipe(x+k*1.21,1.89,z,.185,.38,ink)
    pipe(x+k*1.21,2,z,.189,.05,red,true)
   }
   sign(x,.89,z+.61,1.85,.52,s<0?'BOOTH A':'BOOTH B',s<0?'ON AIR':'STANDBY',s<0?red:mint)
   light(x,2.76,z,0xf05231,9,5.97)
   for(let i=0;i<17;i++){
    let x=s*(2.92+i*.285),h=.11+Math.sin(i*3.15+.68*i)**2*.67
    const q=mesh(box,paint(i<13?mint:red,true),x,3.31,-5.27,.19,h,.079,new T.Group())
    sc.add(q.parent);r.live.push(q)
   }
  }
  for(let x of [-8,-4,0,4,8])slab(x,2.31,-7.84,.087,4.62,.17,steel)
  panel(0,2.39,-7.91,15.96,4.87,54)
 }
 // The objects mentioned by residents are present at their posts.
 if(venue===0){
  for(let s of [-1,1]){
   const x=s*4.68
   solid(x,5.66,3.06,1.04)
   for(let i=-1;i<=1;i++){
    pipe(x+i*.99,.34,5.66,.124,.67,steel)
    slab(x+i*.99,.63,5.66,.94,.137,.93,0x226663)
    slab(x+i*.99,1.08,6.04,.94,.88,.12,0x226663).rotation.x=.098
    slab(x+i*.99,1.25,5.973,.53,.04,.025,bone)
   }
  }
  sign(-5.98,2.5,7.82,4.08,1.08,'00 ARRIVALS','STATUS    /    STANDBY',edge,PI)
  // The blue coat draped over the desk.
  slab(-2.64,1.109,-4.48,1.11,.098,.92,0x243f76)
  slab(-2.64,.79,-4.02,1.1,.61,.074,0x243f76)
  slab(-2.97,.76,-3.976,.27,.25,.018,0x4768a3)
 }
 if(venue===1){
  const x=-4.63,z=2.12
  solid(x,z,1.89,.88)
  slab(x,.94,z,1.89,.078,.89,brass)
  for(let s of [-1,1])for(let q of [-1,1])slab(x+s*.56,.46,z+q*.349,.055,1.1,.051,steel).rotation.z=s*.54
  for(let j=0;j<6;j++)slab(x+Math.sin(j)*.52,.999+j*.019,z,.51,.024,.33,bone).rotation.y=Math.sin(2*j)*.59
  pipe(x+.7,1.111,z,.15,.29,ink)
  for(let j=0;j<3;j++)pipe(x+.66+j*.04,1.26,z,.018,.292,steel).rotation.z=(1-j)*.23
 }
 if(venue===2){
  // Upright piano set between the booths, facing Conrad.
  const x=7.94,z=1.55
  solid(x,z,1.22,2.79)
  slab(x+.22,.933,z,.81,1.866,2.81,ink)
  slab(x+.17,1.89,z,.98,.073,2.93,oak)
  slab(x-.21,1.49,z,.12,.51,2.49,oak)
  slab(x-.35,.98,z,.68,.21,2.82,ink)
  for(let s of [-1,1])pipe(x-.56,.48,z+s*1.27,.14,.96,brass)
  for(let j=0;j<42;j++){
   let key=z+(j-20.5)*.063
   slab(x-.417,1.12,key,.47,.059,.06,0xf1dfbc)
   if(![2,6].includes(j%7))slab(x-.37,1.17,key+.031,.24,.062,.036,ink)
  }
  slab(x-.23,1.8,z,.11,.027,2.57,brass)
  for(let k=0;k<2;k++)slab(x-.301,1.43,z+.295*k,.016,.44,.28,bone)
  light(x-.93,2.17,z,0xffaf5a,3.08,3)
  pipe(-2.16,1.5,-4.86,.242,.51,0x295765)
  for(let i=0;i<7;i++){
   const ax=Math.sin(i*2.399),az=Math.cos(i*2.399)
   const y=1.96+i*.039
   pipe(-2.16+ax*.095,1.776,-4.86+az*.095,.018,.61,0x356249).rotation.z=-.33*ax
   mesh(ball,paint(i%2?0xdc3545:0xfea687),-2.16+ax*.186,y,-4.86+az*.186,.112,.119,.149)
  }
  sign(-7.9,2.64,-7.75,2.89,.63,'NIGHT DESK','ROOMS    /    EXT 01',edge)
 }
 if(venue===3){
  solid(-7.48,1.87,2.87,1.04)
  slab(-7.48,.77,1.87,2.82,.92,1.03,oak)
  for(let s of [-1,1])pipe(-7.48+s*1.05,.34,2.32,.63,.18,ink).rotation.x=hp
  for(let i=0;i<7;i++)for(let j=0;j<3;j++)mesh(ball,paint(i%3?0xea8f25:0x9a2f1c),-8.52+i*.239,1.34,1.53+.24*j,.213,.213,.226)
  pipe(-6.46,1.589,1.87,.397,.781,steel)
  pipe(-6.46,1.993,1.87,.419,.132,ink)
  sign(-7.48,.92,2.401,2.43,.53,'COFFEE','FRESH FRUIT  /  24H',gold)
 }
 if(venue===4){
  const x=3.93,z=-5.43
  consoleAt(x,z,2.45,.94,steel)
  panel(x+.13,1.001,z,1.04,.71,38).rotation.x=-hp
  for(let n=0;n<3;n++)pipe(x+.683+n*.125,1.047,z,.096,.71,bone).rotation.x=hp
  sign(-5.11,3.01,-5.33,3.27,.82,'LIFT 03','LOAD LIMIT    /    12 T',gold)
 }
 if(venue===5){
  for(let s of [-1,1]){
   slab(7.49*s,1.47,-5.03,1.37,2.94,1.13,ink);solid(7.49*s,-5.03,1.37,1.13)
   for(let j=0;j<2;j++){
    const y=.79+j*1.4
    pipe(7.49*s,y,-4.453,1.08,.154,steel).rotation.x=hp
    pipe(7.49*s,y,-4.357,.955,.139,ink).rotation.x=hp
    pipe(7.49*s,y,-4.267,.34,.069,brass).rotation.x=hp
   }
  }
  for(let i=0;i<2;i++){
   const x=2.69+i*.61
   pipe(x,1.167,-4.91,.551,.098,steel)
   pipe(x,1.223,-4.91,.51,.039,brass)
   pipe(x,1.253,-4.91,.11,.048,ink)
   for(let k=0;k<6;k++)pipe(x+Math.cos(k*hp*2/3)*.146,1.247,-4.91+Math.sin(k*hp*2/3)*.146,.112,.025,ink)
  }
 }

 light(-2.51,3.24,-1.18,main,11,7.4)
 light(3.29,3.49,-1.83,edge,13,8.05)
 light(-5.18,3.39,3.56,0xffcc93,13,6.98)
 light(5.18,3.03,3.07,0xb5def1,12,6)
 r.fill=light(0,2.56,3,0xffd6b3,2.54,3.67)
 batch16(r)
 let mirror=own(new Reflector(own(new T.PlaneGeometry(20,16)),{textureWidth:512,textureHeight:288,multisample:0,clipBias:.0004}))
 mirror.material.vertexShader=wm.vertexShader
 mirror.material.fragmentShader=wm.fragmentShader.replace('float rip=sin',outside?'float rip=sin':'float rip=0.*sin').replace('*.04)+off',outside?'*.036)+off':'*.013)+off').replace('.39+.48',outside?'.31+.42':'.17+.29')
 mirror.material.uniforms.phase={value:0};mirror.material.uniforms.pool17=wm.uniforms.pool17
 mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=2
 mirror.rotation.x=-hp;mirror.position.y=.006;r.sc.add(mirror);r.mirror=mirror
 // Reuse six rig topologies while each resident has an independent mixer, proportions,
 // dye profile, and articulated wearables. Portrait identity lives in the interview layer.
 const styles=[
  [1,0x158581,0xf0eee3,.966,.93,'ear'],[4,0xea6b24,0x8998a7,1.03,1.06,'harness'],
  [2,0xac4727,0xdcc4a6,.915,.94,'lens'],[3,0x405438,0x141e33,.97,1.08,'turban'],
  [1,0x1e3653,0xa87320,.935,1.04,'keys'],[3,0xd5a323,0x63717b,1.047,1.1,'cans'],
  [2,0x5c243d,0x63213b,.965,.958,'veil'],[4,0x16607a,0xba6541,.951,.915,'ear'],
  [2,0x28292a,0xda9942,1.001,.98,'gold'],[5,0x763637,0x97a0aa,1.04,1.095,'chain'],
  [1,0x526e83,0xf0e3c9,.914,.98,'mic'],[3,0xb38b5a,0x141517,.945,.97,'beret'],
  [1,0x1e3549,0xf78018,.985,1.02,'stripe'],[5,0x272f33,0x2a72eb,1.076,1.055,'radio'],
  [2,0x595e36,0xad161f,.959,.935,'wrap'],[4,0x454e30,0x1a2b3b,.992,1.02,'cap'],
  [1,0xb95923,0x303639,.952,.968,'seal'],[3,0x1f5545,0xfec32a,.988,1.15,'hardhat'],
  [2,0x183355,0xdda930,.938,.957,'wrap'],[4,0xe8991b,0x56667b,1.016,.93,'lens'],
  [1,0x522438,0x924728,.979,.96,'cans'],[3,0x485436,0xde7131,.943,.994,'lens'],
  [2,0x365274,0xb8b6b1,.968,.915,'cans'],[0,0xa7a7a1,0x146443,1.047,1.08,'tie']
 ]
 function resident(id,x,z,rotation){
  const [base,dye,trim,h,w,kit]=id<0?[0,0,0,1,1,'']:styles[id]
  const src=actors[base],info=src.userData
  let o
  src.userData={}
  try{o=copyRig(src)}finally{src.userData=info}
  o.visible=true
  let skin,bones={}
  o.traverse(m=>{
   if(m.isBone)bones[m.name]=m
   if(!m.isSkinnedMesh)return
   skin=m;own(m.skeleton)
   m.geometry=own(m.geometry.clone())
   if(id<0)return
   const old=m.material
   const mat=m.material=own(old.clone())
   mat.customProgramCacheKey=()=>'ward18-dye'
   mat.onBeforeCompile=pass=>{
    old.onBeforeCompile(pass)
    pass.uniforms.dye18={value:new T.Color(dye)}
    pass.uniforms.trim18={value:new T.Color(trim)}
    pass.fragmentShader='uniform vec3 dye18,trim18;\n'+pass.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float chest18=smoothstep(.528,.785,rest13.y)*(1.-smoothstep(1.44,1.522,rest13.y));
    float textile18=clamp(dot(diffuseColor.rgb,vec3(.22,.67,.11)),.001,.85);
    float piping18=1.-smoothstep(.002,.006,abs(rest13.y-1.274));
    vec3 pigment18=mix(dye18,trim18,piping18);
    vec3 threads18=mix(diffuseColor.rgb,pigment18*(.115+1.94*sqrt(textile18)),.81);
    diffuseColor.rgb=mix(diffuseColor.rgb,threads18,.94*chest18);`)
   }
  })
  // The source armatures share upright local head and chest axes.
  if(id>=0){
   const crown=bones.head,bib=bones.chest
   const accessory=(parent,g,c,x,y,z,w,h,d,lit=false)=>mesh(g,paint(c,lit),x,y,z,w,h,d,parent)
   const cap=(g,c,x,y,z,w,h,d,lit=false)=>accessory(crown,g,c,x,y,z,w,h,d,lit)
   const tab=(g,c,x,y,z,w,h,d,lit=false)=>accessory(bib,g,c,x,y,z,w,h,d,lit)
   const ear=(side,metal)=>{
    cap(tube,ink,side*.123,.049,.003,.097,.05,.097).rotation.z=hp
    cap(tube,metal,side*.155,.049,.003,.068,.023,.068).rotation.z=hp
    cap(tube,gold,side*.17,.049,.003,.021,.01,.021,true).rotation.z=hp
   }
   if(kit==='turban'||kit==='veil'){
    cap(ball,trim,0,.184,-.019,.29,.192,.3)
    for(let k=0;k<3;k++)cap(tube,trim,0,.147+k*.022,-.012,.282,.039,.302).rotation.z=(k%2?.12:-.13)
    if(kit==='veil'){
     cap(ball,trim,0,-.077,-.114,.286,.52,.206)
     tab(tube,trim,0,.108,.019,.356,.105,.318)
     tab(tube,steel,.107,.049,.177,.059,.018,.059).rotation.x=hp
    }
   }
   if(kit==='hardhat'||kit==='beret'||kit==='cap'){
    cap(ball,trim,0,.168,-.009,.307,.168,.309).rotation.z=kit==='beret'?.19:0
    cap(tube,trim,0,.142,kit==='beret'?-.002:.038,.291,.042,kit==='beret'?.293:.378)
    if(kit!=='beret')cap(box,brass,0,.173,.144,.071,.039,.013)
   }
   if(kit==='lens'||kit==='hardhat'){
    const y=kit==='hardhat'?.165:.091
    for(let s of [-1,1]){
     if(id===2){
      cap(own(new T.TorusGeometry(.046,.005,6,28)),trim,.053*s,y,.139,1,1,1)
     }else{
      cap(box,trim,.056*s,y,.132,.095,.069,.014)
      cap(box,0x202929,.056*s,y,.141,.08,.051,.009)
     }
     cap(box,trim,s*.106,y,.067,.01,.011,.144)
    }
    cap(box,trim,0,y,.134,.026,.006,.009)
   }
   if(kit==='ear'||kit==='mic'||kit==='stripe')ear(-1,trim)
   if(kit==='mic'||kit==='radio'){
    tab(box,ink,-.147,.023,.166,.079,.141,.047)
    tab(box,trim,-.147,.054,.194,.062,.026,.01,true)
    tab(tube,ink,-.121,.134,.16,.012,.14,.012)
   }
   if(kit==='wrap'||kit==='seal'||kit==='ear'&&id===0){
    for(let i=0;i<3;i++)tab(tube,trim,0,.084+.024*i,.014,.359-i*.023,.048,.302-i*.02).rotation.z=i%2?.048:-.056
    if(kit==='wrap')tab(box,trim,-.058,-.047,.17,.102,.289,.043).rotation.z=-.116
   }
   if(kit==='cans'){
    for(let q of [-1,1]){
     tab(tube,ink,q*.164,.06,.093,.154,.079,.154).rotation.z=hp
     tab(tube,trim,q*.21,.06,.093,.125,.019,.125).rotation.z=hp
    }
    tab(own(new T.TorusGeometry(.163,.014,7,26)),trim,0,.06,.086,1,1,1).rotation.x=hp
   }
   if(kit==='keys'||kit==='chain'){
    for(let i=0;i<4;i++){
     tab(tube,brass,.068+i*.021,-.028,.181,.01,.106-i*.017,.01)
     tab(box,brass,.07+i*.021,-.076+i*.009,.182,.018,.016,.013)
    }
    tab(own(new T.TorusGeometry(.036,.006,7,20)),brass,.1,.054,.18,1,1,1)
   }
   if(kit==='tie'){
    tab(box,trim,0,-.063,.165,.063,.327,.027)
    tab(box,trim,0,.109,.158,.064,.062,.049).rotation.z=.76
   }
   if(kit==='gold'||kit==='stripe'||kit==='harness'){
    for(let q of [-1,1]){
     tab(box,trim,.217*q,.075,.033,.128,.041,.25)
     if(kit==='harness')tab(box,steel,.146*q,-.103,.155,.074,.43,.042).rotation.z=-q*.148
    }
   }
   if([0,1,2,8,9,10,12,13,15,16,17,18,19,20,21,22,23].includes(id)){
    tab(box,ink,.116,-.035,.173,.092,.117,.013)
    tab(box,trim,.116,.002,.181,.081,.026,.009,true)
    tab(box,bone,.116,-.023,.181,.077,.01,.009)
   }
  }
  o.scale.set(w,h,w);o.position.set(x,.024,z);o.rotation.set(0,rotation,0);sc.add(o)
  let mix=new T.AnimationMixer(o),clips={}
  for(let k of ['Idle','Walk','Run','Talk'])clips[k]=mix.clipAction(info.actions[k].getClip())
  clips.Idle.play();mix.setTime(id<0?0:id*.73)
  const a={o,id,x,z,skin,mix,clips,name:'Idle',home:rotation,shadow:shade(x,z,1.46,1.19)}
  if(id<0){r.fabric=tailor(skin,0);return a}
  a.mark=mesh(own(new T.OctahedronGeometry(.101)),own(new T.MeshBasicMaterial({color:mint})),x,2.14*h,z,1,1,1)
  a.height=h
  return a
 }
 r.actor=resident(-1,r.x,r.z,PI)
 for(let [i,[x,z]] of sites.entries()){
  const a=resident(4*venue+i,x,z,x>0?-.49:.56)
  r.people.push(a);r.points.push([x,z]);solid(x,z,.38,.38)
 }
 const dots=r.dots=own(new T.InstancedMesh(tube,paint(gold,true),64));dots.count=0;dots.frustumCulled=false;sc.add(dots)
 r.beacon=mesh(own(new T.RingGeometry(.64,.664,48)),paint(gold,true),0,.031,0,1,1,1)
 r.beacon.rotation.x=-hp;r.beacon.visible=false
 pointLost18(r,own)
 grid16(r)
 return r
}
function dropWard18(){
 const r=ward18
 if(!r)return
 ward18=null
 for(let a of [r.actor,...r.people]){a.mix.stopAllAction();a.mix.uncacheRoot(a.o)}
 for(let x of r.owned)x.dispose()
 keys={}
}
function nearWard18(){
 const r=ward18
 if(!r)return -1
 const i=nearest16(r)
 return i<0?-1:r.people[i].id
}
function warpWard18(globalId){
 const r=ward18,a=r?.people.find(n=>n.id===globalId)
 if(!a)return false
 // Approach from the open side of the post. Align the listener with the speaker.
 let desired,best=-1
 for(const turn of [0,-.74,.74,-1.245,1.245,-1.68,1.68,2.6,-2.6,Math.PI]){
  const si=Math.sin(turn),co=Math.cos(turn)
  let reach=.4
  for(let d=.55;d<=4.7;d+=.1){
   if(!free16(r,a.x+d*si,a.z+d*co))break
   reach=d
  }
  if(reach<.98)continue
  const score=Math.min(4.45,reach)-Math.abs(turn)*.52
  if(score>best){
   best=score
   const l=Math.min(1.48,reach-.09)
   desired={x:a.x+l*si,z:a.z+l*co}
  }
 }
 if(!desired)return false
 r.x=desired.x;r.z=desired.z;r.yaw=Math.atan2(a.x-r.x,r.z-a.z);r.pitch=.08;r.focus=1
 r.actor.o.rotation.y=Math.PI-r.yaw;r.actor.o.position.set(r.x,.024,r.z)
 a.o.rotation.y=Math.atan2(r.x-a.x,r.z-a.z)
 r.actor.shadow.position.set(r.x,.023,r.z)
 return nearWard18()===globalId
}
function tickWard18(dt){
 const r=ward18
 if(!r)return
 dt=clamp(dt,0,.085);r.clock+=dt
 r.yaw+=axis12('arrowright','arrowleft')*2.13*dt
 let si=Math.sin(r.yaw),co=Math.cos(r.yaw),f=axis12('w','s')||axis12('arrowup','arrowdown'),b=axis12('d','a')
 let pace=keys.shift?4.64:2.57,speed=pace*dt/Math.max(1,Math.hypot(f,b))
 let dx=(f*si+b*co)*speed,dz=(b*si-f*co)*speed,x=r.x,z=r.z
 if(free16(r,x+dx,z))r.x+=dx
 if(free16(r,r.x,z+dz))r.z+=dz
 let moved=Math.hypot(r.x-x,r.z-z),walking=moved>.0001
 function action(a,k){
  if(k!==a.name){
   a.clips[a.name].fadeOut(.22)
   a.clips[k].reset().fadeIn(.21).play()
   a.name=k
  }
  return a.clips[k]
 }
 const near=nearWard18()
 const a=r.actor,clip=walking?keys.shift?'Run':'Walk':'Idle',act=action(a,clip)
 if(walking){
  a.o.rotation.y+=turn17(Math.atan2(dx,dz)-a.o.rotation.y)*(1-Math.exp(-dt*17))
  r.stride+=moved
  if(r.stride>(keys.shift?1.25:.84)){r.stride=0;fx16('step',.36)}
 }
 a.o.position.set(r.x,.024,r.z);a.shadow.position.set(r.x,.023,r.z)
 let closest=r.people.find(n=>n.id===near)
 advance17(a.o,a.mix,dt,{clip,act,look:closest&&!walking?closest:null})
 if(r.fabric)r.fabric(dt,a.o.rotation.y,walking?pace:0,silent)
 for(let p of r.people){
  const chosen=p.id===r.guide,active=near===p.id,dist=Math.hypot(r.x-p.x,r.z-p.z),t=r.clock+p.id*1.329
  const glance=dist<3.6
  const turn=glance?Math.atan2(r.x-p.x,r.z-p.z):p.home+.13*Math.sin(t*.63)
  p.o.rotation.y+=turn17(turn-p.o.rotation.y)*(1-Math.exp(-dt*4.4))
  const speaks=active&&t%4.3<1.78
  const pose=speaks?'Talk':'Idle',speech=speaks?.53+.33*Math.sin(t*13):0
  const reach=glance?0:Math.max(0,Math.sin(t*.85-.9))*.33
  advance17(p.o,p.mix,dt,{clip:pose,act:action(p,pose),look:glance?{x:r.x,y:1.6,z:r.z}:null,speech,reach,offset:p.id*1.48})
  p.mark.material.color.setHex(chosen?0xffc169:active?0xbbfffe:0x73cfc5)
  p.mark.position.y=1.94*p.height+.19+.061*Math.sin(2*t)
  p.mark.rotation.y=t*1.55
  p.mark.scale.setScalar(chosen?.91:active?.71:.46)
  p.mark.visible=r.hideMarkers!==true
 }
 tickFind18(r)
 r.dots.count=0
 if((r.seek>=0||r.guide>=0&&r.people.some(p=>p.id===r.guide)&&near!==r.guide)&&r.hideMarkers!==true){
  const trail=trail18(r),obj=new T.Object3D()
  obj.scale.set(.076,.009,.076)
  for(let i=0;i<trail.length&&r.dots.count<64;i+=3){
   obj.position.set(trail[i][0],.036,trail[i][1]);obj.updateMatrix()
   r.dots.setMatrixAt(r.dots.count++,obj.matrix)
  }
  r.dots.instanceMatrix.needsUpdate=true
 }
 r.beacon.visible=!!closest&&r.hideMarkers!==true
 if(closest)r.beacon.position.set(closest.x,.031,closest.z)
 r.fill.position.set(r.x+.57,2.43,r.z+.19)
 for(let [i,[l,e]] of r.lamps.entries())l.intensity=e*(1+.037*Math.sin(2.33*r.clock+i*.83))
 if(r.train)r.train.position.x=10.6*Math.sin(r.clock*.27)
 if(r.drizzle)r.drizzle.position.y=-(r.clock*9.23)%2.8
 r.live.forEach((o,i)=>o.scale.y=.12+.65*Math.sin(r.clock*3.82+i*4.68)**2)
 let reach=.2
 for(let l=.24;l<=2.99;l+=.08){
  const px=r.x-si*l,pz=r.z+co*l
  if(Math.abs(px)>9.69||Math.abs(pz)>7.65||r.blocks.some(([u,v,w,d])=>Math.abs(px-u)<w-.14&&Math.abs(pz-v)<d-.14))break
  reach=l
 }
 a.o.visible=reach>.95;a.shadow.visible=a.o.visible
 // Slide along the listener's shoulder when they face a contact.
 // A blocked side returns to the central camera instead of entering the wall.
 const facing=closest&&((closest.x-r.x)*si-(closest.z-r.z)*co)>.36
 r.focus=T.MathUtils.damp(r.focus||0,facing?1:0,7,dt)
 const gaze=r.focus
 reach=Math.min(reach,2.99-gaze*1.15)
 let shoulder=0
 for(let k=1;k<=10;k++){
  const shift=k*.093*gaze
  if(!free16(r,r.x-si*reach+shift*co,r.z+co*reach+shift*si))break
  shoulder=shift
 }
 let c=r.c;c.aspect=cam.aspect;c.fov=reach>.95?60-14*gaze:68;c.updateProjectionMatrix()
 c.position.set(r.x-si*reach+co*shoulder,1.65+.166*reach,r.z+co*reach+si*shoulder)
 c.lookAt(r.x+si*(2.31-gaze)+co*shoulder*.18,1.44+r.pitch,r.z-co*(2.31-gaze)+si*shoulder*.18)
 r.mirror.visible=cinema;r.mirror.material.uniforms.phase.value=r.clock
 grade12(r)
}
let pointerWard18
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!ward18||!canWalk18())return
 pointerWard18=e.pointerId;renderer.domElement.setPointerCapture(e.pointerId)
})
renderer.domElement.addEventListener('pointermove',e=>{
 if(!ward18||!canWalk18()||pointerWard18!==e.pointerId)return
 ward18.yaw+=e.movementX*.005;ward18.pitch=clamp(ward18.pitch-e.movementY*.006,-.78,.98)
})
renderer.domElement.addEventListener('lostpointercapture',()=>pointerWard18=null)
