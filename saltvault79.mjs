// Static masonry, glass, machine plinths and fittings in local metres.
// X right, D into the shop, Z up. Blender positions the road at (-69,25,0).
// Moving shutters, leaves, drum, cord, labels and lighting belong to Salt79.h.
import {writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

export function makeVault79(){
 const pieces=[],boxes=[],beams=[]
 const snap=n=>Math.round(n*1e5)/1e5
 let seed=170649
 const noise=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const pick=a=>a[Math.floor(noise()*a.length)]
 const ink='142429',iron='26383c',brass='bc8945',copper='7a412e',salt='b2afa0',cream='f2dcac',blue='509caa',aqua='8bdee0',amber='ffab58'
 const tile=['276969','27575d','487b76','467477','366361','27575d']
 const brick=['754337','6a4037','835744','855545','704a40','70493b']
 function box(mat,color,...coords){
  const data=[mat,color,...coords.map(snap)]
  boxes.push(data);pieces.push(data)
 }
 function beam(mat,color,a,b,w){
  const data=[mat,color,a.map(snap),b.map(snap),w]
  beams.push(data);pieces.push(data)
 }
 // Flush threshold on the older pavement. The floor is a bed with inset,
 // individually laid tiles, two brass guides and a stained centre drain.
 box('Stone',iron,0,3.5,-.037,14,7,.06)
 for(let row=0;row<14;row++)for(let col=0;col<28;col++){
  const d=.25+.5*row,x=-6.75+col*.5
  const checker=(row+col)%2
  const tint=col===12||col===15?'977958':row===10||col===5||col===22?'37525a':
   checker?pick(['535958','4a5756','475151']):pick(['434947','455052','404849'])
  box('Tiles',tint,x,d,-.004,.495,.496,.009)
 }
 for(const side of [-1,1]){
  box('Alloy',brass,side*.994,2.71,.001, .021,5.42,.002)
  for(let j=0;j<12;j++)box('Alloy',brass,side*.081,1.785+j*.044,.001,.153,.016,.002)
 }
 box('Tar',ink,0,2.035,.0007,.34,.61,.0003)
 // Recesses and glass laundry gallery above the old sealed platform.
 box('Stone','303637',0,6.875,3.09,14,.25,6.18)
 box('Stone','463933',0,3.5,6.22,14,7,.11)
 box('Stone','31383a',0,.125,4.625,14,.25,3.05)
 box('Stone','302f2b',0,3.675,9.274,14,7.35,6.018)
 box('Alloy',ink,0,-.027,3.636,12.99,.13,.78)
 box('Practical',amber,0,-.135,3.253,12.98,.06,.019)
 for(let i=-4;i<=4;i++){
  const x=i*1.483
  box('Alloy',ink,x,-.015,5.128,1.44,.204,1.96)
  box('Tiles',pick(['839189','51727b','8a8269','3e5b66']),x,-.119,5.14,1.359,.018,1.865)
  box('Alloy',brass,x,-.143,5.24,1.384,.035,.032)
  for(let j=-3;j<=3;j++)box('Alloy',iron,x+j*.209,-.147,5.111,.025,.036,1.871)
  if(i%3===0)box('Practical',i<0?aqua:amber,x,-.174,5.793,1.24,.018,.026)
  for(let k=0;k<2;k++){
   const z=7.72+2.83*k
   box('Alloy',ink,x,.002,z,1.294,.249,2.111)
   box('Tiles',pick(['817365','45616a','704a3a']),x,-.139,z,1.193,.045,1.98)
   for(let n=-3;n<=3;n++)box('Alloy',iron,x,-.186,z+.245*n,1.172,.061,.035)
  }
 }
 for(const side of [-1,1]){
  box('Stone','49382f',side*4.25,.125,1.55,5.5,.25,3.1)
  box('Stone','384244',side*6.86,3.5,3.1,.28,7,6.2)
  for(let row=0;row<13;row++)for(let j=0;j<11;j++){
   box('Tiles',row===9?'926b43':pick(tile),side*(1.75+.5*j),-.014,.119+.238*row,.493,.024,.233)
  }
  for(let j=0;j<7;j++)for(let r=0;r<6;r++){
   box('Tiles',r===4?'a3733c':pick(tile),side*6.708,.719+.924*j,.201+r*.393,.026,.917,.388)
  }
  for(let i=0;i<3;i++){
   const x=side*(1.555+.061*i)
   box('Alloy',i===1?brass:ink,x,.083,1.56,.056,.313,3.12)
   box('Practical',side<0?amber:aqua,x,-.079,1.793,.016,.009,.986)
  }
  for(let i=0;i<3;i++){
   const x=side*(2.46+i*1.561)
   box('Alloy',ink,x,-.077,1.717,1.348,.128,2.003)
   box('Tiles',pick(['4c5458','475859','895e3f']),x,-.153,1.718,1.201,.028,1.866)
   for(let k=0;k<10;k++)box('Alloy',k===8?brass:iron,x,-.195,.89+k*.183,1.19,.044,.018)
   box('Practical',side<0?amber:aqua,x,-.207,2.588,1.17,.037,.035)
  }
  // Overhead supply pipes carried on pressed hangers.
  for(let j=0;j<3;j++){
   const x=side*(5.8+j*.16)
   box('Alloy',j===0?copper:iron,x,3.49,3.291,.104,6.53,.109)
   for(let k=0;k<7;k++)box('Alloy',brass,x,.615+.941*k,3.291,.122,.055,.126)
  }
 }
 // Ceramic ribs over the three bays. Intrados remain above 2.8 m.
 for(const d of [.516,3.264,5.146]){
  for(const cx of [-4.46,0,4.46]){
   const point=a=>[cx+2.22*Math.cos(a),d,2.893+1.464*Math.sin(a)]
   for(let i=0;i<24;i++){
    const a=i*Math.PI/24,b=(i+1)*Math.PI/24
    beam('Tiles',i===11?brass:pick(['84614f','7d5144','966f58','8d6651']),point(a),point(b),.147)
   }
   box('Alloy',ink,cx,d,4.601,1.878,.213,.169)
   box('Practical',cx<0?amber:aqua,cx,d,4.493,1.726,.133,.058)
   for(const s of [-1,1])box('Alloy',iron,cx+.72*s,d,5.442,.024,.024,1.482)
  }
 }
 // Brick infill is still legible within the sealed bus arch.
 for(let r=0;r<21;r++){
  const z=.097+r*.187
  for(let j=-6;j<=6;j++){
   const x=.349*j+(r%2)*.174
   if(Math.abs(x)>2.11||(z>2.153&&x*x+(z-2.153)**2>3.55))continue
   box('Stone',pick(brick),x,6.741,z,.341,.051,.178)
  }
 }
 for(let i=0;i<28;i++){
  const pt=k=>[2.019*Math.cos(k*Math.PI/28),6.67,2.153+2.019*Math.sin(k*Math.PI/28)]
  beam('Stone',i===13?salt:pick(brick),pt(i),pt(i+1),.232)
 }
 for(const s of [-1,1]){
  box('Stone',copper,s*2.02,6.681,1.05,.223,.19,2.1)
  const x=4*s
  box('Stone',iron,x,6.074,.391,3.396,1.34,.777)
  box('Alloy',brass,x,6.08,.788,3.396,1.345,.036)
  box('Tiles',ink,x,6.072,.833,3.396,1.34,.055)
  box('Alloy',ink,x,6.581,1.875,3.36,.32,2.036)
  for(let j=-4;j<=4;j++){
   box('Tiles',pick(tile),x+j*.366,5.391,.44,.354,.017,.641)
   box('Alloy',brass,x+j*.366,5.379,.664,.031,.009,.031)
  }
  for(const sign of [-1,1]){
   box('Alloy',iron,x+sign*1.351,5.96,1.787,.111,.71,1.872)
   box('Practical',s<0?amber:aqua,x+sign*1.351,5.588,1.811,.023,.022,1.76)
  }
  box('Alloy',brass,x,6.021,2.786,3.12,.87,.198)
  box('Practical',s<0?amber:aqua,x,5.947,2.673,2.421,.105,.014)
 }
 return {schema:1,origin:[-69,25,0],boxes,beams,count:pieces.length}
}
export function checkVault79(doc){
 if(doc.count!==doc.boxes.length+doc.beams.length||doc.count<1170)throw Error('Missing masonry')
 const types=new Set(['Stone','Alloy','Tar','Tiles','Practical'])
 for(const [type,tint,...data] of [...doc.boxes,...doc.beams]){
  if(!types.has(type)||!/^[0-9a-f]{6}$/.test(tint)||!data.flat().every(Number.isFinite))throw Error('Bad finish')
 }
 for(const [,,x,y,z,w,d,h] of doc.boxes){
  if(w<=0||d<=0||h<=0)throw Error('Empty box')
  if(z+h/2<=.01||z-h/2>2.55)continue
  const left=Math.abs(x)-w/2,edge=Math.abs(x)+w/2,near=y-d/2,far=y+d/2
  const machine=left>2.16&&edge<5.84&&near>5.32
  const wall=near>6.54||left>6.58||(left>=1.499&&far<.3)
  if(!(machine||wall))throw Error('Obstructed walk '+[x,y,z])
 }
 for(const [,,a,b,w] of doc.beams)if(Math.min(a[2],b[2])-w<2.45&&Math.min(a[1],b[1])<6.6)throw Error('Low rib')
 return doc.count
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const data=makeVault79()
 console.log(checkVault79(data),'static fittings')
 if(!process.argv.includes('--check'))writeFileSync(join(resolve(process.argv[2]),'SaltShell.json'),JSON.stringify(data),{flag:'wx'})
}
