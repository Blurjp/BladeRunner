// Cab 119 and East Tide Night School.
// Distances are metres. The cabin translates as a rigid unit. Foam,
// propellers and the flexible skirt can move without tilting the floor.
import * as T from 'three'
export const origin85=[188,.155,24.38]
const [X,Y,Z]=origin85,travel=22,mooring=30,water=-1.94-Y
function shot([a,b,c],[d,e,f],width,height){
 return {eye:[X+a,Y+b,Z+c],target:[X+d,Y+e,Z+f],width,height}
}
// For the first two shots translate both vectors by 22 * progress in Z.
// The remaining three are world coordinates on the stationary pontoon.
export const shots85={
 meter85:shot([-.461,1.497,2.117],[-1.48,1.28,2.2],.914,.646),
 jump85:shot([.404,1.473,5.706],[1.48,.991,5.8],1.046,1.011),
 rack85:shot([-1.981,1.584,33.439],[-3.25,1.372,33.3],1.19,1.016),
 booth85:shot([1.998,1.611,33.225],[3.25,1.166,33.3],1.18,.841),
 desk85:shot([.038,1.759,38.009],[0,.922,38.966],1.134,.903)
}
const PI=Math.PI,H=PI/2,tau=2*PI,B=[-1,1],{sin,cos}=Math
const ink=0x101822,iron=0x27353e,steel=0x5d747c,silver=0xb2bcbc,
 brass=0xba864b,gold=0xf3c26a,walnut=0x482822,honey=0x9b5736,oak=0x714332,
 sea=0x164c51,green=0x36635a,deep=0x10333d,mint=0x77988d,rust=0x993727,
 orange=0xc35b30,plaster=0xa19881,linen=0xd3c1a0,cream=0xf5dfb4,pearl=0xf5efd7,
 red=0xcd442a,blue=0x345b7b,cold=0xa0e3f5,warm=0xffca79
const clamp=x=>Math.max(0,Math.min(x,1)),smooth=x=>x*x*(3-2*x)

const slugs={
 0:['0020240400'],1:['011014','0424'],2:['002022020424'],3:['00202404','0222'],
 5:['200002222404'],6:['200004242202'],7:['002004'],8:['0020240400','0222'],9:['2420000222'],
 4:['000222','2024'],A:['0401102124','0323'],B:['0004','0010211202','12231404'],
 C:['20000424'],D:['00041423211000'],E:['20000424','0222'],I:['0020','1014','0424'],
 P:['0400202202'],R:['0400202202','1224'],T:['0020','1014']
}

