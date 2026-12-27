import * as T from 'three'

// East Quay Hospital. All dimensions in metres. Lift altitude is continuous
// above the local datum. Station numbers run left, right on each floor.
export const origin86=[205.7,.155,24.38]
const stride=4.4
const world=(x,y,z)=>[origin86[0]+x,origin86[1]+y,origin86[2]+z]
export const views86=Array.from({length:6},(_,site)=>{
 const s=site%2?1:-1,h=(site>>1)*stride
 return {
  eye:world(4+3.323*s,h+[1.819,1.518,1.724,1.531,1.612,1.781][site],7.3+s*.112),
  target:world(4+4.67*s,h+1.18,7.3),
  width:[1.22,1.288,1.195,1.015,1.267,1.25][site],
  height:[.932,.895,.887,.79,.936,.935][site]
 }
})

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
 J:['002020230414'],K:['0004','200224'],Q:['0020240400','1224'],Z:['00200424'],X:['0024','0420'],V:['0002142220'],'/':['0420']
})
const teal=0x1d6a73,signal=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39

export function infirmary86(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='East Quay Hospital';root.position.set(...origin86)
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



 const stone=surface('Green terrazzo',.342,.087),wood=surface('Oiled birch',.45,.058),
 metal=surface('Brushed steel',.317,.617),enamel=surface('Porcelain',.219,.111),cotton=surface('Laundered cotton',.904)
 const wash=shine('Frosting',.139),bulb=shine('Emergency strips'),light=shine('Warm fluorescent')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Old glazing';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=861217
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
 seed=861217
 const shade=shine('Contact falloff',.78)
 shade.map=texture(48,(x,z)=>[255,239*clamp(1-4*((x-.5)**2+(z-.5)**2))**2])
 const sheet=own(new T.PlaneGeometry())
 const shadow=(x,y,z,w,d)=>add(sheet,shade,0x100c14,x,y,z,w,d,1,-H)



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


 const fixed=new Set()
 function orient(label,p,x,y,z,a,pitch=0){
  const g=group(label,x,y,z,p)
  fixed.add(label)
  g.rotation.order='YXZ';g.rotation.set(pitch,a,0)
  return g
 }
 const levels=['Admissions','Ward Six','Night Service'].map((name,i)=>group(name,0,i*stride))
 const glassLight=shine('Reflected strip light',.31)
 glassLight.map=texture(96,(u,v)=>{
  const x=2*u-1,z=2*v-1
  const feather=clamp(1-x*x-(z+.02*sin(95*u))**2)
  const streak=clamp(1-11*Math.abs(z)-x*x)
  return [220+rand()*33,feather*(67+rand()*43)+135*streak]
 })
 const bloom=shine('Porcelain glow',.43)
 bloom.map=shade.map
 bloom.blending=T.AdditiveBlending
 const reflect=(c,x,z,w,d)=>add(sheet,glassLight,c,x,.005,z,w,d,1,-H)
 const halo=(c,x,y,z,w,h)=>add(sheet,bloom,c,x,y,z,w,h,1)
 const accents=[0x1d6664,0x32627c,0x875031]
 const names=['ADMISSIONS','WARD SIX','NIGHT SERVICE']
 const sections=['DISPATCH','BEDSIDE','LAUNDRY']
 const liftPanels=[], indicators=[], clocks=[]
 const gates=group('Laundry security grille',6.3,0,7.3,levels[2])
 const gateLamp=shine('Laundry access')
 const beacon=shine('Quay beacon')
 function poolLight(name,p,c,x,y,z,power,range){
  const bulb=own(new T.PointLight(c,power,range,2))
  bulb.name=name
  bulb.position.set(x,y,z)
  p.add(bulb)
  return bulb
 }

 // A weathered piled foundation and open non-slip gangway.
 box(iron,4,-.781,9.271,10.83,1.196,12.181,metal)
 for(const x of [-1.16,1.38,4,6.62,9.15])for(const z of [3.352,9.15,15.148]){
  rod(steel,x,-1.287,z,.542,2.498)
  for(const y of [-.66,-1.708,-1.942])rod(y===-1.708?rust:iron,x,y,z,.655,.124)
 }
 for(const s of B){
  for(const y of [-.298,-.617,-1.215]){
   box(y===-.617?orange:sea,4,y,9.25+s*6.146,10.966,.113,.134,enamel)
   box(steel,4+s*5.432,y,9.25,.12,.107,12.323,metal)
  }
  for(const y of [.162,.54,1.012])box(y===1.012?brass:steel,s*1.243,y,1.504,.056,.051,3,metal)
  for(let i=0;i<5;i++)box(iron,s*1.242,.51,.05+i*.722,.073,1.022,.066,metal)
  box(cold,s*1.205,.178,1.482,.014,.026,2.937,bulb)
  box(orange,s*1.157,.002,1.485,.04,.004,2.964,enamel)
 }
 box(iron,0,-.114,1.502,2.6,.211,3.004,metal)
 for(let k=0;k<24;k++)box(k%7?glaze:steel,0,-.009,(k+.5)/8,2.513,.018,.117,enamel)
 reflect(cold,0,1.57,2.245,2.81)
 // Continuous service risers, masonry ribs and a recessed ventilator crown.
 for(const x of [-1.297,1.321,4.017,6.316,9.296]){
  box(steel,x,6.591,3.102,.179,13.171,.194,metal)
  box(silver,x,6.628,3.014,.045,13.132,.026,metal)
 }
 box(iron,4,13.177,9.25,11,.235,12.5,metal)
 box(glaze,4,13.341,9.25,10.778,.112,12.278,enamel)
 for(const s of B){
  box(iron,4+s*5.417,13.437,9.25,.16,.337,12.433,metal)
  box(iron,4,13.437,9.25+s*6.166,10.83,.337,.161,metal)
  const x=4+s*2.21
  box(steel,x,13.972,9.56,2.98,1.151,4.19,metal)
  box(iron,x,14.594,9.56,3.136,.127,4.338,metal)
  slats(silver,x,13.68,7.45,2.78,8,.097)
  for(const d of [8.59,10.54]){
   rod(ink,x,14.688,d,1.689,.072)
   loop(silver,x,14.735,d,1.587,metal,H)
   for(let j=0;j<9;j++)box(steel,x,14.741,d,.021,.018,1.571,metal,0,j*PI/9)
  }
 }
 rod(silver,4.26,14.69,13.67,.083,2.617)
 rod(red,4.26,16.054,13.67,.164,.188,beacon)
 const facade=orient('Hospital fascia',root,4,3.633,3.102,PI)
 parent=facade
 box(deep,0,0,0,10.877,.894,.127,enamel)
 type('EAST QUAY HOSPITAL',cream,-.52,.021,.082,.482,light)
 for(const [w,h] of [[.633,.157],[.157,.633]])box(cold,4.1,0,.079,w,h,.048,bulb)
 for(const y of [-.421,.421])box(brass,0,y,.093,10.886,.032,.014,metal)
 halo(warm,-.52,.006,.109,9.64,1.199)
 parent=gates
 box(iron,0,1.228,0,.052,2.456,2.377,metal)
 for(let j=0;j<29;j++)box(j%3?steel:silver,0,.046+j*.084,0,.085,.026,2.377,metal)
 box(orange,0,.069,0,.122,.126,2.379,enamel)
 for(const s of B)box(brass,0,1.187,s*1.121,.123,2.374,.029,metal)

 // Telescoping landing doors park in the 40 cm jambs. Each landing
 // remains sealed until the travelling floor has arrived at its datum.
 for(let i=0;i<3;i++){
  const floor=levels[i],accent=accents[i]
  parent=floor
  for(const [x,z,w,d] of [[4,7.5,11,9],[.75,13.75,4.5,3.5],[7.65,13.75,3.7,3.5]]){
   box(steel,x,-.132,z,w,.244,d)
   box(0x737b76,x,-.009,z,w,.018,d,enamel)
  }
  for(let j=0;j<11;j++)box(iron,-1+j,.0006,7.5,.008,.001,8.984,stone)
  for(let j=1;j<=8;j++)box(iron,4,.0007,3+j,10.972,.001,.008,stone)
  for(const s of B){
   // Flush-glazed elevations with obscured lower panes, thin side rails
   // and a continuous warm handrail interrupted at the entrance.
   const x=4+s*5.421
   box(accent,x,.491,9.25,.149,.982,12.351)
   box(plaster,x,3.649,9.25,.151,1.029,12.354)
   box(cold,x,2.048,9.25,.024,2.211,12.335,glass)
   for(let j=0;j<7;j++)box(iron,x,2.064,3.187+j*2.019,.157,2.19,.096,metal)
   for(const y of [1.02,1.748,3.119])box(silver,x,y,9.25,.157,.059,12.326,metal)
   box(cold,x-s*.031,1.38,9.25,.018,.598,12.272,wash)
   box(woodTint(i),x-s*.135,.891,9.25,.064,.067,12.25,wood)
   for(const d of [4.548,10.45,13.708]){
    box(iron,x-s*.094,1.992,d,.048,.296,.346,metal)
    box(warm,x-s*.141,1.999,d,.067,.201,.243,light)
   }
   const a=s<0?-1.497:1.101,b=s<0?-1.1:9.497,w=b-a,u=(a+b)*.5
   box(accent,u,.472,3.123,w,.944,.166)
   box(cold,u,2.021,3.124,w,2.198,.044,glass)
   box(iron,u,1.042,3.124,w,.10,.195,metal)
   box(iron,u,3.015,3.124,w,.07,.199,metal)
   if(s>0)for(let k=0;k<20;k++)box(k%3?mint:silver,5.29,2.893-k*.054,3.218,8.21,.027,.084,metal,.402)
   const left=s<0
   const width=left?4.5:3.7
   const middle=left?.75:7.65
   box(accent,middle,1.022,15.383,width,2.044,.194)
   box(steel,middle,3.881,15.377,width,.59,.193,metal)
   box(cold,middle,2.803,15.411,width,1.602,.038,glass)
   for(let j=0;j<6;j++)box(iron,middle+(j-2.5)*width/6,2.803,15.404,.054,1.662,.141,metal)
   box(iron,middle,.74,15.08,width-.358,1.48,.448,metal)
   for(let j=0;j<6;j++){
    const x=middle+(j-2.5)*(width-.36)/6
    box(j===i?teal:glaze,x,.801,14.871,(width-.412)/6-.019,1.297,.085,enamel)
    box(cream,x,1.314,14.818,.198,.074,.027,cotton)
    box(brass,x,.816,14.818,.17,.038,.041,metal)
    slats(steel,x,.245,14.822,.181,3,.035)
   }
   shadow(middle,.003,15.126,width-.102,.704)
   const d=s<0?4.549:9.25
   const length=s<0?3.102:1.5
   box(plaster,6.3,2.061,d,.142,4.122,length)
   box(accent,6.3,.592,d,.181,1.184,length,enamel)
   box(walnut,6.3,1.19,d,.203,.091,length,wood)
   box(iron,6.3,1.258,7.3+s*1.24,.205,2.516,.074,metal)
  }
  if(i){
   box(accent,0,.513,3.132,2.211,1.026,.166)
   box(cold,0,2.102,3.121,2.212,2.259,.052,glass)
   box(iron,0,1.042,3.124,2.204,.101,.201,metal)
  }
  box(plaster,4,3.57,3.168,10.977,1.125,.095)
  if(!i)for(const s of B)box(mint,s*1.297,1.425,3.284,.385,2.85,.042,glass)
  box(accent,6.3,3.31,7.3,.151,1.617,2.424)
  box(cold,6.3,2.531,7.3,.213,.071,2.419,i===2?gateLamp:bulb)
  box(plaster,7.9,2.061,10,3.197,4.122,.164)
  box(accent,7.9,.579,10,3.195,1.158,.192,enamel)
  box(woodTint(i),7.9,1.185,10,3.196,.097,.21,wood)
  for(const s of B){
   // The shaft is separate from the walkable rear bays.
   box(iron,4.4+s*1.358,2.08,13.75,.084,4.64,3.497,metal)
   box(glaze,4.4+s*1.201,1.311,12.055,.398,2.622,.203,metal)
   box(brass,4.4+s*1.019,1.308,11.941,.033,2.609,.057,metal)
  }
  box(ink,4.4,2.035,15.451,2.8,4.49,.087)
  box(glaze,4.4,3.379,12.056,2.798,1.555,.211,metal)
  box(steel,4.4,-.011,11.992,2,.022,.181,metal)
  box(ink,3.199,1.197,11.954,.213,.398,.071,enamel)
  rod(silver,3.199,1.165,11.885,.144,.082,metal,H)
  rod(gold,3.199,1.165,11.837,.109,.024,bulb,H)
  const sign=orient('Wayfinding '+i,floor,4.4,2.91,11.938,PI)
  parent=sign
  box(ink,0,0,0,2.644,.467,.072,enamel)
  type((i?i:'G')+' / LIFT',warm,.082,.032,.059,.16,light)
  for(let j=0;j<3;j++){
   const dot=shine('Floor '+i+' / stop '+j)
   indicators.push({dot,j})
   box(j===i?warm:cold,.846+j*.105,0,.052,.068,.074,.011,dot)
  }
  parent=orient('Room plate '+i,floor,6.212,2.947,7.3,-H)
  box(deep,0,0,0,2.006,.431,.058,enamel)
  type(sections[i],pearl,0,0,.049,.187,bulb)
  parent=orient('Lobby '+i,floor,1.26,2.946,11.388,PI)
  box(accent,0,0,0,3.601,.664,.087,enamel)
  type(names[i],cream,0,.046,.073,.278,light)
  for(const s of B)rod(steel,s*1.579,.793,0,.023,1.091)
  parent=floor
  for(const s of B)for(let j=0;j<3;j++){
   // Three leaves are ganged onto one track on either side.
   const leaf=group('Landing '+i+' / '+s+' / '+j,4.4,1.292,12.013+.039*j,floor)
   liftPanels.push({leaf,s,j,i})
   parent=leaf
   box(j===2?0x496366:steel,0,0,0,.334,2.584,.033,metal)
   box(silver,0,.108,-.019,.291,.055,.007,metal)
   box(brass,0,.06,-.019,.285,.011,.007,metal)
  }
  parent=floor
  for(const z of [4.18,7.3,10.76,13.936]){
   for(const x of z>11?[.831,7.992]:[1.447,4.656,...(z<=10?[7.964]:[])]){
    box(iron,x,4.079,z,1.47,.139,.518,metal)
    box(pearl,x,3.993,z,1.346,.047,.407,light)
    for(let j=0;j<5;j++)box(glaze,x+(j-2)*.242,3.966,z,.018,.018,.404,metal)
    reflect(i===1?cold:warm,x,z,1.992,1.076)
   }
  }
  for(const x of [.647,5.394,8.743])for(const dx of [-.077,.077]){
   const last=x>3&&x<6?11.764:15.253
   box(dx<0?steel:brass,x+dx,3.879,(last+3.24)*.5,.048,.049,last-3.24,metal)
  }
  for(const x of [.424,5.893]){
   box(accents[i],x,.002,7.434,.021,.003,8.043,enamel)
   box(linen,x+.063,.002,7.434,.019,.003,8.039,enamel)
  }
  // Visiting hours have ended. The raised blinds retain reflections of
  // the fluorescent ceiling in the upper casements, above the frosted glass.
  for(const x of [-1.376,9.373]){
   for(let n=0;n<5;n++){
    const z=4.031+2.033*n,y=2.645+n*.037
    box(cold,x,y,z,.008,.019,1.612,wash)
    box(pearl,x,y-.054,z,.008,.025,1.574,wash)
   }
  }
  // A spare bank of coat hooks, signed-off shift notes and one missing
  // rectangle of paint. Everything projects less than 22 cm into the bay.
  for(const s of B){
   const x=s<0?.934:7.764
   box(oak,x,1.846,15.24,2.67,.297,.067,wood)
   for(let j=0;j<7;j++){
    const u=x+(j-3)*.368
    rod(brass,u,1.864,15.153,.037,.125,metal,H)
    rod(brass,u,1.889,15.104,.031,.063)
    if(j===i*2||j===4)box(linen,u,1.734,15.112,.147,.223,.017,cotton,0,0,.079)
   }
  }
  poolLight(names[i]+' pool',floor,i===1?0xbbe9ff:0xffcb8d,1.446,3.644,7.303,10.9,6.23)
 }
 function woodTint(i){return i===1?silver:oak}
 const cab=group('Travelling lift',4.4,0,13.75)
 parent=cab
 box(ink,0,-.086,-.012,2.582,.172,3.354,metal)
 box(mint,0,-.008,-.019,2.527,.016,3.333,enamel)
 box(iron,0,2.686,0,2.578,.152,3.196,metal)
 box(cream,0,2.597,0,1.656,.047,1.984,light)
 box(deep,0,1.313,1.554,2.567,2.626,.073,enamel)
 box(honey,0,.91,1.494,2.445,.062,.088,wood)
 for(const s of B){
  box(mint,s*1.247,1.318,0,.065,2.636,3.171,enamel)
  box(brass,s*1.191,.92,0,.076,.065,2.97,metal)
  box(cold,s*1.129,1.317,1.502,.042,2.577,.022,bulb)
 }
 box(ink,-.556,1.531,1.503,.488,.971,.037,metal)
 for(let j=0;j<3;j++){
  const y=1.222+.29*j
  rod(silver,-.556,y,1.439,.204,.068,metal,H)
  const dot=shine('Cab call '+j)
  indicators.push({dot,j})
  rod(warm,-.556,y,1.399,.156,.017,dot,H)
 }


 // The six stations have a common work-surface datum. Their facing normal
 // is local +Z, so switches and labels keep their left-to-right order.
 const furniture=[],props=[]
 for(let j=0;j<6;j++){
  const i=j>>1,side=j%2?1:-1,a=-side*H,floor=levels[i]
  const x=4+4.67*side,staffed=j===0||j===2
  const body=orient('Counter '+j,floor,x,0,7.3,a)
  furniture.push(body);parent=body
  const d=staffed?.295:.105,width=staffed?1.026:1.382
  const c=j===5?steel:i===1?mint:woodTint(i)
  shadow(0,.004,d,2.946,width+.128)
  if(staffed)shadow(-.698,.004,-.497,.787,.566)
  if(j!==3){
   box(iron,0,.425,d,2.824,.817,width-.112,metal)
   for(const s of B){
    box(c,s*1.384,.467,d,.051,.862,width-.083,wood)
    box(iron,s*1.421,.479,d,.016,.803,width-.112,metal)
   }
   for(let k=0;k<4;k++){
    const u=(k-1.5)*.676
    box(j===5?glaze:accents[i],u,.491,d+width*.5-.047,.651,.624,.054,enamel)
    box(silver,u,.637,d+width*.5,.203,.031,.049,metal)
    box(steel,u,.754,d+width*.5,.163,.076,.024,metal)
    box(linen,u,.754,d+width*.5+.018,.131,.05,.009,cotton)
   }
   box(c,0,.885,d,2.921,.096,width,wood)
   box(j===5?linen:pearl,0,.945,d,2.93,.024,width,enamel)
   box(brass,0,.914,d+width*.5,.034+2.886,.023,.011,metal)
   box(steel,0,.843,d+width*.5,.022+2.859,.041,.024,metal)
   box(warm,0,.843,d+width*.5+.016,2.801,.01,.009,light)
   reflect(warm,0,d+width*.5+.243,2.793,.371)
  }
  if(staffed){
   // Tired night desk with clipped pens, staggered files and a brass
   // task light. Keep the ledger in the central cone of the lens.
   rod(iron,.964,.973,.204,.359,.032)
   rod(brass,.964,1.212,.204,.038,.468)
   line(brass,.032,.964,1.443,.204,.808,1.535,.184)
   box(j?blue:green,.798,1.501,.168,.391,.119,.222,enamel,-.201,-.079,.097)
   box(warm,.797,1.44,.187,.323,.03,.185,light,-.201,-.079,.097)
   for(let n=0;n<4;n++){
    box([plum,blue,sea,oak][n],-.971,.979+.044*n,.398,.476,.041,.324,cotton,0,sin(n)*.06)
    box(cream,-.971,.979+.044*n,.404,.468,.034,.325,cotton,0,sin(n)*.06)
   }
   taper(glaze,.691,1.021,.52,.119,.128,metal)
   for(let n=0;n<4;n++)rod([red,iron,brass,steel][n],.671+n*.015,1.098+.005*n,.52,.01,.196,metal,.03*n,0,(1-n)*.14)
  }
  props.push(target(['Visitors ledger','Dispatch switchboard','Ward chart','Bedside receiver','Tea urn','Laundry pad'][j],j,floor,x,1.18,7.3,a))
 }
 const orangeLamp=shine('Orange relief lamp'), greenLamp=shine('Green kettle lamp')
 const notice=group('White notice',-.354,1.43,-.196,furniture[0])
 parent=notice
 // Folded wire stand and clip make this a removable counter notice.
 box(pearl,0,0,0,.259,.311,.007,cotton)
 for(const s of B)line(silver,.009,s*.062,.12,-.015,s*.069,-.464,-.067)
 box(iron,0,-.464,-.069,.206,.042,.06,metal)
 box(steel,0,.151,.012,.096,.037,.016,metal)
 for(let k=0;k<6;k++)box(k?glaze:ink,-.017,.066-.023*k,.006,k===5?.07:.163,k?.006:.012,.002,cotton)
 notice.rotation.y=.229
 notice.rotation.x=-.157
 // The chart is a clipped field sheet. The admission ledger has two
 // leaves, a hollow gutter, a dark binding and its own cloth bookmark.
 for(const j of [0,2]){
  const folio=props[j],chart=j===2
  folio.rotation.order='YXZ';folio.rotation.x=chart?-.894:-.983
  parent=folio
  box(chart?oak:plum,0,0,-.044,.805,.567,.049,wood)
  box(steel,0,-.259,.001,.816,.023,.078,metal)
  for(const s of B)box(brass,.375*s,-.23,-.012,.062,.069,.026,metal)
  if(chart){
   box(linen,0,.002,-.007,.699,.494,.029,cotton)
   box(pearl,.009,0,.011,.681,.487,.009,cotton,0,0,.014)
   box(steel,0,.242,.024,.276,.054,.029,metal)
   box(silver,0,.242,.044,.171,.026,.021,metal)
   type('WARD SIX',deep,0,.15,.021,.048,cotton)
   for(let n=0;n<12;n++)box(n%3?mint:red,0,.093-.026*n,.018,.585,n%3?.0017:.0027,.002,cotton)
   for(let n=0;n<15;n++)box(mint,(n-7)*.0416,-.05,.018,.0014,.288,.002,cotton)
   for(let k=0;k<2;k++){
    const points=Array.from({length:21},(_,i)=>[(i-10)*.028,(k?-.11:.02)+.019*sin(1.53*i)+.042*sin(i*.29+k*PI)+.014*rand(),.024])
    path(k?blue:rust,.0042,points,cotton,true)
    for(let i=0;i<points.length;i+=4)ball(k?blue:rust,...points[i],.009,.009,.003)
   }
   line(blue,.014,.314,-.173,.034,.298,.106,.034,metal)
   line(brass,.019,.303,.066,.035,.299,.096,.035,metal)
  }else{
   box(ink,0,0,-.013,.068,.55,.033,wood)
   for(const s of B){
    box(cream,s*.187,0,.009,.364,.513,.063,cotton,0,-s*.043)
    box(pearl,s*.187,0,.043,.364,.506,.006,cotton,0,-s*.043)
    type(s<0?'VISITORS':'RETURN',deep,s*.186,.18,.059,.038,cotton)
    for(let n=0;n<9;n++){
     box(n===0?rust:mint,.184*s,.129-.04*n,.058,.312,.0022,.002,cotton)
     if(n>=8||n===5&&s>0)continue
     const u=-.131+.184*s,h=.112-.04*n
     const pts=Array.from({length:15},(_,i)=>[u+i*(.008+.002*sin(n*5)),h+.006*sin(i*2.11+n)+rand()*.011,.061])
     path(n%3?ink:blue,.0036,pts,cotton,true)
     box(steel,u+.212,h,.061,.054,.005,.003,cotton)
    }
   }
   box(rust,-.014,-.033,.057,.019,.577,.005,cotton,0,0,.062)
  }
  parent=furniture[j]
  for(const s of B)line(brass,.029,s*.313,.962,-.123,s*.313,1.231,-.126)
  shadow(0,.96,.116,1.124,.551)
 }

 // The far clock is mechanical. Its minute hand creeps, but the hour
 // remains just after two even if a saved game restores a large world time.
 const dispatch=props[1]
 parent=dispatch
 box(iron,0,.047,-.102,1.047,.54,.251,metal)
 box(teal,0,.047,.024,1.026,.519,.027,enamel)
 for(const s of B){
  stud(.463*s,.256,.043,.026)
  stud(.463*s,-.162,.043,.026)
 }
 rod(ink,-.24,.064,.066,.392,.066,metal,H)
 rod(linen,-.24,.064,.106,.358,.024,cotton,H)
 loop(brass,-.24,.064,.125,.357,metal)
 for(let j=0;j<60;j++){
  const a=tau*j/60
  box(j%5===0?ink:blue,-.24+.146*sin(a),.064+.146*cos(a),.12,j%5?.003:.008,j%5?.009:.026,.003,cotton,0,0,-a)
 }
 for(let j=0;j<3;j++){
  const g=group(['Hour','Minute','Sweep'][j],-.24,.064,.126+.005*j,dispatch)
  clocks.push(g);parent=g
  box(j===2?red:ink,0,[.039,.056,.052][j],0,[.011,.008,.004][j],[.103,.137,.159][j],.004,metal)
 }
 parent=dispatch
 rod(brass,-.24,.064,.151,.028,.01,metal,H)
 for(let i=0;i<4;i++){
  const u=.077+.092*i
  rod(ink,u,.02,.052,.054,.025,metal,H)
  rod(silver,u,.02,.074,.031,.025,metal,H)
  rod(i===2?orange:mint,u,.114,.05,.038,.031,i===2?orangeLamp:bulb,H)
  box(cream,u,-.079,.043,.068,.032,.014,cotton)
  line(iron,.005,u-.022,-.079,.051,u+.019,-.079,.051,cotton,true)
 }
 path(ink,.014,[[.074,.023,.099],[.065,-.111,.173],[.162,-.167,.219],[.263,-.111,.17],[.263,.02,.087]],metal)
 slats(ink,.219,.184,.042,.342,5,.016)
 rod(steel,.389,.338,-.077,.127,.052)
 rod(orange,.389,.408,-.077,.104,.112,orangeLamp)
 ball(orange,.389,.463,-.077,.105,.049,.105,orangeLamp)
 for(const j of [0,1,2])rod(brass,.389,.368+.031*j,-.077,.111,.009)
 parent=furniture[1]
 for(const s of B){
  rod(iron,s*.876,1.061,.042,.127,.201)
  rod(steel,s*.876,1.163,.042,.142,.025)
  line(ink,.041,.876*s,1.183,.042,.96*s,1.398,-.098)
  rod(deep,s*.96,1.426,-.098,.183,.09,enamel,H)
  rod(ink,s*.96,1.426,-.051,.128,.026,metal,H)
 }
 for(let j=0;j<28;j++)loop(iron,.871-.007*j,1.065-.062*sin(PI*j/27),.117+.006*j,.047,metal,0,H)

 // A low cot and tucked blanket support a hinged patient tray.
 parent=furniture[3]
 for(const s of B){
  for(const t of B){
   rod(steel,1.221*s,.422,.109+.494*t,.064,.661)
   loop(ink,1.221*s,.111,.109+.494*t,.181,metal)
  }
  box(mint,s*1.281,.636,.11,.122,.439,1.194,enamel)
  rod(silver,s*1.283,.907,.108,.041,1.112,metal,H)
 }
 box(iron,0,.476,.108,2.588,.144,1.174,metal)
 box(cream,0,.619,.098,2.484,.187,1.122,cotton)
 ball(pearl,-.942,.759,.069,.553,.226,1.093,cotton,0,0,.09)
 box(blue,.636,.719,.084,1.175,.043,1.111,cotton)
 for(let i=0;i<8;i++)ball(i%3?blue:0x42698b,.19+i*.131,.743,.086,.243,.079,1.131,cotton)
 box(cream,.133,.769,.078,.09,.038,1.087,cotton)
 for(const s of B)rod(steel,s*.439,.819,-.141,.035,.288)
 box(oak,0,.928,.061,1.204,.061,.801,wood)
 box(cream,0,.954,.059,1.168,.019,.78,enamel)
 const radio=props[3],lamps=[],keys=[]
 parent=radio
 box(walnut,0,.022,-.044,.826,.476,.256,wood)
 box(gold,0,.016,.088,.793,.445,.014,metal)
 box(deep,0,.016,.101,.778,.431,.018,enamel)
 box(ink,0,.136,.114,.68,.127,.011,enamel)
 for(let j=0;j<41;j++)box(j%5?mint:warm,.0158*(j-20),.136,.126,.004,j%5?.029:.077,.004,bulb)
 const needle=group('Tuning needle',0,.136,.13,radio)
 parent=needle
 box(orange,0,0,0,.011,.111,.009,bulb)
 parent=radio
 for(const s of B){
  stud(.369*s,.202,.118,.018)
  stud(.369*s,-.181,.118,.018)
 }
 for(let j=0;j<3;j++){
  const title=['CALL','ROOM','LINE'][j],x=.226*(j-1)
  const lamp=shine(title+' light')
  lamps.push(lamp)
  parent=radio
  type(title,j===0?warm:cold,x,.002,.121,.044,lamp)
  const key=group(title,x,-.101,.124,radio)
  key.userData.index=j
  keys.push(key)
  parent=key
  box(0x252329,0,0,0,.203,.109,.061,metal)
  box(j===0?honey:blue,0,0,.038,.184,.084,.037,enamel)
  box(j===0?warm:cold,0,.011,.061,.117,.017,.009,lamp)
 }

 // Nickel urn, tea-stained ceramic and a bent wire handle.
 parent=props[4]
 rod(ink,-.113,-.191,0,.476,.056)
 rod(steel,-.113,.083,0,.437,.5)
 rod(brass,-.113,.298,0,.443,.069)
 taper(silver,-.113,.353,0,.451,.077)
 rod(ink,-.113,.417,0,.081,.063,enamel)
 for(const y of [-.141,.226])rod(silver,-.113,y,0,.456,.041)
 for(const s of B)loop(iron,-.113+.234*s,.137,0,.137,metal)
 line(brass,.043,-.113,.064,.201,-.113,.064,.327)
 rod(brass,-.113,.038,.327,.036,.098)
 rod(iron,-.113,.117,.327,.029,.084)
 box(deep,-.113,.16,.327,.12,.019,.034,enamel)
 rod(mint,.004,-.062,.182,.042,.03,greenLamp,H)
 box(linen,-.113,.162,.214,.144,.058,.021,enamel)
 type('TEA',oak,-.113,.162,.227,.028,metal)
 const mugs=[]
 for(const x of [.249,.453]){
  const mug=group('Yellow mug '+(mugs.length+1),x,-.222,.219,props[4])
  mugs.push(mug);parent=mug
  rod(gold,0,.07,0,.124,.135,enamel)
  rod(walnut,0,.138,0,.107,.005,enamel)
  loop(linen,0,.139,0,.119,enamel,H)
  loop(gold,.064,.081,0,.066,enamel)
  shadow(0,.002,0,.191,.18)
 }
 parent=furniture[4]
 box(iron,0,.969,-.179,1.286,.019,.298,metal)
 for(let n=0;n<7;n++){
  box(n%2?mint:linen,-1.161+.063*n,1.072,.256,.059,.223,.126,cotton,0,0,.093)
  box(orange,-1.171+.063*n,1.112,.331,.033,.053,.015,cotton)
 }
 for(const x of [-1.226,-.678])box(oak,x,1.078,.246,.047,.25,.24,wood)
 const steam=group('Steam',-.119,.41,-.017,props[4])
 const vapour=shine('Tea vapour',.087)
 parent=steam
 for(let k=0;k<9;k++)ball(pearl,.026*sin(k*.842),k*.031,.021*cos(k),.041+.012*k,.091,.032+.011*k,vapour)

 // A pressed blue porter coat on sloping linen. Two stitched rows leave
 // an open pocket, with the torn slip standing clear of the front seam.
 const pad=props[5]
 pad.rotation.order='YXZ';pad.rotation.x=-.965
 parent=pad
 box(plaster,0,0,-.082,1.07,.641,.102,cotton)
 box(cream,0,0,-.028,1.026,.623,.037,cotton)
 const coat=group('Blue porter jacket',0,0,0,pad)
 parent=coat
 const denim=0x235881,selvedge=0x477ea5
 box(denim,0,0,.018,.638,.57,.056,cotton)
 for(const s of B){
  box(denim,.328*s,-.008,.059,.184,.484,.067,cotton,0,0,-s*.316)
  ball(denim,.289*s,.204,.043,.205,.139,.092,cotton,0,0,-s*.36)
  box(selvedge,.387*s,-.207,.088,.173,.069,.054,cotton,0,0,-s*.316)
  box(steel,.357*s,-.224,.116,.019,.017,.009,metal)
  box(denim,.078*s,.193,.081,.125,.185,.041,cotton,0,0,-s*.409)
  line(silver,.008,.046*s,.101,.104,.123*s,.275,.104,cotton,true)
 }
 box(ink,0,.242,.055,.121,.086,.016,cotton)
 box(cream,0,.243,.066,.078,.029,.009,cotton)
 box(selvedge,0,-.074,.05,.039,.411,.009,cotton)
 for(let j=0;j<5;j++)rod(brass,0,.081-.079*j,.069,.018,.013,metal,H)
 box(ink,.159,.028,.072,.151,.026,.041,cotton)
 box(blue,.159,-.052,.091,.162,.164,.037,cotton)
 for(const s of B)for(let j=0;j<9;j++)box(linen,.159+.073*s,.021-j*.017,.112,.002,.01,.004,cotton)
 box(selvedge,.159,.021,.108,.162,.031,.019,cotton)
 const slip=group('Torn slip',.166,.049,.099,coat)
 slip.rotation.z=-.135
 parent=slip
 box(linen,0,.031,0,.121,.104,.009,cotton)
 for(let j=0;j<11;j++)box(linen,-.055+j*.011,.082,0,.011,.008+rand()*.019,.008,cotton)
 for(let j=0;j<3;j++)box(ink,-.009,.023+.014*j,.006,j===0?.042:.073,.003,.002,cotton)
 parent=furniture[5]
 for(let j=0;j<6;j++){
  box(j%2?cream:linen,-1.037,1.008+.084*j,.062,.54,.081,.582,cotton,0,.031*sin(j))
  ball(pearl,-1.04,1.006+.084*j,.343,.521,.076,.066,cotton)
 }
 for(const s of B)rod(steel,.327*s,1.06,-.13,.038,.206)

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
  for(let n=g;n;n=n.parent)if(Number.isInteger(n.userData.site)){mesh.userData={...n.userData,...g.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()
 const fraction=n=>Number.isFinite(n)?clamp(n):0


 const staff=nightStaff(levels)
 const bedside=poolLight('Night reading light',root,0xffdba1,7.94,2.166,7.29,4.42,4.247)
 let disposed=false,prior=-1,then,pressedAt
 function update(t=0,state={}){
  if(disposed)return
  t=Number.isFinite(t)?t:0
  state=state||{}
  const level=state.level===1||state.level===2?state.level:0
  const height=Number.isFinite(state.height)?Math.min(8.8,Math.max(0,state.height)):level*stride
  const door=fraction(state.door),access=state.access===true
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<6?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const wet=(state.sky??0)===0,day=state.sky===2
  const nearest=Math.round(height/stride)
  cab.position.y=height
  for(const {leaf,s,j,i} of liftPanels){
   const f=level===i&&Math.abs(height-i*stride)<.01?door:0
   leaf.position.x=4.4+s*((1-f)*(j+.5)/3+f*1.174)
  }
  for(const {dot,j} of indicators)dot.color.setScalar(j===nearest?2.25:.085)
  gates.visible=!access
  gateLamp.color.setHex(access?0x73fbb7:0xff643a)
  glass.opacity=wet?.204:day?.126:.158
  glassLight.opacity=(wet?.392:day?.17:.257)+.016*sin(3.119*t)
  bulb.color.setScalar(day?.827:1.281)
  light.color.setScalar(day?.851:1.262)
  beacon.color.setScalar(1.4+.61*sin(4.737*t))
  orangeLamp.color.setScalar(decision===2?1.99+.107*sin(4.126*t):.136)
  greenLamp.color.setScalar(decision===4?2.092:.19)
  bedside.position.y=height+2.166
  bedside.intensity=day?2.239:4.692
  bedside.color.setHex(decision===2&&level===0?0xff9345:level===1?0x9ed8ff:0xffcd84)
  notice.visible=decision===3
  coat.visible=decision<2
  mugs[1].visible=decision===4
  steam.position.y=.414+.028*sin(t*2.337)
  steam.rotation.y=.714*t
  vapour.opacity=.083+.023*sin(t*2.74)
  const second=((t%60)+60)%60
  clocks[0].rotation.z=-tau*(2+second/3600)/12
  clocks[1].rotation.z=-tau*second/3600
  clocks[2].rotation.z=-tau*second/60
  if(index!==prior||then>t)pressedAt=t
  const bounce=.013*Math.exp(-9*(t-pressedAt))
  for(let i=0;i<3;i++){
   lamps[i].color.setScalar(index===i?1.68:.398)
   keys[i].position.z=index===i?.105-bounce:.124
  }
  needle.position.x=.223*(index-1)+bounce
  prior=index;then=t
  staff.update(t,{site,decision})
  Object.assign(root.userData,{height,level,site,access,door,index,decision})
 }
 function dispose(){
  if(disposed)return
  disposed=true
  staff.dispose()
  root.removeFromParent()
  root.clear()
  for(const item of pool)item.dispose?.()
  pool.clear()
 }
 update();prior=-1
 return {root,update,dispose}
}


// The portrait loft, eyelids and swept tubes use the same local millimetre
// rig as the cab crew. The haircuts, uniforms, poses and faces belong here.
function nightStaff(floors){
 const {sin,cos,abs,exp,sqrt,hypot,min,max,PI}=Math, TAU=2*PI, signs=[-1,1]
 const mix=(a,b,p)=>a+(b-a)*p
 const clamp=(x,a=0,b=1)=>Number.isFinite(x)?max(a,min(b,x)):0
 const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
 const peak=(x,a,b)=>exp(-(((x-a)/b)**2))
 const lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
 const add=(a,b,r=1)=>a.map((v,i)=>v+r*b[i])
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const unit=a=>{const h=hypot(...a)||1;return a.map(v=>v/h)}
 const path=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 let seed=6286
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function spline(points,t){
  const q=clamp(t)*(points.length-1),i=Math.min(q|0,points.length-2),f=q-i
  const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)]
  return b.map((x,k)=>mix(x,c[k],f*f*(3-2*f))+.5*f*(1-f)*((c[k]-a[k])*(1-f)-(d[k]-x)*f))
 }
 const rgbCache=new Map()
 function color(c){
  if(Array.isArray(c))return c
  if(!rgbCache.has(c))rgbCache.set(c,[16,8,0].map(k=>{
   const v=((c>>>k)&255)/255
   return v<.04045?v/12.92:((v+.055)/1.055)**2.4
  }))
  return rgbCache.get(c)
 }
 const dye=(a,b,t)=>lerp(color(a),color(b),clamp(t))

 const owned=new Set(),batches=new Map()
 function group(p,name,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);g.name=name
  if(p)p.add(g)
  return g
 }
 function finish(name,roughness,metalness=0){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
  m.name=name;owned.add(m);return m
 }

 const skin=finish('Skin',.599),cloth=finish('Knit',.811),hair=finish('Hair',.493)
 const steel=finish('Hardware',.279,.54),eyes=finish('Eye light',.241)
 const rubber=finish('Soft leather',.427,.102)
 const black=0x181c24,navy=0x18313c,teal=0x155459,green=0x327377,
  brass=0xc3975c,silver=0x9cafb2,cream=0xead8b1,orange=0xdb792f,plum=0x742f48,
  rose=0xae5966,brown=0x5a3026
 function batch(p,m,tag){
  if(!batches.has(p))batches.set(p,new Map())
  const map=batches.get(p)
  if(!tag&&map.has(m))return map.get(m)
  const row={p,m,tag,X:[],C:[],I:[]}
  if(!tag)map.set(m,row)
  return row
 }
 function build(row){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(row.X,3))
  g.setAttribute('color',new T.Float32BufferAttribute(row.C,3))
  g.setIndex(row.I);g.computeVertexNormals()
  const o=new T.Mesh(g,row.m)
  o.name=row.tag||row.p.name+' / '+row.m.name
  o.castShadow=true;o.receiveShadow=true
  if(row.tag)o.frustumCulled=false
  row.p.add(o);owned.add(g)
  return g
 }
 function grid(p,m,n,k,sample,flip=false,tag=''){
  const b=batch(p,m,tag),offset=b.X.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const [x,y,z,c,gain=1]=sample(i/n,j/k,i,j)
   b.X.push(x,y,z)
   const rgb=color(c)
   b.C.push(rgb[0]*gain,rgb[1]*gain,rgb[2]*gain)
   if(i&&j){
    const d=offset+j*(n+1)+i,a=d-n-2
    if(flip)b.I.push(a,d,a+1,a,d-1,d)
    else b.I.push(a,a+1,d,a,d,d-1)
   }
  }
  if(tag)return build(b)
 }
 function ellipsoid(p,m,c,x,y,z,w,h,d,tilt=0,n=13,k=8){
  const A=cos(tilt),B=sin(tilt)
  grid(p,m,n,k,(u,v)=>{
   const a=(u-.5)*TAU,b=(v-.5)*PI,q=w*sin(a)*cos(b),r=h*sin(b)
   return [x+A*q-B*r,y+A*r+B*q,z+d*cos(a)*cos(b),c]
  })
 }
 function form(p,m,c,rows,wrinkle=0,n=29){
  grid(p,m,n,rows.length-1,(u,v,i,j)=>{
   const [y,w,d,z=0,x=0,g=1]=rows[j]
   const a=(u-.5)*TAU,r=1+wrinkle*(.74*cos(a*9+4*v)+.39*sin(14*a-1.7*v))
   return [x+w*r*sin(a),y,z+d*r*cos(a),c,g*(.954+.062*random())]
  })
 }
 // Parallel transport keeps the seam of each pipe from twisting at bends.
 function tube(p,m,c,points,r,n=12,k=6,flat=1){
  let axis
  const frames=path(n,t=>{
   const pos=spline(points,t),dir=unit(add(spline(points,t+.002),spline(points,t-.002),-1))
   if(!axis||abs(axis[0]*dir[0]+axis[1]*dir[1]+axis[2]*dir[2])>.992)
    axis=abs(dir[2])<.9?[0,0,1]:[1,0,0]
   const side=unit(cross(dir,axis))
   axis=unit(cross(side,dir))
   return [pos,side,axis]
  })
  grid(p,m,k,n,(u,v,i,j)=>{
   const [q,s,b]=frames[j],a=u*TAU,h=typeof r==='function'?r(v):r
   return [...add(add(q,s,h*sin(a)),b,h*flat*cos(a)),c,.926+.074*cos(5*a+v*4)]
  })
 }
 const loop=(p,m,c,f,r,n=26,k=5)=>tube(p,m,c,path(n,f),r,n,k)

 function character(porter,station,x,z){
  const name=porter?'Nora Vale':'Mara Finch'
  const root=group(station,name,x,0,z)
  root.rotation.y=PI/2;root.scale.setScalar(.001)
  root.userData.role=porter?'Porter':'Night clerk'
  const chest=group(root,name+' / chest',0,porter?941:916)
  const head=group(chest,name+' / head',0,porter?615:598,porter?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=porter?0x99503a:0xba7e5a,shade=porter?0x48271e:0x78402f
  const flush=porter?0xb76252:0xc17861,tint=porter?0xc78762:0xe2ab7b
  const hairBase=porter?0x442523:0x231d22,streak=porter?0xb57444:0x634748
  const jacket=porter?0x284952:0x326f52,edge=porter?0x91b7ae:0x9fb3a0,coat=cloth
  const eyeshade=porter?0x4e442a:0x352124
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=porter?[
   [-109,1,42,39,35],[-106,18,83,18,1],[-99,36,94,11,-23],[-86,55,96,1,-47],
   [-66,66,94,1,-67],[-42,72,92,2,-84],[-21,76,93,0,-103],[0,72,87,-3,-111],
   [17,73,91,-4,-113],[43,72,87,-6,-109],[66,67,83,-9,-101],
   [88,59,68,-8,-86],[104,46,49,-9,-67],[119,21,20,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,57,89,0,-45],
   [-71,60,86,-1,-68],[-48,69,93,-2,-84],[-23,76,91,1,-98],[0,73,89,-1,-105],
   [20,72,92,-4,-105],[45,71,88,-6,-106],[64,64,80,-8,-99],
   [87,56,66,-8,-88],[107,39,44,-8,-66],[117,20,21,-9,-41],[121,1,-9,-10,-11]
  ]
  const ymin=sections[0][0],ymax=sections.at(-1)[0]
 function profile(y,k){
  let j=1
  while(j<sections.length-1&&y>sections[j][0])j++
  const a=sections[j-1],b=sections[j],h=b[0]-a[0],v=clamp((y-a[0])/h)
  const prev=sections[max(0,j-2)],next=sections[min(sections.length-1,j+1)]
  return mix(a[k],b[k],v*v*(3-2*v))+h*v*(1-v)*((1-v)*(b[k]-prev[k])/(b[0]-prev[0])-v*(next[k]-a[k])/(next[0]-a[0]))
 }

  function face(x,y){
   const w=abs(x),k=porter?1.04:1.21,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=porter?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(porter?4.8:3.5)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(porter?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(porter?19:15)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(porter?3.15:2.34)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
    +6.37*peak(w,7,21)*peak(y,-61,15)
    -4.8*peak(x,0,19)*peak(y,-82,5.9)+6.19*peak(x,0,20)*peak(y,-96,11)
  }
  grid(head,skin,74,61,(u,v)=>{
   const theta=TAU*(u-.5),a=theta-.551*sin(theta),y=mix(ymin,ymax,v)
   const x=profile(y,1)*sin(a),w=abs(x)
   if(cos(a)<0)return [x,y,mix(profile(y,3),profile(y,4),-cos(a)),colour,.81]
   const warm=dye(colour,flush,.49*peak(w,39,21)*peak(y,-28,19)+.44*peak(w,4,20)*peak(y,-36,12))
   const socket=dye(warm,shade,.521*peak(w,31,18)*peak(y,-8,12)+.3*peak(w,29,24)*peak(y,8,11))
   const c=dye(socket,tint,.17*peak(w,41,17)*peak(y,-24,12)+.16*peak(w,3,7)*peak(y,-27,29))
   const g=1-.23*ramp(y,43,78)-.34*ramp(-y,93,113)-.42*peak(w,11,11)*peak(y,-44,3)
    -.154*peak(w,24-(y+43)*.44,4)*peak(y,-56,18)-.181*peak(w,16,21)*peak(y,-78,6)
   return [x,y,face(x,y),c,g*(.965+.082*random())]
  })
  function stroke(s,fn,c,w,n=12){
   const pts=path(n,t=>{
    const [u,y,d=.93]=fn(t)
    return [u*s,y,face(u*s,y)+d]
   })
   tube(head,skin,c,pts,w,n,5)
  }
  for(const s of signs){
   const ear=porter?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(porter?6:4)+(porter?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(porter?2:1);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(!porter)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(porter?23:8);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(porter?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,porter?5.37:4.62,v)+(porter?.54:1.41)*q
    const z=face(x,-1)+1.6+h*(5.7-1.22*(2*v-1)**2)
    return [x,y,z]
   }
   grid(gaze,eyes,26,9,(u,v)=>{
    const [x,y,z]=point(u,v)
    const d=hypot(x-s*30.5,y-.11)
    const spark=hypot(x-s*30.5+1.71,y-1.33)<1.05
    const c=spark?0xfff7dd:d<2.94?0x100e0c:d<5.33?eyeshade:d<6.19?black:0xe2d4bc
    return [x,y,z,c,spark?2.88:.91-.32*v**5]
   },s<0)
   for(const j of [0,1]){
    tube(gaze,hair,j?black:shade,path(19,u=>point(u,j)),t=>.41+sin(PI*t)*(j?.58:.29),19,4)
   }
   stroke(s,t=>[16+t*30,6.27+2.93*sin(PI*t),1.03],shade,.47)
   grid(brows,hair,21,4,(u,v)=>{
    const x=s*(10+43*u),y=12+sin(PI*u)*5+u*(s>0?1.2:-1.6)+
     (v-.5)*(porter?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),porter?hairBase:0x392725,.87+.19*random()]
   },s<0)
  }
  if(porter)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(porter?29:26.5),f=max(0,1-a*a)**.721
   const line=(porter?1.42:2.63)*a*a+.7*a
   const y=line+mix(porter?-8:-5,(porter?6.27:4.18)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,porter?0xb2645b:0xb87064,flush,shade,0x331a1b,shade,porter?0x854137:0x943f36,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(porter?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(porter){
   // Close copper curls with a soft part and a pencil behind one ear.
   for(let j=0;j<6;j++){
    const n=29-j*3
    for(let i=0;i<n;i++){
     const q=scalp((i+.42*(j%2))/n,.035+j*.179),g=10+random()*6
     ellipsoid(head,hair,dye(hairBase,streak,random()**2*.42),q[0],q[1]-5,q[2],g,g*1.18,g,.39*sin(i*11),7,5)
    }
   }
   tube(head,cloth,brass,[[76,13,24],[79,19,-48],[77,26,-103]],3.8,8)
   tube(head,steel,silver,[[77,26,-102],[77,27,-109]],4.15,3)
  }else{
   // Brushed chin-length bob, slanted fringe and half-rim readers.
   for(const s of signs){
    for(let i=0;i<30;i++){
     const a=.879+i*.08
     tube(head,hair,dye(hairBase,streak,.05+random()*.5),
      [[-12,130,-15],[s*68*sin(a),103,-18+72*cos(a)],
       [s*86*sin(a),37,-14+114*cos(a)],[s*89*sin(a),-31,-9+109*cos(a)],
       [s*78*sin(a),-96+14*sin(3*a),-5+89*cos(a)]],t=>10.78*sin(PI*(t*.93+.037))**.51,11,5)
    }
    loop(head,steel,brown,t=>[s*(34+27*cos(TAU*t)),-11+17*sin(TAU*t),109-8*cos(TAU*t)],1.94)
    tube(head,steel,brass,[[7*s,-6,115],[0,1,116],[-7*s,-6,115]],1.41)
    tube(head,steel,brown,[[61*s,-5,101],[75*s,1,65],[76*s,4,7],[76*s,-4,-11]],2.04)
   }
   for(let j=0;j<22;j++){
    const x=j*5.7-60
    tube(head,hair,dye(hairBase,streak,random()*.26),[[-20,127,-3],[x*.6-15,97,69],
      [x*.88-6,61,93-.004*x*x],[x,36+7*sin(x*.047),99-.006*x*x]],t=>7.9*(1-t**3),10,5)
   }
  }
  const high=porter?941:916
  for(const s of signs){
   const X=s*95
   form(root,cloth,porter?navy:0x433544,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[porter?188:166,79,82,1,X],[porter?195:171,53,57,0,X]],.01,22)
   for(const h of [32,porter?168:142])
    form(root,rubber,porter?green:brown,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  const apron=0xa7c3b8
  if(porter){
   // A pale wrap apron hangs from two tapes and a D-ring.
   grid(chest,cloth,19,14,(u,v)=>{
    const [y,w,d]=spline([[-342,176,143],[-172,181,151],[-62,177,151],[112,148,139],
     [227,133,147],[312,110,175],[371,89,162]],v)
    const a=(u-.5)*2
    return [a*w,y,d*(1-.29*a*a)+3*cos(a*23+v),apron,.97+.028*cos(a*31)]
   })
   for(const s of signs){
    tube(chest,cloth,apron,[[s*85,365,128],[s*83,435,96],[s*61,482,51],[s*54,490,-31]],9)
    loop(chest,steel,silver,t=>[s*85+9*cos(TAU*t),365+8*sin(TAU*t),127],1.8,14)
   }
   tube(chest,cloth,cream,[[-110,108,119],[0,103,145],[110,108,119]],4.4)
  }else{
   ellipsoid(chest,cloth,cream,0,402,68,91,82,82)
   tube(chest,cloth,edge,[[0,-158,146],[0,139,141],[0,298,167]],6)
   for(const s of signs){
    tube(chest,cloth,edge,[[0,288,167],[s*73,388,143],[s*85,414,116],[s*55,491,12]],12)
    tube(chest,cloth,orange,[[s*13,235,160],[s*37,336,167],[s*66,421,137],[s*66,482,52]],5.9)
   }
   for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+77*j,j<4?147:143,7,7,5)
  }
  const badge=group(chest,name+' / enamel tag',porter?22:0,porter?321:211,porter?178:159)
  grid(badge,cloth,1,1,(u,v)=>[87*u-43,58*v-29,0,cream])
  ellipsoid(badge,cloth,teal,-21,3,1,11,12,1)
  tube(badge,steel,brass,[[-19,27,1],[19,27,1]],3.6)
  for(const y of [11,3,-5])tube(badge,cloth,navy,[[0,y,1],[24+y*.45,y,1]],1.68,3,4)
  for(const s of signs){
   tube(chest,cloth,edge,[[s*67,-102,138],[s*109,1,116],[s*129,49,99]],6)
   const arm=group(chest,name+' / sleeve '+s,s*171,413)
   const elbow=group(arm,name+' / elbow '+s,s*24,-276,5)
   const wrist=group(elbow,name+' / wrist '+s,0,-231)
   arms.push({arm,elbow,wrist,s})
   form(arm,coat,jacket,[[-319,8,8,0,s*24],[-282,68,63,0,s*24],[-254,72,71,0,s*22],[-211,63,62,1,s*26],[-69,75,79,1,s*9],[-11,75,81],[22,64,65],[41,31,47,1,-14*s],[44,2,3,2,-26*s]],.038,18)
   form(elbow,coat,jacket,[[-245,37,38],[-207,52,51],[-185,61,61],[-141,56,58],[-89,68,67],[-35,65,64],[0,60,62],[39,52,47],[54,5,5]],.039,17)
   form(elbow,cloth,edge,[[-244,44,43],[-207,56,55]])
   if(porter)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=porter?.291:2.48
  function pose(t,p){
   const listening=p.site===(porter?2:0)
   const breath=sin(t*1.52+phase),sway=sin(t*1.11+phase)
   const gesture=listening?.64+.36*sin(t*1.872+phase):.07
   const nod=sin(t*3.52+phase)*gesture
   const settled=p.decision>0
   const blink=peak((t+phase)%4.19,1.8,.078)+.83*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   brows.position.y=14+.89*nod+(listening?.76:0)
   lips.scale.y=1+(listening?.14*max(0,sin(t*11.7)*cos(t*4.5)):0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set(.042+.012*breath,.167+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.34)
   head.rotation.y=.073*sway+(listening?.119:.412)
   badge.rotation.z=.03*sway
   for(const {arm,elbow,wrist,s} of arms){
    const point=porter?s<0:s>0
    const show=gesture*(point?.69:.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const mara=character(false,floors[0],-1.168,7.991)
 const nora=character(true,floors[1],-1.168,7.991)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){mara.pose(t,p);nora.pose(t,p)},
  dispose(){
   mara.root.removeFromParent()
   nora.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
