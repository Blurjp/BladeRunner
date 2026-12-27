// The First Bed. Public walk between kiln and washhouse, with one
// industrial lift at each end of a continuous glazed footbridge.
import * as T from 'three'
export const origin93=[232,.155,10.34]
const pitch=4.4,stationX=[548,554,573,614,595,584,614,554]
const world=(x,y,z)=>[origin93[0]+x,origin93[1]+y,origin93[2]+z]
const shot=(eye,target,width,height)=>({eye:world(...eye),target:world(...target),width,height})
export function views93(i){
 if(!Number.isInteger(i)||i<0||i>7)return null
 if(i===0)return shot([548.081,1.53,-.149],[548,1.28,-1.685],1.148,1.224)
 if(i===5)return shot([584.071,5.92,-6.671],[584,5.81,-8.43],1.845,1.179)
 const x=stationX[i],y=i>5?pitch:0
 const w=[0,1.259,1.554,1.328,1.444,0,2.244,1.561][i]
 return shot([x+.12,y+(i>5?1.773:1.546),-12.235],[x,1.18+y,-13.79],w,1.201)
}
export function portraits93(i){
 if(i!==1&&i!==3)return null
 const x=stationX[i]
 return shot([x+.136,1.635,-12.104],[x+.343,1.383,-13.763],1.724,1.322)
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

export function glassworks93(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Bellwether and Keel';root.position.set(...origin93)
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
 let parent=root,seed=361255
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
 seed=361255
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
 const street=group('Glassmakers Parade'),floors=[group('Work floors'),group('Upper galleries',0,pitch)]
 const bridge=group('Glazed crossing',584,pitch,-7)
 const furnace=shine('Furnace'),beacon=shine('Promise lamp'),lamp=shine('Warehouse lights')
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

 // Pier seam is flush with the last Anchor House paving stone.
 parent=street
 box(slate,584,-.133,0,78,.266,2.46,stone)
 const salt=surface('Black salt-glazed paving',.27,.23)
 salt.map=texture(128,(u,v)=>{
  const joint=Math.min(u,1-u,v,1-v)
  return [joint<.009?126:joint<.024?178:208+rand()*46,255]
 })
 for(let j=0;j<78;j++){
  const x=545.5+j
  box(j%3?slate:iron,x,.001,0,.997,.002,2.451,salt)
  for(const s of B){
   box(s>0?brass:steel,x,.003,s*1.119,.978,.006,.118,metal)
   for(const h of [-.251,.251])box(ink,x+h,.007,s*1.119,.359,.004,.058,tar)
  }
  if(j%2===0)wetRun(j%4?cold:warm,x,.011,.073,.711,2.169)
  if(j%3===0){
   for(const s of B){
    box(iron,x,-1.287,s*.91,.266,2.142,.313,metal)
    line(steel,.163,x-.172,-.413,s*.927,x-.841,-1.092,s*.927,metal,true)
   }
  }
 }
 function rail(a,b,z){
  const n=Math.ceil((b-a)/2.44)
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.544,z,.081,1.112,.122,metal)
   box(brass,x,.24,z,.107,.282,.127,metal)
   box(j%2?steel:warm,x,1.13,z,.128,.083,.148,j%2?metal:lamp)
  }
  for(const y of [.144,.43,.692,1.049])box(y>1?brass:glaze,(a+b)*.5,y,z,b-a,.042,.051,metal)
 }
 rail(545.063,622.928,1.319)
 for(const [a,b] of [[545.054,547.39],[548.649,550.954],[576.034,591.969],[617.043,622.94]])rail(a,b,-1.341)
 for(const y of [.19,.512,.746,1.031])box(brass,622.971,y,0,.049,.053,2.484,metal)
 for(const x of [546,565,579,588,603,621]){
  rod(glaze,x,2.421,1.493,.158,4.984,metal)
  line(glaze,.087,x,4.798,1.49,x,5.102,-.331)
  line(glaze,.064,x,4.219,1.49,x,5.021,.03)
  lampshade(x,4.831,-.164,x%3?warm:cold)
  for(let j=0;j<7;j++)box(j%2?ink:gilt,x,.351+j*.091,1.493,.186,.091,.202,enamel)
 }
 const signLights=shine('Blown tube lettering')
 for(const [x,label,c] of [[558,'BELLWETHER GLASS',warm],[610,'KEEL WASHHOUSE',jade]]){
  const w=label.length*.492+.689
  box(x===558?port:deep,x,3.463,-.942,w,1.162,.838,enamel)
  type(label,c,x,3.531,-.497,.606,signLights)
  for(const h of [3.023,3.954])box(brass,x,h,-.489,w-.129,.037,.056,metal)
  box(c,x,2.837,-.934,w-.184,.061,.794,signLights)
  halo(c,x,3.432,-.421,w+1.251,1.859)
  for(let n=0;n<25;n++){
   const u=x+(n/24-.5)*w
   wetRun(c,u,.014,rand()*.44-.153,.192+rand()*.136,.472+rand()*1.748)
  }
 }

 // Layered sodium silhouettes. The narrow cut remains open below the
 // skybridge. A barge and reflected navigation lights cross that gap.
 const yards=group('Keel Road')
 parent=yards
 box(0x102d36,584,seaLevel-.154,14.29,78,.278,25.58,enamel)
 box(0x182b33,584,seaLevel-.154,-13.877,78,.278,30.754,enamel)
 const glints=group('Sea glitter',584,seaLevel,0,yards)
 parent=glints
 for(let j=0;j<229;j++){
  const north=j%2===0
  wetRun([warm,cold,0x91b6d7,0xdea478][j%4],north?rand()*77-38:rand()*15-7.5,rand()*.011,
   north?1.9+rand()*13:-1.91-rand()*21,.471+rand()*2.467,.082+rand()*.31)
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
 parent=yards
 for(const s of B)for(let j=0;j<9;j++){
  const x=549.53+8.484*j,h=18.963+rand()*46.041,z=s>0?17.842+rand()*4.042:-30.893-rand()*11.94
  const c=[0xbcbfbe,0xc29e78,0x8dbfcb,0xdeb792][j%4]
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
 const barge=group('Glass carrier',584,seaLevel,-18.856,yards)
 parent=barge
 box(iron,0,.397,0,7.37,1.226,2.463,metal)
 box(brick,0,.874,0,7.432,.244,2.498,enamel)
 box(brass,0,1.014,0,7.456,.046,2.531,metal)
 box(cream,-2.388,1.76,0,1.979,1.523,2.077,enamel)
 box(glaze,-2.388,2.036,1.041,1.731,.681,.046,metal)
 for(let j=0;j<3;j++)box(warm,-2.388+.552*(j-1),2.073,1.082,.458,.576,.051,lamp)
 box(oak,-2.388,2.581,0,2.124,.162,2.289,wood)
 rod(steel,-2.315,3.139,0,.082,1.19)
 rod(flame,-2.315,3.768,0,.136,.163,light)
 for(let i=0;i<6;i++){
  const x=-.797+i*.706
  box(glaze,x,1.072,0,.659,.079,2.164,metal)
  for(const s of B)box(cold,x+s*.141,1.829,0,.081,1.437,2.024,glass,0,0,s*.15)
 }
 for(const x of [-3.133,-1.817,1.784,3.164])loop(ink,x,.44,1.284,.457,tar)

 // All machinery, bunks, desks and lockers occupy the rear service
 // strip. A continuous floor extends right up to each lift threshold.
 const tile=surface('Vitrolite',.231,.157)
 tile.map=texture(128,(x,y)=>{
  const u=x*4%1,v=y*6%1
  const edge=Math.min(u,1-u,v,1-v)
  return [edge<.027?88:edge<.056?178:221+32*rand(),255]
 })
 const refractory=surface('Firebrick',.884)
 refractory.map=texture(128,(x,y)=>{
  const n=Math.floor(y*12)
  const u=(x*5+n*.5)%1,v=y*12-n
  const edge=Math.min(u,1-u,v,1-v)
  return [edge<.047?91:197+28*sin(n+Math.floor(x*5)*23)+27*rand(),255]
 })
 const hoist=shine('Crane bay')
 function room(lv,k){
  parent=floors[lv]
  const x=563.5+k*41,door=558+k*52,lift=568+k*32
  const tone=k?teal:port,trim=k?mint:rust,glow=k?cold:warm
  const wall=k?tile:refractory,base=k?0x568187:0x874c35
  box(lv?oak:k?0x37545c:0x493735,x,-.104,-7.73,25,.208,13,lv?wood:salt)
  box(iron,x,4.125,-7.73,25,.104,13,metal)
  if(!lv)box(iron,x,-1.284,-7.716,24.91,2.181,13,metal)
  for(const s of B){
   const a=lift+s*1.485,b=x+s*12.5,w=Math.abs(b-a)
   box(base,(a+b)/2,2.046,-14.178,w,4.099,.091,wall)
   box(steel,(a+b)/2,3.673,-14.016,w,.315,.301,metal)
   box(glow,(a+b)/2,3.504,-13.912,w,.054,.189,lamp)
   const u=x+s*12.423
   const joined=lv&&s===(k?-1:1)
   for(const [l,h] of joined?[[-14.225,-8.359],[-5.641,-1.23]]:[[-14.225,-1.23]]){
    const z=(l+h)*.5,d=h-l
    box(base,u,2.055,z,.153,4.111,d,wall)
    box(iron,u,1.037,z,.253,.172,d,metal)
    box(brass,u,1.07,z,.267,.029,d,metal)
    for(let j=0,n=Math.ceil(d/1.94);j<n;j++){
     const v=l+(j+.5)*d/n
     box(iron,u,2.147,v,.194,1.83,1.317,metal)
     box(deep,u,2.147,v,.219,1.632,1.089,enamel)
     box(glow,u,2.136,v,.243,1.532,1.011,wash)
     for(const y of [1.634,2.162,2.682])box(brass,u,y,v,.256,.038,1.183,metal)
    }
   }
   if(joined)box(glaze,u,3.645,-7,.191,.893,2.719,metal)
  }
  for(const [a,b] of lv?[[x-12.5,x+12.5]]:[[x-12.5,door-1.044],[door+1.044,x+12.5]]){
   const m=(a+b)*.5,d=b-a
   box(tone,m,.526,-1.39,d,1.052,.207,wall)
   box(trim,m,3.628,-1.394,d,.911,.198,metal)
   box(glow,m,2.139,-1.408,d,2.121,.029,glass)
   for(const y of [1.05,2.748,3.179])box(iron,m,y,-1.392,d,.085,.299,metal)
   for(let j=0,n=Math.ceil(d/1.463);j<n;j++){
    const u=a+d*(j+.5)/n
    box(tone,u,2.126,-1.443,.112,2.144,.216,metal)
    box(brass,u,2.122,-1.319,.041,2.238,.048,metal)
    if(lv&&k&&j%2===0){
     for(let r=0;r<5;r++)box(r%2?indigo:blue,u+(r-2)*.092,2.042,-1.664,.108,2.202,.183,cotton)
    }
   }
  }
  if(!lv){
   for(const s of B)box(brass,door+s*1.043,1.476,-1.417,.094,2.918,.259,metal)
   box(iron,door,3.402,-1.388,2.179,1.415,.199,metal)
  }
  for(let n=0;n<25;n++)box(lv?walnut:iron,x-12+n,.002,-7.736,.019,.004,12.969,metal)
  for(let n=0;n<12;n++)box(iron,x,.001,-1.97-n,24.821,.002,.017,metal)
  for(const z of [-2.314,-5.547,-8.436,-12.873])box(brass,x,.003,z,24.828,.006,.039,metal)
  for(const s of B)box(gold,lift+s*.895,.004,-10.684,.059,.008,6.738,metal)
  // High gabled trusses. Narrow pools of reflected light mark each
  // aisle, including the route between bridge and lift on both sides.
  for(let j=0;j<7;j++){
   const u=x+(j-3)*3.475
   box(trim,u,3.798,-7.697,.198,.339,12.759,metal)
   for(const z of [-3.756,-7.043,-10.376,-12.841]){
    for(const s of B)line(iron,.062,u,3.731,z,u+s*1.735,3.164,z,metal,true)
    if((j+Math.round(z))%2===0){
     box(iron,u,3.463,z,.409,.311,1.612,metal)
     box(glow,u,3.296,z,.35,.084,1.446,lamp)
     reflect(glow,u,z,.979,3.02)
    }
   }
  }
  for(const z of [-3.754,-7.043,-10.376,-12.841]){
   box(steel,x,3.177,z,24.843,.095,.099,metal)
   for(const s of B)line(s<0?brass:iron,.071,x-12.405,3.354,z+s*.272,x+12.405,3.354,z+s*.272)
  }
  for(const q of [k?595:554,k?614:573,lift]){
   const label=q===lift?'LIFT':lv?k?(q===614?'BEDS':'LINEN'):(q===554?'BOOKS':'TOKENS'):k?(q===595?'RINSE':'REPAIRS'):(q===554?'CUTTING':'KILN')
   const w=label.length*.207+.313
   for(const s of B)line(brass,.022,q+s*w*.407,3.653,-12.845,q+s*w*.407,2.937,-12.845)
   box(tone,q,2.911,-12.845,w,.424,.11,enamel)
   type(label,cream,q,2.916,-12.778,.221,light)
   box(glow,q,2.681,-12.837,w,.032,.104,light)
  }
 }
 for(let l=0;l<2;l++)for(let j=0;j<2;j++)room(l,j)
 function storage(lv,k,x,n){
  parent=floors[lv]
  for(let j=0;j<n;j++){
   const q=x+1.466*j
   box(k?deep:walnut,q,1.228,-13.801,1.43,2.456,.549,lv?wood:metal)
   for(let m=0;m<4;m++){
    const y=.411+m*.536
    box(iron,q,y,-13.511,1.327,.494,.065,metal)
    box(brass,q,y-.232,-13.357,1.403,.043,.367,metal)
    if(!lv&&!k){
     // Hand-blown sample bottles on racks of annealing shelves.
     for(let i=0;i<4;i++){
      const u=q+(i-1.5)*.309,c=[blue,glaze,green,ochre][(i+m+j)%4]
      const h=.144+rand()*.142
      box(c,u,y-.197+h*.5,-13.343,.204,h,.195,enamel)
      box(steel,u,y-.167+h,-13.343,.074,.072,.081,metal)
      box(cold,u-.076,y-.203+h*.5,-13.241,.014,h*.81,.009,wash)
     }
    }else if(lv&&k){
     for(let r=0;r<3;r++){
      box([linen,bone,mint][r],q,y-.136+.136*r,-13.349,1.218,.127,.324,cotton)
      box(blue,q+.371,y-.136+.136*r,-13.182,.096,.124,.012,cotton)
     }
    }else{
     for(const s of B){
      const u=q+s*.334
      box(k?teal:honey,u,y,-13.36,.622,.414,.278,lv?wood:metal)
      box(bone,u,y+.041,-13.214,.26,.123,.021,cotton)
      box(iron,u,y-.084,-13.184,.134,.043,.066,metal)
     }
    }
   }
  }
 }
 storage(0,0,556.622,7)
 storage(0,1,603.267,6)
 storage(1,0,556.719,7)
 storage(1,0,571.228,3)
 storage(1,1,593.123,4)
 parent=street
 for(const x of [563.5,604.5]){
  box(glaze,x,8.699,-7.744,25.37,.357,13.621,metal)
  for(const s of B){
   box(steel,x+s*10.624,9.391,-5.444,2.716,1.212,3.625,metal)
   rod(glaze,x+s*10.624,10.145,-5.444,1.737,.412,metal)
  }
  for(let j=0;j<3;j++){
   const u=x+(j-1)*4.133,h=9.476+j*1.403
   taper(x<580?brick:glaze,u,8.777+h*.5,-11.957,2.024,h,refractory)
   for(let r=0;r<3;r++)rod(r===1?cream:iron,u,8.776+h-r*.644,-11.957,1.543,.203,enamel)
   rod(flame,u,8.932+h,-11.957,.161,.178,lamp)
  }
  box(iron,x,4.306,-1.266,25.317,.277,.327,metal)
  for(const s of B)box(x>580?cold:warm,x+s*12.441,4.366,-1.295,.045,8.151,.087,lamp)
 }

 // The span is open only upstairs. The outer truss carries the glass,
 // with the handrail and all viewer hardware beyond the walking line.
 parent=bridge
 box(iron,0,-.232,0,16,.429,3.185,metal)
 box(glaze,0,-.039,0,16,.078,2.982,enamel)
 box(iron,0,3.267,0,16.119,.199,3.173,metal)
 for(const s of B){
  const z=s*1.478
  box(steel,0,.28,z,16,.552,.133,metal)
  box(brass,0,.579,z,16,.076,.166,metal)
  box(iron,0,2.968,z,16,.427,.166,metal)
  box(s>0?warm:cold,0,2.698,z,16,.081,.137,lamp)
  for(let j=0;j<8;j++){
   const x=(j-3.5)*2
   if(s>0||Math.abs(x)>1.05){
    box(cold,x,1.671,z,1.981,2.214,.033,glass)
    line(teal,.091,x-.929,.585,z+.035*s,x+.929,2.731,z+.035*s,metal,true)
   }else{
    box(cold,x+Math.sign(x)*.465,1.671,z,1.048,2.214,.033,glass)
   }
   if(s>0||j!==4){
    box(steel,x-.986,1.584,z,.091,3.142,.169,metal)
    box(s>0?brass:steel,x-.986,1.623,z-.091*s,.031,2.967,.047,metal)
   }
   box(s>0?ochre:cold,x,2.372,z-.102*s,1.956,.021,.023,wash)
  }
  for(const x of [-7.923,7.923]){
   box(teal,x,1.577,z,.206,3.211,.216,metal)
   box(brass,x,1.588,z-.131*s,.109,3.064,.037,metal)
  }
  for(const x of [-6.119,6.119]){
   line(iron,.389,x,-6.677,z,x,-.223,z,metal,true)
   line(glaze,.19,x,-2.839,z,x-Math.sign(x)*1.527,-.338,z,metal,true)
   box(ochre,x,-1.627,z,.411,.177,.462,metal)
  }
  box(brass,0,.004,s*1.077,15.98,.008,.043,metal)
 }
 for(let j=0;j<32;j++){
  const x=(j-15.5)*.5
  box(slate,x,.002,0,.468,.004,2.071,stone)
  if(j%4===0){
   box(cold,x,3.104,0,.098,.063,2.821,lamp)
   reflect(j%8?cold:warm,x,.013,.743,2.144)
  }
 }
 const viewer=target('Bridge viewing frame',5,bridge,0,1.41,-1.43,0)
 parent=viewer
 box(cold,0,.195,-.028,1.956,2.138,.032,glass)
 for(const s of B){
  box(teal,s*.892,.174,0,.123,2.123,.131,metal)
  box(iron,0,.655*s,.027,1.733,.122,.106,metal)
  box(brass,s*.854,.226,.091,.031,2.17,.031,metal)
  line(brass,.029,s*.802,.604,.064,s*.578,.372,.032)
  line(brass,.029,s*.802,-.599,.064,s*.562,-.361,.032)
  for(let i=-2;i<=2;i++)stud(s*.896,i*.25,.069,.041)
 }
 loop(iron,0,0,.031,1.104)
 loop(brass,0,0,.087,1.087)
 for(let j=0;j<42;j++){
  const a=tau*j/42
  box(j%14?cream:gold,.546*sin(a),.546*cos(a),.123,.007,j%14?.016:.059,.009,metal,0,0,-a)
 }
 line(gilt,.027,-.054,.639,.12,0,.495,.142,matte)
 line(gilt,.027,.054,.639,.12,0,.495,.142,matte)
 box(gilt,0,.598,.121,.023,.163,.014,matte)
 const prism=group('Glass rotor',0,0,.057,viewer)
 prism.userData.site=5
 const shard=surface('Cut glass',.076,.342)
 Object.assign(shard,{transparent:true,opacity:.339,depthWrite:false,side:T.DoubleSide})
 shard.forceSinglePass=true;shard.vertexColors=true
 const edge=(a,r,z)=>[r*sin(a),r*cos(a),z]
 const mote=own(new T.SphereGeometry(.5,7,5))
 parent=prism
 for(let j=0;j<3;j++){
  const a=j*tau/3,b=(j+1)*tau/3
  const tri=[0,0,.033,...edge(a,.485,0),...edge(b,.485,0)]
  const c=[0x73bdba,0xdaa965,0x5a8ed1][j]
  const rgb=new T.Color(c).toArray()
  surfaceMesh('Facet '+j,prism,shard,tri,[0,2,1],[.83,.87,.91,...rgb,...rgb])
  line(brass,.018,...edge(a,.479,.023),...edge(b,.479,.023))
  line(cold,.006,...edge(a,.426,.031),0,0,.025,light)
  const tab=orient('Notch '+j,prism,...edge(a,.348,.063),0)
  tab.rotation.z=-a
  parent=tab
  disc(ink,0,0,0,.156,.033)
  type('I'.repeat(j+1),cream,0,0,.022,.059,light)
  parent=prism
 }
 // Two halves of a scribed line. The outer fragment stays put while the
 // inner fragment rotates with the panes. A catch glints at each stop.
 function scratch(x,y,d,a,c){
  for(let j=0;j<6;j++){
   const q=j/6,u=(j+1)/6
   line(c,.007,x+d*q*cos(a),y+d*q*sin(a)+.007*sin(13*q),.074,
    x+d*u*cos(a),y+d*u*sin(a)+.007*sin(13*u),.074,light)
  }
 }
 scratch(-.217,-.196,.343,.415,cream)
 parent=viewer
 scratch(-.509,-.326,.314,.415,cream)
 marker(gold,0,0,.121,.087,matte)
 for(let j=0;j<35;j++){
  const a=rand()*tau,r=.63+rand()*.166
  add(mote,glass,cold,r*sin(a),r*cos(a),.015,.012,.018+rand()*.028,.008)
 }


 // Steel screens on both landings and a travelling inner gate are
 // independent. Three slim panels on each side nest within the jamb.
 const lifts=[568,600].map((centre,i)=>{
  const cabin=group(i?'Keel lift':'Bellwether lift',centre,0,-15.72)
  const panels=[],indicators=[]
  function gate(base,key,x,z,level){
   for(const s of B)for(let k=0;k<3;k++){
    const leaf=group(key+' leaf '+s+' / '+k,x,1.319,z-k*.035,base)
    panels.push({s,k,x,level,leaf})
    parent=leaf
    box(k===0?0x3b5157:k===1?glaze:0x486564,0,0,0,.334,2.607,.032,metal)
    box(brass,-.151*s,0,.019,.014,2.563,.005,metal)
    for(const y of [-1.067,.955])box(gold,0,y,.019,.314,.019,.006,metal)
    box(ochre,0,-.243,-.019,.309,.052,.006,metal)
    line(brass,.023,-s*.154,.175+k*.232,.02,s*.154,.407+k*.232,.02,metal,true)
   }
  }
  for(const s of B){
   parent=root
   box(deep,centre+1.447*s,4.313,-15.721,.105,9.125,2.998,metal)
   box(steel,centre+1.339*s,4.226,-15.506,.099,9.108,.094,metal)
  }
  box(iron,centre,4.345,-17.175,3,9.234,.09,metal)
  box(ink,centre,-.453,-15.741,3,.281,2.958,metal)
  box(iron,centre,8.813,-15.709,3,.231,3.031,metal)
  for(const [level,p] of floors.entries()){
   parent=p
   for(const s of B){
    const x=centre+1.246*s
    box(indigo,x,1.362,-14.117,.489,2.724,.287,metal)
    box(steel,x,1.335,-13.929,.411,2.651,.117,metal)
    for(const d of [-.144,.144])box(brass,x+d,1.324,-13.863,.03,2.635,.019,matte)
    box(gold,x,2.434,-13.854,.188,.042,.044,matte)
   }
   box(steel,centre,-.014,-14.271,2.016,.028,.121,metal)
   box(brass,centre,.003,-14.146,1.986,.006,.051,matte)
   box(deep,centre,3.387,-14.136,2.956,1.49,.135,enamel)
   box(ink,centre,2.897,-14.024,2.72,.431,.166,metal)
   type(level?'1 / LIFT':'G / LIFT',cream,centre,2.911,-13.904,.199,light)
   slats(brass,centre,3.321,-14.055,1.545,5,.062)
   box(ink,centre-1.246,1.193,-13.839,.245,.49,.097,metal)
   marker(gold,centre-1.246,1.226,-13.781,.127,light)
   for(let i=0;i<2;i++){
    const dot=shine('Landing '+level+' / car '+i)
    indicators.push({dot,i})
    box(i?warm:cold,centre+1.182,1.121+i*.211,-13.830,.071,.122,.036,dot)
   }
   gate(p,cabin.name+' landing '+level,centre,-14.079,level)
  }
  parent=cabin
  box(iron,0,-.116,-.02,2.551,.209,2.844,metal)
  box(steel,0,-.009,-.02,2.546,.018,2.836,enamel)
  box(brass,0,.002,1.309,2.297,.004,.047,matte)
  box(iron,0,2.801,-.053,2.562,.178,2.77,metal)
  box(warm,0,2.687,-.042,1.825,.054,1.663,light)
  box(lagoon,0,1.361,-1.319,2.554,2.722,.102,enamel)
  box(walnut,0,1.339,-1.246,2.289,2.374,.042,wood)
  type(i?'K':'B',gold,0,1.627,-1.211,.471,matte)
  for(const y of [.272,.563,.926,2.401])box(brass,0,y,-1.218,2.312,.049,.017,matte)
  for(const s of B){
   const x=1.223*s
   box(steel,x,1.351,0,.097,2.702,2.573,metal)
   box(honey,x-s*.041,1.342,-.058,.028,2.547,2.241,wood)
   box(brass,x-s*.043,.883,-.078,.054,.061,2.315,matte)
   box(cold,x-s*.043,1.367,-1.174,.059,2.551,.051,light)
   box(steel,s*1.134,1.349,1.216,.267,2.689,.135,metal)
  }
  for(let i=0;i<2;i++){
   const dot=shine('Car selector '+i)
   indicators.push({dot,i})
   marker(i?warm:cold,1.03,1.117+i*.261,-1.16,.147,dot)
  }
  gate(cabin,cabin.name+' door',0,1.371,-1)
 
  return {cabin,panels,indicators}
 })
 function travel({cabin,panels,indicators},height,open){
  const level=Math.round(height/pitch)
  const docked=Math.abs(height-pitch*level)<.008
  cabin.position.y=height
  for(const {s,k,x,leaf,level:id} of panels){
   const d=docked&&(id===-1||id===level)?open:0
   leaf.position.x=x+s*((k+.5)*(1-d)/3+1.173*d)
  }
  for(const {dot,i} of indicators)dot.color.setScalar(i===level?1.762:.107)
 }

 function station(i,name){
  return target(name,i,i===0?street:floors[i>5?1:0],stationX[i],i===0?1.28:1.18,i===0?-1.685:-13.79,0)
 }
 function plinth(c,w,staff=false,h=-.201){
  const x=staff?-.156:0
  box(c,x,(-1.18+h)*.5,.084,w,1.18+h,.692,wood)
  box(brass,x,h-.105,.083,w+.017,.047,.727,metal)
  box(steel,x,h-.042,.083,w+.067,.083,.789,metal)
  if(staff){
   box(c,.71,-.704,.534,.902,.951,.157,wood)
   box(brass,.71,-.206,.534,.931,.049,.179,metal)
  }
  shadow(x,-1.166,.231,w+.214,1.061)
 }
 function dial(c,x,y,z,d,hands=true){
  disc(iron,x,y,z,d,d*.167)
  disc(c,x,y,z+d*.096,d*.89,d*.039,light)
  loop(brass,x,y,z+d*.111,d*.944)
  for(let j=0;j<24;j++){
   const a=j*PI/12
   box(j%6?ink:port,x+.354*d*sin(a),y+.354*d*cos(a),z+.119*d,.014*d,d*(j%2?.043:.087),.009*d,metal,0,0,-a)
  }
  if(hands){
   const p=z+.134*d
   line(ink,.022*d,x,y,p,x+.194*d,y+.097*d,p,metal,true)
   line(ink,.012*d,x,y,p+.003,x-.03*d,y+.321*d,p+.003,metal,true)
   disc(brass,x,y,p+.007,.066*d,.017*d)
  }
 }
 const clock=station(0,'Shift clock')
 parent=clock
 box(iron,0,-.927,-.018,.304,.721,.202,metal)
 corner(green,0,-.034,0,.737,1.174,.309,.058)
 corner(iron,0,-.013,.161,.651,1.018,.058,.048,metal)
 dial(cream,0,.157,.197,.523)
 const seconds=group('Clock sweep',0,.157,.284,clock)
 parent=seconds
 box(red,0,.066,0,.007,.246,.009,enamel)
 parent=clock
 type('PUNCH',bone,0,-.189,.199,.086,light)
 box(brass,0,-.349,.231,.573,.113,.098,metal)
 box(ink,0,-.359,.284,.466,.039,.009,tar)
 box(bone,0,-.414,.299,.296,.119,.012,cotton,-.211)
 for(let j=0;j<6;j++)disc(j===4?brick:ink,(j-2.5)*.042,-.412,.313,.019,.016)
 for(const s of B)for(const y of [-.517,.443])stud(s*.321,y,.159,.041)
 // The glazier's bench. A chipped pane in a pin vise, whetstone,
 // steel wheel and three little test runs made with the same cutter.
 const vise=station(1,'Glazier tools')
 parent=vise
 plinth(walnut,.916,true)
 box(indigo,-.097,.061,-.154,.689,.496,.061,cotton)
 box(oak,-.076,-.137,.074,.652,.122,.311,wood)
 box(cold,-.062,.09,.087,.494,.338,.029,glass)
 for(const s of B){
  box(silver,-.062+.243*s,.083,.104,.007,.331,.018,metal)
  box(brass,-.062+.213*s,-.049,.089,.048,.108,.108,metal)
 }
 for(let j=0;j<3;j++)line(j?gold:cold,.006,.059-j*.126,-.06,.109,.153-j*.127,.251,.109,light)
 box(brass,-.068,.256,.102,.481,.007,.016,metal)
 rod(glaze,-.373,-.114,.31,.122,.161)
 for(let j=0;j<3;j++){
  line(silver,.012,-.36-j*.014,-.114,.311,-.334-j*.049,.127,.278)
  line(red,.019,-.346-j*.039,.056,.289,-.334-j*.049,.154,.277,wood)
 }
 box(plaster,-.094,-.163,.333,.249,.076,.128,stone)
 line(oak,.036,.109,-.164,.229,.234,.056,.138,wood)
 loop(brass,.24,.07,.139,.047)
 // A refractory tunnel frames the three apertures, with a separate
 // rotating lens, measured iris steps and shallow wheel below.
 const gauge=station(2,'Inspection bench')
 parent=gauge
 plinth(honey,1.866,false,-.318)
 box(ink,0,.531,-.291,2.892,2.072,.093,refractory)
 for(const s of B){
  for(let j=0;j<7;j++)box(brick,s*1.232,.014+j*.223,-.117,.461,.202,.177,refractory)
  rod(steel,s*.816,.621,-.044,.087,1.978)
  box(iron,s*.641,.227,.031,.104,1.113,.101,metal)
 }
 box(flame,0,.727,-.174,1.823,1.168,.081,furnace)
 for(let j=0;j<17;j++){
  const a=(j-8)*PI/18
  box(honey,1.05*sin(a),.441+1.051*cos(a),-.046,.184,.237,.261,refractory,0,0,-a)
 }
 for(let j=0;j<26;j++){
  const x=(j-12.5)*.068
  box(j%2?warm:gold,x,.49,-.122,.077,.486+.396*cos(x*2.83)+.28*rand(),.057,furnace)
 }
 for(let k=0;k<6;k++)box(iron,0,.766+.102*k,.053,1.584,.023,.097,metal)
 halo(flame,0,.774,.144,2.768,1.648)
 corner(deep,0,.04,.106,1.333,.698,.161,.077,metal)
 for(const s of B)for(const y of [-.266,.341])stud(s*.59,y,.19,.033)
 const apertures=['CLOCK','SEAM','THUMB'].map((word,j)=>{
  const m=shine('Lens '+word),g=group(word,.386*(j-1),0,.209,gauge)
  g.userData.index=j
  parent=g
  disc(ink,0,.106,0,.344,.056)
  disc(cream,0,.106,.036,.285,.022,m)
  loop(brass,0,.106,.043,.311)
  if(!j){
   for(let k=0;k<12;k++){
    const a=k*PI/6
    box(ink,.103*sin(a),.106+.103*cos(a),.054,.009,.023,.011,metal,0,0,-a)
   }
   line(ink,.009,0,.106,.054,.053,.139,.054,metal,true)
   line(ink,.009,0,.106,.054,-.014,.19,.054,metal,true)
  }else if(j===1){
   for(let k=0;k<10;k++)line(iron,.006,-.043+.008*k,.007+.019*k,.053,-.019+.008*k,.037+.019*k,.053)
   line(ink,.009,-.059,-.013,.053,.041,.22,.053)
  }else{
   for(let k=0;k<6;k++){
    const r=.108-k*.015
    for(let n=0;n<13;n++){
     const a=(n-6.5)*.334,b=a+.334
     line(iron,.005,r*sin(a),.097+r*1.142*cos(a),.053,r*sin(b),.097+r*1.142*cos(b),.053,metal,true)
    }
   }
  }
  box(ink,0,-.139,.025,.312,.096,.024,metal)
  type(word,gilt,0,-.139,.043,.064,m)
  box(j===2?cold:warm,0,-.209,.034,.197,.017,.021,m)
  return {m,g}
 })
 const iris=group('Inspection lens',0,.106,.321,gauge)
 parent=iris
 loop(gold,0,0,0,.367)
 disc(cold,0,0,0,.304,.018,glass)
 line(brass,.026,-.11,-.143,0,-.152,-.286,.061)
 disc(walnut,-.159,-.298,.061,.067,.063,wood)
 // The cleaner's green bird is stitched in layers over undyed cotton.
 function bird(x,y,z,d=1){
  const line2=(c,w,a,b,u,v)=>line(c,w*d,x+a*d,y+b*d,z,x+u*d,y+v*d,z,cotton,true)
  for(let j=-9;j<=9;j++){
   const q=j/9,w=.071*Math.sqrt(1-q*q)
   line2(j<-3?reed:0x32805e,.0084,.0062*j,.021*j/9-w*.69,.0062*j+.017,.021*j/9+w*.69)
  }
  for(const s of B)line2(reed,.016,-.043,-.011,-.104,-.025+s*.009)
  for(let j=0;j<6;j++)line2(j%2?deep:0x1b6052,.008,-.068,.01+j*.004,.016,.011-j*.006)
  line2(ochre,.009,.072,.024,.106,.019)
  disc(ink,x+.052*d,y+.033*d,z+.009*d,.013*d,.007*d)
  line2(honey,.005,-.012,-.041,-.016,-.068)
  line2(honey,.005,.011,-.036,.014,-.068)
  line2(honey,.007,-.032,-.068,.044,-.068)
 }
 const sewing=station(3,'Green bird')
 parent=sewing
 plinth(deep,.929,true)
 corner(bone,-.066,.031,-.062,.631,.392,.261,.081,cotton)
 disc(pearl,-.083,.019,.125,.377,.074,cotton)
 loop(honey,-.083,.019,.174,.364,wood)
 box(brass,-.083,.198,.178,.069,.033,.058,metal)
 bird(-.082,.032,.169,1.372)
 rod(cream,.192,-.098,.272,.095,.187)
 rod(green,.192,-.098,.272,.118,.136,cotton)
 line(silver,.005,.187,-.049,.27,.143,.119,.199)
 path(green,.004,[[.169,.111,.21],[.061,.147,.22],[.091,.069,.174],[.041,-.034,.185]],cotton)
 box(teal,-.353,-.166,.276,.214,.065,.257,cotton)

 // The load tumbles behind the bullseye. A second, stationary layer
 // condenses on the outer glass, with drops trailing down under gravity.
 const tub=station(4,'Laundry drum')
 parent=tub
 corner(teal,0,-.253,-.023,1.584,1.827,.592,.104)
 corner(glaze,0,.046,.324,1.267,1.147,.107,.141,metal)
 box(steel,0,-.792,.27,1.439,.362,.101,metal)
 slats(iron,0,-.891,.348,1.167,6,.043)
 for(const s of B){
  rod(brass,.948*s,.346,.056,.154,2.949)
  for(let j=0;j<4;j++)rod(iron,.948*s,-.579+.612*j,.056,.221,.058)
  line(brass,.099,s*.953,1.124,.062,s*.246,1.124,.045)
  line(brass,.099,s*.246,1.124,.045,s*.246,.574,.045)
  loop(ochre,.934*s,.719,.207,.301)
  marker(port,.934*s,.719,.156,.113)
 }
 disc(ink,0,0,.372,1.018,.093)
 loop(silver,0,0,.44,1.001)
 loop(iron,0,0,.486,.912)
 for(let i=0;i<16;i++){
  const a=PI*i/8
  stud(.509*sin(a),.509*cos(a),.479,.024)
 }
 box(steel,-.482,.071,.536,.12,.273,.089,metal)
 box(brass,.483,.016,.539,.064,.374,.091,metal)
 const load=group('Tumbling load',0,0,.449,tub)
 parent=load
 disc(slate,0,0,0,.816,.023)
 for(let j=0;j<12;j++){
  const a=tau*j/12
  add(mote,cotton,[linen,blue,mint,slate][j%4],.271*sin(a),.271*cos(a),.014,.252,.174,.096,0,0,-a+.212)
  box(j%4?steel:brass,.393*sin(a),.393*cos(a),.026,.054,.025,.023,metal,0,0,-a)
 }
 parent=tub
 marker(silver,0,0,.469,.169)
 const steam=shine('Steam window',.23)
 steam.map=texture(128,(u,v)=>{
  const x=2*u-1,y=2*v-1
  const rim=clamp((1-x*x-y*y)*17)
  const w=.46+.34*sin(u*25+cos(v*11))+.176*cos(v*39+4.64*sin(u*16))
  return [212+rand()*39,rim*(149+34*rand()+71*w)]
 })
 add(sheet,steam,0xffffff,0,0,.548,.861,.861,1)
 disc(cold,0,0,.519,.862,.031,glass)
 const steamLight=shine('Cycle light')
 box(0xffffff,0,.721,.116,1.086,.056,.21,steamLight)
 const dew=own(new T.InstancedMesh(mote,glass,23))
 dew.name='Drum condensation';dew.userData.site=4
 dew.frustumCulled=false;tub.add(dew)
 const cycle=['Clear','Steam','Rinse'].map((label,i)=>{
  const g=group(label,(i-1)*.15,.548,.413,tub)
  parent=g
  disc([cream,warm,cold][i],0,0,0,.081,.047,light)
  return g
 })
 // Six beds against the inside wall. The folded screen pulls round
 // the foot of the cot only, keeping the first bunk and needlework visible.
 const first=station(6,'Bed one')
 for(let i=0;i<6;i++){
  const x=i?-2.262*i:0
  parent=first
  const c=i%2?slate:deep
  for(const s of B){
   const u=x+s*1.038
   for(const z of [-.154,.466]){
    rod(steel,u,-.544,z,.043,1.269)
    rod(brass,u,.094,z,.061,.061)
   }
   for(const y of [-.671,-.252,.046])box(silver,u,y,.156,.037,.036,.659,metal)
  }
  box(iron,x,-.676,.155,2.102,.109,.707,metal)
  corner(linen,x,-.522,.156,2.056,.219,.724,.081,cotton)
  corner(c,x+.255,-.438,.154,1.471,.179,.762,.062,cotton)
  box(cream,x-.427,-.367,.155,.161,.114,.768,cotton)
  box(glaze,x,-.066,-.226,1.778,.106,.073,metal)
  for(const s of B)box(brass,x+.877*s,-.054,-.214,.046,.138,.106,metal)
  corner(pearl,x-.743,-.307,.166,.475,.219,.531,.101,cotton)
  box(indigo,x,.134,-.147,.414,.403,.051,enamel)
  type(String(i+1),warm,x,.143,-.113,.234,light)
  box(iron,x,.397,-.091,.495,.087,.151,metal)
  box(i?warm:cold,x,.349,-.076,.463,.032,.132,i?lamp:beacon)
  shadow(x,-1.171,.263,2.313,1.023)
 }
 // Bunched folds from the turn-down, stitched in blue ticking.
 const quilt=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}))
 quilt.name='Darned ticking'
 const folds=[],strips=[],dyes=[]
 for(let k=0;k<=21;k++)for(let j=0;j<=53;j++){
  const u=j/53,v=k/21,a=.5-v
  const x=-.347+1.323*u+.016*sin(16*v)*sin(PI*u)
  const z=.541-v*.767
  const crest=.013*sin(41*u+5*v)*(.7+.37*sin(17*v))+.012*cos(22*u-4*v)
  const y=-.317+.051*sin(PI*v)*sin(PI*u)+crest-.051*Math.abs(a*2)**9
  folds.push(x,y,z)
  const colour=new T.Color(j===1||j===46?cream:j===2||j===44?mint:sea)
  colour.multiplyScalar(.77+rand()*.23+crest*8)
  dyes.push(colour.r,colour.g,colour.b)
  if(k*j>0){const n=k*54+j;strips.push(n-55,n-54,n,n-55,n,n-1)}
 }
 surfaceMesh('Turned blanket',first,quilt,folds,strips,dyes)
 bird(-.774,-.309,.437,.883)
 const curtain=group('Privacy screen',.514,.758,.521,first)
 parent=curtain
 for(let j=0;j<17;j++){
  const a=.047*j
  box(j%2?mint:green,a,-.834,j%2?.026:0,.063,1.647,.061,cotton)
  box(cream,a,-1.334,j%2?.059:.033,.062,.053,.012,cotton)
  if(j%2===0)loop(brass,a,.006,0,.049)
 }
 parent=first
 line(steel,.029,-1.074,.761,.525,1.046,.761,.525)
 for(const s of B)line(steel,.029,s*1.042,.761,.525,s*1.042,.761,-.197)
 // Linen-bound spread set against a shallow reading rest. State
 // changes replace the objects on the desk, including the glass pieces.
 const ledger=station(7,'Dock ledger')
 parent=ledger
 plinth(walnut,2.148,false,-.239)
 corner(port,0,.061,-.097,1.289,.565,.091,.047,wood)
 for(const s of B){
  box(bone,s*.297,.059,-.031,.561,.507,.052,cotton,0,0,s*.016)
  box(brick,s*.393,.066,-.002,.007,.456,.005,metal)
  for(let j=0;j<10;j++){
   const y=.259-.0436*j
   box(blue,s*.295,y,-.001,.521,.003,.003,metal)
   box(j===2?brick:ink,s*.268+.018*sin(j),y-.019,.004,.12+rand()*.131,.007,.005,metal)
  }
 }
 box(brass,0,.057,.017,.038,.503,.037,metal)
 for(const s of B){
  box(honey,s*.819,-.209,.149,.332,.048,.466,wood)
  box(brass,s*.819,-.203,.366,.334,.073,.027,metal)
 }
 const ledgerStates=['Blank ledger','Overtime','One brass token','Ink cover','Split plate'].map((label,i)=>{
  const g=group(label,0,0,0,ledger)
  parent=g
  function token(x,n,z,c){
   const y=-.223+n*.031
   disc(c,x,y,z,.134,.031,matte,0)
   loop(gold,x,y+.016,z,.102,metal,H)
   disc(iron,x,y+.018,z,.022,.009,metal,0)
  }
  if(i===1)for(let j=0;j<6;j++)token((j-2.5)*.167,0,.281,red)
  if(i===2)token(0,0,.291,brass)
  if(i===3){
   corner(0x100f15,0,.041,.081,1.313,.602,.053,.043,tar)
   box(ink,.49,-.201,.228,.335,.068,.279,tar)
   box(blue,.49,-.154,.228,.309,.032,.233,enamel)
   box(oak,.719,-.138,.237,.054,.18,.076,wood)
  }
  if(i===4)for(const s of B){
   for(let j=0;j<3;j++)token(.562*s,j,.311+.004*j,brass)
   box(iron,.217*s,-.211,.143,.372,.061,.139,metal)
   box(cold,.217*s,.049,.143,.372,.477,.027,glass,0,0,.034*s)
   path(cold,.009,[[s*.036,.284,.169],[s*.034,.136,.169],[s*.08,.057,.169],[s*.018,-.026,.169],[s*.028,-.178,.169]],light)
   box(silver,s*.409,.051,.166,.012,.469,.011,metal)
  }
  return g
 })

 const people=staff93(floors[0])
 const rain=own(new T.InstancedMesh(cube,shine('Rain trails',.252),222))
 rain.name='Roof rain';rain.frustumCulled=false;root.add(rain)
 const rings=own(new T.InstancedMesh(rippleRing,ringShine,58))
 rings.name='Puddles';rings.frustumCulled=false;root.add(rings)
 const beads=own(new T.InstancedMesh(cube,wash,88))
 beads.name='Skybridge beads';beads.frustumCulled=false;bridge.add(beads)
 const haze=shine('Steam plume',.261)
 haze.map=texture(96,(u,v)=>{
  const x=2*u-1,z=2*v-1
  const r=clamp(1-x*x-z*z)
  return [171+58*rand(),r*r*(182+38*cos(11*x+9*z)+25*sin(19*z-3*x))]
 })
 const vapour=group('Steam vent',0,0,.471,tub)
 const wisps=[]
 for(let i=0;i<6;i++){
  parent=group('Wisp '+i,0,0,0,vapour)
  add(sheet,haze,pearl,0,0,0,.452,.541,1)
  wisps.push(parent)
 }
 const embers=own(new T.InstancedMesh(cube,furnace,36))
 embers.name='Sparks';embers.frustumCulled=false;embers.userData.site=2;gauge.add(embers)
 const arthurLamp=poolLight('Glazier pendant',floors[0],0xffcb96,554.349,2.1,-13.054,1.623,3.914)
 const rosaLamp=poolLight('Sewing lamp',floors[0],0xffdaac,614.184,2.17,-12.963,1.714,4.22)
 const kiln=poolLight('Molten glass',floors[0],0xff6023,573,1.96,-13.257,6.391,6.346)
 const steamLamp=poolLight('Steam glow',floors[0],0xffca8d,595,1.858,-13.093,1.365,3.602)
 const bedLight=poolLight('Bed light',floors[1],0xffce8c,613.837,1.672,-13.258,1.366,3.21)
 const focus=poolLight('Inspection light',root,0xc4e6ff,548,2.16,-.682,1.337,5.02)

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

 let disposed=false
 function update(state={}){
  if(disposed)return
  state=state||{}
  const t=Number.isFinite(state.t)?state.t:0
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<8?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const level=state.level===1?1:0
  const heights=lifts.map((_,i)=>pitch*fraction(state.heights?.[i]/pitch))
  const gates=lifts.map((_,i)=>fraction(state.gates?.[i]))
  const wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  const day=state.sky===2,kept=!!state.kept,privateBed=!!state.privateBed
  const sample=Number.isFinite(state.phase)?state.phase:t/12
  const phase=sample-Math.floor(sample),stage=phase<1/3?0:phase<2/3?1:2
  for(let i=0;i<2;i++)travel(lifts[i],heights[i],gates[i])
  people.update(t,{site,decision})
  seconds.rotation.z=-Math.floor(t)*tau/60
  const aperture=site===5?0:index
  for(const [j,{m}] of apertures.entries())m.color.setScalar(aperture===j?1.658:.238)
  iris.position.x=(aperture-1)*.386
  prism.rotation.z=site===5?index*tau/3:0
  // The amber window fogs at one third of each cycle, then clears
  // under the blue rinse. All effects sample the same simulation clock.
  load.rotation.z=-tau*phase*4+.574*sin(tau*phase)
  const front=[0xc4e5eb,0xffad51,0x4edace][stage]
  steam.opacity=[.144,.928,.42][stage]
  steam.color.setHex(front)
  steamLight.color.setHex(front)
  steamLamp.color.setHex(front)
  steamLamp.intensity=stage===1?2.439:1.326
  dew.visible=stage!==0
  if(dew.visible){
   o.rotation.set(.024,0,.069)
   for(let i=0;i<dew.count;i++){
    const x=(i*.6735%1-.5)*.738,h=Math.sqrt(.387**2-x*x)
    const a=(phase*(4+i%5)+i*.767)%1
    dew.setMatrixAt(i,axis(x,h*(1-2*a),.559,.012,.018+.031*a,.011))
   }
   dew.instanceMatrix.needsUpdate=true
  }
  for(const [i,g] of cycle.entries())g.visible=stage===i
  vapour.visible=stage===1
  if(vapour.visible)for(const [i,g] of wisps.entries()){
   const a=(phase*6+i*.16)%1
   g.position.set(.174*sin(a*4.48+i),.692+a*.98,0)
   g.rotation.z=1.314*cos(t*1.127+i)
   g.scale.setScalar(.221+sin(PI*a)*1.371)
  }
  curtain.visible=privateBed
  curtain.scale.x=.681+.018*sin(t*1.723)
  for(const [j,g] of ledgerStates.entries())g.visible=decision===j
  beacon.color.setScalar(kept?1.864:.231)
  bedLight.intensity=kept?2.344:.576
  const fire=.68+.171*sin(t*4.363)+.104*sin(t*9.818)+.077*cos(t*14.01)
  furnace.color.setScalar(1.204+.617*fire)
  kiln.intensity=4.743+fire*3.442
  for(let i=0;i<embers.count;i++){
   const h=(t*(.415+.097*(i%5))+.427*i)%1
   o.rotation.set(0,0,.176*sin(i+t))
   embers.setMatrixAt(i,axis((i*.66748%1-.5)*1.388+.059*sin(t*2+i),.358+h*.917,.119,.009,.024+.022*h,.009))
  }
  embers.instanceMatrix.needsUpdate=true
  barge.position.set(584+6.119*sin(t*.065),seaLevel+.064*cos(t*1.976),-18.856+.437*sin(t*.159))
  barge.rotation.z=.014*sin(t*.883)
  glints.position.set(584+.203*sin(.846*t),seaLevel+.011*sin(2.113*t),.23*cos(.671*t))
  arthurLamp.intensity=day?1.337:1.788
  rosaLamp.intensity=day?1.348:1.703
  const active=site<0?level===1?5:0:site
  focus.position.set(stationX[active],active>4?6.44:2.093,active===5?-7.062:active===0?-.957:-12.832)
  focus.color.setHex(active===7||active===0?0xffddad:0xc3e6ff)
  focus.intensity=active===1||active===3?.31:active===5?.742:1.622
  glass.opacity=wet?.176:.119
  salt.roughness=wet?.211:.54
  lamp.color.setScalar(day?.831:1.413)
  signLights.color.setScalar(day?.811:1.569)
  glassLight.opacity=wet?.43:.193
  rain.visible=rings.visible=beads.visible=wet
  if(wet){
   o.rotation.set(.092,0,.142)
   for(let i=0;i<rain.count;i++){
    const h=(t*(.918+.073*(i%7))+.247*i)%1
    const x=545.109+(i*.61803%1)*77.565,z=-.876+(i*.23967%1)*5.381
    const canopy=(Math.abs(x-558)<4.394||Math.abs(x-610)<3.864)&&z<.039
    rain.setMatrixAt(i,axis(x+h*.218,9.165-h*(canopy?4.891:9.012),z,.005,.124+.021*(i%5),.005))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(-H,0,0)
   for(let i=0;i<rings.count;i++){
    const size=.029+.158*((t*1.087+i*.473)%1)
    rings.setMatrixAt(i,axis(545.129+(i*.618%1)*77.61,.017,-.94+(i*.3223%1)*1.919,size,size,1))
   }
   rings.instanceMatrix.needsUpdate=true
   o.rotation.set(.012,0,-.041)
   for(let i=0;i<beads.count;i++){
    const u=(i*.74317%1-.5)*15.968,h=(.133*i+t*(.194+.069*(i%4)))%1
    beads.setMatrixAt(i,axis(u,2.483-h*1.711,i%2?1.506:-1.507,.006,.019+.066*h,.011))
   }
   beads.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,index,decision,level,heights,gates,phase,stage,kept,privateBed,wet})
 }
 function dispose(){
  if(disposed)return
  disposed=true;people.dispose()
  root.removeFromParent();root.clear()
  for(const resource of pool)resource.dispose?.()
  pool.clear()
 }
 update()
 return {root,update,dispose}
}

