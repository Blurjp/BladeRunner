// The Dead Letter courier and its two escorts. Local -Z is the flight direction.
// Individual batches share one indexed geometry per finish and moving assembly.
function interceptor34(escort=false){
 const root=new T.Group(),owned=new Set(),own=x=>(owned.add(x),x)
 root.name=escort?'Harrier / escort':'Kestrel / registry courier'
 const P=Math.PI,axis=new T.Vector3(0,1,0),vector=(...a)=>new T.Vector3(...a)
 const both=[-1,1],paint=escort?0x24465c:0xd4422a,bone=escort?0x839299:0xeadcc0
 const black=0x0d1419,rubber=0x191e25,gun=0x35404d,steel=0x798f9a,brass=0xad6e38
 const hot=escort?0xff3454:0xff6b2d,ice=escort?0xffc467:0x7fffff
 const alloy=typeof map34==='function'?map34('alloy'):null
 function material(name,metalness,roughness,map=null){
  const m=own(new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,map,side:T.DoubleSide}))
  m.name=name
  return m
 }
 const skin=material('Enamel',.43,.33),plate=material('Salt-worn plate',.56,.46,alloy)
 if(alloy){plate.color.setScalar(alloy.colorSpace===T.SRGBColorSpace?3.6:1.66);plate.bumpMap=alloy;plate.bumpScale=.012;skin.bumpMap=alloy;skin.bumpScale=.015}
 const trim=material('Turbine alloy',.68,.3),glass=material('Reinforced cockpit',.57,.087)
 glass.envMapIntensity=2.4
 const light=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide}))
 light.name='Signal lights'
 const batches=new Map(),moving=[]
 const cube=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(1,1,1,16))
 const point=vector(),normal=vector(),color=new T.Color(),matrix=new T.Matrix3(),o=new T.Object3D()
 let parent=root
 function batch(m){
  if(!batches.has(parent))batches.set(parent,new Map())
  const list=batches.get(parent)
  if(!list.has(m))list.set(m,{xyz:[],rgb:[],uv:[],n:[],index:[]})
  return list.get(m)
 }
 function shape(g,c,m){
  const q=batch(m),k=q.xyz.length/3,{position:p,normal:n,uv}=g.attributes
  color.set(c)
  o.updateMatrix();matrix.getNormalMatrix(o.matrix)
  for(let i=0;i<p.count;i++){
   point.fromBufferAttribute(p,i).applyMatrix4(o.matrix)
   normal.fromBufferAttribute(n,i).applyMatrix3(matrix).normalize()
   q.xyz.push(point.x,point.y,point.z);q.n.push(normal.x,normal.y,normal.z)
   q.rgb.push(color.r,color.g,color.b);q.uv.push(uv.getX(i),uv.getY(i))
  }
  for(const j of g.index.array)q.index.push(j+k)
 }
 function box(c,x,y,z,w,h,d,m=skin,rx=0,ry=0,rz=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');shape(cube,c,m)
 }
 function drum(c,x,y,z,r,d,m=trim,rx=P/2){
  o.position.set(x,y,z);o.scale.set(r,d,r);o.rotation.set(rx,0,0);shape(round,c,m)
 }
 function rod(c,a,b,r,m=trim){
  const dir=vector(...b).sub(vector(...a))
  o.position.set(...a).addScaledVector(dir,.5)
  o.scale.set(r,dir.length(),r);o.quaternion.setFromUnitVectors(axis,dir.normalize());shape(round,c,m)
 }
 function face(c,pts,m=skin){
  const q=batch(m),k=q.xyz.length/3
  const a=vector(...pts[0]),n=vector(...pts[1]).sub(a).cross(vector(...pts.at(-1)).sub(a)).normalize()
  color.set(c)
  for(let i=0;i<pts.length;i++){
   q.xyz.push(...pts[i]);q.n.push(n.x,n.y,n.z);q.rgb.push(color.r,color.g,color.b)
   q.uv.push(i===1||i===2?1:0,i<2?0:1)
  }
  for(let i=2;i<pts.length;i++)q.index.push(k,k+i-1,k+i)
 }
 function loft(rows,choose){
  let prev
  for(let j=0;j<rows.length;j++){
   const [z,x,w,u,b,d]=rows[j]
   const a=[[x-w+d,u,z],[x+w-d,u,z],[x+w,u-d,z],[x+w,b+d,z],[x+w-d,b,z],[x-w+d,b,z],[x-w,b+d,z],[x-w,u-d,z]]
   if(prev)for(let i=0;i<8;i++){
    const n=(i+1)%8,[c,m]=choose(i,j)
    face(c,[prev[i],a[i],a[n],prev[n]],m)
   }else face(black,a)
   prev=a
  }
  face(gun,prev.reverse(),trim)
 }
 function vane(s,points,width,c,m=skin){
  const right=points.map(([x,y,z])=>[s*x,y+width/2,z]),left=right.map(([x,y,z])=>[x,y-width,z])
  if(s<0){right.reverse();left.reverse()}
  face(c,right,m);face(black,left.slice().reverse(),plate)
  for(let i=0;i<left.length;i++){
   const j=(i+1)%left.length
   face(i===2?steel:gun,[left[i],right[i],right[j],left[j]],trim)
  }
 }
 loft([[-10.6,0,.76,.05,-.53,.16],[-9.86,0,1.3,.25,-.95,.28],[-7.2,0,2.18,.85,-1.28,.45],[-5.74,0,2.52,1.26,-1.46,.54],
       [-3.6,0,2.8,1.58,-1.5,.66],[.25,0,2.87,1.54,-1.44,.56],[4.52,0,2.46,1.22,-1.38,.47],[7.7,0,1.8,.94,-.97,.39],[8.6,0,1.41,.77,-.65,.26]],
  (i,j)=>i===4||i===3||i===5?[steel,plate]:i===2||i===6?[j<4?rubber:bone]:[j===4||j===7?bone:paint])
 loft([[-8.3,0,.94,.7,.26,.13],[-5.8,0,1.69,1.79,.468,.55],[-3.16,0,1.74,2.44,.95,.56],[-1.3,0,1.48,2.54,1.17,.41],[.84,0,1.02,2.12,1.14,.27],[2.48,0,.64,1.67,.71,.21]],
  (i,j)=>j<4&&i!==4?[0x16455c,glass]:[j===5?bone:paint])
 for(const s of both){
  rod(gun,[s*.812,.74,-8.27],[s*1.16,1.82,-5.8],.065)
  rod(steel,[s*1.16,1.82,-5.8],[s*1.21,2.46,-3.16],.052)
  rod(rubber,[s*1.21,2.46,-3.16],[s*1.11,2.57,-1.29],.081)
  rod(black,[s*1.2,2.48,-3.16],[s*1.78,1.9,-3.16],.042)
  rod(black,[s*1.78,1.9,-3.16],[s*1.78,1.285,-3.56],.044)
  rod(bone,[s*.44,.39,-9.25],[s*.51,.612,-8.24],.056)
  box(ice,s*.58,-.157,-10.639,.266,.112,.103,light)
  box(gun,s*2.63,.11,-1.78,.73,1.05,6.27,plate,0,-s*.068)
  for(let j=0;j<9;j++)box(j===2?brass:rubber,s*(2.84+j*.031),.16,-4.26+j*.43,.158,.725,.113,trim,-.31)
  for(let i=0;i<3;i++){
   box(gun,s*1.02,-1.48,-3.44+i*3.53,1.3,.21,3.22,plate)
   box(ice,s*1.04,-1.598,-4.35+i*3.53,.61,.042,.1,light)
  }
  const offset=escort?2.17:0
  vane(s,[[1.7,.047,-3.79],[2.05,.37,5.8],[7.43,.64,7.82-offset],[7.98,.74,4.68-offset],[4.08,.44,-.02]],.48,paint)
  vane(s,[[2.17,.49,-1.77],[2.1,.79,4.93],[5.7,.91,6.28-offset],[6.26,1,4.56-offset],[3.75,.64,-.3]],.142,steel,plate)
  vane(s,[[2.4,.58,-2.06],[2.3,.64,-1.32],[7.53,1,5.85-offset],[7.7,.94,4.77-offset]],.095,bone)
  vane(s,[[1.51,-.41,-7.64],[1.957,-.33,-4.16],[4.51,-.117,-2.1],[4.64,-.12,-2.85]],.17,bone)
  for(let j=0;j<3;j++)
   rod(j===0?hot:gun,[s*(2.78+.24*j),.41,5.28],[s*(2.88+.23*j),.39,6.18+j*.39],.053,j?trim:light)
  // Cant the vertical stabilisers outboard and inset their split rudders.
  const a=[[3.57,.81,1.44],[3.32,.7,7.95],[4.48,3.84,9.3],[4.81,4.66,8.38],[4.79,4.64,6.3]]
  const fin=(arr,shift)=>arr.map(([x,y,z])=>[s*(x+shift),y*(escort?.73:1),z])
  const port=fin(a,-.14),stbd=fin(a,.14)
  face(paint,s<0?stbd:port)
  face(paint,(s<0?port:stbd).slice().reverse())
  for(let i=0;i<5;i++){const k=(i+1)%5;face(i===3?bone:gun,[port[i],port[k],stbd[k],stbd[i]],trim)}
  for(const side of both){
   const id=[[4.4,3.52,5.03],[4.46,3.64,8.98],[4.61,4.06,8.95],[4.58,3.92,5.56]]
   face(bone,fin(id,side*.193))
  }
  rod(hot,...fin([[4.49,3.877,9.33],[4.82,4.685,8.406]],0),.086,light)
  // Articulated vector nozzles, alternating heat sinks and turbine vanes.
  const x=s*6.07
  loft([[-1.72-offset,x,.71,.68,-.25,.23],[-.51-offset,x,1.13,1.18,-.78,.42],[1.56-offset,x,1.38,1.48,-1.08,.62],
        [4.58-offset,x,1.36,1.58,-1.03,.59],[6.42-offset,x,1.15,1.44,-.9,.54]],
   (i,j)=>i===4?[steel,plate]:j===1?[gun,trim]:j===2||i===0?[paint]:[bone])
  drum(black,x,.22,-1.768-offset,.56,.18)
  drum(gun,x,.22,-1.896-offset,.21,.21)
  for(let j=0;j<12;j++){
   const u=j*P/6
   box(steel,x+.39*Math.cos(u),.22+.39*Math.sin(u),-1.862-offset,.332,.056,.061,trim,0,0,u-.32)
  }
  for(let j=0;j<5;j++)box(gun,x,1.532+j*.014,1.62+j*.44-offset,1.296,.156,.228,trim,-.21)
  box(black,x+s*1.27,.45,2.38-offset,.33,.5,2.54,plate)
  box(hot,x+s*1.446,.45,2.32-offset,.09,.111,2.38,light)
  // Hinges, latch rails, shear tabs and graphite insulators on the clamshells.
  for(let j=0;j<3;j++){
   const zz=2.89+j*1.19-offset
   box(black,x+s*1.36,.134,zz,.088,1.01,1.032,trim)
   box(steel,x+s*1.416,.134,zz,.06,.935,.927,plate)
   for(let k=-1;k<=1;k++)box(j===1&&k===0?brass:steel,x+s*1.46,-.094,zz+.18*k,.055,.28,.046,trim,-.55)
   box(bone,x+s*1.461,.46,zz,.052,.09,.67)
  }
  box(black,x,1.542,4.91-offset,1.36,.142,1.26,trim,.14)
  box(steel,x,1.627,4.91-offset,1.21,.064,1.13,plate,.14)
  for(let j=0;j<6;j++)box(j===4?brass:gun,x,1.753-.022*j,4.52+j*.154-offset,.87,.079,.074,trim,.14)
  for(const n of both){
   rod(rubber,[x+n*.714,1.33,1.14-offset],[x+n*.714,1.62,2.7-offset],.058)
   rod(steel,[x+n*.714,1.62,2.7-offset],[x+n*.714,1.72,4.27-offset],.046)
   rod(black,[x+n*.714,1.72,4.27-offset],[x+n*.69,1.286,5.84-offset],.047)
   for(let j=0;j<5;j++)box(j===1?brass:gun,x+n*.714,1.606+.021*j,2.35+j*.463-offset,.164,.141,.076,trim)
   for(let j=0;j<5;j++)box(j===4?bone:steel,x+n*(1.061+.044*j),.656+.128*j,.054+j*.39-offset,.204,.138,.111,trim)
  }
  // Tail emblems are geometry so they remain legible from the chase camera.
  const yScale=escort?.73:1
  const emblem=(zz,yy,ll,ww,cc)=>{
   const points=[[zz,yy],[zz+ll,yy],[zz+ll+.27*ww,yy+ww],[zz+.27*ww,yy+ww]]
   face(cc,points.map(([z,y])=>[s*(3.65+.36*y-.069*(z-6)),y*yScale,z]),skin)
  }
  emblem(4.43,2.72,3.51,.095,black)
  emblem(4.96,3.086,2.97,.066,black)
  emblem(5.4,3.306,2.67,.175,bone)
  for(let i=0;i<(escort?3:2);i++)emblem(6.34+i*.43,2.01,.24,.57,bone)
  // Split rudders reveal the actuator rods and the counter-rotating brake cams.
  rod(gun,[3.454*s,1.05,7.87],[4.519*s,3.92*yScale,9.22],.073)
  rod(steel,[3.59*s,1.24,8.02],[4.112*s,2.71*yScale,8.73],.046)
  for(let i=0;i<4;i++)
   box(i===1?brass:gun,(3.569+i*.192)*s,(1.18+.53*i)*yScale,8.08+i*.268,.389,.166,.194,trim,.42,.01,-s*.29)
  // Cantilevered side camera and a line of recessed pressure doors.
  box(black,2.248*s,-.08,-6.69,.414,.445,1.036,trim,0,-.21*s)
  drum(gun,2.188*s,-.08,-7.256,.225,.259)
  drum(ice,2.188*s,-.08,-7.389,.158,.047,light)
  for(let i=0;i<7;i++){
   box(black,2.634*s,.94,-1.8+i*.54,.44,.089,.47,trim,.04,0,-.72*s)
   box(i===2?paint:steel,2.68*s,1.01,-1.822+i*.54,.26,.068,.336,plate,.05,0,-.72*s)
   box(i===1?ice:bone,2.745*s,.884,-1.91+i*.54,.121,.066,.061,i===1?light:trim,.05,0,-.72*s)
  }
  for(let i=0;i<9;i++)box(i===0?hot:gun,1.74*s,1.66-.071*i,.48+i*.631,.162,.058,.563,i===0?light:trim,.117)
  for(let i=0;i<3;i++)
   box(i===0?black:steel,1.3*s,1.38-.026*i,2.68+i*.21,.551,.058,.157,trim,.145)
  for(let i=0;i<6;i++){
   box(black,.793*s,1.287-.063*i,5.19+i*.429,.397,.181,.407,plate,.192)
   box(i===3?brass:steel,.793*s,1.402-.063*i,5.19+i*.429,.336,.064,.351,trim,.192)
  }
  for(const i of [-1,1]){
   rod(black,[s*(2.8+i*.17),.4,4.58],[s*(2.8+i*.17),.22,7.06],.147)
   rod(steel,[s*(2.8+i*.17),.22,7.06],[s*(2.5+i*.17),.2,7.86],.098)
   drum(gun,s*(2.5+i*.17),.2,7.932,.191,.35)
   drum(hot,s*(2.5+i*.17),.2,8.15,.112,.11,light)
  }

  parent=new T.Group();parent.name=(s>0?'Starboard':'Port')+' thrust vector'
  parent.position.set(x,.247,6.07-offset);root.add(parent);moving.push(parent)
  drum(black,0,0,.8,1.108,1.6)
  for(let j=0;j<7;j++)drum(j===1?brass:j===5?bone:gun,0,0,.05+j*.224,1.169-j*.011,.136)
  drum(ice,0,0,1.62,.968,.18,light)
  drum(black,0,0,1.72,.621,.07)
  drum(ice,0,0,1.767,.432,.087,light)
  for(let j=0;j<18;j++){
   const a=j*P/9
   box(j%3===0?steel:gun,1.017*Math.cos(a),1.017*Math.sin(a),1.75,.169,.27,.83,trim,0,.21,a)
  }
  parent=root
 }
 rod(black,[-1.17,2.46,-3.16],[1.17,2.46,-3.16],.053)
 rod(steel,[0,1.94,1.32],[0,3.396,2.8],.043)
 box(hot,0,3.36,2.77,.155,.14,.38,light)
 box(black,0,-.018,8.548,2.92,.96,1.06,plate)
 for(let j=-6;j<=6;j++)box(j===0?bone:hot,.208*j,0,9.093,.14,.32,.136,light)
 for(let j=0;j<7;j++)box(j%3===0?bone:gun,0,1.65-j*.079,2.67+j*.581,1.388,.283,.302,trim,-.214)
 for(const [p,list] of batches)for(const [m,q] of list){
  const geometry=own(new T.BufferGeometry())
  for(const [key,data,count] of [['position',q.xyz,3],['normal',q.n,3],['uv',q.uv,2],['color',q.rgb,3]])
   geometry.setAttribute(key,new T.Float32BufferAttribute(data,count))
  geometry.setIndex(q.index);geometry.computeBoundingSphere()
  const mesh=new T.Mesh(geometry,m);mesh.name=root.name+' '+p.name+' '+m.name
  mesh.castShadow=m!==light;mesh.receiveShadow=true;p.add(mesh)
 }
 function step(t,bank=0){
  for(const [i,a] of moving.entries()){
   a.rotation.x=bank*(i?1:-1)*.7-.069+.066*Math.sin(t*2.76+i)
   a.rotation.y=.097*Math.sin(t*.7+i*3.14)
  }
 }
 function dispose(){root.removeFromParent();for(const v of owned)v.dispose();owned.clear()}
 return {root,moving,step,dispose}
}

