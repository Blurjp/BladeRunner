// The counter performances use independent rig clones. No station surrogate
// is registered with the street crowd, whose room and allocator stay live.
function cast38(r,sc){
 const actors=[],V3=T.Vector3,blend=T.MathUtils.damp
 const beats={
  // First glance, release, lowered gaze, brow, smile, jaw tension, signed tilt
  guarded:[.17,.44,.085,.17,.017,.11,-.028],
  tender:[.25,.61,.062,.32,.207,.044,.075],
  angry:[.16,.52,-.031,.068,.003,.196,-.043],
  hurt:[.29,.76,.144,.35,.008,.134,.076],
  relief:[.45,.68,.068,.204,.37,.081,-.068],
  work:[.18,.74,.075,.137,.014,.027,.024]
 }
 // Register the actual eyes in head coordinates, measured on the fitted meshes.
 function eyes(id){
  const a=actors[id===2?1:0]
  return a.bones.head.localToWorld(id===2?new V3(-.001,.082,.105):new V3(-.003,.072,.11))
 }
 function create(id){
  const g=r.people29.rigFor(id,-1)
  actors.push(g)
  const a=g.actor,o=a.o
  o.position.set(id===0?-.62:.62,.017,0)
  sc.add(o,a.shadow)
  a.shadow.position.set(o.position.x,.018,0)
  g.look35=fit35(a,g.obj.own,id)
  if(id===2)restoreFinch38(a.skin.geometry)
  fittings38(g.look35,g.obj.own)
  g.garment=tailor(a.skin,donor19(id))
  g.smooth={}
  return g
 }
 function dispose(){
  for(const rig of actors)r.people29.release(rig)
  actors.length=0
 }
 try{create(0);create(2)}catch(err){dispose();throw err}
 function step(dt,time,id,mood='guarded',look='eli'){
  const [start,end,down,brow,smile,tight,tilt]=beats[mood]||beats.guarded
  const t=seconds36(r),len=r.voice33?.clip?.[2]||5,f=t/len
  const speaking=!!r.voice33&&f<1
  const beat=speaking?arc36(f,start,end,.126):0
  for(const rig of actors){
   const {actor:a,bones:b,look35:v,smooth:data}=rig,i=a.id
   const active=i===id,side=i===0?1:-1
   const other=id===0||id===2
   const talk=active&&speaking
   const mouth=talk?r.voice33?.mouth||silent:silent
   const damp=(k,val,h=7)=>data[k]=blend(data[k]??val,val,h,dt)
   const listen=other&&!active
   // Beat the speaking actor by a fraction of a second with a quick eye
   // movement, then bring the head round. The listener returns to Eli on
   // a question instead of mirroring the speaker indefinitely.
   const responding=listen&&f<.87
   const turn=look==='other'||(responding&&look==='eli')
   const garment=look==='coat'
   const glancing=active?beat:listen?.57*arc36(f,start+.117,end+.093,.09):0
   const angle=turn?.91:garment?.658:.143
   const toward=side*(angle-.13*glancing)
   const yaw=damp('yaw',toward*.39,3.77)
   const lower=damp('lower',(garment?.15:0)+glancing*down+(mood==='hurt'?.034:0))
   const distance=turn?.31:.62
   a.o.rotation.y=yaw
   const attention=damp('aim',toward,7.3)
   const expressive=damp('voice',mouth.open,11)
   const axis={x:a.o.position.x+distance*Math.sin(attention),y:1.58-distance*Math.tan(lower),z:distance*Math.cos(attention)}
   pose22(a,talk?'Talk':'Idle',dt,{look:axis,offset:3.4+1.21*i,speech:expressive*.28,combat:true})
   const o=a.o,skin=a.skin,m=skin.morphTargetDictionary,w=skin.morphTargetInfluences
   garm(rig,mouth,dt)
   stepCrew35(r,rig,i,talk,dt)
   const stamp=time+2.84*i,phase=stamp%(i?4.15:3.83)
   const blink=Math.max(arc36(phase,1.33,1.344,.09),
    speaking?arc36(t,len*start+(active?-.047:.18),len*start+(active?-.017:.229),.081):0)
   const tension=damp('tension',(active?.94:.55)*tight+.025*expressive)
   const move=damp('eye',side*((turn?.34:garment?.109:0)-glancing*.255),24)
   const drift=.051*Math.tanh(2.2*Math.sin(stamp*1.67)+.43*Math.cos(stamp*2.4))
   v.eye.value.set(move+drift,.029+lower*.92,blink,expressive)
   v.act36.value.set(active?1:.65,tension,mouth.close,i?0:.21)
   w[m.Blink]=blink
   w[m.Smile]=damp('smile',smile*(active?.98:.41)+.11*mouth.wide,5)
   w[m.BrowRaise]=damp('brow',brow*(active?1:.74)+.17*expressive+.075*glancing)
   w[m.JawOpen]=mouth.open*.93
   const answer=listen?.065*arc36(f,end+.103,end+.116,.079):0
   b.head.rotateZ(damp('incline',side*tilt*(active?.67+glancing:.49),5))
   b.neck.rotateX(answer-.034*expressive)
   b.chest.rotateX(damp('bend',(garment?.034:0)+(mood==='angry'?.046:-.016)*glancing,3))
   // Distinctive movement vocabulary. Nina protects her badge with her
   // palm. Ada checks the bridge of her glasses and shows the hem.
   const gesture=damp('gesture',(active?1:.35)*glancing,9)
   const right=i===2||mood==='hurt'
   const s=right?'r':'l',x=right?-1:1
   let hand=[x*.106,1.287,.244]
   if(mood==='angry')hand=[x*.236,1.319,.399]
   if(mood==='tender'||mood==='work')hand=[x*.213,1.242,.395]
   if(mood==='guarded'&&i===2)hand=[-.126,1.475,.224]
   if(mood==='hurt')hand=[-.011,1.262,.258]
   if(gesture>.008){
    const goal=o.localToWorld(new V3(...hand))
    const elbow=new V3(x*.57,-1,-.135).applyQuaternion(o.getWorldQuaternion(new T.Quaternion()))
    solve17(b['upperarm_'+s],b['lowerarm_'+s],b['hand_'+s],goal,elbow,.91*gesture)
    b['hand_'+s].rotateZ(x*gesture*.32)
    b['hand_'+s].rotateY(-x*gesture*.47)
   }
  }
 }
 function garm(rig,mouth,dt){
  rig.speech.value.set(mouth.open,mouth.close,mouth.wide,mouth.round)
  // Once the final consonant closes, restore the resting lip mesh.
  if(mouth!==silent||rig.reading)rig.garment(dt,rig.actor.o.rotation.y,0,mouth)
  rig.reading=mouth!==silent
 }
 function showAda(visible){
  if(!actors.length)return
  const {o,shadow}=actors[1].actor
  o.visible=shadow.visible=!!visible
 }
 return {step,eyes,showAda,dispose}
}

