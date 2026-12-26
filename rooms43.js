// Ground floors on the two upper wards. The door is the origin of each building.
// Keep the aisle, counter and its task light in the same local coordinates as
// the interactions, so an inspection still sees the room behind the object.
function rooms43(T,sc,neighbour){
 const root=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o)
 root.name='Bellweather / Meridian interiors';sc.add(root)
 const pi=Math.PI,half=pi/2,dark=0x09131b,ink=0x121d24,steel=0x354751,al=0x96a5a4,
  gold=0xbd7b37,oak=0x784022,paper=0xcab896,ivory=0xffe3a4,cyan=0x64eefd,red=0xff3421,coral=0xa23225
 // Entry, light, secondary light, architectural finish, glass code, department.

 const catalog=[
  [-19.5,351,'EMBER BATHS',0xff7738,0xffcd78,0x7f301e,'EB','THERMAL  /  24 H'],
  [-7.5,351,'AEROPOST',0x65e3fc,0xffde91,0x214055,'AP','NIGHT DISPATCH'],
  [7.5,351,'DAYBREAK LAUNDRY',0x7be7de,0xffe997,0x294e53,'37','WASH  /  FOLD'],
  [19.5,351,'HELIX LABS',0xbabaef,0x6bffdb,0x373260,'HL','SLEEP RESEARCH'],
  [-12,381,'CROWN RELAY',0xff823f,0xffdb7c,0x824129,'CR','BROADCAST'],
  [12,381,'PEARL CINEMA',0xffca87,0xff5349,0x662335,'PC','LATE SHOW'],
  [-19.5,417,'THE ORIOLE',0xffce74,0x9bcbff,0x152446,'O','HOTEL  /  LOBBY'],
  [-7.5,417,'KITE CLINIC',0xe5ffff,0x83e3ff,0x376878,'+','OUTPATIENTS'],
  [7.5,417,'HOURGLASS BAR',0x81cede,0xffb653,0x1c3b48,'HB','LIVE  /  NIGHTLY'],
  [19.5,417,'DAWN BUREAU',0xffedda,0xff9096,0x68283d,'DB','CIVIC TIME'],
  [-12,447,'SUNLINE HANGAR',0xffd965,0x8dcafd,0x335374,'07','LINE MAINTENANCE'],
  [12,447,'NIMBUS HOUSE',0xffeacc,0x8fbeff,0x34404e,'NH','RESIDENCE  /  2']
 ]
 const die=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,12)),
  ring=own(new T.TorusGeometry(.456,.044,5,24)),taper=own(new T.ConeGeometry(.5,1,16)),ball=own(new T.SphereGeometry(.5,8,5)),
  quad=own(new T.PlaneGeometry())
 const rooms=[],parts=new Map(),tmp=new T.Object3D(),col=new T.Color(),time={value:0}
 let seed=43189,closed=false,group,atlas,lum,accent,finish,trim,decoration,entrance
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
 seed=25373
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
  if(row>=10)throw Error('Sign atlas full')
  const start=row*96,u=position.length/3,hh=Math.min(90,Math.round(1010*h/w)),ww=Math.min(1010,Math.round(hh*w/h))
  if(ctx){
   ctx.fillStyle=hex(bg);ctx.fillRect(0,start,1024,96)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=hex(fg)
   ctx.font='bold '+Math.round(hh*scale)+'px '+font
   ctx.fillText(text,512,start+48+.031*hh,ww*.945)
  }
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   position.push(x+a*w*.5*Math.cos(angle),y+b*h*.5,z-a*w*.5*Math.sin(angle))
   uv.push((512+a*ww*.5)/1024,1-(start+48-b*hh*.5)/1024)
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
   uniforms:{tint:{value:new T.Color(lum)},detail:{value:new T.Color(accent)},kind:{value:[3,0,2,3,0,1,3,0,1,3,0,1][i]}},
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
  const [,,name,,,,code,tag]=catalog[i],grand=[0,5,6,8,11].includes(i),service=[1,2,4,10].includes(i)
  const font=grand?'Georgia,serif':service?'sans-serif':'monospace'
  const sill=i===11?.68:i===5?.91:.434
  const halfwidth=service?3.27:2.92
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
   if(i===4||i===9||i===11)for(let k=0;k<9;k++){
    box(s*3.374,sill+.096+k*.134,.089,3.613,.072,.082,i===11?oak:al,0,.52)
   }
   if(i===1||i===10)for(let k=0;k<13;k++){
    box(s*(1.699+.275*k),1.396,.021,.021,1.828,.025,steel)
   }
   bar(s*1.279,1.289,.25,.031,2.45,.04,lum,1.27)
   box(s*1.311,1.128,.324,.095,.276,.097,dark)
   bar(s*1.293,1.191,.378,.049,.068,.012,accent,2)
   if(i===5||i===6||i===8||i===11){
    box(s*2.418,2.706,-.733,4.846,.215,1.523,finish)
    for(const y of [2.613,2.805])box(s*2.418,y,-1.494,4.861,.024,.06,trim)
    for(let n=0;n<22;n++)disc(s*(n+.5)*.217,2.708,-1.515,.057,.031,lum,1.88)
    for(let n=0;n<10;n++)bar(s*2.42,2.59,-.153-.125*n,4.57,.013,.024,accent,.85)
   }
   // The stained disks above the bath entrance echo its rising sun.
   const a=s*4.252
   if(i===0||i===2||i===9||i===11){
    disc(a,3.257,-.16,.841,.048,trim)
    disc(a,3.257,-.195,.769,.026,lum,1.27)
    for(let n=-2;n<=2;n++)box(a,3.244+n*.126,-.216,.78-Math.abs(n)*.108,.046,.034,ink)
    box(s*3.387,2.717,-.331,3.851,.115,.813,trim,0,-.172)
    if(!i)for(let j=-3;j<=3;j++){
     box(s*3.396+j*.485,2.419,-.684,.462,.483,.051,finish)
     box(s*3.396+j*.485,2.214,-.714,.457,.023,.026,paper)
    }
   }else if(i===7){
    bar(a,3.245,-.161,.854,.244,.046,lum,1.76)
    bar(a,3.245,-.161,.244,.854,.057,lum,1.76)
   }else if(service||i===3){
    for(let j=-3;j<=3;j++)box(a+s*j*.143,3.244,-.191,.062,.72-Math.abs(j)*.092,.049,j===0?accent:lum,1.32,0,0,-.36*s)
    for(let j=0;j<4;j++)box(s*3.077,2.969,-.155-j*.203,.037,.035,.17,trim)
   }else{
    for(const n of [-1,1])for(let j=-2;j<=2;j++)
     box(a+.15*j,3.249+n*(.231-Math.abs(j)*.023),-.17,.045,.504,.064,j%2?lum:accent,j%2?1.4:1.7,0,0,j*n*.233)
   }
  }
  box(3.435,1.559,-.055,.985,.702,.089,dark)
  for(const n of [-1,1])bar(3.435,1.559+n*.351,-.11,.996,.022,.018,accent)
  letters(code,3.435,1.559,-.109,.934,.625,lum,dark,pi,font,.835)
  box(0,.021,.199,2.51,.006,.162,trim)
  for(const n of [-1,1])bar(n*.929,.025,.209,.368,.004,.016,lum,.831)
  entrance=doors(name)
 }
 // Two etched panes, a single draw. Evaluate the opening from the player's
 // position, including a return from a save anywhere in the threshold.
 function doors(name){
  const mat=own(new T.ShaderMaterial({
   side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{edge:{value:new T.Color(lum)},time},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:[
    'varying vec2 st;uniform vec3 edge;uniform float time;',
    'void main(){vec2 d=abs(st-.5);float seal=smoothstep(.478,.486,max(d.x,.5+(d.y-.5)*2.));',
    'float lines=1.-smoothstep(.002,.004,abs(d.y-.037));',
    'float dotline=(1.-smoothstep(.008,.013,d.y))*(1.-smoothstep(.19,.26,abs(fract(12.*st.x)-.5)));',
    'float strip=max(lines,dotline);float band=pow(.5+.5*sin(7.*st.x-9.*st.y+sin(time*.3)),12.);',
    'vec3 c=mix(vec3(.12,.19,.26),edge,mix(.03+band*.38,1.,strip));',
    'gl_FragColor=vec4(mix(c,vec3(.18,.13,.075),seal),.21+.15*band+.6*strip+.68*seal);}'
   ].join('\n')
  }))
  const mesh=own(new T.InstancedMesh(quad,mat,2))
  mesh.name=name+' / automatic doors'
  mesh.renderOrder=2;group.add(mesh)
  let last=-1
  function slide(amount){
   if(amount===last)return
   for(let j=0;j<2;j++){
    tmp.rotation.set(0,0,0);tmp.position.set((2*j-1)*(.634+1.316*amount),1.272,.422)
    tmp.scale.set(1.265,2.501,1);tmp.updateMatrix();mesh.setMatrixAt(j,tmp.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
   last=amount
  }
  slide(1);mesh.computeBoundingSphere()
  return slide
 }
 function table(x,h,z,w,d,c=oak){
  box(x,h-.041,z,w,.082,d,c)
  box(x,h-.124,z,w-.051,.081,d-.037,ink)
  for(const s of [-1,1])for(const n of [-1,1])
   box(x+s*(w*.5-.096),(h-.15)*.5,z+n*(d*.5-.097),.063,h-.152,.065,steel)
 }
 function counter(i){
  const w=[1.747,2.087,2.186,2.099,2.084,2.019,2.325,2.197,2.293,2.073,2.277,1.867][i]
  const slab=[oak,al,al,paper,ink,oak,0xb68a65,paper,oak,al,steel,0x865237][i]
  box(0,1.002,4.942,w,.076,.548,slab)
  box(0,.94,4.942,w-.05,.06,.487,ink)
  bar(0,.934,4.686,w-.134,.021,.031,lum,1.823)
  if([1,2,4,10].includes(i)){
   box(0,.496,4.943,w-.103,.858,.396,finish)
   for(let j=0;j<4;j++){
    const y=.202+j*.195
    box(0,y,4.738,w-.201,.178,.038,steel)
    box(.12,y+.033,4.697,.658,.032,.044,trim)
    bar(-.729,y,4.713,.144,.031,.023,j%2?lum:accent)
   }
   for(const n of [-1,1])for(const s of [-1,1])disc(s*(w/2-.156),.136,4.927+n*.15,.208,.129,ink)
  }else if([0,3,7,11].includes(i)){
   for(const s of [-1,1]){
    const x=s*(w*.5-.189)
    tube(x,.466,4.949,.14,.89,trim)
    tube(x,.124,4.949,.418,.199,slab)
    tube(x,.867,4.949,.285,.106,trim)
    tube(s*.656,1.117,4.906,.166,.155,finish)
    tube(s*.656,1.189,4.906,.169,.027,steel)
   }
   box(0,.742,4.942,w-.253,.329,.362,finish)
   for(let j=0;j<13;j++)box((j-6)*.081,.748,4.753,.014,.271,.038,trim)
   box(0,.258,4.942,w-.229,.032,.271,ink)
  }else{
   box(0,.472,4.944,w-.225,.901,.386,finish)
   box(0,.096,4.942,w-.112,.164,.509,ink)
   for(const s of [-1,1])for(let j=0;j<5;j++)
    box(s*(.36+j*.131),.521,4.747,.041,.709,.048,trim)
   disc(0,.523,4.727,.466,.087,trim);disc(0,.523,4.672,.421,.042,ink)
   rim(0,.523,4.633,.222,accent,0,1.71)
   for(let j=-2;j<=2;j++)box(j*.041,.528,4.638,.021,.168-Math.abs(j)*.053,.023,trim)
  }
  if([1,3,5,7,9].includes(i)){
   box(.702,1.149,4.937,.091,.217,.081,steel)
   box(.702,1.332,4.958,.488,.302,.087,dark,0,.165)
   bar(.694,1.318,4.906,.238,.026,.019,accent,1.416)
   for(let j=0;j<3;j++)box(-.638+rand()*.074,1.061+.043*j,4.986,.303,.039,.246,j%2?paper:finish,0,0,j*.067)
  }
 }
 function fixtures(i){
  floor(i);counter(i)
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const z=1.54+1.9*j
    if([0,5,6,8,11].includes(i)){
     box(s*2.449,3.704,z,4.89,.228,.138,finish)
     for(let n=0;n<3;n++){
      const x=s*(1.097+n*1.149)
      tube(x,3.557,z,.253,.115,trim)
      tube(x,3.49,z,.203,.038,accent,0,0,1.62)
     }
    }else{
     box(s*2.02,3.633,z,3.97,.198,.107,steel)
     box(s*2.02,3.495,z,1.976,.147,.392,trim)
     bar(s*2.02,3.403,z,1.93,.055,.367,j%2?lum:accent,1.64)
     for(let n=-3;n<=3;n++)box(s*2.02+n*.266,3.369,z,.014,.017,.365,steel)
    }
    box(s*(4.127+j*.189),3.582,4,.078,.337,7.476,trim)
   }
   bar(s*4.333,3.217,4,.088,.052,7.514,lum,1.59)
   for(let j=0;j<7;j++){
    const x=s*(.369+j*.734)
    box(x,1.772,7.783,.722,3.535,.074,j%2?finish:steel)
    if(j===2||j===6)bar(x,1.711,7.726,.043,3.21,.045,lum,1.51)
   }
  }
 }
 function mark(text,y=2.984,w=4.729,c=lum){
  box(0,y,7.45,w+.112,.566,.171,dark)
  letters(text,0,y,7.354,w,.489,c,dark)
  bar(0,y-.305,7.416,w+.096,.018,.097,c,1.423)
 }
 function motor(name,x,y,z,move,make){
  const parent=group
  group=new T.Group();group.name=name;parent.add(group)
  group.position.set(x,y,z);decoration.push({node:group,move})
  make();group=parent
 }
 function pendant(x,y,z,c){
  tube(x,(y+3.79)*.5,z,.021,3.79-y,ink)
  tube(x,y+.191,z,.093,.108,trim)
  pod(x,y,z,.32,.363,.32,c,1.85)
  tube(x,y-.181,z,.095,.027,trim)
 }
 function plant(x,z,h){
  tube(x,h*.158,z,.556,h*.302,finish)
  tube(x,h*.307,z,.591,.071,trim)
  for(let j=-3;j<=3;j++){
   const y=h*(.633-.012*Math.abs(j))
   const a=j*.169
   pod(x+Math.sin(a)*h*.384,y,z+(j%2)*.13,h*.108,h*.634,h*.118,j%2?0x42723a:0x765d20,0,-a)
  }
 }
 function flask(x,h,z,c,r=1){
  tube(x,h+r*.106,z,.118,r*.212,c)
  tube(x,h+r*.097,z,.119,r*.079,paper)
  tube(x,h+r*.236,z,.055,r*.089,c)
  tube(x,h+r*.284,z,.063,.029,trim)
 }
 function gauge(x,y,z,d){
  disc(x,y,z,d,.133,trim);disc(x,y,z-.076,d*.909,.036,dark)
  for(let j=-5;j<=5;j++){
   const a=j*.39
   box(x+Math.sin(a)*d*.345,y+Math.cos(a)*d*.345,z-.099,.018,d*(j%2?.064:.111),.015,j===5?red:accent,1.328,0,0,-a)
  }
  motor('Pressure',x,y,z-.118,(g,t)=>{g.rotation.z=.622+.142*Math.sin(t*.776+x)},()=>{
   bar(0,.122*d,0,.021,.256*d,.018,accent,1.597)
   disc(0,0,-.012,.075,.03,trim)
  })
 }
 function baths(){
  mark('SPRING  /  41 C',3.155,3.197,ivory)
  // The isolated feed Maren mentions. The right valve is sealed.
  tube(1.564,1.629,6.814,.121,3.148,trim)
  tube(1.564,1.171,6.814,.204,.358,steel)
  disc(1.564,1.171,6.626,.165,.351,trim)
  rim(1.564,1.171,6.411,.486,red)
  for(let j=0;j<3;j++)box(1.564,1.171,6.411,.039,.453,.032,coral,0,0,0,j*pi/3)
  letters('DRY',1.566,.743,6.591,.461,.159,ivory,coral)
  // Strata of light form a thermal spring behind the steam.
  disc(0,1.731,7.348,2.137,.124,trim);disc(0,1.731,7.277,1.975,.101,lum,1.36)
  for(let j=0;j<10;j++)box(.13*Math.sin(j),.756+.133*j,7.171,2.281+.354*Math.sin(j*4.12),.088,.088,finish)
  for(const s of [-1,1]){
   const x=s*3.5
   letters(s<0?'BASIN A':'BASIN B',x,2.821,7.11,2.269,.421,ivory)
   box(x,.392,6.545,2.872,.765,1.732,0x493129)
   box(x,.808,6.555,2.93,.081,1.768,oak)
   box(x,.865,6.547,2.689,.046,1.523,0x407579,.816)
   for(let n=0;n<11;n++)bar(x+Math.sin(n*41)*.676,.894,5.987+n*.105,.177+.211*rand(),.003,.016,accent,.68)
   for(const edge of [-1,1])tube(x+edge*1.282,1.621,7.338,.103,3.206,trim)
   for(let j=0;j<6;j++){
    const z=1.067+j*.835
    box(4.876*s,1.459,z,.525,2.852,.796,oak)
    box(4.591*s,1.46,z,.074,2.776,.694,finish)
    box(4.54*s,1.5,z+.221,.062,.311,.046,trim)
    box(4.543*s,2.498,z,.065,.121,.251,accent,.774)
    box(4.007*s,.341,z,.802,.095,.82,oak)
    for(let k=0;k<j%3;k++)box(4.014*s,.445+k*.117,z,.453,.109,.624,k?paper:al)
   }
   for(let j=0;j<3;j++)pendant(s*(2.235+j*.427),2.063+j*.187,6.299,accent)
   plant(s*4.639,5.751,1.892)
  }
  const mat=own(new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time},
   vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:[
    'varying vec2 st;uniform float time;',
    'void main(){float w=st.x*16.+sin(7.*st.y-time*.71)*.72;',
    'float a=.51+.29*sin(w*1.78-3.*st.y+time*.67)+.17*sin(2.48*w+cos(st.y*11.-time));',
    'a*=sin(st.x*3.14159)*pow(1.-st.y,1.72);',
    'gl_FragColor=vec4(.96,.74,.62,a*.52);}'
   ].join('\n')
  }))
  for(const s of [-1,1]){
   const mist=new T.Mesh(quad,mat);mist.name='Thermal mist'
   mist.scale.set(2.841,1.778,1);mist.position.set(s*3.5,1.784,6.118)
   group.add(mist)
  }
 }
 function post(){
  mark('NEXT FLIGHT    /    07',3.148)
  const parcel=(x,y,z,w,c)=>{
   box(x,y+w*.27,z,w,.539*w,w*.642,c)
   box(x,y+w*.271,z,.057,.543*w,w*.651,paper)
   box(x-w*.239,y+w*.268,z-w*.328,.24*w,w*.189,.017,al)
  }
  // A child's chair, carefully set out beside the brown parcel.
  for(const s of [-1,1])for(const n of [-1,1])
   box(1.517+s*.209,.222,5.932+n*.191,.041,.42,.041,oak)
  box(1.517,.451,5.932,.541,.069,.476,coral)
  for(const s of [-1,1])box(1.517+s*.217,.704,6.136,.052,.518,.052,trim)
  box(1.517,.886,6.139,.537,.174,.051,coral)
  parcel(2.264,.024,5.921,.759,oak)
  // A moving pneumatic carrier above a conveyor of undelivered letters.
  for(const y of [2.227,2.605])tube(0,y,6.899,.121,9.811,steel,0,half)
  for(let j=-6;j<=6;j++)box(j*.741,2.424,7.071,.054,.592,.364,trim)
  motor('Air mail',0,2.424,6.853,(o,t)=>{o.position.x=4.16*Math.sin(t*.541)},()=>{
   tube(0,0,0,.377,.832,coral,0,half)
   for(const s of [-1,1])tube(s*.341,0,0,.427,.083,trim,0,half)
   bar(0,0,-.19,.411,.071,.039,lum)
  })
  for(const s of [-1,1]){
   table(s*2.804,.746,6.706,3.732,1.219,ink)
   for(let j=0;j<18;j++)tube(s*(1.099+.201*j),.771,6.692,.194,1.112,steel,half)
   for(let j=0;j<4;j++)parcel(s*(1.509+.827*j),.872,6.698,.532+.191*rand(),j%2?oak:gold)
   for(let j=0;j<5;j++){
    const z=1.092+j*.963
    for(const x of [3.778,5.016])box(s*x,1.418,z,.085,2.791,.076,trim)
    for(let k=0;k<4;k++){
     const y=.221+k*.679
     box(s*4.4,y,z,1.332,.071,.951,steel)
     parcel(s*4.123,y+.04,z,.597+rand()*.237,k%2?oak:gold)
    }
   }
   letters(s<0?'DOMESTIC':'ORBITAL',s*3.168,1.809,6.729,2.12,.362,accent)
  }
 }
 function laundry(){
  mark('SAME DAY   /   NO RECEIPT NEEDED',3.267,5.31)
  const wash=(x,y,z,row,moving)=>{
   box(x,y,z,1.274,1.352,.941,al)
   box(x,y+.483,z-.493,1.213,.294,.043,ink)
   for(let k=0;k<4;k++)disc(x-.433+k*.139,y+.48,z-.531,.074,.034,k===row?accent:steel,k===row?1.43:0)
   bar(x+.289,y+.486,z-.522,.319,.097,.018,lum)
   disc(x,y-.127,z-.499,1.015,.109,steel)
   rim(x,y-.127,z-.587,.952,trim)
   disc(x,y-.127,z-.568,.864,.119,dark)
   const load=()=>{
    for(let j=0;j<8;j++)pod(Math.sin(j*.785)*.255,Math.cos(j*.785)*.255,0,.22,.137,.048,[coral,finish,paper,0x325579][j%4],0,j*.83)
   }
   if(moving)motor('Spin cycle',x,y-.127,z-.632,(g,t)=>{g.rotation.z=t*2.87},load)
   else for(let n=0;n<4;n++)bar(x+.121+n*.043,y-.016-n*.041,z-.635,.016,.199,.006,lum,.459)
  }
  for(let j=-3;j<=3;j++)for(let k=0;k<2;k++)
   wash(j*1.306,.724+1.394*k,7.058,Math.abs(j),Math.abs(j)===2&&k===1)
  for(const s of [-1,1]){
   tube(s*4.621,2.583,3.103,.069,4.781,trim,half)
   for(let j=0;j<12;j++){
    const z=1.071+j*.377,col=[paper,0x3e5367,0x964335,al,0x318587][j%5]
    box(s*4.61,2.468,z,.023,.232,.024,steel)
    box(s*4.61,1.838,z,.659,1.022,.143,col)
    for(const n of [-1,1])box(s*4.61+n*.378,2.149,z,.242,.346,.139,col,0,0,0,n*.412)
    box(s*4.61,2.282,z-.086,.135,.089,.041,paper)
   }
   for(let n=0;n<3;n++){
    const z=1.418+n*1.579
    box(s*4.096,.367,z,1.19,.574,1.247,finish)
    for(let k=0;k<8;k++)box(s*3.49,.382,z-.475+k*.137,.02,.398,.059,lum,.386)
    for(let k=-1;k<=1;k++)tube(s*4.175,.755,z+k*.314,.304,.847,k?paper:steel,0,half)
   }
  }
 }
 function research(){
  mark('HELIX    /    SLEEP UNIT',3.066)
  // A wall-length double helix composed of bases and luminous backbone.
  for(let j=-25;j<=25;j++){
   const a=j*.247,k=j*.166,dy=.704*Math.sin(a),dz=.354*Math.cos(a)
   for(const n of [-1,1])pod(k,1.663+n*dy,6.879+n*dz,.188,.172,.161,n===1?accent:lum,1.178)
   box(k,1.663,6.879,.049,2*Math.hypot(dy,dz),.049,j%3?steel:0x795e8b,0,Math.atan2(dz,dy))
  }
  for(const s of [-1,1]){
   table(s*4.333,.917,3.214,1.46,4.988,al)
   for(let n=0;n<3;n++){
    const z=1.736+n*1.433,x=s*4.56
    tube(x,1.665,z,.747,1.443,finish)
    tube(x,1.708,z,.767,1.127,accent,.0,0,.348)
    tube(x,2.317,z,.808,.176,steel)
    tube(x,3.018,z,.164,1.338,trim)
    for(let k=0;k<4;k++)tube(x,1.354+.238*k,z,.822,.032,ink)
    for(let k=0;k<7;k++)flask(s*3.742,.918,z-.493+k*.151,k%2?finish:steel,.867)
   }
   box(s*4.337,1.573,6.678,1.064,3.079,1.117,steel)
   for(let k=0;k<9;k++)bar(s*4.364,.293+k*.276,6.087,.724,.047,.036,k%2?accent:lum)
  }
 }
 function relay(){
  mark('CROWN   /   MASTER DELAY',3.211,4.917)
  for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    const z=1.142+j*.977
    box(s*4.623,1.645,z,1.072,3.2,.934,finish)
    for(let n=0;n<10;n++){
     box(s*4.044,.257+n*.304,z,.094,.258,.842,ink)
     for(let k=0;k<5;k++)box(s*3.989,.245+n*.304,z+(k-2)*.116,.021,.049,.054,k===n%5?accent:lum,k===n%5?2.11:.319)
    }
   }
   const x=s*1.322
   box(x,1.594,7.17,2.426,2.638,.511,steel)
   disc(x,1.78,6.838,1.844,.177,dark)
   rim(x,1.78,6.771,1.76,accent,0,.79)
   motor(s<0?'Sky reel':'Street reel',x,1.78,6.68,(o,t)=>{o.rotation.z=.456*t+x},()=>{
    for(let j=-1;j<=1;j++)box(0,0,0,.136,1.623,.095,trim,0,0,0,j*pi/3)
    disc(0,0,-.061,.485,.141,trim)
    disc(0,0,-.138,.182,.046,steel)
   })
   letters(s<0?'SKY':'STREET',x,.598,6.877,1.541,.305,ivory)
   for(let j=0;j<6;j++){
    const u=s*(2.764+j*.334)
    tube(u,1.609,7.033,.213,3.142,j%2?gold:steel)
    for(const y of [.562,2.637])tube(u,y,7.033,.251,.154,trim)
   }
   gauge(s*3.68,1.757,6.828,.988)
  }
 }
 function pearl(){
  // Clara's score remains open on the upright beside the screen.
  box(2.306,.593,6.218,1.815,1.134,.466,oak)
  box(2.306,.78,5.946,1.791,.094,.316,ink)
  for(let n=-17;n<=17;n++){
   box(2.306+n*.048,.838,5.932,.046,.024,.225,paper)
   if(![0,3].includes((n+21)%7))box(2.33+n*.048,.855,5.985,.032,.041,.161,ink)
  }
  for(const s of [-1,1]){
   box(2.306+s*.136,1.133,5.966,.267,.386,.034,paper,0,-.133)
   for(let k=0;k<3;k++)for(let j=0;j<5;j++)
    box(2.306+s*.136,1.219-k*.107+j*.01,5.927,.227,.004,.005,ink)
  }
  // Proscenium scallops and a rolling sunrise on the silver screen.
  box(0,1.823,7.512,8.568,3.537,.122,ink)
  box(0,1.804,7.435,7.829,3.188,.033,0x632339,.871)
  motor('Matinee',0,1.51,7.342,(g,t)=>{g.position.y=1.532+.317*Math.sin(t*.364)},()=>{
   disc(0,0,0,1.934,.067,accent,1.21);disc(0,0,-.041,1.696,.044,lum,1.63)
   for(let j=-2;j<=2;j++)box(0,j*.207-.246,-.083,1.979,.047,.032,0x632339,.847)
  })
  for(let j=-12;j<=12;j++){
   const h=.591+rand()*.614
   box(j*.298,.176+h*.5,7.084,.303,h,.066,ink)
   for(let k=0;k<4;k++)if(rand()<.411)bar(j*.298,.328+k*.136,7.041,.072,.057,.021,lum)
  }
  letters('THE FIRST MORNING',0,3.003,7.168,4.829,.476,lum,ink,pi,'Georgia,serif')
  for(const s of [-1,1]){
   for(let j=0;j<9;j++)tube(s*(3.428+j*.187),1.888,6.757+.126*(j%2),.278,3.714,j%2?finish:coral)
   for(let j=0;j<5;j++)pod(s*(.391+j*.822),3.686,6.842,.996,.47,.262,finish)
   for(let j=0;j<5;j++){
    const z=1.149+j*.987
    for(const x of [3.915,4.762]){
     box(s*x,.354,z,.699,.614,.593,finish)
     box(s*x,.812,z-.301,.694,.841,.169,coral,0,-.119)
     for(const n of [-1,1])box(s*x+n*.357,.723,z,.087,.11,.659,trim)
     bar(s*x,1.018,z-.436,.216,.061,.031,lum,.917)
    }
    bar(s*3.433,.107,z,.072,.043,.628,accent,.827)
   }
  }
 }
 function hotel(){
  mark('THE ORIOLE   /   612',3.119,4.81)
  // Inlaid bird spanning the brass elevator grille.
  for(let n=-15;n<=15;n++)box(n*.157,1.568,7.572,.058,2.686,.154,trim)
  pod(0,1.574,6.966,.699,1.057,.461,gold,0,-.183)
  pod(.027,2.111,6.866,.521,.454,.446,ink)
  box(.286,2.063,6.824,.289,.117,.085,trim,0,0,0,.26)
  disc(.104,2.169,6.626,.049,.033,lum,1.57)
  for(const s of [-1,1]){
   for(let j=0;j<10;j++){
    const a=j*.089+.207
    pod(s*(.355+.119*j),1.676+.455*Math.sin(a),6.935-j*.023,.196,.963+j*.085,.167,j%2?trim:lum,j%2?0:1.13,-s*a)
   }
   for(let j=0;j<3;j++)pod(s*(.062+j*.086),1.012,6.79,.082,.757,.061,trim,0,s*.132*j)
   const x=s*3.587
   box(x,1.947,7.352,2.278,2.888,.52,oak)
   for(let j=0;j<4;j++)for(let k=0;k<5;k++){
    const xx=x-.824+j*.541,y=.945+k*.506
    box(xx,y,7.006,.487,.444,.214,ink)
    if(j*5+k===12)continue
    rim(xx,y+.066,6.856,.129,trim)
    box(xx,y-.056,6.856,.075,.163,.045,gold)
    bar(xx,y-.056,6.829,.041,.039,.012,lum,.992)
   }
   plant(x,5.987,1.811)
   const u=s*4.238
   for(let j=0;j<2;j++){
    const z=1.599+j*2.265
    box(u,.228,z,1.306,.162,1.481,finish)
    for(const n of [-1,1]){
     tube(u,1.117,z+n*.68,.068,1.821,trim)
     for(const a of [-1,1])disc(u+a*.49,.124,z+n*.543,.202,.153,ink)
    }
    tube(u,2.009,z,.066,1.437,trim,half)
    for(let k=0;k<3;k++){
     box(u,.494+k*.407,z,1.166-k*.183,.392,1.123-k*.16,k%2?finish:oak)
     for(const n of [-1,1])box(u,.493+k*.407,z+.248*n,1.179-k*.183,.397,.082,trim)
    }
   }
   for(let j=0;j<5;j++)pendant(s*(2.01+j*.318),2.61+Math.sin(j)*.349,4.67-.566*Math.cos(j),lum)
  }
 }
 function clinic(){
  mark('KITE    /    NIGHT WARD',3.119,4.371)
  // Suspended folds and a mobile of paper kites above the day beds.
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=s*(.589+j*1.386),y=1.673+Math.sin(j*2.411+s)*.421,k=j*.878+s
    motor('Kite '+x,x,y,6.96,(g,t)=>{g.rotation.y=.421*Math.sin(t*.877+k);g.rotation.z=.103*Math.sin(t*.571+k)},()=>{
     box(0,0,0,.731,.731,.057,j===1?0xff8161:0x298e9c,0,0,0,pi/4)
     box(0,0,-.034,.033,1.071,.015,paper)
     box(0,0,-.032,1.066,.022,.014,paper)
     for(let n=0;n<6;n++)box(Math.sin(n*.871)*.109,-.564-n*.077,0,.022,.138,.029,accent,1.197,0,0,.952*Math.cos(n*.871))
    })
    tube(x,(y+4.296)*.5,6.96,.013,3.288-y,trim)
   }
   const x=s*4.417
   for(let j=0;j<2;j++){
    const z=1.982+2.355*j
    table(x,.716,z,1.311,2.215,steel)
    box(x,.839,z,1.243,.211,2.13,al)
    pod(x,1.027,z+.773,.942,.177,.441,paper)
    box(x,.957,z-.361,1.256,.081,1.381,finish)
    tube(x+s*.666,1.524,z+.816,.033,2.859,trim)
    box(x+s*.666,2.58,z+.822,.196,.346,.154,lum,.843)
    for(const n of [-1,1]){
     tube(x-n*.623,.945,z-.903,.031,.407,trim)
     tube(x-n*.623,1.132,z,.031,1.86,trim,half)
    }
   }
   box(s*3.32,1.196,6.13,1.837,1.994,.733,al)
   box(s*3.32,1.658,5.735,1.668,.938,.071,ink)
   for(let j=-13;j<=13;j++){
    const v=j%7,h=v===0?.387:Math.abs(v)===1?-.231:.042*Math.sin(j*.451)
    box(s*3.32+j*.057,1.663+h*.5,5.68,.041,Math.abs(h)+.012,.023,accent,1.353)
   }
   for(let j=0;j<4;j++)box(s*3.32,.408+j*.196,5.735,1.527,.117,.102,steel)
  }
 }
 function barroom(){
  mark('LAST ORDERS  /  05 23',3.259,4.38,accent)
  for(const s of [-1,1]){
   const u=s*3.261
   for(let j=0;j<5;j++){
    const y=.669+j*.56
    box(u,y,6.969,3.422,.073,.653,oak)
    bar(u,y-.058,6.743,3.274,.041,.063,accent,1.375)
    for(let k=-6;k<=6;k++)
     flask(u+k*.239,y+.041,6.869,[0xa73325,0x378384,gold,0x5f3161][Math.floor(rand()*4)],.84+rand()*.687)
   }
   item(taper,0,1.832-.599*s,6.87,1.36,1.181,1.36,s<0?0x3c8587:0x30616c,.784,s<0?pi:0)
   tube(0,1.829-s*1.24,6.87,1.763,.116,trim)
   tube(s*.809,1.836,6.839,.103,2.487,trim)
   tube(s*.823,1.835,6.835,.036,2.15,accent,0,0,1.237)
   const x=s*4.313
   for(let j=0;j<3;j++){
    const z=1.431+j*1.725
    tube(x,.551,z,.123,1.053,trim)
    tube(x,.115,z,.624,.177,ink)
    tube(x,1.114,z,1.026,.079,oak)
    flask(x,1.156,z,finish,1.273)
    for(const n of [-1,1]){
     const v=z+n*.677
     tube(x,.341,v,.088,.639,trim);tube(x,.66,v,.388,.118,finish)
     tube(x-.251*s,1.195,z+n*.159,.092,.09,paper)
    }
    pendant(x,2.309,z,accent)
   }
  }
  // Two independent wedges of sand and a stream facing the front glass.
  for(let j=0;j<17;j++){
   const w=.068+j*.055
   box(0,1.848+.047*j,6.8-.026*j,w,.047,.068,gold)
   box(0,.639+.026*j,6.353+.015*j,1.02-w,.031,.071,accent,1.143)
  }
  motor('Falling sand',0,1.44,6.524,(g,t)=>{g.position.y=1.394-.036*(t*6%1)},()=>{
   for(let j=-8;j<=8;j++)pod(Math.sin(j)*.033,j*.045,-.19+j*.016,.023,.031,.023,accent,1.545)
  })
 }
 function bureau(){
  mark('CIVIL TIME   /   DESK 04',3.27,4.516)
  // A bank of synchronized clocks, with one delayed face at each end.
  for(let j=-2;j<=2;j++){
   const x=j*1.863
   disc(x,1.99,7.267,1.646,.202,trim)
   disc(x,1.99,7.138,1.502,.103,dark)
   for(let k=0;k<24;k++){
    const a=k*pi/12
    box(x+Math.sin(a)*.65,1.99+Math.cos(a)*.65,7.075,.029,k%2?.049:.126,.025,k%2?accent:lum,1.423,0,0,-a)
   }
   box(x-.091,1.827,7.041,.067,.37,.047,trim,0,0,0,-.513)
   const a=Math.abs(j)===2?1.257:2.409
   box(x-.254*Math.sin(a),1.99+.254*Math.cos(a),7.047,.049,.524,.047,lum,1.149,0,0,a)
   motor('Second hand '+j,x,1.99,7.008,(o,t)=>{o.rotation.z=Math.floor(t)*pi/30},()=>{
    bar(0,.291,0,.022,.582,.023,accent,1.67)
   })
   letters(['FIELD','NORTH','OFFICIAL','SOUTH','FIELD'][j+2],x,.869,7.166,1.335,.289,lum)
  }
  for(const s of [-1,1]){
   table(s*4.343,.842,3.151,1.443,4.882,oak)
   for(let j=0;j<4;j++){
    const z=1.458+j*1.157,x=s*4.644
    box(x,1.228,z,.113,.814,.919,ink)
    box(x-s*.081,1.253,z,.038,.676,.761,0x357c89,.7)
    for(let n=0;n<5;n++)box(x-s*.11,.989+n*.112,z,.019,.022,.217+rand()*.405,lum,1.328)
    for(let n=0;n<4;n++)box(s*3.967,.868+n*.046,z,.358,.042,.598,n%2?paper:finish,0,0,rand()*.128)
    box(x,2.71,z,.177,.617,.808,finish)
    bar(x-s*.091,2.721,z,.027,.388,.583,accent)
   }
  }
 }
 function hangar(){
  mark('SUNLINE   /    07',3.267,4.339,lum)
  // An open service cradle with a twin-duct courier craft in the lift.
  for(const s of [-1,1]){
   const x=s*2.794
   box(x,1.512,6.818,.269,2.991,.389,steel)
   for(let j=0;j<8;j++)box(x,.411+j*.292,6.582,.291,.137,.065,j%2?ink:lum,j%2?0:.943,0,0,.336)
   tube(s*.839,1.312,6.716,.127,1.993,trim)
   tube(s*.839,.225,6.716,.527,.262,steel)
   const u=s*4.554
   for(let j=0;j<4;j++){
    const z=1.556+j*1.177
    box(u,.708,z,1.111,1.349,1.139,coral)
    for(let k=0;k<5;k++){
     box(u-s*.558,.306+k*.239,z,.091,.196,.948,finish)
     box(u-s*.62,.344+k*.239,z,.046,.036,.743,trim)
    }
    for(let k=0;k<3;k++)rim(s*4.311+k*.178,1.911,z,1.117,k===0?al:steel,half)
    tube(s*4.811,2.668,z,.354,1.079,steel,half)
   }
  }
  motor('Service cradle',0,1.968,6.766,(o,t)=>{o.position.y=1.968+.208*Math.sin(t*.597)},()=>{
   pod(0,0,0,1.686,.899,1.476,finish)
   pod(0,.107,-.279,1.462,.689,1.011,0x131d2d)
   box(0,.096,-.795,.042,.632,.086,trim)
   bar(0,-.181,-.735,.329,.052,.047,accent,1.8)
   for(const s of [-1,1]){
    box(s*1.167,-.01,.084,1.469,.223,.654,gold,0,0,0,s*.165)
    disc(s*1.744,.049,-.096,1.279,.683,trim)
    disc(s*1.744,.049,-.448,1.152,.083,dark)
    for(let j=0;j<6;j++)box(s*1.744,.049,-.527,.097,1.041,.044,steel,0,0,0,j*pi/6)
    rim(s*1.744,.049,-.591,1.218,lum,0,1.349)
    disc(s*1.744,.049,-.582,.291,.139,al)
    bar(s*2.368,.044,-.405,.079,.144,.152,s<0?red:cyan,1.352)
   }
  })
 }
 function apartment(){
  // A rainy view over the neighbourhood, with traffic crossing the viaduct.
  box(0,1.854,7.656,10.114,3.634,.059,0x172335)
  for(let j=-8;j<=8;j++){
   const x=j*.573,h=.929+rand()*2.136
   box(x,h*.5,7.591,.558,h,.047,j%2?0x392c35:0x1f2e47)
   for(let k=0;k<14;k++){
    const y=.206+k*.197
    if(y>h-.113)break
    for(let n=-1;n<=1;n++)if(rand()>.473)bar(x+n*.146,y,7.562,.079,.071,.021,rand()<.327?accent:lum,.577+.916*rand())
   }
  }
  box(0,1.419,7.351,9.994,.081,.145,steel)
  motor('Sky traffic',0,1.514,7.364,(o,t)=>{o.position.x=(t*1.42%10.6)-5.3},()=>{
   box(0,0,0,.609,.143,.081,ink)
   bar(.244,0,-.046,.129,.048,.021,lum)
   bar(-.243,0,-.046,.088,.056,.023,red)
  })
  item(quad,0,1.838,7.106,10.014,3.445,1,al)
  for(let j=-2;j<=2;j++)box(1.974*j,1.831,7.042,.088,3.629,.125,trim)
  for(const s of [-1,1]){
   const x=s*4.282
   plant(x,6.167,2.079)
   for(let j=0;j<5;j++){
    const u=s*(1.117+j*.421),h=3.051+rand()*.457
    pod(u,h,3.03+.481*Math.sin(j),.931,.467,.632,lum,1.071+rand()*.633)
    tube(u,(h+3.799)*.5,3.03+.481*Math.sin(j),.016,3.799-h,steel)
   }
   for(let j=0;j<8;j++)box(s*4.636,2.648,4.047+j*.223,.814,.665,.181,j%3?oak:finish)
  }
  box(4.462,.324,2.892,1.287,.578,3.734,finish)
  for(let j=0;j<4;j++){
   const z=1.508+j*.916
   box(4.366,.614,z,1.18,.247,.87,al)
   box(4.943,.988,z,.245,.946,.888,al,0,0,0,-.14)
   pod(4.591,.923,z,.324,.566,.546,j%2?finish:oak,0,-.276)
  }
  table(-4.371,.878,2.783,1.281,4.038,oak)
  box(-4.311,.986,1.941,.894,.206,1.152,finish)
  tube(-4.351,1.112,1.937,.789,.059,dark)
  tube(-4.351,1.148,1.937,.247,.028,gold)
  box(-4.106,1.211,1.624,.044,.046,.53,trim,0,0,-.415)
  for(let n=0;n<11;n++)
   box(-4.371,1.323,3.094+n*.116,.757,.791,.084,[finish,trim,oak,paper][n%4],0,0,0,.034)
  for(let j=0;j<4;j++)pendant(-4.281,2.166+rand()*.833,1.126+.81*j,accent)
 }
 const build=[baths,post,laundry,research,relay,pearl,hotel,clinic,barroom,bureau,hangar,apartment]
 for(let i=0;i<catalog.length;i++){
  const [x,z,name,a,b,c]=catalog[i]
  lum=a;accent=b;finish=c;trim=[0,4,5,6,8,9].includes(i)?gold:al
  decoration=[]
  const outer=new T.Group(),inner=new T.Group()
  outer.name=name;outer.position.set(x,0,z);root.add(outer)
  inner.name=name+' / fittings';outer.add(inner)
  atlas={ctx:canvas(1024,1024),position:[],uv:[],idx:[]}
  group=outer;shell(i)
  group=inner;fixtures(i);build[i]()
  group=outer;printSigns()
  rooms.push({outer,inner,x,z,lum,accent,decoration,entrance})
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
 // Reuse the two practicals from the adjoining district. In the shared scene
 // its step runs first and relinquishes them when out of reach of Saltworks.
 const shared=neighbour?.root?.children?.filter(o=>o.isPointLight)
 const reuse=shared?.length===2
 const [key,edge]=reuse?shared:[new T.PointLight(ivory,0,5.31,1.73),new T.PointLight(cyan,0,4.41,1.8)]
 if(!reuse)root.add(key,edge)
 function step(dt,t,p={x:0,z:0},state){
  if(closed)return
  time.value=t
  let closest=Infinity,room
  for(const f of rooms){
   const dx=p.x-f.x,dz=p.z-f.z,d=dx*dx+(dz-4.3)**2
   f.outer.visible=d<123*123
   f.inner.visible=d<31*31&&dz<8.12&&Math.abs(dx)<Math.max(5.62,13.9-dz)
   if(!f.outer.visible)continue
   if(f.inner.visible)for(const motor of f.decoration)motor.move(motor.node,t,state)
   f.entrance(1-T.MathUtils.smoothstep(Math.hypot(dx,dz-.422),1.96,4.712))
   if(d<closest){closest=d;room=f}
  }
  const fade=1-T.MathUtils.smoothstep(Math.sqrt(closest),3.19,5.339)
  if(!room||fade<=0){
   if(!reuse)key.intensity=edge.intensity=0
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
