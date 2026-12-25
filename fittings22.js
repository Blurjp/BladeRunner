// Body and pattern drafting in millimetres. The shoulder and hip anchors
// remain in bind space. Additive shape keys leave the source cloth solver,
// speech targets and original rest positions untouched.
function fit22(r,p,k){
 if(p.caller21!==24+k||k<0||k>=6)throw Error('Fit requested before caller casting')
 if(p.fit22?.id===k)return p
 if(p.fit22)throw Error('Use a fresh caller clone for each wardrobe')
 const skin=p.skin,g=skin.geometry,spec=speakers21[k],source=g.attributes.position
 const [height,girth,tag,X,Z]=[
  [.951,1.023,'Dock quilt',[1.09,1.12,1.17,1.19,1.14,1.09],[1.06,1.13,1.18,1.21,1.12,1.07]],
  [1.055,.949,'Concierge',[.92,.89,.90,.91,.97,1.02],[.92,.93,.95,.96,.98,1.01]],
  [.984,.971,'Rescue webbing',[1.02,1.06,1.07,.96,1.009,1.075],[1.04,1.08,1.03,.98,1.013,1.02]],
  [1.029,1.087,'Tannery apron',[1.01,1.02,1.049,1.076,1.075,1.045],[1.04,1.05,1.046,1.072,1.086,1.052]],
  [.957,.962,'Line inspector',[.971,.923,.959,.935,.96,.973],[.95,.923,.93,.937,.959,.961]],
  [.903,.93,'Observatory mantle',[.976,.952,.96,.937,.945,.916],[.97,.942,.936,.939,.947,.97]]
 ][k]
 const sm=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp
 function profile(h,a,Y=[280,625,896,1080,1295,1430,1524]){
  if(h<Y[0])return a[0]
  for(let i=1;i<Y.length;i++)if(h<Y[i])return lerp(a[i-1],a[i]??1,sm(h,Y[i-1],Y[i]))
  return a[Y.length-1]??1
 }
 const sx=h=>profile(h,X),sz=h=>profile(h,Z)
 const d=new Float32Array(source.count*3)
 for(let j=0;j<source.count;j++){
  const x=source.getX(j),h=source.getY(j)*1000,z=source.getZ(j)
  // Keep soles, fingers and cuffs centred about the actual bind bones.
  const w=(1-sm(Math.abs(x),.18,.33))*sm(h,85,260)
  d[j*3]=x*(sx(h)-1)*w;d[j*3+2]=z*(sz(h)-1)*w
 }
 const delta=new T.BufferAttribute(d,3)
 delta.name='Body fit'
 skin.morphTargetDictionary={...skin.morphTargetDictionary,'Body fit':g.morphAttributes.position.length}
 skin.morphTargetInfluences=[...skin.morphTargetInfluences,1]
 g.morphAttributes.position=[...g.morphAttributes.position,delta]
 g.computeBoundingBox();g.computeBoundingSphere()
 p.height=height;p.o.scale.set(girth,height,girth)
 const dye=[0x182b47,0xd1c8b7,0xe2e4dd,0x182945,0x30393e,0x571726][k]
 const shade=skin.material.onBeforeCompile
 skin.material.onBeforeCompile=shader=>{
  shade(shader);shader.uniforms.cloth21.value.setHex(dye)
 }
 const bones=skin.skeleton.bones,gear=[]
 const chest=bones.find(b=>b.name==='chest')
 for(const c of [...chest.children])if(c.isMesh)chest.remove(c)
 const brass=0xbc8950,light=0xf1c583,black=0x151e26,grey=0x54606a,
  red=0xc33822,yellow=0xf7b633,ivory=0xe3decb,navy=0x152443,rust=0x88401f,
  violet=0xc7aaff,orange=0xef6316,wine=0x641d25,stitch=0xc59069
 // Tables track the measured anterior envelope, including the radio
 // holsters and the baker's belt. Offset is applied in pattern space.
 const Y=[140,395,545,650,740,865,959,1010,1100,1190,1265,1340,1395,1460,1500]
 const eli=[150,200,203,204,204,200,193,190,189,186,183,177,174,158,142]
 const jett=[121,98,133,143,148,165,172,174,174,176,174,174,157,119,108]
 const front=[jett,eli,jett,[122,140,180,196,197,190,203,211,213,216,195,185,175,130,98],eli,jett][k]
 function surface(x,y){
  const u=Math.abs(x/sx(y)),pocket=(k===0||k===2||k===5)&&y<1180
  const f=pocket?sm(y,675,858)*(1-sm(y,1005,1160)):0
  const arch=(k===3&&y<921?13:32)*Math.min(1.7,(u/170)**2)
  return (profile(y,front,Y)-arch+f*sm(u,41,176)*67)*sz(y)
 }
 const batches=[0,1,2].map(()=>({position:[],color:[],skinIndex:[],skinWeight:[],uv:[],index:[]}))
 const shades=new Map()
 function vertex(m,x,y,z,c,group=0,shade=1,u=0,v=0){
  const b=batches[m],id=b.position.length/3
  b.position.push(x*.001,y*.001,z*.001);b.uv.push(u,v)
  if(!shades.has(c))shades.set(c,new T.Color(c))
  const col=shades.get(c);b.color.push(col.r*shade,col.g*shade,col.b*shade)
  let i=group,j=0,t=0
  if(!group){
   // Blend adjoining spine links, easing the apron tails onto each thigh.
   if(y<887&&k===5){
    i=1;j=x>0?19:15;t=(1-sm(y,360,887))*(.31+.56*sm(Math.abs(x),0,112))
   }else if(y<866&&k===3){
    i=1;j=x>0?19:15;t=(1-sm(y,462,866))*(.19+.50*sm(Math.abs(x),0,124))
   }else{
    const heights=[0,883,1048,1230,1390]
    i=y<1048?1:y<1230?2:3;j=i+1;t=sm(y,heights[i],heights[j])
   }
  }
  b.skinIndex.push(i,j,0,0);b.skinWeight.push(1-t,t,0,0);return id
 }
 function sheet(c,cols,rows,point,m=0,bone=0){
  const b=batches[m],stride=cols+1
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,[x,y,z,s=1]=point(u,v)
   const n=vertex(m,x,y,z,c,bone,s,u,v)
   if(i&&j)b.index.push(n-stride-1,n-stride,n,n-stride-1,n,n-1)
  }
 }
 const value=(a,v)=>typeof a==='function'?a(v):a
 function panel(c,x0,x1,y0,y1,d=0,n=10,h=13,m=0){
  sheet(c,n,h,(u,v)=>{
   const x=lerp(value(x0,v),value(x1,v),u)
   const y=lerp(value(y0,u),value(y1,u),v)
   const z=surface(x,y)+(typeof d==='function'?d(u,v,x,y):d)
   return [x,y,z,.74+.26*sm(Math.min(u,1-u,v,1-v),0,.1)]
  },m)
 }
 function tape(c,x0,y0,x1,y1,width,d=8,m=0){
  const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy),w=width/len
  sheet(c,4,Math.ceil(len/19),(u,v)=>{
   const x=x0+dx*v+(u-.5)*dy*w,y=y0+dy*v-(u-.5)*dx*w
   return [x,y,surface(x,y)+d+Math.sin(Math.PI*u)*Math.min(1.4,width*.22),
    .76+.24*Math.sin(Math.PI*u)]
  },m)
 }
 function box(c,x,y,w,h,depth=5,d=10,m=1,rot=0,z=surface(x,y)+d,bone=0){
  const mesh=new RoundedBoxGeometry(w,h,depth,1,Math.min(w,h,depth)*.28)
  mesh.rotateZ(rot);mesh.translate(x,y,z)
  const a=mesh.attributes.position
  for(let n=0;n<a.count;n++)batches[m].index.push(vertex(m,a.getX(n),a.getY(n),a.getZ(n),c,bone))
  mesh.dispose()
 }
 function stud(c,x,y,r=6,d=13,m=1){
  const z=surface(x,y)+d
  sheet(c,10,3,(u,v)=>{
   const a=-Math.PI*2*u,s=r*(v<.4?1:v<.8?.78:.048)
   return [x+s*Math.cos(a),y+s*Math.sin(a),z+v*r*.55,v<.4?.62:1.17]
  },m)
 }
 function buckle(x,y,w,d=13,fill=black){
  box(brass,x,y,w,24,7,d);box(fill,x,y,w-8,14,5,d+4,0);box(light,x,y,4,17,3,d+7)
 }
 function cuff(q,c,h=31,shift=0){
  const isEli=k===1||k===4
  const x=(isEli?463:423)-shift*.7,y=1160+shift*.7,z=(isEli?31:33)-shift*.44
  const r=isEli?82:75
  sheet(c,26,4,(u,v)=>{
   const a=2*Math.PI*u,w=(v-.5)*h,b=Math.sin(a)*(r+Math.sin(Math.PI*v)*2)
   return [q*(x-.65*w+.74*b),y+.75*w+.66*b,z-.35*w+Math.cos(a)*r,
    .61+.44*Math.sin(Math.PI*v)]
  },0,q===1?13:9)
 }
 function bars(x,y,c,n=5){
  for(let i=0;i<n;i++)box(c,x+(i-(n-1)*.5)*8,y,4,13,4,27)
 }
 if(k===0){
  for(const q of [-1,1]){
   cuff(q,yellow,35);cuff(q,ivory,10,30)
   for(let j=0;j<6;j++){
    const y=1093+j*54,w=j===5?151:172
    panel(j%2?0x243b5e:0x1f3458,q<0?-w:12,q<0?-12:w,
     u=>y+q*10*u,u=>y+52+q*10*u,(u,v)=>7+Math.sin(v*Math.PI)*10,11,5)
   }
   tape(black,9*q,1085,9*q,1450,12,17)
   box(black,110*q,1042,86,96,32,18,0)
   box(0x39425a,110*q,1058,87,43,8,38,0)
   box(grey,110*q,1048,20,26,5,46)
   stud(light,110*q,1047,4,50)
  }
  tape(brass,0,1086,0,1455,5,19,1)
  box(brass,0,1384,10,33,5,25)
  box(black,-93,1350,99,48,10,26,0)
  for(let j=0;j<7;j++)box(yellow,-135+j*14,1350+(j%2?7:-7),14,14,3,34,0)
  box(black,99,1323,78,80,16,27);box(yellow,99,1343,58,10,3,38,2)
  for(let i=0;i<5;i++)box(grey,99,1298+6*i,52,2,4,38)
  box(black,123,1396,7,74,7,26)
 }else if(k===1){
  panel(0xbab09b,v=>-121+32*v,v=>99+12*v,896,1467,
   (u,v)=>11+Math.sin(u*Math.PI)*3,18,28)
  for(const q of [-1,1]){
   cuff(q,black,50);cuff(q,light,8,19);cuff(q,brass,7,-10)
   tape(black,99*q,917,89*q,1429,17,15)
   tape(light,99*q,917,89*q,1429,4,18,1)
   tape(black,89*q,1429,55*q,1477,16,15)
   tape(light,89*q,1429,55*q,1477,4,18,1)
   for(let i=0;i<5;i++)stud(brass,60*q,1038+i*78,8,18)
   tape(black,129*q,1467,203*q,1431,33,10)
   tape(brass,134*q,1464,196*q,1434,8,13,1)
   stud(light,153*q,1455,6,16)
  }
  tape(brass,10,901,10,1457,3,16,1)
  box(black,117,1348,92,25,6,22);box(light,117,1348,80,12,5,27)
  for(let j=0;j<3;j++)box(black,109+j*13,1348,5,6,3,31)
  tape(black,-150,996,150,996,47,20)
  buckle(0,996,59,26)
 }else if(k===2){
  for(const q of [-1,1]){
   cuff(q,red,56);cuff(q,ivory,12)
   tape(red,q*76,1010,q*140,1453,52,13)
   tape(ivory,q*76,1010,q*140,1453,8,16)
   tape(red,q*46,1077,q*176,1227,38,18)
   tape(black,q*46,1077,q*176,1227,4,20)
   buckle(q*124,1344,62,24)
   box(red,q*91,984,113,94,28,24,0)
   box(black,q*91,996,117,14,5,45)
   box(ivory,q*91,980,17,44,4,48)
   const leg=q>0?19:15
   box(ivory,q*115,521,127,106,40,0,0,0,116,leg)
   box(grey,q*115,517,96,66,15,0,0,0,140,leg)
   box(red,q*115,532,74,11,7,0,0,0,149,leg)
  }
  tape(black,-163,1058,163,1058,51,30);buckle(0,1058,66,34)
  box(red,0,1310,123,103,16,16,0)
  box(ivory,0,1310,23,75,4,27,0);box(ivory,0,1310,75,23,4,28,0)
 }else if(k===3){
  for(const q of [-1,1]){
   tape(0x5c301e,q*106,1231,q*139,1474,46,13)
   tape(stitch,q*122,1231,q*155,1474,2,16)
   buckle(119*q,1339,57,20,rust)
  }
  const hem=v=>132+116*(1-sm(v,.18,.94))
  for(const q of [-1,1]){
   // Split side flaps hang alongside the thighs without a rigid union.
   sheet(0x612e1b,14,30,(u,v)=>{
    const a=.165+u*2.02,base=251+23*Math.sin(Math.PI*u)+q*14
    const y=lerp(base,1044,v)
    const rx=248-19*v+8*Math.sin(13*u+3*v)
    return [q*rx*Math.sin(a),y,Math.cos(a)*(185+25*v)+9*Math.sin(9*u),.83+.14*Math.sin(7*u)]
   })
  }
  const fold=(u,v)=>11+((1-v)*6+1)*Math.sin(25*u+2*v)+4*Math.cos(13*u)+3*Math.sin((u+v)*26)
  panel(rust,v=>-hem(v),hem,u=>545+13*Math.cos(u*7),1311,fold,32,37)
  for(const q of [-1,1]){
   const edge=v=>q*(hem(v)-9)
   panel(stitch,edge,v=>edge(v)+2,566,1307,(u,v)=>fold(q>0?.98:.02,v)+4,2,29)
   stud(brass,q*112,1293,7,18)
  }
  tape(stitch,-126,1303,126,1303,3,18)
  panel(0x77351e,-85,77,1112,1266,(u,v)=>23+6*Math.sin(Math.PI*u)*v,12,12)
  tape(stitch,-80,1256,72,1256,2,33)
  tape(stitch,-79,1116,70,1116,2,33)
  tape(0x4f281c,-206,1025,206,1025,45,23)
  buckle(116,1025,65,29,rust)
  panel(0x6f3924,-143,143,784,961,(u,v)=>22+7*Math.sin(u*Math.PI)*v,18,10)
  tape(stitch,-142,948,142,948,4,32)
  tape(stitch,-40,786,-40,958,3,32)
  for(let j=0;j<3;j++)box(j===1?ivory:brass,-102+j*17,973,9,50,9,22)
  for(let j=0;j<5;j++)stud(0xcd9762,-83+j*35,1203+Math.sin(j*1.25)*19,4,33)
 }else if(k===4){
  for(const q of [-1,1]){
   cuff(q,black,59);cuff(q,orange,12,-7)
   tape(black,q*97,991,q*137,1453,46,9)
   tape(orange,q*96,998,q*137,1453,22,13)
   buckle(110*q,1115,62,18)
  }
  tape(orange,-170,1041,140,1447,65,22)
  tape(black,-170,1041,140,1447,42,25)
  tape(grey,-170,1041,140,1447,4,28)
  tape(black,-155,1000,155,1000,57,24);buckle(5,1000,66,30)
  for(let i=0;i<4;i++)box(black,91+i*28,949,22,71,18,28)
  box(black,102,1313,108,132,35,31)
  box(grey,102,1321,94,89,8,53)
  box(0x45356e,102,1321,81,73,4,60,2)
  for(let i=0;i<9;i++)box(violet,70+i*8,1321,4,8+Math.abs(Math.sin(i*2))*36,3,64,2)
  for(let i=0;i<3;i++)box(orange,82+20*i,1267,13,9,4,53)
  box(black,131,1416,8,91,8,38)
  tape(orange,160,1030,-91,748,38,19)
  tape(black,160,1030,-91,748,22,23)
  tape(orange,-164,1032,-75,746,33,21)
  tape(black,-164,1032,-75,746,18,25)
  box(0x39304e,151,932,102,135,53,43,0)
  box(0x564872,151,942,92,75,10,75,0)
  box(black,151,936,15,96,8,86)
  buckle(151,927,34,95)
  for(let q of [-1,1]){
   box(0x253136,126*q,661,113,167,18,18,0)
   box(0x3c474c,126*q,705,115,49,14,31,0)
   stud(grey,126*q,690,6,43)
  }
  box(black,-127,1237,67,97,21,21)
  bars(-127,1238,grey)
 }else{
  for(const q of [-1,1]){
   cuff(q,0x431321,64)
   for(let j=-1;j<=1;j++)cuff(q,brass,5,j*18)
   tape(wine,108*q,1115,142*q,1454,71,13)
   tape(brass,141*q,1119,172*q,1457,4,17,1)
  }
  const edge=v=>215-63*sm(v,.35,1)
  // Elliptical sweeps add the back, train, pleated sides and underskirt.
  // The front seam overlaps each side by a handspan at the hem.
  sheet(0x501721,56,37,(u,v)=>{
   const a=2*Math.PI*u,c=Math.cos(a),s=Math.sin(a),front=sm(c,.1,.85)
   const h=96+148*front+18*Math.cos(6*a),y=lerp(h,1103,v)
   const fold=(11*Math.sin(14*a+1.8*v)+5*Math.cos(22*a))*(1-v)
   const flare=1-sm(v,0,.73)
   const rx=254+56*flare+fold-61*sm(v,.82,1)
   const rz=197+6*flare+fold-27*sm(v,.82,1)
   // Recess the central underfold to keep the raised braiding visible.
   return [rx*s,y,rz*c-front*sm(c,.5,1)*47,.75+.18*Math.cos(14*a+1.8*v)]
  })
  for(const q of [-1,1]){
   const a=v=>q*(5+20*(1-v)),b=v=>q*edge(v)
   const wave=(u,v)=>20+8*(1-v)*Math.sin(20*u+v)
   panel(q===1?wine:0x712b33,q===1?a:b,q===1?b:a,
    u=>182+39*Math.cos(u*Math.PI*2),1380,wave,21,49)
   panel(brass,a,v=>a(v)+3,244,1370,31,2,37,1)
  }
  tape(0x401423,-139,1360,91,1470,47,23)
  tape(brass,-139,1360,91,1470,4,27,1)
  for(let j=0;j<6;j++){
   const h=1087+51*j,x=24+j*16
   tape(0x371820,x-101,h-14,x,h+14,14,30)
   tape(light,x-101,h-14,x,h+14,3,33,1)
   stud(brass,x-101,h-14,7,35);stud(light,x,h+14,7,35)
  }
  tape(0x401423,-185,1020,185,1020,67,32)
  tape(brass,-185,1032,185,1032,3,36,1)
  stud(brass,-80,1020,26,38);stud(black,-80,1020,16,48)
  stud(light,-80,1020,8,56)
 }
 for(const [m,b] of batches.entries()){
  if(!b.index.length)continue
  const geom=r.own(new T.BufferGeometry())
  for(const ch of ['position','color','uv','skinWeight','skinIndex']){
   const Attr=ch==='skinIndex'?T.Uint16BufferAttribute:T.Float32BufferAttribute
   geom.setAttribute(ch,new Attr(b[ch],ch==='uv'?2:ch.startsWith('skin')?4:3))
  }
  geom.setIndex(b.index);geom.computeVertexNormals();geom.computeBoundingSphere()
  const mat=r.own(new T.MeshStandardMaterial({vertexColors:true,roughness:[.74,.34,.47][m],
   metalness:[.026,.61,.18][m],side:T.DoubleSide}))
  const piece=new T.SkinnedMesh(geom,mat)
  piece.name=tag+' / '+['Weave','Hardware','Signal'][m]
  piece.frustumCulled=false;piece.castShadow=skin.castShadow;piece.receiveShadow=skin.receiveShadow
  piece.bind(skin.skeleton,skin.bindMatrix)
  skin.parent.add(piece);gear.push(piece)
 }
 p.fit22={id:k,tag,height,girth,gear,delta,dye}
 return p
}
