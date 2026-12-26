// High Water / refit. Build in hull space. Keep moving, collidable solids in
// their real parent frames so the damage pass can separate them at impact.
function upgrade35(ship,kind='ferry'){
 if(ship.refit35)return ship
 const {root}=ship,night=kind==='ferry',escort=kind==='escort',P=Math.PI,H=P/2,tau=P*2,S=[-1,1]
 const oldStep=ship.step,oldDispose=ship.dispose
 const body=night?root.getObjectByName('Passenger vessel'):root
 const wing=night?root.getObjectByName('Engineering'):root
 const V=(...v)=>new T.Vector3(...v),owned=new Set(),own=v=>(owned.add(v),v)
 const map=typeof map34==='function'?map34('alloy'):null
 const black=0x121b20,coal=0x27313b,iron=0x44525a,steel=0x9eb6b5,brass=0xc68648
 const white=0xe4dac3,orange=0xe59037,ice=0x7ff6ff,heat=0xff6834,navy=0x26515c
 const base=night?0x286470:escort?0x24405b:0xb73220,accent=escort?0xf49c31:0xe2dbc3
 const metal=own(new T.MeshStandardMaterial({metalness:.66,roughness:.38,envMapIntensity:1.4,vertexColors:true,side:T.DoubleSide,bumpMap:map,bumpScale:.033}))
 const weather=own(new T.MeshStandardMaterial({metalness:.49,roughness:.49,envMapIntensity:1.29,vertexColors:true,side:T.DoubleSide,map,bumpMap:map,bumpScale:.033}))
 const lamp=own(new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(2,2,2),side:T.DoubleSide}))
 const beacon=own(lamp.clone())
 metal.name='Frame metal';weather.name='Transfer skin';lamp.name='Optic strips';beacon.name='Approach lights'
 if(map)weather.color.setScalar(map.colorSpace===T.SRGBColorSpace?4.88:2.22)
 const groups=new Map(),moving=[],local=new T.Object3D(),point=V(),normal=V(),nm=new T.Matrix3(),col=new T.Color()
 const cube=own(new T.BoxGeometry()),disk=own(new T.CylinderGeometry(1,1,1,10))
 const up=V(0,1,0)
 let salt=4971
 const rand=()=>(salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296
 function table(g,m){
  if(!groups.has(g))groups.set(g,new Map())
  const pool=groups.get(g)
  if(!pool.has(m))pool.set(m,{v:[],n:[],idx:[],c:[],uv:[]})
  return pool.get(m)
 }
 // A single material batch per rigid component. Plates have individual UVs.
 function append(g,m,color,shape){
  local.updateMatrix();nm.getNormalMatrix(local.matrix)
  const a=table(g,m),{position:v,normal:n,uv}=shape.attributes,b=a.v.length/3
  col.set(color).multiplyScalar(.898+rand()*.171)
  const u=m===weather?rand():0,t=m===weather?rand():0
  for(let i=0;i<v.count;i++){
   point.fromBufferAttribute(v,i).applyMatrix4(local.matrix)
   normal.fromBufferAttribute(n,i).applyMatrix3(nm).normalize()
   a.v.push(point.x,point.y,point.z);a.n.push(normal.x,normal.y,normal.z)
   a.c.push(col.r,col.g,col.b);a.uv.push(u+uv.getX(i),t+uv.getY(i))
  }
  for(const i of shape.index.array)a.idx.push(b+i)
 }
 function box(g,c,x,y,z,w,h,l,m=metal,rx=0,ry=0,rz=0){
  local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(w,h,l);append(g,m,c,cube)
 }
 function link(g,c,a,b,r,m=metal,square=false){
  const d=V(...b).sub(V(...a))
  local.position.set(...a).addScaledVector(d,.5);local.quaternion.setFromUnitVectors(up,d.clone().normalize())
  local.scale.set(r,d.length(),r);append(g,m,c,square?cube:disk)
 }
 function plate(g,c,poly,m=metal,mask=[0,0,1,1]){
  const a=table(g,m),b=a.v.length/3
  const pt=V(...poly[0]),n=V(...poly[1]).sub(pt).cross(V(...poly[poly.length-1]).sub(pt)).normalize()
  col.set(c)
  for(let i=0;i<poly.length;i++){
   a.v.push(...poly[i]);a.n.push(n.x,n.y,n.z);a.c.push(col.r,col.g,col.b)
   a.uv.push(mask[i===1||i===2?2:0],mask[i<2?1:3])
  }
  for(let i=2;i<poly.length;i++)a.idx.push(b,b+i-1,b+i)
 }
 function casing(g,c,poly,width,m=weather){
  const back=poly.map(([x,y,z])=>[x,y-width,z])
  plate(g,c,poly,m);plate(g,coal,back.slice().reverse())
  for(let j=0;j<poly.length;j++){
   const k=(j+1)%poly.length
   plate(g,j%2?iron:coal,[poly[j],poly[k],back[k],back[j]])
  }
 }
 function joint(g,name,x,y,z,update){
  const pivot=new T.Group()
  pivot.name=name;pivot.position.set(x,y,z);g.add(pivot)
  moving.push([pivot,'rotation',update])
  return pivot
 }
 const decals=(()=>{
  if(typeof document==='undefined')return null
  const cv=document.createElement('canvas');cv.width=1024;cv.height=1024
  const c=cv.getContext?.('2d')
  if(!c?.fillText||!c?.createLinearGradient)return null
  const ids=night?['07','NIGHT POST','LIFT   /   4']:[escort?'32':'08',escort?'INTERCEPT':'REGISTRY',escort?'HAR  32':'KES  08']
  for(let i=0;i<4;i++){
   const y=256*i
   c.save();c.translate(0,y)
   c.fillStyle=i===3?'#231e16':night?'#10242b':escort?'#202732':'#3e231e'
   c.fillRect(0,0,1024,256)
   if(i===3){
    c.fillStyle='#dc9638'
    for(let j=-1;j<9;j++) {
     const x=j*128
     c.beginPath();c.moveTo(x,0);c.lineTo(x+57,0);c.lineTo(x+163,256);c.lineTo(x+106,256);c.fill()
    }
   }else{
    c.strokeStyle=i===0?'#e6b06b':'#8f9d95';c.lineWidth=7;c.strokeRect(15,15,994,226)
    c.fillStyle='#efe4ce';c.font='bold 154px sans-serif';c.textAlign='center';c.fillText(ids[i],512,183,785)
    for(const x of [67,954])for(let j=0;j<7;j++){
     c.fillStyle=j===1?'#d29153':'#607476';c.fillRect(x-19,48+j*25,38,13)
    }
   }
   for(let j=0;j<2700;j++){
    c.fillStyle=j%2?'#eeecdc25':'#130d094f';c.fillRect(rand()*1024,rand()*256,rand()*2.1,.4+rand()*9)
   }
   c.restore()
  }
  const mat=own(new T.MeshStandardMaterial({map:own(new T.CanvasTexture(cv)),metalness:.31,roughness:.39,vertexColors:true,side:T.DoubleSide}))
  mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4
  mat.name='Transfer emblems'
  return (g,i,a)=>plate(g,0xffffff,a,mat,[.003,.751-i*.25,.997,.999-i*.25])
 })()
 if(night){
  for(const s of S){
   const nav=s<0?0xff3b24:0x37ff90
   // Rising shoulder fairing, cut back at the docking collar and wing pylon.
   for(let i=0;i<9;i++){
    const z=-15.327+3.213*i,tilt=i===0?.22:0
    if(s===1&&i===7)continue
    const a=[s*4.485,3.742,z+.16],b=[s*5.916,2.806,z+.38],d=[s*5.932,2.806,z+3.126],e=[s*4.485,3.742,z+3.071]
    casing(body,i%3?base:navy,[a,b,d,e],.186)
    link(body,iron,a,b,.089)
    link(body,coal,b,d,.127)
    link(body,i%4===1?orange:steel,[s*5.151,3.364,z+.395],[s*5.151,3.364,z+2.958],.078,metal,true)
    for(let k=0;k<5;k++){
     const v=z+1.852+k*.243
     box(body,k===0?brass:coal,s*5.448,3.195,v,.488,.158,.142,metal,.24,-.18*s,-s*.518)
    }
    box(body,black,s*5.906,2.856,z+.906,.147,.252,.89)
    box(body,i%2?ice:nav,s*5.989,2.859,z+.9,.068,.071,.69,lamp)
    if(i!==4&&i!==5)link(body,steel,[s*5.821,-1.856,z+.469],[s*5.821,-1.856,z+2.974],.088)
    for(const k of [0,1]){
     const x=s*(4.674+k*.286)
     box(body,k?iron:brass,x,3.692-.18*k,z+.219,.127,.087,.121,metal,0,tilt,-.51*s)
    }
   }
   // Bridge cheek tanks and lens-stack. A raised visor and two pantograph
   // blades follow the slope of the original angled flight deck windshield.
   const cheek=[[2.973,-.27,-23.36],[4.504,-.446,-21.72],[5.248,-.796,-19.16],[5.246,-1.248,-19.25],[4.35,-1.618,-21.84],[2.973,-1.401,-23.396]]
   const front=cheek.map(([x,y,z])=>[(x+.219)*s,y,z])
   for(let i=0;i<6;i++){
    const k=(i+1)%6
    const point=j=>[cheek[j][0]*s,cheek[j][1],cheek[j][2]]
    plate(body,i<=1?steel:iron,[point(i),front[i],front[k],point(k)])
   }
   for(const [i,k] of [[0,1],[1,2]]){
    plate(body,navy,[front[i],front[k],front[5-k],front[5-i]],weather)
    link(body,brass,front[i],front[k],.085)
    link(body,coal,front[5-i],front[5-k],.091)
   }
   for(let i=0;i<6;i++){
    const y=-.51-.142*i
    link(body,i===0?ice:iron,[3.413*s,y,-23.21],[4.555*s,y-.142,-21.934],i===0?.077:.043,i===0?lamp:metal,true)
   }
   casing(body,base,[[.074*s,3.81,-15.46],[4.379*s,3.838,-15.46],[4.198*s,3.511,-17.158],[.075*s,3.543,-17.446]],.285)
   link(body,black,[s*.15,3.342,-17.461],[s*4.224,3.319,-17.169],.143)
   for(let j=0;j<5;j++)box(body,j===4?orange:steel,s*(.62+j*.77),3.391,-17.51+j*.057,.466,.117,.128)
   // Masked collision lights and the two forward hydraulic inspection ports.
   box(body,black,s*3.695,-.21,-22.725,.795,.288,.271,metal,-.103,-s*.821)
   box(body,nav,s*3.796,-.174,-22.879,.522,.125,.139,beacon,0,-s*.821)
   box(body,black,s*3.14,-1.66,-22.886,.778,.42,.64,metal,0,-.84*s)
   link(body,steel,[s*3.156,-1.661,-22.836],[s*3.388,-1.661,-23.226],.194)
   link(body,ice,[s*3.388,-1.661,-23.226],[s*3.42,-1.661,-23.274],.133,lamp)
   const wiper=joint(body,'Screen arm '+(s<0?'port':'starboard'),s*2.52,.737,-21.564,(t,q)=>{
    q.rotation.set(1.029,0,s*(.09+.38*Math.cos(t*2.21)),'XYZ')
   })
   link(wiper,coal,[0,0,0],[0,1.64,-.081],.046)
   link(wiper,iron,[.09*s,0,0],[.09*s,1.675,-.069],.026)
   link(wiper,black,[.017*s,.891,-.032],[.017*s,2.65,-.056],.087,metal,true)
   box(wiper,brass,.024*s,1.59,-.066,.226,.172,.144)
   link(body,iron,[s*2.52,.737,-21.56],[s*2.52,.612,-21.328],.134)
   // External rails below the transfer bay. Hinged orange trapezoids cover
   // return pumps without obscuring the boarding door or bridging its travel.
   for(let j=0;j<4;j++){
    const z=-8.119+j*3.961
    casing(wing,base,[[6.066*s,-2.283,z],[8.097*s,-2.18,z+.47],[8.123*s,-2.181,z+3.385],[6.096*s,-2.306,z+3.71]],.18)
    for(let k=0;k<4;k++){
     const u=z+.832+.631*k
     box(wing,coal,s*7.06,-2.153,u,1.458,.129,.38,metal,-.21,.143*s)
     box(wing,k===1?orange:steel,7.45*s,-2.051,u,.541,.081,.077)
    }
    box(wing,iron,s*8.228,-2.481,z+1.735,.274,.367,2.825)
    box(wing,j%2?ice:nav,s*8.377,-2.446,z+1.527,.076,.121,1.927,lamp)
   }
   for(const z of [-8.1,-3.75,.28,4.12]){
    link(wing,brass,[8.25*s,-2.654,z],[8.25*s,-1.931,z],.049)
    link(wing,iron,[8.25*s,-1.931,z],[8.25*s,-1.931,z+3.555],.043)
   }

   // External thrust-reverser petals wrap the nacelle. The openings expose
   // the bronze heat collector and an asymmetric set of maintenance latches.
   const ax=6.84*s,ay=-.229
   for(let j=0;j<12;j++){
    if((s<0&&j===0)||(s>0&&j===6))continue
    const a=j*tau/12,u=Math.cos(a),v=Math.sin(a),shift=(t,y,z)=>[ax+t*u-y*v,ay+t*v+y*u,z]
    const edge=(t,y,z)=>shift(t,y,z)
    plate(wing,j%3?base:iron,[edge(1.971,-.456,17.89),edge(1.971,.456,17.89),edge(1.959,.375,20.724),edge(1.959,-.375,20.724)],weather)
    link(wing,j%3?coal:steel,shift(1.909,-.39,17.647),shift(1.939,-.363,20.838),.071,metal,true)
    link(wing,brass,shift(1.942,-.28,20.412),shift(1.942,.28,20.412),.081,metal,true)
    for(let k=0;k<3;k++)box(wing,k===0?steel:coal,...shift(1.997,0,18.303+.283*k),.072,.531,.137,metal,0,.224,a)
    link(wing,iron,shift(1.867,0,20.86),shift(1.819,0,21.56),.107)
    plate(wing,j%4===0?white:iron,[shift(1.86,-.396,21.522),shift(1.86,.396,21.522),shift(1.687,.336,23.436),shift(1.687,-.336,23.436)],metal)
    box(wing,j%4?brass:heat,...shift(1.743,0,23.256),.089,.41,.142,j%4?metal:lamp,0,.062,a)
    box(wing,ice,...shift(1.651,0,23.48),.106,.433,.069,lamp,0,0,a)
   }
   // A staggered array of canted rush brakes, optical code bars and cooling
   // pipes reads clearly from the third-person flight camera.
   const fin=(y,z,d=0)=>[(4.64+.596*y+.276+d)*s,y,z]
   plate(body,navy,[fin(2.41,16.19),fin(2.41,21.776),fin(4.74,21.401),fin(4.74,18.238)],weather)
   for(let j=0;j<9;j++){
    const z=17.497+j*.42
    link(body,j===0?orange:coal,fin(2.84,z-.38,.082),fin(3.65,z,.082),.118,metal,true)
   }
   link(body,brass,fin(2.46,16.019,.18),fin(2.46,21.801,.18),.062)
   link(body,iron,fin(3.88,17.71,.18),fin(3.88,21.431,.18),.086)
   const wedge=[fin(4.017,18.485,.07),fin(4.017,21.194,.07),fin(4.726,21.194,.07),fin(4.726,18.485,.07)]
   decals?.(body,0,s<0?[wedge[1],wedge[0],wedge[3],wedge[2]]:wedge)
   for(let n=0;n<3;n++)box(body,n===1?orange:iron,s*(2.266+.51*n),3.613,17.137,.314,.281,3.834,weather)
   // Flap mechanism travels inside the original swept tail envelope.
   const flap=joint(body,'Brake tab '+(s<0?'L':'R'),s*2.866,3.791,18.759,(t,q,rpm)=>{
    q.rotation.x=-.111-.172*(1-rpm)-.062*Math.sin(t*2.27+s)
   })
   box(flap,base,0,0,1.37,2.011,.116,2.739)
   for(let j=0;j<6;j++)box(flap,j===4?brass:coal,0,.122,.208+j*.39,1.847,.131,.233,metal,-.157)
   box(flap,white,0,.013,2.761,1.996,.122,.094)
   for(const n of S)link(flap,steel,[.8*n,-.018,.23],[.8*n,-.041,2.649],.065)
   // A lateral pressure ladder, rescue lettering on the tapered tail.
   for(let j=0;j<7;j++){
    const y=-1.432+j*.497
    link(body,j===2?orange:steel,[5.582*s,y,14.922],[5.591*s,y,15.545],.056)
   }
   for(const z of [14.827,15.627])link(body,iron,[5.57*s,-1.677,z],[5.57*s,2.04,z],.083)
   const tail=[[5.61*s,1.507,16.164],[5.27*s,1.507,18.676],[5.27*s,2.044,18.676],[5.61*s,2.044,16.164]]
   decals?.(body,2,s<0?tail:[tail[1],tail[0],tail[3],tail[2]])
   for(const [j,z] of [-11.91,14.88].entries()){
    const motor=root.getObjectByName('Impeller '+(s>0?'R':'L')+(j+1))
    if(!motor)continue
    for(let k=0;k<12;k++){
     const a=k*P/6,u=Math.cos(a),v=Math.sin(a)
     const at=(r,h,t=0)=>[u*r-t*v,h,v*r+t*u]
     // The lower stator has its own retaining vanes. Each vane stays with the
     // impeller when a collision breaks its supporting pylons.
     plate(motor,k%3?iron:steel,[at(.88,-.66,-.05),at(3.237,-.6,.162),at(3.19,-.673,.46),at(.88,-.743,.264)],metal)
     box(motor,k%4===1?orange:base,...at(4.444,.729),.562,.134,.593,metal,0,-a)
     for(const t of S)box(motor,t>0?steel:coal,...at(4.46,.827,.151*t),.257,.067,.088,metal,0,-a)
     link(motor,k%4?coal:brass,at(4.63,-.674),at(4.63,.373),.067,metal,true)
    }
   }
   // Amber warning marks on the upper rear bridge.
   const hazard=[[s*.16,3.911,12.141],[s*1.773,3.911,12.141],[s*1.773,3.911,12.674],[s*.16,3.911,12.674]]
   decals?.(body,3,hazard)
   for(let j=0;j<6;j++){
    const z=-14.2+j*4.87
    box(body,black,s*4.081,4.028,z,.365,.29,2.988)
    box(body,j===2?orange:steel,s*4.081,4.205,z,.27,.092,2.734)
    for(let l=0;l<2;l++)box(body,brass,s*4.081,4.247,z-.89+1.78*l,.345,.188,.194)
   }
  }
  // Nose scanner, shielded by a chamfered frame.
  box(body,black,0,.61,-21.78,1.682,.309,.581,metal,-.512)
  for(let j=-4;j<=4;j++)box(body,j===0?orange:j%3?ice:steel,j*.171,.69,-22.005,.112,.082,.127,j%3?lamp:metal)
  box(body,iron,0,2.241,23.47,4.142,.439,.361,metal,.208)
  decals?.(body,1,[[-1.897,2.048,23.689],[1.897,2.048,23.689],[1.897,2.45,23.689],[-1.897,2.45,23.689]])
 }else{
  // Two airframes share the powertrain. Kestrel hauls the record drum and
  // Harrier replaces its outriggers with a swept pair of sensor forks.
  for(const s of S){
   const lag=escort?2.17:0
   if(escort){
    casing(body,base,[[1.367*s,.372,-8.121],[2.523*s,.56,-4.426],[6.732*s,.926,-5.543],[6.711*s,.87,-6.312]],.278)
    casing(body,iron,[[2.146*s,.611,-6.945],[2.558*s,.79,-5.352],[6.448*s,1.012,-5.795],[6.521*s,.951,-6.158]],.096)
    link(body,orange,[1.803*s,.389,-8.091],[6.694*s,.889,-6.295],.094,metal,true)
    for(let j=0;j<3;j++)box(body,j===2?orange:steel,s*(2.913+j*.344),.772+j*.025,-6.279,.24,.09,1.45,metal,.073,-s*.268)
    box(body,black,6.829*s,.784,-6.125,.681,.59,3.682,weather)
    link(body,iron,[6.833*s,.782,-7.657],[6.833*s,.782,-8.27],.351)
    link(body,heat,[6.833*s,.782,-8.28],[6.833*s,.782,-8.327],.207,lamp)
    link(body,steel,[6.681*s,.495,-4.525],[6.314*s,.582,-3.374],.162)
   }else{
    // Twin protected recording cylinders and yellow safety straps.
    link(body,black,[3.216*s,.27,-4.628],[3.216*s,.27,3.579],.78)
    for(let j=0;j<5;j++){
     const z=-4.395+1.507*j
     link(body,j%2?base:accent,[3.216*s,.27,z],[3.216*s,.27,z+1.288],.849,weather)
     link(body,j===1?orange:steel,[3.216*s,.27,z+.268],[3.216*s,.27,z+.406],.883)
     box(body,black,4.078*s,.257,z+.951,.105,.392,.533)
     box(body,ice,4.147*s,.249,z+.991,.056,.084,.35,lamp)
    }
    casing(body,base,[[1.662*s,1.069,.063],[1.223*s,1.142,4.559],[3.629*s,1.324,5.793],[4.227*s,1.218,2.815]],.211)
    for(let j=0;j<5;j++)box(body,j===2?accent:coal,3.06*s,1.359,2.783+.441*j,1.28,.189,.29,metal,-.237,.114*s)
    link(body,brass,[3.221*s,.262,-4.663],[3.221*s,.262,-4.988],.584)
    link(body,iron,[3.221*s,.262,-4.994],[3.221*s,.262,-5.229],.415)
    link(body,ice,[3.221*s,.262,-5.238],[3.221*s,.262,-5.31],.175,lamp)
   }
   // Wrist fairings, cutaway side fins and outward navigation blocks.
   for(let j=0;j<8;j++){
    const a=j*P/4,X=6.07*s+Math.cos(a)*1.147,Y=.249+Math.sin(a)*1.147
    box(body,j%3===0?accent:iron,X,Y,5.669-lag,.232,.43,.921,metal,0,0,a)
    box(body,j===1?heat:coal,X,Y,6.152-lag,.184,.277,.079,j===1?lamp:metal,0,0,a)
   }
   for(let j=0;j<3;j++)box(body,j===2?orange:iron,7.494*s,.4,2.962+j*.513-lag,.201,.442,.459,weather,.086)
   box(body,black,7.452*s,.777,5.884-lag,.666,.636,2.54,metal,-.059,s*.068)
   box(body,s<0?0xff2526:0x04ffbe,7.801*s,.827,5.562-lag,.171,.217,1.438,beacon)
   box(body,black,s*1.832,1.3,-4.991,.42,.38,1.803,metal,.28,s*-.085)
   for(let j=0;j<6;j++)box(body,j===2?heat:steel,1.832*s,1.209+j*.073,-5.621+.247*j,.337,.218,.081,j===2?lamp:metal,.28)
   const shield=[[-.636,1.81,-5.776],[.666,1.81,-5.776],[.821,2.39,-3.484],[-.814,2.39,-3.484]]
   if(s>0)plate(body,0x0c2433,shield)
   for(let j=0;j<7;j++){
    const z=-9.766+j*.198
    box(body,j===4?brass:coal,s*(.931+j*.046),.292+j*.046,z,.24,.133,.128,metal,-.163)
   }
   // Racing stripe, ID and heat warning framing the rear transfer bay.
   const finY=escort?.73:1
   const fin=(y,z)=>[(3.677+.36*y-.06*(z-6))*s,y*finY,z]
   const label=[fin(1.313,3.857),fin(1.313,7.723),fin(2.128,7.891),fin(2.128,4.553)]
   decals?.(body,0,s<0?label:[label[1],label[0],label[3],label[2]])
   for(let j=0;j<4;j++)link(body,j===0?orange:coal,fin(2.874,5.326+.654*j),fin(3.96,5.94+.654*j),.072,metal,true)
   const d=[[1.271*s,.681,7.551],[2.042*s,.681,7.422],[2.197*s,.593,8.494],[1.388*s,.611,8.523]]
   casing(body,black,d,.396)
   for(let j=0;j<4;j++)box(body,j===3?accent:steel,s*1.774,.734,7.617+j*.232,.712,.177,.103,metal,.394)
  }
  box(body,black,0,1.74,2.738,1.638,.488,1.466,weather)
  for(let j=-3;j<=3;j++)box(body,j===0?brass:steel,j*.209,2.026,2.638,.124,.173,1.013)
  link(body,black,[0,.054,-10.405],[0,.078,-10.833],.246)
  link(body,ice,[0,.078,-10.833],[0,.078,-10.914],.124,lamp)
  decals?.(body,2,[[-1.151,.353,9.117],[1.151,.353,9.117],[1.151,.769,9.117],[-1.151,.769,9.117]])
 }

 const mounts=[]
 for(const [g,list] of groups)for(const [m,data] of list){
  const geo=own(new T.BufferGeometry())
  for(const [name,values,n] of [['position',data.v,3],['normal',data.n,3],['uv',data.uv,2],['color',data.c,3]])
   geo.setAttribute(name,new T.Float32BufferAttribute(values,n))
  geo.setIndex(data.idx);geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,m)
  mesh.name=g.name+' / refit / '+m.name;mesh.castShadow=!m.isMeshBasicMaterial;mesh.receiveShadow=mesh.castShadow
  g.add(mesh);mounts.push(mesh)
 }
 groups.clear()
 // Vortex sheets behind both main nozzles. Keep a short world-space ring
 // buffer, then express it in the ship's current frame. A bank therefore
 // leaves two curved ribbons, never a rigid streak turning with the model.
 const stations=28,segments=9,mist=own(new T.BufferGeometry())
 const n=2*stations*segments,xyz=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const rgb=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 const tri=[]
 for(let side=0;side<2;side++)for(let i=0;i<stations-1;i++)for(let j=0;j<segments;j++){
  const start=(side*stations+i)*segments,k=start+j,q=start+(j+1)%segments
  tri.push(k,q,k+segments,k+segments,q,q+segments)
 }
 mist.setAttribute('position',xyz);mist.setAttribute('color',rgb);mist.setIndex(tri)
 const exhaust=own(new T.MeshBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,opacity:.43,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}))
 // Additive trails fade to black at the edge. Fog applied to a transparent
 // black tip would paint the silhouette as a solid cyan tube.
 exhaust.fog=false
 const radial=new T.BufferAttribute(new Float32Array(n*3),3)
 for(let j=0;j<n;j++)radial.setXYZ(j,Math.cos(tau*(j%segments)/segments),Math.sin(tau*(j%segments)/segments),0)
 mist.setAttribute('normal',radial)
 exhaust.onBeforeCompile=sh=>{
  sh.vertexShader='varying float edge35;\n'+sh.vertexShader.replace('#include <project_vertex>',
    '#include <project_vertex>\nedge35=abs(dot(normalize(mvPosition.xyz),normalize(normalMatrix*normal)));')
  sh.fragmentShader='varying float edge35;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',
    'diffuseColor.a*=.04+1.27*smoothstep(.0,.76,edge35);\n#include <opaque_fragment>')
 }
 const jet=new T.Mesh(mist,exhaust)
 jet.name='Jet wash';jet.frustumCulled=false
 wing.add(jet)
 const inlet=V(),before=V(),centre=V(),axis=V(),inv=new T.Matrix4()
 const nozzle=S.map((s,j)=>({
  mount:night?root:ship.moving[j],
  origin:night?V(6.84*s,-.229,23.29):V(0,0,1.75),
  history:Array.from({length:stations},()=>V()),fixed:V()
 }))
 let prior=-1,rpm=.21,accumulator=0
 const ring=Array.from({length:segments},(_,j)=>[Math.cos(j*tau/segments),Math.sin(j*tau/segments)])
 function wash(t,docked,inside){
  const dt=t-prior
  const jump=prior<0||dt<0||dt>.34||root.position.distanceToSquared(before)>1350
  const speed=jump||dt<.0001?0:root.position.distanceTo(before)/dt
  const throttle=Math.min(1,Math.max(0,(speed-1)/(night?55:42)))
  rpm=jump?.16:T.MathUtils.damp(rpm,throttle,3.45,Math.min(.085,Math.max(0,dt)))
  prior=t;before.copy(root.position)
  root.updateWorldMatrix(true,false)
  inv.copy(root.matrixWorld).invert()
  if(jump)accumulator=0
  if(dt>0)accumulator+=Math.min(.08,dt)
  const advance=accumulator>.021
  if(advance)accumulator%=.021
  jet.visible=!inside
  // Two short navigation flashes followed by a dark interval. Keep their
  // lenses present at all times, including during isolated model export.
  const phase=t%1.42
  beacon.color.setScalar(phase<.062||phase>.192&&phase<.283?4.7:.18)
  if(inside)return
  for(const [index,stream] of nozzle.entries()){
   const {origin,history,mount,fixed}=stream
   mount.updateWorldMatrix(true,false)
   inlet.copy(origin).applyMatrix4(mount.matrixWorld);fixed.copy(inlet).applyMatrix4(inv)
   if(jump)for(const p of history)p.copy(inlet)
   else if(advance)for(let i=stations-1;i>0;i--)history[i].copy(history[i-1])
   history[0].copy(inlet)
   const reach=(night?5.68:4.3)*(1.+rpm*.72)*(docked?.42:1)
   const extent=(night?1.21:.82)*(1.+.085*Math.cos(t*33+index))
   axis.set(0,0,1)
   if(!night)axis.applyQuaternion(mount.quaternion)
   for(let i=0;i<stations;i++){
    const u=i/(stations-1),w=1-u
    centre.copy(history[i]).applyMatrix4(inv)
    centre.lerp(fixed,.54+.36*(1-rpm)).addScaledVector(axis,u*reach)
    const pulse=.075*Math.cos(40*u-21*t+index)
    const radius=extent*(.13+.87*w+.076*Math.sin(22*u-t*9)+pulse)*(1-u*u*.73)
    const factor=w**2*(.168+rpm*.38)*(1+2.3*pulse)
    const heat=escort?[2.35,.608,.171]:[.17,1.43,1.83]
    for(let j=0;j<segments;j++){
     const k=(index*stations+i)*segments+j,[c,d]=ring[j]
     const rr=radius*(1+.046*Math.sin(t*38+j*i+index))
     const haze=.239*u*Math.cos(8.7*u+index*3.6+t*14)
     xyz.setXYZ(k,centre.x+rr*c+haze,centre.y+rr*d+haze*.31,centre.z)
     const a=factor*(1+.13*Math.cos(j*11+t*16))
     rgb.setXYZ(k,a*heat[0],a*heat[1],a*heat[2])
    }
   }
  }
  xyz.needsUpdate=rgb.needsUpdate=true
 }
 // Do not append to the base moving array: its entries also drive the
 // original animation mixer, which must visit every pivot exactly once.
 ship.moving=ship.moving.concat(moving)
 ship.step=(t,control=0,inside=false)=>{
  oldStep(t,control,inside)
  wash(t,night&&control>.4,inside)
  for(const [item,,apply] of moving)apply(t,item,rpm)
 }
 ship.dispose=()=>{
  if(!ship.refit35)return
  for(const q of mounts)q.removeFromParent()
  for(const [q] of moving)q.removeFromParent()
  jet.removeFromParent()
  for(const q of owned)q.dispose()
  owned.clear()
  ship.refit35=false
  oldDispose()
 }
 ship.refit35=true
 ship.step(0)
 return ship
}
