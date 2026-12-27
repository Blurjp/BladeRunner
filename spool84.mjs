// Apartment 14, north quay. Geometry below uses local metres measured
// from the front threshold. Camera shots and collision are world space.
import * as T from 'three'
export const origin84=[131,.155,12.41]
const [X,Y,D]=origin84
const walls=[
 [-2.2,-1,-.08,.08],[1,2.2,-.08,.08],[-2.28,-2.12,0,9],
 [2.12,2.28,0,9],[-2.2,2.2,8.92,9.08]
]
const furniture=[
 [-2.1,-1.32,.86,1.62],[1.26,2.1,2.68,4.08],
 [-2.1,-.92,4.95,6.35],[-1.55,1.55,7.97,8.89]
]
export const solids84=[...walls,...furniture].map(([l,r,n,f])=>[X+l,X+r,D+n,D+f])
const shot=([x,y,d],[a,b,c],width,height)=>({eye:[X+x,Y+y,D+d],target:[X+a,Y+b,D+c],width,height})
export const shots84={
 slot84:shot([-.526,1.593,1.271],[-1.373,1.309,1.24],.747,.648),
 mirror84:shot([.463,1.534,3.468],[1.763,1.447,3.38],.981,1.023),
 needle84:shot([-.195,1.42,5.522],[-1.417,1.225,5.65],1.134,.917),
 screen84:shot([.047,1.646,6.419],[0,1.394,8.14],2.16,1.026)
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
 4:['000222','2024'],A:['0401102124','0323'],B:['0004','0010211202','12231404'],
 C:['20000424'],D:['00041423211000'],E:['20000424','0222'],I:['0020','1014','0424'],
 P:['0400202202'],R:['0400202202','1224'],T:['0020','1014']
}
const routes=['BED','CAB','PIER']
export function spool84(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Apartment 14';root.position.set(...origin84)
 const own=o=>(pool.add(o),o)
 function group(name,x=0,y=0,z=0,parent=root){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function target(name,site,x,y,z,a=PI){
  const g=group(name,x,y,z)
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

 const stone=surface('Plaster',.81),wood=surface('Oiled oak',.463,.05),
 metal=surface('Worked brass',.287,.672),enamel=surface('Enamel',.21,.155),cotton=surface('Herringbone',.93)
 const wash=shine('Window wash',.144),bulb=shine('Amber filaments'),
 call=shine('Call light'),teach=shine('Sewing light'),ride=shine('Coat light')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.287,depthWrite:false,side:T.DoubleSide}))
 glass.name='Old glazing';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,17)),
 cone=own(new T.CylinderGeometry(.335,.5,1,28)),sphere=own(new T.SphereGeometry(.5,13,8)),
 ring=own(new T.TorusGeometry(.5,.051,7,30))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=1414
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
 seed=1414
 const shade=shine('Contact falloff',.78)
 shade.map=texture(48,(x,z)=>[255,239*clamp(1-4*((x-.5)**2+(z-.5)**2))**2])
 const sheet=own(new T.PlaneGeometry())
 const shadow=(x,y,z,w,d)=>add(sheet,shade,0x100c14,x,y,z,w,d,1,-H)

 for(const [l,r,n,f] of furniture)shadow((l+r)/2,.014,(n+f)/2,(r-l)*2.13,(f-n)*1.812)
 for(const s of B)shadow(s*2.075,.012,4.52,1.082,14)
 shadow(0,.012,8.82,6.74,1.596)
 // Salt-stained façade, narrow glazed transoms and retracted doors.
 box(walnut,0,-.082,4.5,4.56,.164,9.16,wood)
 for(let j=-9;j<=9;j++){
  const x=j*.237
  let z=0
  for(let k=0;z<9;k++){
   const d=Math.min(9-z,k?1.977+rand():.421+rand()*1.291)
   box([0x6b4934,0x87563a,0x794e35,0x664439][(rand()*4)|0],x,-.012,z+d/2,.235,.026,Math.max(.001,d-.003),wood)
   z+=d
  }
 }
 box(0xc6ac8b,0,3.33,4.5,4.56,.16,9.155)
 box(steel,0,3.43,4.5,4.675,.055,9.196,metal)
 for(const s of B){
  box(sea,1.60*s,1.625,0,1.2,3.25,.16)
  box(0x928475,s*2.2,1.625,4.5,.16,3.25,9)
  box(deep,s*2.108,.481,4.506,.024,.96,8.839,wood)
  for(let k=0;k<37;k++)box(sea,s*2.091,.482,.149+k*.242,.021,.848,.204,wood)
  for(const y of [.073,.937,3.135])box(walnut,s*2.087,y,4.5,.061,.095,8.858,wood)
  for(let k=0;k<11;k++)box(k%4?green:deep,s*(1.051+.106*k),1.301,-.113,.1,2.546,.042,wood)
  box(brass,s*1.054,1.21,-.142,.028,2.376,.023,metal)
  box(warm,s*1.054,1.526,-.163,.017,.882,.012,bulb)
  for(const y of [.142,2.516])box(iron,1.602*s,y,-.132,1.194,.097,.086,metal)
  box(iron,s*1.606,2.883,-.094,1.054,.49,.071,metal)
  for(let j=0;j<9;j++)box(steel,s*(1.195+.101*j),2.886,-.143,.066,.415,.052,metal)
 }
 box(iron,0,2.89,0,2,.72,.16,metal)
 box(steel,0,2.551,-.143,4.422,.1,.178,metal)
 box(brass,0,.005,0,1.986,.01,.15,metal)
 const address=group('Quay flat 14',0,2.89,-.127)
 address.rotation.y=PI;parent=address
 box(brass,0,0,0,.713,.395,.049,metal)
 box(ink,0,0,.026,.661,.356,.022,enamel)
 type('14',warm,0,0,.057,.238,bulb)
 for(const s of B)for(const u of B)rod(gold,s*.292,u*.138,.039,.018,.008,metal,H)
 parent=root
 box(iron,0,.511,9,4.4,1.022,.16,wood)
 box(iron,0,3.061,9,4.4,.378,.16,wood)
 box(cold,0,1.925,9,4.246,1.902,.022,glass)
 for(let j=-3;j<=3;j++)box(iron,j*.692,1.96,9,.047,1.916,.168,metal)
 for(const y of [.969,2.398,2.886])box(steel,0,y,9,4.372,.045,.181,metal)
 for(let k=0;k<5;k++)box(oak,0,2.831-.076*k,8.849,4.19,.015,.095,wood,.33)
 for(const x of [-1.716,0,1.716])rod(brass,x,2.715,8.798,.008,.412)
 for(let j=0;j<4;j++){
  const z=1.391+j*1.983
  box(ink,0,3.037,z,4.222,.093,.132,metal)
  for(const s of B)rod(brass,s*.574,2.923,z,.019,.211)
  box(iron,0,2.779,z,1.336,.093,.179,metal)
  box(warm,0,2.726,z,1.244,.024,.077,bulb)
 }
 // A threadbare runner down the open centre of the room.
 box(deep,0,.006,4.211,1.44,.007,6.97,cotton)
 for(const s of B){
  for(const r of [.039,.073,.153])box(r===.073?orange:linen,(.72-r)*s,.01,4.211,.014,.001,6.904,cotton)
  for(let j=0;j<38;j++)box(linen,(j-18.5)*.037,.005,4.211+s*3.506,.019,.005,.055+.022*rand(),cotton,0,.121*cos(j))
 }
 for(let j=0;j<12;j++){
  const z=1.178+j*.55
  box(honey,0,.01,z,.237,.001,.237,cotton,0,.785)
  box(sea,0,.011,z,.201,.001,.201,cotton,0,.785)
  box(warm,0,.012,z,.052,.001,.052,cotton,0,.785)
 }
 for(let i=-3;i<=3;i++)box(cold,.55*i,.016,7.58,.432,.002,1.131,wash,0,.061)
 // Shallow sample books lie on the wall rail above walking height.
 for(const s of B){
  const d=s>0?6.235:3.01
  box(oak,2.087*s,1.844,d,.034,1.05,1.459,wood)
  box(linen,2.057*s,1.842,d,.019,.991,1.406,cotton)
  for(let i=0;i<6;i++){
   const z=d-.541+.217*i
   box([sea,blue,rust,green,orange,ink][i],2.035*s,1.829,z,.013,.639,.167,cotton,.023*sin(i))
   rod(brass,2.02*s,2.132,z,.026,.015,metal,0,0,H)
   for(let j=0;j<4;j++)box(i%2?linen:gold,2.024*s,1.561,z-.054+.036*j,.009,.005,.02,cotton)
  }
 }
 function cabinet(x,z,w,d,h,colour){
  for(const u of B)for(const s of B)rod(iron,x+u*(w*.5-.083),.086,z+s*(d*.5-.086),.046,.172)
  box(walnut,x,h/2+.044,z,w-.054,h-.188,d-.049,wood)
  box(honey,x,h-.025,z,w,.05,d,wood)
  const u=-Math.sign(x)
  for(let j=0;j<3;j++){
   const y=.245+j*(h-.196)/3
   box(colour,x+u*(w/2-.02),y,z,.023,(h-.194)*.31,d-.086,wood)
   box(brass,x+u*(w/2-.007),y,z,.011,.028,.139,metal)
  }
 }
 cabinet(-1.71,1.24,.771,.752,.911,sea)
 cabinet(1.68,3.38,.826,1.39,.817,oak)
 cabinet(-1.51,5.65,1.172,1.394,.827,deep)

 // Letter chute, numbered lid and a gridded red call light.
 const chute=target('Letter slot','slot84',-1.432,1.319,1.24,H)
 parent=chute
 box(walnut,0,-.047,-.229,.648,.724,.444,wood)
 box(iron,0,-.055,-.013,.592,.649,.033,metal)
 box(sea,0,-.041,.004,.556,.612,.018,enamel)
 for(const u of B){
  for(const s of B)rod(brass,s*.263,-.041+u*.281,.017,.021,.011,metal,H)
  box(gold,0,.017+u*.059,.024,.489,.009,.019,metal)
  box(brass,.243*u,.017,.024,.01,.121,.019,metal)
 }
 box(ink,0,.017,.017,.479,.102,.013)
 type('14',gold,-.106,.158,.024,.108)
 rod(iron,.157,.173,.021,.138,.02,metal,H)
 rod(brass,.157,.173,.037,.119,.017,metal,H)
 ball(0xff391c,.157,.173,.044,.092,.092,.062,call)
 for(let j=-2;j<=2;j++)box(iron,.157+j*.015,.173,.08,.003,.088,.005,metal)
 for(let j=-1;j<=1;j++)box(iron,.157,.173+j*.024,.081,.097,.003,.003,metal)
 for(let j=0;j<5;j++)box(deep,-.003,-.166-j*.022,.021,.167-j*.017,.008,.009,metal)
 const flap=group('Spring lid',0,.068,.035,chute)
 parent=flap
 rod(brass,0,0,0,.017,.488,metal,0,0,H)
 box(honey,0,-.048,0,.463,.091,.015,wood)
 box(gold,0,-.082,.01,.44,.006,.009,metal)
 const envelope=group('Left letter',0,-.024,.021,chute)
 parent=envelope
 box(linen,0,0,0,.337,.016,.204,cotton)
 box(cream,0,.009,0,.334,.003,.202,cotton)
 for(const s of B)line(oak,.002,s*.165,.011,.1,0,.011,-.012,cotton,true)
 rod(rust,0,.013,-.007,.041,.005,enamel)
 for(let i=0;i<3;i++)box(ink,.079,.012,.041+i*.011,.094-.012*i,.002,.003,cotton)

 // The silvering carries a diffuse reflection of the warm facing wall.
 // A second layer represents condensation. Fingertips displace the film
 // unevenly and leave broken whorls where the ridges met the glass.
 const mirror=target('Silver mirror','mirror84',1.781,1.441,3.38,-H)
 parent=mirror
 box(walnut,0,0,-.075,.747,.977,.082,wood)
 box(brass,0,0,-.027,.712,.941,.021,metal)
 box(ink,0,0,-.016,.691,.916,.016,enamel)
 for(const s of B){
  rod(brass,s*.396,-.25,0,.037,.729)
  rod(iron,s*.396,-.605,0,.122,.034,metal)
  rod(gold,s*.396,.105,0,.063,.03)
  line(brass,.031,s*.322,.076,-.041,s*.399,.076,0)
  for(const j of B)rod(iron,s*.346,j*.448,-.013,.017,.011,metal,H)
 }
 const silverMap=texture(256,(u,v)=>{
  const reflection=sin(12*u+4*v)*22+sin(u*4-v*8)*8+18*rand()
  const window=(u+.25*v)*6%1>.895?28:0
  return [Math.floor(81+reflection+window+43*v),255]
 })
 const digits=[[-.054,.009,-.069,.103,.015],[-.018,.032,-.014,.147,.016],[.019,.032,.039,.151,.017],[.051,.023,.087,.12,.016],[.054,-.061,.132,.024,.021]]
 const frost=texture(384,(u,v)=>{
  const x=(u-.514)*.651,y=(v-.49)*.872
  const dx=x-.118*y
  let edge=(1-Math.hypot(dx/.077,(y+.037)/.091))*.08
  // Index, middle, ring, little finger and thumb.
  for(const [a,b,h,k,r] of digits){
   const f=clamp(((x-a)*(h-a)+(y-b)*(k-b))/((h-a)**2+(k-b)**2))
   edge=Math.max(edge,r-Math.hypot(x-a-f*(h-a),y-b-f*(k-b)))
  }
  const contact=clamp(.5+edge*215)
  const ridge=.5+.5*sin(1544*edge+sin(58*x))
  const streak=Math.max(0,cos(112*x+1.32*sin(11*y)))**11
  const crease=Math.abs(y+.062-.023*cos(21*x))
  const film=154+39*rand()+21*streak
  return [232+rand()*22,Math.round(film*(1-contact*(crease<.002?.39:.78+.17*ridge)))]
 })
 const polish=surface('Pearled glass',.189,.278)
 polish.map=silverMap;polish.emissiveMap=silverMap;polish.emissive.setHex(0x38657c)
 const trace=shine('Steam print',.83)
 trace.map=frost;trace.color.setHex(0xc7ebef)
 add(sheet,polish,0xcfe2ed,0,0,.001,.651,.872,1)
 add(sheet,trace,0xffffff,0,0,.004,.651,.872,1)
 for(let j=0;j<61;j++){
  const x=.626*(rand()-.5),y=.837*(rand()-.5)
  if(Math.abs(x)>.139)ball(0xb9dce2,x,y,.006,.004+rand()*.004,.006+rand()*.011,.005,glass)
 }
 // Makeup tins and spoon on a worn felt pad.
 parent=root
 for(const s of B){
  const z=3.38+s*.469
  rod(deep,1.513,.871,z,.147,.105,enamel)
  rod(brass,1.513,.922,z,.153,.015)
  loop(gold,1.513,.931,z,.108,metal,H)
  for(let j=0;j<3;j++)rod(brass,1.752+j*.031,.885,z+.127,.021,.138)
 }

 // Handwheel and needle bar on an enamel straight stitch machine.
 const machine=target('Sewing machine','needle84',-1.422,.831,5.65,H)
 parent=machine
 box(walnut,0,.034,0,.832,.065,.476,wood)
 box(brass,0,.069,0,.815,.009,.453,metal)
 box(ink,0,.088,0,.796,.033,.429,enamel)
 for(const s of B){
  box(brass,0,.108,s*.19,.766,.003,.003,metal)
  box(brass,s*.381,.108,0,.004,.003,.373,metal)
 }
 rod(iron,.256,.135,-.06,.212,.071)
 taper(ink,.256,.24,-.06,.186,.233,enamel)
 rod(gold,.256,.334,-.06,.154,.009)
 ball(ink,.228,.373,-.061,.202,.168,.173,enamel)
 line(ink,.144,.251,.384,-.06,-.231,.402,-.06,enamel)
 ball(ink,-.215,.394,-.06,.153,.178,.159,enamel)
 for(const x of [-.138,.153])rod(brass,x,.395,-.06,.151,.019,metal,0,0,H)
 for(let j=0;j<5;j++){
  const x=(j-2)*.049
  box(gold,x,.394,.014,.024,.025,.004,metal,0,0,.785)
  box(ink,x,.394,.017,.017,.017,.004,enamel,0,0,.785)
 }
 box(steel,-.223,.32,-.027,.091,.134,.107,metal)
 rod(brass,-.222,.314,.039,.064,.025,metal,H)
 rod(iron,-.222,.314,.056,.043,.012,metal,H)
 rod(steel,-.208,.194,-.016,.018,.154,metal)
 box(silver,-.221,.117,.004,.042,.011,.082,metal)
 box(blue,-.227,.111,.056,.296,.004,.267,cotton)
 for(let j=0;j<20;j++)box(cream,-.232,.114,.01+j*.009,.002,.002,.005,cotton)
 rod(iron,.355,.368,-.06,.052,.229,metal,0,0,H)
 rod(silver,.048,.548,-.062,.013,.174)
 rod(gold,.048,.476,-.062,.115,.018)
 const wheel=group('Balance wheel',.415,.368,-.06,machine)
 parent=wheel
 loop(brass,0,0,0,.286,metal,0,H)
 loop(ink,0,0,0,.255,enamel,0,H)
 for(let j=0;j<7;j++){
  const a=j*tau/7
  line(ink,.017,0,0,0,0,.123*cos(a),.123*sin(a),enamel)
 }
 rod(oak,.021,.117,0,.031,.078,wood,0,0,H)
 const bar=group('Needle bar',-.233,.193,.008,machine)
 parent=bar
 rod(silver,0,.026,0,.011,.121)
 rod(brass,0,-.027,0,.024,.021)
 rod(silver,0,-.057,0,.003,.046)
 const spool=group('Amber cotton',.048,.545,-.062,machine)
 parent=spool
 for(const s of B)rod(honey,0,s*.053,0,.1,.012,wood)
 for(let j=0;j<25;j++)rod(j%3?0xf39c25:0xd17319,0,-.045+j*.00377,0,.084+.0012*cos(j),.00387,cotton)
 const yarn=group('Thread path',0,0,0,machine)
 parent=yarn
 for(const [a,b] of [[[.048,.568,-.019],[-.213,.499,.028]],[[-.213,.499,.028],[-.229,.325,.062]],
  [[-.229,.325,.062],[-.232,.119,.009]]])line(warm,.0034,...a,...b,cotton)
 // Cloth shears and a worn measuring tape.
 parent=machine
 for(const s of B){
  loop(brass,.256+s*.033,.013,.354,.057,metal,H)
  line(silver,.011,.256+s*.033,.013,.335,.256-s*.047,.013,.191)
 }
 rod(brass,.253,.027,.278,.018,.017)
 for(let j=0;j<28;j++)box(j%5?honey:ink,-.431+j*.002,.006,.164+j*.009,.094,.003,.0015,wood)
 box(cream,-.402,.004,.285,.086,.002,.267,cotton,0,.119)
 rod(brass,-.494,.391,-.392,.026,.764)
 line(brass,.023,-.494,.771,-.392,-.308,.734,-.142)
 taper(green,-.308,.689,-.142,.179,.113,enamel)
 rod(warm,-.308,.627,-.142,.162,.019,teach)

 // The two fitted garments use shaped rings, with a hollow cuff, an
 // irregular hem and raised seams. They flank the destination cabinet.
 const display=target('Destination lightbox','screen84',0,1.397,8.205)
 parent=display
 box(walnut,0,-.884,-.215,1.898,1.014,.791,wood)
 box(oak,0,-.359,-.22,1.911,.063,.813,wood)
 for(const s of B){
  box(deep,s*.454,-.91,.188,.875,.858,.029,wood)
  rod(brass,s*.107,-.843,.211,.04,.038,metal,H)
 }
 box(ink,0,.021,-.163,1.794,.825,.316,metal)
 box(brass,0,.027,.001,1.809,.731,.033,metal)
 box(deep,0,.026,.021,1.774,.709,.028,enamel)
 const illuminated=shine('Flax light')
 illuminated.map=cotton.map
 box(0xffecd0,0,.007,.046,1.656,.458,.031,illuminated)
 for(const s of B){
  rod(steel,0,s*.267,.082,.032,1.787,metal,0,0,H)
  box(iron,0,s*.218,.082,1.749,.017,.039,metal)
  if(s===1)for(let i=0;i<67;i++){
   const x=(i-33)*.0244
   box(i%11?brass:gold,x,.333,.044,.003,i%11?.017:.037,.008,metal)
  }
  rod(honey,s*.838,0,.101,.084,.436,wood)
  for(let j=-6;j<=6;j++)rod(j%3?iron:brass,s*.838,j*.029,.101,.088,.006)
  for(const u of B)rod(brass,s*.838,u*.213,.101,.108,.034)
 }
 function sew(c,x,y,z,x2,y2){
  const n=Math.ceil(Math.hypot(x2-x,y2-y)/.017)
  for(let j=0;j<n;j++){
   const r=(j+.43)/n
   box(c,x+(x2-x)*r,y+(y2-y)*r,z,.012,.004,.005,cotton,0,0,Math.atan2(y2-y,x2-x))
  }
 }
 const slots=routes.map((name,i)=>{
  const g=group(name,(i-1)*.534,.003,.067,display)
  g.userData={site:'screen84',position:i}
  parent=g
  type(name,0x6a291e,0,.024,.008,.141,cotton)
  type(name,0x123d48,0,.032,.012,.141,cotton)
  for(const s of B){
   sew(honey,-.232,.164*s,.007,.232,.164*s)
   sew(rust,s*.237,-.146,.007,s*.237,.146)
  }
  for(const k of B){
   box(rust,.087*k,-.106,.007,.083,.005,.005,cotton)
   box(0x2d5248,.027*k,-.106,.008,.021,.021,.003,cotton,0,0,.785)
  }
  box(orange,0,-.105,.009,.019,.019,.004,cotton,0,0,.785)
  return g
 })
 // A continuous linen strip wraps around two spindles. The visible left
 // and right spans lengthen and shorten as the brass aperture slides.
 const strip=group('Sliding stencil',0,0,.124,display)
 strip.userData.site='screen84';parent=strip
 for(const s of B){
  box(brass,s*.259,0,0,.026,.457,.039,metal)
  box(brass,0,s*.204,0,.535,.026,.039,metal)
  box(warm,0,s*.191,.023,.484,.006,.004,bulb)
  for(const k of B)rod(gold,s*.259,k*.202,.024,.018,.014,metal,H)
  rod(iron,0,s*.257,0,.038,.149,metal,0,0,H)
  box(gold,0,s*.287,0,.039,.039,.024,metal,0,0,.785)
 }
 const voile=shine('Smoked silk',.747)
 const skirts=B.map(s=>{
  const g=group(s<0?'Left linen':'Right linen',0,0,.108,display)
  g.userData.site='screen84';parent=g
  box(0x182529,0,0,0,1,.416,.009,voile)
  return g
 })
 parent=display
 box(warm,0,.416,.089,1.619,.015,.027,bulb)
 const rollers=B.map(s=>{
  const g=group('Guide wheel',s*.851,-.264,.129,display)
  parent=g
  rod(ink,0,0,0,.103,.051,metal,H)
  rod(brass,0,0,.03,.085,.015,metal,H)
  for(let k=0;k<4;k++)rod(iron,.026*cos(k*H),.026*sin(k*H),.041,.017,.009,metal,H)
  return g
 })
 const coats=B.map((s,index)=>{
  const shade=index?0x244854:0x933e2a
  const rail=group(index?'Ferry coat':'Night dress',1.244*s,0,8.512)
  rail.rotation.y=PI;parent=rail
  rod(iron,0,.032,0,.488,.048)
  rod(brass,0,1.106,0,.033,2.164)
  rod(honey,0,2.054,0,.106,.156,wood)
  ball(oak,0,2.163,0,.081,.092,.081,wood)
  for(const d of B)line(walnut,.043,0,2.093,0,.238*d,1.895,0,wood)
  line(steel,.019,0,2.186,0,0,2.435,0)
  taper(ink,0,2.412,0,.343,.159,metal)
  rod(warm,0,2.328,0,.301,.013,index?ride:bulb)
  const garment=group('Tailored shell',0,0,0,rail)
  parent=garment
  // Cross sections are [height, centre x, centre z, radius x, radius z].
  function loft(sections,n,main){
   const p=[],uv=[],c=[],ix=[]
   const tone=new T.Color(shade)
   for(const [j,[y,x,z,w,d]] of sections.entries())for(let i=0;i<=n;i++){
    const u=i/n,t=u*tau,r=Math.cos(t),v=Math.sin(t)
    const a=sin(7*t+.61*y)+.37*cos(13*t-2.14*y)
    const amplitude=main?.006+.021*clamp((1.2-y)*1.2):.0045
    const fold=amplitude*a
    const light=.89+.18*a+.025*sin(5*t)
    p.push(x+(w+fold)*r,y+fold*.13+(j===0?.011*sin(4*t):0),z+(d+fold)*v)
    uv.push(u*(main?5:2),y*2.3)
    c.push(tone.r*light,tone.g*light,tone.b*light)
    const k=j*(n+1)+i
    if(i<n&&j>0)ix.push(k-n-1,k,k+1,k-n-1,k+1,k-n)
   }
   const g=own(new T.BufferGeometry())
   for(const [key,data,size] of [['position',p,3],['uv',uv,2],['color',c,3]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,size))
   g.setIndex(ix);g.computeVertexNormals()
   const m=surface('Lined twill',.85);m.vertexColors=true;m.side=T.DoubleSide
   const obj=new T.Mesh(g,m);obj.name=main?'Draped fabric':'Set-in sleeve';obj.receiveShadow=true;garment.add(obj)
  }
  loft([[index?.636:.347,0,0,.239,.167],[.794,0,0,.227,.146],[1.119,0,-.012,.223,.142],
   [1.317,0,0,.195,.122],[1.47,0,0,.158,.111],[1.622,0,0,.18,.132],
   [1.775,0,0,.201,.155],[1.897,0,.001,.215,.124],[1.961,0,0,.173,.1],[2.015,0,0,.072,.065]],44,true)
  for(const d of B){
   const end=1.147+index*.033
   loft([[end,.229*d,.071,.057,.061],[1.376,.219*d,.029,.061,.069],
    [1.556,.232*d,.022,.069,.073],[1.72,.22*d,0,.073,.083],
    [1.848,.198*d,0,.081,.087],[1.909,.181*d,0,.068,.076],[1.936,.159*d,0,.029,.057]],24,false)
   rod(index?sea:walnut,.229*d,end+.023,.071,.118,.056,cotton)
   loop(gold,.229*d,end+.034,.071,.116,metal,H)
   line(index?deep:walnut,.055,.126*d,1.962,.069,.011*d,1.656,.145,cotton,true)
   line(index?mint:honey,.004,.124*d,1.99,.098,.006*d,1.653,.175,cotton)
   line(honey,.017,.161*d,1.265,.095,.058*d,1.213,.144,cotton,true)
   for(let j=0;j<10;j++)line(linen,.002,.144*d-j*d*.009,1.946-j*.026,.117+j*.006,.14*d-j*d*.009,1.934-j*.026,.12+j*.006,cotton)
  }
  for(let k=0;k<6;k++)rod(gold,.014,1.631-.09*k,.146-.019*sin(k*.73),.025,.013,metal,H)
  rod(index?sea:walnut,0,2.029,0,.164,.092,cotton)
  loop(honey,0,2.064,0,.16,cotton,H)
  return garment
 })

 parent=root
 const lamps=own(new T.PointLight(0xffcc93,7.82,6.58,2))
 const practical=own(new T.PointLight(0xffbf75,1.7,2.62,2))
 lamps.name='Cutting room';lamps.position.set(-.062,2.525,4.619)
 practical.name='Task lamp';root.add(lamps,practical)
 const drizzle=shine('Rain streaks',.37)
 let mistPane
 const rain=own(new T.InstancedMesh(cube,drizzle,119))
 rain.name='Quay rain';rain.frustumCulled=false;root.add(rain)
 for(let i=0;i<rain.count;i++)rain.setColorAt(i,new T.Color(i%3?blue:cold))
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  for(let a=g;a;a=a.parent)if(a.userData.site){mesh.userData={...a.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  if(m===trace)mistPane=mesh
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()

 let last,lastDestination,travel=0,steam=0,post=0,disposed=false
 function update(t=0,state={}){
  if(disposed)return
  state=state||{}
  t=Number.isFinite(t)?t:0
  const site=Object.hasOwn(shots84,state.site)?state.site:null
  const appointed=['leave','ride','call','teach'].includes(state.decision)?state.decision:null
  const position=[1,2].includes(state.position)?state.position:0
  const mist=state.mirror===true,threaded=state.thread===true
  const left=appointed==='leave',riding=appointed==='ride',ringing=appointed==='call',lesson=appointed==='teach'
  const reset=last===undefined||t<last,dt=reset?0:t-last
  last=t
  // Restore a saved arrangement without spinning the mechanism again.
  const move=(a,b,speed)=>reset?b:b+(a-b)*Math.exp(-dt*speed)
  if(reset||position===lastDestination)travel=move(travel,position,10.5)
  lastDestination=position
  steam=mist?move(steam,1,4.2):0
  post=left?move(post,1,7.3):0
  const center=.534*(travel-1)
  strip.position.x=center
  for(let k=0;k<2;k++){
   const s=B[k],outside=s*.834,inside=center+s*.25
   skirts[k].position.x=(outside+inside)*.5
   skirts[k].scale.x=Math.abs(outside-inside)
   rollers[k].rotation.z=-center/.054
   coats[k].rotation.z=.007*sin(t*.841+2*k)
  }
  flap.rotation.x=-.164-.674*post
  envelope.visible=left
  envelope.position.z=.048-.079*(1-post)
  envelope.position.y=-.069+.043*(1-post)
  envelope.rotation.x=1.089
  yarn.visible=spool.visible=threaded
  const spin=threaded&&site==='needle84'?.47*(1-cos(t*3.9)):0
  wheel.rotation.x=spin;spool.rotation.y=-spin*1.94
  bar.position.y=.193+.011*(1-cos(spin*3.17))
  mistPane.visible=mist
  trace.opacity=steam*.896
  polish.roughness=.145+.39*steam
  polish.emissiveIntensity=.57+.08*cos(t*.392)
  const night=state.sky===0,day=state.sky===2
  const close=Math.hypot((state.x??0)-X,(state.z??0)-D)<2.5
  bulb.color.setScalar((day?.76:1.154)+(close?.19:0))
  call.color.setScalar(ringing?1.79:.082)
  ride.color.setScalar(riding?2:.081)
  teach.color.setScalar(lesson?2:.116)
  lamps.intensity=day?4.7:7.86
  if(lesson)practical.position.set(-1.362,1.401,5.975)
  else if(ringing||left)practical.position.set(-1.144,1.607,1.11)
  else if(riding)practical.position.set(1.239,2.167,8.259)
  else practical.position.set(0,1.413,7.752)
  practical.color.setHex(ringing?0xff4823:riding?0xffbf66:lesson?0xffba53:0xffd49a)
  practical.intensity=ringing?.68:lesson?1.43:riding?1.72:left?.8:.71
  wash.opacity=day?.192:.132+.008*sin(.84*t)
  rain.visible=night
  if(night){
   for(let i=0;i<rain.count;i++){
    const f=(i*.618033988)%1,fall=(t*(1.171+.133*(i%5))+i*.193)%1
    o.position.set(-2.411+4.762*f+.169*fall,3.792-4.045*fall,i%3===0?-.46-.094*(i%5):9.243+.125*(i%7))
    o.rotation.set(.163,0,.073)
    o.scale.set(.004,.067+.046*(i%4),.003);o.updateMatrix()
    rain.setMatrixAt(i,o.matrix)
   }
   rain.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,position,destination:routes[position],mirror:mist,thread:threaded,decision:appointed})
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const a of pool)a.dispose?.()
  pool.clear()
 }
 update(0,{sky:0});last=undefined
 return {root,solids:solids84.map(a=>a.slice()),update,dispose}
}
