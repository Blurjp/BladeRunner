// Reed Island. Both shorelines and Route Four share the quay
// datum. The traffic deck floods, the two station platforms do not.
import * as T from 'three'
export const origin94=[232,.155,10.34]
const at=x=>Number.isFinite(x)?Math.max(660,Math.min(750,x)):660
const stops=[625,638,650,-4,4,755,766,782]
const rider=i=>i===3||i===4,streetItem=i=>i===0||i===5
const world=(x,y,z)=>[origin94[0]+x,origin94[1]+y,origin94[2]+z]
const shot=(eye,target,width,height)=>({eye:world(...eye),target:world(...target),width,height})
export function views94(i,reed=660){
 if(!Number.isInteger(i)||i<0||i>7)return null
 const x=stops[i]+(rider(i)?at(reed):0)
 if(streetItem(i))return shot([x+.055,1.512,-.091],[x,1.28,-1.685],i===5?1.427:1.114,1.131)
 if(rider(i))return shot([x-.089,1.534,4.659],[x,1.18,6.15],i===4?1.47:1.302,1.054)
 return shot([x+.084,1.55,-9.354],[x,1.18,-10.79],i===2||i===7?1.478:1.318,1.134)
}
export function portraits94(i,reed=660){
 if(i===3)return shot([at(reed)-3.733,1.679,4.433],[at(reed)-4.344,1.368,6.138],1.779,1.361)
 if(i!==1&&i!==6)return null
 const x=stops[i]
 return shot([x+.12,1.631,-9.041],[x+.348,1.358,-10.917],1.821,1.342)
}

const PI=Math.PI,H=PI/2,tau=2*PI,B=[-1,1],{sin,cos}=Math
const ink=0x101822,iron=0x27353e,steel=0x5d747c,silver=0xb2bcbc,
 brass=0xba864b,gold=0xf3c26a,walnut=0x482822,honey=0x9b5736,oak=0x714332,
 sea=0x164c51,green=0x36635a,deep=0x10333d,mint=0x77988d,rust=0x993727,
 orange=0xc35b30,plaster=0xa19881,linen=0xd3c1a0,cream=0xf5dfb4,pearl=0xf5efd7,
 red=0xcd442a,blue=0x345b7b,cold=0xa0e3f5,warm=0xffca79
const clamp=x=>Math.max(0,Math.min(x,1))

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
 J:['0020','2024140403'],K:['0004','200224'],Q:['0020240400','1224'],Z:['00200424'],X:['0024','0420'],V:['0002142220'],'/':['0420']
})
const teal=0x1d6a73,gilt=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39

