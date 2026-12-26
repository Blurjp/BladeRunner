// Wren's paper pilot. It observes the same passage queries and choices
// as the running world. No separate navigation or investigation state.
import {berth53,channel51} from './tide53.mjs'
import {deck53,floor53} from './pilot53.mjs'
import {passage52} from './walk52.mjs'
import {seats51} from './ferry51.js'
import {rooms52} from './gallery52.js'
import {stops51} from './pier51.js'
import {points53} from './orchard53.js'
import {points54} from './baths54.js'
import {pointsInn56} from './inn56.mjs'
import {points57} from './crown57.js'
import {points58} from './florist58.js'
import {outsideStops59} from './landings59.mjs'
import {stops60} from './returns60.js'
import {status60,locations60,docks60} from './return60.mjs'
import {exposure60,pane60} from './scope60.js'

const ports={home:'Last Lock',orchard:'Orchard Rise',west:'West Pier'}
const ashore={west:{...stops51,...rooms52,...stops60},
 orchard:{...points53,...points54,...pointsInn56,...points57,...points58,...outsideStops59}}
const names={...locations60,iris:'Iris',back:'Iris',stern:'Viewer',helm:'Helm',counter:'Martin',press60:'Press',slip:'Slip',
 shop:'Florist',board:'Ramp',ward:'Ward',shed:'Finn',desk:'Merrow',stage:'Ada',florist:'Sylvie',
 gate:'Lark Baths',graft:'Nursery',boxoffice:'Crown',lift0:'Lift',lift1:'Lift',lift2:'Lift'}
