// Spatial authoring layer shared with the offline Blender exporter.
function space16(index){
 const sc=new T.Scene(),owned=new Set(),own=o=>{owned.add(o);return o}
 const r={index,sc,c:new T.PerspectiveCamera(60,cam.aspect,.08,86),clock:0,blocks:[],owned,own,points:[],marks:[],lights:[],x:0,z:6,yaw:0,pitch:0,stride:0}
 const box=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,28)),plane=own(new T.PlaneGeometry()),materials=new Map()
 sc.environment=sky11;sc.environmentIntensity=.22
 sc.background=new T.Color(0x06151f);sc.fog=new T.FogExp2(index?0x122a31:0x182128,index?.037:.028)
 sc.add(new T.HemisphereLight(index?0x86d7f4:0x95bdd3,index?0x403929:0xbb7543,.76))
 function mat(c,lit=false){
  const k=c+' '+lit
  if(!materials.has(k))materials.set(k,own(lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.41,roughness:.44})))
  return materials.get(k)
 }
 function mesh(g,m,x,y,z,w,h,d){
  let o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);sc.add(o);return o
 }
 function slab(x,y,z,w,h,d,c=0x192129,lit=false){return mesh(box,mat(c,lit),x,y,z,w,h,d)}
 function drum(x,y,z,w,h,c=0x192129,lit=false){return mesh(round,mat(c,lit),x,y,z,w,h,w)}
 function panel(x,y,z,w,h,id,angle=0){
  let o=mesh(plane,own(new T.MeshBasicMaterial({map:own(wrap13(id)),side:T.DoubleSide,color:0xe2e4e3})),x,y,z,w,h,1)
  o.rotation.y=angle;return o
 }
 function label(x,y,z,w,h,txt,sub,ink='#ffd298'){
  let o=lightbox(x,y,z,w,h,[txt,sub],ink,'#06111a');own(o.geometry);own(o.material);own(o.material.map);sc.add(o);return o
 }
 function block(x,z,w,d){r.blocks.push([x,z,w/2+.28,d/2+.28])}
 function lamp(x,y,z,c,e,d){
  let l=new T.PointLight(c,e,d,1.94);l.position.set(x,y,z);sc.add(l);r.lights.push([l,e]);return l
 }
 const occlusion=own(new T.MeshBasicMaterial({map:flare,color:0x000000,transparent:true,opacity:.89,depthWrite:false}))
 function shade(x,z,w,d){
  let o=mesh(plane,occlusion,x,.026,z,w,d,1);o.rotation.x=-Math.PI/2;o.renderOrder=4;return o
 }
 const deck=own(wrap13(index?2:1));deck.repeat.set(5,4);deck.anisotropy=4
 const floor=mesh(plane,own(new T.MeshStandardMaterial({map:deck,color:index?0x818d90:0xcbbfa7,roughness:.4,metalness:.38,bumpMap:deck,bumpScale:.016})),0,0,0,20.2,16.2,1)
 floor.rotation.x=-Math.PI/2
 slab(0,4.3,0,20.2,.22,16.2,0x1e282e)
 r.points=dress16(index,{slab,drum,panel,label,block,lamp,shade})
 r.shade=shade;r.mesh=mesh;r.plane=plane
 return r
}
function batch16(r){
 const groups=new Map()
 for(let o of r.sc.children){
  if(!o.isMesh||o.material.transparent||o.material.map)continue
  let id=o.geometry.id+'-'+o.material.id
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(o)
 }
 for(let list of groups.values()){
  if(list.length<3)continue
  let o=list[0],inst=r.own(new T.InstancedMesh(o.geometry,o.material,list.length))
  for(let [j,a] of list.entries()){a.updateMatrix();inst.setMatrixAt(j,a.matrix);r.sc.remove(a)}
  inst.computeBoundingSphere();r.sc.add(inst)
 }
}
function spawn16(index){
 if(flat16)clearSpace16()
 const r=flat16=space16(index),own=r.own
 batch16(r)
 let mirror=own(new Reflector(own(new T.PlaneGeometry(20,16)),{textureWidth:544,textureHeight:306,multisample:0,clipBias:.0005}))
 mirror.material.vertexShader=wm.vertexShader
 mirror.material.fragmentShader=wm.fragmentShader.replace('float rip=sin','float rip=0.*sin').replace('*.04)+off','*.016)+off').replace('.39+.48',index?'.32+.44':'.15+.22')
 mirror.material.uniforms.phase={value:0};mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=2
 mirror.rotation.x=-Math.PI/2;mirror.position.y=.009;r.sc.add(mirror);r.mirror=mirror
 let src=actors[0],data=src.userData;src.userData={}
 let o;try{o=copyRig(src)}finally{src.userData=data}
 o.visible=true;o.position.set(r.x,.029,r.z);o.rotation.set(0,Math.PI,0);r.sc.add(o)
 let mix=new T.AnimationMixer(o),clips={}
 for(let k of ['Walk','Run','Idle'])clips[k]=mix.clipAction(data.actions[k].getClip())
 clips.Idle.play()
 o.traverse(m=>{if(m.isSkinnedMesh){m.geometry=own(m.geometry.clone());r.fabric=tailor(m,0)}})
 r.actor={o,mix,clips,name:'Idle'};r.shadow=r.shade(0,6,1.72,1.18)
 r.fill=new T.PointLight(index?0x9ad8ff:0xffd8ae,2.14,3.86);r.sc.add(r.fill)
 let geo=own(new T.OctahedronGeometry(.114)),halo=own(new T.MeshBasicMaterial({color:0xffcc75}))
 for(let [x,z] of r.points){
  let a=new T.Mesh(geo,halo);a.position.set(x,1.9,z);r.sc.add(a);r.marks.push(a)
 }
 let dust=new Float32Array(280*3)
 for(let k=0;k<dust.length;k+=3){dust[k]=Math.sin(k*3.64)*9.8;dust[k+1]=.38+Math.abs(Math.cos(32.53*k))*3.38;dust[k+2]=7.3*Math.sin(k*31.23)}
 let g=own(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(dust,3))
 r.air=new T.Points(g,own(new T.PointsMaterial({color:0xb1def8,size:.012,transparent:true,opacity:.37,depthWrite:false})))
 r.sc.add(r.air);grid16(r)
 if(memory16().stage===3){r.z=5.77;r.yaw=-.09}
 roomHud16()
}
function clearSpace16(){
 if(!flat16)return
 for(let o of flat16.owned)o.dispose()
 flat16=null;keys={}
}
function free16(r,x,z){
 return Math.abs(x)<9.59&&Math.abs(z)<7.58&&!r.blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
// Four-neighbor navigation field doubles as the floor plan. A waypoint can sit on furniture.
function grid16(r){
 let w=101,h=81,field=new Uint8Array(w*h)
 r.grid={w,h,field}
 for(let j=0;j<field.length;j++)field[j]=+free16(r,(j%w)/5-10,Math.floor(j/w)/5-8)
}
function path16(r,k){
 let {w,h,field}=r.grid,start=Math.round((r.z+8)*5)*w+Math.round((r.x+10)*5)
 if(r.lastCell===start&&r.lastGoal===k)return r.path
 let prev=new Int16Array(w*h).fill(-1),queue=[start],best=start,score=Infinity,[x,z]=r.points[k]
 prev[start]=start
 for(let a=0;a<queue.length;a++){
  let n=queue[a],u=(n%w)/5-10,v=Math.floor(n/w)/5-8,d=Math.hypot(u-x,v-z)
  if(d<score){score=d;best=n}
  if(d<1.1&&visible16(r,u,v,x,z))break
  for(let b of [n-1,n+1,n-w,n+w])if(field[b]&&prev[b]<0){queue.push(b);prev[b]=n}
 }
 let p=[]
 for(let n=best;n!==start;n=prev[n])p.push([(n%w)/5-10,Math.floor(n/w)/5-8])
 r.lastCell=start;r.lastGoal=k;r.path=p.reverse();return r.path
}
function visible16(r,x,z,u,v){
 // Check full-height partitions without testing the fixture against itself.
 for(let [a,b,w,d] of r.blocks){
  if(Math.abs(u-a)<=w+.14&&Math.abs(v-b)<=d+.14)continue
  if(Math.max(w,d)<1.45)continue
  for(let t=.1;t<.98;t+=.09)if(Math.abs(x+(u-x)*t-a)<w-.225&&Math.abs(z+(v-z)*t-b)<d-.225)return false
 }
 return true
}
function floorplan16(r,k){
 let c=$('map16')?.getContext('2d');if(!c)return
 let p=path16(r,k)
 c.save();c.setTransform(16,0,0,16,178,146);c.fillStyle='#04111be6';c.fillRect(-12,-10,24,20)
 c.fillStyle='#153039';c.fillRect(-10,-8,20,16);c.lineWidth=.09;c.strokeStyle='#8eb7b6';c.strokeRect(-10,-8,20,16)
 for(let [x,z,w,d] of r.blocks){c.fillStyle=Math.max(w,d)>2?'#81a5a4':'#415b64';c.fillRect(x-w+.25,z-d+.25,2*w-.5,2*d-.5)}
 let [tx,tz]=r.points[k]
 c.lineWidth=.19;c.strokeStyle='#ffbb64';c.setLineDash([.4,.22]);c.beginPath();c.moveTo(r.x,r.z)
 for(let a of p)c.lineTo(...a)
 c.lineTo(tx,tz);c.stroke();c.setLineDash([])
 for(let [i,[x,z]] of r.points.entries()){
  c.fillStyle=i===k?'#ffbc6b':'#acc2c6'
  c.beginPath();c.arc(x,z,i===k?.57:.19,0,Math.PI*2);c.fill()
 }
 c.translate(r.x,r.z);c.rotate(r.yaw);c.beginPath();c.moveTo(0,-.88);c.lineTo(.49,.61);c.lineTo(0,.39);c.lineTo(-.49,.61);c.closePath()
 c.fillStyle='#96fff0';c.fill();c.strokeStyle='#071620';c.lineWidth=.124;c.stroke();c.restore()
}
function nearest16(r){
 let near=-1,d=2.18
 for(let [i,[x,z]] of r.points.entries()){
  const gap=Math.hypot(x-r.x,z-r.z)
  if(gap<d&&visible16(r,r.x,r.z,x,z)){near=i;d=gap}
 }
 return near
}
function animate16(dt){
 let r=flat16;r.clock+=dt
 let a=r.actor
 r.yaw+=dt*axis12('arrowright','arrowleft')*2.16
 let si=Math.sin(r.yaw),co=Math.cos(r.yaw),f=axis12('w','s')||axis12('arrowup','arrowdown'),b=axis12('d','a')
 let pace=keys.shift?4.71:2.73,speed=pace*dt/Math.max(1,Math.hypot(f,b))
 let dx=(f*si+b*co)*speed,dz=(b*si-f*co)*speed,x=r.x,z=r.z
 if(free16(r,x+dx,z))r.x+=dx
 if(free16(r,r.x,z+dz))r.z+=dz
 let moved=Math.hypot(x-r.x,z-r.z),walking=moved>.0001,mode=walking?keys.shift?'Run':'Walk':'Idle'
 if(mode!==a.name){a.clips[a.name].fadeOut(.17);a.clips[mode].reset().fadeIn(.19).play();a.name=mode}
 if(walking){
  let dy=Math.atan2(dx,dz)-a.o.rotation.y
  a.o.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*(1-Math.exp(-dt*17))
  r.stride+=moved
  if(r.stride>(keys.shift?1.31:.89)){r.stride=0;fx16('step',.38)}
 }
 a.mix.update(dt);if(r.fabric)r.fabric(dt,a.o.rotation.y,walking?pace:0,silent)
 a.o.position.set(r.x,.029,r.z);r.shadow.position.set(r.x,.026,r.z)
 r.fill.position.set(r.x+.45,2.36,r.z+.51)
 r.air.position.x=.36*Math.sin(r.clock*.33);r.air.position.y=.22*Math.sin(r.clock*.46)
 r.lights.forEach(([l,e],i)=>{l.intensity=e*(1+.035*Math.sin(r.clock*3+i*2.6)-(i%4===1&&Math.sin(r.clock*1.78+i)>.986?.24:0))})
 let k=target16(),near=nearest16(r)
 for(let [i,m] of r.marks.entries()){
  m.visible=i===k||i===near;m.rotation.y=r.clock*1.89;m.scale.setScalar(i===k?1:.65);m.position.y=1.91+.073*Math.sin(r.clock*2.3)
 }
 floorplan16(r,k)
 let line=near>=0?'E   /   '+spots16[r.index][near]:'Follow the amber route'
 if($('use16')&&$('use16').textContent!==line)$('use16').textContent=line
 let reach=.18
 for(let l=.24;l<=3.02;l+=.08){
  let px=r.x-si*l,pz=r.z+co*l
  if(Math.abs(px)>9.65||Math.abs(pz)>7.63||r.blocks.some(([u,v,w,d])=>Math.max(w,d)>1.04&&Math.abs(px-u)<w-.11&&Math.abs(pz-v)<d-.11))break
  reach=l
 }
 a.o.visible=reach>.91;r.shadow.visible=a.o.visible
 let c=r.c;c.aspect=cam.aspect;c.fov=reach>.91?60:69;c.updateProjectionMatrix()
 c.position.set(r.x-si*reach,1.7+.173*reach,r.z+co*reach)
 c.lookAt(r.x+si*1.98,1.36+r.pitch,r.z-co*1.98)
 r.mirror.visible=cinema;grade12(r)
}
let pointer16
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!flat16||sheet16)return
 pointer16=e.pointerId;renderer.domElement.setPointerCapture(e.pointerId)
})
renderer.domElement.addEventListener('pointermove',e=>{
 if(!flat16||sheet16||pointer16!==e.pointerId)return
 flat16.yaw+=e.movementX*.005;flat16.pitch=clamp(flat16.pitch-e.movementY*.007,-.93,.94)
})
renderer.domElement.addEventListener('lostpointercapture',()=>{pointer16=null})
