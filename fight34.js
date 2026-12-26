// Nightjar · Aft breach. Simulation, effects, aiming and navigation live in
// moving-deck coordinates. Project only when drawing the sights or solving IK.
function fight34(r){
 const room=r.room,deck=room.root,q=r.d.post33.ride,c=r.c
 const V=T.Vector3,pi=Math.PI,hp=pi/2,{sin,cos,hypot,atan2,abs}=Math
 const group=new T.Group(),owned=[],own=o=>(owned.push(o),o)
 group.name='Aft breach / boarding party'
 deck.add(group)
 const hero=r.eli
 const ammoCap=8
 let clock=0,hull=100,hpLeft=100,ammo=ammoCap,reload=0,cool=0,shield=0,reserve=0
 let shot=false,snap=false,target=null,flash=0,pulse=0,shake=0,wound=0,score=0
 let finished=false,dead=false,closing=0,over=false,notice='',expires=0
 const oldView={view:r.view,tilt:r.tilt,zoom:r.zoom}
 const oldPitch=hero.o.rotation.y
 const before={x:q.x,z:q.z,yaw:q.yaw}
 r.path=r.drag=null;r.focus=r.near=-1;r.hidden=false;r.view=0;r.tilt=-.04;r.zoom=1
 Object.assign(q,{x:.1,z:-7.93,yaw:pi})
 hero.o.rotation.y=0
 for(const a of room.cast)a.actor.o.visible=a.actor.shadow.visible=false
 const vec=(x,y,z)=>new V(x,y,z)
 const toWorld=p=>deck.localToWorld(p.clone())
 const black=0x121921,steel=0x68767c,panel=0x2f434c,brass=0xad7453,glass=0x10161f
 const embers=0xff5228,blue=0x7dfdfa,white=0xffe5b0
 const metal=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.57}))
 const luminous=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 const cube=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12)),round=own(new T.SphereGeometry(.5,18,12))
 const mesh=(parent,geo,mat)=>{const o=new T.Mesh(geo,mat);parent.add(o);return o}
 // Two batches per rigid prop, even for small vent fins, electrodes and LED banks.
 function prop(name,build){
  const root=new T.Group();root.name=name
  const parts=[[],[]],M=new T.Matrix4(),R=new T.Quaternion(),E=new T.Euler(),col=new T.Color()
  const part=(shape,x,y,z,w,h,d,color,ax=0,ay=0,az=0,lit=0)=>{
   const part=shape.clone()
   M.compose(vec(x,y,z),R.setFromEuler(E.set(ax,ay,az)),vec(w,h,d));part.applyMatrix4(M)
   parts[lit].push([part,color])
  }
  build((...v)=>part(cube,...v),(...v)=>part(tube,...v),(...v)=>part(round,...v))
  for(let j=0;j<2;j++){
   if(!parts[j].length)continue
   const p=[],n=[],colors=[],idx=[]
   for(const [g,tint] of parts[j]){
    col.setHex(tint);if(j)col.multiplyScalar(2.7)
    const base=p.length/3
    for(const i of g.index.array)idx.push(i+base)
    p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)
    for(let k=0;k<g.attributes.position.count;k++)colors.push(col.r,col.g,col.b)
    g.dispose()
   }
   const geo=own(new T.BufferGeometry())
   for(const [key,values] of [['position',p],['normal',n],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3))
   geo.setIndex(idx);const o=mesh(root,geo,j?luminous:metal);o.castShadow=!j;o.receiveShadow=!j
  }
  return root
 }
 function rifle(name,light){
  return prop(name,(box,pipe)=>{
   box(0,.072,-.039,.06,.105,.274,panel)
   box(0,.059,-.163,.064,.148,.056,black,-.12)
   box(0,-.018,-.014,.057,.164,.063,black,.247)
   box(0,.087,.128,.103,.119,.371,black)
   box(0,.105,.136,.109,.06,.306,steel)
   box(0,.139,.129,.072,.012,.287,black)
   box(0,.01,.172,.068,.069,.147,panel)
   box(0,-.019,.209,.064,.091,.065,black,-.13)
   box(0,.142,.012,.04,.07,.065,panel)
   pipe(0,.17,.026,.05,.122,.05,black,hp)
   pipe(0,.17,-.037,.032,.009,.032,light,hp,0,0,1)
   for(const a of [-1,1]){
    box(a*.056,.079,.119,.012,.04,.23,panel)
    box(a*.057,.108,.043,.009,.023,.082,light,0,0,0,1)
    for(let k=0;k<6;k++)box(a*.056,.107,.139+.024*k,.008,.037,.014,black,-.26)
   }
   pipe(0,.089,.351,.071,.163,.071,steel,hp)
   pipe(0,.089,.418,.087,.045,.087,black,hp)
   pipe(0,.089,.445,.058,.015,.058,light,hp,0,0,1)
   for(let k=0;k<3;k++)pipe(0,.089,.306+k*.028,.087,.013,.087,k===1?light:brass,hp,0,0,k===1?1:0)
   box(0,.019,.296,.041,.047,.083,black)
  })
 }
 const arm=rifle('S-8 / Stun carbine',blue),enemyArm=rifle('Boarding rig / pulse cutter',embers)
 const mask=prop('Sealed boarding helmet',(box,pipe,ball)=>{
  ball(0,.114,-.01,.34,.32,.374,black)
  ball(0,.153,-.026,.345,.27,.358,panel)
  ball(0,.09,.052,.337,.202,.302,glass)
  box(0,.123,.151,.285,.057,.088,black)
  for(const a of [-1,1]){
   box(.066*a,.103,.193,.127,.023,.013,embers,0,.11*a,0,1)
   box(.105*a,.021,.13,.067,.118,.074,steel,-.29,a*.3)
   pipe(.168*a,.078,-.01,.121,.064,.12,panel,0,0,hp)
   pipe(.201*a,.079,-.009,.086,.012,.086,brass,0,0,hp)
   pipe(.207*a,.079,-.009,.063,.011,.063,black,0,0,hp)
  }
  box(0,.005,.135,.142,.112,.091,black,-.13)
  for(let k=0;k<4;k++)box(0,-.03+.021*k,.183,.098,.009,.016,steel)
  box(0,.248,.014,.054,.061,.191,steel)
 })
 const vest=prop('Boarding harness',(box,pipe)=>{
  box(0,-.08,.157,.383,.385,.095,black,.032)
  box(0,-.105,-.146,.348,.402,.128,panel)
  box(0,-.078,-.219,.21,.294,.045,black)
  for(const s of [-1,1]){
   box(.159*s,.051,.006,.087,.076,.357,steel,.11)
   box(.178*s,-.062,.185,.079,.257,.06,panel,0,0,s*.156)
   box(.169*s,-.067,.219,.064,.043,.018,brass)
   pipe(.149*s,-.074,-.202,.073,.233,.073,black)
   box(.123*s,-.052,-.22,.04,.145,.02,embers,0,0,0,1)
   box(.173*s,-.226,.143,.12,.104,.175,black)
  }
  for(let k=0;k<4;k++)box(0,-.23+.069*k,.196,.257,.063,.041,panel,.116)
  box(0,.039,.209,.183,.034,.015,embers,0,0,0,1)
 })
 // The blast curtain protects two crouching crew members behind the line.
 const frame=prop('Passenger lock / emergency power',(box,pipe)=>{
  for(let i of [-1,1]){
   box(1.91*i,1.52,0,.14,3.04,.12,black)
   box(1.835*i,1.52,.026,.035,3.04,.063,blue,0,0,0,1)
   for(let j=0;j<10;j++)box(i*1.915,.253+j*.284,.07,.076,.143,.025,brass,0,0,-.22)
  }
  box(0,3.04,0,3.96,.139,.12,panel)
  box(0,.056,0,3.868,.014,.18,blue,0,0,0,1)
  for(let j=0;j<12;j++)box(0,.163+j*.239,0,3.68,.009,.012,blue,0,0,0,1)
 })
 frame.position.z=-12.22;group.add(frame)
 const curtain=mesh(group,cube,own(new T.MeshBasicMaterial({color:blue,transparent:true,opacity:.071,depthWrite:false})))
 curtain.position.set(0,1.53,-12.21);curtain.scale.set(3.69,2.9,.012)
 const gateWall=[0,-12.22,2.02,.09];room.walls.push(gateWall)
 // Eliminate the old NPC poses without disposing their rigs. They return on release.
 const crew=[17,12].map((id,i)=>{const rig=r.people29.rigFor(id,0);return {rig,x:i?.95:-.91,z:-13.16}})
 const pilot={actor:hero,bones:{},weapon:arm,kick:0}
 hero.o.traverse(m=>{if(m.isBone)pilot.bones[m.name]=m})
 hero.o.add(arm)
 const doors=[
  {id:13,x:.47,z:1.56,start:1.4,life:5,speed:1.23,route:[[-1.45,-1.35],[-1.61,-3.56],[-.58,-6.13],[.67,-8.53]]},
  {id:8,x:-.53,z:6.91,start:3.1,life:6,speed:1.5,route:[[.28,4.34],[1.39,1.43],[1.27,-3.46],[.67,-6.25],[.51,-9.49]]},
  {id:23,x:3.76,z:8,start:5.85,life:8,speed:1.87,route:[[-.77,6.09],[-.95,2.62],[1.43,-1.69],[-.72,-4.1],[-.81,-6.83],[-.14,-9.66]]}
 ]
 for(const [i,a] of doors.entries()){
  const rig=a.rig=r.people29.rigFor(a.id,0)
  a.weapon=enemyArm.clone();a.visor=mask.clone();a.vest=vest.clone()
  const {actor,bones}=rig
  actor.o.add(a.weapon);bones.head.add(a.visor);bones.chest.add(a.vest)
  actor.o.name='Boarding party / '+(i+1)
  Object.assign(a,{max:a.life,aim:0,kick:0,stagger:0,routeIndex:0,path:[],down:0,wait:2.5+i*.2,angle:pi})
 }
 const lamps=[]
 for(let i=0;i<3;i++){
  const key=new T.PointLight(i===2?blue:embers,0,i===2?5.8:8.6,2)
  key.position.set(i===0?-1.2:i===1?1.26:0,2.85, i===0?3.8:i===1?-4.17:-8)
  group.add(key);lamps.push(key)
 }
 function banner(s,d=1.9){
  notice=s;expires=clock+d
 }
 banner('Boarders in the lounge. Hold the bridge.',3.1)
 // Non-piercing swept projectiles. Every ray respects the current wall list,
 // including all movable cover. Furnishings provide deliberate hard cover.
 function obstruction(a,b,pad=.044){
  let first=1
  const dx=b.x-a.x,dz=b.z-a.z
  for(const [x,z,w,h] of room.walls){
   let lo=0,hi=first
   if(Math.abs(dx)<1e-8){
    if(abs(a.x-x)>w+pad)continue
   }else{
    const v=(x-w-pad-a.x)/dx,u=(x+w+pad-a.x)/dx
    lo=Math.max(lo,Math.min(v,u));hi=Math.min(hi,Math.max(v,u))
   }
   if(Math.abs(dz)<1e-8){
    if(abs(a.z-z)>h+pad)continue
   }else{
    const v=(z-h-pad-a.z)/dz,u=(z+h+pad-a.z)/dz
    lo=Math.max(lo,Math.min(v,u));hi=Math.min(hi,Math.max(v,u))
   }
   if(lo<hi)first=lo
  }
  return first
 }
 function distance(a,b){return hypot(b.x-a.x,b.z-a.z)}
 function angleTo(a,b){return atan2(a.x-b.x,a.z-b.z)}
 function acquire(ignoreView){
  let best=Infinity,out=null
  for(const a of doors){
   if(!a.life)continue
   const d=distance(q,a),rel=abs(turn17(angleTo(q,a)-q.yaw))
   if(!ignoreView&&(rel>.51||abs(r.tilt)>.66||obstruction(q,a)<1))continue
   const weight=d+rel*6+(obstruction(q,a)<1?40:0)-(target===a?1.1:0)
   if(weight<best){out=a;best=weight}
  }
  return out
 }
 function setPosture(a,b,k,guard=false){
  // Ground both feet while the hips lower and the knees fold forward.
  const o=a.o,orientation=o.getWorldQuaternion(new T.Quaternion())
  b.pelvis.position.y-=k*.366
  b.spine_01.rotateX(k*(guard?.33:.62))
  b.spine_02.rotateX(.29*k)
  b.head.rotateX(.21*k)
  for(const [side,sign] of [['r',-1],['l',1]]){
   const point=(x,y,z)=>o.localToWorld(vec(x,y,z))
   const pole=vec(sign*.38,.08,1).applyQuaternion(orientation)
   solve17(b['thigh_'+side],b['calf_'+side],b['foot_'+side],point(sign*.179,.11,(sign>0?.12:-.351)*k),pole,k)
   solve17(b['upperarm_'+side],b['lowerarm_'+side],b['hand_'+side],guard?point(sign*.186,1.13,.245):point(sign*.19,.21,.485),vec(sign,-.67,-.1).applyQuaternion(orientation),k)
  }
 }
 function carry(a,aim,player){
  const {actor,bones:b}=player?a:a.rig,o=actor.o
  const item=a.weapon,baseHeight=1.274-.045*sin(clock*2.7)*.13
  const dip=player?T.MathUtils.smoothstep(reload,.03,.45):0
  const kick=a.kick
  b.spine_02.rotateX(.048-kick*.085)
  b.head.rotateY(player?-.049:.08)
  item.position.set(-.145,baseHeight-kick*.025-dip*.16,.292-kick*.068)
  item.rotation.set(aim+.49*dip-.16*kick,.26*dip,-.316*dip,'YXZ')
  const orient=o.getWorldQuaternion(new T.Quaternion())
  for(const [side,x,z] of [['r',-.016,.006],['l',.019,.21]]){
   const hand=item.localToWorld(vec(x,0,z)),pole=vec(side==='r'?-.88:.86,-1,-.42).applyQuaternion(orient)
   solve17(b['upperarm_'+side],b['lowerarm_'+side],b['hand_'+side],hand,pole,1)
  }
 }
 function updateCrew(dt){
  for(const [i,a] of crew.entries()){
   r.people29.move(a.rig,{x:a.x,z:a.z,id:-960-i,angle:i?.34:-.33,inside:true},dt,r.time)
   setPosture(a.rig.actor,a.rig.bones,1,true)
  }
 }

 // Swept round vs moving torso. Resolve the first intersection before drawing
 // the last centimetres of travel so a fast round never skips a narrow frame.
 function intercept(a,b,p,rad){
  const dx=b.x-a.x,dz=b.z-a.z,ox=a.x-p.x,oz=a.z-p.z
  const d=dx*dx+dz*dz,h=ox*dx+oz*dz,k=ox*ox+oz*oz-rad*rad
  if(k<=0)return 0
  const delta=h*h-d*k
  if(delta<0||h>=0||!d)return Infinity
  return (-h-Math.sqrt(delta))/d
 }
 const tracer=[blue,embers,white].map(color=>own(new T.MeshBasicMaterial({color,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending,transparent:true})))
 const flashes=[],rays=[],particles=[]
 const sparks=own(new T.InstancedMesh(cube,own(new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),120))
 sparks.count=0;sparks.frustumCulled=false;group.add(sparks)
 const dot=new T.Object3D(),tint=new T.Color()
 const shell=mesh(group,own(new T.SphereGeometry(1,32,20)),own(new T.MeshBasicMaterial({color:blue,opacity:.24,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})))
 const rim=mesh(group,own(new T.TorusGeometry(.912,.016,5,44)),tracer[0]);rim.rotation.x=hp
 shell.scale.set(.91,1.22,.91);shell.visible=rim.visible=false
 const boltMesh=own(new T.CylinderGeometry(.029,.012,1,6))
 const up=vec(0,1,0)
 function stroke(o,a,b){
  const d=b.clone().sub(a)
  o.position.lerpVectors(a,b,.5);o.scale.y=d.length()
  if(o.scale.y>1e-6)o.quaternion.setFromUnitVectors(up,d.normalize())
  o.visible=o.scale.y>1e-6
 }
 function flare(p,kind,burst){
  const glow=mesh(group,round,tracer[kind])
  glow.position.copy(p);glow.scale.setScalar(burst?.28:.14)
  flashes.push({o:glow,t:.119})
  for(let k=0;k<(burst?20:8);k++){
   const a=k*2.43+clock,b=.55+(k*7%13)*.29
   particles.push({p:p.clone(),v:vec(b*sin(a),.31+2.1*cos(k*.91),b*cos(a)),c:kind,t:.15+(k%7)*.037})
  }
 }
 const bridge=vec(0,1.3,-12.26)
 function emit(unit,goal,friendly){
  const from=deck.worldToLocal(unit.weapon.localToWorld(vec(0,.089,.453)))
  const source=friendly?q:unit
  const origin=vec(source.x,from.y,source.z)
  const cap=obstruction(origin,from)
  if(cap<1)from.lerpVectors(origin,from.clone(),Math.max(.01,cap-.025))
  const dir=goal.clone().sub(from).normalize()
  const kind=friendly?0:1
  const bolt=mesh(group,boltMesh,tracer[kind])
  rays.push({friendly,p:from,v:dir.multiplyScalar(friendly?49:22.4),o:bolt,t:1.3})
  flare(from,kind,false)
  unit.kick=1
  fx34(r,friendly?'shot':'zap',friendly?.65:.46)
 }
 function strike(round,p,obj){
  const a=round.friendly?obj:null
  if(a){
   a.life--;a.stagger=.25
   flash=.18;score++
   if(!a.life){
    a.weapon.visible=false;a.mark.visible=false
    banner('Boarder stunned   /   '+doors.filter(v=>!v.life).length+' of 3',1.1)
   }
   fx34(r,'hit',.55)
  }else if(!round.friendly){
   if(obj===pilot){
    if(!shield){hpLeft=Math.max(0,hpLeft-13);wound=.47;shake=.16;fx34(r,'hit',.65)}
    else fx34(r,'zap',.26)
   }else if(p.z<=-12&&abs(p.x)<2.07){
    hull=Math.max(0,hull-18);pulse=.5;fx34(r,'alarm',.41)
    banner('The passenger lock is taking fire',1.7)
   }
  }
  flare(p,obj===pilot&&shield?0:a?0:round.friendly?2:1,!!a&&!a.life)
 }
 function traces(dt){
  for(let j=rays.length-1;j>=0;j--){
   const ray=rays[j],p=ray.p,v=ray.v
   const next=p.clone().addScaledVector(v,dt)
   let limit=obstruction(p,next,.023),victim=null
   for(const [axis,bound] of [['x',4.69],['z',14.69],['y',4.19]]){
    if(abs(next[axis])>bound)limit=Math.min(limit,(Math.sign(next[axis])*bound-p[axis])/(next[axis]-p[axis]))
   }
   if(next.y<.07)limit=Math.min(limit,(.07-p.y)/(next.y-p.y))
   if(ray.friendly){
    for(const a of doors)if(a.life){
     const u=intercept(p,next,a,.37)
     if(u<limit){victim=a;limit=u}
    }
   }else{
    const u=intercept(p,next,q,shield?.94:.34)
    if(u<limit){limit=u;victim=pilot}
   }
   next.lerpVectors(p,next.clone(),clamp(limit,0,1))
   stroke(ray.o,p,next)
   p.copy(next);ray.t-=dt
   if(limit<1||ray.t<0){
    if(limit<1)strike(ray,next,victim)
    flashes.push({o:ray.o,t:.057})
    rays.splice(j,1)
   }
  }
  for(let j=flashes.length-1;j>=0;j--){
   const a=flashes[j]
   a.t-=dt
   if(a.t<=0){a.o.removeFromParent();flashes.splice(j,1);continue}
   const k=Math.exp(-dt*11)
   a.o.scale.x*=k;a.o.scale.z*=k
  }
  let count=0
  for(let j=particles.length-1;j>=0;j--){
   const a=particles[j]
   a.v.y-=9.81*dt;a.p.addScaledVector(a.v,dt);a.t-=dt
   if(a.t<=0||a.p.y<0){particles.splice(j,1);continue}
   if(count>=120)continue
   dot.position.copy(a.p);dot.quaternion.setFromUnitVectors(up,a.v.clone().normalize())
   dot.scale.set(.017,Math.max(.018,a.v.length()*.031),.017);dot.updateMatrix()
   sparks.setMatrixAt(count,dot.matrix)
   sparks.setColorAt(count,tint.setHex([blue,embers,white][a.c]).multiplyScalar(Math.min(3,a.t*11)))
   count++
  }
  sparks.count=count
  if(count){sparks.instanceColor.needsUpdate=sparks.instanceMatrix.needsUpdate=true}
 }
 function free(x,z,p=.341){return !wall28(r,x,z,p)}
 function advance(a,dt){
  if(a.routeIndex>=a.route.length||a.stagger>.02||a.aim>0)return false
  if(!a.path.length){
   const [x,z]=a.route[a.routeIndex]
   a.path=plan27({x:a.x,z:a.z,block28:(x,z)=>!free(x,z,.377)},x,z)
   if(!a.path.length){a.routeIndex++;return false}
  }
  const [x,z]=a.path[0],d=hypot(x-a.x,z-a.z)
  const gain=d<.001?1:Math.min(1,a.speed*dt/d)
  const nx=a.x+(x-a.x)*gain,nz=a.z+(z-a.z)*gain
  if(free(nx,nz,.3)){a.x=nx;a.z=nz}
  else{a.path=[];return false}
  if(gain===1){a.path.shift();if(!a.path.length)a.routeIndex++}
  return true
 }
 function separate(a){
  for(const b of [q,...doors]){
   if(a===b||b.life===0)continue
   const d=distance(a,b)
   if(d>=.74)continue
   const dir=atan2(a.x-b.x,a.z-b.z)
   for(const offset of [0,hp,-hp]){
    const x=a.x+sin(dir+offset)*(.74-d),z=a.z+cos(dir+offset)*(.74-d)
    if(free(x,z,.32)){a.x=x;a.z=z;a.path=[];break}
   }
  }
 }
 for(const a of doors){
  const mat=own(new T.MeshBasicMaterial({color:embers,opacity:.47,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
  a.mark=mesh(group,boltMesh,mat);a.mark.visible=false;a.mark.scale.setScalar(.243)
 }
 function enemy(a,i,dt){
  const {rig}=a
  a.stagger=Math.max(a.stagger-dt,0);a.kick=Math.max(0,a.kick-dt*6)
  let walking=false
  if(a.life&&clock>=a.start){
   a.wait-=dt
   const canSee=obstruction(a,q,.105)>=1
   const lock=a.z< -5.45||(!canSee&&a.z<.5)
   if(a.wait<=0&&a.aim<=0&&clock>2.64){
    const goal=lock?bridge:q
    if(obstruction(a,goal,.082)>=1||lock&&obstruction(a,vec(0,1,-12.02))>=1){
     a.aim=1.18-.114*i
     a.intent=vec(goal.x,1.225,goal.z)
     a.hacking=lock
    }
   }
   if(a.aim>0){
    a.aim=Math.max(0,a.aim-dt)
    const goal=a.intent
    if(!a.hacking&&a.aim>.47){
     goal.x=q.x;goal.z=q.z
    }
    a.angle=atan2(goal.x-a.x,goal.z-a.z)
    if(!a.aim){
     a.wait=1.47+.26*(i%2)
     emit(a,goal,false)
    }
   }else{
    walking=advance(a,dt)
    const aim=canSee&&a.z> -5.45?q:bridge
    a.angle=atan2(aim.x-a.x,aim.z-a.z)
   }
   separate(a)
  }
  r.people29.move(rig,{id:-910-i,x:a.x,z:a.z,angle:a.angle,inside:true,walk:walking},dt,r.time)
  const {actor,bones}=rig
  if(a.life){
   bones.spine_01.rotateX(.067-a.stagger*.77)
   bones.chest.rotateZ(.29*a.stagger*(i===1?-1:1))
   carry(a,a.aim?.02:.162,false)
  }else{
   a.down=Math.min(1,a.down+dt*1.7)
   setPosture(actor,bones,T.MathUtils.smootherstep(a.down,0,1))
  }
  if(a.life&&a.aim>0){
   const muzzle=deck.worldToLocal(a.weapon.localToWorld(vec(0,.089,.448)))
   const t=obstruction(muzzle,a.intent,.024)
   stroke(a.mark,muzzle,muzzle.clone().lerp(a.intent,t))
   a.mark.material.opacity=.24+.45*(.5+.5*sin(clock*(a.aim<.5?45:15)))
  }else a.mark.visible=false
 }
 function refill(){
  if(reload>0||ammo===ammoCap)return
  reload=1.42;fx34(r,'zap',.17)
 }
 function key(k){
  if(dead||finished)return true
  if(k===' '||k==='space')shot=true
  if(k==='r')refill()
  if(k==='q')snap=true
  if(k==='e'&&reserve<=0){
   shield=3.45;reserve=10.2
   banner('Field active   /   Stand between the lock and the boarders')
   fx34(r,'zap',.84)
  }
  return true
 }
 function fire(){
  if(cool>0||clock<.81||reload>0||!ammo)return
  let goal
  if(target)goal=vec(target.x,1.29*target.rig.actor.o.scale.y,target.z)
  else goal=vec(q.x-16*sin(q.yaw),1.32-Math.tan(r.tilt+.045)*16,q.z-16*cos(q.yaw))
  emit(pilot,goal,true)
  ammo--;cool=.286;shot=false
  if(!ammo)refill()
 }

 // Shoulder camera sweeps out from the eye, pulling in smoothly at door posts.
 function camera(){
  const x=sin(q.yaw),z=cos(q.yaw),a=clamp(r.tilt+.08,-.6,.8)
  const back=2.09*clamp(r.zoom,.62,1.62),dx=x*back+z*.609,dz=z*back-x*.609
  const dy=.222+sin(a)*back
  let last=0
  for(let i=1;i<=34;i++){
   const u=i/34,h=1.57+dy*u
   if(h<.22||h>3.97||!free(q.x+dx*u,q.z+dz*u,.139))break
   last=u
  }
  const jitter=shake*.27+pilot.kick*.022
  const from=vec(q.x+dx*last+jitter*sin(clock*96),1.57+last*dy+jitter*cos(clock*83),q.z+dz*last)
  const at=vec(q.x-x*6,1.32-Math.tan(a)*6+pilot.kick*.22,q.z-z*6)
  const visible=last*back>.65
  hero.o.visible=hero.shadow.visible=visible
  c.position.copy(toWorld(from));c.lookAt(toWorld(at))
  c.rotateZ(-.009*sin(clock*2.38)+jitter*sin(clock*58)*.12)
  c.fov=59+pilot.kick*.8+shake*2;c.updateProjectionMatrix();c.updateMatrixWorld(true)
 }
 let panelRoot=null
 function hud(g){
  const meter=(name,tag)=>'<div><label>'+name+'</label><em class="num'+tag+'"></em><i><b class="bar'+tag+'"></b></i></div>'
  ui.innerHTML='<div class="sky28 ft34"><header><div><label>Nightjar &nbsp; / &nbsp; Aft breach</label><h2>Hold the bridge</h2><div class="ft34Count"></div></div><nav>'+g('Esc','Menu')+'</nav></header>'+
   '<div class="ft34Meters">'+meter('Eli','HP')+meter('Passenger lock','Door')+'</div>'+
   '<div class="ft34Scope"></div><div class="ft34Hit"></div><div class="ft34Alert"></div>'+
   doors.map((_,i)=>'<div class="ft34Band band'+i+'"><i><b></b></i></div>').join('')+
   '<div class="ft34Edge"></div><div class="ft34Notice"></div><div class="voice32 sub33" hidden></div>'+
   '<footer><div class="ft34Load"></div><nav>'+g('Space','Fire','gold28')+g('Q','Face threat')+g('R','Reload')+g('E','Shield')+'</nav>'+
   '<div class="guide28">WASD move &nbsp; · &nbsp; Drag to aim &nbsp; · &nbsp; Hold Space to stun &nbsp; · &nbsp; Dodge the red beam</div></footer></div>'
  panelRoot=ui.querySelector('.ft34')
  readout()
 }
 function readout(){
  if(!panelRoot?.isConnected)return
  const get=k=>panelRoot.querySelector('.'+k)
  const label=(k,msg)=>{const node=get(k);if(node.textContent!==String(msg))node.textContent=msg}
  const count=doors.filter(a=>!a.life).length
  label('ft34Count',count+' / 3   STUNNED')
  for(const [tag,val] of [['HP',hpLeft],['Door',hull]]){
   label('num'+tag,val)
   const bar=get('bar'+tag)
   bar.style.width=val+'%';bar.style.background=val>35?'':'#ff7759'
  }
  const weapon=reload>0?'Reloading  '+reload.toFixed(1)+' s':'S-8     '+String(ammo).padStart(2,'0')+' / 08'
  const field=shield>0?'Shield  '+shield.toFixed(1)+' s':reserve>0?'Charging  '+Math.ceil(reserve)+' s':'Shield ready'
  label('ft34Load',weapon+'     ·     '+field)
  label('ft34Notice',finished?(over?'Bridge secure':hull<=0?'Passenger lock breached':'Eli is down'):clock<expires?notice:'')
  const aim=get('ft34Scope'),hit=get('ft34Hit'),edge=get('ft34Edge')
  let danger='',closest=Infinity
  aim.classList.toggle('tracking',!!target)
  aim.style.left=hit.style.left='50%';aim.style.top=hit.style.top='50%'
  for(const [i,a] of doors.entries()){
   const b=get('band'+i)
   const mark=toWorld(vec(a.x,1.98*a.rig.actor.o.scale.y,a.z)).project(c)
   const on=a.life&&mark.z<1&&mark.z>0&&abs(mark.x)<.967&&abs(mark.y)<.97&&obstruction(q,a)>=1
   b.hidden=!on
   if(on){
    b.style.left=(50+50*mark.x)+'%';b.style.top=(50-50*mark.y)+'%'
    b.querySelector('b').style.width=100*a.life/a.max+'%'
    b.classList.toggle('armed',a.aim>0)
   }
   if(a.life&&a.aim>0&&a.aim<closest){
    danger=a.hacking?'Lock under attack':shield?'Shield holding':'Move now'
    closest=a.aim
   }
   if(target===a&&a.life){
    const p=toWorld(vec(a.x,1.28*a.rig.actor.o.scale.y,a.z)).project(c)
    if(p.z<1&&abs(p.x)<1&&abs(p.y)<1){
     aim.style.left=hit.style.left=50+50*p.x+'%';aim.style.top=hit.style.top=50-50*p.y+'%'
    }
   }
  }
  if(!target&&!finished){
   const a=acquire(true)
   if(a){
    const az=turn17(angleTo(q,a)-q.yaw)
    if(abs(az)>.51)danger=az>0?'←   Q   /   Turn left':'Q   /   Turn right   →'
    else if(obstruction(q,a)<1)danger='Sightline blocked'
   }
  }
  label('ft34Alert',finished?'':danger)
  hit.style.opacity=String(Math.min(1,flash*9))
  edge.style.opacity=String(Math.min(1,2.5*wound+.93*pulse))
 }
 function step(dt){
  if(dead)return
  clock+=dt
  flash=Math.max(0,flash-dt);wound=Math.max(0,wound-dt);pulse=Math.max(0,pulse-dt);shake=Math.max(0,shake-dt)
  pilot.kick=Math.max(0,pilot.kick-dt*6)
  reserve=Math.max(0,reserve-dt);shield=Math.max(0,shield-dt);cool=Math.max(0,cool-dt)
  if(reload>0){reload=Math.max(0,reload-dt);if(!reload){ammo=ammoCap;fx34(r,'zap',.21)}}
  if(!finished){
   if(snap){
    const a=acquire(true)
    if(a){q.yaw=angleTo(q,a);r.tilt=-.047;r.zoom=1}
    snap=false
   }
   for(const [i,a] of doors.entries())enemy(a,i,dt)
   target=acquire(false)
   const yaw=(target?angleTo(q,target):q.yaw)+pi
   hero.o.rotation.y=yaw
   carry(pilot,target?.017:r.tilt+.035,true)
   if(shot||keys[' '])fire()
   traces(dt)
   if(!hpLeft||!hull||doors.every(a=>!a.life)){
    finished=true;closing=.91
    over=!!hpLeft&&!!hull
    for(const a of doors)a.mark.visible=false
   }
  }else{
   for(const [i,a] of doors.entries())if(!a.life)enemy(a,i,dt)
   hero.o.rotation.y=q.yaw+pi;carry(pilot,.34,true)
   for(const ray of rays)ray.o.removeFromParent()
   rays.length=0;traces(dt)
   closing-=dt
   if(closing<=0){
    dead=true;outcomeFight34(r,over);return
   }
  }
  updateCrew(dt)
  const beam=sin(clock*4.7)
  lamps[0].intensity=19+13*beam+16*doors[2].kick
  lamps[1].intensity=25-16*beam+18*doors[0].kick
  lamps[2].position.set(q.x-.29,2.32,q.z+.21);lamps[2].intensity=6.34+9*Number(shield>0)+23*pilot.kick
  shell.visible=rim.visible=shield>0
  shell.position.set(q.x,1.04,q.z);rim.position.set(q.x,1.03+.63*sin(clock*4.1),q.z)
  shell.material.opacity=.063+.019*sin(clock*5.6)
  curtain.material.color.setHex(pulse>0?embers:blue);curtain.material.opacity=.066+pulse*.52
  camera();readout()
 }
 let disposed=false
 function dispose(){
  if(disposed)return
  disposed=dead=true
  const i=room.walls.indexOf(gateWall);if(i>=0)room.walls.splice(i,1)
  for(const a of [...doors,...crew])r.people29.release(a.rig)
  for(const a of room.cast)a.actor.o.visible=a.actor.shadow.visible=true
  arm.removeFromParent();group.removeFromParent()
  for(const o of owned)o.dispose()
  Object.assign(r,oldView);Object.assign(q,before)
  hero.o.rotation.y=oldPitch;hero.o.visible=hero.shadow.visible=true
  r.focus=r.near=-1;r.drag=r.path=null
  panelRoot=null
 }
 return {key,step,hud,dispose,get stats(){return {clock,health:hpLeft,lock:hull,ammo,reload,shield,reserve,hits:score,stunned:doors.filter(a=>!a.life).length,remaining:doors.map(a=>a.life),finished,won:over}}}
}
