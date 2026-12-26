import * as T from 'three'

// Two narrow premises between the Merrow, the Crown and the parapet.
// Each frontage has an open threshold on the original Bridge Street grid.
const F=1539.51,C=1567.48,Y=12.27,PI=Math.PI,H=PI/2
const stop=(x,z)=>({x,z,yaw:0})
export const sylvie58={x:1538.94,y:Y,z:-44.94,yaw:0}
export const points58={florist:stop(1538.94,-43.04),cold:stop(1539.86,-49.44),cloak:stop(C,-45.70)}
export const links58=[
 ...[[0,-37.3],[0,-39.52],[0,-41.25],[-.59,-42.82],[1.19,-42.89],
  [1.08,-45.95],[1.08,-47.29],[.66,-47.68],[.35,-49.44],[0,-50.69]].map(([x,z])=>stop(F+x,z)),
 ...[[0,-37.3],[0,-39.63],[0,-42.3],[0,-45.65],[-.79,-46.33],
  [-.79,-48.41],[0,-48.47],[0,-50.36]].map(([x,z])=>stop(C+x,z))
]
export const floralViews58={
 florist:[1539.58,13.82,-42.69,1538.72,13.51,-44.84,42],
 ledger:[1539.21,13.83,-43.36,1538.94,13.19,-44.03,41],
 cold:[1540.05,14.02,-49.32,1539.36,13.79,-51.31,39],
 cloak:[1567.26,13.78,-45.53,1567.73,13.49,-47.15,46]
}
// Coordinates include shoulder clearance. The delivery aisle goes round
// the east end of the bench, then through the cold room's sliding door.
export function floor58(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||z> -35.97||z< -51.57)return null
 const florist=Math.abs(x-F)<=2.47
 x-=florist?F:C
 const d=Math.abs(x)
 if(d>(florist?2.47:1.48))return null
 if(z>=-38.72)return florist||x<=1.08?Y:null
 if(florist){
  if(d>2.01)return null
  if(z>=-40.85&&d>.65)return null
  if(z>=-43.38&&z< -40.85&&(x< -1.24||x>1.35))return null
  if(z>=-46.03&&z<=-43.38&&x<.88)return null
  if(z>=-47.12&&z<=-46.03&&(x<.85||x>1.7))return null
  if(z< -47.12&&(d>1.2||z< -50.87))return null
 }else{
  if(d>.95||z< -50.91)return null
  if(z>=-39.92&&d>.51)return null
  if(z< -39.92&&z>=-45.845&&d>.46)return null
  if(z< -46.78&&z> -48.2&&x>-.51)return null
  if(z<=-48.58&&d>.47)return null
 }
 return Y
}

