// The Window Seat — service machines. Dimensions before fitting are in mm.
// Each wheel has four printed faces, two knurled rims and a sprung index.
function instrument26(k){
 if(!Number.isInteger(k)||k<0||k>5)throw RangeError('Unknown service machine')
 const extra=[],wheels=[],motion=[],callbacks=[]
 const titles=['Pier Six · Running stitch','Carillon · Companion press','Glasshouse · Portable monitor',
  'Rooftop kitchen · Order rail','Juniper · Pressure rig','Meridian · Interval projector']
 let light,shaft,crystal,film
 const assembly=evidenceWorks24(k,false,kit=>{
  const {root,model:g,moves,group,add,block,cyl,dial,ring,arc,oval,pipe,panel,rivet,corners,teeth,cog,lens,label,decal,texture,wear,inkline,rand,
   PI,H,A,cos,sin,sm,sat,V,ink,rubber,graphite,tin,silver,pearl,copper,gold,brass,green,teal,red,orange,aqua,ice,amber,scarlet,yellow,blue}=kit
  root.name=titles[k]
  const ox=0x49271c,porcelain=0xd7dfd5,soot=0x101920,mint=0x76b7ac,navy=0x112b43,pumpkin=0xc54721,blueblack=0x192633,
   stone=0xb1aa8d,mahogany=0x70251b,claret=0x761d26,cream=0xf9dba5,vermilion=0xf2421a,paper=0xffebc7,bronze=0x935529,lemon=0xffd449
  const fin=[0x144243,claret,0xe9dec3,0x0f4240,navy,blueblack][k],trim=[gold,brass,teal,brass,copper,silver][k]
  const pair=[-1,1]
  const pivot=(name,x,y,z,animate)=>{
   const node=group(g,name,x,y,z);motion.push(node);if(animate)moves.push((t,u)=>animate(node,t,sm(u)));return node
  }
  const axle=(p,col,x,y,z,r,w,n=32)=>cyl(p,col,x,y,z,r,w,1,0,H,r,n)
  function strip(p,x,y,z,width,count,color=ink,dy=8){
   for(let j=0;j<count;j++)block(p,color,x,y+j*dy,z,width,3,4)
  }
  function flange(p,x,y,z,r,c,count=10){
   ring(p,c,x,y,z,r,r*.095)
   for(let n=0;n<count;n++){
    const a=A*n/count
    rivet(p,x+sin(a)*r,y+cos(a)*r,z+r*.10,Math.min(5.3,r*.092))
   }
  }
  function pivNeedle(p,x,y,z,r,start,run,range,tint){
   dial(p,rubber,x,y,z,r+5,26);ring(p,tint,x,y,z+14,r,5)
   decal(p,x,y,z+14,r*1.96,r*1.96,texture('Readout '+range,384,384,(c,W,H)=>{
    c.fillStyle='#fdecc6';c.fillRect(0,0,W,H);c.translate(W*.5,H*.5)
    c.strokeStyle='#bb321a';c.lineWidth=17;c.beginPath();c.arc(0,0,161,-.82,.33);c.stroke()
    for(let j=0;j<=32;j++){
     const a=-1.95+3.9*j/32
     c.save();c.rotate(a);c.fillStyle='#1c2a2f';c.fillRect(-1.8,-170,j%4?2.8:5,j%4?14:29);c.restore()
     if(j%4===0)inkline(c,j/4,115*sin(a),-115*cos(a),42,35,'#0d1820')
    }
    inkline(c,range,0,82,185,41,'#191e20');c.translate(-W*.5,-H*.5);wear(c,W,H)
   }),0,true)
   const needle=group(p,range+' hand',x,y,z+17);motion.push(needle)
   block(needle,red,0,r*.27,0,3.8,r*1.05,2.4);dial(needle,copper,0,0,1,7,4)
   moves.push((t,u)=>{needle.rotation.z=start+run*sm(u)+.056*sin(14*t+run)*(.1+1-u)})
  }
  function tag(p,x,y,z,w,h,title,line,variant=0){
   block(p,paper,x,y,z,w,h,2)
   decal(p,x,y,z+1.2,w,h,texture(title,384,308,(c,W,H)=>{
    c.fillStyle=variant?'#bad6cd':'#ffebc3';c.fillRect(0,0,W,H)
    c.fillStyle='#8b321c';c.fillRect(15,15,W-30,62)
    inkline(c,title,W/2,48,W-46,39,'#ffead0')
    inkline(c,line,W/2,146,W-40,69,'#322920','Georgia')
    c.fillStyle='#442d22'
    for(let j=15;j<W-25;j+=5)c.fillRect(j,200,1+rand()*3,44)
    inkline(c,'27     •     SOUTH PORT',W/2,272,W-30,22,'#352b25')
    wear(c,W,H)
   }),0,false,false)
  }
  // Layered alloy feet, lacquer case, wear strips and grille.
  for(const s of pair)for(const v of pair){
   cyl(g,rubber,s*241,11,v*138,38,22,0);cyl(g,trim,s*241,24,v*138,36,9)
  }
  block(g,ink,0,40,0,593,34,377,0,13)
  block(g,trim,0,55,0,598,9,376,1,4)
  block(g,fin,0,97,0,589,84,368,1,17)
  block(g,trim,0,139,0,601,11,379,1,5)
  block(g,graphite,0,150,0,590,13,374,1,5)
  const shell=group(g,'Selector well',0,93,183)
  shell.rotation.x=-.18
  block(shell,soot,0,0,0,408,90,57,0,12)
  block(shell,tin,0,0,29,393,77,6,1,3)
  corners(shell,188,30,0,34,4.4)
  for(const s of pair){
   block(g,trim,s*254,98,185,51,62,10,1,4)
   for(let n=-2;n<=2;n++)block(g,ink,s*254+n*8,98,190,4,45,4,0,1)
   for(let n=0;n<12;n++)block(g,soot,s*294,91,63+n*8,6,39,4,0,0,-.19)
   rivet(g,s*217,68,184,4.5);rivet(g,s*217,126,184,4.5)
  }
  const atlas=texture('Porcelain numeral set',1024,256,(c,W,H)=>{
   for(let a=0;a<4;a++){
    c.fillStyle='#111f20';c.fillRect(a*256,0,256,256)
    c.fillStyle='#f8ebcb';c.fillRect(a*256+8,6,240,244)
    inkline(c,String(a+1),a*256+128,137,214,219,'#12232c')
   }
   wear(c,W,H)
  })
  const numbers=new T.MeshBasicMaterial({map:atlas})
  numbers.name='Screen printed figures';extra.push(numbers)
  for(let j=0;j<3;j++){
   const x=(j-1)*116
   block(shell,ink,x,0,33,103,71,16,0,6)
   const p=group(shell,'Channel '+(j+1),x,0,40)
   motion.push(p);wheels.push(p)
   axle(p,bronze,0,0,0,31,89)
   for(const s of pair){
    axle(p,trim,40*s,0,0,35,13)
    for(let n=0;n<28;n++){
     const a=A*n/28
     block(p,n%7===0?cream:tin,s*40,35*sin(a),35*cos(a),12,3,3,1,0,0,-a)
    }
    block(shell,soot,x,33*s,63,72,10,25,1,3)
    block(shell,amber,x,33*s,76,16,2.8,1.4,2)
   }
   for(let n=0;n<4;n++){
    const a=H*n,u=new T.PlaneGeometry(63,52),uv=u.attributes.uv
    for(let i=0;i<4;i++)uv.setX(i,(uv.getX(i)+n)*.25)
    add(p,0xffffff,0,31.4*sin(a),31.4*cos(a),u,numbers,-a)
   }
   for(const s of pair)block(shell,orange,x+s*52,0,51,4,23,6,2)
  }
  crystal=new T.MeshStandardMaterial({color:0x111c1b,emissive:0xf67628,emissiveIntensity:1.4,roughness:.2})
  crystal.name='Interlock status';extra.push(crystal)
  for(const s of pair){
   block(g,0xffffff,0,141,189*s,508,3.1,1.2,crystal)
   dial(g,graphite,213*s,97,188,12,9);dial(g,silver,213*s,97,195,9,7)
   dial(g,0xffffff,213*s,97,199,7,3,crystal)
  }
  // The lock slides a striped tab out of a slot in the right cheek.
  const flag=pivot('Proof tab',223,128,124,(p,t,u)=>{p.position.y=128+u*88})
  block(g,ink,223,157,124,114,8,13)
  block(flag,trim,0,-22,0,103,101,3,1)
  label(flag,0,0,2,99,38,'✓  SET','#103e37','#b3ffda')
  block(flag,k===2?amber:aqua,0,24,0,97,5,4,2)

  if(k===0){
   // Column, arm and bobbin driven by a common eccentric.
   panel(g,fin,0,159,-8,[[-210,219],[-181,243],[39,230],[111,240],[143,251],[187,245],[203,226],[201,56],[227,17],[243,0],[41,0],[82,38],[97,122],[77,159],[-132,163],[-168,122],[-210,132]],104,1,10)
   for(const y of [331,380])block(g,brass,-40,y,48,250,4,5,1,1)
   label(g,-31,355,49,201,37,'PIER   SIX','#122e31','#f9d78e',0,false)
   block(g,gold,152,242,50,56,131,8,1,6)
   strip(g,152,200,55,43,10,rubber,9)
   block(g,brass,-191,332,0,73,127,113,1,17)
   block(g,green,-190,338,57,60,99,9,1,4)
   for(const x of [-208,-190,-172])block(g,gold,x,341,63,4,62,3,1)
   dial(g,ink,-190,376,68,17,21);rivet(g,-190,376,80,9)
   axle(g,gold,211,355,0,23,145)
   const drive=pivot('Treadle flywheel',224,355,0,(p,t,u)=>p.rotation.x=.65+u*6*PI)
   const soar=group(drive,'Drive rim',0,0,0);soar.rotation.y=H
   ring(soar,brass,0,0,0,96,13);ring(soar,ink,0,0,0,104,9)
   for(let j=0;j<5;j++)block(soar,green,0,0,0,188,9,17,1,3,j*PI/5)
   axle(drive,brass,20,0,0,27,90);axle(drive,ox,27,82,0,11,65)
   for(const x of [94,151]){
    cyl(g,gold,x,449,-12,6,113)
    for(const y of [417,478])cyl(g,mahogany,x,y,-12,27,9)
    cyl(g,x===94?vermilion:pearl,x,447,-12,23,55,0)
    for(let n=0;n<15;n++)ring(g,x===94?red:stone,x,422+3.5*n,-12,23,1.1,0,H,24)
   }
   for(let x of [-190,-111]){ring(g,gold,x,433,23,12,4);cyl(g,brass,x,408,23,4,30)}
   pipe(g,scarlet,[[94,453,12],[-111,435,23],[-190,434,23],[-219,392,40],[-217,302,54],[-193,244,18],[-192,202,12]],1.4,2)
   block(g,tin,-181,161,0,125,10,181,1,4)
   block(g,ink,-204,218,21,8,106,15,1)
   block(g,silver,-193,182,25,35,7,63,1,3)
   const needle=pivot('Needle bar',-192,242,12,(p,t,u)=>p.position.y=242-35*(.5-.5*cos(u*A*3)))
   cyl(needle,silver,0,27,0,8,109);cyl(needle,silver,0,-34,0,1.7,34)
   const cuff=pivot('Cuff',-120,171,-50,(p,t,u)=>p.position.z=-50+u*128)
   block(cuff,navy,0,0,0,201,10,134,0,4)
   for(let m=-5;m<=5;m++)block(cuff,cream,-71,5.3,m*11,3,2,7)
   block(cuff,brass,19,5,0,75,4,77)
   label(cuff,19,8,0,71,58,'P • 6','#ffdeb3','#254455',-H)
   flange(g,154,364,54,47,gold,10)
   dial(g,claret,154,364,55,41,13);cog(g,154,364,64,34,17)
  }
  if(k===1){
   // Hand lever, gear train and paired paper carriage.
   block(g,fin,0,261,-28,464,206,164,1,19)
   block(g,trim,0,365,-28,494,19,180,1,6)
   block(g,fin,0,387,-28,462,32,164,1,9)
   label(g,0,387,55,290,24,'C A R I L L O N','#701927','#ffdbaa')
   block(g,brass,0,294,60,166,116,15,1,11)
   block(g,ink,0,294,69,149,95,11,0,7)
   for(let j=0;j<3;j++){
    const q=pivot('Transport wheel '+j,(j-1)*41,294+(j===1?11:0),83,(p,t,u)=>p.rotation.z=(j===1?-1:1)*u*A)
    cog(q,0,0,0,22,13)
   }
   for(const s of pair){
    const x=s*145
    cyl(g,cream,x,420,-18,44,54,0)
    for(let y of [401,445])cyl(g,bronze,x,y,-18,49,9)
    for(let n=0;n<8;n++)ring(g,stone,x,405+n*5,-18,43,1.4,0,H)
    cyl(g,brass,s*213,265,92,12,210)
    cyl(g,bronze,s*213,284,92,22,71)
    for(let n=0;n<8;n++)ring(g,gold,s*213,254+n*8,92,22,1.7,1,H,22)
    dial(g,ink,x,272,64,53,22)
    const seal=pivot('Stop stamp '+(s+1),x,272,79,(p,t,u)=>p.rotation.z=s*A*u)
    decal(seal,0,0,0,96,96,texture('Fare seal',256,256,(c,W,H)=>{
     c.fillStyle='#671821';c.fillRect(0,0,W,H);c.strokeStyle='#ffd892';c.lineWidth=4
     for(const r of [91,119]){c.beginPath();c.arc(128,128,r,0,A);c.stroke()}
     inkline(c,s===1?'II':'I',128,128,136,102,'#ffd892','Georgia')
     inkline(c,'PORT',128,193,95,24,'#ffd892');wear(c,W,H)
    }),0,true)
    ring(g,brass,x,272,80,51,6)
   }
   block(g,ink,0,224,85,237,73,57,0,8)
   block(g,gold,0,252,125,253,8,24,1,2)
   block(g,bronze,0,189,119,262,15,32,1,6)
   for(let n=0;n<26;n++)block(g,gold,-112+n*9,245,127,4,12,12,1,0,.15)
   for(const s of pair){
    const ticket=pivot('Claim '+(s+1),s*58,211,121,(p,t,u)=>{p.rotation.x=H*.91-u*.54;p.position.z=121+71*u})
    tag(ticket,0,0,0,107,79,'WINDOW',s<0?'13 A':'13 B',s>0)
   }
   axle(g,silver,231,314,-12,26,69)
   const lever=pivot('Stamp lever',259,314,-12,(p,t,u)=>p.rotation.x=.18+1.18*sin(PI*u))
   cyl(lever,gold,0,80,0,12,175);axle(lever,brass,0,169,0,13,42)
   axle(lever,mahogany,39,169,0,26,68)
   for(let j=0;j<4;j++)axle(lever,copper,11+j*18,169,0,26.5,3)
   corners(g,187,14,384,58)
  }
  if(k===2){
   // Portable tracing unit with a phosphor display and physical chart drive.
   block(g,fin,0,285,-21,516,257,199,0,27)
   block(g,teal,0,285,-83,521,253,26,0,13)
   block(g,ink,-60,299,80,335,187,24,0,12)
   block(g,teal,-60,299,92,326,177,7,0,3)
   block(g,soot,-60,299,98,311,165,10,0,5)
   const screen=texture('Cardiac trace',768,392,()=>{})
   decal(g,-60,299,104,302,154,screen)
   const c=screen.image.getContext('2d');let prev=-1
   callbacks.push((t,val,u)=>{
    const tick=Math.floor(t*20)
    if(tick===prev)return
    prev=tick
    c.fillStyle='#031f26';c.fillRect(0,0,768,392)
    c.fillStyle='#123c42'
    for(let y=0;y<392;y+=22)c.fillRect(0,y,768,1.5)
    for(let x=0;x<768;x+=22)c.fillRect(x,0,1.5,392)
    const wave=(t*168)%716
    for(let n=0;n<2;n++){
     c.strokeStyle=n?'#ffbf6b':'#79ffe7';c.lineWidth=4;c.beginPath()
     for(let x=0;x<=716;x+=2){
      const q=(x+29*n)%196
      const peak=(f,w)=>Math.exp(-((q-f)**2)/(w*w))
      const a=n?24*sin(x*.032)-21*peak(130,25):11*peak(25,14)-12*peak(53,6)+86*peak(65,5)-36*peak(76,9)+16*peak(119,19)
      const y=159+127*n-a*(u>.5?1:.65+.12*val[n])+2*sin(x*.042)
      if(x===0||(x>wave&&x<wave+39))c.moveTo(x+26,y);else c.lineTo(x+26,y)
     }
     c.stroke()
    }
    for(let j=0;j<3;j++)inkline(c,['ECG    II',u>.5?'SAVED':'TRACE','25 MM/S'][j],132+j*251,33,201,35,'#c7fff3')
    inkline(c,'PULSE   '+(u>.5?'72':72+val[0]),127,359,222,29,'#d0fff1')
    inkline(c,'AUX   '+(val[2]+1),595,359,205,29,'#aef3e9')
    screen.needsUpdate=true
   })
   strip(g,170,185,81,92,7)
   label(g,177,388,81,111,24,'GLASSHOUSE','#104542','#bdf3d7')
   for(let j=0;j<2;j++){
    const y=275+j*64
    dial(g,teal,174,y,80,29,16);dial(g,j?pumpkin:navy,174,y,103,23,34)
    block(g,cream,180,y+10,121,3,14,2,0,0,-.57);lens(g,220,y,82,10,j?amber:aqua)
   }
   for(let j=0;j<7;j++){
    block(g,j===0?scarlet:mint,-200+44*j,185,86,33,19,19,0,5)
    block(g,porcelain,-200+44*j,185,96,12,3,1)
   }
   for(const s of pair)cyl(g,tin,s*124,427,-34,13,66)
   axle(g,teal,0,456,-34,18,284)
   for(let n=-5;n<=5;n++)axle(g,graphite,n*17,456,-34,19,8)
   for(let j=0;j<3;j++){
    pipe(g,[orange,teal,ink][j],[[223,223+j*11,82],[257,231+j*16,107],[308+j*12,244+j*18,56],[316+j*11,368+j*10,0],[255,352,-28]],5,0)
    dial(g,[red,teal,rubber][j],222,220+j*13,91,6,24)
   }
   block(g,ink,-277,274,0,42,189,145,0,15)
   axle(g,pearl,-285,326,0,48,58)
   const paperFeed=pivot('Strip chart',-274,310,71,(p,t,u)=>{p.position.y=310-u*58;p.position.z=71+u*21})
   block(paperFeed,pearl,0,0,0,40,85,2)
   for(let j=0;j<21;j++)block(paperFeed,red,9*sin(j*1.3),j*4-40,1.5,7,1,.6)
  }
  if(k===3){
   // A sprung order rail, heat lamps, an enameled service bell and a thermal roll.
   block(g,teal,0,242,-54,548,165,150,1,13)
   block(g,brass,0,328,-54,557,20,151,1,8)
   block(g,pumpkin,0,344,-54,550,10,140,1,4)
   block(g,bronze,0,238,22,538,143,11,1)
   for(const s of pair){
    cyl(g,brass,s*247,328,-48,11,329)
    cyl(g,copper,s*247,437,-48,18,87)
    oval(g,gold,s*247,498,-48,21,21,21)
   }
   axle(g,brass,0,493,-48,11,507)
   axle(g,copper,0,448,73,11,518)
   for(let n=0;n<3;n++){
    const x=(n-1)*153
    pipe(g,brass,[[x,495,-48],[x,499,8],[x,480,51],[x,451,73]],7)
    cyl(g,teal,x,478,-50,22,33)
    cyl(g,mahogany,x,453,-50,21,27,1,0,0,59)
    cyl(g,amber,x,439,-50,54,6,2)
    const clip=group(g,'Clip '+n,x,448,73)
    block(clip,tin,0,-10,0,63,32,36,1,5)
    block(clip,pumpkin,0,-15,18,40,17,15,1,5)
    rivet(clip,0,-12,27,5)
    const bill=pivot('Food check '+n,x,440,73,(p,t,u)=>p.rotation.x=-.15+.08*sin(t*2.6+n)-.28*u)
    tag(bill,0,-57,-2,109,94,['01   KITCHEN','02   PICKUP','03   DINER'][n],['EGGS','TOAST','COFFEE'][n],n===1)
    block(g,green,x,275,30,145,78,12,0,4)
    for(let i=0;i<7;i++){
     block(g,soot,x+(i-3)*18,274,45,13,44,24,0,5)
     block(g,i===2||i===4?red:pearl,x+(i-3)*18,281,58,12,20,8,0,3)
    }
   }
   block(g,claret,-101,200,61,234,73,77,1,11)
   label(g,-101,199,101,206,43,'NIGHT   ORDERS','#621f22','#fff7ce')
   block(g,soot,-68,166,107,264,18,49,1,6)
   axle(g,stone,62,227,69,38,81)
   axle(g,porcelain,62,227,69,29,92)
   block(g,ink,63,234,106,94,16,25,1,4)
   const tail=pivot('Meal receipt',63,232,111,(p,t,u)=>{p.position.y=232-u*23;p.position.z=111+u*34;p.rotation.x=H-u*1.02})
   tag(tail,0,0,1,77,99,'NO CHARGE','TWO')
   const bell=group(g,'Counter bell',-235,161,111)
   cyl(bell,ox,0,9,0,46,18);oval(bell,gold,0,26,0,41,28,41)
   cyl(bell,bronze,0,55,0,8,21);oval(bell,copper,0,65,0,14,5,14)
   moves.push((t,u)=>bell.scale.y=1-.31*Math.sin(sm(u)*PI)**8)
   for(let n=0;n<5;n++)ring(g,silver,171,167+n*9,23,46,5,1,H)
   for(let n=0;n<4;n++)cyl(g,porcelain,171,169+n*9,23,44,8)
  }
  if(k===4){
   // Patinated diver's helmet with pressure interlock and hinged faceplate.
   cyl(g,bronze,0,169,-40,160,28,1,0,0,179,52)
   cyl(g,ox,0,194,-40,148,30)
   for(let n=0;n<3;n++)ring(g,gold,0,180+17*n,-40,150,9,1,H)
   for(let n=0;n<22;n++){
    const a=n*A/22
    cyl(g,silver,163*cos(a),189,-40+163*sin(a),6,12,1,0,0,7,6)
   }
   add(g,0xad582e,0,348,-49,new T.SphereGeometry(1,48,28).scale(160,172,157),1)
   for(const s of pair){
    const side=group(g,'Side port',s*141,354,-49);side.rotation.y=s*H
    dial(side,bronze,0,0,-4,88,40);dial(side,ink,0,0,18,72,11)
    flange(side,0,0,21,77,gold)
    for(let j=-2;j<=2;j++)block(side,brass,j*19,0,29,7,2*Math.sqrt(65**2-(19*j)**2),8,1,3)
    ring(side,copper,0,0,33,46,4)
    const xo=215*s
    cyl(g,brass,xo,215,-21,14,113)
    const ty=s>0?342:291
    cyl(g,gold,xo,ty-52,-21,9,ty-200)
    pivNeedle(g,xo,ty,5,s<0?59:52,s<0?1.3:-1.68,s<0?-1.52:1.48,s<0?'AIR':'TEST',brass)
    pipe(g,soot,[[xo,189,-21],[s*274,204,-16],[s*295,267,-58],[s*251,416,-104],[s*138,407,-88]],11)
    for(let j=0;j<5;j++)axle(g,gold,s*(151+j*10),408,-91,15,6)
   }
   pipe(g,brass,[[-77,473,-64],[-62,530,-63],[0,550,-63],[62,530,-63],[77,473,-64]],10)
   dial(g,copper,0,351,68,129,86)
   flange(g,0,351,122,122,brass,14)
   dial(g,soot,0,351,115,106,19)
   label(g,0,353,128,146,40,'JUNIPER','#072629','#f2e1b2')
   label(g,0,307,128,109,35,'SEAL  OK','#063633','#99ffee')
   const mask=pivot('Pressure hatch',0,477,145,(p,t,u)=>p.rotation.x=-1.12*u)
   axle(g,bronze,0,477,145,15,114)
   block(mask,bronze,0,-11,0,50,42,31,1,6)
   dial(mask,0x073442,0,-126,0,109,20,1,64)
   ring(mask,gold,0,-126,11,106,9)
   for(let j=-2;j<=2;j++){
    const lim=2*Math.sqrt(104**2-(j*34)**2)
    block(mask,bronze,j*34,-126,19,7,lim,9,1,3)
    block(mask,gold,0,-126+j*34,27,lim,8,9,1,3)
   }
   arc(mask,0x4ca1a7,0,-126,11,73,5,.32,1.67,1)
   arc(mask,ice,0,-126,11,69,1.6,1.16,.48,2)
   dial(g,ox,0,222,139,22,28);rivet(g,0,222,155,10)
  }
  if(k===5){
   // Twin spools, two drive paths, film gate, lens and a local tapered cone.
   block(g,ink,0,271,-21,432,222,183,1,15)
   block(g,green,-68,277,47,262,197,77,1,9)
   block(g,trim,-68,277,87,249,178,6,1,3)
   block(g,soot,-68,277,91,238,168,4)
   strip(g,-126,221,96,97,12,graphite,10)
   label(g,-118,337,99,132,26,'MERIDIAN','#efdbb1','#121e28',0,false)
   for(const s of pair){
    const x=150*s
    block(g,brass,x*.73,422,-67,34,168,21,1,4,-.6*s)
    dial(g,bronze,x,493,-18,27,143)
    const spool=pivot('Reel '+(s+1),x,493,26,(p,t,u)=>p.rotation.z=s*.27-u*PI*2.18-.26*sin(t*.46))
    dial(spool,ox,0,0,0,s<0?91:67,47)
    for(const f of pair){
     ring(spool,silver,0,0,f*26,124,8)
     ring(spool,tin,0,0,f*26,103,4)
     for(let n=0;n<6;n++){
      const a=n*A/6
      block(spool,f>0?stone:graphite,69*cos(a),69*sin(a),f*27,107,18,8,1,4,a)
      rivet(spool,105*cos(a),105*sin(a),f*27+5,4)
     }
     dial(spool,blueblack,0,0,f*27,36,12)
     dial(spool,copper,0,0,f*31,20,19)
    }
    rivet(spool,0,0,41,12)
    const idler=pivot('Sprocket '+(s+1),s*47-30,302,108,(p,t,u)=>p.rotation.z=s*A*u)
    cog(idler,0,0,0,22,16)
    pipe(g,mahogany,[[x-s*(s<0?91:67),493,14],[s*43,379,49],[s*47-30,323,104],[-6,242,112]],4)
   }
   block(g,ink,0,230,100,78,46,33,1,5)
   for(let y of [204,246])label(g,0,y,121,75,16,y===204?'24 FPS':'35 MM')
   const lensRing=pivot('Lens extension',116,261,83,(p,t,u)=>{p.position.z=83+35*u;p.rotation.z=PI*u})
   dial(lensRing,ink,0,0,0,92,65)
   for(const j of [0,1,2,3,4]){
    ring(lensRing,j%2?copper:brass,0,0,26+12*j,78-j*4,6)
    dial(lensRing,graphite,0,0,30+12*j,77-4*j,11)
   }
   for(let j=0;j<28;j++)block(lensRing,cream,68*cos(A*j/28),68*sin(A*j/28),57,9,2,3,1,0,A*j/28)
   ring(lensRing,brass,0,0,88,58,8)
   dial(lensRing,0x123c68,0,0,91,52,10)
   arc(lensRing,ice,0,0,98,39,4,.26,1.71,2)
   arc(lensRing,orange,0,0,98,46,2,2.25,2.07,2)
   film=new T.MeshStandardMaterial({color:0x27477b,metalness:.27,roughness:.12,emissive:0xffdf9a,emissiveIntensity:0})
   extra.push(film)
   dial(lensRing,0xffffff,0,0,98,32,3,film)
   // Additive falloff down the shaft. It sits outside the object's fitted bounds.
   shaft=group(lensRing,'Projection shaft',0,0,100)
   light=new T.PointLight(0xffcf87,0,.62,1.4)
   light.position.set(0,0,119);lensRing.add(light)
  }
 })
 const {root}=assembly
 const factor=Math.min(.63/assembly.width,.54/assembly.depth,.615/assembly.height)
 root.scale.setScalar(factor)
 if(shaft){
  const geo=new T.CylinderGeometry(138,34,624,42,1,true)
  geo.rotateX(Math.PI/2);geo.translate(0,0,312)
  const mat=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   side:T.DoubleSide,uniforms:{flux:{value:0}},vertexShader:'varying float dist;void main(){dist=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float dist;uniform float flux;void main(){float f=(1.-dist)*(1.-dist);gl_FragColor=vec4(1.,.73,.4,f*.17*flux);}'})
  const beam=new T.Mesh(geo,mat);beam.name='Lens bloom';shaft.add(beam);extra.push(geo,mat)
  callbacks.push((t,val,u)=>{
   const phase=(.94+.06*Math.sin(68*t))*u
   light.intensity=phase*.29;film.emissiveIntensity=phase*7.1
   mat.uniforms.flux.value=phase;beam.visible=phase>.001
  })
 }
 let previous=-1,amount=0
 const positions=[0,0,0],warm=new T.Color(0xff8026),cool=new T.Color(0x5fffdc)
 function step(t=0,values=[0,0,0],locked=false){
  const snap=previous<0||t<previous||t-previous>.8
  const dt=snap?0:Math.max(0,t-previous)
  previous=t
  for(let j=0;j<3;j++){
   const v=values[j]&3
   if(snap)positions[j]=v
   const delta=((v-positions[j]+2)%4+4)%4-2
   positions[j]+=Math.sign(delta)*Math.min(Math.abs(delta),dt*6.7)
   wheels[j].rotation.x=positions[j]*Math.PI/2
  }
  const to=locked?1:0
  if(snap)amount=to
  amount+=Math.sign(to-amount)*Math.min(Math.abs(to-amount),dt*1.12)
  assembly.step(t,amount)
  crystal.emissive.copy(warm).lerp(cool,Math.min(1,amount*3))
  crystal.emissiveIntensity=1.23+.85*Math.sin(amount*Math.PI)
  for(const f of callbacks)f(t,values,amount)
 }
 function dispose(){
  assembly.dispose()
  for(const m of extra)m.dispose()
  extra.length=0
  root.clear()
 }
 const size={width:assembly.width*factor,height:assembly.height*factor,depth:assembly.depth*factor}
 return {root,step,dispose,...size,wheels,motion}
}
