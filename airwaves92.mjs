// The Spare Key. x increases along the piers and +z points seawards.
// Both inspections afloat use the launch's actual position, not a berth.
import * as T from 'three'
export const origin92=[232,.155,10.34]
const berth=x=>Number.isFinite(x)?Math.min(513,Math.max(449,x)):449
const stops=[424,429,439,-4,4,517,524,537]
const afloat=i=>i===3||i===4
const outside=i=>i===0||i===5
const world=(x,y,z)=>[origin92[0]+x,origin92[1]+y,origin92[2]+z]
const shot=(eye,target,width,height)=>({eye:world(...eye),target:world(...target),width,height})
export function views92(i,ferry=449){
 if(!Number.isInteger(i)||i<0||i>=8)return null
 const x=stops[i]+(afloat(i)?berth(ferry):0)
 if(outside(i))return shot([x+.07,1.553,-.135],[x,1.28,-1.685],1.1,1.282)
 if(afloat(i))return shot([x-.108,1.518,4.713],[x,1.18,6.15],1.371,1.055)
 return shot([x+.104,i===6?1.728:1.527,-9.418],[x,1.18,-10.79],i===7?1.673:1.397,1.145)
}
export function portraits92(i,ferry=449){
 if(i===1)return shot([429.243,1.578,-9.088],[429.357,1.343,-10.785],1.746,1.237)
 if(i===3)return shot([berth(ferry)-3.94,1.716,4.498],[berth(ferry)-4.345,1.384,6.144],1.688,1.314)
 return null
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

export function airwaves92(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Mariner channel';root.position.set(...origin92)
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
 let parent=root,seed=205324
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
 seed=205324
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
 const street=group('Channel crossing'),studio=group('Mariner Radio'),lodge=group('Anchor House')
 const launch=group('Passenger launch',449)
 const signal=shine('On air'),deskLight=shine('Promise lamp'),lamp=shine('Cabin lighting')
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

 // Neither pier crosses the channel. The west boards abut the last
 // Soundings plank at x422. Clearance continues right through the join.
 parent=street
 function rail(a,b,z){
  const n=Math.max(1,Math.ceil((b-a)/2.51))
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.546,z,.096,1.102,.112,metal)
   box(j%3?steel:warm,x,1.132,z,.126,.072,.137,j%3?metal:light)
   box(brass,x,.26,z,.119,.102,.126,metal)
  }
  for(const y of [.19,.413,.662,1.051])box(y>1?brass:steel,(a+b)*.5,y,z,b-a,.052,.058,metal)
 }
 for(const [a,b,d] of [[422,452,449],[510,545,513]]){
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
  rail(a+.062,d-1.249,1.326)
  rail(d+1.249,b-.062,1.326)
  for(const s of B){
   box(steel,d+s*1.307,1.515,1.29,.168,3.011,.098,metal)
   box(ochre,d+s*1.307,.491,1.29,.181,.75,.103,enamel)
  }
  box(ink,d,3.125,1.39,2.928,.339,.257,metal)
  type(a===422?'ANCHOR HOUSE':'MARINER',warm,d,3.129,1.541,.207,light)
  box(warm,d,2.926,1.398,2.75,.047,.165,light)
  for(let i=0;i<12;i++)box(i%2?ink:gilt,d+.183*(i-5.5),.006,1.069,.172,.008,.172,metal)
 }
 for(const [a,b] of [[422.066,423.319],[424.646,425.011],[443.007,451.921],[510.063,516.416],[517.593,519.97],[541.041,544.921]])rail(a,b,-1.33)
 for(const x of [452.031,509.969,544.967]){
  for(const y of [.216,.487,.754,1.046])box(brass,x,y,0,.051,.047,2.481,metal)
 }
 const channel=group('Dark passage')
 parent=channel
 box(0x122d38,481,-2.246,-1.9,115,.278,6.8,enamel)
 box(0x102c34,484.25,-2.246,15.479,121.5,.278,27.958,enamel)
 box(deep,481,-2.246,-16.744,115,.278,22.888,enamel)
 const glints=group('Turning tide',0,seaLevel,0,channel)
 parent=glints
 for(let i=0;i<330;i++){
  const north=i%2,x=north?423.621+121*rand():452+58*rand()
  wetRun([cold,0x7bc7ce,warm,flame][i%4],x,.004*rand(),north?2.568+11.818*rand():-14.69+14.864*rand(),.457+rand()*2.51,.091+rand()*.43)
 }
 // A long line of warehouses across the cut. Warm windows alternate
 // with radio-blue clerestories and strings of red obstruction lights.
 const panes=[]
 for(let i=0;i<4;i++){
  const front=shine('Cabin block '+i)
  front.map=texture(128,(u,v)=>{
   const row=Math.floor(v*12),col=Math.floor(u*7)
   const x=u*7-col,y=v*12-row
   const c=sin((row+1)*11.71+(col+3)*8.91+i*4.23)
   const on=x>.09&&x<.88&&y>.19&&y<.77&&Math.abs(x-.59)>.022
   return [on&&c>-.016?135+91*c:28+rand()*28,255]
  })
  panes.push(front)
 }
 parent=channel
 for(const s of B){
  for(let j=0;j<13;j++){
   const x=427.5+9.234*j,z=s*(16.879+rand()*4.163)
   const h=12.781+rand()*33.4,w=8.473+rand()*.618
   box((j+(s+1))%3?0xa8ced6:0xe9b978,x,h*.5-1,z+s*5,w,h+2,10,panes[j%4])
   for(const a of B)box(iron,x+a*w*.489,h*.5,z,w*.053,h,.919,metal)
   box(steel,x,h-.073,z+s*4.919,w+.54,.639,10.771,metal)
   for(let k=0;k<3;k++)box(iron,x,.266*(k+1)*h,z,w,.22,.901,metal)
   rod(steel,x+1.532,h+1.136,z+s*3.689,.089,2.592)
   rod(flame,x+1.532,h+2.497,z+s*3.689,.197,.212,light)
   const q=z-s*2.721
   box([iron,sea,brick][j%3],x,1.022,q+s*1.721,w,6.796,4.246,enamel)
   for(let k=0;k<6;k++){
    const u=x+(k-2.5)*1.399
    box(ink,u,1.511,q-s*.452,1.243,3.204,.104,metal)
    box(k%3?warm:cold,u,2.197,q-s*.508,1.107,1.486,.038,wash)
    box(brass,u,2.093,q-s*.551,.061,1.561,.033,metal)
   }
   box(steel,x,3.702,q-s*.371,w+.198,.211,2.154,metal)
   box(j%3?warm:red,x,3.622,q-s*1.479,w,.041,.057,light)
   if(j%3===0)for(const k of B){
    const v=x+2.771*k
    rod(glaze,v,1.236,q-s*2.08,.261,6.81)
    rod(warm,v,4.659,q-s*2.08,.274,.063,light)
   }
  }
 }
 for(const [x,z,h] of [[434,-6.735,22.826],[467,12.638,27.211],[497,-12.437,35.722],[536,12.584,25.018]]){
  for(const s of B){
   line(orange,.139,x+s*1.439,4.204,z,x+s*.176,h,z,metal,true)
   for(let j=0;j<11;j++){
    const y=4.204+(h-4.204)*j/11,d=(h-4.204)/11
    line(glaze,.076,x+s*(1.439-j*.1148),y,z,x-s*(1.324-j*.1148),y+d,z,metal,true)
   }
  }
  for(let j=0;j<3;j++){
   box(j===1?cream:orange,x,h*(.63+.149*j),z,3.462-.712*j,.145,.358,metal)
  }
  rod(orange,x,h+1.621,z,.112,3.51,metal)
  rod(flame,x,h+3.497,z,.196,.306,light)
 }

 const buoys=[462,500].map(x=>{
  const g=group('Channel buoy '+x,x,seaLevel,9.72,channel)
  parent=g
  taper(orange,0,.312,0,1.709,1.013)
  rod(ink,0,.039,0,1.73,.177)
  rod(cream,0,.583,0,1.41,.139,enamel)
  for(const s of B)line(orange,.089,s*.522,.749,0,s*.142,2.247,0)
  rod(orange,0,1.476,0,.886,.224,enamel)
  rod(brass,0,2.188,0,.579,.172)
  rod(0xff8a24,0,2.468,0,.37,.444,light)
  rod(brass,0,2.746,0,.516,.092)
  loop(orange,0,2.933,0,.361,enamel)
  halo(0xff780d,0,2.482,.273,1.337,1.312)
  wetRun(orange,0,.043,-.773,2.572,1.417)
  return g
 })

 // Raised rock-salt glass, an operator's gallery and a shared pantry.
 const wallTile=surface('Pressed cork',.791)
 wallTile.map=texture(96,(u,v)=>[201+rand()*44+8*cos(u*PI*24),255])
 for(const [house,g] of [studio,lodge].entries()){
  const x=house?530.5:434,w=house?21:18
  const trim=house?blue:green,bg=house?0x36221f:0x133432,accent=house?warm:jade
  const doorX=house?530:434
  parent=g
  box(iron,x,-1.29,-6.216,w,2.407,9.973,metal)
  box(house?oak:0x364749,x,-.063,-6.216,w,.126,9.972,house?wood:stone)
  box(bg,x,3.958,-6.216,w,.136,9.989,wallTile)
  box(trim,x,1.987,-11.154,w,4.02,.1,wallTile)
  box(iron,x,4.128,-6.216,w+.289,.209,10.398,metal)
  for(const s of B){
   const u=x+s*(w/2-.081),a=doorX+s*1.021,b=x+s*w/2,m=(a+b)*.5,d=Math.abs(b-a)
   box(bg,u,1.971,-6.209,.157,3.919,9.862,wood)
   for(let k=0;k<7;k++){
    const z=-2.241-1.291*k
    box(trim,u,1.979,z,.247,3.831,1.256,wallTile)
    box(brass,u,1.973,z-.614,.276,3.822,.019,metal)
    box(accent,u,2.186,z,.287,.853,.058,light)
   }
   box(bg,m,.482,-1.364,d,.966,.126,wood)
   box(trim,m,3.492,-1.364,d,.822,.184,enamel)
   box(house?cold:jade,m,2.012,-1.364,d,2.177,.039,glass)
   for(let i=0;i<5;i++){
    const q=m+(i-2)*d/5
    box(brass,q,1.988,-1.351,.079,2.244,.148,metal)
    for(const y of [1.108,2.779])box(iron,q,y,-1.366,d/5,.063,.161,metal)
    if(house)box(blue,q,2.38,-1.529,.351,1.372,.188,cotton)
   }
   box(brass,doorX+s*1.022,1.526,-1.387,.119,3.06,.252,metal)
   for(let k=0;k<7;k++)box(brass,doorX+s*1.142,.003,-2.354-k*1.165,.044,.006,1.106,metal)
  }
  box(bg,doorX,3.39,-1.391,2.139,1.176,.191,metal)
  box(trim,doorX,3.34,-.821,8.246,.863,1.67,enamel)
  type(house?'ANCHOR HOUSE':'MARINER RADIO',cream,doorX,3.354,.031,.618,light)
  box(accent,doorX,2.884,-.829,8.196,.044,1.637,light)
  if(!house){
   box(ink,439.262,3.344,-1.278,1.868,.706,.294,metal)
   type('LIVE',flame,439.267,3.388,-1.106,.436,signal)
  }
  for(const z of [-3.112,-6.283,-9.44]){
   box(brass,x,3.634,z,w-.199,.039,.092,metal)
   box(bg,x,3.792,z,w-.18,.253,.205,wood)
   for(let k=0;k<7;k++){
    const q=x+(k-3)*(w-.613)/7
    line(steel,.034,q,3.747,z,q,3.112,z)
    lampshade(q,3.107,z,house||k%2?accent:warm)
    reflect(house||k%2?accent:warm,q,z,.938,2.352)
   }
  }
  for(let j=0;j<27;j++)box(bg,x-w*.5+w*(j+.5)/27,.002,-6.211,.019,.004,9.857,metal)
  for(let j=0;j<6;j++)box(brass,x,.004,-2.262-j*1.643,w-.189,.004,.016,metal)
  for(let j=0;j<10;j++){
   const q=x+w*(j-4.5)/10
   box(trim,q,2.133,-11.047,w/10-.041,3.432,.101,wallTile)
   box(brass,q,2.594,-10.946,w/10-.019,.047,.064,metal)
   box(warm,q,2.676,-10.929,w/10-.076,.041,.087,light)
   if((house?[524,537]:[429,439]).some(site=>Math.abs(site-q)<2))continue
   box(house?walnut:sea,q,1.276,-10.792,w/10-.028,2.431,.536,wood)
   for(let k=0;k<4;k++){
    const y=.238+k*.551
    box(iron,q,y+.239,-10.513,w/10-.13,.499,.054,metal)
    box(brass,q,y,-10.443,w/10-.079,.039,.163,metal)
    for(let m=0;m<6;m++){
     const u=q+(m-2.5)*(w-.927)/60
     if(house){
      box([teal,oak,rose,blue][(j+k+m)%4],u,y+.224,-10.389,.214,.381,.196,cotton)
      box(gold,u,y+.287,-10.288,.129,.023,.011,metal)
     }else{
      box(glaze,u,y+.218,-10.424,.231,.361,.144,metal)
      box((k+m+j)%4?warm:red,u,y+.289,-10.348,.143,.022,.013,light)
      box(ink,u,y+.122,-10.336,.124,.093,.052,metal)
     }
    }
   }
  }
  // Attic, dormers and drainpipes make the two landings legible at sea.
  box(house?oak:iron,x,6.632,-6.256,w-.615,5.116,9.281,enamel)
  for(let k=0;k<8;k++)for(const y of [5.449,7.698]){
   const u=x+(k-3.5)*(w-.696)/8
   box(bg,u,y,-1.531,1.776,1.952,.241,metal)
   box(k%3?accent:cold,u,y,-1.398,1.463,1.583,.029,wash)
   box(brass,u,y,-1.369,.066,1.724,.041,metal)
  }
  box(iron,x,9.254,-6.217,w,.18,9.768,metal)
 }

 // An infra-red tally strip above the library responds to the same
 // mute relay as the booth sign. The lodge repeats the postbox anchor.
 parent=studio
 box(deep,434,3.141,-10.957,7.594,.887,.161,metal)
 type('MARINER',warm,432.143,3.137,-10.859,.49,light)
 for(let j=0;j<49;j++){
  const u=j/48
  const a=.47+.53*cos(21*u+1.23*sin(17*u))
  box(flame,434.277+3.191*u,3.139,-10.857,.027,.041+.608*a*Math.sin(PI*u),.016,signal)
 }
 parent=lodge
 box(blue,530,3.136,-10.961,11.431,.923,.154,enamel)
 for(const s of B){
  const x=530+s*4.556
  loop(brass,x,3.384,-10.858,.17)
  box(gold,x,3.084,-10.858,.052,.52,.044,matte)
  box(gold,x,3.207,-10.858,.391,.037,.037,matte)
  for(const d of B)line(gold,.045,x,2.826,-10.858,x+d*.235,2.969,-10.858,metal,true)
 }
 type('ANCHOR HOUSE',warm,530,3.149,-10.863,.573,light)

 // Welded shell. The launch moves on its own local centreline.
 // Hull wash, radar, clerestory and deck all travel with the same root.
 const frames=[[-7.526,1.441],[-7.172,2.13],[-6.483,2.628],[-5.671,2.654],[5.819,2.654],[6.549,2.595],[7.343,1.994],[8.031,1.064],[8.573,.518]]
 const mid=3.936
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
  const coat=surface('Vitreous gel coat',.287,.177)
  coat.side=T.DoubleSide;coat.vertexColors=true
  surfaceMesh(name,launch,coat,p,ix,col)
 }
 hull('Keel to gunwale',[[-2.742,-.394],[-1.872,-.263,port],[-1.786,-.241,orange],
  [-1.659,-.218,deep],[-1.343,-.16,ink],[-.54,-.094,lagoon],
  [-.414,-.09,linen],[-.364,-.04,teal],[-.319,0,steel],[-.168,-.002,ink],[-.104,-.073,orange],[-.033,-.12,teal]])
 parent=launch
 for(const s of B){
  for(let j=1;j<frames.length;j++){
   const [x,w]=frames[j-1],[u,d]=frames[j]
   for(const y of [-1.581,-.378])line(y<-1?steel:brass,.05,x,y,mid+s*(w+(y<-1?-.203:-.054)),u,y,mid+s*(d+(y<-1?-.203:-.054)))
   if(j<3||j>5){
    for(const y of [.343,.86])line(steel,.048,x,y,mid+s*(w-.268),u,y,mid+s*(d-.268))
    line(glaze,.074,x,-.05,mid+s*(w-.268),x,.866,mid+s*(w-.268))
   }
  }
  for(let j=0;j<23;j++){
   const x=-5.76+.513*j
   box(ink,x,-1.134,mid+s*2.521,.089,.952,.071,metal,s*.087)
   box(brass,x,-.546,mid+s*2.554,.179,.041,.029,metal)
   if(j%2===0)box(rust,x+.035,-.651,mid+s*2.562,.035,.144,.016,enamel)
  }
  for(const x of [-4.961,4.96]){
   const z=mid+s*2.483
   disc(ink,x,-1.059,z,.898,.094)
   loop(steel,x,-1.059,z+s*.062,.81)
   for(let i=-3;i<=3;i++)box(blue,x,-1.059+i*.081,z+s*.068,.761-i*i*.026,.033,.018,metal)
  }
 }
 box(slate,0,-.069,3.968,12.985,.124,5.356,metal)
 box(oak,0,-.017,3.978,12.93,.034,5.296,wood)
 for(let i=0;i<41;i++)box(walnut,(i-20)*.314,.001,3.963,.013,.002,5.27,tar)
 for(const z of [2.294,5.566]){
  box(ink,0,.002,z,12.701,.004,.137,tar)
  box(gilt,0,.006,z,12.613,.008,.018,metal)
 }
 for(const s of B){
  const x=s*6.401
  box(teal,x,.454,3.954,.165,.913,4.962,enamel)
  box(cream,x,2.488,3.954,.143,.594,4.973,enamel)
  box(cold,x,1.541,3.954,.031,1.469,4.904,glass)
  for(let j=0;j<5;j++)box(brass,x,1.49,1.681+1.104*j,.135,1.539,.054,metal)
  for(const z of [1.568,6.32])box(iron,x,1.486,z,.196,2.819,.212,metal)
  for(const z of [1.668,6.551]){
   const near=z<3,u=near?3.835:3.212,w=near?5.226:6.394
   box(teal,s*u,.431,z,w,.858,.134,enamel)
   box(cream,s*u,.861,z,w,.097,.177,enamel)
   box(cold,s*u,1.644,z,w,1.507,.026,glass)
   box(cream,s*u,2.511,z,w,.336,.151,enamel)
   box(brass,s*u,2.318,z,w,.056,.193,metal)
   for(let j=0;j<5;j++){
    const v=s*(u-w*.48+j*w*.239)
    box(teal,v,1.661,z,.077,1.499,.122,metal)
    box(brass,v,1.655,z+.066,.019,1.571,.015,metal)
   }
  }
  // Two low benches flanking the entry and a clear sightline to the crew.
  for(let j=0;j<4;j++){
   const u=s*(2.077+1.039*j)
   box(iron,u,.222,1.927,.96,.431,.429,metal)
   box(0x743c2b,u,.486,1.984,.953,.122,.536,tar)
   box(0x985036,u,.746,1.811,.966,.47,.117,tar,-.089)
   box(brass,u,.957,1.817,.946,.043,.062,metal)
   shadow(u,.006,2.147,1.086,.593)
  }
  for(let i=0;i<2;i++){
   const u=s*(1.521+i*.984)
   box(iron,u,.303,6.17,.937,.596,.581,metal)
   box(cream,u,.644,6.186,.969,.061,.671,enamel)
   box(honey,u,.701,6.185,.961,.044,.651,wood)
   loop(orange,u,1.491,6.41,.724,enamel)
   for(const a of [0,H,PI,-H])box(cream,u+.362*sin(a),1.491+.362*cos(a),6.397,.113,.094,.096,cotton,0,0,-a)
  }
 }
 const leaves=B.map(s=>{
  const g=group('Gangway leaf '+s,0,1.213,1.431,launch)
  parent=g
  box(teal,0,-.822,0,1.175,.761,.101,enamel)
  box(cold,0,.302,0,1.143,1.52,.055,glass)
  for(const x of [-.547,.547])box(cream,x,.307,0,.083,1.658,.114,metal)
  box(brass,0,-.426,0,1.174,.079,.133,metal)
  box(cream,0,1.082,0,1.176,.213,.102,enamel)
  box(brass,-s*.427,-.072,.088,.036,.464,.04,metal)
  return {g,s}
 })
 parent=launch
 box(cream,0,2.551,1.539,2.63,.319,.432,enamel)
 for(const s of B)box(teal,s*1.208,1.229,1.635,.115,2.436,.154,metal)
 box(steel,0,-.044,1.397,2.381,.088,.334,metal)
 for(let j=0;j<5;j++)box(brass,0,.005,1.263+.061*j,2.323,.008,.014,metal)
 const status=shine('Launch bell')
 box(warm,0,2.384,1.542,2.266,.034,.297,status)
 box(iron,0,2.734,3.983,13.271,.204,5.406,metal)
 box(cream,0,2.87,3.983,13.381,.157,5.461,enamel)
 for(const x of [-5.764,-3.183,0,3.183,5.764]){
  box(teal,x,2.601,3.977,.139,.1,5.27,metal)
  box(warm,x,2.537,3.977,.148,.061,2.936,lamp)
  reflect(warm,x,3.982,1.154,3.504)
 }
 // High pilothouse over the bow, sheltered roof lockers over the stern.
 box(teal,3.281,3.378,4.142,4.467,.888,3.422,enamel)
 box(slate,3.281,4.309,4.142,4.281,1.064,3.303,enamel)
 for(const s of B){
  for(let j=0;j<4;j++){
   box(j===2?warm:cold,1.752+j*1.013,4.277,4.142+s*1.657,.962,.878,.038,wash)
   box(cream,1.212+j*1.041,4.311,4.142+s*1.71,.056,1.057,.043,metal)
  }
  box(cold,3.281+s*2.179,4.298,4.142,.049,.935,3.221,wash)
  box(brass,3.281+s*2.184,4.298,4.142,.066,.942,.117,metal)
  rod(steel,-4.132,3.626,4+s*.637,.496,1.533,metal)
  rod(brick,-4.132,4.281,4+s*.637,.517,.199,enamel)
  rod(iron,-4.132,4.415,4+s*.637,.562,.123,metal)
  rod(s<0?flame:jade,3.32,4.986,4.142+s*1.771,.194,.222,light)
  for(const x of [-6.24,6.267])rod(glaze,x,3.347,4.049+s*2.389,.063,.841,metal)
  line(steel,.039,-6.24,3.746,4.049+s*2.389,6.267,3.746,4.049+s*2.389)
 }
 box(cream,3.281,4.866,4.142,4.843,.179,3.827,enamel)
 rod(brass,2.466,5.597,4.174,.118,1.481,metal)
 rod(flame,2.466,6.376,4.174,.174,.139,status)
 const scanner=group('Scanning bar',2.466,5.854,4.174,launch)
 parent=scanner
 box(silver,0,0,0,1.851,.191,.144,metal)
 box(warm,.838,0,.081,.151,.073,.03,light)
 parent=orient('Transfer sign',launch,0,2.618,1.235,PI)
 box(deep,0,0,0,3.522,.387,.059,metal)
 type('THE LINNET',ivory,0,0,.037,.273,light)
 parent=orient('Pilothouse name',launch,3.281,3.386,2.421,PI)
 type('THE LINNET',cream,0,0,.021,.372,light)
 const wake=group('Propeller wash',0,seaLevel,0,launch)
 parent=wake
 for(let i=0;i<126;i++){
  const r=rand(),d=i%2?1:-1
  wetRun(i%4?cold:ivory,-6.631-r*7.296,rand()*.014,3.947+d*(1.621+2.934*r+rand()*.9),.837+1.655*rand(),.251+.798*rand())
 }

 // Interactive objects are built facing local +z. Turn both rigs at
 // sea half a turn so their dial markings stay readable from the aisle.
 function station(i,name){
  const g=outside(i)?street:afloat(i)?launch:i<3?studio:lodge
  const z=outside(i)?-1.685:afloat(i)?6.15:-10.79
  return target(name,i,g,stops[i],outside(i)?1.28:1.18,z,afloat(i)?PI:0)
 }
 function plinth(w,c,staff=false){
  const x=staff?-.141:0
  box(c,x,-.667,.054,w,1.013,.704,wood)
  box(brass,x,-.287,.055,w+.019,.029,.724,metal)
  box(c===walnut?oak:steel,x,-.174,.058,w+.071,.069,.764,enamel)
  shadow(x,-1.174,.061,w+.32,1.482)
  if(staff){
   box(c,.687,-.673,.471,.884,1.005,.149,wood)
   box(brass,.687,-.147,.471,.921,.045,.174,metal)
  }
 }
 function dial(x,y,z,d){
  disc(ink,x,y,z,d,d*.18)
  disc(cream,x,y,z+d*.111,d*.884,d*.039,light)
  loop(brass,x,y,z+d*.128,d*.908)
  for(let j=0;j<17;j++){
   const a=(j-8)*.202
   box(j>13?brick:ink,x+.326*d*sin(a),y+.326*d*cos(a),z+.134*d,d*.016,d*(j%4?.066:.147),d*.014,metal,0,0,-a)
  }
 }
 const phone=station(0,'Pier telephone')
 parent=phone
 box(iron,0,-.877,-.126,.241,.839,.192,metal)
 corner(teal,0,-.021,-.061,.742,.956,.365,.081)
 corner(brass,.052,.003,.133,.453,.396,.043,.061,metal)
 disc(ink,.049,0,.175,.356,.057)
 loop(gold,.049,0,.219,.269)
 for(let i=0;i<10;i++){
  const a=i*.58
  disc(cream,.049+.113*sin(a),.113*cos(a),.236,.043,.021)
 }
 marker(brass,.047,0,.246,.134)
 type('CALL',ivory,.031,.32,.135,.126,light)
 box(brass,.171,-.348,.13,.194,.074,.041,metal)
 box(ink,.171,-.351,.159,.124,.019,.017,metal)
 path(ink,.024,[[-.253,-.272,.164],[-.354,-.524,.139],[-.232,-.709,.097],[-.107,-.669,.119],[-.077,-.384,.137]],tar)
 const receiver=group('Public handset',-.241,.01,.224,phone)
 parent=receiver
 corner(walnut,0,0,0,.117,.581,.098,.037,tar)
 for(const s of B){
  disc(iron,0,s*.225,.032,.165,.134,tar)
  loop(brass,0,s*.225,.105,.155)
  disc(ink,0,s*.225,.121,.121,.027,metal)
 }
 const onAirGlow=shine('Tally glow',.42)
 onAirGlow.map=shade.map;onAirGlow.blending=T.AdditiveBlending
 const copy=station(1,'Harriet at the lectern')
 parent=copy
 plinth(.902,sea,true)
 corner(oak,-.073,.077,-.047,.647,.446,.087,.027,wood)
 for(const s of B){
  box(cream,s*.143-.068,.089,.008,.276,.382,.015,cotton,0,0,s*.021)
  for(let i=0;i<12;i++){
   box(i===5?brick:iron,s*.143-.071,.221-i*.021,.017,.186+.028*cos(i*1.78),i===5?.009:.004,.002,metal)
  }
 }
 box(brass,-.069,.287,.029,.182,.048,.045,metal)
 box(ink,-.091,-.092,.281,.566,.077,.274,tar)
 for(let j=0;j<6;j++)rod(j===1?red:pearl,-.302+.086*j,-.032,.284,.051,.058,j===1?signal:enamel)
 box(iron,-.075,.479,-.089,.737,.172,.093,metal)
 type('ON AIR',flame,-.074,.482,-.034,.102,signal)
 add(sheet,onAirGlow,red,-.073,.465,.003,.777,.163,1)
 const mic=station(2,'Ribbon microphone')
 parent=mic
 plinth(1.79,sea)
 corner(deep,0,.163,-.198,1.016,.604,.056,.053,tar)
 disc(iron,-.151,-.104,.019,.363,.071,metal,0)
 rod(brass,-.151,.038,.013,.047,.34)
 for(const s of B){
  line(brass,.028,-.151,.051,.012,-.151+s*.176,.175,.012)
  rod(brass,-.151+s*.176,.247,.012,.027,.161)
 }
 corner(glaze,-.151,.311,.028,.272,.418,.183,.072,metal)
 corner(ink,-.151,.331,.132,.201,.327,.028,.061,tar)
 slats(silver,-.151,.182,.153,.185,14,.022)
 box(brass,-.151,.326,.17,.032,.318,.021,metal)
 for(const s of B)disc(brass,-.151+s*.159,.318,.019,.093,.037,metal,H,H)
 path(ink,.016,[[-.251,.147,.021],[-.334,-.037,-.015],[-.491,-.125,.038],[-.675,-.125,.324],[-.827,-.113,.171]],tar)
 corner(ink,.223,.082,.117,.388,.441,.361,.046,metal)
 type('MUTE',ivory,.226,.19,.303,.071,light)
 marker(flame,.218,.259,.304,.046,signal)
 const toggle=group('Mute toggle',.224,.041,.324,mic)
 parent=toggle
 rod(brass,0,0,.041,.044,.118,metal,H)
 ball(red,0,0,.111,.089,.081,.063,enamel)
 const bench=station(3,'Motor test bench')
 parent=bench
 plinth(.881,teal,true)
 corner(ochre,-.109,.065,.019,.476,.396,.273,.044)
 dial(-.11,.093,.167,.277)
 const volts=group('Voltmeter needle',-.111,.069,.208,bench)
 parent=volts
 box(brick,0,.047,0,.011,.129,.009,enamel)
 parent=bench
 for(const s of B){
  const c=s<0?ink:red
  marker(c,-.11+s*.131,-.066,.168,.051)
  path(c,.015,[[-.11+s*.131,-.066,.209],[-.118+s*.176,-.113,.318],[-.124+s*.244,-.123,.349],[-.116+s*.311,-.126,.218]],tar)
 }
 rod(iron,-.454,-.034,.067,.179,.197)
 for(let j=0;j<4;j++){
  const u=-.513+.033*j
  line(silver,.019,u,-.028,.062,u-.042,.194+j*.026,.061)
  line(j%2?brass:brick,.034,u-.024,.127,.062,u-.043,.215+j*.025,.061)
 }
 const tuner=station(4,'Channel selector')
 parent=tuner
 plinth(1.73,teal)
 corner(walnut,0,.129,.019,1.201,.553,.413,.064,wood)
 corner(iron,0,.135,.231,1.112,.476,.035,.046,metal)
 box(ink,0,.249,.258,1.014,.169,.035,tar)
 for(let k=0;k<39;k++){
  const x=(k-19)*.025
  box(k%5?bone:gold,x,.274,.279,.005,k%5?.034:.059,.004,light)
 }
 for(const s of B){
  marker(brass,s*.455,.057,.278,.157)
  for(let j=0;j<8;j++)box(steel,s*.455+.053*sin(j*PI/4),.057+.053*cos(j*PI/4),.344,.012,.017,.016,metal,0,0,-j*PI/4)
 }
 const pointer=group('Tuning needle',0,.249,.298,tuner)
 parent=pointer
 box(flame,0,0,0,.009,.156,.014,light)
 const bands=['PILOT','KITCHEN','PUBLIC'].map((word,i)=>{
  const g=group(word,(i-1)*.239,.068,.273,tuner),m=shine(word+' dial')
  g.userData.index=i
  parent=g
  corner(glaze,0,0,0,.218,.141,.058,.023,metal)
  type(word,ivory,0,.003,.038,.036,m)
  box(i===1?0xff8437:jade,0,-.048,.038,.133,.01,.007,m)
  return {g,m}
 })
 const letterbox=station(5,'Anchor House post')
 parent=letterbox
 box(blue,0,-.802,-.069,.486,.962,.347,metal)
 corner(blue,0,.024,.024,.749,1.004,.462,.087)
 box(ink,0,.029,.261,.537,.136,.027,metal)
 box(brass,0,.096,.298,.594,.063,.066,metal)
 box(cream,0,-.213,.262,.367,.147,.011,cotton)
 type('POST',brick,0,-.211,.273,.089,metal)
 loop(brass,0,.371,.271,.087)
 line(brass,.029,0,.355,.271,0,.166,.271)
 line(brass,.022,-.081,.293,.271,.081,.293,.271)
 for(const s of B)line(gold,.031,0,.166,.271,.108*s,.223,.271)
 function key(x,y,z){
  loop(brass,x,y,z,.071)
  box(gold,x,y-.091,z,.021,.126,.018,metal)
  for(let j=0;j<3;j++)box(brass,x+.014,y-.149+j*.017,z,.036+j*.008,.011,.018,metal)
 }
 const kitchen=station(6,'Night kitchen')
 parent=kitchen
 plinth(1.813,walnut)
 box(blue,0,.171,-.178,1.693,.651,.098,enamel)
 for(let i=0;i<11;i++)box(steel,(i-5)*.142,.179,-.124,.012,.638,.014,metal)
 for(const s of B){
  const x=.336*s
  rod(pearl,x,-.126,.141,.297,.021,enamel)
  rod(s<0?brick:blue,x,-.017,.143,.169,.187,enamel)
  rod(walnut,x,.078,.143,.148,.007,tar)
  add(ring,enamel,cream,x,.081,.143,.161,.161,.124,H)
  loop(s<0?brick:blue,x+s*.099,-.017,.141,.106,enamel)
  box(cream,x,.003,.227,.064,.036,.018,cotton)
  rod(ink,x,.042,.241,.005,.09,tar)
 }
 box(oak,0,.059,-.012,.174,.339,.096,wood)
 disc(brass,0,.137,.053,.033,.069)
 key(0,.124,.092)
 box(brass,.519,.441,-.041,.053,.066,.159,metal)
 const board=station(7,'Flat Six key return')
 parent=board
 plinth(1.947,walnut)
 corner(oak,0,.137,-.061,1.497,.751,.214,.059,wood)
 for(const y of [-.022,.396])box(brass,0,y,.057,1.389,.024,.019,metal)
 for(let j=0;j<5;j++){
  const u=(j-2)*.266
  box(ink,u,.326,.059,.183,.089,.027,metal)
  type(String(4+j),ivory,u,.326,.079,.063,light)
  marker(gold,u,.209,.098,.029)
  if(j!==2)key(u,.201,.133)
 }
 box(deep,0,-.032,.199,.824,.214,.381,metal)
 box(ink,0,.005,.394,.571,.052,.021,tar)
 type('RETURN',cream,0,-.071,.398,.067,light)
 const verdicts=['Unassigned','Joint tenant','Vacant hook','Night watch','Custodian'].map((word,i)=>{
  const g=group(word,0,0,0,board)
  parent=g
  if(i===0||i===3)key(0,.21,.144)
  if(i===1)for(const s of B)key(s*.035,.21,.144)
  if(i===2)box(steel,0,.171,.061,.156,.19,.009,metal)
  if(i===4){
   box(bone,0,.157,.163,.212,.171,.024,cotton)
   for(const s of B)line(oak,.007,.106*s,.234,.18,0,.149,.18)
   key(.031,.251,.195)
   disc(port,0,.149,.207,.044,.015,enamel)
  }
  marker(i===3?warm:steel,.607,.451,.079,.073,i===3?light:metal)
  if(i===3)halo(warm,.607,.452,.123,.427,.392)
  return g
 })
 parent=board
 path(brass,.026,[[-.746,-.129,.273],[-.746,.673,.231],[-.514,.671,.24]])
 taper(green,-.513,.588,.241,.252,.161,enamel)
 rod(warm,-.513,.502,.241,.211,.027,deskLight)

 const people=staff92(studio,launch)
 const rain=own(new T.InstancedMesh(cube,shine('Sea drizzle',.291),289))
 rain.name='Squall';rain.frustumCulled=false;root.add(rain)
 const rings=own(new T.InstancedMesh(rippleRing,ringShine,84))
 rings.name='Breakers';rings.frustumCulled=false;root.add(rings)
 const beads=own(new T.InstancedMesh(cube,wash,104))
 beads.name='Rain on glass';beads.frustumCulled=false;launch.add(beads)
 const micGlow=poolLight('Broadcast',studio,0xff4239,439.294,1.633,-10.188,.391,2.991)
 const juneLight=poolLight('Reader lamp',studio,0xffc797,429.271,2.021,-10.113,1.343,4.573)
 const miloLight=poolLight('Service light',launch,0xffdda6,-4.239,2.182,5.495,1.344,3.317)
 const spare=poolLight('Lodger light',lodge,warm,536.683,1.91,-10.059,1.734,3.321)
 const focus=poolLight('Inspection light',root,0xc4e6ff,424,2.131,-.831,1.437,5.288)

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
  const index=[1,2].includes(state.index)?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const ferry=berth(state.ferry),live=!!state.live
  const door=fraction(state.door),day=state.sky===2
  const wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  const muted=!!state.muted,kept=!!state.kept
  launch.position.x=ferry
  for(const {s,g} of leaves)g.position.x=s*(.586+1.171*door)
  glints.position.set(.168*sin(.663*t),seaLevel+.011*sin(t*2.104),.246*cos(.61*t))
  for(const [i,g] of buoys.entries()){
   g.position.y=seaLevel+.12*sin(2.457*t+i*1.731)
   g.rotation.z=.095*sin(t*1.439+i*2.374)
   g.rotation.x=.036*sin(t*2.171-i)
  }
  wake.visible=live
  wake.position.x=.478*sin(t*3.531)
  wake.position.y=seaLevel+.037+.009*cos(7.346*t)
  scanner.rotation.y=t*(live?2.35:.661)
  status.color.setScalar(live?1.332+.622*sin(t*4.6):door>.8?1.76:.331)
  people.update(t,{site,decision,muted})
  receiver.rotation.z=site===0?.038*sin(4.82*t):0
  toggle.rotation.x=muted?.844:-.642
  signal.color.setScalar(muted?.071:1.323+.061*cos(t*4.372))
  onAirGlow.opacity=muted?0:.48
  micGlow.intensity=muted?0:.577
  juneLight.intensity=day?1.178:1.58
  miloLight.intensity=live?1.576+.078*sin(12.188*t):1.476
  volts.rotation.z=live?-.429+.063*sin(9.18*t):.89
  pointer.position.x=(index-1)*.236
  const kitchenBand=ferry>=462&&ferry<=500
  pointer.rotation.z=index===1&&!kitchenBand?.073*sin(t*19):0
  for(const [i,{g,m}] of bands.entries()){
   g.position.z=i===index?.267:.301
   m.color.setScalar(i===index?1.832:i===1&&!kitchenBand?.263:.488)
  }
  for(const [i,g] of verdicts.entries())g.visible=i===decision
  spare.intensity=kept?2.374:decision===3?1.33:.267
  deskLight.color.setScalar(kept?2.034:.13)
  const active=site<0?4:site
  focus.position.set(stops[active]+(afloat(active)?ferry:0),2.08,outside(active)?-.819:afloat(active)?5.383:-9.989)
  focus.color.setHex(active===6||active===2?0xffdbad:0xbadaf6)
  focus.intensity=active===1||active===3?.29:day?1.133:1.918
  glass.opacity=wet?.186:.114
  glassLight.opacity=wet?.351:.209
  lamp.color.setScalar(day?.872:1.363)
  stone.roughness=wet?.248:.532
  rain.visible=rings.visible=beads.visible=wet
  if(wet){
   o.rotation.set(.083,0,.167)
   for(let i=0;i<rain.count;i++){
    const h=(t*(.921+.089*(i%7))+.241*i)%1
    const x=422.104+(i*.61803%1)*122.334,z=-.876+(i*.23967%1)*11.937
    const canopy=(Math.abs(x-434)<4.14||Math.abs(x-530)<4.14)&&z<.043
    const roofed=Math.abs(x-ferry)<6.776&&z>1.191&&z<6.843
    rain.setMatrixAt(i,axis(x+h*.217,7.771-h*(roofed?2.57:canopy?4.099:7.642),z,.005,.138+.026*(i%5),.005))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(-H,0,0)
   for(let i=0;i<rings.count;i++){
    const k=i*.61803%1,d=.037+.181*((t*1.114+i*.483)%1)
    rings.setMatrixAt(i,axis(i%2?422.129+k*29.469:510.198+k*34.332,.017,-.922+(i*.3051%1)*1.898,d,d,1))
   }
   rings.instanceMatrix.needsUpdate=true
   o.rotation.set(.013,0,-.047)
   for(let i=0;i<beads.count;i++){
    const u=1.337+(i*.3771%1)*4.956
    const h=(.137*i+t*(.203+.057*(i%5)))%1
    beads.setMatrixAt(i,axis(i%2?u:-u,2.206-h*1.193,i%3?1.69:6.534,.005,.013+.054*h,.004))
   }
   beads.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,index,decision,ferry,door,live,wet,kept,muted,kitchenBand})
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

