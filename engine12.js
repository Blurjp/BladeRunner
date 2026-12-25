import RP from '@dimforge/rapier3d-compat'
const vec12=(x=0,y=0,z=0)=>new V(x,y,z), q12=()=>new T.Quaternion(), Y12=vec12(0,1,0),Z12=vec12(0,0,1),X12=vec12(1,0,0)
const axis12=(a,b)=>Number(!!keys[a])-Number(!!keys[b])
function mark12(o){o.userData.local11=true;return o}
function grade12(t){
 if(!cinema)return renderer.render(t.sc,t.c)
 let w=renderer.domElement.width,h=renderer.domElement.height,scale=Math.min(1,1680/w)
 w=Math.floor(w*scale);h=Math.floor(h*scale)
 if(filmBuffer.width!==w||filmBuffer.height!==h)filmBuffer.setSize(w,h)
 uniforms.texel.value.set(1/w,1/h);uniforms.clock.value=t.clock;uniforms.power.value=.018;uniforms.plane.value=6
 renderer.setRenderTarget(filmBuffer);renderer.render(t.sc,t.c);renderer.setRenderTarget(null);renderer.render(display,screenCam)
}
function dispose12(t){
 if(t.world){t.world.free();t.events.free()}
 if(t.owned)for(let x of t.owned)x.dispose()
}
function own12(t,o){(t.owned??=new Set()).add(o);return o}
function texture12(draw,w=512,h=512){
 let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h)
 let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
