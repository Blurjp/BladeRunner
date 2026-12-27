// A single folded pattern and a sheet of spent carbon. All coordinates
// are local to the table or the paper, including the torn registration edge.
export function drawSwatch80(canvas,t,p={}){
 const c=canvas?.getContext?.('2d')
 if(!c||!canvas.width||!canvas.height)return
 p=p||{}
 const time=Number.isFinite(t)?t:0
 const angle=p.preview===1?1:p.preview===2?2:0
 const low=angle===1,through=angle===2,back=p.side==='back'
 const tray=p.site==='tray72',piano=p.site==='piano72'
 const print=p.first==='tray72'||p.first==='piano72'
 const mended=p.decision==='mend',posted=p.decision==='post'
 const tau=2*Math.PI,{sin,cos}=Math
 const amber='#ffe4a6',red='#a3312f',navy='#172134'
 let seed=9823
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const grad=(g,colors)=>{
  colors.forEach((color,k)=>g.addColorStop(k/(colors.length-1),color))
  return g
 }
 const wash=(x,y,u,v,...colors)=>grad(c.createLinearGradient(x,y,u,v),colors)
 const glow=(x,y,r,color)=>grad(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00'])
 const scope=(x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
 function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function oval(color,x,y,w,h=w,stroke=0,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau)
  if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function path(points){
  c.beginPath()
  points.forEach((q,n)=>!n?c.moveTo(...q):q.length===2?c.lineTo(...q):c.bezierCurveTo(...q))
 }
 const fill=(color,points)=>{path(points);c.closePath();c.fillStyle=color;c.fill()}
 const line=(color,w,points)=>{path(points);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 const speckle=(color,x,y,w,h,n)=>{c.fillStyle=color;for(let j=0;j<n;j++)c.fillRect(x+random()*w,y+random()*h,random()*1.65+.4,.42+random())}
 function pin(x,y,r){
  oval('#2d14105e',x+1-(low?10:1),y+3,r*1.2,r)
  oval('#42291e',x,y+1,r+1)
  oval(wash(x-r,y-r,x+r,y+r,'#62361a','#fdebab','#cb9145','#664121','#ecbf69'),x,y,r)
  oval('#ffefaf',x,y,r-2,r-2,.9)
  oval('#fff6c6',x-1+1.8*sin(time*.61),y-r*.48,1.8,.85)
 }

 function table(){
  seed=315
  if(piano){
   rect(wash(0,0,0,300,'#241927','#784233','#392433','#150e1b'),0,0,800,300)
   for(let i=0;i<95;i++)rect(i%2?'#ff975114':'#100f214a',random()*400,random()*300,670,random()*1.2)
   scope(715,-34,-.06,()=>{
    rect('#130f19',-18,-4,153,378)
    rect('#ae8b57',-12,2,2,378)
    for(let k=0;k<13;k++){
     const y=k*31
     rect(wash(0,y,105,y+23,'#815849','#eed4a4','#fff0cb','#ad8865'),0,y,120,29)
     rect('#86654d',3,y+26,120,1)
    }
    for(let k=1;k<13;k++)if(![3,6].includes(k%7)){
     const y=k*31
     rect('#291920a1',39,y-10,83,22)
     rect(wash(30,y-9,33,y+8,'#6e5d59','#1a1a22','#060c14'),39,y-9,92,16)
     rect('#e2ca9e7a',42,y-8,67,1)
    }
   })
   for(const y of [24,277])line('#dba6649c',1,[[0,y],[96,y]])
  }else if(tray){
   rect(wash(0,0,800,150,'#526966','#b7c3ac','#437073'),0,0,800,300)
   speckle('#122d365e',0,0,800,300,900)
   for(const x of [-14,808]){
    oval('#14323c7f',x,134,111)
    oval(wash(x-60,11,x+64,216,'#82b5b3','#f2e6b8','#395f70'),x,124,108)
    oval('#4a7779',x,124,100,100,2)
    oval('#fff3e1a6',x,124,93,93,4)
   }
   oval('#4d3026',-7,119,76)
   oval('#251820',-9,120,72)
   for(let k=0;k<17;k++)oval('#bc7a46',-5+68*cos(.16*k-1.2),120+68*sin(.16*k-1.2),random()*2+.3)
   oval('#543c3289',766,129,12,28)
   oval(wash(739,97,773,145,'#283f4c','#fff3c8','#394354','#e1dbc7'),761,123,14,26)
   line('#d5c9a6',6,[[760,146],[750,253]])
   line('#ffffd6',1.1,[[757,150],[747,251]])
  }else{
   rect(wash(0,0,670,102,'#455968','#796b56','#434c52'),0,0,800,300)
   for(let x=0;x<800;x+=4)rect('#18193047',x,0,1.2,300)
   for(let y=0;y<300;y+=4)rect('#eed9a52b',0,y,800,.8)
   scope(754,72,.36,()=>{
    oval('#08172c83',-8,14,44,55)
    rect('#73212b',-28,-29,56,62)
    for(let k=0;k<40;k++)line(k%3?'#db5043':'#5d2630',1,[[-29,1.5*k-28],[28,1.5*k-30]])
    for(const y of [-38,30])rect(wash(-36,0,36,0,'#916445','#f4d092','#694436'),-36,y,72,9)
    line(red,1.8,[[-24,12],[-47,45,55,54,24,96],[7,127,54,127,65,137]])
   })
  }
 }

 // The tear turns inwards along the right edge. The longest chalk line
 // continues past the paper and is trimmed only by this physical contour.
 const outline=[[121,27],[284,21],[398,25],[469,22],[595,28],[654,24],
  [655,65],[651,89],[655,96],[645,104],[649,111],[632,123],[639,129],
  [621,139],[629,149],[623,157],[642,166],[641,177],[655,190],
  [660,250],[645,268],[396,274],[264,269],[123,277],[119,224],[122,174],[117,103]]
 function grain(){
  speckle('#5c302735',100,16,580,268,1200)
  speckle('#fffbe956',100,16,580,268,920)
  for(let k=0;k<176;k++){
   const x=119+random()*555,y=22+random()*261
   line(k%2?'#40241824':'#fffcec32',.55,[[x,y],[x+3+8*random(),y+random()*3-1.5]])
  }
 }
 function coffee(){
  scope(222,94,-.22,()=>{
   for(let j=0;j<160;j++){
    const a=tau*j/160,r=48+random()*1.8
    if(j%9)oval(j%3?'#833e2034':'#6d2c183e',r*cos(a),r*sin(a)*.9,2.7,.7+random()*2.4,0,a+1.57)
   }
   oval('#9d502212',0,0,48,44)
   oval('#a05a2e44',0,0,50,45,1.3)
   for(const [x,y,r] of [[45,36,4],[51,42,1.7],[62,43,1],[56,-4,1.4]])oval('#88451860',x,y,r)
  })
 }

 function edgeThread(){
  ;[0,15,33,50,71,85].forEach((y,k)=>{
   const x=139+k%3
   oval('#40241f',x,55+y,1.7)
   oval('#40241f',x+3,64+y,1.7)
   line('#46171770',4,[[x-1,56+y],[x+3,64+y]])
   line(red,3,[[x,55+y],[x+3,64+y]])
   line('#f68868',.8,[[x+1,55+y],[x+3,62+y]])
  })
 }
 function swatch(){
  scope(153,175,-.091,()=>{
   fill('#1d172359',[[-11,5],[145,5],[143,87],[-7,93]])
   rect(wash(0,0,115,99,'#1f344c','#335f76','#152944'),0,0,140,80)
   for(let k=0;k<46;k++){
    const x=3*k
    line('#7296a9',.7,[[x,-random()*4],[x,80+random()*5]])
   }
   for(let k=0;k<25;k++){
    const y=3*k+3
    line('#07153082',1.3,[[-random()*6,y],[143+random()*3,y]])
   }
   for(let x=2;x<137;x+=6)for(let y=4;y<76;y+=7)
    line('#98c9dc50',1.2,[[x,y],[x+3,y+4]])
   line('#274c62',1,[[138,71],[169,69,166,98,186,85]])
   line('#b7dcdf',1.1,[[14,75],[17,102,4,87,8,95]])
   // A yellowed shell button with a countersunk rim and crossed thread.
   scope(67,38,.3,()=>{
    oval('#030c21bb',low?-12:0,4,24)
    oval('#745f50',0,2,22)
    oval(wash(-16,-19,18,20,'#ffffd3','#a6886f','#fff8cd','#d0b796'),0,0,22)
    oval('#7d6258',0,0,16,16,1.9)
    oval('#fff9ca',0,-1,16,16,1)
    for(const x of [-5,5])for(const y of [-5,5])oval('#241831',x,y,2.8)
    line(red,2.5,[[-5,-5],[5,5]]);line(red,2.5,[[5,-5],[-5,5]])
    oval('#fffdd8',6+3*sin(time*.71),-16,4,1.6,0,.38)
   })
  })
 }

 function tailoring(){
  const edge=[[142,263],[242,275,313,264,335,192],[367,103,325,83,486,46],[617,30]]
  line('#855740a6',1.1,edge)
  for(let j=0;j<36;j++){
   const f=j/36
   const x=336+290*f,y=202-162*Math.sqrt(f)
   if(j>1)line('#a564468b',1,[[x,y],[x+4,y-1.6/Math.sqrt(f)]])
  }
  line('#96513686',1.3,[[318,269],[340,218],[342,271]])
  line('#9c653d6e',1.1,[[546,264],[568,231],[594,269]])
  line('#7347376c',1.2,[[322,35],[304,108],[312,226]])
  line('#7e4b2e80',1,[[358,245],[594,245]])
  fill('#9465479c',[[354,245],[367,241],[367,249]])
  fill('#9465479c',[[599,245],[586,241],[586,249]])
 }

 // The carbon picks up a single surface. Nothing here depends on the
 // current room. The first impression survives every subsequent visit.
 function transfer(){
  if(!print)return
  const dark=back?'#95d4ed':'#1a365d'
  const fine=back?'#e9f5ed':'#253052'
  const chalk=(points,w)=>{
   line(back?'#a8f2fd50':'#22365e47',w+3,points)
   line(dark,w,points)
   scope(-1,1.5,0,()=>line(fine,.7,points))
  }
  if(p.first==='tray72'){
   // Marks left by successive lengthenings. The last returns on itself.
   for(const [x,y,l,dy] of [[365,167,29,-2],[405,158,27,-3],[460,147,25,-1],
    [505,138,24,-2],[530,126,30,-2],[583,113,21,-2]]){
    chalk([[x,y-l/2],[x+dy,y+l/2]],3.8)
    for(let j=0;j<9;j++)oval(back?'#baf9ff3c':'#11234445',x+random()*8-5,y+(random()-.5)*l,.9)
   }
   chalk([[589,135],[571,151,551,105,573,88],[600,65,621,115,598,134],[590,140,575,137,575,130]],2.4)
   line(back?'#c4eff488':'#21326669',1.4,[[357,188],[386,190,489,165,553,145]])
  }else{
   // The middle finger extends beyond the torn area of the pattern.
   // Clip to the paper rather than drawing any contour at the break.
   chalk([[303,119],[332,119,349,107,371,88],[389,67,422,65,438,62],
    [455,57,468,73,452,82],[439,88,430,92,427,99],[453,106,492,94,522,96],
    [581,93],[610,92,607,114,584,115],[515,120],[500,120,498,127,514,127],
    [669,128],[691,128,689,149,669,149],[521,149],[502,148,501,156,520,156],
    [591,158],[611,159,609,180,591,180],[509,178],[493,179,493,185,506,185],
    [555,189],[578,190,576,207,555,208],[479,209],[449,210,419,224,369,210],
    [341,200,329,198,302,200]],2.3)
   for(let j=0;j<65;j++)oval(back?'#c9f6ff58':'#121f3949',440+174*random(),127+4*(random()-.5),.8)
  }
  if(back&&p.revealed===true)scope(539,218,-.11,()=>{
   c.scale(-1,1)
   // Mirror writing picked up by the back of the carbon. Draw the nib
   // paths instead of relying on a particular font being installed.
   const nib='#f3e2b5'
   line(nib,2.2,[[0,21],[4,1]])
   line(nib,2.1,[[1,4],[18,-6,24,13,4,12],[11,12,9,23,18,20]])
   line(nib,2.1,[[26,1],[27,21],[36,7],[39,20],[49,-1]])
   oval(nib,21,20,1)
  })
 }

 function joinPaper(){
  const split=[[397,24],[399,44],[392,54],[396,72],[391,105],[398,117],
   [393,129],[396,150],[391,165],[394,173],[390,207],[396,234],[393,253],[396,275]]
  line('#cfb493',8,split)
  line('#272137',4,split)
  for(let j=0;j<14;j++){
   const x=393+2*sin(j),y=32+17*j
   const ends=[[x-12,y],[x+13,y+7]]
   for(const [u,v] of ends)oval('#281827',u,v,2.1)
   line('#50142483',3.1,[[x-12,y+2],[x+13,y+9]])
   line('#ac352d',2.6,ends)
   line('#ffac7c',.8,[[x-11,y-1],[x+10,y+5]])
   if(j%2===0)line(red,1.6,[[x+13,y+7],[x-10,y+17]])
  }
  line(red,1.9,[[406,261],[421,267,444,231,465,250]])
  line(red,2,[[406,261],[426,241,432,273,406,261]])
 }

 function sheet(){
  // A narrow lip of blue paper peels clear of the pattern on its face.
  const cream=wash(150,12,570,270,'#d6b481','#ffe6ae','#ead099','#f8e5b4','#d7b37c')
  const carbon=wash(90,0,546,273,'#162241','#21416a','#112641','#345274','#102339')
  const shadow=low?-25:-7
  scope(shadow,7,0,()=>fill('#0b162ba8',outline))
  scope(-20,5,-.032,()=>{
   fill('#120f1b4f',outline)
   fill(back?cream:carbon,outline)
  })
  scope(0,0,0,()=>{
   fill('#130c22',outline);c.clip()
   rect(back?carbon:cream,95,17,584,262)
   grain()
   if(!back){tailoring();coffee()}
   else{
    oval('#f0b89114',222,94,49,44,3)
    for(let j=0;j<57;j++)line('#aacde920',1.1,[[134,38+j*3.7],[600,39+j*3.7]])
   }
   // Broad hinge and secondary cross-fold. The grazing source reaches
   // the lip of each crease before it reaches the lower half.
   rect(wash(362,0,426,0,'#3f272000',low?'#1e1b2466':'#1e1b2420','#fff3e394','#ffe5c220','#ffe5c200'),362,20,64,260)
   rect(wash(0,128,0,161,'#2b243400','#24132a1c','#fffbda52','#fffad300'),114,128,555,34)
   if(!mended){
    line('#391d266e',1.7,[[397,23],[394,155],[397,270]])
    line('#ffefbe95',1,[[398,23],[395,155],[398,270]])
   }
   if(through){
    rect(glow(448+26*sin(.68*time),142,322,back?'#89c6f154':'#fff5a8c8'),106,11,561,282)
    for(let x=150;x<651;x+=5)rect('#fff2c91a',x,23,.65,249)
   }
   transfer()
   if(mended)joinPaper()
   edgeThread()
  })
  line(back?'#c8d8dbad':'#ffe9b7',1.7,outline.slice(0,18))
  for(let j=0;j<17;j++){
   const x=625+random()*5,y=139+random()*11
   line('#f9e3b4a9',.65,[[x,y],[x+random()*6,y-2]])
  }
  seed=121
  if(!back)swatch()
  if(posted){
   for(const [x,y] of [[155,42],[625,45],[633,248],[143,253]])pin(x,y,8)
  }
 }

 function sealed(){
  rect('#1618286c',113,42,579,239)
  rect(wash(177,26,501,253,'#ebb974','#fff4c5','#d7b27d'),122,31,568,236)
  fill('#f7dcaa',[[122,267],[389,83],[690,267]])
  line('#a9774b',1,[[122,267],[389,83],[690,267]])
  fill('#4c2a2b55',[[122,34],[690,34],[397,212]])
  fill(wash(389,35,407,197,'#ffedc8','#d9b078','#fff3c0'),[[122,31],[690,31],[404,199]])
  scope(0,0,0,()=>{
   path([[122,31],[690,31],[690,267],[122,267]]);c.clip();grain()
  })
  // Smooth wax impression without a letter or monogram.
  oval('#49202e6b',398,197,32,28)
  oval(wash(368,167,432,215,'#d66e45','#862a2e','#52192b','#c15336'),405,190,32,29)
  oval('#651929',405,190,23,22,3)
  oval('#f0936f',406,191,24,23,1)
  line('#ffa172',2,[[386,180],[391,171,399,171,404,170]])
 }

 function pocket(){
  rect('#12132077',209,33,378,248)
  rect(wash(200,31,570,261,'#0a1522','#293039','#07121f'),216,33,375,238)
  rect('#f5db9d',228,21,344,176)
  for(let j=0;j<4;j++)rect(j===3?navy:'#c8ab7e',228,23+3*j,344,1.3)
  for(let j=0;j<30;j++)rect('#8c5f3528',231+random()*327,28+random()*46,random()*10,1)
  const flap=[[208,52],[292,46,326,90,398,90],[484,90,526,45,585,53],
   [593,250],[592,274,585,277,554,278],[232,275],[208,275,204,267,205,241]]
  scope(0,0,0,()=>{
   fill(wash(232,37,525,282,'#252831','#414043','#161923','#090e18'),flap)
   c.clip()
   speckle('#d4ddd935',201,43,389,239,1600)
   for(let j=0;j<88;j++)oval('#00102161',206+random()*376,48+random()*223,2,.62)
   for(let x=219;x<587;x+=9)rect('#cc9168',x,263,5,1.3)
   for(let y=59;y<260;y+=9)for(const x of [218,577])rect('#cc9168',x,y,1.3,5)
  })
  line('#b38b68',1.5,flap.slice(0,3))
  rect('#130f1c69',372,17,67,152)
  rect(wash(370,28,425,23,'#2e272b','#5c4840','#221f28'),376,17,59,145)
  pin(405,140,13)
 }

 function lamp(){
  const breath=sin(.61*time)
  if(low){
   const x=517+59*breath
   rect(wash(x-453,167,x+238,114,'#110e2954','#170f1914','#ffdc872b','#ffcd663a'),0,0,800,300)
   rect(wash(x-66,0,x+66,62,'#fff4bc00','#fff8cf3a','#ffe3a900'),0,0,800,300)
  }else{
   const x=through?410+breath*38:228+breath*16
   rect(glow(x,through?144:68,through?420:331,through?'#ffe28d32':'#fefbeb20'),0,0,800,300)
  }
  seed=76
  for(let j=0;j<28;j++){
   const x=random()*800+sin(time*.22+j)*8,y=random()*300+cos(time*.18+j)*7
   oval(j%2?'#fff7d855':'#fff8fb2c',x,y,random()+.3)
  }
  scope(400,150,0,()=>{
   c.scale(2.18,1)
   rect(grad(c.createRadialGradient(0,0,69,0,0,231),
    ['#030e1f00','#0514230a','#090e2860','#030c1de8']),-205,-176,410,352)
  })
 }

 c.save()
 try{
  c.scale(canvas.width/800,canvas.height/300)
  c.lineJoin='round';c.lineCap='round'
  table()
  seed=1589
  scope(400,150,piano ? -.04 : tray ? .032 : -.01,()=>{
   c.translate(-400,-150)
   if(p.decision==='uncut')sealed()
   else if(p.decision==='pocket')pocket()
   else sheet()
  })
  lamp()
 }finally{c.restore()}
}
