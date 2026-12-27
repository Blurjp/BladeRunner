// Low Water Post. Metres from the quay extension used by Last Bus.
// The player enters from x=164 and looks south across the sorting basin.
import * as T from 'three'
export const origin88=[232,.155,10.34]
const positions=[170,178,201,185,196,208]
function world(x,y,z){return [origin88[0]+x,origin88[1]+y,origin88[2]+z]}
export function views88(site){
 if(!Number.isInteger(site)||site<0||site>=positions.length)return null
 const x=positions[site],hall=site===3||site===4
 const eye=world(x+(hall?.065:-.072),[1.762,1.469,1.712,1.657,1.871,1.541][site],hall?-14.551:.232)
 return {
  eye,target:world(x,1.18,hall?-16:1.76),
  width:[1.342,1.16,1.342,1.254,1.244,1.19][site],
  height:[1.082,1.03,.986,.863,.943,1.156][site]
 }
}
export const portraits88={
 0:{eye:[401.6,1.77,11.07],target:[401.244,1.7,12.562],width:.77,height:.91},
 2:{eye:[433.4,1.72,11.07],target:[433.757,1.633,12.542],width:.77,height:.91}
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

export function mailroom88(){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Low Water Post';root.position.set(...origin88)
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
 metal=surface('Brushed steel',.317,.617),enamel=surface('Chipped enamel',.219,.111),cotton=surface('Cotton and paper',.904)
 const wash=shine('Frosting',.139),bulb=shine('Emergency strips'),light=shine('Warm fluorescent')
 const glass=own(new T.MeshStandardMaterial({color:0x7fb5ce,roughness:.135,metalness:.143,
  transparent:true,opacity:.189,depthWrite:false,side:T.DoubleSide}))
 glass.name='Unheated glazing';glass.forceSinglePass=true
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,14)),
 cone=own(new T.CylinderGeometry(.335,.5,1,19)),sphere=own(new T.SphereGeometry(.5,12,8)),
 ring=own(new T.TorusGeometry(.5,.056,6,26))
 const o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=847588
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
 seed=847588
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
 const clue=shine('Chute glass'),ramp=shine('West tide warning'),canopy=shine('East crossing strips'),
 facade=shine('Low Water Post sign'),dial=shine('Flood dial'),
 street=group('Public pier'),hall=group('Drowned exchange'),basin=group('Sorting basin')
 const shades=[0x788b8c,0x898376,0x4d6561,0x61686b]
 const paint=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.016,side:T.DoubleSide}))
 paint.name='Canvas and folded paper'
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
 function card(x,y,z,w,h,c=linen,a=0){
  box(c,x,y,z,w,h,.006,cotton,0,0,a)
  box(brick,x+.339*w,y+.262*h,z+.004,w*.195,h*.254,.003,cotton,0,0,a)
  for(let j=0;j<3;j++)box(j===0?deep:glaze,x-.141*w,y-h*(.063+j*.131),z+.005,w*(.458-.056*j),h*.033,.003,cotton,0,0,a)
 }
 function fringe(c,x,y,z,w,h,n){
  for(let j=0;j<n;j++){
   const d=h*uneven(.12,.996)
   box(c,x+w*(rand()-.5),y-d*.5,z,w*uneven(.002,.012),d,.004,tar)
  }
 }


 // The tide trough is a shallow moving mesh. Each row is displaced
 // independently. Warm window streaks and the two bridge lights break
 // into separate flecks where a transverse ripple passes through them.
 const waterMat=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 waterMat.name='Broken reflections'
 const NX=122,NZ=58,wp=[],wc=[],wi=[]
 const reflections=[
  [173.93,-8.88,1.53,.88,.43,.153],[178,-4.95,1.887,.96,.123,.062],
  [181.71,-8.76,1.034,.129,.329,.42],[185.17,-8.9,1.245,.73,.359,.172],
  [190.41,-8.84,2.43,.92,.649,.284],[195.66,-8.98,1.76,.074,.342,.417],
  [201,-5.187,1.819,.079,.523,.622],[204.89,-8.93,1.292,.536,.385,.158],
  [170.18,2.36,1.348,.891,.464,.167],[177.51,1.55,1.24,.79,.124,.046],
  [200.95,2.237,1.634,.638,.479,.212],[208.06,2.231,1.19,.136,.391,.49]
 ]
 // Precompute the spatial phases. Only the three temporal oscillators
 // need fresh trigonometric values as the clock advances.
 const reflectionMap=[],phaseMap=new Float32Array((NX+1)*(NZ+1)*6)
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){
  const x=162+i*52/NX,z=-14+j*23/NZ
  const a=i+j*(NX+1)
  wp.push(x,0,z);wc.push(.02,.06,.092)
  const p=.719*x+.691*z,q=1.84*x-z*1.146,phase=z*8.46+.713*x
  phaseMap.set([sin(p),cos(p),sin(q),cos(q),sin(phase),cos(phase)],6*a)
  if(i&&j)wi.push(a-NX-2,a-1,a,a-NX-2,a,a-NX-1)
  let r=0,g=0,b=0
  for(const [u,v,w,R,G,B] of reflections){
   const q=(x-u)/w,d=(z-v)/5.4
   const intensity=Math.exp(-q*q*1.683-d*d)
   r+=R*intensity;g+=G*intensity;b+=B*intensity
  }
  reflectionMap.push(r,g,b)
 }
 const tide=surfaceMesh('Tidal surface',basin,waterMat,wp,wi,wc)
 tide.position.y=seaLevel
 const waves=tide.geometry.attributes.position,tones=tide.geometry.attributes.color
 function ripple(t,day,wet){
  const h=wet?.093:.054,p=phaseMap
  const a0=sin(1.048*t),b0=cos(1.048*t),a1=.58*sin(1.81*t),b1=.58*cos(1.81*t)
  const a2=sin(3.6*t),b2=cos(3.6*t)
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){
   const n=(NX+1)*j+i,a=n*3,k=a*2
   const q=p[k]*b0+p[k+1]*a0+p[k+2]*b1-p[k+3]*a1
   // A low-order shift is stable for the bounded secondary phase.
   const shift=.49*q,sq=shift*shift
   const r=(p[k+4]*b2-p[k+5]*a2)*(1-sq*(.5-.04167*sq))+
    (p[k+5]*b2+p[k+4]*a2)*shift*(1-sq*(.16667-.00833*sq))
   const glint=.5+.5*r
   const gain=(day?.331:.963)*(.063+.727*glint*glint*glint)*(.772+.258*q)
   waves.array[a+1]=h*(.061*r+.657*q)
   const s=day?.129:.041+.012*q
   tones.array[a]=s*.354+gain*reflectionMap[a]
   tones.array[a+1]=s*.866+gain*reflectionMap[a+1]
   tones.array[a+2]=s*1.07+gain*reflectionMap[a+2]
  }
  waves.needsUpdate=true;tones.needsUpdate=true
 }
 parent=basin
 box(0x142e3b,192,seaLevel-.296,-5,58,.209,53,stone)
 for(let j=0;j<7;j++){
  const x=166.883+j*6.934,z=7.231+.393*cos(j)
  rod(iron,x,-1.265,z,.741,3.267)
  for(const y of [-1.743,-1.421,-.235,.262])rod(y<0?steel:orange,x,y,z,.8,.141,metal)
  rod(cold,x,.486,z,.263,.177,bulb)
  for(const y of [-1.173,-.51])if(j)line(steel,.067,x-6.934,y,7.231+.393*cos(j-1),x,y,z)
  loop(ink,x,-.943,z-.423,.974,tar,0,0,j*.443)
 }
 for(const s of B)for(const x of [168,178,185,196,201,210]){
  const z=s<0?-1.215:1.189
  rod(glaze,x,-1.717,z,.444,3.041)
  for(const y of [-.453,-1.324,-1.738])rod(iron,x,y,z,.574,.154)
 }
 // Two cantilevered approaches, identical clearances. The west handrail
 // carries flood markers, the east span has high glazed wind screens.
 const warning=group('Water over west deck',178,0,-5.225,basin)
 parent=warning
 const floodMat=surface('Shallow flood',.141,.294)
 floodMat.map=texture(128,(x,y)=>[131+79*rand()+43*cos(97*y+sin(tau*x)),255])
 box(0x365259,0,.034,0,1.993,.062,7.541,floodMat)
 for(let n=0;n<7;n++)wetRun(n%2?flame:warm,0,.069,(n-3)*1.054,1.853,.739)
 const tideRings=group('Rain rings',0,.073,0,warning)
 parent=tideRings
 for(let n=0;n<38;n++){
  const d=uneven(.073,.263)
  add(rippleRing,ringShine,n%3?cold:flame,uneven(-.808,.808),0,uneven(-3.507,3.507),d,d,1,-H)
 }
 for(const x of [178,201]){
  const east=x===201,z=-5.225,c=east?cold:flame,m=east?canopy:ramp
  parent=basin
  box(iron,x,-.271,z,2.27,.484,7.552,metal)
  for(let n=0;n<19;n++){
   const u=-1.45-(n+.5)*7.55/19
   box(east?glaze:steel,x,-.019,u,2.156,.038,.391,metal)
   for(const s of B)box(east?linen:ochre,x+s*.918,.002,u,.052,.004,.333,matte)
  }
  for(const s of B){
   const u=x+s*1.109
   for(const y of [.244,.801,1.159])box(y>1?brass:steel,u,y,z,.067,.054,7.574,metal)
   box(c,u-s*.03,.774,z,.033,.021,7.448,m)
   for(let n=0;n<5;n++){
    const d=-1.577-1.805*n
    box(iron,u,east?1.585:.727,d,.117,east?3.17:1.454,.12,metal)
    box(c,u,1.194,d,.124,.137,.134,m)
    if(!east)rod(steel,u,1.477,d,.178,.058)
    if(east&&s<0)box(iron,x,3.159,d,2.251,.11,.128,metal)
    if(n%2===0){
     rod(iron,u,-1.348,d,.204,2.733)
     line(glaze,.14,u,-1.694,d,x,-.207,d,metal,true)
    }
   }
   if(east){
    box(cold,u,2.091,z,.016,1.774,7.288,glass)
    box(iron,u,2.574,z,.081,.034,7.342,metal)
    box(cold,u-s*.083,2.982,z,.064,.046,7.29,canopy)
   }else{
    for(let n=0;n<3;n++){
     const d=-2.077-3.032*n
     rod(ink,u,1.175,d,.211,.081)
     rod(red,u,1.33,d,.169,.257,ramp)
     rod(iron,u,1.464,d,.189,.028)
     ball(red,u,1.311,d,.397,.414,.396,bloom)
    }
   }
  }
  if(east){
   box(ink,x,3.246,z,2.442,.103,7.794,metal)
   for(let i=0;i<8;i++){
    box(steel,x,3.332,-1.822-i*.973,2.398,.08,.745,metal)
    box(cold,x,3.156,-1.822-i*.973,1.482,.034,.061,canopy)
   }
  }
  for(let j=0;j<4;j++)wetRun(c,x,.004,-2.677-1.698*j,1.979,1.126)
 }


 // The head house sits on driven piles. A band of old salt damage stays
 // above the present high water. The floor itself is one clear datum.
 parent=hall
 for(let j=0;j<8;j++){
  const x=172.394+4.878*j
  rod(glaze,x,-1.744,-9.386,.532,3.261)
  box(steel,x,-1.245,-9.329,.712,2.339,.729)
  box(brick,x,-1.572,-8.948,.728,.118,.049,matte)
 }
 box(iron,189.5,-.566,-12.972,35,1.096,7.951)
 box(0x596864,189.5,-.009,-12.976,35,.018,7.943,enamel)
 for(let j=1;j<35;j++)box(iron,172+j,.0006,-12.34,.007,.001,6.568)
 for(let k=0;k<6;k++)box(iron,189.5,.0006,-10-k,34.89,.001,.009)
 for(const x of [178,201]){
  for(const s of B){
   box(ochre,x+s*.807,.002,-11.471,.052,.004,4.743,matte)
   for(let j=0;j<4;j++)box(cream,x+s*.807,.006,-9.761-j*1.022,.126,.004,.063,matte)
  }
  wetRun(x===201?cold:flame,x,.005,-10.651,1.548,3.201)
 }
 for(const [l,r] of [[172,177],[179,200],[202,207]]){
  const x=(l+r)*.5,w=r-l
  box(sea,x,.569,-9.083,w,1.139,.16,enamel)
  box(iron,x,1.18,-9.094,w,.082,.18,metal)
  box(steel,x,3.677,-9.078,w,.268,.163,metal)
  box(cold,x,2.388,-9.066,w,2.32,.041,glass)
  box(cold,x,1.605,-9.038,w,.646,.013,wash)
  box(steel,x,2.807,-9.091,w,.058,.152,metal)
  const n=Math.ceil(w/1.58)
  for(let k=0;k<=n;k++){
   const u=l+.065+(w-.13)*k/n
   box(ink,u,2.369,-9.116,.109,2.408,.152,metal)
   box(silver,u,1.271,-9.034,.022,2.537,.066,metal)
   if(k%3===1)box(warm,u,1.76,-9.176,.072,.442,.09,light)
  }
  fringe(0x285756,x,1.061,-8.998,w-.334,.714,Math.floor(w*3))
 }
 for(const x of [178,201]){
  box(steel,x,3.183,-9.116,2,.918,.177,metal)
  box(ink,x,3.035,-9.006,1.828,.464,.069,metal)
  const c=x===178?flame:cold,m=x===178?ramp:canopy
  type(x===178?'LOW WALK':'COVERED',c,x,3.044,-8.963,.178,m)
  box(c,x,2.701,-9.045,1.971,.028,.161,m)
  for(const s of B){
   box(steel,x+s*1.072,1.359,-9.111,.139,2.714,.204,metal)
   box(c,x+s*1.066,1.363,-8.996,.031,2.678,.034,m)
  }
 }
 for(const s of B){
  const u=189.5+s*17.419
  box(steel,u,2.597,-12.973,.152,5.193,7.939,metal)
  for(let j=0;j<7;j++)box(sea,u-s*.079,1.18,-9.616-1.064*j,.025,2.266,1.031,enamel)
  for(const y of [.36,1.153,2.313,4.356])box(brass,u-s*.085,y,-12.974,.021,.046,7.872,metal)
  for(let j=0;j<5;j++){
   box(iron,u-s*.086,3.17,-9.962-1.439*j,.028,1.493,1.325,metal)
   box(cold,u-s*.086,3.17,-9.962-1.439*j,.032,1.359,1.198,wash)
  }
 }
 // Cast iron trusses with a raised strip of clerestory glass. A moving
 // belt of canvas mail carriers hangs above reach under the ridge.
 box(lagoon,189.5,4.46,-9.143,35,1.326,.301,enamel)
 box(iron,189.5,5.291,-12.968,35.239,.207,8.12,metal)
 for(const z of [-10.11,-15.77]){
  box(steel,189.5,5.478,z,35.356,.273,2.019,metal)
  for(let j=0;j<39;j++)box(iron,172.41+j*.899,5.642,z,.077,.088,2.017,metal)
 }
 box(sea,189.5,5.876,-12.941,34.98,.999,3.683,enamel)
 box(steel,189.5,6.464,-12.927,35.17,.191,3.898,metal)
 for(let j=0;j<23;j++){
  const x=172.89+j*1.514
  box(ink,x,5.881,-11.057,1.428,.786,.081,metal)
  box(j%4?warm:cold,x,5.891,-11.009,1.249,.647,.033,j%4?light:wash)
  box(iron,x,5.888,-10.98,.044,.658,.028,metal)
 }
 for(let j=0;j<8;j++){
  const x=172.493+j*4.842
  for(const y of [3.709,5.107])box(iron,x,y,-12.983,.13,.11,7.733,metal)
  for(let k=0;k<7;k++)line(glaze,.071,x,k%2?5.113:3.719,-9.171-k*1.066,x,k%2?3.719:5.113,-10.237-k*1.066,metal,true)
  box(iron,x,1.94,-16.75,.229,3.892,.213,metal)
  for(const z of [-10.361,-13.718]){
   rod(ink,x,3.433,z,.047,.61)
   box(steel,x,3.087,z,2.303,.218,.46,metal)
   for(const s of B)box(j%3?warm:cold,x,2.969,z+s*.103,2.179,.044,.071,j%3?light:bulb)
   reflect(j%3?warm:cold,x,z,2.852,1.063)
  }
 }
 box(ink,189.5,4.527,-8.948,16.971,1.29,.128,metal)
 box(teal,189.5,4.52,-8.871,16.686,1.153,.046,enamel)
 type('LOW WATER POST',cream,189.5,4.531,-8.811,.839,facade)
 for(const s of B){
  for(const y of [4.281,4.467,4.651])box(ochre,189.5+s*6.553,y,-8.829,2.082,.068,.033,matte)
  const x=189.5+s*12.86
  rod(iron,x,6.781,-13.189,.116,3.283)
  for(let j=0;j<4;j++)rod(plaster,x,7.667+j*.167,-13.189,.279,.081)
  rod(flame,x,8.493,-13.189,.272,.233,ramp)
  for(const n of B)line(ink,.043,x,7.771,-13.189,x+n*2.219,5.649,-12.781)
 }
 halo(warm,189.5,4.561,-8.783,15.722,1.981)
 for(const z of [-11.655,-11.486])box(steel,189.455,3.424,z,33.46,.06,.047,metal)
 const carriers=[]
 for(let j=0;j<10;j++){
  const bag=group('Aerial mail sack '+j,174.249+j*3.368,3.466,-11.569,hall)
  carriers.push(bag);parent=bag
  loop(iron,0,-.043,0,.169)
  taper(j%2?ochre:linen,0,-.426,0,.437,.521,cotton)
  box(brick,0,-.396,.187,.141,.074,.047,cotton)
  rod(iron,0,-.166,0,.174,.089)
 }
 parent=hall
 // Pigeonholes occupy only the back band. Random occupancy is fixed for
 // a given build. Slips in neighbouring slots lean at different angles.
 box(deep,189.5,2.561,-16.903,35,5.179,.168)
 for(let i=0;i<11;i++){
  const x=174.057+i*3.069
  box(walnut,x,2.043,-16.77,2.96,1.886,.132,wood)
  for(let k=0;k<9;k++)box(oak,x-1.45+k*.363,2.046,-16.51,.029,1.828,.376,wood)
  for(let j=0;j<6;j++)box(honey,x,1.199+j*.346,-16.511,2.974,.037,.385,wood)
  for(let k=0;k<8;k++)for(let j=0;j<5;j++){
   if(rand()<.397)continue
   const h=uneven(.041,.212),u=x-1.265+k*.363,v=1.226+j*.346
   box([cream,plaster,linen,shell][(k+j+i)%4],u,v+h*.5,-16.447,.302,h,.274,cotton)
   if(rand()>.56)box(brick,u,v+h*.49,-16.298,.023,h,.019,cotton)
  }
  box(iron,x,3.038,-16.446,2.978,.1,.456,metal)
  box(warm,x,2.976,-16.266,2.891,.038,.066,light)
  box(soot,x,3.357,-16.691,1.01,.414,.208,metal)
  type(String(i+1).padStart(2,'0'),linen,x,3.363,-16.578,.207,cotton)
 }
 box(iron,189.5,.452,-16.014,34.669,.904,.807,metal)
 box(oak,189.5,.929,-16.014,34.718,.091,.914,wood)
 box(brass,189.5,.908,-15.55,34.607,.022,.021,metal)
 for(let i=0;i<28;i++){
  const x=173.093+i*1.211
  box(i%3?sea:green,x,.467,-15.606,1.168,.709,.048,enamel)
  box(steel,x,.646,-15.573,.206,.033,.03,metal)
  if(i%3===1)box(linen,x,.734,-15.573,.183,.068,.021,cotton)
  if(Math.abs(x-185)<1.46||Math.abs(x-196)<1.46||rand()<.49)continue
  const count=2+Math.floor(rand()*5)
  for(let n=0;n<count;n++){
   box(n%2?shell:cream,x,.991+.031*n,-15.943,.522,.027,.414,cotton,0,uneven(-.057,.057))
  }
  box(brick,x+.051,.974+.031*count,-15.943,.033,.016,.469,cotton)
 }
 for(const u of [185,196]){
  const s=u===185?-1:1
  rod(iron,u+s*.991,1.004,-15.936,.326,.053)
  rod(brass,u+s*.991,1.375,-15.936,.033,.754)
  line(brass,.036,u+s*.991,1.752,-15.936,u+s*.738,1.921,-15.84)
  box(sea,u+s*.752,1.86,-15.84,.341,.116,.204,enamel,0,0,s*.213)
  box(warm,u+s*.743,1.801,-15.84,.283,.021,.189,light,0,0,s*.213)
  wetRun(warm,u,.006,-15.242,2.862,.601)
 }


 // Public edge. All booth footprints stop at the rail and all four
 // inspection surfaces face local -Z, including their raised lettering.
 parent=street
 box(iron,188,-.262,0,48,.472,2.9,metal)
 for(let k=0;k<80;k++){
  const x=164.3+.6*k
  box(shades[k%4],x,-.017,0,.593,.034,2.9,stone)
  for(const s of B){
   box(ink,x,.001,1.233*s,.59,.002,.046,tar)
   if(k%2===0)box(ochre,x,.002,1.178*s,.581,.004,.033,matte)
  }
 }
 function rail(z,a,b){
  const n=Math.ceil((b-a)/2.028)
  for(let j=0;j<=n;j++){
   const x=a+(b-a)*j/n
   box(iron,x,.587,z,.084,1.174,.082,metal)
   box(steel,x,.139,z,.163,.084,.143,metal)
   if(j%3===1)box(z>0?warm:cold,x,1.174,z,.104,.046,.111,bulb)
  }
  for(const h of [.226,.703,1.122])box(h>1?brass:steel,(a+b)*.5,h,z,b-a,.039,.048,metal)
 }
 for(const [a,b] of [[164.077,176.912],[179.088,199.912],[202.088,211.908]])rail(-1.393,a,b)
 for(const [a,b] of [[164.077,168.312],[171.688,177.062],[178.938,199.312],[202.688,207.129],[208.871,211.918]])rail(1.393,a,b)
 for(const y of [.214,.733,1.119])box(iron,211.952,y,0,.067,.043,2.843,metal)
 for(const x of [165.79,173.947,181.636,189.527,197.384,205.046,210.953]){
  const z=-1.401
  rod(iron,x,1.607,z,.09,3.209)
  line(steel,.072,x,3.21,z,x,3.466,-.611)
  box(lagoon,x,3.416,-.691,.386,.149,.665,enamel)
  box(cold,x,3.33,-.667,.325,.022,.564,bulb)
  wetRun(cold,x,.006,-.563,1.333,1.732)
 }
 const desks=[]
 for(const site of [0,1,2,5]){
  const x=positions[site],staffed=site===0||site===2
  const width=staffed?3.352:site===1?1.813:1.671
  const g=orient('Pier station '+site,street,x,0,1.76,PI)
  desks[site]=g;parent=g
  box(iron,0,-.274,-.603,width,.548,1.776,metal)
  box(sea,0,-.022,-.603,width,.044,1.779,enamel)
  for(const s of B){
   const u=s*(width*.5-.065)
   box(iron,u,.978,-1.356,.102,3.206,.098,metal)
   box(steel,u,.522,.166,.133,1.044,.184,metal)
   rod(glaze,u,-1.328,-.943,.207,2.503)
   box(brass,u,.514,-.513,.042,.034,1.348,metal)
  }
  box(soot,0,.409,.018,width-.115,.818,.486,metal)
  box(site===5?brick:lagoon,0,.482,.251,width-.121,.751,.042,enamel)
  box(brass,0,.759,.283,width-.156,.031,.024,metal)
  box(iron,0,.147,.282,width-.177,.079,.028,metal)
  if(staffed){
   box(oak,0,.879,.017,width-.059,.077,.567,wood)
   box(linen,0,.925,.017,width-.059,.018,.567,enamel)
   box(glaze,0,1.082,-1.396,width,2.166,.124,metal)
   for(const s of B){
    const u=s*(width*.5-.078)
    box(iron,u,1.373,-.597,.097,2.746,1.524,metal)
    box(ink,u,2.09,.104,.155,1.203,.126,metal)
    box(brass,u,2.124,.184,.048,.996,.026,metal)
    box(silver,u,1.318,-.151,.132,.04,.548,metal)
   }
   for(let j=0;j<7;j++)for(let n=0;n<4;n++){
    const u=(j-3)*.421,h=1.094+.287*n
    box((j+n)%2?sea:deep,u,h,-1.297,.399,.257,.047,enamel)
    box(brass,u,h-.033,-1.266,.139,.039,.022,metal)
    if(j!==n)box(cream,u,h+.044,-1.267,.186,.061,.021,cotton)
   }
   box(port,0,.714,-1.257,width-.27,.046,.152,enamel)
   box(deep,0,2.535,-.583,width+.093,.147,2.228,metal)
   box(iron,0,2.314,.34,width-.117,.328,.102,metal)
   box(cream,0,2.411,-.349,width-.477,.037,.415,light)
   type(site===0?'RECOVERY':'CALLS',warm,0,2.339,.414,.183,light)
   halo(warm,0,2.339,.439,2.378,.466)
   for(let j=0;j<4;j++){
    const s=site===0?-1:1
    box(j%2?linen:plaster,s*1.068,.957+j*.034,.042,.432,.03,.303,cotton,0,.058*cos(j))
   }
   const s=site===0?-1:1
   taper(silver,1.406*s,1.039,.074,.133,.201,metal)
   for(let j=0;j<4;j++)rod(j%2?red:ink,1.406*s+.014*(j-2),1.15,.067,.012,.209,metal,.123*j,0,.13*(2-j))
   wetRun(warm,0,.004,.618,2.589,.767)
  }else{
   box(iron,0,1.303,-.403,width-.167,1.407,.284,metal)
   box(site===1?brick:green,0,2.032,-.276,width+.038,.086,.935,enamel)
   box(cream,0,1.978,.086,width-.23,.044,.071,site===1?ramp:light)
  }
 }
 const nadineMark=group('Recovery watch',169.214,0,2.348,street)
 const maraMark=group('Call watch',201.786,0,2.348,street)
 nadineMark.rotation.y=maraMark.rotation.y=PI
 const staff=crew88(nadineMark,maraMark)
 const boothLights=[
  poolLight('Recovery booth',street,0xffcc8a,169.644,2.212,1.417,2.67,3.91),
  poolLight('Call booth',street,0xffcc96,201.36,2.222,1.408,2.57,3.88)]
 const deskLight=poolLight('Sorting key light',hall,0xffcf99,185,2.449,-14.843,5.21,5.22)
 const wetLamp=poolLight('West flood signal',basin,0xff4d26,178,1.622,-4.937,3.7,5.45)


 function station(name,id){
  const rear=id===3||id===4
  return target(name,id,rear?hall:street,positions[id],1.18,rear?-16:1.76,rear?0:PI)
 }
 // Salvaged mail. The waxed sack has an open mouth, a stitched turned
 // rim and a flattened elliptical bottom. A fan of dry envelopes projects
 // above a much darker fold in front.
 const sack=station('Dry mail sack',0)
 parent=sack
 const sackPath=(a,t,r=1)=>{
  const bend=sin(6*a+.83*t)+.54*sin(11*a-3.73*t)+.32*cos(17*a+t)
  const x=.293+.059*sin(PI*t)-.028*t,z=.145+.083*sin(PI*t)
  return [x*r*(1+.032*bend)*sin(a),-.241+.401*t+.013*bend*t,
   z*r*(1+.051*bend)*cos(a)]
 }
 function weave(name,g,n,k,fn,mat=paint){
  const pts=[],idx=[],colors=[]
  for(let i=0;i<=k;i++)for(let j=0;j<=n;j++){
   const [x,y,z,c,f=1]=fn(j/n,i/k,j,i)
   pts.push(x,y,z)
   colors.push(...new T.Color(c).multiplyScalar(f).toArray())
   if(i&&j){
    const a=i*(n+1)+j
    idx.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
  }
  return surfaceMesh(name,g,mat,pts,idx,colors)
 }
 weave('Weatherproof canvas',sack,60,17,(u,t)=>{
  const a=(u-.5)*tau
  const colour=t>.869?soot:t>.784?gold:t<.227?deep:lagoon
  return [...sackPath(a,t),colour,.844+.17*rand()+.139*sin(7*a-1.1*t)]
 })
 weave('Folded liner',sack,60,6,(u,t)=>[...sackPath((u-.5)*tau,.649+.351*t,.954+.044*t),soot])
 for(const t of [.04,.796,1]){
  const pts=Array.from({length:49},(_,j)=>sackPath(j*tau/48,t,1.017))
  path(t===1?steel:ochre,.009,pts,tar,true)
 }
 ball(ink,0,.028,0,.569,.034,.352,tar)
 for(let i=0;i<5;i++){
  const x=(i-2)*.051,y=.168+.123*cos(2.59+i*.919)
  const letter=orient('Dry letter '+i,sack,x,y,-.097+i*.046,0)
  letter.rotation.z=-.098*(i-2)
  parent=letter
  card(0,0,0,.286,.213,i===1?plaster:i%2?linen:pearl)
  loop(iron,.062,.047,.006,.043,metal)
  for(let j=0;j<3;j++)box(ink,.104,.049+.008*j,.01,.082,.003,.002,cotton)
 }
 parent=sack
 box(cream,0,-.034,.252,.237,.106,.013,cotton)
 type('DRY',deep,0,-.033,.262,.049,metal)
 for(const s of B){
  path(brass,.018,[[s*.26,.113,.082],[s*.334,.194,.096],[s*.38,.101,.156],[s*.307,.02,.133]],metal)
  loop(silver,s*.307,.006,.14,.05)
  for(let j=0;j<11;j++)box(linen,s*.221,-.139+.021*j,.181,.004,.009,.009,cotton)
 }
 box(soot,-.354,-.16,.119,.088,.169,.058,tar,0,0,-.189)
 // Reverse tide scale. The moving cyan line is separated from the
 // engraved scale by a second plane of glass and two brass guides.
 const clock=station('Black tide clock',1)
 parent=clock
 disc(ink,0,.061,-.071,.929,.381,tar)
 disc(brass,0,.061,.127,.848,.041)
 disc(0x081719,0,.061,.153,.805,.021,enamel)
 loop(steel,0,.061,.173,.842)
 for(let j=0;j<72;j++){
  const a=j*tau/72,major=j%6===0
  box(major?cream:mint,.357*sin(a),.061+.357*cos(a),.168,major?.008:.004,major?.058:.023,.003,metal,0,0,-a)
 }
 for(const s of B){
  box(steel,s*.21,.061,.186,.011,.42,.02,metal)
  box(silver,s*.337,-.193,.009,.067,.309,.047,metal)
  for(let k=0;k<8;k++)box(silver,s*.189,-.095+k*.046,.168,k%2?.018:.029,.006,.004,metal)
 }
 type('HIGH',flame,0,.316,.177,.058,ramp)
 type('LOW',cold,0,-.194,.177,.057,dial)
 disc(cold,0,.061,.193,.787,.011,glass)
 const levelNeedle=group('Tide hand',0,.061,.201,clock)
 parent=levelNeedle
 box(brass,0,.111,0,.026,.371,.016,metal)
 box(red,0,.258,.013,.017,.093,.017,matte)
 const waterLine=group('Glass waterline',0,0,.229,clock)
 parent=waterLine
 box(cold,0,0,0,.555,.019,.009,dial)
 box(jade,0,.021,0,.513,.004,.011,glass)
 for(const s of B)box(brass,s*.21,0,.011,.041,.049,.031,metal)
 parent=clock
 disc(brass,0,.061,.251,.063,.023)
 disc(iron,0,.061,.267,.042,.018)
 for(let j=0;j<9;j++){
  const u=.22+j*.027
  box(cream,-u,.061+.187*sin(j*.247),.211,.012,.063,.003,wash,0,0,-.411)
 }
 // Numbered receiver cradle. The shoe of the hand-set clears the
 // register. The twisted cord returns to the lower left socket.
 const call=station('Call register',2)
 parent=call
 corner(deep,-.213,-.105,-.029,.509,.275,.356,.051)
 box(iron,-.212,.015,-.045,.451,.046,.209,metal)
 for(const s of B)box(brass,-.213+s*.157,.079,-.04,.045,.139,.079,metal)
 disc(ink,-.221,-.101,.159,.216,.028)
 disc(silver,-.221,-.101,.18,.183,.022)
 disc(deep,-.221,-.101,.192,.088,.023)
 for(let j=0;j<10;j++){
  const a=tau*j/11
  rod(ink,-.221+.068*sin(a),-.101+.068*cos(a),.196,.028,.017,tar,H)
 }
 const receiver=group('Red receiver',-.211,.151,-.025,call)
 parent=receiver
 path(brick,.084,[[-.193,-.034,.033],[-.141,.059,-.022],[0,.066,-.031],[.141,.059,-.022],[.193,-.034,.033]],enamel)
 box(red,0,.073,-.022,.289,.064,.089,enamel)
 for(const s of B){
  ball(brick,s*.192,-.029,.011,.161,.151,.158,enamel)
  rod(red,s*.192,-.048,.051,.152,.116,enamel,H)
  disc(port,s*.192,-.048,.115,.116,.019,tar)
 }
 parent=call
 for(let j=0;j<29;j++){
  const a=j/28
  add(fineRing,tar,ink,-.408-.121*sin(PI*a),.114-.293*a,.013+.149*a,.046,.046,.046,.392,.668)
 }
 const register=orient('Call book',call,.221,-.072,.01,0,-.947)
 parent=register
 box(walnut,0,0,-.032,.401,.412,.051,wood)
 box(cream,0,0,0,.383,.391,.017,cotton)
 type('CALLS',deep,0,.151,.013,.031,metal)
 for(let i=0;i<9;i++)box(i===0?brick:glaze,0,.103-i*.031,.012,.339,.003,.002,cotton)
 for(let i=0;i<7;i++){
  if(i===5)continue
  box(ink,-.111,.089-i*.031,.016,.071,.004,.002,cotton)
  for(let k=0;k<6;k++)box(blue,-.02+k*.021,.084-i*.031+rand()*.009,.014,.023,.004,.001,cotton,0,0,.454*sin(k*3.43+i*2.805))
 }
 rod(iron,.176,-.028,.033,.013,.282)
 // The press has three latching caps and a linked brass carriage.
 const press=station('Postal machine',3),keys=[],keyLights=[]
 parent=press
 corner(steel,0,-.155,-.009,1.046,.094,.511,.041,metal)
 corner(lagoon,0,.077,-.032,.934,.453,.383,.073)
 corner(0x3b4548,0,.077,.163,.856,.391,.049,.041,metal)
 box(ink,0,.143,.192,.721,.161,.019,tar)
 for(const s of B){
  disc(brass,s*.38,.219,.199,.041,.033)
  disc(ink,s*.38,.219,.219,.018,.013)
  box(soot,s*.381,-.013,.194,.012,.153,.019,metal)
  rod(steel,.388*s,.319,-.139,.072,.213)
 }
 const rollers=[]
 for(const j of [-1,1]){
  const shaft=group('Ink roller '+j,0,.308,j*.089,press)
  rollers.push(shaft)
  parent=shaft
  rod(ink,0,0,0,.12,.779,tar,0,0,H)
  rod(silver,0,0,0,.071,.993,metal,0,0,H)
  box(brass,0,.059,0,.659,.009,.011,metal)
  for(const s of B)rod(steel,s*.374,0,0,.146,.056,metal,0,0,H)
 }
 parent=press
 box(iron,0,.391,-.121,.821,.081,.132,metal)
 for(let j=0;j<3;j++){
  const c=[0x62c8ff,gold,0xff4f31][j],x=(j-1)*.226
  const m=shine(['Blue mark','Gold mark','Red mark'][j])
  keyLights.push(m)
  parent=press
  box(glaze,x,.144,.213,.211,.128,.024,enamel)
  disc(c,x,.144,.236,.077,.014,m)
  if(j===0)loop(ink,x,.144,.249,.049,tar)
  if(j===1)box(ink,x,.144,.249,.04,.039,.008,tar,0,0,.748)
  if(j===2)for(const s of B)box(ink,x,.144,.249,.012,.051,.008,tar,0,0,.777*s)
  box(ink,x,-.013,.214,.211,.109,.032,tar)
  const key=group(['Blue key','Gold key','Red key'][j],x,-.013,.247,press)
  keys.push(key)
  key.userData.index=j
  parent=key
  box(c,0,0,.006,.171,.079,.052,m)
  type(String(j+1),ink,0,0,.036,.045,metal)
 }
 const carriage=group('Mark carriage',0,.249,.213,press)
 parent=carriage
 box(brass,0,0,0,.196,.02,.041,metal)
 for(const s of B)box(brass,s*.086,-.025,0,.024,.041,.041,metal)
 parent=press
 for(let j=0;j<18;j++)ball(cold,uneven(-.434,.434),uneven(.088,.209),.196,.009,.017,.009,glass)
 box(cream,0,-.147,.226,.331,.062,.027,cotton)
 // Counterfoils. One receipt is split along an imperfect perforation.
 const receipts=station('Double signature',4)
 parent=receipts
 const counter=orient('Signature board',receipts,0,-.028,.041,0,-1.031)
 parent=counter
 box(oak,0,0,-.043,.912,.531,.051,wood)
 for(const s of B){
  const offset=s*.173
  box(port,offset,0,-.011,.334,.467,.013,cotton)
  box(s>0?cream:pearl,offset,.003,.003,.318,.442,.021,cotton)
  type(s>0?'RETURN':'RECEIPT',deep,offset,.16,.017,.036,metal)
  for(let j=0;j<5;j++)box(j===4?brick:glaze,offset,.089-j*.052,.017,.267,.003,.002,cotton)
  for(let j=0;j<16;j++){
   box(linen,s*(.014+.004*rand()),.186-.025*j,.018,.014,.017,.002,cotton)
   box(steel,offset-.068+.009*j,.065+.004*sin(j),.021,.01,.004,.002,cotton)
  }
  // Two unlabelled pen strokes, one curling under the other on the copy.
  const pts=Array.from({length:28},(_,i)=>[offset-.093+i*.007,-.085+.013*sin(i*1.673+s)+.018*sin(i*.366),.023])
  path(s>0?blue:ink,.004,pts,cotton,true)
  loop(s>0?rust:blue,offset+.057,-.151,.021,.057,cotton)
  rod(s>0?orange:green,s*.387,-.014,.034,.018,.337,wood,0,0,-.117*s)
  rod(steel,s*.404,.129,.034,.021,.031,metal,0,0,-.117*s)
 }
 parent=receipts
 for(const s of B){
  box(ink,.481*s,-.179,-.052,.134,.049,.134,tar)
  rod(brass,.481*s,-.121,-.054,.06,.092)
  ball(s>0?port:green,.481*s,-.064,-.052,.128,.103,.108,wood)
 }
 for(let j=0;j<5;j++)box(linen,.486,-.187+j*.019,.252,.204,.016,.229,cotton,0,uneven(-.13,.13))
 // The public chute has a nested return lip and one physical lens whose
 // colour persists across revisits.
 const chute=station('Parcel chute',5)
 parent=chute
 corner(iron,0,.029,-.064,.846,.839,.281,.081,metal)
 corner(sea,0,.029,.073,.791,.792,.062,.067)
 box(ink,0,.004,.111,.622,.213,.026,tar)
 box(steel,0,.072,.128,.601,.068,.043,metal)
 box(brass,0,-.106,.166,.637,.057,.134,metal)
 box(ink,0,-.229,.104,.454,.126,.039,metal)
 type('PARCELS',cream,0,-.228,.129,.056,light)
 for(const s of B){
  stud(s*.331,.332,.114,.029)
  stud(s*.331,-.288,.114,.029)
 }
 marker(cream,0,.266,.143,.217,clue)
 ball(pearl,0,.265,.198,.181,.182,.081,glass)
 halo(cream,0,.264,.277,.421,.39)


 // Streaks stay outside the canopies. Sparse splash rings run across
 // the wet timber, never across the inspection sheets.
 const precip=shine('Rain over basin',.241)
 const rain=own(new T.InstancedMesh(cube,precip,413))
 rain.name='Night rain';rain.frustumCulled=false;root.add(rain)
 const spray=own(new T.InstancedMesh(rippleRing,ringShine,74))
 spray.name='Pier splashes';spray.frustumCulled=false;root.add(spray)
 const lensGlow=shine('Parcel halo',.38)
 lensGlow.map=shade.map
 lensGlow.blending=T.AdditiveBlending
 parent=chute
 add(sheet,lensGlow,pearl,0,.268,.257,.648,.637,1)
 const lensColours=[0x413624,0xffcf52,0xff3821,0x49ed86,0x3eefff]
 const levelLamp=poolLight('Parcel spill',street,0xffcf52,208,1.408,1.197,0,2.67)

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


 let disposed=false,prior=-1,then,selectedAt,waterFrame=-1,priorDay,priorWet
 function update(t=0,state={}){
  if(disposed)return
  state=state||{}
  t=Number.isFinite(t)?t:0
  const site=Number.isInteger(state.site)&&state.site>=0&&state.site<6?state.site:-1
  const index=state.index===1||state.index===2?state.index:0
  const decision=[1,2,3,4].includes(state.decision)?state.decision:0
  const day=state.sky===2,wet=state.wet===undefined?(state.sky??0)===0:!!state.wet
  staff.update(t,{site,wet,decision})
  if(prior!==index||t<then)selectedAt=t
  const kick=Math.exp(-(t-selectedAt)*10)
  for(let i=0;i<keys.length;i++){
   const active=index===i
   keyLights[i].color.setScalar(active?1.97:.373)
   keys[i].position.z=active?.232-.008*kick:.258
  }
  carriage.position.x=(index-1)*.226
  rollers[0].rotation.x=t*.223+kick*1.122
  rollers[1].rotation.x=-rollers[0].rotation.x
  prior=index;then=t
  for(const [i,g] of carriers.entries()){
   g.position.x=174.249+i*3.368+.424*sin(.392*t)
   g.rotation.z=.063*sin(i*2.633+t*1.399)
  }
  receiver.rotation.z=site===2?.036*sin(t*2.11):0
  levelNeedle.rotation.z=(wet?.328:2.334)+.034*sin(t*1.826)
  waterLine.position.y=(wet?.188:-.048)+.0045*sin(t*1.193)
  dial.color.setHex(wet?0xff853d:0x93eeff)
  const beat=.5+.5*sin(t*2.738)
  warning.visible=wet
  warning.position.y=wet?.003*sin(t*1.906):0
  tideRings.position.z=.059*sin(t*1.143)
  ramp.color.setScalar(wet?1.074+beat*.918:.211)
  wetLamp.intensity=wet?2.879+beat*2.548:.24
  canopy.color.setScalar(day?.83:1.126)
  clue.color.setHex(lensColours[decision]).multiplyScalar(decision?1.993:.462)
  lensGlow.color.copy(clue.color)
  lensGlow.opacity=decision?.671:.038
  levelLamp.color.setHex(lensColours[decision])
  levelLamp.intensity=decision?.814:0
  facade.color.setScalar(day?.73:1.63)
  bulb.color.setScalar(day?.796:1.369)
  light.color.setScalar(day?.832:1.18)
  glass.opacity=day?.131:.176
  glassLight.opacity=wet?.348:day?.079:.188
  stone.roughness=wet?.194:.508
  deskLight.position.x=site===4?196:185
  deskLight.intensity=site===3||site===4?6.127:day?2.54:4.409
  for(const [i,l] of boothLights.entries())l.intensity=site===2*i?3.108:day?1.37:2.078
  // A fixed water tick avoids uploading the whole outer basin for each
  // display refresh on high-rate monitors. A weather cut redraws at once.
  const frame=Math.floor(t*30)
  if(frame!==waterFrame||day!==priorDay||wet!==priorWet){
   ripple(frame/30,day,wet)
   waterFrame=frame;priorDay=day;priorWet=wet
  }
  rain.visible=spray.visible=wet
  if(wet){
   o.rotation.set(-.104,0,.155)
   for(let i=0;i<rain.count;i++){
    const u=i*.6180339%1,v=(t*(.969+.036*(i%7))+i*.381)%1
    const x=164+u*47.93
    let z=-8.762+(i*.41427%1)*14.77
    if(x>199.68&&x<202.31&&z< -1.321)z+=12.933
    if(z>1.112&&z<3.434)z+=3.31
    rain.setMatrixAt(i,axis(x+.479*v,6.37-v*6.32,z,.006,.123+.196*u,.004))
   }
   rain.instanceMatrix.needsUpdate=true
   o.rotation.set(-H,0,0)
   for(let i=0;i<spray.count;i++){
    const radius=.013+.157*((.688*i+1.73*t)%1)
    spray.setMatrixAt(i,axis(164.277+(i*.61803%1)*47.52,.009,(i*.451%1)*2.21-1.1,radius,radius,.022))
   }
   spray.instanceMatrix.needsUpdate=true
  }
  Object.assign(root.userData,{site,wet,index,decision})
 }
 function dispose(){
  if(disposed)return
  disposed=true
  staff.dispose()
  root.removeFromParent();root.clear()
  for(const item of pool)item.dispose?.()
  pool.clear()
 }
 update();prior=-1
 return {root,update,dispose}
}

