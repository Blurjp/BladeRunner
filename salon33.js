// Nightjar. Metres, +Y up. The central carpet leads from the post cage to the bow.
// All static fittings in a compartment share one indexed buffer per material.
function salon33(){
 const root=new T.Group()
 root.name='Nightjar / Passage 07'
 const pi=Math.PI,hp=pi/2,TAU=pi*2
 const spawn=[3.75,8]
 const staff=[{x:2.65,z:11.7,approach:[1.38,11.7]},{x:-2.1,z:-3.27,approach:[-.84,-3.27]},{x:2.39,z:-10.5,approach:[1.1,-10.5]}]
 const walls=[],spots=[],updates=[],owned=[],own=o=>(owned.push(o),o)
 let seed=6331
 function rnd(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 const iron=0x31353a,ebony=0x151c24,bronze=0xb67f4d,alloy=0xa5b5c2,paper=0xf4e4c9
 const trim=0xd6a654,key=0xffbb70,rim=0x70e9eb,panel=0x1d4145,base=0x172327,oak=0x88452c
 const vermilion=0xb8372c,champagne=0xfcd89d,lapis=0x235767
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
 const metal=mat('Brushed alloy',{metalness:.63,map:grain,roughness:.305})
 const scored=canvas(256,256,(p,w,h)=>{
  p.fillStyle='#f0ede5';p.fillRect(0,0,w,h)
  for(let n=0;n<1500;n++){
   p.fillStyle='rgba(25,20,22,'+(.02+.18*rnd())+')'
   p.fillRect(w*rnd(),h*rnd(),.22+rnd()*2.3,.34+2*rnd())
  }
  for(let n=0;n<90;n++){
   p.save();p.translate(w*rnd(),h*rnd());p.rotate(pi*rnd())
   p.fillStyle='rgba(4,4,12,.12)';p.fillRect(0,0,1.3,rnd()*67);p.restore()
  }
 })
 const hide=mat('Oiled hide',{map:scored,bumpMap:scored,bumpScale:.003,roughness:.54})
 const tile=mat('Polished deck',{map:scored,roughness:.23,metalness:.36})
 const glass=mat('Smoked glass',{metalness:.28,roughness:.13,opacity:.108,transparent:true,depthWrite:false,side:T.DoubleSide})
 const light=mat('Lamps',{},T.MeshBasicMaterial)
 const type=mat('Letterpress',{map:signs},T.MeshBasicMaterial)
 const smear=mat('Bounce',{map:pool,depthWrite:false,transparent:true,blending:T.AdditiveBlending},T.MeshBasicMaterial)
 const shadow=mat('Contact',{map:pool,depthWrite:false,opacity:.83,transparent:true},T.MeshBasicMaterial)
 const litAir=mat('Cabin signals',{},T.MeshBasicMaterial)
 const wash=mat('Ceiling baffles',{},T.MeshBasicMaterial)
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
 let motionId=0
 function moving(name,x,y,z,fn,update){
  const q=new T.Group(),t=target,m=transform
  q.name=name+' '+(++motionId);q.position.set(x,y,z).applyMatrix4(m);q.quaternion.setFromRotationMatrix(m)
  t.add(q);target=q;transform=new T.Matrix4();fn();transform=m;target=t
  updates.push((...args)=>update(q,...args))
 }
 function part(k,x,y,z,w,h,d,col,m=coat,rx=0,ry=0,rz=0,gain=1,rect=null){
  if(!m?.isMaterial)throw Error("Missing cabin material for "+[x,y,z])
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

 function floor(x,z,w,d,col=0x000000,pow=1,y=.01){
  part(4,x,y,z,w,d,1,col,col?smear:shadow,-hp,0,0,pow)
 }
 function lamp(x,y,z,color,power,reach,focus=-1){
  const l=new T.PointLight(color,power,reach,2);l.position.set(x,y,z).applyMatrix4(transform);root.add(l)
  l.name='Ferry practical / '+focus
  const daylight=new T.Color(color),alarm=new T.Color(0xff3b13),sea=new T.Color(0x62ded5)
  updates.push((t,f,state)=>{
   const flash=state===1?.5+.5*Math.cos(t*5.7+z*.15):0
   l.intensity=power*(1+.013*Math.sin(t*2.1+x)+(focus!==-1&&focus===f?.62:0))*(state===1?.3+.58*flash:1)
   l.color.copy(daylight)
   if(state===1)l.color.lerp(alarm,.73+.22*flash)
   if(state===2)l.color.lerp(sea,.116)
  })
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
 function monitor(x,y,z,w,h,text,col){
  box(x,y,z,w,.95*h,.074,ebony)
  label(x,y,z+.039,w-.044,h*.75,text,col)
  led(x-.34*w,y-.43*h,z+.039,w*.2,.009,.009,rim)
 }
 function stroke(x1,y1,x2,y2,z,r,c=trim,m=metal,g=1){
  const dx=x2-x1,dy=y2-y1
  box((x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(dx,dy),r,r,c,m,0,0,Math.atan2(dy,dx),g)
 }
 function crest(x,y,z,r){
  local(x,y,z,0,()=>{
   for(let side of [-1,1]){
    for(let k=0;k<4;k++){
     const u=r*(1-k*.145),v=r*(.46-k*.19)
     stroke(0,.064*r-k*r*.148,side*u,v,0,.049*r,champagne,k===0?light:metal,1.13)
     stroke(side*u,v,side*u*.47,v-.42*r,.004,.034*r,bronze)
    }
   }
   box(0,-.129*r,.028,.181*r,.181*r,.035,key,light,0,0,pi/4,1.9)
  })
 }
 // Floor joints and an indigo runner, with a brass compass rose every five metres.
 box(0,-.106,0,10.12,.133,30.18,ebony)
 box(0,4.664,0,10.13,.139,30.18,base)
 for(let k=-7;k<=7;k++){
  const z=k*2
  for(let j=-2;j<=2;j++)box(j*2,-.027,z,1.985,.054,1.982,z>5?0x4e595c:z< -5?0x35404e:0x71382c,z>5||z< -5?tile:wood)
 }
 for(let n=-2;n<=2;n++){
  const z=n*5
  box(0,.007,z,2.17,.014,4.999,0x0f333d,soft)
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)box(s*(.922+.044*j),.016,z,j===1?.035:.014,.007,4.99,j===1?bronze:trim,metal)
   for(let j=0;j<8;j++)box(s*.894,.016,z-2.25+j*.646,.063,.009,.063,trim,metal,0,pi/4)
  }
  for(let j=0;j<2;j++)box(0,.022+j*.005,z,.685-.074*j,.008,.685-.074*j,j?panel:bronze,metal,0,pi/4)
  box(0,.041,z,.148,.008,.148,champagne,metal,0,pi/4)
 }
 for(let s of [-1,1]){
  box(4.983*s,.423,0,.129,.85,30,base)
  box(4.916*s,.369,0,.048,.511,30,s>0?panel:0x472f32,wood)
  for(let y of [.117,.73])box(s*4.864,y,0,.057,.035,30,trim,metal)
  box(4.917*s,4.139,0,.221,.925,30,iron)
  box(4.93*s,2.286,0,.018,2.987,30,0x6391aa,glass)
  box(4.816*s,.863,0,.302,.108,30,bronze,metal)
  box(4.816*s,3.677,0,.302,.135,30,ebony)
  led(s*4.768,3.594,0,.066,.034,29.9,rim,1.36)
  led(s*4.764,.942,0,.051,.036,29.9,champagne,1.55)
  for(let k=-6;k<=6;k++){
   const z=2.49*k
   box(s*4.82,2.2,z,.264,4.4,.142,iron,metal)
   for(let q of [-1,1])box(s*4.753,2.255,z+q*.119,.057,2.799,.042,trim,metal)
   box(s*4.66,4.084,z,.461,.976,.207,ebony,metal,0,0,s*.633)
   box(s*4.288,4.423,z,.712,.21,.19,bronze,metal)
   box(s*2.191,4.377,z,4.13,.163,.181,iron)
   if(k!==6&&!(s===1&&k===3)){
    box(s*4.856,3.294,z+1.24,.036,.032,2.388,trim,metal)
    for(let j=0;j<3;j++){
     box(s*4.79,3.76,z+.468+j*.785,.107,.021,.512,champagne,metal)
     box(s*4.873,.39,z+.43+j*.805,.079,.48,.048,bronze,metal)
    }
   }
  }
  for(let j=0;j<5;j++)box(s*(1.359+.181*j),4.376-j*.031,0,.12,.163,29.943,j%2?trim:ebony,metal)
  cyl(s*3.32,4.263,0,.124,29.88,.124,bronze,metal,hp)
  cyl(s*3.62,4.143,0,.083,29.88,.083,alloy,metal,hp)
  box(s*1.258,4.246,0,.067,.131,29.936,trim,metal)
  led(s*1.196,4.222,0,.052,.08,29.936,key,2.344)
  box(s*1.58,4.143,0,.103,.051,29.936,0xffffff,litAir)
 }
 for(let n=-7;n<=7;n++){
  let z=2*n
  box(0,4.457,z,2.37,.28,1.964,0x142525)
  for(let s of [-1,1]){
   box(s*.762,4.293,z,.643,.044,.043,trim,metal)
   box(s*.454,4.293,z,.041,.044,.931,trim,metal)
  }
  box(0,4.283,z,.474,.066,1.672,0xa07845,metal)
  box(0,4.238,z,.364,.035,1.595,key,wash,0,0,0,1.41)
  for(let j=-2;j<=2;j++)box(0,4.206,z+j*.302,.388,.027,.029,iron)
 }
 for(let k=-3;k<=3;k++){
  const z=k*4
  for(let side of [-1,1]){
   floor(side*2.358,z,5.379,3.946,side===1?key:rim,.135,.027)
   floor(side*1.172,z,.23,3.573,key,.133,.029)
  }
 }
 // Cross frames carry the deck number and service lamps, visible in both directions.
 section='Pressure frames'
 for(let bay of [-1,1]){
  const z=bay*5
  for(let side of [-1,1]){
   block(side*3.172,z,3.657,.482)
   box(side*3.162,2.27,z,3.621,4.56,.205,bay===1?panel:0x4f3035,bay===1?metal:wood)
   box(side*1.47,1.83,z,.216,3.67,.417,trim,metal)
   box(side*1.337,1.687,z,.067,3.374,.323,ebony)
   for(let f of [-1,1])local(0,0,z,f===1?0:pi,()=>{
    box(side*3.23,.491,.136,3.251,.919,.122,ebony)
    for(let j=0;j<11;j++)box(side*(1.781+.288*j),.539,.216,.046,.717,.074,bronze,metal)
    box(side*3.186,1.009,.168,3.26,.051,.09,trim,metal)
    for(let n=0;n<4;n++){
     box(side*(1.705+.183*n),2.435,.144,.077,2.8,.093,bronze,metal)
     box(side*(4.06+.206*n),2.458,.141,.064,2.869,.083,trim,metal)
    }
    box(side*3.124,2.46,.125,1.534,2.68,.07,0x143239)
    crest(side*3.114,2.449,.218,.632)
    for(let t of [-1,1])box(side*3.119,2.441+t*.835,.184,1.28,.023,.071,trim,metal)
    box(side*1.465,1.76,.21,.031,3.277,.043,0xffffff,litAir)
    for(let j=0;j<2;j++)stroke(side*(1.312+.165*j),3.173,side*(.713+.165*j),3.721,.193,.085,j?key:trim,j?light:metal,1.63)
    led(side*3.216,1.149,.143,1.558,.034,.064,key,1.59)
   })
  }
  box(0,4.127,z,3.123,.969,.359,iron)
  for(let side of [-1,1]){
   const title=z===5?(side===1?'02    /    LOUNGE':'03    /    POST'):(side===1?'01    /    SKY BAR':'02    /    LOUNGE')
   local(0,0,z,side===1?0:pi,()=>{
    box(0,3.958,.204,2.535,.527,.133,bronze,metal)
    label(0,3.959,.278,2.425,.435,title,'#f7cd90')
    led(0,3.666,.207,1.735,.046,.057,rim,1.77)
   })
  }
 }
 // Overhead cages with frosted warm light, tied to a common emergency bus.
 function pendant(x,y,z,s=1,accent=key){
  const y0=y<0?0:4.29,h=y0-y
  cyl(x,y+h*.5,z,.029,h,.029,trim,metal)
  cyl(x,y+.28*s,z,.29*s,.076,.29*s,trim,metal)
  cyl(x,y,z,.422*s,.553*s,.422*s,accent,wash,0,0,0,2.36)
  for(let k=0;k<7;k++){
   const a=k*TAU/7
   box(x+.216*s*Math.cos(a),y,z+.216*s*Math.sin(a),.023,.563*s,.023,bronze,metal)
  }
  for(let sy of [-1,1])cyl(x,y+.277*s*sy,z,.51*s,.053,.51*s,bronze,metal)
  if(y>0)floor(x,z,2.45*s,2.51*s,accent,.177)
 }
 function handle(x,y,z,w,h){
  for(let s of [-1,1])box(x+s*w*.45,y+h*.5,z,.027,h,.027,trim,metal)
  box(x,y+h,z,w,.036,.051,ebony,hide)
 }
 function bag(x,y,z,size,col,tilt=0){
  local(x,y,z,tilt,()=>{
   round(0,.221*size,0,size*.75,size*.442,size*.352,col,hide)
   handle(0,size*.443,0,size*.221,.059)
   for(let side of [-1,1]){
    box(side*size*.246,.221*size,0,size*.052,size*.451,size*.362,bronze,hide)
    box(side*size*.247,.226*size,.191*size,.063,.074,.03,trim,metal)
    box(side*.318*size,.222*size,.193*size,.035,.033,.021,paper)
   }
  })
 }
 function poster(x,y,z,title,sub,accent){
  box(x,y,z,2.042,1.063,.065,bronze,metal)
  label(x,y+.167,z+.038,1.925,.607,title,accent)
  label(x,y-.301,z+.038,1.925,.305,sub,'#17363e',0,0,'#e3c296')
 }

 // Aft transit office. Dispatch cage and pressurised delivery pipes are built into the counter.
 section='Post deck'
 box(0,2.274,14.978,10,4.571,.139,0x23323a)
 box(0,2.212,14.791,9.52,4.384,.269,0x36474c,metal)
 block(0,14.633,9.76,.727)
 local(0,0,14.59,pi,()=>{
  for(let f of [-1,1]){
   for(let j=0;j<3;j++){
    const x=f*(2.016+j*.84)
    box(x,1.58,0,.803,3.07,.24,iron,metal)
    box(x,1.58,.114,.759,2.876,.043,panel)
    for(let n=0;n<5;n++)
     box(x,2.779-.063*n,.144,.51,.031,.034,ebony)
    box(x,1.363,.164,.069,.35,.064,bronze,metal)
    box(x,1.78,.155,.192,.093,.038,paper)
    box(x,1.78,.178,.147,.039,.053,ebony)
   }
   for(let j=0;j<4;j++)box(f*(1.21+.078*j),1.975,.109,.043,3.924,.139,bronze,metal)
  }
  poster(0,2.602,.134,'NIGHTJAR','PIER SIX    /    07','#97e4d4')
  crest(0,1.205,.211,.81)
  led(0,3.49,.116,6.23,.119,.042,rim,2.03)
 })
 // Main collar facing the other ship. Door seal, pressure gauge and warning chevrons.
 block(4.785,8,.565,4.761)
 local(4.862,0,8,-hp,()=>{
  box(0,2.212,0,4.37,4.443,.217,iron)
  for(let side of [-1,1]){
   box(side*.662,1.734,.173,1.271,3.342,.162,0x30464e,metal)
   box(side*.664,1.793,.27,.992,2.889,.082,panel)
   box(side*1.392,1.726,.313,.184,3.48,.111,bronze,metal)
   box(side*.647,.762,.33,.824,.74,.075,ebony)
   for(let k=0;k<6;k++)box(side*.647,.529+.094*k,.374,.757,.044,.042,alloy,metal)
   box(side*.647,2.345,.34,.68,.886,.037,0x08141e)
   for(let y of [1.896,2.792])box(side*.647,y,.356,.753,.042,.042,bronze,metal)
   for(let y of [-.338,.338])box(side*.647+y,2.345,.367,.045,.934,.072,bronze,metal)
   led(side*.651,2.649,.377,.595,.03,.027,rim,2.44)
   box(side*1.551,1.761,.341,.057,3.376,.051,0xffffff,litAir)
   for(let j=0;j<14;j++)box(side*1.811,.136+.229*j,.191,.306,.126,.069,j%2?trim:ebony,metal,0,0,.47*side)
  }
  box(1.391,1.535,.423,.359,.497,.146,ebony)
  cyl(1.391,1.588,.505,.193,.041,.193,rim,light,hp)
  label(0,3.746,.179,3.649,.455,'07    /    BOARDING','#75efe3')
  led(0,3.39,.197,2.825,.067,.049,key,1.53)
 })
 for(let k=0;k<7;k++){
  box(3.451,.034,6.463+.488*k,1.419,.028,.049,trim,metal)
 }
 table(-2.915,8.212,2.952,1.41,.971)
 box(-2.915,.541,8.843,2.857,.78,.122,panel)
 box(-2.915,.584,8.929,2.714,.483,.052,ebony)
 label(-2.915,.574,8.967,2.042,.312,'PIER SIX    /    EXPRESS','#96e9d6')
 for(let j=0;j<5;j++){
  box(-3.795,.993+j*.018,8.621,.328,.011,.219,j%3?paper:0xb7c6bb,coat,0,j*.13-.31)
  box(-3.796,1.002+j*.018,8.63,.208,.004,.039,ebony,coat,0,j*.13-.31)
 }
 // Twin message conduits, one open. The cylinder on the cradle carries the broken seal.
 for(let q of [-1,1]){
  const x=-2.833+q*.712
  cyl(x,2.699,7.793,.211,3.473,.211,bronze,metal)
  cyl(x,2.65,7.807,.173,3.176,.173,trim,metal)
  for(let k=0;k<7;k++){
   cyl(x,1.158+k*.493,7.793,.271,.112,.271,iron,metal)
   cyl(x,1.216+k*.493,7.793,.243,.028,.243,trim,metal)
  }
  cyl(x,1.557,8.061,.391,.563,.391,bronze,metal,hp)
  ring(x,1.556,8.342,.393,.393,.726,trim,metal)
  cyl(x,1.556,8.299,.311,.063,.311,q>0?ebony:0x40585c,coat,hp)
  if(q===1){
   cyl(x+.286,1.55,8.389,.341,.071,.341,trim,metal,hp,-1.12)
   cyl(x+.264,1.55,8.347,.268,.067,.268,ebony,metal,hp,-1.12)
  }
  led(x,1.855,7.921,.142,.052,.058,q>0?rim:key,1.682)
 }
 monitor(-2.843,2.384,7.91,1.18,.38,'POST   07','#f9e8ae')
 box(-2.83,1.016,8.534,.823,.088,.347,ebony)
 for(let t of [-1,1])box(-2.83+.241*t,1.08,8.535,.058,.093,.252,bronze,metal)
 local(-2.83,1.197,8.555,.037,()=>{
  cyl(0,0,0,.215,.697,.215,0xd29e46,metal,0,0,hp)
  for(let t of [-1,1]){
   for(let k=0;k<4;k++){
    cyl(t*(.214+.04*k),0,0,.23+.014*(k%2),.034,.23+.014*(k%2),k%2?trim:ebony,metal,0,0,hp)
   }
   cyl(t*.361,0,0,.265,.063,.265,0x935226,hide,0,0,hp)
   cyl(t*.402,0,0,.235,.021,.235,bronze,metal,0,0,hp)
  }
  cyl(0,0,0,.223,.25,.223,0x875140,hide,0,0,hp)
  // Duplicated marks on two misaligned routing labels.
  label(.006,.06,.106,.264,.065,'07 / W. PIER','#281710',0,-.51,'#e5bf79')
  label(-.008,-.008,.116,.253,.061,'07 / ELI','#19271f',0,.044,'#f7eac5')
  for(let q of [-1,1])for(let k=0;k<6;k++){
   const y=-.054+k*.019
   box(q*(.126+rnd()*.043),y,.109-k*.0004,.028+rnd()*.032,.005,.005,0x512821,metal,0,0,-.22+k*.078)
  }
  cyl(.143,.016,.119,.086,.022,.086,vermilion,hide,hp)
  ring(.143,.016,.132,.062,.062,.076,0xef6c29,coat)
 })
 spots.push({x:-2.83,z:9.94,lookX:-2.83,lookY:1.19,lookZ:8.556})
 // Freight hoists, numbered mail cubbies and carry-on racks.
 for(let n=0;n<2;n++){
  const x=n===0?-4.195:4.288,z=n===0?11.858:12.75
  local(x,0,z,n===0?hp:-hp,()=>{
   for(let side of [-1,1]){
    box(side*1.181,1.54,0,.086,3.08,.873,bronze,metal)
    for(let h of [.42,1.29,2.168])box(side*1.117,h,.382,.121,.045,.121,trim,metal)
   }
   for(let j=0;j<4;j++)box(0,j*.837+.191,0,2.345,.095,.867,iron,metal)
   for(let k=0;k<3;k++)for(let j=0;j<3;j++)bag((j-1)*.743,.24+.837*k,.029,.88,[0x6e3332,panel,0x6c4537,lapis,0x603247][(k*3+j)%5],.15*rnd())
   label(0,2.924,0,2.21,.282,n?'BAGGAGE':'POST   /   S.6','#d2f0e3')
  })
  block(x,z,1.075,2.632)
 }
 block(-4.326,6.263,1.003,1.802)
 local(-4.353,.02,6.267,hp,()=>{
  box(0,1.671,-.06,1.69,3.342,.717,iron)
  for(let j=0;j<3;j++)for(let k=0;k<9;k++){
   const X=(j-1)*.54,Y=.278+k*.336
   box(X,Y,.328,.492,.292,.101,bronze,metal)
   box(X,Y,.39,.422,.23,.077,0x433722,wood)
   box(X,Y,.434,.157,.058,.026,paper)
   box(X,Y-.063,.444,.119,.046,.028,trim,metal)
  }
  label(0,3.215,.336,1.531,.223,'LETTERS','#d7efe3')
 })
 for(let [x,z] of [[-2.64,8.515],[2.45,12.5],[-2.54,12.55]]){
  pendant(x,3.367,z,.93,x<0?key:rim)
 }
 lamp(-2.631,2.886,9.122,key,19.214,7.7,0)
 lamp(2.791,2.928,10.355,rim,30.617,8.72)
 lamp(-1.62,2.891,13.842,rim,13.214,6.737)

 // Midships. Independent velvet compartments with slim brass reading lamps.
 section='Cabaret'
 function sofa(x,z,rot,width,col){
  const turned=Math.abs(Math.sin(rot))>.7
  block(x,z,turned?1.13:width,turned?width:1.13)
  floor(x,z,(turned?1.23:width)*1.48,(turned?width:1.23)*1.48)
  local(x,0,z,rot,()=>{
   box(0,.237,0,width-.086,.372,.865,oak,wood)
   box(0,.231,.46,width-.138,.034,.044,trim,metal)
   box(0,.062,.407,width-.154,.054,.032,ebony)
   round(0,.876,-.295,width-.107,1.189,.391,col,hide,-.105)
   box(0,1.485,-.364,width-.136,.039,.286,trim,metal)
   const parts=Math.round(width/.245)
   for(let n=0;n<parts;n++){
    const u=(n+.5)/parts-.5
    round(u*(width-.124),.922,-.147,(width-.157)/parts,.963,.198,col,hide,-.101)
    if(n%2===1)cyl(u*(width-.124),.911,-.041,.035,.023,.035,bronze,metal,hp)
   }
   for(let n of [-1,1]){
    round(n*(width*.237-.032),.496,.114,width*.47-.058,.211,.813,col,hide)
    round(n*(width*.5-.063),.619,.012,.151,.581,.983,oak,wood)
    box(n*(width*.5-.063),.853,.438,.126,.051,.103,trim,metal)
   }
  })
 }
 function shade(x,y,z,col){
  cyl(x,y+.033,z,.28,.066,.28,bronze,metal)
  cyl(x,y+.313,z,.04,.601,.04,trim,metal)
  cone(x,y+.636,z,.339,.29,.339,col,wash,0,0,0,1.388)
  cyl(x,y+.496,z,.36,.021,.36,trim,metal)
  cyl(x,y+.789,z,.245,.031,.245,bronze,metal)
 }
 function cup(x,y,z){
  cyl(x,y+.014,z,.242,.026,.242,paper)
  cyl(x,y+.081,z,.142,.135,.142,paper)
  ring(x,y+.152,z,.142,.142,.118,trim,metal,hp)
  cyl(x,y+.151,z,.127,.011,.127,0x361910)
  ring(x+.087,y+.096,z,.079,.073,.15,paper)
 }
 function bistro(x,z,r){
  cyl(x,.054,z,.68,.108,.68,bronze,metal)
  cyl(x,.473,z,.113,.847,.113,trim,metal)
  cyl(x,.849,z,r,.089,r,bronze,metal)
  cyl(x,.902,z,r-.034,.023,r-.034,0x2f4346,tile)
  block(x,z,r,r)
  floor(x,z,r*1.37,r*1.37)
 }
 for(let [x,z,rot,w,col] of [
  [-3.347,2.812,pi,2.37,0x862738],[-3.347,-1.91,0,2.37,0x862738],
  [3.981,-.197,-hp,4.195,0x693045],[3.103,3.511,pi,2.575,0x6d3044]
 ])sofa(x,z,rot,w,col)
 bistro(-3.211,.356,1.478)
 shade(-3.669,.921,.342,key)
 cup(-3.034,.921,.716)
 cup(-3.018,.921,-.051)
 for(let k=0;k<7;k++)box(-2.914,.928+k*.007,.295,.23,.007,.134,k%2?paper:0xb59a8c,coat,0,.15+k*.173)
 bistro(3.047,2.192,.82)
 cup(3.04,.918,2.187)
 table(2.492,-.929,1.61,1.045,.776,0x662b22)
 shade(3.029,.782,-1.183,key)
 for(let j=0;j<6;j++)box(2.518,.782+j*.006,-1.176,.262,.005,.251,j%2?paper:0x9abdb7,coat,0,j*.062)
 // Pocket wire recorder, wound spool and a hand-cut paper label.
 local(2.24,.786,-.847,-.053,()=>{
  round(0,.151,0,.482,.285,.144,0x992323,hide)
  round(0,.161,.045,.468,.261,.097,0xce3728)
  round(-.084,.159,.097,.236,.157,.022,0x17222a,metal)
  round(-.082,.155,.113,.203,.119,.009,0x1d3139,tile)
  for(let j of [-1,1]){
   moving('Wire spindle',-.081+j*.054,.155,.121,()=>{
    ring(0,0,0,.092,.092,.095,paper,metal)
    cyl(0,0,0,.049,.01,.049,bronze,metal,hp)
    for(let k=0;k<3;k++){
     let u=k*TAU/3
     box(Math.cos(u)*.03,Math.sin(u)*.03,.003,.02,.009,.008,paper,coat,0,0,u)
    }
   },(o,t,f)=>o.rotation.z=t*(f===1?2.96:.42))
  }
  for(let j=0;j<8;j++)box(.136,.104+j*.014,.096,.132,.008,.003,0x41171b)
  for(let j=0;j<4;j++)box(-.179+.065*j,.302,.03,.052,.042,.049,j===1?0xffbf37:paper)
  for(let x of [-.168,.174])box(x,.339,-.049,.019,.173,.024,iron,metal)
  round(.003,.423,-.049,.378,.049,.041,0x8e2720,hide)
  label(-.066,.049,.106,.228,.055,'PIANO   /   01','#1c3044',0,0,'#f2d281')
  for(let k=0;k<4;k++)box(-.158+k*.023,.425,-.049,.009,.06,.048,k%2?champagne:trim,metal,0,0,-.124)
  for(let j=0;j<19;j++)box(-.214+.022*j,.026+.006*rnd(),.098,.006+.006*rnd(),.002+.002*rnd(),.006,0x813020,hide)
  for(let k of [-1,1])for(let h of [0,.229])cyl(k*.206,.045+h,.103,.011,.012,.011,bronze,metal,hp)
  cyl(.169,.243,.108,.052,.025,.052,ebony,metal,hp)
  led(.086,.246,.104,.023,.012,.014,key,2.567)
 })
 spots.push({x:2.24,z:.65,lookX:2.24,lookY:.973,lookZ:-.843})
 block(-4.213,-3.76,.816,1.347)
 local(-4.23,0,-3.768,hp,()=>{
  box(0,.69,0,1.317,1.355,.723,oak,wood)
  round(0,1.577,0,1.317,.636,.755,panel)
  label(0,1.534,.384,.981,.19,'MORNING EDITION','#efd0af')
  for(let j=0;j<6;j++){
   const c=j<4?paper:0xbdbaba
   box(0,.84+j*.057,.062,1.084,.04,.652,c)
   box(0,.84+j*.057,.407,1.083,.039,.072,c)
  }
 })
 bag(-3.149,.036,3.901,.966,0xa86634,.13)
 bag(-3.591,.036,3.926,.755,0x40465f,-.44)
 block(-3.33,3.91,1.203,.753)
 // Sway against the ferry's roll, with distinct suspension lengths.
 for(let s of [-1,1]){
  for(let [z,y] of [[-2.486,3.16],[.177,3.343],[2.55,3.177]]){
   const anchor=-s*2.814
   moving('Silk lantern',anchor,4.312,z,()=>{
    pendant(0,y-4.312,0,.91,s>0?key:champagne)
   },(o,t)=>{o.rotation.z=.046*Math.sin(t*1.124+z*.15)})
  }
 }
 lamp(-2.125,2.712,1.837,key,23.962,7.49)
 lamp(2.07,2.59,-.134,key,19.76,6.882,1)
 lamp(-.13,3.182,-3.324,rim,14.277,7.78)

 // Forward. Route counter under a panoramic roof, with a vintage speaking tube.
 section='Bow lounge'
 box(0,.43,-14.972,9.945,.847,.134,oak,wood)
 box(0,.859,-14.845,9.942,.106,.293,bronze,metal)
 box(0,2.413,-14.939,9.9,3.044,.016,0x659bcc,glass)
 box(0,4.217,-14.953,9.98,.821,.21,panel)
 led(0,3.793,-14.795,9.451,.073,.061,rim,1.45)
 led(0,.921,-14.754,9.451,.042,.031,key,1.948)
 for(let s of [-1,1]){
  for(let x of [1.72,3.43,4.436]){
   box(s*x,2.342,-14.893,.091,3.174,.109,bronze,metal)
   box(s*x,2.343,-14.815,.022,3.181,.027,trim,metal)
  }
  stroke(s*3.431,3.784,s*4.433,2.721,-14.828,.053)
  stroke(s*3.431,.929,s*4.433,1.871,-14.828,.053)
  for(let k=0;k<3;k++){
   const v=k*.157
   stroke(s*(.68+v),3.807,s*(1.728+v),2.849,-14.845,.042)
   led(s*(.521+.22*k),3.984,-14.74,.187,.051,.056,key,1.46)
  }
 }
 label(0,4.143,-14.736,3.268,.378,'07   •   NIGHTJAR   •   WEST QUAY','#ffeac7')
 block(0,-14.39,9.023,.198)
 for(let k=0;k<7;k++){
  let x=-4.157+k*1.385
  cyl(x,.597,-14.39,.038,1.174,.038,bronze,metal)
  cyl(x,.075,-14.39,.186,.149,.186,ebony,metal)
  cyl(x,1.213,-14.39,.085,.131,.085,trim,metal)
 }
 for(let y of [.367,.736,1.176])cyl(0,y,-14.39,.039,8.496,.039,trim,metal,0,0,hp)
 for(let s of [-1,1]){
  sofa(3.391*s,-6.637,pi,1.994,s===1?0x355355:0x4c3943)
  bistro(3.441*s,-7.947,.838)
  cup(3.411*s,.922,-8.008)
  pendant(3.417*s,2.967,-7.892,1.122,s===1?rim:key)
 }
 // Observation bar. Brass ribbing follows the countertop radius.
 table(-2.831,-10.63,3.469,1.137,1.115,0x8c4732)
 box(-2.831,.55,-10.63,3.404,1.018,1.074,0x1c3942)
 for(let j=0;j<20;j++)box(-4.454+j*.171,.554,-10.086,.031,.914,.038,bronze,metal)
 box(-2.843,.15,-10.041,3.432,.056,.091,trim,metal)
 led(-2.849,.965,-10.063,3.381,.019,.114,key,1.973)
 for(let x of [-4.353,-1.291]){
  cyl(x,.581,-10.415,.305,1.063,.312,panel)
  cyl(x,1.02,-10.415,.333,.033,.336,bronze,metal)
 }
 poster(-3.67,3.053,-10.817,'WAVE BAND','BRIDGE LINE   /   01','#e9bb7a')
 for(let x of [-4.501,-2.869])cyl(x,3.99,-10.827,.046,1.312,.045,bronze,metal)
 // Podium and illuminated stop buttons.
 local(-2.6,1.126,-10.54,0,()=>{
  round(0,.091,-.045,1.12,.187,.613,panel)
  box(.069,.127,-.044,.899,.103,.532,trim,metal)
  box(.081,.173,-.05,.886,.044,.512,ebony)
  for(let j=0;j<6;j++){
   let x=-.046+j*.082
   box(x,.196,.131,.067,.03,.068,0x47646c,metal)
   box(x,.218,.128,.038,.018,.042,j<3?rim:key,light,0,0,0,1.748)
  }
  // A bent acoustic path and a deep bronze bell with dark inner cone.
  cyl(-.313,.436,-.071,.077,.622,.077,trim,metal)
  cyl(-.313,.221,-.071,.243,.105,.243,bronze,metal)
  for(let k=0;k<3;k++)cyl(-.313,.328+k*.108,-.071,.098,.019,.098,ebony,metal)
  oval(-.313,.719,-.071,.184,.184,.184,bronze,metal)
  cyl(-.196,.72,-.071,.094,.244,.094,trim,metal,0,0,hp)
  oval(-.061,.722,-.071,.113,.113,.113,bronze,metal)
  part(7,-.061,.722,.116,.403,.352,.403,trim,metal,hp)
  cyl(-.061,.722,.286,.352,.034,.352,ebony,coat,hp)
  ring(-.061,.722,.313,.402,.402,.38,champagne,metal)
  ring(-.061,.722,.305,.235,.235,.264,bronze,metal)
  for(let n=0;n<5;n++)box(-.061,.633+n*.044,.308,.124,.013,.021,bronze,metal)
  box(.219,.383,-.084,.496,.323,.106,bronze,metal)
  label(.219,.419,-.024,.457,.168,'BOW  /  01','#f8c792')
  box(.199,.312,-.018,.342,.021,.016,0xffffff,litAir)
  cyl(-.417,.107,.273,.061,.11,.061,vermilion,hide,hp)
 })
 // Printed watch list in a brass clip, with the three live circuits.
 local(-1.821,1.401,-10.548,-.227,()=>{
  box(0,0,0,.403,.492,.044,oak,wood)
  box(0,.006,.027,.371,.457,.018,paper)
  box(0,.226,.045,.171,.062,.027,bronze,metal)
  label(0,.152,.039,.307,.056,'FEED / 07','#282728',0,0,'#dec689')
  for(let j=0;j<3;j++){
   label(.011,.047-j*.076,.039,.248,.056,['01   DECK','02   RELAY','03   PIER'][j],'#18241c',0,0,'#efdec1')
   cyl(-.148,.047-j*.076,.044,.026,.018,.026,0xffffff,litAir,hp)
  }
 })
 spots.push({x:-2.6,z:-8.87,lookX:-2.53,lookY:1.62,lookZ:-10.503})
 for(let j=0;j<4;j++){
  const col=[paper,panel,rim,0xff9c48][j]
  cyl(-4.061+j*.196,1.289,-10.687,.136,.357,.136,col,glass)
  cyl(-4.061+j*.196,1.498,-10.687,.071,.103,.071,col,metal)
  cyl(-4.061+j*.196,1.329,-10.687,.141,.126,.141,paper)
 }
 // Right-side chart display behind the guide. Avoid obstructing sight lines.
 local(4.479,0,-10.556,-hp,()=>{
  box(0,.493,0,2.199,.894,.47,oak,wood)
  round(0,1.034,.036,2.258,.133,.68,bronze,metal)
  box(0,1.409,.094,1.993,.578,.129,panel)
  label(0,1.592,.163,1.767,.187,'SOUTH PORT    /    07','#b0f2ed')
  for(let j=0;j<9;j++){
   box(-.835+.208*j,1.305,.166,.161,.06,.037,0xffffff,litAir)
   box(-.835+.208*j,1.382,.173,.161,.023,.036,trim,metal)
  }
 })
 block(4.428,-10.556,.886,2.36)
 for(let s of [-1,1]){
  local(s*3.438,0,-13.116,s*-.61,()=>{
   round(0,.381,0,1.045,.568,.978,panel)
   round(0,.687,-.347,1.132,.737,.29,oak,wood,.159)
   round(0,.631,.079,.895,.193,.669,0x4e8382,hide)
   for(let h of [-1,1])round(.508*h,.649,.062,.146,.218,.737,bronze,metal)
   cyl(0,.131,0,.698,.237,.698,ebony)
  })
  block(s*3.438,-13.116,1.588,1.565)
 }
 pendant(1.317,3.489,-12.28,.831,rim)
 pendant(-1.641,3.289,-12.52,.91,rim)
 lamp(-2.307,2.534,-9.728,key,19.895,6.52,2)
 lamp(1.977,2.884,-11.045,rim,25.834,8.73)
 lamp(-.121,3.023,-6.723,key,14.778,7.1)
 // Amber path lights pulse red while the line is out and settle to blue-green.
 updates.push((t,focus,state)=>{
  const flare=.5+.5*Math.cos(5.7*t)
  litAir.color.setHex(state===1?0xff1f0b:state===2?0x49ffca:0xffba6b).multiplyScalar(state===1?1.3+4*flare:2.63)
  wash.color.setScalar(state===1?.18+.29*flare:.91)
 })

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

 const bounce=new T.HemisphereLight(0xe8edeb,0x6e5146,.485)
 bounce.name='Sky fill';root.add(bounce)
 function step(t,focus=-1,condition=0){for(const fn of updates)fn(t,focus,condition)}
 function dispose(){root.removeFromParent();for(const obj of owned)obj.dispose();owned.length=updates.length=0}
 step(0)
 return {root,width:10,depth:30,spawn,walls,spots,staff,step,dispose,ready:Promise.resolve()}
}
