// The First Fitting. Local +Z is the tailor's side of each work surface.
// Distances in metres, photographs and dressing positions in browser world space.
import * as T from 'three'

export const shots80={
 cot72:{eye:[14.435,10.684,-14.284],target:[14.36,10.158,-13.908],width:.64},
 piano72:{eye:[13.949,19.512,-14.464],target:[13.915,18.992,-14.092],width:.548},
 tray72:{eye:[12.366,15.235,14.432],target:[12.415,14.735,14.034],width:.632}
}
const stations=[
 ['cot72',1,-1,14.36,10.142,-13.908,.562,.336],
 ['piano72',3,-1,13.915,18.977,-14.092,.433,.367],
 ['tray72',2,1,12.415,14.7,14.034,.552,.372]
]
const PI=Math.PI,turn=2*PI,B=[-1,1]
const ox=0x782b22,red=0xc3432d,carmine=0xa9221b,black=0x151919,coal=0x1e292d,
 teal=0x185357,brass=0xc78841,gold=0xe5b768,steel=0xb6b8ad,
 chalk=0xeee7d6,linen=0xefd4a0,cream=0xffebc4,ink=0x122745,carbon=0x203558,
 blue=0x307597,warp=0x6c9caf,oak=0x845234,walnut=0x4d2d1e,coffee=0x54281e

// A pressure transfer has its own reverse. The viewer sees the coffee rim,
// sleeve curve and prick marks register through the paper in transmitted light.
function patternFace(kind){
 const canvas=globalThis.document?.createElement?.('canvas')
 if(!canvas)return null
 canvas.width=1024;canvas.height=704
 const c=canvas.getContext?.('2d')
 if(!c)return null
 let seed=317
 const ran=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const back=kind==='back',both=kind==='pair',display=kind==='public'
 const navy=back?'#496485':'#233e52',cream=back?'#dbcbab':'#f6dfb2'
 function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(col,w,a,b,x,y){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
 }
 function loop(col,w,x,y,r,a=0,b=turn){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()
 }
 rect(cream,0,0,1024,704)
 for(let j=0;j<32;j++)rect(j%2?'#fff4dc27':'#58200d09',0,j*22,1024,1)
 for(let j=0;j<13500;j++)rect(j%3?'#4a321311':'#ffeeca46',ran()*1024,ran()*704,ran()*6+.6,ran()*2+.2)
 for(const x of [40,488,536,984])line('#89644378',2,x,29,x,674)
 for(const x of [44,539]){
  for(const y of [44,655])line(navy,5,x,y,x+441,y)
  for(let k=0;k<44;k++)rect(navy,x+6+k*10,55,2,k%5?8:19)
  for(let k=0;k<3;k++)loop(navy,3,x+28+26*k,626,7)
  for(let k=0;k<5;k++)rect(navy,x+412-9*k,610,4,k%2?17:25)
 }
 if(back){c.translate(1024,0);c.scale(-1,1)}
 if(both){
  for(const x of [72,567]){
   rect('#245265',x,112,385,72)
   for(let k=0;k<8;k++)line('#78786b',2,x,240+k*41,x+386,240+k*41)
   for(let k=0;k<4;k++){
    const y=225+k*82
    rect(navy,x+11,y,ran()*144+85,5)
    rect(navy,x+266,y,ran()*56+38,5)
   }
   for(let k=0;k<7;k++)rect(cream,x+25+k*44,143,27,6)
   line(navy,4,x+251,201,x+251,554)
   loop('#ae4631',6,x+286,466,79);loop('#ae4631',2,x+286,466,67)
   line('#ae4631',8,x+240,502,x+332,430)
  }
 }else{
  const outline=back?'#6a8093':navy
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(111+i*26,566);c.lineTo(178+i*23,242)
   c.bezierCurveTo(353,34+i*51,659,63+i*46,767,279+i*18)
   c.quadraticCurveTo(742,362,910-i*22,579)
   c.lineTo(111+i*26,566)
   c.strokeStyle=outline;c.lineWidth=i?3:6;c.setLineDash(i?[12,9]:[]);c.stroke()
  }
  c.setLineDash([])
  line(navy,3,278,374,738,374)
  for(const s of B)for(const d of B){
   const x=508+s*230
   line(navy,4,x,374,x-s*21,374+d*10)
  }
  for(let k=0;k<6;k++){
   const x=314+k*54,y=286+Math.sin(k*.95)*10
   loop('#215c7a',5,x,y,15,.32,turn-.27)
   line('#215c7a',4,x+12,y,x+33,y-4)
  }
  if(display){
   loop('#893125',6,710,481,57)
   for(const d of B)line('#893125',5,684,481,728,481+d*22)
  }else{
   for(let j=0;j<42;j++){
    const a=ran()*turn
    loop('#78351411',2+ran()*9,797,430,126+ran()*9,a,a+.54+ran()*.43)
   }
   for(let i=0;i<3;i++)loop('#7d34163f',2+i,902+ran()*49,270+ran()*52,9+ran()*8)
  }
 }
 // Fold memory and pin pricks.
 line('#5f331744',3,512,0,512,704);line('#fff9ee77',5,516,0,516,704)
 for(let n=0;n<16;n++)rect('#50433d',247+ran()*3,206+n*20,3,3)
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}

