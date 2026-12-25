// Impact response. Rapier owns contact resolution, including mass and inertia.
// Sample incident velocities before stepping, so a rebound cannot erase a strike.
function collisionStep17(t,dt){
 const b=t.body,w=t.world
 if(!t.air&&(t.lab17||!t.health))t.travel+=new V().copy(b.linvel()).dot(X12.clone().applyQuaternion(b.rotation()))*dt
 flow14(t,dt)
 const incoming=new V().copy(b.linvel()),omega=new V().copy(b.angvel()),com=new V().copy(b.worldCom())
 for(const c of t.district17?.cross||[])(c.incident17??=new V()).copy(c.rb.linvel())
 for(const c of t.cars)(c.incident17??=new V()).copy(c.rb.linvel())
 w.step(t.events)
 let best
 t.events.drainCollisionEvents((a,c,start)=>{
  if(!start||!t.health)return
  const h=t.parts.has(a)?a:t.parts.has(c)?c:null
  if(h===null)return
  const col=w.getCollider(h),ext=w.getCollider(h===a?c:a)
  if(!col||!ext)return
  const rb=ext.parent(),driver=rb&&(t.cars.find(k=>k.rb.handle===rb.handle)||t.district17?.cross?.find(k=>k.rb.handle===rb.handle))
  w.contactPair(col,ext,man=>{
   const n=new V().copy(man.normal())
   if(n.dot(new V().subVectors(com,ext.translation()))<0)n.negate()
   // A manifold can have four corners. Use the contact patch centroid.
   const pt=new V(),count=man.numSolverContacts()
   for(let i=0;i<count;i++)pt.add(man.solverContactPoint(i))
   if(count)pt.divideScalar(count)
   else pt.copy(col.translation()).addScaledVector(n,t.air?-1:-.6)
   if(n.dot(new V().subVectors(com,pt))<0)n.negate()
   const rv=omega.clone().cross(pt.clone().sub(com)).add(incoming)
   if(driver)rv.sub(driver.incident17)
   else if(rb)rv.sub(rb.velocityAtPoint(pt))
   const closing=Math.max(0,-rv.dot(n))
   if(ext.handle===t.floor.handle&&closing<3.6){
    if(t.air&&!t.landed&&!t.lab17){t.landed=true;tip('Touchdown • Space to brake')}
    return
   }
   if(closing<3)return
   if(driver){driver.crashed=true;rb.setLinearDamping(.73);rb.setAngularDamping(1.7)}
   const m=b.mass(),reduced=rb?.isDynamic()?m*rb.mass()/(m+rb.mass()):m
   const joules=.5*reduced*closing*closing, speed=closing*reduced/m
   if(!best||speed>best.speed)best={pt,speed,n,closing,joules,name:t.parts.get(h),incoming,driver}
  })
 })
 if(best&&best.speed>=3&&t.contact<=0)impact17(t,best)
}
function rngImpact17(t){
 t.seed17=Math.imul(1664525,t.seed17??7953)+1013904223>>>0
 return t.seed17/4294967296
}
function impactMap17(t,id){
 if(!pictures13[id])return null
 const maps=t.scars17??={}
 return maps[id]??=own12(t,wrap13(id))
}
// Only the vehicle's private geometry and materials receive this damage field.
// Sampling in body space avoids seams between painted and unpainted panels.
function scar17(t,m,glass,field){
 const g=m.geometry
 g.setAttribute('scar17',new T.BufferAttribute(field,3))
 const tex=impactMap17(t,glass?89:88)
 if(!tex||m.userData.scarred17)return
 m.userData.scarred17=true
 const mat=m.material=own12(t,m.material.clone())
 mat.customProgramCacheKey=()=>glass?'crazed17':'gouged17'
 mat.onBeforeCompile=s=>{
  s.uniforms.scarMap17={value:tex}
  s.vertexShader='attribute vec3 scar17; varying vec3 dent17;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dent17=scar17;')
  s.fragmentShader='uniform sampler2D scarMap17; varying vec3 dent17;\n'+s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+(glass?
   'float fissure=texture2D(scarMap17,dent17.xy).r; diffuseColor.rgb+=vec3(.81,1.01,1.13)*smoothstep(.012,.4,fissure)*dent17.z;':
   'vec3 scrape=texture2D(scarMap17,dent17.xy).rgb; diffuseColor.rgb=mix(diffuseColor.rgb,scrape*.83,dent17.z);'))
 }
}
function crush17(t,point,normal,radius,speed,root=t.m){
 const inv=root.matrixWorld.clone().invert(),p=new V(),glassPt=new V()
 let closest=Infinity,dents=0
 root.traverse(m=>{
  if(!m.isMesh||/^(Interior|Wheel|NearWall)/.test(m.name)||!m.visible)return
  const g=m.geometry,a=g.attributes.position,mat=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),mi=mat.clone().invert()
  const glass=/glass/i.test(m.material.name),extent=glass?radius*1.63:radius,uv=g.attributes.scar17?.array||new Float32Array(a.count*3)
  let changed=false
  for(let j=0;j<a.count;j++){
   p.fromBufferAttribute(a,j).applyMatrix4(mat)
   const d=p.distanceTo(point)
   if(glass&&d<closest){glassPt.copy(p);closest=d}
   const s=(p.x*.65+p.z*.47)/(t.air?3.4:1.3),r=(p.y-p.z*.37)/(t.air?3.4:1.3)
   uv[j*3]=s+.5;uv[j*3+1]=r+.5
   if(d>=extent)continue
   const u=1-d/extent,k=u*u*(3-2*u)
   uv[j*3+2]=Math.max(uv[j*3+2],Math.min(1,speed/16)*Math.sqrt(k))
   if(d<radius){
    const pressure=Math.min(radius*.53,(speed-2)*(t.air?.091:.034))*k
    // Crease wavelength follows vehicle scale. Identical positions deform equally.
    const fold=Math.sin((s+r*.31)*28)*Math.cos((s*.17-r)*20)
    p.addScaledVector(normal,pressure*(.91+fold*.13))
    p.y+=pressure*(.07+.21*fold)
    p.applyMatrix4(mi);a.setXYZ(j,p.x,p.y,p.z);dents++
   }
   changed=true
  }
  if(changed){
   a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox()
   scar17(t,m,glass,uv)
  }
 })
 if(root===t.m)t.dents=(t.dents||0)+dents
 else t.trafficDents17=(t.trafficDents17||0)+dents
 return closest<radius*1.8?glassPt:point
}
// Split into actual geometry islands. Each part is recentered before receiving
// a collider, preserving the vehicle's transform at the instant of separation.
function fracture17(t,wing,point,radius,mass){
 const chunks=new T.Group(),inv=t.m.matrixWorld.clone().invert(),p=new V(),box=new T.Box3()
 t.m.traverse(m=>{
  if(!m.isMesh||!m.visible||/^(Interior|Wheel|NearWall)/.test(m.name))return
  const g=m.geometry,a=g.attributes.position,idx=g.index.array,keep=[],cut=[],mt=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld)
  const v=new V()
  for(let j=0;j<idx.length;j+=3){
   p.fromBufferAttribute(a,idx[j]).add(v.fromBufferAttribute(a,idx[j+1])).add(v.fromBufferAttribute(a,idx[j+2])).multiplyScalar(1/3).applyMatrix4(mt)
   const take=wing?split14(t,m,p,point):p.distanceToSquared(point)<radius*radius
   ;(take?cut:keep).push(idx[j],idx[j+1],idx[j+2])
  }
  if(!cut.length)return
  g.setIndex(keep)
  const sub=own12(t,new T.BufferGeometry()),ar=[]
  for(let j of cut){p.fromBufferAttribute(a,j).applyMatrix4(mt);ar.push(p.x,p.y,p.z);box.expandByPoint(p)}
  sub.setAttribute('position',new T.Float32BufferAttribute(ar,3))
  for(const key of ['uv','scar17']){
   const attr=g.attributes[key]
   if(!attr)continue
   const data=[]
   for(const j of cut)for(let k=0;k<attr.itemSize;k++)data.push(attr.array[j*attr.itemSize+k])
   sub.setAttribute(key,new T.Float32BufferAttribute(data,attr.itemSize))
  }
  sub.computeVertexNormals()
  const piece=new T.Mesh(sub,m.material)
  piece.castShadow=piece.receiveShadow=true;chunks.add(piece)
 })
 if(!chunks.children.length)return false
 const pivot=box.getCenter(new V()),size=box.getSize(new V()).multiplyScalar(.425)
 for(const mesh of chunks.children)mesh.position.copy(pivot).negate()
 release17(t,chunks,pivot,size,mass,wing?'wing':'panel')
 return true
}
function release17(t,model,pivot,half,mass,kind){
 const hit=t.hit17,b=t.body,rot=t.m.quaternion,pt=pivot.clone().applyQuaternion(rot).add(b.translation())
 const glass=kind==='glass',wing=kind==='wing',r=()=>rngImpact17(t)
 const shape=kind==='wheel'?RP.ColliderDesc.roundCylinder(.101,.334,.024).setRotation(q12().setFromAxisAngle(X12,Math.PI*.5)):
  RP.ColliderDesc.cuboid(Math.max(.027,half.x),Math.max(.014,half.y),Math.max(.028,half.z))
 const rb=t.world.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(pt.x,pt.y,pt.z).setRotation(rot).setCcdEnabled(true).setAngularDamping(glass?1.25:.54).setLinearDamping(glass?.71:.1))
 // Debris can hit structures and pavement but starts embedded in its donor.
 // Use a separate mask to avoid a second artificial impulse on the wreck.
 t.world.createCollider(shape.setMass(mass).setRestitution(kind==='wheel'?.47:glass?.24:.14).setFriction(wing?.63:.45).setCollisionGroups(0x00020001),rb)
 const base=new V().copy(b.velocityAtPoint(pt)),speed=Math.min(48,hit.speed)
 const kick=hit.incoming.clone().sub(base).multiplyScalar(wing?.7:glass?.27:.39)
 kick.addScaledVector(hit.n,speed*(.13+r()*.11))
 kick.y+=speed*(glass?.08+r()*.27:.11)
 kick.z+=(r()-.5)*speed*(glass?.81:.21)
 kick.addScaledVector(Z12.clone().applyQuaternion(rot),Math.sign(pivot.z)*speed*(wing?.21:.11))
 const lin=kick.clone().add(base)
 rb.setLinvel(lin,true)
 rb.setAngvel(new V(2*r()-1,2*r()-1,2*r()-1).multiplyScalar(Math.min(glass?34:9,speed*.53/Math.max(.5,half.length()))).add(b.angvel()),true)
 if(!wing){
  const body=[...t.parts].find(([,name])=>name==='body')
  const donor=t.world.getCollider(body[0]);donor.setMass(donor.mass()-mass)
 }
 // Equal and opposite ejection impulse. Wing mass leaves with its own collider.
 b.applyTorqueImpulse(new V().subVectors(pt,b.worldCom()).cross(kick).multiplyScalar(-mass),true)
 model.position.copy(pt);model.quaternion.copy(rot);t.sc.add(model)
 t.shards.push({model,rb,kind})
}
function shatter17(t,center,amount){
 const pane=own12(t,new T.BufferGeometry())
 pane.setAttribute('position',new T.Float32BufferAttribute([-.72,-.44,0, .75,-.15,.13, -.23,.78,-.06],3))
 pane.computeVertexNormals()
 const lens=own12(t,new T.MeshStandardMaterial({color:0xc2fbff,emissive:0x33536b,metalness:.59,roughness:.075,side:T.DoubleSide}))
 const rand=()=>rngImpact17(t)
 for(let j=0;j<amount&&t.shards.length<50;j++){
  const mesh=new T.Mesh(pane,lens),s=(.033+rand()*.105)*(t.air?1.6:1)
  mesh.scale.set(s,s*.63,s)
  const pivot=center.clone().add(new V(rand()-.5,rand()*.28,rand()-.5).multiplyScalar(t.air?1.5:.67))
  release17(t,mesh,pivot,new V(s*.53,s*.28,.006),s*s*4.5,'glass')
 }
}
function impact17(t,hit){
 const {pt:loc,speed,n,name:which}=hit,b=t.body
 const first=t.shards.length
 hit.momentum=new V().copy(b.linvel()).multiplyScalar(b.mass())
 t.hit17=hit;t.contact=.28;t.impact=speed;t.struck=t.clock;t.collisionPoint=loc.clone()
 const stress=clamp(speed/(t.air?26:32),0,1)
 t.flash=stress
 t.health=Math.max(0,t.health-Math.max(2,(speed-2)**1.49*(t.air?1.18:.72)))
 t.m.position.copy(b.translation());t.m.quaternion.copy(b.rotation());t.m.updateMatrixWorld(true)
 const point=t.m.worldToLocal(loc.clone()),normal=n.clone().applyQuaternion(t.m.quaternion.clone().invert())
 const radius=t.air?Math.min(8,2+speed*.139):Math.min(2.65,.52+speed*.072)
 const glass=crush17(t,point,normal,radius,speed)
 // Oncoming fleet vehicles share geometry until the first strike. Isolate
 // that one car before applying its own mass-weighted share of the damage.
 const car=hit.driver
 if(car?.m){
  const body=car.rb,model=car.m
  if(!car.privateHull17){
   car.privateHull17=true
   model.traverse(o=>{if(o.isMesh&&!/^(Interior|Wheel|NearWall)/.test(o.name))o.geometry=own12(t,o.geometry.clone())})
  }
  model.position.copy(body.translation());model.quaternion.copy(body.rotation());model.updateMatrixWorld(true)
  const change=hit.closing-speed
  crush17(t,model.worldToLocal(loc.clone()),n.clone().negate().applyQuaternion(model.quaternion.clone().invert()),Math.min(2.65,.52+change*.072),change,model)
 }
 t.wear17=clamp((100-t.health)/100,0,1)
 t.pull17=-clamp(point.z/(t.air?4:1),-1,1)*t.wear17*.16
 if(t.air&&speed>11){
  const side=which.startsWith('wing')?Number(which.slice(4)):Math.sign(point.z)||1
  let mass=0
  const drop=[]
  for(const [h,name] of t.parts)if(name==='wing'+side){mass+=t.world.getCollider(h).mass();drop.push(h)}
  if(mass&&fracture17(t,true,new V(0,0,side),0,mass)){
   t.split.add('wing'+side);t.breakSide17=side
   for(const h of drop){t.world.removeCollider(t.world.getCollider(h),true);t.parts.delete(h)}
   t.health=0
  }
 }else if(!t.air&&speed>14){
  const wheel=t.wheels.filter(o=>o.parent).sort((a,b)=>a.position.distanceToSquared(point)-b.position.distanceToSquared(point))[0]
  if(wheel&&wheel.position.distanceTo(point)<2.58){
   const group=new T.Group(),center=wheel.position.clone()
   group.add(wheel);wheel.position.set(0,0,0)
   release17(t,group,center,new V(.35,.35,.12),24,'wheel')
   t.split.add(wheel.name);t.wheels=t.wheels.filter(o=>o!==wheel)
   t.wear17=Math.max(.72,t.wear17);t.pull17=-Math.sign(center.z)*.14
  }
 }
 if(speed>=10&&t.shards.length<44){
  const offset=t.air?1.22:.34
  const tangent=new V().crossVectors(normal,Math.abs(normal.y)>.93?X12:Y12).normalize()
  const core=point.clone().addScaledVector(normal,.35*radius)
  for(const k of speed>18?[1,-1,0]:[0]){
   const center=core.clone().addScaledVector(tangent,offset*k)
   fracture17(t,false,center,radius*(k?.29:.36),t.air?74:8)
  }
  shatter17(t,glass,Math.floor(6+19*stress))
 }
 if(t.shards.length>first){
  // Preserve the post-solver momentum exactly across the split, including
  // moving centers of mass and the velocity carried off by the wing.
  b.recomputeMassPropertiesFromColliders()
  const rest=hit.momentum.clone()
  for(let j=first;j<t.shards.length;j++){
   const body=t.shards[j].rb
   rest.addScaledVector(body.linvel(),-body.mass())
  }
  b.setLinvel(rest.divideScalar(b.mass()),true)
 }
 if(!t.health){
  b.setEnabledRotations(true,true,true,true);b.setAngularDamping(.88);b.setLinearDamping(.27)
  // Restore pitch/roll from an eccentric contact after releasing the road constraint.
  if(!t.air){
   const arm=loc.clone().sub(b.worldCom())
   const impulse=new V().crossVectors(arm,n).multiplyScalar(b.mass()*speed*.21)
   impulse.y=0;b.applyTorqueImpulse(impulse,true)
  }
 }
 burst17(t,hit,stress)
 if(typeof impactAudio17==='function')impactAudio17(t,stress,loc.clone())
}
// Remove the black background from the Higgsfield plate. Use additional soft
// edge falloff to avoid square borders when a bright plume touches the frame.
function mask17(t,id){
 const masks=t.plumes17??={}
 if(masks[id])return masks[id]
 return masks[id]=own12(t,texture12((c,w,h)=>{
  const im=pictures13[id]
  if(im)c.drawImage(im,0,0,w,h)
  const img=c.getImageData(0,0,w,h),a=img.data
  for(let j=0;j<a.length;j+=4){
   const x=(j/4%w)/w*2-1,y=Math.floor(j/4/w)/h*2-1,edge=clamp((1-x*x-y*y)*3,0,1)
   const opacity=im?clamp((a[j]-6)/165,0,1):Math.exp(-4*(x*x+y*y))
   a[j+3]=255*edge*opacity
   if(id===91||!im)a[j]=a[j+1]=a[j+2]=255
  }
  c.putImageData(img,0,0)
 },512,512))
}
function burst17(t,hit,k){
 const r=()=>rngImpact17(t),fx=t.bursts17??=[]
 const count=Math.round(16+132*k),points=new T.BufferGeometry()
 const attr=new T.BufferAttribute(new Float32Array(count*6),3)
 points.setAttribute('position',attr)
 const colors=[]
 for(let i=0;i<count;i++)colors.push(2.4,.36,.035, 5,2.2,.62)
 points.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const lines=new T.LineSegments(points,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 const sparks=[],sprites=[]
 lines.frustumCulled=false;t.sc.add(lines)
 for(let j=0;j<count;j++){
  const v=new V((r()-.5)*19,r()*13,(r()-.5)*21).addScaledVector(hit.n,r()*19).multiplyScalar(.32+k).addScaledVector(hit.incoming,.24*r())
  sparks.push({v,p:hit.pt.clone(),life:.12+r()*(.12+k*.71)})
 }
 const add=(hot,duration,delay)=>{
  const mat=new T.SpriteMaterial({map:mask17(t,hot?90:91),transparent:true,blending:hot?T.AdditiveBlending:T.NormalBlending,depthWrite:false})
  const o=new T.Sprite(mat);t.sc.add(o)
  mat.rotation=(r()-.5)*(hot?6:1.3)
  const v=new V(1.2+r()*1.9,r()*1.7+1,(r()-.5)*1.4)
  sprites.push({o,v,p:hit.pt.clone(),duration,delay,hot,scale:(1+r())*k*(t.air?4.9:1.8)})
 }
 if(k>.22)add(true,.38,0)
 if(t.air&&!t.health)for(let j=1;j<=6;j++)add(true,.29,.13*j)
 if(k>.38)for(let j=0;j<(t.health?5:22);j++)add(false,1.55+r()*2.4,j*.102)
 fx.push({lines,sparks,sprites,age:0,k,life:sprites.length?6.28:1.1})
}
function updateImpact17(t,dt){
 t.flash=Math.max(0,t.flash-dt*2.85)
 t.lamp.position.copy(t.collisionPoint||t.m.position).addScaledVector(Y12,t.air?2:1)
 t.lamp.intensity=(t.air?780:106)*t.flash*t.flash
 if(!t.bursts17)return
 t.bursts17=t.bursts17.filter(f=>{
  f.age+=dt
  if(f.age>f.life){disposeBurst17(t,f);return false}
  const {lines,sparks,sprites,age}=f
  scrape17(t,f,dt)
  lines.visible=age<(t.air?3:1)
  if(lines.visible){
   const a=lines.geometry.attributes.position
   sparks.forEach(({p,v,life},j)=>{
    if(age>life){a.setXYZ(j*2,0,0,0);a.setXYZ(j*2+1,0,0,0);return}
    v.multiplyScalar(Math.exp(-dt*1.27));v.y-=dt*13
    p.addScaledVector(v,dt)
    if(p.y<.05){p.y=.05;v.y=Math.abs(v.y)*.38}
    const h=.023*Math.min(1,(life-age)*4)
    a.setXYZ(2*j,p.x-v.x*h,p.y-v.y*h,p.z-v.z*h);a.setXYZ(2*j+1,p.x,p.y,p.z)
   })
   a.needsUpdate=true;lines.material.opacity=clamp((t.air?3:1)-age,0,1)
  }
  for(const s of sprites){
   const {o,v,hot,delay,duration,scale}=s,u=(age-delay)/duration
   o.visible=u>=0&&u<1
   if(!o.visible)continue
   if(!s.started){
    s.started=true
    if(delay>.12){
     // Emit once from the damaged wing root. Smoke then drifts in world
     // space even when the aircraft tumbles or slides down the runway.
     if(t.air&&t.breakSide17){
      s.p.set(-2.7,hot?1.25:2.2,t.breakSide17*(t.i===3?3.22:2.38)).applyQuaternion(t.m.quaternion).add(t.m.position)
     }else s.p.copy(t.m.position).addScaledVector(Y12,t.air?1.5:.66)
     s.p.y=Math.max(.12,s.p.y)
    }
   }
   o.position.copy(s.p).addScaledVector(v,hot?.1:u*duration*.62)
   o.scale.setScalar(scale*(hot?1.3+u*1.9:.61+u*1.43))
   o.material.opacity=hot?Math.pow(1-u,1.1):Math.min(1,u*8)*(1-u)*.55
   if(hot&&delay>0)o.material.opacity*=.39
   if(!hot)o.material.color.setHex(u<.084?0xff994b:0x59626b)
   o.material.rotation+=dt*.13
  }
  return true
 })
}
function disposeBurst17(t,f){
 t.sc.remove(f.lines);f.lines.geometry.dispose();f.lines.material.dispose()
 for(const {o} of f.sprites){t.sc.remove(o);o.material.dispose()}
}
// Crash Lab reuses South Port, its collisions and the four drivable hulls.
// Slow motion changes the wall clock, never the physics step or incident speed.
function lab17(i=0,slow=true){
 start12(i)
 const t=bay,b=t.body
 t.lab17={slow,paused:false,orbit:false,az:0,el:t.air?.29:.21,zoom:i===1?1.13:i===4?1.1:1,rate:1}
 if(t.air){
  b.setTranslation({x:-123,y:35,z:172},true)
  b.setLinvel({x:55,y:-14,z:0},true)
  b.setRotation(q12().setFromEuler(new T.Euler(.32,0,-.21,'YZX')),true)
 }else{
  b.setTranslation({x:160,y:.035,z:-5},true)
  b.setRotation(q12().setFromAxisAngle(Y12,-.085),true)
  b.setLinvel({x:35,y:0,z:2.95},true)
 }
 buttons17(t)
}
function buttons17(t){
 const lab=t.lab17
 acts=[]
 const control=(key,label,on=false)=>btn(label,()=>keyLab17(t,key),on?'primary':'')
 ui.innerHTML='<div class=hud style="min-width:min(290px,90vw)"><small>CRASH LAB &nbsp; / &nbsp; '+fleet11[t.i].toUpperCase()+'</small><div id=speed12></div><div id=armor12 style="height:2px;background:#61dfd3"></div><div id=loss12 style="font:12px/1.8 monospace;color:#ffd29f"></div></div><div class=menu style="max-width:98vw">'+
 [0,1,3,4].map((i,j)=>control(''+(j+1),['Coupe','Sedan','Shuttle','Jet'][j],i===t.i)).join('')+
 control('r','Replay R')+control('s',lab.slow?'Auto slow-mo S':'Real time S',lab.slow)+control(' ',lab.paused?'Resume':'Pause')+
 control('c',lab.orbit?'Follow C':'Orbit C')+control('escape','Exit')+'</div>'
 $('mini12')?.remove()
}
function keyLab17(t,k){
 const lab=t.lab17
 if(k==='escape')return exit11()
 if(k==='r')return lab17(t.i,lab.slow)
 if(['1','2','3','4'].includes(k))return lab17([0,1,3,4][+k-1],lab.slow)
 if(k===' ')lab.paused=!lab.paused
 else if(k==='s')lab.slow=!lab.slow
 else if(k==='c'){lab.orbit=!lab.orbit;lab.az=0}
 else return
 buttons17(t)
}
function clockLab17(t,dt){
 const l=t.lab17
 if(l.orbit&&!l.drag)l.az+=dt*.4
 const since=t.clock-(t.struck??1000)
 l.rate=l.paused?0:l.slow&&since>=0&&since<1.3?.22:1
 return dt*l.rate
}
function cameraLab17(t,p){
 const l=t.lab17,c=t.c
 const phase=t.impact?clamp((t.clock-t.struck)/1.7,0,1):0
 const angle=(t.air?.69:-.47)+l.az-phase*.46
 const aim=p.clone().addScaledVector(Y12,t.air?1.1:.63)
 const dist=(t.air?27:6.43)*(1+phase*.21)*l.zoom*Math.max(1,1.52/c.aspect)
 c.position.set(Math.sin(angle)*Math.cos(l.el),Math.sin(l.el),Math.cos(angle)*Math.cos(l.el)).multiplyScalar(dist).add(aim)
 if(!t.air&&Math.abs(c.position.z)<11&&c.position.x>210.2){
  const clearance=(c.position.x-aim.x)/Math.max(1,210.2-aim.x)
  c.position.y=Math.max(c.position.y,aim.y+(3.04-aim.y)*clearance)
 }
 c.position.y=Math.max(.53,c.position.y)
 c.lookAt(aim);c.rotateZ(t.flash*Math.sin(t.clock*64)*.017)
 c.fov=t.air?43:38;c.updateProjectionMatrix()
}
function readout17(t,speed){
 const l=t.lab17,h=t.hit17
 $('speed12').textContent=Math.round(speed*3.6)+' km/h   ·   '+(l.paused?'Paused':l.rate.toFixed(2)+'×')+'   ·   '+(t.health?'Hull '+Math.ceil(t.health)+'%':'Wrecked')
 $('loss12').textContent=h?h.closing.toFixed(1)+' m/s  ·  '+Math.round(h.joules/1000).toLocaleString('en-US')+' kJ  ·  '+t.shards.length+' parts':'Drag to orbit   /   Scroll to zoom'
}
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!bay?.lab17)return
 bay.lab17.drag=[e.clientX,e.clientY];renderer.domElement.setPointerCapture(e.pointerId)
})
renderer.domElement.addEventListener('pointermove',e=>{
 const l=bay?.lab17
 if(!l?.drag)return
 l.az-=(e.clientX-l.drag[0])*.009;l.el=clamp(l.el+(e.clientY-l.drag[1])*.006,-.08,1.38)
 l.drag=[e.clientX,e.clientY]
})
renderer.domElement.addEventListener('lostpointercapture',()=>{if(bay?.lab17)bay.lab17.drag=null})
renderer.domElement.addEventListener('wheel',e=>{const l=bay?.lab17;if(l)l.zoom=clamp(l.zoom+e.deltaY*.001,.58,2.25)})

