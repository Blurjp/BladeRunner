import * as T from 'three'

// Rear of the Merrow. At the west end the low rail belongs to the yard.
// Local +Z faces the hotel. The public lift is on the other side of the wall.
const X=1531,Y=12.27,Z=-53,C=3.1,PI=Math.PI,H=PI/2
const pt=(level,x,z)=>({x:X+x,z:Z+z,yaw:PI,level})
export const pointsCradle59={
 cradle:pt(0,C,-5.75),bell:pt(1,-2.6,-2.24),pane:pt(2,-3.09,-2.24)
}
export const linksCradle59=[]
for(let f=0;f<3;f++){
 for(const x of [-4.24,-3.09,-2.6,.01,C,5.13])linksCradle59.push(pt(f,x,-2.24))
 for(const z of [-2.43,-3.57,-4.28,-5.75])linksCradle59.push(pt(f,C,z))
}
for(const p of [[-5,-3.5],[-5,-5],[-3,-3.26],[-3,-6.55],[-3,-10.41],[-.26,-8.6],[2,-9.74],[5.1,-9.76],[5.19,-12.96],[-4.26,-12.91]])
 linksCradle59.push(pt(0,...p))

// Shoulder clearance includes both rows of sliding gates and the hoists.
// Availability belongs to the player controller. Only the current car aligns.
export function floorCradle59(x,z,f=0){
 if(!Number.isFinite(x)||!Number.isFinite(z)||![0,1,2].includes(f))return null
 x-=X;z-=Z
 if(x< -5||x>5.52||z> -1.14||z< -13.67)return null
 if(x< -4.53&&(f||z> -3||z< -7))return null
 if(z< -3.71){
  const d=Math.abs(x-C)
  if(d<=.69&&z>=-4.82)return Y+4*f
  if(d<=1.44&&z>=-6.641&&z<=-4.82)return Y+4*f
  if(f||x>.57&&z> -7.88)return null
 }
 return Y+4*f
}
const view=(x,y,z,u,v,w,fov)=>[X+x,Y+y,Z+z,X+u,Y+v,Z+w,fov]
export const cradleViews59={
 cradle:view(.54,1.93,-9.11,3.06,1.024,-5.65,51),
 bell:view(-2.67,5.62,-2.57,-2.229,5.422,-.448,46),
 pane:view(-3.68,9.5,-2.66,-3.14,9.245,-.21,48),
 ring:view(-3.348,9.183,-1.157,-3.09,9.139,-.351,42),
 coat:view(-3.68,5.56,-2.447,-3.27,5.286,-.421,51)
}

