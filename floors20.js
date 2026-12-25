// Six contiguous walkable sets per landing. All variation is address-seeded.
// Dimensions in metres. Local -Z faces the station's outer wall.
function makeFloor20(d,k){
 if(!Number.isInteger(k)||k<0||k>5)throw RangeError('Unknown landing floor')
 const sc=new T.Scene(),owned=new Set(),own=o=>{owned.add(o);return o}
 const r={station:d,floor20:k,index:k,sc,own,owned,c:new T.PerspectiveCamera(60,cam.aspect,.055,155),
  blocks:[],people:[],points:[],lamps:[],live:[],finds:[],moving:[],turns:[],seek:-1,guide:0,near:-2,
  x:0,z:4.6,yaw:0,pitch:.21,clock:0,stride:0,view:'walk',slots:[0,1,2].map(n=>floorCast20(d,k,n))}
 const rand=n=>dockSeed19(d.ix,d.iz,2000+k*5000+n)/4294967296
 const pi=Math.PI,hp=pi/2,tau=2*pi,pm=[-1,1]
 const colors=[0xffbb73,0x8ff8fd,0xffba6c,0xff5933,0xffbd57,0xff6038]
 const key=colors[k],cool=[0x79ced4,0xc3dfff,0xe283ab,0x8aeac9,0x7cd9fa,0x81d9ef][k]
 const sky=[0x243035,0x163440,0x321b2a,0x232831,0x193040,0x271729][k]
 const bone=0xe0d9c1,tin=0x849098,brass=0xb57a44,iron=0x303b40,black=0x10181e,oak=0x633b2c,
  wine=0x662534,mint=0x35857b,green=0x385e45,light=0xffe5bb
 const hue=[0x6e3026,0x486b72,0x43555e,0x353940][d.seed%4]
 const H=[6.95,5.06,7.2,11.6,8,6.8][k],out=k===3||k===4
 sc.background=new T.Color(sky);sc.fog=new T.FogExp2(sky,out?.033:.024)
 sc.add(new T.HemisphereLight([0xf9dcb9,0xd8ffff,0xf9c4b8,0x84b3c9,0x86b5d8,0xf4c5ca][k],0x705a46,[.9,1.19,.73,1,.99,.79][k]))
 const cube=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,20)),
  ball=own(new T.SphereGeometry(.5,16,10)),torus=own(new T.TorusGeometry(.49,.014,6,56)),
  cup=own(new T.CylinderGeometry(.5,.28,1,20)),cone=own(new T.CylinderGeometry(.32,.5,1,22))
 const mats=new Map(),plates=new Map(),steps=[]
 const mat=(c,lit=false,map=null)=>{
  const index=c+'-'+lit+'-'+(map?.id??'-')
  if(!mats.has(index)){
   const metal=c===brass||c===tin||c===iron
   mats.set(index,own(lit?new T.MeshBasicMaterial({color:c,map}):
    new T.MeshStandardMaterial({color:c,map,roughness:metal?.29:c===wine?.88:.54,metalness:metal?.67:.12})))
  }
  return mats.get(index)
 }
 const mesh=(g,m,x,y,z,w,h,l,parent=sc)=>{
  const o=new T.Mesh(g,m);o.scale.set(w,h,l);o.position.set(x,y,z);parent.add(o);return o
 }
 const box=(x,y,z,w,h,l,c=iron,b=false,p)=>mesh(cube,mat(c,b),x,y,z,w,h,l,p)
 const cyl=(x,y,z,w,h,c=tin,b=false,p)=>mesh(tube,mat(c,b),x,y,z,w,h,w,p)
 const egg=(x,y,z,w,h,l,c,b=false,p)=>mesh(ball,mat(c,b),x,y,z,w,h,l,p)
 const ring=(x,y,z,w,c=brass,b=false,p)=>mesh(torus,mat(c,b),x,y,z,w,w,w,p)
 const link=(x,y,z,a,b,c,w,color=iron,lit=false,p=sc)=>{
  const v=new T.Vector3(a-x,b-y,c-z),o=cyl((x+a)/2,(y+b)/2,(z+c)/2,w,v.length(),color,lit,p)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
 }
 const group=(x,y,z,p=sc)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const groupBatch=p=>batch16({sc:p,own})
 const lamp=(x,y,z,c,power,reach=7)=>{
  const a=new T.PointLight(c,power,reach,1.9);a.position.set(x,y,z);sc.add(a);r.lamps.push([a,power]);return a
 }
 const halo=(x,y,z,w,h,c,opacity=.33)=>{
  const m=own(new T.SpriteMaterial({color:c,opacity,transparent:true,map:flare,depthWrite:false,blending:T.AdditiveBlending}))
  const o=new T.Sprite(m);o.scale.set(w,h,1);o.position.set(x,y,z);sc.add(o);return o
 }
 // Both plates are local to this room. The caller may wait on ready20 before capturing a frame.
 const waits=[]
 function art(x,y,z,w,h,n=k,angle=0,c=0xe7e7e7){
  if(!plates.has(n)){
   const img=new Image(),map=own(new T.Texture(img))
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   waits.push(new Promise(resolve=>{
    img.onload=()=>{map.needsUpdate=true;resolve(true)}
    img.onerror=()=>resolve(false);img.src=floorArt20(n)
   }))
   plates.set(n,map)
  }
  const o=mesh(plane,mat(c,true,plates.get(n)),x,y,z,w,h,1)
  o.rotation.y=angle;return o
 }
 const sign=(x,y,z,w,h,text,line,c=key,angle=0,p=sc)=>{
  const m=lightbox(x,y,z,w,h,[text.toUpperCase(),line.toUpperCase()],dockHex19(c),'#0b1118')
  own(m.geometry);own(m.material);own(m.material.map);p.add(m);m.rotation.y=angle;return m
 }
 const yAt=r.yAt20=(x,z)=>k===0?(z<=-2?1.6:Math.abs(x)<1.8?1.6*clamp((1.2-z)/3.2,0,1):0):0
 const shade=own(new T.MeshBasicMaterial({map:flare,transparent:true,color:0,opacity:.81,depthWrite:false}))
 const block=(x,z,w,l)=>{
  r.blocks.push([x,z,.28+w*.5,.28+l*.5])
  const o=mesh(plane,shade,x,yAt(x,z)+.026,z,w*1.79,l*1.85,1)
  o.rotation.x=-hp;o.renderOrder=4
 }
 const plinth=(x,z,w,h,l,c=iron,y=yAt(x,z))=>{
  block(x,z,w,l);return box(x,y+h/2,z,w,h,l,c)
 }
 const plank=own(wrap13([1,93,1,2,8,1][k]))
 plank.repeat.set(5,4);plank.anisotropy=6
 const deck=own(new T.MeshStandardMaterial({map:plank,bumpMap:plank,bumpScale:.019,color:[0xc28351,0xb7dee5,0xa78072,0x848e99,0x979fa6,0x916546][k],roughness:.4,metalness:.2}))
 mesh(plane,deck,0,0,0,20,16,1).rotation.x=-hp
 function pendant(x,y,z,color=key,wide=.5){
  cyl(x,(H+y)/2,z,.025,H-y,brass);cyl(x,y+.18,z,.13,.34,brass)
  egg(x,y,z,wide,wide*.83,wide,color,true)
  mesh(cone,mat(brass),x,y+.19,z,wide*1.23,.26,wide*1.23)
  halo(x,y-.04,z,wide*2.3,wide*2.3,color)
 }
 function planter(x,z,h=1.9){
  const y=yAt(x,z)
  block(x,z,.86,.86)
  mesh(cup,mat(oak),x,y+.36,z,.81,.72,.81)
  cyl(x,y+.67,z,.85,.04,brass)
  for(let i=0;i<18;i++){
   const a=i*2.4,m=.27+rand(937+i)*.42,Y=h*(1-m*.5)
   const o=egg(x+Math.sin(a)*m*.61,y+.56+Y*.47,z+Math.cos(a)*m*.61,.2,Y,.1,i%2?green:0x769551)
   o.rotation.order='YXZ';o.rotation.set(.86*m,a,0)
  }
 }
 function stool(x,z,c=wine,y=.76){
  block(x,z,.56,.56);cyl(x,.07,z,.51,.11,iron);cyl(x,y/2,z,.089,y,brass)
  ring(x,.27,z,.44).rotation.x=hp;cyl(x,y-.05,z,.49,.05,brass);cyl(x,y+.01,z,.51,.105,c)
 }
 function couch(x,z,w,c=wine){
  plinth(x,z,w,.32,1.18,oak)
  box(x,.74,z+.48,w,1.02,.24,c)
  for(let s of pm)box(x+s*(w*.5-.13),.55,z,.27,.57,1.16,c)
  const n=Math.round(w)
  for(let j=0;j<n;j++){
   const a=(w-.51)/n,u=x+(j+.5-n*.5)*a
   box(u,.45,z-.1,a-.02,.26,.94,c)
   box(u,.88,z+.24,a-.03,.69,.29,c).rotation.x=.21
   for(let s of pm)egg(u+.18*s,.86,z+.072,.047,.047,.042,brass)
  }
 }
 function glass(x,y,z){
  cyl(x,y+.01,z,.118,.02,bone);cyl(x,y+.07,z,.015,.124,tin)
  mesh(cup,mat(brass),x,y+.176,z,.131,.104,.131)
  cyl(x,y+.232,z,.119,.015,wine)
 }
 // A deep vista through the frame, with a closer inset alcove at right.
 art(0,4,-18,45,19.3)
 for(let s of pm){
  art(s*14,4,0,30,12.86,k,-s*hp,0x9daab7)
  if(!out){
   box(9.97*s,H/2,0,.18,H,16,black)
   for(let z of [-7.8,-3.9,0,3.9,7.8]){
    box(9.72*s,H/2,z,.34,H,.21,k===1?tin:oak)
    box(9.53*s,H*.45,z,.022,H*.72,.048,s===1?key:cool,true)
   }
   for(let y of [.17,H-.24])box(9.78*s,y,0,.22,.25,16,brass)
  }
 }
 // Back wall contains the lift shaft and a second glazed opening.
 box(0,H*.5,8.13,20,H,.23,black)
 for(let s of pm){
  box(.69*s,1.6,7.95,1.35,3.19,.08,iron)
  box(1.46*s,1.62,7.83,.042,3.25,.038,key,true)
  for(let j=0;j<24;j++)box(s*(1.81+j*.34),H*.5,7.87,.108,H,.23,k===1?tin:iron)
 }
 sign(0,3.51,7.75,2.73,.62,'LIFT',d.name,key,pi)
 if(k===4)art(-5.64,2.47,7.67,6.78,3.81,k+6,pi,0xaab6be)
 if(!out){
  box(0,H+.11,0,20,.22,16,black)
  for(let x=-9;x<=9;x+=3)box(x,H-.08,0,.21,.17,16,iron)
  box(0,.42,-7.88,20,.84,.19,iron)
  for(let x=-9.8;x<=9.9;x+=2.45)box(x,H/2,-7.76,.103,H,.2,tin)
  for(let y of [.9,H-.6])box(0,y,-7.76,20,.104,.21,iron)
  if(k===0)art(9.77,2.35,1.95,7.42,4.17,k+6,-hp,0xcac5be)
  for(let j=0;j<17;j++){
   const z=-7.3+j*.91
   box(-9.71,H*.51,z,.13,H*.82,.81,k===1?0x668589:k===0?oak:hue)
   for(let y of [1.15,2.14,3.13])box(-9.63,y,z,.052,.033,.806,brass)
  }
  art(-9.56,H*.49,1.56,7.46,3.2,k,hp,0x8e999f)
  for(let j=0;j<5;j++)box(-9.51,H*.49,-2.18+j*1.873,.142,3.35,.053,iron)
 }
 let points
 if(k===0){
  // The sleeping level is approached via a broad central flight.
  points=[[-2.04,-3.74],[-4.6,1.81],[4.72,2.54]]
  box(0,.794,-5,20,1.588,6,oak)
  mesh(plane,deck,0,1.6,-5,20,6,1).rotation.x=-hp
  for(let i=0;i<10;i++){
   const z=1.04-i*.32,h=(i+1)*.16
   box(0,h/2,z,3.6,h,.32,oak)
   box(0,h-.045,z+.158,3.48,.024,.02,i%2?brass:key,i%2===0)
  }
  for(let s of pm){
   block(s*1.81,-.39,.084,3.25);block(s*5.9,-2,8.2,.1)
   box(s*5.9,1.6,-1.96,8.2,.11,.14,brass)
   for(let j=0;j<=10;j++){
    const x=s*(1.81+j*.8)
    cyl(x,2.06,-2,.037,.91,brass)
    cyl(s*1.81,2.04-j*.16,-2+j*.32,.047,.91,brass)
   }
   box(s*5.9,2.53,-2,8.18,.084,.074,oak)
   link(s*1.81,2.53,-2,s*1.81,.93,1.2,.072,oak)
   for(let j=0;j<14;j++){
    const x=s*(9.77-.138*j)
    cyl(x,4.12,-7.47+.12*Math.cos(j*pi),.213,5.28,hue)
   }
   // Slat light at the perimeter and low bookshelves beneath the mezzanine.
   for(let y of [0,.53,1,1.45])box(5.67*s,y+.044,-1.78,6.23,.086,.49,oak)
   for(let j=0;j<86;j++){
    const row=(j/30)|0
    const x=5.67*s+(j%30-15)*.173,h=.16+.19*rand(80+j)
    box(x,.09+row*.509+h/2,-1.715,.146,h,.36,[hue,mint,wine,bone,oak][Math.floor(rand(j)*5)])
   }
   for(let j=0;j<18;j++)box(s*5.15,6.68,-7.55+j*.59,9.57,.21,.11,oak)
  }
  plinth(4.01,-5.61,4.36,.34,3.31,oak)
  box(4.01,2.13,-5.61,4.23,.32,3.28,bone)
  box(4.01,2.26,-5.12,4.32,.25,2.36,hue)
  box(4.01,2.36,-5.93,4.32,.18,.61,0xb08766)
  for(let s of pm){
   egg(4.04+s*.93,2.42,-6.68,1.72,.53,.88,bone).rotation.y=s*.12
   const x=4.04+s*2.73
   plinth(x,-6.63,.8,.62,.76,oak)
   cyl(x,2.48,-6.63,.067,.62,brass)
   mesh(cone,mat(light,true),x,2.78,-6.63,.56,.39,.56)
  }
  planter(-8.51,-5.5,3.76);planter(8.65,6.42,2.7)
  // A letter left open at a second-floor writing desk.
  block(-5.61,-6.56,3.61,1.21)
  box(-5.61,2.43,-6.56,3.68,.094,1.24,oak)
  for(let side of pm){
   box(-5.61+1.53*side,2,-6.56,.15,.81,1.1,oak)
   for(let i=0;i<6;i++)box(-5.61+1.36*side,2.5+.082*i,-6.57,.51,.074,.73,i%2?green:bone).rotation.y=i*.21
  }
  for(let i=0;i<3;i++)box(-5.61,2.49+.013*i,-6.41,.37,.012,.54,bone).rotation.y=i*.21
  link(-5.92,2.54,-6.52,-5.84,2.54,-6.31,.021,black)
  box(-5.58,3.34,-7.56,1.71,1.66,.117,oak)
  sign(-5.58,3.84,-7.488,1.47,.46,'LOFT 41',d.name)
  for(let i=0;i<5;i++){
   const x=-6.11+i*.265
   cyl(x,3.35,-7.431,.029,.159,brass).rotation.x=hp
   if(i===2)continue
   box(x,3.19,-7.368,.179,.27,.034,tin)
  }
  ring(-5.58,3.29,-7.33,.142,brass)
  box(-5.58,3.12,-7.33,.048,.226,.028,brass)
  for(let j=0;j<3;j++)box(-5.55,3.03+j*.051,-7.33,.079,.027,.029,j===2?mint:brass)
  pendant(-5.65,3.68,-6.49,light,.38)
  lamp(-5.65,3.67,-6.49,key,7,4)
  for(let [i,c] of [0x521d25,0x9c663a,hue].entries())box(-5.95,.015+i*.002,2.62,5.91-i*.24,.006,3.74-i*.19,c)
  couch(-5.56,4.28,4.46,hue)
  for(let j=0;j<3;j++){
   const x=-6.83+j*.94
   box(x,.89,4.17,.59,.59,.25,j%2?bone:oak).rotation.set(.29,0,.27)
  }
  plinth(-6.59,2.01,2.34,.42,1.31,oak)
  for(let i=0;i<5;i++)box(-6.92,.467+.067*i,2.02,.51,.065,.71,i%2?bone:wine).rotation.y=i*.12
  glass(-6.12,.42,1.98)
  pendant(-6.4,2.57,1.98,light,.91)
  plinth(6.8,1.35,3.54,1.01,1.44,iron)
  box(6.8,1.052,1.35,3.66,.088,1.53,bone)
  for(let x of [5.57,6.8,8.03]){
   pendant(x,2.94,1.35)
   cyl(x,1.113,1.42,.39,.032,bone);glass(x+.34,1.101,1.33)
   stool(x,2.64,hue)
  }
  // Double-height paper mobiles.
  for(let i=0;i<13;i++){
   const a=i*2.4,x=Math.sin(a)*1.55,z=-3.5+Math.cos(a)*1.25,y=4.39+i*.163
   cyl(x,(H+y)/2,z,.012,H-y,oak)
   egg(x,y,z,.41,.52,.41,i%4?light:key,true);ring(x,y,z,.406).rotation.x=hp
  }
  lamp(0,4.3,-4.59,key,25);lamp(5,3,-5,light,9)
  lamp(-6.47,2.41,2,key,12);lamp(6.7,2.65,1,cool,11)
 }else if(k===1){
  points=[[1.83,-2.58],[-4.59,1.04],[5.61,-.63]]
  // Sterile suite with articulated lamps, instrument boom, twin monitors and a prep bay.
  for(let s of pm){
   box(6.87*s,2.51,-7.55,6.31,5.03,.24,0x9cb9bc)
   for(let i=0;i<6;i++){
    const x=s*(4.43+.87*i)
    plinth(x,-6.94,.846,3.21,.88,0x96a8a8)
    box(x,1.97,-6.48,.73,1.84,.048,iron)
    for(let j=0;j<4;j++)box(x,1.19+j*.438,-6.444,.72,.035,.042,j===2?cool:tin,j===2)
    box(x+.18,.89,-6.43,.27,.06,.04,brass)
   }
   for(let y of [.37,1.37,3.57])box(s*9.53,y,0,.102,.084,15.69,tin)
   for(let i=-2;i<=2;i++){
    const x=s*5+i*1.82
    box(x,4.92,0,1.66,.17,15.9,0x5c7a7f)
    for(let z of [-5,-1,3])box(x,4.8,z,1.06,.068,2.21,i===0||i===2?0xcefeff:tin,i===0||i===2)
   }
   for(let i=0;i<3;i++)box(s*(3+i*.08),.015,0,.033,.02,14.9,i?bone:mint)
   // Wheeled cart.
   const v=s*6.12,z=s<0?.63:2.38
   plinth(v,z,1.71,.88,.78,tin)
   for(let j=0;j<4;j++){
    box(v,.18+.196*j,z+.396,1.6,.156,.022,0xc9dbd8)
    box(v,.18+.196*j,z+.433,.62,.051,.048,iron)
    cyl(v-.57+.36*j,1.014,z,.106,.27,j%2?mint:brass)
    cyl(v-.57+.36*j,1.163,z,.084,.051,bone)
   }
   for(let j of pm){
    const x=v+j*.74
    cyl(x,.64,z,.033,1.24,iron);ring(x,.099,z+.33,.18,iron)
   }
  }
  art(-6.84,1.93,-6.4,5.5,3.09,k+6)
  const z=-2.05
  block(0,z,1.58,3.29);box(0,.17,z,1.33,.33,2.71,tin)
  cyl(0,.47,z,.85,.8,iron)
  box(0,.86,z,1.42,.18,3.13,tin)
  for(let j=0;j<4;j++)box(0,1.03,z+1.13-.762*j,1.37,.19,.74,mint)
  egg(0,1.18,z-1.13,.91,.19,.51,bone)
  for(let s of pm){
   link(s*.76,.93,-3.29,s*.76,.93,-.84,.064,tin)
   const x=s*.8,Z=-2.4+s*.37
   cyl(2.61*s,4.55,Z,.135,.92,bone)
   link(s*2.61,4.15,Z,x,3.74,Z,.152,tin)
   const g=group(x,3.36,Z);g.rotation.set(-.47,0,s*-.33)
   cyl(0,0,0,1.54,.174,bone,false,g)
   for(let i=0;i<13;i++)cyl(.56*Math.sin(i*.524),-.091,.56*Math.cos(i*.524),.209,.067,cool,true,g)
   cyl(0,-.19,0,.14,.29,iron,false,g);groupBatch(g)
   halo(x,3.12,Z,2,1,cool)
  }
  for(let x of [-2.29,2.29]){
   block(x,-4.29,1,.67)
   cyl(x,1.24,-4.29,.096,2.47,tin)
   box(x,1.94,-4.29,1.38,.95,.18,black)
   for(let i=0;i<22;i++){
    const X=x-.576+i*.054
    const m=box(X,1.95,-4.181,.027,.32,.028,i%7?key:0xbfff96,true,group(0,0,0))
    r.live.push(m)
   }
   box(x,1.547,-4.18,1.23,.042,.032,brass,true)
  }
  mesh(cup,mat(tin),-5.53,1.021,.75,.211,.279,.211)
  cyl(-5.53,1.038,.75,.212,.063,bone)
  box(-5.407,1.038,.75,.089,.063,.013,bone)
  sign(0,3.42,-7.52,4.78,1.11,'MERCY ANNEX','SURGERY   /   BAY  0'+(1+d.seed%8))
  lamp(0,3.08,-1.84,0xaaffff,23);lamp(-5,3,.23,cool,18);lamp(5.72,3,2.14,0x97f4e5,19)
  lamp(0,3,-6,0xffac7d,16)
 }else if(k===2){
  points=[[1.93,-2.47],[-5.66,.54],[4.67,1.45]]
  // A brass-backed crescent bar flanked by velvet conversation booths.
  const red=d.seed%2?wine:0x154440
  for(let s of pm){
   for(let i=0;i<31;i++){
    const x=s*(3.71+i*.204)
    cyl(x,H*.5,-7.45+.23*Math.cos(i*.81),.266,H,red)
   }
   for(let i=0;i<14;i++){
    const z=-6.84+i
    link(s*9.44,3.71,z,s*6.71,6.94,z,.098,brass)
    link(s*9.37,3.71,z,s*6.64,6.94,z,.026,key,true)
   }
   const x=6.54*s
   couch(x,4.18,4.27,red)
   block(x,2.17,1.52,1.52)
   cyl(x,.34,2.17,.21,.68,brass);cyl(x,.676,2.17,1.49,.093,oak)
   for(let u of pm)glass(x+u*.26,.72,2.14+.19*u)
   pendant(x,2.76,2.16,light,.64)
   planter(8.94*s,.38,3.08)
   planter(8.23*s,-5.82,2.83)
   lamp(x,2.27,2.4,cool,12)
  }
  const z=-4.24
  plinth(0,z,8.27,1.13,1.42,oak)
  box(0,1.154,z,8.32,.107,1.57,brass)
  for(let j=-30;j<=30;j++)cyl(j*.133,.57,z+.699,.092,1.03,j%3?red:brass)
  for(let i of pm){
   const x=i*4.09
   cyl(x,.56,z,1.41,1.13,oak);cyl(x,1.153,z,1.56,.113,brass)
   for(let u=0;u<2;u++)stool(i*(3.63+.81*u),z+1.56,red)
  }
  for(let j=-4;j<=4;j++)glass(j*.79,1.21,z+.29)
  box(0,1.036,z+.754,8.16,.048,.04,key,true)
  box(0,.23,z+.867,8.13,.067,.067,brass)
  art(0,2.29,-7.56,7.58,4.26,k+6,0,0xc7aba1)
  plinth(0,-7.23,7.4,1.05,.84,black)
  for(let row=0;row<3;row++){
   const Y=1.11+row*.73
   box(0,Y,-7.19,7.34,.074,.71,brass)
   box(0,Y+.04,-6.842,7.34,.023,.022,light,true)
   for(let j=-15;j<=15;j++){
    const x=j*.218,h=.295+.14*rand(j+65*row),c=[red,mint,brass,0x703a21][(j+24+row)%4]
    cyl(x,Y+h/2+.04,-7.13,.167,h,c);cyl(x,Y+h+.115,-7.13,.081,.16,c)
    cyl(x,Y+h*.49,-7.13,.173,.141,j%2?bone:oak)
   }
  }
  box(1.96,1.223,-4.39,.574,.029,.551,bone).rotation.y=.21
  box(2.14,1.241,-4.34,.115,.012,.154,wine).rotation.y=.21
  cyl(1.84,1.252,-4.34,.472,.024,black)
  cyl(1.84,1.27,-4.34,.159,.016,wine)
  ring(1.84,1.269,-4.34,.411,iron).rotation.x=hp
  sign(0,3.89,-7.04,5.71,1.21,'THE LOW ROOM','HOTEL    /    NIGHT   LOUNGE')
  for(let n=0;n<4;n++){
   const w=2.09+n*1.02,y=3.86+n*.53
   ring(0,y,-2.04,w).rotation.x=hp
   ring(0,y-.07,-2.04,w*.976,key,true).rotation.x=hp
   for(let i=0;i<34;i++){
    const a=i*tau/34,x=w*.48*Math.cos(a),z=-2.04+w*.48*Math.sin(a)
    cyl(x,y-.31,z,.045,.3+.27*rand(i+n*40),i%4?brass:light,i%4===0)
    if(i%17===0)cyl(x,(H+y)/2,z,.042,H-y,brass)
   }
  }
  halo(0,3.59,-1.87,4.5,1.24,key)
  lamp(0,3.54,-2.12,key,23);lamp(-3.19,2.16,-5.23,key,11);lamp(3.19,2.16,-5.23,cool,12)
 }else if(k===3){
  points=[[.95,-4.83],[-2.78,-1.94],[2.65,2.12]]
  // Food carts face inward along a rain-slick street. Unevenly suspended festoons.
  block(0,-7.86,20,.25)
  box(0,.41,-7.86,20,.82,.27,black)
  box(0,.815,-7.86,20,.048,.28,cool,true)
  const titles=[['NOODLES','Bone broth  /  Hot oil'],['SWEETS','Pear ice  /  Milk tea'],['ROAST','Rice  /  Broth  /  Plum'],['BUNS','Steam basket  /  24H']]
  for(let s of pm){
   block(8.09*s,0,3.63,16)
   box(s*8.12,5.78,0,3.49,11.56,16,iron)
   for(let i=0;i<4;i++){
    const y=4.12+i*1.96
    box(s*6.26,y,0,.52,.19,16,black)
    for(let j=-5;j<=5;j++){
     const lit=rand(j+i*19+s*103)>.5
     box(s*6.35,y+.78,j*1.33,.084,1.19,1.04,lit?(j%2?0xb37f45:0x8db4c6):black,lit)
     box(s*6.29,y+.78,j*1.33,.12,1.19,.056,iron)
    }
   }
   for(let j of [-1,1]){
    const n=(s+1)+(j+1)/2,x=4.79*s,z=3.08*j+s*.53,c=[wine,mint,oak,hue][n]
    if(j===s)art(6.31*s,1.94,z,5.1,2.87,k+6,-s*hp,0xdbb39a)
    plinth(x,z,1.71,1.03,4.81,c)
    box(x,1.06,z,1.84,.11,4.88,tin)
    box(x-.86*s,.93,z,.025,.041,4.7,j===s?key:cool,true)
    for(let f of pm){
     cyl(x-.73*s,1.92,z+2.36*f,.069,3.81,iron)
     link(x-.71*s,2.46,z+2.36*f,x-1.51*s,2.96,z+2.36*f,.058,tin)
    }
    for(let i=-8;i<=8;i++){
     const v=z+.288*i
     box(x,3.28,v,3.66,.104,.284,i%3?c:bone).rotation.z=s*.174
     box(x-s*1.79,2.79,v,.057,.41+.083*rand(i),.28,i%3?c:bone)
    }
    sign(x-1.02*s,3.77,z,3.84,.93,...titles[n],j===s?key:cool,-s*hp)
    for(let m of pm){
     const v=z+m*1.66,u=x-1.18*s
     cyl(u,2.83,v,.025,.89,iron)
     egg(u,2.24,v,.48,.76,.48,m===s?key:light,true)
     for(let j of pm)cyl(u,2.24+j*.352,v,.26,.07,iron)
     for(let i=-3;i<=3;i++)ring(u,2.24+i*.068,v,.486-.014*i*i,oak).rotation.x=hp
     halo(u,2.28,v,1.33,1.69,key,.45)
     for(let i=0;i<3;i++){
      const a=x-.46*s,b=z+m*(.74+i*.49)
      mesh(cup,mat(bone),a,1.21,b,.392,.194,.392)
      cyl(a,1.319,b,.364,.033,oak)
      for(let j=0;j<4;j++)egg(a+.084*Math.sin(j*1.73),1.342,b+.091*Math.cos(j*1.73),.092,.054,.096,j===1?green:key)
      for(let j of pm)link(a-.156,1.34,b+j*.023,a+.186,1.45,b+j*.023,.011,brass)
     }
    }
    cyl(x,1.383,z,.821,.551,tin)
    for(let m of pm)ring(x,1.47+m*.14,z,.826,tin).rotation.x=hp
    const mist=Array.from({length:7},()=>halo(x,1.8,z,.7,.8,0xb6d3c9))
    steps.push(t=>mist.forEach((o,i)=>{
     const v=(t*.57+i/7)%1
     o.position.set(x-.4*s*v,1.72+v*1.48,z+.23*Math.sin(v*5+t))
     o.scale.set(.52+v,.61+v*1.18,1);o.material.opacity=.29*(1-v)
    }))
    lamp(x-s*1.6,2.28,z,n%3?0xff8541:cool,13,5.89)
   }
   for(let z of [-6.2,.31,6.42]){
    const x=s*3.92
    plinth(x,z,1.32,.47,.92,oak)
    for(let i=0;i<4;i++)box(x,.11+i*.118,z,1.33,.064,.93,brass)
    for(let i=0;i<20;i++)egg(x+(i%5-2)*.224,.51+.094*rand(i),z+(Math.floor(i/5)-1.5)*.204,.222,.213,.216,i%3?0xbd4922:0xb59844)
   }
   // Gutter and inset drain grates.
   box(2.19*s,.012,0,.205,.017,15,black)
   for(let i=0;i<90;i++)box(2.19*s,.023,i/6-7.5,.201,.012,.036,tin)
  }
  for(let j=0;j<4;j++){
   const z=-6.23+j*3.32
   for(let i=-7;i<7;i++){
    const a=i*.72,h=4.02+.031*i*i
    link(a,h,z,a+.72,4.02+.031*(i+1)**2,z,.023,black)
    if(i%2)egg(a,h-.14,z,.24,.33,.24,j%2?light:key,true)
   }
  }
  // Shopfront beyond the gate and wet street break up the distant skyline.
  block(2.52,-5.99,1.07,1.12)
  cyl(2.52,.393,-5.99,.13,.786,iron);cyl(2.52,.801,-5.99,1.13,.081,oak)
  mesh(cup,mat(bone),2.52,.981,-5.99,.526,.267,.526)
  ring(2.52,1.119,-5.99,.525,brass).rotation.x=hp
  link(2.52,.88,-5.83,2.44,.98,-5.792,.017,brass)
  link(2.44,.98,-5.792,2.51,1.118,-5.729,.017,brass)
  sign(0,4.24,-7.87,4.6,1.05,'RAIN MARKET',d.name,cool)
  lamp(.31,3,-5.47,cool,10)
 }else if(k===4){
  points=[[-.32,-2.71],[-4.79,.12],[5.73,2.59]]
  // Twin rails and moving stock remain behind the continuous platform barrier.
  block(0,-6.02,20,4.21)
  box(0,.021,-6.05,20,.033,4.04,black)
  for(let s of pm){
   box(s*5,.018,-3.36,10,.029,.31,0xe1b755)
   for(let i=0;i<32;i++){
    const x=s*(.156+i*.312)
    box(x,.038,-3.36,.176,.018,.24,0xc58b33)
    if(i%4===0)box(x,.017,-6.24,.31,.118,3.12,iron)
   }
   box(0,.166,-6.12+s*.872,32,.17,.098,tin)
   // Station furniture, vending bank and island seating.
   for(let z of [-2.91,2.64,6.46]){
    const x=s*8.26
    plinth(x,z,.62,5.94,.6,iron)
    for(let n of pm)link(x,3.22,z,x+n*3,5.84,z,.219,tin)
    box(x,1.47,z,.661,.53,.635,0xde892d)
    box(x,2.71,z,.678,.078,.647,cool,true)
   }
   const x=s*5.11,z=s<0?2.12:4.61
   block(x,z,4.16,1.13)
   for(let j=-2;j<=2;j++){
    const u=x+j*.829
    box(u,.5,z,.776,.109,.917,tin)
    box(u,.91,z+.379,.776,.933,.104,j%3?iron:0x366577).rotation.x=.16
    cyl(u,.24,z,.094,.48,iron)
    box(u-.4,.738,z,.061,.068,.74,brass)
   }
   lamp(s*5.6,3.95,-1.51,cool,16)
  }
  for(let j=-5;j<=5;j++){
   const x=j*2
   box(x,.65,-4,.093,1.26,.096,tin)
   box(x,.49,-3.98,.126,.11,.128,key,true)
   if(j<5){
    box(x+1,.23,-4,1.97,.41,.12,iron)
    for(let y of [.61,1.18])box(x+1,y,-4,2.05,.061,.063,tin)
   }
  }
  for(let i=-3;i<=3;i++){
   const z=i*2.63
   box(0,6.11,z,26,.42,.22,iron)
   for(let x of [-6.21,0,6.21])box(x,5.87,z,5.42,.06,.077,cool,true)
  }
  for(let i=-9;i<=9;i++){
   const x=i*1.275
   box(x,6.48,0,1.21,.113,16,i%3?0x46626b:iron)
  }
  for(let s of pm){
   const x=4.43*s
   box(x,4.13,-3.81,6.52,1.39,.22,black)
   for(let u of pm)cyl(x+2.58*u,5.13,-3.81,.054,1.92,tin)
   sign(x,4.14,-3.684,6.41,1.25,s===1?'09   EAST':'09   WEST','Meridian Rail   /   02:36',s===1?key:cool)
  }
  for(let s of pm){
   box(-5.11+.121*s,.563,2.12,.233,.011,.136,bone)
   box(-5.11+.121*s,.573,2.084,.219,.012,.021,wine)
   cyl(-5.11+.021*s,.577,2.144,.022,.01,iron)
  }
  art(-9.87,2.61,1.04,8.77,4.93,k+6,hp)
  const stock=r.train=group(0,0,-6.36),doors=[]
  for(let j=-1;j<=1;j++){
   const x=11.16*j
   box(x,.736,0,10.97,.74,3.14,0x58666a,false,stock)
   box(x,3.37,0,10.97,.57,3.14,tin,false,stock)
   box(x,2,-1.55,10.96,2.72,.04,0x213849,true,stock)
   box(x,1.21,0,10.97,.38,3.12,iron,false,stock)
   box(x,1.38,1.592,10.97,.061,.044,key,true,stock)
   for(let n of pm){
    box(x+n*5.32,2.19,0,.3,2.28,3.06,iron,false,stock)
    for(let i=0;i<4;i++){
     const u=x+n*(1.49+i*1.04)
     box(u,2.12,1.44,.96,1.37,.091,i%3?0x8c9486:0xceb27e,true,stock)
     box(u-.52*n,2.16,1.54,.087,2.02,.113,iron,false,stock)
     box(u,2.79,1.519,.91,.044,.068,light,true,stock)
     box(u,1.61,1.553,.775,.4,.071,iron,false,stock)
     if(rand(i+j*84+n*20)>.35){
      egg(u,2.24,1.56,.27,.349,.143,black,false,stock)
      egg(u,1.81,1.571,.58,.652,.152,black,false,stock)
     }
    }
    const g=group(x+n*.479,0,1.626,stock)
    box(0,2.16,0,.93,1.96,.086,tin,false,g)
    box(0,2.28,.053,.681,.94,.082,0x213d4b,true,g)
    box(0,2.87,.102,.63,.041,.042,key,true,g)
    doors.push([g,g.position.x,n])
   }
   for(let z of [-1,1])box(x,3.11,z,10.81,.067,.076,light,true,stock)
  }
  groupBatch(stock)
  lamp(0,3.47,-2.86,key,14);lamp(.55,3.85,4.7,cool,13)
  // Quadratic approach, precise stop, doors slide, then depart down the line.
  const ease=a=>.5-.5*Math.cos(pi*clamp(a,0,1))
  steps.push(t=>{
   const u=(t+5.58)%17
   stock.position.x=u<5?-32*((5-u)/5)**2:u>12?32*((u-12)/5)**2:0
   const a=ease((u-5.38)*1.6)-ease((u-10.89)*1.6)
   for(let [m,x,n] of doors)m.position.x=x+.87*n*a
  })
 }else{
  points=[[-.91,-2.82],[-5.12,.09],[5.42,1.11]]
  // Live radio hall. Acoustic shells, velvet wings, ribbon mics and rotating tape transports.
  art(0,3.54,-7.61,11.89,6.68,k+6,0,0xd1a8a3)
  const red=d.seed%2?0x6c2531:0x4b264a
  for(let s of pm){
   for(let j=0;j<28;j++){
    const x=s*(4.16+.205*j)
    cyl(x,3.36,-6.96+.168*Math.cos(j*.87),.291,6.72,red)
    egg(x,6.13,-6.87,.66,1.23+Math.sin(j*.49)*.69,.76,red)
   }
   for(let j=0;j<12;j++){
    const x=s*(1.23+.65*j)
    box(x,H-.55+.31*Math.cos(x),-.27,.37,.27,12.58,oak)
    box(x,H-.696+.31*Math.cos(x),-.27,.16,.032,6.69,j%3?brass:cool,j%3===0)
   }
   // Two banks of folding seats face the sound stage.
   for(let j=0;j<3;j++){
    const z=2.39+1.81*j
    block(5.67*s,z,5.83,1.05)
    for(let u=0;u<6;u++){
     const x=s*(3.31+u*.939)
     box(x,.49,z,.87,.194,.794,red);box(x,.881,z+.423,.884,.962,.175,red).rotation.x=.14
     cyl(x,.24,z,.137,.49,iron)
     box(x+.449*s,.709,z,.09,.116,.898,oak)
     box(x,1.191,z+.561,.227,.08,.023,brass)
    }
   }
   box(2.51*s,.017,3.78,.046,.022,8.07,brass)
   for(let z of [1.59,3.42,5.24,7.06])box(s*2.67,.043,z,.239,.042,.128,key,true)
   const x=6.32*s
   plinth(x,-4.76,2.79,3.58,1.33,black)
   for(let i of pm){
    const u=x+i*.697
    cyl(u,2.48,-4.06,1.21,.093,iron).rotation.x=hp
    const wheel=group(u,2.48,-3.99)
    for(let j=0;j<6;j++){
     const a=j*pi/3
     cyl(.395*Math.sin(a),.395*Math.cos(a),0,.228,.04,black,false,wheel).rotation.x=hp
    }
    groupBatch(wheel);cyl(u,2.48,-3.92,.18,.14,brass).rotation.x=hp
    if(s<0&&i===1)box(0,.419,.065,.071,.236,.033,bone,false,wheel)
    ring(u,2.48,-3.95,1.19,cool,true)
    steps.push(t=>wheel.rotation.z=i*t*1.24)
    for(let j=0;j<4;j++){
     box(u,.52+j*.316,-4.041,1.21,.25,.157,iron)
     for(let h=0;h<6;h++)cyl(u-.45+h*.17,.52+j*.316,-3.95,.092,.124,h===1?key:tin,h===1).rotation.x=hp
    }
   }
   const a=s*7.54
   plinth(a,-1.19,2.71,.95,1.41,oak)
   box(a,.973,-1.19,2.67,.07,1.36,iron)
   for(let j=0;j<17;j++){
    const u=a-1.19+j*.149
    box(u,1.016,-.928,.023,.014,.559,black)
    box(u,1.053,-.753-rand(j)*.39,.105,.049,.103,bone)
    for(let i=0;i<3;i++)cyl(u,1.071,-1.38-.17*i,.071,.12,i===0?brass:tin)
    const led=box(u,1.56,-1.82,.111,.47,.061,j%4?cool:key,true,group(0,0,0))
    r.live.push(led)
   }
   for(let v of [-2.83,2.37]){
    link(s*4.81,6.18,v,s*3.97,5.24,v,.175,tin)
    const head=group(s*3.97,5.24,v);head.rotation.set(.31,0,-s*.49)
    cyl(0,0,0,.61,.93,black,false,head);cyl(0,-.47,0,.53,.034,cool,true,head)
    halo(s*3.72,4.89,v,1.41,1.41,cool,.29)
   }
   lamp(s*5.66,2.96,-2.39,cool,14)
   lamp(s*4.29,2.39,3.91,key,10)
  }
  block(.11,-5.36,3.9,1.61)
  box(.11,.967,-5.36,3.96,.147,1.69,oak)
  for(let s of pm){
   const x=.11+1.54*s
   box(x,.49,-5.36,.193,.98,1.56,brass)
   for(let j=0;j<5;j++)box(x-s*.34,1.054+j*.018,-5.25,.531,.015,.72,bone).rotation.y=.14*j
   glass(x,1.051,-5.11)
  }
  for(let i=-1;i<=1;i++){
   const x=i*1.66+.38,z=-3.81+Math.abs(i)*.28
   block(x,z,.32,.32)
   cyl(x,.08,z,.418,.098,brass)
   cyl(x,.717,z,.051,1.34,tin)
   link(x,1.364,z,x+.38,1.58,z+.28,.039,tin)
   egg(x+.38,1.58,z+.28,.214,.387,.214,brass)
   for(let n=-3;n<=3;n++)ring(x+.38,1.58+n*.037,z+.28,.216,iron).rotation.x=hp
  }
  sign(0,3.75,-6.69,5.81,1.38,'ON AIR','Studio Nine    /    FM '+(83+d.seed%22)+'.8')
  halo(0,3.73,-6.42,6.95,2.74,key,.32)
  lamp(.31,3.51,-4.8,key,21)
 }
 if(out){
  const rain=[]
  for(let j=0;j<1800;j++){
   const x=(rand(811+j)-.5)*27,y=rand(2881+j)*14,z=k===4?-4-rand(211+j)*8:(rand(77+j)-.5)*19
   if(k===3&&Math.abs(x)>3.07&&y<5)continue
   rain.push(x,y,z,x+.023,y-.192,z+.011)
  }
  const geometry=own(new T.BufferGeometry())
  geometry.setAttribute('position',new T.Float32BufferAttribute(rain,3))
  r.drizzle=new T.LineSegments(geometry,own(new T.LineBasicMaterial({color:0xbfd9ec,transparent:true,depthWrite:false,opacity:.19})))
  sc.add(r.drizzle)
 }
 r.ready20=Promise.all(waits)
 r.fill=lamp(0,2.43,3,0xffe2c9,2.69,4.26)
 batch16(r)
 const mirror=own(new Reflector(own(new T.PlaneGeometry(20,16)),{textureWidth:544,textureHeight:306,multisample:0,clipBias:.0005}))
 mirror.material.vertexShader=wm.vertexShader
 mirror.material.fragmentShader=wm.fragmentShader.replace('float rip=sin',out?'float rip=sin':'float rip=0.*sin').replace('*.04)+off',out?'*.032)+off':'*.011)+off').replace('.39+.48',out?'.34+.43':k===0?'.13+.18':'.24+.33')
 mirror.material.uniforms.phase={value:0};mirror.material.uniforms.pool17=wm.uniforms.pool17
 mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=2
 mirror.rotation.x=-hp;mirror.position.y=.007;sc.add(mirror);r.mirror=mirror
 const person=(id,x,z,yaw)=>{
  const b=openWard18(k,id)
  b.owned.forEach(own)
  if(b.fabric)r.fabric=b.fabric
  const a=b.actor,y=yAt(x,z)
  a.x=x;a.z=z;a.home=yaw
  a.o.position.set(x,y+.024,z);a.o.rotation.y=yaw;a.shadow.position.set(x,y+.024,z)
  sc.add(a.o,a.shadow);return a
 }
 r.actor=person(24,r.x,r.z,pi)
 for(let [n,[x,z]] of points.entries()){
  const a=person(r.slots[n].id,x,z,Math.atan2(-x,3-z))
  a.id=n;a.mark.position.set(x,2.2+yAt(x,z),z);sc.add(a.mark)
  r.people.push(a);r.points.push([x,z]);r.blocks.push([x,z,.45,.45])
 }
 r.dots=own(new T.InstancedMesh(tube,mat(0xffca80,true),64))
 r.dots.count=0;r.dots.frustumCulled=false;sc.add(r.dots)
 r.beacon=mesh(own(new T.RingGeometry(.67,.696,42)),mat(0xffca80,true),0,.031,0,1,1,1)
 r.beacon.rotation.x=-hp;r.beacon.visible=false
 r.stepFloor20=()=>{
  for(const run of steps)run(r.clock)
  if(k!==0)return
  // tickWard18 has just solved the horizontal player, path and camera transforms.
  const y=yAt(r.x,r.z)
  r.c.position.y+=y;r.fill.position.y+=y
  r.actor.o.position.y=.024+y
  r.actor.shadow.position.y=.023+y
  for(let a of r.people)a.mark.position.y+=yAt(a.x,a.z)
  if(r.beacon.visible)r.beacon.position.y=.031+yAt(r.beacon.position.x,r.beacon.position.z)
  const buf=r.dots.instanceMatrix.array
  for(let i=0;i<r.dots.count;i++){
   const at=i*16+12
   buf[at+1]=.036+yAt(buf[at],buf[at+2])
  }
 }
 grid16(r)
 return r
}
