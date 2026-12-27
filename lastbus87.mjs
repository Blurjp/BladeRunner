// The Last Bus. Metres. Origin is the join to the quay. Only the
// vehicle and its two inspection cameras travel in local X.
import * as T from 'three'
export const origin87=[232,.155,10.34]
const west=9, run=144, lane=2.95
const at=x=>west+run*(Number.isFinite(x)?clamp(x):0)
function world(x,y,z){return [origin87[0]+x,origin87[1]+y,origin87[2]+z]}
export function views87(site,progress=0){
 const x=at(progress)
 if(site===6)return {eye:world(x+7.98,3.492,10.42),target:world(x,1.507,lane),width:13.15,height:5.9}
 if(site===1||site===2){
  const u=x+(site===1?-3:3)
  return {eye:world(u+.086,1.517,2.738),target:world(u,1.16,4),width:1.071,height:.774}
 }
 if(site===5)return {eye:world(162.124,1.585,-.206),target:world(162,1.29,-1.76),width:1.014,height:.831}
 if(![0,3,4].includes(site))return null
 const u=site===0?9:site===3?135:153
 return {eye:world(u+.091,site===3?1.957:1.612,-8.618),target:world(u,1.18,-10),width:1.363,height:.955}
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
 J:['0020','2023040303'],K:['0004','200224'],Q:['0020240400','1224'],Z:['00200424'],X:['0024','0420'],V:['0002142220'],'/':['0420']
})
const teal=0x1d6a73,signal=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39

