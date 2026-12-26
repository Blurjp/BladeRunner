import * as T from 'three'

// City fleet, in metres. +X points out of the windscreen. A vehicle
// owns its steering, lights and travel but shares the baked body mesh
// and tyre geometry with other traffic of the same class.
const {PI,sin,cos,atan,tan,hypot,abs,min,max}=Math,tau=2*PI
const clamp=(x,a,b)=>min(b,max(a,Number.isFinite(x)?x:0))
const V=T.Vector3
const fleet=[
 {name:'Kestrel / canal medic',front:1.91,rear:-1.88,r:.442,track:1.95,
  enamel:0xe6dfc7,band:0x167981,edge:0x283943,signal:0x65e7fa},
 {name:'Bollard / cold freight',front:1.98,rear:-1.955,r:.463,track:1.958,
  enamel:0xc4542c,band:0x465c61,edge:0x482f29,signal:0xff9431},
 {name:'Sparrow / share cab',front:1.81,rear:-1.79,r:.411,track:1.93,
  enamel:0xe4a53e,band:0x743243,edge:0x443545,signal:0xffc857}
]
const rubber=0x172026,black=0x0b171f,seal=0x10181c,lead=0x293a43,steel=0x6e858a,
 nickel=0xabbdb9,silver=0xd0d6c9,oxide=0x733428,dirt=0x725c42,amber=0xffb447,
 warm=0xf5db96,snow=0xe4f8ff,red=0xf4452f,glass=0x153444
const cache=new Map()

// The same dot alphabet used on the Four, baked into one small alpha
// atlas. No canvas, external font or network requests during construction.
const letters={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',
 E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',
 I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',
 Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
 U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f','0':'0e11131519110e','1':'040c040404040e',
 '2':'0e11010204081f','3':'1e01010601011e','4':'02060a121f0202','5':'1f10101e01011e',
 '6':'0e10101e11110e','7':'1f010204040808','8':'0e11110e11110e','9':'0e11110f01010e',
 '/':'01020204080810','-':'0000001f000000',':':'00040400040400'
}

function atlas(){
 const data=new Uint8Array(128*64*4)
 for(const [ch,code] of Object.entries(letters)){
  const x=(ch.charCodeAt(0)%16)*8,y=(ch.charCodeAt(0)>>4)*10
  for(let j=0;j<7;j++)for(let i=0;i<5;i++){
   if(parseInt(code.slice(j*2,j*2+2),16)&(16>>i))data.set([255,255,255,255],4*(x+i+1+128*(y+8-j)))
  }
 }
 const map=new T.DataTexture(data,128,64)
 map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}

