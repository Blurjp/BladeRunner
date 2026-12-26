// Nightjar, South Port. SI units. The existing Rapier instance owns the
// colliders and contacts in a short-lived, fixed-step local wreck scene.
// Cosmetic particle counts do not affect body masses or the physics clock.
function break34(r){
 const hull=r.ferry33.ship.root,scene=r.sc
 const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),quat=()=>new T.Quaternion()
 const up=vec(0,1),focus=vec(),centre=vec(),sum=vec()
 const baseQ=quat(),identity=quat(),temp=vec()
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
 const owned=new Set(),keep=x=>(owned.add(x),x)
 const restore=new Map(),pieces=[],sites=new Set(),joints=[],touching=new Map()
 const marks=[],strikes=[],sinks=[],bounds=[],vents=[]
 const stats={contacts:0,impacts:0,dented:0,parts:0,mass:0,broken:0,glass:0,energy:0,age:0,peakG:0}
 const rig=new T.Group()
 rig.name='Nightjar / accident site'
 let world=null,events=null,wasVisible=true,burst=false,dead=false,fx=null,clock=0,acc=0,sequence=453231
 const random=()=>(sequence=Math.imul(sequence,1664525)+1013904223>>>0)/4294967296
 const signed=()=>random()*2-1,jitter=()=>vec(signed(),signed(),signed()).normalize()
 const stepSize=1/90
 // A co-moving, metrically scaled deformation cage. Global translation and
 // spin are carried by the flight controller or the detached Rapier bodies.
 // Elastic and plastic motion is integrated in the unrotated frame of each
 // assembly. Struts spanning two frames are cut when their weld fails.
 function lattice(){
  const X=[-15.19,-12.71,-10.45,-8.03,-5.63,-2.68,0,2.68,5.63,8.03,10.45,12.71,15.19]
  const Y=[-4.32,-2.61,-.61,1.69,3.89,6.27]
  const Z=[-23.92,-21.76,-19.51,-17.13,-15.36,-13.92,-11.91,-9.53,-7.61,-5.02,-2.43,-.17,2.32,4.68,7.4,9.96,12.17,13.35,14.88,17.17,19.61,21.61,23.86]
  const nx=X.length,ny=Y.length,nz=Z.length,slice=nx*ny
  const nodes=[],beams=[],press=[],bindings=[],map=new Int16Array(slice*nz).fill(-1)
  const h=1/180,h2=h*h,limit=4.3,off=vec(),q=vec()
  const key=(i,j,k)=>k*slice+j*nx+i
  const lookup=(i,j,k)=>i<0||i>=nx||j<0||j>=ny||k<0||k>=nz?-1:map[key(i,j,k)]
  const shells=['bow','fore','salon','lounge','lock','stern','port fore','port aft','starboard fore','starboard aft']
  const seams=Array.from({length:10},()=>({peak:0,tears:0,released:false}))
  const loads=new Float64Array(shells.length)
  let t=0,quiet=0,active=false,dirty=false,elastic=0,localTime=0,contactCount=0
  const home=(x,y,z)=>{
   const a=Math.abs(x)
   if(a>=8&&y<=-.6&&Math.min(Math.hypot(a-10.45,z+11.91),Math.hypot(a-10.45,z-14.88))<4.99)
    return 6+(x>0?2:0)+(z>0?1:0)
   let j=0
   while(j<5&&z>cuts[j+1])j++
   return j
  }
  let weight=0
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=X[i],y=Y[j],z=Z[k],a=Math.abs(x),zone=home(x,y,z)
   const keel=y< -3.7
   const tall=z>17.1&&z<22&&a>4.8&&a<8.5
   const end=z< -17?z< -21?0:2:4
   const body=a<=5.7&&j<=end&&(!keel||a<4)&&!(a>3&&(z< -21||z>21.5))
   const exhaust=z>15&&a<8.1&&j>=1&&j<=3
   const platform=a<8.1&&j===1&&z> -14&&z<14
   if(!(body||exhaust||zone>=6||platform||tall))continue
   const mass=zone>=6?1.21:keel?1.85:j===4?.72:1
   weight+=mass
   const tag=zone>=6?'motor':keel?'keel':j>=4?'roof':a>4?'side':zone===0?'nose':'rib'
   map[key(i,j,k)]=nodes.length
   nodes.push({x,y,z,i,j,k,zone,tag,m:mass,w:0,glue:keel?19:9})
  }
  const count=nodes.length,dof=count*3
  const rest=new Float64Array(dof),p=new Float64Array(dof),prev=new Float64Array(dof),v=new Float64Array(dof)
  const disp=new Float32Array(dof),scar=new Float32Array(count)
  for(let j=0;j<count;j++){
   const a=nodes[j]
   a.m*=28000/weight;a.w=1/a.m
   rest.set([a.x,a.y,a.z],j*3)
  }
  p.set(rest);prev.set(rest)
  // Axial members, shear bracing, torsion diagonals and longer stringers.
  // Stiffness in N/m, then elastic limit, damage-to-failure and crush limit.
  const stock={
   nose:[176000,.031,.245,.52],rib:[392000,.052,.32,.51],side:[178000,.031,.236,.49],
   motor:[238000,.036,.209,.46],keel:[431000,.061,.35,.58],roof:[148000,.026,.217,.45]
  }
  for(let i=0;i<count;i++){
   const a=nodes[i]
   for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=0;dz<=2;dz++){
    if(!dz&&(dy<0||(!dy&&dx<=0)))continue
    const terms=Math.abs(dx)+Math.abs(dy)+Math.abs(dz)
    if(dz===2&&(dx||dy||lookup(a.i,a.j,a.k+1)<0))continue
    if(terms===3&&(a.i+a.j+a.k)%2===0)continue
    const j=lookup(a.i+dx,a.j+dy,a.k+dz)
    if(j<0)continue
    const b=nodes[j],L=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
    if(L>5.77)continue
    const crossing=a.zone!==b.zone
    const seam=!crossing?0:Math.max(a.zone,b.zone)
    const [K,yieldAt,life,crush]=stock[stock[a.tag][0]<stock[b.tag][0]?a.tag:b.tag]
    const k=K*(terms===1?1:dz===2?.173:terms===2?.386:.158)*(crossing?.88:1)*2.24/L
    beams.push({i,j,a:i*3,b:j*3,wa:a.w,wb:b.w,rest:L,L,k,compliance:1/(k*h2),yieldAt,life:life*(crossing?.84:1),crush,seam,
     heat:0,bent:false,broken:false,lambda:0,strain:0,peak:0,buckle:1})
   }
  }
  Object.assign(stats,{nodes:count,beams:beams.length,torn:0,stressTears:0,yielded:0,peakStrain:0,peakDent:0,deformation:0,
   plastic:0,force:0,contactForce:0,dissipated:0,elastic:0,zone:'',released:0,solverSteps:0})
  // Missing grid corners on a curved shell inherit their nearest live
  // neighbour. Vertex binding remains continuous across material seams.
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const cell=key(i,j,k)
   if(map[cell]>=0)continue
   let best=Infinity
   for(let m=0;m<count;m++){
    const a=nodes[m],d=(X[i]-a.x)**2+(Y[j]-a.y)**2+(Z[k]-a.z)**2
    if(d<best){best=d;map[cell]=m}
   }
  }
  const planes=[0,1,nx,nx+1,slice,slice+1,slice+nx,slice+nx+1]
  function bind(root){
   const world=hull.matrixWorld.clone().invert()
   const matrix=new T.Matrix4()
   const cell=(grid,x)=>{
    let n=0
    while(n<grid.length-2&&x>grid[n+1])n++
    return n
   }
   root.updateWorldMatrix(true,true)
   root.traverse(m=>{
    if(!m.isMesh||m.name==='Jet wash'||m.material.transparent||!m.geometry.attributes.position)return
    const original=m.geometry
    // Separate moving rotor buffers from the shared donor. The parent
    // retains all of its unmodified data when this simulation is released.
    let g=original
    if(!owned.has(g)||root===hull){
     restore.set(m,original)
     m.geometry=g=keep(original.clone())
    }
    matrix.multiplyMatrices(world,m.matrixWorld)
    const base=g.attributes.position.array.slice(),color=g.attributes.color?.array.slice()
    const n=g.attributes.position.count
    const ids=new Uint16Array(n*8),weights=new Float32Array(n*8)
    const at=new Map()
    for(let l=0;l<n;l++){
     q.fromArray(base,3*l).applyMatrix4(matrix)
     const i=cell(X,q.x),j=cell(Y,q.y),k=cell(Z,q.z),m0=key(i,j,k)
     const a=clamp((q.x-X[i])/(X[i+1]-X[i])),b=clamp((q.y-Y[j])/(Y[j+1]-Y[j])),c=clamp((q.z-Z[k])/(Z[k+1]-Z[k]))
     let bucket=at.get(m0)
     if(!bucket){bucket=[];at.set(m0,bucket)}
     bucket.push(l)
     for(let t=0;t<8;t++){
      const idx=map[m0+planes[t]]
      ids[l*8+t]=idx
      weights[l*8+t]=(t&1?a:1-a)*(t&2?b:1-b)*(t&4?c:1-c)
     }
    }
    const inv=new T.Matrix3().setFromMatrix4(matrix).invert().elements
    g.attributes.position.setUsage(T.DynamicDrawUsage)
    const cells=Array.from(at.values(),v=>Uint32Array.from(v))
    bindings.push({g,src:base,color,ids,weights,inv,cells,last:-1,redraw:false})
   })
   dirty=true
  }
  function clear(){
   for(const [m,g] of restore){
    const old=m.geometry
    m.geometry=g
    if(owned.delete(old))old.dispose()
   }
   restore.clear();bindings.length=0;first=true
  }
  // Cache deformation by lattice cell. Once the wave has passed a local
  // section, keep its GPU buffer until a corner moves by another millimetre.
  const shown=new Float32Array(dof),burn=new Float32Array(count),changed=new Uint8Array(count)
  let first=true
  function skin(){
   if(!dirty)return
   dirty=false
   let dents=0
   for(let i=0,j=0;i<count;i++,j+=3){
    const update=first||Math.abs(shown[j]-disp[j])>.001||Math.abs(shown[j+1]-disp[j+1])>.001||
     Math.abs(shown[j+2]-disp[j+2])>.001||Math.abs(burn[i]-scar[i])>.012
    changed[i]=+update
    if(update){shown[j]=disp[j];shown[j+1]=disp[j+1];shown[j+2]=disp[j+2];burn[i]=scar[i]}
   }
   first=false
   for(const binding of bindings){
    const {g,src,color,ids,weights,inv:I,cells}=binding
    const dst=g.attributes.position.array,col=g.attributes.color?.array
    let moved=0,touched=false
    for(const vertices of cells){
     let update=false
     for(let u=vertices[0]*8;u<vertices[0]*8+8;u++)if(changed[ids[u]]){update=true;break}
     if(!update)continue
     touched=true
     for(let v=0;v<vertices.length;v++){
      const j=vertices[v],i=j*3
      let dx=0,dy=0,dz=0,shade=0
      for(let u=j*8;u<j*8+8;u++){
       const id=ids[u],w=weights[u],a=id*3
       dx+=disp[a]*w;dy+=disp[a+1]*w;dz+=disp[a+2]*w;shade+=scar[id]*w
      }
      if(dx*dx+dy*dy+dz*dz>.000036)moved++
      dst[i]=src[i]+I[0]*dx+I[3]*dy+I[6]*dz
      dst[i+1]=src[i+1]+I[1]*dx+I[4]*dy+I[7]*dz
      dst[i+2]=src[i+2]+I[2]*dx+I[5]*dy+I[8]*dz
      if(color&&shade>.001){
       const k=1-Math.min(.84,shade)
       col[i]=color[i]*k;col[i+1]=color[i+1]*k*k;col[i+2]=color[i+2]*k*k
      }
     }
    }
    if(touched&&(moved||g.userData.bent35)){
     g.attributes.position.needsUpdate=true
     if(color)g.attributes.color.needsUpdate=true
     binding.redraw=true
     if(!g.userData.bent35){
      if(!g.boundingSphere)g.computeBoundingSphere()
      g.boundingSphere.radius+=limit
      g.userData.bent35=true
     }
    }
    if(binding.redraw&&(!active||t-binding.last>=.084)){
     g.computeVertexNormals()
     binding.last=t;binding.redraw=false
    }
    dents+=moved
   }
   stats.dented=Math.max(stats.dented,dents)
  }
  // The obstacle advances relative to the free-flight frame. Contact is
  // unilateral. Clamp the incoming work at the effective collision energy
  // supplied by the vehicle, including the contribution of its yaw.
  function hit(x,n,speed,energy,part=-1){
   if(!(speed>0)||!(energy>0))return
   const normal=n.clone().normalize(),radius=clamp(2.81+speed*.058,2.85,7.5)
   const patch=[]
   let min=Infinity,closest=-1
   for(let i=0;i<count;i++){
    const a=nodes[i]
    if(part>=0&&part!==a.zone)continue
    const dst=q.fromArray(p,i*3).sub(x).lengthSq()
    if(dst<min){min=dst;closest=i}
   }
   if(closest<0)return
   if(min>4)x=q.fromArray(p,closest*3).clone().lerp(x,.14)
   let mass=0
   for(let i=0;i<count;i++){
    if(part>=0&&part!==nodes[i].zone)continue
    off.fromArray(p,i*3).sub(x)
    const depth=off.dot(normal)
    off.addScaledVector(normal,-depth)
    const d=off.lengthSq()/(radius*radius)+depth*depth/10.21
    if(i!==closest&&d>=1)continue
    const weight=i===closest?1:(1-d)**1.9
    mass+=weight*nodes[i].m
    patch.push({i,a:i*3,w:weight,lambda:0,alpha:1/(h2*1610000*Math.max(.066,weight)),initial:q.fromArray(p,i*3).dot(normal)})
   }
   const drive=Math.min(speed,Math.sqrt(2*energy/Math.max(1,mass)))
   const duration=.037+.00042*Math.min(75,drive)
   press.push({patch,n:normal,depth:Math.min(3.9,drive*duration*.83),duration,age:0,energy,work:0})
   if(part<0)stats.zone=shells[nodes[closest].zone]
   active=true;quiet=0;contactCount++
  }
  function fracture(b){
   if(b.broken)return
   b.broken=true
   stats.torn++
   scar[b.i]=scar[b.j]=1
   if(b.seam)seams[b.seam].tears++
  }
  function release(index){
   if(!index||seams[index].released)return
   seams[index].released=true
   for(const b of beams)if(b.seam===index)fracture(b)
   stats.released++
  }
  const crush=new Float64Array(dof)
  function solve(){
   t+=h
   if(!active)return
   stats.solverSteps++
   prev.set(p)
   // Compliant ties to the secondary floor and stringers carry residual
   // plastic set after a strut fails. The rigid motion lives in Rapier.
   for(let i=0;i<count;i++){
    const a=nodes[i],k=a.glue*a.glue
    const start=i*3
    for(let j=start;j<start+3;j++){
     v[j]=(v[j]-(p[j]-rest[j]-crush[j])*k*h)*.958
     p[j]+=v[j]*h
    }
   }
   for(const c of press){
    c.age+=h
    for(const a of c.patch)a.lambda=0
   }
   for(const b of beams)b.lambda=0
   // Extended position based dynamics. Each distance constraint stores
   // one Lagrange multiplier across all sweeps of the implicit time step.
   for(let pass=0;pass<3;pass++){
    for(const c of press){
     if(c.work>=c.energy)continue
     const n=c.n,L=Math.min(c.age/c.duration,1)
     for(const a of c.patch){
      const j=a.a
      const d=p[j]*n.x+p[j+1]*n.y+p[j+2]*n.z-a.initial
      const w=nodes[a.i].w
      const dl=Math.max(-a.lambda,(c.depth*L*(.5+.5*a.w)-d-a.alpha*a.lambda)/(w+a.alpha))
      a.lambda+=dl
      p[j]+=w*dl*n.x;p[j+1]+=w*dl*n.y;p[j+2]+=w*dl*n.z
     }
    }
    for(let z=0;z<beams.length;z++){
     const b=beams[pass===1?beams.length-1-z:z]
     if(b.broken)continue
     const j=b.a,k=b.b
     const x=p[k]-p[j],y=p[k+1]-p[j+1],d=p[k+2]-p[j+2]
     const l=Math.sqrt(x*x+y*y+d*d)
     if(l<1e-9)continue
     const stretch=l-b.rest
     if(pass===0){
      const strain=stretch/b.L,mag=Math.abs(strain),plastic=Math.abs(b.rest-b.L)/b.L
      b.strain=strain;b.peak=Math.max(b.peak,mag)
      stats.peakStrain=Math.max(stats.peakStrain,mag)
      if(b.seam)seams[b.seam].peak=Math.max(seams[b.seam].peak,mag)
      // Return-map excess stress into the rest length. Folded stringers
      // soften in compression, but retain their tensile stiffness.
      if(mag>b.yieldAt){
       if(!b.bent){b.bent=true;stats.yielded++}
       if(strain+plastic*.55>b.life||-strain+plastic>b.crush){
        fracture(b);stats.stressTears++;continue
       }
       const ds=(mag-b.yieldAt)*b.L*.32
       b.rest+=Math.sign(strain)*ds
       if(strain<0)b.buckle=Math.min(5.2,b.buckle+ds*4.91/b.L)
       const bend=Math.abs(b.L-b.rest)
       stats.plastic=Math.max(stats.plastic,bend)
       stats.dissipated+=ds*b.k*b.yieldAt*b.L
       const soot=Math.min(.85,bend/b.L*2.8)
       scar[b.i]=Math.max(scar[b.i],soot);scar[b.j]=Math.max(scar[b.j],soot)
      }
     }
     const alpha=b.compliance*(stretch<0?b.buckle:1)
     const dl=(b.rest-l-alpha*b.lambda)/(b.wa+b.wb+alpha)
     b.lambda+=dl
     const left=b.wa*dl/l,right=b.wb*dl/l
     p[j]-=left*x;p[j+1]-=left*y;p[j+2]-=left*d
     p[k]+=right*x;p[k+1]+=right*y;p[k+2]+=right*d
    }
   }
   let force=0
   for(let i=press.length-1;i>=0;i--){
    const c=press[i]
    for(const q of c.patch){
     const F=q.lambda/h2
     force+=F
     if(c.age<=c.duration)c.work+=F*c.depth*h/c.duration*(.5+.5*q.w)
    }
    if(c.work>=c.energy||c.age>=c.duration+.012)press.splice(i,1)
   }
   stats.force=Math.max(stats.force,force);stats.contactForce=force
   loads.fill(0)
   let max=0,vel=0
   elastic=0
   for(let i=0;i<count;i++){
    const a=nodes[i],k=i*3
    let d2=0,dd=0
    for(let u=k;u<k+3;u++){
     d2+=(p[u]-rest[u])**2
     dd+=(p[u]-rest[u]-crush[u])**2
    }
    const dist=Math.sqrt(d2),stretch=Math.sqrt(dd)
    const f=dist>limit?limit/dist:1
    const yieldTie=a.tag==='keel'?.28:.131
    const flow=stretch>yieldTie?.34*(stretch-yieldTie)/stretch:0
    for(let u=k;u<k+3;u++){
     if(f<1)p[u]=rest[u]+(p[u]-rest[u])*f
     if(flow)crush[u]+=flow*(p[u]-rest[u]-crush[u])
     disp[u]=p[u]-rest[u]
     v[u]=clamp((p[u]-prev[u])/h,-104,104)
     vel=Math.max(vel,Math.abs(v[u]))
    }
    elastic+=.5*a.m*a.glue*a.glue*dd
    loads[a.zone]=Math.max(loads[a.zone],dist*f)
    max=Math.max(max,dist*f)
   }
   for(const b of beams)if(!b.broken)elastic+=.5*b.k*(b.strain*b.L)**2
   stats.deformation=max;stats.elastic=elastic
   stats.peakDent=Math.max(stats.peakDent,max)
   quiet=vel<.006&&!press.length?quiet+1:0
   if(quiet>8){active=false;v.fill(0)}
   dirty=true
  }
  function sample(){
   const triplets=a=>Array.from({length:count},(_,j)=>Array.from(a.subarray(3*j,3*j+3)))
   return {time:t,nodes:triplets(p),rest:triplets(rest),beams:beams.map(b=>[b.i,b.j,b.strain,(b.rest-b.L)/b.L,b.broken]),
    zones:nodes.map(n=>n.zone),names:shells,loads:Array.from(loads),seams:seams.map(x=>({...x})),
    velocity:triplets(v),stats:{...stats},pulses:contactCount}
  }
  return {hit,bind,clear,solve,skin,sample,release,seams,loads,
   advance(dt){localTime+=dt;while(localTime+1e-10>=h){solve();localTime-=h}}}
 }
 let soft=null
 // Exact hinged thresholds of the pressure vessel. Slice triangles crossing
 // several frames (including the single 29 m long central loft) along seams.
 const cuts=[-24,-15.15,-7.32,.06,4.95,13.59,24]
 function frames(a,b,c,emit){
  const low=Math.min(a[2],b[2],c[2]),high=Math.max(a[2],b[2],c[2])
  let j=0
  while(j<5&&low>=cuts[j+1])j++
  if(j===5||high<=cuts[j+1]){emit(j,a,b,c);return}
  // Interpolate normals, UVs and the enamel colour at each shared cut edge.
  let old=[a,b,c]
  for(;j<6&&old.length>2;j++){
   let neg=[],pos=[],last=old.at(-1),edge=cuts[j+1]
   for(const p of old){
    if((last[2]-edge)*(p[2]-edge)<0){
     const t=(edge-last[2])/(p[2]-last[2])
     const corner=last.map((n,i)=>n+(p[i]-n)*t)
     corner[2]=edge;neg.push(corner);pos.push(corner)
    }
    if(p[2]<=edge||j===5)neg.push(p)
    if(p[2]>=edge)pos.push(p)
    last=p
   }
   for(let i=2;i<neg.length;i++)emit(j,neg[0],neg[i-1],neg[i])
   old=pos
  }
 }
 function sections(){
  const bins=new Map(),group=(id,weight,kind='trim')=>{
   if(bins.has(id))return bins.get(id)
   const mesh=new T.Group()
   mesh.name='Nightjar / '+id
   const b={id,weight,kind,mesh,maps:new Map()}
   bins.set(id,b)
   return b
  }
  const core=[2830,2770,2780,1910,2850,2880].map((mass,i)=>{
   const b=group('Pressure frame '+(i+1),mass,'hull')
   b.index=i
   return b
  })
  const hullInv=hull.matrixWorld.clone().invert()
  const solid=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.54,side:T.DoubleSide}))
  const lamps=keep(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(.98,.87,.63),side:T.DoubleSide}))
  sinks.push(lamps)
  const baked=new Map()
  const material=m=>{
   if(m.name==='Light boxes'||m.name==='Threshold'){
    if(!baked.has(m)){const copy=keep(m.clone());copy.side=T.DoubleSide;baked.set(m,copy);sinks.push(copy)}
    return baked.get(m)
   }
   return m.isMeshBasicMaterial?lamps:solid
  }
  // Keep each annular motor mechanically complete, including its current rotor
  // angle. These geometries remain owned by the original vehicle.
  const xf=new T.Matrix4()
  hull.traverse(m=>{
   if(!m.name?.startsWith('Impeller ')||m.isMesh)return
   const bin=group(m.name,1225,'motor')
   const copy=m.clone()
   xf.multiplyMatrices(hullInv,m.matrixWorld).decompose(copy.position,copy.quaternion,copy.scale)
   copy.traverse(o=>{if(o.isMesh){o.material=material(o.material);o.castShadow=false}})
   bin.mesh.add(copy)
   bin.pivot=copy.position.clone()
  })
  const p=vec(),n=vec(),nm=new T.Matrix3()
  hull.traverse(m=>{
   if(!m.isMesh||m.name==='Jet wash'||m.material.transparent||/^(Impeller |Rotor |Navigation strobes)/.test(m.parent?.name))return
   const {position:P,normal:N,color:C,uv:U}=m.geometry.attributes
   if(!P||!N)return
   const mat=material(m.material),idx=m.geometry.index
   xf.multiplyMatrices(hullInv,m.matrixWorld);nm.getNormalMatrix(xf)
   const vs=[]
   for(let i=0;i<P.count;i++){
    p.fromBufferAttribute(P,i).applyMatrix4(xf)
    n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize()
    vs.push([p.x,p.y,p.z,n.x,n.y,n.z,C?C.getX(i):1,C?C.getY(i):1,C?C.getZ(i):1,U?U.getX(i):0,U?U.getY(i):0])
   }
   const wing=m.parent.name==='Engineering'
   const lock=/^(Air lock|Pressure door)/.test(m.parent.name)
   const emit=(j,a,b,c)=>{
    const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3
    const side=x>0?' R':' L',ax=Math.abs(x)
    let piece=core[j]
    if(lock)piece=group('Pressure lock',395)
    else if(wing&&z>15.75&&y> -2.05)piece=group('Aft jet'+side,1240,'jet')
    else if(wing&&ax>5.96&&z> -9.25&&z<8.1)piece=group('Walkway'+side,410)
    else if(j===5&&y>3.98&&ax>5.9)piece=group('Tail vane'+side,201)
    else if(!wing&&j>=1&&j<5&&y>3.76)piece=group('Radiator '+j,185)
    else if(!wing&&j>=1&&j<=3&&ax>5.6&&y> -1.66)piece=group('Window frame '+j+side,117)
    let batch=piece.maps.get(mat)
    if(!batch){batch={pos:[],normal:[],color:[],uv:[]};piece.maps.set(mat,batch)}
    for(const v of [a,b,c]){
     batch.pos.push(v[0],v[1],v[2]);batch.normal.push(v[3],v[4],v[5])
     batch.color.push(v[6],v[7],v[8]);batch.uv.push(v[9],v[10])
    }
   }
   for(let j=0,l=idx?idx.count:P.count;j<l;j+=3){
    const a=vs[idx?idx.getX(j):j],b=vs[idx?idx.getX(j+1):j+1],c=vs[idx?idx.getX(j+2):j+2]
    frames(a,b,c,emit)
   }
  })
  // Close the torn cross-sections using recessed bulkheads, cable channels
  // and an exposed copper hot edge, all batched into the section buffers.
  for(const b of core){
   const steel=b.maps.get(solid),hot=b.maps.get(lamps)
   for(const dir of [-1,1]){
    const k=b.index+(dir>0?1:0)
    if(k===0||k===6)continue
    const z=cuts[k]-dir*.27
    const oct=[[-4.14,-2.86],[4.14,-2.86],[5.28,-1.91],[5.28,2.44],[4.12,3.44],[-4.12,3.44],[-5.28,2.44],[-5.28,-1.91]]
    const add=(pool,q,tint)=>{
     for(const [x,y,depth] of q){
      pool.pos.push(x,y,z+depth*dir);pool.normal.push(0,0,dir)
      pool.color.push(...tint);pool.uv.push(0,0)
     }
    }
    for(let i=0;i<8;i++){
     const a=oct[i],p=oct[(i+1)%8]
     add(steel,[[0,0,-.47],[...a,0],[...p,0]],[.026,.032,.034])
     for(let s=0;s<4;s++){
      const u=.81+.047*s,v=u+.021
      const A=[a[0]*u,a[1]*u,.08],B=[p[0]*u,p[1]*u,.08],C=[p[0]*v,p[1]*v,.08],D=[a[0]*v,a[1]*v,.08]
      const glow=hot&&s===2&&i%3
      add(glow?hot:steel,[A,B,C,A,C,D],glow?[3.45,.46,.038]:[.19,.136,.095])
     }
    }
    for(let x=-4;x<=4;x+=.72){
     const y=random()*2.8-.5
     add(steel,[[x,-2.56,.025],[x+.392,-2.56,.025],[x+.11,y,.48]],[.18,.18,.17])
    }
   }
  }
  for(const b of bins.values()){
   for(const [mat,data] of b.maps){
    const geo=keep(new T.BufferGeometry())
    for(const [name,key,dim] of [['position','pos',3],['normal','normal',3],['color','color',3],['uv','uv',2]]){
     geo.setAttribute(name,new T.Float32BufferAttribute(data[key],dim))
    }
    const surface=new T.Mesh(geo,mat)
    surface.receiveShadow=surface.castShadow=mat===solid
    b.mesh.add(surface)
   }
   b.maps.clear()
   const bounds=new T.Box3().setFromObject(b.mesh,true)
   b.pivot??=bounds.getCenter(vec())
   b.half=bounds.getSize(vec()).multiplyScalar(.5)
   if(b.kind==='hull'){
    const a=cuts[b.index],c=cuts[b.index+1]
    b.pivot.set(0,b.index===0?-.43:.15,(a+c)*.5)
    b.half.set(b.index===0?4.42:4.99,b.index===0?2.09:3.24,(c-a)*.5-.125)
   }else if(b.kind==='jet'){
    b.pivot.set(Math.sign(b.pivot.x)*6.84,-.229,19.7)
    b.half.set(1.73,1.74,3.26)
   }
   for(const m of b.mesh.children)m.position.sub(b.pivot)
   b.mesh.position.copy(b.pivot).applyQuaternion(baseQ).add(centre)
   b.mesh.quaternion.copy(baseQ)
   b.spinSign=Math.sign(b.pivot.x*b.pivot.z)
  }
  return [...bins.values()]
 }
 // Keep Rapier close to its floating origin even if a free flight strays far
 // from South Port. Reconstruct the simulator's tower and wing prisms locally.
 function pavement(x,z){
  if(typeof parcel28!=='function'||typeof block28!=='number')return
  const a=Math.round(x/block28),b=Math.round(z/block28)
  for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
   const id=i+' '+j
   if(sites.has(id))continue
   sites.add(id)
   const p=parcel28(i,j)
   const prism=(dx,dz,w,d,top,low=0)=>{
    if(!(top>low&&w>0&&d>0))return
    bounds.push([p.x+dx,p.z+dz,w,d,top,low])
    world.createCollider(RP.ColliderDesc.cuboid(w,(top-low)/2,d).setTranslation(p.x+dx-centre.x,(top+low)/2-centre.y,p.z+dz-centre.z)
     .setFriction(.63).setRestitution(.08).setCollisionGroups(0x0001000e))
   }
   if(p.id>=0){
    // The city creates near landmark bounds when queried.
    r.city.hit(p.x,1,p.z,1,1,1)
    const landmark=r.city.display?.get(p.id)
    if(landmark)for(const bounds of landmark.bounds)prism(...bounds)
   }else{
    prism(0,0,20.5,20.5,12.45);prism(0,0,p.w+.7,p.d+.7,p.height+8);prism(0,0,.48,.48,p.height+28)
    for(const s of [-1,1]){
     const h=11+seed28(i,j,67+s)*Math.min(41,p.height*.35)
     prism(s*27,-6,9.58,22.9,h+2)
     prism(s*27,-12,7.36,10.26,h+8.13+seed28(i,j,74+s)*Math.min(60,p.height*.45))
    }
   }
   for(const s of [-1,1]){
    prism(s*15,32,6.12,1.43,1.82)
    for(const side of [-1,1])prism(s*40,side*40,.18,.18,7.6)
   }
  }
 }
 // Rail decks and other structures outside the tower baskets come from
 // implicit city collision probes. Fit a small patch to the strike face.
 function frontage(point,normal){
  if(point.y<.17||!r.city?.hit)return
  const q=point.clone()
  const probe=x=>!!r.city.hit(x.x,x.y-.04,x.z,.04,.04,.08)
  const known=x=>bounds.some(([a,b,w,d,h,l])=>Math.abs(a-x.x)<w+.09&&Math.abs(b-x.z)<d+.09&&x.y>=l-.09&&x.y<h+.09)
  const inner=q.clone().addScaledVector(normal,-.76),outer=q.clone().addScaledVector(normal,1.76)
  if(!probe(inner)||probe(outer)||known(inner))return
  for(let i=0;i<8;i++){
   q.lerpVectors(inner,outer,.5)
   if(probe(q))inner.copy(q)
   else outer.copy(q)
  }
  if(known(inner))return
  inner.addScaledVector(normal,-.16)
  const orient=quat().setFromUnitVectors(vec(0,1,0),normal)
  const across=vec(1,0,0).applyQuaternion(orient),along=vec(0,0,1).applyQuaternion(orient)
  const extent=direction=>{
   const test=vec()
   let a=.41
   for(;a<=9&&probe(test.copy(inner).addScaledVector(direction,a));a+=.71){}
   return a-.27
  }
  const left=extent(across.clone().negate()),right=extent(across)
  const front=extent(along.clone().negate()),back=extent(along)
  q.copy(inner).addScaledVector(normal,-.12).addScaledVector(across,(right-left)*.5)
   .addScaledVector(along,(back-front)*.5).sub(centre)
  world.createCollider(RP.ColliderDesc.cuboid((right+left)*.5,.24,(front+back)*.5)
   .setTranslation(q.x,q.y,q.z).setRotation(orient).setFriction(.73).setRestitution(.13).setCollisionGroups(0x0001000e))
 }
 function makeBody(p,desc,mass,v,w,drag,angular,group,rebound){
  const q=p.mesh.quaternion,o=p.mesh.position.clone().sub(centre)
  const body=world.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(o.x,o.y,o.z)
   .setRotation(q).setLinearDamping(drag).setAngularDamping(angular).setCcdEnabled(true)
   .setLinvel(v.x,v.y,v.z).setAngvel(w))
  const col=world.createCollider(desc.setMass(mass).setFriction(.54).setRestitution(rebound)
   .setCollisionGroups(group).setActiveEvents(p.shard?0:RP.ActiveEvents.COLLISION_EVENTS),body)
  p.body=body;p.col=col;p.m=mass;p.v=vec();p.spin=vec();p.prev=vec();p.impactCooldown=0
  touching.set(col.handle,p);pieces.push(p)
  stats.mass+=mass
 }
 function eject(e){
  const tint=new T.Color()
  const shardMat=keep(new T.MeshStandardMaterial({color:0xffffff,roughness:.21,metalness:.59,emissive:0x0b2022,side:T.DoubleSide}))
  const glass=keep(new T.OctahedronGeometry(1)),strip=keep(new T.BoxGeometry(2,2,2))
  const inherit=e.velocity.clone().add(e.spin.clone().cross(e.point.clone().sub(centre)))
  for(const [geo,N] of [[glass,48],[strip,16]]){
   const mesh=new T.InstancedMesh(geo,shardMat,N)
   mesh.name=geo===glass?'Safety glass':'Loose trim'
   mesh.frustumCulled=false;rig.add(mesh);keep(mesh)
   for(let j=0;j<N;j++){
    const n=new T.Object3D(),small=geo===glass
    const a=small?.05+.22*random():.25+.95*random(),h=small?.022:.055,d=small?.147:.122
    n.scale.set(a,h,d)
    n.position.copy(e.point).addScaledVector(e.normal,1.03+random()*1.52).addScaledVector(jitter(),random()*1.98)
    n.position.y=Math.max(.35,n.position.y)
    n.quaternion.setFromAxisAngle(jitter(),6.28*random())
    const lin=inherit.clone().multiplyScalar(.26)
    lin.addScaledVector(jitter(),clamp(e.speed,12,88)*(.06+.31*random())).addScaledVector(e.normal,clamp(e.speed,10,92)*.39)
    lin.y+=random()*7
    const p={mesh:n,shard:true,instances:mesh,slot:j}
    makeBody(p,RP.ColliderDesc.cuboid(a,h,d),small?.25:3.25,lin,jitter().multiplyScalar(random()*23),small?.72:.24,.31,0x00040001,.25)
    mesh.setColorAt(j,tint.set(small?(j%2?0xb5ebfc:0x69afc1):(j%2?0xd08037:0x577980)))
    n.updateMatrix();mesh.setMatrixAt(j,n.matrix)
    if(small)stats.glass++
   }
  }
 }
 function breakup(e){
  world=new RP.World({x:0,y:-9.81,z:0});events=new RP.EventQueue(true)
  world.timestep=stepSize;world.maxCcdSubsteps=3
  world.createCollider(RP.ColliderDesc.cuboid(1600,1,1600).setTranslation(0,-centre.y-1,0)
   .setFriction(.78).setRestitution(.06).setCollisionGroups(0x0001000e))
  pavement(centre.x,centre.z)
  frontage(e.point,e.normal)
  const all=sections(),sumMass=all.reduce((s,b)=>s+b.weight,0)
  stats.parts=all.length
  const com=vec()
  for(const b of all)com.addScaledVector(b.mesh.position,b.weight/sumMass)
  // Separation energy is taken from the impact. Subtract the mean kick so
  // the newly freed parts cannot produce net linear momentum out of nothing.
  const mean=vec(),speed=clamp(e.speed,6,116)
  for(const p of all){
   const b=p.mesh.position
   const delta=b.clone().sub(com),source=b.clone().sub(e.point)
   const coeff=p.kind==='trim'?.25:p.kind==='motor'?.16:.073
   p.strain=clamp(1-source.length()/29)
   p.kick=delta.clone().normalize().multiplyScalar(speed*coeff*(.65+.82*p.strain))
   p.kick.addScaledVector(jitter(),speed*coeff*.52)
   p.kick.addScaledVector(e.normal,speed*.25*p.strain*p.strain)
   mean.addScaledVector(p.kick,p.weight/sumMass)
   p.rotation=e.spin.clone().addScaledVector(jitter(),coeff*(.27+p.strain)*speed*.19)
   p.rotation.addScaledVector(source.normalize().cross(e.normal),speed*.069*p.strain)
   if(p.kind==='motor'){
    // Each impeller carries a fraction of its former rotor moment.
    p.rotation.addScaledVector(up.clone().applyQuaternion(baseQ),p.spinSign*3.85)
   }
  }
  let K=0
  for(const p of all)K+=.5*(27936*p.weight/sumMass)*p.kick.sub(mean).lengthSq()
  const scale=Math.sqrt(Math.min(1,.115*e.energy/Math.max(K,.001)))
  for(const p of all){
   const size=p.half,rotor=p.kind==='motor',main=p.kind==='hull'||rotor
   const offset=p.mesh.position.clone().sub(com)
   const w=p.rotation,v=e.spin.clone().cross(offset)
   v.addScaledVector(e.velocity,.913).addScaledVector(p.kick,scale)
   // Set inherited velocities BEFORE integration. CCD and inertia tensors
   // then resolve the first contact, secondary strikes and mutual rebounds.
   const shape=rotor?RP.ColliderDesc.cylinder(1.22,4.48):
    RP.ColliderDesc.cuboid(Math.max(.04,size.x),Math.max(.04,size.y),Math.max(.04,size.z))
   rig.add(p.mesh)
   makeBody(p,shape,27936*p.weight/sumMass,v,w,main?.087:.19,main?.26:.41,main?0x00020003:0x00040001,rotor?.23:.115)
  }
  // Pressure frames and motor mounts are loaded until the corresponding
  // lattice tears or a measured contact impulse shears their spot welds.
  const frames=all.filter(p=>p.kind==='hull')
  const weld=(a,b,mid,index,limit)=>{
   const j=RP.JointData.fixed(mid.clone().sub(a.pivot),identity,mid.clone().sub(b.pivot),identity)
   const link=world.createImpulseJoint(j,a.body,b.body,true)
   link.setContactsEnabled(false)
   joints.push({a,b,link,index,limit})
  }
  for(let i=1;i<frames.length;i++)weld(frames[i-1],frames[i],vec(0,.12,cuts[i]),i,9.6+random()*4.1)
  for(const b of all)if(b.kind==='motor'){
   const aft=b.pivot.z>0,side=b.pivot.x>0
   b.index=6+(side?2:0)+(aft?1:0)
   weld(frames[aft?5:1],b,vec(side?6.38:-6.38,-2.85,b.pivot.z),b.index,7.83)
  }
  for(const b of all)soft.bind(b.mesh)
  soft.skin()
  eject(e)
  // Fixed lights illuminate only the surfaces close to the impact site.
  fx.ignite(e.point,e.normal,1)
  const nearest=all.filter(p=>p.kind!=='trim')
   .sort((a,b)=>a.mesh.position.distanceToSquared(e.point)-b.mesh.position.distanceToSquared(e.point))
  for(const p of nearest.slice(0,4)){
   p.hot=1+random()*1.8
   // Drive subsequent fire and smoke with the actual trajectories of the
   // ruptured tanks. No hot spots stay suspended at a midair collision.
   p.flare=clock+6+random()*4
  }
  hull.visible=false;focus.copy(centre)
 }
 function contact(a,b,began){
  if(!began)return
  const p=touching.get(a)||touching.get(b)
  if(!p||p.shard||p.impactCooldown>0)return
  const other=world.getCollider(p.col.handle===a?b:a)
  if(!other)return
  let hit
  world.contactPair(p.col,other,m=>{
   const count=m.numSolverContacts()
   if(!count)return
   const q=vec()
   for(let i=0;i<count;i++)q.add(m.solverContactPoint(i))
   q.multiplyScalar(1/count)
   const normal=vec().copy(m.normal())
   if(normal.dot(p.prev.clone().sub(q))<0)normal.negate()
   const velocity=p.spin.clone().cross(q.clone().sub(p.prev)).add(p.v)
   if(other.parent())velocity.sub(other.parent().velocityAtPoint(q))
   const speed=-velocity.dot(normal)
   if(!hit||speed>hit.speed)hit={point:q.add(centre),normal,speed,velocity}
  })
  if(!hit||hit.speed<3.5)return
  p.impactCooldown=.15
  stats.contacts++
  const force=hit.speed*p.m
  if(p.index!==undefined&&hit.speed>5.35){
   const spin=quat().copy(p.body.rotation()).invert()
   const local=hit.point.clone().sub(centre).sub(p.prev).applyQuaternion(spin).add(p.pivot)
   const axis=hit.normal.clone().applyQuaternion(spin)
   soft.hit(local,axis,Math.min(hit.speed*.63,48),.21*force*hit.speed,p.index)
  }
  // Breaking the welds after the solver step keeps events read-only.
  for(const s of joints)if(p===s.a||p===s.b){
   if(hit.speed>s.limit)s.yielded=true
  }
  if(force>1600&&strikes.length<9)strikes.push(hit)
 }
 function substep(){
  for(const p of pieces){
   if(p.shard)continue
   p.impactCooldown-=stepSize
   p.v.copy(p.body.linvel());p.spin.copy(p.body.angvel());p.prev.copy(p.body.translation())
  }
  world.step(events);events.drainCollisionEvents(contact)
  for(const p of pieces){
   if(p.shard||p.body.isSleeping())continue
   const change=temp.copy(p.body.linvel()).sub(p.v).length()
   stats.peakG=Math.max(stats.peakG,change/(stepSize*9.81))
   // CCD can generate a violent reversal when a long chain of fixed
   // joints is jammed. Compare the shock at *both* ends of the mount so
   // common deceleration cannot strip the entire airframe at once.
   if(change>81&&temp.copy(p.body.linvel()).lengthSq()>52**2)for(const j of joints)if(p===j.a||p===j.b){
    const peer=p===j.a?j.b:j.a
    const shear=temp.copy(p.body.linvel()).sub(p.v).sub(peer.body.linvel()).add(peer.v).length()
    if(shear>j.limit*2.4)j.yielded=true
   }
  }
  soft.solve();soft.solve()
  for(let i=joints.length-1;i>=0;i--){
   const j=joints[i]
   const seam=soft.seams[j.index]
   if(j.yielded||seam.tears>=2||seam.peak>.219){
    soft.release(j.index)
    world.removeImpulseJoint(j.link,true);stats.broken++
    joints.splice(i,1)
   }
  }
  for(const hit of strikes){
   const strength=clamp(hit.speed*.022,.16,.81)
   fx.scatter(hit.point,hit.normal,hit.velocity,strength)
   if(hit.speed>19&&fx.fuel>0)fx.ignite(hit.point,hit.normal,strength*.64)
   if(hit.point.y<.14&&hit.speed>14)fx.mark(hit.point,up,strength*3.68)
  }
  strikes.length=0
 }
 function sync(dt){
  let mass=0;sum.set(0,0,0)
  for(const p of pieces){
   const obj=p.mesh
   obj.position.copy(p.body.translation()).add(centre)
   obj.quaternion.copy(p.body.rotation())
   if(p.shard){
    obj.updateMatrix();p.instances.setMatrixAt(p.slot,obj.matrix)
    p.instances.instanceMatrix.needsUpdate=true
    continue
   }
   if(p.kind==='hull'){
    sum.addScaledVector(obj.position,p.m);mass+=p.m
   }
   if(p.hot>0&&clock>(p.shed||0)){
    p.shed=clock+.058+random()*.04
    const q=temp.copy(obj.position);q.y+=p.kind==='hull'?2.42:1.08
    fx.trail(q,p.v,p.hot)
   }
   if(p.hot>0)p.hot-=dt*.4
   if(p.flare>clock&&clock>2.4&&clock>(p.shroud||0)){
    p.shroud=clock+.115+random()*.12
    const at=temp.copy(obj.position)
    at.y+=p.kind==='hull'?2.74:1.1
    fx.trail(at,p.v,Math.min(p.flare-clock,.61+.36*random()))
   }
  }
  sum.divideScalar(mass)
  focus.lerp(sum,1-Math.exp(-dt*11))
  const light=clamp(.89-clock*.47,.028,1)*(1+Math.sin(clock*54)*.24)
  for(const mat of sinks)mat.color.setRGB(light,light*.77,light*.54)
  pavement(focus.x,focus.z)
 }
 // Two inexpensive instanced cloud passes and one streak pass. Exposed
 // battery cells vent hot gas. The plume inherits momentum, then rises as
 // the carrier shreds lose speed. Particles never steer the rigid bodies.
 function effects(){
  // A smoky previous graze must not change the fracture impulse sequence.
  let visualSeed=6703
  const random=()=>(visualSeed=Math.imul(visualSeed,1664525)+1013904223>>>0)/4294967296
  const signed=()=>random()*2-1,jitter=()=>vec(signed(),signed(),signed()).normalize()
  const haze=[],fire=[],arcs=[],sources=[]
  let fuel=5
  const width=128,bytes=new Uint8Array(width*width)
  const hash=(a,b)=>{
   let k=Math.imul(a,374761393)+Math.imul(b,668265263)
   k=Math.imul(k^k>>>13,1274126177)
   return ((k^k>>>16)>>>0)/4294967295
  }
  const noise=(x,y)=>{
   const a=Math.floor(x),b=Math.floor(y)
   let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v)
   return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1))
  }
  for(let i=0;i<bytes.length;i++){
   const x=i%width/width,y=(i/width|0)/width
   let val=0
   for(let n=0;n<6;n++)val+=.46*Math.pow(.53,n)*noise(12+x*(4<<n),31+y*(4<<n))
   bytes[i]=255*val
  }
  const ash=keep(new T.DataTexture(bytes,width,width,T.RedFormat))
  ash.minFilter=ash.magFilter=T.LinearFilter;ash.needsUpdate=true
  const quad=keep(new T.PlaneGeometry(2,2))
  function instances(count,name,hot,streak){
   const geo=keep(new T.InstancedBufferGeometry())
   geo.index=quad.index
   geo.setAttribute('position',quad.attributes.position)
   geo.instanceCount=0
   const coords=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
   const param=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
   geo.setAttribute('loc34',coords);geo.setAttribute('attr34',param)
   const mat=keep(new T.ShaderMaterial({
    uniforms:{ash34:{value:ash}},transparent:true,depthWrite:false,blending:hot?T.AdditiveBlending:T.NormalBlending,
    defines:{HOT:hot?1:0,STREAK:streak?1:0},side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
    attribute vec4 loc34,attr34;
    varying vec2 uv34;
    varying vec4 q34;
    void main(){
     vec4 p=modelViewMatrix*vec4(loc34.xyz,1.);
     uv34=position.xy;q34=attr34;
     #if STREAK == 1
      vec4 tail=modelViewMatrix*vec4(attr34.xyz,1.);
      vec2 axis=p.xy-tail.xy;
      vec2 width=vec2(axis.y,-axis.x)/max(.0001,length(axis));
      p=mix(tail,p,position.y*.5+.5);
      p.xy+=width*position.x*loc34.w;
     #else
      vec2 sc=vec2(cos(attr34.x),sin(attr34.x));
      vec2 v=mat2(sc.x,sc.y,-sc.y,sc.x)*position.xy;
      p.xy+=loc34.w*v*vec2(1.,attr34.w);
     #endif
     gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`
    uniform sampler2D ash34;
    varying vec2 uv34;
    varying vec4 q34;
    void main(){
     #if STREAK == 1
      float a=(1.-abs(uv34.x))*(.52+.48*uv34.y);
      gl_FragColor=vec4(7.3,2.9,.48,a*q34.w);
     #else
      float n=texture2D(ash34,uv34*.5+.5).r;
      float dist=length(uv34);
      float density=1.-smoothstep(.04,.98,dist+.78*(n-.49));
      density*=1.-smoothstep(.78,1.,dist);
      #if HOT == 1
       float heat=smoothstep(.03,.71,density)*(.54+n*.79);
       vec3 flame=mix(vec3(2.95,.08,.004),vec3(5.1,1.49,.24),heat);
       gl_FragColor=vec4(flame,density*q34.y*heat);
      #else
       float soft=smoothstep(0.,1.,n+.6*uv34.y);
       vec3 soot=mix(vec3(.021,.023,.027),vec3(.176,.164,.149),soft);
       soot+=vec3(.67,.122,.018)*q34.z*(1.-n);
       gl_FragColor=vec4(soot,density*q34.y);
      #endif
     #endif
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`
   }))
   const obj=new T.Mesh(geo,mat)
   obj.name=name;obj.frustumCulled=false;obj.renderOrder=hot?13:12
   rig.add(obj)
   return list=>{
    const n=geo.instanceCount=Math.min(list.length,count)
    for(let i=0;i<n;i++){
     const p=list[i],f=p.t/p.life
     coords.setXYZW(i,p.x.x,p.x.y,p.x.z,p.width*(streak?1:1+f*(hot?.61:1.54)))
     if(streak)param.setXYZW(i,p.tail.x,p.tail.y,p.tail.z,Math.min(1,3*(1-f)))
     else param.setXYZW(i,p.angle+p.t*p.spin,p.strength*(1-f)*(hot?1:Math.min(1,p.t*8)),Math.exp(-p.t*4.1),p.stretch)
    }
    coords.needsUpdate=param.needsUpdate=true
   }
  }
  const smoke=instances(224,'Fuel / rolling smoke',false,false)
  const flames=instances(128,'Fuel / expelled flame',true,false)
  const sparks=instances(460,'Shredded metal / incandescent streaks',true,true)
  const lamp=new T.PointLight(0xff661c,0,55,1.75);rig.add(lamp)
  let intensity=0
  const light=(x,power)=>{
   if(power>=intensity){
    lamp.position.copy(x);intensity=power
   }
  }
  const cloud=(list,x,v,life,width,strength,stretch=1)=>{
   if(list.length>=(list===haze?224:128))list.shift()
   list.push({x:x.clone(),v,life,width,strength,t:0,angle:random()*6.28,spin:signed()*1.41,stretch})
  }
  function trail(x,v,power){
   const ashPos=x.clone().addScaledVector(jitter(),.81)
   const y=clamp(power,.16,1.8)
   cloud(haze,ashPos,v.clone().multiplyScalar(.19).addScaledVector(up,1.7+random()*2.2),
    1.31+random()*1.87,(1.82+random()*1.6)*y,.62+random()*.21)
   if(power>.22){
    cloud(fire,x,v.clone().multiplyScalar(.39).addScaledVector(jitter(),4.12).addScaledVector(up,5.01),
     .24+random()*.29,(.79+random()*1.27)*y,.61,1.45)
    light(x,166*power)
   }
  }
  const scorch=keep(new T.CircleGeometry(1,24))
  const burn=keep(new T.MeshBasicMaterial({color:0x22160e,transparent:true,opacity:.76,depthWrite:false,
   side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}))
  function mark(x,n,size){
   if(marks.length>8)marks.shift().removeFromParent()
   if(x.y>1&& !r.city.hit(x.x-n.x*.2,x.y-.14-n.y*.2,x.z-n.z*.2,.14,.14,.28))return
   const patch=new T.Mesh(scorch,burn)
   patch.name='Scorch';patch.scale.set(size,size*.72,1)
   patch.position.copy(x).addScaledVector(n,.034)
   if(x.y<.81&&n.y>.9)patch.position.y=.026
   patch.quaternion.setFromUnitVectors(vec(0,0,1),n)
   rig.add(patch);marks.push(patch)
  }
  function scatter(x,n,v,s){
   const tangent=v.clone().addScaledVector(n,-n.dot(v)).multiplyScalar(.51)
   const count=Math.floor(18+165*s)
   if(arcs.length+count>460)arcs.splice(0,arcs.length+count-460)
   for(let i=0;i<count;i++){
    const d=jitter()
    d.addScaledVector(n,Math.max(.08,-1.51*d.dot(n)))
    const origin=x.clone().addScaledVector(d,.02+random()*s*3.1)
    origin.y=Math.max(.035,origin.y)
    const vel=d.multiplyScalar((7+48*random())*(.51+.49*s)).add(tangent)
    arcs.push({x:origin,v:vel,tail:origin.clone(),t:0,life:.27+random()*.99,width:.019+random()*.066})
   }
   light(x,141+1520*s)
   for(let i=0;i<3+5*s;i++)
    cloud(haze,x,jitter().multiplyScalar(8+3*s).addScaledVector(n,4).addScaledVector(up,2),
     1.43+random()*.9,.84+s*2.01,.78)
  }
  function ignite(point,n,s){
   fuel--
   const x=point.clone().addScaledVector(n,.7)
   sources.push({x,n:n.clone(),life:point.y<.28?1.95+s*1.48:.31+s*.42,s,next:0})
   light(x,13530*s)
   mark(point,n,s*6.84)
   for(let i=0;i<28*s;i++){
    const d=jitter().addScaledVector(n,.37)
    const q=x.clone().addScaledVector(d,s*1.44)
    cloud(fire,q,d.multiplyScalar(random()*18+3).addScaledVector(up,3.1),
     random()*.72+.32,(random()*3.8+1.58)*s,.58+random()*.41,1.24)
   }
  }
  function step(dt){
   for(let i=sources.length-1;i>=0;i--){
    const s=sources[i];s.life-=dt;s.next-=dt
    if(s.life<=0){sources.splice(i,1);continue}
    if(s.next<=0){
     s.next=.047
     trail(s.x,s.n,s.s*Math.min(2,s.life*1.31))
    }
   }
   for(const list of [arcs,haze,fire])for(let i=list.length-1;i>=0;i--){
    const p=list[i]
    p.t+=dt
    if(p.t>=p.life){list[i]=list.at(-1);list.pop();continue}
    const streak=list===arcs
    p.v.multiplyScalar(Math.exp(-dt*(streak?.61:.79)))
    p.v.y+=dt*(streak?-9.81:5.42);p.v.x+=dt*(streak?0:2.4)
    if(streak)p.tail.copy(p.x).addScaledVector(p.v,-.031)
    p.x.addScaledVector(p.v,dt)
    if(p.x.y<.015){
     p.x.y=.015;p.v.y=Math.abs(p.v.y)*.36
    }
   }
   smoke(haze);flames(fire);sparks(arcs)
   intensity*=Math.exp(-dt*5.61);lamp.intensity=intensity*(1+.11*Math.sin(clock*51))
  }
  return {step,scatter,ignite,trail,mark,get fuel(){return fuel}}
 }
 function impact(e){
  if(dead||burst)return
  if(!fx){
   scene.add(rig);fx=effects()
   wasVisible=hull.visible
  }
  hull.updateWorldMatrix(true,true)
  hull.getWorldPosition(centre);hull.getWorldQuaternion(baseQ)
  stats.energy+=e.energy;stats.impacts++
  if(!soft)soft=lattice()
  const local=hull.worldToLocal(e.point.clone()),axis=e.normal.clone().applyQuaternion(baseQ.clone().invert())
  soft.hit(local,axis,e.speed,e.energy)
  if(e.fatal)soft.clear()
  else if(!restore.size)soft.bind(hull)
  fx.scatter(e.point,e.normal,e.velocity,clamp(e.speed*.018,.16,1))
  if(e.fatal){
   burst=true;clock=0
   breakup(e)
  }else{
   fx.mark(e.point,e.normal,clamp(e.speed*.106,.39,2.52))
   if(e.speed>7.6){
    const local=hull.worldToLocal(e.point.clone()).multiplyScalar(.993)
    vents.push({local,life:clamp(e.speed*.17,.66,3.9),next:0})
    if(vents.length>3)vents.shift()
   }
  }
  fx.step(0)
 }
 function step(dt){
  if(dead||!fx)return
  if(burst){
   hull.visible=false
   acc+=dt
   while(acc+1e-9>=stepSize){substep();acc-=stepSize;clock+=stepSize}
   sync(dt)
  }else{
   soft.advance(dt)
   clock+=dt
   for(let i=vents.length-1;i>=0;i--){
    const v=vents[i]
    v.life-=dt;v.next-=dt
    if(v.life<0){vents.splice(i,1);continue}
    if(v.next<0){
     v.next=.087
     fx.trail(hull.localToWorld(temp.copy(v.local)),r.nj34?.v||up,Math.min(.45,v.life*.24))
    }
   }
  }
  soft.skin()
  fx.step(dt)
  stats.age=clock
 }
 function dispose(){
  if(dead)return
  dead=true
  rig.removeFromParent()
  soft?.clear();soft=null
  if(burst)hull.visible=wasVisible
  for(const a of owned)a.dispose()
  owned.clear();pieces.length=0;touching.clear();restore.clear();joints.length=0
  world?.free();events?.free()
 }
 return {impact,step,dispose,focus,stats,sample35(){return (soft??=lattice()).sample()}}
}