// A stage only advances on an actual pulse hit or a decoy deployment.
// Pilots can leave the race line and rejoin later. All distances are metres.
function pursuit34(r){
 const root=new T.Group(),owned=new Set(),own=x=>(owned.add(x),x)
 root.name='Dead Letter / pursuit';r.sc.add(root)
 const V=(...a)=>new T.Vector3(...a),pt=p=>V(p.x,p.y,p.z),sin=Math.sin,cos=Math.cos,tau=2*Math.PI
 const limit=(v,l,h)=>Math.min(h,Math.max(l,v)),ease=(v,l,h)=>T.MathUtils.smoothstep(v,l,h)
 const planes=[interceptor34(),interceptor34(true),interceptor34(true)]
 const leader=planes[0].root
 const engine=own(new T.ConeGeometry(1,1,12,1,true).rotateX(Math.PI/2).translate(0,0,.5))
 const lum=(c,a=1)=>own(new T.MeshBasicMaterial({color:c,transparent:true,side:T.DoubleSide,
  opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
 const mesh=(parent,geo,mat,x=0,y=0,z=0)=>{
  const q=new T.Mesh(geo,mat)
  q.position.set(x,y,z);parent.add(q);return q
 }
 const plasma=lum(0x7cf9ff,.57),amber=lum(0xff7331,.59),white=lum(0xf1ffff,.84)
 const burners=[],trails=[]
 for(let j=0;j<planes.length;j++){
  const ship=planes[j],wing=j!==0
  root.add(ship.root);ship.root.scale.setScalar(wing?.54:1)
  for(let i=0;i<2;i++){
   const outlet=ship.moving[i],glow=mesh(outlet,engine,wing?amber:plasma,0,0,1.72)
   const core=mesh(outlet,engine,white,0,0,1.72)
   burners.push([glow,core])
   // Trails keep the previous world positions through a turn or a pitch change.
   const path=own(new T.BufferGeometry()),xyz=new T.BufferAttribute(new Float32Array(25*3),3)
   xyz.setUsage(T.DynamicDrawUsage)
   const rgb=new T.BufferAttribute(new Float32Array(25*3),3),base=new T.Color(wing?0xff6839:0x76ddeb)
   for(let k=0;k<25;k++)rgb.setXYZ(k,...base.clone().multiplyScalar((1-k/24)**2).toArray())
   path.setAttribute('position',xyz);path.setAttribute('color',rgb)
   const line=new T.Line(path,own(new T.LineBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,
    opacity:.9,blending:T.AdditiveBlending})))
   line.frustumCulled=false;root.add(line)
   trails.push({line,xyz,outlet,ship:ship.root,prior:null,stroke:0})
  }
 }
 const ray=own(new T.CylinderGeometry(1,1,1,7)),unit=V(0,1,0)
 function beam(mesh,a,b,radius){
  const d=b.clone().sub(a);mesh.position.copy(a).addScaledVector(d,.5)
  mesh.scale.set(radius,d.length(),radius);mesh.quaternion.setFromUnitVectors(unit,d.normalize())
 }
 const guides=own(new T.BufferGeometry())
 const pathMark=[]
 for(const side of [-1,1]){
  pathMark.push(V(side*5.2,-4,0),V(side*3.2,-4,-2.65))
  pathMark.push(V(side*3.2,-4,-2.65),V(side*3.2,-3.14,-2.65))
 }
 guides.setFromPoints(pathMark)
 const markers=Array.from({length:7},()=>{
  const q=new T.LineSegments(guides,own(new T.LineBasicMaterial({color:0x8bebe8,depthWrite:false,transparent:true})))
  root.add(q);return q
 })
 const ring=own(new T.TorusGeometry(1,.023,5,42)),bead=own(new T.IcosahedronGeometry(1,1))
 const pulses=[mesh(root,ray,white),mesh(root,ray,plasma)]
 const shock=mesh(root,ring,lum(0x8cfcff,.8))
 const missile=mesh(root,bead,lum(0xff441e)),wake=mesh(root,ray,amber),head=mesh(root,bead,white)
 const glow=new T.PointLight(0x80edff,0,39,1.8);root.add(glow)
 let seed=4178
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const sprayMesh=new T.InstancedMesh(ray,lum(0xffb55a),96),helper=new T.Object3D()
 root.add(sprayMesh);sprayMesh.frustumCulled=false;sprayMesh.count=0
 sprayMesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const spray=[]
 function scatter(pos,n,vel,force=1){
  for(let j=0;j<n;j++){
   const age=.31+rnd()*.78,a=rnd()*tau,b=rnd()*2-1
   const v=V(cos(a),b,sin(a)).multiplyScalar((6+rnd()*19)*force).add(vel)
   spray.push({pos:pos.clone(),v,age,ttl:age,w:.031+rnd()*.09})
  }
  while(spray.length>96)spray.shift()
 }
 function sparks(dt){
  let i=0
  for(let j=spray.length-1;j>=0;j--){
   const p=spray[j]
   p.ttl-=dt
   if(p.ttl<=0){spray.splice(j,1);continue}
   p.v.y-=9.81*dt;p.v.multiplyScalar(Math.exp(-dt*.65));p.pos.addScaledVector(p.v,dt)
   const width=p.w*p.ttl/p.age
   helper.position.copy(p.pos);helper.quaternion.setFromUnitVectors(unit,p.v.clone().normalize())
   helper.scale.set(width,.03*p.v.length(),width);helper.updateMatrix()
   sprayMesh.setMatrixAt(i++,helper.matrix)
  }
  sprayMesh.count=i;sprayMesh.instanceMatrix.needsUpdate=true
 }
 function clear(o){o.visible=false}
 pulses.forEach(clear);[shock,missile,wake,head].forEach(clear)
 let s=24,speed=21,t=0,stage='scan',hits=0,defended=0,warning=0,attack=0
 let cooldown=0,flyby=5,next=170,lock=0,targetDistance=91,range=91,arc=true,clearShot=true,remaining=0
 let pulse=0,finish=0,delay=0,flares=0,note='',noteTime=0,waveTime=0,red=0,dead=false,released=false
 let guideStation=24,guideSpeed=21,opponent=115,closing=29
 const ordnance=V(),tail=V(),hitAt=V()
 const shotSpeed=V()
 const distToPath=p=>{
  // A local search is sufficient at normal speeds. On rejoining after a
  // substantial diversion find the nearest unwrapped station on the loop.
  let nearest=s,best=Infinity
  const consider=k=>{
   const q=path33.point(k),d=(p.x-q.x)**2+(p.z-q.z)**2
   if(d<best){best=d;nearest=k}
  }
  for(let k=-12;k<=12;k+=2)consider(s+k)
  if(best>42**2)for(let k=-960;k<=960;k+=12)consider(s+k)
  const a=nearest
  for(let k=-6;k<=6;k+=.5)consider(a+k)
  return nearest
 }
 const vessel=()=>r.ferry33.p
 function aim(dt=0){
  const k=path33.point(guideStation+guideSpeed*dt)
  return {...k,speed:guideSpeed}
 }
 function canFire(){
  return !dead&&!released&&(stage==='scan'||stage==='finish')&&lock>=.995&&cooldown<=0&&arc&&clearShot&&range<=95
 }
 function decoy(){return !dead&&stage==='guard'&&warning>0&&flares<=0}
 function announce(s,d=1.1){note=s;noteTime=d}
 function speaking(n){call34(r,n)}
 function projectilePose(){
  const p=vessel()
  return pt(place33(p,0,4.33,-14))
 }
 function fire(){
  const p=leader.position
  pulse=.45;hitAt.copy(p);shotSpeed.copy(r.nj34.v)
  cooldown=1.6;lock=0
  fx34(r,'shot',1)
  scatter(p,30,shotSpeed)
  if(stage==='finish'){
   stage='boarding';finish=3.32;fx34(r,'boom',.56);scatter(p,52,shotSpeed,1.35)
   announce('Manifest offline',1.8)
  }else{
   hits++;announce('Channel '+hits+' isolated',1.4)
   next=s+(hits===1?355:374);delay=6.6;speaking(hits)
   if(hits===3){
    stage='guard';flyby=5.65;waveTime=t
   }
  }
 }
 function flare(){
  const p=vessel(),v=r.nj34.v
  flares=1.4;warning=0;flyby=4.6
  defended++
  const a=pt(place33(p,0,7.8,-15))
  scatter(a,54,v,1.47);scatter(ordnance,25,v)
  hitAt.copy(ordnance);pulse=.25
  fx34(r,'zap',.92)
  if(defended===2){
   speaking(4);stage='finish';next=s+113;delay=4.72;lock=0
   announce('Escorts clear',1.2)
  }else announce('Lock broken',1.18)
 }
 function key(k){
  if(dead||released||!['f','r'].includes(k))return false
  if(k==='f'){
   if(canFire())fire()
   else if(stage==='guard')announce('R   /   Decoys on warning')
   else if(stage!=='boarding')announce(delay>0?'Reacquiring':range>95?'Get closer':!arc?'Face the target':!clearShot?'Break cover':'Wait for lock')
  }else if(decoy())flare()
  else if(stage==='guard')announce('Wait for the warning')
  return true
 }
 function track(dt,p){
  // Progress depends on relative flight. Stopping the ferry cannot award a scan.
  const measured=distToPath(p)
  if(r.nj34.guided){
   const q=path33.point(guideStation+26),turn=path33.point(guideStation).curve||q.curve
   const target=turn?25.1:38.8+3.9*sin(t*.537)
   guideSpeed=T.MathUtils.damp(guideSpeed,target,1.74,dt)
   guideStation+=guideSpeed*dt
  }else{
   guideStation=measured
   guideSpeed=limit(r.nj34.v.length(),20,43)
  }
  // Clamp the correction from nearest-station sampling near a corner.
  const ds=limit(measured-s,-85*dt,85*dt)
  s+=ds
  speed=T.MathUtils.damp(speed,limit(ds/Math.max(.0001,dt),0,86),4,dt)
  const desired=stage==='guard'?80:stage==='boarding'?56:
    48+8*sin(t*1.7)+32*ease(next-s,0,203)+13*ease(delay,0,4.4)
  // Independent thrust and top speed: braking lets the Kestrel escape.
  // If the pilot reverses or breaks away the courier continues on its circuit.
  const gap=(opponent-s+path33.length*1.5)%path33.length-path33.length*.5
  const following=-p.h*r.nj34.v.x-p.c*r.nj34.v.z
  const pace=r.nj34.guided?guideSpeed:16.7+.56*limit(following,0,66)
  const request=limit(pace+(desired-gap)*.95,13,61)
  closing=T.MathUtils.damp(closing,request,1.92,dt)
  opponent+=dt*closing
  targetDistance=(opponent-s+path33.length*1.5)%path33.length-path33.length*.5
  const pos=path33.point(opponent)
  const high=9+limit(44-Math.abs(targetDistance),0,31)*.3+2.3*cos(t*1.57)
  const bank=.27*cos(t*.93)+.064*sin(t*2.26)+pos.curve*15
  const drop=stage==='boarding'?ease(3.32-finish,.21,3.22):0
  const a=place33(pos,6.1*sin(t*.93)-4.7*drop,high-15*drop,0)
  leader.position.set(a.x,a.y,a.z)
  leader.rotation.set(.104*sin(t*1.78)-drop*.51,pos.yaw+drop*.84,.19*bank+drop*2.63+sin(t*.93)*.27,'YXZ')
  planes[0].step(t,bank)
  const posVec=pt(p),delta=leader.position.clone().sub(posVec)
  range=delta.length()
  const to=offset33(p,leader.position)
  arc=-to.v>.51*range&&Math.abs(to.y)<.65*range
  clearShot=range>24
  if(clearShot&&range<=95&&arc){
   const from=projectilePose(),d=leader.position.clone().sub(from)
   const n=Math.ceil(d.length()/2.2),sample=V()
   for(let j=1;j<n;j++){
    sample.copy(from).addScaledVector(d,j/n)
    if(r.city.hit(sample.x,sample.y,sample.z,.22,.22,.44)){clearShot=false;break}
   }
  }
  const moving=r.nj34.v.length()>8
  const acquired=(stage==='scan'||stage==='finish')&&arc&&clearShot&&moving&&range<94&&delay<=0&&s>=next
  lock=limit(lock+dt*(acquired?1.06:-1.84),0,1)
  remaining=Math.max(0,next-s)
  const showing=stage==='guard'||stage==='finish'&&delay>1.25
  for(let i=1;i<3;i++){
   const q=planes[i],side=i===1?-1:1
   q.root.visible=showing
   if(!showing)continue
   // Each hunter approaches from a different quarter and peels away after
   // losing lock. The elevated formation stays clear of the courier.
   const warm=ease(t-waveTime,0,3.26)
   const lost=i<=defended?ease(4.6-flyby,0,3.36):0
   const dist=warm*(i===1?32:48)-48*(1-warm)+7*sin(t*.94+i)
   const b=path33.point(s+dist),shift=place33(b,side*(14.6+1.42*sin(t*1.13)),15+4*i+1.58*cos(t)+26*lost,0)
   q.root.position.set(shift.x,shift.y,shift.z)
   q.root.rotation.set(.076*sin(t*3+i)+lost*.16,b.yaw+.22*side*lost,.254*sin(t*1.46)+.52*side*(1-warm+lost)+b.curve*18,'YXZ')
   q.step(t+i,-side*.3)
  }
  for(let j=0;j<markers.length;j++){
   const at=Math.floor(s/27)*27+(j+2)*27,k=path33.point(at),q=markers[j]
   q.position.set(k.x,k.y,k.z);q.rotation.y=k.yaw
   q.material.opacity=.56*ease(at-s,27,56)*(1-ease(at-s,140,215))
  }

 }
 function counter(dt,p){
  if(stage!=='guard')return
  flyby-=dt
  if(warning<=0&&flyby<=0){
   warning=3.62;attack=defended+1
   tail.copy(planes[attack].root.position);ordnance.copy(tail)
   fx34(r,'alarm',.82)
  }
  if(warning>0){
   warning=Math.max(0,warning-dt)
   const from=planes[attack].root.position,progress=1-warning/3.62
   const to=pt(place33(p,0,4.05,-15.46))
   tail.copy(ordnance)
   ordnance.lerpVectors(from,to,progress)
   ordnance.y+=sin(progress*Math.PI)*6
   if(!warning){
    flyby=4.85;red=.43
    scatter(to,31,r.nj34.v);fx34(r,'hit',.82)
    announce('Hull hit   /   Drop decoys on warning',1.94)
    hurt34(r,16)
   }
  }
 }
 function effects(dt){
  for(let i=0;i<burners.length;i++){
   const [a,b]=burners[i],length=2.36+.036*speed+.29*(sin(t*34+i)+sin(t*73+i))+(pulse>0?1.4:0)
   a.scale.set(.84,.84,length);b.scale.set(.43,.43,length*.79)
  }
  for(const trail of trails){
   const {xyz,outlet,line,ship}=trail
   line.visible=ship.visible
   if(!ship.visible){trail.prior=null;continue}
   const a=outlet.localToWorld(V(0,0,2.12))
   if(!trail.prior||trail.prior.distanceTo(a)>12){
    for(let k=0;k<25;k++)xyz.setXYZ(k,a.x,a.y,a.z)
   }else if((trail.stroke+=dt)>.04){
    trail.stroke%=.04
    xyz.array.copyWithin(3,0,72)
   }
   xyz.setXYZ(0,a.x,a.y,a.z);xyz.needsUpdate=true
   trail.prior=a
  }
  for(const a of [head,missile,wake])a.visible=warning>0
  if(warning>0){
   head.position.copy(ordnance);head.scale.setScalar(.38)
   missile.position.copy(ordnance);missile.scale.setScalar(.76+.16*sin(42*t))
   beam(wake,ordnance,ordnance.clone().lerp(planes[attack].root.position,.31),.131)
  }
  const a=pulse>0
  for(const q of pulses)q.visible=a&&flares<=0
  shock.visible=a
  glow.intensity=a?560*pulse/.45:red>0?138*red/.43:0
  if(a){
   const from=projectilePose()
   if(flares<=0){
    hitAt.copy(leader.position)
    beam(pulses[0],from,hitAt,.57*pulse)
    beam(pulses[1],from,hitAt,1.18*pulse)
   }
   shock.position.copy(hitAt);shock.scale.setScalar(2+(1-pulse/.45)*10)
   shock.material.opacity=pulse/.45;shock.rotation.copy(leader.rotation)
   glow.position.copy(hitAt)
  }else if(red>0)glow.position.copy(ordnance)
  if(stage==='boarding'&&sin(t*38)>.39)scatter(leader.position,2,shotSpeed,.68)
  sparks(dt)
 }
 function step(dt){
  if(dead||released)return
  t+=dt
  cooldown=Math.max(0,cooldown-dt);flares=Math.max(0,flares-dt);pulse=Math.max(0,pulse-dt)
  noteTime-=dt;delay=Math.max(0,delay-dt);red=Math.max(0,red-dt)
  if(stage==='boarding'){
   finish-=dt
   if(finish<=0){released=true;boarded34(r);return}
  }
  const p=vessel()
  track(dt,p)
  counter(dt,p)
  if(!dead)effects(dt)
 }

 let hud=null
 function project(ready){
  if(typeof document==='undefined'||!r.c)return
  const widget=document.getElementById('scope34')
  if(!widget)return
  if(!hud||hud.widget!==widget||!widget.contains(hud.mark)){
   widget.innerHTML='<div class="markK34"><i></i><span></span></div><div class="ordnance34"></div><div class="alertK34"></div>'
   hud={widget,mark:widget.children[0],msg:widget.querySelector('span'),flare:widget.children[1],alert:widget.children[2]}
  }
  const {mark,msg,flare,alert}=hud
  r.c.updateMatrixWorld(true)
  const anchor=(el,v)=>{
   const p=v.clone().project(r.c),outside=p.z<0||p.z>=1||Math.abs(p.x)>.83||Math.abs(p.y)>.66
   const reverse=p.z>=1?-1:1
   el.style.left=limit((1+reverse*p.x)*50,9,91)+'%'
   el.style.top=limit((1-reverse*p.y)*50,20,73)+'%'
   return outside
  }
  mark.hidden=stage==='boarding'||warning>0
  const out=anchor(mark,leader.position)
  const width=limit(100*9.45/(leader.position.distanceTo(r.c.position)*Math.tan(r.c.fov*Math.PI/360)),7.8,19)
  mark.style.width=width+'vh'
  mark.style.setProperty('--charge',lock*100+'%')
  mark.className='markK34'+(ready?' onK34':'')+(out?' offK34':'')
  const label=out?'KESTREL   /   '+Math.round(range)+' M':ready?'F   /   PULSE':Math.round(range)+' M'
  if(msg.textContent!==label)msg.textContent=label
  flare.hidden=alert.hidden=warning<=0
  if(warning>0){
   anchor(flare,ordnance)
   alert.textContent='R   /   DECOYS    '+warning.toFixed(1)+' s'
  }
  widget.classList.toggle('strikeK34',red>0)
 }
 function read(){
  const fire=canFire(),guard=decoy()
  const objective=stage==='guard'?'Break missile locks   '+defended+' / 2':
   stage==='boarding'?'Transmitter disabled':stage==='finish'?'Sever the bridge link':'Cut the Kestrel channels   '+hits+' / 3'
  const detail=guard?'Incoming   /   R to release decoys':stage==='boarding'?'Aft pressure dropping':
   noteTime>0?note:stage==='guard'?'Watch for the next missile':fire?'Locked   /   F to pulse':
   range>95?'Close to 95 m   /   G to rejoin':!arc?'Turn toward the Kestrel':!clearShot?'No clear shot':
   r.nj34.v.length()<=8?'Accelerate to track the courier':remaining>3?'Stay on course   /   '+Math.round(remaining)+' m':
   delay>0?'Hold course   /   Retuning':'Acquiring   '+Math.round(lock*100)+'%'
  project(fire)
  return {objective,detail,stage,hits,defended,fire,decoy:guard,range,warning,lock,remaining}
 }
 function dispose(){
  if(dead)return
  dead=true
  root.removeFromParent()
  if(hud){hud.widget.innerHTML='';hud.widget.classList.remove('strikeK34');hud=null}
  for(const q of planes)q.dispose()
  sprayMesh.dispose()
  for(const o of owned)o.dispose()
  owned.clear()
 }
 step(0)
 speaking(0)
 return {step,aim,key,read,dispose}
}
