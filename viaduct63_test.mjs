import {pose63,local63,carry63,lens63,advanceClock63,schedule63,road63,place63} from './viaduct63.mjs'

let samples=0,checks=0,tower=Infinity,slab=Infinity,hull=Infinity,rail=Infinity,drift=0,top=0
const check=(value,label)=>{checks++;if(!value)throw Error(label)}
const near=(a,b,e=1e-9)=>check(Math.abs(a-b)<e,a+' vs '+b)
const mustFail=fn=>{let failed=false;try{fn()}catch{failed=true}check(failed,'Input accepted')}
for(const f of [()=>road63('bogus',15),()=>road63('train',191),()=>pose63('steps',NaN),
 ()=>advanceClock63(1,-1),()=>advanceClock63(Infinity,0)])mustFail(f)
const {lift,turn,straight,drive,open,stop}=schedule63
near(advanceClock63(2,1e6),open)
near(advanceClock63(10,5,12),12)
near(advanceClock63(12,5,10),12)
for(const route of ['steps','train']){
 const end=route==='steps'?-14:18
 const home=pose63(route,0),last=pose63(route,open)
 check(home.atHome&&last.landed&&home.canBoard&&last.canBoard,'Connections')
 near(last.z,end);near(last.x,-210);near(last.y,13.6);near(last.yaw,Math.PI)
 const ramp=carry63(last,-15.19,2.1,12)
 near(ramp.x,-214.81);near(ramp.z,end-3);near(ramp.y,13.6)
 for(const t of [25,42,61,76])near(pose63(route,t).speed,0)
 let prev=home,ground=0
 for(let i=0;i<=Math.round(open*100);i++){
  const t=i/100,p=pose63(route,t)
  samples++
  top=Math.max(top,p.speed)
  check(p.ramp>=0&&p.ramp<=1&&p.doors>=0&&p.doors<=1,'Range')
  if(t>0&&t<open)check(!p.canBoard,'Open while moving')
  if(p.doors>0)near(p.ramp,1)
  if(t>=lift&&t<=stop){near(p.doors,0);near(p.ramp,0)}
  if(t<=turn)near(p.yaw,0)
  if(t>=straight&&t<=drive)near(p.yaw,Math.PI)
  if(t>=drive){
   near(p.turntable.x,-20);near(p.turntable.z,6);near(p.turntable.y,13.6)
   ground+=Math.hypot(p.x-prev.x,p.z-prev.z)
   near(ground,-p.wheel*.52,.0001)
   check(Math.abs(p.wheel-prev.wheel)<.27,'Wheel slip')
  }
  check(p.speed>=0&&p.speed<13&&Math.abs(p.speed-prev.speed)<.022,'Road acceleration')
  const group={position:{set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{}}
  place63(group,p)
  const head=[-24.08,3.83,8.945,-24.74,3.514,9.964,38]
  const [x,y,z,tx,ty,tz,fov]=lens63(p,head)
  const a=local63(p,x,y,z),b=local63(p,tx,ty,tz)
  const c=Math.cos(group.rotation.y),s=Math.sin(group.rotation.y)
  near(group.position.x+c*head[0]+s*head[2],x)
  near(group.position.z-s*head[0]+c*head[2],z)
  near(fov,38)
  drift=Math.max(drift,Math.hypot(a.x-head[0],a.y-head[1],a.z-head[2]),Math.hypot(b.x-head[3],b.y-head[4],b.z-head[5]))
  for(const u of [-6.65,6.65])for(const v of [-1.93,1.93]){
   const corner=carry63(p,u-20,2.02,v+9)
   if(t<drive){
    if(corner.y+3.48>12.95)check(corner.x> -27.22,'Slab above turning cabin')
   }else{
    if(corner.x< -32&&corner.x> -50){
     tower=Math.min(tower,10.5-Math.abs(corner.z))
     slab=Math.min(slab,p.y-.68-11.645)
     hull=Math.min(hull,corner.y-11.645)
    }
    if(corner.x< -27.22){
     const centre=road63(route,Math.min(190,-20-corner.x))
     rail=Math.min(rail,(corner.x< -55?2.85:2.60)-Math.abs(corner.z-centre.z))
    }
   }
  }
  prev=p
 }
}
check(slab>1.27&&hull>1.87&&tower>2.56&&rail>.51&&drift<1e-10,'Envelope or lens')
console.log(JSON.stringify({samples,checks,slab,hull,tower,rail,drift,top}))
