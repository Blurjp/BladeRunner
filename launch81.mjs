import * as T from 'three'

export const shots81={
 boat:{eye:[159,2.44,24.96],target:[156,-.36,32],width:14.6,height:6.6},
 tuner:{eye:[156.23,1.68,23.48],target:[156,1.48,24.37],width:1.06,height:.58}
}

const water=-1.94,pi=Math.PI,H=pi/2,tau=2*pi,sides=[-1,1],{sin,cos}=Math
const ink=0x0a1823,steel=0x425361,aqua=0x256069,sea=0x0e4152,coal=0x17212d
const salt=0xd5ccaf,rust=0x903f29,orange=0xe1712f,bronze=0xaf7644,alloy=0xa2afb0
const blue=0x84faff,gold=0xffb642,warm=0xffeabd,bands=[blue,gold,warm]
const clamp=x=>Math.max(0,Math.min(x,1)),smooth=x=>x*x*(3-2*x)

// Transverse sections from the square transom to the raked stem.
// x, rail half-beam, sheer above loaded waterline.
const sections=[[-5.81,1.38,.98],[-5.45,1.6,1.03],[-4,1.74,1.05],[-2,1.81,1.06],
 [0,1.82,1.08],[1.8,1.73,1.14],[3.2,1.55,1.25],[4.6,1.13,1.43],[5.46,.64,1.56],[6.16,.013,1.68]]
function chine([x,b,h],v,s){
 const q=clamp((v+.8)/(h+.8))
 return [x-.76*Math.max(0,(x-3)/3.16)*(1-q),v,s*b*(v<-.23?.17+.62*(v+.8)/.57:.79+.21*(v+.23)/(h+.23))]
}
function onSide(x,y,s){
 let j=1
 while(j<sections.length-1&&sections[j][0]<x)j++
 const l=sections[j-1],r=sections[j]
 const f=clamp((x-l[0])/(r[0]-l[0]))
 const A=chine(l,y,s),B=chine(r,y,s)
 return A.map((a,k)=>a+f*(B[k]-a))
}

