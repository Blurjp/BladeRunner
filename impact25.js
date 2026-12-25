// Breakaway cargo and signal barriers for the six lanes. Obstacles have fixed
// survey positions. The moving frame advances by the measured change in distance,
// including the time spent braking and coasting past a collision.
function impact25(r,k,d){
 const water=k===0,rail=k===1,air=k===2||k===4||k===5,road=k===3,orbit=k===5
 const V=T.Vector3,Q=T.Quaternion,F=T.MathUtils.clamp,pi=Math.PI,H=pi*.5
 const root=new T.Group(),ship=d.ship,stash=new Set(),own=o=>{stash.add(o);return o}
 root.name='South Port • breakaway loads'
 r.sc.add(root)
 const gDim=d.v,half=gDim.length*.5,ground=water?-.127:rail?.091:.012
 let seed=1127+41*k
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const chaos=()=>2*rnd()-1
 const metal=own(new T.MeshStandardMaterial({color:0xffffff,metalness:.32,roughness:.46}))
 const bulb=own(new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}))
 const stamp=new T.Object3D(),pigment=new T.Color()
 function batch(name,shape,mat,limit){
  const mesh=own(new T.InstancedMesh(own(shape),mat,limit))
  root.add(mesh);mesh.frustumCulled=false;mesh.count=0;mesh.name=name
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.setColorAt(0,pigment);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  return mesh
 }
 const plates=batch('Slatted panels',new T.BoxGeometry(),metal,512)
 const rims=batch('Shrouds',new T.TorusGeometry(.5,.044,6,22),metal,64)
 const caps=batch('Castings',new T.CylinderGeometry(.5,.5,1,12),metal,160)
 const sparks=batch('Live contacts',new T.BoxGeometry(),bulb,320)
 const groups=[plates,rims,caps,sparks]
 function draw(m,p,q,sz,col,strength=1){
  if(m.count>=m.instanceMatrix.count)return
  stamp.position.copy(p);stamp.quaternion.copy(q);stamp.scale.copy(sz);stamp.updateMatrix()
  m.setMatrixAt(m.count,stamp.matrix);m.setColorAt(m.count++,pigment.setHex(col).multiplyScalar(strength))
 }
 // Restricted travel warrants broad, legible hazard surfaces. Individual chassis
 // members are retained as parts until the predicted impact, then fly independently.
 const oxide=0xb73810,gold=0xffac12,gun=0x243441,white=0xe6eadb,lead=0x596976,navy=0x182b47,signal=0xff2e0b,amber=0xffb744
 const pieces=[],dust=[],loads=[],ident=new Q(),Y=new V(0,1,0),X=new V(1,0,0),Z=new V(0,0,1)
 const sparkPigment=water?0xa6e8f9:0xff8c23
 const local=(pos,col,mesh,vec,rot)=>({p:pos,c:col,m:mesh,s:vec,q:rot})
 function obstacle(i){
  const list=[]
  function bit(m,col,x,y,z,w,h,l,rz=0,rx=0,ry=0){
   const q=new Q().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'))
   list.push(local(new V(x,y,z),col,m,new V(w,h,l),q))
  }
  const box=(...args)=>bit(plates,...args),beam=(...args)=>bit(sparks,...args)
  const paint=[gold,oxide,white,oxide][i]
  const x=rail?0:[-.26,.41,-.37,.34][i],y=air?(k===4?12.1:k===2?9.98:10.2):0
  const a={index:i,at:174+114*i*(rail?2:1),parts:list,out:false,p:new V(x,y,-180),q:new Q(),x,y,raise:0,pass:false}
  for(const side of [-1,1]){
   if(water){
    // Partly flooded fish crate and two flotation drums.
    bit(caps,lead,side*1.32,.14,0,.56,1.76,.56,0,H)
    for(const z of [-.69,0,.69])bit(caps,paint,side*1.32,.14,z,.58,.121,.58,0,H)
    for(const z of [-.77,.77])box(gun,side*1.05,.886,z,.13,1.74,.15)
    box(white,0,.89,.761*side,2.14,1.48,.087)
    for(let t=-6;t<7;t++)box(paint,t*.154,.89,side*.842,.127,1.43,.087)
    box(gun,0,.89,.90*side,.099,2.36,.068,-.97)
    box(lead,side*1.066,.87,0,.16,1.43,1.52)
    for(let t=0;t<5;t++)box(paint,side*1.16,.86,(t-2)*.255,.09,1.34,.18)
    box(gun,0,.15+.77*(side+1),0,2.33,.15,1.86)
    beam(amber,side*.923,1.785,.61,.26,.21,.24)
    a.hx=1.55;a.hy=.97;a.hz=.96;a.cy=.87
   }else if(road){
    const x=side*.86
    box(gun,x,.18,0,.48,.325,.93)
    box(lead,x,.98,0,.20,1.63,.184)
    box(white,0,1.09+.338*side,0,2.59,.511,.31)
    for(let t=-2;t<=2;t++)box(oxide,t*.467,1.09+.338*side,.157,.22,.542,.023,-.425)
    beam(amber,0,1.09+.338*side+.225,.175,2.53,.032,.04)
    box(gun,x,1.85,0,.38,.35,.247)
    bit(caps,gold,x,1.85,.153,.323,.12,.323,0,H)
    beam(signal,x,1.85,.224,.227,.18,.051)
    a.hx=1.3;a.hy=1;a.hz=.29;a.cy=1
   }else if(rail){
    // Trackside hinge at the near rail, with a reflective split arm.
    box(gun,2.18,1.15*side,0,.24,1.13,.53)
    box(white,0,.4*side,0,4.36,.37,.28)
    for(let z=-4;z<=4;z++)box(oxide,z*.44,.4*side,.145,.222,.38,.025,-.415)
    beam(amber,0,.302*side,.178,4.11,.034,.04)
    box(gun,side*1.18,0,0,.19,1.16,.181)
    box(gun,side*1.9,0,.163,.315,.83,.128)
    beam(signal,side*1.90,0,.251,.205,.673,.057)
    a.hx=2.14;a.hy=.592;a.hz=.29;a.cy=0
   }else if(orbit){
    // Damaged communications bus, equipped with two blue solar arrays.
    box(white,side*.356,0,0,.66,1.676,1.318)
    for(let t=0;t<3;t++){
     box(gun,0,side*.607,(t-1)*.539,1.518,.175,.159)
     box(lead,side*1.334,(t-1)*.504,0,1.361,.497,.104)
     for(let j=0;j<5;j++)box(navy,side*(.824+j*.246),(t-1)*.504,.059,.233,.425,.03)
    }
    bit(caps,gun,0,side*.942,0,1.19,.28,1.19)
    bit(rims,gold,0,side*1.084,0,1.065,1.065,1.065,0,H)
    beam(amber,side*1.961,0,.1,.09,1.61,.083)
    a.hx=1.96;a.hy=1.09;a.hz=.7;a.cy=0
   }else{
    const x=side*1.404
    box(paint,0,side*.694,0,2.022,.172,1.36)
    box(white,0,0,side*.62,1.984,1.305,.11)
    box(gun,side*.922,0,0,.204,1.49,1.39)
    box(gun,side*.569,0,.712,.122,1.346,.119)
    beam(signal,side*.569,-.28,.79,.082,.619,.054)
    box(lead,x,.594,0,1.344,.124,.236)
    bit(rims,gun,x,.782,0,1.456,1.456,1.456,0,H)
    bit(caps,lead,x,.782,0,.326,.561,.326)
    for(let j=0;j<3;j++)box(gun,x,.834,0,1.41,.053,.101,0,0,j*pi/3)
    box(gun,side*.949,-.838,0,.064,.466,1.432)
    beam(amber,side*2.119,.801,0,.092,.113,.343)
    a.hx=1.94;a.hy=1.08;a.hz=.8;a.cy=0
   }
  }
  if(rail){
   box(gun,0,0,.235,1.57,1.384,.187)
   for(let n=0;n<3;n++)for(let sign of [-1,1])beam(signal,sign*.27,(n-1)*.367,.361,.637,.103,.079,sign*.368)
  }else if(water){
   box(lead,0,2.24,.03,.084,.915,.084);beam(signal,0,2.74,0,.219,.186,.219)
  }else if(air){
   box(gun,0,0,.72,.849,.557,.08)
   for(let side of [-1,1])beam(signal,0,0,.781,.638,.075,.067,side*.671)
  }
  return a
 }
 for(let j=0;j<(rail?3:4);j++)loads.push(obstacle(j))
 // Bind-space snapshots are allocated only if a real impact occurs. Pull the
 // damaged side towards the keel, mushroom the edge and darken fractured enamel.
 // Animated bearings and wheel hubs stay aligned with their original pivots.
 const originals=[],base=ship.children[0]
 function bend(anchor,power,side){
  if(!base)return
  if(!originals.length){
   for(const obj of base.children){
    if(!obj.isMesh||!obj.geometry.attributes.color)continue
    const {position:p,color:c}=obj.geometry.attributes
    originals.push({p,c,pos:p.array.slice(),rgb:c.array.slice()})
   }
  }
  const radius=(air?2.4:1.82)+power*.68
  const centre=anchor.clone().sub(base.position)
  for(const {p,c} of originals){
   let changed=false
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j),l2=(x-centre.x)**2+(y-centre.y)**2+(z-centre.z)**2
    if(l2>=radius*radius)continue
    const weight=Math.min(.93,(1-Math.sqrt(l2)/radius)**1.43*(.52+power))
    const ridges=Math.sin(x*12+y*3+z*11)
    const shade=.93-weight*(.75+.13*ridges)
    p.setXYZ(j,x-side*weight*(.145+.088*ridges),y-weight*(.132-.13*ridges),z+weight*(.49+.072*ridges))
    c.setXYZ(j,c.getX(j)*shade,c.getY(j)*shade,c.getZ(j)*shade)
    changed=true
   }
   if(changed){p.needsUpdate=true;c.needsUpdate=true}
  }
 }
 function restore(){
  for(const {p,c,pos,rgb} of originals){
   p.array.set(pos);c.array.set(rgb);p.needsUpdate=true;c.needsUpdate=true
  }
  originals.length=0
 }
 // Low-poly collision profiles: nose, central body and appendages have their
 // own local sweep. A side rotor or a wing can clip a load the pilot avoided.
 const shapes=[
  [[0,.88,-5.37,1.04,.49,.90],[0,.65,.48,1.98,.69,5.17],[0,1.99,.14,1.58,.94,3.94]],
  [[0,1.16,-6.45,1.21,.81,.95],[0,1.94,0,1.56,1.65,5.79],[0,1.16,6.45,1.21,.81,.95]],
  [[0,1.57,-3.19,1.19,.71,1.58],[0,1.61,-.12,1.54,1.17,2.45],[0,1.94,3.21,.62,.52,1.19],[-3.36,2.01,.64,1.6,.34,1.55],[3.36,2.01,.64,1.6,.34,1.55]],
  [[0,1.83,-3.08,1.68,1.22,1.46],[0,1.84,1.26,1.81,1.63,3.06]],
  [[0,4.60,-8.72,1.63,1.67,1.39],[0,4.60,-.6,3.05,2.49,6.92],[0,4.6,7.94,1.84,1.37,1.88],[0,1.67,-1.26,1.53,1.08,6.18],[0,4.6,7.21,4.01,.28,2.03]],
  [[0,1.81,-5.63,1.29,.94,1.71],[0,2.11,.94,1.91,1.39,5.36],[0,1.45,2.11,3.54,.46,3.64],[0,1.54,4.41,5.88,.48,1.97],[0,3.91,4.05,.13,1.88,2.19]]
 ][k]
 const from=new V(),to=new V(),p=new V(),rot=new Q(),prevPos=new V(),inv=new Q(),prevInv=new Q()
 function contact(a,delta){
  const at=a.p
  to.copy(at);to.y+=a.cy;from.copy(to)
  from.z-=delta;from.sub(prevPos).applyQuaternion(prevInv)
  to.sub(ship.position).applyQuaternion(inv)
  for(const b of shapes){
   let t0=0,t1=1
   for(let j=0;j<3;j++){
    const u=from.getComponent(j)-b[j],v=to.getComponent(j)-from.getComponent(j)
    const h=b[3+j]+(j===0?a.hx:j===1?a.hy:a.hz)
    if(Math.abs(v)<1e-6){if(Math.abs(u)>h){t0=2;break}}
    else{
     const r1=(-h-u)/v,r2=(h-u)/v
     t0=Math.max(t0,Math.min(r1,r2));t1=Math.min(t1,Math.max(r1,r2))
     if(t0>t1)break
    }
   }
   if(t0<=t1){
    const pt=from.clone().lerp(to,t0)
    for(let j=0;j<3;j++)pt.setComponent(j,F(pt.getComponent(j),b[j]-b[3+j],b[j]+b[3+j]))
    return pt
   }
  }
  return null
 }
 // One transparent draw for all steam, spray, smoke, hot gases and plasma.
 // Billboards face the selected world camera and use procedural turbulence.
 const plane=own(new T.PlaneGeometry(1,1))
 const haze=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:[
   'attribute vec4 packet; varying vec4 tint; varying vec2 st;',
   'void main(){ st=uv*2.-1.; tint=packet;',
   'vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);',
   'vec2 xy=vec2(position.x*instanceMatrix[0][0],position.y*instanceMatrix[1][1]);',
   'float a=instanceMatrix[2][2];p.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*xy;',
   'gl_Position=projectionMatrix*p;}'].join('\n'),
  fragmentShader:[
   'varying vec4 tint; varying vec2 st;void main(){',
   'float h=clamp(1.-dot(st,st),0.,1.);',
   'float a=.78+.14*sin(5.*st.x+sin(7.*st.y))*cos(9.*st.y)+.09*sin(17.*st.y-12.*st.x);',
   'gl_FragColor=vec4(tint.rgb*a,tint.a*h*h*a);',
   '#include <colorspace_fragment>','}'].join('\n')
 }))
 const vapor=own(new T.InstancedMesh(plane,haze,90))
 const colors=new T.InstancedBufferAttribute(new Float32Array(4*90),4)
 colors.setUsage(T.DynamicDrawUsage);plane.setAttribute('packet',colors)
 vapor.frustumCulled=false;vapor.count=0;vapor.name='Escaping pressure';vapor.renderOrder=8
 vapor.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(vapor)
 const matrix=new T.Matrix4()
 function smudge(pt,w,h,angle,red,green,blue,alpha){
  if(vapor.count>=90||alpha<.002)return
  matrix.makeScale(w,h,angle).setPosition(pt)
  colors.setXYZW(vapor.count,red,green,blue,alpha)
  vapor.setMatrixAt(vapor.count++,matrix)
 }
 const flare=own(new T.PointLight(0xff9140,0,13))
 root.add(flare)
 let last=0,time=0,flash=0,shock=0,cooldown=0,spray=0,health=100,events=0,warning='',disposed=false,lastSide=1
 function gas(pt,speed,kind,radius,life){
  if(dust.length>=72)dust.shift()
  dust.push({p:pt.clone(),v:speed,kind,radius,life,ttl:life,a:rnd()*6,spin:chaos()*2})
 }
 function detach(o,a,power,side){
  const point=o.p.clone().applyQuaternion(a.q).add(a.p),mass=F(o.s.x*o.s.y*o.s.z*4,.09,6)
  const dx=point.x-ship.position.x
  const outward=(Math.abs(dx)<.05?side:Math.sign(dx))
  const speed=d.throttle*(.2+power*.26),light=1/(.78+Math.sqrt(mass)*.44)
  const impulse=new V(outward*(2+rnd()*speed*.7)+.35*d.vx,(1+rnd()*speed*.8)+d.vy*.17,-speed*(.5+rnd()*.63))
  impulse.multiplyScalar(light)
  if(orbit)impulse.y=chaos()*5
  const angular=new V(chaos(),chaos(),chaos()).multiplyScalar((1+power)*4.25*light)
  const radius=F(Math.min(o.s.x,o.s.y,o.s.z)*.66,.032,.285)
  pieces.push({...o,p:point,q:a.q.clone().multiply(o.q),v:impulse,w:angular,radius,ttl:orbit?3.1:2.7,mass})
 }
 // The wheel and airship tails are not reliable particle anchors. These are
 // measured local vents or exhaust manifolds on the six specific hulls.
 const sockets=[
  [1.45,2.78,3.02],[1.19,3.41,4.41],[3.55,2.38,1.14],[1.64,2.67,2.63],[1.85,6.41,.69],[2.18,2.62,5.41]
 ][k]
 function fracture(loss,side,anchor,a){
  if(disposed||health<=0||!(loss>0))return
  lastSide=side=side<0?-1:1
  const power=F(loss/37,.11,1)
  events++;health=F(health-Math.ceil(loss),0,100)
  shock=Math.max(shock,.23+.71*power);flash=.32
  d.brake=Math.max(d.brake||0,.28+.46*power)
  cooldown=.87
  const contactPoint=anchor.clone().applyQuaternion(ship.quaternion).add(ship.position)
  const zone=sockets
  flare.position.copy(contactPoint);flare.color.setHex(water?0x90ddff:0xff9340)
  bend(anchor,power,side)
  // A local buckling and soot patch around the pressure release is visible
  // from the chase view. Restoration uses the original typed arrays.
  bend(new V(side*zone[0],zone[1],zone[2]),power*.74,side)
  if(a){a.out=true;for(const bit of a.parts)detach(bit,a,power,side)}
  const count=24+Math.floor(power*36)
  for(let j=0;j<count;j++){
   const vel=new V(chaos()*(5+10*power),1.32+rnd()*(7+9*power),chaos()*6-d.throttle*.25)
   if(orbit)vel.y=chaos()*11
   const lifespan=.32+rnd()*.52
   const size=.018+rnd()*.035
   pieces.push({p:contactPoint.clone(),v:vel,w:null,s:new V(size,size,size*6),q:new Q(),c:j%4?sparkPigment:0xffefd1,m:sparks,ttl:lifespan,radius:.025,mass:.02})
  }
  for(let j=0;j<14;j++)gas(contactPoint,new V(chaos()*7,rnd()*8,chaos()*4),water?1:j<4?2:0,.88+rnd()*1.55,.31+rnd()*.87)
  r.sfx?.hit?.(water?'photo':'box')
 }
 function hit(power=.24,side=1){
  if(!Number.isFinite(power)||power<=0||disposed)return
  const loss=power>1?Math.min(100,power):Math.round(power*100)
  const a=shapes[0]
  fracture(loss,side,new V((side<0?-1:1)*a[3]*.59,a[1],a[2]-a[5]*.41))
 }
 function stepFragments(dt,dz,frame){
  // Integrate the debris in inertial space. Translation by dz accounts for
  // movement of the camera's origin during this particular step. Debris
  // remains in free flight in orbit. Floats displace water and lose momentum.
  for(let j=pieces.length-1;j>=0;j--){
   const o=pieces[j],v=o.v,a=o.p
   o.ttl-=dt
   if(o.ttl<=0||(!frame&&a.z>37)||a.y< -25){pieces[j]=pieces[pieces.length-1];pieces.pop();continue}
   const count=Math.max(1,Math.ceil(dt*90)),h=dt/count
   for(let n=0;n<count;n++){
    if(!orbit)v.y-=9.81*h
    if(water&&a.y<ground+o.radius){
     const lift=F((ground+o.radius-a.y)*105,0,45)
     v.y+=h*lift
     v.multiplyScalar(Math.exp(-h*3.14))
     if(o.w)o.w.multiplyScalar(Math.exp(-h*3.39))
    }
    a.addScaledVector(v,h)
    if((rail||road)&&a.y<ground+o.radius){
     a.y=ground+o.radius
     if(v.y<0){
      const incoming=-v.y,e=incoming>1.17?.33:0
      v.y*= -e
      const factor=Math.max(0,1-(1+e)*incoming*.52/Math.max(.001,Math.hypot(v.x,v.z)))
      v.x*=factor;v.z*=factor
      if(o.w)o.w.multiplyScalar(Math.max(.37,factor)*Math.exp(-h*2.1))
     }
    }
   }
   if(frame)a.x+=frame.x
   a.z+=dz
   if(!orbit)v.multiplyScalar(Math.exp(-dt*.26/Math.sqrt(o.mass)))
   const glow=o.w?1:Math.min(1,o.ttl/.32)
   if(o.w){
    const s=o.w.length()
    if(s>.0001){rot.setFromAxisAngle(p.copy(o.w).divideScalar(s),dt*s);o.q.premultiply(rot).normalize()}
   }else{
    p.copy(v);p.z+=d.throttle
    o.s.z=F(p.length()*.018,.062,.78)*glow
    if(p.lengthSq()>.001)o.q.setFromUnitVectors(Z,p.normalize())
   }
   draw(o.m,a,o.q,o.s,o.c,(o.m===sparks?2.05:1)*glow)
  }
 }
 function atmosphere(dt,dz,frame){
  const intensity=Math.min(1,(100-health)/61),speed=d.throttle/44
  const zone=sockets
  if(health<100){
   spray+=dt*(8+intensity*28)
   for(;spray>=1;spray--){
    p.set(zone[0]*lastSide+.13*chaos(),zone[1]+rnd()*.19,zone[2]+.14*chaos()).applyQuaternion(ship.quaternion).add(ship.position)
    const kind=water||orbit?1:health<33&&rnd()<.24?2:0
    gas(p,new V(lastSide*1.56+chaos(),1.54+rnd()*3.4,-d.throttle*.33).applyQuaternion(ship.quaternion),kind,1.35+intensity*2.14,.55+rnd()*.77)
   }
   p.set(zone[0]*lastSide,zone[1],zone[2]).applyQuaternion(ship.quaternion).add(ship.position)
   const shimmer=.65+.16*Math.sin(35*time)+.084*Math.cos(63*time)
   smudge(p,1.3,1.3,0,2.6,.33,.05,.7*intensity*shimmer)
  }
  if(orbit)for(let s of [-1,1])for(let x of [.91,2.369]){
   p.set(x*s,2.13,6.83).applyQuaternion(ship.quaternion).add(ship.position)
   smudge(p,2.1,2.1,0,.18,.94,2,.5*speed)
   smudge(p,1.32,1.32,0,.95,1.26,2.12,.93*speed)
  }
  if(water&&speed>.16){
   for(let s of [-1,1])for(let j=0;j<9;j++){
    const phase=(time*1.41+j/9)%1
    p.set(s*(1.43+phase*2.29),.06,4.4+phase*13).applyQuaternion(ship.quaternion).add(ship.position)
    smudge(p,2.34+phase,1.08+phase,.14*s,.57,.72,.84,.48*speed*(1-phase))
   }
  }
  for(let j=dust.length-1;j>=0;j--){
   const f=dust[j];f.ttl-=dt
   if(f.ttl<=0||(!frame&&f.p.z>34)){dust[j]=dust[dust.length-1];dust.pop();continue}
   f.p.addScaledVector(f.v,dt);f.p.z+=dz;if(frame)f.p.x+=frame.x
   const u=f.ttl/f.life,size=f.radius*(1.47-u)
   f.a+=dt*f.spin
   if(f.kind===1)smudge(f.p,size,size*1.23,f.a,.54,.73,.84,u*.64)
   else if(f.kind===2)smudge(f.p,size,size,f.a,3.4,1.32,.06,u*.82)
   else smudge(f.p,size,size,f.a,.052,.039,.036,u*.84)
  }
  if(flash>0)smudge(flare.position,5.92,5.92,0,water?.53:2.12,1.1,water?1.6:.16,Math.min(1,flash*3.7))
  flare.intensity=flash*540
 }

 function updateLoad(a,dz,dt){
  if(a.out)return
  const z=d.dist-a.at,i=a.index
  if(z>half+6&&z-dz>half+6){a.out=true;return}
  if(z< -175)return
  const remain=-z-half
  a.p.set(a.x,a.y,z)
  if(rail){
   // Speed authority opens the boom in advance. Hold the latch until the
   // tail car clears it. The sensor sees the nose, not the centre of mass.
   const slow=d.throttle<=75/3.6
   if(remain<=46&&remain>0&&slow)a.pass=true
   a.raise=Math.min(1,a.raise+(a.pass?3.4*dt:0))
   a.p.y=1.57+4.5*T.MathUtils.smoothstep(a.raise,0,1)
   if(!a.pass&&remain>0&&remain<69)warning='Speed gate · Brake below 75 km/h'
  }else if(water){
   a.p.y=Math.sin(time*2+i)*.093
   a.q.setFromEuler(new T.Euler(.058*Math.sin(time*2.49),.12*(1-i*.5),.077*Math.cos(time*2.84)))
  }else if(air){
   a.p.y+=.32*Math.sin(time*1.73+i)
   if(orbit)a.q.setFromEuler(new T.Euler(time*.24+i,.15*Math.cos(time),time*.33+i))
   else a.q.setFromEuler(new T.Euler(.059,.16*Math.cos(time+i),.097*Math.cos(time*2.1+i)))
  }
  if(!rail&&remain>0&&remain<74){
   const margin=(air?k===5?5.92:k===2?4.99:3.24:gDim.width*.5)+a.hx
   const below=ship.position.y+gDim.height<a.p.y+a.cy-a.hy
   const above=ship.position.y>a.p.y+a.cy+a.hy
   if(Math.abs(a.p.x-d.x)<margin+.41&&!below&&!above)
    warning=(water?'Loose crate':road?'Work zone':orbit?'Space debris':'Cargo drone')+' · '+(air?'Climb or steer clear':'Steer clear')
  }
  // Timestamps for reverse or repeated updates never create double contacts.
  if(!a.pass&&remain<2.7&&z-dz<half+1.6&&health>0){
   const point=contact(a,dz)
   if(point){
    const side=a.p.x>=d.x?1:-1
    const kinetic=Math.min(1,(d.throttle*d.throttle+d.vx*d.vx+d.vy*d.vy)/(44*44))
    fracture(9+kinetic*30,side,point,a)
    return
   }
  }
  if(z>half+5)return
  for(let j=0;j<a.parts.length;j++){
   const bit=a.parts[j],lit=bit.m===sparks
   p.copy(bit.p).applyQuaternion(a.q).add(a.p)
   rot.copy(a.q).multiply(bit.q)
   const opacity=lit?1.52+1.32*Math.sin(time*7.71+i*2):1
   draw(bit.m,p,rot,bit.s,lit&&a.pass?0x59fdac:bit.c,opacity)
   if(lit&&(bit.c===signal||bit.c===amber)&&j%3===0)
    smudge(p,1.31,1.31,0,a.pass?.2:2.4,a.pass?2:.35,.12,.14*opacity)
  }
 }
 function step(dt,frame=null){
  if(disposed||!(dt>0)||!Number.isFinite(dt))return
  if(d.dist<last-.001)reset()
  const delta=Math.max(0,d.dist-last)
  inv.copy(ship.quaternion).invert()
  if(time===0){prevInv.copy(inv);prevPos.copy(ship.position)}
  root.visible=true;warning=''
  for(const m of groups)m.count=0
  vapor.count=0;time+=dt
  flash=Math.max(0,flash-dt);shock*=Math.exp(-dt*7.35)
  cooldown=Math.max(0,cooldown-dt)
  if(!frame)for(const a of loads)updateLoad(a,delta,dt)
  if(!frame&&!rail&&Math.abs(d.x)>=(air?16.995:road?7.275:14.095)&&d.brake>.584&&cooldown===0){
   const sign=Math.sign(d.x)
   fracture(6+Math.pow(d.throttle/44,2)*12,sign,new V(sign*gDim.width*.415,gDim.height*.44,-gDim.length*.183))
  }
  stepFragments(dt,frame?frame.z:delta,frame)
  atmosphere(dt,frame?frame.z:delta,frame)
  for(const m of groups)if(m.count){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  if(vapor.count){vapor.instanceMatrix.needsUpdate=true;colors.needsUpdate=true}
  last=d.dist;prevInv.copy(inv);prevPos.copy(ship.position)
 }
 function repair(){
  if(disposed)return
  restore();health=100;dust.length=0;vapor.count=0
  shock=flash=spray=flare.intensity=0
 }
 function reset(){
  if(disposed)return
  repair()
  for(const a of loads){a.out=false;a.pass=false;a.raise=0;a.q.identity()}
  for(const m of groups)m.count=0
  pieces.length=0;last=events=time=cooldown=0;warning='';seed=1127+k*41
  root.visible=false
 }
 function dispose(){
  if(disposed)return
  reset();disposed=true
  root.removeFromParent()
  for(const o of stash)o.dispose()
  stash.clear();loads.length=0
 }
 reset()
 return {step,hit,repair,reset,dispose,get health(){return health},get events(){return events},
  get pieces(){return pieces.length},get warning(){return warning},get shake(){return shock}}
}
