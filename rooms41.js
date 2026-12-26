// Ground floors on the two islands. The door is the origin of each building.
// Keep the aisle, counter and its task light in the same local coordinates as
// the interactions, so an inspection still sees the room behind the object.
function rooms41(T,sc){
 const root=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o)
 root.name='Crown Market / Northlight interiors';sc.add(root)
 const pi=Math.PI,half=pi/2,dark=0x09131b,ink=0x121d24,steel=0x354751,al=0x96a5a4,
  gold=0xbd7b37,oak=0x784022,paper=0xcab896,ivory=0xffe3a4,cyan=0x64eefd,red=0xff3421,coral=0xa23225
 // Entry, light, secondary light, architectural finish, glass code, department.
 const catalog=[
  [-19.5,87,'MERCY GENERAL',0x66fff2,0xedfff1,0x366661,'A','EMERGENCY'],
  [-7.5,87,'RED FINCH',0xff4538,0xffb96a,0x771b24,'RF','COCKTAILS'],
  [7.5,87,'GLASSHOUSE',0xd8ff57,0x64fa9c,0x315638,'24','NIGHT MARKET'],
  [19.5,87,'PARCEL NINE',0xff8730,0xffebac,0x874629,'09','COLLECTIONS'],
  [-12,117,'CROWN GRAND',0xffc160,0xffefcc,0x4c3526,'CG','HOTEL'],
  [12,117,'WEST PRECINCT',0x4cbcff,0xdefaff,0x253754,'W','POLICE'],
  [-19.5,153,'MOONRISE',0x74fffa,0xff6b94,0x2a797a,'24','WASH & FOLD'],
  [-7.5,153,'BLUE HOUR',0xc36bff,0x6ffbff,0x372258,'BH','CASINO'],
  [7.5,153,'PALMER GYM',0xffab25,0xf3ffbb,0x334939,'PG','BOXING CLUB'],
  [19.5,153,'NORTHLIGHT NEWS',0xff3d4d,0xfff2ca,0x5f212b,'NN','PRESS ENTRANCE'],
  [-12,183,'THE ASSEMBLY',0xff9238,0xffd986,0x683934,'A','GUILD HALL'],
  [12,183,'SKYLINE 8',0xffd7a2,0x91f1e2,0x32504d,'8','RESIDENCES']
 ]
 const die=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,12)),
  ring=own(new T.TorusGeometry(.456,.044,5,24)),ball=own(new T.SphereGeometry(.5,8,5)),
  quad=own(new T.PlaneGeometry())
 const rooms=[],parts=new Map(),tmp=new T.Object3D(),col=new T.Color(),time={value:0}
 let seed=762390,closed=false,group,atlas,lum,accent,finish,trim,decoration
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const canvas=(w,h)=>{
  if(typeof document==='undefined')return null
  const b=document.createElement('canvas');b.width=w;b.height=h
  return b.getContext('2d')
 }
 function texture(p){
  if(!p)return null
  const m=own(new T.CanvasTexture(p.canvas));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return m
 }
 const pat=canvas(256,256)
 if(pat){
  pat.fillStyle='#fffbf8';pat.fillRect(0,0,256,256)
  for(let i=0;i<9300;i++){
   pat.fillStyle=i%7?'rgba(15,24,27,.125)':'rgba(110,71,58,.096)'
   pat.fillRect(rand()*256,rand()*256,.5+rand()*1.3,i%27?1:rand()*22)
  }
 }
 seed=24377
 const stone=own(new T.MeshStandardMaterial({map:texture(pat),roughness:.486,metalness:.17}))
 const light=own(new T.MeshBasicMaterial())
 const glass=own(new T.ShaderMaterial({
  uniforms:{time},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec3 wp;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
   'varying vec3 wp; uniform float time;',
   'void main(){vec2 xy=wp.xy*vec2(54.,6.2);float seed=fract(sin(floor(xy.x)*7.04)*1368.15);',
   'xy.y+=seed*12.+time*(.24+seed*.42);vec2 f=fract(xy)-vec2(.35+seed*.32,.52);',
   'float wet=1.-smoothstep(.035,.214,length(f*vec2(1.,7.)));',
   'vec3 ray=normalize(cameraPosition-wp);float edge=pow(1.-abs(ray.z),3.);',
   'float band=pow(.5+.5*sin(wp.y*14.+wp.x*2.+ray.x*7.),16.);',
   'gl_FragColor=vec4(.088,.36,.51,.075+wet*.57*seed+band*.13+edge*.32);}'
  ].join('\n')
 }))
 function item(g,x,y,z,w,h,d,c,power=0,rx=0,ry=0,rz=0){
  const m=g===quad?glass:power?light:stone,id=group.id+'-'+g.id+'-'+m.id
  if(!parts.has(id))parts.set(id,{g,m,group,list:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  parts.get(id).list.push([tmp.matrix.clone(),col.setHex(c).multiplyScalar(power||1).clone()])
 }
 const box=(...a)=>item(die,...a)
 const bar=(x,y,z,w,h,d,c,p=1.6)=>box(x,y,z,w,h,d,c,p)
 const tube=(x,y,z,w,h,c,rx=0,rz=0,p=0)=>item(rod,x,y,z,w,h,w,c,p,rx,0,rz)
 const disc=(x,y,z,w,d,c,p=0)=>tube(x,y,z,w,d,c,half,0,p)
 const rim=(x,y,z,w,c,ry=0,p=0)=>item(ring,x,y,z,w,w,w,c,p,0,ry)
 const pod=(x,y,z,w,h,d,c,p=0,rz=0)=>item(ball,x,y,z,w,h,d,c,p,0,0,rz)
 // A single texture and a single draw for the luminous lettering on each building.
 // UV rectangles have margins to keep neighbouring signs out of the mip chain.
 const hex=c=>'#'+c.toString(16).padStart(6,'0')
 function letters(text,x,y,z,w,h,fg,bg=ink,angle=pi,font='monospace',scale=.72){
  const {ctx,position,uv,idx}=atlas,row=idx.length/6
  if(row>=8)throw Error('Sign atlas full')
  const start=row*128,u=position.length/3,hh=Math.min(118,Math.round(1010*h/w)),ww=Math.min(1010,Math.round(hh*w/h))
  if(ctx){
   ctx.fillStyle=hex(bg);ctx.fillRect(0,start,1024,128)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=hex(fg)
   ctx.font='bold '+Math.round(hh*scale)+'px '+font
   ctx.fillText(text,512,start+64+.031*hh,ww*.945)
  }
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   position.push(x+a*w*.5*Math.cos(angle),y+b*h*.5,z-a*w*.5*Math.sin(angle))
   uv.push((512+a*ww*.5)/1024,1-(start+64-b*hh*.5)/1024)
  }
  idx.push(u,u+1,u+2,u,u+2,u+3)
 }
 function printSigns(){
  const {ctx,position,uv,idx}=atlas,g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(position,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
  const signs=new T.Mesh(g,own(new T.MeshBasicMaterial({map:texture(ctx),color:new T.Color().setScalar(1.82)})))
  signs.name='Enamel lettering';group.add(signs)
 }
 function floor(i){
  const mat=own(new T.ShaderMaterial({
   uniforms:{tint:{value:new T.Color(lum)},detail:{value:new T.Color(accent)},kind:{value:[0,1,2,0,3,0,2,3,1,0,1,3][i]}},
   vertexShader:'varying vec2 st;varying vec3 wp;void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;st=vec2(uv.x*11.-5.5,(1.-uv.y)*8.);gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:[
    'varying vec2 st;varying vec3 wp;uniform vec3 tint,detail;uniform float kind;',
    'float dice(vec2 t){vec3 p=fract(t.xyx*vec3(.237,.175,.738));p+=dot(p,p.zyx+48.);return fract((p.x+p.y)*p.z);}',
    'float pool(vec2 v){return 1./(1.+dot(v,v));}',
    'void main(){vec2 p=st;vec3 eye=normalize(cameraPosition-wp);vec2 m=p/.46;',
    'if(kind==1.){m=p*vec2(5.4,.84);m.y+=dice(vec2(floor(m.x),4.));}',
    'if(kind==3.)m=p/.84;vec2 id=floor(m);vec2 tile=abs(fract(m)-.5);',
    'float grout=1.-smoothstep(.47,.5,max(tile.x,tile.y));float grain=dice(floor(p*vec2(170.,38.)));',
    'vec3 col=kind==1.?vec3(.125,.045,.016):vec3(.042,.058,.07);',
    'if(kind==2.)col*=.22+mod(id.x+id.y,2.)*1.7;',
    'if(kind==3.)col=vec3(.031,.029,.034)+.012*sin(16.*(p.x+p.y)+sin(p.y*5.)+grain*2.);',
    'col*=.5+.32*dice(id)+.18*grain;col*=.42+.58*grout;',
    'vec2 r=p-eye.xz*3.25/max(.21,eye.y)+(grain-.5)*.09;',
    'float spec=pool(vec2(3.*(abs(r.x)-2.02),11.*(mod(r.y-.6,1.9)-.95)));',
    'col+=mix(tint,detail,.6)*(spec*(.22+grain*.42)+.045*pool(vec2(abs(p.x)-4.,0.)));',
    'col+=tint*.117*pool(vec2(p.x*.8,p.y*.61));',
    'float seam=abs(abs(p.x)-1.22);if(kind==3.&&p.y<4.68)col+=detail*.28*(1.-smoothstep(.002,.017,seam));',
    'col*=.23+.77*(1.-smoothstep(3.15,4.6,abs(p.x)));',
    'col*=.31+.69*smoothstep(.0,.72,length(max(abs(p-vec2(0.,4.92))-vec2(1.2,.36),vec2(0.))));',
    'gl_FragColor=vec4(col,1.);}'
   ].join('\n')
  }))
  const m=new T.Mesh(quad,mat)
  m.rotation.x=-half;m.position.set(0,.014,4);m.scale.set(10.99,8,1);m.name='Reflected luminaires';group.add(m)
 }


 // Front, rear service wall and alleys. The illuminated ribs identify the
 // frontage above the privacy glass even from the opposite end of a street.
 function shell(i){
  const [,,name,,,,code,tag]=catalog[i],grand=[1,4,7,10,11].includes(i),service=[0,3,5,8,9].includes(i)
  const font=grand?'Georgia,serif':service?'sans-serif':'monospace'
  const sill=i===11?.73:i===5?.94:.46
  const halfwidth=service?2.95:2.68
  box(0,3.93,4,10.994,.14,8,steel)
  box(0,1.93,7.912,10.99,3.86,.176,steel)
  box(0,3.206,.126,10.99,1.344,.248,finish)
  box(0,3.336,-.033,10.98,1.08,.113,ink)
  box(0,3.249,-.129,halfwidth*2+.22,.958,.117,trim)
  box(0,3.249,-.192,halfwidth*2+.14,.892,.038,dark)
  letters(name,0,3.246,-.218,halfwidth*2,.845,lum,dark,pi,font,grand?.74:.71)
  box(0,3.821,-.084,10.985,.145,.454,steel)
  bar(0,3.73,-.304,10.79,.019,.031,lum,1.21)
  bar(0,2.61,-.012,2.592,.11,.019,accent)
  letters(tag,-3.441,1.76,-.047,2.481,.403,accent)
  box(-3.441,1.76,-.011,2.535,.449,.052,trim)
  box(0,2.79,8.035,5.439,.651,.069,ink)
  letters(name,0,2.79,8.076,5.264,.555,accent,dark,0,font)
  for(const s of [-1,1]){
   const edge=s*5.42
   box(edge,1.923,3.898,.158,3.846,7.788,steel)
   for(let k=0;k<4;k++){
    const z=.937+k*1.964
    box(s*5.497,1.784,z,.005,3.397,1.89,k%2?finish:ink)
    box(s*5.291,1.78,z,.097,3.54,1.934,finish)
    box(s*5.239,1.05,z,.019,.053,1.935,trim)
    box(s*5.239,2.755,z,.022,.104,1.924,ink)
    bar(s*5.499,3.452,z,.001,.063,1.531,lum,.845)
   }
   // Rear grille and ducts stay within the footprint.
   box(s*3.93,1.452,8.018,1.24,2.711,.036,ink)
   for(let k=0;k<12;k++)box(s*3.93,.309+k*.186,8.046,1.117,.132,.036,steel,0,.12)
   for(let k=0;k<3;k++){
    const x=s*(2.437+k*.203)
    box(x,1.93,8.044,.106,3.86,.086,k===1?trim:ink)
    box(x,2.872,8.065,.129,.248,.097,finish)
   }
   box(s*.934,1.146,8.028,1.841,2.294,.056,ink)
   for(let k=0;k<7;k++)box(s*(.16+.251*k),1.075,8.069,.203,2.087,.019,steel)
   bar(s*.936,2.254,8.069,1.671,.042,.04,accent,1.41)
   // Window frames and rain glass.
   box(s*3.387,sill*.5,.166,4.204,sill,.332,finish)
   box(s*3.392,2.451,.137,4.21,.184,.268,steel)
   for(const y of [sill,2.372]){
    box(s*3.383,y,.061,4.22,.081,.262,ink)
    bar(s*3.38,y,-.073,4.194,.021,.013,lum,1.86)
   }
   for(const x of [1.431,5.269]){
    box(s*x,1.312,.15,.316,2.624,.3,finish)
    box(s*x,1.283,-.027,.229,2.566,.054,ink)
    if(service)for(let k=0;k<5;k++)box(s*x,.238+k*.509,-.057,.21,.068,.043,trim)
    else bar(s*x,1.306,-.066,.035,2.474,.026,accent,1.64)
   }
   const paneheight=2.36-sill
   item(quad,s*3.358,sill+paneheight/2,.128,3.677,paneheight,1,0xffffff)
   for(let k=0;k<5;k++)box(s*(1.603+k*.871),sill+paneheight/2,.071,.043,paneheight,.109,trim)
   if(i===0||i===5||i===11)for(let k=0;k<9;k++){
    box(s*3.374,sill+.096+k*.134,.089,3.613,.072,.082,i===11?oak:al,0,.52)
   }
   if(i===8||i===3)for(let k=0;k<13;k++){
    box(s*(1.699+.275*k),1.396,.021,.021,1.828,.025,steel)
   }
   bar(s*1.279,1.289,.25,.031,2.45,.04,lum,1.27)
   box(s*1.311,1.128,.324,.095,.276,.097,dark)
   bar(s*1.293,1.191,.378,.049,.068,.012,accent,2)
   // Stepped parapets, a geometric fan or utility louvres.
   if([1,7,10].includes(i)){
    for(let j=-4;j<=4;j++){
     const theta=j*.326
     box(s*4.128+Math.sin(theta)*.535,2.72+Math.cos(theta)*.535,-.153,.052,.947,.063,
      j%2?accent:lum,j%2?1.72:1.03,0,0,-theta)
    }
   }else if(i===0){
    bar(s*4.152,3.237,-.164,.283,.86,.068,lum,2.34)
    bar(s*4.152,3.237,-.165,.856,.278,.069,lum,2.34)
   }else if(i===6){
    for(let j=0;j<3;j++)box(s*(3.48+j*.672),3.248,-.146,.43,.43,.092,j===1?accent:lum,1.71,0,0,pi/4)
   }else{
    const vertical=i===11||i===4||i===5
    for(let k=0;k<9;k++){
     const x=4.142+(vertical?.218:0)*(k-4),y=3.258+(vertical?0:.112)*(k-4)
     box(s*x,y,-.161,vertical?.062:1.93,vertical?.869:.046,.107,k%4?trim:lum,k%4?0:1.73)
    }
   }
   // Grocery canopy and conservatory. A brass marquee shelter at the hotel.
   if(i===2){
    for(let k=0;k<13;k++){
     const c=k%2?finish:paper,x=s*(1.456+k*.319)
     box(x,2.627,-.471,.315,.071,1.193,c,0,-.285)
     box(x,2.376,-1.03,.315,.184,.066,c)
    }
   }
   if(i===4||i===7){
    box(s*2.298,2.685,-.672,4.595,.19,1.416,finish)
    box(s*2.298,2.68,-1.416,4.594,.17,.07,trim)
    for(let j=0;j<22;j++)box(s*(.106+j*.208),2.69,-1.469,.058,.058,.034,accent,3.31,0,0,pi/4)
    bar(s*2.32,2.581,-.835,4.361,.015,.103,lum,1.93)
   }
  }
  box(3.328,1.487,-.03,.949,.871,.031,dark)
  for(const s of [-1,1]){
   bar(3.328+s*.477,1.487,-.047,.037,.91,.031,lum,2)
   bar(3.328,1.487+s*.444,-.047,.954,.027,.031,lum,2)
  }
  letters(code,3.328,1.487,-.053,.87,.745,lum,dark,pi,font,.79)
  box(0,.02,.147,2.524,.009,.13,trim)
 }
 function table(x,h,z,w,d,wood=oak){
  box(x,h-.045,z,w,.09,d,wood)
  box(x,h-.117,z,w-.06,.054,d-.055,ink)
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w*.5-.073),(h-.139)/2,z+b*(d*.5-.078),.063,h-.139,.062,steel)
 }
 function desk(i){
  const width=[2,4,7,10].includes(i)?2.28:1.944
  box(0,.495,4.942,width-.164,.94,.428,finish)
  box(0,1.002,4.942,width,.076,.548,trim)
  box(0,.091,4.949,width-.086,.168,.527,dark)
  for(let j=-6;j<=6;j++)box(j*(width-.31)/12,.549,4.703,.041,.733,.049,trim)
  bar(0,.898,4.702,width-.12,.022,.071,lum,2.06)
  bar(0,.16,4.689,width-.169,.027,.044,accent,1.4)
  if(i===0||i===3||i===5||i===9){
   box(.663,1.151,4.94,.079,.222,.081,steel)
   box(.663,1.374,4.976,.437,.294,.081,dark,0,.09)
   bar(.667,1.36,4.931,.295,.018,.016,accent,1.53)
   folders(-.614,1.041,4.982,3)
  }
 }
 function fixtures(i){
  floor(i);desk(i)
  for(const s of [-1,1]){
   for(let n=0;n<4;n++){
    const z=1.55+1.9*n
    box(s*2.02,3.652,z,3.874,.174,.087,ink)
    box(s*2.02,3.519,z,1.748,.195,.329,trim)
    bar(s*2.02,3.414,z,1.685,.031,.31,n%2?lum:accent,1.92)
    for(let k=-3;k<=3;k++)box(s*2.02+k*.214,3.392,z,.012,.022,.296,ink)
   }
   for(let k=0;k<3;k++)tube(s*(4.097+k*.224),3.471,4.006,k===1?.183:.110,7.428,k===1?trim:ink,half)
   box(s*4.205,3.162,4,.113,.067,7.434,ink)
   bar(s*4.205,3.117,4,.104,.029,7.319,lum,1.53)
   for(let n=0;n<7;n++){
    const x=s*(.381+n*.727)
    box(x,1.775,7.782,.706,3.551,.083,n%2?finish:steel)
    if(n===2||n===6)bar(x,1.826,7.726,.071,3.13,.044,lum,1.93)
   }
  }
 }
 function folders(x,y,z,n){
  for(let j=0;j<n;j++)box(x+.038*rand(),y+.021+j*.042,z,.35,.039,.251,j%2?paper:oak,0,0,(rand()-.5)*.157)
 }
 function pendulum(x,y,z,c){
  tube(x,(y+3.803)*.5,z,.023,3.803-y,ink)
  tube(x,y+.097,z,.101,.133,trim)
  tube(x,y,z,.375,.077,trim)
  pod(x,y-.055,z,.274,.142,.274,c,2)
 }
 function glassware(x,y,z,c,tall=1){
  tube(x,y+.099*tall,z,.117,.198*tall,c)
  tube(x,y+.085*tall,z,.119,.071*tall,paper)
  tube(x,y+.239*tall,z,.056,.081*tall,c)
  tube(x,y+.282*tall,z,.063,.021,trim)
 }
 function mark(text,y=2.794,w=4.006,c=lum){
  box(0,y,7.451,w+.161,.598,.173,dark)
  letters(text,0,y,7.352,w,.493,c,dark)
  bar(0,y-.328,7.429,w+.148,.022,.096,c,1.83)
 }


 function mercy(){
  mark('ACUTE CARE     +     24 H')
  // Trolleys, elevated head end, double rails, bottles and long IV stands.
  for(const s of [-1,1]){
   const x=4.282*s
   for(let k=0;k<2;k++){
    const z=1.865+2.697*k
    for(const side of [-1,1])for(const end of [-1,1]){
     const u=x+.414*side,v=z+.903*end
     disc(u,.13,v,.183,.107,dark)
     disc(u,.13,v-.063,.079,.024,al)
     tube(u,.484,v,.049,.654,al)
    }
    box(x,.291,z,.815,.087,1.878,steel)
    box(x,.734,z,.984,.076,2.171,al)
    box(x,.811,z,.965,.121,2.044,paper)
    box(x,.893,z+.673,.831,.12,.448,0xb2c5be,0,.07)
    box(x,.902,z-.334,.987,.09,1.391,finish)
    for(let a=0;a<6;a++)box(x,.948,z-.868+.094*a,.98,.011,.031,al)
    for(const u of [-.52,.52]){
     for(const v of [-.481,.481])tube(x+u,.933,z+v,.03,.374,al)
     tube(x+u,1.111,z,.032,1.017,al,half)
    }
    tube(x+.658*s,1.088,z+.64,.036,2.17,al)
    tube(x+.482*s,2.14,z+.64,.027,.399,al,0,half)
    box(x+.417*s,1.953,z+.64,.144,.313,.076,0xa9c8ba)
    box(x+.417*s,1.898,z+.64,.144,.132,.078,cyan,.46)
   }
   for(let j=0;j<2;j++){
    const u=s*(2.743+j*1.604)
    box(u,1.492,7.258,1.567,2.984,.694,al)
    for(let k=0;k<6;k++){
     box(u,.261+k*.495,6.897,1.429,.451,.043,steel)
     for(let g=-3;g<=3;g++){
      const a=u+.187*g
      box(a,.223+k*.495,6.798,.161,.283,.192,g%3?paper:finish)
      box(a,.213+k*.495,6.695,.16,.048,.014,g%3?finish:al)
     }
    }
   }
   bar(s*1.433,1.485,7.452,.061,1.85,.211,accent)
  }
  box(0,1.63,7.461,2.591,1.38,.273,ink)
  for(let i=-27;i<=27;i++){
   const x=i*.042,s=(i+27)%17,d=[.02,.064,.19,-.14,.65,-.33,.126,.053,.096][s]||.025
   bar(x,1.602+.5*d,7.285,.035,.015+Math.abs(d),.032,lum,1.89)
  }
 }
 function finch(){
  // A copper sun rising through the bottle racks.
  disc(0,1.859,7.566,2.47,.071,0x781b19,.51)
  for(let k=-6;k<=6;k++){
   const w=2.34*Math.sqrt(1-(k/6.6)**2)
   bar(0,1.859+.18*k,7.504,w,.109,.062,k<2?lum:accent,.949)
  }
  for(const s of [-1,1]){
   const x=4.36*s
   for(let j=0;j<3;j++){
    const z=1.466+j*1.747
    tube(x,.106,z,.544,.092,steel)
    tube(x,.539,z,.081,.79,gold)
    tube(x,.94,z,.903,.083,oak)
    glassware(x+.162,.983,z,0x1b5246)
    tube(x-.131,1.057,z+.091,.111,.146,paper)
    box(x+.613*s,.432,z,.487,.284,1.575,finish)
    box(x+.821*s,.847,z,.123,.938,1.607,finish)
    pendulum(x,2.051,z,accent)
   }
   const u=s*3.16
   box(u,.563,7.064,3.28,1.125,.985,oak)
   for(let i=0;i<4;i++){
    const y=1.134+i*.458
    box(u,y,7.187,3.291,.073,.714,oak)
    bar(u,y+.041,7.163,3.072,.024,.39,accent,1.94)
    for(let j=-6;j<=6;j++){
     if(rand()<.16)continue
     glassware(u+.222*j,y+.046,7.039,[0x421616,0x1d4739,0x976233][(j+6+i)%3],.83+rand()*.46)
    }
   }
   tube(1.482*s,1.824,7.034,.096,2.972,gold)
   bar(s*3.19,2.992,7.043,3.337,.033,.36,lum,2.5)
   pendulum(s*1.539,2.326,5.318,accent)
  }
  // An enamel tip jar. The keys are almost lost among the coins.
  tube(-.656,1.12,4.995,.224,.16,finish)
  tube(-.656,1.198,4.995,.237,.023,gold)
  tube(-.656,1.211,4.995,.198,.008,dark)
  for(let k=0;k<9;k++)disc(-.717+.024*(k%5),1.217+.004*k,4.965+.047*(k%2),.047,.009,k%2?al:gold)
  for(const j of [-1,1]){
   box(-.656+j*.039,1.268,5.012,.018,.142,.012,trim,0,0,0,.218*j)
   rim(-.656+j*.024,1.356,5.012,.071,trim)
  }
  for(let j=0;j<2;j++)tube(.466+.159*j,1.13,4.975,.128,.18,al)
 }
 function produce(){
  mark('GROWN ON THE ROOF')
  const fruit=[0xcb4322,0x649342,0xd58c29,0x9f3030,0x67b052,0xeeab32]
  for(const s of [-1,1]){
   const x=4.413*s
   // Trays of loose fruit and paper price tabs.
   for(let a=0;a<4;a++){
    const z=1.111+a*1.313
    box(x,.462,z,1.29,.898,1.181,finish)
    for(const u of [-1,1]){
     box(x+.637*u,1.021,z,.052,.298,1.203,oak)
     box(x,1.021,z+.584*u,1.291,.298,.049,oak)
    }
    box(x-.68*s,1.062,z,.028,.14,.384,paper)
    for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
     const h=.233+rand()*.02
     pod(x+u*.218,1.043+rand()*.039,z+v*.207,h,h*.92,h,fruit[(a+2+s)%fruit.length])
    }
    if(a===1||a===3)pendulum(x,2.306,z,lum)
   }
   // Refrigerator case at the back. Cartons by the door.
   for(let j=0;j<2;j++){
    const u=s*(1.451+j*2.402)
    box(u,1.385,7.254,2.349,2.77,.724,steel)
    for(let k=0;k<4;k++){
     const y=.416+.491*k
     box(u,y,6.813,2.274,.066,.684,al)
     for(let v=-4;v<=4;v++){
      const b=u+v*.234
      box(b,y+.203,6.777,.192,.342,.221,k%2?paper:finish)
      box(b,y+.22,6.661,.193,.125,.022,v%2?coral:lum,.616)
     }
    }
    bar(u,2.346,6.849,2.187,.091,.438,accent,2.48)
   }
  }
 }
 function parcels(){
  mark('LAST COLLECTION   /   03.15')
  const carton=(x,y,z,w,h,d,c)=>{
   box(x,y,z,w,h,d,c)
   box(x,y,z,.089,h+.006,d+.009,paper)
   box(x+w*.288,y+.045,z-d*.5-.01,.128,.083,.014,al)
  }
  for(const s of [-1,1]){
   // Sorting lanes with black rubber rollers and jam switches.
   const x=s*4.259
   table(x,.859,3.587,1.381,5.872,steel)
   for(let j=0;j<28;j++)tube(x,.884,.818+j*.193,.144,1.21,dark,0,half)
   for(const a of [-1,1])box(x+a*.647,.928,3.591,.085,.222,5.874,trim)
   for(let k=0;k<5;k++){
    const h=.258+.362*rand(),u=1.369+k*1.071
    carton(x,.954+h*.5,u,.57+rand()*.36,h,.489+rand()*.333,k%3?0xa67a48:0x966043)
   }
   for(let n=0;n<2;n++){
    const z=2.046+n*2.217
    for(const u of [-.681,.681])box(x+u,1.496,z,.087,1.215,.417,finish)
    box(x,2.096,z,1.457,.146,.418,steel)
    bar(x,2.007,z,1.23,.024,.257,lum,2.78)
   }
   for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const a=s*(.54+i*.991),b=.36+j*.541
    box(a,b,7.328,.973,.535,.652,ink)
    box(a,b,6.991,.913,.501,.041,j%2?finish:al)
    box(a-.33,b,6.949,.102,.045,.047,dark)
    box(a+.171,b+.103,6.961,.368,.096,.028,paper)
    bar(a-.33,b+.117,6.941,.094,.021,.026,j%3?lum:accent,2)
   }
  }
 }
 function hotel(){
  mark('THE WINTER GARDEN',2.97,3.67,accent)
  // Fully modelled pigeonholes, hanging brass room keys and bell desk.
  for(let j=-6;j<=6;j++)for(let k=0;k<5;k++){
   const x=.281*j,y=.718+.397*k
   box(x,y,7.348,.276,.386,.348,oak)
   box(x,y,7.166,.226,.331,.035,dark)
   if(rand()<.44)continue
   disc(x,y+.072,7.126,.056,.094,gold)
   box(x,y-.004,7.062,.02,.135,.031,gold)
   box(x,y-.091,7.057,.086,.105,.023,paper,0,0,0,pi/4)
  }
  // Velvet banquettes, faceted pendant shades, paired trunk trolleys.
  for(const s of [-1,1]){
   const x=s*4.451
   box(x+.18*s,.422,2.295,1.091,.304,3.093,finish)
   box(x+.667*s,.969,2.295,.25,1.04,3.112,finish)
   for(let j=-2;j<=2;j++){
    const v=2.295+j*.579
    box(x+.099*s,.645,v,.917,.192,.564,0xa3784b)
    box(x+.51*s,1.088,v,.164,.838,.563,0x936b42,0,0,0,-s*.07)
   }
   for(let k=0;k<2;k++){
    const u=s*(2.639+k*1.763)
    box(u,1.802,7.38,.417,3.604,.338,finish)
    for(let j=-2;j<=2;j++)box(u+j*.084,1.816,7.18,.038,3.413,.068,trim)
    tube(u,1.969,6.906,.172,.746,accent,0,0,1.969)
    for(const y of [1.577,2.365])tube(u,y,6.906,.228,.074,gold)
   }
   const u=s*4.336
   box(u,.241,5.316,1.318,.146,1.953,oak)
   for(const a of [-1,1]){
    for(const b of [-1,1])disc(u+a*.567,.12,5.316+b*.833,.177,.083,dark)
    tube(u+a*.595,1.102,5.316,.062,1.758,gold)
   }
   tube(u,1.977,5.316,.063,1.21,gold,0,half)
   for(let j=0;j<3;j++){
    const y=.484+j*.377,v=5.246+(j%2)*.25
    box(u,y,v,.996,.33,1.023,j%2?0x653721:0x763129)
    for(const a of [-.33,.33])box(u+a,y,v,.051,.338,1.034,gold)
   }
   for(let j=0;j<3;j++){
    const z=1.479+j*1.811
    tube(x,2.48,z,.364,.411,accent,0,0,1.725)
    for(const y of [2.28,2.664])tube(x,y,z,.411,.035,gold)
   }
  }
  tube(.877,1.076,4.898,.268,.071,ink)
  pod(.877,1.141,4.898,.221,.125,.219,gold)
  tube(.877,1.221,4.898,.059,.038,al)
 }
 function precinct(){
  mark('WATCH COMMANDER')
  for(const s of [-1,1]){
   const x=s*4.399
   for(let k=0;k<2;k++){
    const z=1.846+k*2.359
    box(x,.449,z,.859,.147,2.194,steel)
    for(let n=0;n<3;n++){
     const v=z+(n-1)*.716
     box(x,.574,v,.699,.104,.691,finish)
     box(x+.374*s,.863,v,.093,.693,.689,finish,0,0,0,-s*.089)
     tube(x,.212,v,.152,.393,al)
    }
   }
   // Interview booths behind slats.
   box(s*3.451,1.463,7.105,2.74,2.926,.216,dark)
   for(let j=-6;j<=6;j++)box(s*3.451+.197*j,1.59,6.942,.044,2.638,.104,al)
   bar(s*3.451,2.828,6.832,2.754,.078,.039,lum,2.426)
   bar(s*3.451,2.61,6.892,.371,.111,.055,s>0?red:accent,2.916)
   box(s*2.579,1.199,6.872,.163,.351,.063,ink)
   bar(s*2.579,1.291,6.828,.118,.069,.016,lum)
   letters(s>0?'INTERVIEW  2':'INTERVIEW  1',s*3.451,1.893,6.827,1.967,.369,accent)
  }
  disc(0,1.583,7.426,1.609,.173,finish)
  rim(0,1.583,7.326,1.523,lum,0,1.695)
  for(let j=0;j<3;j++)box(0,1.583,7.293,.093,1.12,.083,al,0,0,0,pi*j/3)
  disc(0,1.583,7.22,.361,.084,gold)
 }


 // Additional machinery moves on local pivots. One instanced group carries
 // both tumbler rotors, avoiding a new material for every washer door.
 function rotor(x,y,z,r,rate){
  const prev=group
  group=new T.Group();group.name='Spindle';group.position.set(x,y,z);prev.add(group)
  decoration.push([group,rate])
  for(let j=0;j<3;j++){
   const theta=j*2*pi/3
   box(Math.sin(theta)*r*.46,Math.cos(theta)*r*.46,0,r*.211,r*.768,.018,al,0,0,0,-theta)
   box(Math.sin(theta)*r*.824,Math.cos(theta)*r*.824,-.014,r*.317,r*.114,.014,lum,1.162,0,0,-theta)
  }
  group=prev
 }
 function wash(){
  mark('SAME DAY SERVICE')
  function washer(x,y,z){
   box(x,y,z,1.142,1.161,1.09,al)
   box(x,y+.412,z-.556,1.084,.283,.028,finish)
   box(x+.214,y+.405,z-.586,.429,.145,.029,dark)
   bar(x+.21,y+.396,z-.609,.232,.049,.028,lum,2.05)
   disc(x-.323,y+.4,z-.594,.166,.079,trim)
   disc(x,y-.126,z-.566,.748,.074,dark)
   rim(x,y-.126,z-.614,.776,trim)
   rim(x,y-.126,z-.649,.659,lum,0,.703)
   disc(x,y-.126,z-.613,.548,.037,steel)
  }
  for(const s of [-1,1]){
   for(let n=0;n<4;n++)for(let j=0;j<2;j++){
    const x=s*(.593+n*1.199),y=.64+j*1.183
    washer(x,y,7.057)
    if(n===0&&j===1)rotor(x,y-.126,6.389,.269,s*2.164)
   }
   const x=4.435*s
   // Folding tables and a clamshell laundry press.
   table(x,.947,1.497,1.184,1.523)
   for(let k=0;k<4;k++){
    const z=1.086+.258*k
    box(x,.966,z,.902,.026,.174,k%2?paper:al)
    for(let j=0;j<3;j++)tube(x+.376*s-j*s*.253,1.075,z,.161,.218,j%2?finish:paper)
   }
   box(x,.462,4.1,1.15,.924,2.578,steel)
   box(x,.976,4.1,1.213,.124,2.583,paper)
   box(x+.411*s,1.336,4.1,.169,.649,2.324,ink)
   box(x,1.426,4.1,1.233,.207,2.263,al,0,0,0,-s*.207)
   box(x-.33*s,1.635,4.1,.193,.091,1.947,trim)
   for(let j=-4;j<=4;j++)box(x-.598*s,.617,4.1+j*.23,.057,.129,.143,finish)
   pendulum(x,2.659,4.17,accent)
  }
 }
 function casino(){
  // Payout machines with independently arranged reels and play levers.
  mark('BLUE HOUR     /     CASHIER',3.017)
  function slot(x,z){
   box(x,.631,z,.977,1.262,.711,finish)
   box(x,1.821,z,.972,1.16,.667,dark)
   for(const s of [-1,1]){
    bar(x+s*.447,1.817,z-.36,.043,1.264,.099,lum,2.29)
    bar(x+s*.447,.637,z-.369,.02,1.127,.038,accent)
   }
   box(x,1.846,z-.359,.831,.394,.031,gold)
   for(let k=-1;k<=1;k++){
    box(x+k*.262,1.851,z-.388,.242,.349,.031,paper)
    const c=[red,finish,lum][Math.floor(rand()*3)]
    box(x+k*.262,1.852,z-.414,.106,.106,.019,c,1,0,0,pi/4)
   }
   for(let k=-2;k<=2;k++){
    bar(x+k*.161,2.267,z-.358,.068,.068,.039,k%2?accent:lum,2.448)
    disc(x+k*.151,1.376,z-.378,.091,.078,k===2?red:accent,1.966)
   }
   box(x,.85,z-.374,.586,.104,.059,ink)
  }
  for(const s of [-1,1]){
   for(let k=0;k<4;k++)slot(s*(.62+k*1.151),7.215)
   const x=4.39*s
   // Fragment of a roulette wheel and baize.
   for(let j=0;j<2;j++){
    const z=1.938+j*2.789
    table(x,.927,z,1.406,2.348,finish)
    box(x,.937,z,1.328,.023,2.252,0x0c5853)
    tube(x,.998,z+.48,1.147,.106,gold)
    tube(x,1.062,z+.48,.835,.039,finish)
    for(let n=0;n<24;n++){
     const theta=n*pi/12
     box(x+.467*Math.sin(theta),1.071,z+.48+.467*Math.cos(theta),.113,.027,.082,n%2?red:ink,.642,0,theta)
    }
    tube(x,1.176,z+.48,.079,.21,gold)
    tube(x,1.26,z+.48,.062,.432,gold,0,half)
    for(let k=-1;k<=1;k++)for(let n=0;n<5;n++){
     box(x+n*.242-.484,.954,z-.568+.249*k,.226,.011,.229,(k+n)%2?coral:dark)
    }
    pendulum(x,2.378,z,accent)
   }
  }
 }
 function gym(){
  // Ropes and padded corners, with a stacked score behind the coach.
  mark('ROUND    /    08',2.967,2.958)
  for(const s of [-1,1]){
   box(s*2.116,1.199,6.777,.343,2.396,.355,finish)
   for(let j=0;j<3;j++)box(s*2.116,.883+j*.509,6.573,.421,.317,.267,j===2?coral:al)
   const x=s*4.432
   for(let j=0;j<2;j++){
    const z=1.409+j*1.32
    for(const a of [-1,1])tube(x+.136*a,2.831,z,.041,1.374,steel,0,a*.232)
    tube(x,1.543,z,.641,1.454,j%2?coral:finish)
    for(const h of [1.04,2.013])tube(x,h,z,.663,.093,paper)
    tube(x,2.273,z,.409,.064,steel)
   }
   // Free weights stacked on three tiers.
   for(let k=0;k<3;k++){
    const h=.361+k*.454
    box(x,h,4.777,1.254,.079,1.917,ink)
    for(let j=0;j<4;j++){
     const z=4.135+j*.43
     tube(x,h+.237,z,.063,.924,al,0,half)
     for(const n of [-1,1])tube(x+n*.358,h+.237,z,.351-.048*k,.201,steel,0,half)
    }
   }
   for(let j=0;j<3;j++){
    const u=s*(2.706+.878*j)
    box(u,1.246,7.147,.842,2.492,.853,finish)
    box(u,1.246,6.697,.773,2.409,.071,ink)
    for(let n=0;n<5;n++)box(u,1.952+n*.072,6.648,.558,.022,.031,al)
    box(u+.229,1.194,6.622,.044,.304,.081,trim)
   }
  }
  for(let k=0;k<4;k++)tube(0,.641+.358*k,6.766,.064,4.049,k%2?coral:paper,0,half)
  disc(0,1.581,7.387,1.699,.154,dark)
  rim(0,1.581,7.25,1.667,lum,0,1.82)
  for(let j=0;j<12;j++)box(.669*Math.sin(j*pi/6),1.581+.669*Math.cos(j*pi/6),7.291,.044,.146,.033,accent,1.71,0,0,-j*pi/6)
  box(-.184,1.752,7.21,.042,.538,.036,al,0,0,0,.821)
  box(.256,1.683,7.17,.04,.602,.027,lum,1.952,0,0,-1.187)
 }
 function news(){
  // Paper stock, printing cylinders and finished stacks in the nearby view.
  mark('ON AIR',2.717,2.147)
  for(const s of [-1,1]){
   const x=s*4.393
   table(x,.955,1.509,1.462,1.509,steel)
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const n=Math.floor(4+rand()*6),u=x+j*.387,z=1.509+k*.41
    for(let g=0;g<n;g++)box(u,.971+g*.032,z,.35,.03,.381,g%2?al:paper,0,0,(rand()-.5)*.065)
    box(u,.958+n*.032,z+.099,.307,.012,.048,coral)
    for(let c=-1;c<=1;c++)box(u+c*.093,.957+n*.032,z-.049,.072,.012,.185,steel)
   }
   for(const k of [-1,1])box(x+k*.663,1.109,4.615,.159,2.218,3.339,finish)
   for(let j=0;j<4;j++){
    const z=3.475+.764*j
    for(const y of [.793,1.637])tube(x,y,z,.685,1.187,j%2?steel:paper,0,half)
    tube(x-.767*s,1.636,z,.291,.054,trim,0,half)
   }
   bar(x,2.296,4.53,1.487,.084,3.359,accent,1.737)
   // Studio monitors, tape spindles and an archive of labelled masters.
   for(let j=0;j<2;j++){
    const u=s*(2.611+j*1.401)
    for(let k=0;k<3;k++){
     const y=.571+k*.796
     box(u,y,7.295,1.362,.753,.507,dark)
     for(let n=-10;n<=10;n++){
      const h=.081+rand()*.472
      bar(u+n*.055,y,7.028,.035,h,.031,n%5?cyan:accent,.81)
     }
    }
   }
   disc(s*.613,1.703,7.424,1.071,.097,steel)
   rim(s*.613,1.703,7.347,1.062,al)
   rotor(s*.613,1.703,7.301,.524,1.28+.31*s)
  }
  tube(.761,1.23,4.976,.025,.38,al)
  tube(.761,1.503,4.976,.116,.217,steel)
 }
 function guild(){
  mark('MUNICIPAL BROADCASTS',3.046,4.302)
  // Time escrow wheel over a console of analogue faders.
  disc(0,1.684,7.438,2.187,.123,dark)
  rim(0,1.684,7.338,2.012,gold)
  for(let j=0;j<60;j++){
   const a=j*pi/30
   box(.81*Math.sin(a),1.684+.81*Math.cos(a),7.285,.034,j%5?.101:.212,.042,j%5?lum:accent,1.685,0,0,-a)
  }
  letters('60',0,1.684,7.221,1.042,.716,accent,dark,pi,'sans-serif')
  for(const s of [-1,1]){
   const x=s*4.347
   for(let j=0;j<3;j++){
    const z=1.405+j*1.722
    box(x,1.285,z,1.335,2.571,1.541,ink)
    for(let k=0;k<7;k++){
     const y=.269+k*.331
     box(x-s*.68,y,z,.078,.271,1.414,k%2?finish:steel)
     for(let n=-2;n<=2;n++){
      box(x-s*.737,y,z+n*.251,.052,.093,.161,n===0?accent:lum,rand()+.39)
     }
    }
   }
   for(let j=0;j<12;j++){
    const u=s*(1.65+j*.252)
    tube(u,1.726,7.329,.192,2.59+.354*Math.cos(j*.617),j%2?finish:gold)
    bar(u,1.708,7.176,.031,2.218,.036,lum,1.991)
   }
   table(s*2.353,1.14,6.569,2.389,.943,steel)
   for(let j=0;j<13;j++){
    const u=s*(1.382+j*.158)
    box(u,1.15,6.511,.054,.027,.602,dark)
    box(u,1.189,6.511+.375*(rand()-.5),.107,.058,.087,j%2?trim:paper)
   }
  }
 }
 function apartment(){
  // A wide city window with stepped lights beyond the slatted screens.
  box(0,1.929,7.504,9.622,3.477,.188,dark)
  for(let n=-18;n<=18;n++){
   const u=n*.242,y=.44+rand()*2.853
   box(u,y*.5,7.386,.236,y,.038,n%2?0x0c1b26:0x112632)
   for(let k=0;k<y/.147-1;k++){
    if(rand()<.5)continue
    bar(u,.103+k*.147,7.346,.161,.053,.041,k%3?accent:lum,rand()*.781+.074)
   }
  }
  for(let j=-3;j<=3;j++)box(j*1.358,1.964,7.223,.058,3.463,.13,trim)
  for(let n=0;n<6;n++)box(0,3.547-n*.094,7.154,9.411,.079,.212,oak,0,.432)
  for(const s of [-1,1]){
   const x=s*4.452
   // An open crossword, a cup and an empty chair.
   box(x,.34,2.179,1.22,.486,2.99,finish)
   box(x+.548*s,.868,2.179,.264,1.187,2.941,finish)
   for(let j=-1;j<=1;j++){
    box(x,.601,2.179+j*.929,1.015,.177,.912,paper)
    box(x+.369*s,.89,2.179+j*.929,.181,.631,.873,paper,0,0,0,-s*.182)
   }
   tube(x,.48,4.939,.119,.86,gold)
   tube(x,.91,4.939,1.417,.068,oak)
   box(x,.947,4.939,.712,.009,.654,paper)
   for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++){
    const black=(a*b===6||a*b===-4||a*b===9)
    box(x+.059*a,.953,4.939+.059*b,.054,.009,.054,black?dark:al)
   }
   tube(x-.51*s,1.024,4.951,.134,.157,paper)
   tube(x-.51*s,1.106,4.951,.117,.009,0x391201)
   pendulum(x,2.174,4.939,lum)
   const u=s*2.46
   tube(u,.322,6.444,.742,.636,oak)
   tube(u,.62,6.444,.829,.143,trim)
   for(let k=-3;k<=3;k++){
    const a=k*.296,y=1.356+rand()*.497,dist=(y-.645)/Math.cos(a),z=6.429+rand()*.158
    tube(u+Math.sin(a)*dist*.5,(y+.645)*.5,z,.028,dist,0x42663b,0,-a)
    pod(u+Math.sin(a)*dist,y,z,.302,1.007,.159,k%2?0x307f5c:0x275938,0,-a)
   }
  }
 }


 const build=[mercy,finch,produce,parcels,hotel,precinct,wash,casino,gym,news,guild,apartment]
 for(let i=0;i<catalog.length;i++){
  const [x,z,name,a,b,c]=catalog[i]
  lum=a;accent=b;finish=c
  trim=[1,4,7,10,11].includes(i)?gold:al
  decoration=[]
  const outer=new T.Group(),inner=new T.Group()
  outer.name=name;outer.position.set(x,0,z);root.add(outer)
  inner.name=name+' / fittings';outer.add(inner)
  atlas={ctx:canvas(1024,1024),position:[],uv:[],idx:[]}
  group=outer;shell(i)
  group=inner;fixtures(i);build[i]()
  group=outer;printSigns()
  rooms.push({outer,inner,x,z,lum,accent,decoration})
 }
 for(const {g,m,group,list} of parts.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  for(let j=0;j<list.length;j++){
   mesh.setMatrixAt(j,list[j][0])
   if(m!==glass)mesh.setColorAt(j,list[j][1])
  }
  mesh.computeBoundingSphere();group.add(mesh)
 }
 parts.clear()
 // Two practicals cover all twelve premises, staying compiled even when out of
 // sight. Hide the small fittings first, keep the exterior visible from above.
 const key=new T.PointLight(ivory,0,5.31,1.73),edge=new T.PointLight(cyan,0,4.41,1.8)
 root.add(key,edge)
 function step(dt,t,p={x:0,z:0},state){
  if(closed)return
  time.value=t
  let closest=Infinity,room
  for(const f of rooms){
   const dx=p.x-f.x,dz=p.z-f.z,d=dx*dx+(dz-4.3)**2
   f.outer.visible=d<122*122
   f.inner.visible=d<42*42&&dz<8.12&&Math.abs(dx)<Math.max(5.62,13.9-dz)
   if(f.inner.visible)for(const [group,rate] of f.decoration)group.rotation.z=t*rate
   if(d<closest){closest=d;room=f}
  }
  const fade=1-T.MathUtils.smoothstep(Math.sqrt(closest),3.19,5.339)
  if(!room||fade<=0){
   key.intensity=edge.intensity=0
   return
  }
  key.position.set(room.x-.68,2.362,room.z+3.649)
  key.color.setHex(room.accent);key.intensity=fade*3.283
  edge.position.set(room.x+1.012,2.187,room.z+6.238)
  edge.color.setHex(room.lum);edge.intensity=fade*(4.082+.076*Math.sin(t*7.79))
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const resource of owned)resource.dispose()
  owned.clear();rooms.length=0;root.clear()
 }
 step(0,0)
 return {step,dispose,root}
}