export function launch81(){
 const root=new T.Group(),own=new Set(),batches=new Map()
 root.name='East Quay / listening post'
 const keep=a=>(own.add(a),a)
 function group(name,parent=root,x=0,y=0,z=0){
  const o=new T.Group();o.name=name;parent.add(o);o.position.set(x,y,z);return o
 }
 const boat=group('Launch 6'),panel=group('Quay receiver',root,156,1.48,24.37)
 const foam=group('Twin screw wash'),rain=group('Basin squall')
 let parent=boat,seed=156
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const cube=keep(new T.BoxGeometry()),tube=keep(new T.CylinderGeometry(.5,.5,1,12)),
  hoop=keep(new T.TorusGeometry(.5,.069,8,28))
 const enamel=keep(new T.MeshStandardMaterial({roughness:.5,metalness:.09}))
 const metal=keep(new T.MeshStandardMaterial({roughness:.27,metalness:.52}))
 const glow=(name,opacity=1)=>{
  const m=keep(new T.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1}))
  m.name=name;return m
 }
 const lamps=bands.map((_,i)=>glow(['Keel','Bell','Voice'][i]))
 const deck=glow('Deck lamps'),cabin=glow('Wheelhouse'),running=glow('Running lights')
 const froth=glow('Propeller foam',.49),reflection=glow('Broken light',.39)
 const glass=keep(new T.MeshStandardMaterial({color:0x5f94ad,roughness:.12,metalness:.33,
  transparent:true,opacity:.37,depthWrite:false,side:T.DoubleSide}))
 glass.forceSinglePass=true
 const v=new T.Vector3(),up=new T.Vector3(0,1,0),tmp=new T.Object3D()
 function part(g,m,c,x,y,z,w,h,d,roll=0,yaw=0,pitch=0){
  const id=parent.id+'/'+g.id+'/'+m.id
  if(!batches.has(id))batches.set(id,{g,m,parent,entries:[]})
  tmp.position.set(x,y,z)
  if(roll?.isQuaternion)tmp.quaternion.copy(roll)
  else tmp.rotation.set(pitch,yaw,roll,'YXZ')
  tmp.scale.set(w,h,d);tmp.updateMatrix()
  batches.get(id).entries.push([tmp.matrix.clone(),new T.Color(c)])
 }
 const box=(c,x,y,z,w,h,d,m=enamel,...a)=>part(cube,m,c,x,y,z,w,h,d,...a)
 const rod=(c,x,y,z,d,h,m=metal,...a)=>part(tube,m,c,x,y,z,d,h,d,...a)
 const ring=(c,x,y,z,d,m=metal,a=0)=>part(hoop,m,c,x,y,z,d,d,d,0,0,a)
 function line(c,d,a,b,m=metal){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const h=v.length()
  part(tube,m,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,d,h,d,tmp.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 function path(c,d,pts,m){
  for(let j=1;j<pts.length;j++)line(c,d,pts[j-1],pts[j],m)
 }

 // Moulded hard-chine shell, rub rails and local paint failures share a
 // single vertex-coloured draw. Keep separate normals at the knuckles.
 const pos=[],col=[]
 function tri(c,a,b,d){
  pos.push(...a,...b,...d)
  const rgb=new T.Color(c).toArray()
  col.push(...rgb,...rgb,...rgb)
 }
 const quad=(c,a,b,d,e)=>{tri(c,a,b,d);tri(c,a,d,e)}
 const profile=h=>[-.80,-.23,.09,.19,h-.4,h-.25,h-.19,h-.067,h]
 for(const s of sides){
  for(let j=1;j<sections.length;j++){
   const a=sections[j-1],b=sections[j],A=profile(a[2]),B=profile(b[2])
   const paint=[sea,0x142833,0x7c4030,salt,orange,salt,ink,aqua]
   for(let k=0;k<8;k++)quad(paint[k],chine(a,A[k],s),chine(b,B[k],s),chine(b,B[k+1],s),chine(a,A[k+1],s))
   if(s===1){
    for(const y of [0,8])quad(y?0x536364:ink,chine(a,A[y],-1),chine(b,B[y],-1),chine(b,B[y],1),chine(a,A[y],1))
   }
   line(coal,.117,chine(a,a[2]-.134,s),chine(b,b[2]-.134,s))
   if(j!==3){
    const ledge=([x,w,h],y)=>[x,h+y,s*w*.946]
    for(const y of [.36,.69])line(alloy,.034,ledge(a,y),ledge(b,y))
   }
  }
  for(const e of sections)line(alloy,.039,chine(e,e[2],s),[e[0],e[2]+.69,s*e[1]*.946])
  for(let j=0;j<47;j++){
   const x=random()*8.53-5.47,y=.68+random()*.21
   const pt=(u,h)=>{const a=onSide(u,h,s);a[2]+=s*.009;return a}
   tri(j%3?0xa65f40:0xb09672,pt(x-.012,y),pt(x+.036,y),pt(x-.02,y-.05-random()*.29))
  }
  // Painted number follows the flare of the hull and reads from both banks.
  const digit=[[.11,.125],[.05,.18],[-.05,.17],[-.115,.086],[-.12,-.098],
   [-.058,-.17],[.066,-.17],[.127,-.087],[.091,-.015],[.006,.01],[-.11,-.041]]
  path(ink,.049,digit.map(([a,b])=>{
   const v=onSide(3.35+s*a,.647+b,s);v[2]+=s*.027;return v
  }),enamel)
 }
 const end=sections[0],L=profile(end[2])
 for(let k=0;k<8;k++)quad(k<3?sea:salt,chine(end,L[k],1),chine(end,L[k],-1),chine(end,L[k+1],-1),chine(end,L[k+1],1))
 const shell=keep(new T.BufferGeometry())
 shell.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shell.setAttribute('color',new T.Float32BufferAttribute(col,3))
 shell.computeVertexNormals()
 const skin=keep(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.35,metalness:.09}))
 const hull=new T.Mesh(shell,skin);hull.name='Moulded hull / 6';boat.add(hull)

 // Coiled floating line, tow post, paired stern fairleads, spare tank.
 for(const x of [-4.67,-2.73,1.9]){
  for(const s of sides){
   const point=onSide(x,.89,s)
   line(bronze,.027,[x-.19,1.39,point[2]],[x,.92,point[2]+s*.16])
   ring(0x111921,x,.659,point[2]+s*.157,.545)
   ring(0x34414b,x,.659,point[2]+s*.157,.444)
  }
 }
 for(const x of [-5.14,4.42])for(const s of sides){
  const y=x<0?1.11:1.487,z=s*(x<0?.92:.66)
  rod(steel,x,y+.061,z,.114,.178)
  box(alloy,x,y+.163,z,.327,.066,.092,metal)
 }
 for(let i=0;i<6;i++)ring(i%2?bronze:0xc89b66,-3.85,1.158+.047*i,-.904,.71-.032*i,enamel,H)
 rod(steel,-3.83,1.346,-.898,.15,.614)
 rod(ink,-3.83,1.65,-.898,.268,.091)
 for(let i=0;i<9;i++)box(0x586869,-5.55+.402*i,1.075,.07,.018,.023,2.95)
 box(sea,-3.94,1.364,.65,1.512,.549,.889)
 for(const x of [-4.36,-3.52])box(ink,x,1.368,.65,.073,.561,.905)
 for(let j=0;j<16;j++)box(ink,-4.431+j*.067,1.335,.197,.029,.225,.03)
 box(steel,-3.98,1.705,.65,1.33,.137,.74,metal)
 box(ink,3.86,1.434,0,1.061,.114,1.392,enamel)
 box(aqua,3.867,1.503,0,.929,.032,1.237)
 for(const x of [3.51,4.119])box(alloy,x,1.536,0,.066,.055,1.029,metal)

 // Conversion wheelhouse. A flat replacement door still carries the old
 // enamel. Clear panes sit in front of the instrument shelf and seat.
 box(0xc1bfaa,.19,1.623,0,4.684,1.119,2.628)
 box(ink,.19,2.169,0,4.72,.118,2.69)
 box(steel,.18,3.193,0,4.765,.118,2.81)
 box(salt,.155,3.274,0,4.836,.114,2.875)
 box(aqua,.155,3.347,0,4.892,.09,2.916)
 box(warm,.35,3.115,0,2.316,.049,1.492,cabin)
 box(0xb27042,-1.472,2.71,0,.07,.819,2.39)
 box(0xed9441,-1.425,2.715,-.232,.032,.499,1.62,cabin)
 box(steel,1.838,2.343,0,.599,.362,2.473,enamel,-.167)
 for(const z of [-.94,-.477,.08,.637]){
  box(ink,1.643,2.544,z,.259,.147,.404)
  box(blue,1.63,2.623,z,.213,.018,.277,running)
 }
 for(const z of [-.647,.584]){
  box(coal,.181,2.406,z,.183,.563,.526,enamel,-.126)
  box(ink,.135,2.75,z,.195,.228,.329)
  box(steel,.385,2.202,z,.517,.138,.501)
 }
 const wipers=[]
 box(ink,-2.113,2.781,0,.095,.866,2.51)
 for(const s of sides){
  const z=1.332*s
  box(salt,-1.761,2.661,z,.811,1.066,.103)
  box(aqua,-1.703,2.169,z+s*.078,.829,1.83,.062)
  box(ink,-1.698,2.709,z+s*.121,.666,.691,.051)
  box(0x435e6f,-1.698,2.709,z+s*.151,.582,.605,.024,metal)
  box(0x8f8767,-1.606,1.625,z+s*.121,.532,.494,.043,enamel,.036)
  for(const x of [-1.832,-1.394])for(const y of [1.438,1.806])
   rod(alloy,x,y,z+s*.145,.034,.035,metal,0,0,H)
  box(alloy,-1.998,2.153,z+s*.15,.145,.044,.056,metal)
  for(let j=0;j<5;j++)box(rust,-1.896+j*.144,1.33+random()*.053,z+s*.112,.018,.113+random()*.066,.018)
  box(0xd2894f,-.51,2.627,.515*s,1.452,.879,.039,cabin)
  for(const y of [2.36,2.616,2.85])box(bronze,-.51,y,.55*s,1.432,.017,.046)
  for(let k=0;k<3;k++){
   const x=-.663+k*1.242
   box(0xc8e7ec,x,2.674,z,1.187,.912,.036,glass)
   box(alloy,x,3.046,z+.029*s,1.118,.019,.021,metal)
   box(ink,x-.626,2.669,z,.091,1.034,.117)
   box(salt,x-.629,2.669,z+s*.066,.059,1.014,.027)
   for(let j=0;j<7;j++){
    const dx=x+random()*1.07-.54,y=2.35+random()*.621
    box(0x96c2cc,dx,y,z+s*.028,.008,.051*random()+.016,.006,glass,.087)
   }
  }
  box(salt,2.451,2.684,z,.125,1.057,.133)
  box(0xc8e7ec,2.462,2.675,s*.683,.044,.923,1.207,glass)
  line(alloy,.057,[-1.218,1.402,z+s*.093],[-1.218,2.957,z+s*.093])
  for(const x of [-.95,2.097])line(alloy,.05,[x,3.408,z*.876],[x,3.631,z*.876])
  box(alloy,.573,3.649,z*.876,3.146,.05,.05,metal)
  box(ink,-.076,1.594,z,1.687,.421,.035)
  for(let k=0;k<10;k++)box(steel,-.745+k*.143,1.592,z+s*.025,.078,.322,.035,metal,.13)
  const wiper=group('Pendulum wiper',boat,1.719,3.082,z+s*.083)
  wipers.push(wiper);parent=wiper
  box(ink,0,-.251,0,.026,.516,.019)
  box(ink,.021,-.468,0,.035,.576,.022,enamel,.14)
  box(alloy,.019,-.471,-s*.014,.024,.556,.011,metal,.14)
  parent=boat
  rod(ink,2.081,3.446,s*1.299,.221,.1)
  rod(s<0?0xff4822:0x4af796,2.081,3.564,s*1.299,.153,.159,running)
  rod(ink,2.081,3.658,s*1.299,.166,.034)
  box(warm,-2.175,3.071,s*1.222,.238,.064,.125,deck)
  box(steel,-3.036,.665,1.676*s,.621,.147,.183,metal)
  box(blue,-3.036,.665,1.768*s,.56,.088,.044,lamps[0])
 }
 box(salt,2.478,2.695,0,.117,1.031,.128)
 // Port ladder, life ring and covered exhaust riser.
 ring(orange,1.29,1.735,-1.469,.786,enamel)
 for(let k=0;k<4;k++){
  const a=k*H
  box(salt,1.29+.391*cos(a),1.735+.391*sin(a),-1.469,.147,.129,.125,enamel,a)
 }
 for(const x of [-2.592,-2.204])line(steel,.054,[x,1.112,-1.191],[x,3.473,-1.191])
 for(let k=0;k<7;k++)box(alloy,-2.397,1.284+.318*k,-1.184,.402,.043,.058,metal)
 rod(ink,-1.594,3.712,.607,.317,.621)
 for(let j=0;j<5;j++)rod(steel,-1.594,3.479+.073*j,.607,.362,.045)
 line(ink,.273,[-1.594,3.969,.607],[-1.944,4.092,.607])
 // Service mast, bell hanger, amber relay and rotating scanner.
 rod(steel,-.469,4.04,0,.14,1.356)
 rod(alloy,-.469,4.719,0,.087,.408)
 rod(warm,-.469,4.966,0,.121,.127,running)
 for(const x of [-.98,.047])line(steel,.043,[x,3.392,-.654],[-.469,4.352,0])
 box(alloy,-.469,4.323,0,.11,.092,1.929,metal)
 rod(ink,-.469,4.393,-.864,.214,.088)
 rod(gold,-.469,4.521,-.864,.148,.194,lamps[1])
 box(alloy,-1.751,3.908,-1.139,.568,.092,.1,metal)
 line(alloy,.058,[-1.541,3.379,-1.139],[-1.541,3.904,-1.139])
 for(let i=0;i<5;i++)rod(bronze,-1.928,3.833-i*.043,-1.139,.126+i*i*.012,.053)
 rod(gold,-1.928,3.607,-1.139,.332,.052,lamps[1])
 rod(steel,1.166,3.628,0,.278,.483)
 const radar=group('Short range scanner',boat,1.166,3.929,0)
 parent=radar;box(salt,0,0,0,1.596,.179,.211)
 box(steel,0,.096,0,1.383,.037,.125)
 parent=boat
 // A warm strip inside the speaking window marks the voice circuit.
 box(warm,-.507,2.274,-1.31,1.119,.077,.104,lamps[2])

 // The receiver straddles the existing top rail at y=1.201. No feet on
 // the public walkway. Positive X reads left from the south-facing lens.
 parent=panel
 for(const x of [-.289,.289]){
  box(steel,x,-.251,0,.069,.201,.115,metal)
  box(bronze,x,-.266,-.058,.05,.098,.026,metal)
 }
 box(ink,0,0,0,.764,.4,.232)
 box(aqua,0,.003,-.058,.741,.377,.194)
 box(steel,0,.004,-.158,.719,.342,.013,metal)
 box(ink,0,.003,-.168,.694,.324,.012)
 box(aqua,0,.218,-.046,.822,.035,.371)
 box(salt,0,.204,-.232,.799,.009,.013)
 for(const x of [-.357,.357])for(const y of [-.166,.166])
  rod(bronze,x,y,-.176,.023,.019,metal,0,0,H)
 for(const x of [-.405,.405]){
  line(alloy,.024,[x,-.13,-.113],[x,.141,-.113])
  for(const y of [-.13,.141])line(alloy,.024,[x,y,-.113],[x*.85,y,-.113])
 }
 for(let k=0;k<11;k++)box(steel,-.255,.144-.014*k,-.181,.131,.006,.009,metal)
 // Cut lettering avoids relying on DOM fonts at a few millimetres per mark.
 const strokes={
  K:['0002','100112'],E:['10000212','0111'],L:['000212'],
  B:['0002121000','0111'],V:['0052','1052'],O:['1000021210'],
  I:['0010','5052','0212'],C:['10000212']
 }
 function etch(word,x,y){
  const pitch=.019
  for(let i=0;i<word.length;i++)for(const mark of strokes[word[i]]){
   const pts=[]
   for(let k=0;k<mark.length;k+=2)pts.push([x+.5*word.length*pitch-i*pitch-(mark[k]==='5'?.5:Number(mark[k]))*.013,y-.014*Number(mark[k+1]),-.185])
   path(salt,.0027,pts,running)
  }
 }
 for(const [i,label] of ['KEEL','BELL','VOICE'].entries()){
  const x=.252-i*.167
  box(bands[i],x,.12,-.184,.108,.017,.009,lamps[i])
  etch(label,x,.087)
  box(steel,x,.022,-.182,.146,.004,.007,metal)
 }
 rod(bronze,.111,-.076,-.196,.141,.036,metal,0,0,H)
 rod(ink,.111,-.076,-.222,.112,.049,metal,0,0,H)
 for(let i=-6;i<=6;i++)box(i%3?alloy:salt,.111+.085*sin(i*.224),-.076+.071*cos(i*.224),-.182,.003,i%3?.009:.016,.004,metal,-i*.224)
 for(const x of [-.25,-.081,.274]){
  rod(steel,x,-.081,-.202,.085,.059,metal,0,0,H)
  rod(coal,x,-.081,-.236,.071,.024,enamel,0,0,H)
  box(salt,x,-.065,-.249,.006,.027,.003)
 }
 for(let j=1;j<=40;j++){
  const curl=k=>[-.414+.023*sin(k*1.4),-.106-k*.009,-.053+.018*cos(k*1.4)]
  line(ink,.009,curl(j-1),curl(j),enamel)
 }
 path(ink,.01,[[-.426,-.466,-.043],[-.378,-.499,0],[-.307,-.443,.02],[-.287,-.18,.02]])
 const pointer=group('Channel needle',panel,.111,-.076,-.249)
 parent=pointer;box(orange,0,.026,0,.008,.048,.006)


 // A separate water-space origin keeps the broken reflections and screw
 // washes level as the boat rolls. The ripples run aft and spread outward.
 parent=foam
 for(let k=0;k<53;k++){
  const u=random(),s=k%2?1:-1
  box(0x76bed0,-5.8-u*4.36,.016+random()*.014,s*(.47+u*1.12+random()*.5),.06+random()*.59,.006,.018+random()*.096,froth,0,s*.29)
 }
 for(const s of sides)for(let k=0;k<53;k++){
  const u=random()
  box(k%4?0x95b8c4:0xf3eee0,5.856-u*11.39,.011+random()*.014,s*(.52+Math.min(u*5,1.34)+random()*.26),
   .077+random()*.54,.006,.01+random()*.044,froth,0,s*(u<.29?.42:.08))
 }
 const turbulence=group('Drifting wash',foam)
 parent=turbulence
 for(let k=0;k<47;k++){
  const d=random()
  box(0xa7e7f1,-5.1-d*2.45,.026+random()*.015,(k%2?1:-1)*(.56+random()*.44+d*.28),.15+random()*.58,.006,.025+random()*.057,froth)
 }
 const pool=group('Window streaks',foam)
 parent=pool
 for(let k=0;k<68;k++){
  const x=random(),z=random()*2.65
  box(k%5?0xe99146:blue,-1.613+x*2.345,.01+random()*.017,-1.668-z,.048+random()*.477,.004,.026+random()*.051,reflection,0,.06*sin(k))
 }
 parent=rain
 for(let k=0;k<164;k++){
  const x=random()*15-7.5,y=random()*5,z=random()*6-3
  if(Math.abs(z)<1.59&&Math.abs(x)<5)continue
  line(0x8abccc,.008,[x,y,z],[x-.033,y+.282,z+.046],reflection)
 }
 for(const {g,m,parent:group,entries} of batches.values()){
  const item=keep(new T.InstancedMesh(g,m,entries.length))
  item.name=m.name||'Salt and enamel'
  entries.forEach(([a,b],j)=>{item.setMatrixAt(j,a);item.setColorAt(j,b)})
  item.computeBoundingSphere();group.add(item)
 }
 batches.clear()
 const squall=rain.children[0]
 squall.material=keep(reflection.clone());squall.material.name='Rain'

 // Positive travel uses a curved feeder track to pass the east side of
 // the channel buoy at (152, 35.292). A restored decision is already at
 // its berth. Only a live change initiates the finite manoeuvre.
 let last,from=0,dest=0,start=0,duration=1,dial=0,disposed=false
 function update(t=0,p={}){
  if(disposed)return
  t=Number.isFinite(t)?t:0
  const wet=(p.sky??0)===0,day=p.sky===2
  const next=p.decision==='out'?1:p.decision==='along'?-1:0
  const band=p.band===1?1:p.band===2?2:0
  const dt=last===undefined||t<last?null:t-last
  if(dt===null){from=dest=next;start=t;dial=band}
  const u=clamp((t-start)/duration),travel=from+(dest-from)*smooth(u)
  let speed=6*u*(1-u)*Math.abs(dest-from)
  if(next!==dest){
   from=travel;dest=next;start=t
   duration=Math.max(.75,Math.abs(from-dest)*(next===1?18:10));speed=0
  }
  last=t
  const far=Math.max(0,travel),near=Math.max(0,-travel)
  const bow=Math.max(0,sin(pi*far))**.57
  const x=156+6.35*bow+.224*sin(.146*t)+.117*sin(.31*t)
  const z=32+far*10-near*3.72+.154*sin(.225*t)+.084*sin(.378*t)
  const yaw=-.284*bow*(1-smooth(clamp((far-.61)/.27)))+.037*sin(.364*t)+.021*cos(.233*t)
  // Sample two intersecting wave trains at the bow, stern and chines.
  // A long keel filters out the short wave before it affects trim.
  const amplitude=wet?.108:day?.052:.079
  const a=1.28*t+.34*(x-156)+.58*(z-32),b=.878*t+.44*(z-32)-.161*(x-156)
  const heave=amplitude*(.69*sin(a)+.38*sin(b))
  const pitch=amplitude*(.14*cos(a)-.079*cos(b))+.008*speed
  const roll=amplitude*(.44*cos(a)+.18*cos(b))
  boat.position.set(x,water+heave,z)
  boat.rotation.set(-roll,yaw,pitch,'YXZ')
  foam.position.set(x+.061*sin(t*1.47),water,z);foam.rotation.y=yaw
  foam.scale.x=1.007+.016*sin(t*2.17)+speed*.039
  turbulence.position.x=-.86-.78*sin(t*.935)
  turbulence.scale.z=1+.155*cos(t*.935)
  pool.scale.z=.94+.052*sin(t*1.91)
  pool.position.x=.085*cos(t*2.428)
  rain.visible=wet
  rain.position.set(x,water-(t*7.9%1),z)
  squall.material.opacity=p.viewing?.148:.079
  wipers.forEach((arm,k)=>{arm.rotation.z=wet?.87*sin(4.76*t+k*.06):.87})
  radar.rotation.y=t*.839
  dial+=(band-dial)*(1-Math.exp(-9*(dt??0)))
  pointer.rotation.z=(dial-1)*1.07
  const quiet=p.decision==='silent',reply=p.decision==='relay'
  const blink=reply&&((t%2.7)<.32||(t%2.7)>.62&&(t%2.7)<.96)
  const light=day?.78:1.19
  for(const [i,m] of lamps.entries()){
   const selected=p.open&&!p.decision&&band===i
   m.color.setScalar(light*(i===1&&blink?3.9:selected?1.6+.36*cos(t*4.2):.106))
  }
  const power=quiet?.07:reply?.88:.8+near*.77-far*.639
  cabin.color.setScalar(power*light)
  deck.color.setScalar(quiet?0:light*(1-.71*far))
  running.color.setScalar(light)
  reflection.opacity=power*(.373+.068*sin(t*5.071))
  froth.opacity=(wet?.31:.213)+speed*.147+.048*sin(3.059*t)
  metal.roughness=wet?.224:.341
  skin.roughness=wet?.222:.39
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.removeFromParent();root.clear()
  for(const r of own)r.dispose()
  own.clear()
 }
 update();last=undefined
 return {root,update,dispose}
}
