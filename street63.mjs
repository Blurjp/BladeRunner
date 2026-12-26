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
export function render63(c,g,t,forward=false){
 const W=c.canvas.width,H=c.canvas.height
 const p=view63(g),side=!forward||!rolling63(g),row=g.s.row
 const player=aisle63(g.i),x0=side?player:-14.8
 const o=carry63(p,x0,3.97,9),az=p.yaw+(side?0:Math.PI/2)
 const C=Math.cos(az),S=Math.sin(az)
 const lean=side?Math.max(0,1-Math.abs(p.distance-57)/16):0
 const F=Math.min(.79*W,(1.32-.40*lean)*H),Y=(.51-.245*lean)*H,mid=W*.5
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
 const visible=[]
 for(const b of city){
  const q=point(b.x,0,b.z)
  if(q&&q.x+q.k*b.w>0&&q.x-q.k*b.w<W)visible.push({b,...q})
 }
 visible.sort((a,b)=>b.d-a.d)
 for(const {b,x,y,d,k} of visible){
  const h=b.h*k,w=b.w*k,u=x-w/2,v=y-h,j=random(b.seed)
  const far=d>135,light=b.light?'#ffc384':'#81ede3'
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
  const warm=colour==='#ffb067'
  rect(l-12*k,h+1.94*k,24*k,3.2*k,'#11212c')
  rect(l-12*k,h+1.87*k,24*k,.065*k,colour)
  for(let i=-3;i<=3;i++){
   const dx=l+i*3.6*k
   rect(dx-1.56*k,h-1.32*k,3.1*k,3.06*k,'#1f444bb0')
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
  rect(l-12*k,h-2.5*k,24*k,.51*k,'#0b1a25');rect(l-12*k,h-2.09*k,24*k,.049*k,colour)
  const xx=l-2.65*k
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
 if(side){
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
  const signal=point(-77,11,-16)
  if(signal&&signal.x> -W&&signal.x<2*W){
   const {x,y,k}=signal
   poly([[x-11*k,y+6*k],[x+11*k,y+6*k],[x+7*k,y+10*k],[x-10*k,y+10*k]],'#122333')
   rect(x-9*k,y+3*k,11*k,3*k,'#213b45');rect(x-8*k,y+3.5*k,9*k,1.2*k,'#ffaa6d')
   rect(x-2*k,y-3*k,.18*k,6*k,'#0e1e2a');glow(x-2*k,y-3*k,k*4,'#ff594d98')
   ellipse(x+4*k,y+3.5*k,.54*k,.62*k,'#071820');rect(x+3.36*k,y+4*k,k*1.32,2*k,'#dc824e')
   line(x+4*k,y+4*k,x+5*k,y+k,'#dbb58a',.09*k)
   rect(x+4.6*k,y,.82*k,k,'#a8efcfa9')
   for(let j=-8;j<9;j++)line(x+j*k,y+5*k,x+j*k,y+6*k,'#101d21',k*.046)
   line(x-8*k,y+5*k,x+8*k,y+5*k,'#fff0c3',k*.052)
   label('RETURN',x,y+7.83*k,1.13*k,'#f7d591')
   rect(x-8*k,y+4.8*k,4*k,k*.36,'#acc6bd')
   glow(x+4.82*k,y+.3*k,2.44*k,'#73ffcf6e')
   glow(x,y+8*k,9*k,'#edab6b43')
  }
 }
 // Droplets stay on this pane while the houses move past it.
 if(!clear)for(const [u,v,a,b] of drops){
  const x=((u+(side?player:0)*.09+4)%1)*W,y=((v+t*(cold?.004:.022)*a)%1)*H
  line(x,y,x+a*.72,y+a*(cold?1.4:5),b<5?'#d0eeef42':'#0c1e3565',a*.69)
 }
 bar(0,0,W,H,['#031016c2','#19323c00','#0a182151'])
 if(side){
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
  function passenger(ix,coat,hair,empty){
   const a=local(ix,3.55,10.14),x=a.x,k=Math.min(H*.88,a.k),y=a.y
   if(x+k<0||x-k>W)return
   if(!empty){
    poly([[x-.36*k,y+.75*k],[x-.31*k,y+.21*k],[x-.13*k,y+.09*k],[x+.11*k,y+.1*k],[x+.32*k,y+.19*k],[x+.41*k,y+.65*k]],coat)
    ellipse(x,y,.134*k,.17*k,'#bd8061')
    ellipse(x-.017*k,y-.028*k,.141*k,.157*k,hair)
    poly([[x+.09*k,y-.07*k],[x+.15*k,y+.003*k],[x+.11*k,y+.035*k]],'#d3916d')
    line(x+.15*k,y+.13*k,x+.29*k,y+.19*k,'#f1b269',2.2)
   }
   rect(x-.34*k,y+.32*k,.68*k,.92*k,'#081923');rect(x-.34*k,y+.32*k,.68*k,.018*k,'#39616c')
   if(empty&&g.s.origin.paid)poly([[x,y+.34*k],[x+.09*k,y+.54*k],[x-.09*k,y+.54*k]],'#f2d7a4')
  }
  passenger(-24.74,'#833d32','#261d23',g.s.origin.visitor!=='vivian')
  passenger(-17.92,'#435958','#24252c',false)
  if(g.s.origin.visitor==='graham')passenger(-16.64,'#293d4b','#a2a39a',false)
 }
 bar(0,0,W,.114*H,['#061118','#0f222a','#31434a','#0c1a21'])
 rect(W*.055,H*.099,W*.89,H*.007,'#d1b286')
 bar(0,H*.843,W,H*.16,['#38505c','#152632','#061219','#03090d'])
 line(0,H*.847,W,H*.847,'#89a4a8',1.5)
 if(side&&row?.view==='card'&&!rolling63(g)){
  c.save();c.translate(W*.51,H*.68);c.rotate(-.09)
  const u=Math.min(W*.29,H*.54)
  rect(-u/2,-u*.2,u,u*.4,'#eee0bc')
  label('04    •    LAST LOCK',0,-u*.09,.047*u,'#77342e')
  label(g.s.paper?'LEAVE   ~':'LEAVE THE TANK',0,u*.077,.091*u,'#143143')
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
