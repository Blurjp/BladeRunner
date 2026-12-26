// Nightjar's transfer plot. The large plot uses the ferry's own deck
// frame. A separate range inset can keep the aircraft in sight before
// it has closed to the last few metres. All marks read the live walk.
import {chart60} from './chart60.js'
import {status61,locations61} from './windows61.mjs'
import {airPose61,stops61,secured61,approachTime61} from './bridge61.mjs'
import {rendezvous61} from './tide53.mjs'
import {seats51} from './ferry51.js'

const {sin,cos,PI,min,max,hypot}=Math
const gold='#ffc079',cream='#fff0cd',mint='#82f1db',fine='#76adaf',ink='#061722',red='#ff8258'
const labels={...locations61,board:'Starboard gate',helm:'Helm'}
const local=(b,a)=>{
 const s=sin(b.heading),c=cos(b.heading),x=a.x-b.x,z=a.z-b.z
 return {x:c*x-s*z,z:c*z+s*x,yaw:a.heading-b.heading}
}
const clamp=x=>min(1,max(0,x))
export function chart61(canvas){
 let previous,s,n
 return chart60(canvas,tools=>{
  const {w,q,opening,rect,text,reach,approach,x,y,width:W,height:H,F}=tools
  const title=opening&&q.line52?.at==='windows-title',link=w.link61
  if(!title&&(!w.return60||w.inReturn60||w.talk&&!w.inWindows61))return false
  if(previous!==w||s?.started!==!!w.windows61||n!==w.windows61?.log?.length){
   previous=w;n=w.windows61?.log?.length;s=status61(w)
  }
  if(!title&&(!s||s.done&&!link))return false
  const line=w.inWindows61?s?.row:null
  const goals=(s?.targets||[]).map(k=>k==='back'?'iris':k)
  const underway=!!link,airborne=link?.t>0
  const locked=secured61(w)
  const visiting=goals[0]==='iris'
  const localGoal=q.walk?[q.walk.id]:locked?goals:visiting?['iris']:[underway?'board':'helm']
  const guidance=title?'WREN   /   NIGHTJAR  07':line?.speaker||(
   link?.out?'Stand clear of the ramp':q.walk?'Walking to '+(labels[q.walk.id]||'the next lead'):
   w.seated&&underway?'E   Stand up':w.seated&&!visiting?'G   Meet Nightjar':
   !underway&&!visiting?'G   Helm':underway&&!locked?'G   Starboard gate':
   goals.map((k,i)=>(i?'J':'G')+'   '+labels[k]).join('     /     '))
  const h=H-(H>140?2.5*F:0),gap=.84*F
  if(!airborne&&!title){
   const stack=W<h*1.31,d=stack?min(h*.36,W*.4):W*.39
   reach(w,x,y,stack?W:d,stack?d:h,underway?null:w.to,underway?rendezvous61:null)
   approach(w,q,stack?x:x+d+gap,stack?y+d+gap:y,stack?W:W-d-gap,stack?h-d-gap:h,localGoal)
  }else{
   const a=airPose61(w.b,title?approachTime61:link.t),p=local(w.b,a)
   const side=W>h*1.61&&W>610
   const pane=side?min(h*.87,W*.332):0
   const start=title&&W>680?W*.42:side?pane+gap:0
   if(side&&!title)range(tools,p,a,s,pane,h,line)
   detail(tools,p,a,x+start,W-start,h,title,locked,localGoal,s,line,side)
  }
  if(H>140){
   const suffix=title?'NJ   /   07':link?.out?'OUTBOUND':locked?'SECURED':underway?
    airborne?Math.ceil(approachTime61-link.t)+' s':Math.round(Math.abs(w.b.x-rendezvous61.x))+' m':'WREN'
   text(guidance,x+2,y+h+1.23*F,gold,1,'left',W*.74)
   text(suffix,x+W-2,y+h+1.23*F,mint,.9,'right',W*.22)
  }
  return true
 })
}
function range({x,y,w,t,c,F,clip,rect,rim,dot,path,text,pulse},p,a,s,width,height,line){
 clip(x,y,width,height)
 rect(x,y,width,height,ink)
 const X=x+width*.5,Y=y+height*.45,R=min(width*.41,height*.33)
 const d=hypot(p.x,p.z),zoom=R/(d>25?70:25)
 for(let i=1;i<=4;i++)dot(X,Y,R*i/4,null,i===4?fine:'#194350')
 for(let i=0;i<48;i++){
  const a=PI*i/24
  path([[X+R*cos(a),Y+R*sin(a)],[X+(R-(i%4?2:6))*cos(a),Y+(R-(i%4?2:6))*sin(a)]],fine)
 }
 for(const k of [-1,1])path([[X+k*R,Y],[X,Y],[X,Y+k*R]],'#44778488')
 const angle=t*1.27
 for(let i=0;i<8;i++){
  const u=angle-.047*i
  path([[X,Y],[X+R*cos(u),Y+R*sin(u)]],i?'#82f1db20':mint)
 }
 dot(X,Y,3.5,cream)
 pulse(X+p.z*zoom,Y-p.x*zoom,gold,3)
 text('RELATIVE   /   NJ  07',x+10,y+F*1.18,mint,.86,'left',width-20)
 text((d>25?'70':'25')+' m',X,Y+R+.98*F,fine,.76,'center')
 if(line?.shot==='pendant')indicator({c,F,text,dot,rect},X,y+height-F*1.67,width,s)
 else{
  const msg=d.toFixed(1)+' m     /     '+a.y.toFixed(1)+' m'
  text(msg,X,y+height-F*2.03,gold,1,'center',width-16)
  text('RANGE         HEIGHT',X,y+height-F*.82,fine,.78,'center',width-14)
 }
 c.restore();rim(x,y,width,height)
}
function indicator({c,F,text,dot,rect},x,y,width,s){
 rect(x-width*.49,y-1.72*F,width*.98,F*3.29,ink)
 for(let k=0;k<3;k++){
  const hit=k<s.catches
  if(hit){c.shadowColor=gold;c.shadowBlur=8}
  dot(x+(k-1)*1.74*F,y-F*.54,F*.4,hit?gold:'#163b4c',hit?cream:fine)
  c.shadowBlur=0
 }
 text('BELL   /   '+s.catches+' OF 3',x,y+.73*F,cream,.83,'center',width*.86)
}
function detail(tools,ship,a,x,W,H,title,locked,goals,s,line,side){
 const {c,w,q,y,F,t,clip,rim,text,dot,path,rect,ticks,pulse,hull}=tools
 const wide=W>H*1.13,turn=wide?-PI/2:0
 const upper=y+F*2,board=!!line&&line.shot==='pendant'&&!side
 const room=H-(board?F*5.4:F*2)
 const z0=wide?5.7:5.35
 const zoom=max(1,min(W/(wide?18:17),room/(wide?16.1:17.9)))
 const X=x+W*.5,Z=upper+room*.5
 const pt=(u,v)=>wide?[X+zoom*(v-z0),Z-zoom*(u+1.11)]:[X+zoom*(u+1.11),Z+zoom*(v-z0)]
 const station=(u,v)=>[ship.x+u*cos(ship.yaw)+v*sin(ship.yaw),ship.z-u*sin(ship.yaw)+v*cos(ship.yaw)]
 const air=(u,v)=>pt(...station(u,v))
 clip(x,y,W,H)
 rect(x,y,W,H,'#102e3d')
 const unit=max(18,zoom)
 ticks(x,y,W,H,unit)
 const [bx,by]=pt(0,0)
 hull(bx,by,-turn,11.4*zoom)
 const boardColor=locked||title?mint:red
 const open=title?1:a.hatch
 const phase=title?1:clamp((w.link61.t-13.12)/1.23)
 if(phase>0){
  const start=pt(-2.8,1.59),stop=pt(-2.8,1.59+1.81*phase)
  path([start,stop],gold,zoom*1.32)
  path([start,stop],ink,zoom*1.19)
  path([start,stop],boardColor,1.4)
 }
 if(open){
  const start=air(-1.58,0),stop=air(-1.58-2.97*clamp(open/.245),0)
  path([start,stop],gold,2.02*zoom)
  path([start,stop],'#3e4c4c',1.82*zoom)
 }
 // Local rotor positions and hatch axes match the hull meshes.
 const [ax,az]=pt(ship.x,ship.z)
 c.save();c.translate(ax,az);c.rotate(turn-ship.yaw)
 const z=zoom
 for(const k of [-1,1])for(const j of [-1,1]){
  const u=k*3.648*z,v=j*2.64*z
  path([[k*z,v],[u,v]],fine,1.12*z)
  dot(u,v,1.44*z,ink,fine);dot(u,v,1.14*z,null,'#3e7f88')
  for(let i=0;i<8;i++){
   const b=i*PI/4+t*k*j*2.16
   path([[u,v],[u+z*cos(b),v+z*sin(b)]],'#38717a',1.4)
  }
  dot(u,v,.23*z,mint)
 }
 const shape=[[-1.68,3.72],[-1.68,-3.15],[-1.28,-4.29],[-.76,-5.32],[.76,-5.32],
  [1.28,-4.29],[1.68,-3.15],[1.68,3.72],[1.18,4.67],[-1.18,4.67]]
 path(shape.map(([u,v])=>[u*z,v*z]),cream,1.42,'#1e5162')
 rect(-z*1.15,-4.18*z,2.3*z,1.16*z,ink,mint)
 rect(-.4*z,-2.78*z,.8*z,.84*z,ink,gold)
 for(const i of [-1,0,1])rect((i*.895-.367)*z,2.42*z,.734*z,.73*z,ink,i?gold:fine)
 rect(-1.78*z,-1.09*z,.23*z,2.18*z,boardColor)
 c.restore()
 const p=w.p
 if(!title&&q.walk?.path?.length){
  c.setLineDash([5,4]);c.lineDashOffset=-t*5
  path([pt(p.x,p.z),...q.walk.path.map(o=>pt(o.x,o.z))],gold,2.25)
  c.setLineDash([]);c.lineDashOffset=0
 }
 function mark(id,at,anchor,caption){
  const active=goals.includes(id),color=active?gold:mint
  const [px,py]=at
  if(px<x||py<upper||px>x+W||py>upper+room)return
  const length=min(W*.24,caption.length*.608*F+9)
  const tx=min(x+W-3-length/2,max(x+length/2+3,anchor[0]))
  const ty=min(upper+room-.82*F,max(upper+.82*F,anchor[1]))
  path([at,[tx,ty]],active?gold:'#a0c3c999')
  if(active)pulse(px,py,gold,3)
  else dot(px,py,3,ink,mint)
  rect(tx-length/2,ty-.73*F,length,1.46*F,ink)
  text(caption,tx,ty,color,.93,'center',length-6)
 }
 const seated=locked||title
 mark('iris',pt(seats51.iris.x,seats51.iris.z),pt(-1.1,-2.62),'Iris')
 mark('helm',pt(seats51.helm.x,seats51.helm.z),pt(2.86,-2.62),'Helm')
 if(!seated&&!w.link61?.out)mark('board',pt(-2.8,1.28),pt(-4.56,2.82),'Gate')
 if(seated){
  const stationMark=id=>pt(stops61[id].x,stops61[id].z)
  mark('chair',stationMark('chair'),pt(2.77,8.24),'Release')
  mark('gate',stationMark('gate'),pt(-1.14,3.12),'Hatch')
  const two=goals.length===2&&!title
  for(const [id,i] of [['graham',-1],['vivian',1]]){
   dot(...air(.895*i,2.77),max(2,.205*z),cream)
   const control=two?(goals.indexOf(id)===0?'G  ':'J  '):''
   mark(id,stationMark(id),pt(-7.42,7.95+i*2.53),control+(i<0?'Graham':'Vivian'))
  }
 }
 if(!title){
  const [u,v]=pt(p.x,p.z)
  c.save();c.translate(u,v);c.rotate(turn-p.yaw)
  dot(0,0,7,ink,mint);path([[0,-11],[-4,4],[0,2],[4,4]],null,1,cream);c.restore()
 }
 rect(x,y,W,2*F,ink)
 text('WREN    /    NIGHTJAR  07',x+9,y+F,mint,.87,'left',W*.53)
 const tag=title?'PORT AIR SERVICE':locked?p.z>6.37?'CABIN':p.z>1.59?'GANGWAY':'WREN':
  (w.link61?.out?'OUT   ':'IN   ')+Math.round(hypot(ship.x,ship.z))+' m'
 text(tag,x+W-9,y+F,boardColor,.86,'right',W*.38)
 if(board)indicator(tools,x+W*.5,y+H-1.67*F,W,s)
 c.restore();rim(x,y,W,H)
}
