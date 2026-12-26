import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Both dials record the instant the paper was punched. Only the carbon
// carriage moves. Convert the Friday punch to minutes since midnight,
// keeping negative minutes for Thursday instead of wrapping the weekday.
const two=n=>String(n).padStart(2,'0')
export function relayRead54(offset){
 const minutes=52+offset
 const value=(minutes+1440)%1440
 return (minutes<0?'THU ':'FRI ')+two(Math.floor(value/60))+':'+two(value%60)
}
export const relayView54=[.072,.085,1.74,0,-.071,.106,51]
const pi=Math.PI,tau=2*pi
const signed=n=>n>0?'+'+n:n<0?'−'+(-n):'0'
const shell=0x12383e,rubber=0x111e25,gold=0xe1af71,dull=0x965536,steel=0x87aeaf,scarlet=0xeb5428
const dials=[
 {x:-.316,y:.258,label:'SOUTH PORT',time:'23:52',day:'THU',hours:23},
 {x: .316,y:.258,label:'LOWMERE',time:'00:52',day:'FRI',hours:0}
]
const stepX=.061
function lettering(ctx,text,size,x,y,color,width=2,font='monospace',weight=700){
 // Use integer-sized canvas lettering on engines that impose a
 // minimum font size before the context transform.
 const scale=size<1?1000:1
 ctx.save()
 ctx.scale(1/scale,1/scale)
 ctx.fillStyle=color
 ctx.font=weight+' '+(size*scale)+'px '+font
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(text,x*scale,y*scale,width*scale)
 ctx.restore()
}
function enamel(ctx){
 // The luminous markings and worn enamel share an atlas. Work in
 // metres with canvas Y pointing downwards. The clock hands cast an
 // offset impression on the paper underneath.
 ctx.scale(1500,1500);ctx.translate(.632,.53)
 const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x-w/2,y-h/2,w,h)}
 const disc=(color,x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=color;ctx.fill()}
 const title=(...a)=>lettering(ctx,...a)
 const field=ctx.createLinearGradient(-.62,-.5,.25,.59)
 field.addColorStop(0,'#296269');field.addColorStop(.37,'#19484d');field.addColorStop(1,'#10282d')
 rect(field,0,0,1.27,1.07)
 let seed=13597
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<22000;j++){
  const x=(rand()-.5)*1.264,y=(rand()-.5)*1.06
  rect(j%4?'#030e111f':'#dad29917',x,y,.0006+.002*rand(),.0005+.002*rand())
 }
 const cream='#ffdba0',ink='#18252b',amber='#feb364',jade='#92c8bf'
 for(const d of dials){
  const {x,y}=d
  disc('#091818',x,-y+.011,.228)
  const paper=ctx.createRadialGradient(x,-y,.067,x,-y,.205)
  paper.addColorStop(0,'#ffebc6');paper.addColorStop(.75,'#f9d4a2');paper.addColorStop(1,'#b7885e')
  disc(paper,x,-y,.21)
  for(let i=0;i<60;i++){
   const a=tau*i/60,s=Math.sin(a),c=Math.cos(a),big=i%5===0
   ctx.save();ctx.translate(x,-y);ctx.rotate(a)
   rect(ink,0,big?-.169:-.175,big?.008:.003,big?.032:.016)
   ctx.restore()
   if(big)title(i?String(i/5):'12',.042,x+s*.127,-y-c*.127+.002,ink,.068,'Arial,sans-serif')
  }
  title(d.label,.046,x,.002,jade,.502,'Arial,sans-serif')
  rect('#0c1b1f',x,.063,.493,.076)
  title(d.time+'  '+d.day,.065,x,.065,cream,.444)
  // Tiny faded registration stamp, low enough for the hour hand.
  title('LARK',.017,x,-y+.058,'#81594b')
  title('04',.013,x,-y+.076,'#976549')
 }
 for(const s of [-1,1]){
  rect('#ad7f50',s*.371,-.497,.37,.002)
  rect('#528083',s*.593,.31,.002,.356)
 }
 title('LARK   /   04',.029,0,-.493,cream)
 title('−120',.024,-.511,.175,jade)
 title('+120',.024,.511,.175,jade)
 title('MIN',.021,-.511,.205,amber)
 title('MIN',.021,.511,.205,amber)
 for(let i=-8;i<=8;i++){
  const x=i*stepX
  const accent=i%4===0
  rect(accent?cream:jade,x,accent?.30:.308,accent?.004:.002,accent?.045:.029)
  if(i%2===0)title(signed(i*15),.025,x,.418,accent?cream:jade,.097)
 }
 title('CARBON',.028,-.375,.48,jade)
 title('ADJUSTMENT',.028,.375,.48,jade)
 for(let i=0;i<160;i++){
  const x=rand()*1.23-.615,y=(i%2?1:-1)*(.525-rand()**3*.046)
  rect('#e2aa6d66',x,y,rand()*.02,.001)
 }
}