function crew88(nadineMark,maraMark){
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

 function character(diver,station,x,z){
  const name=diver?'Nadine Shaw':'Mara Finch'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=diver?'Recovery diver':'Night dispatcher'
  const chest=group(root,name+' / chest',0,diver?941:916)
  const head=group(chest,name+' / head',0,diver?631:598,diver?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=diver?0x774333:0xba7e5a,shade=diver?0x351920:0x78402f
  const flush=diver?0xa45d49:0xc17861,tint=diver?0xb27a57:0xe2ab7b
  const hairBase=diver?0x20191f:0x231d22,streak=diver?0x967f74:0x634748
  const jacket=diver?0xe8a522:0x326f52,edge=diver?0x273543:0x9fb3a0,coat=diver?rubber:cloth
  const eyeshade=diver?0x452416:0x352124
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=diver?[
   [-111,1,47,41,31],[-108,19,82,19,-2],[-98,41,94,11,-26],[-86,59,96,-2,-49],
   [-66,68,96,1,-72],[-42,73,94,0,-87],[-21,77,93,1,-104],[0,73,87,-1,-108],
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
   const w=abs(x),k=diver?1.34:1.21,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=diver?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(diver?3.7:3.5)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(diver?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(diver?14:15)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(diver?3.91:2.34)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
   const ear=diver?72:67
   ellipsoid(head,skin,colour,s*ear,-8,-4,12,29,15,-s*.15,10,7)
   ellipsoid(head,skin,shade,s*(ear+3.8),-9,5,5,17,6,0,9,5)
   tube(head,skin,tint,[[s*ear,6,8],[s*(ear+5),15,10],[s*(ear+10),9,8],[s*(ear+8),-15,10]],1.67,9,5)
   ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(diver?6:4)+(diver?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<(diver?3:1);j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   if(diver)stroke(s,t=>[19+13*t,-43-28*t,.7],dye(shade,colour,.38),.55)
   for(let j=0;j<(diver?12:8);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(diver?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.27,diver?4.84:4.62,v)+(diver?.54:1.41)*q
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
     (v-.5)*(diver?6.6:5.2)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),diver?hairBase:0x392725,.87+.19*random()]
   },s<0)
  }
  if(diver)for(let j=0;j<3;j++)stroke(1,t=>[mix(-26,26,t),28+j*4-2.1*sin(PI*t),.61],
   dye(colour,shade,.37),.43)
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(diver?30.7:26.5),f=max(0,1-a*a)**.721
   const line=(diver?.97:2.63)*a*a+.7*a
   const y=line+mix(diver?-8:-5,(diver?7.97:4.18)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,diver?0xb2645b:0xb87064,flush,shade,0x331a1b,shade,diver?0x854137:0x943f36,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(diver?9:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(diver){
   // Flat twists under a retired diver's elastic strap. Grey fibres
   // pick out the temples, where the elastic has flattened the curls.
   for(const s of signs){
    for(let i=0;i<16;i++){
     const u=.504+s*.03*i,f=1-i/16
     const q=scalp(u,.013)
     const profile=path(15,t=>{
      const [x,y,z]=scalp(u+s*.112*sin(PI*t),min(.985,t*1.11))
      const r=1+.029*sin(t*67+u)
      return [x*r,y+2.26*cos(t*87),z*r]
     })
     tube(head,hair,dye(hairBase,streak,.039+.36*random()**2),profile,
      t=>8.24+1.32*sin(t*68),29,5)
     if(i>3){
      const w=.09+random()*.86
      tube(head,hair,dye(hairBase,streak,w),[[q[0],q[1]-13,q[2]-1],q,profile[3],profile[5]],1.76,16,4)
     }
    }
    tube(head,hair,hairBase,[[s*75,23,28],[s*77,12,24],[s*78,-1,18]],5,12)
   }
   ellipsoid(head,hair,hairBase,0,-23,-113,51,45,49)
   for(let i=0;i<19;i++){
    const a=i*TAU/19
    tube(head,hair,dye(hairBase,streak,random()**2*.48),path(11,t=>[
     48*cos(a+t)*sin(PI*t),-23+44*sin(a+t)*sin(PI*t),-113+42*cos(PI*t)]),
     7.8,14,5)
   }
   form(head,rubber,black,[[37,89,126,-8],[49,91,132,-11],[62,89,129,-14]])
   for(const s of signs){
    ellipsoid(head,rubber,navy,s*37,54,108,40,29,15,s*.086)
    ellipsoid(head,steel,silver,s*37,54,117,35,25,14,s*.086)
    ellipsoid(head,eyes,teal,s*37,54,123,31,21,12,s*.086)
    tube(head,eyes,0x72c6c4,[[s*56,63,133],[s*45,70,134],[s*33,70,134]],1.35,7)
   }
   tube(head,rubber,navy,[[-9,47,119],[0,55,122],[9,47,119]],5.74,9)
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
  const high=diver?941:916
  for(const s of signs){
   const X=s*95
   form(root,cloth,diver?navy:0x433544,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   form(root,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[diver?188:166,79,82,1,X],[diver?195:171,53,57,0,X]],.01,22)
   for(const h of [32,diver?168:142])
    form(root,rubber,diver?green:brown,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  if(diver){
   // Dry seals, a serviceable diagonal zipper and two valves. A loose
   // hose curves back to the steel bottle on the harness.
   form(chest,rubber,edge,[[436,148,123,-9],[456,137,117,-12],[485,88,87,-12],[532,67,71,-2],[537,52,49,0]])
   form(chest,rubber,orange,[[459,142,122,-12],[467,136,119,-10]])
   form(chest,cloth,edge,[[1,184,149],[39,184,145],[46,172,140]])
   form(chest,rubber,navy,[[22,64,49,-162],[50,81,78,-165],[402,85,79,-164],[436,56,47,-164],[451,26,19,-164]])
   for(const h of [86,333])form(chest,steel,silver,[[h,89,83,-164],[h+19,89,82,-164]])
   for(const s of signs){
    tube(chest,rubber,navy,[[s*129,17,109],[s*113,186,101],[s*118,353,126],[s*131,438,67],
      [s*116,462,-31],[s*71,361,-149]],22,19,7,.39)
    for(const y of [334,348,362])tube(chest,cloth,cream,[[s*99,y,139],[s*134,y,113]],4,4)
   }
   const seam=[[-126,409,101],[-63,339,161],[0,261,154],[60,196,126],[143,86,79]]
   tube(chest,rubber,edge,seam,10.1,24)
   tube(chest,steel,brass,seam.map(([x,y,z])=>[x,y,z+8]),2.8,24)
   ellipsoid(chest,steel,brass,-93,374,150,9,18,6,.361)
   for(const [x,y,z] of [[-53,216,124],[43,351,151]]){
    ellipsoid(chest,rubber,black,x,y,z,36,36,22)
    ellipsoid(chest,steel,silver,x,y,z+17,31,31,14)
    ellipsoid(chest,rubber,teal,x,y,z+28,23,23,8)
    tube(chest,steel,brass,[[x-12,y-7,z+34],[x+12,y+7,z+34]],3)
   }
   tube(chest,rubber,black,[[-29,444,-159],[-122,501,-74],[-153,429,103],[-130,284,155],[-53,216,162]],10.6,24)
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
  if(!diver){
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
   if(diver){
    form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
    form(arm,rubber,edge,[[-269,71,73,0,s*23],[-192,74,70,0,s*22]])
    form(arm,cloth,cream,[[-233,74,76,0,s*23],[-215,76,76,0,s*23]])
    form(root,rubber,navy,[[316,71,77,-8,s*95],[346,78,88,-6,s*95],[442,83,84,15,s*95],[479,71,77,13,s*95]])
    form(root,rubber,jacket,[[176,67,76,0,s*95],[214,72,83,0,s*95],[242,72,77,0,s*95]])
   }
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=diver?.291:2.48
  function pose(t,p){
   const listening=p.site===(diver?0:2)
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
   chest.rotation.set(.042+.012*breath,(diver?-.119:.119)+.021*sway,.014*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)+(diver&&p.wet?.049:0)
   head.rotation.x=.052+.049*nod+.039*breath+(listening?.01:.34)
   head.rotation.y=.081*sway+(diver?-1:1)*(listening?.158:.533)
   if(badge)badge.rotation.z=.03*sway
   for(const {arm,elbow,wrist,s} of arms){
    const point=diver?s<0:s>0
    const show=gesture*(point?.69:.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set(-1.216-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
   }
  }
  return {root,pose}
 }
 const mara=character(false,maraMark,0,0)
 const nadine=character(true,nadineMark,0,0)
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){mara.pose(t,p);nadine.pose(t,p)},
  dispose(){
   mara.root.removeFromParent()
   nadine.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
