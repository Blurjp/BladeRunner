import * as T from 'three'

// Each shop keeps a two-metre public aisle behind its open doorway. All
// dimensions, including the fire escapes, are local to the south-facing row.
const rows64=[
 [
  ['Rook Motors','repair',0xff773c,'ROOK','ARMATURES   /   COILS','24 HOUR SERVICE'],
  ['Bellweather Diner','diner',0xffb64e,'BELLWEATHER','DINER   •   ALL NIGHT','FRESH COFFEE'],
  ['Vale Clinic','clinic',0x52f5d5,'VALE','WALK IN CLINIC','NIGHT NURSE'],
  ['The Low Tide','bar',0xff5230,'LOW TIDE','BAR   /   LIVE AT TEN','SIDE ENTRANCE'],
  ['Salt Market','market',0x7ff79b,'SALT','FISH    •    FRUIT    •    FLOWERS','OPEN ALL DAY'],
  ['Pearl Laundry','wash',0xb693ff,'PEARL','LAUNDRY   /   STEAM','SELF SERVICE']
 ],[
  ['Gannet Bakery','market',0xffb053,'GANNET','BAKERY   •   OPEN AT FOUR','DAILY BREAD'],
  ['North Post','wash',0x50ecd9,'NORTH POST','PARCEL LOCKERS','COLLECTIONS'],
  ['The Needle','bar',0xff527c,'NEEDLE','RECORDS   /   LATE BAR','DANCE UPSTAIRS'],
  ['Haven Medical','clinic',0x79cafa,'HAVEN','MEDICAL   •   AFTER HOURS','DISPENSARY'],
  ['Juniper Wash','wash',0x49efd9,'JUNIPER','WASH   /   FOLD','TUMBLE DRY'],
  ['Pilot Marine','repair',0xff7437,'PILOT','MARINE   •   DOCK REPAIRS','SALT SERVICE']
 ]
]
const H=Math.PI*.5,PI=Math.PI,tau=2*PI,R=[-1,1],centres=[-27,-17,-5,5,17,27]
const night=0x0e191d,ink=0x14242b,black=0x090f15,teal=0x145357,patina=0x477879,copper=0xb36638,
 iron=0x364554,slate=0x485665,stone=0x798080,cream=0xe3dac1,linen=0xb8ad94,brass=0xb78a53,
 oak=0x975637,tobacco=0x693625,blue=0x26475a,bottle=0x155345,vermilion=0xae351d,mustard=0xe29b35,
 brick=0x794835,warm=0xffc384,soda=0x8ff3e7,rose=0xfa6857,ice=0xa8d9fc

