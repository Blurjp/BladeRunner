// Eli / West Pier. Local +Z forward. pace is signed metres per second.
// Each rigid part is a single indexed, vertex-coloured mesh. No DOM dependency.
export function makeEli51(T){
 const root=new T.Group(), pieces=[], V=(...a)=>new T.Vector3(...a), up=V(0,1,0)
 root.name='Eli / daybreak'
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.11,side:T.DoubleSide})
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:0,side:T.DoubleSide})
 const wool=0x30353c,coal=0x1b2027,collar=0x424950,edge=0x69727a,tape=0x95b6b0,tar=0x10141a,zip=0xb18b5c,wax=0x222831,hide=0x312f2e,sole=0x171b1f
 const tan=0xb57a58,shade=0x87563f,brow=0x271d1a,hair=0x17191e,black=0x151317
 const sphere=new T.SphereGeometry(1,10,7),tube=new T.CylinderGeometry(1,1,1,7),cube=new T.BoxGeometry()
 function group(name,parent=root,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;parent.add(g);g.position.set(x,y,z)
  g.buf={p:[],c:[],n:[],i:[]};pieces.push(g);return g
 }
 function paint(g,c,geom,m){
  const {p,n,i,c:colors}=g.buf,o=p.length/3,rgb=new T.Color(c),v=V(),mat=new T.Matrix3().getNormalMatrix(m)
  const a=geom.attributes
  for(let j=0;j<a.position.count;j++){
   v.fromBufferAttribute(a.position,j).applyMatrix4(m);p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(a.normal,j).applyNormalMatrix(mat);n.push(v.x,v.y,v.z)
   colors.push(rgb.r,rgb.g,rgb.b)
  }
  for(const k of geom.index.array)i.push(o+k)
 }
 const q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z))
 function add(g,c,geom,x,y,z,w,h,d,r){paint(g,c,geom,new T.Matrix4().compose(V(x,y,z),r||q(),V(w,h,d)))}
 const ball=(g,c,...a)=>add(g,c,sphere,...a),box=(g,c,...a)=>add(g,c,cube,...a)
 function line(g,c,r,x,y,z,X,Y,Z){
  const b=V(X-x,Y-y,Z-z),len=b.length()
  add(g,c,tube,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,r,new T.Quaternion().setFromUnitVectors(up,b.normalize()))
 }
 // Loft offset oval sections. Cross sections can carry a signed dart or seam.
 function loft(g,c,rows,N=18,modify){
  const p=[],idx=[]
  rows.forEach(([y,rx,rz,z=0,x=0],j)=>{
   for(let i=0;i<N;i++){
    const a=i*Math.PI*2/N,u=Math.sin(a),v=Math.cos(a),P=V(x+u*rx,y,z+v*rz)
    if(modify)modify(P,u,v,a,j)
    p.push(P.x,P.y,P.z)
    const k=i+j*N,l=j*N+(i+1)%N
    if(j)idx.push(k-N,l-N,k,k,l-N,l)
    if(i>0&&i<N-1){
     if(j===0)idx.push(0,i+1,i)
     if(j===rows.length-1)idx.push(j*N,k,k+1)
    }
   }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals()
  paint(g,c,geo,new T.Matrix4());geo.dispose()
 }
 const trunk=group('Oilskin / storm flap')
 loft(trunk,wool,[[-.126,.18,.131,-.011],[.008,.184,.134],[.106,.16,.124],[.222,.173,.131],[.378,.209,.139,.009],[.465,.219,.124],[.514,.191,.104],[.56,.092,.089]])
 loft(trunk,collar,[[.326,.209,.148,.005],[.451,.226,.136],[.493,.212,.117],[.551,.11,.098]],26,(p,u,v,a,j)=>{if(!j)p.y+=Math.abs(u)*.04+Math.max(v,0)*.031})
 loft(trunk,coal,[[.051,.18,.134],[.058,.181,.137],[.11,.17,.13],[.116,.168,.128]])
 loft(trunk,wax,[[.47,.137,.125],[.511,.128,.119],[.6,.119,.116,-.002],[.635,.128,.121]],28,(p,u,v)=>{p.y-=Math.max(v,0)**2*.084;p.z-=Math.max(0,p.y-.56)*.26})
 for(const s of [-1,1]){
  line(trunk,edge,.003,s*.189,.368,-.066,s*.103,.333,-.124)
  line(trunk,coal,.005,s*.146,.146,-.07,s*.101,.307,-.114)
  line(trunk,tar,.005,s*.109,.12,.102,s*.181,.315,.076)
  line(trunk,collar,.01,s*.106,.125,.103,s*.151,.204,.088)
  line(trunk,zip,.003,s*.116,.137,.112,s*.144,.189,.094)
  line(trunk,coal,.013,s*.05,.5,.115,s*.087,.355,.142)
  ball(trunk,zip,s*.174,.391,.098,.006,.006,.004)
  box(trunk,tar,s*.09,.087,-.114,.026,.077,.023,q(0,-s*.43))
 }
 box(trunk,tar,0,.076,-.134,.112,.041,.014)
 box(trunk,edge,0,.078,-.143,.042,.024,.008)
 box(trunk,tar,.008,.078,-.148,.016,.009,.006)
 box(trunk,coal,0,.395,-.139,.142,.055,.015)
 for(let i=0;i<5;i++)box(trunk,i===0?zip:tape,(i-2)*.021,.394,-.148,.012,i>2?.013:.025,.005,q(0,0,-.31))
 line(trunk,tar,.004,0,.12,-.13,0,.327,-.146)
 line(trunk,edge,.002,.005,.12,-.13,.005,.327,-.146)
 line(trunk,tar,.009,-.033,.435,.146,.021,.072,.134)
 line(trunk,zip,.003,-.033,.435,.154,.021,.072,.142)
 box(trunk,zip,-.03,.412,.158,.011,.033,.007)
 box(trunk,coal,0,.53,-.121,.058,.097,.014)
 box(trunk,zip,0,.542,-.13,.025,.012,.006)
 const head=group('Eli / eyes',trunk,0,.552,.021)
 loft(head,tan,[[-.042,.062,.058,-.01],[.074,.061,.066],[.146,.068,.069]])
 loft(head,tan,[[.066,.033,.045,.047],[.075,.049,.061,.035],[.099,.075,.073,.018],[.144,.087,.089,.005],[.164,.087,.09],[.181,.085,.091],[.201,.085,.101,-.001],[.238,.08,.091,-.004],[.264,.055,.069,-.012],[.283,.026,.047,-.014]],32,(p,u,v,a,j)=>{
  if(j===4&&v>.42)p.z-=.009*Math.sin(Math.abs(u)*Math.PI)
 })
 loft(head,shade,[[.065,.036,.044,.048],[.074,.049,.061,.036],[.093,.071,.071,.02]],22)
 loft(head,tan,[[.129,.011,.01,.093],[.135,.015,.017,.096],[.153,.01,.014,.092],[.188,.008,.01,.084]],14)
 ball(head,0x743f38,0,.111,.094,.026,.003,.004)
 ball(head,0xb26a54,0,.106,.093,.021,.004,.004)
 for(const s of [-1,1]){
  ball(head,tan,.086*s,.142,-.004,.013,.027,.018)
  ball(head,shade,.095*s,.142,-.003,.006,.019,.011)
  ball(head,shade,.035*s,.162,.077,.024,.009,.007)
  ball(head,0xc4b8a4,.035*s,.163,.0795,.018,.004,.006)
  ball(head,brow,.034*s,.163,.085,.006,.006,.003)
  ball(head,0xf6dcb2,.032*s,.165,.088,.0015,.0015,.001)
  ball(head,brow,.037*s,.179,.082,.026,.005,.006,q(0,.36*s,.09*s))
  ball(head,shade,.011*s,.136,.1,.006,.003,.007)
  ball(head,hair,.082*s,.191,.008,.009,.037,.019)
 }
 // Swept crown, tapered undercut and bone-conduction earpiece.
 loft(head,hair,[[.154,.086,.098,-.01],[.196,.092,.106,-.007],[.232,.095,.111,-.003],[.266,.081,.097,-.007],[.285,.06,.077,-.009],[.298,.026,.036,-.011]],30,(p,u,v,a,j)=>{
  p.y+=v*(j===0?.065:j===1?.03:0)
  p.x-=.016*j/5
 })
 for(let i=-5;i<=5;i++){
  const x=i*.014,a=Math.sqrt(1-i*i/31)
  ball(head,i%3?hair:0x222429,x-.013,.231+.04*a,.023,.017,.027,.084*a,q(.145,-.19,-.1))
 }
 ball(head,coal,-.097,.146,-.004,.007,.019,.012)
 ball(head,tape,-.104,.149,-.003,.002,.006,.003)
 const limbs=[]
 for(const s of [-1,1]){
  const side=s<0?'Right':'Left',part=n=>group(side+' / '+n)
  const thigh=part('thigh'),shin=part('shin'),boot=part('boot'),arm=part('sleeve'),fore=part('gauntlet'),hand=part('grip'),tail=part('vent')
  limbs.push({s,thigh,shin,boot,arm,fore,hand,tail})
  loft(thigh,wax,[[-.06,.084,.092],[.17,.093,.108],[.6,.079,.086],[.93,.065,.075],[1.076,.062,.064]])
  loft(shin,coal,[[-.089,.059,.065],[.03,.067,.073],[.27,.067,.071],[.74,.048,.054],[.88,.057,.055],[1,.054,.056]])
  loft(shin,hide,[[.67,.061,.064],[.71,.062,.063],[.93,.058,.063],[1.05,.05,.053]])
  loft(boot,sole,[[-.103,.062,.14,.054],[-.082,.064,.148,.053],[-.071,.065,.147,.055]])
  loft(boot,hide,[[-.071,.063,.146,.055],[-.041,.063,.143,.054],[.003,.06,.095,.018],[.065,.056,.064],[.108,.052,.057]])
  box(boot,coal,0,-.052,-.081,.103,.048,.025)
  for(let j=0;j<3;j++)box(boot,sole,0,.003+j*.022,.108-j*.018,.079,.012,.015,q(.68))
  loft(arm,wool,[[-.183,.034,.04],[-.116,.067,.077],[.027,.08,.094],[.35,.078,.086],[.74,.066,.074],[.9,.071,.075],[1.09,.061,.062]])
  loft(arm,coal,[[.254,.081,.092],[.342,.08,.089]])
  loft(arm,s<0?tape:edge,[[.288,.082,.093],[.311,.082,.092]])
  loft(fore,wool,[[-.1,.061,.067],[.014,.072,.072],[.29,.069,.073],[.58,.054,.059],[.79,.06,.06],[.93,.045,.047]])
  loft(fore,coal,[[.76,.063,.065],[.93,.057,.056],[.98,.044,.045]])
  loft(fore,edge,[[.81,.062,.064],[.832,.062,.064]])
  ball(hand,hide,0,0,-.016,.039,.055,.031)
  ball(hand,coal,0,.003,-.034,.035,.043,.016)
  ball(hand,hide,-s*.026,.03,.009,.016,.034,.018,q(.46))
  for(let j=0;j<4;j++){
   const y=.03-j*.02
   ball(hand,hide,s*.025,y,.008,.017,.011,.032,q(0,-s*.4))
   ball(hand,hide,s*.008,y,.029,.023,.01,.013)
  }
  // Open rear vent and wind-weighted ballistic lining.
  const rows=[[-.525,.118,.164,-.033,.116],[-.5,.118,.166,-.032,.116],[-.32,.105,.153,-.028,.108],[-.143,.102,.148,-.013,.096],[.012,.091,.138,0,.091],[.072,.085,.132,0,.085]]
  const pleat=(p,u,v,a,j)=>{
   p.x*=s
   p.z+=Math.sin(6*a)*(.006-j*.0009)
   p.y+=Math.max(v,0)**2*(.078-.015*j)
  }
  loft(tail,wool,rows,24,pleat)
  loft(tail,coal,[rows[0],rows[1]],24,(p,...rest)=>{pleat(p,...rest);p.z*=1.015;p.x*=1.006})
  line(tail,coal,.005,s*.097,.019,-.14,s*.117,-.508,-.2)
  box(tail,tar,s*.201,-.163,-.007,.022,.139,.149,q(.07,0,-.068*s))
  box(tail,collar,s*.21,-.126,-.006,.02,.045,.155,q(.07,0,-.068*s))
  box(tail,zip,s*.224,-.129,.025,.007,.012,.027)
 }
 sphere.dispose();cube.dispose();tube.dispose()
 for(const g of pieces){
  const {p,n,c,i}=g.buf,geo=new T.BufferGeometry()
  for(const [key,a] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3))
  geo.setIndex(i);delete g.buf
  const m=new T.Mesh(geo,g===head?skin:fabric)
  m.castShadow=true;m.receiveShadow=true;g.add(m)
 }
 function bone(part,A,B){
  const delta=B.clone().sub(A)
  part.position.copy(A)
  part.scale.y=delta.length()
  part.quaternion.setFromUnitVectors(up,delta.normalize())
 }
 function solve(A,B,pole,reach){
  const dir=B.clone().sub(A),d=dir.length()
  dir.normalize()
  pole.addScaledVector(dir,-dir.dot(pole)).normalize()
  return A.clone().lerp(B,.5).addScaledVector(pole,Math.sqrt(Math.max(.00005,reach*reach-.25*d*d)))
 }
 let phase=0,prev,disposed=false
 function update(t,{pace=0,pilot=false,rudder=0}={}){
  if(disposed)return
  const dt=prev==null?0:Math.max(0,Math.min(.12,t-prev));prev=t
  const v=pilot?0:Math.min(5,Math.abs(pace)),motion=Math.min(1,v/.98),run=Math.max(0,Math.min(1,(v-1.8)/2))
  phase+=(pilot?0:Math.sign(pace))*Math.PI*dt*(1.7+.4*v)
  const step=Math.sin(phase),breath=Math.sin(t*2.31),lean=pilot?.092:.037*motion+.09*run
  const hip=.927+breath*.003+motion*((.026+.041*run)*(.3-step*step)-.024)
  trunk.position.set(.023*step*motion,hip,pilot?.052:0)
  trunk.rotation.set(lean,-step*motion*.155+(pilot?rudder*.085:0),-.034*step*motion)
  head.rotation.set(-lean*.6+.018*Math.sin(t*1.06),-trunk.rotation.y*.77+Math.sin(t*.76)*.06,breath*.011)
  for(const {s,thigh,shin,boot,arm,fore,hand,tail} of limbs){
   const wave=s*step*motion,lift=Math.max(0,s*Math.cos(phase)*Math.sign(pace))*motion
   const H=V(s*.096+trunk.position.x,hip,0),A=V(s*(.12-.032*motion),.103+lift*lift*(.126+.133*run),wave*(.316+.126*run)+s*(1-motion)*(pilot?.131:.048))
   const K=solve(H,A,V(.09*s,0,1),.431)
   bone(thigh,H,K);bone(shin,K,A);boot.position.copy(A)
   boot.rotation.set(lift*lift*(.21+.45*run),s*.082,0)
   A.y+=Math.max(0,.2*Math.sin(boot.rotation.x)-.103*(1-Math.cos(boot.rotation.x))-(A.y-.103))
   boot.position.y=A.y
   tail.position.copy(trunk.position)
   tail.rotation.set(.028+.136*motion+.216*run+Math.max(0,-wave)*.31-wave*.12+.014*Math.sin(t*2+s),.064*wave,s*(.025+.072*motion))
   const S=V(s*.214,.447,0).applyQuaternion(trunk.quaternion).add(trunk.position)
   // Let the rim slip through the work gloves after a quarter turn.
   const angle=Math.max(-.81,Math.min(.81,rudder*2.717))
   const G=pilot?V(s*.265*Math.cos(angle),1.11+s*.265*Math.sin(angle),.52):V(s*.269,.792+motion*.046+run*.093+wave*wave*.105,.071-wave*(.288+.093*run))
   const E=solve(S,G,V(s*(pilot?.76:.38),pilot?-1:-run,-1),.342)
   bone(arm,S,E);bone(fore,E,G)
   hand.position.copy(G)
   hand.rotation.set(pilot?0:-.66,pilot?0:-s*1.2,pilot?angle:.09*s)
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.traverse(o=>o.geometry?.dispose())
  root.removeFromParent();fabric.dispose();skin.dispose()
 }
 update(0)
 return {root,update,dispose}
}
