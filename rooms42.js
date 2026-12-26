// Ground floors on the two islands. The door is the origin of each building.
// Keep the aisle, counter and its task light in the same local coordinates as
// the interactions, so an inspection still sees the room behind the object.
function rooms42(T,sc){
 const root=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o)
 root.name='Saltworks / Highgarden interiors';sc.add(root)
 const pi=Math.PI,half=pi/2,dark=0x09131b,ink=0x121d24,steel=0x354751,al=0x96a5a4,
  gold=0xbd7b37,oak=0x784022,paper=0xcab896,ivory=0xffe3a4,cyan=0x64eefd,red=0xff3421,coral=0xa23225
 // Entry, light, secondary light, architectural finish, glass code, department.
 const catalog=[
  [-19.5,219,'LOW TIDE',0xff9b54,0xffda94,0x852f1e,'LT','SHELLFISH  /  SUPPER'],
  [-7.5,219,'SIGNAL HOUSE',0x64efe4,0xffa752,0x203f41,'SH','MARINE BAND'],
  [7.5,219,'DRYDOCK 9',0xff6132,0xffc889,0x6d3621,'D9','TURBINE  /  REPAIR'],
  [19.5,219,'UNION COLD',0x9fe9fb,0xff6053,0x225a68,'UC','WHOLESALE FISH'],
  [-12,249,'FLOOD OFFICE',0xff7939,0x6eeaf2,0x80412a,'FO','LEVEL CONTROL'],
  [12,249,'SAINT ELMO',0xffcd78,0xff6c53,0x5a2d29,'SE','SEAFARERS CHAPEL'],
  [-19.5,285,'THE LARK',0xff8f8b,0xffd888,0x642231,'TL','OPERA  /  BOX OFFICE'],
  [-7.5,285,'EDEN PHARMACY',0x8cffd8,0xffebbd,0x226e63,'+','OPEN ALL NIGHT'],
  [7.5,285,'BRANCH BANK',0xffd391,0x8cdad6,0x405043,'BB','PRIVATE DEPOSITS'],
  [19.5,285,'WINTERGLASS',0xa7f793,0xffcf8e,0x305a35,'W','CONSERVATORY'],
  [-12,315,'VALE MUSEUM',0xffffe4,0x90e6ff,0x283847,'VM','NATURAL HISTORY'],
  [12,315,'SUN COURT',0xffba68,0xf4ab8d,0x774331,'SC','PENTHOUSE  /  01']
 ]
 const die=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,12)),
  ring=own(new T.TorusGeometry(.456,.044,5,24)),ball=own(new T.SphereGeometry(.5,8,5)),
  quad=own(new T.PlaneGeometry())
 const rooms=[],parts=new Map(),tmp=new T.Object3D(),col=new T.Color(),time={value:0}
 let seed=42189,closed=false,group,atlas,lum,accent,finish,trim,decoration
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
 const stone=own(new T.MeshStandardMaterial({map:texture(pat),roughness:.423,metalness:.17}))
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
   uniforms:{tint:{value:new T.Color(lum)},detail:{value:new T.Color(accent)},kind:{value:[1,0,0,0,0,1,3,2,3,3,3,1][i]}},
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
    'if(kind==3.)col=vec3(.074,.059,.045)+.017*sin(16.*(p.x+p.y)+sin(p.y*5.)+grain*2.);',
    'col*=.5+.32*dice(id)+.18*grain;col*=.42+.58*grout;',
    'vec2 r=p-eye.xz*3.25/max(.21,eye.y)+(grain-.5)*.09;',
    'float spec=pool(vec2(3.*(abs(r.x)-2.02),11.*(mod(r.y-.6,1.9)-.95)));',
    'col+=mix(tint,detail,.6)*(spec*(.22+grain*.42)+.045*pool(vec2(abs(p.x)-4.,0.)));',
    'col+=tint*.117*pool(vec2(p.x*.8,p.y*.61));',
    'float seam=abs(abs(p.x)-1.22);if(kind==3.&&p.y<4.68)col+=detail*.28*(1.-smoothstep(.002,.017,seam));',
    'col+=tint*.071*pool(vec2(abs(p.x)-3.6,0.))*grout;col*=.23+.77*(1.-smoothstep(3.15,4.6,abs(p.x)));',
    'col+=tint*.16*pool(vec2(1.75*p.x,(p.y-4.77)*4.));col*=.31+.69*smoothstep(.0,.72,length(max(abs(p-vec2(0.,4.92))-vec2(1.2,.36),vec2(0.))));',
    'gl_FragColor=vec4(col,1.);}'
   ].join('\n')
  }))
  const m=new T.Mesh(quad,mat)
  m.rotation.x=-half;m.position.set(0,.014,4);m.scale.set(10.99,8,1);m.name='Reflected luminaires';group.add(m)
 }


 // Front, rear service wall and alleys. The illuminated ribs identify the
 // frontage above the privacy glass even from the opposite end of a street.
 function shell(i){
  const [,,name,,,,code,tag]=catalog[i],grand=i>=5&&i!==7,service=[1,2,3,4].includes(i)
  const font=grand?'Georgia,serif':service?'sans-serif':'monospace'
  const sill=i===11?.68:i===5?.91:.443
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
   if(i===1||i===4||i===11)for(let k=0;k<9;k++){
    box(s*3.374,sill+.096+k*.134,.089,3.613,.072,.082,i===11?oak:al,0,.52)
   }
   if(i===8||i===2)for(let k=0;k<13;k++){
    box(s*(1.699+.275*k),1.396,.021,.021,1.828,.025,steel)
   }
   bar(s*1.279,1.289,.25,.031,2.45,.04,lum,1.27)
   box(s*1.311,1.128,.324,.095,.276,.097,dark)
   bar(s*1.293,1.191,.378,.049,.068,.012,accent,2)
   // Working harbour canopies, the chapel's round windows and the
   // brass sunbursts on the north bank each cut a different silhouette.
   if(i===0||i===3){
    const edge=i===0?coral:0x396778
    for(let k=0;k<14;k++){
     const x=s*(1.427+k*.297),c=k%2?edge:paper
     box(x,2.664,-.602,.295,.053,1.337,c,0,-.271)
     box(x,2.406,-1.235,.294,.17,.069,c)
     disc(x,2.329,-1.235,.285,.068,c)
    }
   }
   if(i===7){
    bar(s*4.203,3.251,-.17,.849,.228,.057,lum,1.91)
    bar(s*4.203,3.251,-.17,.228,.846,.056,lum,1.92)
   }else if(service){
    for(let n=-4;n<=4;n++)box(s*(4.221+n*.159),3.25,-.165,.088,.719,.051,n%3===0?accent:trim,n%3?0:1.473,0,0,.34*s)
   }else{
    for(let j=-5;j<=5;j++){
     const a=j*.29
     box(4.141*s+Math.sin(a)*.526,2.736+Math.cos(a)*.526,-.162,.049,.853,.064,
      j%2?accent:lum,j%2?1.34:1.03,0,0,-a)
    }
    rim(s*4.141,2.782,-.193,.39,trim)
   }
   if(i===6||i===8||i===10||i===11){
    box(s*2.39,2.687,-.756,4.781,.181,1.637,finish)
    for(const y of [2.599,2.769])box(s*2.39,y,-1.573,4.769,.034,.08,trim)
    for(let k=0;k<20;k++)box(s*(.122+k*.239),2.687,-1.583,.059,.059,.061,accent,2.59,0,0,pi/4)
    bar(s*2.39,2.581,-.979,4.555,.016,.084,lum,1.9)
   }
   if(i===9){
    for(let j=0;j<10;j++){
     const x=s*(1.69+j*.373)
     box(x,2.73,-.572,.024,.051,1.296,trim,0,-.37)
     for(let k=0;k<5;k++)pod(x+rand()*.146-.071,2.51-k*.077,-1.147,.111,.188,.112,k%2?0x477738:0x284c33,0,k%2?-.41:.41)
    }
   }
  }
  const u=3.334
  box(u,1.497,-.037,1.129,.673,.069,dark)
  for(const s of [-1,1])bar(u,1.497+s*.336,-.071,1.118,.022,.015,lum)
  letters(code,u,1.498,-.084,1.064,.621,lum,dark,pi,font,.81)
  box(0,.02,.147,2.524,.009,.13,trim)
 }
 function table(x,h,z,w,d,wood=oak){
  box(x,h-.045,z,w,.09,d,wood)
  box(x,h-.117,z,w-.06,.054,d-.055,ink)
  for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w*.5-.073),(h-.139)/2,z+b*(d*.5-.078),.063,h-.139,.062,steel)
 }
 function desk(i){
  // A pass, a wheeled repair cart, an evidence island or a lectern.
  // Each one retains the same accessible counter height and eye line.
  const width=[2.107,2.248,2.346,1.956,2.208,1.338,2.271,2.162,2.119,1.898,1.555,1.773][i]
  const slab=[oak,steel,steel,al,ink,oak,trim,paper,ink,oak,al,0x8b7453][i]
  box(0,1.002,4.942,width,.076,.548,slab)
  const mount=width*.5-.141
  if([0,5,9,11].includes(i)){
   // Light timberwork, pews and the paired brass legs of the tea table.
   for(const k of [-1,1]){
    const x=k*mount
    tube(x,.499,4.942,.125,.944,trim)
    tube(x,.075,4.942,.404,.104,ink)
    tube(x,.153,4.942,.241,.045,slab)
    tube(x,.933,4.942,.288,.069,trim)
   }
   box(0,.857,4.942,width-.157,.201,.373,finish)
   bar(0,.917,4.707,width-.238,.018,.017,accent)
   if(i===5){
    box(0,.544,4.944,.664,.832,.306,oak)
    rim(0,.583,4.748,.363,trim)
    box(0,.583,4.737,.041,.406,.044,trim)
    box(0,.638,4.737,.264,.038,.044,trim)
   }else if(i!==11){
    box(0,.276,4.942,width-.191,.066,.477,slab)
    for(let k=-3;k<=3;k++){
     if(i===0)glassware(k*.178,.309,4.872,k%2?gold:finish,1.074)
     else{
      tube(k*.178,.409,4.942,.162,.195,ink)
      for(const n of [-1,1])pod(k*.178+.036*n,.58,4.907,.09,.234,.101,0x57883f,0,-n*.41)
     }
    }
   }else{
    for(const n of [-1,1])tube(.529*n,1.106,4.927,.131,.131,paper)
    box(0,.226,4.908,width-.194,.025,.043,trim)
   }
  }else if([6,7,8,10].includes(i)){
   const w=i===10?1.013:width-.206
   box(0,.506,4.942,w,.947,.399,finish)
   box(0,.086,4.931,w+.136,.151,.509,dark)
   for(let k=0;k<6;k++){
    if(i===10||i===7)box(0,.21+k*.113,4.73,w-.114,.034,.051,i===7?paper:steel)
    else for(const n of [-1,1])box(n*(k+.5)*w/12,.54,4.713,.041,.705,.045,trim)
   }
   bar(0,.919,4.703,w,.025,.037,lum,1.913)
   bar(0,.169,4.699,w-.044,.017,.034,accent,1.6)
   if(i===6||i===8){
    disc(0,.548,4.694,.412,.04,dark)
    rim(0,.548,4.658,.331,trim)
    disc(0,.548,4.639,.179,.022,trim)
   }
  }else{
   for(const n of [-1,1]){
    box(n*mount,.545,4.952,.104,.825,.468,trim)
    for(const d of [-1,1])disc(n*mount,.131,4.948+.166*d,.226,.107,ink)
   }
   box(0,.547,4.941,width-.424,.816,.381,finish)
   for(let k=0;k<4;k++){
    const y=.258+k*.187
    box(0,y,4.738,width-.483,.171,.041,ink)
    box(0,y,4.706,width-.514,.139,.021,i===2?coral:steel)
    box(-.147,y,4.683,width-.915,.022,.03,trim)
    bar(mount-.254,y,4.689,.123,.032,.022,k%3?lum:accent)
   }
  }
  if([1,3,7,8].includes(i)){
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
    if([0,5,6,8,10,11].includes(i)){
     box(s*2.437,3.679,z,4.913,.241,.096,i===5||i===0?oak:finish)
     for(let j=0;j<3;j++){
      const x=s*(1.24+j*.995)
      tube(x,3.517,z,.238,.137,trim)
      tube(x,3.445,z,.189,.033,accent,0,0,1.93)
     }
     continue
    }
    box(s*2.02,3.652,z,3.874,.174,.087,ink)
    box(s*2.02,3.519,z,1.748,.195,.329,trim)
    bar(s*2.02,3.414,z,1.685,.031,.31,n%2?lum:accent,1.92)
    for(let k=-3;k<=3;k++)box(s*2.02+k*.214,3.392,z,.012,.022,.296,ink)
   }
   if(i<5)for(let k=0;k<3;k++)tube(s*(4.097+k*.224),3.471,4.006,k===1?.183:.11,7.428,k===1?trim:ink,half)
   if(i>=5)for(let j=0;j<4;j++)box(s*(4.122+j*.164),3.583,4,.031,.358,7.54,trim)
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


 // Keep motorised props in their own local frames. The update loop only
 // touches a motor while its room is inside the visible street corridor.
 function motor(name,x,y,z,move,make){
  const parent=group
  group=new T.Group();group.name=name;parent.add(group)
  group.position.set(x,y,z);decoration.push({node:group,move})
  make();group=parent
 }
 function needle(name,x,y,z,r,angle){
  motor(name,x,y,z,(g,t)=>{g.rotation.z=angle(t)},()=>{
   bar(0,r*.5,0,.018,r,.013,lum,1.45)
   disc(0,0,-.014,.046,.014,trim)
  })
 }
 function gauge(x,y,z,d){
  disc(x,y,z,d,.129,trim)
  disc(x,y,z-.066,d*.902,.01,dark)
  for(let j=-6;j<=6;j++){
   const a=j*.379
   box(x+Math.sin(a)*d*.368,y+Math.cos(a)*d*.368,z-.074,.009,d*(j%2?.049:.107),.017,j===-6?red:accent,1.28,0,0,-a)
  }
  needle('Pressure gauge',x,y,z-.079,d*.295,t=>.633+.117*Math.sin(t+x*6))
 }
 function catchOfDay(x,y,z,r,p=0){
  pod(x,y,z,r*.742,r*.26,r*.189,p?accent:0x8abdbb,p)
  pod(x,y+.021*r,z,r*.635,r*.225,r*.208,p?lum:0x466e76,p)
  for(const n of [-1,1])pod(x+r*.357,y+n*.044*r,z,.276*r,.084*r,.063*r,p?lum:coral,p,n*.56)
  pod(x+r*.068,y+.122*r,z,.185*r,.061*r,.035*r,p?lum:0x456672,p,.22)
  disc(x-.275*r,y+.021*r,z-.069*r,.034*r,.039*r,dark)
  for(let j=0;j<3;j++)box(x+r*(-.066+.091*j),y+.013*r,z-.107*r,.016*r,.131*r,.013*r,p?finish:al,0,0,0,-.27)
 }
 function supper(){
  mark('LOW TIDE    /    NIGHT MENU',2.989,4.649)
  // A giant enamel mackerel hangs over the pass, above the cook's ticket rail.
  catchOfDay(0,2.097,7.128,2.787,1.042)
  box(0,1.502,6.955,4.939,.084,.081,trim)
  for(let n=-6;n<=6;n++){
   box(.342*n,1.417,6.932,.019,.206,.046,steel)
   box(.342*n,1.254-rand()*.046,6.928,.216,.308,.015,paper,0,0,0,rand()*.165)
  }
  for(const s of [-1,1]){
   const x=s*4.274
   letters(s<0?'CHOWDER   /   6':'OYSTERS   /   8',s*3.106,2.668,6.578,1.716,.346,ivory)
   table(s*3.464,1.069,6.849,2.855,.999)
   for(let j=-3;j<=3;j++){
    const u=s*(3.52+j*.337)
    if(j%2===0){
     for(let k=0;k<8;k++)tube(u,1.085+.027*k,6.686,.242,.024,paper)
    }else glassware(u,1.068,6.844,coral,1.74)
    tube(u,2.107,6.711,.015,.433,ink)
    disc(u,1.883,6.711,.264,.079,trim)
    disc(u,1.883,6.664,.21,.033,steel)
   }
   // Upholstered wall banquettes, four paired covers and scalloped lamps.
   box(x+s*.567,.221,3.28,.635,.42,5.264,oak)
   box(x+s*.567,.47,3.28,.65,.137,5.264,coral)
   for(let n=0;n<24;n++)box(s*5.064,.838,.823+.218*n,.112,.668,.207,n%2?0x8f3b24:0x7f311c,0,0,0,-s*.099)
   for(let n=0;n<3;n++){
    const z=1.488+1.76*n,u=s*4.033
    table(u,.751,z,.829,1.117)
    pendulum(u,2.294,z,ivory)
    for(let i=0;i<5;i++)tube(u,2.391+i*.043,z,.499-i*.053,.032,oak)
    for(const j of [-1,1]){
     tube(u,.768,z+.279*j,.255,.032,paper)
     tube(u,.789,z+.279*j,.196,.012,ivory)
     tube(u,.814,z+.279*j,.133,.037,j<0?coral:gold)
     for(const k of [-1,1])box(u,.764,z+.279*j+k*.151,.177,.013,.018,al)
    }
    glassware(u-.163,.751,z,0x774437)
   }
  }
 }
 function marine(){
  mark('CH 16   /   SALTWORKS',3.128,4.287)
  // Harbour sweep on the back wall, two open spool recorders and a live
  // modulation ladder. The antenna sits behind the operator's left shoulder.
  disc(0,1.689,7.378,2.18,.173,ink)
  for(let n=1;n<=4;n++)rim(0,1.689,7.23,n*.517,lum,0,.368)
  for(let j=0;j<28;j++){
   const a=2*pi*j/28
   box(Math.sin(a)*1.166,1.689+Math.cos(a)*1.166,7.213,.021,j%7?.077:.205,.02,accent,1.38,0,0,-a)
   if(j%3===0)bar(.81*(rand()*2-1),1.111+rand()*1.23,7.181,.042,.041,.014,lum,2.82)
  }
  needle('Radar return',0,1.689,7.135,.988,t=>-.647*t)
  for(const s of [-1,1]){
   const x=s*3.297
   letters(s<0?'TAPE DELAY':'ON AIR',x,2.78,6.769,2.394,.471,s<0?lum:red)
   box(x,1.22,6.911,2.357,2.377,.595,finish)
   const a=-s*.467
   for(const n of [-1,1]){
    const u=x+n*.531
    disc(u,1.746,6.563,.956,.133,steel)
    rim(u,1.746,6.446,.957,al)
    motor('Relay reel',u,1.746,6.445,(g,t)=>{g.rotation.z=a*t},()=>{
     for(let j=0;j<5;j++)disc(Math.sin(j*1.257)*.256,Math.cos(j*1.257)*.256,-.02,.217,.062,ink)
     bar(.231,0,-.05,.229,.031,.034,accent)
    })
    disc(u,1.746,6.391,.143,.095,trim)
    gauge(u,.803,6.556,.403)
   }
   box(x,.346,6.554,2.18,.346,.093,dark)
   for(let j=0;j<19;j++)bar(x+.097*(j-9),.322,6.502,.061,.047+rand()*.208,.017,j%7?lum:accent,1.174)
   for(let bay=0;bay<4;bay++){
    const z=1.234+1.297*bay
    box(s*4.579,1.566,z,1.143,3.127,1.247,dark)
    for(let j=0;j<9;j++){
     const y=.312+j*.308
     box(s*3.998,y,z,.065,.278,1.22,j%3?steel:finish)
     box(s*3.952,y,z-.332,.039,.159,.469,dark)
     for(let k=0;k<5;k++)bar(s*3.927,y,z-.501+k*.079,.018,.035+.074*rand(),.029,k===4?red:lum)
     for(let k=0;k<3;k++)tube(s*3.923,y,z+.114+k*.175,.106,.085,al,0,half)
    }
    bar(s*3.995,3.009,z,.093,.036,1.101,accent)
   }
  }
 }
 function drydock(){
  mark('TURBINE  /  SERVICE 09',3.268,3.346)
  disc(0,1.621,6.974,2.428,.996,dark)
  rim(0,1.621,6.451,2.427,al)
  rim(0,1.621,6.396,2.156,lum,0,1.76)
  motor('Impeller',0,1.621,6.374,(g,t)=>{g.rotation.z=-t*.816},()=>{
   for(let j=0;j<21;j++){
    const a=j*pi*2/21
    box(.631*Math.sin(a),.631*Math.cos(a),0,.154,.75,.066,j%3?steel:al,0,.417,0,-a+.181)
   }
  })
  disc(0,1.621,6.28,.764,.539,steel)
  rim(0,1.621,6.013,.523,gold)
  disc(0,1.621,5.968,.327,.123,ink)
  for(const s of [-1,1]){
   const x=s*3.384
   box(x,1.355,7.099,2.831,2.706,.426,steel)
   letters(s<0?'FILTERS  /  01':'WRENCHES  /  02',x,2.844,6.872,2.706,.357,accent)
   table(x,.907,6.468,2.852,.826,ink)
   for(let j=-5;j<=5;j++){
    const u=x+j*.229,h=.607+rand()*.474
    rim(u,2.244,6.753,.184,trim)
    box(u,2.231-h*.5,6.753,.049,h,.066,al)
    box(u,2.18-h,6.753,.097,.208,.085,j%2?coral:ink)
    box(u,.499,6.069,.181,.732,.057,j%2?ink:finish)
   }
   for(let j=0;j<2;j++){
    const u=s*(1.914+j*.327)
    box(u,2.274,6.332,.068,1.299,.058,ink)
    for(let k=0;k<9;k++)box(u,1.798+k*.216,6.289,.128,.105,.041,k%2?gold:steel)
   }
   // Tool cart, drums and a stack of worn rotors along the side aisles.
   const u=s*4.358
   for(let j=0;j<4;j++){
    tube(u,.169+j*.317,1.268,.977,.312,ink)
    tube(u,.159+j*.317,1.268,.988,.217,steel)
    tube(u,.301+j*.317,1.268,.999,.028,dark)
   }
   box(u,.611,3.213,1.22,1.076,1.714,coral)
   for(let j=0;j<6;j++){
    box(u-s*.63,.214+j*.157,3.213,.079,.124,1.604,finish)
    box(u-s*.687,.237+j*.157,3.213,.035,.026,.891,al)
   }
   for(let j=0;j<6;j++)glassware(u+rand()*.236,1.15,2.536+j*.214,j%2?gold:ink,1.45)
   tube(u,.628,4.991,.89,1.216,finish)
   for(let j=0;j<5;j++)tube(u,.093+j*.276,4.991,.918,.044,j===2?ivory:steel)
  }
 }
 function coldStore(){
  mark('LANDINGS    /    BERTH 7',3.27,4.238,accent)
  // Stainless back lockers, cold trays full of crushed ice and a hanging scale.
  for(const s of [-1,1]){
   const x=s*4.348
   box(x,.488,3.281,1.567,.94,5.244,finish)
   box(x,.055,3.281,1.589,.088,5.289,ink)
   bar(x-s*.791,.782,3.281,.035,.073,5.184,lum)
   for(let n=0;n<4;n++){
    const z=1.307+n*1.308
    box(x,.99,z,1.57,.096,1.297,al)
    box(x,1.041,z,1.494,.049,1.234,0x99cccc)
    for(let k=0;k<16;k++)box(x+1.287*(rand()-.5),1.086,z+1.09*(rand()-.5),.088,.083,.084,lum,.618,rand(),rand(),rand())
    for(let k=0;k<3;k++)catchOfDay(x+.104*(rand()-.5),1.165,z+.363*(k-1),1.159)
    for(const j of [-1,1])box(x+j*.767,1.082,z,.045,.151,1.27,trim)
    bar(x-s*.798,.568,z,.038,.132,.274,n%2?accent:lum,1.313)
   }
   for(let k=0;k<3;k++){
    const u=s*(1.535+1.308*k)
    box(u,1.493,7.269,1.277,2.931,.769,al)
    box(u,1.447,6.874,1.171,2.671,.047,steel)
    for(let j=0;j<6;j++)box(u,2.257+j*.081,6.836,.997,.039,.029,dark)
    box(u+s*.443,1.434,6.774,.062,.714,.177,trim)
    bar(u,1.84,6.848,.493,.147,.023,k%2?lum:accent,1.123)
   }
   letters(s<0?'ICE  /  08':'WEIGH  /  02',s*3.759,2.875,5.991,1.794,.449,lum)
   tube(s*2.548,3.176,6.092,.044,1.24,steel)
   gauge(s*2.548,2.305,6.101,.694)
   for(const n of [-1,1])tube(s*2.548+n*.231,1.564,6.101,.023,1.196,al,0,n*.383)
   tube(s*2.548,1.027,6.101,1.194,.035,trim)
  }
 }
 function flood(){
  mark('GATE CONTROL   /   ESTUARY',3.067,5.207)
  box(0,1.637,7.344,5.229,2.033,.133,dark)
  // Spillway diagrams. The surge marker oscillates until the archived
  // measurement has been recovered from the office.
  for(let i=-11;i<=11;i++){
   const u=i*.211,h=.784+.317*Math.cos(i*.635)+.17*Math.sin(i*.234)
   for(let j=0;j<Math.floor(h/.121);j++)bar(u,.773+j*.121,7.263,.182,.094,.036,j>7?accent:0x397ca0,.846)
   bar(u,2.417,7.252,.013,i%3?.073:.199,.035,ivory)
  }
  motor('High water mark',0,2,7.11,(g,t,d)=>{g.position.y=(d?.files?.[5]?.mask&4)?1.91:1.937+.273*Math.sin(t*.493)},()=>{
   bar(0,0,0,5.085,.033,.052,lum,2.126)
   box(-2.392,0,0,.119,.119,.083,ivory,1.855,0,0,pi/4)
  })
  for(const s of [-1,1]){
   const x=s*3.889
   letters(s<0?'EAST   /   INTAKE':'WEST   /   PUMPS',x,2.739,6.474,2.127,.58,accent)
   box(x,1.197,6.793,2.171,2.361,1.146,finish)
   for(let j=-1;j<=1;j++){
    const u=x+j*.674
    gauge(u,1.908,6.152,.52)
    box(u,.762,6.201,.577,1.274,.186,steel)
    for(let k=0;k<7;k++)bar(u,.333+.133*k,6.094,.413,.036,.012,k%3?lum:accent)
   }
   const a=s*4.544
   for(let j=0;j<3;j++){
    const z=1.258+j*1.732
    tube(a,1.818,z,.523,3.617,j%2?steel:finish)
    for(let k=0;k<6;k++)tube(a,.335+k*.563,z,.614,.087,al)
    tube(a-s*.319,1.402,z,.196,1.064,ink,0,half)
    rim(a-s*.878,1.402,z,.797,coral,half)
    for(let k=0;k<3;k++)box(a-s*.878,1.402,z,.041,.037,.766,coral,0,k*pi/3)
   }
  }
 }
 function chapel(){
  // A porthole rose, the brass pipes of the harbour organ and votive flames.
  disc(0,2.108,7.445,2.752,.213,dark)
  for(const r of [1.158,2.334,2.611])rim(0,2.108,7.269,r,trim)
  for(let j=0;j<28;j++){
   const a=j*2*pi/28
   pod(.831*Math.sin(a),2.108+.831*Math.cos(a),7.238,.155,.532,.051,j%2?accent:lum,1.361,-a)
   disc(.463*Math.sin(a),2.108+.463*Math.cos(a),7.235,.071,.074,0x5ec8ef,1.76)
  }
  disc(0,2.108,7.254,.771,.069,lum,1.721)
  for(const s of [-1,1]){
   for(let j=0;j<17;j++){
    const x=s*(1.623+j*.201),h=2.509+Math.cos(j*.779)*.634
    tube(x,h*.5+.246,7.012,.19,h,trim)
    tube(x,.613,7.012,.202,.061,steel)
    box(x,h+.192,6.936,.131,.064,.046,ink)
   }
   table(s*2.927,.883,6.129,3.571,.501)
   for(let j=0;j<23;j++){
    const x=s*(1.337+j*.144),h=.116+rand()*.22
    tube(x,.883+h*.5,6.129,.089,h,paper)
    pod(x,.942+h,6.129,.038,.114,.042,ivory,3.719)
   }
   for(let n=0;n<4;n++){
    const z=1.245+n*1.228,x=s*4.274
    table(x,.493,z,1.573,.519)
    box(x,.733,z-.251,1.573,.592,.078,oak,0,-.085)
    for(const j of [-1,1])box(x+.727*j,.381,z,.144,.746,.596,finish)
    box(x,1.029,z-.275,1.559,.064,.083,trim)
    pendulum(x,2.411,z,accent)
   }
  }
  letters('FOR THOSE AT SEA',0,1.048,6.276,2.082,.314,lum,ink,pi,'Georgia,serif')
 }
 function lark(){
  // Velvet swags, ribbed gold proscenium and a conductor's stand.
  letters('THE LARK',0,3.243,6.411,1.95,.461,accent,ink,pi,'Georgia,serif')
  for(const s of [-1,1]){
   for(let j=0;j<23;j++){
    const u=s*(1.142+j*.172),y=1.622+.479*Math.cos(j*.151)
    tube(u,1.771,7.016-j%2*.123,.228,3.534,j%3?0x65182e:0x8d2542)
    for(let k=0;k<2;k++)pod(u,y+.094*k,6.781,.26,.106,.182,trim,0,-s*.322)
   }
   for(let j=0;j<14;j++){
    const a=.116+j*.069
    pod(s*(.175+1.027*Math.sin(a)),1.507+.901*Math.cos(a),6.556,.094,1.327,.087,j%3?gold:accent,j%3?0:1.15,-a*s)
   }
   for(let j=0;j<17;j++)disc(s*(1.309+j*.214),.412,6.49,.112,.141,j%2?ivory:lum,2.471)
   for(let j=0;j<5;j++){
    const z=1.122+j*.962
    for(const x of [s*3.894,s*4.703]){
     tube(x,.229,z,.204,.396,ink)
     box(x,.48,z,.694,.186,.666,finish)
     box(x,.836,z+.277,.694,.733,.172,0x87223a,0,.092)
     pod(x,1.184,z+.31,.694,.247,.169,0x87223a)
     for(const k of [-1,1])box(x+k*.335,.639,z,.062,.056,.532,trim)
    }
   }
   tube(s*1.158,.634,6.008,.057,1.241,dark)
   box(s*1.158,1.38,6.008,.729,.538,.047,dark,0,.29)
   for(const j of [-1,1])box(s*1.158+j*.164,1.389,5.977,.309,.415,.017,paper,0,.29)
  }
  for(let j=0;j<4;j++)rim(0,2.096,6.505,.441+.047*j,j===1?accent:gold,0,j===1?2:0)
  for(let j=0;j<3;j++)tube(0,3.259-j*.221,2.229,1.373-j*.339,.191,trim)
  for(let n=0;n<24;n++){
   const a=n*2*pi/24
   pod(.654*Math.sin(a),3.027,2.229+.654*Math.cos(a),.064,.411,.062,ivory,1.894)
   pod(.353*Math.sin(a),2.661,2.229+.353*Math.cos(a),.058,.323,.058,lum,1.738)
  }
 }
 function pharmacy(){
  mark('EDEN   /   PRESCRIPTIONS',3.221,4.664)
  // Behind the pharmacist, an illuminated double helix and a suspended
  // cartridge runner. Clear sides let the actual dispensary light spill out.
  for(let j=-23;j<=23;j++){
   const u=j*.114,h=Math.sin(j*.288)
   for(const s of [-1,1])pod(u,1.887+s*.571*h,7.044+s*.229*Math.cos(j*.288),.124,.118,.132,s<0?accent:lum,1.41)
   if(j%2===0)box(u,1.887,7.041,.023,1.033*Math.abs(h)+.022,.046,trim)
  }
  tube(0,2.672,6.571,.062,7.193,steel,0,half)
  motor('Fulfilment carriage',0,2.591,6.571,(g,t)=>{g.position.x=3.121*Math.sin(t*.69)**3},()=>{
   box(0,0,0,.47,.291,.259,al)
   bar(0,.026,-.132,.217,.031,.022,lum,2.231)
   tube(0,-.287,0,.198,.365,finish)
  })
  for(const s of [-1,1]){
   const u=s*4.641
   letters(s<0?'WALK IN':'24 HOURS',u*.818,2.337,6.904,1.976,.453,lum)
   for(const z of [1.281,3.059,4.837]){
    box(u+s*.382,1.669,z,.145,3.178,1.734,finish)
    for(let j=0;j<6;j++){
     const h=.255+j*.48
     box(u,h,z,.81,.082,1.751,paper)
     bar(u-s*.403,h,z,.037,.025,1.673,j%3?lum:accent)
     for(let n=0;n<7;n++){
      const w=z-.709+n*.236
      if(j%2)glassware(u-.037*s,h+.041,w,j===3?0x408974:gold,1.081)
      else{
       box(u-.218*s,h+.213,w,.257,.345,.179,ivory)
       box(u-.35*s,h+.281,w,.013,.085,.174,n%3?finish:coral)
      }
     }
    }
   }
   table(u*.743,.976,6.467,2.291,.82,al)
   for(let n=0;n<4;n++)glassware(u*.743+n*.291-.375,.976,6.402,0x72572a,1.6)
  }
 }
 function stanchions(x,z,distance){
  for(const s of [-1,1]){
   tube(x,.045,z+s*distance*.5,.313,.067,ink)
   tube(x,.526,z+s*distance*.5,.041,.996,trim)
   pod(x,1.057,z+s*distance*.5,.096,.096,.096,trim)
  }
  for(let j=-5;j<=5;j++){
   const slope=.2*j
   box(x,.761+.181*slope*slope,z+j*distance/11,.043,.043,distance*.099,coral,0,-Math.atan(.797*slope/distance))
  }
 }
 function bank(){
  // Concentric door, brass combination dial, spindle and service locks.
  box(0,1.844,7.155,4.311,3.631,.744,steel)
  disc(0,1.821,6.512,3.339,.479,ink)
  for(const [diameter,mat,brightness] of [[3.342,trim,0],[3.038,al,0],[2.639,lum,1.282],[2.278,steel,0],[1.82,gold,0]])
   rim(0,1.821,6.268,diameter,mat,0,brightness)
  for(let i=0;i<32;i++){
   const a=i*pi/16
   disc(Math.sin(a)*1.548,1.821+Math.cos(a)*1.548,6.108,.091,.092,steel)
   box(Math.sin(a)*1.131,1.821+Math.cos(a)*1.131,6.034,.018,i%4?.121:.274,.091,i%4?al:accent,0,0,0,-a)
  }
  motor('Combination wheel',0,1.821,6.085,(g,t)=>{g.rotation.z=.416*Math.sin(.788*t)},()=>{
   for(let i=0;i<4;i++)box(0,0,0,.057,1.81,.075,trim,0,0,0,i*pi/4)
   rim(0,0,0,1.633,trim)
   bar(0,.738,-.089,.033,.107,.031,accent)
  })
  disc(0,1.821,5.994,.577,.141,trim)
  disc(0,1.821,5.904,.424,.034,steel)
  for(const s of [-1,1]){
   const u=s*4.487
   letters(s<0?'DEPOSITS':'EXCHANGE',u*.766,2.744,6.876,2.264,.466,lum)
   box(s*4.771,1.61,3.341,.757,3.198,5.441,dark)
   for(let j=0;j<8;j++)for(let n=0;n<9;n++){
    const y=.269+.375*j,z=.974+n*.589
    box(s*4.423,y,z,.147,.359,.569,(j+3*n)%4?steel:finish)
    box(s*4.341,y,z+.155,.063,.064,.133,trim)
    tube(s*4.333,y,z-.11,.109,.072,trim,0,half)
    tube(s*4.29,y,z-.11,.049,.018,ink,0,half)
   }
   stanchions(s*3.743,3.392,2.909)
   table(s*3.587,.935,6.631,2.465,.995,finish)
   for(let n=0;n<3;n++)folders(s*(3.19+n*.45),.935,6.584,4+2*n)
   pendulum(s*3.565,2.011,6.385,accent)
  }
 }
 function frond(x,y,z,r,a,c,az=0){
  const reach=r*Math.sin(a),high=r*Math.cos(a)
  item(ball,x+.47*reach*Math.cos(az),y+.5*high,z-.47*reach*Math.sin(az),r*.244,r,r*.089,c,0,0,az,-a)
  item(rod,x+.4*reach*Math.cos(az),y+.412*high,z-.4*reach*Math.sin(az),.013,r*.814,.013,0x6e9940,0,0,az,-a)
 }
 function palm(x,y,z,r,c){
  tube(x,y+r*.135,z,r*.337,r*.269,c)
  tube(x,y+r*.232,z,r*.359,r*.04,trim)
  tube(x,y+r*.277,z,r*.309,r*.021,ink)
  for(let j=0;j<13;j++){
   const u=j*2.39
   frond(x,y+r*.286,z,r*(.514+.381*rand()),.127+j*.081,j%3?0x29744b:0x639444,u)
  }
 }
 function conservatory(){
  // A seed bank beneath the grow rings. The central specimen is bathed
  // in an artificial sunrise which drifts up and down the louvres.
  motor('Sun regulator',0,2.075,7.469,(g,t)=>{g.position.y=2.062+.194*Math.sin(.382*t)},()=>{
   disc(0,0,0,2.689,.032,accent,.972)
   rim(0,0,-.04,2.904,lum,0,1.429)
  })
  for(let n=0;n<24;n++)box(0,.643+n*.127,7.351,3.428,.026,.063,finish)
  for(const s of [-1,1]){
   palm(s*1.452,.016,6.803,2.126,finish)
   palm(s*3.554,.016,6.776,1.92,ink)
   const x=s*4.448
   for(let n=0;n<3;n++){
    const z=1.393+n*1.751
    table(x,.714,z,1.316,1.666,steel)
    for(let j=0;j<4;j++)palm(x+s*(j%2?.277:-.24),.714,z+(j<2?-.341:.341),.579+rand()*.421,0x684331)
    for(let j=0;j<2;j++){
     const u=x+.38*(j?1:-1)
     tube(u,3.091,z,.024,1.441,trim)
     tube(u,2.39,z,.143,.162,steel)
    }
    item(ring,x,2.354,z,1.193,1.193,1.193,lum,1.839,half)
    for(let k=0;k<7;k++){
     const a=k*.733
     const u=x+.326*Math.sin(a),v=z+.326*Math.cos(a)
     tube(u,2.164,v,.014,.384,al)
     pod(u,1.943+rand()*.101,v,.063,.089,.072,k%2?accent:lum,1.239)
    }
   }
   for(let j=0;j<11;j++)frond(s*(1.835+j*.246),3.669,6.367,.68+rand()*.718,pi+(rand()-.5)*.682,j%3?0x20573d:0x527438)
   letters(s<0?'ORCHIDS':'ROOTSTOCK',3.404*s,2.818,5.914,2.116,.436,ivory,finish,pi,'Georgia,serif')
  }
  for(let s=-1;s<=1;s++)item(ring,0,3.22,s*1.81+3.48,1.814,1.814,1.814,accent,1.716,half)
 }
 function museum(){
  // Suspended deep-water fossil. Rib sections follow the arch of the spine,
  // moving from the tiny tail vertebrae to the chambers behind the skull.
  box(0,1.764,7.514,9.603,3.468,.297,0x143445)
  for(let j=-13;j<=13;j++)bar(j*.342,1.816,7.359,.043,2.812,.019,accent,.857)
  const bone=0xe5d2a1
  for(let k=0;k<33;k++){
   const u=-3.691+k*.189,y=2.634+.314*Math.sin(k*.152-.991),r=.056+.102*k/32
   pod(u,y,6.893,.178,r*1.282,r*1.19,bone)
   box(u,y+.131,6.904,.042,.212,.045,paper,0,0,0,.356)
   if(k>3&&k<32){
    const h=.163+.533*Math.sin((k-3)*.092),w=h*.66
    for(const s of [-1,1]){
     for(let j=0;j<6;j++){
      const a=(j+.5)*pi/6
      box(u-.049*Math.sin(a),y-h*.8+h*.786*Math.cos(a),6.883+s*w*Math.sin(a),.042,.445*h,.04,bone,0,-s*Math.atan2(w*Math.cos(a),h*.786*Math.sin(a)))
     }
    }
   }
   if(k%10===2)tube(u,(3.812+y)*.5,6.909,.014,3.812-y,steel)
  }
  for(const s of [-1,1]){
   pod(-3.925,2.316+s*.216,6.884,.881,.15,.105,bone,0,-s*.646)
   pod(1.765,1.942,6.881+s*.569,.932,.139,.106,bone,0,.74)
  }
  pod(2.921,2.511,6.893,1.243,.786,.887,bone,0,-.184)
  disc(3.019,2.561,6.507,.241,.079,ink)
  rim(3.026,2.556,6.442,.309,paper)
  for(const [y,a] of [[2.286,-.092],[2.046,.025]])pod(3.744,y,6.907,1.73,.157,.567,paper,0,a)
  for(let k=0;k<18;k++)tube(3.113+k*.074,2.174,6.774,.023,.181,ivory)
  letters('BASIN WHALE     /     LAST SURVEY   2124',0,1.054,6.183,4.894,.476,lum,ink,pi,'Georgia,serif')
  for(const s of [-1,1]){
   const x=s*4.583
   stanchions(s*3.677,3.174,3.914)
   for(let n=0;n<3;n++){
    const z=1.436+n*1.692
    box(x,.525,z,1.017,1.05,1.059,finish)
    box(x,1.033,z,1.051,.072,1.097,al)
    bar(x,1.075,z,.812,.028,.854,accent,1.431)
    for(let k=0;k<19;k++){
     const a=k*.449,r=.422-k*.019
     pod(x+s*.041,1.583+r*Math.sin(a),z+r*Math.cos(a),.257,.273,.182,k%3?bone:paper,0,a)
    }
    pendulum(x,2.654,z,ivory)
   }
  }
 }
 function suite(){
  box(0,1.844,7.684,10.431,3.659,.077,0x272136)
  // A view over warm apartment windows and a moving lift behind the frame.
  for(let j=-8;j<=8;j++){
   const x=j*.613,h=1.139+rand()*1.899
   box(x,h*.5,7.579,.612,h,.09,j%2?0x302535:0x313044)
   for(let k=0;k<16;k++){
    const y=.181+k*.169
    if(y>h-.178)break
    for(let n=-1;n<=1;n++)if(rand()>.488)bar(x+n*.142,y,7.518,.09,.058,.014,rand()>.348?ivory:0xff7d53,.71+rand()*.711)
   }
   if(j%2===0)box(x,1.854,7.103,.065,3.659,.128,trim)
  }
  motor('Outer lift',-2.706,1.918,7.372,(g,t)=>{g.position.y=1.829+Math.sin(t*.172)*1.493},()=>{
   box(0,0,0,.48,.449,.118,steel)
   for(const n of [-1,1])bar(n*.09,.05,-.077,.137,.204,.073,accent)
  })
  box(0,.978,6.958,10.199,.062,.211,trim)
  for(const s of [-1,1]){
   const x=s*4.527
   // Quilted chaise and low stone cocktail table.
   box(x,.277,3.122,1.142,.532,3.189,finish)
   for(let j=0;j<12;j++){
    box(x,.564,1.667+j*.261,1.087,.146,.247,0xb87242)
    box(s*5.048,.844,1.667+j*.261,.174,.644,.25,0xa3512e,0,0,0,-s*.194)
   }
   for(const j of [-1,1])pod(x,.761,3.122+j*1.308,1.021,.391,.551,j<0?paper:finish,0,-s*.106)
   table(s*2.878,.558,6.104,2.141,.883,0x825d39)
   glassware(s*3.546,.556,6.199,finish,1.628)
   for(const j of [-1,1]){
    tube(s*3.097+j*.127,.642,6.15,.016,.178,trim)
    pod(s*3.097+j*.127,.751,6.15,.113,.137,.121,al)
   }
   tube(s*2.341,.585,6.151,.559,.064,al)
   for(let j=0;j<7;j++)pod(s*2.341+rand()*.287-.142,.641+rand()*.062,6.151+rand()*.273-.147,.123,.121,.123,j%3?gold:coral)
   palm(s*4.478,.018,6.196,1.851,finish)
   for(let j=0;j<6;j++)tube(s*(4.039+j*.199),1.825,6.738+(j%2)*.135,.256,3.614,0x854129)
   tube(s*1.269,2.926,6.428,.015,1.714,trim)
   pod(s*1.269,2.138,6.428,.374,.374,.374,ivory,2.58)
  }
  for(let j=0;j<6;j++)item(ring,0,3.13,3.42,1.655,1.655,1.655,j%2?accent:gold,j%2?1.636:0,half+j*.118-.256,j*.771)
 }
 const build=[supper,marine,drydock,coldStore,flood,chapel,lark,pharmacy,bank,conservatory,museum,suite]
 for(let i=0;i<catalog.length;i++){
  const [x,z,name,a,b,c]=catalog[i]
  lum=a;accent=b;finish=c
  trim=i>=5&&i!==7||i===0?gold:al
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
   f.inner.visible=d<33*33&&dz<8.12&&Math.abs(dx)<Math.max(5.62,13.9-dz)
   if(f.inner.visible)for(const motor of f.decoration)motor.move(motor.node,t,state)
   if(d<closest){closest=d;room=f}
  }
  const fade=1-T.MathUtils.smoothstep(Math.sqrt(closest),3.19,5.339)
  if(!room||fade<=0){
   key.intensity=edge.intensity=0
   return
  }
  key.position.set(room.x-.68,2.362,room.z+3.649)
  key.color.setHex(room.accent);key.intensity=fade*3.481
  edge.position.set(room.x+1.012,2.187,room.z+6.238)
  edge.color.setHex(room.lum);edge.intensity=fade*(4.571+.086*Math.sin(t*7.79))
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
