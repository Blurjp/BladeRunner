// The actors live alongside Eli in the same coordinate system as the street.
// Eye points and hand targets use the fitted head and root bind frames.
function actors40(r,sc){
 const V3=T.Vector3,pi=Math.PI,smooth=T.MathUtils.smoothstep,blend=T.MathUtils.damp
 const cast=new Map(),outside=[],leases=[]
 let done=false
 const models=[
  // id, x, z, centre of eye line in head space, habit, cue delay
  [1,-22,34.16,[-.005,.109,.128],[-.142,1.265,.219],.015],
  [14,-11,34.16,[-.004,.071,.106],[.108,1.369,.191],.072],
  [19,11,34.16,[-.004,.109,.128],[.108,1.657,.217],-.041],
  [13,11,54.16,[0,.099,.085],[-.153,1.373,.218],.117]
 ]
 const beats={
  // start, release, gaze drop, brow lift, smile, eye tension, head tilt
  guarded:[.23,.48,.088,.16,.013,.097,-.026],
  tender:[.29,.59,.056,.291,.173,.038,.064],
  angry:[.18,.51,-.019,.079,.013,.202,-.069],
  hurt:[.34,.712,.179,.324,.006,.128,.092],
  relief:[.39,.76,.058,.198,.328,.046,-.062],
  work:[.204,.643,.087,.143,.029,.051,.026]
 }
 function lease(id,key){
  const g=r.people29.rigFor(id,key)
  leases.push(g)
  sc.add(g.actor.o,g.actor.shadow)
  g.actor.o.visible=g.actor.shadow.visible=false
  g.smooth={}
  return g
 }
 function create([id,x,z,focus,habit,delay]){
  const g=lease(id,-1),{actor:a,obj:{own}}=g
  a.o.position.set(x,.021,z);a.o.rotation.y=pi
  a.shadow.position.set(x,.022,z)
  g.look35=fit35(a,own,id)
  fittings40(g.look35,own)
  g.garment=tailor(a.skin,donor19(id))
  Object.assign(g,{focus,habit,delay,x,z})
  cast.set(id,g)
 }
 function eyes(id){
  const g=cast.get(id)
  return g?.bones.head.localToWorld(new V3(...g.focus))
 }
 function dispose(){
  if(done)return
  done=true
  for(const g of leases)r.people29.release(g)
  leases.length=outside.length=0
  cast.clear()
 }
 function resident(g,dt,time,p,active,mood){
  const {actor:a,bones:b,look35:v,smooth:data,habit,x,z,delay}=g,id=a.id
  const range=Math.hypot(x-p.x,z-p.z)
  // Doors occlude the counter from the street at oblique angles. From the
  // centre alley the doorway is visible farther away, including across the road.
  const inShot=active||(p.z<z+2.06&&range<36&&Math.abs(p.x-x)<Math.max(5.5,(z-p.z)*.54))
  if(!inShot&&g.reading){g.garment(dt,a.o.rotation.y,0,silent);g.reading=false}
  a.o.visible=a.shadow.visible=inShot
  if(!inShot){g.speech.value.set(0,0,0,0);return}
  const moving=active||range<10
  if(!moving&&g.next>time)return
  g.next=time+.115
  const damp=(k,val,h=8)=>data[k]=blend(data[k]??val,val,h,dt)
  const voice=active?r.voice33:null
  const sec=voice?seconds36(r):0,len=voice?.clip?.[2]||5,f=sec/len
  const talk=!!voice&&sec<len
  const mouth=talk&&voice.mouth?voice.mouth:silent
  const [start,end,down,brow,smile,tight,tilt]=beats[active?mood:'work']||beats.guarded
  const stamp=time+id*1.73,clock=stamp%(3.68+id*.046)
  const lead=talk?arc36(f,start+delay,end+delay,.123):0
  const first=talk?arc36(f,.086,.12,.077):0
  const second=talk?arc36(f,.79,.867,.091):0
  const side=Math.sign(habit[0])
  const look=active?side*(.054+lead*.217-second*.093):
   range<4.6?clamp(Math.atan2(x-p.x,Math.max(.19,z-p.z)),-1,1):.27*Math.sin(.654*stamp)
  const aim=damp('aim',look,9)
  const dip=damp('dip',active?down*lead-.04*first+.07*second:.03+.062*Math.sin(stamp*.91))
  const expressive=damp('voice',mouth.open,14)
  const target={x:x-.81*Math.sin(aim),y:1.58-.81*Math.tan(dip),z:z-.81*Math.cos(aim)}
  a.o.rotation.y=pi+damp('body',look*.33,3.63)
  pose22(a,talk?'Talk':'Idle',dt,{look:target,offset:id*.937,speech:.19*expressive,combat:true})
  stepCrew35(r,g,id,talk,dt)
  if(talk||g.reading)g.garment(dt,a.o.rotation.y,0,mouth)
  g.reading=talk
  g.speech.value.set(mouth.open,mouth.close,mouth.wide,mouth.round)
  const blink=Math.max(arc36(clock,1.17,1.193,.09),talk?arc36(sec,len*(start+delay)-.095,len*(start+delay)-.064,.075):0)
  const drift=.056*Math.tanh(2.6*Math.sin(stamp*1.31)+.61*Math.cos(stamp*2.23))
  const tension=damp('tension',tight*(active?.97:.46)+.023*expressive)
  v.eye.value.set(damp('eye',-.85*look,24)+drift,.023+dip*.88,blink,expressive)
  v.act36.value.set(active?1:.56,tension,mouth.close,id===1?.48:id===13?.27:.07)
  const m=a.skin.morphTargetDictionary,w=a.skin.morphTargetInfluences
  w[m.Blink]=blink
  w[m.JawOpen]=mouth.open*.94
  w[m.Smile]=damp('smile',smile*(active?.76+.27*second:.17)+(id===14?.043:.001)+.091*mouth.wide,6)
  w[m.BrowRaise]=damp('brow',brow*(active?.82+.26*lead:.64)+.145*expressive+.11*first)
  b.head.rotateZ(damp('tilt',side*tilt*(active?.57+lead:.38),4))
  b.neck.rotateX(damp('beat',.067*first-.037*second-.031*expressive))
  b.chest.rotateX(damp('lean',active?.028*lead-.027*second:.016*Math.sin(stamp*.82),3.3))
  // The driver checks a buckle, the vendor touches her scarf, the surveyor
  // nudges the frame of his glasses, the inspector palms a shoulder radio.
  const idle=arc36(stamp%10.46,6.12,6.39,.63)
  const gesture=damp('gesture',talk?lead:idle*.82,8.1)
  if(gesture>.009){
   const s=side>0?'l':'r',open=mood==='relief'||mood==='tender'
   const offer=talk&&(mood==='work'||open)
   const reach=offer?[side*.212,open?1.158:1.264,.425]:habit
   const wrist=a.o.localToWorld(new V3(...reach))
   const pole=new V3(side*.69,-1,-.134).applyQuaternion(a.o.getWorldQuaternion(new T.Quaternion()))
   solve17(b['upperarm_'+s],b['lowerarm_'+s],b['hand_'+s],wrist,pole,.914*gesture)
   b['hand_'+s].rotateZ(side*gesture*(open?.41:.21))
   b['hand_'+s].rotateY(-side*gesture*.43)
  }
 }
 function pedestrian(g,dt,t,p){
  const {actor:a,bones:b,phase,lane,speed}=g
  const cycle=(t*speed+phase)%124,dir=cycle<62?1:-1
  const x=31-Math.abs(cycle-62)
  // Yield a metre on approach. Commit to one side until Eli has passed.
  const dx=Math.abs(p.x-x),dz=p.z-lane
  if(!g.yield&&dx<2.88&&Math.abs(dz)<1.12)g.yield=dz>0?-1:1
  if(dx>3.2||Math.abs(dz)>2.45)g.yield=0
  const give=(g.yield||0)*(1-smooth(dx,.84,3.14))*(1-smooth(Math.abs(dz),.57,2.45))
  const side=g.side=blend(g.side||0,1.24*give,6.97,dt)
  const z=lane+side,range=Math.hypot(x-p.x,z-p.z)
  const visible=range<49&&p.z>=9
  a.o.visible=a.shadow.visible=visible
  if(!visible)return
  a.o.position.set(x,.022,z)
  a.shadow.position.set(x,.022,z)
  const heading=dir*pi/2
  a.o.rotation.y+=turn17(heading-a.o.rotation.y)*(1-Math.exp(-dt*10))
  pose22(a,'Walk',dt,{offset:phase,virtual:{x,z},look:range<2?{x:p.x,y:1.58,z:p.z}:null})
  const pole=new V3(.61,-.79,-.11).applyQuaternion(a.o.getWorldQuaternion(new T.Quaternion()))
  const target=a.o.localToWorld(new V3(.24,1.28,.216))
  solve17(b.upperarm_l,b.lowerarm_l,b.hand_l,target,pole,.99)
  const hand=b.hand_l.getWorldPosition(new V3())
  a.o.worldToLocal(hand)
  g.canopy.position.copy(hand)
  g.canopy.rotation.z=.092*Math.sin(t*.92+phase)-.09
 }
 try{
  for(const m of models)create(m)
  for(const [id,lane,speed,phase,tint] of [[7,19.35,1.31,24,0x196c79],[20,25.45,1.06,84,0xad3c1d],[6,42.2,1.17,37,0x74304d]]){
   const g=lease(id,40+outside.length)
   Object.assign(g,{lane,speed,phase,canopy:umbrella40(g,tint)})
   g.actor.o.rotation.y=phase<62?pi/2:-pi/2
   outside.push(g)
  }
 }catch(e){dispose();throw e}
 function step(dt,time,p,active=-1,mood='guarded'){
  if(done)return
  for(const [id,g] of cast)resident(g,dt,time,p,id===active,mood)
  for(const g of outside)pedestrian(g,dt,time,p)
 }
 return {step,eyes,dispose}
}