// Reflective emergency shutters on the two existing South Port crash barriers.
// The same meshes and collision extents are present in the campaign and lab.
function barrier17(t,b){
 const map=own12(t,texture12((c,w,h)=>{
  const im=pictures13[88]||pictures13[8]
  c.fillStyle='#4e5c60';c.fillRect(0,0,w,h)
  if(im){c.globalAlpha=.57;c.drawImage(im,0,0,w,h);c.globalAlpha=1}
  c.fillStyle='#0c1821';c.fillRect(0,111,w,87);c.fillRect(0,486,w,79)
  for(let x=-140;x<w+140;x+=116){
   c.fillStyle='#ed9a49';c.beginPath()
   c.moveTo(x,117);c.lineTo(x+53,117);c.lineTo(x+1,191);c.lineTo(x-52,191);c.fill()
  }
  c.font='bold 75px monospace';c.fillStyle='#f1e7ce';c.fillText('SOUTH PORT',50,335)
  c.font='bold 31px monospace';c.fillStyle='#ffc37c';c.fillText('EMERGENCY BARRIER     /     09',56,398)
  c.font='bold 160px monospace';c.fillStyle='#eec392';c.fillText('09',749,396)
  if(im){c.globalAlpha=.48;c.globalCompositeOperation='multiply';c.drawImage(im,0,0,w,h)}
 },1024,640))
 const mat=own12(t,new T.MeshStandardMaterial({map,metalness:.49,roughness:.43,bumpMap:map,bumpScale:.007}))
 const plate=own12(t,new T.PlaneGeometry(4.36,2.764))
 for(const sign of [-1,1]){
  const x=sign*211
  for(let q=-2;q<=2;q++){
   const z=q*4.4
   b('45464b',x,1.4,z,1.21,2.8,4.39)
   const face=new T.Mesh(plate,mat)
   face.castShadow=face.receiveShadow=true
   face.position.set(x-sign*.611,1.4,z);face.rotation.y=-sign*Math.PI/2;t.sc.add(face)
   b('1a2328',x,2.73,z,1.26,.16,4.38)
   for(const dir of [-1,1]){
    b('!ff6a21',x,2.74,z+dir*1.41,1.28,.088,1.29)
    b('19232e',x,.48,z+dir*2.09,1.3,.96,.18)
   }
   for(let k=-5;k<=5;k++)b('1a2227',x,.47,z+k*.35,1.26,.31,.29)
  }
 }
}
// Contact trails from the skidding fuselage and detached wing. Reusable strips
// share one instanced draw. New sparks inherit the velocity of the scraping body.
function scrape17(t,f,dt){
 if(!t.air||t.health||f.age>2.6||dt<=0)return
 const r=()=>rngImpact17(t)
 const trail=t.scuff17??=(()=>{
  const m=own12(t,new T.InstancedMesh(own12(t,new T.PlaneGeometry(1,1)),own12(t,new T.MeshBasicMaterial({color:0x0d0f11,transparent:true,depthWrite:false,opacity:.55})),240))
  m.count=0;m.frustumCulled=false;t.sc.add(m);return m
 })()
 for(const body of [t.body,t.shards.find(o=>o.kind==='wing')?.rb]){
  if(!body)continue
  const p=new V().copy(body.translation()),v=new V().copy(body.linvel())
  if(p.y>1.75||v.length()<6)continue
  const wing=body!==t.body
  p.y=.054
  const len=Math.hypot(v.x,v.z),az=Math.atan2(-v.z,v.x)
  const prev=wing?'wingTrack':'bodyTrack'
  if(!f[prev]||p.distanceToSquared(f[prev])>1.9){
   if(trail.count<trail.instanceMatrix.count){
    const o=new T.Object3D()
    o.rotation.set(-Math.PI/2,az,0,'YXZ')
    o.position.copy(p);o.scale.set(Math.max(len*dt,1.7),wing?.24:.57,1);o.updateMatrix()
    trail.setMatrixAt(trail.count++,o.matrix);trail.instanceMatrix.needsUpdate=true
   }
   f[prev]=p.clone()
  }
  f.residue=(f.residue||0)+dt*len*5
  for(;f.residue>=1;f.residue--){
   const s=f.sparks.find(a=>a.life<f.age)
   if(!s)break
   s.p.copy(p);s.p.z+=(r()-.5)*(wing?1.6:3.2)
   s.v.set((r()-.7)*13,r()*7,(r()-.5)*12).addScaledVector(v,r()*.44)
   s.life=f.age+.12+r()*.33
  }
  f.residue=Math.min(f.residue,1)
 }
}
