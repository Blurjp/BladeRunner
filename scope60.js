import * as T from 'three'

// Pocket comparator on the stern, isolated from the traversal camera.
// Use these lenses without an additional subtitle offset. All moving
// marks, the plate and the clue fit in the top two-thirds of the image.
const X=1300,Y=110,Z=-90,D=5.4,PI=Math.PI,tau=2*PI
const lenses=[[-.535,33.5],[-1.25,71.6]]
export function scopeView60(narrow=false){
 const [h,f]=lenses[narrow?1:0]
 return [X,Y+h,Z+D,X,Y+h,Z,f]
}
const W=3.28,H=W*7/16,pixel=W/2048,level=.027
const centers=[522,1024,1526],col=x=>(x-1024)*pixel,row=y=>level+(448-y)*pixel
const gold='#d4ad76'
function rand(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function paper(width,height,paint,seed=90451){
 const canvas=globalThis.document?.createElement?.('canvas')
 let context
 try{context=canvas?.getContext?.('2d')}catch{}
 if(!context?.createLinearGradient)return null
 canvas.width=width;canvas.height=height
 const c=context,r=rand(seed)
 function rect(color,...p){c.fillStyle=color;c.fillRect(...p)}
 function rule(color,weight,...p){
  c.strokeStyle=color;c.lineWidth=weight;c.beginPath()
  for(let i=0;i<p.length;i+=2)c[i?'lineTo':'moveTo'](p[i],p[i+1])
  c.stroke()
 }
 function blot(x,y,radius,color){
  const grad=c.createRadialGradient(x,y,0,x,y,radius)
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00')
  rect(grad,x-radius,y-radius,radius*2,radius*2)
 }
 function dot(color,x,y,radius){
  c.fillStyle=color;c.beginPath();c.arc(x,y,radius,0,tau);c.fill()
 }
 function grad(x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
 }
 function words(title,x,y,size,tint,limit,family='monospace'){
  c.font='bold '+size+'px '+family;c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=tint;c.fillText(title,x,y,limit)
 }
 function grain(amount=13){
  const p=c.getImageData(0,0,width,height),s=p.data
  for(let i=0;i<s.length;i+=4){
   const n=amount*(r()+r()-1)
   s[i]+=n;s[i+1]+=n;s[i+2]+=n
  }
  c.putImageData(p,0,0)
 }
 paint({c,r,width,height,rect,rule,dot,blot,grad,words,grain})
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return map
}

// Hand-printed cyan negative. Architectural lines are repeated on the
// amber slide, but only the main exposure carries the lamp information.
function merrow(trace=false){
 return paper(2048,896,({r,rect,rule,dot,blot,grad,words,grain})=>{
  if(!trace){
   rect(grad(0,0,0,896,'#162e46','#6a8a98','#255264','#0d2430'),0,0,2048,896)
   blot(1712,79,414,'#f1ac71a0')
   // Port lights sit beyond the edge of the print and behind the lift.
   for(let i=0;i<49;i++){
    const x=r()*2048,y=8+295*r(),w=21+r()*110
    rect(i%2?'#0b1928aa':'#162e3ecc',x,y,w,896)
    for(let j=0;j<11;j++)for(let k=0;k<6;k++){
     if(r()<.62)continue
     rect(r()<.69?'#87d8e6a4':'#e49960dd',x+k*w/7,y+j*32,4+r()*6,5+r()*8)
    }
   }
   for(let j=0;j<90;j++){
    const x=r()*2048,y=r()*410,h=r()*8
    blot(x,y,18+h*2,j%2?'#e7724a88':'#92dfff65');dot(j%2?'#ffb682b0':'#bef6ff90',x,y,1+h*.45)
   }
   for(const k of [-1,1]){
    const x=1024+k*448
    rect('#0b2031',x-163,80,326,50)
    for(let i=0;i<31;i++)rect('#25798e',x-140+i*9,86,3,33)
    for(const w of [-136,139]){
     rule('#101a23',9,x+w,81,x+w,18)
     blot(x+w,17,29,'#ff714d');dot('#ffd5b2',x+w,17,4.8)
    }
   }
   // Wet stone, glazed tiles, cast iron columns and riveted copper cornice.
   rect(grad(118,0,1892,0,'#0e1821','#305468','#133244','#335466','#122431'),168,137,1712,759)
   for(let j=0;j<43;j++)for(let i=0;i<23;i++){
    const x=219+i*74-(j%2)*38,y=148+j*18
    rect(r()>.4?'#14232d50':'#5a728646',x,y,72,16)
    rect('#00071450',x,y+15,72,1)
   }
   for(let i=0;i<950;i++){
    const x=199+r()*1642,y=149+r()*610
    rect(i%3?'#060f1952':'#93aaba36',x,y,1+r()*1.5,8+r()*128)
   }
   for(let i=0;i<7;i++){
    rect(i%2?'#406c78':'#0e2133',143-i*3,126+i*7,1762+i*6,7)
   }
   for(let i=0;i<128;i++){
    const x=166+i*13.42
    rect('#0c212d',x,179,8,18);rect('#526b70',x+1,178,3,16)
   }
   for(const y of [228,654,664,775,785,821]){
    rect('#030c16',202,y,1644,10);rect('#638392',205,y+1,1638,2)
   }
   for(const x of [279,773,1275,1769]){
    rect(grad(x-58,0,x+58,0,'#081521','#50737e','#19374a','#0a1926'),x-58,221,116,440)
    for(let i=0;i<7;i++){
     rect('#092331',x-43+i*13.35,248,7,369);rect('#74909b',x-43+i*13.35,248,1,372)
    }
    for(const y of [230,243,614,627,640])rect('#547783',x-58,y,116,5)
   }
   rect('#051924',734,85,580,136)
   rect('#467283',744,95,560,108)
   rect('#081a26',749,99,550,100)
   for(let i=0;i<31;i++)for(const y of [102,194])dot('#cb9e5b',761+17.5*i,y,2.1)
   blot(989,119,291,'#ffa76050')
   words('M E R R O W',1024,154,78,'#ffb56b',530,'Georgia,serif')
   words('M E R R O W',1024,149,78,'#ffefbe',530,'Georgia,serif')
   for(const x of centers){
    rect(grad(x-178,0,x+178,0,'#6a8890','#364f5c','#6e898c'),x-184,252,368,383)
    rect('#061726',x-176,258,352,366)
    rect('#152f3a',x-166,267,332,347)
    for(const k of [-1,1]){
     rect('#bb9c76',x+k*176,280,3,328)
     for(let j=0;j<11;j++)rect('#081622',x+k*195,291+j*27,12,16)
    }
    rect('#051422',x-211,623,422,22);rect('#6d919c',x-205,625,410,5)
    rect('#020c17',x-188,683,376,82)
    rect('#335461',x-185,686,370,76)
    rect('#0d2631',x-181,690,362,68)
    words(['LEFT','MIDDLE','RIGHT'][centers.indexOf(x)],x,728,68,'#d7efeb',319)
   }
   for(let i=0;i<10;i++){
    const x=233+i*161
    rect('#040f19',x,837,141,75)
    for(let j=0;j<8;j++)rect(j%2?'#5c7278':'#1f3542',x+8,844+j*6,125,2)
   }
   for(const k of [-1,1])for(let i=0;i<3;i++){
    const x=1024+k*(800+43*i)
    rect('#071822',x,0,10,896);rect('#d49b6b',x+4,0,2,896)
    for(let j=0;j<4;j++)rect('#a08f76',x-1,66+j*208,12,8)
   }
   blot(489,211,345,'#7ddae632');blot(1729,201,354,'#ffe0a638')
   grain(21)
   return
  }
  // Occluded outlines of the second hotel. It has its own emulsion
  // and plate thickness; no snapshots of the renderer are needed.
  for(const y of [133,157,222,640,662,780,827])rule('#ff972e',4,151,y,1897,y)
  words('M E R R O W',1024,149,78,'#ff9e42',530,'Georgia,serif')
  for(const x of centers){
   const a=x-179,b=x+179
   rule('#ffb665',9,a,626,a,258,b,258,b,626,a,626)
   rule('#e37421',5,a-14,641,a-14,236,b+14,236,b+14,641)
   rule('#f5aa54',4,a,343,b,343)
   for(let j=0;j<11;j++)for(const k of [-1,1])rect('#e47926',x+k*193,283+j*28,7,17)
   for(const k of [-1,1])rect('#e77e32',x+k*226,213,4,445)
  }
  for(let i=0;i<6;i++)rect('#f78427',i>2?1802+(i-3)*42:163+i*42,0,3,896)
  for(let j=0;j<3;j++)blot(300+j*703,531,351,'#ffd3812d')
 })
}
function glazing(id){
 return paper(448,466,({c,r,rect,rule,dot,blot,grad,grain})=>{
  const dark=id==='clear',fog=id==='steam'
  rect(grad(0,0,0,466,'#0f2633','#030b14','#081723'),0,0,448,466)
  // Interior details disappear in the steam and return in the cold room.
  if(!fog){
   for(let i=0;i<14;i++){
    const x=11+30*i
    rect(i%2?'#183443':'#233f4e',x,22,28,113)
    rect('#051420',x,51,29,4)
   }
   for(let j=0;j<7;j++){
    const y=158+22*j
    rule(dark?'#4e8695':'#38586f',5,19,y,412,y-43)
    rule('#0b2332',11,18,y+8,418,y-35)
   }
   rect('#020a11',33,398,318,21);rect('#214559',33,392,319,6)
   for(const x of [57,313])rect('#173141',x,417,16,54)
   rect('#06141d',88,337,63,55);rect('#385f6b',88,333,63,6)
   for(let i=0;i<11;i++){
    const x=320+i*11
    rect(i%2?'#234254':'#142631',x,80,12,287+r()*67)
   }
   if(!dark)rect('#60889999',0,0,448,466)
   else{
    // The blind cord is slack. A hand rests on the inside ledge.
    rule('#bac6ae',3,72,117,76,297,80,343)
    dot('#0d1c26',80,342,13);dot('#dcbd82',80,339,9)
    blot(145,221,190,'#ec732189');blot(145,221,102,'#fc8226cb')
    blot(145,221,51,'#ffe48b');dot('#fff9c3',145,221,30);dot('#ffffef',145,220,21)
    rect(grad(0,381,0,441,'#b48e68','#253746','#0a1420'),20,381,410,60)
    function cloth(color,...a){
     c.beginPath();c.moveTo(a[0],a[1])
     for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])
     c.closePath();c.fillStyle=color;c.fill()
    }
    cloth('#17252f',122,386,210,359,362,361,372,400,155,395)
    cloth(grad(0,281,0,391,'#fedda1','#cf8657','#713923'),
     307,299,331,358,270,366,226,374,197,388,182,387,
     179,382,149,388,138,384,138,378,151,369,189,339,
     232,321,273,313)
    rule('#f4b778',6,146,374,191,338,232,322,269,315)
    rule('#5d3527',5,155,384,197,356,213,350)
    rule('#5d3527',5,178,383,206,367,220,364)
    cloth(grad(358,265,413,341,'#9db5ad','#263d48','#10232f'),
     310,284,444,206,449,327,351,358)
    cloth(grad(295,305,323,352,'#fff5be','#beae88'),269,300,332,273,363,354,300,375)
    cloth('#11171d',286,292,307,283,338,363,317,369)
    rule('#f5d88e',5,269,302,300,375)
   }
  }else{
   rect(grad(0,0,329,466,'#497784','#b7d2cf','#83adba','#42747e'),0,0,448,466)
   for(let i=0;i<374;i++)blot(448*r(),466*r(),26+r()*140,r()>.45?'#cae2da2b':'#345e7024')
   for(let i=0;i<1207;i++){
    const x=r()*448,y=r()*466,d=.7+r()**4*4
    dot('#45637534',x,y,d);dot('#d6fafd58',x+.13,y+d*.54,d*.5)
    if(i%56===0)rule('#28586f44',d,x,y,x+.91,y+34+r()*105)
   }
   blot(223,198,189,'#d7f2ef5e')
  }
  for(const x of [3,429]){
   rect('#091521d7',x,0,18,466);rect('#f0d098',x+8,0,3,466)
  }
  for(const y of [3,104,451]){
   rect('#0c1a29e5',0,y,448,16);rect('#b3966f',0,y+12,448,3)
  }
  for(let i=0;i<45;i++){
   const x=36+r()*344
   rule('#d2faff1c',r()*2,x,0,x-12,466)
  }
  blot(43,35,260,'#aadfed49');grain(16)
 })
}

