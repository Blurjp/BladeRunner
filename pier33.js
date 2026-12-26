// West Pier / Unit Seven. The shelf is a physical sliding partition with
// one live collision proxy. Local canvas artwork and meters are reproducible.
function pier33(){
 const root=new T.Group()
 root.name='West Pier / Unit Seven'
 const pi=Math.PI,hp=pi/2,TAU=pi*2
 const trim=0xe4a053,key=0xffae57,rim=0x75edeb,panel=0x5b3027,base=0x1a2b34,oak=0x83482e
 const walls=[],spots=[],updates=[],owned=[],own=o=>(owned.push(o),o)
 let seed=507927
 function rnd(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 const iron=0x31353a,ebony=0x151c24,bronze=0xb67f4d,alloy=0xa5b5c2,paper=0xf4e4c9
 const mat=(name,opts,ctor=T.MeshStandardMaterial)=>{
  const m=own(new ctor({vertexColors:true,...opts}));m.name=name;return m
 }
 function canvas(w,h,fn){
  const el=document.createElement('canvas');el.width=w;el.height=h
  fn(el.getContext('2d'),w,h)
  const m=own(new T.CanvasTexture(el));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
 }
 const grain=canvas(256,256,(p,w,h)=>{
  p.fillStyle='#f7f5f2';p.fillRect(0,0,w,h)
  for(let n=0;n<800;n++){
   p.fillStyle='rgba(70,48,38,'+(.04+rnd()*.12)+')'
   p.fillRect(rnd()*w,rnd()*h,.4+rnd(),4+rnd()*190)
  }
 })
 const fabric=canvas(128,128,(p,w,h)=>{
  const d=p.createImageData(w,h)
  for(let n=0;n<w*h;n++){
   let t=192+36*rnd()+15*(n%2)+12*((n>>7)%2)
   d.data.set([t,t,t,255],n*4)
  }
  p.putImageData(d,0,0)
 })
 fabric.wrapS=fabric.wrapT=T.RepeatWrapping
 const pool=canvas(128,128,(p,w,h)=>{
  const c=p.createRadialGradient(64,64,0,64,64,64)
  for(const [u,a] of [[0,.93],[.35,.61],[.67,.19],[1,0]])c.addColorStop(u,'rgba(255,255,255,'+a+')')
  p.fillStyle=c;p.fillRect(0,0,w,h)
 })
 let atlas
 const signs=canvas(2048,2048,p=>{atlas=p;p.fillStyle='#0d171e';p.fillRect(0,0,2048,2048)})
 let signN=0
 const coat=mat('Satin enamel',{roughness:.43,metalness:.11})
 const soft=mat('Woven wool',{map:fabric,bumpMap:fabric,bumpScale:.004,roughness:.9})
 const wood=mat('Lacquered veneer',{metalness:.075,map:grain,roughness:.32,bumpMap:grain,bumpScale:.002})
 const metal=mat('Brushed alloy',{metalness:.71,roughness:.3})
 const tile=mat('Polished terrazzo',{roughness:.21,metalness:.24})
 const glass=mat('Smoked glass',{metalness:.28,roughness:.13,opacity:.195,transparent:true,depthWrite:false,side:T.DoubleSide})
 const light=mat('Lamps',{},T.MeshBasicMaterial)
 const type=mat('Letterpress',{map:signs},T.MeshBasicMaterial)
 const smear=mat('Bounce',{map:pool,depthWrite:false,transparent:true,blending:T.AdditiveBlending},T.MeshBasicMaterial)
 const shadow=mat('Contact',{map:pool,depthWrite:false,opacity:.83,transparent:true},T.MeshBasicMaterial)
 const volume=mat('Window shafts',{map:pool,opacity:.18,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending},T.MeshBasicMaterial)
 const shape=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,20),new T.SphereGeometry(.5,16,10),new T.TorusGeometry(.46,.04,8,36),new T.PlaneGeometry(),new T.BoxGeometry(1,1,1,3,3,3),new T.CylinderGeometry(.34,.5,1,24),new T.CylinderGeometry(.5,.16,1,24)]
 {
  const {position:p,normal:n}=shape[5].attributes,v=new T.Vector3(),b=new T.Vector3()
  for(let k=0;k<p.count;k++){
   v.fromBufferAttribute(p,k)
   for(const a of ['x','y','z'])v[a]=Math.sign(v[a])*(Math.abs(v[a])>.42?.5:.39)
   b.copy(v).clampScalar(-.39,.39);v.sub(b).normalize()
   n.setXYZ(k,v.x,v.y,v.z);b.addScaledVector(v,.11);p.setXYZ(k,b.x,b.y,b.z)
  }
 }
 const ob=new T.Object3D(),c=new T.Color(),pt=new T.Vector3(),norm=new T.Matrix3(),bins=new Map()
 let target=root,section='Envelope',transform=new T.Matrix4()
 function local(x,y,z,ry,fn,rx=0){
  const p=transform
  transform=p.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0,'YXZ')).setPosition(x,y,z))
  fn();transform=p
 }
 function moving(name,x,y,z,fn,update){
  const q=new T.Group(),t=target,m=transform
  q.name=name;q.position.set(x,y,z).applyMatrix4(m);q.quaternion.setFromRotationMatrix(m)
  t.add(q);target=q;transform=new T.Matrix4();fn();transform=m;target=t
  updates.push((...args)=>update(q,...args))
 }
 function part(k,x,y,z,w,h,d,col,m=coat,rx=0,ry=0,rz=0,gain=1,rect=null){
  const g=shape[k],at=g.attributes
  ob.position.set(x,y,z);ob.rotation.set(rx,ry,rz,'YXZ');ob.scale.set(w,h,d);ob.updateMatrix()
  ob.matrix.premultiply(transform);norm.getNormalMatrix(ob.matrix)
  const tag=target.id+' / '+section+' / '+m.name
  if(!bins.has(tag))bins.set(tag,{m,section,target,P:[],N:[],C:[],U:[],I:[]})
  const {P,N,C,U,I}=bins.get(tag),j=P.length/3
  c.setHex(col).multiplyScalar(gain)
  for(let a=0;a<at.position.count;a++){
   pt.fromBufferAttribute(at.position,a).applyMatrix4(ob.matrix);P.push(pt.x,pt.y,pt.z)
   pt.fromBufferAttribute(at.normal,a).applyNormalMatrix(norm);N.push(pt.x,pt.y,pt.z)
   C.push(c.r,c.g,c.b)
   const u=at.uv.getX(a),v=at.uv.getY(a)
   if(rect)U.push(rect[0]+u*rect[2],rect[1]+v*rect[3])
   else U.push(u,v)
  }
  for(const a of g.index.array)I.push(j+a)
 }
 const box=(...v)=>part(0,...v),cyl=(...v)=>part(1,...v),oval=(...v)=>part(2,...v)
 const ring=(...v)=>part(3,...v),round=(...v)=>part(5,...v),cone=(...v)=>part(6,...v)
 const led=(x,y,z,w,h,d,col=key,g=3,ry=0)=>box(x,y,z,w,h,d,col,light,0,ry,0,g)
 function label(x,y,z,w,h,text,col='#f6d59c',ry=0,rx=0,bg='#102027'){
  const id=signN++,px=id%4*512,py=(id>>2)*128
  if(id>=64)throw Error('Label atlas full')
  const p=atlas
  p.save();p.translate(px,py);p.fillStyle=bg;p.fillRect(0,0,512,128)
  p.fillStyle=col;p.font='bold 72px sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(text,256,67,466);p.restore()
  part(4,x,y,z,w,h,1,0xffffff,type,rx,ry,0,1,[(px+5)/2048,1-(py+123)/2048,502/2048,118/2048])
 }
 function block(x,z,w,d){walls.push([x,z,w/2,d/2])}
 function clue(x,z,y,d=1.5){spots.push({x,z:z+d,lookX:x,lookY:y,lookZ:z})}
 function floor(x,z,w,d,col=0x000000,pow=1,y=.01){
  part(4,x,y,z,w,d,1,col,col?smear:shadow,-hp,0,0,pow)
 }
 function lamp(x,y,z,color,power,reach,focus=-1){
  const l=new T.PointLight(color,power,reach,2);l.position.set(x,y,z).applyMatrix4(transform);root.add(l)
  l.name='Relay / Practical '+focus
  updates.push((t,f)=>l.intensity=power*(1+.022*Math.sin(t*2.1+x)+(focus!==-1&&focus===f?.62:0)))
 }
 function table(x,z,w,d,y=1.0,col=oak){
  block(x,z,w,d)
  floor(x,z,w*1.72,d*2.1)
  box(x,y-.054,z,w,.108,d,col,wood)
  box(x,y-.144,z,w-.11,.088,d-.08,ebony)
  for(let t of [-1,1]){
   for(let u of [-1,1])cyl(x+t*(w*.5-.12),y*.48,z+u*(d*.5-.1),.06,y*.96,.06,trim,metal)
   box(x+t*(w*.5-.12),.114,z,.054,.035,d-.16,trim,metal)
  }
 }
 // The same skyline is printed on the lobby keepsake and the cards in the press.
 const print=canvas(1024,608,(a,w,h)=>{
  const g=a.createLinearGradient(0,0,0,h)
  for(const [t,c] of [[0,'#0e2d37'],[.58,'#4b9290'],[.82,'#e2a163'],[1,'#0a1523']])g.addColorStop(t,c)
  a.fillStyle=g;a.fillRect(0,0,w,h)
  a.fillStyle='#ffc66a';a.beginPath();a.arc(676,251,173,0,TAU);a.fill()
  for(let j=0;j<4;j++){
   let x=0
   while(x<w){
    const H=44+rnd()**2*247+j*13,W=17+rnd()*52,y=433-H+j*26
    a.fillStyle=['#557f7a','#37616a','#234452','#102b39'][j]
    a.fillRect(x,y,W,H)
    if(rnd()>.5)a.fillRect(x+W*.3,y-17,W*.4,21)
    if(rnd()>.48)a.fillRect(x+W*.3,y-64,2,70)
    const c=['#d78a49','#f7bb6c','#9ce0e4']
    for(let yy=y+8;yy<y+H-6;yy+=10){
     a.fillStyle=c[Math.floor(rnd()*3)]
     if(rnd()>.58)a.fillRect(x+4,yy,W*.7,2)
    }
    x+=W
   }
  }
  a.fillStyle='#142532';a.fillRect(0,467,w,h-467)
  for(let j=0;j<220;j++){
   a.fillStyle=j%3?'#36515a':'#b37944'
   a.fillRect(rnd()*w,467+rnd()*78,1+rnd()*75,1+rnd())
  }
  a.fillStyle='#ffe5b6';a.textAlign='left';a.font='bold 78px serif';a.fillText('WEST PIER',37,99)
  a.font='21px sans-serif';a.fillText('S O U T H    P O R T      /      0 6',42,143)
  a.font='20px monospace';a.fillText('W I S H   Y O U   W E R E   H E R E',41,578)
  a.fillStyle='#fff1b7';a.fillRect(26,29,w-52,3);a.fillRect(26,592,w-52,3)
  for(let f=0;f<8900;f++){
   a.fillStyle=f%2?'#290c1118':'#fff3a42a'
   a.fillRect(rnd()*w,rnd()*h,1.85,2.3)
  }
 })
 const postcard=mat('Sixth pier print',{map:print},T.MeshBasicMaterial)
 const jade=0x22585b,red=0x9d3b2f,sand=0xcd8d56,pewter=0x638485
 const worn=canvas(128,128,(a,w,h)=>{
  a.fillStyle='#f8f2eb';a.fillRect(0,0,w,h)
  for(let f=0;f<2400;f++){
   a.fillStyle=f%4?'#4b1c1217':'#2e3c4618'
   a.fillRect(rnd()*w,rnd()*h,1+rnd()*4,.33+rnd())
  }
 })
 const copper=mat('Tarnished copper',{metalness:.55,roughness:.32,map:worn,bumpMap:worn,bumpScale:.005})
 function framed(x,y,z,w,h,ry=0){
  local(x,y,z,ry,()=>{
   box(0,0,0,w+.149,h+.149,.061,ebony,wood)
   box(0,0,.038,w+.08,h+.08,.024,trim,metal)
   part(4,0,0,.051,w,h,1,0xf5e7ce,postcard)
  })
 }
 function cord(x,z,beamY,d,color){
  const sway=4.61-beamY
  cyl(x,beamY+sway/2,z,.023,sway,.023,ebony,metal)
  cyl(x,beamY+.075,z,.16,.17,.16,bronze,metal)
  cone(x,beamY-.08,z,d,.25,d,iron,metal)
  cyl(x,beamY-.202,z,d+.015,.029,d+.015,trim,metal)
  cyl(x,beamY-.222,z,d*.83,.02,d*.83,color,light,0,0,0,2.95)
  part(4,x,beamY-.21,z,2*d,d,1,color,volume)
 }
 function drawer(x,y,z,w,h,d,c=panel){
  box(x,y,z,w,h,d,c,wood)
  box(x,y,z+d/2+.014,w-.04,h-.043,.029,oak,wood)
  box(x,y+.01,z+d/2+.061,w*.24,.04,.067,bronze,metal)
 }
 function stack(x,y,z,w,h,d,color=paper){
  box(x,y+h/2,z,w,h,d,color)
  for(let j=0;j<4;j++)box(x+.013*rnd(),y+h*(j+1)/5,z,w+.008,.004,d+.011,0xbda685)
  part(4,x,y+h+.002,z,w-.009,d-.012,1,0xfdf2d9,postcard,-hp)
 }
 // Continuous pavement, slatted ceiling and panelled walls.
 box(0,-.109,0,18,.18,16,base)
 for(let j=0;j<18;j++)for(let k=0;k<8;k++){
  const x=-8.5+j,z=-7+2*k
  box(x,-.014,z,.991,.028,1.991,k<4?0x2d3c43:j>10?0x375552:j%3?0x42292a:0x4d3029,k<4?tile:j>10?tile:wood)
  if(k>=4&&j>10)for(let t of [-1,1])box(x,.003,z+t*.5,.103,.009,.103,bronze,metal,0,pi/4)
 }
 box(0,4.727,0,18,.046,16,iron)
 for(let j=-9;j<=9;j++){
  const x=j*.96
  box(x,4.617,0,.89,.128,15.97,x>1.7?jade:0x382a2c,wood)
  box(x,4.514,0,.082,.126,15.98,ebony,metal)
  if(j%3===0){
   led(x,4.445,3.76,.024,.02,8.16,j>0?rim:key,1.78)
   box(x,4.341,-4.05,.097,.116,7.65,bronze,copper)
  }
 }
 for(const sign of [-1,1]){
  box(9*sign,2.361,0,.108,4.72,16,base)
  box(5.54*sign,2.361,8,6.99,4.72,.128,panel,wood)
  box(2.077*sign,1.97,7.93,.073,3.94,.121,trim,metal)
  led(2.13*sign,1.97,7.867,.024,3.94,.029,key,1.25)
  for(let j=0;j<16;j++){
   let z=-7.5+j
   box(8.909*sign,2.39,z,.087,4.58,.96,z<-.9?iron:sign<0?panel:jade,z<-.9?coat:wood)
   box(8.843*sign,2.22,z,.053,4.38,.029,bronze,metal)
  }
  for(let j=0;j<7;j++){
   const x=(2.5+j)*sign
   box(x,2.17,7.912,.977,4.3,.086,sign<0?jade:panel,wood)
   box(x+.477*sign,2.157,7.851,.026,4.19,.034,bronze,metal)
  }
  for(let h of [.2,1.155,3.96]){
   box(8.809*sign,h,0,.086,.089,15.95,bronze,copper)
   box(5.55*sign,h,7.826,6.85,.083,.063,trim,metal)
  }
  led(sign*8.774,3.9,0,.027,.033,15.88,sign<0?key:rim,1.64)
 }
 box(0,4.322,7.939,4.09,.76,.136,iron)
 label(0,4.143,7.866,1.57,.29,'EXIT    06','#a0ffed',pi)
 box(0,2.34,-8,18,4.72,.12,base)
 // Main wall. The concealed door slides behind the galley side.
 for(const sign of [-1,1]){
  box(5.15*sign,2.34,-.96,7.7,4.68,.22,sign<0?panel:jade,wood)
  block(5.15*sign,-.96,7.7,.29)
  for(let n=0;n<10;n++){
   const x=sign*(1.652+.755*n)
   box(x,1.755,-.83,.71,3.41,.052,sign<0?panel:jade,wood)
   box(x+.34*sign,1.755,-.788,.029,3.41,.036,bronze,metal)
  }
  box(1.31*sign,1.805,-.781,.078,3.61,.51,ebony,wood)
  box(1.31*sign,1.726,-.519,.036,3.45,.041,trim,metal)
  led(1.305*sign,3.834,-.751,.039,.37,.044,rim,2)
 }
 box(0,4.06,-.94,18,1.049,.31,ebony,wood)
 box(0,3.54,-.728,18,.12,.391,bronze,copper)
 led(0,3.468,-.527,18,.037,.027,key,1.96)
 // Fluted glass separates the kitchen from the public lobby.
 for(const [z,d] of [[.086,1.756],[6.87,2.21]]){
  box(1.91,1.652,z,.084,3.304,d,jade,glass)
  block(1.91,z,.12,d)
  for(let k=0;k<17;k++)box(1.908,1.652,z+(k/16-.5)*d,.06,3.3,.026,k%4===0?bronze:pewter,k%4===0?metal:glass)
  box(1.91,.37,z,.151,.74,d,bronze,copper)
 }
 box(1.91,4.023,3.559,.2,1.34,8.81,jade)
 led(1.91,3.332,3.559,.22,.029,8.81,rim,1.43)
 for(const z of [.94,5.75]){
  box(1.91,1.706,z,.21,3.412,.22,panel,wood)
  block(1.91,z,.232,.232)
 }
 // Books are grouped on a moving panel. The aperture stays unblocked aft.
 const closedGate=[0,-.84,1.293,.37]
 walls.push(closedGate)
 let openAt=null,firstStep=true
 moving('Parcel case',0,0,-.91,()=>{
  box(0,1.744,0,2.56,3.488,.111,panel,wood)
  for(let i=0;i<7;i++){
   const y=.119+.484*i
   box(0,y,.154,2.56,.069,.361,oak,wood)
   box(0,y,.342,2.56,.032,.016,bronze,copper)
   if(i===6)continue
   let x=-1.15
   while(x<1.068){
    const w=.056+rnd()*.114,h=.22+rnd()*.191,c=[0x6d3633,0x3a6261,0x2a303d,0xcab594,0x975a37,0x254344][Math.floor(6*rnd())]
    box(x+w/2,y+.04+h/2,.169,w-.009,h,.23,c,soft)
    if(rnd()>.3)box(x+w/2,y+.09,.286,w*.81,.013,.008,trim,metal)
    x+=w
   }
  }
  box(0,3.248,.145,2.54,.256,.342,base,wood)
  label(0,3.247,.321,1.17,.169,'POSTAL LIBRARY','#efca93')
 },(q,t,f,unlocked)=>{
  if(unlocked){
   if(openAt===null){
    openAt=firstStep?t-1.05:t
    const n=walls.indexOf(closedGate)
    if(n>=0)walls.splice(n,1)
   }
  }else if(openAt!==null){openAt=null;walls.push(closedGate)}
  const k=openAt===null?0:Math.max(0,Math.min(1,(t-openAt)/1.05))
  const w=k*k*(3-2*k)
  q.position.x=2.716*w
  q.visible=k<1
 })
 // Gold dial inset above a faded oak bookshelf.
 cyl(0,4.005,-.693,.855,.161,.855,trim,copper,hp)
 cyl(0,4.005,-.607,.787,.032,.787,0x17282c,coat,hp)
 ring(0,4.005,-.57,.77,.77,.27,key,light,0,0,0,1.89)
 for(let j=0;j<12;j++){
  const a=j*TAU/12
  box(.289*Math.sin(a),4.005+.289*Math.cos(a),-.57,.013,.066,.018,paper,light,0,0,-a)
 }
 moving('Slow hand',0,4.005,-.54,()=>box(0,.086,0,.029,.182,.019,0xffce81,light),(o,t)=>{o.rotation.z=-1-t/43200*TAU})
 moving('Fast hand',0,4.005,-.52,()=>box(0,.13,0,.013,.283,.019,0xfdf7da,light),(o,t)=>{o.rotation.z=.19-t/3600*TAU})

 // Reception. Number seven is the only door that has recently been polished.
 section='The letter hall'
 const staff=[
  {x:-3.7,z:2.3,approach:[-2.2,2.72]},
  {x:7.36,z:4.07,approach:[6.42,4.88]},
  {x:3.67,z:-4.32,approach:[2.63,-3.55]}
 ]
 for(const s of staff)floor(s.x,s.z,.94,.81,0x000000,.88)
 clue(-5.44,-.12,1.524,1.72)
 const patina=[0x8c5237,0x78503c,0x624332,0x926f4d,0x705345]
 local(-5.44,0,0,0,()=>{
  box(.575,1.427,-.543,5.305,2.854,.501,ebony,wood)
  box(.575,1.476,-.305,4.913,2.328,.119,bronze,copper)
  block(-4.865,-.403,5.364,1.083)
  label(.575,2.986,-.723,3.907,.414,'WEST PIER    /    UNIT SEVEN','#efcb91',0,0,'#1b2928')
  led(.575,2.775,-.214,4.778,.028,.075,key,2.09)
  for(let i=0;i<12;i++){
   let x=(i%4-1)*1.151,y=2.21-.699*Math.floor(i/4)
   const num=i===5?7:i===6?6:i+1
   const shine=num===7
   const col=shine?0xe89655:patina[(i*7)%5]
   box(x,y,-.203,1.102,.661,.189,0x372325,wood)
   box(x,y,-.103,1.064,.627,.041,col,copper)
   for(const side of [-1,1]){
    box(x+side*.499,y,-.071,.014,.578,.016,bronze,metal)
    box(x,y+side*.278,-.071,.987,.014,.016,bronze,metal)
    for(const t of [-1,1])cyl(x+side*.464,y+t*.239,-.062,.036,.012,.036,alloy,metal,hp)
    for(const t of [-1,1])cyl(x-.541,y+t*.177,-.084,.078,.102,.078,ebony,metal)
   }
   box(x,y+.113,-.073,.79,.08,.03,ebony)
   box(x,y+.152,-.032,.815,.029,.112,trim,copper,.105)
   if(i===1||shine||i===10){
    local(x,y+.09,-.012,0,()=>{
     box(0,0,.144,.498,.012,.304,shine?paper:0xaca797)
     for(let j=0;j<3;j++)box(-.061,.01,.205+.018*j,.162-.031*j,.005,.005,ebony)
     box(.163,.009,.145,.105,.004,.079,red)
    },shine?.396:.127)
   }
   box(x-.079,y-.099,-.057,.271,.172,.07,shine?trim:iron,metal)
   label(x-.079,y-.095,-.018,.226,.138,String(num).padStart(2,'0'),shine?'#ffcf77':'#d3b48f')
   cyl(x+.337,y-.098,-.031,.11,.071,.11,bronze,copper,hp)
   box(x+.337,y-.097,.006,.009,.058,.012,iron)
   if(shine){
    ring(.344,y-.149,.069,.22,.229,.195,trim,metal,.118)
    box(.358,y-.248,.073,.055,.156,.026,0x8d5138,wood,0,0,.17)
    cyl(-.337,y-.086,-.046,.084,.049,.084,key,light,hp,0,0,2.6)
   }
  }
  for(const s of [-1,1]){
   box(.575+s*2.536,1.446,-.188,.119,2.837,.258,bronze,copper)
   led(.575+s*2.54,1.496,-.056,.029,2.678,.039,key,2.19)
  }
  for(let n=0;n<33;n++)box(-1.698+n*.141,.254,-.198,.078,.187,.076,panel,wood)
  floor(.575,.381,6.86,1.921)
 })
 cord(-5.44,1.026,3.59,.856,key)
 cord(-2.277,2.789,3.31,.662,key)
 lamp(-5.217,2.648,.79,key,22.2,6.37,0)
 lamp(-1.618,3.107,2.322,0xffddac,13.65,7.8)
 // Rest alcove, set back from the front door.
 framed(-8.689,2.408,3.512,4.53,2.69,hp)
 for(const n of [-1,1]){
  box(-8.693,2.37,3.507+n*2.671,.244,2.93,.24,ebony,wood)
  led(-8.537,2.382,3.507+n*2.671,.113,2.441,.117,key,1.697)
 }
 box(-8.207,.298,3.538,1.194,.497,4.68,oak,wood)
 block(-8.197,3.538,1.357,4.882)
 for(let n=0;n<4;n++){
  const z=1.8+n*1.153
  round(-8.16,.581,z,1.249,.193,1.147,jade,soft)
  round(-8.65,1.13,z,.226,1.19,1.148,jade,soft,0,0,.042)
  for(let j=0;j<4;j++)box(-8.506,1.39,z-.375+j*.25,.035,.612,.014,pewter)
 }
 for(const n of [-1,1]){
  box(-8.184,.805,3.538+n*2.349,1.232,.432,.126,bronze,copper)
  round(-8.227,.976,3.538+n*1.809,.319,.671,.721,n>0?red:sand,soft,.145,.12,.181)
 }
 floor(-7.977,3.577,2.494,6.477)
 // Old rug, low table, mail and a bowl of windfall fruit.
 box(-5.592,.009,5.212,4.873,.012,3.744,0x702925,soft)
 for(let side of [-1,1])for(let j=0;j<3;j++){
  box(-5.592,.019,5.212+side*(1.8-j*.057),4.73,.005,.024,sand,soft)
  box(-5.592+side*(2.366-j*.057),.019,5.212,.024,.005,3.59,sand,soft)
 }
 for(let j=0;j<19;j++)for(let s of [-1,1])box(-7.641+j*.225,.018,5.212+s*1.462,.132,.008,.132,sand,soft,0,pi/4)
 table(-5.715,5.088,2.281,1.143,.637)
 local(-6.218,.637,5.154,.281,()=>stack(0,0,0,.663,.095,.41))
 cyl(-5.175,.69,5.043,.707,.102,.707,jade)
 ring(-5.175,.739,5.043,.713,.713,.4,paper,coat,hp)
 for(let j=0;j<6;j++){
  const a=j*TAU/6
  oval(-5.175+.189*Math.cos(a),.798,5.043+.189*Math.sin(a),.169,.158,.169,j%2?sand:0x91a63c)
 }
 oval(-5.16,.879,5.057,.194,.166,.194,red)
 // A desk with a wall calendar and a small valve radio.
 table(-4.897,7.289,3.812,.856,.97)
 local(-4.93,.969,7.264,pi,()=>{
  round(0,.286,0,1.27,.57,.4,oak,wood)
  for(let i=0;i<15;i++)box(-.551+i*.038,.29,.198,.022,.456,.036,bronze,copper)
  label(.279,.39,.202,.476,.135,'W P  88.7','#ffe6ad')
  for(let i of [.173,.421])cyl(i,.177,.241,.149,.081,.149,iron,metal,hp)
  cyl(.541,.9,0,.012,.887,.012,alloy,metal)
  stack(1.296,0,0,.761,.219,.464)
  stack(-1.318,0,0,.718,.057,.431)
 })
 label(-4.92,2.498,7.794,1.909,.492,'SUNDAY    07','#642f24',pi,0,'#efd9ac')
 lamp(-5.677,2.68,5.441,rim,23.17,7.5)
 cord(-5.691,5.174,3.247,1.227,rim)
 // The domestic room is lit by a broad diffused light well.
 section='Galley'
 for(let j=0;j<5;j++){
  const z=1.436+j*1.109
  led(8.79,2.59,z,.04,2.341,1.074,rim,1.043)
  for(let k=0;k<10;k++)box(8.608,1.513+k*.238,z,.363,.046,1.068,iron,metal,0,0,.216)
 }
 for(let j=0;j<6;j++)box(8.528,2.614,.881+j*1.109,.318,2.621,.093,ebony)
 for(let y of [1.329,3.899])box(8.523,y,3.637,.211,.111,5.788,bronze,copper)
 block(8.646,3.625,.684,5.912)
 part(4,7.668,2.716,3.578,5.814,4.5,1,rim,volume,0,-hp)
 floor(7.184,3.259,2.86,6.072,rim,.149,.013)
 for(let k=0;k<6;k++)box(7.98,.01,1.29+k*.936,.696,.016,.025,pewter,coat)
 // Tiled wall, cupboards and counter.
 for(let j=0;j<12;j++)for(let n=0;n<5;n++){
  const h=.985+n*.286
  box(2.493+j*.515,h,-.743,.501,.274,.069,(n+j)%3===0?0x73978e:0x86a298,tile)
 }
 for(let j=0;j<6;j++){
  let x=2.783+j
  for(let n=0;n<3;n++)drawer(x,.19+n*.281,-.278,.984,.277,1.065,j%2===1?oak:panel)
  drawer(x,2.827,-.516,.99,.971,.503)
  led(x,2.318,-.421,.961,.026,.076,key,2.6)
 }
 box(5.129,.96,-.226,6.312,.118,1.281,0x9d8e7d,tile)
 block(5.124,-.226,6.326,1.283)
 for(let j=0;j<7;j++){
  let x=2.512+j*.331,h=.18+.18*rnd()
  cyl(x,1.024+h/2,-.299,.226,h,.226,j%2?paper:jade)
  cyl(x,1.034+h,-.299,.231,.054,.231,bronze,copper)
  box(x,1.134,-.188,.113,.049,.014,panel,wood)
 }
 framed(5.291,1.682,-.671,1.675,.97)
 cyl(7.121,1.197,-.139,.684,.361,.684,iron,metal)
 cyl(7.121,1.389,-.139,.765,.034,.765,jade)
 ring(7.121,1.435,-.131,.134,.131,.171,bronze,metal)
 for(let j of [-1,1])box(7.121+j*.429,1.282,-.139,.243,.051,.089,ebony)
 for(let j=0;j<3;j++)lamp(2.941+j*2.065,2.144,-.012,key,4.24,3.8)
 // Bentwood seating and a distressed enamel flask.
 clue(5.15,2.33,1.163,1.55)
 table(5.15,2.33,3.698,1.373,.876,oak)
 box(5.15,.885,2.332,3.579,.018,.808,0x203938,soft)
 for(let n of [-1,1])box(5.15,.898,2.331+n*.363,3.571,.008,.021,sand,soft)
 local(5.15,.893,2.33,0,()=>{
  cyl(0,.348,0,.297,.626,.297,0x903f2d)
  for(const h of [.037,.063,.578,.619])cyl(0,h,0,.307,.032,.307,alloy,metal)
  cone(0,.675,0,.286,.075,.286,alloy,metal)
  cyl(0,.758,0,.211,.121,.211,0xf4cc85)
  ring(0,.226,-.166,.21,.212,.099,bronze,copper)
  box(.183,.379,.037,.039,.352,.042,ebony)
  for(let s of [-1,1])box(.145,.379+s*.158,.037,.1,.036,.042,ebony)
  label(0,.348,.152,.205,.066,'SOUP','#602618',0,0,'#ffecc5')
  for(const s of [-1,1]){
   let x=s*.337,z=.114
   const d=s>0?.198:.236,h=s>0?.236:.162
   cyl(x,h/2,z,d,h,d,s>0?0x548daf:paper)
   cyl(x,h+.003,z,d*.938,.009,d*.938,s>0?0x130e0b:0xc35b27)
   ring(x,h+.003,z,d*1.014,d*1.014,d*.68,s>0?alloy:bronze,metal,hp)
   ring(x+s*d*.544,h*.558,z,d*.75,h*.656,.204,s>0?0x548daf:paper)
   cyl(x,.012,z,.337,.021,.337,paper)
   if(s<0)for(let n=0;n<3;n++){
    // Warm translucent edges move up from the full cup.
    moving('Steam '+n,x,h,z,()=>part(4,0,0,0,.085,.254,1,paper,volume),(o,t)=>{
     const u=(t*.51+n/3)%1
     o.position.x=5.15+x+.023*Math.sin(t*2.2+n)
     o.position.y=.893+h+.127+.28*u
     o.scale.x=.47+u*.97;o.scale.y=Math.sin(pi*u)
    })
   }
  }
  stack(1.284,0,0,.655,.024,.384)
  cyl(-1.281,.125,0,.467,.249,.467,bronze,copper)
  for(let j=0;j<9;j++){
   const a=j*2.396
   oval(-1.281+.132*Math.sin(a),.407+.019*j,.112*Math.cos(a),.124,.544,.104,0x497443,coat,.427*Math.sin(a),a,.44*Math.cos(a))
  }
 })
 for(let x of [2.734,7.569]){
  cyl(x,.411,2.274,.133,.784,.133,bronze,metal)
  cyl(x,.803,2.274,.629,.112,.629,0x915734,wood)
  cyl(x,.061,2.274,.483,.112,.483,ebony)
  block(x,2.274,.668,.668)
 }
 cord(5.139,2.365,3.088,.826,key)
 lamp(5.112,2.159,2.703,0xffca85,13.764,4.58,1)
 lamp(7.714,2.843,3.966,rim,24.219,7.75)
 // Deep seat and the last morning edition.
 box(5.524,.437,7.273,4.931,.865,1.124,oak,wood)
 block(5.534,7.184,5.108,1.331)
 for(let j=0;j<4;j++){
  round(3.683+j*1.237,.915,7.202,1.224,.195,1.167,0x305251,soft)
  round(3.683+j*1.237,1.418,7.653,1.224,1.054,.184,0x3a5f59,soft)
 }
 framed(5.521,2.987,7.701,3.011,1.764,pi)
 lamp(4.228,2.663,6.257,key,11.36,5.78)

 // Beyond the moving bookcase, the architecture switches to an industrial
 // postcard line. Carriages cycle under the brass roller on the return belt.
 section='Relief workshop'
 for(let j=0;j<18;j++){
  const x=j-8.5
  box(x,2.121,-7.872,.943,4.091,.13,j%3?iron:0x203437,metal)
  for(let k=0;k<4;k++)box(x-.34+k*.219,2.29,-7.774,.025,4.428,.045,ebony,metal)
  box(x,4.046,-4.567,.108,.22,6.52,iron,metal)
  if(j%2===0){
   led(x,3.912,-4.517,.051,.046,6.51,rim,2.01)
   box(x,4.108,-7.672,.231,.343,.181,bronze,copper)
  }
 }
 for(let z of [-1.417,-3.224,-4.836,-6.677]){
  box(0,4.163,z,17.782,.213,.11,bronze,copper)
  for(let s of [-1,1])box(s*8.312,3.637,z,1.48,.135,.147,iron,metal,0,0,s*.751)
 }
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=s*(7.774+.282*j)
   cyl(x,3.827,-4.701,.187,6.143,.187,j===2?jade:bronze,copper,hp)
   for(let n=0;n<6;n++)cyl(x,3.827,-7.348+n*1.12,.214,.087,.214,iron,metal,hp)
  }
 }
 // Registrar's record of still occupied doors.
 framed(-5.723,2.41,-7.619,4.767,2.849)
 framed(6.114,2.66,-7.661,3.643,2.121)
 label(.512,3.011,-7.628,5.882,.608,'PIER SIX    /    PRIVATE EDITIONS','#9df7e8',0,0,'#082e30')
 label(.512,2.444,-7.627,2.141,.29,'COLOUR  •  07','#ff9c60')
 for(let s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=s*(2.984+.228*j)+.55
   led(x,2.782,-7.702,.047,1.624-j*.38,.049,j<2?key:rim,2.08)
  }
 }
 // Feeder and sorting tables, drawers and foil cylinders.
 table(-5.824,-6.555,4.625,1.739,.946,0x61787b)
 for(let j=-1;j<=1;j++){
  const x=-5.831+j*1.45
  for(let y=0;y<3;y++)drawer(x,.18+y*.274,-6.493,1.384,.261,1.367)
  for(let s of [-1,1]){
   const h=.076+.293*rnd()
   stack(x+s*.355,.956,-6.291,.554,h,.338)
  }
 }
 table(6.039,-6.288,4.242,1.252,1.048,0x643327)
 for(let j=0;j<8;j++){
  const x=4.378+j*.47
  const h=.302+.315*rnd()
  cyl(x,1.048+h/2,-6.281,.341,h,.341,[jade,red,ebony,bronze][j%4])
  cyl(x,1.048+h,-6.281,.384,.037,.384,alloy,metal)
  label(x,1.22,-6.105,.215,.079,['CYAN','ROSE','INK','FOIL'][j%4])
 }
 for(let s of [-1,1]){
  for(let k=0;k<4;k++){
   const x=4.536+k*1.011
   for(let j=0;j<3;j++){
    const y=.119+j*.238
    box(x,y,-6.235,.934,.224,.896,panel,wood)
    box(x+s*.324,y,-5.779,.12,.036,.059,bronze,copper)
   }
  }
 }
 for(let s of [-1,1]){
  // Rows of paper stock and nineteenth-century curved stereotyping forms.
  const x=s*8.38
  for(let n=0;n<5;n++){
   const y=.163+n*.669
   box(x,y,-3.526,.808,.063,3.481,ebony,metal)
   for(let k=0;k<6;k++){
    const z=-4.919+k*.577
    const h=.24+rnd()*.297
    if(s===-1){
     cyl(x,y+.323,z,.429,.74,.429,k%2?bronze:iron,copper,0,0,hp)
     cyl(x+.398,y+.323,z,.281,.086,.281,bronze,metal,0,0,hp)
     cyl(x+.443,y+.323,z,.19,.067,.19,ebony,metal,0,0,hp)
    }else{
     stack(x,y+.032,z,.689,h,.485)
    }
   }
  }
  for(let z of [-5.246,-1.78])box(x,1.652,z,.814,3.31,.109,bronze,copper)
  block(x,-3.526,1.014,3.629)
 }
 for(let sign of [-1,1]){
  const x=4.956*sign
  local(x,0,-2.371,.0,()=>{
   box(0,1.294,0,4.478,2.6,1.025,0x123037,coat)
   for(let j=0;j<12;j++)for(let k=0;k<6;k++){
    const u=-2.025+.368*j,y=.304+k*.4
    box(u,y,-.543,.344,.356,.082,j%4===0?bronze:0x575b55,copper)
    box(u,y+.027,-.605,.151,.072,.067,iron,metal)
    box(u,y+.032,-.642,.099,.032,.014,paper)
   }
   label(0,2.918,-.517,2.955,.327,sign<0?'REGISTER / RETURN':'FREIGHT / LOCAL','#ffffcb',pi)
   for(let j of [-1,1])box(j*1.811,2.711,0,.062,.663,.067,trim,copper)
  })
  block(x,-2.371,4.531,1.295)
 }
 floor(.517,-4.923,8.91,4.687)
 clue(.56,-5.517,1.451,1.707)
 // Press frame arranged broadside to the player.
 const px=.56,pz=-5.517
 block(px,pz,5.051,2.031)
 local(px,0,pz,0,()=>{
  for(let s of [-1,1]){
   box(0,.118,s*.519,4.571,.186,.368,ebony,metal)
   for(let u of [-1,1]){
    box(u*2.047,.611,s*.546,.317,1.15,.297,jade)
    box(u*2.047,.325,s*.546,.443,.083,.399,bronze,copper)
   }
   box(0,1.068,s*.711,4.71,.287,.126,jade)
   box(0,1.125,s*.776,4.688,.038,.018,bronze,copper)
   for(let j=0;j<18;j++){
    const x=-2.271+j*.267
    cyl(x,1.022,s*.783,.045,.028,.045,alloy,metal,hp)
   }
  }
  box(0,.608,0,3.54,.676,1.281,iron,metal)
  for(let j=0;j<21;j++){
   let x=-1.61+j*.161
   box(x,.648,.651,.059,.423,.032,ebony,metal)
  }
  box(0,1.203,0,4.71,.081,1.42,base)
  for(let j=0;j<2;j++){
   const s=j===0?-1:1
   cyl(s*2.313,1.144,0,.21,1.469,.21,iron,copper,hp)
   cyl(s*2.313,1.144,.759,.196,.089,.196,bronze,copper,hp)
   cyl(s*2.313,1.144,.809,.071,.036,.071,alloy,metal,hp)
   box(s*1.201,1.348,0,.468,.134,.853,0x9c674d,copper)
   box(s*1.202,1.598,-.527,.084,.773,.158,bronze,metal)
  }
  box(0,1.633,-.58,1.541,1.301,.226,0x1d5458)
  box(0,2.111,.031,1.603,.166,1.213,iron)
  box(0,1.988,.022,1.444,.077,1.153,bronze,copper)
  led(0,1.932,.359,1.372,.044,.468,rim,3.27)
  label(0,2.113,.643,1.359,.14,'WEST PIER  /  07','#fff0b0')
  for(let j=0;j<7;j++){
   const offset=j*.716
   moving('Postcard '+(j+1),0,1.254,0,()=>{
    box(0,0,0,.592,.019,.829,paper)
    part(4,0,.011,0,.781,.511,1,paper,postcard,-hp,hp)
   },(o,t)=>{
    const x=(t*.677+offset)%5.012-2.506
    o.position.x=px+x
    o.position.y=1.254+Math.max(0,Math.abs(x)-1.9)*.042
    o.visible=Math.abs(x)<2.344
   })
  }
  // A handwheel on the non-drive end and continuous moving ink rollers.
  moving('Flywheel',1.813,1.513,.531,()=>{
   ring(0,0,0,.724,.724,.827,red,metal)
   cyl(0,0,.016,.109,.118,.109,alloy,metal,hp)
   for(let j=0;j<6;j++){
    const a=j*TAU/6
    box(.169*Math.cos(a),.169*Math.sin(a),0,.337,.029,.034,red,metal,0,0,a)
    box(.312*Math.cos(a),.312*Math.sin(a),.045,.027,.029,.033,trim,metal)
   }
  },(o,t)=>o.rotation.z=-1.96*t)
  for(let j of [-1,1]){
   const col=j===1?0x995a4b:0x4c9f9d
   moving('Ink train '+j,j*.287,1.46,.019,()=>{
    cyl(0,0,0,.391,1.121,.391,col,metal,hp)
    for(const k of [-1,1])cyl(0,0,k*.561,.427,.069,.427,bronze,copper,hp)
    for(let n=0;n<12;n++){
     let t=TAU*n/12
     cyl(.163*Math.sin(t),.163*Math.cos(t),.607,.026,.026,.026,iron,metal,hp)
    }
    box(0,.194,0,.024,.012,1.114,0x293538,metal)
    cyl(0,0,.61,.127,.084,.127,alloy,metal,hp)
   },(o,t)=>o.rotation.z=t*3.415)
  }
  // Gauges, switch plates and brass feed sliders.
  box(-1.366,1.599,.621,.871,.463,.187,iron,metal)
  for(let x of [-1.603,-1.152]){
   cyl(x,1.61,.723,.306,.052,.306,bronze,copper,hp)
   cyl(x,1.61,.76,.256,.048,.256,paper,light,hp)
   for(let n=0;n<9;n++){
    const a=n*pi*.113
    box(x+.11*Math.cos(a),1.61+.11*Math.sin(a),.792,.013,.022,.009,iron,metal,0,0,a-hp)
   }
   moving('Gauge '+x,x,1.612,.796,()=>box(0,.047,0,.006,.117,.006,red),(o,t)=>o.rotation.z=.582*Math.sin(t*2+x))
  }
  for(let n=0;n<5;n++){
   const x=-.436+.218*n
   box(x,.901,.812,.104,.081,.051,n===0?red:rim,n%3?coat:light)
  }
 })
 lamp(.42,1.827,-5.039,rim,2.124,2.831,2)
 cord(.647,-4.326,3.417,.829,rim)
 lamp(.113,2.793,-4.191,rim,20.13,6.31,2)
 lamp(4.685,2.996,-4.611,key,23.6,7.41)
 lamp(-4.414,2.893,-4.169,0xffbd74,22.4,6.9)
 for(let s of [-1,1])cord(4.912*s,-4.535,3.416,.677,key)
 floor(.74,-4.737,5.147,2.13,rim,.163,.011)
 // A narrow key light drops convincing shadows across the mail slots.
 const practical=new T.SpotLight(0xffe2ae,53.2,10.5,1.024,.638,2)
 practical.position.set(-4.941,3.271,2.37)
 practical.target.position.set(-5.44,1.39,-.361)
 practical.castShadow=true;practical.name='Reading pool';practical.shadow.mapSize.set(768,768)
 practical.shadow.normalBias=.019;practical.shadow.bias=-.0003
 own(practical.shadow);root.add(practical,practical.target)
 for(const g of shape)g.dispose()
 for(const {m,section,target,P,N,C,U,I} of bins.values()){
  const g=own(new T.BufferGeometry())
  for(const [name,data,k] of [['position',P,3],['normal',N,3],['color',C,3],['uv',U,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,k))
  g.setIndex(I);g.computeBoundingSphere()
  const o=new T.Mesh(g,m);o.name=section+' / '+m.name
  o.castShadow=m.isMeshStandardMaterial&&!m.transparent;o.receiveShadow=o.castShadow
  if(m===shadow)o.renderOrder=1
  if(m===smear)o.renderOrder=2
  target.add(o)
 }
 bins.clear();signs.needsUpdate=true
 root.add(new T.HemisphereLight(0xffdcc6,0x6e4e42,.65))
 function step(t,focus=-1,unlocked=false){
  for(const fn of updates)fn(t,focus,unlocked)
  firstStep=false
 }
 function dispose(){root.removeFromParent();for(const obj of owned)obj.dispose();owned.length=updates.length=0}
 return {root,width:18,depth:16,spawn:[0,6.4],walls,spots,staff,step,dispose,ready:Promise.resolve()}
}