export function lastbus87(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Last bus to Lantern Hill';root.position.set(...origin87)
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



 const stone=surface('Rain-worn concrete',.342,.087),wood=surface('Varnished oak',.45,.058),
 metal=surface('Brushed steel',.317,.617),enamel=surface('Coach enamel',.219,.111),cotton=surface('Woven upholstery',.904)
 const wash=shine('Frosting',.139),bulb=shine('Emergency strips'),light=shine('Warm fluorescent')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Unheated glazing';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=870191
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
 seed=870191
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
 const glassLight=shine('Reflected strip light',.31)
 glassLight.map=texture(96,(u,v)=>{
  const x=2*u-1,z=2*v-1
  const feather=clamp(1-x*x-(z+.02*sin(95*u))**2)
  const streak=clamp(1-11*Math.abs(z)-x*x)
  return [220+rand()*33,feather*(67+rand()*43)+135*streak]
 })
 const bloom=shine('Lamp halation',.43)
 bloom.map=shade.map
 bloom.blending=T.AdditiveBlending
 const reflect=(c,x,z,w,d)=>add(sheet,glassLight,c,x,.005,z,w,d,1,-H)
 const halo=(c,x,y,z,w,h)=>add(sheet,bloom,c,x,y,z,w,h,1)
 function poolLight(name,p,c,x,y,z,power,range){
  const bulb=own(new T.PointLight(c,power,range,2))
  bulb.name=name
  bulb.position.set(x,y,z)
  p.add(bulb)
  return bulb
 }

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

 const bus=group('Lantern Hill electric',west,0,lane)
 const wheels=[],leaves=[],wipers=[],loops=[],keys=[],lamps=[]
 const tyres=surface('Cut rubber',.843), burgundy=0x842d32, maroon=0x501f2c,
 caramel=0xd59b59, shell=0xd8c8a1, lagoon=0x245662, charcoal=0x24282a,
 lilac=0xb69af2, flame=0xfa5e37, jade=0x74f1b7
 const route=shine('Route blind'),headlamp=shine('Headlight'),brake=shine('Brake lens'),
 amber=shine('Amber window'),sign=shine('Street signs'),
 bridge=shine('Viaduct strips'),answer=shine('Answer light')
 const window=surface('Crown window',.169,.176)
 window.transparent=true;window.opacity=.184;window.depthWrite=false;window.side=T.DoubleSide
 window.forceSinglePass=true
 const mirror=surface('Coach mirror',.147,.481)
 const geometry=own(new T.CylinderGeometry(.5,.5,1,32))
 function disc(c,x,y,z,d,t,m=metal,p=H,a=0,r=0){add(geometry,m,c,x,y,z,d,t,d,p,a,r)}
 function corner(c,x,y,z,w,h,d,r,m=enamel){
  box(c,x,y,z,w-r*2,h,d,m)
  box(c,x,y,z,w,h-r*2,d,m)
  for(const sx of B)for(const sy of B)rod(c,x+sx*(w/2-r),y+sy*(h/2-r),z,r*2,d,m,H)
 }
 function lampshade(x,y,z,c=warm){
  rod(iron,x,y+.18,z,.045,.43)
  taper(steel,x,y,z,.324,.171,metal)
  rod(c,x,y-.086,z,.262,.034,light)
  ball(c,x,y-.109,z,.379,.116,.376,bloom)
 }
 const matte=surface('Weathered gold',.398,.146)
 matte.map=texture(64,(x,z)=>[198+rand()*56,255])
 // Cut the shell as longitudinal lofts. The corner setbacks are repeated
 // in the belt, windshield pillars, drip edge and battery pod.
 function loft(g,name,mat,sections){
  const xyz=[],indices=[],col=[]
  const sample=(r,i)=>{
   const [y,w,d,k,c]=r
   const [x,z]=[[w-k,d],[-w+k,d],[-w+k*.29,d-k*.29],[-w,d-k],[-w,-d+k],
    [-w+k*.29,-d+k*.29],[-w+k,-d],[w-k,-d],[w-k*.29,-d+k*.29],[w,-d+k],[w,d-k],[w-k*.29,d-k*.29]][i%12]
   return [x,y,z,...new T.Color(c).toArray()]
  }
  function quad(a,b,c,d){
   const j=xyz.length/3
   for(const [x,y,z,r,g,blue] of [a,b,c,d]){xyz.push(x,y,z);col.push(r,g,blue)}
   indices.push(j,j+2,j+1,j,j+3,j+2)
  }
  for(let j=1;j<sections.length;j++)for(let i=0;i<12;i++){
   quad(sample(sections[j-1],i),sample(sections[j-1],i+1),sample(sections[j],i+1),sample(sections[j],i))
  }
  return surfaceMesh(name,g,mat,xyz,indices,col)
 }
 const paint=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.231,metalness:.242}))
 paint.name='Lacquered panels';paint.side=T.DoubleSide


 parent=bus
 loft(bus,'Belly pan',paint,[
  [-.322,5.766,1.164,.353,iron],[-.269,5.878,1.297,.35,glaze],
  [-.117,5.975,1.379,.322,maroon],[-.037,5.967,1.441,.314,burgundy],[-.016,5.969,1.45,.32,honey]])
 loft(bus,'Roof brow',paint,[
  [2.355,5.814,1.394,.298,deep],[2.407,5.887,1.442,.319,steel],[2.44,5.903,1.462,.327,brass],
  [2.473,5.919,1.467,.334,cream],[2.575,5.878,1.419,.386,shell],[2.67,5.761,1.284,.417,plaster],
  [2.717,5.611,1.08,.437,steel]])
 box(iron,0,-.089,0,11.673,.156,2.836,metal)
 box(glaze,0,-.012,0,11.653,.024,2.82,enamel)
 box(steel,0,-.044,-1.427,2.054,.088,.143,metal)
 box(caramel,0,.001,-1.407,1.979,.002,.049,matte)
 box(shell,0,2.414,0,11.471,.112,2.751,enamel)
 box(steel,0,2.584,0,11.329,.245,2.29,metal)
 box(steel,0,2.663,0,10.994,.111,2.188,metal)
 for(const s of B){
  box(cream,0,2.695,.894*s,10.807,.092,.079,enamel)
  for(const x of [-4.49,-2.02,2.02,4.49]){
   box(glaze,x,2.756,s*.526,2.023,.17,.872,metal)
   box(iron,x,2.851,s*.526,1.976,.028,.801,metal)
   box(silver,x,2.883,s*.526,1.819,.036,.692,metal)
   for(let i=0;i<15;i++)box(steel,x-.77+i*.11,2.926,s*.526,.038,.056,.649,metal)
  }
 }
 box(ink,0,2.751,0,1.537,.21,2.011,metal)
 for(const s of B){
  const z=.442*s
  for(const x of [-.48,.472]){
   rod(brass,x,2.955,z,.138,.213)
   for(let j=0;j<4;j++)rod(linen,x,2.886+j*.047,z,.211,.017,enamel)
  }
  box(iron,0,3.069,z,1.143,.125,.079,metal)
  line(steel,.06,.457,3.091,z,-.872,3.477,z)
  line(orange,.038,.303,3.087,z,-.993,3.479,z)
  line(steel,.071,-.915,3.473,z,.11,3.947,z)
  line(silver,.039,-.827,3.51,z,.39,3.946,z)
  rod(iron,-.901,3.474,z,.151,.126,metal,H)
  box(brass,.18,3.953,z,.504,.042,.066,metal)
 }
 line(silver,.043,.171,3.941,-.541,.171,3.941,.541)
 // The windows are separate from the leaves so the glazed boarding
 // opening is a real continuous two-metre threshold at full extension.
 for(const s of B){
  for(const k of B){
   const x=k*3.303,z=s*1.39
   box(burgundy,x,.419,z,4.606,.839,.121,enamel)
   box(caramel,x,.196,s*1.454,4.605,.061,.018,matte)
   box(cream,x,.748,s*1.455,4.606,.082,.013,enamel)
   box(iron,x,.865,s*1.401,4.603,.079,.126,metal)
   box(steel,x,.931,s*1.41,4.602,.063,.123,metal)
   box(cold,x,1.648,s*1.392,4.599,1.366,.027,window)
   for(let i=0;i<5;i++){
    const u=k*(1.043+i*1.119)
    box(iron,u,1.651,s*1.39,.083,1.501,.108,metal)
    box(mint,u,1.65,s*1.456,.021,1.417,.021,metal)
    box(maroon,u,.468,s*1.457,.011,.356,.014,enamel)
   }
   box(steel,x,2.032,s*1.389,4.594,.054,.093,metal)
   box(cream,x,2.222,s*1.371,4.568,.021,.009,wash)
   box(lagoon,x,2.331,s*1.399,4.594,.099,.129,enamel)
   for(let i=0;i<4;i++){
    const u=k*(1.596+i*1.111)
    box(warm,u,2.314,s*1.469,.769,.013,.016,light)
    box(steel,u,2.064,s*1.322,.211,.024,.043,metal)
   }
  }
  // Rear and nose are raked inwards above waist height.
  const front=s===1
  parent=orient(front?'Bonnet':'Rear grille',bus,s*5.703,0,0,s*H)
  box(burgundy,0,.341,.092,2.353,1.04,.232,enamel)
  box(maroon,0,-.071,.177,2.383,.219,.143,tyres)
  box(steel,0,-.048,.258,2.32,.06,.047,metal)
  box(shell,0,.778,.223,2.306,.111,.049,enamel)
  box(iron,0,.921,.159,2.344,.113,.126,metal)
  box(cold,0,1.62,.091,2.268,1.352,.046,window,-.111)
  box(iron,0,1.626,.092,.061,1.384,.089,metal,-.111)
  box(glaze,0,2.299,.052,2.361,.141,.091,metal)
  for(const q of B){
   box(steel,q*1.12,1.648,.089,.099,1.44,.141,metal,-.111)
   const c=front?cold:red,m=front?headlamp:brake
   corner(ink,q*.895,.382,.239,.438,.322,.046,.075,tyres)
   for(const y of [.304,.389,.458])box(c,q*.895,y,.275,.344,.034,.042,m)
   box(orange,q*.894,.558,.259,.282,.039,.038,brake)
   halo(c,q*.895,.39,.299,.949,.781)
   box(ink,q*.741,-.113,.273,.294,.109,.039,metal)
   rod(silver,q*.739,-.112,.282,.051,.024,metal,H)
  }
  if(front){
   box(iron,0,.378,.221,1.115,.411,.046,metal)
   box(lagoon,0,.385,.249,1.035,.314,.023,enamel)
   for(const y of [.284,.491])box(silver,0,y,.272,.973,.011,.009,metal)
   for(const s of B)line(gold,.024,-.089,.379,.277,.089,.379+s*.071,.277)
   box(deep,0,2.206,.102,2.052,.298,.083,enamel)
   type('LANTERN HILL',warm,0,2.21,.154,.184,route)
  }else{
   box(ink,0,.376,.217,1.252,.592,.034,metal)
   slats(glaze,0,.139,.256,1.171,9,.059)
   type('ELECTRIC',cream,0,.777,.252,.092,metal)
   box(ink,0,1.174,.181,1.954,.268,.057,metal)
   box(red,0,1.176,.221,1.826,.044,.027,brake)
  }
  parent=bus
  for(const k of B){
   const x=s*5.718,z=k*1.268
   box(burgundy,x,.398,z,.464,1.002,.19,enamel,0,-s*k*.711)
   box(cream,x,.765,z,.468,.089,.206,enamel,0,-s*k*.711)
   line(iron,.111,s*5.822,.865,k*1.205,s*5.659,2.379,k*1.23)
   line(brass,.049,s*5.645,.846,k*1.367,s*5.621,2.407,k*1.355)
   // Quarter light closes the chamfer between windscreen and side window.
   box(cold,s*5.645,1.627,k*1.257,.349,1.445,.023,window,.046*k,-s*k*.68)
  }
  const rainArm=group('Wiper '+s,5.925,1.023,.548*s,bus)
  rainArm.rotation.z=.107
  wipers.push(rainArm);parent=rainArm
  box(iron,0,.351,0,.023,.746,.023,metal)
  box(charcoal,.009,.673,0,.028,.682,.037,tyres)
  parent=bus
 }
 // Opposite the entrance a low heated seat links the bays.
 box(burgundy,0,.429,1.391,2.021,.882,.117,enamel)
 box(cold,0,1.614,1.392,2.021,1.511,.031,window)
 box(brass,0,.861,1.445,2.021,.059,.047,metal)
 box(steel,0,2.032,1.389,2.023,.054,.093,metal)
 box(iron,0,2.266,-1.4,2.029,.192,.123,metal)
 box(cold,0,2.221,-1.477,1.936,.032,.012,bulb)
 for(const s of B){
  const leaf=group(s<0?'West leaf':'East leaf',s*.5,0,-1.465,bus)
  leaves.push({leaf,s});parent=leaf
  for(const k of B)box(iron,k*.454,1.077,0,.092,2.154,.056,metal)
  box(burgundy,0,.214,0,.984,.427,.052,enamel)
  box(cream,0,.411,0,.996,.054,.064,enamel)
  box(cold,0,1.294,0,.841,1.771,.029,glass)
  box(iron,0,1.024,0,.899,.074,.059,metal)
  box(caramel,0,1.023,-.026,.837,.027,.013,matte)
  box(steel,0,2.101,0,.927,.063,.061,metal)
  box(gold,-s*.414,1.015,-.028,.027,1.932,.014,light)
 }
 parent=bus
 for(const x of [-3.91,3.758])for(const s of B){
  // Four live hub motors, split safety rims, mounted arches and reflectors.
  const wheel=group('Drive wheel '+x+' / '+s,x,.045,s*1.248,bus)
  wheels.push(wheel);parent=wheel
  disc(0x151719,0,0,0,.951,.346,tyres)
  for(const u of [-.12,-.034,.052,.127])disc(0x202126,0,0,u,.972,.067,tyres)
  // The outboard sidewall sits outside the belt panel. Its upper
  // half remains visible above the curb even on the lit platform.
  disc(0x191b1e,0,0,s*.212,.962,.009,tyres)
  disc(glaze,0,0,s*.211,.641,.018)
  disc(steel,0,0,s*.215,.572,.021)
  disc(deep,0,0,s*.225,.421,.024)
  disc(brass,0,0,s*.238,.263,.025)
  for(let k=0;k<10;k++){
   const a=k*tau/10
   box(iron,.241*sin(a),.241*cos(a),s*.227,.061,.079,.012,metal,0,0,-a)
   rod(silver,.156*sin(a),.156*cos(a),s*.239,.035,.023,metal,H)
  }
  parent=bus
  for(let k=0;k<=13;k++){
   const a=k*PI/13
   box(iron,x+.539*cos(a),.045+.54*sin(a),s*1.463,.087,.153,.055,tyres,0,0,a)
   box(steel,x+.592*cos(a),.045+.592*sin(a),s*1.475,.023,.155,.044,metal,0,0,a)
  }
  box(ink,x,.253,s*1.17,1.141,.601,.441,tyres)
  box(steel,x,.572,s*1.153,1.188,.069,.484,metal)
  add(sheet,shade,ink,x,-.432,s*1.237,1.321,.824,1,-H)
 }
 // Driver console and a folded jump chair. No controls project into
 // the permitted aisle. The electric motor has no engine hump.
 parent=bus
 box(iron,5.534,.536,0,.404,.763,2.229,metal)
 box(glaze,5.485,.945,0,.512,.123,2.238,enamel)
 box(ink,5.339,1.048,.453,.118,.211,.676,metal,0,0,-.367)
 for(let n=0;n<3;n++)box(n?cold:warm,5.269,1.064,.235+.2*n,.018,.103,.153,bulb,0,0,-.367)
 line(steel,.053,5.546,.806,.53,5.164,1.061,.53)
 loop(ink,5.181,1.103,.53,.346,tyres,0,H,-.28)
 rod(iron,5.211,.317,-.471,.183,.532)
 box(maroon,5.229,.588,-.471,.393,.121,.536,cotton)
 box(maroon,5.049,.862,-.471,.084,.621,.532,cotton)
 for(const s of B){
  box(steel,s*5.417,.601,-1.013,.058,1.203,.456,metal)
  box(glaze,0,2.297,s*.83,10.994,.087,.369,metal)
  for(let n=0;n<9;n++){
   const x=(n-4)*1.212
   box(n%3?cream:cold,x,2.249,.83*s,1.087,.024,.135,light)
   box(silver,x-.557,2.254,.825*s,.039,.086,.327,metal)
  }
  box(brass,0,2.123,.781*s,10.758,.035,.033,metal)
  for(const x of [-5.106,-1.19,1.19,5.087]){
   rod(brass,x,1.077,s*.833,.038,2.14)
   for(const y of [.531,1.04,1.614])rod(iron,x,y,s*.833,.054,.059)
  }
  for(const x of [-4.24,-3.32,-2.47,-1.61,1.8,2.79,3.71,4.577]){
   const handle=group('Leather loop',x,2.124,.781*s,bus)
   loops.push(handle);parent=handle
   box(honey,0,-.107,0,.037,.222,.016,tyres)
   loop(cream,0,-.251,0,.129,enamel)
   parent=bus
  }
  for(const x of [-4.889,-4.218,-3.556,-2.807,-2.129,-1.473,-.661,.017,.696,1.446,2.111,2.825,3.46,4.138,4.801]){
   if(s===-1&&Math.abs(x)<1.3||s===1&&Math.abs(Math.abs(x)-3)<.796)continue
   const y=Math.abs(Math.abs(x)-3.84)<.92?.69:.498
   box(iron,x,.265,s*1.11,.523,.413,.365,metal)
   box(maroon,x,y-.07,s*1.084,.628,.139,.533,cotton)
   box(x<0?lagoon:green,x,y,s*1.077,.608,.111,.51,cotton)
   box(lagoon,x,y+.218,s*1.321,.604,.471,.118,cotton,s*.075)
   for(let k=0;k<5;k++)box(mint,x-.233+.115*k,y+.205,s*1.253,.009,.341,.01,cotton,s*.075)
   box(brass,x,y+.453,s*1.299,.476,.029,.112,metal)
  }
 }
 for(const x of [-4.337,-3.02,-1.508,0,1.505,3.022,4.574])reflect(warm,x,.095,.915,1.521)
 const seatLight=poolLight('Last row',bus,0xffc386,-2.736,2.084,.123,4.344,4.372)
 const windowLight=poolLight('Stop indicator',bus,0xa6e9ff,3.106,2.084,.138,3.84,4.63)


 // A ratchet punch is fixed to an aisle-side post. A loose corner of
 // the ticket projects past the steel mouth of the press.
 const punch=target('Transfer punch',1,bus,-3,1.16,1.05)
 parent=punch
 box(iron,0,-.752,-.099,.198,.814,.203,metal)
 box(steel,0,-.435,.009,.491,.127,.316,metal)
 box(maroon,0,-.127,-.046,.444,.529,.222,enamel)
 box(iron,0,.037,.004,.564,.318,.218,metal)
 corner(steel,0,.034,.122,.556,.286,.044,.054,metal)
 corner(deep,0,.044,.154,.504,.209,.026,.034,enamel)
 for(let i=0;i<3;i++){
  const x=.141*(i-1)
  disc(silver,x,.048,.179,.124,.031)
  disc(ink,x,.048,.198,.098,.012,tyres)
  type(['0','2','1'][i],pearl,x,.048,.209,.066,light)
 }
 box(iron,0,-.118,.114,.356,.051,.038,metal)
 box(gold,0,-.092,.136,.352,.013,.011,matte)
 const ticket=group('Punched transfer',0,-.113,.137,punch)
 parent=ticket
 box(cream,0,-.111,0,.217,.232,.004,cotton)
 box(red,0,-.151,.004,.198,.023,.002,cotton)
 for(let i=0;i<7;i++)rod(ink,-.089+.029*i,-.201,.004,.011,.004,cotton,H)
 for(let i=0;i<4;i++)box(steel,-.018,-.046-.021*i,.004,i===3?.053:.133,.005,.002,cotton)
 parent=punch
 for(const s of B){
  stud(.234*s,-.071,.151)
  line(brass,.032,.184*s,.158,.009,.183*s,.271,-.049)
 }
 line(iron,.052,-.204,.269,-.048,.204,.269,-.048)
 const lever=group('Punch handle',-.264,-.038,0,punch)
 parent=lever
 line(brass,.032,0,0,0,-.132,.173,.084)
 disc(steel,0,0,0,.081,.181,metal,0,0,H)
 ball(ink,-.134,.182,.089,.083,.113,.079,tyres)
 // Tip the selector moulding towards the standing reader.
 const board=target('Stop request',2,bus,3,1.16,1.05)
 parent=board
 box(iron,0,-.635,-.133,.134,1.044,.107,metal)
 corner(lagoon,0,0,-.03,.962,.518,.189,.058)
 corner(silver,0,0,.071,.932,.477,.034,.051,metal)
 corner(ink,0,.004,.098,.897,.45,.031,.043,tyres)
 for(const s of B)for(const t of B)stud(.418*s,.189*t,.116,.019)
 for(const [i,title] of ['BRIDGE','BAKEHOUSE','HOME'].entries()){
  const x=.277*(i-1),c=[cold,warm,jade][i]
  const lamp=shine(title+' indicator')
  parent=board
  box(glaze,x,.011,.122,.269,.329,.021,enamel)
  box(deep,x,.083,.138,.259,.109,.021,enamel)
  type(title,c,x,.083,.157,i===1?.032:.041,lamp)
  disc(brass,x,-.067,.143,.137,.026)
  disc(ink,x,-.067,.157,.115,.024,tyres)
  const key=group(title,x,-.067,.185,board)
  key.userData.index=i
  parent=key
  disc(c,0,0,.005,.095,.05,lamp)
  disc(cream,0,0,.034,.019,.008,enamel)
  lamps.push(lamp);keys.push(key)
 }
 parent=bus
 box(warm,3,1.801,1.347,1.948,.272,.018,amber)
 box(ink,2.993,1.642,1.371,1.978,.031,.023,metal)
 const litWindow=group('Amber pane',3,1.697,1.443,bus)
 parent=litWindow
 box(gold,0,0,0,1.984,1.171,.014,wash)
 halo(warm,0,0,.021,2.101,1.411)
 const routeBoard=orient('Side destination',bus,-2.743,1.848,1.419,0)
 parent=routeBoard
 box(ink,0,0,0,2.963,.339,.044,enamel)
 type('LANTERN HILL',warm,0,0,.039,.228,route)


 const faces=['EAST QUAY DEPOT','SUNROOM BAKERY','LANTERN HILL']
 const rooms=[]
 for(let i=0;i<3;i++){
  const x=[9,135,153][i],name=faces[i],h=[4.468,3.966,3.939][i]
  const room=group(name,x,0,0)
  rooms.push(room)
  parent=room
  const tone=[lagoon,oak,green][i],tile=[glaze,plaster,mint][i]
  box(steel,0,-.539,-6.225,12,1.059,9.55)
  box(tile,0,-.012,-6.225,11.998,.024,9.55,enamel)
  box(iron,0,h+.073,-6.222,12,.143,9.539,metal)
  box(iron,0,h+.277,-1.64,12,.333,.434,metal)
  box(plaster,0,h*.5,-10.923,12,h,.151)
  for(const s of B){
   box(tone,s*5.936,h*.5,-6.224,.127,h,9.537,enamel)
   box(tile,s*5.853,h*.394,-6.205,.026,h*.47,9.156)
   for(let j=0;j<9;j++){
    const z=-2.146-j*.982
    box(iron,s*5.829,h*.411,z,.026,1.155,.688,metal)
    box([sea,oak,deep][(i+j)%3],s*5.811,h*.408,z,.015,1.097,.643,enamel)
    box([jade,orange,cream][(i+j)%3],s*5.8,h*.416,z,.015,.464,.385,cotton)
    for(let n=0;n<3;n++)box(linen,s*5.797,h*.331-n*.038,z,.021,.013,.36-.053*n,cotton)
   }
   box(tone,s*3.502,.411,-1.531,4.996,.822,.16,enamel)
   box(cold,s*3.5,1.821,-1.552,4.999,2.044,.041,glass)
   box(steel,s*3.503,.849,-1.55,4.984,.092,.186,metal)
   for(let j=0;j<5;j++){
    box(steel,s*(1.073+j*1.208),1.822,-1.551,.062,1.971,.129,metal)
    box(cold,s*(1.256+j*1.045),1.571,-1.522,.057,1.21,.009,wash,0,0,-.257)
   }
   box(steel,s*1.052,1.442,-1.609,.097,2.883,.278,metal)
   box(cream,s*1.063,1.444,-1.458,.023,2.822,.012,light)
   box(tone,s*3.372,2.442,-1.464,4.448,.023,.016,metal)
   for(const y of [1.072,2.648])box(brass,s*3.493,y,-1.523,4.943,.034,.11,metal)
  }
  box(tone,0,2.869,-1.558,11.977,.195,.207,enamel)
  box(ink,0,(h+2.904)/2,-1.538,11.967,h-2.904,.147,metal)
  box(tone,0,3.452,-1.479,11.943,.855,.051,enamel)
  type(name,i===2?jade:cream,0,3.471,-1.438,.541,sign)
  halo(i?warm:cold,0,3.446,-1.389,10.94,1.128)
  for(const s of B)for(let j=0;j<3;j++){
   box(i?caramel:silver,(4.11+j*.362)*s,3.435,-1.433,.197,.49,.044,metal,0,0,-.193)
  }
  // Shared run of counters, private alcove behind. Physical details
  // along the walls stay out of the central floor and the entrance.
  box(iron,0,.436,-9.844,11.634,.872,.79,metal)
  for(let j=0;j<12;j++){
   box(j%2?tone:tile,(j-5.5)*.958,.462,-9.458,.932,.696,.065,enamel)
   box(brass,(j-5.5)*.958,.691,-9.412,.213,.041,.022,metal)
  }
  box(i===0?walnut:oak,0,.913,-9.832,11.662,.096,.851,wood)
  box(warm,0,.843,-9.431,11.585,.019,.031,light)
  box(cream,0,.969,-9.827,11.654,.018,.851,enamel)
  for(const s of B){
   // Occupied bays are distinguished by banks of tickets, bread or
   // mismatched books, with the same yellow lunch tin visiting the flat.
   const X=s*3.977
   box(walnut,X,1.862,-10.772,3.161,1.537,.131,wood)
   for(let k=0;k<3;k++){
    const y=1.177+.474*k
    box(honey,X,y,-10.628,3.151,.04,.394,wood)
    for(let n=0;n<11;n++){
     const u=X+(n-5)*.26,h=.154+.189*rand()
     if(i===1){
      ball(n%2?gold:honey,u,y+.106,-10.581,.239,.209,.259,cotton,0,.227)
      box(cream,u,y+.153,-10.459,.073,.021,.014,cotton)
     }else{
      box([maroon,deep,blue,honey,plaster][(k+n+i)%5],u,y+h*.5+.026,-10.602,.212,h,.262,cotton)
      box(i?caramel:cream,u,y+.079,-10.465,.163,.034,.012,cotton)
     }
    }
   }
   box(iron,X,2.673,-10.587,3.166,.061,.437,metal)
   box(warm,X,2.632,-10.577,2.947,.018,.215,light)
   for(const z of [-3.026,-6.24,-8.791]){
    for(const x of [1.741,4.889]){
     const X=s*x
     if(!i){
      box(steel,X,h-.112,z,1.624,.139,.321,metal)
      for(const n of B)box(cold,X,h-.192,z+n*.069,1.55,.021,.053,bulb)
     }else{
      rod(iron,X,h-.44,z,.017,.848)
      lampshade(X,h-.977,z,warm)
     }
     reflect(i?warm:cold,X,z,2.53,1.167)
    }
   }
   box(steel,3.727*s,h-.061,-6.358,.132,.118,8.792,metal)
   for(let k=0;k<6;k++)box(iron,s*(k+.5),.0005,-5.542,.007,.001,7.651)
  }
  for(let k=0;k<8;k++)box(iron,0,.0005,-1.68-k,11.538,.001,.008)
  reflect(warm,0,-9.084,8,.566)
  shadow(0,.004,-9.756,11.881,.941)
  poolLight(name+' / service',room,i===1?0xffb660:i===2?0xffcb9a:0x9fddff,.267,2.729,-8.649,7.758,5.69)
  room.userData.clue=i?i+2:0
 }
 const maraMark=group('Dispatch',-.955,0,-10.552,rooms[0])
 const leonMark=group('Retired crew',.981,0,-10.554,rooms[2])
 const family=family87(maraMark,leonMark)
 // Fare clock with a serrated brass printing lever.
 const clock=target('Fare clock',0,rooms[0],0,1.18,-10,0)
 parent=clock
 corner(deep,0,.082,-.035,.926,.535,.288,.053)
 corner(brass,0,.097,.108,.878,.459,.031,.084,metal)
 corner(iron,0,.098,.131,.85,.426,.024,.076,metal)
 box(steel,0,-.183,0,.986,.038,.393,metal)
 disc(linen,-.202,.102,.167,.362,.044,enamel)
 loop(brass,-.202,.102,.199,.371,metal)
 for(let j=0;j<24;j++){
  const a=tau*j/24
  box(j%2?steel:ink,-.202+.147*sin(a),.102+.147*cos(a),.193,.006,j%2?.014:.029,.004,cotton,0,0,-a)
 }
 const sweep=group('Clock sweep',-.202,.102,.207,clock)
 parent=sweep
 box(red,0,.062,0,.004,.165,.004,metal)
 parent=clock
 line(ink,.011,-.202,.102,.199,-.123,.148,.199,metal,true)
 line(ink,.007,-.202,.102,.201,-.204,.232,.201,metal,true)
 disc(gold,-.202,.102,.21,.021,.014)
 box(ink,.215,.216,.15,.308,.127,.036,tyres)
 type('FARE',warm,.211,.222,.178,.048,light)
 for(let i=0;i<3;i++){
  disc(brass,.117+.096*i,.075,.171,.078,.046)
  disc(i===2?orange:green,.117+.096*i,.075,.204,.061,.037,enamel)
 }
 slats(silver,.215,-.036,.188,.286,3,.021)
 line(brass,.028,.461,.035,.017,.602,.232,.061)
 line(ink,.048,.596,.221,.056,.618,.254,.153)
 parent=rooms[0]
 box(deep,1.04,1.021,-9.714,.699,.086,.458,enamel)
 for(let j=0;j<6;j++)box(linen,1.038,1.072+j*.009,-9.718,.643,.008,.406,cotton,0,.041*sin(j*.9))
 line(orange,.022,.849,1.133,-9.67,1.131,1.133,-9.79)
 const tray=target('Iced buns',3,rooms[1],0,1.18,-10,0)
 parent=tray
 box(maroon,0,-.143,0,.884,.117,.418,wood)
 box(brass,0,-.071,.031,.957,.023,.519,metal)
 box(linen,0,-.052,.03,.917,.019,.491,cotton)
 for(const s of B){
  const u=s*.205
  ball(honey,u,.022,.036,.346,.138,.324,cotton)
  ball(caramel,u,.054,.036,.339,.132,.323,cotton)
  ball(pearl,u,.098,.03,.303,.083,.291,cotton)
  for(let n=0;n<6;n++){
   const a=tau*n/6
   ball(cream,u+.131*sin(a),.078,.031+.128*cos(a),.024,.061+.03*rand(),.029,cotton)
  }
  for(let n=0;n<17;n++){
   const a=tau*n/17,r=.121*rand()
   box([red,mint,plum,caramel][n%4],u+r*sin(a),.141-r*r*1.098,.036+r*cos(a),.014,.006,.005,cotton,0,jitter())
  }
  loop(steel,s*.489,-.053,.039,.109,metal,H)
 }
 function jitter(){return rand()*PI}
 const lunch=target('School lunchbox',4,rooms[2],0,1.18,-10,0)
 parent=lunch
 corner(0xe1a434,0,-.035,.042,.702,.298,.366,.064)
 corner(0xf2ba42,0,.085,.049,.723,.132,.38,.053)
 box(steel,0,.012,.241,.661,.014,.013,metal)
 for(const s of B){
  box(steel,s*.208,.003,.253,.052,.083,.019,metal)
  stud(s*.208,.018,.265,.014)
  rod(brass,s*.116,.191,.041,.027,.084)
 }
 line(iron,.038,-.129,.227,.041,.129,.227,.041)
 box(cream,0,-.063,.231,.211,.084,.016,cotton)
 type('FINCH',deep,0,-.061,.246,.039,metal)
 const cups=[]
 const answerStand=group('Green table lamp',-1.188,0,-9.939,rooms[2])
 parent=answerStand
 rod(walnut,0,1.005,0,.381,.052,wood)
 rod(brass,0,1.347,0,.039,.697)
 taper(green,0,1.611,0,.43,.231,enamel)
 rod(jade,0,1.512,0,.421,.053,answer)
 for(let j=0;j<2;j++){
  const cup=group('Cup '+j,-.558-.203*j,.978,-9.803,rooms[2])
  cups.push(cup);parent=cup
  rod(j?sea:cream,0,.078,0,.134,.156,enamel)
  loop(j?sea:cream,.063,.091,0,.069,enamel)
  disc(walnut,0,.157,0,.118,.002,enamel,0)
 }
 const eviction=group('White eviction notice',-1.75,1.61,-1.476,rooms[2])
 parent=eviction
 box(pearl,0,0,0,.467,.681,.006,cotton,0,0,.04)
 type('NOTICE',ink,0,.18,.008,.068,cotton)
 for(let j=0;j<9;j++)box(j===8?rust:iron,-.013,.101-.032*j,.008,j===8?.178:.291,.007,.003,cotton)
 box(red,0,.324,.011,.249,.043,.007,cotton)
 const call=target('Hill call point',5,root,162,1.29,-1.76,0)
 parent=call
 box(iron,0,-.639,-.157,.25,1.291,.259,metal)
 corner(orange,0,.025,-.055,.572,.765,.221,.084)
 corner(deep,0,.018,.054,.503,.662,.037,.062,enamel)
 type('CALL',warm,.061,.222,.083,.053,bulb)
 slats(steel,.069,.083,.09,.201,6,.018)
 for(let j=0;j<3;j++)disc([rust,green,cream][j],-.022+.089*j,-.035,.099,.054,.047,enamel)
 for(const s of B)rod(ink,-.132,s*.165,.144,.123,.115,tyres,H)
 box(iron,-.132,0,.168,.083,.336,.066,metal)
 for(let j=0;j<23;j++)loop(charcoal,-.118+.011*j,-.227-.139*sin(j*PI/22),.132,.044,tyres,0,H)
 rod(jade,0,.437,-.046,.171,.071,answer)


 // A pedestrian viaduct and inset electric lane share a slab. Door gaps
 // occur only at the two stops. The dry half of the walkway is roofed.
 parent=root
 const asphalt=surface('Aggregate',.389,.13)
 asphalt.map=texture(128,(u,v)=>[183+57*rand()+13*sin(v*tau*5+.76*cos(tau*u)),255])
 const road=group('Rain viaduct')
 parent=road
 box(iron,82,-.437,0,164,.849,2.9)
 box(steel,82,-.916,3.225,164,.91,3.55,metal)
 for(let j=0;j<41;j++){
  const x=2+j*4
  box(j%5?0x656766:glaze,x,-.012,0,3.991,.024,2.9,stone)
  box(0x323b45,x,-.45,3.225,4,.018,3.55,asphalt)
  box(cream,x,-.437,4.819,2.077,.006,.049,matte)
  box(ink,x,-.46,1.465,4,.067,.031,metal)
  if(j%2===0){
   box(steel,x,-1.403,1.68,.783,2.264,5.696)
   box(steel,x,-.984,1.78,2.433,.398,6.288)
   box(orange,x,-.986,4.934,2.406,.073,.048,matte)
  }
  for(const z of [-1.178,1.166])box(z>0?gold:ink,x,.001,z,3.978,.002,.054,matte)
  add(sheet,glassLight,j%3?cold:warm,x,-.434,2.989,3.965,3.316,1,-H)
 }
 for(const s of B)box(ink,82,4.004,lane+.442*s,164,.024,.032,metal)
 box(steel,82,-.196,4.956,164,.537,.087,metal)
 box(orange,82,.08,4.962,164,.061,.033,matte)
 box(iron,163.952,.511,0,.068,1.01,2.817,metal)
 box(gold,163.952,1.026,0,.081,.023,2.821,bridge)
 function railing(z,a,b){
  const n=Math.ceil((b-a)/2.5),w=(b-a)/n
  for(let j=0;j<=n;j++){
   const x=a+j*w
   if(z>1&&x<.04)continue
   box(iron,x,.556,z,.068,1.111,.072,metal)
   if(j%4===0)box(warm,x,1.053,z,.083,.076,.091,bridge)
  }
  for(const y of [.197,.618,1.136])box(y>1?steel:iron,(a+b)*.5,y,z,b-a,.05,.051,metal)
 }
 for(const [a,b] of [[.055,7.923],[10.077,151.923],[154.077,163.959]])railing(1.405,a,b)
 for(const [a,b] of [[.06,2.942],[15.066,128.936],[141.067,146.939],[159.063,161.559],[162.441,163.958]])railing(-1.406,a,b)
 for(const x of [9,153]){
  box(caramel,x,.002,1.33,1.958,.004,.148,matte)
  for(let j=0;j<22;j++)box(steel,x-.929+.088*j,.007,1.338,.021,.009,.123,metal)
 }
 for(let j=0;j<21;j++){
  const x=j===19?151.603:2.941+j*7.892
  box(iron,x,2.433,1.351,.137,4.866,.133,metal)
  box(silver,x,3.792,1.252,.147,.104,.102,metal)
  line(steel,.087,x,3.112,1.331,x,4.321,2.415,metal,true)
  box(iron,x,4.374,2.804,.113,.122,3.191,metal)
  for(const s of B)rod(cream,x,4.173,lane+.442*s,.094,.324,enamel)
  box(orange,x,1.231,1.332,.147,.296,.157,matte)
  box(warm,x,2.991,1.147,.237,.047,.331,bridge)
  reflect(j%3?warm:cold,x,.396,2.991,1.632)
 }
 for(let j=0;j<11;j++){
  const x=56.998+4.103*j
  box(steel,x,3.31,.655,4.09,.104,1.618,metal)
  box(iron,x-2.001,3.223,.643,.074,.115,1.629,metal)
  box(cold,x,3.247,.749,3.831,.026,.068,bridge)
  box(steel,x,3.396,1.348,4.098,.092,.063,metal)
  for(const z of [-1.393,1.389]){
   box(iron,x,2.524,z,.111,5.052,.105,metal)
   box(steel,x,4.997,0,.111,.111,2.926,metal)
   line(glaze,.081,x,4.234,z,x,5.013,z*.354,metal,true)
   box(cold,x,1.889,z,.126,.539,.117,bridge)
  }
 }
 const flood=group('Flooded south path',77.5,0,-.725,road)
 parent=flood
 const slick=surface('Reflected flood',.112,.413)
 slick.map=texture(128,(u,v)=>[136+63*rand()+44*sin(u*tau*26+2.73*cos(v*tau*3)),255])
 slick.map.wrapS=T.RepeatWrapping;slick.map.repeat.set(16,1)
 box(0x234d58,0,.029,0,45,.049,1.45,slick)
 const glints=group('Passing ripples',0,.059,0,flood)
 parent=glints
 for(let k=0;k<116;k++){
  const x=rand()*44.5-22.25
  box(k%3?cold:warm,x,0,(rand()-.5)*1.23,.016+.087*rand(),.001,.02+.176*rand(),wash,0,.173*rand())
 }
 for(const x of [-18.32,-10.17,-2.06,6.136,14.298,21.61]){
  add(sheet,glassLight,cold,x,.006,0,1.626,1.267,1,-H)
 }
 // Tinted facade atlases retain legible rooms on low settings. Each
 // occupied window has its own blind height, jamb and colour temperature.
 const facades=[]
 for(let k=0;k<4;k++){
  const w=192,h=384,data=new Uint8Array(w*h*4)
  const lights=Array.from({length:72},()=>[rand()>.53,rand(),rand()*.89])
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const [on,t,blind]=lights[6*Math.floor(y/32)+Math.floor(x/32)]
   const u=x%32,v=y%32
   const panel=u>4&&u<27&&v>7&&v<25&&u!==16&&v!==20
   const lit=panel&&on
   const glass=lit?(t>.53?[230,166,87]:[105,187,204]):panel?[40,65,81]:[49,54,60]
   const gain=(panel&&v>25-18*blind?.59:1)*(.783+.186*rand())*(v===3?.467:1)
   const j=(x+y*w)*4
   for(let c=0;c<3;c++)data[j+c]=glass[c]*gain
   data[j+3]=255
  }
  const map=own(new T.DataTexture(data,w,h,T.RGBAFormat))
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  const m=surface('Rooms '+k,.349,.193)
  m.map=map;m.emissiveMap=map;m.emissive.setHex(0xffffff);m.emissiveIntensity=.81
  facades.push(m)
 }
 const street=group('Lantern Hill / night streets')
 parent=street
 for(const s of B)for(let j=0;j<11;j++){
  const x=8.26+14.925*j
  const z=s>0?21.407+rand()*4:-21.154-rand()*6
  const h=(j===0?15:j===1?21:24+rand()*49)
  const width=11.764+2.871*rand(),d=12.446
  const edge=z-s*(d*.5+.055)
  box(0xffffff,x,h*.5-2,z,width,h,d,facades[(j+(s>0?1:0))%4])
  box(iron,x,h-2,z,width+.191,.569,d+.198,metal)
  box(steel,x,h-.846,z,5.624,2.272,4.987,metal)
  for(const X of [x-width*.486,x+width*.486]){
   box(iron,X,h*.5-2,edge,.246,h,.365,metal)
   if(j%3===1)box(j%2?jade:lilac,X,h*.423,edge-s*.187,.068,h*.691,.023,sign)
  }
  for(let k=0;k<3;k++)box(iron,x,5.049+k*4.189,edge,width,.194,.557,metal)
  rod(iron,x,h+1.947,z,.097,3.689)
  rod(flame,x,h+3.918,z,.239,.368,brake)
 }
 // Narrow animated ribbon of street-level light, deep shopfronts, balcony
 // planting boxes and exhausts resolve as the bus reaches the far stop.
 for(const [j,x] of [19,27,35,43,111,119,125,144].entries()){
  const w=x===144?5.711:x===125?3.749:7.736
  const h=7.97+rand()*7.137,z=-3.492-rand()*.936
  box(iron,x,1.82,z-3.851,w,7.542,7.623)
  box(0xffffff,x,6.197+h*.5,z-3.784,w,h,7.482,facades[j%4])
  box(j%2?oak:maroon,x,1.143,z,w-.14,3.723,.142,enamel)
  for(let k=0;k<4;k++){
   const u=x+(k-1.5)*w/4
   box(ink,u,1.698,z+.124,w*.216,2.199,.079,metal)
   box(k%3?cream:cold,u,1.71,z+.176,w*.193,1.974,.046,wash)
   for(let n=0;n<7;n++)box(k%2?steel:glaze,u,1.127+.228*n,z+.221,w*.218,.031,.083,metal)
  }
  box(teal,x,3.284,z+.19,w,.826,.474,enamel)
  type(['REPAIRS','FOUNDRY','RIVERSIDE','NORTH','HILL','FLOWERS','ROOMS','LATE'][j],j%3?warm:jade,x,3.264,z+.466,.427,sign)
  box(iron,x,3.844,z+.343,w,.164,1.221,metal)
  for(let k=0;k<3;k++){
   const y=5.322+k*3.267
   box(steel,x,y,z+.222,w*.812,.129,.869,metal)
   for(let n=0;n<12;n++)box(iron,x+(n-5.5)*w*.067,y+.398,z+.619,.036,.725,.042,metal)
   box(silver,x,y+.769,z+.613,w*.818,.037,.045,metal)
  }
 }
 for(const [i,x] of [9,135,153].entries()){
  const h=[7.9,15.8,18.9][i],y=[4.738,4.236,4.21][i]
  box(0xffffff,x,y+h*.5,-6.262,11.74,h,9.309,facades[(i+2)%4])
  for(const s of B)box(iron,x+s*5.694,y+h*.5,-1.587,.224,h,.212,metal)
  box(silver,x,y+h,-6.172,11.904,.27,9.389,metal)
  box(teal,x,y+h+.702,-6.245,3.866,1.405,4.117,metal)
  for(let k=0;k<3;k++){
   const yy=y+1.616+k*2.55
   box(iron,x,yy,-1.491,11.92,.218,.334,metal)
   for(const s of B)box(s<0?cold:warm,x+s*4.137,yy,-1.292,2.535,.046,.068,bridge)
  }
 }
 const title=orient('Hill lights',street,138.632,10.114,-1.268,0)
 parent=title
 box(ink,0,0,0,1.796,7.914,.276,metal)
 for(let j=0;j<7;j++)type('LANTERN'[j],j%3?warm:flame,0,3.063-j*1.018,.182,.758,sign)
 halo(warm,0,0,.19,2.621,9.205)


 // Rain is distributed in a moving local volume, outside the saloon
 // and the covered lane. Fine tracks on the window move more slowly.
 const weather=group('Rain and window tracks')
 const falling=shine('Rain streaks',.272)
 const rain=own(new T.InstancedMesh(cube,falling,256))
 rain.name='Cross wind';rain.frustumCulled=false;weather.add(rain)
 const drops=own(new T.InstancedMesh(cube,wash,100))
 drops.name='Drops on glazing';drops.frustumCulled=false;bus.add(drops)
 const splashes=own(new T.InstancedMesh(sphere,wash,76))
 splashes.name='Standing spray';splashes.frustumCulled=false;bus.add(splashes)
 parent=bus
 for(const s of B){
  add(sheet,glassLight,cold,6.897,-.43,s*.792,3.427,.89,1,-H)
  add(sheet,glassLight,flame,-6.33,-.429,s*.872,1.535,.517,1,-H)
 }
 add(sheet,shade,ink,0,-.435,0,12.556,3.332,1,-H)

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


 let disposed=false,prior=-1,selectedAt=0,then
 function update(t=0,state={}){
  if(disposed)return
  state=state||{}
  t=Number.isFinite(t)?t:0
  const progress=fraction(state.progress),speed=fraction(state.speed),door=fraction(state.door)
  const index=state.index===1||state.index===2?state.index:0
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<7?state.site:-1
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const day=state.sky===2,wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  const x=at(progress)
  bus.position.x=x
  for(const {s,leaf} of leaves)leaf.position.x=s*(.5+1.013*door)
  for(const wheel of wheels)wheel.rotation.z=-run*progress/.486
  for(const [j,g] of loops.entries())g.rotation.z=.014*sin(t*1.489+j*.339)+speed*(.089*sin(t*3.607)+.067)
  for(const blade of wipers)blade.rotation.x=wet?.641*sin(4.611*t)-.015:-.809
  ticket.rotation.x=-.187-.054*speed*sin(8.133*t)
  lever.rotation.z=site===1?.184*Math.max(0,sin(2.476*t))**3:0
  sweep.rotation.z=-tau*((t%60)/60)
  if(index!==prior||t<then)selectedAt=t
  for(let i=0;i<3;i++){
   const active=i===index
   lamps[i].color.setScalar(active?1.731:.431)
   keys[i].position.z=active?.165-.008*Math.exp(-10*(t-selectedAt)):.185
  }
  prior=index;then=t
  eviction.visible=decision===3
  cups[0].visible=cups[1].visible=decision===4
  litWindow.visible=decision===1
  amber.color.setScalar(decision===1?2.201:.169)
  route.color.setScalar(decision===2?2.311:.183)
  answer.color.setScalar(decision===4?2.424:.184)
  windowLight.color.setHex(decision===1?0xffa959:0xa7e3ff)
  windowLight.intensity=decision===1?7.641:day?1.61:3.84
  const passing=Math.exp(-(sin(x*.398)**2)*6)
  seatLight.intensity=(day?2.1:4.25)+speed*passing*1.524
  headlamp.color.setScalar(day?.659:1.986)
  brake.color.setScalar(1.388-.611*speed)
  light.color.setScalar(day?.824:1.347)
  sign.color.setScalar(day?.729:1.629+.033*sin(5.13*t))
  bridge.color.setScalar(day?.721:1.232)
  window.opacity=wet?.215:day?.108:.153
  glass.opacity=day?.139:.186
  glassLight.opacity=wet?.389:.095
  asphalt.roughness=wet?.214:.613
  shade.opacity=day?.51:.742
  for(const m of facades)m.emissiveIntensity=day?.198:.851
  rain.visible=drops.visible=flood.visible=wet
  splashes.visible=wet&&speed>.012
  glints.position.x=.089*sin(1.741*t)
  glints.position.y=.059+.0016*cos(3.144*t)
  if(wet){
   weather.position.x=site===0?9:site===3?135:site===4?153:site===5?162:x
   for(let i=0;i<rain.count;i++){
    const u=i*.61803399%1,v=(t*(1.18+.047*(i%6))+i*.307)%1
    const z=i%2?4.768+u*4.843:-1.327+u*1.372
    o.rotation.set(.173,0,.123+speed*.293)
    rain.setMatrixAt(i,axis((i*.281%1-.5)*28-v*(speed*2+.211),7.822-v*7.79,z,.004,.127+.198*u,.004))
   }
   rain.instanceMatrix.needsUpdate=true
   for(let i=0;i<drops.count;i++){
    const s=i%2?1:-1,u=(i*.618034)%1,f=(i*.173+t*(.08+.037*(i%4)))%1
    o.rotation.set(0,0,.051-speed*.248)
    drops.setMatrixAt(i,axis((i%4<2?-1:1)*(1.207+u*4.237),2.189-1.121*f,s*1.385,.006,.064+u*.096,.001))
   }
   drops.instanceMatrix.needsUpdate=true
   if(splashes.visible){
    for(let i=0;i<splashes.count;i++){
     const p=(t*1.782+i*.717)%1,s=i%2?1:-1
     o.rotation.set(0,.124*s,-.17)
     splashes.setMatrixAt(i,axis((i%4<2?-3.91:3.758)-p*1.314,-.419+.188*speed*sin(p*PI),s*(1.436+.187*p),.16+.189*p,.028,.079))
    }
    splashes.instanceMatrix.needsUpdate=true
   }
  }
  family.update(t,{decision,site})
  Object.assign(root.userData,{progress,speed,site,door,wet,index,decision})
 }
 function dispose(){
  if(disposed)return
  disposed=true
  family.dispose()
  root.removeFromParent();root.clear()
  for(const item of pool)item.dispose?.()
  pool.clear()
 }
 update();prior=-1
 return {root,update,dispose}
}

