import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Props with practical lights tied to the dialogue or line test. A second,
// softer emitter on the repeater shows the reflection on its metal cage.
export function details52(){
 const root=new T.Group(),assets=new Set(),keep=a=>(assets.add(a),a)
 root.name='West Pier / night service'
 const pi=Math.PI,half=pi/2,tau=pi*2,V=T.Vector3
 const box=keep(new RoundedBoxGeometry(1,1,1,1,.081)),ball=keep(new T.SphereGeometry(.5,12,9))
 const pipe=keep(new T.CylinderGeometry(.5,.5,1,26)),hoop=keep(new T.TorusGeometry(.471,.029,6,32))
 const metal=keep(new T.MeshStandardMaterial({roughness:.49,metalness:.21})),glass=keep(new T.MeshStandardMaterial({
  metalness:.2,roughness:.13,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide}))
 const enamel=0x234141,iron=0x344245,steel=0x93afa5,bakelite=0x1d1b20,amber=0xc57731,brass=0xc49a58,ivory=0xe4d5b4
 const batches=new Map(),temp=new T.Object3D(),tangent=new V(),up=new V(0,1,0)
 function group(name,x,y,z){
  const g=new T.Group();g.name=name;root.add(g);g.position.set(x,y,z);return g
 }
 const shop=group('Night Flowers / line two',1494.107,3.2215,20.117)
 const roof=group('West Exchange / rooftop repeater',1494.18,10.9,9.887)
 let anchor=shop
 function add(geom,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=metal){
  const k=[anchor.id,geom.id,m.id].join('/')
  if(!batches.has(k))batches.set(k,{items:[],geom,m,anchor})
  const batch=batches.get(k)
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  if(rx.isQuaternion)temp.quaternion.copy(rx)
  else temp.rotation.set(rx,ry,rz)
  temp.updateMatrix()
  batch.items.push([temp.matrix.clone(),new T.Color(c)])
 }
 const slab=(...a)=>add(box,...a),orb=(...a)=>add(ball,...a)
 const post=(c,x,y,z,d,h,...a)=>add(pipe,c,x,y,z,d,h,d,...a)
 const bead=(c,x,y,z,d,...a)=>add(hoop,c,x,y,z,d,d,d,...a)
 function rod(c,d,x,y,z,X,Y,Z){
  tangent.set(X-x,Y-y,Z-z)
  const h=tangent.length()
  post(c,(x+X)/2,(y+Y)/2,(z+Z)/2,d,h,temp.quaternion.setFromUnitVectors(up,tangent.normalize()))
 }
 function curve(c,r,pts){
  const g=keep(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new V(...v))),46,r,7,false))
  add(g,c,0,0,0,1,1,1)
 }
 function label(name,x,y,z,w,d,facing,paint){
  const canvas=typeof document==='undefined'?null:document.createElement('canvas')
  if(canvas){
   canvas.width=768;canvas.height=Math.round(768*d/w)
   paint(canvas.getContext('2d'),canvas.width,canvas.height)
  }
  const tex=canvas?keep(new T.CanvasTexture(canvas)):null
  if(tex){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4}
  const m=keep(new T.MeshBasicMaterial({map:tex,color:tex?0xffffff:ivory}))
  const f=new T.Mesh(keep(new T.PlaneGeometry(w,d)),m)
  f.name=name
  if(!facing)f.rotation.set(half,pi,0)
  f.position.set(x,y,z);anchor.add(f)
  return f
 }
 // The night trade changes with the account. Hang the notice above
 // eye level as well as on the front so Eli cannot obscure both copies.
 const notices={}
 for(const [outcome,legend,tone] of [['lease','DAY SALES ONLY','#8e3825'],['boat','CUTTINGS HELD','#186452'],['stay','CASH ONLY','#704a25']]){
  const sheet=group(legend,0,0,0)
  shop.add(sheet)
  notices[outcome]=sheet
  const front=label(legend,.078,-.485,-.632,1.779,.352,true,(g,w,h)=>{
   g.fillStyle=tone;g.fillRect(0,0,w,h)
   g.strokeStyle=g.fillStyle='#fae6c1';g.lineWidth=3;g.strokeRect(8,8,w-16,h-16)
   g.textAlign='center';g.font='bold 81px sans-serif'
   g.fillText(legend,w/2,h/2+27,w-62)
  })
  front.rotation.y=pi
  const top=front.clone();top.position.set(.08,1.11,.205)
  for(const sheetFace of [front,top])sheet.add(sheetFace)
  for(const side of [-1,1]){
   const wire=new T.Mesh(pipe,metal)
   wire.scale.set(.008,1.93,.008);wire.position.set(.08+side*.757,2.244,.207);sheet.add(wire)
  }
 }
 // On the existing stack of order slips. A wax pencil beside the stamp.
 slab(ivory,0,.054,0,.585,.004,.381)
 label('Order / night shift',0,.0564,0,.58,.377,false,(g,w,h)=>{
  g.fillStyle='#e6d7b9';g.fillRect(0,0,w,h)
  g.fillStyle='#163938';g.fillRect(18,20,w-36,95)
  g.fillStyle='#f1e0b7';g.font='bold 49px serif';g.fillText('NIGHT FLOWERS',44,82)
  g.font='bold 23px monospace';g.fillText('PIER   /   02',528,80)
  g.fillStyle='#907857';g.font='bold 24px monospace'
  for(let j=0;j<3;j++){g.fillText(['ADDRESS','ORDER','DELIVERY'][j],42,177+j*77);g.fillRect(39,195+j*77,w-78,2)}
  g.fillStyle='#133447';g.font='italic bold 45px serif'
  for(const [i,v] of ['8 ORCHARD RISE','ONE DAHLIA','HOLD FOR JUNE'].entries())g.fillText(v,245,181+i*77)
  g.translate(376,389);g.rotate(-.035)
  g.strokeStyle=g.fillStyle='#963b2d';g.lineWidth=4;g.strokeRect(-255,-33,510,65)
  g.font='bold 38px monospace';g.fillText('83   •   NOT COLLECTED',-234,12,468)
 })
 rod(amber,.016,-.189,.065,-.178,.106,.065,-.137)
 rod(bakelite,.008,.106,.065,-.137,.13,.065,-.134)
 rod(steel,.017,-.203,.065,-.18,-.184,.065,-.177)
 // Bakelite wall set on feet, a long handset and a pull-out bank of keys.
 const X=.508,Z=-.274
 slab(iron,X,.021,Z,.343,.033,.274)
 slab(enamel,X,.067,Z,.341,.091,.265,-.146)
 slab(bakelite,X,.115,Z+.079,.31,.066,.088)
 slab(brass,X,.109,Z-.041,.194,.01,.146,-.146)
 slab(bakelite,X,.117,Z-.041,.188,.012,.142,-.146)
 for(let j=0;j<3;j++)for(let i=0;i<4;i++){
  const a=X+(i-1.5)*.044,b=Z-.086+j*.044,h=.127+j*.0065
  post(i===0?0xba452d:ivory,a,h,b,.033,.015,-.146)
  post(iron,a,h+.008,b-.001,.007,.001,-.146)
 }
 for(const s of [-1,1]){
  const x=X+s*.129
  slab(brass,x,.158,Z+.079,.036,.054,.049)
  post(bakelite,x,.197,Z+.064,.096,.083,-.31,0,s*.19)
  bead(brass,x,.172,Z+.071,.094,half)
  post(iron,x,.153,Z+.077,.091,.014,-.31,0,s*.19)
  slab(brass,X+s*.139,.106,Z-.055,.018,.009,.111,-.146)
 }
 curve(bakelite,.026,[[X-.126,.213,Z+.05],[X-.081,.234,Z+.057],[X+.085,.234,Z+.057],[X+.127,.213,Z+.05]])
 curve(bakelite,.005,[[X+.16,.195,Z+.068],[X+.215,.073,Z+.08],[X+.212,.018,Z-.062],
   [X+.201,.011,-.511],[X+.197,-.026,-.564],[X+.177,-.278,-.583],[X+.144,-.316,-.585],
   [X+.128,-.061,-.579],[X+.124,.011,-.537],[X+.12,.018,-.441],[X+.1,.041,Z-.13]])
 const lamp=keep(new T.MeshBasicMaterial({color:0xff8035,toneMapped:false}))
 post(0xffffff,X-.125,.11,Z-.065,.029,.012,-.146,0,0,lamp)
 // Apricot dahlia. Overlapping whorls around a sloping head.
 const px=-.465,pz=-.258
 post(0x9bd8d6,px,.112,pz,.111,.221,0,0,0,glass)
 post(0x5ebac5,px,.064,pz,.104,.117,0,0,0,glass)
 for(const y of [.011,.018,.124,.218])bead(0xa4d1ce,px,y,pz,.114,half,0,0,glass)
 const fx=px+.062,fz=pz+.011
 curve(0x38694c,.004,[[px-.036,.011,pz],[px+.011,.219,pz],[fx+.007,.343,fz],[fx,.414,fz]])
 rod(0x45623a,.003,fx-.029,.269,fz-.005,fx+.026,.304,fz)
 rod(0x45623a,.003,fx-.023,.269,fz-.005,fx+.008,.335,fz)
 rod(0x45623a,.003,fx,.296,fz,fx-.023,.331,fz)
 orb(0x547246,fx+.034,.304,fz,.033,.125,.009,0,.65,-.94)
 orb(0x465f42,fx-.025,.324,fz,.035,.093,.01,-.63,.1,.86)
 const head=new T.Quaternion().setFromEuler(new T.Euler(-.913,.21,-.159))
 const petal=new V(),stem=new V(fx,.418,fz)
 for(let j=0;j<6;j++)for(let i=0;i<23-j*3;i++){
  const a=tau*i/(23-j*3)+.43*j,r=.058-j*.01,h=.007*j+.002*Math.sin(i*41+j*3)
  const petals=[0xc96232,0xf49246,0xffb067,0xffbf72,0xf99722,0xec7316]
  petal.set(r*Math.sin(a),h,r*Math.cos(a)).applyQuaternion(head).add(stem)
  const axis=new T.Quaternion().setFromEuler(new T.Euler(.36-j*.243,a,.119,'YXZ')).premultiply(head)
  orb(petals[j],petal.x,petal.y,petal.z,.023-.002*j,.014,.068-.006*j,axis)
 }
 // Recessed counter rollers are held at 0001.
 anchor=group('Eddie / pulse counter',1494.38,6.5,17.05)
 for(let j=0;j<4;j++){
  label('Pulse drum '+j,-.49+.049*j,1.118,.598,.044,.063,true,(g,w,h)=>{
   g.fillStyle='#102126';g.fillRect(0,0,w,h)
   g.fillStyle='#bedec4';g.textAlign='center';g.font='bold 831px monospace'
   g.fillText(j===3?'1':'0',w/2,h*.776)
  })
 }

 // Clamp a signal repeater to the roof parapet. Its lamp, halo and
 // bounce all follow the audio envelope instead of the street beacons.
 anchor=roof
 post(iron,0,.612,0,.109,1.226)
 for(const y of [.08,.561,1.057,1.127])post(steel,0,y,0,.131,.044)
 slab(enamel,0,1.211,0,.468,.279,.254)
 slab(iron,0,1.209,.118,.454,.249,.046)
 slab(brass,0,1.21,.142,.404,.179,.009)
 label('Repeater / line test',0,1.211,.147,.384,.162,true,(g,w,h)=>{
  g.fillStyle='#193030';g.fillRect(0,0,w,h)
  g.fillStyle='#ebc37a';g.font='bold 106px sans-serif';g.fillText('LINE TEST',101,149)
  for(let i=0;i<3;i++)g.fillRect(104+137*i,207,i===2?283:79,30)
 })
 for(const s of [-1,1])for(const k of [-1,1])post(steel,.212*s,1.211+.099*k,.145,.019,.015,half)
 for(const y of [1.356,1.393,1.728])post(iron,0,y,0,.338,.041)
 post(amber,0,1.699,0,.314,.017)
 const glow=keep(new T.MeshBasicMaterial({color:0xffaa38,toneMapped:false}))
 post(0xffffff,0,1.546,0,.226,.263,0,0,0,glow)
 post(0xffbf79,0,1.546,0,.256,.294,0,0,0,glass)
 for(let i=0;i<9;i++)bead(0xf8a321,0,1.429+i*.028,0,.257,half,0,0,glass)
 for(let i=0;i<9;i++){
  const a=i/9*tau
  post(iron,.147*Math.sin(a),1.55,.147*Math.cos(a),.011,.311)
 }
 const bounce=new T.PointLight(0xff8931,0,2.76,1.75)
 bounce.position.set(0,1.535,.223);roof.add(bounce)
 const N=64,buf=new Uint8Array(N*N*4)
 for(let j=0;j<N*N;j++){
  const d=Math.hypot((j%N+.5)/N-.5,(Math.floor(j/N)+.5)/N-.5)
  buf.set([255,159,56,Math.round(215*Math.exp(-18*d*d)*Math.max(0,1-2*d))],4*j)
 }
 const tex=keep(new T.DataTexture(buf,N,N));tex.needsUpdate=true;tex.magFilter=T.LinearFilter
 const halo=new T.Sprite(keep(new T.SpriteMaterial({map:tex,transparent:true,toneMapped:false,blending:T.AdditiveBlending,depthWrite:false})))
 halo.position.set(0,1.546,.174);halo.scale.setScalar(1.14);roof.add(halo)
 // A carbon on the canal face of the lamp. The folded corner covers
 // the first two digits. Keep the lampside unreadable until the return.
 const note=group('Repeater / carbon',0,0,0)
 roof.add(note)
 anchor=note
 const carbon=label('Copy / 09',0,1.214,-.131,.369,.218,true,(g,w,h)=>{
  g.fillStyle='#e1d5b6';g.fillRect(0,0,w,h)
  g.fillStyle='#183354';g.font='bold 46px monospace'
  g.fillText('PIER   /   CARBON    02',46,87)
  g.fillRect(44,105,w-88,4)
  g.font='39px monospace';g.fillText('EXCHANGE    •    NIGHT SHIFT',45,167)
  g.font='bold 78px monospace';g.fillText('36   10   08',52,257)
  g.font='bold 42px monospace';g.fillText('CREW',53,384)
  g.font='bold 96px monospace';g.fillText('09',549,399)
 })
 carbon.rotation.y=pi
 const flapShape=new T.Shape()
 flapShape.moveTo(-.066,-.041);flapShape.lineTo(-.055,.028);flapShape.lineTo(.043,.038)
 flapShape.lineTo(.065,.023);flapShape.lineTo(.065,-.041);flapShape.closePath()
 const crease=keep(new T.ShapeGeometry(flapShape))
 for(let j=0;j<2;j++){
  const flap=new T.Mesh(crease,keep(new T.MeshBasicMaterial({color:j?0xd3c69f:0x8d815f})))
  flap.rotation.y=pi;flap.position.set(.002+j*.002,1.147+j*.003,-.135-j*.003);anchor.add(flap)
 }
 const creaseMark=new T.Mesh(keep(new T.PlaneGeometry(.099,.002)),keep(new T.MeshBasicMaterial({color:0xf1e4c2})))
 creaseMark.position.set(.006,1.181,-.139);creaseMark.rotation.set(0,pi,.098);anchor.add(creaseMark)
 for(const s of [-1,1])slab(0xbdab87,.154*s,1.313,-.134,.082,.032,.007,0,0,.331*s)
 // Two sizes of drying boot print in the lee of the aerial.
 anchor=roof
 for(const [u,scale] of [[.046,1],[-.546,.649]])for(const side of [-1,1]){
  const x=u+side*.133*scale,z=1.044+side*.071
  const ink=scale===1?0x8c7964:0x98876c
  orb(ink,x,.018,z+.077*scale,.105*scale,.002,.125*scale)
  for(let i=0;i<6;i++)for(const s of [-1,1]){
   const a=i*.023
   slab(ink,x+s*.029*scale,.018,z-a*scale,.058*scale,.003,.016*scale,0,.27*s)
  }
  orb(ink,x,.018,z-.124*scale,.096*scale,.003,.068*scale)
 }
 // Orchard Rise occupies the empty front strip of the warehouse roof
 // opposite the exchange. Eleven nursery windows answer in sequence.
 anchor=group('Orchard Rise / glasshouse',1474.912,22.197,-44.721)
 slab(iron,0,.104,-1.866,18.486,.267,4.723)
 slab(enamel,0,.379,-1.856,18.132,.451,4.011)
 slab(iron,0,1.717,-1.923,17.976,2.778,3.753)
 slab(steel,0,3.027,-1.862,18.43,.279,4.422)
 slab(enamel,0,3.342,-1.961,17.941,.382,4.042)
 slab(iron,0,3.59,-1.955,18.444,.171,4.383)
 const windows=keep(new T.InstancedMesh(box,keep(new T.MeshBasicMaterial()),11))
 windows.name='Orchard Rise / eleven answering windows';anchor.add(windows)
 for(let i=0;i<11;i++){
  const x=(i-5)*1.59
  temp.position.set(x,1.691,.007);temp.scale.set(1.435,2.213,.082);temp.rotation.set(0,0,0);temp.updateMatrix()
  windows.setMatrixAt(i,temp.matrix)
  slab(iron,x,2.24,.068,1.449,.056,.055)
  slab(iron,x-.68,1.707,.072,.057,2.219,.068)
  slab(iron,x,.549,.12,1.482,.133,.281)
  const s=i%2?1:-1
  slab(0x673d2b,x+.29*s,.824,.149,.383,.476,.317)
  rod(0x292829,.062,x+.29*s,1.035,.136,x+.141*s,1.786,.114)
  for(let j=0;j<6;j++){
   const a=i*1.13+j*2.242,h=1.731+.511*Math.sin(a)+.023*i
   const tip=x+.114*s+.366*Math.cos(a),k=.2*Math.sin(i+j*3)
   rod(0x292829,.029,x+.188*s,1.332,.147,tip,h,.152)
   orb(j%2?0x36422e:0x283534,tip,h,.157,.247+k*.27,.298+k*.74,.108,0,0,a)
   orb(0x3d492e,tip+k,h+.067,.151,.134,.213,.128,0,0,1-a)
  }
 }
 for(const s of [-1,1])slab(amber,8.926*s,1.679,.193,.191,2.844,.346)
 label('Nursery / address',0,.213,.503,7.212,.854,true,(g,w,h)=>{
  g.fillStyle='#152f38';g.fillRect(0,0,w,h)
  g.fillStyle='#ffda8a';g.font='bold 66px sans-serif';g.textAlign='center';g.fillText('8   /   ORCHARD RISE',w/2,69,w-51)
 })
 let lastCount=-1
 const color=new T.Color()
 for(const {items,geom,m,anchor:p} of batches.values()){
  const batch=keep(new T.InstancedMesh(geom,m,items.length))
  items.forEach(([matrix,c],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,c)})
  p.add(batch)
 }
 batches.clear()
 function update(t,pulse,active,outcome,state={},beat='',clock=0){
  for(const id in notices)notices[id].visible=outcome===id
  note.visible=!!outcome
  const count=beat==='roofreply'?Math.min(11,1+Math.floor(clock/.185)):
   (state?.roof||['birds','trees','motors','reason','two','wait','name','nights','twoNights'].includes(beat))&&outcome!=='boat'?11:0
  if(count!==lastCount){
   for(let i=0;i<11;i++)windows.setColorAt(i,color.set(i<count?(i%2?0xffc975:0xffa550):0x243439).multiplyScalar(i<count?2.16:1))
   windows.instanceColor.needsUpdate=true;lastCount=count
  }
  lamp.color.set(0xff7e2d).multiplyScalar(active?1.42+.68*Math.cos(t*7):.16)
  glow.color.set(0xffbb54).multiplyScalar(.074+3.1*pulse)
  bounce.intensity=pulse*.315
  halo.material.opacity=pulse*.73
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const o of assets)o.dispose()
  assets.clear()
 }
 update(0,0,false)
 return {root,update,dispose}
}
