// South Port • rain market, port shuttle and industrial skyline.
// Coordinates are metres. The street and aircraft views use the same seed and clock.
function district17(t,b,port){
 const PI=Math.PI,half=PI/2,wrap=(x,p)=>((x%p)+p)%p
 const ad=[84,85,86].map(i=>new T.MeshBasicMaterial({map:own12(t,wrap13(i))}))
 const roof=own12(t,new T.MeshStandardMaterial({map:own12(t,wrap13(83)),roughness:.54,metalness:.47}))
 const trainSkin=own12(t,new T.MeshBasicMaterial({map:own12(t,wrap13(87))}))
 const steel=own12(t,new T.MeshStandardMaterial({roughness:.48,metalness:.49,envMapIntensity:.38}))
 const lit=own12(t,new T.MeshBasicMaterial())
 const box=own12(t,new T.BoxGeometry()),drum=own12(t,new T.CylinderGeometry(.5,.5,1,10))
 const coat=own12(t,new T.CylinderGeometry(.39,.5,1,8)),head=own12(t,new T.SphereGeometry(.5,8,6))
 const rain=own12(t,new T.SphereGeometry(.5,10,3,0,2*PI,0,half))
 const plane=own12(t,new T.PlaneGeometry())
 const graphite=0x22323d,ink=0x0b151f,alloy=0x465664,ochre=0xad5323,silver=0x8c9397
 const gold=0xffaf57,ice=0x92faff,red=0xff3821
 const color=new T.Color(),obj=new T.Object3D()
 const stats={billboards:0,bridges:0,masts:0,terraces:0,platforms:0,kiosks:0,parked:0,commuters:0,shuttles:0,cars:0,trams:0,colliders:0,draws:0}
 const riders=[],cross=[],fleet=[],tram=[],staticBins=new Map(),dynamic=[]
 t.emitters17=[]
 // Instances have per-item colors. Static details are sorted into neighbourhoods
 // so their bounding spheres cull together. Mobile draws reuse a fixed buffer.
 function mesh(g,m,n){
  const o=own12(t,new T.InstancedMesh(g,m,n))
  t.sc.add(o);stats.draws++
  return o
 }
 function matrix(x,y,z,w,h,d,yaw=0,pitch=0,roll=0){
  obj.position.set(x,y,z);obj.rotation.set(pitch,yaw,roll,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
  return obj.matrix
 }
 function block(c,x,y,z,w,h,d,yaw=0,glow=false,roll=0,g=box){
  const key=(glow?1:0)+(g===drum?2:0)+4*((x<0?1:0)+(z<0?2:0))
  let bin=staticBins.get(key)
  if(!bin)staticBins.set(key,bin={g,m:glow?lit:steel,rows:[]})
  bin.rows.push([c,matrix(x,y,z,w,h,d,yaw,0,roll).clone()])
 }
 function batch(g,m,n){
  const o=mesh(g,m,n)
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.count=0
  dynamic.push(o)
  return function(c,...values){
   if(o.count>=n)throw Error('District 17 • instance capacity exceeded')
   o.setMatrixAt(o.count,matrix(...values));o.setColorAt(o.count++,color.setHex(c))
  }
 }
 const shell=batch(box,steel,1700),lamp=batch(box,lit,780),skin=batch(plane,trainSkin,32)
 const body=batch(coat,steel,260),skull=batch(head,steel,260),canopy=batch(rain,steel,260)
 const axle=batch(drum,steel,256)
 function solid(x,y,z,w,h,d){stats.colliders++;return solid12(t,x,y,z,w,h,d)}
 function tower(x,z,w,d,h,k,sx,sz){
  const H=h+3,side=k%2===0,dim=side?w:d
  const dx=side?0:sx,dz=side?sz:0,yaw=side?(sz<0?PI:0):sx*half
  function wall(c,u,v,a,W,H,D,glow=false){
   block(c,x+dz*u+dx*((side?d:w)/2+a),v,z-dx*u+dz*((side?d:w)/2+a),W,H,D,yaw,glow)
  }
  const near=Math.abs(x)<244&&Math.abs(z)<244
  // Silhouette at altitude: water towers, plant enclosures and aviation beacons.
  if(h>58||k%4===0){
   const height=3+k%7,cx=x-4*sx,cz=z+3*sz
   b(roof,cx,H+height/2,cz,10,height,8)
   block(alloy,cx,H+height+.32,cz,10.42,.64,8.43)
   solid(cx,H+height/2+.3,cz,10,height+.6,8)
   if(k%3!==0){
    const mast=4+(k%11)
    block(graphite,cx,H+height+mast*.5,cz,.34,mast,.34)
    block(red,cx,H+height+mast,cz,.45,.39,.45,0,true);stats.masts++
    if(k%2)for(let y of [.4,.8])block(alloy,cx,H+height+mast*y,cz,2.7,.19,.3)
   }else for(let q of [-1,1]){
    block(silver,cx+q*2.47,H+height+1.4,cz,3.9,2.6,3.9,0,false,0,drum)
    block(ink,cx+q*2.47,H+height+2.78,cz,3.47,.23,3.47,0,false,0,drum)
   }
  }
  if(!near&&!t.air)return
  if(k%4===0||k%7===1){
   const count=Math.min(9,Math.floor((h-8)/5.4)),start=10+(k%3)
   for(let i=0;i<count;i++){
    const u=(k%3-1)*4.8,y=start+5.4*i
    wall(graphite,u,y,1,12,.3,2.4)
    wall(alloy,u,y+.62,2.1,12,1,.12)
    if(i%3===0)wall(k%5?gold:ice,u,y-.2,2.02,8,.064,.08,true)
    stats.terraces++
   }
  }else if(k%3===1){
   for(let i=0;i<3;i++)wall(i===2?ochre:graphite,-dim*.33+i*.97,H/2+4,.78,.68,H-8,1.82)
  }
  if(h<25||(!near&&k%5))return
  const metro=Math.abs(z)===28&&(x===-58||x===28||x===-114)
  if(!metro&&k%5!==2&&k%11!==0)return
  const adSide=metro?false:side,ax=adSide?0:sx,az=adSide?sz:0
  const rot=adSide?(sz<0?PI:0):sx*half
  const wide=(!metro&&k%4===2)||h<35
  const W=wide?19.33:9.8,A=wide?6.23:Math.min(21,h-12),Y=12+A/2+Math.min(11,(h-A-12)*.33)
  const X=x+ax*((adSide?d:w)*.5+2.42),Z=z+az*((adSide?d:w)*.5+2.42)
  block(ink,X,Y,Z,W+.63,A+.79,.62,rot)
  b(ad[wide?2:k%2],X+ax*.347,Y,Z+az*.347,W,A,.082,rot)
  for(let f of [-1,1])block(alloy,X-ax,Y+f*A*.41,Z-az,1.31,.35,3,rot)
  stats.billboards++
 }
 // Opposite edges are connected high above the road. Include genuine impact
 // hulls only at the occupied elevation, leaving both street lanes open.
 function bridge(x,z,y,i){
  const light=i%2?gold:ice
  block(graphite,x,y,z,5.4,3.58,33)
  solid(x,y,z,5.4,3.58,33)
  for(let side of [-1,1]){
   block(ink,x+side*2.71,y,z,.24,2.89,32.9)
   block(light,x+side*2.86,y+.46,z,.094,.69,32.6,0,true)
   for(let j=-4;j<=4;j++)block(alloy,x+side*2.94,y,z+j*3.54,.25,3.65,.28)
  }
  stats.bridges++
 }
 function metro(){
  const z=-3.75,y=15.2
  block(ink,0,y,z,970,1.24,3.56)
  solid(0,y,z,970,1.24,3.56)
  for(let s of [-1,1]){
   block(alloy,0,y+.47,z+s*1.81,970,.81,.23)
   block(silver,0,y+.87,z+s*.84,970,.24,.19)
  }
  for(let j=-5;j<5;j++)for(let q of [19,67]){
   const x=j*86+q
   // Cantilevered pylons rooted in the edge of the pavement.
   block(graphite,x,6.32,-10.63,1.36,12.64,.93)
   block(alloy,x,12.99,-7.28,1.42,1.13,8.84)
   block(ink,x,14,-4.5,1.6,1.15,4.25)
   block(graphite,x,11.17,-8.42,1.11,.94,5.95,half,false,-.67)
   solid(x,6.32,-10.63,1.36,12.64,.93)
   solid(x,13.3,-7.28,1.42,1.95,8.84)
   block(gold,x,12.37,-6.04,.48,.13,3.95,0,true)
   if(!t.air&&Math.abs(x)<210)t.emitters17.push({x,y:11.8,z:-6.04,color:0xffa063,intensity:95,distance:17})
  }
  for(let x of [-299,51,401]){
   block(graphite,x,15.36,-10.97,46,1.15,10.6)
   block(alloy,x,21.14,-10.97,46,.49,10.6)
   solid(x,15.36,-10.97,46,1.15,10.6)
   solid(x,21.14,-10.97,46,.49,10.6)
   for(let u=-18;u<=18;u+=6){
    block(graphite,x+u,18.5,-10.62,.5,5.42,.5)
    block(ice,x+u,20.77,-7.43,5.73,.21,.28,0,true)
   }
   b(ad[2],x,18.18,-14,13,4.15,.16);stats.platforms++
  }
  for(let i=0;i<3;i++){
   const car={x:0,prev:0}
   // Only aircraft reach the tram. Use a kinematic hull for the moving train.
   if(t.air){
    car.rb=t.world.createRigidBody(RP.RigidBodyDesc.kinematicPositionBased().setTranslation(i*355-100,17.87,z))
    t.world.createCollider(RP.ColliderDesc.cuboid(35.6,1.71,1.64),car.rb)
   }
   tram.push(car)
  }
 }
 function train(x){
  for(let q=0;q<4;q++){
   const X=x+(q-1.5)*17.9
   shell(ink,X,17.9,-3.75,17.91,2.97,2.85)
   shell(alloy,X,18,-3.75,17.53,3.47,3.18)
   shell(graphite,X,19.93,-3.75,10.3,.46,2.51)
   for(let s of [-1,1]){
    skin(0xffffff,X,18,-3.75+s*1.605,17.47,3.31,1,s<0?PI:0)
    lamp(gold,X,16.49,-3.75+s*1.64,16,.11,.063)
   }
  }
  for(let s of [-1,1]){
   shell(ink,x+s*35.69,18.31,-3.75,.16,1.82,2.66)
   for(let i of [-1,1])lamp(s>0?ice:red,x+s*35.82,17.01,-3.75+i,.17,.31,.4)
  }
 }
 // Painted cabs use a closed loop. Both directions brake before entering the
 // central junction until their signal is green AND the crossing is clear.
 const radius=5.7,run=111,turn=PI*radius,route=2*(run+turn)
 function lane(car,d){
  const s=d<run+turn?1:-1,u=d%(run+turn),arc=clamp((u-run)/radius,0,PI)
  car.x=car.base+s*radius*Math.cos(arc)
  car.z=s*(Math.min(u,run)-run/2+radius*Math.sin(arc))
  car.yaw=-s*half-arc
  car.s=s
 }
 function cabs(){
  if(t.air)return
  for(let base of [-86,86])for(let k=0;k<6;k++){
   const car={base,d:(k*route/6+36+(base<0?0:14))%route,v:0,hue:[0xa16122,0x287277,0x706d69,0xb27432,0x6a3030,0x4e6473][k]}
   lane(car,car.d)
   const rot=new T.Quaternion().setFromAxisAngle(Y12,car.yaw)
   car.rb=t.world.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(car.x,.01,car.z).setRotation(rot).setCcdEnabled(true).setAngularDamping(1.55))
   car.rb.setEnabledRotations(false,true,false,true)
   t.world.createCollider(RP.ColliderDesc.cuboid(2.28,.72,.92).setTranslation(0,.72,0).setMass(1420).setFriction(.37).setRestitution(.13),car.rb)
   cross.push(car)
  }
 }
 function drive(dt){
  const time=t.elapsed14
  for(let i=0;i<tram.length;i++){
   const a=tram[i]
   // Platform dwell is a continuous eased reduction in speed.
   const k=time*.065+i*.06-.224
   a.x=wrap(350*(k-.94*Math.sin(2*PI*k)/(2*PI))+51+525+i*350,1050)-525
   if(a.rb){
    const p={x:a.x,y:17.87,z:-3.75}
    if(Math.abs(a.rb.translation().x-p.x)>50)a.rb.setTranslation(p,true)
    a.rb.setNextKinematicTranslation(p)
   }
  }
  for(let a of fleet){
   a.x=wrap(a.offset+time*a.v+588,1176)-588
   a.y=a.h+Math.sin(a.offset+time*.88)*.42
   if(a.rb){
    const p={x:a.x,y:a.y,z:a.z}
    if(Math.abs(a.rb.translation().x-p.x)>50)a.rb.setTranslation(p,true)
    a.rb.setNextKinematicTranslation(p)
   }
  }
  if(!cross.length)return
  const player=t.body.translation(),speed=t.body.linvel()
  for(let c of cross){
   if(c.crashed)continue
   const rb=c.rb,p=rb.translation()
   if(Math.hypot(p.x-c.x,p.z-c.z)>1.3){c.crashed=true;rb.setLinearDamping(.7);continue}
   let gap=100
   for(let a of cross)if(c!==a&&a.base===c.base)gap=Math.min(gap,wrap(a.d-c.d,route))
   const junc=-c.s*c.z
   if(junc>14&&junc<49){
    const signal=time%12,wait=signal<8.25||signal>9.7||Math.abs(player.x-c.base)<46+Math.abs(speed.x)*1.9&&Math.abs(player.z)<19||
      t.cars.some(a=>{
       const p=a.rb.translation(),dx=(c.base-p.x)*a.s
       return Math.abs(p.z)<14&&dx>=-12&&dx<16+Math.max(0,a.v)*2.8
      })
    if(wait)gap=Math.min(gap,junc-9.7)
   }
   const ahead=(player.z-p.z)*c.s
   if(Math.abs(player.x-c.x)<2.4&&ahead>0)gap=Math.min(gap,ahead)
   const target=clamp((gap-6.35)*1.5,0,Math.abs(c.z)>46?5.55:10.4)
   c.v+=clamp(target-c.v,-16*dt,4.7*dt)
   c.d=(c.d+c.v*dt)%route
   const yaw=c.yaw
   lane(c,c.d)
   const r=rb.rotation(),heading=2*Math.atan2(r.y,r.w)
   const err=wrap(yaw-heading+PI,2*PI)-PI
   rb.setAngvel({x:0,y:clamp(err*6+(wrap(c.yaw-yaw+PI,2*PI)-PI)/dt,-2.3,2.3),z:0},true)
   rb.setLinvel({x:Math.cos(c.yaw)*c.v+(c.x-p.x)*3,y:rb.linvel().y,z:-Math.sin(c.yaw)*c.v+(c.z-p.z)*3},true)
  }
 }
 // Stamped side profiles round over the roofline and sills of distant cabs.
 // The two nearest cars use fully modelled running gear, trim and paint.
 function profile(points,depth,bevel,material){
  const g=own12(t,new T.ExtrudeGeometry(new T.Shape(points.map(([x,y])=>new T.Vector2(x,y))),{
   depth,bevelEnabled:true,bevelSegments:2,bevelThickness:bevel,bevelSize:bevel,steps:1
  }))
  g.translate(0,0,-depth/2)
  return batch(g,material,64)
 }
 const panels=profile([[-2.19,.41],[-1.96,.31],[1.87,.31],[2.19,.49],[2.19,.76],[1.08,.94],[-1.32,1.04],[-2.17,.92]],1.74,.1,steel)
 const glazing=profile([[-1.79,.95],[-.91,1.5],[.39,1.5],[1.44,.92]],1.57,.085,
   own12(t,new T.MeshStandardMaterial({color:0x34506a,roughness:.15,metalness:.64,envMapIntensity:.81})))
 const closeCars=[]
 function detailCars(camera){
  if(t.air)return
  const choices=[]
  for(let c of [...cross,...parked]){
   c.detailed=false
   const p=c.rb?c.rb.translation():c
   const d=(p.x-camera.x)**2+(p.z-camera.z)**2
   if(d<36**2)choices.push({c,p,d})
  }
  choices.sort((a,b)=>a.d-b.d)
  for(let k=0;k<2;k++){
   if(!choices[k]){if(closeCars[k])closeCars[k].m.visible=false;continue}
   if(!closeCars[k]){
    const wheels=[],m=ride11(0,wheels),bounds=new T.Box3().setFromObject(m),size=bounds.getSize(new T.Vector3())
    m.scale.set(4.65/size.x,1.53/size.y,1.95/size.z)
    let paint
    m.traverse(o=>{
     if(o.isMesh&&o.material.name.startsWith('paint')){
      if(!paint)paint=own12(t,o.material.clone())
      o.material=paint
     }
    })
    closeCars[k]={m,paint,wheels,base:bounds.min.y*m.scale.y}
    t.sc.add(m)
   }
   const {c,p}=choices[k],{m,paint,wheels,base}=closeCars[k]
   c.detailed=true;m.visible=true;m.position.set(p.x,(p.y||0)-base,p.z)
   if(c.rb)m.quaternion.copy(c.rb.rotation())
   else m.rotation.y=c.yaw
   paint?.color.setHex(c.hue||c.c)
   for(let [wheel] of wheels)wheel.rotation.z=-(c.d||0)/.35
   if(c.rb){
    const yaw=m.rotation.y
    shell(graphite,p.x,p.y+1.543,p.z,.49,.118,.76,yaw)
    lamp(gold,p.x,p.y+1.689,p.z,.39,.19,.62,yaw)
   }
  }
 }
 function taxi(x,y,z,yaw,hue,stop,parked=false){
  const sn=Math.sin(yaw),cs=Math.cos(yaw)
  function part(fn,c,u,v,j,w,h,d,pitch=0,roll=0){fn(c,x+cs*u+sn*j,y+v,z-sn*u+cs*j,w,h,d,yaw,pitch,roll)}
  part(panels,hue,0,0,0,1,1,1)
  part(glazing,0xffffff,0,0,0,1,1,1)
  part(shell,ink,0,.46,0,4.61,.18,1.93)
  part(shell,hue,-.3,1.588,0,1.55,.07,1.61)
  part(shell,hue,-.45,1.26,0,.106,.55,1.79)
  part(shell,ink,2.29,.71,0,.11,.19,1.62)
  part(shell,graphite,0,.73,0,3.88,.073,1.983)
  if(!parked)part(lamp,gold,-.22,1.71,0,.42,.18,.66)
  for(let s of [-1,1]){
   part(parked?shell:lamp,parked?alloy:0xc9efff,2.33,.83,s*.58,.058,.14,.51)
   part(parked?shell:lamp,parked?0x702b26:stop?red:0xb72611,-2.33,.84,s*.48,.064,stop?.19:.078,.79)
   for(let q of [-1,1])part(axle,0x10161c,q*1.54,.366,s*.861,.73,.32,.73,half)
  }
 }
 function shuttle(a){
  const {x,y,z,v}=a,s=Math.sign(v),length=a.long?9.2:5.94
  shell(a.c,x,y,z,length,1.22,2.54)
  shell(ink,x+s*.73,y+.78,z,length*.55,.85,2.12)
  shell(alloy,x-s*.54,y-.75,z,length*.68,.36,2.21)
  shell(graphite,x+s*length*.456,y,z,1.55,.79,2.47,0,0,-s*.31)
  for(let q of [-1,1]){
   shell(ink,x-s*.78,y,z+q*2,3.21,.84,2.24,0,q*.21)
   shell(graphite,x-s*.67,y+.25,z+q*2.74,3.84,1.06,.94)
   lamp(ice,x-s*2.65,y+.26,z+q*2.74,.23,.47,.71)
   lamp(gold,x+s*length*.51,y,z+q*.76,.16,.25,.53)
   lamp(red,x-s*length*.51,y,z+q*.82,.15,.17,.49)
   if(a.long)for(let u=0;u<4;u++)lamp(gold,x+u*1.08-2.1,y+.12,z+q*1.29,.85,.44,.05)
  }
 }
 function street(){
  let seed=5012
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const umbrellas=[0x253b4e,0x1e252c,0x662c22,0xad7433,0x49626f,0x255455]
  // Clusters alternate between sidewalks. Utility bays sit on the kerb,
  // leaving a continuous through lane behind the shelters.
  for(let x=-215;x<=215;x+=86)for(let street of [-86,0,86])for(let side of [-1,1]){
   const edge=street+side*10.58
   block(graphite,x,.104,street+side*12.51,62,.201,4.95)
   for(let i=-28;i<=28;i+=4)block(alloy,x+i,.21,street+side*10.18,3.84,.049,.21)
   const stand=x+Math.floor(rand()*10)-6
   if(rand()<.61){
    const light=rand()<.55?ice:gold
    block(ink,stand,1.36,edge,4.47,2.61,.58)
    block(alloy,stand,2.91,edge,4.86,.31,1.82)
    block(light,stand,2.69,edge-.84*side,4.68,.082,.12,0,true)
    block(ochre,stand,1.26,edge-.34*side,3.82,.34,.07)
    block(graphite,stand,.64,edge+.51*side,3.65,.23,.62)
    for(let q of [-1,1])block(alloy,stand+q*1.77,.34,edge+.51*side,.13,.66,.5)
    b(ad[2],stand,1.82,edge+.32*side,3.83,1.26,.056,side>0?0:PI)
    solid(stand,1.36,edge,4.47,2.61,.58);stats.kiosks++
   }
   for(let u of [-25,-15,17,25]){
    let X=x+u
    if(rand()<.63){
     block(ink,X,.76,edge,.217,1.22,.217)
     block(gold,X,1.15,edge,.233,.12,.233,0,true)
    }else{
     block(alloy,X,.87,edge,.86,1.36,.62)
     block(ink,X,1.43,edge,.91,.18,.7)
     block(ice,X,1.19,edge-side*.32,.52,.065,.067,0,true)
    }
   }
   for(let k=0;k<6;k++){
    const h=.91+.17*rand()
    riders.push({x,z:street+side*(12.13+(k%2)*1.33),h,v:(rand()*.55+1),phase:rand()*102,cloth:umbrellas[Math.floor(rand()*6)],wet:rand()<.67,id:k})
   }
  }
  for(let road of [-172,-86,0,86,172])for(let z of [-52,31,42,52])for(let s of [-1,1]){
   if(rand()>.63)continue
   const x=road+s*11.34
   const car={x,z,yaw:half*s,c:umbrellas[Math.floor(rand()*6)]}
   parked.push(car);solid(x,.72,z,1.95,1.42,4.62)
  }
  stats.parked=parked.length
 }
 const parked=[]
 function walker(a,time,p){
  const u=wrap(time*a.v+a.phase,102),s=u<51?1:-1,x=a.x+25.5-Math.abs(u-51),z=a.z
  const distance=(x-p.x)**2+(z-p.z)**2
  if(distance>115**2)return
  const phase=(time*a.v+a.phase)*5.3,h=a.h,step=.26*Math.cos(phase),y=.209+.027*Math.abs(Math.sin(phase))
  const jacket=a.id%2?graphite:ink
  body(jacket,x,y+1.02*h,z,.47,.96*h,.59,0,0,-s*.077)
  skull(a.id%2?0x604737:0x392f2e,x+s*.063,y+1.64*h,z,.284,.33,.28)
  for(let q of [-1,1]){
   shell(ink,x+step*q*.5,y+.335*h,z+q*.111,.154,.684*h,.164,0,0,-step*q*1.47)
   if(distance<53**2)shell(jacket,x-step*q*.39,y+1.123*h,z+q*.276,.151,.593*h,.146,0,0,step*q)
  }
  if(a.wet){
   canopy(a.cloth,x+s*.088,y+1.98*h,z,1.28,.64,1.28,0,0,-s*.086)
   shell(silver,x+s*.157,y+1.61*h,z+.217,.023,.94,.024)
  }
 }
 function finish(){
  for(let [x,z,y,i] of [[-118,0,28,1],[133,0,32,2],[52,86,27,2],[-47,-86,23,2],[202,-86,25,1],[-209,86,33,1],[126,-172,39,2],[-154,-258,28,2]])bridge(x,z,y,i)
  metro();street();cabs()
  for(let lane=0;lane<8;lane++)for(let i=0;i<5;i++){
   const h=[37,49,74,52,81,43,107,181][lane],z=[4,-5,-86,86,-172,-258,258,13][lane]
   const v=[-23,29,33,-28,39,-27,32,48][lane]
   const a={h,z,v,offset:i*235+(lane*71)%173-89,long:(i+lane)%3===0,c:[alloy,ochre,graphite][(i*2+lane)%3]}
   if(t.air){
    a.rb=t.world.createRigidBody(RP.RigidBodyDesc.kinematicPositionBased().setTranslation(wrap(a.offset+588,1176)-588,h,z))
    t.world.createCollider(RP.ColliderDesc.cuboid(a.long?4.6:3,.97,1.43),a.rb)
   }
   fleet.push(a)
  }
  stats.commuters=riders.length;stats.shuttles=fleet.length;stats.cars=cross.length;stats.trams=tram.length
  for(const {g,m,rows} of staticBins.values()){
   let o=mesh(g,m,rows.length)
   rows.forEach(([c,a],i)=>{o.setMatrixAt(i,a);o.setColorAt(i,color.setHex(c))})
  }
  staticBins.clear()
  if(!cross.length)drive(0)
 }
 function update(time){
  const p=t.c.position
  for(let o of dynamic)o.count=0
  for(let a of tram)if(Math.abs(a.x-p.x)<(t.air?690:286))train(a.x)
  for(let a of fleet)if(t.air||Math.abs(a.x-p.x)<204&&Math.abs(a.z-p.z)<196)shuttle(a)
  detailCars(p)
  for(let a of cross){
   if(a.detailed)continue
   const v=a.rb.translation(),r=a.rb.rotation()
   taxi(v.x,v.y,v.z,2*Math.atan2(r.y,r.w),a.hue,a.v<1)
  }
  for(let a of parked)if(!a.detailed&&Math.hypot(p.x-a.x,p.y,p.z-a.z)<104)taxi(a.x,0,a.z,a.yaw,a.c,true,true)
  if(p.y<49)for(let a of riders)walker(a,time,p)
  for(let o of dynamic){
   if(o.count===0)continue
   o.instanceMatrix.needsUpdate=true
   o.instanceColor.needsUpdate=true
  }
 }
 return {stats,update,finish,tower,drive,cross,riders,fleet,tram,dynamic}
}