// Baked pools beneath the coves and signs. Use the instanced transforms
// before the row's own rotation, so opposite pavements get identical
// lighting falloff. Salt scale collects along the base of the masonry.
function shade(material,shops,env){
 const color=([,,c])=>{
  const p=new T.Color(c)
  return 'vec3('+[p.r,p.g,p.b].map(f=>f.toFixed(4)).join(',')+')'
 }
 const pal=shops.map(color)
 material.customProgramCacheKey=()=>pal.join()
 material.onBeforeCompile=s=>{
  s.uniforms.moisture64=env
  s.vertexShader='varying vec3 front64;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    front64=(instanceMatrix*vec4(transformed,1.0)).xyz;`)
  s.fragmentShader='varying vec3 front64;\nuniform float moisture64;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q64=front64;
    float u64=q64.x;
    float a64=abs(u64);
    float dx64=a64>12.?a64>22.?a64-27.:a64-17.:a64-5.;
    vec3 light64=u64<-22.?${pal[0]}:u64<-11.?${pal[1]}:u64<0.?${pal[2]}:u64<11.?${pal[3]}:u64<22.?${pal[4]}:${pal[5]};
    vec2 grime64=vec2(q64.x+q64.z*.73,q64.y);
    vec2 cell64=floor(grime64*vec2(33.,5.));
    float dust64=fract(dot(fract(cell64*.0192),fract(cell64.yx*11.981))*47.99);
    float seam64=smoothstep(.03,.8,q64.y);
    float runoff64=.85+.15*dust64;
    diffuseColor.rgb*=mix(.48,1.,seam64)*mix(runoff64,1.,.35*seam64);
    diffuseColor.rgb*=1.-.084*moisture64*step(.77,dust64)*smoothstep(3.,4.92,q64.y);
    `)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float d64=dot(q64.yz-vec2(3.43,.29),q64.yz-vec2(3.43,.29));
    float cove64=1./(1.+d64*2.6+dx64*dx64*.049);
    float spill64=1./(1.+1.93*dot(q64.yz-vec2(1.31,-2.93),q64.yz-vec2(1.31,-2.93)));
    vec3 hot64=mix(vec3(.95,.52,.24),light64,.36);
    totalEmissiveRadiance+=light64*cove64*(vec3(.033)+.69*diffuseColor.rgb);
    totalEmissiveRadiance+=hot64*spill64*(vec3(.037)+diffuseColor.rgb*.70);
    totalEmissiveRadiance+=light64*.013*moisture64*(1.-seam64);
    `)
 }
}
export function makeShops64({seed=0,upper=false,bakery=false}={}){
 const variant=Math.abs(Math.trunc(seed))%2||0,shops=rows64[variant]
 let salt=(seed*189031+3971)>>>0
 const rnd=()=>{salt=(Math.imul(salt,1664525)+1013904223)>>>0;return salt/4294967296}
 const pick=a=>a[Math.floor(rnd()*a.length)]
 const root=new T.Group(),solids=[],lamps=[],anchors=[],assets=new Set(),own=a=>(assets.add(a),a)
 root.name=variant?'Last Lock / south arcade':'Last Lock / north arcade'
 const coin={value:1}
 const wall=own(new T.MeshStandardMaterial({roughness:.61,metalness:.13})),
  metal=own(new T.MeshStandardMaterial({roughness:.36,metalness:.57})),
  light=own(new T.MeshBasicMaterial({toneMapped:false})),live=own(new T.MeshBasicMaterial({toneMapped:false})),
  glass=own(new T.MeshStandardMaterial({roughness:.145,metalness:.38,transparent:true,opacity:.142,depthWrite:false,side:T.DoubleSide}))
 // Fine runnels on the sheltered side of the windows. Wetness and
 // the drips share a single clock for both reflected and direct draws.
 const drops={value:0}
 glass.onBeforeCompile=s=>{
  s.uniforms.rain64=drops;s.uniforms.moisture64=coin
  s.vertexShader='varying vec2 pane64;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   pane64=(instanceMatrix*vec4(transformed,1.)).xy;`)
  s.fragmentShader='varying vec2 pane64; uniform float rain64,moisture64;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 drop64=pane64*vec2(46.,6.);
    float key64=fract(55.6*fract(.41281*floor(drop64.x)));
    drop64.y+=rain64*moisture64*(.11+key64*.31)+key64*9.;
    vec2 p64=fract(drop64)-.5;
    float drip64=1.-smoothstep(.02,.115,length(p64*vec2(.72,1.87)));
    float line64=(.5+p64.y)*(1.-smoothstep(.03,.116,abs(p64.x)));
    float rivulet64=moisture64*(.36*drip64+.11*line64)*step(.32,key64);
    diffuseColor.a+=rivulet64;
    `)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=vec3(.15,.26,.37)*rivulet64;
    `)
 }
 for(const m of [wall,metal])shade(m,shops,coin)
 const cube=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,7)),
  wheel=own(new T.CylinderGeometry(.5,.5,1,20)),orb=own(new T.SphereGeometry(.5,8,6)),
  hoop=own(new T.TorusGeometry(.445,.055,5,22)),plane=own(new T.PlaneGeometry())
 const sets=new Map(),temp=new T.Object3D(),up=new T.Vector3(0,1,0),v=new T.Vector3()
 let center=0
 function piece(g,m,c,x,y,z,w,h,d,angle=0,yaw=0,bank=0){
  const key=g.id+'/'+m.id
  if(!sets.has(key))sets.set(key,{g,m,cells:[]})
  if(angle?.isQuaternion)temp.quaternion.copy(angle)
  else temp.rotation.set(angle,yaw,bank,'YXZ')
  temp.position.set(center+x,y,z);temp.scale.set(w,h,d);temp.updateMatrix()
  const tint=new T.Color(c)
  if(m===light||m===live)tint.multiplyScalar(1.28)
  sets.get(key).cells.push([temp.matrix.clone(),tint])
 }
 const slab=(...a)=>piece(cube,wall,...a),trim=(...a)=>piece(cube,metal,...a),neon=(...a)=>piece(cube,light,...a),
  pulse=(...a)=>piece(cube,live,...a),pane=(c,x,y,z,w,h,yaw=0)=>piece(plane,glass,c,x,y,z,w,h,1,0,yaw)
 const drum=(c,x,y,z,d,h,...e)=>piece(wheel,metal,c,x,y,z,d,h,d,...e)
 const dot=(c,x,y,z,w,h=w,d=w)=>piece(orb,wall,c,x,y,z,w,h,d)
 const ring=(c,x,y,z,d,turn=0,m=metal)=>piece(hoop,m,c,x,y,z,d,d,d,0,turn)
 function beam(c,w,x,y,z,X,Y,Z,g=rod,m=metal){
  v.set(X-x,Y-y,Z-z);const h=v.length()
  temp.quaternion.setFromUnitVectors(up,v.normalize())
  piece(g,m,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,h,w,temp.quaternion)
 }
 const pipe=(c,w,x,y,z,Y)=>piece(rod,metal,c,x,(y+Y)/2,z,w,Y-y,w)
 function solid(x,X,z,Z){solids.push([center+x,center+X,z,Z])}
 const signs=[]
 function sign(x,y,z,w,h,title,small='',yaw=0,color=warm,theme=0){
  signs.push({x:x+center,y,z,w,h,title,small,yaw,color,theme})
 }
 // Printed glass, ticket stubs and worn backlit signage share one
 // texture. The hanging signs are mapped independently on each face.
 function atlas(){
  const canvas=globalThis.document?.createElement?.('canvas')
  const wide=signs.filter(s=>!s.tall),tall=signs.filter(s=>s.tall)
  const W=512,B=128,C=4,rows=Math.ceil(wide.length/C)
  const height=rows*B+(tall.length?512:0)
  if(canvas){canvas.width=C*W;canvas.height=height}
  const ctx=canvas?.getContext('2d'),P=[],I=[],U=[],tints=[]
  let n=0
  function title(s,tx,ty,w,h){
   if(!ctx)return
   const {theme,color,title,small}=s
   const tone='#'+new T.Color(color).getHexString()
   ctx.save();ctx.translate(tx,ty);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip()
   ctx.fillStyle=['#0d1b21','#132c30','#762e1d','#bcaa86','#170e19','#0e2428'][theme]
   ctx.fillRect(0,0,w,h)
   ctx.textAlign='center';ctx.textBaseline='middle'
   const bright=theme!==3?tone:'#252321'
   ctx.fillStyle=bright;ctx.strokeStyle=bright
   if(theme!==3){
    ctx.shadowBlur=8;ctx.shadowColor=tone
    ctx.lineWidth=theme===4?3:2
    if(s.tall||theme===4)ctx.strokeRect(9,9,w-18,h-18)
    else if(theme!==5)for(const dy of [9,h-9])ctx.fillRect(13,dy,w-26,2)
   }
   if(s.tall){
    const count=title.length,advance=Math.min(98,(h-39)/count)
    ctx.font='900 '+Math.min(87,advance*.98)+'px sans-serif'
    for(let i=0;i<count;i++)ctx.fillText(title[i],w/2,h/2+(i-(count-1)/2)*advance,w-24)
   }else{
    const type=['bold 62px monospace','bold 66px sans-serif','italic bold 70px serif','bold 62px serif','italic 66px serif','bold 66px sans-serif'][theme]
    ctx.font=type;ctx.fillText(title,w/2,small?48:68,w-36)
    if(small){
     ctx.shadowBlur=0;ctx.font='bold 23px monospace'
     ctx.fillStyle=theme===3?'#4a382c':'#f7e1bf'
     ctx.fillText(small,w/2,95,w-40)
    }
   }
   ctx.shadowBlur=0
   for(let j=0;j<177;j++){
    ctx.fillStyle=j%3?'#060c1237':'#fff5cc21'
    ctx.fillRect(rnd()*w,rnd()*h,.55+rnd()*3,rnd()*2.1)
   }
   for(let i=0;i<4;i++)ctx.fillRect(rnd()*w,0,1,rnd()*h*.57)
   ctx.restore()
  }
  function map(s,tx,ty,w,h){
   title(s,tx,ty,w,h)
   for(const [p,q] of [[0,0],[1,0],[1,1],[0,1]]){
    const d=(p-.5)*s.w
    P.push(s.x+Math.cos(s.yaw)*d,s.y+(q-.5)*s.h,s.z-Math.sin(s.yaw)*d)
    U.push((tx+2+(w-4)*p)/(W*C),1-(ty+2+(h-4)*(1-q))/height)
    tints.push(1.37,1.37,1.37)
   }
   I.push(n,n+1,n+2,n,n+2,n+3);n+=4
  }
  wide.forEach((s,i)=>map(s,i%C*W,(i/C|0)*B,W,B))
  tall.forEach((s,i)=>map(s,i*B,rows*B,B,W))
  const g=own(new T.BufferGeometry()),m=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
  if(ctx){
   const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;m.map=tex
  }
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3));g.setIndex(I)
  const letters=new T.Mesh(g,m);letters.name='Shopfront lettering / '+signs.length+' panels';root.add(letters)
  root.userData.labels=[...new Set(signs.map(s=>s.title))]
 }
 // Upper residences. Half-open louvers, patched drain stacks, belt
 // courses and overhanging platforms interrupt the regular roof line.
 const fans=[]
 function condenser(x,y,z,i){
  trim(i%2?stone:slate,x,y,z,1.198,.684,.551)
  for(const side of R){
   trim(iron,x+.478*side,y-.378,z,.064,.067,.657)
   beam(iron,.044,x+.478*side,y-.642,z-.27,x+.478*side,y-.378,z+.267)
  }
  const X=x-.186
  drum(black,X,y,z+.285,.593,.041,H)
  ring(iron,X,y,z+.316,.59)
  fans.push([X+center,y,z+.324])
  drum(slate,X,y,z+.35,.137,.068,H)
  for(let j=0;j<10;j++)trim(iron,x+.327,y-.227+j*.05,z+.302,.337,.018,.052,.29)
  trim(cream,x+.32,y+.251,z+.304,.224,.069,.016)
 }
 function upstairs(i,finish,tone){
  slab(finish,0,6.629,-3.084,9.998,4.61,5.832)
  for(const y of [4.56,6.705,8.83]){
   trim(slate,0,y,-.052,9.997,.19,.424)
   trim(iron,0,y-.096,.127,9.997,.048,.089)
   if(y===8.83)trim(brass,0,y+.105,.064,9.972,.034,.091)
  }
  for(let j=0;j<2;j++){
   const y=5.63+2.118*j
   for(let n=0;n<4;n++){
    const x=-3.418+n*2.279
    const w=(i+j)%3===1?1.313:1.684,h=(i+j)%2?1.286:1.498
    trim(ink,x,y,-.103,w+.144,h+.17,.179)
    const open=rnd()<.64
    const c=pick([0xeca472,0xc27847,0x9fbecc,0xb7a581,0x397881,0xffcc89])
    if(open)neon(c,x,y,-.004,w,h,.027)
    else slab(pick([ink,night,blue]),x,y,-.004,w,h,.027)
    const blinds=rnd()<.5
    for(const sign of R){
     trim(iron,x+sign*(w*.5+.013),y,.044,.059,h+.101,.109)
     trim(sign>0?iron:stone,x,y+sign*(h*.5+.026),.079,w+.14,.071,.17)
    }
    trim(ink,x,y,.027,.054,h,.061)
    trim(ink,x,y+.277,.029,w,.064,.067)
    if(blinds){
     const count=2+Math.floor(rnd()*11)
     for(let n=0;n<count;n++)slab(open?linen:slate,x,y+h*.5-.059-n*.092,.072,w-.018,.043,.078,.44)
    }else{
     const w0=.18+.31*rnd()
     for(let j=0;j<5;j++)slab(open?pick([brick,oak,tobacco]):iron,x-w*.5+w0*j*.2+.048,y,.084,w0*.22,h,.059,0,.393)
    }
    if(!open&&rnd()<.57){
     for(const sign of R)trim(iron,x+sign*w*.276,y,.128,.053,h,.15,0,0,sign*.28)
    }
   }
  }
  for(const side of R){
   const x=side*4.68
   pipe(iron,.143,x,3.72,.239,8.939)
   pipe(copper,.062,x-side*.17,4.02,.219,8.812)
   for(let n=0;n<5;n++)pipe(n%2?brass:slate,.176,x,4.23+n*1.043,.239,4.313+n*1.043)
  }
  condenser(-2.86,5.106,.342,i)
  condenser(2.825,i%2?5.142:7.206,.331,1+i)
  for(let j=0;j<2;j++){
   const x=-2.699+j*.11
   pipe(copper,.053,x,5.314,.541,6.568)
   beam(copper,.055,x,6.572,.541,x+2.163,6.572,.541)
  }
  if((i+variant)%2===0){
   const x=1.025
   trim(iron,x,6.84,.54,5.307,.194,1.107)
   for(const sign of R){
    const u=x+sign*2.58
    beam(slate,.067,u,6.837,1.025,u,6.031,.092)
    beam(stone,.046,u,7.84,.036,u,7.84,1.017)
   }
   for(let j=0;j<14;j++)pipe(iron,.036,x-2.582+j*.397,6.945,1.017,7.86)
   for(const h of [7.853,7.224])beam(iron,.048,x-2.58,h,1.015,x+2.58,h,1.015)
   for(let j=0;j<6;j++)slab(j%2?vermilion:blue,x+.21+.194*j,7.41,1.037,.187,.612,.042)
   if(i===0)neon(rose,x,6.705,1.02,.75,.036,.037)
  }
  for(let j=0;j<4;j++){
   const x=1.37*rnd()-1.18
   slab(i%2?slate:brick,x,6.365,-.139,.152,.428,.085)
  }
 }
 function overhang(i,kind,tone,trimColor){
  const long=i%2===0
  if(kind==='diner'||kind==='market'){
   for(let j=0;j<23;j++){
    const x=-4.36+j*.396
    const c=j%2?trimColor:(kind==='diner'?brass:linen)
    slab(c,x,3.15,.822,.395,.078,1.846,.254)
    slab(c,x,2.867,1.717,.395,.189,.057)
    trim(c,x,2.774,1.716,.373,.041,.075)
   }
  }else{
   const d=long?1.76:1.15
   trim(iron,0,3.04,d*.5,9.663,.126,d+.054)
   trim(black,0,3.081,d,9.674,.201,.091)
   for(let j=0;j<8;j++){
    const x=-4.215+j*1.201
    trim(blue,x,2.928,d*.502,.048,.11,d)
    neon(j%3?warm:tone,x+.321,2.957,d*.891,.563,.022,.088)
   }
   neon(tone,0,3.079,d+.053,9.582,.034,.025)
  }
  for(const side of R){
   const x=4.262*side
   beam(brass,.043,x,2.586,.171,x,2.91,1.11)
   pipe(iron,.091,x,2.411,.145,3.141)
  }
 }
 function blade(i,word,tone,style){
  const x=i%2?-3.896:3.921,y=i%3===1?5.11:5.397,h=i%3===1?3.03:3.44
  const z=1.303,w=.824
  trim(black,x,y,z,.173,h,w)
  for(const s of R){
   beam(slate,.064,x,y+s*h*.379,-.009,x,y+s*h*.379,1.027)
   trim(brass,x,y+s*h*.49,z,.184,.063,w+.047)
   neon(tone,x,y,z+s*w*.498,.126,h-.106,.033)
   signs.push({x:x+center+s*.09,y,z,w:w-.044,h:h-.133,title:word,small:'',yaw:s*H,color:tone,theme:style,tall:true})
  }
 }
 function base(i,name,kind,tone,word,sub,service){
  const wallpaper=pick([teal,slate,blue,brick]),finish=pick([brick,stone,iron,slate,0x736556])
  const color=kind==='clinic'?cream:kind==='diner'?vermilion:kind==='repair'?mustard:kind==='bar'?tobacco:teal
  const glass=kind==='repair'||kind==='market'
  const theme={repair:0,clinic:1,diner:2,bar:4,wash:5,market:1}[kind]
  const lightColor=kind==='clinic'||kind==='wash'?ice:kind==='repair'?soda:warm
  slab(ink,0,.004,-3,9.996,.008,6)
  for(let j=0;j<11;j++)slab(i%2?slate:tobacco,0,.012,-.28-j*.532,9.6,.01,.519)
  const lobby=upper&&(word==='NORTH POST'||name==='Salt Market')
  if(lobby){
   for(const s of R){
    slab(wallpaper,s*2.97,1.69,-5.903,4.06,3.38,.194)
    solid(s*2.97-2.03,s*2.97+2.03,-6,-5.801)
    neon(tone,s*.84,.026,-2.99,.034,.012,5.55)
   }
   slab(wallpaper,0,3.071,-5.903,1.89,.551,.194)
   sign(0,2.893,-5.77,1.97,.274,'LIFT    /    01   02   03','',0,tone,0)
  }else{
   slab(wallpaper,0,1.69,-5.903,9.97,3.38,.194)
   solid(-5,5,-6,-5.801)
  }
  slab(ink,0,3.387,-3,9.995,.116,5.99)
  for(const s of R){
   const x=2.915*s
   slab(finish,4.885*s,1.703,-2.998,.222,3.406,5.995)
   solid(4.885*s-.111,4.885*s+.111,-6,.16)
   solid(x-1.889,x+1.889,-.323,.194)
   solid(s*1.04-.105,s*1.04+.105,-.903,.157)
   slab(wallpaper,x,.154,-.04,3.775,.308,.311)
   if(!glass){
    pane(0x98d7e9,x,1.557,-.051,3.73,2.554)
    slab(iron,x,.317,.006,3.775,.109,.213)
    for(const d of R)trim(ink,x+.67*d,1.546,.009,.044,2.404,.101)
    trim(iron,x,2.298,.003,3.776,.067,.118)
    if(kind==='bar'){
     for(let n=0;n<7;n++)trim(tobacco,x,2.624-n*.073,.101,3.68,.046,.064,.286)
    }
   }else{
    for(let j=0;j<5;j++)trim(stone,x,2.85-j*.076,-.007,3.676,.064,.096,.184)
   }
   for(const u of [1.038*s,4.788*s]){
    trim(ink,u,1.441,-.047,.142,2.882,.34)
    trim(brass,u,1.444,.132,.042,2.82,.041)
   }
   trim(iron,1.024*s,1.377,-.518,.093,2.754,.735)
   neon(tone,.961*s,2.338,-.363,.021,.529,.024)
   beam(brass,.027,.952*s,.67,-.245,.952*s,1.157,-.245)
   trim(slate,x,3.144,-2.877,2.401,.135,.316)
   neon(lightColor,x,3.047,-2.877,2.21,.061,.197)
   for(const z of [-5.132,-1.19])neon(tone,x,3.241,z,2.687,.034,.071)
  }
  trim(blue,0,2.782,-.114,2.16,.271,.466)
  sign(0,2.742,.136,1.632,.253,(319+variant+2*i)+(lobby?'   /   LIFT':'   /   OPEN'),'',0,tone,0)
  neon(lightColor,0,3.15,-4.009,1.832,.034,.13)
  slab(finish,0,3.745,-2.997,9.977,1.251,5.988)
  slab(color,0,3.789,.056,9.648,1.112,.162)
  trim(ink,0,3.778,.173,9.198,.991,.115)
  const title=kind==='diner'?'Bellweather':kind==='bar'?name:word==='NORTH POST'?word:name.toUpperCase()
  sign(0,3.789,.236,kind==='bar'?4.978:6.238,.922,title,sub,0,tone,theme)
  if(kind==='diner'||kind==='bar'){
   for(const s of R){
    if(kind==='bar'){
     for(let k=0;k<6;k++)neon(tone,s*(3.126+.192*k),3.724,.246,.082,.211+.415*rnd(),.048)
    }else{
     ring(tone,s*3.819,3.766,.251,.752,0,light)
     for(let k=0;k<3;k++)trim(copper,s*3.833,3.666+.09*k,.263,.468,.048,.062)
    }
   }
  }else if(kind==='clinic'){
   for(const x of [-3.762,3.762]){
    neon(tone,x,3.801,.246,.72,.202,.054)
    neon(tone,x,3.801,.246,.206,.73,.058)
   }
  }else if(kind==='market'){
   for(const s of R){
    for(let k=0;k<3;k++)neon(tone,s*(3.683+.27*k),3.764,.252,.085,.61,.041,0,0,s*-.36)
   }
  }else{
   for(let n=0;n<5;n++){
    const x=-4.28+n*.241
    neon(tone,x,3.769,.251,.104,.398+.257*Math.sin(.71*n),.041)
    trim(brass,x+7.582,3.759,.252,.041,.644,.025)
   }
  }
  if(!lobby)sign(0,1.958,-5.777,2.224,.537,service,'',0,lightColor,3)
  blade(i,kind==='wash'&&word==='NORTH POST'?'POST':kind==='repair'?'PARTS':kind==='market'?variant?'BREAD':'FISH':kind==='diner'?'DINER':kind==='bar'?'BAR':kind==='clinic'?'CARE':'WASH',tone,theme)
  overhang(i,kind,tone,color)
  upstairs(i,finish,tone)
  // A chute and the prepaid meter at the jamb, accessible from outside.
  const u=i%2?4.543:-4.547
  trim(ink,u,1.484,.201,.487,.786,.342)
  trim(stone,u,1.003,.197,.431,.168,.298)
  neon(i%2?warm:tone,u,1.633,.381,.324,.203,.027)
  for(let j=0;j<3;j++)trim(brass,u,1.416-.064*j,.353,.285,.023,.033)
  solid(u-.265,u+.265,.09,.417)
  pipe(iron,.109,u,1.988,.194,3.461)
  anchors.push({name,kind:word==='NORTH POST'?'post':kind,x:center,z:0,color:tone})
  lamps.push([center,3.42,.52,tone,.92])
 }
 // Retail fixtures are objects in the room, not pictures pasted onto
 // windows. The counters stay clear of the open aisle in every business.
 function cabinet(x,y,z,w,h,d,c=teal){
  slab(c,x,y+h*.5,z,w,h,d)
  trim(ink,x,y+.058,z,w+.021,.092,d+.028)
  trim(stone,x,y+h+.031,z,w+.058,.074,d+.051)
  for(const s of R){
   trim(ink,x+s*w*.238,y+h*.53,z+d*.5+.009,w*.423,h*.722,.022)
   slab(c,x+s*w*.238,y+h*.528,z+d*.5+.025,w*.396,h*.687,.016)
   trim(brass,x+s*w*.238,y+h*.799,z+d*.5+.048,w*.216,.044,.058)
  }
 }
 function bottleRow(x,z,y,count,dx=.214){
  trim(tobacco,x+(count-1)*dx*.5,y,z,dx*(count+.64),.067,.302)
  for(let i=0;i<count;i++){
   const c=pick([bottle,patina,tobacco,copper,slate]),h=.152+rnd()*.142,u=x+i*dx
   pipe(c,.091,u,y+.032,z,y+h)
   pipe(c,.04,u,y+h,z,y+h+.088)
   pipe(rnd()<.5?mustard:linen,.093,u,y+.072,z,y+.138)
  }
 }
 function drinks(bar,tone){
  const c=bar?tobacco:teal
  cabinet(-2.84,.021,-2.638,3.58,.929,.747,c)
  for(let i=0;i<4;i++){
   const x=-4.11+.829*i
   drum(black,x,.084,-1.721,.441,.083)
   pipe(brass,.091,x,.105,-1.721,.691)
   drum(bar?oak:vermilion,x,.739,-1.721,.464,.141)
   ring(slate,x,.342,-1.721,.379,0)
   pipe(ink,.028,x,2.238,-2.643,3.31)
   drum(bar?brass:teal,x,2.236,-2.643,.342,.114)
   neon(warm,x,2.171,-2.643,.237,.041,.227)
  }
  for(let i=0;i<4;i++)bottleRow(-4.23,-5.426,.735+i*.498,14)
  neon(bar?tone:warm,-2.917,2.811,-5.214,3.208,.06,.094)
  if(bar){
   for(let i=0;i<4;i++)bottleRow(1.377,-5.402,.727+i*.516,9)
   cabinet(2.94,.024,-3.981,2.961,.779,.883,teal)
   for(const x of [2.12,3.524]){
    trim(black,x,.931,-3.975,1.14,.113,.797)
    drum(black,x,1.012,-3.975,.666,.044)
    drum(brass,x,1.049,-3.975,.188,.022)
    beam(cream,.027,x+.313,1.088,-4.222,x+.142,1.092,-3.822)
   }
   for(const x of [1.645,3.998]){
    slab(ink,x,.646,-1.079,.729,1.22,.621)
    for(const [y,d] of [[.453,.553],[.957,.312]]){
     drum(black,x,y,-.741,d,.093,H)
     ring(brass,x,y,-.691,d*.87)
     dot(stone,x,y,-.675,d*.276,d*.276,.052)
    }
   }
   // Backlit vinyl halo with a slowly breathing centre.
   ring(tone,2.8,1.713,-.286,1.052,0,light)
   ring(tone,2.8,1.713,-.291,.821,0,light)
   pulse(warm,2.8,1.713,-.308,.286,.286,.037)
   for(const u of [-2.85,-2.586,-2.314]){
    pipe(brass,.055,u,1.034,-2.502,1.403)
    beam(stone,.04,u,1.384,-2.503,u,1.394,-2.31)
   }
  }else{
   for(const x of [1.456,4.124]){
    slab(tobacco,x,.289,-1.498,.647,.486,1.68)
    slab(vermilion,x,.553,-1.498,.696,.154,1.72)
    slab(vermilion,x+(x<3?-.282:.282),.819,-1.498,.182,.942,1.686,0,0,x<3?.097:-.097)
    trim(cream,x,.98,-1.498,.196,.041,1.692)
   }
   pipe(iron,.118,2.81,.023,-1.51,.81)
   slab(linen,2.81,.842,-1.51,1.103,.104,1.417)
   for(const x of [2.551,3.071]){
    drum(cream,x,.897,-1.477,.297,.041)
    drum(warm,x,.957,-1.028,.083,.13)
   }
   cabinet(2.814,.022,-5.13,3.56,.89,.988,slate)
   for(let i=0;i<3;i++){
    const x=1.739+1.033*i
    slab(black,x,1.289,-5.163,.957,.551,.534)
    for(let j=0;j<4;j++)neon(rose,x,1.117+j*.093,-4.894,.68,.021,.014)
   }
   sign(2.78,2.268,-5.758,3.477,.82,'EGGS    /    PIE','SERVED UNTIL SUNRISE',0,warm,1)
   ring(tone,2.813,1.884,-.222,.934,0,light)
   for(let k=0;k<3;k++)neon(tone,2.632+k*.192,1.937,-.214,.034,.368,.031,0,0,(k-1)*.31)
  }
  sign(-2.852,1.98,-.212,1.442,.399,bar?'LIVE':'OPEN','',0,tone,4)
 }
 function clinic(tone){
  cabinet(-2.944,.021,-1.657,3.286,.987,.81,cream)
  slab(ink,-3.423,1.449,-1.736,.745,.505,.146,.177)
  trim(iron,-3.423,1.203,-1.752,.084,.312,.083)
  for(let j=0;j<3;j++)slab(j%2?cream:teal,-2.48,1.098+j*.024,-1.573,.716,.021,.433,0,.086*j)
  for(const x of [-3.911,-2.232]){
   slab(cream,x,1.294,-5.275,1.45,2.537,.701)
   for(let i=0;i<8;i++){
    const y=.247+i*.291
    slab(iron,x,y,-4.894,1.336,.254,.063)
    slab(linen,x,y,-4.847,1.282,.218,.041)
    trim(blue,x,y,-4.801,.309,.053,.06)
    pulse(tone,x+.48,y,-4.799,.124,.037,.054)
   }
  }
  for(let i=0;i<15;i++)slab(i%2?patina:teal,1.406+i*.207,1.424,-3.83,.226,2.729,.085,0,i%2?.217:-.21)
  trim(slate,2.853,2.801,-3.826,3.327,.099,.109)
  for(let j=0;j<4;j++){
   const x=1.674+j*.816
   trim(stone,x,.289,-1.859,.143,.465,.423)
   slab(teal,x,.523,-1.859,.705,.107,.602)
   slab(teal,x,.837,-2.14,.709,.677,.124,-.18)
  }
  for(const x of [-2.793,2.763]){
   neon(tone,x,1.682,-.214,.862,.224,.041)
   neon(tone,x,1.682,-.214,.224,.858,.04)
   for(const s of R)neon(tone,x+.527*s,1.684,-.25,.039,.064,.044)
  }
 }
 function workshop(tone){
  // Two free-standing annular stators with their windings exposed.
  for(const side of R){
   const x=side*2.723
   cabinet(x,.023,-3.914,2.771,.77,.879,ink)
   for(let j=0;j<7;j++){
    const X=x-.934+j*.295
    trim(j%2?iron:mustard,X,1.837,-5.722,.135,1.098,.074)
    if(j%2)trim(cream,X,2.204,-5.674,.311,.074,.082)
   }
   trim(blue,x,.116,-1.416,2.512,.164,1.26)
   for(const s of R){
    trim(slate,x+.748*s,.61,-1.272,.116,.917,.142)
    beam(brass,.092,x+s, .196,-1.182,x+.648*s,1.162,-1.437)
   }
   drum(ink,x,1.237,-1.467,1.68,.684,H)
   ring(iron,x,1.237,-1.071,1.734)
   ring(tone,x,1.237,-1.008,1.403,0,light)
   for(let j=0;j<14;j++){
    const a=tau*j/14
    trim(j%2?copper:brass,x+.481*Math.sin(a),1.237+.481*Math.cos(a),-1.015,.132,.309,.36,0,0,-a)
   }
   drum(slate,x,1.237,-.967,.522,.28,H)
   ring(iron,x,1.237,-.816,.46)
   pulse(ice,x,1.237,-.807,.115,.079,.031)
   for(let i=0;i<4;i++)trim(black,x-.79+i*.395,1.121,-3.876,.283,.573,.417)
  }
  for(let j=0;j<8;j++)trim(pick([mustard,slate]),-3.991+j*.199,.28,.014,.121,.284,.045,0,0,-.447)
 }
 function pantry(tone){
  for(const side of R){
   const x=2.825*side
   cabinet(x,.026,-1.066,3.287,.648,1.119,patina)
   for(let n=0;n<3;n++){
    const u=x-1.04+n*1.049
    slab(tobacco,u,.89,-1.043,.987,.26,.917)
    for(let y=0;y<2;y++)trim(oak,u,.867+y*.093,-.56,1.015,.071,.033)
    const c=variant?pick([brass,oak,mustard]):pick([0x8fbb4c,vermilion,mustard,0x9673ae])
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
     const u0=u-.33+j*.213+rnd()*.045
     dot(c,u0,1.049+rnd()*.086,-.686-k*.278,.186,variant?.156:.207,variant?.373:.22)
     if(!variant&&k===0)dot(bottle,u0,1.194,-.686,.055,.059,.033)
    }
    trim(cream,u,.937,-.527,.276,.149,.028)
   }
   for(let i=0;i<4;i++){
    const y=.46+i*.483
    slab(iron,x,y,-5.362,3.233,.073,.617)
    for(let j=0;j<11;j++){
     const X=x-1.389+j*.276
     slab(pick([copper,blue,mustard,bottle]),X,y+.208,-5.355,.225,.357,.323)
     slab(linen,X,y+.267,-5.186,.227,.108,.021)
    }
    neon(tone,x,y-.051,-5.235,3.09,.024,.041)
   }
   sign(x,1.513,-.299,1.48,.28,variant?'BREAD':'MARKET','',0,tone,3)
  }
 }
 function laundry(tone,post){
  for(const side of R){
   const x=2.813*side
   if(post){
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
     const u=x-1.185+i*.794,y=.31+j*.532
     slab(slate,u,y,-.873,.77,.506,.638)
     trim((i*3+j)%5?teal:stone,u,y,-.522,.714,.467,.091)
     trim(ink,u+.209,y,-.463,.146,.183,.041)
     pulse(tone,u+.218,y+.039,-.433,.073,.044,.026)
     trim(linen,u-.171,y+.113,-.466,.201,.082,.034)
    }
   }else{
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
     const u=x-1.047+j*1.041,y=.183+1.124*k
     slab(variant?teal:stone,u,y+.527,-1.398,.976,1.091,.982)
     drum(black,u,y+.446,-.867,.754,.131,H)
     ring(slate,u,y+.446,-.801,.729)
     ring(tone,u,y+.446,-.79,.653,0,light)
     dot(blue,u,y+.446,-.792,.567,.567,.108)
     trim(ink,u,y+.913,-.883,.768,.156,.106)
     pulse(tone,u-.22,y+.913,-.821,.218,.071,.027)
    }
   }
   cabinet(x,.03,-5.18,3.288,.942,.803,blue)
   neon(tone,x,2.284,-5.613,2.624,.092,.169)
   for(let k=0;k<8;k++){
    const X=x-1.316+k*.371
    slab(post?brass:cream,X,1.227,-5.178,.314,.36,.413)
    slab(post?linen:patina,X,1.282,-4.954,.131,.122,.037)
   }
  }
 }
 // Service runs are shared across the paired businesses. The midspan
 // cable trays and vapor lamps leave the two passages open end to end.
 for(const [i,shop] of shops.entries()){
  center=centres[i]
  const [name,kind,tone,word]=shop
  base(i,...shop)
  if(kind==='clinic')clinic(tone)
  if(kind==='diner'||kind==='bar')drinks(kind==='bar',tone)
  if(kind==='repair')workshop(tone)
  if(bakery&&word==='GANNET')solid(-.88,.88,-5.74,-5.26)
  if(kind==='market'&&!(bakery&&word==='GANNET'))pantry(tone)
  if(kind==='wash')laundry(tone,word==='NORTH POST')
  // Service counters and shutters, then a second row of shelves. The
  // centre aisle meets the cross aisle in front of each back wall.
  const bounds=[[.981,4.756,-5.79,-4.69]]
  if(kind==='diner'||kind==='bar'){
   solid(-4.69,-1.009,-3.053,-1.447)
   solid(1.022,4.582,-2.391,-.54)
   if(kind==='bar')solid(1.351,4.482,-4.477,-3.469)
   else solid(1.022,4.648,-4.918,-4.556)
  }
  if(kind==='clinic'){
   solid(-4.629,-1.23,-2.116,-1.202)
   solid(1.209,4.515,-2.32,-1.449)
   solid(1.19,4.599,-3.968,-3.694)
  }
  if(kind==='repair')bounds.push([1.265,4.195,-4.441,-3.361],[1.407,4.04,-2.103,-.672])
  if(kind==='market')bounds.push([1.126,4.52,-1.669,-.416])
  if(kind==='wash')bounds.push([1.158,4.471,-1.988,-.413])
  for(const [x,X,z,Z] of bounds){solid(x,X,z,Z);solid(-X,-x,z,Z)}
 }
 for(const x of [-11,11]){
  center=x
  slab(iron,0,.007,-3,1.996,.014,6)
  for(const side of R){
   slab(iron,side*.983,4.404,-3,.03,8.796,5.984)
   solid(side*.887-.113,side*.887+.113,-6,.027)
   for(let j=0;j<4;j++){
    const z=-.61-1.53*j
    pipe(j%2?iron:copper,j%2?.087:.136,side*.895,.06,z,8.241)
    for(const y of [.591,2.523,4.354,6.319])pipe(black,.161,side*.895,y,z,y+.064)
   }
   for(let k=0;k<3;k++)beam(stone,.071,side*.764,3.84+.161*k,-.012,side*.764,3.84+.161*k,-5.845)
   for(let j=0;j<2;j++){
    trim(black,.894*side,1.524,-2.636-j*2.73,.121,2.69,.974)
    trim(brass,.812*side,1.128,-2.362-j*2.73,.053,.284,.042)
   }
  }
  for(const z of [-1.467,-4.064]){
   trim(iron,0,3.539,z,1.954,.165,.536)
   neon(x>0?soda:warm,0,3.428,z,1.321,.067,.171)
   for(let k=0;k<6;k++)pipe(iron,.04,-.643+k*.262,3.629,z,4.638)
   trim(iron,0,4.639,z,1.939,.061,.062)
  }
  trim(ink,0,2.985,-.085,2.069,.413,.106)
  sign(0,2.99,-.018,1.971,.381,x>0?'BACK STAIRS':'SERVICE LANE','',0,x>0?soda:warm)
  for(let j=0;j<4;j++)beam(j===1?brass:iron,.046,-1,5.624+j*.219,-.24,1,5.423+j*.292,-.273)
  for(let l=0;l<3;l++){
   const height=u=>7.639-.295*l-(.291+l*.147)*(1-u*u)
   for(let k=0;k<8;k++){
    const x0=k*.25-1,x1=x0+.25
    beam(l%2?copper:ink,.031,x0,height(x0),.316+l*.25,x1,height(x1),.316+l*.25)
   }
  }
  for(const z of [-1.353,-4.772])trim(black,0,.013,z,1.819,.023,.409)
 }
 center=0
 for(const {g,m,cells} of sets.values()){
  const mesh=own(new T.InstancedMesh(g,m,cells.length))
  mesh.name=m===light?'Street / practicals':m===live?'Street / relays':m===glass?'Street / glass':'Street / fitments'
  cells.forEach(([mat,color],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,color)})
  mesh.computeBoundingSphere();root.add(mesh)
 }
 sets.clear()
 atlas()
 const blades=own(new T.InstancedMesh(cube,metal,fans.length*4))
 blades.name='Twelve condenser impellers'
 blades.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(blades)
 function update(t=0,sky=0){
  drops.value=t;coin.value=sky===2?.16:sky===1?.54:1
  metal.roughness=.484-.184*coin.value
  light.color.setScalar(sky===2?.79:1)
  live.color.setScalar((sky===2?.7:1)*(.81+.169*Math.sin(t*3.781)))
  let i=0
  for(const [k,[x,y,z]] of fans.entries())for(let j=0;j<4;j++){
   const angle=k*.86+t*(k%3===0?-4.2:5.54)+j*H
   temp.position.set(x+.15*Math.cos(angle),y+.15*Math.sin(angle),z)
   temp.scale.set(.183,.076,.022)
   temp.rotation.set(.045,0,angle+.341,'ZXY');temp.updateMatrix()
   blades.setMatrixAt(i++,temp.matrix)
  }
  blades.instanceMatrix.needsUpdate=true
 }
 update();blades.computeBoundingSphere();blades.boundingSphere.radius+=.32
 return {root,solids,lamps,anchors,update,dispose(){
  root.removeFromParent()
  for(const item of assets)item.dispose()
  assets.clear()
 }}
}
