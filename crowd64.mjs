import * as T from 'three'

// Commuters at Last Lock. Local +X faces forward. All distances in metres.
// Bodies and clothing share small templates, with separate transforms for
// joints, props, hair and rain gear. No skeleton or canvas per commuter.
const {PI,sin,cos,abs,min,max,hypot,atan2,sqrt}=Math
const turn=PI*2,half=PI/2,ground=.155
const limit=(x,a,b)=>min(b,max(a,x)),mod=(x,n)=>x-n*Math.floor(x/n)
function smooth(a,b,x){
 const u=limit((x-a)/(b-a),0,1)
 return u*u*(3-2*u)
}
const white=0xffffff,night=0x101720,iron=0x27333b,silver=0xb9cac4,gold=0xe8ac54
const coatColors=[0x973c36,0x416880,0xc48832,0x374449,0x8b5645,0x2e7774,0x382f4b,0x59674c,0xb9b399,0x264052,0x3f3637]
const scarfColors=[0xf5b14b,0xdc5248,0x39bead,0xe4dcba,0x608ebe,0xb13751,0x9a875a]
const hairColors=[0x201720,0x2e2322,0x251b17,0x11191b,0x574032,0xa49683,0x733f29,0x271c19]
const skinColors=[0x8e5439,0xbd835b,0xe0b98f,0xf4caa4,0x995637,0x603a2c,0xd49869,0xf0b48c]
const shades=[0x38afbd,0xe66235,0x4366a3,0xb72d44,0x2b445c,0xe7ad2c]
const legColors=[0x353746,0x364655,0x272533,0x4f433a,0x192831]
const ramps=[-1,1]
const cylinder=new T.Vector3(0,1,0)
// Elliptical cross sections [height, forward radius, lateral radius, x, z].
// Weld each ring so shoulders and cheeks take the street lights smoothly.
function template(draw){
 const points=[],colors=[],indices=[],color=new T.Color()
 const put=(x,y,z,c)=>{
  color.set(c)
  points.push(x,y,z);colors.push(color.r,color.g,color.b)
 }
 function rings(c,n,...rows){
  const base=points.length/3
  for(const [y,w,d,x=0,z=0] of rows){
   for(let i=0;i<n;i++){
    const a=i*turn/n;put(x+w*cos(a),y,z+d*sin(a),c)
   }
  }
  for(let row=1;row<rows.length;row++)for(let i=0;i<n;i++){
   const a=base+n*(row-1)+i,b=base+n*(row-1)+(i+1)%n
   indices.push(a,a+n,b,b,a+n,b+n)
  }
  const end=base+n*(rows.length-1)
  for(let i=1;i<n-1;i++){
   if(!rows[0].open)indices.push(base,base+i,base+i+1)
   indices.push(end,end+i+1,end+i)
  }
 }
 function cube(c,x,y,z,w,h,d){
  const a=points.length/3
  for(const b of ramps)for(const k of ramps)for(const j of ramps)put(x+w*.5*j,y+h*.5*k,z+d*.5*b,c)
  for(const i of [0,2,1,1,2,3,4,5,6,6,5,7,0,4,2,2,4,6,1,3,5,5,3,7,0,1,4,4,1,5,2,6,3,3,6,7])indices.push(a+i)
 }
 function line(c,x,y,z,X,Y,Z,r){
  const a=points.length/3,dir=new T.Vector3(X-x,Y-y,Z-z).normalize()
  const q=new T.Quaternion().setFromUnitVectors(cylinder,dir)
  for(let k=0;k<2;k++)for(let j=0;j<5;j++){
   const v=new T.Vector3(r*cos(j*turn/5),0,r*sin(j*turn/5)).applyQuaternion(q)
   put((k?X:x)+v.x,(k?Y:y)+v.y,(k?Z:z)+v.z,c)
  }
  for(let j=0;j<5;j++){
   const u=a+j,v=a+(j+1)%5
   indices.push(u,u+5,v,v,u+5,v+5)
  }
 }
 draw(rings,cube,line)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

export function makeCrowd64(){
 const root=new T.Group(),parts=[]
 root.name='Last Lock / foot traffic'
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.055})
 const slick=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.21,side:T.DoubleSide})
 const lamp=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const shadow=new T.MeshBasicMaterial({color:0x091526,transparent:true,vertexColors:true,opacity:.7,depthWrite:false})
 function build(name,draw,material=cloth,n=32){
  const batch=new T.InstancedMesh(template(draw),material,n)
  batch.name=name;batch.frustumCulled=false
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.castShadow=material!==shadow&&material!==lamp
  batch.receiveShadow=material!==shadow
  batch.count=0;parts.push(batch);root.add(batch)
  return batch
 }
 const jackets=[false,true].map(long=>build(long?'Storm coats':'Deck jackets',(r,b,l)=>{
  const edge=long?-.135:-.042,flare=long?.213:.177
  r(white,12,[edge,flare,long?.243:.214,.006],[.067,.169,.209],[.186,.137,.178,.008],[.343,.154,.203,.012],[.468,.135,.223,.008],[.507,.102,.16],[.525,.079,.09])
  r(0xb9bfc5,12,[edge-.006,flare,.226,.006],[edge+.023,flare,.226,.006])
  r(0xb8bec0,12,[.109,.155,.197],[.147,.151,.19])
  r(white,10,[.478,.114,.131],[.577,.127,.132,-.016],[.594,.114,.126,-.022])
  l(iron,flare+.006,edge+.019,0,.154,.184,0,.005)
  l(iron,.154,.184,0,.15,.428,0,.005)
  for(const s of ramps){
   l(0xc8d1cb,.146,.293,s*.036,.103,.468,s*.137,.019)
   b(0xa5aeb0,.114,.079,s*.138,.039,.111,.103)
   b(0xd6d9d1,.124,.123,s*.138,.042,.029,.114)
   b(iron,.107,.389,s*.132,.034,.079,.068)
   b(0xf2ecdf,.129,.405,s*.134,.016,.012,.063)
  }
  for(let i=0;i<5;i++)b(silver,.161,.209+.046*i,.021,.019,.012,.013)
  l(0xadb6bd,-.141,.393,-.151,-.141,.393,.151,.009)
 }))
 const scarf=build('Wool scarves',(r,b,l)=>{
  r(white,10,[.474,.124,.119,.018],[.497,.143,.123,.018],[.542,.139,.131,.018],[.558,.115,.104,.013])
  l(white,.155,.496,-.031,.16,.343,.021,.029)
  l(0xb5bebc,.164,.478,.043,.169,.397,.017,.025)
 })
 const face=build('Commuters',(r,b,l)=>{
  r(white,9,[-.121,.058,.061,-.006],[.008,.063,.059,-.005])
  r(white,12,[-.021,.045,.039,.052],[.007,.077,.066,.023],[.074,.099,.081,.006],[.146,.096,.081],[.192,.07,.068],[.205,.036,.032])
  for(const s of ramps){
   r(0xe8ccbe,6,[.05,.01,.008,0,s*.081],[.074,.019,.012,0,s*.081],[.098,.015,.007,0,s*.081])
   b(0x21191c,.095,.095,s*.035,.008,.009,.021)
   l(0x38292d,.099,.111,.021*s,.087,.109,.056*s,.005)
   l(0xe2cfb7,.082,.079,s*.047,.049,.071,s*.064,.004)
  }
  r(0xf1d6d0,6,[.054,.01,.016,.105],[.062,.017,.014,.104],[.102,.009,.007,.098])
  b(0x9a635e,.102,.028,0,.006,.006,.038)
 })
 const haircuts=[0,1,2,3].map(k=>build(['Buns','Cropped hair','Curls','Wet fringes'][k],(r,b,l)=>{
  const broad=k===2?1.19:1
  r(white,10,[.038,.061,.08,-.05],[.121,.105*broad,.096*broad,-.013],[.169,.108*broad,.093*broad,-.005],[.214,.081*broad,.075*broad,-.003],[k===2?.247:.233,.031,.033])
  if(k===0)r(white,8,[.132,.044,.032,-.108],[.198,.069,.068,-.114],[.237,.052,.051,-.119],[.249,.02,.021,-.121])
  if(k===2)for(let j=0;j<8;j++){
   const x=.089*cos(j*turn/8),z=.083*sin(j*turn/8)
   r(white,5,[.111,.017,.019,x,z],[.177,.049,.052,x,z],[.226,.03,.031,x,z])
  }
  if(k===3){
   r(white,8,[-.094,.038,.054,-.111],[.023,.067,.088,-.073],[.128,.075,.086,-.034])
   for(let j=0;j<4;j++)l(white,.076,.179,j*.029-.054,.093,.132-.012*j,j*.03-.033,.013)
  }
 }))
 const glasses=build('Blue lenses',(r,b,l)=>{
  b(iron,.102,.096,0,.007,.006,.029)
  for(const s of ramps){
   b(0x254650,.094,.093,s*.039,.016,.03,.057)
   b(0x8db5b5,.102,.101,s*.039,.003,.006,.048)
   l(iron,.094,.101,s*.069,-.007,.102,s*.088,.004)
  }
 },slick)
 // Limb transforms run from the lower joint (0) to the upper joint (1).
 function limb(name,top,bottom,band,mat=cloth){
  return build(name,(r)=>{
   r(white,8,[-.071,bottom*.84,bottom*.89],[.085,bottom,bottom],[.64,top,top],[.956,top*.97,top*.98],[1.078,top*.65,top*.71])
   if(band)r(0x939e9e,8,[.046,bottom*1.04,bottom*1.04],[.16,bottom*1.06,bottom*1.06])
  },mat,64)
 }
 const thigh=limb('Trousers',.106,.071,false),shin=limb('Lower legs',.074,.051,true)
 const upper=limb('Shoulders',.075,.059,false),lower=limb('Cuffs',.061,.044,true)
 const hand=build('Hands',r=>{
  r(white,7,[-.074,.024,.015],[.001,.038,.031],[.039,.031,.027])
  r(0xe4d3c8,6,[-.035,.014,.014,.034],[.019,.015,.016,.028])
 },cloth,64)
 const boot=build('Work boots',(r,b,l)=>{
  r(0x363135,8,[-.084,.146,.063,.062],[-.057,.146,.062,.062])
  r(white,8,[-.063,.138,.059,.061],[-.032,.138,.058,.059],[.013,.079,.053],[.097,.062,.058])
  for(let j=0;j<3;j++)l(0xb5bdbd,.068+.017*j,.023-.013*j,-.034,.068+.017*j,.023-.013*j,.034,.004)
 },cloth,64)
 const bag=build('Dispatch cases',(r,b,l)=>{
  b(white,0,-.219,0,.362,.273,.152)
  for(const s of ramps){
   b(0xb9afb0,0,-.176,s*.081,.369,.119,.018)
   for(const k of ramps)b(iron,s*.131,-.227,k*.09,.033,.261,.018)
   for(const k of ramps)b(silver,s*.129,-.218,k*.102,.033,.036,.012)
   l(iron,s*.067,-.115,0,s*.048,-.017,0,.013)
  }
  l(iron,-.058,-.014,0,.058,-.014,0,.014)
 })
 const coffee=build('Takeaway cups',r=>{
  r(0xf8e0ad,8,[-.047,.032,.032],[.09,.046,.046])
  r(0xa05131,8,[.013,.041,.041],[.064,.046,.046])
  r(iron,8,[.083,.049,.049],[.096,.049,.049],[.107,.044,.044])
 })
 const canopy=build('Rain canopies',(r,b,l)=>{
  // A dark underside, shallow crown and twelve steel ribs.
  r(white,12,Object.assign([.765,.487,.487],{open:true}),[.873,.411,.411],[.932,.235,.235],[.966,.059,.059])
  for(let j=0;j<12;j++){
   const x=cos(j*turn/12),z=sin(j*turn/12)
   l(0xc3c8bc,0,.968,0,.414*x,.876,.414*z,.005)
   l(0xb9ced6,.414*x,.876,.414*z,.491*x,.761,.491*z,.006)
   l(0x415566,0,.666,0,x*.328,.887,z*.328,.005)
  }
 },slick)
 const handle=build('Umbrella stems',(r,b,l)=>{
  l(silver,0,-.069,0,0,.984,0,.009)
  l(iron,0,-.078,0,0,.071,0,.017)
  r(iron,6,[.954,.036,.036],[.99,.021,.021])
 },slick)
 const rim=build('Rain piping',(r,b,l)=>{
  for(let j=0;j<12;j++){
   const a=j*turn/12,d=(j+1)*turn/12
   l(white,.49*cos(a),.766,.49*sin(a),.49*cos(d),.766,.49*sin(d),.008)
  }
 },lamp)
 const tag=build('Transit passes',(r,b)=>b(white,.142,.398,-.113,.009,.021,.046),lamp)
 const contact=build('Contact shadows',r=>r(white,12,Object.assign([0,.544,.326],{open:true}),[.001,.242,.151],[.002,.024,.015]),shadow)
 const feather=[]
 for(const alpha of [0,.62,.85])for(let i=0;i<12;i++)feather.push(1,1,1,alpha)
 contact.geometry.setAttribute('color',new T.Float32BufferAttribute(feather,4))
 const slate=build('Handsets',(r,b)=>{
  b(night,0,0,0,.02,.138,.076)
  b(0x4a999f,-.012,.007,0,.006,.112,.067)
  for(let j=0;j<4;j++)b(0x9ae6d9,-.016,.036-j*.018,0,.002,.005,.044)
 },lamp)
 const ruck=build('Porter packs',(r,b,l)=>{
  r(white,8,[.016,.078,.155,-.188],[.051,.11,.171,-.199],[.361,.127,.169,-.186],[.428,.082,.134,-.171])
  b(0x7d898b,-.311,.173,0,.071,.165,.237)
  b(iron,-.313,.241,0,.078,.036,.24)
  for(const s of ramps){
   b(iron,-.292,.217,.109*s,.016,.315,.037)
   b(gold,-.352,.214,.103*s,.015,.026,.037)
   l(iron,-.17,.39,.146*s,.01,.506,.177*s,.024)
   l(iron,.01,.506,.177*s,.129,.362,.15*s,.024)
   l(iron,.129,.362,.15*s,.08,.199,.171*s,.024)
  }
 })
 const hood=build('Storm hoods',(r,b,l)=>{
  r(white,12,[-.11,.091,.091,-.093],[-.037,.126,.111,-.074],[.133,.132,.122,-.046],[.21,.145,.116,-.019],[.254,.109,.097,-.013],[.273,.04,.036])
  for(const k of ramps){
   l(0xa3b4b6,.06,-.044,.097*k,.087,.153,.096*k,.011)
   l(0xa3b4b6,.087,.153,.096*k,.108,.207,.049*k,.011)
  }
 })
 const hiVis=build('Work reflectors',(r,b,l)=>{
  r(white,12,[.157,.159,.194],[.179,.153,.194])
  for(const sign of ramps){
   l(white,.153,.188,sign*.048,.137,.365,sign*.083,.012)
   l(white,-.148,.189,sign*.061,-.146,.378,sign*.088,.012)
  }
 },lamp)
 const commuters=[]
 function actor(side,kind,offset,friend=0){
  const i=commuters.length
  commuters.push({side,kind,offset,friend,i,phase:(i*4.279)%turn,
   height:.90+mod(i*23,17)*.011,width:.879+mod(i*7,15)*.022,
   coat:coatColors[(i*5+3)%coatColors.length],pants:legColors[(i*3)%5],
   skin:skinColors[i%8],hair:hairColors[(i*5+(i>>2))%8],scarf:scarfColors[i%7],
   cut:(i+(i>>3))%4,bag:kind===0&&i%3===0,
   rain:kind===0&&i%3!==1,umbrella:shades[(i*5+(i>>1))%6]})
 }
 for(const side of ramps){
  // A continuous loop turns back on itself at each end of the block.
  for(const offset of [4,48,74,86,95,115,143,183,233,261,280,318])
   actor(side,0,offset+(side===1?8:0))
  for(const x of [-19.64,7.87])actor(side,1,x*side)
  for(const f of ramps)actor(side,2,side*13.47+f*.575,f)
 }
 const temp=new T.Object3D(),basis=new T.Matrix4(),ink=new T.Color()
 function place(mesh,c,x,y,z,w=1,h=1,d=1,roll=0,yaw=0,pitch=0){
  temp.position.set(x,y,z);temp.rotation.set(pitch,yaw,roll,'YXZ');temp.scale.set(w,h,d)
  temp.updateMatrix();temp.matrix.premultiply(basis)
  const idx=mesh.count++
  mesh.setMatrixAt(idx,temp.matrix);mesh.setColorAt(idx,ink.set(c))
 }
 const dir=new T.Vector3()
 function link(mesh,c,x,y,z,X,Y,Z,w=1){
  dir.set(X-x,Y-y,Z-z)
  const len=dir.length()
  temp.position.set(x,y,z);temp.quaternion.setFromUnitVectors(cylinder,dir.normalize());temp.scale.set(w,len,w)
  temp.updateMatrix();temp.matrix.premultiply(basis)
  const idx=mesh.count++
  mesh.setMatrixAt(idx,temp.matrix);mesh.setColorAt(idx,ink.set(c))
 }
 const radius=.375,end=89.59,straight=2*end,bend=PI*radius,halfLoop=straight+bend
 function walk(person,t){
  // Distance stays continuous through a brief stop, including at a U-turn.
  const clock=t+person.i*3.93,period=31.5,u=mod(clock,period)
  const speed=1.29,stop=2.8
  let d=0,motion=0
  if(u>stop&&u<stop+1){motion=u-stop;d=.5*motion**2}
  else if(u>=stop+1&&u<=period-1){motion=1;d=u-stop-.5}
  else if(u>period-1){motion=period-u;d=period-stop-1-.5*motion**2}
  d=speed*((t-u)/period*(period-stop-1)+d)
  const path=mod(d+person.offset,2*halfLoop),forward=path<halfLoop?1:-1
  const a=path%halfLoop,phi=max(0,(a-straight)/radius)
  const rawX=a<straight?a-end:end+radius*sin(phi)
  person.x=rawX*forward
  person.z=(10.605-forward*radius*cos(phi))*person.side
  person.heading=(forward===1?0:PI)-phi*person.side
  person.motion=motion
  person.step=turn*d/(1.385*person.height)+person.phase
 }
 // Avoid another pedestrian when changing lanes for a player. A small
 // longitudinal delay keeps both streams off the street and window glass.
 function clearPlayer(p,focus){
  const dx=p.x-focus.x,dz=(p.z-focus.z)*p.side
  if(abs(dx)>=.64||abs(dz)>=.64)return
  const gap=sqrt(.64**2-dx*dx)
  if(abs(dz)>=gap)return
  const preferred=dz<0?-gap:gap
  const zz=focus.z*p.side+preferred
  p.z=p.side*(zz<10.17||zz>11.74?focus.z*p.side-preferred:zz)
 }
 function separate(focus){
  for(let j=0;j<3;j++)for(const p of commuters){
   if(abs(p.x-focus.x)>3||abs(p.z-focus.z)>2.4)continue
   for(const q of commuters){
    const dx=p.x-q.x,dz=p.z-q.z
    if(p.i>=q.i||abs(dx)>.61||abs(dz)>.61)continue
    const gap=sqrt(.61**2-dz*dz)
    if(abs(dx)>=gap)continue
    const d=(dx<0?-1:1)*.505*(gap-abs(dx))
    p.x+=d;q.x-=d
    clearPlayer(p,focus);clearPlayer(q,focus)
   }
  }
 }
 function update(t=0,sky=0,focus,speaker){
  for(const mesh of parts)mesh.count=0
  const close=focus&&Number.isFinite(focus.x)&&Number.isFinite(focus.z)&&abs(focus.z)>7
  for(const p of commuters){
   const {side,kind,friend}=p
   const talking=kind===2
   if(kind===0)walk(p,t)
   else {
    p.x=p.offset;p.z=side*(talking?11.686:11.726)
    p.heading=talking?(friend===1?PI:0)-friend*.12*side:-half*side
    p.motion=0;p.step=0
   }
   let look=0
   if(close){
    const dx=focus.x-p.x,dz=(focus.z-p.z)*side,dist=hypot(dx,dz)
    const attention=1-smooth(.8,3.1,dist)
    if(attention>0){
     look=attention*limit(atan2(-side*dz*cos(p.heading)-dx*sin(p.heading),dx*cos(p.heading)-dz*side*sin(p.heading)),-.76,.76)
     const yieldTo=(1-smooth(.6,1.74,abs(dx)))*(1-smooth(.63,1.31,abs(dz)))
     const offset=kind?-.814:p.z*side<10.58?.808:-.795
     p.z=side*limit(p.z*side+offset*yieldTo,10.17,11.74)
     clearPlayer(p,focus)
    }
   }
   p.look=look
  }
  if(close)separate(focus)
  // The two window-shoppers nearest the case step into the doorway for a conversation.
  // Each returning witness keeps their outfit, including at a second address.
  const lead=speaker?commuters[speaker.actor]:null
  if(lead){
   lead.x=speaker.x;lead.z=speaker.side*12.92
   lead.heading=half*speaker.side
   lead.motion=0;lead.step=0;lead.look=-.045
   for(const p of commuters){
    if(p===lead||p.side!==speaker.side)continue
    if(abs(p.x-lead.x)<.75&&abs(p.z)<11.95)p.x+=p.x>lead.x?.88:-.88
   }
  }
  for(const p of commuters){
   const {i,side,kind,friend,phase,height,width,pants,coat,skin,look}=p
   const shopper=kind===1&&p!==lead,talking=kind===2||p===lead
   const {motion,step}=p,breath=sin(2.17*t+phase),sway=sin(step)*motion
   const h=.949-.026*motion-.046*motion*abs(cos(step))+.003*breath
   const roll=-.016-.046*motion-.014*breath
   const hip=.018*sway,lean=.034*motion
   // Umbrellas ride in the outside hand; neighbouring streams of
   // pedestrians can pass underneath each other's canopies.
   const wet=sky===0&&p.rain,carry=wet?-side:0
   temp.position.set(p.x,ground,p.z)
   temp.rotation.set(0,p.heading,0);temp.scale.set(width,height,width)
   temp.updateMatrix();basis.copy(temp.matrix)
   place(contact,white,0,.002,0)
   const turnBody=-.094*sway
   const bob=sin(1.54*t+phase)
   const gesture=talking?smooth(-.27,.57,sin(2.23*t+(friend||0)*half+side))*smooth(-.54,.17,sin(3.04*t+phase)):0
   place(jackets[i%3===2?1:0],coat,0,h,hip,1,1,1,roll,turnBody)
   place(scarf,p.scarf,0,h,hip,1,1,1,roll,turnBody)
   place(tag,p.scarf,0,h,hip,1,1,1,roll,turnBody)
   if(i%5===1)place(ruck,i%2?0x9a663a:0x63878a,0,h,hip,1,1,1,roll,turnBody)
   if(i%5===2)place(hiVis,i%2?0xf7be66:0x56bfc9,0,h,hip,1,1,1,roll,turnBody)
   const gaze=limit(look+.112*bob+.15*(1-motion)*sin(.82*t+phase),-.91,.91)
   const nod=-.031+.02*breath+.023*sway-(shopper?.108:0)+gesture*.086
   place(face,skin,.03+lean,h+.618,hip,1,1,1,nod,gaze)
   place(haircuts[p.cut],p.hair,.03+lean,h+.618,hip,1,1,1,nod,gaze)
   if(i%4===2)place(glasses,white,.03+lean,h+.618,hip,1,1,1,nod,gaze)
   if(sky===0&&!wet&&!kind)place(hood,coat,.03+lean,h+.618,hip,1,1,1,nod,gaze)
   for(const s of ramps){
    const fraction=mod(step/turn+(s===1?.5:0),1),swing=max(0,(fraction-.55)/.45)
    const arc=sin(PI*swing),hipZ=hip+.096*s
    const reach=.381*height/width
    let fx=fraction<.55?1-2*fraction/.55:2*swing*swing*(3-2*swing)-1
    fx=fx*reach*motion+.058*s*(1-motion)
    const fy=.084+.119*arc*motion,fz=.118*s
    // Two-link sagittal plane IK keeps a planted boot fixed while its
    // opposite leg swings. The knee always folds towards +X.
    const dy=h-fy,len=hypot(fx,dy),out=sqrt(max(.00036,.439**2-len*len*.25))
    const kx=fx*.5+out*dy/len,ky=(fy+h)*.5+out*fx/len,kz=(hipZ+fz)*.5
    link(thigh,pants,kx,ky,kz,0,h,hipZ)
    link(shin,pants,fx,fy,fz,kx,ky,kz)
    place(boot,i%3===0?0x694934:iron,fx,fy,fz,1,1,1,-.24*arc*motion*cos(PI*swing),-.05*s)
    const x0=lean+s*turnBody*.217,y0=h+.438,z0=hip+s*.216
    const hasBag=s===side&&p.bag,hasCup=(kind===2||p===lead&&speaker.cup)&&s===-1
    const holds=s===carry,phone=shopper&&s===1
    const wave=gesture*(s===1?1:0)
    const drift=fx*(hasBag?-.16:-.54)
    let x=drift+.039+.017*bob,y=y0-.523+.15*abs(drift),z=.267*s
    if(holds){x=.242+.012*breath;y=y0-.128+.007*bob;z=.237*s}
    else if(hasCup||phone){x=.311;y=y0-.156+.041*bob;z=.178*s}
    else if(wave>0){x+=.304*wave;y+=.469*wave;z+=.081*wave}
    const dx=x-x0,dh=y0-y,ll=hypot(dx,dh),bend=sqrt(max(.0004,.279**2-.25*ll*ll))
    const ex=(x+x0)*.5-bend*dh/ll,ey=(y+y0)*.5-bend*dx/ll,ez=s*.269
    link(upper,coat,ex,ey,ez,x0,y0,z0)
    link(lower,coat,x,y,z,ex,ey,ez)
    place(hand,skin,x,y-.023,z,1,1,1,holds?.77:drift)
    if(hasBag)place(bag,i%2?0xbf6d35:0x58808a,x,y-.035,z+s*.066,1,1,1,.058*sway)
    if(phone)place(slate,white,x-.016,y+.034,z,1,1,1,-.53)
    if(hasCup)place(coffee,white,x+.041,y-.015,z)
    if(holds){
     const tip=.214+.023*breath
     place(canopy,p.umbrella,x,y-.04,z,1,.935,1,tip,-.042*s,-.148*s)
     place(handle,white,x,y-.04,z,1,.935,1,tip,-.042*s,-.148*s)
     place(rim,p.umbrella,x,y-.04,z,1,.935,1,tip,-.042*s,-.148*s)
    }
   }
  }
  for(const mesh of parts){
   mesh.visible=mesh.count>0
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 function dispose(){
  root.removeFromParent()
  for(const mesh of parts){mesh.geometry.dispose();mesh.dispose()}
  for(const material of [cloth,slick,lamp,shadow])material.dispose()
  root.clear()
 }
 update()
 return {root,update,dispose}
}