function build(variant){
 const spec=fleet[variant],{front,rear,r,track,enamel,band,edge,signal}=spec
 const rescue=variant===0,freight=variant===1,cab=variant===2
 const halves=[-1,1]
 let seed=7749+variant*31
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function falloff(contact){
  const pixels=new Uint8Array(64*64*4)
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const u=abs((x-31.5)/31.5),v=abs((y-31.5)/31.5)
   const alpha=contact?max(0,1-u**6-v**4)**1.7:Math.exp(-5*(u*u+v*v))*max(0,1-u*u-v*v)
   pixels.set([255,255,255,Math.round(alpha*255)],(y*64+x)*4)
  }
  const map=new T.DataTexture(pixels,64,64)
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
  return new T.MeshBasicMaterial({vertexColors:true,map,depthWrite:false,transparent:true,
   toneMapped:false,opacity:contact?.68:.56,blending:contact?T.NormalBlending:T.AdditiveBlending})
 }
 const paint=(roughness,metalness)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
 const light=()=>new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const objects=[],materials=new Set(),swatches=new Map(),temp=new T.Object3D()
 const rgb=c=>{
  if(!swatches.has(c))swatches.set(c,new T.Color(c))
  return swatches.get(c)
 }
 const point=new V(),normal=new V(),nmat=new T.Matrix3()
 const cube=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,8),circle=new T.CylinderGeometry(.5,.5,1,28)
 const up=new V(0,1,0)
 function batch(name,material){
  const pos=[],norm=[],tint=[],indices=[],uv=[]
  function vertex(x,y,z,nx,ny,nz,c,gain){
   const color=rgb(c)
   pos.push(x,y,z);norm.push(nx,ny,nz)
   tint.push(color.r*gain,color.g*gain,color.b*gain)
  }
  function add(geo,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   temp.position.set(x,y,z);temp.scale.set(w,h,d)
   if(rx?.isQuaternion)temp.quaternion.copy(rx)
   else temp.rotation.set(rx,ry,rz,'YXZ')
   temp.updateMatrix();nmat.getNormalMatrix(temp.matrix)
   const base=pos.length/3,{position:P,normal:N}=geo.attributes
   for(let i=0;i<P.count;i++){
    point.fromBufferAttribute(P,i).applyMatrix4(temp.matrix)
    normal.fromBufferAttribute(N,i).applyNormalMatrix(nmat)
    const ao=name==='Shell'||name==='Hardware'?clamp(.71+point.y*.23+.085*normal.y,.66,1.03):1
    vertex(point.x,point.y,point.z,normal.x,normal.y,normal.z,c,ao)
   }
   for(const j of geo.index.array)indices.push(j+base)
  }
  function face(c,points,weights=null){
   const start=pos.length/3,a=new V(...points[0]),b=new V(...points[1]),d=new V(...points[2])
   normal.crossVectors(b.sub(a),d.sub(a)).normalize()
   for(let i=0;i<points.length;i++)vertex(...points[i],normal.x,normal.y,normal.z,c,weights?.[i]??1)
   for(let i=2;i<points.length;i++)indices.push(start,start+i-1,start+i)
  }
  function bar(c,a,b,d){
   const q=new V(...a),v=new V(...b),length=v.distanceTo(q)
   const rot=new T.Quaternion().setFromUnitVectors(up,v.clone().sub(q).normalize())
   q.lerp(v,.5);add(pipe,c,q.x,q.y,q.z,d,length,d,rot)
  }
  function finish(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
   g.setAttribute('color',new T.Float32BufferAttribute(tint,3))
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(indices);g.computeBoundingSphere();g.computeBoundingBox()
   return {name,geometry:g,material}
  }
  materials.add(material);objects.push(finish)
  return {face,bar,uv,box:(...args)=>add(cube,...args),disk:(...args)=>add(circle,...args)}
 }
 const shell=batch('Shell',paint(.41,.27)),hardware=batch('Hardware',paint(.53,.52))
 const canopy=batch('Solar glass',paint(.22,.38)),lamps=batch('Running lamps',light())
 const stops=batch('Brake lamps',light()),bandLight=batch('Beacon',light())
 const ink=light();ink.map=atlas();ink.alphaTest=.31
 const signage=batch('Stencils',ink)
 const {box,face}=shell,{box:metal,bar,disk}=hardware,{box:lit}=lamps
 const lane=(c,points,d)=>{for(let j=1;j<points.length;j++)bar(c,points[j-1],points[j],d)}
 function text(str,c,x,y,z,w,h,angle=0){
  const X=cos(angle),Z=-sin(angle),at=(a,b)=>[x+a*X,y+b,z+a*Z]
  for(let i=0;i<str.length;i++){
   const ch=str[i],n=ch.charCodeAt(0)
   if(!letters[ch])continue
   const x0=(i/str.length-.5)*w,x1=x0+w/str.length
   signage.face(c,[at(x0,-h/2),at(x1,-h/2),at(x1,h/2),at(x0,h/2)])
   const u=((n%16)*8+.5)/128,v=((n>>4)*10+1.5)/64
   signage.uv.push(u,v,u+6/128,v,u+6/128,v+8/64,u,v+8/64)
  }
 }
 // Loft an octagonal section between longitudinal stations. The sloped
 // pillars are part of the silhouette, not an overlaid windshield decal.
 function loft(c,sections,b=shell){
  const end=sections.map(([x,lo,hi,w,k])=>[
   [x,lo+k,-w],[x,hi-k,-w],[x,hi,-w+k],[x,hi,w-k],
   [x,hi-k,w],[x,lo+k,w],[x,lo,w-k],[x,lo,-w+k]])
  b.face(c,[...end[0]].reverse());b.face(c,end.at(-1))
  for(let i=1;i<end.length;i++)for(let j=0;j<8;j++){
   const A=end[i-1],B=end[i],k=(j+1)%8
   const a=j===6?.44:j===5||j===7?.68:j===2?1.1:1
   b.face(c,[A[j],A[k],B[k],B[j]],[a,a,a,a])
  }
 }
 function side(s,z,c,outline,b=shell,gradient=false){
  const pts=outline.map(([x,y])=>[x,y,z*s])
  // Windings follow the viewed side.
  if(s<0)pts.reverse()
  b.face(c,pts,gradient?pts.map(q=>max(.23,.27+1.12*(q[1]-1.37))):null)
 }
 function sideText(s,str,c,x,y,z,w,h){text(str,c,x,y,z*s,w,h,s>0?0:PI)}
 const fasten=(x,y,z,d=.029)=>disk(nickel,x,y,z,d,.014,d,PI/2)
 const guard=(s,col,coords,d)=>lane(col,coords.map(([x,y,z])=>[x,y,z*s]),d)
 const pulse=(x,y,s,z,span)=>{
  lit(signal,x,y,s*z,span,.023,.012)
  lit(signal,x+.045,y,s*z,.022,.123,.012)
 }

 // Drop chassis, battery skids and pressure rails. Arches are built around
 // the tyre envelope, with an inner rubber lip and separate armour layer.
 const width=freight?1.07:rescue?1.06:1.037,base=freight?.94:.89
 const nose=freight?2.84:rescue?2.73:2.69
 const peak=freight?2.47:rescue?1.94:2.15,top=freight?2.47:rescue?2.24:2.32
 const joint=freight?1.23:rescue?.85:.89
 box(black,-.03,.512,0,5.46,.28,1.53)
 loft(lead,[[-2.91,.54,base,.99,.08],[2.73,.52,base,1.018,.084],[2.94,.66,base,.88,.058]])
 for(const x of [front,rear])bar(black,[x,r,-.99],[x,r,.99],.135)
 for(const s of halves){
  for(let j=0;j<2;j++)bar(j?steel:black,[-2.34,.46+j*.075,s*.78],[2.53,.46+j*.075,s*.78],.085)
  for(const x of [front,rear]){
   const arc=r=>Array.from({length:11},(_,i)=>[x+r*cos(PI*i/10),spec.r+r*sin(PI*i/10)])
   const inner=arc(r+.049),outer=arc(r+.142)
   for(let j=0;j<10;j++){
    side(s,1.133,lead,[inner[j],outer[j],outer[j+1],inner[j+1]],hardware)
    const P=outer[j],Q=outer[j+1]
    const surface=[[P[0],P[1],s*.867],[Q[0],Q[1],s*.867],[Q[0],Q[1],s*1.134],[P[0],P[1],s*1.134]]
    if(s<0)surface.reverse()
    hardware.face(j<=1||j>=8?edge:steel,surface)
    if(j%2===0)fasten(x+(r+.09)*cos(PI*(j+.5)/10),r+(r+.09)*sin(PI*(j+.5)/10),s*1.137)
   }
   guard(s,black,inner.map(([a,b])=>[a,b,1.135]),.029)
   guard(s,rescue?nickel:enamel,outer.map(([a,b])=>[a,b,1.128]),.024)
   metal(black,x-r-.103,.341,s*.975,.036,.32,.353,0,0,-.11)
  }
  metal(lead,-.02,.618,s*.99,2.38,.537,.2)
  for(let n=-1;n<=1;n++){
   box(freight?band:edge,n*.762-.01,.663,s*1.067,.725,.354,.113)
   metal(steel,n*.762,.803,s*1.125,.34,.013,.016)
   for(let j=-2;j<3;j++)metal(black,n*.762+j*.071,.618,s*1.129,.042,.092,.01,0,0,-.32)
  }
  metal(steel,.32,.397,s*1.061,1.706,.057,.242)
  for(let n=-4;n<=4;n++)metal(rubber,.321+n*.174,.429,s*1.125,.145,.016,.08)
  for(const x of [-2.79,-1.166,1.135,2.754])lit(amber,x,.756,1.133*s,.081,.038,.019)
 }
 // Cab, angled windscreen and visor. The delivery cab is unusually tall
 // to clear a separate chilled enclosure and the condenser on its roof.
 loft(enamel,[[joint-.18,base,1.46,width,.081],[nose-.01,base,1.46,width,.083],[2.932,base,1.273,.962,.077]])
 loft(enamel,[[joint-.174,1.33,top,width-.011,.054],[peak-.04,1.33,top,width-.011,.06],
 [nose,1.33,1.453,width-.015,.052]])
 for(const s of halves){
  const upZ=width+.012
  const wind=[[joint+.041,1.495],[nose-.128,1.495],[peak-.09,top-.063],[joint+.041,top-.063]]
  side(s,upZ,glass,wind,canopy,true)
  guard(s,seal,[...wind,wind[0]].map(([x,y])=>[x,y,upZ+.004]),.043)
  guard(s,nickel,[[nose-.13,1.495,upZ+.027],[peak-.09,top-.063,upZ+.027]],.017)
  guard(s,steel,[[joint+.235,1.51,upZ+.007],[joint+.235,top-.07,upZ+.007]],.024)
  side(s,upZ+.004,0x375568,[[joint+.266,top-.181],[peak-.041,top-.19],[peak-.093,top-.106],[joint+.266,top-.088]],canopy)
  metal(seal,joint,.967+(top-.967)/2,s*(width+.005),.023,top-.967,.027)
  box(band,1.81,1.265,(width+.003)*s,1.62,.203,.04)
  metal(seal,joint+.215,1.378,s*(width+.024),.282,.061,.047)
  metal(nickel,joint+.19,1.377,s*(width+.051),.184,.026,.018)
  sideText(s,rescue?'12':freight?'18':'06',snow,1.62,1.272,width+.027,.226,.143)
  for(const x of [joint+.071,nose-.208])fasten(x,1.25,s*(width+.033))
  // Ruggedised camera mirrors with turn signal repeaters.
  guard(s,lead,[[nose-.18,1.401,width],[nose-.26,1.574,1.159],[nose-.34,1.648,1.159]],.041)
  metal(seal,nose-.325,1.689,s*1.134,.164,.22,.105)
  metal(steel,nose-.4,1.681,s*1.134,.03,.18,.088,0,.19*s)
  lit(amber,nose-.278,1.685,s*1.187,.074,.027,.009)
 }
 const wind=(v,w,dx=.016)=>[nose+(peak-nose)*v+dx,1.456+(top-1.456)*v,w]
 const windW=width-.081
 canopy.face(0x275773,[wind(0,-windW),wind(1,-windW),wind(1,windW),wind(0,windW)],[.31,1.47,1.1,.24])
 for(const s of halves){
  bar(lead,wind(-.01,s*windW),wind(1.026,s*windW),.091)
  const w=windW*s
  bar(seal,wind(.036,.12*s,.028),wind(.21,.66*s,.028),.023)
  bar(rubber,wind(.255,.14*s,.035),wind(.19,.84*s,.035),.02)
  const glare=[wind(.777,w*.37,.02),wind(.963,w*.16,.02),wind(.963,w*.61,.02),wind(.777,w*.8,.02)]
  canopy.face(0x486f7c,s<0?glare.reverse():glare,[.83,.88,.99,.53])
 }
 metal(seal,peak,top+.006,0,.164,.068,2*width)
 metal(nickel,nose,1.464,0,.135,.038,2*width-.082)
 if(!cab)bar(lead,wind(0,0,.042),wind(1,0,.042),.046)
 // The split lamp housings flank a narrow intake and a tow clevis.
 metal(rubber,2.938,1.096,0,.105,.324,1.93)
 if(rescue){
  metal(band,3.007,1.089,0,.073,.276,.854)
  lit(signal,3.049,1.102,0,.019,.056,.264)
  lit(signal,3.051,1.105,0,.018,.215,.052)
  for(const k of halves)lit(signal,3.049,1.106,k*.32,.019,.022,.194)
 }else if(freight){
  metal(seal,3.013,1.063,0,.106,.613,1.089)
  for(let n=-4;n<=4;n++)metal(n===4?enamel:steel,3.069,1.071+n*.061,0,.04,.03,1.051)
  for(let n=-1;n<=1;n++)metal(lead,3.082,1.073,n*.31,.038,.544,.03)
  text('FC 18',warm,3.104,.87,0,.438,.086,PI/2)
  metal(edge,2.472,2.488,0,.296,.106,2.034)
  for(let i=-3;i<=3;i++)lit(amber,2.626,2.502,i*.264,.022,.038,.12)
 }else{
  for(let n=-4;n<=4;n++)metal(n%2?steel:lead,2.995,1.095+n*.028,0,.026,.018,.824)
  metal(nickel,3.02,1.235,0,.026,.054,1.743)
  box(band,3.017,.936,0,.065,.094,1.754)
 }
 metal(lead,2.935,.729,0,.166,.284,2.115)
 metal(black,3.019,.727,0,.025,.187,1.221)
 text(freight?'FC 1804':cab?'LV 0612':'MR 1202',warm,3.035,.725,0,.541,.106,PI/2)
 for(const s of halves){
  metal(lead,2.989,1.124,s*.717,.061,.262,.51)
  if(cab){
   for(const z of [.563,.806]){
    disk(nickel,3.026,1.107,s*z,.228,.044,.228,0,0,PI/2)
    disk(black,3.053,1.107,s*z,.184,.022,.184,0,0,PI/2)
    lamps.disk(warm,3.065,1.107,s*z,.141,.016,.141,0,0,PI/2)
   }
  }else if(freight){
   for(const y of [1.028,1.159])lit(warm,3.047,y,s*.728,.071,.093,.294)
   guard(s,steel,[[2.97,1.263,1.011],[3.1,1.263,.968],[3.103,.736,.925],[2.95,.632,.871]],.06)
  }else{
   for(let j=0;j<3;j++)lit(snow,3.028,1.15,s*(.576+j*.113),.037,.084,.093)
   lit(signal,3.024,1.061,s*.71,.023,.018,.404)
  }
  lit(amber,3.02,1.153,s*.928,.028,.141,.04)
  box(edge,2.941,.786,s*.879,.205,.37,.303)
  lit(0xefd4ac,3.047,.806,s*.878,.014,.051,.176)
  lane(oxide,[[3.01,.746,s*.478],[3.082,.637,s*.478],[3.082,.637,s*.392],[3.01,.746,s*.392]],.032)
  guard(s,steel,[[2.69,.691,1.086],[2.935,.69,1.088],[3.057,.678,.943],[3.057,.899,.724]],.051)
 }
 for(let j=-2;j<=2;j++)metal(steel,2.823,1.405,j*.249,.108,.028,.21,0,0,-.658)

 if(rescue){
  loft(enamel,[[-2.954,base,2.393,.975,.135],[-2.672,base,2.546,1.081,.172],[.55,base,2.546,1.081,.164],
   [.94,base,2.305,1.062,.082]])
  loft(edge,[[-2.594,2.48,2.619,.859,.041],[-.26,2.48,2.619,.859,.049]])
  for(let j=0;j<9;j++)metal(steel,-2.443+j*.144,2.616,0,.059,.043,1.42)
  box(lead,-.716,2.586,0,.567,.219,1.54)
  for(const s of halves){
   box(band,-1.038,1.333,s*1.086,3.378,.561,.034)
   for(let j=0;j<10;j++)box(j%2?band:enamel,-2.573+j*.329,1.132,1.105*s,.314,.109,.012)
   for(let j=0;j<4;j++)metal(oxide,-2.446+j*.164,1.286,s*1.114,.088,.226,.017,0,0,-.46)
   // Protected patient compartment and sliding privacy shutter.
   const p=[[-2.507,1.728],[-.789,1.728],[-.616,1.899],[-.616,2.207],[-.748,2.305],[-2.507,2.305]]
   side(s,1.085,0x1d4148,p,canopy,true)
   guard(s,seal,[...p,p[0]].map(([x,y])=>[x,y,1.094]),.052)
   for(let j=0;j<3;j++)metal(j===2?nickel:steel,-1.644,1.83+.132*j,s*1.112,1.631,.036,.025)
   box(edge,-.027,1.689,s*1.088,1.042,1.192,.044)
   box(enamel,-.023,1.688,s*1.116,.992,1.152,.039)
   box(band,-.023,1.323,s*1.142,.962,.27,.019)
   box(band,-.035,1.881,s*1.148,.145,.476,.021)
   box(band,-.035,1.881,s*1.148,.476,.145,.022)
   pulse(-.08,1.881,s,1.161,.198)
   metal(lead,.361,1.67,s*1.15,.069,.37,.021)
   metal(nickel,.355,1.679,s*1.174,.024,.178,.018)
   sideText(s,'MEDIC',snow,-.068,1.333,1.159,.719,.153)
   sideText(s,'CANAL  12',snow,-1.433,1.466,1.108,1.438,.18)
   for(const x of [-2.68,-.611,.612]){
    metal(steel,x,1.878,s*1.097,.038,.952,.04)
    for(const y of [1.55,2.18])fasten(x,y,s*1.126)
   }
   metal(lead,-.98,2.372,s*1.036,3.504,.104,.102)
   for(const x of [-2.44,-.91,.387]){
    lit(signal,x,2.386,s*1.098,.293,.048,.039)
    bandLight.box(0x85eaff,x+.186,2.383,s*1.092,.081,.053,.052)
   }
   guard(s,steel,[[-2.527,2.551,.75],[-2.384,2.71,.75],[.195,2.71,.75],[.396,2.532,.75]],.05)
   metal(seal,1.257,2.262,s*.69,.627,.115,.486)
   bandLight.box(signal,1.299,2.351,s*.69,.45,.068,.41)
  }
  metal(seal,1.29,2.326,0,.211,.096,.948)
  lit(snow,1.401,2.327,0,.017,.038,.696)
  lane(steel,[[3.059,.866,-.56],[3.058,1.24,-.499],[3.025,1.315,0],[3.058,1.24,.499],[3.059,.866,.56]],.054)
 }else if(freight){
  // An insulated freight box with the power cassette proud of the frame.
  loft(band,[[-2.98,base,2.789,1.123,.096],[.743,base,2.789,1.123,.096]])
  loft(lead,[[.771,base,2.464,.955,.057],[1.134,base,2.464,.955,.057]])
  box(steel,.359,2.779,0,.834,.216,1.783)
  for(let j=0;j<9;j++)metal(lead,.011+j*.087,2.895,0,.049,.027,1.58)
  for(const s of halves){
   metal(silver,-1.127,2.681,s*1.13,3.64,.08,.084)
   metal(lead,-1.127,1.062,s*1.127,3.66,.155,.072)
   for(const x of [-2.868,-.099,.67]){
    metal(nickel,x,1.88,s*1.136,.076,1.604,.064)
    for(const y of [1.25,1.83,2.595])metal(lead,x,y,s*1.172,.109,.116,.01)
   }
   for(let i=0;i<15;i++){
    const x=-2.684+.176*i
    metal(lead,x,1.875,s*1.127,.069,1.428,.026)
    metal(steel,x-.038,1.875,s*1.137,.018,1.428,.04)
   }
   for(let j=0;j<15;j++)metal(j%2?amber:seal,-2.771+j*.219,1.064,s*1.166,.135,.089,.012,0,0,-.477)
   box(0x22343a,-1.478,1.937,s*1.157,2.422,.545,.028)
   box(enamel,-2.53,1.937,s*1.176,.279,.545,.022)
   for(const y of [1.788,1.937,2.086])box(silver,-2.531,y,s*1.189,.182,.049,.007,0,0,.42)
   sideText(s,'COLD  LINE',0xf3daac,-1.355,1.998,1.178,1.873,.256)
   sideText(s,'FREIGHT  18',0xf2955f,-1.349,1.772,1.178,1.043,.099)
   // Fan cowling, external coolant, service conduit and brass couplers.
   metal(lead,.283,1.917,s*1.127,.567,1.298,.057)
   disk(black,.286,2.187,s*1.154,.473,.037,.473,PI/2)
   for(let j=0;j<7;j++){
    const a=tau*j/7
    metal(steel,.286+.125*cos(a),2.187+.125*sin(a),s*1.178,.167,.064,.012,0,0,a+.39)
   }
   disk(nickel,.286,2.187,s*1.182,.147,.025,.147,PI/2)
   for(let j=-2;j<=2;j++)metal(seal,.286+j*.068,2.187,s*1.187,.016,.402,.013)
   for(let j=-1;j<=1;j++){
    const x=.284+j*.143
    metal(j===0?enamel:steel,x,1.592,s*1.161,.11,.333,.062)
    for(const y of [1.491,1.706])metal(nickel,x,y,s*1.19,.122,.039,.01)
    guard(s,j===0?amber:black,[[x,1.398,1.174],[x,1.287,1.17],[x+.053,1.243,1.16],[.683,1.235+j*.041,1.119],[.941,1.57+j*.057,1.07]],.027)
   }
   for(const y of [1.343,1.747,2.23])metal(black,.931,y,s*1.004,.305,.364,.127)
   guard(s,steel,[[.743,1.039,1.074],[.867,1.12,1.149],[.883,2.347,1.149],[.716,2.549,1.104]],.053)
   if(s>0){
    guard(s,lead,[[1.028,1.174,1.002],[1.019,2.349,1.014],[1.026,2.686,1.037],[.884,2.789,1.031]],.117)
    for(let k=0;k<6;k++)metal(nickel,1.024,1.65+k*.105,s*1.082,.134,.024,.027)
   }
   const a=.43
   box(black,1.76,2.491,s*a,.52,.066,.591)
   bandLight.box(amber,1.8,2.55,s*a,.309,.084,.426)
  }
  // Tail lift can fold flat over the rear impact beam.
  metal(lead,-3.036,.699,0,.141,.218,2.196)
  for(let j=-5;j<=5;j++)metal(steel,-3.11,.696,.173*j,.019,.144,.135)
 }else{
  loft(enamel,[[-2.792,base,2.133,.975,.09],[-2.58,base,2.33,1.049,.117],[.158,base,2.345,1.049,.125],[.978,base,2.304,1.043,.118]])
  metal(edge,-.88,2.322,0,3.593,.085,1.86)
  for(const s of halves){
   // The patched doors disagree on colour and opening clearance.
   box(band,-1.024,1.13,s*1.052,3.31,.32,.024)
   box(0x446967,-.107,1.641,s*1.063,1.12,1.311,.023)
   for(const [a,b] of [[-2.588,-1.818],[-1.693,-.824],[-.669,.428],[.534,.879]]){
    const outline=[[a,1.477],[b-.062,1.477],[b,1.552],[b,2.128],[b-.057,2.193],[a+.076,2.193],[a,2.127]]
    side(s,1.083,glass,outline,canopy,true)
    guard(s,seal,[...outline,outline[0]].map(([x,y])=>[x,y,1.091]),.041)
    metal(steel,(a+b)*.5,1.903,s*1.098,b-a,.018,.016)
    side(s,1.099,0x45636b,[[a+.053,1.951],[b-.159,1.951],[b-.029,2.138],[a+.15,2.138]],canopy)
   }
   for(let j=0;j<19;j++)for(let k=0;k<2;k++)box((j+k)%2?black:0xead894,-2.561+j*.172,1.359+k*.074,s*1.075,.148,.068,.018)
   box(lead,-.113,1.175,s*1.079,1.03,.287,.032)
   sideText(s,'SHARE',warm,-.111,1.175,1.103,.83,.208)
   sideText(s,'06',snow,-1.358,1.149,1.081,.411,.247)
   metal(nickel,.299,1.629,s*1.116,.041,.204,.041)
   for(let k=0;k<5;k++)metal(steel,-2.657,1.562+.121*k,s*1.037,.079,.077,.093)
   guard(s,steel,[[-2.51,2.342,.876],[-2.474,2.589,.876],[.634,2.589,.876],[.786,2.299,.876]],.043)
   guard(s,nickel,[[-2.512,2.423,.885],[.694,2.423,.885]],.031)
   for(const x of [-2.21,-1.55,-.811,-.17,.454])bar(lead,[x,2.301,s*.858],[x,2.591,s*.858],.034)
   for(let j=0;j<4;j++)metal(black,-2.396+j*.208,1.089,s*1.074,.054,.128,.014,0,0,-.43)
  }
  for(let j=0;j<6;j++)bar(steel,[-2.493+j*.56,2.403,-.912],[-2.493+j*.56,2.403,.912],.049)
  for(const [x,y,z,w,h,d,c] of [
   [-2.021,2.587,-.394,.819,.319,.71,oxide],[-1.948,2.662,.371,1.003,.477,.687,0x616854],
   [-1.11,2.606,-.376,.793,.361,.641,0x9a774b],[-.783,2.535,.389,1.192,.219,.756,0x386572],
   [.046,2.603,-.377,1.141,.363,.661,0x33515a],[.312,2.649,.386,.708,.448,.645,0x847458]
  ]){
   const a=x-w*.5,b=x+w*.5,t=y+h*.5,l=y-h*.5,R=d*.5
   box(c,x,y,z,w,h,d)
   for(const s of halves){
    metal(edge,x+s*w*.47,y,z,.047,h+.012,d+.035)
    metal(steel,x+s*w*.47,t,z,.081,.026,d+.036)
    metal(lead,x,y,z+s*R,w,.043,.022)
   }
   metal(black,x,t+.017,z,.21,.035,.064)
   for(const i of [a+.167,b-.167])lane(0xc0965d,[[i,l,z-R-.025],[i,t+.017,z-R-.025],[i,t+.017,z+R+.025],[i,l,z+R+.025]],.026)
  }
  loft(lead,[[1.117,2.286,2.527,.573,.047],[1.498,2.286,2.527,.57,.047]])
  lit(amber,1.505,2.419,0,.023,.177,1.041)
  text('TAXI  06',black,1.521,2.414,0,.854,.141,PI/2)
  for(const s of halves)bandLight.box(signal,1.311,2.423,s*.569,.232,.116,.02)
  // Rear access ladder and a full size strapped spare.
  for(const z of [-.819,-.417])lane(steel,[[-2.814,.631,z],[-2.956,.788,z],[-2.949,2.327,z],[-2.472,2.61,z]],.046)
  for(let j=0;j<7;j++)bar(nickel,[-2.953,.937+.211*j,-.842],[-2.953,.937+.211*j,-.393],.036)
  disk(rubber,-2.934,1.523,.367,.801,.248,.801,0,0,PI/2)
  disk(steel,-3.062,1.523,.367,.455,.024,.455,0,0,PI/2)
  disk(lead,-3.086,1.523,.367,.214,.042,.214,0,0,PI/2)
 }

 // Split rear doors, lock bars, catches, running strips and stop arrays.
 const tail=cab?-2.809:freight?-2.993:-2.961,endH=cab?2.104:freight?2.661:2.35
 for(const s of halves){
  metal(black,tail,1.015+(endH-1.015)*.5,s*.451,.026,endH-1.015,.884)
  box(freight?band:enamel,tail-.022,(endH+1.033)/2,s*.454,.024,endH-1.081,.837)
  if(!freight){
   metal(seal,tail-.046,endH-.286,s*.435,.039,.414,.721)
   canopy.box(glass,tail-.073,endH-.284,s*.43,.019,.362,.661)
   if(!cab)box(band,tail-.039,1.365,s*.45,.034,.294,.826)
  }else{
   metal(lead,tail-.049,1.928,s*.45,.036,.057,.868)
   for(const t of [.117,.701]){
    bar(nickel,[tail-.076,1.142,s*t],[tail-.076,endH-.1,s*t],.032)
    for(const y of [1.22,1.54,2.408])metal(lead,tail-.08,y,s*t,.047,.066,.103)
   }
  }
  metal(steel,tail-.076,1.183,s*.191,.034,.061,.158)
  metal(lead,tail+.029,1.254,s*.964,.138,.61,.128)
  lit(red,tail-.048,1.256,s*.963,.019,.532,.069)
  stops.box(0xff3322,tail-.064,1.304,s*.926,.014,.354,.081)
  lit(amber,tail-.048,1.019,s*.963,.026,.06,.072)
  lit(snow,tail-.041,.901,s*.803,.038,.061,.155)
  if(!freight)metal(lead,tail-.034,.767,s*.662,.176,.179,.763)
  if(rescue)bandLight.box(signal,tail-.049,endH-.05,s*.399,.033,.043,.488)
  else lit(amber,tail-.047,endH-.054,s*.758,.026,.03,.151)
  if(cab)continue
  for(let j=0;j<3;j++)metal(steel,tail-.033,1.66+j*.19,s*.889,.09,.071,.157)
 }
 text(freight?'FC 1804':cab?'LV 0612':'MR 1202',warm,tail-(freight?.131:.134),.72,0,.466,.091,-PI/2)
 if(rescue)text('MEDIC',snow,tail-.066,1.359,.467,.677,.136,-PI/2)
 if(!cab)stops.box(red,tail-.011,endH-.006,0,.044,.036,.523)
 // Chipped door sills, a rubbed strip below the handles and worn corners.
 for(const s of halves){
  const n=cab?73:freight?43:17
  for(let i=0;i<n;i++){
   const x=-2.578+3.006*random(),y=(cab?1.018:freight?1.478:1.113)+random()*(freight?.299:.151)
   const z=cab?1.073:freight?1.151:1.113
   metal(i%3===0?nickel:dirt,x,y,s*z,.011+random()**2*.126,.008+random()*.012,.006,0,0,(random()-.5)*.33)
  }
 }
 // One fully decorated turning wheel prototype shared across all hubs.
 const tyre=batch('Road wheel',paint(.65,.17))
 const rubberWidth=.305
 tyre.disk(rubber,0,0,0,2*r-.012,rubberWidth,2*r-.012,PI/2)
 tyre.disk(black,0,0,.136,r*1.71,.064,r*1.71,PI/2)
 tyre.disk(steel,0,0,.158,r*1.316,.032,r*1.316,PI/2)
 tyre.disk(lead,0,0,.177,r*1.207,.021,r*1.207,PI/2)
 tyre.disk(freight?enamel:steel,0,0,.189,r*.533,.025,r*.533,PI/2)
 tyre.disk(edge,0,0,.204,r*.351,.026,r*.351,PI/2)
 for(let j=0;j<28;j++){
  const a=tau*j/28
  tyre.box(rubber,(r-.015)*cos(a),(r-.015)*sin(a),0,.03,r*.16,.315,0,0,a)
  if(j%4===0){
   tyre.box(nickel,r*.429*cos(a),r*.429*sin(a),.188,r*.312,r*.127,.028,0,0,a-.082)
   tyre.box(silver,r*.21*cos(a),r*.21*sin(a),.21,.026,.025,.02,0,0,a)
  }
 }
 tyre.box(signal,0,r*.728,.172,.056,.037,.012)
 const shadow=batch('Tyre contact',falloff(true)),aura=batch('Headlamp haze',falloff(false))
 function veil(batch,c,corners){
  batch.face(c,corners);batch.uv.push(0,0,1,0,1,1,0,1)
 }
 function contact(x,z,h,w){
  veil(shadow,0x010910,[[x-h,.009,z+w],[x+h,.009,z+w],[x+h,.009,z-w],[x-h,.009,z-w]])
 }
 contact(0,0,3.11,1.198)
 for(const s of halves){
  for(const x of [front,rear])contact(x,s*track/2,.55,.214)
  const z=s*.718
  veil(aura,cab?warm:snow,[[3.114,.762,z-.474],[3.114,1.46,z-.474],[3.114,1.46,z+.474],[3.114,.762,z+.474]])
  const a=s*.947
  veil(aura,0xff3829,[[tail-.114,.729,a+.215],[tail-.114,1.701,a+.215],[tail-.114,1.701,a-.215],[tail-.114,.729,a-.215]])
 }
 const batches=objects.map(finish=>finish())
 cube.dispose();pipe.dispose();circle.dispose()
 return {batches,users:0,dispose(){
  for(const b of batches)b.geometry.dispose()
  for(const m of materials){m.map?.dispose();m.dispose()}
 }}
}