export function makeRelay54(){
 const root=new T.Group(),keep=new Set(),own=item=>(keep.add(item),item)
 root.name='Lark Baths / carbon register'
 root.userData.references=dials.map(d=>[d.label,d.time,d.day].join(' '))
 const slider=new T.Group()
 slider.name='Brass carriage';root.add(slider)
 const blank=own(new T.BoxGeometry())
 const round=own(new RoundedBoxGeometry(1,1,1,1,.085))
 const stud=own(new T.CylinderGeometry(.5,.5,1,16))
 const collar=own(new T.TorusGeometry(1,.042,8,80))
 const brass=own(new T.MeshStandardMaterial({roughness:.335,metalness:.415}))
 const light=own(new T.MeshBasicMaterial({toneMapped:false}))
 const tmp=new T.Object3D(),batches=new Map(),color=new T.Color()
 function part(g,c,x,y,z,w,h,d,angle=0,parent=root,mat=brass){
  const key=[g.id,parent.id,mat.id].join('/')
  if(!batches.has(key))batches.set(key,{g,mat,parent,pieces:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(g===stud?pi/2:0,0,angle)
  tmp.scale.set(w,h,d);tmp.updateMatrix()
  batches.get(key).pieces.push([tmp.matrix.clone(),c])
 }
 const slab=(...args)=>part(blank,...args)
 const plate=(...args)=>part(round,...args)
 function pin(c,x,y,z,r,d,p=root,mat=brass){part(stud,c,x,y,z,r*2,d,r*2,0,p,mat)}
 function bolt(x,y,z,a){
  pin(rubber,x,y,z,.014,.007)
  pin(steel,x,y,z+.004,.011,.006)
  slab(rubber,x,y,z+.007,.017,.003,.001,a)
 }
 function face(name,w,h,z,y,W,H){
  const el=globalThis.document?.createElement?.('canvas')
  let map=null,ctx=null
  if(el){
   el.width=W;el.height=H;ctx=el.getContext('2d')
   if(ctx){
    map=own(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   }
  }
  const mat=own(new T.MeshBasicMaterial({map,color:map?0xffffff:shell,toneMapped:false}))
  const plane=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat)
  plane.name=name;plane.position.set(0,y,z);root.add(plane)
  return {map,ctx,plane}
 }
 plate(rubber,0,0,.032,1.36,1.15,.064)
 slab(dull,0,0,.05,1.348,1.135,.061)
 slab(shell,0,0,.057,1.332,1.124,.069)
 const field=face('Clock cards',1.264,1.06,.093,0,1896,1590)
 if(field.ctx)enamel(field.ctx)
 for(const s of [-1,1]){
  slab(gold,0,s*.537,.096,1.263,.006,.006)
  slab(dull,s*.638,0,.094,.008,1.061,.008)
  for(let i=-2;i<=2;i++)bolt(s*.651,.255*i,.095,.88*s+i*.67)
  for(let i=0;i<5;i++){
   const y=.194+.027*i
   slab(rubber,s*.584,y,.098,.066,.012,.011)
   slab(steel,s*.584,y+.005,.104,.069,.003,.005)
  }
  bolt(s*.584,.061,.097,.782)
  bolt(s*.584,.455,.097,-.313)
  bolt(s*.571,-.48,.097,1.77)
 }
 for(const {x,y,hours} of dials){
  for(const [r,z,c] of [[.209,.101,rubber],[.204,.115,dull],[.201,.126,gold],[.19,.113,rubber]])
   part(collar,c,x,y,z,r,r,r)
  // Shadow, enamel and inlaid silver. The hour position includes
  // the fractional hour at 52 minutes past.
  for(const [a,len,w,z,c] of [[tau*(hours+52/60)/12,.105,.016,.105,rubber],[tau*52/60,.158,.011,.113,rubber]]){
   const sn=Math.sin(a),cs=Math.cos(a),X=v=>x+sn*v,Y=v=>y+cs*v
   slab(0xa07d61,X(len*.43)+.003,Y(len*.43)-.006,.095,w,len*1.14,.002,-a)
   slab(c,X(len*.43),Y(len*.43),z,w,len*1.14,.006,-a,root,light)
   slab(gold,X(len*.56),Y(len*.56),z+.004,w*.32,len*.52,.003,-a)
  }
  pin(dull,x,y,.12,.017,.01)
  pin(scarlet,x,y,.127,.011,.008,root,light)
  pin(gold,x,y,.132,.005,.004)
  for(const s of [-1,1])bolt(x+s*.268,-.064,.098,1.15*s)
 }
 // Relay column, status jewels and enamel cable guide.
 for(let i=-1;i<=1;i++){
  const y=.258+.076*i
  pin(rubber,0,y,.109,.033,.03)
  pin(dull,0,y,.124,.028,.017)
  pin(0x38251b,0,y,.133,.021,.008)
 }
 plate(rubber,0,-.19,.097,.84,.151,.031)
 plate(dull,0,-.19,.113,.817,.13,.015)
 // The readout and its paper slip share one texture. As the roll
 // advances, clip the paper at the mouth of the printer so a line
 // cannot be seen through the casing from an oblique viewpoint.
 const readout=face('Carbon time',.798,.115,.123,-.19,1200,500)
 const screen=readout.plane.geometry.attributes.uv
 for(let i=0;i<4;i++)screen.setY(i,1-(1-screen.getY(i))*173/500)
 slab(rubber,0,-.46,.105,.49,.031,.023)
 slab(steel,0,-.447,.119,.494,.009,.016)
 for(const s of [-1,1]){
  plate(dull,s*.231,-.468,.11,.03,.049,.028)
  bolt(s*.231,-.468,.124,s*.6)
 }
 const punch=new T.Group()
 punch.name='Registration pin'
 punch.position.set(.179,-.49,0)
 root.add(punch)
 pin(dull,0,0,0,.016,.031,punch)
 pin(gold,0,0,.015,.02,.012,punch)
 pin(scarlet,0,0,.022,.012,.007,punch,light)
 const strip=own(new T.PlaneGeometry(.411,1,1,8))
 const paper=new T.Mesh(strip,readout.plane.material)
 paper.name='Carbon slip'
 root.add(paper)
 let feed=-1
 function advanceRoll(amount){
  if(amount===feed)return
  feed=amount
  const {position,uv}=strip.attributes
  for(let i=0;i<position.count;i++){
   const v=(i>>1)/8,length=(.047+.046*amount)*v
   position.setY(i,-.459-length)
   position.setZ(i,.115+length*(.06+length*3.2))
   uv.setY(i,(1-v)*(.047+.046*amount)/.093*268/500)
  }
  position.needsUpdate=uv.needsUpdate=true
  strip.computeBoundingSphere()
  strip.computeBoundingBox()
 }
 advanceRoll(0)
 slab(rubber,0,-.348,.101,1.14,.062,.015)
 for(const i of [-1,1]){
  slab(dull,0,-.348+i*.027,.114,1.135,.008,.014)
  slab(gold,0,-.348+i*.027,.122,1.135,.002,.003)
  plate(dull,i*.546,-.348,.126,.057,.079,.074)
  bolt(i*.546,-.348,.164,.56*i)
 }
 slab(steel,0,-.348,.123,1.037,.017,.026)
 slab(gold,0,-.343,.137,1.037,.003,.002)
 // The carriage slides over the tooth tops. A fixed red index marks
 // the selected notch even between two engraved numbers.
 for(let i=-32;i<=32;i++)slab(steel,i*stepX*.25,-.363,.114,.006,.013,.009)
 plate(gold,0,-.348,.143,.079,.077,.057,0,slider)
 slab(0x783826,0,-.347,.173,.069,.060,.01,0,slider)
 for(let i=-4;i<=4;i++)slab(gold,i*.007,-.347,.182,.003,.048,.009,0,slider)
 slab(scarlet,0,-.331,.188,.007,.089,.004,0,slider,light)
 for(const {g,mat,parent,pieces} of batches.values()){
  const batch=own(new T.InstancedMesh(g,mat,pieces.length))
  batch.name=parent===slider?'Selector teeth':'Machined fittings'
  for(const [i,[m,c]] of pieces.entries()){
   batch.setMatrixAt(i,m);batch.setColorAt(i,color.set(c))
  }
  parent.add(batch)
 }
 batches.clear()
 const lamps=own(new T.InstancedMesh(stud,light,3))
 lamps.name='Compare lamps'
 for(let i=0;i<3;i++){
  tmp.position.set(0,.334-.076*i,.14)
  tmp.rotation.set(pi/2,0,0);tmp.scale.set(.034,.009,.034)
  tmp.updateMatrix();lamps.setMatrixAt(i,tmp.matrix)
 }
 root.add(lamps)
 let previous='',lastX=0,startX=0,began=0,printing=false,printed=0
 function step(t,w,q){
  const {offset=0,matched=false,errors=0,outcome=''}=w?.pool54||{}
  const engaged=matched&&outcome!=='quiet'
  const targetX=offset/15*stepX
  if(targetX!==lastX){
   // A restored save should start at the recorded notch.
   startX=previous?slider.position.x:targetX
   lastX=targetX;began=t
  }
  const u=T.MathUtils.smoothstep(t-began,0,.13)
  slider.position.x=T.MathUtils.lerp(startX,lastX,u)
  if(printing!==engaged){printing=engaged;printed=previous?t:t-1}
  advanceRoll(engaged?T.MathUtils.smoothstep(t-printed,.075,.47):0)
  punch.visible=engaged
  punch.position.z=.164-.033*T.MathUtils.smoothstep(t-printed,.35,.47)
  const key=offset+'/'+matched+'/'+errors+'/'+outcome
  if(key===previous)return
  previous=key
  const value=relayRead54(offset)
  const failed=!matched&&errors>0
  const stamp=engaged?'ANSWER STATION':matched?'TICKETS SEPARATED':''
  const text=signed(offset)+' MIN   /   '+value
  root.userData.stamp=stamp
  root.userData.carbon=text
  root.userData.matched=!!matched
  for(const [i,c] of [engaged?0x66f8c3:0x173b30,engaged?0x563618:0xffbf64,failed?0xfb532f:0x542a1b].entries())
   lamps.setColorAt(i,color.set(c))
  lamps.instanceColor.needsUpdate=true
  const ctx=readout.ctx
  if(!ctx)return
  ctx.fillStyle=engaged?'#092923':'#111b1e';ctx.fillRect(0,0,1200,173)
  const glow=engaged?'#78ffcb':'#ffcb75'
  ctx.shadowColor=glow;ctx.shadowBlur=11
  if(stamp)lettering(ctx,stamp,56,600,40,glow,1145)
  lettering(ctx,text,stamp?82:95,600,stamp?116:85,glow,1145)
  ctx.shadowBlur=0
  for(let j=0;j<173;j+=6){
   ctx.fillStyle='#081d202a';ctx.fillRect(0,j,1200,1)
  }
  ctx.fillStyle='#e8d4ac';ctx.fillRect(0,223,1200,277)
  for(let j=0;j<8;j++){
   ctx.fillStyle='#343431'
   for(const x of [17,1156])ctx.fillRect(x,236+34*j,25,18)
  }
  lettering(ctx,'LOWMERE   00:52 FRI',84,600,437,'#373334',1040)
  if(engaged)lettering(ctx,'SOUTH PORT   23:52 THU',78,577,325,'#006252',946)
  readout.map.needsUpdate=true
 }
 function dispose(){
  root.removeFromParent()
  for(const asset of keep)asset.dispose()
  keep.clear()
 }
 return {root,view:relayView54,step,dispose}
}