export function causeway94(openEast=false){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Reed Island';root.position.set(...origin94)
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
 metal=surface('Brushed steel',.317,.617),enamel=surface('Chipped enamel',.219,.111),cotton=surface('Cotton drilling and wool',.904)
 const wash=shine('Frosting',.139),bulb=shine('Emergency strips'),light=shine('Opal lamps')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Misted glass';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=539483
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
 seed=539483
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
  if(Number.isInteger(g.userData.site))mesh.userData.site=g.userData.site
  g.add(mesh);return mesh
 }

 const tar=surface('Pitch and rubber',.733,.029),brick=0x813537,port=0x53242e,
 ochre=0xc78b4b,shell=0xe1cfa6,lagoon=0x1e5159,soot=0x24282a,
 lilac=0xb69af2,flame=0xfe5937,jade=0x73efae
 const street=group('Bus stages'),shed=group('Turning shed'),exchange=group('Tidal exchange')
 const bus=group('Route Four',660)
 const signal=shine('Flood crossing lights'),headlamp=shine('Route lamps'),lamp=shine('Coach lighting')
 const bone=0xe3d1ad,indigo=0x16273b,rose=0xab6775,reed=0x19614d,slate=0x31414a,ivory=0xfff5d7
 const shades=[0x788b8c,0x898376,0x4d6561,0x61686b]
 const ringShine=shine('Ripple edges',.21)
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

 const rippleRing=own(new T.RingGeometry(.469,.5,14))
 const seaLevel=-2.095
 function wetRun(c,x,y,z,w=1,d=.331){
  add(sheet,glassLight,c,x,y,z,w,d,1,-H)
 }
 function marker(c,x,y,z,t=.131,m=metal){
  rod(iron,x,y,z,t*1.124,t*.423,metal,H)
  rod(c,x,y,z+.188*t,t,.292*t,m,H)
  loop(brass,x,y,z+.35*t,t*.904)
 }

 // The walking surface ends at both stages. A separate submerged road
 // follows the wheel track, two and a half metres below the sills.
 parent=street
 function rail(a,b,z){
  const n=Math.max(1,Math.ceil((b-a)/2.51))
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.546,z,.096,1.102,.087,metal)
   box(j%3?steel:warm,x,1.132,z,.126,.072,.103,j%3?metal:light)
   box(brass,x,.26,z,.119,.102,.097,metal)
  }
  for(const y of [.19,.413,.662,1.051])box(y>1?brass:steel,(a+b)*.5,y,z,b-a,.052,.058,metal)
 }
 for(const [a,b,d] of [[623,664,660],[746,793,750]]){
  const x=(a+b)/2
  box(deep,x,-.281,0,b-a,.538,2.46,stone)
  box(steel,x,-.017,0,b-a,.034,2.46,metal)
  for(const s of B)box(brass,x,.003,1.136*s,b-a,.006,.042,metal)
  for(let j=a;j<b;j++){
   box(ink,j+.5,.002,0,.024,.004,2.421,tar)
   if(j%3===0){
    wetRun(j%2?warm:cold,j,.011,.022,.618,1.951)
    for(const s of B){
     box(iron,j,-1.459,s*.956,.287,2.491,.313,metal)
     line(steel,.148,j-.159,-.585,s*.943,j-1.037,-1.899,s*.943,metal,true)
    }
   }
  }
  rail(a+.062,d-1.249,1.289)
  rail(d+1.249,b-.062,1.289)
  for(const s of B){
   box(steel,d+s*1.307,1.768,1.254,.136,3.52,.044,metal)
   box(ochre,d+s*1.307,.491,1.277,.181,.75,.081,enamel)
  }
  box(ink,d,3.683,1.483,3.191,.443,.464,metal)
  type(a===623?'REED ISLAND':'TURNING SHED',warm,d,3.696,1.736,.261,light)
  box(warm,d,3.431,1.467,2.932,.047,.165,light)
  for(let i=0;i<12;i++)box(i%2?ink:gilt,d+.183*(i-5.5),.006,1.069,.172,.008,.172,metal)
 }
 for(const [a,b] of [[623.04,624.384],[625.672,627.966],[654.046,663.907],[746.074,754.201],[755.865,760.956],[787.014,792.946]])rail(a,b,-1.33)
 for(const x of openEast?[663.973,746.027]:[663.973,746.027,792.963]){
  for(const y of [.216,.487,.754,1.046])box(brass,x,y,0,.051,.047,2.481,metal)
 }

 for(const x of [627,643,655,751,759,771,789]){
  rod(steel,x,2.397,-1.464,.118,4.831)
  line(steel,.063,x,4.642,-1.464,x,4.964,.277)
  line(brass,.051,x,4.219,-1.464,x,4.887,-.178)
  lampshade(x,4.754,.232,x<715?warm:cold)
  for(let j=0;j<4;j++)rod(j%2?orange:ink,x,.238+.098*j,-1.47,.155,.102,enamel)
 }
 for(const z of [1.553,6.383])box(iron,705,-2.527,z,111.881,.162,.548,metal)
 box(slate,705,-2.781,3.968,112,.467,6.178,stone)
 for(const z of [3.217,3.925])line(iron,.034,649.551,5.573,z,760.449,5.573,z)
 for(let j=0;j<12;j++){
  const x=650.199+j*9.963
  box(slate,x,1.773,7.49,.322,8.443,.264,metal)
  line(iron,.193,x,5.912,7.496,x,5.912,2.289,metal,true)
  line(steel,.129,x,4.492,7.456,x,5.891,5.713,metal,true)
  for(const z of [3.217,3.925])rod(brass,x,5.734,z,.109,.312)
  box(warm,x,3.813,7.311,.094,2.116,.081,signal)
  for(let k=0;k<8;k++)box(k%2?ink:ochre,x,-.968+k*.234,7.49,.359,.221,.308,enamel)
  if(x>664&&x<746){
   box(deep,x,.233,.311,.226,4.874,.263,metal)
   box(teal,x,1.712,.313,.693,.739,.158,enamel)
   type(String(j),bone,x,1.728,.408,.429,lamp)
   rod(red,x,2.724,.316,.222,.146,signal)
  }
 }

 // The island is framed by high rises to the west, low salt yards to
 // the east and a reed bed just outside the road. The catwalk is open
 // to the weather. Only the waterline, reed tips and reflections move.
 const coast=group('Foreshore')
 const water=group('Tidal channel',0,seaLevel,0,coast)
 parent=water
 box(0x112d35,708,-.148,0,170,.271,59.948,enamel)
 const sheen=group('Glints',705,0,0,water)
 parent=sheen
 for(let j=0;j<393;j++){
  const x=(rand()-.5)*165
  wetRun([warm,cold,jade,0xd49368][j%4],x,.009*rand(),(j%2?1:-1)*(1.72+rand()*19),.489+rand()*2.617,.143+rand()*.323)
 }
 const reeds=group('Reed banks')
 parent=reeds
 for(let j=0;j<14;j++){
  const x=655.071+7.971*j,z=j%3===0&&x>666&&x<747?-5.463-rand()*2:9.864+rand()*1.664
  for(let i=0;i<38;i++){
   const h=.887+rand()*2.519,u=x+rand()*5.327,d=z+1.41*rand()
   box([0x524b2b,0x516446,0x7b6739,0x38554a][i%4],u,-1.992+h*.5,d,.046,h,.044,tar,.086,.224,rand()*.438-.21)
   if(i%3===0)box(0xbd8954,u,h-2.143,d+.13,.087,.393,.077,cotton)
  }
 }

 const panorama=[]
 for(let k=0;k<4;k++){
  const m=shine('Condensing tower windows '+k)
  m.map=texture(128,(x,z)=>{
   const a=Math.floor(x*6),b=Math.floor(z*14),u=x*6-a,v=z*14-b
   const lit=sin(a*7.456+b*4.719+k*1.546)
   const light=u>.092&&u<.85&&v>.14&&v<.716&&Math.abs(u-.436)>.028
   return [light&&lit>-.16?118+95*lit:22+21*rand(),255]
  })
  panorama.push(m)
 }
 parent=coast
 for(const s of B)for(let j=0;j<18;j++){
  const x=628.97+9.274*j,h=(j<9?15.612:6.9)+rand()*(j<9?47.189:13.442),z=s>0?21.403+rand()*6.214:-25.31-rand()*8.098
  const c=[0xbcbfbe,0xc29e78,0x9ececd,0xdeb792][j%4]
  box(c,x,h*.5-1,z+s*5,8.092,h+2,10,panorama[j%4])
  for(const q of B)box(iron,x+q*3.821,h*.5,z,.187,h,.64,metal)
  for(let i=0;i<4;i++)box(glaze,x,h*(.234+i*.25),z,8.279,.195,.621,metal)
  box(steel,x,h,z+s*4.855,8.455,.341,10.746,metal)
  const u=x+1.534
  rod(iron,u,h+2.479,z+s*3.559,.062,5.192)
  rod(flame,u,h+5.143,z+s*3.559,.126,.242,light)
  const d=z-s*3.831
  box([iron,sea,brick][j%3],x,1.734,d,8.151,7.841,7.259,enamel)
  for(let i=0;i<5;i++){
   const k=x+(i-2)*1.484
   box(ink,k,2.218,d-s*3.679,1.262,3.387,.169,metal)
   box(i%3?warm:cold,k,2.494,d-s*3.771,1.13,2.174,.064,wash)
   box(brass,k,2.426,d-s*3.817,.069,2.338,.061,metal)
  }
  box(iron,x,4.524,d-s*3.841,8.382,.226,1.246,metal)
  box(j%2?warm:cold,x,4.432,d-s*4.474,8.073,.064,.055,light)
 }

 for(const x of [685,702,722]){
  const z=-12.681
  for(const s of B){
   line(iron,.476,x+s*2.782,-2.37,z,x+s*.619,12.827,z,metal,true)
   line(steel,.127,x+s*.451,10.419,z,x-3.096,7.084,z-.042)
  }
  box(rust,x,9.211,z,6.452,1.204,1.335,enamel)
  box(warm,x,9.262,z+.692,5.633,.147,.037,light)
  line(orange,.249,x+1.137,11.462,z,x+9.523,17.893,z+3.951,metal,true)
  line(ink,.039,x+9.512,17.881,z+3.961,x+9.512,3.113,z+3.961)
  loop(brass,x+9.512,2.827,z+3.961,.491)
 }

 // The old turning shed holds stencil racks, low inspection lamps
 // and a high travelling crane. Beyond the tide the exchange is lined
 // with leather switchboards and green ceramic tiles.
 const tile=surface('Glazed tile',.261,.132)
 tile.map=texture(96,(u,v)=>{
  const x=4*u%1,y=6*v%1
  return [Math.min(x,1-x,y,1-y)<.036?105:216+rand()*39,255]
 })
 const block=surface('Clinker',.869)
 block.map=texture(96,(u,v)=>{
  const y=v*12%1,x=(u*4+(v*12|0)*.5)%1
  return [Math.min(x,1-x,y,1-y)<.051?92:189+rand()*29+25*sin((v*12|0)*8+(x*4|0)),255]
 })
 for(const [island,room] of [shed,exchange].entries()){
  const x=island?774:641,d=island?774:634
  const wall=island?tile:block,c=island?0x397373:0x854735,trim=island?deep:0x352626
  const glow=island?cold:warm
  parent=room
  box(iron,x,-1.43,-6.218,26,2.811,9.976,metal)
  box(island?0x334a4e:0x544844,x,-.048,-6.218,26,.096,9.976,stone)
  box(c,x,2.045,-11.156,26,4.091,.101,wall)
  box(slate,x,4.148,-6.231,26.238,.133,10.281,metal)
  for(const s of B){
   const u=x+s*12.921
   box(c,u,2.044,-6.201,.155,4.103,9.939,wall)
   for(let i=0;i<6;i++){
    const z=-2.311-i*1.476
    box(iron,u,1.951,z,.218,2.463,1.417,metal)
    box(glow,u,1.984,z,.291,2.292,1.229,wash)
    for(const y of [1.397,2.117,2.617])box(brass,u,y,z,.324,.059,1.284,metal)
   }
   const a=d+s*1.031,b=x+s*13,m=(a+b)/2,w=Math.abs(b-a)
   box(c,m,.477,-1.348,w,.957,.198,wall)
   box(trim,m,3.536,-1.339,w,1.126,.184,metal)
   box(cold,m,1.921,-1.361,w,2.136,.023,glass)
   for(const y of [.973,2.534,2.986])box(brass,m,y,-1.376,w,.061,.228,metal)
   for(let i=0,n=Math.ceil(w/1.453);i<n;i++){
    const q=a+s*(i+.5)*w/n
    box(trim,q,1.976,-1.338,.083,2.149,.201,metal)
    if(i%3===0)box(glow,q,3.178,-1.246,.931,.075,.026,lamp)
   }
   box(brass,a,1.411,-1.46,.134,2.837,.349,metal)
   box(brass,d+s*1.061,.003,-6.219,.039,.004,9.881,metal)
   box(brass,x+s*12.686,2.052,-1.365,.139,4.184,.217,metal)
  }
  box(trim,d,3.426,-1.421,2.117,1.364,.247,metal)
  box(island?blue:port,d,3.377,-.827,8.404,.923,1.646,enamel)
  type(island?'TIDAL EXCHANGE':'TURNING SHED',cream,d,3.377,.014,.58,light)
  box(glow,d,2.873,-.837,8.197,.069,1.347,light)
  halo(glow,d,2.878,.04,8.186,.82)
  for(let j=0;j<26;j++){
   const u=x+j-12.5
   box(iron,u,.002,-6.217,.016,.004,9.924,metal)
   if(j%2===0)wetRun(glow,u,.009,-1.907,.545,.719)
  }
  for(const z of [-2.273,-3.839,-5.405,-6.971,-8.537,-10.103]){
   box(island?steel:iron,x,.004,z,25.937,.007,.023,metal)
   box(iron,x,3.649,z,25.972,.243,.191,metal)
   for(let j=0;j<8;j++){
    const u=x+(j-3.5)*3.132
    for(const s of B)line(steel,.064,u+s*1.562,3.593,z,u,3.021,z,metal,true)
    if((j+(z*2|0))%2===0){
     box(trim,u,3.031,z,1.696,.143,.361,metal)
     box(glow,u,2.928,z,1.41,.079,.284,lamp)
     reflect(glow,u,z,2.149,1.176)
    }
   }
  }
  for(const s of B)line(brass,.091,x-12.843,3.267,-7.141+s*.166,x+12.843,3.267,-7.141+s*.166)
  for(let j=0;j<13;j++){
   const u=x+(j-6)*1.952
   const occupied=(island?[766,782]:[638,650]).some(v=>Math.abs(v-u)<1.96)
   if(occupied||(island&&j===3))continue
   box(trim,u,1.343,-10.788,1.883,2.714,.572,metal)
   box(glow,u,2.685,-10.391,1.766,.083,.288,lamp)
   if(island){
    for(let n=0;n<4;n++){
     const y=.554+n*.534
     box(walnut,u,y,-10.437,1.786,.479,.134,wood)
     for(let p=0;p<6;p++){
      const v=u+(p-2.5)*.281
      box(ink,v,y,-10.367,.221,.397,.037,metal)
      box((p+n+j)%4?red:jade,v,y+.103,-10.343,.069,.063,.018,(n+j)%3?metal:light)
      box(brass,v,y-.078,-10.293,.049,.129,.131,metal,-.33)
     }
    }
   }else{
    for(let n=0;n<4;n++){
     const y=.297+n*.554
     box(oak,u,y,-10.43,1.852,.073,.362,wood)
     for(const s of B){
      box([steel,teal,port][(j+n)%3],u+s*.431,y+.279,-10.468,.839,.447,.201,metal)
      box(bone,u+s*.431,y+.272,-10.342,.271,.112,.069,cotton)
      box(iron,u+s*.431,y+.156,-10.311,.183,.071,.093,metal)
     }
    }
   }
  }
  box(trim,x,5.763,-6.266,25.592,3.285,9.242,wall)
  box(steel,x,7.416,-6.284,26.11,.27,9.781,metal)
  for(let i=0;i<13;i++){
   const u=x+(i-6)*1.94
   box(iron,u,5.741,-1.611,1.811,2.374,.117,metal)
   box(glow,u,5.761,-1.544,1.634,2.201,.032,wash)
   box(c,u,5.761,-1.531,.09,2.242,.039,metal)
  }
  if(!island){
   for(const u of [633.423,640.811,648.113]){
    box(ochre,u,3.456,-5.752,.493,.381,8.435,metal)
    box(iron,u,3.169,-6.228,.715,.257,.915,metal)
    line(steel,.047,u,3.144,-6.228,u,2.842,-6.228)
    loop(ochre,u,2.759,-6.228,.216)
   }
  }else{
   for(const u of [768.391,776.732,783.991]){
    rod(steel,u,11.237,-6.191,.094,7.754)
    for(let j=0;j<5;j++)box(steel,u,10.353+.836*j,-6.191,5.197-.703*j,.083,.127,metal)
    rod(flame,u,15.26,-6.191,.221,.279,signal)
   }
  }
 }

 // The exchange upright stands on two piers of red brick, next to Grace.
 // Full 88-key span. A weighted square of cloth protects the top octave.
 const upright=group('Exchange upright',768.144,0,-10.815,exchange)
 parent=upright
 for(const s of B){
  for(let k=0;k<3;k++)box(k%2?0x9f402c:brick,s*.673,.048+.096*k,0,.274,.093,.593,stone)
  box(oak,s*.747,.702,.127,.118,.845,.412,wood)
  box(brass,s*.749,.776,.341,.056,.734,.019,metal)
  rod(walnut,s*.671,.641,.237,.091,.611,wood)
  for(const y of [.477,.833])rod(brass,s*.671,y,.237,.118,.041)
  box(steel,s*.749,.343,.124,.143,.051,.581,metal)
 }
 box(walnut,0,.955,-.046,1.637,1.344,.438,wood)
 box(oak,0,1.388,.201,1.541,.438,.07,wood)
 box(ink,0,1.108,.267,1.406,.167,.126,tar)
 box(brass,0,1.48,.245,.798,.012,.016,metal)
 box(honey,0,1.645,.024,1.702,.083,.632,wood)
 box(oak,0,.919,.239,1.577,.091,.582,wood)
 for(let j=0;j<52;j++){
  const x=(j-25.5)*.0263
  box(j%7?linen:bone,x,.985,.38,.025,.044,.292,enamel)
  if(j<51&&![1,4].includes(j%7))box(ink,x+.013,1.021,.338,.016,.041,.171,tar)
 }
 for(const j of [-1,0,1])box(brass,j*.1,.343,.283,.064,.053,.257,metal,-.124)
 box(cream,0,1.252,.264,.449,.123,.04,cotton)
 for(const s of B)for(let i=0;i<4;i++)box(walnut,.107*s,1.219+i*.016,.288,.174,.004,.004,metal)
 box(port,.502,1.066,.408,.376,.041,.287,cotton,-.043)
 for(let j=0;j<15;j++){
  const x=.326+j*.025
  box(j%2?port:0x7c2838,x,.93,.534+(j%2)*.018,.03,.294+.037*sin(j*.421),.03,cotton)
  box(ochre,x,.837,.552+(j%2)*.018,.027,.012,.014,cotton)
 }
 shadow(0,.014,.145,2.02,1.247)

 // Route Four. Six driven tyres sit in recesses along a welded
 // pontoon. The skid plate and impellers take over in the deep cut.
 const mid=3.964
 const frames=[[-7.41,1.43],[-7.21,1.938],[-6.68,2.328],[-5.7,2.57],
  [-3.66,2.61],[3.66,2.61],[5.7,2.57],[6.68,2.328],[7.21,1.938],[7.41,1.43]]
 function hull(name,profile){
  const p=[],ix=[],col=[]
  const vertex=([x,r],[y,dr],s)=>[x,y,mid+s*(r+dr)]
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
  for(const q of [profile[0],profile.at(-1)])for(let j=1;j<frames.length;j++){
   const a=frames[j-1],b=frames[j]
   plate(iron,vertex(a,q,-1),vertex(a,q,1),vertex(b,q,1),vertex(b,q,-1))
  }
  const coat=surface('Pressure hull enamel',.287,.177)
  coat.side=T.DoubleSide;coat.vertexColors=true
  surfaceMesh(name,bus,coat,p,ix,col)
 }

 hull('Flood pan',[[-2.148,-.588],[-1.951,-.428,iron],[-1.517,-.379,teal],
  [-.931,-.311,sea],[-.811,-.136,plaster],[-.546,-.122,lagoon],
  [-.471,-.059,orange],[-.396,0,iron],[-.097,-.007,ink],[-.039,-.038,cream]])
 hull('Crowned roof',[[2.708,-.024],[2.756,.04,teal],[2.974,-.069,cream],
  [3.117,-.317,plaster],[3.225,-.599,steel]])
 parent=bus
 const tyres=[],wipers=[]
 for(const s of B){
  for(const x of [-4.641,0,4.641]){
   const g=group('Road wheel '+s+' / '+x,x,-1.524,mid+s*2.419,bus)
   tyres.push(g)
   parent=g
   disc(ink,0,0,0,1.848,.337,tar)
   loop(slate,0,0,s*.151,1.526,tar)
   disc(iron,0,0,s*.172,1.174,.048)
   loop(steel,0,0,s*.194,1.129)
   disc(teal,0,0,s*.225,.811,.115,enamel)
   disc(brass,0,0,s*.281,.309,.063)
   for(let j=0;j<22;j++){
    const a=j*tau/22
    box(ash,.918*sin(a),.918*cos(a),0,.129,.079,.351,tar,.064,0,-a)
    if(j%2===0)box(silver,.455*sin(a),.455*cos(a),s*.214,.093,.088,.062,metal,0,0,-a)
   }
   parent=bus
   box(teal,x,-.553,mid+2.458*s,2.006,.154,.417,enamel)
   box(gilt,x,-.547,mid+2.676*s,1.917,.039,.036,metal)
  }
  for(const u of [-2.298,2.298]){
   box(deep,u,-1.277,mid+s*2.357,2.312,1.424,.242,metal)
   for(let j=0;j<7;j++)box(iron,u,-1.847+j*.171,mid+s*2.501,2.026,.082,.083,tar)
   box(silver,u,-.749,mid+s*2.537,1.868,.045,.027,metal)
  }
  // Both cabs have wraparound screens, a demister, two light stacks
  // and a pantograph wiper. A continuous protected aisle runs inside.
  const x=6.849*s
  box(teal,x,.42,mid,1.027,.947,4.304,enamel)
  box(cream,x,.896,mid,1.041,.117,4.298,enamel)
  box(iron,x,2.477,mid,1.024,.513,4.232,metal)
  box(teal,x,2.726,mid,1.037,.063,4.446,enamel)
  box(cold,x+s*.414,1.538,mid,.037,1.499,4.052,glass,0,0,.132*s)
  box(iron,x+s*.414,1.576,mid,.097,1.422,.091,metal,0,0,.132*s)
  for(const a of B){
   const z=mid+a*1.917
   box(cream,x+s*.394,1.547,z,.156,1.551,.174,enamel,0,0,.138*s)
   box(cold,x,1.612,z,.896,1.435,.027,glass)
   box(silver,x+s*.539,.341,z-a*.46,.091,.667,.433,metal)
   for(let j=0;j<2;j++){
    const c=j?warm:cold
    disc(iron,x+s*.584,.258+.275*j,z-a*.46,.251,.057,metal,H,H)
    disc(c,x+s*.638,.258+.275*j,z-a*.46,.218,.044,headlamp,H,H)
   }
   line(iron,.04,x+s*.117,2.263,z,x+s*.626,2.128,z+a*.423)
   box(glaze,x+s*.624,1.993,z+a*.393,.091,.364,.227,metal)
  }
  for(const a of [-1,1]){
   const z=mid+a*.879
   const g=group('Windshield wiper',7.398*s,.968,z,bus)
   wipers.push(g)
   parent=g
   g.rotation.z=.13*s
   box(ink,0,.427,0,.029,.866,.031,metal)
   box(ink,0,.899,0,.049,.731,.064,tar)
  }
  parent=bus
  for(let k=0;k<5;k++)box(iron,x+s*.522,.181+.083*k,mid,.032,.037,1.958,metal)
  for(const z of [1.653,6.553]){
   const near=z<3,u=near?3.811:3.178,w=near?5.253:6.381
   box(teal,s*u,.427,z,w,.904,.136,enamel)
   box(cream,s*u,.916,z,w,.144,.197,enamel)
   box(orange,s*u,.322,z,w,.099,.16,enamel)
   box(cold,s*u,1.612,z,w,1.392,.037,glass)
   box(cream,s*u,2.513,z,w,.436,.163,enamel)
   box(brass,s*u,2.328,z,w,.081,.19,metal)
   for(let j=0;j<6;j++){
    const v=s*(u-w*.48+j*w*.193)
    box(iron,v,1.622,z,.085,1.448,.113,metal)
    box(brass,v,1.635,z+.058,.028,1.461,.016,metal)
   }
   box(steel,s*u,2.017,z,w,.039,.059,metal)
  }
  box(steel,6.394*s,2.191,mid,.111,.108,4.727,metal)
  box(cold,6.396*s,1.613,mid,.137,1.171,4.279,glass)
  for(const z of [1.592,6.327])box(iron,6.391*s,1.431,z,.157,2.721,.294,metal)
  for(const n of [0,1,2,3]){
   const u=s*(1.909+n*1.119)
   box(iron,u,.269,1.96,.991,.467,.53,metal)
   box(port,u,.531,2.006,1.012,.137,.605,tar)
   box(0x923c33,u,.834,1.795,1.006,.539,.171,tar,-.146)
   box(cream,u,1.126,1.753,.768,.094,.147,cotton)
   shadow(u,.013,2.082,1.216,.821)
   if(n%2){
    rod(brass,u+.533*s,1.471,2.206,.041,2.127)
    box(ochre,u+.533*s,1.136,2.206,.063,.163,.089,enamel)
   }
  }
  for(let k=0;k<2;k++){
   const u=s*(1.344+k*1.098)
   box(teal,u,.439,6.19,1.062,.859,.573,metal)
   box(cream,u,.914,6.189,1.107,.103,.647,enamel)
   loop(orange,u,1.594,6.425,.791,enamel)
   for(const a of [0,H,-H,PI])box(cream,u+.392*sin(a),1.594+.392*cos(a),6.422,.116,.087,.111,cotton,0,0,-a)
  }
  const drum=orient('Four headsign',bus,s*7.389,2.483,mid,s*H)
  parent=drum
  box(ink,0,0,0,3.694,.469,.067,metal)
  type('4 / REED ISLAND',warm,0,0,.042,.267,headlamp)
  parent=bus
  box(brass,s*1.64,1.931,1.973,.034,1.367,.044,metal)
  box(steel,s*4.966,3.418,mid,2.457,.387,3.443,metal)
  slats(iron,s*4.966,3.301,mid+1.743,2.311,5,.058)
  rod(glaze,s*4.966,3.632,mid,1.777,.129)
  rod(flame,s*5.454,3.816,mid-.938,.22,.298,signal)
 }
 box(steel,0,-.033,3.96,12.933,.066,5.298,metal)
 for(let j=0;j<35;j++){
  const x=(j-17)*.367
  box(j%3?slate:iron,x,.002,3.978,.356,.004,5.228,tar)
 }
 for(const z of [2.326,5.529]){
  box(gilt,0,.007,z,12.746,.007,.037,matte)
  box(iron,0,.005,z+.056,12.733,.004,.023,tar)
 }
 const leaves=B.map(s=>{
  const g=group('Coach door '+s,0,1.213,1.432,bus)
  parent=g
  box(teal,0,-.822,0,1.175,.761,.101,enamel)
  box(cold,0,.302,0,1.143,1.52,.055,glass)
  for(const x of [-.547,.547])box(cream,x,.307,0,.083,1.658,.114,metal)
  box(brass,0,-.426,0,1.174,.079,.133,metal)
  box(cream,0,1.082,0,1.176,.213,.102,enamel)
  box(brass,-s*.427,-.072,.088,.036,.464,.04,metal)
  return {g,s}
 })
 parent=bus
 box(cream,0,2.551,1.539,2.63,.319,.432,enamel)
 for(const s of B)box(teal,s*1.208,1.229,1.635,.115,2.436,.154,metal)
 box(steel,0,-.044,1.397,2.381,.088,.334,metal)
 for(let j=0;j<4;j++)box(brass,0,.005,1.358+.051*j,2.323,.008,.014,metal)
 const status=shine('Step indicators')
 box(warm,0,2.384,1.542,2.266,.034,.297,status)
 box(iron,0,2.734,3.983,13.271,.204,5.406,metal)

 for(const x of [-5.764,-3.183,0,3.183,5.764]){
  box(teal,x,2.601,3.977,.139,.1,5.27,metal)
  box(warm,x,2.537,3.977,.148,.061,2.936,lamp)
  reflect(warm,x,3.982,1.154,3.504)
 }

 parent=orient('Side route',bus,0,2.593,1.346,PI)
 box(ink,0,0,0,3.746,.407,.056,metal)
 type('ROUTE FOUR',warm,0,0,.039,.303,headlamp)
 parent=bus
 for(const s of B){
  line(steel,.062,2.552*s,3.227,mid-.746,1.481*s,4.518,mid-.746)
  line(steel,.064,1.481*s,4.518,mid-.746,2.271*s,5.49,mid-.746)
  box(silver,s*2.271,5.504,mid-.746,.212,.091,2.068,metal)
 }
 const spray=group('Wake',0,seaLevel,0,bus)
 parent=spray
 for(let j=0;j<113;j++){
  const s=j%2?1:-1,u=rand()*14.849-7.25
  wetRun(j%3?cold:cream,u,.019+rand()*.024,mid+s*(2.881+rand()*1.731),1.079+rand()*.903,.307+.68*rand())
 }

 function station(i,name){
  const g=rider(i)?bus:streetItem(i)?street:i>4?exchange:shed
  const x=stops[i],z=rider(i)?6.15:streetItem(i)?-1.685:-10.79
  return target(name,i,g,x,streetItem(i)?1.28:1.18,z,rider(i)?PI:0)
 }
 function bench(c,w,h=-.216,staff=false){
  const x=staff?-.162:0
  box(c,x,.5*(h-1.18),.061,w,h+1.18,.697,wood)
  box(brass,x,h-.157,.061,w+.017,.031,.723,metal)
  box(oak,x,h-.038,.067,w+.054,.076,.801,wood)
  shadow(x,-1.169,.158,w+.273,1.209)
  if(staff){
   box(c,.739,-.691,.527,.894,.929,.142,wood)
   box(brass,.739,-.216,.527,.915,.034,.163,metal)
  }
 }
 function roundDial(x,y,z,d){
  disc(ink,x,y,z,d,d*.213)
  disc(ivory,x,y,z+.111*d,d*.884,.039*d,light)
  loop(brass,x,y,z+.123*d,d*.911)
  for(let i=0;i<19;i++){
   const a=(i-9)*.183
   box(i>14?red:ink,x+d*.329*sin(a),y+d*.329*cos(a),z+.141*d,.016*d,d*(i%3?.062:.132),.012*d,metal,0,0,-a)
  }
 }
 function selector(g,labels,y,z){
  return labels.map((word,j)=>{
   const m=shine('Lamp / '+word)
   const key=group(word,(j-1)*.363,y,z,g)
   key.userData.index=j
   parent=key
   corner(steel,0,0,0,.339,.186,.102,.023,metal)
   box(ink,0,0,.057,.302,.151,.019,tar)
   type(word,pearl,0,-.016,.075,.054,m)
   box([cold,warm,jade][j],0,.046,.076,.196,.019,.021,m)
   return {m,key,z}
  })
 }
 const kiosk=station(0,'Street ticket punch')
 parent=kiosk
 box(steel,0,-.86,-.039,.19,.897,.228,metal)
 corner(port,0,.049,0,.743,1.137,.321,.071)
 corner(ink,0,.089,.184,.629,.933,.061,.041,metal)
 type('ROUTE',warm,0,.461,.221,.112,light)
 disc(mint,0,.192,.216,.347,.046,enamel)
 loop(brass,0,.192,.25,.343)
 type('4',ivory,0,.189,.249,.235,light)
 box(brass,0,-.09,.23,.483,.106,.073,metal)
 box(ink,0,-.094,.274,.377,.042,.016,tar)
 for(const s of B)for(const y of [-.352,.495])stud(.276*s,y,.221,.037)
 const stub=group('Punched ticket',0,-.092,.287,kiosk)
 parent=stub
 box(cream,0,-.131,0,.278,.27,.012,cotton)
 type('4',ink,0,-.131,.016,.107,metal)
 for(let j=0;j<8;j++)disc(ink,(j-3.5)*.032,-.216,.008,.014,.011,tar)
 const plate=station(1,'Arthur and the stencil')
 parent=plate
 bench(walnut,.931,-.184,true)
 corner(iron,-.076,.054,-.108,.72,.459,.138,.048,metal)
 box(glaze,-.076,.053,-.031,.623,.357,.046,enamel)
 box(cold,-.076,.053,.018,.593,.318,.032,glass)
 type('ROUTE',cream,-.071,.123,.046,.083,light)
 type('4',gold,-.071,-.006,.046,.112,light)
 for(const s of B){
  box(brass,-.076+s*.279,.039,.049,.022,.326,.023,metal)
  box(honey,-.076+s*.234,-.128,.097,.121,.114,.297,wood)
  stud(-.076+s*.234,-.11,.251,.026)
 }
 line(brass,.014,-.337,-.163,.214,.142,-.163,.393)
 line(oak,.034,-.228,-.163,.178,.161,-.163,.247,wood)
 loop(silver,.179,-.158,.249,.046)
 const press=station(2,'Stencil press')
 parent=press
 bench(deep,1.923,-.313)
 corner(iron,0,-.201,.046,1.418,.221,.589,.055,metal)
 box(glaze,0,.175,-.147,1.284,.723,.121,metal)
 for(const s of B){
  rod(brass,s*.624,.177,.141,.063,.817)
  for(const y of [-.078,.397])rod(iron,s*.624,y,.141,.118,.069)
 }
 box(teal,0,.454,.072,1.417,.174,.414,enamel)
 box(steel,0,.358,.137,1.337,.047,.137,metal)
 type('ROUTE FOUR',warm,0,.448,.29,.094,light)
 for(let i=0;i<3;i++){
  const x=(i-1)*.363
  box(ink,x,.107,-.029,.29,.329,.106,tar)
  box(bone,x,.117,.04,.261,.266,.034,cotton)
  type('4',i===0?port:i===1?steel:teal,x,.119,.068,.173,metal)
  for(const s of B)box(brass,x+.119*s,.123,.084,.009,.241,.012,metal)
 }
 const die=group('Die carriage',0,.312,.215,press)
 parent=die
 box(teal,0,0,0,.229,.134,.133,metal)
 rod(brass,0,-.089,0,.087,.079)
 box(honey,0,-.132,0,.188,.027,.143,wood)
 line(brass,.023,0,0,.057,.149,.216,.222)
 ball(red,.146,.211,.231,.092,.087,.092,enamel)
 const stamps=selector(press,['ORIGIN','COPIES','RETURN'],-.198,.361)
 const casework=station(3,'Tuning case')
 parent=casework
 bench(0x3a2625,.963,-.221,true)
 corner(0x441e23,-.139,.046,-.014,.659,.491,.19,.069,tar)
 corner(ink,-.139,.053,.092,.591,.431,.034,.051,cotton)
 for(const s of B){
  box(brass,-.139+s*.258,.049,.116,.015,.361,.029,metal)
  line(oak,.032,-.139+s*.208,-.101,.149,-.139+s*.186,.067,.15,wood)
  line(silver,.009,-.139+s*.186,.067,.15,-.139+s*.198,.194,.151)
 }
 box(walnut,-.137,-.18,.222,.72,.078,.393,tar)
 for(let i=0;i<7;i++)box(i%2?brick:port,-.408+.089*i,-.128,.273,.074,.046,.206,cotton)
 const fork=group('Tuning fork',-.083,-.091,.199,casework)
 parent=fork
 rod(silver,0,.01,0,.021,.169)
 ball(brass,0,-.074,0,.036,.036,.036,metal)
 for(const s of B)path(silver,.017,[[0,.086,0],[s*.044,.103,0],[s*.044,.322,0]])
 const hydro=station(4,'Hydrophone')
 parent=hydro
 bench(teal,1.71,-.291)
 corner(iron,0,.033,.054,1.339,.64,.409,.056,metal)
 corner(glaze,0,.056,.279,1.267,.562,.052,.045,enamel)
 roundDial(0,.174,.312,.282)
 const meter=group('Hydrophone needle',0,.154,.358,hydro)
 parent=meter
 box(red,0,.053,0,.009,.119,.009,metal)
 parent=hydro
 for(const s of B){
  const x=.414*s
  box(ink,x,.157,.314,.332,.262,.023,tar)
  slats(silver,x,.076,.337,.269,6,.033)
  line(iron,.021,x,.381,-.072,x,.532,-.044)
  path(brass,.026,[[x,.533,-.042],[x,.599,.043],[x+s*.154,.625,.114],[x+s*.244,.492,.163]])
  taper(iron,x+s*.259,.421,.161,.147,.163,metal)
 }
 const channels=selector(hydro,['MOTOR','BELL','VOICE'],-.109,.363)

 // A green heron holds its neck folded in the lee of the shelter.
 // Head, bill and crest share one pivot over the russet throat.
 const roost=station(5,'Bird shelter')
 parent=roost
 for(const s of B){
  box(green,s*.611,-.292,-.123,.078,1.934,.092,wood)
  box(steel,s*.611,-.726,-.117,.111,.226,.158,metal)
  line(brass,.044,s*.611,.389,-.122,s*.414,.631,.018)
 }
 box(deep,0,.696,-.03,1.546,.119,.784,wood,-.113)
 box(mint,0,.778,-.037,1.598,.071,.79,metal,-.113)
 box(sea,0,-.427,-.047,1.432,.133,.689,wood)
 box(glaze,0,-.36,-.041,1.39,.04,.642,metal)
 box(ink,0,-.629,-.121,1.107,.244,.064,metal)
 type('BIRD SHELTER',bone,0,-.632,-.078,.088,light)
 box(slate,0,.088,-.323,1.161,.931,.047,wood)
 for(let i=0;i<26;i++){
  const x=rand()*1.179-.573
  line(i%2?green:oak,.011,x,-.339,-.218,x+.039*rand(),-.117+.534*rand(),-.255)
 }
 line(oak,.086,-.499,-.296,.061,.474,-.235,.053,wood)
 line(walnut,.036,.29,-.26,.049,.545,-.126,.035,wood)
 const feather=surface('Iridescent back feathers',.401,.183)
 const plumage=own(new T.SphereGeometry(.5,9,6))
 function quill(c,x,y,z,w,h,d,roll=0,m=feather){
  add(plumage,m,c,x,y,z,w,h,d,0,0,roll)
 }
 for(const s of B){
  const x=.033+s*.058
  path(ochre,.012,[[x,-.203,.056],[x+.03,-.149,.053],[x,-.076,.069]])
  for(const i of [-1,0,1])line(gilt,.007,x,-.203,.056,x-.053,-.227,.054+i*.03)
 }
 const bird=group('Green heron',0,0,.067,roost)
 parent=bird
 ball(0x884328,.048,.009,0,.427,.231,.197,cotton,0,0,-.246)
 quill(0x194b43,.068,.077,-.026,.476,.187,.163,-.268)
 quill(0xad572a,-.113,.111,0,.164,.329,.141,.428,cotton)
 quill(0xd5b678,-.163,.103,.02,.047,.253,.063,.411,cotton)
 for(let j=0;j<11;j++){
  const k=j/10
  quill([0x194841,0x315853,0x3c6960][j%3],.03+k*.179,.084-k*.097,.057+k*.011,.284,.063,.047,-.229-k*.351)
  quill(0x9a853e,.069+k*.161,.058-k*.094,.092,.108,.009,.013,-.317)
 }
 for(let j=0;j<5;j++)quill(0x152e34,.254,-.047+j*.011,.021,.246,.039,.043,-.527+j*.052)
 const birdHead=group('Heron / head',-.152,.231,0,bird)
 parent=birdHead
 quill(0xbd632c,-.012,.008,0,.176,.134,.135)
 quill(0x102522,.002,.052,0,.208,.084,.152,-.136)
 for(let j=0;j<6;j++)quill(0x143730,.087,.027+j*.008,-.028+j*.011,.143,.016,.032,-.336+j*.034)
 for(const s of B){
  line(0xe1bd85,.016,-.091,.019,.052*s,-.071,-.031,.057*s)
  quill(gold,-.056,.026,.061*s,.036,.036,.011,0,lamp)
  quill(ink,-.059,.026,.068*s,.02,.024,.009)
  quill(ivory,-.061,.031,.074*s,.006,.006,.006,0,light)
 }
 const beak=own(new T.CylinderGeometry(.001,.022,1,7))
 add(beak,metal,iron,-.173,.022,0,1,.209,1,0,0,H+.113)
 add(beak,matte,ochre,-.166,.002,0,.751,.188,.821,0,0,H+.035)
 const log=station(6,'Keeper log')
 parent=log
 bench(blue,.933,-.197,true)
 corner(oak,-.116,.038,-.089,.653,.437,.074,.044,wood)
 for(const s of B){
  box(cream,-.116+s*.144,.047,-.045,.271,.385,.026,cotton)
  for(let i=0;i<9;i++){
   box(blue,-.118+s*.145,.194-i*.036,-.029,.236,.004,.003,metal)
   box(i===4?red:ink,-.117+s*.129,.181-i*.036,-.024,.111+.043*cos(i*4),.007,.005,metal)
  }
 }
 box(brass,-.115,.022,-.003,.022,.411,.029,metal)
 rod(blue,.134,-.126,.203,.124,.119,enamel)
 rod(cream,.134,-.061,.203,.102,.016,enamel)
 loop(blue,.2,-.111,.219,.071,enamel)
 box(honey,-.261,-.176,.203,.357,.036,.316,wood)
 line(gold,.015,-.424,-.148,.267,-.086,-.148,.211)
 const control=station(7,'Signal box')
 parent=control
 bench(teal,2.153,-.266)
 corner(iron,0,.116,.027,1.449,.731,.44,.077,metal)
 corner(deep,0,.153,.269,1.283,.522,.05,.033,enamel)
 for(let i=0;i<3;i++){
  const x=(i-1)*.363
  disc(ink,x,.206,.306,.269,.071,tar)
  loop(brass,x,.206,.349,.252)
 }
 const markers=selector(control,['ONE','TWO','THREE'],-.167,.293)
 const signals=markers.map(({m},i)=>{
  const g=group('Signal '+i,(i-1)*.363,.206,.37,control)
  parent=g
  disc([cold,warm,jade][i],0,0,0,.206,.034,m)
  return g
 })

 // The same five plates also face the island platform. The public
 // timetable can be withdrawn while the crew crossing still runs.
 const titles=['ROUTE FOUR','ALL DAY','NIGHT SHIFT','REPAIRS','TWIN SERVICE']
 const outcomeColors=[warm,ivory,0xa8d7ff,flame,jade]
 const schedules=[]
 function timetable(p,x,y,z,scale,outer){
  parent=p
  box(iron,x,y,z,1.811*scale,.326*scale,.132*scale,metal)
  box(ink,x,y,z+.071*scale,1.736*scale,.275*scale,.014*scale,tar)
  const plates=titles.map((word,i)=>{
   const g=group((outer?'Stage / ':'')+word,x,y,z+.088*scale,p)
   parent=g
   type(word,outcomeColors[i],0,0,0,.149*scale,light)
   for(const s of B)box(outcomeColors[i],s*.781*scale,0,0,.017*scale,.218*scale,.019*scale,light)
   return g
  })
  schedules.push(plates)
 }
 timetable(control,0,.568,.084,.889,false)
 timetable(street,757.893,2.384,-1.513,2.081,true)
 parent=street
 for(const s of B)rod(steel,757.897+1.406*s,1.124,-1.524,.083,2.241)
 const shutter=group('Passenger blind',-4.434,2.266,6.467,bus)
 parent=shutter
 box(indigo,0,-.658,0,2.193,1.287,.029,cotton)
 for(let j=0;j<12;j++)box(glaze,0,-.113-.097*j,-.026,2.191,.024,.016,cotton)
 parent=exchange
 lampshade(766.802,2.184,-10.519,warm)
 const acknowledgement=shine('Keeper lantern')
 parent=log
 rod(brass,-.429,.043,.281,.033,.491)
 rod(ink,-.429,.314,.281,.092,.061)
 rod(warm,-.429,.198,.281,.109,.124,acknowledgement)
 parent=bus
 for(const x of [-5.773,-3.46,3.46,5.773]){
  line(brass,.028,x,2.539,1.946,x,2.223,1.946)
  loop(ochre,x,2.127,1.946,.218,tar)
 }

 const people=staff94(shed,bus,exchange)
 const rain=own(new T.InstancedMesh(cube,shine('Sea drizzle',.291),289))
 rain.name='Squall';rain.frustumCulled=false;root.add(rain)
 const rings=own(new T.InstancedMesh(rippleRing,ringShine,84))
 rings.name='Breakers';rings.frustumCulled=false;root.add(rings)
 const beads=own(new T.InstancedMesh(cube,wash,104))
 beads.name='Rain on glass';beads.frustumCulled=false;bus.add(beads)

 const rinse=own(new T.InstancedMesh(plumage,wash,91))
 rinse.name='Wheel spray';rinse.frustumCulled=false;bus.add(rinse)
 const gateGlow=poolLight('Causeway signal',exchange,warm,782,2.039,-9.991,1.291,3.286)
 const arthurLight=poolLight('Stencil lamp',shed,0xffc797,638.285,2.103,-10.19,1.433,4.767)
 const leonLight=poolLight('Overhead lamp',bus,0xffd59a,-4.21,2.137,5.48,1.661,3.637)
 const graceLight=poolLight('Piano light',exchange,warm,766.48,2.173,-10.108,1.61,4.291)
 const focus=poolLight('Inspection light',root,0xc4e6ff,625,2.041,-.779,1.84,4.481)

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

 let disposed=false,pressed=0,lastT=0,lastSetting=-1
 function update(state={}){
  if(disposed)return
  state=state||{}
  const t=Number.isFinite(state.t)?state.t:0
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<8?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const reed=at(state.reed),live=!!state.live,door=fraction(state.door)
  const wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  const kept=!!state.kept,privateRun=!!state.privateRun,day=state.sky===2
  bus.position.x=reed
  for(const {s,g} of leaves)g.position.x=s*(.586+1.171*door)
  for(const g of tyres)g.rotation.z=-(reed-660)/.939
  for(const [i,g] of wipers.entries())g.rotation.x=wet?.594*sin(t*3.723+i*.078):.544
  shutter.visible=privateRun
  status.color.setScalar(live?1.122+.57*sin(t*4.92):door>.76?1.53:.192)
  signal.color.setScalar(.912+.41*sin(t*2.77))
  headlamp.color.setScalar(day?.878:wet?1.491:1.274)
  lamp.color.setScalar(day?.812:1.367)
  people.update(t,{site,decision})
  fork.rotation.z=site===3?.017*sin(t*7.95):-.033
  stub.rotation.x=.079+.051*sin(t*2.948)
  if(lastSetting!==index||t<lastT)pressed=t
  const elapsed=t-pressed
  const stroke=site===2&&elapsed<.688?sin(elapsed*PI/.688)**4:0
  die.position.set((index-1)*.363,.312-.101*stroke,.215)
  lastSetting=index;lastT=t
  meter.rotation.z=(index-1)*-.776+.087*sin(t*7.214)+(live?.112*sin(14.937*t):0)
  for(const bank of [stamps,channels,markers])for(let j=0;j<3;j++){
   const {m,key,z}=bank[j]
   m.color.setScalar(j===index?1.881:.268)
   key.position.z=j===index?z-.03:z
  }
  for(const plates of schedules)for(const [j,p] of plates.entries())p.visible=j===decision
  acknowledgement.color.setScalar(kept?1.99:.04)
  graceLight.intensity=kept?2.13:1.387
  arthurLight.intensity=day?1.09:1.517
  leonLight.intensity=live?1.929+.084*sin(t*16.592):1.611
  gateGlow.color.setHex(outcomeColors[decision])
  birdHead.rotation.y=.128*cos(t*1.066)+(site===5?.169:0)
  birdHead.rotation.z=.067*sin(t*1.147)-.171*Math.max(0,sin(t*.788))**8
  bird.rotation.z=.028*sin(2.741*t)
  bird.position.y=.003*sin(3.227*t)
  const i=site<0?4:site
  focus.position.set(stops[i]+(rider(i)?reed:0),2.05,rider(i)?5.211:streetItem(i)?-.79:-9.862)
  focus.color.setHex(i===0||i===5||i===1?0xffcd91:0xc3e7ff)
  focus.intensity=[1,3,6].includes(i)?.191:day?1.073:1.868
  // The chassis stays level. Only the water, spray and wipers change
  // with the weather, preserving a continuous passenger floor.
  water.position.y=seaLevel+(wet?.961:.079)+.039*sin(t*1.531)
  sheen.position.set(705+.192*sin(t*.663),.012,.355*cos(t*.537))
  reeds.rotation.x=.006*sin(t*.558)
  spray.position.y=water.position.y+.043
  spray.position.x=.317*sin(t*2.319)
  spray.visible=rinse.visible=live
  if(live){
   o.rotation.set(0,0,.196)
   for(let j=0;j<rinse.count;j++){
    const h=(t*(1.117+.056*(j%7))+j*.121)%1
    const x=(j%3-1)*4.641+(j%2?.927:-.927)*h
    const z=mid+(j%2?1:-1)*(2.576+h*1.463)
    rinse.setMatrixAt(j,axis(x,water.position.y+.749*sin(PI*h),z,.151,.071,.123))
   }
   rinse.instanceMatrix.needsUpdate=true
  }
  glass.opacity=wet?.181:.11
  glassLight.opacity=wet?.386:.214
  stone.roughness=wet?.221:.497
  rain.visible=rings.visible=beads.visible=wet
  if(wet){
   o.rotation.set(.071,0,.186)
   for(let j=0;j<rain.count;j++){
    const h=(t*(.922+.072*(j%7))+.133*j)%1
    const x=623.074+(j*.61803%1)*169.591,z=-.766+(j*.23967%1)*11.832
    const covered=(Math.abs(x-634)<4.248||Math.abs(x-774)<4.248)&&z<.093
    const roofed=Math.abs(x-reed)<7.591&&z>1.197&&z<6.814
    rain.setMatrixAt(j,axis(x+h*.191,7.848-h*(roofed?3.731:covered?3.838:7.717),z,.004,.175+.019*(j%5),.005))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(-H,0,0)
   for(let j=0;j<rings.count;j++){
    const u=j*.61803%1,r=.041+.185*((t*1.247+j*.384)%1)
    rings.setMatrixAt(j,axis(j%2?623.177+u*40.569:746.121+u*46.677,.018,-1.021+(j*.331%1)*2.011,r,r,1))
   }
   rings.instanceMatrix.needsUpdate=true
   o.rotation.set(.013,0,-.044)
   for(let j=0;j<beads.count;j++){
    const u=1.341+(j*.3971%1)*4.831
    const h=(.137*j+t*(.182+.068*(j%5)))%1
    beads.setMatrixAt(j,axis(j%2?u:-u,2.192-h*1.124,j%3?1.686:6.529,.005,.017+.054*h,.006))
   }
   beads.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,index,decision,reed,door,live,wet,kept,privateRun})
 }
 function dispose(){
  if(disposed)return
  disposed=true;people.dispose()
  root.removeFromParent();root.clear()
  for(const resource of pool)resource.dispose?.()
  pool.clear()
 }
 update();lastSetting=-1
 return {root,update,dispose}
}

