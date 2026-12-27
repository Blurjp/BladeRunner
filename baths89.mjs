import * as T from 'three'

// Argent Baths. Ground is the old pier datum. The service gallery shares
// the footprint and the moving lift cabin stays independent of both slabs.
export const origin89=[232,.155,10.34]
const pitch=4.4,stops=[216,225,248,225,248,241]
const world=(x,y,z)=>[origin89[0]+x,origin89[1]+y,origin89[2]+z]
export function views89(site){
 if(!Number.isInteger(site)||site<0||site>=stops.length)return null
 const x=stops[site],h=site===3||site===4?pitch:0
 return {
  eye:world(x+(site===0?-.114:.085),h+[1.53,1.833,1.517,1.62,1.521,1.656][site],site?-10.197:.232),
  target:world(x,h+1.18,site?-11.65:1.76),
  width:[1.17,1.227,1.212,1.364,1.24,1.259][site],
  height:[.994,.954,1.474,.973,1.026,.974][site]
 }
}
export const portraits89={
 1:{eye:world(224.89,1.61,-9.833),target:world(224.669,1.338,-11.625),width:1.937,height:1.262},
 4:{eye:world(248.137,6.012,-9.74),target:world(248.343,5.758,-11.6),width:2.067,height:1.361}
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
 J:['0020','2024140403'],K:['0004','200224'],Q:['0020240400','1224'],Z:['00200424'],X:['0024','0420'],V:['0002142220'],'/':['0420']
})
const teal=0x1d6a73,signal=0xffd778,glaze=0x536b71,ash=0x343733,plum=0x692c39