function batches12(t){
 const bins=new Map()
 function add(mat,x,y,z,w,h,d,yaw=0){
  if(!bins.has(mat))bins.set(mat,[])
  temp.position.set(x,y,z);temp.rotation.set(0,yaw,0);temp.scale.set(w,h,d);temp.updateMatrix();bins.get(mat).push(temp.matrix.clone())
 }
 function flush(){
  let geo=own12(t,new T.BoxGeometry())
  for(let [mat,arr] of bins){
   let m=typeof mat==='string'?(mat[0]==='!'?new T.MeshBasicMaterial({color:'#'+mat.slice(1)}):new T.MeshStandardMaterial({color:'#'+mat,metalness:.41,roughness:.52})):mat
   let mesh=new T.InstancedMesh(geo,own12(t,m),arr.length);arr.forEach((a,i)=>mesh.setMatrixAt(i,a));own12(t,mesh);t.sc.add(mesh)
  }
 }
 return [add,flush]
}
function solid12(t,x,y,z,w,h,d){
 let o=t.world.createCollider(RP.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z).setFriction(.48).setRestitution(.09))
 return o
}
function city12(t){
 let seed=89077;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 t.sc.background=new T.Color(0x33485d);t.sc.fog=new T.FogExp2(0x354e62,t.air?.00295:.0085)
 const [b,flush]=batches12(t)
 let sky=texture12((c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);['#02081a','#0e223c','#39556a','#d07a46','#374d62','#162330'].forEach((v,i)=>g.addColorStop([0,.29,.435,.493,.525,1][i],v));c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<9000;i++){c.fillStyle='rgba(10,20,36,.017)';c.fillRect(rand()*w,rand()*h,rand()*79,rand()*4)}
 },1024,1024)
 let dome=local11(new T.SphereGeometry(1200,36,24),new T.MeshBasicMaterial({side:T.BackSide,map:sky,fog:false,depthWrite:false}),0,0,0);t.dome=dome
 let asphalt=texture12((c,w,h)=>{
  c.fillStyle='#24323e';c.fillRect(0,0,w,h)
  for(let j=0;j<48000;j++){c.fillStyle=rand()<.5?'#060f1940':'#b1c8ce22';c.fillRect(rand()*w,rand()*h,1+rand()*2,rand()*3)}
  for(let j=0;j<96;j++){c.fillStyle='#111c2438';c.fillRect(rand()*w,rand()*h,1,rand()*127)}
 })
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(140,140)
 let ground=local11(new T.PlaneGeometry(2600,2600),new T.MeshStandardMaterial({map:asphalt,roughness:.48,metalness:.45,envMapIntensity:.26,bumpMap:asphalt,bumpScale:.14}),0,0,0);ground.rotation.x=-Math.PI/2
 t.floor=solid12(t,0,-3,0,2600,6,2600)
 let facades=[]
 for(let a=0;a<6;a++){
  let tex=own12(t,texture12((c,w,h)=>{
   c.fillStyle=['#162331','#16212a','#212935','#1e2b39','#102332','#292831'][a];c.fillRect(0,0,w,h)
   for(let y=0;y<30;y++)for(let x=0;x<12;x++){
    let u=x*32,v=y*32,g=rand()
    c.fillStyle=g<.56?'#091421':g<.72?'#325062':g<.86?'#608899':g<.936?'#f1a766':'#a3edfd'
    c.fillRect(u+3,v+5,27,17);c.fillStyle='#0e1a24ab';c.fillRect(u+16,v+4,2,19);c.fillRect(u,v+22,32,4)
    if(rand()<.53)c.fillRect(u+3,v+5,27,rand()*14)
   }
  },384,960))
  facades.push(new T.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:1.4,roughness:.36,metalness:.24}))
 }
 const colors=['!ff9750','!67edff','!ff5444','!adacf8'],names=['TIDE COURT','GATE 09','NORTH PIER','MERCY','LOW TIDE','KAIROS','NIGHT SHIFT','FLIGHT 608','SALT & STEAM','ECHO']
 t.blocks=[]
 for(let j=-5;j<=5;j++)for(let k=-5;k<=5;k++){
  let x=j*86+43,z=k*86+43
  if(z>85&&z<260&&Math.abs(x)<460)continue
  for(let dz of [-15,15])for(let dx of [-15,15]){
   let xx=x+dx,zz=z+dz,w=24+rand()*5,d=24+rand()*5,h=18+rand()**2*136,c=colors[Math.floor(rand()*4)]
   if(Math.abs(xx)>480||Math.abs(zz)>480)continue
   b(facades[Math.floor(rand()*6)],xx,h/2+3,zz,w,h,d)
   b('19232b',xx,3,zz,w+.6,6,d+.6);b('283746',xx,6.17,zz,w+1.4,.5,d+1.4)
   b('1d2b39',xx,h+4,zz,w*.74,3,d*.79)
   b('!ff3a24',xx,h+6,zz,.64,.74,.64)
   b(c,xx,5.37,zz+Math.sign(dz)*(d/2+.42),w*.93,.17,.15)
   b(c,xx+Math.sign(dx)*(w/2+.41),5.37,zz,.13,.15,d*.93)
   b(c,xx+Math.sign(dx)*(w/2+.04),h*.59,zz+Math.sign(dz)*d*.472,.27,h*.61,.27)
   solid12(t,xx,(h+4)*.5,zz,w+.6,h+4,d+.6);t.blocks.push([xx,zz,w*.5+.3,d*.5+.3,h+4])
   if(Math.abs(x)<180&&Math.abs(z)<180){
    for(let q=-2;q<3;q++){
     b('07131c',xx+q*4.42,2.45,zz+Math.sign(dz)*(d/2+.37),3.93,4.4,.12)
     b('264252',xx+q*4.42,2.52,zz+Math.sign(dz)*(d/2+.46),3.41,3.22,.1)
    }
    let sign=lightbox(xx,8.67,zz+Math.sign(dz)*(d/2+.62),14,4.4,[names[Math.floor(rand()*names.length)],'D I S T R I C T    /    0 9'],'#'+c.slice(1),'#08151e')
    if(dz<0)sign.rotation.y=Math.PI;t.sc.add(mark12(sign))
    if(!t.air)glow11(xx,.014,zz+Math.sign(dz)*(d*.5+3.4),19,12,parseInt(c.slice(1),16),.25)
   }
  }
 }
 for(let a=-5;a<=5;a++)for(let j=-47;j<=47;j++){
  let x=j*9,z=a*86
  if(Math.abs(z-172)>60){
   b('b69f68',x,.014,z,4.7,.024,.14)
   if(Math.abs(x%86)>13){
    for(let s of [-1,1])b('737d81',x,.014,z+10*s,9,.018,.116)
    if(j%3===0)for(let s of [-1,1]){
     b('354657',x,4.5,z+11*s,.18,9,.18);b('!ffc775',x,9,z+9.6*s,.4,.099,3.3)
     if(!t.air&&Math.abs(x)<170&&Math.abs(z)<90)glow11(x,.018,z+8*s,7,14,0xff984c,.24)
    }
   }
  }
  if(Math.abs(x-172)>62)b('b69f68',z,.015,x,.141,.023,4.72)
 }
 for(let j=-40;j<=40;j++){
  b('c3c7b9',j*10,.016,172,5,.021,.35)
  for(let s of [-1,1]){
   b('!71dfff',j*10,.12,172+22*s,.88,.24,.42)
   b('bac6bf',j*10,.017,172+20*s,10,.021,.29)
   if(Math.abs(j)>34)b('!ffe0a6',j*10,.021,172+8*s,4,.024,11)
  }
 }
 // Barricades at the ends of the central boulevard
 for(let sign of [-1,1]){
  for(let q=-2;q<=2;q++){
   let x=sign*211,z=q*4.4;b('8e8276',x,1.4,z,1.21,2.8,4.39);b('!ff7844',x,2.8,z,1.24,.114,4.34)
   for(let j=-2;j<=2;j++)b('222530',x,1.46,z+j*.831,1.26,.84,.433)
  }
  solid12(t,sign*211,1.4,0,1.22,2.8,22);t.blocks.push([sign*211,0,.61,11,2.8])
 }
 flush()
 t.dust=[]
 let drops12=[]
 for(let j=0;j<1100;j++){let x=rand()*52-26,y=rand()*29-9,z=rand()*52-26;drops12.push(x,y,z,x+.091,y+.63,z+.033)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(drops12,3));t.rain=mark12(new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,opacity:.165,color:0xacddec,depthWrite:false})));t.sc.add(t.rain)
}
function start12(i=0,crash=false){
 if(i===2)return board12(i,true)
 let t=new11(i,'roam');t.air=i>=3;t.world=new RP.World({x:0,y:-9.81,z:0});t.events=new RP.EventQueue(true)
 let w=t.world;w.timestep=1/90;w.maxCcdSubsteps=4;t.c.far=1800;t.c.fov=t.air?59:61
 t.m.traverse(o=>{if(o.isMesh){o.geometry=own12(t,o.geometry.clone());if(o.geometry.index==null)o.geometry.setIndex(Array.from({length:o.geometry.attributes.position.count},(_,j)=>j))}})
 t.wheels=[];t.m.traverse(o=>{if(o.name.startsWith('Wheel')&&!o.isMesh)t.wheels.push(o)})
 city12(t)
 t.body=w.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(t.air?-328:-116,t.air?(crash?38:78):.09,t.air?172:-3.7).setCcdEnabled(true).setAngularDamping(.76))
 if(!t.air)t.body.setEnabledRotations(false,true,false,true)
 let h=t.air?.98:.519
 t.parts=new Map()
 function hull(name,x,y,z,l,d,b,mass){
  let c=w.createCollider(RP.ColliderDesc.cuboid(l,d,b).setTranslation(x,y,z).setMass(mass).setRestitution(.13).setFriction(t.air?.39:.12).setActiveEvents(RP.ActiveEvents.COLLISION_EVENTS),t.body)
  t.parts.set(c.handle,name)
 }
 if(t.air){
  hull('body',0,1.12,0,11.62,1.94,1.764,11800)
  for(let s of [-1,1])hull('wing'+s,-3.7,.77,s*(i===3?5.4:6.6),2.63,.53,i===3?3.71:5.33,830)
  t.body.setLinvel({x:62,y:crash?-19:0,z:0},true)
 }else{
  hull('body',0,.553,0,i?3.19:2.415,.553,.969,i?2140:1530)
  hull('roof',-.36,1.135,0,i?1.779:1.18,.189,.801,124)
 }
 Object.assign(t,{boost:.61,acc:0,health:100,impact:0,shards:[],split:new Set(),pitch:crash?-.3:0,yaw:0,bank:0,steer:0,front:false,contact:0,travel:0,demo:crash,cameraTurn:0,fatigue:0})
 t.shadow=glow11(0,.03,0,t.air?32:7,t.air?16:3.52,0,1)
 t.lamp=new T.PointLight(0xff7d28,0,26);t.sc.add(t.lamp)
 if(!t.air){
  let a=new T.SpotLight(0xffdeb1,340,39,.51,.64,1.4);a.position.set(2.1,.802,0);a.target.position.set(16,-.45,0);t.m.add(a,a.target)
  glow11(0,.017,0,1,1,0xffcd92,.04)
 }
 flightHud12()
}
function flightHud12(){
 let t=bay;acts=[];t.idle=false;keys={}
 ui.innerHTML='<div class=hud style="min-width:250px"><small>'+fleet11[t.i].toUpperCase()+'  /  SOUTH PORT</small><div id=speed12></div><div id=armor12 style="height:3px;background:#69ead5"></div><div id=loss12></div></div><div class=menu>'+btn('Restart R',()=>start12(t.i))+btn('Camera C',()=>t.front=!t.front)+btn('Hangar',()=>show11(t.i))+btn('Pause Esc',pause12)+'<span>'+(t.air?'W/S pitch up/down · A/D bank · Q/E yaw · Shift/Ctrl throttle · Space brake':'W/S accelerate / reverse · A/D steer · Space handbrake · Shift boost')+'</span></div>'
}
function pause12(){
 let t=bay;t.idle=true;acts=[];keys={}
 panel('SOUTH PORT',fleet11[t.i],'<p>'+(t.air?'W raises the nose, S lowers it. Hold A or D to bank into a turn. Q and E adjust heading. Shift adds thrust, Ctrl reduces it. Keep airspeed above 33 m/s. The runway runs east to west at Z +172. Slow down and level the wings before touchdown.':'W accelerates. S brakes and reverses. A and D steer. Shift boosts. Space applies the handbrake. The boulevard ends in barriers. Turn at the marked crossings to explore the port.')+'</p>'+row4(btn('Resume',flightHud12,'primary'),btn('Restart',()=>start12(t.i)),btn('Hangar',()=>show11(t.i))),false)
}
function fracture12(t,group,point,radius){
 let chunks=new T.Group(),inv=t.m.matrixWorld.clone().invert(),pos=new V(),box=new T.Box3()
 t.m.traverse(m=>{
  if(!m.isMesh||!m.visible||m.name.startsWith('Interior')||m.name.startsWith('NearWall')||m.name.startsWith('Wheel'))return
  let geo=m.geometry,a=geo.attributes.position,idx=geo.index.array,keep=[],cut=[],mt=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld)
  let ar=[]
  for(let j=0;j<idx.length;j+=3){
   pos.fromBufferAttribute(a,idx[j]).applyMatrix4(mt)
   if(group==='wing'?(pos.z*Math.sign(point.z)>2.33):pos.distanceToSquared(point)<radius*radius)cut.push(idx[j],idx[j+1],idx[j+2]);else keep.push(idx[j],idx[j+1],idx[j+2])
  }
  if(!cut.length)return
  geo.setIndex(keep)
  for(let j of cut){pos.fromBufferAttribute(a,j).applyMatrix4(mt);ar.push(pos.x,pos.y,pos.z);box.expandByPoint(pos)}
  let g=own12(t,new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.computeVertexNormals();chunks.add(new T.Mesh(g,m.material))
 })
 if(!chunks.children.length)return
 let pivot=box.getCenter(new V()),size=box.getSize(new V()).multiplyScalar(.39)
 for(let o of chunks.children)o.position.copy(pivot).negate()
 debris12(t,chunks,pivot,size,group==='wing'?676:31)
}
function debris12(t,model,pivot,size,mass){
 let rot=q12().copy(t.body.rotation()),p=pivot.clone().applyQuaternion(rot).add(t.body.translation())
 let vel=vec12().copy(t.body.linvel()).multiplyScalar(.68);vel.y+=3+Math.random()*4;vel.z+=Math.sign(pivot.z)*4
 let rb=t.world.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(rot).setCcdEnabled(true).setAngularDamping(.76).setLinearDamping(.15))
 t.world.createCollider(RP.ColliderDesc.cuboid(Math.max(.09,size.x),Math.max(.07,size.y),Math.max(.09,size.z)).setMass(mass).setRestitution(.25).setFriction(.6).setCollisionGroups(0x00020002),rb)
 rb.setLinvel(vel,true);rb.setAngvel({x:3,y:2*Math.random()-1,z:4},true)
 t.sc.add(model);t.shards.push({model,rb})
}
function impact12(t,loc,speed,which,n){
 if(speed<3||t.contact>0||t.split.size>9)return
 t.contact=.28;t.impact=speed;t.flash=1;t.collisionPoint=loc.clone()
 let loss=Math.max(2,(speed-2)**1.49*(t.air?1.18:.72))
 t.health=Math.max(0,t.health-loss)
 t.m.position.copy(t.body.translation());t.m.quaternion.copy(t.body.rotation());t.m.updateMatrixWorld(true)
 let inv=t.m.matrixWorld.clone().invert(),pt=loc.clone().applyMatrix4(inv)
 let radius=t.air?Math.min(8,2+speed*.139):Math.min(2.37,.51+speed*.066)
 let target=vec12().copy(n).applyQuaternion(t.m.quaternion.clone().invert())
 if(target.dot(pt)>0)target.negate()
 let count=0
 t.m.traverse(m=>{
  if(!m.isMesh||/^(Interior|Wheel|NearWall)/.test(m.name))return
  let g=m.geometry,a=g.attributes.position,v=new V(),mt=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),mi=mt.clone().invert(),changed=false
  for(let j=0;j<a.count;j++){
   v.fromBufferAttribute(a,j).applyMatrix4(mt)
   let factor=1-v.distanceTo(pt)/radius
   if(factor<=0)continue
   let amount=Math.min(radius*.62,speed*(t.air?.093:.043))*factor**1.45
   v.addScaledVector(target,amount*(.94+.09*Math.cos(v.z*34+v.y*24)))
   v.y+=amount*.11*Math.sin(v.x*14+v.z*23);v.applyMatrix4(mi);a.setXYZ(j,v.x,v.y,v.z);changed=true;count++
  }
  if(changed){a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()}
 })
 t.dents=(t.dents||0)+count
 if(t.air&&speed>11){
  let side=which.startsWith('wing')?Number(which.slice(4)):Math.sign(pt.z)||1
  if(!t.split.has('wing'+side)){
   t.split.add('wing'+side);fracture12(t,'wing',new V(0,0,side),0)
   for(let [h,name] of t.parts)if(name==='wing'+side){let obj=t.world.getCollider(h);if(obj)t.world.removeCollider(obj,true);t.parts.delete(h)}
   t.health=0
  }
 }else if(!t.air&&speed>14){
  let nearest=t.wheels.filter(o=>o.parent).sort((a,b)=>a.position.distanceTo(pt)-b.position.distanceTo(pt))[0]
  if(nearest&&nearest.position.distanceTo(pt)<2.35){
   let group=new T.Group(),center=nearest.position.clone();group.add(nearest);nearest.position.set(0,0,0);debris12(t,group,center,vec12(.32,.32,.12),24);t.split.add(nearest.name);t.wheels=t.wheels.filter(o=>o!==nearest)
  }
 }
 if(speed>9&&t.shards.length<10)fracture12(t,'skin',pt.clone().addScaledVector(target,.39*radius),radius*.47)
 if(t.health<=0){t.body.setEnabledRotations(true,true,true,true);t.body.setAngularDamping(1.07);t.body.setLinearDamping(.41);t.body.setAngvel({x:target.z*2+.65,y:target.x*1.39,z:Math.sign(pt.x)*1.18},true)}
 let fire=t.health===0
 for(let j=0;j<(fire?56:24)&&t.dust.length<105;j++){
  let a=local11(new T.BoxGeometry(.045,.045,.39),new T.MeshBasicMaterial({color:j%2?0xffab39:0xfff5ad}),loc.x,Math.max(.24,loc.y),loc.z)
  let v=vec12(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(6+Math.random()*14)
  t.dust.push({a,v,life:Math.random()*.84+.28})
 }
 if(fire&&!t.smoke){
  t.smoke=[]
  let smoke=own12(t,texture12((c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'#fff');g.addColorStop(.37,'#fff9');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,w,h)},128,128))
  for(let i=0;i<28;i++){let m=own12(t,new T.SpriteMaterial({map:smoke,transparent:true,depthWrite:false}));let o=new T.Sprite(m);t.sc.add(o);t.smoke.push(o)}
 }
}
function step12(t,dt){
 let b=t.body,v=vec12().copy(b.linvel()),rot=q12().copy(b.rotation()),pos=vec12().copy(b.translation())
 let forward=X12.clone().applyQuaternion(rot),right=Z12.clone().applyQuaternion(rot)
 t.contact-=dt
 if(t.health>0){
  if(!t.air){
   let throttle=axis12('w','s')||axis12('arrowup','arrowdown'),steer=axis12('a','d')||axis12('arrowleft','arrowright')
   let f=forward.dot(v),slip=right.dot(v)
   t.steer=T.MathUtils.damp(t.steer,steer,7,dt)
   let accel=throttle*(f*throttle<0?17:throttle>0?keys.shift?14.5:9:6)
   let drive=clamp(f+dt*(accel-f*(.078+.0045*Math.abs(f))),-14,51)
   if(keys[' '])drive=Math.sign(drive)*Math.max(0,Math.abs(drive)-dt*21)
   let drift=slip*Math.exp(-dt*(keys[' ']?1.82:11))
   let vel=forward.clone().multiplyScalar(drive).addScaledVector(right,drift);vel.y=v.y
   b.setLinvel(vel,true);b.setAngvel({x:0,y:t.steer*clamp(drive*.129,-1.25,1.25)*(keys[' ']?1.36:1),z:0},true)
   t.travel+=drive*dt
  }else{
   t.boost=clamp(t.boost+axis12('shift','control')*dt*.46,0,1)
   let pitch=axis12('w','s')||axis12('arrowup','arrowdown'),bank=axis12('d','a')||axis12('arrowright','arrowleft')
   t.pitch=clamp(t.pitch+pitch*dt*.58,-1.06,1.06)
   t.bank=T.MathUtils.damp(t.bank,bank*1.08,2.8,dt)
   t.yaw+=dt*(axis12('q','e')*.43-Math.sin(t.bank)*.76)
   let target=q12().setFromEuler(new T.Euler(t.bank,t.yaw,t.pitch,'YZX'))
   let diff=target.clone().multiply(rot.clone().invert());let dir=diff.w<0?-1:1
   b.setAngvel({x:diff.x*7*dir,y:diff.y*7*dir,z:diff.z*7*dir},true)
   let speed=v.length(),lift=clamp((speed-16)/19,0,1)
   let drag=speed*(.02+.0019*speed+(keys[' ']?.48:0))
   let flow=forward.multiplyScalar(speed).sub(v).multiplyScalar(1.81*lift)
   let force=X12.clone().applyQuaternion(rot).multiplyScalar(t.boost*14.75-drag).add(flow)
   force.y+=9.81*lift*(1-.19*Math.abs(t.bank))
   b.setLinvel(v.clone().addScaledVector(force,dt),true)
  }
 }
 t.world.step(t.events)
 let chosen=null
 t.events.drainCollisionEvents((a,c,start)=>{
  if(!start)return
  let h=t.parts.has(a)?a:t.parts.has(c)?c:null
  if(h===null)return
  let other=h===a?c:a
  let col=t.world.getCollider(h),ext=t.world.getCollider(other)
  if(!col||!ext)return
  t.world.contactPair(col,ext,man=>{
   let n=vec12().copy(man.normal()),hit=Math.abs(v.dot(n)),pt=man.numSolverContacts()?vec12().copy(man.solverContactPoint(0)):pos.clone().addScaledVector(v.clone().normalize(),t.air?8:2)
   if(other===t.floor.handle&&hit<3.6){if(t.air&&!t.landed){t.landed=true;tip('Touchdown • Space to brake')}return}
   if(!chosen||hit>chosen.hit)chosen={pt,hit,n,name:t.parts.get(h)}
  })
 })
 if(chosen)impact12(t,chosen.pt,chosen.hit,chosen.name,chosen.n)
}
function roam12(t,dt){
 if(t.idle)return
 t.acc+=dt
 while(t.acc>=1/90){step12(t,1/90);t.acc-=1/90}
 let p=t.m.position.copy(t.body.translation()),q=t.m.quaternion.copy(t.body.rotation()),v=vec12().copy(t.body.linvel()),speed=v.length()
 if(Math.max(Math.abs(p.x),Math.abs(p.z))>1140||p.y>610||p.y< -12){tip('Returning to port limits');return start12(t.i)}
 for(let wheel of t.wheels){wheel.rotation.set(0,wheel.name.startsWith('WheelF')?t.steer*.35:0,-t.travel/.389,'YXZ')}
 for(let {model,rb} of t.shards){model.position.copy(rb.translation());model.quaternion.copy(rb.rotation())}
 t.flash=Math.max(0,t.flash-dt*2.64)
 for(let item of t.dust){let {a,v}=item;if(item.life<=0)continue;item.life-=dt;v.y-=dt*17;a.position.addScaledVector(v,dt);a.lookAt(a.position.clone().add(v));if(a.position.y<0){a.position.y=.01;v.y=Math.abs(v.y)*.35}a.visible=item.life>0}
 if(t.smoke)t.smoke.forEach((o,j)=>{
  let u=(t.clock*.36+j/28)%1,r=(t.air?7:2.8)*(.32+u)
  o.position.copy(p).add(vec12(u*u*5+Math.sin(j)*r*.26,u*r*1.57+.9,Math.cos(j*4)*r*.43));o.scale.setScalar(r*1.4);o.material.opacity=(1-u)*.67;o.material.color.setHex(u<.18?0xff8220:0x252632)
 })
 t.lamp.position.copy(t.collisionPoint||p).addScaledVector(Y12,2.4);t.lamp.intensity=380*t.flash+(t.smoke?45:0)
 t.shadow.position.set(p.x,.021,p.z);t.shadow.rotation.z=Math.atan2(X12.clone().applyQuaternion(q).z*-1,X12.clone().applyQuaternion(q).x);t.shadow.material.opacity=Math.max(0,1-p.y*.023)
 let f=X12.clone().applyQuaternion(q);f.y=0;f.normalize()
 if(t.health>0)t.lastForward=f;else f=t.lastForward||X12
 let aim=p.clone().addScaledVector(Y12,t.air?2.25:1.04).addScaledVector(f,t.health>0&&!t.front?(t.air?10:2.8):0)
 let dist=t.air?40:t.i===1?11.5:9.25
 let camera=p.clone().addScaledVector(f,dist*(t.front?1:-1)).addScaledVector(Y12,t.air?12:3.62)
 if(t.health<=0)camera.addScaledVector(vec12(f.z,0,-f.x),dist*.66)
 if(!t.seen){t.c.position.copy(camera);t.seen=true}
 t.c.position.lerp(camera,1-Math.exp(-dt*7))
 let delta=t.c.position.clone().sub(aim),ray=new T.Ray(aim,delta.clone().normalize())
 let limit=delta.length()
 for(let [x,z,w,d,h] of t.blocks){
  if(Math.abs(aim.x-x)>w+limit||Math.abs(aim.z-z)>d+limit)continue
  let pt=ray.intersectBox(new T.Box3(vec12(x-w,0,z-d),vec12(x+w,h,z+d)),new V())
  if(pt)limit=Math.min(limit,Math.max(2,pt.distanceTo(aim)-.55))
 }
 t.c.position.copy(aim).addScaledVector(ray.direction,limit);t.c.position.y=Math.max(.71,t.c.position.y)
 t.c.lookAt(aim);t.c.rotateZ(-t.bank*.13||0);t.c.rotateZ(t.flash*Math.sin(t.clock*79)*.05)
 t.c.fov=57+Math.min(11,speed*.2);t.c.updateProjectionMatrix()
 t.dome.position.copy(t.c.position);t.rain.position.copy(t.c.position);t.rain.position.y-=t.clock*13%7
 $('speed12').textContent=Math.round(speed*3.6)+' km/h  ·  '+(t.air?'ALT '+Math.round(p.y)+' m   /   '+Math.round(t.boost*100)+'%':'Hull '+Math.ceil(t.health)+'%')
 $('armor12').style.width=t.health+'%';$('loss12').textContent=(t.health===0?'WRECKED · R to restart':t.impact?'Impact '+t.impact.toFixed(1)+' m/s':t.air?'Runway Z +172 · Z '+Math.round(p.z):'Port grid · '+Math.round(p.x)+' / '+Math.round(p.z))
 grade12(t)
}
