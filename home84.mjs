// The Night Visitor. One continuous interior at the water's edge.
// Origin and camera coordinates use world metres. Boxes are inclusive
// [west,east,near,far] in world X,Z. The runner expands them by its radius.
import * as T from 'three'
export const origin83=[139,.155,12.41]
const [X,Y,D]=origin83
const walls=[
 [-5,-1.2,-.08,.08],[1.2,5,-.08,.08],
 [-5.08,-4.92,0,10],[4.92,5.08,0,10],[-5,5,9.92,10.08],
 [-1.43,-1.27,0,2.1],[-1.43,-1.27,4.35,6],[1.27,1.43,0,2.1],[1.27,1.43,4.35,6]
]
const furnishings=[
 [-4.83,-3.82,.32,2.5],[3.82,4.83,.32,2.5],[-4.26,-2.1,5.56,6.37],
 [2.1,4.26,5.56,6.37],[-1.15,1.15,8.76,9.75],[.85,1.28,.86,1.6]
]
export const solids83=[...walls,...furnishings].map(([x,u,z,v])=>[X+x,X+u,D+z,D+v])
const world=([x,y,z])=>[X+x,Y+y,D+z]
const view=(eye,target,width,height)=>({eye:world(eye),target:world(target),width,height})
export const shots83={
 threshold83:view([.055,1.52,1.084],[.826,1.368,1.23],.708,.658),
 clock83:view([-2.925,1.352,5.021],[-3,1.158,5.81],.794,.604),
 pot83:view([3.232,1.769,5.349],[3,1.193,5.933],.786,.654),
 watch84:view([-1.23,1.46,7.14],[-.44,1.14,9.18],2.01,1.93),
 chair83:view([.084,.364,8.22],[0,.112,8.941],.673,.417)
}
const PI=Math.PI,H=PI/2,tau=2*PI,B=[-1,1],{sin,cos}=Math
const ink=0x101822,iron=0x27353e,steel=0x5d747c,silver=0xb2bcbc,
 brass=0xba864b,gold=0xf3c26a,walnut=0x482822,honey=0x9b5736,oak=0x714332,
 sea=0x164c51,green=0x36635a,deep=0x10333d,mint=0x77988d,rust=0x993727,
 orange=0xc35b30,plaster=0xa19881,linen=0xd3c1a0,cream=0xf5dfb4,pearl=0xf5efd7,
 red=0xcd442a,blue=0x345b7b,cold=0xa0e3f5,warm=0xffca79
const clamp=x=>Math.max(0,Math.min(x,1)),smooth=x=>x*x*(3-2*x)
// Each pair is a vertex on a 2 by 4 type slug. Built into the metal or
// the paper so the lettering is identical without a canvas or a font.
const letters={
 0:['0020240400'],1:['011014','0424'],2:['002022020424'],3:['00202404','0222'],
 4:['000222','2024'],5:['200002222404'],6:['200004242202'],7:['002004'],
 8:['0020240400','0222'],9:['2420000222'],N:['04002420'],I:['0020','1014','0424'],
 G:['200004242212'],H:['0004','2024','0222'],T:['0020','1014'],V:['0002142220'],
 S:['200002222404'],O:['0020240400'],U:['00042420'],'/':['0420'],':':['1112','1314']
}

/** Mount root at identity in the scene. Call update(seconds, state) every
 * frame. x,z are world coordinates. site controls inspection, slot tunes
 * the alarm, wet darkens soil, sky 0 rains. dispose releases owned assets. */