Object.assign(slugs,{
 F:['040020','0222'],G:['200004242212'],H:['0004','2024','0222'],
 L:['000424'],M:['0400122024'],N:['04002420'],O:['0020240400'],
 S:['200002222404'],U:['00042420'],W:['0004122420'],Y:['001220','1214'],
 X:['0024','0420'],V:['0002142220'],'/':['0420']
})
const teal=0x1d6a73,signal=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39
export function ferry85(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Cab 119 and East Tide';root.position.set(...origin85)
 const own=o=>(pool.add(o),o)
 function group(name,x=0,y=0,z=0,parent=root){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function target(name,site,p,x,y,z,a=PI){
  const g=group(name,x,y,z,p)
  g.rotation.y=a;g.userData.site=site;return g
 }
 function surface(name,r,m=0){
  const mat=own(new T.MeshStandardMaterial({roughness:r,metalness:m}))
  mat.name=name;return mat
 }
 function shine(name,opacity=1){
  const m=own(new T.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1}))
  m.name=name;return m
 }


 const boat=group('Cab 119'),school=group('East Tide Night School',0,0,mooring)
 const stone=surface('Scuffed composite',.57,.083),wood=surface('Ash and oak',.469,.053),
 metal=surface('Warm alloy',.343,.591),enamel=surface('Marine enamel',.237,.143),cotton=surface('Wool and canvas',.93)
 const wash=shine('Glass wash',.109),bulb=shine('Running lights'),
 cabin=shine('Cabin filaments'),windows=shine('School lights'),signalPair=shine('Signal lights'),
 transmitter=shine('Desk transmitter'),meterGlow=shine('Meter scale')
 const buttons=['Before','Now','After'].map(s=>shine(s+' lamp'))
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Old glazing';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=boat,seed=11985
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function add(g,m,c,x,y,z,w,h,d,p=0,a=0,r=0){
  const id=g.id+'/'+parent.id+'/'+m.id
  if(!sets.has(id))sets.set(id,{parent,g,m,rows:[]})
  o.position.set(x,y,z)
  if(p?.isQuaternion)o.quaternion.copy(p)
  else o.rotation.set(p,a,r,'YXZ')
  o.scale.set(w,h,d);o.updateMatrix()
  sets.get(id).rows.push([o.matrix.clone(),new T.Color(c)])
 }
 const box=(c,x,y,z,w,h,d,m=stone,...a)=>add(cube,m,c,x,y,z,w,h,d,...a)
 const rod=(c,x,y,z,d,h,m=metal,...a)=>add(cylinder,m,c,x,y,z,d,h,d,...a)
 const taper=(c,x,y,z,d,h,m=enamel,...a)=>add(cone,m,c,x,y,z,d,h,d,...a)
 const ball=(c,x,y,z,w,h,d,m=cotton,...a)=>add(sphere,m,c,x,y,z,w,h,d,...a)
 const loop=(c,x,y,z,d,m=metal,...a)=>add(ring,m,c,x,y,z,d,d,d,...a)
 function line(c,w,x,y,z,u,h,d,m=metal,square=false){
  v.set(u-x,h-y,d-z)
  const len=v.length()
  add(square?cube:cylinder,m,c,(x+u)/2,(y+h)/2,(z+d)/2,w,len,w,o.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 function type(word,c,x,y,z,size,m=metal){
  const q=size*.25
  for(const [j,char] of [...word].entries())for(const path of slugs[char]||[]){
   const u=k=>x+q*(3.19*(j-(word.length-1)/2)+Number(path[k])-1)
   const h=k=>y+q*(2-Number(path[k+1]))
   for(let k=2;k<path.length;k+=2)line(c,q*.441,u(k-2),h(k-2),z,u(k),h(k),z,m,true)
  }
 }

 // Local diffuse grain and contact falloff survive low shadow settings
 // and the headless build. No canvas or downloaded image is needed.
 function texture(size,colour){
  const bytes=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
   const x=(i%size+.5)/size,z=(Math.floor(i/size)+.5)/size
   const [c,a]=colour(x,z)
   bytes.set([c,c,c,a],i*4)
  }
  const map=own(new T.DataTexture(bytes,size,size,T.RGBAFormat))
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
 }
 wood.map=texture(128,(x,z)=>{
  const kink=.011*sin(tau*x)+.009*cos(4*tau*x+sin(tau*z))
  const band=sin((z+kink)*tau*14+1.58*sin(5*tau*z))
  return [210+17*band+rand()*24,255]
 })
 cotton.map=texture(64,(x,z)=>[213+23*rand()+14*sin(64*x*PI)*cos(64*z*PI),255])
 stone.map=texture(64,()=>[219+rand()*35,255])
 seed=11985
 const shade=shine('Contact falloff',.78)
 shade.map=texture(48,(x,z)=>[255,239*clamp(1-4*((x-.5)**2+(z-.5)**2))**2])
 const sheet=own(new T.PlaneGeometry())
 const shadow=(x,y,z,w,d)=>add(sheet,shade,0x100c14,x,y,z,w,d,1,-H)



 function axis(x,y,z,w=1,h=1,d=1){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();return o.matrix
 }
 function surfaceMesh(name,g,m,points,faces,colors=null){
  const shape=own(new T.BufferGeometry())
  shape.setAttribute('position',new T.Float32BufferAttribute(points,3))
  if(colors)shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  shape.setIndex(faces);shape.computeVertexNormals()
  const mesh=new T.Mesh(shape,m);mesh.name=name;mesh.receiveShadow=true
  if(g.userData.site)mesh.userData.site=g.userData.site
  g.add(mesh);return mesh
 }
 function stud(x,y,z,r=.018){
  rod(iron,x,y,z,r*1.16,r*.31,metal,H)
  rod(gold,x,y,z+r*.165,r,r*.22,metal,H)
  box(ash,x,y,z+r*.301,r*.71,r*.11,r*.045,metal,0,0,sin(x*11+z*17))
 }
 function slats(c,x,y,z,w,n,step,m=metal){
  for(let k=0;k<n;k++)box(c,x,y+step*k,z,w,step*.47,step*.76,m)
 }
 function path(c,w,points,m=metal,square=false){
  for(let i=1;i<points.length;i++)line(c,w,...points[i-1],...points[i],m,square)
 }
 // Folded, welded sections. A dark bumper runs around the flare of
 // the hull. Its profile narrows at the ends so the seals meet flush.
 const skirt=group('Air cushion',0,0,0,boat)
 const frames=[[.024,1.868],[.513,2.131],[1.26,2.261],[2.37,2.294],
  [4,2.299],[5.68,2.286],[6.828,2.247],[7.49,2.078],[7.976,1.876]]
 function hull(g,profile){
  const p=[],ix=[],col=[]
  const vertex=([z,r],[y,dr],s)=>[s*(r+dr),y,z]
  function plate(c,...poly){
   const j=p.length/3,v=new T.Color(c).toArray()
   for(const point of poly){p.push(...point);col.push(...v)}
   ix.push(j,j+1,j+2,j,j+2,j+3)
  }
  for(let k=1;k<profile.length;k++){
   const a=profile[k-1],b=profile[k]
   for(let j=1;j<frames.length;j++)for(const s of B){
    const l=frames[j-1],r=frames[j]
    plate(b[2],vertex(l,a,s),vertex(l,b,s),vertex(r,b,s),vertex(r,a,s))
   }
   for(const end of [frames[0],frames.at(-1)])
    plate(b[2],vertex(end,a,1),vertex(end,b,1),vertex(end,b,-1),vertex(end,a,-1))
  }
  for(const p of [profile[0],profile.at(-1)])for(let j=1;j<frames.length;j++){
   const l=frames[j-1],r=frames[j]
   plate(ink,vertex(l,p,-1),vertex(l,p,1),vertex(r,p,1),vertex(r,p,-1))
  }
  const coat=surface('Vitreous gel coat',.344,.177)
  coat.side=T.DoubleSide;coat.vertexColors=true
  surfaceMesh('Rail to chine',g,coat,p,ix,col)
 }
 hull(boat,[[-1.689,-.382],[-1.497,-.127,sea],[-1.354,-.096,ink],
  [-1.291,-.11,orange],[-.711,-.037,teal],[-.423,-.006,plaster],
  [-.374,0,ink],[-.253,-.069,iron],[-.161,-.143,orange],[-.044,-.166,deep]])
 hull(skirt,[[-2.372,-.357],[-2.164,-.131,ink],[-2.01,-.009,iron],
  [-1.839,-.004,0x1d282c],[-1.679,-.041,ink],[-1.558,-.164,ash],[-1.495,-.191,ink]])
 const fans=[]
 for(const s of B){
  parent=skirt
  for(let j=0;j<25;j++){
   const z=.119+j*.32
   const i=frames.findIndex(a=>a[0]>=z)
   const a=frames[i-1],b=frames[i],r=a[1]+(z-a[0])/(b[0]-a[0])*(b[1]-a[1])
   box(ink,s*(r-.028),-1.879,z,.057,.481,.044,stone)
  }
  parent=boat
  for(let j=1;j<frames.length;j++){
   const a=frames[j-1],b=frames[j]
   for(const y of [-1.378,-.388])line(steel,.052,s*(a[1]-.031),y,a[0],s*(b[1]-.031),y,b[0])
  }
  for(let k=0;k<11;k++){
   const z=1.622+.478*k
   box(ink,s*2.213,-.886,z,.063,.752,.097,metal,.167)
   box(orange,s*2.251,-.576,z,.019,.093,.088,enamel)
   box(rust,s*2.249,-.705,z+.021,.021,.051+.245*rand(),.018,enamel)
  }
  // Two shrouded side fans, spoke guards fixed to the hull.
  for(const z of [1.33,6.65]){
   rod(ink,s*2.122,-.968,z,1.036,.197,metal,0,0,H)
   loop(orange,s*2.229,-.968,z,.904,enamel,0,H)
   loop(steel,s*2.237,-.968,z,.793,metal,0,H)
   for(let j=-3;j<=3;j++)box(silver,s*2.263,-.968+j*.104,z,.031,.027,.79-.037*j*j,metal)
   rod(gold,s*2.27,-.968,z,.217,.038,metal,0,0,H)
   const fan=group('Lift fan',s*2.236,-.968,z,boat);fans.push(fan)
   parent=fan
   for(let k=0;k<7;k++){
    const a=k*tau/7
    box(steel,0,.237*cos(a),.237*sin(a),.017,.297,.102,metal,a+.33)
   }
   parent=boat
  }
 }

 // Warm non-slip passenger deck with a continuous axis through both
 // portals. No animated object controls the floor or the player's height.
 box(iron,0,-.066,4,4.34,.128,8,metal)
 for(let k=0;k<16;k++)box(k%3?glaze:steel,0,-.016,.25+k*.5,4.237,.032,.497)
 for(const s of B){
  box(cream,s*1.151,.001,4,.034,.002,7.901)
  for(let j=0;j<28;j++)box(ink,s*1.084,.001,.296+j*.275,.017,.002,.156)
  box(sea,s*2.181,.356,4,.18,.763,7.809,enamel)
  box(iron,s*2.171,.776,4,.147,.151,7.833,metal)
  box(iron,s*2.052,2.574,4,.246,.418,7.809,metal)
  box(cream,s*2.204,.433,4,.125,.275,7.722,enamel)
  box(orange,s*2.19,.646,4,.122,.072,7.751,enamel)
  box(cold,s*2.166,1.603,4,.033,1.523,7.697,glass,0,0,s*.076)
  for(const u of [.856,2.361]){
   box(brass,s*(u<1?2.12:1.93),u,4,.042,.052,7.733,metal)
   box(warm,s*(u<1?2.109:1.938),u+.053,4,.034,.022,7.701,cabin)
  }
  for(let j=0;j<7;j++){
   const z=.225+j*1.257
   box(ink,s*2.143,1.61,z,.173,1.733,.085,metal,0,0,s*.076)
   box(steel,s*2.205,1.614,z,.053,1.721,.106,metal,0,0,s*.076)
   if(j%2===1){
    box(teal,s*1.99,.793,z,.233,.2,.141,enamel)
    line(silver,.036,s*1.92,.802,z,s*1.81,2.511,z)
   }
  }
  for(const z of [.573,7.427]){
   const g=group('Marine licence',s*2.273,.422,z,boat)
   g.rotation.y=s*H;parent=g;type('119',ink,0,0,.001,.198,enamel)
   parent=boat
  }
  for(const z of [1.156,3.13,4.914,6.871]){
   box(ink,s*1.94,2.583,z,.107,.144,1.559,metal)
   box(warm,s*1.877,2.598,z,.023,.049,1.429,cabin)
  }
  box(ink,s*1.455,2.749,4,.122,.101,7.755,metal)
  box(gold,s*1.455,2.679,4,.031,.028,7.701,metal)
 }
 box(0xadb5aa,0,2.867,4,4.354,.134,7.993)
 box(teal,0,2.968,4,4.521,.141,7.899,enamel)
 for(const s of B){
  box(orange,s*2.198,2.812,4,.105,.057,7.893,enamel)
  box(iron,s*1.473,3.123,4,.332,.221,6.841,metal)
  for(const z of [.831,2.894,5.232,7.183])rod(steel,s*1.468,3.268,z,.093,.281)
  box(silver,s*1.468,3.427,4,.058,.061,6.503,metal)
  box(s<0?0xfe4728:0x56ffbc,s*2.101,3.083,7.816,.199,.107,.172,bulb)
 }
 for(let k=0;k<5;k++){
  const z=.925+1.531*k
  box(steel,0,2.78,z,2.417,.039,.248,metal)
  box(warm,0,2.751,z,1.952,.019,.118,cabin)
 }
 box(iron,0,3.096,3.731,1.599,.134,4.514,metal)
 for(let j=0;j<12;j++)box(steel,0,3.192,1.729+j*.341,1.371,.047,.183,metal,.121)
 rod(ink,0,3.26,6.849,.284,.453)
 rod(silver,0,3.896,6.849,.099,.875)
 box(silver,0,4.234,6.849,1.041,.06,.121,metal)
 for(const s of B)rod(s<0?warm:cold,s*.457,4.323,6.849,.103,.157,bulb)
 const radar=group('Range finder',0,3.815,6.849,boat)
 parent=radar
 box(cream,0,0,0,1.131,.137,.229,enamel)
 box(iron,0,.073,0,.942,.025,.169)
 const straps=group('Loop handles',0,2.641,4,boat)
 parent=straps
 for(const s of B)for(const z of [-2.869,-1.002,.977,2.977]){
  const x=1.513*s
  box(iron,x,-.174,z,.037,.344,.019,cotton)
  box(brass,x,-.022,z,.053,.045,.03,metal)
  loop(orange,x,-.422,z,.14,enamel,0,H)
  box(silver,x,-.337,z,.032,.056,.025,metal)
 }
 const doors=[]
 for(const end of [0,1]){
  const name=end?'Bow':'Stern'
  const portal=group(name+' portal',0,0,end?7.855:.145,boat)
  portal.rotation.y=end?0:PI;parent=portal
  for(const s of B){
   box(deep,s*1.559,1.366,0,1.079,2.734,.191,enamel)
   box(steel,s*1.027,1.213,0,.052,2.426,.224,metal)
   box(deep,s*1.562,1.291,.103,.963,2.31,.034,enamel)
   box(orange,s*1.56,.617,.123,.947,.094,.017,enamel)
   box(ink,s*1.549,1.59,.129,.634,.875,.021)
   box(0x5b8190,s*1.549,1.59,.142,.58,.821,.004,metal)
   box(s<0?gold:cold,s*1.06,1.372,.121,.039,1.771,.017,signalPair)
   box(s<0?gold:cold,s*1.068,1.516,-.115,.046,1.58,.018,signalPair)
   for(let j=0;j<6;j++)box(iron,s*1.483,.263+j*.035,.126,.53,.021,.031,metal)
   box(ink,s*1.82,2.438,.111,.31,.174,.053,metal)
   box(warm,s*1.82,2.438,.141,.237,.089,.006,bulb)
   const leaf=group(name+(s<0?' left leaf':' right leaf'),.5*s,0,-.155,portal)
   doors.push({s,leaf,end});parent=leaf
   box(steel,0,.329,0,.999,.658,.054,metal)
   box(iron,0,2.191,0,.999,.357,.054,metal)
   box(cold,0,1.336,0,.998,1.391,.017,glass)
   for(const u of B){
    box(teal,u*.474,1.179,0,.053,2.36,.078,enamel)
    box(cream,0,1.137,u*.026,.991,.044,.009,enamel)
    box(orange,0,.514,u*.034,.981,.073,.016,enamel)
    box(ink,0,1.193,u*.029,.985,.017,.009,enamel)
   }
   parent=portal
  }
  box(ink,0,2.573,0,2.434,.405,.202,metal)
  box(0x452b23,0,2.568,.105,1.759,.367,.02,enamel)
  type('CAB 119',warm,0,2.57,.123,.235,bulb)
  box(steel,0,2.391,-.146,4.159,.084,.097,metal)
  box(silver,0,.003,0,2,.006,.239,metal)
  for(const s of B)box(warm,s*.877,.007,0,.036,.004,.202,cabin)
 }
 // Carved corner seats keep the centre clear, including at the helm.
 parent=boat
 function bench(s,z,n){
  const x=s*1.782
  box(iron,x,.242,z,.603,.404,n*.581,metal)
  box(orange,x,.425,z,.716,.064,n*.594,enamel)
  shadow(x,.008,z,1.008,n*.813)
  for(let j=0;j<n;j++){
   const d=z+(j-(n-1)/2)*.586
   box(deep,x,.503,d,.633,.135,.578,cotton)
   box(teal,s*2.008,.792,d,.132,.631,.578,cotton,0,0,-s*.044)
   box(honey,s*1.938,1.063,d,.021,.034,.572,wood)
   for(const y of [.608,.827,.96])ball(ink,s*1.932,y,d,.027,.029,.027,metal)
   box(orange,s*1.45,.492,d+.211,.074,.081,.044,enamel)
  }
 }
 bench(-1,4.665,4);bench(1,1.513,3);bench(1,6.999,2)
 // Slim operator console ahead, leaving a standing position just aft.
 box(ink,-1.687,.821,7.602,.799,.298,.319,metal)
 box(steel,-1.69,1.001,7.627,.78,.127,.302,metal,-.127)
 for(let j=0;j<3;j++){
  const x=-1.934+.244*j
  box(ink,x,1.092,7.637,.207,.041,.19)
  box(j===1?gold:cold,x,1.117,7.636,.172,.013,.139,bulb)
 }
 box(iron,-1.692,.436,7.628,.187,.752,.213,metal)
 for(const s of B){
  box(s<0?orange:teal,s*2.026,1.116,4.28,.114,.417,.283)
  line(silver,.037,s*1.88,1.092,4.43,s*1.88,1.093,4.12)
 }
 // Double-ended mechanical fare recorder with a moveable pointer and
 // a rolled street ticket. Local +Z is the passenger-facing side.
 const meter=target('Cab fare meter','meter85',boat,-1.48,1.28,2.2,H)
 parent=meter
 rod(iron,0,-.683,-.143,.089,1.153)
 rod(steel,0,-1.251,-.143,.34,.054)
 rod(brass,0,-.461,-.143,.119,.174)
 box(ink,0,-.051,-.106,.68,.463,.246,metal)
 box(orange,0,-.059,.017,.657,.441,.049,enamel)
 box(iron,0,-.055,.043,.606,.405,.014,metal)
 box(0x472b1a,0,.049,.059,.524,.122,.024)
 type('CAB 119',signal,0,.053,.083,.079,meterGlow)
 for(const s of B)for(const u of B)stud(s*.281,-.051+u*.177,.057)
 box(cream,0,-.077,.057,.534,.078,.012,enamel)
 for(let j=-20;j<=20;j++){
  const x=.0125*j
  box(j%5?ink:rust,x,-.077,.066,.0021,j%5?.023:.052,.006,enamel)
 }
 const pendulum=group('Fare index',0,-.076,.071,meter)
 parent=pendulum
 box(red,0,0,0,.011,.069,.008,enamel)
 box(brass,0,-.047,.005,.031,.016,.016,metal)
 parent=meter
 box(ink,-.064,-.179,.064,.357,.038,.051)
 box(cream,-.064,-.23,.092,.158,.107,.004,cotton,.18)
 for(let j=0;j<4;j++)box(ink,-.076,-.209-.013*j,.094+.002*j,.091-j*.011,.004,.004,cotton)
 rod(brass,.209,-.182,.087,.099,.049,metal,H)
 rod(ink,.209,-.182,.115,.079,.015,metal,H)
 box(gold,.211,-.162,.125,.006,.023,.005,metal)
 rod(brass,.321,-.07,-.064,.071,.087,metal,0,0,H)
 line(honey,.039,.362,-.071,-.068,.362,.134,-.063,wood)
 ball(rust,.362,.163,-.063,.074,.071,.072,enamel)
 // The starboard seat is latched upright, with two clips on the strap.
 const seat=target('Jump seat','jump85',boat,1.48,1.008,5.8,-H)
 parent=seat
 box(iron,0,-.327,-.449,.709,1.241,.351,metal)
 box(walnut,0,.011,-.253,.832,.889,.139,wood)
 box(blue,0,.005,-.152,.806,.858,.133,cotton)
 for(let j=-3;j<=3;j++){
  box(0x507893,.098*j,.01,-.079,.086,.812,.038,cotton)
  box(orange,.098*j,-.221,-.051,.031,.008,.008,cotton)
 }
 for(const s of B){
  box(iron,s*.376,-.004,-.133,.057,.96,.249,metal)
  rod(brass,s*.375,-.367,.004,.076,.037,metal,H)
  box(ink,s*.271,.005,-.047,.051,.856,.023,cotton)
  box(steel,s*.271,.29,-.026,.068,.081,.026,metal)
  box(gold,s*.14,.151,-.018,.038,.075,.051,metal)
 }
 box(walnut,0,-.441,-.025,.733,.039,.231,wood)
 box(warm,0,.435,-.073,.582,.021,.061,enamel)

 // School: a floating timber hall on two concrete pontoons. The short
 // overhang stays above the cab roof and the sill meets the moving deck.
 parent=school
 box(iron,0,-.431,5.5,12,.851,11,metal)
 for(const s of B){
  box(glaze,s*4.108,-1.602,5.5,3.467,1.971,10.874)
  box(iron,s*5.922,-1.258,5.5,.113,1.503,10.927)
  for(const y of [-1.934,-1.774,-.462])box(orange,s*5.997,y,5.5,.034,.067,10.862,enamel)
  for(let j=0;j<10;j++){
   const d=.611+j*1.083
   box(ink,s*5.994,-1.001,d,.107,1.919,.098,metal)
   loop(ink,s*6.038,-1.166,d,.77,enamel,0,H)
   loop(steel,s*6.039,-1.166,d,.57,metal,0,H)
  }
  box(iron,s*3.492,-.623,.071,4.923,1.12,.125,metal)
  box(orange,s*3.453,-.596,.011,4.722,.114,.021,enamel)
  for(let k=0;k<6;k++){
   const x=s*(1.51+k*.733)
   box(ink,x,-1.136,.093,.264,2.03,.172,metal)
   line(steel,.055,x,-1.481,.16,x,-.723,1.366)
  }
 }
 // Recessed pools of amber in the upper school windows. A perforated
 // blind scatters their light across the brass jambs at night.
 const transoms=group('Late classroom windows',0,0,0,school)
 parent=transoms
 for(const s of B)for(let j=0;j<7;j++){
  const x=s*(1.435+j*.681)
  box(0xffaf55,x,2.431,.184,.594,.321,.027,windows)
  for(let k=0;k<4;k++)box(iron,x,2.298+.081*k,.161,.612,.02,.011,metal)
 }
 parent=school
 // A clear, level floor and exposed ceiling beams. The painted circular
 // pattern is worn linoleum, flush with the floor, not a raised step.
 for(let j=0;j<30;j++){
  const z=.1833333333+j*11/30
  box(j%4?0x845940:0x71513f,0,-.039,z,12,.078,.364,wood)
  for(let i=-2;i<=2;i++)box(walnut,i*2.223+(j%3-.94)*.683,.0007,z,.009,.001,.358,wood)
 }
 box(deep,0,.002,5.538,3.361,.002,9.136,cotton)
 for(const s of B){
  box(linen,s*1.589,.0037,5.546,.039,.001,9.017,cotton)
  box(orange,s*1.493,.0037,5.546,.019,.001,9.017,cotton)
 }
 const circle=own(new T.RingGeometry(.478,.5,52))
 for(const d of [.784,1.891,2.098])add(circle,stone,linen,0,.005,5.319,d,d,1,-H)
 for(let j=0;j<16;j++){
  const a=tau*j/16
  box(j%4?linen:gold,.756*sin(a),.005,5.319+.756*cos(a),.032,.001,j%4?.219:.328,wood,0,a)
 }
 box(cream,0,3.881,5.5,12,.162,11)
 box(sea,0,4.005,5.5,12,.111,11,metal)
 for(const s of B){
  const x=5.827*s
  box(sea,x,.539,5.5,.325,1.078,11,wood)
  box(walnut,x,3.537,5.5,.325,.527,11,wood)
  box(cold,x,2.15,5.5,.039,2.237,10.967,glass)
  for(const y of [1.071,2.72,3.246])box(oak,x,y,5.5,.345,.083,10.998,wood)
  for(let k=0;k<13;k++){
   const z=.164+k*.889
   box(steel,x,2.176,z,.272,2.186,.059,metal)
   if(k%3===0){
    box(ink,s*5.932,1.946,z,.121,3.851,.142,metal)
    box(warm,s*5.997,1.952,z,.014,2.994,.038,windows)
   }
  }
  // Wide sidelights allow a first look into the hall from the launch.
  box(teal,3.485*s,.693,.132,4.969,1.386,.264,enamel)
  box(deep,3.489*s,3.253,.131,4.978,1.192,.262,enamel)
  box(cold,s*3.488,1.99,.129,4.788,.052,1.367,glass,H)
  for(let j=0;j<8;j++){
   const x=s*(1.09+j*.681)
   box(iron,x,2.011,.134,.056,1.374,.253,metal)
   box(honey,x,.71,.016,.081,1.13,.04,wood)
  }
  for(const y of [.147,1.357,2.679])box(silver,3.485*s,y,.026,4.967,.048,.049,metal)
  box(iron,s*1.105,1.474,.135,.21,2.941,.257,metal)
  box(s<0?gold:cold,s*1.071,1.365,.004,.068,2.376,.008,signalPair)
  box(s<0?gold:cold,s*1.081,1.336,.278,.068,2.413,.037,signalPair)
 }
 box(ink,0,3.323,.121,2,.954,.238,metal)
 box(brass,0,2.84,.129,2,.024,.255,metal)
 const marquee=group('School marquee',0,3.419,.036,school)
 marquee.rotation.y=PI;parent=marquee
 box(iron,0,0,0,8.536,.706,.043,metal)
 box(deep,0,0,.021,8.294,.625,.022,enamel)
 type('EAST TIDE NIGHT SCHOOL',warm,0,0,.038,.393,windows)
 for(const s of B){
  box(brass,0,s*.299,.036,8.172,.026,.014,metal)
  for(let j=0;j<3;j++)box(gold,s*3.729,.083*(j-1),.038,.378,.026,.026,metal)
 }
 parent=school
 box(oak,0,1.845,10.859,11.992,3.734,.265,wood)
 box(iron,0,2.002,10.706,5.994,2.34,.059)
 box(green,0,2.002,10.666,5.861,2.197,.034)
 box(oak,0,.878,10.645,6.131,.095,.129,wood)
 for(let j=0;j<10;j++)box(0x719585,0,1.178+j*.195,10.643,5.523,.006,.008)
 const chalk=group('Sums in chalk',0,2.118,10.636,school)
 chalk.rotation.y=PI;parent=chalk
 // Long division and two chalk boats left by the last class.
 for(let j=0;j<3;j++){
  type(['168','24','7'][j],linen,-1.831+j*.109,.392-j*.366,.0126,.224,cotton)
 }
 box(linen,-1.727,-.149,.011,.693,.018,.012,cotton)
 for(const s of B){
  const x=1.113+s*.591,y=.011+s*.198
  path(cream,.021,[[x-.459,y,.015],[x-.269,y-.194,.015],[x+.233,y-.194,.015],[x+.429,y,.015],[x-.459,y,.015]],cotton,true)
  path(cream,.021,[[x,y,.015],[x,y+.499,.015],[x+.299,y+.065,.015],[x,y+.065,.015]],cotton,true)
 }
 parent=school
 for(const s of B){
  box(iron,s*4.367,1.965,10.698,1.833,2.144,.139,metal)
  box(plaster,s*4.367,1.965,10.639,1.726,2.041,.062)
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const x=s*4.367+(j-1)*.525,y=1.959+(i-1)*.622
   box(cream,x,y,10.588,.423,.519,.01,cotton,0,0,rand()*.14-.07)
   box([teal,orange,blue][(i+j)%3],x,y+.087,10.575,.311,.166,.014,cotton)
   for(let k=0;k<3;k++)box(honey,x,y-.057-k*.053,10.57,.171+rand()*.151,.011,.011)
   rod(red,x,y+.199,10.569,.041,.014,metal,H)
  }
 }
 // High copper conduit, vents, paper pennants and shaded pendants.
 for(let j=0;j<6;j++){
  const z=.671+j*1.918
  box(ink,0,3.708,z,11.803,.177,.115,metal)
  for(const s of B){
   const x=2.378*s
   rod(iron,x,3.394,z,.019,.498)
   taper(sea,x,3.102,z,.644,.229,enamel)
   rod(warm,x,2.973,z,.574,.043,windows)
   line(brass,.041,s*5.69,3.069,z,s*5.019,3.706,z)
  }
 }
 for(const x of [-.588,.588])box(brass,x,3.551,5.471,.083,.077,10.493,metal)
 for(let j=0;j<4;j++)box(steel,0,4.138,2.726+1.807*j,7.963,.135,1.344,metal,.048)
 for(const s of B){
  rod(deep,s*4.821,4.343,8.878,.822,.588)
  rod(brass,s*4.821,4.674,8.878,.954,.083)
  rod(steel,s*4.158,5.519,.815,.101,3.006)
  rod(red,s*4.158,7.063,.815,.134,.172,bulb)
 }
 const bunting=[]
 for(let k=0;k<2;k++){
  const z=2.206+5.328*k,g=group('Paper bunting',0,3.513,z,school)
  bunting.push(g);parent=g
  const ribbon=[],indices=[],rgb=[]
  for(let j=0;j<24;j++){
   const x=-5.412+j*.451,y=-.47*sin(PI*j/24),u=x+.451,v=-.47*sin(PI*(j+1)/24)
   line(honey,.012,x,y,0,u,v,0,cotton)
   const dx=.027+rand()*.046
   ribbon.push(x+dx,y,0,u-dx,v,0,x+.223,(y+v)/2-.243-rand()*.083,.047*rand())
   const rgb0=new T.Color([rust,linen,blue,orange,sea][(j+2*k)%5]).toArray()
   rgb.push(...rgb0,...rgb0,...rgb0);indices.push(j*3,j*3+1,j*3+2)
  }
  const mat=surface('Paper flags',.869);mat.side=T.DoubleSide;mat.vertexColors=true
  surfaceMesh('Class colours',g,mat,ribbon,indices,rgb)
 }

 // Lost property. A peg board sits in front of canvas pigeonholes.
 // The pair from the story has only one mesh, at one hook at a time.
 const rack=target('Lost property','rack85',school,-3.25,1.372,3.3,H)
 parent=rack
 box(walnut,0,-.277,-1.241,1.872,2.176,2.269,wood)
 box(oak,0,.014,-.086,1.82,1.476,.113,wood)
 box(deep,0,.003,-.019,1.79,1.191,.043,enamel)
 for(const s of B){
  box(teal,s*.846,-.204,-.072,.137,2.276,.154,enamel)
  box(brass,s*.826,-.197,.017,.036,2.201,.028,metal)
  for(let j=0;j<5;j++){
   const u=.206-.391*j
   box(walnut,s*.654,u,-.021,.328,.349,.072,wood)
   box(ink,s*.654,u,.021,.263,.311,.018)
   if(j!==1)for(let i=0;i<2;i++){
    const c=[blue,rust,green,linen][(i+j)%4]
    box(c,s*.654,u-.104+.088*i,.062,.251,.072,.112,cotton,0,0,.016*i)
    box(honey,s*.654,u-.094+.089*i,.122,.028,.057,.004,wood)
   }
   rod(gold,s*.654,u-.161,.059,.029,.016,metal,H)
  }
 }
 box(iron,0,.447,.03,1.507,.225,.075,metal)
 type('LOST PROPERTY',warm,0,.461,.08,.112,windows)
 box(brass,0,.324,.056,1.43,.017,.025,metal)
 for(let j=-9;j<=9;j++)for(let k=0;k<6;k++)
  rod(ink,j*.049,.169-k*.073,.006,.011,.01,metal,H)
 for(const x of [-.367,-.14,.14,.367]){
  rod(brass,x,.142,.055,.022,.12,metal,H)
  ball(gold,x,.142,.119,.043,.043,.038,metal)
  box(linen,x,.219,.018,.089,.046,.019,cotton)
  box(ink,x,.219,.029,.058,.004,.004)
 }
 box(honey,0,-.361,.036,.942,.041,.262,wood)
 box(cream,-.343,-.326,.049,.161,.022,.136,cotton,0,.154)
 box(rust,-.342,-.314,.051,.022,.003,.133,cotton,0,.154)
 for(let i=0;i<4;i++)rod(i%2?brass:blue,.284+.041*i,-.311,.069,.034,.071)
 box(iron,0,-.806,.054,.877,.768,.111,metal)
 for(let j=0;j<3;j++){
  box(sea,0,-.549-j*.245,.12,.789,.211,.05,enamel)
  box(brass,0,-.545-j*.245,.155,.141,.036,.026,metal)
 }
 parent=school
 shadow(-4.37,.011,3.3,3.711,2.831)
 // The gloves are knitted to different patterns. A darn in the cuff and
 // the loose red tie identify them again when they reach the jump seat.
 const pair=group('Mitten pair',0,0,.061,rack)
 pair.userData.site='rack85'
 const mittenMat=surface('Cable knit',.934)
 mittenMat.vertexColors=true;mittenMat.map=cotton.map;mittenMat.side=T.DoubleSide
 function mitten(s){
  const xs=s*.14
  const section=[[-.23,.014,.014],[-.224,.039,.018],[-.206,.059,.026],[-.167,.069,.033],
   [-.111,.074,.037],[-.063,.073,.039],[-.023,.066,.04],[.014,.055,.031],[.024,.053,.029]]
  const n=28,p=[],ix=[],rgb=[],uv=[]
  for(const [j,[y,w,d]] of section.entries())for(let i=0;i<=n;i++){
   const f=i/n,a=f*tau
   const rib=.0018*cos(14*a+.07*j)+.001*cos(7*a-2*j)
   p.push(xs+s*.12*y+(w+rib)*cos(a),y,(d+rib)*sin(a))
   const shade=new T.Color(s<0?0xbd5b32:0x1c6971).multiplyScalar(.918+.066*sin(5*a)+.08*cos(14*a))
   rgb.push(shade.r,shade.g,shade.b);uv.push(f,j/4)
   const k=j*(n+1)+i
   if(j&&i<n)ix.push(k-n-1,k,k+1,k-n-1,k+1,k-n)
  }
  const m=surfaceMesh(s<0?'Rust mitten':'Teal mitten',pair,mittenMat,p,ix,rgb)
  m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const colour=s<0?orange:teal
  ball(colour,xs+s*.067,-.066,.009,.061,.113,.056,cotton,0,0,s*.675)
  box(colour,xs,.052,0,.123,.091,.069,cotton)
  ball(colour,xs-.023*s,-.211,0,.078,.041,.052,cotton)
  for(let j=0;j<13;j++)box(j%3?colour:linen,xs-.055+.0092*j,.064,.036,.003,.067,.005,cotton)
  for(let j=0;j<3;j++)box(j===1?deep:linen,xs,.024+.011*j,.041,.116,.008,.007,cotton)
  for(let j=-2;j<=2;j++){
   const x=xs+j*.021
   box(cream,x,-.091,.042-.002*j*j,.013,.013,.003,cotton,0,0,.785)
   for(let k=0;k<4;k++)box(linen,x+s*.004*cos(k*PI),-.041-k*.011,.042-.002*j*j,.012,.003,.003,cotton,0,0,.39*s)
  }
  loop(red,xs,.116,0,.06,cotton)
 }
 parent=pair
 mitten(-1);mitten(1)
 path(red,.005,[[-.137,.097,.017],[-.078,.061,.063],[.003,.024,.075],[.096,.071,.059],[.14,.097,.013]],cotton)
 for(let j=0;j<4;j++)line(cream,.003,-.193+j*.009,.089,.044,-.179+j*.009,.061,.046,cotton)

 // The booth's felt baffles enclose a small three-message tape deck.
 const booth=target('Message booth','booth85',school,3.25,1.166,3.3,-H)
 parent=booth
 box(deep,0,-.672,-1.143,1.892,.94,2.388,wood)
 box(walnut,0,-.304,-1.112,1.916,.091,2.484,wood)
 box(iron,0,.261,-2.225,1.924,2.816,.148,metal)
 box(iron,0,1.362,-1.158,1.935,.109,2.313,metal)
 box(warm,0,1.303,-.694,1.396,.021,.084,windows)
 for(const s of B){
  box(cold,s*.936,.499,-1.091,.036,1.611,2.226,glass)
  box(teal,s*.936,.499,-.03,.052,1.681,.049,enamel)
  box(iron,s*.793,.041,-.486,.219,.645,.273,metal)
  for(let j=0;j<2;j++){
   rod(ink,s*.793,.197-.321*j,-.346,.168,.058,metal,H)
   loop(silver,s*.793,.197-.321*j,-.306,.161,metal)
  }
  for(let j=0;j<10;j++)box(j%3?blue:deep,s*.855,.5,-.879-.128*j,.115,1.516,.123,cotton,0,.35*s)
 }
 for(let j=0;j<12;j++)box(j%2?ash:ink,-.719+j*.129,.534,-2.117,.106,1.487,.159,cotton,0,rand()*.21)
 const deck=group('Three message recorder',0,0,0,booth)
 deck.rotation.x=-.336
 parent=deck
 box(iron,0,.044,-.107,.887,.53,.259,metal)
 box(teal,0,.044,.025,.865,.514,.021,enamel)
 box(ink,0,.146,.044,.786,.262,.03)
 box(walnut,0,-.096,.043,.803,.193,.031,wood)
 box(cream,0,-.164,.064,.763,.046,.015,cotton)
 const reels=[]
 for(const s of B){
  for(const k of B)stud(.414*s,.044+.231*k,.042,.013)
  const reel=group('Tape reel',s*.181,.149,.076,deck)
  reels.push(reel);parent=reel
  rod(silver,0,0,0,.225,.026,metal,H)
  rod(walnut,0,0,.013,s<0?.174:.14,.016,wood,H)
  rod(steel,0,0,.022,.082,.014,metal,H)
  rod(gold,0,0,.036,.034,.017,metal,H)
  for(let j=0;j<3;j++){
   const a=j*tau/3
   box(silver,.061*sin(a),.061*cos(a),.027,.026,.095,.013,metal,0,0,-a)
   rod(iron,.067*sin(a),.067*cos(a),.038,.017,.009,metal,H)
  }
  parent=deck
  rod(steel,s*.101,.042,.091,.024,.033,metal,H)
 }
 path(honey,.006,[[-.26,.133,.093],[-.107,.028,.093],[.107,.028,.093],[.25,.133,.093]],wood)
 const keys=['BEFORE','NOW','AFTER'].map((name,i)=>{
  const x=(i-1)*.253
  parent=deck
  type(name,ink,x,-.163,.076,.028,enamel)
  const g=group(name,x,-.069,.088,deck)
  g.userData={site:'booth85',index:i}
  parent=g
  box(steel,0,0,0,.211,.104,.051,metal)
  box(i===1?sea:iron,0,0,.035,.189,.086,.022,enamel)
  type(String(i+1),warm,0,0,.048,.048,buttons[i])
  box(cold,0,-.032,.049,.114,.006,.005,buttons[i])
  return g
 })
 parent=booth
 rod(iron,.494,-.236,-.016,.127,.041)
 path(brass,.019,[[.494,-.236,-.016],[.497,.163,-.013],[.466,.292,.018],[.414,.366,.057]])
 ball(iron,.409,.386,.065,.106,.136,.108,metal)
 for(let j=0;j<5;j++)box(silver,.41,.36+.012*j,.119,.066,.005,.006,metal)
 parent=school
 shadow(4.386,.011,3.3,3.694,2.748)

 // The teacher can still sit behind the desk. The counter stops short
 // of the recess at [1.27,10.04] and has no invisible rear wall.
 box(walnut,0,.804,9.106,4.862,.112,.929,wood)
 box(oak,0,.865,9.106,4.884,.029,.942,wood)
 box(brass,0,.815,8.642,4.769,.018,.008,metal)
 box(deep,0,.451,8.761,4.661,.611,.101,wood)
 for(const s of B){
  box(walnut,2.067*s,.399,9.102,.602,.792,.75,wood)
  for(let j=0;j<3;j++){
   box(oak,s*2.067,.185+j*.216,8.716,.532,.185,.033,wood)
   box(brass,s*2.067,.207+j*.216,8.692,.16,.043,.023,metal)
  }
  shadow(s*2.118,.014,9.07,1.017,1.558)
  for(let j=0;j<4;j++){
   box(j%2?blue:rust,s*1.91,.91+.056*j,9.075,.468,.051,.608,cotton,0,.021*sin(j))
   box(cream,s*1.91,.91+.056*j,9.065,.441,.041,.607,cotton,0,.021*sin(j))
  }
 }
 box(green,0,.883,9.049,1.407,.006,.735,wood)
 rod(ink,-1.119,.907,9.198,.338,.045)
 rod(brass,-1.119,1.186,9.198,.034,.567)
 line(brass,.026,-1.119,1.437,9.198,-.921,1.52,9.004)
 box(green,-.89,1.481,9.011,.444,.132,.224,enamel)
 box(warm,-.89,1.402,9.011,.406,.028,.202,windows)
 // A cloth-bound register on a sloped rest. A slight curl lifts the
 // page block from the binding and catches light along its outer edge.
 const desk=target('Attendance book','desk85',school,0,.927,8.996)
 desk.userData.title='EAST TIDE NIGHT SCHOOL'
 desk.rotation.order='YXZ';desk.rotation.x=-1.439
 parent=desk
 box(walnut,0,0,-.014,.743,.568,.021,wood)
 box(plum,0,0,0,.72,.556,.013,cotton)
 const pp=[],ff=[],cc=[]
 const curl=u=>.01+.015*sin(PI*u)+.006*u
 for(const s of B){
  for(let i=0;i<=16;i++){
   const u=i/16
   for(const y of [-.263,.263]){
    pp.push(.342*u*s,y,curl(u))
    const tint=new T.Color(0xf1d7a5).multiplyScalar(.76+.208*Math.sqrt(u))
    cc.push(tint.r,tint.g,tint.b)
   }
   const j=pp.length/3-2
   if(i)ff.push(j-2,j,j+1,j-2,j+1,j-1)
  }
  box(cream,.175*s,0,.01,.329,.529,.01,cotton)
  box(gold,s*.345,.251,.011,.026,.019,.013,metal)
  for(let j=0;j<10;j++){
   const y=.117-j*.036
   box(0x7c958e,s*.17,y,.034,.306,.0017,.002,cotton)
   if(j===9)continue
   const x=s*.174
   for(let k=0;k<7;k++){
    const len=.014+rand()*.017
    box(j===4?rust:ink,x+(k-3)*.037,y-.017,.035,len,.0023,.002,cotton,0,0,.07+rand()*.29)
   }
  }
  for(const x of [.06,.27])box(rust,x*s,-.04,.034,.0017,.319,.002,cotton)
 }
 const page=surface('Uncoated paper',.91)
 page.vertexColors=true;page.side=T.DoubleSide
 surfaceMesh('Paired attendance leaves',desk,page,pp,ff,cc)
 type('EAST TIDE',ink,-.173,.198,.034,.034,cotton)
 type('NIGHT SCHOOL',ink,.171,.198,.034,.031,cotton)
 type('ATTENDANCE',plum,0,.148,.039,.019,cotton)
 for(let j=0;j<6;j++)rod(brass,0,-.211+j*.062,.036,.013,.006,metal,H)
 loop(red,-.149,-.044,.04,.082,cotton)
 box(red,.233,-.102,.042,.018,.424,.004,cotton)
 // Transmitter and enamel tea service.
 const radio=group('School transmitter',.468,.893,8.943,school)
 parent=radio
 box(iron,0,.057,0,.185,.126,.291,metal)
 box(rust,0,.121,0,.165,.028,.266,enamel)
 rod(ink,0,.144,-.046,.122,.026,metal)
 ball(red,0,.173,-.046,.105,.072,.105,transmitter)
 box(red,0,.073,-.149,.127,.025,.007,transmitter)
 for(let j=0;j<4;j++)box(ink,0,.139,.047+j*.018,.098,.008,.009)
 line(brass,.007,.078,.144,.117,.078,.373,.117)
 const tea=group('Last cup of tea',-.476,.89,8.989,school)
 parent=tea
 rod(cream,0,.011,0,.191,.018,enamel)
 loop(teal,0,.02,0,.176,enamel,H)
 rod(cream,0,.086,0,.123,.132,enamel)
 rod(walnut,0,.153,0,.112,.003,wood)
 loop(teal,0,.154,0,.12,enamel,H)
 loop(cream,-.069,.09,0,.066,enamel)
 const vapour=shine('Steam',.203)
 const steam=group('Tea steam',0,.173,0,tea)
 parent=steam
 for(let j=0;j<7;j++)ball(cream,.014*sin(j*2),.026*j,.014*cos(j),.006+.004*j,.052,.011,vapour)

 // Broken highlights remain on the water, moving in the wake rather than
 // pitching the deck. Two angled streams clear the boarding sills.
 const froth=shine('Jet wash',.51),reflection=shine('Porthole reflection',.41)
 const wake=group('Cab wake',0,water+.029,0,boat)
 const spray=own(new T.InstancedMesh(cube,froth,176))
 spray.name='Jet ripples';spray.frustumCulled=false;wake.add(spray)
 for(let i=0;i<spray.count;i++)spray.setColorAt(i,new T.Color(i%4?0xa1cdcf:cream))
 const poolLight=group('Wake reflections',0,0,0,wake)
 parent=poolLight
 for(const s of B)for(let k=0;k<79;k++){
  const z=rand()*7.612+.107
  box(k%5?gold:cold,s*(2.256+rand()*1.389),rand()*.011,z,.07+rand()*.437,.007,.021+rand()*.034,reflection,0,.063*sin(k))
 }
 // Reflections under the school windows. No sill crosses the boat lane.
 parent=school
 for(const s of B)for(let j=0;j<67;j++)
  box(j%5?signal:cold,s*(2.765+rand()*3.25),water+.026+rand()*.011,-.176-rand()*2.435,
    .113+rand()*.55,.006,.019+rand()*.057,reflection,0,.085*cos(j))
 const shower=shine('Driving rain',.23),rain=own(new T.InstancedMesh(cube,shower,244))
 rain.name='Rain on the crossing';rain.frustumCulled=false;boat.add(rain)
 for(let k=0;k<rain.count;k++)rain.setColorAt(k,new T.Color(k%3?0x729eaf:cold))

 // One moving light and one stationary pool. Small indicators stay
 // emissive, avoiding per-button shadow maps and changes to the scene.
 const saloon=own(new T.PointLight(0xffd1a1,5.8,6.25,2))
 saloon.name='Saloon pool';saloon.position.set(0,2.498,3.623);boat.add(saloon)
 const classroom=own(new T.PointLight(0xffcc8b,8.2,8.95,2))
 classroom.name='Night school pool';classroom.position.set(0,2.81,4.822);school.add(classroom)
 // Bake fixed lettering and portal panels into the surrounding hull or
 // wall batch. Keep door leaves, sound controls and clues addressable.
 const fixed=new Set(['Marine licence','School marquee','Sums in chalk','Bow portal','Stern portal'])
 for(const [id,batch] of Array.from(sets)){
  const {parent:g,g:shape,m,rows}=batch
  if(!fixed.has(g.name))continue
  g.updateMatrix()
  const dest=g.parent,key=shape.id+'/'+dest.id+'/'+m.id
  if(!sets.has(key))sets.set(key,{parent:dest,g:shape,m,rows:[]})
  const target=sets.get(key)
  for(const [matrix,color] of rows)target.rows.push([matrix.premultiply(g.matrix),color])
  sets.delete(id)
 }
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  for(let n=g;n;n=n.parent)if(n.userData.site){mesh.userData={...n.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()
 const fraction=n=>Number.isFinite(n)?clamp(n):0
 let disposed=false,previous=-1,last,rotor=0,settled=0
 function update(t=0,state={}){
  if(disposed)return
  state=state||{}
  t=Number.isFinite(t)?t:0
  const progress=fraction(state.progress),speed=fraction(state.speed)
  const stern=fraction(state.stern),bow=fraction(state.bow)
  const site=Object.hasOwn(shots85,state.site)?state.site:null
  const index=state.index===1||state.index===2?state.index:0
  const choice=['stay','ride','send','swap'].includes(state.decision)?state.decision:null
  const stay=choice==='stay',ride=choice==='ride',send=choice==='send',swap=choice==='swap'
  const day=state.sky===2,wet=(state.sky??0)===0
  const dt=last===undefined||t<last?null:t-last
  last=t
  boat.position.z=travel*progress
  for(const {s,end,leaf} of doors)leaf.position.x=s*(.5+1.008*(end?bow:stern))
  pendulum.position.x=-.235+.47*progress
  stripLights(day,ride,stay,send,swap,t)
  const gloves=state.gloves===true,holder=gloves?seat:rack
  if(pair.parent!==holder){
   holder.add(pair)
   pair.traverse(o=>{o.userData.site=gloves?'jump85':'rack85'})
  }
  pair.userData.site=gloves?'jump85':'rack85'
  pair.position.set(0,gloves?.024:0,gloves?.009:.072)
  pair.rotation.z=gloves?.024*sin(t*1.519)*speed:0
  if(dt===null||index!==previous)settled=t
  const elapsed=t-settled
  previous=index
  for(let i=0;i<3;i++){
   const current=i===index
   buttons[i].color.setScalar(current?1.58:.132)
   keys[i].position.z=.088-(current?.018+.009*Math.exp(-elapsed*9):0)
  }
  if(dt===null)rotor=0
  else if(site==='booth85')rotor+=Math.min(.15,dt)*3.12
  reels[0].rotation.z=rotor;reels[1].rotation.z=rotor*1.28
  tea.visible=stay
  transoms.visible=stay
  steam.position.y=.178+.029*sin(t*2.382)
  steam.rotation.y=t*.715
  vapour.opacity=.159+.056*sin(t*3.105)
  straps.rotation.x=speed*.032*sin(1.753*t)+.014*cos(1.233*t)
  radar.rotation.y=.73*t
  for(const [j,fan] of fans.entries())fan.rotation.x=(j%2?1:-1)*(t*.832+progress*106)
  for(const [j,g] of bunting.entries())g.rotation.x=.101*sin(.773*t+j)
  const wave=wet?.063:.037
  skirt.position.y=wave*(.63*sin(1.29*t)+.33*cos(1.91*t))
  wake.position.y=water+.028+.003*sin(3.46*t)
  poolLight.position.z=.108*cos(t*1.76)
  poolLight.scale.x=1+.019*sin(t*2.13)
  reflection.opacity=(day?.179:.383)+.031*cos(4.343*t)
  froth.opacity=.071+.464*speed
  for(let i=0;i<spray.count;i++){
   const f=(t*(.124+.01*(i%5))+.611*i+progress*1.821)%1,s=i%2?1:-1
   const u=(i*.618034)%1
   const side=2.226+.51*u+f*f*(.283+1.296*speed)
   const z=7.561-f*(7.479+3.211*speed)
   o.rotation.set(0,s*(.142+.43*speed*f),0)
   spray.setMatrixAt(i,axis(s*side,.01*u,z,.022+.055*speed,.008,.048+u*.326+speed*.314))
  }
  spray.instanceMatrix.needsUpdate=true
  rain.visible=wet
  if(wet){
   for(let i=0;i<rain.count;i++){
    const f=(t*(1.24+.127*(i%4))+i*.177)%1,s=i%2?1:-1
    const x=s*(2.433+(i*.317%1)*2.778+.157*f)
    o.rotation.set(.19+speed*.43,0,s*.082)
    rain.setMatrixAt(i,axis(x,4.765-6.826*f,(i*.618%1)*7.855,.004,.079+(i%4)*.062,.004))
   }
   rain.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,index,progress,speed,stern,bow,gloves,decision:choice})
 }
 function stripLights(day,ride,stay,send,swap,t){
  bulb.color.setScalar(day?.806:1.086)
  cabin.color.setScalar(ride?1.816:day?.783:1.089)
  windows.color.setScalar(stay?1.848:day?.736:.913)
  meterGlow.color.setScalar(ride?1.709:1)
  transmitter.color.setScalar(send?1.617+.176*sin(t*3.42):.109)
  signalPair.color.setScalar(swap?1.854:.179)
  saloon.intensity=ride?11.63:day?3.18:5.86
  saloon.color.setHex(ride?0xffac5f:0xffddb8)
  classroom.intensity=stay?17.68:day?5.8:9.13
  glass.opacity=day?.226:.157
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const item of pool)item.dispose?.()
  pool.clear()
 }
 update(0);last=undefined
 return {root,boat,school,update,dispose}
}