function staff93(work){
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

 function character(glazier,station,x,z){
  const name=glazier?'Arthur Pike':'Rosa Ortiz'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=glazier?'Glazier':'Night cleaner'
  const chest=group(root,name+' / chest',0,glazier?995:938)
  const head=group(chest,name+' / head',0,glazier?624:615,glazier?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=glazier?0xd38a68:0xa75d43,shade=glazier?0x83483a:0x652d22
  const flush=glazier?0xcb6b55:0xb35e4b,tint=glazier?0xf9b88e:0xdd9569
  const hairBase=glazier?0x81371f:0x221b20,streak=glazier?0xd79461:0x895f52
  const jacket=glazier?0x344242:0x112545,edge=glazier?0x753f25:0xe06923,coat=cloth
  const eyeshade=glazier?0x4d645b:0x3d2723
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=glazier?[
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
   const w=abs(x),k=glazier?1.063:1.217,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=glazier?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(glazier?4.46:5.712)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(glazier?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(glazier?24.2:17.2)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(glazier?5.12:3.883)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=glazier?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(!glazier)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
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
     (v-.5)*(glazier?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),glazier?0x743229:0x302221,.87+.19*random()]
   },s<0)
  }
  if(glazier)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(glazier?29.4:29.53),f=max(0,1-a*a)**.721
   const line=(glazier?.116:1.763)*a*a+.7*a
   const y=line+mix(glazier?-7:-8,(glazier?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,glazier?0xbb6751:0xb2675a,flush,shade,0x331a1b,shade,glazier?0x844131:0x77362b,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(glazier?9:13)*(1-v**5)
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
   // A short wavy bob, tucked behind one ear and loose on the other.
   for(const s of signs)for(let j=0;j<32;j++){
    const u=.462+s*(.018+.014*j),k=abs(u-.5)
    const a=scalp(u,.12)
    const end=max(0,min(1,(k-.127)/.157)),wave=sin(5*u*TAU)
    const d=[a[0]*1.115+3*wave,a[1]-16-(s<0?73:49)*end,a[2]-9*end]
    const e=[a[0]*1.086-4*wave,mix(a[1],d[1],.451),a[2]+6*wave]
    tube(head,hair,dye(hairBase,streak,.12+.614*random()**2),[d,e,a,
     scalp(u+.019*s,.321),scalp(u-.032*s,.492),scalp(u-.079*s,.819),scalp(u,.987)],
     t=>1.6+9.671*sin(t*PI)**.518,19,5)
   }
   for(const s of signs)loop(head,steel,brass,t=>[s*74+8*sin(t*TAU),-39+14*cos(t*TAU),11],1.22,14)
   for(let i=0;i<3;i++)tube(head,steel,silver,[[74,21+i*4,51],[71,33+i*4,19]],1.2,6,4)
  }
  const high=glazier?995:938
  for(const s of signs){
   const X=s*95
   form(root,cloth,glazier?0x323839:0x10263c,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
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
  }else{
   ellipsoid(chest,cloth,0x173e5b,0,402,68,91,82,82)
   tube(chest,cloth,edge,[[0,-158,146],[0,139,141],[0,298,167]],6)
   for(const s of signs){
    tube(chest,cloth,edge,[[0,288,167],[s*73,388,143],[s*85,414,116],[s*55,491,12]],12)
    tube(chest,cloth,0xe2732a,[[s*13,235,160],[s*37,336,167],[s*66,421,137],[s*66,482,52]],5.9)
   }
   for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+77*j,j<4?147:143,7,7,5)
  }
  let badge
  if(!glazier){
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
   if(!glazier){
    tube(arm,cloth,edge,[[s*39,31,8],[s*78,-31,2],[s*86,-112,18],[s*92,-227,22]],4.27)
    form(arm,cloth,orange,[[-183,74,71,1,s*23],[-169,72,71,2,s*24]])
   }
   if(!glazier)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=glazier?1.484:.419
  function pose(t,p){
   const listening=p.site===(glazier?1:3)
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
   head.rotation.y=.073*sway+(-1)*(listening?.286:.547)
   if(badge)badge.rotation.z=.03*sway
   if(pendant)pendant.rotation.z=.097*sway+.113*gesture
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(glazier?.53:.27):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const rosa=character(false,work,614.65,-13.876)
 const arthur=character(true,work,554.65,-13.876)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){rosa.pose(t,p);arthur.pose(t,p)},
  dispose(){
   rosa.root.removeFromParent()
   arthur.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
