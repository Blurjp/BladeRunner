// Rill Baths and the night print works share the East Quay walking datum.
// The tiled upper floor of the old lido is now the bottom of a drained pool.
import * as T from 'three'
export const origin98=[232,.155,10.34]
const stops=[1161,1217,1175,1204,1161,1194,1188,1217]
const heights=[1.438,1.473,1.237,1.436,1.41,1.262,1.348,1.347]
const levels=[0,0,0,0,1,1,0,1]
const originZ=i=>i===6?-1.68:-10.69
const valid=i=>Number.isInteger(i)&&i>=0&&i<8
export function anchors98(i){
 return valid(i)?[origin98[0]+stops[i],origin98[1]+heights[i]+4.4*levels[i],origin98[2]+originZ(i)]:null
}
export function views98(i){
 if(!valid(i))return null
 const target=anchors98(i),[x,,z]=target
 const eye=[x+[.059,-.041,.032,.056,-.063,.019,-.093,.061][i],
  origin98[1]+4.4*levels[i]+[1.599,1.642,1.784,1.606,1.595,1.856,1.612,1.633][i],
  z+[1.292,1.372,1.621,1.401,1.359,1.664,1.583,1.702][i]]
 const width=[1.024,1.083,1.681,1.162,1.104,1.717,1.526,1.795][i]
 return {target,eye,width,height:[.886,.937,1.081,.993,.94,1.117,1.166,1.133][i]}
}
export function nellView98(site,stage){
 if(!stage||site!==(stage%2?3:7))return null
 const [x,,z]=anchors98(site),lane=site===7,y=origin98[1]+(lane?4.4:0)+1.441
 const dx=lane?-1.035:-.456
 return {eye:[x+dx+.052,y+.173,z+1.659],target:[x+dx,y,z],width:lane?1.283:1.609,height:1.025}
}
export function filingView98(page){
 const [x,,z]=anchors98(6),dx=page===1?.486:-.486
 const target=[x+dx,origin98[1]+1.416,z+.235]
 return {target,eye:[target[0]+.021,target[1]+.017,target[2]+.753],width:.352,height:.508}
}
export function portraits98(i){
 return [0,1,3,4].includes(i)?views98(i):null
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

// Matched darkroom enlargements, hung on the west return. The framing
// rectangle includes the title strip and the corner retaining screws.
const proofZ=[-4.22,-8.069],proofX=1155.907,proofY=1.609
export function proofView98(i){
 if(!Number.isInteger(i)||i<0||i>=proofZ.length)return null
 const target=[origin98[0]+proofX,origin98[1]+proofY,origin98[2]+proofZ[i]]
 const eye=[origin98[0]+1158.38,target[1],target[2]]
 return {eye,target,width:3.281,height:2.168}
}
export function print98(plates=[]){
 const root=new T.Group(),pool=new Set(),sets=new Map()
 root.name='Rill Baths';root.position.set(...origin98)
 const own=o=>(pool.add(o),o)
 function group(name,x=0,y=0,z=0,parent=root){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 function target(name,site,p,x,y,z,a=0){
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
 const light=shine('Opal lamps')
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

 function path(c,w,points,m=metal,square=false){
  for(let i=1;i<points.length;i++)line(c,w,...points[i-1],...points[i],m,square)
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
 const tar=surface('Pitch and rubber',.733,.029),brick=0x813537,port=0x53242e,
 ochre=0xc78b4b,shell=0xe1cfa6,lagoon=0x1e5159,soot=0x24282a,
 lilac=0xb69af2,flame=0xfe5937,jade=0x73efae
 const bone=0xe3d1ad,indigo=0x16273b,rose=0xab6775,reed=0x19614d,slate=0x31414a,ivory=0xfff5d7
 function lampshade(x,y,z,c=warm){
  rod(iron,x,y+.18,z,.045,.43)
  taper(steel,x,y,z,.324,.171,metal)
  rod(c,x,y-.086,z,.262,.034,light)
  ball(c,x,y-.109,z,.379,.116,.376,bloom)
 }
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

 const tile=surface('Glazed tile',.261,.132)
 tile.map=texture(96,(u,v)=>{
  const x=4*u%1,y=6*v%1
  return [Math.min(x,1-x,y,1-y)<.036?105:216+rand()*39,255]
 })
 const canvas=surface('Sash cord',.736)
 canvas.map=texture(96,(x,y)=>[193+24*cos(tau*9*x+sin(7*tau*y)*.213)+34*rand(),255])
 const glassPrint=shine('Evening windows')
 glassPrint.map=texture(128,(u,v)=>{
  const x=(u*6)%1,y=(v*12)%1,k=sin(7.354*(u*6|0)+23.746*(v*12|0))
  return [x<.86&&x>.12&&Math.abs(x-.5)>.024&&y>.23&&y<.82&&k>-.234?119+95*k:23+rand()*13,255]
 })
 const sun=0xffaf65,torch=0xff6951,corn=0xcdb873,algae=0x254b4b,fog=0x91a8ad,
 tealInk=0x1d3943,caramel=0x965c34,moss=0x444531,midnight=0x202333,mallow=0x682f4d

 const bricks=surface('Pointed red brick',.821,.027)
 bricks.map=texture(192,(u,v)=>{
  const h=v*14,y=h%1,q=u*5+((h|0)%2)*.5,x=q%1
  const dirt=sin((h|0)*34+(q|0)*7.73)
  const edge=Math.min(x,1-x,y*.47,(1-y)*.47)
  return [edge<.016?228:edge<.027?101:174+24*dirt+rand()*42,255]
 })
 const salt=surface('Salt scoured paint',.458,.219)
 salt.map=texture(128,(u,v)=>{
  const stain=Math.max(0,sin(81*u+sin(52*u)*1.146)-.421)*v
  const grain=rand()
  return [grain>.02?225+30*grain-138*stain:74,255]
 })

 const promenade=group('Winter gardens'),plant=group('Rill baths and print works')
 const halls=[group('Machine room',0,0,0,plant),group('Upper baths',0,4.4,0,plant)]
 const stations=['June at the hem','Omar at the lockers','Proof table','Pump duty',
  'Type foundry','Register glass','Notice case','Empty lane gate']
 const marks=stops.map((x,i)=>target(stations[i],i,i===6?promenade:halls[levels[i]],x,0,originZ(i)))
 const zinc=0x798787,scarlet=0xd75429,greenLight=0x6dfad6,spray=0x90ccdf
 function plaque(word,x,y,z,w,h,bg=midnight,fg=ivory){
  box(bg,x,y,z,w,h,.055,enamel)
  for(const s of B)box(brass,x,y+s*h*.437,z+.031,w*.972,.012,.017,metal)
  type(word,fg,x,y,z+.042,Math.min(h*.471,w/(.85*word.length)),light)
 }
 function cord(c,pts,d=.024,bend=.32){
  let last
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j]
   for(let k=0;k<=11;k++){
    const t=k/11,q=a.map((v,i)=>v+(b[i]-v)*t)
    q[1]-=4*bend*t*(1-t)
    if(last&&k)line(c,d,...last,...q,tar)
    last=q
   }
  }
 }
 function lifeRing(x,y,z,d){
  loop(scarlet,x,y,z,d,tar);loop(scarlet,x,y,z,d*.929,tar);loop(scarlet,x,y,z,d*.854,tar)
  for(let j=0;j<4;j++){
   const a=PI*.25+j*H
   box(cream,x+.466*d*sin(a),y+.466*d*cos(a),z,d*.121,d*.124,d*.062,canvas,0,0,-a)
  }
  loop(cream,x,y,z,d*1.088,canvas)
 }
 function reel(x,y,z,d,c){
  rod(c,x,y,z,d,d*.84,canvas)
  for(const s of B)rod(walnut,x,y+s*.437*d,z,1.218*d,.073*d,wood)
  for(let k=0;k<6;k++)loop(c,x,y+d*(k*.141-.349),z,d,canvas,H)
  rod(steel,x,y+.478*d,z,d*.127,d*.09)
 }

 const enamelBlue=0x244772,cobalt=0x163c89,violet=0x9289ef,cyan=0x62e8ef
 const porcelain=0xe1dad1,seaGlass=0x387579,beech=0x926443,dull=0x314038
 const mosaic=surface('Pool tile',.293,.082)
 mosaic.map=texture(160,(u,v)=>{
  const a=u*10,b=v*10,edge=Math.min(a%1,1-a%1,b%1,1-b%1)
  return [edge<.045?135:196+17*cos(14*(a|0)+3*(b|0))+rand()*40,255]
 })
 const flute=surface('Reeded safety glass',.277,.107)
 flute.map=texture(128,(u,v)=>[163+40*cos(u*tau*19)+36*rand(),255])
 flute.transparent=true;flute.opacity=.345;flute.depthWrite=false
 const feed=surface('Printed paper',.782)
 feed.map=texture(128,(u,v)=>{
  const column=4*u%1,row=32*v%1
  return [v>.79?224:row>.42&&column>.09&&column<.96&&rand()>.117?117:220+28*rand(),255]
 })
 function cap(x,y,z,w,d,c=oak){
  box(c,x,y-.037,z,w,.074,d,wood)
  box(brass,x,y-.056,z+d*.5,.99*w,.017,.044,metal)
  for(const s of B)for(const k of B)box(iron,x+s*(w*.5-.091),y*.5,z+k*(d*.5-.075),.091,y-.046,.081,metal)
  shadow(x,.009,z,w+.753,d+.763)
 }
 function towel(x,y,z,c){
  box(c,x,y+.039,z,.412,.078,.291,canvas)
  rod(c,x,y+.041,z+.142,.078,.407,canvas,0,0,H)
  for(const s of B)box(ivory,x+.146*s,y+.041,z+.006,.018,.085,.321,canvas)
 }
 function bolt(x,y,z,d=.026){
  rod(brass,x,y,z,d,d*.39,metal,H)
  box(ink,x,y,z+.23*d,.741*d,.129*d,.087*d,metal,0,0,x*3.71)
 }
 function drum(x,y,z,w,d,c){
  rod(c,x,y,z,d,w,salt,0,0,H)
  for(const s of B){
   rod(brass,x+s*w*.474,y,z,d*1.031,.046,metal,0,0,H)
   rod(iron,x+s*w*.5,y,z,d*.39,.106,metal,0,0,H)
  }
 }
 function arch(x,y,z,w,h,c){
  // Elliptical ribs between the brick piers.
  for(let i=0;i<12;i++){
   const a=i*PI/12,b=(i+1)*PI/12
   line(c,.122,x+w*cos(a),y+h*sin(a),z,x+w*cos(b),y+h*sin(b),z,metal,true)
  }
 }

 // The old boiler street is perforated with ceramic grates. The eastern
 // seam meets the Spindle pier at x1149. Keep both entry lips continuous.
 parent=promenade
 box(iron,1193,-.335,0,88,.656,2.499,salt)
 rail(1149,1237,1.319)
 for(const [a,b] of [[1149,1155.63],[1222.37,1237]])rail(a,b,-1.363)
 for(const h of [.297,.691,1.139])box(brass,1237,h,0,.049,.061,2.68,metal)
 for(let j=0;j<88;j++){
  const x=1149.5+j
  box(j%3?slate:steel,x,-.038,0,.995,.076,2.498,stone)
  for(const s of B){
   box(j%7?ochre:cream,x,.003,1.094*s,.942,.006,.042,salt)
   if(j%4===1)box(cyan,x,.006,1.179*s,.294,.009,.049,light)
   if(j%4===0){
    rod(iron,x,-1.572,s*.991,.303,3.146)
    line(steel,.117,x,-1.821,s*1.013,x+1.28,-.31,s*1.013,metal,true)
   }
  }
  if(j%3===1)reflect(j%2?cold:warm,x,.051,1.513,2.41)
  if(j%4===0){
   box(ink,x,.004,.587,.296,.007,.673,tar)
   for(let d=-2;d<=2;d++)box(steel,x,.008,.587+d*.119,.263,.006,.048,metal)
  }
 }
 for(const x of [1151,1157,1166,1174,1182,1194,1204,1212,1220,1228,1235]){
  rod(iron,x,1.966,-1.357,.087,3.931)
  for(const s of B)line(brass,.056,x,3.579,-1.367,x+s*.494,3.946,-.188)
  box(iron,x,3.953,-.144,1.273,.091,.378,metal)
  box(warm,x,3.884,-.149,1.131,.05,.327,light)
  for(let i=0;i<3;i++)rod(i%2?ochre:algae,x,.458+i*.122,-1.357,.104,.117,salt)
  halo(warm,x,3.86,.099,1.767,.631)
 }
 const westWing=group('Water garden'),water=group('Canal',0,-1.07,0,westWing)
 parent=water
 box(0x193747,1210.5,-.137,4.26,59,.273,64,enamel)
 for(let j=0;j<132;j++)reflect(j%3?cyan:sun,1181+rand()*59,1.347+rand()*17,.311+rand()*2.196,.069+rand()*.24)
 parent=westWing
 for(const s of B)for(let j=0;j<9;j++){
  const x=1169+8.635*j,y=14+rand()*59,z=s*(24+11*rand())
  if(s>0&&x<1161)continue
  box([0x8eafbb,0x5fadb0,0xcd9774][j%3],x,y/2-1,z,8.337,y+2,9.993,glassPrint)
  box(iron,x,y+.203,z,8.618,.456,10.451,metal)
  for(const d of B)box(steel,x+d*3.884,y*.5,z-s*5.021,.394,y,.674,metal)
  box(iron,x,y*.611,z-s*5.21,8.381,.716,1.131,metal)
  box(j%2?cold:sun,x,y*.611,z-s*5.834,7.911,.181,.091,light)
  for(const d of B)rod(iron,x+d*2.327,y+2.486,z,.106,4.972)
  rod(torch,x+2.327,y+5.074,z,.146,.164,light)
 }
 // The district heat mains are carried on gantries over the canal.
 for(const z of [10.069,12.647]){
  for(const y of [1.263,1.874]){
   rod(y>1.5?algae:rust,1199,y,z,.572,82,metal,0,0,H)
   for(let i=0;i<20;i++)rod(brass,1161+i*3.959,y,z,.624,.109,salt,0,0,H)
  }
  for(let j=0;j<9;j++){
   const x=1167+8.683*j
   for(const d of B){
    box(slate,x+d*.653,.327,z,.272,4.603,1.55,metal)
    box(cold,x+d*.653,1.417,z-.817,.077,1.981,.052,light)
   }
   box(iron,x,2.613,z,2.492,.342,1.482,salt)
   cord(iron,[[x,2.623,z],[x+8.683,2.623,z]],.063,.451)
  }
 }
 // Twin entrances under blue glass. The upper windows look out over the
 // heated canal. Fluted glazing keeps the press hall visible from the quay.
 parent=plant
 box(iron,1189,-1.318,-7.791,66.793,2.416,12.914,salt)
 for(const x of [1161,1217]){
  box(iron,x,3.217,-1.645,2.224,1.303,.677,metal)
  plaque(x===1161?'NIGHT PRINT':'RILL BATHS',x,3.191,-1.267,3.177,.569,tealInk,warm)
  box(teal,x,3.679,-.338,5.721,.145,3.399,salt,.036)
  for(let j=-4;j<=4;j++)box(j%2?blue:teal,x+j*.612,3.567,-.331,.581,.091,3.378,flute,.036)
  for(const s of B){
   const a=x+1.038*s
   box(tealInk,a,1.319,-1.643,.186,2.672,.629,salt)
   box(warm,a,1.448,-1.291,.059,1.881,.038,light)
   box(silver,a,1.252,-1.975,.071,1.475,.104,metal)
   rod(brass,x+s*2.71,2.037,-1.577,.097,4.073)
   line(iron,.087,x+s*2.676,4.233,-1.606,x+s*2.682,3.56,1.304)
   line(steel,.077,x+s*2.676,3.594,1.296,x+s*2.682,3.619,-1.633)
  }
  box(steel,x,-.059,-1.651,2.084,.117,.892,metal)
  for(let j=0;j<5;j++)box(brass,x,.003,-1.34-j*.15,1.786,.006,.046,metal)
  reflect(warm,x,-.244,2.826,1.927)
 }
 for(const [a,b] of [[1155.648,1159.969],[1162.031,1215.969],[1218.031,1222.352]]){
  const n=Math.round((b-a)/2.33),w=(b-a)/n
  for(let j=0;j<n;j++){
   const x=a+w*(j+.5)
   box(x<1180?0x814834:lagoon,x,.511,-1.622,w,1.024,.663,x<1180?bricks:tile)
   box(cream,x,1.046,-1.658,w,.122,.717,salt)
   box(0x8ae6f3,x,2.267,-1.694,w-.089,2.342,.048,flute)
   box(tealInk,x,3.717,-1.625,w,.633,.624,salt)
   for(const s of B)box(zinc,x+w*.48*s,2.26,-1.683,.093,2.362,.226,metal)
   box(algae,x,2.674,-1.674,w,.096,.26,metal)
   if(j%2)box(cold,x,3.427,-1.953,w*.819,.061,.048,light)
  }
 }
 box(tealInk,1189,4.113,-1.646,66.888,.533,.844,salt)
 for(const y of [3.938,4.294])box(brass,1189,y,-1.202,66.893,.046,.043,metal)
 box(cyan,1189,4.127,-1.199,66.914,.097,.039,light)
 for(let j=0;j<16;j++){
  const x=1157.86+4.152*j
  box(seaGlass,x,5.055,-1.664,4.153,1.384,.59,mosaic)
  box(cream,x,5.759,-1.667,4.151,.139,.646,mosaic)
  box(0xa0cbe0,x,7.276,-1.674,4.134,2.926,.055,flute)
  box(tealInk,x,9.23,-1.671,4.151,1.181,.59,salt)
  for(let k=-2;k<=2;k++)box(iron,x+1.019*k,7.197,-1.658,.097,2.914,.164,metal)
  box(steel,x,7.772,-1.674,4.133,.12,.173,metal)
  arch(x,7.831,-1.501,1.976,.796,brass)
 }
 plaque('R I L L   B A T H S',1186,9.273,-1.274,17.591,1.214,midnight,cyan)
 for(const s of B){
  box(brass,1186+s*10.53,9.272,-1.267,3.437,.117,.044,metal)
  ball(warm,1186+s*12.411,9.267,-1.256,.256,.26,.174,light)
 }
 for(const x of [1155.789,1222.211]){
  if(x===1155.789){
   // Recess the gallery wall to keep the full x1156 walking line free.
   box(tealInk,x-.081,1.999,-7.65,.227,4.257,11.872,salt)
   box(tealInk,x,6.857,-7.65,.389,5.461,11.872,salt)
   for(const y of [.139,3.913])box(oak,x+.113,y,-7.65,.17,.267,11.774,wood)
  }else box(tealInk,x,4.172,-7.65,.389,10.831,11.872,salt)
  for(let k=-6;k<=6;k++){
   const z=-7.49+k*.931,h=.341+1.71*Math.sqrt(1-(k/6)**2)
   box(steel,x,9.526+h/2,z,.388,h,.934,metal)
  }
 }

 // Wet-plate proof wall. Keep the frames outside the visibility switch
 // between floors so a camera may inspect either from any player level.
 const gallery=group('Blue Hour proofs',0,0,0,plant)
 const moulding=surface('Piano lacquer',.181,.244)
 const foil=shine('Proof lamp diffuser')
 const giltEdge=surface('Burnished mount',.191,.622)
 const proofGeometry=own(new T.PlaneGeometry(2.752,1.548))
 // The placeholder is a two-colour harbour engraving. Loading is
 // non-blocking and a missing or malformed plate leaves the relief visible.
 function relief(i){
  const bytes=new Uint8Array(256*144*4)
  for(let y=0;y<144;y++)for(let x=0;x<256;x++){
   const k=4*(256*y+x),u=x/256,v=y/144
   const lobe=Math.sin(Math.PI*u),sky=1-lobe*.36
   const parapet=.37+.233*(.5+.5*Math.sin(39.39*Math.floor(x/9)+2*i))
   const channel=y<43,lit=y%6===1&&x%9<4&&((x*7+y)%8)<4
   const pylon=i===1&&(Math.abs(x-64)<2||Math.abs(x-192)<2)&&y<111
   const cable=i===1&&Math.abs(y-73-35*Math.cos((x-64)*PI/128)**2)<1.3
   const bolt=i===0&&y>57&&Math.abs(x-161-.26*(y-48)-.77*((y-47)%11))<1.6
   const lightLine=channel?(y%5<1&&((x+3*y)%23)<13):v<parapet?lit:false
   const g=(pylon||cable)?20:bolt?250:lightLine?163:channel?32:v>parapet?69+83*sky*(1-v):24
   bytes[k]=g*.68;bytes[k+1]=g*.894;bytes[k+2]=Math.min(g*1.151+19,255);bytes[k+3]=255
  }
  const map=own(new T.DataTexture(bytes,256,144,T.RGBAFormat))
  map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.needsUpdate=true
  return map
 }
 let galleryClosed=false
 function expose(i,print){
  const data=plates?.[i]
  if(typeof data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/i.test(data))return
  if(typeof document==='undefined')return
  const reveal=map=>{
   if(galleryClosed)return
   map.colorSpace=T.SRGBColorSpace
   map.anisotropy=4;map.needsUpdate=true
   print.material.map=map;print.material.needsUpdate=true
   print.userData.exposed=true
  }
  if(typeof T.TextureLoader==='function'&&typeof document.createElementNS==='function'){
   const loader=new T.TextureLoader()
   own(loader.load(data,reveal,undefined,()=>{}))
  }else if(typeof T.Texture==='function'&&typeof Image==='function'){
   // The archive omits the loader. Decode the same in-memory JPG and
   // upload it directly, without allocating a second full-size canvas.
   const img=new Image()
   img.onload=()=>{if(!galleryClosed)reveal(own(new T.Texture(img)))}
   img.src=data
  }
 }
 for(const i of [0,1]){
  const mount=group('Proof frame '+i,proofX,proofY,proofZ[i],gallery)
  mount.rotation.y=H;parent=mount
  box(iron,0,0,-.055,3.139,2.069,.052,salt)
  box(0xb1a693,0,0,-.024,3.014,1.914,.026,canvas)
  box(midnight,0,0,-.009,2.805,1.591,.006,moulding)
  for(const s of B){
   box(walnut,s*1.541,0,.008,.097,2.069,.079,moulding)
   box(brass,s*1.478,0,.029,.018,1.953,.031,giltEdge)
   box(ochre,s*1.395,0,.002,.009,1.577,.009,giltEdge)
   box(walnut,0,s*.987,.008,3.066,.096,.078,moulding)
   box(brass,0,s*.935,.026,2.978,.017,.034,giltEdge)
   box(ochre,0,s*.791,.001,2.795,.01,.009,giltEdge)
   for(const d of B){
    bolt(s*1.541,d*.985,.054,.048)
    box(cream,s*1.538,d*.931,.051,.043,.036,.019,foil)
   }
  }
  box(iron,0,1.031,.027,2.913,.053,.087,moulding)
  box(0xffffe8,0,1.001,.064,2.778,.012,.017,foil)
  box(gold,0,.967,.051,2.965,.004,.006,foil)
  plaque(i?'02 / HIGH BRIDGE':'01 / STORM QUAY',0,-.867,.007,1.563,.133,midnight,cream)
  for(const s of B)for(let j=0;j<7;j++){
   box([cream,gold,rust,blue,teal,slate,ink][j],s*(.892+.053*j),-.867,.021,.051,.042,.01,canvas)
  }
  const surface=own(new T.MeshBasicMaterial({map:relief(i),toneMapped:false}))
  surface.name='Silver gelatin '+(i+1)
  const print=new T.Mesh(proofGeometry,surface)
  print.name='Harbour proof '+i
  print.userData={proof:i,exposed:false}
  mount.add(print)
  expose(i,print)
 }

 const windows=shine('Chlorine blue lamps',.654)
 const roof=group('Glass vault',0,4.4,0,plant)
 parent=roof
 const dome=t=>[5.16+1.942*sin(t),-7.424+5.887*cos(t)]
 for(let j=0;j<16;j++){
  const [a,z]=dome(j*PI/16),[b,v]=dome((j+1)*PI/16)
  box(j%4?seaGlass:0x99dbed,1189,(a+b)/2,(z+v)/2,66.911,.116,Math.hypot(v-z,b-a)+.035,
   j%4?flute:windows,Math.atan2(a-b,v-z))
  box(brass,1189,a,z,66.677,.114,.108,metal)
 }
 for(let j=0;j<=14;j++){
  const x=1156.197+j*4.687
  for(let k=0;k<16;k++){
   const a=dome(PI*k/16),b=dome(PI*(k+1)/16)
   line(iron,.171,x,...a,x,...b,metal,true)
  }
  box(steel,x,5.041,-7.34,.183,.166,11.613,metal)
  for(const s of B){
   const z=-7.4+s*2.931
   line(steel,.083,x,5.016,z,x,6.697,z)
   line(iron,.126,x,5.018,z,x,7.053,-7.421,metal,true)
   box(cream,x,4.853,z,.227,.104,3.814,light)
   halo(s>0?cold:warm,x,4.816,z,1.541,.57)
  }
 }
 for(const [k,hall] of halls.entries()){
  parent=hall
  for(let j=0;j<22;j++){
   const x=1157.5+j*3
   const deck=x>1192&&k?porcelain:k?0x6c6c64:x<1180?0x544641:0x546764
   const shaft=x>1183&&x<1189
   box(deck,x,-.124,shaft?-6.687:-7.504,3,.248,shaft?9.604:11.239,x>1192?mosaic:stone)
   if(x<1192||!k){
    box(ink,x-1.5,.003,-6.106,.034,.005,8.063,tar)
    if(j%2)reflect(j%4===1?cold:warm,x,-6.619,2.191,5.582)
   }
   if(x>1183&&x<1189)continue
   box(x<1180?0x7d4633:0x34695f,x,k?2.436:1.978,-13.238,3.028,k?5.017:4.223,.261,x<1180?bricks:mosaic)
   box(x<1180?walnut:seaGlass,x,.716,-13.064,3.001,1.482,.148,x<1180?wood:tile)
   box(x<1180?brass:ivory,x,1.483,-13.011,3.017,.129,.219,salt)
   if(j%3===0)box(slate,x-1.407,1.984,-12.981,.184,4.055,.317,metal)
  }
  for(const x of [1180,1192]){
   // The two partitions leave an uninterrupted 2.46 m cross passage.
   for(const [a,b] of [[-13.42,-7.46],[-4.54,-1.889]]){
    const z=(a+b)/2,d=b-a
    box(x===1180?0x9d6548:algae,x,k?2.5:2,z,.794,k?5.015:4.026,d,x===1180?bricks:mosaic)
    box(cream,x,1.199,z,.857,.138,d+.042,mosaic)
    box(x===1180?walnut:tealInk,x,.561,z,.864,1.134,d+.039,salt)
    const v=a< -10?b:a
    box(iron,x,1.488,v,.94,3.013,.193,salt)
    for(const s of B)box(warm,x+.498*s,1.461,v,.069,2.681,.129,light)
   }
   box(iron,x,k?3.884:3.354,-6,.929,k?2.318:1.343,3.034,metal)
   box(cream,x,2.634,-6,.693,.079,2.687,light)
   for(const s of B){
    const g=group('Wayfinding',x+s*.503,3.039,-6,hall)
    parent=g;g.rotation.y=s*H
    plaque(x===1180?s>0?(k?'TYPE':'PRINT'):'LIFT':s>0?'LIFT':k?'POOL':'BATHS',0,0,0,2.29,.551,midnight,warm)
   }
   parent=hall
   for(const s of B)box(ochre,x+s*.512,.005,-6,.067,.008,2.481,salt)
  }
  for(const x of [1182.477,1189.524]){
   box(steel,x,1.976,-11.229,3.881,4.163,1.899,salt)
   box(ink,x,1.426,-10.246,2.933,2.283,.06,metal)
   for(let j=0;j<7;j++){
    const a=x+(.38*j-1.139)
    rod(j%2?algae:brass,a,1.491,-10.205,.086,2.052)
    for(const h of [.617,1.035,2.066])rod(steel,a,h,-10.206,.108,.072)
   }
   lifeRing(x,1.725,-10.186,.796)
   box(iron,x,3.051,-10.244,2.978,.439,.199,salt)
   type(x<1186?'PRINT':'BATHS',cream,x,3.044,-10.13,.227,light)
  }
  for(const x of [1161,1167,1175,1186,1194,1204,1211,1217]){
   shadow(x,.011,-10.177,4.47,1.794)
   reflect(k?cyan:warm,x,-9.36,3.125,1.462)
   if(!k){
    for(const z of [-4.411,-8.822]){
     box(ink,x,4.002,z,3.942,.167,.591,metal)
     for(const s of B)box(z< -5?warm:cold,x,3.893,z+s*.132,3.799,.046,.139,light)
    }
   }
  }
 }
 // The steel bath rests above the press, with exposed lagged steam pipes.
 parent=halls[0]
 for(let j=0;j<10;j++){
  const x=1159+j*6.54
  box(iron,x,3.912,-7.432,.206,.311,11.03,metal)
  if(x<1180||x>1193)for(const s of B){
   const z=-4.062+s*.41
   drum(x,3.652,z,6.552,.184,s>0?rust:tealInk)
  }
 }
 for(const z of [-6.914,-5.086])box(ochre,1189,.005,z,65.676,.007,.058,salt)
 for(const x of [1161,1217])for(const s of B)box(ivory,x+.789*s,.006,-3.586,.039,.007,2.786,salt)
 const beltDrives=[]
 function press(x,y,z,s=1){
  // Feed rolls drag paper from the lower magazine. A common cam drives
  // the platen and two opposing gears above the inspection window.
  box(tealInk,x,.431,z,2.975,.863,1.931,salt)
  box(iron,x,.863,z,3.136,.137,2.043,metal)
  for(const d of B){
   box(iron,x+d*1.361,1.672,z,.226,1.721,1.761,salt)
   box(ochre,x+d*1.361,1.613,z+.907,.183,1.497,.151,salt)
   for(let k=0;k<3;k++)box(soot,x+d*1.361,1.133+.21*k,z+.989,.174,.093,.026,salt)
   for(const h of [.239,.593])bolt(x+d*.985,h,z+.979,.063)
  }
  box(iron,x,2.49,z,3.141,.248,1.907,metal)
  drum(x,1.161,z+.476,2.467,.44,ivory)
  drum(x,2.153,z,2.471,.327,blue)
  const g=group('Flywheel',x+s*.681,1.938,z+.782,parent)
  const plate=group('Platen',x,1.596,z+.348,parent)
  const old=parent
  parent=g
  loop(brass,0,0,0,.749)
  for(let j=0;j<8;j++)line(steel,.039,0,0,0,.379*cos(tau*j/8),.379*sin(tau*j/8),0)
  rod(ochre,0,0,.008,.163,.096,metal,H)
  rod(iron,.231,.051,.071,.061,.143,metal,H)
  parent=plate
  box(oak,0,0,0,2.377,.179,.654,wood)
  box(ink,0,-.11,0,2.212,.044,.606,enamel)
  parent=old
  beltDrives.push({g,plate,s})
  for(let k=0;k<5;k++)box(cream,x-.433,.973+k*.061,z+.936,.951,.054,.377,feed)
  plaque('PRESS    '+y,x,2.5,z+1.003,1.34,.222)
 }
 for(const x of [1165.881,1169.198,1172.417])press(x,Math.round((x-1162)/3.47),-11.889,x>1168?-1:1)
 for(let j=0;j<5;j++){
  const x=1195.129+j*1.429
  for(let k=0;k<4;k++)drum(x,.464+k*.762,-12.169,1.358,.667,k%2?algae:steel)
  for(const s of B)box(iron,x+s*.684,1.566,-11.861,.071,3.134,1.092,metal)
 }
 function lockers(x,n,h=2){
  for(let j=0;j<n;j++){
   const u=x+j*.741
   box(iron,u,1.303,-11.468,.732,2.602,.948,salt)
   for(let k=0;k<h;k++){
    const y=(.5+k)*2.55/h
    box((k+j)%2?seaGlass:tealInk,u,y,-10.951,.678,2.531/h-.053,.052,salt)
    box(cream,u-.141,y+.216,-10.911,.247,.113,.037,canvas)
    rod(brass,u+.221,y,-10.889,.078,.053,metal,H)
    for(let a=0;a<4;a++)box(ink,u-.041,y-.19-a*.044,-10.908,.392,.022,.034,metal)
   }
  }
 }
 lockers(1206.581,11)
 lockers(1219.256,4,1)
 parent=halls[1]
 // Type racks. Some slots are empty and the repeated drying proofs hang
 // by their top corners so the edges can turn in the ventilation draft.
 const leaves98=[]
 for(let j=0;j<6;j++){
  const x=1164.186+j*2.374
  box(oak,x,.988,-12.241,2.195,1.976,1.248,wood)
  for(let m=0;m<6;m++){
   box(walnut,x,.194+m*.312,-11.584,2.116,.272,.069,wood)
   for(let d=-1;d<=1;d++)box(brass,x+d*.633,.235+m*.312,-11.514,.168,.056,.078,metal)
  }
  for(const s of B){
   const a=x+s*.537
   const g=group('Proof on line',a,3.463,-11.314,parent)
   leaves98.push(g)
   parent=g
   box(j%3?ivory:bone,0,-.574,0,.976,1.167,.019,feed)
   box(indigo,0,-.151,.013,.72,.044,.013,canvas)
   for(const d of B)box(brass,.357*d,0,0,.054,.16,.074,metal)
   parent=halls[1]
  }
 }
 line(iron,.051,1162.746,3.46,-11.332,1178.641,3.46,-11.332)
 // The entire east hall is a drained elevated pool. Floor paint,
 // scuppers, old water marks, a suspended line and lane numbers establish scale.
 for(let j=0;j<4;j++){
  const z=-3.046-1.976*j
  box(enamelBlue,1207.152,.004,z,27.214,.006,.194,mosaic)
  for(const s of B){
   box(enamelBlue,1207.152+s*13.524,.004,z,.214,.007,1.148,mosaic)
   box(scarlet,1207.152+s*10.114,.008,z,.103,.006,.199,salt)
  }
 }
 for(const z of [-2.492,-9.604]){
  box(slate,1207.264,.003,z,29.189,.004,.164,metal)
  for(let j=0;j<76;j++)box(zinc,1192.983+j*.382,.007,z,.312,.006,.139,salt)
 }
 for(let j=0;j<7;j++){
  const x=1197.019+j*2.503
  box(seaGlass,x,1.452,-11.429,2.501,2.911,2.124,mosaic)
  box(ivory,x,2.923,-11.322,2.512,.109,2.274,mosaic)
  box(plaster,x,2.331,-10.341,2.511,.146,.054,mosaic)
  box(enamelBlue,x,1.136,-10.327,.277,2.241,.083,mosaic)
  box(enamelBlue,x,1.627,-10.306,1.443,.217,.061,mosaic)
  type(String(j+1),ivory,x,2.551,-10.274,.31,light)
  if(j%2===0){
   box(iron,x,3.234,-10.968,.397,.609,.478,metal)
   box(cream,x,3.537,-10.822,.953,.126,.944,salt,-.081)
  }
 }
 for(const x of [1198,1213.562]){
  line(steel,.027,x,4.27,-1.738,x,4.27,-12.941)
  for(let k=0;k<18;k++)add(cone,canvas,k%2?scarlet:cream,x,4.024,-2.126-k*.611,.431,.491,.104,PI,0,.114*sin(k))
 }
 for(const x of [1214.233,1220.246]){
  for(const s of B){
   rod(iron,x+s*.307,1.554,-10.46,.059,3.104)
   line(brass,.059,x+s*.307,3.071,-10.46,x+s*.307,3.073,-11.396)
   rod(steel,x+s*.307,2.487,-11.387,.057,1.191)
  }
  for(let k=0;k<9;k++)line(steel,.048,x-.315,.174+k*.314,-10.445,x+.315,.174+k*.314,-10.445)
 }

 const eastWall=group('Depth marks',1222,3.582,-6.013,halls[1])
 eastWall.rotation.y=-H
 parent=eastWall
 plaque('RILL    SWIM    CLUB',0,0,.071,5.661,1.235,tealInk,cream)
 for(let n=0;n<3;n++){
  const y=-.623-.154*(n+1)
  for(let j=-24;j<24;j++){
   const x=j*.136
   line(n===1?scarlet:ivory,.035,x,y+.068*sin(5.771*x),.041,x+.136,y+.068*sin(5.771*(x+.136)),.041,salt,true)
  }
 }
 for(const z of [-3.046,-5.022,-6.998,-8.974]){
  box(enamelBlue,z+6.013,-2.548,-.008,.218,1.934,.008,mosaic)
  box(enamelBlue,z+6.013,-2.234,-.007,1.131,.218,.009,mosaic)
 }

 const lift=group('Service lift'),car=group('Rill lift car',1186,0,-12.8,lift)
 const leaves=[],indicator=[]
 parent=lift
 for(const s of B){
  box(slate,1186+s*1.493,4.224,-12.189,.235,9.432,3.998,metal)
  box(steel,1186+s*1.35,4.224,-13.65,.055,9.432,.122,metal)
  box(algae,1186+s*1.23,4.273,-10.787,.661,8.95,1.106,metal)
 }
 box(iron,1186,4.339,-14.376,2.95,8.897,.111,metal)
 for(let i=0;i<2;i++){
  const y=4.4*i
  parent=lift
  box(iron,1186,y+3.323,-10.564,3.113,1.656,.726,metal)
  box(steel,1186,y+2.577,-10.186,2.779,.089,.125,metal)
  box(gold,1186,y+2.514,-10.229,1.912,.063,.072,light)
  type(['G','1'][i],ivory,1185.068,y+3.114,-10.163,.402,light)
  type(['PRINT','POOL'][i],bone,1186.348,y+3.084,-10.162,.213,light)
  for(let j=0;j<2;j++){
   for(const s of B)box(slate,1186+s*1.074,y+1.54+j*.09,-10.163,.214,.056,.049,metal)
   box(tealInk,1186+(j-.5)*.39,y+2.792,-10.182,.366,.14,.054,enamel)
  }
  const lamp=group('Floor repeater '+i,1186,y+2.792,-10.149,lift)
  indicator.push(lamp)
  parent=lamp
  box(sun,0,0,0,.316,.095,.024,light)
  for(const s of B){
   parent=lift
   box(brass,1186+1.012*s,y+1.228,-10.255,.072,2.452,.114,metal)
   box(slate,1186+.913*s,y+1.238,-11.033,.074,2.517,.644,metal)
   const shutter=group('Landing '+i+' / '+(s<0?'west':'east'),1186+.45*s,y,-10.688,lift)
   leaves.push({i,s,shutter})
   parent=shutter
   box(algae,0,1.238,0,.903,2.476,.066,metal)
   box(slate,0,1.351,.034,.819,1.757,.031,metal)
   for(let k=0;k<4;k++)box(k===2?ochre:brass,0,.382+.079*k,.054,.891,.022,.019,metal)
   for(let k=-2;k<=2;k++)box(steel,.149*k,1.497,.058,.027,1.372,.019,metal)
   box(brass,-s*.441,1.227,.028,.029,2.449,.065,metal)
  }
  parent=lift
  rod(iron,1187.204,y+1.137,-10.218,.25,.076,metal,H)
  rod(cold,1187.204,y+1.137,-10.159,.146,.04,light,H)
  box(steel,1186,y-.055,-10.806,1.758,.11,1.439,metal)
  for(let j=0;j<7;j++)box(brass,1186,y+.004,-10.345-.178*j,1.757,.008,.033,metal)
 }
 parent=car
 box(ink,0,2.664,0,2.719,.127,2.784,metal)
 box(cream,0,2.586,0,1.684,.031,1.601,light)
 box(algae,0,1.301,-1.347,2.72,2.602,.066,tile)
 box(slate,0,1.561,-1.284,1.938,1.37,.045,metal)
 type('RILL BATHS',warm,0,1.814,-1.243,.173,light)
 type('G    1',ivory,0,1.386,-1.243,.107,light)
 const carMarker=group('Floor hand',0,1.198,-1.221,car)
 parent=carMarker
 box(sun,0,0,0,.223,.069,.03,light)
 parent=car
 for(const s of B){
  box(iron,s*1.318,1.293,0,.078,2.586,2.67,metal)
  box(mint,s*1.269,1.747,0,.036,1.041,2.318,glass)
  box(brass,s*1.209,1.079,0,.056,.07,2.269,metal)
  for(const j of B)box(gold,s*1.25,1.267,j*1.207,.051,2.53,.049,light)
 }
 for(let k=0;k<5;k++)box(k%2?steel:slate,0,-.043,-1.084+.542*k,2.641,.086,.543,metal)

 // Shift ledgers, proofs and the two pieces of fabric. Left, middle and
 // right are the same physical order as the choices in the transcript.
 const dials=[]
 function choice(i,j,x,y,z){
  const title=(i===2?['CLEAR','BLUE','BLACK']:i===5?['FRONT','MIDDLE','BACK']:['SHALLOW','CENTER','DEEP'])[j]
  const g=group('Dial '+i+' / '+title,x,y,z,marks[i])
  g.userData.index=j
  parent=g
  const w=i===7?.443:.406
  box(ink,0,0,-.023,w,.141,.086,enamel)
  box(brass,0,0,.022,w*.977,.123,.016,metal)
  box(midnight,0,0,.036,w*.939,.104,.013,enamel)
  type(title,ivory,0,0,.056,Math.min(.064,w/(title.length*.966)),light)
  const mark=group('Index '+i+' / '+j,0,.098,.027,g)
  parent=mark
  box(i===5?cyan:warm,0,0,0,w*.826,.021,.034,light)
  dials.push({g,mark,i,j,z})
  parent=marks[i]
 }
 function changeable(words,holder,x,y,z,w,h){
  const tags=words.map((word,i)=>{
   const g=group(word,x,y,z,holder)
   parent=g
   plaque(word,0,0,0,w,h,ink,i===3?torch:i?jade:gold)
   return g
  })
  parent=holder
  return tags
 }
 for(const site of [0,1,2,3,4,5]){
  parent=marks[site]
  const west=site===0||site===4||site===2
  box(west?walnut:seaGlass,0,1.489,-1.684,2.892,2.979,.126,west?wood:mosaic)
  box(iron,0,2.625,-.657,3.366,.192,2.329,metal)
  box(west?warm:cold,0,2.504,-.241,2.816,.067,.314,light)
  for(const s of B){
   box(west?brass:steel,s*1.316,1.233,-1.576,.052,2.471,.07,metal)
   box(west?oak:tealInk,.981*s,.958,-1.176,.567,1.913,.667,salt)
   for(let k=0;k<6;k++){
    box(west?walnut:algae,.981*s,.177+k*.303,-.813,.517,.253,.049,west?wood:salt)
    box(brass,.981*s,.196+k*.303,-.765,.157,.046,.057,metal)
   }
  }
  const desk=site===5||site===2
  cap(0,desk?.864:.951,desk?.081:.211,2.576,desk?.71:.446,west?oak:tealInk)
  box(west?walnut:teal,0,.414,desk?.366:.391,2.391,.818,.073,west?wood:mosaic)
  for(const s of B)bolt(s*1.159,.742,desk?.412:.438,.055)
 }
 parent=marks[0]
 // Handwound spool, a stitched sample and the small pattern June pinned
 // to her bag in Spindle Sound. It now hangs at her own work station.
 plaque('ALTERATIONS',.064,2.052,-1.531,1.409,.287,port,cream)
 reel(-.342,1.058,.187,.209,plum)
 reel(-.182,1.036,.129,.163,teal)
 box(bone,.246,.969,.166,.409,.034,.297,canvas)
 for(let k=0;k<17;k++){
  line(k%3?enamelBlue:plum,.004,.098+k*.016,.992,.183,.108+k*.016,.992,.196,canvas)
 }
 for(let j=0;j<3;j++){
  const a=(j-1)*.249+.398
  box(linen,a,1.361,-1.579,.218,.366,.027,canvas)
  for(let k=0;k<6;k++){
   const q=k*tau/6
   ball([rose,seaGlass,gold][j],a+.055*sin(q),1.382+.055*cos(q),-1.541,.034,.067,.009,canvas,0,0,-q)
  }
  rod(plum,a,1.382,-1.544,.049,.027,canvas,H)
 }
 const damp=group('Wet towel',.333,.977,.122,marks[0])
 parent=damp
 towel(0,.009,0,cobalt)
 parent=marks[1]
 const priorTags=changeable(['NO LINE','OPEN LOG','WHISPER','CUT OFF','PAIRED'],marks[1],.324,1.232,.166,.457,.136)
 box(iron,.324,1.127,.114,.479,.324,.122,enamel)
 for(let j=0;j<3;j++){
  const x=.173+j*.15
  rod(brass,x,1.111,.19,.041,.069,metal,H)
  loop(brass,x,1.087,.233,.078)
  box(gold,x+.025,1.012,.235,.011,.091,.017,metal,0,0,.221)
  box(gold,x+.044,.983,.237,.039,.018,.016,metal,0,0,.221)
 }
 for(let j=0;j<6;j++)box(j%2?cream:ivory,-.37,.965+j*.016,.256,.229,.014,.173,feed,0,.091*j)
 plaque('PORTER',.051,2.13,-1.542,.963,.266)
 // Palette of inks with sliding rollers. Each plate has a different
 // registration mark. An uninked page retains the blind impression.
 parent=marks[2]
 box(steel,0,1.033,0,1.618,.338,.571,metal)
 box(ink,0,1.327,-.111,1.582,.883,.226,metal)
 for(const s of B){
  box(ochre,.783*s,1.381,-.031,.081,.836,.301,salt)
  for(let j=0;j<4;j++)bolt(.78*s,.984+j*.173,.134,.031)
 }
 const proofs=[],colours=[0xbbc9bf,cobalt,0x16181f]
 for(let j=0;j<3;j++){
  const x=(j-1)*.496,c=colours[j]
  box(cream,x,1.489,.036,.426,.421,.042,canvas)
  for(let k=0;k<6;k++){
   const h=1.537-.032*k
   box(c,x-.035,h,.062,.226+.052*sin(k+j),.009,.006,cotton)
  }
  for(let k=0;k<=j;k++)box(c,x+.143,1.417+k*.027,.064,.039,.014,.006,cotton)
  loop(c,x,1.627,.062,.069,enamel)
  for(const s of B)line(c,.006,x-s*.05,1.627,.068,x+s*.05,1.627,.068,canvas,true)
  line(c,.006,x,1.564,.068,x,1.684,.068,canvas,true)
  const g=group('Ink drum '+j,x,1.231,.133,marks[2])
  parent=g;proofs.push(g)
  drum(0,0,0,.371,.156,c)
  box(silver,0,.078,0,.216,.006,.011,metal)
  choice(2,j,x,1.018,.291)
 }
 // The clip has a real pivot at the cross rail. Once loaded it stays still.
 const clip98=group('Witness clip',0,1.79,.244,marks[2])
 parent=clip98
 ball(brass,0,0,0,.064,.064,.042,metal)
 for(const s of B){
  line(silver,.009,s*.012,0,0,s*.054,-.115,0)
  box(brass,s*.047,-.145,0,.018,.069,.04,metal)
 }
 box(steel,0,-.174,0,.147,.042,.044,metal)
 box(gold,0,-.186,.024,.149,.005,.003,metal)
 const family98=group('Released carbon',0,1.448,.226,marks[2])
 parent=family98
 box(cream,0,0,0,.42,.302,.009,canvas)
 for(const s of B)for(let j=0;j<5;j++)
  box(ochre,.196*s,.12-.06*j,.006,.011,.014,.004,cotton)
 const office98=group('Witness envelope',0,1.449,.226,marks[2])
 parent=office98
 box(0x9c602b,0,0,0,.43,.292,.014,canvas)
 box(0xe6b772,0,0,.009,.418,.28,.007,canvas)
 for(const s of B){
  line(walnut,.006,.206*s,.132,.015,0,-.018,.017,canvas,true)
  line(ochre,.005,.206*s,-.137,.016,.028*s,-.006,.016,canvas,true)
 }
 // Lift one corner away from the adhesive and split the red seal.
 box(cream,.17,.097,.036,.08,.069,.005,canvas,-.49,.28,.06)
 ball(0x95251c,0,-.021,.023,.079,.074,.019,enamel)
 ball(0xbd3924,-.003,-.018,.033,.057,.054,.009,enamel)
 line(ink,.005,-.016,.014,.04,.006,-.025,.04,metal)
 line(ink,.004,.006,-.025,.04,-.003,-.056,.04,metal)
 box(cream,-.139,-.095,.017,.098,.047,.004,canvas)
 for(let i=0;i<4;i++)box(ink,-.173+.021*i,-.096,.021,.009,.029,.003,metal)
 const brayer=group('Proof carriage',0,1.721,.097,marks[2])
 parent=brayer
 drum(0,0,0,.426,.09,brass)
 for(const s of B)box(ochre,s*.219,.041,0,.041,.198,.119,salt)
 parent=marks[2]
 line(steel,.044,-.795,1.806,.135,.795,1.806,.135)
 plaque('PROOF',0,1.976,-.138,.793,.194)

 parent=marks[3]
 // Rosa keeps the handwritten roster on a clip next to the primer pump.
 box(steel,-.382,1.156,.063,.288,.404,.046,metal,-.174)
 box(cream,-.382,1.15,.099,.264,.381,.029,canvas,-.174)
 for(let j=0;j<6;j++){
  const y=1.217-j*.039,z=.133+.007*j
  box(midnight,-.393,y,z,.133+.039*sin(j),.008,.007,canvas)
  box(j===4?scarlet:cobalt,-.483,y,z,.021,.014,.009,canvas)
 }
 type('SWIM',indigo,-.382,1.281,.118,.053,enamel)
 box(brass,-.382,1.347,.069,.119,.057,.053,metal)
 rod(steel,.409,1.278,-.138,.097,.62)
 rod(algae,.409,1.136,-.138,.234,.358,enamel)
 rod(silver,.409,1.571,-.044,.293,.132,metal,H)
 rod(cream,.409,1.571,.033,.241,.034,enamel,H)
 for(let k=-4;k<=4;k++){
  const a=k*.414
  box(k<3?ink:orange,.409+.086*sin(a),1.571+.086*cos(a),.059,.008,.028,.014,metal,0,0,-a)
 }
 const needle=group('Pump gauge',.409,1.571,.074,marks[3])
 parent=needle
 box(brick,0,.039,0,.01,.109,.011,enamel)
 rod(brass,0,0,.009,.033,.018,metal,H)
 parent=marks[3]
 path(ink,.032,[[.414,1.113,-.131],[.602,1.106,-.039],[.683,.985,.148],[.714,1.077,.223],[.698,1.316,.224]],tar)
 lifeRing(-.443,1.976,-1.533,.744)
 const warmReturn=group('Returned towel',.237,.958,.227,marks[3])
 parent=warmReturn
 towel(0,0,0,enamelBlue)
 towel(.037,.082,.004,enamelBlue)
 const steam=group('Warm vapour',0,.137,.019,warmReturn)
 parent=steam
 for(let i=0;i<4;i++)ball(cold,-.113+.07*i,.078*i,0,.068,.226,.081,bloom,0,0,sin(i)*.198)
 parent=marks[4]
 // Jobbing type in individual compartments. Agnes's pencil sits across a
 // composing stick, its letters facing her, while the proof faces Eli.
 box(walnut,.283,.985,.171,.42,.057,.283,wood)
 for(let j=0;j<=6;j++)box(ochre,.086+j*.064,1.023,.178,.009,.046,.257,wood)
 for(let k=0;k<3;k++)for(let j=0;j<6;j++){
  if(j===4&&k===1)continue
  box((j+k)%3?steel:brass,.118+j*.064,1.046,.088+.089*k,.045,.079+.029*sin(j+k),.062,metal)
 }
 box(steel,-.347,.98,.197,.319,.041,.212,metal)
 line(orange,.019,-.469,1.008,.186,-.189,1.008,.227,wood)
 for(let j=0;j<8;j++){
  const x=(j%4)*.266-.192
  const y=1.956-Math.floor(j/4)*.519
  box(bone,x,y,-1.543,.242,.412,.037,feed)
  type('RILLBATH'[j],indigo,x,y,-1.516,.251,enamel)
 }

 // UV inspection bench. Each veil floats on its own guide rails. The
 // selection pulls one print forward and exposes it to a shuttered lamp.
 parent=marks[5]
 box(midnight,0,1.238,-.036,1.691,.758,.272,enamel)
 box(0x5963e1,0,1.411,.103,1.517,.475,.037,light)
 for(const s of B){
  box(silver,.781*s,1.366,.087,.046,.883,.113,metal)
  line(brass,.046,.705*s,1.711,.086,.705*s,1.818,.176)
 }
 box(iron,0,1.805,.192,1.578,.113,.176,metal)
 box(violet,0,1.742,.199,1.513,.031,.091,light)
 const layers=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.492
  const g=group('Printing veil '+j,x,1.429,.148,marks[5])
  parent=g;layers.push(g)
  box([enamelBlue,plum,deep][j],0,0,0,.451,.391,.017,enamel)
  for(let k=-5;k<=5;k++){
   line(silver,.003,k*.035,-.163,.014,k*.035,.167,.014,metal,true)
   line(silver,.003,-.201,k*.031,.014,.2,k*.031,.014,metal,true)
  }
  for(let k=0;k<12;k++){
   const a=tau*k/12
   const c=k%3===j?ivory:violet
   const u=.104*cos(a),v=.104*sin(a)
   line(c,.011,u*.86,v*.86,.022,u*1.199,v*1.199,.022,light)
  }
  for(let k=0;k<=j;k++)box(cyan,.149,.072-.066*k,.022,.04,.025,.009,light)
  box(silver,0,.186,.028,.167,.024,.028,metal)
  choice(5,j,x,1.073,.292)
 }
 const glassBar=group('UV loupe',0,1.433,.263,marks[5])
 parent=glassBar
 loop(brass,0,0,0,.327)
 rod(cold,0,0,.007,.306,.021,glass,H)
 box(steel,0,.252,0,.038,.184,.039,metal)
 box(ochre,0,.304,0,.232,.052,.033,enamel)

 parent=marks[6]
 box(iron,0,1.384,.069,1.724,1.349,.163,salt)
 for(const s of B){
  box(algae,.824*s,.937,.127,.103,1.876,.147,salt)
  box(brass,.77*s,1.341,.183,.036,1.403,.061,metal)
 }
 box(ink,0,1.401,.147,1.48,1.127,.055,tar)
 box(steel,0,2.067,.133,1.791,.103,.393,salt)
 box(warm,0,1.993,.274,1.496,.042,.061,light)
 plaque('PUBLIC NOTICE',0,2.239,.133,1.447,.236,midnight,ivory)
 for(const s of B){
  box(plaster,.486*s,1.416,.194,.308,.473,.036,feed)
  bolt(.487*s,1.627,.219)
 }
 // The original Blue Hour filing stays in the centre. The two side slips are independent.
 const docket98=['Shift summons','Solo summons','Practical test','Bath bell reply','Closed room reply'].map((name,j)=>{
  const hand=j>=3,g=group(name,hand?.486:-.486,1.416,.23,marks[6])
  parent=g
  box(hand?0xe6d0a6:ivory,0,0,0,.301,.449,.009,canvas)
  const colour=hand?deep:j===2?teal:rust
  box(colour,0,.131,.006,.278,.062,.003,canvas)
  type(['YARD','YARD','TEST','NELL','NELL'][j],cream,0,.131,.01,.038,canvas)
  if(hand){
   for(let k=0;k<6;k++){
    const y=.068-.031*k
    box(0xb49c7d,0,y,.006,.255,.002,.002,canvas)
    let x=-.117
    for(let f=0;f<12-k%3;f++){
     const u=x+.019
     line(deep,.003,x,y+.008,.009,u,y+.009+.007*sin(3*f+k),.009,canvas)
     x=u
    }
   }
   type(j===3?'TO ALL':'TO ELI',deep,0,-.154,.011,.031,canvas)
  }else{
   type(j===2?'PUMP':'CLAIM',ink,0,.05,.009,.045,canvas)
   type(['11','01','0600'][j],colour,0,-.035,.009,.064,canvas)
   for(let k=0;k<13;k++)box(iron,-.122+k*.02,-.111,.008,.009,.003,.002,canvas)
   type(j===2?'BAY 2':'NO DATE',ink,0,-.159,.009,.032,canvas)
  }
  rod(brass,0,.192,.01,.031,.014,metal,H)
  return g
 })
 const bill=group('Notice slip',0,1.375,.201,marks[6])
 parent=bill
 box(ivory,0,0,0,.523,.612,.027,canvas)
 for(let j=0;j<9;j++)box(iron,-.019,.15-j*.039,.019,.327+.058*cos(j*1.219),.009,.009,canvas)
 box(cobalt,0,.219,.023,.41,.053,.011,canvas)
 const seal=group('Signature',.137,-.214,.029,bill)
 parent=seal
 rod(brick,0,0,0,.104,.018,metal,H)
 loop(cream,0,0,.014,.073)
 const notice=changeable(['UNFILED','SIGNED','BLANK','RECALLED','HAND DELIVERY'],marks[6],0,1.821,.206,1.183,.183)
 parent=marks[6]
 box(cold,0,1.408,.274,1.472,1.132,.019,glass)

 parent=marks[7]
 for(const s of B){
  box(iron,s*.941,1.214,-.072,.105,2.42,.13,metal)
  box(cream,s*.94,1.691,.012,.044,.863,.029,light)
  bolt(s*.938,.708,.017,.053)
 }
 box(tealInk,0,1.317,-.111,1.833,.997,.279,salt)
 box(ink,0,1.423,.046,1.733,.83,.056,metal)
 for(const y of [.263,.453,.652])box(steel,0,y,-.071,1.931,.081,.093,metal)
 const gates=[]
 for(let j=0;j<3;j++){
  const x=(j-1)*.543
  for(const s of B)box(zinc,x+s*.218,1.476,.092,.033,.601,.068,metal)
  box(0x407484,x,1.476,.093,.409,.563,.019,mosaic)
  box(ivory,x,1.239,.122,.411,.041,.039,light)
  for(let h=0;h<6;h++)box(cream,x-.159,1.286+h*.082,.128,h%2?.049:.086,.009,.023,metal)
  const gate=group('Lane float '+j,x,1.47,.148,marks[7])
  parent=gate;gates.push(gate)
  drum(0,0,0,.326,.111,j===1?cream:scarlet)
  for(const s of B)rod(brass,.111*s,0,0,.121,.026,metal,0,0,H)
  choice(7,j,x,1.011,.147)
 }
 plaque('LANE   GATE',0,2.067,-.009,1.719,.331,tealInk,cream)
 const pointer=group('Lane marker',0,1.842,.17,marks[7])
 parent=pointer
 box(ochre,0,0,0,.426,.069,.071,metal)
 box(gold,0,-.067,0,.091,.127,.055,light)
 parent=marks[7]
 line(steel,.057,-.861,1.85,.119,.861,1.85,.119)
 // A short hook at the left post, clear of all three selector labels.
 const keepsakes=['First hour / goggles','First hour / wages'].map((name,i)=>{
  const g=group(name,-.705,1.507,.348,marks[7]);parent=g
  rod(brass,-.006,.264,-.118,.028,.254,metal,H)
  ball(gold,-.006,.264,.013,.037,.037,.037,metal)
  if(!i){
   for(const sign of B){
    const x=.066*sign
    line(0x21576a,.015,-.006,.257,.001,sign*.125,.019,.001,canvas)
    loop(cold,x,0,0,.108,enamel)
    rod(deep,x,0,0,.099,.033,enamel,H)
    rod(0x498897,x,0,.017,.085,.01,metal,H)
    line(cream,.006,x-.027,.008,.024,x+.009,.028,.024,enamel)
   }
   box(steel,0,.008,0,.046,.018,.018,metal)
   box(gold,.084,.099,.005,.037,.047,.013,metal,0,0,.48)
  }else{
   for(let j=0;j<11;j++){
    const y=.129-.02*j,z=.005*j
    box(j%2?cream:0xccac75,0,y,z,.219,.148,.004,canvas,0,0,.024*sin(j))
   }
   for(const sign of B)line(honey,.005,sign*.106,0,.054,0,-.075,.054,canvas)
   box(brick,0,.028,.062,.018,.364,.012,canvas)
   type('11',deep,-.054,-.105,.06,.037,canvas)
  }
  return g
 })
 const tea=group('The other handle',-.994,1.164,.442,marks[7])
 parent=tea
 box(steel,0,-.016,0,.426,.027,.23,metal)
 rod(ivory,0,.009,0,.164,.014,enamel)
 rod(0x255e82,0,.068,0,.111,.105,enamel)
 loop(cream,0,.121,0,.108,enamel,H)
 rod(0x562815,0,.122,0,.098,.003,enamel)
 loop(brass,-.061,.072,0,.068,metal)
 loop(0x306887,.061,.072,0,.066,enamel)
 for(const sign of B)box(cream,sign*.037,.066,.044,.006,.081,.006,enamel)
 const saucers=group('Three places',0,0,0,tea)
 parent=saucers
 for(const sign of B){
  rod(cream,sign*.148,.01,-.032,.116,.012,enamel)
  rod(0xcacfbe,sign*.148,.058,-.032,.078,.09,enamel)
  rod(0x62351c,sign*.148,.104,-.032,.069,.004,enamel)
 }
 const staff=staff98(marks)
 const rain=own(new T.InstancedMesh(cube,shine('Canal rain',.32),186))
 rain.name='Canal rain';rain.frustumCulled=false;promenade.add(rain)
 const keyLight=poolLight('Bench inspection',root,0xffdcc3,0,0,0,0,4.428)
 const rimLight=poolLight('Cyan bounce',root,0x9cdcff,0,0,0,0,3.913)
 for(const {parent:g,g:shape,m,rows} of sets.values()){
  const mesh=own(new T.InstancedMesh(shape,m,rows.length))
  mesh.name=g.name+' / '+m.name
  for(let n=g;n;n=n.parent)if(Number.isInteger(n.userData.site)){mesh.userData={...n.userData,...g.userData};break}
  rows.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 sets.clear()



 let disposed=false,active=-1,mode=-1,changed=0
 function update(t=0,p={}){
  if(disposed)return
  p??={}
  if(!Number.isFinite(t))t=0
  const id=(q,max,d=0)=>Number.isInteger(q)&&q>=0&&q<=max?q:d
  const site=id(p.site,7,-1),dial=id(p.dial,2,1),weather=id(p.weather,2)
  const decision=id(p.decision,4),prior=id(p.prior,4),side=id(p.side,2)
  const level=id(p.level,1),height=Number.isFinite(p.height)?4.4*clamp(p.height/4.4):4.4*level
  const gate=Number.isFinite(p.gate)?clamp(p.gate):1
  const wet=weather===0
  car.position.y=height
  for(const {i,s,shutter} of leaves){
   const q=Math.abs(height-i*4.4)<.002?gate:0
   shutter.position.x=1186+s*(.451+.899*q)
  }
  const nearest=Math.round(height/4.4)-.5
  for(const g of indicator)g.position.x=1186+nearest*.39
  carMarker.position.x=nearest*.431
  for(let j=0;j<2;j++){
   const inside=p.x>=1156&&p.x<=1222&&p.z< -2.11&&p.z>=-10.12
   halls[j].visible=!inside||level===j||site>=0&&levels[site]===j
  }
  if(site!==active||mode!==dial||changed>t)changed=t
  active=site;mode=dial
  const pulse=sin(PI*clamp((t-changed)/.486))**2
  const left=site===2?dial:1,mid=site===5?dial:1,right=site===7?dial:1
  for(const {i,j,g,mark,z} of dials){
   const chosen=(site===i?dial:1)===j
   mark.visible=chosen
   g.position.z=z-(chosen?.013:0)
  }
  for(const {g,plate,s} of beltDrives){
   const a=t*2.44+s
   g.rotation.z=a*s
   plate.position.y=1.636+.133*cos(a)
  }
  for(const [i,g] of leaves98.entries())g.rotation.x=.109+.113*sin(2.24*t+.834*i)
  needle.rotation.z=.77+.136*sin(t*4.36)
  for(let j=0;j<3;j++){
   proofs[j].rotation.x=left===j?-3.41*t:0
   layers[j].position.z=j===mid?.191+.016*pulse:.141
   gates[j].position.y=1.645-.147*j+(j===right?.071+.022*pulse:0)
  }
  pointer.position.x=(right-1)*.543
  glassBar.position.x=(mid-1)*.492
  brayer.position.set((left-1)*.496,1.736-.113*pulse,.132)
  const custody=p.custody===1||p.custody===2?p.custody:0
  family98.visible=custody===1
  office98.visible=custody===2
  clip98.visible=custody!==0
  clip98.rotation.z=custody===1?.093*sin(t*6.08+.27*sin(t*1.4)):0
  root.userData.custody=custody
  seal.visible=decision===1
  const keepsake=id(p.keepsake,2)
  tea.visible=p.cup===1||p.cup===2;saucers.visible=p.cup===1
  keepsakes.forEach((g,j)=>{g.visible=keepsake===j+1})
  root.userData.keepsake=keepsake
  const filing=id(p.filing,3),reply=filing?id(p.reply,2):0
  docket98.forEach((g,j)=>{g.visible=j<3?filing===j+1:reply===j-2})
  Object.assign(root.userData,{filing,reply})
  bill.visible=decision!==3&&decision!==4
  for(let j=0;j<5;j++){
   priorTags[j].visible=prior===j
   notice[j].visible=decision===j
  }
  damp.visible=side===1
  warmReturn.visible=side===2
  steam.position.y=.146+.024*sin(t*3.267)
  steam.rotation.z=.159*cos(t*1.11)
  staff.update(t,{travelRoot:root,escort:p.escort,site,decision,side,nell:id(p.nell,4),reading:p.reading===true,stayed:p.stayed===true})
  water.position.y=-1.12+(wet?.269:.033)+.122*sin(.849*t)
  glassLight.opacity=wet?.493:weather===1?.304:.14
  flute.opacity=wet?.39:.274
  stone.roughness=wet?.217:.594
  mosaic.roughness=wet?.173:.37
  rain.visible=wet
  if(wet){
   o.rotation.set(.034,0,.184)
   for(let j=0;j<rain.count;j++){
    const x=1149+(j*.618033%1)*88,z=-1.188+(j*.3797%1)*7.39
    const cover=(Math.abs(x-1161)<2.86||Math.abs(x-1217)<2.86)&&z<1.411
    const f=(j*.2361+t*(.912+.051*(j%5)))%1
    rain.setMatrixAt(j,axis(x+.454*f,9.211-(cover?5.287:9.063)*f,z,.005,.207,.006))
   }
   rain.instanceMatrix.needsUpdate=true
  }
  const center=site>=0?stops[site]:Number.isFinite(p.x)?p.x:1186
  const z=site>=0?originZ(site):Number.isFinite(p.z)?p.z:-6
  const altitude=site>=0?levels[site]*4.4:height
  keyLight.position.set(center-.42,altitude+2.104,z+.881)
  rimLight.position.set(center+.474,altitude+2.062,z-.823)
  keyLight.intensity=site>=0?1.782:1.051
  rimLight.intensity=site>=0?1.236:.641
  keyLight.color.setHex(site===5?0xbbabff:site===7?0xa6dbef:0xffdcc3)
  Object.assign(root.userData,{site,dial,weather,prior,side,decision,level,height,gate})
 }
 function dispose(){
  if(disposed)return
  disposed=true;galleryClosed=true;staff.dispose();root.removeFromParent();root.clear()
  for(const o of pool)o.dispose?.()
  pool.clear()
 }
 update()
 return {root,update,dispose}
}


function staff98(marks){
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
  for(let a=row.p;a;a=a.parent)if(Number.isInteger(a.userData.site)){o.userData.site=a.userData.site;break}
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
  const mechanic=site===7,mender=site===0,porter=site===1,attendant=site===3,compositor=site===4
  const name=mechanic?'Nell Shaw':mender?'June Ford':porter?'Omar Bell':attendant?'Rosa Ortiz':'Agnes Clarke'
  const root=group(station,name,x,0,z)
  root.scale.setScalar(.001)
  root.userData.role=mechanic?'Engine apprentice':mender?'Mender':porter?'Night porter':attendant?'Pool attendant':'Compositor'
  const chest=group(root,name+' / chest',0,attendant?995:porter?1007:953)
  const head=group(chest,name+' / head',0,attendant?624:porter?636:619,attendant?17:28)
  const gaze=group(head,name+' / eyes',0,-1,0)
  const brows=group(head,name+' / brows',0,14)
  const arms=[]
  const colour=mechanic?0xb97150:attendant?0xb4744f:porter?0x673720:mender?0xc78864:0x693828
  const shade=mechanic?0x613324:attendant?0x642e24:porter?0x321b17:mender?0x7e3e30:0x32171a
  const flush=mechanic?0xb65446:attendant?0xb55944:porter?0x914a37:mender?0xc66c4e:0x964235
  const tint=mechanic?0xe4a077:attendant?0xe7a980:porter?0xa56645:mender?0xf0b48c:0xc47c5c
  const hairBase=mechanic?0x321923:attendant?0x20161c:porter?0x19141b:mender?0x837878:0x2d2425
  const streak=mechanic?0x99432a:attendant?0x644032:porter?0x554844:mender?0xddd7c8:0xbfb3a6
  const jacket=mechanic?0x16454b:attendant?0x99443c:porter?0x14273d:mender?0x782b42:0x252d50
  const edge=mechanic?0xda8734:attendant?teal:porter?0xad772c:mender?0xca9243:0xb27438,coat=cloth
  const eyeshade=mechanic?0x55604c:attendant?0x556444:porter?0x45211d:mender?0x647661:0x4d2b1d
  // Each section is height, half breadth, front, temple and rear depth.
  const sections=porter?[
   [-124,1,48,41,33],[-117,24,79,18,0],[-106,45,98,9,-26],[-91,62,95,1,-46],
   [-67,69,91,1,-71],[-42,71,99,-1,-88],[-21,77,96,1,-101],[0,76,88,-1,-108],
   [17,75,92,-4,-112],[43,74,88,-6,-107],[66,69,82,-9,-98],
   [88,59,68,-8,-86],[107,46,43,-9,-67],[120,21,18,-10,-40],[124,1,-9,-10,-11]
  ]:attendant?[
   [-118,1,42,40,27],[-113,18,83,21,2],[-103,32,97,11,-26],[-91,47,91,4,-43],
   [-67,63,92,0,-71],[-42,69,98,1,-88],[-21,73,96,0,-101],[0,72,89,0,-105],
   [17,72,91,-5,-109],[43,74,85,-7,-108],[66,68,81,-9,-102],
   [88,59,69,-8,-88],[104,44,51,-9,-63],[119,18,21,-10,-41],[123,1,-9,-10,-11]
  ]:[
   [-113,1,41,35,22],[-109,19,79,18,1],[-102,32,91,9,-23],[-91,54,91,0,-45],
   [-71,60,86,-1,-68],[-48,72,97,-2,-84],[-23,76,91,1,-98],[0,73,89,-1,-105],
   [20,72,92,-4,-105],[45,71,88,-6,-106],[64,64,80,-8,-99],
   [87,56,66,-8,-88],[107,39,44,-8,-66],[117,20,21,-9,-41],[121,1,-9,-10,-11]
  ]
  if(mechanic)for(const row of sections){
   row[1]*=1+.058*peak(row[0],-32,19)-.096*peak(row[0],-94,19)
   row[2]+=3.1*peak(row[0],-21,15)-2.4*peak(row[0],-80,12)
  }
  if(compositor)for(const row of sections){
   row[1]*=1+.112*peak(row[0],-51,42)
   row[2]-=3.9*peak(row[0],-42,16)
  }
  if(attendant)for(const row of sections)row[1]*=1+.056*peak(row[0],-82,32)
  const ymin=sections[0][0],ymax=sections.at(-1)[0]
 function profile(y,k){
  let j=1
  while(j<sections.length-1&&y>sections[j][0])j++
  const a=sections[j-1],b=sections[j],h=b[0]-a[0],v=clamp((y-a[0])/h)
  const prev=sections[max(0,j-2)],next=sections[min(sections.length-1,j+1)]
  return mix(a[k],b[k],v*v*(3-2*v))+h*v*(1-v)*((1-v)*(b[k]-prev[k])/(b[0]-prev[0])-v*(next[k]-a[k])/(next[0]-a[0]))
 }

  function face(x,y){
   const w=abs(x),k=mechanic?1.256:compositor?1.417:attendant?1.087:porter?1.428:1.133,u=x/profile(y,1)
   const bridge=x+.84*sin(.085*y),corner=attendant?24:19
   return mix(profile(y,3),profile(y,2),max(0,1-u*u)**.429)
    +11.41*peak(w,42,16)*peak(y,-22,17)
    -(attendant?4.46:porter?4.817:6.633)*peak(w,43,17)*peak(y,-51,19)
    -8.52*peak(w,30,16)*peak(y,1,10)+5.68*peak(w,25,21)*peak(y,13,8)
    +2.7*peak(w,27,14)*peak(y,-11,4.9)
    -(mechanic?.51:attendant?.91:2.4)*peak(w,30,15)*peak(y,-16,3.3)
    +(compositor?17.39:attendant?24.2:porter?16.48:21.2)*peak(bridge,0,10*k)*peak(y,-22,26)
    +18*peak(bridge,0,11.3*k)*peak(y,-35,11)
    +12*peak(abs(bridge),12.7*k,6*k)*peak(y,-37-.038*x,7.3)
    -4*peak(abs(bridge),12*k,5)*peak(y,-42,2.8)
    -2.5*peak(x,0,4)*peak(y,-49,7)
    -(compositor?6.5:attendant?5.12:porter?4.515:5.689)*peak(w,corner-.441*(y+46),3)*peak(y,-54,20)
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
  const irises=[]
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
   if(compositor)ellipsoid(head,steel,brass,s*(ear+3),-29,9,3.7,4.6,3.5,0,8,6)
   stroke(s,t=>[(attendant?6:4)+(attendant?13:10)*t,-42+2.1*sin(PI*t)-.9*t],0x35191c,t=>.21+1.72*sin(t*PI))
   for(let j=0;j<2;j++){
    stroke(s,t=>[16+31*t,-10-j*3-4*sin(t*PI)+t*1.2,.52],dye(shade,colour,.42+j*.135),.45)
    stroke(s,t=>[45+14*t,1-2*j+t*(4-j*3),.71],dye(shade,colour,.58),.34)
   }
   for(let j=0;j<(attendant?20:13);j++){
    const x=s*(18+random()*34),y=-14-random()*27
    ellipsoid(head,skin,dye(shade,colour,.26+.366*random()),x,y,face(x,y)+.6,.26+random()*.71,.54,.32,0,5,3)
   }
   const point=(u,v)=>{
    const q=u*2-1,x=s*(30.8+q*(attendant?14.8:16.3)),h=max(0,1-q*q)**.681
    const y=h*mix(-4.79,attendant?5.31:5.14,v)+(attendant?.47:.961)*q
    const z=face(x,-1)+1.6+h*(5.7-1.22*(2*v-1)**2)
    return [x,y,z]
   }
   // Each cornea sits within the tapered eyelid. Radial bands and a
   // limbal ring hold up when the portrait is framed above the transcript.
   grid(gaze,eyes,33,11,(u,v)=>{
    const [x,y,z]=point(u,v)
    const c=dye(0xe6dbce,flush,.4*peak(u,.026,.16))
    return [x,y,z,c,.929-.31*v**5-.177*(1-v)**6]
   },s<0)
   const iris=group(gaze,name+' / iris '+s)
   irises.push(iris)
   grid(iris,eyes,27,10,(u,v)=>{
    const a=TAU*u,d=v*6.28,dx=d*cos(a),dy=d*sin(a)
    const [x,y,z]=point(.5+s*dx/31.9,.508+.476*dy/6.28)
    const light=.2+.31*Math.sin(21*a+v*1.511)**2+.71*peak(dy,-2.3,2.61)
    const c=d<2.82?0x100e10:d>5.67?0x221925:eyeshade
    return [x,y,z+.49+.6*(1-v),c,light]
   },true)
   const [ex,ey,ez]=point(.5,.54)
   ellipsoid(iris,eyes,0xfffbee,ex-1.6,ey+1.09,ez+1.87,.979,.868,.58,0,7,5)
   ellipsoid(iris,eyes,0xf8e6bc,ex+2.164,ey-.911,ez+1.635,.392,.422,.35,0,6,4)
   for(const j of [0,1]){
    tube(gaze,hair,j?black:shade,path(19,u=>point(u,j)),t=>.41+sin(PI*t)*(j?.58:.29),19,4)
   }
   stroke(s,t=>[16+t*30,6.27+2.93*sin(PI*t),1.03],shade,.47)
   grid(brows,hair,21,4,(u,v)=>{
    const x=s*(10+43*u),y=12+sin(PI*u)*5+u*(s>0?1.2:-1.6)+
     (v-.5)*(compositor?5.2:6.6)*sin(PI*(.12+.88*u))**.72
    return [x,y-14,face(x,y)+1.52+.74*sin(v*PI),attendant?0x361f28:porter?0x2a2020:0x574941,.87+.19*random()]
   },s<0)
  }
  const lips=group(head,name+' / mouth',0,-62)
  grid(lips,skin,29,9,(u,v,i,j)=>{
   const a=u*2-1,x=a*(attendant?29.4:porter?31.22:27.94),f=max(0,1-a*a)**.721
   const line=(compositor?-1.123:attendant?.773:1.763)*a*a+.7*a
   const y=line+mix(attendant?-7:-8,(attendant?5.74:7.089)+1.39*peak(abs(a),.279,.218),v)*f
   const c=[colour,shade,attendant?0x954436:porter?0x8d4c48:0xac5a52,flush,shade,0x331a1b,shade,attendant?0x762b2c:porter?0x69403b:0x834c46,shade,colour][j]
   return [x,y,face(x,y-62)+1.03+f*(.56+3.82*abs(sin(TAU*v))),c]
  })


  function scalp(u,v){
   const a=TAU*(u-.5)
   const y=mix(52-103*(1-cos(a))*.5-14*sin(a)**2+7*sin(a*4),ymax,v)
   const puff=(attendant?9:porter?5:13)*(1-v**5)
   return [sin(a)*(profile(y,1)+puff),y+v*12,
    profile(y,3)+(abs(profile(y,cos(a)<0?4:2)-profile(y,3))+puff)*cos(a)]
  }
  grid(head,hair,39,14,(u,v)=>[...scalp(u,v),hairBase,.81+.32*random()])
  if(mechanic){
   // Cropped left temple, the longer twists held clear of machinery.
   for(let j=0;j<94;j++){
    const u=j/94,side=sin(TAU*(u-.5)),rise=.61+.26*random()
    const twist=dye(hairBase,streak,.55*random()**2)
    tube(head,hair,twist,path(10,t=>{
     const [x,y,z]=scalp(u-.046*t,t*rise)
     return [x-11*t*t,y+6*t+2*sin(t*17),z+3*cos(t*16)]
    }),side<0?4.4:6.6,13,5)
   }
   for(let j=0;j<31;j++){
    const t=j/30
    ellipsoid(head,hair,dye(hairBase,streak,.6*random()),-63+113*t,84+38*sin(t*PI)+13*random(),38-12*t,17,18,20,.21,10,7)
   }
   tube(head,hair,streak,[[-51,82,63],[-60,63,74],[-67,34,61],[-61,22,63]],3.1,14,5)
   loop(head,steel,brass,t=>[78,1+11*sin(TAU*t),-1+9*cos(TAU*t)],2.22,19)
   ellipsoid(head,rubber,0x16292b,74,-6,5,8,13,10)
   for(let j=0;j<14;j++){
    const x=-35+random()*69,y=-14-random()*14
    ellipsoid(head,skin,shade,x,y,face(x,y)+.63,.64+random()*.42,.71,.46,0,5,3)
   }
  }else if(mender){
   // Grey hair drawn into a plait, tortoise readers and needle case.
   for(let j=0;j<44;j++){
    const u=j/44
    tube(head,hair,dye(hairBase,streak,random()*.727),[scalp(u,.01),scalp(u,.251),scalp(u+.041,.552),scalp(u+.074,.829),scalp(u+.088,.974)],4.211,12,5)
   }
   for(let j=0;j<17;j++){
    const v=j/16
    ellipsoid(head,hair,dye(hairBase,streak,.21+.46*random()),-59-v*29+9*(j%2),16-211*v,-73+v*168,20-v*6,16,18,j%2?.626:-.626,10,7)
   }
   for(const s of signs){
    loop(head,rubber,0x733725,t=>[s*(32+25*sin(TAU*t)),-13+16*cos(TAU*t),111-6*sin(TAU*t)],2.73,33)
    tube(head,steel,brass,[[s*56,-9,103],[s*72,-3,78],[s*75,5,5]],1.93)
    for(let j=0;j<3;j++){
     stroke(s,t=>[36+21*t,4+t*(4-j*4),.97],dye(shade,colour,.419),.64)
     stroke(s,t=>[17+27*t,-19-j*3-4*sin(t*PI),.81],dye(shade,colour,.65),.49)
    }
    stroke(s,t=>[17+17*t,-44-29*t,.91],dye(shade,colour,.41),.81)
   }
   tube(head,steel,brass,[[-9,-9,118],[0,-4,122],[9,-9,118]],1.77)
  }else if(attendant){
   // Tight ponytail, a brass clip and a blue thread behind her ear.
   for(let j=0;j<46;j++){
    const u=j/46
    tube(head,hair,dye(hairBase,streak,random()*.51),[scalp(u,.009),scalp(u,.279),
      scalp(u+.028,.629),[11*sin(u*TAU),99,-32],[21*sin(u*TAU),43,-97]],4.42,18,6)
   }
   for(let k=0;k<18;k++){
    const a=TAU*k/18,h=sin(a),w=cos(a)
    tube(head,hair,dye(hairBase,streak,random()*.619),[[17*h,44,-98+11*w],
     [24*h,29,-126+23*w],[68+27*h,-74,-81+21*w],[74+19*h,-149,47+17*w],
     [90+14*h,-207,69+w*11],[76+6*h,-248+21*w,104+8*w]],t=>6.6-3*t,24,5)
   }
   ellipsoid(head,steel,teal,0,46,-105,27,26,17)
   tube(head,steel,brass,[[-73,20,59],[-72,8,50],[-76,7,19]],3.14,8,6)
   for(const s of signs)ellipsoid(head,steel,brass,s*69,-27,11,4.1,4,3.5)
  }else{
   if(porter){
    // Close curls with a clipped temple and a precisely trimmed beard.
    for(let j=0;j<6;j++)for(let i=0;i<23;i++){
     const u=(i+.411*(j%2))/23
     const q=scalp(u,.024+j*.173),temple=abs(u-.5)>.158&&j<2
     ellipsoid(head,hair,dye(hairBase,streak,random()**2*.588),
      q[0]+random()*4-2,q[1]+(temple?5:2)+random()*6,q[2],temple?6:12+random()*4,temple?8:12+random()*3,temple?7:14,.18,9,6)
    }
    for(const s of signs){
     for(let j=0;j<14;j++){
      const w=2+j*1.56
      stroke(s,t=>[w+t*4,-48-.157*w-t*8,.97],dye(hairBase,streak,.39*random()),1.24,4)
     }
     for(let j=0;j<62;j++){
      const w=random()*53
      stroke(s,t=>[w*(1-t*.174),-87+.198*w-t*17,1.35],dye(hairBase,streak,.664*random()),1.47,6)
     }
    }
   }else{
    // Short coiled hair with a silver band at each temple. The glasses
    // have a separate nose bridge and hinged bronze arms.
    for(let j=0;j<8;j++)for(let i=0;i<36;i++){
     const u=(i+(j%2)*.418)/36
     const q=scalp(u,.045+j*.124)
     const ash=peak(Math.abs(u-.5),.265,.062)*peak(j,1,2.7)
     ellipsoid(head,hair,dye(hairBase,streak,.47*ash+.34*random()**4),
      q[0],q[1]+5,q[2],9,12,9,.14,7,5)
    }
    for(const s of signs){
     loop(head,steel,brass,t=>[s*(32+24.5*sin(TAU*t)),21*cos(TAU*t)-5,111-8*sin(TAU*t)],2.21,35)
     tube(head,steel,brass,[[s*53,3,105],[s*74,7,81],[s*77,2,12],[s*75,-6,-6]],1.77)
     loop(head,steel,0xffb959,t=>[s*(73+9*sin(TAU*t)),-41+15*cos(TAU*t),9],2.11,18)
     for(let i=0;i<3;i++){
      stroke(s,t=>[42+19*t,-4-i*3+t*(6-i*5),1],dye(shade,colour,.47),.521)
      stroke(s,t=>[21+16*t,-48-t*23-i*3,.8],dye(shade,colour,.51),.465)
     }
    }
    tube(head,steel,brass,[[-9,-2,117],[0,4,119],[9,-2,117]],2.32)
   }
  }
  const legs=[]
  const high=attendant?995:porter?1007:953
  for(const s of signs){
   const X=s*95
   if(!mechanic)form(root,cloth,attendant?0x292b46:porter?0x262635:0x142536,[[64,54,58,0,X],[172,67,66,0,X],[217,56,66,0,X],[337,72,79,-14,X],[425,74,77,20,X],[452,65,71,8,X],[485,73,76,14,X],[621,86,91,-1,X],[793,90,108,2,X],[high,91,104,3,X*.87]],.04,21)
   let foot=root
   if(mechanic){
    const thigh=group(root,name+' / hip '+s,X,872)
    const shin=group(thigh,name+' / knee '+s,0,-414)
    const ankle=group(shin,name+' / ankle '+s,0,-366)
    foot=group(ankle,name+' / boot '+s,-X,-92)
    legs.push({thigh,shin,ankle,s})
    form(thigh,cloth,0x162733,[[-458,52,54],[-414,72,74],[-304,81,89],[-130,91,101],[-22,91,111],[67,93,106]],.039,23)
    form(shin,cloth,0x192d38,[[-364,57,63],[-267,66,69],[-182,69,70],[-67,69,78],[0,72,74],[46,51,49]],.031,23)
    form(shin,cloth,edge,[[-242,69,74],[-232,70,74]],.009,22)
    ellipsoid(shin,rubber,0x273739,0,-21,62,52,63,21)
   }
   form(foot,rubber,black,[[0,72,129,29,X],[22,73,131,29,X],[31,70,129,29,X],[59,73,126,29,X],[73,70,119,25,X],[105,66,76,-1,X],[153,70,73,0,X],[attendant?188:166,79,82,1,X],[attendant?195:171,53,57,0,X]],.01,22)
   for(const h of [32,attendant?168:142])
    form(foot,rubber,attendant?brown:0x9a5126,[[h,74,h===32?132:82,h===32?29:0,X],[h+9,78,h===32?132:83,h===32?29:0,X]],.01)
  }
  form(chest,skin,colour,[[402,68,66,-18],[502,56,55,-6],[555,56,54,4],[597,64,63,8]])
  form(chest,coat,jacket,[[-173,1,1],[-169,191,141],[-148,198,143],[-12,190,138],[53,175,134],[149,151,126],[194,158,118],[235,155,127],[303,171,151,9],[330,171,153,9],[388,167,135],[428,178,107],[460,158,94],[489,82,79,-9],[490,55,54,-8]],.023,37)

  let pendant
  if(mechanic){
   form(chest,cloth,0x263137,[[397,127,132,4],[446,119,116],[495,90,86],[526,77,75]],.019)
   form(chest,coat,jacket,[[413,159,128],[457,112,115],[491,101,102],[508,97,98]],.026)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*68,464,95],[s*86,406,128],[s*76,359,158],[s*92,334,150]],9)
    tube(chest,cloth,cream,[[s*32,274,158],[s*87,273,149],[s*132,274,107]],3.4)
    ellipsoid(chest,steel,brass,s*69,254,163,6,6,4)
   }
   tube(chest,steel,silver,[[-14,-139,151],[-14,91,139],[-14,174,136],[-16,317,168],[-13,398,144],[-11,486,113]],3.3,27)
   pendant=group(chest,name+' / zipper',-11,398,148)
   loop(pendant,steel,brass,t=>[9*cos(TAU*t),-12+13*sin(TAU*t),3],2.77,18)
   for(let i=0;i<3;i++)tube(chest,cloth,edge,[[47,310+i*11,168],[86,316+i*11,154],[110,320+i*11,137]],3.15)
   tube(chest,steel,brass,[[-107,268,131],[-113,307,139],[-113,338,139]],4)
   for(const y of [49,68])form(chest,cloth,edge,[[y,181,144],[y+9,181,144]],.014)
  }else if(attendant){
   form(chest,cloth,0xf7e3be,[[-161,198,147],[-41,193,143],[47,183,143],[164,164,139],
    [255,174,154],[341,179,164,9],[388,170,139],[429,167,121],[481,83,89,-6]],.024,34)
   form(chest,cloth,teal,[[426,105,112,7],[477,92,97],[489,73,78]],.029)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*66,456,86],[s*57,384,151],[s*7,312,182],[s*6,102,139]],5.63)
    tube(chest,cloth,edge,[[s*59,44,138],[s*104,64,128],[s*141,83,92]],9.52)
   }
   pendant=group(chest,name+' / whistle',0,283,187)
   tube(pendant,steel,brass,[[0,0,0],[0,-49,3]],7)
   ellipsoid(pendant,steel,silver,1,-49,4,14,12,11)
   for(let i=0;i<3;i++)tube(chest,cloth,teal,[[58,293+i*12,157],[86,298+i*12,166],[113,292+i*12,142]],3.26)
  }else if(porter){
   form(chest,cloth,0x223349,[[396,131,138,10],[444,111,114,7],[493,88,91,2],[515,77,82,0]],.019)
   form(chest,steel,brass,[[497,85,91,3],[509,84,91,3]])
   for(const s of signs){
    tube(chest,cloth,edge,[[s*51,-143,154],[s*77,263,149],[s*69,406,128],[s*21,486,107]],5.71)
    for(let k=0;k<5;k++)ellipsoid(chest,steel,brass,s*57,-89+k*98,k<3?143:163,9,9,5)
    tube(chest,cloth,edge,[[s*91,469,68],[s*137,465,59],[s*167,442,30]],12)
   }
   pendant=group(chest,name+' / master keys',106,295,145)
   loop(pendant,steel,brass,t=>[31*sin(TAU*t),31*cos(TAU*t)-31,13],4.86,24)
   for(let i=0;i<4;i++){
    const x=i*12-18
    tube(pendant,steel,i%2?silver:brass,[[x,-49,11],[x+6,-91,23],[x+14,-128+i*5,21]],3.55,11)
    ellipsoid(pendant,steel,brass,x+18,-121+i*5,21,8,7,3)
   }
  }else if(mender){
   form(chest,cloth,0x82b49c,[[384,116,131,17],[433,127,137,8],[458,109,113,6],[501,86,89,2],[515,61,75,-3]],.063)
   tube(chest,cloth,0x82b49c,[[-87,481,84],[-59,389,158],[10,322,174],[19,197,155]],22,19,9)
   for(const s of signs){
    tube(chest,cloth,edge,[[s*69,467,93],[s*91,399,136],[s*43,202,139],[s*16,-131,146]],12)
    tube(chest,cloth,cream,[[s*57,455,117],[s*79,394,155],[s*36,205,153],[s*11,-129,151]],3.91)
   }
   pendant=group(chest,name+' / thimble',74,276,158)
   form(pendant,steel,brass,[[-36,18,18],[-27,15,15],[0,12,12],[4,7,7],[5,1,1]])
   for(let j=0;j<5;j++)ellipsoid(chest,cloth,cream,0,-116+71*j,147,7,7,4)
  }else{
   // Oilcloth bib with folded pockets, a pencil and blue ink scars.
   form(chest,cloth,edge,[[-226,206,165],[-121,198,149],[0,193,147],[81,172,148],[138,162,139]],.026)
   grid(chest,cloth,23,28,(u,v)=>{
    const x=(u-.5)*(277-47*v),z=146+38*peak(v,.716,.254)-27*(u-.5)**2
    const dyeMark=peak(u,.21,.084)*peak(v,.643,.141)
    return [x,94+281*v,z+3.23*cos(11*u+3*v),dye(edge,navy,dyeMark*.936),.936+.131*random()]
   })
   for(const s of signs){
    tube(chest,cloth,cream,[[s*101,352,163],[s*124,453,84],[s*91,464,-61]],9.61)
    ellipsoid(chest,steel,brass,99*s,353,172,8,8,6)
    tube(chest,cloth,edge,[[s*9,123,151],[s*47,248,185],[s*91,253,179]],4.21)
   }
   tube(chest,cloth,orange,[[47,233,184],[57,326,193]],5.6)
   tube(chest,cloth,cream,[[57,326,193],[58,337,192]],t=>5.6*(1-t)+.22)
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
   if(compositor||mender){
    tube(arm,cloth,edge,[[s*39,31,8],[s*78,-31,2],[s*86,-112,18],[s*92,-227,22]],4.27)
    form(arm,cloth,0xe5c379,[[-183,74,71,1,s*23],[-169,72,71,2,s*24]])
   }
   if(compositor)form(elbow,cloth,silver,[[-191,64,63],[-173,66,65]])
   ellipsoid(wrist,skin,colour,0,-45,0,23,56,41)
   for(let j=0;j<4;j++){
    const z=25-j*17,h=[141,149,140,127][j]
    tube(wrist,skin,dye(colour,tint,.087),[[0,-63,z],[0,-96,z],[-s*14,-h+8,z],[-s*27,-h,z]],t=>8.6-1.7*t,9)
    ellipsoid(wrist,skin,flush,-s*26,-h,z,8,7,7,0,7,5)
   }
   tube(wrist,skin,colour,[[0,-33,25],[-s*18,-59,41],[-s*30,-88,34]],11)
  }


  const phase=mechanic?4.019:mender?2.391:attendant?1.484:porter?3.178:.613
  function pose(t,p){
   const upstairs=p.nell===2||p.nell===4
   const alongside=p.nell===1||p.nell===3
   if(mechanic){
    root.visible=!!p.nell
    if(!root.visible)return
    const walk=p.escort
    const mark=walk?p.travelRoot:marks[upstairs?7:3]
    if(root.parent!==mark){
     mark.add(root)
     root.traverse(o=>{if(o.isMesh)o.userData.site=walk?-1:mark.userData.site})
    }
    root.position.set(upstairs?-1.332:-.861,0,upstairs?-.017:-.134)
    root.rotation.y=upstairs?.131:.292
    if(walk){
     root.position.set(walk.x,walk.y,walk.z)
     root.rotation.y=walk.yaw
    }
   }
   const walking=mechanic&&p.escort
   const listening=p.site===(mechanic&&!upstairs?3:site)
   const breath=sin(t*1.52+phase),sway=sin(t*1.11+phase)
   const holding=p.side===1&&mender||p.side===2&&attendant
   const withdrawn=mechanic&&(p.nell===4&&!p.stayed||p.nell===3&&!p.reading)
   const gesture=withdrawn?.116+.073*sin(t*1.3):listening?.64+.36*sin(t*1.872+phase):holding?.364:.07
   const nod=sin(t*3.52+phase)*gesture
   const settled=p.decision>0
   const blink=peak((t+phase)%4.19,1.8,.078)+.83*peak((t*.81+phase)%8.6,4.6,.094)
   gaze.scale.y=max(.04,1-blink)
   const glance=sin(.892*t+phase)
   for(const iris of irises){
    iris.position.x=(listening?.519:1.146)*Math.tanh(6.91*glance)
    iris.position.y=listening?.149*nod:-.359
   }
   brows.position.y=14+.89*nod+(listening?.76:0)
   lips.scale.y=1+(listening?.14*max(0,sin(t*11.7)*cos(t*4.5)):0)
   lips.position.y=-62+.25*breath+.42*nod
   chest.position.y=high+2.61*breath
   chest.rotation.set((porter?.061:compositor?.104:.043)+.012*breath-.031*gesture,(attendant?.091:-.093)+.06*sway,(mender?.048:porter?-.021:.008)*sway)
   head.rotation.z=.044*breath+(settled?.034:-.017)
   head.rotation.x=.01+.049*nod+.039*breath+(listening?.01:.315)
   head.rotation.y=.061*sway-(listening?(porter?.055:attendant?-.103:.087):compositor?-.241:.428)
   if(mechanic){
    const exchange=.5+.5*Math.tanh(3*sin(.903*t+phase))
    head.rotation.y=listening?(upstairs?(withdrawn?.29:.035):.015+.695*exchange):.254+.06*sway
    head.rotation.x+=withdrawn?.28:upstairs?.013:.054
    chest.rotation.x+=withdrawn?.093:-.019
    chest.rotation.y+=upstairs?.083:.24
    head.rotation.z+=p.reading?-.073:.037
   }else if(attendant&&alongside&&listening){
    head.rotation.y=-.313+.337*Math.tanh(2.81*sin(.903*t+4.019))
   }
   const stride=walking?Math.min(1,walking.pace/2.1):0
   const gait=walking?TAU*walking.d/1.89:0
   if(mechanic){
    for(const {thigh,shin,ankle,s} of legs){
     const phaseLeg=gait+(s<0?PI:0)
     const bend=stride*(.145+.76*max(0,sin(phaseLeg))**2)
     thigh.rotation.x=-stride*.51*cos(phaseLeg)-bend*.49
     shin.rotation.x=bend
     ankle.rotation.x=-thigh.rotation.x-bend+stride*.17*sin(phaseLeg)
    }
    if(walking){
     head.rotation.set(.053+.031*breath,.046*sway,.027*nod)
     chest.rotation.set(.056+stride*.118,.083*stride*cos(gait),.045*stride*sin(gait))
     root.position.y-=.077*stride*cos(gait)**2
    }
   }
   if(pendant)pendant.rotation.z=.097*sway+.113*gesture
   for(const {arm,elbow,wrist,s} of arms){
    const point=s<0
    const show=gesture*(point?(compositor?.748:attendant?.53:porter?.31:.6):holding?.52:.24)
    arm.rotation.set(-.26-.174*show,.042*sway,s*(.072+.012*breath))
    elbow.rotation.set((withdrawn?-.627:-1.216)-.64*show+.028*breath,0,-s*(.356+.13*show))
    wrist.rotation.set(.256+.15*nod,s*(.206+.285*show),s*.21*show)
    if(walking){
     arm.rotation.x=.13+s*.53*stride*cos(gait)
     elbow.rotation.x=-.39-.25*stride
     wrist.rotation.x=.088
    }
   }
  }
  return {root,pose}
 }
 const actors=[0,1,3,4].map(i=>character(i,marks[i],-.063,-.214))
 actors.push(character(7,marks[7],-1.332,-.017))
 for(const map of batches.values())for(const row of map.values())build(row)
 batches.clear()
 rgbCache.clear()
 return {
  update(t,p){for(const a of actors)a.pose(t,p)},
  dispose(){
   for(const a of actors)a.root.removeFromParent()
   for(const obj of owned)obj.dispose()
   owned.clear()
  }
 }
}