// Fitted accessories, in millimetres relative to the animated bones.
// Merge the hair, lens trim and clothing by finish to keep draw calls down.
function fittings38(v,own){
 const {id,bones:{chest,head}}=v
 const groups=new Map(),rgb=new T.Color()
 const satin=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.043}))
 const brass=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.337,metalness:.48}))
 const amber=0xc37322,cream=0xeee2c3,ink=0x1a221e,gold=0xefaf4d
 function add(p,g,color,metal=false){
  const m=metal?brass:satin
  if(!groups.has(p))groups.set(p,new Map())
  const list=groups.get(p)
  if(!list.has(m))list.set(m,[])
  list.get(m).push([g,color])
 }
 const rod=(p,pts,w,tint,metal=false,n=16)=>add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(x=>new T.Vector3(...x))),n,w,5),tint,metal)
 if(id===0){
  // Bone-white binding, worn amber transducer and enamel pin.
  for(const s of [-1,1]){
   const path=[[112*s,99,-14],[111*s,92,52],[94*s,64,119],[64*s,39,143],[0,31,156]]
   rod(chest,path,10,cream)
   rod(chest,path.map(([x,y,z])=>[x,y-11,z+3]),2,0xb29866)
  }
  add(head,new T.SphereGeometry(1,16,11).scale(11,17,17).translate(-98,58,23),amber,true)
  add(head,new T.TorusGeometry(12,1.25,6,24).rotateY(Math.PI/2).translate(-105,58,23),gold,true)
  rod(head,[[-101,60,24],[-93,85,9],[-96,61,-9],[-94,38,-8],[-88,18,-32]],1.8,ink)
  for(let k=0;k<6;k++)add(chest,new T.BoxGeometry(4,11,3).rotateZ(k*Math.PI/3).translate(-112+Math.sin(-k*Math.PI/3)*10,-16+Math.cos(k*Math.PI/3)*10,163),cream)
  add(chest,new T.CylinderGeometry(5,5,4,16).rotateX(Math.PI/2).translate(-112,-16,164),gold,true)
 }else{
  // Polished tortoiseshell. The optical centres sit slightly above the
  // midpoint of the two rims. Transparent lenses only catch a thin glint.
  const lenses=own(new T.MeshPhysicalMaterial({color:0xffda91,roughness:.18,transparent:true,opacity:.046,depthWrite:false}))
  const lensGeometry=own(new T.SphereGeometry(1,26,14))
  for(const s of [-1,1]){
   const g=new T.Mesh(lensGeometry,lenses)
   g.name='Ada / reading lens'
   g.scale.set(.026,.024,.004);g.position.set(s*.027,.072,.127)
   g.rotation.y=s*.102
   head.add(g)
   // The original acetate frame is on the portrait. A second rim on
   // top would create a double image on the far side when Ada turns.
   rod(chest,[[s*117,91,19],[s*102,66,98],[s*52,15,150],[s*9,-59,177]],7,cream)
   rod(chest,[[s*127,92,26],[s*115,65,100],[s*61,15,154],[s*4,-81,182]],8,0x6c301c)
  }
  // Short layered silver flyaways following the source bob silhouette.
  let seed=103
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<124;j++){
   const s=j%2===0?-1:1,u=rand(),y=rand()*14-8,z=rand()*9-4
   const controls=[[s*13-12,218+y,54-90*u],[s*58-5,196+y,84-u*129],
    [s*(88-u*19)-7,144+y,94-u*181],[s*(92+Math.sin(Math.PI*u)*21)-9,62+y,83-164*u],
    [s*(86+Math.sin(Math.PI*u)*17)-8,9+y,65-155*u],[s*66-6,-12+y+rand()*24,58-132*u]]
   rod(head,controls.map(([a,b,c])=>[a+rand()*4,b,c+z]),.24+.53*rand(),[0xb6aea0,0xd5d0c2,0x97948a,0xc0baad][j%4],false,19)
  }
 }
 for(const [bone,list] of groups)for(const [material,items] of list){
  const p=[],n=[],colors=[],idx=[]
  for(const [g,c] of items){
   const base=p.length/3
   p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array)
   rgb.setHex(c)
   for(let j=0;j<g.attributes.position.count;j++)colors.push(rgb.r,rgb.g,rgb.b)
   if(g.index)for(const j of g.index.array)idx.push(j+base)
   else for(let j=0;j<g.attributes.position.count;j++)idx.push(j+base)
   g.dispose()
  }
  const geo=own(new T.BufferGeometry())
  for(const [name,a] of [['position',p],['normal',n],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(a,3))
  geo.setIndex(idx)
  const mesh=new T.Mesh(geo,material)
  mesh.name=id?'Ada / records counter':'Nina / night triage'
  mesh.scale.setScalar(.001);bone.add(mesh)
 }
}

