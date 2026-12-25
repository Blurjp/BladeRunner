// Vehicles move within a local coordinate frame. Recycle the street in 336 m strips.
function corridor24(r,k){
 const water=k===0,rail=k===1,road=k===3,air=!road&&!rail&&!water,orbit=k===5
 const sc=r.sc,V=T.Vector3,pi=Math.PI
 const height=air?8:0
 let seed=7832+k*27426
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const tint=[0x516772,0x69415a,0x527283,0x836952,0xa6939a,0x11192a][k]
 const rim=[0xff9d57,0xf84835,0x73dfff,0xffab30,0xffc488,0x3196ff][k]
 sc.background=new T.Color(tint);sc.environment=probe17(96);sc.environmentIntensity=.62
 sc.fog=new T.FogExp2(tint,orbit?.0031:.0063)
 const v=fleet24(k);r.drop.push(v)
 const ship=v.root;sc.add(ship)
 const loads=[]
 function plate24(n,repeat=1){
  let map
  loads.push(new Promise(done=>{map=r.own(new T.TextureLoader().load(art24(n),()=>done(true),undefined,()=>done(false)))}))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  map.wrapT=map.wrapS=T.RepeatWrapping;map.repeat.set(1,repeat)
  return map
 }
 const tex=plate24(12+k)
 tex.colorSpace=T.SRGBColorSpace
 const mat=(color,lit=false,params={})=>r.own(lit?new T.MeshBasicMaterial({color,...params}):new T.MeshStandardMaterial({color,...params}))
 const plate=new T.Mesh(r.own(new T.PlaneGeometry(622,350)),mat(0xffffff,true,{map:tex,fog:false}))
 plate.position.set(0,24,-243);sc.add(plate)
 const key=new T.DirectionalLight(0xffd7a6,2.48),red=new T.DirectionalLight(rim,2.31)
 key.position.set(-45,55,35);red.position.set(13,4,-11)
 sc.add(key,red,new T.HemisphereLight(0xc0dfff,0x706560,1.56))
 const fl=new T.PointLight(0x88d7ff,36,18);fl.position.set(-4,7,3);sc.add(fl)
 const h=k===4?3:k===5?1.6:0
 const g=r.own(new T.BoxGeometry()),cube=(parent,m,x,y,z,w,a,d)=>{
  const b=new T.Mesh(g,m);b.scale.set(w,a,d);b.position.set(x,y,z);parent.add(b);return b}
 const shadow=new T.Mesh(r.own(new T.PlaneGeometry(v.width*1.7,v.length*1.5)),mat(0x020815,true,{map:flare,opacity:.8,transparent:true,depthWrite:false}));shadow.rotation.x=-pi/2;shadow.position.y=.1
 if(!air)sc.add(shadow)
 const lit=mat(0xffa340,true),ice=mat(0x84eeff,true),iron=mat(0x172433),black=mat(0x090f14)
 const strip=new T.Group();sc.add(strip)
 const bank=new Map(),blk=(m,x,y,z,w,a,d)=>{
  if(!bank.has(m))bank.set(m,[])
  bank.get(m).push(new T.Matrix4().compose(new V(x,y,z),new T.Quaternion(),new V(w,a,d)))
 }
 const palette=[[48,49,52],[50,52,49],[51,49,51],[48,50,52],[53,51,53],[56,56,56]][k]
 const tower=palette.map(i=>mat(i===51?0xbbd4de:0xe7e5e4,true,{map:plate24(i)}))
 const silver=mat(0x9ba8b0),rust=mat(0xa0412b),paint=mat(rim)
 const freight=road?[54,55,56].map(i=>mat(0xc9cad1,true,{map:plate24(i)})):[]
 const asphalt=road?mat(0xaab4b7,true,{map:plate24(57)}):iron
 const cells=orbit?mat(0x8aa8c8,true,{map:plate24(59)}):iron
 const border=air?25:water?21:rail?10:13
 for(let i=0;i<24;i++){
  const z=-i*14+70
  for(let side of [-1,1]){
   if(!orbit){
    if(i%2===0){
     const depth=23+rand()*4,w=13+rand()*13,x=side*(border+rand()*18+w/2)
     const top=(air?-8:rail?6:water?-1:5)+rand()*(k===4?76:water?22:56)
     const bottom=(water||road)?-1:-38,y=(top+bottom)*.5
     blk(tower[(i+1+(side+1)/2)%3],x,y,z,w,top-bottom,depth)
     blk(iron,x,top+.2,z,w*.98,.72,depth*.991)
     for(let j=-1;j<=1;j++){
      blk(iron,x+j*w*.23,top+1.2,z+j*2,w*.21,2.14,5)
      blk(silver,x+j*w*.23,top+2.26,z+j*2,w*.21,.21,5)
     }
     blk(iron,x+side*4,top+4,z,.29,8,.26);blk(lit,x+side*4,top+8,z,.31,.37,.31)
     if(!air){
       blk(iron,x,3.68,z,w+2,.47,depth)
       blk(ice,x-side*(w*.5+1.05),3.76,z,.14,.095,depth*.76)
     }
     blk(lit,x,top+1,z,.3,.6,.4)
     if(rand()<.55){
      const at=x-side*(w/2+.17)
      blk(iron,at,y+6,z,.29,10,1.6)
      for(let m=0;m<6;m++)blk(m%2?lit:ice,at-side*.24,y+2+m*1.6,z,.15,1.25,.43)
     }
    }
    if(water){
     blk(iron,side*20,-.4,z,4.6,3.2,13.97);blk(lit,side*17.71,1.5,z,.26,.07,12)
     blk(black,side*18,1.21,z,1.54,3,1.53)
    }else if(road){
     blk(iron,side*10,1,z,.7,2,14);blk(lit,side*9.58,1.33,z,.14,.28,10)
     for(let a=0;a<2+i%3;a++)blk(freight[(a+i)%3],side*12.8,1.32+2.7*a,z,2.5,2.58,12.8)
    }else if(rail){
     blk(iron,side*3,2.72,z,.26,5.44,.29)
     blk(ice,side*3,5.46,z,.5,.11,1.6)
     blk(silver,side*2.91,1.16,z,.16,.1,14)
    }
   }
   if(orbit&&i%3===0||air&&!orbit&&i%4===0){
    const x=side*(orbit?34:24),a=orbit?11:23
    blk(orbit?tower[0]:iron,x,-3,z,3.7,a*2,3.7)
    blk(silver,x,a-2,z,4,3,4);blk(lit,x,a-.3,z,1,.6,.6)
    if(orbit){
     blk(silver,x,-4,z,24,.34,2)
     for(let n=0;n<8;n++)blk(cells,x-10.5+n*3,-4,z,2.88,.42,11.72)
    }
   }
   if(rail&&i%3===0){blk(iron,side*4,-10,z,1,33,1);blk(iron,0,6.36,z,9.9,.5,.72)}
   if(i%3===0&&!air){
    const x=(water?18:rail?3.1:10)*side
    blk(black,x,4.44,z,.24,8.88,.26);blk(lit,x-side,8.69,z,2,.19,.38)
   }
  }
  if(road||rail){
   blk(asphalt,0,-.5,z,road?20:6,1,14.02)
   if(rail){
    blk(silver,0,5.82,z,6.3,.19,.3);blk(iron,0,-12,z,2,24,2)
    for(let q=0;q<12;q++)blk(black,0,.027,z-7+q*1.167,3,.06,.36)
   }
   for(let side of [-1,1])blk(rail?silver:lit,side*(rail?1:3),.05,z,rail?.14:.11,.08,rail?14:8)
  }
 }
 for(const [material,matrices] of bank){
  const mesh=r.own(new T.InstancedMesh(g,material,matrices.length))
  matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.frustumCulled=false;strip.add(mesh)
 }
 const rear=strip.clone();sc.add(rear);rear.children.forEach(o=>r.own(o))
 let sea
 if(water){
  sea=r.own(new T.ShaderMaterial({uniforms:{t:{value:0},img:{value:tex},wave:{value:plate24(58)}},
   vertexShader:'varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:['uniform float t;uniform sampler2D img,wave;varying vec3 P;','void main(){float x=P.x,z=-P.z-t;float ripple=sin(z*4.+sin(x*.62+t*.17))*sin(x*2.3+z*1.5)+sin(1.2*x+z*.41);','vec3 ocean=texture2D(wave,vec2(x*.048+z*.016,z*.037+x*.004)).rgb;vec3 color=texture2D(img,vec2(.48+x*.012+.009*ripple,clamp(.28+x*x*.00027-P.z*.002+ripple*.026,.08,.75))).rgb;','gl_FragColor=vec4(ocean*.8+.175*color+vec3(.005,.015,.022)+.033*max(0.,ripple-1.48),1.);','}'].join('\n')}))
  cube(sc,sea,0,-.19,-90,120,.1,284)
 }
 const wakes=[]
 if(water)for(let j=0;j<40;j++)wakes.push(cube(sc,ice,0,.09,0,.12,.025,.56))
 const traffic=[]
 for(let j=0;j<9;j++){
  const o=new T.Group();sc.add(o)
  cube(o,j%2?silver:iron,0,0,0,1.9,1.06,4.5);cube(o,black,0,.65,-.1,1.69,.45,2.8)
  for(let u of [-1,1])cube(o,j%2?ice:lit,u*.66,.02,j%2?2.28:-2.28,.44,.15,.1)
  o.position.set((j%2?1:-1)*(border+3+rand()*6),9+rand()*18,-j*22);traffic.push(o)
 }
 const gates=Array.from({length:6},(_,j)=>{
  const x=rail?0:(road?5:air?11:8)*[0,.94,-.7,.87,-1,.28][j]
  const y=air?[0,6,-4,8,2,-3][j]:0
  const z=-(93+j*114),b=new T.Group(),m=mat(0x5ffde8,true)
  const w=rail?2.75:road?3.85:air?9:5.2
  for(let sign of [-1,1]){
   cube(b,m,sign*w,2.1,0,.16,air?12:4.4,.19)
   cube(b,m,sign*(w-.87),air?8:4.32,0,1.94,.15,.24)
   if(!air)cube(b,black,sign*w,.21,0,.83,.65,.84)
  }
  b.position.set(x,height+y,z);sc.add(b);return {b,x,y,z,w,m}
 })
 r.ready=Promise.all(loads)
 const d={v,ship,sc,x:0,y:0,vx:0,vy:0,throttle:0,dist:0,hits:0,passed:0,auto:true,paused:false,angle:0,manual:false,cam:0,brake:0,air,rail,road,water,gates,time:0,integrate}
 function integrate(dt,run){
  if(!d.paused)d.time+=dt
  const t=d.time,g=gates[d.passed]
  if(run&&!d.paused){
   const L=Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft)),U=Number(!!keys.e)-Number(!!keys.q)
   const accel=keys.w||keys.arrowup,braking=keys.s||keys.arrowdown
   if(!rail&&(L||air&&U))d.auto=false
   if(rail&&(accel||braking))d.auto=false
   const ez=(1-Math.exp(-3.3*dt))
   const goalX=d.auto&&g?clamp((g.x-d.x)*1.9,-14,14):L*(air?19:road?9:12),goalY=d.auto&&g?clamp((g.y-d.y)*1.94,-12,12):U*13
   d.vx+=((rail?0:goalX)-d.vx)*ez;d.vy+=((air?goalY:0)-d.vy)*ez
   const lim=road?7.28:air?17:14.1
   d.x+=d.vx*dt;d.y=clamp(d.y+d.vy*dt,-6.2,12.7)
   if(Math.abs(d.x)>lim){d.x=Math.sign(d.x)*lim;d.vx*=-.38;d.brake=.63}
   d.brake=Math.max(0,d.brake-dt)
   const target=rail&&d.auto&&g?(d.passed%2?17:28):braking?6:accel?44:rail?23:air?34:26
   d.throttle+=((d.brake?7:target)-d.throttle)*(1-Math.exp(-1.64*dt))
   d.dist+=d.throttle*dt
   if(g&&d.dist>=-g.z){
    const good=rail?(d.passed%2?d.throttle<=21:d.throttle>=25):Math.abs(g.x-d.x)<g.w-v.width*.32&&Math.abs(d.y-g.y)<5
    d.passed++;d.hits+=+good;d.flash=good?'Signal received':'Signal missed'
    g.m.color.setHex(good?0xacff70:0xfa5827);d.flashAt=t;r.sfx.hit(good?'box':'switch')
   }
  }
  strip.position.z=(d.dist+36)%336-36;rear.position.z=strip.position.z-336
  // The strip is repeated on either side of its seam in world space.
  for(const q of gates){q.b.position.z=q.z+d.dist;q.b.visible=run&&q.b.position.z<20&&q.b.position.z>-218}
  if(sea)sea.uniforms.t.value=d.dist+t
  for(let j=0;j<wakes.length;j++){
   let p=((t*1.55+j/40)%1)
   wakes[j].position.set(d.x+(j%2?1:-1)*(1.42+p*3.8),.035,4+12*p)
   wakes[j].visible=run&&d.throttle>3
  }
  for(let j=0;j<traffic.length;j++)traffic[j].position.z=(t*(j%2?11:29)+d.dist+j*76)%238-198
  ship.position.set(d.x,height+d.y+(air?.24:water?.06:0)*Math.sin(t*1.63),0)
  ship.rotation.z=-(air?.014:.006)*d.vx;ship.rotation.y=-d.vx*.009;ship.rotation.x=air?d.vy*.009:0
  shadow.position.x=d.x
  v.step(t,run?d.throttle/44:0)
  const c=r.c;c.aspect=cam.aspect;c.clearViewOffset();c.fov=run?61:43
  const view=run?d.cam:3
  if(view===3||view===1){
   const ang=(run?.72:2.48)+d.angle+(run?0:.06*Math.sin(t*.38)),range=Math.max(v.length*1.22,v.width*1.72)+1
   c.position.set(d.x+Math.sin(ang)*range,height+d.y+v.height*.76+range*.24,Math.cos(ang)*range)
   r.look.set(d.x,height+d.y+v.height*.45,0)
   if(!run&&cam.aspect>1.22)c.setViewOffset(innerWidth,innerHeight,innerWidth*.168,0,innerWidth,innerHeight)
  }else if(view===2){
   c.position.set(d.x,height+d.y+v.height*.68,-v.length*.52);r.look.set(d.x,height+d.y+1.4,-56)
  }else{
   c.position.set(d.x*.91,height+d.y+v.height+3.5,v.length*1.01+4.3)
   r.look.set(d.x,height+d.y+v.height*.7,-v.length*.64)
  }
  c.lookAt(r.look);c.updateProjectionMatrix()
  plate.quaternion.copy(c.quaternion)
  plate.position.set(0,run?8:0,-248).applyQuaternion(c.quaternion).add(c.position)
  plate.scale.set(run?1.05:1,run?1.05:1,1)
  if(run)driveMeters24(d)
 }
 return d
}