const label=id=>names[id]||id.replace(/([A-Z])/g,' $1').replace(/\d+$/,'').replace(/^./,a=>a.toUpperCase())
const ink='#061621',blue='#0c2530',paper='#f9efd6',gold='#ffbd74',mint='#99ece1',pale='#87aeb2',grid='#8fd5e429'
const {min,max,abs,sin,cos,PI}=Math,clamp=(x,a,b)=>max(a,min(x,b))
export function chart60(canvas,extension=null){
 const c=canvas.getContext('2d',{alpha:false})
 let W,H,F,t=0,scope,revision,state,old,mask,maskKey
 const ui=canvas.ownerDocument.getElementById('ui')
 function rect(x,y,w,h,color,edge){
  if(color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  if(edge){c.strokeStyle=edge;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1)}
 }
 function clip(x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip()}
 function path(points,color,width=1,fill){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 }
 function dot(x,y,r,color,edge){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(color){c.fillStyle=color;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=1.4;c.stroke()}
 }
 function text(s,x,y,color=paper,sz=1,align='left',width=W,serif=false){
  c.font=(serif?'':'500 ')+sz*F+'px '+(serif?'Georgia,serif':'ui-monospace,monospace')
  c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y,max(1,width))
 }
 function pulse(x,y,color,r=5){
  dot(x,y,r+5+2*sin(3*t),null,color+'77')
  c.shadowColor=color;c.shadowBlur=10;dot(x,y,r,color);c.shadowBlur=0
 }
 function ticks(x,y,w,h,dx,dy=dx){
  for(let i=x;i<x+w;i+=dx)rect(i,y,1,h,grid)
  for(let i=y;i<y+h;i+=dy)rect(x,i,w,1,grid)
 }
 function rim(x,y,w,h){
  rect(x,y,w,h,null,'#9ba89a9a')
  for(const a of [0,1])for(const b of [0,1]){
   const X=x+w*a,Y=y+h*b
   path([[X+11-22*a,Y],[X,Y],[X,Y+11-22*b]],gold,1.6)
  }
 }
 function hull(x,y,angle,L){
  c.save();c.translate(x,y);c.rotate(-angle)
  const a=L*.5,d=L*.139
  path([[-a,-d],[.49*a,-d],[.87*a,-.6*d],[a,0],[.87*a,.6*d],[.49*a,d],[-a,d]],paper,1.5,'#245469')
  if(L>61){
   for(let i=-8;i<=8;i++)rect(a*i*.11,-d*.83,1,d*1.66,'#73949557')
   rect(-a*.4,-d*.83,a*.36,d*.74,'#101c26',pale)
   rect(a*.46,-d*.71,a*.26,d*1.42,'#101c26',pale)
   rect(a*.065,-d,1,d*.54,mint);rect(a*.065,.46*d,1,d*.54,mint)
   rect(-a*.57,d-1,a*.16,2,mint)
  }
  dot(a*.83,-d*.45,2,gold);dot(a*.83,d*.45,2,mint)
  c.restore()
 }
 function reach(w,x,y,width,height,destination,station=null){
  clip(x,y,width,height)
  const b=w.b,wide=width/height>1.5
  const sx=v=>x+width*(.1+.625*clamp(v/1370,0,1)+.19*max(0,(v-1370)/100))
  const sy=v=>y+height*(.5+v/127)
  const line=(side=0,extra=0)=>Array.from({length:181},(_,i)=>{
   const d=i*1470/180,u=channel51(d)
   return [sx(d),sy(u.z+side*(u.width+extra))]
  })
  rect(x,y,width,height,'#0c2029')
  for(let i=0;i<235;i++){
   const X=x+width*((i*.61803)%1),Y=y+height*((i*.3357)%1)
   rect(X,Y,3+i%16,2+(i*3)%13,i%11?'#22353b':'#86603e')
  }
  for(const s of [-1,1])for(const a of [5,10,15])path(line(s,a),'#7bb0aa33')
  path([...line(-1),...line(1).reverse()],'#6a9b9e',1.2,'#103848')
  for(const s of [-1,1])path(line(s,-4),'#78bec154',1)
  ticks(x,y,width,height,width/12,height/8)
  c.setLineDash([4,6]);c.lineDashOffset=-t*3;path(line(),pale,1);c.setLineDash([])
  for(const id of ['home','west','orchard']){
   const loc=berth53(id),X=sx(loc.x),Y=sy(loc.z)
   const x2=id==='home'?x+.06*width:x+.94*width
   const y2=y+height*(id==='orchard'?.124:.83)
   const color=id===destination?gold:id===b.dock?mint:paper
   path([[X,Y],[X,y2+(id==='orchard'?1:-1)*F*.87],[x2,y2+(id==='orchard'?1:-1)*F*.87]],color)
   dot(X,Y,5,ink,color)
   text(ports[id],x2,y2,color,wide?1.1:1.31,id==='home'?'left':'right',width*.43,true)
  }
  if(station){
   const u=sx(station.x),v=sy(station.z)
   dot(u,v,9,null,gold)
   path([[u-14,v],[u+14,v]],gold);path([[u,v-14],[u,v+14]],gold)
  }
  const X=sx(b.x),Y=sy(b.z)
  pulse(X,Y,mint,4);hull(X,Y,b.heading,22)
  if(height>120)text('01   /   THE REACH',x+12,y+F*1.5,pale,.85,'left',width*.48)
  if(height>175)text('1 470 m    ·    '+(b.auto?'PILOT':'WREN'),x+12,y+height-F*1.41,pale,.83)
  c.restore();rim(x,y,width,height)
 }
 function soundings(w,room,level){
  // Cache the shoulder-inset floor, not a sketch of the building. This
  // preserves the actual doors, lift banks and alley connections.
  const key=[room,level,w.lift52?.phase,w.lift52?.level,w.lift52?.ride].join('/')
  if(maskKey===key)return mask
  const [x,z,a,b]=room==='orchard'?[1451,-80,130,58]:room==='west'?[1441,3,62,32]:[-11,3,35,35]
  const d=room==='orchard'?4:6
  const m=canvas.ownerDocument.createElement('canvas')
  m.width=a*d;m.height=b*d
  const g=m.getContext('2d'),image=g.createImageData(m.width,m.height)
  for(let j=0;j<m.height;j++)for(let i=0;i<m.width;i++){
   const X=x+(i+.5)/d,Z=z+(j+.5)/d
   const open=room==='orchard'?floor53(X,Z,level)!=null:passage52(w,X,Z,room)
   if(open)image.data.set([46,90,98,255],4*(j*m.width+i))
  }
  const pixels=image.data,stride=m.width*4
  for(let i=stride;i<pixels.length-stride;i+=4){
   if(pixels[i]&&(!pixels[i-stride]||!pixels[i+stride]||!pixels[i-4]||!pixels[i+4]))
    pixels.set([104,159,164,255],i)
  }
  g.putImageData(image,0,0);maskKey=key
  return mask={x,z,a,b,m}
 }
 function approach(w,q,x,y,width,height,goals){
  const {b,p}=w,level=p.level56??p.level??0,room=b.dock
  const helm=w.seated,zoom=helm?84:p.area==='boat'?12.8:33
  const scale=min(width/zoom,height/(helm?61:p.area==='boat'?7.7:22))
  const player=deck53(w)
  const mid=helm?b:p.area==='boat'?{x:b.x*.79+player.x*.21,z:b.z*.79+player.z*.21}:player
  const X=v=>x+width*.5+(v-mid.x)*scale,Y=v=>y+height*.5+(v-mid.z)*scale
  const world=o=>({x:b.x+o.x*cos(b.heading)+o.z*sin(b.heading),z:b.z-o.x*sin(b.heading)+o.z*cos(b.heading)})
  const at=o=>o.area==='boat'?world(o):o
  const s=Math.max(21,scale*(zoom>20?2:1)),a=X(0),v=Y(0)
  clip(x,y,width,height)
  rect(x,y,width,height,blue)
  const top=[],bottom=[]
  for(let i=0;i<=80;i++){
   const r=mid.x+(i/80-.5)*width/scale,u=channel51(r)
   if(r<0||r>1470)continue
   top.push([X(r),Y(max(u.z-u.width,-24.43-1.25*max(0,1454.5-r)))])
   bottom.unshift([X(r),Y(min(u.z+u.width,11.84+1.25*max(0,1444.42-r),2.48+max(0,min(r-9,1460-r))*1.25))])
  }
  path([...top,...bottom],'#6fa4ab',1,'#0d394c')
  if(room){
   const m=soundings(w,room,level)
   c.imageSmoothingEnabled=false
   c.drawImage(m.m,X(m.x),Y(m.z),m.a*scale,m.b*scale)
   c.imageSmoothingEnabled=true
   const ramp=world({x:-2.8,z:1.58}),gate=world({x:-2.8,z:3.4})
   if(!level)path([[X(ramp.x),Y(ramp.z)],[X(gate.x),Y(gate.z)]],gold,.97*scale)
  }
  ticks(x+(a-x)%s-s,y+(v-y)%s-s,width+2*s,height+2*s,s)
  for(let i=0;i<27;i++){
   const k=(i*.3819+t*.005)%1
   const u=mid.x+width/scale*(k-.5),bank=channel51(u),z=bank.z+bank.width*(sin(i*12.2)*.71)
   if(u>0&&u<1470&&z<2.5+max(0,min(u-9,1460-u)))rect(X(u),Y(z),4+i%14,1,'#8ac5da59')
  }
  if(abs(b.speed)>.3){
   for(const k of [-1,1]){
    const wake=Array.from({length:12},(_,i)=>{
     const z=world({x:-Math.sign(b.speed)*(5+(i+t%1)*1.7),z:k*(1.15+i*.27)})
     return [X(z.x),Y(z.z)]
    })
    path(wake,'#cff8eb99',1.1)
   }
  }
  hull(X(b.x),Y(b.z),b.heading,11.4*scale)
  if(q.walk?.path?.length){
   c.setLineDash([4,4])
   path([[X(player.x),Y(player.z)],...q.walk.path.map(o=>{const u=at(o);return [X(u.x),Y(u.z)]})],gold,2)
   c.setLineDash([])
  }
  const anchors=[]
  const ids=new Set(goals)
  if(q.walk?.id)ids.add(q.walk.id)
  const stops={...ashore[room]}
  for(const [id,seat] of Object.entries(seats51))stops[id]=world(seat)
  if(!helm){
   for(const [id,o] of Object.entries(stops).sort(([i],[j])=>+ids.has(j)-+ids.has(i))){
    const active=ids.has(id)
    if(!active&&!names[id])continue
    if((o.level56??o.level??0)!==level&&!active)continue
    const px=X(o.x),py=Y(o.z),r=F*.41
    const title=label(id)
    const l=min(width*.34,title.length*.61*F)
    const xx=clamp(px,x+12+l/2,x+width-12-l/2),yy=clamp(py,y+3*F,y+height-F*2.74)
    if(!active&&(abs(px-xx)>1||abs(py-yy)>1))continue
    const off=abs(px-xx)>2||abs(py-yy)>2
    const tint=active?gold:mint
    if(active)pulse(xx,yy,tint,r)
    else dot(xx,yy,3,ink,tint)
    if(off){
     const angle=Math.atan2(py-yy,px-xx)
     c.save();c.translate(xx,yy);c.rotate(angle)
     path([[6,-4],[13,0],[6,4]],gold,1.5);c.restore()
    }
    const rise=id==='iris'||id==='press60'?-1.69:1.69
    const candidates=[[xx,yy+F*rise],[xx,yy-F*rise],[xx+l/2+12,yy],[xx-l/2-12,yy]]
    const labelSpot=candidates.find(([ax,ay])=>
     ay>y+F*2.5&&ay<y+height-F*.5&&ax>x+l/2+4&&ax<x+width-l/2-4&&
     (abs(ax-X(player.x))>l/2+10||abs(ay-Y(player.z))>F*1.4)&&
     !anchors.some(([sx,sy,w])=>abs(ax-sx)<(w+l)/2+10&&abs(ay-sy)<F*1.52))
    if(!labelSpot&&!active)continue
    const [bx,by]=labelSpot||[xx,yy+1.64*F]
    rect(bx-l/2-4,by-F*.65,l+8,1.3*F,ink+'e0')
    text(title,bx,by,active?gold:paper,.97,'center',l)
    anchors.push([bx,by,l])
   }
   const px=X(player.x),py=Y(player.z)
   c.save();c.translate(px,py);c.rotate(-player.yaw)
   dot(0,0,8,ink,mint)
   path([[0,-13],[-4,4],[0,2],[4,4]],null,1,paper)
   c.restore()
  }
  rect(x,y,width,2*F,ink+'ce')
  const area=helm?'Pilot':p.area==='boat'?'Deck plan':ports[room]||'Channel'
  text('02   /   '+area.toUpperCase(),x+10,y+F,mint,.86,'left',width*.53)
  text(helm?(b.speed*1.9438).toFixed(1)+' KN':p.area==='boat'?'WREN':level?'FLOOR '+level:'QUAY',x+width-10,y+F,gold,.86,'right',width*.4)
  c.restore();rim(x,y,width,height)
 }
 function viewer(s,x,y,width,height){
  if(!scope){
   const maps=[exposure60(),exposure60(true),...['closed','clear','steam'].map(pane60)]
   scope=maps.map(m=>{const image=m?.image;m?.dispose();return image})
  }
  const lock=s.aligned&&s.offset===0
  const d=min(width/2048,(height-4*F)/896),a=2048*d,h=896*d
  const l=x+(width-a)/2,u=y+(height-h)/2
  const tint=lock?mint:gold,n=s.offset*104
  rect(l-7,u-2*F,a+14,h+4*F,'#0c1921','#ab8755')
  text('MERROW   /   11 MIN',l+5,u-F,tint,.88,'left',a*.56)
  text(lock?'LOCKED':'OFFSET  '+(s.offset>0?'+':'')+s.offset,l+a-5,u-F,tint,.88,'right',a*.36)
  c.save();c.translate(l,u);c.scale(d,d)
  clip(0,0,2048,896)
  c.drawImage(scope[0],0,0)
  for(let i=0;i<3;i++)c.drawImage(scope[!lock?2:i===s.index?3:4],354+i*502,266,336,350)
  c.globalCompositeOperation='lighter';c.globalAlpha=lock?.07:.76
  c.drawImage(scope[1],n,0);c.restore()
  // Fixed registration pin above, moving pin below. The scene behind
  // the blind is exposed only after locking, just as in the 3D viewer.
  for(let i=-4;i<=4;i++)rect(1022+i*104,829,4,24,pale)
  path([[1001,786],[1047,786],[1024,819]],null,1,gold)
  path([[1000+n,886],[1048+n,886],[1024+n,854]],null,1,tint)
  for(let i=0;i<3;i++){
   const m=522+i*502
   rect(m-173,694,346,68,ink)
   const f=clamp(12/d,45,62)
   c.font='bold '+f+'px ui-monospace,monospace'
   c.textAlign='center';c.fillStyle=paper;c.fillText(['LEFT','MIDDLE','RIGHT'][i],m,730,318)
  }
  c.restore()
  text(lock?'MATCHED PLATES':'1   LEFT       E   LOCK       2   RIGHT',l+a*.5,u+h+F,tint,.86,'center',a-12)
  rim(l,u,a,h)
 }
 function paint(w,q,dt,feet){
  if(!w?.p||!w.b)return
  const ratio=min(2,globalThis.devicePixelRatio||1)
  W=canvas.clientWidth||globalThis.innerWidth||800;H=canvas.clientHeight||globalThis.innerHeight||500
  const cw=Math.round(W*ratio),ch=Math.round(H*ratio)
  if(cw!==canvas.width||ch!==canvas.height){canvas.width=cw;canvas.height=ch}
  c.setTransform(ratio,0,0,ratio,0,0)
  F=clamp(min(W,H)*.019,11,18)
  if(!q.paused)t+=dt||0
  const log=w.return60
  const key=[log?.log?.length,log?.dial,log?.miss].join('/')
  if(old!==w||key!==revision){state=status60(w);old=w;revision=key}
  const s=state,opening=['return-title','windows-title'].includes(q.line52?.at)||ui?.classList.contains('intro')
  const head=ui?.querySelector('header')?.getBoundingClientRect().bottom||0
  const foot=ui?.querySelector('footer')?.getBoundingClientRect().top||H
  const x=W*.046,width=W-2*x
  const y=opening?.11*H:clamp(head+8,H*.125,H*.32)
  const edge=opening?.89*H:clamp(foot+min(F,10),H*.49,H*.83)
  const height=max(70,edge-y)
  const backdrop=c.createLinearGradient(0,0,W,H)
  backdrop.addColorStop(0,'#0a3144');backdrop.addColorStop(.62,'#081d2a');backdrop.addColorStop(1,'#020b16')
  rect(0,0,W,H,backdrop)
  ticks(0,0,W,H,max(24,F*2.4))
  if(!opening&&w.inReturn60&&s?.row?.shot==='scope'){
   viewer(s,x+3,y,width-6,height)
   return
  }
  if(extension?.({w,q,opening,c,x,y,width,height,F,t,rect,text,path,dot,pulse,clip,ticks,rim,hull,reach,approach}))return
  const goals=(s?.targets||[]).map(id=>id==='back'?'iris':id)
  const to=docks60[goals[0]]
  const cross=to&&w.b.dock!==to
  const local=q.walk?.id?[q.walk.id]:cross?['helm']:goals
  const next=opening?'WEST PIER   /   RETURNS':w.talk?(w.inReturn60?s?.row?.speaker:null)||'WREN   /   LOG':q.walk?.id?'Walking to '+label(q.walk.id):
   w.b.auto?'Pilot  /  '+ports[w.b.auto]:cross?'G    Cross to '+ports[to]:
   goals.length?goals.map((id,i)=>(i?'J':'G')+'    '+locations60[id]).join('     /     '):
   s?.done?'K    Field notes':'G    Follow the current lead'
  const gap=max(7,F*.79),stack=width<height*1.31
  const h=height-(height>130?F*2.57:0)
  const d=stack?min(h*.36,width*.4):width*.39
  reach(w,x,y,stack?width:d,stack?d:h,w.b.auto||to||w.to)
  approach(w,q,stack?x:x+d+gap,stack?y+d+gap:y,stack?width:width-d-gap,stack?h-d-gap:h,local)
  if(height>130){
   text(next,x+2,y+h+1.22*F,gold,1.02,'left',width*.71)
   const sky=['RAIN','FOG','SNOW','GALE','CLEAR'][w.weather]||'NIGHT'
   text(width>565?'WREN   /   '+sky:sky,x+width-2,y+h+1.22*F,pale,.87,'right',width*.25)
  }
 }
 return paint
}
