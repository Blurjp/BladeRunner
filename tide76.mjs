// Low Tide Cinema, south bank. Drop-in Three.js scene. All coordinates in metres.
import * as T from 'three'

export const origin76=[-70,.155,-12.5]
export const shots76={
 booth76:{eye:[-69.68,1.78,-15.75],target:[-70,1.56,-17.99],width:2.88},
 reel76:{eye:[-73.7,1.92,-15.17],target:[-74,1.54,-16.94],width:2.85},
 screen76:{eye:[-65.94,1.977,-14.74],target:[-66,1.985,-17.14],width:3.19}
}
const sides=[-1,1],pi=Math.PI,half=pi/2
const ink=0x10161d,ash=0x342b2b,brass=0xbb8544,copper=0x895030,velvet=0x631226,wine=0x8b2633,
 sea=0x114244,teal=0x428581,wood=0x47271b,white=0xffedbf,cream=0xdbcca6,amber=0xffae47,
 mint=0x61ebcf,rose=0xff644e,ticketBlue=0x79c9fb
const previous76={name:'IN REVIEW',delay:'COVER',erase:'ON DUTY',share:'HELD'}
function paint(w,h,render){
 const image=globalThis.document?.createElement?.('canvas')
 if(!image)return null
 image.width=w;image.height=h
 const c=image.getContext?.('2d')
 if(!c)return null
 let seed=76192
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 render?.(c,random)
 const texture=new T.CanvasTexture(image)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return texture
}
const dark='#11242b',gilt='#f3b363',paper='#ffebc0',blue='#88e3d7',coral='#c34b39'
function rect(c,tint,x,y,w,h){c.fillStyle=tint;c.fillRect(x,y,w,h)}
function circle(c,tint,x,y,r){
 c.fillStyle=tint;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
}
function line(c,tint,w,...pts){
 c.strokeStyle=tint;c.lineWidth=w;c.beginPath()
 c.moveTo(pts[0],pts[1])
 for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.stroke()
}
function type(c,text,x,y,h,color,width,face='monospace'){
 c.textBaseline='middle';c.textAlign='center';c.font='bold '+h+'px '+face
 c.fillStyle=color;c.fillText(text,x,y,width)
}
// Two columns of enamel titles with original illustrated film posters below.
function signage(){
 return paint(2048,2048,(c,r)=>{
  const panels=[
   ['L O W   T I D E','C  I  N  E  M  A'],['M I D N I G H T   M A T I N E E','TWO SHORTS  /  ONE TICKET'],
   ['T I C K E T S','KEEP THE STUB'],['PRACTICAL TEST','06:10   /   PRINT 01'],
   ['P R O J E C T I O N','35 MM  /  REEL 01'],['V I E W I N G   R O O M','PLEASE TAKE A SEAT'],
   ['S T R E E T','EXIT TO THE PIER'],['ADMIT ONE','LOW TIDE  /  MATINEE'],
   ['L O W   T I D E','SOUTH BANK   /   INDEPENDENT SINCE 1984'],['T O N I G H T','FOUR SHORTS  /  TWO PROGRAMMES'],
   ['A U D I T O R I U M','01   /   PLEASE TAKE YOUR SEAT'],['F I L M   A R C H I V E','ACCESS BY ARRANGEMENT']
  ]
  panels.forEach(([a,b],i)=>{
   c.save();c.translate(i%2*1024,(i>>1)*256)
   const pale=i===1||i===3||i===7,accent=pale?'#963e22':i%2?blue:gilt
   rect(c,i===7?'#79c9fb':pale?paper:dark,0,0,1024,256)
   for(const s of sides){
    const x=512+453*s
    for(let j=1;j<=3;j++){
     const d=11*j
     line(c,accent,4,x-d,128,x,128-1.65*d,x+d,128,x,128+1.65*d,x-d,128)
    }
    for(const y of [27,229])line(c,accent,4,512+s*14,y,x,y,x,y+(y===27?26:-26))
   }
   type(c,a,512,102,i===0?134:104,pale?dark:paper,813,i===0?'serif':'sans-serif')
   type(c,b,512,192,i===0?49:42,accent,810)
   for(let j=0;j<2150;j++)rect(c,j%2?'#180e0831':'#f3eeb31e',r()*1024,r()*256,r()*5,1.6)
   c.restore()
  })
  const titles=['RED CURRENT','THE FERRY','NO RETURN','SLOW GLASS']
  titles.forEach((title,i)=>{
   c.save();c.translate(i*512,1536);c.beginPath();c.rect(0,0,512,512);c.clip()
   const bg=i%2?'#17474a':'#702932',light=i%2?blue:gilt
   rect(c,bg,0,0,512,512)
   c.save();c.translate(236+i*21,171)
   for(let k=0;k<24;k++){
    c.rotate(pi/12);c.fillStyle=i%2?'#246161':'#883639';c.beginPath()
    c.moveTo(0,0);c.lineTo(510,2);c.lineTo(500,61);c.fill()
   }
   circle(c,light,0,0,117)
   if(i%2===0)circle(c,bg,-41,-45,109)
   c.restore()
   for(let k=0;k<17;k++){
    const x=k*32,y=(k<4||k>12?84:214)+r()*57
    rect(c,dark,x,y,33,314-y)
    if(k%3===0)rect(c,dark,x+11,y-47,4,62)
    for(let j=0;j<6;j++)if(r()>.35)rect(c,light,x+12,y+j*12+6,8,3)
   }
   rect(c,bg,0,291,512,90)
   for(let k=0;k<81;k++)rect(c,r()>.5?light:dark,501*r(),292+r()*86,50*r(),2.7)
   c.save();c.translate(261,252);c.fillStyle=dark;c.beginPath()
   if(i<2){
    c.moveTo(-140,17);c.lineTo(132,17);c.lineTo(84,66);c.lineTo(-109,66);c.fill()
    rect(c,dark,-81,-33,150,57);rect(c,dark,-39,-64,28,39)
    for(let j=0;j<10;j++)rect(c,paper,-72+j*14,-20,8,13)
    line(c,coral,9,-122,33,95,33)
   }else{
    c.moveTo(-73,76);c.lineTo(-51,-31);c.lineTo(-26,-60);c.lineTo(28,-59)
    c.lineTo(50,-27);c.lineTo(71,76);c.fill()
    circle(c,dark,-6,-78,34);rect(c,dark,-55,-82,108,9)
    line(c,coral,7,-35,-55,0,-40,82,-63)
   }
   c.restore()
   rect(c,dark,0,381,512,132)
   type(c,title,256,421,62,paper,438,'serif')
   type(c,['A FILM BY ELIN MARCH','LAST CROSSING  /  01:20','A FILM BY CLAIRE WEST','A FILM BY LEON PACE'][i],256,466,21,light,424)
   for(let n=0;n<5400;n++)rect(c,n%2?'#0e120d2b':'#fffde124',512*r(),512*r(),3*r(),1.7)
   c.strokeStyle=light;c.lineWidth=5;c.strokeRect(17,17,478,478);c.restore()
  })
 })
}
function carpet(){
 return paint(1536,768,(c,r)=>{
  rect(c,'#531829',0,0,1536,768)
  for(let x=0;x<=1536;x+=64)for(let y=0;y<=768;y+=64){
   for(let d=16;d<=32;d+=8)line(c,d===24?'#80343b':'#692131',1.7,x,y-d,x+d,y,x,y+d,x-d,y,x,y-d)
   circle(c,'#a26b41',x,y,2.1)
  }
  for(const s of sides)for(let j=0;j<3;j++)rect(c,j===1?'#d19e54':'#25191a',768+s*(139+j*5),0,3,768)
  for(let j=0;j<36000;j++)rect(c,j%2?'#e8754c22':'#0d0b0b3d',r()*1536,r()*768,4*r(),1.6)
  for(const x of [330,768,1206]){
   c.save();c.translate(x,268);c.scale(1,.55)
   const shade=c.createRadialGradient(0,0,52,0,0,229)
   shade.addColorStop(0,'#090510ee');shade.addColorStop(.6,'#0905119a');shade.addColorStop(1,'#09051000')
   rect(c,shade,-230,-230,460,460);c.restore()
  }
 })
}
// A 144-frame, silent training reel. The aperture and masking passes only
// draw the lower linkage so a face can never leak through during a cut.
function drawFilm(c,k,track,decision,credit){
 const fog='#c8d3b3',ink='#12292a',chalk='#ffdfa3',mask=decision==='mask'
 const phase=k*pi/72,dy=29*Math.cos(phase),sway=Math.sin(phase*2)
 rect(c,ink,0,0,768,432)
 if(decision==='quiet')return
 if(track==='blank'){
  for(const x of [34,734]){
   line(c,fog,1,x,0,x,432)
   for(let i=0;i<13;i++)rect(c,fog,x-19,3+36*i,15,19)
  }
  for(let i=0;i<23;i++)rect(c,fog,651+(i*7)%23,56+15*i,19,2)
  type(c,'CLEAR LEADER',384,201,44,fog,507)
  type(c,'06:10',384,264,23,chalk,300)
  return
 }
 c.save();c.beginPath();c.rect(12,53,744,332);c.clip()
 rect(c,fog,8,51,752,335)
 if(track==='crop'||mask){
  for(let i=0;i<13;i++)line(c,'#acb897',2,i*64,332,i*90-182,396)
  for(let i=0;i<4;i++)line(c,ink,i===0?5:1,0,332+17*i,768,332+17*i)
  const travel=12+10*Math.cos(phase)
  line(c,ink,13,25,271,96,234,181,300-travel,349,300-travel)
  line(c,ink,8,95,235,95,334,364,334,349,300-travel)
  for(const [x,y] of [[95,235],[181,300-travel],[349,300-travel]]){
   circle(c,ink,x,y,17);circle(c,fog,x,y,9)
  }
  for(let i=0;i<9;i++)line(c,ink,3,174+17*i,300-travel,184+17*i,291-travel)
  function boot(x,y,s){
   c.save();c.translate(x,y);c.scale(s,1)
   c.fillStyle=ink;c.beginPath();c.moveTo(-28,-304);c.lineTo(31,-304)
   c.lineTo(20,-61);c.lineTo(44,-36);c.quadraticCurveTo(91,-42,82,-4)
   c.lineTo(15,-4);c.lineTo(10,-10);c.lineTo(-2,-10);c.lineTo(-3,-4)
   c.lineTo(-36,-4);c.lineTo(-30,-62);c.closePath();c.fill()
   for(let j=0;j<4;j++)line(c,fog,3,8+5*j,-59+8*j,23+5*j,-66+8*j)
   rect(c,fog,-31,-86,55,5);rect(c,fog,-28,-15,105,2)
   c.restore()
  }
  const slide=36*(1+Math.sin(phase))
  boot(191,297-travel,1);boot(312,297-travel,1)
  boot(491+slide,335,-1);boot(619+slide,335,-1)
  if(mask){
   c.strokeStyle=ink;c.lineWidth=130;c.beginPath();c.ellipse(384,222,467,259,0,0,pi*2);c.stroke()
  }
 }else{
  for(let j=0;j<10;j++)line(c,'#a9bca2',1.1,10,30+42*j,760,30+42*j)
  for(const x of [245,485,565,606])line(c,ink,5,x,53,x,392)
  for(const x of [380,585]){
   circle(c,ink,x,94,31);circle(c,fog,x,94,26);circle(c,ink,x,94,7)
   for(let j=0;j<4;j++){
    const a=j*pi*.25+dy*.038
    line(c,ink,3,x-26*Math.sin(a),94-26*Math.cos(a),x+26*Math.sin(a),94+26*Math.cos(a))
   }
  }
  line(c,ink,4,350,181+dy,350,64,615,64,615,235-dy)
  line(c,ink,3,360,181+dy,360,72,605,72,605,235-dy)
  rect(c,ink,564,212-dy,62,97)
  for(let j=0;j<6;j++)line(c,fog,2,570,222+j*14-dy,620,222+j*14-dy)
  c.save();c.translate(0,dy)
  rect(c,ink,260,181,210,169);rect(c,fog,270,191,190,147)
  function worker(x,s,step){
   c.save();c.translate(x,338);c.scale(s,1)
   circle(c,ink,0,-108,12);rect(c,ink,-14,-112,31,3)
   line(c,ink,17,-2,-95,-3,-50)
   line(c,ink,8,-3,-88,-18,-66-step*3,-14,-49)
   line(c,ink,8,1,-89,17,-76+step*2,25,-85+step*5)
   for(const j of sides)line(c,ink,10,-3,-56,6*j,-29,9*j-4+j*step*3,-7,9*j+3+j*step*3,-7)
   c.restore()
  }
  worker(323,1,sway);worker(417,-1,-sway)
  type(c,'HOLD THE DOOR FOR ME',366,203,14,ink,178)
  c.restore()
  for(let i=0;i<5;i++){
   const y=87+i*66
   line(c,ink,2,111,y,229,y);type(c,'0'+(5-i),83,y,19,ink,59)
  }
  line(c,coral,4,18,337+dy,234,337+dy)
  type(c,'CAR 06',691,176,23,ink,105)
  c.save();c.translate(468+Math.max(0,Math.cos(phase)-.54)*358,292+3*sway)
  line(c,ink,37,331,46,125,4);line(c,'#365354',18,138,15,163,-9)
  circle(c,ink,97,0,24)
  c.rotate(-.067)
  rect(c,ink,-55,-50,159,99);rect(c,fog,-48,-29,145,71)
  for(let j=0;j<6;j++)line(c,fog,10,-43+25*j,-35,-33+25*j,-45)
  type(c,'TEST  06',22,-8,22,ink,138);type(c,'06:10',22,23,23,ink,129)
  for(let j=0;j<4;j++)line(c,ink,7,78-j,-12+10*j,105,-6+10*j)
  c.restore()
 }
 if(credit&&k>120&&decision){
  rect(c,ink,9,51,750,338)
  type(c,'EDITED BY',384,177,27,fog,388)
  type(c,'MILES VEGA',384,247,49,chalk,603,'serif')
 }
 for(let i=0;i<7;i++)rect(c,'#ffffff24',(k*23+i*137)%763,54,1,328)
 c.restore()
 type(c,'PRACTICAL TEST  /  06:10',384,28,26,chalk,621)
 type(c,mask?'MASKED PRINT':track==='crop'?'APERTURE':'FULL GATE',384,409,22,fog,480)
 type(c,String(k).padStart(3,'0'),691,408,19,chalk,84)
}
export function makeCinema76(){
 const root=new T.Group(),owned=new Set()
 root.position.set(...origin76);root.name='Low Tide Cinema'
 const solids=[[-77,-71.35,-12.75,-12.5],[-68.65,-63,-12.75,-12.5],
  [-77,-76.73,-19.5,-12.75],[-63.27,-63,-19.5,-12.75],[-76.73,-63.27,-19.5,-19.24],
  ...[-74,-70,-66].map(x=>[x-1.4,x+1.4,-17.65,-16.55]),
  [-76.73,-76.17,-19.24,-16.2],[-63.83,-63.27,-19.24,-16.2]]
 const own=o=>{if(o)owned.add(o);return o}
 const material=(name,opts,basic=false)=>own(Object.assign(basic?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial(opts),{name}))
 const atlas=own(signage()),tile=own(carpet()),boardMap=own(paint(512,202)),screenMap=own(paint(768,432))
 if(screenMap){screenMap.minFilter=T.LinearFilter;screenMap.generateMipmaps=false;screenMap.anisotropy=1}
 const body=material('Velour',{roughness:.77,metalness:.04,emissive:0x120709})
 const metal=material('Gilt',{roughness:.3,metalness:.57,emissive:0x100d08})
 const lamp=material('Opal',{},true),sign=material('Titles',{map:atlas},true)
 const carpetMat=material('Jacquard',{map:tile,roughness:.91,color:tile?0xffffff:velvet})
 const pane=material('RainGlass',{opacity:.165,transparent:true,depthWrite:false,roughness:.17,side:T.DoubleSide})
 const film=material('SilverScreen',{map:screenMap},true),board=material('Notice',{map:boardMap},true)
 const cube=own(new T.BoxGeometry()),quad=own(new T.PlaneGeometry()),cyl=own(new T.CylinderGeometry(.5,.5,1,20))
 const flute=own(new T.CylinderGeometry(.5,.5,1,8)),ring=own(new T.TorusGeometry(.5,.039,6,36)),orb=own(new T.SphereGeometry(.5,7,4))
 const bins=new Map(),temp=new T.Object3D(),doors=[],reels=[],xyz=[],uv=[],indices=[]
 let group=root
 function part(name,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);g.name=name;root.add(g);return g
 }
 function put(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=g.id+'/'+m.id+'/'+group.id
  if(!bins.has(key))bins.set(key,{g,m,group,items:[]})
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz,'YXZ');temp.scale.set(w,h,d);temp.updateMatrix()
  bins.get(key).items.push([temp.matrix.clone(),new T.Color(c)])
 }
 const b=(...p)=>put(cube,body,...p),f=(...p)=>put(cube,metal,...p),lit=(...p)=>put(cube,lamp,...p)
 const rod=(c,x,y,z,d,h,rx=0,rz=0)=>put(cyl,metal,c,x,y,z,d,h,d,rx,0,rz)
 const loop=(c,x,y,z,d,rx=0)=>put(ring,metal,c,x,y,z,d,d,d,rx)
 function plate(k,x,y,z,w,h,angle=0){
  const base=xyz.length/3
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const dx=(u-.5)*w
   xyz.push(x+dx*Math.cos(angle),y+(v-.5)*h,z-dx*Math.sin(angle))
   if(k<12)uv.push((k%2+.011+.978*u)/2,1-((k>>1)+.96-.92*v)/8)
   else uv.push((k-12+.016+.968*u)/4,(.016+.968*v)/4)
  }
  indices.push(base,base+1,base+2,base,base+2,base+3)
 }
 // Street arcade. All projecting elements clear the sidewalk by three metres.
 b(ash,0,-.104,-3.5,14,.2,7)
 put(quad,carpetMat,0xffffff,0,0,-3.5,14,7,1,-half)
 b(ink,0,6.114,-3.5,14,.25,7)
 b(wood,0,3,-6.87,14,6,.26)
 b(velvet,0,4.55,-.125,14,2.9,.25)
 for(const s of sides){
  b(velvet,s*6.865,3,-3.5,.27,6,7)
  b(sea,s*4.175,1.55,-.166,5.65,3.1,.168)
  for(const x of [1.45,2.76,5.45,6.75]){
   f(ink,x*s,1.55,-.047,.198,3.10,.094)
   for(let j=-2;j<=2;j++)f(j?copper:brass,x*s+.035*j,1.55,-.01,.017,3.075,.015)
  }
  for(const y of [.128,.229,2.847,3.044])f(brass,4.175*s,y,-.044,5.64,.042,.069)
  f(brass,s*4.097,1.647,-.054,2.423,2.278,.051)
  f(ink,s*4.097,1.647,-.026,2.354,2.198,.013)
  plate(s<0?12:13,s*4.097,1.645,-.016,2.229,2.118)
  for(const x of [2.114,6.114]){
   f(ink,x*s,1.545,-.061,.674,2.216,.039)
   for(let j=-3;j<=3;j++)lit(j?amber:white,x*s+.072*j,1.527,-.026,.053,1.767-.254*Math.abs(j),.031)
   for(const k of sides)f(brass,x*s,1.532+k*.831,-.022,.641,.069,.034)
  }
  lit(mint,s*1.41,1.715,-.002,.036,2.609,.019)
  group=part('Gate '+s);doors.push(group)
  put(quad,pane,0xb2ebee,0,1.55,-.12,1.31,3.069,1)
  for(const x of [-.65,.65])f(brass,x,1.55,-.12,.05,3.091,.058)
  for(const y of [.093,1.042,3.028])f(ash,0,y,-.12,1.34,y<1?.17:.097,.069)
  for(let j=-3;j<=3;j++)lit(mint,j*.159,1.171,-.12,.112,.024,.021)
  group=root
 }
 f(ink,0,3.46,.709,13.96,.488,1.51)
 f(brass,0,3.512,1.464,13.994,.321,.091)
 plate(1,0,3.514,1.515,6.741,.293)
 for(const s of sides)for(let j=0;j<10;j++)put(orb,lamp,j%3?white:amber,s*(3.69+j*.33),3.51,1.53,.106,.106,.106)
 for(const y of [3.255,3.746]){
  f(ink,0,y,1.486,14,.105,.137)
  lit(amber,0,y,1.557,13.943,.038,.014)
 }
 for(let i=0;i<3;i++){
  const w=13.96-i*.477
  f(sea,0,3.876+i*.149,1.23-.308*i,w,.15,.471)
  lit(i?amber:mint,0,3.901+i*.149,1.477-.308*i,w-.061,.026,.024)
 }
 f(ink,0,5.021,.099,13.95,1.891,.246)
 for(let j=-22;j<=22;j++)f(j%2?brass:sea,j*.298,5.121,.258,.068,1.787,.075)
 for(let j=0;j<3;j++)f(j===2?sea:brass,0,5.109,.326+.064*j,8.61-.195*j,1.8-.14*j,.073)
 plate(0,0,5.103,.498,8.13,1.443)
 for(const s of sides)for(let j=0;j<5;j++){
  const x=s*(4.48+j*.521)
  f(ink,x,5.039,.329,.29,1.812,.178)
  for(const k of sides)lit(j%2?amber:mint,x+k*.089,5.01,.438,.021,1.622-j*.192,.042)
  f(brass,x,5.01,.436,.057,1.677-j*.192,.076)
 }
 plate(6,0,3.57,-.257,2.431,.422,pi)
 // Pleated velvet, hand-inlaid sunbursts, opal pilasters and seat alcoves.
 for(let j=-49;j<=49;j++)put(flute,body,j%2?velvet:wine,j*.133,2.64,-6.586,.171,5.279,j%2?.201:.274)
 for(const y of [.106,4.972,5.197]){
  f(ink,0,y,-6.463,13.31,.158,.217)
  f(brass,0,y,-6.345,13.283,.044,.037)
 }
 let guest
 for(const s of sides){
  for(const x of [1.659,2.339,5.708,6.329]){
   b(ash,s*x,2.537,-6.391,.328,4.899,.173)
   f(brass,s*x,2.548,-6.284,.248,4.538,.085)
   lit(x>3?mint:white,s*x,2.548,-6.218,.118,4.106,.063)
  }
  for(let j=-6;j<=6;j++){
   const a=j*.187,x=s*4+Math.sin(a)*.874,y=2.963+Math.cos(a)*.874
   f(j%2?brass:copper,x,y,-6.307,.065,1.524,.083,0,0,-a)
   lit(amber,x+Math.sin(a)*.224,y+Math.cos(a)*.224,-6.249,.026,.965,.041,0,0,-a)
  }
  loop(brass,s*4,3.019,-6.256,1.236)
  rod(ink,s*4,3.019,-6.321,1.136,.152,half)
  loop(copper,s*4,3.019,-6.229,.936)
  for(let i=-2;i<=2;i++)lit(i===0?mint:amber,s*4+.137*i,3.019,-6.196,.044,.701-Math.abs(i)*.143,.063)
  for(let j=0;j<3;j++){
   const z=-4.47-j*.794
   f(ink,s*6.487,.251,z,.448,.415,.536)
   if(s===1&&j===1){
    group=guest=part('Guest seat',6.66,.471,z)
    b(wine,-.214,0,0,.549,.196,.627);group=root
   }else b(j===1?wine:velvet,s*6.446,.471,z,.549,.196,.627)
   b(velvet,s*6.625,.835,z,.167,.91,.633,0,0,-s*.113)
   b(wine,s*6.564,.89,z,.086,.696,.539,0,0,-s*.113)
   for(const k of sides){
    f(brass,s*6.399,.437,z+.323*k,.123,.52,.048)
    b(wood,s*6.431,.699,z+.323*k,.45,.089,.073)
   }
   lit(amber,s*6.257,.143,z,.047,.027,.444)
  }
  for(const j of [0,1]){
   const z=-1.78-j*3.232
   f(brass,s*6.69,2.306,z,.065,2.927,2.177)
   f(ink,s*6.636,2.306,z,.054,2.842,2.128)
   plate((s<0?14:15)-j*2,s*6.602,2.306,z,2.019,2.738,-s*half)
  }
  for(const y of [.281,1.203,2.721])f(brass,s*4.1,y,-.265,5.104,.061,.024)
  for(let j=-2;j<=2;j++)f(wood,s*(4.1+.925*j),1.451,-.271,.077,2.877,.041)
  plate(s<0?9:8,4.1*s,1.954,-.293,2.729,.664,pi)
  for(let j=0;j<3;j++){
   f(j===2?brass:wood,s*(6.681-j*.199),5.538+j*.148,-3.5,.245,.322,6.72)
   lit(amber,s*(6.556-j*.199),5.446+j*.148,-3.5,.038,.032,6.67)
  }
 }
 for(let j=-9;j<=9;j++)f(brass,j*.648,5.963,-3.5,.058,.046,6.53)
 for(const x of [-4,0,4]){
  const z=x===4?-4.56:-3.315
  rod(brass,x,5.541,z,.076,1.029)
  for(let j=0;j<3;j++){
   const d=2.184-.427*j,y=5.174-j*.17
   loop(brass,x,y,z,d,half)
   put(ring,lamp,j===1?white:amber,x,y-.071,z,d,d,d,half)
  }
  rod(sea,x,5.243,z,2.192,.081)
 }
 for(let j=-5;j<=5;j++){
  const h=1.312-.099*Math.abs(j)
  f(brass,j*.161,3.507,-6.274,.076,h,.065)
  lit(amber,j*.161,3.507,-6.227,.026,h-.13,.035)
 }
 f(ink,0,2.49,-6.223,2.572,.669,.103)
 plate(3,0,2.49,-6.159,2.489,.582)
 for(const [i,x] of [-4,0,4].entries()){
  const h=[.849,1,.937][i]
  b(ink,x,h*.46,-4.6,2.721,h*.92,1.016)
  for(let j=-14;j<=14;j++)f(j%2?sea:teal,x+j*.091,h*.504,-4.096,.074,h*.834,.047)
  for(const s of sides){
   rod(brass,x+s*1.308,h*.481,-4.163,.119,h*.936)
   for(let k=0;k<3;k++)f(brass,x+s*(1.345-.009*k),h*.486,-4.407-k*.214,.025,h*.875,.062)
  }
  for(const y of [.062,h-.124])f(brass,x,y,-4.082,2.731,.043,.045)
  lit(i===1?mint:amber,x,h-.155,-4.067,2.617,.018,.021)
  b(wood,x,h-.046,-4.6,2.8,.092,1.1)
  f(brass,x,h-.051,-4.065,2.733,.021,.023)
  f(ink,x,.445,-4.066,1.521,.361,.024)
  plate([4,2,5][i],x,.445,-4.051,1.426,.32)
 }
 // Miles's till, press, used roll, torn ticket and its matching half.
 b(sea,-.887,1.223,-4.738,.592,.442,.277)
 f(brass,-.887,1.263,-4.582,.551,.304,.046)
 put(quad,board,0xffffff,-.887,1.263,-4.555,.515,.254,1)
 for(let j=0;j<5;j++)rod(j%2?brass:cream,-1.079+.095*j,1.067,-4.415,.061,.129)
 f(ink,-.89,1.092,-4.587,.458,.019,.045)
 for(const s of sides){
  rod(brass,s*1.291,1.953,-4.968,.047,2.12)
  rod(copper,s*1.291,1.161,-4.968,.091,.302)
  for(const y of [1.089,2.722,2.891])rod(brass,s*1.291,y,-4.968,.098,.055)
 }
 rod(brass,0,3.023,-4.968,.056,2.64,0,half)
 f(velvet,0,2.827,-4.953,2.482,.326,.077)
 for(let j=-10;j<=10;j++){
  f(j%2?wine:velvet,j*.117,2.816,-4.905,.109,.324,.039)
  f(brass,j*.117,2.643,-4.896,.112,.019,.035)
 }
 plate(8,0,2.816,-4.878,2.016,.29)
 rod(ticketBlue,.918,1.147,-4.77,.291,.344,0,half)
 for(const s of sides){
  rod(brass,.918+s*.172,1.147,-4.77,.179,.026,0,half)
  rod(ink,.918+s*.194,1.147,-4.77,.083,.03,0,half)
  f(copper,.918+s*.209,1.087,-4.77,.025,.166,.044)
 }
 b(ticketBlue,.917,1.066,-4.47,.314,.01,.383,.326)
 for(let j=0;j<8;j++)b(ticketBlue,.778+j*.04,1.007,-4.287,.031,.013,.035,0,pi*.25)
 b(ticketBlue,-.091,1.005,-4.147,.407,.009,.209)
 b(ticketBlue,-.091,.912,-4.047,.407,.185,.008)
 plate(7,-.091,.922,-4.041,.383,.153)
 for(let j=0;j<9;j++)b(ticketBlue,-.271+j*.045,.822,-4.047,.029,.031,.009,0,0,pi*.25)
 for(let j=0;j<4;j++)b(j%2?brass:cream,.414,1.013+j*.015,-4.765,.285,.014,.342,0,j*.075)
 f(brass,.468,1.027,-4.323,.188,.053,.108)
 rod(ash,.479,1.102,-4.324,.057,.123);rod(velvet,.479,1.16,-4.324,.109,.058)
 const ticket=part('Second half',-.457,1.008,-4.336);group=ticket
 b(ticketBlue,0,0,0,.223,.008,.335)
 b(ash,0,.006,-.067,.175,.004,.022)
 for(let j=0;j<6;j++)b(sea,-.071+j*.028,.006,.053,.008,.004,.063)
 group=root
 // 35 mm viewer. The take-up spool turns faster than the loaded feed.
 f(ink,-4.021,.931,-4.542,1.836,.159,.851)
 f(brass,-4.021,.966,-4.118,1.799,.022,.022)
 f(ash,-4,1.084,-4.523,.731,.177,.477)
 b(sea,-4,1.321,-4.502,1.093,.452,.448)
 f(ink,-4,1.31,-4.268,.907,.359,.063)
 for(let j=-7;j<=7;j++)f(j%2?brass:copper,-4+j*.054,1.392,-4.23,.015,.099,.026)
 for(const [j,x] of [-4.348,-4.234,-3.814,-3.693].entries()){
  rod(brass,x,1.223,-4.199,.071,.083,half)
  lit(j===2?mint:amber,x,1.223,-4.15,.031,.031,.017)
 }
 plate(3,-4.022,1.235,-4.22,.278,.133)
 f(brass,-4.888,1.083,-4.304,.382,.185,.079)
 plate(3,-4.888,1.083,-4.26,.354,.153)
 for(const [i,r] of [.207,.139,.191,.248].entries())rod(i%2?brass:ink,-3.433+i*.092,1.331,-4.496,r,.104,0,half)
 rod(teal,-3.098,1.331,-4.496,.201,.033,0,half)
 for(const s of sides){
  const x=-4+s*.34
  f(ink,-4+s*.239,1.614,-4.562,.072,.567,.048,0,0,-s*.441)
  rod(ash,x,1.83,-4.478,.137,.269,half)
  rod(ink,x,1.83,-4.416,s<0?.471:.397,.068,half)
  loop(brass,x,1.83,-4.408,.557)
  group=part(s<0?'Feed reel':'Take-up reel',x,1.83,-4.42);reels.push(group)
  for(let j=0;j<8;j++){
   const a=j*pi/4
   f(brass,.163*Math.sin(a),.163*Math.cos(a),.044,.044,.238,.021,0,0,-a)
   f(copper,.179*Math.sin(a),.179*Math.cos(a),.058,.011,.11,.009,0,0,-a)
  }
  loop(brass,0,0,.045,.557);loop(copper,0,0,.046,.509)
  rod(brass,0,0,.053,.163,.045,half);rod(ink,0,0,.084,.11,.043,half)
  f(cream,0,0,.109,.071,.014,.011);group=root
 }
 for(let i=0;i<2;i++){
  const x=-5.128+i*.425
  rod(ash,x,.869,-4.781,.403,.041);rod(brass,x,.902,-4.781,.401,.023)
 }
 // Silver screen and gathered drapes.
 b(ink,4,1.832,-4.769,2.745,1.792,.196)
 f(brass,4,1.843,-4.666,2.669,1.55,.026)
 put(quad,film,0xffffff,4,1.843,-4.64,2.56,1.44,1)
 for(const s of sides)for(let k=0;k<3;k++){
  const x=4+s*(1.309+.029*k)
  put(flute,body,k%2?velvet:wine,x,1.875,-4.577,.053,1.878,.093)
  rod(brass,x,1.596,-4.578,.057,.063)
 }
 for(let j=-10;j<=10;j++){
  const h=.211+.023*Math.cos(j*.816)
  f(j%2?velvet:wine,4+j*.129,2.716,-4.589,.128,h,.098)
  f(brass,4+j*.129,2.716-h*.5,-4.581,.129,.019,.102)
 }
 f(ink,4,2.857,-4.69,2.785,.094,.301)
 lit(amber,4,2.864,-4.535,2.719,.022,.012)
 for(let j=0;j<3;j++)rod(j%2?brass:ash,3.843+j*.145,.97,-4.331,.063,.048)
 rod(ink,4,4.844,-2.117,.079,2.288)
 b(ash,4,3.931,-2.137,.534,.31,.341,.69)
 rod(brass,4,3.804,-2.242,.274,.291,half-.698)
 const meshData=(positions,texcoords,faces)=>{
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2))
  g.setIndex(faces);return g
 }
 const print=new T.Mesh(meshData(xyz,uv,indices),sign)
 print.name='Marquee and posters';root.add(print)
 const fogMap=own(paint(64,128,c=>{
  const shade=c.createLinearGradient(0,0,0,128)
  shade.addColorStop(0,'#b3e9f500');shade.addColorStop(.62,'#b3e9f53d');shade.addColorStop(1,'#d2faffb4')
  rect(c,shade,0,0,64,128)
 }))
 const haze=material('Projector spill',{map:fogMap,blending:T.AdditiveBlending,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.16},true)
 const conePoints=[],coneUV=[]
 for(const [x,y,u] of [[-1.23,-.676,0],[1.23,-.676,1],[1.23,.676,1],[-1.23,.676,0]]){
  conePoints.push(4+x*.041,3.72+y*.041,-2.33,4+x,1.843+y,-4.64)
  coneUV.push(u,0,u,1)
 }
 const beam=new T.Mesh(meshData(conePoints,coneUV,[0,1,3,0,3,2,2,3,5,2,5,4,4,5,7,4,7,6,6,7,1,6,1,0]),haze)
 beam.name='Projection haze';root.add(beam)
 const warm=own(new T.PointLight(0xffbb76,6,8,2)),cold=own(new T.PointLight(0x8cddee,3,5,2))
 warm.position.set(-1.8,2.91,-3.67);cold.position.set(4,1.95,-4.22)
 root.add(warm,cold)
 for(const {g,m,group,items} of bins.values()){
  const mesh=own(new T.InstancedMesh(g,m,items.length))
  mesh.name=group.name+' / '+m.name
  items.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)})
  mesh.computeBoundingSphere?.();group.add(mesh)
 }
 bins.clear()
 let lastBoard='',lastFrame=''
 function update(t=0,walk,state){
  const dx=Math.abs((walk?.x??Infinity)+70),dz=Math.abs((walk?.z??Infinity)+12.62)
  const ramp=Math.max(0,Math.min(1,(Math.max(dx-1,dz)-.72)/1.76))
  const u=ramp*ramp*(3-2*ramp)
  doors.forEach((o,j)=>o.position.x=sides[j]*(.675+1.356*(1-u)))
  const notice=Object.hasOwn(previous76,state?.prior)?previous76[state.prior]:'AWAITING TRANSFER'
  if(lastBoard!==notice){
   lastBoard=notice;root.userData.ticket=notice
   if(boardMap){
    const c=boardMap.image.getContext('2d')
    rect(c,dark,0,0,512,202)
    type(c,'TICKET OFFICE',256,44,35,gilt,442)
    type(c,notice,256,133,80,paper,477,'sans-serif')
    boardMap.needsUpdate=true
   }
  }
  const decision=state?.decision
  const track=decision==='quiet'?'blank':decision?'wide':state?.track??'wide'
  const active=track!=='blank',close=dx<11&&dz<12
  const frame=active&&close?Math.floor(t*12)%144:0
  const key=track+'/'+(decision??'preview')+'/'+frame+(state?.credit?'/credit':'')
  guest.rotation.z=state?.stayed===false?-1.185:0
  ticket.rotation.y=state?.stayed===true?-.64:.134
  ticket.position.x=state?.stayed===true?-.277:-.457
  const light=decision==='quiet'?.42:decision==='mask'?1.21:decision==='show'?.54:.94
  haze.opacity=.149+.011*Math.sin(t*25)
  beam.visible=active&&close
  warm.intensity=8.4*light;cold.intensity=active?2.92+.09*Math.sin(t*25):.12
  lamp.color.setScalar(light)
  reels[0].rotation.z=active?t*.67:0;reels[1].rotation.z=active?t*.796:0
  if(lastFrame!==key){
   lastFrame=key;root.userData.frame=key
   if(screenMap){
    drawFilm(screenMap.image.getContext('2d'),frame,track,decision,state?.credit)
    screenMap.needsUpdate=true
   }
  }
 }
 function dispose(){
  root.removeFromParent()
  for(const asset of owned)asset.dispose?.()
  owned.clear()
 }
 update()
 return {root,solids,update,dispose}
}