export function makeCradle59(){
 const resources=new Set(),own=o=>(resources.add(o),o),root=new T.Group()
 root.name='Merrow / Outside Room';root.position.set(X,Y,Z)
 let seed=10924
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const ink=0x0a1824,coal=0x152631,petrol=0x18464c,teal=0x207174,zinc=0x647c87,steel=0xb2d1ce,
  bronze=0xa26037,brass=0xd4994d,gold=0xe6c285,oxide=0x7a3728,vermilion=0xc04a2a,ivory=0xf5e3ba,
  amber=0xffb35a,ice=0x75e3ef,green=0x236247,flax=0xb69469
 const {sin,cos,abs}=Math
 const cube=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,12)),
  sphere=own(new T.SphereGeometry(.5,12,8)),ring=own(new T.TorusGeometry(.46,.04,7,24))
 const metal=own(new T.MeshStandardMaterial({metalness:.53,roughness:.36}))
 const rough=own(new T.MeshStandardMaterial({roughness:.72,metalness:.055}))
 const glow=own(new T.MeshBasicMaterial()),batches=new Map(),tmp=new T.Object3D()
 function group(name,x=0,y=0,z=0,p=root){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 let parent=root
 function put(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const k=parent.id+'-'+g.id+'-'+m.id
  if(!batches.has(k))batches.set(k,{g,m,parent,data:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(a?.isQuaternion)tmp.quaternion.copy(a)
  else tmp.rotation.set(a,b,r,'YXZ')
  tmp.updateMatrix()
  batches.get(k).data.push([tmp.matrix.clone(),new T.Color(c).multiplyScalar(m===glow?1.84:1)])
 }
 function mesh(name,g,m,x,y,z,p=parent){
  const o=new T.Mesh(own(g),own(m))
  o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 const v=new T.Vector3(),up=new T.Vector3(0,1,0)
 function rod(c,x,y,z,u,b,w,d,m=metal){
  v.set(u-x,b-y,w-z)
  const length=v.length()
  put(round,m,c,(x+u)/2,(y+b)/2,(z+w)/2,d,length,d,tmp.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 const box=(...p)=>put(cube,rough,...p),bar=(...p)=>put(cube,metal,...p),lit=(...p)=>put(cube,glow,...p)
 const disc=(c,x,y,z,d,b,m=metal)=>put(round,m,c,x,y,z,d,b,d,H)
 const rim=(c,x,y,z,d,a=0,b=0)=>put(ring,metal,c,x,y,z,d,d,d,a,b)
 const bead=(c,x,y,z,d,m=metal)=>put(sphere,m,c,x,y,z,d,d,d)
 function lamp(c,x,y,z,p,d){
  const l=new T.PointLight(c,p,d,1.65)
  l.position.set(x,y,z);parent.add(l);return l
 }
 const labels=[]
 function sign(x,y,z,w,h,text,yaw=PI){
  labels.push({x,y,z,w,h,text,yaw,parent})
  bar(ink,x,y,z,w+.05,h+.035,.023,0,yaw)
 }
 function rail(x,z,u,w,count){
  const mix=t=>[x+t*(u-x),z+t*(w-z)]
  for(let i=0;i<=count;i++){
   const [a,b]=mix(i/count)
   bar(petrol,a,.543,b,.09,1.086,.09)
   bar(steel,a,.17,b,.114,.076,.114)
   if(i%2===0)lit(ice,a,1.094,b,.083,.04,.083)
  }
  for(const y of [.128,.444,.77,1.07])rod(y>1?brass:zinc,x,y,z,u,y,w,y>1?.066:.028)
 }
 // One continuous slab under the yard, two real balconies above it.
 // Grating is inset, with a strip of exposed amber underneath the lip.
 for(let f=0;f<3;f++){
  const y=4*f,d=f?4.2:14.15
  box(ink,.5,y-.141,-d/2,11,.27,d)
  for(let i=0;i<22;i++){
   const x=-4.75+.5*i
   bar(i%3?0x3c5864:0x435e68,x,y-.019,-d/2,.49,.038,d)
   if(f)for(let k=0;k<3;k++)bar(ink,x,y+.001,-.37-k*1.43,.229,.003,.029)
  }
  for(let i=0;i<(f?6:20);i++)bar(coal,.5,y+.002,-.7*(i+1),10.99,.004,.012)
  if(f){
   bar(bronze,.5,y-.14,-4.202,11,.23,.045)
   for(let i=0;i<10;i++){
    bar(zinc,-4.45+i*1.1,y-.15,-4.232,.046,.151,.034)
    lit(i<6?amber:ice,-4.45+i*1.1,y-.213,-4.256,.92,.021,.01)
   }
   for(let i=0;i<5;i++){
    const x=-4.73+i*2.56
    bar(petrol,x,y-.332,-2.07,.144,.136,4.11)
    rod(ink,x,y-1.5,-.136,x,y-.421,-2.128,.12)
   }
  }
 }
 box(ink,.5,-6.27,-7.12,10.96,11.99,13.96)
 rail(-4.947,-14.024,5.92,-14.024,9)
 rail(5.92,-.19,5.92,-14.024,11)
 for(let f=1;f<=2;f++){
  parent=group('Service landing '+f,0,4*f)
  rail(-4.933,-.094,-4.933,-4.12,4)
  rail(-4.933,-4.12,1.97,-4.12,7)
  rail(4.23,-4.12,5.91,-4.12,2)
  rail(5.91,-4.12,5.91,-.094,4)
 }
 parent=root
 // The mobile frame, its four guides and counterweights are fenced off
 // at ground level. A visitor can walk behind it and see the machinery.
 rail(.956,-4.27,.956,-7.484,3);rail(.956,-7.484,5.91,-7.484,5)
 for(const s of [-1,1]){
  const x=C+2.03*s
  for(const z of [-4.63,-7.095]){
   bar(petrol,x,6.08,z,.163,12.16,.179)
   bar(zinc,x-s*.095,6,z,.05,12,.057)
   for(let i=0;i<12;i++){
    bar(bronze,x,i+.18,z,.21,.114,.215)
    bar(gold,x,i+.18,z-.109,.119,.041,.017)
   }
   rod(steel,x-s*.189,0,z,x-s*.189,11.74,z,.028)
   disc(brass,x-s*.189,11.82,z,.368,.085)
   disc(ink,x-s*.189,11.82,z-.056,.252,.044)
   rim(zinc,x-s*.189,11.82,z-.088,.23)
  }
  bar(ink,x,11.993,-3.63,.35,.277,7.7)
  rod(zinc,x,12.758,-.09,x,11.955,-7.165,.066)
  for(let i=0;i<9;i++)rod(brass,x,11.89,-.584-i*.76,x,12.635-.08*i,-.899-i*.76,.043)
 }
 bar(coal,C,11.96,-7.2,4.49,.251,.25)
 sign(C,11.96,-7.334,1.83,.203,'MERROW    /    02')
 // Broad brick piers, glazed conduit and patch plates sit in front of
 // the original solid north wall. Nothing punches through the interior.
 for(let f=0;f<3;f++){
  const b=4*f
  box([0x4b342e,0x284349,0x634536][f],.5,b+1.877,-.05,10.997,3.753,.102)
  for(let i=0;i<13;i++)bar(ink,.5,b+.136+i*.279,-.105,10.988,.009,.014)
  for(const x of [-4.836,-1.182,.48,5.718]){
   bar(coal,x,b+1.85,-.157,.178,3.72,.141)
   bar(brass,x,b+1.855,-.231,.032,3.65,.016)
   for(const y of [.282,3.41])bar(zinc,x,b+y,-.174,.25,.106,.184)
  }
  for(const y of [.222,3.28]){
   rod(bronze,-4.9,b+y,-.196,5.87,b+y,-.196,.084)
   for(let i=0;i<12;i++)bar(brass,-4.78+.943*i,b+y,-.203,.047,.117,.12)
  }
  const x=2.715
  box(ink,x,b+1.65,-.167,3.472,2.578,.137)
  for(let i=0;i<7;i++){
   const a=x-1.423+.475*i
   box(i%2?petrol:coal,a,b+1.66,-.251,.452,2.437,.049)
   for(let j=0;j<8;j++)bar(zinc,a,b+2.12+j*.083,-.285,.294,.033,.044,.343)
   bar(bronze,a,b+1.166,-.291,.332,.197,.036)
   bar(ink,a,b+1.171,-.315,.28,.132,.016)
   lit(i%3===0?amber:ice,a,b+1.173,-.327,.19,.013,.013)
  }
  sign(x,b+3.027,-.304,2.112,.263,['WASH   /   G','STEAM   /   1','LINEN   /   2'][f])
  for(const a of [-.92,.181,5.244]){
   rod(zinc,a,b,-.332,a,b+4,-.332,.059)
   for(let j=0;j<4;j++)rim(brass,a,b+.172+j,-.332,.093,H)
  }
  for(const a of [-4.41,-.32,4.97]){
   bar(ink,a,b+2.984,-.272,.364,.472,.254)
   lit(a<0?amber:ice,a,b+2.98,-.402,.244,.36,.061)
   for(const i of [-1,0,1])bar(brass,a,b+2.98+i*.114,-.449,.311,.02,.03)
  }
 }
 // Ground wash bay. Hose reels, a slotted floor drain and wire baskets.
 sign(-3.1,2.528,-.253,2.372,.373,'WINDOW   SERVICE')
 for(const x of [-3.946,-2.281]){
  disc(ink,x,1.634,-.269,1.148,.153)
  for(let i=0;i<9;i++)rim(i%2?teal:petrol,x,1.634,-.379-i*.003,1.061-.075*i)
  disc(oxide,x,1.634,-.397,.411,.102)
  rim(brass,x,1.634,-.469,.347)
  rod(steel,x,1.634,-.487,x+.18,1.793,-.51,.048)
  disc(ink,x+.18,1.793,-.575,.08,.138)
  box(coal,x,.348,-.388,1.382,.675,.574)
  for(let i=0;i<10;i++)bar(zinc,x-.644+i*.143,.343,-.685,.023,.601,.038)
  bar(bronze,x,.656,-.699,1.399,.048,.056)
 }
 for(let i=0;i<24;i++)bar(ink,-4.224+i*.121,.007,-2.124,.071,.014,.52)
 // A double set of telescoping gates. Each pair opens only at a dock.
 const gates=[],beacons=[]
 function gate(owner,y,z,id){
  for(const s of [-1,1]){
   parent=group('Gate '+id+(s<0?' L':' R'),C+s*.545,y,z,owner)
   gates.push({id,s,parent})
   for(const h of [.108,.614,1.104])bar(h===.614?bronze:petrol,0,h,0,1.084,.082,.064)
   for(let i=0;i<=7;i++)bar(i%7?zinc:brass,-.504+i*.144,.61,0,.041,1.027,.052)
   for(let j=0;j<8;j++)bar(j%2?ink:amber,-.467+j*.133,.614,-.039,.094,.084,.013,0,0,-.34)
  }
  parent=owner
 }
 for(let f=0;f<3;f++){
  gate(root,4*f,-4.092,f)
  for(const s of [-1,1]){
   const x=C+s*1.167,y=f*4
   bar(coal,x,y+.663,-4.083,.139,1.325,.153)
   bar(bronze,x,y+1.334,-4.083,.166,.066,.193)
   lit(ice,x,y+1.398,-4.083,.091,.044,.115)
  }
  bar(ink,C,4*f+.016,-4.123,2.077,.032,.143)
  const p=group('Docked '+f,C+1.166,4*f+1.456,-4.08)
  parent=p;lit(0x61ffae,0,0,0,.093,.054,.116);beacons.push(p)
 }
 const car=group('Cleaning cradle')
 parent=car
 box(ink,C,-.115,-5.752,3.824,.217,3.096)
 bar(zinc,C,-.01,-5.75,3.773,.019,3.084)
 for(let i=0;i<34;i++)bar(coal,C-1.77+i*.107,.004,-5.75,.047,.009,3.023)
 for(const s of [-1,1]){
  bar(amber,C+s*1.088,.008,-5.735,.05,.012,2.871)
  const x=C+s*1.789
  for(const z of [-4.562,-7.021]){
   bar(oxide,x,.766,z,.13,1.527,.13)
   bar(ink,x,1.421,z,.24,.38,.29)
   disc(zinc,x,1.43,z-.153,.174,.07)
   rim(brass,x,1.43,z-.197,.13)
   bar(brass,x,1.587,z,.266,.068,.312)
   for(let i=0;i<4;i++)bar(steel,x,1.317+i*.052,z+.151,.184,.018,.01)
  }
  for(const y of [.18,.52,1.077]){
   rod(y>1?brass:zinc,x,y,-4.324,x,y,-7.216,.065)
   if(s<0)rod(y>1?brass:zinc,C-1.789,y,-7.216,C+1.789,y,-7.216,.055)
  }
  box(vermilion,x,.301,-5.846,.066,.584,2.857)
  bar(ink,x,.556,-5.846,.078,.076,2.864)
  for(let j=0;j<9;j++)bar(zinc,x,.772,-4.67-j*.267,.026,.504,.041)
 }
 box(vermilion,C,.222,-7.208,3.68,.44,.099)
 bar(bronze,C,-.029,-7.273,3.811,.083,.067)
 sign(C,.229,-7.269,1.963,.281,'MERROW   /   04')
 for(const s of [-1,1]){
  for(let i=0;i<5;i++)bar(i%2?gold:ink,C+s*1.425-.293+i*.145,.235,-7.274,.107,.341,.024,0,0,.31)
  lit(amber,C+s*1.632,.407,-7.312,.197,.063,.034)
 }
 gate(car,0,-4.326,'car')
 // A pendant inside the rear rail, with three guarded deck buttons and
 // a separate stop mushroom. The three repeater lenses face the yard.
 const hues=[0xff941b,0xff2112,0x1dfa69]
 const lights=hues.map(color=>own(new T.MeshBasicMaterial({color})))
 const lens=own(new T.SphereGeometry(.5,18,10))
 function signalBank(x,y,z,d){
  for(let i=0;i<3;i++){
   const u=x+(1-i)*d*1.54
   disc(ink,u,y,z,d*1.41,d*.28);rim(brass,u,y,z-d*.15,d*1.25)
   const cap=mesh('Signal '+(i+1),lens,lights[i],u,y,z-d*.18)
   cap.scale.set(d,d,d*.66)
  }
 }
 box(petrol,C+1.19,1.156,-7.102,.667,.604,.203)
 bar(bronze,C+1.19,1.442,-7.102,.706,.077,.248)
 signalBank(C+1.19,1.251,-7.222,.121)
 for(let i=0;i<3;i++){
  const x=C+.993+.174*i
  disc(brass,x,1.04,-6.984,.127,.061);disc(ink,x,1.04,-6.956,.086,.03)
  lit(ice,x,1.04,-6.936,.038,.026,.011)
 }
 sign(C+1.146,1.296,-6.994,.404,.121,'G    1    2',0)
 disc(vermilion,C+1.429,1.296,-6.945,.106,.11)
 const cabLight=lamp(0x84eafb,C+.93,1.74,-6.811,3.94,4.18)
 const cabRim=lamp(0xffbd73,C-1.23,1.81,-5.293,3.17,4.284)
 // The service bell is cast as a flared lip around an open mouth.
 parent=root
 box(ink,-2.082,5.439,-.204,.906,1.44,.161)
 bar(bronze,-2.082,5.452,-.311,.831,1.361,.064)
 box(petrol,-2.082,5.453,-.359,.763,1.29,.036)
 for(const a of [-.34,.34])for(const b of [-.586,.586])disc(brass,-2.082+a,5.459+b,-.391,.046,.021)
 sign(-2.082,5.943,-.393,.658,.113,'CABLE   BELL')
 signalBank(-2.082,5.199,-.411,.136)
 for(const [i,t] of ['AMBER','RED','GREEN'].entries())sign(-1.874-.208*i,5.016,-.404,.156,.057,t)
 const ringer=group('Pull bell',-2.082,5.835,-.538)
 parent=ringer
 const profile=[[.005,0],[.047,0],[.049,-.037],[.103,-.048],[.134,-.072],[.16,-.111],[.183,-.233],[.222,-.293],[.221,-.318],[.197,-.318],[.135,-.22],[.119,-.119],[.078,-.08],[.001,-.08]]
 mesh('Spun brass',new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),38),new T.MeshStandardMaterial({color:brass,metalness:.61,roughness:.249,side:T.DoubleSide}),0,0,0)
 for(const [d,h] of [[.332,-.142],[.439,-.29]])rim(gold,0,h,0,d,H)
 rod(ink,0,-.02,0,0,-.376,0,.018)
 bead(bronze,0,-.347,0,.088)
 parent=root
 rod(brass,-1.804,6.894,-.425,-1.804,5.86,-.425,.016)
 rim(zinc,-1.804,5.855,-.451,.109)
 rod(ink,-1.787,5.856,-.457,-1.615,4.831,-.439,.018)
 rim(brass,-1.614,4.747,-.439,.175)
 rod(bronze,-2.271,5.862,-.344,-2.06,5.862,-.547,.047)
 const bellLight=lamp(amber,-2.371,6.15,-1.328,4.47,3.56)
 // A waxed green coat hangs by its collar, pulled down at one shoulder.
 // Folded fabric is built around the hanger and kept independent of
 // the wall so it can breathe in a crosswind.
 rod(bronze,-4.183,6.154,-.39,-2.567,6.154,-.39,.057)
 for(const x of [-4.18,-2.572])rod(ink,x,6.154,-.389,x,6.154,-.118,.087)
 rod(bronze,-.79,10.154,-.493,.191,10.154,-.493,.054)
 for(const x of [-.79,.191])rod(ink,x,10.154,-.49,x,10.154,-.118,.079)
 const coat=group('Green coat',-3.287,6.089,-.41)
 parent=coat
 rim(brass,0,.012,0,.143)
 rod(brass,0,-.05,0,0,-.14,0,.016)
 for(const s of [-1,1])rod(flax,0,-.138,0,.337*s,-.269,0,.036)
 const P=[],I=[],V=[],tint=new T.Color()
 function cloth(a,b,fn){
  const n=P.length/3
  for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){
   const [x,y,z,hex,w=1]=fn(i/a,j/b)
   P.push(x,y,z);tint.setHex(hex).multiplyScalar(w);V.push(tint.r,tint.g,tint.b)
   const k=n+j*(a+1)+i,jj=k-a-1
   if(i&&j)I.push(k-1,jj-1,jj,k-1,jj,k)
  }
 }
 cloth(64,28,(u,v)=>{
  const a=2*PI*u,waist=.128+.193*Math.min(1,v*9)+.055*v-.041*sin(v*PI)
  const w=sin(a*9+v*2)+.38*sin(a*17+v*8),hem=v**4
  return [sin(a)*(waist+.013*w)+.029*v,-.123-1.334*v-.052*hem*cos(a*4),
   -cos(a)*(.133+.062*v+.021*w),green,.83+.18*w+.169*sin(a*3)]
 })
 for(const s of [-1,1]){
  cloth(31,23,(u,v)=>{
   const a=2*PI*u,f=sin(26*v+2*cos(a))+sin(a*5+v*5),d=.098-.021*v+.007*f
   return [s*(.273+.121*v+.037*sin(v*PI))+d*sin(a),-.248-.817*v+.03*cos(a),d*cos(a)-.067*v,
    v>.932?0x193f38:green,.8+.099*f]
  })
  cloth(12,18,(u,v)=>[s*(.007+.113*v+.117*u*(1-.35*v)),-.529+.339*v+.066*u-.085*u*v,
   -.211-.036*sin(u*PI)+.049*v,0x326c4b,.71+.45*u])
  const x=.211*s+.032
  box(0x204b37,x,-.934,-.185,.174,.204,.026,0,s*.233,0)
  box(0x2d643e,x,-.833,-.198,.194,.062,.028,0,s*.224,s*.058)
  disc(brass,x,-.836,-.223,.026,.022)
  disc(brass,s*.397,-1.021,-.147,.036,.021)
 }
 const woven=own(new T.BufferGeometry())
 woven.setAttribute('position',new T.Float32BufferAttribute(P,3));woven.setAttribute('color',new T.Float32BufferAttribute(V,3))
 woven.setIndex(I);woven.computeVertexNormals()
 mesh('Darned green wool',woven,new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide}),0,0,0)
 for(let i=0;i<5;i++){
  const y=-.525-i*.174
  disc(bronze,.015,y,-.211,.052,.014);disc(gold,.015,y,-.219,.029,.01)
 }
 for(let i=0;i<10;i++)rod(flax,-.239+i*.01,-.936,-.214,-.232+i*.01,-.959,-.214,.003)
 for(let i=0;i<44;i++)box(flax,.049,-.553-i*.019,-.212,.003,.009,.004)
 // A glimpse into the sideways pocket. The fold reveals gingham
 // and a strip of measuring tape left inside the seam.
 box(0x7a3033,-.154,-.599,-.204,.182,.144,.017,0,0,-.067)
 for(let i=0;i<6;i++){
  box(0xd4b187,-.223+i*.027,-.599,-.214,.009,.14,.004)
  box(i%2?0x361e26:flax,-.154,-.655+i*.022,-.216,.177,.007,.003)
 }
 box(0x1e5037,-.196,-.608,-.229,.108,.17,.016,0,.127,.09)
 box(flax,-.139,-.699,-.243,.044,.156,.008,0,0,.214)
 for(let i=0;i<9;i++)box(i%2?ink:oxide,-.154+.0032*i,-.759+.015*i,-.251,.019,.004,.004,0,0,.214)
 parent=root
 for(let i=0;i<5;i++){
  const y=4.092+i*.145
  box(i%2?ivory:flax,-4.25,y,-.389,.658,.13,.554,0,.062*sin(i))
  rod(i%2?ivory:flax,-4.58,y,-.627,-3.92,y,-.627,.143,rough)
  for(const x of [-4.192,-4.147])bar(i%2?teal:oxide,x,y,-.694,.018,.049,.013)
 }
 lamp(ice,-4.048,5.82,-1.092,1.434,3.07)
 // Room 206. A smoked lower sash and slatted interior shutters. The
 // broken circle is etched on the outside at a child's height.
 const pane=group('Outside of 206',-3.09,9.14,-.221)
 parent=pane
 box(ink,0,.442,.055,2.748,2.508,.093)
 const backing=own(new T.MeshBasicMaterial({color:0xffaf62}))
 mesh('Lit sash',new T.PlaneGeometry(2.498,2.228),backing,0,.459,-.003).rotation.y=PI
 for(const s of [-1,1]){
  bar(bronze,s*1.295,.449,-.029,.119,2.464,.162)
  bar(brass,s*1.218,.449,-.054,.032,2.354,.13)
  for(let j=0;j<7;j++)bar(ink,s*(.984+.033*j),.456,-.031,.031,2.282,.016)
  for(const b of [-.497,.494,1.527])bar(brass,s*1.299,b,-.127,.134,.087,.039)
 }
 for(const b of [-.691,.694,1.6]){
  bar(petrol,0,b,-.088,2.623,.107,.151)
  bar(brass,0,b-.028,-.176,2.562,.021,.026)
 }
 box(zinc,0,-.768,-.109,2.82,.14,.405)
 for(let j=0;j<23;j++){
  const a=.318+.127*sin(j*.35)
  bar(j%3?0x724537:0x8a5438,0,1.503-j*.094,-.034,2.399,.083,.037,a)
 }
 for(const x of [-.85,.848])rod(brass,x,-.611,-.103,x,1.532,-.103,.009)
 const resin=new T.MeshPhysicalMaterial({color:0x396467,transparent:true,opacity:.61,roughness:.294,metalness:.12,depthWrite:false})
 mesh('Smoked glass',new T.PlaneGeometry(2.387,2.212),resin,0,.452,-.121).rotation.y=PI
 const crescent=own(new T.MeshBasicMaterial({color:0xffefc4}))
 const arc=mesh('Broken crescent',new T.TorusGeometry(.184,.0056,7,96,PI*1.804),crescent,0,0,-.131)
 arc.rotation.z=.422
 const second=mesh('Smaller imprint',new T.TorusGeometry(.119,.0048,7,96,PI*1.804),
  new T.MeshBasicMaterial({color:0xffbe93}),0,0,-.132)
 second.rotation.z=arc.rotation.z
 const chalk=own(new T.MeshBasicMaterial({transparent:true,opacity:.33,depthWrite:false}))
 put(sphere,chalk,ivory,.312,.018,-.135,.081,.087,.006,.08,0,.158)
 for(const [x,y,d,a] of [[.27,.078,.061,.194],[.296,.094,.079,.058],[.322,.094,.083,-.12],
  [.348,.082,.062,-.24],[.368,.022,.063,-.97]]){
  put(sphere,chalk,ivory,x,y,-.135,.016,d,.006,0,0,a)
 }
 sign(.339,.391,-.141,.343,.113,'206')
 // A narrow tin drawer runs out of the wall directly beneath the number.
 box(ink,.339,-.483,-.163,.756,.144,.086)
 const drawer=group('Supper tray',.339,-.52,-.232,pane)
 parent=drawer
 bar(steel,0,.018,-.194,.673,.026,.376)
 for(const s of [-1,1])bar(zinc,s*.328,.043,-.194,.02,.053,.376)
 bar(zinc,0,.035,-.384,.71,.114,.023)
 bar(brass,0,.035,-.401,.243,.036,.026)
 parent=pane
 for(let i=0;i<122;i++){
  const a=.428+rand()*5.63,r=.184+.027*(rand()-.5)
  put(sphere,crescent,ivory,r*cos(a),r*sin(a),-.132,.002+rand()*.012,.0025,.002,0,0,a+H)
 }
 for(let i=0;i<163;i++){
  const x=rand()*2.269-1.129,y=rand()*2.062-.568,d=.003+.016*rand()**3
  put(sphere,metal,steel,x,y,-.132,d,d*(1.02+rand()),d*.51)
 }
 const sashLight=lamp(0xff9938,.012,.692,-.662,2.42,4.249)
 parent=root
 // All lettering is one static atlas. UV rows face the audience, including
 // the legends on the inner edge of the moving control box.
 const canvas=globalThis.document?.createElement?.('canvas')
 if(canvas){canvas.width=768;canvas.height=labels.length*96}
 const ctx=canvas?.getContext('2d')
 if(ctx){
  const texture=own(new T.CanvasTexture(canvas))
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const paint=own(new T.MeshBasicMaterial({map:texture}))
  for(const [i,{x,y,z,w,h,text,yaw,parent:p}] of labels.entries()){
   const top=i*96,width=Math.min(768,Math.round(96*w/h))
   ctx.fillStyle='#102329';ctx.fillRect(0,top,768,96)
   ctx.fillStyle='#ffe7b3';ctx.font='bold 66px monospace'
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.save();ctx.translate(width/2,top+51)
   ctx.scale(Math.min(2.83,.91*width/ctx.measureText(text).width),1)
   ctx.fillText(text,0,0);ctx.restore()
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let k=0;k<4;k++)uv.setXY(k,uv.getX(k)*width/768,1-(i+1-uv.getY(k))/labels.length)
   const words=mesh(text,g,paint,x,y,z+.014*cos(yaw),p)
   words.rotation.y=yaw
   if(text==='206')words.scale.x=-1
  }
 }
 root.userData.labels=labels.map(s=>s.text)
 for(const {g,m,parent:p,data} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,data.length))
  mesh.name=p.name+' / '+g.type
  for(const [i,[matrix,c]] of data.entries()){
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)
  }
  p.add(mesh)
 }
 batches.clear()
 // The rear weather field is optional. The city has its own weather,
 // while the stand-alone chapter only needs the volume over these steps.
 const sky={clock:{value:0},snow:{value:0},wind:{value:.62}}
 function fall(flakes){
  const pos=[],trail=[]
  for(let i=0;i<(flakes?926:1750);i++){
   const x=rand()*10.86-4.93,y=rand(),z=-rand()*13.96
   for(let j=0;j<(flakes?1:2);j++){pos.push(x,y,z);trail.push(j)}
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('tail',new T.Float32BufferAttribute(trail,1))
  const m=own(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:sky,
   vertexShader:`
    uniform float clock,snow,wind;
    attribute float tail;
    varying float fade;
    void main(){
     vec3 p=position;
     float a=fract(p.y-clock*mix(.826,.09,snow));
     p.y=a*16.+tail*.246;
     p.x+=wind*(a-.5)+tail*.056+snow*.159*sin(2.26*clock+126.*p.x);
     vec4 v=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*v;
     gl_PointSize=clamp(13./max(1.,-v.z),1.,6.);
     fade=smoothstep(.68,2.56,-v.z)*(.211+.45*snow-.13*tail);
     if(p.z> -4.22&&p.y<8.02)fade=0.;
    }`,
   fragmentShader:`
    varying float fade;
    void main(){
     gl_FragColor=vec4(.63,.82,.98,fade);
     #include <colorspace_fragment>
    }`}))
  const obj=flakes?new T.Points(g,m):new T.LineSegments(g,m)
  obj.name=flakes?'Rear snow':'Rear rain'
  obj.frustumCulled=false;root.add(obj);return obj
 }
 const rain=fall(false),snow=fall(true)
 const clamp=(x,scale=1)=>Number.isFinite(x)?Math.max(0,Math.min(scale,x)):0
 let closed=false,opened=null
 function step(t,{weather=0,height=0,door=1,level=0,signal=0,lit=false,double=false,tray=false,gone=false,precipitation=false}={}){
  if(closed)return
  const h=clamp(height,2),at=Number.isInteger(level)&&abs(h-level)<.00001?level:-1
  const d=at===-1?0:clamp(door)
  car.position.y=h*4
  for(const g of gates)g.parent.position.x=C+g.s*(.545+(g.id==='car'||at===g.id?1.079*d:0))
  for(let i=0;i<3;i++){
   beacons[i].visible=i===at&&d>.99
   lights[i].color.setHex(hues[i]).multiplyScalar(i+1===signal?1.17+.425*sin(t*15):.059)
  }
  ringer.rotation.z=signal?.138*sin(16*t):0
  if(gone)coat.position.set(-.286,10.089,-.493)
  else coat.position.set(-3.287,6.089,-.41)
  coat.rotation.z=(weather===2?.029:.006)*sin(t*1.88)
  second.visible=!!double
  if(!tray)opened=null
  else if(opened===null||t<opened)opened=t
  const slide=opened===null?0:clamp((t-opened)/.628)
  drawer.scale.z=.083+.917*slide*slide*(3-2*slide)
  backing.color.setHex(lit?0xffbe6b:0x8a7353)
  crescent.color.setHex(lit?0xfff4c9:0xaed2c9)
  sashLight.intensity=lit?3.17:.28
  bellLight.intensity=4.47+(signal?.738:0)
  cabLight.intensity=3.62+.297*sin(h*PI*2)+.29*sin(t*1.484)
  cabRim.intensity=3.641+.306*sin(t*.6)
  rain.visible=!!precipitation&&(weather===0||weather===2)
  snow.visible=!!precipitation&&weather===3
  sky.clock.value=t;sky.snow.value=weather===3?1:0;sky.wind.value=weather===2?1.41:.48
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent();root.clear()
  for(const o of resources)o.dispose()
  resources.clear()
 }
 step(0)
 return {root,step,dispose}
}