export function home83(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Apartment 12';root.position.set(...origin83)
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
 const stone=surface('Lime plaster',.85),wood=surface('Oiled timber',.43,.04),
 metal=surface('Aged fittings',.29,.61),enamel=surface('Glazed ceramic',.22,.15),
 cotton=surface('Washed linen',.95),earth=surface('Potting soil',.86)
 const moon=shine('Harbour light',.145),hallLight=shine('Porch bulb'),lamp=shine('Reading shade'),
 bedLight=shine('Bedside bulb'),calls=shine('Entry signal'),drops=shine('Water trails',.43)
 const glass=own(new T.MeshStandardMaterial({color:0x5397ac,roughness:.12,metalness:.18,
  transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide}))
 glass.name='Basin glass';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,22)),
 cone=own(new T.CylinderGeometry(.335,.5,1,28)),sphere=own(new T.SphereGeometry(.5,16,10)),
 ring=own(new T.TorusGeometry(.5,.051,7,30))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=1214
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
  for(const [j,char] of [...word].entries())for(const path of letters[char]||[]){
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
 seed=1214
 const shade=shine('Contact falloff',.78)
 shade.map=texture(48,(x,z)=>[255,239*clamp(1-4*((x-.5)**2+(z-.5)**2))**2])
 const sheet=own(new T.PlaneGeometry())
 const shadow=(x,y,z,w,d)=>add(sheet,shade,0x100c14,x,y,z,w,d,1,-H)
 for(const [l,r,n,f] of furnishings)shadow((l+r)/2,.013,(n+f)/2,(r-l)*2.22,(f-n)*1.73)
 for(const s of B){
  for(const d of [1.015,5.18])shadow(s*1.35,.013,d,.862,3.417)
  shadow(s*4.91,.013,4.9,1.58,14)
  shadow(s*3.08,.939,5.922,1.076,.788)
 }
 shadow(0,.013,9.876,14,1.411)
 shadow(-.829,.014,9.269,.863,.772)
 shadow(4.349,.999,1.894,.817,.714)
 shadow(3.012,.941,5.94,.719,.703)
 // The oak boards continue across all four thresholds. Windows are in
 // the outer walls. Their collision spans include the glazing.
 box(walnut,0,-.083,5,10.16,.163,10.16,wood)
 for(let j=0;j<38;j++){
  const x=(j-18.5)*.262
  let z=0
  for(let k=0;z<10;k++){
   const d=Math.min(10-z,k?2.05+rand()*1.2:.54+rand()*2.4)
   box([0x705043,0x644538,0x755346,0x815641][(rand()*4)|0],x,-.013,z+d*.5,.259,.027,Math.max(.001,d-.004),wood)
   if(d>.35)box(0x412d27,x+.093,.001,z+d*.5,.003,.001,d*.74,wood)
   z+=d
  }
 }
 box(plaster,0,3.34,5,10.16,.18,10.16)
 box(steel,0,3.46,5,10.29,.079,10.29,metal)
 for(const [j,[l,r,b,d]] of walls.entries()){
  if(j>=2&&j<=4)continue
  const x=(l+r)/2,z=(b+d)/2,w=r-l,h=d-b
  box(j<2?deep:j%2?plaster:0x948874,x,1.625,z,w,3.25,h)
  box(walnut,x,.084,z,w+.036,.164,h+.036,wood)
  box(brass,x,.174,z,w+.038,.009,h+.038,metal)
  box(iron,x,3.15,z,w+.055,.193,h+.055,metal)
  if(j>=5){
   for(const end of [b,d])box(oak,x,1.56,end,.187,3.121,.018,wood)
   for(const y of [.907,.944])box(oak,x,y,z,w+.013,.018,h,wood)
  }
 }
 for(const s of B){
  box(deep,5*s,1.625,2.86,.16,3.25,5.72)
  box(sea,5*s,.321,7.86,.16,.642,4.28)
  box(iron,5*s,3.088,7.86,.16,.324,4.28)
  box(cold,5*s,1.781,7.847,.028,2.265,4.312,glass)
  for(let k=0;k<=5;k++)box(iron,5*s,1.781,5.72+.856*k,.168,2.334,.065,metal)
  for(const y of [.667,2.419,2.904])box(steel,5*s,y,7.86,.171,.055,4.27,metal)
  box(walnut,4.9*s,.648,7.852,.23,.078,4.327,wood)
  box(iron,4.949*s,.071,2.848,.12,.142,5.71)
  box(walnut,1.349*s,3.034,3.225,.207,.432,2.25,wood)
  for(const z of [2.09,4.363])box(honey,1.349*s,1.482,z,.211,2.958,.067,wood)
  box(steel,3.076*s,2.714,-.092,3.744,.528,.059)
  for(let j=0;j<12;j++)box(iron,s*(1.424+j*.297),2.711,-.136,.029,.394,.052,metal)
  for(const y of [.212,2.46,3.115])box(steel,s*3.105,y,-.094,3.812,.061,.078,metal)
 }
 box(deep,0,.31,10,10,.62,.16)
 box(iron,0,3.053,10,10,.394,.16)
 box(cold,0,1.756,10,9.991,2.28,.021,glass)
 for(let j=-5;j<=5;j++)box(iron,j,1.756,10,.058,2.342,.171,metal)
 for(const y of [.624,2.356,2.871])box(iron,0,y,10,10,.061,.173,metal)
 box(oak,0,.615,9.914,10,.058,.178,wood)
 // Brass venetian blinds with uneven slats and hanging pull chains.
 for(const s of B){
  for(let k=0;k<9;k++)box(k===8?brass:oak,s*2.497,2.846-k*.082,9.854,4.943,.023,.092,wood,.418+.106*sin(k))
  for(const x of [.239,2.144,4.57])rod(iron,s*x,2.523,9.804,.009,.816)
  rod(brass,s*2.151,1.901,9.757,.008,1.097)
  ball(honey,s*2.151,1.318,9.757,.041,.102,.041,wood)
  for(let j=0;j<6;j++)box(blue,s*(4.69-j*.13),1.78,9.756,.161,2.636,.198,cotton,0,j*.08)
 }
 for(let j=-3;j<=3;j++)for(let k=0;k<3;k++)
  box(cold,j+.19,.0025,8.14-k*.882,.792,.0014,.642,moon,0,.086)
 // Elevated address lintel and pocket doors. The pedestrian gap remains
 // exactly 2.4 m wide at the collision plane.
 box(iron,0,2.932,0,2.4,.636,.16,metal)
 box(steel,0,2.598,-.109,4.979,.117,.193,metal)
 box(iron,0,.004,0,2.396,.008,.188,metal)
 for(const s of B){
  box(brass,s*1.229,1.297,-.105,.053,2.591,.07,metal)
  box(warm,s*1.229,2.019,-.144,.027,.65,.014,hallLight)
 }
 const address=group('Flat 12',0,2.91,-.098)
 address.rotation.y=PI;parent=address
 box(brass,0,0,0,.583,.37,.057,metal)
 box(sea,0,0,.033,.542,.335,.026,enamel)
 type('12',warm,0,0,.055,.231,hallLight)
 const doors=B.map(s=>{
  const g=group(s<0?'Left pocket door':'Right pocket door',.6*s,0,-.049)
  parent=g
  box(oak,0,1.283,0,1.198,2.565,.059,wood)
  for(let j=0;j<7;j++)box(j%2?sea:deep,(j-3)*.163,1.307,-.037,.158,2.461,.026,enamel)
  for(const y of [.146,.929,2.456])box(steel,0,y,-.058,1.197,.041,.032,metal)
  box(brass,-s*.551,1.264,-.06,.031,2.485,.04,metal)
  box(warm,-s*.551,1.464,-.087,.019,.431,.019,hallLight)
  return g
 })

 parent=root
 // A threadbare runner and two kilims. Imperfect weft, frayed ends.
 function rug(x,z,w,d,field,trim){
  box(field,x,.006,z,w,.006,d,cotton)
  for(const s of B){
   for(const u of [.034,.066,.119]){
    box(trim,x+s*(w/2-u),.009,z,.012,.002,d-2*u,cotton)
    box(trim,x,.009,z+s*(d/2-u),w-2*u,.002,.012,cotton)
   }
   for(let j=0;j<38;j++)box(linen,x+(j-18.5)*w/39,.005,z+s*(d/2+.023),.014,.006,.056+.025*rand(),cotton,0,rand()*.4-.2)
  }
  for(let k=0;k<4;k++){
   const u=z+(k-1.5)*d*.18
   box(trim,x,.01,u,.204,.001,.204,cotton,0,.785)
   box(field,x,.011,u,.154,.001,.154,cotton,0,.785)
  }
 }
 rug(-.175,3.388,1.41,4.539,0x55362c,0xbc8254)
 rug(-3,4.05,1.267,2.359,deep,0x6d9189)
 rug(3,4.05,1.267,2.359,rust,0xb7834a)
 // Daybed. Washed ticking hangs in individual folds over the oak side.
 box(walnut,-4.326,.259,1.41,.977,.258,2.148,wood)
 box(linen,-4.326,.451,1.41,.982,.18,2.135,cotton)
 box(oak,-4.324,.527,.361,.989,1.043,.065,wood)
 for(const s of B)for(const d of [.472,2.348])rod(iron,-4.326+s*.386,.087,d,.076,.163)
 for(let j=0;j<7;j++)box(honey,-4.327+.123*(j-3),.703,.402,.094,.536,.019,wood)
 ball(pearl,-4.359,.623,.772,.852,.229,.551,cotton,.08,-.092)
 for(let k=0;k<22;k++){
  const z=1.172+.059*k
  const c=k===1||k===4||k===19?orange:k%4?blue:0x476c87
  box(c,-4.338,.568+.008*cos(k),z,.919,.067,.064,cotton)
  box(c,-3.871+.021*sin(k),.436+.027*sin(.708*k),z,.047,.292,.068,cotton)
 }
 // Suspended opal reading light over a shelf of dog-eared books.
 rod(brass,-4.445,2.398,.807,.011,1.743)
 ball(warm,-4.445,1.498,.807,.27,.303,.27,bedLight)
 taper(rust,-4.445,1.593,.807,.387,.194,enamel)
 box(oak,-4.708,1.318,1.841,.389,.054,1.108,wood)
 for(let j=0;j<10;j++){
  const z=1.388+j*.056,h=.179+.142*rand()
  box([blue,rust,honey,deep][j%4],-4.722,1.344+h/2,z,.221,h,.052,cotton)
  box(gold,-4.608,1.391,z,.01,.016,.05)
 }
 const kettle=group('Enamel range',4.333,0,1.403)
 parent=kettle
 box(sea,0,.473,0,.971,.893,2.125,enamel)
 box(cream,0,.959,0,1.002,.077,2.162)
 for(let i=0;i<3;i++){
  box(green,-.486,.46,(i-1)*.699,.032,.808,.684,wood)
  box(brass,-.523,.748,(i-1)*.699,.031,.029,.322,metal)
 }
 box(steel,0,1.001,-.416,.773,.014,.723,metal)
 box(iron,0,1.011,-.416,.662,.009,.636,enamel)
 rod(steel,.309,1.185,-.426,.048,.363)
 line(silver,.047,.309,1.36,-.426,.011,1.36,-.426)
 rod(silver,.011,1.309,-.426,.047,.136)
 rod(iron,.011,1.004,.524,.464,.017)
 ball(sea,.011,1.121,.524,.327,.264,.327,enamel)
 rod(brass,.011,1.245,.524,.181,.036)
 rod(ink,.011,1.282,.524,.058,.054)
 loop(ink,.011,1.237,.524,.312,metal,0,H)
 line(sea,.065,.011,1.123,.403,-.091,1.245,.273,enamel)
 for(let j=0;j<11;j++)for(let k=0;k<5;k++)
  box((j+k)%7?mint:green,.545,1.11+.194*k,-1.012+j*.199,.04,.188,.192,enamel)
 box(oak,.313,1.937,0,.464,.044,2.132,wood)
 box(warm,.175,1.903,0,.041,.016,1.944,hallLight)
 for(let j=0;j<7;j++){
  const h=.167+rand()*.14
  rod([sea,plaster,orange][j%3],.27,1.962+h*.5,-.89+j*.253,.141,h,enamel)
  rod(brass,.27,1.97+h,-.89+j*.253,.147,.024)
 }
 parent=root
 // Two woodcuts of the same crossing: intact pier and winter storm.
 for(const s of B){
  const x=s*3.02
  box(walnut,x,1.817,.115,1.259,.868,.06,wood)
  box(linen,x,1.817,.148,1.201,.807,.012,cotton)
  box(s<0?blue:green,x,1.82,.156,1.057,.664,.008,cotton)
  rod(s<0?orange:gold,x+.27*s,1.946,.166,.238,.012,cotton,H)
  for(let i=0;i<12;i++){
   const X=x-.468+i*.081,h=.067+.134*Math.abs(sin(i*2.118+s))
   box(iron,X,1.577+h/2,.176,.057,h,.007,cotton)
   if(i%3===1)box(cream,X,1.597+h*.526,.184,.026,.031,.004,cotton)
  }
  for(let i=0;i<3;i++)box(i===1?cream:ink,x,1.526+i*.027,.191,.998,.012,.006,cotton)
 }
 // Raised sideboards. Nothing projects beyond their footprint at knee height.
 for(const s of B){
  const x=3.18*s
  for(const a of B)for(const z of [5.684,6.241])rod(walnut,x+a*.931,.11,z,.069,.219,wood)
  box(walnut,x,.532,5.965,2.114,.711,.752,wood)
  box(honey,x,.904,5.965,2.156,.068,.801,wood)
  box(brass,x,.874,5.562,2.139,.014,.005,metal)
  for(let j=-1;j<=1;j++)for(let k=0;k<3;k++){
   const u=x+j*.688,h=.306+k*.207
   box(s>0?green:oak,u,h,5.578,.678,.193,.031,wood)
   box(brass,u,h+.031,5.561,.125,.046,.006,metal)
   box(ink,u,h+.031,5.557,.099,.023,.003)
  }
  for(let j=0;j<8;j++){
   const d=.021+.013*(j%3)
   box(j%3?sea:rust,x+s*.682,.958+.029*j,5.928,.344,d,.411,cotton,0,.04*j)
   box(linen,x+s*.682,.959+.029*j,5.918,.339,d*.52,.401,cotton,0,.04*j)
  }
  for(let j=0;j<10;j++)rod(j%2?gold:brass,x-.604*s,.943+j*.005,5.821,.037,.004)
 }

 // A Bakelite entry set, two bells, the cloth braid and a spare key rail.
 parent=root
 box(walnut,1.111,1.017,1.23,.333,2.034,.712,wood)
 for(const y of [.119,.963,1.976])box(brass,.934,y,1.23,.023,.023,.708,metal)
 const intercom=target('Intercom 12','threshold83',.844,1.356,1.23,-H)
 parent=intercom
 box(ink,0,0,-.055,.543,.607,.105,metal)
 box(sea,0,0,0,.524,.581,.026,enamel)
 for(const s of B){
  rod(iron,s*.192,.192,.022,.111,.021,metal,H)
  ball(brass,s*.192,.192,.04,.107,.108,.051,metal)
  rod(gold,s*.192,.193,.066,.018,.009,metal,H)
  for(const k of B)rod(brass,s*.241,k*.263,.017,.013,.009,metal,H)
  rod(brass,s*.123,-.113,.031,.021,.05,metal,H)
  box(warm,s*.123,-.075,.023,.077,.018,.012,calls)
 }
 type('12',cream,0,.194,.022,.091)
 for(let j=-3;j<=3;j++)box(ink,0,.06+j*.016,.022,.194-.006*j*j,.008,.012)
 rod(brass,0,-.057,.032,.071,.027,metal,H)
 rod(cream,0,-.057,.049,.054,.023,enamel,H)
 for(let j=0;j<32;j++)line(ink,.005,-.208+.01*sin(j),.101-.011*j,.036+.009*cos(j),-.208+.01*sin(j+1),.09-.011*j,.036+.009*cos(j+1))
 rod(ink,-.208,-.041,.058,.041,.19,enamel)
 for(const y of [.059,-.141])ball(iron,-.208,y,.061,.067,.078,.089,enamel)

 // Alarm dial points toward the landing. All three settings use one
 // continuous, unwrapped angular scale, including the pass through twelve.
 const clock=target('Alarm dial','clock83',-3,1.163,5.895)
 parent=clock
 for(const s of B){
  line(brass,.023,s*.081,-.108,.01,s*.143,-.216,.014)
  rod(iron,s*.143,-.219,.014,.041,.012)
  line(brass,.021,s*.087,.103,0,s*.157,.191,0)
  ball(brass,s*.142,.173,0,.152,.081,.125,metal,0,0,-s*.554)
  rod(gold,s*.171,.209,0,.019,.031,metal,0,0,-s*.554)
 }
 rod(sea,0,0,-.008,.375,.146,enamel,H)
 rod(brass,0,0,.066,.368,.021,metal,H)
 rod(cream,0,0,.079,.338,.009,cotton,H)
 loop(ink,0,0,.085,.307)
 loop(gold,0,0,.087,.354)
 for(let i=0;i<60;i++){
  const a=i*tau/60
  box(ink,.143*sin(a),.143*cos(a),.087,i%5?.002:.004,i%5?.006:.014,.002,enamel,0,0,-a)
  if(i%5===0)type(String(i?i/5:12),ink,.116*sin(a),.116*cos(a),.088,.025,enamel)
 }
 rod(ink,0,0,.1,.026,.027,metal,H)
 rod(gold,0,0,.116,.015,.009,metal,H)
 line(brass,.009,-.043,.211,0,.043,.211,0)
 for(const s of B)line(brass,.009,s*.043,.211,0,s*.052,.172,0)
 rod(steel,0,.207,0,.011,.085)
 ball(iron,0,.237,0,.055,.029,.035,metal)
 rod(gold,.204,0,0,.061,.068,metal,0,0,H)
 const minute=group('Minute hand',0,0,.101,clock),hour=group('Hour hand',0,0,.094,clock)
 parent=minute;box(red,0,.056,0,.007,.151,.004,enamel)
 parent=hour;box(ink,0,.033,0,.013,.102,.005,enamel)
 const crown=group('Winding crown',.241,0,0,clock)
 parent=crown
 for(let j=0;j<14;j++)box(brass,0,.028*sin(j*tau/14),.028*cos(j*tau/14),.019,.006,.007,metal)

 // The rooted stems are visible beside the parent plant in two water jars.
 const pot=target('Plant pot','pot83',3,1.193,5.95)
 parent=pot
 rod(rust,0,-.239,0,.454,.029,enamel)
 taper(orange,0,-.139,0,.394,.218,stone,PI)
 rod(rust,0,-.032,0,.415,.055,stone)
 rod(brass,0,-.047,0,.422,.011,metal)
 rod(0x66391d,0,-.002,0,.376,.014,earth)
 loop(rust,0,.001,0,.39,stone,H)
 for(let k=0;k<62;k++){
  const a=rand()*tau,r=Math.sqrt(rand())*.171
  ball(k%5?0x653b26:0xaf815e,r*cos(a),.004,r*sin(a),.013+rand()*.016,.005+rand()*.009,.018,earth)
 }
 const leaves=group('Basil cuttings',0,0,-.065,pot)
 parent=leaves
 for(let j=0;j<13;j++){
  const a=2.395*j,r=.094+.137*rand(),x=r*cos(a),z=.7*r*sin(a)-.047,y=.116+.214*rand()
  line(0x74834d,.006,x*.26,0,z*.26,x,y,z,cotton)
  for(const s of B){
   const l=a+s*.853,u=x+.046*cos(l),v=z+.056*sin(l)
   ball(j%3?0x537838:0x7a9847,u,y,v,.068,.018,.123,cotton,-.235,H-l,.12*s)
   line(0xbabe79,.002,x,y+.008,z,x+.092*cos(l),y+.014,z+.105*sin(l),cotton)
  }
 }
 parent=root
 for(let j=0;j<2;j++){
  const u=2.432+j*.172,z=6.134-j*.238
  rod(cold,u,1.019,z,.121,.148,glass)
  loop(silver,u,1.103,z,.105,metal,H)
  line(green,.007,u,.955,z,u+.056,1.198,z)
  ball(green,u+.083,1.211,z,.134,.016,.078,cotton,0,0,.453)
 }

 // Low armchair. Seat and runners stop short of the open front, where a
 // tilted board keeps the card off the damp boards and in reading light.
 const chair=group('Window chair',0,0,9.249)
 parent=chair
 for(const s of B){
  for(const v of B)line(oak,.053,.425*s,.013,v*.391,.351*s,.467,v*.332,wood,true)
  box(walnut,s*.399,.473,0,.064,.214,.763,wood)
  ball(0x795b41,s*.402,.589,-.029,.166,.111,.796,cotton,-.073)
  for(let j=0;j<8;j++)rod(brass,s*.395,.333,-.33+j*.088,.015,.062)
 }
 box(walnut,0,.369,0,.807,.086,.769,wood)
 ball(0x826947,0,.456,-.051,.827,.211,.784,cotton)
 box(walnut,0,.819,.324,.799,.908,.064,wood,.141)
 ball(0x926344,0,.824,.24,.827,.89,.249,cotton,.138)
 for(let j=-1;j<=1;j++)for(let k=0;k<2;k++)
  ball(walnut,.134*j,.795+k*.173,.134+k*.039,.028,.028,.032,wood)
 // A striped throw has slipped from the arm.
 for(let j=0;j<12;j++){
  const x=.155+j*.023,y=.636+.009*cos(j*1.2)
  const c=j%4===0?cream:j%3===0?rust:blue
  box(c,x,y,-.091,.025,.022,.675,cotton,-.02)
  box(c,x,.45,-.422,.025,.389+.021*sin(j),.026,cotton)
  line(c,.006,x,.274,-.421,x+.009*sin(j),.217,-.435,cotton)
 }
 // Brass standard lamp, green silk shade, guide cable and pull chain.
 rod(ink,-.828,.032,.024,.432,.054)
 rod(brass,-.828,.094,.024,.118,.095)
 rod(brass,-.828,.821,.024,.028,1.538)
 line(ink,.01,-.828,.057,.024,-.684,.008,.36)
 ball(gold,-.828,1.562,.024,.096,.153,.096,metal)
 taper(green,-.828,1.699,.024,.513,.36,cotton)
 rod(warm,-.828,1.513,.024,.474,.013,lamp)
 loop(warm,-.828,1.546,.024,.488,lamp,H)
 loop(warm,-.828,1.828,.024,.358,lamp,H)
 for(const y of [1.514,1.876])loop(gold,-.828,y,.024,y<1.6?.504:.34,metal,H)
 for(let j=0;j<20;j++){
  const t=j*tau/20
  line(0x254137,.004,-.828+.258*cos(t),1.52,.024+.258*sin(t),-.828+.175*cos(t),1.87,.024+.175*sin(t),cotton)
 }
 rod(brass,-.941,1.381,-.083,.006,.248)
 ball(gold,-.941,1.253,-.083,.021,.038,.021,metal)
 const card=target('Night visit','chair83',0,.109,8.949)
 card.rotation.order='YXZ';card.rotation.x=-1.206
 parent=card
 box(walnut,0,0,-.014,.427,.257,.022,wood)
 box(blue,.039,-.019,.001,.373,.19,.005,cotton)
 box(linen,.052,-.018,.004,.366,.182,.004,cotton)
 type('14',rust,.197,-.083,.008,.025,cotton)
 box(cream,-.03,.006,.009,.369,.211,.005,cotton)
 box(ink,-.03,.064,.013,.35,.055,.002,cotton)
 type('NIGHT VISIT / 12',cream,-.03,.064,.016,.022,cotton)
 type('IN 02:00',ink,-.048,.001,.014,.025,cotton)
 type('OUT 02:06',ink,-.038,-.052,.014,.025,cotton)
 for(const y of [.031,-.026,-.081])box(oak,-.021,y,.014,.307,.0017,.002,cotton)
 for(let j=0;j<4;j++)rod(walnut,-.197,.036-j*.034,.014,.012,.003,cotton,H)
 parent=root
 box(oak,0,.038,9.004,.422,.076,.137,wood)
 box(iron,0,.028,8.833,.429,.043,.028,metal)

 // One substantial brass spare. A second physical key exists only for
 // the paired arrangement at the entry. The engraved teeth match.
 function key(name){
  const g=group(name)
  parent=g
  loop(gold,0,.041,0,.046)
  loop(brass,0,.041,0,.036)
  box(gold,0,-.019,0,.014,.082,.008,metal)
  box(iron,.002,-.019,.005,.003,.064,.002,metal)
  for(let j=0;j<3;j++)box(brass,.011,-.035-.011*j,0,j===1?.019:.029,.007,.009,metal)
  box(rust,0,.016,.004,.024,.013,.005,enamel)
  return g
 }
 const spare=key('Spare key'),twin=key('Second key')
 // Window wash and practical lamps. No changes to the global renderer.
 parent=root
 for(const j of [-1,0,1]){
  const x=j*3.176,z=j?4.422:2.998
  rod(ink,x,3.087,z,.018,.364)
  taper(iron,x,2.84,z,.38,.158,enamel)
  rod(warm,x,2.757,z,.353,.016,hallLight)
 }
 const poolLight=(name,color,x,y,z,intensity,radius)=>{
  const l=own(new T.PointLight(color,intensity,radius,2));l.name=name;l.position.set(x,y,z);root.add(l);return l
 }
 const overhead=poolLight('Amber ceiling pool',0xffd5a0,0,2.54,4.87,7,7.4)
 const reader=poolLight('Reading lamp',0xffb267,-.828,1.448,9.273,0,3.9)
 const sleeper=poolLight('Sleeping alcove',0xff973e,-4.321,1.356,.856,0,3.25)
 const shower=own(new T.InstancedMesh(cube,drops,224))
 shower.name='Rain beyond the glass';shower.frustumCulled=false
 root.add(shower)
 for(let i=0;i<224;i++)shower.setColorAt(i,new T.Color(i%5?0x70aabe:cold))
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  rows.forEach(([matrix,color],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,color)})
  if(g.userData.site)mesh.userData.site=g.userData.site
  mesh.receiveShadow=!m.isMeshBasicMaterial
  mesh.computeBoundingSphere()
  g.add(mesh)
 }
 sets.clear()
 let last,setting=1,disposed=false
 function update(t=0,p={}){
  if(disposed)return
  t=Number.isFinite(t)?t:0
  p=p||{}
  const near=Math.max(Math.abs((p.x??0)-X)-1.06,Math.abs((p.z??0)-D))
  const door=smooth(clamp((2.47-near)/1.47))
  for(let j=0;j<2;j++)doors[j].position.x=B[j]*(.6+door*1.22)
  const slot=p.slot===0||p.slot===2?p.slot:1
  if(last===undefined||t<last)setting=slot
  else setting+=(slot-setting)*(1-Math.exp(-Math.min(1,t-last)*10))
  last=t
  const minutes=114+6*setting
  minute.rotation.z=-tau*minutes/60;hour.rotation.z=-tau*minutes/720
  crown.rotation.x=-setting*2.74
  const decision=['light','street','pair','rest'].includes(p.decision)?p.decision:null
  const lit=decision==='light',paired=decision==='pair',rest=decision==='rest',wet=!!p.wet
  const site=Object.hasOwn(shots83,p.site)?p.site:null
  const reveal=site==='pot83'||wet||decision==='street'
  const location=lit?'chair83':paired?'threshold83':rest?'clock83':'pot83'
  function hang(g,x){
   g.position.set(.771,1.2,1.23+x)
   g.rotation.set(0,-H,.042*sin(1.73*t+x),'YXZ')
  }
  if(paired)hang(spare,-.123)
  else if(rest){
   spare.position.set(-3.229,1.122,5.888)
   spare.rotation.set(0,PI,.072,'YXZ')
  }else if(lit){
   spare.position.set(.153,.127,8.937)
   spare.rotation.set(-1.206,PI,.231,'YXZ')
  }else{
   spare.position.set(3.037,1.193+(reveal?.018:-.014),5.835)
   spare.rotation.set(-H,PI,-.717,'YXZ')
  }
  twin.visible=paired
  if(paired)hang(twin,.123)
  leaves.rotation.z=.014*sin(1.17*t)+(location==='pot83'&&reveal?.136:0)
  leaves.rotation.x=.012*cos(t*.87)
  earth.roughness=wet?.193:.907
  earth.color.setScalar(wet?.39:1)
  const day=p.sky===2,night=p.sky===0
  const watch=p.watch||null,reading=watch?watch!=='six':lit,bedside=watch?watch==='both':rest
  lamp.color.setScalar(reading?1.84:.054)
  bedLight.color.setScalar(bedside?1.76:.189)
  calls.color.setScalar(paired?1.9:.122)
  hallLight.color.setScalar(day?.76:1.24)
  overhead.intensity=day?4.7:8.1
  reader.intensity=reading?3.7:0;sleeper.intensity=bedside?3.15:0
  moon.opacity=day?.08:.126+.014*sin(t*.56)
  shower.visible=night
  if(night){
   for(let j=0;j<224;j++){
    const f=(j*.61803398875)%1,fall=(t*(.82+.19*(j%5))+.149*j)%1
    const z=j%3===0?-.386-j%7*.13:10.14+j%7*.19
    o.position.set(9.96*(f-.5)+.251*fall,3.98-4.23*fall,z)
    o.rotation.set(.084,0,.079)
    o.scale.set(.004,.061+.061*(j%4),.004);o.updateMatrix()
    shower.setMatrixAt(j,o.matrix)
   }
   shower.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,door,decision,slot,minutes,key:location,wet,watch,reading,bedside})
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const o of pool)o.dispose?.()
  pool.clear()
 }
 update(0,{sky:0});last=undefined
 return {root,solids:solids83.map(a=>a.slice()),update,dispose}
}
