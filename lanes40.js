// The whole walk uses one metre grid and one live player. Clearance samples
// the same walkable area as collision, including the shoulders of doorways.
const buildings40=[
 ['Bellwether Clinic',-22,29,1],['Last Cup',-11,29,14],
 ['Mercer Radio',11,29,19],['Lightwell',22,29,-1],
 ['Tide House · 3B',-11,49,-1],['Union Hall',11,49,13]
]
const sites40=[...buildings40.map(([title,x,z])=>[title,x,z+3.78,Math.PI]),['Request post',3.38,37.96,-Math.PI*.5]]
spots39.push(...sites40)
const entrance40=(x,z)=>buildings40.findIndex(([,u,v])=>z>=v-.33&&z<v+6&&Math.abs(x-u)<4.3)
function inside40(x,z){
 if(z<1.39||z>54.5||Math.abs(x)>31.48)return false
 const w=Math.abs(x)
 if(z<=12.8)return w<=Math.min(2.65,Math.max(2.04,6.29-z))
 if(z<16.39)return w<=.62
 if(z<=28.6)return true
 if(z>=37.4&&z<=48.6)return Math.hypot(x-4.69,z-37.6)>.59
 if(z<37.4&&(w<=5.1||w>=27.94))return true
 const u=z<37.4?29:49,dx=Math.min(Math.abs(w-11),u===29?Math.abs(w-22):100),dz=z-u
 if(dz>5.47||dx>(dz<.47?.94:3.35))return false
 if(dx<1.29&&dz>4.59)return false
 return true
}
function motion40(p,dx,dz){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.052))
 for(let i=0;i<n;i++){
  const x=p.x+dx/n,z=p.z+dz/n
  if(inside40(x,p.z))p.x=x
  if(inside40(p.x,z))p.z=z
 }
}
function arm40(p,vx,vz){
 // Find the first wall along the boom, then refine contact. The tolerance
 // prevents a sudden switch to first person when walking beside a counter.
 const length=Math.hypot(vx,vz),n=Math.ceil(length/.074)
 for(let i=1;i<=n;i++)if(!inside40(p.x+vx*i/n,p.z+vz*i/n)){
  let lo=(i-1)/n,hi=i/n
  for(let j=0;j<4;j++){
   const m=(lo+hi)*.5
   if(inside40(p.x+vx*m,p.z+vz*m))lo=m
   else hi=m
  }
  return lo
 }
 return 1
}
// A waypoint inside the broad waiting bay lets someone leaning against
// either end of the counter clear the angled corner into the narrow hall.
const nodes40=[[0,3.57],[0,11.7],[0,13.63],[0,16.92],[0,21.2],[0,27.5],[0,38.6],[0,44.6],[0,47.9]]
for(const side of [-1,1]){
 for(const x of [3.8,29.64])for(const z of [27.35,39.23])nodes40.push([side*x,z])
 for(const x of [9,13,22,29])nodes40.push([side*x,43])
}
for(const [,x,z] of buildings40)nodes40.push([x,z-1.28],[x,z+.86],[x,z+3.32],[x-2,z+3.64],[x+2,z+3.64])
function edge40(a,b){
 const x=b[0]-a[0],z=b[1]-a[1],d=Math.hypot(x,z),n=Math.ceil(d/.11)
 for(let i=1;i<n;i++)if(!inside40(a[0]+i*x/n,a[1]+i*z/n))return Infinity
 return d
}
let graph40
function route40(p,k){
 const start=[p.x,p.z],end=spots39[k].slice(1,3)
 if(Number.isFinite(edge40(start,end)))return [end]
 graph40??=nodes40.map(a=>nodes40.map(b=>edge40(a,b)))
 const points=[...nodes40,start,end],N=points.length-2,dist=points.map(()=>Infinity),prev=[],seen=new Set()
 dist[N]=0
 while(seen.size<points.length){
  let j=-1
  for(let i=0;i<points.length;i++)if(!seen.has(i)&&dist[i]<(j<0?Infinity:dist[j]))j=i
  if(j===N+1||j<0||!Number.isFinite(dist[j]))break
  seen.add(j)
  for(let i=0;i<points.length;i++){
   if(seen.has(i))continue
   const d=dist[j]+(j<N&&i<N?graph40[j][i]:edge40(points[j],points[i]))
   if(d<dist[i]){dist[i]=d;prev[i]=j}
  }
 }
 const path=[]
 for(let v=N+1;v!==N&&prev[v]!=null;v=prev[v])path.unshift(points[v])
 // A position just beside a jamb can face the wrong way for every direct
 // edge. Back out by one capsule radius and rejoin the visible graph.
 if(!path.length){
  const i=entrance40(...start)
  if(i>=0){
   const [,x,z]=buildings40[i]
   const via=[x,Math.min(z+3.7,p.z)]
   if(inside40(...via)&&Number.isFinite(edge40(start,via)))return [via,[x,z-1.1]]
  }
 }
 return path
}
function guide40(h,q,k,dt){
 const p=h.pos,manual=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].some(name=>k[name])
 if(manual)q.target=-1
 if(q.target<0){q.route=null;return k}
 if(!q.route||q.plan!==q.target){
  q.route=route40(p,q.target);q.plan=q.target
  if(!q.route.length){q.target=-1;q.route=null;return k}
 }
 let [x,z]=q.route[0],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
 if(d<=.108&&q.route.length>1){q.route.shift();return guide40(h,q,k,dt)}
 const final=q.route.length===1
 const dir=d>.108?Math.atan2(-dx,-dz):spots39[q.target][3],delta=turn17(dir-p.yaw)
 p.yaw=turn17(p.yaw+clamp(delta,-5.55*dt,5.55*dt));p.pitch*=Math.exp(-8*dt)
 if(final&&d<=.108&&Math.abs(delta)<.044){q.target=-1;q.route=null}
 const move=d>.108&&Math.abs(delta)<.14
 return {w:move,shift:d>3.9&&p.z>16.65,limit:d}
}