export function baths89(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Argent Baths';root.position.set(...origin89)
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
 metal=surface('Brushed steel',.317,.617),enamel=surface('Chipped enamel',.219,.111),cotton=surface('Towelling and wool',.904)
 const wash=shine('Frosting',.139),bulb=shine('Emergency strips'),light=shine('Opal lamps')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Misted glass';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=198916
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
 seed=198916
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
 const street=group('East pier'),floors=[group('Bath halls'),group('Service gallery',0,pitch)]
 const cabin=group('Service lift',236,0,-13.5)
 const facade=shine('Argent fascia'),amber=shine('Towel lamp'),waterEdge=shine('Pool lights'),
  pearlGlass=shine('Tiled reflection',.166),lamp=shine('Reception sconces')
 const bone=0xe3d1ad,indigo=0x16273b,rose=0xab6775,reed=0x19614d,slate=0x31414a,ivory=0xfff5d7
 const shades=[0x788b8c,0x898376,0x4d6561,0x61686b]
 const paint=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.016,side:T.DoubleSide}))
 paint.name='Wool folds'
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

 const fineRing=own(new T.TorusGeometry(.5,.058,4,13))
 const rippleRing=own(new T.RingGeometry(.469,.5,14))
 const seaLevel=-2.095
 function uneven(lo,hi){return lo+rand()*(hi-lo)}
 function wetRun(c,x,y,z,w=1,d=.331){
  add(sheet,glassLight,c,x,y,z,w,d,1,-H)
 }
 function marker(c,x,y,z,t=.131,m=metal){
  rod(iron,x,y,z,t*1.124,t*.423,metal,H)
  rod(c,x,y,z+.188*t,t,.292*t,m,H)
  loop(brass,x,y,z+.35*t,t*.904)
 }


 // Irregular fired tesserae. The tile atlas is repeated on individual
 // square-metre surfaces. Texture generation is seeded, including the
 // dark edge and tiny chips in the glaze. No downloaded maps are used.
 function mosaic(name,palette,count,pattern=0){
  const n=128,cell=n/count,rgba=new Uint8Array(n*n*4)
  const colours=Array.from({length:count*count},()=>palette[Math.floor(rand()*palette.length)])
  for(let i=0;i<n*n;i++){
   const x=i%n,y=Math.floor(i/n),a=Math.floor(x/cell),b=Math.floor(y/cell)
   const edge=Math.min(x%cell,y%cell)
   let c=colours[a+b*count]
   const u=Math.min(a,count-a-1),v=Math.min(b,count-b-1)
   if(pattern===1){
    if(u+v===1)c=gold
    else if(u+v===0)c=indigo
    else if(u+v===count-2)c=lagoon
   }
   if(pattern===2){
    const j=(a+2*b)%count
    if(j===2||j===count-2)c=ochre
    if(b===0||b===count-1)c=deep
   }
   if(edge===0)c=0x695e51
   let f=.904+.1*rand()
   if(edge===1)f+=.059
   if(rand()<.008)f*=.56
   for(let k=0;k<3;k++)rgba[i*4+k]=Math.min(255,Math.round(((c>>(16-8*k))&255)*f))
   rgba[i*4+3]=255
  }
  const map=own(new T.DataTexture(rgba,n,n,T.RGBAFormat))
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  const tile=surface(name,.274,.097)
  tile.map=map
  return tile
 }
 const tile=mosaic('Ivory octagons',[0xd3c9a9,0xcac0a8,0xc8bb9f,0xd8cbb2],8,1)
 const wall=mosaic('Sea glass tiles',[0x1b5056,0x23585d,0x286562,0x2c6463],8,2)
 const skyTile=mosaic('Cobalt slip',[0x3d7084,0x406d79,0x4a767d,0x3c6272],8)
 const mosaicBand=mosaic('Amber border',[0xd4ba8b,0xe0c796,0xb79d73],8,2)
 const goldEdge=surface('Dulled gilt',.286,.479)
 const globe=shine('Frosted pearl')
 const white=0xffffff
 const rooms=[[220,232],[232,244],[244,252]]
 const glazeNames=[['TOWELS','TEMPERATURE'],['LIFT','LIFT'],['CHANGING','PUMPS']]
 // Repeated ray and stepped shoulder motif shared by grilles and doors.
 function fan(x,y,z,r,c=brass){
  for(let i=-6;i<=6;i++){
   const a=i*PI/13,d=r*(1-.066*(Math.abs(i)%2))
   line(c,.022*r,x+.161*r*sin(a),y+.161*r*cos(a),z,x+d*sin(a),y+d*cos(a),z,goldEdge,true)
  }
  for(const scale of [.538,1]){
   path(c,.025*r,Array.from({length:15},(_,k)=>{
    const a=(k-7)*PI/14
    return [x+r*scale*sin(a),y+r*scale*cos(a),z]
   }),goldEdge,true)
  }
  disc(c,x,y,z,.283*r,.033,goldEdge)
 }
 function emblem(x,y,z,r,c=gold){
  for(const s of B){
   for(let j=0;j<3;j++){
    const h=r*(1-.18*j)
    box(c,x+s*(j+.5)*.098*r,y+.059*r,z,.071*r,h,.025,goldEdge)
    const u=x+s*.364*r
    line(c,.038*r,u,y+(j-1)*.171*r,z,u+s*.573*r,y+j*.17*r,z,goldEdge,true)
   }
  }
 }
 function sconce(x,y,z){
  box(deep,x,y,z,.24,.97,.088,enamel)
  rod(brass,x,y,z+.086,.152,.843,goldEdge)
  for(const s of B){
   rod(ochre,x,y+.293*s,z+.141,.213,.091,goldEdge)
   rod(brass,x,y+.358*s,z+.126,.17,.038,goldEdge)
  }
  rod(warm,x,y,z+.141,.181,.522,lamp)
  halo(warm,x,y,z+.244,.91,1.395)
 }
 function band(x,y,z,w,c,d=.097){
  box(soot,x,y,z,w,.121,d,metal)
  for(const s of B)box(c,x,y+s*.04,z,w,.019,d+.018,goldEdge)
 }
 function pipe(c,w,lineCoords,m=metal){
  path(c,w,lineCoords,m)
  for(const [x,y,z] of lineCoords.slice(1,-1))ball(c,x,y,z,w*1.097,w*1.097,w*1.097,m)
 }


 // The raised walkway has no post at its old-city end. The front
 // opening and the telephone booth are interruptions in opposite rails.
 parent=street
 box(iron,235,-.267,0,46,.496,2.9,metal)
 for(let j=0;j<46;j++){
  const x=212.5+j
  for(const s of B){
   box(shades[(j+(s+1))%4],x,-.012,s*.725,.997,.024,1.447,stone)
   box(deep,x,.003,s*1.192,.957,.006,.137,enamel)
   box(ochre,x,.007,s*1.192,.713,.006,.016,goldEdge)
  }
 }
 for(let i=0;i<12;i++){
  const x=212.914+i*3.959
  box(steel,x,-.691,0,.494,.385,2.905,metal)
  for(const s of B){
   rod(iron,x,-1.463,s*1.181,.33,2.025)
   rod(steel,x,-1.128,s*1.181,.428,.135)
   rod(ochre,x,-1.726,s*1.181,.355,.138,matte)
  }
 }
 function railing(a,b,s){
  const z=s*1.394,n=Math.ceil((b-a)/2.241)
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.556,z,.091,1.11,.077,metal)
   box(steel,x,.13,z,.123,.205,.101,metal)
   box(brass,x,1.156,z,.125,.094,.099,goldEdge)
   if(j%3===0)box(warm,x,1.249,z,.119,.127,.083,globe)
  }
  for(const h of [.266,.697,1.136])box(h>1?brass:iron,(a+b)*.5,h,z,b-a,.049,.049,metal)
 }
 railing(212.09,215.058,1)
 railing(216.942,257.888,1)
 railing(212.09,219.976,-1)
 railing(252.053,257.888,-1)
 for(const y of [.317,.726,1.138])box(iron,257.941,y,0,.088,.074,2.891,metal)
 for(const x of [213.083,219.741,227.698,234.382,241.238,248.372,256.498]){
  const z=1.39
  box(iron,x,1.624,z,.085,3.248,.091,metal)
  box(brass,x,2.915,z,.167,.077,.144,goldEdge)
  line(steel,.063,x,3.262,z,x,3.479,.502)
  box(deep,x,3.435,.492,.41,.153,.77,enamel)
  box(warm,x,3.342,.46,.283,.041,.639,globe)
  reflect(warm,x,.286,1.644,1.924)
 }
 // Pier call alcove, brass feet and a deep rain hood.
 parent=orient('Public call canopy',street,216,0,1.76,PI)
 box(indigo,0,.512,-.083,1.787,1.022,.751,enamel)
 box(deep,0,1.458,-.319,1.769,1.813,.148,metal)
 for(const s of B){
  box(steel,.846*s,1.207,-.007,.079,2.414,.533,metal)
  box(brass,.86*s,1.266,.279,.061,2.532,.061,goldEdge)
  box(gold,.721*s,1.479,-.215,.026,.819,.034,goldEdge)
 }
 box(ink,0,2.614,.079,1.926,.19,1.191,metal)
 box(glaze,0,2.452,.438,1.902,.266,.102,enamel)
 type('PUBLIC CALL',warm,0,2.468,.506,.152,light)
 box(warm,0,2.493,.097,1.399,.054,.381,light)
 wetRun(warm,0,.007,.845,1.794,1.061)
 parent=street
 // Adjacent lamplit water. Bands are broken by the reflected movement
 // of the pier lamps. Broad hull shadows remain behind the supports.
 box(0x142d38,237,seaLevel-.164,3.416,53.463,.178,36.017,stone)
 const ripples=group('Lamp paths',235,seaLevel,1.57,street)
 parent=ripples
 for(let j=0;j<181;j++){
  const x=[-21.917,-15.259,-7.302,-.618,6.238,13.372,21.498][j%7]
  const z=uneven(.057,11.361)
  box(j%4?warm:cold,x+uneven(-.092,.091)*z,uneven(-.021,.012),z,.131+z*.062,.011,.013+rand()*.071,wash,0,.01*sin(z*.3))
 }


 parent=root
 box(indigo,236,-.73,-6.725,32,1.071,10.547,metal)
 for(const x of [220.311,224.769,229.669,234.531,239.468,244.041,248.364,251.681]){
  box(steel,x,-1.232,-1.776,.548,2.266,.617)
  for(const y of [-1.74,-1.336,-.533])box(iron,x,y,-1.764,.61,.167,.639,metal)
 }
 // Tiled street frontage and stepped crown. The raised public name and
 // all lettering face the street (+Z). There is no upper outside exit.
 for(const x of [220.211,223.827,226.171,231.952,235.996,240.041,243.99,248.102,251.801]){
  box(indigo,x,4.366,-1.694,.312,8.722,.371,enamel)
  for(const s of B)box(brass,x+s*.107,4.413,-1.486,.027,8.669,.042,goldEdge)
  box(steel,x,8.861,-1.902,.411,.497,.897,metal)
  box(gold,x,9.117,-1.882,.282,.046,.688,goldEdge)
 }
 box(iron,236,8.721,-6.719,32,.242,10.534,metal)
 box(glaze,236,8.906,-6.744,31.717,.136,10.139,enamel)
 for(let j=0;j<3;j++){
  const width=[32,26,13][j],y=8.912+.292*j
  box(deep,236,y,-1.994,width,.321,.957,enamel)
  box(ochre,236,y+.124,-1.508,width,.034,.032,goldEdge)
 }
 for(const x of [225.913,237.891,248.451]){
  box(steel,x,9.136,-6.178,5.472,.369,4.071,metal)
  for(let k=0;k<7;k++){
   box(cold,x,9.352,-7.786+k*.527,5.171,.102,.451,wash)
   box(iron,x,9.404,-7.563+k*.527,5.26,.052,.079,metal)
  }
 }
 for(const x of [221.713,250.281]){
  rod(steel,x,9.886,-10.348,.773,1.931)
  rod(iron,x,10.889,-10.348,.918,.172)
  rod(soot,x,10.977,-10.348,.793,.031,tar)
 }
 box(ink,236,3.685,-1.552,31.983,1.236,.193,metal)
 band(236,4.248,-1.46,31.996,brass,.054)
 box(lagoon,236,3.698,-1.454,16.866,1.032,.046,enamel)
 type('ARGENT BATHS',cream,236,3.671,-1.407,.764,facade)
 for(const s of B){
  emblem(236+s*5.421,3.669,-1.363,.84)
  for(let n=0;n<4;n++)box(brass,236+s*7.211,3.479+.124*n,-1.405,1.94-.282*n,.038,.027,goldEdge)
 }
 halo(warm,236,3.667,-1.353,14.681,1.843)
 box(indigo,225,2.864,-1.012,2.628,.207,1.511,enamel)
 box(warm,225,2.742,-1.088,1.824,.041,.972,light)
 box(brass,225,2.871,-.244,2.666,.061,.041,goldEdge)
 for(const x of [222.294,228.933,246.144,250.073])fan(x,3.318,-1.442,.773)
 for(let level=0;level<2;level++){
  const floor=floors[level]
  parent=floor
  // A continuous sill on the hall side and a separate moving sill in the car.
  box(steel,236,-.141,-6.725,32,.226,10.55,metal)
  for(let i=0;i<16;i++)for(let k=0;k<5;k++){
   const x=221+2*i,z=-2.505-k*2.11
   const edge=i===0||i===15||k===0||k===4
   const surface=edge?mosaicBand:level?skyTile:tile
   box(white,x,-.015,z,2,.03,2.11,surface)
  }
  for(let n=0;n<3;n++){
   const [a,b]=rooms[n],w=b-a-.911,x=(a+b)*.5
   for(const s of B){
    for(const d of [.32,.43]){
     box(d<.4?indigo:brass,x,.001,-6.716+s*(4.74-d),w,.002,d<.4?.137:.033,enamel)
     box(d<.4?indigo:brass,x+s*(w*.5-d+.313),.001,-6.716,d<.4?.137:.033,.002,8.968,enamel)
    }
   }
   // A flush medallion beneath each chandelier. Alternating inlays form
   // a radius, not a raised step, in the collision-free walking surface.
   add(rippleRing,goldEdge,brass,x,.003,-6.52,2.941,2.941,1,-H)
   add(rippleRing,enamel,sea,x,.003,-6.52,2.707,2.707,1,-H)
   for(let j=0;j<24;j++){
    const a=tau*j/24
    box(j%2?brass:lagoon,x+.864*sin(a),.002,-6.52+.864*cos(a),.041,.004,j%2?.931:.668,goldEdge,0,a)
   }
   disc(deep,x,.004,-6.52,.817,.005,enamel,0)
   disc(ochre,x,.007,-6.52,.628,.002,goldEdge,0)
   disc(blue,x,.009,-6.52,.543,.002,enamel,0)
   // Layered ceiling recesses, warm glass discs and fluted shafts.
   box(steel,x,4.123,-6.616,w+.658,.106,10.036,metal)
   for(const s of B)for(const d of [1.697,3.121]){
    const u=x+s*d
    box(ink,u,4.05,-6.588,.262,.126,9.941,metal)
    box(warm,u,3.977,-6.567,.074,.026,9.691,light)
    reflect(level?cold:warm,u,-6.576,.694,7.953)
   }
   rod(brass,x,3.77,-6.52,.119,.691)
   for(let j=0;j<3;j++){
    const d=2.061-j*.44
    disc(brass,x,3.636-j*.21,-6.52,d,.09,goldEdge,0)
    disc(j===2?warm:cream,x,3.527-j*.21,-6.52,d-.099,.163,globe,0)
   }
   for(let j=0;j<8;j++){
    const a=tau*j/8
    rod(brass,x+.978*cos(a),3.837,-6.52+.978*sin(a),.031,.517)
   }
   reflect(warm,x,-6.52,4.769,3.641)
  }
  // Only the ground floor has the central two metre public doorway.
  const panes=level?[[220,252]]:[[220,224],[226,252]]
  for(const [a,b] of panes){
   const x=(a+b)*.5,w=b-a
   box(deep,x,.444,-1.631,w,.887,.283,enamel)
   box(iron,x,3.554,-1.643,w,1.167,.237,metal)
   box(cold,x,1.949,-1.68,w,2.167,.033,glass)
   box(cold,x,1.429,-1.621,w,1.069,.025,wash)
   const n=(w/2)|0
   for(let j=0;j<n;j++){
    const u=a+1.003+j*2
    box(white,u,.429,-1.794,1.991,.796,.061,wall)
    for(const s of B)box(steel,u+.946*s,1.866,-1.716,.091,2.203,.234,metal)
    box(brass,u,1.879,-1.65,.037,2.007,.053,goldEdge)
    for(const s of B)line(brass,.026,u,2.102,-1.616,u+.91*s,2.792,-1.616,goldEdge,true)
    if(j%3===1)box(cold,u+.497,2.08,-1.672,.061,1.324,.021,wash,0,0,-.182)
   }
   band(x,.912,-1.712,w,brass,.289)
   band(x,2.896,-1.651,w,brass,.261)
  }
  if(!level){
   box(green,225,3.467,-1.619,2,1.317,.168,enamel)
   for(const s of B){
    box(steel,225+s*1.075,1.373,-1.701,.147,2.744,.409,metal)
    box(brass,225+s*1.066,1.346,-1.92,.029,2.659,.036,goldEdge)
   }
   reflect(warm,225,-2.654,1.718,2.278)
  }
  for(const s of B){
   const side=236+s*15.913
   box(lagoon,side,2.087,-6.725,.157,4.174,10.55,enamel)
   for(let i=0;i<5;i++){
    const z=-2.535-i*2.089
    box(white,side-.093*s,1.012,z,.037,1.973,2.068,wall)
    box(white,side-.093*s,3.084,z,.037,1.976,2.068,tile)
    box(iron,side-.152*s,2.237,z,.106,.37,.21,metal)
    rod(warm,side-.216*s,2.26,z,.171,.866,lamp)
    for(const y of [1.844,2.677])rod(brass,side-.214*s,y,z,.218,.093,goldEdge)
    reflect(warm,side-.716*s,z,1.126,1.769)
   }
   for(const y of [.219,1.131,1.971,3.948])box(brass,side-.15*s,y,-6.734,.09,.042,10.366,goldEdge)
  }
  for(const x of [232,244]){
   for(const [a,b] of [[-12,-8],[-5,-1.45]]){
    const z=(a+b)*.5,d=b-a
    box(teal,x,2.081,z,.16,4.162,d,enamel)
    for(const s of B){
     const u=x+s*.086
     box(white,u,1.045,z,.013,2.049,d-.019,wall)
     box(white,u,3.018,z,.013,1.874,d-.019,tile)
     for(const y of [.287,2.047,3.707])box(brass,u+s*.009,y,z,.014,.052,d-.056,goldEdge)
    }
   }
   box(indigo,x,3.453,-6.5,.182,1.411,3,metal)
   for(const s of B){
    box(steel,x,1.381,-6.5+s*1.569,.21,2.762,.132,metal)
    box(brass,x,1.387,-6.5+s*1.512,.214,2.747,.022,goldEdge)
    const n=x===232?s>0?0:1:s>0?1:2
    const plaque=orient('Room guide '+x+' / '+s+' / '+level,floor,x+s*.106,3.167,-6.5,s*H)
    parent=plaque
    box(teal,0,0,.001,2.567,.429,.029,enamel)
    type(glazeNames[n][level],cream,0,.007,.038,.178,light)
    parent=floor
   }
  }
  // The lift bay and, downstairs only, an overlook onto the original
  // tiled plunge pool are the only breaks in the back wall.
  const walls=level?[[220,235],[237,252]]:[[220,226.5],[231.5,235],[237,252]]
  for(const [a,b] of walls){
   const w=b-a,n=Math.ceil(w/1.774)
   box(deep,(b+a)/2,2.074,-11.961,w,4.148,.076,enamel)
   for(let i=0;i<n;i++){
    const u=a+(i+.5)*w/n
    box(white,u,1.011,-11.909,w/n-.006,1.998,.026,wall)
    box(white,u,3.062,-11.915,w/n-.006,2.048,.029,tile)
   }
   for(const y of [.232,2.042,3.978])band((a+b)/2,y,-11.912,w,brass,.064)
  }
  for(const x of [220.676,223.223,226.128,232.833,239.319,242.76,245.857,249.873,251.286])sconce(x,2.308,-11.788)
  parent=floor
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
  parent=root
  box(deep,236+1.447*s,4.313,-13.501,.105,9.125,2.998,metal)
  box(steel,236+1.339*s,4.226,-13.286,.099,9.108,.094,metal)
 }
 box(iron,236,4.345,-14.955,3,9.234,.09,metal)
 box(ink,236,-.453,-13.521,3,.281,2.958,metal)
 box(iron,236,8.813,-13.489,3,.231,3.031,metal)
 for(const [level,p] of floors.entries()){
  parent=p
  for(const s of B){
   const x=236+1.246*s
   box(indigo,x,1.362,-11.897,.489,2.724,.287,metal)
   box(steel,x,1.335,-11.709,.411,2.651,.117,metal)
   for(const d of [-.144,.144])box(brass,x+d,1.324,-11.643,.03,2.635,.019,goldEdge)
   box(gold,x,2.434,-11.634,.188,.042,.044,goldEdge)
  }
  box(steel,236,-.014,-12.057,2.016,.028,.156,metal)
  box(brass,236,.003,-11.926,1.986,.006,.051,goldEdge)
  box(deep,236,3.387,-11.916,2.956,1.49,.135,enamel)
  box(ink,236,2.897,-11.804,2.72,.431,.166,metal)
  type(level?'1 / LIFT':'G / LIFT',cream,236,2.911,-11.684,.199,light)
  fan(236,3.186,-11.755,.827)
  box(ink,234.754,1.193,-11.619,.245,.49,.097,metal)
  marker(gold,234.754,1.226,-11.561,.127,light)
  for(let i=0;i<2;i++){
   const dot=shine('Landing '+level+' / car '+i)
   indicators.push({dot,i})
   box(i?warm:cold,237.182,1.121+i*.211,-11.61,.071,.122,.036,dot)
  }
  gate(p,'Landing '+level,236,-11.859,level)
 }
 parent=cabin
 box(iron,0,-.116,-.037,2.551,.209,2.863,metal)
 box(white,0,-.009,-.02,2.546,.018,2.836,tile)
 box(brass,0,.002,1.309,2.297,.004,.047,goldEdge)
 box(iron,0,2.801,-.053,2.562,.178,2.77,metal)
 box(warm,0,2.687,-.042,1.825,.054,1.663,globe)
 box(lagoon,0,1.361,-1.319,2.554,2.722,.102,enamel)
 box(walnut,0,1.339,-1.246,2.289,2.374,.042,wood)
 fan(0,1.493,-1.197,.829)
 for(const y of [.272,.563,.926,2.401])band(0,y,-1.218,2.312,brass,.049)
 for(const s of B){
  const x=1.223*s
  box(steel,x,1.351,0,.097,2.702,2.573,metal)
  box(honey,x-s*.062,1.342,-.058,.028,2.547,2.241,wood)
  box(brass,x-s*.116,.883,-.078,.054,.061,2.315,goldEdge)
  box(cold,x-s*.106,1.367,-1.174,.059,2.551,.051,light)
  box(steel,s*1.134,1.349,1.174,.267,2.689,.19,metal)
 }
 for(let i=0;i<2;i++){
  const dot=shine('Car selector '+i)
  indicators.push({dot,i})
  marker(i?warm:cold,1.03,1.117+i*.261,-1.16,.147,dot)
 }
 gate(cabin,'Car',0,1.371,-1)


 // Non-walkable plunge basin, seen through an unbroken condensation
 // screen. The oldest part of the baths is below the gallery sill.
 const bead=own(new T.SphereGeometry(.5,6,4))
 const plunge=group('Old plunge pool',229,0,-13.5)
 parent=plunge
 box(iron,0,-.774,0,5.131,.193,3,metal)
 box(white,0,-.651,.017,4.944,.071,2.766,skyTile)
 box(steel,0,1.681,-1.452,5.176,5.019,.096,metal)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*1.23
  box(white,x,.268,-1.383,1.224,1.912,.057,wall)
  box(white,x,2.438,-1.378,1.224,2.394,.063,tile)
  box(deep,x,2.162,-1.301,1.081,1.876,.078,enamel)
  box(lagoon,x,2.24,-1.251,.913,1.569,.029,enamel)
  fan(x,2.529,-1.216,.416)
  for(const s of B)box(brass,x+s*.355,1.936,-1.211,.025,.971,.014,goldEdge)
  box(j%2?cold:jade,x,.363,-1.285,1.112,.056,.097,waterEdge)
 }
 box(silver,0,4.096,0,5.253,.207,3.009,metal)
 for(const s of B){
  box(white,2.483*s,1.656,-.049,.116,4.74,2.91,wall)
  box(bone,2.296*s,.104,-.012,.446,.123,2.729,enamel)
  box(cold,s*2.357,2.007,0,.036,3.211,.056,waterEdge)
  for(const z of [-.657,-.013,.616]){
   box(cream,s*2.179,.208,z,.143,.047,.55,enamel)
  }
 }
 box(ivory,0,.052,-1.115,4.713,.124,.451,enamel)
 box(ink,0,.104,-.895,4.048,.069,.064,metal)
 box(indigo,0,.117,1.445,5.012,.234,.117,enamel)
 box(gold,0,.246,1.458,4.941,.032,.087,goldEdge)
 box(cold,0,2.123,1.503,5.013,3.811,.019,glass)
 for(const s of B){
  box(iron,2.472*s,2.059,1.551,.072,4.118,.128,metal)
  box(brass,1.391*s,2.057,1.55,.036,3.956,.084,goldEdge)
  // The old handrails dip below the surface between three submerged steps.
  const x=-1.042+s*.529
  pipe(silver,.047,[[x,.055,-1.261],[x,.792,-1.262],[x,.903,-1.126],
   [x,.827,-.921],[x,.193,.017],[x,-.448,.063]])
 }
 for(let k=0;k<4;k++)box(white,-1.043,-.057-k*.129,-.739+k*.267,1.039,.122,.263,skyTile)
 box(iron,0,3.649,1.561,5.013,.921,.192,metal)
 type('PLUNGE',cream,0,3.588,1.688,.313,light)
 for(let j=0;j<2;j++){
  box(ink,0,.712+j*.11,1.555,5.025,.029,.086,metal)
  box(cream,0,.712+j*.11,1.604,4.924,.011,.016,light)
 }
 // Blown glass catches small, uneven tracks nearest the top rail.
 for(let j=0;j<61;j++){
  const x=uneven(-2.359,2.359),h=uneven(.043,.918)
  box(cold,x,3.139-h*.441,1.532,uneven(.003,.014),h,.01,wash)
  add(bead,glass,white,x,3.139-h*.941,1.521,.023,.039,.016)
 }
 const steam=shine('Vapour',.296)
 steam.map=texture(128,(u,v)=>{
  const x=(u-.5)*2,y=(v-.5)*2
  const w=x*.941+.207*sin(y*5.52+.62*sin(9*x))
  const fade=clamp(1-1.31*w*w-.943*y*y)
  const billow=.28+.29*cos(y*13+w*4)+.18*sin(x*18+cos(y*43))
  return [221+rand()*31,Math.max(0,fade*(69+218*billow))]
 })
 const wisps=[]
 for(let i=0;i<10;i++){
  const g=group('Vapour '+i,uneven(-1.899,1.899),.772,uneven(-.52,.94),plunge)
  wisps.push({g,x:g.position.x,phase:i*.381})
  parent=g
  add(sheet,steam,i%2?cold:ivory,0,0,0,1.014+rand()*.739,.773+rand()*.849,1)
 }
 parent=plunge
 const glazeWater=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.769,depthWrite:false}))
 glazeWater.name='Moving caustics'
 const p=[],f=[],rgb=[]
 const nr=58,nc=30
 for(let j=0;j<=nc;j++)for(let i=0;i<=nr;i++){
  const a=j*(nr+1)+i
  p.push(4.236*(i/nr-.5),-.132,2.384*(j/nc)-.953)
  rgb.push(.068,.316,.34)
  if(i&&j)f.push(a-nr-2,a-1,a,a-nr-2,a,a-nr-1)
 }
 const water=surfaceMesh('Plunge water',plunge,glazeWater,p,f,rgb)
 const waves=water.geometry.attributes
 function ripple(t){
  for(let j=0;j<=nc;j++)for(let i=0;i<=nr;i++){
   const k=(j*(nr+1)+i)*3,x=p[k],z=p[k+2]
   const a=sin(x*6.061-z*8.19+t*.794),b=sin(14.09*z-1.927*t+x*4.152)
   const r=sin(13.713*x+1.31*b+1.71*a+.479*t)
   const spec=(.5+.5*r)**7*(.63+.32*b)
   waves.position.array[k+1]=-.118+a*.013+b*.017
   waves.color.array[k]=.021+.219*spec
   waves.color.array[k+1]=.243+.326*spec+.078*a
   waves.color.array[k+2]=.261+.337*spec+.068*b
  }
  waves.position.needsUpdate=true;waves.color.needsUpdate=true
 }


 function station(id,title){
  const active=id===3||id===4?1:0
  return target(title,id,id===0?street:floors[active],stops[id],1.18,id===0?1.76:-11.65,id===0?PI:0)
 }
 function counter(base,x,w){
  parent=base
  box(deep,x,.409,-11.237,w,.818,.391,enamel)
  for(let j=0;j<6;j++){
   const u=x+(j-2.5)*w/6
   box(walnut,u,.448,-11.031,w/6-.011,.706,.032,wood)
   for(const s of B)box(honey,u+s*w/17,.443,-11.006,.028,.644,.024,wood)
  }
  box(brass,x,.749,-11.01,w,.031,.024,goldEdge)
  box(oak,x,.847,-11.24,w+.021,.087,.49,wood)
  box(bone,x,.901,-11.244,w+.03,.024,.504,enamel)
  shadow(x,.004,-11.214,w+.236,.587)
 }
 function clothGrid(g,name,n,k,fn){
  const points=[],faces=[],col=[]
  for(let v=0;v<=k;v++)for(let u=0;u<=n;u++){
   const [x,y,z,c,light=1]=fn(u/n,v/k)
   points.push(x,y,z)
   col.push(...new T.Color(c).multiplyScalar(light).toArray())
   if(v&&u){
    const a=v*(n+1)+u
    faces.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
  }
  return surfaceMesh(name,g,paint,points,faces,col)
 }
 function towel(g,x,y,z,w,d,c=ivory){
  parent=g
  box(c,x,y,z,w,.077,d,cotton)
  ball(c,x,y,z+d*.49,w+.006,.077,.072,cotton)
  clothGrid(g,'Terry edge',17,6,(u,v)=>{
   const q=.003*sin(31*u)+.002*cos(u*13)+.002*sin(16*u+7*v)
   return [x+w*(u-.5),y+.039+q,z+d*(v-.5),c,.863+.132*rand()]
  })
  for(const s of B){
   const u=x+s*(w*.5-.037)
   box(0xe2d8c1,u,y,z+d*.5+.019,.019,.064,.038,cotton)
   box(0xe2d8c1,u,y+.047,z,.019,.006,d,cotton)
  }
 }
 // Street receiver. Staggered jack rows, a curved resin hand-set and
 // the worn brass mouthpiece give the party line its own silhouette.
 const phone=station(0,'Public switchboard')
 parent=phone
 corner(indigo,0,.028,-.077,.826,.642,.202,.047)
 corner(brass,0,.019,.036,.769,.591,.032,.052,goldEdge)
 corner(lagoon,0,.017,.059,.713,.552,.026,.034)
 for(const s of B)for(const k of B)stud(s*.327,.022+k*.226,.074,.021)
 box(ink,.121,.192,.083,.344,.096,.019,tar)
 type('BATHS',warm,.121,.194,.096,.049,light)
 for(let i=0;i<3;i++)for(let j=0;j<4;j++){
  const x=.007+.077*j,y=.088-.079*i
  marker(i===1&&j===1?flame:soot,x,y,.096,.049,i===1&&j===1?light:tar)
 }
 box(gold,.122,-.187,.087,.301,.067,.023,goldEdge)
 slats(ink,.122,-.202,.101,.228,3,.014)
 const handset=group('Black handset',-.191,.009,.121,phone)
 parent=handset
 box(soot,0,0,.07,.086,.421,.077,tar)
 for(const s of B){
  disc(0x121719,0,.192*s,.03,.153,.115,tar)
  disc(brass,0,.192*s,.097,.125,.024,goldEdge)
  disc(soot,0,.192*s,.113,.106,.016,tar)
  for(let j=0;j<7;j++)rod(iron,.032*sin(j*tau/7),.192*s+.032*cos(j*tau/7),.127,.011,.009,metal,H)
 }
 parent=phone
 for(let k=0;k<29;k++){
  const t=k/28
  add(fineRing,tar,ink,-.193+.274*t,-.216-.128*sin(PI*t)+.164*t,.168,.038,.038,.038,.411,.816)
 }

 // The counter facing the public opening. The worn comb has one lost
 // tooth and the adjacent tooth is snapped off above the dark pile.
 counter(floors[0],225,4.666)
 parent=floors[0]
 box(walnut,225.171,.814,-11.589,1.009,.151,.537,wood)
 box(bone,225.171,.902,-11.589,1.039,.028,.539,enamel)
 const towels=station(1,'Towel counter')
 for(let i=0;i<4;i++)towel(towels,0,-.224+i*.086,.119,.657-.007*i,.411)
 for(let i=0;i<3;i++)towel(towels,.786,-.224+i*.086,.462,.455,.312)
 const comb=group('Chipped green comb',0,.144,.216,towels)
 comb.rotation.set(-.768,.062,-.041,'YXZ')
 parent=comb
 box(0x156647,0,.048,0,.434,.045,.024,enamel)
 for(const s of B)ball(0x21744c,.214*s,.048,0,.039,.045,.024,enamel)
 box(0x73c590,0,.061,.014,.403,.005,.004,enamel)
 for(let j=0;j<26;j++){
  if(j===9)continue
  const h=j===10?.037:.099,x=(j-12.5)*.016
  box(0x147454,x,.03-.5*h,0,.008,h,.012,enamel,0,0,j===8?.036:0)
  if(j!==10)add(bead,enamel,0x254932,x,.03-h,0,.008,.009,.012)
 }
 const basinTag=orient('Towels plate',floors[0],225,2.221,-11.829,0)
 parent=basinTag
 box(deep,0,0,0,1.582,.322,.051,enamel)
 type('TOWELS',cream,0,0,.042,.165,light)

 // A heavy navy coat hangs loose on a bent brass hanger. Overlapping front panels bow
 // forward from the back lining with a worn hem and a hand-stitched cuff.
 const locker=station(2,'Locker 14')
 parent=locker
 box(ink,0,-.109,-.176,1.073,2.14,.136,metal)
 for(const s of B){
  box(lagoon,s*.493,-.119,.113,.066,2.121,.544,enamel)
  box(steel,s*.491,-.119,.395,.071,2.107,.021,metal)
 }
 box(indigo,0,-.604,.05,.981,.067,.542,enamel)
 box(steel,0,.676,.074,1.042,.076,.534,metal)
 box(sea,0,.531,.327,1.054,.238,.067,enamel)
 box(gold,0,.533,.371,.379,.187,.023,goldEdge)
 type('14',ink,0,.533,.391,.122,metal)
 box(lagoon,0,.837,.224,1.048,.302,.231,enamel)
 slats(steel,0,.779,.344,.467,6,.024)
 box(glaze,0,-.941,.224,1.054,.458,.276,enamel)
 slats(silver,0,-1.113,.369,.416,4,.027)
 const open=orient('Open locker door',locker,-.484,-.041,.371,.272)
 parent=open
 box(sea,-.454,0,0,.903,1.012,.052,enamel)
 for(const s of B)box(brass,-.452,.426*s,.032,.823,.023,.012,metal)
 box(iron,-.818,0,.053,.066,.213,.054,metal)
 parent=locker
 rod(silver,0,.318,.036,.021,.896,metal,0,0,H)
 path(brass,.017,[[.044,.329,.08],[0,.383,.064],[-.057,.351,.071],[0,.254,.071],
  [-.311,.134,.081],[.314,.134,.081],[0,.254,.071]],goldEdge)
 const hanging=group('Locker 14 / garment',0,0,0,locker)
 hanging.userData.site=2
 parent=hanging
 const navy=0x152539,worn=0x32475f
 clothGrid(hanging,'Navy lining',24,24,(u,v)=>{
  const a=2*u-1
  return [a*(.31-.046*v),-.521+.756*v-.034*a*a*v,.065+.049*cos(a*3.138)+.014*sin(23*a),navy]
 })
 for(const s of B){
  clothGrid(hanging,'Coat front '+s,16,21,(u,v)=>{
   const x=s*(.014+.282*u+.026*cos(v*4.683))+.006
   const y=-.537+.763*v-.066*u*v**5+.008*cos(9*u)*(1-v)
   const z=.107+.119*(1-u*u)+.024*cos(16*u-.846*v)
   return [x,y,z,u<.071||v<.034?worn:navy,.887+rand()*.126]
  })
  path(worn,.039,[[s*.107,.188,.211],[s*.138,.097,.218],[s*.036,.006,.24]],cotton)
  path(navy,.141,[[s*.234,.138,.126],[s*.31,.093,.145],[s*.352,-.196,.152],
    [s*.306,-.357,.221]],cotton)
  ball(navy,s*.251,.125,.117,.198,.139,.165,cotton)
  rod(s>0?0x418558:worn,s*.308,-.368,.221,.152,.121,cotton,0,0,-s*.296)
 }
 for(let k=0;k<8;k++){
  const a=(k-3.5)*.015
  line(cream,.004,.306+a,-.342-a*.29,.294,.312+a,-.359-a*.29,.297,cotton,true)
 }
 for(let k=0;k<4;k++)disc(brass,.017,-.059-k*.112,.261,.023,.011)
 for(let j=0;j<4;j++)for(const s of B){
  const u=248+s*(1.614+j*.979)
  if(u<244.24||u>251.63)continue
  parent=floors[0]
  box(j%2?glaze:sea,u,1.066,-11.688,.938,2.116,.446,enamel)
  for(const y of [.216,1.851])slats(iron,u,y,-11.459,.406,4,.034)
  box(brass,u+.277,1.123,-11.438,.121,.219,.028,metal)
  marker(iron,u+.277,1.124,-11.404,.069,metal)
 }

 // Thermostatic bank. Three raised brass caps latch flush and move a
 // single pointer, readable without relying on the colour of the lamps.
 const keys=[],lights=[]
 const selector=station(3,'Temperature selector')
 parent=selector
 corner(deep,0,.052,-.037,1.197,.73,.251,.084)
 corner(brass,0,.031,.097,1.132,.664,.036,.072,goldEdge)
 corner(indigo,0,.029,.124,1.091,.612,.026,.053)
 for(const s of B)for(const k of B)stud(.493*s,.024+k*.244,.145,.021)
 box(iron,0,.242,.145,.891,.059,.011,metal)
 for(let i=0;i<25;i++)box(cream,(i-12)*.031,.245,.154,.005,i%4?.023:.044,.004,cotton)
 const pointer=group('Selector needle',0,.241,.17,selector)
 parent=pointer
 box(flame,0,0,0,.017,.069,.014,light)
 for(const [index,title] of ['COLD','WARM','HOT'].entries()){
  const m=shine(title+' lamp'),x=(index-1)*.314,c=[cold,warm,0xff6d33][index]
  parent=selector
  lights.push(m)
  box(soot,x,.118,.151,.278,.115,.023,tar)
  type(title,c,x,.118,.168,.066,m)
  disc(iron,x,-.068,.149,.216,.047,tar)
  loop(silver,x,-.068,.184,.199,metal)
  const k=group(title,x,-.068,.196,selector)
  k.userData.index=index
  keys.push(k);parent=k
  disc(brass,0,0,0,.169,.069,goldEdge)
  disc(ochre,0,0,.039,.143,.014,goldEdge)
  disc(c,0,0,.054,.081,.016,m)
  for(let j=0;j<=index;j++)box(iron,.013*(j-index*.5),0,.066,.006,.041,.003,metal)
 }
 for(const s of B)for(let j=0;j<3;j++){
  parent=floors[1]
  const x=225+s*(.773+j*.215)
  pipe(j%2?steel:brass,.073,[[x,.118,-11.704],[x,2.137+j*.128,-11.704],
   [x+s*.251,2.377+j*.128,-11.69],[x+s*.251,3.991,-11.69]])
  for(const y of [.609,1.821])rod(indigo,x,y,-11.704,.109,.092)
 }
 parent=floors[1]
 box(iron,225,1.992,-11.716,2.234,.343,.106,metal)
 type('TEMPERATURE',cream,225,1.994,-11.647,.176,light)
 counter(floors[1],248,4.946)
 const gauge=station(4,'Pressure gauge')
 parent=gauge
 disc(iron,0,.091,-.064,.641,.218)
 disc(brass,0,.091,.062,.601,.077,goldEdge)
 disc(linen,0,.091,.113,.53,.037,enamel)
 loop(steel,0,.091,.142,.531,metal)
 for(let n=0;n<51;n++){
  const a=(n-25)*.084
  box(n>41?brick:ink,.211*sin(a),.091+.211*cos(a),.137,n%5?.003:.009,n%5?.021:.046,.003,metal,0,0,-a)
 }
 type('PRESSURE',deep,0,.004,.139,.029,metal)
 const dial=group('Pressure hand',0,.091,.144,gauge)
 parent=dial
 box(red,0,.083,0,.008,.228,.004,matte)
 parent=gauge
 disc(brass,0,.091,.158,.034,.018)
 disc(white,0,.091,.179,.516,.012,glass)
 for(const s of B){
  rod(steel,s*.184,-.21,-.07,.041,.104)
  const x=s<0?-.266:.252
  pipe(steel,.041,[[x,.087,-.028],[x+s*.151,.087,-.028],[x+s*.151,-.242,-.028]])
 }
 box(iron,0,-.232,.017,.911,.067,.247,metal)
 parent=floors[1]
 box(oak,248,.877,-11.535,1.069,.124,.492,wood)
 for(const x of [246.056,246.394,247.038,249.786,250.192]){
  rod(brass,x,2.342,-11.618,.126,3.441)
  for(const y of [1.303,2.38,2.71,3.749])rod(iron,x,y,-11.618,.183,.092)
  loop(rust,x,1.536,-11.398,.267,metal)
  for(let j=0;j<3;j++)box(rust,x,1.536,-11.399,.238,.018,.022,metal,0,0,PI*j/3)
 }


 // The last action remains legible directly at the return counter.
 const hatch=station(5,'Towel return')
 parent=hatch
 corner(deep,0,.013,-.103,1.174,.864,.227,.091)
 corner(brass,0,.015,.016,1.104,.778,.051,.073,goldEdge)
 corner(indigo,0,0,.055,1.052,.711,.035,.06,tar)
 box(green,0,.273,.078,.714,.124,.027,enamel)
 type('RETURN',ivory,0,.276,.101,.071,light)
 box(soot,0,.014,.088,.819,.383,.017,tar)
 box(steel,0,-.214,.224,.962,.078,.402,metal)
 marker(warm,.421,.269,.123,.091,amber)
 const flap=group('Hatch leaf',0,.178,.106,hatch)
 parent=flap
 box(lagoon,0,-.155,0,.838,.321,.036,enamel)
 box(brass,0,-.281,.028,.581,.023,.047,goldEdge)
 for(const s of B)stud(s*.372,-.05,.029)
 const clean=group('White towel',0,-.107,.274,hatch)
 towel(clean,0,0,0,.539,.277)
 towel(clean,.014,.091,.003,.552,.254)
 const hot=group('Hot towel',0,-.116,.247,hatch)
 towel(hot,0,0,0,.599,.238,bone)
 towel(hot,-.027,.09,.002,.546,.266,cream)
 const tally=group('Green tally',0,-.122,.035,flap)
 parent=tally
 for(let i=0;i<4;i++)box(0x61cb82,(i-1.5)*.067,0,0,.017,.118,.005,cotton,0,0,.017*i)
 line(0x61cb82,.017,-.153,-.047,.004,.173,.049,.004,cotton,true)
 const heat=group('Hatch steam',0,.021,.34,hot)
 parent=heat
 for(const s of B)add(sheet,steam,white,s*.072,.183,0,.303,.439,1)
 const attendants=attendants89(floors)
 const ambient=poolLight('Porcelain wash',root,0xffd89e,225,2.82,-10.206,5.72,4.61)
 const aqua=poolLight('Pool diffusion',plunge,0x5fdfe8,0,1.941,.547,5.44,5.192)
 const cabinetLight=poolLight('Auxiliary boiler',floors[1],0xff8d48,247.415,1.22,-11.16,0,2.12)
 const motorLamp=poolLight('Work light',floors[1],0xffcb83,248.09,2.498,-10.728,5.24,4.202)
 const mobileLamp=poolLight('Gallery light',root,0xffce9a,236,2.641,-10.336,4.27,5.236)
 const drops=shine('Rain fall',.211)
 const rain=own(new T.InstancedMesh(cube,drops,227))
 rain.name='Rain on pier';rain.frustumCulled=false;street.add(rain)
 const wetRings=own(new T.InstancedMesh(rippleRing,ringShine,44))
 wetRings.name='Wet flags';wetRings.frustumCulled=false;street.add(wetRings)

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


 let disposed=false,prior=-1,last,keyTime,frame=-1
 function update(t=0,state={}){
  if(disposed)return
  t=Number.isFinite(t)?t:0
  state=state||{}
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<6?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const level=state.level===1?1:0
  const height=Number.isFinite(state.height)?pitch*fraction(state.height/pitch):pitch*level
  const door=fraction(state.door),day=state.sky===2
  const wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  hanging.visible=!state.carried&&decision!==2
  cabinetLight.intensity=state.heated?1.79:0
  cabin.position.y=height
  const nearest=Math.round(height/pitch)
  const arrived=Math.abs(height-nearest*pitch)<.008
  for(const panel of panels){
   const {x,s,k,leaf}=panel
   const d=arrived&&(panel.level===-1||panel.level===nearest)?door:0
   leaf.position.x=x+s*((k+.5)*(1-d)/3+1.175*d)
  }
  for(const {dot,i} of indicators)dot.color.setScalar(i===nearest?1.817:.14)
  if(index!==prior||last>t)keyTime=t
  const latch=Math.exp(-13*(t-keyTime))
  for(let j=0;j<3;j++){
   lights[j].color.setScalar(index===j?1.914:.347)
   keys[j].position.z=index===j?.172-.007*latch:.219
  }
  pointer.position.x=.314*(index-1)
  dial.rotation.z=.884-.916*index+(state.heated?.196:0)+.031*sin(5.211*t)+.052*latch
  handset.rotation.z=site===0?.021*sin(4.208*t):0
  last=t;prior=index
  clean.visible=decision===1
  amber.color.setScalar(decision===2?2.629:.139)
  tally.visible=decision===3
  flap.rotation.x=decision===4?-1.29:0
  hot.visible=decision===4
  heat.position.y=.048+.022*sin(t*2.427)
  heat.scale.x=.892+.144*sin(1.899*t)
  attendants.update(t,{site,decision})
  const now=Math.floor(t*30)
  if(frame!==now){ripple(now/30);frame=now}
  for(const {g,x,phase} of wisps){
   const h=(phase+t*.139)%1
   g.position.x=x+.142*sin(h*tau+phase*3.49)
   g.position.y=.193+1.686*h
   g.rotation.z=.321*sin(t*.793+phase)
   g.scale.setScalar(.289+.943*sin(PI*h))
  }
  steam.opacity=.261+.04*sin(t*.713)
  const pulse=.5+.5*sin(t*1.41)
  waterEdge.color.setScalar(1.02+.23*pulse)
  aqua.intensity=5.226+.611*pulse
  facade.color.setScalar(day?.922:1.634)
  lamp.color.setScalar(day?.876:1.611)
  globe.color.setScalar(day?.779:1.209)
  glass.opacity=wet?.168:.136
  glassLight.opacity=wet?.282:.178
  stone.roughness=wet?.187:.512
  ambient.intensity=day?4.332:6.281
  motorLamp.intensity=day?4.011:6.09
  mobileLamp.position.set(([216,225,248,225,248,241][site]??236),height+2.498,site===0?.489:-10.21)
  mobileLamp.color.setHex(site===5&&decision===2?0xff9d37:level?0xb3deff:0xffce9a)
  mobileLamp.intensity=site===1||site===4?1.013:4.642
  ripples.position.x=235+.144*sin(t*.719)
  ripples.position.y=seaLevel+.034*sin(t*2.61)
  rain.visible=wetRings.visible=wet
  if(wet){
   o.rotation.set(.067,0,.158)
   for(let i=0;i<rain.count;i++){
    const h=(t*(.936+.089*(i%7))+.241*i)%1
    const x=212.183+(i*.61803%1)*45.432,z=-1.109+(i*.20967%1)*4.13
    const beneath=(Math.abs(x-225)<1.518&&z<.123)||(Math.abs(x-216)<1.133&&z>1.004)
    rain.setMatrixAt(i,axis(x+h*.233,6.827-h*(beneath?3.59:6.787),z,.004,.113+.024*(i%5),.004))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(-H,0,0)
   for(let i=0;i<wetRings.count;i++){
    const size=.027+.159*((t*.992+i*.483)%1)
    wetRings.setMatrixAt(i,axis(212.119+(i*.618%1)*45.699,.014,-1.069+(i*.731%1)*2.139,size,size,1))
   }
   wetRings.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,index,decision,door,height,level,wet,coat:hanging.visible,heated:!!state.heated})
 }
 function dispose(){
  if(disposed)return
  disposed=true;attendants.dispose()
  root.removeFromParent();root.clear()
  for(const resource of pool)resource.dispose?.()
  pool.clear()
 }
 update();prior=-1
 return {root,update,dispose}
}