export function makeFreight64({variant=0}={}){
 if(!Number.isInteger(variant)||!fleet[variant])throw new RangeError('Unknown street vehicle')
 const spec=fleet[variant]
 if(!cache.has(variant))cache.set(variant,build(variant))
 const shared=cache.get(variant),root=new T.Group()
 root.name=spec.name
 shared.users++
 const moving=[],unique=[]
 let brakeMaterial,beaconMaterial
 for(const {name,geometry,material} of shared.batches){
  if(name==='Road wheel'){
   for(const front of [false,true])for(const side of [-1,1]){
    const pivot=new T.Group(),wheel=new T.Mesh(geometry,material)
    pivot.name=(front?'Front':'Rear')+(side>0?' curb':' lane')+' hub'
    pivot.position.set(front?spec.front:spec.rear,spec.r,side*spec.track/2)
    wheel.name='Road wheel'
    wheel.castShadow=wheel.receiveShadow=true
    pivot.add(wheel);root.add(pivot)
    moving.push({pivot,wheel,front,side})
   }
   continue
  }
  let m=material
  if(name==='Brake lamps'||name==='Beacon'){
   m=material.clone();unique.push(m)
   if(name==='Brake lamps')brakeMaterial=m
   else beaconMaterial=m
  }
  const part=new T.Mesh(geometry,m)
  part.name=name
  part.castShadow=part.receiveShadow=!!m.isMeshStandardMaterial
  root.add(part)
 }
 let released=false,seconds=0
 function update(dt=0,speed=0,steer=0,brake=0,t){
  if(released)return
  const travel=max(0,Number.isFinite(dt)?dt:0)*(Number.isFinite(speed)?speed:0)
  const a=clamp(steer,-.48,.48),curvature=tan(a)/(spec.front-spec.rear)
  seconds=Number.isFinite(t)?t:seconds+(Number.isFinite(dt)?dt:0)
  brakeMaterial.color.setScalar(.13+.87*clamp(Number(brake),0,1))
  beaconMaterial.color.setScalar(.56+.44*sin(1.9*seconds+variant)**2)
  for(const {pivot,wheel,side,front} of moving){
   // A positive Y turn places the centre of the curve at negative Z.
   // The outer wheel travels farther and the front pair toe in separately.
   const outside=1+side*spec.track*.5*curvature
   const angle=front?atan(tan(a)/outside):0
   pivot.rotation.y=angle+(side<0?PI:0)
   wheel.rotation.z=(wheel.rotation.z-side*travel*outside/(spec.r*cos(angle)))%tau
  }
 }
 function dispose(){
  if(released)return
  released=true
  root.removeFromParent();root.clear()
  for(const m of unique)m.dispose()
  if(--shared.users===0){shared.dispose();cache.delete(variant)}
 }
 update()
 return {root,update,dispose}
}
