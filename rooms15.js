// Compact, walkable field sites. Shared geometry is owned by each room, never by the parked car.
function interior15(index){
 let r=room15={index,clock:0,sc:new T.Scene(),c:new T.PerspectiveCamera(61,cam.aspect,.055,48),angle:0,x:0,z:3.5,owned:new Set(),places:[],arrows:[],blocks:[]}
 const own=x=>own12(r,x),sc=r.sc,col=stops15[index][7],night=0x0c1923,clay=0x765446,metal=0x4e6167,brass=0xb57947
 sc.environment=sky11;sc.environmentIntensity=.27;sc.background=new T.Color(0x081522);sc.fog=new T.FogExp2(0x132637,.034)
 let cache=new Map(),base=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,24)),flat=own(new T.PlaneGeometry())
 function surf(hex,lit){
  let key=hex+' '+lit
  if(!cache.has(key))cache.set(key,own(lit?new T.MeshBasicMaterial({color:hex}):new T.MeshStandardMaterial({color:hex,metalness:hex===metal?.67:.27,roughness:.39})))
  return cache.get(key)
 }
 function shape(g,x,y,z,w,h,d,m){
  let mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);sc.add(mesh);return mesh
 }
 function slab(x,y,z,w,h,d,c=night,lit=false){return shape(base,x,y,z,w,h,d,surf(c,lit))}
 function drum(x,y,z,w,h,c,lit=false){return shape(round,x,y,z,w,h,w,surf(c,lit))}
 function panel(x,y,z,w,h,id,angle=0){
  let map=own(wrap13(id)),m=own(new T.MeshBasicMaterial({map,color:0xdce6ee,side:T.DoubleSide})),o=shape(flat,x,y,z,w,h,1,m);o.rotation.y=angle;return o
 }
 function lamp(x,y,z,color,energy,span){let l=new T.PointLight(color,energy,span);l.position.set(x,y,z);sc.add(l);return l}
 function label(x,y,z,w,h,txt,sub,ink){
  let a=lightbox(x,y,z,w,h,[txt,sub],ink,'#061521')
  own(a.material);own(a.material.map);own(a.geometry);sc.add(a);return a
 }
 function block(x,z,w,d){r.blocks.push([x,z,w/2+.28,d/2+.28])}
 function rig(id,x,z){
  let src=actors[id],data=src.userData;src.userData={}
  let o=copyRig(src);src.userData=data;sc.add(o);o.visible=true;o.position.set(x,.035,z);o.rotation.set(0,id?0:Math.PI,0)
  let mix=new T.AnimationMixer(o),anims={}
  for(let name of ['Idle','Walk','Run','Talk'])anims[name]=mix.clipAction(data.actions[name].getClip())
  anims.Idle.play();return {o,mix,anims,name:'Idle'}
 }
 function console15(x,z,w){
  slab(x,.48,z,w,.92,.85,metal);slab(x,.962,z,w+.12,.093,.975,night)
  let o=panel(x,1.327,z-.18,w*.9,.55,38);o.rotation.x=-.18
  slab(x,1.31,z-.274,w,.71,.117,night).rotation.x=-.18
  for(let i=0;i<11;i++)slab(x+(i-5)*w*.074,1.034,z+.285,.058,.04,.137,i%4?metal:col,i%4===0)
  block(x,z,w,.86)
 }
 sc.add(new T.HemisphereLight(0xbde2ee,0x765041,1.08))
 lamp(-3,2.93,-1.54,col,21,7.1);lamp(3,2.52,-1.46,index===0?0xff9749:0x71c9ff,20,7.7)
 lamp(0,3.4,3,0xfce3c2,16,9);lamp(0,2.9,-4.7,col,12,6)
 // Concrete shell with ribbed windows, practical lighting, tile floor, ambient shadows.
 let deck=own(wrap13([1,0,2,2,1][index]));deck.repeat.set(2.65,2.65)
 let floor=shape(flat,0,0,0,12,12,1,own(new T.MeshStandardMaterial({map:deck,roughness:.39,metalness:.34,color:index===1?0x819598:0xadb9bc,bumpMap:deck,bumpScale:.018})))
 floor.rotation.x=-Math.PI/2
 slab(0,4.32,0,12,.12,12);slab(0,2.07,-5.6,12,4.48,.17,metal)
 for(let side of [-1,1]){
  slab(side*5.93,2,0,.2,4.5,12,night)
  panel(side*5.8,2.14,.03,11.1,3.22,[53,54,53,55,54][index],-side*Math.PI/2)
  for(let j=-5;j<=5;j+=2)slab(side*5.73,2.11,j,.19,4.24,.098,metal)
  for(let y of [.55,3.72])slab(side*5.7,y,0,.2,.13,12,metal)
  slab(side*5.55,.278,0,.47,.49,12,metal)
  for(let j=0;j<4;j++){
   slab(side*2.69,4.138,j*3-4.5,4.1,.149,.37)
   slab(side*2.69,4.04,j*3-4.5,3.91,.059,.11,col,true)
  }
  for(let j=0;j<3;j++)drum(side*(5.02+j*.214),2.07,-5.1,.151,4.28,j===2?brass:night)
  slab(side*3.2,1.98,-5.429,3.3,3.49,.16,night)
  let shelf=panel(side*3.2,2,-5.324,3.19,3.25,48+index)
  if(side>0){shelf.material.map.repeat.x=-1;shelf.material.map.offset.x=1;shelf.material.color.setHex(0x8fa9bb)}
  for(let bar of [-1,1])slab(side*3.2+bar*1.6,2,-5.234,.126,3.32,.21,metal)
  slab(side*3.2,3.65,-5.154,3.2,.094,.4,night)
  slab(side*3.2,3.59,-5.168,2.91,.024,.084,col,true)
 }
 label(0,3.57,-5.24,3.68,.89,stops15[index][0].toUpperCase(),stops15[index][3].toUpperCase()+'   /   SOUTH PORT','#ffdfae')
 for(let k=-3;k<=3;k++)slab(k*.343,2.24,-5.283,.21,1.22,.18,night)
 console15(0,-4.44,2.28)
 slab(0,2.1,5.9,12,4.4,.19,night)
 panel(0,1.54,5.76,2.4,3.12,39,Math.PI)
 for(let side of [-1,1]){
  slab(side*1.29,1.6,5.71,.15,3.2,.13,metal)
  panel(side*3.53,2.01,5.74,3.94,3.2,31,Math.PI)
  for(let x of [2,3,4,5])slab(side*x,2.1,5.66,.084,4.2,.12,night)
 }
 label(0,3.62,5.6,2.28,.52,'SOUTH PORT','STREET EXIT','#99ffcc').rotation.y=Math.PI
 // Polished floor. Low-resolution reflected radiance is broken up by tile joints.
 let mirror=own(new Reflector(own(new T.PlaneGeometry(11.62,11.48)),{textureWidth:448,textureHeight:252,multisample:0,clipBias:.0005}))
 mirror.material.vertexShader=wm.vertexShader
 mirror.material.fragmentShader=wm.fragmentShader.replace('float rip=sin','float rip=0.*sin').replace('*.04)+off','*.018)+off').replace('(.17+.61','(.32+.58').replace('.39+.48*smoothstep(.27,.71,oil)', '(.15+.25*smoothstep(.25,.72,oil))*smoothstep(.0,.045,min(abs(fract(q.x*1.2)-.5),abs(fract(q.y*1.2)-.5)))')
 mirror.material.uniforms.phase={value:0}
 mirror.material.transparent=true;mirror.material.depthWrite=false
 mirror.rotation.x=-Math.PI/2;mirror.position.y=.008;mirror.renderOrder=1;sc.add(mirror);r.mirror=mirror
 let occlusion=own(new T.MeshBasicMaterial({map:flare,transparent:true,opacity:.89,depthWrite:false,color:0x000000}))
 function shade(x,z,w,d){
  let m=shape(flat,x,.024,z,w,d,1,occlusion);m.rotation.x=-Math.PI/2;m.renderOrder=2;return m
 }
 for(let side of [-1,1]){
  for(let j=-2;j<=2;j++){
   shade(side*5.73,2.38*j,1.6,4.3);shade(2.35*j,side*5.46,4.9,1.9)
  }
  for(let z of [-3.82,2.57]){
   drum(side*3.75,3.84,z,.028,.88,metal)
   drum(side*3.75,3.38,z,.418,.141,brass)
   drum(side*3.75,3.29,z,.37,.045,col,true)
  }
  // A backlit strip and a recessed conduit follow the length of each window.
  for(let y of [.59,3.75])slab(side*5.58,y,0,.072,.031,11.35,col,true)
  for(let k=0;k<4;k++)slab(side*(1.7+.128*k),3.936,0,.06,.06,11.35,k%2?metal:brass)
 }
 // Machinery and rails on the console facing the center aisle.
 for(let side of [-1,1]){
  for(let y of [.34,.53,.71])slab(.87*side,y,-3.993,.38,.046,.048,night)
  slab(side*1.14,.65,-4,.056,1.21,.11,brass)
  slab(side*1.33,.18,-4.62,.08,.032,1.46,col,true)
 }
 const face=panel(0,.465,-3.996,1.34,.676,5)
 face.material.color.setHex(0x9ba7a9)
 for(let k=0;k<4;k++)slab(-.22+k*.144,.912,-3.989,.095,.023,.015,k===0?col:brass,true)
 function runner(x,z,w,d,color){
  let map=own(wrap13(4));map.repeat.set(w,d)
  let o=shape(flat,x,.017,z,w,d,1,own(new T.MeshStandardMaterial({map,color,roughness:.88})))
  o.rotation.x=-Math.PI/2
  for(let side of [-1,1])slab(x+side*(w/2-.07),.019,z,.031,.003,d,brass)
 }
 if(index===0||index===4)runner(0,.92,1.8,8.17,index?0x572e2b:0x794337)
 if(index===1||index===2||index===3){
  for(let side of [-1,1])for(let x of [.88,1.01]){
   slab(side*x,.019,.46,.043,.007,8.93,index===1?0x66ddcb:0xdba448)
  }
  for(let j=-3;j<=4;j++)slab(-.905,.024,j,.32,.01,.062,brass)
 }

 let left=-3.12,right=3.12,pz=-.82
 if(index===0){
  for(let x of [-4.43,3.12]){
   slab(x,.51,-.82,1.98,1,1.14,clay);slab(x,1.055,-.82,2.12,.098,1.25,metal)
   slab(x,.92,-.217,2.14,.024,.048,col,true);block(x,-.82,2.08,1.23)
   for(let d of [-.6,.6]){drum(x+d,.222,.52,.325,.44,metal);drum(x+d,.501,.52,.51,.125,0x7d3933);block(x+d,.52,.49,.49)}
   for(let z of [-.57,-1.08]){drum(x,1.196,z,.18,.19,0x5695b7);drum(x,1.292,z,.145,.008,0x351710)}
  }
  left=-2.65
  for(let side of [-1,1])for(let z of [2.44,4.33]){
   slab(side*4.7,.45,z,1.51,.34,.72,0x7c3432);slab(side*4.7,.94,z+.314,1.51,.85,.16,0x6a2924);block(side*4.7,z,1.58,.81)
  }
 }else if(index===1){
  for(let x of [-4.68,3.12]){
   slab(x,.761,-.89,1.27,.23,2.13,0xd7e1dd);block(x,-.89,1.55,2.19)
   for(let side of [-1,1])for(let z of [-1.68,-.08]){
    drum(x+.56*side,.538,z,.06,.971,metal);drum(x+.56*side,.105,z,.185,.17,night)
   }
   for(let side of [-1,1])slab(x+.558*side,1.013,-.88,.07,.241,2,0xe6af44)
   slab(x,1.09,-1.87,1.22,.43,.09,0xe6af44);slab(x,.881,-1.28,.88,.135,.48,0x9dcccc)
  }
  for(let j=0;j<5;j++){let z=1.5+.53*j;drum(5.05,.84,z,.46,1.66,0x22679c);drum(5.05,1.78,z,.19,.24,brass)}
  block(5.05,2.53,.55,2.75)
 }else if(index===2){
  console15(right,pz,2.22)
  for(let u of [-.44,.44]){let reel=drum(right+u,1.68,-1.22,.654,.1,metal);reel.rotation.x=Math.PI/2
   drum(right+u,1.68,-1.14,.34,.09,night).rotation.x=Math.PI/2}
  for(let i=0;i<3;i++){slab(-4.95,1.16,1+i,1,2.32,.87,metal);panel(-4.42,1.2,1+i,.78,1.92,38,Math.PI/2)}
  block(-4.95,2,1,3)
 }else if(index===3){
  for(let x of [-4.72,4.72])for(let z of [1.4,2.88,-3.92]){
   let h=x<0?2.02:1.54
   slab(x,h/2,z,1.41,h,1.41,0x644439);block(x,z,1.41,1.41)
   for(let d of [-.47,.47])slab(x+d,h/2,z,.089,h+.021,1.42,0xaca190)
  }
  slab(right,.44,pz,1.54,.88,1.1,metal);block(right,pz,1.54,1.1)
  let o=box14.clone();o.position.set(right,.89,pz);o.scale.setScalar(1.5);sc.add(o)
 }else{
  console15(right,pz,2.53)
  for(let x of [-4.95,4.95])for(let j=0;j<5;j++){
   slab(x,1.724,-3.71+j*1.18,.93,3.45,1.09,night)
   panel(x-Math.sign(x)*.478,1.69,-3.71+j*1.18,.99,3.215,38,-Math.sign(x)*Math.PI/2)
  }
  block(-4.95,-1.32,1,6);block(4.95,-1.32,1,6)
  block(-2,-1.07,.19,.19);drum(-2, .8,-1.07,.04,1.55,metal);drum(-2,1.591,-1.07,.162,.361,brass)
  label(right,2.81,-1.55,1.36,.39,'ON AIR','BEACON FM','#ff7150')
 }
 // Evidence and equipment are at the marked positions in the 3D room.
 if(index===0){
  let slip=slab(2.78,1.11,-.627,.34,.009,.42,0xffedbb);slip.rotation.y=-.26
  for(let j=0;j<6;j++)slab(2.77,1.116,-.76+j*.032,.19,.004,.009,0x594437)
  drum(2.78,1.118,-.51,.079,.004,0x9d51c1)
  for(let x of [3.62,-4.85]){
   drum(x,1.26,-.81,.21,.32,metal);drum(x,1.438,-.81,.22,.059,brass)
   drum(x,1.502,-.81,.064,.086,night)
  }
  for(let x of [3.12,-4.43]){
   let front=panel(x,.52,-.238,1.89,.81,6);front.material.color.setHex(0xaa7f66)
   for(let y of [.13,.92])slab(x,y,-.219,2.04,.026,.031,brass)
   for(let d of [-.6,.6])drum(x+d,.065,.52,.54,.06,metal)
  }
 }else if(index===1){
  shape(own(new T.SphereGeometry(.5,24,12,0,Math.PI*2,0,Math.PI/2)),right,.917,-.87,1.23,1.08,1.96,own(new T.MeshPhysicalMaterial({color:0x8ce2ff,transparent:true,opacity:.24,metalness:.25,roughness:.17,depthWrite:false})))
  for(let i of [-.5,0,.5]){
   shape(own(new T.TorusGeometry(.56,.022,7,36,Math.PI)),right,.936,-.86+i,.96,1,.7,surf(metal,false))
  }
  for(let j=0;j<6;j++)drum(2.71,.97,-1.43+j*.228,.091,.21,j%2?0xe98652:0xfac26e,true)
 }else if(index===2){
  for(let x of [right-.44,right+.44]){
   for(let k=0;k<6;k++){
    let a=k*Math.PI/3
    let h=drum(x+Math.cos(a)*.209,1.68+Math.sin(a)*.209,-1.14,.096,.039,night)
    h.rotation.x=Math.PI/2
   }
  }
  slab(right,1.04,-.5,.38,.012,.49,0xe4dac4)
  for(let k=0;k<9;k++)slab(right+.104,1.05,-.65+k*.029,.039,.005,.016,night)
 }else if(index===3){
  for(let x of [-4.72,4.72])for(let z of [1.4,2.88,-3.92]){
   let h=x<0?2.02:1.54
   for(let y of [.14,h-.14])slab(x,y,z,1.435,.11,1.435,metal)
   {
    let face=panel(x-Math.sign(x)*.723,h*.61,z,.78,.45,5,-Math.sign(x)*Math.PI/2)
    face.material.color.setHex(0xbaa381)
    for(let side of [-1,1])slab(x+side*.47,h*.5,z,.074,h+.04,1.453,brass)
   }
  }
  panel(right,.474,-.248,1.1,.53,5)
 }else{
  for(let x of [-4.95,4.95])for(let j=0;j<5;j++)for(let m=0;m<6;m++){
   slab(x-Math.sign(x)*.492,.42+m*.47,-3.71+j*1.18,.153,.061,1.1,metal)
   slab(x-Math.sign(x)*.585,.49+m*.47,-3.39+j*1.18,.017,.028,.071,(j+m)%3===0?0xe76a38:0x37efc1,true)
  }
  for(let j=0;j<8;j++){
   let x=2.39+j*.202
   slab(x,1.039,-.61,.03,.018,.37,metal)
   slab(x,1.071,-.54+Math.sin(j*2.16)*.11,.101,.071,.058,j%4?0xaaa591:0xff3d1d)
  }
 }
 for(let [x,z,w,d] of r.blocks)shade(x,z,w*3.5,d*3.5)

 r.hero=rig(0,0,r.z);r.npc=rig([3,2,4,5,1][index],left,pz);block(left,pz,.53,.53);shade(left,pz,1.54,.95)
 r.places=[vec12(left,2.13,pz),vec12(right,1.99,pz),vec12(0,2.07,-4.44)]
 for(let p of r.places){
  let a=shape(own(new T.OctahedronGeometry(.123)),p.x,p.y,p.z,1,1,1,surf(0xffca79,true));r.arrows.push(a)
 }
 r.shadow=shape(flat,0,.027,0,1.34,.71,1,own(new T.MeshBasicMaterial({map:flare,transparent:true,opacity:.9,color:0x000000,depthWrite:false})))
 r.shadow.rotation.x=-Math.PI/2
}
function dropRoom15(){
 if(!room15)return
 for(let o of room15.owned)o.dispose()
 room15=null
}
function move15(dt){
 let r=room15;if(reading15)return
 r.clock+=dt
 let a=r.hero
 r.angle+=dt*axis12('arrowright','arrowleft')*2.21
 let co=Math.cos(r.angle),si=Math.sin(r.angle),forward=axis12('w','s')||axis12('arrowup','arrowdown'),strafe=axis12('d','a')
 let speed=dt*(keys.shift?4.55:2.65)/Math.max(1,Math.hypot(forward,strafe))
 let dx=(forward*si+strafe*co)*speed,dz=(-forward*co+strafe*si)*speed
 const free=(x,z)=>!r.blocks.some(([u,v,w,d])=>Math.abs(x-u)<w&&Math.abs(z-v)<d)
 if(free(r.x+dx,r.z))r.x=clamp(r.x+dx,-5.06,5.06)
 if(free(r.x,r.z+dz))r.z=clamp(r.z+dz,-4.81,4.85)
 a.o.position.set(r.x,.042,r.z);r.shadow.position.set(r.x,.027,r.z)
 let name=forward||strafe?(keys.shift?'Run':'Walk'):'Idle'
 if(name!==a.name){a.anims[a.name].fadeOut(.14);a.anims[name].reset().fadeIn(.14).play();a.name=name}
 if(dx||dz){let delta=Math.atan2(dx,dz)-a.o.rotation.y;a.o.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*18))}
 a.mix.update(dt);r.npc.mix.update(dt)
 r.npc.o.rotation.y=Math.atan2(r.x-r.npc.o.position.x,r.z-r.npc.o.position.z)
 let k=objective15(),dist=r.places.map(p=>Math.hypot(p.x-r.x,p.z-r.z)),near=nearest15(r)
 r.arrows.forEach((o,i)=>{o.rotation.y=r.clock*1.5;o.position.y=r.places[i].y+.085*Math.sin(r.clock*2.52);o.scale.setScalar(i===k?1.3:.68);o.visible=i===k||i===near})
 let names=[stops15[r.index][4],stops15[r.index][5],'Terminal']
 $('near15').textContent=near<0?'WASD · Arrows turn · '+Math.ceil(dist[k])+' m':('E · '+names[near])
 let camera=r.c;camera.aspect=cam.aspect;camera.updateProjectionMatrix()
 let l=.55
 for(let u=.56;u<=3.12;u+=.1){
  let px=r.x-si*u,pz=r.z+co*u
  if(Math.abs(px)>5.43||pz< -5.1||pz>5.36||r.blocks.some(([x,z,w,d])=>Math.abs(px-x)<w&&Math.abs(pz-z)<d&&(Math.abs(x)>4.3||z< -4)))break
  l=u
 }
 a.o.visible=l>1.05
 camera.position.set(r.x-si*l,1.8+l*.139,r.z+co*l);camera.lookAt(r.x+si*1.76,1.26,r.z-co*1.76)
 r.mirror.visible=cinema;grade12(r)
}
