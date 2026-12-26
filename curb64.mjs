import * as T from 'three'

// All curb objects sit on the 155 mm footway. +Z is the road-facing
// normal at the north curb. On the south curb turn the complete piece,
// including its labels and collision bounds, through half a revolution.
const Y=.155,H=Math.PI*.5,P=Math.PI,both=[-1,1]
const ink=0x14212a,rubber=0x0c1217,alloy=0x9cabb2,brushed=0x5e7885,graphite=0x263742,
 enamel=0x145464,teal=0x21918b,copper=0xab6034,red=0xcb311a,ivory=0xe4d6b8,
 gold=0xd79534,ice=0xb9f9ff,amber=0xffab49,hot=0xfa3421,mint=0x61f4d7
export function makeCurb64(){
 const root=new T.Group(),assets=new Set(),own=x=>(assets.add(x),x)
 root.name='Last Lock / curb service'
 const oxide=own(new T.MeshStandardMaterial({metalness:.34,roughness:.51})),
  clear=own(new T.MeshStandardMaterial({metalness:.49,roughness:.21})),
  tire=own(new T.MeshStandardMaterial({metalness:.04,roughness:.64})),
  lamp=own(new T.MeshBasicMaterial({toneMapped:false})),
  glass=own(new T.MeshStandardMaterial({metalness:.37,roughness:.22,transparent:true,opacity:.43,depthWrite:false}))
 const cube=own(new T.BoxGeometry()),cylinder=own(new T.CylinderGeometry(.5,.5,1,18)),
  socket=own(new T.CylinderGeometry(.5,.5,1,7)),orb=own(new T.SphereGeometry(.5,14,8)),
  torus=own(new T.TorusGeometry(.419,.081,8,36)),hoop=own(new T.TorusGeometry(.482,.018,5,27)),
  plane=own(new T.PlaneGeometry())
 const unit=new T.Object3D(),origin=new T.Matrix4(),up=new T.Vector3(0,1,0),v=new T.Vector3(),
  rows=new Map(),solids=[],objects=[],tiles=[]
 let bounds,angle
 function piece(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const id=g.id+'/'+m.id
  if(!rows.has(id))rows.set(id,{g,m,list:[]})
  unit.position.set(x,y,z);unit.scale.set(w,h,d)
  if(rx?.isQuaternion)unit.quaternion.copy(rx)
  else unit.rotation.set(rx,ry,rz,'YXZ')
  unit.updateMatrix()
  const mat=unit.matrix.clone().premultiply(origin)
  const tint=new T.Color(c)
  if(m===lamp)tint.multiplyScalar(2.35)
  rows.get(id).list.push([mat,tint])
  if(!g.boundingBox)g.computeBoundingBox()
  bounds.union(g.boundingBox.clone().applyMatrix4(mat))
 }
 const box=(...a)=>piece(cube,oxide,...a),shiny=(...a)=>piece(cube,clear,...a),glow=(...a)=>piece(cube,lamp,...a)
 const round=(c,x,y,z,d,h,rx=0,m=clear)=>piece(cylinder,m,c,x,y,z,d,h,d,rx)
 const ball=(c,x,y,z,w,h,d,bank=0,m=clear)=>piece(orb,m,c,x,y,z,w,h,d,0,0,bank)
 function pipe(c,d,x,y,z,X,B,Z,m=clear){
  v.set(X-x,B-y,Z-z)
  const h=v.length()
  unit.quaternion.setFromUnitVectors(up,v.normalize())
  piece(socket,m,c,(x+X)*.5,(y+B)*.5,(z+Z)*.5,d,h,d,unit.quaternion)
 }
 function arc(c,d,x,y,z,r,a,b,n,m=clear){
  for(let i=0;i<n;i++){
   const q=a+(b-a)*i/n,p=a+(b-a)*(i+1)/n
   pipe(c,d,x+r*Math.cos(q),y+r*Math.sin(q),z,x+r*Math.cos(p),y+r*Math.sin(p),z,m)
  }
 }
 function tag(x,y,z,w,h,text,sub='',palette=0,reverse=false){
  const a=v.set(x,y,z).applyMatrix4(origin)
  tiles.push({x:a.x,y:a.y,z:a.z,w,h,text,sub,palette,yaw:angle+(reverse?P:0)})
 }
 function place(label,x,side,build){
  angle=side===1?P:0
  origin.makeRotationY(angle).setPosition(x,Y,side*8.916)
  bounds=new T.Box3()
  build()
  const {min:a,max:b}=bounds
  const solid=[a.x-.012,b.x+.012,a.z-.012,b.z+.012]
  solids.push(solid)
  objects.push({name:label,x,z:side*8.916,solid})
 }
 // Two different courier bikes. Brake rotors are drilled individually.
 // Both stands, both rear shocks, mirrors and each cable are fully modeled.
 function cycle(delivery){
  const paint=delivery?teal:red,trim=delivery?gold:ivory
  const axles=[-.747,.758],r=.345
  for(const x of axles){
   piece(torus,tire,rubber,x,r,0,2*r,2*r,delivery?.976:.886)
   round(ink,x,r,0,.48,.165,H)
   round(brushed,x,r,0,.379,.206,H)
   round(graphite,x,r,0,.25,.231,H)
   round(alloy,x,r,0,.103,.327,H)
   for(const s of both){
    piece(hoop,clear,alloy,x,r,s*.079,.495,.495,.56)
    piece(hoop,clear,paint,x,r,s*.113,.565,.565,.355)
    for(let i=0;i<10;i++){
     const a=i*P*.2
     pipe(ink,.024,x+.165*Math.cos(a),r+.165*Math.sin(a),s*.103,x+.23*Math.cos(a+.232),r+.23*Math.sin(a+.232),s*.082)
     round(rubber,x+.146*Math.cos(a),r+.146*Math.sin(a),s*.108,.027,.013,H)
    }
    box(gold,x-.146,r+.103,s*.129,.115,.095,.043,0,0,.25)
    arc(ink,.028,x,r,s*.093,.375,.341,2.609,11)
    if(x>0)arc(paint,.048,x,r,s*.076,.379,.88,2.333,8)
   }
   for(let i=0;i<19;i++){
    const a=i*P*2/19
    box(0x222b2e,x+.337*Math.cos(a),r+.337*Math.sin(a),0,.028,.022,.084,.14,0,a)
   }
  }
  for(const s of both){
   const z=s*.149
   pipe(brushed,.057,-.745,.345,z,-.197,.292,z)
   pipe(ink,.068,-.745,.345,z,-.281,.512,z)
   pipe(graphite,.064,-.588,.372,z,-.395,.723,z)
   for(let i=0;i<8;i++){
    const x=-.542+i*.013,y=.461+i*.023
    pipe(gold,.083,x,y,z,x+.006,y+.012,z)
   }
   pipe(copper,.061,.755,.347,z,.555,.968,z)
   pipe(alloy,.076,.756,.346,z,.677,.585,z)
   pipe(ink,.068,.591,.842,z,.48,1.158,z)
   pipe(paint,.056,-.59,.737,z,.184,.589,z)
   pipe(graphite,.048,-.024,.248,z,.418,.791,z)
   pipe(ink,.061,-.352,.712,z,.423,.832,z)
   pipe(alloy,.036,-.254,.327,z,-.243,.347,s*.302)
   pipe(ink,.04,.481,1.117,z,.391,1.102,s*.355)
   pipe(rubber,.047,.391,1.102,s*.355,.377,1.097,s*.416)
   pipe(brushed,.013,.424,1.113,s*.311,.49,1.283,s*.363)
   ball(ink,.472,1.298,s*.367,.126,.073,.078,-.12)
   pipe(rubber,.031,.391,1.091,s*.32,.316,.871,s*.214)
   glow(amber,.656,.922,s*.197,.107,.034,.043)
  }
  pipe(rubber,.036,-.27,.387,.152,-.423,.021,.327)
  box(ink,-.423,.012,.323,.13,.023,.07)
  shiny(ink,-.058,.436,0,.678,.397,.409,0,0,-.111)
  shiny(paint,-.114,.674,0,.787,.181,.426,0,0,-.104)
  for(const s of both){
   const z=s*.231
   round(ink,-.119,.438,z,.312,.118,H)
   round(brushed,-.119,.438,z+s*.064,.229,.033,H)
   piece(hoop,lamp,delivery?mint:amber,-.119,.438,z+s*.083,.167,.167,.151)
   for(let i=0;i<7;i++)box(alloy,.164+i*.029,.482,z,.012,.179,.053,0,0,-.22)
   pipe(brushed,.041,-.558,.342,z,-.891,.574,z)
   pipe(ink,.09,-.663,.411,z,-.937,.586,z)
  }
  ball(paint,.167,.819,0,.614,.35,.437,.139)
  ball(ink,.199,.958,0,.147,.043,.147,.112)
  ball(rubber,-.346,.819,0,.669,.134,.352,-.05,tire)
  shiny(paint,-.659,.779,0,.449,.161,.322,0,0,-.105)
  glow(hot,-.878,.776,0,.041,.062,.248,0,0,-.12)
  shiny(ink,.612,.946,0,.244,.21,.352,0,0,-.30)
  glow(ice,.735,.957,0,.034,.072,.301,0,0,.336)
  shiny(paint,.645,1.055,0,.216,.072,.333,0,0,.386)
  piece(plane,glass,0x7fabc8,.555,1.182,0,.341,.283,1,.344,H)
  if(delivery){
   shiny(ink,-.762,.947,0,.561,.306,.501)
   box(teal,-.762,1.104,0,.59,.073,.526)
   for(const s of both)shiny(brushed,-.762+s*.175,.962,0,.031,.34,.548)
   tag(-.762,.965,.256,.283,.113,'NORTH POST','',1)
  }else{
   tag(-.524,.738,.202,.195,.069,'ROOK','',2)
   pipe(trim,.019,-.481,.703,.219,-.018,.653,.226)
  }
 }
 function charger(){
  box(ink,0,.609,0,.415,1.218,.321)
  box(enamel,0,1.039,0,.496,.646,.396)
  box(brushed,0,.097,0,.469,.187,.403)
  glow(mint,0,1.191,.205,.334,.119,.024)
  glow(mint,0,1.364,0,.484,.027,.38)
  tag(0,.93,.203,.365,.137,'CURRENT','7   /   12',1)
  arc(rubber,.027,0,.614,.198,.24,P,2*P,12)
  for(const s of both)pipe(ink,.029,s*.24,.614,.198,s*.226,1.098,.178)
 }
 function cart(fish){
  const c=fish?teal:red
  for(const x of [-.761,.761])for(const z of [-.349,.349]){
   piece(torus,tire,rubber,x,.163,z,.326,.326,.434)
   round(brushed,x,.163,z,.221,.08,H)
   round(ink,x,.163,z,.071,.131,H)
   pipe(alloy,.031,x,.163,z,x,.411,z)
  }
  box(ink,0,.55,0,1.93,.528,.883)
  box(c,0,.587,0,1.974,.394,.919)
  for(const z of [-.469,.469]){
   for(let i=0;i<7;i++)box(brushed,-.88+i*.294,.432,z,.215,.019,.015)
   tag(0,.616,z,.984,.227,fish?'DUSK CATCH':'GANNET','QUAY KITCHEN',fish?1:2,z<0)
  }
  shiny(alloy,0,.842,0,2.104,.079,1.023)
  for(const x of [-.907,.907])for(const z of [-.413,.413]){
   pipe(graphite,.039,x,.882,z,x,2.034,z)
   pipe(brushed,.043,x,.917,z,x,1.083,z)
   pipe(brushed,.045,x,1.911,z,x,2.047,z)
  }
  // Open air gap through the canopy keeps the shop visible.
  for(const z of [-.303,.303]){
   box(c,0,2.082,z,2.154,.063,.668,z>0?.291:-.291)
   for(let j=0;j<5;j++)box(ivory,-.842+j*.421,2.13,z,.15,.024,.642,z>0?.291:-.291)
   glow(fish?mint:amber,0,1.95,z,1.818,.027,.049)
  }
  for(let j=0;j<5;j++){
   const x=-.724+j*.36
   box(brushed,x,.92,0,.317,.077,.714)
   for(let k=0;k<3;k++){
    const z=-.235+k*.233
    ball(fish?k===1?alloy:brushed:k%2?gold:copper,x,1.001,z,.296,.122,.156)
    if(fish)ball(rubber,x+.091,1.042,z,.031,.03,.03)
    else pipe(ivory,.011,x-.052,1.051,z-.039,x-.004,1.062,z+.047)
   }
  }
  box(ink,.708,1.217,.144,.341,.237,.129,-.213)
  tag(.706,1.212,.239,.286,.123,fish?'6.50':'3.25','',2)
  for(const s of both)pipe(alloy,.032,-.995,.726,s*.291,-1.132,.812,s*.294)
  pipe(rubber,.046,-1.132,.812,-.294,-1.132,.812,.294)
 }
 function vending(hotDrinks){
  const paint=hotDrinks?red:teal
  box(ink,0,.949,0,.924,1.893,.702)
  box(paint,0,.962,0,.966,1.866,.679)
  for(const s of both){
   box(graphite,0,1.289,s*.356,.86,.989,.05)
   for(let i=0;i<4;i++){
    const y=.908+i*.199
    for(let j=0;j<5;j++){
     const x=-.286+.141*j
     round([teal,red,gold,ivory,enamel][(j+i)%5],x,y,s*.411,.087,.138)
     round(alloy,x,y+.074,s*.411,.084,.018)
     round(ivory,x,y-.016,s*.411,.088,.032)
    }
    glow(hotDrinks?amber:ice,0,y-.083,s*.436,.731,.015,.021)
   }
   piece(plane,glass,alloy,0,1.211,s*.47,.83,.895,1,0,s>0?0:P)
   tag(0,1.693,s*.412,.776,.203,hotDrinks?'COFFEE':'SODA',hotDrinks?'GROUND TODAY':'BOTTLED HERE',hotDrinks?0:1,s<0)
   box(ink,-.12,.53,s*.371,.497,.241,.067)
   box(graphite,0,.208,s*.361,.839,.198,.034)
   for(let j=0;j<6;j++)box(brushed,0,.13+j*.032,s*.383,.804,.009,.033)
   glow(mint,.291,.567,s*.368,.128,.111,.043)
   box(ink,.302,.429,s*.382,.196,.091,.028)
  }
  shiny(rubber,0,1.953,0,1.011,.106,.882)
  glow(hotDrinks?amber:mint,0,1.938,0,1.019,.031,.891)
 }
 function rack(open){
  const c=open?gold:red
  box(ink,0,.12,0,.656,.239,.443)
  box(c,0,.364,0,.247,.51,.233)
  box(c,0,.887,0,.761,.738,.54)
  for(const s of both){
   box(ink,0,.864,s*.278,.67,.586,.038)
   box(ivory,0,.875,s*.305,.542,.508,.037)
   tag(0,1.072,s*.329,.516,.092,'THE REACH','',3,s<0)
   tag(0,.957,s*.329,.5,.078,open?'FOG CLOSURES':'LOCK REOPENS','',3,s<0)
   box(brushed,-.1,.84,s*.33,.261,.104,.019)
   for(let i=0;i<4;i++)box(ink,.155,.79+i*.028,s*.332,.131,.011,.019)
   for(let i=0;i<5;i++)box(ink,0,.659+i*.027,s*.332,.451,.01,.015)
   piece(plane,glass,0x92a9ae,0,.896,s*.347,.66,.578,1,0,s<0?P:0)
   pipe(alloy,.023,-.21,.564,s*.351,.21,.564,s*.351)
  }
  shiny(graphite,0,1.285,0,.794,.109,.713,.069)
 }
 function bags(){
  for(let j=0;j<3;j++){
   const x=j*.281-.29,z=j%2?.184:-.108,d=j===2?.47:.394
   const c=j===1?graphite:ink
   ball(c,x,d*.505,z,d*.902,d,d*.763,.113*(j-1))
   ball(c,x+.029,d*.956,z,d*.448,d*.25,d*.257,.29)
   round(gold,x+.027,d*.877,z,.072,.024)
   for(let k=-1;k<2;k++)pipe(c,.016,x+k*.102,.271,z+.099,x+.03,d*.885,z)
  }
 }
 function bin(recycle){
  const c=recycle?teal:graphite
  box(ink,0,.436,0,.872,.793,.627)
  box(c,0,.482,0,.889,.677,.661)
  for(const s of both){
   round(ink,s*.386,.107,0,.203,.697,H,tire)
   tag(0,.57,s*.34,.591,.146,recycle?'GLASS':'WASTE','',1,s<0)
   // Small grease-pencil tags below the city sticker.
   for(let n=0;n<5;n++)pipe(ivory,.013,-.213+n*.063,.237,s*.344,-.142+n*.047,.389,s*.344)
   pipe(ivory,.014,-.22,.273,s*.345,.179,.314,s*.345)
  }
  box(rubber,0,.873,0,.976,.093,.768)
  box(c,0,.927,0,.894,.073,.707)
  box(ink,0,.962,.053,.508,.043,.286)
 }
 place('Rook courier',-22.91,-1,()=>cycle(false))
 place('North Post courier',22.91,1,()=>cycle(true))
 for(const side of both){
  place('Current locker',side*24.738,side,charger)
  place(side>0?'Bread cart':'Fish cart',side*13.934,side,()=>cart(side<0))
  place(side>0?'Cold dispenser':'Hot dispenser',-side*8.144,side,()=>vending(side<0))
  place('The Reach',-side*19.641,side,()=>rack(side>0))
  place('Refuse bags',side*.879,side,bags)
  place('Recycling locker',-side*23.411,side,()=>bin(side>0))
 }
 for(const {g,m,list} of rows.values()){
  const item=own(new T.InstancedMesh(g,m,list.length))
  item.name='Four / '+(m===lamp?'curb lights':'street details')
  list.forEach(([matrix,c],j)=>{item.setMatrixAt(j,matrix);item.setColorAt(j,c)})
  item.computeBoundingSphere();root.add(item)
 }
 rows.clear()
 const canvas=globalThis.document?.createElement?.('canvas')
 const W=320,B=96,C=4,N=Math.ceil(tiles.length/C)
 if(canvas){canvas.width=W*C;canvas.height=B*N}
 const ctx=canvas?.getContext('2d'),p=[],uv=[],idx=[]
 for(const [i,o] of tiles.entries()){
  const u=i%C,k=i/C|0
  if(ctx){
   ctx.save();ctx.translate(u*W,k*B)
   ctx.fillStyle=['#341a15','#083640','#882713','#e5d9b7'][o.palette];ctx.fillRect(0,0,W,B)
   ctx.fillStyle=['#ffd486','#98ffee','#fff6cd','#141215'][o.palette]
   ctx.textBaseline='middle';ctx.textAlign='center'
   ctx.font=o.palette===3?'bold 61px serif':'bold 52px sans-serif'
   ctx.fillText(o.text,W/2,o.sub?33:50,298)
   if(o.sub){ctx.font='bold 23px monospace';ctx.fillText(o.sub,W/2,74,287)}
   ctx.restore()
  }
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   const d=o.w*(a-.5)
   p.push(o.x+Math.cos(o.yaw)*d,o.y+o.h*(b-.5),o.z-Math.sin(o.yaw)*d)
   uv.push((u+.008+.984*a)/C,1-(k+.977-.954*b)/N)
  }
  const n=4*i;idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const g=own(new T.BufferGeometry()),m=own(new T.MeshBasicMaterial())
 if(ctx){const map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;m.map=map}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
 const labels=new T.Mesh(g,m);labels.name='Street presses and price boards';root.add(labels)
 // Keep the lightest trim on the wet paving and the contact points
 // dark under each tyre, caster and foot, without a shadow pass.
 const pixels=new Uint8Array(48*48*4),pos=[],suv=[],corners=[]
 for(let i=0;i<48*48;i++){
  const d=Math.hypot(((i%48)-23.5)/23.5,((i/48|0)-23.5)/23.5)
  pixels.set([3,5,8,Math.round(214*Math.max(0,1-d*d)**2)],4*i)
 }
 function contact(x,z,dx,dz){
  const i=pos.length/3
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   pos.push(x+(2*u-1)*dx,Y+.003,z-(2*v-1)*dz)
   suv.push(u,v)
  }
  corners.push(i,i+1,i+2,i,i+2,i+3)
 }
 for(const {name,x,z,solid} of objects){
  contact(x,z,(solid[1]-solid[0])*.72,Math.min(.75,(solid[3]-solid[2])*.97))
  if(name.endsWith('courier'))for(const s of both)contact(x+s*.751,z,.475,.238)
  if(name.endsWith('cart'))for(const s of both)for(const k of both)contact(x+s*.761,z+k*.349,.276,.179)
 }
 const contactMap=own(new T.DataTexture(pixels,48,48));contactMap.magFilter=T.LinearFilter;contactMap.minFilter=T.LinearFilter;contactMap.needsUpdate=true
 const shade=own(new T.MeshBasicMaterial({map:contactMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.1,polygonOffsetUnits:-1}))
 const patches=own(new T.BufferGeometry())
 patches.setAttribute('position',new T.Float32BufferAttribute(pos,3));patches.setAttribute('uv',new T.Float32BufferAttribute(suv,2));patches.setIndex(corners)
 const shadows=new T.Mesh(patches,shade);shadows.name='Footway occlusion';root.add(shadows)
 root.userData.objects=objects
 return {root,solids,dispose(){root.removeFromParent();for(const a of assets)a.dispose();assets.clear()}}
}
