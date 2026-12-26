// Use the existing street graph only on the public pavement. Inside a tower a
// short visibility graph goes around the furniture to the hall or lift.
const lobbyStart44=spots39.length
for(let i=36;i<140;i++){
 const l=apron43(i)
 spots39.push([address44(i,0),l.x,l.z,Math.PI])
}
const marketSpot44=spots39.push(['Lantern Market',0,520,Math.PI])-1
const bridgeSpot44=spots39.push(['North Span',0,595,Math.PI])-1
function beginLift44(d,p,q,i,to){
 const from=floor44(d)
 if(from===to)return
 const pos=apron43(i)
 p.x=pos.x;p.z=pos.z;p.first=false
 d.elevator={id:i,s:0,up:to>from,from,to}
 q.target=q.near=-1;q.route=q.ground43=q.way42=null;q.waitFor=-1
 keys={};bell39(q,'bell')
}
function travelLift44(d,p,q,dt){
 const l=d.elevator
 l.s=Math.min(1,l.s+dt/(1.75+Math.abs(floorY44(l.id,l.from)-floorY44(l.id,l.to))*.071))
 if(l.s>=1){
  d.level=l.to===3?l.id:-1
  d.deck44=l.to===1||l.to===2?[l.id,l.to]:null
  d.elevator=null;keys={};bell39(q,'switch')
 }
}
const directions44=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']
function cancel44(q){
 q.auto44=q.ground43=q.route=q.way42=null;q.target=-1
}
function hallPath44(p,i,f,dest){
 const [x,z]=surfaces43[i],start=[p.x,p.z]
 function pass(a,b){
  const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.044)
  for(let j=1;j<=n;j++)if(!insideLoft44(i,f,a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n))return false
  return true
 }
 if(pass(start,dest))return [dest]
 const list=[start],seen=new Set(),links=[-1]
 for(let k=0;k<list.length;k++){
  const a=list[k]
  if(pass(a,dest)){
   const route=[dest]
   for(let j=k;j>0;j=links[j])route.unshift(list[j])
   return route
  }
  for(let u=-3.75;u<=3.75;u+=.75)for(let v=-6.25;v<=4.35;v+=.65){
   const code=Math.round(u*100)*10000+Math.round(v*100),t=[x+u,z+v]
   if(!seen.has(code)&&insideLoft44(i,f,...t)&&pass(a,t)){
    seen.add(code);list.push(t);links.push(k)
   }
  }
 }
 return null
}
function leg44(q,p,i,f,end,face){
 const list=f===3?localWay43(p,end,district43):hallPath44(p,i,f,end)
 if(!list?.length){cancel44(q);return}
 q.ground43={list,run44:true,lift:i,face}
}
function steer44(d,p,q,dt){
 const g=q.ground43
 if(directions44.some(k=>keys[k])){cancel44(q);return keys}
 const [x,z]=g.list[0],l=Math.hypot(p.x-x,p.z-z)
 const heading=l>.023?Math.atan2(p.x-x,p.z-z):g.list.length===1?g.face:p.yaw
 const diff=turn17(heading-p.yaw)
 p.yaw=turn17(p.yaw+clamp(diff,-6.5*dt,6.5*dt));p.pitch*=Math.exp(-9*dt)
 if(l<=.023){
  if(Math.abs(diff)<.055&&!(g.list.shift(),g.list.length))q.ground43=null
  return {}
 }
 return {w:Math.abs(diff)<.027,limit:l}
}
function travel44(d,p,q){
 const job=q.auto44
 if(!job||d.elevator)return
 if(directions44.some(k=>keys[k])){cancel44(q);return}
 if(q.ground43||q.target>=0||q.way42)return
 const {id,f,place}=job,h=floor44(d)
 const at=atDoor44(d,p),here=d.level>=0?d.level:d.deck44?.[0]??at
 const near=liftNear43(d,p)
 const same=here===id||near===id&&h===0
 if(place!=null&&h===0&&at<0){
  q.auto44=null;q.target=place;q.route=null;return
 }
 if(h!==0||at>=0||same){
  const i=h!==0||at>=0?here:id
  if(i===id&&f===h&&place==null&&!job.apron){
   q.auto44=null
   if(f<3){
    const [x,z]=surfaces43[i]
    leg44(q,p,i,f,[x,z+2.05],Math.PI)
   }
   return
  }
  const pos=apron43(i),dist=Math.hypot(p.x-pos.x,p.z-pos.z)
  if(dist>.045){
   if(h===0&&at<0&&(Math.abs(p.x-pos.x)>.87||p.z<pos.z-.95)){
    q.target=lobbyStart44+i-36;q.route=null
   }else leg44(q,p,i,h,[pos.x,pos.z],h===3?0:Math.PI)
   return
  }
  const to=same&&place==null?f:0
  if(h!==to){
   beginLift44(d,p,q,i,to)
   if(same&&(job.apron||f===3))q.auto44=null
   return
  }
  if(job.apron&&i===id){q.auto44=null;return}
 }
 if(job.walking){
  // An obstructed public route must not retry every frame.
  cancel44(q);return
 }
 job.walking=true
 q.route=null;q.target=lobbyStart44+id-36
}
function guide44(r,job,remember=false){
 const d=r.d.cross41,q=r.stage38.walk39
 keys={};cancel44(q);q.hidden=q.book=q.map=r.stage38.notes=false
 q.panel44=null;q.auto44=job
 if(remember){d.pin44=[job.id,job.f];d.track44=-1}
 travel44(d,r.d.half39.pos,q);hud28(r);save()
}
function goal44(d){
 if(d.track44>=0)return next44(d,d.track44)
 if(d.pin44)return {id:d.pin44[0],f:d.pin44[1]}
 return null
}
function flight44(a,d){
 const dest=goal44(d)
 if(!dest)return
 const [x,z]=surfaces43[dest.id]
 return dispatch41(a,7,fieldPick43(x,z))
}
function update44(r,q,d,p){
 const i=atDoor44(d,p),f=floor44(d),can=i>=0&&atConsole44(i,p)
 const key=i>=0?(i-36)*3+f:-1
 if(key>=0&&p.z>surfaces43[i][1]-5&&!d.stamps44.includes(key))d.stamps44.push(key)
 q.sig44=[i,f,can,d.elevator?.id,!!q.auto44,!!q.ground43,q.panel44,zone41(p),nearCall44(d,p)].join('/')
 if(d.elevator?.from!=null)liftView44(r,q,d,p)
 else if(d.phone44)viewCall44(r)
 else if(d.hearing44)view44(r,q,d)
 const meter=ui.querySelector('.gauge44')
 if(meter)meter.textContent=height43(d).toFixed(1)+' m'
 const progress=ui.querySelector('.climb44 i')
 if(progress&&d.elevator)progress.style.transform='scaleX('+smooth42(d.elevator.s)+')'
}