// Two finishes per bone. All fittings are specified in millimetres.
function fittings40(look,own){
 const {id,bones:{head,chest}}=look
 const ink=0x161d22,steel=0x657072,cream=0xf4e5c9,brass=0xb98341
 const groups=new Map()
 function add(parent,geometry,c,metal=false){
  if(!groups.has(parent))groups.set(parent,[[],[]])
  groups.get(parent)[+metal].push([geometry,c])
 }
 function ribbon(c,points,radius,metal=false,p=chest){
  const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
  add(p,new T.TubeGeometry(path,Math.max(13,points.length*4),radius,7),c,metal)
 }
 function plate(c,x,y,z,w,h,d,rz=0,metal=false){
  add(chest,new RoundedBoxGeometry(w,h,d,1,Math.min(.24*Math.min(w,h,d),3))
    .rotateZ(rz).translate(x,y,z),c,metal)
 }
 if(id===1){
  // Replace the block harness with a driver's quick release webbing and
  // stitched emergency bars following the chest under tension.
  for(const m of chest.children)if(m.isMesh&&(m.scale.y>.35||Math.abs(m.position.x)>.201))m.visible=false
  for(const side of [-1,1]){
   const path=[[side*159,61,-93],[side*165,99,8],[side*156,70,103],[side*141,27,154],[side*110,-139,179],[side*103,-278,148]]
   for(let i=-2;i<=2;i++)ribbon(i===0?0xc4c2bc:i%2===0?ink:steel,path.map(([x,y,z])=>[x+9*i,y,z]),6.2)
   plate(ink,side*115,-105,182,59,52,18,-side*.19)
   plate(steel,side*115,-105,192,51,47,9,-side*.19,true)
   for(const j of [-1,1])plate(ink,side*115-j*3,-105-j*12,197,37,7,3,-side*.19)
   for(const j of [-1,1])plate(cream,side*201,47+j*9,97,47,8,6,-side*.22)
  }
  plate(0xad3219,-68,-39,187,39,42,8,-.13)
  for(const a of [0,Math.PI/2])plate(cream,-68,-39,192,9,28,4,a-.13)
 }else if(id===14){
  // Warm wool gathered into a double loop, with slipped stitches along its hem.
  for(let row=0;row<5;row++){
   const yarn=[0x57191b,0x741c23,0x932226,0xab2724,0x811d21][row]
   const pts=[]
   for(let i=0;i<=24;i++){
    const phi=i*Math.PI/12,x=Math.sin(phi),z=Math.cos(phi)
    pts.push([x*(145-7*row),74+row*13+11*x-42*z+14*z*x,z*(154-9*row)+13])
   }
   ribbon(yarn,pts,14)
   ribbon(0xbb3831,pts.map(([x,y,z])=>[x*1.095,y+2,z*1.083]),1.3)
  }
  for(let i=0;i<9;i++){
   const x=7*i
   ribbon(i%2?0x7a1920:0x922022,[[-53-x,51,162],[-74-x,4,174],[-65-x,-49,178],[-81-x,-97,168]],5)
   ribbon(0xc84f39,[[-81-x,-97,168],[-76-x,-116+i%3*4,166],[-80-x,-127+i%4*6,159]],1.5)
  }
  add(head,new T.TorusGeometry(6.4,1.16,6,24).translate(86,32,24),brass,true)
 }else if(id===19){
  // The portrait was lit from the side and fitted bilaterally. Gaze must
  // still travel in the same screen direction on both sides of the nose.
  const m=look.actor.skin.material,prior=m.onBeforeCompile,k=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>k+'-Mercer40'
  m.onBeforeCompile=function(sh,ren){
   prior.call(this,sh,ren)
   sh.fragmentShader=sh.fragmentShader.replace('vec2 iris36=delta36/e35.z-eyes35.xy;',
    'vec2 iris36=delta36/e35.z-eyes35.xy*vec2(rest13.x<-.004?-1.:1.,1.);')
  }
  // Keep the thin wire frame in the portrait. Add temple arms and polished
  // rims at the actual bridge rather than doubling the stock goggles.
  for(const part of head.children)if(part.isMesh&&!part.name.startsWith('Groom /'))part.visible=false
  for(const side of [-1,1]){
   ribbon(steel,[[side*72,118,130],[side*89,113,84],[side*92,99,8],[side*86,78,-9]],1.8,true,head)
   ribbon(ink,[[side*131,104,-9],[side*132,96,58],[side*98,53,133],[side*56,-24,169]],10)
   ribbon(0xf0bf72,[[side*144,104,-9],[side*145,96,58],[side*111,53,133],[side*69,-24,169]],2.3)
  }
  plate(ink,-123,-78,164,53,117,28,.18)
  plate(steel,-130,-39,179,45,44,14,.18,true)
  add(chest,new T.CylinderGeometry(16,16,17,24).rotateX(Math.PI/2).translate(-130,-39,189),cream,true)
  for(let j=0;j<5;j++)plate(steel,-124+j*2,-79-j*9,179,42,2,4,.18)
 }else{
  // Desmond's cobalt service piping, years of service and a coiled lead.
  for(const side of [-1,1]){
   for(let j=0;j<3;j++)ribbon(j===1?0x86aecc:0x1b5197,[[side*(114+j*5),104,-20],[side*(117+j*5),85,83],[side*(102+j*5),24,135],[side*(48+j*5),-96,154]],3)
   plate(ink,side*163,78,46,82,17,122,-side*.13)
   for(let n=0;n<3;n++)plate(brass,side*(168+n*10),78-n*2,109,4,18,4,-side*.12,true)
  }
  plate(ink,-146,18,163,85,126,49,.06)
  plate(0x244075,-149,52,197,68,17,5,.06)
  for(let j=0;j<6;j++)plate(steel,-145,28-j*8,190,54,2,4,.06)
  const cable=[]
  for(let j=0;j<46;j++)cable.push([-144+4*Math.sin(j*2),-41-j*2.9,169+5*Math.cos(j*2)])
  ribbon(ink,cable,2.4)
  ribbon(ink,[[-153,66,117],[-127,129,86],[-85,163,38],[-95,213,17]],2.4)
 }
 const rgb=new T.Color()
 for(const [parent,sets] of groups)for(const [metal,items] of sets.entries()){
  if(!items.length)continue
  const p=[],n=[],colors=[],indices=[]
  for(const [geometry,c] of items){
   const base=p.length/3,N=geometry.attributes.position.count
   p.push(...geometry.attributes.position.array)
   n.push(...geometry.attributes.normal.array)
   rgb.setHex(c)
   for(let j=0;j<N;j++)colors.push(rgb.r,rgb.g,rgb.b)
   if(geometry.index)for(const i of geometry.index.array)indices.push(i+base)
   else for(let j=0;j<N;j++)indices.push(base+j)
   geometry.dispose()
  }
  const fit=own(new T.BufferGeometry())
  for(const [k,v] of [['position',p],['normal',n],['color',colors]])fit.setAttribute(k,new T.Float32BufferAttribute(v,3))
  fit.setIndex(indices)
  const material=own(new T.MeshStandardMaterial({vertexColors:true,roughness:metal?.34:.74,metalness:metal?.57:.05}))
  const o=new T.Mesh(fit,material)
  o.name=residents18[id].name+' / '+(metal?'hardware':'workwear')
  o.scale.setScalar(.001);parent.add(o)
 }
}