// In the three-quarter reference the near edge of the nose hides most
// of Ada’s far cheek. The transferred UVs on that cheek repeat the nostril
// over several centimetres. Re-project only that half in the neutral pose,
// using the unoccluded temple, lip corner and orbital rows. Keeping all
// samples in the *same* half of the image also avoids a seam over the
// bridge while interpolating skinned triangles. This is a private clone.
function restoreFinch38(geo){
 const attr=geo.attributes,p=attr.position,uv=attr.portraitCoords19
 // Rows in fitted Rowan bind space (mm), followed by texture coordinates
 // at the bridge and 10, 20, ... 70 mm toward the unobstructed ear.
 const grid=[
  [1540,744,345,370,398,423,447,469,486,510],
  [1570,678,330,350,382,403,428,450,479,508],
  [1597,637,324,347,374,404,429,455,480,506],
  [1618,585,323,351,374,402,427,451,478,501],
  [1633,559,308,342,373,401,427,452,478,503],
  [1644,535,307,338,377,405,428,451,475,501],
  [1657,505,316,351,377,406,430,454,479,505],
  [1674,469,332,359,384,407,432,455,483,504],
  [1693,432,340,359,386,408,431,453,475,502],
  [1714,387,335,358,383,405,431,452,474,495],
  [1750,339,341,359,381,402,425,450,472,489],
  [1820,239,346,364,385,404,426,446,463,478]
 ]
 const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
 for(let j=0;j<uv.count;j++){
  if(uv.getZ(j)<=0)continue
  const x=-1000*p.getX(j),y=1000*p.getY(j)
  if(x<=0||y<=1540||y>=1820)continue
  const row=grid.findIndex(a=>a[0]>=y),l=grid[row-1],h=grid[row]
  const t=(y-l[0])/(h[0]-l[0]),u=Math.min(7,x*.1),k=Math.min(6,Math.floor(u))
  const sample=a=>mix(a[2+k],a[3+k],u-k)
  const w=smooth(x,0,5.5)
  uv.setXY(j,mix(uv.getX(j),mix(sample(l),sample(h),t)/920,w),
             mix(uv.getY(j),1-mix(l[1],h[1],t)/1227,w))
 }
 uv.needsUpdate=true
}
