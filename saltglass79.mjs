// A contact print lit through three different holes in a change drum.
// The hands belong to separate planes. The louvre can mask only one of them.
export function drawGlass79(canvas,t,page={}){
 const c=canvas?.getContext?.('2d')
 if(!c||!canvas.width||!canvas.height)return
 const p=page||{},end=p.decision,view=[1,2].includes(p.view)?p.view:0
 const shown=p.first!==undefined, near=p.second!==undefined
 const read=shown&&(near||p.first===view)
 const flood=end==='flood',dark=end==='still',call=end==='call'
 const time=Number.isFinite(t)?Math.max(0,t):0,sec=time%3.6
 const tick=sec*5/3,frame=Math.floor(tick)%6,phase=tick-frame
 const i=flood?0:!end&&p.shade===false?5-frame:frame
 const missing=end==='carry'&&frame===5
 const blink=call&&[0,.29,1.16,1.95,2.24,3.11].some(k=>sec>=k&&sec<k+.145)
 const kick=dark||flood?0:Math.max(0,1-phase*9)
 const tau=Math.PI*2,{sin,cos}=Math
 const ink='#091725',lit='#f8e5b9',cold='#a5e0e8',glint='#ffe5a0'
 let seed=7411
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const paint=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const tint=(gradient,colors)=>{
  colors.forEach((color,n)=>gradient.addColorStop(n/(colors.length-1),color))
  return gradient
 }
 const grad=(x,y,u,v,...colors)=>tint(c.createLinearGradient(x,y,u,v),colors)
 const halo=(x,y,r,color)=>tint(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00'])
 const scope=(x,y,fn)=>{c.save();c.translate(x,y);fn();c.restore()}
 const oval=(color,x,y,a,b=a,w=0,r=0)=>{
  c.beginPath();c.ellipse(x,y,a,b,r,0,tau)
  if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function trace(...points){
  c.beginPath()
  points.forEach((q,n)=>n===0?c.moveTo(...q):q.length===2?c.lineTo(...q):c.bezierCurveTo(...q))
 }
 const shape=(color,...points)=>{trace(...points);c.closePath();c.fillStyle=color;c.fill()}
 const line=(color,width,...points)=>{trace(...points);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 const gleam=(x,y,r,color)=>oval(halo(x,y,r,color),x,y,r)
 const grille=(x,y,w,h,n,color)=>{for(let j=0;j<n;j++)paint(color,x,y+j*h/n,w,.82)}

 // A low, open crossing at slack tide. Roof tanks and cranes print as
 // silhouettes. Scratches on the glass stay fixed when the strip advances.
 function wharf(){
  paint(grad(0,0,0,250,'#112133','#566e7b','#bdd8ce','#385065','#091421'),0,0,800,252)
  gleam(508,98,328,flood?'#fff2caff':'#b7fbfff0')
  for(let j=0;j<49;j++){
   const x=j*17,y=14+rand()*106,w=10+rand()*36
   paint('#132b4146',x,y,w,134-y)
   paint('#14263965',x+w/3,y-24*rand(),1.2,70)
   for(let a=0;a<4;a++)paint('#ffecc491',x+3+rand()*6,y+8+a*8,rand()*5+2,1)
  }
  for(const x of [124,359,672]){
   line('#14263482',3,[x,151],[x,35],[x+58,75],[x-52,75])
   line('#0f203686',1,[x,46],[x-52,75],[x,68],[x+55,75])
   line('#08142766',1,[x-50,75],[x-50,126])
  }
  line('#102c42ab',1,[15,33],[212,94,471,74,766,7])
  line('#102c4280',1,[373,62],[495,72,576,73,793,29])
  paint('#47c5e31a',15,70,770,116)
  for(let j=0;j<63;j++)paint('#f3ffed44',rand()*800,107+rand()*77,rand()*38+3,1)
  shape('#15283a',[0,225],[365,157],[800,168],[800,252],[0,252])
  for(let j=0;j<10;j++){
   const x=350-38*j,y=164+5.6*j
   line('#c9e9e58f',1.5,[x,y],[x+136,y+6],[x+136,y+11])
  }
  for(let j=0;j<5;j++){
   const x=316-j*55,y=128+j*9
   line(ink,3,[x,y],[x,y+42])
   line(ink,2,[x,y],[x-55,y+9])
  }
  for(const x of [292,735]){
   line('#11283a',3,[x,200],[x,64],[x,52,x+5,47,x+26,47])
   paint(ink,x+16,44,21,5)
   gleam(x+25,51,45,'#ffc480e0')
   paint('#fff6cc',x+18,49,15,2.5)
  }
 }

 // Right-facing saloon with a door folded back on itself. Six different
 // profiles pass the door post. None moves with the hand on the plate.
 function bus(i){
  const shift=near&&!p.aligned?-23-9*kick:0
  scope(347+shift,76,()=>{
   if(flood){c.translate(-98,-20);c.scale(1.31,1.31)}
   c.transform(1,.024,0,1,0,0)
   oval('#050c18b8',190,113,206,14)
   for(const x of [53,292]){
    oval(ink,x,102,17)
    oval('#68818b',x,102,10)
    oval('#142337',x,102,8)
    oval(lit,x,102,4,4,1)
   }
   shape(grad(0,0,0,109,'#fbf5d6','#b2ada2','#ffefca','#b6aa91','#4e6370'),
    [0,20],[0,7,9,3,36,3],[293,-3],[333,-3,348,5,353,18],[370,61],[374,97],[358,105],[313,105],
    [307,73,278,73,273,105],[72,105],[68,78,40,78,34,105],[2,101])
   shape('#274458',[0,61],[369,59],[370,72],[0,76])
   paint('#94482f',2,77,366,2)
   paint('#0e2538',3,17,292,42)
   shape(ink,[303,14],[337,13],[348,15,355,42,363,59],[303,59])
   shape('#86bec421',[312,17],[345,18],[361,57],[317,57])
   line('#d9fff27a',1,[306,17],[343,17],[354,51])
   for(let a=0;a<7;a++){
    const x=a*40+6
    paint(grad(x,19,x+25,56,'#2d5b69','#223345','#091724'),x,20,34,35)
    paint('#92a9ad',x+35,18,2,41)
    paint('#fff0c0b5',x+1,22,32,1.25)
    if(a!==1&&a!==5){
     oval('#0c1926',x+15,40,6,8)
     oval('#0c1926',x+15,54,12,7)
    }
    shape('#e1eddb21',[x+15,20],[x+28,20],[x+9,55],[x,55])
   }
   grille(7,82,18,14,5,'#233141')
   line('#fff5c3',2,[5,9],[298,4],[334,6])
   paint('#596873',37,-4,113,6)
   grille(39,-3,104,5,2,ink)
   paint('#0e1a27',86,13,61,95)
   paint('#94cad957',88,16,53,86)
   paint(grad(90,20,117,92,'#69bacc','#ffc780','#60849b'),90,20,49,78)
   for(let a=0;a<3;a++)paint(ink,88,96+a*5,58,2)
   scope([115,109,115,117,110,118][i],[45,55,42,52,49,47][i],()=>{
    const hair=['#0f2232','#243243','#171f28','#18283c','#192639','#262631'][i]
    if(i%2)c.scale(-1,1)
    oval(hair,-1,-3,i===1?13:10,12)
    if(i===4)oval(hair,-10,-10,6)
    if(i===2)paint(hair,-16,-8,29,4)
    shape(hair,[-9,-1],[7,-3],[10,4],[7,5],[6,10],[2,11],[2,16],[13,21],[17,42],[-20,42],[-17,21],[-6,14])
    line(lit,.9,[7,-3],[10,4],[7,5],[6,10],[2,11])
    line('#527886',1,[-8,14],[3,22],[0,30])
   })
   for(const x of [87,140]){paint('#192333',x,14,4,86);paint('#fdf1c0',x,34,1,48)}
   paint(ink,319,77,52,18)
   grille(320,79,42,16,6,'#596371')
   paint('#fff3be',357,76,14,6)
   gleam(366,78,51,'#ffe09bcc')
   gleam(8,72,27,'#fe6437ba')
   for(let j=0;j<3;j++)paint('#f6cc872e',323-3*j,120+j*5,48+6*j,1.6)
  })
 }

 // A milled token with a tooth missing at the rim. The flare rolls over
 // the relief between detents. Its image is fixed during the second look.
 function coin(){
  const angle=near?0:i*tau/6+kick*.18
  scope(189,125,()=>{
   oval('#091522a1',4,6,105)
   c.rotate(angle)
   const metal=grad(-86,-80,74,88,'#08172b','#d59956','#fff2b8','#704a34','#c89962','#273243')
   c.beginPath()
   c.arc(0,0,97,.106,tau-.106)
   c.lineTo(81,0)
   c.closePath()
   c.fillStyle=metal;c.fill();c.clip()
   oval('#402f2d',0,0,93)
   for(let a=0;a<100;a++){
    const x=cos(a*tau/100),y=sin(a*tau/100)
    line(metal,2.4,[86*x,86*y],[92*x,92*y])
   }
   oval(metal,0,0,84)
   oval('#714431',0,0,81,81,1.7)
   oval('#3d302fa3',0,0,76)
   oval(glint,0,0,64,64,.8)
   for(let a=0;a<35;a++)oval(glint,70*cos(a*tau/35),70*sin(a*tau/35),1.3)
   for(let j=0;j<8;j++){
    c.rotate(tau/8)
    shape(metal,[0,-60],[7,-11],[0,0],[-7,-11])
    shape('#492f2baf',[0,-60],[7,-11],[0,0])
   }
   oval(ink,0,0,29)
   oval(metal,0,0,27)
   oval(ink,0,0,24)
   for(let j=-1;j<=1;j++)line(metal,3,[-17,5+j*8],[-7,-8+j*8,7,8+j*8,17,-5+j*8])
   for(let a=0;a<26;a++)line('#3e302b50',.9,[rand()*109-68,rand()*146-71],[rand()*122-62,rand()*130-71])
   const x=dark||call?0:88*sin(time*1.1)
   paint(grad(x-48,0,x+48,12,'#ffd17200','#ffffc34a','#ffcd7600'),-99,-99,198,198)
  })
  if(near&&p.aligned){
   shape('#181c23',[270,130],[298,109],[328,109],[312,151],[299,151])
   shape(grad(285,112,288,149,lit,'#70492c','#261f24'),[272,125],[297,105],[326,105],[306,145],[297,145])
   oval(ink,302,122,8);oval(glint,302,122,6,6,1)
   line(glint,2,[273,124],[296,106])
  }
 }

 function hem(){
  scope(14,56,()=>{
   c.rotate(-.128)
   shape(grad(0,8,278,0,'#142734','#315667','#152a41','#2d5363','#081a30'),
    [-25,-66],[252,-55],[260,24,259,80,282,172],[276,262],[-14,253])
   c.clip()
   for(let x=0;x<290;x+=4)line('#9efffd1a',1,[x,-53],[x-7,42,x,170,x+41,255])
   for(let k=0;k<70;k++)line('#040f282a',1,[0,k*4],[280,k*4+4])
   for(const y of [6,141,163]){
    line(ink,8,[0,y],[74,y+2,186,y-12,285,y])
    line('#8dbece',1.3,[0,y-4],[74,y-2,186,y-16,285,y-4])
    for(let j=0;j<29;j++){
     const x=j*10
     line(j%3?'#cbb992':'#715442',1.7,[x,y+3-4*sin(x/88)],[x+5,y+3-4*sin(x/88)])
    }
   }
   // Chain stitch, drawn as thread so a missing font cannot alter the clue.
   if(read){
    const stitch=(x,y,u,v)=>{
     const n=Math.ceil(Math.hypot(x-u,y-v)/7)
     for(let j=0;j<n;j++){
      const cx=x+(u-x)*(j+.5)/n,cy=y+(v-y)*(j+.5)/n,a=Math.atan2(v-y,u-x)
      oval('#08101e',cx+1,cy+2,4.9,2.8,2.5,a)
      oval('#edbe81',cx,cy,4.8,2.4,2.3,a)
      oval('#fff2c3',cx,cy,4.4,2.1,.85,a)
     }
    }
    stitch(61,39,59,108);stitch(62,38,100,38);stitch(59,71,92,72);stitch(59,108,100,107)
    stitch(124,39,123,107);stitch(123,107,165,107)
    stitch(202,38,201,107);stitch(186,38,217,38);stitch(185,107,216,107)
   }
   if(near&&p.aligned){
    shape('#99aeb0',[113,156],[277,126],[285,207],[150,223])
    for(let j=0;j<19;j++)line('#35556c',3,[122+j*8,156-j*1.5],[159+j*8,225-j*.95])
   }
  })
 }

 function glove(){
  // Only the wrist and thumb break the pool of light on the first pass.
  const shift=near?0:8*(i-2.5)
  scope(view===2?214:295,near?170:194,()=>{
   const open=!end&&p.shade===false?(5-i)*.035:0
   const press=near?(i===2||i===3?6:0):0
   if(near){
    paint(grad(0,43,0,68,'#aa956d','#221f25',ink),67,50,115,60)
    paint('#735434',120,23,19,28)
    grille(119,27,21,20,7,glint)
    paint(ink,103,12+press,53,16)
    paint(grad(0,10,0,25,lit,'#88664c'),104,12+press,51,11)
    oval(glint,129,12+press,26,3)
    for(let k=0;k<2;k++)oval('#a5bbc2',166,66,9+k*4,9+k*4,.9)
   }
   c.translate(-5,press+shift*.18)
   c.rotate(-open-(near&&p.hook===false ? .045 : 0))
   const yarn=grad(50,-66,4,61,'#f5e5c6','#abc0c5','#446377','#18273d')
   trace([-116,140],[-78,28],[-49,2,-47,-20,-11,-37],
    [17,-47],[40,-52,61,-51,82,-57],[112,-63,127,-42,106,-32],
    [68,-19],[54,-10],[85,-11,119,-27,146,-10],
    [159,-1,152,12,141,13],[117,9,98,12,80,19],[44,36,32,51,6,53],
    [-24,110])
   c.closePath();c.fillStyle=yarn;c.fill();c.strokeStyle='#deebdf';c.lineWidth=2;c.stroke()
   c.clip()
   c.rotate(-.24)
   for(let y=-52;y<106;y+=7){
    c.beginPath()
    for(let x=-98;x<160;x+=6){
     c.moveTo(x,y);c.lineTo(x+2.6,y+4);c.lineTo(x+5.1,y+.2)
    }
    c.strokeStyle=y%2?'#05193363':'#ecfee86e';c.lineWidth=1.55;c.stroke()
   }
   for(let x=-94;x<140;x+=7)line('#07142a4d',1,[x,-65],[x+3,108])
   line(ink,4,[-94,0],[-36,6,-22,42,8,86])
   for(let j=0;j<13;j++)line('#98a5a3',3,[-87+j*5,2+j*4],[-107+j*5,29+j*4])
   if(near){
    oval('#2f4559',68,12,8,5)
    line(lit,1.2,[60,12],[68,20,77,18,78,8])
   }
  })
 }

 // The archive glass is pinched in a brass carrier at each narrow end.
 function mount(){
  paint('#06111b',0,0,800,12);paint('#06111b',0,240,800,12)
  const brass=grad(0,0,0,252,'#1e2525','#c2985f','#493b32','#141822','#b5996b','#161c25')
  for(let n=0;n<2;n++)scope(n?800:0,0,()=>{
   if(n)c.scale(-1,1)
   shape('#08141e',[0,0],[73,0],[38,24],[29,212],[80,252],[0,252])
   shape(brass,[0,0],[47,0],[28,23],[23,216],[56,252],[0,252])
   paint('#20212b',6,8,3,237)
   for(const y of [29,219]){
    oval(ink,16,y,7);oval('#a8926c',16,y,5)
    line(ink,2,[13,y+3],[19,y-3])
   }
   for(let j=0;j<13;j++)paint('#cdb08089',9,65+j*10,j%3?6:12,1)
  })
  for(const y of [10,240]){
   paint('#c69b6a62',38,y,724,1)
   for(let j=0;j<31;j++)paint('#ae987a5c',55+j*23,y===10?3:245,11,4)
  }
 }

 function shadow(){
  if(!shown||p.shade===true||near||end)return
  scope(665,212,()=>{
   c.rotate(.24*sin(time*.83))
   const fingers=p.hook?[-62,-87,-96,-84]:[-89,-93,-96,-94]
   c.globalAlpha=.42
   shape(ink,[-63,59],[-57,-20],[32,-25],[89,34],[95,97])
   fingers.forEach((y,k)=>oval(ink,k*19-50,y*.5+2,10,-y*.5+19,0,.04*(k-2)))
   oval(ink,-67,-3,14,38,0,-.73)
  })
 }
 function picture(){
  wharf()
  // Until the first detent catches, the door is only a smear of light.
  if(shown)bus(view===0&&!near&&p.shade===undefined?0:i)
  else for(let a=0;a<8;a++)gleam(383+37*a,112,66,'#ffebb99b')
  if(view===0)coin()
  if(view===1)hem()
  if(view===2&&!read){
   for(const radius of [94,98,111,125])oval('#f2e8beac',228,135,radius,radius,1)
   oval(halo(228,135,100,'#d6ede7e0'),228,135,103)
  }
  if(near||(read&&view===2)||p.shade!==undefined)glove()
  shadow()
  if(!shown){
   paint('#0e284673',0,0,800,252)
   for(let j=0;j<13;j++){
    const y=j*22-12
    paint(grad(0,y,0,y+9,'#051426e0','#25303d87'),0,y,800,9)
    paint('#efeac74f',0,y+9,800,1)
   }
  }
  if(p.shade&&!end){
   shape('#09202fa3',[615,10],[654,99],[684,210],[800,241],[800,11])
   line('#cde7db66',1,[615,10],[654,99],[684,210])
  }
  if(near&&!p.aligned&&!end){
   const seam=578+kick*9
   paint('#14284677',seam,0,800-seam,252)
   line('#fffbd49c',1,[seam-2,11],[seam-2,241])
   paint('#ffdda95e',seam+2,0,3,252)
  }
  if(flood){
   paint('#ffe2a948',0,0,800,252)
   for(let x=0;x<800;x+=95){
    paint('#0a264143',x,0,2,252)
    paint('#fffdcd6e',x+2,0,1,252)
   }
   for(let y=24;y<252;y+=78){
    paint('#12283f46',0,y,800,2)
    paint('#ffe4bc94',0,y+2,800,1)
   }
  }
 }

 c.save()
 try{
  c.scale(canvas.width/800,canvas.height/252)
  c.lineCap='round';c.lineJoin='round'
  paint(ink,0,0,800,252)
  if(missing){
   paint(grad(0,0,800,90,'#637887','#cbe3df','#fffae7','#cdded9','#435d73'),0,0,800,252)
  }else if(dark||call){
   paint(grad(0,0,810,223,'#111e29','#112d3b','#070d19'),0,0,800,252)
   if(blink)gleam(249,122,500,'#a7eaffe8')
   scope(0,0,()=>{
    c.globalAlpha=dark ? .1 : blink ? .97 : .25
    coin()
   })
   for(let j=0;j<6;j++){
    const y=26+j*38
    paint('#030b14cc',368,y,357,28)
    if(blink)paint(grad(368,0,721,0,lit,cold,'#2d4348'),368,y+28,357,3)
    else paint('#6896a461',368,y+28,357,1)
   }
  }else scope(0,kick*3,()=>{
   picture()
   if(kick>0)paint('#051324',0,0,800,kick*64)
  })
  // Stable etched grain under a second, advancing film grain. The print
  // has no dependency on frame rate, a random source, or a loaded font.
  seed=3029
  c.fillStyle='#c6e2d762'
  for(let j=0;j<85;j++)c.fillRect(rand()*800,rand()*252,rand()*2+.45,.95)
  for(let j=0;j<7;j++){
   const x=rand()*800,y=rand()*230
   line('#c9f0ed52',.7,[x,y],[x+.15,y+rand()*91])
  }
  seed=7100+(dark?0:frame)
  for(const tone of ['#04172648','#fff8d935']){
   c.fillStyle=tone
   for(let j=0;j<920;j++)c.fillRect(rand()*800,rand()*252,.5+rand()*1.2,.95)
  }
  scope(400,126,()=>{
   c.scale(2.36,1)
   paint(tint(c.createRadialGradient(0,0,36,0,0,195),
    ['#00172900','#01132119','#03102067','#010817fa']),-200,-140,400,280)
  })
  mount()
 }finally{c.restore()}
}