export function fittings80(){
 const root=new T.Group(),owned=new Set(),batches=new Map(),colours=new Map()
 root.name='The First Fitting'
 const own=o=>{if(o)owned.add(o);return o}
 function part(parent,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function surface(name,roughness,metalness=0){
  const m=own(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness,metalness}))
  m.name=name;return m
 }
 const fibre=surface('Waxed cotton',.84),hardware=surface('Worn brass',.35,.72),
       glaze=surface('Enamel',.25,.08),wood=surface('Oil finish',.54)
 // Batch by object and surface. Coordinates already include bevels and
 // curved seams. The only transforms in motion belong to the travelling work.
 function face(g,m,k,a,b,c,d,u0=0,v0=0,u1=1,v1=1){
  if(!batches.has(g))batches.set(g,new Map())
  const batch=batches.get(g)
  if(!batch.has(m))batch.set(m,{xyz:[],rgb:[],uv:[],ix:[]})
  const {xyz,rgb,uv,ix}=batch.get(m),i=xyz.length/3
  if(!colours.has(k))colours.set(k,new T.Color(k))
  const C=colours.get(k)
  for(const v of [a,b,c,d]){xyz.push(...v);rgb.push(C.r,C.g,C.b)}
  uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 // x,z coordinates increase rightward and toward the observer.
 function block(g,m,k,x,y,z,w,h,d,a=0){
  const p=(i,j)=>{
   const u=i*w*.5,v=j*d*.5
   return [x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v]
  }
  slab(g,m,k,[p(-1,1),p(1,1),p(1,-1),p(-1,-1)],y,h)
 }
 function slab(g,m,k,points,y,h){
  const top=points.map(([x,z])=>[x,y+h*.5,z]),bot=points.map(([x,z])=>[x,y-h*.5,z])
  face(g,m,k,...top);face(g,m,k,bot[3],bot[2],bot[1],bot[0])
  for(let i=0;i<4;i++){
   const n=(i+1)%4
   face(g,m,k,bot[i],bot[n],top[n],top[i])
  }
 }
 function stroke(g,m,k,x,y,z,x1,z1,w,h=w){
  block(g,m,k,(x+x1)/2,y,(z+z1)/2,Math.hypot(x1-x,z1-z)+.0002,h,w,Math.atan2(z1-z,x1-x))
 }
 function lathe(g,m,k,x,y,z,profile,n=28){
  const v=(a,[r,h])=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r]
  for(let j=1;j<profile.length;j++){
   const low=profile[j-1],high=profile[j]
   for(let i=0;i<n;i++){
    const a=i*turn/n,b=(i+1)*turn/n
    face(g,m,k,v(a,low),v(a,high),v(b,high),v(b,low))
   }
  }
 }
 function disk(g,m,k,x,y,z,r,h,n=24){
  lathe(g,m,k,x,y,z,[[.00001,0],[r,0],[r,h],[.00001,h]],n)
 }
 function loop(g,m,k,x,y,z,rx,rz,w,height,a=0,b=turn,n=36){
  for(let i=0;i<n;i++){
   const p=a+i*(b-a)/n,q=a+(i+1)*(b-a)/n
   const v=(t,s)=>[x+Math.cos(t)*(rx+s*w/2),z+Math.sin(t)*(rz+s*w/2)]
   slab(g,m,k,[v(p,1),v(p,-1),v(q,-1),v(q,1)],y,height)
  }
 }
 function spool(g,x,z,hue,r){
  const bobbin=part(g,'Beech bobbin',x,0,z)
  lathe(bobbin,wood,oak,0,0,0,[[.004,0],[.022,0],[.023,.003],[.021,.006],[.017,.006],[.017,.055],[.023,.056],[.022,.061],[.004,.061],[.004,0]])
  for(let j=0;j<28;j++){
   const h=.006+.00174*j,radius=.019+.0005*Math.cos(j*.67)
   lathe(bobbin,fibre,j%3?hue:r,0,h,0,[[radius-.001,0],[radius,.0004],[radius,.0013],[radius-.001,.0018]],18)
  }
  loop(bobbin,fibre,linen,0,.0614,0,.012,.012,.012,.0004)
  loop(bobbin,fibre,ox,0,.0618,0,.014,.014,.0009,.0002)
  for(let j=0;j<7;j++)block(bobbin,fibre,black,(j-3)*.0015,.062,.009,.0008,.00028,.003)
 }

 function cot(g){
  spool(g,-.214,-.046,carmine,red)
  // The last length runs off the bobbin to a threaded darning needle.
  let a=-.197,b=-.039
  for(let j=1;j<=41;j++){
   const x=-.197-.024*Math.sin(j*.21),z=-.039+.0038*j
   stroke(g,fibre,carmine,a,.0015,b,x,z,.00125)
   a=x;b=z
  }
  loop(g,hardware,steel,a,.0025,b,.0023,.0045,.001,.001)
  stroke(g,hardware,steel,a,.0025,b-.004,-.163,.024,.0015)
  // A wound yellow tape. The graduations and ferrule follow the path.
  lathe(g,fibre,linen,.207,0,-.073,[[.012,0],[.04,0],[.04,.018],[.012,.018],[.012,0]],44)
  for(let j=0;j<12;j++)loop(g,fibre,j%4?oak:gold,.207,.0181,-.073,.012+j*.00242,.012+j*.00242,.00065,.00036,0,turn,32)
  const point=t=>[.207+.038*Math.cos(t*4.9),-.058+t*.191]
  for(let j=0;j<60;j++){
   const [x,z]=point(j/60),[u,v]=point((j+1)/60)
   const ang=Math.atan2(v-z,u-x)
   stroke(g,fibre,j%8?0xf3bf66:gold,x,.001,z,u,v,.017,.0015)
   const length=j%10?j%5?.003:.006:.012
   stroke(g,fibre,j%10?black:ox,x-Math.sin(ang)*.008,.002,z+Math.cos(ang)*.008,
    x-Math.sin(ang)*(.008-length),z+Math.cos(ang)*(.008-length),.00074,.0004)
  }
  const [x,z]=point(1)
  block(g,hardware,brass,x,.0023,z,.019,.0026,.009,-.81)
  disk(g,hardware,coal,x,.0038,z,.0014,.0005)
 }
 function piano(g){
  // Chipped tailor's chalk, chalk dust and a two-ended grease pencil.
  const cake=part(g,'French chalk',-.177,.001,-.063)
  cake.rotation.y=-.22
  slab(cake,fibre,chalk,[[-.019,.025],[.019,.019],[.016,-.015],[-.012,-.024]],.0041,.008)
  slab(cake,fibre,0xc4d6d2,[[-.021,.026],[.019,.021],[.016,-.017],[-.013,-.026]],.0009,.0013)
  for(let j=0;j<5;j++)stroke(cake,fibre,0xdfdac6,-.014,.00832,.012-j*.004,.013,.009-j*.004,.0009,.0003)
  for(let j=0;j<34;j++){
   const x=-.174+.012*Math.sin(1.12*j),z=-.038+j*.0039
   block(g,fibre,j%3?0xd8c9ab:0x8f8c7d,x,.00043,z,.0007+.0007*(j%3),.0007,.0019,j)
  }
  const pencil=part(g,'Graphite and blue pencil',.175,.006,.004)
  pencil.rotation.x=PI*.5;pencil.rotation.y=.09
  lathe(pencil,wood,teal,0,0,0,[[.0056,-.077],[.0056,.069]],6)
  lathe(pencil,wood,linen,0,0,0,[[.0056,.069],[.0014,.082]],12)
  lathe(pencil,wood,black,0,0,0,[[.0014,.082],[.0001,.086]],12)
  for(const y of [-.077,-.073,-.07,.038])disk(pencil,hardware,gold,0,y,0,.00575,.00145,16)
  disk(pencil,fibre,blue,0,-.088,0,.0047,.011)
  // A few shavings lie beside the pencil.
  for(let k=0;k<3;k++)loop(g,wood,k?linen:teal,.163+k*.011,.002,.11+k*.008,.009,.011,.004,.002,k,k+3.66,14)
 }
 function tray(g){
  spool(g,.193,.091,blue,warp)
  const shears=part(g,'Dress shears',-.207,0,.009)
  shears.rotation.y=.082
  for(const s of B){
   const h=s<0?.003:.008
   const p=s<0?.011:.016
   loop(shears,hardware,gold,.024*s,h,.087,p+.008,s<0?.024:.034,.006,.007)
   loop(shears,hardware,brass,.024*s,h+.003,.087,p+.008,s<0?.024:.034,.004,.003)
   stroke(shears,hardware,brass,.024*s,h,.062,-.004*s,.002,.011,.005)
   slab(shears,hardware,s<0?steel:0x889b9f,[
     [-.009,.01],[.009,.01],[.001-.023*s,-.132],[-.001-.023*s,-.132]],h,.004)
   stroke(shears,hardware,0xe1ddc4,.008*s,h+.0022,.008,-.023*s,-.131,.0013,.0005)
  }
  disk(shears,hardware,brass,0,.009,0,.0105,.005,12)
  disk(shears,hardware,gold,0,.014,0,.0076,.001)
  block(shears,hardware,walnut,0,.0151,0,.011,.0005,.0019,.5)
  // The old rim print remains where the enamel cup used to sit.
  for(let j=0;j<7;j++)loop(g,wood,j%2?0x72462d:0x5a3224,.183,.0006,.016,.036+j*.00053,.036+j*.00053,.00074,.00048,.61+j*.53,2.83+j*.41,28)
  const mug=part(g,'Enamel coffee',.202,0,-.082)
  lathe(mug,glaze,0xbac7b9,0,0,0,[[.032,0],[.038,.003],[.04,.008],[.043,.083],[.042,.085],[.039,.085],[.036,.012],[.0001,.012]],42)
  lathe(mug,glaze,teal,0,0,0,[[.043,.079],[.044,.085],[.042,.087],[.038,.086],[.039,.08]],42)
  for(const y of [.012,.024])disk(mug,glaze,teal,0,y,0,.041,.002)
  disk(mug,glaze,coffee,0,.055,0,.0388,.004,48)
  loop(mug,glaze,0x986a3e,0,.0593,0,.036,.036,.003,.0006,0,turn,54)
  for(let j=0;j<17;j++)disk(mug,glaze,0xbe9563,.034*Math.sin(.14*j),.0594,.033*Math.cos(.14*j),.0005+(j%3)*.00036,.00035,7)
  const handle=part(mug,'Battered handle',.038,.046,0)
  handle.rotation.x=PI*.5
  loop(handle,glaze,teal,0,0,0,.027,.024,.006,.013,-1.48,1.48,26)
 }
 const rooms={},scars={}
 for(const [key,level,side,x,y,z,w,d] of stations){
  const g=rooms[key]=part(root,key,x,y,z)
  g.rotation.y=side<0?PI:0
  g.userData={level,side}
  const table=part(g,'Folding work rest')
  // The upper floor bench and tray have an earlier letter and saucer.
  // Each stand bears on the edges, clear of the older evidence.
  const height=key==='cot72'?.092:key==='piano72'?.035:.043
  block(table,wood,walnut,0,-.012,0,w,.020,d)
  block(table,fibre,key==='tray72'?0x46615d:key==='piano72'?0x784437:0x455751,0,-.001,0,w-.022,.002,d-.022)
  for(const s of B){
   block(table,hardware,brass,0,-.007,s*(d/2-.002),w,.004,.006)
   block(table,hardware,brass,s*(w/2-.002),-.007,0,.006,.004,d-.003)
   const leg=key==='tray72'?.114*s+.066:s*w*.411
   for(const u of B){
    block(table,wood,walnut,leg,-(height+.022)/2,u*(d/2-.024),.029,height-.022,.025)
    disk(table,hardware,brass,s*(w/2-.008),0,u*(d/2-.008),.004,.0015)
    block(table,hardware,coal,s*(w/2-.008),.0015,u*(d/2-.008),.0011,.0004,.006,.522)
   }
  }
  if(key==='cot72'){
   // Folded flannel keeps the hard edge off the pillow.
   for(let j=0;j<3;j++)block(table,fibre,j===1?teal:linen,0,-.112+.011*j,0,w-.072,.012,d-.041,.023*(1-j))
  }
  for(let j=-12;j<=12;j++)block(table,hardware,j%5?brass:gold,j*.015,.0005,d/2-.007,.0006,.0005,j%5?.004:.009)
  ;({cot72:cot,piano72:piano,tray72:tray})[key](g)
  if(key!=='cot72'){
   const transfer=scars[key]=part(g,'Carbon trace / '+key)
   for(let j=0;j<6;j++){
    const x=(j-2.5)*.016
    loop(transfer,fibre,ink,x,.0007,-.016,.0061,.0044,.0015,.0007,.15,5.9,12)
    stroke(transfer,fibre,carbon,x+.005,.0008,-.015,x+.009,-.018,.0015,.00064)
   }
   for(let j=0;j<48;j++)block(transfer,fibre,carbon,.091*Math.sin(j*5.2),.0006,.07+.003*j%0.02,.002,.0004,.0011,j)
  }
 }

 // One portable pattern, never a copy at every site. Recompute its full pose
 // from the page on every visit, including immediately after loading a save.
 const stand=part(rooms.tray72,'Service easel')
 for(const s of B){
  block(stand,hardware,brass,s*.101,.003,.084,.021,.006,.022)
  block(stand,wood,walnut,s*.101,.057,-.055,.011,.114,.011)
  disk(stand,hardware,gold,s*.101,.114,-.055,.008,.003)
 }
 const work=part(root,'First fitting / work')
 const draft=part(work,'Sleeve pattern'),pair=part(work,'Joined receipts'),
       packet=part(work,'Sealed envelope'),notice=part(work,'Public notice')
 const navy=part(draft,'Carbon paper'),sample=part(draft,'Blue wool')
 const unused=part(navy,'Fresh carbon'),spent=part(navy,'Impression spent')
 block(unused,fibre,carbon,.008,.0006,.008,.287,.001,.199,.013)
 block(spent,fibre,ink,.008,.0006,.008,.287,.001,.199,.013)
 for(let j=0;j<6;j++){
  const x=.01+(j-2.5)*.018
  loop(spent,fibre,warp,x,.00129,.1,.0075,.0035,.0015,.00032,.19,6,14)
 }
 for(const s of B)block(navy,fibre,blue,s*.138,.0014,.043,.002,.0007,.079)
 // A selvage fringe and alternating twill ribs catch the moving light.
 block(sample,fibre,blue,-.1,.006,.071,.061,.0023,.046,-.128)
 for(let j=0;j<18;j++){
  const x=-.129+.00332*j,z=.049-.00042*j
  stroke(sample,fibre,j%4?0x316083:warp,x,.00737,z,x+.006,z+.046,.0016,.00057)
  stroke(sample,fibre,j%3?blue:warp,x+.006,.00721,z+.046,x+.007+.0006*Math.sin(j),z+.05+(j%4)*.0015,.0008,.0008)
 }
 for(let j=0;j<6;j++)block(sample,fibre,chalk,-.119+j*.008,.0079,.087-j*.001,.005,.00063,.001,-.126)
 const sheer=surface('Cream pattern',.76)
 const maps={}
 for(const k of ['face','back','pair','public'])maps[k]=own(patternFace(k))
 sheer.map=maps.face
 const mended=surface('Receipt paper',.85),pinned=surface('Public diagram',.73)
 mended.map=maps.pair;pinned.map=maps.public
 // Build two irregular torn edges against one cut line. UVs still cover
 // the full printable area, so the two receipt halves remain in register.
 function sheet(g,m,torn){
  const rows=torn?42:14
  for(const s of B)for(let j=0;j<rows;j++)for(let i=0;i<6;i++){
   const vertex=(col,row)=>{
    const a=col/6,r=row/rows
    const rip=torn?.00147*Math.sin(row*3.386)+.00094*Math.sin(row*1.02)+s*.00225:0
    const x=.135*s*a+rip*(1-a),z=.093*(1-2*r)
    const wave=.0007*Math.sin(8*r+a*PI)+.0005*Math.cos(18*r+a)
    const curl=a**5*(s>0?.006:.002)*r**2
    return [x,.00357+wave+curl,z]
   }
   let l=i,r=i+1
   if(s<0){l=i+1;r=i}
   const u=k=>.5+s*k/12
   face(g,m,m.map?0xffffff:cream,vertex(l,j),vertex(r,j),vertex(r,j+1),vertex(l,j+1),u(l),j/rows,u(r),(j+1)/rows)
  }
 }
 sheet(draft,sheer,false);sheet(pair,mended,true);sheet(notice,pinned,false)
 for(let j=0;j<6;j++){
  const z=(j-2.5)*.028
  const seam=part(pair,'Red stitch '+(j+1),0,0,z)
  for(const s of B)disk(seam,fibre,walnut,s*.009,.0046,s*.002,.0017,.0006,10)
  for(let k=0;k<8;k++){
   const h=.0056+.0017*Math.sin(PI*(k+.5)/8)
   stroke(seam,fibre,k%3?carmine:red,-.009+k*.00225,h,-.002+.0005*k,-.009+(k+1)*.00225,-.0015+.0005*k,.0022,.0018)
  }
 }
 for(const s of B){
  stroke(pair,fibre,ox,s*.009,.0055,.072,s*.017,.078,.0016,.0015)
  for(const u of B){
   const x=.126*s,z=.083*u
   disk(notice,hardware,brass,x,.0001,z,.002,.009)
   lathe(notice,hardware,gold,x,.009,z,[[.008,0],[.007,.0018],[.005,.0027],[.0001,.0029]])
  }
 }
 block(notice,wood,oak,0,-.004,0,.293,.009,.214)
 for(const s of B)block(notice,hardware,brass,s*.14,.001,0,.003,.001,.21)
 block(packet,fibre,linen,0,.002,0,.281,.004,.164)
 for(const s of B)stroke(packet,fibre,oak,s*.139,.0043,.08,0,-.028,.00072,.00036)
 slab(packet,fibre,cream,[[-.005,.03],[.005,.03],[.14,-.081],[-.14,-.081]],.005,.0014)
 for(const s of B)stroke(packet,fibre,ox,s*.133,.00595,-.081,s*.133,-.05,.0032,.0004)
 for(let j=0;j<9;j++)disk(packet,glaze,ox,.012*Math.cos(j*turn/9),.005,.02+.012*Math.sin(j*turn/9),.008,.0035)
 disk(packet,glaze,carmine,0,.006,.02,.017,.0039)
 loop(packet,glaze,red,0,.0101,.02,.014,.014,.0016,.0014)
 for(const s of B)stroke(packet,glaze,ox,s*.008,.0103,.015,0,.028,.002,.0012)
 for(const [g,batch] of batches)for(const [m,v] of batch){
  const shape=own(new T.BufferGeometry())
  shape.setAttribute('position',new T.Float32BufferAttribute(v.xyz,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(v.rgb,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(v.uv,2))
  shape.setIndex(v.ix);shape.computeVertexNormals()
  const mesh=new T.Mesh(shape,m)
  mesh.name=g.name+' / '+m.name;mesh.receiveShadow=true;mesh.castShadow=true
  g.add(mesh)
 }
 batches.clear();colours.clear()

 function update(t=0,p={}){
  p=p||{}
  const resolved=p.decision==='uncut'?'cot72':p.decision==='post'||p.decision==='mend'?'tray72':null
  const site=stations.some(([key])=>key===p.site)?p.site:null
  const address=p.decision?resolved:site
  const active=!!(p.open||p.decision)
  const inspection=site&&site===address&&!p.decision
  const preview=inspection&&(p.preview===1||p.preview===2)?p.preview:0
  const back=!!inspection&&p.side==='back',first=p.first==='piano72'||p.first==='tray72'?p.first:null
  root.visible=false
  for(const [key,level,side] of stations){
   const shown=active&&(p.level==null||p.level===level)&&(p.sideSign==null||p.sideSign===side)&&(!site||site===key)
   rooms[key].visible=shown
   if(shown)root.visible=true
   if(scars[key])scars[key].visible=first===key
  }
  work.visible=!!address&&rooms[address].visible
  draft.visible=!!inspection
  stand.visible=p.decision==='post'
  navy.visible=sample.visible=draft.visible
  pair.visible=p.decision==='mend';packet.visible=p.decision==='uncut';notice.visible=p.decision==='post'
  unused.visible=!first;spent.visible=!!first
  sheer.map=back?maps.back:maps.face
  sheer.emissiveMap=sheer.map
  sheer.emissive.setHex(preview===2?0xc6ac79:preview===1?0x110904:0)
  sheer.roughness=preview===1?.38:.76
  const at=rooms[address]
  const tilt=notice.visible?.67:preview===2?.38:preview===1?.182:0
  const breath=preview?.0014*Math.sin(2.29*t):0
  work.position.set(at?.position.x??0,(at?.position.y??0)+.002+(notice.visible?.009:0)+.11*Math.sin(tilt)+breath,at?.position.z??0)
  work.rotation.set(tilt,at?.rotation.y??0,0,'YXZ')
  sample.position.x=back?.179:0
  sample.rotation.y=back?.085:0
  Object.assign(root.userData,{site,address,first,preview,side:back?'back':'face',decision:p.decision||null})
 }
 function dispose(){
  root.removeFromParent()
  for(const o of owned)o.dispose()
  owned.clear()
 }
 update()
 return {root,update,dispose}
}
