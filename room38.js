// South Port 06. Coordinates in metres, +Z faces the visitor. Scene owns
// its fittings only. Attach cast, camera props and the garment to sc directly.
// step(dt, elapsedSeconds, optionalCue) takes seconds. The train and clock are
// seekable. The sewing machine winds down when the caller asks Ada to stop.
function room38(T){
 const sc=new T.Scene(),shop=new T.Group(),train=new T.Group()
 sc.background=new T.Color(0x3d7282)
 sc.fog=new T.FogExp2(0x336878,.039)
 sc.add(shop);shop.add(train);train.name='Westbound / local'
 let seed=66231,done=false
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tau=Math.PI*2,h=tau*.25,owned=new Set(),own=v=>(owned.add(v),v)
 const lamp=(l,x,y,z)=>{l.position.set(x,y,z);shop.add(l);return l}
 lamp(new T.HemisphereLight(0xc9ecff,0x784229,1.02),0,2,0)
 lamp(new T.DirectionalLight(0xffd9b8,1.58),-2,2,3)
 lamp(new T.DirectionalLight(0x54d9ff,2.83),1,.9,-1.7)
 lamp(new T.PointLight(0xff923f,.88,1.95,1.74),-1.18,1.36,.66)
 const passage=lamp(new T.PointLight(0xa6fdff,.65,4,1.8),0,1.86,-1.45)
 function texture(w,H,draw){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=w;c.height=H;draw(c.getContext('2d'),w,H)
  const t=own(new T.CanvasTexture(c))
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
 }
 // Keep the geometric scatter identical with and without a canvas.
 const grunge=()=>{
  const old=seed
  const a=texture(512,512,p=>{
   p.fillStyle='#f4f3ed';p.fillRect(0,0,512,512)
   for(let i=0;i<28000;i++){
    p.fillStyle='rgba(25,8,0,'+rand()*.2+')'
    p.fillRect(rand()*512,rand()*512,rand()*2,.3+rand()*2)
   }
   for(let i=0;i<370;i++){
    p.fillStyle='rgba(21,11,0,'+rand()*.14+')'
    p.fillRect(rand()*512,rand()*512,(1+rand()*68),.64)
   }
  })
  seed=old;return a
 }
 const patina=grunge()
 const mat=(metalness,roughness)=>own(new T.MeshStandardMaterial({metalness,roughness,map:patina,bumpMap:patina,bumpScale:.0006}))
 const lacquer=mat(.24,.51),metal=mat(.66,.29),paper=mat(.015,.88)
 const glow=own(new T.MeshBasicMaterial())
 const cube=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,18))
 const disc=own(new T.TorusGeometry(.454,.046,7,24)),cone=own(new T.CylinderGeometry(.24,.5,1,32)),ball=own(new T.SphereGeometry(.5,12,8))
 const batches=new Map(),rgb=new T.Color(),o=new T.Object3D()
 let parent=shop
 function draw(g,x,y,z,w,L,d,c,m=lacquer,rx=0,ry=0,rz=0,gain=1){
  const key=[parent.id,g.id,m.id].join('/')
  if(!batches.has(key))batches.set(key,{g,m,parent,items:[]})
  o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,L,d);o.updateMatrix()
  batches.get(key).items.push([o.matrix.clone(),rgb.setHex(c).multiplyScalar(gain).clone()])
 }
 const box=(...p)=>draw(cube,...p)
 const lit=(x,y,z,w,L,d,c,gain)=>box(x,y,z,w,L,d,c,glow,0,0,0,gain)
 const cylinder=(x,y,z,D,L,c,m=metal,rx=0,rz=0)=>draw(rod,x,y,z,D,L,D,c,m,rx,0,rz)
 const ring=(x,y,z,D,c)=>draw(disc,x,y,z,D,D,D,c,metal)
 const black=0x10191e,blue=0x1c3b40,deep=0x10212a,oxide=0x7b3f2e,bright=0xd39a55,brass=0x9f6938,red=0x9d3122,ivory=0xe4d2af
 const steel=0x45636b,cream=0xffc071,ice=0x80edff
 const plane=own(new T.PlaneGeometry())
 function panel(name,x,y,z,w,H,bg,fg,body,intensity=1){
  const old=seed
  const width=1024,high=Math.max(56,Math.round(width*H/w))
  const map=texture(width,high,(p,a,b)=>{
   p.fillStyle=bg;p.fillRect(0,0,a,b)
   p.strokeStyle=fg;p.lineWidth=3;p.strokeRect(12,12,a-24,b-24)
   p.fillStyle=fg;p.textBaseline='middle';p.textAlign='center'
   const label=(line,size,xx,yy,weight=700,face='sans-serif')=>{
    p.font=weight+' '+size+'px '+face;p.fillText(line,xx,yy,a-68)
   }
   body(label,a,b,p)
   for(let j=0;j<3400;j++){
    p.fillStyle='rgba(42,20,12,'+rand()*.31+')'
    p.fillRect(rand()*a,rand()*b,1+5*rand(),1+3*rand())
   }
  })
  seed=old
  const m=own(new T.MeshBasicMaterial({map,color:new T.Color().setScalar(intensity)}))
  const q=new T.Mesh(plane,m)
  q.scale.set(w,H,1);q.position.set(x,y,z);q.name=name;shop.add(q)
 }
 // Fog-softened stacks, aerial walkways and a line of ventilation towers.
 for(let row=0;row<3;row++)for(let i=-10;i<=10;i++){
  const x=i*3.4+rand()*1.35,z=-12-row*7-rand()*3
  const w=1.85+rand()*1.32,H=1.9+rand()*12
  box(x,H*.5-2,z,w,H,2.4,[deep,black,steel][(i+row+12)%3],paper)
  box(x,H-1.94,z,w*.8,.17,2.2,black)
  const warm=rand()>.69
  for(let j=0;j<7;j++){
   const cy=H-2.58-j*1.27
   if(cy<-.6)break
   for(let k=-2;k<=2;k++)if(rand()>.44)
    lit(x+w*k*.185,cy,z+1.23,w*.129,.13+rand()*.21,.055,warm?cream:ice,.66+rand()*3)
   box(x,cy-.39,z+1.27,w,.076,.13,black)
  }
  if(i%3===0)lit(x-w*.42,H-2.5,z+1.26,.069,1.62,.08,0xff4d29,4)
  cylinder(x+.43,H-1.56,z,.06,1.22,black)
  lit(x+.43,H-.95,z,.087,.08,.086,0xff391e,3.8)
 }
 for(let j=0;j<2;j++){
  box(0,3.55+j*.17,-8.8,30,.13,.6,deep)
  for(let i=-12;i<=12;i++)box(i,3.96,-8.84,.04,.88,.05,black,metal,0,0,(i%2?.9:-.9))
 }
 for(let i=-7;i<=7;i++){
  box(i*2.02,1.5,-6.8,.11,5,.15,blue,metal)
  lit(i*2.02,2.7,-6.71,.08,.37,.04,0xff8d4a,2.2)
 }
 box(0,.33,-4.64,30,.29,1,steel,metal)
 lit(0,.49,-4.12,30,.023,.04,ice,1.4)
 // A short train crosses behind the wire glass. Backlit windows include
 // seated and standing silhouettes, separated by the accordion joints.
 parent=train
 for(let i=-2;i<=2;i++){
  const x=i*5.1
  box(x,1.46,0,5.04,1.87,1.64,deep)
  box(x,1.71,.832,4.94,.96,.03,black)
  box(x,2.412,0,4.77,.125,1.3,steel,metal)
  lit(x,2.22,.843,4.98,.048,.04,ice,2.45)
  lit(x,1.099,.84,4.98,.016,.04,cream,3.9)
  for(let k=-2;k<=2;k++){
   const u=x+k*.94
   lit(u,1.71,.864,.84,.74,.04,i%2?0x9ce5ec:0xffd080,1+rand()*1.42)
   if(rand()>.41){
    const px=u+.26-rand()*.51,py=1.53+rand()*.33
    draw(ball,px,py,.924,.151,.199,.065,deep,paper)
    draw(ball,px,py-.31,.922,.32,.47,.079,deep,paper)
   }
   box(u+.33,1.71,.892,.013,.74,.011,black)
   box(u,2.032,.892,.84,.018,.011,ivory)
  }
 }
 for(const s of [-1,1])lit(s*12.64,.86,.95,.14,.12,.2,s>0?0xff3618:ice,5.2)
 parent=shop
 // The service hatch. The centre remains clear above waist height.
 box(0,-.045,1,7,.09,7,black)
 box(0,3.28,.8,7,.11,7,blue)
 box(0,.48,-1.81,7,.96,.17,blue)
 box(0,2.96,-1.81,7,.78,.17,blue)
 for(const s of [-1,1]){
  box(s*3.29,1.6,.8,.16,3.4,7,blue)
  box(s*2.625,1.76,-1.81,1.45,1.88,.17,deep)
 }
 for(const x of [-1.94,-.982,.982,1.94]){
  box(x,1.805,-1.706,.047,1.74,.153,black)
  box(x,1.805,-1.615,.018,1.74,.034,brass,metal)
  for(let j=0;j<7;j++)cylinder(x,1.038+j*.234,-1.59,.012,.019,bright,metal,h)
 }
 for(const y of [.955,2.6]){
  box(0,y,-1.672,3.95,.086,.18,black)
  box(0,y+.042,-1.616,3.95,.018,.19,brass,metal)
 }
 // Water streaks refract into faint highlights on a second, transparent
 // surface. Only the rain is blended. No screen copy is needed.
 const rain=own(new T.ShaderMaterial({
  uniforms:{clock:{value:0}},transparent:true,depthWrite:false,
  vertexShader:'varying vec2 uv38; void main(){uv38=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:[
   'uniform float clock; varying vec2 uv38;',
   'float n38(vec2 p){return fract(sin(dot(p,vec2(121.17,6.5)))*5413.22);}',
   'void main(){',
   'vec2 v=uv38*vec2(213.,11.); float a=n38(vec2(floor(v.x),1.));',
   'v.y+=.57*clock*(.12+a*a)+a*16.;float d=n38(floor(v));',
   'vec2 g=fract(v)-vec2(.27+.41*d,.23);g.x+=.045*sin(41.*uv38.y+13.*a);',
   'float bead=1.-smoothstep(.11,.196,length(g*vec2(1.,13.)));',
   'float trail=(1.-smoothstep(.014,.107,abs(g.x)))*step(0.,g.y)*(1.-smoothstep(.0,.63,g.y));',
   'float mist=.088+.18*pow(abs(uv38.y-.5)*2.,3.);',
   'gl_FragColor=vec4(mix(vec3(.04,.19,.23),vec3(.45,.83,.91),bead),mist+d*(bead*.62+trail*.49));}'
  ].join('\n')
 }))
 const wet=new T.Mesh(plane,rain)
 wet.name='Station / wire glass';wet.position.set(0,1.78,-1.766);wet.scale.set(3.9,1.66,1);shop.add(wet)
 box(0,2.327,-1.59,1.77,.362,.129,brass,metal)
 panel('Alterations',0,2.327,-1.52,1.727,.316,'#081e21','#ffb858',(ink,a,b)=>ink('A L T E R A T I O N S',105,a/2,b*.53),2.23)
 for(const s of [-1,1]){
  cylinder(s*.661,2.577,-1.59,.019,.21,brass)
  box(s*1.219,2.327,-1.56,.37,.36,.12,black)
  panel('Concourse '+s,s*1.219,2.327,-1.494,.333,.322,'#d67d34','#251d16',(ink,a,b)=>ink(s===1?'06':'↙',663,a/2,b*.542),1.56)
 }
 // Bulkheads and ticket shelves. The wound spools have brass end stops.
 const thread=[0x97603a,0xf1c886,0x6a826e,0x7a2f21,0x317583,0x44444d,0xdd7d28]
 function spool(x,y,z,r,H,col){
  cylinder(x,y+H*.5,z,2*r,H*.77,col,paper)
  for(const f of [.07,.93])cylinder(x,y+f*H,z,2.2*r,.14*H,brass)
  cylinder(x,y+H,z,r*.7,H*.09,black,paper)
  for(let i=0;i<4;i++)cylinder(x,y+H*(.2+i*.17),z,2.04*r,H*.028,col,metal)
 }
 function stack(x,y,z,n,w,D){
  for(let j=0;j<n;j++){
   const a=j/n
   box(x+.012*rand(),y+.002+j*.0039,z+.021*rand(),w,.0038,D,j%3===1?0xbf9f74:ivory,paper,0,(a-.5)*.18+.13*rand())
  }
 }
 for(const s of [-1,1]){
  const l=2.499*s
  for(let j=0;j<7;j++){
   const cy=.203+.342*j
   box(l,cy,-1.559,1.04,.037,.5,brass)
   box(l,cy-.036,-1.316,1.04,.061,.043,blue)
   for(let i=0;i<3;i++){
    const x=l+.346*(i-1)
    if((i+2*j+s+1)%5===0){
     for(let n=0;n<3;n++)spool(x+.1*(n-1),cy+.02,-1.448,.042,.101+rand()*.092,thread[Math.floor(rand()*thread.length)])
    }else{
     const p=cy+.115
     box(x,p,-1.548,.314,.187,.434,i%2?blue:steel)
     box(x,p,-1.319,.157,.085,.012,brass,metal)
     box(x,p+.018,-1.311,.124,.032,.008,ivory,paper)
     box(x,p-.021,-1.295,.074,.027,.033,black)
     for(let k=0;k<10;k++)box(x+.08*rand()-.04,cy+.203,-1.713+.029*k,.2,.043+rand()*.08,.008,thread[(i+j+k)%7],paper,rand()*.28,0,rand()*.12)
    }
   }
  }
  for(const x of [l-.54,l+.54]){
   box(x,1.35,-1.52,.063,2.56,.55,black)
   box(x,1.35,-1.237,.021,2.56,.034,brass,metal)
  }
  lit(l,2.384,-1.31,.931,.023,.059,cream,2.44)
  // Coiled heating loops in the service walls, ascending to the service tray.
  for(let j=0;j<4;j++){
   const z=-.76+.121*j
   cylinder(s*3.05,1.56,z,.098,3.13,j===2?brass:steel)
   for(const cy of [.2,.9,2.11,2.78]){
    cylinder(s*3.05,cy,z,.124,.077,black)
    cylinder(s*3.05,cy+.027,z,.127,.015,brass)
   }
  }
  for(let j=0;j<6;j++){
   const z=.42+j*.627
   box(3.17*s,1.57,z,.146,3.12,.611,j%2?blue:steel)
   box(3.076*s,1.52,z,.05,1.305,.526,black)
   box(3.04*s,1.52,z,.042,1.241,.491,blue)
   for(let k=0;k<8;k++)box(3.009*s,1.84+k*.023,z,.028,.01,.339,black)
   lit(3.012*s,1.403,z-.129,.038,.017,.077,s<0?ice:cream,1.73)
  }
 }
 for(let j=0;j<4;j++){
  const z=-1.26+j*.922
  box(0,3.113,z,6.53,.222,.091,deep)
  for(const s of [-1,1])lit(1.48*s,2.981,z,1.91,.041,.06,j%2?cream:ice,1.91)
 }
 // Back workbench. Ten claim bins, folded envelopes and a card rail.
 box(0,.82,-1.33,3.81,.084,.632,brass)
 for(let j=0;j<10;j++){
  const x=-1.67+j*.371
  box(x,.437,-1.349,.359,.71,.619,j%2?steel:deep)
  for(let i=0;i<3;i++){
   const y=.204+i*.231
   box(x,y,-1.018,.326,.21,.042,blue)
   box(x,y,-.992,.125,.083,.014,brass,metal)
   box(x,y+.015,-.983,.102,.034,.006,ivory,paper)
   box(x,y-.022,-.964,.076,.025,.047,black)
  }
  if(j%3===0){
   stack(x,.863,-1.176,8+j,.212,.193)
  }else{
   box(x,.933,-1.233,.331,.137,.376,blue)
   for(let k=0;k<12;k++)box(x-.018+rand()*.036,1.001,-1.38+.027*k,.24,.08+.093*rand(),.006,(j+k)%3===0?0xc59362:ivory,paper,rand()*.231,0,.13*rand())
   box(x,.942,-1.041,.152,.046,.014,brass,metal)
   box(x,.942,-1.032,.126,.027,.008,ivory,paper)
  }
 }
 // Loop of striped tape carried across the side of the hatch. Give each
 // suspended sampler a slightly different weight and tail length.
 cylinder(-1.55,2.097,-1.14,.031,.762,brass,metal,0,h)
 for(let i=0;i<7;i++){
  const x=-1.856+i*.098,top=2.062-rand()*.032,L=.207+rand()*.396
  ring(x,2.09,-1.14,.062,bright)
  box(x,top-.028,-1.131,.052,.047,.032,steel,metal)
  box(x,top-.039-L*.5,-1.131,.067,L,.017,thread[i],paper,.036,0,.019)
  box(x,top-L-.022,-1.113,.063,.006,.008,ivory,paper)
  box(x,top-L-.033,-1.113,.062,.004,.009,ivory,paper)
 }
 for(let i=0;i<2;i++)cylinder(-1.841+i*.565,2.47,-1.14,.014,.75,black)
 // Station clock with a red seconds hand, suspended on two brass rails.
 const faceX=1.575,faceY=1.859,faceZ=-1.323
 for(const s of [-1,1])cylinder(faceX+.11*s,2.296,faceZ-.022,.018,.613,brass)
 cylinder(faceX,faceY,faceZ,.471,.143,black,metal,h)
 cylinder(faceX,faceY,faceZ+.075,.45,.016,brass,metal,h)
 cylinder(faceX,faceY,faceZ+.086,.419,.018,0xfac07e,glow,h)
 for(let i=0;i<60;i++){
  const a=i*tau/60
  box(faceX+Math.sin(a)*.174,faceY+Math.cos(a)*.174,faceZ+.103,i%5?.003:.011,i%5?.012:.037,.006,deep,paper,0,0,-a)
 }
 for(const [a,L] of [[.412,.107],[1.86,.157]]){
  box(faceX+Math.sin(a)*L*.402,faceY+Math.cos(a)*L*.402,faceZ+.111,.013,L,.006,deep,metal,0,0,-a)
 }
 const handPivot=new T.Group();shop.add(handPivot);handPivot.position.set(faceX,faceY,faceZ+.12)
 const hand=new T.Mesh(cube,own(new T.MeshBasicMaterial({color:0x9a1909})))
 hand.scale.set(.005,.208,.008);hand.position.y=.076;handPivot.add(hand)
 cylinder(faceX,faceY,faceZ+.127,.027,.018,black,metal,h)
 // Customer counter, stepped edge with brass calibration and the original
 // patch of scarred green linoleum. Clear work surface between x ±.6.
 box(0,.4,.65,5.77,.8,.61,black)
 box(0,.805,.662,5.83,.117,.684,blue)
 box(0,.87,.662,5.81,.02,.682,0x37514b,paper)
 box(0,.854,1.009,5.83,.041,.017,brass,metal)
 box(0,.822,1.011,5.83,.014,.017,black)
 lit(0,.74,.965,5.65,.01,.009,0xff872d,1.62)
 for(let j=0;j<11;j++){
  const x=(j-5)*.516
  box(x,.369,.964,.498,.702,.019,blue)
  box(x,.37,.976,.444,.652,.007,deep)
  for(const s of [-1,1]){
   cylinder(x+s*.209,.668,.984,.016,.013,brass,metal,h)
   cylinder(x+s*.209,.073,.984,.016,.013,brass,metal,h)
  }
 }
 for(let i=-125;i<=125;i++)box(.02*i,.85,1.02,.0017,i%5?.011:.023,.008,ivory,paper)
 panel('Lost property',0,.536,1.006,1.042,.217,'#14292b','#e8b263',(ink,a,b)=>{
  ink('S O U T H   P O R T     /     0 6',36,a/2,b*.263)
  ink('LOST PROPERTY',97,a/2,b*.645)
 },1.19)
 // Soft contact patches under heavy props, in object space.
 const shadeTex=texture(128,128,p=>{
  const g=p.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#000e');g.addColorStop(.38,'#0009');g.addColorStop(1,'#0000')
  p.fillStyle=g;p.fillRect(0,0,128,128)
 })
 const shadeMat=own(new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false,color:0x050c0d,opacity:.88}))
 function contact(x,z,w,d){
  const q=new T.Mesh(plane,shadeMat)
  q.position.set(x,.881,z);q.scale.set(w,d,1);q.rotation.x=-h;shop.add(q)
 }
 // Cast enamel machine, hand wheel, knurled spring, presser foot and bobbins.
 const jade=0x275b58
 contact(1.247,.708,.897,.568)
 box(1.226,.914,.66,.64,.061,.35,black)
 box(1.226,.947,.66,.616,.018,.347,brass,metal)
 box(1.226,.965,.66,.611,.026,.346,jade)
 box(1.451,1.093,.658,.137,.331,.176,jade)
 cylinder(1.393,1.089,.649,.145,.293,jade,lacquer)
 box(1.235,1.254,.655,.487,.146,.155,jade)
 cylinder(1.235,1.31,.655,.157,.49,jade,lacquer,0,h)
 box(1.24,1.294,.735,.405,.008,.008,bright,metal)
 box(1.24,1.239,.735,.405,.003,.008,brass,metal)
 panel('Sewing machine',1.236,1.269,.741,.212,.037,'#193331','#f9d479',(ink,a,b)=>ink('D A R T E R',102,a*.5,b*.53),.76)
 cylinder(1.042,1.26,.664,.135,.221,jade,lacquer)
 cylinder(1.042,1.161,.664,.138,.027,brass)
 const needle=new T.Group(),flywheel=new T.Group()
 needle.name='Station / needle';flywheel.name='Station / handwheel'
 shop.add(needle,flywheel)
 parent=needle
 cylinder(1.04,1.092,.654,.012,.129,bright)
 cylinder(1.04,1.011,.654,.002,.049,steel)
 parent=shop
 cylinder(1.064,1.081,.689,.009,.144,steel)
 box(1.046,1.006,.679,.064,.008,.074,steel,metal)
 box(1.065,1.023,.709,.017,.022,.02,bright,metal)
 box(1.057,.983,.69,.171,.006,.124,steel,metal)
 ring(1.425,1.105,.76,.103,bright)
 cylinder(1.425,1.105,.771,.068,.033,black,metal,h)
 for(let i=0;i<13;i++)cylinder(1.44,1.298,.745+i*.004,.029,.0026,brass,metal,h)
 cylinder(1.551,1.293,.655,.021,.193,brass,metal,0,h)
 flywheel.position.set(1.601,1.293,.655)
 parent=flywheel
 draw(disc,0,0,0,.221,.221,.278,steel,metal,0,h)
 cylinder(0,0,0,.064,.037,brass,metal,0,h)
 for(let i=0;i<4;i++)box(.001,0,0,.016,.188,.013,brass,metal,tau*i/8)
 cylinder(.044,0,.096,.029,.082,bright,metal,0,h)
 cylinder(.076,0,.096,.041,.029,red,lacquer,0,h)
 parent=shop
 spool(1.36,1.389,.66,.026,.061,red)
 cylinder(1.365,1.46,.661,.007,.047,bright)
 for(let i=0;i<3;i++)spool(1.74+.117*i,.882,.677,.041,.161-.034*i,thread[i+1])
 // Articulated reading lamp with a warm diffuser and rectangular rocker.
 contact(-1.384,.608,.544,.409)
 cylinder(-1.39,.913,.621,.32,.055,black)
 cylinder(-1.39,.941,.621,.292,.022,brass)
 draw(ball,-1.39,.955,.621,.269,.071,.269,blue)
 box(-1.34,.982,.694,.038,.024,.021,red,lacquer,.108)
 for(const x of [-1.394,-1.356]){
  cylinder(x-.046,1.125,.601,.017,.34,brass,metal,0,.325)
  cylinder(x+.033,1.358,.601,.015,.299,brass,metal,0,-1.071)
 }
 for(const [x,y] of [[-1.375,.973],[-1.48,1.284],[-1.209,1.433]]){
  cylinder(x,y,.601,.071,.047,black,metal,h)
  cylinder(x,y,.634,.036,.018,bright,metal,h)
 }
 draw(cone,-1.193,1.399,.59,.298,.156,.298,red,metal,.081,0,.275)
 draw(cone,-1.174,1.326,.586,.303,.023,.303,bright,metal,.081,0,.275)
 draw(ball,-1.17,1.308,.582,.274,.031,.274,cream,glow,.081,0,.275,4.7)
 stack(-1.062,.882,.698,16,.246,.235)
 contact(-1.024,.685,.54,.372)
 spool(-.787,.882,.592,.041,.14,oxide)
 spool(-.846,.882,.744,.035,.092,steel)
 contact(-.816,.666,.27,.35)
 for(let i=0;i<5;i++)stack(-1.712-i*.228,.883,.645,10+Math.floor(rand()*19),.215,.282)
 // Collapse static instances into one draw per finish and shape.
 for(const {g,m,parent,items} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,items.length)
  own(mesh);parent.add(mesh)
  for(let i=0;i<items.length;i++){
   mesh.setMatrixAt(i,items[i][0]);mesh.setColorAt(i,items[i][1])
  }
  mesh.computeBoundingSphere()
 }
 let needleAngle=0,rpm=0
 function step(dt,time,cue){
  if(done)return
  const range=52
  const x=((time*5.52+19)%range+range)%range-range*.5
  train.position.set(x,0,-5.85)
  passage.position.x=Math.max(-2,Math.min(2,x+10))
  const underGlass=Math.max(0,Math.min(1,(17-Math.abs(x))/4))
  passage.intensity=(.84+.32*Math.cos(x*6.68))*underGlass
  const spin=cue==='call'||cue==='open'
  const frames=Math.max(0,Math.min(.1,dt||0))
  rpm+=((spin?126:0)-rpm)*(1-Math.exp(-frames*(spin?3:9)))
  if(rpm<.05)rpm=0
  needleAngle=(needleAngle+frames*rpm*tau/60)%tau
  flywheel.rotation.x=needleAngle
  needle.position.y=.013*Math.sin(needleAngle)
  handPivot.rotation.z=-Math.floor(time+28)*tau/60
  rain.uniforms.clock.value=time
 }
 function dispose(){
  if(done)return
  done=true;shop.removeFromParent()
  for(const q of owned)q.dispose()
  owned.clear()
 }
 step(0,0)
 return {sc,step,dispose}
}
