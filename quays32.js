function quays32(i,{box,cyl,label,block,anim}){
 const slate=0x1c2529,al=0x9ca49c,brass=0xad733c,umber=0x623632,ceramic=0xd5d2be,red=0xc44229,blue=0x58def7,black=0x101518
 const tools=(x,z,w,d,h,c=slate)=>{
  box(x,h-.061,z,w,.122,d,c,0,'wood')
  for(let u of [-1,1])for(let v of [-1,1])box(x+u*(w*.5-.13),h*.5,z+v*(d*.5-.13),.122,h,.122,al,0,'metal')
  block(x,z,w,d)
 }
 const rug=(x,z,w,d,c)=>{
  box(x,.02,z,w,.015,d,c)
  for(let j of [-1,1])box(x,.03,z+j*(d/2-.068),w-.12,.011,.028,brass)
 }
 const chair=(x,z,dir)=>{
  box(x,.245,z,.62,.45,.55,slate)
  box(x,.7,z+.31*dir,.65,.89,.15,umber)
  box(x,.52,z,.667,.14,.62,umber)
  block(x,z,.68,.8)
 }
 // Sight lines from the entry and from both sides of each workbench.
 // All graphics are painted into the sign textures owned by the venue.
 const tau=Math.PI*2,hp=Math.PI*.5
 function paint(x,y,z,w,h,yaw,name,draw){
  const mat=label(x,y,z,w,h,name,'#ffdd9e','#0d1b23',yaw)?.material
  const canvas=mat?.map?.image,g=canvas?.getContext?.('2d')
  if(!g?.scale)return
  g.save();g.scale(canvas.width/w,canvas.height/h)
  const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const text=(s,x,y,size,color,font='sans-serif')=>{
   g.font='bold '+size+'px '+font;g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
   g.fillText(s,x,y,w*.93)
  }
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
  draw(rect,text,disc,g,w,h)
  g.restore();mat.map.needsUpdate=true
 }
 function hanger(x,z,w,y,depth,color,kind='metal'){
  for(const a of [-1,1])cyl(x+a*(w/2-.09),(y+4.29)/2,z,.021,4.29-y,color,kind)
  box(x,y,z,w,.072,depth,color,0,kind)
 }
 function plaque(s,z,y,w,h,name,fn,tint){
  box(s*8.847,y,z,.095,h+.16,w+.14,black,0,'metal')
  for(const v of [-1,1]){
   box(s*8.778,y+v*(h/2+.047),z,.05,.048,w+.09,tint,0,'lit')
   box(s*8.778,y,z+v*(w/2+.037),.062,h+.137,.045,al,0,'metal')
  }
  paint(s*8.788,y,z,w,h,-s*hp,name,fn)
 }
 function rook(rect,text,disc,g,w,h){
  rect(0,0,w,h,'#2e1221')
  for(let n=0;n<32;n++)rect(w*n/32,0,.013,h,'#682533')
  disc(w/2,h*.47,h*.416,'#be5433');disc(w/2,h*.47,h*.389,'#170e1a')
  disc(w/2,h*.477,h*.293,'#ff9c58')
  for(let k=0;k<11;k++)rect(.09,h*(.464+k*.027),w-.18,.018,'#2e1327')
  const x=w/2,y=h*.482,C='#201526'
  for(let j=-1;j<=1;j++)rect(x+h*(j*.124-.045),y-.182*h,.09*h,.129*h,C)
  rect(x-.169*h,y-.099*h,.338*h,.068*h,C)
  rect(x-.116*h,y-.041*h,.232*h,.201*h,C)
  rect(x-.159*h,y+.133*h,.318*h,.057*h,C)
  rect(x-.187*h,y+.169*h,.374*h,.054*h,C)
  rect(x-.025*h,y-.02*h,.05*h,.078*h,'#ec8055')
  text('R O O K   /   I X',x,h*.923,h*.081,'#fcd49a','Georgia')
 }
 function rookRoom(){
  // Relay cards and the six marked crossings, in the order of the ledger.
  for(const s of [-1,1]){
   plaque(s,4.01,2.983,2.818,1.907,'ROOK IX',rook,0xe9754d)
   plaque(s,-4.316,2.086,5.966,2.854,'CROSSINGS',(rect,text,disc,g,w,h)=>{
    rect(0,0,w,h,'#171e26')
    text('C R O S S I N G S     /     0 6',w/2,.221,.175,'#fac788')
    for(let j=0;j<34;j++)rect(.09+.171*j,.42,.008,h-.55,'#273941')
    for(let j=0;j<13;j++)rect(.07,.43+.183*j,w-.14,.009,'#273941')
    const pts=[[.704,1.016],[1.621,2.121],[2.379,.898],[3.426,1.955],[4.226,1.175],[5.222,2.02]]
    g.beginPath();g.lineWidth=.028;g.strokeStyle='#ea6471'
    for(const p of pts)g.lineTo(...p)
    g.stroke()
    pts.forEach(([x,y],k)=>{
     rect(x-.349,y-.398,.733,.887,'#0d121b');rect(x-.338,y-.413,.676,.822,'#eee0bf')
     rect(x-.288,y-.315,.576,.447,'#4f6576')
     for(let j=0;j<5;j++){
      const ht=.066+.041*((k*3+j*5)%8)
      rect(x-.25+j*.105,y+.097-ht,.093,ht,'#182333')
     }
     text('FERRY   0'+(s>0?6-k:k+1),x,y+.275,.108,'#442738')
     disc(x,y-.403,.046,'#e44838')
    })
   },0xcf4133)
   for(let j=0;j<7;j++){
    let z=-6.53+2.169*j
    box(s*8.863,2.13,z,.127,4.26,.115,brass,0,'metal')
    box(s*8.774,3.73,z,.052,.731,.054,0xef743f,0,'glow')
   }
   // Riser pipes and long copper extraction ducts over the counting tables.
   for(let n=0;n<3;n++){
    const x=s*(1.756+n*.287)
    cyl(x,3.958,-.021,.123,15.64,n===1?brass:slate,'metal',undefined,hp)
    for(let k=0;k<10;k++)cyl(x,3.958,-7.101+k*1.586,.145,.078,al,'metal',undefined,hp)
   }
   paint(s*5.571,2.93,-7.598,2.203,1.511,0,'ROOK IX',rook)
   hanger(s*4.85,-3.366,3.92,3.222,.49,brass)
   for(let q=0;q<4;q++){
    const x=s*(3.414+.957*q)
    cyl(x,3.036,-3.366,.228,.367,black,'metal')
    cyl(x,2.846,-3.366,.198,.039,0xffac62,'glow')
    cyl(x,2.932,-3.366,.232,.038,brass,'metal')
   }
  }
  for(let j=0;j<13;j++){
   const x=-7.188+j*1.195
   box(x,3.793,5.43,1.161,.103,4.19,j%3===0?0x401729:0x301827,0,'wood')
   box(x-.588,3.722,5.43,.017,.016,4.09,0xeb5e2b,0,'lit')
  }
  // Gilt inlaid cash trays and a spare counting rail.
  for(let q of [-1,1])box(4.75,.888,-3.35+q*.766,3.891,.082,.038,brass,0,'metal')
  for(let j=0;j<6;j++){
   const x=3.38+j*.53
   box(x,.874,-3.65,.41,.03,.296,0x17151a)
   for(let k=0;k<5;k++)box(x,.901,-3.745+k*.044,.246,.033,.017,bronze32(k),0,'metal')
  }
  function bronze32(k){return k%2?0xe0a75b:0xae725c}
  box(-4.9,.892,-2.282,4.421,.028,.031,blue,0,'lit')
  for(let n=0;n<6;n++)box(-6.59+n*.686,.897,-2.251,.061,.032,.041,0xe899ff,0,'glow')
 }
 if(i===3)rookRoom()
 function gym(){
  const navy='#0c2639',cream='#f8e3b5',orange='#e0502c'
  function anchor(r,t,d,g,w,h){
   const u=w/2,v=h*.4
   r(0,0,w,h,'#1d222a')
   for(let k=0;k<8;k++)r(.06,.133+k*h*.094,w-.12,.076,k%2?orange:'#703638')
   d(u,v,h*.317,cream);d(u,v,h*.289,navy)
   d(u,h*.269,h*.055,cream);d(u,h*.269,h*.028,navy)
   r(u-.018*h,h*.321,.036*h,h*.264,cream)
   r(u-.11*h,h*.362,.22*h,.031*h,cream)
   g.beginPath();g.lineWidth=h*.032;g.strokeStyle=cream
   g.arc(u,v,h*.172,.228,Math.PI-.228);g.stroke()
   for(let a of [-1,1])d(u+a*h*.167,v+.04*h,h*.024,cream)
   t('A N C H O R',u,h*.803,h*.119,cream)
   t('A T H L E T I C',u,h*.929,h*.058,'#f09851')
  }
  // Championship pennants float above the locker bank.
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    const x=s*(4.73+k*1.288)
    hanger(x,-6.402,1.06,3.966,.066,al)
    box(x,3.121,-6.402,1.018,1.613,.045,slate)
    paint(x,3.121,-6.372,1.016,1.611,0,'CHAMPIONS',(r,t,d,g,w,h)=>{
     r(0,0,w,h,s<0?'#153756':'#993025')
     for(let a=0;a<3;a++)r(0,.081+a*.059,w,.028,cream)
     t('PORT',w*.5,.393,.178,cream)
     d(w*.5,.813,.343,cream);d(w*.5,.813,.313,navy)
     t('0'+(s<0?k+1:6-k),w*.5,.83,.43,cream)
     t(['FLY','WELTER','HEAVY'][k],w*.5,1.329,.149,cream)
     r(0,1.474,w,.037,orange)
    })
   }
   plaque(s,-3.995,2.19,4.681,3.214,'ANCHOR',anchor,s<0?blue:red)
   plaque(s,2.601,2.488,5.834,2.188,'FIGHT CARD',(r,t,d,g,w,h)=>{
    r(0,0,w,h,navy);r(.039,.086,w-.078,.382,orange)
    t('B O U T    /    T H U R S D A Y',w/2,.285,.207,cream)
    const rows=['S. MOSS     /     R. DALE','F. HAZEL     /     T. HALL','J. PARK     /     W. BELL']
    for(let k=0;k<3;k++){
     let y=.771+.498*k
     r(.18,y-.151,.52,.35,k%2?orange:'#28748e')
     t('0'+(k+1),.44,y,.215,cream)
     t(rows[k],w*.5,y,.229,cream,'monospace')
     t('3 × 3',w-.47,y,.156,'#fda862')
     r(.154,y+.214,w-.31,.009,'#78929b')
    }
   },0xf0934c)
  }
  // Scoring gantry. The illuminated strip reacts to the same trigger as the bag.
  hanger(-4.978,2.379,5.14,3.558,.19,slate)
  for(let q of [-1,1]){
   box(-5,3.58,2.364+q*1.75,4.931,.195,.272,black,0,'metal')
   box(-5,3.473,2.364+q*1.75,4.787,.035,.176,q<0?blue:0xffbe74,0,'glow')
   box(-5+q*2.389,3.58,2.364,.172,.195,3.71,black,0,'metal')
   cyl(-5+q*2.389,3.866,2.364+q*1.75,.063,.643,al,'metal')
  }
  box(-5,3.001,2.378,2.436,1.051,.183,black,0,'metal')
  for(const q of [-1,1])paint(-5,3.012,2.378+.101*q,2.283,.901,q<0?Math.PI:0,'ROUND 03',(r,t,d,g,w,h)=>{
   r(0,0,w,h,'#12161c');t('ROUND     03',w/2,.16,.162,cream)
   t('01 : 48',w/2,.562,.504,'#ff4b27','monospace')
  })
  for(let j=0;j<10;j++){
   const o=anim(-5.9+.2*j,2.488,2.378,(ob,t,e)=>ob.scale.y=e<0?.442:.53+.45*Math.abs(Math.sin(e*4+j)))
   box(0,0,0,.154,.12,.193,j<6?blue:red,0,'glow',o)
  }
  for(let k=0;k<3;k++){
   const x=-7.43+k*2.53
   cyl(x,4.089,-3.35,.174,.141,slate,'metal')
   cyl(x,4.006,-3.35,.169,.039,k===1?red:al,'lit')
   for(let n=0;n<24;n++){
    const angle=n*tau/24
    box(x+.916*Math.sin(angle),.041,-3.35+.916*Math.cos(angle),.191,.008,.036,n%6?0x808589:ceramic,angle)
   }
  }
  // Full-width floor lane. The concealed return duct runs parallel overhead.
  for(let s of [-1,1]){
   box(1.737+1.306*s,.011,0,.053,.008,15.96,s>0?0xb6562b:0x305a91)
   for(let k=0;k<23;k++)box(1.737+1.194*s,.011,k*.68-7.45,.19,.008,.037,ceramic)
   cyl(1.72+.314*s,3.896,0,.256,15.75,al,'metal',undefined,hp)
   for(let k=0;k<13;k++)cyl(1.72+.314*s,3.896,k*1.21-7.26,.268,.044,black,'metal',undefined,hp)
  }
  for(let n=0;n<3;n++){
   const x=3.66+1.71*n
   hanger(x,2.473,1.302,3.726,.361,black)
   box(x,3.695,2.473,1.19,.093,.2,0xffc088,0,'glow')
  }
 }
 if(i===4)gym()
 function market(){
  const cream='#ffebbf',forest='#133a30',melon='#fc7949',lime='#bdde65',labels=['FRESH','SLICED','LOCAL']
  function ad(n){
   return (r,t,d,g,w,h)=>{
    const theme=n===1?forest:n===0?'#b5422d':'#ddaa36',ink=n===2?forest:cream
    r(0,0,w,h,theme)
    for(let j=0;j<19;j++)r(.031+j*w/19,0,.016,h,n===1?'#194a3e':'#d0763b')
    const cx=w*.49,cy=h*.432,rad=.289*h
    d(cx,cy+.12,rad*1.047,n===1?'#06241c':'#8e4123')
    d(cx,cy,rad*1.04,ink)
    d(cx,cy,rad*.954,n===1?lime:melon)
    d(cx,cy,rad*.782,cream)
    for(let j=0;j<9;j++){
     const a=tau*j/9
     g.beginPath();g.lineTo(cx,cy);g.arc(cx,cy,rad*.728,a+.035,a+tau/9-.035);g.fillStyle=n===1?'#95be40':'#ee742e';g.fill()
     d(cx+rad*.55*Math.cos(a+.334),cy+rad*.55*Math.sin(a+.334),.019*h,n===1?'#b3c752':'#ffb151')
    }
    d(cx,cy,.034*h,cream)
    t('W E S T    P I E R',w*.5,.072*h,.064*h,ink)
    t(labels[n],w*.5,.819*h,.143*h,ink,'Georgia')
    t('D A I L Y    /    0 6',w*.5,.943*h,.041*h,ink)
   }
  }
  for(let s of [-1,1]){
   // Stamped citrus adverts and fluted refrigeration returns.
   for(let j=0;j<3;j++){
    const z=-5.019+4.97*j
    plaque(s,z,2.174,3.613,3.075,'WEST PIER',ad(s===1?j:2-j),0xd0edbd)
    for(let k=0;k<7;k++)box(s*8.827,.339+k*.034,z,.093,.018,3.526,al,0,'metal')
   }
   for(let k=0;k<4;k++){
    let z=-7.522+k*5.01
    box(s*8.849,2.29,z,.163,4.51,.317,0x236057)
    box(s*8.769,2.25,z,.048,4.42,.047,0x97dfb8,0,'lit')
   }
  }
  // Low luminous six-bay eggcrate suspended below the structural ceiling.
  for(let j=0;j<12;j++){
   const x=-7.697+1.4*j
   box(x,4.039,.013,.096,.218,15.93,0xc4d0b3)
   if(j%2)box(x-.712,4.041,.018,.395,.071,15.91,0xc7fae7,0,'glow')
  }
  for(let k=0;k<13;k++)box(0,4.012,k*1.283-7.699,17.75,.096,.128,0x80a592)
  const aisles=[[-5.279,.068,'CHECKOUT'],[4.876,.069,'PRODUCE'],[-4.977,4.063,'DAIRY']]
  aisles.forEach(([x,z,name],n)=>{
   hanger(x,z,3.149,3.593,.155,0x204435)
   box(x,3.107,z,3.157,.946,.124,0x1c5648)
   for(const q of [-1,1])paint(x,3.107,z+q*.068,3.066,.863,q>0?0:Math.PI,name,(r,t,d,g,w,h)=>{
    r(0,0,w,h,forest);r(0,.79,w,.063,lime)
    r(0,0,.75,.79,n===0?melon:cream)
    t('0'+(n+1),.359,.401,.436,forest)
    t(name,1.899,.39,.267,cream)
   })
  })
  // Canvas scallops, handwritten shelf slips and slatted market crates.
  for(let k=0;k<20;k++){
   const x=2.296+k*.259
   box(x,2.752,-3.483,.258,.066,1.985,k%2?0x348776:ceramic)
   cyl(x,2.639,-2.501,.129,.083,k%2?0x348776:ceramic,'matte',undefined,hp)
   box(x,2.723,-2.501,.259,.185,.085,k%2?0x348776:ceramic)
  }
  for(let s of [-1,1])for(let d of [-1,1])cyl(4.755+2.39*s,1.826,-3.373+.773*d,.035,1.845,al,'metal')
  for(let k=0;k<5;k++){
   let x=2.74+k
   for(let j=0;j<4;j++)box(x,.131+j*.131,-2.472,.921,.108,.025,0xb88456,0,'wood')
   for(let d of [-1,1])box(x+d*.435,.474,-2.454,.054,.863,.051,0x543d24,0,'wood')
   label(x,.32,-2.428,.374,.191,['1.79','1.49','2.89','1.39','3.29'][k],'#1c361b','#f8db8b')
  }
  // Checkout belt edge rails and a thermal receipt curling from the till.
  for(const q of [-1,1])box(-4.903,.934,-3.32+q*.669,4.081,.097,.074,al,0,'metal')
  for(let k=0;k<7;k++)box(-6.409+k*.49,.77,-2.578,.361,.023,.012,k%2?0x4aa689:ceramic,0,'lit')
  box(-3.344,1.037,-3.799,.622,.343,.46,slate)
  box(-3.344,1.214,-3.813,.375,.011,.061,black)
  box(-3.344,1.229,-3.704,.218,.026,.225,ceramic)
  for(let k=0;k<6;k++)box(-3.341,1.244,-3.781+k*.03,.179,.008,.009,black)
  for(let j=0;j<3;j++){
   const x=-6.52+1.52*j
   for(let d of [-1,1]){
    box(x+d*.681,1.249,2.882,.032,1.842,.063,al,0,'metal')
    box(x+d*.619,1.28,2.94,.045,.526,.042,black)
    for(let k of [-1,1])box(x+d*.619,1.28+k*.23,2.901,.046,.039,.095,al,0,'metal')
   }
  }
  for(let j=0;j<7;j++){
   let x=(j-3)*2.143
   for(let k=0;k<4;k++)for(let u=0;u<3;u++){
    const a=x+(u-1)*.667,y=.181+k*.399
    box(a,y,-6.205,.338,.096,.016,0xe0c768)
    box(a,y,-6.195,.254,.029,.008,slate)
   }
  }
 }
 if(i===5)market()
 if(i===3){
  // The Rooks pool their earnings around an illuminated relief map of Pier Six.
  rug(-4.91,-3.5,6.3,5.6,0x50282c)
  tools(-4.9,-3.35,4.47,2.28,.86,umber)
  box(-4.9,.87,-3.35,4.21,.017,2.12,0x193d4a,0,'lit')
  for(let a=0;a<14;a++)for(let b=0;b<7;b++){
   if(a===8||b===2&&a>=8||a===9&&b<3)continue
   const height=(a*13+b*7)%10*.029+.044
   let x=-6.784+a*.29,z=-4.21+b*.286
   box(x,.89+height/2,z,.22,height,.219,(a+b)%4?0x4e7b86:0x9cbfba,0,'metal')
   box(x,.897+height,z,.187,.008,.185,(a+b)%5?0x255367:blue,0,'lit')
  }
  for(let n=0;n<6;n++){
   let x=-6.49+n*.588,z=-4.21+(n*3%7)*.284
   cyl(x,1.21,z,.018,.59,brass,'metal')
   let pin=anim(x,1.52,z,(p,t,e)=>p.scale.setScalar(e<0?.44:.84+.28*Math.cos(t*5+n)))
   cyl(0,0,0,.063,.09,0xe469ff,'glow',pin)
  }
  label(-4.9,.67,-2.197,2.18,.24,'FERRY DISPATCH   •   06')
  tools(4.75,-3.35,3.92,1.76,.85,slate)
  for(let n=0;n<6;n++)for(let k=0;k<11+n;k++)
   cyl(3.38+n*.53,.87+k*.028,-3.18,.142,.025,k%4?0x9e70c3:ceramic)
  for(let n=0;n<4;n++)chair(3.35+n*.98,-4.91,-1)
  tools(-5,2.35,2.64,1.26,.88,umber)
  for(let d of [-1,1]){
   box(-5+.258*d,.921,2.35,.51,.082,.729,ceramic)
   for(let n=0;n<11;n++)box(-5+.245*d,.966,2.044+n*.058,.22+.16*(n%2),.005,.012,0x513941)
  }
  for(let j=0;j<8;j++){
   let x=-6.71+j*1.88
   box(x,.48,-6.7,1.79,.91,1.18,0x392126)
   box(x,1.24,-7.25,1.79,1.24,.22,0x382428)
   for(let n=-2;n<=2;n++)box(x+n*.334,1.33,-7.084,.321,1.05,.135,umber)
  }
  block(0,-6.9,15.6,1.66)
  for(let s of [-1,1]){
   let X=s*8.5
   for(let n=0;n<3;n++)box(X,.37+n*.74,1.5,.72,.05,7.65,slate)
   for(let k=0;k<16;k++)for(let q=0;q<2;q++){
    cyl(X,.57+q*.74,-1.984+.453*k,.115,.359,(q+k)%2?0x203b33:0x422b1e,'glass')
    cyl(X,.802+q*.74,-1.984+.453*k,.05,.134,brass,'metal')
   }
   block(X,1.5,.8,7.65)
  }
  return [1.1,1.024,.94]
 }
 if(i===4){
  rug(-4.9,-3.35,4.49,4.6,slate)
  for(let n=0;n<3;n++){
   const x=-7.43+n*2.53
   const bag=anim(x,4.22,-3.35,(p,t,e)=>p.rotation.x=e<0?.017*Math.sin(t*1.2+n):Math.sin(e*5.6+n)*Math.exp(-e*1.12)*(n===1?.423:.027))
   for(let j=0;j<13;j++)cyl(0,-.064-j*.124,0,.033,.125,j%2?al:slate,'metal',bag)
   cyl(0,-2.602,0,.352,1.977,n===1?0x9c3824:slate,'matte',bag)
   for(let h of [-1.69,-1.78,-2.93,-3.42,-3.55])cyl(0,h,0,.362,.055,h===-2.93?ceramic:black,'matte',bag)
   box(0,-2.37,.348,.169,.65,.023,ceramic,0,'matte',bag)
   block(x,-3.35,.875,.923)
  }
  for(let x of [3.11,6.4]){
   box(x,.86,-3.5,.119,1.72,.86,al,0,'metal')
   box(x,.09,-3.51,.33,.15,1.45,black)
  }
  for(let j=0;j<3;j++){
   box(4.75,.43+.53*j,-3.52,3.77,.18,.615,slate)
   for(let n=0;n<5;n++){
    let x=3.35+.693*n
    cyl(x,.667+.53*j,-3.41,.036,.55,al,'metal',undefined,Math.PI/2)
    for(let d of [-1,1])cyl(x,.667+.53*j,-3.41+d*.189,.191-j*.018,.148,n%2?black:umber,'matte',undefined,Math.PI/2)
   }
  }
  block(4.75,-3.51,4.05,1.52)
  // An open training ring with four steel turnbuckles and a split rope entry.
  box(-5,.137,2.35,4.76,.24,3.47,0x253748)
  block(-5,2.35,4.76,3.47)
  for(let s of [-1,1])for(let t of [-1,1]){
   let x=-5+s*2.27,z=2.35+t*1.64
   cyl(x,1.02,z,.084,1.91,al,'metal')
   box(x,1.424,z,.279,1.01,.25,s===1?red:blue)
  }
  for(let j=0;j<4;j++){
   let y=.72+.323*j,c=[red,ceramic,ceramic,0x305594][j]
   for(let s of [-1,1]){
    box(-5+s*2.27,y,2.35,.043,.043,3.28,c)
    box(-5+s*1.52,y,3.99,1.5,.04,.04,c)
   }
   box(-5,y,.71,4.53,.043,.043,c)
  }
  cyl(-5,.561,2.35,.096,.65,al,'metal');cyl(-5,.895,2.35,.384,.119,red)
  box(-5,.978,2.35,.32,.027,.27,ceramic,-.3)
  for(let j=0;j<12;j++){
   const x=-7.42+j*1.34
   box(x,1.124,-6.91,1.28,2.22,1.14,slate)
   for(let k=0;k<4;k++)box(x,1.62+.095*k,-6.325,.839,.025,.07,black)
   box(x+.4,1.02,-6.3,.11,.23,.09,brass,0,'metal')
  }
  block(0,-6.89,16.2,1.27)
  return [1.38,1.2,1]
 }
 const produce=[0x92bc47,0xf68324,0xbc3432,0xe0bf41,0x34a145]
 tools(-4.9,-3.35,4.22,1.51,.817,0x394141)
 box(-4.9,.844,-3.35,3.89,.05,1.246,black)
 for(let j=0;j<7;j++){
  const goods=anim(-6.33+j*.441,.87,-3.14,(p,t,e)=>{p.position.x=-6.38+(j*.441+Math.max(0,e)*.723)%3.036})
  cyl(0,.183,0,.127,.353,produce[j%5],'matte',goods)
  cyl(0,.315,0,.128,.05,ceramic,'matte',goods)
 }
 box(-5.313,1.16,-3.78,.111,.824,.125,al)
 box(-5.313,1.52,-3.79,1.407,.65,.126,slate)
 label(-5.313,1.52,-3.718,1.26,.518,'VOUCHER   06','#7ffacc','#092822')
 for(let j=0;j<5;j++){
  const x=2.74+j
  box(x,.48,-3.4,.953,.921,1.84,0x744329)
  for(let m=0;m<5;m++)for(let k=0;k<7;k++){
   const z=-4.12+k*.243
   cyl(x-.377+m*.187,1.016+(m+k)%2*.048,z,.096,.165,produce[j])
   cyl(x-.377+m*.187,1.119+(m+k)%2*.048,z,.024,.064,0x2d5622)
  }
  label(x,.708,-2.461,.79,.231,['LIME','ORANGE','APPLE','LEMON','PEAR'][j],'#fafff2','#27534f')
 }
 block(4.75,-3.4,5.04,1.91)
 for(let j=0;j<3;j++){
  let x=-6.52+1.52*j
  box(x,1.21,2,1.46,2.37,1.2,0x273d44)
  box(x,1.346,2.6,1.4,1.89,.045,0x6db7c1,0,'glass')
  for(let u=0;u<4;u++){
   box(x,.345+.47*u,2.51,1.46,.049,.706,ceramic)
   for(let k=0;k<6;k++){
    box(x-.57+k*.227,.54+.47*u,2.68,.178,.31,.205,u===1?ceramic:produce[(k+u)%5])
    box(x-.57+k*.227,.562+.47*u,2.791,.124,.056,.008,0x34758b)
   }
  }
  label(x,2.278,2.902,1.438,.22,['CHILLED','MILK','JUICE'][j])
  box(x,2.088,2.858,1.47,.041,.13,blue,0,'glow')
 }
 block(-5,2.32,4.61,1.67)
 for(let j=0;j<7;j++){
  const x=(j-3)*2.143
  box(x,1.16,-7,2.125,2.3,.53,slate)
  for(let q=0;q<5;q++){
   box(x,.18+.398*q,-6.493,2.14,.055,.552,ceramic)
   for(let k=0;k<9;k++)box(x-.938+k*.23,.343+.398*q,-6.49,.196,.314,.324,produce[(q+j+k%2)%5])
  }
  box(x,2.117,-6.63,2.114,.18,.24,0x85f5cd,0,'lit')
 }
 block(0,-6.87,15.1,1.57)
 return [1.25,.99,1.24]
}