function attendants89(floors){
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

 function character(tech,station,x,z){
  const name=tech?'Tomas Reed':'Dora Webb'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=tech?'Pump mechanic':'Bath attendant'
  const chest=group(root,name+' / chest',0,tech?978:887)
  const head=group(chest,name+' / head',0,tech?627:602,tech?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=tech?0xb36944:0xe1b597,shade=tech?0x6d3126:0x946154
  const flush=tech?0xd57e58:0xca8577,tint=tech?0xe5a774:0xffdcbb
  const hairBase=tech?0x241818:0xa8a29e,streak=tech?0x714531:0xe8dfce
  const jacket=tech?0x1a5742:0x826994,edge=tech?0x53866c:0xe2c7d8,coat=cloth
  const eyeshade=tech?0x502a1f:0x466263
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=tech?[
   [-119,1,42,39,35],[-115,22,87,18,-5],[-104,45,98,11,-33],[-91,64,93,1,-52],
   [-66,72,93,1,-71],[-42,71,94,3,-87],[-21,75,95,1,-104],[0,74,87,-1,-109],
   [17,73,91,-4,-113],[43,72,87,-6,-109],[66,67,83,-9,-101],
   [88,59,68,-8,-86],[104,46,49,-9,-67],[119,21,20,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-108,1,47,38,22],[-105,19,78,18,1],[-99,35,91,9,-23],[-88,54,87,0,-45],
   [-69,67,87,-1,-68],[-48,68,91,-2,-84],[-23,73,90,1,-98],[0,71,87,-1,-105],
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
   const w=abs(x),k=tech?1.059:.961,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=tech?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(tech?4.1:6.46)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(tech?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(tech?17:19)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(tech?1.631:4.71)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=tech?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   if(!tech)ellipsoid(head,steel,silver,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(tech?6:4)+(tech?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(tech?1:3);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(!tech)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(tech?6:18);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(tech?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,tech?5.06:4.38,v)+(tech?.54:1.41)*q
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
     (v-.5)*(tech?7.34:4.98)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),tech?hairBase:0x796356,.87+.19*random()]
   },s<0)
  }
  if(!tech)for(let j=0;j<4;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(tech?27.6:26.6),f=max(0,1-a*a)**.721
   const line=(tech?1.4:3.31)*a*a+.7*a
   const y=line+mix(tech?-8:-5,(tech?5.99:4.26)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,tech?0xb2645b:0xb87064,flush,shade,0x301a1c,shade,tech?0x854137:0x943f36,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(tech?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(tech){
   // Springy damp curls, tapered around the ears. Each clump has a
   // short corkscrew highlight. The hairline has its own lifted fringe.
   for(let j=0;j<5;j++){
    const count=24-j*3
    for(let i=0;i<count;i++){
     const u=(i+.46*(j%2))/count
     const q=scalp(u,.064+j*.207)
     const front=cos(TAU*(u-.5))
     const g=(12+random()*6)*(j===0&&front<.4?.71:1.1)
     q[1]+=j?-1.7:front>.6?-11:7.28
     ellipsoid(head,hair,dye(hairBase,streak,.06+random()**3*.286),...q,g,g*1.28,g,.58*sin(i*2.6),7,5)
     if(j>2||i%2)continue
     tube(head,hair,dye(hairBase,streak,.34),
      path(9,v=>[q[0]+.87*g*sin(v*6.52),q[1]+1.054*g*cos(v*6.52),q[2]+g*v]),1.64,9,4)
    }
   }
   for(const s of signs){
    for(let j=0;j<16;j++){
     const u=.06+j*.94/16
     stroke(s,t=>[1+20*u+t*6,-48-u*4-t*7,1.31+.92*sin(t*PI)],dye(hairBase,shade,.21+random()*.61),.665,5)
    }
    for(let j=0;j<53;j++){
     const x=s*(8+random()*43),y=-79-random()*21
     if(abs(x)>profile(y,1)-3)continue
     ellipsoid(head,hair,dye(colour,shade,.59),x,y,face(x,y)+.72,.419,.773,.388,.1,4,3)
    }
   }
  }else{
   // A rolled silver set and fine readers, with a knotted cord running
   // around the temples and below the jaw.
   for(let j=0;j<5;j++){
    const count=19-j*2
    for(let i=0;i<count;i++){
     const u=(i+.461*(j%2))/count
     const q=scalp(u,.024+.219*j)
     const a=TAU*(u-.5),g=13+4*random()
     ellipsoid(head,hair,dye(hairBase,streak,.16+.711*random()),...q,g,g*1.265,g,a*.217,8,6)
     tube(head,hair,dye(hairBase,streak,random()),
      path(11,t=>[q[0]+g*(cos(a)*cos(7.72*t)+.9*t*sin(a)),
       q[1]+g*(sin(7.72*t)+.281),q[2]+g*(.9*t*cos(a)-sin(a)*cos(7.72*t))]),4,11,4)
    }
   }
   for(const s of signs){
    loop(head,steel,brass,t=>[s*(33.5+27.8*cos(TAU*t)),-8+20.3*sin(TAU*t),108-8.65*cos(TAU*t)],1.44)
    tube(head,steel,brass,[[6*s,-4,115],[0,3,116],[-6*s,-4,115]],1.23)
    tube(head,steel,brown,[[61*s,-4,101],[74*s,1,62],[75*s,3,5],[75*s,-3,-11]],1.61)
    tube(head,cloth,0x522537,[[69*s,1,42],[85*s,-31,23],[87*s,-91,8],[84*s,-131,-19],[63*s,-107,-63]],1.43,24)
    for(let k=0;k<7;k++)ellipsoid(head,steel,k%2?brass:0x7f4564,86*s,-48-7*k,23-2.11*k,2.68,3.38,2.71,0,6,4)
    stroke(s,t=>[16+17*t,-46-21*t,1],dye(shade,colour,.48),.581)
    stroke(s,t=>[9+20*t,-87+3.16*t,.714],dye(shade,colour,.43),.47)
   }
  }
  const high=tech?978:887
  for(const s of signs){
   const X=s*95
   form(root,cloth,tech?0x204937:0x433544,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[tech?188:166,79,82,1,X],[tech?195:171,53,57,0,X]],.01,22)
   for(const h of [32,tech?168:142])
    form(root,rubber,tech?green:brown,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  // Pressed collegiate collar or an open-neck work suit. The small
  // ceramic pin and the shirt pocket gauge sit above the counter edge.
  ellipsoid(chest,cloth,tech?0x9d896b:0xf4ecd5,0,408,62,89,83,84)
  for(const s of signs){
   tube(chest,cloth,edge,[[s*4,263,158],[s*61,354,152],[s*85,407,117],[s*61,481,49]],tech?11:15,17,7,.61)
   if(!tech){
    tube(chest,cloth,0xffead7,[[s*16,282,158],[s*59,357,157],[s*96,411,114]],2.74,15)
    ellipsoid(chest,cloth,0xf7eedf,s*51,423,122,32,51,19,s*.64)
   }
  }
  if(tech){
   tube(chest,cloth,navy,[[0,-132,153],[0,42,142],[0,189,128],[0,292,165]],5.11)
   grid(chest,cloth,10,9,(u,v)=>[62+82*u,239+91*v,141-41*u+16*v,0x24604a])
   tube(chest,cloth,edge,[[61,334,158],[103,331,142],[145,323,116]],6.6)
   tube(chest,steel,brass,[[96,345,139],[96,409,116]],5.6)
   tube(chest,cloth,orange,[[108,339,129],[116,394,112]],5.4)
   loop(chest,steel,silver,t=>[94+14*cos(TAU*t),375+14*sin(TAU*t),133-4*cos(TAU*t)],2.9,15)
   for(const y of [107,126])form(chest,rubber,0x573c29,[[y,174,137],[y+19,172,138]],.01)
   ellipsoid(chest,steel,brass,0,124,141,38,19,9)
  }else{
   for(let k=0;k<6;k++){
    const z=k<4?145:145+12*(k-4)
    ellipsoid(chest,eyes,0xffefce,0,-107+74*k,z,6.4,6.4,4.1,0,8,5)
   }
   for(const s of signs)tube(chest,cloth,edge,[[s*119,18,113],[s*96,178,112],[s*106,279,129]],2.1)
   ellipsoid(chest,steel,brass,-94,350,135,24,22,4)
   ellipsoid(chest,eyes,teal,-94,350,138,19,17,3)
   for(let k=-2;k<=2;k++)tube(chest,steel,silver,[[-94+k*2,341,142],[-94+k*5,356-abs(k),142]],1.32,3)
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
   if(tech)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=tech?.291:2.48
  function pose(t,p){
   const listening=p.site===(tech?4:1)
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
   chest.rotation.set(.042+.012*breath,(tech?-.17:.17)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.34)
   head.rotation.y=.077*sway+(tech?-1:1)*(listening?.311:.61)
   
   for(const {arm,elbow,wrist,s} of arms){
    const point=tech?s<0:s>0
    const show=gesture*(point?.69:.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const dora=character(false,floors[0],224.298,-11.666)
 const tomas=character(true,floors[1],248.702,-11.668)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){dora.pose(t,p);tomas.pose(t,p)},
  dispose(){
   dora.root.removeFromParent()
   tomas.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
