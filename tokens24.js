// The Borrowed Hour • personal objects for the twelve optional hand deliveries.
// Use the same articulated mesh builder, PBR surface batches and envelope as the evidence.
function token24(i){
 return evidenceWorks24(i,false,kit=>{
 const {root,model:g,moves,group,add,block,cyl,dial,ring,arc,oval,pipe,panel,rivet,corners,teeth,cog,lens,label,decal,texture,wear,inkline,rand,
  PI,H,A,cos,sin,sm,sat,V,ink,rubber,graphite,tin,silver,pearl,copper,gold,brass,green,teal,red,orange,aqua,ice,amber,scarlet,yellow,blue}=kit
 root.name=['Nell’s thimble','Scarlet scarf','White feather','Tunnel seeds','Greenhouse key','Folded star','Yellow helmet','Enamel bowl','Wedding bouquet','Room key','Gold visor','Flight gloves'][i]
 const wine=0x7d1d2e,rose=0xf28875,silk=0xfff7dc,fern=0x4f844d,lime=0xa9cc69,blueblack=0x132e49
 function leaf(p,x,y,z,w,h,roll,col=fern,tilt=0){
  const geo=new T.SphereGeometry(1,9,6)
  const pos=geo.attributes.position
  for(let j=0;j<pos.count;j++){
   const a=pos.getX(j),b=pos.getY(j),v=pos.getZ(j)
   pos.setXYZ(j,a*(1-b*.42)*w,b*h,v*w*.16+b*b*w*.44)
  }
  geo.computeVertexNormals()
  const normals=geo.attributes.normal
  for(let j=0;j<normals.count;j++){
   const n=V().fromBufferAttribute(normals,j)
   if(n.lengthSq()<1e-8)normals.setXYZ(j,0,Math.sign(pos.getY(j))||1,0)
  }
  add(p,col,x,y,z,geo,0,tilt,0,roll)
 }
 function thread(p,pts,r=3,col=red){
  pipe(p,col,pts,r,0,42)
 }
 function wrappedBox(p,y,W,H,D,c){
  block(p,c,0,y,0,W,H,D,0,9)
  for(let s of [-1,1])block(p,gold,W*.377*s,y,0,11,H+2,D+3,1,1)
 }
 function branch(p,x,y,z,tilt=.35,scale=1){
  const b=group(p,'Fern sprig',x,y,z);b.rotation.z=tilt;b.scale.setScalar(scale)
  pipe(b,fern,[[0,0,0],[3,68,4],[-8,146,0]],2,0)
  for(let u=0;u<8;u++)for(let a of [-1,1]){
   const size=1-u/11
   leaf(b,a*22*size-6*(u/7)**3,27+u*14,3,8*size,31*size,-a*.96,u%2?fern:lime)
  }
  leaf(b,-8,146,1,8,19,.07,lime)
  return b
 }
 function photo(p,x,y,z,w,h,orbital){
  block(p,pearl,x,y,z,w,h,5,0,2)
  decal(p,x,y+h*.037,z+2.7,w*.9,h*.82,texture(orbital?'Dawn print':'High water',480,450,(c,W,H)=>{
   const grad=c.createLinearGradient(0,0,0,H)
   grad.addColorStop(0,orbital?'#091827':'#35454f');grad.addColorStop(.55,'#bf7152');grad.addColorStop(.69,'#ffce79');grad.addColorStop(1,'#39495c')
   c.fillStyle=grad;c.fillRect(0,0,W,H)
   for(let n=0;n<130;n++){c.fillStyle='#ffebcb';c.fillRect(rand()*W,rand()*H,rand()*3,rand()*3)}
   const sun=c.createRadialGradient(151,251,11,151,251,157)
   sun.addColorStop(0,'#ffffd7');sun.addColorStop(.2,'#ffd46b');sun.addColorStop(1,'#ff620000')
   c.fillStyle=sun;c.fillRect(0,0,W,H)
   c.fillStyle='#fff3ca';c.beginPath();c.arc(151,251,31,0,A);c.fill()
   if(orbital){
    for(const [r,c0] of [[822,'#ffedb2'],[818,'#f59443'],[808,'#c5b1a7'],[799,'#496e8c'],[780,'#102e47']]){
     c.fillStyle=c0;c.beginPath();c.arc(437,1029,r,0,A);c.fill()
    }
    for(let n=0;n<48;n++){
     c.strokeStyle='#f0d8a22c';c.lineWidth=3+rand()*8;c.beginPath()
     const a=-1.82-rand()*.39;c.arc(437,1029,731+rand()*57,a,a+rand()*.22);c.stroke()
    }
   }else{
    for(let n=0;n<15;n++){
     const x=rand()*470,y=69+rand()*190
     c.fillStyle=n%2?'#203748':'#2e4853';c.fillRect(x,y,45,330-y)
     for(let t=y;t<300;t+=15){c.fillStyle=rand()>.5?'#ffc387':'#8eb0a9';c.fillRect(x+3,t,9,4)}
    }
    c.fillStyle='#284150';c.fillRect(0,305,W,145)
    for(let n=0;n<150;n++){c.fillStyle=rand()>.5?'#da8a54':'#698883';c.fillRect(rand()*W,305+rand()*140,rand()*62,3)}
    c.fillStyle='#102030';c.fillRect(335,20,36,H)
    c.fillStyle='#ce3021';c.fillRect(312,127,85,28);c.fillRect(364,147,21,95)
   }
   wear(c,W,H)
  }),0,false,false)
 }
 if(i===0){
  wrappedBox(g,24,357,47,215,blueblack)
  block(g,brass,0,54,0,346,14,201,1,5)
  block(g,teal,0,67,0,348,18,201,0,8)
  const spool=group(g,'Waxed spool',77,76,-25)
  cyl(spool,brass,0,103,0,30,218)
  for(let y of [10,184])cyl(spool,copper,0,y,0,68,20,0)
  for(let n=0;n<22;n++)cyl(spool,n%3?red:wine,0,25+n*7.2,0,55+rand()*3,8,0)
  cyl(spool,ink,0,213,0,12,10)
  block(spool,gold,37,195,0,39,3,7,1)
  const cap=group(g,'Dimpled thimble',-75,76,14)
  cyl(cap,brass,0,50,0,46,102,1,0,0,63,40)
  oval(cap,gold,0,101,0,46,10,46)
  for(let a=0;a<6;a++)for(let n=0;n<18;n++){
   const t=(n+a%2*.5)*A/18,r=58-a*1.99
   add(cap,copper,r*sin(t),31+a*12,r*cos(t),new T.SphereGeometry(1,8,5).scale(5,4,5),1)
  }
  for(let j=0;j<3;j++)ring(cap,gold,0,7+j*6,0,64-j,4,1,H)
  thread(g,[[126,240,-3],[139,179,48],[84,103,83],[6,82,54],[-11,90,70],[-65,90,87],[-116,87,75],[-121,81,92],[-81,51,112],[-57,19,113]],2.7)
  label(g,0,23,108,202,33,'NELL   /   No. 5')
  moves.push((t,o)=>{spool.rotation.y=2.5*o;cap.rotation.y=-.57*o})
 }
 else if(i===1){
  const frame=group(g,'High water',0,130,-39)
  frame.rotation.x=-.13;frame.rotation.z=.04
  block(frame,copper,0,0,0,233,261,24,1,8)
  photo(frame,0,0,14,210,238,false)
  const knot=group(g,'Slip knot',34,168,19)
  for(let j=0;j<4;j++)pipe(knot,j%2?red:wine,[[-66,10+j*10,-21],[-89,37+j*9,2],[-48,56+j*11,36],[44,50+j*12,33],[86,17+j*12,-1],[63,2+j*12,-23],[-66,10+j*10,-21]],14,0,40)
  for(let a of [-1,1]){
   const tail=group(knot,a<0?'Folded end':'Long end',a*25,11,46)
   const len=a<0?163:138
   for(let j=-4;j<=4;j++){
    const x=j*8,m=sin(j*1.97)
    thread(tail,[[x*.5,0,0],[x,-39,16],[x+a*18,-86,m*5+11],[x+a*28,-len+10,m*5+21]],6,j===-3||j===3?0xf7a552:j%3?red:wine)
    thread(tail,[[x+a*28,-len+10,m*5+21],[x+a*30,-len,m*5+22],[x+a*33,-len-9-rand()*8,m*5+26]],2.8,red)
   }
   moves.push((t,o)=>tail.rotation.z=a*(.13+.27*o+.031*sin(1.4*t)*sin(PI*o)))
  }
  for(let j=-2;j<=2;j++)oval(knot,j===1?wine:red,0,31+j*10,64,46,11,29,0,.67)
  moves.push((t,o)=>frame.rotation.z=.04-.093*o)
 }
 else if(i===2){
  wrappedBox(g,34,304,68,196,wine)
  block(g,ink,0,69,0,311,14,199,1,6)
  label(g,0,32,99,189,33,'THIRD CHAIR')
  for(let n=0;n<6;n++)block(g,pearl,0,78+n*3,0,185,3,122,0,0,0,0,.06*n)
  cyl(g,gold,-61,109,7,41,23)
  cyl(g,copper,-61,122,7,33,8)
  const plume=group(g,'Feather',-62,125,6)
  pipe(plume,pearl,[[0,0,0],[4,94,1],[10,187,-2],[51,268,-9]],3,0)
  for(let n=0;n<23;n++)for(let a of [-1,1]){
   const y=49+8.6*n,size=.23+.79*sin(PI*(n+1)/25),x=4+42*(y/269)**3
   leaf(plume,x+a*21*size,y,-1-n*.13,6.2*size+1,37*size,a<0?.69:-.93,n%4?silk:pearl,.06)
  }
  moves.push((t,o)=>plume.rotation.z=-.58+.29*o+.022*sin(t*1.7))
 }
 else if(i===3){
  wrappedBox(g,24,373,49,240,0x663e2c)
  block(g,ink,0,49,0,351,13,222,0,5)
  for(let j=0;j<57;j++)oval(g,j%3?brass:lime,rand()*278-139,59+rand()*4,rand()*79+12,7,4,10,0)
  const pack=group(g,'Seed packet',-41,60,-43)
  pack.rotation.x=-.106;pack.rotation.z=.06
  block(pack,pearl,0,92,0,161,184,16,0,6)
  block(pack,green,0,97,9,147,158,3)
  label(pack,0,35,11,131,24,'FERN   /   B7','#ffe5b8','#15423c')
  branch(pack,0,53,16,.04,.74)
  const flap=group(pack,'Waxed fold',0,178,9)
  panel(flap,0xc69e68,0,0,0,[[-79,0],[79,0],[0,-64]],3,0)
  dial(flap,red,0,-48,2,12,5)
  for(let j=0;j<3;j++){
   const b=branch(g,94,60,-26,j*.42-.78,1+j*.20)
   moves.push((t,o)=>b.rotation.z=j*.42-.78+sin(t+j)*.025-.09*o)
  }
  moves.push((t,o)=>flap.rotation.x=-3.02*o)
 }
 else if(i===4){
  wrappedBox(g,29,221,58,142,green)
  const k=group(g,'Roof key',0,37,4)
  block(k,brass,0,105,0,38,209,25,1,6)
  block(k,gold,-8,130,13,6,151,4,1)
  for(let j=0;j<5;j++)block(k,brass,20,31+j*17,0,40+j%3*17,13,21,1,3)
  ring(k,gold,0,255,0,61,11)
  ring(k,brass,0,255,0,42,6)
  dial(k,teal,0,255,0,39,14)
  for(const a of [-1,1])leaf(k,12*a,257,11,12,26,-a*.47,lime)
  pipe(k,brass,[[0,218,10],[1,249,15],[0,276,14]],2)
  for(let j=0;j<3;j++)block(k,gold,0,172+j*11,0,66,7,29,1,3)
  const tag=group(k,'Greenhouse tag',47,299,0)
  ring(tag,silver,12,4,0,18,3)
  block(tag,teal,20,-65,0,61,124,10,1,4)
  label(tag,20,-96,6,51,26,'17')
  leaf(tag,15,-45,10,13,35,.25,lime)
  label(g,0,28,72,148,30,'ROOF HOUSE')
  moves.push((t,o)=>{k.rotation.y=.45*o-.18;tag.rotation.z=.25+.77*o+.049*sin(t*2.1)})
 }
 else if(i===5){
  block(g,green,0,14,0,207,28,133,0,9)
  block(g,gold,0,28,0,182,6,112,1)
  const star=group(g,'Folded foil',0,173,0)
  const tri=(a,b,d,col)=>{
   const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...b],3))
   geo.computeVertexNormals();add(star,col,0,0,0,geo,0)
  }
  for(let j=0;j<5;j++){
   const a=H+A*j/5,br=a-PI/5,bl=a+PI/5,r=[178,183,172,178,167][j]
   const peak=[cos(a)*r,sin(a)*r,0],right=[cos(br)*74,sin(br)*74,0],left=[cos(bl)*74,sin(bl)*74,0]
   for(const sign of [-1,1]){
    const center=[0,0,sign*65]
    tri(center,right,peak,j%2?ice:silk)
    tri(center,peak,left,j%2?teal:yellow)
   }
   pipe(star,pearl,[peak,[peak[0]*.54,peak[1]*.54,31],[0,0,65]],1,0,6)
  }
  label(g,0,14,67,153,21,'PAPER   SKY')
  moves.push((t,o)=>{star.rotation.y=-.21+.7*o;star.rotation.z=.023*sin(t*1.61)})
 }

 else if(i===6){
  const shell=0xfac539
  add(g,shell,0,84,0,new T.SphereGeometry(1,36,18,0,A,0,H).scale(174,170,169),0)
  oval(g,yellow,0,73,45,193,20,203,0)
  oval(g,ink,0,61,42,185,15,196,0)
  add(g,shell,0,84,0,new T.SphereGeometry(1,28,14,0,A,0,H).scale(29,183,173),0)
  for(const a of [-1,1]){
   add(g,yellow,64*a,84,-4,new T.SphereGeometry(1,26,14,0,A,0,H).scale(15,171,145),0)
   block(g,graphite,167*a,71,-16,28,94,68,0,13)
   for(const dy of [-1,1])block(g,silver,170*a,71+dy*30,-16,30,9,71,1)
  }
  ring(g,ink,0,124,0,173,12,0,H)
  block(g,graphite,0,138,170,116,83,35,1,13)
  const lamp=group(g,'Work light',0,139,186)
  dial(lamp,tin,0,0,11,47,43)
  ring(lamp,silver,0,0,31,40,6)
  dial(lamp,pearl,0,0,32,33,5,2)
  for(let k=-2;k<=2;k++)block(lamp,graphite,k*15,0,37,4,Math.sqrt(1550-225*k*k)*2,5,1)
  block(g,graphite,0,68,237,110,32,22,0,5)
  label(g,0,68,249,101,25,'LOCK   9')
  moves.push((t,o)=>{lamp.rotation.x=.43*o-.12})
 }
 else if(i===7){
  cyl(g,blueblack,0,10,0,110,20,1)
  const profile=[[0,10],[107,10],[123,22],[158,60],[180,104],[191,143],[191,155],[184,155],[176,114],[153,70],[108,24],[0,24]]
  add(g,pearl,0,0,0,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),56),0)
  ring(g,blueblack,0,153,0,188,8,0,H)
  ring(g,blueblack,0,114,0,183,3,0,H)
  ring(g,green,0,104,0,181,4,0,H)
  for(let j=0;j<28;j++){
   const a=j*A/28
   block(g,green,165*sin(a),77,165*cos(a),16,27,6,0,1,0,.47,a)
  }
  cyl(g,0x83421f,0,127,0,178,12,0)
  for(let n=0;n<12;n++){
   const pts=Array.from({length:13},(_,k)=>{
    const a=k*A/12,r=30+n*8+18*sin(k*2.2+n)
    return [r*cos(a),136+4*sin(k+n),r*sin(a)]
   })
   thread(g,pts,3,pearl)
  }
  oval(g,pearl,-74,142,59,61,12,44,0)
  oval(g,yellow,-71,153,60,28,12,27,0)
  for(let n=0;n<12;n++)ring(g,lime,42+rand()*75,149,rand()*112-51,7+rand()*9,3,0,H+.14,14)
  const sticks=group(g,'Chopsticks',47,135,-22)
  for(let a of [-1,1])cyl(sticks,copper,a*17,93,-6,7,228,0,-.28,-.43-a*.045,3)
  moves.push((t,o)=>{sticks.rotation.z=.13*o;sticks.rotation.y=.22*o})
 }
 else if(i===8){
  const bouquet=group(g,'Arrangement')
  for(let n=0;n<27;n++){
   const a=n*2.4
   thread(bouquet,[[22*sin(a),6,19*cos(a)],[13*sin(a),111,12*cos(a)],[106*sin(a),199+29*sin(n),91*cos(a)]],3,n%3?fern:lime)
   leaf(bouquet,83*sin(a),175+28*cos(n),81*cos(a),24,67,-sin(a)*.85,n%3?fern:lime,cos(a)*.6)
  }
  const flowers=[]
  for(let n=0;n<13;n++){
   const a=n*2.4,r=35*Math.sqrt(n)
   const bloom=group(bouquet,'Blossom '+n,r*sin(a),317-r*.47,r*cos(a))
   bloom.rotation.x=-.57-.24*cos(a);bloom.rotation.y=.58*sin(a);bloom.rotation.z=a
   for(let j=0;j<8;j++){
    const b=j*A/8
    leaf(bloom,sin(b)*19,cos(b)*19,0,14,24,-b,n%3===0?rose:silk,.27*cos(b))
   }
   oval(bloom,yellow,0,0,7,12,12,10)
   pipe(bouquet,fern,[[0,131,0],[r*.5*sin(a),182,r*.5*cos(a)],[r*sin(a),317-r*.47,r*cos(a)]],3,0)
   flowers.push(bloom)
  }
  cyl(bouquet,wine,0,109,0,29,54,0)
  for(let a of [-1,1]){
   thread(bouquet,[[0,128,20],[a*56,148,32],[a*54,115,30],[0,119,31],[a*26,55,36],[a*32,22,55]],9,red)
  }
  oval(bouquet,red,0,117,33,20,14,11)
  moves.push((t,o)=>{
   bouquet.rotation.y=.73*o
   for(let n=0;n<13;n++)flowers[n].scale.setScalar(.86+.28*sm(o*1.4-n*.04))
  })
 }
 else if(i===9){
  wrappedBox(g,16,276,30,146,green)
  const token=group(g,'Valet tag')
  panel(token,gold,0,0,0,[[-54,16],[-109,103],[-56,223],[0,255],[56,223],[109,103],[54,16]],16,1,6)
  panel(token,blueblack,0,0,14,[[-47,26],[-96,103],[-48,213],[0,242],[48,213],[96,103],[47,26]],8,0)
  label(token,0,109,20,136,82,'07','#132338','#fbd59c')
  label(token,0,179,20,99,29,'LUCENT')
  rivet(token,0,46,20,9);rivet(token,0,222,20,8)
  ring(token,gold,0,261,0,44,7)
  const key=group(token,'Concierge key',38,274,16)
  ring(key,silver,21,-18,15,30,8)
  block(key,brass,21,-124,14,21,170,13,1,4)
  for(let j=0;j<4;j++)block(key,gold,32,-153-j*17,14,25+13*(j%2),11,17,1,2)
  moves.push((t,o)=>{key.rotation.z=.15+.58*o+.028*sin(2*t);token.rotation.y=.16*o-.08})
 }
 else if(i===10){
  const shell=group(g,'Flight shield',-48,0,-29)
  cyl(shell,graphite,0,19,0,114,38,1)
  oval(shell,ink,0,151,0,143,149,142,0)
  oval(shell,pearl,0,166,-26,149,149,135,0)
  for(let a of [-1,1]){
   block(shell,silver,138*a,157,-11,36,112,99,1,16)
   block(shell,orange,144*a,150,-11,34,27,104,0,7)
   dial(shell,graphite,132*a,175,41,22,13)
  }
  const visor=group(shell,'Sun shield',0,156,0)
  const shield=(color,r,arcSize,off,v,k)=>{
   const geo=new T.SphereGeometry(r,48,24,H-arcSize/2,arcSize,off,v)
   add(visor,color,0,0,0,geo,k)
  }
  shield(graphite,156,2.31,.65,1.68,1)
  shield(gold,159,2.12,.74,1.46,1)
  shield(0xf5d891,160,2.045,.82,.17,1)
  shield(0x875126,160,2.04,1.91,.20,1)
  const print=group(g,'Orbital sunrise',73,96,113)
  photo(print,0,0,0,188,169,true)
  moves.push((t,o)=>{
   visor.rotation.x=-.59*o
   print.position.x=73+70*o;print.rotation.z=.15-o*.23;print.rotation.y=-.14-.23*o
  })
 }
 else if(i===11){
  for(const a of [-1,1]){
   const glove=group(g,a<0?'L':'R',101*a,0,a*17)
   block(glove,graphite,0,31,0,159,61,103,0,16)
   block(glove,orange,0,66,0,145,22,91,0,7)
   block(glove,pearl,0,139,0,142,145,93,0,32)
   block(glove,tin,0,137,45,111,87,19,1,9)
   block(glove,ink,0,137,56,94,73,7,0,3)
   label(glove,0,137,60,76,53,a<0?'L':'R','#0c1925','#fcdfad')
   const thumb=group(glove,'Thumb '+a,-a*60,108,5);thumb.rotation.z=.63*a
   oval(thumb,pearl,0,39,0,27,65,31,0)
   oval(thumb,ink,0,85,0,23,29,23,0)
   for(let j=0;j<4;j++){
    const x=a*(j-1.5)*34,len=[90,103,97,78][j]
    const finger=group(glove,'Finger '+a+'/'+j,x,196,0)
    block(finger,pearl,0,len*.44,0,32,len,51,0,15)
    for(let u=0;u<2;u++)block(finger,graphite,0,len*(.21+u*.3),0,34,10,52,0,3)
    oval(finger,ink,0,len*.91,0,17,23,26,0)
    moves.push((t,o)=>finger.rotation.x=.075+o*(a<0?.41:.12)*(.9+.15*j))
   }
   for(let n=-1;n<=1;n++)block(glove,tin,n*21,35,53,11,35,4,1)
   moves.push((t,o)=>{glove.rotation.z=-a*(.10+o*.085);glove.position.x=a*(103+o*16)})
  }
 }
 })
}
