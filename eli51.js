// Eli / West Pier. Local +Z forward. pace is signed metres per second.
// Indexed colour meshes with two flexible, overlapping panels. No DOM dependency.
export function makeEli51(T){
 const root=new T.Group(), pieces=[], V=(...a)=>new T.Vector3(...a), up=V(0,1,0)
 root.name='Eli / daybreak'
 const fabric=new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.07,side:T.DoubleSide})
 const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:0,side:T.DoubleSide})
 const wool=0x31414c,coal=0x17232c,collar=0x435762,edge=0x667983,tape=0x89bcb7,tar=0x10141a,zip=0xb18b5c,wax=0x1c2a34,hide=0x312f2e,sole=0x171b1f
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
 // Bias-cut panels gather towards the belt. Light catches the two
 // edges of the shoulder cape and the rolled rim of the stand collar.
 const gather=(p,u,v,a,j)=>{
  const amp=[.002,.004,.007,.012,.003,.003,.001,0][j]
  const f=amp*(Math.cos(6*a+u*2.7+j*.72)+.47*Math.sin(10*a-1.31*j))
  p.z+=f*v;p.x+=f*u
 }
 const trunk=group('Oilskin / storm flap')
 loft(trunk,wool,[[-.068,.177,.122,-.008],[.046,.176,.127],[.117,.166,.122],[.157,.178,.132],[.229,.182,.137],[.377,.213,.141,.01],[.47,.217,.127],[.532,.155,.094]],36,gather)
 const mantle=(p,u,v,a,j)=>{
  p.y+=Math.min(1,1.18-j*.23)*(.048*Math.abs(u)+.024*Math.max(v,0))
  p.z+=.006*v*Math.cos(a*8)*Math.max(0,1-j*.23)
 }
 loft(trunk,coal,[[.289,.214,.159],[.311,.218,.162],[.389,.222,.145]],36,mantle)
 loft(trunk,collar,[[.31,.219,.164],[.328,.215,.158],[.424,.226,.145],[.468,.217,.126],[.518,.127,.109]],36,mantle)
 loft(trunk,coal,[[.037,.186,.14],[.05,.187,.144],[.112,.177,.137],[.119,.174,.134]],32)
 const neck=(p,u,v)=>{p.y-=Math.max(v,0)**2*.113;p.z-=Math.max(0,p.y-.55)*.25}
 loft(trunk,wax,[[.484,.144,.129],[.523,.142,.128],[.606,.12,.113],[.678,.132,.128]],36,neck)
 loft(trunk,edge,[[.657,.131,.129],[.664,.133,.13],[.675,.133,.13]],36,neck)
 loft(trunk,coal,[[.665,.134,.131],[.684,.136,.132],[.686,.116,.112]],36,neck)
 for(let i=0;i<16;i++){
   const k=i/8-1,a=.98*k,b=.98*(k+.125)
   const rim=(angle)=>[Math.sin(angle)*.219,.31+Math.abs(Math.sin(angle))*.048,-(.165+.006*Math.cos(angle*8))*Math.cos(angle)]
   line(trunk,edge,.0024,...rim(a),...rim(b))
 }
 for(const s of [-1,1]){
  line(trunk,edge,.002,s*.188,.475,-.071,s*.125,.511,-.096)
  line(trunk,coal,.003,s*.167,.369,-.109,s*.12,.437,-.122)
  ball(trunk,zip,s*.168,.365,-.112,.005,.005,.004)
  box(trunk,tar,s*.158,.501,-.012,.062,.016,.147,q(.024,0,-s*.184))
  box(trunk,collar,s*.16,.509,-.011,.047,.009,.139,q(.024,0,-s*.184))
  box(trunk,zip,s*.157,.517,-.054,.012,.004,.014)
  line(trunk,coal,.004,s*.117,.131,-.108,s*.086,.297,-.135)
  line(trunk,collar,.002,s*.11,.132,-.107,s*.081,.297,-.139)
  line(trunk,coal,.003,s*.129,.111,-.094,s*.143,.307,-.093)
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
 box(trunk,coal,0,.404,-.149,.134,.045,.012)
 for(let i=0;i<5;i++)box(trunk,i===0?zip:tape,(i-2)*.021,.404,-.156,.012,i>2?.013:.025,.005,q(0,0,-.31))
 line(trunk,tar,.004,0,.12,-.13,0,.327,-.146)
 line(trunk,edge,.002,.005,.12,-.13,.005,.327,-.146)
 line(trunk,tar,.009,-.033,.435,.146,.021,.072,.134)
 line(trunk,zip,.003,-.033,.435,.154,.021,.072,.142)
 box(trunk,zip,-.03,.412,.158,.011,.033,.007)
 box(trunk,coal,0,.537,-.134,.049,.104,.014,q(.08))
 box(trunk,zip,0,.549,-.143,.025,.012,.006)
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
 loft(head,hair,[[.154,.086,.098,-.01],[.196,.092,.106,-.007],[.232,.095,.111,-.003],[.266,.081,.097,-.007],[.285,.06,.077,-.009],[.298,.026,.036,-.011]],48,(p,u,v,a,j)=>{
  p.z+=.0025*Math.sin(13*a+.52*j);p.x+=.0017*Math.cos(16*a+j)
  p.y+=v*(j===0?.065:j===1?.03:0)
  p.x-=.016*j/5
 })
 for(let i=-5;i<=5;i++){
  const x=i*.014,a=Math.sqrt(1-i*i/31)
  ball(head,i%3?hair:0x222429,x-.013,.231+.04*a,.023,.017,.027,.084*a,q(.145,-.19,-.1))
 }
 ball(head,coal,-.097,.146,-.004,.007,.019,.012)
 ball(head,tape,-.104,.149,-.003,.002,.006,.003)
 const folds=new Map(),cols=22
 const levels=[0,.067,.145,.196,.283,.39,.53,.675,.811,.912,.965,.977,.989,1]
 function cutVent(tail,s){
  const {p,n,c,i}=tail.buf,coords=[]
  for(let j=0;j<levels.length;j++){
   const t=levels[j],flare=t*t*(3-2*t)
   for(let k=0;k<=cols;k++){
    const u=k/cols,angle=u*(3.08-.73*flare)-.09+.181*flare**4
    const a=Math.sin(angle),b=Math.cos(angle),ridge=Math.sin(17*angle-.6*t+.37*s)+.54*Math.sin(9*angle+.31*t)
    const drape=(.004+.009*t)*ridge
    const x=s*a*(.175+.069*t+drape)
    const y=.093-.688*t+.156*t*t*Math.max(0,-b)+.022*t*t*a+.027*t*t*Math.max(0,b)**14
    const z=-b*(.135+.082*t+drape)-.051*flare+(s>0?.008:-.008)*Math.max(0,b)**14
    const tone=new T.Color(j===11?edge:j>9||k===0||k===cols?coal:k===5||k===13?0x26333c:wool)
    tone.multiplyScalar(.87+.14*ridge)
    const at=p.length/3
    p.push(x,y,z);n.push(0,0,-1);c.push(tone.r,tone.g,tone.b)
    coords.push({x,y,z,a,b,t,f:flare,at})
    if(j&&k){
     const A=at-cols-2,B=A+1,C=at-1,D=at
     if(s>0)i.push(A,B,C,C,B,D)
     else i.push(A,C,B,C,D,B)
    }
   }
  }
  folds.set(tail,coords)
 }
 // Seams bunch where the elbow bends. Use narrow slanted tucks,
 // leaving the sleeve cap smooth across the shoulder.
 const crease=(p,u,v,a,j)=>{
  if(j<4)return
  const t=.046*Math.sin(3*a+j*.62)+.026*Math.cos(a*5-j*.45)
  p.x*=1+t;p.z*=1+t
  p.y+=.046*Math.cos(a)+.018*Math.sin(3*a+.23*j)
 }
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
  loft(arm,wool,[[-.18,.024,.034],[-.131,.063,.074],[.02,.082,.094],[.35,.078,.086],[.56,.069,.076],[.63,.073,.079],[.694,.066,.072],[.751,.069,.074],[.868,.064,.068],[.937,.071,.076],[1.03,.066,.067],[1.12,.05,.052]],20,crease)
  ball(arm,wool,0,1.018,.011,.066,.178,.066)
  loft(arm,coal,[[.254,.081,.092],[.342,.08,.089]])
  loft(arm,s<0?tape:edge,[[.288,.082,.093],[.311,.082,.092]])
  loft(fore,wool,[[-.117,.041,.042],[.024,.071,.072],[.125,.073,.077],[.191,.065,.07],[.259,.07,.073],[.318,.063,.067],[.366,.067,.071],[.56,.055,.058],[.65,.062,.063],[.742,.059,.06],[.93,.047,.05]],18,crease)
  box(fore,tar,s*.056,.805,0,.015,.134,.061)
  box(fore,zip,s*.065,.812,0,.007,.038,.021)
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
  cutVent(tail,s)
  // Patch pocket and covered snap sit above the swinging skirt.
  box(trunk,coal,s*.175,-.005,.017,.029,.142,.118,q(.04,0,s*.086))
  box(trunk,collar,s*.19,.031,.014,.013,.052,.124)
  box(trunk,zip,s*.199,.02,.021,.006,.012,.021)
 }
 sphere.dispose();cube.dispose();tube.dispose()
 for(const g of pieces){
  const {p,n,c,i}=g.buf,geo=new T.BufferGeometry()
  for(const [key,a] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(a,3))
  geo.setIndex(i);delete g.buf
  const m=new T.Mesh(geo,g===head?skin:fabric)
  if(folds.has(g)){
   geo.attributes.position.setUsage(T.DynamicDrawUsage)
   geo.attributes.normal.setUsage(T.DynamicDrawUsage)
   geo.boundingSphere=new T.Sphere(V(0,-.25,0),.93)
  }
  m.castShadow=true;m.receiveShadow=true;g.add(m)
 }
 function bone(part,A,B){
  const delta=B.clone().sub(A)
  part.position.copy(A)
  part.scale.y=delta.length()
  // Build a stable frame near the downward vertical. Shortest-arc
  // rotation from +Y flips at the exact instant a foot passes the hip.
  delta.normalize()
  const right=V(0,0,1).cross(delta).normalize()
  part.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,delta,right.clone().cross(delta)))
 }
 function solve(A,B,pole,reach){
  const dir=B.clone().sub(A),d=dir.length()
  dir.normalize()
  pole.addScaledVector(dir,-dir.dot(pole)).normalize()
  return A.clone().lerp(B,.5).addScaledVector(pole,Math.sqrt(Math.max(.00005,reach*reach-.25*d*d)))
 }
 let phase=0,prev,disposed=false,speed=0
 function update(t,{pace=0,pilot=false,rudder=0}={}){
  if(disposed)return
  if(!Number.isFinite(t))t=prev??0
  if(!Number.isFinite(rudder))rudder=0
  const dt=prev==null?0:Math.max(0,Math.min(.12,t-prev));prev=t
  const target=pilot||!Number.isFinite(pace)?0:Math.max(-5,Math.min(5,pace))
  speed=pilot?0:speed+(target-speed)*(1-Math.exp(-dt*15))
  const v=Math.abs(speed),motion=Math.min(1,v/.81),run=Math.max(0,Math.min(1,(v-1.92)/1.66))
  const cadence=.78+.213*v,stance=.535-.214*run
  // Share deceleration between cadence and stride. Their product
  // continues to match ground speed through the last short step.
  const frequency=cadence*Math.sqrt(motion)
  phase=(phase+Math.sign(speed)*frequency*dt+1)%1
  const theta=phase*Math.PI*2,step=Math.cos(theta),breath=Math.sin(t*2.31)
  const lean=pilot?.092:.035*motion+.157*run
  const weight=Math.sin(theta+.09)*motion
  const hip=.944+breath*.002+motion*(-.035-.018*run-(.019+.013*run)*Math.cos(2*theta-.59))
  trunk.position.set(.028*weight,hip,pilot?.052:0)
  trunk.rotation.set(lean,.137*step*motion+(pilot?rudder*.085:0),-.032*weight)
  head.rotation.set(-lean*.72+.013*Math.sin(t*1.06),-trunk.rotation.y*.81+Math.sin(t*.76)*.046,weight*.018+breath*.008)
  for(const {s,thigh,shin,boot,arm,fore,hand,tail} of limbs){
   const wave=s*step*motion
   const cycle=(phase+(s<0?.5:0))%1
   const stride=frequency?v/frequency:0,span=Math.min(.45,.5*stride*stance)
   const swing=Math.max(0,(cycle-stance)/(1-stance))
   const lift=Math.sin(Math.PI*swing)
   const travel=cycle<=stance?span*(1-2*cycle/stance):-span*Math.cos(Math.PI*swing)-.084*motion*lift*lift
   // Roll from heel to toe around a planted sole, then lift and
   // relax the ankle as the free leg passes under the pelvis.
   const load=cycle/stance
   const pitch=motion*(swing>0?.275-.415*swing+(.38+.58*run)*lift*(1-swing):
    -.14*Math.max(0,1-load*4)**2+.275*Math.max(0,(load-.64)/.36)**2)
   const soleHeight=.103*Math.cos(pitch)+Math.max(.196*Math.sin(pitch),-.094*Math.sin(pitch))
   const H=V(s*.096+trunk.position.x,hip,.035*wave)
   const A=V(s*(.113-.038*motion),soleHeight+motion*lift*lift*(.046+.189*run),travel+s*(1-motion)*(pilot?.131:.048))
   const K=solve(H,A,V(.09*s,0,1),.438)
   bone(thigh,H,K);bone(shin,K,A);boot.position.copy(A)
   boot.rotation.set(pitch,s*.076,0)
   tail.position.copy(trunk.position)
   tail.rotation.set(0,.051*step*motion,0)
   const geo=tail.children[0].geometry,attr=geo.attributes.position
   const breeze=Math.sin(t*2.04+s)*.012+Math.sin(theta-.69)*motion*.021
   const tug=Math.max(0,-wave)*.13+Math.max(0,-s*Math.cos(theta-.9))*.065*motion
   for(const {at,x,y,z,a,b,t:q,f} of folds.get(tail)){
    const back=Math.max(0,b),front=Math.max(0,-b)
    const dx=s*(.018*motion+.02*run)*f*(.35+a)+breeze*f
    const dz=-(.058*motion+.116*run+tug*back)*f+front*motion*(.23+.19*wave)*q
    attr.setXYZ(at,x+dx,y+f*(.019*motion+s*breeze+.18*Math.abs(dz)),z+dz)
   }
   attr.needsUpdate=true;geo.computeVertexNormals()
   const S=V(s*.214,.449,0).applyQuaternion(trunk.quaternion).add(trunk.position)
   // Let the rim slip through the work gloves after a quarter turn.
   const angle=Math.max(-.81,Math.min(.81,rudder*2.717))
   const G=pilot?V(s*.265*Math.cos(angle),1.11+s*.265*Math.sin(angle),.52):V(s*(.251+.018*motion)+trunk.position.x,.704+motion*.036+run*.116+wave*wave*.081,.038+.154*run-wave*(.288+.082*run))
   const E=solve(S,G,V(s*(pilot?.76:.21),pilot?-1:-run,-1),.342)
   bone(arm,S,E);bone(fore,E,G)
   hand.position.copy(G)
   hand.rotation.set(pilot?0:-.66,pilot?0:-s*1.2,pilot?angle:.09*s)
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.traverse(o=>o.geometry?.dispose())
  folds.clear();root.removeFromParent();fabric.dispose();skin.dispose()
 }
 update(0)
 return {root,update,dispose}
}
