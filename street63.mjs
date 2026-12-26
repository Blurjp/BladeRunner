// Small independent route player. Pinhole camera, local coach interior,
// painter-sorted buildings and water. No WebGL or network required.
import {carry63,road63} from './viaduct63.mjs'
import {view63,rolling63} from './coach63.mjs'
import {aisle63,board63,pin63} from './glass63.mjs'
const tau=Math.PI*2
function random(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const r=random(7402)
const city=Array.from({length:210},(_,i)=>{
 const band=i%3,w=9+r()*18
 return {x:-391+Math.floor(i/3)*8.8,z:(i%2?1:-1)*(46+band*44+r()*23),w,h:14+r()**2*(47+band*66),
   light:r()>.31,seed:i+13,sign:i%13===2?['H O T E L','FERRY','RIVER','MARINE','ROOMS'][i%5]:null}
})
const drops=Array.from({length:250},()=>[r(),r(),.4+r(),r()*9])
const wave=Array.from({length:280},()=>[r(),r(),r(),r()])
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
export function render63(c,g,t,forward=false,atlas=null){
 const W=c.canvas.width,H=c.canvas.height
 const p=view63(g),side=!forward||!rolling63(g),row=g.s.row
 const player=aisle63(g.i),x0=side?player:-14.8
 const closeNet=side&&row?.view==='net'&&!rolling63(g)
 const onward=closeNet&&p.landed&&g.s.origin.route==='train'
 const launchX=onward?-210:-77,launchZ=onward?-5:-16
 const o=carry63(p,x0,3.97,closeNet?10.46:9)
 const az=closeNet?Math.atan2(launchX+3.25-o.x,launchZ-o.z):p.yaw+(side?0:Math.PI/2)
 const C=Math.cos(az),S=Math.sin(az)
 const lean=onward?1:side?Math.max(0,1-Math.abs(p.distance-57)/16):0
 const art=atlas?.complete&&atlas.naturalWidth===1344&&atlas.naturalHeight===2866
 const F=closeNet?Math.min(1.32*W,1.58*H):Math.min(.79*W,(1.32-.40*lean)*H),Y=(closeNet?.069:.51-.245*lean)*H,mid=W*.5
 const point=(x,y,z)=>{
  const dx=x-o.x,dz=z-o.z,d=S*dx+C*dz
  if(d<.2)return null
  return {x:mid+F*(S*dz-C*dx)/d,y:Y-F*(y-o.y)/d,k:F/d,d}
 }
 const local=(x,y,z)=>{const q=carry63(p,x,y,z);return point(q.x,q.y,q.z)}
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const line=(x,y,a,b,col,v=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=v;c.stroke()}
 const ellipse=(x,y,a,b,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill()}
 function poly(points,color){
  c.beginPath()
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.closePath();c.fillStyle=color;c.fill()
 }
 function label(txt,x,y,size,color,align='center'){
  c.font='600 '+size+'px ui-monospace, monospace';c.textAlign=align;c.fillStyle=color;c.fillText(txt,x,y)
 }
 function bar(x,y,w,h,colors){
  const grad=c.createLinearGradient(x,y,x,y+h)
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
  rect(x,y,w,h,grad)
 }
 function glow(x,y,size,col){
  const grad=c.createRadialGradient(x,y,0,x,y,size)
  grad.addColorStop(0,col);grad.addColorStop(1,'transparent');rect(x-size,y-size,size*2,size*2,grad)
 }
 const cold=g.sky===1,clear=g.sky===2
 const sky=clear?['#081020','#294254','#e49162']:cold?['#324057','#648198','#b9ceca']:['#081725','#235060','#699799']
 bar(0,0,W,Y,sky);bar(0,Y,W,H-Y,[sky[2],'#234554','#071622','#030c14'])
 glow(W*.75,H*.35,.47*W,clear?'#ff86538a':'#47fff336')
 for(const [x,y,a,b] of wave){
  const l=(x*W+t*(b+1)*2)%W,h=Y+y*y*(H-Y)
  rect(l,h,1+W*.063*y*a,1.3,b<.08?'#efa96953':'#9ededc26')
 }
 // The sky and wharves are a distant matte. Near buildings are
 // independent projected surfaces with a different parallax rate.
 if(art){
  const w=Math.max(W*1.26,H*1.94),h=w*9/16
  const s=Math.min(1,p.yaw/Math.PI),track=clamp(p.distance/190,0,1)
  const left=-(w-W)*clamp(.42-.21*Math.sin(az)+.20*track+(side?player+20:0)*.009,.04,.96)
  const top=clamp((closeNet?.28*H:Y)-.50*h+(p.y-8)*H*.003,H-h,0)
  const matte=(n,a)=>{
   if(a<=0)return
   c.globalAlpha=a
   c.drawImage(atlas,0,n*756,1344,756,left,top,w,h)
  }
  matte(clear?2:0,1)
  matte(clear?0:1,(1-.95*lean)*(clear?.21:1)*(.06+.90*s))
  c.globalAlpha=1
  if(cold)bar(0,0,W,H,['#6ca1ac49','#bbd7db80','#91c0c62e'])
  if(clear)bar(0,0,W,H,['#1c2b45b5','#ef994327','#88412a40'])
 }
 const visible=[]
 for(const b of city){
  if(lean>.58)continue
  if(art&&(b.seed%4!==0||b.h<24||b.h>62))continue
  const q=point(b.x,0,b.z)
  if(q&&q.x+q.k*b.w>0&&q.x-q.k*b.w<W)visible.push({b,...q})
 }
 visible.sort((a,b)=>b.d-a.d)
 for(const {b,x,y,d,k} of visible){
  const h=b.h*k,w=b.w*k,u=x-w/2,v=y-h,j=random(b.seed)
  const far=d>135,light=b.light?'#ffc384':'#81ede3'
  if(art){
   if(k<.6||w>W*.74||Math.abs(x-mid)<W*.23)continue
   const n=Math.floor(b.seed/4)%4,ht=Math.min(h,w*3.57)
   c.globalAlpha=clamp((1-d/(cold?215:345))*.84,.12,.78)
   c.drawImage(atlas,n*336,2268,336,598,u,y-ht,w,ht)
   bar(u,y-ht,w,ht,['#12232b25','#1c304321','#0d2334cc'])
   if((t+b.seed)%3<2)rect(x-1,y-ht-1,2.2,2,'#ff8248')
   if(b.sign&&w>54)label(b.sign,x,y-ht*.78,w*.11,light)
   continue
  }
  c.globalAlpha=clamp(1-d/(cold?230:395),.21,1)
  rect(u,v,w,h,far?'#294859':'#102633')
  rect(u+w*.68,v,w*.32,h,far?'#375461':'#1e414d')
  rect(u+w*.42,v-k*2,w*.45,k*2,'#153645')
  rect(x,v-k*7,1,7*k,'#142532')
  if((t+b.seed)%3<2)rect(x-1,v-k*7,3,2,'#ff6f48')
  for(let level=1;level<b.h/3.4;level++)for(let m=0;m<5;m++){
   if(j()>.37)continue
   rect(u+w*(.055+.121*m),v+level*k*3.38,w*.071,Math.max(.9,k*.64),j()>.33?light+'87':'#83c1da68')
  }
  if(b.sign&&w>44){
   rect(u+.08*w,v+6*k,w*.93,3.3*k,'#142630')
   label(b.sign,u+w*.52,v+8.25*k,Math.min(w*.125,k*2.1),light)
   glow(x,v+7*k,w,light+'39')
  }
  if(j()>.58){
   const h2=w*1.25
   bar(x-w*.09,y,w*.18,h2,[light+'65',light+'00'])
  }
 }
 c.globalAlpha=1
 if(cold)bar(0,0,W,H,['#88aeb118','#aac7c55c','#9bc8cb24'])
 for(let i=0;i<7;i++){
  const a=point(64-((t*(7+i)+i*72)%451),22+i*8,(-1)**i*(45+i*7))
  if(!a||a.x<-100||a.x>W+100)continue
  const k=a.k
  poly([[a.x-4*k,a.y],[a.x-2*k,a.y-k],[a.x+2*k,a.y-k],[a.x+5*k,a.y],[a.x+3*k,a.y+.49*k],[a.x-3*k,a.y+.42*k]],'#0a202a')
  line(a.x+2*k,a.y,a.x+6*k,a.y,'#b5fff7',1.55);glow(a.x+4*k,a.y,k*5,'#80fff371')
 }
 // A real stop on both sides of the crossing. Wet glass can be read
 // against the dark piers of the canopy and its row of fluorescents.
 function landing(x,y,z,name,colour){
  const a=point(x,y,z)
  if(!a||a.d<3||a.d>37||Math.abs(a.x-mid)>W+10*a.k)return
  const k=a.k,l=a.x,h=a.y
  const warm=colour==='#ffb067',steps=name==='HATCH STEPS',train=name==='NORTHLIGHT'
  rect(l-12*k,h+1.94*k,24*k,3.2*k,'#11212c')
  rect(l-12*k,h+1.87*k,24*k,.065*k,colour)
  for(let i=-3;i<=3;i++){
   const dx=l+i*3.6*k
   if(art){
    const u=train?1008:steps?336:0
    const cut=(i+3)%3
    c.globalAlpha=steps?.5:.82
    c.drawImage(atlas,u+(cut%2)*143,2270+cut*175,188,194,dx-1.56*k,h-1.32*k,3.1*k,3.06*k)
    c.globalAlpha=1
   }
   rect(dx-1.56*k,h-1.32*k,3.1*k,3.06*k,art?'#1f444b68':'#1f444bb0')
   rect(dx-1.56*k,h-1.32*k,.12*k,3.14*k,'#132733')
   rect(dx+1.45*k,h-1.32*k,.06*k,3.18*k,'#385a62')
   for(let j=0;j<3;j++)rect(dx-1.56*k,h+(.27+j*.09)*k,3.1*k,.029*k,'#9bd7d95a')
   if(i%2)rect(dx-1.43*k,h-1.36*k,2.8*k,.06*k,'#fff5d5')
   if(i===1||i===-2){
    rect(dx-1.3*k,h+1.18*k,2.6*k,.19*k,'#0e1c29')
    for(const leg of [-1,1])rect(dx+leg*k,h+1.3*k,.09*k,.5*k,'#15252a')
   }
   rect(dx-1.73*k,h-2.03*k,.18*k,4*k,'#071824')
   rect(dx-1.68*k,h-1.94*k,.03*k,3.38*k,colour)
  }
  if(steps){
   // The uncovered stairs descend behind the stop, towards the launch.
   for(let i=0;i<20;i++){
    const a=l-10*k+i*.29*k,b=h+1.78*k-i*.165*k
    rect(a,b,.39*k,.18*k,'#203035');rect(a,b,.41*k,.04*k,'#ecad70')
    if(i%3===0)line(a,b,a,b-.77*k,'#ff995c',.063*k)
   }
   line(l-10*k,h+1.01*k,l-4.4*k,h-2.19*k,'#f6b664',.085*k)
   const u=l+6.69*k,v=h+.44*k
   ellipse(u,v,.79*k,.79*k,'#c65332')
   ellipse(u,v,.53*k,.53*k,'#1f2b2e')
   for(const d of [0,1,2,3])line(u+.5*k*Math.sin(d*1.57),v+.5*k*Math.cos(d*1.57),u+.78*k*Math.sin(d*1.57),v+.78*k*Math.cos(d*1.57),'#f9e2b4',.24*k)
   rect(l-1.23*k,h+.32*k,4.84*k,.78*k,'#713421')
   label('←  TO LAUNCH',l+1.18*k,h+.86*k,k*.44,'#ffddaa')
  }else if(train){
   const progress=clamp((p.distance-155)/35,0,1)
   const run=l-26*k+12*k*progress
   bar(run,h+.08*k,28*k,1.78*k,['#607a7e','#293f44','#0e151b'])
   for(let i=0;i<18;i++){
    const a=run+i*k*1.52
    if(i%3===0){
     rect(a,h+.2*k,1.32*k,1.57*k,'#1d292f')
     rect(a+.08*k,h+.26*k,1.15*k,.95*k,'#9fc8ba')
     rect(a+.62*k,h+.23*k,.07*k,1.65*k,'#1b262c')
    }else{
     bar(a,h+.25*k,1.26*k,.71*k,['#ffedc5','#ffe5aa','#aa8764'])
     ellipse(a+.5*k,h+.67*k,.13*k,.16*k,'#28323a')
     rect(a+.3*k,h+.81*k,.46*k,.16*k,'#263337')
    }
   }
   rect(run,h+1.42*k,28*k,.085*k,'#e4654c')
   rect(l-8.1*k,h-1.32*k,3.88*k,.98*k,'#005057')
   label('LOCAL  03',l-6.13*k,h-.67*k,.48*k,'#e8fbe8')
  }else{
   // The bay clocks are set to the first outbound call.
   for(const j of [6,-6]){
    const u=l+j*k,v=h-.27*k
    ellipse(u,v,.94*k,.94*k,'#102332');ellipse(u,v,.805*k,.805*k,'#e3c48b')
    for(let i=0;i<12;i++){
     const x=Math.sin(i*tau/12),y=Math.cos(i*tau/12)
     line(u+x*.63*k,v+y*.63*k,u+x*.76*k,v+y*.76*k,'#423127',.042*k)
    }
    line(u,v,u+.19*k,v+.39*k,'#322832',.072*k)
    line(u,v,u-.39*k,v-.51*k,'#322832',.046*k)
    glow(u,v,1.94*k,'#ffbc5734')
   }
   rect(l+.49*k,h+.38*k,3.14*k,.63*k,'#0a1921')
   label('FIRST OUT',l+2.06*k,h+.8*k,.36*k,'#ffe8b9')
  }
  rect(l-12*k,h-2.5*k,24*k,.51*k,'#0b1a25');rect(l-12*k,h-2.09*k,24*k,.049*k,colour)
  const xx=l-2.92*k
  rect(xx-1.35*k,h-3.98*k,2.7*k,5.84*k,'#0e1a23')
  rect(xx-1.28*k,h-3.94*k,2.5*k,3.86*k,warm?'#883720':'#23606e')
  rect(xx-1.23*k,h-3.90*k,2.4*k,3.76*k,'#142732')
  label('04',xx,h-1.55*k,k*1.72,colour)
  label('E B B',xx,h-.65*k,k*.45,'#faf2dd')
  for(let j=0;j<11;j++)rect(xx-1.2*k,h+(.19+j*.134)*k,2.39*k,.033*k,'#3a5158')
  rect(l-1.1*k,h-1.22*k,6.26*k,1.17*k,'#07111c')
  rect(l-1.1*k,h-1.22*k,.09*k,1.17*k,colour)
  label(name,l+2.02*k,h-.4*k,.74*k,colour)
  glow(l+2*k,h-.37*k,5*k,colour+'3a')
  glow(xx,h-2*k,k*4,colour+'54')
  for(const j of [-1,1]){
   const u=l+j*5.24*k
   rect(u-.05*k,h-4.12*k,.1*k,5.9*k,'#102230')
   rect(u-.24*k,h-4.1*k,.48*k,.92*k,'#0b111d')
   const lamp=p.landed?'#87fbd9':'#ff653c'
   ellipse(u,h-3.72*k,.127*k,.127*k,lamp)
   glow(u,h-3.72*k,1.8*k,lamp+'9c')
  }
  for(let i=0;i<9;i++){
   const dx=l+(i*.65+.39)*k
   line(dx,h+2.3*k,dx+.3*k,h+1.99*k,colour+'95',.12*k)
  }
 }
 if(side&&!onward){
  if(p.distance<25)landing(-19,4.3,21,'LAST LOCK','#ffb067')
  if(p.distance>158){
   const end=p.route==='steps'
   landing(-211,15.8,end?-25:7,end?'HATCH STEPS':'NORTHLIGHT',end?'#ffb067':'#86eee4')
  }
 }
 const board=point(board63.x,15.5,board63.z)
 if(board&&board.x> -W&&board.x<2*W){
  const b=board,x=b.x,y=b.y,k=b.k
  rect(x-k*16,y-k*13,k*15.4,33*k,'#102432');rect(x+.6*k,y-17*k,15.7*k,37*k,'#152935')
  for(let j=-2;j<=3;j++)for(const a of [-1,1]){
   const s=x+a*9*k
   rect(s-5*k,y+j*4*k,10*k,2*k,'#0c1e28')
   for(let i=0;i<5;i++)rect(s+(-4.8+2*i)*k,y+j*4*k+.2*k,k*1.62,k*1.54,(i+j*2+a)%3?'#1f3741':'#cd9058')
  }
  if(art){
   c.globalAlpha=.78
   c.drawImage(atlas,336,2268,336,598,x-16*k,y-13*k,15.4*k,33*k)
   c.drawImage(atlas,672,2268,336,598,x+.6*k,y-17*k,15.7*k,37*k)
   c.globalAlpha=1
   glow(x-6*k,y+3*k,10*k,'#fc89302e')
  }
  rect(x-.6*k,y-9*k,1.2*k,19*k,'#ffffe8')
  rect(x-8*k,y-k,16*k,2.8*k,'#0c191f')
  label(row?.view==='board'?'GARDEN GATE':'G   /   06',x,y+k,1.58*k,'#ffcb80')
  glow(x,y,11*k,'#ffcd7139')
 }
 if(!side){
  // A continuous deck even at the split. Draw back to front.
  let prev=null
  for(let i=190;i>=0;i-=2){
   const q=road63(p.route,i),left=point(q.x,13.6,q.z-2.85),right=point(q.x,13.6,q.z+2.85)
   if(left&&right&&prev){
    poly([[left.x,left.y],[right.x,right.y],[prev[1].x,prev[1].y],[prev[0].x,prev[0].y]],i%8?'#17303a':'#1b3540')
    for(const [j,b] of [left,right].entries()){
     line(b.x,b.y,prev[j].x,prev[j].y,'#faad61',Math.max(1,b.k*.065))
     line(b.x,b.y-b.k,prev[j].x,prev[j].y-prev[j].k,'#7fdbd8',Math.max(1,b.k*.041))
     if(i%8===0)line(b.x,b.y,b.x,b.y-b.k,'#0d1b22',b.k*.14)
    }
   }
   prev=left&&right?[left,right]:null
  }
 }else{
  if(lean>0){
   c.globalAlpha=lean
   const base=H*(closeNet?.374:.442)
   if(art)c.drawImage(atlas,0,513,1344,240,0,base,W,H-base)
   bar(0,base,W,H-base,['#3352637c','#1d384590','#090f1acf'])
   for(const [u,v,a,b] of wave){
    const x=(u*W+Math.sin(t*1.4+b)*5)%W
    const y=base+v*v*H*.46
    rect(x,y,2+W*.035*a*v,.5+b,Math.abs(x-mid)<W*.19?'#ffb37352':'#b9f5f438')
   }
   c.globalAlpha=1
  }
  const signal=point(launchX,11,launchZ)
  if(signal&&signal.x> -W&&signal.x<2*W&&lean>0){
   c.globalAlpha=lean
   const {x,k}=signal,y=signal.y-k*.73+Math.sin(t*1.61)*k*.085
   poly([[x-11*k,y+6*k],[x+11*k,y+6*k],[x+7*k,y+10*k],[x-10*k,y+10*k]],'#122333')
   rect(x-9*k,y+3*k,11*k,3*k,'#213b45');rect(x-8*k,y+3.5*k,9*k,1.2*k,'#ffaa6d')
   rect(x-2*k,y-3*k,.18*k,6*k,'#0e1e2a');glow(x-2*k,y-3*k,k*4,'#ff594d98')
   for(let j=0;j<7;j++)rect(x+(j*1.26-7.5)*k,y+3.51*k,.13*k,1.21*k,'#3b3930')
   rect(x-8.7*k,y+2.8*k,11.1*k,.19*k,'#e6b578')
   ellipse(x+4*k,y+3.5*k,.54*k,.62*k,'#071820')
   poly([[x+3.19*k,y+6*k],[x+3.31*k,y+4.11*k],[x+3.94*k,y+3.89*k],[x+4.68*k,y+4.1*k],[x+4.97*k,y+6*k]],'#db7039')
   line(x+3.46*k,y+4.39*k,x+4.64*k,y+4.35*k,'#f1ce90',.11*k)
   line(x+4.31*k,y+4.53*k,x+4.7*k,y+3.66*k,'#de7b45',.35*k)
   glow(x+4*k,y+4*k,2.87*k,'#ffa06540')
   const face=closeNet&&!onward&&g.s.message==='write',phone=onward&&g.s.message==='write'
   ellipse(x+4.1*k,y+3.67*k,.385*k,.46*k,'#b37451')
   ellipse(x+4*k,y+3.34*k,.507*k,.283*k,'#111d27')
   line(x+3.74*k,y+3.60*k,x+4.42*k,y+3.58*k,'#39252a',.077*k)
   line(x+3.98*k,y+3.87*k,x+4.22*k,y+3.85*k,'#46292a',.061*k)
   const u=x+(face?4.12:5.33+.13*Math.sin(t*2.4))*k,v=y+(face?3.52:1.49+.19*Math.sin(t*1.57))*k
   line(x+4.61*k,y+4.26*k,u,v,'#f0ba76',.088*k)
   if(phone){
    rect(u-.42*k,v-.81*k,.84*k,k*1.52,'#1b2028')
    rect(u-.35*k,v-.73*k,.7*k,k*1.36,'#9ae3e6')
    rect(u-.29*k,v-.24*k,.58*k,k*.4,'#417284')
    glow(u,v,k*1.82,'#a3fafb8f')
   }else{
    const m=face?.56:.77
    rect(u-m*k,v-m*k,2*m*k,2*m*k,'#61d99c47')
    for(let j=-4;j<=4;j++){
     const col=Math.abs(j)===4?'#b8ffde':'#9af6c08a',d=m*j*k*.25
     line(u+d,v-m*k,u+d,v+m*k,col,Math.abs(j)===4?k*.055:k*.024)
     line(u-m*k,v+d,u+m*k,v+d,col,Math.abs(j)===4?k*.055:k*.024)
    }
   }
   for(let j=-8;j<9;j++)line(x+j*k,y+5*k,x+j*k,y+6*k,'#101d21',k*.046)
   line(x-8*k,y+5*k,x+8*k,y+5*k,'#fff0c3',k*.052)
   label('RETURN',x,y+7.83*k,1.13*k,'#f7d591')
   rect(x-8*k,y+4.8*k,4*k,k*.36,'#acc6bd')
   glow(x+4.82*k,y+.3*k,2.44*k,'#73ffcf6e')
   c.globalAlpha=1
   glow(x,y+8*k,9*k,'#edab6b43')
  }
 }
 // Droplets stay on this pane while the houses move past it.
 if(!clear)for(const [u,v,a,b] of drops){
  const x=((u+(side?player:0)*.09+4)%1)*W,y=((v+t*(cold?.004:.022)*a)%1)*H
  line(x,y,x+a*.72,y+a*(cold?1.4:5),b<5?'#d0eeef42':'#0c1e3565',a*.69)
 }
 bar(0,0,W,H,['#031016c2','#19323c00','#0a182151'])
 if(side&&!closeNet){
  for(const x of [-25.91,-23.43,-19.68,-17.42,-16.09,-14.29]){
   const a=local(x,4,10.45)
   rect(a.x-a.k*.034,0,a.k*.068,H,'#07141d')
   rect(a.x-a.k*.034,0,2,H,'#7ca6a48a')
  }
  for(const sign of [-1,1]){
   const a=local(-15.19+sign*(.45+.9*p.doors),4,10.49)
   const w=.90*a.k
   rect(a.x-w/2,0,w,H,'#182c3d59')
   rect(a.x-w/2,0,.037*a.k,H,'#111c24')
   rect(a.x+w/2,0,.037*a.k,H,'#09131b')
   rect(a.x+sign*w*.35,H*.19,4,H*.65,'#f3b75a')
  }
  const a=local(pin63.x,4,pin63.z),x=a.x
  line(x,H*.14,x,H*.82,row?.view==='board'?'#edc57724':'#edc577',2)
  if(row?.view!=='board')for(let i=-6;i<=6;i++)rect(x,Y+i*H*.036,i%3===0?14:6,1.4,'#ffdd9f')
  if(row?.view==='sight'&&board){
   const b=clamp(board.x,W*.06,W*.94)
   line(b,H*.28,b,H*.65,'#ecfffd',2)
   poly([[b,H*.3],[b-7,H*.26],[b+7,H*.26]],'#ecfffd')
  }
  // Seat backs, coats and passengers stay with the frame.
  function passenger(ix,coat,hair,role,empty=false){
   const a=local(ix,3.974-.09*lean,10.14),x=a.x,k=Math.min(H*.88,a.k),y=a.y
   if(x+k<0||x-k>W)return
   const s=g.s,graham=role==='graham',viv=role==='rear',guest=viv||graham
   const lamp=guest&&s.lastLight==='lamp'&&!empty,shade=guest&&s.lastLight==='shade'&&!empty
   const mouth=row?.actor===(viv?'Vivian':graham?'Graham':'Lena Moss')
   const turn=graham||row?.view==='net'?-1:1
   if(shade){
    bar(x-k*.55,H*.112,1.10*k,H*.65,['#181a1f','#474042','#15171f'])
    for(let j=0;j<21;j++)rect(x-.54*k,(.146+j*.028)*H,k*1.08,1.2,'#ab876536')
    rect(x-k*.54,H*.74,k*1.08,.016*H,'#9e6b41')
    line(x+.49*k,H*.12,x+.49*k,H*.79,'#dfac69',1.4)
   }
   if(lamp){
    glow(x,H*.24,k*.76,'#ffbd6389')
    poly([[x-k*.11,H*.12],[x+k*.11,H*.12],[x+k*.42,H*.8],[x-k*.42,H*.8]],'#ffb85428')
    rect(x-k*.1,H*.114,.20*k,.025*H,'#ffecad')
   }
   if(!empty){
    const u=(dx,dy)=>[x+turn*k*dx,y+k*dy]
    const face=(pts,col)=>poly(pts.map(([i,j])=>u(i,j)),col)
    const patch=(i,j,w,h,col)=>ellipse(...u(i,j),k*w,k*h,col)
    const seam=(a,b,i,j,col,width=.005)=>line(...u(a,b),...u(i,j),col,k*width)
    const dark=graham?'#2e2324':viv?'#451f21':'#261920',skin=graham?'#b87958':viv?'#bc7958':'#875546',rim=lamp?'#fff0bd':shade?'#99644d':'#e8aa72'
    // Side-lit, cut-paper profiles. Coat, cheek and scarf take the same lamp.
    face([[-.41,.52],[-.31,.197],[-.128,.102],[.057,.117],[.293,.21],[.365,.6]],coat)
    face([[-.118,.05],[.024,.06],[.077,.18],[-.106,.179]],dark)
    face([[-.311,.23],[-.089,.092],[.135,.164],[.09,.335],[-.135,.5]],'#122631')
    face([[-.18,.095],[.115,.156],[.065,.223],[-.167,.183]],viv?'#622c2c':'#192931')
    seam(-.18,.096,.115,.157,rim,.006)
    seam(.116,.158,.28,.211,rim,.003)
    for(let j=0;j<3;j++)seam(-.165,.12+j*.017,.091,.178+j*.014,'#cb926a58',.004)
    patch(-.027,-.037,.123,.144,hair)
    face([[-.06,-.148],[.085,-.146],[.118,-.094],[.112,-.026],[.148,.018],[.118,.026],[.12,.046],[.10,.058],[.105,.086],[.078,.11],[.03,.102],[-.053,.044],[-.095,-.019]],skin)
    face([[.079,-.139],[.117,-.095],[.112,-.025],[.145,.015],[.122,.017],[.078,-.03]],rim)
    face([[-.053,-.003],[.04,-.046],[.071,-.038],[.046,.007],[.106,.079],[.076,.108],[-.006,.081],[-.063,.052]],dark+'a0')
    face([[-.12,-.11],[-.065,-.181],[.056,-.178],[.112,-.135],[.045,-.104],[-.006,-.116],[-.026,-.022],[-.078,.061],[-.133,.006]],hair)
    if(!graham){
     patch(-.117,.009,.068,.072,hair)
     if(viv)patch(-.156,.016,.052,.065,hair)
     else for(let j=0;j<6;j++)patch(-.115-.026*Math.sin(j),j*.037-.015,.047,.045,hair)
    }else{
     face([[.011,.051],[.102,.073],[.107,.083],[.078,.118],[.007,.095],[-.022,.062]],'#8c8172')
     seam(.038,-.045,.12,-.033,'#2c1b23',.009)
     seam(.04,-.044,.056,-.011,'#fdb973')
     seam(.056,-.011,.104,-.009,'#ffda9c',.003)
     seam(-.037,-.046,.051,-.04,'#29181c',.006)
    }
    patch(-.032,.003,.022,.036,skin)
    patch(-.029,.008,.011,.022,dark)
    if(viv)patch(-.026,.035,.008,.009,'#ffdd9d')
    seam(.043,-.055,.097,-.062,dark,.009)
    seam(.065,-.031,.098,-.033,'#261c1b',.008)
    if(Math.sin(t*1.67)>.992)seam(.066,-.03,.097,-.032,skin,.007)
    else patch(.087,-.033,.003,.003,rim)
    const aperture=mouth?.005*(1+Math.sin(t*16)):0
    face([[.066,.044],[.119,.041],[.111,.051+aperture],[.086,.05]],dark)
    seam(.095,.056+aperture,.114,.052+aperture,rim,.004)
    for(let j=0;j<5;j++)seam(-.09-.006*j,-.12+j*.008,-.012,-.177+j*.005,'#f3c79450',.0035)
    if(lamp)glow(x+turn*k*.1,y-k*.08,k*.4,'#ffad484e')
   }
   bar(x-.335*k,y+.21*k,.67*k,.61*k,['#35515b','#152631','#08131c'])
   rect(x-.326*k,y+.225*k,.652*k,.009*k,'#06141c')
   for(let j=0;j<2;j++)rect(x-.228*k,y+(.259+j*.015)*k,.453*k,.005*k,'#73959c')
   if(empty&&s.origin.paid){
    poly([[x-.055*k,y+.201*k],[x+.107*k,y+.351*k],[x-.101*k,y+.327*k]],'#f7d097')
    label('04',x-.015*k,y+.306*k,.052*k,'#4a2520')
   }
  }
  passenger(-24.53,'#75332a','#291d23','rear',g.s.origin.visitor!=='vivian')
  if(!p.landed||g.s.origin.route==='steps')passenger(-17.92,'#344757','#18161e','lena')
  if(g.s.origin.visitor==='graham')passenger(-16.64,'#364551','#847d75','graham')
 }
 bar(0,0,W,.114*H,['#061118','#0f222a','#31434a','#0c1a21'])
 rect(W*.055,H*.099,W*.89,H*.007,'#d1b286')
 bar(0,H*.843,W,H*.16,['#38505c','#152632','#061219','#03090d'])
 line(0,H*.847,W,H*.847,'#89a4a8',1.5)
 if(side&&['card','fold','punch'].includes(row?.view)&&!rolling63(g)){
  c.save();c.translate(W*.51,H*.68);c.rotate(-.09)
  const u=Math.min(W*.29,H*.54)
  rect(-u/2,-u*.2,u,u*.4,'#eee0bc')
  label('04    •    LAST LOCK',0,-u*.09,.047*u,'#77342e')
  label(row.view==='punch'?'SINGLE   /   01':row.view==='fold'?'G   A   T':g.s.paper?'LEAVE   ~':'LEAVE THE TANK',0,u*.077,.091*u,'#143143')
  c.restore()
 }
 if(row?.view==='radio'&&!rolling63(g)){
  rect(mid-.32*H,H*.62,.64*H,.24*H,'#18232b')
  for(const s of [-1,1]){
   rect(mid+(.14*s-.12)*H,H*.67,.24*H,.12*H,s<0?'#ffdea2':'#52a795')
   label(s<0?'DECK':'MASTER',mid+.14*H*s,H*.747,H*.042,'#172123')
  }
 }
}
