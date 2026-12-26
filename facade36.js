// South Port / failure of non-load-bearing wall bays. The city keeps core
// colliders intact. A bounded set of world-space cuts removes both the lit
// shell and its shadow. Structural details remain when the lot streams back.
function normalizeScars36(value){
 if(!Array.isArray(value))return []
 const out=[]
 for(const s of value.slice(-8)){
  if(!s||!['x','y','z','nx','ny','nz','radius','energy','speed','seed'].every(k=>Number.isFinite(s[k])))continue
  const {x,y,z,nx,ny,nz,radius,energy,speed,seed}=s
  if(Math.max(Math.abs(x),Math.abs(z))>1e8||y<1||y>660||radius<.3||radius>11||
    speed<0||speed>350||energy<0||energy>1e9||!Number.isInteger(seed)||seed<0||seed>4294967295||
    ![nx,ny,nz].every(Number.isInteger)||Math.abs(nx)+Math.abs(ny)+Math.abs(nz)!==1)continue
  out.push({x,y,z,nx,ny,nz,radius,speed,energy,seed,deck:!!s.deck,secondary:!!s.secondary})
 }
 return out
}

function facade36(r){
 const V=T.Vector3,vec=(...a)=>new V(...a),cl=(v,a,b)=>Math.min(b,Math.max(a,v))
 const unit=vec(0,1,0),records=r.d.scars36=normalizeScars36(r.d.scars36)
 const stats={active:0,spawned:0,rebounds:0,secondary:0,clock:0,shedKg:0}
 const count={value:0},cuts={value:Array.from({length:8},()=>new T.Vector4())}
 const attached=new WeakSet(),root=new T.Group()
 root.name='South Port / structural response'
 r.sc.add(root)
 // Use the same world coordinate test in the colour and depth passes. Kept
 // separate from street actors, moving cabs and the remaining interior ribs.
 function patch(m){
  if(attached.has(m))return
  attached.add(m)
  const old=m.onBeforeCompile,cache=m.customProgramCacheKey()
  m.onBeforeCompile=function(shader,renderer){
   old.call(m,shader,renderer)
   shader.uniforms.holeCount36=count
   shader.uniforms.holes36=cuts
   shader.vertexShader='varying vec3 cutPosition36;\n'+shader.vertexShader.replace('#include <project_vertex>',[
    '#include <project_vertex>',
    'vec4 site36=vec4(transformed,1.);',
    '#ifdef USE_INSTANCING',
    'site36=instanceMatrix*site36;',
    '#endif',
    'cutPosition36=(modelMatrix*site36).xyz;'].join('\n'))
   shader.fragmentShader='varying vec3 cutPosition36;\nuniform int holeCount36;\nuniform vec4 holes36[8];\n'+shader.fragmentShader
    .replace('#include <clipping_planes_fragment>',[
     '#include <clipping_planes_fragment>',
     'float coat36=1.;',
     'for(int i36=0;i36<8;i36++){',
     ' if(i36>=holeCount36) break;',
     ' vec4 hole36=holes36[i36]; vec3 q36=cutPosition36-hole36.xyz;',
     ' q36.y*=1.21; float d36=dot(q36,q36); float s36=hole36.w*hole36.w;',
     ' if(d36>2.3*s36)continue;',
     ' vec3 c36=floor(q36*vec3(1.73,1.15,1.73));',
     ' float chip36=fract(dot(fract(c36*.197),c36.yzx+4.869));',
     ' float t36=d36/s36+.21*(chip36-.5);',
     ' if(t36<1.) discard;',
     ' coat36=min(coat36,.053+.947*smoothstep(1.08,2.04,t36));',
     '}'].join('\n'))
    .replace('#include <opaque_fragment>','outgoingLight*=coat36;\n#include <opaque_fragment>')
  }
  m.customProgramCacheKey=()=>cache+'/SouthPort36'
  m.needsUpdate=true
 }
 const depth=r.own(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}))
 patch(depth)
 function fit(mesh){
  if(!mesh.isMesh)return
  if(Array.isArray(mesh.material))mesh.material.forEach(patch)
  else patch(mesh.material)
  if(mesh.castShadow)mesh.customDepthMaterial=depth
 }
 const box=r.own(new T.BoxGeometry()),tri=r.own(new T.TetrahedronGeometry(.63))
 const steel=r.own(new T.MeshStandardMaterial({metalness:.41,roughness:.64}))
 const bulb=r.own(new T.MeshBasicMaterial({color:0xffffff}))
 const glass=r.own(new T.MeshStandardMaterial({roughness:.12,metalness:.37,emissive:0x243e52,emissiveIntensity:.42}))
 function batch(name,g,m,n){
  const b=r.own(new T.InstancedMesh(g,m,n))
  b.name=name;b.count=0;b.visible=false;b.frustumCulled=false
  b.receiveShadow=m!==bulb
  b.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(b)
  return b
 }
 const frames=batch('Exposed floors and hangers',box,steel,2400),lamps=batch('Severed service lamps',box,bulb,340)
 const chips=batch('Window shards',tri,glass,192),slabs=batch('Detached cladding',box,steel,192)
 const arcs=batch('Welding arc',box,bulb,192)
 const obj=new T.Object3D(),col=new T.Color(),rot=new T.Quaternion()
 const draw=(m,p,w,h,d,q,hex,gain=1)=>{
  if(m.count>=m.instanceMatrix.count)return
  obj.position.copy(p);obj.scale.set(w,h,d);obj.quaternion.copy(q);obj.updateMatrix()
  m.setMatrixAt(m.count,obj.matrix)
  m.setColorAt(m.count++,col.setHex(hex).multiplyScalar(gain))
 }
 const sync=m=>{
  m.visible=!!m.count
  if(!m.visible)return
  m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
 }
 const stream=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function frame(s){
  const o=vec(s.x,s.y,s.z),n=vec(s.nx,s.ny,s.nz),right=n.y?vec(1,0,0):unit.clone().cross(n)
  const up=n.clone().cross(right),q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,n))
  const at=(u,v,w)=>o.clone().addScaledVector(right,u).addScaledVector(up,v).addScaledVector(n,w)
  return {n,right,up,q,at,o}
 }
 function skeleton(s){
  const {q,at}=frame(s),R=s.radius,rand=stream(s.seed)
  const slab=(u,v,w,x,y,z,c)=>draw(frames,at(u,v,w),x,y,z,q,c)
  const line=(p,b,width,color,light=0)=>{
   const a=at(...p),end=at(...b),v=end.clone().sub(a)
   const len=v.length()
   if(len<.002)return
   rot.setFromUnitVectors(unit,v.normalize())
   draw(light?lamps:frames,a.lerp(end,.5),width,len,width,rot,color,light||1)
  }
  const metal=0x455563,copper=0xb37552,coal=0x111b24
  // Solid wall bays expose slab edges, overhead ducts and strips of
  // surviving office light. A pierced cantilever has no room behind it.
  if(!s.deck){
   const depth=cl(.68*R,.8,5.47)
   slab(0,0,-depth,2.12*R,1.8*R,.18,0x06121a)
   const floors=Math.max(1,Math.round(R*.42))
   for(let k=0;k<floors;k++){
    const y=(2*k/floors-1)*R*.79,h=R*1.58/floors
    const cut=R*Math.sqrt(Math.max(.1,1-(y/R)**2))
    slab(0,y,-depth*.58,cut*2,.17,depth*.79,metal)
    slab(0,y+.14,-depth*.22,cut*1.79,.11,.14,0x80868a)
    for(let j=-2;j<=2;j++){
     const X=j*cut*.39
     slab(X,y+h*.5,-depth*.84,.14,h,.26,0x49565a)
     slab(X,y+.17,-depth*.63,cut*.3,.32+rand()*.46,.63,coal)
     if(rand()>.56||j===-1){
      const bar=rand()>.63?0x66bcef:0xff9a40
      line([X-R*.13,y+h*.79,-depth*.71],[X+R*.08,y+h*.79,-depth*.71],.085,bar,2.66)
      slab(X,y+h*.76,-depth*.8,.23*R,.26,.1,bar)
     }
    }
    for(const side of [-1,1]){
     const x=cut*side
     line([x,y,-.6],[x*.63,y-.15,-.04],.16,metal)
     line([x*.63,y-.15,-.04],[x*.41,y-.65,rand()],.14,copper)
    }
   }
   // Jagged, partly attached sections at the outer edge of the cut.
   for(let i=0;i<25;i++){
    const a=i*Math.PI*2/25,u=Math.cos(a),v=Math.sin(a)*.815
    line([u*R*1.04,v*R*1.04,-.12],[u*R*.87,v*R*.87,-depth*.89],R*.27,i%3?coal:metal)
    line([u*R*1.04,v*R*1.04,.12],[u*R*.87,v*R*.87,-depth*.19],.14,0x857e74)
   }
  }else{
   // I-beams cut short inside the deck; ruptured joists hang below it.
   for(const side of [-1,1])for(let i=0;i<5;i++){
    const x=side*(.47+i*.079)*R
    const reach=R*(1.08-.66*Math.abs(x/R))
    const bend=.17+rand()*.9
    line([x,-.65,-reach],[x,-.65-bend,-reach*.35],.21,metal)
    line([x,-.65-bend,-reach*.35],[x*.91,-bend*1.71,.09],.11,copper)
    if(i===1)line([x,.28,-reach],[x,.33,-reach*.61],.12,0xff5429,3)
   }
  }
  const count=R>4?19:9
  for(let i=0;i<count;i++){
   const a=rand()*Math.PI*2,x=Math.cos(a),y=Math.sin(a)*.84
   const u=s.deck?(i%2?1:-1)*R*.75:x*R,v=s.deck?-.34:y*R,w=s.deck?-R*.71:.05
   const len=R*(.15+rand()*.48)
   const A=[u,v,w],B=[u*.91,v-.27,w+.31],C=[u*.85+rand()*.24,v-len,w+.38]
   const thickness=i%3?.042:.089
   line(A,B,thickness,i%3?metal:copper);line(B,C,thickness,i%2?metal:copper)
   if(i%4===0)line(C,[C[0]+.11,C[1]-.18,C[2]],.06,0xff6a29,3.1)
   if(!s.deck){
    const size=.27+rand()*.52
    const base=[u*1.014,v*1.014,.42]
    const end=[u*1.11+y*.22,v*1.08+x*.14,.44]
    line(base,end,.032,0x898c84)
    line(end,[end[0]+x*size,end[1]+y*size*.6,.44],.019,0xc3ddda)
   }
  }
 }
 function rebuild(){
  frames.count=lamps.count=0
  count.value=records.length
  records.forEach((s,i)=>{
   cuts.value[i].set(s.x,s.y,s.z,s.radius)
   skeleton(s)
  })
  sync(frames);sync(lamps)
 }
 rebuild()
 // Find the face on the game's own prisms. Nightjar reports the centre
 // of the first contacting hull box, which can overhang a corner by metres.
 function surface(event,secondary){
  const pt=event.point,axis=event.normal
  if(!pt||pt.y<2||pt.y>650||!axis)return null
  const dir=Math.abs(axis.y)>.72?1:Math.abs(axis.x)>Math.abs(axis.z)?0:2
  const n=vec().setComponent(dir,Math.sign(axis.getComponent(dir))||1)
  const a=Math.round(pt.x/block28),b=Math.round(pt.z/block28),p=parcel28(a,b)
  const prisms=[]
  if(p.id>=0){
   const lot=r.city.display.get(p.id)
   if(!lot)return null
   prisms.push(...lot.bounds)
  }else{
   prisms.push([0,0,20.5,20.5,12.45,0],[0,0,p.w+.7,p.d+.7,p.height+8,0])
   prisms.push(...bays35(p))
   for(const sign of [-1,1]){
    const h=11+seed28(a,b,67+sign)*Math.min(41,p.height*.35)
    prisms.push([27*sign,-6,9.58,22.9,h+2,0],[27*sign,-12,7.36,10.26,h+8.13+seed28(a,b,74+sign)*Math.min(60,p.height*.45),0])
   }
  }
  let best=null,dist=secondary?2.6:10.1
  for(const [dx,dz,w,d,hi,lo] of prisms){
   if(w<1||d<1||hi<=lo)continue
   const X=p.x+dx,Z=p.z+dz
   const q=vec(cl(pt.x,X-w,X+w),cl(pt.y,lo,hi),cl(pt.z,Z-d,Z+d))
   q.setComponent(dir,[X+n.x*w,n.y>0?hi:lo,Z+n.z*d][dir])
   const depth=Math.abs(q.getComponent(dir)-pt.getComponent(dir))
   if(depth>(secondary?1.68:1.13))continue
   const delta=q.distanceTo(pt)+depth*.5
   if(delta>=dist)continue
   dist=delta
   // Lantern Garage's octagonal landing crown sits inside rectangular
   // flight probes. Seat damaged sections on the proper end caps.
   const garage=p.id===0&&lo===66&&hi===72
   if(garage){
    const theta=Math.atan2(dx,dz),c=Math.cos(theta),s=Math.sin(theta)
    const across=cl(q.x*c-q.z*s,-3.52,3.52),end=dx*dz&&Math.min(Math.abs(dx),Math.abs(dz))>2?25:29
    q.x=s*end+c*across
    q.z=c*end-s*across
    q.y=70.19
   }
   const deck=garage||hi-lo<6||!!n.y
   const extent=n.x?d:n.z?w:Math.min(w,d)
   // Keep cuts within the real lip. Taller wall cuts can span two floors.
   const maxSize=garage?4.2:Math.min(8.65,Math.max(.65,extent*.88),deck?5.33:(hi-lo)*.42)
   best={q,n,deck,maxSize}
  }
  return best
 }

 // Local detached fragments. Rates and velocities use metres / seconds.
 // The fixed-step integrator sweeps points expanded by a fragment radius
 // against live street and facade prisms, including the elevated lines.
 const bits=[],basis=new T.Quaternion(),temporary=vec(),axis=vec()
 let acc=0
 function blocked(x,y,z,d){
  return y<d||r.city.hit(x,y-d,z,d,d,d*2)
 }
 function shed(s,e){
  const {n,right,up,at}=frame(s),R=s.radius,rand=stream(s.seed^245)
  const v0=e.velocity||vec(),tangent=v0.clone().addScaledVector(n,-v0.dot(n)).clampLength(0,36)
  const size=cl(.14+R*.156,.22,1)
  const speed=cl(Math.sqrt(s.energy/1e6)*2.8,2.3,18.4)
  const count=Math.min(192-bits.length,Math.floor((s.secondary?37:135)*size+9))
  const side=()=>rand()*2-1
  for(let i=0;i<count;i++){
   const plate=i%6===0,spark=!plate&&i%4===1
   const t=rand()*Math.PI*2,f=Math.sqrt(rand()),u=Math.cos(t)*f,v=Math.sin(t)*f
   const L=(.25+rand()**2*1.66)*size
   const h=plate?L*(.36+rand()*.42):spark?.08:L*.34
   const w=plate?L:spark?.042:L*.69,d=plate?.09+rand()*.2:spark?.04:.08
   const p=at(u*R*.96,v*R*(s.deck?.16:.74),.43+rand()*.21)
   const scale=cl(h*.47,.032,.43)
   // Push a loose piece clear of the intact structure at its release point.
   let escape=0
   while(escape<16&&blocked(p.x,p.y,p.z,scale)){p.addScaledVector(n,.29);escape++}
   if(escape>=16)continue
   const v3=n.clone().multiplyScalar(.7+speed*(.39+rand()*.89))
   v3.addScaledVector(right,(u+side()*.36)*speed*.72)
   v3.addScaledVector(up,(v+.27+side()*.48)*speed*.63)
   v3.addScaledVector(tangent,plate?.28:.44)
   if(plate)v3.multiplyScalar(.67)
   if(spark)v3.multiplyScalar(1.31)
   const spin=vec(side(),side(),side()).normalize(),omega=side()*(plate?7:16)
   const q=new T.Quaternion().setFromAxisAngle(spin,side()*Math.PI)
   const hex=plate?[0x48647b,0x879baa,0xb9a791,0x4c413a,0x374655][i/6%5]:spark?0xff9635:rand()<.46?0x699bb8:0xe6faff
   const mass=w*h*d*(plate?1780:spark?0:260)
   const life=spark?.22+rand()*.94:cl(Math.sqrt(p.y*.29)+4+rand()*2.5,6,19)
   bits.push({p,v:v3,q,spin,omega,w,h,d,hex,scale,mass,life,spark,plate,rest:false,age:0})
   stats.shedKg+=mass;stats.spawned++
  }
  renderBits()
 }
 const dt=1/90
 function advance(b){
  b.age+=dt
  if(b.age>b.life)return false
  if(b.rest)return true
  const p=b.p,v=b.v,rad=b.scale
  const drag=b.plate?.05:b.spark?.51:.23
  v.y-=9.81*dt
  v.multiplyScalar(1/(1+drag*dt*(1+v.length()*.021)))
  b.q.premultiply(basis.setFromAxisAngle(b.spin,b.omega*dt))
  const sub=Math.max(1,Math.ceil(v.length()*dt/.24))
  for(let j=0;j<sub;j++){
   temporary.copy(p).addScaledVector(v,dt/sub)
   if(!blocked(temporary.x,temporary.y,temporary.z,rad)){
    p.copy(temporary)
    continue
   }
   if(b.spark)return false
   // Resolve on the incident axis, retaining tangential momentum. On a
   // corner, choose the fastest incoming component that clears the wall.
   let hit=-1,largest=0
   for(let i=0;i<3;i++){
    const old=temporary.getComponent(i),speed=Math.abs(v.getComponent(i))
    if(speed<largest)continue
    temporary.setComponent(i,p.getComponent(i))
    if(!blocked(temporary.x,temporary.y,temporary.z,rad)){hit=i;largest=speed}
    temporary.setComponent(i,old)
   }
   if(hit===-1)hit=Math.abs(v.y)>=Math.max(Math.abs(v.x),Math.abs(v.z))?1:Math.abs(v.x)>Math.abs(v.z)?0:2
   const normalSpeed=v.getComponent(hit)
   v.multiplyScalar(b.plate?.68:.79)
   v.setComponent(hit,-normalSpeed*(b.plate?.18:.29))
   b.omega*=-.53;stats.rebounds++
   if(hit===1&&normalSpeed<0&&v.length()<.87){
    b.rest=true
    // Settle a slab on its broad side, keeping the centre above the surface.
    if(b.plate){
     b.q.setFromAxisAngle(unit,b.omega*7).multiply(basis.setFromAxisAngle(axis.set(1,0,0),Math.PI*.5))
     p.y=Math.max(b.d*.5,p.y-rad+b.d*.5)
    }
    break
   }
  }
  return true
 }
 function renderBits(){
  slabs.count=chips.count=arcs.count=0
  for(const b of bits){
   const k=cl((b.life-b.age)*2.2,0,1)
   draw(b.plate?slabs:b.spark?arcs:chips,b.p,b.w*k,b.h*k,b.d*k,b.q,b.hex,b.spark?7:1)
  }
  sync(slabs);sync(chips);sync(arcs)
  stats.active=bits.length
 }
 function step(elapsed){
  if(!bits.length||!(elapsed>0))return
  acc+=Math.min(.5,elapsed)
  while(acc+1e-9>=dt){
   stats.clock+=dt;acc-=dt
   let cursor=0
   for(const b of bits)if(advance(b))bits[cursor++]=b
   bits.length=cursor
  }
  renderBits()
 }
 function settle(){
  bits.length=0;acc=0
  renderBits()
  Object.assign(stats,{spawned:0,rebounds:0,secondary:0,clock:0,shedKg:0})
 }
 function hit(e,secondary=false){
  if(!e||e.energy<115000||e.speed<5.4)return null
  const face=surface(e,secondary)
  if(!face)return null
  const {q,n,deck,maxSize}=face
  const energy=cl(e.energy,0,1e9),speed=cl(e.speed,0,350)
  const radius=cl(1.94*Math.pow(energy/1e6,.351),.46,maxSize)
  const s={x:q.x,y:q.y,z:q.z,nx:n.x,ny:n.y,nz:n.z,radius,speed,energy,
   seed:((q.x*3881)^(q.y*5173)^(q.z*16381)^energy)>>>0,deck,secondary}
  const match=records.findIndex(c=>Math.hypot(c.x-q.x,c.y-q.y,c.z-q.z)<(c.radius+radius)*.82)
  if(secondary&&(match>=0||stats.secondary>=3))return null
  if(secondary)stats.secondary++
  // A smaller follow-up strike cannot repair a larger opening.
  if(match>=0){
   const old=records.splice(match,1)[0]
   if(old.radius>radius)records.push(old)
   else records.push(s)
  }else records.push(s)
  if(records.length>8)records.shift()
  rebuild()
  shed(s,e)
  return s
 }
 return {hit,fit,stats,step,settle,records}
}
