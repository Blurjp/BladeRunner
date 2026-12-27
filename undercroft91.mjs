// The Other Foot. Local metres, +z towards the sea. The covered ramp
// joins the workshop from the west, independently of the service lift.
import * as T from 'three'
export const origin91=[232,.155,10.34]
const pitch=-4.4,stops=[361,380,407,380,387,402,410,419]
const world=(x,y,z)=>[origin91[0]+x,origin91[1]+y,origin91[2]+z]
const shot=(eye,target,width,height)=>({eye:world(...eye),target:world(...target),width,height})
const outside=i=>i===0||i===7
const floor=i=>i>=3&&i<=6?pitch:0
export function views91(i){
 if(!Number.isInteger(i)||i<0||i>7)return null
 const x=stops[i],y=floor(i)
 if(outside(i))return shot([x+.089,1.491,-.113],[x,1.28,-1.805],i===0?.95:1.657,1.148)
 const a=[0,.189,.093,-.15,.043,-.177,.12][i]
 const h=[0,1.719,1.59,1.62,1.515,1.578,1.569][i]
 const w=[0,1.626,1.362,1.184,1.432,1.564,1.638][i]
 return shot([x+a,y+h,-15.631],[x,y+1.18,-17.05],w,1.173)
}
export function portraits91(i){
 if(i!==2&&i!==3)return null
 const x=stops[i],y=floor(i)
 return shot([x+.192,y+1.649,-15.315],[x+.344,y+1.354,-17.05],1.802,1.299)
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
const teal=0x1d6a73,signal=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39

export function undercroft91(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='The Soundings';root.position.set(...origin91)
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
 let parent=root,seed=312197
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
 seed=312197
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
 const street=group('Market approach'),floors=[group('Market'),group('Repair arcade',0,pitch)]
 const cabin=group('Service lift',394,0,-18.95)
 const facade=shine('Market canopy'),orangeLight=shine('Dryer'),lamp=shine('Storm lamps')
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

 // The slip is cast to grade. Its top face runs from z=-1.45, y=0
 // to z=-14.65, y=-4.4. The two low walls stop at the turn.
 const slip=group('Goods ramp')
 const slope=-Math.atan(1/3),reach=Math.hypot(13.2,4.4)
 parent=slip
 box(slate,366,-2.2-.09*cos(slope),-8.05-.09*sin(slope),3.01,.18,reach,stone,slope)
 for(let i=0;i<53;i++){
  const t=(i+.5)/53
  box(steel,366,-4.4*t+.003,-1.45-13.2*t,2.97,.006,.014,metal,slope)
  if(i%4===0)for(const s of B)
   box(warm,366+s*1.319,-4.4*t+.007,-1.45-13.2*t,.119,.008,.098,light,slope)
 }
 box(iron,368.218,-4.49,-15.605,7.564,.18,2.09,stone)
 box(steel,369.792,-4.49,-14.547,4.567,.18,.206,stone)
 for(const s of B){
  const x=366+s*1.565,z=s===1?-7.912:-9.049,d=s===1?12.924:15.198
  box(deep,x,-.712,z,.12,7.678,d,enamel)
  for(let j=0;j<15;j++){
   const u=-1.733-j*.877
   box(lagoon,x,1.065,u,.165,3.458,.042,metal)
   box(silver,x,-1.01,u,.17,7.489,.047,metal)
  }
  for(const [c,h] of [[brass,.923],[cold,.188],[rust,1.112]]){
   line(c,.051,x-s*.06,h,-1.468,x-s*.06,h-4.273,-14.287,h===.188?light:metal)
  }
  box(ink,x,-.65,z,.096,3.48,.089,metal)
  box(cream,366+s*1.241,3.286,-8.931,.139,.062,14.641,light)
 }
 box(lagoon,366,3.421,-9.081,3.464,.203,15.373,metal)
 for(let j=0;j<7;j++){
  const z=-2.331-j*2.043
  box(glaze,366,3.078,z,3.139,.286,.11,metal)
  for(const s of B)line(brass,.073,366+s*1.54,2.529,z,366+s*.675,3.159,z,metal,true)
 }
 // At the lower landing, a line of cast brass toecaps leads round the bend.
 box(oak,368.23,-.931,-16.728,7.736,7.199,.155,wood)
 box(steel,369.77,-.931,-14.379,4.571,7.188,.14,metal)
 box(iron,369.73,2.782,-15.565,4.718,.157,2.424,metal)
 type('REPAIRS',warm,366.017,-2.852,-16.615,.292,light)
 for(const s of B)line(cream,.058,366.836,-3.571,-16.606,366.496,-3.567+s*.265,-16.606,light,true)
 box(cream,366.124,-3.569,-16.602,1.36,.055,.049,light)
 for(let k=0;k<11;k++){
  const x=366.294+.512*k
  box(brass,x,-4.397,-15.527,.281,.006,.263,metal)
  box(ink,x,-4.392,-15.527,.196,.004,.186,metal)
 }
 for(let i=0;i<3;i++){
  const y=-2.372+i*.384
  box(cold,369.794,y,-16.593,4.239,.055,.081,i===1?light:metal)
 }
 parent=street
 box(slate,390,-.128,0,64,.256,2.9)
 for(let i=0;i<64;i++){
  const x=358.5+i
  box(iron,x,.001,0,.023,.002,2.891,metal)
  for(const s of B){
   box(i%3?steel:brass,x,.002,s*1.23,.953,.004,.171,metal)
   box(ink,x,.005,s*1.23,.568,.006,.082,metal)
   if(i%4===0)wetRun(i%8===0?warm:cold,x,.01,.48*s,.517,1.256)
  }
 }
 function rail(a,b,z){
  const n=Math.ceil((b-a)/2)
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.549,z,.084,1.114,.112,metal)
   box(j%4?steel:warm,x,1.124,z,.108,.054,.147,j%4?metal:light)
  }
  for(const y of [.164,.398,.684,1.045])box(y>1?brass:steel,(a+b)*.5,y,z,b-a,.048,.061,metal)
 }
 rail(358.063,421.933,1.541)
 for(const [a,b] of [[358.067,360.336],[361.69,364.439],[367.561,371.965],[416.046,418.051],[419.959,421.91]])rail(a,b,-1.536)
 for(const y of [.173,.491,1.049])box(brass,421.967,y,0,.057,.042,2.91,metal)
 for(const [x,t,w] of [[366,'REPAIRS',3.64],[380,'THE SOUNDINGS',8.86]]){
  box(cream,x,3.192,-1.224,w,.854,.426,enamel)
  type(t,brick,x,3.179,-.997,x===366?.445:.649,matte)
  box(warm,x,2.738,-1.194,w,.068,.384,facade)
  halo(warm,x,2.686,-.967,w,.762)
  for(const s of B)box(brass,x+s*(w/2-.057),3.217,-.989,.092,.899,.078,metal)
 }
 const quays=group('Oyster wharf')
 parent=quays
 box(deep,390,seaLevel-.151,14.5,67,.278,26,enamel)
 const foam=group('Wake lines',390,seaLevel,1.56,quays)
 parent=foam
 for(let k=0;k<87;k++)wetRun(k%3?cold:warm,rand()*63-31.5,0,rand()*11,.34+1.881*rand(),.071+.168*rand())
 parent=quays
 for(let j=0;j<9;j++){
  const x=361.237+7.22*j,z=9.863+rand()*4.18,h=4.9+rand()*7.258
  const c=[teal,brick,steel,honey,green][j%5]
  box(iron,x,-1.136,z+2.393,7.041,2.141,6.166,metal)
  box(c,x,h*.5,z+2.662,6.936,h,5.218,enamel)
  box(glaze,x,h,z+2.662,7.083,.263,5.408,metal)
  for(let k=0;k<4;k++){
   const u=x+1.672*(k-1.5)
   box(iron,u,2.497,z,1.617,4.748,.128,metal)
   box((k+j)%3?warm:cold,u,2.567,z-.072,1.395,3.941,.088,wash)
   for(let n=0;n<4;n++)box(steel,u,1.364+.623*n,z-.153,1.46,.059,.069,metal)
  }
  for(const s of B){
   rod(steel,x+s*2.678,.018,z-1.294,.261,4.557,metal)
   rod(j%2?cold:orange,x+s*2.678,2.297,z-1.294,.277,.106,light)
  }
  if(j%2===0){
   line(steel,.105,x+2.137,h,z,x+2.137,h+6.823,z)
   line(brass,.201,x+2.137,h+6.366,z,x-3.624,h+7.083,z-4.669,metal,true)
   line(steel,.044,x-3.624,h+7.083,z-4.669,x-3.624,3.361,z-4.669)
   loop(brass,x-3.624,3.222,z-4.669,.276)
   rod(flame,x+2.137,h+6.938,z,.18,.293,light)
  }
 }

 // Market stalls and workbenches sit against the walls. Hanging scale
 // rails, skylight trusses and suspended pipes leave a 2.55 m headroom.
 const frost=shine('Safety glass',.185)
 const waterline=shine('Quay windows',.459)
 const mould=surface('Terracotta and salt glaze',.271,.132)
 mould.map=texture(96,(u,v)=>{
  const edge=Math.min(u,v,1-u,1-v)
  return [edge<.029?143:edge<.056?183:211+rand()*42,255]
 })
 const small=own(new T.SphereGeometry(.5,7,5))
 function fish(x,y,z,size,turn,detail=false){
  const A=cos(turn),D=sin(turn)
  const p=(c,u,v,b,w,h,d,m=metal)=>add(detail?sphere:small,m,c,x+(u*A+b*D)*size,y+v*size,z+(b*A-u*D)*size,w*size,h*size,d*size,0,turn)
  p(silver,0,0,0,.393,.103,.076)
  p(0x285d6c,-.016,.026,0,.337,.061,.075)
  p(0xd4e5e3,.022,-.019,.012,.342,.052,.068)
  if(detail)p(iron,.125,-.014,.611*.052,.01,.069,.022)
  p(ink,.151,.012,.029,.019,.019,.016)
  if(detail)p(pearl,.154,.016,.038,.007,.007,.008,light)
  for(const s of B)box(steel,x-.207*A*size,y+s*.019*size,z+.207*D*size,.104*size,.043*size,.027*size,enamel,0,turn,-.583*s)
 }
 function bench(x,z,w,c,y=.895,depth=.711){
  box(iron,x,y/2,z,w-.021,y-.061,depth-.063,metal)
  box(c,x,y*.538,z,w,y*.757,depth,wood)
  const n=Math.ceil(w/.713)
  for(let k=0;k<n;k++)box(brass,x-.5*w+(k+.5)*w/n,y*.71,z+depth*.5,w/n*.311,.049,.027,metal)
  box(brass,x,y-.079,z,w+.022,.05,depth+.017,metal)
  box(linen,x,y-.03,z,w+.048,.06,depth+.042,enamel)
  shadow(x,.012,z+.261,w+.276,1.34)
 }
 for(const [lv,f] of floors.entries()){
  parent=f
  const trim=lv?honey:mint,tone=lv?walnut:sea,glow=lv?warm:cold
  box(lv?0x654c42:0x406064,394,-.113,-9.45,44,.226,16,stone)
  box(ink,394,4.143,-9.441,44,.103,15.99,metal)
  for(const x of [372.061,415.939]){
   const arch=lv&&x<380
   box(tone,x,2.055,arch?-7.95:-9.45,.114,4.11,arch?12.992:16,wood)
   if(arch){
    box(tone,x,2.055,-17.05,.114,4.11,.8,wood)
    box(ochre,x,3.372,-15.55,.121,1.375,2.22,wood)
   }
   for(let j=0;j<6;j++){
    const z=-2.917-1.989*j
    box(trim,x,1.976,z,.181,3.952,.168,metal)
    box(glow,x,2.437,z,.269,1.688,.053,light)
   }
  }
  for(const s of B){
   const x=394+11.744*s
   box(tone,x,2.099,-17.408,20.52,4.15,.084,enamel)
   box(iron,x,3.535,-17.241,20.52,.323,.294,metal)
   box(glow,x,3.383,-17.123,20.496,.073,.232,light)
   box(steel,x,.712,-17.288,20.514,1.416,.128,metal)
  }
  for(const [a,b] of lv?[[372,416]]:[[372,378.85],[381.15,416]]){
   const x=(a+b)*.5
   box(tone,x,.54,-1.529,b-a,1.08,.157,enamel)
   box(lv?walnut:iron,x,3.682,-1.531,b-a,.928,.16,metal)
   box(lv?slate:deep,x,2.144,-1.539,b-a,2.153,.021,lv?stone:glass)
   for(let j=0,n=Math.ceil((b-a)/1.942);j<n;j++){
    const u=a+(j+.5)*(b-a)/n
    box(trim,u,2.177,-1.612,.092,2.132,.213,metal)
    box(brass,u,2.177,-1.49,.027,2.139,.044,metal)
    if(lv){
     box(steel,u,2.117,-1.702,1.339,1.622,.123,metal)
     box(warm,u,2.161,-1.788,1.167,1.413,.103,waterline)
     slats(iron,u,1.576,-1.854,1.204,7,.168)
    }
   }
   for(const y of [1.101,2.764,3.143])box(y>2?trim:brass,x,y,-1.636,b-a,.073,.318,metal)
  }
  if(!lv){
   box(teal,380,3.447,-1.538,2.307,1.401,.177,metal)
   for(const s of B)box(brass,380+s*1.219,1.449,-1.67,.128,2.888,.413,metal)
  }
  for(let j=0;j<=44;j++)box(iron,372+j,.001,-9.445,.012,.002,15.89,metal)
  for(let j=1;j<16;j++)box(iron,394,.001,-1.45-j,43.892,.002,.012,metal)
  for(const z of [-16.219,-13.902,-4.772,-2.288])box(trim,394,.003,z,43.922,.006,.037,metal)
  for(const x of [380,394,407]){
   for(const s of B)box(brass,x+s*1.085,.004,-9.451,.032,.008,15.831,metal)
  }
  for(let j=0;j<11;j++){
   const x=374+j*4
   box(steel,x,3.925,-9.449,.18,.247,15.816,metal)
   box(iron,x,3.773,-9.449,.229,.091,15.812,metal)
   for(let k=0;k<4;k++){
    const z=-3.356-k*3.964
    if(!lv){
     box(steel,x,4.052,z,3.76,.085,2.301,metal)
     box(j%3?0x4b878e:0x99abbb,x,4.002,z,3.613,.024,2.179,waterline)
     box(iron,x,3.937,z,3.801,.087,.061,metal)
    }
    if((j+k)%2===0){
     box(j%3?glow:warm,x,3.712,z,.102,.108,2.279,lamp)
     reflect(j%3?glow:warm,x,z,1.644,3.869)
    }
    for(const s of B)line(trim,.063,x,3.796,z,x+1.91*s,3.329,z,metal,true)
   }
   for(const z of [-16.992,-1.873]){
    if(!lv&&z>-2&&Math.abs(x-380)<2.01)continue
    if(z<-16&&[380,387,394,402,407,410].some(a=>Math.abs(x-a)<1.25))continue
    box(tone,x,1.957,z,.155,3.888,.145,metal)
    box(brass,x,.383,z,.239,.764,.237,metal)
    box(trim,x,3.504,z,.357,.508,.349,metal)
   }
   for(let k=0;k<3;k++)wetRun(lv?ochre:cold,x-1.61+rand()*3.52,.011,-2.331-14.061*rand(),1.34+rand()*.33,1.25+rand()*1.39)
  }
  for(const z of [-3.349,-7.314,-11.294,-15.259]){
   box(iron,394,3.339,z,43.927,.101,.102,metal)
   for(const s of B)line(lv?brass:glaze,.076,372.127,3.452,z+s*.143,415.842,3.452,z+s*.143)
  }
  for(let j=0;j<22;j++){
   const x=373+j*2
   if(!lv&&x===409)continue
   if((lv?[380,387,394,402,410]:[380,394,407]).some(a=>Math.abs(x-a)<1.833))continue
   const c=[steel,tone,trim][j%3]
   bench(x,-16.969,1.918,c,.914)
   box(tone,x,2.468,-17.141,1.961,.327,.268,enamel)
   box(glow,x,2.276,-17.098,1.843,.061,.249,light)
   box(steel,x,1.542,-17.284,1.885,1.441,.111,metal)
   if(lv){
    for(let k=0;k<3;k++){
     const y=1.171+.399*k
     box(oak,x,y,-17.075,1.895,.032,.422,wood)
     for(let n=0;n<4;n++){
      const u=x+(n-1.5)*.427
      box([honey,green,brass,ink][(j+k+n)%4],u,y+.153,-17.094,.409,.275,.362,wood)
      box(bone,u,y+.154,-16.909,.126,.066,.013,cotton)
      box(walnut,u,y+.221,-16.891,.073,.038,.025,metal)
     }
    }
   }else{
    box(glaze,x,1.039,-16.978,1.911,.243,.66,metal)
    box(cold,x,1.178,-16.976,1.832,.095,.638,frost)
    for(let k=0;k<3;k++)fish(x+.534*(k-1),1.177,-16.839,1.13,-.412)
    for(let k=0;k<4;k++){
     box(linen,x+(k-1.5)*.398,1.883,-17.099,.369,.371,.093,mould)
     box(port,x+(k-1.5)*.398,1.906,-17.043,.197,.09,.021,wood)
    }
   }
  }
  const signs=lv?[[380,'LASTS'],[387,'PRESS'],[402,'DRYING'],[410,'CLAIMS']]:[[380,'SILVER HERRING'],[394,'GOODS LIFT'],[407,'NIGHT SALES']]
  for(const [x,label] of signs){
   const w=label.length*.211+.491
   for(const s of B)line(steel,.019,x+s*w*.436,3.797,-14.742,x+s*w*.436,3.047,-14.742)
   box(tone,x,2.961,-14.742,w,.521,.124,enamel)
   type(label,cream,x,2.969,-14.666,.237,light)
   box(lv?warm:cold,x,2.685,-14.742,w,.039,.106,light)
   wetRun(glow,x,.011,-15.352,2.021,1.752)
  }
 }


 // Steel screens on both landings and a travelling inner gate are
 // independent. Three slim panels on each side nest within the jamb.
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
  parent=floors[1]
  box(deep,394+1.447*s,4.313,-18.951,.105,9.125,2.998,metal)
  box(steel,394+1.339*s,4.226,-18.736,.099,9.108,.094,metal)
 }
 box(iron,394,4.345,-20.405,3,9.234,.09,metal)
 box(ink,394,-.453,-18.971,3,.281,2.958,metal)
 box(iron,394,8.813,-18.939,3,.231,3.031,metal)
 for(const [level,p] of floors.entries()){
  parent=p
  for(const s of B){
   const x=394+1.246*s
   box(indigo,x,1.362,-17.347,.489,2.724,.287,metal)
   box(steel,x,1.335,-17.159,.411,2.651,.117,metal)
   for(const d of [-.144,.144])box(brass,x+d,1.324,-17.093,.03,2.635,.019,matte)
   box(gold,x,2.434,-17.084,.188,.042,.044,matte)
  }
  box(steel,394,-.014,-17.49,2.016,.028,.115,metal)
  box(brass,394,.003,-17.376,1.986,.006,.051,matte)
  box(deep,394,3.387,-17.366,2.956,1.49,.135,enamel)
  box(ink,394,2.897,-17.254,2.72,.431,.166,metal)
  type(level?'L / LIFT':'G / LIFT',cream,394,2.911,-17.134,.199,light)
  slats(brass,394,3.321,-17.285,1.545,5,.062)
  box(ink,392.754,1.193,-17.069,.245,.49,.097,metal)
  marker(gold,392.754,1.226,-17.011,.127,light)
  for(let i=0;i<2;i++){
   const dot=shine('Landing '+level+' / car '+i)
   indicators.push({dot,i})
   box(i?warm:cold,395.182,1.121+i*.211,-17.060,.071,.122,.036,dot)
  }
  gate(p,'Landing '+level,394,-17.309,level)
 }
 parent=cabin
 box(iron,0,-.116,-.02,2.551,.209,2.844,metal)
 box(steel,0,-.009,-.02,2.546,.018,2.836,enamel)
 box(brass,0,.002,1.309,2.297,.004,.047,matte)
 box(iron,0,2.801,-.053,2.562,.178,2.77,metal)
 box(warm,0,2.687,-.042,1.825,.054,1.663,light)
 box(lagoon,0,1.361,-1.319,2.554,2.722,.102,enamel)
 box(walnut,0,1.339,-1.246,2.289,2.374,.042,wood)
 type('S',gold,0,1.627,-1.211,.471,matte)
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
 gate(cabin,'Car',0,1.371,-1)

 // Eight inspection groups. Every owned instance inherits its site's id.
 function station(i,name){
  const streetItem=outside(i)
  return target(name,i,streetItem?street:floors[i>2?1:0],stops[i],
   streetItem?1.28:1.18,streetItem?-1.805:-17.05,0)
 }
 const printer=station(0,'Receipt dispenser')
 parent=printer
 box(steel,0,-.883,0,.22,.863,.231,metal)
 corner(teal,0,-.041,0,.608,.898,.341,.067)
 corner(ink,0,.125,.179,.484,.431,.046,.031,metal)
 disc(cream,0,.16,.21,.332,.019,light)
 loop(brass,0,.16,.225,.343)
 for(let i=0;i<25;i++){
  const a=(i-12)*.175
  box(i%4?walnut:brick,.138*sin(a),.16+.138*cos(a),.226,.008,i%4?.026:.042,.005,metal,0,0,-a)
 }
 line(port,.013,-.007,.151,.23,.074,.246,.23)
 disc(brass,0,.16,.242,.047,.019)
 type('RECEIPT',ivory,0,-.131,.181,.072,light)
 box(iron,0,-.254,.186,.408,.081,.062,metal)
 box(ink,0,-.253,.222,.387,.027,.016,metal)
 for(const s of B)for(const h of [-.383,.281])stud(s*.265,h,.172,.026)
 const outSlip=group('Thermal strip',0,-.25,.236,printer)
 parent=outSlip
 box(pearl,0,-.111,0,.276,.222,.011,cotton)
 for(let j=0;j<8;j++)box(iron,-.031,-.027-.0174*j,.007,.137+.041*sin(j),.005,.003,metal)
 for(let j=0;j<9;j++)box(iron,.067,.004-.021*j,.011,.018,.012,.005,metal)
 // An unsealed gutter empties into a working dial scale.
 const scale=station(1,'Herring balance')
 parent=floors[0]
 bench(380,-16.949,2.43,sea,.959)
 parent=scale

 box(steel,-.536,.089,-.151,.094,.673,.125,metal)
 box(ink,0,-.176,.079,.723,.088,.54,metal)
 corner(cream,0,-.035,.049,.634,.231,.433,.062)
 disc(iron,0,-.009,.269,.306,.091)
 disc(shell,0,-.009,.321,.279,.031,light)
 loop(brass,0,-.009,.34,.293)
 for(let k=0;k<25;k++){
  const a=.158*(k-12)
  box(k>19?rust:ink,.105*sin(a),-.009+.105*cos(a),.341,.006,k%4?.017:.032,.005,metal,0,0,-a)
 }
 const needle=group('Scale needle',0,-.009,.35,scale)
 parent=needle
 box(brick,0,.044,0,.012,.146,.006,enamel)
 disc(brass,0,0,.008,.036,.01)
 parent=scale
 rod(glaze,0,.128,.056,.185,.127)
 taper(silver,0,.181,.057,.658,.073,metal,PI)
 disc(slate,0,.22,.057,.635,.011,metal,0)
 add(ring,metal,silver,0,.231,.057,.625,.625,.157,-H)
 for(const s of B){
  box(steel,s*.779,-.165,.159,.74,.102,.569,metal)
  box(0xd6f1f7,s*.779,-.104,.159,.712,.048,.536,enamel)
  for(let j=0;j<41;j++){
   const a=.036+.035*rand()
   box(j%3?0xabcade:pearl,s*(.464+.623*rand()),-.086+rand()*.031,.39-rand()*.461,a,.043,a,enamel,.317,rand()*4,.119)
  }
  for(let j=0;j<3;j++)fish(s*.783,-.028+j*.009,.028+j*.128,1.203,s*(.151-j*.174),true)
 }
 fish(-.057,.286,.066,1.109,.119,true)
 path(steel,.077,[[.775,1.984,-.118],[.775,1.057,-.118],[.168,.928,-.118],[.168,.719,-.059]])
 rod(brass,.168,.729,-.059,.092,.042)
 lampshade(-.421,.928,.117)
 const runoff=group('Gutter spill',0,0,0,scale)
 parent=runoff
 const drops=[]
 for(let j=0;j<3;j++){
  const g=group('Cold drop '+j,.168,.69,-.059,runoff)
  drops.push(g);parent=g
  ball(cold,0,0,0,.017,.036,.017,light)
 }
 const spreading=group('Pan ring',.168,.236,-.059,runoff)
 parent=spreading
 add(rippleRing,light,cold,0,0,0,.168,.168,1,-H)
 parent=runoff
 disc(0x8ebad1,0,.23,.057,.574,.007,glass,0)
 halo(cold,-.431,.789,.146,.516,.447)
 // The process bench has a full clear recess behind it for each worker.
 for(const [lv,x] of [[0,407],[1,380]]){
  parent=floors[lv]
  bench(x-.111,-16.906,.916,lv?oak:sea,1.005,.826)
  bench(x+.812,-16.527,.91,lv?oak:sea,.912,.212)
  lampshade(x+.317,2.226,-16.825,lv?warm:cold)
  shadow(x+.678,.011,-17.088,.774,.668)
 }
 function glove(x,y,z,c,hand=1){
  ball(c,x,y,z,.145,.156,.062,enamel)
  box(c,x,y+.081,z,.147,.086,.068,enamel)
  box(gold,x,y+.121,z,.152,.013,.07,metal)
  for(let j=0;j<4;j++)ball(c,x+(j-1.5)*.031,y-.091,z,.031,.116+.028*cos(j-1.5),.035,enamel,0,0,(j-1.5)*.102)
  ball(c,x+.078*hand,y-.018,z,.048,.117,.051,enamel,0,0,.602*hand)
 }
 function claim(x,y,z,w=.136){
  box(bone,x,y,z,w,.162,.006,cotton)
  for(let j=0;j<4;j++)box(ink,x-.009,y+.017-.016*j,z+.004,w*(.532+.176*sin(j)),.004,.002,metal)
  disc(walnut,x,y+.057,z+.004,.022,.009)
  type('L',brick,x+w*.32,y-.046,z+.006,.039,enamel)
 }
 const gloves=station(2,'Night sales')
 parent=gloves
 box(indigo,0,.069,-.124,.565,.542,.129,cotton)
 for(let k=0;k<7;k++)box(k%2?indigo:blue,.086*(k-3),.056,-.056,.077,.471,.024,cotton)
 box(silver,-.019,.249,-.018,.577,.029,.057,metal)
 for(const s of B){
  loop(brass,s*.135,.22,.029,.064)
  glove(.115*s,.051,.047,0xbd8538,s)
  box(indigo,-.018,-.144+(s+1)*.03,.222,.557,.054,.274,cotton)
  box(gold,.121,-.144+(s+1)*.03,.222,.039,.057,.281,enamel)
 }
 claim(-.039,-.014,.378)
 line(gold,.017,-.327,-.121,.416,-.264,.14,.316)
 box(brass,-.307,-.117,.345,.099,.109,.128,metal)
 // The same last is used twice, at two sizes. The medial arch cuts
 // into the right edge of both soles. The toes point away from us.
 const upperMat=own(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.481,metalness:.058}))
 upperMat.name='Hand-burnished leather'
 function leftShoe(p,x,y,z,s,c){
  const pts=[],idx=[],rgb=[]
  const rings=[[.001,1.05],[.021,1.055],[.031,1.009],[.047,1.036],[.067,.988],[.079,.931],[.102,.791],[.117,.74],[.139,.699],[.132,.524],[.074,.472],[.063,.004]]
  const n=38
  for(const [j,[h,r]] of rings.entries())for(let i=0;i<=n;i++){
   const a=tau*i/n,t=(1+cos(a))*.5
   const arch=sin(a)>0?.026*Math.exp(-((t-.658)**2)/.042):0
   const u=(sin(a)*(.081-.019*t-arch)+.009*(1-t))*r
   const d=cos(a)*r*.185+(1-r)*.086
   const v=Math.max(0,h-.067*clamp(1.48-1.85*t)*clamp((h-.059)/.073))
   pts.push(x+s*u,y+s*v,z+s*d)
   const tone=new T.Color(j<2||j>8?ink:j===2?brass:c)
   tone.multiplyScalar(.847+.115*cos(5*a)+.179*rand())
   rgb.push(tone.r,tone.g,tone.b)
   const b=pts.length/3-1
   if(i&&j)idx.push(b-n-2,b-n-1,b,b-n-2,b,b-1)
  }
  surfaceMesh('Left shoe',p,upperMat,pts,idx,rgb)
  parent=p
  for(let i=0;i<4;i++){
   const u=.034*s,d=(-.041+.028*i)*s
   line(cream,.005*s,x-u,y+(.088+.011*i)*s,z+d,x+u,y+(.089+.011*i)*s,z+d+.02*s,cotton)
   for(const k of B)ball(brass,x+k*u,y+(.087+.011*i)*s,z+d,.012*s,.008*s,.011*s,metal)
  }
  shadow(x,y+.001,z,.294*s,.493*s)
 }
 const last=station(3,'Two left shoes')
 leftShoe(last,-.183,-.174,.16,1.163,honey)
 leftShoe(last,.053,-.174,.174,.914,oak)
 for(const u of [-.167,.064]){
  line(silver,.007,u,-.105,.302,u,.068,.287)
  claim(u,.065,.289)
 }
 // A folding board supports both claim slips from behind the pair.
 corner(green,-.049,.059,-.074,.483,.339,.045,.017,wood)
 box(brass,-.049,.227,-.073,.513,.017,.068,metal)
 rod(brass,-.411,-.104,.177,.129,.129)
 line(steel,.008,-.407,-.082,.17,-.445,.128,.146)
 ball(honey,-.446,.119,.146,.046,.116,.048,wood,0,0,.212)
 rod(ochre,.227,-.147,.301,.075,.052,cotton)
 line(gold,.019,.205,-.161,-.017,.283,-.161,.246,wood)

 parent=floors[1]
 for(const x of [387,402,410])bench(x,-16.994,2.062,walnut,.863,.76)
 const press=station(4,'Impression press')
 parent=press
 corner(iron,0,-.191,.019,1.242,.237,.569,.043,metal)
 corner(walnut,0,.202,-.193,1.168,.832,.153,.049,wood)
 for(const s of B){
  rod(steel,s*.511,.182,.186,.069,.612)
  for(const y of [-.056,.43])rod(brass,s*.511,y,.186,.104,.079)
 }
 box(iron,0,.529,.103,1.218,.153,.407,metal)
 box(silver,0,.41,.16,1.181,.075,.037,metal)
 type('PRESS',gold,0,.533,.327,.073,light)
 // A single relief sole, divided into heel, arch and toe, below the die.
 for(const [x,w,h] of [[-.269,.247,.232],[-.067,.239,.169],[.164,.292,.265],[.308,.195,.264]]){
  ball(honey,x,.086,.09,w,h,.083,wood)
 }
 for(let j=0;j<26;j++){
  const u=(j-12.5)*.0292
  const w=(Math.abs(u)<.129?.096:.159)
  for(const s of B)box(iron,u,.086+w*.322*s,.124,.011,w*.52,.022,tar,0,0,.42*s)
 }
 const head=group('Press carriage',0,.38,.15,press)
 parent=head
 box(glaze,0,0,0,.226,.139,.214,metal)
 rod(brass,0,-.082,0,.087,.083)
 box(ochre,0,-.126,0,.183,.039,.148,matte)
 marker(warm,0,0,.127,.067,lamp)
 path(brass,.027,[[0,0,.118],[.081,.167,.268],[.081,.256,.283]])
 ball(port,.081,.284,.283,.091,.091,.091,enamel)
 const buttons=['HEEL','ARCH','TOE'].map((word,i)=>{
  const button=group(word,(i-1)*.344,-.186,.347,press)
  button.userData.index=i
  parent=button
  const m=shine('Die / '+word)
  corner(brass,0,0,0,.31,.147,.118,.026,metal)
  box(ink,0,0,.067,.266,.112,.021,metal)
  type(word,gold,0,0,.081,.062,m)
  return {button,m}
 })
 const dryer=station(5,'Drying cabinet')
 parent=dryer
 corner(teal,0,.167,.014,1.27,.952,.541,.054)
 corner(iron,-.11,.173,.286,.934,.771,.044,.058,metal)
 box(ink,-.112,.176,.313,.859,.669,.021,tar)
 for(let i=0;i<5;i++){
  const x=-.463+.174*i
  path(warm,.013,[[x,-.118,.337],[x,.413,.337],[x+.067,.413,.337],[x+.067,-.118,.337]],orangeLight)
 }
 for(const s of B)glove(-.114+s*.135,.231,.398,0xc87c39,s)
 // Hide the wet pair behind the metal shutter while the air is cold.
 leftShoe(dryer,-.09,-.137,.412,1.053,0x713521)
 for(const s of B)box(steel,-.114,.178+s*.337,.456,.919,.026,.414,metal)
 const shutter=group('Dryer shutter',-.114,.514,.618,dryer)
 parent=shutter
 box(glaze,0,-.332,0,.923,.666,.019,metal)
 for(let i=0;i<7;i++)box(ink,0,-.146-i*.056,.012,.77,.023,.014,metal)
 box(brass,0,-.593,.023,.323,.036,.041,metal)
 parent=dryer
 marker(flame,.477,.317,.316,.115,orangeLight)
 type('DRY',cream,.477,.455,.297,.071,light)
 slats(iron,.482,-.078,.303,.221,9,.026)
 const condensation=group('Cold glass',0,0,0,dryer)
 parent=condensation
 for(let i=0;i<28;i++)add(small,glass,cold,.827*rand()-.53,.46-rand()*.57,.632,.012,.012+rand()*.055,.013)
 const claims=station(6,'Claim window')
 parent=claims
 box(oak,0,.176,-.075,1.436,.937,.448,wood)
 box(iron,0,.246,.158,1.299,.692,.044,metal)
 for(const s of B){
  rod(brass,.662*s,.217,.203,.065,.798)
  box(ochre,0,.241+s*.351,.221,1.391,.051,.114,wood)
 }
 type('TICKETS',ivory,0,.458,.199,.117,light)
 for(let j=0;j<7;j++)claim((j-3)*.17,.209,.211)
 const curtain=group('Claim curtain',-.614,.506,.291,claims)
 parent=curtain
 for(let j=0;j<19;j++){
  box(j%2?plum:port,j*.067,-.29,(j%2)*.029,.072,.633,.059,cotton)
  box(ochre,j*.067,-.552,.016+(j%2)*.028,.072,.021,.059,cotton)
 }
 const drawer=group('Ticket drawer',0,-.201,.164,claims)
 parent=drawer
 box(ink,0,-.023,0,1.167,.128,.389,wood)
 box(honey,0,0,.194,1.237,.158,.045,wood)
 box(brass,0,0,.238,.301,.042,.053,metal)
 const receipt=group('Unclaimed ticket',0,.138,.186,drawer)
 parent=receipt
 claim(0,0,.039,.184)
 const landing=station(7,'Landing bell')
 parent=landing
 for(const s of B)box(iron,s*.716,-.391,-.149,.068,1.799,.078,metal)
 corner(iron,0,.042,-.053,1.546,.979,.281,.067,metal)
 corner(ink,0,-.218,.093,1.389,.341,.066,.038,enamel)
 box(brass,0,.458,.166,.088,.149,.243,metal)
 taper(brass,0,.225,.195,.276,.311,metal)
 rod(gold,0,.066,.195,.304,.041,metal)
 const clapper=group('Clapper',0,.149,.214,landing)
 parent=clapper
 rod(iron,0,-.076,0,.021,.146)
 ball(walnut,0,-.131,0,.079,.076,.079,wood)
 const colours=[warm,0xffbe4d,0x84bafe,0xff6236,jade]
 const notices=['FIRST SHIFT','CLAIM MADE','RETURNED','ON HOLD','PAIRED'].map((label,i)=>{
  const g=group(label,0,-.213,.148,landing)
  parent=g
  type(label,colours[i],0,0,0,.132,light)
  for(const s of B)box(colours[i],s*.614,0,0,.028,.259,.019,light)
  return g
 })

 const attendants=staff91(floors)
 const rain=own(new T.InstancedMesh(cube,shine('Salt spray',.258),211))
 rain.name='Market rain';rain.frustumCulled=false;root.add(rain)
 const wetRings=own(new T.InstancedMesh(rippleRing,ringShine,51))
 wetRings.name='Wet boards';wetRings.frustumCulled=false;root.add(wetRings)
 const lampR=poolLight('Ruth task light',floors[0],0xffcf9f,407.187,2.041,-16.465,1.244,3.332)
 const lampJ=poolLight('Jonah task light',floors[1],0xffcb8d,380.217,2.136,-16.338,1.917,3.619)
 const mobile=poolLight('Inspection',root,0xffdcbb,380,2.141,-15.907,4.313,5.364)
 const beacon=poolLight('Bell light',street,warm,419,1.19,-1.058,1.157,4.746)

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

 let disposed=false,indexWas=-1,changed=0,priorTime=-1
 function update(state={}){
  if(disposed)return
  state=state||{}
  const t=Number.isFinite(state.t)?state.t:0
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<8?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const level=state.level===1?1:0
  const height=(Number.isFinite(state.height)?pitch*fraction(state.height/pitch):pitch*level)||0
  const door=fraction(state.door),day=state.sky===2
  const wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  const dry=!!state.dry,returned=!!state.returned
  cabin.position.y=height
  const nearest=Math.round(height/pitch)
  const arrived=Math.abs(height-nearest*pitch)<.008
  for(const {x,s,k,leaf,level:id} of panels){
   const d=arrived&&(id===-1||id===nearest)?door:0
   leaf.position.x=x+s*((k+.5)*(1-d)/3+1.175*d)
  }
  for(const {dot,i} of indicators)dot.color.setScalar(i===nearest?1.817:.14)
  if(index!==indexWas||t<priorTime)changed=t
  const hit=t-changed
  const action=site===4&&hit<.63?sin(PI*hit/.63)**4:0
  head.position.x=(index-1)*.271
  head.position.y=.38-.099*action
  for(const [i,{button,m}] of buttons.entries()){
   m.color.setScalar(i===index?2.124:.211)
   button.position.z=i===index?.317-.013*action:.348
  }
  priorTime=t;indexWas=index
  outSlip.rotation.x=-.088+.083*sin(4.07*t)+.057*cos(6.07*t)
  runoff.visible=wet
  needle.rotation.z=wet?-.321+.026*sin(11.81*t):.663+.021*sin(4.821*t)
  for(let i=0;i<drops.length;i++){
   const h=(t*.994+i/3)%1
   drops[i].position.y=.701-.462*h*h
  }
  spreading.scale.setScalar(.021+((t*.994*3)%1))
  condensation.visible=!dry
  shutter.scale.y=dry?.103:1
  orangeLight.color.setScalar(dry?1.84+.14*cos(t*3.121):.143)
  drawer.position.z=returned?.137:.331
  curtain.scale.x=returned?.16:1.007
  receipt.visible=!returned
  for(const [j,g] of notices.entries())g.visible=j===decision
  clapper.rotation.z=site===7?sin(t*6.18)*.34:0
  attendants.update(t,{site,decision})
  beacon.color.setHex(colours[decision]);beacon.intensity=decision?1.971:.589
  lampR.intensity=wet?1.536:1.14
  lampJ.intensity=day?1.41:1.894
  const item=site<0?(level===1?4:1):site
  mobile.position.set(stops[item],floor(item)+2.003,outside(item)?-.937:-16.112)
  mobile.intensity=[2,3,7].includes(item)?.379:day?1.137:2.098
  mobile.color.setHex(item===5&&!dry?cold:item<3?0xc7e9ff:0xffd4ad)
  facade.color.setScalar(day?.79:1.536)
  lamp.color.setScalar(day?.697:1.669)
  glass.opacity=wet?.19:.131
  glassLight.opacity=wet?.373:.199
  stone.roughness=wet?.193:.537
  foam.position.set(390+.202*sin(.421*t),seaLevel+.012*sin(2.327*t),1.556+.18*sin(1.22*t))
  rain.visible=wetRings.visible=wet
  if(wet){
   o.rotation.set(.082,0,.143)
   for(let i=0;i<rain.count;i++){
    const h=(t*(.928+.08*(i%7))+.241*i)%1
    const x=358.155+(i*.61803%1)*63.341,z=-.827+(i*.20967%1)*4.963
    rain.setMatrixAt(i,axis(x+h*.233,6.827-h*6.767,z,.004,.113+.024*(i%5),.004))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(-H,0,0)
   for(let i=0;i<wetRings.count;i++){
    const size=.027+.159*((t*.992+i*.483)%1)
    wetRings.setMatrixAt(i,axis(358.116+(i*.618%1)*63.73,.014,-1.069+(i*.731%1)*2.139,size,size,1))
   }
   wetRings.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,index,decision,door,height,level,wet,dry,returned})
 }
 function dispose(){
  if(disposed)return
  disposed=true;attendants.dispose()
  root.removeFromParent();root.clear()
  for(const resource of pool)resource.dispose?.()
  pool.clear()
 }
 update();indexWas=-1
 return {root,update,dispose}
}

