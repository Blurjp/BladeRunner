// Six shop floors share the concourse scene and camera. The local origin of
// each unit is in its doorway. Props, clues and lighting stay put on re-entry.
function shops40(T,sc){
 const root=new T.Group(),resources=new Set(),own=v=>(resources.add(v),v)
 root.name='South Port / ground floors';sc.add(root)
 const pi=Math.PI,hp=pi/2,blue=0x72ddfa,ice=0x99ffff,amber=0xffbf62,white=0xffefd7
 const iron=0x1f3038,lead=0x475257,ink=0x0c181f,jet=0x081014,walnut=0x623624,brass=0xb5783b
 const tin=0x92a5a6,pearl=0xc9c0a2,wine=0x903323,red=0xff442b
 // Address, sign, small type, awning colour, lamp, highlights, timber/stone, fascia.
 const sites=[
  [-22,29,'BELLWETHER CLINIC','NIGHT TRIAGE',0x015356,0x48ffd8,white,0x476868,'+'],
  [-11,29,'LAST CUP','COFFEE    •    PIE',0x842a22,0xff5831,amber,0x61382c,'24'],
  [11,29,'MERCER RADIO','REPAIRS    /    TUBES',0x13345b,0x65cfff,amber,0x293e46,'FM'],
  [22,29,'LIGHTWELL','PRINT    /    PROCESS',0x482039,0xff3868,0xff8866,0x371e29,'35'],
  [-11,49,'TIDE HOUSE','APARTMENT    /    3B',0x284839,0xffbb60,0xffde95,0x57402d,'3B'],
  [11,49,'UNION HALL','NIGHT DRIVERS',0x163d51,0x54d7ff,0xffbe5c,0x553520,'06']
 ]
 const cube=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,12))
 const loop=own(new T.TorusGeometry(.435,.065,6,20)),sheet=own(new T.PlaneGeometry())
 let seed=8547,disposed=false,group
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const hex=c=>'#'+c.toString(16).padStart(6,'0')
 function print(w,h,draw){
  if(typeof document==='undefined')return null
  const old=seed,c=document.createElement('canvas');c.width=w;c.height=h
  const p=c.getContext('2d');draw(p,w,h)
  for(let i=0;i<w*h/68;i++){
   p.fillStyle='rgba(32,18,11,'+rand()*.37+')';p.fillRect(rand()*w,rand()*h,rand()*3,rand()*3)
  }
  seed=old
  const m=own(new T.CanvasTexture(c));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return m
 }
 const scuff=print(256,256,(p,w,h)=>{
  p.fillStyle='#faf8f3';p.fillRect(0,0,w,h)
  for(let i=0;i<3400;i++){
   p.fillStyle='rgba(38,17,10,'+rand()*.21+')';p.fillRect(rand()*w,rand()*h,.35+rand()*1.8,i%31===0?39*rand():2.1)
  }
 })
 const patina=own(new T.MeshStandardMaterial({roughness:.52,metalness:.14,map:scuff,bumpMap:scuff,bumpScale:.00084}))
 const bulb=own(new T.MeshBasicMaterial())
 const proto=new T.Object3D(),col=new T.Color(),batches=new Map()
 function item(g,x,y,z,w,h,d,c,power=0,rx=0,ry=0,rz=0){
  const m=power?bulb:patina,id=[group.id,g.id,m.id].join(':')
  if(!batches.has(id))batches.set(id,{g,m,list:[],group})
  proto.position.set(x,y,z);proto.scale.set(w,h,d);proto.rotation.set(rx,ry,rz,'YXZ');proto.updateMatrix()
  batches.get(id).list.push([proto.matrix.clone(),col.setHex(c).multiplyScalar(power||1).clone()])
 }
 const box=(...a)=>item(cube,...a)
 const pipe=(x,y,z,w,h,c,rx=0,rz=0,power=0)=>item(rod,x,y,z,w,h,w,c,power,rx,0,rz)
 const ring=(x,y,z,w,c,rx=0,ry=0,power=0)=>item(loop,x,y,z,w,w,w,c,power,rx,ry)
 function plate(name,x,y,z,w,h,painter,strength=1,ry=pi,rx=0,res=768){
  const map=print(res,Math.max(64,Math.round(res*h/w)),painter)
  const material=own(new T.MeshBasicMaterial({map,color:new T.Color().setScalar(strength)}))
  const o=new T.Mesh(sheet,material)
  o.name=name;o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');group.add(o)
 }
 function sign(name,x,y,z,w,h,bg,fg,s=.62,gain=1.92,font='monospace',ry=pi){
  plate(name,x,y,z,w,h,(p,W,H)=>{
   p.fillStyle=hex(bg);p.fillRect(0,0,W,H)
   p.fillStyle=hex(fg);p.textBaseline='middle';p.textAlign='center'
   p.font='bold '+Math.round(H*s)+'px '+font
   p.fillText(name,W/2,H*.53,W*.93)
  },gain,ry,0,w>3?896:384)
 }
 // Fractional glazing. Two rows of rivulets refract the tint of each shop.
 const clock={value:0},pane=own(new T.ShaderMaterial({
  uniforms:{timer:clock},transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:'varying vec2 uvp; varying vec3 world; void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;uvp=uv;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
   'varying vec2 uvp; varying vec3 world;uniform float timer;',
   'float dice(float x){return fract(sin(x*17.142)*2736.12);}',
   'void main(){vec2 a=world.xy*vec2(92.,8.2);float tr=dice(floor(a.x));',
   'a.y+=timer*(.1+.46*tr*tr)+tr*4.;vec2 f=fract(a)-vec2(.18+tr*.5,.32);',
   'float drop=(1.-smoothstep(.07,.26,length(f*vec2(1.,10.))))*tr;',
   'float s=1.-smoothstep(.005,.018,min(min(uvp.x,1.-uvp.x),min(uvp.y,1.-uvp.y)));',
   'float g=.5+.5*sin(32.*uvp.x+6.*uvp.y);float glare=pow(g,12.)*.034;',
   'gl_FragColor=vec4(mix(vec3(.052,.21,.28),vec3(.45,.82,1.),drop),.107+glare+drop*.68+s*.25);}'
  ].join('\n')
 }))
 // The floor remembers the lamp positions. Reflected tubes use the eye ray,
 // broken up by tile joints and the grain of waxed wood.
 function floor(i,hue,accent){
  const m=own(new T.ShaderMaterial({
   uniforms:{mainCol:{value:new T.Color(hue)},warm:{value:new T.Color(accent)},room:{value:i}},
   vertexShader:'varying vec2 loc;varying vec3 wp; void main(){vec4 p=modelMatrix*vec4(position,1.);loc=(uv-.5)*vec2(11.,-8.)+vec2(0.,4.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:[
    'varying vec2 loc;varying vec3 wp; uniform vec3 mainCol,warm;uniform float room;',
    'float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.124,.109));a+=dot(a,a.yzx+33.);return fract((a.x+a.y)*a.z);}',
    'float pool(vec2 uv){return 1./(1.+dot(uv,uv));}',
    'void main(){vec2 p=loc;vec3 eye=normalize(cameraPosition-wp);float wood=step(3.5,room);',
    'vec2 a=mix(p/.46,p*vec2(5.7,.65),wood);a.y+=wood*hash(vec2(floor(a.x),7.));vec2 edge=abs(fract(a)-.5);',
    'float grit=hash(floor(p*vec2(137.,47.)));float grain=hash(floor(p*vec2(255.,6.)));',
    'vec3 base=mix(vec3(.035,.046,.051),vec3(.123,.053,.022),wood);',
    'if(room==1.)base=mix(vec3(.014,.011,.01),vec3(.167,.125,.09),mod(floor(a.x)+floor(a.y),2.));',
    'base*=.62+.29*hash(floor(a))+.18*grit+.09*grain;',
    'base+=mix(mainCol,warm,.23)*(.036*pool((p-vec2(0.,5.))/2.)+.059*pool(vec2(abs(p.x)-3.95,0.)));',
    'vec2 r=p-eye.xz*3.1/max(.23,eye.y)+vec2(grit-.5,grain-.5)*.23;',
    'float k=abs(mod(r.y-1.55+.95,1.9)-.95);',
    'float mirror=pool(vec2((abs(r.x)-2.4)*1.7,k*10.));',
    'base+=mix(warm,mainCol,.46)*mirror*(.083+.11*pow(1.-max(0.,eye.y),3.))*(.33+grit*.67);',
    'base+=vec3(.032,.078,.105)*pool(p*vec2(.94,.61));',
    'base*=.38+.62*(1.-smoothstep(.48,.5,max(edge.x,edge.y)));',
    'base*=1.-.65*smoothstep(3.18,3.66,abs(p.x));base*=1.-.73*smoothstep(5.35,6.61,p.y);',
    'gl_FragColor=vec4(base,1.);}'
   ].join('\n')
  }))
  const o=new T.Mesh(sheet,m);o.name='Threshold / '+sites[i][2];o.scale.set(11,8,1);o.rotation.x=-hp;o.position.set(0,.009,4);group.add(o)
 }

 function shell(i){
  const [,,name,tag,enamel,hue,second,wall,number]=sites[i]
  floor(i,hue,second)
  const deco=i===4||i===5,grill=i===1
  const trim=deco||grill?brass:tin
  // The rear service side is built as well. Both rows are seen from the quay.
  box(0,1.94,7.92,10.99,3.88,.16,wall)
  box(0,3.922,4,10.99,.155,8,iron)
  for(const s of [-1,1]){
   const xx=s*5.418
   box(xx,1.94,3.92,.158,3.88,7.84,wall)
   box(s*5.318,.49,4,.061,.98,7.78,enamel)
   box(s*5.275,1.009,4,.026,.042,7.78,trim)
   for(let k=0;k<8;k++){
    box(s*5.305,2.264,.54+k,.046,2.457,.947,wall)
    box(s*5.3,1.583,.54+k,.055,.019,.94,trim)
    box(s*5.3,2.974,.54+k,.055,.082,.94,enamel)
   }
   for(let j=0;j<4;j++){
    const x=s*(.979+j*1.197)
    box(x,1.12,7.802,1.179,2.24,.064,enamel)
    box(x,2.961,7.802,1.179,1.384,.064,wall)
    box(x,2.252,7.74,1.123,.025,.065,trim)
    box(x,1.436,7.744,1.135,.058,.064,trim)
    box(x,1.45,7.7,.038,2.82,.072,wall)
   }
   box(s*4.005,1.441,8.078,.924,2.882,.124,ink)
   for(let j=0;j<23;j++)box(s*4.005,.23+j*.114,8.174,.872,.054,.074,iron,0,.38)
   for(let j=0;j<3;j++){
    const x=s*(2.89+j*.137)
    pipe(x,1.918,8.083,j===1?.129:.074,3.814,j===1?brass:lead)
    for(let n=0;n<4;n++)pipe(x,.48+n*.89,8.083,.155,.061,iron)
   }
   for(let j=0;j<8;j++)box(s*(.216+j*.27),1.031,8.022,.26,1.89,.034,iron)
   box(s*1.1,2.36,8.073,2.039,.131,.123,second,1.13)
   box(s*1.1,2.48,8.11,2.29,.092,.33,iron)
   for(let j=0;j<5;j++){
    const z=.56+j*1.686
    box(s*3.708,3.695,z,3.1,.16,1.665,wall)
    box(s*1.163,3.695,z,1.97,.16,1.665,enamel)
    box(s*2.701,3.577,z,5.336,.112,.078,ink)
   }
   for(let j=0;j<4;j++){
    const z=1.55+j*1.9
    box(s*2.4,3.488,z,2.211,.165,.323,ink)
    box(s*2.4,3.392,z,2.097,.049,.245,trim)
    box(s*2.4,3.359,z,1.98,.029,.169,(i===3||j%2)?hue:second,i===3?1.75:2.33)
    for(let a=-6;a<=6;a++)box(s*2.4+a*.154,3.34,z,.011,.018,.184,ink)
   }
   for(let n=0;n<4;n++)pipe(s*(4.217+n*.176),3.316,4,.092+n*.021,7.65,n===2?trim:ink,hp)
   for(let j=0;j<6;j++){
    const z=.78+j*1.198
    box(s*4.486,3.246,z,.871,.042,.044,trim)
    box(s*4.957,3.403,z,.053,.542,.054,iron)
   }
   // Casing, double glazing, sills and recessed entry reveals.
   box(s*3.377,.29,.139,4.19,.58,.278,enamel)
   box(s*3.377,2.482,.139,4.19,.28,.278,iron)
   box(s*3.377,2.29,.192,4.19,.125,.278,wall)
   for(let j=0;j<3;j++){
    box(s*(1.631+j*1.28),.304,-.009,.486,.391,.018,iron)
    for(let n=0;n<6;n++)box(s*(1.631+j*1.28),.166+n*.055,-.025,.427,.018,.019,wall)
   }
   for(const y of [.57,2.27]){
    box(s*3.377,y,.122,4.202,.091,.387,ink)
    box(s*3.377,y-.008,-.089,4.184,.019,.042,trim)
    box(s*3.377,y+.042,-.102,4.184,.011,.017,hue,1.93)
   }
   for(const x of [1.409,5.292]){
    box(s*x,1.36,.139,.253,2.72,.278,enamel)
    box(s*x,1.36,-.05,.179,2.72,.122,ink)
    for(const u of [-.07,.07])box(s*x+u,1.36,-.12,.019,2.72,.04,trim)
    for(let n=0;n<8;n++)box(s*x,.142+n*.332,-.117,.114,.03,.022,wall)
   }
   for(let j=0;j<5;j++){
    const x=s*(1.564+j*.89)
    box(x,1.419,.076,.061,1.642,.112,iron)
    box(x,1.419,.015,.018,1.642,.04,trim)
   }
   const o=new T.Mesh(sheet,pane);o.name='Rain glass / '+name;o.position.set(s*3.36,1.423,.106);o.scale.set(3.71,1.656,1);group.add(o)
   for(let n=0;n<(i===4?15:3);n++)box(s*3.36,2.186-n*.08,.187,3.64,.04,.101,deco?walnut:lead,0,.41)
   box(s*1.293,1.257,.269,.029,2.51,.04,hue,1.83)
   box(s*1.332,1.148,.358,.069,.28,.14,ink)
   box(s*1.292,1.165,.358,.016,.103,.075,second,1.57)
   // Flanking notched fins.
   box(s*4.119,3.156,.084,2.625,1.065,.305,enamel)
   for(let n=0;n<7;n++){
    const w=grill?2.275-.193*Math.abs(3-n):2.256
    box(s*4.135,2.799+n*.122,-.101,w,.057,.096,n===3?trim:wall)
    if(n===3||n===1||n===5)box(s*4.135,2.799+n*.122,-.161,w-.12,.026,.024,hue,n===3?2.32:1.37)
   }
   if(grill){
    for(let n=0;n<12;n++){
     const x=s*(1.548+n*.333)
     box(x,2.533,-.437,.332,.064,1.13,n%2?pearl:enamel,0,-.32)
     box(x,2.287,-.968,.332,.209,.046,n%2?pearl:enamel)
    }
   }
  }
  box(0,3.279,.154,10.986,1.441,.302,iron)
  box(0,3.165,-.112,5.76,1.103,.24,enamel)
  box(0,3.196,-.263,5.59,.886,.117,ink)
  box(0,2.556,.159,2.562,.012,.241,second,2.09)
  for(const s of [-1,1]){
   box(0,3.182+s*.478,-.31,5.69,.033,.056,trim)
   box(0,3.182+s*.439,-.332,5.594,.016,.018,hue,1.4)
   box(s*2.816,3.182,-.309,.041,.97,.056,trim)
   for(let n=0;n<7;n++)pipe(s*2.662,2.846+n*.113,-.33,.04,.04,second,hp,0,2.73)
  }
  box(0,3.831,-.021,10.97,.16,.664,ink)
  box(0,3.752,-.325,10.953,.03,.066,trim)
  box(0,3.716,-.262,10.761,.021,.037,hue,.86)
  sign(name,0,3.18,-.334,5.218,.784,jet,hue,i===0?.61:.762,2.35,deco||grill?'Georgia, serif':'sans-serif')
  sign(tag,-3.318,1.733,-.018,2.093,.377,ink,second,.523,1.55)
  box(3.271,1.514,-.036,.941,.903,.046,ink)
  ring(3.271,1.514,-.086,.816,hue,0,0,2.74)
  sign(number,3.271,1.514,-.073,.56,.418,ink,second,.84,2.32)
  sign(name,0,2.879,8.05,3.696,.455,ink,second,.632,1.51,'monospace',0)
  // Sight line from the street ends at this backlit inscription.
  const back=['N I G H T   +   W A R D','F R E S H   C O F F E E','O N   A I R','S A F E L I G H T','T H R E E   B','D R I V E R S    /    0 6'][i]
  box(0,2.653,7.509,3.656,.653,.206,iron)
  box(0,2.653,7.404,3.584,.598,.024,trim)
  sign(back,0,2.653,7.383,3.52,.534,ink,hue,.531,1.67)
  for(const s of [-1,1]){
   box(s*1.952,1.932,7.503,.18,2.912,.209,ink)
   box(s*1.952,1.932,7.378,.054,2.812,.061,hue,2.51)
   box(s*3.89,3.126,7.479,2.56,.15,.193,second,1.95)
  }
  box(0,.012,.075,2.562,.011,.132,trim)
 }

 // Reusable fittings. Dials and fittings face into the room from their mounts.
 function cup(x,y,z,cream=pearl){
  pipe(x,y+.049,z,.112,.098,cream)
  pipe(x,y+.099,z,.094,.004,0x2b120a)
  ring(x+.052,y+.051,z,.069,cream)
 }
 function bottle(x,y,z,c,scale=1){
  pipe(x,y+.099*scale,z,.104*scale,.198*scale,c)
  pipe(x,y+.096*scale,z,.107*scale,.084*scale,pearl)
  pipe(x,y+.224*scale,z,.056*scale,.063*scale,c)
  pipe(x,y+.258*scale,z,.06*scale,.02*scale,brass)
 }
 function records(x,y,z,n){
  const inks=[0xc68f58,0x29535b,0x844037,0x586559,0x70432e,0xbab69f]
  for(let j=0;j<n;j++){
   const h=.265+rand()*.11,dx=x+(j-(n-1)/2)*.089
   box(dx,y+h/2,z,.083,h,.257,inks[Math.floor(rand()*inks.length)])
   box(dx,y+.69*h,z-.132,.055,.04,.011,pearl)
   box(dx,y+.038,z-.132,.079,.01,.011,brass)
  }
 }
 function table(x,y,z,w,d,top=walnut){
  box(x,y-.042,z,w,.084,d,top)
  box(x,y-.108,z,w-.062,.051,d-.049,iron)
  for(const s of [-1,1])for(const k of [-1,1]){
   const a=x+(w*.5-.099)*s,b=z+(d*.5-.088)*k
   pipe(a,(y-.088)*.5,b,.065,y-.087,iron)
   pipe(a,.072,b,.092,.139,brass)
  }
 }
 function pendant(x,y,z,c){
  pipe(x,(3.61+y)/2,z,.025,3.61-y,ink)
  pipe(x,y+.152,z,.13,.135,brass)
  pipe(x,y+.077,z,.287,.109,ink)
  pipe(x,y,z,.398,.063,brass)
  pipe(x,y-.037,z,.349,.043,c,0,0,2.98)
 }
 function counter(i){
  const [,,,,enamel,hue,second,wall]=sites[i]
  box(0,.509,6.314,6.284,.971,1.057,enamel)
  box(0,1.014,6.314,6.494,.108,1.278,i===1||i===5?walnut:lead)
  box(0,.993,5.66,6.47,.02,.036,brass)
  box(0,.926,5.769,6.182,.034,.024,hue,1.76)
  for(let j=-19;j<=19;j++)box(.154*j,.498,5.755,.068,.676,.077,wall)
  for(let j=-2;j<=2;j++){
   box(j*1.237,.527,5.715,1.195,.539,.033,enamel)
   box(j*1.237,.697,5.688,.411,.065,.055,brass)
  }
  for(const s of [-1,1]){
   const x=s*3.721
   box(x,1.531,7.389,2.973,3.047,.591,ink)
   for(let j=0;j<6;j++){
    const y=.387+j*.456
    box(x,y,7.083,2.935,.054,.428,wall)
    box(x,y+.058,7.223,2.91,.035,.049,hue,1.15)
    if(i===1||i===0){
     for(let n=-7;n<=7;n++)if(rand()>.16)bottle(x+n*.181,y+.028,7.032,[0x66441f,0x36625b,0xc0c8be,0x672419][n%2?0:Math.floor(rand()*4)],rand()*.52+.81)
    }else if(i!==2){
     records(x-.78,y+.029,7.04,12)
     box(x+.678,y+.185,7.055,1.22,.31,.336,walnut)
     box(x+.678,y+.214,6.878,.228,.084,.029,brass)
    }
   }
   pendant(s*1.896,2.528,5.95,second)
   for(let j=0;j<3;j++)box(s*1.855,1.107+j*.039,6.009,.431,.034,.397,j%2?ink:pearl,0,.06+j*.09)
  }
  cup(1.231,1.068,5.894)
 }
 function clinic(){
  counter(0)
  // Two wheeled examination beds with instrument masts and drip bags.
  for(const s of [-1,1]){
   const x=s*4.259,z=3.749
   box(x,.634,z,1.332,.183,2.23,iron)
   box(x,.804,z,1.252,.196,2.175,0xb5cdca)
   box(x,.917,z-.369,1.282,.092,1.437,0x28716c)
   for(let n=0;n<9;n++)box(x,.968,z-.996+n*.154,1.248,.015,.012,0x4e908d)
   box(x,1.003,z+.736,.893,.206,.49,0xd5ccc0,0,-.13)
   for(const n of [-1,1])for(const k of [-1,1]){
    const a=x+n*.562,b=z+k*.953
    pipe(a,.605,b,.04,.962,tin)
    pipe(a,.123,b,.176,.087,ink,0,hp)
    pipe(a,.123,b,.093,.091,tin,0,hp)
    if(k===1)pipe(a,1.093,z,.034,1.953,tin,hp)
   }
   pipe(x-s*.655,1.371,z+.61,.035,1.491,tin)
   pipe(x-s*.529,2.121,z+.61,.031,.285,tin,0,hp)
   box(x-s*.472,1.924,z+.61,.132,.28,.084,0xadafa0)
   box(x-s*.472,1.928,z+.56,.09,.102,.022,0x28716c)
   pipe(x-s*.475,1.466,z+.61,.01,.684,pearl)
   for(let j=0;j<6;j++){
    const ux=x+(j-2.5)*.217
    box(ux,1.574,5.239,.222,2.118,.12,0x719b96,0,j%2?.28:-.28)
    pipe(ux,2.699,5.239,.023,.158,tin)
   }
   pipe(x,2.794,5.239,.054,1.669,tin,0,hp)
  }
  for(const c of [0,1])box(0,1.653,7.251,c?.191:.774,c?.774:.191,.048,ice,1.53)
  for(let j=0;j<3;j++){
   const x=-1.71+j*1.71
   box(x,1.472,6.987,1.524,.69,.142,iron)
   box(x,1.472,6.902,1.442,.603,.035,jet)
   for(let n=0;n<42;n++){
    const k=(n+j*7)%19,c=k===6?.24:k===5?-.07:k===7?-.12:.026*Math.sin(n*.843)
    box(x-.67+n*.0326,1.484+c*.5,6.874,.02,.013+Math.abs(c),.012,0x46f8c0,1.61)
   }
  }
  for(let i=0;i<5;i++)bottle(-2.299+i*.139,1.07,5.957,pearl,.81)
 }
 function diner(){
  counter(1)
  // Chrome booths, upholstered button backs, table service and a pie warmer.
  for(const s of [-1,1]){
   const x=s*4.343
   for(const z of [1.983,4.224]){
    table(x,.793,z,1.337,.622,pearl)
    for(const k of [-1,1]){
     const n=z+k*.667
     box(x,.233,n,1.404,.417,.572,iron)
     box(x,.468,n,1.471,.137,.559,wine)
     box(x,.691,n+k*.231,1.471,.86,.159,wine)
     for(let j=-4;j<=4;j++){
      box(x+j*.154,.814,n+k*.159,.146,.539,.11,0xa93722)
      pipe(x+j*.154,.816,n+k*.099,.032,.013,brass,hp)
     }
     box(x,1.133,n+k*.231,1.436,.036,.154,pearl)
     cup(x+k*.275,.793,z+k*.117)
     pipe(x+k*.461,.808,z,.233,.018,pearl)
    }
    bottle(x,.793,z,wine,.93);pendant(x,2.04,z,amber)
   }
  }
  box(0,1.661,7.248,2.639,.956,.191,walnut)
  for(let j=-4;j<=4;j++)pipe(j*.253,1.644,7.087,.138,.29,j%2?pearl:brass)
  for(let j=-3;j<=3;j++){
   const x=j*.361
   pipe(x,1.228,7.081,.105,.162,ink)
   pipe(x,1.316,7.081,.141,.022,tin)
   pipe(x,1.478,7.081,.043,.28,brass)
  }
  for(let i=0;i<4;i++){
   const x=.756+i*.486
   pipe(x,1.084,6.334,.427,.04,pearl)
   pipe(x,1.152,6.334,.388,.096,0xaf6226)
   for(let j=-3;j<=3;j++)box(x+j*.049,1.207,6.334,.021,.02,.37-Math.abs(j)*.049,0xe8b369)
   pipe(x,1.531,6.334,.449,.056,brass)
   pipe(x,1.496,6.334,.403,.032,amber,0,0,1.55)
   for(const k of [-1,1])pipe(x+k*.191,1.32,6.334,.012,.422,brass)
  }
 }
 function receiver(x,y,z,w){
  const d=w*.324
  box(x,y+w*.198,z,w,w*.396,d,walnut)
  box(x,y+w*.198,z-d*.486,w*.956,w*.354,d*.1,ink)
  box(x-w*.198,y+w*.23,z-d*.547,w*.458,w*.128,.014,amber,1.49)
  for(let j=0;j<17;j++)box(x+w*(-.4+j*.025),y+w*.246,z-d*.548-.011,.006,w*(j%4?.035:.085),.014,ink)
  for(let n=-1;n<2;n++)pipe(x+w*(-.211+n*.143),y+w*.086,z-d*.63,w*.069,w*.054,tin,hp)
  for(let j=-6;j<=6;j++)box(x+w*(.256+j*.03),y+w*.198,z-d*.577,w*.012,w*.284,.017,brass)
 }
 const reels=[]
 function radio(){
  counter(2)
  for(const s of [-1,1]){
   for(let n=0;n<6;n++)for(let j=0;j<3;j++)receiver(s*3.729+(j-1)*.958,.418+n*.456,7.047,.864)
   for(let n=0;n<3;n++){
    const z=1.489+n*1.682,x=s*4.379
    table(x,.851,z,1.464,1.58,lead)
    receiver(x,.854,z,.957)
    box(x,1.498,z+.496,1.365,1.24,.473,iron)
    for(const b of [-1,1]){
     const a=x+b*.312
     const before=group,turn=s===-1&&n===1
     if(turn){
      group=new T.Group();group.name='Rose / reel '+(b>0?'A':'B')
      group.position.set(a,1.679,z+.192);reels.push(group);before.add(group)
     }
     pipe(a,1.679,z+.239,.562,.065,ink,hp)
     ring(a,1.679,z+.196,.523,tin)
     pipe(a,1.679,z+.178,.251,.069,lead,hp)
     for(let k=0;k<3;k++){
      const angle=2*pi*k/3
      pipe(a+.161*Math.cos(angle),1.679+.161*Math.sin(angle),z+.165,.108,.024,jet,hp)
     }
     if(turn){
      // All five parts were measured in shop space. Centre them on the axle.
      box(a,1.89,z+.151,.019,.086,.014,amber,1.31)
      for(const batch of batches.values())if(batch.group===group)
       for(const [m] of batch.list)m.setPosition(m.elements[12]-a,m.elements[13]-1.679,m.elements[14]-z-.192)
      group=before
     }
    }
    for(let j=-5;j<=5;j++)box(x+j*.114,1.246,z+.242,.072,.059,.078,j%2?red:amber,j%2?.74:1.21)
   }
  }
  // Tuned frequency on a vacuum fluorescent scale.
  box(0,1.761,7.27,3.325,1.03,.407,ink)
  for(let j=0;j<73;j++){
   const a=-1.532+j*.0426
   box(a,1.93,7.04,.014,j%6?.126:.287,.018,blue,1.28)
   box(a,1.522,7.04,.023,.026+rand()*.177,.017,amber,.89)
  }
  box(.617,1.813,7.027,.028,.74,.017,red,3.41)
  receiver(1.003,1.069,6.16,1.173)
  for(let j=0;j<9;j++){
   const x=-.732-j*.173
   pipe(x,1.142,6.247,.12,.142,ink)
   pipe(x,1.318,6.247,.093,.208,amber,0,0,.91)
   pipe(x,1.442,6.247,.102,.051,brass)
  }
 }

 let key40,paper40,kitchen
 const lenses=[],lights=[0xffa134,0x42f1fa,0xff3938]
 function negative(p,w,h){
  const rect=(c,x,y,a,b)=>{p.fillStyle=c;p.fillRect(x,y,a,b)}
  const disc=(c,x,y,r)=>{p.fillStyle=c;p.beginPath();p.arc(x,y,r,0,2*pi);p.fill()}
  // Silver-gelatin print of a night bus. Three punched gel windows sit on
  // top of the paper, so the route can be read even in the darkroom.
  p.save();p.scale(w/960,h/584)
  rect('#d3c6a8',0,0,960,584);rect('#273433',18,18,924,515)
  for(let i=0;i<56;i++){
   const x=18+rand()*881,y=18+rand()*180
   rect(i%2?'#0e2026':'#43534d',x,y,41,393-y)
   for(let j=0;j<20;j++)if(rand()>.61)rect('#ad996a',x+8,y+10*j,12,4)
  }
  rect('#242525',18,393,924,140)
  for(let j=0;j<560;j++)rect(j%5?'#554e40':'#aea68d',20+rand()*886,398+rand()*127,rand()*37,1)
  for(const x of [199,384,728])disc('#10181a',x,445,49)
  rect('#8b917d',88,106,344,323);rect('#a7af9c',325,77,495,381)
  rect('#313b38',98,133,226,144);rect('#17272b',345,180,453,153)
  for(let j=0;j<4;j++){
   const x=105+j*54
   rect('#69716a',x,138,44,133);disc('#18272b',x+23,211,14)
   rect('#18272b',x+9,222,27,47);rect('#172628',x+10,256,35,21)
  }
  rect('#2c3537',345,87,453,76);rect('#666854',562,177,14,152)
  rect('#33403d',647,214,124,115);disc('#938774',708,241,34);disc('#263632',708,230,29)
  rect('#35413c',345,347,453,12);rect('#353730',345,375,453,53)
  for(let k=0;k<11;k++)rect('#87896f',475+k*20,378,7,45)
  p.fillStyle='#e6dfc3';p.font='bold 24px monospace';p.textAlign='center';p.textBaseline='middle'
  p.fillText('LAST CUP',204,167)
  for(const x of [383,428,711,755]){
   disc('#c7c4b0',x,400,23);disc('#f6f0ca',x,400,16)
   for(let i=0;i<48;i++)rect('rgba(255,246,188,.16)',x-23+rand()*34,465+rand()*53,rand()*13,1.2)
  }
  for(let i=0;i<1600;i++)rect('rgba(193,211,190,.19)',22+rand()*912,21+rand()*495,.65,rand()*15)
  p.fillStyle='#20292a';p.font='bold 19px monospace';p.textAlign='left'
  p.fillText('LW   /   35 MM          LANTERN COURT                    FRAME 06',28,557)
  p.restore()
 }
 function studio(){
  const safe=0xc92a39
  for(const s of [-1,1]){
   const x=s*4.372
   table(x,.866,3.377,1.49,5.916,iron)
   for(let j=0;j<4;j++){
    const z=1.2+1.323*j
    box(x,.909,z,.847,.074,1.01,pearl)
    box(x,.956,z,.79,.019,.953,0x18262b)
    box(x,.969,z,.626,.013,.419,j%2?lead:walnut,0,.16)
    pipe(x+s*.519,1.553,z,.058,1.426,tin)
    box(x+s*.224,2.083,z,.686,.083,.099,iron)
    box(x,1.926,z,.292,.284,.314,jet)
    pipe(x,1.747,z,.218,.121,iron)
    pipe(x,1.671,z,.173,.041,red,0,0,1.576)
    for(let n=0;n<3;n++)bottle(x+n*.182-.18,.869,z+.572,walnut)
   }
   pipe(s*3.162,2.906,7.347,.041,4.19,tin,0,hp)
   for(let j=0;j<5;j++){
    const x=s*(1.318+j*.819)
    box(x,2.396,7.314,.628,.794,.025,pearl,0,0,0,.038*j)
    box(x,2.414,7.286,.586,.705,.017,iron,0,0,0,.038*j)
    box(x,2.851,7.289,.048,.171,.068,brass)
    for(let a=-2;a<=2;a++)box(x+.089*a,2.251,7.27,.084,.139+rand()*.212,.015,a%2?ink:lead)
   }
   box(s*2.714,1.631,7.251,4.91,.045,.071,safe,3.4)
   pendant(s*1.677,2.504,5.624,red)
  }
  pipe(0,2.781,5.365,.026,3.873,tin,0,hp)
  for(const s of [-1,1]){
   pipe(s*.389,2.156,5.366,.011,1.272,brass)
   box(s*.393,1.515,5.263,.043,.118,.079,brass)
  }
  table(0,.747,5.591,1.671,.943,ink)
  box(0,.778,5.564,1.21,.082,.611,0x682c32)
  box(0,.825,5.564,1.103,.022,.521,0xff995d,.424)
  box(0,1.23,5.331,.976,.612,.059,jet)
  plate('Lantern Court / proof',0,1.23,5.29,.92,.56,negative,1.178,pi,0,960)
  paper40=group.children[group.children.length-1]
  for(let j=0;j<3;j++){
   const m=own(new T.MeshBasicMaterial()),lamp=new T.Mesh(rod,m)
   lamp.name='Request / lens '+(j+1)
   lamp.position.set((j-1)*.093-.088,1.39,5.281)
   lamp.scale.set(.043,.009,.043);lamp.rotation.x=hp;group.add(lamp);lenses.push(lamp)
  }
 }
 function apartment(){
  // A second made bed, two breakfast places and an iron request key.
  for(const s of [-1,1]){
   const x=s*4.381
   for(let j=0;j<2;j++){
    const z=1.894+j*2.524
    for(const k of [-1,1]){
     for(const n of [-1,1])pipe(x+n*.631,.291,z+k*.994,.053,.582,brass)
     box(x,.352,z+k*.991,1.356,.31,.068,walnut)
    }
    box(x,.466,z,1.31,.182,2.079,pearl)
    box(x,.569,z-.267,1.329,.103,1.541,j?0x37434d:0x624434)
    for(let n=0;n<6;n++)box(x,.625,z-.93+n*.047,1.304,.012,.021,pearl)
    box(x,.608,z+.756,1.041,.151,.384,pearl,0,0,.048)
   }
   box(x,1.126,6.994,1.355,2.24,.895,0x5a6355)
   for(let j=0;j<2;j++){
    box(x,.74+j*1.097,6.525,1.269,j?.626:1.452,.082,j?0x6f7665:0x878975)
    box(x,.746+j*1.051,6.457,.716,.035,.082,brass)
   }
   box(s*1.677,.471,7.238,3.3,.929,.902,walnut)
   box(s*1.677,.954,7.211,3.344,.053,1.032,tin)
   for(let j=0;j<5;j++){
    const x=s*(.341+j*.639)
    box(x,.487,6.774,.618,.807,.067,0x754526)
    box(x,.779,6.72,.241,.029,.065,brass)
    box(x,2.003,7.474,.612,.899,.454,0x74482b)
    box(x,1.763,7.177,.036,.198,.113,brass)
    bottle(x-.113,.984,7.094,j%2?0x345148:0x7a3c26)
   }
   box(s*1.68,1.511,7.337,3.27,.067,.347,amber,1.17)
  }
  // The kitchen lamp is the promise Tomas describes. Its switch follows the permit.
  pipe(0,2.866,5.482,.026,1.475,ink)
  pipe(0,2.267,5.482,.128,.227,brass)
  pipe(0,2.196,5.482,.292,.082,lead)
  pipe(0,2.149,5.482,.427,.028,brass)
  kitchen=new T.Mesh(rod,own(new T.MeshBasicMaterial({color:0x312615})))
  kitchen.position.set(0,2.08,5.482);kitchen.scale.set(.291,.118,.291)
  kitchen.name='3B / night light';group.add(kitchen)
  table(0,.867,5.564,1.963,1.053)
  for(let n=-5;n<=5;n++)box(.173*n,.871,5.564,.169,.009,1.041,n%2?0x703f29:0x6e3b21)
  for(const s of [-1,1]){
   pipe(s*.625,.885,5.414,.344,.022,pearl)
   pipe(s*.625,.901,5.414,.255,.011,0x989177)
   cup(s*.634,.881,5.821,pearl)
   pipe(s*1.279,.43,5.873,.081,.819,iron)
   pipe(s*1.279,.84,5.873,.446,.091,walnut)
  }
  box(0,.887,5.262,.524,.012,.326,0xb6a17c,0,0,.11)
  box(0,.895,5.269,.465,.006,.27,0x332426,0,0,.11)
  const before=group
  key40=group=new T.Group();group.name='Request / iron key';before.add(group)
  group.position.set(0,.911,5.266);group.rotation.y=.29
  ring(.089,0,0,.097,brass,hp)
  pipe(-.046,0,0,.019,.196,0x987656,0,hp)
  pipe(.037,0,0,.029,.018,brass,0,hp)
  for(let n=0;n<4;n++)box(-.131+n*.016,0,-.017,.012,.016,n%2?.039:.063,brass)
  box(.134,0,.008,.018,.014,.013,jet)
  group=before
 }
 function union(){
  counter(5)
  for(const s of [-1,1]){
   const x=s*4.363
   for(let j=0;j<5;j++){
    const z=1.12+j*.877
    for(const a of [-1,1])pipe(x+a*.569,.248,z,.04,.486,brass)
    box(x,.479,z,1.51,.093,.49,walnut)
    box(x,.538,z,1.449,.069,.46,0x713528)
    box(x,.789,z-.203,1.48,.559,.073,walnut)
    for(let n=-4;n<=4;n++)box(x+n*.147,.821,z-.15,.119,.401,.031,0x82452b)
    box(x,1.049,z-.211,1.509,.072,.074,brass)
   }
   for(let j=0;j<16;j++){
    const z=1.023+j*.339
    box(s*4.984,2.1,z,.519,.974,.323,iron)
    box(s*4.704,2.107,z,.061,.924,.303,0x364947)
    box(s*4.662,2.244,z,.027,.044,.22,pearl)
    box(s*4.659,1.832,z,.041,.129,.07,brass)
   }
   for(let j=0;j<3;j++)pendant(s*3.92,2.342,1.281+j*1.837,amber)
  }
  box(0,1.562,7.314,3.211,1.307,.187,walnut)
  box(0,1.562,7.197,3.113,1.203,.117,ink)
  for(let j=-4;j<=4;j++){
   const x=.333*j
   box(x,1.562,7.13,.295,1.145,.013,0x152631)
   for(let k=-4;k<=4;k++)box(x,1.56+k*.12,7.112,.178+rand()*.1,.03,.022,k===j?red:pearl,.69)
  }
  records(-.793,1.069,6.142,7);records(2.006,1.069,6.349,11)
 }

 const fixtures=[clinic,diner,radio,studio,apartment,union],shops=[]
 for(let i=0;i<6;i++){
  group=new T.Group()
  group.name=sites[i][2];group.position.set(sites[i][0],0,sites[i][1])
  root.add(group);shops.push(group);shell(i);fixtures[i]()
 }
 for(const {g,m,list,group} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  for(let j=0;j<list.length;j++){
   mesh.setMatrixAt(j,list[j][0]);mesh.setColorAt(j,list[j][1])
  }
  mesh.computeBoundingSphere();group.add(mesh)
 }
 batches.clear()
 const keyLight=new T.PointLight(white,0,5,1.7),rim=new T.PointLight(blue,0,4,1.8)
 root.add(keyLight,rim)
 function step(dt,t,p={x:0,z:0},h={}){
  if(disposed)return
  clock.value=t
  if(h.tape)reels.forEach((r,i)=>{r.rotation.z=-(3.13+i*.4)*h.tape})
  const open=h.choice===0
  kitchen.material.color.setHex(open?0xffbb50:0x483e30).multiplyScalar(open?5.4:1)
  key40.visible=!h.key
  const flipped=!!h.flipped
  const order=h.code||lights
  if(paper40.material.map){
   const map=paper40.material.map
   map.repeat.x=flipped?1:-1;map.offset.x=flipped?0:1
  }
  for(let i=0;i<3;i++){
   lenses[i].position.x=(flipped?-.088:.088)+(1-i)*.092
   lenses[i].material.color.setHex(order[flipped?i:2-i]).multiplyScalar(1.282)
  }
  let best=Infinity,nearest
  for(let i=0;i<6;i++){
   const site=sites[i],dx=p.x-site[0],dz=p.z-site[1]
   const d=Math.hypot(dx,dz-4.18)
   if(d<best){nearest=site;best=d}
  }
  if(!nearest)return
  const [x,z,,,,hue,second]=nearest
  // Fade through zero in the alley before reassigning the pair of practicals.
  const fade=1-T.MathUtils.smoothstep(best,3.39,5.41)
  keyLight.position.set(x-.79,2.317,z+3.268)
  keyLight.color.setHex(second)
  keyLight.intensity=fade*(nearest===sites[3]?3.31:2.694)
  rim.position.set(x+1.057,2.222,z+6.023)
  if(nearest===sites[4]){
   rim.position.set(x,1.918,z+5.48)
   rim.color.setHex(open?0xffb963:0x69869f)
   rim.intensity=fade*(open?6.4:.61)
   return
  }
  rim.color.setHex(hue)
  rim.intensity=fade*(3.94+.107*Math.sin(t*6.19))
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const a of resources)a.dispose()
  resources.clear();root.clear()
 }
 step(0,0)
 return {root,step,dispose}
}