function family87(maraMark,leonMark){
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

 function character(driver,station,x,z){
  const name=driver?'Leon Finch':'Mara Finch'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=driver?'Retired driver':'Night dispatcher'
  const chest=group(root,name+' / chest',0,driver?991:916)
  const head=group(chest,name+' / head',0,driver?631:598,driver?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=driver?0xb47558:0xba7e5a,shade=driver?0x6e3e2f:0x78402f
  const flush=driver?0xc0775b:0xc17861,tint=driver?0xdfa57e:0xe2ab7b
  const hairBase=driver?0x594c42:0x231d22,streak=driver?0xd8cdbc:0x634748
  const jacket=driver?0x27344b:0x326f52,edge=driver?0xb67f47:0x9fb3a0,coat=cloth
  const eyeshade=driver?0x443228:0x352124
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=driver?[
   [-121,1,47,42,36],[-116,22,81,18,1],[-107,41,96,9,-27],[-93,60,96,1,-49],
   [-67,70,91,1,-72],[-42,72,96,2,-89],[-21,78,94,1,-104],[0,75,88,-1,-108],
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
   const w=abs(x),k=driver?1.19:1.21,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=driver?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(driver?6.31:3.5)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(driver?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(driver?22:15)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(driver?5.47:2.34)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=driver?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(!driver)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(driver?6:4)+(driver?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(driver?3:1);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(driver)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(driver?14:8);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(driver?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,driver?5.37:4.62,v)+(driver?.54:1.41)*q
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
     (v-.5)*(driver?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),driver?hairBase:0x392725,.87+.19*random()]
   },s<0)
  }
  if(driver)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(driver?29:26.5),f=max(0,1-a*a)**.721
   const line=(driver?-.06:2.63)*a*a+.7*a
   const y=line+mix(driver?-8:-5,(driver?6.27:4.18)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,driver?0xb2645b:0xb87064,flush,shade,0x331a1b,shade,driver?0x854137:0x943f36,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(driver?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(driver){
   // A receding grey hairline, the longer silver ends of a clipped
   // moustache, and the polished peak of his old service cap.
   for(const s of signs){
    for(let i=0;i<28;i++){
     const u=.5+s*(.134+i*.0128)
     const p=scalp(u,.016),q=scalp(u,.49)
     tube(head,hair,dye(hairBase,streak,random()*.9),[q,
      [p[0]*1.056,p[1]+5,p[2]], [p[0]*1.033,p[1]-19-random()*13,p[2]-4]],
      t=>.26+3.74*sin(t*PI)**.53,7,4)
    }
    for(let i=0;i<27;i++){
     const f=i/26,x=1+f*23,y=-49-4*f+random()*2
     tube(head,hair,dye(hairBase,streak,.36+random()*.61),
      [[s*x,y,face(s*x,y)+1],[s*(x+4),y-6,face(s*(x+4),y-6)+4],
      [s*(x+8),y-10-7*f,face(s*(x+8),y-10-7*f)+2]],t=>.2+1.77*sin(t*PI),6,4)
    }
    stroke(s,t=>[22+17*t,-48-30*t,.77],dye(shade,colour,.51),.72)
    stroke(s,t=>[10+25*t,-88-3.1*sin(PI*t),.73],dye(shade,colour,.7),.66)
   }
   form(head,cloth,navy,[[34,81,107,-12],[41,87,122,-9],[59,88,122,-9],[71,84,118,-9]])
   form(head,cloth,0x33435a,[[61,84,119,-8],[79,103,131,-11],[94,108,133,-8],[127,87,104,-9],[135,29,31,-12],[137,1,1,-12]],.018)
   form(head,cloth,brass,[[86,108,134,-8],[90,109,135,-8]])
   ellipsoid(head,rubber,black,0,39,95,87,7,64)
   tube(head,cloth,brass,[[-78,48,47],[-53,49,89],[0,49,115],[53,49,89],[78,48,47]],2.3,21)
   ellipsoid(head,steel,brass,0,69,115,17,12,5)
   tube(head,steel,navy,[[-8,68,119],[0,68,120],[8,68,119]],2.1)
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
  const high=driver?991:916
  for(const s of signs){
   const X=s*95
   form(root,cloth,driver?navy:0x433544,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[driver?188:166,79,82,1,X],[driver?195:171,53,57,0,X]],.01,22)
   for(const h of [32,driver?168:142])
    form(root,rubber,driver?green:brown,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  if(driver){
   // Two brass buttons retained on a coat with the insignia removed.
   ellipsoid(chest,cloth,0xa09b8a,0,408,54,99,84,83)
   tube(chest,cloth,navy,[[0,-152,143],[0,80,139],[0,255,156]],12)
   for(const s of signs){
    tube(chest,cloth,0x3d4d63,[[0,224,144],[s*57,362,145],[s*92,409,101],[s*61,484,37]],21)
    tube(chest,cloth,edge,[[s*77,327,150],[s*105,325,124],[s*141,326,94]],3.3)
    tube(chest,cloth,0x874434,[[0,346,159],[s*33,407,148],[s*61,477,52],[s*55,493,-42]],17)
   }
   for(const y of [41,181])ellipsoid(chest,steel,brass,0,y,144,9,9,6)
   for(const y of [321,332])tube(chest,cloth,0x64707a,[[-113,y,122],[-91,y,141]],1.46)
  }else{
   ellipsoid(chest,cloth,cream,0,402,68,91,82,82)
   tube(chest,cloth,edge,[[0,-158,146],[0,139,141],[0,298,167]],6)
   for(const s of signs){
    tube(chest,cloth,edge,[[0,288,167],[s*73,388,143],[s*85,414,116],[s*55,491,12]],12)
    tube(chest,cloth,orange,[[s*13,235,160],[s*37,336,167],[s*66,421,137],[s*66,482,52]],5.9)
   }
   for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+77*j,j<4?147:143,7,7,5)
  }
  let badge
  if(!driver){
  badge=group(chest,name+' / enamel tag',0,211,159)
  grid(badge,cloth,1,1,(u,v)=>[87*u-43,58*v-29,0,cream])
  ellipsoid(badge,cloth,teal,-21,3,1,11,12,1)
  tube(badge,steel,brass,[[-19,27,1],[19,27,1]],3.6)
  for(const y of [11,3,-5])tube(badge,cloth,navy,[[0,y,1],[24+y*.45,y,1]],1.68,3,4)
 }
  for(const s of signs){
   tube(chest,cloth,edge,[[s*67,-102,138],[s*109,1,116],[s*129,49,99]],6)
   const arm=group(chest,name+' / sleeve '+s,s*171,413)
   const elbow=group(arm,name+' / elbow '+s,s*24,-276,5)
   const wrist=group(elbow,name+' / wrist '+s,0,-231)
   arms.push({arm,elbow,wrist,s})
   form(arm,coat,jacket,[[-319,8,8,0,s*24],[-282,68,63,0,s*24],[-254,72,71,0,s*22],[-211,63,62,1,s*26],[-69,75,79,1,s*9],[-11,75,81],[22,64,65],[41,31,47,1,-14*s],[44,2,3,2,-26*s]],.038,18)
   form(elbow,coat,jacket,[[-245,37,38],[-207,52,51],[-185,61,61],[-141,56,58],[-89,68,67],[-35,65,64],[0,60,62],[39,52,47],[54,5,5]],.039,17)
   form(elbow,cloth,edge,[[-244,44,43],[-207,56,55]])
   if(driver)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=driver?.291:2.48
  function pose(t,p){
   const listening=p.site===(driver?4:0)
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
   chest.rotation.set(.042+.012*breath,(driver?-.152:.152)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.073*sway+(driver?-1:1)*(listening?.348:.602)
   if(badge)badge.rotation.z=.03*sway
   for(const {arm,elbow,wrist,s} of arms){
    const point=driver?s<0:s>0
    const show=gesture*(point?.69:.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const mara=character(false,maraMark,0,0)
 const leon=character(true,leonMark,0,0)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){mara.pose(t,p);leon.pose(t,p)},
  dispose(){
   mara.root.removeFromParent()
   leon.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