function umbrella40(g,tint){
 const own=g.obj.own,shaft=new T.Group()
 g.actor.o.add(shaft);shaft.name='Lantern Court / rain'
 const grip=own(new T.MeshStandardMaterial({color:0x291f19,metalness:.46,roughness:.39}))
 const stem=new T.Mesh(own(new T.CylinderGeometry(.008,.009,1.02,9)),grip)
 stem.position.y=.384;shaft.add(stem)
 const pos=[],idx=[],colors=[],c=new T.Color(tint)
 for(let i=0;i<=48;i++){
  const a=i*Math.PI/24,crown=Math.sin(a*6)**2
  for(let j=0;j<6;j++){
   const r=j/5,R=r*.643*(1-crown*.032)
   pos.push(R*Math.cos(a),.862-r*r*.219-.029*r*crown,R*Math.sin(a))
   const k=1-crown*.118
   if(j===5)colors.push(.49,.316,.119)
   else colors.push(c.r*k,c.g*k,c.b*k)
   if(i&&j){
    const n=i*6+j
    idx.push(n-7,n-6,n,n,n-1,n-7)
   }
  }
 }
 const canopy=own(new T.BufferGeometry())
 canopy.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 canopy.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 canopy.setIndex(idx);canopy.computeVertexNormals()
 const cloth=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.17,side:T.DoubleSide}))
 shaft.add(new T.Mesh(canopy,cloth))
 return shaft
}