function staff92(studio,launch){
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
 let seed=925721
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

 function character(pilot,station,x,z){
  const name=pilot?'Milo Finch':'Harriet Ellis'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=pilot?'Mechanic':'Radio reader'
  const chest=group(root,name+' / chest',0,pilot?1008:952)
  const head=group(chest,name+' / head',0,pilot?638:602,pilot?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=pilot?0xae6844:0x794530,shade=pilot?0x713827:0x3c1f1b
  const flush=pilot?0xb56347:0x99513f,tint=pilot?0xe79f64:0xc07e57
  const hairBase=pilot?0x21171b:0x7a7270,streak=pilot?0x723420:0xffeed7
  const jacket=pilot?0xba6c27:0x76263e,edge=pilot?0x633b23:0x491e31,coat=cloth
  const eyeshade=pilot?0x352124:0x231b21
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=pilot?[
   [-121,1,47,42,36],[-116,22,81,18,1],[-107,39,96,9,-27],[-93,60,96,1,-49],
   [-67,70,91,1,-72],[-42,72,96,2,-89],[-21,78,94,1,-104],[0,75,88,-1,-108],
   [17,73,91,-4,-113],[43,72,87,-6,-109],[66,67,83,-9,-101],
   [88,59,68,-8,-86],[104,46,49,-9,-67],[119,21,20,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,55,89,0,-45],
   [-71,60,86,-1,-68],[-48,73,93,-2,-84],[-23,76,91,1,-98],[0,73,89,-1,-105],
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
   const w=abs(x),k=pilot?1.123:1.365,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=pilot?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(pilot?3.66:6.082)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(pilot?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(pilot?19.85:15.2)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(pilot?2.33:5.69)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=pilot?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(!pilot)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(pilot?6:4)+(pilot?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(pilot?1:3);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(!pilot)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(pilot?9:13);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(pilot?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,pilot?5.37:4.62,v)+(pilot?.54:1.41)*q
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
     (v-.5)*(pilot?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),pilot?0x332323:0x503a31,.87+.19*random()]
   },s<0)
  }
  if(!pilot)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(pilot?29.1:30.56),f=max(0,1-a*a)**.721
   const line=(pilot?.116:1.763)*a*a+.7*a
   const y=line+mix(pilot?-7:-8,(pilot?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,pilot?0xb76b56:0x964839,flush,shade,0x331a1b,shade,pilot?0x753a2c:0x62302a,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(pilot?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(pilot){
   // Dark spring curls, pushed back at the temples. Salt has picked out
   // fine copper highlights on the exposed side of the hair.
   for(let j=0;j<6;j++)for(let i=0;i<19;i++){
    const u=(i+(j%2)*.47)/19
    const q=scalp(u,(j+.32)/6),r=7+random()*6+j*.86
    const c=dye(hairBase,streak,.041+.53*random()**2)
    ellipsoid(head,hair,c,q[0],q[1]+j*1.84,q[2],r,r*1.116,r,.21,7,5)
    if(j>1&&i>2&&i<17)tube(head,hair,dye(c,streak,.17),path(11,t=>
      [q[0]+r*.75*sin(t*TAU),q[1]+r*.78*cos(t*TAU)+j*2.2,q[2]+r*(.47+.41*t)]),2.72,11,4)
   }
   for(const s of signs)for(let j=0;j<38;j++){
    const x=s*(1+random()*49),y=-84-random()*19
    stroke(s,t=>[abs(x)*(1-.02*t),y-3.6*t,.761],dye(shade,hairBase,.39),.561,3)
   }
   for(const s of signs)for(let j=0;j<12;j++){
    const x=(j+1)*2.177
    stroke(s,t=>[x+3*t,-48-x*.235-t*5,.473],hairBase,t=>.27+.922*sin(t*PI),5)
   }
  }else{
   // Soft twists folded into a pearl clip, with one ear uncovered.
   ellipsoid(head,hair,hairBase,-35,3,-106,56,61,46,.28)
   for(let j=0;j<31;j++){
    const a=TAU*j/31
    tube(head,hair,dye(hairBase,streak,random()*.74),path(11,t=>{
     const angle=a+t*1.72
     return [-35+56*sin(angle)*sin(t*PI),3+59*cos(angle)*sin(t*PI),-106+46*cos(t*PI)]
    }),4.48,12,5)
   }
   for(const s of signs)for(let j=0;j<32;j++){
    const u=.464+s*(.014+.0152*j)
    const a=scalp(u,.021)
    const d=[a[0],a[1]-7-random()*9,a[2]]
    tube(head,hair,dye(hairBase,streak,.14+.83*random()),[d,a,scalp(u+.042*s,.113),
     scalp(u+.061*s,.421),scalp(u+.074*s,.756),scalp(u+s*.153,.987)],t=>.76+6.87*sin(PI*t)**.64,13,5)
   }
   for(let i=0;i<5;i++)ellipsoid(head,eyes,cream,-78,-13+i*8,-49,4.8,4.8,4.8)
   // Single-ear monitor, pin and a pair of low reading frames.
   ellipsoid(head,rubber,black,81,-5,-6,18,39,34)
   ellipsoid(head,steel,brass,94,-5,-6,9,27,24)
   tube(head,rubber,navy,[[87,-6,-5],[86,75,-23],[58,121,-26],[0,145,-22],[-41,133,-22]],6.31,19,6)
   for(const s of signs){
    loop(head,steel,brass,t=>[s*33+24*sin(t*TAU),-11+16*cos(t*TAU),108-10*s*sin(t*TAU)],1.31,22)
    tube(head,steel,brass,[[s*56,-5,99],[s*72,-3,61],[s*78,2,4]],1.24)
   }
   tube(head,steel,brass,[[-10,-9,117],[0,-5,120],[10,-9,117]],1.27)
  }
  const high=pilot?1008:952
  for(const s of signs){
   const X=s*95
   form(root,cloth,pilot?0x76452a:0x392b35,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[pilot?188:166,79,82,1,X],[pilot?195:171,53,57,0,X]],.01,22)
   for(const h of [32,pilot?168:142])
    form(root,rubber,pilot?brown:0x525c63,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  if(pilot){
   // Offset storm closure and a loop of insulated pliers in the bib.
   ellipsoid(chest,cloth,navy,0,416,62,104,93,62)
   tube(chest,rubber,edge,[[-34,-141,144],[-34,111,131],[-34,288,158],[-36,424,119],[-26,466,91]],8.2)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*147,401,63],[s*94,428,96],[s*74,475,71],[s*67,476,-52]],13)
    tube(chest,cloth,cream,[[s*45,368,148],[s*113,378,112],[s*159,386,63]],7.1)
   }
   for(const x of [52,89])tube(chest,rubber,0x2c5959,[[x,272,160],[x,309,165],[72,332,166]],7.4)
   for(const s of signs)tube(chest,steel,silver,[[72,332,166],[72+s*13,349,161],[72+s*6,364,148]],4)
   grid(chest,cloth,11,7,(u,v)=>[14+110*u,175+127*v,158-18*u*u+15*sin(PI*u),0x9d5628])
   tube(chest,cloth,cream,[[14,301,159],[68,303,171],[124,301,143]],2.37)
   ellipsoid(chest,steel,silver,72,332,171,6,6,4)
  }else{
   ellipsoid(chest,cloth,cream,0,402,61,87,83,78)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*11,-151,147],[s*11,117,143],[s*12,287,164],[s*74,416,111],[s*63,481,31]],12)
    tube(chest,cloth,0xd3bd9e,[[s*1,323,153],[s*56,401,133],[s*79,429,93],[s*48,493,49]],6)
   }
   for(let j=0;j<6;j++)ellipsoid(chest,eyes,cream,0,-107+74*j,j<4?146:163,7,7,5)
   tube(chest,rubber,black,[[108,289,137],[133,337,115],[134,492,92],[101,554,66],[88,602,28]],2.4,26)
  }
  let badge
  if(!pilot){
   badge=group(chest,name+' / glass flower',-78,331,149)
   for(let i=0;i<6;i++)ellipsoid(badge,eyes,0xd8c9ad,11*sin(i*PI/3),11*cos(i*PI/3),0,6,8,5,-i*PI/3,7,4)
   ellipsoid(badge,steel,brass,0,0,4,7,7,4)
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
   if(pilot)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
   if(pilot&&s<0){
    for(let j=0;j<6;j++)form(wrist,cloth,j%2?0xdfd3bd:0xf7e9c9,
     [[-12-j*11,24,41],[-2-j*11,27,45],[3-j*11,24,43]],.04,16)
    tube(wrist,cloth,cream,[[21,-28,6],[19,-43,34],[16,-58,39]],15)
    tube(wrist,cloth,0xbdb09e,[[16,-63,28],[8,-53,44],[-13,-44,41]],4.31)
   }
  }


  const phase=pilot?1.91:3.186
  function pose(t,p){
   const listening=p.site===(pilot?3:1)
   const breath=sin(t*1.52+phase),sway=sin(t*1.11+phase)
   const gesture=listening?.64+.36*sin(t*1.872+phase):.07
   const nod=sin(t*3.52+phase)*gesture
   const settled=p.decision>0
   const blink=peak((t+phase)%4.19,1.8,.078)+.83*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   brows.position.y=14+.89*nod+(listening?.76:0)
   lips.scale.y=1+((listening||(!pilot&&!p.muted&&p.site===2))?.14*max(0,sin(t*11.7)*cos(t*4.5)):0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set(.042+.012*breath,(-.105)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.073*sway+(-1)*(listening?.303:.583)
   if(badge)badge.rotation.z=.044*sway
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(pilot?.453:.607):.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const june=character(false,studio,429.649,-10.876)
 const milo=character(true,launch,-4.636,6.235)
 milo.root.rotation.y=PI
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){june.pose(t,p);milo.pose(t,p)},
  dispose(){
   june.root.removeFromParent()
   milo.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