function staff94(shed,bus,exchange){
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
 let seed=9167331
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

 function character(site,station,x,z){
  const glazier=site===1,tuner=site===3,keeper=site===6
  const name=glazier?'Arthur Pike':tuner?'Leon Ward':'Grace Ford'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=glazier?'Glazier':tuner?'Piano tuner':'Crossing keeper'
  const chest=group(root,name+' / chest',0,glazier?995:tuner?1007:953)
  const head=group(chest,name+' / head',0,glazier?624:tuner?636:619,glazier?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=glazier?0xd38a68:tuner?0x693521:0xcb8d6b,shade=glazier?0x83483a:tuner?0x311a17:0x7e3e30
  const flush=glazier?0xcb6b55:tuner?0x914a37:0xc66c4e,tint=glazier?0xf9b88e:tuner?0xa56645:0xf0b48c
  const hairBase=glazier?0x81371f:tuner?0x201c20:0x676368,streak=glazier?0xd79461:tuner?0xb6ada8:0xddd7c8
  const jacket=glazier?0x344242:tuner?0x242734:0xc2872a,edge=glazier?0x753f25:tuner?0x463948:0x29333c,coat=cloth
  const eyeshade=glazier?0x4d645b:tuner?0x311e1c:0x566250
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=tuner?[
   [-124,1,48,41,33],[-117,24,79,18,0],[-106,45,98,9,-26],[-91,62,95,1,-46],
   [-67,69,91,1,-71],[-42,71,99,-1,-88],[-21,77,96,1,-101],[0,76,88,-1,-108],
   [17,75,92,-4,-112],[43,74,88,-6,-107],[66,69,82,-9,-98],
   [88,59,68,-8,-86],[107,46,43,-9,-67],[120,21,18,-10,-40],[124,1,-9,-10,-11]
  ]:glazier?[
   [-121,1,47,42,36],[-116,22,81,18,1],[-107,44,97,9,-27],[-93,60,96,1,-49],
   [-67,73,94,1,-72],[-42,72,96,2,-89],[-21,78,94,1,-104],[0,75,88,-1,-108],
   [17,73,91,-4,-113],[43,72,87,-6,-109],[66,67,83,-9,-101],
   [88,59,68,-8,-86],[104,46,49,-9,-67],[119,21,20,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,54,91,0,-45],
   [-71,60,86,-1,-68],[-48,72,97,-2,-84],[-23,76,91,1,-98],[0,73,89,-1,-105],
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
   const w=abs(x),k=glazier?1.063:tuner?1.428:1.133,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=glazier?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(glazier?4.46:tuner?4.817:6.633)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(glazier?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(glazier?24.2:tuner?16.48:21.2)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(glazier?5.12:tuner?4.515:5.689)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=keeper?67:72
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(keeper)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(glazier?6:4)+(glazier?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<2;j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(glazier)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(glazier?20:13);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(glazier?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,glazier?5.37:4.62,v)+(glazier?.54:1.41)*q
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
     (v-.5)*(keeper?5.2:6.6)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),glazier?0x743229:tuner?0x2a2020:0x574941,.87+.19*random()]
   },s<0)
  }
  if(glazier)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(glazier?29.4:tuner?31.22:27.94),f=max(0,1-a*a)**.721
   const line=(glazier?.116:1.763)*a*a+.7*a
   const y=line+mix(glazier?-7:-8,(glazier?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,glazier?0xbb6751:tuner?0x8d4c48:0xac5a52,flush,shade,0x331a1b,shade,glazier?0x844131:tuner?0x69403b:0x834c46,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(glazier?9:tuner?5:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(glazier){
   // Wind-swept hair, thinning at the centre. The old eye shields are
   // pushed above the brows on a doubled elastic band.
   for(const s of signs)for(let j=0;j<32;j++){
    const u=.5+s*(.012+.0149*j)
    const p=scalp(u,.033)
    tube(head,hair,dye(hairBase,streak,.15+.61*random()),
     [p,scalp(u,.211),scalp(u-.079*s,.492),scalp(u-.059*s,.692),scalp(u,.931)],4.144,15,5)
   }
   form(head,rubber,black,[[47,79,111,-7],[52,83,115,-6],[71,83,115,-6],[74,81,112,-7]],.007)
   for(const s of signs){
    ellipsoid(head,rubber,0x332c26,s*36,62,91,40,38,23,.057*s)
    ellipsoid(head,eyes,0x284343,s*36,62,107,31,29,13,.054*s)
    loop(head,steel,brass,t=>[s*36+31*sin(TAU*t),62+29*cos(TAU*t),113],3,24)
    tube(head,eyes,0x79aeae,[[36*s-17,78,114],[36*s-6,84,117],[36*s+10,84,115]],2.4,8,4)
   }
   tube(head,steel,silver,[[-7,72,111],[0,77,113],[7,72,111]],3.61)
   // Clipped ginger beard. Strands are rooted in the jaw profile.
   grid(head,hair,47,14,(u,v)=>{
    const a=u*2-1,y=mix(-132+81*a*a,-78+55*a*a,v)
    const x=a*profile(max(-115,y),1)*.972
    return [x,y,face(x,max(y,-111))+6+5*sin(v*PI),
     dye(hairBase,streak,.12+.49*random()),.61+.34*v]
   })
   for(const s of signs)for(let j=0;j<51;j++){
    const a=j/51,y=-73+45*a*a,x=s*a*profile(y,1)*.892
    const mid=y-23,base=y-57+18*a*a
    const q=s*a*profile(max(mid,-110),1)*.876
    tube(head,hair,dye(hairBase,streak,.18+.54*random()),[
     [x,y,face(x,y)+2],[q,mid,face(q,max(-111,mid))+11],
     [q*.76,base-random()*4,face(q*.76,max(-111,base))+7]],t=>.45+1.61*sin(t*PI),6,4)
   }
   for(const s of signs)for(let i=0;i<17;i++){
    const u=i/17,x=1+u*23,y=-49-u*4
    tube(head,hair,dye(hairBase,streak,.36+random()*.58),
     [[s*x,y,face(s*x,y)+1],[s*(3+x),y-5,face(s*(x+3),y-5)+4],
      [s*(8+x),y-11-u*7,face(s*(x+8),y-11-u*7)+2]],t=>.3+1.6*sin(PI*t),6,4)
   }
  }else{
   if(tuner){
    // Close finger waves and a salt line at each temple.
    for(let j=0;j<5;j++)for(let i=0;i<23;i++){
     const u=(i+.411*(j%2))/23
     const q=scalp(u,.017+j*.201),temple=abs(u-.5)>.158&&j<2
     ellipsoid(head,hair,dye(hairBase,streak,random()**2*(temple?.76:.21)),
      q[0],q[1]+(temple?8:2),q[2],temple?6:10,7,temple?6:10,.18,6,4)
    }
    for(const s of signs){
     for(let j=0;j<19;j++){
      const w=2+j*1.276
      stroke(s,t=>[w+t*5,-49-.13*w-t*7,.88],dye(hairBase,streak,.37*random()),1.08,4)
     }
     for(let j=0;j<31;j++){
      const w=random()*47
      stroke(s,t=>[w*(1-t*.12),-94+.283*w-t*8,.95],dye(hairBase,streak,.838*random()),.995,5)
     }
    }
    // Ear mould, body and transparent acoustic tube sit behind the pinna.
    ellipsoid(head,rubber,0x382422,-81,3,-11,7,18,9,-.16)
    ellipsoid(head,steel,brass,-87,5,-7,2.8,7,4.4)
    tube(head,eyes,0xd5bc93,[[-82,13,-11],[-84,17,2],[-83,14,12],[-75,-3,11]],1.91,14)
    ellipsoid(head,rubber,0xc78c58,-78,-7,15,6,8,7)
   }else{
    // Grey plait over the collar and a faded burgundy uniform cap.
    for(const s of signs)for(let j=0;j<16;j++){
     const u=.5+s*(.134+.023*j),q=scalp(u,.079)
     tube(head,hair,dye(hairBase,streak,random()*.873),[q,scalp(u,.203),scalp(u+s*.047,.492),scalp(u+s*.053,.689)],4.8,12,4)
    }
    for(let j=0;j<12;j++){
     const v=j/11
     ellipsoid(head,hair,dye(hairBase,streak,.29+.39*random()),-44-v*34+6*(j%2),-5-132*v,-78+v*52,20-v*7,16,16,j%2?.57:-.57,9,6)
    }
    form(head,cloth,0x702435,[[41,82,111,-11],[53,93,124,-9],[74,89,123,-9],[99,93,112,-16],[132,51,71,-9],[141,2,3,-9]],.023)
    form(head,cloth,black,[[43,89,121,-7],[62,93,127,-9]])
    form(head,steel,brass,[[57,94,128,-9],[61,95,128,-9]])
    ellipsoid(head,rubber,black,0,47,105,78,6,41,.032)
    ellipsoid(head,steel,brass,0,85,108,11,16,5)
    for(const s of signs)tube(head,steel,brass,[[s*7,76,114],[s*28,88,102]],2.14,4)
   }
  }
  const high=glazier?995:tuner?1007:953
  for(const s of signs){
   const X=s*95
   form(root,cloth,glazier?0x323839:tuner?0x262635:0x142536,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[glazier?188:166,79,82,1,X],[glazier?195:171,53,57,0,X]],.01,22)
   for(const h of [32,glazier?168:142])
    form(root,rubber,glazier?brown:0x9a5126,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  let pendant
  if(glazier){
   // The old band moves on a fine loop above the burnished apron.
   for(const s of signs)tube(chest,steel,brass,[[s*47,496,26],[s*74,456,97],
    [s*46,383,147],[s*34,344,177],[0,286,184]],1.79,18,5)
   pendant=group(chest,name+' / wedding band',0,287,184)
   loop(pendant,steel,0xdeae5c,t=>[11*sin(TAU*t),11*cos(TAU*t)-11,4],3.3,27,6)
   ellipsoid(pendant,eyes,0xfdecc1,-8,-4,7,1.54,2.21,1.06)
   // Oxide stains along the hem, contrast piping and a glass cutter.
   for(const s of signs){
    tube(chest,rubber,edge,[[s*103,314,145],[s*111,382,109],[s*93,461,67],[s*89,477,-51]],16)
    tube(chest,rubber,edge,[[s*111,172,142],[s*163,121,73],[s*154,99,-82]],16)
   }
   function hide(u,v){
    const q=2*u-1
    return [q*(111+64*ramp(1-v,.06,.61)),341-695*(1-v),164-42*q*q+10*sin(v*5.7)+3*cos(q*9)]
   }
   grid(chest,rubber,26,22,(u,v)=>[...hide(u,v),dye(0x623221,0xb17140,.23+.25*random()+.23*v)])
   for(const u of [.032,.968])tube(chest,rubber,0xd29b60,path(18,v=>add(hide(u,v),[0,0,2])),1.73,18,4)
   for(const s of signs)ellipsoid(chest,steel,brass,s*92,319,146,9,9,8)
   grid(chest,rubber,15,7,(u,v)=>[...add(hide(.23+.55*u,.612+v*.248),[0,0,5+4*sin(PI*u)]),0x8a4c28])
   tube(chest,rubber,0xd4a068,[[-74,243,160],[0,246,177],[78,243,161]],2.15,11)
   tube(chest,steel,silver,[[48,241,163],[37,305,161]],3.62)
   ellipsoid(chest,rubber,brown,39,289,160,11,23,11,.166)
  }else if(tuner){
   // Tailored herringbone jacket, satin shawl lapel and garnet tie.
   ellipsoid(chest,cloth,cream,0,406,64,96,88,82)
   for(const s of signs){
    tube(chest,cloth,0x151728,[[s*11,136,141],[s*68,308,157],[s*97,379,124],[s*65,477,69]],23.23)
    tube(chest,cloth,0x493c48,[[s*34,181,151],[s*93,326,156],[s*114,377,133],[s*72,456,94]],3.21)
   }
   tube(chest,cloth,plum,[[0,253,166],[0,329,168],[0,407,152],[0,452,126]],15)
   ellipsoid(chest,cloth,plum,0,438,137,18,21,12)
   for(let j=0;j<3;j++)ellipsoid(chest,steel,brass,0,-45+84*j,143,9,9,5)
   tube(chest,steel,brass,[[-15,352,176],[23,352,176]],2.94)
   tube(chest,cloth,cream,[[92,327,142],[112,355,137],[135,328,111]],8.2)
  }else{
   ellipsoid(chest,cloth,0x173047,0,402,68,91,82,82)
   tube(chest,cloth,edge,[[0,-158,146],[0,139,141],[0,298,167]],6)
   for(const s of signs){
    tube(chest,cloth,edge,[[0,288,167],[s*73,388,143],[s*85,414,116],[s*55,491,12]],12)
    tube(chest,cloth,0xdca357,[[s*13,235,160],[s*37,336,167],[s*66,421,137],[s*66,482,52]],5.9)
   }
   for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+77*j,j<4?147:143,7,7,5)
  }
  let badge
  if(keeper){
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
   if(keeper){
    tube(arm,cloth,edge,[[s*39,31,8],[s*78,-31,2],[s*86,-112,18],[s*92,-227,22]],4.27)
    form(arm,cloth,0xe5c379,[[-183,74,71,1,s*23],[-169,72,71,2,s*24]])
   }
   if(keeper)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=glazier?1.484:tuner?3.178:.613
  function pose(t,p){
   const listening=p.site===site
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
   chest.rotation.set(.042+.012*breath,(-.105)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.073*sway+(-1)*(listening?(tuner?.112:.286):.547)
   if(badge)badge.rotation.z=.03*sway
   if(pendant)pendant.rotation.z=.097*sway+.113*gesture
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(glazier?.53:tuner?.31:.6):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const arthur=character(1,shed,638.65,-10.876)
 const leon=character(3,bus,-4.65,6.23)
 const grace=character(6,exchange,766.65,-10.876)
 leon.root.rotation.y=PI
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){grace.pose(t,p);arthur.pose(t,p);leon.pose(t,p)},
  dispose(){
   leon.root.removeFromParent()
   grace.root.removeFromParent()
   arthur.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
