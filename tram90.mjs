// The Back Row. Metres from the old quay join. The two moving
// inspections and Evelyn's portrait share the car's absolute X datum.
import * as T from 'three'
export const origin90=[232,.155,10.34]
const position=x=>Number.isFinite(x)?Math.max(264,Math.min(344,x)):264
const world=(x,y,z)=>[origin90[0]+x,origin90[1]+y,origin90[2]+z]
const shot=(eye,target,width,height)=>({eye:world(...eye),target:world(...target),width,height})
export function views90(i,rail=264){
 const x=position(rail)
 switch(i){
  case 0:return shot([261.08,1.542,-.111],[261,1.26,-1.794],1.191,1.046)
  case 1:return shot([x-2.904,1.461,2.748],[x-3,1.151,3.972],.827,.716)
  case 2:return shot([x+2.577,1.322,2.53],[x+3,.898,4.08],1.286,1.219)
  case 3:return shot([303.086,1.568,-.101],[303,1.272,-1.795],1.349,1.245)
  case 4:return shot([336.038,1.521,-9.363],[336,1.24,-10.766],1.483,1.046)
  case 5:return shot([350.068,1.593,-9.409],[350,1.181,-10.791],1.261,.953)
  case 6:return shot([356.106,1.578,-.044],[356,1.477,-1.869],1.89,1.248)
  default:return null
 }
}
export function portraits90(i,rail=264){
 if(i===1)return shot([position(rail)-3.083,1.643,2.642],[position(rail)-3.311,1.414,4.143],1.416,1.038)
 if(i===5)return shot([350.136,1.684,-9.007],[350.389,1.389,-10.706],1.767,1.314)
 return null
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

export function tram90(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='The Back Row';root.position.set(...origin90)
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
 let parent=root,seed=198790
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
 seed=198790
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

 const car=group('Cameo tram',264),pier=group('Seafront'),cameo=group('The Cameo')
 const wheels=[],leaves=[],wipers=[],loops=[],vanes=[],reels=[],slides=[]
 const tyres=surface('Cut rubber',.843), burgundy=0x842d32, maroon=0x501f2c,
 caramel=0xd59b59, shell=0xd8c8a1, lagoon=0x245662, charcoal=0x24282a,
 lilac=0xb69af2, flame=0xfa5e37, jade=0x74f1b7
 const route=shine('Destination blind'),headlamp=shine('Sealed beams'),brake=shine('Stop lens'),
 amber=shine('Cameo marquee'),sign=shine('Shop lamps'),
 bridge=shine('Platform lights'),answer=shine('Hanging screen')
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

 const white=0xffffff,night=0x192a41,petrol=0x14525a,claret=0x682333,cherry=0xac3432
 const ringlet=own(new T.TorusGeometry(.5,.055,4,15))
 const fineLoop=(c,x,y,z,d,m=metal,...a)=>add(ringlet,m,c,x,y,z,d,d,d,...a)
 const bead=own(new T.SphereGeometry(.5,6,4))
 const lamp=(c,x,y,z,r,m=light)=>add(bead,m,c,x,y,z,r,r,r)
 const steelTint=0x779198
 const mark=(i,name,x,y,z,p=car)=>target(name,i,p,x,y,z,p===car?PI:0)
 function zigzag(c,x,y,z,w,h,m=metal){
  for(const s of B)for(let k=-1;k<=1;k++)line(c,.017,x+.061*s,y+k*h*.28,z,x+w*.473*s,y+(k+.49)*h*.28,z,m,true)
 }


 // Streamlined double-ended carriage. The roof, bumper and prow use
 // separate section profiles so the windows stay clear of the aisle.
 const body=group('Electric saloon',0,0,3.325,car)
 parent=body
 loft(body,'Sill',paint,[[-.41,5.22,1.057,.224,ink],[-.327,5.419,1.188,.229,steel],
  [-.177,5.49,1.276,.291,maroon],[-.096,5.483,1.284,.297,claret],[-.011,5.477,1.284,.311,petrol]])
 loft(body,'Rolled rain gutter',paint,[[2.341,5.406,1.252,.369,petrol],[2.387,5.471,1.302,.326,brass],
  [2.438,5.482,1.311,.348,shell],[2.567,5.369,1.276,.374,cream],
  [2.693,5.221,1.064,.41,plaster],[2.741,5.087,.877,.467,steel]])
 box(iron,0,-.167,0,10.761,.291,2.397,metal)
 box(steelTint,0,-.016,0,10.734,.032,2.437,enamel)
 box(iron,0,2.467,0,10.47,.198,2.426,metal)
 box(cream,0,2.373,0,10.381,.034,2.307,enamel)
 box(steel,0,2.645,0,10.21,.19,1.838,metal)
 for(const s of B){
  const z=s*1.243
  for(const side of B){
   const x=3.021*side
   box(petrol,x,.416,z,4.039,.832,.093,enamel)
   box(brass,x,.252,s*1.293,4.038,.037,.015,metal)
   box(shell,x,.697,s*1.291,4.041,.133,.012,enamel)
   box(iron,x,.851,z,4.039,.06,.115,metal)
   box(cold,x,1.596,s*1.236,4.023,1.442,.018,window)
   box(silver,x,2.017,z,4.035,.039,.102,metal)
   box(petrol,x,2.309,z,4.037,.133,.096,enamel)
   for(let i=0;i<5;i++){
    const X=side*(1.044+.99*i)
    box(ink,X,1.592,z,.067,1.482,.098,metal)
    box(brass,X,1.596,s*1.295,.015,1.432,.014,metal)
    if(i<4){
     box(cream,X+.489*side,2.111,s*1.204,.186,.021,.06,metal)
     box(warm,X+.489*side,2.298,s*1.296,.69,.017,.019,light)
    }
   }
   for(const h of [.162,.416,.618])box(iron,side*4.217,h,s*1.298,1.072,.018,.008,metal)
   for(let n=0;n<5;n++)box(glaze,side*4.217,.451+.031*n,s*1.303,.812,.014,.009,metal)
   const r=3.367*side
   box(iron,r,2.793,.446*s,2.044,.161,.732,metal)
   box(glaze,r,2.903,.446*s,1.926,.109,.651,metal)
   for(let n=0;n<12;n++)box(steel,r-.841+n*.152,2.984,.446*s,.067,.052,.561,metal)
  }
  // End caps, quarter lights, route box and two mechanically linked wipers.
  parent=orient('Cab end '+s,body,s*5.246,0,0,H*s)
  box(claret,0,.307,.109,1.985,.891,.136,enamel)
  box(iron,0,.869,.097,1.984,.234,.11,metal)
  box(cream,0,.706,.174,2.023,.123,.038,enamel)
  box(steel,0,-.058,.134,2.108,.173,.194,metal)
  box(ink,0,.082,.171,1.998,.06,.128,tyres)
  box(cold,0,1.599,.127,1.933,1.284,.032,window,-.041)
  box(steel,0,1.584,.127,.045,1.341,.079,metal,-.041)
  box(ink,0,2.149,.068,1.857,.296,.076,metal)
  type('CAMEO',warm,0,2.169,.118,.181,route)
  zigzag(gold,0,.394,.206,.783,.318)
  for(const k of B){
   box(iron,k*.947,1.593,.129,.081,1.36,.097,metal,-.037)
   disc(ink,k*.746,.391,.181,.282,.062,tyres)
   disc(s===1?cold:flame,k*.746,.391,.216,.205,.031,s===1?headlamp:brake)
   halo(s===1?cold:flame,k*.746,.391,.25,.708,.757)
  }
  parent=body
  for(const k of B){
   box(claret,s*5.191,.381,k*1.123,.412,.937,.131,enamel,0,-s*k*.56)
   box(cold,s*5.164,1.61,k*1.112,.488,1.422,.027,window,0,-s*k*.678)
   box(shell,s*5.186,.706,k*1.123,.427,.139,.134,enamel,0,-s*k*.56)
   const w=group('Wiper '+s+'/'+k,s*5.448,.994,k*.426,body)
   wipers.push(w);parent=w
   box(ink,0,.311,0,.023,.636,.018,metal)
   box(charcoal,0,.687,0,.029,.646,.031,tyres)
   parent=body
  }
  // Pantograph springs and twin polished contact shoes.
  const u=.476*s
  for(const X of [-.63,.63]){
   rod(brass,X,2.883,u,.159,.273)
   for(let j=0;j<4;j++)rod(cream,X,2.783+j*.062,u,.197,.016,enamel)
  }
  box(steel,0,3.049,u,1.515,.11,.061,metal)
  line(ink,.077,.55,3.08,u,-.881,3.669,u,metal,true)
  line(steel,.034,.426,3.079,u,-.999,3.674,u)
  line(ink,.069,-.944,3.675,u,.089,4.262,u,metal,true)
  line(brass,.029,-.816,3.709,u,.41,4.258,u)
  rod(iron,-.943,3.669,u,.144,.096,metal,H)
  box(brass,.224,4.291,u,.612,.052,.052,metal)
  box(brass,0,2.149,s<0?-1.065:1.064,10.193,.028,.032,metal)
  for(let j=-4;j<=4;j++){
   box(iron,j*1.14,2.32,s*.772,1.045,.063,.297,metal)
   box(cream,j*1.14,2.273,s*.772,.931,.04,.167,light)
  }
 }
 box(petrol,0,.427,1.243,2.003,.851,.089,enamel)
 box(cream,0,.706,1.29,2.003,.133,.008,enamel)
 box(cold,0,1.586,1.243,2.002,1.496,.023,window)
 box(brass,0,2.05,1.219,2.034,.048,.093,metal)
 box(iron,0,2.216,-1.243,2.008,.262,.105,metal)
 box(warm,0,2.172,-1.304,1.958,.028,.022,route)
 for(const s of B){
  const leaf=group(s<0?'West leaf':'East leaf',s*.5,0,-1.274,body)
  leaves.push({s,leaf});parent=leaf
  box(petrol,0,.286,0,.989,.573,.067,enamel)
  box(shell,0,.534,0,.993,.066,.079,enamel)
  box(cold,0,1.338,0,.918,1.573,.034,glass)
  for(const k of B)box(ink,k*.461,1.049,0,.078,2.096,.088,metal)
  box(iron,0,1.146,0,.961,.095,.077,metal)
  box(gold,0,1.149,-.043,.939,.019,.013,metal)
  box(brass,-s*.416,1.069,-.047,.02,1.869,.016,light)
 }
 parent=car
 box(steel,0,-.057,1.867,2.088,.112,.831,metal)
 box(caramel,0,.002,1.487,2.029,.004,.073,matte)
 for(let j=0;j<8;j++)box(iron,0,.002,1.571+.069*j,2.031,.004,.026,metal)
 for(const x of [-3.918,-2.819,2.819,3.918])for(const s of B){
  const wheel=group('Flanged wheel '+x+'/'+s,x,-.381,3.325+s*.901,car)
  wheel.scale.set(.682,.682,1)
  wheels.push(wheel);parent=wheel
  disc(ink,0,0,0,.768,.177,tyres)
  disc(steel,0,0,.091*s,.659,.071)
  disc(iron,0,0,.133*s,.489,.041)
  disc(brass,0,0,.161*s,.177,.041)
  for(let j=0;j<7;j++)rod(silver,.179*sin(j*tau/7),.179*cos(j*tau/7),.157*s,.039,.026,metal,H)
 }
 parent=car
 for(const s of B){
  for(const x of [-4.722,-1.211,1.214,4.756]){
   rod(brass,x,1.131,s<0?2.243:4.481,.042,2.263)
   for(const y of [.079,1.11,2.112])rod(iron,x,y,s<0?2.243:4.481,.056,.078)
  }
  for(const x of [-4.043,-3.172,-2.19,-1.032,.134,1.247,2.643,3.651,4.637]){
   if(s<0&&Math.abs(x)<1.244)continue
   const g=group('Grab loop',x,2.153,s<0?2.267:4.39,car)
   loops.push(g);parent=g
   box(honey,0,-.091,0,.028,.198,.019,tyres)
   fineLoop(pearl,0,-.247,0,.15,enamel)
   parent=car
  }
 }
 // Original west-facing saloon seats. The blue piping has been repaired
 // with red tape. Seat twelve is tagged separately for the inspection ray.
 function seat(g,special=false){
  parent=g
  box(iron,.109,-.581,.097,.201,.638,.317,metal)
  box(walnut,0,-.383,.073,.573,.128,.729,wood)
  box(night,-.022,-.293,.084,.537,.129,.68,cotton)
  box(night,.254,.017,.084,.141,.683,.686,cotton,0,0,-.057)
  for(const s of B){
   box(cherry,-.029,-.27,.084+.332*s,.509,.021,.019,enamel)
   box(cherry,.181,.066,.084+.328*s,.023,.562,.018,enamel,0,0,-.057)
   line(brass,.025,.303,.359,.084+.323*s,.239,.472,.084+.323*s)
  }
  box(brass,.241,.47,.084,.042,.037,.665,metal)
  for(let j=0;j<5;j++)box(lagoon,.178,.01,.084+(j-2)*.113,.018,.472,.014,cotton)
  if(special){
   box(ink,.244,.173,-.269,.186,.166,.021,metal)
   const plaque=orient('Seat plaque',g,.243,.174,-.285,PI)
   parent=plaque
   type('12',cream,0,0,.018,.098,light)
  }
 }
 for(const x of [-4.621,-2.127,-1.193,-.259,.675,1.609,4.091,4.951]){
  seat(orient('Seat '+x,car,x,.898,4.08,0))
 }
 const chair=mark(2,'Seat 12',3,.898,4.08)
 chair.rotation.y=0
 seat(chair,true)
 parent=chair
 // A low retaining arm originally kept the first folding cushion in place.
 box(walnut,0,0,-.008,.529,.044,.062,wood)
 box(brass,0,.022,-.008,.484,.013,.047,metal)
 const pocket=group('Silver glass',-.119,-.212,-.092,chair)
 pocket.rotation.x=-.37
 parent=pocket
 disc(cherry,0,0,0,.188,.022,enamel,0)
 disc(silver,0,.014,0,.162,.008,mirror,0)
 fineLoop(brass,0,.02,0,.171,metal,H)
 box(pearl,.014,.022,.011,.092,.003,.011,wash,0,.377)
 line(cherry,.024,.064,.002,.034,.142,.003,.109)
 parent=chair
 box(night,-.131,-.228,.023,.239,.025,.084,cotton,0,.156,-.017)
 box(cherry,-.127,-.21,-.016,.236,.012,.013,cotton,0,.156)
 parent=car
 for(const x of [-3.713,-2.393,-.483,1.218,3.068,4.66])reflect(warm,x,3.027,1.069,1.294)
 const saloon=poolLight('Reading lamp',car,0xffcd89,-2.974,2.088,3.037,4.27,4.738)
 const rear=poolLight('Window glare',car,0xcce8fd,3.331,2.097,3.128,3.712,4.433)


 // Flanged track runs below the boardwalk. Two breaks in the pier rail
 // coincide with the sliding leaves at the west and east stopping marks.
 parent=pier
 box(iron,308,-.338,0,100,.632,2.9,metal)
 box(0x313c44,308,-.833,3.391,100,.314,3.882,stone)
 for(let j=0;j<100;j++){
  const x=258.5+j
  box(j%3?glaze:steelTint,x,-.014,0,1,.028,2.9,stone)
  for(const s of B)box(s<0?ink:caramel,x,.002,s*1.182,.989,.004,.053,matte)
  box(walnut,x,-.65,3.365,.235,.057,2.461,wood)
  if(j%6===0){
   box(iron,x,-1.183,1.871,.731,1.031,6.61,metal)
   for(const z of [-1.114,4.457])rod(steel,x,-1.742,z,.457,1.745)
  }
 }
 for(const s of B){
  const z=3.325+s*.901
  box(ink,308,-.627,z,100,.091,.099,metal)
  box(silver,308,-.591,z,100,.033,.132,metal)
  box(iron,308,4.341,3.325+s*.476,99.961,.039,.031,metal)
 }
 function rail(z,start,end){
  const n=Math.ceil((end-start)/2.639)
  for(let i=0;i<=n;i++){
   const x=start+(end-start)*i/n
   box(iron,x,.544,z,.071,1.102,.064,metal)
   if(i%3===2)box(cold,x,1.081,z,.089,.073,.079,bridge)
  }
  for(const h of [.184,.733,1.1])box(h>1?steel:iron,(start+end)/2,h,z,end-start,.039,.041,metal)
 }
 rail(1.401,258.075,262.929)
 rail(1.401,265.071,342.929)
 rail(1.401,345.071,357.91)
 for(const [a,b] of [[258.071,260.081],[261.919,301.707],[304.293,329.965],[356.961,357.922]])rail(-1.395,a,b)
 for(const y of [.222,.702,1.057])box(brass,357.963,y,0,.061,.027,2.857,metal)
 for(const x of [264,344]){
  for(let k=0;k<18;k++)box(steel,x-.914+.108*k,.006,1.313,.027,.012,.103,metal)
  box(cream,x,.004,1.425,2.051,.007,.041,enamel)
 }
 for(let j=0;j<14;j++){
  const x=259.362+7.423*j
  box(iron,x,1.919,4.965,.111,5.1,.109,metal)
  box(steel,x,4.512,3.441,.129,.139,3.558,metal)
  line(glaze,.067,x,3.711,4.97,x,4.522,4.021,metal,true)
  for(const s of B)rod(cream,x,4.429,3.325+s*.476,.106,.162,enamel)
  box(cold,x,2.364,4.897,.149,1.631,.049,bridge)
  box(iron,x,4.353,1.838,.229,.162,.444,metal)
  box(warm,x,4.262,1.838,.198,.027,.394,light)
  reflect(j%2?cold:warm,x,.328,2.904,1.635)
  add(sheet,glassLight,cold,x,-.665,3.714,1.923,2.884,1,-H)
 }
 // Commercial windows have deep, individually occupied interiors rather
 // than a single emissive colour. Rows of smaller rooms sit above them.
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

 const avenue=group('Breakwater Avenue')
 parent=avenue
 for(const side of B)for(let j=0;j<8;j++){
  const x=265.421+j*12.183,z=side>0?22.747+rand()*5:-20.041-rand()*7
  const h=24.21+rand()*43.686,w=10.298+rand()*1.771
  box(white,x,h*.5-2,z,w,h,11.946,facades[(j+(side>0?2:0))%4])
  box(steel,x,h-1.944,z,w+.259,.474,12.169,metal)
  for(const s of B){
   box(iron,x+s*(w*.5-.083),h*.5-2,z-side*6,.251,h,.473,metal)
   if(j%3===1)box(side>0?lilac:cold,x+s*(w*.5-.083),h*.471,z-side*6.24,.064,h*.718,.011,sign)
  }
  for(let k=0;k<3;k++)box(ink,x,h*(.274+k*.18),z-side*5.971,w,.193,.894,metal)
  box(glaze,x,h-.816,z,3.777,2.214,4.293,metal)
  rod(steel,x,h+1.4,z,.058,3.422)
  rod(flame,x,h+3.18,z,.154,.195,brake)
 }
 const marketLight=shine('Fish market lighting')
 const names=['PILOT HOUSE','SEA GLASS','CAFE','LATE ROOMS','SHELTER','SAIL REPAIR','WEST MARKET','BREAD','FISH MARKET']
 for(let i=0;i<9;i++){
  const x=262.116+7.994*i,z=-3.412-rand()*2.712
  const top=6.218+rand()*8.34,tone=[petrol,claret,blue,sea][i%4]
  box(white,x,top*.5+3.517,z-3.768,7.844,top,7.51,facades[(i+1)%4])
  box(tone,x,1.289,z-3.791,7.924,4.884,7.554,enamel)
  for(const s of B){
   box(iron,x+s*3.804,1.611,z+.064,.266,4.161,.271,metal)
   box(brass,x+s*3.804,1.611,z+.209,.037,4.17,.033,metal)
   for(let k=0;k<2;k++){
    const u=x+s*(1.492+1.331*k)
    box(ink,u,1.382,z+.066,1.313,2.448,.144,metal)
    box(i%2?cold:warm,u,1.382,z+.149,1.166,2.252,.024,wash)
    for(let n=0;n<5;n++)box(k===0?caramel:glaze,u,.664+n*.301,z+.166,1.19,.048,.056,metal)
    box(i%2?jade:warm,u,2.598,z+.187,1.242,.093,.118,i===8?marketLight:sign)
   }
  }
  box(glaze,x,1.241,z+.122,1.537,2.59,.173,metal)
  box(ink,x,1.667,z+.213,1.216,1.352,.016,enamel)
  box(brass,x+.532,1.113,z+.237,.044,.397,.043,metal)
  box(ink,x,3.257,z+.143,7.308,.877,.459,metal)
  type(names[i],i%3?warm:jade,x,3.254,z+.397,.51,i===8?marketLight:sign)
  halo(i%2?warm:cold,x,3.264,z+.425,6.985,1.118)
  box(tone,x,2.98,z+.677,7.661,.07,1.199,metal,.183)
  for(let k=0;k<17;k++)box(k%2?cream:tone,x+(k-8)*.444,2.837,z+1.22,.433,.212,.077,enamel)
  if(i===8){
   box(steel,x,.478,z+.631,4.671,.942,.843,metal)
   box(cold,x,1.003,z+.631,4.625,.131,.796,marketLight)
   for(let n=0;n<11;n++){
    const u=x+(n-5)*.397
    ball(n%3?silver:steel,u,1.117,z+.677,.22,.139,.537,metal,0,.214)
    box(mint,u-.049,1.118,z+.448,.222,.089,.097,metal,0,.377)
   }
  }
  for(let k=0;k<2;k++){
   const y=4.833+3.164*k
   box(steel,x,y,z+.376,6.298,.153,.892,metal)
   for(let q=0;q<11;q++)box(iron,x+(q-5)*.606,y+.382,z+.792,.051,.677,.051,metal)
   box(steel,x,y+.72,z+.788,6.174,.039,.044,metal)
   box(steel,x,y+.39,z+.788,6.174,.023,.034,metal)
  }
 }
 for(let j=0;j<12;j++){
  const x=262.32+8.033*j,z=10.27+rand()*2.287
  if(j===4||j===5||j===6||j===7)continue
  const h=4.344+rand()*6.281
  box(white,x,h*.5-1,z+2.989,7.581,h,5.937,facades[j%4])
  for(let q=0;q<5;q++){
   box(j%2?maroon:lagoon,x+(q-2)*1.451,1.237,z,1.365,2.993,.389,enamel)
   box(ink,x+(q-2)*1.451,1.216,z-.207,1.012,1.663,.057,metal)
   box(q%2?warm:cold,x+(q-2)*1.451,1.981,z-.246,.929,.071,.059,sign)
  }
  box(steel,x,2.799,z-.481,7.727,.211,1.531,metal)
 }
 // At the sea cut the low roofs give way to fixed fishing derricks
 // and a white signal tower. Its light turns behind the wire.
 box(deep,306,-2.241,12.41,99,.31,30.121,enamel)
 for(let i=0;i<83;i++)add(sheet,glassLight,i%3?cold:warm,293+rand()*31,-2.069,5.5+rand()*12,rand()*1.211,.148,1,-H)
 for(const x of [292.271,315.221]){
  for(const s of B)line(rust,.372,x+2.53*s,-1.94,12.96,x,10.618,12.962,metal,true)
  line(orange,.373,x,9.773,12.944,x+7.223,13.918,9.879,metal,true)
  line(iron,.059,x+7.218,13.901,9.872,x+7.218,3.443,9.872)
  box(steel,x,7.491,12.96,3.264,1.011,1.421,metal)
  box(warm,x,7.692,12.231,2.66,.264,.081,light)
 }
 const beacon=group('Harbour lantern',303,10.448,12.639,avenue)
 for(let i=0;i<5;i++)rod(i%2?claret:shell,303,-.857+i*2.316,12.639,3.714-i*.49,2.348,enamel)
 disc(ink,303,9.705,12.639,2.89,.267,metal,0)
 rod(cream,303,10.416,12.639,1.453,1.358,enamel)
 taper(rust,303,11.35,12.639,2.29,.568,metal)
 parent=beacon
 box(warm,0,0,-.782,.91,.631,.17,light)
 halo(warm,0,0,-.89,3.912,2.461)


 // The Cameo. A single open public hall with a shallow sloping
 // acoustic ceiling above the rows of warm bulbs. The central wall is
 // held clear for projection. Both actual counters sit behind the trim.
 const house=shine('House lights')
 const stage=shine('Stage footlights')
 const marquee=group('The Cameo marquee',343,4.074,-1.522,cameo)
 parent=cameo
 box(iron,343,-.69,-6.325,26,1.337,9.75,metal)
 box(maroon,343,-.011,-6.325,26,.022,9.75,cotton)
 box(0xffffff,343,11.479,-6.369,25.653,11.143,9.568,facades[3])
 box(steel,343,17.089,-6.373,26,.264,9.71,metal)
 box(ink,343,5.693,-6.332,26,.64,9.737,metal)
 box(walnut,343,5.331,-6.345,25.87,.099,9.432,wood)
 box(ink,343,2.722,-11.137,25.972,5.466,.121,tyres)
 box(claret,343,1.269,-11.046,10.367,2.538,.029,cotton)
 for(const s of B){
  const side=343+12.912*s
  box(walnut,side,2.668,-6.328,.166,5.343,9.742,wood)
  box(claret,side-s*.091,2.856,-6.483,.042,3.817,9.097,cotton)
  for(let j=0;j<7;j++){
   const z=-2.491-j*1.281
   box(brass,side-.136*s,1.077,z,.031,1.992,.024,metal)
   box(iron,side-.123*s,2.486,z,.093,.731,.207,metal)
   rod(warm,side-.218*s,2.497,z,.151,.606,house)
   reflect(warm,side-.817*s,z,1.237,.813)
  }
  // Pair of heavy side panels around the entrance, open at all times.
  const u=343+s*7.078
  box(lagoon,u,.659,-1.612,11.833,1.318,.273,enamel)
  box(glaze,u,3.916,-1.612,11.833,3.07,.266,metal)
  box(cold,u,1.793,-1.539,11.761,1.52,.093,glass)
  for(const y of [.532,.733,1.099,2.316])box(brass,u,y,-1.479,11.833,.059,.051,metal)
  for(let i=0;i<8;i++)box(iron,343+(1.32+1.623*i)*s,1.748,-1.659,.122,1.417,.28,metal)
  box(brass,343+s*1.234,1.442,-1.696,.144,2.886,.41,metal)
  box(cream,343+s*1.244,1.399,-1.48,.064,2.786,.043,house)
  for(const z of [-2.53,-6.177,-9.752]){
   box(brass,343+6.963*s,5.262,z,11.878,.041,.071,metal)
   for(let j=0;j<3;j++){
    const x=343+s*(2.668+4.128*j)
    rod(brass,x,4.871,z,.038,.824)
    disc(ink,x,4.471,z,1.104,.097,metal,0)
    disc(warm,x,4.357,z,.979,.167,house,0)
    disc(brass,x,4.232,z,.685,.084,metal,0)
    disc(cream,x,4.154,z,.617,.101,house,0)
    reflect(warm,x,z,2.087,1.968)
   }
  }
  for(const x of [343+s*5.374,343+s*10.718]){
   box(ink,x,5.077,-1.726,.672,10.157,.382,metal)
   for(const n of [-1,0,1])box(n===0?warm:cherry,x+n*.192,5.531,-1.513,.079,9.028,.06,n===0?amber:enamel)
  }
  for(const y of [4.821,6.889,9.773])box(ink,343+s*7.924,y,-1.806,4.41,.349,.506,metal)
  // Velvet curtains with two bands of gilded braid.
  for(let i=0;i<8;i++){
   const x=343+s*(3.453+i*.166)
   rod(i%2?burgundy:claret,x,2.41,-10.893,.23,4.82,cotton)
   for(const y of [1.362,1.436])rod(brass,x,y,-10.891,.243,.034,metal)
  }
  box(steel,343+s*3.121,2.633,-10.883,.124,3.688,.186,metal)
  box(cream,343+s*3.122,2.663,-10.772,.033,3.641,.033,stage)
  for(const x of [343+6*s,343+9.288*s]){
   box(warm,x,4.043,-10.943,.065,1.381,.044,house)
   halo(warm,x,4.041,-10.86,1.129,2.166)
  }
  for(const dx of [1.093,1.247,1.583])box(brass,343+s*dx,.003,-6.523,.049,.006,8.926,metal)
 }
 box(claret,343,3.964,-1.649,2.313,2.631,.244,enamel)
 box(iron,343,2.741,-1.042,6.656,.236,1.199,metal)
 for(const z of [-.68,-1.24])for(let k=0;k<18;k++)lamp(warm,339.997+k*.352,2.599,z,.103,house)
 box(ink,343,2.676,-10.981,6.247,3.866,.141,tyres)
 box(claret,343,4.648,-10.89,8.618,.566,.258,cotton)
 for(let j=0;j<13;j++)box(brass,339.232+j*.628,.719,-10.933,.121,.14,.139,metal)
 parent=marquee
 box(ink,0,0,0,10.384,1.682,.477,metal)
 for(const s of B)box(brass,0,.759*s,.297,10.371,.061,.147,metal)
 type('THE CAMEO',cream,0,.013,.313,1.054,amber)
 for(const s of B){
  zigzag(gold,s*4.386,0,.329,1.148,.746)
  for(let j=0;j<37;j++)lamp(warm,-4.89+.272*j,.651*s,.339,.063,amber)
 }
 halo(warm,0,.006,.417,10.811,2.907)
 parent=cameo
 for(const x of [336,350]){
  const y=x===336?.836:.913
  box(ink,x,(y-.066)*.5,-10.51,4.558,y-.066,.547,metal)
  box(oak,x,y-.044,-10.506,4.61,.089,.618,wood)
  box(caramel,x,y,-10.504,4.603,.017,.6,matte)
  box(warm,x,y-.146,-10.209,4.503,.023,.036,stage)
  for(let j=0;j<22;j++)box(j%3?honey:oak,x-2.114+j*.201,(y-.208)*.5,-10.207,.143,y-.21,.048,wood)
  box(night,x,2.477,-10.956,3.86,.581,.089,enamel)
  type(x===336?'NEWSREEL':'TICKETS',warm,x,2.484,-10.89,.327,house)
  const q=x===336?1:-1
  rod(iron,x+q*.986,y+.034,-10.583,.306,.061)
  rod(brass,x+q*.986,y+.301,-10.583,.037,.517)
  taper(x===336?green:burgundy,x+q*.986,y+.527,-10.583,.422,.231,enamel)
  disc(warm,x+q*.986,y+.41,-10.583,.411,.023,house,0)
  shadow(x,.004,-10.419,4.791,1.361)
 }
 const reelLamp=poolLight('Inspection light',cameo,0xffcc7c,336,2.476,-9.776,4.658,5.191)
 const doorLamp=poolLight('Canopy glow',cameo,0xffac73,343,2.281,-.711,6.297,6.195)
 const usherLamp=poolLight('Counter glow',cameo,0xffc28b,350,2.63,-9.716,4.859,5.397)


 // Ticket watch at the west gate, with a dark ink platen and two hands.
 const clock=mark(0,'Pier ticket clock',261,1.26,-1.794,pier)
 parent=clock
 box(iron,0,-.729,-.139,.425,1.061,.335,metal)
 box(claret,0,-.322,-.041,.796,.317,.339,enamel)
 box(ink,0,-.278,.141,.443,.081,.042,tyres)
 box(cream,0,-.345,.194,.211,.117,.011,cotton,-.391)
 box(ink,0,.32,-.13,.598,.491,.101,metal)
 disc(iron,0,.11,.004,.744,.256,metal)
 disc(cream,0,.11,.151,.666,.052,cotton)
 loop(brass,0,.11,.178,.674)
 for(let i=0;i<60;i++){
  const a=tau*i/60
  box(i%5?steel:ink,.271*sin(a),.11+.271*cos(a),.181,i%5?.004:.012,i%5?.019:.049,.003,cotton,0,0,-a)
 }
 type('TICKETS',night,0,-.039,.188,.039,cotton)
 line(ink,.019,0,.11,.186,.103,.181,.186,metal,true)
 line(ink,.013,0,.11,.191,-.013,.332,.191,metal,true)
 const sweep=group('Sweep',0,.11,.196,clock)
 parent=sweep
 box(cherry,0,.096,0,.004,.245,.008,metal)
 disc(brass,0,0,.009,.041,.021)
 parent=clock
 for(const s of B)rod(brass,s*.346,.089,-.048,.051,1.054)
 box(lagoon,0,.623,-.037,1.596,.081,.581,enamel)
 box(warm,0,.57,.181,1.236,.021,.059,route)
 // A worn, working brass clipper. Its hand lever closes over a ticket.
 const punch=mark(1,'Conductor punch',-3,1.151,3.972)
 parent=punch
 box(ink,0,-.759,-.11,.201,.784,.206,metal)
 box(claret,0,-.286,-.042,.458,.197,.363,enamel)
 box(silver,0,-.166,-.041,.451,.054,.397,metal)
 box(brass,0,-.037,-.087,.326,.211,.162,metal)
 box(cream,0,-.116,.081,.207,.021,.291,cotton)
 box(rust,0,-.11,.162,.019,.017,.127,cotton)
 box(ink,0,-.068,.029,.248,.058,.104,metal)
 corner(brass,0,.043,.029,.273,.193,.107,.035,metal)
 disc(night,0,.049,.091,.119,.038,tyres)
 disc(gold,0,.049,.117,.053,.021,metal)
 const lever=group('Punch jaw',0,.076,.014,punch)
 parent=lever
 line(brass,.046,.056,-.023,0,-.157,.131,-.04)
 line(walnut,.078,-.147,.126,-.044,-.247,.178,-.049,wood)
 parent=punch
 for(let j=0;j<3;j++){
  const x=.17+j*.024
  fineLoop(brass,x,.019,-.035,.051,metal,0,H)
 }
 // Spinning sheet-metal flowers and a weathered nautical wind vane.
 const shrine=mark(3,'Wind shrine',303,1.272,-1.795,pier)
 parent=shrine
 box(steel,0,-.816,-.009,.922,.903,.311,metal)
 box(deep,0,-.316,-.003,1.157,.132,.397,enamel)
 for(const s of B){
  rod(brass,s*.523,.11,-.099,.048,.882)
  line(cherry,.05,s*.557,.509,-.11,0,.713,-.119,enamel,true)
 }
 for(let j=0;j<3;j++){
  const x=(j-1)*.351,h=j===1?.212:.03
  rod(steel,x,h*.5-.13,-.025,.019,.313+h)
  const vane=group('Tin vane '+j,x,h,.061,shrine)
  vanes.push(vane);parent=vane
  for(let k=0;k<6;k++){
   const a=k*PI/3,r=j===1?.121:.079
   box([caramel,mint,silver][(j+k)%3],r*sin(a),r*cos(a),.004,r*.679,r*1.14,.015,metal,.418,0,-a+.194)
  }
  disc(steel,0,0,.037,.062,.067)
  parent=shrine
  rod(cherry,x,-.202,.093,.087,.088,enamel)
  lamp(warm,x,-.139,.099,.043)
 }
 // Counterfoil dispenser, the dented return bell and a grease pencil.
 const tickets=mark(5,'Ticket counter',350,1.181,-10.791,cameo)
 parent=tickets
 corner(burgundy,-.119,-.053,.084,.462,.393,.294,.046,enamel)
 box(brass,-.119,-.081,.236,.389,.157,.037,metal)
 box(ink,-.119,-.088,.258,.302,.051,.027,tyres)
 for(let n=0;n<2;n++){
  box(n?caramel:cream,-.181+n*.123,-.142,.321,.109,.011,.181,cotton,.534)
  box(rust,-.181+n*.123,-.153,.344,.087,.017,.021,cotton,.534)
 }
 type('ADMIT',linen,-.119,.074,.236,.061,light)
 rod(ink,.229,-.239,.137,.233,.041,metal)
 ball(brass,.229,-.189,.137,.209,.146,.209,metal)
 rod(silver,.229,-.091,.137,.022,.074,metal)
 rod(brass,.229,-.059,.137,.077,.019,metal)
 line(red,.014,-.184,-.254,.404,.108,-.254,.475,enamel)
 // Twin reels, intermittent claw, film path and crank run on a common
 // spindle. The inspection window and auditorium use the same frames.
 const machine=mark(4,'Newsreel bench',336,1.24,-10.766,cameo)
 parent=machine
 box(ink,0,-.362,.112,1.176,.069,.421,metal)
 corner(lagoon,-.046,-.086,.018,.966,.552,.266,.061)
 corner(brass,-.091,-.063,.166,.744,.427,.061,.032,metal)
 corner(ink,-.091,-.063,.202,.709,.393,.027,.024,tyres)
 for(const s of B){
  const spool=group('Spool '+s,s*.27,.325,.061,machine)
  parent=spool
  reels.push(spool)
  disc(iron,0,0,-.016,.324,.077,metal)
  disc(charcoal,0,0,.019,.297,.043,tyres)
  loop(silver,0,0,.069,.318)
  for(let j=0;j<6;j++){
   const a=j*tau/6
   box(steel,.085*sin(a),.085*cos(a),.068,.036,.131,.021,metal,0,0,-a)
  }
  disc(brass,0,0,.073,.064,.038)
  parent=machine
  line(walnut,.017,.423*s,.311,.029,.301*s,.093,.032,metal,true)
 }
 for(const s of B)box(iron,s*.383,.001,.056,.034,.29,.039,metal)
 line(iron,.031,-.284,.486,.071,.272,.486,.071,metal,true)
 disc(ink,.399,.002,.145,.142,.076,metal)
 const crank=group('Hand crank',.399,.002,.216,machine)
 parent=crank
 box(brass,.062,0,0,.191,.036,.034,metal)
 disc(walnut,.149,0,.044,.066,.142,wood)
 parent=machine
 for(let i=0;i<3;i++)disc(i===0?cold:i===1?warm:cherry,.334+i*.058,-.189,.165,.033,.022,metal)
 const carriage=group('Frame pin',.334,-.229,.165,machine)
 parent=carriage
 box(cream,0,0,0,.037,.011,.024,light)
 const notice=mark(6,'Street screen',356,1.477,-1.869,pier)
 parent=notice
 for(const s of B){
  box(iron,s*.824,-.181,-.017,.073,2.591,.082,metal)
  rod(brass,s*.568,.655,.027,.023,.677)
 }
 box(petrol,0,.981,-.02,1.779,.109,.563,enamel)
 box(ink,0,0,0,1.521,.865,.087,metal)
 box(gold,0,0,.051,1.485,.822,.019,metal)
 box(night,0,0,.071,1.451,.782,.023,tyres)
 type('THE CAMEO',cream,0,.244,.101,.094,route)
 for(const s of B)box(cream,0,.137*s-.073,.092,1.29,.012,.012,answer)
 const notices=['FIRST SHOW','FULL REEL','SHOW CANCELLED','STILL ONLY','LIVE TONIGHT'].map((title,j)=>{
  const g=group(title,0,-.074,.117,notice)
  parent=g
  type(title,white,0,0,0,j===2?.106:.12,answer)
  return g
 })
 const tints=[0xd9904e,0xffce53,0xb33230,0x8dcbff,0x83ffca]


 // Three silent exposures. Draw directly into film stock in normalized
 // 480 x 256 coordinates. Brush strokes are tapered capsules or filled
 // ellipses, then the same grain and gate wear pass over all three.
 function frame(which){
  const w=480,h=256,rgba=new Uint8Array(w*h*4)
  const pigment=new Uint8Array(w*h)
  const shade=(x,y)=>Math.max(0,Math.min(255,Math.round(x*y)))
  function stroke(ax,ay,bx,by,d,ink,end=d){
   const m=Math.max(d,end),u=bx-ax,v=by-ay,n=u*u+v*v||1
   for(let y=Math.max(0,Math.floor(Math.min(ay,by)-m));y<=Math.min(h-1,Math.max(ay,by)+m);y++){
    for(let x=Math.max(0,Math.floor(Math.min(ax,bx)-m));x<=Math.min(w-1,Math.max(ax,bx)+m);x++){
     const t=clamp(((x-ax)*u+(y-ay)*v)/n)
     if((x-ax-u*t)**2+(y-ay-v*t)**2<=(d+(end-d)*t)**2)pigment[y*w+x]=ink
    }
   }
  }
  function oval(x,y,u,v,c){
   for(let j=Math.max(0,Math.floor(y-v));j<=Math.min(h-1,y+v);j++){
    const r=u*Math.sqrt(Math.max(0,1-((j-y)/v)**2))
    for(let i=Math.max(0,Math.round(x-r));i<Math.min(w,x+r);i++)pigment[j*w+i]=c
   }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const distance=Math.hypot((x-238)/327,(y-123)/234)
   pigment[y*w+x]=Math.round((which===0?189:which===1?71:201)*(1-distance*.47))
  }
  if(which===0){
   // Interior lines converge at an empty rear vestibule. Light from the
   // low horizon falls across the floor in receding parallelograms.
   for(let i=0;i<9;i++){
    const s=i%2?1:-1
    stroke(240,118,240+s*(41+52*(i>>1)),258,1,79,3)
   }
   for(const s of B){
    stroke(240,118,240+s*178,-6,1,44,9)
    stroke(240,118,240+s*329,66,2,54,21)
    stroke(240,118,240+s*348,133,4,41,26)
    for(let k=0;k<6;k++){
     const d=1.535**k,x=240+s*27*d,y=119+2*d
     stroke(x,119-11*d,x,y,3*d,228)
     stroke(x,119-11*d,x+7*d*s,y-11*d,2.1*d,219)
     stroke(x-4*s*d,117-12*d,x-4*s*d,117+15*d,1.19*d,40)
     stroke(x-14*s*d,y+2*d,x+6*d*s,y+d,2*d,68,5*d)
     stroke(x-13*s*d,y+4*d,x+7*d*s,y+4*d,1.31*d,42,3*d)
     stroke(x-13*s*d,y-5*d,x-14*s*d,y+3*d,1.61*d,38)
     if(s>0)stroke(240-4*d,118-12*d,240+4*d,118-12*d,1.35*d,248)
    }
   }
   stroke(240,102,240,131,13,42)
   stroke(240,100,240,122,8,223)
   stroke(240,94,240,143,1,79)
  }else if(which===1){
   // A small palm mirror caught low in the frame. Only the round tops
   // of three small fingers intrude on the pool of reflected light.
   stroke(16,28,443,210,13,29)
   stroke(60,227,369,54,3,95)
   stroke(304,162,383,234,14,151)
   oval(240,116,103,99,40)
   oval(241,116,99,96,181)
   oval(241,117,94,91,75)
   oval(242,117,87,85,207)
   oval(229,107,71,71,244)
   oval(193,68,23,12,255)
   for(const [x,y,r] of [[135,163,19],[170,146,21],[206,168,16]]){
    stroke(x-38,267,x,y,r+2,98,r)
    stroke(x-32,267,x+5,y+1,r*.69,152,r*.71)
    oval(x+1,y+2,r*.65,r*.62,192)
    stroke(x-13,y+24,x+5,y+27,.9,76)
   }
  }else{
   // Looking out to sea. A raised adult palm interrupts the handrail.
   for(let x=0;x<480;x++)for(let y=145;y<256;y++)
    pigment[y*w+x]=93+28*sin(x*.043+y*.519)
   oval(356,86,39,40,245)
   for(let k=0;k<3;k++)stroke(0,135+k*26,480,156+k*25,4,52)
   for(const x of [48,168,306,429])stroke(x,119,x,254,5,46)
   stroke(212,268,224,174,29,83,33)
   stroke(220,264,232,174,20,119,23)
   oval(236,136,49,62,96)
   oval(246,132,37,55,119)
   for(const [x,y,X,Y,r] of [[202,120,182,62,11],[222,107,216,36,12],[243,102,245,23,12],[264,107,279,42,11],[272,142,319,102,15]]){
    stroke(x,y,X,Y,r+1,89,r)
    stroke(x+4,y,X+4,Y,r*.71,137,r*.63)
    stroke(X+6,Y+2,X+7,Y+8,2,185)
   }
   stroke(220,108,251,140,2,78)
   stroke(251,140,241,164,2,78)
   stroke(204,125,226,127,2,78)
   stroke(206,171,248,179,2,74)
  }
  const grain=which===0?[1,.76,.53]:which===1?[.814,.914,1]:[1,.846,.649]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const j=(h-1-y)*w+x
   const edge=x<19||x>=w-19
   const perforation=(x<13&&x>5||x>w-14&&x<w-6)&&y%22<12
   const fade=clamp(1.14-.47*((x-236)/253)**2-.291*((y-127)/155)**2)
   const v=edge?perforation?126:11:pigment[y*w+x]*fade+(rand()-.5)*27+(x%137===9?21:0)
   for(let i=0;i<3;i++)rgba[4*j+i]=shade(v,grain[i])
   rgba[4*j+3]=255
  }
  const map=own(new T.DataTexture(rgba,w,h,T.RGBAFormat))
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  return map
 }
 for(const [j,name] of ['EMPTY AISLE','SILVER GLASS','TURNED PALMS'].entries()){
  const map=frame(j)
  const close=group(name,0,0,0,machine)
  const preview=shine(name+' glass');preview.map=map
  parent=close
  add(sheet,preview,white,-.091,-.056,.219,.666,.364,1)
  type(name,cream,-.071,-.305,.246,.036,light)
  const cinema=group('Screen / '+name,343,2.669,-10.883,cameo)
  const projection=shine(name+' projection');projection.map=map
  parent=cinema
  add(sheet,projection,white,0,0,.011,5.948,3.219,1)
  slides.push({cinema,close,projection})
 }


 const crew=crew90(car,cameo)
 const rain=own(new T.InstancedMesh(cube,shine('Salt rain',.287),242))
 rain.name='Sea squall';rain.frustumCulled=false;root.add(rain)
 const tracks=own(new T.InstancedMesh(cube,wash,71))
 tracks.name='Window tracks';tracks.frustumCulled=false;car.add(tracks)
 const slip=group('Clipped stub',0,-.148,.192,punch)
 parent=slip
 box(cream,0,-.082,.029,.156,.138,.008,cotton)
 for(let i=0;i<5;i++)disc(ink,-.058+i*.029,-.114,.035,.012,.006,tyres)
 const glint=group('Silver glint',-.136,-.181,-.119,chair)
 parent=glint
 box(cold,0,0,0,.052,.008,.009,bridge,0,0,-.542)
 const noticeLight=poolLight('Last showing',pier,0xffbe62,356,1.456,-1.287,1.217,3.627)
 parent=car
 for(const x of [-3.8,3.8]){
  add(sheet,shade,ink,x,-.674,3.325,3.188,2.871,1,-H)
  add(sheet,glassLight,cold,x,-.66,2.08,3.076,.971,1,-H)
 }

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


 let disposed=false,prior=-1,start,then
 function update(state={}){
  if(disposed)return
  state=state||{}
  const t=Number.isFinite(state.t)?state.t:0
  const speed=fraction(state.speed),rail=position(state.rail),door=fraction(state.door)
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<7?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const wet=state.wet===undefined?(state.sky??0)===0:!!state.wet,day=state.sky===2
  const lit=!!state.lit,boarded=!!state.boarded
  crew.update(t,{site,decision})
  car.position.x=rail
  for(const {s,leaf} of leaves)leaf.position.x=s*(.5+1.014*door)
  for(const wheel of wheels)wheel.rotation.z=-(rail-264)/.262
  for(const [j,g] of loops.entries())g.rotation.z=.017*sin(j*.392+t*1.443)+speed*(.084+.063*sin(t*2.873))
  for(const g of wipers)g.rotation.x=wet?.484*sin(4.163*t):.658
  for(const [j,vane] of vanes.entries())vane.rotation.z=(j===0?-1:1)*(t*(wet?2.137:1.233)*(1+j*.337)+.297*sin(1.163*t))
  beacon.rotation.y=.628*t
  sweep.rotation.z=-tau*((t%60)/60)
  slip.visible=boarded
  lever.rotation.z=boarded?.163+.217*Math.max(0,sin(3.174*t))**4:0
  glint.visible=site===2||lit
  glint.scale.x=1+.292*sin(2.958*t)
  if(index!==prior||then>t)start=t
  const turn=1-Math.exp(-7*(t-start))
  const angle=index*tau/3+.778*(turn-1)
  crank.rotation.z=-angle
  reels[0].rotation.z=angle*2.231;reels[1].rotation.z=angle*1.299
  carriage.position.x=.334+index*.058
  prior=index;then=t
  for(const [j,g] of slides.entries()){
   g.close.visible=j===index
   g.cinema.visible=lit&&j===index
   g.projection.color.setScalar(.906+.034*sin(t*73.7))
  }
  for(let i=0;i<notices.length;i++)notices[i].visible=i===decision
  answer.color.setHex(tints[decision]).multiplyScalar(decision===0?.624:1.715)
  noticeLight.color.setHex(tints[decision]);noticeLight.intensity=decision===0?.236:1.194
  marketLight.color.setScalar(lit?.128:1.837)
  amber.color.setScalar(lit?1.894:.211)
  house.color.setScalar(lit?1.322:.201)
  stage.color.setScalar(lit?1.527:.173)
  sign.color.setScalar(day?.741:1.421)
  bridge.color.setScalar(day?.917:1.339)
  headlamp.color.setScalar(day?.657:1.659)
  brake.color.setScalar(1.16-.44*speed)
  route.color.setScalar(day?.961:1.317)
  light.color.setScalar(day?.914:1.211)
  saloon.intensity=(day?2.012:4.333)+speed*1.427*Math.max(0,cos(rail*.826))
  rear.intensity=(site===2?5.419:3.972)+speed*.877*sin(rail*.731)
  reelLamp.intensity=lit?4.442:2.168
  usherLamp.intensity=lit?5.493:2.401
  doorLamp.intensity=lit?6.687:.837
  window.opacity=wet?.172:.123
  glass.opacity=day?.254:.152
  glassLight.opacity=wet?.384:.148
  stone.roughness=wet?.308:.536
  for(const m of facades)m.emissiveIntensity=day?.193:.832
  rain.visible=tracks.visible=wet
  if(wet){
   rain.position.x=site===0?261:site===3?303:site>3?348:rail
   o.rotation.set(-.106,0,.133+.282*speed)
   for(let i=0;i<rain.count;i++){
    const f=(t*(1.272+.037*(i%6))+i*.273)%1
    rain.setMatrixAt(i,axis((i*.618034%1-.5)*28-f*(.373+2.387*speed),7.243-f*7.187,i%2?4.938+(i*.471%1)*4.843:-1.196+(i*.391%1)*2.432,.004,.107+i%5*.023,.004))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(0,0,-.423*speed)
   for(let i=0;i<tracks.count;i++){
    const u=1.164+(i*.63748%1)*3.623
    tracks.setMatrixAt(i,axis((i%2?1:-1)*u,2.172-1.178*((i*.721+t*.194)%1),3.325+(i%4<2?-1:1)*1.241,.006,.119+.011*(i%3),.004))
   }
   tracks.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{rail,door,speed,wet,site,index,decision,boarded,lit})
 }
 function dispose(){
  if(disposed)return
  disposed=true;crew.dispose()
  root.removeFromParent();root.clear()
  for(const item of pool)item.dispose?.()
  pool.clear()
 }
 update();prior=-1
 return {root,update,dispose}
}

function crew90(car,cinema){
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

 function character(projectionist,station,x,z){
  const name=projectionist?'Lionel Finch':'Evelyn Brooks'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=projectionist?'Projectionist':'Conductor'
  const chest=group(root,name+' / chest',0,projectionist?991:916)
  const head=group(chest,name+' / head',0,projectionist?631:598,projectionist?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=projectionist?0xd18a6b:0x71402e,shade=projectionist?0x844737:0x391c1a
  const flush=projectionist?0xc97259:0xa85f49,tint=projectionist?0xf3b389:0xad7454
  const hairBase=projectionist?0x883a22:0x1c1719,streak=projectionist?0xe2ac83:0x937e73
  const jacket=projectionist?0x4b3038:0x104247,edge=projectionist?0x8e5d54:0xd7ad70,coat=cloth
  const eyeshade=projectionist?0x443228:0x352124
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=projectionist?[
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
   const w=abs(x),k=projectionist?1.08:1.342,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=projectionist?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(projectionist?6.31:3.5)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(projectionist?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(projectionist?22:14)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(projectionist?5.47:2.34)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=projectionist?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(!projectionist)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(projectionist?6:4)+(projectionist?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(projectionist?3:1);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(projectionist)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(projectionist?14:8);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(projectionist?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,projectionist?5.37:4.62,v)+(projectionist?.54:1.41)*q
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
     (v-.5)*(projectionist?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),projectionist?hairBase:0x392725,.87+.19*random()]
   },s<0)
  }
  if(projectionist)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(projectionist?28.8:30.74),f=max(0,1-a*a)**.721
   const line=(projectionist?.116:1.763)*a*a+.7*a
   const y=line+mix(projectionist?-7:-8,(projectionist?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,projectionist?0xb2645b:0xb87064,flush,shade,0x331a1b,shade,projectionist?0x854137:0x943f36,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(projectionist?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(projectionist){
   // Ginger hair thinned at the forehead and fading at the temples.
   for(const s of signs){
    for(let i=0;i<30;i++){
     const u=.5+s*(.106+i*.0129)
     const shade=dye(hairBase,streak,random()*.71)
     const p=scalp(u,.046),end=[p[0],p[1]-11-random()*13,p[2]-1.623]
     tube(head,hair,shade,[end,p,scalp(u+.045*s,.312),scalp(u+.074*s,.701),scalp(u,.941)],
      t=>.28+4.52*sin(t*PI)**.66,12,4)
    }
    for(let i=0;i<17;i++){
     const u=i/17,x=1+u*23,y=-49-u*4
     tube(head,hair,dye(hairBase,streak,random()*.62),
      [[s*x,y,face(s*x,y)+1],[s*(3+x),y-5,face(s*(x+3),y-5)+4],
       [s*(8+x),y-11-u*7,face(s*(x+8),y-11-u*7)+2]],t=>.3+1.6*sin(PI*t),6,4)
    }
    for(let i=0;i<9;i++){
     const x=s*(53+random()*14)
     tube(head,hair,dye(hairBase,streak,.44+random()*.44),[[x,-48,56],[x*.89,-82,54],[x*.8,-94,51]],2.2,8)
    }
    stroke(s,t=>[14+t*28,-19-4.28*sin(t*PI),.651],dye(shade,colour,.45),.65)
   }
   for(let j=0;j<23;j++){
    const u=.414+.162*j/23
    tube(head,hair,dye(hairBase,streak,.37*random()),path(15,t=>scalp(u+.074*sin(t*PI),t)),t=>.7+3.66*sin(PI*t),14,4)
   }
  }else{
   // A row of brass and enamel tram wings above cropped pepper curls.
   for(let j=0;j<3;j++)for(let i=0;i<19;i++){
    const u=(i+.33*j)/19
    if(abs(u-.5)<.152)continue
    const p=scalp(u,.021+j*.113)
    const r=9+5*random()
    ellipsoid(head,hair,dye(hairBase,streak,random()**3*.33),p[0],p[1]-7,p[2],r,r*1.22,r,.33,7,5)
   }
   form(head,cloth,navy,[[39,82,113,-11],[45,88,123,-9],[64,88,123,-9],[71,82,116,-9]])
   form(head,cloth,teal,[[57,84,116,-9],[72,91,125,-7],[109,92,109,-17],[131,54,72,-9],[136,1,1,-9]],.023)
   form(head,cloth,brass,[[66,92,126,-7],[70,93,127,-7]])
   ellipsoid(head,rubber,black,0,46,109,74,6,46)
   ellipsoid(head,steel,brass,0,90,112,14,15,6)
   ellipsoid(head,rubber,navy,0,90,118,8,9,2)
   for(const s of signs){
    for(let k=0;k<3;k++)tube(head,steel,brass,[[s*11,83+5*k,116],[s*34,90+5*k,101]],1.57,4)
    loop(head,steel,brass,t=>[s*76+7*sin(TAU*t),-36+11*cos(TAU*t),8],1.31,13)
   }
  }
  const high=projectionist?991:916
  for(const s of signs){
   const X=s*95
   form(root,cloth,projectionist?navy:0x433544,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[projectionist?188:166,79,82,1,X],[projectionist?195:171,53,57,0,X]],.01,22)
   for(const h of [32,projectionist?168:142])
    form(root,rubber,projectionist?green:brown,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  if(projectionist){
   // Work vest with a strip of amber film draped over the pocket.
   ellipsoid(chest,cloth,0xa09b8a,0,408,54,99,84,83)
   tube(chest,cloth,navy,[[0,-152,143],[0,80,139],[0,255,156]],12)
   for(const s of signs){
    tube(chest,cloth,0x6f4542,[[0,224,144],[s*57,362,145],[s*92,409,101],[s*61,484,37]],21)
    tube(chest,cloth,edge,[[s*77,327,150],[s*105,325,124],[s*141,326,94]],3.3)
    tube(chest,cloth,0x33262c,[[0,346,159],[s*33,407,148],[s*61,477,52],[s*55,493,-42]],17)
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
  if(!projectionist){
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
   if(projectionist)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=projectionist?.291:2.48
  function pose(t,p){
   const listening=p.site===(projectionist?5:1)
   const breath=sin(t*1.52+phase),sway=sin(t*1.11+phase)
   const gesture=listening?.64+.36*sin(t*1.872+phase):.07
   const nod=sin(t*3.52+phase)*gesture
   const settled=p.decision>0
   const blink=peak((t+phase)%4.19,1.8,.078)+.83*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   brows.position.y=14+.89*nod+(listening?.76:0)
   lips.scale.y=1+(listening&&!projectionist?.14*max(0,sin(t*11.7)*cos(t*4.5)):0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set(.042+.012*breath,(-.137)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.073*sway+(-1)*(listening?.348:.602)
   if(badge)badge.rotation.z=.03*sway
   for(const {arm,elbow,wrist,s} of arms){
    const point=projectionist?s<0:s>0
    const show=gesture*(point?(projectionist?.94:.79):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const evelyn=character(false,car,-3.47,4.289)
 evelyn.root.rotation.y=PI
 const lionel=character(true,cinema,350.69,-10.843)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){evelyn.pose(t,p);lionel.pose(t,p)},
  dispose(){
   evelyn.root.removeFromParent()
   lionel.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