// Leather board, an engraved engine-turned brass land and a film of
// blown spray across the glass. All textures are immutable after assembly.
function bench(){
 return paper(1152,704,({r,rect,grad,blot,dot,grain})=>{
  rect(grad(0,0,8,704,'#080c13','#304552','#d6925b','#152832','#040c12','#02080e'),0,0,1152,704)
  for(let i=0;i<43;i++){
   const x=r()*1152,y=188*r()+128,rad=r()*24+4
   blot(x,y,rad*2.4,i%2?'#ffc7864c':'#64dfef54');dot(i%2?'#ffd1863d':'#9af9ff33',x,y,rad)
  }
  for(let i=0;i<221;i++){
   const x=r()*1152,y=r()*155+312
   rect('#f8954545',x,y,12+r()*79,1+r()*5)
  }
  grain(11)
 })
}
function oil(){
 return paper(768,384,({r,rect,grad,rule,blot,grain})=>{
  rect(grad(0,0,697,217,'#926d4d','#d7b277','#af7353','#f1c785','#ac7d51','#8f6348'),0,0,768,384)
  for(let i=0;i<1230;i++)rect(i%2?'#4a251424':'#e5d7ad18',r()*768,r()*384,r()*541+9,r()*1.6)
  for(let i=0;i<88;i++){
   const x=r()*768,y=r()*384
   rule('#462a1d63',r()*1.1,x,y,x+27*r(),y-35*r())
   blot(x,y,16+r()*67,'#17524629')
  }
  grain(34)
 })
}
function gauge(){
 return paper(2048,136,({rect,rule,words,grad,grain})=>{
  rect(grad(0,0,0,136,'#02090c','#19313a','#142630','#061017'),0,0,2048,136)
  for(let k=-20;k<=20;k++){
   const x=1024+26*k
   rule(k===0?'#a3ffff':'#e7b66d',k%4===0?5:2,x,10,x,k%4===0?74:29)
  }
  for(let j=-4;j<=4;j++)words(String(Math.abs(j)),1024+104*j,103,46,j?'#dfc79c':'#94fbf2',63)
  words('A   /   FIXED',231,72,51,'#9beee9',391)
  words('B   /   SLIDE',1817,72,51,'#f5b674',391)
  grain(12)
 })
}
function water(){
 return paper(1280,560,({r,grad,blot,rect,rule,dot})=>{
  for(let i=0;i<900;i++){
   const x=r()*1280,y=r()*560,h=.55+r()**5*7
   dot('#051c3445',x,y,h)
   dot('#aacbd349',x+.32,y-1,h*.89)
   dot('#ccffffd7',x+h*.41,y+h*.46,h*.238)
   dot('#10253878',x-h*.27,y-h*.41,h*.34)
   if(i%27===0)rule('#c8e7f137',h*.49,x,y,x+4,y-33-r()*78)
  }
  blot(63,51,189,'#b7eeff83')
  rect(grad(0,0,1280,0,'#accaff50','#7ceffd00','#ffffff00','#ffe79c44'),0,0,1280,560)
 })
}
function dial(){
 return paper(512,512,({rect,dot,rule,words,grain})=>{
  dot('#161f22',256,256,251)
  for(let i=0;i<52;i++){
   const a=i*tau/52,r=i%4===0?164:189
   rule(i%4?gold:'#ffecca',i%4?3:7,256+r*Math.sin(a),256-r*Math.cos(a),256+218*Math.sin(a),256-218*Math.cos(a))
  }
  dot('#b6966e',256,256,133);dot('#152125',256,256,126)
  words('12',256,236,98,'#eccf9e',191,'Georgia,serif')
  words('No. 4',256,308,37,'#e4b587',177)
  rect('#fc6a27',248,48,16,63)
  grain(18)
 })
}
function trim(){
 return paper(2048,126,({words,grad,rect,rule,grain})=>{
  rect(grad(0,0,0,126,'#192b37','#050e15','#172128'),0,0,2048,126)
  for(const y of [6,120])rule('#d3a777',3,12,y,2036,y)
  words('W R E N',251,66,64,'#d7af7b',364,'Georgia,serif')
  words('S T E R E O S C O P E',1024,66,59,'#ebe6bd',941)
  words('Nº   04',1798,66,65,'#d7af7b',354,'Georgia,serif')
  grain(11)
 })
}