function staff91(floors){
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
 let seed=88219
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

 function character(cobbler,station,x,z){
  const name=cobbler?'Jonah Bell':'Ruth Finch'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=cobbler?'Cobbler':'Fishmonger'
  const chest=group(root,name+' / chest',0,cobbler?984:954)
  const head=group(chest,name+' / head',0,cobbler?631:598,cobbler?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=cobbler?0x72412f:0xdb9874,shade=cobbler?0x3c1f1d:0x854430
  const flush=cobbler?0xa85f42:0xd57456,tint=cobbler?0xc38357:0xffc698
  const hairBase=cobbler?0x332d29:0x742e1e,streak=cobbler?0xd6cfc1:0xe18743
  const jacket=cobbler?0x555849:0x163459,edge=cobbler?0x8c4f31:0x407890,coat=cloth
  const eyeshade=cobbler?0x352124:0x544335
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=cobbler?[
   [-121,1,47,42,36],[-116,22,81,18,1],[-107,49,96,9,-27],[-93,60,96,1,-49],
   [-67,70,91,1,-72],[-42,72,96,2,-89],[-21,78,94,1,-104],[0,75,88,-1,-108],
   [17,73,91,-4,-113],[43,72,87,-6,-109],[66,67,83,-9,-101],
   [88,59,68,-8,-86],[104,46,49,-9,-67],[119,21,20,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,52,89,0,-45],
   [-71,60,86,-1,-68],[-48,65,93,-2,-84],[-23,76,91,1,-98],[0,73,89,-1,-105],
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
   const w=abs(x),k=cobbler?1.364:1.055,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=cobbler?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(cobbler?6.31:3.5)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(cobbler?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(cobbler?16.8:20.5)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(cobbler?5.47:2.34)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=cobbler?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(!cobbler)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(cobbler?6:4)+(cobbler?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(cobbler?3:1);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(cobbler)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(cobbler?8:25);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(cobbler?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,cobbler?5.37:4.62,v)+(cobbler?.54:1.41)*q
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
     (v-.5)*(cobbler?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),cobbler?0x5b4b3d:0x653225,.87+.19*random()]
   },s<0)
  }
  if(cobbler)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(cobbler?31.1:27.55),f=max(0,1-a*a)**.721
   const line=(cobbler?.116:1.763)*a*a+.7*a
   const y=line+mix(cobbler?-7:-8,(cobbler?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,cobbler?0x935447:0xbd7466,flush,shade,0x331a1b,shade,cobbler?0x62352c:0x9a443d,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(cobbler?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(cobbler){
   // Close silver curls. The beard emerges at the sideburns and
   // follows the jaw as it narrows to the chin, leaving the lips free.
   for(let row=0;row<6;row++)for(let i=0;i<22;i++){
    const u=(i+.38*(row%2))/22
    const q=scalp(u,(row+.33)/6)
    const h=6+random()*7
    ellipsoid(head,hair,dye(hairBase,streak,.18+.61*random()**2),
     q[0],q[1],q[2],h,h,h*.88,.29,7,4)
   }
   grid(head,hair,47,14,(u,v)=>{
    const a=u*2-1,y=mix(-124+77*a*a,-78+55*a*a,v)
    const x=a*profile(max(-115,y),1)*.972
    return [x,y,face(x,max(y,-111))+6+5*sin(v*PI),
     dye(hairBase,streak,.42+.49*random()),.61+.34*v]
   })
   for(const s of signs)for(let j=0;j<51;j++){
    const a=j/51,y=-73+45*a*a,x=s*a*profile(y,1)*.892
    const mid=y-23,base=y-51+16*a*a
    const q=s*a*profile(max(mid,-110),1)*.876
    tube(head,hair,dye(hairBase,streak,.49+.51*random()),[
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
   // A copper side part, twisted into a knot behind the right ear.
   ellipsoid(head,hair,hairBase,55,21,-107,54,47,43,.22)
   for(let j=0;j<27;j++){
    const a=TAU*j/27
    tube(head,hair,dye(hairBase,streak,random()*.467),path(11,t=>{
     const angle=a+t*.987
     return [55+53*sin(angle)*sin(t*PI),21+47*cos(angle)*sin(t*PI),-107+43*cos(t*PI)]
    }),t=>1+4.71*sin(t*PI),11,5)
   }
   for(const s of signs)for(let j=0;j<23;j++){
    const u=.462+s*(.021+.0173*j)
    const a=scalp(u+.056*s,.022)
    const d=[a[0]*1.05,a[1]-12-9*random(),a[2]]
    tube(head,hair,dye(hairBase,streak,.57*random()),[d,a,scalp(u+.013*s,.163),
     scalp(u-.061*s,.491),scalp(u-.099*s,.817),scalp(u,.982)],t=>.54+6.59*sin(t*PI)**.62,15,5)
   }
   for(const s of signs){
    for(let j=0;j<6;j++){
     const k=j*6
     tube(head,hair,dye(hairBase,streak,.57*random()),[[s*59,74-k,75],[s*(77+j),24,44],
      [s*71,-28,36],[s*83,-64-k,28-k],[s*74,-82-k,39-k]],t=>.28+4.83*(1-t),18,4)
    }
    loop(head,steel,brass,t=>[s*73+7*sin(TAU*t),-37+11*cos(TAU*t),7],1.39,13)
   }
  }
  const high=cobbler?984:954
  for(const s of signs){
   const X=s*95
   form(root,cloth,cobbler?0x323839:0x152f43,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[cobbler?188:166,79,82,1,X],[cobbler?195:171,53,57,0,X]],.01,22)
   for(const h of [32,cobbler?168:142])
    form(root,rubber,cobbler?brown:0x525c63,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  if(cobbler){
   // Hand-oiled hide, edge piping, stitched pocket and a steel awl.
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
   ellipsoid(chest,cloth,0x388386,0,402,68,91,82,82)
   tube(chest,cloth,edge,[[0,-158,146],[0,139,141],[0,298,167]],6)
   for(const s of signs){
    tube(chest,cloth,edge,[[0,288,167],[s*73,388,143],[s*85,414,116],[s*55,491,12]],12)
    tube(chest,cloth,0x9ac6ca,[[s*13,235,160],[s*37,336,167],[s*66,421,137],[s*66,482,52]],5.9)
   }
   for(let j=0;j<5;j++)ellipsoid(chest,steel,brass,0,-113+77*j,j<4?147:143,7,7,5)
  }
  let badge
  if(!cobbler){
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
   if(!cobbler)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=cobbler?.291:2.48
  function pose(t,p){
   const listening=p.site===(cobbler?3:2)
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
   head.rotation.y=.073*sway+(-1)*(listening?.348:.602)
   if(badge)badge.rotation.z=.03*sway
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(cobbler?.69:.39):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const ruth=character(false,floors[0],407.67,-17.126)
 const jonah=character(true,floors[1],380.67,-17.126)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){ruth.pose(t,p);jonah.pose(t,p)},
  dispose(){
   ruth.root.removeFromParent()
   jonah.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
