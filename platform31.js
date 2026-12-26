// South Port raised platforms. All coordinates follow the stationary train.
// The platform datum is 57 m over street level, local -Z is the train's nose.
function platform31(r,i){
 const names=['Sump Junction','Cinder Loop','Meridian Rail'],district=['Pump district','Foundry ward','West exchange']
 const lead=[0x41ede6,0xff7c24,0x85bcff][i],green=[0x176465,0xaa3c1b,0x324c8d][i]
 const brass=[0xa47a51,0xbe6443,0xa7b6c1][i],iron=0x334957,black=0x0d161b,steel=0x91a2a7,white=0xf6efe2
 const gold=0xffc572,ice=0xc3f6ff,sides=[-1,1],pi=Math.PI,H=pi/2
 const own=new Set(),keep=o=>(own.add(o),o),root=new T.Group()
 const host=typeof document!=='undefined',code='0'+(i+1),css='#'+lead.toString(16).padStart(6,'0')
 root.name='Night rail / '+code+' / '+names[i]
 let seed=3917+i
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const surface=(width,height,fn)=>{
  if(!host)return null
  const c=document.createElement('canvas');c.width=width;c.height=height
  fn(c.getContext('2d'),width,height)
  const t=keep(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const atlas=surface(1024,1024,(c,w,h)=>{
  function text(s,x,y,px,max,color='#f8edda',face='sans-serif'){
   c.fillStyle=color;c.font='bold '+px+'px '+face;c.fillText(s,x,y,max)
  }
  const rect=(x,y,w,h,c0)=>{c.fillStyle=c0;c.fillRect(x,y,w,h)}
  const ink='#09131d',warm='#ffc468'
  rect(0,0,w,h,ink)
  rect(0,3,1024,5,css);rect(0,7,175,180,css)
  text(code,23,135,108,133,ink)
  text(names[i],205,110,102,787)
  text('SOUTH PORT    /    NEXT   '+names[(i+1)%3].toUpperCase()+'   →',210,166,30,788,css,'monospace')
  rect(0,196,w,146,warm);text('↓   STREET  LIFT',39,305,100,952,ink)
  text('NIGHT SERVICE   /   '+district[i].toUpperCase(),31,412,48,952,css,'monospace')
  rect(97,463,820,8,css)
  for(let n=0;n<3;n++){
   c.fillStyle=n===i?warm:'#dce2dc';c.beginPath();c.arc(100+n*408,467,n===i?24:14,0,2*pi);c.fill()
   text(names[n],n*362+16,546,37,269,n===i?warm:'#ccdfed')
  }
  rect(0,570,w,103,warm)
  text('WATCH THE GAP   /   KEEP CLEAR',24,645,54,976,ink,'monospace')
  rect(0,684,w,3,css)
  text('SP  '+code+'     '+names[i].toUpperCase(),20,786,96,978,css)
  // A miniature clock face, an arrow for the edge tiles and carriage numbers.
  c.strokeStyle=css;c.lineWidth=7
  c.beginPath();c.arc(108,915,94,0,2*pi);c.stroke()
  for(let j=0;j<60;j++){
   let a=j*pi/30
   rect(106+77*Math.cos(a),912+77*Math.sin(a),j%5?2:5,j%5?2:5,'#d5e6f1')
  }
  c.beginPath();c.moveTo(77,865);c.lineTo(108,915);c.lineTo(174,895);c.stroke()
  for(let n=0;n<4;n++){
   let x=218+202*n
   rect(x,814,192,202,css)
   text('CAR',x+30,874,42,133,ink,'monospace');text('0'+(n+1),x+19,981,104,156,ink)
  }
  for(let y=1;y<h;y+=4)rect(0,y,w,1,'#00000b29')
 })
 const paving=surface(768,1024,(c,w,h)=>{
  c.fillStyle='#111b20';c.fillRect(0,0,w,h)
  for(let u=0;u<6;u++)for(let v=0;v<8;v++){
   const n=52+Math.floor(random()*16),x=u*128,y=v*128
   const g=c.createLinearGradient(x,y,x+126,y+112)
   g.addColorStop(0,'rgb('+[n+11,n+20,n+23]+')')
   g.addColorStop(1,'rgb('+[n,n+7,n+11]+')')
   c.fillStyle=g;c.fillRect(x+1,y+1,126,126)
   c.fillStyle='#cfd6d35e';c.fillRect(x+2,y+2,124,1)
   for(let j=0;j<4;j++){
    const X=x+7+(j%2)*110,Y=y+8+(j>>1)*110
    c.fillStyle='#152125';c.fillRect(X,Y,3,3)
    c.fillStyle='#acb9ba';c.fillRect(X,Y+3,3,1)
   }
  }
  for(let n=0;n<13000;n++){
   c.fillStyle=n%2?'#ccd1e51c':'#04040824'
   c.fillRect(w*random(),h*random(),random()*4,random()*23)
  }
  for(let j=0;j<3;j++){
   let x=[67,408,698][j],length=210
   const glow=c.createLinearGradient(x-length,0,x+length,0)
   glow.addColorStop(0,css+'00');glow.addColorStop(.5,j===1?'#ffdc9648':css+'5c');glow.addColorStop(1,css+'00')
   c.fillStyle=glow;c.fillRect(x-length,0,length*2,h)
  }
 })
 const paint=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.46}))
 const lamp=keep(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 const pane=keep(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.26,depthWrite:false,roughness:.14,metalness:.42,side:T.DoubleSide}))
 const tiles=keep(new T.MeshStandardMaterial({map:paving,emissiveMap:paving,emissive:0x747c86,metalness:.38,roughness:.22}))
 const labels=keep(new T.MeshBasicMaterial({map:atlas,toneMapped:false}))
 const adMap=host&&typeof art22==='function'?keep(new T.TextureLoader().load(art22(8+i))):null
 if(adMap)adMap.colorSpace=T.SRGBColorSpace
 const ads=keep(new T.MeshBasicMaterial({map:adMap}))
 ;[paint,lamp,pane,tiles,labels,ads].forEach((m,j)=>m.name=['Enamel and cast steel','Lamps','Tinted laminated glass','Weathered paving','Station wayfinding','Illuminated posters'][j]+' / '+code)
 const box=keep(new T.BoxGeometry()),plane=keep(new T.PlaneGeometry()),pipe=keep(new T.CylinderGeometry(.5,.5,1,10))
 const vector=new T.Vector3(),matrix=new T.Matrix4(),normal=new T.Matrix3(),tint=new T.Color()
 function section(name,draw){
  const group=new T.Group();group.name=name;root.add(group)
  const fixed=new Map(),moving=new Map()
  const rails=name==='Pier deck'
  let bins=fixed
  function put(g,m,col,x,y,z,w,h,d,ry=0,rx=0,rz=0,rect=null,intensity=1){
   // Split the deck at the lift throat, retaining continuous tile UVs.
   if(rails){
    const span=g===plane?h:d,lo=z-span*.5,hi=z+span*.5
    for(let edge of [12.5,16]){
     if(edge>lo+.00001&&edge<hi-.00001){
      for(let [a,b] of [[lo,edge],[edge,hi]]){
       let uv=rect
       if(g===plane){
        const [u,v,U,V]=rect||[0,0,1024,1024]
        uv=[u,v+V*(a-lo)/span,U,V*(b-a)/span]
       }
       put(g,m,col,x,y,(a+b)*.5,w,g===plane?b-a:h,g===plane?d:b-a,ry,rx,rz,uv,intensity)
      }
      return
     }
    }
    bins=z>12.5&&z<16?moving:fixed
   }
   if(!bins.has(m))bins.set(m,{v:[],n:[],ix:[],c:[],uv:[]})
   let b=bins.get(m),a=g.attributes,base=b.v.length/3
   matrix.makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(vector.set(w,h,d)).setPosition(x,y,z)
   normal.getNormalMatrix(matrix);tint.setHex(col).multiplyScalar(intensity)
   for(let n=0;n<a.position.count;n++){
    vector.fromBufferAttribute(a.position,n).applyMatrix4(matrix);b.v.push(vector.x,vector.y,vector.z)
    vector.fromBufferAttribute(a.normal,n).applyNormalMatrix(normal);b.n.push(vector.x,vector.y,vector.z)
    if(m.vertexColors)b.c.push(tint.r,tint.g,tint.b)
    if(m.map){
     let u=a.uv.getX(n),v=a.uv.getY(n)
     if(rect)b.uv.push((rect[0]+u*rect[2])/1024,1-(rect[1]+(1-v)*rect[3])/1024)
     else b.uv.push(u,v)
    }
   }
   for(let n of g.index.array)b.ix.push(n+base)
  }
  const bar=(col,x,y,z,w,h,d,rz=0,rx=0,ry=0)=>put(box,paint,col,x,y,z,w,h,d,ry,rx,rz)
  const led=(col,x,y,z,w,h,d,rz=0,rx=0)=>put(box,lamp,col,x,y,z,w,h,d,0,rx,rz,null,1.84)
  const glass=(x,y,z,w,h,ry=-H,rx=0,rz=0)=>put(plane,pane,lead,x,y,z,w,h,1,ry,rx,rz)
  const sign=(x,y,z,w,h,ry,area,rx=0)=>put(plane,labels,white,x,y,z,w,h,1,ry,rx,0,area)
  const rod=(c,x,y,z,r,h,rx=0,rz=0)=>put(pipe,paint,c,x,y,z,r,h,r,0,rx,rz)
  draw({bar,led,glass,sign,rod,put})
  const hatch=rails?new T.Group():null
  if(hatch){hatch.name='Lift hatch';root.add(hatch)}
  for(let [batch,node] of [[fixed,group],[moving,hatch]])for(let [m,b] of batch){
   const g=keep(new T.BufferGeometry())
   for(let [k,v,d] of [['position',b.v,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])if(v.length)g.setAttribute(k,new T.Float32BufferAttribute(v,d))
   g.setIndex(b.ix);g.computeBoundingSphere();g.computeBoundingBox()
   const mesh=new T.Mesh(g,m);mesh.name=node.name+' / '+m.name;mesh.receiveShadow=m===paint||m===tiles;node.add(mesh)
  }
 }
 const platformName=[4,6,1016,178],network=[8,356,1008,202],elevator=[3,200,1018,138],warning=[3,574,1018,94],banner=[4,687,1016,120]
 section('Street lift',({bar,glass,led,sign,rod})=>{
  // A through car opens towards the platform as well as the street approach.
  for(let u=0;u<9;u++){
   const y=-3-6*u
   for(let s of sides){
    glass(6.82+s*.647,y,14,3.68,6)
    glass(6.82,y,14+s*1.81,1.38,6,0)
    bar(iron,6.82,y+2.71,14+s*1.78,1.49,.33,.145)
    rod(brass,6.32,y,14+s*1.61,.077,6)
    bar(steel,6.28,y,14,.11,6.737,.087,0,s*.47)
   }
   bar(black,6.84,y+2.76,14,1.43,.24,3.72)
   led(lead,7.56,y+2.78,14,.037,.059,3.4)
  }
  for(let x of [6.163,7.472])for(let s of sides){
   bar(iron,x,-27,14+s*1.77,.18,60,.18)
   led(lead,x-.095,-27,14+s*1.77,.028,59,.052)
  }
  for(let y of [-57,0]){
   bar(black,6.963,y+1.54,14,1.216,3.08,3.76)
   bar(steel,6.28,y+2.57,14,.21,.12,2.57)
   for(let s of sides){
    bar(steel,6.38,y+1.245,14+s*.548,.043,2.47,1.078)
    bar(iron,6.345,y+1.245,14+s*.585,.046,2.47,.051)
    bar(black,6.257,y+1.23,14+s*1.28,.32,2.46,.24)
    led(gold,6.086,y+1.23,14+s*1.253,.027,2.46,.049)
    bar(iron,6.212,y+1.09,14+s*1.519,.26,.4,.228)
    led(lead,6.074,y+1.16,14+s*1.519,.025,.062,.114)
    bar(green,6.23,y+1.26,14+s*1.767,.223,2.49,.282)
   }
   bar(black,6.263,y+2.887,14,.417,.513,3.75)
   sign(6.044,y+2.865,14,3.35,.43,-H,y?banner:elevator)
   led(gold,6.151,y+.012,14,.11,.024,2.38)
  }
 })

 section('Pier deck',({bar,led,sign,glass,put})=>{
  bar(black,4.74,-.447,21,5.72,.875,64)
  for(let j=0;j<8;j++){
   put(plane,tiles,white,4.74,0,-7+j*8,5.72,8,1,0,-H)
   for(let s of sides)bar(iron,4.82+s*2.19,-1.14,-7+j*8,.29,.99,7.99)
   for(let n=0;n<4;n++){
    const z=-10+8*j+2*n
    bar(steel,4.67,-1.61,z,5.44,.186,.16)
    bar(green,2.25,-1.064,z,.19,1.523,.13,.356)
    bar(iron,4.78,-1.837,z,.38,.35,2)
    bar(green,7.19,-1.22,z,.174,1.93,.146,-.327)
    for(let s of sides)bar(brass,5.98+s*.32,-1.28,z,.189,.205,2)
   }
   bar(iron,7.452,-.418,-7+8*j,.29,.81,7.94)
   led(lead,7.556,-.422,-7+8*j,.081,.193,7.6)
   bar(green,1.973,-.25,-7+8*j,.176,.47,7.94)
   led(gold,1.909,-.14,-7+8*j,.048,.058,7.17)
  }
  bar(0xf1b456,2.14,.004,21,.294,.008,64)
  bar(white,2.481,.003,21,.042,.006,64)
  bar(iron,5.224,.005,21,.19,.01,64)
  for(let j=0;j<256;j++){
   bar(0xa6722d,2.14,.013,-10.875+j*.25,.226,.013,.056)
   bar(black,5.224,.011,-10.875+j*.25,.16,.004,.022)
  }
  for(let j=0;j<4;j++){
   let z=j*14
   for(const s of sides){
    led(lead,2.31,.014,z+s*1.16,.762,.018,.063)
    bar(white,3.391,.011,z+s*.187,.41,.022,.062,0,0,s*.713)
    led(lead,3.365,.012,z+s*1.16,.872,.017,.041)
   }
   sign(2.785,.018,z,1.94,.179,-H,warning,-H)
   sign(4.372,.018,z,.594,.62,-H,[222+202*j,816,185,193],-H)
  }
  for(const s of sides){
   const z=21+s*31.92
   glass(4.76,.598,z,5.56,1.12,0)
   for(let x of [2,3.08,4.16,5.26,6.32,7.42])bar(steel,x,.581,z,.071,1.155,.061)
   for(let y of [.153,1.171])bar(i===2?steel:brass,4.732,y,z,5.662,.091,.091)
   led(gold,4.711,1.224,z,5.606,.028,.042)
  }
 })
 section('Public concourse',({bar,sign,led,glass,rod,put})=>{
  for(let j=0;j<4;j++){
   let z=j*14
   for(let s of sides){
    const Z=z+s*3.5
    glass(7.29,.586,Z,6.98,1.13)
    bar(steel,7.29,1.156,Z,.098,.077,7)
    bar(iron,7.282,.11,Z,.184,.184,7)
    led(lead,7.24,.716,Z,.039,.018,6.96)
    for(let k=-1;k<=1;k++)bar(steel,7.26,.584,Z+k*2.33,.071,1.159,.046)
    // Illuminated poster kiosks share the platform's sponsor plate.
    if(s>0||!j){
     bar(black,6.295,1.474,Z,.26,2.81,1.814)
     put(plane,ads,white,6.155,1.512,Z,1.554,2.392,1,-H)
     led(gold,6.091,2.821,Z,.206,.041,1.768)
     for(let k of sides)bar(brass,6.142,1.517,Z+k*.81,.115,2.604,.062)
     bar(iron,6.272,.116,Z,.536,.232,1.935)
     if(j>0)sign(6.439,1.174,Z,1.712,.305,H,network)
    }else{
     // Validating terminal with ticket slot, reader and schematic.
     bar(iron,6.36,1.04,Z,.57,2.065,1.206)
     bar(green,5.998,1.089,Z,.188,1.87,1.096)
     bar(black,5.854,1.433,Z,.116,.669,.989)
     sign(5.788,1.46,Z,.928,.401,-H,network)
     led(lead,5.784,1.172,Z,.028,.027,.91)
     bar(black,5.763,.926,Z,.305,.215,.691)
     led(gold,5.603,.955,Z,.024,.029,.385)
     for(let n=-1;n<=1;n++)bar(steel,5.72,.728,Z+.221*n,.207,.118,.191)
     bar(black,6.17,2.177,Z,.814,.212,1.412)
     led(lead,6,2.218,Z,.591,.082,1.421)
    }
   }
   if(j!==1){
    bar(iron,6.881,1.55,z,.168,2.91,4.714)
    bar(black,6.736,2.232,z,.142,1.04,4.482)
    sign(6.639,2.258,z,4.307,.79,-H,platformName)
    led(lead,6.612,1.681,z,.088,.039,4.437)
    for(let s of sides){
     bar(black,6.205,.206,z+s*1.052,.341,.414,.254)
     bar(steel,6.214,.022,z+s*1.052,.781,.044,.309)
    }
    bar(i===0?green:iron,6.15,.413,z,.661,.116,3.602)
    for(let n=-2;n<=2;n++){
     let u=z+.716*n
     bar(0x995b3c,6.181,.494,u,.628,.081,.689)
     bar(0x844828,6.505,.834,u,.064,.676,.69,-.157)
     for(let s of sides){
      bar(brass,6.151,.543,u+s*.234,.57,.011,.009)
      rod(steel,6.024,.589,u+s*.353,.048,.25)
      bar(steel,6.21,.728,u+s*.353,.469,.04,.047)
     }
    }
   }
   const Z=z+7
   bar(black,3.845,3.152,Z,3.429,.783,.192)
   for(let s of sides){
    bar(steel,3.846+1.29*s,4.066,Z,.068,1.134,.077)
    sign(3.845,3.163,Z+s*.106,3.31,.589,s>0?0:pi,platformName)
   }
   led(lead,3.845,2.746,Z,3.43,.044,.223)
  }
  for(const end of [-9.222,51.21]){
   bar(green,6.63,1.76,end,.59,3.493,2.53)
   bar(black,6.252,1.908,end,.286,2.36,2.331)
   sign(6.091,1.901,end,1.996,1.996,-H,[6,814,203,203])
  }
 })
 // The three spans use the same frame pitch but different roof structures.
 section(['Pump house','Kiln vault','Meridian fins'][i],({bar,led,glass,sign,rod})=>{
  for(let x of [2.053,7.354]){
   bar(iron,x,4.406,21,.304,.494,64)
   led(lead,x,4.107,21,.266,.118,63.99)
   bar(brass,x,4.703,21,.284,.107,64)
  }
  for(let x of [3.203,5.351]){
   bar(black,x,4,21,.356,.422,64)
   led(x<4?ice:gold,x,3.773,21,.179,.035,64)
  }
  for(let j=0;j<=9;j++){
   let z=-10.5+7*j
   bar(iron,5.717,2.25,z,.315,4.478,.314)
   bar(steel,5.621,2.305,z,.125,4.28,.41)
   bar(green,5.717,.292,z,.593,.585,.583)
   bar(black,5.617,1.806,z,.207,2.321,.301)
   led(lead,5.498,1.856,z,.059,2.5,.087)
   bar(brass,4.735,3.666,z,.125,2.432,.17,1.04)
   bar(steel,4.719,4.256,z,5.563,.141,.23)
   for(let y of [.617,2.93,3.21])bar(brass,5.737,y,z,.432,.077,.464)
   if(j===9)continue
   z+=3.5
   if(i===0){
    bar(green,4.741,4.787,z,5.599,.244,6.923)
    for(let n=0;n<=6;n++){
     bar(iron,4.736,4.976,z+n-3,5.513,.135,.092)
     bar(steel,4.231,4.628,z+n-3,4.203,.076,.143)
    }
    for(let x of [2.647,6.858]){
     rod(brass,x,5.166,z,.34,7,H);rod(black,x,4.147,z,.21,7,H)
     for(let s of sides)rod(iron,x,5.166,z+s*2.9,.479,.19,H)
    }
    bar(iron,4.67,5.162,z,2.722,.476,3.32)
    for(let k=-5;k<=5;k++)bar(black,4.67,5.406,z+k*.262,2.561,.108,.124)
   }else if(i===1){
    // Barrel vault across the platform. The fore edge remains east of x=1.88.
    for(let n=0;n<10;n++){
     const ang=(-.9+(n+.5)*.18),x=4.738+3.51*Math.sin(ang),y=2.402+3.51*Math.cos(ang)
     bar(n%2?green:brass,x,y,z,.655,.148,6.991,-ang)
     for(let k of [-3.5,0]){
      bar(black,x,y-.161,z+k,.659,.164,.151,-ang)
      led(i===1?gold:lead,x,y-.261,z+k,.681,.035,.091,-ang)
     }
    }
   }else{
    for(let side of sides){
     const x=4.738+1.35*side
     bar(0x506785,x,4.993,z,2.824,.174,6.979,.307*side)
     led(lead,x,4.825,z,2.819,.04,.086,.307*side)
    }
    for(let k=-4;k<=4;k++){
     let angle=pi*2*(k/9+j)/4
     let x=4.642+.765*Math.sin(angle),y=5.373+.591*Math.cos(angle)
     bar(steel,x,y,z+.754*k,3.719,.158,.24,.226*Math.sin(angle))
     led(ice,x,y+.095,z+.754*k,3.665,.035,.212,.226*Math.sin(angle))
    }
   }
   if(j%2===1){
    bar(black,2.065,3.768,z,.193,.781,4.614)
    sign(1.957,3.751,z,4.51,.672,-H,platformName)
    led(lead,2.062,3.353,z,.186,.037,4.614)
   }
   if(j===0||j===4||j===8){
    bar(green,7.422,2.889,z,.182,1.447,6.999)
    sign(7.528,2.909,z,6.806,.899,H,banner)
    sign(7.312,2.933,z,6.75,1.23,-H,network)
   }
  }
 })
 const height=[5.5,6.02,6.44][i]
 function hit(x,y,z,rx=0,rz=rx,h=1.85){
  if(y>=height||y+h<=-57||x+rx<=1.88||x-rx>=7.61||z+rz<=-11||z-rz>=53)return false
  // The first box extends to the street. All other structures sit above the viaduct.
  if(x+rx>6.04&&z+rz>12.09&&z-rz<15.91&&y<3.19)return true
  return y+h> -2.17
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(let m of own)m.dispose()
  own.clear()
 }
 return {root,hit,dispose}
}
// A counterweighted observation car. Parent under the station's local frame
// at its current floor height. The open side lets the camera follow from -X.
function liftCage31(i){
 const root=new T.Group(),frame=new T.Group()
 root.name='Street lift / platform 0'+(i+1)
 root.position.set(5.21,0,14)
 root.add(frame)
 const shade=[0x146262,0xa03e21,0x244681][i],glow=[0x43edd3,0xff8b44,0x8bc0ff][i]
 const iron=0x3e515b,ink=0x14202b,zinc=0xa9b3b6,amber=0xffb963,sides=[-1,1]
 const owned=new Set(),keep=o=>(owned.add(o),o),ge=keep(new T.BoxGeometry())
 const steel=keep(new T.MeshStandardMaterial({roughness:.35,metalness:.54}))
 const light=keep(new T.MeshBasicMaterial({toneMapped:false}))
 const glass=keep(new T.MeshStandardMaterial({roughness:.17,metalness:.5,transparent:true,opacity:.22,depthWrite:false}))
 const parts=new Map([[steel,[]],[light,[]],[glass,[]]])
 const add=(m,c,x,y,z,w,h,d,rz=0)=>{
  const rot=new T.Matrix4().makeRotationZ(rz)
  rot.scale(new T.Vector3(w,h,d));rot.setPosition(x,y,z)
  parts.get(m).push([rot,new T.Color(c).multiplyScalar(m===light?1.9:1)])
 }
 const bar=(...args)=>add(steel,...args),led=(...args)=>add(light,...args)
 // Flush edge at both landings, steel pan, cable shoe and anti-slip floor.
 bar(iron,-.088,-.106,0,1.847,.194,2.407)
 bar(ink,-.086,-.243,0,1.729,.08,2.227)
 bar(zinc,-.079,.001,0,1.811,.014,2.355)
 for(let j=-7;j<=7;j++)bar(iron,-.071,.009,j*.131,1.53,.006,.113)
 led(amber,-.929,.011,0,.068,.013,2.16)
 bar(shade,.711,1.316,0,.161,2.653,2.315)
 bar(ink,.581,1.395,0,.121,2.46,1.804)
 bar(iron,.514,1.382,0,.034,2.309,1.687)
 bar(shade,-.087,2.698,0,1.84,.176,2.429)
 bar(ink,-.057,2.587,0,1.65,.086,2.278)
 led(0xffecd9,-.061,2.532,0,1.51,.038,1.541)
 for(let s of sides){
  bar(shade,-.081,.139,s*1.143,1.83,.257,.109)
  bar(iron,-.123,.981,s*1.053,1.59,.06,.062)
  add(glass,glow,-.139,1.36,s*1.144,1.647,2.27,.015)
  for(let v of sides){
   bar(iron,-.131+.786*v,1.356,s*1.117,.141,2.648,.156)
   led(glow,-.205+.786*v,1.373,s*1.119,.017,2.285,.048)
   bar(zinc,.736,.39+1.817*(v+1)*.5,s*.904,.357,.232,.27)
  }
  bar(ink,.414,1.289,s*.961,.128,2.417,.124)
  led(amber,.339,1.26,s*.963,.023,2.327,.031)
  bar(zinc,.445,1.186,s*.832,.082,.566,.181)
  for(let k=0;k<5;k++)led(k===1?glow:amber,.394,1.021+k*.085,s*.833,.016,.036,.059)
  bar(iron,.463,1.357,s*.426,.041,2.23,.05)
  bar(shade,-.045,-.373,s*.81,1.782,.115,.149,.19)
 }
 for(let [material,list] of parts){
  const mesh=keep(new T.InstancedMesh(ge,material,list.length))
  list.forEach(([matrix,tint],k)=>{mesh.setMatrixAt(k,matrix);mesh.setColorAt(k,tint)})
  frame.add(mesh)
 }
 return {root,dispose(){root.removeFromParent();root.clear();for(let o of owned)o.dispose();owned.clear()}}
}