export function makeScope60(){
 const all=new Set(),keep=x=>(all.add(x),x)
 const root=new T.Group()
 root.name='Wren / pocket stereoscope';root.position.set(X,Y,Z)
 const node=(p,name,x=0,y=0,z=0)=>{
  const g=new T.Group();p.add(g);g.name=name;g.position.set(x,y,z);return g
 }
 const face=node(root,'Brass viewer'),frame=node(face,'Blackened hood')
 const cube=keep(new T.BoxGeometry()),quad=keep(new T.PlaneGeometry())
 function add(p,name,g,m,x=0,y=0,z=0){
  const o=new T.Mesh(keep(g),m);o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 function box(p,m,x,y,z,w,h,d,angle=0,name='Cast detail'){
  const o=add(p,name,cube,m,x,y,z);o.scale.set(w,h,d);o.rotation.z=angle
  return o
 }
 function flat(color,extra={}){return keep(new T.MeshBasicMaterial({color,fog:false,toneMapped:false,...extra}))}
 function metal(color,roughness=.51,metalness=.53,extra={}){
  return keep(new T.MeshStandardMaterial({color,roughness,metalness,fog:false,...extra}))
 }
 function film(texture,fallback,options={}){
  return texture?flat(0xffffff,{map:keep(texture),...options}):flat(fallback,options)
 }
 function card(p,name,mat,x,y,z,w,h){
  const o=add(p,name,quad,mat,x,y,z);o.scale.set(w,h,1);return o
 }
 const patina=oil()
 if(patina)keep(patina)
 const brass=metal(0xf2e0bd,.47,.46,{map:patina}),edge=metal(0xf2ba72,.29,.46)
 const bronze=metal(0xa56e41,.65,.47),bark=metal(0x171c21,.65,.36),steel=metal(0x344650,.36,.54)
 const black=flat(0x070e16),shadow=flat(0x12222a),silver=metal(0xbcc4c5,.33,.39)
 const glint=flat(0xded4ad),blue=flat(0x9ef9f4),warm=flat(0xffad39)
 function lathe(p,name,mat,x,y,z,r,d){
  const o=add(p,name,new T.CylinderGeometry(r,r,d,44),mat,x,y,z)
  o.rotation.x=PI/2;return o
 }
 function rim(p,m,x,y,z,r,d){
  return add(p,'Rolled lip',new T.TorusGeometry(r,d,7,62),m,x,y,z)
 }
 function border(name,w,h,r,a,b,ri,mat,z,depth){
  function round(path,w,h,r){
   const x=w/2,y=h/2
   path.moveTo(-x+r,-y);path.lineTo(x-r,-y);path.quadraticCurveTo(x,-y,x,-y+r)
   path.lineTo(x,y-r);path.quadraticCurveTo(x,y,x-r,y)
   path.lineTo(-x+r,y);path.quadraticCurveTo(-x,y,-x,y-r)
   path.lineTo(-x,-y+r);path.quadraticCurveTo(-x,-y,-x+r,-y)
   return path
  }
  const path=round(new T.Shape(),w,h,r)
  path.holes.push(round(new T.Path(),a,b,ri))
  return add(frame,name,new T.ExtrudeGeometry(path,{depth,bevelSegments:2,bevelSize:.009,bevelThickness:.009}),mat,0,level,z)
 }
 card(root,'Port beyond the rail',film(bench(),0x081625),0,0,-1.8,29,16)
 for(const k of [-1,1]){
  box(frame,bark,k*1.973,-.955,-.227,.196,2.81,.124,k*.194)
  box(frame,bronze,k*1.899,-1.14,-.155,.009,2.058,.03,k*.194)
 }
 border('Leather bellows',4.354,2.107,.36,3.174,1.375,.22,bark,-.284,.335)
 border('Machined hood',4.251,2.006,.318,3.166,1.369,.213,brass,.043,.079)
 border('Inlaid rib',4.192,1.955,.288,4.136,1.898,.238,bronze,.125,.01)
 border('Eyepiece bevel',3.44,1.557,.278,3.126,1.351,.172,steel,.121,.053)
 border('Optical land',3.305,1.482,.208,3.144,1.362,.164,edge,.174,.027)
 border('Enamel seal',3.23,1.408,.192,3.081,1.295,.138,bark,.201,.022)
 card(frame,'Stamped maker',film(trim(),0x243542),0,.864,.141,2.95,.182)
 const base=card(face,'Left exposure / Merrow',film(merrow(),0x243d50),0,level,-.163,W,H)
 const fluids={clear:film(glazing('clear'),0x0a1524),steam:film(glazing('steam'),0xa5d0d0),closed:film(glazing('closed'),0x345060)}
 const rooms=centers.map((center,i)=>{
  const p=card(face,'Room '+(i+1),fluids.closed,col(center),row(441),-.149,336*pixel,350*pixel)
  // The Node path has no canvas and retains real point indicators.
  const light=add(face,'Occupant '+(i+1),new T.CircleGeometry(.035,28),flat(0xffec98),col(center-59),row(432),-.144)
  return {p,light}
 })
 const exposure=film(merrow(true),0xe99645,{blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.69})
 const slide=node(face,'Right amber carriage',0,0,-.064)
 const print=card(slide,'Right exposure / Merrow',exposure,0,0,0,W,H)
 print.renderOrder=2
 // A small actual wire platform in front of the print. The green coat
 // hangs from the cross rail, rather than being stamped onto the wall.
 const lift=node(face,'Steel cradle',-1.27,-.086,-.112)
 const pine=metal(0x216f4f,.89,.03),leaf=metal(0x469664,.68,.06),seam=metal(0x103c2a,.8,.16)
 for(const k of [-1,1]){
  box(lift,steel,k*.156,.182,.012,.009,1.031,.012)
  box(lift,glint,k*.153,.161,.016,.002,1.024,.008)
  box(lift,silver,k*.147,-.091,.041,.008,.236,.014)
  box(lift,bronze,k*.145,.175,.042,.026,.044,.03)
 }
 box(lift,bronze,0,.13,.013,.327,.015,.019)
 box(lift,steel,0,-.207,.055,.387,.042,.113)
 for(const y of [-.158,-.108,-.028])box(lift,silver,0,y,.089,.341,.006,.006)
 for(let i=-3;i<=3;i++)box(lift,brass,i*.051,-.179,.082,.023,.028,.007,-.29)
 const coat=node(lift,'Green work coat',0,.093,.042)
 rim(coat,edge,0,.031,.002,.018,.003)
 const shape=new T.Shape()
 shape.moveTo(-.025,.016)
 for(const [x,y] of [[-.085,-.008],[-.063,-.117],[-.077,-.271],[.079,-.272],[.062,-.117],[.084,-.008],[.026,.016]])shape.lineTo(x,y)
 shape.closePath()
 add(coat,'Gabardine',new T.ExtrudeGeometry(shape,{depth:.012,bevelSize:.004,bevelThickness:.003,bevelSegments:2}),pine)
 for(const k of [-1,1]){
  box(coat,leaf,k*.088,-.087,.012,.043,.193,.026,k*.184)
  box(coat,leaf,k*.026,-.019,.023,.029,.073,.011,-k*.438)
  box(coat,seam,k*.041,-.203,.013,.009,.131,.008,k*.047)
  box(coat,leaf,k*.043,-.148,.018,.046,.016,.008)
  box(coat,glint,k*.103,-.152,.031,.04,.007,.005,k*.184)
 }
 for(let j=0;j<4;j++)box(coat,edge,.002,-.068-j*.038,.021,.009,.009,.007)
 // Hand-ground convex loupe with an antireflective tint on its bevel.
 const curve=keep(new T.PlaneGeometry(3.17,1.352,46,21))
 const pos=curve.attributes.position
 for(let j=0;j<pos.count;j++){
  const a=pos.getX(j)/1.59,b=pos.getY(j)/.676
  pos.setZ(j,.092*(1-a*a)*(1-b*b))
 }
 curve.computeVertexNormals()
 const lensMat=metal(0x477895,.21,.42,{transparent:true,opacity:.096,depthWrite:false})
 const glass=add(face,'Ground glass loupe',curve,lensMat,0,level,-.023)
 glass.renderOrder=3
 const drops=film(water(),0x9bb5c2,{transparent:true,opacity:.5,depthWrite:false})
 const mist=add(face,'Rain on the loupe',curve,drops,0,level,-.017)
 mist.renderOrder=4
 const gradations=film(gauge(),0x0d1a21)
 card(frame,'Engraved registration rail',gradations,0,-.822,.146,2.974,.197)
 const notch=2.974*104/2048
 // Cyan points down. Sliding amber points up. Their tips touch at zero.
 function arrow(p,name,x,y,z,mat,up){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(up?
   [-.047,-.067,0,.047,-.067,0,0,0,0]:[-.047,.067,0,0,0,0,.047,.067,0],3))
  return add(p,name,g,mat,x,y,z)
 }
 const fixed=node(face,'Fixed witness',0,-.701,.246)
 box(fixed,steel,0,.047,-.019,.157,.116,.026)
 arrow(fixed,'Cyan index',0,0,0,blue,false)
 const mover=node(face,'Moving witness',0,-.701,.246)
 box(mover,bronze,0,-.052,-.014,.137,.09,.021)
 const pointer=arrow(mover,'Amber index',0,0,0,warm,true)
 for(const k of [-1,1]){
  box(mover,edge,.049*k,-.097,-.027,.015,.035,.017)
  box(frame,bronze,1.666*k,-.812,.155,.231,.145,.02)
  box(frame,bark,1.666*k,-.812,.171,.192,.113,.028)
 }
 const matched=flat(0xb4ffcd)
 const dialMat=film(dial(),0x132028)
 const gear=[]
 const knurlGeo=keep(new T.BoxGeometry(.012,.045,.035))
 const matrix=new T.Object3D()
 const beads=keep(new T.InstancedMesh(keep(new T.SphereGeometry(1,8,6)),metal(0x84c7df,.12,.25,{transparent:true,opacity:.37,depthWrite:false}),16))
 beads.name='Rivulets';beads.renderOrder=5;beads.frustumCulled=false;face.add(beads)
 for(const k of [-1,1]){
  const stem=node(frame,'Objective barrel',k*1.856,.045,.187)
  lathe(stem,'Rolled bearing',brass,0,0,.007,.315,.098)
  rim(stem,bronze,0,0,.065,.316,.027)
  lathe(stem,'Bakelite grip',bark,0,0,.098,.281,.136)
  rim(stem,edge,0,0,.143,.243,.027)
  const dialNode=node(stem,'Adjusting wheel',0,0,.177)
  gear.push(dialNode)
  const teeth=keep(new T.InstancedMesh(knurlGeo,brass,79))
  for(let i=0;i<teeth.count;i++){
   const a=i*tau/teeth.count
   matrix.position.set(.277*Math.sin(a),.277*Math.cos(a),-.027)
   matrix.rotation.z=-a;matrix.updateMatrix();teeth.setMatrixAt(i,matrix.matrix)
  }
  dialNode.add(teeth)
  add(dialNode,'Focus ring',new T.CircleGeometry(.246,58),dialMat)
  for(const j of [-1,1]){
   const x=1.862*k,y=.565*j+.02
   rim(frame,bronze,x,y,.143,.074,.015)
   lathe(frame,'Service screw',steel,x,y,.154,.061,.039)
   box(frame,black,x,y,.175,.113,.015,.005,j*k*.72)
   box(frame,brass,1.689*k,y,.167,.047,.35,.046)
  }
 }
 const flashMat=flat(0xffd196,{depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity:0})
 const glimmer=card(face,'Glass flare',flashMat,0,level,.081,3.15,1.35)
 glimmer.renderOrder=5
 const key=new T.PointLight(0xffd4a2,5.02,5.8,1.43),fill=new T.PointLight(0x8addff,3.96,5.38,1.6)
 key.position.set(-1.77,1.42,1.15);fill.position.set(1.63,-.71,1.216);root.add(key,fill)
 let disposed=false
 function step(t=0,{weather=0,offset=0,index=0,narrow=false,aligned=false,flash=false}={}){
  if(disposed)return
  if(!Number.isFinite(t))t=0
  offset=Number.isFinite(offset)?Math.max(-4,Math.min(4,offset)):0
  index=[0,1,2].includes(index)?index:0
  const locked=aligned===true&&offset===0
  const stretch=narrow?1.32:1
  face.scale.y=stretch
  // Correct the projection for the depth of the glass. Two matching
  // details coincide in both lenses, although they sit on different planes.
  const ratio=(D-slide.position.z)/(D-base.position.z)
  print.scale.set(W*ratio,H*ratio,1)
  slide.position.x=offset*notch*(D-slide.position.z)/(D-mover.position.z)
  slide.position.y=level*ratio+lenses[narrow?1:0][0]*(1-ratio)/stretch
  mover.position.x=offset*notch
  pointer.material=locked?matched:warm
  gear[0].rotation.z=offset*.16;gear[1].rotation.z=-offset*.16
  exposure.opacity=locked?.07:.75
  for(let j=0;j<rooms.length;j++){
   const {p,light}=rooms[j]
   p.material=locked?j===index?fluids.clear:fluids.steam:fluids.closed
   light.visible=locked&&j===index&&!fluids.clear.map
  }
  const weathering=[.50,.26,.149,.314,.032][weather]??.36
  drops.opacity=weathering
  lensMat.opacity=[.098,.178,.074,.123,.053][weather]??.098
  beads.visible=weather===0
  if(beads.visible){
   matrix.rotation.set(0,0,-.027)
   for(let j=0;j<beads.count;j++){
    const a=(j*.618034+t*(.12+.03*(j%7)))%1
    const x=(j-7.5)*.19+.027*a+.003*Math.sin(a*23+j)
    const y=.623-1.239*(.21*a+.79*a*a)
    const z=.092*(1-(x/1.59)**2)*(1-(y/.676)**2)
    const w=(.004+.0017*(j%5))*Math.min(1,21*a,21*(1-a))
    matrix.position.set(x,y+level,z-.01)
    matrix.scale.set(w,w*(1.42+3.1*a),w*.75);matrix.updateMatrix()
    beads.setMatrixAt(j,matrix.matrix)
   }
   beads.instanceMatrix.needsUpdate=true
  }
  const pulse=typeof flash==='number'&&Number.isFinite(flash)?Math.max(0,Math.min(1,flash)):flash?.82:0
  flashMat.opacity=.22*pulse
  glimmer.visible=flashMat.opacity>0
  fill.intensity=3.96+.116*Math.sin(t*1.47)+.54*pulse
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.visible=false;root.removeFromParent();root.clear()
  for(const o of all)o.dispose()
  all.clear()
 }
 step()
 return {root,step,dispose}
}

export {merrow as exposure60,glazing as pane60}