// Indexed, two-sided blades, flower trumpets and folded textiles.
// A single master geometry is shared by all instances of each design.
function sculpt(rows,columns,point,closed=false){
 const positions=[],colors=[],indices=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<(closed?columns:columns+1);i++){
  const [x,y,z,c,shade=1]=point(i/columns,j/rows)
  const color=new T.Color(c).multiplyScalar(shade)
  positions.push(x,y,z);colors.push(color.r,color.g,color.b)
  if(!j||(!closed&&i===columns))continue
  const b=closed?columns:columns+1,a=j*b+i,k=j*b+(i+1)%b
  indices.push(a-b,k-b,a,a,k-b,k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
export function makeFlorist58(){
 const root=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 root.name='Bridge Street / Night Florist and Cloakroom'
 let seed=17459
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const ink=0x0b1921,lead=0x233343,evergreen=0x12342f,moss=0x35583f,fern=0x61924c,glassGreen=0x457d6e,
  turquoise=0x55dab2,ice=0x97edf3,linen=0xf5e6bb,pearl=0xfff5dd,amber=0xffaa48,brass=0xbd8541,
  gold=0xebba69,copper=0x945034,iron=0x6c8285,steel=0xb1c6bf,crimson=0xbe1f39,cord=0x77162b,
  plum=0x491c31,maroon=0x692532,cedar=0x733e2d,oak=0xa36843,kraft=0xc39861
 const cube=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,9))
 const taper=own(new T.CylinderGeometry(.5,.33,1,9)),hoop=own(new T.TorusGeometry(.467,.033,5,16))
 const globe=own(new T.SphereGeometry(.5,8,5))
 const solid=own(new T.MeshStandardMaterial({roughness:.76,metalness:.04}))
 const metal=own(new T.MeshStandardMaterial({roughness:.34,metalness:.61}))
 const glow=own(new T.MeshBasicMaterial())
 const windowMat=own(new T.MeshStandardMaterial({roughness:.27,transparent:true,opacity:.14,depthWrite:false}))
 const petals=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72}))
 const cloth=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94}))
 const batches=new Map(),signs=[],m=new T.Object3D()
 const yAxis=new T.Vector3(0,1,0),dir=new T.Vector3()
 function group(name,x=0,y=0,z=0,parent=root){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 const shop=group('Night Florist',F,Y),coatroom=group('Crown cloakroom',C,Y)
 let parent=shop
 function put(geo,mat,c,x,y,z,w,h,d,ax=0,ay=0,az=0){
  const key=[parent.id,geo.id,mat.id].join('/')
  if(!batches.has(key))batches.set(key,{geo,mat,parent,data:[]})
  m.position.set(x,y,z);m.scale.set(w,h,d)
  if(ax?.isQuaternion)m.quaternion.copy(ax)
  else m.rotation.set(ax,ay,az,'YXZ')
  m.updateMatrix()
  batches.get(key).data.push([m.matrix.clone(),new T.Color(c).multiplyScalar(mat===glow?2.1:1)])
 }
 const box=(...args)=>put(cube,solid,...args),trim=(...args)=>put(cube,metal,...args)
 const lit=(...args)=>put(cube,glow,...args),bar=(c,x,y,z,w,b,...a)=>put(round,metal,c,x,y,z,w,b,w,...a)
 const bead=(c,x,y,z,w,b=w,d=w)=>put(globe,glow,c,x,y,z,w,b,d)
 const ring=(c,x,y,z,w,a=0,r=0)=>put(hoop,metal,c,x,y,z,w,w,w,a,r)
 function rod(c,x,y,z,u,v,w,d,mat=metal){
  dir.set(u-x,v-y,w-z)
  const n=dir.length()
  if(n<.00001)return
  put(round,mat,c,(x+u)/2,(y+v)/2,(z+w)/2,d,n,d,m.quaternion.setFromUnitVectors(yAxis,dir.normalize()))
 }
 const sign=(x,y,z,w,h,title,subtitle='',yaw=0,tone='green',pitch=0)=>signs.push({parent,x,y,z,w,h,title,subtitle,yaw,tone,pitch})
 function light(c,x,y,z,power,range){
  const lamp=new T.PointLight(c,power,range,1.69)
  lamp.position.set(x,y,z);parent.add(lamp);return lamp
 }
 function pendant(x,z,s=1){
  bar(brass,x,3.07,z,.027,.76)
  bar(brass,x,2.74,z,.12*s,.14)
  put(taper,metal,brass,x,2.63,z,.46*s,.16,.46*s,PI)
  bead(0xffd28a,x,2.43,z,.318*s,.408,.318*s)
  for(const y of [2.245,2.53])bar(brass,x,y,z,.36*s,.036)
  for(let i=0;i<6;i++)bar(brass,x+.176*s*Math.sin(i*PI/3),2.396,z+.176*s*Math.cos(i*PI/3),.014,.27)
 }
 const leaf=own(sculpt(4,2,(u,v)=>{
  const r=(u-.5)*(.045+.955*Math.sin(PI*v)**.73)
  return [r,v,.196*v*v+.066*(1-Math.abs(2*u-1)),0xffffff,.48+.34*v+(u===.5?.31:0)]
 }))
 const narcissus=own(sculpt(3,30,(u,v)=>{
  const a=u*PI*2,f=.5+.5*Math.cos(6*a)
  const r=.08+v*(.18+.25*f)
  return [Math.cos(a)*r,Math.sin(a)*r,.069*v+.073*f*v*v,0xfff8dc,.61+.44*v]
 },true))
 const trumpet=own(sculpt(3,12,(u,v)=>{
  const a=u*PI*2,r=.093+.046*v*v
  return [Math.cos(a)*r,Math.sin(a)*r,.016+v*(.213+.026*Math.cos(a*6)),v>.72?0xffcf51:0xdf7919,.61+.58*v]
 },true))
 const frill=own(sculpt(5,21,(u,v)=>{
  const a=2*PI*u,r=.064+v*(.405+.038*Math.sin(7*a+12*v))
  return [Math.cos(a)*r,Math.sin(a)*r,.262*(1-v*v)+.092*Math.sin(v*16+Math.cos(a*7)*2),0xffffff,.65+.52*Math.sin(4*v+u*28)**2]
 },true))
 function bloom(red,x,y,z,d,ax,ay,az){
  if(red){
   put(frill,petals,random()>.47?0xe3304b:0xc80e32,x,y,z,d,d,d,ax,ay,az)
   put(frill,petals,0xff7180,x,y+.021,z+.011,d*.52,d*.52,d*1.16,ax,ay,az+2.4)
  }else{
   put(narcissus,petals,pearl,x,y,z,d,d,d,ax,ay,az)
   put(trumpet,petals,0xffffff,x,y,z,d,d,d,ax,ay,az)
  }
 }
 function bucket(x,y,z,s,red,n=7){
  const metalColor=red?copper:iron
  put(taper,metal,metalColor,x,y+.172*s,z,.277*s,.344*s,.277*s)
  for(const [h,d] of [[.037,.196],[.292,.269],[.338,.296]])bar(h>.3?brass:steel,x,y+h*s,z,d*s,.018*s)
  bar(ink,x,y+.349*s,z,.245*s,.007)
  for(let i=0;i<n;i++){
   const a=i*2.4+random()*.4,r=(.05+.155*Math.sqrt(i/n))*s
   const u=Math.sin(a),v=Math.cos(a),xx=x+u*r,zz=z+v*r,yy=y+s*(.685+.221*random()-.061*i/n)
   rod(evergreen,x+.046*u*s,y+.336*s,z+.046*v*s,xx,yy,zz,.007*s,solid)
   put(leaf,petals,i%3?moss:fern,x+.075*s*u,y+.344*s,z+.075*s*v,.082*s,.323*s,.26*s,.14+random()*.57,a,-.23)
   bloom(red,xx,yy,zz,(.128+.044*random())*s,-.57-random()*.68,a,.58*i)
  }
 }
 // Shared bones of the old lock-up shops. A projecting sign catches
 // the eye from either end of the street. The door is parked open.
 function shell(place,width,entry,title,sub,body,hue,accent){
  parent=place
  const radius=width/2,half=entry/2,tone=place===shop?'green':'wine'
  box(ink,0,-6.27,-45.58,width,11.98,12.96)
  box(body,0,-.145,-45.56,width,.286,12.9)
  box(body,0,1.82,-51.97,width,3.64,.11)
  box(ink,0,3.62,-45.55,width,.3,12.94)
  box(lead,0,4.48,-45.78,width,1.55,12.4)
  for(let i=0;i<3;i++)box(i%2?body:ink,0,5.19+.15*i,-45.6,width,.127,13.1)
  for(let k=-1;k<=1;k+=2){
   box(body,k*(radius-.063),1.81,-45.59,.126,3.62,12.89)
   box(ink,k*(radius-.145),.134,-45.57,.088,.268,12.76)
   trim(brass,k*(radius-.166),.277,-45.57,.035,.032,12.76)
   const pane=radius-half
   const a=k*(radius+half)/2
   box(body,a,.48,-39.204,pane,.96,.205)
   trim(gold,a,.189,-39.088,pane,.034,.044)
   put(cube,windowMat,ice,a,1.765,-39.18,pane,1.71,.039)
   for(const y of [.939,2.53])trim(brass,a,y,-39.13,pane,.064,.115)
   for(const pos of [half,radius-.087]){
    box(ink,k*pos,1.35,-39.184,.164,2.7,.246)
    trim(brass,k*pos,1.36,-39.034,.095,2.61,.071)
    lit(hue,k*pos,1.694,-38.995,.022,1.583,.026)
    for(const y of [.334,2.449])trim(gold,k*pos,y,-39.018,.144,.081,.09)
   }
   const ribs=place===shop?5:2
   for(let j=0;j<ribs;j++){
    const xx=a+k*pane*((j+.5)/ribs-.5)
    trim(copper,xx,.53,-39.095,.027,.61,.034)
    trim(gold,xx,2.43,-39.135,.015,.24,.045)
   }
  }
  for(let j=0;j<23;j++){
   const z=-39.14-.571*j
   box(ink,0,.001,z,width-.18,.002,.019)
   if(j%2===0)box(iron,0,3.417,z,width-.16,.097,.069)
  }
  for(let j=-3;j<=3;j++)box(ink,j*width/7,.001,-45.61,.009,.002,12.92)
  for(const z of [-39.16,-39.24,-39.32])trim(brass,0,.007,z,entry,.01,.023)
  // Transom, old opaque shutters above and copper ribs on the glass hood.
  box(ink,0,3.899,-39.284,width,2.681,.328)
  box(body,0,2.986,-39.078,width-.146,.867,.173)
  sign(0,2.979,-38.981,width-.27,.74,title,sub,0,tone)
  for(let j=0;j<4;j++){
   trim(j===2?copper:brass,0,3.581+j*.154,-39.078,width-.074,.067,.135)
   box(body,0,4.349+j*.192,-39.11,width-.13,.139,.242)
  }
  put(cube,windowMat,ice,0,3.502,-38.535,width-.081,.08,1.466,.155)
  for(let j=-3;j<=3;j++)trim(brass,j*(width-.146)/6,3.498,-38.535,.049,.069,1.5,.155)
  box(body,0,3.386,-37.803,width-.023,.215,.165)
  lit(hue,0,3.305,-37.718,width-.086,.038,.036)
  for(let j=0;j<17;j++)bead(accent,(j-8)*(width-.24)/16,3.364,-37.713,.036)
  const bx=-radius+.304
  for(const y of [3.81,5.2])trim(copper,bx,y,-38.236,.116,.108,1.99)
  box(ink,bx,4.534,-37.524,.174,1.958,.82)
  for(const k of [-1,1]){
   lit(hue,bx,4.538,-37.522+k*.41,.188,1.952,.027)
   for(const [i,ch] of [...(place===shop?'BLOOM':'COATS')].entries()){
    sign(bx+k*.092,5.229-i*.344,-37.53,.734,.339,ch,'',k*H,tone)
   }
  }
 }
 shell(shop,4.94,2.14,'NIGHT FLORIST','CUT FLOWERS   /   BRIDGE STREET',evergreen,turquoise,amber)
 // The shop windows are tiered, with the lower bucket at the glass.
 for(const k of [-1,1]){
  for(let i=0;i<2;i++){
   const y=.93-i*.313
   box(cedar,k*1.715,y*.5,-39.62-i*.48,1.207,y,.462)
   trim(brass,k*1.715,y,-39.62-i*.48,1.222,.037,.466)
   for(let j=0;j<3;j++)bucket(k*(1.315+j*.397),y+.024,-39.62-i*.48,.78+.07*((i+j)%3),!!((j+i+(k>0?1:0))%2),5)
  }
  for(let i=0;i<3;i++){
   const z=-40.89-i*.821
   const x=k*2.015
   box(cedar,x,.331,z,.618,.661,.776)
   trim(brass,x,.679,z,.647,.064,.821)
   for(let j=0;j<4;j++)box(oak,x-.31*k,.13+j*.135,z,.018,.098,.74)
   bucket(x,.71,z,1.18,!!(i%2),8)
   sign(x-k*.327,.427,z,.552,.17,i===1?'CARNATIONS':'NARCISSUS','',-k*H,'paper')
  }
  for(const y of [1.69,2.32]){
   box(oak,k*2.172,y,-41.64,.337,.044,2.52)
   trim(brass,k*1.997,y,-41.64,.026,.06,2.52)
   for(let i=0;i<7;i++){
    const z=-40.623-i*.338,d=.168+.02*(i%3)
    put(taper,solid,[copper,steel,glassGreen][i%3],k*2.158,y+.118,z,d,.202,d)
    for(let n=0;n<6;n++)put(leaf,petals,n%2?fern:moss,k*2.158,y+.211,z,.053,.157+.116*random(),.218,.29+random(),n*2.4,0)
   }
  }
 }
 for(const z of [-40.21,-42.38,-45.25])pendant(.04,z)
 const shopKey=light(0xffc383,-.47,2.22,-43.56,6.2,5.4)
 const windowGlow=light(0x8effdc,-.1,2.47,-39.61,3.17,4.6)
 // Walnut wrapping counter, three drawers, cloth ribbon rolls and twine.
 const counterX=-.82
 box(cedar,counterX,.42,-44.157,2.508,.846,.749)
 box(oak,counterX,.879,-44.15,2.62,.082,.84)
 trim(brass,counterX,.842,-43.719,2.622,.028,.032)
 for(let i=0;i<4;i++){
  const x=-1.763+i*.629
  for(let j=0;j<3;j++){
   const y=.187+j*.238
   box(i%2?oak:cedar,x,y,-43.765,.599,.214,.043)
   trim(ink,x,y,-43.734,.24,.094,.027)
   trim(gold,x,y,-43.706,.137,.033,.044)
  }
 }
 for(let i=0;i<6;i++){
  const x=-2+i*.111
  bar([gold,cord,moss,steel,copper,crimson][i],x,1.022,-44.443,.104,.164)
  for(const y of [.949,1.102])bar(kraft,x,y,-44.443,.112,.011)
  bar(ink,x,1.108,-44.443,.039,.008)
 }
 // Hinged ledger, loose carbon sheet and a tethered graphite pencil.
 box(ink,-.56,.929,-43.981,.73,.018,.395)
 for(const k of [-1,1]){
  const x=-.56+k*.175
  box(kraft,x,.944,-43.981,.339,.016,.372)
  box(linen,x,.955,-43.981,.338,.008,.369)
  for(let j=0;j<6;j++)box(iron,x,.961,-44.056+.034*j,.293,.002,.0017)
 }
 for(let j=0;j<9;j++)ring(brass,-.56,.955,-44.131+j*.036,.026)
 sign(-.736,.963,-44.111,.319,.083,'MORNING DELIVERY','',0,'paper',-H)
 sign(-.385,.963,-44.036,.313,.176,'RETURN TO','B. MERCER',0,'carbon',-H)
 sign(-.734,.964,-43.999,.212,.131,'14','',0,'carbon',-H)
 rod(gold,-.192,.933,-44.13,-.127,.933,-43.911,.014)
 rod(ink,-.127,.933,-43.911,-.12,.933,-43.891,.012)
 // Spring-loaded snips. Both handles lie flat against the wood.
 for(const k of [-1,1]){
  ring(ink,.211+k*.033,.935,-43.925,.061,H)
  rod(steel,.211+k*.031,.935,-43.941,.206-k*.053,.935,-44.129,.013)
 }
 bar(brass,.21,.942,-44.01,.021,.019)
 // Bundles of brown paper in a galvanized holder beside the counter.
 bar(iron,-1.965,1.104,-44.051,.249,.366)
 for(let j=0;j<5;j++){
  const x=-1.967+.069*Math.sin(j*2.4),z=-44.051+.069*Math.cos(j*2.4)
  const h=.49+j*.041
  bar(j%2?kraft:linen,x,1.047+h*.5,z,.069,h)
  bar(cedar,x,1.048+h,z,.055,.003)
 }
 const paper=group('Open kraft wrapper',-1.298,.924,-43.892,shop)
 parent=paper
 // Unsealed fluted paper. A missing order leaves a real hollow sleeve.
 const wrap=own(sculpt(5,24,(u,v)=>{
  const a=2*PI*u,r=.049+.134*v+.009*Math.cos(5*a)
  return [r*Math.sin(a),v*(.378+.115*Math.cos(a*2)-.059*Math.cos(a)),r*Math.cos(a),
   0xe2b77c,.8+.13*Math.sin(9*a)]
 },true))
 put(wrap,petals,0xffffff,0,0,0,1,1,1)
 for(let i=0;i<3;i++)ring(i===1?linen:cord,0,.113+.012*i,0,.194+i*.009,H)
 for(const k of [-1,1])rod(cord,0,.131,.083,.105*k,.057,.123,.011,solid)
 const bouquets=[false,true].map(red=>{
  const g=group(red?'Red carnations':'White narcissus',0,0,0,paper)
  parent=g
  for(let j=0;j<12;j++){
   const a=j*2.4,r=.057*Math.sqrt(j),x=r*Math.sin(a),z=r*Math.cos(a)
   const h=.628+.06*random()-.0105*j
   rod(moss,0,.055,0,x,h,z,.009,solid)
   put(leaf,petals,j%2?moss:fern,x*.57,.299,z*.57,.08,.295,.281,.365,a,-.22)
   bloom(red,x,h,z,.156,-.7+random()*.41,a,a*.41)
  }
  return g
 })
 // Refrigerated back room. Sliding leaf is pocketed clear of the aisle.
 parent=shop
 for(const [a,b] of [[-2.378,.451],[2.08,2.37]]){
  box(evergreen,(a+b)/2,1.708,-46.633,b-a,3.412,.185)
  for(let j=0;j<9;j++)trim(glassGreen,(a+b)*.5,.243+.364*j,-46.529,b-a,.019,.027)
 }
 box(ink,1.27,2.979,-46.641,1.672,.97,.216)
 for(const x of [.482,2.052])trim(steel,x,1.239,-46.641,.117,2.478,.32)
 trim(iron,.56,2.49,-46.401,3.419,.095,.194)
 lit(ice,1.27,2.42,-46.408,1.578,.046,.093)
 sign(1.26,2.87,-46.486,1.53,.369,'COLD ROOM','',0,'ice')
 // The blackboard behind the workbench doubles as an order rail.
 box(ink,-1.024,1.723,-46.392,2.666,2.164,.132)
 for(const y of [.64,2.82])trim(copper,-1.023,y,-46.31,2.682,.083,.067)
 for(const x of [-2.319,.271])trim(brass,x,1.73,-46.292,.068,2.119,.074)
 sign(-1.019,2.454,-46.317,2.311,.511,'NIGHT FLORIST','NASH   /   BRIDGE STREET')
 for(let i=0;i<6;i++){
  const x=-2.055+i*.395
  box(i===2?linen:kraft,x,1.861,-46.304,.293,.474,.015,0,0,.08*Math.sin(i*4))
  for(let j=0;j<5;j++)box(ink,x,1.964-j*.054,-46.292,.143+.051*Math.cos(i+j),.011,.003)
  trim(brass,x,2.121,-46.258,.072,.138,.073)
  for(let j=0;j<4;j++)box([evergreen,maroon,linen,oak][(i+j)%4],x,1.104+j*.103,-46.213,.37,.085,.224)
 }
 box(oak,-1.031,.99,-46.18,2.677,.101,.41)
 bar(brass,.126,1.467,-46.191,.049,.499)
 bar(brass,.126,1.621,-46.111,.073,.224,H)
 // Insulated cabinets with cut stems in shallow trays and a delivery box.
 const cold=group('Cold room',0,0,0,shop)
 parent=cold
 for(let i=0;i<13;i++){
  box(iron,0,.008,-46.867-i*.398,4.566,.01,.03)
  box(steel,0,.015,-46.867-i*.398,4.566,.006,.008)
 }
 for(const k of [-1,1]){
  box(steel,k*2.266,1.634,-49.371,.086,3.243,5.098)
  for(let j=0;j<9;j++)trim(iron,k*2.194,1.62,-47.071-j*.567,.052,3.18,.02)
  const x=k*1.93
  for(const y of [.272,.975,1.698,2.464]){
   box(lead,x,y,-49.461,.618,.063,3.74)
   trim(steel,x-k*.304,y+.044,-49.461,.038,.09,3.746)
  }
  for(const z of [-47.62,-49.46,-51.29]){
   trim(iron,x-k*.28,1.37,z,.061,2.737,.073)
   lit(ice,x-k*.316,1.635,z,.017,1.69,.059)
  }
  for(let i=0;i<5;i++){
   const z=-48.02-i*.69
   bucket(x,1.022,z,.69,i%2===0,4)
   box(i%2?glassGreen:lead,x,.5,z,.49,.369,.589)
   trim(iron,x,.681,z,.511,.052,.621)
   for(let n=0;n<3;n++)bar(n%2?kraft:linen,x,1.994,z+n*.157-.157,.15,.504)
  }
  for(let j=0;j<3;j++)bar(j===1?copper:steel,k*(.873+.16*j),3.156,-49.265,.084,5.07,H)
 }
 box(steel,0,1.689,-51.849,4.43,3.33,.084)
 for(let i=-6;i<=6;i++)trim(iron,.334*i,1.696,-51.79,.027,3.34,.036)
 box(lead,0,2.457,-51.573,2.78,1.05,.448)
 trim(steel,0,2.995,-51.556,2.826,.086,.562)
 const fans=[]
 for(const k of [-1,1]){
  const x=k*.844
  bar(ink,x,2.482,-51.334,.841,.073,H)
  ring(steel,x,2.482,-51.282,.827)
  const fan=group('Evaporator impeller',x,2.482,-51.269,cold)
  fans.push(fan)
  parent=fan
  for(let i=0;i<6;i++){
   const a=i*PI/3
   box(iron,.196*Math.cos(a),.196*Math.sin(a),0,.338,.134,.026,.19,0,a+.32)
  }
  parent=cold
  for(let i=0;i<4;i++)ring(lead,x,2.482,-51.209,.228+i*.165)
  for(let i=0;i<4;i++)trim(lead,x,2.482,-51.202,.802,.016,.016,0,0,i*PI/4)
  bar(brass,x,2.482,-51.179,.132,.07,H)
 }
 sign(0,2.431,-51.31,.682,.311,'4 °C','',0,'ice')
 lit(ice,0,1.922,-51.421,2.655,.043,.204)
 box(lead,0,.485,-51.559,3.314,.956,.591)
 trim(steel,0,.994,-51.559,3.377,.066,.617)
 for(const x of [-1.207,1.207])bucket(x,1.031,-51.528,.856,x>0,7)
 box(kraft,0,1.242,-51.53,1.052,.416,.535)
 box(oak,0,1.47,-51.529,1.077,.064,.55)
 for(const x of [-.412,.412])box(cord,x,1.268,-51.521,.033,.483,.576)
 sign(0,1.257,-51.255,.417,.242,'14','',0,'paper')
 // Ticked wrappers and carbon copies propped in the delivery box lid.
 // One of three different physical clues is visible in each weather state.
 const carbon=0x204779
 box(oak,0,1.672,-51.664,1.002,.436,.027,-.14)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.135,y=1.681+.026*Math.sin(i*3),z=-51.555+i*.024
  box(carbon,x-.031,y+.021,z-.019,.228,.322,.008,-.16,0,.072*i)
  box(i%2?linen:kraft,x,y,z,.234,.328,.008,-.16,0,.072*i)
 }
 // This sheet is hinged along the bottom. A stiff breeze lifts the leading edge.
 const slip=group('Loose carbon',.36,1.524,-51.38,cold)
 parent=slip
 box(carbon,0,.173,0,.278,.346,.007)
 box(0x5480ab,0,.344,0,.279,.012,.008)
 parent=cold
 box(0xf2d093,-.132,1.641,-51.259,.693,.414,.011,-.21)
 for(let i=0;i<11;i++){
  const x=-.394+.049*i
  for(let j=0;j<3;j++){
   const y=1.771-.061*j,z=-51.244-.213*(y-1.641)
   if(j===2&&i>8)break
   box(ink,x,y,z,.005,.037,.005,-.21,0,-.27)
  }
 }
 const feather=group('Blue ink bleed',0,0,0,cold)
 parent=feather
 // Diffusion follows the paper grain. Narrow streaks collect under the strokes.
 const stain=own(sculpt(25,60,(u,v)=>{
  const x=(u-.5)*.689,y=(v-.5)*.41,a=(x+.262)/.049
  const spread=Math.sin(39*x+17*y)*.013+Math.sin(9*a+y*7)*.007
  const grain=.7+.3*Math.sin(720*x-10*y)
  const wet=Math.exp(-((y-.016+spread)**2)/.0047)
  const drag=Math.exp(-((y+.023+.014*Math.sin(9*a))**2)/.006)
  const tick=Math.cos(PI*(a-.15*y))**10
  const edge=Math.min(1,(.5-Math.abs(u))*13,(.5-Math.abs(v))*12)
  const color=new T.Color(0xf2d093).lerp(new T.Color(0x17416e),
   Math.min(.93,(wet*.47+drag*tick*.47)*grain*edge))
  return [x,y,0,color]
 }))
 put(stain,petals,0xffffff,-.132,1.641,-51.25,1,1,1,-.21)
 const frost=group('Split ice',0,0,0,cold)
 parent=frost
 for(let i=0;i<13;i++){
  const y=1.533+.026*i,z=-51.243-.215*(y-1.641)
  box(i%3?ice:pearl,-.444+.024*Math.sin(i*2),y,z,.08,.056,.016,-.21,0,.69*i)
 }
 parent=cold
 const coldLamp=light(0x9ee8ff,0,2.352,-49.91,7.4,5.51)
 // Polished brass rail and raincoats, cut in different lengths. The
 // camera sees the actual pleated hems, turned collars and hanging arms.
 shell(coatroom,2.96,1.867,'CLOAKROOM','THE CROWN   /   24 HOURS',plum,amber,ice)
 const coat=own(sculpt(9,16,(u,v)=>{
  const a=2*PI*u,rx=[.249,.241,.209,.192,.184,.177,.219,.232,.164,.094][Math.round(v*9)]
  const tuck=.013*Math.cos(6*a-1.63*v)*(1.4-v)
  return [Math.sin(a)*(rx+tuck),v*(1.013+.023*Math.sin(4*a)),Math.cos(a)*(.148-.055*v+tuck),
   0xffffff,.76+.15*Math.cos(a*6)+.082*Math.sin(2*a+v)]
 },true))
 function raincoat(x,z,yaw,i){
  const hue=[0x30464f,0x804531,0x304c3b,0x6a3240,0x2b344c,0x73634c][i%6]
  const d=.948+.234*random()
  // Work in the local frame of each hook, with +Z out of the rack.
  const pos=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)]
  put(coat,cloth,hue,x,1.692-d,z,1,d,1,0,yaw)
  for(const k of [-1,1]){
   const [a,b]=pos(k*.13,0),[c,e]=pos(k*.222,0),[f,g]=pos(k*.067,.127)
   box(oak,a,1.675,b,.29,.042,.059,0,yaw,-k*.42)
   put(coat,cloth,hue,c,1.542-d*.594,e,.258,d*.605,.498,0,yaw,.089*k)
   box(ink,f,1.459,g,.08,.359,.023,0,yaw,-.353*k)
  }
  put(taper,solid,hue,x,1.66,z,.243,.123,.224)
  ring(gold,x,1.786,z,.125,0,yaw)
  const [a,b]=pos(0,.161)
  for(let j=0;j<3;j++)put(globe,metal,brass,a,1.35-j*.123,b,.024,.024,.024)
 }
 for(const k of [-1,1]){
  const x=k*1.103
  for(const [z,n] of [[-40.298,9],[-49.173,4]]){
   const middle=z-(n-1)*.309
   trim(cedar,k*1.285,1.803,middle,.155,.284,n*.616)
   bar(brass,x,1.825,middle,.037,n*.623,H)
   box(cedar,x,2.139,middle,.493,.082,n*.625)
   trim(gold,k*.842,2.149,middle,.036,.063,n*.625)
   for(let j=0;j<n;j++){
    const a=z-j*.618
    bar(brass,k*1.208,1.814,a,.051,.314,0,H)
    if(j%5!==2)raincoat(x,a,-k*H+.079*Math.sin(j*3),j+(k>0?0:2))
    if(j%2===0){
     box(j%3?ink:cedar,x,2.312,a,.422,.263,.442)
     box(j%3?plum:oak,x,2.458,a,.442,.047,.461)
    }
    trim(gold,k*.82,2.131,a,.026,.146,.255)
    sign(k*.806,2.13,a,.197,.107,String((k>0?17:32)+j+(n===4?9:0)),'',-k*H,'brass')
   }
  }
 }
 // At the return counter a knee-high gate on the left has been folded
 // back along the wall. Its clear side aisle continues to the pegs.
 for(const z of [-40.91,-44.84,-48.64])pendant(0,z,.72)
 box(cedar,.622,.423,-47.49,1.437,.834,.689)
 box(oak,.615,.875,-47.49,1.468,.09,.702)
 trim(brass,.61,.838,-47.124,1.445,.035,.033)
 for(let i=0;i<12;i++)trim(copper,-.038+i*.12,.415,-47.14,.022,.696,.045)
 sign(.611,.565,-47.109,1.248,.362,'COAT CHECK','',0,'wine')
 for(const z of [-47.043,-47.856])bar(brass,-1.27,.527,z,.054,1.05)
 for(let j=0;j<7;j++)bar(copper,-1.269,.486,-47.172-j*.095,.018,.917)
 bar(brass,-1.267,.99,-47.448,.054,.873,H)
 // The bleached lace loops over a fixed peg. The reverse of the
 // small street prop is left blank for the separate inspection view.
 const peg=.24
 bar(brass,peg,.946,-47.421,.278,.041)
 bar(copper,peg,1.302,-47.421,.037,.69)
 bar(gold,peg,1.603,-47.265,.036,.355,H)
 bar(brass,peg,1.613,-47.104,.065,.062)
 const lace=group('Bleached blue lace',peg,1.608,-47.151,coatroom)
 parent=lace
 const laceBlue=0x93bcca
 for(const k of [-1,1]){
  rod(laceBlue,k*.007,.023,0,k*.052,-.088,.001,.012,solid)
  rod(laceBlue,k*.052,-.088,.001,k*.011,-.192,0,.013,solid)
 }
 const check=group('Brass check 14',0,0,0,lace)
 parent=check
 const shape=new T.Shape()
 for(let j=0;j<=96;j++){
  const a=j*PI/48,r=.137*(1+.016*Math.cos(24*a)-.16*Math.max(0,1-Math.abs(a-PI)/.14))
  const x=r*Math.cos(a),y=1.082*r*Math.sin(a)-.283
  if(j===0)shape.moveTo(x,y)
  else shape.lineTo(x,y)
 }
 const hole=new T.Path()
 hole.absarc(0,-.181,.018,0,2*PI,true);shape.holes.push(hole)
 const tag=new T.Mesh(own(new T.ExtrudeGeometry(shape,{depth:.014,bevelThickness:.002,bevelSize:.002,bevelSegments:1,curveSegments:10})),own(new T.MeshStandardMaterial({color:0xd89e50,roughness:.39,metalness:.48})))
 tag.name='Milled check / blank reverse';tag.position.z=-.007;check.add(tag)
 ring(brass,0,-.181,.009,.045)
 sign(0,-.243,.011,.174,.031,'CROWN','',0,'brass')
 sign(0,-.311,.011,.158,.088,'14','',0,'brass')
 sign(0,-.377,.011,.155,.024,'COAT CHECK','',0,'brass')
 parent=coatroom
 // Brass pigeonholes, card dividers and a small green desk lamp.
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const x=.624+i*.146,y=1.035+j*.171
  box(ink,x,y,-47.672,.136,.16,.229)
  trim(brass,x,y-.079,-47.55,.147,.014,.021)
  if((i+2*j)%4)box((i+j)%2?linen:kraft,x,y,-47.551,.101,.13,.047,0,0,.047*i)
 }
 for(let j=0;j<4;j++)box(j%2?kraft:linen,.855,.939+j*.028,-47.297,.408,.025,.202,0,.09*j)
 // Hooded green inspection lamp, mounted clear of the claim cards.
 bar(brass,1.177,.957,-47.329,.191,.068)
 bar(brass,1.177,1.249,-47.329,.031,.563)
 rod(gold,1.177,1.517,-47.329,.91,1.608,-47.325,.032)
 bar(brass,.903,1.614,-47.32,.115,.086)
 put(taper,solid,glassGreen,.903,1.527,-47.32,.441,.145,.256,PI)
 lit(turquoise,.903,1.451,-47.32,.321,.027,.212)
 for(let j=0;j<2;j++){
  bar(brass,0,1.766-j*.7,-51.462,.036,2.44,0,H)
  for(const k of [-1,1])box(oak,k*1.165,1.343,-51.47,.095,2.109,.117)
 }
 for(let j=0;j<4;j++)raincoat(-.867+j*.574,-51.411,0,j+1)
 sign(0,2.368,-51.576,2.02,.446,'THE CROWN','LAST COLLECTION',0,'wine')
 const claimLight=light(0xffc580,.471,2.075,-46.46,6.31,4.65)
 // One printed atlas. Correct for the different aspect ratios of the
 // enamel fascias, number tabs and stock cards before rasterising.
 const cols=5,rows=Math.ceil(signs.length/cols),cell=384
 const canvas=globalThis.document?.createElement?.('canvas')
 if(canvas){canvas.width=cell*cols;canvas.height=128*rows}
 let ctx
 try{ctx=canvas?.getContext?.('2d')}catch{}
 const texture=ctx?own(new T.CanvasTexture(canvas)):null
 if(texture){texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=2}
 const textMat=own(new T.MeshBasicMaterial({color:texture?0xffffff:gold,map:texture,toneMapped:false}))
 const signsByParent=new Map(),corner=new T.Vector3()
 const palettes={
  green:['#10312a','#fff2c1','#96dbab'],wine:['#441625','#ffd88a','#ce7b44'],
  paper:['#e6d4ae','#36221c','#77513d'],carbon:['#efdeba','#233449','#7c2424'],
  ice:['#102c3e','#adfffd','#3e8aaa'],brass:['#d8a25a','#321e12','#ab7134']
 }
 root.userData.labels=signs.map(s=>s.title)
 signs.forEach(({parent,x,y,z,w,h,title,subtitle,tone,pitch,yaw},i)=>{
  const a=i%cols,row=Math.floor(i/cols)
  if(ctx){
   const [back,front,accent]=palettes[tone]
   ctx.save();ctx.translate(a*cell+cell/2,128*row+64)
   ctx.fillStyle=back;ctx.fillRect(-cell/2,-64,cell,128)
   if(tone!=='brass'){
    ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.strokeRect(-cell/2+6,-56,cell-12,112)
   }
   ctx.scale(3*h/w,1)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=front
   const face=tone==='green'||tone==='wine'?'Georgia,serif':'monospace'
   const size=subtitle?61:tone==='brass'||tone==='carbon'?108:81
   ctx.font='bold '+size+'px '+face
   ctx.fillText(title,0,subtitle?-14:3,116*w/h)
   if(subtitle){
    ctx.fillStyle=tone==='carbon'?accent:front
    ctx.font='bold '+(tone==='carbon'?39:27)+'px monospace'
    ctx.fillText(subtitle,0,31,115*w/h)
   }
   ctx.restore()
  }
  if(!signsByParent.has(parent))signsByParent.set(parent,{p:[],uv:[],idx:[]})
  const {p,uv,idx}=signsByParent.get(parent),base=p.length/3
  m.position.set(x,y,z);m.rotation.set(pitch,yaw,0,'YXZ');m.scale.set(w,h,1);m.updateMatrix()
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(...corner.set(u-.5,v-.5,0).applyMatrix4(m.matrix).toArray())
   uv.push((a+.004+u*.992)/cols,1-(row+.987-.974*v)/rows)
  }
  idx.push(base,base+1,base+2,base,base+2,base+3)
 })
 for(const [p,{p:xyz,uv,idx}] of signsByParent){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  const labels=new T.Mesh(g,textMat)
  labels.name=p.name+' / lettering';p.add(labels)
 }
 for(const {geo,mat,parent,data} of batches.values()){
  const batch=own(new T.InstancedMesh(geo,mat,data.length))
  batch.name=parent.name+' / '+(mat===glow?'lamps':mat===petals?'flowers':mat===cloth?'hanging coats':'fixtures')
  data.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color)})
  batch.computeBoundingSphere();parent.add(batch)
 }
 signsByParent.clear();batches.clear();signs.length=0
 let disposed=false
 function step(t=0,{weather=0,bouquet='white',ticket=false,stock=weather}={}){
  if(disposed)return
  if(!Number.isFinite(t))t=0
  paper.visible=bouquet!=='sent'
  bouquets[0].visible=bouquet==='white'
  bouquets[1].visible=bouquet==='red'
  check.visible=!ticket
  lace.rotation.z=.048*Math.sin(1.7*t)
  lace.rotation.y=.42*Math.sin(.77*t)-.094
  feather.visible=stock===0||stock===1
  frost.visible=stock===3
  slip.rotation.x=stock===2?.32+.37*Math.sin(6*t):stock===4?.17+.19*Math.sin(4*t):-.081
  const overcast=[1.06,1.14,.94,1.03,.86][weather]??1
  for(const [i,fan] of fans.entries())fan.rotation.z=t*(i?4.7:4.18)
  coldLamp.intensity=6.15+.18*Math.sin(.85*t)
  windowGlow.intensity=3.64*overcast
  shopKey.intensity=5.9+.31*overcast
  claimLight.intensity=4.34+.19*overcast
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const object of assets)object.dispose()
  assets.clear()
 }
 step()
 return {root,step,dispose}
}
